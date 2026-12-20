import { int, string } from "zod";

export interface LoginPayload {
  national_identifier: string;
  password: string;
  user_type: string;
}

export type PayloadT = {
  [key: string]: any;
};

export interface ApiResponse {
  total_count: number;
}

export interface MotorType {
  id: string;
  name: string;
  description: string;
  image_url: string;
}

export interface CoverType {
  id: string;
  name: string;
  code: string;
  type: string;
}

export interface MotorTypesResponse extends ApiResponse {
  motor_types: MotorType[];
}

export interface CoverTypesResponse extends ApiResponse {
  coverTypes: CoverType[];
}

export interface StaticBenefit {
  label: string;
  amount: number;
}
export interface MotorSubTypeResponse extends ApiResponse {
  underwriter_products: MotorSubTypeItem[];
}

export type AdditionalBenefit = {
  id: string;
  name: string;
  included: boolean;
  inclusive: boolean;
  duration_days: number;
  base_amount: number;
  currency: string;
  underwriter_product_id: string;
  percentage: number;
  // Add-ons that share a group are alternatives, such as loss of use for 10, 20
  // or 30 days: at most one of a group can be taken.
  group?: string;
};

export type ProductBenefits = {
  underwriter_product_id: string;
  product_benefits: {
    id: string;
    name: string;
    limits?: { amount: string; currency: string; label?: string }[];
    description?: string;
    reinstatement?: {
      label: string;
      minimum_amount?: number;
      maximum_amount?: number;
      currency?: string;
    }[];
  }[];
  applicable_excesses: {
    name: string;
    id: string;
    percentage: number;
    percentage_of: string;
    minimum_amount: number;
    maximum_amount: number;
    currency: string;
    additional_amount: number;
    conditions: string;
  }[];
  additional_benefits: AdditionalBenefit[];
};

export type MotorSubTypeItem = {
  // Present for COMPREHENSIVE plans
  product_rate?: {
    id: string;
    covertype_id: string;
    rate: number;
    min_sum_insured: number;
    max_sum_insured: number;
    least_premium_amount: number;
    additional_benefit_inclusivity: "EXCLUSIVE" | "ALL_INCLUSIVE";
  };
  // Present for THIRD_PARTY plans
  tpo_price_list?: {
    id: string;
    category: {
      name: string;
      options: { description: string; base_price: number }[];
    };
    product_id: string;
  };
  underwriter_product: {
    id: string;
    type: string;
    underwriter_name: string;
    underwriter?: { id: string; name: string; [key: string]: unknown };
    name: string;
    description: string;
    period: any;
    underwriter_id: string;
    has_tonnage: boolean;
    has_seats: boolean;
    subtype: string;
    product_type: string;
    yom_range: number;
    // "underwriter" when the underwriter prices the product through its own
    // rates, such as Sanlam's; "local", or absent, when we price it.
    rating_source?: "local" | "underwriter";
    premium_amount: {
      one_time_payment: number;
    };
    image_url: string;
    additional_benefits: AdditionalBenefit[];
    applicable_excesses: {
      id: string;
      name: string;
      percentage: number;
      minimum_amount: number;
      maximum_amount: number;
      currency: string;
      additional_amount: number;
      conditions: string;
    }[];
    product_benefits: {
      name: string;
      limits: { label?: string; amount: number; currency: string }[];
    }[];
  };
};

export type OtpPayload = { msisdn: string; user_type: string; otp: string };

export interface vehiclePayload {
  vehicle_value: number | null | undefiend;
  registration_number: string;
  model: string;
  chassis_number: string;
  make: string;
  engine_capacity: number | null;
  engine_number?: string;
  body_type: string;
  seating_capacity: number | null;
  purpose?: string;
  purpose_type?: number | null;
  vehicle_type: string;
  year_of_manufacture: number;
  tonnage?: number;
}

export interface FinalVehiclePayload {
  source: string;
  intended_policy_type?: string;
  vehicle: vehiclePayload;
}

export interface UserPayload {
  msisdn: string;
  password: string;
  confirm_password: string;
  first_name: string;
  last_name?: string;
  id_number: string;
  email: string;
  kra_pin: string;
  user_type: string;
}

export interface FinalUserPayload {
  source: string;
  source_vehicle_reg_number: string;
  user: UserPayload;
  secondary_user?: UserPayload;
  /** Whether the customer accepted the terms, which a customer account needs. */
  terms_accepted: boolean;
  /** The terms they were shown: TERMS_VERSION. */
  terms_version: string;
}

export interface PaymentMethods {
  id: string;
  name: string;
  description: string;
  underwriter_id: string;
  // How many installments an installment method splits the premium into.
  duration?: number;
}

export interface ProductPremiumAmount {
  one_time_payment: number;
}

