"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { findVariantById } from "@/lib/catalog-utils";
import { availableCountries } from "@/lib/theme-config";
import type { CartItem, CartState, CountryLocale } from "@/lib/types";

const CART_STORAGE_KEY = "fenzo_holiday_cart_v1";
const LOCALE_STORAGE_KEY = "fenzo_holiday_locale_v2";

const EMPTY_CART: CartState = {
  items: [],
  note: "",
  itemCount: 0,
  totalPrice: 0,
};

function recomputeTotals(
  items: CartItem[],
  note: string,
  id?: string,
  checkoutUrl?: string
): CartState {
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const totalPrice = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  return { id, checkoutUrl, items, note, itemCount, totalPrice };
}

interface PersistedSnapshot {
  cart: CartState;
  country: CountryLocale;
}

const SERVER_SNAPSHOT: PersistedSnapshot = {
  cart: EMPTY_CART,
  country: availableCountries[0],
};

let clientSnapshot: PersistedSnapshot | null = null;
const listeners = new Set<() => void>();

function readInitialClientSnapshot(): PersistedSnapshot {
  if (clientSnapshot) return clientSnapshot;

  let cart = EMPTY_CART;
  let country = availableCountries[0];

  if (typeof window !== "undefined") {
    try {
      const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as CartState;
        if (parsed && Array.isArray(parsed.items)) {
          cart = recomputeTotals(
            parsed.items,
            parsed.note || "",
            parsed.id,
            parsed.checkoutUrl
          );
        }
      }
      const savedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (savedLocale) {
        const found = availableCountries.find((c) => c.isoCode === savedLocale);
        if (found) country = found;
      }
    } catch {
      // ignore corrupted storage
    }
  }

  clientSnapshot = { cart, country };
  return clientSnapshot;
}

function updateSnapshot(updater: (prev: PersistedSnapshot) => PersistedSnapshot) {
  const current = readInitialClientSnapshot();
  const next = updater(current);
  clientSnapshot = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next.cart));
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next.country.isoCode);
    } catch {
      // ignore quota error
    }
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

interface AddToCartInput {
  variantId: string;
  quantity?: number;
  product?: {
    id: string;
    handle: string;
    title: string;
    variantTitle?: string;
    price: number;
    image?: string | null;
  };
}

export interface NfcTrackSetting {
  trackTitle?: string;
  presetId?: string;
  audioUrl?: string;
}

interface StoreContextValue {
  cart: CartState;
  isDrawerOpen: boolean;
  isSyncing: boolean;
  country: CountryLocale;
  nfcTracks: Record<string, NfcTrackSetting>;
  setCountryByCode: (isoCode: string) => void;
  formatMoney: (centsUsd: number) => string;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (input: AddToCartInput) => Promise<void>;
  updateItemQuantity: (key: string, quantity: number) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
  updateNote: (note: string) => Promise<void>;
  checkout: (email?: string) => Promise<{ orderNumber?: string }>;
  clearCart: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribe,
    readInitialClientSnapshot,
    () => SERVER_SNAPSHOT
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [nfcTracks, setNfcTracks] = useState<Record<string, NfcTrackSetting>>({});
  const noteTimerRef = useRef<number | null>(null);

  const { cart, country } = snapshot;

