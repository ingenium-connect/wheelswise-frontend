import React from "react";
import { FaInstagram, FaTiktok, FaXTwitter } from "react-icons/fa6";
import Link from "next/link";
import { Phone, Mail, MapPin } from "lucide-react";
import { CONTACT, OPERATOR, SOCIAL_PROFILES } from "@/utilities/site";

const SOCIAL_ICONS: Record<
  (typeof SOCIAL_PROFILES)[number]["network"],
  React.ReactNode
> = {
  Instagram: <FaInstagram size={15} />,
  TikTok: <FaTiktok size={15} />,
  X: <FaXTwitter size={15} />,
};

const COMPANY_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Car Tools", href: "/car-tools" },
  { label: "Insurance Guides", href: "/guides" },
  { label: "FAQs", href: "/faqs" },
  { label: "Support", href: "/support" },
  { label: "Privacy Policy", href: "/terms" },
  { label: "Disclaimer", href: "/terms" },
];

const PRODUCT_LINKS = [
  { label: "Motor Insurance", href: "/motor-insurance" },
  { label: "Comprehensive Cover", href: "/comprehensive-insurance" },
  { label: "Third Party Only (TPO)", href: "/third-party-insurance" },
  { label: "Private Cars", href: "/motor-insurance/private-car" },
  { label: "Commercial Vehicles", href: "/motor-insurance/commercial-vehicle" },
  { label: "PSVs", href: "/motor-insurance/psv" },
  { label: "Motorbikes", href: "/motor-insurance/motorbike" },
  { label: "Get a Quote", href: "/cover-type" },
];

const Footer: React.FC = () => {
  return (
    <footer className="bg-[#1e3a5f] text-white mt-auto">
      {/* Main content */}
      <div className="px-6 md:px-16 pt-12 pb-8">
        <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-10">
          {/* Brand column */}
          <div className="md:col-span-1">
            <p className="font-bold text-lg mb-3">Wheelswise</p>
            <p className="text-white/60 text-sm leading-relaxed mb-5">
              Kenya&apos;s digital motor insurance platform. Fast, transparent,
              and convenient.
            </p>
            <p className="text-white/50 text-xs mb-2">
              Follow {OPERATOR.shortName}
            </p>
            <div className="flex gap-3">
              {SOCIAL_PROFILES.map(({ network, url }) => (
                <a
                  key={network}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${OPERATOR.shortName} on ${network}`}
                  className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 hover:bg-[#397397] transition-colors"
                >
                  {SOCIAL_ICONS[network]}
                </a>
              ))}
            </div>
          </div>

          {/* Company links */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Company</h3>
            <ul className="space-y-2.5 text-sm">
              {COMPANY_LINKS.map(({ label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-white/70 hover:text-white transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Products */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Products</h3>
            <ul className="space-y-2.5 text-sm">
              {PRODUCT_LINKS.map(({ label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-white/70 hover:text-white transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href={`tel:${CONTACT.phones[0].tel}`}
                  className="flex items-start gap-2.5 text-white/70 hover:text-white transition-colors"
                >
                  <Phone className="w-4 h-4 shrink-0 mt-0.5 text-[#8bbfd8]" />
                  {CONTACT.phones.map((phone) => phone.display).join(" / ")}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="flex items-start gap-2.5 text-white/70 hover:text-white transition-colors"
                >
                  <Mail className="w-4 h-4 shrink-0 mt-0.5 text-[#8bbfd8]" />
                  {CONTACT.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-white/70">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#8bbfd8]" />
                <span>
                  {CONTACT.address.street}
                  <br />
                  {CONTACT.address.locality}, Kenya
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10 px-6 md:px-16 py-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/40">
          <span>
            &copy; {new Date().getFullYear()} Wheelswise, A Product of Med-Gen
            Insurance Agency. All rights reserved.
          </span>
          <span>
            Powered by{" "}
            <a
              href="https://ingeniumct.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/60 hover:text-white transition-colors underline underline-offset-2"
            >
              Ingenium
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
