// One-time script: inserts a media row for each of the original category
// illustrations in public/images/articles/, then attaches one to every
// published seed article (matched by category) via featuredImageId.
//
// Run once via vercel-build (temporarily, like db:seed was), then removed
// from the build command so it doesn't re-run on every deploy.
import "dotenv/config";
import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import { eq, isNull } from "drizzle-orm";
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

// category nameEn -> illustration key (matches public/images/articles/<key>.svg)
const categoryToImage: Record<string, string> = {
  Politics: "politics",
  Business: "business",
  Sports: "sports",
  Entertainment: "entertainment",
  Technology: "technology",
  Education: "education",
  Health: "health",
  Lifestyle: "lifestyle",
  World: "world",
  National: "national",
};

async function main() {
  console.log("[attach-seed-images] Starting...");

  const categories = await db.select().from(schema.categories);
  const existingMedia = await db.select().from(schema.media);

  const mediaIdByKey: Record<string, number> = {};
  for (const [, key] of Object.entries(categoryToImage)) {
    const url = `/images/articles/${key}.svg`;
    const found = existingMedia.find((m) => m.url === url);
    if (found) {
      mediaIdByKey[key] = found.id;
      continue;
    }
    const [result] = await db.insert(schema.media).values({
      fileName: `${key}.svg`,
      path: url,
      url,
      mimeType: "image/svg+xml",
      type: "image",
      size: 0,
      width: 1200,
      height: 675,
      altText: `${key} illustration`,
    });
    mediaIdByKey[key] = result.insertId;
    console.log(`[attach-seed-images] Created media row for ${key} -> id ${result.insertId}`);
  }

  const articles = await db
    .select({ id: schema.articles.id, categoryId: schema.articles.categoryId, featuredImageId: schema.articles.featuredImageId })
    .from(schema.articles);

  let updated = 0;
  for (const a of articles) {
    if (a.featuredImageId) continue; // already has an image, don't overwrite
    const cat = categories.find((c) => c.id === a.categoryId);
    const imageKey = cat ? categoryToImage[cat.nameEn] : undefined;
    const mediaId = imageKey ? mediaIdByKey[imageKey] : undefined;
    if (!mediaId) continue;
    await db.update(schema.articles).set({ featuredImageId: mediaId }).where(eq(schema.articles.id, a.id));
    updated++;
  }

  console.log(`[attach-seed-images] Attached images to ${updated} article(s).`);
  await pool.end();
}

main().catch((err) => {
  console.error("[attach-seed-images] Failed:", err);
  process.exit(1);
});
