export interface Money {
  amount: number; // stored in minor currency units (cents / paise)
  currencyCode: string;
}

export interface ProductImage {
  url: string;
  altText: string;
  width?: number;
  height?: number;
}

export interface ProductOption {
  name: string;
  values: string[];
}

export interface ProductVariant {
  id: string;
  title: string;
  available: boolean;
  price: number; // minor currency units
  compareAtPrice?: number | null; // minor currency units
  currencyCode?: string;
  options: string[];
  image?: ProductImage | null;
}

export interface Product {
  id: string;
  handle: string;
  title: string;
  vendor: string;
  description: string;
  descriptionHtml?: string;
  productType?: string;
  tags?: string[];
  available: boolean;
  price: number; // minor currency units
  compareAtPrice?: number | null; // minor currency units
  currencyCode?: string;
  featuredMedia: ProductImage | null;
  media: ProductImage[];
  options: ProductOption[];
  hasOnlyDefaultVariant: boolean;
  variants: ProductVariant[];
  collections: string[];
  bestsellerRank?: number;
  createdAt: string;
}

export interface PageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  endCursor: string | null;
  startCursor: string | null;
}

export interface PaginatedProducts {
  products: Product[];
  pageInfo: PageInfo;
}

export interface Collection {
  id: string;
  handle: string;
  title: string;
  description: string;
  featuredImage: ProductImage | null;
  productHandles: string[];
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  publishedAt: string;
  excerpt: string;
  content: string[];
  image: ProductImage | null;
}

export interface StaticPage {
  slug: string;
  title: string;
  eyebrow?: string;
  paragraphs: string[];
  isContact?: boolean;
}

export interface CartItem {
  key: string;
  lineId?: string;
  variantId: string;
  productId: string;
  handle: string;
  title: string;
  variantTitle: string;
  price: number; // minor currency units per unit
  currencyCode?: string;
  quantity: number;
  image: string | null;
  url: string;
}

export interface CartState {
  id?: string;
  checkoutUrl?: string;
  currencyCode?: string;
  items: CartItem[];
  note: string;
  itemCount: number;
  subtotalPrice?: number;
  totalPrice: number; // minor currency units
}

export type CatalogStatus = "ok" | "unconfigured" | "error";

export interface CountryLocale {
  isoCode: string;
  name: string;
  currencyCode: string;
  symbol: string;
  rateFromBase: number;
}

export interface NavLink {
  title: string;
  url: string;
}

export type CollectionSortOption =
  | "manual"
  | "best-selling"
  | "title-ascending"
  | "title-descending"
  | "price-ascending"
  | "price-descending"
  | "created-descending";

export type OrderStatus =
  | "pending"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface AdminOrder {
  id: string;
  orderNumber: string;
  cartId: string | null;
  customerEmail: string | null;
  note: string;
  totalPrice: number;
  currencyCode: string;
  status: OrderStatus;
  items: CartItem[];
  createdAt: string;
}

export interface CreateProductPayload {
  title: string;
  handle?: string;
  vendor: string;
  description: string;
  priceInr: number;
  compareAtPriceInr?: number | null;
  imageUrl: string;
  collectionHandle: string;
  optionName?: string;
  optionValues?: string[];
}
