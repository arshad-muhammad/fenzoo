import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  addShopifyCartLines,
  createShopifyCart,
  fetchShopifyCart,
  removeShopifyCartLines,
  ShopifyApiError,
  ShopifyConfigError,
  updateShopifyCartBuyerIdentity,
  updateShopifyCartLines,
  updateShopifyCartNote,
} from "@/lib/shopify";
import type { CartState } from "@/lib/types";

const CART_COOKIE_NAME = "fenzo_shopify_cart_id";
const CART_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

const EMPTY_CART: CartState = {
  items: [],
  note: "",
  itemCount: 0,
  subtotalPrice: 0,
  totalPrice: 0,
};

function setCartCookie(res: NextResponse, cartId: string) {
  res.cookies.set(CART_COOKIE_NAME, cartId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CART_COOKIE_MAX_AGE,
  });
}

function clearCartCookie(res: NextResponse) {
  res.cookies.delete(CART_COOKIE_NAME);
}

function isValidShopifyId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim().length <= 256 &&
    !/\s/.test(value.trim())
  );
}

function parseIntInRange(
  value: unknown,
  min: number,
  max: number
): number | null {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(num) || num < min || num > max) return null;
  return num;
}

function isValidCheckoutUrl(url: string | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function handleRouteError(err: unknown) {
  if (err instanceof ShopifyConfigError) {
    return NextResponse.json(
      {
        ok: false,
        code: "SHOPIFY_UNCONFIGURED",
        error: "Storefront checkout is not configured yet.",
      },
      { status: 503 }
    );
  }
  if (err instanceof ShopifyApiError) {
    return NextResponse.json(
      {
        ok: false,
        code: "SHOPIFY_API_ERROR",
        error: err.message,
      },
      { status: err.status >= 400 && err.status < 600 ? err.status : 502 }
    );
  }
  return NextResponse.json(
    {
      ok: false,
      code: "INTERNAL_ERROR",
      error: "Unable to process cart request.",
    },
    { status: 500 }
  );
}

export async function GET() {
  try {
    const cookieStore = await cookies();
    const cartId = cookieStore.get(CART_COOKIE_NAME)?.value;

    if (!cartId || !isValidShopifyId(cartId)) {
      return NextResponse.json({ ok: true, mode: "shopify", cart: EMPTY_CART });
    }

    const cart = await fetchShopifyCart(cartId);
    if (!cart) {
      const res = NextResponse.json({
        ok: true,
        mode: "shopify",
        cart: EMPTY_CART,
      });
      clearCartCookie(res);
      return res;
    }

    return NextResponse.json({ ok: true, mode: "shopify", cart });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request) {
  let body: {
    action?: string;
    variantId?: unknown;
    lineId?: unknown;
    quantity?: unknown;
    note?: unknown;
    email?: unknown;
  };

  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const action = typeof body.action === "string" ? body.action : "add";
  const cookieStore = await cookies();
  const existingCartId = cookieStore.get(CART_COOKIE_NAME)?.value;

  try {
    if (action === "clear") {
      const res = NextResponse.json({
        ok: true,
        mode: "shopify",
        cart: EMPTY_CART,
      });
      clearCartCookie(res);
      return res;
    }

    if (action === "buy_now") {
      if (!isValidShopifyId(body.variantId)) {
        return NextResponse.json(
          { ok: false, error: "A valid product variant ID is required." },
          { status: 400 }
        );
      }
      const quantity = parseIntInRange(body.quantity ?? 1, 1, 100);
      if (quantity === null) {
        return NextResponse.json(
          { ok: false, error: "Quantity must be an integer between 1 and 100." },
          { status: 400 }
        );
      }

      const cart = await createShopifyCart({
        lines: [{ merchandiseId: body.variantId.trim(), quantity }],
      });
      if (!isValidCheckoutUrl(cart.checkoutUrl)) {
        return NextResponse.json(
          { ok: false, error: "Shopify checkout URL is unavailable." },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        mode: "shopify",
        checkoutUrl: cart.checkoutUrl,
      });
    }

    if (action === "add") {
      if (!isValidShopifyId(body.variantId)) {
        return NextResponse.json(
          { ok: false, error: "A valid product variant ID is required." },
          { status: 400 }
        );
      }
      const quantity = parseIntInRange(body.quantity ?? 1, 1, 100);
      if (quantity === null) {
        return NextResponse.json(
          { ok: false, error: "Quantity must be an integer between 1 and 100." },
          { status: 400 }
        );
      }

      const line = { merchandiseId: body.variantId.trim(), quantity };
      let cart: CartState;

      if (existingCartId && isValidShopifyId(existingCartId)) {
        try {
          cart = await addShopifyCartLines(existingCartId, [line]);
        } catch (err) {
          // If the stored Shopify cart expired or was removed, create a fresh cart transparently
          if (err instanceof ShopifyApiError && err.status === 404) {
            cart = await createShopifyCart({ lines: [line] });
          } else {
            throw err;
          }
        }
      } else {
        cart = await createShopifyCart({ lines: [line] });
      }

      const res = NextResponse.json({ ok: true, mode: "shopify", cart });
      if (cart.id) setCartCookie(res, cart.id);
      return res;
    }

    if (action === "update") {
      if (!existingCartId || !isValidShopifyId(existingCartId)) {
        return NextResponse.json(
          { ok: false, error: "Your cart session has expired." },
          { status: 404 }
        );
      }
      if (!isValidShopifyId(body.lineId)) {
        return NextResponse.json(
          { ok: false, error: "A valid cart line ID is required." },
          { status: 400 }
        );
      }
      const quantity = parseIntInRange(body.quantity, 0, 100);
      if (quantity === null) {
        return NextResponse.json(
          { ok: false, error: "Quantity must be an integer between 0 and 100." },
          { status: 400 }
        );
      }

      const cart =
        quantity === 0
          ? await removeShopifyCartLines(existingCartId, [body.lineId.trim()])
          : await updateShopifyCartLines(existingCartId, [
              { id: body.lineId.trim(), quantity },
            ]);

      const res = NextResponse.json({ ok: true, mode: "shopify", cart });
      if (cart.id) setCartCookie(res, cart.id);
      return res;
    }

    if (action === "remove") {
      if (!existingCartId || !isValidShopifyId(existingCartId)) {
        return NextResponse.json(
          { ok: false, error: "Your cart session has expired." },
          { status: 404 }
        );
      }
      if (!isValidShopifyId(body.lineId)) {
        return NextResponse.json(
          { ok: false, error: "A valid cart line ID is required." },
          { status: 400 }
        );
      }

      const cart = await removeShopifyCartLines(existingCartId, [
        body.lineId.trim(),
      ]);
      const res = NextResponse.json({ ok: true, mode: "shopify", cart });
      if (cart.id) setCartCookie(res, cart.id);
      return res;
    }

    if (action === "note") {
      if (typeof body.note !== "string" || body.note.length > 1000) {
        return NextResponse.json(
          { ok: false, error: "Gift note must be under 1000 characters." },
          { status: 400 }
        );
      }

      const cart =
        existingCartId && isValidShopifyId(existingCartId)
          ? await updateShopifyCartNote(existingCartId, body.note)
          : await createShopifyCart({ note: body.note });

      const res = NextResponse.json({ ok: true, mode: "shopify", cart });
      if (cart.id) setCartCookie(res, cart.id);
      return res;
    }

    if (action === "checkout") {
      if (!existingCartId || !isValidShopifyId(existingCartId)) {
        return NextResponse.json(
          { ok: false, error: "Your bag is empty." },
          { status: 400 }
        );
      }

      let cart = await fetchShopifyCart(existingCartId);
      if (!cart) {
        const res = NextResponse.json(
          { ok: false, error: "Your cart has expired. Please add items again." },
          { status: 404 }
        );
        clearCartCookie(res);
        return res;
      }

      if (cart.items.length === 0) {
        return NextResponse.json(
          { ok: false, error: "Your bag is empty." },
          { status: 400 }
        );
      }

      if (typeof body.email === "string" && body.email.trim()) {
        const trimmedEmail = body.email.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
          return NextResponse.json(
            { ok: false, error: "Please enter a valid email address." },
            { status: 400 }
          );
        }
        cart = await updateShopifyCartBuyerIdentity(existingCartId, {
          email: trimmedEmail,
        });
      }

      if (!isValidCheckoutUrl(cart.checkoutUrl)) {
        return NextResponse.json(
          { ok: false, error: "Shopify checkout URL is unavailable." },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        mode: "shopify",
        checkoutUrl: cart.checkoutUrl,
        cart,
      });
    }

    return NextResponse.json(
      { ok: false, error: `Unsupported cart action: ${action}` },
      { status: 400 }
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
