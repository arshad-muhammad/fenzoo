import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticleBySlugLive, getArticles } from "@/lib/commerce";

export function generateStaticParams() {
  return getArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlugLive(slug);
  if (!article) return { title: "Article Not Found" };
  return { title: article.title, description: article.excerpt };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlugLive(slug);
  if (!article) notFound();

  return (
    <article className="section-pad">
      <div className="fenzo-container max-w-[820px] grid gap-5 justify-items-start" data-reveal="up">
        <Link href="/blogs/journal" className="btn btn--ghost">
          Back to journal
        </Link>
        <h1>{article.title}</h1>
        <span className="text-[0.84rem] text-[var(--color-ink-muted)]">
          {new Date(article.publishedAt).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </span>

        {article.image && (
          <div className="w-full rounded-[var(--radius-card)] overflow-hidden border border-[var(--color-border)]">
            <Image
              src={article.image.url}
              alt={article.image.altText || article.title}
              width={1200}
              height={900}
              className="w-full h-auto"
            />
          </div>
        )}

        <div className="grid gap-4 text-[var(--color-ink-muted)]">
          {article.content.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
    </article>
  );
}
