import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { pageMetadata } from "@/utilities/seo";

export const metadata = pageMetadata({
  title: "Car Service History & Maintenance Calendar",
  description:
    "Keep your car's service history and see when its next service, inspection, insurance, driving licence or PSV badge is due. Garages can log services too.",
  path: "/car-tools",
});

const CALENDAR_ITEMS = [
  "The end date of a policy you bought on Wheelswise",
  "The end date of cover from another insurer, once you add that policy",
  "The next service, by date and by odometer reading",
  "The vehicle inspection",
  "Your driving licence and, if you drive a PSV, your PSV badge",
];

export default function CarToolsPage() {
  return (
    <div className="bg-[#f0f6f9] flex-1">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Car Tools", path: "/car-tools" },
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
            <span className="text-white/70">Car Tools</span>
          </nav>
          <h1 className="text-3xl md:text-4xl font-bold text-white leading-tight max-w-2xl">
            Service history and due dates for every car you own
          </h1>
          <p className="text-white/70 text-base mt-4 max-w-2xl leading-relaxed">
            Wheelswise keeps a calendar for each car on your account, built from
            its policies, its service records and the documents you upload. You
            don&apos;t have to buy insurance here to use it.
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <Button
              asChild
              className="bg-white text-primary hover:bg-white/90 font-semibold"
            >
              <Link href="/signup">Create an Account</Link>
            </Button>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-md border border-white/50 px-4 py-2 text-sm font-medium text-white hover:bg-white/10 transition-colors"
            >
              Log In
            </Link>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-8 py-6">
        <div className="max-w-3xl mx-auto space-y-4">
          <Card className="border border-[#d7e8ee]">
            <CardContent className="p-6 md:p-8">
              <h2 className="text-lg font-bold text-[#1e3a5f] mb-4">
                The car calendar
              </h2>
              <div className="space-y-3 text-sm text-[#334e68] leading-relaxed">
                <p>
                  Each entry on the calendar says what is due, on which day and
                  how far off that is. As the day gets closer the entry moves
                  from upcoming to due soon, and once it passes, to overdue. The
                  calendar lists:
                </p>
                <ul className="list-disc ml-5 space-y-1.5">
                  {CALENDAR_ITEMS.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p>
                  When the last service record doesn&apos;t say when the next
                  one is due, Wheelswise estimates it at six months or 5,000 km
                  after that service and marks the date as an estimate.
                </p>
                <p>
                  The calendar also tells you what it can&apos;t see yet: a car
                  with no service on record, a car with no cover on record, or
                  an account without a driving licence.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-[#d7e8ee]">
            <CardContent className="p-6 md:p-8">
              <h2 className="text-lg font-bold text-[#1e3a5f] mb-4">
                Service history
              </h2>
              <div className="space-y-3 text-sm text-[#334e68] leading-relaxed">
                <p>
                  Every car keeps a list of its services: the date, the odometer
                  reading, the garage, the parts replaced and when the next
                  service is due. You can log a service yourself, or a garage
                  that uses Wheelswise can record it for you. Its entries are
                  marked as recorded by the garage.
                </p>
                <p>
                  A record entered by mistake can be voided. When you sell the
                  car, the history is there to show the buyer.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-[#d7e8ee]">
            <CardContent className="p-6 md:p-8">
              <h2 className="text-lg font-bold text-[#1e3a5f] mb-4">
                Cover you bought elsewhere
              </h2>
              <div className="space-y-3 text-sm text-[#334e68] leading-relaxed">
                <p>
                  Add the policy from your current insurer, with its policy and
                  certificate numbers, the insurer&apos;s name and the start
                  date, and its end date joins the calendar like any other.
                </p>
                <p>
                  When you do buy cover here, Wheelswise first checks DMVIC for
                  cover already on the car. If it finds some, you see which
                  insurer covers the car and until when. You can book the new
                  cover from the first day the car is free, as long as that is
                  no more than 14 days away; if it is further off, Wheelswise
                  can remind you when booking opens.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-[#d7e8ee]">
            <CardContent className="p-6 md:p-8">
              <h2 className="text-lg font-bold text-[#1e3a5f] mb-4">
                Getting started
              </h2>
              <p className="text-sm text-[#334e68] leading-relaxed">
                The car tools are in your Wheelswise dashboard. Create an
                account, add your car by its registration number and the
                calendar starts filling in. Questions about a record or a date?{" "}
                <Link
                  href="/support"
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  Contact support
                </Link>
                .
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* CTA */}
      <div className="px-4 md:px-8 py-6 pb-10">
        <div className="max-w-3xl mx-auto">
          <div className="bg-[#1e3a5f] rounded-xl px-6 md:px-10 py-10 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
              Put your car&apos;s dates in one place
            </h2>
            <p className="text-white/70 text-sm mb-6 max-w-md mx-auto">
              Add your car once. The service history, inspection, licence and
              insurance dates stay with it.
            </p>
            <Button
              asChild
              className="bg-white text-primary hover:bg-white/90 font-semibold px-8"
            >
              <Link href="/signup">Create an Account</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
