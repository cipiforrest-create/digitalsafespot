# Digital X (`digital-x-marketing.com`) — Executive SEO, GEO, AEO & CTR Audit Summary

**Audit Date:** 2026-12-15  
**Target Domain:** `https://digital-x-marketing.com/` (Apex canonical; Locales: Bosnian `/`, English `/en/`, German `/de/`)  
**Workspace Branch:** `feat/shop-exhibition` (uncommitted pre-existing shop exhibition work preserved untouched)  
**Data Sources & Provenance:**
- **Verified Static & Build Crawl (2026-12-15):** Full inspection of `458` generated HTML files in `public/` (`355` indexable / `103` noindex post-fix), `337` URLs in `public/sitemap.xml`, `441` JSON-LD blocks (`0` parse errors, `0` Offer errors), `4` GMC feeds (`/feeds/gmc-{ba,bs,de,en}.xml`), `robots.txt`, `llms.txt`, `middleware.js`, and `vercel.json`.
- **Verified Live Production HTTP & Browser QA (2026-12-15):** Edge status/header probes and Chromium headless desktop (`1440×900`) & mobile (`390×844`) DOM inspection on `/`, `/shop/`, and `/usluge/seo-aeo-geo/`.
- **Verified Live SERP & AI Search Sample (2026-12-15):** `14` structured prompts (`1` branded + `13` commercial non-branded) across Bosnian, English, and German search/AI-overview contexts.
- **Historical Google Search Console Export (2026-11-27 via `AUDIT_REPORT.md`):** 3-month Web Text Search (`5,056` impressions, `56` clicks, `1.11%` weighted CTR; `325` indexed vs. `333` not indexed). Live GSC, GA4, GBP, and third-party backlink APIs were **unavailable** in this environment.

---

## 1. Internal Diagnostic Website Health Scorecard (2026-12-15)

> **Important Label:** Numeric scores below are **internal diagnostic engineering scores (0–100)** derived from verified codebase, live HTTP/DOM, and observable SERP/AI evidence—they are **not** Google ranking scores.

| Audit Pillar | Pre-Fix Diagnostic (0–100) | Post-Local-Fix Diagnostic (0–100) | Evidence Summary |
|---|---:|---:|---|
| **Technical SEO & Crawlability** | 84 | **95** | Zero broken internal links (`337` pages); single-hop `www`/http `308`s; fixed slashless WordPress spam `/2023/...` 2-hop `301→410` chain to direct `410`; excluded internal docs & `seo-intelligence/` from `public/`. |
| **Indexability & Sitemaps** | 72 | **94** | Fixed live P0 bug where `/en/ai-concierge-preview/` & `/de/ai-concierge-preview/` leaked `index,follow` + broken `hreflang` instead of `noindex,follow`; `0` noindex leaks in `337` sitemap URLs. |
| **On-Page SEO & Snippet Fit** | 76 | **94** | Remediated `88` sitemap titles `> 65` chars down to `0` (`50–62c`) and `29` meta descriptions `> 160` chars down to `0` across BS/EN/DE guides, clusters, and services. |
| **Structured Data & Merchant/Offer** | 95 | **96** | `441` JSON-LD blocks, `0` parse errors, `0` Merchant Offer schema omissions, full `MerchantReturnPolicy` + `OfferShippingDetails`, indexable `/otkazivanje-povrat.html`. |
| **International SEO & Internal Linking** | 70 | **90** | Fixed `0 → 23` `/znanje/*` links on `/en/blog/` and `/de/blog/`, added `4` sibling guide links per EN/DE article (`0` zero-inlink guides). Pending approval: native EN/DE URL slugs. |
| **Core Web Vitals & DOM Hygiene** | 80 | **88** | Fixed `6` missing hero `<img>` dimensions (`/`, `/en/`, `/de/`), stripped duplicate `</section>` wrapper, minified homepage inline CSS (`256,328 → 247,173` bytes; `-9,155` bytes/locale). |
| **Mobile UX & Conversion Readiness** | 78 | **89** | Tightened `.visual-hero.offer-hero` so `/usluge/seo-aeo-geo/` CTAs clear the `1440×900` fold (`y=805px` prior); enlarged mobile `.language-nav a` tap targets (`27px → 34px`). |
| **AEO / GEO / AI Search Visibility** | 74 | **80** | Strong technical AEO/GEO foundation (`llms.txt` disambiguated against `digitalxagency.com`); sample non-branded commercial AI/SERP visibility is `15.4%` mention / `38.5%` citation (`13` prompts) due to off-site NAP stale `Stupska bb` & authority gaps. |
| **Analytics & Attribution** | 82 | **84** | Unified `dx-tracking-head` (`GTM-MRZ2SZT7` via `/metrics`, GA4, Meta Pixel + `/api/capi`, Consent Mode v2) live across `458` pages; minor duplicate `/metrics/gs/ccm/collect` aborted beacon observed. |

---

## 2. Critical Verified Findings & Business Impact

1. **P0 — Indexable `/en/ai-concierge-preview/` & `/de/ai-concierge-preview/` Pages (FIXED LOCALLY):**  
   Live edge probe showed Bosnian `/ai-concierge-preview/` returned `noindex,follow`, while EN and DE variants emitted `index,follow,max-image-preview:large` with `hreflang="bs"` pointing to the noindexed Bosnian URL—risking duplicate thin preview indexation and hreflang conflict. Fixed in [`concierge/publish.mjs`](../concierge/publish.mjs).
