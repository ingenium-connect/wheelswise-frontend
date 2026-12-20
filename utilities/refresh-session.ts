import { REFRESH_TOKEN_ENDPOINT, SERVER_URL } from "./endpoints";

export type RefreshResult =
  | { status: "refreshed"; accessToken: string; refreshToken: string }
  /** The backend refused the refresh token: the session is over. */
  | { status: "rejected" }
  /**
   * The backend couldn't be reached, or failed: the session may well still be
   * good, so it isn't ended over this.
   */
  | { status: "unavailable" };

const REFRESH_TIMEOUT_MS = 5000;

/**
 * Trades a refresh token for new tokens at the backend. Used by the middleware,
 * the /api/refresh route and the server-side refresh. Safe for the middleware's
 * Edge runtime.
 */
export async function refreshSession(
  refreshToken: string,
): Promise<RefreshResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REFRESH_TIMEOUT_MS);
  try {
    const response = await fetch(SERVER_URL + REFRESH_TOKEN_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
      signal: controller.signal,
    });

    if ([400, 401, 403].includes(response.status))
      return { status: "rejected" };
    if (!response.ok) return { status: "unavailable" };

    const data = await response.json();
    const accessToken = data?.idToken;
    if (typeof accessToken !== "string" || !accessToken) {
      return { status: "unavailable" };
    }
    // A backend that doesn't send a new refresh token keeps the current one.
    const nextRefreshToken =
      typeof data?.refreshToken === "string" && data.refreshToken
        ? data.refreshToken
        : refreshToken;

    return {
      status: "refreshed",
      accessToken,
      refreshToken: nextRefreshToken,
    };
  } catch {
    return { status: "unavailable" };
  } finally {
    clearTimeout(timeout);
  }
}
