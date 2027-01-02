# AGENTS.md — Digital X (`digital-x-marketing.com`) Engineering, SEO & Build Guide

This document defines the architecture, build pipeline, SEO/GEO/AEO invariants, localization rules, and verification commands for `digital-x-marketing.com`. Read this before modifying pages, metadata, structured data, redirects, or build scripts.

---

## 1. Build & Publishing Pipeline (`npm run build`)

**Never edit `public/` or `.concierge/` by hand.** `npm run build` (`node concierge/build.mjs`) wipes `public/` and regenerates the entire site in a strict sequence:

1. **Catalogue Compilation (`concierge/shared/catalogue.ts` + `concierge/shared/experience-data.ts` → `.concierge/catalogue.cjs`):**
   - Defines all Concierge offers, services, shop products, categories, case studies, and blog guide metadata (`posts`).
   - **Invariant:** `products` and `categories` in `experience-data.ts` feed `compileCorpus()` (`concierge/tests/knowledge-corpus.test.ts` enforces checksum `76e7259b`). Do not alter `products` or `categories` prices/IDs unless intentionally updating the knowledge corpus and its test checksum in lockstep.
2. **Preview & Base Page Generation (`concierge/pages.mjs` + `concierge/visual-pages.mjs` + `concierge/seo-copy.mjs`):**
   - Renders `.concierge/pages/*.html` and `ai-concierge-preview/**/index.html`, plus writes `lib/concierge-routes.json` and `lib/html-routes.json`.
   - **Service Offer Price Guard (`concierge/pages.mjs`):** Any service ID mapped in `serviceOfferProducts` *must* display its exact Bosnian catalog `priceLabel` (e.g., `249 KM`, `349 KM`, `499 KM`) inside `pageCopy[id].answer[0]` in `concierge/seo-copy.mjs`, or the build throws an error by design to prevent schema-vs-visible-copy drift.
   - **HowTo Step Guard (`concierge/pages.mjs`):** `blog/aeo-vodic.html` must keep its exact heading `Pet koraka koje možete uraditi već ovaj mjesec` followed by an `<ol>` of `<li>` steps so `HowTo` JSON-LD mirrors visible HTML.
3. **Knowledge Hub Generation (`concierge/znanje/build.mjs`):**
   - Generates the Bosnian `/blog/` interactive galaxy hub, `/znanje/*` guides, `/industrije/*` verticals, `/tim/`, `/cinjenice/`, `/pojmovnik/`, and `/uredjivacka-politika/`.
   - Also renders the Bosnian-only `/3d-proizvodi/` gallery. Its eight product viewers are written into `public/3d-proizvodi/` after `publish.mjs` by `tools/dx-studio/build.mjs` (see `tools/dx-studio/README.md`). The gallery is indexable and in the sitemap; the viewers are `noindex,follow`. The `3D Studio` tab sits between examples and shop in every menu (`tests/dx-studio.test.mjs`).
   - **Homepage intro (`concierge/home-integration/flight.mjs`):** the Obsidian 3D flight replaces everything between the header and `#usluge`. On by default, `DX_FLIGHT=0` builds the previous intro. Its prices are checked against the catalogue at build time and its camera path is pinned by `concierge/tests/flight.test.ts`. Read `docs/obsidian-flight.md` before changing it.
4. **Client & API Bundles (`esbuild`):**
   - Cleans stale hashed `.js` chunks in `ai-concierge-preview/assets/` and bundles `concierge/client/main.ts` + serverless handlers (`.concierge/*.cjs`).
5. **Workspace Copy & Exclusion (`concierge/build.mjs`):**
   - Copies non-excluded root directories/files into `public/`.
   - **Invariant:** Internal repo documentation (`AUDIT_REPORT.md`, `AGENTS.md`, `domain-seo-migration-report.txt`), `docs/`, `tests/`, `concierge/`, `api/`, and config files are listed in `excluded` so they are never publicly served in `public/`. Add any new root documentation/scratch files to `excluded`.
