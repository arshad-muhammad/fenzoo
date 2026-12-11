import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import mysql from "mysql2/promise";

dotenv.config();

const dbConfig = {
  host: process.env.MYSQL_HOST || "127.0.0.1",
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || "root",
  password: process.env.MYSQL_PASSWORD || "",
  database: process.env.MYSQL_DATABASE || "fenzo_holiday",
};

export const pool = mysql.createPool({
  ...dbConfig,
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: false,
  multipleStatements: true,
});

export async function ensureSchema(): Promise<void> {
  const schemaPath = path.resolve(process.cwd(), "sql", "schema.sql");
  const sql = fs.readFileSync(schemaPath, "utf8");

  // Connect without database first so CREATE DATABASE IF NOT EXISTS runs cleanly
  const bootstrapConn = await mysql.createConnection({
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    password: dbConfig.password,
    multipleStatements: true,
  });

  try {
    await bootstrapConn.query(sql);
  } finally {
    await bootstrapConn.end();
  }
}
