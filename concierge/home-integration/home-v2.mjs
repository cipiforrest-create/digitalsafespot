// Homepage sections from the X Signal mockups, built only with DX_HOME=1 (integrate.mjs):
//  - X Core: the marble X on its plinth with six module stones (Blender: tools/blender/render-x-core.py). Choosing a
//    module lights its stone and draws a light path from the X's crossing; the matching note and link show below.
//  - Digital assistant (phones only): the glass orb, two starting points and "Napišite poruku".
// Visible strings are Bosnian; EN/DE come from homeV2Translations (registered in seo-copy.mjs) or, for labels the
// homepage already uses, from concierge/locales/reviewed.json.
import {readFileSync} from 'node:fs';

const T = (bs, en, de) => [bs, en, de];
export const CORE_MEDIA = '/ai-concierge-preview/media/home-core-v1';

// Same six modules and destinations as the journey's "Povezani sistemi" chapter.
export const coreModules = [
  {id: 'web', label: 'Web iskustva', href: '/usluge/cinematic-web-stranice/',
    note: 'Stranice koje vode posjetioca od prvog dojma do upita.', cta: 'Istražite web iskustva'},
  {id: 'seo', label: 'SEO · AEO · GEO', href: '/usluge/seo-aeo-geo/',
    note: 'Da vas pronađu Google i AI asistenti kad kupci pitaju.', cta: 'Istražite SEO'},
  {id: 'ai', label: 'AI sistemi', href: '/ai-concierge-preview/',
    note: 'Digitalni asistent koji odgovara na pitanja i vodi do sljedećeg koraka.', cta: 'Istražite AI sisteme'},
  {id: 'auto', label: 'Automatizacija', href: '/usluge/ai-automatizacija/',
    note: 'Poslovi koji se ponavljaju rade se sami, a tim dobija vrijeme.', cta: 'Istražite automatizaciju'},
  {id: 'lead', label: 'Prijem upita', href: '/usluge/x-lead-desk/',
    note: 'Svaki upit stiže na jedno mjesto, s kontekstom i bez čekanja.', cta: 'Istražite prijem upita'},
  {id: 'data', label: 'Analitika', href: '/usluge/x-signal/',
    note: 'Jasni brojevi o tome šta donosi upite, a šta ne.', cta: 'Istražite analitiku'},
];
export const CORE_DEFAULT = 'seo';
// The front stones stand right below the middle ones, so their labels go beside them (outer side) instead of above.
const SIDE = {ai: 'left', data: 'right'};

export const homeV2Translations = [
  T('Šest povezanih sistema. Odaberite modul.', 'Six connected systems. Choose a module.', 'Sechs verbundene Systeme. Wählen Sie ein Modul.'),
  T('Moduli X Core', 'X Core modules', 'X Core Module'),
  T('Stranice koje vode posjetioca od prvog dojma do upita.', 'Websites that guide a visitor from first impression to enquiry.', 'Websites, die Besucher vom ersten Eindruck bis zur Anfrage führen.'),
  T('Da vas pronađu Google i AI asistenti kad kupci pitaju.', 'So Google and AI assistants find you when customers ask.', 'Damit Google und KI-Assistenten Sie finden, wenn Kunden fragen.'),
  T('Digitalni asistent koji odgovara na pitanja i vodi do sljedećeg koraka.', 'A digital assistant that answers questions and leads to the next step.', 'Ein digitaler Assistent, der Fragen beantwortet und zum nächsten Schritt führt.'),
  T('Poslovi koji se ponavljaju rade se sami, a tim dobija vrijeme.', 'Repetitive work runs on its own, and your team gets time back.', 'Wiederkehrende Arbeit läuft von selbst, und Ihr Team gewinnt Zeit.'),
  T('Svaki upit stiže na jedno mjesto, s kontekstom i bez čekanja.', 'Every enquiry arrives in one place, with context and without waiting.', 'Jede Anfrage landet an einem Ort, mit Kontext und ohne Warten.'),
  T('Jasni brojevi o tome šta donosi upite, a šta ne.', 'Clear numbers on what brings enquiries and what does not.', 'Klare Zahlen dazu, was Anfragen bringt und was nicht.'),
  T('Istražite web iskustva', 'Explore web experiences', 'Web-Erlebnisse entdecken'),
  T('Istražite SEO', 'Explore SEO', 'SEO entdecken'),
  T('Istražite AI sisteme', 'Explore AI systems', 'KI-Systeme entdecken'),
  T('Istražite automatizaciju', 'Explore automation', 'Automatisierung entdecken'),
  T('Istražite prijem upita', 'Explore enquiry intake', 'Anfrageannahme entdecken'),
  T('Istražite analitiku', 'Explore analytics', 'Analyse entdecken'),
  T('Kako vam mogu pomoći?', 'How can I help you?', 'Wie kann ich Ihnen helfen?'),
  T('Trebam web stranicu', 'I need a website', 'Ich brauche eine Website'),
  T('Želim više klijenata', 'I want more clients', 'Ich möchte mehr Kunden'),
];

