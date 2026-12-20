"use server";

import { cookies } from "next/headers";
import { EMAIL, KYC_STATUS, NAME, USER_ID } from "@/utilities/constants";
import {
  accessTokenCookie,
  refreshTokenCookie,
} from "@/utilities/auth-cookies";

export type NewSession = {
  accessToken: string;
  refreshToken: string;
  userId: string;
  email: string;
  name: string;
  kycStatus: string;
};

/**
 * Signs the customer in once their one-time code is verified. The cookies are
 * written here, on the server, so the refresh token's can be httpOnly: no
 * script on the page can read it. Next.js only runs a server action for a
 * request from this site, so another site can't plant a session this way.
 */
export async function startSession(session: NewSession) {
  if (typeof session?.accessToken !== "string" || !session.accessToken) {
    throw new Error("No access token to start a session with");
  }

  const cookieStore = await cookies();
  cookieStore.set(accessTokenCookie(session.accessToken));
  if (typeof session.refreshToken === "string" && session.refreshToken) {
    cookieStore.set(refreshTokenCookie(session.refreshToken));
  }

  // Profile details, kept for an hour as login always has.
  const profile: [string, unknown][] = [
    [USER_ID, session.userId],
    [EMAIL, session.email],
    [NAME, session.name],
    [KYC_STATUS, session.kycStatus],
  ];
  for (const [name, value] of profile) {
    cookieStore.set({
      name,
      value: typeof value === "string" ? value : "",
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60,
    });
  }
}
