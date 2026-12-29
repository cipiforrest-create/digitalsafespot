import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { writeGeneratedFile } from '../write-generated-file.mjs';
import { dirname } from 'node:path';
import { load } from 'cheerio';
import { withEuro } from '../localize-pages.mjs';
import { BUSINESS_GEO, DIGITAL_SHIPPING_DETAILS, GBP_MAP_URL, LOCAL_BUSINESS_ID, LOCAL_BUSINESS_IMAGE, ORGANIZATION_KNOWS_ABOUT, ROBOTS_INDEX_CONTENT, SAME_AS, SERVICE_COUNTRIES, SOCIAL_PROFILES, SPEAKABLE_SPEC, WHATSAPP_URL, merchantReturnPolicy } from '../../lib/entity-profile.mjs';
import { localizedServices } from './localized-services.mjs';
import { localizedGuides } from './localized-guides.mjs';

const origin = 'https://digital-x-marketing.com';
const published = '2026-11-21';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = html => String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const smallVariant = src => { const s = String(src).replace(/\.webp$/, '-768.webp'); return s !== src && existsSync('.' + s) ? s : null; };
// Some legacy headings contain &amp;. Escape the visible label once and keep the original slug for inbound links.
const sectionLabel = heading => esc(String(heading).replace(/&amp;/g, '&'));
const slugify = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'dj').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const gtmHead = `<!-- Consent Mode v2 default (before GTM) --><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500});try{var c=localStorage.getItem('dx-consent');if(c==='granted'||c==='all'){gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});}else if(c==='analytics'){gtag('consent','update',{analytics_storage:'granted'});}}catch(e){}</script><script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var done=false;function go(){if(done)return;done=true;var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);}['pointerdown','keydown','touchstart','scroll'].forEach(function(e){w.addEventListener(e,go,{once:true,passive:true});});w.addEventListener('load',function(){setTimeout(go,2500);});})(window,document,'script','dataLayer','GTM-5JT2X695');</script><script src="/js/consent.js" defer></script>`;
const gtmBody = `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-5JT2X695" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`;

const digitalShipping = DIGITAL_SHIPPING_DETAILS;
const buildOrganization = (lang) => ({
  '@type': 'Organization',
  '@id': origin + '/#organization',
  name: 'Digital X',
  legalName: 'Digital X Marketing',
  url: origin + '/',
  email: 'marketing@digital-x-marketing.com',
  telephone: '+387644383566',
  logo: origin + '/assets/icon-512.png',
  image: LOCAL_BUSINESS_IMAGE,
  founder: { '@type': 'Organization', '@id': origin + '/#organization', name: 'Digital X' },
  publishingPrinciples: `${origin}/${lang}/uredjivacka-politika/`,
  hasMerchantReturnPolicy: merchantReturnPolicy(lang),
  sameAs: [...SAME_AS],
  areaServed: [...SERVICE_COUNTRIES],
  knowsLanguage: ['bs', 'hr', 'sr', 'en', 'de'],
  knowsAbout: [...ORGANIZATION_KNOWS_ABOUT],
  address: { '@type': 'PostalAddress', streetAddress: 'Patriotske lige bb', addressLocality: 'Sarajevo', postalCode: '71000', addressCountry: 'BA' },
});
const buildLocalBusiness = () => ({
  '@type': 'LocalBusiness',
  '@id': LOCAL_BUSINESS_ID,
  name: 'Digital X Sarajevo',
  url: origin + '/',
  image: LOCAL_BUSINESS_IMAGE,
  email: 'marketing@digital-x-marketing.com',
  telephone: '+387644383566',
  hasMap: GBP_MAP_URL,
  parentOrganization: { '@id': origin + '/#organization' },
  address: { '@type': 'PostalAddress', streetAddress: 'Patriotske lige bb', addressLocality: 'Sarajevo', postalCode: '71000', addressCountry: 'BA' },
  geo: BUSINESS_GEO,
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '17:00' }],
  priceRange: '199 KM - 3490 KM',
  currenciesAccepted: 'BAM, EUR',
});
const buildWebsite = (lang) => ({
  '@type': 'WebSite',
  '@id': origin + '/#website',
  name: 'Digital X',
  url: origin + '/',
  publisher: { '@id': origin + '/#organization' },
  inLanguage: lang,
});

