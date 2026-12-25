import FaqsContent from "@/components/faqs/FaqsContent";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import JsonLd from "@/components/seo/JsonLd";
import { FAQ_CATEGORIES } from "@/content/faqs";
import { faqPageSchema, pageMetadata } from "@/utilities/seo";

export const metadata = pageMetadata({
  title: "Motor Insurance FAQs",
  description:
    "Answers on buying motor insurance with Wheelswise: quotes, comprehensive and third-party cover, certificates, claims, M-Pesa payments and your account.",
  path: "/faqs",
});

// Built from the same list the page shows, so the two can't drift apart.
const faqSchema = faqPageSchema(
  FAQ_CATEGORIES.flatMap((category) =>
    category.faqs.map((faq) => ({ question: faq.q, answer: faq.answer })),
  ),
);

export default function FaqsPage() {
  return (
    <>
      <JsonLd data={faqSchema} />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "FAQs", path: "/faqs" },
        ]}
      />
      <div className="bg-[#f0f6f9] flex-1">
        <div className="px-4 md:px-8 pt-6 pb-2">
          <div className="max-w-4xl mx-auto bg-[#1e3a5f] rounded-xl px-6 md:px-10 py-8">
            <h1 className="text-2xl md:text-3xl font-bold text-white">
              Frequently Asked Questions
            </h1>
            <p className="text-white/60 text-sm mt-1">
              Everything you need to know about motor insurance on Med-Gen.
            </p>
          </div>
        </div>
        <div className="px-4 md:px-8 py-6 pb-12">
          <div className="max-w-4xl mx-auto">
            <FaqsContent />
          </div>
        </div>
      </div>
    </>
  );
}
