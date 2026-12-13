import type {
  CartState,
  Collection,
  CollectionSortOption,
  PageInfo,
  PaginatedProducts,
  Product,
} from "./types";

export class ShopifyConfigError extends Error {
  public readonly missingVars: string[];

  constructor(missingVars: string[]) {
    super(
      `Shopify Storefront API is not configured. Missing: ${missingVars.join(", ")}`
    );
    this.name = "ShopifyConfigError";
    this.missingVars = missingVars;
  }
}

export class ShopifyApiError extends Error {
  public readonly status: number;

  constructor(message: string, status = 502) {
    super(message);
    this.name = "ShopifyApiError";
    this.status = status;
  }
}

interface ShopifyEnvConfig {
  domain: string;
  accessToken: string;
  privateToken: string;
  apiVersion: string;
}

function normalizeStoreDomain(raw: string | undefined): string {
  if (!raw) return "";
  return raw
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");
}

function readShopifyEnv(): ShopifyEnvConfig {
  if (typeof window !== "undefined") {
    throw new ShopifyApiError(
      "Shopify API requests must only execute on the server.",
      500
    );
  }

  return {
    domain: normalizeStoreDomain(
      process.env.SHOPIFY_STORE_DOMAIN ||
        process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN
    ),
    accessToken: (process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN || "").trim(),
    privateToken: (process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN || "").trim(),
    apiVersion: (process.env.SHOPIFY_API_VERSION || "2026-10").trim(),
  };
}

export function getMissingShopifyEnvVars(): string[] {
  const env = readShopifyEnv();
  const missing: string[] = [];
  if (!env.domain) missing.push("SHOPIFY_STORE_DOMAIN");
  if (!env.privateToken && !env.accessToken) {
    missing.push("SHOPIFY_STOREFRONT_ACCESS_TOKEN");
  }
  return missing;
}

export function isShopifyConfigured(): boolean {
  return getMissingShopifyEnvVars().length === 0;
}

interface ShopifyRequestOptions {
  revalidate?: number | false;
  tags?: string[];
  noStore?: boolean;
  usePrivateToken?: boolean;
}

async function shopifyGraphQL<T>(
  query: string,
  variables?: Record<string, unknown>,
  options: ShopifyRequestOptions = {}
): Promise<T> {
  const env = readShopifyEnv();
  const missing = getMissingShopifyEnvVars();
  if (missing.length > 0) {
    throw new ShopifyConfigError(missing);
  }

  const endpoint = `https://${env.domain}/api/${env.apiVersion}/graphql.json`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  // Prefer private token on server-side requests when configured; otherwise use public storefront token.
  const preferPrivate = options.usePrivateToken ?? Boolean(env.privateToken);
  if (preferPrivate && env.privateToken) {
    headers["Shopify-Storefront-Private-Token"] = env.privateToken;
  } else if (env.accessToken) {
    headers["X-Shopify-Storefront-Access-Token"] = env.accessToken;
  } else {
    headers["Shopify-Storefront-Private-Token"] = env.privateToken;
  }

  const fetchOptions: RequestInit & {
    next?: { revalidate?: number | false; tags?: string[] };
  } = {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
  };

  if (options.noStore) {
    fetchOptions.cache = "no-store";
  } else {
    fetchOptions.next = {
      revalidate: options.revalidate ?? 60,
      ...(options.tags ? { tags: options.tags } : {}),
    };
  }

  let res: Response;
  try {
    res = await fetch(endpoint, fetchOptions);
  } catch (err) {
    throw new ShopifyApiError(
      err instanceof Error
        ? `Unable to reach Shopify Storefront API: ${err.message}`
        : "Unable to reach Shopify Storefront API.",
      502
    );
  }

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      throw new ShopifyApiError(
        "Shopify authentication failed. Check Storefront API tokens and scopes.",
        res.status
      );
    }
    if (res.status === 404) {
      throw new ShopifyApiError(
        "Shopify Storefront endpoint not found. Check SHOPIFY_STORE_DOMAIN and SHOPIFY_API_VERSION.",
        404
      );
    }
    throw new ShopifyApiError(
      `Shopify Storefront API returned HTTP ${res.status}.`,
      res.status
    );
  }

  const json = (await res.json()) as {
    data?: T;
    errors?: Array<{ message: string }>;
  };

  if (json.errors?.length) {
    throw new ShopifyApiError(
      json.errors.map((e) => e.message).join("; "),
      502
    );
  }

  if (!json.data) {
    throw new ShopifyApiError("Shopify Storefront API returned empty data.", 502);
  }

  return json.data;
}

