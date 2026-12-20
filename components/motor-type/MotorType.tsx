"use client";

import { FormEvent, useEffect, useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bike, Bus, Car, LoaderCircle, LucideIcon, Truck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useOtp } from "@/hooks/useOtp";
import { usePageDraft } from "@/hooks/usePageDraft";
import { cn } from "@/lib/utils";
import { useInsuranceStore } from "@/stores/insuranceStore";
import { useUserStore } from "@/stores/userStore";
import { useVehicleStore } from "@/stores/vehicleStore";
import { MotorType, MotorTypesResponse, TpoOption } from "@/types/data";
import { axiosClient } from "@/utilities/axios-client";
import { ACCESS_TOKEN } from "@/utilities/constants";

export type MotorTypeCover = "COMPREHENSIVE" | "THIRD_PARTY";

type Props = {
  data: MotorTypesResponse;
  // The cover named in the URL. The old /motor-type page passes none, so the
  // stored cover is used there.
  productType?: MotorTypeCover;
};

type CommercialCategory = { code: string; description: string };

type Option = {
  key: string;
  motorType: MotorType;
  label: string;
  examples: string;
  imageUrl?: string;
  icon: LucideIcon;
};

const COVER_NAMES: Record<MotorTypeCover, string> = {
  COMPREHENSIVE: "Comprehensive cover",
  THIRD_PARTY: "Third-party only cover",
};

// Everyday examples for each class, so people can place their vehicle without
// knowing how insurers group them.
const MOTOR_TYPE_COPY: Record<
  string,
  { label: string; examples: string; icon: LucideIcon }
> = {
  PRIVATE: {
    label: "Private vehicle",
    examples: "Saloons, SUVs, hatchbacks and other cars for personal use",
    icon: Car,
  },
  COMMERCIAL: {
    label: "Commercial vehicle",
    examples: "Trucks, vans, pickups and other vehicles that carry goods",
    icon: Truck,
  },
  PSV: {
    label: "PSV",
    examples:
      "Matatus, buses, taxis and other vehicles that carry paying passengers",
    icon: Bus,
  },
  MOTORBIKE: {
    label: "Motorbike",
    examples: "Motorcycles, boda bodas and other two-wheelers",
    icon: Bike,
  },
};

// Third-party only cover is sold for these three classes. The ids are the ones
// the rest of the flow has always received for them.
const THIRD_PARTY_TYPES: MotorType[] = [
  { id: "1", name: "PRIVATE", description: "", image_url: "" },
  { id: "2", name: "COMMERCIAL", description: "", image_url: "" },
  { id: "3", name: "MOTORBIKE", description: "", image_url: "" },
];

// Pictures the third-party cards used before they came from the API; kept so
// those cards still have them if the API sends none.
const THIRD_PARTY_IMAGES: Record<string, string> = {
  PRIVATE:
    "https://wheelwise-files.s3.amazonaws.com/motortype@c7ef95d2-2413-4271-845a-806700a446e3",
  COMMERCIAL:
    "https://wheelwise-files.s3.amazonaws.com/motortype@c0e45828-06f2-44fa-a491-df12d50063e5",
};

const isCover = (value: unknown): value is MotorTypeCover =>
  value === "COMPREHENSIVE" || value === "THIRD_PARTY";

// The outline button fills in while the pointer is anywhere on its card.
const CARD_BUTTON =
  "border-primary bg-white text-primary hover:bg-primary hover:text-white active:bg-primary group-hover:bg-primary group-hover:text-white";

// The card that was chosen keeps a solid button while the next step loads.
const PENDING_BUTTON = "bg-primary text-white disabled:opacity-100";

// A plain icon stands in when there is no picture or it fails to load.
function VehiclePicture({
  src,
  icon: Icon,
  className,
}: {
  src?: string;
  icon: LucideIcon;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span className="absolute inset-0 flex items-center justify-center">
        <Icon
          aria-hidden
          strokeWidth={1.25}
          className="size-24 text-[#397397]/70"
        />
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt=""
      fill
      className={cn("object-contain mix-blend-multiply", className)}
      onError={() => setFailed(true)}
    />
  );
}

