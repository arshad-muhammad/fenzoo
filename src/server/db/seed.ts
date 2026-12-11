import { ensureSchema, pool } from "./pool.js";
import { seedArticles, seedCollections, seedPages, seedProducts } from "./seedData.js";

export async function runSeed(): Promise<void> {
  await ensureSchema();

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    for (const col of seedCollections) {
      await conn.query(
        `INSERT INTO collections (id, handle, title, description, featured_image_url, featured_image_alt)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           description = VALUES(description),
           featured_image_url = VALUES(featured_image_url),
           featured_image_alt = VALUES(featured_image_alt)`,
        [
          col.id,
          col.handle,
          col.title,
          col.description,
          col.featuredImage?.url ?? null,
          col.featuredImage?.altText ?? null,
        ]
      );
    }

    for (const prod of seedProducts) {
      await conn.query(
        `INSERT INTO products (id, handle, title, vendor, description, available, price, compare_at_price, has_only_default_variant, bestseller_rank, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           vendor = VALUES(vendor),
           description = VALUES(description),
           available = VALUES(available),
           price = VALUES(price),
           compare_at_price = VALUES(compare_at_price),
           has_only_default_variant = VALUES(has_only_default_variant),
           bestseller_rank = VALUES(bestseller_rank)`,
        [
          prod.id,
          prod.handle,
          prod.title,
          prod.vendor,
          prod.description,
          prod.available ? 1 : 0,
          prod.price,
          prod.compareAtPrice,
          prod.hasOnlyDefaultVariant ? 1 : 0,
          prod.bestsellerRank ?? null,
          prod.createdAt,
        ]
      );

      await conn.query("DELETE FROM product_images WHERE product_id = ?", [prod.id]);
      for (let i = 0; i < prod.media.length; i++) {
        const img = prod.media[i];
        await conn.query(
          "INSERT INTO product_images (product_id, url, alt_text, sort_order) VALUES (?, ?, ?, ?)",
          [prod.id, img.url, img.altText, i]
        );
      }

      await conn.query("DELETE FROM product_options WHERE product_id = ?", [prod.id]);
      for (let i = 0; i < prod.options.length; i++) {
        const opt = prod.options[i];
        await conn.query(
          "INSERT INTO product_options (product_id, name, values_json, sort_order) VALUES (?, ?, ?, ?)",
          [prod.id, opt.name, JSON.stringify(opt.values), i]
        );
      }

      for (const variant of prod.variants) {
        await conn.query(
          `INSERT INTO product_variants (id, product_id, title, available, price, compare_at_price, options_json)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             title = VALUES(title),
             available = VALUES(available),
             price = VALUES(price),
             compare_at_price = VALUES(compare_at_price),
             options_json = VALUES(options_json)`,
          [
            variant.id,
            prod.id,
            variant.title,
            variant.available ? 1 : 0,
            variant.price,
            variant.compareAtPrice,
            JSON.stringify(variant.options),
          ]
        );
      }
    }

    await conn.query("DELETE FROM collection_products");
    for (const col of seedCollections) {
      for (let i = 0; i < col.productHandles.length; i++) {
        const handle = col.productHandles[i];
        const prod = seedProducts.find((p) => p.handle === handle);
        if (prod) {
          await conn.query(
            "INSERT INTO collection_products (collection_id, product_id, sort_order) VALUES (?, ?, ?)",
            [col.id, prod.id, i]
          );
        }
      }
    }

    for (const art of seedArticles) {
      await conn.query(
        `INSERT INTO articles (id, slug, title, published_at, excerpt, content_json, image_url, image_alt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           published_at = VALUES(published_at),
           excerpt = VALUES(excerpt),
           content_json = VALUES(content_json),
           image_url = VALUES(image_url),
           image_alt = VALUES(image_alt)`,
        [
          art.id,
          art.slug,
          art.title,
          art.publishedAt,
          art.excerpt,
          JSON.stringify(art.content),
          art.image?.url ?? null,
          art.image?.altText ?? null,
        ]
      );
    }

    for (const page of seedPages) {
      await conn.query(
        `INSERT INTO pages (slug, eyebrow, title, paragraphs_json, is_contact)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           eyebrow = VALUES(eyebrow),
           title = VALUES(title),
           paragraphs_json = VALUES(paragraphs_json),
           is_contact = VALUES(is_contact)`,
        [
          page.slug,
          page.eyebrow ?? null,
          page.title,
          JSON.stringify(page.paragraphs),
          page.isContact ? 1 : 0,
        ]
      );
    }

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// Execute when run directly via `npm run db:seed`
const isDirect = process.argv[1]?.includes("seed");
if (isDirect) {
  runSeed()
    .then(() => {
      console.log("MySQL database seeded successfully.");
      return pool.end();
    })
    .catch((err) => {
      console.error("Failed to seed MySQL database:", err);
      process.exit(1);
    });
}
