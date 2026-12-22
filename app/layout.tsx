import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Footer from "@/components/layout/Footer";
import { Toaster } from "sonner";
import NextTopLoader from "nextjs-toploader";
import Header from "@/components/layout/Header";
import ClearClientState from "@/components/auth/ClearClientState";
import ReferralCodeCapture from "@/components/referral/ReferralCodeCapture";
import GlobalJsonLd from "@/components/seo/GlobalJsonLd";
import {
  HOME_TITLE,
  LANGUAGE,
  OG_LOCALE,
  OPERATOR,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/utilities/site";
import { OG_IMAGE } from "@/utilities/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

// Defaults for every page. Public pages set their own canonical link and share
// details through pageMetadata() (utilities/seo.ts); there is deliberately no
// canonical here, as a page without its own would inherit it and claim to be
// the home page. The icons come from the files in app/ (favicon.ico, icon.svg,
// icon.png, apple-icon.png).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: `%s | ${SITE_NAME}`,
    default: HOME_TITLE,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  publisher: OPERATOR.name,
  openGraph: {
    type: "website",
    locale: OG_LOCALE,
    siteName: SITE_NAME,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  // Ownership checks for Google Search Console and Bing Webmaster Tools, for
  // when the DNS record can't be used. Read at build time.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
      : undefined,
  },
  manifest: "/manifest.webmanifest",
  category: "finance",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={LANGUAGE} suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        <GlobalJsonLd />
        <NextTopLoader color="#397397" />
        <div className="flex flex-col min-h-screen">
          <Header />
          <ClearClientState />
          <ReferralCodeCapture />
          <main className="flex-1 flex flex-col">{children}</main>
          <Footer />
        </div>
        {/* Sonner sets its own system font on the toaster; match the site. */}
        <Toaster
          richColors
          position="top-center"
          style={{ fontFamily: geistSans.style.fontFamily }}
        />
      </body>
    </html>
  );
}
