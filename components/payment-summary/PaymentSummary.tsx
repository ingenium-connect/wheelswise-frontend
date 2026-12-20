"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { axiosClient } from "@/utilities/axios-client";
import { useInsuranceStore } from "@/stores/insuranceStore";
import {
  AdditionalBenefit,
  PaymentMethods,
  UIMappedPaymentMethod,
} from "@/types/data";
import { useVehicleStore } from "@/stores/vehicleStore";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CalendarDays,
  Car,
  CheckCircle2,
  CreditCard,
  Info,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { PREMIUM_RECALCULATION_ENDPOINT } from "@/utilities/endpoints";
import { apiErrorMessage } from "@/utilities/api-error";
import { usePageDraft } from "@/hooks/usePageDraft";
import { InsuredElsewhere } from "@/components/payment-summary/InsuredElsewhere";
import {
  coverInTheWay,
  CoverInTheWay,
  DoubleInsuranceResult,
  ExistingCover,
  formatDay,
} from "@/utilities/insured-elsewhere";

/* ── Types ── */

type ConflictPolicy = ExistingCover;

type DoubleInsuranceStatus = "idle" | "checking" | "conflict" | "clear";

type PricingStatus = "idle" | "pricing" | "priced" | "failed";

const PRICING_FAILED = "We could not confirm the price for this vehicle.";

/* ── Add-on helpers ── */

function benefitAmount(benefit: AdditionalBenefit, includedFree: boolean) {
  if (includedFree) return "Included";
  if (benefit.base_amount > 0) {
    return `${benefit.currency} ${benefit.base_amount.toLocaleString()}`;
  }
  if (benefit.percentage > 0) return `${benefit.percentage}%`;
  return "";
}

/* ── Date helpers ── */

