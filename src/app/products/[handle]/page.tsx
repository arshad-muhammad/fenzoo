import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { ProductDetailsClient } from "@/components/ProductDetailsClient";
import { FeaturedCollection } from "@/components/sections/FeaturedCollection";
import { getProductByHandle, getProducts } from "@/lib/commerce";
import { summarizeDescription } from "@/lib/format-description";
import {
  buildBreadcrumbSchema,
  buildPageMetadata,
  buildProductSchema,
} from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const { product } = await getProductByHandle(handle);
  if (!product) {
    return buildPageMetadata({
      title: "Product",
      description: "Explore FENZOO products.",
      path: `/products/${handle}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: product.title,
    description:
      summarizeDescription(product.description, 160) || product.title,
    path: `/products/${product.handle}`,
    image: product.featuredMedia?.url ?? null,
  });
}

async function ProductPageContent({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const [{ status, product, error }, allProducts] = await Promise.all([
    getProductByHandle(handle),
    getProducts(8),
  ]);

  if (status !== "ok") {
    return (
      <section className="section-pad">
        <div className="fenzo-container max-w-[680px] glass-surface p-8 rounded-[var(--radius-card)] grid gap-4">
          <h1>Unable to load product</h1>
          <p className="text-[var(--color-ink-muted)]">
            {error ||
              "Shopify Storefront API is not configured or unreachable."}
          </p>
          <div>
            <Link href="/collections/all" className="btn btn--secondary">
              Browse catalog
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (!product) notFound();

  const related = allProducts
    .filter((p) => p.handle !== product.handle)
    .slice(0, 4);

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Catalog", path: "/collections/all" },
    { name: product.title, path: `/products/${product.handle}` },
  ]);

  return (
    <>
      <JsonLd data={buildProductSchema(product)} />
      <JsonLd data={breadcrumbSchema} />
      <ProductDetailsClient product={product} />
      {related.length > 0 && (
        <FeaturedCollection
          products={related}
          eyebrow="More"
          heading="You may also like"
          subheading="Other products from our catalog."
          productsToShow={4}
        />
      )}
    </>
  );
}

export default function ProductPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="fenzo-container section-pad animate-pulse">
          <div className="grid grid-cols-2 max-md:grid-cols-1 gap-10">
            <div className="aspect-square rounded-[24px] bg-white/10" />
            <div className="grid gap-4 content-start">
              <div className="h-10 w-3/4 rounded bg-white/10" />
              <div className="h-6 w-1/4 rounded bg-white/10" />
              <div className="h-12 w-full rounded-full bg-white/10" />
            </div>
          </div>
        </div>
      }
    >
      <ProductPageContent params={params} />
    </Suspense>
  );
}
