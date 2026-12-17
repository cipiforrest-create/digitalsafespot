# Continuous SEO, GEO, AEO & Visibility Monitoring Plan — `digital-x-marketing.com`

**Important Status Notice:** Continuous automated background monitoring or cron scheduling is **NOT active** in this environment unless explicitly authorized and configured by the owner. Below are reusable operational runbooks.

---

## 1. Daily Checks (Availability, Robots & Critical Indexability)
- Verify HTTP `200 OK` on `/`, `/en/`, `/de/`, `/shop/`, `/usluge/seo-aeo-geo/`, and `/sitemap.xml`.
- Confirm `/robots.txt` allows `/` and disallows `/api/`.
- Confirm `/en/ai-concierge-preview/` and `/de/ai-concierge-preview/` keep `<meta name="robots" content="noindex,follow">` and `/2023/...` spam URLs return `410 Gone` in 1 hop.
- Confirm internal files (`/AGENTS.md`, `/AUDIT_REPORT.md`, `/seo-intelligence/`) continue returning `404`.

## 2. Weekly Checks (GSC Performance, Rankings & CTR)
*(Requires live Google Search Console & GA4 owner sign-in)*
- Compare 7d vs. prior 7d clicks, impressions, weighted CTR, and average position across `BA`, `HR`, `RS`, `UK+US`, and `DACH`.
- Inspect GSC *Page Indexing* counts (`Discovered – currently not indexed` recovery from `211` baseline after EN/DE `/znanje/*` link repair).
- Inspect GSC Merchant/Shopping & Rich Result enhancements to verify `0` Offer `shippingDetails` / `hasMerchantReturnPolicy` errors.
- Spot-check GTM / GA4 / CAPI event firing and zero duplicate conversions.

## 3. Monthly Checks (GEO/AEO, Content & Competitor Review)
- Re-run the `14`-prompt AI Search & SERP Visibility Matrix (`seo-intelligence/ai-search-visibility.csv`) in BS, EN, and DE to track mention/citation rate movement above the `15.4%` mention / `38.5%` citation commercial sample baseline.
- Audit branded Google/AI output to confirm stale `Stupska bb` disappears in favor of `Patriotske lige bb` and `digitalxagency.com` disambiguation holds.
- Review top-impression / low-CTR pages (`ctr-opportunities.csv`) 28+ days post-deploy; test Variant B titles if any Page 1–2 URL remains under benchmark.
- Run local build & test gate (`npm run build`, `typecheck`, `lint`, `npm test`, `node --test tests/*.test.mjs`, `node concierge/check-links.mjs`) before every release.
