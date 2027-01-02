// Digital X Obsidian flight: the homepage's first five screens as one continuous 3D journey, ending right before
// #usluge. On by default; DX_FLIGHT=0 builds the previous intro (hero, X Core, scroll story) instead.
//
// The markup is complete without scripts: headings, prices, 18 service links and the website check are plain HTML that
// reads as a normal page. The inline script switches it to the sticky stage before the first paint, and
// concierge/client/flight.ts then drives it. Scene: concierge/client/flight/. Styles: assets/dx-home/flight.css.
//
// Visible strings are Bosnian. EN/DE come from flightTranslations (registered in seo-copy.mjs) or, for sentences the
// homepage already used, from the reviewed dictionaries.
import {createRequire} from 'node:module';
const {previewPath: route, products} = createRequire(import.meta.url)('../../.concierge/catalogue.cjs');

const T = (bs, en, de) => [bs, en, de];
export const FLIGHT_MEDIA = '/ai-concierge-preview/media/flight-v1';
export const flightEnabled = () => process.env.DX_FLIGHT !== '0' && process.env.DX_HOME !== '0';

const km = id => {
  const product = products.find(p => p.id === id);
  if (!product || product.priceMinor === null) throw new Error(`Flight: no catalogue price for ${id}`);
  return String(product.priceMinor / 100).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' KM';
};
// What each service includes and costs. [route, points, price, catalogue product that backs the price].
const services = {
  automate: ['automate', ['Mapiranje jednog procesa', 'Automatska raspodjela zadataka', 'Obavijest ili zapis u CRM-u'], 'Automation Starter od 349 KM jednokratno', 'workflow-starter'],
  growth: ['growth', ['Izbor kanala i plan potrošnje', 'Kreativna rješenja za oglase', 'Mjerenje upita i prodaje'], 'Od 249 KM mjesečno + budžet za oglase', 'growth-campaigns'],
  convert: ['convert', ['Struktura ponude', 'Mobilni dizajn i razvoj', 'Put od posjete do upita'], 'Prezentacijski web od 449 KM jednokratno', 'web-presence'],
  visibility: ['visibility', ['Tehnička SEO provjera', 'Lokalna vidljivost', 'Sadržaj za pretrage i AI odgovore'], 'Od 249 KM mjesečno', 'seo-aeo'],
  concierge: ['product-ai-concierge', ['Odgovori na pitanja posjetilaca', 'Prikupljanje upita', 'Kvalifikacija kontakata'], 'Postavka od 490 KM + održavanje', 'ai-concierge'],
  brain: ['second-brain', ['Popis odobrenih dokumenata', 'Pristup prema ulozi', 'Pretraga uz navođenje izvora'], 'Cijena na upit'],
  ai: ['shop-ai', ['Asistent na stranici', 'Usmjeravanje prema ponudi', 'Prikupljanje upita za tim'], 'AI prodajni asistent od 490 KM + održavanje', 'ai-concierge'],
  cinematic: ['cinematic', ['Vizuelni smjer i scenarij', 'Animacije vezane za skrolanje', 'Kadrovi prilagođeni telefonu'], 'Smart Website Launch od 499 KM jednokratno', 'smart-website-launch'],
  presence: ['product-web-presence', ['Struktura i mobilni dizajn', 'Osnovni SEO i analitika', 'Kontakt obrazac'], 'Premium web prisustvo od 449 KM jednokratno', 'web-presence'],
  shop: ['product-ecommerce-launch', ['Katalog do 50 proizvoda', 'Plaćanje i pravila dostave', 'Obuka za obradu narudžbi'], 'E-commerce Launch od 2.490 KM jednokratno', 'ecommerce-launch'],
  leads: ['lead-desk', ['Obrazac za kvalifikaciju', 'Sažetak zahtjeva', 'Predaja upita timu ili CRM-u'], 'Automation Starter od 349 KM jednokratno', 'workflow-starter'],
  signal: ['signal', ['Naslovi i metaopisi', 'Signali za indeksiranje', 'Strukturirani podaci'], 'Početna X Signal provjera je besplatna'],
};
// Order matters: it is the order of the islands around each sculpture (left near, left far, right near, right far).
export const stations = [
  {id: 'x-core-map', title: 'X Core', sub: 'Četiri stuba digitalnog rasta. Odaberite jedan.', label: 'Stubovi X Core', cards: [
    ['automate', 'AI i automatizacija', 'Odgovori, termini i poslovi koji se ponavljaju rade se sami, a tim dobija vrijeme.'],
    ['growth', 'Digitalni marketing i oglašavanje', 'Google i Meta kampanje koje mjerimo stvarnim upitima, a ne lajkovima.'],
    ['convert', 'Web stranice i dizajn', 'Stranice koje vode posjetioca od prvog dojma do upita.'],
    ['visibility', 'SEO, GEO i AEO optimizacija i vidljivost', 'Da vas pronađu Google i AI asistenti kad kupci pitaju.']]},
  {id: 'digitalni-asistent', title: 'Digitalni Asistent', sub: 'Uvijek korak ispred.', label: 'Inteligencija: AI usluge oko Digitalnog Asistenta', cards: [
    ['concierge', 'AI Concierge', 'Vaš digitalni asistent, 24/7.'],
    ['brain', 'AI Second Brain', 'Znanje koje radi.'],
    ['automate', 'AI automatizacija', 'Manje ponavljajućeg rada.'],
    ['ai', 'AI sistemi', 'Sve povezano.']]},
  {id: 'x-core', title: 'Infrastruktura rasta<br>za AI eru.', label: 'Digitalno iskustvo: web usluge oko X-a', cards: [
    ['cinematic', '3D cinematic web stranice', 'Više od web stranice. Iskustvo.'],
    ['convert', 'Web dizajn', 'Lijepo. Strateški. Efikasno.'],
    ['presence', 'WordPress', 'Fleksibilno. Snažno. Vaše.', 'Cijena je za navedeni paket. Izbor platforme i licence potvrđuju se zasebno.'],
    ['shop', 'Shopify', 'Skalabilno. Spremno za rast.', 'Cijena je za navedeni paket. Izbor platforme i licence potvrđuju se zasebno.']]},
  {id: 'povezani-sistemi', title: 'X se pretvara u stvarna rješenja.', sub: 'Jedno jezgro. Šest povezanih sistema. Odaberite modul.', label: 'Povezani sistem: šest servisnih modula oko X Core', cards: [
    ['cinematic', 'Cinematografske web stranice', 'Digitalna iskustva koja ostavljaju utisak i pretvaraju pažnju u akciju.'],
    ['visibility', 'SEO · AEO · GEO', 'Budite pronađeni tamo gdje vaši korisnici traže odgovore.'],
    ['concierge', 'AI sistemi', 'Inteligentni asistenti koji odgovaraju, vode i pomažu posjetiocima.'],
    ['automate', 'Automatizacija', 'Povezani procesi koji smanjuju ručni rad i rade za vas.'],
    ['leads', 'Lead sistemi', 'Interes pretvoren u priliku.'],
    ['signal', 'Analitika', 'Uvidi koji pokreću akciju.', 'Za zasebnu analitiku zatražite ponudu.']]},
];
// The four questions go to the real AI Concierge: main.ts handles data-goal.
const questions = [
  ['customers', 'Poslovna strategija', 'Pomozite mi da odredim sljedeći korak za rast poslovanja.'],
  ['website', 'Performanse web stranice', 'Kako mogu unaprijediti performanse web stranice?'],
  ['visibility', 'Vidljivost u pretragama', 'Kako mogu unaprijediti vidljivost u pretragama?'],
  ['response', 'Mogućnosti automatizacije', 'Koje poslovne procese mogu automatizovati?'],
];
const goals = [['customers', 'Želim više klijenata'], ['visibility', 'AI ne preporučuje moju firmu'], ['website', 'Web stranici treba novi izgled'], ['response', 'Presporo odgovaramo na upite']];

