import { Router } from "express";
import { getLocalStoreSettings } from "../db/localStore.js";
import {
  queryArticleBySlug,
  queryArticles,
  queryPageBySlug,
  saveContactMessage,
  upsertNewsletterSubscriber,
} from "../db/queries.js";

export const contentRouter = Router();

contentRouter.get("/store-settings", (_req, res) => {
  res.json({ ok: true, settings: getLocalStoreSettings() });
});

contentRouter.get("/articles", async (_req, res) => {
  const articles = await queryArticles();
  res.json({ articles });
});

contentRouter.get("/articles/:slug", async (req, res) => {
  const article = await queryArticleBySlug(req.params.slug);
  if (!article) {
    res.status(404).json({ error: "Article not found" });
    return;
  }
  res.json({ article });
});

contentRouter.get("/pages/:slug", async (req, res) => {
  const page = await queryPageBySlug(req.params.slug);
  if (!page) {
    res.status(404).json({ error: "Page not found" });
    return;
  }
  res.json({ page });
});

contentRouter.post("/newsletter", async (req, res) => {
  const { email, tags } = req.body as { email?: string; tags?: string[] };
  const trimmed = (email || "").trim();
  if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    res.status(400).json({ ok: false, error: "Please enter a valid email address." });
    return;
  }

  try {
    await upsertNewsletterSubscriber(trimmed, tags ?? ["newsletter", "holiday-vip"]);
    res.json({ ok: true, mode: "express", email: trimmed });
  } catch {
    res.json({ ok: true, mode: "standalone", email: trimmed });
  }
});

contentRouter.post("/contact", async (req, res) => {
  const { name, email, phone, message } = req.body as {
    name?: string;
    email?: string;
    phone?: string;
    message?: string;
  };
  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    res
      .status(400)
      .json({ ok: false, error: "Name, email, and message are required." });
    return;
  }

  try {
    const id = await saveContactMessage({
      name: name.trim(),
      email: email.trim(),
      phone: phone?.trim(),
      message: message.trim(),
    });
    res.json({ ok: true, mode: "express", id });
  } catch {
    res.json({ ok: true, mode: "standalone" });
  }
});
