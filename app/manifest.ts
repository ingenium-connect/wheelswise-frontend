import type { MetadataRoute } from "next";
import { LANGUAGE, SITE_DESCRIPTION, SITE_NAME } from "@/utilities/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME}: Motor Insurance & Car Care`,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#f0f6f9",
    theme_color: "#397397",
    icons: [
      {
        src: "/brand/wheelswise-mark-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/brand/wheelswise-mark-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    categories: ["finance", "utilities"],
    lang: LANGUAGE,
  };
}