const SelectMotorType = ({ data, productType }: Props) => {
  const router = useRouter();
  const uid = useId();
  const { sending: sendingOtp, sendOtp } = useOtp();

  const storedCover = useInsuranceStore((state) => state.cover);
  const selectCover = useInsuranceStore((state) => state.selectCover);
  const setMotorType = useInsuranceStore((state) => state.setMotorType);
  const setCoverStep = useInsuranceStore((state) => state.setCoverStep);
  const setTpoOption = useInsuranceStore((state) => state.setTpoOption);
  const setTonnage = useVehicleStore((state) => state.setTonnage);

  const initialProfile = useUserStore((state) => state.profile);
  const resetProfile = useUserStore((state) => state.resetProfile);
  const [hasAuthToken, setHasAuthToken] = useState<boolean>(false);

  const [hydrated, setHydrated] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  // Page drafts, so that a reload (such as switching "Desktop site" on a phone)
  // keeps them. An empty category is none chosen yet.
  const [category, setCategory] = usePageDraft(
    "motor-type:commercial-category",
    "",
  );
  const [tonnageInput, setTonnageInput] = usePageDraft(
    "motor-type:commercial-tonnage",
    "",
  );
  const [tonnageTouched, setTonnageTouched] = useState(false);
  const [categories, setCategories] = useState<CommercialCategory[] | null>(
    null,
  );
  const [categoriesFailed, setCategoriesFailed] = useState(false);

  // The stored cover is only known in the browser, so wait for it before
  // falling back to it; the server render then matches the first client one.
  const cover: MotorTypeCover | null =
    productType ?? (hydrated && isCover(storedCover) ? storedCover : null);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    // Check cookie for access token; if missing, clear persisted profile
    try {
      const cookies = document.cookie.split("; ").map((c) => c.trim());
      const tokenCookie = cookies.find((c) => c.startsWith(`${ACCESS_TOKEN}=`));
      const present = Boolean(tokenCookie && tokenCookie.split("=")[1]);
      setHasAuthToken(present);
      if (!present) {
        resetProfile();
      }
    } catch (_err) {
      // ignore
    }
  }, [resetProfile]);

  useEffect(() => {
    setCoverStep(1);
  }, [setCoverStep]);

  // Later steps read the stored cover, so keep it in line with the page the
  // customer is looking at (a shared link, or going back after changing cover).
  useEffect(() => {
    if (productType && productType !== storedCover) {
      selectCover(productType);
    }
  }, [productType, storedCover, selectCover]);

  useEffect(() => {
    if (cover !== "THIRD_PARTY") return;

    axiosClient
      .get("policies/products/tpo-commercial-subcategories")
      .then((res) => {
        setCategories(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        setCategoriesFailed(true);
        toast.error(
          "Could not load commercial categories. Please refresh the page.",
        );
      });
  }, [cover]);

  if (!cover) {
    return hydrated ? (
      <div className="mx-auto w-full max-w-2xl rounded-xl border border-[#d7e8ee] bg-white p-5">
        <p className="font-semibold text-[#1e3a5f]">Choose a cover first</p>
        <p className="mt-1 text-sm text-slate-600">
          Pick comprehensive or third-party only cover, then come back to choose
          your vehicle type.
        </p>
        <Button asChild className="mt-4 text-white">
          <Link href="/cover-type">Choose a cover</Link>
        </Button>
      </div>
    ) : null;
  }

  const toOption = (type: MotorType, imageUrl?: string): Option => {
    const copy = MOTOR_TYPE_COPY[type.name.toUpperCase()];
    return {
      key: type.id,
      motorType: type,
      label:
        copy?.label ?? type.name.charAt(0) + type.name.slice(1).toLowerCase(),
      examples: copy?.examples ?? type.description,
      imageUrl: imageUrl || undefined,
      icon: copy?.icon ?? Car,
    };
  };

  const apiImage = (name: string) =>
    data?.motor_types?.find((type) => type.name.toUpperCase() === name)
      ?.image_url;

  const busy = sendingOtp || pending !== null;
  const tonnage = Number(tonnageInput);
  const tonnageValid = Number.isFinite(tonnage) && tonnage > 0;
  const showTonnageError = tonnageTouched && !tonnageValid;
  const commercialReady = Boolean(category) && tonnageValid;

  const proceed = async (key: string, motorTypeName: string) => {
    setPending(key);
    const query = `product_type=${cover}&motor_type=${motorTypeName}`;

    // Signed-in customers confirm with a one-time code before going on.
    if (initialProfile && hasAuthToken) {
      const res = await sendOtp(initialProfile.id_number);
      if (res.ok || res.reason === "recently-sent") {
        router.push(`/otp-verify?${query}`);
      } else {
        setPending(null);
      }
      return;
    }

    router.push(`/vehicle-value?${query}`);
  };

  const chooseComprehensive = (option: Option) => {
    if (busy) return;
    setMotorType(option.motorType);
    void proceed(option.key, option.motorType.name);
  };

  const chooseThirdParty = (option: Option, tpoOption: string) => {
    if (busy) return;
    setMotorType(option.motorType);
    setTpoOption(tpoOption as TpoOption);
    void proceed(option.key, option.motorType.name);
  };

  const handleCommercialSubmit = (
    event: FormEvent<HTMLFormElement>,
    option: Option,
  ) => {
    event.preventDefault();
    if (!category || !tonnageValid) {
      setTonnageTouched(true);
      return;
    }
    if (busy) return;
    // Tonnage is only asked for here on third-party commercial cover; the
    // vehicle value step shows it again, read-only.
    setTonnage(tonnage);
    chooseThirdParty(option, category);
  };

  const buttonLabel = (option: Option, idle: string) =>
    pending === option.key ? (
      <>
        <LoaderCircle className="animate-spin" aria-hidden />
        {sendingOtp ? "Sending code…" : idle}
      </>
    ) : (
      idle
    );

  const coverHeading = (
    <div className="mb-4 flex items-baseline justify-between gap-4">
      <p className="text-sm font-medium text-slate-600">{COVER_NAMES[cover]}</p>
      <Link
        href="/cover-type"
        className="text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        Change cover
      </Link>
    </div>
  );

  const signedInNote = initialProfile && hasAuthToken && (
    <p className="mt-5 text-sm text-slate-600">
      You&apos;re signed in, so we&apos;ll send you a verification code when you
      choose.
    </p>
  );

  if (cover === "COMPREHENSIVE") {
    const options = (data?.motor_types ?? []).map((type) =>
      toOption(type, type.image_url),
    );

    return (
      <div>
        {coverHeading}
        <div
          className={cn(
            "grid grid-cols-1 gap-6",
            options.length === 4
              ? "sm:grid-cols-2 xl:grid-cols-4"
              : "sm:grid-cols-2 lg:grid-cols-3",
          )}
        >
          {options.map((option) => (
            <div
              key={option.key}
              className={cn(
                "group relative flex flex-col overflow-hidden rounded-xl border bg-white transition-colors",
                "has-[button:focus-visible]:border-primary has-[button:focus-visible]:ring-[3px] has-[button:focus-visible]:ring-primary/25",
                pending === option.key
                  ? "border-primary"
                  : "border-[#d7e8ee] hover:border-[#9fc0cf]",
              )}
            >
              <div className="relative h-52 w-full shrink-0 overflow-hidden bg-[#f0f6f9]">
                <VehiclePicture
                  src={option.imageUrl}
                  icon={option.icon}
                  className="p-4"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-lg font-semibold text-[#1e3a5f]">
                  {option.label}
                </h2>
                <p className="mt-1 flex-1 text-sm leading-relaxed text-slate-600">
                  {option.examples}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => chooseComprehensive(option)}
                  disabled={busy}
                  className={cn(
                    "mt-5 w-full after:absolute after:inset-0",
                    CARD_BUTTON,
                    pending === option.key && PENDING_BUTTON,
                  )}
                >
                  {buttonLabel(option, "Select")}
                  <span className="sr-only"> {option.label}</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
        {signedInNote}
      </div>
    );
  }

  const thirdPartyOptions = THIRD_PARTY_TYPES.map((type) =>
    toOption(type, apiImage(type.name) || THIRD_PARTY_IMAGES[type.name]),
  );

  const categoryPlaceholder = categoriesFailed
    ? "Couldn't load categories"
    : categories
      ? "Choose a category"
      : "Loading categories…";

  const imagePanel = (option: Option) => (
    <div className="relative h-48 shrink-0 overflow-hidden bg-[#f0f6f9] sm:h-auto sm:min-h-52 sm:w-56">
      <VehiclePicture
        src={option.imageUrl}
        icon={option.icon}
        className="p-5"
      />
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-3xl">
      {coverHeading}
      <div className="flex flex-col gap-5">
        {thirdPartyOptions.map((option) => {
          const name = option.motorType.name;

          if (name === "COMMERCIAL") {
            return (
              <form
                key={option.key}
                onSubmit={(event) => handleCommercialSubmit(event, option)}
                noValidate
                className={cn(
                  "flex flex-col overflow-hidden rounded-xl border bg-white sm:flex-row",
                  pending === option.key
                    ? "border-primary"
                    : "border-[#d7e8ee]",
                )}
              >
                {imagePanel(option)}
                <div className="flex flex-1 flex-col justify-center p-6">
                  <h2 className="text-lg font-semibold text-[#1e3a5f]">
                    {option.label}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    {option.examples}
                  </p>

                  <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_9rem]">
                    <Field className="gap-2">
                      <FieldLabel
                        htmlFor={`${uid}-category`}
                        className="text-[#1e3a5f]"
                      >
                        Commercial category
                      </FieldLabel>
                      <Select
                        value={category}
                        onValueChange={setCategory}
                        disabled={busy || !categories?.length}
                      >
                        <SelectTrigger
                          id={`${uid}-category`}
                          className="w-full bg-white"
                        >
                          <SelectValue placeholder={categoryPlaceholder} />
                        </SelectTrigger>
                        <SelectContent>
                          {(categories ?? []).map((item) => (
                            <SelectItem key={item.code} value={item.code}>
                              {item.description}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>

                    <Field className="gap-2" data-invalid={showTonnageError}>
                      <FieldLabel
                        htmlFor={`${uid}-tonnage`}
                        className="text-[#1e3a5f]"
                      >
                        Tonnage<span className="sr-only"> in tonnes</span>
                      </FieldLabel>
                      <div className="relative">
                        <Input
                          id={`${uid}-tonnage`}
                          name="tonnage"
                          type="number"
                          inputMode="decimal"
                          min={0}
                          step="any"
                          placeholder="e.g. 5"
                          value={tonnageInput}
                          onChange={(event) =>
                            setTonnageInput(event.target.value)
                          }
                          onBlur={() => setTonnageTouched(true)}
                          disabled={busy}
                          aria-invalid={showTonnageError || undefined}
                          aria-describedby={
                            showTonnageError
                              ? `${uid}-tonnage-error`
                              : undefined
                          }
                          className="[appearance:textfield] bg-white pr-16 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                        />
                        <span
                          aria-hidden
                          className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-500"
                        >
                          tonnes
                        </span>
                      </div>
                      {showTonnageError && (
                        <FieldError id={`${uid}-tonnage-error`}>
                          {tonnageInput === ""
                            ? "Enter the vehicle's tonnage"
                            : "Tonnage must be more than 0"}
                        </FieldError>
                      )}
                    </Field>
                  </div>

                  <Button
                    type="submit"
                    variant="outline"
                    disabled={busy || !commercialReady}
                    className={cn(
                      "mt-5 self-start px-6",
                      CARD_BUTTON,
                      pending === option.key && PENDING_BUTTON,
                    )}
                  >
                    {buttonLabel(option, "Continue")}
                  </Button>
                </div>
              </form>
            );
          }

          return (
            <div
              key={option.key}
              className={cn(
                "group relative flex flex-col overflow-hidden rounded-xl border bg-white transition-colors sm:flex-row",
                "has-[button:focus-visible]:border-primary has-[button:focus-visible]:ring-[3px] has-[button:focus-visible]:ring-primary/25",
                pending === option.key
                  ? "border-primary"
                  : "border-[#d7e8ee] hover:border-[#9fc0cf]",
              )}
            >
              {imagePanel(option)}
              <div className="flex flex-1 flex-col justify-center gap-5 p-6">
                <div>
                  <h2 className="text-lg font-semibold text-[#1e3a5f]">
                    {option.label}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    {option.examples}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => chooseThirdParty(option, name)}
                  disabled={busy}
                  className={cn(
                    "self-start px-6 after:absolute after:inset-0",
                    CARD_BUTTON,
                    pending === option.key && PENDING_BUTTON,
                  )}
                >
                  {buttonLabel(option, "Select")}
                  <span className="sr-only"> {option.label}</span>
                </Button>
              </div>
            </div>
          );
        })}
      </div>
      {signedInNote}
    </div>
  );
};

export default SelectMotorType;
