"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FAQ_CATEGORIES, type Faq } from "@/content/faqs";

// Every category and answer is in the page from the start, hidden until it is
// chosen or opened, so search engines read all of them (the page's structured
// data lists them all too).
function AccordionItem({
  id,
  faq,
  isOpen,
  onToggle,
}: {
  id: string;
  faq: Faq;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className={cn(
        "border-b border-[#d7e8ee] last:border-0 transition-colors",
        isOpen && "bg-primary/5 rounded-xl mb-1",
      )}
    >
      <button
        className="w-full flex items-start justify-between gap-4 px-5 py-4 text-left"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={id}
      >
        <span
          className={cn(
            "text-sm font-semibold leading-snug transition-colors",
            isOpen ? "text-primary" : "text-[#1e3a5f]",
          )}
        >
          {faq.q}
        </span>
        <span className="shrink-0 mt-0.5">
          {isOpen ? (
            <ChevronUp className="w-4 h-4 text-primary" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          )}
        </span>
      </button>
      <div
        id={id}
        hidden={!isOpen}
        className="px-5 pb-4 text-sm text-[#334e68] leading-relaxed"
      >
        {faq.body ?? faq.answer}
      </div>
    </div>
  );
}

export default function FaqsContent() {
  const [activeCategory, setActiveCategory] = useState(FAQ_CATEGORIES[0].id);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const handleCategoryChange = (id: string) => {
    setActiveCategory(id);
    setOpenIndex(0);
  };

  return (
    <div className="space-y-6">
      {/* Category tabs */}
      <div className="flex flex-wrap gap-2">
        {FAQ_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => handleCategoryChange(cat.id)}
            aria-pressed={activeCategory === cat.id}
            className={cn(
              "flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-colors border",
              activeCategory === cat.id
                ? "bg-primary text-white border-primary"
                : "bg-white text-[#1e3a5f] border-[#d7e8ee] hover:bg-[#f0f6f9]",
            )}
          >
            {cat.emoji && <span>{cat.emoji}</span>}
            {cat.label}
          </button>
        ))}
      </div>

      {/* FAQ accordion, one per category */}
      {FAQ_CATEGORIES.map((cat) => {
        const isActive = cat.id === activeCategory;
        return (
          <Card
            key={cat.id}
            hidden={!isActive}
            className="border border-[#d7e8ee] overflow-hidden"
          >
            <CardContent className="p-0">
              <h2 className="sr-only">{cat.label}</h2>
              <div className="px-2 py-2">
                {cat.faqs.map((faq, i) => {
                  const isOpen = isActive && openIndex === i;
                  return (
                    <AccordionItem
                      key={i}
                      id={`faq-${cat.id}-${i}`}
                      faq={faq}
                      isOpen={isOpen}
                      onToggle={() => setOpenIndex(isOpen ? null : i)}
                    />
                  );
                })}
              </div>
            </CardContent>
          </Card>
        );
      })}

      {/* Still have questions CTA */}
      <div className="bg-[#1e3a5f] rounded-xl px-6 py-8 text-center">
        <p className="text-white font-bold text-lg mb-1">
          Still have questions?
        </p>
        <p className="text-white/70 text-sm mb-5">
          Our support team is available 24/7 to help you.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Button
            asChild
            className="bg-white text-primary hover:bg-white/90 font-semibold"
          >
            <Link href="/support">Submit a Request</Link>
          </Button>
          <a
            href="tel:+254717227690"
            className="inline-flex items-center justify-center rounded-md border border-white/50 px-4 py-2 text-sm font-medium text-white hover:bg-white/10 transition-colors"
          >
            Call Us
          </a>
        </div>
      </div>
    </div>
  );
}
