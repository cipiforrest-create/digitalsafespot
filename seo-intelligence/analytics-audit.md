# Analytics, Consent Mode v2 & Attribution Audit — `digital-x-marketing.com`

**Audit Date:** 2026-12-15  
**Scope:** Head tracking bootstrap (`lib/tracking-head.mjs`), Consent Mode v2 behavior, GTM Tag Gateway (`/metrics`), Meta Pixel + `/api/capi`, and live network captures.

---

## 1. Unified Tracking Coverage (`458` Generated HTML Pages)
- **Coverage:** `100%` of `458` generated HTML files embed the unified `dx-tracking-head` bootstrap (`GTM-MRZ2SZT7` loaded via first-party `/metrics` proxy, `GA4 G-TY8M7MTJLN`, `Google Ads AW-18400874265`, `Meta Pixel 1167934509327239`, server `/api/capi`, and `/js/dx-tracking.js`).
- **Live Edge Tag Gateway Check (`2026-12-15`):** `https://digital-x-marketing.com/metrics/gtm.js?id=GTM-MRZ2SZT7` returns `200 OK` without CSP errors.
- **Consent Mode v2 Compliance (`AGENTS.md` + `lib/tracking-head.mjs`):**
  - Default consent state initializes cleanly to `denied` prior to GTM execution (`strict: false` preserved per owner decision `2026-12-12`).
  - Supports 3 explicit consent levels: essential-only (`denied`), analytics-only (`analytics` → grants `analytics_storage`), and full (`all` → grants `analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization`).

---

## 2. Live Browser Network Observation (`2026-12-15`)
- On warm homepage load (`1440×900`), live network inspection logged `0` console errors and `0` CSP blocks, **plus** two browser-aborted duplicate/keepalive telemetry requests (`POST /metrics/gs/ccm/collect` and `/metrics/ga/g/c` showing `net::ERR_ABORTED` while parallel matching beacons returned `200`/`204`).
- **Root Cause:** Expected Google Tag Gateway `navigator.sendBeacon` / fetch abort behavior during rapid page reload or overlapping consent update triggers—does not prevent primary `200`/`204` measurement delivery, though worth inspecting in GTM Tag Assistant preview post-deploy to ensure zero duplicate trigger firing.

---

## 3. Attribution & AI Referral Measurement Readiness
- **Unavailable Live Data:** Live GA4 Data API (session counts, conversion rates, phone/WhatsApp/form trigger counts, revenue attribution) was unavailable in this session.
- **Next Recommended Setup (Post-Deploy):**
  1. Create a GA4 **AI Search Referrals** exploration filtering session source/medium against `chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `copilot.microsoft.com`, and `claude.ai`.
  2. Verify GTM conversion triggers cleanly fire once per submission across `/kontakt.html`, `/shop/`, and Concierge lead capture modals without double-counting `capi` + browser Pixel (`event_id` deduplication).
