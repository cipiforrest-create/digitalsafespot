// Enriched Google Merchant Center & Shop Product Metadata Registry.
// Pure ES module (Edge + Node compatible) used by:
// - concierge/gmc-feeds.mjs (/feeds/gmc-{en,de,ba}.xml)
// - lib/second-layer.mjs (enriched Product JSON-LD + on-page specs & direct checkout CTA)
// - concierge/checkout-pages.mjs (/checkout/, /en/checkout/, /de/checkout/)
// Prices match experience-data.ts using Bosnia & Herzegovina's statutory currency board peg (1 EUR = 1.95583 BAM).

export const KM_PER_EUR = 1.95583;
export const SITE_ORIGIN = 'https://digital-x-marketing.com';

export function minorToBamMajor(priceMinor) {
  if (priceMinor == null) return null;
  return Number((priceMinor / 100).toFixed(2));
}

export function minorToEurMajor(priceMinor) {
  if (priceMinor == null) return null;
  return Math.round((priceMinor / 100) / KM_PER_EUR);
}

export function formatFeedPrice(amount, currency) {
  return `${Number(amount).toFixed(2)} ${currency}`;
}

export function formatDisplayBam(priceMinor) {
  if (priceMinor == null) return null;
  const whole = (priceMinor / 100).toFixed(2).replace('.', ',');
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' KM';
}