interface ShopifyMoneyV2 {
  amount: string;
  currencyCode: string;
}

interface ShopifyImageNode {
  url: string;
  altText: string | null;
  width?: number;
  height?: number;
}

interface ShopifyProductNode {
  id: string;
  handle: string;
  title: string;
  vendor: string;
  description: string;
  descriptionHtml?: string;
  productType?: string;
  tags?: string[];
  availableForSale: boolean;
  createdAt: string;
  images: {
    edges: Array<{ node: ShopifyImageNode }>;
  };
  options: Array<{
    id?: string;
    name: string;
    optionValues?: Array<{ id?: string; name: string }>;
    values?: string[];
  }>;
  variants: {
    edges: Array<{
      node: {
        id: string;
        title: string;
        availableForSale: boolean;
        price: ShopifyMoneyV2;
        compareAtPrice: ShopifyMoneyV2 | null;
        selectedOptions: Array<{ name: string; value: string }>;
        image?: ShopifyImageNode | null;
      };
    }>;
  };
  collections?: {
    edges: Array<{ node: { handle: string } }>;
  };
}

interface ShopifyPageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  endCursor: string | null;
  startCursor: string | null;
}

interface ShopifyUserError {
  field?: string[] | null;
  message: string;
  code?: string;
}

interface ShopifyCartNode {
  id: string;
  checkoutUrl: string;
  note: string | null;
  totalQuantity: number;
  cost: {
    subtotalAmount?: ShopifyMoneyV2;
    totalAmount: ShopifyMoneyV2;
  };
  lines: {
    edges: Array<{
      node: {
        id: string;
        quantity: number;
        cost?: {
          amountPerQuantity?: ShopifyMoneyV2;
          totalAmount?: ShopifyMoneyV2;
        };
        merchandise: {
          id: string;
          title: string;
          availableForSale?: boolean;
          price: ShopifyMoneyV2;
          image?: ShopifyImageNode | null;
          product: {
            id: string;
            handle: string;
            title: string;
            featuredImage: { url: string; altText?: string | null } | null;
          };
        };
      };
    }>;
  };
}

function toMinorUnits(money?: ShopifyMoneyV2 | null): number | null {
  if (!money) return null;
  const parsed = Number.parseFloat(money.amount);
  if (!Number.isFinite(parsed)) return null;
  return Math.round(parsed * 100);
}

function mapPageInfo(info?: ShopifyPageInfo | null): PageInfo {
  return {
    hasNextPage: Boolean(info?.hasNextPage),
    hasPreviousPage: Boolean(info?.hasPreviousPage),
    endCursor: info?.endCursor ?? null,
    startCursor: info?.startCursor ?? null,
  };
}

