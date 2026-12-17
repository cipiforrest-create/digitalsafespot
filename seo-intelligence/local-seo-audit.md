# Local SEO & Google Maps Visibility Audit — `digital-x-marketing.com`

**Audit Date:** 2026-12-15  
**Target Market:** Sarajevo & Bosnia & Herzegovina (primary local presence), plus Croatia/Serbia/DACH B2B reach.  
**Data Limitation:** Live Google Business Profile (GBP) Insights, photo counts, and live review velocity APIs were **unavailable** in this session.

---

## 1. Local Page Inventory & Status
- **Sarajevo Local Service Hubs:**
  - `/usluge/izrada-web-stranica/sarajevo/` (Cited `[10]` in live `"izrada web stranica sarajevo" agencija` search; `25` historical GSC impressions)
  - `/usluge/lokalni-seo-sarajevo/` (Linked from `/en/blog/` and `/de/blog/` hubs too via `localize.mjs`)
  - `/usluge/google-business-profile/` (Pre-rendered statically into `public/` to avoid Edge dependency)
  - Consolidated city pages (`/tuzla/`, `/zenica/`, `/mostar/`): Cleanly consolidated per `tests/seo-geo-upgrade-2026-11.test.mjs` without thin doorway bloat.

---

## 2. Verified Local Findings

1. **P0 Off-Site NAP Split (`Stupska bb` vs. `Patriotske lige bb`):**
   - **On-site:** `Patriotske lige bb, Sarajevo` is uniform across all `458` HTML files, JSON-LD `LocalBusiness`, `/kontakt.html`, and `/cinjenice/`.
   - **Off-site / Live Search Cache (`2026-12-15`):** Branded SERP/AI summary for `"Digital X" Sarajevo` still reports **`Stupska bb`**. Inconsistent NAP weakens local pack confidence for `seo optimizacija sarajevo` and `digitalni marketing sarajevo`.
   - **Required Action (Owner Approval):** Verify live GBP address matches `Patriotske lige bb`, update legacy citations (e.g. Akta, Poslovne, Instagram/Facebook About sections, older press mentions), and never alter GBP settings without explicit owner approval.
2. **Sarajevo Local Commercial Coverage Gap:**
   - Digital X is cited on `izrada web stranica sarajevo` and `web design agency sarajevo`, **but omitted** on `seo optimizacija sarajevo`, `digitalni marketing sarajevo`, and `best seo agency sarajevo` in the `2026-12-15` live sample (`optimizacija.ba`, `adhive.agency`, `lilium.ba`, `omedia.ba`, `nevis.ba` dominate).

---

## 3. Local Optimization Plan (No Doorway Pages)
- **Within Safe Codebase Scope (Done):** Tightened hero fold on `/usluge/seo-aeo-geo/`, fixed truncated titles/descriptions on Sarajevo service pages, and verified static pre-render for `/usluge/izrada-web-stranica/` & `/usluge/google-business-profile/`.
- **Owner Execution / Approval Needed:**
  1. Reconcile GBP NAP (`Patriotske lige bb`) and verify categories, service areas, hours, and recent project photos.
  2. Activate legitimate post-project review invitations (matching `/shop/product/review-engine/` workflow) for genuine client Google reviews.
  3. Approve creation of dedicated `/usluge/digitalni-marketing-sarajevo/` hub page if desired by business positioning.
