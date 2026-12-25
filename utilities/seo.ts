import type { Metadata } from "next";
import {
  CONTACT,
  LANGUAGE,
  OG_LOCALE,
  OPERATOR,
  SITE_ALTERNATE_NAMES,
  SITE_DESCRIPTION,
  SITE_NAME,
  SOCIAL_PROFILES,
  absoluteUrl,
} from "./site";

/** The picture link previews show (WhatsApp, Facebook, X, LinkedIn). */
export const OG_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Wheelswise: motor insurance and car care in Kenya",
};

type PageMetadata = {
  /** The page's own title; the root layout adds " | Wheelswise". */
  title: string;
  /** Use the title exactly as given, without the brand suffix. */
  absoluteTitle?: boolean;
  description: string;
  /** The page's canonical path, e.g. "/faqs". */
  path: string;
  article?: { publishedTime: string; modifiedTime: string };
  /** Keep the page out of search results (its links are still followed). */
  noindex?: boolean;
};

/**
 * Metadata for a public page. A page's own `openGraph` replaces the layout's
 * whole object (Next.js merges metadata shallowly), so every page gets its
 * canonical link, share picture and titles here rather than inheriting part of
 * them and losing the rest.
 */
export function pageMetadata({
  title,
  absoluteTitle = false,
  description,
  path,
  article,
  noindex = false,
}: PageMetadata): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const shared = {
    url: path,
    siteName: SITE_NAME,
    locale: OG_LOCALE,
    title: fullTitle,
    description,
    images: [OG_IMAGE],
  };

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: article
      ? { ...shared, type: "article", ...article }
      : { ...shared, type: "website" },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE.url],
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

// Structured data. Every page carries the organisation and website nodes (see
// GlobalJsonLd), so a page's own nodes point at them by @id.

export const ORGANIZATION_ID = `${absoluteUrl("/")}#organization`;
export const OPERATOR_ID = `${OPERATOR.url}/#organization`;
export const WEBSITE_ID = `${absoluteUrl("/")}#website`;

const KENYA = { "@type": "Country", name: "Kenya" };

const POSTAL_ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: CONTACT.address.street,
  addressLocality: CONTACT.address.locality,
  addressRegion: CONTACT.address.region,
  addressCountry: CONTACT.address.country,
};

/** Wheelswise, the operator that runs it, and the website. */
export function siteGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: SITE_NAME,
        alternateName: SITE_ALTERNATE_NAMES,
        url: absoluteUrl("/"),
        logo: {
          "@type": "ImageObject",
          url: absoluteUrl("/brand/wheelswise-mark-512.png"),
          width: 512,
          height: 512,
        },
        description: SITE_DESCRIPTION,
        email: CONTACT.email,
        telephone: CONTACT.phones[0].tel,
        address: POSTAL_ADDRESS,
        areaServed: KENYA,
        contactPoint: CONTACT.phones.map((phone) => ({
          "@type": "ContactPoint",
          telephone: phone.tel,
          email: CONTACT.email,
          contactType: "customer support",
          areaServed: "KE",
          availableLanguage: ["English", "Swahili"],
        })),
        parentOrganization: { "@id": OPERATOR_ID },
      },
      {
        "@type": "InsuranceAgency",
        "@id": OPERATOR_ID,
        name: OPERATOR.name,
        alternateName: [OPERATOR.shortName, "Med-Gen"],
        url: OPERATOR.url,
        email: CONTACT.email,
        telephone: CONTACT.phones[0].tel,
        address: POSTAL_ADDRESS,
        areaServed: KENYA,
        sameAs: SOCIAL_PROFILES.map((profile) => profile.url),
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: absoluteUrl("/"),
        name: SITE_NAME,
        alternateName: SITE_ALTERNATE_NAMES,
        description: SITE_DESCRIPTION,
        inLanguage: LANGUAGE,
        publisher: { "@id": ORGANIZATION_ID },
      },
    ],
  };
}

export type Crumb = { name: string; path: string };

/** The trail shown above a page, which Google can show instead of its URL. */
export function breadcrumbList(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

/** A kind of cover sold on the site. */
export function insuranceService({
  name,
  description,
  path,
  serviceType = "Motor vehicle insurance",
}: {
  name: string;
  description: string;
  path: string;
  serviceType?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: absoluteUrl(path),
    serviceType,
    provider: { "@id": ORGANIZATION_ID },
    areaServed: KENYA,
  };
}

export function articleSchema({
  headline,
  description,
  path,
  datePublished,
  dateModified,
}: {
  headline: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    url: absoluteUrl(path),
    mainEntityOfPage: absoluteUrl(path),
    datePublished,
    dateModified,
    image: [absoluteUrl(OG_IMAGE.url)],
    inLanguage: LANGUAGE,
    author: {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: SITE_NAME,
      url: absoluteUrl("/about"),
    },
    publisher: { "@id": ORGANIZATION_ID },
  };
}

/** Questions and answers exactly as the page shows them. */
export function faqPageSchema(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