function mapShopifyProduct(node: ShopifyProductNode): Product {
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
    price: toMinorUnits(e.node.price) ?? 0,
    compareAtPrice: toMinorUnits(e.node.compareAtPrice),
    currencyCode: e.node.price.currencyCode,
    options: e.node.selectedOptions.map((o) => o.value),
    image: e.node.image
      ? {
          url: e.node.image.url,
          altText: e.node.image.altText || node.title,
          width: e.node.image.width,
          height: e.node.image.height,
        }
      : null,
  }));

  const options = node.options.map((opt) => ({
    name: opt.name,
    values: opt.optionValues
      ? opt.optionValues.map((v) => v.name)
      : opt.values ?? [],
  }));

  const firstAvailableOrFirst =
    variants.find((v) => v.available) ?? variants[0];

  const collectionHandles =
    node.collections?.edges.map((e) => e.node.handle) ?? [];

  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    vendor: node.vendor,
    description: node.description,
    descriptionHtml: node.descriptionHtml,
    productType: node.productType,
    tags: node.tags,
    available: node.availableForSale && variants.some((v) => v.available),
    price: firstAvailableOrFirst?.price ?? 0,
    compareAtPrice: firstAvailableOrFirst?.compareAtPrice ?? null,
    currencyCode: firstAvailableOrFirst?.currencyCode ?? "USD",
    featuredMedia: media[0] ?? null,
    media,
    options,
    hasOnlyDefaultVariant:
      options.length === 0 ||
      (options.length === 1 &&
        options[0].values.length === 1 &&
        options[0].values[0] === "Default Title"),
    variants,
    collections: ["all", ...collectionHandles],
    createdAt: node.createdAt,
  };
}

export function mapShopifyCart(cart: ShopifyCartNode): CartState {
  const currencyCode = cart.cost.totalAmount.currencyCode;
  return {
    id: cart.id,
    checkoutUrl: cart.checkoutUrl,
    currencyCode,
    note: cart.note || "",
    itemCount: cart.totalQuantity,
    subtotalPrice:
      toMinorUnits(cart.cost.subtotalAmount) ??
      toMinorUnits(cart.cost.totalAmount) ??
      0,
    totalPrice: toMinorUnits(cart.cost.totalAmount) ?? 0,
    items: cart.lines.edges.map(({ node }) => {
      const unitMoney =
        node.cost?.amountPerQuantity ?? node.merchandise.price;
      return {
        key: node.id,
        lineId: node.id,
        variantId: node.merchandise.id,
        productId: node.merchandise.product.id,
        handle: node.merchandise.product.handle,
        title: node.merchandise.product.title,
        variantTitle:
          node.merchandise.title === "Default Title"
            ? ""
            : node.merchandise.title,
        price: toMinorUnits(unitMoney) ?? 0,
        currencyCode: unitMoney.currencyCode,
        quantity: node.quantity,
        image:
          node.merchandise.image?.url ??
          node.merchandise.product.featuredImage?.url ??
          null,
        url: `/products/${node.merchandise.product.handle}`,
      };
    }),
  };
}

const PRODUCT_CARD_FRAGMENT = `
  fragment ProductCardFields on Product {
    id
    handle
    title
    vendor
    description
    productType
    availableForSale
    createdAt
    images(first: 2) {
      edges {
        node {
          url
          altText
          width
          height
        }
      }
    }
    options(first: 6) {
      id
      name
      optionValues {
        id
        name
      }
    }
    variants(first: 12) {
      edges {
        node {
          id
          title
          availableForSale
          price { amount currencyCode }
          compareAtPrice { amount currencyCode }
          selectedOptions { name value }
          image { url altText width height }
        }
      }
    }
  }
`;

const PRODUCT_FRAGMENT = `
  fragment ProductFields on Product {
    id
    handle
    title
    vendor
    description
    descriptionHtml
    productType
    tags
    availableForSale
    createdAt
    images(first: 12) {
      edges {
        node {
          url
          altText
          width
          height
        }
      }
    }
    options(first: 10) {
      id
      name
      optionValues {
        id
        name
      }
    }
    variants(first: 50) {
      edges {
        node {
          id
          title
          availableForSale
          price { amount currencyCode }
          compareAtPrice { amount currencyCode }
          selectedOptions { name value }
          image { url altText width height }
        }
      }
    }
    collections(first: 10) {
      edges {
        node {
          handle
        }
      }
    }
  }
`;

