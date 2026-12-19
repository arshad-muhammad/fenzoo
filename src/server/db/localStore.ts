import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type {
  AdminOrderDto,
  CartItemDto,
  Collection,
  CreateProductInput,
  OrderStatus,
  Product,
} from "../types.js";
import { seedCollections, seedProducts } from "./seedData.js";

export interface NfcTrackOverride {
  trackTitle?: string;
  presetId?: string;
  audioUrl?: string;
}

interface LocalStoreSettings {
  countryIso: string;
  nfcTracks: Record<string, NfcTrackOverride>;
}

interface LocalStoreState {
  orders: AdminOrderDto[];
  customProducts: Product[];
  deletedProductIds: string[];
  storeSettings: LocalStoreSettings;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "fenzo-admin-store.json");

const INITIAL_STATE: LocalStoreState = {
  orders: [],
  customProducts: [],
  deletedProductIds: [],
  storeSettings: {
    countryIso: "FR",
    nfcTracks: {},
  },
};

function readState(): LocalStoreState {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return {
        ...INITIAL_STATE,
        orders: [],
        customProducts: [],
        deletedProductIds: [],
        storeSettings: { countryIso: "FR", nfcTracks: {} },
      };
    }
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalStoreState>;
    return {
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      customProducts: Array.isArray(parsed.customProducts) ? parsed.customProducts : [],
      deletedProductIds: Array.isArray(parsed.deletedProductIds)
        ? parsed.deletedProductIds
        : [],
      storeSettings: {
        countryIso: parsed.storeSettings?.countryIso || "FR",
        nfcTracks:
          parsed.storeSettings?.nfcTracks &&
          typeof parsed.storeSettings.nfcTracks === "object"
            ? parsed.storeSettings.nfcTracks
            : {},
      },
    };
  } catch {
    return {
      ...INITIAL_STATE,
      orders: [],
      customProducts: [],
      deletedProductIds: [],
      storeSettings: { countryIso: "FR", nfcTracks: {} },
    };
  }
}

function writeState(state: LocalStoreState): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), "utf8");
}

export function slugifyHandle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildProductFromInput(input: CreateProductInput): Product {
  const cleanTitle = input.title.trim();
  const baseHandle = slugifyHandle(input.handle?.trim() || cleanTitle) || `product-${Date.now()}`;
  const productId = `prod_${crypto.randomUUID().slice(0, 10)}`;
  const priceCents = Math.max(100, Math.round(Number(input.priceInr) * 100));
  const compareCents =
    input.compareAtPriceInr && Number(input.compareAtPriceInr) > Number(input.priceInr)
      ? Math.round(Number(input.compareAtPriceInr) * 100)
      : null;

  const optionValues = (input.optionValues ?? [])
    .map((v) => v.trim())
    .filter(Boolean);
  const optionName = input.optionName?.trim() || "Edition";
  const hasVariants = optionValues.length > 0;

  const variants = hasVariants
    ? optionValues.map((val, idx) => ({
        id: `var_${crypto.randomUUID().slice(0, 8)}_${idx}`,
        title: val,
        available: true,
        price: priceCents,
        compareAtPrice: compareCents,
        options: [val],
      }))
    : [
        {
          id: `var_${crypto.randomUUID().slice(0, 8)}_default`,
          title: "Default Title",
          available: true,
          price: priceCents,
          compareAtPrice: compareCents,
          options: ["Default Title"],
        },
      ];

  const collections = Array.from(
    new Set(["all", input.collectionHandle.trim()].filter(Boolean))
  );

  const image = {
    url: input.imageUrl.trim(),
    altText: cleanTitle,
  };

  return {
    id: productId,
    handle: baseHandle,
    title: cleanTitle,
    vendor: input.vendor.trim() || "FENZOO",
    description: input.description.trim(),
    available: true,
    price: priceCents,
    compareAtPrice: compareCents,
    featuredMedia: image,
    media: [image],
    options: hasVariants
      ? [{ name: optionName, values: optionValues }]
      : [{ name: "Title", values: ["Default Title"] }],
    hasOnlyDefaultVariant: !hasVariants,
    variants,
    collections,
    createdAt: new Date().toISOString(),
  };
}

export function getLocalProducts(): Product[] {
  const state = readState();
  const deleted = new Set(state.deletedProductIds);
  const combined = [...seedProducts, ...state.customProducts].filter(
    (p) => !deleted.has(p.id)
  );
  return combined;
}

