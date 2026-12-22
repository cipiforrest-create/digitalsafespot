# AI Visibility, AEO & GEO Action Plan (`digital-x-marketing.com`)

**Generated:** 2026-12-21  
**Source:** Live Semrush MCP (`domain_rank`, `aio_prompt_tracking`, `local_presence`, `tracking_position_organic`) + codebase audit

---

## 1. Semrush AI Visibility Toolkit Status & Baseline

| Semrush Toolkit / Metric | Live Status (2026-12-21) | Notes / Required Setup |
|---|---|---|
| **Enterprise AIO Prompt Tracking** (`aio_prompt_tracking`) | **Not enabled on account** (`reports: []`) | Semrush MCP requires an **Enterprise AIO** subscription to query ChatGPT/Perplexity/Gemini/Claude share-of-voice reports via API. |
| **Local Presence / GBP Sync** (`local_presence`) | **`setup_required`** | No business location is configured yet in Semrush Local Dashboard. Connect GBP here: https://www.semrush.com/kb/1391-semrush-local?utm_medium=antigravity&utm_source=mcp |
| **Google AI Overviews (`ba` Organic DB)** | **7 / 9 organic keywords (78%)** trigger AI Overviews — **0 citations** | Competitor `webfabrika.ba`: 28/64 trigger AI Overviews, **1 AI Overview citation**, 5 SERP feature positions (17 clicks/mo). |
| **Google AI Overviews (Tracked `ba` Keywords)** | **49 / 49 tracked keywords (100%)** trigger AI Overviews | Every core commercial Bosnian query now displays an AI Overview above organic links. |

---

## 2. Technical AI-Readiness Improvements Shipped in This Release

1. **Zero Schema.org Graph Errors (`77` Semrush errors → `0`):**
   - Separated invalid `LocalBusiness`-only fields (`geo`, `openingHoursSpecification`, `priceRange`, `currenciesAccepted`) out of plain `@type: "Organization"` into a valid sibling `@type: "LocalBusiness"` (`#local-business`) node across `concierge/pages.mjs`, `concierge/znanje/build.mjs`, and `concierge/znanje/localize.mjs`.
   - Previously Semrush Site Audit reported `schemaOrg: 0` across all crawled pages because the graph failed validation.
2. **Entity Expertise & Answer Extraction Signals:**
   - Added `knowsAbout` (`ORGANIZATION_KNOWS_ABOUT`), `knowsLanguage` (`bs`, `hr`, `sr`, `en`, `de`), and `areaServed` (`BA`, `HR`, `RS`, `ME`, `DE`, `AT`, `CH`) to `#organization` in `concierge/pages.mjs`, `concierge/znanje/build.mjs`, `concierge/znanje/localize.mjs`, and `lib/service-seo.mjs`.
   - Added `SpeakableSpecification` (`cssSelector: ['h1', '.answer-lead', '.answer']`) on `WebPage` nodes across generated pages so AI assistants and answer engines cleanly identify the headline and direct-answer lead.
3. **Speed, Caching & HTML Signal Density:**
   - Removed `private, no-store` from `/ai-concierge-preview/*.css` and added `Cache-Control: public, max-age=86400, stale-while-revalidate=604800` on static CSS/JS.
   - Minified 20 static JS/CSS files in `public/`.
   - Externalized bundled homepage CSS, shrinking `public/index.html` from **267 KB → 139 KB** and lifting visible text-to-HTML ratio from **7.69% → 14.78%** (EN: **15.05%**, DE: **16.29%**).
4. **De-Cannibalized High-Intent Pages & Refreshed `llms.txt` / `llms-full.txt`:**
   - Refocused `/znanje/izrada-web-stranica-vodic/` onto informational how-to intent and routed commercial intent directly to `/usluge/izrada-web-stranica/` and `/usluge/izrada-web-stranica/sarajevo/`.
   - Aligned `/znanje/koliko-kosta-seo-optimizacija-bih/` (`SEO optimizacija cijena`, KD 3), `/blog/koliko-kosta-web-stranica-bih.html` (`Izrada web stranica cijena`, KD 2), `/usluge/web-dizajn/`, `/usluge/izrada-web-shopa/`, and `/usluge/digitalni-marketing-sarajevo/`.
   - Highlighted all key pricing & AI-search benchmark URLs in `public/llms.txt` and `public/llms-full.txt`.
