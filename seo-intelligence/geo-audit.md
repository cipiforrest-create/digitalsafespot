# GEO (Generative Engine Optimization) Audit — `digital-x-marketing.com`

**Audit Date:** 2026-12-15  
**Scope:** Entity clarity, brand disambiguation, citation accuracy, AI crawler policies, `llms.txt` / `llms-full.txt`, and live 14-prompt AI/SERP visibility findings.

---

## 1. AI Crawler Access & `llms.txt` Status

- **`robots.txt` Policy (Verified Live 2026-12-15):** Explicitly permits `/` (and disallows `/api/`) for `*`, `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, and `Applebot-Extended`.
- **`llms.txt` & `llms-full.txt`:** Generated cleanly in `concierge/publish.mjs` and synced to root [`llms.txt`](../llms.txt). Notably, per Google Search Central guidance, `llms.txt` is treated strictly as an optional machine-readable summary for external AI assistants and **not** as a Google ranking requirement.

---

## 2. Critical GEO Findings Observed Live (`2026-12-15`)

### Finding 1 — Brand Entity Collision (`digitalxagency.com`)
- **Evidence:** On the branded discovery query `"Digital X" Sarajevo marketing OR "digital-x-marketing.com"`, search/AI aggregation referenced unrelated domain `digitalxagency.com` alongside `digital-x-marketing.com`.
- **On-Site Fix Applied (`2026-12-15`):** Added explicit brand disambiguation statement inside `llms.txt` generation in [`concierge/publish.mjs`](../concierge/publish.mjs) and synced [`llms.txt`](../llms.txt), clarifying that Digital X Marketing (`digital-x-marketing.com`, Sarajevo, Bosnia & Herzegovina) is distinct from `digitalxagency.com` and other similarly named international agencies.

### Finding 2 — Stale Address in External/Cached AI & Search Summaries (`Stupska bb` vs. `Patriotske lige bb`)
- **Evidence:** Static audit confirmed **0** occurrences of legacy `Stupska bb` in `public/` (verified by automated test in `tests/seo-geo-upgrade-2026-11.test.mjs`). However, live Google/AI search snippets on `2026-12-15` (`site:digital-x-marketing.com` and branded query) still surfaced **`Stupska bb`**.
- **Root Cause:** Cached external directory listings, Google Business Profile history, or unrefreshed search snippets retaining the former street address.
- **Required Next Step (Approval/Owner Execution):** Audit and update Google Business Profile (`Patriotske lige bb`), Facebook/Instagram bio links, LinkedIn, Akta.ba / Poslovne.com / BiH business directories, and request GSC re-crawl of `/`, `/kontakt.html`, and `/cinjenice/`.

### Finding 3 — Sample-Based Commercial Mention & Citation Performance
Across `13` non-branded commercial prompts (`2026-12-15` sample; see [`ai-search-visibility.csv`](./ai-search-visibility.csv)):
- **Observed Brand Mention Rate:** `2 / 13` (**15.4%**)
- **Observed Website Citation Rate:** `5 / 13` (**38.5%**)
- **Strengths:** Strong citation performance in web design (`izrada web stranica sarajevo`, `web design agency sarajevo`), `cinematic websites`, `ai chatbot za firme`, and German DACH `SEO Agentur Bosnien`.
- **Weaknesses:** Absent from `seo optimizacija sarajevo`, `digitalni marketing sarajevo`, `best seo agency sarajevo`, `izrada web stranica cijena bih`, `vođenje društvenih mreža cijena BiH`, `izrada landing stranice cijena`, and general `ai automatizacija agencija BiH` — driven primarily by missing third-party reviews/publications and missing `digitalni-marketing-sarajevo` commercial anchor.

---

## 3. GEO Editorial Guardrails
- Maintain strict adherence to `AGENTS.md` honesty rules: never invent founder names, fake client metrics, search volumes, or guaranteed AI mention frequencies.
- Ground authority via verifiable facts (`/cinjenice/`), editorial standards (`/uredjivacka-politika/`), and third-party corroboration rather than promotional superlatives.
