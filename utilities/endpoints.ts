export const SERVER_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

// AUTH ENDPOINTS
export const LOGIN_ENDPOINT = "/users/login";
// Finishes a sign-in with the code texted for it, and answers the session.
export const LOGIN_VERIFY_ENDPOINT = "/users/login/verify";
// Texts a new code for a sign-in under way.
export const LOGIN_RESEND_ENDPOINT = "/users/login/resend";
export const REFRESH_TOKEN_ENDPOINT = "/auth/refresh";

// USER ENDPOINTS

export const PROFILE_ENDPOINT = "/users/profile";
export const USER_POLICIES_ENDPOINT = "/users/policies";
export const USER_VEHICLES_ENDPOINT = "/users/vehicles";
// Everything the signed-in customer's cars need next.
export const CAR_CALENDAR_ENDPOINT = "/car-calendar";
export const USER_DOCUMENTS_ENDPOINT = "/users/documents";
export const DOCUMENTS_OCR_ENDPOINT = "/documents/ocr";
export const COMPLIANCE_DOCUMENTS_ENDPOINT = "/compliance-documents";
export const RESET_PASSWORD_ENDPOINT = "/account/request";

// DATA ENDPOINTS
export const COVER_TYPES_ENDPOINT = "/cover-types";
export const MOTOR_TYPES_ENDPOINT = "/motor-type";
export const POLICY_ENDPOINT = "/policies";
export const PRODUCT_RATE_ENDPOINT = "/product-rate";
export const MOTOR_SUBTYPE_ENDPOINT = "/policies/products/subtype";

export const OTP_VERIFY_ENDPOINT = "/otp";
export const REGISTER_VEHICLE_ENDPOINT = "/vehicle/new";
export const USER_REGISTRATION_ENDPOINT = "/users/register";

export const POLICY_PAYMENT_ENDPOINT = "policy/new";
export const POLICY_UPDATE_ENDPOINT = "policy";
export const POLICY_PAYMENT_VERIFY_ENDPOINT = "payments/verify";
// Asks for an SMS before a car's cover with another insurer ends.
export const COVER_END_REMINDER_ENDPOINT = "policy/cover-end-reminder";

// SUPPORT ENDPOINTS
export const SUPPORT_REQUEST_ENDPOINT = "/support/request";

// POLICY ACTIONS
export const POLICY_COMPLETE_PURCHASE_ENDPOINT = "/policy/complete-purchase";
export const POLICY_DETAIL_ENDPOINT = "/policy";
export const VEHICLE_DETAIL_ENDPOINT = "/vehicle";
export const FILE_UPLOAD_ENDPOINT = "/file-upload";
export const ACCOUNT_RESET_ENDPOINT = "/account/reset";
export const ADDITIONAL_BENEFITS_ENDPOINT = "/benefit/additional";
export const BENEFIT_EXTRAS_ENDPOINT = "/benefit/extras";
export const PREMIUM_RECALCULATION_ENDPOINT =
  "/underwriter/product-premium-recalculation";

// COVERAGE DETAILS ENDPOINT
export const COVERAGE_DETAILS_ENDPOINT =
  "/underwriter-product-coverage-details";
export const PRODUCT_COVERAGE_DETAILS_ENDPOINT = "/product-coverage-details";

// LINK EXTERNAL POLICY
export const LINK_POLICY_ENDPOINT = "/link-policy";

// COVER EXTENSION
// A function rather than a constant because the policy id sits in the middle of the
// path. GET reads what is still owed after a valuation; POST sends the STK prompt.
export const coverExtensionEndpoint = (policyId: string) =>
  `/policy/${policyId}/cover-extension`;

// SERVICE HISTORY
// A vehicle's service records. GET lists them, the most recent service first, and POST
// adds one. A record is never edited: a wrong one is voided, which takes it out of the
// history.
export const vehicleServiceRecordsEndpoint = (vehicleId: string) =>
  `/vehicle/${encodeURIComponent(vehicleId)}/service-records`;
export const voidServiceRecordEndpoint = (
  vehicleId: string,
  recordId: string,
) =>
  `${vehicleServiceRecordsEndpoint(vehicleId)}/${encodeURIComponent(recordId)}/void`;
