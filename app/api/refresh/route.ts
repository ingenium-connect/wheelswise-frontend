import { NextRequest, NextResponse } from "next/server";
import { REFRESH_TOKEN } from "@/utilities/constants";
import {
  accessTokenCookie,
  refreshTokenCookie,
} from "@/utilities/auth-cookies";
import { refreshSession } from "@/utilities/refresh-session";

/**
 * Refreshes the session for page scripts (axiosAuthClient). 401 means the session
 * is over; 503 means the backend couldn't refresh it just now, and the customer
 * stays signed in.
 */
export async function POST(req: NextRequest) {
  const refreshToken = req.cookies.get(REFRESH_TOKEN)?.value;

  if (!refreshToken) {
    return NextResponse.json({ error: "No refresh token" }, { status: 401 });
  }

  const result = await refreshSession(refreshToken);

  if (result.status === "rejected") {
    return NextResponse.json(
      { error: "Token refresh failed" },
      { status: 401 },
    );
  }
  if (result.status === "unavailable") {
    return NextResponse.json({ error: "Refresh failed" }, { status: 503 });
  }

  const response = NextResponse.json({ idToken: result.accessToken });
  response.cookies.set(accessTokenCookie(result.accessToken));
  response.cookies.set(refreshTokenCookie(result.refreshToken));
  return response;
}
