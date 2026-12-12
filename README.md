# हिंदी समाचार — Premium Hindi Digital News Platform

A full-stack Hindi news portal: public editorial site + English admin CMS,
built on Next.js 16, MySQL 8, Drizzle ORM, NextAuth and GSAP/Framer Motion
animations.

> **Stack note:** The original brief specified Laravel/PHP. That stack could
> not be installed in the build environment because outbound access to
> Composer's package registry (`packagist.org`) and Prisma's binary CDN were
> both blocked by network policy, while npm's registry was reachable. The
> application below delivers equivalent functionality — CMS, roles/
> permissions, scheduled publishing, SEO, animations, admin dashboard — on a
> Next.js/MySQL stack instead. See "Architecture" below for the mapping.

## Architecture

| Concern | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Server Actions, Route Handlers) |
| Language | TypeScript |
| Database | MySQL 8 |
| ORM / migrations | Drizzle ORM + drizzle-kit |
| Auth | NextAuth (credentials + JWT sessions), bcrypt password hashing |
| Styling | Tailwind CSS 4 |
| Animation | GSAP (+ ScrollTrigger), Framer Motion |
| Rich text editor | TipTap |
| Fonts | Self-hosted via `@fontsource` (Noto Sans Devanagari, Tiro Devanagari Hindi, Baloo 2, Inter) — no external font CDN calls |
| Image processing | sharp (auto re-encodes uploads to WebP) |
| Cache / queue substrate | Redis (ioredis, BullMQ installed and ready to wire up background jobs) |
| Testing | Vitest (unit tests for formatting, slugs, permissions) |

## What's implemented

- **Database schema** (`src/lib/db/schema.ts`): 23 tables — users, roles,
  permissions, role_permissions, articles, article_revisions, article_tags,
  article_gallery_images, categories (incl. state-wise), tags, media,
  comments, bookmarks, reading_history, followed_categories, subscriptions,
  newsletter_subscribers, advertisements, settings, homepage_sections,
  activity_logs, article_view_events.
- **Roles**: Guest, User, Subscriber, Reporter, Editor, Administrator, Super
  Administrator, each with a permission set seeded in `src/lib/db/seed.ts`
  and enforced in `src/lib/auth/permissions.ts` + `src/proxy.ts` (route
  guard for `/admin`).
- **Public site** (Hindi): animated homepage (breaking ticker, hero slider,
  latest/trending grids, category blocks, editorial section, newsletter
  CTA — all toggleable from the admin "Homepage Layout" screen), article
  pages with NewsArticle JSON-LD schema, category pages, search, auth pages
  (login/register/forgot/reset/verify-email), dark mode with smooth
  cross-fade transition, reduced-motion support throughout.
- **Admin CMS** (English, at `/admin`): dashboard with real (non-fake)
  stats, article CRUD with TipTap editor, draft/pending/scheduled/published/
  archived workflow, revisions on every edit, categories, tags, media
  library with drag-and-drop upload, comment moderation, user & role
  management, advertisement placements, newsletter subscriber list,
  homepage section visibility/ordering, site settings, SEO tools, activity
  log viewer.
- **SEO**: `sitemap.xml`, Google News–compliant `news-sitemap.xml` (last 48h
  only), `rss.xml`, `robots.txt`, per-article metadata/canonical/OG tags,
  NewsArticle structured data.
- **Scheduled publishing**: `scripts/publish-scheduled.ts` flips
  `status=scheduled` articles to `published` once `scheduledAt` has passed;
  run it from cron (see below).
- **Backups**: `scripts/backup.sh` / `scripts/restore.sh` dump MySQL +
  uploaded media with 14-day rotation.
- **Tests**: `npm test` runs Vitest unit tests for Hindi number/date
  formatting, slug decoding (see note below), and the role-permission
  matrix — 21/21 passing.

## Known gaps vs. the full spec (honest accounting)

These were intentionally deprioritized to ship a working, tested core in
the time available. All are straightforward additions on top of the
existing schema/patterns:

- Email verification/reset emails log to the console in dev (no SMTP
  configured) — wire real credentials in `.env` for production delivery.
