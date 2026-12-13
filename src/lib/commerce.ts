import { cacheLife, cacheTag } from "next/cache";
import { mockArticles, mockPages } from "./mock-data";
import {
  fetchShopifyCollections,
  fetchShopifyCollectionWithProducts,
  fetchShopifyProductByHandle,
  fetchShopifyProductsPage,
  getMissingShopifyEnvVars,
  searchShopifyProducts,
  ShopifyApiError,
  ShopifyConfigError,
} from "./shopify";
import type {
  Article,
  CatalogStatus,
  Collection,
  CollectionSortOption,
  PageInfo,
  Product,
  StaticPage,
} from "./types";

const EMPTY_PAGE_INFO: PageInfo = {
  hasNextPage: false,
  hasPreviousPage: false,
  endCursor: null,
  startCursor: null,
};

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

export interface CatalogProductsResult {
  status: CatalogStatus;
  products: Product[];
  pageInfo: PageInfo;
  error?: string;
  missingVars?: string[];
}

export interface CatalogCollectionsResult {
  status: CatalogStatus;
  collections: Collection[];
  error?: string;
  missingVars?: string[];
}

export interface CatalogCollectionDetailResult {
  status: CatalogStatus;
  collection: Collection | null;
  products: Product[];
  pageInfo: PageInfo;
  error?: string;
  missingVars?: string[];
}

export async function getProductsSnapshot(params?: {
  first?: number;
  after?: string | null;
  sort?: CollectionSortOption;
  query?: string;
}): Promise<CatalogProductsResult> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");
  const missing = getMissingShopifyEnvVars();
  if (missing.length > 0) {
    return {
      status: "unconfigured",
      products: [],
      pageInfo: EMPTY_PAGE_INFO,
      missingVars: missing,
      error: `Missing Shopify environment variables: ${missing.join(", ")}`,
    };
  }

  try {
    const page = await fetchShopifyProductsPage({
      first: params?.first ?? 24,
      after: params?.after ?? null,
      sort: params?.sort ?? "manual",
      query: params?.query,
    });
    return {
      status: "ok",
      products: page.products,
      pageInfo: page.pageInfo,
    };
  } catch (err) {
    if (err instanceof ShopifyConfigError) {
      return {
        status: "unconfigured",
        products: [],
        pageInfo: EMPTY_PAGE_INFO,
        missingVars: err.missingVars,
        error: err.message,
      };
    }
    return {
      status: "error",
      products: [],
      pageInfo: EMPTY_PAGE_INFO,
      error:
        err instanceof ShopifyApiError
          ? err.message
          : "Unable to load products from Shopify right now.",
    };
  }
}

export async function getProducts(first = 24): Promise<Product[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");
  const snapshot = await getProductsSnapshot({ first });
  return snapshot.products;
}

export async function getProductByHandle(handle: string): Promise<{
  status: CatalogStatus;
  product: Product | null;
  error?: string;
  missingVars?: string[];
}> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  const missing = getMissingShopifyEnvVars();
  if (missing.length > 0) {
    return {
      status: "unconfigured",
      product: null,
      missingVars: missing,
      error: `Missing Shopify environment variables: ${missing.join(", ")}`,
    };
  }

  try {
    const product = await fetchShopifyProductByHandle(handle);
    return { status: "ok", product };
  } catch (err) {
    if (err instanceof ShopifyConfigError) {
      return {
        status: "unconfigured",
        product: null,
        missingVars: err.missingVars,
        error: err.message,
      };
    }
    return {
      status: "error",
      product: null,
      error:
        err instanceof ShopifyApiError
          ? err.message
          : "Unable to load product details from Shopify.",
    };
  }
}

export async function getCollectionsSnapshot(): Promise<CatalogCollectionsResult> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  const missing = getMissingShopifyEnvVars();
  if (missing.length > 0) {
    return {
      status: "unconfigured",
      collections: [],
      missingVars: missing,
      error: `Missing Shopify environment variables: ${missing.join(", ")}`,
    };
  }

  try {
    const collections = await fetchShopifyCollections(24);
    return { status: "ok", collections };
  } catch (err) {
    if (err instanceof ShopifyConfigError) {
      return {
        status: "unconfigured",
        collections: [],
        missingVars: err.missingVars,
        error: err.message,
      };
    }
    return {
      status: "error",
      collections: [],
      error:
        err instanceof ShopifyApiError
          ? err.message
          : "Unable to load collections from Shopify.",
    };
  }
}

export async function getCollections(): Promise<Collection[]> {
  const snapshot = await getCollectionsSnapshot();
  return snapshot.collections;
}

