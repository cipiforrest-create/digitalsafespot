# AEO (Answer Engine Optimization) Audit — `digital-x-marketing.com`

**Audit Date:** 2026-12-15  
**Scope:** Featured-snippet, People Also Ask, voice/answer-engine extraction patterns across `/blog/*.html`, `/znanje/*`, `/usluge/*`, `/cjenovnik/`, and `/pojmovnik/`.

---

## 1. Current AEO Readiness Highlights
- **Answer-First Architecture (`.answer-lead`):** Service pages (`concierge/seo-copy.mjs`) and knowledge guides (`concierge/znanje/*.mjs`) lead directly with concise 40–65 word self-contained answers answering *What is it? How does it work? How much does it cost?*
- **Service Offer Price Guard (`concierge/pages.mjs`):** Automated build assertion guarantees that every priced service in `serviceOfferProducts` displays its exact BAM catalog price (e.g., `199 KM`, `249 KM`, `349 KM`, `449 KM`, `490 KM`, `499 KM`) inside the visible opening answer—preventing answer-vs-schema mismatch.
- **HowTo Parity Guard (`concierge/pages.mjs`):** Enforces exact visible `<ol><li>` steps beneath `"Pet koraka koje možete uraditi već ovaj mjesec"` in `/blog/aeo-vodic.html` matching `HowTo` JSON-LD.
- **Comparison Tables & Definition Hubs:** Pricing and platform-choice guides (`/znanje/wordpress-shopify-ili-custom/`, `/znanje/seo-aeo-geo-razlika/`, `/znanje/koliko-kosta-seo-optimizacija-bih/`, `/znanje/meta-capi-server-side-tracking/`) use clean semantic `<table>` markup (`<thead>`, `<th scope="col|row">`), ideal for answer extraction.

---

## 2. Verified AEO Findings & Remediation

1. **Above-the-Fold Hero & Answer Visibility (`/usluge/seo-aeo-geo/`):**  
   In Desktop `1440×900` live browser inspection (`2026-12-15`), tall padding around `.visual-hero.offer-hero` and `.answer-lead` pushed primary CTAs down to `y=805px` (partially clipped). Tightening vertical rhythm in [`ai-concierge-preview/visual-experience.css`](../ai-concierge-preview/visual-experience.css) brings both the crisp answer paragraph and primary CTA cleanly above the desktop fold.
2. **Duplicate Headline Noise / Snippet Truncation:**  
   `88` sitemap URLs previously had `<title>` > `65` chars and `29` had `<meta description>` > `160` chars across Cluster 1–5 and service pages. Trimmed to `0` over-65c titles and `0` over-160c descriptions so question-style and price-anchored titles display intact in SERPs.
3. **AEO Terminology Glossary (`/pojmovnik/`):**  
   Maintain `/pojmovnik/` (and EN/DE variants) aligned with `/znanje/seo-aeo-geo-razlika/` and link key terms cleanly from commercial pages.

---

## 3. Recommended Next AEO Content Upgrades (No Speculative Promises)
- Add concise 40–60 word direct-answer openings for emerging BiH pricing queries that Digital X did not yet win in the 2026-12-15 live sample:
  - *Šta uključuje mjesečno vođenje društvenih mreža i koliko košta u BiH?* (`/usluge/drustvene-mreze/`)
  - *Koliko košta izrada poslovne web stranice u Sarajevu i BiH u 2026?* (reinforce `/blog/koliko-kosta-web-stranica-bih.html`)
- Never mark non-government/non-health `FAQPage` blocks as a rich-result guarantee; maintain `FAQPage` strictly as clean machine-readable entity/Q&A parity matching visible HTML.
