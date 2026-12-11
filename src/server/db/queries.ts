import crypto from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { pool } from "./pool.js";
import type {
  Article,
  CartDto,
  CartItemDto,
  Collection,
  Product,
  ProductImage,
  ProductOption,
  ProductVariant,
  StaticPage,
} from "../types.js";

interface ProductRow extends RowDataPacket {
  id: string;
  handle: string;
  title: string;
  vendor: string;
  description: string;
  available: number;
  price: number;
  compare_at_price: number | null;
  has_only_default_variant: number;
  bestseller_rank: number | null;
  created_at: Date | string;
}

interface ImageRow extends RowDataPacket {
  product_id: string;
  url: string;
  alt_text: string;
}

interface OptionRow extends RowDataPacket {
  product_id: string;
  name: string;
  values_json: string | string[];
}

interface VariantRow extends RowDataPacket {
  id: string;
  product_id: string;
  title: string;
  available: number;
  price: number;
  compare_at_price: number | null;
  options_json: string | string[];
}

interface CollectionLinkRow extends RowDataPacket {
  product_id: string;
  handle: string;
}

function parseJsonField<T>(val: string | T): T {
  if (typeof val === "string") {
    return JSON.parse(val) as T;
  }
  return val;
}

async function hydrateProducts(rows: ProductRow[]): Promise<Product[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const placeholders = ids.map(() => "?").join(",");

  const [imageRows] = await pool.query<ImageRow[]>(
    `SELECT product_id, url, alt_text FROM product_images WHERE product_id IN (${placeholders}) ORDER BY sort_order ASC`,
    ids
  );
  const [optionRows] = await pool.query<OptionRow[]>(
    `SELECT product_id, name, values_json FROM product_options WHERE product_id IN (${placeholders}) ORDER BY sort_order ASC`,
    ids
  );
  const [variantRows] = await pool.query<VariantRow[]>(
    `SELECT id, product_id, title, available, price, compare_at_price, options_json FROM product_variants WHERE product_id IN (${placeholders})`,
    ids
  );
  const [colRows] = await pool.query<CollectionLinkRow[]>(
    `SELECT cp.product_id, c.handle
     FROM collection_products cp
     JOIN collections c ON c.id = cp.collection_id
     WHERE cp.product_id IN (${placeholders})`,
    ids
  );

  const imagesByProd = new Map<string, ProductImage[]>();
  for (const img of imageRows) {
    const list = imagesByProd.get(img.product_id) ?? [];
    list.push({ url: img.url, altText: img.alt_text });
    imagesByProd.set(img.product_id, list);
  }

  const optionsByProd = new Map<string, ProductOption[]>();
  for (const opt of optionRows) {
    const list = optionsByProd.get(opt.product_id) ?? [];
    list.push({ name: opt.name, values: parseJsonField<string[]>(opt.values_json) });
    optionsByProd.set(opt.product_id, list);
  }

  const variantsByProd = new Map<string, ProductVariant[]>();
  for (const v of variantRows) {
    const list = variantsByProd.get(v.product_id) ?? [];
    list.push({
      id: v.id,
      title: v.title,
      available: Boolean(v.available),
      price: v.price,
      compareAtPrice: v.compare_at_price,
      options: parseJsonField<string[]>(v.options_json),
    });
    variantsByProd.set(v.product_id, list);
  }

  const colsByProd = new Map<string, string[]>();
  for (const c of colRows) {
    const list = colsByProd.get(c.product_id) ?? [];
    list.push(c.handle);
    colsByProd.set(c.product_id, list);
  }

  return rows.map((row) => {
    const media = imagesByProd.get(row.id) ?? [];
    return {
      id: row.id,
      handle: row.handle,
      title: row.title,
      vendor: row.vendor,
      description: row.description,
      available: Boolean(row.available),
      price: row.price,
      compareAtPrice: row.compare_at_price,
      featuredMedia: media[0] ?? null,
      media,
      options: optionsByProd.get(row.id) ?? [],
      hasOnlyDefaultVariant: Boolean(row.has_only_default_variant),
      variants: variantsByProd.get(row.id) ?? [],
      collections: colsByProd.get(row.id) ?? [],
      bestsellerRank: row.bestseller_rank ?? undefined,
      createdAt:
        row.created_at instanceof Date
          ? row.created_at.toISOString()
          : String(row.created_at),
    };
  });
}

export async function queryProducts(): Promise<Product[]> {
  const [rows] = await pool.query<ProductRow[]>(
    "SELECT * FROM products ORDER BY COALESCE(bestseller_rank, 999) ASC, created_at DESC"
  );
  return hydrateProducts(rows);
}

export async function queryProductByHandle(handle: string): Promise<Product | null> {
  const [rows] = await pool.query<ProductRow[]>(
    "SELECT * FROM products WHERE handle = ? LIMIT 1",
    [handle]
  );
  const products = await hydrateProducts(rows);
  return products[0] ?? null;
}