export interface UnderwriterProduct {
  id: string;
  type: string;
  underwriter_name: string;
  name: string;
  description: string;
  period: number;
  has_tonnage: boolean;
  has_seats: boolean;
  underwriter_id: string;
  created_by: string;
  is_active: boolean;
  date_created: string; // or Date if you parse it
  updated_at: string;
  subtype: string;
  fixed_policy_number: string;
  product_type: string;
  premium_amount: ProductPremiumAmount;
  yom_range: number;
  product_class: string;
  image_url: string;
}

export interface InsuranceCover {
  id: string;
  covertype_id: string;
  rate: number;
  min_sum_insured: number;
  max_sum_insured: number;
  least_premium_amount: number;
  product: UnderwriterProduct;
}

// types/vehicle.ts
export type Vehicle = {
  id: string;
  chassis_number: string;
  registration_number: string;
  make: string;
  model: string;
  owner: string;
  vehicle_value: number;
  engine_capacity?: number;
  engine_number?: string;
  seating_capacity: number;
  tonnage?: number;
  body_type: string;
  purpose?: string;
  purpose_type?: number;
  year_of_manufacture: number;
  logbook_url?: string | null;
  active_policy?: InsurancePolicy | null;
};

// types/policy.ts
export type InsurancePolicy = {
  id: string;
  days: number;
  remaining_days_to_expiry?: number | null;
  policy_number?: string;
  certno?: string;
  policy_type: "COMPREHENSIVE" | "THIRD_PARTY";
  premium: number;
  onetime_underwriter_premium: number;
  end_date: string;
  start_date: string;
  date_created: string;
  updated_at?: string;
  is_paid: boolean;
  is_active: boolean;
  is_cancelled: boolean;
  certificate_issued: boolean;
  payment_reference: string;
  payment_id?: string;
  user_id?: string;
  product_id?: string;
  underwriter_id?: string;
  tpo_price_list_id?: string;
  vehicle_details: {
    id?: string;
    make: string;
    model: string;
    registration_number: string;
    vehicle_value: number;
    year_of_manufacture: number;
    body_type: string;
    chassis_number?: string;
    engine_capacity?: number;
    engine_number?: string;
    seating_capacity?: number;
    purpose?: string;
    purpose_type?: number;
    owner?: string;
    active_policy?: string | null;
  };
  user?: {
    id: string;
    name: string;
    msisdn: string;
    id_number: string;
    email: string;
    kra_pin: string;
  };
  primary_user?: {
    id: string;
    name: string;
    msisdn: string;
    id_number: string;
    email: string;
    kra_pin: string;
  };
  payment_method?: {
    id: string;
    description: string;
  };
  policy_benefits?: string[];
  referral_code?: string | null;
  valuation_status:
    | "AWAITING_VALUATION"
    | "LODGED"
    | "UNDER_REVIEW"
    | "COMPLETED"
    | "NOT_REQUIRED";
};

export type AdditionalBenefit = {
  id: string;
  name: string;
  included: boolean;
  inclusive?: boolean;
  duration_days: number;
  base_amount: number;
  currency: string;
  underwriter_product_id: string;
  percentage: number;
  group?: string;
};

export type BenefitLimit = {
  label?: string;
  amount: number;
  currency: string;
};

export type ProductBenefit = {
  id: string;
  name: string;
  limits?: BenefitLimit[];
  description?: string;
  underwriter_product_id: string;
  reinstatement?: {
    label: string;
    minimum_amount?: number;
    maximum_amount?: number;
    currency?: string;
  }[];
};

export type ApplicableExcess = {
  id: string;
  name: string;
  percentage?: number;
  percentage_of?: string;
  minimum_amount?: number;
  maximum_amount?: number;
  currency?: string;
  additional_amount?: number;
  conditions?: string;
  underwriter_product_id: string;
};

export type BenefitExtras = {
  underwriter_product_id: string;
  product_benefits: ProductBenefit[] | null;
  applicable_excesses: ApplicableExcess[] | null;
  additional_benefits: null;
};

export type CoverageDetailItem = {
  header: string;
  description: string;
  conditions: string[];
};

export type CoverageDetails = {
  underwriter_product_id: string;
  coverage_details: CoverageDetailItem[];
};

export type policyResponse = {
  policies: InsurancePolicy[];
  total_count: number;
};

export type KycVerificationStatus = "VERIFIED" | "UNVERIFIED" | "REJECTED";

export type UserProfile = {
  id: string;
  name: string;
  msisdn: string;
  id_number: string;
  email: string;
  kra_pin: string;
  is_active: boolean;
  user_type: string;
  kra_pin_url?: string | null;
  national_id_url?: string | null;
  kyc_documents_verification_status?: KycVerificationStatus | null;
};

export type UIMappedPaymentMethod = PaymentMethod & {
  uiKey: string;
};

export type PersonalDetails = {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  idNumber: string;
  kraPin: string;
  ntsaRegistered?: boolean;
};

export type TpoOption = "PRIVATE" | "COMMERCIAL" | "MOTORBIKE";

export type UnderwriterValuer = {
  id: string;
  underwriter_id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
};

// Link External Policy Types
export type VehicleType = "COMMERCIAL" | "PRIVATE" | "MOTORBIKE" | "PSV";