// The 3D Studio exists in Bosnian only; every language links to the same page.
const bsOnly = href => href === '/3d-proizvodi/' ? ' hreflang="bs"' : '';
const UI = {
  en: {
    skip: 'Skip to content',
    nav: [['/en/usluge/', 'Services'], ['/en/cjenovnik/', 'Price list'], ['/en/projekti/', 'Work'], ['/en/primjeri-web-stranica/', 'Examples'], ['/3d-proizvodi/', '3D Studio'], ['/en/shop/', 'Shop'], ['/en/blog/', 'Blog'], ['/en/usluge/x-signal/', 'Audit'], ['/en/kontakt.html', 'Contact']],
    consult: 'Free consultation',
    audit: 'Free website audit',
    toc: 'On this page',
    faq: 'Frequently asked questions',
    related: 'Related',
    answerLabel: 'SHORT ANSWER',
    byline: 'Prepared and reviewed by',
    teamName: 'Digital X SEO & Web Team',
    methodology: 'Editorial methodology',
    updated: 'updated 21 Nov 2026',
    ctaEyebrow: 'NEXT STEP',
    ctaTitle: 'Want to apply this to your business?',
    ctaBody: 'The free audit checks your existing website. In a free consultation you get a clear first-step proposal — with no obligation.',
    tagline: 'Web. Marketing. Intelligence.',
    blogHeading: 'Guides',
    exploreHeading: 'Explore',
    talkHeading: 'Let’s talk',
    about: 'About us',
    team: 'Team & practices',
    editorial: 'Editorial policy',
    facts: 'Facts about Digital X',
    glossary: 'Glossary (SEO, AEO, GEO, AI)',
    industries: 'Industry solutions',
    sarajevoWeb: 'Web design Sarajevo',
    digitalMarketingSarajevo: 'Digital marketing Sarajevo',
    returns: 'Cancellation & refunds',
    legal: 'Legal information',
    privacy: 'Privacy',
    terms: 'Terms of use',
    cookies: 'Cookies',
    home: 'Home',
    ogLocale: 'en_US',
    offerNote: period => `Starting price, ${period}.`,
  },
  de: {
    skip: 'Zum Inhalt springen',
    nav: [['/de/usluge/', 'Leistungen'], ['/de/cjenovnik/', 'Preisliste'], ['/de/projekti/', 'Projekte'], ['/de/primjeri-web-stranica/', 'Beispiele'], ['/3d-proizvodi/', '3D Studio'], ['/de/shop/', 'Shop'], ['/de/blog/', 'Blog'], ['/de/usluge/x-signal/', 'Analyse'], ['/de/kontakt.html', 'Kontakt']],
    consult: 'Kostenlose Beratung',
    audit: 'Kostenlose Website-Analyse',
    toc: 'Auf dieser Seite',
    faq: 'Häufige Fragen',
    related: 'Verwandte Themen',
    answerLabel: 'KURZE ANTWORT',
    byline: 'Erstellt und geprüft von',
    teamName: 'Digital X SEO- & Web-Team',
    methodology: 'Redaktionsmethodik',
    updated: 'aktualisiert am 21.11.2026',
    ctaEyebrow: 'NÄCHSTER SCHRITT',
    ctaTitle: 'Möchten Sie das für Ihr Unternehmen umsetzen?',
    ctaBody: 'Die kostenlose Analyse prüft Ihre bestehende Website. In der kostenlosen Beratung erhalten Sie einen klaren ersten Schritt — unverbindlich.',
    tagline: 'Web. Marketing. Intelligenz.',
    blogHeading: 'Ratgeber',
    exploreHeading: 'Entdecken',
    talkHeading: 'Kontakt',
    about: 'Über uns',
    team: 'Team & Fachbereiche',
    editorial: 'Redaktionsrichtlinie',
    facts: 'Fakten über Digital X',
    glossary: 'Glossar (SEO, AEO, GEO, KI)',
    industries: 'Branchenlösungen',
    sarajevoWeb: 'Webdesign Sarajevo',
    digitalMarketingSarajevo: 'Digitales Marketing Sarajevo',
    returns: 'Stornierung & Rückerstattung',
    legal: 'Rechtliche Hinweise',
    privacy: 'Datenschutz',
    terms: 'Nutzungsbedingungen',
    cookies: 'Cookies',
    home: 'Startseite',
    ogLocale: 'de_DE',
    offerNote: period => `Einstiegspreis, ${period}.`,
  },
};

