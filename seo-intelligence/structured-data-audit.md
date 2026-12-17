# Structured Data & Rich Result Eligibility Audit — `digital-x-marketing.com`

**Audit Date:** 2026-12-15  
**Scope:** All `441` JSON-LD `<script type="application/ld+json">` blocks across `458` generated HTML files in `public/`.

---

## 1. JSON-LD Validation Summary

| Metric | Verified Result (`2026-12-15`) |
|---|---:|
| **Total JSON-LD blocks parsed** | **441** |
| **JSON syntax / parse errors** | **0** |
| **Merchant `Offer` schema violations (`shippingDetails`, `hasMerchantReturnPolicy`, `availability`, `priceCurrency`)** | **0** |
| **Stale address (`Stupska bb`) inside JSON-LD** | **0** (`Patriotske lige bb` everywhere) |
| **Visible copy ↔ JSON-LD `ServiceOffer` price mismatches** | **0** (enforced at build time by `concierge/pages.mjs`) |
| **`HowTo` visible `<ol><li>` step mismatches** | **0** (enforced at build time by `concierge/pages.mjs`) |

---

## 2. Schema Graph Architecture
- **Global Entities:**
  - `https://digital-x-marketing.com/#organization` (`Organization` / `ProfessionalService`)
  - `https://digital-x-marketing.com/#website` (`WebSite`)
- **Localized Page Entities:**
  - `${canonical}#page` (`WebPage` with `inLanguage: 'bs' | 'en' | 'de'`, `isPartOf: { "@id": ".../#website" }`, and `dateModified`).
- **Page-Type Extensions:**
  - **Articles (`/blog/*`, `/znanje/*`):** `Article` (`datePublished`, `dateModified`, `headline`, `author`/`publisher` linking `#organization`) + `BreadcrumbList` + `FAQPage` (matching visible FAQs 1:1).
  - **Fixed-Price Shop SKUs (`/shop/product/*/`):** Dual `Product` + `Service` graph with `Offer` (`BAM`, `InStock`, `DIGITAL_SHIPPING_DETAILS`, `merchantReturnPolicy(locale)`).
  - **Services (`/usluge/*`):** `Service` + `Offer` (for priced tiers) + `BreadcrumbList` + `FAQPage`.

---

## 3. Compliance Notes (Google Search Central 2025–2026)
- `FAQPage` is retained purely for machine-readable entity/Q&A consistency with visible HTML—without assuming FAQ rich results on non-government/non-health queries.
- No obsolete/deprecated types (`ClaimReview`, `CourseInfo`, `SpecialAnnouncement`) or fabricated `AggregateRating` / `Review` markup exist anywhere in the codebase.
- **Future Rich-Result Opportunity:** Once genuine, verifiable client reviews are collected and published visibly on service/SKU pages with owner approval, add authentic `Review` / `AggregateRating` schema strictly matching visible reviews.
