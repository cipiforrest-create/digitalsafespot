# Search visibility audit, 15 December 2026: what was checked and changed

Source: "Digital X Search Visibility Audit" PDF (50.5/100). Its technical claims were checked against the source at
`3f72e7e3` and, with ordinary requests, the live site on 15 December 2026.

| Audit claim | Result |
|---|---|
| Headings join words ("seu gotov paket") | Valid: `<br>` without a space. Fixed at build time and in the middleware |
| www and non-www both live | Wrong: www redirects to non-www in one hop. Old www results in Google need time |
| Missing canonical, robots or JSON-LD | Wrong on every page checked; no JSON-LD block fails to parse |
| `llms-full.txt` corrupted | Wrong: complete, no duplicate lines, live copy matches the build |
| Redirect guide unreachable | Wrong: returns 200 |
| robots.txt misses AI crawlers | Low impact: `User-agent: *` already allowed them. Named now. Perplexity says Perplexity-User generally ignores robots.txt |
| Name shared with other "Digital X" firms | Valid: every Organization node now has `disambiguatingDescription` |
| Literal German | Partly valid: three phrases fixed. "ANGEBOTS", "Site Maintenance" and "interviewen" are not on the site |
| Shop and service pages overlap | Valid: handled in the second release |
| City pages for Mostar, Banja Luka, Tuzla | Not done: merged on purpose, no local proof |

Not verified: the audit's competitor, review-site and study figures.

`<lastmod>` was kept for pages where only heading spaces or the schema description changed.

## Release 2: money pages

- Package pages for web presence, shop, AI assistant, automation and SEO link to their service page in BS, EN and DE. The service pages already linked back, except the EN and DE website landing pages, which now do.
- Two package titles lead with the package name instead of the service query: `web-presence` (all languages) and `ecommerce-launch` (BS).
- New sections on the shop, SEO, automation, Sarajevo and pricing pages restate scope the catalogue already publishes. Words in main content, before and after: shop 473 → 959, SEO 683 → 890, automation 457 → 664, Sarajevo 792 → 1037, pricing 918 → 1022.
- Legal statements on the shop page were checked on 15 December 2026 against the FBiH 2009 and 2026 fiscal laws, the RS 2022 fiscal law, Article 47 of the BiH consumer protection law and the Indirect Taxation Authority notice on the VAT threshold. Recheck them when the new FBiH law starts to apply, at the latest August 2027.
- Left out until the owner confirms: revision rounds, who pays AI usage, VAT status, and which payment processors Digital X has integrated. Monri is named only as an example of a processor that publishes shop plugins.
- The 349 sitemap URLs, canonicals, hreflang, prices, SKUs and Merchant feeds are unchanged.