function toApiDate(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function addDays(iso: string, days: number) {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

/** Today as the date input writes it, and as its `min` is set. */
function todayIso() {
  return new Date().toISOString().split("T")[0];
}

/* ── Component ── */

const PaymentSummary = () => {
  const router = useRouter();
  // The id of the payment method chosen. The payment page reads it back from
  // local storage as payment_method_id. It and the start date are page drafts, so
  // a reload (such as switching "Desktop site" on a phone) keeps them.
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = usePageDraft(
    "payment-summary:payment-method",
    "",
  );

  const [paymentMethods, setPaymentMethods] = useState<UIMappedPaymentMethod[]>(
    [],
  );
  const [oneTimePayment, setOneTimePayment] = useState<number>(0);
  // A date brought back after the day has passed is dropped: cover can't start
  // in the past.
  const [date, setDate] = usePageDraft("payment-summary:start-date", "", {
    restoreIf: (draft) => draft >= todayIso(),
  });
  const dateInputRef = useRef<HTMLInputElement>(null);

  const [doubleInsuranceStatus, setDoubleInsuranceStatus] =
    useState<DoubleInsuranceStatus>("idle");
  const [conflictPolicies, setConflictPolicies] = useState<ConflictPolicy[]>(
    [],
  );
  // The cover in the way of the date picked, and the first day ours can start.
  // Null when the backend did not say, in which case the list above is shown.
  const [coverConflict, setCoverConflict] = useState<CoverInTheWay | null>(
    null,
  );
  // Set when the customer moved the start date to the day after that cover ends,
  // so the check can say so once it clears.
  const [startsAfterCover, setStartsAfterCover] =
    useState<CoverInTheWay | null>(null);

  const formatDate = (date: Date) => date.toISOString().split("T")[0];
  const today = new Date();

  const motorSubType = useInsuranceStore((s) => s.motorSubtype);
  const cover = useInsuranceStore((s) => s.cover);
  const selectedAdditionalBenefitIds = useInsuranceStore(
    (s) => s.selectedAdditionalBenefitIds,
  );
  const setVehicleSubType = useInsuranceStore((s) => s.setVehicleSubType);
  const insuredValue = useInsuranceStore((s) => s.vehicleValue);
  const { vehicleDetails } = useVehicleStore();
  const referralCode = useInsuranceStore((s) => s.referralCode);
  const setReferralCode = useInsuranceStore((s) => s.setReferralCode);
  const [additionalBenefits, setAdditionalBenefits] = useState<
    AdditionalBenefit[]
  >([]);

  const underwriterId = motorSubType?.underwriter_product.underwriter_id;
  const period = motorSubType?.underwriter_product?.period;

  // A product its underwriter prices, such as Sanlam's, is priced by them on the
  // vehicle the backend found in the registration search. The plan was priced
  // that way already; the price is confirmed again just before payment, since
  // their rates can move in between and the purchase is charged at theirs.
  const isUnderwriterRated =
    motorSubType?.underwriter_product?.rating_source === "underwriter";
  const [pricingStatus, setPricingStatus] = useState<PricingStatus>("idle");
  const [pricingError, setPricingError] = useState("");
  const [pricingAttempt, setPricingAttempt] = useState(0);
  const [repricedFrom, setRepricedFrom] = useState<number | null>(null);

  const productId = motorSubType?.underwriter_product?.id;
  const productRateId = motorSubType?.product_rate?.id;
  const benefitKey = selectedAdditionalBenefitIds.join(",");
  const pricedValue = vehicleDetails.vehicleValue || insuredValue;
  const registrationNumber = vehicleDetails.vehicleNumber?.trim() ?? "";
  const purposeType = Number(vehicleDetails.vehiclePurposeCategory) || 0;

  const MappedPaymentMethods: Record<
    string,
    { name: string; description: string; key: string }
  > = {
    ONE_TIME: {
      name: "One Time",
      description: "Pay the full amount in one go for hassle-free coverage.",
      key: "onetime",
    },
    INSTALLMENT: {
      name: "Installment",
      description: "Pay the full amount in installments.",
      key: "installment",
    },
  };

  useEffect(() => {
    setOneTimePayment(
      motorSubType?.underwriter_product.premium_amount?.one_time_payment ?? 0,
    );
  }, [motorSubType]);

  const methodMapper = useCallback(
    (payment_methods: PaymentMethods[]) => {
      const enrichedPaymentMethods: UIMappedPaymentMethod[] = payment_methods
        .map((method: UIMappedPaymentMethod) => {
          const mapped = MappedPaymentMethods[method.name];
          if (!mapped) return null;
          // The underwriter sets how many installments the premium is split
          // into, as the method's duration.
          const installments = Number(method.duration) || 0;
          return {
            ...method,
            name: mapped.name,
            description:
              mapped.key === "installment" && installments > 0
                ? `Pay the full amount in ${installments} installments.`
                : mapped.description,
            uiKey: mapped.key,
          };
        })
        .filter(Boolean) as UIMappedPaymentMethod[];
      return enrichedPaymentMethods;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    // A method chosen on an earlier visit, perhaps for another underwriter's
    // plan, must not be paid with on this one. Arriving at the page starts with
    // none chosen; only a reload brings one back, and only while the plan's
    // underwriter still offers it.
    if (!underwriterId) return;

    let active = true;
    axiosClient
      .get(`payment-method?underwriter_id=${underwriterId}`)
      .then((res) => {
        if (!active) return;
        // Installments are offered wherever the underwriter has set them up,
        // except where only one payment is taken: third-party cover, and a
        // product its underwriter prices, whose installment amounts are
        // theirs to set.
        const installmentsAllowed =
          cover === "COMPREHENSIVE" && !isUnderwriterRated;
        const mappedMethods = methodMapper(res.data?.payment_method).filter(
          (method) => method.uiKey !== "installment" || installmentsAllowed,
        );

        setPaymentMethods(mappedMethods);
        // Paying in one go is chosen by default.
        const preferred =
          mappedMethods.find((method) => method.uiKey === "onetime") ??
          mappedMethods[0];
        setSelectedPaymentMethodId((current) =>
          mappedMethods.some((method) => method.id === current)
            ? current
            : (preferred?.id ?? ""),
        );
      })
      .catch(() => {
        if (!active) return;
        toast.error("Could not load payment methods. Please refresh the page.");
      });

    return () => {
      active = false;
    };
  }, [
    underwriterId,
    cover,
    isUnderwriterRated,
    methodMapper,
    setSelectedPaymentMethodId,
  ]);

  // Keep the stored method in step with the one chosen, by default or by hand,
  // and remove it while none is.
  useEffect(() => {
    if (selectedPaymentMethodId) {
      localStorage.setItem("payment_method_id", selectedPaymentMethodId);
    } else {
      localStorage.removeItem("payment_method_id");
    }
  }, [selectedPaymentMethodId]);

  useEffect(() => {
    // The add-ons of a product its underwriter prices are codes of theirs
    // rather than rows of ours, so they are read from the plan's card instead.
    if (isUnderwriterRated || selectedAdditionalBenefitIds.length === 0) return;
    axiosClient
      .post("benefit/additional", { ids: selectedAdditionalBenefitIds })
      .then((res) => setAdditionalBenefits(res.data ?? []))
      .catch(() => {
        toast.error("Could not load selected add-ons.");
      });
  }, [isUnderwriterRated, selectedAdditionalBenefitIds]);

  /* Confirm the price of a product its underwriter prices */
  useEffect(() => {
    if (!isUnderwriterRated || !productId) return;

    let active = true;
    setPricingStatus("pricing");
    setPricingError("");

    axiosClient
      .post(PREMIUM_RECALCULATION_ENDPOINT, {
        underwriter_product_id: productId,
        vehicle_value: pricedValue,
        product_rate_id: productRateId,
        additional_benefits: benefitKey ? benefitKey.split(",") : [],
        vehicle_registration_number: registrationNumber || undefined,
        purpose_type: purposeType || undefined,
      })
      .then((res) => {
        if (!active) return;
        const premium =
          res.data?.premium_amount?.one_time_payment ??
          res.data?.one_time_payment;
        const current = useInsuranceStore.getState().motorSubtype;
        if (typeof premium !== "number" || premium <= 0 || !current) {
          setPricingStatus("failed");
          setPricingError(PRICING_FAILED);
          return;
        }

        const shown =
          current.underwriter_product.premium_amount?.one_time_payment;
        if (shown != null && Math.abs(shown - premium) >= 1) {
          setRepricedFrom(shown);
        }

        // The payment page charges the plan's stored premium, so the confirmed
        // price is stored on the plan.
        setVehicleSubType({
          ...current,
          underwriter_product: {
            ...current.underwriter_product,
            premium_amount: {
              ...current.underwriter_product.premium_amount,
              one_time_payment: premium,
            },
          },
        });
        setPricingStatus("priced");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setPricingStatus("failed");
        setPricingError(apiErrorMessage(err, PRICING_FAILED));
      });

    return () => {
      active = false;
    };
  }, [
    isUnderwriterRated,
    productId,
    productRateId,
    benefitKey,
    pricedValue,
    registrationNumber,
    purposeType,
    pricingAttempt,
    setVehicleSubType,
  ]);

  /* Double-insurance check */
  useEffect(() => {
    if (!date) return;

    const regNum = vehicleDetails.vehicleNumber;

    if (period == null || !regNum) return;

    // Also covers a date brought back after a reload, which no one picked here:
    // the customer can't go on until the check is done.
    let active = true;
    setDoubleInsuranceStatus("checking");
    setConflictPolicies([]);
    setCoverConflict(null);

    fetch("/api/double-insurance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        policy_start_date: toApiDate(date),
        policy_end_date: toApiDate(addDays(date, Number(period))),
        vehicle_registration_number: regNum,
      }),
    })
      .then((res) => res.json())
      .then((data: DoubleInsuranceResult) => {
        if (!active) return;
        const inTheWay = coverInTheWay(data, date);
        if (inTheWay === null) {
          setDoubleInsuranceStatus("clear");
          return;
        }
        setDoubleInsuranceStatus("conflict");
        setConflictPolicies(data.callback_obj?.double_insurance ?? []);
        setCoverConflict(inTheWay === "unknown" ? null : inTheWay);
      })
      .catch(() => {
        if (!active) return;
        // On error let the user proceed — don't hard-block
        setDoubleInsuranceStatus("clear");
      });

    return () => {
      active = false;
    };
  }, [date, period, vehicleDetails.vehicleNumber]);

  const productName =
    motorSubType?.underwriter_product.name ?? "Insurance Plan";
  const underwriterName =
    motorSubType?.underwriter_product.underwriter_name ||
    motorSubType?.underwriter_product.underwriter?.name ||
    "—";
  const coverLabel =
    cover === "COMPREHENSIVE" ? "Comprehensive" : "Third Party";

  const coverStartDate = (selectedDate: string) => {
    setDate(selectedDate);
    localStorage.setItem("policy_start_date", selectedDate);
    setStartsAfterCover(null);
    if (selectedDate) {
      setDoubleInsuranceStatus("checking");
      setConflictPolicies([]);
      setCoverConflict(null);
    } else {
      setDoubleInsuranceStatus("idle");
    }
  };

  // Starts the cover the day after the one in the way ends.
  const startWhenCoverEnds = (day: string) => {
    const cover = coverConflict;
    coverStartDate(day);
    setStartsAfterCover(cover);
  };

  const selectedPaymentMethod = paymentMethods.find(
    (method) => method.id === selectedPaymentMethodId,
  );
  const paysInInstallments = selectedPaymentMethod?.uiKey === "installment";
  const installmentCount = Number(selectedPaymentMethod?.duration) || 0;

  const listedBenefits = isUnderwriterRated
    ? (motorSubType?.underwriter_product.additional_benefits ?? []).filter(
        (benefit) =>
          benefit.inclusive ||
          selectedAdditionalBenefitIds.includes(benefit.id),
      )
    : additionalBenefits;

  const canProceed =
    !!date &&
    selectedPaymentMethod !== undefined &&
    doubleInsuranceStatus !== "checking" &&
    doubleInsuranceStatus !== "conflict" &&
    (!isUnderwriterRated || pricingStatus === "priced");

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white border border-[#d7e8ee] rounded-xl p-6 md:p-8 space-y-6">
        {/* Plan overview */}
        <Card className="border border-[#d7e8ee] overflow-hidden">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-start gap-3">
              <div className="flex items-start gap-4 flex-1 min-w-0">
                <div className="min-w-0">
                  <h3 className="font-semibold text-[#1e3a5f] text-lg leading-tight">
                    {productName}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {underwriterName}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center text-xs font-medium text-[#1e3a5f] bg-[#f0f6f9] border border-[#d7e8ee] px-2.5 py-1 rounded-md shrink-0 self-start">
                {coverLabel}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[#d7e8ee] pt-5 text-sm">
              <div>
                <p className="text-xs text-slate-500 mb-0.5">Vehicle</p>
                <div className="flex items-center gap-1.5 font-medium text-[#1e3a5f]">
                  <Car className="w-3.5 h-3.5 text-primary" />
                  {vehicleDetails.vehicleNumber || "—"}
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-0.5">Premium</p>
                <p className="font-semibold text-[#1e3a5f]">
                  KES{" "}
                  {oneTimePayment > 0 ? oneTimePayment.toLocaleString() : "—"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Price confirmation for a product its underwriter prices */}
        {isUnderwriterRated && pricingStatus === "pricing" && (
          <div className="flex items-center gap-3 px-4 py-4 bg-blue-50 border border-blue-200 rounded-xl">
            <Loader2 className="w-5 h-5 text-blue-600 animate-spin shrink-0" />
            <div>
              <p className="text-sm font-semibold text-blue-800">
                Confirming your price
              </p>
              <p className="text-xs text-blue-600 mt-0.5">
                {underwriterName} is confirming the price for your vehicle...
              </p>
            </div>
          </div>
        )}

        {isUnderwriterRated && pricingStatus === "failed" && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-800">
                  This plan could not be priced for your vehicle
                </p>
                <p className="text-xs text-red-700 mt-0.5">{pricingError}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                className="border-red-200 text-red-800 hover:bg-red-100"
                onClick={() => setPricingAttempt((attempt) => attempt + 1)}
              >
                Try again
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="border-red-200 text-red-800 hover:bg-red-100"
                onClick={() => router.back()}
              >
                Choose another plan
              </Button>
            </div>
          </div>
        )}

        {isUnderwriterRated &&
          pricingStatus === "priced" &&
          repricedFrom != null && (
            <div className="flex items-start gap-2.5 px-4 py-3 bg-blue-50 border border-blue-200 rounded-xl">
              <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <p className="text-sm text-blue-800">
                The premium changed from KES {repricedFrom.toLocaleString()} to
                KES{" "}
                {(
                  motorSubType?.underwriter_product.premium_amount
                    ?.one_time_payment ?? 0
                ).toLocaleString()}{" "}
                since you chose this plan.
              </p>
            </div>
          )}

        {/* Payment method */}
        {paymentMethods.length > 1 && (
          <div>
            <p className="text-sm font-semibold text-[#1e3a5f] mb-3 px-1">
              Payment Method
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {paymentMethods.map((method) => {
                const isSelected = selectedPaymentMethodId === method.id;
                return (
                  <Card
                    key={method.id}
                    onClick={() => setSelectedPaymentMethodId(method.id)}
                    className={`cursor-pointer transition-all border-2 ${
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "border-[#d7e8ee] bg-white hover:border-primary/40"
                    }`}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-start gap-3">
                        <div
                          className={`p-2 rounded-lg shrink-0 ${isSelected ? "bg-primary/10" : "bg-[#f0f6f9]"}`}
                        >
                          <CreditCard
                            className={`w-4 h-4 ${isSelected ? "text-primary" : "text-muted-foreground"}`}
                          />
                        </div>
                        <div>
                          <p
                            className={`font-semibold text-sm ${isSelected ? "text-primary" : "text-[#1e3a5f]"}`}
                          >
                            {method.name}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                            {method.description}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Additional benefits */}
        {listedBenefits.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-[#1e3a5f] mb-3 px-1">
              Add-ons
            </p>
            <Card className="border border-[#d7e8ee]">
              <CardContent className="p-5 space-y-3">
                <div className="pb-3 border-b border-[#d7e8ee]">
                  <p className="text-sm font-semibold text-[#1e3a5f]">
                    Selected Add-ons
                  </p>
                </div>
                {listedBenefits.map((benefit) => (
                  <div
                    key={benefit.id}
                    className="flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                      <p className="text-sm text-[#1e3a5f] truncate">
                        {benefit.name}
                      </p>
                    </div>
                    <p className="text-sm font-medium text-[#1e3a5f] shrink-0">
                      {benefitAmount(
                        benefit,
                        isUnderwriterRated && Boolean(benefit.inclusive),
                      )}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Referral code */}
        <div>
          <p className="text-sm font-semibold text-[#1e3a5f] mb-3 px-1">
            Referral Code
          </p>
          <Card className="border border-[#d7e8ee]">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 pb-3 border-b border-[#d7e8ee]">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-[#1e3a5f]">
                    Have a referral code?
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Enter a referral code if you were referred by an agent or
                    partner.
                  </p>
                </div>
              </div>
              <div className="flex gap-3 flex-wrap mt-4">
                <div className="flex-1 min-w-[200px]">
                  <input
                    type="text"
                    value={referralCode ?? ""}
                    onChange={(e) => setReferralCode(e.target.value)}
                    placeholder="Enter referral code (optional)"
                    className="w-full border border-[#d7e8ee] rounded-lg px-3 py-2.5 text-sm text-[#1e3a5f] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white placeholder:text-muted-foreground"
                  />
                </div>
                <Button
                  variant="outline"
                  className="shrink-0 text-[#1e3a5f] hover:bg-[#f0f6f9] w-full sm:w-auto"
                  onClick={() => setReferralCode(null)}
                  disabled={!referralCode}
                >
                  Clear
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Cover start date */}
        <div>
          <p className="text-sm font-semibold text-[#1e3a5f] mb-3 px-1">
            Cover Start Date
          </p>
          <Card
            className="border border-[#d7e8ee] cursor-pointer"
            onClick={() => dateInputRef.current?.showPicker()}
          >
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <CalendarDays className="w-5 h-5 text-primary shrink-0" />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground mb-1">
                    Select the date your cover should begin
                  </p>
                  <input
                    ref={dateInputRef}
                    type="date"
                    value={date}
                    onChange={(e) => coverStartDate(e.target.value)}
                    min={formatDate(today)}
                    className="w-full border border-[#d7e8ee] rounded-lg px-3 py-2 text-sm text-[#1e3a5f] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white cursor-pointer"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Double-insurance check result */}
          {doubleInsuranceStatus === "checking" && (
            <div className="flex items-center gap-3 mt-3 px-4 py-4 bg-blue-50 border border-blue-200 rounded-xl">
              <Loader2 className="w-5 h-5 text-blue-600 animate-spin shrink-0" />
              <div>
                <p className="text-sm font-semibold text-blue-800">
                  Checking for existing coverage
                </p>
                <p className="text-xs text-blue-600 mt-0.5">
                  Verifying this vehicle has no active policy for the selected
                  period...
                </p>
              </div>
            </div>
          )}

          {doubleInsuranceStatus === "clear" && (
            <div className="flex items-center gap-2.5 mt-3 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <p className="text-sm font-medium text-emerald-700">
                {startsAfterCover && startsAfterCover.availableFrom === date
                  ? `Your cover starts on ${formatDay(date)}, the day after your ${startsAfterCover.insurer} cover ends.`
                  : "Coverage check complete."}
              </p>
            </div>
          )}

          {doubleInsuranceStatus === "conflict" && coverConflict && (
            <InsuredElsewhere
              registration={vehicleDetails.vehicleNumber?.trim() ?? ""}
              cover={coverConflict}
              onStartThen={startWhenCoverEnds}
            />
          )}

          {doubleInsuranceStatus === "conflict" && !coverConflict && (
            <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <p className="text-sm font-semibold text-amber-800">
                  Existing coverage detected
                </p>
              </div>

              <div className="space-y-2">
                {conflictPolicies.map((p) => (
                  <div
                    key={p.insurance_certificate_no}
                    className="bg-white border border-amber-200 rounded-lg px-4 py-3 space-y-1"
                  >
                    <p className="text-sm font-semibold text-[#1e3a5f]">
                      {p.member_company_name}
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-[11px] text-muted-foreground">
                      <span>Certificate: {p.insurance_certificate_no}</span>
                      <span>Reg: {p.registration_number}</span>
                      <span>Expires: {p.cover_end_date}</span>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-xs text-amber-700">
                This vehicle already has active coverage during the selected
                period. Please choose a different start date.
              </p>
            </div>
          )}
        </div>

        {/* Total payment */}
        <Card className="border border-[#d7e8ee] bg-[#1e3a5f]">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-white/70 text-sm font-medium">Total Premium</p>
              <p className="text-3xl font-bold text-white mt-1">
                KES {oneTimePayment > 0 ? oneTimePayment.toLocaleString() : "0"}
              </p>
              {paysInInstallments && (
                <p className="text-white/70 text-xs mt-1">
                  Paid in {installmentCount > 0 ? `${installmentCount} ` : ""}
                  installments. The first is charged when you pay.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* NB note */}
        <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
          <span className="font-semibold">Note:</span> Vehicle valuation is
          mandatory for comprehensive products before cover can be activated.
        </p>

        {/* Actions */}
        <div className="flex gap-4">
          <Button
            variant="outline"
            className="flex-1 border-[#d7e8ee] text-[#1e3a5f] hover:bg-[#f0f6f9]"
            onClick={() => router.back()}
          >
            Back
          </Button>
          <Button
            className="flex-1 text-white"
            onClick={() => router.push("/dashboard/payment-method")}
            disabled={!canProceed}
          >
            {doubleInsuranceStatus === "checking"
              ? "Checking coverage..."
              : isUnderwriterRated && pricingStatus === "pricing"
                ? "Confirming price..."
                : "Proceed to Payment"}
          </Button>
        </div>
        {paymentMethods.length === 0 && (
          <p className="text-xs text-red-500 text-center -mt-2">
            Payment methods unavailable. Please refresh the page to try again.
          </p>
        )}
      </div>
    </div>
  );
};

export default PaymentSummary;
