import {
  BUSINESS_GEO,
  DIGITAL_SHIPPING_DETAILS,
  EDITORIAL_POLICY_URL,
  GBP_MAP_URL,
  LOCAL_BUSINESS_IMAGE,
  ORGANIZATION_KNOWS_ABOUT,
  ROBOTS_INDEX_CONTENT,
  SAME_AS,
  SERVICE_COUNTRIES,
  SPEAKABLE_SPEC,
  merchantReturnPolicy,
} from './entity-profile.mjs';

const SITE_ORIGIN = 'https://digital-x-marketing.com';
const LOGO_URL = `${SITE_ORIGIN}/assets/icon-512.png`;
const UPDATED_DATE = '2026-11-27';

const config = (value) => Object.freeze(value);

export const SERVICE_ROUTES = new Map([
  ['/usluge/ai-automatizacija/', config({
    sourcePath: '/landing-ai.html',
    title: 'AI automatizacija poslovanja Sarajevo i BiH — od 349 KM | Digital X',
    description: 'AI automatizacija poslovanja u Sarajevu i BiH od 349 KM (≈ €178): chatbotovi, booking, podsjetnici i CRM tokovi. Zakažite besplatne konsultacije.',
    h1Html: 'AI automatizacija poslovanja za firme u <span class="grad-text">Sarajevu i BiH.</span>',
    answer: 'AI automatizacija poslovanja u Digital X počinje od 349 KM (≈ €178) jednokratno za Automation Starter workflow. Povezujemo upite sa weba, društvenih mreža, emaila i CRM-a kako bi firma brže odgovarala klijentima, smanjila ručni unos i zadržala ljudsku kontrolu nad važnim odlukama.',
    serviceType: 'AI automation and chatbot',
    offer: { price: 349, description: 'Početna jednokratna cijena Automation Starter workflowa; opseg i integracije dogovaraju se zasebno.' },
    image: '/media/live/service-automation.webp',
    defaultAlt: 'AI automatizacija za firme — Digital X',
    faqs: [
      ['Šta Digital X može automatizovati?', 'Upite, odgovore kupcima, booking, podsjetnike, CRM unos, recenzije, email sekvence i izvještavanje. Opseg se bira prema procesu koji trenutno troši najviše vremena.'],
      ['Da li AI asistent radi 24/7?', 'Da. Asistent može odgovarati na odobrena pitanja u bilo koje vrijeme, prikupljati kontakt i predati razgovor čovjeku kada korisnik to traži ili odgovor nije siguran.'],
      ['Može li se povezati sa postojećim alatima?', 'Da, kada alat ima odgovarajući API ili integraciju. Prije izvedbe se definišu izvori podataka, dozvoljene radnje i gdje se čuva evidencija.'],
      ['Kako počinje projekat automatizacije?', 'Počinje mapiranjem jednog konkretnog procesa i mjerljivog cilja. Nakon toga se pravi demo ili prva faza prije širenja na dodatne tokove.'],
      ['Koliko košta uvođenje AI automatizacije?', 'Automation Starter za jedan jasno definisan poslovni tok kreće od 349 KM (≈ €178) jednokratno, dok AI prodajni asistent kreće od 490 KM (≈ €251). Konačna cijena potvrđuje se pisanom ponudom prije rada.'],
      ['Kako sprečavate netačne AI odgovore?', 'Asistent radi nad odobrenim internim dokumentima i pravilima firme, a osjetljive akcije poput ponuda, otkazivanja ili refundacija ostaju pod ljudskom potvrdom.'],
    ],
  })],
  ['/usluge/seo-aeo-geo/', config({
    sourcePath: '/landing-seo.html',
    title: 'SEO, AEO i GEO optimizacija Sarajevo i BiH — od 249 KM | Digital X',
    description: 'SEO, AEO i GEO optimizacija za firme u BiH i regionu od 249 KM/mj (≈ €127): tehnički SEO, lokalni Google Maps, schema i AI vidljivost. Zatražite analizu.',
    h1Html: 'SEO, AEO i GEO optimizacija za <span class="grad-text">Google i AI pretragu.</span>',
    answer: 'SEO, AEO i GEO optimizacija u Digital X počinje od 249 KM mjesečno (≈ €127) i spaja tehnički SEO, lokalni Google Business Profile, strukturirane JSON-LD podatke i sadržaj oblikovan kroz direktne odgovore za Google Search, AI Overviews, ChatGPT i Perplexity.',
    serviceType: 'SEO, local SEO, GEO and AEO optimization',
    offer: { price: 249, perMonth: true, description: 'Početna mjesečna cijena SEO, AEO i GEO usluge; konačan obim potvrđuje se ponudom.' },
    image: '/media/live/service-seo.webp',
    defaultAlt: 'SEO, GEO i AEO optimizacija — Digital X',
    faqs: [
      ['Šta uključuje SEO, GEO i AEO optimizacija?', 'Tehnički SEO, sadržaj i interno linkanje, strukturirane podatke, lokalne Google signale i sadržaj oblikovan tako da ga klasični i AI sistemi mogu lakše razumjeti.'],
      ['Da li AEO zamjenjuje klasični SEO?', 'Ne. AEO se gradi na kvalitetnom SEO temelju. Jasna struktura, autoritet, odgovori i schema pomažu i klasičnoj pretrazi i AI sistemima.'],
      ['Da li radite Google Maps i lokalnu vidljivost?', 'Da. Lokalna optimizacija uključuje Google Business Profile kada je firma podobna, konzistentne poslovne podatke, kategorije, usluge, recenzije i lokalne landing signale.'],
      ['Kako mjerite rezultat?', 'Search Console, GA4 i poslovne konverzije koristimo zajedno: pratimo upite, landing stranice, pozicije, organski promet i stvarne lead događaje.'],
      ['Kada se vide prvi pomaci u SEO i AI pretrazi?', 'Tehničke popravke, indeksacija i strukturirani podaci djeluju u prvih nekoliko sedmica nakon objave, dok konkurentni organski upiti obično traže 3 do 6 mjeseci kontinuiranog rada.'],
      ['Možete li garantovati prvo mjesto na Googleu ili u ChatGPT-u?', 'Ne — niko ozbiljan ne može garantovati poziciju na algoritmima trećih strana. Garantujemo čist tehnički temelj, provjerljivu strukturu i transparentno mjerenje upita.'],
    ],
  })],
  ['/usluge/izrada-web-stranica/', config({
    sourcePath: '/landing-web.html',
    // EN/DE translations of this service still live at their legacy URLs.
    alternates: { en: '/en/landing-web.html', de: '/de/landing-web.html' },
    title: 'Izrada web stranica u BiH od 449 KM | Paketi | Digital X',
    description: 'Izrada web stranica za firme u BiH. Uporedite prezentacijsku stranicu za 449 KM i cinematic web s AI asistentom za 499 KM. Pogledajte rokove i zatražite ponudu.',
    h1Html: 'Izrada web stranica <span class="grad-text">za firme u BiH.</span>',
    answer: 'Profesionalna izrada web stranica za vaš biznis (Banja Luka, Mostar, Tuzla i cijela BiH) u Digital X počinje od 449 KM (≈ €230) za prezentacijsku stranicu, jednostranični landing za kampanje od 199 KM (≈ €102), a e-commerce web shop od 2.490 KM (≈ €1.273). Tipičan rok isporuke je 7–14 radnih dana uz uključen mobilni prikaz, tehnički SEO, JSON-LD strukturu i mjerenje upita.',
    serviceType: 'Web design and web development',
    offer: { price: 449, description: 'Početna jednokratna cijena prezentacijske stranice; rok i opseg potvrđuju se u ponudi.' },
    image: '/media/live/service-web.webp',
    defaultAlt: 'Izrada web stranica Sarajevo — Digital X',
    faqs: [
      ['Koliko traje izrada web stranice?', 'Tipična prezentacijska stranica može biti spremna za 7–14 radnih dana nakon što su sadržaj i materijali dostupni. Složeniji projekti se dijele u faze.'],
      ['Da li je SEO uključen u izradu?', 'Tehnička SEO osnova, semantična struktura, metadata, sitemap, schema i mjerenje su dio ispravne izrade. Kontinuirani SEO sadržaj i rast ugovaraju se prema cilju.'],
      ['Da li stranica radi dobro na mobitelu?', 'Da. Dizajn i interakcije se provjeravaju za mobilne uređaje, uz kontrolu slike, fontova, animacija i učitavanja kako bi iskustvo ostalo brzo.'],
      ['Možete li povezati forme, CRM i analitiku?', 'Da. Forme se mogu povezati sa emailom, CRM-om i automatizacijama, a GA4/GTM se postavljaju da mjere stvarne lead događaje umjesto samo posjeta.'],
      ['Koliko košta izrada web stranice u BiH i šta ulazi u cijenu?', 'Landing stranica za jednu ponudu kreće od 199 KM (≈ €102), poslovna prezentacijska web stranica od 449 KM (≈ €230), Smart Website Launch paket od 499 KM (≈ €255), a online trgovina od 2.490 KM (≈ €1.273). Tačan obim i faze potvrđuju se pisanom ponudom prije početka rada.'],
      ['Ostaje li web stranica i domena u našem vlasništvu?', 'Da. Nakon završetka i uplate dogovorenog obima, klijent ima puni pristup domeni, sadržaju i zakupljenim računima, uz mogućnost mjesečnog održavanja od 100 KM ili samostalnog upravljanja.'],
    ],
  })],
  ['/usluge/google-business-profile/', config({
    sourcePath: '/google-business-profile.html',
    title: 'Google Business Profile optimizacija Sarajevo i BiH | Digital X',
    description: 'Google Business Profile optimizacija u Sarajevu i BiH (u sklopu lokalnog SEO paketa od 249 KM/mj): kategorije, Google Maps vidljivost, recenzije i pozivi.',
    h1Html: 'Google Business Profile optimizacija za <span class="grad-text">više poziva, ruta i upita.</span>',
    answer: 'Google Business Profile optimizacija usklađuje kategorije, usluge, radno vrijeme, fotografije, recenzije i lokalni web landing kako bi firme u Sarajevu, BiH i regionu dobile više direktnih poziva, uputa za dolazak i kvalifikovanih upita sa Google Mapa i lokalne pretrage.',
    serviceType: 'Google Business Profile optimization and local SEO',
    offer: { price: 249, perMonth: true, description: 'Dostupno kroz lokalni SEO / GEO / AEO paket od 249 KM mjesečno ili zasebno dogovorenu postavku profila.' },
    image: '/media/live/service-seo.webp',
    defaultAlt: 'Google Business Profile optimizacija — Digital X',
    faqs: [
      ['Kome je Google Business Profile namijenjen?', 'Firmama koje ispunjavaju Googleova pravila za lokaciju ili service-area poslovanje. Čisto online biznis bez kontakta s klijentima uživo obično nije podoban.'],
      ['Šta optimizujete na profilu?', 'Primarnu i dodatne kategorije, usluge, opis, radno vrijeme, fotografije, linkove, objave, pitanja i odgovore te konzistentnost podataka sa web stranicom.'],
      ['Da li možete garantovati prvo mjesto na Google Mapsu?', 'Ne. Lokalni rezultati zavise od relevantnosti, udaljenosti i autoriteta. Cilj je ukloniti tehničke i sadržajne slabosti i povećati kvalitet signala koje možemo kontrolisati.'],
      ['Kako pratite rezultate Google Business profila?', 'Pratimo klikove prema webu, pozive i druge dostupne interakcije, lokalne upite u Search Consoleu i lead događaje u GA4/GTM-u.'],
      ['Šta ako imamo više poslovnica ili radimo u više gradova?', 'Svaka stvarna fizička poslovnica sa osobljem dobija zaseban verifikovan profil i povezanu lokalnu podstranicu na webu, dok service-area firme definišu područje pružanja usluge u skladu s Google pravilima.'],
      ['Pomažete li oko verifikacije i odgovaranja na recenzije?', 'Da. Pripremamo profil i web signale prije verifikacije kako bi proces prošao bez blokada, te uvodimo strukturiran proces prikupljanja i profesionalnog odgovaranja na Google recenzije.'],
    ],
  })],
]);

