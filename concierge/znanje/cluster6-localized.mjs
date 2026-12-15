// EN/DE versions of the cluster 6 guides (see cluster6.mjs). Same evidence, same dates; links stay in-locale.
const a = (href, text) => `<a href="${href}">${text}</a>`;
const ext = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
const fig = (name, alt, caption) => `<figure class="guide-figure"><img src="/media/znanje/${name}.webp" srcset="/media/znanje/${name}-768.webp 768w, /media/znanje/${name}.webp 1200w" sizes="(max-width:760px) 92vw, 740px" width="1200" height="675" loading="lazy" decoding="async" alt="${alt}"><figcaption>${caption}</figcaption></figure>`;
const table = (head, rows) => `<div class="table-wrap"><table><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([th, ...td]) => `<tr><th scope="row">${th}</th>${td.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const W3C = 'https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html';
const MDN_RM = 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion';
const MDN_SD = 'https://developer.mozilla.org/en-US/docs/Web/API/NetworkInformation/saveData';
const G_LOC = 'https://developers.google.com/search/docs/specialty/international/localized-versions';
const G_MULTI = 'https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites';
const G_REDIR = 'https://developers.google.com/search/docs/crawling-indexing/301-redirects';
const MDN_308 = 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/308';

export const cluster6Localized = [
  {
    path: '/znanje/premium-web-ili-smart-website-launch/',
    article: true,
    published: '2026-12-15',
    cover: '/media/znanje/cluster6-web-packages-cover.webp',
    diagram: '/media/znanje/cluster6-first-year-cost-diagram.webp',
    en: {
      crumbs: [['Blog', '/en/blog/'], ['449 KM or 499 KM website', '/en/znanje/premium-web-ili-smart-website-launch/']],
      eyebrow: 'GUIDE · WEBSITE PACKAGES',
      title: 'Website for 449 or 499 KM: Which Package to Choose? | Digital X',
      h1: 'A website for 449 KM or 499 KM: Premium Web Presence or Smart Website Launch?',
      desc: 'The difference between the 449 KM and 499 KM website packages, what happens after three months of the AI assistant, and a worked first-year cost example.',
      keywords: ['website package bosnia', 'smart website launch', 'premium web presence', 'website with ai assistant price', 'website cost km eur'],
      cover: {
        alt: 'Comparison of two website packages: Premium Web Presence from 449 KM and Smart Website Launch at 499 KM with an AI assistant for three months',
        caption: 'Two packages, 50 KM apart at the start. The real difference shows from month four.',
      },
      answer: 'Choose Premium Web Presence (from 449 KM, ≈ €230) if you need a clean presentation website and enquiries through a contact form. Choose Smart Website Launch (499 KM, ≈ €255) if people keep asking you the same questions, especially outside working hours, and you have approved answers for an AI assistant. Both are delivered in 7–14 working days, and you keep the domain, code and accounts.',
      sections: [
        ['Package comparison from the public price list', `<p>Both packages are published in our ${a('/en/cjenovnik/', 'public price list')} with a fixed price and specification. The table below repeats the terms from the product pages, checked on 15 December 2026.</p>
${table(['', 'Premium Web Presence', 'Smart Website Launch'], [
  ['Price', 'from 449 KM (≈ €230), one-off', '499 KM (≈ €255), one-off'],
  ['Scope', 'Presentation website: structure, design, mobile version', 'Up to 5 pages'],
  ['Visual style', 'Clean, fast, mobile-first', 'Cinematic visual experience'],
  ['AI assistant', 'Not included', 'AI Lead Assistant, first 3 months'],
  ['SEO', 'Basic technical SEO, meta tags, sitemap, Schema.org', 'Clean indexable HTML, basic technical SEO, Schema.org'],
  ['Delivery', '7–14 working days', '7–14 working days after materials arrive'],
  ['Ownership', 'You keep domain, code and accounts', 'You keep domain, code and accounts'],
  ['Withdrawal', '15 days for distance contracts; full refund before work starts', 'Same'],
])}
<p>One wording difference matters. ${a('/en/shop/product/web-presence/', 'Premium Web Presence')} costs <strong>“from 449 KM”</strong>, so the price rises if we agree on more pages or a special integration. ${a('/en/shop/product/smart-website-launch/', 'Smart Website Launch')} costs <strong>499 KM for up to five pages</strong>, with a fixed upper limit on scope.</p>`],
        ['What happens after three months of the AI assistant', `<p>The price list says: after three months the website stays yours. You can switch the assistant off or keep it with maintenance for 149 KM (≈ €76) per month.</p>
<ul><li><strong>If you switch it off</strong>, you still have a cinematic website of up to five pages on your domain, with a contact form and no monthly cost for the assistant.</li>
<li><strong>If you keep it</strong>, you move to ${a('/en/shop/product/site-care/', 'website maintenance')} at 149 KM per month. Maintenance has three tiers: 49 KM (basic technical), 149 KM (including the AI assistant) and 249 KM (including automations).</li></ul>
<p>Three months is enough to see how many enquiries the assistant actually receives and how many are useful. How the assistant answers only from approved sources is explained in our ${a('/en/znanje/ai-chatbot-rag-za-web-stranicu/', 'RAG website chatbot guide')}.</p>`],
        ['First-year cost: a worked example', `<p>This is an example, not an offer. It assumes the standard scope without extras. Domain, hosting and any surcharges are confirmed in writing before work starts.</p>
${fig('cluster6-first-year-cost-diagram', 'Bar chart of first-year cost: Premium 449 KM, Premium with basic maintenance 1,037 KM, Smart with the assistant switched off after three months 499 KM, Smart with the assistant all year 1,840 KM', 'First year in four scenarios, calculated from public prices (15 Dec 2026).')}
${table(['Scenario', 'Calculation', 'First year'], [
  ['Premium, no maintenance', '449', '<strong>449 KM</strong>'],
  ['Premium + basic maintenance for 12 months', '449 + 12 × 49', '<strong>1,037 KM</strong>'],
  ['Smart, assistant off after 3 months', '499', '<strong>499 KM</strong>'],
  ['Smart, assistant kept from month 4', '499 + 9 × 149', '<strong>1,840 KM</strong>'],
])}
<p>Compare the last two rows with the value of a single enquiry. If one enquiry the assistant catches at 10 pm is worth more than 149 KM, the numbers work quickly. If there are no such enquiries, Premium is the smarter choice, and you can add an assistant later as an ${a('/en/shop/product/ai-concierge/', 'AI Sales Assistant (from 490 KM)')}.</p>`],
        ['Five questions before you choose', `<ol><li><strong>Do people ask you the same things?</strong> Opening hours, prices, appointments, location, cancellations. If so, an assistant has work to do.</li>
<li><strong>Do enquiries arrive outside working hours?</strong> Many customers write in the evening and at weekends. That is when an assistant helps most.</li>
<li><strong>Do you have approved answers?</strong> The assistant may answer only from content you have confirmed. Without that, it should not be switched on.</li>
<li><strong>Does the visual impression sell your service?</strong> A hotel, clinic, restaurant or brand gains more from a cinematic presentation than, say, a bookkeeping service, which needs a clear list of services.</li>
<li><strong>Do you have photos you are allowed to publish?</strong> A cinematic website without good photos loses its point. If you have none, plan ${a('/en/usluge/produkcija-sadrzaja/', 'content production')}.</li></ol>
<p>For the Smart package, list up to five pages and decide where each one leads the visitor. For a hotel: home, rooms, facilities, location and contact. Add photos you may publish and approved answers about arrival, booking and cancellation. Whether a cinematic site is also fast can be checked with the list in ${a('/en/znanje/cinematic-web-brzina-pristupacnost/', 'Cinematic websites without the penalty')}.</p>`],
        ['Already have a website?', `<p>Then you may not need either package. First run a free ${a('/en/usluge/x-signal/', 'X Signal analysis')} of your current site. It checks the public HTML and technical signals (headings, canonical, structured data, indexing directives) and shows whether the problem is the website or the path to an enquiry. Sometimes ${a('/en/shop/product/speed-optimization/', 'speed optimisation from 99 KM')} or a ${a('/en/shop/product/landing-starter/', 'landing page from 199 KM')} is enough.</p>`],
        ['Sources', `<ul><li>${a('/en/cjenovnik/', 'Digital X price list')}, ${a('/en/shop/product/web-presence/', 'Premium Web Presence')} and ${a('/en/shop/product/smart-website-launch/', 'Smart Website Launch')}: checked 15 December 2026.</li>
<li>${a('/en/otkazivanje-povrat.html', 'Cancellation, refunds and complaints')}.</li>
<li>Prices are in KM; EUR at the fixed rate 1 EUR = 1.95583 KM.</li></ul>`],
      ],
      faq: [
        ['What is the difference between the 449 KM and 499 KM packages?', 'Premium Web Presence (from 449 KM) is a presentation website with mobile design, basic SEO and a contact form. Smart Website Launch (499 KM) includes a cinematic website of up to five pages and an AI Lead Assistant for the first three months.'],
        ['What happens to the AI assistant after three months?', 'The website stays yours. You can switch the assistant off with no monthly cost or keep it with the maintenance plan at 149 KM per month.'],
        ['How long does delivery take?', 'Both packages are planned for 7 to 14 working days. For Smart Website Launch the time runs from receipt of content and materials.'],
        ['Who owns the website?', 'In both packages the client keeps 100% ownership of the domain, code and accounts.'],
        ['Can I withdraw after ordering?', 'You have 15 days to withdraw from a distance contract and a full refund if you withdraw before work starts, under our cancellation and refund terms.'],
      ],
      related: [['/en/shop/product/web-presence/', 'Premium Web Presence — from 449 KM'], ['/en/shop/product/smart-website-launch/', 'Smart Website Launch — 499 KM'], ['/en/cjenovnik/', 'Price list and package comparison']],
    },
    de: {
      crumbs: [['Blog', '/de/blog/'], ['Website für 449 oder 499 KM', '/de/znanje/premium-web-ili-smart-website-launch/']],
      eyebrow: 'RATGEBER · WEBSITE-PAKETE',
      title: 'Website für 449 oder 499 KM: Welches Paket passt? | Digital X',
      h1: 'Website für 449 KM oder 499 KM: Premium Web Presence oder Smart Website Launch?',
      desc: 'Der Unterschied zwischen den Website-Paketen für 449 KM und 499 KM, was nach drei Monaten KI-Assistent passiert und ein Rechenbeispiel für das erste Jahr.',
      keywords: ['website paket bosnien', 'smart website launch', 'premium web presence', 'website mit ki assistent preis', 'website kosten km eur'],
      cover: {
        alt: 'Vergleich zweier Website-Pakete: Premium Web Presence ab 449 KM und Smart Website Launch für 499 KM mit KI-Assistent für drei Monate',
        caption: 'Zwei Pakete, 50 KM Unterschied zum Start. Der echte Unterschied zeigt sich ab dem vierten Monat.',
      },
      answer: 'Wählen Sie Premium Web Presence (ab 449 KM, ≈ 230 €), wenn Sie eine saubere Präsentationswebsite und Anfragen über ein Kontaktformular brauchen. Wählen Sie Smart Website Launch (499 KM, ≈ 255 €), wenn Ihnen Kunden immer wieder dieselben Fragen stellen, besonders außerhalb der Arbeitszeit, und Sie freigegebene Antworten für einen KI-Assistenten haben. Beide werden in 7–14 Arbeitstagen geliefert; Domain, Code und Konten bleiben Ihre.',
      sections: [
        ['Paketvergleich aus der öffentlichen Preisliste', `<p>Beide Pakete stehen mit Festpreis und Spezifikation in unserer ${a('/de/cjenovnik/', 'öffentlichen Preisliste')}. Die Tabelle übernimmt die Bedingungen der Produktseiten, geprüft am 15. Dezember 2026.</p>
${table(['', 'Premium Web Presence', 'Smart Website Launch'], [
  ['Preis', 'ab 449 KM (≈ 230 €), einmalig', '499 KM (≈ 255 €), einmalig'],
  ['Umfang', 'Präsentationswebsite: Struktur, Design, mobile Version', 'Bis zu 5 Seiten'],
  ['Visueller Stil', 'Sauber, schnell, mobile-first', 'Cinematisches visuelles Erlebnis'],
  ['KI-Assistent', 'Nicht enthalten', 'AI Lead Assistant, erste 3 Monate'],
  ['SEO', 'Technisches Basis-SEO, Meta-Tags, Sitemap, Schema.org', 'Sauberes indexierbares HTML, technisches Basis-SEO, Schema.org'],
  ['Lieferung', '7–14 Arbeitstage', '7–14 Arbeitstage nach Eingang der Materialien'],
  ['Eigentum', 'Domain, Code und Konten bleiben Ihre', 'Domain, Code und Konten bleiben Ihre'],
  ['Widerruf', '15 Tage bei Fernabsatzverträgen; volle Erstattung vor Arbeitsbeginn', 'Gleich'],
])}
<p>Ein Formulierungsunterschied ist wichtig. ${a('/de/shop/product/web-presence/', 'Premium Web Presence')} kostet <strong>„ab 449 KM“</strong>, der Preis steigt also bei mehr Seiten oder einer besonderen Integration. ${a('/de/shop/product/smart-website-launch/', 'Smart Website Launch')} kostet <strong>499 KM für bis zu fünf Seiten</strong>, mit fester Obergrenze des Umfangs.</p>`],
        ['Was nach drei Monaten KI-Assistent passiert', `<p>In der Preisliste steht: Nach drei Monaten bleibt die Website Ihre. Sie können den Assistenten abschalten oder mit Wartung für 149 KM (≈ 76 €) pro Monat weiterführen.</p>
<ul><li><strong>Wenn Sie ihn abschalten</strong>, haben Sie weiterhin eine cinematische Website mit bis zu fünf Seiten auf Ihrer Domain, mit Kontaktformular und ohne monatliche Kosten für den Assistenten.</li>
<li><strong>Wenn Sie weitermachen</strong>, wechseln Sie zur ${a('/de/shop/product/site-care/', 'Website-Wartung')} für 149 KM pro Monat. Die Wartung hat drei Stufen: 49 KM (technische Basis), 149 KM (inklusive KI-Assistent) und 249 KM (inklusive Automatisierungen).</li></ul>
<p>Drei Monate reichen, um zu sehen, wie viele Anfragen der Assistent tatsächlich erhält und wie viele davon nützlich sind. Wie er nur aus freigegebenen Quellen antwortet, erklärt unser ${a('/de/znanje/ai-chatbot-rag-za-web-stranicu/', 'Ratgeber zum RAG-Chatbot')}.</p>`],
        ['Kosten im ersten Jahr: ein Rechenbeispiel', `<p>Dies ist ein Beispiel, kein Angebot. Angenommen ist der Standardumfang ohne Extras. Domain, Hosting und eventuelle Aufpreise bestätigen wir vor Beginn schriftlich.</p>
${fig('cluster6-first-year-cost-diagram', 'Balkendiagramm der Kosten im ersten Jahr: Premium 449 KM, Premium mit Basiswartung 1.037 KM, Smart mit Abschaltung des Assistenten nach drei Monaten 499 KM, Smart mit Assistent das ganze Jahr 1.840 KM', 'Das erste Jahr in vier Szenarien, berechnet aus öffentlichen Preisen (15.12.2026).')}
${table(['Szenario', 'Berechnung', 'Erstes Jahr'], [
  ['Premium, ohne Wartung', '449', '<strong>449 KM</strong>'],
  ['Premium + Basiswartung 12 Monate', '449 + 12 × 49', '<strong>1.037 KM</strong>'],
  ['Smart, Assistent nach 3 Monaten aus', '499', '<strong>499 KM</strong>'],
  ['Smart, Assistent ab Monat 4 weiter', '499 + 9 × 149', '<strong>1.840 KM</strong>'],
])}
<p>Vergleichen Sie die letzten beiden Zeilen mit dem Wert einer einzigen Anfrage. Ist eine Anfrage, die der Assistent um 22 Uhr auffängt, mehr als 149 KM wert, rechnet sich das schnell. Gibt es solche Anfragen nicht, ist Premium die klügere Wahl; einen Assistenten können Sie später als ${a('/de/shop/product/ai-concierge/', 'KI-Verkaufsassistenten (ab 490 KM)')} ergänzen.</p>`],
        ['Fünf Fragen vor der Entscheidung', `<ol><li><strong>Fragen Kunden immer wieder dasselbe?</strong> Öffnungszeiten, Preise, Termine, Anfahrt, Stornierung. Dann hat ein Assistent zu tun.</li>
<li><strong>Kommen Anfragen außerhalb der Arbeitszeit?</strong> Viele Kunden schreiben abends und am Wochenende. Genau dann hilft ein Assistent am meisten.</li>
<li><strong>Haben Sie freigegebene Antworten?</strong> Der Assistent darf nur aus Inhalten antworten, die Sie bestätigt haben. Ohne sie sollte er nicht eingeschaltet werden.</li>
<li><strong>Verkauft der visuelle Eindruck Ihre Leistung?</strong> Hotel, Klinik, Restaurant oder Marke profitieren mehr von einer cinematischen Präsentation als etwa ein Buchhaltungsbüro, das eine klare Leistungsliste braucht.</li>
<li><strong>Haben Sie Fotos, die Sie veröffentlichen dürfen?</strong> Ohne gute Fotos verliert eine cinematische Website ihren Sinn. Planen Sie sonst eine ${a('/de/usluge/produkcija-sadrzaja/', 'Content-Produktion')}.</li></ol>
<p>Für das Smart-Paket listen Sie bis zu fünf Seiten auf und legen fest, wohin jede den Besucher führt. Für ein Hotel: Startseite, Zimmer, Ausstattung, Lage und Kontakt. Legen Sie Fotos bei, die Sie veröffentlichen dürfen, und freigegebene Antworten zu Anreise, Buchung und Stornierung. Ob eine cinematische Website auch schnell ist, prüfen Sie mit der Liste aus ${a('/de/znanje/cinematic-web-brzina-pristupacnost/', 'Cinematic Websites ohne Nachteile')}.</p>`],
        ['Sie haben schon eine Website?', `<p>Dann brauchen Sie vielleicht keines der beiden Pakete. Starten Sie zuerst die kostenlose ${a('/de/usluge/x-signal/', 'X-Signal-Analyse')} Ihrer bestehenden Website. Sie prüft das öffentliche HTML und technische Signale (Überschriften, Canonical, strukturierte Daten, Indexierungsanweisungen) und zeigt, ob das Problem bei der Website oder beim Weg zur Anfrage liegt. Manchmal genügt eine ${a('/de/shop/product/speed-optimization/', 'Speed-Optimierung ab 99 KM')} oder eine ${a('/de/shop/product/landing-starter/', 'Landingpage ab 199 KM')}.</p>`],
        ['Quellen', `<ul><li>${a('/de/cjenovnik/', 'Digital X Preisliste')}, ${a('/de/shop/product/web-presence/', 'Premium Web Presence')} und ${a('/de/shop/product/smart-website-launch/', 'Smart Website Launch')}: geprüft am 15. Dezember 2026.</li>
<li>${a('/de/otkazivanje-povrat.html', 'Stornierung, Erstattung und Reklamationen')}.</li>
<li>Preise in KM; EUR zum festen Kurs 1 EUR = 1,95583 KM.</li></ul>`],
      ],
      faq: [
        ['Was ist der Unterschied zwischen den Paketen für 449 KM und 499 KM?', 'Premium Web Presence (ab 449 KM) ist eine Präsentationswebsite mit mobilem Design, Basis-SEO und Kontaktformular. Smart Website Launch (499 KM) umfasst eine cinematische Website mit bis zu fünf Seiten und einen AI Lead Assistant für die ersten drei Monate.'],
        ['Was passiert mit dem KI-Assistenten nach drei Monaten?', 'Die Website bleibt Ihre. Sie können den Assistenten ohne monatliche Kosten abschalten oder mit dem Wartungspaket für 149 KM pro Monat weiterführen.'],
        ['Wie lange dauert die Umsetzung?', 'Beide Pakete sind für 7 bis 14 Arbeitstage geplant. Beim Smart-Paket läuft die Frist ab Eingang von Inhalten und Materialien.'],
        ['Wem gehört die Website?', 'In beiden Paketen behält der Kunde 100 % Eigentum an Domain, Code und Konten.'],
        ['Kann ich nach der Bestellung zurücktreten?', 'Sie haben 15 Tage Widerrufsfrist bei Fernabsatzverträgen und volle Erstattung bei Rücktritt vor Arbeitsbeginn, gemäß unseren Stornierungsbedingungen.'],
      ],
      related: [['/de/shop/product/web-presence/', 'Premium Web Presence — ab 449 KM'], ['/de/shop/product/smart-website-launch/', 'Smart Website Launch — 499 KM'], ['/de/cjenovnik/', 'Preisliste und Paketvergleich']],
    },
  },
  {
    path: '/znanje/cinematic-web-brzina-pristupacnost/',
    article: true,
    published: '2026-12-15',
    cover: '/media/znanje/cluster6-cinematic-review-cover.webp',
    diagram: '/media/znanje/cluster6-motion-contract-diagram.webp',
    en: {
      crumbs: [['Blog', '/en/blog/'], ['Cinematic websites without the penalty', '/en/znanje/cinematic-web-brzina-pristupacnost/']],
      eyebrow: 'GUIDE · CINEMATIC WEB & ACCESSIBILITY',
      title: 'Cinematic Websites Without the Penalty: 4 Issues We Fixed | Digital X',
      h1: 'Cinematic websites without a speed or accessibility penalty: four issues we found on our own site',
      desc: 'We reviewed our own cinematic website: two pause buttons that did not work together, reduced motion, Save-Data and caching. What we fixed and how to check yours.',
      keywords: ['cinematic website', 'website animation performance', 'prefers-reduced-motion', 'save-data', 'wcag pause animation'],
      cover: {
        alt: 'The digital-x-marketing.com homepage with its cinematic scene, screenshot of the live site',
        caption: 'Our homepage: film, 3D scene and animated background working together, with one pause for everything.',
      },
      answer: 'A cinematic website (scroll-driven film, 3D scene, animated background) can be fast and accessible only if every moving part respects the visitor’s pause, the “reduce motion” setting and data saving on mobile. In a review of our own code on 13 December 2026 we found four places where it did not. We fixed three, and the fourth turned out smaller than it looked.',
      sections: [
        ['How our homepage is built', `<p>We sell ${a('/en/usluge/cinematic-web-stranice/', 'cinematic websites')}. If we claim effects need not slow a page down, we should also show where we got it wrong. Three things move on digital-x-marketing.com:</p>
<ul><li><strong>The homepage film:</strong> a sequence of frames that plays as you scroll, 180 on mobile and 360 on desktop. We decode at most six frames at once and keep a bounded number in memory.</li>
<li><strong>The 3D scene:</strong> loads only when needed. With data saving (Save-Data) on, visitors get a still image instead of 3D.</li>
<li><strong>The background of 0s and 1s:</strong> drawn on a canvas at about 30 frames per second, at capped resolution, and paused when not visible.</li></ul>
<p>All of that was fine. The problems were in the joins between those parts.</p>`],
        ['Issue 1: two pause buttons that did not know about each other', `<p><strong>What we found:</strong> the homepage had two pause controls. The one in the scene stopped only the 3D journey; the one in the footer stopped the film and the background. A visitor who pressed the visible pause in the scene still saw the film and the falling digits.</p>
<p><strong>Why it matters:</strong> ${ext(W3C, 'WCAG 2.2.2 (Pause, Stop, Hide)')} requires that content which moves on its own, lasts more than five seconds and is shown alongside other content can be stopped. A pause that stops only part of the motion does not meet that goal.</p>
<p><strong>What we changed:</strong> pause is now a single shared state of the page. Every control changes it, and the film, 3D and background all read it.</p>`],
        ['Issue 2: “reduce motion” read only once', `<p><strong>What we found:</strong> the film and 3D scene listened for changes to the system setting ${ext(MDN_RM, 'prefers-reduced-motion')}. The digit background read it only on load. Anyone who turned on “reduce motion” while on the page kept seeing the background fall.</p>
<p><strong>Why it matters:</strong> people use the setting because of dizziness, migraines or focus, often exactly when an animation starts to bother them.</p>
<p><strong>What we changed:</strong> instead of each effect checking settings on its own, one shared motion rule covers the whole page. It tracks four inputs and notifies every effect when any of them changes.</p>
${fig('cluster6-motion-contract-diagram', 'Diagram of the shared motion rule: four inputs (reduce motion, visitor pause, hidden tab, data saving) feed one state read by the film, the 3D scene and the animated background', 'One motion rule for the whole page: four inputs, three effects, the same behaviour.')}`],
        ['Issue 3: data saving blocked the film’s preload, but not the film', `<p><strong>What we found:</strong> the film had two triggers. The first starts preparing frames when the film is still 1,200 pixels below the screen, and it respected ${ext(MDN_SD, 'Save-Data')}. The second starts loading when the film becomes visible, and it did not. A phone on data saving could download up to 180 frames as soon as the visitor reached the film.</p>
<p><strong>What we changed:</strong> with Save-Data the film no longer downloads on its own. The visitor sees “Film paused to save data. Pick a chapter or move the slider.” and decides whether to start it.</p>`],
        ['Issue 4: caching of the main scripts, and why we measure first', `<p><strong>What the code suggested:</strong> two main scripts have no content hash in their file names, so the local configuration made it look as if they were not cached and every page downloaded them again.</p>
<p><strong>What we measured on the live site on 15 December 2026:</strong> the server sends <code>public, max-age=0, must-revalidate</code> with an ETag. On every visit the browser asks whether the file has changed. If not, it gets a <code>304</code> with no body (0 bytes) instead of downloading about 56 KB per file again.</p>
${table(['File', 'Size', 'Cache-Control (live)', 'Repeat visit'], [
  ['Main script (main.js)', '55,983 B', 'public, max-age=0, must-revalidate', '304, 0 B'],
  ['3D scene (deck.js)', '56,146 B', 'public, max-age=0, must-revalidate', 'Conditional request (ETag)'],
])}
<p><strong>Conclusion:</strong> the real cost is one extra request to the server per page, not a re-download. Hashed file names with long caching are worth adding, but it is not urgent. The lesson for any project: ${a('/en/znanje/core-web-vitals-optimizacija-brzine/', 'measure speed on the live site')}, not only in the configuration.</p>`],
        ['Check your cinematic website in 10 minutes', `<p>You can do these checks without a developer, in Chrome or Edge:</p>
<ol><li><strong>Pause:</strong> press pause. Does everything that moves stop, including the background and video?</li>
<li><strong>Reduce motion:</strong> turn on reduced animations in system settings (Windows: Accessibility → Visual effects → Animation effects; iPhone: Accessibility → Motion → Reduce Motion). Also try it while the page is open.</li>
<li><strong>Data saving:</strong> on Android turn on data saver and open the page on mobile data. Does video start on its own?</li>
<li><strong>Cache:</strong> open DevTools (F12) → Network and reload twice. Main JS and CSS should come from cache or as <code>304</code> on the second load.</li>
<li><strong>Text without effects:</strong> is the headline readable and the offer clear when animation does not run?</li>
<li><strong>Keyboard:</strong> can you reach the pause button and the main call to action with the Tab key?</li></ol>
<p>For technical SEO signals (headings, canonical, structured data) run a free ${a('/en/usluge/x-signal/', 'X Signal analysis')}. It does not test animation accessibility, so use the list above for that. If you are choosing a package with a cinematic website, see ${a('/en/znanje/premium-web-ili-smart-website-launch/', 'the 449 KM vs 499 KM comparison')}.</p>`],
        ['Sources and method', `<ul><li>Internal code review of digital-x-marketing.com, 13 December 2026; fix status checked in production code on 15 December 2026.</li>
<li>Headers and conditional requests measured on the live site on 15 December 2026 (curl, HEAD and If-None-Match).</li>
<li>${ext(W3C, 'W3C: Understanding SC 2.2.2 Pause, Stop, Hide')} · ${ext(MDN_RM, 'MDN: prefers-reduced-motion')} · ${ext(MDN_SD, 'MDN: NetworkInformation.saveData')}</li></ul>`],
      ],
      faq: [
        ['Does a cinematic website slow a page down?', 'It does not have to. Film and 3D should load only when needed, respect data saving and stop when not visible. Problems appear when effects do not share the same rules.'],
        ['What is prefers-reduced-motion?', 'It is a system setting with which a user asks for less animation. A good website respects it immediately, including when it is switched on while the page is open.'],
        ['Must an animation on a website have a pause?', 'Under WCAG 2.2.2, content that moves on its own for more than five seconds alongside other content must have a way to stop it. The pause should stop all such motion, not just part of it.'],
        ['What is Save-Data?', 'It is a browser signal that the user is saving mobile data. The page should then not download large media on its own, such as a film of a hundred or more frames.'],
        ['How can I check caching on my site?', 'In DevTools → Network reload the page twice. Main scripts and styles should come from cache or as a 304 response with no body on the second load.'],
      ],
      related: [['/en/usluge/cinematic-web-stranice/', 'Cinematic websites'], ['/en/primjeri-web-stranica/', 'Website examples'], ['/en/shop/product/speed-optimization/', 'Speed optimisation — from 99 KM']],
    },
    de: {
      crumbs: [['Blog', '/de/blog/'], ['Cinematic Websites ohne Nachteile', '/de/znanje/cinematic-web-brzina-pristupacnost/']],
      eyebrow: 'RATGEBER · CINEMATIC WEB & BARRIEREFREIHEIT',
      title: 'Cinematic Websites ohne Nachteile: 4 behobene Probleme | Digital X',
      h1: 'Cinematic Websites ohne Einbußen bei Tempo und Barrierefreiheit: vier Probleme auf unserer eigenen Website',
      desc: 'Wir haben unsere eigene Cinematic Website geprüft: zwei Pausen ohne Zusammenspiel, Reduced Motion, Save-Data und Caching. Was wir behoben haben und wie Sie prüfen.',
      keywords: ['cinematic website', 'animationen und ladezeit', 'prefers-reduced-motion', 'save-data', 'wcag animation pausieren'],
      cover: {
        alt: 'Die Startseite von digital-x-marketing.com mit ihrer cinematischen Szene, Screenshot der Live-Website',
        caption: 'Unsere Startseite: Film, 3D-Szene und animierter Hintergrund arbeiten zusammen, mit einer Pause für alles.',
      },
      answer: 'Eine Cinematic Website (scrollgesteuerter Film, 3D-Szene, animierter Hintergrund) ist nur dann schnell und barrierefrei, wenn jedes bewegte Element die Pause des Besuchers, die Einstellung „Bewegung reduzieren“ und das Datensparen auf dem Handy respektiert. Bei der Prüfung unseres eigenen Codes am 13. Dezember 2026 fanden wir vier Stellen, an denen das nicht so war. Drei haben wir behoben, die vierte war kleiner als gedacht.',
      sections: [
        ['Wie unsere Startseite aufgebaut ist', `<p>Wir verkaufen ${a('/de/usluge/cinematic-web-stranice/', 'Cinematic Websites')}. Wenn wir behaupten, dass Effekte eine Seite nicht bremsen müssen, sollten wir auch zeigen, wo wir selbst Fehler gemacht haben. Auf digital-x-marketing.com bewegen sich drei Dinge:</p>
<ul><li><strong>Der Film auf der Startseite:</strong> eine Bildfolge, die beim Scrollen abläuft, 180 Bilder auf dem Handy und 360 am Computer. Wir dekodieren höchstens sechs Bilder gleichzeitig und halten eine begrenzte Anzahl im Speicher.</li>
<li><strong>Die 3D-Szene:</strong> lädt erst bei Bedarf. Mit aktivem Datensparen (Save-Data) erhalten Besucher ein Standbild statt 3D.</li>
<li><strong>Der Hintergrund aus 0 und 1:</strong> wird auf einem Canvas mit etwa 30 Bildern pro Sekunde und begrenzter Auflösung gezeichnet und pausiert, wenn er nicht sichtbar ist.</li></ul>
<p>Das alles war in Ordnung. Die Probleme lagen an den Übergängen zwischen diesen Teilen.</p>`],
        ['Problem 1: zwei Pause-Tasten, die nichts voneinander wussten', `<p><strong>Was wir fanden:</strong> Die Startseite hatte zwei Pause-Steuerungen. Die in der Szene stoppte nur die 3D-Reise, die in der Fußzeile den Film und den Hintergrund. Wer die sichtbare Pause in der Szene drückte, sah weiterhin den Film und die fallenden Ziffern.</p>
<p><strong>Warum das wichtig ist:</strong> ${ext(W3C, 'WCAG 2.2.2 (Pause, Stop, Hide)')} verlangt, dass Inhalte, die sich von selbst bewegen, länger als fünf Sekunden dauern und neben anderen Inhalten erscheinen, angehalten werden können. Eine Pause, die nur einen Teil der Bewegung stoppt, erfüllt dieses Ziel nicht.</p>
<p><strong>Was wir geändert haben:</strong> Die Pause ist jetzt ein gemeinsamer Zustand der Seite. Jede Steuerung ändert ihn, und Film, 3D und Hintergrund lesen ihn.</p>`],
        ['Problem 2: „Bewegung reduzieren“ nur einmal gelesen', `<p><strong>Was wir fanden:</strong> Film und 3D-Szene reagierten auf Änderungen der Systemeinstellung ${ext(MDN_RM, 'prefers-reduced-motion')}. Der Ziffernhintergrund las sie nur beim Laden. Wer „Bewegung reduzieren“ während des Besuchs einschaltete, sah den Hintergrund weiter fallen.</p>
<p><strong>Warum das wichtig ist:</strong> Menschen nutzen die Einstellung wegen Schwindel, Migräne oder Konzentration, oft genau dann, wenn eine Animation sie zu stören beginnt.</p>
<p><strong>Was wir geändert haben:</strong> Statt dass jeder Effekt die Einstellungen selbst prüft, gilt eine gemeinsame Bewegungsregel für die ganze Seite. Sie beobachtet vier Eingaben und benachrichtigt jeden Effekt, sobald sich eine davon ändert.</p>
${fig('cluster6-motion-contract-diagram', 'Diagramm der gemeinsamen Bewegungsregel: vier Eingaben (Bewegung reduzieren, Pause des Besuchers, verborgener Tab, Datensparen) führen zu einem Zustand, den Film, 3D-Szene und animierter Hintergrund lesen', 'Eine Bewegungsregel für die ganze Seite: vier Eingaben, drei Effekte, gleiches Verhalten.')}`],
        ['Problem 3: Datensparen stoppte das Vorladen, nicht aber den Film', `<p><strong>Was wir fanden:</strong> Der Film hatte zwei Auslöser. Der erste bereitet Bilder vor, wenn der Film noch 1.200 Pixel unterhalb des Bildschirms ist, und respektierte ${ext(MDN_SD, 'Save-Data')}. Der zweite startet das Laden, sobald der Film sichtbar wird, und tat es nicht. Ein Handy mit Datensparen konnte bis zu 180 Bilder laden, sobald der Besucher den Film erreichte.</p>
<p><strong>Was wir geändert haben:</strong> Mit Save-Data lädt der Film nicht mehr von selbst. Besucher sehen „Film pausiert, um Daten zu sparen. Wählen Sie ein Kapitel oder bewegen Sie den Regler.“ und entscheiden selbst.</p>`],
        ['Problem 4: Caching der Hauptskripte – und warum wir zuerst messen', `<p><strong>Was der Code nahelegte:</strong> Zwei Hauptskripte haben keinen Inhalts-Hash im Dateinamen. Laut lokaler Konfiguration sah es so aus, als würden sie nicht gecacht und von jeder Seite neu geladen.</p>
<p><strong>Was wir am 15. Dezember 2026 auf der Live-Website gemessen haben:</strong> Der Server sendet <code>public, max-age=0, must-revalidate</code> mit ETag. Bei jedem Besuch fragt der Browser, ob sich die Datei geändert hat. Wenn nicht, erhält er ein <code>304</code> ohne Inhalt (0 Byte), statt erneut etwa 56 KB pro Datei zu laden.</p>
${table(['Datei', 'Größe', 'Cache-Control (live)', 'Wiederholter Besuch'], [
  ['Hauptskript (main.js)', '55.983 B', 'public, max-age=0, must-revalidate', '304, 0 B'],
  ['3D-Szene (deck.js)', '56.146 B', 'public, max-age=0, must-revalidate', 'Bedingte Anfrage (ETag)'],
])}
<p><strong>Fazit:</strong> Die tatsächlichen Kosten sind eine zusätzliche Serveranfrage pro Seite, kein erneuter Download. Gehashte Dateinamen mit langem Caching lohnen sich, sind aber nicht dringend. Die Lehre für jedes Projekt: ${a('/de/znanje/core-web-vitals-optimizacija-brzine/', 'Geschwindigkeit auf der Live-Website messen')}, nicht nur in der Konfiguration.</p>`],
        ['Prüfen Sie Ihre Cinematic Website in 10 Minuten', `<p>Diese Prüfungen gelingen ohne Entwickler, in Chrome oder Edge:</p>
<ol><li><strong>Pause:</strong> Drücken Sie Pause. Stoppt alles, was sich bewegt, auch Hintergrund und Video?</li>
<li><strong>Bewegung reduzieren:</strong> Aktivieren Sie reduzierte Animationen in den Systemeinstellungen (Windows: Barrierefreiheit → Visuelle Effekte → Animationseffekte; iPhone: Bedienungshilfen → Bewegung → Bewegung reduzieren). Testen Sie auch bei geöffneter Seite.</li>
<li><strong>Datensparen:</strong> Aktivieren Sie auf Android den Datensparmodus und öffnen Sie die Seite im Mobilfunknetz. Startet ein Video von selbst?</li>
<li><strong>Cache:</strong> Öffnen Sie DevTools (F12) → Netzwerk und laden Sie die Seite zweimal. Haupt-JS und -CSS sollten beim zweiten Laden aus dem Cache oder als <code>304</code> kommen.</li>
<li><strong>Text ohne Effekte:</strong> Ist die Überschrift lesbar und das Angebot klar, wenn keine Animation läuft?</li>
<li><strong>Tastatur:</strong> Erreichen Sie mit der Tab-Taste die Pause und den wichtigsten Call-to-Action?</li></ol>
<p>Für technische SEO-Signale (Überschriften, Canonical, strukturierte Daten) starten Sie die kostenlose ${a('/de/usluge/x-signal/', 'X-Signal-Analyse')}. Sie prüft keine Barrierefreiheit von Animationen, dafür dient die Liste oben. Wenn Sie ein Paket mit Cinematic Website wählen, lesen Sie auch ${a('/de/znanje/premium-web-ili-smart-website-launch/', 'den Vergleich 449 KM vs. 499 KM')}.</p>`],
        ['Quellen und Methode', `<ul><li>Interne Code-Prüfung von digital-x-marketing.com, 13. Dezember 2026; Stand der Korrekturen im Produktivcode geprüft am 15. Dezember 2026.</li>
<li>Header und bedingte Anfragen am 15. Dezember 2026 auf der Live-Website gemessen (curl, HEAD und If-None-Match).</li>
<li>${ext(W3C, 'W3C: Understanding SC 2.2.2 Pause, Stop, Hide')} · ${ext(MDN_RM, 'MDN: prefers-reduced-motion')} · ${ext(MDN_SD, 'MDN: NetworkInformation.saveData')}</li></ul>`],
      ],
      faq: [
        ['Macht eine Cinematic Website die Seite langsam?', 'Nicht zwingend. Film und 3D sollten erst bei Bedarf laden, Datensparen respektieren und anhalten, wenn sie nicht sichtbar sind. Probleme entstehen, wenn Effekte nicht dieselben Regeln teilen.'],
        ['Was ist prefers-reduced-motion?', 'Eine Systemeinstellung, mit der Nutzer weniger Animation verlangen. Eine gute Website respektiert sie sofort, auch wenn sie bei geöffneter Seite eingeschaltet wird.'],
        ['Muss eine Animation auf einer Website eine Pause haben?', 'Nach WCAG 2.2.2 muss Inhalt, der sich länger als fünf Sekunden von selbst neben anderen Inhalten bewegt, angehalten werden können. Die Pause sollte die gesamte Bewegung stoppen, nicht nur einen Teil.'],
        ['Was ist Save-Data?', 'Ein Browsersignal, dass der Nutzer mobile Daten spart. Die Seite sollte dann keine großen Medien von selbst laden, etwa einen Film aus hunderten Bildern.'],
        ['Wie prüfe ich das Caching meiner Website?', 'Laden Sie die Seite in DevTools → Netzwerk zweimal. Hauptskripte und Styles sollten beim zweiten Laden aus dem Cache oder als 304-Antwort ohne Inhalt kommen.'],
      ],
      related: [['/de/usluge/cinematic-web-stranice/', 'Cinematic Websites'], ['/de/primjeri-web-stranica/', 'Website-Beispiele'], ['/de/shop/product/speed-optimization/', 'Speed-Optimierung — ab 99 KM']],
    },
  },
  {
    path: '/znanje/visejezicna-web-stranica-bih-dijaspora/',
    article: true,
    published: '2026-12-15',
    cover: '/media/znanje/cluster6-multilingual-cover.webp',
    diagram: '/media/znanje/cluster6-hreflang-map-diagram.webp',
    en: {
      crumbs: [['Blog', '/en/blog/'], ['Multilingual website for the diaspora', '/en/znanje/visejezicna-web-stranica-bih-dijaspora/']],
      eyebrow: 'GUIDE · MULTILINGUAL WEBSITES',
      title: 'Multilingual Website for Bosnia and the Diaspora (BS, EN, DE) | Digital X',
      h1: 'A multilingual website for Bosnia and the diaspora: how we set up Bosnian, English and German',
      desc: 'How a Bosnian business can run a site in Bosnian, English and German: separate URLs, hreflang, prices in KM and EUR, translation review and what to translate first.',
      keywords: ['multilingual website', 'website for diaspora customers', 'hreflang bs en de', 'german website bosnian business', 'prices in km and eur'],
      cover: {
        alt: 'German version of the digital-x-marketing.com homepage, screenshot of the live /de/ page',
        caption: 'The German version of our site: its own URL, the same business entity, prices in KM with a euro equivalent.',
      },
      answer: 'A business in Bosnia and Herzegovina that serves customers in Germany, Austria or Switzerland needs a separate page per language, on its own URL, with reciprocal hreflang annotations. Show prices in KM with a euro equivalent at the fixed rate. Use machine translation only as a draft that a person reviews. Our own site works this way: 349 URLs in the sitemap, 134 in Bosnian, 108 in English and 107 in German.',
      sections: [
        ['Every language gets its own URL', `<p>Many of our clients sell to the diaspora. Our site uses a simple structure: <code>/</code> for Bosnian, <code>/en/</code> for English and <code>/de/</code> for German.</p>
<p>We do not switch language automatically by visitor location. Someone in Vienna may want the Bosnian version, and Google must be able to see every version. ${ext(G_MULTI, 'Google’s guidance for multilingual sites')} advises against automatic redirection based on perceived language and recommends letting users choose.</p>
${table(['Language', 'Prefix', 'URLs in sitemap'], [
  ['Bosnian', '/', '134'],
  ['English', '/en/', '108'],
  ['German', '/de/', '107'],
  ['Total', '', '349'],
])}
<p>Not every page is translated, on purpose. We translate what customers abroad actually read, covered below.</p>`],
        ['Hreflang annotations must go both ways', `<p>Every page lists all its language versions in the head: <code>bs</code>, <code>en</code>, <code>de</code> and <code>x-default</code> (for us, the Bosnian version). The rule from ${ext(G_LOC, 'Google’s documentation')}: annotations must be reciprocal. If the English page points to the German one, the German page must point back.</p>
${fig('cluster6-hreflang-map-diagram', 'Map of hreflang links: Bosnian, English and German versions of the same page connected by reciprocal arrows, with x-default pointing to the Bosnian version', 'Reciprocal hreflang links between three language versions, with x-default on Bosnian.')}
<p>Two mistakes we prevent with automated tests:</p>
<ul><li><strong>Footer links in the wrong language.</strong> On an English page, links to privacy, terms and contact must lead to the English versions of those pages.</li>
<li><strong>Preview pages in the index.</strong> Pages not yet public get <code>noindex,follow</code> and no language alternates, so they do not reach Google as a “translation”.</li></ul>`],
        ['Prices in KM, with EUR at the fixed rate', `<p>The convertible mark is pegged to the euro: <strong>1 EUR = 1.95583 KM</strong>. So the English and German versions show the price in KM with a euro equivalent, calculated automatically:</p>
${table(['In Bosnian', 'In English', 'In German'], [
  ['499 KM', '499 KM (≈ €255)', '499 KM (≈ 255 €)'],
  ['49/149/249 KM', '≈ €25/€76/€127', '≈ 25/76/127 €'],
])}
<p>KM is the price; the euro is for orientation. We never round by hand on individual pages, because then the same price drifts from page to page. Mind the format too: German writes <code>255 €</code>, English <code>€255</code>. See our ${a('/en/cjenovnik/', 'price list')} in all three languages.</p>`],
        ['Translation is a draft; review is mandatory', `<p>Our process has three layers:</p>
<ol><li><strong>Machine draft.</strong> Text is first translated by local translation models (OPUS-MT) running on our own machine, without sending text to an outside service.</li>
<li><strong>Reviewed translations.</strong> Sentences a person corrects are stored separately and take priority over machine output, so they are not lost when translation runs again.</li>
<li><strong>Language-purity test.</strong> Before publishing, a test checks that no Bosnian text remains on English and German pages: in headings, tables, image descriptions and captions. If any remains, publishing fails.</li></ol>
<p>Machine translation is good for volume but gets terminology wrong, for example how B2B German says “enquiry” or “quote”. So a person always reviews the most important pages: pricing, contact and service pages.</p>`],
        ['One business, three languages in structured data', `<p>In our ${a('/en/znanje/schema-markup-za-ai-pretragu/', 'Schema.org data')} the business is one entity whatever the language: the same organisation and website carry the same identifier on all three versions. What changes is the page: each has its own <code>inLanguage</code> (<code>bs</code>, <code>en</code> or <code>de</code>) and last-modified date. Search engines and AI systems therefore see three translations of one business, not three different businesses.</p>`],
        ['What to translate first', `<p>You do not have to translate the whole site at once. For a Bosnian business targeting the diaspora, this order usually makes sense:</p>
<ol><li><strong>Home and contact:</strong> who you are, where you are, which languages you speak.</li>
<li><strong>Prices or price ranges</strong> in KM and EUR, with a note on what is included.</li>
<li><strong>Two or three main services</strong> you actually sell to customers abroad.</li>
<li><strong>Legal pages:</strong> privacy and terms, especially if you receive enquiries from the EU.</li>
<li><strong>Blog and guides</strong>, once the basics are stable.</li></ol>
<p>Five well-translated pages beat fifty badly translated ones. If you also build local pages for several cities, read ${a('/en/znanje/lokalni-seo-vise-gradova-bih/', 'local SEO without doorway pages')}.</p>`],
        ['Quick check of your site', `<ul><li>Open the page source (Ctrl+U) and search for <code>hreflang</code>. Are there annotations for every language and <code>x-default</code>?</li>
<li>On the English version, click “Privacy” in the footer. Does it lead to an English page?</li>
<li>Compare the same price on two language versions. Is it identical?</li>
<li>On an English page, search (Ctrl+F) for the letters č, ć, š, ž and đ. If you find local words, the translation is not finished.</li>
<li>Check that every language version ends on the same main domain without a redirect chain, as described in ${a('/en/znanje/preusmjerenja-www-http-301-308/', 'www, HTTP and 301/308 redirects')}.</li></ul>
<p>A free ${a('/en/usluge/x-signal/', 'X Signal analysis')} checks the language attribute, canonical and structured data in your public HTML. All our packages, from ${a('/en/shop/product/web-presence/', 'Premium Web Presence')} to ${a('/en/shop/product/smart-website-launch/', 'Smart Website Launch')}, support Bosnian, Croatian, Serbian, English and German.</p>`],
        ['Sources', `<ul><li>digital-x-marketing.com sitemap (349 URLs, including this guide), as of 15 December 2026.</li>
<li>The site’s internal localisation rules and language tests.</li>
<li>${ext(G_LOC, 'Google Search Central: Localized versions of your pages')} · ${ext(G_MULTI, 'Google Search Central: Managing multi-regional and multilingual sites')}</li></ul>`],
      ],
      faq: [
        ['How do you build a website in several languages?', 'Give each language its own URL (for example /en/ and /de/), connect the versions with reciprocal hreflang annotations including x-default, and do not redirect visitors automatically by location.'],
        ['What is hreflang?', 'Hreflang is an annotation in the page head that tells search engines which language versions of the same page exist. Annotations must be reciprocal: every version lists all the others.'],
        ['Should prices be shown in euros?', 'For customers in the EU and Switzerland it helps to show KM with a euro equivalent at the fixed rate 1 EUR = 1.95583 KM, calculated automatically so prices match on every page.'],
        ['Can machine translation be used?', 'Yes, as a draft. The most important pages, such as pricing, contact and services, should be reviewed by a person, because machine translation gets professional terminology wrong.'],
        ['Which pages should be translated first?', 'Home and contact, then prices, two or three main services and legal pages. The blog and guides come once the basics are stable.'],
      ],
      related: [['/en/cjenovnik/', 'Price list in BS, EN and DE'], ['/en/shop/product/web-presence/', 'Premium Web Presence — from 449 KM'], ['/en/usluge/x-signal/', 'Free X Signal analysis']],
    },
    de: {
      crumbs: [['Blog', '/de/blog/'], ['Mehrsprachige Website für die Diaspora', '/de/znanje/visejezicna-web-stranica-bih-dijaspora/']],
      eyebrow: 'RATGEBER · MEHRSPRACHIGE WEBSITES',
      title: 'Mehrsprachige Website für Bosnien und die Diaspora (BS, EN, DE) | Digital X',
      h1: 'Mehrsprachige Website für Bosnien und die Diaspora: wie wir Bosnisch, Englisch und Deutsch aufgesetzt haben',
      desc: 'Wie ein Unternehmen aus Bosnien eine Website auf Bosnisch, Englisch und Deutsch betreibt: eigene URLs, hreflang, Preise in KM und EUR, Übersetzungsprüfung.',
      keywords: ['mehrsprachige website', 'website für diaspora kunden', 'hreflang bs en de', 'deutsche website bosnisches unternehmen', 'preise in km und eur'],
      cover: {
        alt: 'Deutsche Version der Startseite von digital-x-marketing.com, Screenshot der Live-Seite /de/',
        caption: 'Die deutsche Version unserer Website: eigene URL, dieselbe Unternehmensidentität, Preise in KM mit Euro-Gegenwert.',
      },
      answer: 'Ein Unternehmen aus Bosnien und Herzegowina mit Kunden in Deutschland, Österreich oder der Schweiz braucht für jede Sprache eine eigene Seite unter eigener URL, mit wechselseitigen hreflang-Angaben. Zeigen Sie Preise in KM mit Euro-Gegenwert zum festen Kurs. Nutzen Sie maschinelle Übersetzung nur als Entwurf, den ein Mensch prüft. Unsere Website funktioniert so: 349 URLs in der Sitemap, davon 134 auf Bosnisch, 108 auf Englisch und 107 auf Deutsch.',
      sections: [
        ['Jede Sprache bekommt ihre eigene URL', `<p>Viele unserer Kunden verkaufen an die Diaspora. Unsere Website nutzt eine einfache Struktur: <code>/</code> für Bosnisch, <code>/en/</code> für Englisch und <code>/de/</code> für Deutsch.</p>
<p>Die Sprache wechseln wir nicht automatisch nach Standort. Jemand in Wien möchte vielleicht die bosnische Version, und Google muss alle Versionen sehen können. ${ext(G_MULTI, 'Googles Empfehlungen für mehrsprachige Websites')} raten von automatischen Weiterleitungen nach vermuteter Sprache ab und empfehlen, Nutzer selbst wählen zu lassen.</p>
${table(['Sprache', 'Präfix', 'URLs in der Sitemap'], [
  ['Bosnisch', '/', '134'],
  ['Englisch', '/en/', '108'],
  ['Deutsch', '/de/', '107'],
  ['Gesamt', '', '349'],
])}
<p>Nicht jede Seite ist übersetzt, und das ist Absicht. Wir übersetzen, was Kunden im Ausland tatsächlich lesen, mehr dazu unten.</p>`],
        ['Hreflang-Angaben müssen in beide Richtungen gehen', `<p>Jede Seite nennt im Kopfbereich alle ihre Sprachversionen: <code>bs</code>, <code>en</code>, <code>de</code> und <code>x-default</code> (bei uns die bosnische Version). Die Regel aus der ${ext(G_LOC, 'Google-Dokumentation')}: Die Angaben müssen wechselseitig sein. Verweist die englische Seite auf die deutsche, muss die deutsche zurückverweisen.</p>
${fig('cluster6-hreflang-map-diagram', 'Karte der hreflang-Verknüpfungen: bosnische, englische und deutsche Version derselben Seite mit wechselseitigen Pfeilen verbunden, x-default zeigt auf die bosnische Version', 'Wechselseitige hreflang-Verknüpfungen zwischen drei Sprachversionen, mit x-default auf Bosnisch.')}
<p>Zwei Fehler, die wir mit automatischen Tests verhindern:</p>
<ul><li><strong>Footer-Links in der falschen Sprache.</strong> Auf einer englischen Seite müssen Links zu Datenschutz, Bedingungen und Kontakt auf die englischen Versionen führen.</li>
<li><strong>Vorschauseiten im Index.</strong> Noch nicht öffentliche Seiten erhalten <code>noindex,follow</code> und keine Sprachalternativen, damit sie nicht als „Übersetzung“ bei Google landen.</li></ul>`],
        ['Preise in KM, mit EUR zum festen Kurs', `<p>Die Konvertible Mark ist fest an den Euro gebunden: <strong>1 EUR = 1,95583 KM</strong>. Deshalb zeigen die englische und deutsche Version den Preis in KM mit automatisch berechnetem Euro-Gegenwert:</p>
${table(['Auf Bosnisch', 'Auf Englisch', 'Auf Deutsch'], [
  ['499 KM', '499 KM (≈ €255)', '499 KM (≈ 255 €)'],
  ['49/149/249 KM', '≈ €25/€76/€127', '≈ 25/76/127 €'],
])}
<p>KM ist der Preis, der Euro dient der Orientierung. Wir runden nie von Hand auf einzelnen Seiten, sonst weicht derselbe Preis von Seite zu Seite ab. Achten Sie auch auf das Format: Deutsch schreibt <code>255 €</code>, Englisch <code>€255</code>. Ein Beispiel ist unsere ${a('/de/cjenovnik/', 'Preisliste')} in allen drei Sprachen.</p>`],
        ['Übersetzung ist ein Entwurf, Prüfung ist Pflicht', `<p>Unser Ablauf hat drei Ebenen:</p>
<ol><li><strong>Maschineller Entwurf.</strong> Texte übersetzen zunächst lokale Übersetzungsmodelle (OPUS-MT) auf unserem eigenen Rechner, ohne Text an externe Dienste zu senden.</li>
<li><strong>Geprüfte Übersetzungen.</strong> Von Menschen korrigierte Sätze werden separat gespeichert und haben Vorrang vor der Maschine, sodass sie bei erneuter Übersetzung nicht verloren gehen.</li>
<li><strong>Sprachreinheitstest.</strong> Vor der Veröffentlichung prüft ein Test, dass auf englischen und deutschen Seiten kein bosnischer Text bleibt: in Überschriften, Tabellen, Bildbeschreibungen und Bildunterschriften. Bleibt etwas, schlägt die Veröffentlichung fehl.</li></ol>
<p>Maschinelle Übersetzung ist gut für Menge, irrt aber bei Fachbegriffen, etwa wie man im B2B-Deutsch „Anfrage“ oder „Angebot“ sagt. Deshalb prüft ein Mensch immer die wichtigsten Seiten: Preise, Kontakt und Leistungen.</p>`],
        ['Ein Unternehmen, drei Sprachen in strukturierten Daten', `<p>In unseren ${a('/de/znanje/schema-markup-za-ai-pretragu/', 'Schema.org-Daten')} ist das Unternehmen unabhängig von der Sprache eine Einheit: dieselbe Organisation und Website tragen auf allen drei Versionen dieselbe Kennung. Es ändert sich die Seite selbst: Jede hat ihr eigenes <code>inLanguage</code> (<code>bs</code>, <code>en</code> oder <code>de</code>) und Änderungsdatum. Suchmaschinen und KI-Systeme sehen so drei Übersetzungen eines Unternehmens, nicht drei verschiedene Unternehmen.</p>`],
        ['Was zuerst übersetzen', `<p>Sie müssen nicht die ganze Website auf einmal übersetzen. Für ein bosnisches Unternehmen mit Diaspora-Kunden ist diese Reihenfolge meist sinnvoll:</p>
<ol><li><strong>Startseite und Kontakt:</strong> wer Sie sind, wo Sie sind, welche Sprachen Sie sprechen.</li>
<li><strong>Preise oder Preisrahmen</strong> in KM und EUR, mit Hinweis, was enthalten ist.</li>
<li><strong>Zwei oder drei Hauptleistungen</strong>, die Sie tatsächlich ins Ausland verkaufen.</li>
<li><strong>Rechtliche Seiten:</strong> Datenschutz und Bedingungen, besonders bei Anfragen aus der EU.</li>
<li><strong>Blog und Ratgeber</strong>, sobald die Grundlagen stehen.</li></ol>
<p>Fünf gut übersetzte Seiten sind besser als fünfzig schlecht übersetzte. Wenn Sie zusätzlich lokale Seiten für mehrere Städte bauen, lesen Sie ${a('/de/znanje/lokalni-seo-vise-gradova-bih/', 'lokales SEO ohne Doorway-Seiten')}.</p>`],
        ['Schnellprüfung Ihrer Website', `<ul><li>Öffnen Sie den Quelltext (Strg+U) und suchen Sie nach <code>hreflang</code>. Gibt es Angaben für jede Sprache und <code>x-default</code>?</li>
<li>Klicken Sie auf der englischen Version im Footer auf „Privacy“. Führt der Link auf eine englische Seite?</li>
<li>Vergleichen Sie denselben Preis in zwei Sprachversionen. Ist er identisch?</li>
<li>Suchen Sie auf einer englischen Seite (Strg+F) nach den Buchstaben č, ć, š, ž und đ. Finden Sie einheimische Wörter, ist die Übersetzung nicht fertig.</li>
<li>Prüfen Sie, dass jede Sprachversion ohne Weiterleitungskette auf derselben Hauptdomain endet, wie in ${a('/de/znanje/preusmjerenja-www-http-301-308/', 'www, HTTP und 301/308-Weiterleitungen')} beschrieben.</li></ul>
<p>Die kostenlose ${a('/de/usluge/x-signal/', 'X-Signal-Analyse')} prüft Sprachattribut, Canonical und strukturierte Daten im öffentlichen HTML. Alle unsere Pakete, von ${a('/de/shop/product/web-presence/', 'Premium Web Presence')} bis ${a('/de/shop/product/smart-website-launch/', 'Smart Website Launch')}, unterstützen Bosnisch, Kroatisch, Serbisch, Englisch und Deutsch.</p>`],
        ['Quellen', `<ul><li>Sitemap von digital-x-marketing.com (349 URLs, inklusive dieses Leitfadens), Stand 15. Dezember 2026.</li>
<li>Interne Lokalisierungsregeln und Sprachtests der Website.</li>
<li>${ext(G_LOC, 'Google Search Central: Localized versions of your pages')} · ${ext(G_MULTI, 'Google Search Central: Managing multi-regional and multilingual sites')}</li></ul>`],
      ],
      faq: [
        ['Wie baut man eine Website in mehreren Sprachen?', 'Geben Sie jeder Sprache eine eigene URL (etwa /en/ und /de/), verbinden Sie die Versionen mit wechselseitigen hreflang-Angaben inklusive x-default und leiten Sie Besucher nicht automatisch nach Standort weiter.'],
        ['Was ist hreflang?', 'Hreflang ist eine Angabe im Seitenkopf, die Suchmaschinen sagt, welche Sprachversionen derselben Seite existieren. Die Angaben müssen wechselseitig sein: Jede Version nennt alle anderen.'],
        ['Sollten Preise in Euro angezeigt werden?', 'Für Kunden in der EU und der Schweiz hilft es, KM mit Euro-Gegenwert zum festen Kurs 1 EUR = 1,95583 KM zu zeigen, automatisch berechnet, damit die Preise auf jeder Seite übereinstimmen.'],
        ['Darf man maschinelle Übersetzung nutzen?', 'Ja, als Entwurf. Die wichtigsten Seiten wie Preise, Kontakt und Leistungen sollte ein Mensch prüfen, weil maschinelle Übersetzung Fachbegriffe falsch wiedergibt.'],
        ['Welche Seiten zuerst übersetzen?', 'Startseite und Kontakt, dann Preise, zwei oder drei Hauptleistungen und rechtliche Seiten. Blog und Ratgeber folgen, sobald die Grundlagen stehen.'],
      ],
      related: [['/de/cjenovnik/', 'Preisliste auf BS, EN und DE'], ['/de/shop/product/web-presence/', 'Premium Web Presence — ab 449 KM'], ['/de/usluge/x-signal/', 'Kostenlose X-Signal-Analyse']],
    },
  },
  {
    path: '/znanje/preusmjerenja-www-http-301-308/',
    article: true,
    published: '2026-12-15',
    cover: '/media/znanje/cluster6-redirects-cover.webp',
    diagram: '/media/znanje/cluster6-redirect-hops-diagram.webp',
    en: {
      crumbs: [['Blog', '/en/blog/'], ['www, HTTP and 301/308 redirects', '/en/znanje/preusmjerenja-www-http-301-308/']],
      eyebrow: 'GUIDE · TECHNICAL SEO',
      title: 'www, HTTP and 301/308 Redirects: How Many Hops Is OK? | Digital X',
      h1: 'How many hops to your homepage? www, HTTP and 301/308 redirects',
      desc: 'We measured redirects on our own domain: 0, 1 or 2 hops, and 308 instead of 301. What it means for Google and how to check your own site in five minutes.',
      keywords: ['301 vs 308 redirect', 'www to https redirect', 'redirect chain seo', 'check redirects', 'canonical domain'],
      cover: {
        alt: 'Redirect chain from http://www to the https address without www, shown as a series of hops',
        caption: 'Four addresses, one main domain. The goal is one hop from each variant.',
      },
      answer: 'Your site is reachable at at least four addresses: with and without www, over http and https. All four should end at one address through a permanent redirect (301 or 308), ideally in one hop. Google treats both statuses as permanent. On our own domain we measured 0, 1, 1 and 2 hops: a two-hop chain is not a disaster, but it is unnecessary.',
      sections: [
        ['What we measured on our own domain', `<p>On 12 December 2026 we sent 24 HEAD requests to digital-x-marketing.com: six key pages (home, pricing and four website and online-shop service pages), each through four address variants. We repeated the check for the homepage on 15 December with the same result.</p>
${table(['Address variant', 'Hops', 'Path'], [
  ['<code>https://digital-x-marketing.com</code>', '0', 'Straight to the page'],
  ['<code>http://digital-x-marketing.com</code>', '1', '→ https, without www'],
  ['<code>https://www.<wbr>digital-x-marketing.com</code>', '1', '→ without www'],
  ['<code>http://www.<wbr>digital-x-marketing.com</code>', '<strong>2</strong>', '→ https with www → without www'],
])}
${fig('cluster6-redirect-hops-diagram', 'Chart of redirect hops per address variant: https without www 0, http without www 1, https with www 1, http with www 2', 'Redirects to the main address for four variants (12 and 15 Dec 2026).')}
<ul><li><strong>All 24 requests ended with status 200 on the same path.</strong> No page was dumped on the homepage.</li>
<li><strong>There were no loops.</strong></li>
<li><strong>Query parameters (for example <code>?utm_source=...</code>) were kept</strong>, so campaign tracking works.</li>
<li><strong>The server returned 308 although our code rules specify 301.</strong> That is hosting-platform behaviour, not a page error.</li></ul>`],
        ['Is 308 a problem for Google?', `<p>No. ${ext(G_REDIR, 'Google’s redirect documentation')} lists both <code>301</code> and <code>308</code> as <strong>permanent</strong> redirects. Googlebot follows them and uses them as a signal that the target is the canonical address. The difference is technical: ${ext(MDN_308, '308')} forbids the browser from changing the request method (for example POST to GET). For ordinary pages that changes nothing.</p>
<p>The problem is <strong>temporary</strong> redirects (<code>302</code>, <code>307</code>) where a permanent one belongs. With those, Google does not treat the target as canonical, so the old address may stay in results.</p>
${table(['Status', 'Type', 'Canonical target for Google'], [
  ['301', 'Permanent', 'Yes'],
  ['308', 'Permanent', 'Yes'],
  ['302 / 307', 'Temporary', 'No (the source may stay in results)'],
])}`],
        ['Are two hops a problem?', `<p>Rarely a serious one, but worth removing:</p>
<ul><li>every hop is an extra round trip to the server before the visitor sees anything, felt most on slow mobile networks;</li>
<li>longer chains break more easily at the next move or redesign, when a new rule is added on top of the existing chain.</li></ul>
<p>Few visitors use <code>http://www</code> on our site, mostly through old links. So we did not rush a new rule into the code: a second rule on top of the existing one easily creates a loop. We are checking the hosting platform’s settings first.</p>`],
        ['Check your site in five minutes', `<p>In PowerShell (Windows) or Terminal (Mac), run this for each variant, with your domain in place of <code>your-domain.com</code>:</p>
<pre><code>curl -sIL http://www.your-domain.com
curl -sIL http://your-domain.com
curl -sIL https://www.your-domain.com
curl -sIL https://your-domain.com</code></pre>
<ul><li>The number of lines starting with <code>HTTP/</code>, minus one, is the number of hops.</li>
<li>Every hop should be <code>301</code> or <code>308</code>, not <code>302</code> or <code>307</code>.</li>
<li>The last line should be <code>200</code>, on the same address for all four variants.</li>
<li>Also try an inner page, for example <code>/contact</code>, to see that it leads to <code>/contact</code> and not to the homepage.</li></ul>`],
        ['What to ask your developer or host for', `<ol><li>Pick one main address (with or without www, always https).</li>
<li>Send every other variant straight to it, in one hop, with a permanent redirect.</li>
<li>Keep the path and query parameters.</li>
<li>Make the <code>canonical</code> tag on every page point to the same main address. In our ${a('/en/znanje/tehnicki-seo-audit-checklist/', 'X Signal analysis of 78 Bosnian business websites')}, 21 of 78 sites (26.9%) had no canonical tag.</li></ol>
<p>If you are planning a redesign or a domain move, redirects are part of a larger job: read ${a('/en/znanje/redizajn-web-stranice-bez-gubitka-seo/', 'redesign without losing SEO rankings')}. For a multilingual site, also check that every version uses the same main domain, as covered in ${a('/en/znanje/visejezicna-web-stranica-bih-dijaspora/', 'multilingual website for Bosnia and the diaspora')}.</p>`],
        ['Sources and method', `<ul><li>Digital X internal measurement: 24 HEAD requests to digital-x-marketing.com, 12 December 2026; repeated for the homepage on 15 December 2026.</li>
<li>X Signal benchmark of 78 public Bosnian business websites, 22 November 2026: canonical present on 57 of 78.</li>
<li>${ext(G_REDIR, 'Google Search Central: Redirects and Google Search')} · ${ext(MDN_308, 'MDN: 308 Permanent Redirect')}</li></ul>`],
      ],
      faq: [
        ['What is the difference between a 301 and a 308 redirect?', 'Both are permanent, and Google uses both as a signal of the canonical address. The difference is that 308 does not let the browser change the request method, for example from POST to GET.'],
        ['How many redirects should a domain have?', 'The goal is one hop from each address variant (http, https, with and without www) to the main address. Chains of two or more hops add waiting time and break more easily during a redesign.'],
        ['Is www or non-www better?', 'Neither is better for SEO. What matters is choosing one, redirecting the others to it permanently and aligning canonical tags.'],
        ['How do I check redirects on my site?', 'Run curl -sIL for all four address variants and check that each ends with status 200 on the same address, with 301 or 308 on every hop.'],
        ['What if my site uses a 302 redirect?', 'For a permanent address change, 302 is the wrong choice because Google then does not treat the target as canonical. Replace it with 301 or 308.'],
      ],
      related: [['/en/usluge/x-signal/', 'Free X Signal analysis'], ['/en/znanje/tehnicki-seo-audit-checklist/', '15-minute technical SEO audit'], ['/en/shop/product/seo-aeo/', 'SEO · GEO · AEO — from 249 KM']],
    },
    de: {
      crumbs: [['Blog', '/de/blog/'], ['www, HTTP und 301/308-Weiterleitungen', '/de/znanje/preusmjerenja-www-http-301-308/']],
      eyebrow: 'RATGEBER · TECHNISCHES SEO',
      title: 'www, HTTP und 301/308-Weiterleitungen: Wie viele Hops? | Digital X',
      h1: 'Wie viele Sprünge bis zu Ihrer Startseite? www, HTTP und 301/308-Weiterleitungen',
      desc: 'Wir haben Weiterleitungen auf unserer eigenen Domain gemessen: 0, 1 oder 2 Sprünge und 308 statt 301. Was das für Google bedeutet und wie Sie in fünf Minuten prüfen.',
      keywords: ['301 vs 308 weiterleitung', 'www zu https weiterleitung', 'weiterleitungskette seo', 'weiterleitungen prüfen', 'canonical domain'],
      cover: {
        alt: 'Weiterleitungskette von http://www zur https-Adresse ohne www, als Folge von Sprüngen dargestellt',
        caption: 'Vier Adressen, eine Hauptdomain. Ziel ist ein Sprung von jeder Variante.',
      },
      answer: 'Ihre Website ist unter mindestens vier Adressen erreichbar: mit und ohne www, über http und https. Alle vier sollten per dauerhafter Weiterleitung (301 oder 308) auf einer Adresse enden, idealerweise in einem Sprung. Google behandelt beide Status als dauerhaft. Auf unserer eigenen Domain haben wir 0, 1, 1 und 2 Sprünge gemessen: Eine Kette aus zwei Sprüngen ist keine Katastrophe, aber unnötig.',
      sections: [
        ['Was wir auf unserer eigenen Domain gemessen haben', `<p>Am 12. Dezember 2026 haben wir 24 HEAD-Anfragen an digital-x-marketing.com gesendet: sechs wichtige Seiten (Startseite, Preise und vier Seiten zu Website- und Onlineshop-Leistungen), jeweils über vier Adressvarianten. Für die Startseite haben wir die Prüfung am 15. Dezember mit demselben Ergebnis wiederholt.</p>
${table(['Adressvariante', 'Sprünge', 'Weg'], [
  ['<code>https://digital-x-marketing.com</code>', '0', 'Direkt zur Seite'],
  ['<code>http://digital-x-marketing.com</code>', '1', '→ https, ohne www'],
  ['<code>https://www.<wbr>digital-x-marketing.com</code>', '1', '→ ohne www'],
  ['<code>http://www.<wbr>digital-x-marketing.com</code>', '<strong>2</strong>', '→ https mit www → ohne www'],
])}
${fig('cluster6-redirect-hops-diagram', 'Diagramm der Weiterleitungssprünge je Adressvariante: https ohne www 0, http ohne www 1, https mit www 1, http mit www 2', 'Weiterleitungen zur Hauptadresse für vier Varianten (12. und 15.12.2026).')}
<ul><li><strong>Alle 24 Anfragen endeten mit Status 200 auf demselben Pfad.</strong> Keine Seite landete auf der Startseite.</li>
<li><strong>Es gab keine Schleifen.</strong></li>
<li><strong>Parameter in der Adresse (etwa <code>?utm_source=...</code>) blieben erhalten</strong>, die Kampagnenmessung funktioniert also.</li>
<li><strong>Der Server lieferte 308, obwohl unsere Code-Regeln 301 vorgeben.</strong> Das liegt am Verhalten der Hosting-Plattform, nicht an einem Seitenfehler.</li></ul>`],
        ['Ist 308 ein Problem für Google?', `<p>Nein. Die ${ext(G_REDIR, 'Google-Dokumentation zu Weiterleitungen')} führt <code>301</code> und <code>308</code> beide als <strong>dauerhafte</strong> Weiterleitungen. Googlebot folgt ihnen und nutzt sie als Signal, dass das Ziel die kanonische Adresse ist. Der Unterschied ist technisch: ${ext(MDN_308, '308')} verbietet dem Browser, die Anfragemethode zu ändern (etwa POST zu GET). Für normale Seiten ändert das nichts.</p>
<p>Problematisch sind <strong>vorübergehende</strong> Weiterleitungen (<code>302</code>, <code>307</code>), wo eine dauerhafte hingehört. Dann behandelt Google das Ziel nicht als kanonisch, und die alte Adresse kann in den Ergebnissen bleiben.</p>
${table(['Status', 'Art', 'Kanonisches Ziel für Google'], [
  ['301', 'Dauerhaft', 'Ja'],
  ['308', 'Dauerhaft', 'Ja'],
  ['302 / 307', 'Vorübergehend', 'Nein (die Quelle kann in den Ergebnissen bleiben)'],
])}`],
        ['Sind zwei Sprünge ein Problem?', `<p>Selten ein ernstes, aber es lohnt sich, sie zu entfernen:</p>
<ul><li>Jeder Sprung ist eine zusätzliche Runde zum Server, bevor der Besucher etwas sieht, am stärksten spürbar im langsamen Mobilfunknetz;</li>
<li>längere Ketten brechen beim nächsten Umzug oder Redesign leichter, wenn eine neue Regel auf die bestehende Kette gesetzt wird.</li></ul>
<p>Auf unserer Website nutzen nur wenige Besucher <code>http://www</code>, meist über alte Links. Deshalb haben wir keine neue Regel überstürzt in den Code geschrieben: Eine zweite Regel über der bestehenden erzeugt leicht eine Schleife. Wir prüfen zuerst die Einstellungen der Hosting-Plattform.</p>`],
        ['Prüfen Sie Ihre Website in fünf Minuten', `<p>Führen Sie in PowerShell (Windows) oder Terminal (Mac) für jede Variante aus, mit Ihrer Domain statt <code>ihre-domain.de</code>:</p>
<pre><code>curl -sIL http://www.ihre-domain.de
curl -sIL http://ihre-domain.de
curl -sIL https://www.ihre-domain.de
curl -sIL https://ihre-domain.de</code></pre>
<ul><li>Die Zahl der Zeilen, die mit <code>HTTP/</code> beginnen, minus eins, ist die Zahl der Sprünge.</li>
<li>Jeder Sprung sollte <code>301</code> oder <code>308</code> sein, nicht <code>302</code> oder <code>307</code>.</li>
<li>Die letzte Zeile sollte <code>200</code> sein, auf derselben Adresse für alle vier Varianten.</li>
<li>Testen Sie auch eine Unterseite, etwa <code>/kontakt</code>, ob sie auf <code>/kontakt</code> und nicht auf die Startseite führt.</li></ul>`],
        ['Was Sie von Entwickler oder Hoster verlangen sollten', `<ol><li>Wählen Sie eine Hauptadresse (mit oder ohne www, immer https).</li>
<li>Leiten Sie jede andere Variante direkt dorthin, in einem Sprung, dauerhaft.</li>
<li>Behalten Sie Pfad und Parameter bei.</li>
<li>Lassen Sie das <code>canonical</code>-Tag jeder Seite auf dieselbe Hauptadresse zeigen. In unserer ${a('/de/znanje/tehnicki-seo-audit-checklist/', 'X-Signal-Analyse von 78 bosnischen Unternehmenswebsites')} hatten 21 von 78 Websites (26,9 %) kein Canonical-Tag.</li></ol>
<p>Planen Sie ein Redesign oder einen Domainumzug, sind Weiterleitungen Teil einer größeren Aufgabe: lesen Sie ${a('/de/znanje/redizajn-web-stranice-bez-gubitka-seo/', 'Redesign ohne Verlust der SEO-Rankings')}. Bei mehrsprachigen Websites prüfen Sie auch, dass jede Version dieselbe Hauptdomain nutzt, wie in ${a('/de/znanje/visejezicna-web-stranica-bih-dijaspora/', 'Mehrsprachige Website für Bosnien und die Diaspora')} beschrieben.</p>`],
        ['Quellen und Methode', `<ul><li>Interne Messung von Digital X: 24 HEAD-Anfragen an digital-x-marketing.com, 12. Dezember 2026; für die Startseite wiederholt am 15. Dezember 2026.</li>
<li>X-Signal-Benchmark von 78 öffentlichen bosnischen Unternehmenswebsites, 22. November 2026: Canonical auf 57 von 78 vorhanden.</li>
<li>${ext(G_REDIR, 'Google Search Central: Redirects and Google Search')} · ${ext(MDN_308, 'MDN: 308 Permanent Redirect')}</li></ul>`],
      ],
      faq: [
        ['Was ist der Unterschied zwischen 301- und 308-Weiterleitung?', 'Beide sind dauerhaft, und Google nutzt beide als Signal für die kanonische Adresse. Der Unterschied: Bei 308 darf der Browser die Anfragemethode nicht ändern, etwa von POST zu GET.'],
        ['Wie viele Weiterleitungen sollte eine Domain haben?', 'Ziel ist ein Sprung von jeder Adressvariante (http, https, mit und ohne www) zur Hauptadresse. Ketten aus zwei oder mehr Sprüngen verlängern die Wartezeit und brechen bei einem Redesign leichter.'],
        ['Ist www oder ohne www besser?', 'Keine Variante ist für SEO besser. Wichtig ist, eine zu wählen, die anderen dauerhaft dorthin weiterzuleiten und die Canonical-Tags anzugleichen.'],
        ['Wie prüfe ich Weiterleitungen auf meiner Website?', 'Führen Sie curl -sIL für alle vier Adressvarianten aus und prüfen Sie, dass jede mit Status 200 auf derselben Adresse endet, mit 301 oder 308 bei jedem Sprung.'],
        ['Was, wenn meine Website eine 302-Weiterleitung nutzt?', 'Für eine dauerhafte Adressänderung ist 302 die falsche Wahl, weil Google das Ziel dann nicht als kanonisch behandelt. Ersetzen Sie sie durch 301 oder 308.'],
      ],
      related: [['/de/usluge/x-signal/', 'Kostenlose X-Signal-Analyse'], ['/de/znanje/tehnicki-seo-audit-checklist/', 'Technisches SEO-Audit in 15 Minuten'], ['/de/shop/product/seo-aeo/', 'SEO · GEO · AEO — ab 249 KM']],
    },
  },
];
