import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CollectionGridClient } from "@/components/CollectionGridClient";
import { getCollections, getCollectionWithProducts } from "@/lib/commerce";

export async function generateStaticParams() {
  const collections = await getCollections();
  return collections.map((c) => ({ handle: c.handle }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const data = await getCollectionWithProducts(handle);
  if (!data) return { title: "Collection Not Found" };
  return {
    title: data.collection.title,
    description: data.collection.description,
  };
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const data = await getCollectionWithProducts(handle);
  if (!data) notFound();

  return (
    <Suspense fallback={<div className="fenzo-container section-pad">Loading collection...</div>}>
      <CollectionGridClient collection={data.collection} products={data.products} />
    </Suspense>
  );
}
