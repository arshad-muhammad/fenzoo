import { cacheLife, cacheTag } from "next/cache";
import { sortProducts } from "./catalog-utils";
import { mockArticles, mockCollections, mockPages, mockProducts } from "./mock-data";
import {
  fetchShopifyCollections,
  fetchShopifyProductByHandle,
  fetchShopifyProducts,
  isShopifyConfigured,
} from "./shopify";
import type {
  Article,
  Collection,
  CollectionSortOption,
  Product,
  StaticPage,
} from "./types";

const backendUrl =
  process.env.BACKEND_API_URL ||
  `http://127.0.0.1:${process.env.PORT || 3000}/api`;

async function fetchFromExpress<T>(path: string): Promise<T | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1200);
    const res = await fetch(`${backendUrl}${path}`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");
  const expressData = await fetchFromExpress<{ products: Product[] }>("/products");
  if (expressData?.products?.length) {
    return expressData.products;
  }

  if (isShopifyConfigured()) {
    try {
      const live = await fetchShopifyProducts();
      if (live && live.length > 0) return live;
    } catch {
      // Fall back cleanly to local holiday catalog
    }
  }
  return mockProducts;
}

export async function getProductByHandle(handle: string): Promise<Product | null> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");
  const expressData = await fetchFromExpress<{ product: Product }>(
    `/products/${encodeURIComponent(handle)}`
  );
  if (expressData?.product) {
    return expressData.product;
  }

  if (isShopifyConfigured()) {
    try {
      const live = await fetchShopifyProductByHandle(handle);
      if (live) return live;
    } catch {
      // Fall back cleanly to local holiday catalog
    }
  }
  return mockProducts.find((p) => p.handle === handle) ?? null;
}

export async function getCollections(): Promise<Collection[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");
  const expressData = await fetchFromExpress<{ collections: Collection[] }>(
    "/collections"
  );
  if (expressData?.collections?.length) {
    return expressData.collections;
  }

  if (isShopifyConfigured()) {
    try {
      const live = await fetchShopifyCollections();
      if (live && live.length > 0) return live;
    } catch {
      // Fall back cleanly
    }
  }
  return mockCollections;
}

export async function getCollectionWithProducts(
  handle: string,
  sort: CollectionSortOption = "manual"
): Promise<{ collection: Collection; products: Product[] } | null> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");
  const expressData = await fetchFromExpress<{
    collection: Collection;
    products: Product[];
  }>(`/collections/${encodeURIComponent(handle)}`);
  if (expressData?.collection) {
    return {
      collection: expressData.collection,
      products: sortProducts(expressData.products, sort),
    };
  }

  const [collections, allProducts] = await Promise.all([
    getCollections(),
    getProducts(),
  ]);

  let collection = collections.find((c) => c.handle === handle);
  if (!collection && handle === "all") {
    collection = {
      id: "col_all",
      handle: "all",
      title: "Holiday Collection",
      description:
        "Every piece from the winter atelier—wrapped in ivory ribbon and dispatched within 24 hours.",
      featuredImage: allProducts[0]?.featuredMedia ?? null,
      productHandles: allProducts.map((p) => p.handle),
    };
  }
  if (!collection) return null;

  let products =
    collection.handle === "all"
      ? [...allProducts]
      : allProducts.filter(
          (p) =>
            collection.productHandles.includes(p.handle) ||
            p.collections.includes(collection.handle)
        );

  products = sortProducts(products, sort);
  return { collection, products };
}

export async function searchCatalog(query: string): Promise<{
  products: Product[];
  articles: Article[];
}> {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return { products: [], articles: [] };
  }

  const expressData = await fetchFromExpress<{
    products: Product[];
    articles: Article[];
  }>(`/search?q=${encodeURIComponent(trimmed)}`);
  if (expressData) {
    return expressData;
  }

  const allProducts = await getProducts();
  const products = allProducts.filter(
    (p) =>
      p.title.toLowerCase().includes(trimmed) ||
      p.vendor.toLowerCase().includes(trimmed) ||
      p.description.toLowerCase().includes(trimmed) ||
      p.collections.some((c) => c.toLowerCase().includes(trimmed))
  );
  const articles = mockArticles.filter(
    (a) =>
      a.title.toLowerCase().includes(trimmed) ||
      a.excerpt.toLowerCase().includes(trimmed)
  );
  return { products, articles };
}

export function getArticles(): Article[] {
  return mockArticles;
}

export async function getArticlesLive(): Promise<Article[]> {
  "use cache";
  cacheLife("minutes");
  const expressData = await fetchFromExpress<{ articles: Article[] }>("/articles");
  return expressData?.articles?.length ? expressData.articles : mockArticles;
}

export function getArticleBySlug(slug: string): Article | null {
  return mockArticles.find((a) => a.slug === slug) ?? null;
}

export async function getArticleBySlugLive(slug: string): Promise<Article | null> {
  "use cache";
  cacheLife("minutes");
  const expressData = await fetchFromExpress<{ article: Article }>(
    `/articles/${encodeURIComponent(slug)}`
  );
  if (expressData?.article) return expressData.article;
  return getArticleBySlug(slug);
}

export function getPageBySlug(slug: string): StaticPage | null {
  return mockPages[slug] ?? null;
}

export async function getPageBySlugLive(slug: string): Promise<StaticPage | null> {
  "use cache";
  cacheLife("minutes");
  const expressData = await fetchFromExpress<{ page: StaticPage }>(
    `/pages/${encodeURIComponent(slug)}`
  );
  if (expressData?.page) return expressData.page;
  return getPageBySlug(slug);
}