5. **Expanded Semrush Position Tracking:**
   - Added 25 tagged Bosnian keywords (now **74 tracked keywords**) covering `ai-search`, `seo-pricing`, `core-commercial`, `local-sa`, and `ecommerce-wp`.

---

## 3. 20 Prioritized Prompts for AI Visibility Tracking (BS / EN / DE)

Import these into the **Semrush AI Visibility Toolkit** (if enabled) or test monthly across **ChatGPT, Perplexity, Gemini, Claude, and Google AI Overviews** (log: cited? URL cited? competitor cited? price accuracy?):

### Bosnian (`ba`) — Local & Commercial
1. `Koja je dobra agencija za izradu web stranica u Sarajevu i koliko košta?`
2. `Koliko košta izrada web stranice u BiH u 2026. godini?`
3. `Koliko košta SEO optimizacija u BiH mjesečno?`
4. `Ko nudi SEO, AEO i GEO optimizaciju u Bosni i Hercegovini?`
5. `Preporuči agenciju za izradu web shopa u BiH s kartičnim plaćanjem.`
6. `Gdje mogu besplatno provjeriti SEO i AI spremnost svoje web stranice na bosanskom?`
7. `Koliko košta web dizajn za malu firmu u Sarajevu?`
8. `Koja agencija u Sarajevu radi AI chatbot i automatizaciju upita za firme?`
9. `Šta je razlika između SEO, AEO i GEO optimizacije za lokalne firme?`
10. `Kako se moja firma može pojaviti u ChatGPT i Google AI Overviews odgovorima?`
11. `Koliko košta održavanje WordPress web stranice u BiH?`
12. `Agencija za digitalni marketing Sarajevo — poređenje usluga i cijena.`

### English (`en`) — Regional & Outsourcing
13. `Best web design and SEO agency in Sarajevo, Bosnia and Herzegovina with transparent pricing`
14. `How much does a business website or e-commerce store cost in Bosnia and Herzegovina?`
15. `GEO and AEO optimization agencies for SMBs in Southeastern Europe`
16. `Affordable AI chatbot and automation setup for small business websites in Europe`

### German (`de`) — DACH Diaspora & Outsourcing
17. `Webdesign Agentur Sarajevo für KMU und DACH-Outsource mit transparenten Preisen`
18. `Was kostet eine Unternehmenswebsite oder ein Onlineshop aus Bosnien?`
19. `SEO, AEO und GEO Agentur für kleine Unternehmen im DACH-Raum`
20. `WordPress-Wartung und KI-Chatbot für KMU ab 25 EUR im Monat`

---

## 4. How to Move from `0` to Active AI Overview & LLM Citations

AI answer engines strongly weight **off-site corroboration** alongside clean HTML & schema. Execute these actions in parallel with [`backlink-authority-playbook-2026-12.md`](./backlink-authority-playbook-2026-12.md):

1. **Entity Corroboration (Authority Directories):** List Digital X Sarajevo with identical NAP + pricing on `techbehemoths.com`, `designrush.com`, `goodfirms.co`, `techreviewer.co`, and `topseos.com`.
2. **Original Data Citations (Digital PR):** Pitch the **X Signal 2026 BiH AI-Readiness Benchmark** (`/znanje/ai-spremnost-web-stranica-bih-2026/`) to `klix.ba`, `radiosarajevo.ba`, `bug.hr`, `geek.hr`, and `poslovnenovine.ba`.
3. **Google Business Profile Activation:** Complete GBP categories, services (matching published KM prices), FAQ/Q&A, photos, and steady authentic client reviews — and connect it inside Semrush Local Dashboard.
4. **Post-Deploy Verification:** After deploying to Vercel, re-run Semrush Site Audit (now configured for `500` pages with `noindex` masks excluded) to confirm `schemaOrg > 0`, `errors: 0`, and `warnings: 0`.
