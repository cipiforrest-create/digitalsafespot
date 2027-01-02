# Semrush Wave 3 Comprehensive Report — `digital-x-marketing.com` (2026-12-22)

Permanent local archive of all verified Semrush findings, activated features, and competitive gap data from Project `32387784` (`Semrush One + Local Pro`, `Trial active` as of Dec 22, 2026).

---

## 1. Site Audit Progression (`32387784`)

| Metric | Baseline (100p) | Pre-Wave-1 (433p) | Post-Wave-1 (Dec 22, 00:19) | Post-Wave-2 (Dec 22, 02:29) |
|---|---:|---:|---:|---:|
| **Site Health** | — | `91%` | `95%` | **`97%`** *(Top-10% benchmark: `92%`)* |
| **AI Search Health** | — | — | **`100%`** (`0` issues) | **`100%`** (`0` issues, `0` blocked) |
| **Site Performance** | — | `88%` | `97%` | **`100%`** |
| **Errors** | `77` | `341` | `14` | **`14`** *(fixed in Wave 3)* |
| **Warnings** | `250` | `1,107` | `22` | **`4`** *(0 unminified! 3 thin + 1 title fixed in Wave 3)* |
| **Notices** | `62` | `215` | `215` | **`215`** *(2 crawl-depth notices fixed in Wave 3)* |

### Remaining Items Diagnosed & Fixed in Wave 3
1. **14 Structured Data Errors (`detail/45`):**
   - `6` errors: `availableLanguage` directly on top-level `Organization` / `ProfessionalService` on `/`, `/en/`, `/de/` → removed (kept `knowsLanguage` and `contactPoint.availableLanguage`).
   - `8` errors: `SoftwareApplication` missing `offers` + `aggregateRating`/`review` on `growthos.html` & `second-brain-os.html` (BS/EN/DE) + `lib/site-seo.mjs` → switched honestly to `@type: "Service"` (zero fabricated ratings).
2. **3 Low Word Count Warnings (`detail/117`):**
   - `/de/cinjenice/` (`196` words) → expanded with `Arbeitsweise & Transparenz` + `Sprachen, DACH-Zusammenarbeit & feste EUR-Umrechnung` + 2 FAQs.
   - `/de/industrije/` (`139` words) & `/en/industrije/` (`176` words) → enabled `sections`/`faq` rendering in `entry.hub` and populated industry breakdown + pricing table + 3 FAQs.
3. **1 Long Title Warning (`detail/102`):**
   - `/growthos.html` (`77` chars) → shortened to `GrowthOS: poslovna aplikacija, CRM i AI | Digital X` (`51` chars); `/en/growthos.html` shortened too.
4. **2 Crawl Depth 4 Notices (`detail/212`):**
   - Bare `/de` and `/en` links in `concierge/checkout-pages.mjs` → updated to `/de/` and `/en/`.
5. **133 Hreflang Mismatch Notices (`detail/204`):**
   - Confirmed Semrush auto-detector classifies Bosnian (`bs`) pages as Croatian (`hr`). Added missing self-referencing `hreflang="bs"` + `x-default` on `/usluge/google-business-profile/`.

---

## 2. AI Visibility Brand Performance (`pid=257049`, Bosnia & Herzegovina · Bosnian, ChatGPT)

- **Favorable Sentiment:** **`90%`** (**#2** behind Influence `93%`; ahead of Bihmarketing `88%`, Amadis `84%`, Pixellab `77%`).
- **Share of Voice (ChatGPT):** **`2.49%`** (`2%` rounded) vs. Amadis `5.39%`, Pixellab `5%`, Bihmarketing `4%`, Influence `3%`.
- **Average Rank When Mentioned:** **`1.9`** (`seen in 20% of questions`), often **#1** for transparent pricing, AI marketing/sales consulting, and smaller/flexible budgets.
- **Category Sentiment:** `100%` favorable in 5/6 categories (Pricing/risk/trust: **10 mentions, #1 leader**; AI/automation/CRM: 5 mentions; Ads/e-commerce: 2; Niches/team: 1; Performance/ROAS: 1), `83%` in SEO/content/web/UX.
- **Top Cited Domains:** `elite.ba` (`38`, 5%), `webstudio.ba` (`31`, 4%), `amadis.ba` (`26`, 3%), `pixellab.ba` (`21`, 3%), `bihmarketing.ba` (`18`, 2%), `digital-x-marketing.com` (`10`, 1%).
- **Prompt Tracking Limitation:** `0 / 50` prompts available, but project creation was blocked by the `5 / 5` Website monitoring quota on `Trial active`.

---

## 3. On-Page SEO Checker (`fid=14675909`, `96` Ideas / `20` Pages, Potential Traffic `3 → 1.1k`)

- **Full Export:** `ideas_digital-x-marketing.com_20261222.xlsx` (`11,951 bytes`).
- **Breakdown:** Strategy `2`, Backlinks `18`, Technical SEO `4`, SERP Features `11`, Semantic `20`, Content `41`.
- **Pages Upgraded in Wave 3:** `/`, `/o-nama.html`, `/usluge/digitalni-marketing-sarajevo/`, `/usluge/seo-aeo-geo/`, `/usluge/web-dizajn/`, `/usluge/izrada-web-shopa/`, `/usluge/izrada-web-stranica/sarajevo/`, `/usluge/ai-chatbot-za-web-stranicu/`, `/znanje/koliko-kosta-seo-optimizacija-bih/`, `/znanje/google-oglasi-cijena/`, `/znanje/izrada-web-stranica-vodic/`, `/blog/koliko-kosta-web-stranica-bih.html`.
- *Note:* Semrush's `aggregateRating` markup suggestion (11 SERP feature ideas) was intentionally **not** implemented without verified third-party review data, in accordance with our editorial honesty policy.

---

## 4. Backlink Audit (`32387784`) & Competitive Gap Snapshot

- **Toxicity:** **`High`** (`1,661` analyzed domains: `95.4%` Toxic, `0.7%` Potentially Toxic, `3.9%` Non-toxic; `1,917` backlinks: `1,618` Toxic).
- **Position Tracking (`120` tracked keywords):** Visibility **`2.99%`**, Top 3: **`2`**, Top 10: **`5`**, Top 20: **`16`**, Top 100: **`63`**. Cannibalization Health: `8 / 19` affected keywords (`Cannibalization` tab gated on `Pro+`).
- **Keyword Gap (`db=ba` vs `webizrada.ba`, `syntax.ba`, `webfabrika.ba`, `dizajnba.com`):**
  - **Missing (1):** `izrada web stranica` (Vol `590`, KD `28%`, CPC `$0.63`).
  - **Shared (1):** `izrada web stranica sarajevo` (`#13` Digital X vs `#2–#5` competitors).
  - **Top Untapped:** `digital marketing` (`1,000`), `digitalni marketing` (`480`, KD `19%`), `web dizajn` (`320`, KD `20%`), `seo optimizacija` (`260`), `seo optimizacija cena` (`260`, KD `17%`), `web shop` (`210`).
