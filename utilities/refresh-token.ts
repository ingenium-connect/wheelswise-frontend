"use server";

import { cookies } from "next/headers";
import { REFRESH_TOKEN } from "./constants";
import { accessTokenCookie, refreshTokenCookie } from "./auth-cookies";
import { refreshSession } from "./refresh-session";

/**
 * Calls the backend refresh endpoint using the stored httpOnly refresh token cookie.
 * On success, updates both the ACCESS_TOKEN and REFRESH_TOKEN cookies.
 * Returns the new access token string, or null if refresh failed.
 *
 * The middleware refreshes an expired session before a page renders, so this is
 * a fallback for a token the backend turns down anyway.
 */
export async function refreshAccessToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_TOKEN)?.value;

  if (!refreshToken) return null;

  const result = await refreshSession(refreshToken);
  if (result.status !== "refreshed") return null;

  try {
    cookieStore.set(accessTokenCookie(result.accessToken));
    cookieStore.set(refreshTokenCookie(result.refreshToken));
  } catch {
    // A page render can't set cookies, only a route handler or server action
    // can. The new token still serves this render rather than being thrown away.
  }

  return result.accessToken;
}
