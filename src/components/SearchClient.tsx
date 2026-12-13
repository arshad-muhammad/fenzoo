"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import type { Article, PageInfo, Product } from "@/lib/types";

interface SearchClientProps {
  initialArticles: Article[];
}

export function SearchClient({ initialArticles }: SearchClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [inputValue, setInputValue] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery);
  const [products, setProducts] = useState<Product[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [pageInfo, setPageInfo] = useState<PageInfo>({
    hasNextPage: false,
    hasPreviousPage: false,
    endCursor: null,
    startCursor: null,
  });
  const [loading, setLoading] = useState(Boolean(initialQuery.trim()));
  const [loadingMore, setLoadingMore] = useState(false);
  const [performed, setPerformed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSearch = async (query: string, after?: string | null) => {
    const trimmed = query.trim();
    if (!trimmed) {
      setProducts([]);
      setArticles([]);
      setPerformed(false);
      setError(null);
      return;
    }

    if (after) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const qs = new URLSearchParams({ q: trimmed });
      if (after) qs.set("after", after);
      const res = await fetch(`/api/search?${qs.toString()}`, {
        cache: "no-store",
      });
      const data = (await res.json()) as {
        ok?: boolean;
        products?: Product[];
        pageInfo?: PageInfo;
        articles?: Article[];
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to search products right now.");
        if (!after) {
          setProducts([]);
          const lower = trimmed.toLowerCase();
          setArticles(
            initialArticles.filter(
              (a) =>
                a.title.toLowerCase().includes(lower) ||
                a.excerpt.toLowerCase().includes(lower)
            )
          );
        }
        setPerformed(true);
        return;
      }

      if (after) {
        setProducts((prev) => {
          const seen = new Set(prev.map((p) => p.id));
          const merged = [...prev];
          for (const item of data.products ?? []) {
            if (!seen.has(item.id)) merged.push(item);
          }
          return merged;
        });
      } else {
        setProducts(data.products ?? []);
        setArticles(data.articles ?? []);
      }

      if (data.pageInfo) setPageInfo(data.pageInfo);
      setPerformed(true);
    } catch {
      setError("Network error while searching Shopify catalog.");
      setPerformed(true);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    const trimmed = initialQuery.trim();
    if (!trimmed) return;
    let active = true;
    fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
      cache: "no-store",
    })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(
        ({
          ok,
          data,
        }: {
          ok: boolean;
          data: {
            ok?: boolean;
            products?: Product[];
            pageInfo?: PageInfo;
            articles?: Article[];
            error?: string;
          };
        }) => {
          if (!active) return;
          if (!ok || !data.ok) {
            setError(data.error || "Unable to search products right now.");
            setProducts([]);
            const lower = trimmed.toLowerCase();
            setArticles(
              initialArticles.filter(
                (a) =>
                  a.title.toLowerCase().includes(lower) ||
                  a.excerpt.toLowerCase().includes(lower)
              )
            );
          } else {
            setProducts(data.products ?? []);
            setArticles(data.articles ?? []);
            if (data.pageInfo) setPageInfo(data.pageInfo);
          }
          setPerformed(true);
        }
      )
      .catch(() => {
        if (!active) return;
        setError("Network error while searching Shopify catalog.");
        setPerformed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalCount = products.length + articles.length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedQuery(inputValue);
    const params = new URLSearchParams();
    if (inputValue.trim()) {
      params.set("q", inputValue.trim());
    }
    const qs = params.toString();
    router.replace(qs ? `/search?${qs}` : "/search", { scroll: false });
    void runSearch(inputValue);
  };

  return (
    <section className="section-pad">
      <div className="fenzo-container">
        <div className="grid gap-5 max-w-[680px] mb-8" data-reveal="up">
          <h1>Search</h1>
          <form
            onSubmit={handleSubmit}
            role="search"
            className="flex gap-3 flex-wrap"
          >
            <label htmlFor="SearchInput" className="visually-hidden">
              Search
            </label>
            <input
              id="SearchInput"
              type="search"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Search products, vinyl speakers, lamps..."
              className="flex-[1_1_260px] px-5 py-[0.88rem] rounded-full border border-[var(--color-border)] bg-white/[0.08] backdrop-blur-xl text-white placeholder:text-white/55"
            />
            <button
              type="submit"
              disabled={loading}
              className="btn btn--primary"
            >
              {loading ? "Searching..." : "Search"}
            </button>
          </form>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-8 p-4 rounded-[16px] glass-surface text-[0.9rem] text-[#ffd1d1]"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-4 max-lg:grid-cols-2 gap-[clamp(1.1rem,2.2vw,1.75rem)]">
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="grid gap-3 animate-pulse">
                <div className="aspect-[4/5] rounded-[var(--radius-card)] bg-white/10" />
                <div className="h-4 w-2/3 rounded bg-white/10" />
              </div>
            ))}
          </div>
        ) : (
          performed && (
            <>
              <p className="text-[var(--color-ink-muted)] mb-7">
                {totalCount} {totalCount === 1 ? "result" : "results"} for
                &ldquo;{submittedQuery}&rdquo;
              </p>

              {totalCount > 0 ? (
                <>
                  <div className="grid grid-cols-4 max-lg:grid-cols-2 gap-[clamp(1.1rem,2.2vw,1.75rem)]">
                    {products.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        delay={0}
                      />
                    ))}
                    {articles.map((article) => (
                      <Link
                        key={article.id}
                        href={`/blogs/journal/${article.slug}`}
                        className="p-6 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-white/[0.06] grid gap-[0.65rem] content-start"
                      >
                        <span className="eyebrow">Journal</span>
                        <h3>{article.title}</h3>
                        <p className="text-[var(--color-ink-muted)] text-[0.9rem]">
                          {article.excerpt}
                        </p>
                      </Link>
                    ))}
                  </div>

                  {pageInfo.hasNextPage && (
                    <div className="mt-12 flex justify-center">
                      <button
                        type="button"
                        disabled={loadingMore}
                        onClick={() =>
                          void runSearch(submittedQuery, pageInfo.endCursor)
                        }
                        className="btn btn--secondary"
                      >
                        {loadingMore ? "Loading..." : "Load more results"}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-[var(--color-ink-muted)]">
                  No results found for &ldquo;{submittedQuery}&rdquo;. Try
                  another keyword or browse our catalog.
                </p>
              )}
            </>
          )
        )}
      </div>
    </section>
  );
}
