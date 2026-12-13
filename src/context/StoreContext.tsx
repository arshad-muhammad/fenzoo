"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { availableCountries } from "@/lib/theme-config";
import type { CartState, CountryLocale } from "@/lib/types";

const LOCALE_STORAGE_KEY = "fenzo_holiday_locale_v2";

const EMPTY_CART: CartState = {
  items: [],
  note: "",
  itemCount: 0,
  subtotalPrice: 0,
  totalPrice: 0,
};

interface AddToCartInput {
  variantId: string;
  quantity?: number;
  product?: {
    id: string;
    handle: string;
    title: string;
    variantTitle?: string;
    price: number;
    currencyCode?: string;
    image?: string | null;
  };
}

export interface NfcTrackSetting {
  trackTitle?: string;
  presetId?: string;
  audioUrl?: string;
}

interface CartActionResult {
  ok: boolean;
  error?: string;
  checkoutUrl?: string;
}

interface StoreContextValue {
  cart: CartState;
  isDrawerOpen: boolean;
  isLoadingCart: boolean;
  isSyncing: boolean;
  cartError: string | null;
  country: CountryLocale;
  nfcTracks: Record<string, NfcTrackSetting>;
  setCountryByCode: (isoCode: string) => void;
  formatMoney: (minorUnits: number, currencyCode?: string) => string;
  openDrawer: () => void;
  closeDrawer: () => void;
  clearCartError: () => void;
  refreshCart: () => Promise<void>;
  addToCart: (input: AddToCartInput) => Promise<CartActionResult>;
  buyNow: (input: {
    variantId: string;
    quantity?: number;
  }) => Promise<CartActionResult>;
  updateItemQuantity: (
    lineId: string,
    quantity: number
  ) => Promise<CartActionResult>;
  removeItem: (lineId: string) => Promise<CartActionResult>;
  updateNote: (note: string) => Promise<void>;
  checkout: (email?: string) => Promise<CartActionResult>;
  clearCart: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartState>(EMPTY_CART);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLoadingCart, setIsLoadingCart] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [cartError, setCartError] = useState<string | null>(null);
  const [country, setCountry] = useState<CountryLocale>(availableCountries[0]);
  const [nfcTracks, setNfcTracks] = useState<Record<string, NfcTrackSetting>>(
    {}
  );
  const noteTimerRef = useRef<number | null>(null);

  const setCountryByCode = useCallback((isoCode: string) => {
    const found = availableCountries.find((c) => c.isoCode === isoCode);
    if (found) {
      setCountry(found);
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(LOCALE_STORAGE_KEY, found.isoCode);
        } catch {
          // ignore storage error
        }
      }
    }
  }, []);

  const refreshCart = useCallback(async (showLoading = false) => {
    if (showLoading) setIsLoadingCart(true);
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      const data = (await res.json()) as {
        ok?: boolean;
        cart?: CartState;
        error?: string;
        code?: string;
      };
      if (res.ok && data.ok && data.cart) {
        setCart(data.cart);
        setCartError(null);
      } else if (data.code !== "SHOPIFY_UNCONFIGURED" && data.error) {
        setCartError(data.error);
      }
    } catch {
      // keep empty cart if offline
    } finally {
      setIsLoadingCart(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    void fetch("/api/cart", { cache: "no-store" })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(
        ({
          ok,
          data,
        }: {
          ok: boolean;
          data: {
            ok?: boolean;
            cart?: CartState;
            error?: string;
            code?: string;
          };
        }) => {
          if (!active) return;
          if (ok && data.ok && data.cart) {
            setCart(data.cart);
            setCartError(null);
          } else if (data.code !== "SHOPIFY_UNCONFIGURED" && data.error) {
            setCartError(data.error);
          }
        }
      )
      .catch(() => {
        // keep empty cart if offline
      })
      .finally(() => {
        if (active) setIsLoadingCart(false);
      });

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
          if (!active) return;
          if (typeof window !== "undefined") {
            try {
              const savedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);
              if (savedLocale) {
                const found = availableCountries.find(
                  (c) => c.isoCode === savedLocale
                );
                if (found) setCountry(found);
              }
            } catch {
              // ignore storage error
            }
          }
          if (!data?.ok || !data.settings) return;
          if (data.settings.nfcTracks) {
            setNfcTracks(data.settings.nfcTracks);
          }
        }
      )
      .catch(() => {
        // ignore standalone settings error
      });

    return () => {
      active = false;
      if (noteTimerRef.current) {
        window.clearTimeout(noteTimerRef.current);
      }
    };
  }, []);

  const formatMoney = useCallback(
    (minorUnits: number, currencyCode?: string) => {
      const code = currencyCode || cart.currencyCode || country.currencyCode;
      const amount = minorUnits / 100;
      try {
        return new Intl.NumberFormat(undefined, {
          style: "currency",
          currency: code,
          minimumFractionDigits: code === "JPY" ? 0 : 2,
          maximumFractionDigits: code === "JPY" ? 0 : 2,
        }).format(amount);
      } catch {
        return `${code} ${amount.toFixed(2)}`;
      }
    },
    [cart.currencyCode, country.currencyCode]
  );

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const clearCartError = useCallback(() => setCartError(null), []);

  const addToCart = useCallback(
    async ({ variantId, quantity = 1 }: AddToCartInput): Promise<CartActionResult> => {
      setIsSyncing(true);
      setCartError(null);
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "add",
            variantId,
            quantity,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          cart?: CartState;
          error?: string;
        };

        if (!res.ok || !data.ok || !data.cart) {
          const msg = data.error || "Unable to add item to bag.";
          setCartError(msg);
          return { ok: false, error: msg };
        }

        setCart(data.cart);
        setIsDrawerOpen(true);
        return { ok: true };
      } catch {
        const msg = "Network error while updating your bag.";
        setCartError(msg);
        return { ok: false, error: msg };
      } finally {
        setIsSyncing(false);
      }
    },
    []
  );

  const buyNow = useCallback(
    async ({
      variantId,
      quantity = 1,
    }: {
      variantId: string;
      quantity?: number;
    }): Promise<CartActionResult> => {
      setIsSyncing(true);
      setCartError(null);
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "buy_now",
            variantId,
            quantity,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          checkoutUrl?: string;
          error?: string;
        };

        if (!res.ok || !data.ok || !data.checkoutUrl) {
          const msg = data.error || "Unable to start Shopify checkout.";
          setCartError(msg);
          return { ok: false, error: msg };
        }

        window.location.assign(data.checkoutUrl);
        return { ok: true, checkoutUrl: data.checkoutUrl };
      } catch {
        const msg = "Network error while creating checkout.";
        setCartError(msg);
        return { ok: false, error: msg };
      } finally {
        setIsSyncing(false);
      }
    },
    []
  );

  const updateItemQuantity = useCallback(
    async (lineId: string, quantity: number): Promise<CartActionResult> => {
      setIsSyncing(true);
      setCartError(null);
      try {
        const action = quantity <= 0 ? "remove" : "update";
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action,
            lineId,
            quantity,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          cart?: CartState;
          error?: string;
        };

        if (!res.ok || !data.ok || !data.cart) {
          const msg = data.error || "Unable to update quantity.";
          setCartError(msg);
          return { ok: false, error: msg };
        }

        setCart(data.cart);
        return { ok: true };
      } catch {
        const msg = "Network error while updating quantity.";
        setCartError(msg);
        return { ok: false, error: msg };
      } finally {
        setIsSyncing(false);
      }
    },
    []
  );

  const removeItem = useCallback(
    async (lineId: string): Promise<CartActionResult> => {
      return updateItemQuantity(lineId, 0);
    },
    [updateItemQuantity]
  );

  const updateNote = useCallback(async (note: string) => {
    setCart((prev) => ({ ...prev, note }));
    if (noteTimerRef.current) {
      window.clearTimeout(noteTimerRef.current);
    }
    noteTimerRef.current = window.setTimeout(() => {
      void fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "note", note }),
      })
        .then(async (res) => {
          const data = (await res.json()) as {
            ok?: boolean;
            cart?: CartState;
            error?: string;
          };
          if (res.ok && data.ok && data.cart) {
            setCart(data.cart);
          }
        })
        .catch(() => {
          // ignore background note failure
        });
    }, 400);
  }, []);

  const clearCart = useCallback(async () => {
    setIsSyncing(true);
    setCartError(null);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear" }),
      });
      if (res.ok) {
        setCart(EMPTY_CART);
      }
    } finally {
      setIsSyncing(false);
    }
  }, []);

  const checkout = useCallback(
    async (email?: string): Promise<CartActionResult> => {
      setIsSyncing(true);
      setCartError(null);
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "checkout", email }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          checkoutUrl?: string;
          cart?: CartState;
          error?: string;
        };

        if (data.cart) {
          setCart(data.cart);
        }

        if (!res.ok || !data.ok || !data.checkoutUrl) {
          const msg =
            data.error || "Unable to retrieve Shopify checkout URL.";
          setCartError(msg);
          return { ok: false, error: msg };
        }

        window.location.assign(data.checkoutUrl);
        return { ok: true, checkoutUrl: data.checkoutUrl };
      } catch {
        const msg = "Network error while redirecting to checkout.";
        setCartError(msg);
        return { ok: false, error: msg };
      } finally {
        setIsSyncing(false);
      }
    },
    []
  );

  const value = useMemo(
    () => ({
      cart,
      isDrawerOpen,
      isLoadingCart,
      isSyncing,
      cartError,
      country,
      nfcTracks,
      setCountryByCode,
      formatMoney,
      openDrawer,
      closeDrawer,
      clearCartError,
      refreshCart,
      addToCart,
      buyNow,
      updateItemQuantity,
      removeItem,
      updateNote,
      checkout,
      clearCart,
    }),
    [
      cart,
      isDrawerOpen,
      isLoadingCart,
      isSyncing,
      cartError,
      country,
      nfcTracks,
      setCountryByCode,
      formatMoney,
      openDrawer,
      closeDrawer,
      clearCartError,
      refreshCart,
      addToCart,
      buyNow,
      updateItemQuantity,
      removeItem,
      updateNote,
      checkout,
      clearCart,
    ]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
