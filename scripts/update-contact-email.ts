// One-time script: the "contact_email" setting in production still held a
// stale placeholder ("contact@inglobe.news" — old brand spelling, wrong
// TLD) even though every page's code fallback was already updated to
// contact@ingloble.com. An earlier attempt to fix this via
// update-site-settings.ts updated the other settings in that batch (social
// links, author name) but this key was apparently set independently by an
// admin at some point and never corrected. Run once via vercel-build
// (temporarily, same pattern as update-site-settings.ts and
// update-site-name.ts), then removed from the build command so it doesn't
// silently overwrite an admin's later changes on every deploy.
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
  console.log("[update-contact-email] Starting...");
  await db
    .insert(schema.settings)
    .values({ key: "contact_email", value: "contact@ingloble.com", type: "string", group: "general" })
    .onDuplicateKeyUpdate({ set: { value: "contact@ingloble.com" } });
  console.log("[update-contact-email] Set contact_email = contact@ingloble.com");
  await pool.end();
}

main().catch((err) => {
  console.error("[update-contact-email] Failed:", err);
  process.exit(1);
});
