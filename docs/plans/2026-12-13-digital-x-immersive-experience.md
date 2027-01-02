# Digital X Signal | Immersive website plan for Claude Code review

13 December 2026 · Planning only · [Working brief](https://chatgpt.com/space/page_bc716fbd53d08191b03dacc886ea0791)

**Decision from the owner.** Balance a memorable experience with conversions. A visitor should be able to explain what Digital X does after trying one demonstration. Someone ready to act should reach the existing audit, offer or conversation without watching a scene. Test both outcomes separately. An increase in time on site alone proves neither.

**Selected direction.** X Signal leads the design. A visitor’s choice brings two bands of light together on the existing X, then guides the eye to useful content. The precise motion, layouts and wording are proposals. Silver Studio and X Atlas remain references for critique.

**Mandate for Claude Code.** Review this document against AGENTS.md, the working tree and the live site. Return an improved plan in Markdown and a short list of changes with reasons. Challenge the creative idea as well as the engineering. Cite source paths and lines for corrections. Separate observed facts, proposed decisions and unknowns. Do not edit the site, build, publish, submit forms or send data to outside services. Respect the choice of X Signal. Report evidence that challenges it and explain any proposed changes. Stop at review.

## 1. Start with what exists

The evidence below comes from public page text and a read-only inspection of the local working tree at HEAD `67b2211a` with additional uncommitted changes. It is not a clean build, a browser performance trace or a match to a verified deployment. Paths are relative to the repository root.

| Surface | Observed evidence | Implication for review |
| --- | --- | --- |
| [Homepage](https://digital-x-marketing.com/) | The first screen offers a URL check, an example report and AI guidance. The journey introduces the assistant, X and six connected systems. | Preserve a quick route for people with a site and an equally usable route for those without one. Never treat the example report as a real result. |
| [SEO service](https://digital-x-marketing.com/usluge/seo-aeo-geo/) and [product](https://digital-x-marketing.com/shop/product/seo-aeo/) | The service explains the offer starting at 249 KM per month and has a visual selector. | Use its controls as a candidate for a demonstration. Keep the visible answer and catalogue price outside the animation. |
| [Projects](https://digital-x-marketing.com/projekti/) and [contact](https://digital-x-marketing.com/kontakt.html) | EYNNA Hair and DIP Studio illustrate different customer journeys. Project examples and concepts have different evidence value. | Show a real interaction from a case and retain a direct contact route. Label mock examples. Never imply measured gains without evidence. |
| Homepage assembly | `concierge/publish.mjs:68–81` and `concierge/home-integration/integrate.mjs:4–35` replace the original shell with `#dx-home`, keep the film and add home assets. Local chapter copy differs from retrieved live text. | Inspect final output in BS, EN and DE. Do not base the redesign on an old hero template. Reconcile local work with production before editing. |
| Living background | `concierge/visual-pages.mjs:207`, `concierge/client/main.ts:216–219`, `page-effects.ts:11–13` and `ambient.ts:1–83` under that client directory mount a three-layer Canvas 2D field. It uses a cached glyph atlas, capped pixel density, visibility checks and a roughly 30 fps draw cap. | Extend it. Its columns currently fall straight down. On home its reveal follows the film. Opaque surfaces such as `#dx-home` can hide it even if it runs. |
| Major motion | `assets/dx-home/home.js:211–385` loads the Three.js deck on demand, with sprite and poster alternatives. `concierge/client/deck.ts:397–463` owns X geometry and render limits. `concierge/client/cinematic.ts:4–81` runs a separate film with 180 small or 360 large frames. | Preserve these assets. The film bounds decoded images but can fetch the entire sequence. Measure what actually transfers, especially under data saving. Avoid adding a second heavy scene. |
| Navigation and pause | `concierge/client/navigation.ts:8–39` can swap main content using View Transitions. Home and incompatible routes use full navigation. The home journey has `#motion`. Page effects have `[data-motion-toggle]`. | A single GPU scene cannot persist across a normal document load. Match the outgoing and incoming composition. Check which pause control governs each effect and how system preferences change at runtime. |

**Coverage check.** Read the 337 URLs in the existing local `public/sitemap.xml`, resolving directories to `index.html`. Of these, 184 contain both a canvas marked `matrix-background` and a reference to `ai-concierge-preview/assets/main.js`. The other 153 include the blog hub, guides, the web development landing page and the cinematic showcase. This test cannot establish actual visibility, identify every alternate renderer or cover noindex routes. Recount by template and locale after an authorized clean build. Check live pixels separately.

## 2. X Signal and the two alternatives considered

Use the same visitor problem for each. A potential client wants to understand how people searching for their service could reach an enquiry. Each direction retains the existing audit, cinematic X, language links, content and consultation controls.

| Direction | What the visitor does | What changes on screen | Main tradeoff |
| --- | --- | --- | --- |
| **X Signal** | Choose a customer question from a short list. | Two bands of binary digits catch light on opposite edges of the X. Their intersection opens into the exact line of a service page that answers the question. The silver trace ends at the relevant next action. | Best connection between the brand mark and a practical task. Requires precise placement across languages. |
| **Silver Studio** | Compare two versions of the same service page using buttons or a divider. | A polished face of the X reflects the original composition. Turning the face reveals the revised hierarchy, clearer answer and contact route. Both states remain available as HTML. | Makes craft tangible. Preparing credible paired examples for every service costs more. Avoid implying conversion uplift. |
| **X Atlas** | Enter through an existing X Core module, or select a destination from the equivalent list. | The camera moves from the X to a single island. A path connects search intent, the page, an enquiry and a real project. The visitor chooses the next branch. | Strongest exploration of how services connect. Spatial navigation can feel like extra work on phones. Keep the list equally prominent. |

**Design test.** Compare X Signal with the same page in its current state. If visitors remember the effect but miss the service or struggle to act, first simplify the reveal and improve the answer placement. Do not add a second navigation model.

## 3. Proposed X Signal storyboard

The emotional sequence is recognition, curiosity, clarity, discovery, confidence and readiness. The single peak is seeing a question become an answer inside the X. The journey below describes a visitor path across the site. It does not prescribe a new homepage order.

```text
  01  ARRIVE             02  CHOOSE             03  ASK
  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
  │ Headline     ◯  │    │ Web   Growth   │    │ Who is looking? │
  │ [URL] [Check]   │───▶│    ╲  ╱     AI │───▶│ [Price] [Scope] │
  │ Example · Help  │    │     ╳          │    │ Real offer text │
  └────────┬────────┘    └─────────────────┘    └────────┬────────┘
           │                                             │
  Direct audit or consultation                     Choose a question
           │                                             ▼
  06  ACT                05  VERIFY             04  REVEAL
  ┌────────▼────────┐    ┌─────────────────┐    ┌─────────────────┐
  │ Offer · Contact │    │ EYNNA or DIP    │    │ 01 ╲     ╱ 10  │
  │ [Next step]     │◀───│ [View case]     │◀───│     ╳ → Answer  │
  │ Quiet surface   │    │ What was built  │    │ 10 ╱     ╲ 01  │
  └─────────────────┘    └─────────────────┘    └─────────────────┘
```

1. **Arrive.** The current headline, URL field and help links are ready immediately. Keep the opening image intact. Use the margins for depth and leave the reading surface still.
2. **Choose.** Preserve the existing camera journey. On the growth path a narrow silver reflection picks out the corresponding edge of the X. Native links allow a direct jump.
3. **Ask.** On the SEO service, show the existing answer and price immediately. Offer a sample question about cost or scope below it. Before the reveal, moving digits recede.
4. **Reveal.** Let the visitor choose “What does it cost?” Two diagonal highlights meet on the X. The matching edge carries the eye to the actual price line. The price never moves or disappears. Repeating the action selects the answer without replaying the full sequence.
5. **Verify.** Open a relevant case. For EYNNA, trace the path from choosing a product to ordering or asking for a custom option. For DIP, follow a lighting choice to an event enquiry. Keep each claim within the published case.
6. **Act.** The reflection settles into a fine rule next to the existing action. The background becomes still during form entry. Preserve validation, recovery, consent and the confirmation flow.

**Other entrances.** A search visitor can start at step 3 or 5. A reader at the blog hub can open an article, follow a relevant service link and join at step 3. A shopper can move from category to product to step 6. Contact visitors start at step 6. No route requires a visit to home, a drag gesture or a completed animation.

### Visual references for review

[Four X Signal mockups and their generation prompts](x-signal/README.md) illustrate the proposed Bosnian experience. Compare the [homepage audit](x-signal/01-home.png), [X Core selection](x-signal/02-x-core.png), [price reveal](x-signal/03-seo.png) and [mobile assistant](x-signal/04-mobile.png). The mobile view is an alternate entry point. The lighting is the visual cue that connects them.

These are generated stills. Preserve real content, exact logo, binary glyphs, accessible controls and translations in the eventual site. Do not bake the interface into an image. Verify how the effect works through motion, slow loading and reduced motion during prototyping.

## 4. Proposed motion and interaction system

**Signature interaction.** A choice changes what the X reveals. The crossing point belongs to the selected topic and leads to a useful piece of content. Use existing X geometry or its static silhouette as the mask. Keep the rain vertical and vary the brightness of selected glyphs along the diagonals. This preserves the current motion and avoids introducing another particle engine. Use the full reveal at the demonstration and a single edge reflection elsewhere.

The following values are prototype starting points. Compare them against the current design with the same content.

| Element | Normal behavior | Touch, reduced motion or constrained rendering |
| --- | --- | --- |
| Surface and type | Keep the existing black and graphite surfaces, white text, silver reflections, Archivo in the home composition and Inter body text. Use depth behind the headline. Reserve opaque space under text and price blocks. | Recompose the portrait crop. Keep all copy selectable, allow German wrapping and support zoom. Use static depth with motion off. |
| Field | Slowly brighten the outer columns as a section arrives. Scroll velocity can briefly increase the distance between layers. A fine pointer moves a narrow patch of light within the margins. Restore the resting state on exit. | Use section visibility on touch. No device tilt requirement. Use static digits or black for reduced motion. Stop drawing while covered or hidden. |
| X and light | Keep the existing materials, camera anchors and directional light. Animate the reflection across a bevel before revealing the answer. Test a 500–700 ms full reveal. | No camera travel on reduced motion. Mark the selected answer immediately with a silver rule and visible state text. |
| Controls | Allow 120–180 ms for feedback and 220–320 ms for a panel change. Use ease-out for entry and linear mapping for scroll. Optional magnetic movement affects an icon by at most 3 px. | Hit areas and focus rings stay fixed. Enter, Space where appropriate, and tap work without hover. Stop optional motion on pause. |
| Cards and navigation | Use one shared light direction and a subtle edge reflection for selected cards. Retain menu, skip links, history, hash destinations and language changes. Use existing crossfades only where supported. | Render the destination immediately. Back returns to a useful position. Never make native navigation wait for a scene. |
| Reading and conversion | In long copy, keep motion to the gutters. Dim the field when prices, comparison tables or forms enter view. Keep the field still behind dialogs, forms in use and the Concierge. | Preserve contrast at the brightest frame. No scrolling traps, forced introductions, hidden information or focus changes from decoration. |

## 5. Prototype briefs for a later authorized phase

Compare X Signal and the current page with the same task, copy, device sizes and action. The SEO pricing example is a proposed test case. The first conversion path remains open. Use local fixtures and inert submissions. Record what a visitor understands, which action they choose, whether they can skip the interaction and how the route behaves on a phone. Retain the interaction only if it helps visitors understand the offer without delaying their next step.

| Demonstration | Visitor action and visible payoff | Evidence boundary |
| --- | --- | --- |
| Web development | Switch a sample layout between desktop and phone and watch its contact route remain reachable. | Use real responsive HTML and the same content. |
| Marketing | Pick one of two example ad promises. The matching landing headline and next action light up. | Label examples. Show message alignment without simulated returns. |
| SEO, AEO and GEO | Pick a customer question. Trace it to the service answer, price and source. | Use published copy. No invented rankings or AI citations. |
| AI automation | Choose a sample enquiry and inspect the extracted task, proposed reply and human approval step. | Use fixtures only. Send nothing and collect no personal data. |
| Branding | Apply one approved mark and type treatment to a webpage, product card and campaign layout. | Use owned assets. Preserve the Digital X palette around the example. |
| Digital transformation | Follow one example enquiry from form to assignment to follow-up. Select a missed step to see its consequence. | Label the workflow as illustrative. Do not imply a live integration. |

These demonstrations describe capabilities, not a replacement taxonomy for the six current X Core modules. Map them to appropriate existing pages before creating any new pages.

**Second prototype.** Trace an actual path from homepage to service, project and contact. Repeat from a direct article and a product link. Compare the active journey with motion off and a forced renderer failure. The visitor must reach the same information and actions without detours in every version.

## 6. Technical proposal for scrutiny

1. **Share policy first.** Keep Canvas 2D, Three.js, the existing frame player, CSS and native navigation. Reuse the existing build. One controller per document should reconcile system motion preference, explicit pause, document visibility, active section, input type and resource limits. Leave each renderer in charge of drawing its own active scene. Avoid a global loop that wakes idle scenes.
2. **Make inheritance automatic.** Trace `concierge/visual-pages.mjs`, `concierge/znanje/build.mjs`, `concierge/publish.mjs` and `concierge/build.mjs`. Compare a shared template helper with a final publication step for standalone pages. Prefer the smallest hook that covers each family once. Reuse the existing mount on Concierge pages. For pages without it, load only the common background entry, not the assistant or deck. Guard against duplicate initialization, embedded demos and pages with their own canvas.
3. **Treat surfaces as part of the system.** Default new pages to a quiet field. Let sections request cinematic, reading, demonstration or form behavior. Keep a single decorative canvas outside swapped content, hidden from assistive technology and pointer input. Rebind observers on swaps. Use a local mask around text. Never remove every opaque surface just to expose the field.
4. **Limit work.** Capture measurements on layout changes and resize. Cache them outside animation frames and pointer handlers. Use IntersectionObserver and visibility events to sleep. Preserve existing pixel and decoding limits until profiling supports a change. Favor data-saving posters before optional downloads. Let the active scene yield on errors, context loss, tab changes or route cancellation. Dispose listeners, outstanding work, bitmaps and GPU resources on teardown.
5. **Preserve routing.** Test same-document transitions and full loads independently. Match edge position and lighting through the destination’s own default composition. Do not serialize personal inputs. Restore focus, anchors, browser history, language, metadata and one page view per navigation. Test rapid navigation, a pending dialog and restoration from the browser cache.
6. **Protect publication.** Never hand-edit `public/` or `.concierge/`. Preserve canonical hosts, slugs, current indexation exceptions, reciprocal alternates on eligible pages, sitemap rules, catalogue IDs, prices, translated currency display, visible schema parity, CSP, consent defaults and tracking. Translate every new visible string and accessible label into BS, EN and DE. Keep one early H1, ordered headings and only the existing eligible LCP image at high priority.

## 7. Proposed phases and evidence to advance

| Phase | Work after authorization | Evidence required before expansion |
| --- | --- | --- |
| 0. Baseline | Reconcile local changes. Capture production and isolated preview screenshots, page coverage, request traces and conversion paths by device and locale. | Identify template owners and distinguish existing defects from new ones. Record a known working version for rollback. |
| 1. X Signal trial | Prototype one X Signal interaction privately. Include direct and exploratory routes. | Compare service comprehension, brand recall, task completion, time to action and accessibility against the baseline. Record any changes required before integration. |
| 2. Shared behavior | Trial the shared field on a standard service and a standalone article. Wire pause, visibility and fallback behavior. | Exactly one background owner. No additional heavy scene on the reading page. No drawing when hidden. Both templates work with scripts disabled for core content and navigation. |
| 3. Connected journey | Integrate the chosen signature in a private preview with X Core, the film, a real case and contact. | Match desktop and portrait compositions at start, middle, end and fast jumps. Validate keyboard, touch, pause and reduced motion on real devices. |
| 4. Site coverage | Extend by template to blog, guides, landing pages, portfolio, category, product, contact and remaining routes across locales. | Route report accounts for every page including noindex and intentional static states. Compare links, content, price, schema, consent and action tracking. |
| 5. Release decision | Present evidence, remaining risks, rollout groups and rollback steps for explicit approval. | Only after approval, enable by page family and compare each group with baseline. Disable the enhancement for the affected family on failure. Restore the verified prior release if the underlying flow is impaired. |

**Acceptance proposals.** Set numerical conversion tolerances and sample sizes from actual traffic before rollout. Compare completed audits, qualified enquiries and order actions separately where measurable and permitted. Use the same task in each variant. Record whether visitors can explain the demonstrated service and recall Digital X unprompted. Small usability sessions inform design but cannot establish a conversion lift.

Target mobile and desktop field p75 LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1, with no material regression from baseline. Compare lab runs under the same conditions before release. Field results require sufficient post-release data. Check text contrast on the brightest frame, zoom, keyboard focus, live motion preference changes, mobile data saving, WebGL loss, a failed asset, slow connection and native back/forward. Fail closed to readable HTML and direct contact links if enhancement fails.

**Required checks before any future commit or deployment**, in an authorized isolated checkout. All six must pass with zero warnings, broken links or JSON-LD parse errors. Also run the browser suite and review screenshots, network traces and real phone behavior. Reconcile `concierge/tests/home-motion.spec.ts` with tests that still assume the old hero.

```powershell
npm run build
npm run typecheck
npm run lint
npm test
node --test tests/*.test.mjs
node concierge/check-links.mjs
npm run test:browser
```

## 8. What Claude Code should return

- A prioritized review with source evidence, visitor impact, recommended correction and verification for each finding.
- A side-by-side creative critique. Identify which interaction is most specific to Digital X and which can be removed without losing meaning. Offer a better alternative if all three fall short.
- A corrected map from source templates to published routes, including any double mounts, missing controls, alternate renderers or stale test assumptions.
- A revised, self-contained plan with proposed file boundaries, dependency order, performance budgets, test matrix, release gates and rollback. Explain any proposed dependency against the current stack.
- A short list of decisions that genuinely need the owner. Start with which conversion path should anchor the comparison and where real-time 3D earns its cost. Keep unapproved ideas labeled as proposals.

Stop after the review. The storyboard and prototype briefs are planning material. The direction is selected. No interactive prototype has been built and implementation and production changes remain unapproved.
