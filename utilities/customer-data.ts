import { cache } from "react";
import { cookies } from "next/headers";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "./constants";
import { SERVER_URL } from "./endpoints";
import { refreshSession } from "./refresh-session";

/**
 * What came of loading a signed-in customer's data while rendering a page.
 * Unlike getData(), which turns every failure into an empty result, it tells a
 * session the backend has turned down from a backend that is having trouble.
 */
export type CustomerData<T> =
  /** The backend answered. `data` is null when the answer had no JSON body. */
  | { status: "loaded"; data: T | null }
  /**
   * The backend turned the session down: it refused the access token and then
   * the refresh token, or refused even a freshly refreshed access token.
   */
  | { status: "session-ended" }
  /**
   * The backend failed to answer: an error status, a timeout or a network
   * failure. The session may well be good.
   */
  | { status: "unavailable" };

/** How long a call may take before the page stops waiting for it. */
const TIMEOUT_MS = 10_000;

type Answer =
  | { kind: "ok"; data: unknown }
  | { kind: "refused" }
  | { kind: "failed" };

async function ask(endpoint: string, token: string): Promise<Answer> {
  try {
    const response = await fetch(SERVER_URL + endpoint, {
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.status === 401 || response.status === 403) {
      return { kind: "refused" };
    }
    if (!response.ok) return { kind: "failed" };

    const body = await response.text();
    try {
      return { kind: "ok", data: body ? JSON.parse(body) : null };
    } catch {
      return { kind: "ok", data: null };
    }
  } catch {
    // The network failed, or the call took too long.
    return { kind: "failed" };
  }
}

/**
 * One refresh per render, shared by every call that needs it: calls made side
 * by side would otherwise each spend the same refresh token.
 */
const refreshForRender = cache((refreshToken: string) =>
  refreshSession(refreshToken),
);

/**
 * Loads the signed-in customer's data at `endpoint` for the page being
 * rendered. If the backend refuses the access token, the session is refreshed
 * once and the call tried again. The new token serves this render only, since
 * a render can't set cookies; the middleware normally refreshes first.
 */
export async function loadCustomerData<T>(
  endpoint: string,
): Promise<CustomerData<T>> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ACCESS_TOKEN)?.value ?? "";

  const answer = await ask(endpoint, token);
  if (answer.kind === "ok") {
    return { status: "loaded", data: answer.data as T | null };
  }
  if (answer.kind === "failed") return { status: "unavailable" };

  const refreshToken = cookieStore.get(REFRESH_TOKEN)?.value;
  if (!refreshToken) return { status: "session-ended" };

  const refreshed = await refreshForRender(refreshToken);
  if (refreshed.status === "rejected") return { status: "session-ended" };
  if (refreshed.status === "unavailable") return { status: "unavailable" };

  const retry = await ask(endpoint, refreshed.accessToken);
  if (retry.kind === "ok") {
    return { status: "loaded", data: retry.data as T | null };
  }
  return { status: retry.kind === "refused" ? "session-ended" : "unavailable" };
}