const allEntries = [...localizedServices, ...localizedGuides];
export const localizedZnanjePaths = new Set(allEntries.map(e => e.path));

function renderLocalizedPage(entry, lang, localizedRoutes) {
  const u = UI[lang];
  const d = entry[lang];
  const path = entry.path;
  const canonical = `${origin}/${lang}${path}`;
  const bsUrl = `${origin}${path}`;
  const enUrl = `${origin}/en${path}`;
  const deUrl = `${origin}/de${path}`;
  const returnPolicy = merchantReturnPolicy(lang);
  const organization = buildOrganization(lang);
  const localBusiness = buildLocalBusiness();
  const website = buildWebsite(lang);
  const logo = `<a class="brand" href="/${lang}/" aria-label="Digital X ${u.home}"><img class="brand-logo" src="/assets/brand/digital-x-header.webp" width="371" height="96" alt="" role="presentation" decoding="async"></a>`;
  const navLinks = u.nav.map(([h, n]) => `<a class="nav-item" href="${h}"${bsOnly(h)}>${esc(n)}</a>`).join('');
  const header = `<a class="skip" href="#main">${esc(u.skip)}</a><header class="zn-header">${logo}<nav class="zn-nav" aria-label="Main navigation">${navLinks}</nav><nav class="zn-lang" aria-label="Language"><a href="${path}" lang="bs" hreflang="bs">BS</a><a href="/en${path}" lang="en" hreflang="en"${lang === 'en' ? ' aria-current="true"' : ''}>EN</a><a href="/de${path}" lang="de" hreflang="de"${lang === 'de' ? ' aria-current="true"' : ''}>DE</a></nav><a class="zn-consult" href="/${lang}/kontakt.html">${esc(u.consult)} ↗</a><button class="zn-menu" aria-label="Menu" aria-expanded="false" aria-controls="zn-mobile"><span></span><span></span></button></header><nav id="zn-mobile" class="zn-mobile" aria-label="Mobile navigation" hidden>${u.nav.map(([h, n]) => `<a href="${h}"${bsOnly(h)}>${esc(n)}</a>`).join('')}<a href="/${lang}/kontakt.html">${esc(u.consult)}</a></nav>`;
  const footer = `<footer class="zn-footer"><div>${logo}<p>${esc(u.tagline)}</p></div><div><h2>${esc(u.blogHeading)}</h2><a href="/${lang}/blog/">${esc(u.blogHeading)}</a><a href="/pojmovnik/">${esc(u.glossary)}</a></div><div><h2>${esc(u.exploreHeading)}</h2>${u.nav.map(([h, n]) => `<a href="${h}"${bsOnly(h)}>${esc(n)}</a>`).join('')}<a href="/usluge/izrada-web-stranica/sarajevo/">${esc(u.sarajevoWeb)}</a><a href="/${lang}/usluge/digitalni-marketing-sarajevo/">${esc(u.digitalMarketingSarajevo)}</a><a href="/${lang}/industrije/">${esc(u.industries)}</a></div><div><h2>${esc(u.talkHeading)}</h2><a href="mailto:marketing@digital-x-marketing.com">marketing@digital-x-marketing.com</a><a href="tel:+387644383566">+387 64 438 3566</a><a href="${esc(WHATSAPP_URL)}" rel="noopener">WhatsApp</a>${SOCIAL_PROFILES.map((p) => `<a href="${p.url}" rel="noopener">${p.name}</a>`).join('')}<a href="/${lang}/o-nama.html">${esc(u.about)}</a><a href="/${lang}/tim/">${esc(u.team)}</a><a href="/${lang}/uredjivacka-politika/">${esc(u.editorial)}</a><a href="/${lang}/cinjenice/">${esc(u.facts)}</a><a href="/${lang}/otkazivanje-povrat.html">${esc(u.returns)}</a></div><div class="zn-footer-base"><span>© 2026 Digital X Sarajevo</span><a href="/${lang}/privatnost.html">${esc(u.privacy)}</a><a href="/${lang}/uslovi.html">${esc(u.terms)}</a><a href="/${lang}/pravne-informacije.html">${esc(u.legal)}</a><a href="/${lang}/kolacici.html">${esc(u.cookies)}</a></div></footer>`;
  const cta = `<section class="zn-cta"><div><p class="eyebrow">${esc(u.ctaEyebrow)}</p><h2>${esc(u.ctaTitle)}</h2><p>${esc(u.ctaBody)}</p></div><div class="zn-cta-actions"><a class="btn btn-primary" href="/${lang}/kontakt.html">${esc(u.consult)}</a><a class="btn" href="/${lang}/usluge/x-signal/">${esc(u.audit)}</a></div></section>`;

  const pubDate = entry.published || published;
  const modDate = entry.updated || pubDate;
  const [py, pm, pd] = String(modDate).split('-');
  const enMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const updatedText = py && pm && pd
    ? (lang === 'de' ? `aktualisiert am ${pd}.${pm}.${py}` : `updated ${Number(pd)} ${enMonths[Number(pm) - 1]} ${py}`)
    : u.updated;
  const coverSrc = entry.cover || null;
  const coverSmall = coverSrc ? smallVariant(coverSrc) : null;
  const coverHtml = coverSrc && d.cover ? `<figure class="guide-cover"><img src="${coverSrc}"${coverSmall ? ` srcset="${coverSmall} 768w, ${coverSrc} 1536w" sizes="(max-width:760px) 92vw, 1100px"` : ''} width="1536" height="1024" fetchpriority="high" decoding="async" alt="${esc(d.cover.alt)}">${d.cover.caption ? `<figcaption>${esc(d.cover.caption)}</figcaption>` : ''}</figure>` : '';
  const preload = coverSrc ? `<link rel="preload" as="image" href="${coverSrc}"${coverSmall ? ` imagesrcset="${coverSmall} 768w, ${coverSrc} 1536w" imagesizes="(max-width:760px) 92vw, 1100px"` : ''} fetchpriority="high">` : '';
  const ogImg = coverSrc || '/media/znanje/znanje-og.jpg';
  const schemaImages = coverSrc
    ? [{ '@type': 'ImageObject', url: origin + coverSrc, width: 1536, height: 1024 }, ...(entry.diagram ? [{ '@type': 'ImageObject', url: origin + entry.diagram, width: 1200, height: 675 }] : [])]
    : origin + '/media/znanje/znanje-og.jpg';
  const words = strip(d.answer + d.sections.map(s => s[1]).join(' ') + d.faq.flat().join(' ')).split(' ').length;

  let body = '';
  if (entry.hub) {
    const items = localizedGuides.filter(g => g.path.startsWith('/industrije/') && g.path !== '/industrije/');
    const extraSections = d.sections?.length
      ? d.sections.map(([h, html]) => `<section id="${slugify(h)}"><h2>${sectionLabel(h)}</h2>${html}</section>`).join('')
      : '';
    const extraFaq = d.faq?.length
      ? `<section id="pitanja"><h2>${esc(u.faq)}</h2><div class="faq">${d.faq.map(([q, a]) => `<details><summary><h3>${esc(q)}</h3></summary><p>${esc(a)}</p></details>`).join('')}</div></section>`
      : '';
    const hubExtra = extraSections || extraFaq
      ? `<section class="hub-section"><div class="guide-body">${extraSections}${extraFaq}</div></section>`
      : '';
    body = `<section class="hub-hero"><div class="hub-hero-copy"><nav class="crumbs" aria-label="Breadcrumb"><a href="/${lang}/">${esc(u.home)}</a><span>/</span><span>${esc(d.crumbs[0][0])}</span></nav><p class="eyebrow">${esc(d.eyebrow)}</p><h1>${esc(d.h1)}</h1><p class="lead">${esc(d.answer)}</p></div></section><section class="hub-section"><div class="paths">${items.map(item => `<article><h2>${esc(item[lang].crumbs.at(-1)[0])}</h2><p>${esc(item[lang].desc)}</p><a class="btn btn-small" href="/${lang}${item.path}">${lang === 'de' ? 'Ansehen →' : 'Explore →'}</a></article>`).join('')}</div></section>${hubExtra}${cta}`;
  } else {
    const toc = d.sections.map(([h]) => [h, slugify(h)]);
    const trail = [[u.home, `/${lang}/`], ...d.crumbs];
    const extraRelated = d.related.some(([h]) => h.startsWith('/industrije/') || h.startsWith(`/${lang}/industrije/`))
      ? []
      : [[`/${lang}/industrije/`, u.industries]];
    const articles = localizedGuides.filter(g => g.article);
    const artIdx = entry.article ? articles.findIndex(g => g.path === entry.path) : -1;
    const siblingGuides = artIdx >= 0
      ? [1, 2, 3, 4].map(offset => articles[(artIdx + offset) % articles.length])
      : [];
    const moreGuidesHtml = siblingGuides.length
      ? `<h3>${lang === 'de' ? 'Weitere Fachratgeber' : 'More in-depth guides'}</h3><ul class="more">${siblingGuides.map(g => `<li><a href="/${lang}${g.path}">${esc(g[lang].h1)}</a></li>`).join('')}</ul>`
      : '';
    body = `<article class="guide" style="--accent:#9fc4ff"><header class="guide-hero"><nav class="crumbs" aria-label="Breadcrumb">${trail.map(([n, h], i) => i === trail.length - 1 ? `<span>${esc(n)}</span>` : `<a href="${h}">${esc(n)}</a><span>/</span>`).join('')}</nav><p class="eyebrow">${esc(d.eyebrow)}</p><h1>${esc(d.h1)}</h1><p class="guide-meta">${esc(u.byline)}: <a href="/${lang}/tim/">${esc(u.teamName)}</a> · <a href="/${lang}/uredjivacka-politika/">${esc(u.methodology)}</a> · <time datetime="${modDate}">${esc(updatedText)}</time></p><div class="hub-actions"><a class="btn btn-primary" href="/${lang}/kontakt.html">${esc(u.consult)}</a><a class="btn" href="/${lang}/usluge/x-signal/">${esc(u.audit)}</a></div>${coverHtml}</header><div class="guide-layout"><aside class="guide-toc" aria-label="${esc(u.toc)}"><h2>${esc(u.toc)}</h2><ol>${toc.map(([h, id]) => `<li><a href="#${id}">${sectionLabel(h)}</a></li>`).join('')}<li><a href="#pitanja">${esc(u.faq)}</a></li></ol></aside><div class="guide-body"><div class="answer"><p class="eyebrow">${esc(u.answerLabel)}</p><p>${esc(d.answer)}</p></div>${d.sections.map(([h, html]) => `<section id="${slugify(h)}"><h2>${sectionLabel(h)}</h2>${html}</section>`).join('')}<section id="pitanja"><h2>${esc(u.faq)}</h2><div class="faq">${d.faq.map(([q, a]) => `<details><summary><h3>${esc(q)}</h3></summary><p>${esc(a)}</p></details>`).join('')}</div></section><section class="related"><h2>${esc(u.related)}</h2><div class="related-grid">${[...d.related, ...extraRelated].map(([h, n]) => `<a href="${h}">${esc(n)}<span aria-hidden="true">→</span></a>`).join('')}</div>${moreGuidesHtml}</section></div></div></article>${cta}`;
  }

  const crumbs = { '@type': 'BreadcrumbList', itemListElement: [[u.home, `/${lang}/`], ...d.crumbs].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: origin + (p.startsWith(`/${lang}/`) ? p : `/${lang}${p}`) })) };
  const faqNode = d.faq?.length ? [{ '@type': 'FAQPage', mainEntity: d.faq.map(([q, a]) => ({ '@type': 'Question', name: withEuro(q, lang), acceptedAnswer: { '@type': 'Answer', text: withEuro(a, lang) } })) }] : [];
  const isoDateTime = d => (/^\d{4}-\d{2}-\d{2}$/.test(String(d)) ? `${d}T09:00:00+01:00` : String(d));
  const mainNode = entry.hub
    ? { '@type': 'CollectionPage', '@id': canonical + '#hub', url: canonical, name: d.h1, description: d.desc, inLanguage: lang, dateModified: modDate, isPartOf: { '@id': origin + '/#website' }, publisher: { '@id': origin + '/#organization' }, speakable: SPEAKABLE_SPEC }
    : entry.article
    ? { '@type': 'Article', '@id': canonical + '#article', headline: d.h1, description: d.desc, inLanguage: lang, datePublished: pubDate, dateModified: modDate, wordCount: words, keywords: d.keywords.join(', '), mainEntityOfPage: canonical, image: schemaImages, author: { '@id': origin + '/#organization' }, publisher: { '@id': origin + '/#organization' }, publishingPrinciples: `${origin}/${lang}/uredjivacka-politika/`, isPartOf: { '@id': origin + '/#website' } }
    : entry.profilePage
    ? { '@type': 'ProfilePage', '@id': canonical + '#profile', url: canonical, name: d.h1, description: d.desc, inLanguage: lang, dateModified: isoDateTime(modDate), isPartOf: { '@id': origin + '/#website' }, mainEntity: { '@id': origin + '/#organization' }, speakable: SPEAKABLE_SPEC }
    : entry.about
    ? { '@type': 'AboutPage', '@id': canonical + '#about', url: canonical, name: d.h1, description: d.desc, inLanguage: lang, dateModified: modDate, isPartOf: { '@id': origin + '/#website' }, about: { '@id': origin + '/#organization' }, mainEntity: { '@id': origin + '/#organization' }, speakable: SPEAKABLE_SPEC }
    : { '@type': 'Service', '@id': canonical + '#service', name: d.serviceName, serviceType: entry.serviceType, description: d.desc, url: canonical, provider: { '@id': origin + '/#organization' }, areaServed: entry.areaServed, offers: entry.offers.map(([name, price, period]) => ({ '@type': 'Offer', name, url: canonical, price, priceCurrency: 'BAM', availability: 'https://schema.org/InStock', shippingDetails: digitalShipping, hasMerchantReturnPolicy: returnPolicy, ...(period ? { description: u.offerNote(period) } : {}) })) };
  const webPageNode = (entry.hub || entry.profilePage || entry.about)
    ? []
    : [{ '@type': 'WebPage', '@id': canonical + '#page', url: canonical, name: d.title, description: d.desc, inLanguage: lang, dateModified: modDate, isPartOf: { '@id': origin + '/#website' }, about: { '@id': origin + '/#organization' }, speakable: SPEAKABLE_SPEC }];

  const rawHtml = `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8">${gtmHead}<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="${ROBOTS_INDEX_CONTENT}"><meta name="theme-color" content="#050608"><title>${esc(d.title)}</title><meta name="description" content="${esc(d.desc)}"><meta name="keywords" content="${esc(d.keywords.join(', '))}"><link rel="canonical" href="${canonical}"><link rel="alternate" hreflang="bs" href="${bsUrl}"><link rel="alternate" hreflang="en" href="${enUrl}"><link rel="alternate" hreflang="de" href="${deUrl}"><link rel="alternate" hreflang="x-default" href="${bsUrl}"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="preload" href="/assets/fonts/inter-400-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/fonts/inter-400-latin-ext.woff2" as="font" type="font/woff2" crossorigin>${preload}<link rel="stylesheet" href="/css/fonts.css"><link rel="stylesheet" href="/znanje/assets/znanje.css"><meta property="og:type" content="${entry.article ? 'article' : 'website'}"><meta property="og:site_name" content="Digital X Sarajevo"><meta property="og:locale" content="${u.ogLocale}"><meta property="og:title" content="${esc(d.title)}"><meta property="og:description" content="${esc(d.desc)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${origin}${ogImg}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${origin}${ogImg}"><script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [organization, localBusiness, website, ...webPageNode, mainNode, crumbs, ...faqNode] }).replace(/</g, '\\u003c')}</script></head><body class="${entry.hub ? 'is-hub' : 'is-guide'}">${gtmBody}${header}<main id="main">${body}</main>${footer}<script src="/znanje/assets/site.js" defer></script></body></html>`;
  return finalizeLocalizedHtml(rawHtml, lang, localizedRoutes);
}
function finalizeLocalizedHtml(rawHtml, lang, localizedRoutes) {
  const $ = load(rawHtml, { scriptingEnabled: false });
  $('body').find('*').contents().filter((_, node) => node.type === 'text' && !$(node).parents('script,style,svg,code,pre').length).each((_, node) => {
    node.data = withEuro(node.data, lang);
  });
  $('a[href^="/"]').each((_, node) => {
    const href = $(node).attr('href');
    if (!href || $(node).closest('.zn-lang').length) return;
    const [clean, hash] = href.split('#');
    const suffix = hash ? `#${hash}` : '';
    if (clean === '/usluge/izrada-web-stranica/') { $(node).attr('href', `/${lang}/landing-web.html${suffix}`); return; }
    if (clean.startsWith(`/${lang}/`)) return;
    if (localizedRoutes.has(clean) || localizedZnanjePaths.has(clean) || ['/privatnost.html', '/uslovi.html', '/kolacici.html', '/pravne-informacije.html', '/otkazivanje-povrat.html'].includes(clean)) {
      $(node).attr('href', `/${lang}${clean}${suffix}`);
    }
  });
  return $.html();
}

