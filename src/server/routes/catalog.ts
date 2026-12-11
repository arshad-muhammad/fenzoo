import { Router } from "express";
import {
  queryCollections,
  queryCollectionWithProducts,
  queryProductByHandle,
  queryProducts,
  querySearch,
} from "../db/queries.js";

export const catalogRouter = Router();

catalogRouter.get("/products", async (_req, res) => {
  const products = await queryProducts();
  res.json({ products });
});

catalogRouter.get("/products/:handle", async (req, res) => {
  const product = await queryProductByHandle(req.params.handle);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json({ product });
});

catalogRouter.get("/collections", async (_req, res) => {
  const collections = await queryCollections();
  res.json({ collections });
});

catalogRouter.get("/collections/:handle", async (req, res) => {
  const data = await queryCollectionWithProducts(req.params.handle);
  if (!data) {
    res.status(404).json({ error: "Collection not found" });
    return;
  }
  res.json(data);
});

catalogRouter.get("/search", async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q : "";
  if (!q.trim()) {
    res.json({ products: [], articles: [] });
    return;
  }
  const results = await querySearch(q);
  res.json(results);
});
