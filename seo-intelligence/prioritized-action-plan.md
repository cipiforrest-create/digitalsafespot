# Prioritized SEO, GEO, AEO & CTR Action Plan — `digital-x-marketing.com`

**Audit Date:** 2026-12-15  
**Scoring Note:** `0–100` scores below represent an **internal prioritization score** (weighing business impact, search demand, affected URLs, evidence confidence, effort, and risk), **not** a Google ranking score.

| Priority | Score (0–100) | Initiative | Root Issue & Evidence | Status (`2026-12-15`) | Owner / Approval |
|---|---:|---|---|---|---|
| **P0** | 98 | Fix EN/DE `/ai-concierge-preview/` `index,follow` & broken `hreflang` leak | Live probe returned `index,follow` on EN/DE preview pages vs `noindex,follow` on BS (`concierge/publish.mjs`) | **Done locally** (needs deploy) | Auto-verified |
| **P0** | 96 | Repair EN & DE knowledge hub links (`/en/blog/`, `/de/blog/` → `/znanje/*`) | `0 → 23` guide links per locale + `4` sibling links per guide; eliminates `0`-inlink orphan bottleneck | **Done locally** (needs deploy) | Auto-verified |
| **P0** | 95 | Eliminate 2-hop redirect to `410 Gone` on `/2023/...` slashless spam URLs | Live `/2023/04/27/chapter-106-probe` did `301` → `/` → `410`; reordered `middleware.js` to 1-hop `410` | **Done locally** (needs deploy) | Auto-verified |
| **P0** | 94 | External NAP Cleanup (`Stupska bb` → `Patriotske lige bb`) + `digitalxagency.com` disambiguation | On-site `0` Stupska refs; live search snippets still show `Stupska bb`; `llms.txt` disambiguated locally | **On-site Done; Off-site Pending** | **Owner action required** (GBP & directories) |
| **P1** | 92 | Remediate all `88` over-65c `<title>` tags & `29` over-160c descriptions | Prevents SERP truncation across Cluster 1–5, landings, guides, and services | **Done locally** (`0` remaining after final fix) | Auto-verified |
| **P1** | 90 | Add missing `width`/`height` on `6` hero images & minify homepage CSS | Fixed `6 → 0` missing dimensions; reduced `/` HTML by `9,155` bytes (`256,328 → 247,173` bytes) | **Done locally** (needs deploy) | Auto-verified |
| **P1** | 89 | Fix `/usluge/seo-aeo-geo/` above-the-fold CTA clipping & mobile `.language-nav a` tap targets | Desktop CTAs sat at `y=805px`; mobile language switcher was `27×27px` (now `34×34px`) | **Done locally** (needs deploy) | Auto-verified |
| **P1** | 88 | Exclude `seo-intelligence/` from `public/` & clean duplicate `publish.mjs` route entries | Prevent internal audit docs from public exposure; dedupe `growthos`/`second-brain-os` route sets | **Done locally** | Auto-verified |
| **P1** | 86 | Deploy workspace changes & run GSC re-index + sitemap validation | Pushed Commit 1 (`3e337075`) & Phase B Commit 2; production deploy next, GSC resubmit pending | **Deploying; GSC Owner Action** | **Owner GSC access** |
| **P1** | 84 | Connect live GSC & GA4 APIs + log post-deploy 28-day baseline | Historical 2026-11-27 GSC only; live 7d/28d/90d data unavailable locally | **Blocked on auth** | **Owner access required** |
| **P2** | 80 | Launch `/usluge/digitalni-marketing-sarajevo/` commercial hub & social pricing matrix | Added `/usluge/digitalni-marketing-sarajevo/` (BS/EN/DE) & `#paketi-i-obim` on `/usluge/drustvene-mreze/` | **Done (Phase B)** | Auto-verified |
| **P2** | 78 | Native EN & DE URL slugs (`/en/blog/ai-chatbot-guide/`, `/de/blog/ki-chatbot-leitfaden/`) with `301`s | Bosnian URL suffixes weaken EN/DE CTR (`245` impr, `0` clicks on EN chatbot guide) | **Planned (Phase 2)** | **Explicit approval required** (URL/301 migration) |
| **P2** | 76 | Collect owner-approved real client case metrics, outcomes & reviews | Real projects exist without quantified outcomes; needed for GEO/CRO without fabrication | **Planned (Phase 2)** | **Owner data required** |
| **P2** | 72 | Fix `/shop/` ARIA landmark (`<header>` nested inside `<main>`) | Observed in live Chromium accessibility tree on `/shop/` | **Planned (Phase 1.5)** | Approval-safe DOM tweak |
| **P3** | 65 | White-hat PR & showcase submissions (X Signal benchmark PR + Awwwards/CSSDA) | Build authoritative external links & citations in BiH & international design media | **Planned (Phase 3)** | **Owner approval required** |