export function formatDisplayEur(priceMinor, locale = 'en') {
  const eur = minorToEurMajor(priceMinor);
  if (eur == null) return null;
  if (locale === 'de') {
    return eur.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  }
  return '€' + eur.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const LANGS_VALUE = {
  bs: 'Bosanski, hrvatski, srpski, engleski i njemački',
  en: 'Bosnian, Croatian, Serbian, English and German',
  de: 'Deutsch, Englisch, Bosnisch, Kroatisch und Serbisch',
};

const DELIVERY_FORMAT = {
  bs: 'Elektronska digitalna isporuka i predaja pristupa (0,00 KM)',
  en: 'Electronic digital delivery and full account handover (€0.00)',
  de: 'Elektronische digitale Bereitstellung und vollständige Übergabe (0,00 €)',
};

const OWNERSHIP_VALUE = {
  bs: 'Klijent zadržava 100% vlasništva nad domenom, kodom i nalozima',
  en: 'Client retains 100% ownership of domain, source files and accounts',
  de: 'Kunde behält 100 % Eigentum an Domain, Daten und Konten',
};

export const CATEGORY_LABELS = Object.freeze({
  web: { bs: 'Web & E-commerce', en: 'Web & E-commerce', de: 'Web & E-Commerce' },
  ai: { bs: 'AI sistemi', en: 'AI Systems', de: 'KI-Systeme' },
  automation: { bs: 'Automatizacija', en: 'Automation', de: 'Automatisierung' },
  growth: { bs: 'Vidljivost & rast', en: 'Visibility & Growth', de: 'Sichtbarkeit & Wachstum' },
  content: { bs: 'Sadržaj & brend', en: 'Content & Brand', de: 'Content & Marke' },
});

export const GMC_PRODUCTS = Object.freeze({
  'smart-website-launch': {
    slug: 'smart-website-launch',
    gmcId: 'DX-WEB-SMART',
    mpn: 'DX-WEB-SMART',
    category: 'web',
    priceMinor: 49900,
    monthly: false,
    googleProductCategory: '318',
    isBundle: true,
    billingCode: 'one_time',
    tier: 'core',
    images: [
      '/media/review-2026/product-smart-website-launch.webp',
      '/media/review-2026/blog-branding.webp',
      '/media/review-2026/blog-ai-chatbot.webp',
    ],
    name: {
      bs: 'Smart Website Launch',
      en: 'Smart Website Launch',
      de: 'Smart Website Launch',
    },
    turnaround: { bs: '7–14 radnih dana nakon prijema materijala', en: '7–14 business days after content handover', de: '7–14 Werktage nach Inhaltseingang' },
    billingLabel: { bs: 'Jednokratni paket (fiksna cijena)', en: 'One-time turnkey package (fixed price)', de: 'Einmaliges Komplettpaket (Festpreis)' },
    productType: {
      bs: 'Softver i digitalni paketi > Web i E-commerce > Cinematic web stranica + AI asistent',
      en: 'Software & Digital Packages > Web & E-commerce > Cinematic Website + AI Assistant',
      de: 'Software & Digitale Pakete > Web & E-Commerce > Cinematic Website + KI-Assistent',
    },
    gmcTitle: {
      bs: 'Digital X Smart Website Launch — Cinematic web do 5 stranica + AI asistent (3 mj.)',
      en: 'Digital X Smart Website Launch — Up to 5-Page Cinematic Website + AI Lead Assistant',
      de: 'Digital X Smart Website Launch — Cinematic Website bis 5 Seiten + KI-Lead-Assistent',
    },
    gmcDescription: {
      bs: 'Digitalni paket po principu ključ u ruke: izrada brze, mobilno prilagođene cinematic web stranice do pet stranica uz uključen AI Lead Assistant tokom prva tri mjeseca. Uključuje strukturu ponude, čist indeksabilan HTML, tehnički SEO, Schema.org strukturirane podatke, kontakt forme i predaju vlasništva. Planirana isporuka iznosi 7 do 14 radnih dana nakon prijema odobrenog sadržaja.',
      en: 'Turnkey digital website and AI lead intake package by Digital X: custom cinematic website of up to five responsive pages paired with an AI Lead Assistant included for the first three months. Includes conversion-focused page architecture, clean indexable HTML, technical SEO setup, Schema.org structured data, enquiry forms and full domain/code ownership handover within 7 to 14 business days after content receipt.',
      de: 'Schlüsselfertiges Website- und KI-Paket von Digital X: individuelle Cinematic Website mit bis zu fünf responsiven Seiten inklusive KI-Lead-Assistent für die ersten drei Monate. Enthält klare Seitenarchitektur, sauberes indexierbares HTML, technisches Basis-SEO, Schema.org-Daten, Kontaktformulare und vollständige Eigentumsübergabe innerhalb von 7 bis 14 Werktagen nach Inhaltseingang.',
    },
    highlights: {
      bs: [
        'Cinematic web stranica do 5 responzivnih stranica spremna za mobilne i desktop uređaje',
        'Uključen AI Lead Assistant za 24/7 prijem i kvalifikaciju upita prva 3 mjeseca',
        'Čist indeksabilan HTML, osnovni tehnički SEO, Schema.org i kontakt forme',
        'Plan isporuke 7–14 radnih dana nakon prijema sadržaja i materijala',
        'Trajno vlasništvo klijenta nad domenom, kodom i objavljenom stranicom',
      ],
      en: [
        'Custom responsive cinematic website of up to 5 pages for mobile and desktop',
        'Includes AI Lead Assistant for 24/7 visitor Q&A and lead qualification for 3 months',
        'Clean indexable HTML, foundational technical SEO, Schema.org markup and lead forms',
        'Planned 7–14 business day turnaround after receiving approved client materials',
        'Full client ownership of domain, published website files and analytics accounts',
      ],
      de: [
        'Responsive Cinematic Website mit bis zu 5 Seiten für Smartphone und Desktop',
        'Inklusive KI-Lead-Assistent für 24/7-Anfragenannahme in den ersten 3 Monaten',
        'Sauberes indexierbares HTML, technisches Basis-SEO, Schema.org und Anfrageformulare',
        'Geplante Umsetzung in 7–14 Werktagen nach Bereitstellung der Inhalte',
        'Vollständiges Kundeneigentum an Domain, Website-Dateien und Analyse-Konten',
      ],
    },
  },
  'web-presence': {
    slug: 'web-presence',
    gmcId: 'DX-WEB-PREMIUM',
    mpn: 'DX-WEB-PREMIUM',
    category: 'web',
    priceMinor: 44900,
    monthly: false,
    googleProductCategory: '318',
    isBundle: false,
    billingCode: 'one_time',
    tier: 'core',
    images: [
      '/assets/images/service-web.webp',
      '/media/review-2026/blog-branding.webp',
      '/media/review-2026/blog-speed.webp',
    ],
    name: {
      bs: 'Premium web prisustvo',
      en: 'Premium Web Presence',
      de: 'Premium-Webauftritt',
    },
    turnaround: { bs: '7–14 radnih dana', en: '7–14 business days', de: '7–14 Werktage' },
    billingLabel: { bs: 'Jednokratni standardni paket', en: 'One-time standard package', de: 'Einmaliges Standardpaket' },
    productType: {
      bs: 'Softver i digitalni paketi > Web i E-commerce > Poslovna prezentacijska web stranica',
      en: 'Software & Digital Packages > Web & E-commerce > Business Presentation Website',
      de: 'Software & Digitale Pakete > Web & E-Commerce > Unternehmenswebsite-Paket',
    },
    gmcTitle: {
      bs: 'Digital X Premium web prisustvo — Izrada poslovne web stranice, mobilni dizajn i SEO',
      en: 'Digital X Premium Web Presence — Business Website Package with Mobile UX & Basic SEO',
      de: 'Digital X Premium-Webauftritt — Unternehmenswebsite-Paket mit Mobile-UX & Basis-SEO',
    },
    gmcDescription: {
      bs: 'Standardni digitalni paket za izradu poslovne prezentacijske web stranice za firme, ordinacije, kancelarije i uslužne djelatnosti. Obuhvata sadržajnu arhitekturu, moderan mobilni i desktop dizajn, brzo učitavanje, osnovni tehnički SEO, postavljanje analitike (GA4 uz saglasnost) i jasne putanje do upita ili poziva, uz uputstvo za osnovne izmjene.',
      en: 'Standard business website build package by Digital X designed for companies, clinics, legal practices and B2B service providers. Delivers clear service architecture, mobile-first responsive design, fast Core Web Vitals performance, foundational on-page SEO, consent-aware analytics event setup, tested enquiry forms and handover documentation.',
      de: 'Standardpaket zur Erstellung einer professionellen Unternehmenswebsite für Firmen, Praxen, Kanzleien und Dienstleister. Umfasst klare Angebotsstruktur, responsives Mobile-First-Design, schnelle Ladezeiten, technisches Basis-SEO, datenschutzkonformes Analyse-Setup, geprüfte Kontaktwege sowie eine Übergabedokumentation.',
    },
    highlights: {
      bs: [
        'Strukturisana poslovna web stranica s jasnim prikazom usluga i kontakata',
        'Responzivni Mobile-First dizajn optimizovan za brzo učitavanje',
        'Uključeni osnovni tehnički SEO, meta oznake, sitemap i Schema.org podaci',
        'Testirane kontakt forme i mjerenje ključnih konverzija u skladu sa saglasnošću',
      ],
      en: [
        'Structured business website presenting services, trust signals and clear CTAs',
        'Mobile-first responsive design engineered for fast page load performance',
        'Includes foundational on-page SEO, clean metadata, XML sitemap and Schema.org',
        'Device-tested enquiry forms, click-to-call paths and consent-ready analytics',
      ],
      de: [
        'Strukturierte Unternehmenswebsite mit klarer Leistungsdarstellung und Kontaktwegen',
        'Responsives Mobile-First-Design mit Fokus auf schnelle Ladezeiten',
        'Inklusive technischem Basis-SEO, Metadaten, Sitemap und Schema.org-Auszeichnung',
        'Geprüfte Anfrageformulare, Telefon-Links und einwilligungskonformes Tracking',
      ],
    },
  },
  'landing-starter': {
    slug: 'landing-starter',
    gmcId: 'DX-WEB-LANDING',
    mpn: 'DX-WEB-LANDING',
    category: 'web',
    priceMinor: 19900,
    monthly: false,
    googleProductCategory: '318',
    isBundle: false,
    billingCode: 'one_time',
    tier: 'entry',
    images: [
      '/media/review-2026/product-landing-starter.webp',
      '/media/review-2026/blog-landing.webp',
      '/media/review-2026/blog-branding.webp',
    ],
    name: {
      bs: 'Landing stranica',
      en: 'Campaign Landing Page',
      de: 'Kampagnen-Landingpage',
    },
    turnaround: { bs: '3–7 radnih dana', en: '3–7 business days', de: '3–7 Werktage' },
    billingLabel: { bs: 'Jednokratni start paket', en: 'One-time starter package', de: 'Einmaliges Starterpaket' },
    productType: {
      bs: 'Softver i digitalni paketi > Web i E-commerce > Kampanjska landing stranica',
      en: 'Software & Digital Packages > Web & E-commerce > Campaign Landing Page Package',
      de: 'Software & Digitale Pakete > Web & E-Commerce > Kampagnen-Landingpage-Paket',
    },
    gmcTitle: {
      bs: 'Digital X Landing stranica — Fokusirana prodajna stranica s copyjem i kontakt formom',
      en: 'Digital X Campaign Landing Page — Single-Offer Conversion Page, Copy & Lead Form',
      de: 'Digital X Kampagnen-Landingpage — Verkaufsstarke Zielseite mit Copy & Anfrageformular',
    },
    gmcDescription: {
      bs: 'Namjenski digitalni paket za izradu jedne fokusirane odredišne (landing) stranice spremne za Google Ads, Meta Ads i direktne kampanje. Uključuje pisanje strukturisanog prodajnog teksta (naslov, prednosti, dokazi, ponuda), mobilno prilagođen dizajn bez odvraćanja pažnje, brzu kontakt formu, osnovni on-page SEO i pripremu događaja konverzije.',
      en: 'Focused single-page conversion website package by Digital X built for Google Ads, Meta Ads and product/service launches. Includes structured conversion copywriting, distraction-free mobile-first layout, fast-loading assets, tested lead capture form, foundational on-page SEO metadata and GA4/Meta Pixel conversion event readiness.',
      de: 'Fokussiertes Landingpage-Paket von Digital X für Google-Ads-, Meta-Ads- und Angebotskampagnen. Enthält strukturierten Verkaufstext, ablenkungsfreies Mobile-First-Layout, schnelle Ladezeit, geprüftes Anfrageformular, Basis-SEO-Metadaten sowie Vorbereitung für GA4- und Meta-Pixel-Conversion-Events.',
    },
    highlights: {
      bs: [
        'Jedna fokusirana odredišna stranica usklađena s konkretnom ponudom ili oglasom',
        'Uključen strukturisan prodajni copy, dizajn i prilagodba za mobilne telefone',
        'Brza kontakt forma i dugmad za poziv spremni za praćenje konverzija',
        'Osnovni on-page SEO, čisti meta podaci i brza isporuka za 3–7 radnih dana',
      ],
      en: [
        'Single-goal conversion landing page tailored to one core offer or ad campaign',
        'Includes structured conversion copywriting and mobile-first visual layout',
        'Integrated lead form and call actions wired for GA4 and Meta conversion events',
        'Foundational on-page SEO metadata and fast 3–7 business day delivery',
      ],
      de: [
        'Zielgerichtete Landingpage für genau ein Kernangebot oder eine Werbekampagne',
        'Inklusive strukturiertem Verkaufstext und mobilem Conversion-Layout',
        'Integriertes Anfrageformular und Anruf-Buttons vorbereitet für Conversion-Tracking',
        'Basis-SEO-Metadaten und schnelle Bereitstellung in 3–7 Werktagen',
      ],
    },
  },
  'ecommerce-launch': {
    slug: 'ecommerce-launch',
    gmcId: 'DX-WEB-ECOM',
    mpn: 'DX-WEB-ECOM',
    category: 'web',
    priceMinor: 249000,
    monthly: false,
    googleProductCategory: '318',
    isBundle: false,
    billingCode: 'one_time',
    tier: 'flagship',
    images: [
      '/assets/images/portfolio-commerce.webp',
      '/media/review-2026/page-shop.webp',
      '/media/review-2026/category-web.webp',
    ],
    name: {
      bs: 'E-commerce Launch',
      en: 'E-commerce Launch',
      de: 'E-Commerce Launch',
    },
    turnaround: { bs: '14–28 radnih dana', en: '14–28 business days', de: '14–28 Werktage' },
    billingLabel: { bs: 'Jednokratni e-commerce paket', en: 'One-time e-commerce store package', de: 'Einmaliges Onlineshop-Komplettpaket' },
    productType: {
      bs: 'Softver i digitalni paketi > Web i E-commerce > Kompletan web shop sistem',
      en: 'Software & Digital Packages > Web & E-commerce > Turnkey E-commerce Store Package',
      de: 'Software & Digitale Pakete > Web & E-Commerce > Schlüsselfertiges Onlineshop-Paket',
    },
    gmcTitle: {
      bs: 'Digital X E-commerce Launch — Izrada web shopa do 50 proizvoda, naplata i dostava',
      en: 'Digital X E-commerce Launch — Complete Online Store up to 50 Products & Checkout',
      de: 'Digital X E-Commerce Launch — Kompletter Onlineshop bis 50 Produkte, Checkout & Versand',
    },
    gmcDescription: {
      bs: 'Kompletan digitalni paket za pokretanje online prodavnice spremne za prodaju. Obuhvata strukturu kategorija, unos do 50 početnih proizvoda s varijantama i galerijama, podešavanje korpe, dostave i načina plaćanja (pouzeće, predračun i kartični procesor klijenta), tehnički e-commerce SEO, Product Schema.org podatke, testne narudžbe i obuku tima za upravljanje katalogom.',
      en: 'Turnkey online store build package by Digital X covering store architecture, category hierarchy, setup of up to 50 initial products with variants and galleries, cart and checkout configuration, shipping and payment gateway integration, Product Schema.org structured data, end-to-end test orders and practical admin training for your team.',
      de: 'Schlüsselfertiges Onlineshop-Paket von Digital X inklusive Kategorienstruktur, Einrichtung von bis zu 50 Startprodukten mit Varianten und Galerien, Warenkorb- und Checkout-Konfiguration, Versand- und Zahlungsanbindung, Product-Schema.org-Daten, vollständigen Testbestellungen sowie praxisnaher Admin-Schulung für Ihr Team.',
    },
    highlights: {
      bs: [
        'Kompletna online trgovina s kategorijama i unosom do 50 početnih proizvoda',
        'Podešena korpa, pravila dostave, stranice povrata i integracija plaćanja',
        'Čisti Product i Offer strukturirani podaci spremni za Google i Merchant Center',
        'Testirane narudžbe na mobitelu i desktopu uz praktičnu obuku vašeg tima',
      ],
      en: [
        'Complete online storefront with category taxonomy and up to 50 initial products',
        'Configured cart, shipping rules, return policy pages and payment checkout flow',
        'Clean Product and Offer Schema.org markup ready for Google Search and Shopping',
        'Verified mobile and desktop test orders plus live admin handover training',
      ],
      de: [
        'Vollständiger Onlineshop mit Kategoriestruktur und bis zu 50 Startprodukten',
        'Eingerichteter Warenkorb, Versandregeln, Rückgaberichtlinien und Zahlungs-Checkout',
        'Sauberes Product- und Offer-Schema.org für Google Suche und Shopping',
        'Geprüfte Testbestellungen auf Mobilgeräten und Desktop inklusive Admin-Schulung',
      ],
    },
  },
  'site-care': {
    slug: 'site-care',
    gmcId: 'DX-WEB-CARE',
    mpn: 'DX-WEB-CARE',
    category: 'web',
    priceMinor: 10000,
    monthly: true,
    googleProductCategory: '318',
    isBundle: false,
    billingCode: 'monthly_cycle',
    tier: 'entry',
    images: [
      '/media/review-2026/product-site-care.webp',
      '/media/review-2026/blog-maintenance.webp',
      '/media/review-2026/blog-speed.webp',
    ],
    name: {
      bs: 'Održavanje stranice',
      en: 'Website Maintenance Core',
      de: 'Website-Wartung Basis',
    },
    turnaround: { bs: 'Aktivacija u roku 1–2 radna dana', en: 'Activation within 1–2 business days', de: 'Aktivierung innerhalb von 1–2 Werktagen' },
    billingLabel: { bs: 'Mjesečni ciklus bez ugovorne obaveze', en: '1-month maintenance cycle (no lock-in)', de: '1-Monats-Wartungszyklus (ohne Bindung)' },
    productType: {
      bs: 'Softver i digitalni paketi > Web i E-commerce > Tehničko održavanje i sigurnost weba',
      en: 'Software & Digital Packages > Web & E-commerce > Website Security & Maintenance Plan',
      de: 'Software & Digitale Pakete > Web & E-Commerce > Website-Sicherheit & Wartungspaket',
    },
    gmcTitle: {
      bs: 'Digital X Održavanje stranice — Tehnička sigurnost, dnevni backup i 24/7 nadzor (1 mj.)',
      en: 'Digital X Website Maintenance Core — Security Updates, Daily Backups & Uptime (1 Mo)',
      de: 'Digital X Website-Wartung Basis — Sicherheitsupdates, tägliche Backups & Monitoring (1 M)',
    },
    gmcDescription: {
      bs: 'Jednomjesečni paket osnovnog tehničkog održavanja i zaštite poslovne web stranice bez dugoročne ugovorne obaveze. Obuhvata redovna sigurnosna ažuriranja sistema, dnevne rezervne kopije (off-site backup), 24/7 nadzor dostupnosti i SSL certifikata, provjeru ispravnosti kontakt formi te sitne mjesečne izmjene teksta ili slika (dostupne i nadogradnje uz AI asistenta ili automatizacije).',
      en: 'One-month core technical website maintenance and security package by Digital X with zero long-term lock-in. Includes scheduled system and dependency security updates, automated daily off-site backups, 24/7 uptime and SSL certificate monitoring, regular lead-form delivery checks and minor monthly text or image updates.',
      de: 'Einmonatiges Basispaket für technische Website-Wartung und Sicherheit von Digital X ohne langfristige Vertragsbindung. Umfasst regelmäßige Sicherheitsupdates, tägliche externe Backups, 24/7-Erreichbarkeits- und SSL-Überwachung, Funktionsprüfung der Kontaktformulare sowie kleine monatliche Text- oder Bildanpassungen.',
    },
    highlights: {
      bs: [
        'Redovna sigurnosna ažuriranja sistema i kontrola tehničke stabilnosti sajta',
        'Automatske dnevne rezervne kopije (backup) izvan glavnog servera',
        '24/7 nadzor dostupnosti domene, SSL certifikata i ispravnosti kontakt formi',
        'Uključene sitne mjesečne izmjene sadržaja bez dugoročne ugovorne obaveze',
      ],
      en: [
        'Scheduled security patches and ongoing technical stability checks',
        'Automated daily off-server backups for fast same-day recovery',
        '24/7 uptime, SSL certificate and contact-form delivery monitoring',
        'Includes minor monthly content edits with month-to-month flexibility',
      ],
      de: [
        'Regelmäßige Sicherheitsupdates und laufende Prüfung der technischen Stabilität',
        'Automatische tägliche externe Backups für schnelle Wiederherstellung',
        '24/7-Monitoring von Erreichbarkeit, SSL-Zertifikat und Kontaktformularen',
        'Kleine monatliche Inhaltsanpassungen inklusive — monatlich flexibel kündbar',
      ],
    },
  },
  'speed-optimization': {
    slug: 'speed-optimization',
    gmcId: 'DX-GROWTH-SPEED',
    mpn: 'DX-GROWTH-SPEED',
    category: 'growth',
    priceMinor: 9900,
    monthly: false,
    googleProductCategory: '318',
    isBundle: false,
    billingCode: 'one_time',
    tier: 'entry',
    images: [
      '/assets/images/blog-web-cost-v2.webp',
      '/media/review-2026/blog-speed.webp',
      '/media/review-2026/blog-maintenance.webp',
    ],
    name: {
      bs: 'Speed optimizacija',
      en: 'Website Speed Optimization',
      de: 'Speed-Optimierung',
    },
    turnaround: { bs: '2–5 radnih dana', en: '2–5 business days', de: '2–5 Werktage' },
    billingLabel: { bs: 'Jednokratni tehnički paket', en: 'One-time technical optimization pack', de: 'Einmaliges Technik-Optimierungspaket' },
    productType: {
      bs: 'Softver i digitalni paketi > Vidljivost i rast > Core Web Vitals i ubrzanje sajta',
      en: 'Software & Digital Packages > Visibility & Growth > Website Speed & Core Web Vitals Pack',
      de: 'Software & Digitale Pakete > Sichtbarkeit & Wachstum > Ladezeit- & Core-Web-Vitals-Paket',
    },
    gmcTitle: {
      bs: 'Digital X Speed optimizacija — Ubrzanje web stranice, Core Web Vitals i izvještaj',
      en: 'Digital X Website Speed Optimization — Core Web Vitals Cleanup & Before/After Audit',
      de: 'Digital X Speed-Optimierung — Ladezeit-Beschleunigung, Core Web Vitals & Prüfbericht',
    },
    gmcDescription: {
      bs: 'Jednokratni tehnički paket za ubrzanje postojeće web stranice bez promjene dizajna. Uključuje uvodno mjerenje uskih grla (LCP, INP, CLS), konverziju i kompresiju slika u WebP format, uklanjanje blokirajućih skripti i neiskorištenog koda, podešavanje keširanja i preload pravila, provjeru mobilne stabilnosti te dokumentovan izvještaj prije i poslije zahvata.',
      en: 'One-time technical website performance optimization package by Digital X that accelerates your existing site without altering its visual design. Covers baseline Core Web Vitals diagnostics (LCP, INP, CLS), WebP image compression, render-blocking script cleanup, browser/CDN caching headers, mobile layout stability fixes and a documented before/after report.',
      de: 'Einmaliges technisches Performance-Paket von Digital X zur Beschleunigung Ihrer bestehenden Website ohne Designänderung. Umfasst Vorab-Messung der Core Web Vitals (LCP, INP, CLS), WebP-Bildoptimierung, Bereinigung blockierender Skripte, Caching-Konfiguration, mobile Layout-Stabilisierung sowie einen Vorher/Nachher-Bericht.',
    },
    highlights: {
      bs: [
        'Tehnička dijagnostika i mjerenje brzine prije i poslije optimizacije',
        'Optimizacija slika (WebP), fontova, skripti i pravila keširanja',
        'Poboljšanje stabilnosti prikaza (CLS) i odziva na mobilnim uređajima',
        'Zadržava postojeći vizuelni identitet uz isporuku za 2–5 radnih dana',
      ],
      en: [
        'Measured before-and-after Core Web Vitals (LCP, INP, CLS) technical audit',
        'WebP image compression, font preloading, script deferral and cache tuning',
        'Fixes mobile layout shifts and render-blocking bottlenecks without redesign',
        'Fast 2–5 business day turnaround with a written engineering handover report',
      ],
      de: [
        'Dokumentierte Vorher/Nachher-Messung der Core Web Vitals (LCP, INP, CLS)',
        'WebP-Bildkomprimierung, Font-Preloading, Skript-Bereinigung und Caching',
        'Behebt mobile Layout-Verschiebungen ohne Änderung Ihres bestehenden Designs',
        'Schnelle Umsetzung in 2–5 Werktagen inklusive technischem Abschlussbericht',
      ],
    },
  },
  'seo-aeo': {
    slug: 'seo-aeo',
    gmcId: 'DX-GROWTH-SEO',
    mpn: 'DX-GROWTH-SEO',
    category: 'growth',
    priceMinor: 24900,
    monthly: true,
    googleProductCategory: '5300',
    isBundle: false,
    billingCode: 'monthly_cycle',
    tier: 'core',
    images: [
      '/assets/images/service-seo.webp',
      '/media/review-2026/blog-local-seo.webp',
      '/media/review-2026/blog-aeo.webp',
    ],
    name: {
      bs: 'SEO · GEO · AEO',
      en: 'SEO · GEO · AEO Package',
      de: 'SEO · GEO · AEO Paket',
    },
    turnaround: { bs: '30-dnevni ciklus isporuke (prvi tehnički paket u 5 radnih dana)', en: '30-day delivery cycle (initial audit in 5 business days)', de: '30-Tage-Lieferzyklus (Technik-Audit in 5 Werktagen)' },
    billingLabel: { bs: '1-mjesečni paket bez ugovorne obaveze', en: '1-month deliverable cycle (no lock-in)', de: '1-Monats-Leistungspaket (ohne Bindung)' },
    productType: {
      bs: 'Softver i digitalni paketi > Vidljivost i rast > SEO, GEO i AEO optimizacija',
      en: 'Software & Digital Packages > Visibility & Growth > SEO, GEO & AEO Optimization Pack',
      de: 'Software & Digitale Pakete > Sichtbarkeit & Wachstum > SEO-, GEO- & AEO-Optimierungspaket',
    },
    gmcTitle: {
      bs: 'Digital X SEO · GEO · AEO paket — Tehnički SEO, Google Mape i AI struktura (1 mj.)',
      en: 'Digital X SEO, GEO & AEO Package — Technical SEO, Local Maps & Schema Setup (1 Mo)',
      de: 'Digital X SEO-, GEO- & AEO-Paket — Technisches SEO, Google Maps & Schema-Setup (1 M)',
    },
    gmcDescription: {
      bs: 'Jednomjesečni strukturisani paket za organsku vidljivost na Google pretrazi, Google Mapama i u AI odgovorima bez dugoročnog vezivanja ugovorom. Uključuje tehnički SEO pregled i popravke indeksiranja, usklađivanje Google Business profila, AEO formatiranje samostalnih odgovora, implementaciju JSON-LD Schema.org grafa i jasan izvještaj iz Google Search Consolea i GA4.',
      en: 'One-month structured organic search and AI-readiness deliverable package by Digital X with no lock-in contract. Includes a technical SEO and indexation audit, Google Business Profile alignment, answer-first AEO content structuring, validated JSON-LD Schema.org entity markup and a transparent Search Console and GA4 progress report.',
      de: 'Einmonatiges strukturiertes SEO-, GEO- und AEO-Leistungspaket von Digital X ohne langfristige Vertragsbindung. Enthält technisches SEO- und Indexierungs-Audit, Optimierung des Google-Unternehmensprofils, AEO-Antwortblöcke, validiertes JSON-LD-Schema.org-Markup sowie einen transparenten Search-Console- und GA4-Bericht.',
    },
    highlights: {
      bs: [
        'Tehnički SEO pregled, popravka metapodataka, kanonskih URL-ova i sitemapa',
        'Usklađivanje Google Business profila i lokalnih NAP signala za Google Mape',
        'AEO struktura odgovora i JSON-LD Schema.org podaci usklađeni s tekstom',
        'Transparentan mjesečni izvještaj iz Search Consolea bez ugovornog vezivanja',
      ],
      en: [
        'Technical SEO audit covering indexation, metadata, canonicals and XML sitemaps',
        'Google Business Profile and local NAP entity alignment for Google Maps',
        'Answer-first AEO copy blocks and validated JSON-LD Schema.org structured data',
        'Clear monthly Search Console & GA4 deliverable report with zero lock-in',
      ],
      de: [
        'Technisches SEO-Audit für Indexierung, Metadaten, Canonicals und XML-Sitemaps',
        'Abstimmung von Google-Unternehmensprofil und lokalen NAP-Signalen für Maps',
        'Klare AEO-Antwortstruktur und validierte JSON-LD-Schema.org-Daten',
        'Nachvollziehbarer Monatsbericht aus Search Console & GA4 ohne Vertragsbindung',
      ],
    },
  },
  'growth-campaigns': {
    slug: 'growth-campaigns',
    gmcId: 'DX-GROWTH-ADS',
    mpn: 'DX-GROWTH-ADS',
    category: 'growth',
    priceMinor: 24900,
    monthly: true,
    googleProductCategory: '5300',
    isBundle: false,
    billingCode: 'monthly_cycle',
    tier: 'core',
    images: [
      '/assets/images/service-growth.webp',
      '/media/review-2026/blog-ads.webp',
      '/media/review-2026/blog-social.webp',
    ],
    name: {
      bs: 'Kampanje za rast',
      en: 'Growth Campaigns',
      de: 'Wachstumskampagnen',
    },
    turnaround: { bs: 'Postavka kampanje u 3–5 radnih dana + 30 dana optimizacije', en: 'Campaign build in 3–5 business days + 30-day cycle', de: 'Kampagnen-Setup in 3–5 Werktagen + 30-Tage-Zyklus' },
    billingLabel: { bs: '1-mjesečni paket upravljanja (medijski budžet odvojeno)', en: '1-month campaign package (ad spend billed directly by platform)', de: '1-Monats-Kampagnenpaket (Werbebudget direkt an Plattform)' },
    productType: {
      bs: 'Softver i digitalni paketi > Vidljivost i rast > Google i Meta oglasne kampanje',
      en: 'Software & Digital Packages > Visibility & Growth > Google & Meta Ad Campaign Setup',
      de: 'Software & Digitale Pakete > Sichtbarkeit & Wachstum > Google- & Meta-Kampagnenpaket',
    },
    gmcTitle: {
      bs: 'Digital X Kampanje za rast — Postavka i vođenje Google i Meta oglasa uz tracking (1 mj.)',
      en: 'Digital X Growth Campaigns — Google & Meta Ads Setup, Creatives & Tracking (1 Mo)',
      de: 'Digital X Wachstumskampagnen — Google- & Meta-Ads-Setup, Creatives & Tracking (1 M)',
    },
    gmcDescription: {
      bs: 'Jednomjesečni paket za profesionalno postavljanje, praćenje konverzija i optimizaciju Google Ads ili Meta Ads (Facebook/Instagram) kampanja na vašem vlastitom oglasnom nalogu. Uključuje plan strukture kampanje, izradu oglasnih poruka i vizuala, provjeru odredišne stranice, podešavanje GA4/GTM/Pixel događaja uz Consent Mode v2 te izvještaj o upitima (medijski budžet plaća se direktno platformi).',
      en: 'One-month Google Ads and Meta Ads (Facebook/Instagram) architecture, tracking and optimization package built inside your own ad account with zero lock-in. Includes campaign structure, ad copy and creative formatting, landing page review, Consent Mode v2 and GA4/Pixel conversion tracking verification, plus a clear lead-quality report (ad spend paid directly to platform).',
      de: 'Einmonatiges Paket für Aufbau, Conversion-Tracking und Optimierung von Google-Ads- und Meta-Ads-Kampagnen (Facebook/Instagram) in Ihrem eigenen Werbekonto ohne Vertragsbindung. Enthält Kampagnenarchitektur, Anzeigentexte und Creatives, Zielseiten-Check, Consent-Mode-v2-Tracking sowie einen transparenten Ergebnisbericht (Mediabudget direkt an Plattform).',
    },
    highlights: {
      bs: [
        'Kompletna struktura Google Search ili Meta (Facebook/Instagram) kampanja',
        'Priprema oglasnih tekstova, vizuala i pregled odredišne landing stranice',
        'Verifikacija GA4, Google Tag Manager i Pixel konverzija uz Consent Mode v2',
        'Nalozi ostaju u vašem vlasništvu, bez ugovorne obaveze na 12 mjeseci',
      ],
      en: [
        'Structured Google Search or Meta (Facebook/Instagram) campaign architecture',
        'Includes ad copywriting, creative formatting and destination page audit',
        'Verified GA4, Tag Manager and Pixel conversion tracking with Consent Mode v2',
        '100% client-owned ad accounts with flexible month-to-month terms',
      ],
      de: [
        'Klare Kampagnenstruktur für Google Search oder Meta (Facebook/Instagram)',
        'Inklusive Anzeigentexten, Creative-Aufbereitung und Zielseiten-Prüfung',
        'Geprüftes GA4-, Tag-Manager- und Pixel-Tracking mit Consent Mode v2',
        'Werbekonten bleiben vollständig in Ihrem Eigentum — ohne Jahresbindung',
      ],
    },
  },
  'content-system': {
    slug: 'content-system',
    gmcId: 'DX-CONTENT-SYS',
    mpn: 'DX-CONTENT-SYS',
    category: 'content',
    priceMinor: 24900,
    monthly: true,
    googleProductCategory: '5300',
    isBundle: false,
    billingCode: 'monthly_cycle',
    tier: 'core',
    images: [
      '/assets/images/service-content.webp',
      '/media/review-2026/blog-content.webp',
      '/media/review-2026/blog-photo-video.webp',
    ],
    name: {
      bs: 'Sistem sadržaja',
      en: 'Brand Content System',
      de: 'Content-System',
    },
    turnaround: { bs: 'Urednički kalendar u 5 radnih dana + 30-dnevna produkcija', en: 'Editorial calendar in 5 business days + 30-day pack', de: 'Redaktionsplan in 5 Werktagen + 30-Tage-Paket' },
    billingLabel: { bs: '1-mjesečni paket sadržaja bez ugovorne obaveze', en: '1-month content system pack (no lock-in)', de: '1-Monats-Content-Paket (ohne Bindung)' },
    productType: {
      bs: 'Softver i digitalni paketi > Sadržaj i brend > Urednički sistem sadržaja i kratki video',
      en: 'Software & Digital Packages > Content & Brand > Monthly Brand Content & Reels System',
      de: 'Software & Digitale Pakete > Content & Marke > Monatliches Content- & Reels-System',
    },
    gmcTitle: {
      bs: 'Digital X Sistem sadržaja — Mjesečni plan objava, copy, vizuali i Reels video (1 mj.)',
      en: 'Digital X Brand Content System — Editorial Calendar, Copy, Visuals & Reels Pack (1 Mo)',
      de: 'Digital X Content-System — Redaktionsplan, Copywriting, Visuals & Reels-Paket (1 M)',
    },
    gmcDescription: {
      bs: 'Jednomjesečni produkcijski paket sadržaja za brendove i firme koje žele dosljedan nastup na društvenim mrežama i webu. Obuhvata izradu mjesečnog uredničkog kalendara prema pitanjima kupaca, pisanje prodajnih opisa (copy), dizajn brendiranih vizuala, montažu kratkih vertikalnih Reels video formata, organizovan proces odobravanja i pregled rezultata na kraju ciklusa.',
      en: 'One-month brand content production system by Digital X designed for companies wanting consistent, buyer-focused publishing without starting from a blank page. Delivers a structured 30-day editorial calendar, brand-aligned copywriting, custom social graphics, formatted short-form vertical Reels videos, streamlined approval workflow and end-of-cycle review.',
      de: 'Einmonatiges Content-Produktionspaket von Digital X für Unternehmen, die einen konsistenten Markenauftritt ohne leere Seiten wünschen. Liefert einen strukturierten 30-Tage-Redaktionsplan, kaufnahe Texte, gebrandete Grafiken, fertig geschnittene vertikale Reels-Kurzvideos, klaren Freigabeablauf und Monatsauswertung.',
    },
    highlights: {
      bs: [
        'Strukturisan 30-dnevni urednički kalendar vezan za vašu ponudu i pitanja kupaca',
        'Pisanje tekstova (copy) i dizajn vizuala usklađenih s identitetom brenda',
        'Uključena obrada i formatiranje kratkih vertikalnih videa (Reels / Shorts)',
        'Jasan proces odobravanja materijala i pregled učinka na kraju mjeseca',
      ],
      en: [
        'Structured 30-day editorial calendar mapped to your offers and buyer FAQs',
        'Custom brand-aligned copywriting and cohesive visual templates',
        'Formatted short-form vertical video deliverables for Reels and Shorts',
        'Clear client approval workflow and end-of-month performance summary',
      ],
      de: [
        'Strukturierter 30-Tage-Redaktionsplan entlang Ihrer Angebote und Kundenfragen',
        'Individuelles Copywriting und konsistentes visuelles Markendesign',
        'Kanalgerecht aufbereitete vertikale Kurzvideos für Reels und Shorts',
        'Klarer Freigabeprozess und übersichtliche Auswertung am Monatsende',
      ],
    },
  },
  'digital-partner': {
    slug: 'digital-partner',
    gmcId: 'DX-BRAND-PARTNER',
    mpn: 'DX-BRAND-PARTNER',
    category: 'content',
    priceMinor: 89900,
    monthly: true,
    googleProductCategory: '5300',
    isBundle: true,
    billingCode: 'monthly_cycle',
    tier: 'flagship',
    images: [
      '/assets/images/custom-project-planning.webp',
      '/media/review-2026/page-about.webp',
      '/media/review-2026/category-growth.webp',
    ],
    name: {
      bs: 'Digitalni partner',
      en: 'Digital Partner',
      de: 'Digitaler Partner',
    },
    turnaround: { bs: 'Kickoff i prioritetni backlog u 3 radna dana + 30-dnevni sprint', en: 'Backlog kickoff in 3 business days + 30-day sprint', de: 'Kickoff & Backlog in 3 Werktagen + 30-Tage-Sprint' },
    billingLabel: { bs: '1-mjesečni integrisani sprint paket', en: '1-month integrated multidisciplinary sprint', de: '1-Monats-Komplettsprint über alle Disziplinen' },
    productType: {
      bs: 'Softver i digitalni paketi > Sadržaj i brend > Integrisani web, SEO, oglasi i AI sistem',
      en: 'Software & Digital Packages > Content & Brand > Integrated Web, Growth & AI Sprint Pack',
      de: 'Software & Digitale Pakete > Content & Marke > Integriertes Web-, SEO- & KI-Sprintpaket',
    },
    gmcTitle: {
      bs: 'Digital X Digitalni partner — Integrisani mjesečni sprint za web, SEO, sadržaj i AI',
      en: 'Digital X Digital Partner — Integrated Web, SEO/AEO, Content & AI Growth Sprint (1 Mo)',
      de: 'Digital X Digitaler Partner — Integrierter Monats-Sprint für Web, SEO/AEO, Content & KI',
    },
    gmcDescription: {
      bs: 'Sveobuhvatni jednomjesečni digitalni sprint paket za firme i e-commerce brendove kojima treba jedan odgovoran tim za web razvoj, SEO/GEO/AEO vidljivost, kampanje, produkciju sadržaja i AI automatizaciju. Svaki 30-dnevni ciklus počinje prioritetnim backlogom s mjerljivim isporukama, redovnim sedmičnim pregledima i potpunom transparentnošću završenih zadataka.',
      en: 'All-in-one 30-day multidisciplinary digital sprint package by Digital X uniting web engineering, SEO/GEO/AEO visibility, paid campaign optimization, content production and AI workflow automation under one accountable team. Structured around a prioritized monthly deliverable backlog, regular progress checkpoints and full ownership of all shipped assets.',
      de: 'Ganzheitliches 30-Tage-Digitalpaket von Digital X, das Webentwicklung, SEO/GEO/AEO-Sichtbarkeit, Kampagnen, Content-Produktion und KI-Automatisierung in einem verantwortlichen Team vereint. Gesteuert über einen priorisierten monatlichen Backlog mit klaren Lieferergebnissen, regelmäßigen Reviews und vollem Eigentum an allen Ergebnissen.',
    },
    highlights: {
      bs: [
        'Jedan multidisciplinarni tim za web, SEO/AEO, oglase, sadržaj i automatizaciju',
        'Prioritetni 30-dnevni backlog s unaprijed potvrđenim isporukama',
        'Uključene kontinuirane tehničke nadogradnje sajta, analitike i konverzija',
        'Redovni pregledi napretka i fleksibilna saradnja mjesec za mjesec',
      ],
      en: [
        'Single accountable team across web, SEO/AEO, paid media, content and AI',
        'Prioritized 30-day deliverable backlog aligned to highest-impact goals',
        'Includes ongoing website UX improvements, conversion tracking and automation',
        'Transparent sprint reporting with flexible month-to-month continuity',
      ],
      de: [
        'Ein verantwortliches Team für Web, SEO/AEO, Kampagnen, Content und KI',
        'Priorisierter 30-Tage-Backlog mit klar definierten Lieferergebnissen',
        'Laufende Weiterentwicklung von Website, Tracking und Automatisierungen inklusive',
        'Transparente Sprint-Dokumentation ohne mehrjährige Vertragsbindung',
      ],
    },
  },
  'workflow-starter': {
    slug: 'workflow-starter',
    gmcId: 'DX-AUTO-STARTER',
    mpn: 'DX-AUTO-STARTER',
    category: 'automation',
    priceMinor: 34900,
    monthly: false,
    googleProductCategory: '5300',
    isBundle: false,
    billingCode: 'one_time',
    tier: 'core',
    images: [
      '/assets/images/automation-workflows.webp',
      '/media/review-2026/blog-ai-automation.webp',
      '/media/review-2026/reception-handoff.webp',
    ],
    name: {
      bs: 'Automation Starter',
      en: 'Automation Starter',
      de: 'Automation Starter',
    },
    turnaround: { bs: '5–7 radnih dana', en: '5–7 business days', de: '5–7 Werktage' },
    billingLabel: { bs: 'Jednokratni softverski paket automatizacije', en: 'One-time workflow deployment package', de: 'Einmaliges Workflow-Implementierungspaket' },
    productType: {
      bs: 'Softver i digitalni paketi > Automatizacija > Poslovni CRM i workflow paket',
      en: 'Software & Digital Packages > Automation > Business CRM & Enquiry Workflow Package',
      de: 'Software & Digitale Pakete > Automatisierung > CRM- & Prozess-Workflow-Paket',
    },
    gmcTitle: {
      bs: 'Digital X Automation Starter — Implementacija poslovnog workflowa za upite i CRM',
      en: 'Digital X Automation Starter — Turnkey Business Workflow for Leads, Tasks & CRM',
      de: 'Digital X Automation Starter — Schlüsselfertiger Geschäfts-Workflow für Leads & CRM',
    },
    gmcDescription: {
      bs: 'Jednokratni paket za mapiranje, razvoj i testiranje jednog prioritetnog automatizovanog radnog toka u vašoj firmi u roku od 5 do 7 radnih dana. Povezuje postojeće alate (web forme, e-mail, kalendar, tabele, obavijesti ili CRM) uz kontrolu grešaka, pravila ljudske potvrde za osjetljive korake i pisano uputstvo za vaš tim.',
      en: 'One-time turnkey workflow automation package by Digital X delivered in 5 to 7 business days. Maps, builds and tests one high-priority operational automation connecting your existing web forms, email, calendar, spreadsheets, team notifications or CRM — complete with retry/error logging, human-approval checkpoints and team documentation.',
      de: 'Einmaliges Workflow-Automatisierungspaket von Digital X mit Bereitstellung in 5 bis 7 Werktagen. Analysiert, baut und testet einen priorisierten Prozess zwischen Webformularen, E-Mail, Kalender, Tabellen, Team-Benachrichtigungen oder CRM – inklusive Fehlerprotokollierung, Freigabepunkten und Betriebsanleitung.',
    },
    highlights: {
      bs: [
        'Jedan kompletan automatizovan proces od ulaznog okidača do zapisa u CRM-u ili zadatka',
        'Povezuje vaše postojeće alate bez potrebe za zamjenom softvera',
        'Ugrađena kontrola grešaka, ponovni pokušaji i tačke za ljudsko odobrenje',
        'Isporuka za 5–7 radnih dana uz testirane scenarijima i uputstvo za tim',
      ],
      en: [
        'One end-to-end automated workflow from enquiry trigger to CRM or task record',
        'Integrates your existing tools without disruptive software migration',
        'Built-in error logging, retry handling and human-approval safety gates',
        'Delivered in 5–7 business days with test cases and operating documentation',
      ],
      de: [
        'Ein durchgängiger Workflow vom Auslöser bis zum CRM-Eintrag oder Task',
        'Verbindet Ihre vorhandenen Tools ohne aufwendigen Softwarewechsel',
        'Integrierte Fehlerbehandlung, Wiederholungslogik und menschliche Freigabepunkte',
        'Bereitstellung in 5–7 Werktagen inklusive Testszenarien und Team-Anleitung',
      ],
    },
  },
  'review-engine': {
    slug: 'review-engine',
    gmcId: 'DX-AUTO-REVIEW',
    mpn: 'DX-AUTO-REVIEW',
    category: 'automation',
    priceMinor: 19900,
    monthly: false,
    googleProductCategory: '5300',
    isBundle: false,
    billingCode: 'one_time',
    tier: 'entry',
    images: [
      '/assets/images/blog-aeo.webp',
      '/media/review-2026/blog-reviews.webp',
      '/media/review-2026/reception-handoff.webp',
    ],
    name: {
      bs: 'Sistem recenzija',
      en: 'Automated Review Engine',
      de: 'Bewertungssystem',
    },
    turnaround: { bs: '3–5 radnih dana', en: '3–5 business days', de: '3–5 Werktage' },
    billingLabel: { bs: 'Jednokratna postavka sistema (+ opcionalno održavanje)', en: 'One-time system setup (optional monthly care)', de: 'Einmalige Systemeinrichtung (Wartung optional)' },
    productType: {
      bs: 'Softver i digitalni paketi > Automatizacija > Softverski sistem za Google recenzije',
      en: 'Software & Digital Packages > Automation > Automated Customer Review Request System',
      de: 'Software & Digitale Pakete > Automatisierung > Automatisches Kundenbewertungs-System',
    },
    gmcTitle: {
      bs: 'Digital X Sistem recenzija — Automatski zahtjev i praćenje Google recenzija klijenata',
      en: 'Digital X Automated Review Engine — Post-Service Google Review Request Workflow',
      de: 'Digital X Bewertungssystem — Automatischer Workflow für Google-Kundenbewertungen',
    },
    gmcDescription: {
      bs: 'Softverski paket za automatsko i potpuno usklađeno prikupljanje recenzija stvarnih klijenata nakon završene usluge ili isporuke. Uključuje povezivanje okidača završene usluge, personalizovane predloške poruka s direktnim Google Business linkom, pravila vremena slanja bez spamovanja, mogućnost ručnog izuzeća te evidenciju poslanih zahtjeva u skladu s Google pravilima.',
      en: 'Turnkey post-service customer review automation setup by Digital X built in full compliance with Google review policies (zero review gating). Connects your completed appointment or order trigger to polite, timed follow-up messages with a direct one-tap Google Business Profile review link, opt-out controls and response tracking.',
      de: 'Schlüsselfertige Einrichtung eines regelkonformen Systems für Google-Kundenbewertungen durch Digital X (ohne verbotenes Review-Gating). Verbindet abgeschlossene Termine oder Bestellungen mit zeitgesteuerten, persönlichen Nachrichten inklusive direktem Google-Bewertungslink, Abmeldemöglichkeit und Rücklaufübersicht.',
    },
    highlights: {
      bs: [
        'Automatski šalje personalizovan zahtjev za recenziju nakon obavljene usluge',
        'Direktan link na vaš Google Business profil uz pravila slanja bez spama',
        '100% usklađeno s Google pravilima — bez zabranjenog filtriranja ocjena',
        'Brza postavka u 3–5 radnih dana uz šablone poruka i pregled rezultata',
      ],
      en: [
        'Automatically sends polite review requests after genuinely completed services',
        'Direct one-tap Google Business Profile link with smart timing and opt-out rules',
        '100% Google-policy compliant — zero review gating or incentivized filtering',
        'Set up in 3–5 business days with message templates and tracking log',
      ],
      de: [
        'Versendet automatisch freundliche Bewertungsanfragen nach erbrachter Leistung',
        'Direkter Link zum Google-Unternehmensprofil mit Timing- und Opt-out-Regeln',
        '100 % richtlinienkonform — kein verbotenes Filtern kritischer Stimmen',
        'Einrichtung in 3–5 Werktagen inklusive Nachrichtenvorlagen und Übersicht',
      ],
    },
  },
  'ai-concierge': {
    slug: 'ai-concierge',
    gmcId: 'DX-AI-CONCIERGE',
    mpn: 'DX-AI-CONCIERGE',
    category: 'ai',
    priceMinor: 49000,
    monthly: false,
    googleProductCategory: '5300',
    isBundle: false,
    billingCode: 'one_time',
    tier: 'core',
    images: [
      '/assets/images/blog-ai-assistant.webp',
      '/media/review-2026/blog-ai-chatbot.webp',
      '/media/review-2026/reception-handoff.webp',
    ],
    name: {
      bs: 'AI prodajni asistent',
      en: 'AI Sales Assistant (AI Concierge)',
      de: 'KI-Verkaufsassistent (AI Concierge)',
    },
    turnaround: { bs: '5–10 radnih dana', en: '5–10 business days', de: '5–10 Werktage' },
    billingLabel: { bs: 'Jednokratna implementacija (+ opcionalno održavanje)', en: 'One-time AI assistant deployment (optional care)', de: 'Einmalige KI-Assistent-Einrichtung (Wartung optional)' },
    productType: {
      bs: 'Softver i digitalni paketi > AI sistemi > AI prodajni asistent za web stranicu',
      en: 'Software & Digital Packages > AI Systems > AI Website Sales & Enquiry Assistant',
      de: 'Software & Digitale Pakete > KI-Systeme > KI-Verkaufs- & Anfrageassistent für Websites',
    },
    gmcTitle: {
      bs: 'Digital X AI prodajni asistent — 24/7 AI Concierge za web stranicu i kvalifikaciju upita',
      en: 'Digital X AI Sales Assistant (AI Concierge) — 24/7 Website Chatbot & Lead Qualifier',
      de: 'Digital X KI-Verkaufsassistent (AI Concierge) — 24/7-Website-Assistent & Lead-Qualifizierung',
    },
    gmcDescription: {
      bs: 'Implementacijski paket za postavljanje AI prodajnog asistenta na vašu web stranicu ili web shop koji 24/7 odgovara isključivo iz vašeg odobrenog cjenovnika, usluga i pravila poslovanja na pet jezika (BS/HR/SR, EN, DE). Uključuje strukturisanje baze znanja, zaštitu od izmišljanja cijena, kvalifikaciju potreba kupca i predaju preglednog sažetka prodajnom timu.',
      en: 'Turnkey AI website sales assistant deployment package by Digital X. Answers visitor questions 24/7 in five languages (BS/HR/SR, English, German) strictly grounded in your approved catalog, pricing and policies. Includes knowledge base structuring, hallucination/price guardrails, structured lead qualification and clean summary handoff to your human team.',
      de: 'Schlüsselfertiges Implementierungspaket für einen KI-Verkaufsassistenten auf Ihrer Website oder im Onlineshop. Beantwortet Besucherfragen 24/7 in fünf Sprachen (Deutsch, Englisch, BKS) strikt anhand Ihrer freigegebenen Preislisten und Regeln – inklusive Wissensstrukturierung, Preis-Schutzregeln, Lead-Qualifizierung und Übergabe an Ihr Team.',
    },
    highlights: {
      bs: [
        'Odgovara kupcima 24/7 na pet jezika isključivo iz vaše odobrene baze ponude',
        'Automatska zaštita od izmišljanja cijena, popusta i neprovjerenih obećanja',
        'Kvalifikuje upit posjetioca i predaje strukturisan sažetak vašem timu',
        'Isporuka za 5–10 radnih dana s testiranim scenarijima i fallback pravilima',
      ],
      en: [
        'Replies 24/7 in five languages strictly from your approved catalog and FAQs',
        'Built-in output guardrails prevent invented prices or unapproved promises',
        'Qualifies visitor needs and delivers structured summaries to your sales team',
        'Deployed in 5–10 business days with tested scenarios and human escalation rules',
      ],
      de: [
        'Antwortet 24/7 in fünf Sprachen strikt auf Basis Ihrer freigegebenen Daten',
        'Integrierte Prüfregeln verhindern erfundene Preise oder falsche Zusagen',
        'Qualifiziert Anfragen und übergibt strukturierte Zusammenfassungen ans Team',
        'Bereitstellung in 5–10 Werktagen inklusive Testszenarien und Übergaberegeln',
      ],
    },
  },
  'application-mvp': {
    slug: 'application-mvp',
    gmcId: 'DX-APP-MVP',
    mpn: 'DX-APP-MVP',
    category: 'web',
    priceMinor: null,
    monthly: false,
    googleProductCategory: '5300',
    isBundle: false,
    billingCode: 'custom_quote',
    tier: 'flagship',
    images: [
      '/assets/images/service-apps.webp',
      '/media/review-2026/blog-apps.webp',
      '/media/review-2026/blog-ai-automation.webp',
    ],
    name: {
      bs: 'Aplikacija po mjeri',
      en: 'Custom Business Application (MVP)',
      de: 'Individuelle Business-App (MVP)',
    },
    turnaround: { bs: 'Po fazama projekta nakon klikabilnog prototipa', en: 'Phased rollout following clickable prototype', de: 'Phasenweise Umsetzung nach klickbarem Prototyp' },
    billingLabel: { bs: 'Individualna procjena po obimu', en: 'Custom scoped milestone estimate', de: 'Individuelle Kalkulation nach Phasen' },
    productType: {
      bs: 'Softver i digitalni paketi > Web i E-commerce > Poslovna web aplikacija po mjeri (MVP)',
      en: 'Software & Digital Packages > Web & E-commerce > Custom Business Web Application (MVP)',
      de: 'Software & Digitale Pakete > Web & E-Commerce > Individuelle Business-Web-App (MVP)',
    },
    gmcDescription: {
      bs: 'Razvoj poslovne web aplikacije po mjeri u fazama: mapiranje uloga i glavnog operativnog toka, klikabilni prototip ekrana i MVP implementacija za desktop i mobilne uređaje.',
      en: 'Phased custom business web application development: user-role and workflow mapping, interactive screen prototype and responsive MVP implementation.',
      de: 'Phasenweise Entwicklung individueller Business-Web-Applikationen: Rollen- und Prozessanalyse, klickbarer Prototyp und responsive MVP-Umsetzung.',
    },
    highlights: {
      bs: [
        'Mapiranje korisničkih uloga, prava pristupa i glavnog operativnog toka',
        'Klikabilni prototip ekrana prije početka razvoja baze i koda',
        'Responzivna web aplikacija za desktop, Android i iOS preglednike',
        'Fazna isporuka s dokumentacijom i integracijama po potrebi',
      ],
      en: [
        'Discovery of user roles, permissions and primary operational workflow',
        'Interactive clickable screen prototype approved before development begins',
        'Responsive web application running across desktop, Android and iOS browsers',
        'Phased milestone delivery with core documentation and API integrations',
      ],
      de: [
        'Analyse von Nutzerrollen, Berechtigungen und zentralem Geschäftsprozess',
        'Klickbarer Oberflächen-Prototyp zur Abstimmung vor Entwicklungsstart',
        'Responsive Web-Applikation für Desktop-, Android- und iOS-Browser',
        'Phasenweise Auslieferung inklusive Dokumentation und Schnittstellen',
      ],
    },
  },
  'second-brain-os': {
    slug: 'second-brain-os',
    gmcId: 'DX-SECOND-BRAIN',
    mpn: 'DX-SECOND-BRAIN',
    category: 'ai',
    priceMinor: null,
    monthly: false,
    googleProductCategory: '5300',
    isBundle: false,
    billingCode: 'custom_quote',
    tier: 'flagship',
    images: [
      '/assets/images/second-brain-galaxy.webp',
      '/media/review-2026/category-ai.webp',
      '/media/review-2026/blog-ai-automation.webp',
    ],
    name: {
      bs: 'AI Second Brain OS',
      en: 'AI Second Brain OS',
      de: 'AI Second Brain OS',
    },
    turnaround: { bs: 'Po fazama povezivanja izvora i uloga', en: 'Phased deployment by data sources and roles', de: 'Phasenweise Einführung nach Quellen und Rollen' },
    billingLabel: { bs: 'Individualna procjena po obimu izvora', en: 'Custom scoped estimate by data sources', de: 'Individuelle Kalkulation nach Datenquellen' },
    productType: {
      bs: 'Softver i digitalni paketi > AI sistemi > Privatna baza znanja AI Second Brain OS',
      en: 'Software & Digital Packages > AI Systems > Private Enterprise AI Knowledge Base',
      de: 'Software & Digitale Pakete > KI-Systeme > Private Unternehmens-Wissensbasis (AI Second Brain)',
    },
    gmcDescription: {
      bs: 'Privatna poslovna baza znanja s Co-Pilot asistentom, odobrenim internim dokumentima, citiranim izvorima i kontrolom pristupa po ulogama.',
      en: 'Private company knowledge base with a Co-Pilot assistant, approved internal document retrieval, exact source citations and role-based access control.',
      de: 'Private Unternehmens-Wissensdatenbank mit Co-Pilot-Assistent, freigegebenen internen Dokumenten, Quellenzitaten und rollenbasierten Zugriffsrechten.',
    },
    highlights: {
      bs: [
        'Privatna pretraga odobrenih internih dokumenata, procedura i ponuda',
        'Kontrola pristupa po timovima i ulogama — strogo odvojeno od javnog weba',
        'Svaki odgovor sadrži direktan citat i referencu na izvorni dokument',
        'Kontrolisane komande i jasna granica šta sistem smije izvršiti',
      ],
      en: [
        'Private retrieval across approved SOPs, contracts and internal playbooks',
        'Role-based access controls strictly isolated from any public chatbot',
        'Every answer cites the exact underlying source document for verification',
        'Explicit permission boundaries governing all assistant actions',
      ],
      de: [
        'Private Suche über freigegebene SOPs, Richtlinien und Projektdokumente',
        'Rollenbasierte Zugriffsrechte — strikt getrennt vom öffentlichen Web-Bot',
        'Jede Antwort liefert ein direktes Zitat samt Verweis auf das Quelldokument',
        'Klare Berechtigungsgrenzen für alle erlaubten KI-Aktionen',
      ],
    },
  },
});

export const GMC_PRICED_SLUGS = Object.freeze(
  Object.keys(GMC_PRODUCTS).filter((slug) => GMC_PRODUCTS[slug].priceMinor !== null),
);

export function findGmcProductBySkuOrSlug(query) {
  if (!query) return null;
  const normalized = String(query).trim();
  if (GMC_PRODUCTS[normalized]) return GMC_PRODUCTS[normalized];
  const upper = normalized.toUpperCase();
  return Object.values(GMC_PRODUCTS).find((item) => item.gmcId === upper || item.mpn === upper) || null;
}

export function productDetailsForLocale(productId, locale = 'en') {
  const meta = GMC_PRODUCTS[productId];
  if (!meta) return [];
  const labels = locale === 'bs'
    ? ['Isporuka i obim', 'Način isporuke', 'Planirani rok', 'Model obračuna', 'Podržani jezici', 'Vlasništvo i predaja']
    : locale === 'de'
      ? ['Lieferung & Umfang', 'Bereitstellungsart', 'Geplanter Zeitrahmen', 'Abrechnungsmodell', 'Unterstützte Sprachen', 'Eigentum & Übergabe']
      : ['Delivery & Scope', 'Delivery Format', 'Planned Turnaround', 'Billing Model', 'Supported Languages', 'Ownership & Handover'];
  return [
    { section: labels[0], name: labels[1], value: DELIVERY_FORMAT[locale] },
    { section: labels[0], name: labels[2], value: meta.turnaround[locale] },
    { section: labels[0], name: labels[3], value: meta.billingLabel[locale] },
    { section: labels[0], name: labels[4], value: LANGS_VALUE[locale] },
    { section: labels[0], name: labels[5], value: OWNERSHIP_VALUE[locale] },
  ];
}
