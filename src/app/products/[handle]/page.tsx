import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailsClient } from "@/components/ProductDetailsClient";
import { FeaturedCollection } from "@/components/sections/FeaturedCollection";
import { getProductByHandle, getProducts } from "@/lib/commerce";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ handle: p.handle }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const product = await getProductByHandle(handle);
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.title,
    description: product.description,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const [product, allProducts] = await Promise.all([
    getProductByHandle(handle),
    getProducts(),
  ]);

  if (!product) notFound();

  const related = allProducts.filter((p) => p.handle !== product.handle).slice(0, 4);

  return (
    <>
      <ProductDetailsClient product={product} />
      <FeaturedCollection
        products={related}
        eyebrow="Pair With"
        heading="More from the edit"
        subheading="Curated companions ready to ship together."
        productsToShow={4}
      />
    </>
  );
}
