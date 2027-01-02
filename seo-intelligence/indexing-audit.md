# Indexability & Sitemap Audit — `digital-x-marketing.com`

**Audit Date:** 2026-12-15  
**Sources:** Static crawl of `458` generated HTML files in `public/` & `public/sitemap.xml` (`2026-12-15`), Live HTTPS Edge probes (`2026-12-15`), and Historical GSC Indexing Report (`2026-11-27` in `AUDIT_REPORT.md`).

---

## 1. Current Corpus Indexability Breakdown (`public/`)

| Segment | Count | Notes |
|---|---:|---|
| **Total HTML files built into `public/`** | **458** | BS `142` + EN `108` + DE `107` + shared/noindex demos/assets |
| **Indexable URLs (`index,follow`)** | **355** | Post-fix (`357 → 355` after moving `/en/ai-concierge-preview/` & `/de/ai-concierge-preview/` to `noindex,follow`). Carry `index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1` and self-referencing `<link rel="canonical">` |
| **Sitemap URLs (`public/sitemap.xml`)** | **337** | BS `130`, EN `104`, DE `103` (post-filtered against `NOINDEX_PATHS`, previews, and noindex legal pages) |
| **Noindex HTML files (`noindex,follow`)** | **103** | Post-fix (`101 → 103`): `13` thin shop category archives (`lib/gsc-indexing.mjs` `NOINDEX_PATHS`; `/shop/category/web/` and `/en/shop/category/ai/` stay indexable), `/kolacici.html` & `/uslovi.html` (all locales), `/404.html`, `/hvala.html`, `/cinematic-*` demos (except `/cinematic-digitalx/`), `/ai-concierge-preview/` + localized EN/DE variants |
| **Sitemap URLs with `noindex` leak** | **0** | Verified `0` leaks |
| **Sitemap URLs with broken or non-reciprocal `hreflang`** | **0** | Verified `0` broken/missing `hreflang` targets across all `337` sitemap URLs (`bs`/`en`/`de`/`x-default` for trilingual pages; `bs`/`x-default` for Bosnian-only pages) |

---

## 2. Critical Indexability Bug Found & Fixed (`2026-12-15`)

### Bug: Localized AI Concierge Preview Routes (`index,follow` Leak)
- **Live Evidence (`2026-12-15`):**
  - `https://digital-x-marketing.com/ai-concierge-preview/` returned `<meta name="robots" content="noindex,follow">`.
  - **HOWEVER**, `https://digital-x-marketing.com/en/ai-concierge-preview/` and `https://digital-x-marketing.com/de/ai-concierge-preview/` returned **`index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1`** AND emitted `<link rel="alternate" hreflang="bs" href=".../ai-concierge-preview/">` pointing directly to a `noindex` Bosnian page!
- **Root Cause:** `concierge/publish.mjs` checked `prettyPath.startsWith('/ai-concierge-preview/')`, which matched only Bosnian root paths and skipped `/en/ai-concierge-preview/` and `/de/ai-concierge-preview/`.
- **Fix Applied:**
  - Updated [`concierge/publish.mjs`](../concierge/publish.mjs) to match `/^\/(?:(?:en|de)\/)?ai-concierge-preview(?:\/|$)/.test(prettyPath)`, stamping `noindex,follow` and stripping `hreflang` on all 3 locales.
  - Updated [`tests/published-hreflang.test.mjs`](../tests/published-hreflang.test.mjs) and [`concierge/tests/localized-pages.test.ts`](../concierge/tests/localized-pages.test.ts) to enforce `noindex` + `0` hreflang tags across BS/EN/DE preview pages.
- **Verification Status:** Verified locally (`robots: "noindex,follow"`, `hreflangCount: 0` across all 3 paths); pending production deployment.

---

## 3. Edge Indexability Spot Checks (Verified Live 2026-12-15)

- `/cinematic-hotel/` and `/cinematic-dentist/`: Return `200 OK` with `noindex, follow` (enforced via Edge middleware `lib/cinematic-seo.mjs`), properly keeping industry demo showcases out of search while `/cinematic-digitalx/` remains indexable.
- `/otkazivanje-povrat.html` and `/pravne-informacije.html` (all 3 locales): Remain indexable (`index,follow`) so `MerchantReturnPolicy.merchantReturnLink` resolves cleanly for Google Merchant validation.
- `/en/uslovi.html` & `/de/uslovi.html`: Return `200 OK` with `noindex,follow` as intended.
- `/feeds/gmc-{ba,bs,de,en}.xml`: Serve `application/xml; charset=utf-8` with HTTP header `X-Robots-Tag: noindex, nofollow`.

---

## 4. Historical GSC Indexing Root-Cause Analysis (2026-11-27 Baseline vs. Current State)

Historical GSC (`AUDIT_REPORT.md`, 2026-11-27) recorded `325` indexed vs. `333` not indexed:

| Historical GSC Bucket | Historical Count | Primary Causes & Current Remediation State |
|---|---:|---|
| *Discovered – currently not indexed* | 211 | Caused by bulk localized route rollout where `/en/blog/` and `/de/blog/` had **`0` links to `/en/znanje/*` and `/de/znanje/*`**, starving `46` localized guides of internal crawl discovery. **Fixed locally (`2026-12-15`):** `/en/blog/` and `/de/blog/` now link all `23` guides (`0 → 23`), and each EN/DE article includes `4` sibling guide links (`0` orphan guides). |
| *Page with redirect* | 51 | Legacy `www.`, `.html`, and consolidated city slugs (`tuzla`, `zenica`, `mostar`). Single-hop `301`/`308` rules verified in `vercel.json` + `middleware.js`. |
| *Excluded by noindex* | 40 | Expected on terms, cookies, demos, and thin shop categories (`101` total `public/` files marked `noindex,follow`, excluded from `sitemap.xml`). |
| *Crawled – currently not indexed* | 18 | Thin product stubs fixed via static `PRODUCT_DEPTH` baking; title overlaps across locales tightened in this audit (`88 → 0` over-65c titles). Native EN/DE slug localization remains recommended for Phase 2. |
| *Not found (404)* | 5 | Retired WordPress `/2023/...` spam URLs mapped to `410 Gone` (1-hop fix applied `2026-12-15`); retired promo/example URLs redirected `301`. |

> **Action Upon Deployment:** Re-submit `https://digital-x-marketing.com/sitemap.xml` in Google Search Console and run URL Inspection on `/en/blog/`, `/de/blog/`, and `/usluge/izrada-web-stranica/sarajevo/` (live GSC API unavailable locally).