2. **P0 — EN & DE Knowledge Hub Orphan Isolation (`0` Links to `/znanje/*`) (FIXED LOCALLY):**  
   `/en/blog/` and `/de/blog/` linked `0` times to the `23` localized `/en/znanje/*` and `/de/znanje/*` guides, leaving all localized knowledge guides without body inlinks—directly explaining GSC's `211` *Discovered – currently not indexed* backlog. Fixed in [`concierge/znanje/localize.mjs`](../concierge/znanje/localize.mjs).
3. **P0/P1 — Stale External Address (`Stupska bb` vs. `Patriotske lige bb`) & Brand Collision (`digitalxagency.com`) (PARTIAL FIX / APPROVAL REQUIRED):**  
   On-site structured data and HTML accurately state `Patriotske lige bb, Sarajevo`, yet live Google/AI summaries (`2026-12-15`) still surface legacy `Stupska bb` and occasionally conflate Digital X with `digitalxagency.com`. Disambiguated in `llms.txt`; off-site GBP & directory cleanup requires owner execution.
4. **P1 — SERP Snippet Truncation Across `88` Titles & `29` Descriptions + Missing Hero Dimensions (FIXED LOCALLY):**  
   `26.1%` of sitemap URLs had over-long titles (`> 65` chars, up to `89` chars) and `8.6%` had truncated descriptions (`> 160` chars, up to `199` chars), hurting organic CTR (`1.11%` historical GSC baseline). Fixed to `0` over-65 titles and `0` over-160 descriptions. Added explicit `width`/`height` on `6` hero images on `/`, `/en/`, `/de/`.
5. **P1 — Commercial SERP & AI Visibility Gap on High-Intent BiH Queries:**  
   Digital X is cited on `izrada web stranica sarajevo`, `web design agency sarajevo`, `cinematic websites`, `ai chatbot za firme`, and `SEO Agentur Bosnien`, **but is absent** on `seo optimizacija sarajevo`, `digitalni marketing sarajevo`, `izrada web stranica cijena bih`, `vođenje društvenih mreža cijena BiH`, and `ai automatizacija agencija BiH`—where `optimizacija.ba`, `adhive.agency`, `lilium.ba`, `konzept.ba`, `elite.ba`, and `webfabrika.ba` dominate.
6. **P1 — Production & Live Integration Blockers:**  
   Fixes implemented today exist in the local workspace (`feat/shop-exhibition`) and require owner review + production deployment. Live GSC, GA4, GBP, Merchant Center, and backlink APIs were unavailable in this environment.

---

## 3. Approval-Required Next Strategic Moves

1. **Production Deployment & Vercel Git Integration:** Deploy verified workspace build (`npm run build` + 6-command `AGENTS.md` gate) to `https://digital-x-marketing.com`.
2. **External Citation & GBP Audit/Update:** Reconcile legacy `Stupska bb` mentions across Google Business Profile and third-party BiH directories to `Patriotske lige bb`.
3. **International Native Slug Migration (`/en/blog/*`, `/de/blog/*`):** Migrate Bosnian slugs on EN/DE routes (e.g., `/en/blog/ai-chatbot-vodic.html` → `/en/blog/ai-chatbot-guide/`) with 1:1 `301` redirects in `vercel.json` + `lib/routing-policy.mjs`.
4. **Landmarks Refactor on `/shop/`:** Move `<header>` outside `<main>` in the shop exhibition template for strict ARIA landmark compliance without altering visual layout.
5. **Owner-Supplied Proof & Case Metrics:** Collect verified, permission-cleared client metrics, testimonials, and project outcomes for Sarajevo SEO, AI automation, and Meta campaign case studies.

---

## 4. Phased 7 / 30 / 60 / 90-Day Roadmap

- **Days 1–7:** Owner reviews diff → deploy verified fixes to production → verify live `/en/ai-concierge-preview/` (`noindex,follow`) and `/2023/...` (`410` 1-hop) → resubmit `sitemap.xml` in GSC → inspect & request indexing on `/en/blog/`, `/de/blog/`, `/usluge/seo-aeo-geo/`, and `/usluge/izrada-web-stranica/sarajevo/`. Reconcile GBP `Patriotske lige bb` externally.
- **Days 8–30:** Connect live GSC + GA4 reporting → compare 28-day pre/post CTR on trimmed titles/descriptions → refactor `<header>` outside `<main>` on `/shop/` → collect real client proof metrics from owner for money pages.
- **Days 31–60:** Execute approved EN/DE native slug migration with 1:1 `301` redirects → add `/usluge/digitalni-marketing-sarajevo/` & `/usluge/vodjenje-drustvenih-mreza-cijena/` commercial gaps → address `140 KB` inline CSS budget via external cached CSS evaluation.
- **Days 61–90:** Execute approved backlink/editorial outreach to BiH business & DACH tech/business publications → re-run the 14-prompt AI Search Visibility benchmark across ChatGPT, Perplexity, Gemini, and Google AI Overviews → track non-branded conversion lift in GA4.
