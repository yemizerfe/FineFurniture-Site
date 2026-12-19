<div align="center">

# Fine Furniture — Debre Markos

**A curated furniture gallery and showroom website for Fine Furniture, Debre Markos, Ethiopia.**

[![CI](https://github.com/yemizerfe/FineFurniture-Site/actions/workflows/ci.yml/badge.svg)](https://github.com/yemizerfe/FineFurniture-Site/actions/workflows/ci.yml)
[![Live site](https://img.shields.io/badge/Live%20site-online-%232f6f4e?style=flat-square&logo=cloudflare&logoColor=white)](https://site-17535a427e0a4894b2f0a2a9146961e1.freebuff.page/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Database](https://img.shields.io/badge/Database-D1-003682?style=flat-square&logo=sqlite&logoColor=white)](https://developers.cloudflare.com/d1/)
[![No runtime dependencies](https://img.shields.io/badge/runtime%20dependencies-none-2f6f4e?style=flat-square)](#tech-stack)

**[Open the live site →](https://site-17535a427e0a4894b2f0a2a9146961e1.freebuff.page/)**

<img src="public/assets/img/og-cover.jpg" alt="Fine Furniture showroom" width="820" />

</div>

---

## Overview

Fine Furniture is a family furniture business in Debre Markos with three showrooms and an in-house
workshop. This repository is its website: a fast, SEO-complete catalogue of the pieces on the floor,
plus the practical details a customer needs — what is available, where the showrooms are, and how to
talk to the shop.

It is deliberately **not an online shop**. There is no cart, checkout or payment; a price in birr
is shown on every piece, and customers create an account only to save and compare pieces from the
collection.

## Features

- **Only the shop's real prices** — 37 of the 107 catalogue pieces have a price from the shop and
  are live, at exactly those figures in ETB. Nothing is estimated and no piece borrows another's
  price; every other piece stays a draft until its own price arrives.
- **Product pages** with responsive photography, dimensions, materials and finish options.
- **Accounts** with PBKDF2-hashed passwords and signed, HttpOnly session cookies.
- **Saved and compared pieces** stored per account in D1 — no public wishlists, no tracking.
- **Server-rendered SEO** for every route: unique titles, canonicals, Open Graph/Twitter cards and
  JSON-LD (`Product`, `BreadcrumbList`, `FurnitureStore`, `WebSite`), plus `sitemap.xml` and `robots.txt`.
- **Bilingual copy** (English and Amharic) with self-hosted WOFF2 subsets.
- **No third-party runtime** — no image CDN, font CDN, analytics or trackers.

## Tech stack

| Layer | Choice |
| --- | --- |
| Runtime | Cloudflare Workers (ES modules) |
| Data | Cloudflare D1 (SQLite) for catalogue, accounts, saved and compared pieces |
| Client | Plain HTML, CSS and JavaScript — no framework, no runtime dependencies |
| Media | Self-hosted WebP with JPEG fallback, 480/960/1440 variants and intrinsic sizes |
| Build | `esbuild` for CSS/JS minification and Worker bundling; `sharp` for image regeneration |
| Tests | Node's built-in test runner plus production checks in `tools/check.mjs` |
| CI | GitHub Actions (`.github/workflows/ci.yml`) |

## Architecture

One Worker serves everything: the HTML shell with route-specific SEO metadata, the JSON API under
`/api/*`, the sitemap and robots files, and the static assets. The catalogue lives in
`src/showcase.js` and is seeded into D1; every SQL value is bound. See
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the request flow and the reasons behind the main
decisions.

## Project structure

```text
worker.js                 document shell, SEO injection, routing, 404/500, static assets
src/api.js                JSON API (/api/catalogue, /api/auth/*, /api/wishlist, /api/compare, …)
src/db.js                 schema, gallery seeding, product projection, all SQL
src/auth.js               password hashing, sessions, secure cookie helpers
src/showcase.js           curated catalogue — the shop's priced pieces, plus drafts for the rest
src/upload-pieces.js      uploaded photograph manifest consumed by the catalogue
src/products.js           product projection and filtering helpers
src/validate.js           request validation (allow-listed fields, typed values)
src/mail.js               transactional email templates
public/index.html         document shell (metadata completed per route by the Worker)
public/500.html           static error page
public/assets/css/        source styles, concatenated into site.min.css
public/assets/js/         source scripts, concatenated into site.min.js
public/assets/img/        responsive gallery photos, social cover, icons
public/assets/fonts/      self-hosted WOFF2 subsets
tools/build.mjs           CSS/JS/Worker production build
tools/build-images.mjs    regenerates responsive photos, social cover and icons
tools/build-fonts.mjs     regenerates the self-hosted font sheet
tools/gen-uploads.mjs     regenerates the upload manifest
tools/check.mjs           syntax, metadata, pricing, image and bundle checks
tests/                    unit tests for validation, auth, cookies and catalogue rules
docs/ARCHITECTURE.md      request flow, design decisions, trade-offs
.github/workflows/ci.yml  build + checks + tests on every push and pull request
sites-deploy.json         deployment manifest (dist/worker.js + public/)
```

## Getting started

**Requirements:** Node.js 20+ and npm.

```bash
git clone https://github.com/yemizerfe/FineFurniture-Site.git
cd FineFurniture-Site
npm ci
npm run dev
```

The local server runs on <http://localhost:8787> using `wrangler.local.jsonc`. Local development uses a
placeholder D1 database that Wrangler creates and seeds on first run — no Cloudflare account is needed.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Wrangler dev server on port 8787 |
| `npm run build` | Minifies CSS/JS, bundles `dist/worker.js`, hashes asset URLs, reports sizes |
| `npm test` | Production checks in `tools/check.mjs`, then unit tests in `tests/` |
| `npm run build:images` | Regenerates responsive photos and icons (needs `sharp` and the original photos) |
| `npm run build:fonts` | Regenerates the self-hosted font sheet |

Always run `npm run build` before deploying: the deployment manifest uploads `dist/worker.js` and `public/`.

## Testing

Two layers, both run by `npm test` and by CI:

1. **Production checks** (`tools/check.mjs`) — JavaScript syntax across the repo, HTML asset links,
   no third-party fonts, only priced pieces published, responsive image variants present, image size
   limit, manifest validity.
2. **Unit tests** (`tests/*.test.mjs`, Node's built-in runner) — validation rules, password hashing,
   cookie flags, open-redirect protection, and the catalogue invariants (unique slugs, published
   exactly when priced, known categories, no storage pieces).

CI also rebuilds the site and checks that the committed bundles match the source.

## Design decisions

- **Server-rendered `<head>`, client-rendered body.** Crawlers and link previews see the correct
  title, canonical and JSON-LD without running JavaScript. The interactive views stay in the browser.
- **Prices only where the shop gave one.** Publication is tied to a real price, checked in `tools/check.mjs`
  and in `tests/catalogue.test.mjs`, so an unpriced piece cannot go live by mistake.
- **Security at the edge.** PBKDF2 passwords with per-account salt, hashed session tokens, same-origin
  checks on mutations, rate limits, and a CSP that allows JSON-LD by hash only.
- **Committed build output.** The minified bundles and asset hashes are in the repo so a deploy needs
  only `npm ci && npm run build`; CI fails if they drift from the source.

More in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Deployment

`sites-deploy.json` points at `dist/worker.js` and `public/`. The site is hosted on Freebuff Sites
(Cloudflare Workers + D1). To deploy a preview:

```bash
npm ci && npm run build
```

then deploy with the Sites tooling using `sites-deploy.json` as the manifest. Production is published
only on the owner's instruction. Deployment secrets belong in the hosting dashboard, never in this
repository; `wrangler.local.jsonc` is development-only and its database ID is a placeholder.

## Configuration

Optional features stay hidden until these secrets are set in the hosting dashboard
(Cloudflare Workers → Settings → Variables and Secrets). There is no committed env
template; set only the keys you need:

| Secret | Enables |
| --- | --- |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in |
| `RESEND_API_KEY`, `MAIL_FROM` | Password-reset email |
| `SITE_ORIGIN` | Canonicals, `sitemap.xml` and `robots.txt` use this address instead of the request host — set it to `https://finefurniture.com.et` once that domain serves the site |
| `GOOGLE_SITE_VERIFICATION` | Adds Google's `<meta name="google-site-verification">` tag to every page for Search Console |

## Custom domain and Google

`SITE_ORIGIN` is unset by default, so every URL follows whatever host serves the request: connect
`finefurniture.com.et` in the hosting dashboard, then set `SITE_ORIGIN=https://finefurniture.com.et`
and every canonical, sitemap entry and `robots.txt` line points at the new domain. Do not set it
before the domain answers, or the canonical URLs will point at a host that does not resolve.

To get the site into Google:

1. Open [Google Search Console](https://search.google.com/search-console) and add a **Domain**
   property for `finefurniture.com.et` (verify by DNS TXT record), or a **URL-prefix** property for
   `https://finefurniture.com.et/`.
2. For a URL-prefix property, verify ownership with the HTML meta tag — paste the token into
   `GOOGLE_SITE_VERIFICATION` — then deploy.
3. Submit `https://finefurniture.com.et/sitemap.xml` under **Sitemaps**. The route lists the static
   pages, the category pages and every published product, and it rebuilds from D1 on each request.
4. Run **URL Inspection** on `https://finefurniture.com.et/` and ask Google to index it.

## Quality notes

- **Performance** — one deferred JS bundle, one CSS file, immutable caching for photos and fonts,
  explicit image dimensions, lazy loading below the fold and a preloaded hero image.
- **Accessibility** — semantic landmarks, visible focus states, labelled controls, reduced-motion and
  save-data friendly behaviour.
- **Security** — HSTS, `nosniff`, `DENY` framing, strict referrer and permissions policies, a CSP with
  per-response hashes and no inline script execution, same-origin checks on mutations, server-side
  validation and rate limits on auth and write endpoints.
- **Privacy** — `/privacy` documents exactly what is stored and why. No analytics, advertising or
  tracking; account deletion is handled by the shop on request.

## Known limitations

- Google sign-in and password-reset email remain hidden until the secrets above are configured.
- No self-service account deletion; the privacy page explains the phone/visit route.
- Lighthouse and Core Web Vitals field data are not part of `npm test` — the build only reports bundle sizes.

## Contact

Fine Furniture, Debre Markos, Ethiopia
Phone: [0920 282861](tel:+251920282861) · Monday to Saturday, 9:00–17:00

---

<sub>© Fine Furniture, Debre Markos. Source code is proprietary; the catalogue photography belongs to the shop.</sub>
