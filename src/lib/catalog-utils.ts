import { mockProducts } from "./mock-data";
import type { CollectionSortOption, Product } from "./types";

export function sortProducts(
  products: Product[],
  sort: CollectionSortOption
): Product[] {
  const list = [...products];
  switch (sort) {
    case "price-ascending":
      return list.sort((a, b) => a.price - b.price);
    case "price-descending":
      return list.sort((a, b) => b.price - a.price);
    case "title-ascending":
      return list.sort((a, b) => a.title.localeCompare(b.title));
    case "title-descending":
      return list.sort((a, b) => b.title.localeCompare(a.title));
    case "created-descending":
      return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case "best-selling":
      return list.sort(
        (a, b) => (a.bestsellerRank ?? 99) - (b.bestsellerRank ?? 99)
      );
    default:
      return list;
  }
}

export function findVariantById(
  variantId: string
): { product: Product; variantId: string } | null {
  for (const product of mockProducts) {
    const variant = product.variants.find((v) => v.id === variantId);
    if (variant) {
      return { product, variantId: variant.id };
    }
  }
  return null;
}
