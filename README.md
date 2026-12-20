# Motive Index

Educational research archive for **historical crime case files** and **forensic psychological analysis** — centered on a live **World Crime Monitor** with map, filters, and global news.

Built for students, academics, researchers, and scholarly readers—with content warnings, citation discipline, and an explicitly non-sensational academic design.

## Product scope

| Area | Status |
|------|--------|
| World Crime Monitor (homepage map + filters) | ✅ `/` |
| Case archive (100+ dossiers, multilingual) | ✅ `/archive` |
| Advanced search & filters | ✅ `/search` |
| Live global crime news (17 RSS regions) | ✅ `/live` |
| Deep dossiers + translated sources | ✅ case pages |
| Document library | ✅ `/documents` |
| Contributions & moderation | ✅ `/contribute`, `/admin/moderation` |
| SEO (sitemap, robots, OG) | ✅ |
| Auth, Postgres, Elasticsearch | 🔜 production phase |

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
cp .env.example .env.local
# Optional: OPENAI_API_KEY, NEXT_PUBLIC_SITE_URL, Supabase vars
npm run verify   # 75+ integration checks (resets local .data store)
npm run build
```

### Cloudflare Workers (vinext)

`next dev` / `next build` still work. To run the Cloudflare Workers build:

```bash
npm run dev:vinext      # Vite + vinext on port 3001
npm run build:vinext
npm run start:vinext    # preview the built Worker locally
npx cf auth login
npm run deploy:vinext
```

Set Worker secrets (`AUTH_SECRET`, `ADMIN_*`, `CRON_SECRET`, optional Supabase/OpenAI) in Cloudflare. `NEXT_PUBLIC_*` values must exist at build time. Daily cron is `0 12 * * *` UTC via `worker/index.ts`. Durable admin writes still need Supabase; the Workers filesystem is ephemeral.

## Primary routes

| Route | Purpose |
|-------|---------|
| `/` | **World Crime Monitor** — map, filters, news, signals |
| `/archive` | Case index with keyword/country/crime filters (URL-synced) |
| `/cases/[slug]?tab=` | Dossier: story · overview · timeline · psychology · documents · references |
| `/search` | Advanced filters (psych factors, theories, diagnosis, docs) |
| `/live` | Global crime news feed + archive revision log |
| `/monitor` | Legacy redirect → `/` |
| `/cases` | Legacy redirect → `/archive` |

### Monitor deep links

```
/?country=US&crimeCategory=serial_murder&status=unsolved
/?case=ted-bundy&tab=cases
/?tab=news
```

### Keyboard shortcuts

Press **`?`** anywhere (outside form fields) for the full list. Highlights:

- **`/`** — jump to advanced search
- **`g` `m`** — monitor · **`g` `a`** — archive · **`g` `n`** — news · **`g` `s`** — search
- **`←` `→`** — cycle case tabs on dossier pages
- **`Esc`** — close overlay / deselect map case

## APIs

| Endpoint | Description |
|----------|-------------|
| `GET /api/monitor` | Monitor payload (cases, pins, news, filters) |
| `GET /api/world-news` | Live + seed news items |
| `GET /api/cases` | Full case catalog JSON |
| `POST /api/cron/live-update` | RSS ingest pipeline (Bearer `CRON_SECRET`) |

## Architecture

- **Next.js 16** App Router + TypeScript + Tailwind
- **Leaflet** map with marker clustering + self-hosted country GeoJSON
- Local store in `.data/store.json` (seeded from `src/data/seed.ts`, `worldCases.ts`, `multilingualCases.ts`)
- Without Supabase env vars: local admin auth (`ADMIN_EMAIL` / `ADMIN_PASSWORD`)
- With Supabase: apply `supabase/schema.sql`, set `NEXT_PUBLIC_SUPABASE_*`

## Live updates

- Admin: `/admin/moderation` → **Run live update now**
- Cron: `POST /api/cron/live-update` (Vercel `vercel.json`, or Cloudflare Cron Trigger in `cloudflare.config.ts`)
- Flow: RSS → dedupe → draft case → analysis stub → moderation → publish

## Ethics

See `/about`. Core rules: victim dignity, warnings, no invented diagnoses, copyright-aware sourcing, educational disclaimer, distress resources (988).
