"use client";

import React, { useState, FormEvent, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "./ui/button";

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { usePersonalDetailsStore } from "@/stores/personalDetailsStore";
import { axiosClient } from "@/utilities/axios-client";
import {
  LOGIN_RESEND_ENDPOINT,
  LOGIN_VERIFY_ENDPOINT,
  OTP_VERIFY_ENDPOINT,
} from "@/utilities/endpoints";
import axios, { isAxiosError } from "axios";
import { useOtp } from "@/hooks/useOtp";
import { toast } from "sonner";
import { OTP_RESEND_WINDOW_MS } from "@/utilities/constants";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { useUserStore } from "@/stores/userStore";
import {
  clearLoginFlowState,
  finalizePendingLogin,
  getLoginNationalId,
  readPendingSignIn,
  stagePendingSignIn,
  startSessionFrom,
} from "@/utilities/login-flow";

const PENDING_VEHICLE_KEY = "__pending_vehicle_payload__";
const SIGNUP_USER_ID_KEY = "__signup_user_id__";
const SIGNUP_MSISDN_KEY = "__signup_msisdn__";
const STANDALONE_SIGNUP_KEY = "__standalone_signup__";

// Optional – tiny shake animation
const shakeClass =
  "animate-[shake_0.3s_ease-in-out] @keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}";

const OtpVerify: React.FC = () => {
  const { personalDetails } = usePersonalDetailsStore();
  const { sendOtp, timeUntilResend } = useOtp();

  const router = useRouter();
  const searchParams = useSearchParams();
  const isLoginFlow = searchParams.get("from") === "login";
  const isSignupFlow = searchParams.get("from") === "signup";
  const loginNationalId = isLoginFlow ? getLoginNationalId() : "";
  const signupUserId =
    isSignupFlow && typeof window !== "undefined"
      ? sessionStorage.getItem(SIGNUP_USER_ID_KEY)
      : null;

  // Logged-in "new vehicle" flow: has product_type/motor_type params, not login flow,
  // and no pending vehicle payload (guest signup sets that before OTP)
  const flowProductType = searchParams.get("product_type");
  const flowMotorType = searchParams.get("motor_type");
  const hasPendingVehicle =
    typeof window !== "undefined" &&
    !!sessionStorage.getItem(PENDING_VEHICLE_KEY);
  // Standalone account signup stages a vehicle but selects no plan, so after
  // OTP it should land on the dashboard rather than the payment summary.
  const isStandaloneSignup =
    typeof window !== "undefined" &&
    sessionStorage.getItem(STANDALONE_SIGNUP_KEY) === "true";
  const isNewVehicleFlow =
    !isLoginFlow &&
    !isSignupFlow &&
    !!flowProductType &&
    !!flowMotorType &&
    !hasPendingVehicle;

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Resend timer
  const [timer, setTimer] = useState(60);
  const [allowResend, setAllowResend] = useState(false);

  // Shake animation state
  const [shake, setShake] = useState(false);

  useEffect(() => {
    if (timer === 0) {
      setAllowResend(true);
      return;
    }

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  // A sign-in waiting for its code: its code comes again from the sign-in, not
  // from the plain one-time code endpoint, so it stays tied to the password.
  const resendSignInCode = async () => {
    const pending = readPendingSignIn();
    if (!pending) return false;

    setAllowResend(false);
    try {
      const res = await axiosClient.post(LOGIN_RESEND_ENDPOINT, {
        login_id: pending.loginId,
      });
      stagePendingSignIn({
        ...pending,
        loginId: res.data?.login_id ?? pending.loginId,
        phoneEnding: res.data?.phone_ending ?? pending.phoneEnding,
      });
      toast.success("We've sent you a new code.");
      setTimer(Math.ceil(OTP_RESEND_WINDOW_MS / 1000));
    } catch (err) {
      if (isAxiosError(err) && err.response?.status === 429) {
        toast.error("Too many codes sent. Wait a few minutes and try again.");
        setAllowResend(true);
      } else {
        clearLoginFlowState();
        toast.error("Your sign-in has expired. Please log in again.");
        router.push("/login");
      }
    }
    return true;
  };

  const resendOtp = () => {
    if (isLoginFlow && readPendingSignIn()) {
      void resendSignInCode();
      return;
    }

    let identifier: string | null = null;
    let identifierType: "national_id" | "user_id" = "national_id";

    if (isLoginFlow) {
      identifier = loginNationalId;
      identifierType = "national_id";
    } else if (isSignupFlow) {
      // Guest signup flow: ONLY use user_id, never national_id
      identifier = signupUserId;
      identifierType = "user_id";
    } else {
      // New vehicle flow (logged-in user)
      identifier =
        personalDetails?.secondary_user?.idNumber ||
        personalDetails?.user?.idNumber;
      identifierType = "national_id";
    }

    if (!identifier) {
      clearLoginFlowState();
      if (isSignupFlow) {
        toast.error("Your session expired. Please try again.");
        router.push("/");
      } else {
        toast.error("Your login session expired. Please log in again.");
        router.push("/login");
      }
      return;
    }

    setAllowResend(false);
    (async () => {
      try {
        const res = await sendOtp(identifier, identifierType);
        if (res.ok) {
          setTimer(Math.ceil(OTP_RESEND_WINDOW_MS / 1000));
        } else if (res.reason === "recently-sent") {
          toast.success("OTP already sent recently");
          const until = timeUntilResend(identifier, identifierType);
          setTimer(Math.ceil(until / 1000));
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to resend OTP. Please try again.");
        setAllowResend(true);
      }
    })();
  };

  const registerPendingVehicle = async () => {
    const raw = sessionStorage.getItem(PENDING_VEHICLE_KEY);
    if (!raw) return;

    try {
      await axios.post("/api/vehicle/new", JSON.parse(raw));
      sessionStorage.removeItem(PENDING_VEHICLE_KEY);
    } catch (err) {
      console.error("Vehicle registration failed:", err);
      toast.error(
        "Vehicle registration failed. Please try again from the dashboard.",
      );
    }
  };

  const verifyOtp = async (otpValue: string) => {
    if (otpValue.length < 6 || loading) return;
    if (isLoginFlow && !loginNationalId) {
      clearLoginFlowState();
      toast.error("Your login session expired. Please log in again.");
      router.push("/login");
      return;
    }

    setLoading(true);
    setError("");

    // A sign-in waiting for its code finishes with it, and gets the session.
    const pendingSignIn = isLoginFlow ? readPendingSignIn() : null;
    if (pendingSignIn) {
      try {
        const res = await axiosClient.post(LOGIN_VERIFY_ENDPOINT, {
          login_id: pendingSignIn.loginId,
          otp: otpValue,
        });
        if (await startSessionFrom(res.data, pendingSignIn.nationalId)) {
          toast.success("Successfully logged in!");
          router.push("/dashboard");
          router.refresh();
        } else {
          clearLoginFlowState();
          toast.error("We couldn't sign you in. Please log in again.");
          router.push("/login");
        }
      } catch (err) {
        retryOtp();
        if (isAxiosError(err) && err.response?.status === 400) {
          setError(
            "That code is wrong or has expired. Check it, or tap Resend for a new one.",
          );
        } else if (isAxiosError(err) && err.response?.status === 403) {
          setError(
            "Your account has been deactivated. Please contact support.",
          );
        } else {
          setError("Network error. Please try again.");
        }
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      let payload: {
        user_id?: string;
        national_id?: string;
        otp: string;
        user_type: "CUSTOMER";
      };

      if (isLoginFlow) {
        payload = {
          national_id: loginNationalId,
          otp: otpValue,
          user_type: "CUSTOMER",
        };
      } else if (isSignupFlow) {
        // Guest signup flow: ONLY use user_id, never national_id
        if (signupUserId) {
          payload = {
            user_id: signupUserId,
            otp: otpValue,
            user_type: "CUSTOMER",
          };
        } else {
          clearLoginFlowState();
          toast.error("Your session expired. Please try again.");
          router.push("/");
          return;
        }
      } else {
        payload = {
          national_id: personalDetails.user.idNumber,
          otp: otpValue,
          user_type: "CUSTOMER",
        };
      }

      const res = await axiosClient.patch(OTP_VERIFY_ENDPOINT, payload);

      const data = res?.data;

      if (data) {
        if (isLoginFlow) {
          const finalized = await finalizePendingLogin();

          if (finalized) {
            toast.success("Successfully logged in!");
            router.push("/dashboard");
            router.refresh();
          } else {
            clearLoginFlowState();
            toast.success("OTP successfully verified");
            router.push("/login");
          }
        } else if (isNewVehicleFlow) {
          toast.success("OTP successfully verified");
          // Logged-in user: if insuring an existing registered vehicle, skip vehicle-value
          const insuringExisting =
            typeof window !== "undefined" &&
            localStorage.getItem("insure_existing_vehicle") === "true";
          if (insuringExisting) {
            router.push(
              `/motor-subtype?product_type=${flowProductType}&motor_type=${flowMotorType}`,
            );
          } else {
            router.push(
              `/vehicle-value?product_type=${flowProductType}&motor_type=${flowMotorType}`,
            );
          }
        } else if (isSignupFlow) {
          toast.success("OTP successfully verified");
          // Register pending vehicle for guest signup
          await registerPendingVehicle();
          // Cleanup signup session data
          if (typeof window !== "undefined") {
            sessionStorage.removeItem(SIGNUP_USER_ID_KEY);
            sessionStorage.removeItem(SIGNUP_MSISDN_KEY);
            sessionStorage.removeItem(STANDALONE_SIGNUP_KEY);
          }
          window.dispatchEvent(new Event("auth:changed"));
          // Guest funnel signup carries a selected plan, so continue to payment.
          // Standalone signup only registers an account + vehicle, so it lands
          // on the dashboard.
          router.push(
            hasPendingVehicle && !isStandaloneSignup
              ? "/dashboard/payment-summary"
              : "/dashboard",
          );
          router.refresh();
        } else {
          toast.success("OTP successfully verified");
          await registerPendingVehicle();
          window.dispatchEvent(new Event("auth:changed"));
          router.push("/dashboard/payment-summary");
          router.refresh();
        }
      } else {
        retryOtp();
      }
    } catch (_err) {
      retryOtp();

      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (otp.length < 6) {
      setError("Please enter all 6 digits.");
      setShake(true);
      setTimeout(() => setShake(false), 300);
      return;
    }

    await verifyOtp(otp);
  };

  const handleOtpChange = (val: string) => {
    setOtp(val);
    if (error) setError("");
    if (val.length === 6) {
      verifyOtp(val);
    }
  };

  const retryOtp = () => {
    setAllowResend(true);
    setTimer(10);
    setShake(true);
    setTimeout(() => setShake(false), 300);
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white border border-[#d7e8ee] rounded-xl overflow-hidden">
        <div className="p-8 space-y-6">
          <div className="text-center">
            <p className="text-sm text-slate-600">
              Enter the 6-digit code sent to your phone
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className={`flex justify-center ${shake ? shakeClass : ""}`}>
              <InputOTP maxLength={6} value={otp} onChange={handleOtpChange}>
                <InputOTPGroup>
                  {[0, 1, 2].map((i) => (
                    <InputOTPSlot key={i} index={i} />
                  ))}
                </InputOTPGroup>
                <InputOTPGroup>
                  {[3, 4, 5].map((i) => (
                    <InputOTPSlot key={i} index={i} />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>

            {error && (
              <p className="text-center text-red-600 text-sm">{error}</p>
            )}

            <Button
              type="submit"
              className="w-full text-white"
              disabled={loading}
            >
              {loading ? (
                <div className="animate-pulse flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-white/60" />
                  <div className="w-2 h-2 rounded-full bg-white/60" />
                  <div className="w-2 h-2 rounded-full bg-white/60" />
                </div>
              ) : (
                "Verify"
              )}
            </Button>
          </form>

          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              Didn&apos;t receive a code?{" "}
              {allowResend ? (
                <span
                  className="text-primary font-medium cursor-pointer hover:underline"
                  onClick={resendOtp}
                >
                  Resend
                </span>
              ) : (
                <span className="text-muted-foreground">
                  Resend in {timer}s
                </span>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OtpVerify;
