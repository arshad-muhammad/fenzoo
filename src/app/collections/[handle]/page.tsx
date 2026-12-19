import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CollectionGridClient } from "@/components/CollectionGridClient";
import { JsonLd } from "@/components/JsonLd";
import { getCollectionWithProducts } from "@/lib/commerce";
import { summarizeDescription } from "@/lib/format-description";
import {
  buildBreadcrumbSchema,
  buildCollectionSchema,
  buildPageMetadata,
} from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const result = await getCollectionWithProducts(handle);
  if (!result.collection) {
    return buildPageMetadata({
      title: handle === "all" ? "All Products" : "Collection",
      description: "Browse FENZOO collections and products.",
      path: `/collections/${handle}`,
    });
  }

  return buildPageMetadata({
    title: result.collection.title,
    description:
      summarizeDescription(result.collection.description, 160) ||
      `Browse ${result.collection.title} at FENZOO.`,
    path: `/collections/${result.collection.handle}`,
    image: result.collection.featuredImage?.url ?? null,
  });
}

async function CollectionContent({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const result = await getCollectionWithProducts(handle);

  if (result.status === "ok" && !result.collection) {
    notFound();
  }

  const fallbackCollection = result.collection ?? {
    id: `col_${handle}`,
    handle,
    title: handle === "all" ? "All Products" : handle,
    description: "",
    featuredImage: null,
    productHandles: [],
  };

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Collections", path: "/collections" },
    {
      name: fallbackCollection.title,
      path: `/collections/${fallbackCollection.handle}`,
    },
  ]);

  return (
    <>
      <JsonLd data={buildCollectionSchema(fallbackCollection, result.products)} />
      <JsonLd data={breadcrumbSchema} />
      <CollectionGridClient
        collection={fallbackCollection}
        initialProducts={result.products}
        initialPageInfo={result.pageInfo}
        status={result.status}
        errorMessage={result.error}
      />
    </>
  );
}

export default function CollectionPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="fenzo-container section-pad">
          <div className="grid grid-cols-4 max-lg:grid-cols-2 gap-6 animate-pulse">
            {[0, 1, 2, 3].map((n) => (
              <div
                key={n}
                className="aspect-[4/5] rounded-[var(--radius-card)] bg-white/10"
              />
            ))}
          </div>
        </div>
      }
    >
      <CollectionContent params={params} />
    </Suspense>
  );
}
