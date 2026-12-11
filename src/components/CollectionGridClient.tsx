"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { ProductCard } from "@/components/ProductCard";
import { sortProducts } from "@/lib/catalog-utils";
import type { Collection, CollectionSortOption, Product } from "@/lib/types";

interface CollectionGridClientProps {
  collection: Collection;
  products: Product[];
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
  products,
}: CollectionGridClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentSort = (searchParams.get("sort_by") as CollectionSortOption) || "manual";

  const sorted = useMemo(
    () => sortProducts(products, currentSort),
    [products, currentSort]
  );

  const handleSortChange = (nextSort: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (nextSort === "manual") {
      params.delete("sort_by");
    } else {
      params.set("sort_by", nextSort);
    }
    const qs = params.toString();
    router.replace(qs ? `/collections/${collection.handle}?${qs}` : `/collections/${collection.handle}`, {
      scroll: false,
    });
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
              <p className="text-[var(--color-ink-muted)]">{collection.description}</p>
            )}
          </div>

          <div className="flex items-center gap-4">
            <span className="text-[0.88rem] text-[var(--color-ink-muted)]">
              {sorted.length} pieces
            </span>
            <label htmlFor="SortBy" className="visually-hidden">
              Sort by
            </label>
            <select
              id="SortBy"
              value={currentSort}
              onChange={(e) => handleSortChange(e.target.value)}
              className="px-4 py-[0.6rem] rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[0.88rem]"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </header>

        {sorted.length > 0 ? (
          <div className="grid grid-cols-4 max-lg:grid-cols-2 gap-[clamp(1.1rem,2.2vw,1.75rem)]">
            {sorted.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                delay={(idx % 4) * 75}
              />
            ))}
          </div>
        ) : (
          <p className="py-12 text-[var(--color-ink-muted)]">
            No products found in this collection.
          </p>
        )}
      </div>
    </section>
  );
}