const CART_FRAGMENT = `
  fragment CartFields on Cart {
    id
    checkoutUrl
    note
    totalQuantity
    cost {
      subtotalAmount { amount currencyCode }
      totalAmount { amount currencyCode }
    }
    lines(first: 100) {
      edges {
        node {
          id
          quantity
          cost {
            amountPerQuantity { amount currencyCode }
            totalAmount { amount currencyCode }
          }
          merchandise {
            ... on ProductVariant {
              id
              title
              availableForSale
              price { amount currencyCode }
              image { url altText width height }
              product {
                id
                handle
                title
                featuredImage { url altText }
              }
            }
          }
        }
      }
    }
  }
`;

function mapProductSortKey(sort: CollectionSortOption): {
  sortKey: string;
  reverse: boolean;
} {
  switch (sort) {
    case "best-selling":
      return { sortKey: "BEST_SELLING", reverse: false };
    case "title-ascending":
      return { sortKey: "TITLE", reverse: false };
    case "title-descending":
      return { sortKey: "TITLE", reverse: true };
    case "price-ascending":
      return { sortKey: "PRICE", reverse: false };
    case "price-descending":
      return { sortKey: "PRICE", reverse: true };
    case "created-descending":
      return { sortKey: "CREATED_AT", reverse: true };
    default:
      return { sortKey: "RELEVANCE", reverse: false };
  }
}

function mapCollectionSortKey(sort: CollectionSortOption): {
  sortKey: string;
  reverse: boolean;
} {
  switch (sort) {
    case "best-selling":
      return { sortKey: "BEST_SELLING", reverse: false };
    case "title-ascending":
      return { sortKey: "TITLE", reverse: false };
    case "title-descending":
      return { sortKey: "TITLE", reverse: true };
    case "price-ascending":
      return { sortKey: "PRICE", reverse: false };
    case "price-descending":
      return { sortKey: "PRICE", reverse: true };
    case "created-descending":
      return { sortKey: "CREATED", reverse: true };
    default:
      return { sortKey: "MANUAL", reverse: false };
  }
}

export async function fetchShopifyProductsPage(params?: {
  first?: number;
  after?: string | null;
  sort?: CollectionSortOption;
  query?: string;
}): Promise<PaginatedProducts> {
  const first = Math.min(50, Math.max(1, params?.first ?? 24));
  const after = params?.after || null;
  const { sortKey, reverse } = mapProductSortKey(params?.sort ?? "manual");
  const filterQuery = params?.query?.trim() || undefined;

  const query = `
    ${PRODUCT_CARD_FRAGMENT}
    query ProductsPage($first: Int!, $after: String, $sortKey: ProductSortKeys, $reverse: Boolean, $query: String) {
      products(first: $first, after: $after, sortKey: $sortKey, reverse: $reverse, query: $query) {
        pageInfo {
          hasNextPage
          hasPreviousPage
          endCursor
          startCursor
        }
        edges {
          node {
            ...ProductCardFields
          }
        }
      }
    }
  `;

  const data = await shopifyGraphQL<{
    products: {
      pageInfo: ShopifyPageInfo;
      edges: Array<{ node: ShopifyProductNode }>;
    };
  }>(
    query,
    { first, after, sortKey, reverse, query: filterQuery },
    { revalidate: 60, tags: ["catalog"] }
  );

  return {
    products: data.products.edges.map((e) => mapShopifyProduct(e.node)),
    pageInfo: mapPageInfo(data.products.pageInfo),
  };
}

export async function fetchShopifyProducts(first = 24): Promise<Product[]> {
  const page = await fetchShopifyProductsPage({ first });
  return page.products;
}