const pct = v => `${(v * 100).toFixed(2)}%`;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// Where the render put the X's crossing and each stone (fractions of the image), from x-core.json.
export function readCoreInfo() {
  const info = JSON.parse(readFileSync(new URL('../../ai-concierge-preview/media/home-core-v1/x-core.json', import.meta.url), 'utf8'));
  for (const m of coreModules) if (!info.stones?.[m.id]) throw new Error(`x-core.json nema kamen ${m.id}.`);
  if (!Array.isArray(info.crossing)) throw new Error('x-core.json nema tačku ukrštanja.');
  return info;
}

export function xCoreSection(info = readCoreInfo()) {
  const [w, h] = info.size;
  const srcset = name => `${CORE_MEDIA}/${name}-960.webp 960w, ${CORE_MEDIA}/${name}-1600.webp 1600w`;
  const pins = coreModules.map(m => {
    const s = info.stones[m.id], on = m.id === CORE_DEFAULT;
    return `<button type="button" class="core-pin" data-core-module="${m.id}" aria-pressed="${on}" aria-controls="core-detail-${m.id}" data-side="${SIDE[m.id] || 'up'}"`
      + ` style="--px:${pct(s.pin[0])};--py:${pct(s.pin[1])}" data-pin="${s.pin.join(',')}" data-base="${s.base.join(',')}" data-r="${s.r}">`
      + `<span>${esc(m.label)}</span><i aria-hidden="true"></i></button>`;
  }).join('');
  const details = coreModules.map(m => `<div class="core-detail" id="core-detail-${m.id}" data-core-detail="${m.id}"${m.id === CORE_DEFAULT ? '' : ' hidden'}>`
    + `<p>${esc(m.note)}</p><a class="core-cta" href="${m.href}" target="_self">${esc(m.cta)} <span aria-hidden="true">↗</span></a></div>`).join('');
  return `<section class="x-core-map" id="x-core" data-core aria-labelledby="x-core-title" data-crossing="${info.crossing.join(',')}" data-size="${w},${h}">`
    + `<div class="core-head"><h2 id="x-core-title">X Core</h2><p>Šest povezanih sistema. Odaberite modul.</p></div>`
    + `<div class="core-stage" data-core-stage><div class="core-scene">`
    + `<img class="core-base" src="${CORE_MEDIA}/x-core-1600.webp" srcset="${srcset('x-core')}" sizes="100vw" width="${w}" height="${h}" loading="lazy" decoding="async" alt="">`
    + `<img class="core-lit" src="${CORE_MEDIA}/x-core-lit-1600.webp" srcset="${srcset('x-core-lit')}" sizes="100vw" width="${w}" height="${h}" loading="lazy" decoding="async" alt="" aria-hidden="true">`
    + `<svg class="core-path" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false"><path pathLength="1" d=""/><circle class="core-end" r="7" cx="0" cy="0"/><circle class="core-spark" r="5" cx="0" cy="0"/></svg></div>`
    + `<div class="core-pins" role="group" aria-label="Moduli X Core">${pins}</div>`
    + `</div>`
    + `<div class="core-details" aria-live="polite">${details}</div>`
    + `</section>`;
}

const wave = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 10v4M6.5 7v10M10 4v16M13.5 8v8M17 6v12M20.5 10v4"/></svg>';

export function assistantSection() {
  return `<section class="assistant-intro" id="asistent" aria-labelledby="asistent-title">`
    + `<div class="assistant-copy"><h2 id="asistent-title">Digitalni asistent</h2><p id="asistent-ask">Kako vam mogu pomoći?</p></div>`
    + `<div class="assistant-orb"><img src="${CORE_MEDIA}/orb-900.webp" srcset="${CORE_MEDIA}/orb-540.webp 540w, ${CORE_MEDIA}/orb-900.webp 900w" sizes="100vw" width="900" height="1300" loading="lazy" decoding="async" alt=""></div>`
    + `<div class="assistant-options" role="group" aria-labelledby="asistent-ask">`
    + `<button type="button" data-goal="website"><span>Trebam web stranicu</span><i aria-hidden="true">→</i></button>`
    + `<button type="button" data-goal="customers"><span>Želim više klijenata</span><i aria-hidden="true">→</i></button>`
    + `</div>`
    + `<button type="button" class="assistant-write" data-text>${wave}Napišite poruku</button>`
    + `<a class="assistant-more" href="#usluge" target="_self">Istražite usluge ↓</a>`
    + `</section>`;
}