export function publishLocalizedZnanje(localizedRoutes) {
  const publishedUrls = [];
  for (const entry of allEntries) {
    for (const lang of ['en', 'de']) {
      const outFile = `public/${lang}${entry.path}index.html`;
      mkdirSync(dirname(outFile), { recursive: true });
      writeGeneratedFile(outFile, renderLocalizedPage(entry, lang, localizedRoutes));
      publishedUrls.push(`${origin}/${lang}${entry.path}`);
    }
    const bsFile = `public${entry.path}index.html`;
    if (existsSync(bsFile)) {
      const $ = load(readFileSync(bsFile, 'utf8'), { scriptingEnabled: false });
      $('link[rel="alternate"][hreflang]').remove();
      for (const [code, href] of [['bs', `${origin}${entry.path}`], ['en', `${origin}/en${entry.path}`], ['de', `${origin}/de${entry.path}`], ['x-default', `${origin}${entry.path}`]]) {
        $('head').append(`<link rel="alternate" hreflang="${code}" href="${href}">`);
      }
      $('.zn-lang a[lang="en"]').attr('href', `/en${entry.path}`);
      $('.zn-lang a[lang="de"]').attr('href', `/de${entry.path}`);
      writeGeneratedFile(bsFile, $.html());
    }
  }
  const articles = localizedGuides.filter(g => g.article);
  for (const lang of ['en', 'de']) {
    const blogFile = `public/${lang}/blog/index.html`;
    if (!existsSync(blogFile)) continue;
    const $ = load(readFileSync(blogFile, 'utf8'), { scriptingEnabled: false });
    if (!$('#in-depth-guides').length && $('#strategy').length) {
      const heading = lang === 'de' ? 'Vertiefende SEO-, KI- &amp; Performance-Ratgeber.' : 'In-depth SEO, AI &amp; performance guides.';
      const links = [
        ...articles.map(g => [`/${lang}${g.path}`, g[lang].crumbs.at(-1)[0]]),
        [`/${lang}/industrije/`, UI[lang].industries],
        [`/${lang}/usluge/seo-aeo-geo-cijena/`, lang === 'de' ? 'SEO-, GEO- & AEO-Preise' : 'SEO, GEO & AEO pricing'],
        [`/${lang}/usluge/lokalni-seo-sarajevo/`, lang === 'de' ? 'Lokales SEO Sarajevo' : 'Local SEO Sarajevo'],
        [`/${lang}/usluge/digitalni-marketing-sarajevo/`, lang === 'de' ? 'Digitales Marketing Sarajevo' : 'Digital marketing Sarajevo'],
      ].map(([href, label]) => `<a class="text-link" href="${href}">${esc(label)} <span aria-hidden="true">↗</span></a>`).join('');
      $('#strategy').before(`<section class="visual-section deep-links" id="in-depth-guides"><h2>${heading}</h2><div class="service-links">${links}</div></section>`);
      writeGeneratedFile(blogFile, $.html());
    }
  }
  console.log(`Localized ${allEntries.length} high-intent knowledge/service pages into EN and DE (${publishedUrls.length} URLs).`);
  return publishedUrls;
}
