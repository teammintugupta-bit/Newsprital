import "server-only";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";

declare global {
  // eslint-disable-next-line no-var
  var __mysqlPool: mysql.Pool | undefined;
}

// Hosted MySQL-compatible providers (TiDB Cloud Serverless, PlanetScale, etc.)
// require TLS on every connection. Set DB_SSL=true (TiDB Cloud's connection
// panel gives you this plus the host/port/user/password to use below) to
// turn it on; local/dev MySQL over loopback is unaffected when it's unset.
const useSsl = process.env.DB_SSL === "true";

const pool =
  global.__mysqlPool ??
  mysql.createPool({
    host: process.env.DB_HOST ?? "127.0.0.1",
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? "hindinews",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME ?? "hindi_news",
    waitForConnections: true,
    connectionLimit: 10,
    maxIdle: 10,
    idleTimeout: 60000,
    queueLimit: 0,
    enableKeepAlive: true,
    // TiDB Cloud Serverless (and most hosted MySQL) terminate TLS with a
    // public CA, so the default trust store is enough — no custom CA file
    // needed. For local/dev (loopback-only) connections this stays off.
    ...(useSsl ? { ssl: { minVersion: "TLSv1.2" as const } } : {}),
  });

if (process.env.NODE_ENV !== "production") {
  global.__mysqlPool = pool;
}

export const db = drizzle(pool, { schema, mode: "default" });
export type DB = typeof db;
