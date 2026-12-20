"use client";
import { useInsuranceStore } from "@/stores/insuranceStore";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Field, FieldLabel } from "@/components/ui/field";
import { Card, CardContent } from "./ui/card";
import { axiosAuthClient, axiosClient } from "@/utilities/axios-client";
import { usePersonalDetailsStore } from "@/stores/personalDetailsStore";
import { toast } from "sonner";
import { AlertCircle, Loader2, LucideUser, LucideUsers } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { useVehicleStore } from "@/stores/vehicleStore";
import { useUserStore } from "@/stores/userStore";
import { ACCESS_TOKEN } from "@/utilities/constants";
import { getVehicleValueLimitError } from "@/utilities/validation-schemas";
import { AxiosError } from "axios";
import { clearPageDrafts, usePageDraft } from "@/hooks/usePageDraft";

type Props = {
  motor_type: string | undefined;
  product_type?: string | undefined;
  isAddVehicleOnly?: boolean;
};

type SearchStatus = "idle" | "success" | "error";
const MOTOR_TYPE_REDIRECT_DELAY_SECONDS = 5;

const EMPTY_VEHICLE_FORM = {
  engineCapacity: "",
  engineNumber: "",
  vehicleNumber: "",
  chassisNumber: "",
  make: "",
  model: "",
  year: "",
  bodyType: "",
  vehiclePurpose: "",
  vehiclePurposeCategory: "",
};

