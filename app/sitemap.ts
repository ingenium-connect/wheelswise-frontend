import type { MetadataRoute } from "next";
import { GUIDES } from "@/content/guides";
import { VEHICLE_COVERS } from "@/content/vehicle-cover";
import { absoluteUrl } from "@/utilities/site";

// The pages meant to be found in search. Google ignores <priority> and
// <changefreq>, and trusts <lastmod> only while it is accurate, so a date is
// given only where one is known: the guides record when they last changed.
const PAGES = [
  "/",
  "/motor-insurance",
  "/comprehensive-insurance",
  "/third-party-insurance",
  "/car-tools",
  "/guides",
  "/faqs",
  "/about",
  "/support",
  "/cover-type",
  "/login",
  "/signup",
  "/terms",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map((path) => ({ url: absoluteUrl(path) })),
    ...VEHICLE_COVERS.map((vehicle) => ({
      url: absoluteUrl(`/motor-insurance/${vehicle.slug}`),
    })),
    ...GUIDES.map((guide) => ({
      url: absoluteUrl(`/guides/${guide.slug}`),
      lastModified: guide.updated,
    })),
  ];
}
