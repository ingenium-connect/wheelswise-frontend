"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Car, CheckCircle2, Truck, Users, Bike } from "lucide-react";
import { useInsuranceStore } from "@/stores/insuranceStore";
import { Button } from "./ui/button";
import { HandwrittenText } from "./HandwrittenText";

const cars = ["/car.jpeg", "/lorry.jpeg", "/psv.jpeg"];
const carLabels = ["Private Vehicle", "Commercial", "PSV"];

const stats = [
  { value: "2 min", label: "To Get Covered" },
  { value: "100%", label: "Digital Process" },
  { value: "IRA", label: "Compliant" },
  { value: "24/7", label: "Support" },
];

const steps = [
  { label: "Choose Cover", desc: "Comprehensive or TPO" },
  { label: "Select Plan", desc: "Compare & pick your plan" },
  { label: "Enter Details", desc: "Vehicle & personal info" },
  { label: "Pay & Done", desc: "Certificate issued instantly" },
];

const coverOptions = [
  {
    coverTypeKey: "COMPREHENSIVE",
    title: "Comprehensive",
    tag: "Most Popular",
    guide: {
      href: "/comprehensive-insurance",
      label: "What comprehensive cover includes",
    },
    desc: "Full protection for your vehicle - covers accidents, fire, theft, and third-party liability.",
    bullets: [
      "Own damage & theft",
      "Third-party bodily injury & property damage",
      "Fire & natural perils",
      "Optional extras (excess protector, political violence & more)",
    ],
  },
  {
    coverTypeKey: "THIRD_PARTY",
    title: "Third Party Only (TPO)",
    tag: "Legal Minimum",
    guide: {
      href: "/third-party-insurance",
      label: "What third-party cover includes",
    },
    desc: "The minimum legal requirement in Kenya. Covers your liability to third parties only.",
    bullets: [
      "Third-party bodily injury",
      "Third-party property damage",
      "Meets legal road requirements",
      "Most affordable cover option",
    ],
  },
];

const vehicleTypes = [
  {
    icon: Car,
    label: "Private",
    desc: "Saloons, SUVs, hatchbacks",
    href: "/motor-insurance/private-car",
  },
  {
    icon: Truck,
    label: "Commercial",
    desc: "Light & heavy goods vehicles",
    href: "/motor-insurance/commercial-vehicle",
  },
  {
    icon: Users,
    label: "PSV",
    desc: "Matatus, buses, taxis",
    href: "/motor-insurance/psv",
  },
  {
    icon: Bike,
    label: "Motorcycle",
    desc: "Boda bodas & motorbikes",
    href: "/motor-insurance/motorbike",
  },
];

const features = [
  {
    title: "Instant Quotes",
    description:
      "Compare quotes from multiple underwriters in seconds - no waiting, no back-and-forth.",
  },
  {
    title: "All Vehicle Types",
    description:
      "Private cars, commercial trucks, PSVs - we cover every type of motor vehicle.",
  },
  {
    title: "IRA Compliant",
    description:
      "All policies are issued by licensed underwriters, fully compliant with Kenya's Insurance Act.",
  },
  {
    title: "24/7 Support",
    description:
      "Our team is always available to help you with quotes, claims, or any insurance queries.",
  },
];

