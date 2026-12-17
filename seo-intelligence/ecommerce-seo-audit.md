# E-Commerce & Google Merchant Visibility Audit — `digital-x-marketing.com`

**Audit Date:** 2026-12-15  
**Scope:** `/shop/`, `15` product SKUs in `concierge/shared/experience-data.ts` (`13` fixed-price + `2` custom-quote), `5` category archives (`web`, `ai`, `automation`, `growth`, `content`), and `/feeds/gmc-{ba,bs,de,en}.xml`.

---

## 1. Catalog & Structured Data Verification
- **Catalog Invariant Preserved:** Zero edits made to `products` or `categories` IDs/prices in `concierge/shared/experience-data.ts` (corpus checksum `b4a26bb9` intact).
- **Merchant / Offer Schema Compliance (`2026-12-15` crawl):**
  - `0` Offer schema errors across `441` JSON-LD blocks.
  - All `13` fixed-price `/shop/product/*/` SKUs emit both `@type: ["Product", "Service"]` with `priceCurrency: "BAM"`, `price`, `availability: "https://schema.org/InStock"`, `url`, `shippingDetails` (`DIGITAL_SHIPPING_DETAILS`), and locale-matched `hasMerchantReturnPolicy`.
  - Custom-quote SKUs (`application-mvp`, `second-brain-os`, `priceMinor: null`) emit `Service` only, avoiding invalid `0`-price Merchant errors.
  - `/otkazivanje-povrat.html` (`/en/`, `/de/`) remains indexable (`index,follow`) so `merchantReturnLink` validates cleanly.

---

## 2. Google Merchant Center (GMC) XML Feeds
- **4 Feed Files Verified:** `/feeds/gmc-ba.xml`, `/feeds/gmc-bs.xml`, `/feeds/gmc-de.xml`, `/feeds/gmc-en.xml`.
- **Contents:** Valid RSS 2.0 XML carrying all `13` fixed-price SKUs with localized titles, descriptions, BAM/EUR pricing, image links, and availability.
- **Crawl Header:** Serves `application/xml; charset=utf-8` with `X-Robots-Tag: noindex, nofollow` (via `vercel.json`) so raw XML does not compete with `/shop/product/*/` HTML pages.
- **Limitation:** Live Google Merchant Center account status / feed disapproval diagnostics were **unavailable** in this session.

---

## 3. Shop Category Archive Indexation Policy & Query-Param Cleanup
- Out of `15` localized shop category pages across BS/EN/DE, `13` thinner category archives are marked `noindex,follow` (`lib/gsc-indexing.mjs` `NOINDEX_PATHS`) and excluded from `public/sitemap.xml` (`0` leaks verified), while `/shop/category/web/` and `/en/shop/category/ai/` remain indexable (`index,follow`) in `sitemap.xml`.
- Legacy `?id=` and `?category=` parameters redirect `301` cleanly in `1` hop (live-verified on `/shop/product/web-presence/?id=web-presence`).

---

## 4. Shop UX / Accessibility Note (Live Browser QA 2026-12-15)
- **Desktop `1440×900` `/shop/`:** `0` console errors, `DCL: 1835 ms`, `Load: 2147 ms`, H1 & CTAs visible above fold, interactive 3D exhibition works cleanly.
- **Accessibility Defect Identified:** `<header>` landmark is currently nested inside `<main>` on `/shop/`. **Recommendation (Approval-Safe Refactor):** Move the exhibition `<header>` above `<main>` in the shop shell without changing visual positioning or 3D canvas initialization.