interface CollectionRow extends RowDataPacket {
  id: string;
  handle: string;
  title: string;
  description: string;
  featured_image_url: string | null;
  featured_image_alt: string | null;
}

export async function queryCollections(): Promise<Collection[]> {
  const [rows] = await pool.query<CollectionRow[]>("SELECT * FROM collections");
  const [cpRows] = await pool.query<(RowDataPacket & { collection_id: string; handle: string })[]>(
    `SELECT cp.collection_id, p.handle
     FROM collection_products cp
     JOIN products p ON p.id = cp.product_id
     ORDER BY cp.sort_order ASC`
  );

  const handlesByCol = new Map<string, string[]>();
  for (const r of cpRows) {
    const list = handlesByCol.get(r.collection_id) ?? [];
    list.push(r.handle);
    handlesByCol.set(r.collection_id, list);
  }

  return rows.map((row) => ({
    id: row.id,
    handle: row.handle,
    title: row.title,
    description: row.description,
    featuredImage: row.featured_image_url
      ? { url: row.featured_image_url, altText: row.featured_image_alt || row.title }
      : null,
    productHandles: handlesByCol.get(row.id) ?? [],
  }));
}

export async function queryCollectionWithProducts(
  handle: string
): Promise<{ collection: Collection; products: Product[] } | null> {
  const [colRows] = await pool.query<CollectionRow[]>(
    "SELECT * FROM collections WHERE handle = ? LIMIT 1",
    [handle]
  );
  const colRow = colRows[0];
  if (!colRow) return null;

  const [prodRows] = await pool.query<ProductRow[]>(
    `SELECT p.*
     FROM products p
     JOIN collection_products cp ON cp.product_id = p.id
     WHERE cp.collection_id = ?
     ORDER BY cp.sort_order ASC`,
    [colRow.id]
  );
  const products = await hydrateProducts(prodRows);

  return {
    collection: {
      id: colRow.id,
      handle: colRow.handle,
      title: colRow.title,
      description: colRow.description,
      featuredImage: colRow.featured_image_url
        ? { url: colRow.featured_image_url, altText: colRow.featured_image_alt || colRow.title }
        : null,
      productHandles: products.map((p) => p.handle),
    },
    products,
  };
}

export async function querySearch(q: string): Promise<{
  products: Product[];
  articles: Article[];
}> {
  const like = `%${q.trim()}%`;
  const [prodRows] = await pool.query<ProductRow[]>(
    `SELECT * FROM products
     WHERE title LIKE ? OR vendor LIKE ? OR description LIKE ?
     ORDER BY COALESCE(bestseller_rank, 999) ASC`,
    [like, like, like]
  );
  const products = await hydrateProducts(prodRows);

  const [artRows] = await pool.query<ArticleRow[]>(
    `SELECT * FROM articles WHERE title LIKE ? OR excerpt LIKE ? ORDER BY published_at DESC`,
    [like, like]
  );
  const articles = artRows.map(mapArticleRow);
  return { products, articles };
}

interface ArticleRow extends RowDataPacket {
  id: string;
  slug: string;
  title: string;
  published_at: Date | string;
  excerpt: string;
  content_json: string | string[];
  image_url: string | null;
  image_alt: string | null;
}

function mapArticleRow(row: ArticleRow): Article {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    publishedAt:
      row.published_at instanceof Date
        ? row.published_at.toISOString()
        : String(row.published_at),
    excerpt: row.excerpt,
    content: parseJsonField<string[]>(row.content_json),
    image: row.image_url ? { url: row.image_url, altText: row.image_alt || row.title } : null,
  };
}

export async function queryArticles(): Promise<Article[]> {
  const [rows] = await pool.query<ArticleRow[]>(
    "SELECT * FROM articles ORDER BY published_at DESC"
  );
  return rows.map(mapArticleRow);
}

export async function queryArticleBySlug(slug: string): Promise<Article | null> {
  const [rows] = await pool.query<ArticleRow[]>(
    "SELECT * FROM articles WHERE slug = ? LIMIT 1",
    [slug]
  );
  return rows[0] ? mapArticleRow(rows[0]) : null;
}

interface PageRow extends RowDataPacket {
  slug: string;
  eyebrow: string | null;
  title: string;
  paragraphs_json: string | string[];
  is_contact: number;
}

export async function queryPageBySlug(slug: string): Promise<StaticPage | null> {
  const [rows] = await pool.query<PageRow[]>(
    "SELECT * FROM pages WHERE slug = ? LIMIT 1",
    [slug]
  );
  const row = rows[0];
  if (!row) return null;
  return {
    slug: row.slug,
    eyebrow: row.eyebrow ?? undefined,
    title: row.title,
    paragraphs: parseJsonField<string[]>(row.paragraphs_json),
    isContact: Boolean(row.is_contact),
  };
}

// --- Cart & Checkout Queries ---

interface CartRow extends RowDataPacket {
  id: string;
  note: string;
}

interface CartItemJoinedRow extends RowDataPacket {
  line_id: number;
  variant_id: string;
  quantity: number;
  variant_title: string;
  price: number;
  product_id: string;
  handle: string;
  product_title: string;
  image_url: string | null;
}

