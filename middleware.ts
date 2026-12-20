import { NextRequest, NextResponse } from "next/server";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "./utilities/constants";
import {
  accessTokenCookie,
  expiredCookie,
  isTokenUsable,
  refreshTokenCookie,
} from "./utilities/auth-cookies";
import {
  refreshSession,
  type RefreshResult,
} from "./utilities/refresh-session";

/**
 * Where the visitor's session stands for this request.
 * - active: the access token is good.
 * - refreshed: it had expired, and the refresh token was traded for new ones.
 * - none: never signed in, or signed out.
 * - ended: the cookies held a session that can't go on (the backend refused
 *   the refresh token, or the access token expired with no refresh token).
 * - unavailable: the backend couldn't refresh the session just now.
 */
type Session =
  | { status: "active" | "none" | "ended" | "unavailable" }
  | { status: "refreshed"; accessToken: string; refreshToken: string };

/**
 * Whether the customer is loading the page itself, rather than the app fetching
 * one in the background (a client-side navigation or a prefetch: Next.js keeps
 * its own headers from middleware, so the two can't be told apart). Only a page
 * load ends a session: a background fetch can race a refresh made by another,
 * so it never clears the cookies or the customer's data.
 */
function isPageLoad(request: NextRequest) {
  const mode = request.headers.get("sec-fetch-mode");
  return mode === null || mode === "navigate";
}

/**
 * Recent refreshes, by the refresh token they spent. Requests that arrive
 * together, such as the prefetches a page starts, or just after, still carrying
 * the old refresh token, share one refresh rather than each spending the same
 * token. Kept per server instance, for a few seconds. A refresh the backend
 * failed to answer spent nothing, so it is shared only while it runs: the next
 * request, such as the customer trying again, tries again.
 */
const SHARE_REFRESH_MS = 10_000;
const recentRefreshes = new Map<
  string,
  { result: Promise<RefreshResult>; startedAt: number }
>();

function refreshOnce(refreshToken: string) {
  const now = Date.now();
  for (const [token, refresh] of recentRefreshes) {
    if (now - refresh.startedAt > SHARE_REFRESH_MS)
      recentRefreshes.delete(token);
  }

  let refresh = recentRefreshes.get(refreshToken);
  if (!refresh) {
    const started = { result: refreshSession(refreshToken), startedAt: now };
    started.result.then((result) => {
      if (
        result.status === "unavailable" &&
        recentRefreshes.get(refreshToken) === started
      )
        recentRefreshes.delete(refreshToken);
    });
    recentRefreshes.set(refreshToken, started);
    refresh = started;
  }
  return refresh.result;
}

async function resolveSession(request: NextRequest): Promise<Session> {
  const accessToken = request.cookies.get(ACCESS_TOKEN)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN)?.value;

  if (accessToken && isTokenUsable(accessToken)) return { status: "active" };
  if (!refreshToken) return { status: accessToken ? "ended" : "none" };

  const result = await refreshOnce(refreshToken);
  if (result.status === "refreshed") {
    return {
      status: "refreshed",
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    };
  }
  return { status: result.status === "rejected" ? "ended" : "unavailable" };
}

/**
 * Writes the refreshed session's cookies, which the page rendered for this
 * request also reads. On a page load, also removes those of a session that has
 * ended.
 */
function withSessionCookies(
  response: NextResponse,
  session: Session,
  pageLoad: boolean,
) {
  if (session.status === "refreshed") {
    response.cookies.set(accessTokenCookie(session.accessToken));
    response.cookies.set(refreshTokenCookie(session.refreshToken));
  } else if (session.status === "ended" && pageLoad) {
    response.cookies.set(expiredCookie(ACCESS_TOKEN));
    response.cookies.set(expiredCookie(REFRESH_TOKEN));
  }
  return response;
}

export default async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Allow static assets and public files
  if (
    [
      "/images",
      "/robots.txt",
      "/site.webmanifest",
      "/sitemap.xml",
      "/favicon.ico",
    ].includes(pathname) ||
    // Files such as /logo.svg are not pages: there is no session to check.
    /\.[a-z0-9]+$/i.test(pathname)
  )
    return NextResponse.next();

  // An access token that has expired, or whose cookie has, is refreshed here,
  // before the page renders, for as long as the refresh token is good.
  const session = await resolveSession(request);
  const pageLoad = isPageLoad(request);

  const signedIn =
    session.status === "active" || session.status === "refreshed";

  // If user is authenticated and trying to access login or register, redirect to /dashboard
  if (
    signedIn &&
    (pathname === "/" ||
      pathname.startsWith("/register") ||
      pathname.startsWith("/login"))
  ) {
    const dashboard = new URL(`/dashboard`, request.url);
    // An agent's share link lands on "/?ref=CODE": keep the code through the
    // redirect, so a signed-in customer following it is credited to the agent too.
    const referralCode = request.nextUrl.searchParams.get("ref");
    if (referralCode) dashboard.searchParams.set("ref", referralCode);
    return withSessionCookies(
      NextResponse.redirect(dashboard),
      session,
      pageLoad,
    );
  }

  // If user is unauthenticated and trying to access a protected route redirect to /
  const isAuthPage = pathname.startsWith("/dashboard");
  if (!signedIn && isAuthPage) {
    if (session.status === "unavailable") {
      // The session may still be good, so nothing is ended or cleared. The
      // dashboard itself says it couldn't load and lets the customer try again,
      // which comes back here for the refresh. Other pages send the customer
      // to log in; the next page they load tries the refresh again.
      if (pathname === "/dashboard") return NextResponse.next();
      return NextResponse.redirect(new URL("/login", request.url));
    }

    const res = NextResponse.redirect(new URL(`/`, request.url));
    // Signal the client to clear client-side state (localStorage + stores),
    // only when the customer loads the page themselves.
    if (pageLoad) {
      res.cookies.set({
        name: "clear_client_state",
        value: "1",
        path: "/",
        // not httpOnly so client JS can read and clear it
        sameSite: "lax",
      });
    }
    return withSessionCookies(res, session, pageLoad);
  }

  return withSessionCookies(NextResponse.next(), session, pageLoad);
}

export const config = {
  // Matcher ignoring `/_next/` and `/api/`
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|images|robots.txt|site.webmanifest|sitemap.xml).*)",
  ],
};
