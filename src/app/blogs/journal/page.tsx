import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { getArticlesLive } from "@/lib/commerce";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Journal",
  description:
    "Stories, setup guides, and inspiration for FENZOO NFC vinyl speakers and projection lighting.",
  path: "/blogs/journal",
});

export default async function JournalPage() {
  const articles = await getArticlesLive();

  return (
    <section className="section-pad">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Journal", path: "/blogs/journal" },
        ])}
      />
      <div className="fenzo-container">
        <div className="section-head" data-reveal="up">
          <div className="section-head__copy">
            <span className="eyebrow">Editorial</span>
            <h1>Journal</h1>
          </div>
        </div>

        <div className="grid grid-cols-3 max-md:grid-cols-1 gap-[clamp(1.25rem,2.5vw,2rem)]">
          {articles.map((article, idx) => (
            <article
              key={article.id}
              className="grid gap-4 content-start"
              data-reveal="up"
              style={
                { "--reveal-delay": `${(idx % 3) * 90}ms` } as React.CSSProperties
              }
            >
              {article.image && (
                <Link
                  href={`/blogs/journal/${article.slug}`}
                  className="aspect-[4/3] rounded-[var(--radius-card)] overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface-alt)]"
                >
                  <Image
                    src={article.image.url}
                    alt={article.image.altText || article.title}
                    width={800}
                    height={600}
                    className="w-full h-full object-cover"
                  />
                </Link>
              )}

              <div className="grid gap-[0.55rem] justify-items-start">
                <span className="text-[0.78rem] tracking-[0.04em] text-[var(--color-accent)]">
                  {new Date(article.publishedAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
                <h2 className="!text-[1.45rem]">
                  <Link
                    href={`/blogs/journal/${article.slug}`}
                    className="hover:text-[var(--color-accent)] transition-colors"
                  >
                    {article.title}
                  </Link>
                </h2>
                <p className="text-[var(--color-ink-muted)] text-[0.92rem]">
                  {article.excerpt}
                </p>
                <Link
                  href={`/blogs/journal/${article.slug}`}
                  className="btn btn--ghost"
                >
                  Read story
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
