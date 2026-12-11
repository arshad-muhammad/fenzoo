import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchClient } from "@/components/SearchClient";
import { getArticles, getProducts } from "@/lib/commerce";

export const metadata: Metadata = {
  title: "Search",
};

export default async function SearchPage() {
  const products = await getProducts();
  const articles = getArticles();

  return (
    <Suspense fallback={<div className="fenzo-container section-pad">Loading search...</div>}>
      <SearchClient products={products} articles={articles} />
    </Suspense>
  );
}
