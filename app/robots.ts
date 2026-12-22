import type { MetadataRoute } from "next";
import { SITE_URL } from "@/utilities/site";

// Everything public may be crawled, including /_next/: Google needs the CSS,
// scripts and optimised images there to render pages. Blocked are the API, the
// signed-in dashboard and the steps of the purchase flow after /cover-type,
// which only work with answers from the steps before (they are noindex too).
// A blocked path also blocks everything under it.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/dashboard",
          "/motor-type",
          "/vehicle-value",
          "/motor-subtype",
          "/vehicle-details",
          "/personal-details",
          "/date-selection",
          "/payment-success",
          "/otp-verify",
          "/forgot-password",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
