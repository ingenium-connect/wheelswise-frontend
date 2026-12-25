import { BookOpen, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import JsonLd from "@/components/seo/JsonLd";
import { GUIDES, guideBySlug, type Guide } from "@/content/guides";
import { articleSchema, pageMetadata } from "@/utilities/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const guide = guideBySlug((await params).slug);
  if (!guide) return {};
  return pageMetadata({
    title: guide.metaTitle,
    description: guide.metaDescription,
    path: `/guides/${guide.slug}`,
    article: { publishedTime: guide.published, modifiedTime: guide.updated },
  });
}

/** "22 December 2026" */
function longDate(day: string) {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default async function GuidePage({ params }: Props) {
  const guide = guideBySlug((await params).slug);
  if (!guide) notFound();

  const path = `/guides/${guide.slug}`;
  const related = guide.related
    .map(guideBySlug)
    .filter((next): next is Guide => next !== undefined);

  return (
    <div className="bg-[#f0f6f9] flex-1">
      <JsonLd
        data={articleSchema({
          headline: guide.title,
          description: guide.metaDescription,
          path,
          datePublished: guide.published,
          dateModified: guide.updated,
        })}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Guides", path: "/guides" },
          { name: guide.title, path },
        ]}
      />

      {/* Hero */}
      <div className="px-4 md:px-8 pt-6 pb-2">
        <div className="max-w-5xl mx-auto bg-[#1e3a5f] rounded-xl px-6 md:px-12 py-12">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="text-white/50 text-xs mb-4 flex items-center gap-1.5"
          >
            <Link href="/" className="hover:text-white/80 transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link
              href="/guides"
              className="hover:text-white/80 transition-colors"
            >
              Guides
            </Link>
            <span>/</span>
            <span className="text-white/70 line-clamp-1">{guide.title}</span>
          </nav>

          <div className="flex items-center gap-3 mb-4">
            <BookOpen className="w-6 h-6 text-white shrink-0" />
            <p className="text-white/70 text-sm font-medium">Guide</p>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white leading-tight max-w-3xl">
            {guide.title}
          </h1>
          <p className="text-white/60 text-sm mt-4">
            Published {longDate(guide.published)}
            {guide.updated !== guide.published &&
              ` · Updated ${longDate(guide.updated)}`}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 md:px-8 py-6">
        <article className="max-w-3xl mx-auto">
          {/* Intro */}
          <Card className="border border-[#d7e8ee] overflow-hidden mb-6">
            <CardContent className="p-6 md:p-8">
              <p className="text-sm text-[#334e68] leading-relaxed">
                {guide.intro}
              </p>
            </CardContent>
          </Card>

          {/* Sections */}
          {guide.sections.map((section) => (
            <Card
              key={section.heading}
              className="border border-[#d7e8ee] mb-4"
            >
              <CardContent className="p-6 md:p-8">
                <h2 className="text-lg font-bold text-[#1e3a5f] mb-4">
                  {section.heading}
                </h2>
                <div className="space-y-3">
                  {section.body.split("\n\n").map((paragraph, i) => (
                    <p
                      key={i}
                      className="text-sm text-muted-foreground leading-relaxed"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Read next */}
          {related.length > 0 && (
            <Card className="border border-[#d7e8ee] mb-4">
              <CardContent className="p-6 md:p-8">
                <h2 className="text-lg font-bold text-[#1e3a5f] mb-4">
                  Read next
                </h2>
                <ul className="space-y-2">
                  {related.map((next) => (
                    <li key={next.slug}>
                      <Link
                        href={`/guides/${next.slug}`}
                        className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                      >
                        {next.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Back to guides */}
          <div className="mt-6 mb-4">
            <Link
              href="/guides"
              className="text-sm font-semibold text-primary hover:text-primary/80 inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to All Guides
            </Link>
          </div>
        </article>
      </div>

      {/* CTA */}
      <div className="px-4 md:px-8 py-6 pb-10">
        <div className="max-w-3xl mx-auto">
          <div className="bg-[#1e3a5f] rounded-xl px-6 md:px-10 py-10 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
              Get Insured Today
            </h2>
            <p className="text-white/70 text-sm mb-6 max-w-md mx-auto">
              Compare motor insurance plans from Kenya&apos;s top underwriters
              and get your certificate in minutes.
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