export function getLocalProductByHandle(handle: string): Product | null {
  return getLocalProducts().find((p) => p.handle === handle) ?? null;
}

export function getLocalCollections(): Collection[] {
  const products = getLocalProducts();
  return seedCollections.map((col) => {
    const matching =
      col.handle === "all"
        ? products
        : products.filter(
            (p) =>
              col.productHandles.includes(p.handle) ||
              p.collections.includes(col.handle)
          );
    return {
      ...col,
      productHandles: matching.map((p) => p.handle),
    };
  });
}

export function getLocalCollectionWithProducts(handle: string): {
  collection: Collection;
  products: Product[];
} | null {
  const collections = getLocalCollections();
  const col = collections.find((c) => c.handle === handle);
  if (!col) return null;
  const allProducts = getLocalProducts();
  const products =
    handle === "all"
      ? allProducts
      : allProducts.filter(
          (p) => col.productHandles.includes(p.handle) || p.collections.includes(handle)
        );
  return { collection: col, products };
}

export function createLocalProduct(input: CreateProductInput): Product {
  const state = readState();
  const product = buildProductFromInput(input);
  const existingHandles = new Set(getLocalProducts().map((p) => p.handle));
  if (existingHandles.has(product.handle)) {
    product.handle = `${product.handle}-${crypto.randomUUID().slice(0, 4)}`;
  }
  state.customProducts.unshift(product);
  writeState(state);
  return product;
}

export function deleteLocalProduct(productId: string): boolean {
  const state = readState();
  const beforeCustom = state.customProducts.length;
  state.customProducts = state.customProducts.filter((p) => p.id !== productId);
  if (state.customProducts.length < beforeCustom) {
    writeState(state);
    return true;
  }
  if (!state.deletedProductIds.includes(productId)) {
    state.deletedProductIds.push(productId);
    writeState(state);
    return true;
  }
  return false;
}

export function getLocalOrders(): AdminOrderDto[] {
  const state = readState();
  return [...state.orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function recordLocalOrder(input: {
  orderNumber?: string;
  cartId?: string | null;
  customerEmail?: string | null;
  note?: string;
  totalPrice: number;
  currencyCode?: string;
  items: CartItemDto[];
}): AdminOrderDto {
  const state = readState();
  const order: AdminOrderDto = {
    id: `ord_${crypto.randomUUID().slice(0, 10)}`,
    orderNumber:
      input.orderNumber || `FNZ-${Math.floor(100000 + Math.random() * 900000)}`,
    cartId: input.cartId ?? null,
    customerEmail: input.customerEmail ?? null,
    note: input.note ?? "",
    totalPrice: input.totalPrice,
    currencyCode: input.currencyCode || "EUR",
    status: "pending",
    items: input.items,
    createdAt: new Date().toISOString(),
  };
  state.orders.unshift(order);
  writeState(state);
  return order;
}

export function updateLocalOrderStatus(
  orderId: string,
  status: OrderStatus
): AdminOrderDto | null {
  const state = readState();
  const target = state.orders.find((o) => o.id === orderId || o.orderNumber === orderId);
  if (!target) return null;
  target.status = status;
  writeState(state);
  return target;
}

export function getLocalStoreSettings(): LocalStoreSettings {
  return readState().storeSettings;
}

export function updateLocalStoreSettings(countryIso: string): LocalStoreSettings {
  const state = readState();
  state.storeSettings = {
    ...state.storeSettings,
    countryIso: countryIso.trim().toUpperCase() || "FR",
  };
  writeState(state);
  return state.storeSettings;
}

export function updateLocalNfcTrack(
  cardId: string,
  override: NfcTrackOverride | null
): LocalStoreSettings {
  const state = readState();
  const nextTracks = { ...(state.storeSettings.nfcTracks || {}) };
  if (!override || (!override.trackTitle && !override.presetId && !override.audioUrl)) {
    delete nextTracks[cardId];
  } else {
    nextTracks[cardId] = {
      trackTitle: override.trackTitle?.trim() || undefined,
      presetId: override.presetId?.trim() || undefined,
      audioUrl: override.audioUrl?.trim() || undefined,
    };
  }
  state.storeSettings = {
    ...state.storeSettings,
    nfcTracks: nextTracks,
  };
  writeState(state);
  return state.storeSettings;
}
