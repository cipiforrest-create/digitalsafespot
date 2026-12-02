# Search and conversion monitoring

Day zero is the approved deployment date. Log commit, deployment ID, timestamp, cohort, baseline, source and filter with each observation.

| Cadence | Owner | Measurement and action |
|---|---|---|
| Every change | Engineering | Run the six AGENTS.md checks and affected Playwright journeys. Inspect sitemap inclusion, canonical URL, alternate language targets, offer parity and structured data. Investigate new failures before release. |
| Release day | Engineering | Trace both hosts on the homepage, guide, national service and retired Mostar URL. Include a campaign parameter. Check final 200, hop count, retained parameters, robots, sitemap and linked return policy. |
| Weekly | Search lead | Review submitted-page status, unexpected Google-selected canonicals, redirects and internal links. Compare query/page clicks, impressions, CTR and position by raw host, normalized path, device and country. Disclose coverage of named queries. |
| Weekly | Analytics lead | In the verified site GA4 property, compare organic landing sessions, confirmed lead handoffs and booking completions. Match orders to confirmed order records. Check denied, analytics-only and full-consent paths. Exclude internal QA. |
| Monthly | SEO and local lead | Review guide cohorts, local service discovery, GBP calls/website clicks if available, external mentions, relevant referring visits and the calendar. |
| Monthly | Performance lead | Compare mobile and desktop LCP, INP and CLS at field p75 when sufficient data exists. Keep lab observations separate and record browser, viewport, load, cache, network and run count. |
| Days 28, 56 and 90 | Growth owner | Repeat the AI prompt panel and compare citation and mention rates with sample sizes. Examine identifiable referral sessions and sales-confirmed leads separately. Use equal periods and unchanged pages for comparison. |

**Event contract.** A CTA click, form start and attempted submission measure intent. Count a lead after a confirmed delivery response, a booking after calendar confirmation and an order after order confirmation. Deduplicate by submission or order in the system responsible. Use the CRM’s sales-reviewed definition of a qualified lead. Keep names, emails, free text and uploaded documents out of analytics.

**Weekly report fields.** Date range, comparison, property, locale, device, landing URL, cluster, impressions, clicks, CTR, position, organic sessions, submitted and qualified leads, bookings, orders, AI citations/sample, evidence, next action and owner. Mark unavailable metrics explicitly. Report significant engineering regressions immediately. A three-day GSC sample is insufficient for a historical trend.
