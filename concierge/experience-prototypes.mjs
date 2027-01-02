// X Signal prototypes (docs/plans/2026-12-13-digital-x-immersive-experience.md).
//   Answer Signal on the SEO service page (page id "visibility") is live; DX_SIGNAL=0 builds without it.
//   Silver Studio on the web experiences page (page id "cinematic") is live; DX_STUDIO=0 builds without it.
// Visible strings are Bosnian here; EN/DE come from prototypeTranslations (registered in seo-copy.mjs).
const T=(bs,en,de)=>[bs,en,de];

export const signalEnabled=()=>process.env.DX_SIGNAL!=='0';
export const studioEnabled=()=>process.env.DX_STUDIO!=='0';

// The question reuses the site's existing translation of "Koliko košta?" (renders "How much does it cost?" /
// "Was kostet das?"), so it is deliberately not in prototypeTranslations.
const QUESTION='Koliko košta?';

export const prototypeTranslations=[
 // Silver Studio teaser on the homepage (studioTeaser below).
 T("SILVER STUDIO · 3D TRANSFORMACIJA","SILVER STUDIO · 3D TRANSFORMATION","SILVER STUDIO · 3D-TRANSFORMATION"),
 T("Stara stranica postaje nova, pločicu po pločicu.","An old page becomes a new one, tile by tile.","Aus der alten Seite wird eine neue, Kachel für Kachel."),
 T("Skrolajte kroz 3D studio i gledajte kako se zastarjela stranica ordinacije pretvara u novu. Skrolajte nazad i vratite je.","Scroll through the 3D studio and watch an outdated clinic website turn into a new one. Scroll back to reverse it.","Scrollen Sie durch das 3D-Studio und sehen Sie, wie aus einer veralteten Praxis-Website eine neue wird. Zurückscrollen kehrt es um."),
 T("Pokrenite transformaciju","Start the transformation","Transformation starten"),
 T("Silver Studio: svjetlo prelazi preko stare stranice stomatološke ordinacije i okreće je u novu, tamnu stranicu s online terminima.","Silver Studio: a light passes over an old dental clinic website and turns it into a new, dark site with online booking.","Silver Studio: Ein Lichtstreifen fährt über die alte Website einer Zahnarztpraxis und verwandelt sie in eine neue, dunkle Seite mit Online-Terminbuchung."),
 // Silver Studio, scroll-driven 3D (studio-3d.ts).
 T('Skrolajte i gledajte kako se stara stranica, pločicu po pločicu, pretvara u novu.','Scroll and watch the old page turn into the new one, tile by tile.','Scrollen Sie und sehen Sie, wie sich die alte Seite Kachel für Kachel in die neue verwandelt.'),
 T('Preskočite animaciju','Skip the animation','Animation überspringen'),
 T('Stara stranica: devet stavki u meniju, slika koja se ne učitava i prozor koji iskače preko sadržaja.','The old page: nine menu items, an image that won\'t load and a pop-up over the content.','Die alte Seite: neun Menüpunkte, ein Bild, das nicht lädt, und ein Pop-up über dem Inhalt.'),
 T('Svjetlo prolazi stranicom i okreće je, pločicu po pločicu.','A light passes across the page and turns it over, tile by tile.','Ein Lichtstreifen fährt über die Seite und dreht sie Kachel für Kachel um.'),
 T('Nova stranica: naslov kaže šta nudite, a termin se zakazuje odmah.','The new page: the headline says what you offer, and an appointment can be booked right away.','Die neue Seite: Die Überschrift sagt, was Sie anbieten, und ein Termin lässt sich sofort buchen.'),
 T('Isti sadržaj, jasniji redoslijed. Jasniji put do upita.','The same content in a clearer order. A clearer path to an enquiry.','Derselbe Inhalt in klarerer Reihenfolge. Ein klarerer Weg zur Anfrage.'),
 T('Stara stranica izmišljene stomatološke ordinacije: zbijen meni, pokretni natpis, slika koja se ne učitava i iskačući prozor.','The old page of a fictional dental practice: a crowded menu, a scrolling banner, an image that won\'t load and a pop-up.','Die alte Seite einer erfundenen Zahnarztpraxis: ein überfülltes Menü, ein Laufband, ein Bild, das nicht lädt, und ein Pop-up.'),
 T('Nova stranica iste ordinacije: jasan naslov, cijene usluga i zakazivanje termina na prvom ekranu.','The new page of the same practice: a clear headline, service prices and appointment booking on the first screen.','Die neue Seite derselben Praxis: eine klare Überschrift, Leistungspreise und Terminbuchung auf dem ersten Bildschirm.'),
 T('SILVER STUDIO · ILUSTRATIVNI PRIMJER','SILVER STUDIO · ILLUSTRATIVE EXAMPLE','SILVER STUDIO · BEISPIEL ZUR VERANSCHAULICHUNG'),
 T('Ista stranica. Jasniji put do upita.','Same page. A clearer path to an enquiry.','Dieselbe Seite. Ein klarerer Weg zur Anfrage.'),
 T('Uporedite dvije verzije iste stranice. Dugmad ili klizač prebacuju između njih.','Compare two versions of the same page. The buttons or the slider switch between them.','Vergleichen Sie zwei Versionen derselben Seite. Die Schaltflächen oder der Regler wechseln zwischen ihnen.'),
 T('Ilustrativni primjer izmišljene ordinacije. Ne prikazuje stvarnog klijenta niti izmjerene rezultate.','An illustrative example of a fictional practice. It shows no real client and no measured results.','Ein Beispiel einer fiktiven Praxis. Es zeigt keinen echten Kunden und keine gemessenen Ergebnisse.'),
 T('Prikaži prije','Show before','Vorher zeigen'),
 T('Prikaži poslije','Show after','Nachher zeigen'),
 T('Klizač: prije i poslije','Slider: before and after','Regler: vorher und nachher'),
 T('Dobrodošli na našu web stranicu','Welcome to our website','Willkommen auf unserer Website'),
 T('Mi smo moderna ordinacija sa dugogodišnjim iskustvom i posvećenim timom koji brine o vama i vašim potrebama.','We are a modern practice with many years of experience and a dedicated team that cares about you and your needs.','Wir sind eine moderne Praxis mit langjähriger Erfahrung und einem engagierten Team, das sich um Sie und Ihre Bedürfnisse kümmert.'),
 T('Više informacija','More information','Mehr Informationen'),
 T('Kontakt informacije nalaze se na dnu stranice.','Contact details are at the bottom of the page.','Kontaktdaten finden Sie unten auf der Seite.'),
 T('STOMATOLOŠKA ORDINACIJA · SARAJEVO','DENTAL PRACTICE · SARAJEVO','ZAHNARZTPRAXIS · SARAJEVO'),
 T('Pregled i čišćenje zuba, termin ove sedmice.','Check-up and cleaning, an appointment this week.','Kontrolle und Zahnreinigung, ein Termin noch diese Woche.'),
 T('Radno vrijeme, cijene i lokacija na jednom mjestu.','Opening hours, prices and location in one place.','Öffnungszeiten, Preise und Standort an einem Ort.'),
 T('Zakažite termin','Book an appointment','Termin vereinbaren'),
 T('Pozovite ordinaciju','Call the practice','Praxis anrufen'),
 T('Radno vrijeme','Opening hours','Öffnungszeiten'),
 T('Lokacija','Location','Standort'),
 T('Šta se promijenilo','What changed','Was sich geändert hat'),
 T('Naslov kaže šta nudite i gdje, prije nego posjetilac skrola.','The headline says what you offer and where, before the visitor scrolls.','Die Überschrift sagt, was Sie anbieten und wo, bevor der Besucher scrollt.'),
 T('Sljedeći korak je vidljiv odmah, bez traženja kontakta.','The next step is visible at once, without hunting for contact details.','Der nächste Schritt ist sofort sichtbar, ohne nach Kontaktdaten zu suchen.'),
 T('Šta uključuje?','What is included?','Was ist enthalten?'),
 T('Pitanja o paketu','Questions about the package','Fragen zum Paket'),
 T('od','from','ab'),
 T('na mjesec','per month','pro Monat'),
 T('Isti sadržaj, jasniji redoslijed. Nema obećanja koja ne možemo dokazati.','The same content in a clearer order. No promises we cannot prove.','Derselbe Inhalt in klarerer Reihenfolge. Keine Versprechen, die wir nicht belegen können.'),
];

