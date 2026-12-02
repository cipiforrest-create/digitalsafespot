# Search implementation report

Branch codex/search-growth-2026-11-28, based on 5236fa0d. Work date 28 November 2026. This report covers the repository changes and local release evidence for the apex site in BS, EN and DE.

| Work | Before | Change and verification target |
|---|---|---|
| Host and retired-city redirects | Production www Mostar returned two redirects. The same path on the apex took one. | Route all four retired city names and their slash/index variants directly to the national service. Use explicit 301 status for canonical host redirects and retain query parameters. Verify again on the actual CDN after an authorized deployment. |
| Website procurement journey | The national service already linked to Sarajevo. The educational guide also appeared for the national commercial query. | Add a contextual project-preparation guide to the service and keep the existing Sarajevo buying path. No URL changes. |
| Local SEO and chatbot content | Existing answers repeated general claims. GSC identified 83 English chatbot guide impressions and 25 Maps guide impressions in the observed three days. | Refresh titles, descriptions and answer-first copy in three languages. Explain custom-request escalation, catalogue pricing, a Maps profile check and how to record AI references. |
| Mobile service page | At a 390 px viewport the national service expanded to 459 px. | Use a shrinkable mobile grid column, keeping pricing details accessible in the table. |
| Analytics and delivery | The analytics button stored an ambiguous permission. A successful HTTP response alone could trigger a lead event, including repeat submissions. | Save the explicit analytics choice, restore it on legacy pages, and record a single event for a confirmed submission ID. Preserve server-side idempotency and the existing event name. |
| Publication | Static crawl found missing full robots directives on three cinematic pages and missing JSON-LD on three privacy pages. The build exclusion set omitted tests. | Publish the shared index directive and localized privacy WebPage metadata. Match the policy revision displayed in each language. Exclude internal tests and verify documentation is absent from public output. |

Primary source changes are in the publishing and build scripts, SEO copy and locale review data, service and routing policies, Vercel redirects, the landing grid, shared consent UI and concierge form handling. The accompanying Node and Playwright regressions cover the public output, redirects, mobile layout, consent across templates and confirmed lead events. Generated output belongs to the normal build pipeline. All content improvements use existing routes.

## Baseline and follow-up

Baseline Chrome on the local preview used 390 × 844 and 1440 × 900 viewports, a new context per viewport, blocked external services and a single sample per page. Baseline local LCP in milliseconds for mobile/desktop was 13584/712 on home, 5260/856 on the national service, 3296/1264 on the English chatbot guide, 2220/452 on the Smart Website Launch product, and 176/552 on contact. The first navigation included substantial local process startup delay. Use comparable repeated runs and field data for a performance claim. Field INP, qualified leads and indexing changes require post-release data.

## Release and rollback

Run all six repository checks and the browser journeys. Keep the revision and deployment ID with the checks. After approval, trace public host/legacy redirects, verify the three locales, test the published consent states and compare real outcomes at 28, 56 and 90 days. Roll back by reverting the affected implementation commit, rebuilding from source, re-running the same checks and redeploying the prior approved revision if required.

External dependencies include a longer Search Console export, a verified GA4 property, permission for client metrics, accessible AI-engine responses, and production release approval. The companion reports contain the keyword map, 90-day editorial deadlines, competitor evidence, draft outreach and monitoring definitions.
