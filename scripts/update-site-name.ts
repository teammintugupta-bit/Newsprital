// One-time script: the "site_name" setting was seeded as "Inglobe News"
// before the site moved to ingloble.com. The brand is being renamed to
// match the new domain's spelling. Run once via vercel-build (temporarily,
// same pattern as update-site-settings.ts), then removed from the build
// command so it doesn't silently overwrite an admin's later changes.
import "dotenv/config";
import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "../src/lib/db/schema";

const pool = mysql.createPool({
  host: process.env.DB_HOST ?? "127.0.0.1",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "hindinews",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME ?? "hindi_news",
  ...(process.env.DB_SSL === "true" ? { ssl: { minVersion: "TLSv1.2" } } : {}),
});
const db = drizzle(pool, { schema, mode: "default" });

async function main() {
  console.log("[update-site-name] Starting...");
  await db
    .insert(schema.settings)
    .values({ key: "site_name", value: "Ingloble News", type: "string", group: "general" })
    .onDuplicateKeyUpdate({ set: { value: "Ingloble News" } });
  console.log("[update-site-name] Set site_name = Ingloble News");
  await pool.end();
}

main().catch((err) => {
  console.error("[update-site-name] Failed:", err);
  process.exit(1);
});
