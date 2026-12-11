import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactForm } from "@/components/ContactForm";
import { getPageBySlugLive } from "@/lib/commerce";
import { mockPages } from "@/lib/mock-data";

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
  return { title: page.title };
}

export default async function StaticContentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getPageBySlugLive(slug);
  if (!page) notFound();

  return (
    <section className="section-pad">
      <div className="fenzo-container max-w-[820px]" data-reveal="up">
        {page.eyebrow && <span className="eyebrow block mb-3">{page.eyebrow}</span>}
        <h1 className="mb-7">{page.title}</h1>
        <div className="grid gap-4 text-[var(--color-ink-muted)]">
          {page.paragraphs.map((text, idx) => (
            <p key={idx}>{text}</p>
          ))}
        </div>
        {page.isContact && <ContactForm />}
      </div>
    </section>
  );
}