6. **Multi-Locale Publication, Sitemap & `llms.txt` (`concierge/publish.mjs` + `concierge/localize-pages.mjs` + `concierge/znanje/localize.mjs`):**
   - Publishes Bosnian (`/`), English (`/en/`), and German (`/de/`) HTML into `public/`.
   - Pre-renders static `public/usluge/izrada-web-stranica/index.html` and `public/usluge/google-business-profile/index.html` so static file/link checks (`concierge/check-links.mjs`) pass without relying solely on Edge sub-requests.
   - Bakes `PRODUCT_DEPTH` (`lib/second-layer.mjs`) into `/shop/product/*` and `<meta name="robots" content="noindex,follow">` onto `NOINDEX_PATHS` (`lib/gsc-indexing.mjs`).
   - Generates `public/sitemap.xml` (post-filtered against `NOINDEX_PATHS`, `/ai-concierge-preview/`, and localized `noindex` terms pages), `public/llms.txt` (synced to root `llms.txt`), and `public/llms-full.txt`.
7. **Content-Hash `<lastmod>` Stamping (`concierge/sitemap-lastmod.mjs`):**
   - Updates `<lastmod>` in `public/sitemap.xml` and `concierge/.reports/sitemap-lastmod.json` *only* when a page's published HTML SHA-1 hash changes.

---

## 2. Routing, Canonical & Indexation Rules

- **Canonical Origin:** Always apex `https://digital-x-marketing.com` (never `www.digital-x-marketing.com` or `.vercel.app`).
  - `vercel.json` redirects `www.digital-x-marketing.com` and `.vercel.app` hosts via `301` to `https://digital-x-marketing.com` in a single hop. **Never add a `host: "digital-x-marketing.com"` redirect rule in `vercel.json`** (`tests/domain-canonical-audit.test.mjs` forbids self-redirect loops).
- **Slug Stability:** Never rename or delete an existing URL slug without adding a permanent `301` redirect in **both** `vercel.json` and `lib/routing-policy.mjs` (`MOVED_PAGES` / `legacyServiceTarget`), and updating internal links to point directly to the final `200` destination (zero redirect chains).
- **Indexation & Sitemap Parity (`lib/gsc-indexing.mjs`):**
  - Every URL in `public/sitemap.xml` must return `200`, carry a self-referencing `<link rel="canonical">`, and carry `index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1`.
  - `/otkazivanje-povrat.html` and `/pravne-informacije.html` (and `/en/`, `/de/` variants) **must remain indexable** because `MerchantReturnPolicy.merchantReturnLink` references `/otkazivanje-povrat.html`.
  - `/uslovi.html` (`/en/`, `/de/`), `/kolacici.html` (`/en/`, `/de/`), `/404.html`, `/hvala.html`, `/ai-concierge-preview/`, `/cinematic-*` demos (except `/cinematic-digitalx/`), and thin shop category archives in `NOINDEX_PATHS` remain `noindex,follow` and excluded from `public/sitemap.xml`.

---

## 3. Localization & Currency Rules (`BS` / `EN` / `DE`)

- **100% Translation Coverage Required (`concierge/localize-pages.mjs` + `concierge/seo-copy.mjs`):**
  - Every visible Bosnian string added to Concierge templates, headings, comparison tables, image `alt` text, `data-caption*` attributes, or `blog/*.html` `<article>` bodies **must** have `[en, de]` entries in `copyTranslations` (`concierge/seo-copy.mjs`) or `concierge/locales/{en,de,reviewed}.json`. Missing strings break EN/DE language purity tests (`tests/site-localization.test.mjs`, `concierge/tests/localized-pages.test.ts`).
- **Fixed BAM-to-EUR Peg (`1 EUR = 1.95583 KM`):**
  - `withEuro()` in `concierge/localize-pages.mjs` converts single values (`499 KM` → `≈ €255` / `≈ 255 €`), slash lists (`49/149/249 KM`), and hyphen/en-dash ranges (`300–1.500 KM` → `≈ €153–€767`).
- **Reciprocal `hreflang`:** Every localized route must emit matching `bs`, `en`, `de`, and `x-default` (`bs`) `<link rel="alternate" hreflang="...">` tags, and trust/footer links on `/en/*` and `/de/*` must point to same-language trust pages (`localizeTrustLinks`).

---

## 4. Structured Data (JSON-LD), GEO/AEO & Editorial Honesty

