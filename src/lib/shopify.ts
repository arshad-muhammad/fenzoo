import type { CartState, Collection, Product } from "./types";

const domain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
const storefrontToken = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
const apiVersion = process.env.SHOPIFY_API_VERSION || "2025-01";

export function isShopifyConfigured(): boolean {
  return Boolean(domain && storefrontToken);
}

async function shopifyFetch<T>(
  query: string,
  variables?: Record<string, unknown>
): Promise<T | null> {
  if (!domain || !storefrontToken) return null;

  const endpoint = `https://${domain}/api/${apiVersion}/graphql.json`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": storefrontToken,
    },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(`Shopify Storefront API error: ${res.status} ${res.statusText}`);
  }

  const json = (await res.json()) as { data?: T; errors?: Array<{ message: string }> };
  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join("; "));
  }
  return json.data ?? null;
}

interface ShopifyMoneyV2 {
  amount: string;
  currencyCode: string;
}

interface ShopifyProductNode {
  id: string;
  handle: string;
  title: string;
  vendor: string;
  description: string;
  availableForSale: boolean;
  createdAt: string;
  images: {
    edges: Array<{ node: { url: string; altText: string | null; width?: number; height?: number } }>;
  };
  options: Array<{ name: string; values: string[] }>;
  variants: {
    edges: Array<{
      node: {
        id: string;
        title: string;
        availableForSale: boolean;
        price: ShopifyMoneyV2;
        compareAtPrice: ShopifyMoneyV2 | null;
        selectedOptions: Array<{ name: string; value: string }>;
      };
    }>;
  };
}

function toCents(money?: ShopifyMoneyV2 | null): number | null {
  if (!money) return null;
  return Math.round(parseFloat(money.amount) * 100);
}

function mapShopifyProduct(node: ShopifyProductNode, collectionHandles: string[] = ["all"]): Product {
  const media = node.images.edges.map((e) => ({
    url: e.node.url,
    altText: e.node.altText || node.title,
    width: e.node.width,
    height: e.node.height,
  }));
  const variants = node.variants.edges.map((e) => ({
    id: e.node.id,
    title: e.node.title,
    available: e.node.availableForSale,
    price: toCents(e.node.price) ?? 0,
    compareAtPrice: toCents(e.node.compareAtPrice),
    options: e.node.selectedOptions.map((o) => o.value),
  }));
  const first = variants[0];

  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    vendor: node.vendor,
    description: node.description,
    available: node.availableForSale,
    price: first?.price ?? 0,
    compareAtPrice: first?.compareAtPrice ?? null,
    featuredMedia: media[0] ?? null,
    media,
    options: node.options,
    hasOnlyDefaultVariant:
      node.options.length === 1 &&
      node.options[0].values.length === 1 &&
      node.options[0].values[0] === "Default Title",
    variants,
    collections: collectionHandles,
    createdAt: node.createdAt,
  };
}

const PRODUCT_FRAGMENT = `
  fragment ProductFields on Product {
    id
    handle
    title
    vendor
    description
    availableForSale
    createdAt
    images(first: 6) {
      edges {
        node {
          url
          altText
          width
          height
        }
      }
    }
    options {
      name
      values
    }
    variants(first: 30) {
      edges {
        node {
          id
          title
          availableForSale
          price { amount currencyCode }
          compareAtPrice { amount currencyCode }
          selectedOptions { name value }
        }
      }
    }
  }
`;

export async function fetchShopifyProducts(first = 24): Promise<Product[] | null> {
  if (!isShopifyConfigured()) return null;
  const query = `
    ${PRODUCT_FRAGMENT}
    query Products($first: Int!) {
      products(first: $first) {
        edges { node { ...ProductFields } }
      }
    }
  `;
  const data = await shopifyFetch<{ products: { edges: Array<{ node: ShopifyProductNode }> } }>(
    query,
    { first }
  );
  return data ? data.products.edges.map((e) => mapShopifyProduct(e.node)) : null;
}

export async function fetchShopifyProductByHandle(handle: string): Promise<Product | null> {
  if (!isShopifyConfigured()) return null;
  const query = `
    ${PRODUCT_FRAGMENT}
    query ProductByHandle($handle: String!) {
      product(handle: $handle) {
        ...ProductFields
      }
    }
  `;
  const data = await shopifyFetch<{ product: ShopifyProductNode | null }>(query, { handle });
  return data?.product ? mapShopifyProduct(data.product) : null;
}

export async function fetchShopifyCollections(first = 12): Promise<Collection[] | null> {
  if (!isShopifyConfigured()) return null;
  const query = `
    query Collections($first: Int!) {
      collections(first: $first) {
        edges {
          node {
            id
            handle
            title
            description
            image { url altText width height }
            products(first: 20) {
              edges { node { handle } }
            }
          }
        }
      }
    }
  `;
  const data = await shopifyFetch<{
    collections: {
      edges: Array<{
        node: {
          id: string;
          handle: string;
          title: string;
          description: string;
          image: { url: string; altText: string | null; width?: number; height?: number } | null;
          products: { edges: Array<{ node: { handle: string } }> };
        };
      }>;
    };
  }>(query, { first });

  if (!data) return null;
  return data.collections.edges.map(({ node }) => ({
    id: node.id,
    handle: node.handle,
    title: node.title,
    description: node.description,
    featuredImage: node.image
      ? {
          url: node.image.url,
          altText: node.image.altText || node.title,
          width: node.image.width,
          height: node.image.height,
        }
      : null,
    productHandles: node.products.edges.map((p) => p.node.handle),
  }));
}

interface ShopifyCartResponse {
  id: string;
  checkoutUrl: string;
  note: string | null;
  totalQuantity: number;
  cost: { totalAmount: ShopifyMoneyV2 };
  lines: {
    edges: Array<{
      node: {
        id: string;
        quantity: number;
        merchandise: {
          id: string;
          title: string;
          price: ShopifyMoneyV2;
          product: {
            id: string;
            handle: string;
            title: string;
            featuredImage: { url: string } | null;
          };
        };
      };
    }>;
  };
}

export function mapShopifyCart(cart: ShopifyCartResponse): CartState {
  return {
    id: cart.id,
    checkoutUrl: cart.checkoutUrl,
    note: cart.note || "",
    itemCount: cart.totalQuantity,
    totalPrice: toCents(cart.cost.totalAmount) ?? 0,
    items: cart.lines.edges.map(({ node }) => ({
      key: node.id,
      lineId: node.id,
      variantId: node.merchandise.id,
      productId: node.merchandise.product.id,
      handle: node.merchandise.product.handle,
      title: node.merchandise.product.title,
      variantTitle: node.merchandise.title === "Default Title" ? "" : node.merchandise.title,
      price: toCents(node.merchandise.price) ?? 0,
      quantity: node.quantity,
      image: node.merchandise.product.featuredImage?.url ?? null,
      url: `/products/${node.merchandise.product.handle}`,
    })),
  };
}
