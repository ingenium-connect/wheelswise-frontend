import { CheckCircle2, MinusCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import JsonLd from "@/components/seo/JsonLd";
import { GUIDES } from "@/content/guides";
import { VEHICLE_COVERS, vehicleCover } from "@/content/vehicle-cover";
import { insuranceService, pageMetadata } from "@/utilities/seo";

// Only the vehicle classes in VEHICLE_COVERS have a page; anything else is a
// 404. The old town pages under this path redirect to the hub (next.config.ts).
export const dynamicParams = false;

export function generateStaticParams() {
  return VEHICLE_COVERS.map((vehicle) => ({ vehicle: vehicle.slug }));
}

type Props = { params: Promise<{ vehicle: string }> };

export async function generateMetadata({ params }: Props) {
  const vehicle = vehicleCover((await params).vehicle);
  if (!vehicle) return {};
  return pageMetadata({
    title: vehicle.metaTitle,
    description: vehicle.metaDescription,
    path: `/motor-insurance/${vehicle.slug}`,
  });
}

const COVER_PAGES = {
  COMPREHENSIVE: {
    name: "Comprehensive cover",
    href: "/comprehensive-insurance",
  },
  THIRD_PARTY: {
    name: "Third party only (TPO)",
    href: "/third-party-insurance",
  },
} as const;

export default async function VehicleCoverPage({ params }: Props) {
  const vehicle = vehicleCover((await params).vehicle);
  if (!vehicle) notFound();

  const path = `/motor-insurance/${vehicle.slug}`;
  const guides = vehicle.guides
    .map((slug) => GUIDES.find((guide) => guide.slug === slug))
    .filter((guide) => guide !== undefined);

  return (
    <div className="bg-[#f0f6f9] flex-1">
      <JsonLd
        data={insuranceService({
          name: vehicle.linkLabel,
          description: vehicle.metaDescription,
          path,
        })}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Motor Insurance", path: "/motor-insurance" },
          { name: vehicle.name, path },
        ]}
      />

      {/* Hero */}
      <div className="px-4 md:px-8 pt-6 pb-2">
        <div className="max-w-5xl mx-auto bg-[#1e3a5f] rounded-xl px-6 md:px-12 py-12">
          <nav
            aria-label="Breadcrumb"
            className="text-white/50 text-xs mb-4 flex items-center gap-1.5"
          >
            <Link href="/" className="hover:text-white/80 transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link
              href="/motor-insurance"
              className="hover:text-white/80 transition-colors"
            >
              Motor Insurance
            </Link>
            <span>/</span>
            <span className="text-white/70">{vehicle.name}</span>
          </nav>
          <h1 className="text-3xl md:text-4xl font-bold text-white leading-tight max-w-2xl">
            {vehicle.h1}
          </h1>
          <p className="text-white/70 text-base mt-4 max-w-2xl leading-relaxed">
            {vehicle.intro}
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <Button
              asChild
              className="bg-white text-primary hover:bg-white/90 font-semibold"
            >
              <Link href="/cover-type">Get a Quote</Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-8 py-6">
        <div className="max-w-3xl mx-auto space-y-4">
          {/* What can be bought for this class */}
          <Card className="border border-[#d7e8ee]">
            <CardContent className="p-6 md:p-8">
              <h2 className="text-lg font-bold text-[#1e3a5f] mb-4">
                Cover you can buy on Wheelswise
              </h2>
              <ul className="space-y-3">
                {(["COMPREHENSIVE", "THIRD_PARTY"] as const).map((cover) => {
                  const sold = vehicle.covers.includes(cover);
                  const Icon = sold ? CheckCircle2 : MinusCircle;
                  return (
                    <li key={cover} className="flex items-start gap-3">
                      <Icon
                        className={`w-5 h-5 shrink-0 mt-0.5 ${sold ? "text-primary" : "text-slate-400"}`}
                      />
                      <p className="text-sm text-[#334e68] leading-relaxed">
                        <Link
                          href={COVER_PAGES[cover].href}
                          className="font-semibold text-[#1e3a5f] underline-offset-4 hover:underline"
                        >
                          {COVER_PAGES[cover].name}
                        </Link>
                        {": "}
                        {sold
                          ? vehicle.coverNotes[cover]
                          : `not sold for ${vehicle.plural} on Wheelswise.`}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>

          {vehicle.sections.map((section) => (
            <Card key={section.heading} className="border border-[#d7e8ee]">
              <CardContent className="p-6 md:p-8">
                <h2 className="text-lg font-bold text-[#1e3a5f] mb-4">
                  {section.heading}
                </h2>
                <div className="space-y-3">
                  {section.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="text-sm text-[#334e68] leading-relaxed"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}

          <Card className="border border-[#d7e8ee]">
            <CardContent className="p-6 md:p-8">
              <h2 className="text-lg font-bold text-[#1e3a5f] mb-4">
                What you need for a quote
              </h2>
              <ul className="list-disc ml-5 space-y-1.5 text-sm text-[#334e68]">
                {vehicle.quoteNeeds.map((need) => (
                  <li key={need}>{need}</li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {guides.length > 0 && (
            <Card className="border border-[#d7e8ee]">
              <CardContent className="p-6 md:p-8">
                <h2 className="text-lg font-bold text-[#1e3a5f] mb-4">
                  Read next
                </h2>
                <ul className="space-y-2">
                  {guides.map((guide) => (
                    <li key={guide.slug}>
                      <Link
                        href={`/guides/${guide.slug}`}
                        className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                      >
                        {guide.title}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      href="/car-tools"
                      className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                    >
                      Service history and the car calendar
                    </Link>
                  </li>
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* CTA */}
      <div className="px-4 md:px-8 py-6 pb-10">
        <div className="max-w-3xl mx-auto">
          <div className="bg-[#1e3a5f] rounded-xl px-6 md:px-10 py-10 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
              {vehicle.ctaHeading}
            </h2>
            <p className="text-white/70 text-sm mb-6 max-w-md mx-auto">
              Choose the cover, compare plans and pay with M-Pesa. The
              certificate is ready to download once the payment goes through.
            </p>
            <Button
              asChild
              className="bg-white text-primary hover:bg-white/90 font-semibold px-8"
            >
              <Link href="/cover-type">Get a Quote</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
