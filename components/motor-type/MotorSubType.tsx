"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { Button } from "../ui/button";
import { useInsuranceStore } from "@/stores/insuranceStore";
import {
  AdditionalBenefit,
  CoverageDetails,
  MotorSubTypeItem,
  ProductBenefits,
} from "@/types/data";
import {
  POLICY_ENDPOINT,
  PREMIUM_RECALCULATION_ENDPOINT,
  PRODUCT_COVERAGE_DETAILS_ENDPOINT,
} from "@/utilities/endpoints";
import { useVehicleStore } from "@/stores/vehicleStore";
import { useUserStore } from "@/stores/userStore";
import { ACCESS_TOKEN } from "@/utilities/constants";
import { axiosClient } from "@/utilities/axios-client";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  ShieldCheck,
  Building2,
  Loader2,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "../ui/skeleton";
import { toast } from "sonner";
import { apiErrorMessage } from "@/utilities/api-error";
import { usePageDraft } from "@/hooks/usePageDraft";

type Props = {
  motor_type: string | undefined;
  product_type: string | undefined;
};

type BenefitsSectionProps = {
  productId: string;
  includedBenefits?: AdditionalBenefit[];
  showCollapsible?: boolean;
};

const BenefitsSection: React.FC<BenefitsSectionProps> = ({
  productId,
  showCollapsible = false,
}) => {
  const [productBenefits, setProductBenefits] = useState<ProductBenefits>();
  const [coverageDetails, setCoverageDetails] = useState<CoverageDetails>();
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "benefits" | "excesses" | "coverage"
  >("benefits");
  const [expandedBenefits, setExpandedBenefits] = useState(false);
  const [expandedExcesses, setExpandedExcesses] = useState(false);
  const [expandedCoverage, setExpandedCoverage] = useState(false);
  const [coverageLoading, setCoverageLoading] = useState(false);

  useEffect(() => {
    // Fetch benefits and excesses
    axiosClient
      .get("benefit/extras", { params: { underwriter_product_id: productId } })
      .then((response) => setProductBenefits(response.data))
      .catch(() => setFetchError(true))
      .finally(() => setLoading(false));

    // Fetch coverage details
    setCoverageLoading(true);
    axiosClient
      .get(PRODUCT_COVERAGE_DETAILS_ENDPOINT, {
        params: { underwriter_product_id: productId },
      })
      .then((response) => setCoverageDetails(response.data))
      .catch(() => setFetchError(true))
      .finally(() => setCoverageLoading(false));
  }, [productId]);

  if (loading) {
    return (
      <p className="text-xs text-muted-foreground py-2 animate-pulse">
        Loading details…
      </p>
    );
  }

  if (fetchError || !productBenefits) {
    return (
      <p className="text-xs text-muted-foreground py-2">
        Plan details unavailable.
      </p>
    );
  }

  const product_benefits = productBenefits.product_benefits ?? [];
  const applicable_excesses = productBenefits.applicable_excesses ?? [];

  // Check if sections should be collapsible (more than 3 items)
  const needsBenefitsCollapsible =
    showCollapsible && product_benefits.length > 3;
  const needsExcessesCollapsible =
    showCollapsible && applicable_excesses.length > 3;
  const showAllBenefits = expandedBenefits || !needsBenefitsCollapsible;
  const showAllExcesses = expandedExcesses || !needsExcessesCollapsible;

  const coverageDetailsData = coverageDetails?.coverage_details;
  const hasCoverageDetails =
    coverageDetailsData && coverageDetailsData.length > 0 && !coverageLoading;
  const needsCoverageCollapsible =
    showCollapsible && coverageDetailsData && coverageDetailsData.length > 5;
  const showAllCoverage = expandedCoverage || !needsCoverageCollapsible;

  if (
    product_benefits.length === 0 &&
    applicable_excesses.length === 0 &&
    !hasCoverageDetails
  ) {
    return (
      <p className="text-xs text-muted-foreground py-2">
        No additional details available for this plan.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex gap-2 border-b border-[#d7e8ee] pb-1 overflow-x-auto custom-scrollbar">
        {product_benefits.length > 0 && (
          <button
            type="button"
            onClick={() => setActiveTab("benefits")}
            className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-t-lg transition-colors ${
              activeTab === "benefits"
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground hover:text-[#1e3a5f] hover:bg-[#f0f6f9]"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Benefits
          </button>
        )}
        {applicable_excesses.length > 0 && (
          <button
            type="button"
            onClick={() => setActiveTab("excesses")}
            className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-t-lg transition-colors ${
              activeTab === "excesses"
                ? "border-b-2 border-amber-500 text-amber-500"
                : "text-muted-foreground hover:text-[#1e3a5f] hover:bg-[#f0f6f9]"
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5" />
            Excesses
          </button>
        )}
        {hasCoverageDetails && (
          <button
            type="button"
            onClick={() => setActiveTab("coverage")}
            className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-t-lg transition-colors ${
              activeTab === "coverage"
                ? "border-b-2 border-blue-500 text-blue-500"
                : "text-muted-foreground hover:text-[#1e3a5f] hover:bg-[#f0f6f9]"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Coverage & Exclusions
          </button>
        )}
      </div>

      {/* Tab Content */}
      <div className="border border-[#d7e8ee] rounded-b-xl overflow-hidden bg-white">
        {activeTab === "benefits" && product_benefits.length > 0 && (
          <div className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-max text-left text-sm">
                <thead className="bg-[#f0f6f9] text-[#1e3a5f]">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-sm">Benefit</th>
                    <th className="px-4 py-3 font-semibold text-sm">Limits</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d7e8ee]">
                  {product_benefits
                    .slice(0, showAllBenefits ? product_benefits.length : 3)
                    .map((benefit) => (
                      <tr
                        key={benefit.id}
                        className="hover:bg-[#f0f6f9]/50 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <p className="text-[#1e3a5f] font-medium">
                                {benefit.name ?? "—"}
                              </p>
                              {benefit.description && (
                                <p className="text-xs text-muted-foreground mt-1">
                                  {benefit.description}
                                </p>
                              )}
                              {/* Reinstatements */}
                              {benefit.reinstatement &&
                                benefit.reinstatement.length > 0 && (
                                  <div className="mt-2 pt-2 border-t border-[#d7e8ee]">
                                    <p className="text-xs font-semibold text-[#1e3a5f] mb-1.5">
                                      Reinstatements
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                      {benefit.reinstatement.map(
                                        (reinstatement, idx) => (
                                          <span
                                            key={idx}
                                            className="inline-flex items-center text-[10px] font-medium bg-white border border-[#d7e8ee] text-primary px-2 py-1 rounded-md"
                                          >
                                            {reinstatement.label}
                                            {reinstatement.minimum_amount !=
                                              null &&
                                              reinstatement.minimum_amount >
                                                0 && (
                                                <>
                                                  {" "}
                                                  - Min{" "}
                                                  {reinstatement.minimum_amount.toLocaleString()}{" "}
                                                  {reinstatement.currency ??
                                                    "KES"}
                                                </>
                                              )}
                                          </span>
                                        ),
                                      )}
                                    </div>
                                  </div>
                                )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1.5">
                            {(benefit.limits ?? []).map((limit, i) => {
                              // Skip limits with amount 0
                              if (
                                limit.amount != null &&
                                Number(limit.amount) === 0
                              ) {
                                return null;
                              }
                              return (
                                <span
                                  key={i}
                                  className="inline-flex items-center text-[10px] font-medium bg-primary/5 text-primary border border-primary/15 px-2 py-1 rounded-md"
                                >
                                  {limit.label ? `${limit.label}: ` : ""}
                                  {limit.amount != null
                                    ? Number(limit.amount).toLocaleString()
                                    : "—"}{" "}
                                  {limit.currency ?? ""}
                                </span>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            {needsBenefitsCollapsible && (
              <div className="px-4 py-3 border-t border-[#d7e8ee]">
                <button
                  type="button"
                  onClick={() => setExpandedBenefits(!expandedBenefits)}
                  className="flex items-center gap-1.5 text-xs font-medium text-primary hover:bg-primary/5 rounded-lg px-2 py-1"
                >
                  {expandedBenefits
                    ? "Show less"
                    : `Show all ${product_benefits.length} benefits`}
                  {expandedBenefits ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === "excesses" && applicable_excesses.length > 0 && (
          <div className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-max text-left text-sm">
                <thead className="bg-[#fff8f0] text-[#1e3a5f]">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-sm">
                      Excess Name
                    </th>
                    <th className="px-4 py-3 font-semibold text-sm">
                      Percentage
                    </th>
                    <th className="px-4 py-3 font-semibold text-sm">
                      Amount Range
                    </th>
                    <th className="px-4 py-3 font-semibold text-sm">
                      Conditions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d7e8ee]">
                  {applicable_excesses
                    .slice(0, showAllExcesses ? applicable_excesses.length : 3)
                    .map((excess) => (
                      <tr
                        key={excess.id}
                        className="hover:bg-[#fff8f0]/60 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <p className="text-[#1e3a5f] font-medium">
                            {excess.name ?? "—"}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          {excess.percentage != null &&
                          excess.percentage > 0 ? (
                            <span className="inline-flex items-center text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-1 rounded-full">
                              {excess.percentage}%
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-col gap-0.5">
                            {excess.minimum_amount != null &&
                            excess.minimum_amount > 0 ? (
                              <span className="text-[#1e3a5f]">
                                Min: {excess.minimum_amount.toLocaleString()}{" "}
                                {excess.currency ?? ""}
                              </span>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                            {excess.maximum_amount != null &&
                            excess.maximum_amount > 0 ? (
                              <span className="text-[#1e3a5f]">
                                Max: {excess.maximum_amount.toLocaleString()}{" "}
                                {excess.currency ?? ""}
                              </span>
                            ) : null}
                            {excess.additional_amount != null &&
                            excess.additional_amount > 0 ? (
                              <span className="text-[#1e3a5f]">
                                Additional:{" "}
                                {excess.additional_amount.toLocaleString()}{" "}
                                {excess.currency ?? ""}
                              </span>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-col gap-1">
                            {excess.conditions &&
                            excess.conditions !== "nil" ? (
                              <p className="text-xs text-muted-foreground italic">
                                {excess.conditions}
                              </p>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                            {excess.additional_amount != null &&
                            excess.additional_amount > 0 &&
                            excess.conditions &&
                            excess.conditions !== "nil" ? (
                              <p className="text-[10px] text-amber-600 font-medium">
                                + {excess.conditions}
                              </p>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            {needsExcessesCollapsible && (
              <div className="px-4 py-3 border-t border-[#d7e8ee]">
                <button
                  type="button"
                  onClick={() => setExpandedExcesses(!expandedExcesses)}
                  className="flex items-center gap-1.5 text-xs font-medium text-primary hover:bg-primary/5 rounded-lg px-2 py-1"
                >
                  {expandedExcesses
                    ? "Show less"
                    : `Show all ${applicable_excesses.length} excesses`}
                  {expandedExcesses ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === "coverage" &&
          coverageDetails?.coverage_details &&
          coverageDetails.coverage_details.length > 0 && (
            <div className="p-4 space-y-4 max-h-64 overflow-y-auto custom-scrollbar">
              {coverageLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-5 h-5 text-primary animate-spin" />
                  <span className="ml-2 text-sm text-muted-foreground">
                    Loading coverage details...
                  </span>
                </div>
              ) : (
                <div className="space-y-4">
                  {coverageDetails.coverage_details
                    .slice(
                      0,
                      showAllCoverage
                        ? coverageDetails.coverage_details.length
                        : 5,
                    )
                    .map((item, idx) => (
                      <div
                        key={idx}
                        className="border-b border-[#d7e8ee] last:border-0 pb-4 last:pb-0"
                      >
                        <h4 className="text-sm font-semibold text-[#1e3a5f] mb-1">
                          {item.header}
                        </h4>
                        {item.description && (
                          <p className="text-xs text-muted-foreground mb-2">
                            {item.description}
                          </p>
                        )}
                        {item.conditions?.length > 0 && (
                          <ul className="space-y-1">
                            {item.conditions.map((condition, condIdx) => (
                              <li
                                key={condIdx}
                                className="flex items-start gap-2 text-xs text-muted-foreground"
                              >
                                <span className="text-primary mt-0.5 shrink-0">
                                  •
                                </span>
                                <span>{condition}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                </div>
              )}
              {needsCoverageCollapsible && (
                <div className="px-4 py-3 border-t border-[#d7e8ee]">
                  <button
                    type="button"
                    onClick={() => setExpandedCoverage(!expandedCoverage)}
                    className="flex items-center gap-1.5 text-xs font-medium text-primary hover:bg-primary/5 rounded-lg px-2 py-1"
                  >
                    {expandedCoverage
                      ? "Show less"
                      : `Show all ${coverageDetails.coverage_details.length} items`}
                    {expandedCoverage ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
      </div>
    </div>
  );
};

const MotorSubtype: React.FC<Props> = ({ motor_type, product_type }: Props) => {
  const router = useRouter();
  const [subtypes, setSubtypes] = useState<MotorSubTypeItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [openBenefits, setOpenBenefits] = useState<Record<string, boolean>>({});

  // Per-product selected add-ons: { [productId]: AdditionalBenefit[] }. A page
  // draft, so that a reload (such as switching "Desktop site" on a phone) keeps them.
  const [
    selectedBenefitsPerProduct,
    setSelectedBenefitsPerProduct,
    clearSelectedBenefitsDraft,
  ] = usePageDraft<Record<string, AdditionalBenefit[]>>(
    "motor-subtype:add-ons",
    {},
  );

  // Per-product recalculated premium: { [productId]: number }
  const [recalculatedPremiums, setRecalculatedPremiums] = useState<
    Record<string, number>
  >({});

  // Per-product recalculation loading state: { [productId]: boolean }
  const [recalculatingPremium, setRecalculatingPremium] = useState<
    Record<string, boolean>
  >({});

  // The latest recalculation started for each product. A response to an older
  // one is dropped, so a slow reply can never put an earlier selection's price
  // beside a later selection.
  const recalculationRuns = useRef<Record<string, number>>({});

  const {
    vehicleValue,
    motorType,
    cover: selectedCover,
    tpoOption: tpoCategory,
  } = useInsuranceStore();
  const setVehicleSubType = useInsuranceStore(
    (state) => state.setVehicleSubType,
  );
  const setSelectedAdditionalBenefitIds = useInsuranceStore(
    (state) => state.setSelectedAdditionalBenefitIds,
  );
  const { seating_capacity, tonnage, vehicleDetails } = useVehicleStore();
  const profile = useUserStore((state) => state.profile);
  const setCoverStep = useInsuranceStore((state) => state.setCoverStep);

  // The vehicle searched before the plans, which comprehensive cover is priced on.
  // Only its registration goes to the backend, which reads the make, model and year
  // from the search itself. The purpose category prices a commercial vehicle's
  // cover until it is registered.
  const registrationNumber = vehicleDetails.vehicleNumber?.trim() ?? "";
  const purposeType = Number(vehicleDetails.vehiclePurposeCategory) || 0;
  const vehiclePricing = useMemo(
    () => ({
      vehicle_registration_number: registrationNumber || undefined,
      purpose_type: purposeType || undefined,
    }),
    [registrationNumber, purposeType],
  );

  useEffect(() => {
    let API_URL = "";
    const BASE_URL = `${POLICY_ENDPOINT}/products/subtype/${motorType?.name}?product_type=${product_type}`;

    if (product_type === "COMPREHENSIVE" && motorType?.name) {
      const urlString =
        motor_type === "PSV"
          ? `seating_capacity=${seating_capacity}`
          : ["COMMERCIAL", "PRIME COMMERCIAL VEHICLES"].includes(motorType.name)
            ? `tonnage=${tonnage}`
            : "";
      const pricing = new URLSearchParams();
      if (registrationNumber) {
        pricing.set("vehicle_registration_number", registrationNumber);
      }
      if (purposeType > 0) pricing.set("purpose_type", String(purposeType));
      const pricingString = pricing.toString();
      API_URL = `${BASE_URL}&vehicle_value=${vehicleValue}${urlString ? `&${urlString}` : ""}${pricingString ? `&${pricingString}` : ""}`;
    }

    if (selectedCover === "THIRD_PARTY") {
      const params = `&tpo_category=${tpoCategory}`;
      const specParam = tpoCategory?.startsWith("COMMERCIAL")
        ? `&tonnage=${tonnage}`
        : seating_capacity
          ? `&seating_capacity=${seating_capacity}`
          : "";
      API_URL = `${BASE_URL}${params}${specParam}`;
    }

    if (API_URL !== "") {
      axiosClient
        .post(API_URL, { additional_benefits: [] })
        .then((res) => {
          setSubtypes(res.data.underwriter_products || []);
        })
        .catch((err: unknown) => {
          setError(
            err instanceof Error ? err.message : "An unknown error occurred",
          );
        })
        .finally(() => setLoading(false));
    }
    setCoverStep(3);
  }, [
    motorType?.name,
    vehicleValue,
    product_type,
    motor_type,
    seating_capacity,
    selectedCover,
    setCoverStep,
    tonnage,
    tpoCategory,
    registrationNumber,
    purposeType,
  ]);

  /**
   * Calls the premium recalculation API for a specific product and updates
   * its displayed premium in local state.
   *
   * If the price cannot be worked out, the add-on that was just ticked or
   * unticked is put back as it was, so the price on the card is always the
   * price of what is ticked, and the reason is shown.
   */
  const recalculatePremium = useCallback(
    async (
      productId: string,
      productRateId: string | undefined,
      selectedBenefits: AdditionalBenefit[],
      previousBenefits: AdditionalBenefit[],
    ) => {
      const run = (recalculationRuns.current[productId] ?? 0) + 1;
      recalculationRuns.current[productId] = run;
      const isLatest = () => recalculationRuns.current[productId] === run;

      setRecalculatingPremium((prev) => ({ ...prev, [productId]: true }));
      try {
        const response = await axiosClient.post(
          PREMIUM_RECALCULATION_ENDPOINT,
          {
            underwriter_product_id: productId,
            vehicle_value: vehicleValue,
            product_rate_id: productRateId,
            additional_benefits: selectedBenefits.map((b) => b.id),
            ...vehiclePricing,
          },
        );
        if (!isLatest()) return;
        const data = response.data;
        // Accept either { premium_amount: { one_time_payment } } or { one_time_payment }
        const newPremium =
          data?.premium_amount?.one_time_payment ?? data?.one_time_payment;
        if (newPremium != null) {
          setRecalculatedPremiums((prev) => ({
            ...prev,
            [productId]: newPremium,
          }));
        }
      } catch (err) {
        if (!isLatest()) return;
        setSelectedBenefitsPerProduct((prev) => ({
          ...prev,
          [productId]: previousBenefits,
        }));
        toast.error("Could not update the price", {
          description: apiErrorMessage(err, "Please try again."),
        });
      } finally {
        if (isLatest()) {
          setRecalculatingPremium((prev) => ({ ...prev, [productId]: false }));
        }
      }
    },
    [vehicleValue, vehiclePricing, setSelectedBenefitsPerProduct],
  );

  // Add-ons brought back after a reload are priced again once the plans have
  // loaded, rather than shown at a price kept from before, and only those a plan
  // still offers are kept.
  const repricedRestoredAddOns = useRef(false);
  useEffect(() => {
    if (repricedRestoredAddOns.current || loading) return;
    repricedRestoredAddOns.current = true;
    if (Object.keys(selectedBenefitsPerProduct).length === 0) return;

    const kept: Record<string, AdditionalBenefit[]> = {};
    for (const item of subtypes) {
      const product = item.underwriter_product;
      const offered = new Set(
        (product.additional_benefits ?? []).map((benefit) => benefit.id),
      );
      const selected = (selectedBenefitsPerProduct[product.id] ?? []).filter(
        (benefit) => offered.has(benefit.id),
      );
      if (selected.length === 0) continue;
      kept[product.id] = selected;
      void recalculatePremium(product.id, item.product_rate?.id, selected, []);
    }
    setSelectedBenefitsPerProduct(kept);
  }, [
    loading,
    subtypes,
    selectedBenefitsPerProduct,
    recalculatePremium,
    setSelectedBenefitsPerProduct,
  ]);

  // Signed in when there is both an access token and a profile, as on the vehicle
  // details page.
  const isSignedIn = () => {
    try {
      const token = document.cookie
        .split("; ")
        .map((cookie) => cookie.trim())
        .find((cookie) => cookie.startsWith(`${ACCESS_TOKEN}=`));
      return Boolean(token && token.split("=")[1] && profile);
    } catch {
      return false;
    }
  };

  const handleSelect = (item: MotorSubTypeItem) => {
    const product = item.underwriter_product;
    const recalculated = recalculatedPremiums[product.id];

    // Carry the recalculated premium forward if one exists
    const itemToStore: MotorSubTypeItem =
      recalculated != null
        ? {
            ...item,
            underwriter_product: {
              ...product,
              premium_amount: { one_time_payment: recalculated },
            },
          }
        : item;

    setVehicleSubType(itemToStore);

    const selectedBenefits = selectedBenefitsPerProduct[product.id] ?? [];
    setSelectedAdditionalBenefitIds(selectedBenefits.map((b) => b.id));
    clearSelectedBenefitsDraft();

    const insuringExisting =
      typeof window !== "undefined" &&
      localStorage.getItem("insure_existing_vehicle") === "true";
    if (insuringExisting) {
      router.push("/dashboard/payment-summary");
    } else if (product_type === "COMPREHENSIVE") {
      // The vehicle was searched before the plans, so a signed-in customer goes
      // on to pay and a guest signs up first.
      router.push(
        isSignedIn()
          ? "/dashboard/payment-summary"
          : `/personal-details?product_type=${product_type}&motor_type=${motor_type}`,
      );
    } else {
      router.push(
        `/vehicle-details?product_type=${product_type}&motor_type=${motor_type}`,
      );
    }
  };

  const getYomRange = (range: number) => {
    const now = new Date().getFullYear();
    return `${now - range} – ${now}`;
  };

  const toggleBenefits = (id: string) => {
    setOpenBenefits((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleBenefit = (
    event: React.ChangeEvent<HTMLInputElement>,
    benefit: AdditionalBenefit,
    productId: string,
    productRateId: string | undefined,
  ) => {
    const previous = selectedBenefitsPerProduct[productId] ?? [];
    // Add-ons in one group are alternatives, such as loss of use for 10, 20 or
    // 30 days, so ticking one unticks any other from its group.
    const updated = event.target.checked
      ? [
          ...previous.filter(
            (b) =>
              b.id !== benefit.id &&
              !(benefit.group && b.group === benefit.group),
          ),
          benefit,
        ]
      : previous.filter((b) => b.id !== benefit.id);

    setSelectedBenefitsPerProduct((prev) => ({
      ...prev,
      [productId]: updated,
    }));

    // Recalculate premium for this product with the updated benefit selection
    recalculatePremium(productId, productRateId, updated, previous);
  };

  return (
    <>
      {loading ? (
        <div className="grid gap-5 grid-cols-1 lg:grid-cols-2 max-w-5xl mx-auto">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="bg-white border border-[#d7e8ee] rounded-xl overflow-hidden animate-pulse"
            >
              <Skeleton className="h-24" />
              <div className="p-5 space-y-3">
                <Skeleton className="h-3 rounded w-3/4" />
                <Skeleton className="h-3 rounded w-1/2" />
                <Skeleton className="h-10 rounded mt-4" />
              </div>
            </div>
          ))}
        </div>
      ) : error || subtypes.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <ShieldCheck className="w-8 h-8 text-muted-foreground/40" />
          <p className="text-muted-foreground font-medium">
            No plans available
          </p>
          <p className="text-sm text-muted-foreground">
            No plans match your selection.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 mx-auto">
          {subtypes.map((item, index) => {
            const product = item.underwriter_product;
            const isOpen = openBenefits[product?.id] ?? false;
            const hasAdditionalBenefits =
              (product?.additional_benefits?.length ?? 0) > 0;

            const selectedBenefits =
              selectedBenefitsPerProduct[product?.id] ?? [];
            const isUnderwriterRated = product?.rating_source === "underwriter";
            const displayPremium =
              recalculatedPremiums[product?.id] ??
              product?.premium_amount?.one_time_payment;
            const isRecalculating = recalculatingPremium[product?.id] ?? false;

            return (
              <div
                key={index}
                className="bg-white border border-[#d7e8ee] rounded-xl transition-all duration-200 overflow-hidden flex flex-col"
              >
                {/* Card header — navy band */}
                <div className="bg-[#1e3a5f] px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-white leading-tight">
                        {product?.name ?? "Unnamed Plan"}
                      </h2>
                      <div className="flex items-start gap-1.5 mt-1">
                        <Building2 className="w-3 h-3 text-white/50 shrink-0 mt-0.5" />
                        <p className="text-xs text-white/60">
                          {product?.underwriter?.name ?? "—"}
                        </p>
                      </div>
                    </div>
                    {displayPremium != null && (
                      <div className="text-right shrink-0">
                        {isRecalculating ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <Loader2 className="w-4 h-4 text-white/60 animate-spin" />
                            <p className="text-xs text-white/60">
                              Recalculating…
                            </p>
                          </div>
                        ) : (
                          <p className="text-lg font-bold text-white">
                            KES {displayPremium.toLocaleString()}
                          </p>
                        )}
                        <p className="text-xs text-white/60">
                          one-time premium
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-5 flex flex-col flex-grow">
                  {/* Description */}
                  {product?.description && (
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                      {product.description}
                    </p>
                  )}

                  {/* Stat chips */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {item.product_rate?.rate != null && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium bg-[#f0f6f9] text-[#1e3a5f] border border-[#d7e8ee] px-2.5 py-1 rounded-md">
                        {item.product_rate?.rate}% rate
                      </span>
                    )}
                    {product?.period != null && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium bg-[#f0f6f9] text-[#1e3a5f] border border-[#d7e8ee] px-2.5 py-1 rounded-md">
                        {product.period} days
                      </span>
                    )}
                    {product?.subtype && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium bg-[#f0f6f9] text-[#1e3a5f] border border-[#d7e8ee] px-2.5 py-1 rounded-md">
                        {product.subtype}
                      </span>
                    )}
                    {product?.yom_range != null && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium bg-[#f0f6f9] text-[#1e3a5f] border border-[#d7e8ee] px-2.5 py-1 rounded-md">
                        {getYomRange(product.yom_range)}
                      </span>
                    )}
                  </div>

                  {/* Additional benefits */}
                  {hasAdditionalBenefits && (
                    <div className="mb-4">
                      <div className="mb-2.5">
                        <p className="text-sm font-semibold text-[#1e3a5f]">
                          {item.product_rate?.additional_benefit_inclusivity ===
                          "EXCLUSIVE"
                            ? "Optional Add-ons"
                            : "Included Benefits"}
                        </p>
                      </div>
                      <div className="space-y-2">
                        {(product?.additional_benefits ?? []).map((benefit) => {
                          const isChecked = selectedBenefits.some(
                            (b) => b.id === benefit.id,
                          );
                          const isExclusive =
                            item.product_rate
                              ?.additional_benefit_inclusivity === "EXCLUSIVE";
                          // An add-on the underwriter includes free on this
                          // vehicle, such as Sanlam's excess protector on a
                          // premier car, is part of the cover already.
                          const isIncludedFree =
                            isUnderwriterRated && Boolean(benefit.inclusive);
                          // Auto-check if benefit is included/inclusive AND not exclusive mode
                          const isAutoChecked =
                            isIncludedFree ||
                            (!isExclusive &&
                              (benefit.included || benefit.inclusive));
                          const shouldShowCheckbox =
                            !isIncludedFree &&
                            (isExclusive || !benefit.included);
                          // Disable checkbox when auto-checked (included/inclusive in non-exclusive mode)
                          const isCheckboxDisabled =
                            isIncludedFree ||
                            (!isExclusive &&
                              (benefit.included || benefit.inclusive));

                          return (
                            <label
                              key={benefit.id}
                              className={cn(
                                "flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors",
                                isChecked
                                  ? "border-primary bg-primary/5"
                                  : "border-[#d7e8ee] hover:bg-[#f0f6f9]",
                                isCheckboxDisabled &&
                                  "cursor-default opacity-70",
                              )}
                            >
                              {shouldShowCheckbox && (
                                <input
                                  name={benefit.id}
                                  type="checkbox"
                                  checked={isChecked || isAutoChecked}
                                  onChange={(e) =>
                                    toggleBenefit(
                                      e,
                                      benefit,
                                      product.id,
                                      item.product_rate?.id,
                                    )
                                  }
                                  className="accent-primary cursor-pointer shrink-0"
                                  disabled={isCheckboxDisabled}
                                />
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-[#1e3a5f]">
                                  {benefit.name ?? "—"}
                                </p>
                                {isIncludedFree ? (
                                  <p className="text-xs text-muted-foreground mt-0.5">
                                    Included
                                  </p>
                                ) : (
                                  ((benefit.base_amount ?? 0) > 0 ||
                                    (benefit.percentage ?? 0) > 0) && (
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                      {(benefit.base_amount ?? 0) > 0
                                        ? `${benefit.base_amount!.toLocaleString()} ${benefit.currency ?? ""}`
                                        : `${benefit.percentage}%`}
                                      {(benefit.duration_days ?? 0) > 0 &&
                                        ` · ${benefit.duration_days} days`}
                                    </p>
                                  )
                                )}
                              </div>
                              {(isChecked || isAutoChecked) && (
                                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                              )}
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Toggle plan details */}
                  <button
                    type="button"
                    onClick={() => toggleBenefits(product?.id)}
                    className="w-full flex items-center justify-between text-sm font-medium text-primary hover:bg-primary/5 rounded-lg px-3 py-2.5 transition-colors border border-primary/15 mb-3"
                  >
                    <span>{isOpen ? "Hide" : "View"} plan details</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="mb-4 border border-[#d7e8ee] rounded-xl bg-[#fafbfc]">
                      <BenefitsSection
                        productId={product?.id}
                        showCollapsible
                        {...(item.product_rate
                          ?.additional_benefit_inclusivity ===
                          "ALL_INCLUSIVE" &&
                          hasAdditionalBenefits && {
                            includedBenefits: product.additional_benefits,
                          })}
                      />
                    </div>
                  )}

                  <div className="mt-auto">
                    <Button
                      size="lg"
                      onClick={() => handleSelect(item)}
                      disabled={isRecalculating}
                      className="w-full bg-[#1e3a5f] hover:bg-[#397397] text-white gap-2"
                    >
                      Select Plan
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
};

export default MotorSubtype;
