import fs from "node:fs";
import path from "node:path";
import cors from "cors";
import dotenv from "dotenv";
import express, { type NextFunction, type Request, type Response } from "express";
import next from "next";
import { pool } from "./src/server/db/pool.js";
import { adminRouter } from "./src/server/routes/admin.js";
import { contentRouter } from "./src/server/routes/content.js";

dotenv.config();

const port = Number(process.env.PORT || 3000);
const hostname = process.env.HOSTNAME || "localhost";
const hasProdBuild = fs.existsSync(path.join(process.cwd(), ".next", "BUILD_ID"));
const dev =
  process.argv.includes("--dev") ||
  (process.env.NODE_ENV !== "production" && !hasProdBuild);

const createNextApp =
  (next as unknown as { default?: typeof next.default }).default ??
  (next as unknown as typeof next.default);

const nextApp = createNextApp({ dev, hostname, port });
const nextHandler = nextApp.getRequestHandler();

async function bootstrap() {
  await nextApp.prepare();

  const app = express();

  app.use("/api", cors());
  app.use("/api", express.json());

  app.get("/api/health", async (_req, res) => {
    try {
      await pool.query("SELECT 1");
      res.json({ ok: true, database: "mysql", status: "connected" });
    } catch (err) {
      res.status(503).json({
        ok: false,
        database: "mysql",
        status: "disconnected",
        error: err instanceof Error ? err.message : "Database connection failed",
      });
    }
  });

  app.use("/api/admin", adminRouter);
  app.use("/api", contentRouter);

  // Commerce endpoints (/api/cart, /api/products, /api/collections, /api/search)
  // are handled by Next.js App Router Route Handlers powered by Shopify Storefront API.

  app.use("/api", (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    void _next;
    console.error("Express API error:", err);
    res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : "Internal server error",
    });
  });

  // Hand off all non-API routes, static assets, and RSC requests to Next.js
  app.use((req, res) => nextHandler(req, res));

  app.listen(port, () => {
    console.log(
      `FENZOO unified server (Next.js + Express + MySQL) ready at http://${hostname}:${port} [${
        dev ? "development" : "production"
      }]`
    );
  });
}

bootstrap().catch((err) => {
  console.error("Failed to start unified FENZOO server:", err);
  process.exit(1);
});
