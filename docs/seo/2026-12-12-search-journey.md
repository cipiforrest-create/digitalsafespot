# Digital X search and conversion review · 12 December 2026

Local change set for review. No push, deployment, submission to search engines, or account changes.

## Source and evidence

The initially clean checkout was on `codex/search-growth-2026-11-28`, commit `b33ce21d` (7 December). Its only change from `1aeab87f` was the IndexNow record. The pre-edit published HTML matched production byte for byte on the BS, EN and DE homepages and the four Bosnian service routes below. All three pricing pages matched the Git snapshot as well. Vercel returned 403 for deployment metadata, so the exact deployed SHA remains unconfirmed. No files were imported from main.

The search-intent decisions follow the supplied GSC findings. No independent query export was used. Ranking changes and cannibalization outcomes require post-release data.

## Search intent and visitor paths

| Page | Purpose and change |
| --- | --- |
| / | Agency overview. The description offers an existing-site audit or a new website. Removed the generic delivery promise. Kept the hero, audit form, 3D scenes and animations. |
| /usluge/izrada-web-stranica/ | National business website development. Title, H1, description and AI-facing summary distinguish this page from the city page. The comparison table links to products and pricing. |
| /usluge/izrada-web-stranica/sarajevo/ | Local meetings, maps, prices and timing. Kept the city-specific heading and added a direct comparison link. |
| /usluge/web-dizajn/ | Mobile and desktop design, navigation and enquiries. Added the comparison link and differentiated translated headings. |
| /usluge/izrada-web-shopa/ | Catalogue, payment and delivery. Added the Eynna Hair project alongside the existing ecommerce product link. |
| /cjenovnik/#web-paketi | Localized comparison with direct links to both products, a real project and X Signal. Premium Web Presence costs 449 KM. Smart Website Launch costs 499 KM and includes the first three months of the assistant. The customer keeps the website and can disable the assistant or continue with maintenance for 149 KM per month. Terms follow the existing catalogue and Smart Website Launch FAQ. |

The publishing step now applies noindex,follow to preview pages and removes their language alternates. Prices, SKUs, checkout, dependencies and route slugs are unchanged.

## Verification

All 24 live HEAD checks (four variants of the six paths above without fragments) resolved to 200 on the same path at https://digital-x-marketing.com. HTTPS apex took zero hops. HTTP apex and HTTPS www took one. HTTP www took two, first upgrading to HTTPS on www. A separate development-page probe preserved the query string. Live redirects returned 308, while the repository host rule specifies 301. No loop was observed. Investigate provider settings if a single hop from HTTP www is required. No additional host rule was introduced.

Local headless Chrome covered the five intent pages and all three pricing pages at 375 and 1440 pixels. Mobile used reduced motion and disabled JavaScript. Desktop used JavaScript. All 16 checks found one readable H1 and zero viewport overflow. The comparison links had text, keyboard focusability and no right-edge clipping. Pricing checks were repeated with local fonts and media. These are targeted accessibility checks, not a full WCAG or screen-reader audit. Structured data checks cover local parsing and repository assertions. No external rich-result validation or live testing of the proposed changes was performed.

The earlier regression expected Sarajevo in both development titles. The revised test explicitly reserves the city term for the local route while preserving the price, schema and canonical assertions.

The homepage test formerly required the preview root to be indexable. It now explicitly checks noindex,follow for the preview while retaining the indexability assertions for services, pricing and contact.

| Check | Result |
| --- | --- |
| npm run build | Passed, 337 sitemap URLs |
| npm run typecheck | Passed |
| npm run lint | Passed, zero warnings |
| npm test | 373 passed |
| node --test tests/*.test.mjs | 190 passed |
| node concierge/check-links.mjs | 337 pages, zero errors |
| git diff --check | Passed |

## Release gate

Production approval is pending. After an approved release, verify the served HTML, redirect hops and live pricing links. Compare query-to-page distribution, CTR and qualified enquiries over equivalent GSC and analytics periods, separating branded traffic and markets.

## File inventory

This includes generated output. The category archive diffs reflect whitespace around the noindex tag. The cinematic page has a change in robots tag placement. The Google Business Profile page includes the updated related service copy. No changes were made by hand in public or .concierge.

- `ai-concierge-preview/index.html`
- `ai-concierge-preview/pricing/index.html`
- `concierge/.reports/existing-route-inventory.json`
- `concierge/.reports/sitemap-lastmod.json`
- `concierge/locales/homepage-2026-11.json`
- `concierge/locales/reviewed.json`
- `concierge/publish.mjs`
- `concierge/tests/homepage.test.ts`
- `concierge/visual-pages.mjs`
- `concierge/znanje/cities.mjs`
- `concierge/znanje/landings.mjs`
- `concierge/znanje/localized-services.mjs`
- `docs/seo/2026-12-12-search-journey.md`
- `index.html`
- `lib/service-seo.mjs`
- `llms.txt`
- `public/ai-concierge-preview/index.html`
- `public/ai-concierge-preview/pricing/index.html`
- `public/cinematic-digitalx/index.html`
- `public/cjenovnik/index.html`
- `public/de/cjenovnik/index.html`
- `public/de/index.html`
- `public/de/shop/category/ai/index.html`
- `public/de/shop/category/automation/index.html`
- `public/de/shop/category/content/index.html`
- `public/de/shop/category/growth/index.html`
- `public/de/shop/category/web/index.html`
- `public/de/usluge/web-dizajn/index.html`
- `public/en/cjenovnik/index.html`
- `public/en/index.html`
- `public/en/shop/category/automation/index.html`
- `public/en/shop/category/content/index.html`
- `public/en/shop/category/growth/index.html`
- `public/en/shop/category/web/index.html`
- `public/en/usluge/web-dizajn/index.html`
- `public/index.html`
- `public/lib/service-seo.mjs`
- `public/llms-full.txt`
- `public/llms.txt`
- `public/shop/category/ai/index.html`
- `public/shop/category/automation/index.html`
- `public/shop/category/content/index.html`
- `public/shop/category/growth/index.html`
- `public/sitemap.xml`
- `public/usluge/google-business-profile/index.html`
- `public/usluge/izrada-web-shopa/index.html`
- `public/usluge/izrada-web-stranica/index.html`
- `public/usluge/izrada-web-stranica/sarajevo/index.html`
- `public/usluge/web-dizajn/index.html`
- `tests/seo-cinematic-safe.test.mjs`
- `tests/web-journey.test.mjs`
- `usluge/izrada-web-shopa/index.html`
- `usluge/izrada-web-stranica/sarajevo/index.html`
- `usluge/web-dizajn/index.html`