// A geometric X with its own static 0/1 texture. The bright copy of the texture is revealed along both diagonals,
// from the outer corners to the crossing, by --sx (0..1) set from concierge/client/signal-reveal.ts.
// Approximates the Digital X mark; swap in the brand vector when one is available.
function xMark(cls){
 const x='8,0 30,0 50,30 70,0 92,0 61,50 92,100 70,100 50,70 30,100 8,100 39,50';
 const digits=fill=>`<text x="1" y="9" fill="${fill}">0</text><text x="11" y="9" fill="${fill}">1</text><text x="1" y="21" fill="${fill}">1</text><text x="11" y="21" fill="${fill}">0</text>`;
 return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true" focusable="false" data-signal-x><defs>`
  +`<pattern id="${cls}-dim" width="20" height="24" patternUnits="userSpaceOnUse" font-size="9" font-family="Consolas,ui-monospace,monospace">${digits('#4c4f57')}</pattern>`
  +`<pattern id="${cls}-lit" width="20" height="24" patternUnits="userSpaceOnUse" font-size="9" font-family="Consolas,ui-monospace,monospace">${digits('#f4f4f5')}</pattern>`
  +`<mask id="${cls}-sweep" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">`
  +['0 0','100 100','100 0','0 100'].map(p=>`<line class="sweep" x1="${p.split(' ')[0]}" y1="${p.split(' ')[1]}" x2="50" y2="50" pathLength="1"/>`).join('')
  +`</mask></defs><polygon points="${x}" fill="#121316" stroke="rgba(220,220,224,.55)" stroke-width=".8"/>`
  +`<polygon points="${x}" fill="url(#${cls}-dim)"/><polygon points="${x}" fill="url(#${cls}-lit)" mask="url(#${cls}-sweep)"/>`
  +`<circle class="glint" cx="50" cy="50" r="3"/></svg>`;
}