export const flightTranslations = [
  T('Digital X usluge u pet povezanih prizora', 'Digital X services in five connected scenes', 'Digital X Leistungen in fünf verbundenen Szenen'),
  T('Preskočite animaciju', 'Skip the animation', 'Animation überspringen'),
  T('Otkrijte šta popraviti.', 'See what to fix.', 'Erkennen, was bremst.'),
  T('Rastite sigurnije.', 'Grow with confidence.', 'Sicherer wachsen.'),
  T('Pogledaj primjer', 'View an example', 'Beispiel ansehen'),
  T('Razgovarajte glasom', 'Talk by voice', 'Per Sprache sprechen'),
  T('Napišite poruku', 'Write a message', 'Nachricht schreiben'),
  T('Šta želite unaprijediti?', 'What would you like to improve?', 'Was möchten Sie verbessern?'),
  T('Odaberite cilj', 'Choose a goal', 'Ziel wählen'),
  T('Želim više klijenata', 'I want more clients', 'Ich möchte mehr Kunden'),
  T('AI ne preporučuje moju firmu', 'AI doesn’t recommend my business', 'KI empfiehlt meine Firma nicht'),
  T('Web stranici treba novi izgled', 'My website needs a new look', 'Meine Website braucht einen neuen Look'),
  T('Presporo odgovaramo na upite', 'We reply too slowly to enquiries', 'Wir antworten zu langsam auf Anfragen'),
  T('Povucite za rotaciju', 'Drag to rotate', 'Ziehen zum Drehen'),
  T('Skrolajte za nastavak', 'Scroll to explore', 'Weiter scrollen'),
  T('Prizori', 'Scenes', 'Szenen'),
  T('Signal: početak', 'Signal: start', 'Signal: Anfang'),
  T('Infrastruktura rasta za AI eru', 'Growth infrastructure for the AI era', 'Infrastruktur für Wachstum im KI-Zeitalter'),
  T('Pokreni turu', 'Play tour', 'Tour starten'),
  T('Pogledajte uslugu', 'Explore service', 'Leistung ansehen'),
  T('Detalji usluge', 'Service details', 'Details zur Leistung'),
  T('Automation Starter od 349 KM jednokratno', 'Automation Starter from 349 KM, one-time', 'Automation Starter ab 349 KM einmalig'),
  T('Mapiranje jednog procesa', 'One workflow mapped', 'Ein Ablauf wird abgebildet'),
  T('Automatska raspodjela zadataka', 'Automatic task routing', 'Aufgaben automatisch verteilen'),
  T('Obavijest ili zapis u CRM-u', 'Notification or CRM entry', 'Benachrichtigung oder CRM-Eintrag'),
  T('Od 249 KM mjesečno + budžet za oglase', 'From 249 KM per month + ad spend', 'Ab 249 KM pro Monat zzgl. Werbebudget'),
  T('Izbor kanala i plan potrošnje', 'Channel mix and budget', 'Kanalwahl und Budgetplanung'),
  T('Kreativna rješenja za oglase', 'Ad creative', 'Anzeigengestaltung'),
  T('Mjerenje upita i prodaje', 'Lead and sales tracking', 'Anfragen und Verkäufe messen'),
  T('Prezentacijski web od 449 KM jednokratno', 'Business website from 449 KM, one-time', 'Unternehmenswebsite ab 449 KM einmalig'),
  T('Struktura ponude', 'Offer structure', 'Angebotsstruktur'),
  T('Mobilni dizajn i razvoj', 'Mobile design and build', 'Mobiles Design und Entwicklung'),
  T('Put od posjete do upita', 'The path from visit to enquiry', 'Der Weg vom Besuch zur Anfrage'),
  T('Tehnička SEO provjera', 'Technical SEO review', 'Technische SEO-Prüfung'),
  T('Lokalna vidljivost', 'Local visibility', 'Lokale Sichtbarkeit'),
  T('Sadržaj za pretrage i AI odgovore', 'Content for search and AI answers', 'Inhalte für Suche und KI-Antworten'),
  T('Postavka od 490 KM + održavanje', 'Setup from 490 KM + maintenance', 'Einrichtung ab 490 KM zzgl. Wartung'),
  T('Odgovori na pitanja posjetilaca', 'Answers to visitor questions', 'Antworten auf Besucherfragen'),
  T('Prikupljanje upita', 'Lead capture', 'Anfragen erfassen'),
  T('Kvalifikacija kontakata', 'Lead qualification', 'Kontakte qualifizieren'),
  T('Cijena na upit', 'Price on request', 'Preis auf Anfrage'),
  T('Popis odobrenih dokumenata', 'Approved document inventory', 'Freigegebene Dokumente'),
  T('Pristup prema ulozi', 'Role-based access', 'Rollenbasierter Zugriff'),
  T('Pretraga uz navođenje izvora', 'Search with sources', 'Suche mit Quellenangaben'),
  T('AI prodajni asistent od 490 KM + održavanje', 'AI sales assistant from 490 KM + maintenance', 'KI-Vertriebsassistent ab 490 KM zzgl. Wartung'),
  T('Asistent na stranici', 'Website assistant', 'Website-Assistent'),
  T('Usmjeravanje prema ponudi', 'Guidance to the right offer', 'Hinführung zum passenden Angebot'),
  T('Prikupljanje upita za tim', 'Lead capture for your team', 'Anfragen für Ihr Team'),
  T('Smart Website Launch od 499 KM jednokratno', 'Smart Website Launch from 499 KM, one-time', 'Smart Website Launch ab 499 KM einmalig'),
  T('Animacije vezane za skrolanje', 'Scroll-driven animation', 'Scroll-Animationen'),
  T('Kadrovi prilagođeni telefonu', 'Framing made for phones', 'Bildkomposition für Smartphones'),
  T('Premium web prisustvo od 449 KM jednokratno', 'Premium web presence from 449 KM, one-time', 'Premium-Webpräsenz ab 449 KM einmalig'),
  T('Struktura i mobilni dizajn', 'Structure and mobile design', 'Struktur und mobiles Design'),
  T('Kontakt obrazac', 'Contact form', 'Kontaktformular'),
  T('E-commerce Launch od 2.490 KM jednokratno', 'E-commerce Launch from 2,490 KM, one-time', 'E-commerce Launch ab 2.490 KM einmalig'),
  T('Katalog do 50 proizvoda', 'Catalogue of up to 50 products', 'Katalog mit bis zu 50 Produkten'),
  T('Plaćanje i pravila dostave', 'Payments and shipping rules', 'Zahlung und Versandregeln'),
  T('Obuka za obradu narudžbi', 'Order management training', 'Schulung zur Bestellabwicklung'),
  T('Obrazac za kvalifikaciju', 'Qualification form', 'Qualifizierungsformular'),
  T('Sažetak zahtjeva', 'Enquiry summary', 'Zusammenfassung der Anfrage'),
  T('Predaja upita timu ili CRM-u', 'Handover to your team or CRM', 'Weiterleitung an Team oder CRM'),
  T('Početna X Signal provjera je besplatna', 'The initial X Signal check is free', 'Der erste X Signal Check ist kostenlos'),
  T('Naslovi i metaopisi', 'Titles and meta descriptions', 'Titel und Meta-Beschreibungen'),
  T('Signali za indeksiranje', 'Indexing signals', 'Indexierungssignale'),
  T('Strukturirani podaci', 'Structured data', 'Strukturierte Daten'),
  T('Cijena je za navedeni paket. Izbor platforme i licence potvrđuju se zasebno.', 'The price is for the package named here. Platform and licences are confirmed separately.', 'Der Preis gilt für das genannte Paket. Plattform und Lizenzen werden gesondert abgestimmt.'),
  T('Za zasebnu analitiku zatražite ponudu.', 'Ask for a proposal if you need a separate analytics setup.', 'Für eine separate Analyse-Einrichtung fordern Sie ein Angebot an.'),
];