async function getCachedCollectionFirstPage(
  handle: string,
  sort: CollectionSortOption,
  first: number
): Promise<CatalogCollectionDetailResult> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  const missing = getMissingShopifyEnvVars();
  if (missing.length > 0) {
    return {
      status: "unconfigured",
      collection: null,
      products: [],
      pageInfo: EMPTY_PAGE_INFO,
      missingVars: missing,
      error: `Missing Shopify environment variables: ${missing.join(", ")}`,
    };
  }

  try {
    const result = await fetchShopifyCollectionWithProducts({
      handle,
      first,
      after: null,
      sort,
    });
    if (!result) {
      return {
        status: "ok",
        collection: null,
        products: [],
        pageInfo: EMPTY_PAGE_INFO,
      };
    }
    return {
      status: "ok",
      collection: result.collection,
      products: result.products,
      pageInfo: result.pageInfo,
    };
  } catch (err) {
    if (err instanceof ShopifyConfigError) {
      return {
        status: "unconfigured",
        collection: null,
        products: [],
        pageInfo: EMPTY_PAGE_INFO,
        missingVars: err.missingVars,
        error: err.message,
      };
    }
    return {
      status: "error",
      collection: null,
      products: [],
      pageInfo: EMPTY_PAGE_INFO,
      error:
        err instanceof ShopifyApiError
          ? err.message
          : "Unable to load collection from Shopify.",
    };
  }
}

export async function getCollectionWithProducts(
  handle: string,
  sort: CollectionSortOption = "manual",
  after?: string | null,
  first = 24
): Promise<CatalogCollectionDetailResult> {
  if (!after) {
    return getCachedCollectionFirstPage(handle, sort, first);
  }

  const missing = getMissingShopifyEnvVars();
  if (missing.length > 0) {
    return {
      status: "unconfigured",
      collection: null,
      products: [],
      pageInfo: EMPTY_PAGE_INFO,
      missingVars: missing,
      error: `Missing Shopify environment variables: ${missing.join(", ")}`,
    };
  }

  try {
    const result = await fetchShopifyCollectionWithProducts({
      handle,
      first,
      after,
      sort,
    });
    if (!result) {
      return {
        status: "ok",
        collection: null,
        products: [],
        pageInfo: EMPTY_PAGE_INFO,
      };
    }
    return {
      status: "ok",
      collection: result.collection,
      products: result.products,
      pageInfo: result.pageInfo,
    };
  } catch (err) {
    if (err instanceof ShopifyConfigError) {
      return {
        status: "unconfigured",
        collection: null,
        products: [],
        pageInfo: EMPTY_PAGE_INFO,
        missingVars: err.missingVars,
        error: err.message,
      };
    }
    return {
      status: "error",
      collection: null,
      products: [],
      pageInfo: EMPTY_PAGE_INFO,
      error:
        err instanceof ShopifyApiError
          ? err.message
          : "Unable to load collection from Shopify.",
    };
  }
}

export async function searchCatalog(
  query: string,
  after?: string | null,
  first = 24
): Promise<{
  status: CatalogStatus;
  products: Product[];
  pageInfo: PageInfo;
  articles: Article[];
  error?: string;
  missingVars?: string[];
}> {
  const trimmed = query.trim();
  if (!trimmed) {
    return {
      status: "ok",
      products: [],
      pageInfo: EMPTY_PAGE_INFO,
      articles: [],
    };
  }

  const lower = trimmed.toLowerCase();
  const articles = mockArticles.filter(
    (a) =>
      a.title.toLowerCase().includes(lower) ||
      a.excerpt.toLowerCase().includes(lower)
  );

  const missing = getMissingShopifyEnvVars();
  if (missing.length > 0) {
    return {
      status: "unconfigured",
      products: [],
      pageInfo: EMPTY_PAGE_INFO,
      articles,
      missingVars: missing,
      error: `Missing Shopify environment variables: ${missing.join(", ")}`,
    };
  }

  try {
    const res = await searchShopifyProducts({ query: trimmed, first, after });
    return {
      status: "ok",
      products: res.products,
      pageInfo: res.pageInfo,
      articles,
    };
  } catch (err) {
    return {
      status: "error",
      products: [],
      pageInfo: EMPTY_PAGE_INFO,
      articles,
      error:
        err instanceof ShopifyApiError
          ? err.message
          : "Unable to search Shopify catalog right now.",
    };
  }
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

export async function getArticleBySlugLive(
  slug: string
): Promise<Article | null> {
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

export async function getPageBySlugLive(
  slug: string
): Promise<StaticPage | null> {
  "use cache";
  cacheLife("minutes");
  const expressData = await fetchFromExpress<{ page: StaticPage }>(
    `/pages/${encodeURIComponent(slug)}`
  );
  if (expressData?.page) return expressData.page;
  return getPageBySlug(slug);
}
