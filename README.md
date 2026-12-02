# RomeIT — Refurbished MacBooks & High-End Laptops

Full-stack e-commerce: Next.js 15 + Tailwind v4 storefront, Go API, Postgres.

## Run it

**1. Backend (API + database):**

First copy `.env.example` to `.env` and fill in the passwords/secret (`.env` is git-ignored):

```bash
cp .env.example .env
```

Then:

```bash
docker compose up --build
```

Starts Postgres and the Go API on http://localhost:8080. On first run it
migrates the schema, seeds the catalog (12 models, colour variants, placeholder
images, starting stock), and serves variant images at `/images/...`.

**2. Storefront + admin:**

```bash
npm install
npm run dev
```

Open http://localhost:3000 — storefront pulls live stock/images from the API
(and falls back to the built-in static catalog if the API is down).

**3. Admin panel:** http://localhost:3000/admin

Log in with `ADMIN_USER` / `ADMIN_PASSWORD` from your `.env`.

## How stock works (the Back Market model)

- **Catalog models** (e.g. "MacBook Air 13″ M2") are created once, in *Catalog & variants*.
- **Colour variants** (e.g. "Midnight") are added once with photos — those photos
  become the permanent archive for that colour.
- **Daily stock intake** (*Stock intake* tab): pick model → colour, type serial /
  battery % / grade for each arriving unit. **No images needed, ever again.**
  Units appear on the storefront immediately with live "N in stock" counts.
- Selling: *Mark sold* on a unit; the storefront count drops, and out-of-stock
  models show "more incoming" with add-to-cart disabled.

## Architecture

```
app/                 Next.js storefront + /admin panel
components/          UI components (cart, quiz, variant gallery…)
lib/products.js      Static fallback catalog (KES) + quiz scores
lib/api.js           Server-side API client with static fallback
lib/adminApi.js      Browser API client for the admin panel
api/                 Go API (stdlib net/http + pgx)
  migrations.go      Schema: models → variants → variant_images, units
  handlers_*.go      Public catalog + authed admin endpoints
  seed.go            First-run catalog seed + generated placeholder images
docker-compose.yml   Postgres 16 + API, volumes for data & uploads
```

Auth: single admin from env (`ADMIN_USER` / `ADMIN_PASSWORD`), HMAC-signed
HttpOnly session cookie (`SESSION_SECRET`), 12-hour expiry, CORS locked to the
frontend origin.

API surface: `GET /api/products[/{slug}]`, `GET /images/…`, and under
`/api/admin`: `login/logout/me`, `summary`, `models` (GET/POST),
`variants` (POST multipart), `units` (GET/POST, PATCH `/units/{id}`).

## Environment

- `NEXT_PUBLIC_API_URL` — API base for the frontend (default http://localhost:8080)
- API: `DATABASE_URL`, `PORT`, `UPLOAD_DIR`, `FRONTEND_ORIGIN`, `ADMIN_USER`,
  `ADMIN_PASSWORD`, `SESSION_SECRET`, `SEED`

## Later

Checkout + M-Pesa payments, order management, real product photography
(replace seeded placeholders via the variant form), customer accounts.
