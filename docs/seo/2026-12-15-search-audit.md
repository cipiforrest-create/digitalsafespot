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
