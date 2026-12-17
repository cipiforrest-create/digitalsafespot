# Entity SEO & Brand Authority Audit — `digital-x-marketing.com`

**Audit Date:** 2026-12-15  
**Canonical Entity IDs:**
- `https://digital-x-marketing.com/#organization` (`Organization` / `ProfessionalService`)
- `https://digital-x-marketing.com/#website` (`WebSite`)
- `${canonical}#page` (`WebPage` localized per route & language)

---

## 1. Entity Consistency & Verification Matrix

| Entity Attribute | Verified On-Site State (`public/` 2026-12-15) | External / Live Search Observation (`2026-12-15`) | Gap / Action |
|---|---|---|---|
| **Brand / Legal Name** | `Digital X` / `Digital X Marketing` (`@id: #organization`) | Collides in broad searches with `digitalxagency.com` | **Fixed on-site:** Added explicit disambiguation in `concierge/publish.mjs` → `llms.txt`. Build external brand-entity corroboration on BiH/DACH profiles. |
| **Street Address (NAP)** | `Patriotske lige bb, Sarajevo` (`0` stale `Stupska bb` strings across all `458` HTML files) | Live search/AI snippet summary still showed `Stupska bb` | **External Action Needed:** Update Google Business Profile & third-party BiH directory entries referencing `Stupska bb`; trigger re-crawl of `/` & `/kontakt.html`. |
| **Founder / Leadership Representation** | `founder.name === "Digital X"` (per `tests/seo-geo-upgrade-2026-11.test.mjs` owner privacy guard; `0` personal founder names) | Clean — complies strictly with editorial honesty policy | Preserve exact `tests/seo-geo-upgrade-2026-11.test.mjs` invariant; link team/methodology transparently via `/tim/`, `/cinjenice/`, `/uredjivacka-politika/`. |
| **Owner-Confirmed `sameAs` Profiles** | Present in Organization JSON-LD, footers, `/cinjenice/`, and `llms.txt` | Needs unified external Bio text matching `Patriotske lige bb` & `digital-x-marketing.com` | Align external social profile bio links & NAP. |

---

## 2. E-E-A-T & Editorial Trust Assessment
- **Verified Strengths:** Dedicated `/o-nama.html`, `/tim/`, `/cinjenice/`, `/uredjivacka-politika/`, `/projekti/`, `/otkazivanje-povrat.html` (indexable across BS/EN/DE), and `/pravne-informacije.html` (indexable across BS/EN/DE).
- **Verified Gap:** Real client projects (`/projekti/eynna-hair/`, `/projekti/star-parfimerija/`) show authentic work without fabricated claims, **but** need genuine owner-supplied quantified outcomes, timelines, and verified customer testimonials to strengthen commercial conversion & off-site entity citations.
- **Compliance Note:** Never treat E-E-A-T as a numeric Google score or fabricate certifications/author bios.