// Answer Signal (SEO mockup): the hero becomes the marble X (rendered in Blender, tools/blender/render-x-hero.py) on
// the left and two questions on the right. The existing answer-first lead stays word for word (the build's price
// guard reads it); a large price line is lifted out of that same text so it can never disagree with it. The three
// features from the old hero card move into the second answer, so nothing on the page is lost.
const X_HERO={crossing:[.4958,.5119],src:'/ai-concierge-preview/media/x-signal-v1/x-hero'};
const digitColumn=(seed,n)=>Array.from({length:n},(_,i)=>((seed*7+i*i*3+i)%5<2?'1':'0')).join(' ');
export function addAnswerSignal($){
 const hero=$('.offer-hero').first(),answer=$('.answer-lead').first();
 if(!hero.length||!answer.length)return;
 const text=answer.find('p').last().text(),price=text.match(/(\d[\d.]*)\s*KM/)?.[1];
 const features=hero.find('.feature-switch button').map((_,b)=>$(b).attr('data-feature')).get();
 hero.find('.visual-stage').remove();
 hero.addClass('signal-hero').attr('data-signal-ask','').attr('data-progress','0');
 const [cx,cy]=X_HERO.crossing;
 hero.prepend(`<div class="signal-art" aria-hidden="true" style="--cx:${cx*100}%;--cy:${cy*100}%">`
  +`<div class="signal-digits">${[3,8,1,6,4,9,2].map((s,i)=>`<span style="--i:${i}" data-d="${digitColumn(s,14)}"></span>`).join('')}</div>`
  +`<img class="signal-x" data-signal-x data-crossing="${cx},${cy}" src="${X_HERO.src}-1400.webp" srcset="${X_HERO.src}-760.webp 760w, ${X_HERO.src}-1400.webp 1400w" sizes="(max-width:760px) 78vw, 48vw" width="1400" height="1600" alt="" fetchpriority="high" decoding="async">`
  +`<span class="signal-flare"></span></div>`);
 answer.attr('id','odgovor-cijena').attr('tabindex','-1').attr('data-signal-panel','price').addClass('signal-panel');
 if(price)answer.find('.eyebrow').first().after(`<p class="signal-price"><span>od</span> <strong>${price} KM</strong> <span>na mjesec</span></p>`);
 answer.before(`<div class="signal-tabs" role="group" aria-label="Pitanja o paketu">`
  +`<a class="signal-question" href="#odgovor-cijena" data-signal-question="price" aria-controls="odgovor-cijena">${QUESTION}</a>`
  +(features.length?`<a class="signal-question" href="#odgovor-ukljuceno" data-signal-question="includes" aria-controls="odgovor-ukljuceno">Šta uključuje?</a>`:'')+`</div>`);
 if(features.length)answer.after(`<div class="answer-lead signal-panel" id="odgovor-ukljuceno" tabindex="-1" data-signal-panel="includes"><p class="eyebrow">Šta dobijate</p><ul class="signal-list">${features.map(f=>`<li>${f}</li>`).join('')}</ul></div>`);
 hero.append('<svg class="signal-line" aria-hidden="true" focusable="false"><line pathLength="1"/><circle r="4"/></svg>');
}

