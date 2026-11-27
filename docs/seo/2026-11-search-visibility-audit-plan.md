# Plan: fixes from the "Digital X Search Visibility Audit" (November 2026)

Source: `Digital X Search Visibility Audit.pdf` (36 pages, Google Docs export). Checked against this repo and the live
site on 2026-11-25. Previous plan for the earlier report: `docs/plans/2026-11-seo-reanalysis-plan.md`.

The audit says that Digital X has strong on-page work, but buyers find little proof of it anywhere else: no named
people, no measured client results, no published company registration, and few third-party listings. That is the
main point. Several of the audit's technical findings are already fixed or wrong.

## 1. Audit findings checked against the live site and the repo

| Finding (PDF page) | Status on 2026-11-25 | Action |
|---|---|---|
| `/pravne-informacije.html`, `/usluge/ai-visibility-tracker/`, `/de/o-nama.html` cannot be reached (p. 10) | **Already fixed.** All three return 200 with the correct title and H1, on both the apex and `www` hosts. `/ai-visibility-tracker/` (no `/usluge/`) returned 404 | Locked in by a regression test. The short URL now redirects (section 5) |
| `/usluge/izrada-web-stranica/mostar/` duplicates the Sarajevo page (p. 10) | **Already fixed.** It returns a 301 to `/usluge/izrada-web-stranica/` and is not in the sitemap | Locked in by a regression test. Build no city page without real local proof |
| EN/DE footers send buyers to Bosnian legal and team pages (p. 11) | **Valid. Fixed in this change.** 136 EN/DE pages linked to `/tim/`, `/uredjivacka-politika/`, `/privatnost.html` and `/uslovi.html`, even though `/en/…` and `/de/…` copies exist | See section 2 |
| `max-snippet:-1` and JSON-LD missing across the site (p. 26) | **Mostly done.** 341 of 349 sitemap URLs have it. No JSON-LD block fails to parse | The 8 remaining exceptions are listed in section 3 |
| GBP pin is about 52 km from Stupska bb (p. 9) | The coordinates are in `lib/entity-profile.mjs` (`GBP_MAP_URL`). It is unclear whether this is the centre of a service area or a wrong pin | Superseded: owner supplied the exact coordinates and new listing link (section 7). |
| Name collision: T.R. Digital X (Ilidža), Online Digital X (Frankfurt) (p. 10) | `llms.txt` already rules out two foreign namesakes but not the Ilidža business | **Needs the owner.** Add only verified profiles to `SAME_AS` |
| Anonymous authorship and no proven results (p. 10) | Confirmed: `/tim/` says "Digital X tim", and the EYNNA case study says business results are not shown | **Needs the owner.** Publish one named author and one client-approved measured result |
| Not listed in 5 BiH agency lists (p. 1) | A sample from one date. Not checked again | Check each directory before submitting |
| Literal German translations, no Impressum (p. 11) | **Quoted phrases fixed** (section 5). The full German copy has not been reviewed line by line | Native German editor. Get legal advice before publishing an Impressum or USt text |

## 2. Done in this change: EN/DE trust links

- `lib/routing-policy.mjs`: new `TRUST_PAGE_PATHS` and `localizeTrustLinks(html, lang, hasPage)`. On EN/DE pages,
  same-site links to team, editorial, facts and legal pages point to the same-language copy. Absolute URLs, query
  strings and fragments are kept. Language-switcher anchors (with `lang`/`hreflang`) are left alone. If a
  translation does not exist, the link stays as it is.
- `concierge/publish.mjs`: applied in the existing site-wide link pass over `public/en/**` and `public/de/**`.
  The fix runs at build time, so the next deploy keeps it.
- `tests/visibility-audit-2026-11.test.mjs`: unit tests for the rewriter, the three audit URLs and the Mostar
  consolidation. After the build, it checks for zero Bosnian trust links on EN/DE pages and correct sitemap entries.

Result after `npm run build`: no EN/DE page links to a Bosnian trust page. The `/en/` footer now goes to
`/en/tim/`, `/en/uredjivacka-politika/`, `/en/privatnost.html` and `/en/uslovi.html`.

## 3. Sitemap exceptions (recorded, not changed)

Out of 349 sitemap URLs:

| URLs | Exception | Decision |
|---|---|---|
| `/usluge/izrada-web-stranica/`, `/usluge/google-business-profile/` | No static file. The middleware serves them from a source page | Expected. Check over HTTP |
| `/privatnost.html`, `/en/` and `/de/` `privatnost.html` and `uslovi.html` | `index,follow` without `max-snippet:-1`. No JSON-LD | **Snippet policy added** (section 5). No JSON-LD added: legal pages do not need commercial schema. Bosnian `/uslovi.html` is deliberately noindex (`lib/gsc-indexing.mjs`) |
| `/cinematic-digitalx/` (BS/EN/DE) | No robots meta in the static file. The middleware adds headers | Check the live response headers before changing anything |
| `/second-brain-os.html` (BS/EN/DE) | No JSON-LD | Add `WebPage`/`SoftwareApplication` only if it matches the visible content |

`/pravne-informacije.html` is deliberately `noindex` and not in the sitemap. That is current policy, not the
"cannot be reached" bug the audit describes.

## 4. Next steps (owner input or GSC needed)

1. **Days 1–30: identity.** Confirm the legal name, registration and tax wording,
   and the official profiles. Then update `lib/entity-profile.mjs`, `/cinjenice/` and `/pravne-informacije.html`
   together.
2. **Days 7–30: proof.** One named author on `/tim/` (update the tests that currently expect team-only
   attribution). One client-approved measured result for EYNNA Hair or STAR Parfimerija. Genuine reviews, no
   incentives.
3. **Days 31–90: pilots.** Extend the existing pages instead of creating the audit's 8 new pages at once:
   - Web shop payments and fiscalization: link the `/usluge/izrada-web-shopa/` service and the
     `/znanje/web-shop-placanje-dostava-bih/` guide
   - Automation integrations: `/usluge/ai-automatizacija/` should name only the tools the team actually delivers
4. **Measurement.** Track a GSC/GBP baseline. Run the audit's fixed 40-prompt AI visibility check every two
   weeks, recording brand mentions and linked citations separately. Count qualified leads per landing page.

Not doing now: translating EN/DE slugs across the whole site, city or industry pages without local proof, and
DACH euro retainers. The audit's prices are proposals, not approved prices.

## Verification

```
npm run build
node --test tests/visibility-audit-2026-11.test.mjs
```

Result on 2026-11-25 after a full build: all 10 tests in `tests/visibility-audit-2026-11.test.mjs` pass. Across all
of `tests/`, 154 of 174 pass. The 20 failures are in 8 files (cinematic-local-routes, cinematic-seo-proxy,
content-shop-second-brain, growthos-integration, gsc-remaining, homepage-localization,
homepage-localized-cinematic, shop-static-routes). With every file from this change restored to its original, the
same 8 files still fail 20 tests, so those failures predate this work. Causes include missing `cinematic-*/assets/*-perf.js` files, a syntax error in
`gsc-remaining.test.mjs`, and walkers that read `node_modules/`.

## 5. Second round: fixes that needed no owner input

| Fix | Files | Result |
|---|---|---|
| German literal translations quoted by the audit | `concierge/locales/de.json`, `concierge/locales/reviewed.json`, `scripts/translations-de.json`, `de/shop/**` (13 occurrences), `de/kontakt.html` | "Einführung des elektronischen Geschäftsverkehrs" is now "E-Commerce Launch", the badge "SMART WEBSITE LAUFENDE" now reads "SMART WEBSITE LAUNCH", "Messung vor jedem Eingriff" is now "Messung vor jeder Optimierung", and "für alle Bosnien und Herzegowina" is now "für ganz Bosnien und Herzegowina". None of them remain in `public/de/` |
| English calques (p. 11) | `concierge/locales/reviewed.json` | "Don't fit a ready-made package?" is now "Need more than a ready-made package?". "We keep apart what is designed…" is now "We clearly separate what has been designed…" |
| Untranslated Co-Pilot widget ("Usluge · cijene · rješenja") | `js/main.js` | Labels, placeholder, greeting and note follow `<html lang>` (BS/EN/DE). Quick-question buttons still match the Bosnian knowledge base through `data-ask`. The EN/DE greeting says the answers are in Bosnian |
| Inconsistent navigation | 8 hand-maintained `en/*.html` pages, `projekti/index.html`, `projekti/eynna-hair-dizajner-perika/index.html`, `google-business-profile.html` | "Pricing" is now "Price list". The 3 Bosnian pages now use the six standard tabs. `navigation-consistency` passes |
| Snippet policy on legal pages (section 3) | `privatnost.html`, `en/`+`de/` `privatnost.html` and `uslovi.html` | `index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1`. Bosnian `/uslovi.html` stays noindex |
| Short tracker URL cited by the audit | `vercel.json` | `/ai-visibility-tracker` and `/ai-visibility-tracker/` → 301 → `/usluge/ai-visibility-tracker/` |
| Broken test scope | `tests/site-localization.test.mjs` | The walker skips build output, dot directories and generator-owned sections, and accepts a Bosnian alternate that moved to its clean service URL. 49/49 pages are checked; all 4 tests pass |
| Lint configuration | `eslint.config.mjs` | `lib/**` and `tests/**` get `process`, `console` and `URL`, so the 12 `no-undef` errors are gone |

