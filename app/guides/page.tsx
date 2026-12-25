import { BookOpen, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { GUIDES } from "@/content/guides";
import { pageMetadata } from "@/utilities/seo";

export const metadata = pageMetadata({
  title: "Motor Insurance Guides for Kenyan Drivers",
  description:
    "Plain guides to motor insurance in Kenya: comprehensive vs third-party cover, what third-party cover costs, excesses, claims and checking a certificate.",
  path: "/guides",
});

export default function GuidesPage() {
  return (
    <div className="bg-[#f0f6f9] flex-1">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Insurance Guides", path: "/guides" },
        ]}
      />
      {/* Hero */}
      <div className="px-4 md:px-8 pt-6 pb-2">
        <div className="max-w-5xl mx-auto bg-[#1e3a5f] rounded-xl px-6 md:px-12 py-12">
          <h1 className="text-3xl md:text-4xl font-bold text-white leading-tight max-w-2xl">
            Motor Insurance Guides & Resources
          </h1>
          <p className="text-white/70 text-base mt-4 max-w-xl leading-relaxed">
            Free, plain-language guides to help Kenyan motorists understand
            motor insurance, from choosing the right cover to making a claim.
          </p>
        </div>
      </div>

      {/* Guide Cards */}
      <div className="px-4 md:px-8 py-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {GUIDES.map((guide) => (
              <Card
                key={guide.slug}
                className="border border-[#d7e8ee] overflow-hidden"
              >
                <CardContent className="p-5 flex flex-col h-full">
                  <BookOpen className="w-5 h-5 text-primary mb-3 shrink-0" />
                  <h2 className="text-sm font-bold text-[#1e3a5f] mb-2 leading-snug">
                    <Link
                      href={`/guides/${guide.slug}`}
                      className="hover:text-primary transition-colors"
                    >
                      {guide.title}
                    </Link>
                  </h2>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-4 flex-1">
                    {guide.summary}
                  </p>
                  <Link
                    href={`/guides/${guide.slug}`}
                    aria-hidden
                    tabIndex={-1}
                    className="text-sm font-semibold text-primary hover:text-primary/80 inline-flex items-center gap-1.5 transition-colors"
                  >
                    Read Guide
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="px-4 md:px-8 py-6 pb-10">
        <div className="max-w-5xl mx-auto">
          <div className="bg-[#1e3a5f] rounded-xl px-6 md:px-10 py-10 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
              Ready to Get Insured?
            </h2>
            <p className="text-white/70 text-sm mb-6 max-w-md mx-auto">
              Now that you understand your options, get a personalised quote in
              under 2 minutes.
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