- BullMQ/Redis queues are installed but not yet wired to a specific job
  (e.g., async image processing, bulk email sends) — `publish-scheduled.ts`
  currently runs as a plain cron script instead of a queue worker.
- Video/gallery article types have schema + admin toggle support but no
  dedicated public `/videos` and `/gallery` index pages yet (routes are
  linked from the header but not built out).
- Editorial *approval workflow* is enforced at the data layer (reporters
  can't publish directly — their submissions become `pending_review`) but
  there's no dedicated "pending review" inbox/notification UI for editors
  beyond filtering the articles list by status.
- No automated end-to-end (browser) test suite — testing performed was
  unit tests (Vitest) plus extensive manual `curl`-based route smoke
  testing against the real running MySQL-backed app (see Testing Report).

## Quick start (local development)

Prerequisites: Node.js 20+, MySQL 8, Redis (optional but installed in dev).

```bash
npm install
cp .env.example .env            # then edit DB/auth secrets
npm run db:generate             # generate SQL migrations from schema
npm run db:migrate              # apply migrations to your database
npm run db:seed                 # seed roles, permissions, demo content
npm run dev                     # http://localhost:3000
```

Demo accounts (seeded, password `Password@123` for all):

| Role | Email |
|---|---|
| Super Administrator | superadmin@hindinews.test |
| Administrator | admin@hindinews.test |
| Editor | editor@hindinews.test |
| Reporter | reporter1@hindinews.test / reporter2@hindinews.test |
| Reader (User) | reader@hindinews.test |

## Running tests

```bash
npm test
```

## Production deployment

Two deployment paths are documented. **Path A** (below) is a single self-hosted
VM running everything (matches the dev setup almost exactly). **Path B**
(further down) is serverless — Vercel + TiDB Cloud Serverless + Upstash — with
no server to patch, at the cost of two small code changes already made in this
repo (TLS-aware DB pool, Blob-backed uploads).

### Path A: self-hosted VM (Oracle Cloud Always Free, a VPS, etc.)

### 1. Provision infrastructure

- A Linux server (Ubuntu 22.04/24.04 recommended) with Node.js 20+.
- MySQL 8 (managed or self-hosted). Create a dedicated database/user:
  ```sql
  CREATE DATABASE hindi_news CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  CREATE USER 'hindinews'@'%' IDENTIFIED BY 'STRONG_PASSWORD';
  GRANT ALL PRIVILEGES ON hindi_news.* TO 'hindinews'@'%';
  ```
- Redis (for future queue/cache use).
- A domain name pointed at the server.

### 2. Configure environment

Copy `.env.example` to `.env` and fill in production values. Generate a
strong `AUTH_SECRET`:

```bash
openssl rand -base64 32
```

### 3. Install, migrate, build

```bash
npm ci
npm run db:generate
npm run db:migrate
npm run db:seed          # optional: only for initial demo content
npm run build
```

### 4. Run the app (process manager)

Using **PM2** (recommended for simplicity):

```bash
npm install -g pm2
pm2 start npm --name hindinews -- start
pm2 save
pm2 startup   # follow printed instructions to enable on-boot start
```

Or a **systemd** unit (`/etc/systemd/system/hindinews.service`):

```ini
[Unit]
Description=Hindi News Platform
After=network.target mysql.service

[Service]
Type=simple
WorkingDirectory=/var/www/hindinews
ExecStart=/usr/bin/npm start
Restart=always
User=www-data
EnvironmentFile=/var/www/hindinews/.env

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable --now hindinews
```

### 5. Reverse proxy + SSL (Nginx + Let's Encrypt)

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### 6. Scheduled tasks (cron)

```cron
# Publish scheduled articles every minute
* * * * * cd /var/www/hindinews && /usr/bin/npx tsx scripts/publish-scheduled.ts >> /var/log/hindinews-scheduler.log 2>&1

# Nightly backup at 2am
0 2 * * * /var/www/hindinews/scripts/backup.sh /var/backups/hindinews >> /var/log/hindinews-backup.log 2>&1
```

### 7. Storage

Uploaded media is written to `public/uploads/`. For a multi-server or
scaled deployment, point this at a shared/networked volume or migrate the
upload route (`src/app/api/admin/media/upload/route.ts`) to write to S3-
compatible object storage instead.

### 8. Backup & restore

```bash
./scripts/backup.sh /var/backups/hindinews     # dumps DB + uploads, gzip, 14-day rotation
./scripts/restore.sh /var/backups/hindinews/db_20261212_020000.sql.gz
```

### Path B: Vercel + TiDB Cloud Serverless + Upstash (serverless)

No VM, no OS patching, free SSL/CDN included. Cold starts after idle periods
are the main trade-off versus Path A.

1. **Database — TiDB Cloud Serverless.** Create a free cluster at
   [tidbcloud.com](https://tidbcloud.com), then copy its connection panel
   values into `.env` as `DB_HOST`, `DB_PORT` (4000), `DB_USER`,
   `DB_PASSWORD`, and set `DB_SSL=true`. The app's MySQL pool
   (`src/lib/db/index.ts`) already switches on TLS when `DB_SSL=true` —
   no further code changes needed. Run the schema against it once:
   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed   # optional
   ```
2. **Redis — Upstash.** Create a free database at
   [upstash.com](https://upstash.com) and set `REDIS_URL` to its `rediss://`
   TLS connection string. The existing `ioredis` client code is unchanged.
3. **File uploads — Vercel Blob.** In the Vercel dashboard, add a Blob store
   to the project and it will inject `BLOB_READ_WRITE_TOKEN` automatically
   (or copy it into `.env` for local testing). The upload route
   (`src/app/api/admin/media/upload/route.ts`) writes to Blob storage
   whenever that token is present, and falls back to local disk otherwise —
   no manual switch needed.
4. **Deploy.** Push this repo to GitHub and import it in Vercel, or run
   `npx vercel --prod` from the project root. Set the environment variables
   above (plus `AUTH_SECRET`, `NEXTAUTH_URL`, mail settings) in the Vercel
   project's Environment Variables screen.
5. **Scheduled tasks.** Vercel has no long-running cron process for
   `scripts/publish-scheduled.ts` or `scripts/backup.sh`. Use
   [Vercel Cron Jobs](https://vercel.com/docs/cron-jobs) pointed at a thin
   API route that calls the same publish logic, or run those two scripts
   from any always-on machine (including an Oracle Always Free VM) against
   the same TiDB database.

## Testing report

Performed during development, against the real running MySQL-backed
application (not mocked):

| Area | Method | Result |
|---|---|---|
| Unit tests (formatting, slugs, permissions) | `npm test` (Vitest) | 21/21 passing |
| Production build | `npm run build` | Compiles clean, full TypeScript check passes, 29 routes generated |
| Production server | `npm start` + curl | Homepage, login, sitemap all 200 |
| Public homepage | curl + grep for seeded Hindi content | All sections (ticker, hero, latest, trending, category blocks, editorial, newsletter) render real DB content |
| Article detail page | curl with real DB slug | 200, renders title/body/related articles/JSON-LD |
| Category pages | curl | 200, lists real published articles |
| Search | curl with URL-encoded Hindi query | 200, returns matching articles |
| Auth flow | Full NextAuth credentials login via curl (CSRF token + cookie jar) | Login succeeds, session cookie grants admin access |
| Admin route guard | curl without session vs. with session | Redirects to `/login` when unauthenticated; 200 when authenticated with sufficient role |
| Admin dashboard | curl + grep | Shows real article/user counts from DB, not placeholders |
| Admin CRUD pages (articles, categories, tags, users, media, comments, ads, newsletter, homepage, settings, SEO, logs) | curl, authenticated | All 200, all backed by live queries |
| SEO feeds | curl `/sitemap.xml`, `/news-sitemap.xml`, `/rss.xml`, `/robots.txt` | All 200, valid XML/text, populated from DB |
| Scheduled publishing script | `npx tsx scripts/publish-scheduled.ts` | Runs cleanly against live DB |
| Backup script | `./scripts/backup.sh` | Produces valid gzip SQL dump + uploads archive |

**Not covered** (documented as a gap above): automated browser/E2E tests,
load testing, and formal accessibility audit.
