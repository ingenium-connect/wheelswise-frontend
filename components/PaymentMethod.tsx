"use client";

import React, { useState, useMemo } from "react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import {
  Check,
  CreditCard,
  Smartphone,
  Loader2,
  AlertCircle,
  Info,
} from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { axiosAuthClient } from "@/utilities/axios-client";
import {
  POLICY_PAYMENT_ENDPOINT,
  POLICY_PAYMENT_VERIFY_ENDPOINT,
} from "@/utilities/endpoints";
import { useVehicleStore } from "@/stores/vehicleStore";
import { useInsuranceStore } from "@/stores/insuranceStore";
import { usePersonalDetailsStore } from "@/stores/personalDetailsStore";
import { useUserStore } from "@/stores/userStore";
import { isAxiosError } from "axios";
import Image from "next/image";
import { apiErrorMessage } from "@/utilities/api-error";
import { usePageDraft } from "@/hooks/usePageDraft";

type PaymentRequest = {
  payment_reference: string;
  premium: number;
  installment_premium?: number;
  payment_method?: { name?: string; duration?: number };
  user: { msisdn: string };
};

const methods = [
  {
    id: "mpesa",
    label: "M-Pesa",
    description: "Pay instantly using your mobile wallet.",
    image: "/mpesa.png",
    icon: <Smartphone className="w-4 h-4" />,
  },
  {
    id: "card",
    label: "Card",
    description: "Secure payment via debit or credit card.",
    image: "/card.png",
    icon: <CreditCard className="w-4 h-4" />,
  },
];

