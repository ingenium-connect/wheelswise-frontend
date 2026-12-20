import { NextResponse } from "next/server";
import { USER_REGISTRATION_ENDPOINT } from "@/utilities/endpoints";
import { postHandler } from "@/utilities/api";
import {
  accessTokenCookie,
  refreshTokenCookie,
} from "@/utilities/auth-cookies";

export async function POST(req: Request) {
  try {
    const { userPayload } = await req.json();

    const userResponse = await postHandler(
      USER_REGISTRATION_ENDPOINT,
      false,
      userPayload,
    );

    const token = userResponse?.auth_credentials?.idToken;
    const refreshToken = userResponse?.auth_credentials?.refreshToken;
    if (!token) {
      return NextResponse.json(
        { error: "User registration failed: token missing" },
        { status: 400 },
      );
    }

    const response = NextResponse.json({
      user: userResponse,
    });

    // ACCESS_TOKEN: non-httpOnly so client JS can read it for Authorization headers
    response.cookies.set(accessTokenCookie(token));

    // REFRESH_TOKEN: httpOnly for security
    if (refreshToken) response.cookies.set(refreshTokenCookie(refreshToken));

    return response;
  } catch (error: unknown) {
    console.error("Signup Error:", error);
    return NextResponse.json(
      { error: (error as Error).message ?? "Signup failed" },
      { status: 500 },
    );
  }
}