const LandingMain: React.FC = () => {
  const [slide, setSlide] = useState(0);
  const selectCover = useInsuranceStore((state) => state.selectCover);
  const router = useRouter();

  useEffect(() => {
    const interval = setInterval(() => {
      setSlide((prev) => (prev + 1) % cars.length);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col">
      {/* ── Hero ── */}
      <section className="bg-[#1e3a5f]">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-16 md:py-24 flex flex-col md:flex-row items-center gap-12">
          {/* Left */}
          <div className="flex-1 text-center md:text-left">
            <p className="text-white/70 text-sm md:text-base font-medium mb-3">
              Wheelswise by Med-Gen Insurance
            </p>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-5">
              <HandwrittenText
                text="Motor Insurance and Car care, Simplified."
                highlight="Simplified."
                highlightClassName="text-[#8bbfd8]"
              />
            </h1>
            <p className="text-white/70 text-base md:text-lg max-w-lg mb-8 leading-relaxed">
              Buy motor insurance in minutes, then keep your car&apos;s service
              history, inspection, licence and renewal dates in one place.
            </p>
            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              <a
                href="#cover-types"
                className="inline-flex items-center px-6 py-3 bg-[#397397] hover:bg-[#2e5e74] text-white font-semibold rounded-md transition-colors"
              >
                Get Started
              </a>
            </div>

            {/* Stats */}
            <div className="mt-10 grid grid-cols-4 gap-4 max-w-sm md:max-w-none">
              {stats.map((s) => (
                <div key={s.label} className="text-center md:text-left">
                  <p className="text-xl font-bold text-white">{s.value}</p>
                  <p className="text-xs text-white/60 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right - slider */}
          <div className="flex-1 w-full max-w-md">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-white">
              {cars.map((src, i) => (
                <div
                  key={i}
                  className={`absolute inset-0 transition-opacity duration-1000 ${i === slide ? "opacity-100" : "opacity-0"}`}
                >
                  <Image
                    src={src}
                    alt={carLabels[i]}
                    fill
                    // The first slide is in view on load: fetch it first.
                    priority={i === 0}
                    className="object-contain p-4"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                  <span className="absolute bottom-3 left-3 text-[#1e3a5f] text-xs font-medium bg-[#f0f6f9] px-2.5 py-1 rounded-md">
                    {carLabels[i]}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-center gap-2 mt-3">
              {cars.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setSlide(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${i === slide ? "bg-white w-6" : "bg-white/30 w-1.5"}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Cover Types ── */}
      <section
        id="cover-types"
        className="bg-[#f0f6f9] px-4 md:px-8 py-14 scroll-mt-16"
      >
        <div className="max-w-5xl mx-auto">
          <h2 className="text-center text-2xl md:text-3xl font-bold text-[#1e3a5f] mb-3">
            Choose Your Cover Type
          </h2>
          <p className="text-center text-muted-foreground text-sm mb-10 max-w-md mx-auto">
            Pick the cover that suits your vehicle and budget - then compare
            plans from top underwriters.
          </p>
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {coverOptions.map((opt, i) => (
              <div
                key={i}
                className="rounded-xl flex flex-col bg-white border border-[#d7e8ee]"
              >
                <div className="px-7 pt-7 pb-2">
                  <h3 className="text-xl font-bold text-[#1e3a5f] leading-tight">
                    {opt.title}
                  </h3>
                  {opt.tag && (
                    <span className="inline-block mt-1 text-xs font-medium text-slate-500">
                      {opt.tag}
                    </span>
                  )}
                </div>
                <div className="px-7 pb-7 flex flex-col flex-1">
                  <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                    {opt.desc}
                  </p>
                  <ul className="space-y-2.5 mb-5 flex-1">
                    {opt.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-center gap-2.5 text-sm text-[#334e68]"
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-primary" />
                        {b}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={opt.guide.href}
                    className="self-start mb-6 text-sm font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {opt.guide.label}
                  </Link>
                  <Button
                    onClick={() => {
                      selectCover(opt.coverTypeKey);
                      router.push(`/motor-type/${opt.coverTypeKey}`);
                    }}
                    size="lg"
                    className="w-full text-white"
                  >
                    Get Started
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-primary font-medium hover:underline"
            >
              Log in to manage your policies
            </Link>
          </p>
        </div>
      </section>

      {/* ── Vehicle Types ── */}
      <section className="bg-white border-y border-[#d7e8ee] px-4 md:px-8 py-10">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-center text-lg font-semibold text-[#1e3a5f] mb-6">
            We Cover All Vehicle Types
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {vehicleTypes.map((v, i) => {
              const Icon = v.icon;
              return (
                <Link
                  key={i}
                  href={v.href}
                  className="flex flex-col items-center text-center bg-[#f0f6f9] border border-[#d7e8ee] rounded-xl p-5 transition-colors hover:border-primary"
                >
                  <Icon className="w-6 h-6 text-primary mb-3" />
                  <p className="font-semibold text-[#1e3a5f] text-sm">
                    {v.label}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{v.desc}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="bg-[#f0f6f9] px-4 md:px-8 py-14">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-center text-2xl md:text-3xl font-bold text-[#1e3a5f] mb-10">
            Insured in Four Steps
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {steps.map((step, i) => (
              <div
                key={i}
                className="flex flex-col items-center text-center bg-white border border-[#d7e8ee] rounded-xl p-5"
              >
                <div className="w-7 h-7 rounded-full bg-primary text-white text-sm font-semibold flex items-center justify-center mb-3">
                  {i + 1}
                </div>
                <p className="text-sm font-semibold text-[#1e3a5f]">
                  {step.label}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── After the policy: the car tools ── */}
      <section className="bg-white border-y border-[#d7e8ee] px-4 md:px-8 py-14">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-[#1e3a5f] mb-4">
            Everything your car needs next, on one list
          </h2>
          <p className="text-[#334e68] text-sm md:text-base leading-relaxed mb-5">
            Wheelswise tracks your policy&apos;s end date, the next service by
            date or kilometres, and when the inspection, your driving licence or
            a PSV badge expires. Add a policy you bought elsewhere and it joins
            the same list. Garages can log a service straight into your
            car&apos;s history.
          </p>
          <Link
            href="/car-tools"
            className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            See how the car tools work
          </Link>
        </div>
      </section>

      {/* ── Why Wheelswise ── */}
      <section className="bg-[#f0f6f9] px-4 md:px-8 py-14">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-center text-2xl md:text-3xl font-bold text-[#1e3a5f] mb-3">
            Built for Kenyan Motorists
          </h2>
          <p className="text-center text-muted-foreground text-sm mb-10 max-w-md mx-auto">
            Smart, fast, and fully regulated insurance - designed around your
            needs.
          </p>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-5">
            {features.map((f, i) => (
              <div
                key={i}
                className="bg-white border border-[#d7e8ee] rounded-xl p-5"
              >
                <h3 className="font-semibold text-[#1e3a5f] mb-2 text-sm">
                  {f.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {f.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trust Strip ── */}
      <section className="bg-white border-y border-[#d7e8ee] px-4 md:px-8 py-10">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-center md:text-left">
            <p className="text-[#1e3a5f] font-semibold text-lg">
              Trusted by Kenyan motorists
            </p>
            <p className="text-muted-foreground text-sm mt-1">
              Fast, transparent, and reliable - just like insurance should be.
            </p>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <Image
                src="/mpesa.png"
                alt="M-Pesa"
                width={80}
                height={40}
                className="h-8 w-auto mx-auto object-contain"
              />
              <p className="text-xs text-muted-foreground mt-1">
                M-Pesa Payments
              </p>
            </div>
            <div className="h-10 w-px bg-[#d7e8ee]" />
            <div className="text-center">
              <p className="text-lg font-bold text-primary">IRA</p>
              <p className="text-xs text-muted-foreground mt-1">Regulated</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="bg-[#1e3a5f] px-4 md:px-8 py-16">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to get covered?
          </h2>
          <p className="text-white/70 text-base mb-8 max-w-md mx-auto">
            Get a motor insurance quote in under 2 minutes. No agents, no
            paperwork.
          </p>
          <Link
            href="/cover-type"
            className="inline-flex items-center px-8 py-3.5 bg-[#397397] hover:bg-[#2e5e74] text-white font-semibold rounded-md transition-colors"
          >
            Get Started
          </Link>
        </div>
      </section>
    </div>
  );
};

export default LandingMain;