// The payment calls go through axiosAuthClient, which sends the current access
// token and refreshes it on a 401, so a customer who takes their time confirming
// on their phone isn't logged out mid-payment.
const PaymentMethod = () => {
  const [selectedMethod, setSelectedMethod] = useState("mpesa");
  const isCoOwned = useInsuranceStore((state) => state.isCoOwned);
  const personalPhone = usePersonalDetailsStore((s) =>
    isCoOwned
      ? s.personalDetails.secondary_user?.phoneNumber
      : s.personalDetails.user.phoneNumber,
  );
  const profilePhone = useUserStore((s) => s.profile?.msisdn);
  // Logged-in users: prefer profile msisdn; guest flow: use personal details store
  const phoneNumber = profilePhone || personalPhone || "";
  const [cardDetails, setCardDetails] = useState({
    cardNumber: "",
    expiry: "",
    cvv: "",
  });

  const vehicleNumber = useVehicleStore((v) => v.vehicleDetails.vehicleNumber);
  const cover = useInsuranceStore((s) => s.cover);
  const motorSubType = useInsuranceStore((s) => s.motorSubtype);
  const selectedAdditionalBenefitIds = useInsuranceStore(
    (s) => s.selectedAdditionalBenefitIds,
  );
  const referralCode = useInsuranceStore((s) => s.referralCode);
  const setReferralCode = useInsuranceStore((s) => s.setReferralCode);
  const router = useRouter();
  const [error, setError] = useState("");
  // The last payment was refused because the car is insured over the start date.
  const [insuredElsewhere, setInsuredElsewhere] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  // The M-Pesa request sent, kept as a page draft so that after a reload (such as
  // switching "Desktop site" on a phone) the customer can still confirm the
  // payment they approved, rather than be asked to pay again. It counts only for
  // the plan and vehicle it was sent for.
  const requestFor = `${motorSubType?.underwriter_product?.id ?? ""}:${vehicleNumber ?? ""}`;
  const [sentRequest, setSentRequest, clearSentRequest] = usePageDraft<{
    for: string;
    request: PaymentRequest;
  } | null>("payment-method:mpesa-request", null);
  const confirmationData =
    sentRequest?.for === requestFor ? sentRequest.request : null;

  const amount = useMemo(() => {
    return (
      motorSubType?.underwriter_product?.premium_amount?.one_time_payment ??
      motorSubType?.product_rate?.least_premium_amount ??
      0
    );
  }, [motorSubType]);

  // The premium the policy was set up at, which for a product its underwriter
  // prices can differ from the one shown.
  const policyPremium = confirmationData?.premium;
  const premiumChanged =
    typeof policyPremium === "number" &&
    policyPremium > 0 &&
    Math.abs(policyPremium - amount) >= 1;

  // What the M-Pesa request was for: the first installment on a policy paid in
  // installments, the whole premium otherwise. Confirming a payment looks it
  // up by this amount, so it has to be the one charged.
  const firstInstallment =
    confirmationData?.payment_method?.name === "INSTALLMENT"
      ? (confirmationData.installment_premium ?? 0)
      : 0;
  const chargedAmount = firstInstallment > 0 ? firstInstallment : policyPremium;

  const handleCardDetailsChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const { name, value } = event.target;
    setCardDetails((prev) => ({ ...prev, [name]: value }));
  };

  const handlePay = async () => {
    if (selectedMethod !== "mpesa") return;
    setError("");
    setInsuredElsewhere(false);
    setIsLoading(true);
    try {
      const paymentMethodId = localStorage.getItem("payment_method_id");
      const policyStartDate = localStorage.getItem("policy_start_date");
      const isComprehensive = cover === "COMPREHENSIVE";

      const payload: Record<string, unknown> = {
        amount,
        vehicle_registration_number: vehicleNumber,
        product_id: motorSubType?.underwriter_product.id,
        underwriter_id: motorSubType?.underwriter_product.underwriter_id,
        start_date: policyStartDate,
        cover_type: cover,
        payment_method_id: paymentMethodId,
        additional_benefits: selectedAdditionalBenefitIds,
        referral_code: referralCode ?? undefined,
      };

      if (isComprehensive) {
        payload.product_rate_id = motorSubType?.product_rate?.id;
      } else {
        payload.tpo_price_list_id = motorSubType?.tpo_price_list?.id;
      }
      const res = await axiosAuthClient.post(POLICY_PAYMENT_ENDPOINT, payload);
      setSentRequest({ for: requestFor, request: res.data });
      toast.success("STK push sent. Check your phone to confirm payment.");
    } catch (err) {
      if (isAxiosError(err)) {
        // The car was insured over the start date picked since the summary
        // checked it. The summary offers the day it is free, or a reminder.
        setInsuredElsewhere(
          err.response?.status === 409 &&
            err.response.data?.code === "INSURED_ELSEWHERE",
        );
        setError(apiErrorMessage(err, "Failed to initiate payment."));
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmPayment = async () => {
    if (!confirmationData?.payment_reference) return;
    setError("");
    setIsLoading(true);
    try {
      await axiosAuthClient.post(POLICY_PAYMENT_VERIFY_ENDPOINT, {
        msisdn: confirmationData.user.msisdn,
        payment_reference: confirmationData.payment_reference,
        amount: chargedAmount,
      });
      clearSentRequest();
      toast.success("Payment confirmed!");
      router.push("/dashboard");
    } catch (err) {
      if (isAxiosError(err)) {
        setError(apiErrorMessage(err, "Payment verification failed."));
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    "w-full border border-[#d7e8ee] rounded-lg px-3 py-2.5 text-sm text-[#1e3a5f] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white placeholder:text-muted-foreground";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white border border-[#d7e8ee] rounded-xl p-6 md:p-8 space-y-6">
        {/* Method selector */}
        {error && (
          <Alert variant="destructive" className="border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-red-700">
              {error}
              {/* The backend refuses a referral code that is unknown or no
                  longer active, before anything is charged. Let the customer
                  drop it and pay without one rather than go back a step. */}
              {referralCode && /referral code/i.test(error) && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3 block"
                  onClick={() => {
                    setReferralCode(null);
                    setError("");
                  }}
                >
                  Remove the referral code
                </Button>
              )}
              {insuredElsewhere && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3 block"
                  onClick={() => router.push("/dashboard/payment-summary")}
                >
                  Pick another start date
                </Button>
              )}
            </AlertDescription>
          </Alert>
        )}
        {firstInstallment > 0 ? (
          <Alert className="border-blue-200 bg-blue-50">
            <Info className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              The M-Pesa request is for your first installment, KES{" "}
              {firstInstallment.toLocaleString()}. The rest of the KES{" "}
              {(policyPremium ?? amount).toLocaleString()} premium is paid in
              later installments.
            </AlertDescription>
          </Alert>
        ) : (
          premiumChanged && (
            <Alert className="border-blue-200 bg-blue-50">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                Your premium was confirmed at KES{" "}
                {policyPremium.toLocaleString()} when the policy was set up, so
                the M-Pesa request is for that amount.
              </AlertDescription>
            </Alert>
          )
        )}
        <div>
          <p className="text-sm font-semibold text-[#1e3a5f] mb-3">
            Choose Payment Method
          </p>
          <div className="grid grid-cols-2 gap-4" role="radiogroup">
            {methods.map((method) => {
              const isSelected = selectedMethod === method.id;
              return (
                <button
                  key={method.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedMethod(method.id)}
                  className={`relative rounded-xl border-2 p-5 text-center transition-all focus:outline-none focus:ring-2 focus:ring-primary/30 ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-[#d7e8ee] bg-white hover:border-primary/40"
                  }`}
                >
                  {isSelected && (
                    <span className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                  <Image
                    src={method.image}
                    alt={method.label}
                    width={120}
                    height={48}
                    className="mx-auto mb-3 h-10 object-contain"
                  />
                  <p
                    className={`text-sm font-semibold ${isSelected ? "text-primary" : "text-[#1e3a5f]"}`}
                  >
                    {method.label}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {method.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-[#d7e8ee]" />

        {/* M-Pesa form */}
        {selectedMethod === "mpesa" && (
          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-[#1e3a5f] mb-3">
                M-Pesa Details
              </p>
              <Card className="border border-[#d7e8ee]">
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-[#d7e8ee]">
                    <Smartphone className="w-5 h-5 text-primary shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#1e3a5f]">
                        M-Pesa STK Push
                      </p>
                      <p className="text-xs text-muted-foreground">
                        You will receive a prompt on your phone to confirm
                        payment.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1e3a5f] mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phoneNumber}
                      placeholder="07XXXXXXXX"
                      disabled
                      className={inputClass}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={handlePay}
                disabled={isLoading}
                className="w-full sm:flex-1 text-white hover:cursor-pointer"
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Send Payment Request
              </Button>
              <Button
                variant="outline"
                onClick={handleConfirmPayment}
                disabled={!confirmationData?.payment_reference || isLoading}
                className="w-full sm:flex-1 border-[#d7e8ee] text-[#1e3a5f] hover:bg-[#f0f6f9]"
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Confirm Payment
              </Button>
            </div>
          </div>
        )}

        {/* Card form */}
        {selectedMethod === "card" && (
          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-[#1e3a5f] mb-3">
                Card Details
              </p>
              <Card className="border border-amber-200 bg-amber-50">
                <CardContent className="p-4">
                  <p className="text-sm text-amber-700 font-medium">
                    Card payments are coming soon. Please use M-Pesa for now.
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="opacity-50 pointer-events-none space-y-4">
              <Card className="border border-[#d7e8ee]">
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-[#d7e8ee]">
                    <CreditCard className="w-5 h-5 text-primary shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#1e3a5f]">
                        Debit / Credit Card
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Visa, Mastercard accepted.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1e3a5f] mb-1.5">
                      Card Number
                    </label>
                    <input
                      type="text"
                      placeholder="1234 5678 9012 3456"
                      value={cardDetails.cardNumber}
                      name="cardNumber"
                      onChange={handleCardDetailsChange}
                      disabled
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#1e3a5f] mb-1.5">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        value={cardDetails.expiry}
                        name="expiry"
                        onChange={handleCardDetailsChange}
                        disabled
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#1e3a5f] mb-1.5">
                        CVV
                      </label>
                      <input
                        type="text"
                        placeholder="123"
                        value={cardDetails.cvv}
                        name="cvv"
                        onChange={handleCardDetailsChange}
                        disabled
                        className={inputClass}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Button disabled className="w-full text-white cursor-not-allowed">
                Pay
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentMethod;
