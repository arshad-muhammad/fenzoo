import { Router } from "express";
import {
  getLocalCollections,
  getLocalCollectionWithProducts,
  getLocalProductByHandle,
  getLocalProducts,
} from "../db/localStore.js";
import {
  queryCollections,
  queryCollectionWithProducts,
  queryProductByHandle,
  queryProducts,
  querySearch,
} from "../db/queries.js";

export const catalogRouter = Router();

catalogRouter.get("/products", async (_req, res) => {
  try {
    const products = await queryProducts();
    res.json({ products });
  } catch {
    res.json({ products: getLocalProducts() });
  }
});

catalogRouter.get("/products/:handle", async (req, res) => {
  try {
    const product = await queryProductByHandle(req.params.handle);
    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json({ product });
  } catch {
    const product = getLocalProductByHandle(req.params.handle);
    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json({ product });
  }
});

catalogRouter.get("/collections", async (_req, res) => {
  try {
    const collections = await queryCollections();
    res.json({ collections });
  } catch {
    res.json({ collections: getLocalCollections() });
  }
});

catalogRouter.get("/collections/:handle", async (req, res) => {
  try {
    const data = await queryCollectionWithProducts(req.params.handle);
    if (!data) {
      res.status(404).json({ error: "Collection not found" });
      return;
    }
    res.json(data);
  } catch {
    const data = getLocalCollectionWithProducts(req.params.handle);
    if (!data) {
      res.status(404).json({ error: "Collection not found" });
      return;
    }
    res.json(data);
  }
});

catalogRouter.get("/search", async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q : "";
  if (!q.trim()) {
    res.json({ products: [], articles: [] });
    return;
  }
  try {
    const results = await querySearch(q);
    res.json(results);
  } catch {
    const like = q.trim().toLowerCase();
    const products = getLocalProducts().filter(
      (p) =>
        p.title.toLowerCase().includes(like) ||
        p.vendor.toLowerCase().includes(like) ||
        p.description.toLowerCase().includes(like)
    );
    res.json({ products, articles: [] });
  }
});
