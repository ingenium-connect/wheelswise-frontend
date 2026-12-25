"use client";

import React, { useState, useEffect, FormEvent, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { toast } from "sonner";
import { axiosClient } from "@/utilities/axios-client";
import { RESET_PASSWORD_ENDPOINT } from "@/utilities/endpoints";
import { OTP_RESEND_WINDOW_MS } from "@/utilities/constants";
import { keepResetCode } from "@/utilities/reset-code";
import { Loader2 } from "lucide-react";

const shakeClass =
  "animate-[shake_0.3s_ease-in-out] @keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}";

export default function ResetPinVerifyPage() {
  return (
    <Suspense>
      <ResetPinVerifyForm />
    </Suspense>
  );
}

function ResetPinVerifyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nationalId = searchParams.get("national_id") ?? "";
  // The new-PIN page sends a customer back here when the code was refused.
  const codeRefused = searchParams.get("code_error") === "1";

  const [otp, setOtp] = useState("");
  const [error, setError] = useState(
    codeRefused
      ? "That code is wrong or has expired. Check it, or tap Resend for a new one."
      : "",
  );
  const [shake, setShake] = useState(false);
  const [timer, setTimer] = useState(60);
  const [allowResend, setAllowResend] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!nationalId) {
      router.replace("/forgot-password");
    }
  }, [nationalId, router]);

  useEffect(() => {
    if (timer === 0) {
      setAllowResend(true);
      return;
    }
    const interval = setInterval(() => setTimer((t) => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 300);
  };

  const handleResend = async () => {
    setResending(true);
    setAllowResend(false);
    try {
      await axiosClient.post(RESET_PASSWORD_ENDPOINT, {
        national_id: nationalId,
        user_type: "CUSTOMER",
      });
      toast.success("OTP resent successfully.");
      setTimer(Math.ceil(OTP_RESEND_WINDOW_MS / 1000));
    } catch {
      toast.error("Failed to resend OTP. Please try again.");
      setAllowResend(true);
    } finally {
      setResending(false);
    }
  };

  // The code is checked with the new PIN, which uses it up, so it is only kept
  // here: checking it now would use it up before the reset.
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (otp.length < 6) {
      setError("Please enter all 6 digits.");
      triggerShake();
      return;
    }

    setError("");
    keepResetCode(nationalId, otp);
    router.push(
      `/forgot-password/reset?national_id=${encodeURIComponent(nationalId)}`,
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f0f6f9] px-4">
      <div className="w-full max-w-md bg-white rounded-xl overflow-hidden">
        <div className="h-1.5 bg-[#1e3a5f]" />

        <div className="p-8 space-y-6">
          <div className="flex justify-center">
            <Image
              src="/logo.png"
              alt="WheelsWise Logo"
              width={96}
              height={96}
              className="h-16 w-auto object-contain"
            />
          </div>

          <div className="text-center">
            <h2 className="text-xl font-bold text-[#1e3a5f] mb-1">
              Verify Your Identity
            </h2>
            <p className="text-sm text-muted-foreground">
              Enter the 6-digit code sent to your registered phone number.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className={`flex justify-center ${shake ? shakeClass : ""}`}>
              <InputOTP
                maxLength={6}
                value={otp}
                onChange={(val) => {
                  setOtp(val);
                  if (error) setError("");
                }}
              >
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

            <Button type="submit" className="w-full text-white">
              Continue
            </Button>
          </form>

          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              Didn&apos;t receive a code?{" "}
              {allowResend ? (
                <button
                  type="button"
                  disabled={resending}
                  onClick={handleResend}
                  className="text-primary font-medium hover:underline disabled:opacity-50 inline-flex items-center gap-1"
                >
                  {resending && <Loader2 className="w-3 h-3 animate-spin" />}
                  Resend
                </button>
              ) : (
                <span className="text-muted-foreground">
                  Resend in {timer}s
                </span>
              )}
            </p>
            <p className="text-sm">
              <button
                type="button"
                onClick={() => router.back()}
                className="text-primary hover:underline"
              >
                Go back
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
