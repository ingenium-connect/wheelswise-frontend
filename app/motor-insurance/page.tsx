import {
  Shield,
  ShieldAlert,
  CheckCircle2,
  Zap,
  Clock,
  CreditCard,
  Award,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import JsonLd from "@/components/seo/JsonLd";
import { VEHICLE_COVERS } from "@/content/vehicle-cover";
import { insuranceService, pageMetadata } from "@/utilities/seo";
import { CONTACT } from "@/utilities/site";

export const metadata = pageMetadata({
  title: "Motor Insurance in Kenya: Compare & Buy Online",
  description:
    "Compare comprehensive and third-party motor insurance for private cars, commercial vehicles, PSVs and motorbikes. Pay with M-Pesa and download your certificate.",
  path: "/motor-insurance",
});

const serviceJsonLd = insuranceService({
  name: "Motor insurance in Kenya",
  description:
    "Comprehensive and third-party motor insurance for private cars, commercial vehicles, PSVs and motorbikes in Kenya, from IRA-licensed underwriters.",
  path: "/motor-insurance",
});

const comprehensiveBenefits = [
  "Own damage from accidents",
  "Fire & theft",
  "Third-party bodily injury",
  "Third-party property damage",
  "Natural disaster damage",
];

const tpoBenefits = [
  "Third-party bodily injury",
  "Third-party property damage",
  "Legal compliance",
  "Affordable premiums",
];

const features = [
  {
    icon: Award,
    title: "10+ Underwriters",
    desc: "Compare plans side-by-side from Kenya's top licensed insurers",
  },
  {
    icon: Zap,
    title: "2-Min Quotes",
    desc: "Get an instant quote without speaking to an agent",
  },
  {
    icon: CreditCard,
    title: "M-Pesa Payment",
    desc: "Pay securely via M-Pesa STK Push",
  },
  {
    icon: Clock,
    title: "Instant Certificate",
    desc: "Your insurance certificate is issued immediately on payment",
  },
];

export default function MotorInsurancePage() {
  return (
    <div className="bg-[#f0f6f9] flex-1">
      <JsonLd data={serviceJsonLd} />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Motor Insurance", path: "/motor-insurance" },
        ]}
      />

      {/* Hero */}
      <div className="px-4 md:px-8 pt-6 pb-2">
        <div className="max-w-5xl mx-auto bg-[#1e3a5f] rounded-xl px-6 md:px-12 py-12">
          <h1 className="text-3xl md:text-4xl font-bold text-white leading-tight max-w-2xl">
            Motor Insurance in Kenya
          </h1>
          <p className="text-white/70 text-base mt-4 max-w-xl leading-relaxed">
            Compare comprehensive and TPO cover from Kenya&apos;s top
            underwriters. Get a quote in under 2 minutes.
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <Button
              asChild
              className="bg-white text-primary hover:bg-white/90 font-semibold"
            >
              <Link href="/cover-type">Get a Quote</Link>
            </Button>
            <Link
              href="/about"
              className="inline-flex items-center justify-center rounded-md border border-white/50 px-4 py-2 text-sm font-medium text-white hover:bg-white/10 transition-colors"
            >
              Learn More
            </Link>
          </div>
        </div>
      </div>

      {/* Product Cards */}
      <div className="px-4 md:px-8 py-6">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6">
          {/* Comprehensive */}
          <Card className="border border-[#d7e8ee] overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <Shield className="w-6 h-6 text-primary shrink-0" />
                <h2 className="text-lg font-bold text-[#1e3a5f]">
                  Comprehensive Cover
                </h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                The most complete protection for your vehicle. Covers your own
                vehicle damage from accidents, fire, theft, and natural
                disasters, plus full third-party liability. Ideal for newer
                vehicles and higher-value cars.
              </p>
              <ul className="space-y-2 mb-6">
                {comprehensiveBenefits.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm text-[#334e68]">{item}</span>
                  </li>
                ))}
              </ul>
              <Button asChild className="w-full">
                <Link href="/comprehensive-insurance">
                  Learn About Comprehensive
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* TPO */}
          <Card className="border border-[#d7e8ee] overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <ShieldAlert className="w-6 h-6 text-primary shrink-0" />
                <h2 className="text-lg font-bold text-[#1e3a5f]">
                  Third Party Only (TPO)
                </h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                Kenya&apos;s minimum legal insurance requirement. Covers your
                liability to third parties: bodily injury and property damage
                you cause to others. The most affordable option for older or
                lower-value vehicles.
              </p>
              <ul className="space-y-2 mb-6">
                {tpoBenefits.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm text-[#334e68]">{item}</span>
                  </li>
                ))}
              </ul>
              <Button asChild variant="outline" className="w-full">
                <Link href="/third-party-insurance">Learn About TPO</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Vehicle Types */}
      <div className="px-4 md:px-8 py-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-[#1e3a5f] mb-6">
            Vehicles We Cover
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {VEHICLE_COVERS.map((vehicle) => {
              const Icon = vehicle.icon;
              return (
                <Link
                  key={vehicle.slug}
                  href={`/motor-insurance/${vehicle.slug}`}
                  className="group rounded-xl border border-[#d7e8ee] bg-white p-5 transition-colors hover:border-primary"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <Icon className="w-5 h-5 text-primary shrink-0" />
                    <h3 className="text-sm font-bold text-[#1e3a5f]">
                      {vehicle.name}
                    </h3>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {vehicle.examples}
                  </p>
                  <p className="mt-3 text-xs font-semibold text-primary group-hover:underline underline-offset-4">
                    {vehicle.linkLabel}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Why Wheelswise */}
      <div className="px-4 md:px-8 py-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-[#1e3a5f] mb-6">
            The Smarter Way to Get Insured
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <Card key={f.title} className="border border-[#d7e8ee]">
                  <CardContent className="p-5">
                    <Icon className="w-5 h-5 text-primary mb-3 shrink-0" />
                    <h3 className="text-sm font-bold text-[#1e3a5f] mb-1.5">
                      {f.title}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {f.desc}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>

      {/* Anywhere in Kenya */}
      <div className="px-4 md:px-8 py-6">
        <div className="max-w-5xl mx-auto">
          <Card className="border border-[#d7e8ee]">
            <CardContent className="p-6 md:p-8 flex items-start gap-4">
              <MapPin className="w-5 h-5 text-primary shrink-0 mt-1" />
              <div>
                <h2 className="text-xl font-bold text-[#1e3a5f] mb-2">
                  Cover anywhere in Kenya
                </h2>
                <p className="text-sm text-[#334e68] leading-relaxed">
                  Wheelswise works the same wherever you are. A motorist in
                  Kisumu or Kitale gets a quote, pays with M-Pesa and downloads
                  the certificate exactly as someone in Nairobi does. If
                  you&apos;d rather talk to a person, call{" "}
                  <a
                    href={`tel:${CONTACT.phones[0].tel}`}
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {CONTACT.phones[0].display}
                  </a>{" "}
                  or visit our office at {CONTACT.address.street},{" "}
                  {CONTACT.address.locality}.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="px-4 md:px-8 py-6 pb-10">
        <div className="max-w-5xl mx-auto">
          <div className="bg-[#1e3a5f] rounded-xl px-6 md:px-10 py-10 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
              Ready to Get Insured?
            </h2>
            <p className="text-white/70 text-sm mb-6 max-w-md mx-auto">
              Get a personalised motor insurance quote in under 2 minutes. No
              agents, no paperwork: just simple, fast cover.
            </p>
            <Button
              asChild
              className="bg-white text-primary hover:bg-white/90 font-semibold px-8"
            >
              <Link href="/cover-type">Get Started</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