// Silver Studio: an outdated (fictional) clinic page turns, tile by tile, into its redesign. With WebGL the section
// pins and scroll drives a 3D scene (concierge/client/studio-3d.ts); the captions below follow it. Without WebGL the
// same two pages sit in the site's before/after slider ([data-comparison] in page-effects.ts).
const STUDIO_MEDIA='/ai-concierge-preview/media/studio-v1/';
const studioImg=(name,alt,cls)=>`<img class="${cls}" src="${STUDIO_MEDIA}${name}-960.webp" srcset="${STUDIO_MEDIA}${name}-960.webp 960w, ${STUDIO_MEDIA}${name}-1600.webp 1600w" sizes="(max-width:720px) 100vw, 960px" width="1600" height="900" alt="${alt}" loading="lazy" decoding="async">`;
// Homepage teaser: one real frame of the 3D scene (tools/capture-studio-teaser.mjs) linking to the full experience.
// target="_self" makes it a full page load, so the studio page brings its own stylesheet (the router only swaps <main>).
export function studioTeaser(){
 const img=`<img src="${STUDIO_MEDIA}studio-teaser-1280.webp" srcset="${STUDIO_MEDIA}studio-teaser-760.webp 760w, ${STUDIO_MEDIA}studio-teaser-1280.webp 1280w" sizes="(max-width:760px) 92vw, 58vw" width="1280" height="720" alt="Silver Studio: svjetlo prelazi preko stare stranice stomatološke ordinacije i okreće je u novu, tamnu stranicu s online terminima." loading="lazy" decoding="async">`;
 return `<a class="studio-teaser" href="/usluge/cinematic-web-stranice/#silver-studio" target="_self"><span class="studio-teaser-art">${img}</span><span class="studio-teaser-copy"><span class="eyebrow">SILVER STUDIO · 3D TRANSFORMACIJA</span><strong class="studio-teaser-title">Stara stranica postaje nova, pločicu po pločicu.</strong><span class="studio-teaser-body">Skrolajte kroz 3D studio i gledajte kako se zastarjela stranica ordinacije pretvara u novu. Skrolajte nazad i vratite je.</span><span class="text-link">Pokrenite transformaciju <span aria-hidden="true">↗</span></span></span></a>`;
}

export function silverStudio(){
 const beforeAlt='Stara stranica izmišljene stomatološke ordinacije: zbijen meni, pokretni natpis, slika koja se ne učitava i iskačući prozor.';
 const afterAlt='Nova stranica iste ordinacije: jasan naslov, cijene usluga i zakazivanje termina na prvom ekranu.';
 const beats=[
  'Stara stranica: devet stavki u meniju, slika koja se ne učitava i prozor koji iskače preko sadržaja.',
  'Svjetlo prolazi stranicom i okreće je, pločicu po pločicu.',
  'Nova stranica: naslov kaže šta nudite, a termin se zakazuje odmah.',
  'Isti sadržaj, jasniji redoslijed. Jasniji put do upita.'];
 return `<section class="visual-section silver-studio" id="silver-studio" data-studio data-quiet-zone>`
  +`<p class="eyebrow">SILVER STUDIO · ILUSTRATIVNI PRIMJER</p><h2>Ista stranica. Jasniji put do upita.</h2>`
  +`<p>Skrolajte i gledajte kako se stara stranica, pločicu po pločicu, pretvara u novu.</p>`
  +`<a class="studio-skip" href="#studio-notes">Preskočite animaciju</a>`
  +`<div class="studio-scroll" data-studio-scroll><div class="studio-stage" data-studio-stage>`
  +`<img class="studio-poster" src="${STUDIO_MEDIA}page-before-960.webp" alt="" width="960" height="540" loading="lazy" decoding="async">`
  +`<canvas data-studio-canvas aria-hidden="true"></canvas>`
  +`<ol class="studio-beats">${beats.map((b,i)=>`<li data-beat="${i}"><b>0${i+1}</b><span>${b}</span></li>`).join('')}</ol>`
  +`<div class="studio-progress" aria-hidden="true"><i></i></div></div></div>`
  +`<div class="studio-switch"><button type="button" data-studio-set="100" aria-pressed="false">Prikaži prije</button><button type="button" data-studio-set="0" aria-pressed="false">Prikaži poslije</button></div>`
  +`<div class="studio-frame"><div class="before-after studio-compare" data-comparison>`
  +`${studioImg('page-after',afterAlt,'studio-shot')}<div class="comparison-before">${studioImg('page-before',beforeAlt,'studio-shot')}</div>`
  +`<span class="before-label">PRIJE</span><span class="after-label">POSLIJE</span>${xMark('studio-handle')}`
  +`<label><span class="sr-only">Klizač: prije i poslije</span><input type="range" min="0" max="100" value="50"></label></div></div>`
  +`<div class="studio-notes" id="studio-notes"><p class="eyebrow">Šta se promijenilo</p><ol>`
  +`<li>Naslov kaže šta nudite i gdje, prije nego posjetilac skrola.</li>`
  +`<li>Sljedeći korak je vidljiv odmah, bez traženja kontakta.</li>`
  +`<li>Isti sadržaj, jasniji redoslijed. Nema obećanja koja ne možemo dokazati.</li></ol>`
  +`<p class="studio-disclaimer">Ilustrativni primjer izmišljene ordinacije. Ne prikazuje stvarnog klijenta niti izmjerene rezultate.</p>`
  +`<a class="button" href="/kontakt.html">Zatražite ponudu</a></div></section>`;
}
