/**
 * Flips any article whose status is "scheduled" and whose scheduledAt
 * time has passed into "published". Intended to run every minute via
 * cron or a system-level scheduler (see README "Scheduled Tasks").
 *
 * Usage: npx tsx scripts/publish-scheduled.ts
 */
import "dotenv/config";
import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import { and, eq, lte } from "drizzle-orm";
import * as schema from "../src/lib/db/schema";

async function main() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST ?? "127.0.0.1",
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? "hindinews",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME ?? "hindi_news",
  });
  const db = drizzle(pool, { schema, mode: "default" });

  const due = await db
    .select({ id: schema.articles.id, title: schema.articles.title })
    .from(schema.articles)
    .where(and(eq(schema.articles.status, "scheduled"), lte(schema.articles.scheduledAt, new Date())));

  for (const article of due) {
    await db
      .update(schema.articles)
      .set({ status: "published", publishedAt: new Date() })
      .where(eq(schema.articles.id, article.id));
    console.log(`Published scheduled article #${article.id}: ${article.title}`);
  }

  if (due.length === 0) console.log("No scheduled articles due for publishing.");
  await pool.end();
}

main().catch((err) => {
  console.error("publish-scheduled failed:", err);
  process.exit(1);
});
