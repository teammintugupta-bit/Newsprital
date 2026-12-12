import "dotenv/config";
import { defineConfig } from "drizzle-kit";

const useSsl = process.env.DB_SSL === "true";

export default defineConfig({
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "mysql",
  dbCredentials: {
    host: process.env.DB_HOST ?? "127.0.0.1",
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? "hindinews",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME ?? "hindi_news",
    // TiDB Cloud Serverless (and most hosted MySQL) require TLS.
    ...(useSsl ? { ssl: { rejectUnauthorized: true } } : {}),
  },
});