const svg = (path, box = '0 0 24 24') => `<svg viewBox="${box}" aria-hidden="true" focusable="false">${path}</svg>`;
const ne = svg('<path d="M6 18 18 6m0 10V6H8"/>');
const mic = svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>');
const plain = html => html.replace(/<br>/g, ' ').replace(/\.$/, '');

function card([service, label, note, extra]) {
  const [page, points, price, product] = services[service];
  if (product && !price.includes(km(product))) throw new Error(`Flight: "${price}" does not match the catalogue price ${km(product)}`);
  return `<li class="flight-card"><a class="flight-pin" href="${route(page)}" data-flight-card><span>${label}</span>${ne}</a><div class="flight-info"><p>${note}</p><ul>${points.map(p => `<li>${p}</li>`).join('')}</ul><strong>${price}</strong>${extra ? `<small>${extra}</small>` : ''}</div></li>`;
}
const actions = {
  'digitalni-asistent': `<div class="flight-actions"><button class="flight-solid" type="button" id="orb" data-talk aria-label="Pokrenite glasovni razgovor s Digitalnim Asistentom">${mic}<span>Razgovarajte glasom</span></button><button class="flight-ghost" type="button" data-text>Napišite poruku</button></div><div class="ai-core flight-voice" data-state="idle"><canvas id="waveform" width="780" height="120" aria-hidden="true"></canvas><p id="core-status" role="status">Spreman za razgovor</p></div>`,
  'x-core': '<div class="flight-actions"><button class="flight-solid" type="button" data-audit>Besplatna analiza sajta</button><a class="flight-ghost" href="#cinematic">Pogledajte naša web iskustva ↓</a></div>',
};
const chapter = (s, i) => `<section class="flight-chapter" data-station="${i + 1}" aria-labelledby="flight-title-${i + 1}"><div class="flight-head"><h2 id="flight-title-${i + 1}">${s.title}</h2>${s.sub ? `<p>${s.sub}</p>` : ''}${actions[s.id] || ''}</div>
<ul class="flight-pins" aria-label="${s.label}">${s.cards.map(card).join('')}</ul>${s.id === 'digitalni-asistent' ? `<div class="flight-questions" role="group" aria-label="Šta želite unaprijediti?">${questions.map(([id, label, prompt]) => `<button type="button" data-goal="${id}" data-goal-prompt="${prompt}" aria-pressed="false"><span>${label}</span>${ne}</button>`).join('')}<button type="button" class="flight-guide" data-tour-start><span>Provedite me kroz ponudu</span>${ne}</button></div>` : ''}</section>`;
const image = (kind, size) => `${FLIGHT_MEDIA}/poster-0-${kind}${size}`;
/** The first still is the page's largest image; publish.mjs preloads the one that fits the screen. */
export const flightPreload = [['wide', '(min-aspect-ratio:1101/1000)'], ['tall', '(max-aspect-ratio:11/10)']]
  .map(([kind, media]) => `<link rel="preload" as="image" type="image/avif" href="${image(kind, '.avif')}" media="${media}" fetchpriority="high">`).join('');

