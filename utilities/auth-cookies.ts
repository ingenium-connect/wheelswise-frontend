import { ACCESS_TOKEN, REFRESH_TOKEN } from "./constants";

/*
 * The session cookies, written the same way wherever a session starts or is
 * refreshed: the middleware, the /api/refresh and /api/signup routes, the
 * server-side refresh and the login server action. Safe for the middleware's
 * Edge runtime.
 */

/** How long the access token's cookie lasts when the token doesn't say. */
const ACCESS_COOKIE_FALLBACK_SECONDS = 15 * 60;

/**
 * How long the refresh token's cookie lasts. It is written again on every
 * refresh, so a session lasts until 30 days pass without one.
 */
const REFRESH_COOKIE_SECONDS = 30 * 24 * 60 * 60;

/** An access token this close to expiring is refreshed rather than sent. */
const EXPIRY_MARGIN_SECONDS = 60;

const secure = process.env.NODE_ENV === "production";

/**
 * When a JWT expires, in seconds since the epoch, read from its `exp` claim
 * without verifying it: the backend does that. Null for a token that isn't a
 * JWT or doesn't say.
 */
export function tokenExpiry(token: string): number | null {
  const payload = token.split(".")[1];
  if (!payload) return null;
  try {
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const claims = JSON.parse(atob(padded));
    return typeof claims?.exp === "number" ? claims.exp : null;
  } catch {
    return null;
  }
}

/**
 * Whether an access token can still be sent: not once it is within a minute of
 * expiring. A token that doesn't say when it expires is used while its cookie
 * lasts.
 */
export function isTokenUsable(token: string) {
  const expiry = tokenExpiry(token);
  return expiry === null || expiry - EXPIRY_MARGIN_SECONDS > Date.now() / 1000;
}

/** Whether an access token has expired. One that doesn't say hasn't. */
export function hasExpired(token: string) {
  const expiry = tokenExpiry(token);
  return expiry !== null && expiry <= Date.now() / 1000;
}

/**
 * The access token's cookie. Page scripts read it to send the token, so it
 * isn't httpOnly. It lasts as long as the token does.
 */
export function accessTokenCookie(token: string) {
  const expiry = tokenExpiry(token);
  const maxAge =
    expiry === null
      ? ACCESS_COOKIE_FALLBACK_SECONDS
      : Math.min(
          REFRESH_COOKIE_SECONDS,
          Math.max(0, Math.floor(expiry - Date.now() / 1000)),
        );
  return {
    name: ACCESS_TOKEN,
    value: token,
    httpOnly: false,
    secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

/** The refresh token's cookie: httpOnly, so no script on the page can read it. */
export function refreshTokenCookie(token: string) {
  return {
    name: REFRESH_TOKEN,
    value: token,
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge: REFRESH_COOKIE_SECONDS,
  };
}

/** Removes the cookie called `name`. */
export function expiredCookie(name: string) {
  return { name, value: "", path: "/", maxAge: 0 };
}
