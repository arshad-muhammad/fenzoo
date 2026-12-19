import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchClient } from "@/components/SearchClient";
import { getArticles } from "@/lib/commerce";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Search",
  description: "Search FENZOO vinyl speakers, projection lamps, and journal guides.",
  path: "/search",
  noIndex: true,
});

export default function SearchPage() {
  const articles = getArticles();

  return (
    <Suspense
      fallback={
        <div className="fenzo-container section-pad">Loading search...</div>
      }
    >
      <SearchClient initialArticles={articles} />
    </Suspense>
  );
}
