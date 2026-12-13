"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { sortProducts } from "@/lib/catalog-utils";
import type {
  CatalogStatus,
  Collection,
  CollectionSortOption,
  PageInfo,
  Product,
} from "@/lib/types";

interface CollectionGridClientProps {
  collection: Collection;
  initialProducts: Product[];
  initialPageInfo: PageInfo;
  status?: CatalogStatus;
  errorMessage?: string;
}

const sortOptions: Array<{ value: CollectionSortOption; label: string }> = [
  { value: "manual", label: "Featured" },
  { value: "best-selling", label: "Best selling" },
  { value: "title-ascending", label: "Alphabetically, A-Z" },
  { value: "title-descending", label: "Alphabetically, Z-A" },
  { value: "price-ascending", label: "Price, low to high" },
  { value: "price-descending", label: "Price, high to low" },
  { value: "created-descending", label: "Date, new to old" },
];

export function CollectionGridClient({
  collection,
  initialProducts,
  initialPageInfo,
  status = "ok",
  errorMessage,
}: CollectionGridClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentSort =
    (searchParams.get("sort_by") as CollectionSortOption) || "manual";

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [pageInfo, setPageInfo] = useState<PageInfo>(initialPageInfo);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadingSort, setLoadingSort] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(
    errorMessage || null
  );

  const visibleProducts = useMemo(() => {
    const filtered = inStockOnly
      ? products.filter((p) => p.available)
      : products;
    return sortProducts(filtered, currentSort);
  }, [products, inStockOnly, currentSort]);

  const handleSortChange = async (nextSort: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (nextSort === "manual") {
      params.delete("sort_by");
    } else {
      params.set("sort_by", nextSort);
    }
    const qs = params.toString();
    router.replace(
      qs
        ? `/collections/${collection.handle}?${qs}`
        : `/collections/${collection.handle}`,
      { scroll: false }
    );

    setLoadingSort(true);
    setFetchError(null);
    try {
      const res = await fetch(
        `/api/collections/${encodeURIComponent(collection.handle)}?sort_by=${encodeURIComponent(nextSort)}`,
        { cache: "no-store" }
      );
      const data = (await res.json()) as {
        ok?: boolean;
        products?: Product[];
        pageInfo?: PageInfo;
        error?: string;
      };
      if (res.ok && data.ok && data.products) {
        setProducts(data.products);
        if (data.pageInfo) setPageInfo(data.pageInfo);
      } else if (data.error) {
        setFetchError(data.error);
      }
    } catch {
      setFetchError("Unable to sort products right now.");
    } finally {
      setLoadingSort(false);
    }
  };

  const handleLoadMore = async () => {
    if (!pageInfo.hasNextPage || !pageInfo.endCursor || loadingMore) return;
    setLoadingMore(true);
    setFetchError(null);
    try {
      const res = await fetch(
        `/api/collections/${encodeURIComponent(collection.handle)}?sort_by=${encodeURIComponent(currentSort)}&after=${encodeURIComponent(pageInfo.endCursor)}`,
        { cache: "no-store" }
      );
      const data = (await res.json()) as {
        ok?: boolean;
        products?: Product[];
        pageInfo?: PageInfo;
        error?: string;
      };
      if (res.ok && data.ok && data.products) {
        setProducts((prev) => {
          const seen = new Set(prev.map((p) => p.id));
          const merged = [...prev];
          for (const item of data.products!) {
            if (!seen.has(item.id)) merged.push(item);
          }
          return merged;
        });
        if (data.pageInfo) setPageInfo(data.pageInfo);
      } else if (data.error) {
        setFetchError(data.error);
      }
    } catch {
      setFetchError("Unable to load more products right now.");
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <section className="section-pad">
      <div className="fenzo-container">
        <header
          className="flex flex-wrap justify-between items-end gap-6 pb-8 mb-10 border-b border-[var(--color-border)]"
          data-reveal="up"
        >
          <div className="grid gap-3 max-w-[52ch]">
            <h1>{collection.title}</h1>
            {collection.description && (
              <p className="text-[var(--color-ink-muted)]">
                {collection.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[0.88rem] text-[var(--color-ink-muted)] mr-1">
              {visibleProducts.length}{" "}
              {visibleProducts.length === 1 ? "item" : "items"}
            </span>

            <button
              type="button"
              onClick={() => setInStockOnly((prev) => !prev)}
              className={`glass-pill px-4 py-2 text-[0.82rem] font-medium ${
                inStockOnly ? "is-active" : ""
              }`}
              aria-pressed={inStockOnly}
            >
              In stock only
            </button>

            <label htmlFor="SortBy" className="visually-hidden">
              Sort by
            </label>
            <select
              id="SortBy"
              value={currentSort}
              onChange={(e) => void handleSortChange(e.target.value)}
              className="px-4 py-[0.55rem] rounded-full border border-white/24 bg-white/[0.08] backdrop-blur-xl text-[0.86rem] text-white"
            >
              {sortOptions.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  className="bg-[#3a060d] text-white"
                >
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </header>

        {(status !== "ok" || fetchError) && (
          <div
            role="alert"
            className="mb-8 p-5 rounded-[var(--radius-card)] glass-surface text-[0.94rem] text-[#ffd1d1]"
          >
            {fetchError ||
              "Unable to connect to Shopify right now. Check your store configuration."}
          </div>
        )}

        {loadingSort ? (
          <div className="grid grid-cols-4 max-lg:grid-cols-2 gap-[clamp(1.1rem,2.2vw,1.75rem)]">
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="grid gap-3 animate-pulse">
                <div className="aspect-[4/5] rounded-[var(--radius-card)] bg-white/10" />
                <div className="h-4 w-2/3 rounded bg-white/10" />
              </div>
            ))}
          </div>
        ) : visibleProducts.length > 0 ? (
          <>
            <div className="grid grid-cols-4 max-lg:grid-cols-2 gap-[clamp(1.1rem,2.2vw,1.75rem)]">
              {visibleProducts.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  delay={(idx % 4) * 75}
                />
              ))}
            </div>

            {pageInfo.hasNextPage && (
              <div className="mt-12 flex justify-center">
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={() => void handleLoadMore()}
                  className="btn btn--secondary"
                >
                  {loadingMore ? "Loading..." : "Load more products"}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="py-12 grid gap-2 text-[var(--color-ink-muted)]">
            <p>
              {inStockOnly
                ? "No in-stock products match this filter."
                : "No products found in this collection."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