  const setCountryByCode = useCallback((isoCode: string) => {
    const found = availableCountries.find((c) => c.isoCode === isoCode);
    if (found) {
      updateSnapshot((prev) => ({ ...prev, country: found }));
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/store-settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            ok?: boolean;
            settings?: {
              countryIso?: string;
              nfcTracks?: Record<string, NfcTrackSetting>;
            };
          } | null
        ) => {
          if (!active || !data?.ok || !data.settings) return;
          if (data.settings.nfcTracks) {
            setNfcTracks(data.settings.nfcTracks);
          }
          if (data.settings.countryIso) {
            const found = availableCountries.find(
              (c) => c.isoCode === data.settings!.countryIso
            );
            if (found) {
              updateSnapshot((prev) =>
                prev.country.isoCode === found.isoCode
                  ? prev
                  : { ...prev, country: found }
              );
            }
          }
        }
      )
      .catch(() => {
        // ignore standalone static mode
      });
    return () => {
      active = false;
    };
  }, []);

  const formatMoney = useCallback(
    (baseCents: number) => {
      const converted = (baseCents / 100) * country.rateFromBase;
      if (country.currencyCode === "INR") {
        return `${country.symbol}${Math.round(converted).toLocaleString("en-IN")}`;
      }
      return `${country.symbol}${converted.toFixed(2)}`;
    },
    [country]
  );

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addToCart = useCallback(
    async ({ variantId, quantity = 1, product }: AddToCartInput) => {
      setIsSyncing(true);
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "add",
            cartId: cart.id,
            variantId,
            quantity,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { mode: string; cart?: CartState };
          if ((data.mode === "express" || data.mode === "shopify") && data.cart) {
            updateSnapshot((prev) => ({ ...prev, cart: data.cart! }));
            setIsDrawerOpen(true);
            return;
          }
        }
      } catch {
        // fall through to local cart
      } finally {
        setIsSyncing(false);
      }

      updateSnapshot((prev) => {
        const existing = prev.cart.items.find((item) => item.variantId === variantId);
        if (existing) {
          const updated = prev.cart.items.map((item) =>
            item.variantId === variantId
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
          return {
            ...prev,
            cart: recomputeTotals(
              updated,
              prev.cart.note,
              prev.cart.id,
              prev.cart.checkoutUrl
            ),
          };
        }

        const catalogMatch = !product ? findVariantById(variantId) : null;
        const variantObj = catalogMatch?.product.variants.find(
          (v) => v.id === variantId
        );

        const newItem: CartItem = product
          ? {
              key: variantId,
              variantId,
              productId: product.id,
              handle: product.handle,
              title: product.title,
              variantTitle: product.variantTitle || "",
              price: product.price,
              quantity,
              image: product.image ?? null,
              url: `/products/${product.handle}`,
            }
          : {
              key: variantId,
              variantId,
              productId: catalogMatch?.product.id || variantId,
              handle: catalogMatch?.product.handle || "",
              title: catalogMatch?.product.title || "Holiday Item",
              variantTitle:
                variantObj && variantObj.title !== "Default Title"
                  ? variantObj.title
                  : "",
              price: variantObj?.price ?? 0,
              quantity,
              image: catalogMatch?.product.featuredMedia?.url ?? null,
              url: `/products/${catalogMatch?.product.handle || ""}`,
            };

        return {
          ...prev,
          cart: recomputeTotals(
            [...prev.cart.items, newItem],
            prev.cart.note,
            prev.cart.id,
            prev.cart.checkoutUrl
          ),
        };
      });
      setIsDrawerOpen(true);
    },
    [cart.id]
  );

  const updateItemQuantity = useCallback(
    async (key: string, quantity: number) => {
      if (cart.id) {
        try {
          const action = quantity <= 0 ? "remove" : "update";
          const res = await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action,
              cartId: cart.id,
              lineId: key,
              quantity,
            }),
          });
          if (res.ok) {
            const data = (await res.json()) as { mode: string; cart?: CartState };
            if ((data.mode === "express" || data.mode === "shopify") && data.cart) {
              updateSnapshot((prev) => ({ ...prev, cart: data.cart! }));
              return;
            }
          }
        } catch {
          // ignore
        }
      }

      updateSnapshot((prev) => {
        const nextItems =
          quantity <= 0
            ? prev.cart.items.filter((item) => item.key !== key)
            : prev.cart.items.map((item) =>
                item.key === key ? { ...item, quantity } : item
              );
        return {
          ...prev,
          cart: recomputeTotals(
            nextItems,
            prev.cart.note,
            prev.cart.id,
            prev.cart.checkoutUrl
          ),
        };
      });
    },
    [cart.id]
  );

  const removeItem = useCallback(
    async (key: string) => {
      await updateItemQuantity(key, 0);
    },
    [updateItemQuantity]
  );

  const updateNote = useCallback(
    async (note: string) => {
      updateSnapshot((prev) => ({
        ...prev,
        cart: { ...prev.cart, note },
      }));

      if (cart.id) {
        if (noteTimerRef.current) {
          window.clearTimeout(noteTimerRef.current);
        }
        noteTimerRef.current = window.setTimeout(() => {
          void fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "note", cartId: cart.id, note }),
          }).catch(() => {});
        }, 350);
      }
    },
    [cart.id]
  );

  const clearCart = useCallback(() => {
    updateSnapshot((prev) => ({ ...prev, cart: EMPTY_CART }));
  }, []);

  const checkout = useCallback(
    async (email?: string): Promise<{ orderNumber?: string }> => {
      if (cart.checkoutUrl) {
        window.location.href = cart.checkoutUrl;
        return {};
      }
      if (cart.id) {
        try {
          const res = await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "checkout", cartId: cart.id, email }),
          });
          if (res.ok) {
            const data = (await res.json()) as {
              mode: string;
              order?: { orderNumber: string };
            };
            if (data.mode === "express" && data.order) {
              clearCart();
              return { orderNumber: data.order.orderNumber };
            }
          }
        } catch {
          // fall through to standalone order persistence
        }
      }

      // Record standalone order via /api/admin/orders so it appears in local-admin
      const fallbackOrderNumber = `FNZ-${Math.floor(100000 + Math.random() * 900000)}`;
      try {
        const res = await fetch("/api/admin/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderNumber: fallbackOrderNumber,
            customerEmail: email || null,
            note: cart.note,
            totalPrice: cart.totalPrice,
            currencyCode: country.currencyCode,
            items: cart.items.map((item, idx) => ({
              key: item.key,
              lineId: item.lineId ?? String(idx + 1),
              variantId: item.variantId,
              productId: item.productId,
              handle: item.handle,
              title: item.title,
              variantTitle: item.variantTitle,
              price: item.price,
              quantity: item.quantity,
              image: item.image,
              url: item.url,
            })),
          }),
        });
        if (res.ok) {
          const created = (await res.json()) as {
            ok: boolean;
            order?: { orderNumber: string };
          };
          clearCart();
          return { orderNumber: created.order?.orderNumber || fallbackOrderNumber };
        }
      } catch {
        // ignore network failure in offline static mode
      }

      clearCart();
      return { orderNumber: fallbackOrderNumber };
    },
    [cart.checkoutUrl, cart.id, cart.items, cart.note, cart.totalPrice, clearCart, country.currencyCode]
  );

  const value = useMemo(
    () => ({
      cart,
      isDrawerOpen,
      isSyncing,
      country,
      nfcTracks,
      setCountryByCode,
      formatMoney,
      openDrawer,
      closeDrawer,
      addToCart,
      updateItemQuantity,
      removeItem,
      updateNote,
      checkout,
      clearCart,
    }),
    [
      cart,
      isDrawerOpen,
      isSyncing,
      country,
      nfcTracks,
      setCountryByCode,
      formatMoney,
      openDrawer,
      closeDrawer,
      addToCart,
      updateItemQuantity,
      removeItem,
      updateNote,
      checkout,
      clearCart,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
