# Architecture

Fine Furniture is a catalogue website for a furniture shop in Debre Markos, Ethiopia.
It runs as one Cloudflare Worker: the same process serves the HTML shell, injects
per-route SEO metadata, answers the JSON API and serves static assets.

## Request flow

```text
Browser / crawler
      |
      v
Cloudflare Worker (worker.js)
      |
      +-- /api/*        -> src/api.js  -> src/db.js -> D1 (SQLite)
      +-- /media/*      -> R2 bucket (uploaded photos)
      +-- /assets/*     -> static assets (CSS, JS, photos, fonts)
      +-- /sitemap.xml  -> built from D1 on each request
      +-- /robots.txt   -> static text, points at the sitemap
      +-- everything else -> public/index.html with route-specific <head>
```

`worker.js` is the only entry point. It reads the route, fetches the product (if
any) from D1, replaces the title, description, canonical, Open Graph, Twitter and
JSON-LD tags in the HTML shell, then returns the page. The browser scripts then
take over and render the interactive views.

## Why these choices

**Cloudflare Workers + D1.** The shop needs a fast site with no server to maintain.
Workers run close to the visitor, and D1 is a managed SQLite database that needs no
connection pool or separate host. The free tier covers a shop of this size.

**No front-end framework.** The pages are mostly text and photos. Plain ES modules
keep the bundle at about 60 kB gzipped, with no hydration step and no build-time
framework lock-in. The client code is split by view (`views-home.js`, `views-shop.js`,
…) and concatenated into one deferred file by `tools/build.mjs`.

**Server-rendered metadata, client-rendered body.** Search engines and link previews
need real titles and descriptions. The Worker injects them into the HTML shell for
every route, including product pages, so a crawler sees the correct page without
running JavaScript. The interactive part stays in the browser.

**Prices in the catalogue, not in the API.** The gallery is curated in
`src/showcase.js` and seeded into D1. Only pieces with a real price from the shop
are published; everything else stays a draft and is not listed, linked or put in the
sitemap. There is no cart or checkout: customers call or visit.

**Security in layers.** Passwords are hashed with PBKDF2-SHA256 and a per-account
salt. Session cookies are HttpOnly, SameSite-scoped and stored in D1 only as a
SHA-256 digest. State-changing API calls must come from the same origin. Every
response carries HSTS, `nosniff`, `DENY` framing and a strict Content Security
Policy; the JSON-LD blocks are allowed by per-response hashes, so no inline script
runs without one.

**Caching by file type.** Gallery photos and fonts are immutable for a year. CSS and
JS are cached for a week with stale-while-revalidate, and their URLs carry a content
hash from the build. HTML is `no-cache` so a deploy is visible at once.

## Data model

D1 holds the catalogue (`products`), customer accounts (`users`, `user_sessions`,
`password_resets`), saved pieces (`wishlist`, `recent_views`, `compare`), rate-limit
counters (`rate`) and a small `meta` table for the schema and gallery versions.
`src/db.js` owns the schema, the seed and every SQL statement; all values are bound.

## Build pipeline

`tools/build.mjs` does three things:

1. Concatenates the CSS sources and minifies them into `public/assets/css/site.min.css`.
2. Concatenates the browser scripts and minifies them into `public/assets/js/site.min.js`.
3. Bundles `worker.js` and its `src/` imports into `dist/worker.js` with esbuild.

It then writes a short content hash into the asset URLs in `public/index.html`, so a
new deploy never serves a stale script. The build output is committed, and CI checks
that it matches the source.

## Testing

- `tools/check.mjs` runs production checks: JavaScript syntax, HTML asset links,
  only priced pieces published, image variants present, image size limit, manifest.
- `tests/*.test.mjs` use Node's built-in test runner for the pure logic: input
  validation, password hashing, cookie flags, open-redirect protection and the
  catalogue invariants.
- `.github/workflows/ci.yml` runs the build and both test layers on every push and
  pull request.

## Known trade-offs

- The Worker keeps a small in-memory cache of product metadata (60 seconds). It is
  per isolate, so a price change can take up to a minute to show on a warm isolate.
- Google sign-in and password-reset email stay hidden until their secrets are set.
- There is no admin interface. The catalogue is changed in `src/showcase.js` and
  deployed, which keeps the public attack surface small.