/** Everything between the site header and #usluge. */
export function flightSection() {
  const seek = ['Signal: početak', ...stations.slice(0, 2).map(s => plain(s.title)), 'Infrastruktura rasta za AI eru', 'Povezani sistemi'];
  return `<section class="dx-flight" id="signal" data-flight aria-label="Digital X usluge u pet povezanih prizora">
<script>document.currentScript.parentNode.setAttribute('data-ready','')</script>
<a class="flight-skip" href="#usluge">Preskočite animaciju</a>
<div class="flight-track" data-flight-track data-quiet-zone>${stations.map((s, i) => `<span class="flight-anchor" id="${s.id}" style="--at:${i + 1}"></span>`).join('')}
<div class="flight-stage" data-flight-stage data-station="0"><picture class="flight-poster hero-art"><source type="image/avif" media="(max-aspect-ratio:11/10)" srcset="${image('tall', '.avif')}"><source type="image/webp" media="(max-aspect-ratio:11/10)" srcset="${image('tall', '.webp')}"><source type="image/avif" srcset="${image('wide', '.avif')}"><img src="${image('wide', '.webp')}" width="1920" height="1080" fetchpriority="high" alt="" role="presentation"></picture>
<div class="flight-still" data-flight-still aria-hidden="true"></div><canvas class="flight-canvas" data-flight-canvas aria-hidden="true"></canvas><div class="flight-veil" aria-hidden="true"></div>
<div class="flight-chapter flight-hero" data-station="0" data-on><div class="flight-copy"><div data-flight-copy><h1><span class="hero-kicker">Digitalna agencija Sarajevo:</span> <span>Otkrijte šta popraviti.</span> <span class="flight-quiet">Rastite sigurnije.</span></h1>
<p class="flight-lead">Besplatna provjera stranice. Jasni prioriteti.<br>Stručna pomoć kad vam zatreba.</p>
<form id="scan"><label class="sr-only" for="url">Adresa vaše web stranice</label><div class="url-row">${svg('<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/>')}<input id="url" name="url" inputmode="url" autocomplete="url" placeholder="Unesite adresu stranice" maxlength="2048" required><button class="flight-solid">Besplatno provjeri <span aria-hidden="true">→</span></button></div></form>
<div class="flight-links"><span>Prvi nalazi bez e-maila.</span><button type="button" id="example">Pogledaj primjer ${ne}</button></div></div>
<div class="flight-more"><button type="button" class="flight-ghost" id="start-guide" aria-controls="service-guide" aria-expanded="false" aria-describedby="tour-hint">Provedi me kroz stranicu <span aria-hidden="true">→</span></button><span class="sr-only" id="tour-hint">AI Concierge vodi vas kroz Digital X usluge.</span><button type="button" class="flight-ghost" data-flight-panel aria-haspopup="dialog">Odaberite cilj</button><span class="flight-talk" data-x-stage data-state="idle"><button type="button" class="flight-round" data-talk aria-label="Pokrenite glasovni razgovor s DIGITAL X asistentom">${mic}</button><button type="button" class="flight-text" data-text>Napišite poruku</button><span class="sr-only" data-x-status>Spreman za razgovor</span></span><a class="flight-text" href="#smjer" id="new-site">Još nemate web stranicu?</a></div></div>
<button type="button" class="flight-spin" data-flight-spin>${svg('<path d="M14 18C6 17 2 15 2 12 2 8 9 6 18 6s16 2 16 6c0 3-4 5-12 6m4-4-4 4 4 3"/>', '0 0 36 24')}<span>Povucite za rotaciju</span></button></div>
${stations.map(chapter).join('\n')}
<div class="flight-bar"><button type="button" class="flight-next" data-flight-next><span class="flight-mouse" aria-hidden="true"><i></i></span><span>Skrolajte za nastavak</span></button>
<nav class="flight-rail" data-flight-rail aria-label="Prizori">${seek.map((label, i) => `${i ? '<i aria-hidden="true"></i>' : ''}<a href="#${i ? stations[i - 1].id : 'signal'}" data-flight-go="${i}" aria-label="${label}"${i ? '' : ' aria-current="step"'}>0${i + 1}</a>`).join('')}</nav>
<div class="flight-controls"><button type="button" data-flight-tour aria-pressed="false">${svg('<path class="flight-play" d="M7 4.5 19 12 7 19.5Z"/><path class="flight-pause" d="M8.5 5v14M15.5 5v14"/>')}<span>Pokreni turu</span></button><button type="button" data-flight-motion aria-pressed="false" aria-label="Pauziraj animacije">${svg('<path class="flight-play" d="M7 4.5 19 12 7 19.5Z"/><path class="flight-pause" d="M8.5 5v14M15.5 5v14"/>')}</button></div></div>
<p class="sr-only" data-flight-say role="status"></p></div></div>
<div class="flight-end" id="jedan-sistem"><div><h2>Vaša web stranica ne treba samo postojati.</h2><p class="flight-tagline">Treba da misli, povezuje i radi.</p><p>AI sistemi. Cinematografska web iskustva. Vidljivost u pretragama. Automatizacija. Sve u jednom povezanom sistemu.</p><div class="flight-actions"><button class="flight-solid" type="button" data-strategy>Gradite s Digital X ↗</button><a class="flight-ghost" href="${route('concierge')}">Istražite AI Concierge ↗</a></div></div>
<ul class="flight-triad"><li><strong>Inteligencija</strong><span>AI asistenti i znanje</span></li><li><strong>Digitalno iskustvo</strong><span>Web, cinematic, SEO · AEO · GEO</span></li><li><strong>Automatizacija</strong><span>Upiti, CRM, termini, analitika</span></li></ul></div></section>`;
}
/** Service details and the X Signal panel. They sit at the end of #dx-home so the panel keeps the homepage's own styles. */
export function flightDialogs(board, result) {
  const close = '<button type="button" class="flight-close" data-flight-close aria-label="Zatvori">×</button>';
  return `<dialog class="flight-sheet" id="flight-sheet" aria-labelledby="flight-sheet-title">${close}<div class="flight-sheet-body"><small data-sheet-place></small><h2 id="flight-sheet-title">Detalji usluge</h2><div data-sheet-info></div><a class="flight-solid" data-sheet-link href="${route('services')}">Pogledajte uslugu</a><button type="button" class="flight-ghost" data-strategy>Zatražite ponudu</button></div></dialog>
<dialog class="flight-sheet flight-panel" id="flight-panel" aria-label="X Signal">${close}<div class="flight-sheet-body"><div class="flight-goals" data-flight-goals><h2>Šta želite unaprijediti?</h2><div role="group" aria-label="Šta želite unaprijediti?">${goals.map(([id, label]) => `<button type="button" data-goal="${id}" aria-pressed="false"><span>${label}</span></button>`).join('')}</div></div>${board}${result}</div></dialog>`;
}
