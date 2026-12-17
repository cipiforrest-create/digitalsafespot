# Rollback Plan — SEO, GEO, AEO & CTR Edits (`2026-12-15`)

**Critical Caution:** Branch `feat/shop-exhibition` contains extensive **pre-existing uncommitted work** (`concierge/client/shop*.ts`, `concierge/shop-exhibition.mjs`, `tools/blender/`, `tools/previews/`, `docs/blog-drafts/`, etc.). **NEVER run `git reset --hard` or `git checkout -- .`**, as that would destroy pre-existing exhibition work!

---

## Safe Surgical Rollback Procedure (File-by-File)

To revert only specific SEO audit changes while preserving `feat/shop-exhibition`:

1. **Middleware 1-Hop `410` Change:**
   - Revert only `middleware.js` (`isRetiredLegacyPath` placement) and `concierge/tests/routing-policy.test.ts`.
2. **Homepage CSS Minification / Image Dimensions:**
   - Revert `concierge/home-integration/home.bs.html` and `concierge/home-integration/integrate.mjs`.
3. **EN/DE Knowledge Link Injection:**
   - Revert `concierge/znanje/localize.mjs`.
4. **Metadata Trims (Titles & Descriptions):**
   - Selectively restore any individual module in `concierge/znanje/{content,landings,localized-guides,localized-services,cluster1..5,cluster1..5-localized}.mjs`, `concierge/seo-copy.mjs`, `en/landing-web.html`, or `*second-brain-os.html`.
5. **Hero Fold & Mobile Tap Target CSS:**
   - Revert `.visual-hero.offer-hero` / `.language-nav a` edits in `ai-concierge-preview/visual-experience.css`.
6. **Preview `noindex` / CSS Minification / `llms.txt` Disambiguation:**
   - Revert `concierge/publish.mjs`, `llms.txt`, `tests/published-hreflang.test.mjs`, and `concierge/tests/localized-pages.test.ts`.
7. **Regenerate `public/` Cleanly:**
   - After any source rollback, run `npm run build` followed by all 6 `AGENTS.md` verification commands (`typecheck`, `lint`, `npm test`, `node --test tests/*.test.mjs`, `node concierge/check-links.mjs`).
8. **Audit Artifacts:**
   - Delete `seo-intelligence/` and remove `'seo-intelligence'` from `concierge/build.mjs` + `tests/site-localization.test.mjs` if reporting folder is no longer desired.