export type PolicyType = "COMPREHENSIVE" | "THIRD_PARTY";

export interface LinkPolicyPayload {
  vehicle_registration_number: string;
  policy_number: string;
  certificate_number: string;
  start_date: string;
  underwriter_name: string;
  duration_in_days: number;
  policy_type: PolicyType;
  vehicle_type: VehicleType;
  premium: number;
}

export interface LinkPolicyErrorResponse {
  error: string;
}

// Vehicles API types
export interface UserVehicle {
  id: string;
  chassis_number: string;
  registration_number: string;
  make: string;
  model: string;
  owner: string;
  vehicle_value: number;
  engine_number?: string;
  seating_capacity: number;
  body_type: string;
  purpose: string;
  purpose_type: number;
  year_of_manufacture: number;
  logbook_url?: string | null;
  active_policy: InsurancePolicy | null;
}

export interface UserVehiclesResponse {
  vehicles: UserVehicle[];
  total_count: number;
}

export type vehicleSearchResponseType = {
  vehicleFound: boolean;
  motorType?: string;
  personalDetails?: Array<{
    ADDRESS: string;
    CODE: string;
    FIRSTNAME: string;
    LASTNAME?: string;
    ID_NUMBER: string;
    OWNER_TYPE: string;
    PIN: string;
    TOWN: string;
  }>;
  vehicleDetails?: {
    ChassisNo: string;
    bodyColor: string;
    bodyType: string;
    carMake: string;
    carModel: string;
    dutyAmount: number;
    dutyStatus: string;
    ratings: number;
    engineNumber: string;
    customsEntryNumber: string;
    fuel_type: string;
    grossweight: number;
    logbookNumber: string;
    logbookSerial: string;
    passengerCapacity: number;
    purpose: string;
    registrationDate: string;
    tareweight: number;
    vehicleType: string;
    yearOfManufacture: string;
    regStatus: string;
    engineCapacity: number;
  };
  regNo?: string;
  vehicleValue?: number | undefined;
  purposeCategory?: number;
};

/**
 * What the backend says about extending a policy's cover after its valuation.
 *
 * `can_pay` gates the button. When it is false, `reason` is written for the customer
 * to read — the panel still renders, it just explains itself instead of offering to
 * take money.
 */
export type CoverExtensionQuote = {
  policy_id?: string;
  vehicle_registration_number?: string;
  can_pay: boolean;
  reason?: string;
  /** The outstanding balance, and what the STK prompt will charge. */
  amount_due: number;
  /** The re-rated premium the valuation produced, and what has been paid against it. */
  annual_premium: number;
  amount_paid: number;
  /** The period paying in full would buy. */
  cover_from?: string;
  cover_to?: string;
};

/** The record created when a customer starts paying that balance. */
export type CoverExtension = {
  id: string;
  policy_id: string;
  policy_reference?: string;
  payment_reference: string;
  vehicle_registration_number?: string;
  amount: number;
  status: "PENDING" | "PAID" | "COMPLETED" | "FAILED";
  failure_reason?: string;
  date_created?: string;
  updated_at?: string;
};

/**
 * One service of a vehicle, as its owner or a garage recorded it. A record is never
 * edited: a wrong one the owner recorded is voided, which takes it out of the history
 * for good. One a garage recorded is never voided.
 */
export type ServiceRecord = {
  id: string;
  vehicle_id: string;
  /** The day of the service: its midnight in Nairobi, as an ISO date-time. */
  service_date: string;
  odometer_km: number;
  parts_replaced: string[];
  garage?: string;
  /**
   * The garage recorded this service, and the owner verified it with the code texted
   * to them. `garage` is then the garage's name. Left out for the owner's own records.
   */
  recorded_by_garage?: boolean;
  notes?: string;
  /** When the garage said the next service is due, where the owner recorded it. */
  next_service_date?: string;
  next_service_km?: number;
  /** The photo of the garage's service tag, on records saved since it was asked for. */
  service_tag_url?: string;
  date_created: string;
};

/**
 * When a vehicle's next service is due: on a day or at a reading, whichever comes
 * first. Each is the garage's, or the usual interval after the last service, which
 * the estimated flags mark.
 */
export type NextService = {
  /** The day, its midnight in Nairobi, as an ISO date-time. */
  due_on: string;
  due_at_km: number;
  date_estimated: boolean;
  km_estimated: boolean;
};

/** A vehicle's service records, the most recent service first. */
export type ServiceHistory = {
  service_records: ServiceRecord[];
  /** Left out for a vehicle with no records. */
  next_service?: NextService;
};

export type CreateServiceRecordPayload = {
  /** YYYY-MM-DD */
  service_date: string;
  odometer_km: number;
  parts_replaced: string[];
  garage?: string;
  notes?: string;
  /** YYYY-MM-DD, from the garage's sticker. */
  next_service_date?: string;
  next_service_km?: number;
  /** A photo of the garage's service tag, uploaded first. Required. */
  service_tag_url: string;
};
