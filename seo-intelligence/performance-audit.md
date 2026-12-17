# Performance & Core Web Vitals Audit — `digital-x-marketing.com`

**Audit Date:** 2026-12-15  
**Scope:** Static HTML/CSS/asset payload analysis (`public/`), Live Browser QA network/timing captures (`1440×900` & `390×844`), and Core Web Vitals source audit.  
**Data Limitation:** Real-user CrUX field data and external PageSpeed Insights JSON were **unavailable** locally; timings below are **live Chromium headless lab observations** + **static payload measurements**.

---

## 1. Live Browser Lab Timings Observed (`2026-12-15`, Production Pre-Local-Fix)

| Route | Viewport | DOMContentLoaded (ms) | Load Event (ms) | Requests | Console / HTTP Errors | Notable Observation |
|---|---|---:|---:|---:|---:|---|
| `/` (Warm Reload) | `1440×900` | `167 ms` | `1,469 ms` | `50` | `0` console / `0` CSP / `0` 4xx-5xx | Transfer size `280,843` bytes HTML (gzip/raw edge check). H1 visible at `y=158.7px`. |
| `/shop/` | `1440×900` | `1,835 ms` | `2,147 ms` | Clean | `0` console | Interactive 3D shop shell loads cleanly above fold. |
| `/usluge/seo-aeo-geo/` | `1440×900` | `3,712 ms` | `4,009 ms` | Clean | `0` console | Slowest DCL observed in sample; hero padding also pushed primary CTAs down to `y=805px` (fixed in CSS locally). |

---

## 2. Verified CWV & Payload Fixes Implemented Today (`2026-12-15`)

| Issue | Impact Target | Before | After Local Fix | File Modified |
|---|---|---|---|---|
| Missing explicit `width` / `height` on hero/stage images (`/`, `/en/`, `/de/`) | **CLS** | `6` images missing intrinsic dimensions (`light-1536.webp`, `bloom-768.webp`) | **`0`** images missing dimensions; added `decoding="async"` | [`concierge/home-integration/home.bs.html`](../concierge/home-integration/home.bs.html) |
| Unminified inline homepage `<style>` & `@scope` fragments | **FCP / LCP / HTML TTFB** | `256,328` bytes local HTML | **`247,173` bytes** (`-9,155` bytes saved per locale across BS/EN/DE) | [`concierge/home-integration/integrate.mjs`](../concierge/home-integration/integrate.mjs), [`concierge/publish.mjs`](../concierge/publish.mjs) |
| Duplicate stray `</section>` wrapper in home stage | **DOM Parse Cleanliness** | Stray `</section>` after hero integration | Removed | [`concierge/home-integration/home.bs.html`](../concierge/home-integration/home.bs.html) |

---

## 3. Existing Performance Safeguards Preserved
- `concierge/client/ambient.ts`: `IntersectionObserver` gating + cached DOM geometry outside animation frames (no continuous offscreen `getBoundingClientRect()` loop).
- `concierge/visual-pages.mjs`: `fetchpriority="high"` reserved strictly for the single eager above-the-fold LCP image.
- `vercel.json`: Long-lived immutable caching (`max-age=31536000, immutable`) configured for `/assets/fonts/*`, `/fonts/*`, `/media/frames/*`, and hashed `/ai-concierge-preview/assets/*-[A-Z0-9]{8}.js`.

---

## 4. Remaining Performance Optimization Opportunities (Next Phase)
1. **Inline CSS Budget (`140,288` bytes inline `<style>` on `/`):** Even after CSS minification (`-9.15 KB`), the homepage embeds ~`140 KB` of inlined CSS in initial HTML to keep FCP single-trip. Auditing unused CSS rules or splitting non-critical scroll-stage CSS into an async cached sheet could shrink raw HTML size further—test carefully against FCP/CLS regressions before changing.
2. **Subpage DCL on `/usluge/seo-aeo-geo/` (`3,712 ms` lab DCL):** Audit script execution order & asset size on `/usluge/*` pages after deploying today's build, and validate mobile PageSpeed / CrUX once live traffic accumulates.
