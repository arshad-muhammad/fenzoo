import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactForm } from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { getPageBySlugLive } from "@/lib/commerce";
import { mockPages } from "@/lib/mock-data";
import {
  buildBreadcrumbSchema,
  buildPageMetadata,
  buildWebPageSchema,
} from "@/lib/seo";

export function generateStaticParams() {
  return Object.keys(mockPages).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPageBySlugLive(slug);
  if (!page) return { title: "Page Not Found" };
  return buildPageMetadata({
    title: page.title,
    description: page.paragraphs[0] || page.title,
    path: `/pages/${page.slug}`,
  });
}

export default async function StaticContentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getPageBySlugLive(slug);
  if (!page) notFound();

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: page.title, path: `/pages/${page.slug}` },
  ]);

  return (
    <section className="section-pad">
      <JsonLd data={buildWebPageSchema(page)} />
      <JsonLd data={breadcrumbSchema} />
      <div className="fenzo-container max-w-[820px]" data-reveal="up">
        <div className="glass-surface rounded-[24px] p-7 sm:p-10 grid gap-5">
          {page.eyebrow && <span className="eyebrow">{page.eyebrow}</span>}
          <h1>{page.title}</h1>
          <div className="grid gap-4 text-[0.96rem] leading-[1.7] text-[var(--color-ink-muted)]">
            {page.paragraphs.map((text, idx) => (
              <p key={idx}>{text}</p>
            ))}
          </div>
          {page.isContact && <ContactForm />}
        </div>
      </div>
    </section>
  );
}