const LEGACY_TO_CLEAN = new Map(
  [...SERVICE_ROUTES.entries()].map(([cleanPath, route]) => [route.sourcePath, cleanPath]),
);

const cleanPath = (pathname = '/') => {
  const base = String(pathname || '/').split('?')[0].split('#')[0];
  if (base === '/') return '/';
  return base.endsWith('/') ? base : `${base}/`;
};

export function sourcePathForService(pathname) {
  return SERVICE_ROUTES.get(cleanPath(pathname))?.sourcePath || null;
}

export function cleanPathForLegacy(pathname) {
  return LEGACY_TO_CLEAN.get(String(pathname || '').split('?')[0].split('#')[0]) || null;
}

export function isServicePath(pathname) {
  return SERVICE_ROUTES.has(cleanPath(pathname));
}

export function allServicePaths() {
  return [...SERVICE_ROUTES.keys()];
}

function absolute(value) {
  return new URL(value, `${SITE_ORIGIN}/`).href;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function json(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c');
}

function insertBeforeHeadClose(html, markup) {
  return /<\/head>/i.test(html) ? html.replace(/<\/head>/i, `${markup}\n</head>`) : `${markup}\n${html}`;
}

function insertBeforeMainClose(html, markup) {
  if (/<\/main>/i.test(html)) return html.replace(/<\/main>/i, `${markup}\n</main>`);
  if (/<\/body>/i.test(html)) return html.replace(/<\/body>/i, `${markup}\n</body>`);
  return `${html}\n${markup}`;
}

function stripSeoHead(html) {
  return String(html)
    .replace(/\s*<title>[\s\S]*?<\/title>/i, '')
    .replace(/\s*<meta\b(?=[^>]*\bname=["']description["'])[^>]*>/gi, '')
    .replace(/\s*<meta\b(?=[^>]*\bname=["']robots["'])[^>]*>/gi, '')
    .replace(/\s*<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/gi, '')
    .replace(/\s*<meta\b(?=[^>]*\bproperty=["']og:(?:type|url|title|description|image)["'])[^>]*>/gi, '')
    .replace(/\s*<meta\b(?=[^>]*\bname=["']twitter:(?:card|title|description|image)["'])[^>]*>/gi, '')
    .replace(/\s*<script\b(?=[^>]*\btype=["']application\/ld\+json["'])[^>]*>[\s\S]*?<\/script>/gi, '');
}

function alternateMarkup(pathname, route) {
  if (!route.alternates) return [];
  const bs = absolute(pathname);
  return [
    `<link rel="alternate" hreflang="bs" href="${bs}">`,
    ...Object.entries(route.alternates).map(([lang, href]) => `<link rel="alternate" hreflang="${lang}" href="${absolute(href)}">`),
    `<link rel="alternate" hreflang="x-default" href="${bs}">`,
  ];
}

function metadataMarkup(pathname, route) {
  const canonical = absolute(pathname);
  const image = absolute(route.image);
  return [
    `<title>${escapeHtml(route.title)}</title>`,
    `<meta name="description" content="${escapeHtml(route.description)}">`,
    `<meta name="robots" content="${ROBOTS_INDEX_CONTENT}">`,
    `<link rel="canonical" href="${canonical}">`,
    ...alternateMarkup(pathname, route),
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${escapeHtml(route.title)}">`,
    `<meta property="og:description" content="${escapeHtml(route.description)}">`,
    `<meta property="og:url" content="${canonical}">`,
    `<meta property="og:image" content="${image}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escapeHtml(route.title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(route.description)}">`,
    `<meta name="twitter:image" content="${image}">`,
  ].join('\n');
}

function decodeHtmlText(value) {
  return String(value)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractVisibleFaqs(html) {
  const section = String(html).match(/<section\b(?=[^>]*\bid=["']faq["'])[^>]*>([\s\S]*?)<\/section>/i)?.[1];
  if (!section) return [];
  const entries = [];
  const pair = /<h3\b[^>]*>([\s\S]*?)<\/h3>\s*<p\b[^>]*>([\s\S]*?)<\/p>/gi;
  let match;
  while ((match = pair.exec(section))) {
    const name = decodeHtmlText(match[1]);
    const text = decodeHtmlText(match[2]);
    if (name && text) entries.push([name, text]);
  }
  return entries;
}

function mergeAndInjectFaqs(html, routeFaqs = []) {
  const visible = extractVisibleFaqs(html);
  if (!visible.length) return { html, faqs: routeFaqs };
  const seen = new Set(visible.map(([q]) => q.toLowerCase()));
  const extra = routeFaqs.filter(([q]) => !seen.has(q.toLowerCase()));
  if (!extra.length) return { html, faqs: visible };
  const extraCards = extra
    .map(([q, a]) => `<div class="card reveal"><h3>${escapeHtml(q)}</h3><p>${escapeHtml(a)}</p></div>`)
    .join('');
  let patched = false;
  const updatedHtml = String(html).replace(
    /(<section\b(?=[^>]*\bid=["']faq["'])[^>]*>[\s\S]*?<div\b[^>]*\bclass=["'][^"']*\bgrid\b[^"']*["'][^>]*>[\s\S]*?)(<\/div>\s*<\/div>\s*<\/section>)/i,
    (_m, before, close) => {
      patched = true;
      return `${before}${extraCards}${close}`;
    },
  );
  return { html: updatedHtml, faqs: patched ? [...visible, ...extra] : visible };
}

function injectAnswerAndFreshness(html, route, pathname) {
  if (!route.answer || /\bdx-service-answer\b/i.test(html)) return html;
  const webComparison = pathname === '/usluge/izrada-web-stranica/'
    ? `<div style="overflow-x:auto;margin-top:20px"><table style="width:100%;border-collapse:collapse;font-size:.92rem">caption_placeholder<thead><tr style="border-bottom:1px solid rgba(255,255,255,.16)"><th style="text-align:left;padding:10px">Tip stranice</th><th style="text-align:left;padding:10px">Početna cijena</th><th style="text-align:left;padding:10px">Tipičan rok</th><th style="text-align:left;padding:10px">Najbolje za</th></tr></thead><tbody><tr style="border-bottom:1px solid rgba(255,255,255,.08)"><td style="padding:10px"><strong>Landing stranica</strong></td><td style="padding:10px">od 199 KM (≈ €102)</td><td style="padding:10px">3–7 radnih dana</td><td style="padding:10px">Jedna ponuda i plaćene Google / Meta kampanje</td></tr><tr style="border-bottom:1px solid rgba(255,255,255,.08)"><td style="padding:10px"><a href="/shop/product/web-presence/">Premium Web Presence</a></td><td style="padding:10px">od 449 KM (≈ €230)</td><td style="padding:10px">7–14 radnih dana</td><td style="padding:10px">Uslužne firme, klinike, advokati i B2B timovi</td></tr><tr style="border-bottom:1px solid rgba(255,255,255,.08)"><td style="padding:10px"><a href="/shop/product/smart-website-launch/">Smart Website Launch</a></td><td style="padding:10px">od 499 KM (≈ €255)</td><td style="padding:10px">7–14 radnih dana</td><td style="padding:10px">Cinematic web i AI asistent za upite prva tri mjeseca</td></tr><tr><td style="padding:10px"><a href="/shop/product/ecommerce-launch/">E-commerce Launch</a></td><td style="padding:10px">od 2.490 KM (≈ €1.273)</td><td style="padding:10px">2–4 sedmice</td><td style="padding:10px">Online prodaja, katalog, dostava i naplata</td></tr></tbody></table></div>`.replace('caption_placeholder', '<caption style="text-align:left;font-weight:600;margin-bottom:8px">Poređenje paketa izrade web stranica (BiH i region)</caption>')
    : '';
  const block = `<div class="dx-service-answer card" style="margin-top:22px;padding:18px 20px"><p style="margin:0 0 6px;font-size:.75rem;letter-spacing:.1em;text-transform:uppercase;opacity:.75">Kratak odgovor · Zadnje ažurirano: <time datetime="${UPDATED_DATE}">27. 11. 2026.</time> · <a href="/tim/">Digital X tim</a></p><p style="margin:0;line-height:1.65">${escapeHtml(route.answer)}</p>${webComparison}${webComparison ? '<p><a href="/cjenovnik/#web-paketi">Uporedite pakete od 449 i 499 KM i uslove nastavka AI asistenta</a></p>' : ''}</div>`;
  return String(html).replace(/(<h1\b[^>]*>[\s\S]*?<\/h1>(?:\s*<p\b[^>]*class=["'][^"']*sec-sub[^"']*["'][^>]*>[\s\S]*?<\/p>)?)/i, `$1\n${block}`);
}

function normalizeRelativeAssetUrls(html) {
  return String(html)
    .replace(/\bsrc=(["'])(?!\/|https?:|data:|blob:)((?:js|css|assets|media|fonts)\/[^"']+)\1/gi, (_m, quote, path) => `src=${quote}/${path}${quote}`)
    .replace(/\bhref=(["'])(?!\/|https?:|mailto:|tel:|#)((?:css|assets|media|fonts)\/[^"']+)\1/gi, (_m, quote, path) => `href=${quote}/${path}${quote}`);
}

function schemaMarkup(pathname, route, faqs = route.faqs) {
  const canonical = absolute(pathname);
  const image = absolute(route.image);
  const organizationId = `${SITE_ORIGIN}/#organization`;
  const localBusinessId = `${SITE_ORIGIN}/#local-business`;
  const websiteId = `${SITE_ORIGIN}/#website`;
  const serviceId = `${canonical}#service`;
  const returnPolicy = merchantReturnPolicy('bs');
  const serviceTitle = route.title.replace(/\s*(?:—|\|).*$/, '').trim();
  const graph = [
    {
      '@type': 'Organization',
      '@id': organizationId,
      name: 'Digital X',
      legalName: 'Digital X Marketing',
      alternateName: ['Digital X Sarajevo', 'Digital X Marketing'],
      url: `${SITE_ORIGIN}/`,
      email: 'marketing@digital-x-marketing.com',
      telephone: '+387644383566',
      logo: { '@type': 'ImageObject', url: LOGO_URL },
      image: LOCAL_BUSINESS_IMAGE,
      founder: { '@type': 'Organization', '@id': organizationId, name: 'Digital X' },
      publishingPrinciples: EDITORIAL_POLICY_URL,
      hasMerchantReturnPolicy: returnPolicy,
      address: { '@type': 'PostalAddress', streetAddress: 'Patriotske lige bb', addressLocality: 'Sarajevo', postalCode: '71000', addressCountry: 'BA' },
      areaServed: [...SERVICE_COUNTRIES],
      knowsLanguage: ['bs', 'hr', 'sr', 'en', 'de'],
      knowsAbout: [...ORGANIZATION_KNOWS_ABOUT],
      sameAs: [...SAME_AS],
    },
    {
      '@type': 'LocalBusiness',
      '@id': localBusinessId,
      name: 'Digital X Sarajevo',
      url: `${SITE_ORIGIN}/`,
      image: LOCAL_BUSINESS_IMAGE,
      email: 'marketing@digital-x-marketing.com',
      telephone: '+387644383566',
      priceRange: '199 KM - 3490 KM',
      hasMap: GBP_MAP_URL,
      parentOrganization: { '@id': organizationId },
      logo: { '@type': 'ImageObject', '@id': `${organizationId}-logo`, url: LOGO_URL },
      address: { '@type': 'PostalAddress', streetAddress: 'Patriotske lige bb', addressLocality: 'Sarajevo', postalCode: '71000', addressCountry: 'BA' },
      geo: BUSINESS_GEO,
      openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '17:00' }],
      areaServed: [...SERVICE_COUNTRIES],
    },
    {
      '@type': 'WebSite',
      '@id': websiteId,
      name: 'Digital X',
      url: `${SITE_ORIGIN}/`,
      publisher: { '@id': organizationId },
      inLanguage: 'bs',
    },
    {
      '@type': 'WebPage',
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: route.title,
      description: route.description,
      isPartOf: { '@id': websiteId },
      about: { '@id': serviceId },
      primaryImageOfPage: { '@type': 'ImageObject', url: image },
      speakable: SPEAKABLE_SPEC,
      dateModified: UPDATED_DATE,
      inLanguage: 'bs',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonical}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Digital X', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Usluge', item: `${SITE_ORIGIN}/usluge/` },
        { '@type': 'ListItem', position: 3, name: serviceTitle, item: canonical },
      ],
    },
    {
      '@type': 'Service',
      '@id': serviceId,
      name: serviceTitle,
      serviceType: route.serviceType,
      description: route.description,
      url: canonical,
      image,
      provider: { '@id': organizationId },
      ...(route.offer ? {
        offers: {
          '@type': 'Offer',
          url: canonical,
          priceCurrency: 'BAM',
          price: route.offer.price,
          availability: 'https://schema.org/InStock',
          shippingDetails: DIGITAL_SHIPPING_DETAILS,
          hasMerchantReturnPolicy: returnPolicy,
          description: route.offer.description,
          ...(route.offer.perMonth ? {
            priceSpecification: {
              '@type': 'UnitPriceSpecification',
              price: route.offer.price,
              priceCurrency: 'BAM',
              unitCode: 'MON',
            },
          } : {}),
        },
      } : {}),
      areaServed: [...SERVICE_COUNTRIES],
      mainEntityOfPage: { '@id': `${canonical}#webpage` },
    },
    {
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      url: canonical,
      inLanguage: 'bs',
      mainEntity: faqs.map(([name, text]) => ({
        '@type': 'Question',
        name,
        acceptedAnswer: { '@type': 'Answer', text },
      })),
    },
  ];
  return `<script id="dx-service-schema" type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': graph })}</script>`;
}

function replaceFirstH1(html, route) {
  const replacement = `<h1>${route.h1Html}</h1>`;
  if (/<h1\b[^>]*>[\s\S]*?<\/h1>/i.test(html)) {
    return html.replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/i, replacement);
  }
  return html.replace(/<main\b[^>]*>/i, (tag) => `${tag}\n${replacement}`);
}

function addMissingImageAlts(html, route) {
  return String(html).replace(/<img\b[^>]*>/gi, (tag) => {
    if (/\balt\s*=/i.test(tag)) return tag;
    return tag.replace(/\s*\/?>$/, (ending) => ` alt="${escapeHtml(route.defaultAlt)}"${ending}`);
  });
}

function setDataAttribute(tag, name, value) {
  if (new RegExp(`\\b${name}\\s*=`, 'i').test(tag)) return tag;
  return tag.replace(/>$/, ` ${name}="${value}">`);
}

function decorateTracking(html) {
  let result = String(html);
  result = result.replace(/<a\b[^>]*\bhref=["']https:\/\/audit\.digital-x-marketing\.com\/?[^"']*["'][^>]*>/gi, (tag) => setDataAttribute(tag, 'data-track-cta', 'audit'));
  result = result.replace(/<a\b[^>]*\bhref=["']mailto:[^"']+["'][^>]*>/gi, (tag) => setDataAttribute(tag, 'data-track-contact', 'email'));
  result = result.replace(/<a\b[^>]*\bhref=["']tel:[^"']+["'][^>]*>/gi, (tag) => setDataAttribute(tag, 'data-track-contact', 'phone'));
  result = result.replace(/<a\b[^>]*\bhref=["']https?:\/\/(?:wa\.me|api\.whatsapp\.com)[^"']*["'][^>]*>/gi, (tag) => setDataAttribute(tag, 'data-track-contact', 'whatsapp'));
  result = result.replace(/<form\b(?=[^>]*\bclass=["'][^"']*\blead-form\b[^"']*["'])[^>]*>/gi, (tag) => setDataAttribute(tag, 'data-track-form', 'lead'));
  result = result.replace(/<button\b(?=[^>]*\btype=["']submit["'])[^>]*>/gi, (tag) => setDataAttribute(tag, 'data-track-cta', 'lead-submit'));
  return result;
}

export function replaceLegacyServiceLinks(source) {
  let html = String(source);
  for (const [legacy, clean] of LEGACY_TO_CLEAN.entries()) {
    const legacyEscaped = legacy.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    html = html
      .replace(new RegExp(`(["'])${legacyEscaped}(["'#?])`, 'g'), `$1${clean}$2`)
      .replaceAll(`${SITE_ORIGIN}${legacy}`, `${SITE_ORIGIN}${clean}`);
  }
  return html;
}

function relatedServicesMarkup(pathname) {
  const extraLinks = pathname === '/usluge/izrada-web-stranica/'
    ? [
      ['/znanje/izrada-web-stranica-vodic/', 'Kako pripremiti projekat web stranice', 'Vodič kroz ciljeve, sadržaj i funkcije koje treba dogovoriti prije izrade.'],
      ['/usluge/izrada-web-stranica/sarajevo/', 'Izrada web stranica Sarajevo — lokalni tim i cijene', 'Prezentacijske stranice od 449 KM, landing od 199 KM i e-commerce od 2.490 KM u Sarajevu.'],
      ['/usluge/cinematic-web-stranice/', 'Cinematic web stranice — od 499 KM', 'Interaktivni scroll storytelling i 3D vizuelno iskustvo bez gubitka brzine.'],
    ]
    : [];
  const items = [
    ...extraLinks.map(([path, title, desc]) => `<a class="card" href="${path}"><h3>${escapeHtml(title)}</h3><p>${escapeHtml(desc)}</p></a>`),
    ...[...SERVICE_ROUTES.entries()]
      .filter(([path]) => path !== pathname)
      .map(([path, route]) => `<a class="card" href="${path}"><h3>${escapeHtml(route.title.replace(/\s*\|.*$/, ''))}</h3><p>${escapeHtml(route.description)}</p></a>`),
  ].join('\n');
  return `<section class="dx-related-services" aria-labelledby="dx-related-services-title"><div class="container center"><h2 class="sec-title" id="dx-related-services-title">Povezane usluge Digital X</h2><div class="grid g2" style="text-align:left;margin-top:30px">${items}</div><p style="margin-top:28px"><a href="/cjenovnik/">Kompletan cjenovnik usluga →</a> · <a href="/blog/">Praktični vodiči i odgovori →</a></p></div></section>`;
}

export function injectTrackingFallback(source) {
  const html = String(source);
  if (/\/js\/tracking-fallback\.js/i.test(html)) return html;
  const script = '<script type="module" src="/js/tracking-fallback.js"></script>';
  if (/<\/body>/i.test(html)) return html.replace(/<\/body>/i, `${script}\n</body>`);
  return `${html}\n${script}`;
}

export function enhanceServiceHtml(source, pathname) {
  const normalized = cleanPath(pathname);
  const route = SERVICE_ROUTES.get(normalized);
  if (!route || typeof source !== 'string') return source;
  let html = stripSeoHead(source);
  html = normalizeRelativeAssetUrls(html);
  html = replaceFirstH1(html, route);
  html = injectAnswerAndFreshness(html, route, normalized);
  const { html: htmlWithFaqs, faqs } = mergeAndInjectFaqs(html, route.faqs);
  html = htmlWithFaqs;
  html = insertBeforeHeadClose(html, `${metadataMarkup(normalized, route)}\n${schemaMarkup(normalized, route, faqs)}`);
  html = addMissingImageAlts(html, route);
  html = replaceLegacyServiceLinks(html);
  html = decorateTracking(html);
  if (!/\bdx-related-services\b/i.test(html)) html = insertBeforeMainClose(html, relatedServicesMarkup(normalized));
  html = injectTrackingFallback(html);
  return html;
}
