import type { KycVerificationStatus } from "@/types/data";

import { startSession } from "@/app/actions/session";

export const LOGIN_NATIONAL_ID_STORAGE_KEY = "__login_national_id__";
const PENDING_LOGIN_STORAGE_KEY = "__pending_login_session__";
const PENDING_SIGN_IN_STORAGE_KEY = "__pending_sign_in__";

type LoginApiSuccessResponse = {
  id: string;
  email?: string | null;
  name?: string | null;
  kyc_documents_verification_status?: KycVerificationStatus | null;
  auth_credentials?: {
    idToken?: string | null;
    refreshToken?: string | null;
  };
};

export type PendingLoginSession = {
  nationalId: string;
  accessToken: string;
  refreshToken: string;
  userId: string;
  email: string;
  name: string;
  kycStatus: string;
};

export function createPendingLoginSession(
  response: LoginApiSuccessResponse,
  nationalId: string,
): PendingLoginSession | null {
  const accessToken = response.auth_credentials?.idToken;

  if (!response.id || !accessToken) {
    return null;
  }

  return {
    nationalId,
    accessToken,
    refreshToken: response.auth_credentials?.refreshToken ?? "",
    userId: response.id,
    email: response.email ?? "",
    name: response.name ?? "",
    kycStatus: response.kyc_documents_verification_status ?? "",
  };
}

/**
 * A sign-in waiting for its code. The password gets no session: the backend
 * texts a code and names the sign-in by loginId, and the code finishes it.
 */
export type PendingSignIn = {
  nationalId: string;
  loginId: string;
  phoneEnding: string;
};

export function stagePendingSignIn(signIn: PendingSignIn) {
  if (typeof window === "undefined") return;

  sessionStorage.setItem(PENDING_SIGN_IN_STORAGE_KEY, JSON.stringify(signIn));
  storeLoginNationalId(signIn.nationalId);
}

export function readPendingSignIn(): PendingSignIn | null {
  if (typeof window === "undefined") return null;

  try {
    const signIn = JSON.parse(
      sessionStorage.getItem(PENDING_SIGN_IN_STORAGE_KEY) ?? "null",
    ) as PendingSignIn | null;
    return signIn?.loginId ? signIn : null;
  } catch {
    return null;
  }
}

/** Starts the session the backend answered a finished sign-in with. */
export async function startSessionFrom(
  response: LoginApiSuccessResponse,
  nationalId: string,
) {
  const session = createPendingLoginSession(response, nationalId);
  if (!session) return false;

  await startSession({
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
    userId: session.userId,
    email: session.email,
    name: session.name,
    kycStatus: session.kycStatus,
  });

  window.dispatchEvent(new Event("auth:changed"));
  clearLoginFlowState();

  return true;
}

export function stagePendingLogin(session: PendingLoginSession) {
  if (typeof window === "undefined") return;

  sessionStorage.setItem(PENDING_LOGIN_STORAGE_KEY, JSON.stringify(session));
  storeLoginNationalId(session.nationalId);
}

export function storeLoginNationalId(nationalId: string) {
  if (typeof window === "undefined") return;

  sessionStorage.setItem(LOGIN_NATIONAL_ID_STORAGE_KEY, nationalId);
}

export function getLoginNationalId() {
  if (typeof window === "undefined") return "";

  return sessionStorage.getItem(LOGIN_NATIONAL_ID_STORAGE_KEY) ?? "";
}

export function clearLoginFlowState() {
  if (typeof window === "undefined") return;

  sessionStorage.removeItem(PENDING_LOGIN_STORAGE_KEY);
  sessionStorage.removeItem(PENDING_SIGN_IN_STORAGE_KEY);
  sessionStorage.removeItem(LOGIN_NATIONAL_ID_STORAGE_KEY);
}

export function readPendingLoginSession(): PendingLoginSession | null {
  if (typeof window === "undefined") return null;

  const raw = sessionStorage.getItem(PENDING_LOGIN_STORAGE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as PendingLoginSession;
  } catch (error) {
    console.error("Failed to parse pending login session", error);
    clearLoginFlowState();
    return null;
  }
}

/**
 * Signs the customer in after their one-time code is verified. The server writes
 * the cookies (see startSession), so the refresh token's cookie is httpOnly.
 */
export async function finalizePendingLogin() {
  const session = readPendingLoginSession();
  if (!session) return false;

  await startSession({
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
    userId: session.userId,
    email: session.email,
    name: session.name,
    kycStatus: session.kycStatus,
  });

  window.dispatchEvent(new Event("auth:changed"));
  clearLoginFlowState();

  return true;
}
