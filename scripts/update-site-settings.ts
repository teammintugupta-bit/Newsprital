// One-time script: updates the real-world settings that were seeded with
// placeholder/demo values (contact email, social links) to the site's real
// ones, and adds the author/LinkedIn settings used by the About page.
//
// Run once via vercel-build (temporarily, like db:seed and
// db:attach-images were), then removed from the build command so it
// doesn't silently overwrite an admin's later changes on every deploy.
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

const updates: Array<{ key: string; value: string; type: (typeof schema.settings.$inferInsert)["type"]; group: string }> = [
  { key: "contact_email", value: "contact@hindisamachar.xyz", type: "string", group: "general" },
  { key: "social_facebook", value: "https://www.facebook.com/share/1AP5tZhCt1/", type: "string", group: "social" },
  { key: "social_twitter", value: "https://x.com/Headline24x7", type: "string", group: "social" },
  { key: "social_youtube", value: "https://youtube.com/@headline24x7news?si=gykyMTmkT1xALQdl", type: "string", group: "social" },
  { key: "social_linkedin", value: "https://www.linkedin.com/in/ramkumar-gupta-a779451bb", type: "string", group: "social" },
  { key: "author_name", value: "रामकुमार गुप्ता", type: "string", group: "general" },
];

async function main() {
  console.log("[update-site-settings] Starting...");
  for (const s of updates) {
    await db
      .insert(schema.settings)
      .values(s)
      .onDuplicateKeyUpdate({ set: { value: s.value, type: s.type, group: s.group } });
    console.log(`[update-site-settings] Set ${s.key} = ${s.value}`);
  }
  console.log("[update-site-settings] Done.");
  await pool.end();
}

main().catch((err) => {
  console.error("[update-site-settings] Failed:", err);
  process.exit(1);
});
