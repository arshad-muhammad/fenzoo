import { Router } from "express";
import {
  addCartLine,
  checkoutCart,
  getOrCreateCart,
  updateCartLine,
  updateCartNote,
} from "../db/queries.js";

export const cartRouter = Router();

cartRouter.get("/:cartId", async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.params.cartId);
    res.json({ mode: "express", cart });
  } catch {
    res.json({ mode: "standalone" });
  }
});

// Unified POST /api/cart supports both REST add-to-cart and action payloads from StoreContext
cartRouter.post("/", async (req, res) => {
  const { action, cartId, variantId, lineId, quantity, note, email } = req.body as {
    action?: "get" | "add" | "update" | "remove" | "note" | "checkout";
    cartId?: string;
    variantId?: string;
    lineId?: string;
    quantity?: number;
    note?: string;
    email?: string;
  };

  try {
    if (action === "get" && cartId) {
      const cart = await getOrCreateCart(cartId);
      res.json({ mode: "express", cart });
      return;
    }

    if (action === "update" && cartId && lineId) {
      const cart = await updateCartLine(cartId, lineId, Number(quantity ?? 1));
      res.json({ mode: "express", cart });
      return;
    }

    if (action === "remove" && cartId && lineId) {
      const cart = await updateCartLine(cartId, lineId, 0);
      res.json({ mode: "express", cart });
      return;
    }

    if (action === "note" && cartId) {
      const cart = await updateCartNote(cartId, note || "");
      res.json({ mode: "express", cart });
      return;
    }

    if (action === "checkout" && cartId) {
      const order = await checkoutCart(cartId, email);
      res.json({ mode: "express", ok: true, order });
      return;
    }

    if (!variantId) {
      const cart = await getOrCreateCart(cartId);
      res.json({ mode: "express", cart });
      return;
    }

    const cart = await addCartLine(cartId, variantId, Number(quantity) || 1);
    res.json({ mode: "express", cart });
  } catch {
    // Graceful fallback so client StoreContext continues working via localStorage if MySQL is stopped
    res.json({ mode: "standalone" });
  }
});

cartRouter.patch("/:cartId/items/:lineId", async (req, res) => {
  const { quantity } = req.body as { quantity?: number };
  const cart = await updateCartLine(
    req.params.cartId,
    req.params.lineId,
    Number(quantity ?? 1)
  );
  res.json({ mode: "express", cart });
});

cartRouter.delete("/:cartId/items/:lineId", async (req, res) => {
  const cart = await updateCartLine(req.params.cartId, req.params.lineId, 0);
  res.json({ mode: "express", cart });
});

cartRouter.patch("/:cartId/note", async (req, res) => {
  const { note } = req.body as { note?: string };
  const cart = await updateCartNote(req.params.cartId, note || "");
  res.json({ mode: "express", cart });
});

cartRouter.post("/:cartId/checkout", async (req, res) => {
  const { email } = req.body as { email?: string };
  const order = await checkoutCart(req.params.cartId, email);
  res.json({ mode: "express", ok: true, order });
});
