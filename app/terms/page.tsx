import TermsContent from "@/components/legal/TermsContent";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy & Legal Documents",
  description:
    "Read the Wheelswise Privacy Policy, General Disclaimer, and Cookies Policy. Med-Gen Insurance Agency is committed to transparent data handling and regulatory compliance.",
  alternates: { canonical: "/terms" },
  robots: { index: false, follow: false },
};

export default function TermsPage() {
  return (
    <>
      <div className="px-4 md:px-8 pt-6 pb-2 bg-[#f0f6f9]">
        <div className="max-w-4xl mx-auto bg-[#1e3a5f] rounded-xl px-6 md:px-10 py-8">
          <p className="text-white/70 text-sm mb-1">Med-Gen Insurance</p>
          <h1 className="text-2xl md:text-3xl font-bold text-white">
            Legal Documents
          </h1>
          <p className="text-white/60 text-sm mt-1">
            Privacy Policy · General Disclaimer · Cookies Policy
          </p>
        </div>
      </div>
      <div className="bg-[#f0f6f9] flex-1 px-4 md:px-8 py-6">
        <div className="max-w-4xl mx-auto">
          <TermsContent />
        </div>
      </div>
    </>
  );
}
