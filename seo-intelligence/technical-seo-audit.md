# Technical SEO & Crawlability Audit — `digital-x-marketing.com`

**Audit Date:** 2026-12-15  
**Scope:** Full static build (`public/` = `458` HTML files), routing/middleware (`vercel.json`, `middleware.js`, `lib/routing-policy.mjs`), security headers, DOM semantics, and live HTTPS checks.

---

## 1. Architecture & Tech Stack Detection
- **Hosting & Edge Layer:** Vercel static output (`public/`) + Vercel Edge Middleware (`middleware.js`) + Serverless Functions (`api/concierge/*.js`, `api/lead.js`, `api/capi.js` / `/metrics` tag gateway).
- **Generator Pipeline:** Custom Node/TypeScript static site generator (`concierge/build.mjs`) producing Bosnian (`/`), English (`/en/`), and German (`/de/`) HTML into `public/`.
- **Critical Build Invariant:** `public/` and `.concierge/` must never be edited directly because `npm run build` wipes and regenerates `public/` completely.

---

## 2. Crawlability & `robots.txt` Verification

**Verified `robots.txt` (`https://digital-x-marketing.com/robots.txt`):**
- Allows `/` for `*`, `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, and `Applebot-Extended`.
- Disallows `/api/` explicitly under every user-agent block (RFC 9309 compliant).
- Declares `Sitemap: https://digital-x-marketing.com/sitemap.xml`.
- **Internal File Exposure Check (Live 2026-12-15):** `/AUDIT_REPORT.md` and `/AGENTS.md` both returned `404` in production; `seo-intelligence/` has been added to `excluded` in `concierge/build.mjs` and `tests/site-localization.test.mjs` so internal SEO reports are never copied to `public/`.

---

## 3. HTTP Status, Canonical Host & Redirect Chains

| Check | Observed Live Behavior (2026-12-15) | Status / Assessment |
|---|---|---|
| `http://digital-x-marketing.com/` | `308` → `https://digital-x-marketing.com/` | Single-hop HTTPS enforcement (Good) |
| `https://www.digital-x-marketing.com/` | `308` → `https://digital-x-marketing.com/` | Single-hop www → apex canonical (Good) |
| Legacy `/landing-ai.html`, `/en/landing-ai.html`, `/de/landing-seo.html`, `/google-business-profile.html` | `301` to canonical `/usluge/*` targets | Single-hop permanent redirects (Good) |
| `/shop/product/web-presence/?id=web-presence` | `301` stripping redundant `?id=` | Parameter canonicalization working (Good) |
| `/smart-website-launch/`, `/promocije/smart-website-launch/` | `308` permanent redirect to `/shop/product/smart-website-launch/` | Single-hop permanent redirect (Good) |
| **`/2023/04/27/chapter-106-probe` (slashless WordPress spam URL)** | **2-hop chain:** `301` → `/2023/04/27/chapter-106-probe/` → `410 Gone` | **Fixed locally in `middleware.js`:** `isRetiredLegacyPath(pathname)` now executes before `trailingSlashTarget`, serving `410 Gone` in **1 hop**. Unit test added in `concierge/tests/routing-policy.test.ts`. |

---

## 4. Security Headers & CSP (`vercel.json`)

- **HSTS:** Enforced at edge (`Strict-Transport-Security`).
- **Content-Security-Policy (Live Verified):** Preserves `wss://generativelanguage.googleapis.com`, `https://www.googletagmanager.com`, `https://*.google-analytics.com`, `https://*.analytics.google.com`, `https://pagead2.googlesyndication.com`, `https://www.googleadservices.com`, `https://googleads.g.doubleclick.net`, and Meta domains (`connect.facebook.net`, `www.facebook.com`).
- **Live Browser Console Verification (2026-12-15):** `0` console errors, `0` CSP violations, `0` failed static asset requests across `/`, `/shop/`, and `/usluge/seo-aeo-geo/`.

---

## 5. HTML Hygiene, Image Dimensions & Accessibility Landmarks

| Audit Signal | Before Fix (`2026-12-15`) | After Local Fix (`2026-12-15`) | File / Root Cause |
|---|---:|---:|---|
| Images missing `alt` (across `458` files) | `0` | `0` | Clean |
| Images missing `width` / `height` | **`6`** (`/media/x-stage/light-1536.webp` & `bloom-768.webp` on `/`, `/en/`, `/de/`) | **`0`** | [`concierge/home-integration/home.bs.html`](../concierge/home-integration/home.bs.html) updated with `width="1536" height="1024"` and `width="768" height="512"` + `decoding="async"` |
| Duplicate closing tag wrapper on `/` | Stray duplicate `</section>` after home stage fragment | Removed (`0` strays) | [`concierge/home-integration/home.bs.html`](../concierge/home-integration/home.bs.html) |
| Homepage inline CSS minification | `256,328` bytes total HTML (`140,288` bytes inline `<style>`) | `247,173` bytes (`-9,155` bytes saved per locale) | [`concierge/home-integration/integrate.mjs`](../concierge/home-integration/integrate.mjs) & [`concierge/publish.mjs`](../concierge/publish.mjs) using `esbuild.transformSync(..., { loader: 'css', minify: true })` |
| `<header>` nested inside `<main>` on `/shop/` | Detected in Desktop Browser QA | **Logged for approval-safe refactor** | Visual shop exhibition shell renders `<header>` inside `<main>`; deferred cleanly to post-audit UX pass so interactive 3D exhibition isn't altered unapproved |
| Mobile `.language-nav a` tap targets | `27×27 px` with `2px` gap | Enlarged to `32×32 px` desktop / `34×34 px` mobile, `4px` gap | [`ai-concierge-preview/visual-experience.css`](../ai-concierge-preview/visual-experience.css) |

---

## 6. Broken Links & Validation
- `node concierge/check-links.mjs`: **`337` pages checked, `0` broken internal links** (`LINKS:0`).
- `npm run typecheck`: `0` TypeScript errors.
- `npm run lint`: `0` ESLint warnings.