export async function getOrCreateCart(cartId?: string): Promise<CartDto> {
  let resolvedId = cartId;
  let note = "";

  if (resolvedId) {
    const [existing] = await pool.query<CartRow[]>(
      "SELECT id, note FROM carts WHERE id = ? LIMIT 1",
      [resolvedId]
    );
    if (existing[0]) {
      note = existing[0].note || "";
    } else {
      resolvedId = undefined;
    }
  }

  if (!resolvedId) {
    resolvedId = `cart_${crypto.randomUUID()}`;
    await pool.query("INSERT INTO carts (id, note) VALUES (?, ?)", [resolvedId, ""]);
  }

  const [itemRows] = await pool.query<CartItemJoinedRow[]>(
    `SELECT
       ci.id AS line_id,
       ci.variant_id,
       ci.quantity,
       pv.title AS variant_title,
       pv.price,
       p.id AS product_id,
       p.handle,
       p.title AS product_title,
       (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.sort_order ASC LIMIT 1) AS image_url
     FROM cart_items ci
     JOIN product_variants pv ON pv.id = ci.variant_id
     JOIN products p ON p.id = pv.product_id
     WHERE ci.cart_id = ?
     ORDER BY ci.id ASC`,
    [resolvedId]
  );

  const items: CartItemDto[] = itemRows.map((row) => ({
    key: String(row.line_id),
    lineId: String(row.line_id),
    variantId: row.variant_id,
    productId: row.product_id,
    handle: row.handle,
    title: row.product_title,
    variantTitle: row.variant_title === "Default Title" ? "" : row.variant_title,
    price: row.price,
    quantity: row.quantity,
    image: row.image_url,
    url: `/products/${row.handle}`,
  }));

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return {
    id: resolvedId,
    items,
    note,
    itemCount,
    totalPrice,
  };
}

export async function addCartLine(
  cartId: string | undefined,
  variantId: string,
  quantity: number
): Promise<CartDto> {
  const cart = await getOrCreateCart(cartId);
  const qty = Math.max(1, quantity);

  await pool.query(
    `INSERT INTO cart_items (cart_id, variant_id, quantity)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
    [cart.id, variantId, qty]
  );

  return getOrCreateCart(cart.id);
}

export async function updateCartLine(
  cartId: string,
  lineId: string,
  quantity: number
): Promise<CartDto> {
  const numericLine = Number(lineId);
  if (quantity <= 0) {
    await pool.query("DELETE FROM cart_items WHERE cart_id = ? AND id = ?", [
      cartId,
      numericLine,
    ]);
  } else {
    await pool.query(
      "UPDATE cart_items SET quantity = ? WHERE cart_id = ? AND id = ?",
      [quantity, cartId, numericLine]
    );
  }
  return getOrCreateCart(cartId);
}

export async function updateCartNote(cartId: string, note: string): Promise<CartDto> {
  await pool.query("UPDATE carts SET note = ? WHERE id = ?", [note, cartId]);
  return getOrCreateCart(cartId);
}

export async function checkoutCart(
  cartId: string,
  customerEmail?: string
): Promise<{ orderNumber: string; totalPrice: number; itemCount: number }> {
  const cart = await getOrCreateCart(cartId);
  if (cart.items.length === 0) {
    throw new Error("Cannot checkout an empty cart");
  }

  const orderId = `ord_${crypto.randomUUID()}`;
  const orderNumber = `FNZ-${Math.floor(100000 + Math.random() * 900000)}`;

  await pool.query(
    `INSERT INTO orders (id, order_number, cart_id, customer_email, note, total_price, currency_code, items_json)
     VALUES (?, ?, ?, ?, ?, ?, 'USD', ?)`,
    [
      orderId,
      orderNumber,
      cart.id,
      customerEmail || null,
      cart.note,
      cart.totalPrice,
      JSON.stringify(cart.items),
    ]
  );

  await pool.query("DELETE FROM cart_items WHERE cart_id = ?", [cart.id]);
  await pool.query("UPDATE carts SET note = '' WHERE id = ?", [cart.id]);

  return {
    orderNumber,
    totalPrice: cart.totalPrice,
    itemCount: cart.itemCount,
  };
}

export async function upsertNewsletterSubscriber(
  email: string,
  tags: string[]
): Promise<void> {
  await pool.query<ResultSetHeader>(
    `INSERT INTO newsletter_subscribers (email, tags_json)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE tags_json = VALUES(tags_json)`,
    [email, JSON.stringify(tags)]
  );
}

export async function saveContactMessage(input: {
  name: string;
  email: string;
  phone?: string;
  message: string;
}): Promise<number> {
  const [res] = await pool.query<ResultSetHeader>(
    `INSERT INTO contact_messages (name, email, phone, message) VALUES (?, ?, ?, ?)`,
    [input.name, input.email, input.phone || null, input.message]
  );
  return res.insertId;
}
