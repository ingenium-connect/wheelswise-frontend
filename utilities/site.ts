/**
 * What search engines, link previews and structured data say about the site:
 * where it lives, what it is called and who runs it. Every page reads these, so
 * no page can give Google a different address or name from the rest.
 */

// The public address of the site. Set NEXT_PUBLIC_SITE_URL only where the site
// is served from another host (staging, say): canonical links, the sitemap,
// robots.txt and the structured data all follow it.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://wheelswise.medgeninsurance.com"
).replace(/\/+$/, "");

export const SITE_NAME = "Wheelswise";

// Other names people use for the site. Google may show one of them as the site
// name in results, so a misspelling must never go here.
export const SITE_ALTERNATE_NAMES = [
  "Wheels Wise",
  "Wheelswise Kenya",
  "Wheelswise by Med-Gen Insurance",
];

export const HOME_TITLE =
  "Wheelswise | Motor Insurance & Car Care App in Kenya";

export const SITE_DESCRIPTION =
  "Buy motor insurance online in Kenya and pay with M-Pesa, then keep your car's service history, inspection, licence and renewal dates in one place.";

// Open Graph wants an underscore, HTML and schema.org a hyphen.
export const OG_LOCALE = "en_KE";
export const LANGUAGE = "en-KE";

/** The licensed intermediary that runs Wheelswise and arranges its cover. */
export const OPERATOR = {
  name: "Med-Gen Insurance Agency",
  shortName: "Med-Gen Insurance",
  url: "https://www.medgeninsurance.com",
};

export const CONTACT = {
  email: "support@medgeninsurance.com",
  phones: [
    { display: "0717 227 690", tel: "+254717227690" },
    { display: "0735 446 177", tel: "+254735446177" },
  ],
  address: {
    street: "Real Towers, Hospital Road, Upper Hill",
    locality: "Nairobi",
    region: "Nairobi County",
    country: "KE",
  },
};

/** Med-Gen's own profiles: Wheelswise has none of its own yet. */
export const SOCIAL_PROFILES = [
  { network: "Instagram", url: "https://www.instagram.com/medgeninsurance" },
  { network: "TikTok", url: "https://www.tiktok.com/@medgen.insurance.agency" },
  { network: "X", url: "https://x.com/medgenins" },
] as const;

/** The full address of a path on this site, e.g. "/faqs". */
export function absoluteUrl(path = "/") {
  if (path === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
