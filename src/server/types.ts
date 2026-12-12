export interface ProductImage {
  url: string;
  altText: string;
}

export interface ProductOption {
  name: string;
  values: string[];
}

export interface ProductVariant {
  id: string;
  title: string;
  available: boolean;
  price: number;
  compareAtPrice: number | null;
  options: string[];
}

export interface Product {
  id: string;
  handle: string;
  title: string;
  vendor: string;
  description: string;
  available: boolean;
  price: number;
  compareAtPrice: number | null;
  featuredMedia: ProductImage | null;
  media: ProductImage[];
  options: ProductOption[];
  hasOnlyDefaultVariant: boolean;
  variants: ProductVariant[];
  collections: string[];
  bestsellerRank?: number;
  createdAt: string;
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
  eyebrow?: string;
  title: string;
  paragraphs: string[];
  isContact?: boolean;
}

export interface CartItemDto {
  key: string;
  lineId: string;
  variantId: string;
  productId: string;
  handle: string;
  title: string;
  variantTitle: string;
  price: number;
  quantity: number;
  image: string | null;
  url: string;
}

export interface CartDto {
  id: string;
  items: CartItemDto[];
  note: string;
  itemCount: number;
  totalPrice: number;
}

export type OrderStatus =
  | "pending"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface AdminOrderDto {
  id: string;
  orderNumber: string;
  cartId: string | null;
  customerEmail: string | null;
  note: string;
  totalPrice: number;
  currencyCode: string;
  status: OrderStatus;
  items: CartItemDto[];
  createdAt: string;
}

export interface CreateProductInput {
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