## 7. Address aligned with Google Business Profile (owner, 2026-11-25)

The owner confirmed that the address on the Business Profile is **Patriotske lige bb, 71000 Sarajevo**. Every
reference to the old street (Stupska bb) was replaced: 242 occurrences in 214 source files. That covers
the `PostalAddress` schema, visible copy in BS/EN/DE, `llms.txt`, `llms-full.txt`, translation keys and values,
and the tests that pin the address. The audit text above is left as written.

**Update:** The owner confirmed postal code **71000** and supplied exact coordinates **43.878031175370054, 18.410297111384523**, replacing the street midpoint. The [new Maps link](https://maps.app.goo.gl/DrnaKxau9JSRCkHEA) resolves to the same Digital X listing (Knowledge Graph ID `/g/11ntfjpll8`). The website uses the supplied coordinates for structured data and the listing URL for Maps links. No Google account settings were changed.

## 6. Official profiles (provided by the owner, 2026-11-25)

| Profile | URL | Check |
|---|---|---|
| Google Business Profile | `share.google/t0jbmAwUg2G1zVuLu` | Resolves to Knowledge Graph `/g/11ntfjpll8`, the same profile as `GBP_MAP_URL`. Already in `sameAs`; now also in `llms.txt` |
| Facebook | `https://www.facebook.com/digitalxmarketing.ba/` | **New.** Facebook returns 400 to scripted requests, so this check could not confirm it. The owner should open it once while logged out |
| Instagram | `https://www.instagram.com/digitalxmarketing.ba` | 200, handle matches. Was only in the homepage footer and `sameAs` |
| YouTube | `https://www.youtube.com/@DigitalXMarketingSarajevo` | 200, handle matches. Was in `sameAs` only, not in visible footers |

Where they appear now:
- **Single source:** `lib/entity-profile.mjs` (`SOCIAL_PROFILES`, `SAME_AS`)
- **`sameAs` in Organization JSON-LD:** on every generated page, plus the hand-maintained `index.html`, `blog/index.html`, `en/index.html` and `de/index.html`. The EN/DE homepages previously listed Instagram only
- **Visible footer links:**
  - `concierge/visual-pages.mjs`: homepage, about, contact, services, shop concierge pages in BS/EN/DE
  - `concierge/znanje/build.mjs` and `concierge/znanje/localize.mjs`: guides, industries, team, facts in BS/EN/DE
  - The hand-maintained homepages
  - In all, 331 published pages
- **`/cinjenice/`:** both profile tables
- **`llms.txt`:** the contact section

Not yet linked: 33 older hand-maintained pages whose footer has no contact column. These are `growthos`, `second-brain-os`, the `landing-*` pages, the legal pages, `404`, `hvala` and the GBP landing, in BS/EN/DE. Their `sameAs` comes from the middleware, so search engines still see every profile.

Platforms that still need an account or listing (owner action):
1. **LinkedIn company page.** It is the most important missing profile for B2B. Add it to `SAME_AS`/`SOCIAL_PROFILES` once it exists.
2. **Clutch, Sortlist, GoodFirms and DesignRush agency profiles.** These are the directories named in the audit (p. 1, p. 26).
3. **Local BiH directories: Akta.ba, izradawebstranica.ba, CompanyWall.** Use the same name, address and phone as on GBP. This also separates Digital X from T.R. Digital X in Ilidža.
4. **Add each one to `SAME_AS` only after it is live and verified.**

Still open, and not something code can fix safely: a line-by-line review by a native German editor, any Impressum or
USt text (needs legal advice), the legal identity, named authors, and client-approved results.

The two remaining sitemap exceptions in section 3 are unchanged:
- `/cinematic-digitalx/`: the live response already carries JSON-LD from the middleware.
- `/second-brain-os.html`: the live page already has JSON-LD and the full robots policy from the middleware. The static file simply lacks it before the edge layer runs.
