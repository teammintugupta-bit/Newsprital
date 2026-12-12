// Runs automatically on Vercel via the "vercel-build" package.json script
// (Vercel always prefers vercel-build over build when present). This makes
// deploys self-contained: no manual SQL console step is needed to stand up
// the schema on a fresh TiDB Cloud / hosted MySQL database.
//
// 1. Connects without selecting a database and creates DB_NAME if missing
//    (drizzle-kit's migrate command requires the target database to exist).
// 2. Runs `drizzle-kit migrate` to apply every migration in ./drizzle.
//
// Safe to run on every deploy: CREATE DATABASE IF NOT EXISTS is a no-op once
// the database exists, and drizzle-kit tracks which migrations already ran.
import mysql from "mysql2/promise";
import { execSync } from "node:child_process";

const {
  DB_HOST = "127.0.0.1",
  DB_PORT = "3306",
  DB_USER = "hindinews",
  DB_PASSWORD = "",
  DB_NAME = "hindi_news",
  DB_SSL,
} = process.env;

async function ensureDatabase() {
  const conn = await mysql.createConnection({
    host: DB_HOST,
    port: Number(DB_PORT),
    user: DB_USER,
    password: DB_PASSWORD,
    ...(DB_SSL === "true" ? { ssl: { minVersion: "TLSv1.2" } } : {}),
  });
  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await conn.end();
  console.log(`[ensure-db-and-migrate] Database \`${DB_NAME}\` is ready.`);
}

async function main() {
  try {
    await ensureDatabase();
  } catch (err) {
    console.warn(
      "[ensure-db-and-migrate] Could not reach the database to pre-create it " +
        "(it may already exist, or credentials aren't set yet). Continuing to migrate:",
      err.message
    );
  }
  execSync("npx drizzle-kit migrate", { stdio: "inherit" });
}

main().catch((err) => {
  console.error("[ensure-db-and-migrate] Failed:", err);
  process.exit(1);
});
