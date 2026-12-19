import { Router, type NextFunction, type Request, type Response } from "express";
import {
  createLocalProduct,
  deleteLocalProduct,
  getLocalOrders,
  getLocalProducts,
  getLocalStoreSettings,
  recordLocalOrder,
  updateLocalNfcTrack,
  updateLocalOrderStatus,
  updateLocalStoreSettings,
} from "../db/localStore.js";
import {
  deleteAdminProduct,
  insertAdminProduct,
  insertStandaloneOrderInDb,
  queryOrders,
  queryProducts,
  updateOrderStatusInDb,
} from "../db/queries.js";
import type { CartItemDto, CreateProductInput, OrderStatus } from "../types.js";

export const adminRouter = Router();

function isLoopbackIp(ip: string | undefined): boolean {
  if (!ip) return false;
  return (
    ip === "127.0.0.1" ||
    ip === "::1" ||
    ip === "::ffff:127.0.0.1"
  );
}

function requireAdminAccess(req: Request, res: Response, next: NextFunction): void {
  const configuredKey = process.env.ADMIN_API_KEY?.trim();
  if (configuredKey) {
    if (req.header("x-admin-key") === configuredKey) {
      next();
      return;
    }
    res.status(401).json({ ok: false, error: "Unauthorized admin request." });
    return;
  }

  if (isLoopbackIp(req.ip) || isLoopbackIp(req.socket.remoteAddress)) {
    next();
    return;
  }

  res.status(403).json({
    ok: false,
    error: "Admin API is restricted to localhost unless ADMIN_API_KEY is configured.",
  });
}

adminRouter.get("/settings", requireAdminAccess, (_req, res) => {
  res.json({ ok: true, settings: getLocalStoreSettings() });
});

adminRouter.patch("/settings", requireAdminAccess, (req, res) => {
  const { countryIso } = req.body as { countryIso?: string };
  if (!countryIso?.trim()) {
    res.status(400).json({ ok: false, error: "countryIso is required." });
    return;
  }
  const settings = updateLocalStoreSettings(countryIso);
  res.json({ ok: true, settings });
});

adminRouter.patch("/nfc-tracks", requireAdminAccess, (req, res) => {
  const { cardId, trackTitle, presetId, audioUrl, reset } = req.body as {
    cardId?: string;
    trackTitle?: string;
    presetId?: string;
    audioUrl?: string;
    reset?: boolean;
  };
  if (!cardId?.trim()) {
    res.status(400).json({ ok: false, error: "cardId is required." });
    return;
  }
  const settings = updateLocalNfcTrack(
    cardId.trim(),
    reset ? null : { trackTitle, presetId, audioUrl }
  );
  res.json({ ok: true, settings });
});

const VALID_STATUSES = new Set<OrderStatus>([
  "pending",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
]);

adminRouter.get("/orders", requireAdminAccess, async (_req, res) => {
  try {
    const orders = await queryOrders();
    res.json({ ok: true, mode: "mysql", orders });
  } catch {
    const orders = getLocalOrders();
    res.json({ ok: true, mode: "local", orders });
  }
});

adminRouter.post("/orders", async (req, res) => {
  const body = req.body as {
    orderNumber?: string;
    customerEmail?: string | null;
    note?: string;
    totalPrice?: number;
    currencyCode?: string;
    items?: CartItemDto[];
  };

  const items = Array.isArray(body.items) ? body.items : [];
  if (items.length === 0) {
    res.status(400).json({ ok: false, error: "Order must contain at least one item." });
    return;
  }

  const totalPrice =
    typeof body.totalPrice === "number"
      ? body.totalPrice
      : items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  try {
    const order = await insertStandaloneOrderInDb({
      orderNumber: body.orderNumber,
      customerEmail: body.customerEmail,
      note: body.note,
      totalPrice,
      currencyCode: body.currencyCode,
      items,
    });
    res.status(201).json({ ok: true, mode: "mysql", order });
  } catch {
    const order = recordLocalOrder({
      orderNumber: body.orderNumber,
      customerEmail: body.customerEmail,
      note: body.note,
      totalPrice,
      currencyCode: body.currencyCode,
      items,
    });
    res.status(201).json({ ok: true, mode: "local", order });
  }
});

adminRouter.patch("/orders/:id/status", requireAdminAccess, async (req, res) => {
  const { status } = req.body as { status?: OrderStatus };
  if (!status || !VALID_STATUSES.has(status)) {
    res.status(400).json({ ok: false, error: "Invalid order status." });
    return;
  }

  try {
    const updated = await updateOrderStatusInDb(req.params.id, status);
    if (!updated) {
      res.status(404).json({ ok: false, error: "Order not found." });
      return;
    }
    res.json({ ok: true, mode: "mysql", status });
  } catch {
    const updated = updateLocalOrderStatus(req.params.id, status);
    if (!updated) {
      res.status(404).json({ ok: false, error: "Order not found." });
      return;
    }
    res.json({ ok: true, mode: "local", order: updated });
  }
});

adminRouter.get("/products", requireAdminAccess, async (_req, res) => {
  try {
    const products = await queryProducts();
    res.json({ ok: true, mode: "mysql", products });
  } catch {
    const products = getLocalProducts();
    res.json({ ok: true, mode: "local", products });
  }
});

adminRouter.post("/products", requireAdminAccess, async (req, res) => {
  const body = req.body as Partial<CreateProductInput>;
  if (!body.title?.trim() || !body.description?.trim() || !body.imageUrl?.trim()) {
    res.status(400).json({
      ok: false,
      error: "Title, description, and product image URL are required.",
    });
    return;
  }
  const priceInr = Number(body.priceInr);
  if (!Number.isFinite(priceInr) || priceInr <= 0) {
    res.status(400).json({ ok: false, error: "Please enter a valid positive price." });
    return;
  }

  const input: CreateProductInput = {
    title: body.title.trim(),
    handle: body.handle?.trim(),
    vendor: body.vendor?.trim() || "FENZOO",
    description: body.description.trim(),
    priceInr,
    compareAtPriceInr: body.compareAtPriceInr ? Number(body.compareAtPriceInr) : null,
    imageUrl: body.imageUrl.trim(),
    collectionHandle: body.collectionHandle?.trim() || "all",
    optionName: body.optionName?.trim(),
    optionValues: Array.isArray(body.optionValues) ? body.optionValues : [],
  };

  try {
    const product = await insertAdminProduct(input);
    res.status(201).json({ ok: true, mode: "mysql", product });
  } catch {
    const product = createLocalProduct(input);
    res.status(201).json({ ok: true, mode: "local", product });
  }
});

adminRouter.delete("/products/:id", requireAdminAccess, async (req, res) => {
  try {
    const deleted = await deleteAdminProduct(req.params.id);
    if (!deleted) {
      res.status(404).json({ ok: false, error: "Product not found." });
      return;
    }
    res.json({ ok: true, mode: "mysql" });
  } catch {
    const deleted = deleteLocalProduct(req.params.id);
    if (!deleted) {
      res.status(404).json({ ok: false, error: "Product not found." });
      return;
    }
    res.json({ ok: true, mode: "local" });
  }
});
