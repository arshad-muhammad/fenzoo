"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import type { Article, Product } from "@/lib/types";

interface SearchClientProps {
  products: Product[];
  articles: Article[];
}

export function SearchClient({ products, articles }: SearchClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [inputValue, setInputValue] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery);

  const results = useMemo(() => {
    const trimmed = submittedQuery.trim().toLowerCase();
    if (!trimmed) return { products: [] as Product[], articles: [] as Article[], performed: false };

    const matchedProducts = products.filter(
      (p) =>
        p.title.toLowerCase().includes(trimmed) ||
        p.vendor.toLowerCase().includes(trimmed) ||
        p.description.toLowerCase().includes(trimmed) ||
        p.collections.some((c) => c.toLowerCase().includes(trimmed))
    );
    const matchedArticles = articles.filter(
      (a) =>
        a.title.toLowerCase().includes(trimmed) ||
        a.excerpt.toLowerCase().includes(trimmed)
    );
    return { products: matchedProducts, articles: matchedArticles, performed: true };
  }, [submittedQuery, products, articles]);

  const totalCount = results.products.length + results.articles.length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedQuery(inputValue);
    const params = new URLSearchParams();
    if (inputValue.trim()) {
      params.set("q", inputValue.trim());
    }
    const qs = params.toString();
    router.replace(qs ? `/search?${qs}` : "/search", { scroll: false });
  };

  return (
    <section className="section-pad">
      <div className="fenzo-container">
        <div className="grid gap-5 max-w-[680px] mb-8" data-reveal="up">
          <h1>Search</h1>
          <form onSubmit={handleSubmit} role="search" className="flex gap-3 flex-wrap">
            <label htmlFor="SearchInput" className="visually-hidden">
              Search
            </label>
            <input
              id="SearchInput"
              type="search"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Search holiday gifts, ornaments, and keepsakes..."
              className="flex-[1_1_260px] px-5 py-[0.88rem] rounded-[var(--radius-btn)] border border-[var(--color-border)] bg-[var(--color-surface)]"
            />
            <button type="submit" className="btn btn--primary">
              Search
            </button>
          </form>
        </div>

        {results.performed && (
          <>
            <p className="text-[var(--color-ink-muted)] mb-7">
              {totalCount} results for &ldquo;{submittedQuery}&rdquo;
            </p>

            {totalCount > 0 ? (
              <div className="grid grid-cols-4 max-lg:grid-cols-2 gap-[clamp(1.1rem,2.2vw,1.75rem)]">
                {results.products.map((product) => (
                  <ProductCard key={product.id} product={product} delay={0} />
                ))}
                {results.articles.map((article) => (
                  <Link
                    key={article.id}
                    href={`/blogs/journal/${article.slug}`}
                    className="p-6 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] grid gap-[0.65rem] content-start"
                  >
                    <span className="eyebrow">Journal</span>
                    <h3>{article.title}</h3>
                    <p className="text-[var(--color-ink-muted)] text-[0.9rem]">
                      {article.excerpt}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-[var(--color-ink-muted)]">
                No results found for &ldquo;{submittedQuery}&rdquo;. Try checking your spelling or exploring our holiday collections.
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}