const VehicleDetails = ({
  motor_type,
  product_type,
  isAddVehicleOnly = false,
}: Props) => {
  const router = useRouter();

  const vehicleValue = useInsuranceStore((s) => s.vehicleValue);
  const motorSubType = useInsuranceStore((s) => s.motorSubtype);
  const isCoOwned = useInsuranceStore((s) => s.isCoOwned);
  const setCoverStep = useInsuranceStore((s) => s.setCoverStep);
  const setIsCoOwned = useInsuranceStore((s) => s.setisCoOwned);

  const {
    tonnage,
    setVehicleDetails,
    setSeatingCapacity: storeSetSeatingCapacity,
  } = useVehicleStore();
  const motorType = useInsuranceStore((s) => s.motorType);
  const { setPersonalDetails, resetPersonalDetails } =
    usePersonalDetailsStore();
  const resetVehicleStore = useVehicleStore((s) => s.reset);
  const profile = useUserStore((s) => s.profile);

  // The search and what it found are page drafts, so a reload of this page (such
  // as switching "Desktop site" on a phone) keeps the vehicle on screen.
  const draftScope = `${isAddVehicleOnly ? "add-vehicle" : "vehicle-details"}:${product_type ?? ""}:${motor_type ?? ""}`;
  const [seatingCapacity, setSeatingCapacity] = usePageDraft(
    `${draftScope}:seats`,
    "",
  );
  const [motorTypeMismatch, setMotorTypeMismatch] = useState<string | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);
  const [redirectCountdown, setRedirectCountdown] = useState<number | null>(
    null,
  );
  const [modelMakeMap, setModelMakeMap] = useState<
    { make: string; models: string[] }[]
  >([]);

  // Detect if user is logged in (has auth token cookie + profile)
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  useEffect(() => {
    try {
      const cookies = document.cookie.split("; ").map((c) => c.trim());
      const tokenCookie = cookies.find((c) => c.startsWith(`${ACCESS_TOKEN}=`));
      setIsAuthenticated(
        Boolean(tokenCookie && tokenCookie.split("=")[1] && profile),
      );
    } catch {
      // ignore
    }
  }, [profile]);

  useEffect(() => {
    axiosClient.get("/vehicle/make-model-map").then((res) => {
      setModelMakeMap(res.data);
    });
  }, []);

  const [bodyTypes, setBodyTypes] = useState<string[]>([]);
  const [purposeCategories, setPurposeCategories] = useState<
    { code: number; name: string }[]
  >([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [vehicleRegNumber, setVehicleRegNumber] = usePageDraft(
    `${draftScope}:registration`,
    "",
  );
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [searchStatus, setSearchStatus] = usePageDraft<SearchStatus>(
    `${draftScope}:search-status`,
    "idle",
  );
  const [searchMessage, setSearchMessage] = usePageDraft(
    `${draftScope}:search-message`,
    "",
  );

  const currentYear = new Date().getFullYear();

  // The vehicle value is not entered here: it is read from the store when needed,
  // not copied in when the page opens, as a reloaded page opens before the store
  // has been read.
  const [form, setForm] = usePageDraft(
    `${draftScope}:vehicle`,
    EMPTY_VEHICLE_FORM,
  );

  useEffect(() => {
    axiosClient
      .get("vehicle/body-type")
      .then((res) => {
        setBodyTypes(res.data);
      })
      .catch(() => {
        toast.error(
          "Could not load vehicle body types. Please refresh the page.",
        );
      });

    setCoverStep(4);
  }, [setCoverStep]);

  useEffect(() => {
    if (!motorTypeMismatch) {
      setRedirectCountdown(null);
      return;
    }

    setRedirectCountdown(MOTOR_TYPE_REDIRECT_DELAY_SECONDS);

    const countdownInterval = window.setInterval(() => {
      setRedirectCountdown((current) => {
        if (current === null || current <= 1) {
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    const redirectTimeout = window.setTimeout(() => {
      if (isAddVehicleOnly) {
        // for add vehicle only redirect to the dashboard
        router.push("/dashboard?tab=vehicle");
      } else {
        router.push(`/motor-type/${product_type}`);
      }
    }, MOTOR_TYPE_REDIRECT_DELAY_SECONDS * 1000);

    return () => {
      window.clearInterval(countdownInterval);
      window.clearTimeout(redirectTimeout);
    };
  }, [motorTypeMismatch, product_type, router, isAddVehicleOnly]);

  // Fetch purpose categories whenever vehiclePurpose changes
  useEffect(() => {
    if (!form.vehiclePurpose) {
      setPurposeCategories([]);
      return;
    }
    setLoadingCategories(true);
    const isMotorbike =
      motorType?.name?.toUpperCase() === "MOTORBIKE" ||
      motor_type?.toUpperCase() === "MOTORBIKE";
    const purposeUrl = `vehicle-purpose-category?vehicle_purpose=${encodeURIComponent(form.vehiclePurpose)}${isMotorbike ? "&is_motorbike=true" : ""}`;
    axiosClient
      .get(purposeUrl)
      .then((res) => {
        setPurposeCategories(res.data.categories ?? []);
      })
      .catch(() => {
        setPurposeCategories([]);
        toast.error("Could not load purpose categories. Please try again.");
      })
      .finally(() => setLoadingCategories(false));
  }, [form.vehiclePurpose, motor_type, motorType]);

  const isThirdParty = product_type === "THIRD_PARTY";
  // Comprehensive cover is priced on the vehicle found here, so its plans are chosen
  // after this page rather than before it.
  const choosesPlanNext = product_type === "COMPREHENSIVE";
  const plansPage = `/motor-subtype?product_type=${product_type}&motor_type=${motor_type}`;
  const vehicleValueError = isThirdParty
    ? ""
    : getVehicleValueLimitError(vehicleValue);

  const isCommercial = motorType?.name === "COMMERCIAL";
  const isThirdPartyCommercial = isThirdParty && isCommercial;

  const validDetails = () => {
    return (
      (isThirdParty || vehicleValue > 0) &&
      !vehicleValueError &&
      form.engineNumber &&
      form.vehicleNumber &&
      form.chassisNumber &&
      form.make &&
      form.year &&
      form.bodyType &&
      form.vehiclePurpose &&
      form.vehiclePurposeCategory &&
      isCoOwned !== null &&
      (!isCommercial || (tonnage && tonnage > 0))
    );
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (name: string, value: string) => {
    const syntheticEvent = {
      target: { name, value },
    } as React.ChangeEvent<HTMLSelectElement>;
    handleChange(syntheticEvent);
  };

  const searchVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingSearch(true);

    try {
      const res = await axiosClient.get(
        `vehicle/search?vehicle_registration_number=${vehicleRegNumber.replace(
          / /g,
          "",
        )}&motor_type=${motor_type}`,
      );

      const { vehicle, owner, regNo } = res.data;

      if (!vehicle) {
        reset();

        setVehicleDetails({ ntsaRegistered: false });

        setPersonalDetails({
          firstName: "",
          lastName: "",
          phoneNumber: "",
          idNumber: "",
          kraPin: "",
          ntsaRegistered: false,
        });

        throw new Error("Vehicle not found");
      }

      const vehicleYear = parseInt(vehicle.yearOfManufacture);
      // Only a plan already chosen limits the vehicle's age here. Comprehensive plans
      // are chosen next, and are listed for the vehicle's age instead.
      const maxAgeAllowed = choosesPlanNext
        ? undefined
        : motorSubType?.underwriter_product.yom_range;

      if (maxAgeAllowed && vehicleYear) {
        const vehicleAge = currentYear - vehicleYear;

        if (vehicleAge > maxAgeAllowed) {
          setSearchStatus("error");
          setSearchMessage(
            `Vehicle is too old (${vehicleAge} years). The maximum allowed age for this cover is ${maxAgeAllowed} years. Kindly select a different product`,
          );
          toast.error("Vehicle too old for this cover", {
            description: `Maximum allowed age is ${maxAgeAllowed} years.`,
          });
          setLoadingSearch(false);
          setTimeout(() => {
            router.back();
          }, 3000);
          return; // Prevent the form from populating
        }
      }

      // 1. Find the Make in your map using case-insensitive search
      const matchingMakeEntry = modelMakeMap.find(
        (m) => m.make.toLowerCase() === vehicle.carMake?.toLowerCase(),
      );

      // 2. Determine the correctly cased Make and populate Model list
      const correctlyCasedMake = matchingMakeEntry
        ? matchingMakeEntry.make
        : vehicle.carMake;

      const availableModels = matchingMakeEntry ? matchingMakeEntry.models : [];

      const correctlyCasedModel =
        availableModels.find(
          (mod) => mod.toLowerCase() === vehicle.carModel?.toLowerCase(),
        ) || vehicle.carModel;

      // 3. Find correctly cased Body Type from your fetched bodyTypes list
      const correctlyCasedBodyType =
        bodyTypes.find(
          (bt) => bt.toLowerCase() === vehicle.bodyType?.toLowerCase(),
        ) || vehicle.bodyType;

      setForm((prev) => ({
        ...prev,
        engineCapacity: vehicle.engineCapacity || "",
        engineNumber: vehicle.engineNumber || "",
        vehicleNumber: regNo || "",
        chassisNumber: vehicle.ChassisNo || "",
        // Ensure the strings match exactly what is in your modelMakeMap
        make: correctlyCasedMake || "",
        model: correctlyCasedModel || "",
        year: vehicle.yearOfManufacture?.toString() || "",
        bodyType: correctlyCasedBodyType || "",
        vehiclePurpose: vehicle.purpose || "",
        vehiclePurposeCategory: "",
      }));

      const seats = vehicle.passengerCapacity || vehicle.seatingCapacity;
      if (seats) {
        setSeatingCapacity(seats.toString());
      }

      setVehicleDetails({ ntsaRegistered: true });

      if (owner) {
        const ownerObj = owner[0];
        setPersonalDetails({
          firstName: ownerObj.FIRSTNAME || "",
          lastName: ownerObj.LASTNAME || ownerObj.FIRSTNAME || "",
          phoneNumber: ownerObj.TELNO || "",
          idNumber: ownerObj.ID_NUMBER || "",
          kraPin: ownerObj.PIN || "",
          ntsaRegistered: true,
        });
      }

      setSearchStatus("success");

      toast.success("Vehicle found");
    } catch (error) {
      // Handle motor type mismatch from backend
      if (error instanceof AxiosError && error.response?.data?.error) {
        const errorMessage = error.response.data.error as string;

        // Check if it's a motor type mismatch error
        if (
          errorMessage.toLowerCase().includes("motor type") ||
          errorMessage.toLowerCase().includes("please select")
        ) {
          setMotorTypeMismatch(errorMessage);
          setLoadingSearch(false);

          // Clear all persisted store data
          resetVehicleStore();
          resetPersonalDetails();
          return;
        }
      }

      reset();

      setVehicleDetails({ ntsaRegistered: false });

      setPersonalDetails({
        firstName: "",
        lastName: "",
        phoneNumber: "",
        idNumber: "",
        kraPin: "",
        ntsaRegistered: false,
      });

      setSearchStatus("error");
      setSearchMessage(
        "Vehicle not found. Please go back and enter a valid vehicle registration number.",
      );

      toast.error("Vehicle not found", {
        description: "Please enter a valid registration number and try again.",
      });
      console.error(error);
    } finally {
      setLoadingSearch(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (vehicleValueError) {
      toast.error(vehicleValueError);
      return;
    }

    // Save to store
    setVehicleDetails({ ...form, vehicleValue });
    if (seatingCapacity) {
      storeSetSeatingCapacity(seatingCapacity);
    }

    const payload = {
      source: "NTSA",
      vehicle: {
        chassis_number: form.chassisNumber.trim(),
        registration_number: form.vehicleNumber.trim(),
        make: form.make.trim(),
        model: form.model.trim(),
        engine_capacity: form.engineCapacity
          ? Number(form.engineCapacity)
          : null,
        engine_number: form.engineNumber?.trim() || undefined,
        body_type: form.bodyType.trim(),
        vehicle_value: vehicleValue || null,
        seating_capacity: seatingCapacity ? Number(seatingCapacity) : null,
        tonnage: tonnage || null,
        vehicle_type: motor_type || "PRIVATE",
        year_of_manufacture: Number(form.year),
        purpose: form.vehiclePurpose?.trim() || undefined,
        purpose_type: form.vehiclePurposeCategory
          ? Number(form.vehiclePurposeCategory)
          : null,
      },
    };

    if (isAddVehicleOnly) {
      // for adding a vehicle only, just redirect to the dashboard
      try {
        await axiosAuthClient.post("vehicle/new", payload);
        sessionStorage.removeItem("dashboard-vehicle-search");
        clearPageDrafts(draftScope);
        toast.success("Vehicle saved successfully.");
        router.push("/dashboard?tab=vehicle");
        router.refresh();
      } catch {
        toast.error("Failed to save vehicle. Please try again.");
      } finally {
        setSubmitting(false);
      }
    } else if (isAuthenticated) {
      // Logged-in user: register vehicle, then choose a plan or pay
      setSubmitting(true);

      try {
        const res = await fetch("/api/vehicle/new", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.error ?? "Failed to register vehicle");
        }
        toast.success("Vehicle registered successfully.");
        reset();
        clearPageDrafts(draftScope);
        router.push(choosesPlanNext ? plansPage : "/dashboard/payment-summary");
        router.refresh();
      } catch (err) {
        console.error("Vehicle registration failed:", err);
        toast.error("Failed to register vehicle. Please try again.");
      } finally {
        setSubmitting(false);
      }
    } else {
      // Guest user: choose a plan, or continue to personal details
      setTimeout(() => {
        toast.success("Vehicle details saved.", { duration: 2000 });
        reset();
        clearPageDrafts(draftScope);
        router.push(
          choosesPlanNext
            ? plansPage
            : `/personal-details?product_type=${product_type}&motor_type=${motor_type}`,
        );
      }, 200);
    }
  };

  const reset = () => {
    setForm(EMPTY_VEHICLE_FORM);
    setPurposeCategories([]);
  };

  const cancelAction = () => {
    reset();
    clearPageDrafts(draftScope);
    router.back();
  };

  return (
    <div className="w-full">
      {motorTypeMismatch && (
        <Alert className="mb-4 border-amber-300 bg-amber-50 text-amber-900 [&>svg]:text-amber-600">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Heads up!</AlertTitle>
          <AlertDescription className="space-y-2">
            <p>{motorTypeMismatch}</p>
            <p className="text-sm">
              We&apos;ll return you to motor type selection so you can choose
              the correct option for this vehicle.
            </p>
            <p className="text-xs font-medium">
              Redirecting in{" "}
              {redirectCountdown ?? MOTOR_TYPE_REDIRECT_DELAY_SECONDS} second
              {(redirectCountdown ?? MOTOR_TYPE_REDIRECT_DELAY_SECONDS) === 1
                ? ""
                : "s"}
              &hellip;
            </p>
          </AlertDescription>
        </Alert>
      )}

      {searchStatus === "error" && !motorTypeMismatch && (
        <Alert variant="destructive" className="mb-4">
          <AlertTitle>Vehicle Not Found</AlertTitle>
          <AlertDescription>{searchMessage}</AlertDescription>
        </Alert>
      )}

      <Card className="w-full border border-[#d7e8ee] overflow-hidden">
        <CardContent className="p-6">
          {/* Search state */}
          <div>
            {searchStatus === "idle" ? (
              <form onSubmit={searchVehicle} className="space-y-6">
                <div>
                  <p className="font-semibold text-[#1e3a5f] text-base">
                    Search by Registration
                  </p>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Enter your vehicle registration number to auto-fill details.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <FieldLabel htmlFor="vehicleReg">
                      Vehicle Registration Number{" "}
                      <span className="text-red-500">*</span>
                    </FieldLabel>
                    <Input
                      id="vehicleReg"
                      value={vehicleRegNumber}
                      onChange={(e) => setVehicleRegNumber(e.target.value)}
                      placeholder="e.g. KAA 123A"
                      required
                      className="mt-2 h-11 text-lg tracking-wider"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button
                      type="submit"
                      className="w-full sm:w-auto text-white px-8 h-11"
                      disabled={loadingSearch}
                    >
                      {loadingSearch ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        "Search"
                      )}
                    </Button>
                  </div>
                </div>
              </form>
            ) : (
              // prefetched vehicle details preview
              <>
                <div className="text-center mb-8">
                  <h3 className="text-sm text-slate-600 font-medium mb-2">
                    Vehicle Found
                  </h3>
                  <div className="flex flex-col items-center">
                    <p className="font-bold text-3xl text-[#1e3a5f] tracking-wider">
                      {vehicleRegNumber}
                    </p>
                    <p className="text-muted-foreground mt-2 text-lg">
                      {form.make} {form.model} ({form.year})
                    </p>
                  </div>
                </div>

                {/* Vehicle specs */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                  <div className="p-3 rounded-lg border border-[#d7e8ee]">
                    <p className="text-xs text-slate-500">Body</p>
                    <p className="text-sm font-medium text-[#1e3a5f]">
                      {form.bodyType}
                    </p>
                  </div>

                  <div className="p-3 rounded-lg border border-[#d7e8ee]">
                    <p className="text-xs text-slate-500">Engine</p>
                    <p className="text-sm font-medium text-[#1e3a5f]">
                      {form.engineCapacity} CC
                    </p>
                  </div>

                  <div className="min-w-0 p-3 rounded-lg border border-[#d7e8ee]">
                    <p className="text-xs text-slate-500">Chassis</p>
                    <p className="text-sm font-medium text-[#1e3a5f] truncate">
                      {form.chassisNumber}
                    </p>
                  </div>

                  <div className="min-w-0 p-3 rounded-lg border border-[#d7e8ee]">
                    <p className="text-xs text-slate-500">Engine #</p>
                    <p className="text-sm font-medium text-[#1e3a5f] truncate">
                      {form.engineNumber}
                    </p>
                  </div>
                </div>

                {/* Tonnage field for Commercial vehicles */}
                {isCommercial && (
                  <div className="mb-6">
                    <Field>
                      <FieldLabel htmlFor="tonnage">
                        Vehicle Tonnage (tonnes)
                        <span className="text-red-500">*</span>
                      </FieldLabel>
                      <Input
                        id="tonnage"
                        type="number"
                        min={1}
                        placeholder="e.g. 3"
                        value={tonnage || ""}
                        onChange={(e) => {
                          const value = Number(e.target.value);
                          useVehicleStore.getState().setTonnage(value);
                        }}
                        className={isThirdPartyCommercial ? "bg-[#f0f6f9]" : ""}
                        disabled={isThirdPartyCommercial}
                      />
                      {isThirdPartyCommercial && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Tonnage was pre-filled from your Third Party
                          Commercial selection.
                        </p>
                      )}
                    </Field>
                  </div>
                )}

                <hr className="my-6" />

                {/* vehicle purpose */}
                <div className="my-6">
                  <p className="text-sm font-semibold text-[#1e3a5f] mb-3">
                    Vehicle purpose ({form.vehiclePurpose})
                  </p>

                  <Field className="max-w-md">
                    <FieldLabel htmlFor="vehiclePurposeCategory">
                      Select vehicle Purpose Category
                      <span className="text-red-500">*</span>
                    </FieldLabel>
                    <Select
                      onValueChange={(v) =>
                        handleSelectChange("vehiclePurposeCategory", v)
                      }
                      value={form.vehiclePurposeCategory}
                      disabled={
                        !form.vehiclePurpose ||
                        loadingCategories ||
                        purposeCategories.length === 0
                      }
                    >
                      <SelectTrigger>
                        <SelectValue
                          placeholder={
                            loadingCategories
                              ? "Loading…"
                              : !form.vehiclePurpose
                                ? "Select vehicle purpose"
                                : "Select category"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {purposeCategories.map((cat) => (
                          <SelectItem
                            key={cat.code}
                            value={cat.code.toString()}
                          >
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                </div>

                {/* vehicle ownership */}
                <div className="py-6">
                  <p className="text-sm font-semibold text-[#1e3a5f] mb-3">
                    Vehicle ownership
                  </p>

                  <p>
                    Who is the registered owner of this vehicle?
                    <span className="text-red-500">*</span>
                  </p>
                  <div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <div
                        onClick={() => setIsCoOwned(false)}
                        className={`flex items-center gap-3 border border-primary p-4 rounded-md cursor-pointer ${isCoOwned === false && " bg-primary text-white"}`}
                      >
                        <LucideUser />
                        <p>I am the sole owner</p>
                      </div>
                      <div
                        onClick={() => setIsCoOwned(true)}
                        className={`flex items-center gap-3 border border-primary p-4 rounded-md cursor-pointer ${isCoOwned && " bg-primary text-white"}`}
                      >
                        <LucideUsers />
                        <p>
                          It is co-owned or under finance (e.g. Hire Purchase)
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* actions */}
                <div className="flex gap-3 pt-2">
                  <Button
                    variant="outline"
                    type="button"
                    className="flex-1 border-[#d7e8ee] text-[#1e3a5f] hover:bg-[#f0f6f9]"
                    onClick={cancelAction}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 text-white"
                    disabled={!validDetails() || submitting}
                    onClick={handleSubmit}
                  >
                    {submitting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      "Next"
                    )}
                  </Button>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default VehicleDetails;