- **Required `@graph` Entities:**
  - Canonical `@id`s: `https://digital-x-marketing.com/#organization` and `https://digital-x-marketing.com/#website` (keep global across locales; localize `WebPage` `@id` as `${canonical}#page` with matching `inLanguage: 'bs' | 'en' | 'de'`, `isPartOf: { "@id": ".../#website" }`, and `dateModified`).
- **GSC Merchant / Product Compliance:**
  - Every `@type: "Offer"` across `index.html` (`makesOffer`), `concierge/pages.mjs` (`Product` + `Service`), `lib/service-seo.mjs`, and `lib/structured-data-fixes.mjs` **must** include `priceCurrency: "BAM"`, `price`, `availability: "https://schema.org/InStock"`, `url`, `shippingDetails` (`DIGITAL_SHIPPING_DETAILS`), and locale-matched `hasMerchantReturnPolicy` (`merchantReturnPolicy(locale)`).
  - Fixed-price `/shop/product/*/` SKUs emit both `Product` and `Service` nodes; custom-quote SKUs (`priceMinor: null`) emit `Service` only.
- **1:1 Visible Copy ↔ Schema Parity & Evidence Policy:**
  - `FAQPage` questions/answers, `Offer` prices, and `HowTo` steps must match visible HTML on the page.
  - **Never invent** search volumes, client statistics, rankings, personal founder names, or unverified superlatives (e.g., *"first/best agency"* or guaranteed `#1` Google/ChatGPT rankings). Keep Digital X's evidence-based editorial voice (`concierge/tests/output-guards.test.ts`).

---

## 5. Security (CSP), Consent Mode v2 & Core Web Vitals Rules

- **Content-Security-Policy (`vercel.json`):**
  - Preserve `wss://generativelanguage.googleapis.com` and required media origins (`concierge/tests/security.test.ts`), while keeping GTM (`googletagmanager.com`), GA4 (`*.google-analytics.com`, `*.analytics.google.com`), and Google Ads (`pagead2.googlesyndication.com`, `www.googleadservices.com`, `googleads.g.doubleclick.net`) allowed so analytics and ad conversions are never blocked in production.
- **Consent Mode v2:**
  - Visitors from the EU/EEA, the UK and Switzerland, and those whose country is unknown, are asked for cookie consent and start `denied`; everyone else is measured (GA4, Google Ads, Meta) until they switch it off in the footer (owner's decision). `middleware.js` sets the `dx_region` cookie (`ask`/`open`, `lib/consent-region.mjs`) and the tracking head reads it. A saved choice always wins. `DX_STRICT_CONSENT=1` asks everyone. Keep `kolacici.html` and `privatnost.html` (BS/EN/DE) true to this.
  - The first consent command is `denied`; the visitor's saved choice, or `granted` when there is none and the visitor need not be asked, follows before GTM execution. Supporting states: essential-only (`denied`), analytics-only (`analytics` → grants `analytics_storage`), and full consent (`all` / `granted` → grants `analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization`).
- **Heading Hierarchy & CWV:**
  - Maintain **exactly one `<h1>` per page** rendered above the fold before any `<h2>`, with zero skipped levels (`H1 → H2 → H3`).
  - Set `fetchpriority="high"` only on the single above-the-fold eager LCP image (`eager === true` in `concierge/visual-pages.mjs`).
  - The falling 0/1 background runs on every page: `concierge/client/ambient.ts` on site-bundle pages, `znanje/assets/rain.js` added by `concierge/digit-rain.mjs` on the rest. It rests only behind 3D and film scenes; the `cinematic-*` client demos and the 3D product viewers keep their own look.
  - Gate continuous canvas/animation loops (`concierge/client/ambient.ts`) with `IntersectionObserver` and cache DOM geometry outside `requestAnimationFrame` / `pointermove` handlers.

---

## 6. Verification Checklist (Run Before Every Commit/Deploy)

```powershell
npm run build
npm run typecheck
npm run lint
npm test
node --test tests/*.test.mjs
node concierge/check-links.mjs
```

All six commands must exit with code `0` (`0` TypeScript errors, `0` ESLint warnings, `0` broken internal links, `0` JSON-LD parse errors).