export async function fetchShopifyProductByHandle(
  handle: string
): Promise<Product | null> {
  const query = `
    ${PRODUCT_FRAGMENT}
    query ProductByHandle($handle: String!) {
      product(handle: $handle) {
        ...ProductFields
      }
    }
  `;

  const data = await shopifyGraphQL<{ product: ShopifyProductNode | null }>(
    query,
    { handle },
    { revalidate: 60, tags: ["catalog", `product:${handle}`] }
  );

  return data.product ? mapShopifyProduct(data.product) : null;
}

export async function fetchShopifyCollections(
  first = 20
): Promise<Collection[]> {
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
          }
        }
      }
    }
  `;

  const data = await shopifyGraphQL<{
    collections: {
      edges: Array<{
        node: {
          id: string;
          handle: string;
          title: string;
          description: string;
          image: ShopifyImageNode | null;
        };
      }>;
    };
  }>(query, { first }, { revalidate: 120, tags: ["catalog"] });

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
    productHandles: [],
  }));
}

export async function fetchShopifyCollectionWithProducts(params: {
  handle: string;
  first?: number;
  after?: string | null;
  sort?: CollectionSortOption;
}): Promise<{
  collection: Collection;
  products: Product[];
  pageInfo: PageInfo;
} | null> {
  const first = Math.min(50, Math.max(1, params.first ?? 24));
  const after = params.after || null;
  const sort = params.sort ?? "manual";

  if (params.handle === "all") {
    const page = await fetchShopifyProductsPage({
      first,
      after,
      sort,
    });
    return {
      collection: {
        id: "shopify_collection_all",
        handle: "all",
        title: "All Products",
        description: "Browse every product currently available in our catalog.",
        featuredImage: page.products[0]?.featuredMedia ?? null,
        productHandles: page.products.map((p) => p.handle),
      },
      products: page.products,
      pageInfo: page.pageInfo,
    };
  }

  const { sortKey, reverse } = mapCollectionSortKey(sort);
  const query = `
    ${PRODUCT_CARD_FRAGMENT}
    query CollectionByHandle($handle: String!, $first: Int!, $after: String, $sortKey: ProductCollectionSortKeys, $reverse: Boolean) {
      collection(handle: $handle) {
        id
        handle
        title
        description
        image { url altText width height }
        products(first: $first, after: $after, sortKey: $sortKey, reverse: $reverse) {
          pageInfo {
            hasNextPage
            hasPreviousPage
            endCursor
            startCursor
          }
          edges {
            node {
              ...ProductCardFields
            }
          }
        }
      }
    }
  `;

  const data = await shopifyGraphQL<{
    collection: {
      id: string;
      handle: string;
      title: string;
      description: string;
      image: ShopifyImageNode | null;
      products: {
        pageInfo: ShopifyPageInfo;
        edges: Array<{ node: ShopifyProductNode }>;
      };
    } | null;
  }>(
    query,
    { handle: params.handle, first, after, sortKey, reverse },
    { revalidate: 60, tags: ["catalog", `collection:${params.handle}`] }
  );

  if (!data.collection) return null;

  const products = data.collection.products.edges.map((e) =>
    mapShopifyProduct(e.node)
  );

  return {
    collection: {
      id: data.collection.id,
      handle: data.collection.handle,
      title: data.collection.title,
      description: data.collection.description,
      featuredImage: data.collection.image
        ? {
            url: data.collection.image.url,
            altText: data.collection.image.altText || data.collection.title,
            width: data.collection.image.width,
            height: data.collection.image.height,
          }
        : products[0]?.featuredMedia ?? null,
      productHandles: products.map((p) => p.handle),
    },
    products,
    pageInfo: mapPageInfo(data.collection.products.pageInfo),
  };
}

export async function searchShopifyProducts(params: {
  query: string;
  first?: number;
  after?: string | null;
}): Promise<PaginatedProducts> {
  const trimmed = params.query.trim();
  if (!trimmed) {
    return {
      products: [],
      pageInfo: {
        hasNextPage: false,
        hasPreviousPage: false,
        endCursor: null,
        startCursor: null,
      },
    };
  }

  const first = Math.min(50, Math.max(1, params.first ?? 24));
  const after = params.after || null;

  const query = `
    ${PRODUCT_CARD_FRAGMENT}
    query SearchProducts($query: String!, $first: Int!, $after: String) {
      search(query: $query, first: $first, after: $after, types: [PRODUCT]) {
        pageInfo {
          hasNextPage
          hasPreviousPage
          endCursor
          startCursor
        }
        edges {
          node {
            ... on Product {
              ...ProductCardFields
            }
          }
        }
      }
    }
  `;

  const data = await shopifyGraphQL<{
    search: {
      pageInfo: ShopifyPageInfo;
      edges: Array<{ node: ShopifyProductNode | Record<string, never> }>;
    };
  }>(query, { query: trimmed, first, after }, { noStore: true });

  const products = data.search.edges
    .filter((e): e is { node: ShopifyProductNode } => "id" in e.node)
    .map((e) => mapShopifyProduct(e.node));

  return {
    products,
    pageInfo: mapPageInfo(data.search.pageInfo),
  };
}

function assertCartUserErrors(userErrors?: ShopifyUserError[]) {
  if (userErrors && userErrors.length > 0) {
    throw new ShopifyApiError(
      userErrors.map((e) => e.message).join(" "),
      422
    );
  }
}

export async function fetchShopifyCart(
  cartId: string
): Promise<CartState | null> {
  const query = `
    ${CART_FRAGMENT}
    query GetCart($cartId: ID!) {
      cart(id: $cartId) {
        ...CartFields
      }
    }
  `;

  const data = await shopifyGraphQL<{ cart: ShopifyCartNode | null }>(
    query,
    { cartId },
    { noStore: true, usePrivateToken: true }
  );

  return data.cart ? mapShopifyCart(data.cart) : null;
}

export async function createShopifyCart(input?: {
  lines?: Array<{ merchandiseId: string; quantity: number }>;
  note?: string;
  buyerEmail?: string;
}): Promise<CartState> {
  const mutation = `
    ${CART_FRAGMENT}
    mutation CartCreate($input: CartInput!) {
      cartCreate(input: $input) {
        cart {
          ...CartFields
        }
        userErrors {
          field
          message
          code
        }
      }
    }
  `;

  const cartInput: Record<string, unknown> = {};
  if (input?.lines?.length) cartInput.lines = input.lines;
  if (input?.note) cartInput.note = input.note;
  if (input?.buyerEmail) {
    cartInput.buyerIdentity = { email: input.buyerEmail };
  }

  const data = await shopifyGraphQL<{
    cartCreate: {
      cart: ShopifyCartNode | null;
      userErrors: ShopifyUserError[];
    };
  }>(mutation, { input: cartInput }, { noStore: true, usePrivateToken: true });

  assertCartUserErrors(data.cartCreate.userErrors);
  if (!data.cartCreate.cart) {
    throw new ShopifyApiError("Failed to create Shopify cart.", 502);
  }
  return mapShopifyCart(data.cartCreate.cart);
}

export async function addShopifyCartLines(
  cartId: string,
  lines: Array<{ merchandiseId: string; quantity: number }>
): Promise<CartState> {
  const mutation = `
    ${CART_FRAGMENT}
    mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
      cartLinesAdd(cartId: $cartId, lines: $lines) {
        cart {
          ...CartFields
        }
        userErrors {
          field
          message
          code
        }
      }
    }
  `;

  const data = await shopifyGraphQL<{
    cartLinesAdd: {
      cart: ShopifyCartNode | null;
      userErrors: ShopifyUserError[];
    };
  }>(mutation, { cartId, lines }, { noStore: true, usePrivateToken: true });

  assertCartUserErrors(data.cartLinesAdd.userErrors);
  if (!data.cartLinesAdd.cart) {
    throw new ShopifyApiError("Cart no longer exists.", 404);
  }
  return mapShopifyCart(data.cartLinesAdd.cart);
}

export async function updateShopifyCartLines(
  cartId: string,
  lines: Array<{ id: string; quantity: number }>
): Promise<CartState> {
  const mutation = `
    ${CART_FRAGMENT}
    mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
      cartLinesUpdate(cartId: $cartId, lines: $lines) {
        cart {
          ...CartFields
        }
        userErrors {
          field
          message
          code
        }
      }
    }
  `;

  const data = await shopifyGraphQL<{
    cartLinesUpdate: {
      cart: ShopifyCartNode | null;
      userErrors: ShopifyUserError[];
    };
  }>(mutation, { cartId, lines }, { noStore: true, usePrivateToken: true });

  assertCartUserErrors(data.cartLinesUpdate.userErrors);
  if (!data.cartLinesUpdate.cart) {
    throw new ShopifyApiError("Cart no longer exists.", 404);
  }
  return mapShopifyCart(data.cartLinesUpdate.cart);
}

export async function removeShopifyCartLines(
  cartId: string,
  lineIds: string[]
): Promise<CartState> {
  const mutation = `
    ${CART_FRAGMENT}
    mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
      cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
        cart {
          ...CartFields
        }
        userErrors {
          field
          message
          code
        }
      }
    }
  `;

  const data = await shopifyGraphQL<{
    cartLinesRemove: {
      cart: ShopifyCartNode | null;
      userErrors: ShopifyUserError[];
    };
  }>(mutation, { cartId, lineIds }, { noStore: true, usePrivateToken: true });

  assertCartUserErrors(data.cartLinesRemove.userErrors);
  if (!data.cartLinesRemove.cart) {
    throw new ShopifyApiError("Cart no longer exists.", 404);
  }
  return mapShopifyCart(data.cartLinesRemove.cart);
}

export async function updateShopifyCartNote(
  cartId: string,
  note: string
): Promise<CartState> {
  const mutation = `
    ${CART_FRAGMENT}
    mutation CartNoteUpdate($cartId: ID!, $note: String!) {
      cartNoteUpdate(cartId: $cartId, note: $note) {
        cart {
          ...CartFields
        }
        userErrors {
          field
          message
          code
        }
      }
    }
  `;

  const data = await shopifyGraphQL<{
    cartNoteUpdate: {
      cart: ShopifyCartNode | null;
      userErrors: ShopifyUserError[];
    };
  }>(mutation, { cartId, note }, { noStore: true, usePrivateToken: true });

  assertCartUserErrors(data.cartNoteUpdate.userErrors);
  if (!data.cartNoteUpdate.cart) {
    throw new ShopifyApiError("Cart no longer exists.", 404);
  }
  return mapShopifyCart(data.cartNoteUpdate.cart);
}

export async function updateShopifyCartBuyerIdentity(
  cartId: string,
  buyerIdentity: { email?: string; countryCode?: string }
): Promise<CartState> {
  const mutation = `
    ${CART_FRAGMENT}
    mutation CartBuyerIdentityUpdate($cartId: ID!, $buyerIdentity: CartBuyerIdentityInput!) {
      cartBuyerIdentityUpdate(cartId: $cartId, buyerIdentity: $buyerIdentity) {
        cart {
          ...CartFields
        }
        userErrors {
          field
          message
          code
        }
      }
    }
  `;

  const data = await shopifyGraphQL<{
    cartBuyerIdentityUpdate: {
      cart: ShopifyCartNode | null;
      userErrors: ShopifyUserError[];
    };
  }>(
    mutation,
    { cartId, buyerIdentity },
    { noStore: true, usePrivateToken: true }
  );

  assertCartUserErrors(data.cartBuyerIdentityUpdate.userErrors);
  if (!data.cartBuyerIdentityUpdate.cart) {
    throw new ShopifyApiError("Cart no longer exists.", 404);
  }
  return mapShopifyCart(data.cartBuyerIdentityUpdate.cart);
}
