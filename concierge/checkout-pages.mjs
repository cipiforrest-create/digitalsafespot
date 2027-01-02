import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { writeGeneratedFile } from './write-generated-file.mjs';
import {
  CATEGORY_LABELS,
  GMC_PRICED_SLUGS,
  GMC_PRODUCTS,
  SITE_ORIGIN,
  formatDisplayBam,
  formatDisplayEur,
  minorToBamMajor,
  minorToEurMajor,
} from '../lib/gmc-catalog.mjs';

function esc(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const CATALOG_CLIENT_JSON = JSON.stringify(
  GMC_PRICED_SLUGS.map((slug) => {
    const item = GMC_PRODUCTS[slug];
    return {
      slug: item.slug,
      sku: item.gmcId,
      mpn: item.mpn,
      category: item.category,
      priceMinor: item.priceMinor,
      bam: minorToBamMajor(item.priceMinor),
      eur: minorToEurMajor(item.priceMinor),
      bamDisplay: formatDisplayBam(item.priceMinor),
      eurDisplayEn: formatDisplayEur(item.priceMinor, 'en'),
      eurDisplayDe: formatDisplayEur(item.priceMinor, 'de'),
      image: item.images[0],
      name: item.name,
      turnaround: item.turnaround,
      billingLabel: item.billingLabel,
      highlights: item.highlights,
    };
  }),
).replaceAll('<', '\\u003c');

const COPY = {
  bs: {
    lang: 'bs',
    prefix: '',
    title: 'Online narudžba paketa | Digital X Shop',
    desc: 'Direktna online narudžba Digital X paketa uz fiksnu cijenu, digitalnu isporuku 0,00 KM i plaćanje po predračunu (virman / IBAN).',
    homeLabel: 'Početna',
    shopLabel: 'Shop',
    pricingLabel: 'Cjenovnik',
    contactLabel: 'Kontakt',
    eyebrow: 'DIGITAL X SHOP · DIREKTNA ONLINE NARUDŽBA',
    h1: 'Pregled i potvrda narudžbe',
    lead: 'Odaberite ili potvrdite paket, unesite podatke za predračun i završite narudžbu bez skrivenih troškova dostave.',
    summaryHeading: '1. Odabrani paket i obračun',
    selectLabel: 'Odabrani Digital X paket',
    skuLabel: 'Šifra / MPN',
    turnaroundLabel: 'Planirana isporuka',
    billingTypeLabel: 'Model obračuna',
    subtotalLabel: 'Cijena paketa',
    shippingLabel: 'Digitalna isporuka',
    shippingFree: '0,00 KM (0,00 €)',
    totalLabel: 'Ukupno za uplatu',
    pegNote: 'Fiksni kurs Centralne banke BiH: 1 EUR = 1,95583 KM. Nema troškova fizičke dostave.',
    productPageLink: 'Pogledaj detalje paketa →',
    formHeading: '2. Podaci kupca i način plaćanja',
    nameLabel: 'Ime i prezime *',
    companyLabel: 'Naziv firme i ID/PDV broj (opcionalno za pravna lica)',
    emailLabel: 'E-mail za dostavu predračuna i potvrde *',
    phoneLabel: 'Telefon / WhatsApp *',
    streetLabel: 'Adresa (ulica i broj) *',
    cityLabel: 'Grad *',
    postalLabel: 'Poštanski broj *',
    countryLabel: 'Država *',
    paymentHeading: 'Način plaćanja',
    paymentBank: 'Bankovna uplata po predračunu (Virman / IBAN / SEPA) — zvanični predračun stiže na e-mail bez automatskog tereta kartice',
    notesLabel: 'Domena ili kratka napomena za projekat (opcionalno)',
    consentText: 'Prihvatam uslove narudžbe i upoznat/a sam s pravilima u dokumentima',
    returnLabel: 'Otkazivanje i povrat (15 dana)',
    legalLabel: 'Pravne informacije',
    privacyLabel: 'Politika privatnosti',
    submitBtn: 'Potvrdi narudžbu →',
    submitting: 'Slanje narudžbe…',
    successTitle: 'Narudžba je evidentirana',
    successLead: 'Sačuvajte broj narudžbe ispod. Naš tim šalje zvanični predračun i plan početka rada na vaš e-mail u roku od 1 radnog dana.',
    orderRefLabel: 'Broj narudžbe',
    printBtn: 'Ispiši / sačuvaj potvrdu (PDF)',
    mailBackupBtn: 'Pošalji kopiju e-mailom',
    footerRights: '© 2026 Digital X Sarajevo · Patriotske lige bb, 71000 Sarajevo, BiH',
    termsLabel: 'Uslovi korištenja',
  },
  en: {
    lang: 'en',
    prefix: '/en',
    title: 'Direct Package Checkout | Digital X Shop',
    desc: 'Complete your Digital X package order online with published fixed pricing, €0.00 electronic delivery and official IBAN/SEPA invoice payment.',
    homeLabel: 'Home',
    shopLabel: 'Shop',
    pricingLabel: 'Pricing',
    contactLabel: 'Contact',
    eyebrow: 'DIGITAL X SHOP · DIRECT ONLINE CHECKOUT',
    h1: 'Order review & checkout',
    lead: 'Confirm your selected package, enter your billing details and place your order with €0.00 digital delivery and transparent terms.',
    summaryHeading: '1. Selected package & order summary',
    selectLabel: 'Selected Digital X package',
    skuLabel: 'SKU / MPN',
    turnaroundLabel: 'Planned turnaround',
    billingTypeLabel: 'Billing model',
    subtotalLabel: 'Package price',
    shippingLabel: 'Electronic digital delivery',
    shippingFree: '€0.00 (0.00 BAM)',
    totalLabel: 'Total due',
    pegNote: 'Statutory currency board rate: 1 EUR = 1.95583 BAM. Zero shipping or handling fees.',
    productPageLink: 'View full package page →',
    formHeading: '2. Billing details & payment method',
    nameLabel: 'Full name *',
    companyLabel: 'Company name & VAT/Tax ID (optional for B2B)',
    emailLabel: 'Email for invoice & order confirmation *',
    phoneLabel: 'Phone / WhatsApp *',
    streetLabel: 'Street address *',
    cityLabel: 'City *',
    postalLabel: 'Postal / ZIP code *',
    countryLabel: 'Country *',
    paymentHeading: 'Payment method',
    paymentBank: 'Bank Transfer / Official Pro-forma Invoice (SEPA / IBAN / SWIFT) — invoice issued by email with zero instant card charge',
    notesLabel: 'Website domain or project notes (optional)',
    consentText: 'I confirm this order request and acknowledge the terms in our',
    returnLabel: 'Cancellation & Returns Policy (15 days)',
    legalLabel: 'Legal Notice',
    privacyLabel: 'Privacy Policy',
    submitBtn: 'Place Order →',
    submitting: 'Submitting order…',
    successTitle: 'Your order is recorded',
    successLead: 'Keep your order reference below. Our team issues your official invoice and onboarding schedule by email within 1 business day.',
    orderRefLabel: 'Order reference',
    printBtn: 'Print / Save Confirmation (PDF)',
    mailBackupBtn: 'Send copy via email client',
    footerRights: '© 2026 Digital X Sarajevo · Patriotske lige bb, 71000 Sarajevo, Bosnia & Herzegovina',
    termsLabel: 'Terms of Use',
  },
  de: {
    lang: 'de',
    prefix: '/de',
    title: 'Direkte Paket-Bestellung | Digital X Shop',
    desc: 'Bestellen Sie Ihr Digital X Leistungspaket direkt online zum Festpreis mit 0,00 € digitaler Bereitstellung und Zahlung per SEPA/IBAN-Rechnung.',
    homeLabel: 'Startseite',
    shopLabel: 'Shop',
    pricingLabel: 'Preise',
    contactLabel: 'Kontakt',
    eyebrow: 'DIGITAL X SHOP · DIREKTER ONLINE-CHECKOUT',
    h1: 'Bestellübersicht & Abschluss',
    lead: 'Prüfen Sie Ihr gewähltes Paket, geben Sie Ihre Rechnungsdaten ein und schließen Sie die Bestellung mit 0,00 € digitaler Lieferung ab.',
    summaryHeading: '1. Gewähltes Paket & Preisübersicht',
    selectLabel: 'Gewähltes Digital X Paket',
    skuLabel: 'Artikel-Nr. / MPN',
    turnaroundLabel: 'Geplanter Zeitrahmen',
    billingTypeLabel: 'Abrechnungsmodell',
    subtotalLabel: 'Paketpreis',
    shippingLabel: 'Digitale Bereitstellung',
    shippingFree: '0,00 € (0,00 KM)',
    totalLabel: 'Gesamtbetrag',
    pegNote: 'Fester Währungskurs: 1 EUR = 1,95583 KM. Keine Versand- oder Zusatzgebühren.',
    productPageLink: 'Zur vollständigen Paketseite →',
    formHeading: '2. Rechnungsangaben & Zahlungsart',
    nameLabel: 'Vor- und Nachname *',
    companyLabel: 'Firmenname & USt-IdNr. (optional für Unternehmen)',
    emailLabel: 'E-Mail für Rechnung & Bestellbestätigung *',
    phoneLabel: 'Telefon / WhatsApp *',
    streetLabel: 'Straße und Hausnummer *',
    cityLabel: 'Ort *',
    postalLabel: 'Postleitzahl *',
    countryLabel: 'Land *',
    paymentHeading: 'Zahlungsart',
    paymentBank: 'Banküberweisung / Proforma-Rechnung (SEPA / IBAN) — offizielle Rechnung per E-Mail ohne sofortige Kartenbelastung',
    notesLabel: 'Domain oder kurze Projektnotiz (optional)',
    consentText: 'Ich bestätige diese Bestellung und akzeptiere die Regelungen gemäß',
    returnLabel: 'Stornierung & Widerruf (15 Tage)',
    legalLabel: 'Rechtliche Hinweise',
    privacyLabel: 'Datenschutz',
    submitBtn: 'Bestellung absenden →',
    submitting: 'Bestellung wird gesendet…',
    successTitle: 'Ihre Bestellung wurde erfasst',
    successLead: 'Bitte speichern Sie Ihre Bestellnummer. Sie erhalten die offizielle Rechnung und den Startplan innerhalb von 1 Werktag per E-Mail.',
    orderRefLabel: 'Bestellnummer',
    printBtn: 'Bestätigung drucken / als PDF speichern',
    mailBackupBtn: 'Kopie per E-Mail senden',
    footerRights: '© 2026 Digital X Sarajevo · Patriotske lige bb, 71000 Sarajevo, Bosnien & Herzegowina',
    termsLabel: 'Nutzungsbedingungen',
  },
};

const COUNTRIES = [
  ['BA', 'Bosnia & Herzegovina / Bosna i Hercegovina'],
  ['DE', 'Germany / Deutschland'],
  ['AT', 'Austria / Österreich'],
  ['CH', 'Switzerland / Schweiz'],
  ['HR', 'Croatia / Hrvatska'],
  ['SI', 'Slovenia / Slovenija'],
  ['RS', 'Serbia / Srbija'],
  ['ME', 'Montenegro / Crna Gora'],
  ['IE', 'Ireland'],
  ['NL', 'Netherlands'],
  ['BE', 'Belgium'],
  ['LU', 'Luxembourg'],
  ['FR', 'France'],
  ['IT', 'Italy'],
  ['ES', 'Spain'],
  ['PT', 'Portugal'],
  ['FI', 'Finland'],
  ['SK', 'Slovakia'],
  ['EE', 'Estonia'],
  ['LV', 'Latvia'],
  ['LT', 'Lithuania'],
  ['SE', 'Sweden'],
  ['DK', 'Denmark'],
  ['NO', 'Norway'],
  ['GB', 'United Kingdom'],
  ['US', 'United States'],
  ['CA', 'Canada'],
  ['AU', 'Australia'],
];

function renderCheckoutHtml(locale) {
  const c = COPY[locale];
  const canonical = `${SITE_ORIGIN}${c.prefix}/checkout/`;
  const defaultProduct = GMC_PRODUCTS['smart-website-launch'];
  const defaultPrice = locale === 'bs'
    ? `${formatDisplayBam(defaultProduct.priceMinor)} (${formatDisplayEur(defaultProduct.priceMinor, 'en')})`
    : `${formatDisplayEur(defaultProduct.priceMinor, locale)} (${formatDisplayBam(defaultProduct.priceMinor)})`;
  const defaultCountry = locale === 'de' ? 'DE' : locale === 'bs' ? 'BA' : 'DE';

  const optionsMarkup = GMC_PRICED_SLUGS.map((slug) => {
    const item = GMC_PRODUCTS[slug];
    const priceLabel = locale === 'bs'
      ? formatDisplayBam(item.priceMinor)
      : formatDisplayEur(item.priceMinor, locale);
    const catName = CATEGORY_LABELS[item.category]?.[locale] || item.category;
    return `<option value="${esc(item.gmcId)}"${slug === 'smart-website-launch' ? ' selected' : ''}>${esc(item.name[locale])} — ${esc(priceLabel)} (${esc(catName)})</option>`;
  }).join('');

  const countryOptions = COUNTRIES.map(([code, label]) => (
    `<option value="${code}"${code === defaultCountry ? ' selected' : ''}>${esc(label)}</option>`
  )).join('');

  return `<!DOCTYPE html>
<html lang="${c.lang}">
<head>
<meta charset="UTF-8">
<!-- Consent Mode v2 default (before GTM) --><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500});try{if(localStorage.getItem('dx-consent')==='granted'){gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});}}catch(e){}</script>
<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var done=false;function go(){if(done)return;done=true;var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);}['pointerdown','keydown','touchstart','scroll'].forEach(function(e){w.addEventListener(e,go,{once:true,passive:true});});w.addEventListener('load',function(){setTimeout(go,2500);});})(window,document,'script','dataLayer','GTM-5JT2X695');</script>
<!-- End Google Tag Manager -->
<script src="/js/consent.js" defer></script>
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex,follow">
<title>${esc(c.title)}</title>
<meta name="description" content="${esc(c.desc)}">
<link rel="canonical" href="${canonical}">
<meta property="og:url" content="${canonical}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(c.title)}">
<meta property="og:description" content="${esc(c.desc)}">
<meta property="og:image" content="${SITE_ORIGIN}/media/review-2026/product-smart-website-launch.webp">
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
<link rel="stylesheet" href="/css/fonts.css">
<style>
:root{color-scheme:dark;--bg:#05070b;--panel:#0c1018;--border:rgba(255,255,255,.13);--text:#f3f6fb;--muted:rgba(243,246,251,.72);--accent:#dbe7ff}
*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,-apple-system,sans-serif;background:var(--bg);color:var(--text);line-height:1.6}
a{color:inherit}
.chk-header{max-width:1160px;margin:0 auto;padding:20px 24px;display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid var(--border)}
.chk-brand{font-weight:700;letter-spacing:.08em;text-decoration:none}
.chk-nav{display:flex;flex-wrap:wrap;gap:18px;font-size:.92rem}
.chk-nav a{text-decoration:none;opacity:.84}.chk-nav a:hover{opacity:1;text-decoration:underline}
.chk-main{max-width:1160px;margin:0 auto;padding:44px 24px 72px}
.chk-eyebrow{font-size:.76rem;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin:0 0 8px}
h1{margin:0 0 10px;font-size:clamp(1.9rem,4vw,2.8rem);line-height:1.1}
.chk-lead{margin:0 0 32px;max-width:72ch;color:var(--muted)}
.chk-grid{display:grid;grid-template-columns:.95fr 1.05fr;gap:24px;align-items:start}
.chk-card{background:var(--panel);border:1px solid var(--border);border-radius:20px;padding:26px}
.chk-card h2{margin:0 0 18px;font-size:1.2rem}
.chk-preview{display:flex;gap:16px;align-items:center;margin:16px 0;padding:14px;border-radius:14px;background:rgba(255,255,255,.03);border:1px solid var(--border)}
.chk-preview img{width:96px;height:64px;object-fit:cover;border-radius:10px;flex-shrink:0}
.chk-preview h3{margin:0 0 4px;font-size:1.02rem}
.chk-preview p{margin:0;font-size:.84rem;color:var(--muted)}
.chk-lines{margin:16px 0;padding:0;list-style:none;display:grid;gap:10px;font-size:.93rem}
.chk-lines li{display:flex;justify-content:space-between;gap:12px;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,.08)}
.chk-lines li.total{font-size:1.12rem;font-weight:700;border-bottom:0;padding-top:4px}
.chk-highlights{margin:12px 0 14px;padding-left:18px;font-size:.88rem;color:var(--muted);display:grid;gap:6px}
.chk-note{font-size:.82rem;color:var(--muted);margin:10px 0 0}
.chk-field{display:grid;gap:6px;margin-bottom:14px}
.chk-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
label{font-size:.88rem;font-weight:500}
input,select,textarea{width:100%;padding:11px 13px;border-radius:11px;border:1px solid var(--border);background:#070a10;color:var(--text);font:inherit}
.chk-pay{padding:13px 14px;border-radius:12px;border:1px solid var(--border);background:rgba(255,255,255,.03);display:flex;gap:10px;align-items:flex-start;margin:8px 0 16px;font-size:.9rem}
.chk-pay input{width:auto;margin-top:4px}
.chk-consent{display:flex;gap:10px;align-items:flex-start;font-size:.85rem;color:var(--muted);margin:14px 0 18px}
.chk-consent input{width:auto;margin-top:4px}
.chk-btn{width:100%;padding:14px 20px;border-radius:999px;border:1px solid #f3f6fb;background:#f3f6fb;color:#05070b;font:inherit;font-weight:700;cursor:pointer}
.chk-btn-sec{display:inline-flex;align-items:center;justify-content:center;padding:10px 16px;border-radius:999px;border:1px solid var(--border);background:transparent;color:var(--text);font:inherit;font-size:.88rem;text-decoration:none;cursor:pointer;margin-right:8px;margin-top:8px}
.chk-receipt{margin-top:18px;padding:20px;border-radius:16px;border:1px solid rgba(130,220,160,.4);background:rgba(40,120,75,.14)}
.chk-receipt h3{margin:0 0 6px}
.chk-footer{max-width:1160px;margin:0 auto;padding:24px;border-top:1px solid var(--border);display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;font-size:.85rem;color:var(--muted)}
.chk-hp{position:absolute;left:-9999px;opacity:0;pointer-events:none}
@media(max-width:860px){.chk-grid,.chk-row{grid-template-columns:1fr}}
@media print{.chk-header,.chk-footer,#checkout-form button[type=submit]{display:none}body{background:#fff;color:#000}.chk-card{border:1px solid #ccc;background:#fff;color:#000}}
</style>
</head>
<body>
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-5JT2X695" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<header class="chk-header">
  <a class="chk-brand" href="${c.prefix}/">DIGITAL X</a>
  <nav class="chk-nav" aria-label="Checkout navigation">
    <a href="${c.prefix}/">${esc(c.homeLabel)}</a>
    <a href="${c.prefix}/shop/">${esc(c.shopLabel)}</a>
    <a href="${c.prefix}/cjenovnik/">${esc(c.pricingLabel)}</a>
    <a href="${c.prefix}/kontakt.html">${esc(c.contactLabel)}</a>
  </nav>
</header>
<main class="chk-main">
  <p class="chk-eyebrow">${esc(c.eyebrow)}</p>
  <h1>${esc(c.h1)}</h1>
  <p class="chk-lead">${esc(c.lead)}</p>
  <div class="chk-grid">
    <section class="chk-card" aria-labelledby="summary-heading">
      <h2 id="summary-heading">${esc(c.summaryHeading)}</h2>
      <div class="chk-field">
        <label for="sku-select">${esc(c.selectLabel)}</label>
        <select id="sku-select" name="sku">${optionsMarkup}</select>
      </div>
      <div class="chk-preview">
        <img id="pkg-img" src="${esc(defaultProduct.images[0])}" width="1536" height="1024" alt="${esc(defaultProduct.name[locale])}">
        <div>
          <h3 id="pkg-name">${esc(defaultProduct.name[locale])}</h3>
          <p>${esc(c.skuLabel)}: <strong id="pkg-sku">${esc(defaultProduct.gmcId)}</strong></p>
        </div>
      </div>
      <ul class="chk-highlights" id="pkg-highlights">${defaultProduct.highlights[locale].map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
      <ul class="chk-lines">
        <li><span>${esc(c.turnaroundLabel)}</span><strong id="pkg-turnaround">${esc(defaultProduct.turnaround[locale])}</strong></li>
        <li><span>${esc(c.billingTypeLabel)}</span><strong id="pkg-billing">${esc(defaultProduct.billingLabel[locale])}</strong></li>
        <li><span>${esc(c.subtotalLabel)}</span><strong id="pkg-subtotal">${esc(defaultPrice)}</strong></li>
        <li><span>${esc(c.shippingLabel)}</span><strong>${esc(c.shippingFree)}</strong></li>
        <li class="total"><span>${esc(c.totalLabel)}</span><strong id="pkg-total">${esc(defaultPrice)}</strong></li>
      </ul>
      <p class="chk-note">${esc(c.pegNote)}</p>
      <p class="chk-note"><a id="pkg-link" href="${c.prefix}/shop/product/${defaultProduct.slug}/">${esc(c.productPageLink)}</a></p>
    </section>

    <section class="chk-card" aria-labelledby="form-heading">
      <h2 id="form-heading">${esc(c.formHeading)}</h2>
      <form id="checkout-form">
        <div class="chk-field">
          <label for="cust-name">${esc(c.nameLabel)}</label>
          <input id="cust-name" name="name" autocomplete="name" required maxlength="120">
        </div>
        <div class="chk-field">
          <label for="cust-company">${esc(c.companyLabel)}</label>
          <input id="cust-company" name="company" autocomplete="organization" maxlength="160">
        </div>
        <div class="chk-row">
          <div class="chk-field">
            <label for="cust-email">${esc(c.emailLabel)}</label>
            <input id="cust-email" name="email" type="email" autocomplete="email" required maxlength="254">
          </div>
          <div class="chk-field">
            <label for="cust-phone">${esc(c.phoneLabel)}</label>
            <input id="cust-phone" name="phone" type="tel" autocomplete="tel" required maxlength="40">
          </div>
        </div>
        <div class="chk-field">
          <label for="cust-street">${esc(c.streetLabel)}</label>
          <input id="cust-street" name="street" autocomplete="street-address" required maxlength="180">
        </div>
        <div class="chk-row">
          <div class="chk-field">
            <label for="cust-city">${esc(c.cityLabel)}</label>
            <input id="cust-city" name="city" autocomplete="address-level2" required maxlength="100">
          </div>
          <div class="chk-field">
            <label for="cust-postal">${esc(c.postalLabel)}</label>
            <input id="cust-postal" name="postal" autocomplete="postal-code" required maxlength="24">
          </div>
        </div>
        <div class="chk-field">
          <label for="cust-country">${esc(c.countryLabel)}</label>
          <select id="cust-country" name="country" autocomplete="country" required>${countryOptions}</select>
        </div>
        <div class="chk-field">
          <label>${esc(c.paymentHeading)}</label>
          <label class="chk-pay"><input type="radio" name="paymentMethod" value="bank_invoice" checked><span>${esc(c.paymentBank)}</span></label>
        </div>
        <div class="chk-field">
          <label for="cust-notes">${esc(c.notesLabel)}</label>
          <textarea id="cust-notes" name="notes" rows="3" maxlength="1200"></textarea>
        </div>
        <div class="chk-hp" aria-hidden="true">
          <label for="cust-website">Website</label>
          <input id="cust-website" name="website" tabindex="-1" autocomplete="off">
        </div>
        <label class="chk-consent">
          <input type="checkbox" name="consent" required>
          <span>${esc(c.consentText)} <a href="${c.prefix}/otkazivanje-povrat.html">${esc(c.returnLabel)}</a>, <a href="${c.prefix}/pravne-informacije.html">${esc(c.legalLabel)}</a> &amp; <a href="${c.prefix}/privatnost.html">${esc(c.privacyLabel)}</a>.</span>
        </label>
        <button class="chk-btn" type="submit" id="submit-btn">${esc(c.submitBtn)}</button>
      </form>
      <div id="order-receipt" class="chk-receipt" hidden>
        <h3>${esc(c.successTitle)}</h3>
        <p>${esc(c.orderRefLabel)}: <strong id="receipt-ref"></strong></p>
        <p>${esc(c.successLead)}</p>
        <button type="button" class="chk-btn-sec" id="print-receipt">${esc(c.printBtn)}</button>
        <a class="chk-btn-sec" id="mailto-receipt" href="mailto:marketing@digital-x-marketing.com">${esc(c.mailBackupBtn)}</a>
      </div>
    </section>
  </div>
</main>
<footer class="chk-footer">
  <span>${esc(c.footerRights)}</span>
  <div>
    <a href="${c.prefix}/otkazivanje-povrat.html">${esc(c.returnLabel)}</a> ·
    <a href="${c.prefix}/pravne-informacije.html">${esc(c.legalLabel)}</a> ·
    <a href="${c.prefix}/privatnost.html">${esc(c.privacyLabel)}</a> ·
    <a href="${c.prefix}/uslovi.html">${esc(c.termsLabel)}</a>
  </div>
</footer>
<script>
(function(){
  const LOCALE = ${JSON.stringify(locale)};
  const PREFIX = ${JSON.stringify(c.prefix)};
  const CATALOG = ${CATALOG_CLIENT_JSON};
  const select = document.getElementById('sku-select');
  const img = document.getElementById('pkg-img');
  const nameEl = document.getElementById('pkg-name');
  const skuEl = document.getElementById('pkg-sku');
  const highlightsEl = document.getElementById('pkg-highlights');
  const turnaroundEl = document.getElementById('pkg-turnaround');
  const billingEl = document.getElementById('pkg-billing');
  const subtotalEl = document.getElementById('pkg-subtotal');
  const totalEl = document.getElementById('pkg-total');
  const linkEl = document.getElementById('pkg-link');
  const form = document.getElementById('checkout-form');
  const submitBtn = document.getElementById('submit-btn');
  const receiptBox = document.getElementById('order-receipt');
  const receiptRef = document.getElementById('receipt-ref');
  const mailtoBtn = document.getElementById('mailto-receipt');

  function formatPrice(item){
    const eur = LOCALE === 'de' ? item.eurDisplayDe : item.eurDisplayEn;
    return LOCALE === 'bs' ? item.bamDisplay + ' (' + item.eurDisplayEn + ')' : eur + ' (' + item.bamDisplay + ')';
  }

  function findItem(q){
    if (!q) return null;
    const norm = String(q).trim();
    const up = norm.toUpperCase();
    return CATALOG.find(x => x.sku === up || x.mpn === up || x.slug === norm.toLowerCase()) || null;
  }

  function applyItem(item){
    if (!item) return;
    select.value = item.sku;
    img.src = item.image;
    img.alt = item.name[LOCALE];
    nameEl.textContent = item.name[LOCALE];
    skuEl.textContent = item.sku;
    highlightsEl.innerHTML = '';
    (item.highlights[LOCALE] || []).forEach(text => {
      const li = document.createElement('li');
      li.textContent = text;
      highlightsEl.appendChild(li);
    });
    turnaroundEl.textContent = item.turnaround[LOCALE];
    billingEl.textContent = item.billingLabel[LOCALE];
    const p = formatPrice(item);
    subtotalEl.textContent = p;
    totalEl.textContent = p;
    linkEl.href = PREFIX + '/shop/product/' + item.slug + '/';
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push({
      event: 'begin_checkout',
      ecommerce: {
        currency: LOCALE === 'bs' ? 'BAM' : 'EUR',
        value: LOCALE === 'bs' ? item.bam : item.eur,
        items: [{ item_id: item.sku, item_name: item.name[LOCALE], price: LOCALE === 'bs' ? item.bam : item.eur, quantity: 1 }]
      }
    });
  }

  const params = new URLSearchParams(location.search);
  const initial = findItem(params.get('sku') || params.get('id')) || CATALOG[0];
  applyItem(initial);
  select.addEventListener('change', () => applyItem(findItem(select.value)));

  document.getElementById('print-receipt').addEventListener('click', () => window.print());

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const item = findItem(select.value) || CATALOG[0];
    const fd = new FormData(form);
    const ref = 'DX-' + Date.now().toString(36).toUpperCase();
    const payload = {
      source: 'Digital X Shop Checkout',
      orderRef: ref,
      locale: LOCALE,
      sku: item.sku,
      slug: item.slug,
      productName: item.name[LOCALE],
      priceBam: item.bam.toFixed(2) + ' BAM',
      priceEur: item.eur.toFixed(2) + ' EUR',
      shipping: '0.00',
      paymentMethod: fd.get('paymentMethod'),
      name: String(fd.get('name') || '').trim(),
      company: String(fd.get('company') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      kontakt: String(fd.get('email') || '').trim(),
      phone: String(fd.get('phone') || '').trim(),
      street: String(fd.get('street') || '').trim(),
      city: String(fd.get('city') || '').trim(),
      postal: String(fd.get('postal') || '').trim(),
      country: String(fd.get('country') || '').trim(),
      notes: String(fd.get('notes') || '').trim(),
      website: String(fd.get('website') || '')
    };
    submitBtn.disabled = true;
    submitBtn.textContent = ${JSON.stringify(c.submitting)};
    let accepted = false;
    const tracking = window.DXTracking && window.DXTracking.leadTracking ? window.DXTracking.leadTracking() : undefined;
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.assign({}, payload, { tracking: tracking }))
      });
      accepted = res.ok;
    } catch (_) {}
    receiptRef.textContent = ref;
    const subject = 'Order ' + ref + ' — ' + item.sku + ' (' + item.name[LOCALE] + ')';
    const body = [
      'Order Reference: ' + ref,
      'Package: ' + item.name[LOCALE] + ' (' + item.sku + ')',
      'Price: ' + item.eur.toFixed(2) + ' EUR / ' + item.bam.toFixed(2) + ' BAM',
      'Delivery: Electronic (0.00)',
      'Customer: ' + payload.name + (payload.company ? ' (' + payload.company + ')' : ''),
      'Email: ' + payload.email,
      'Phone: ' + payload.phone,
      'Billing Address: ' + payload.street + ', ' + payload.postal + ' ' + payload.city + ', ' + payload.country,
      payload.notes ? 'Notes: ' + payload.notes : ''
    ].filter(Boolean).join('\\n');
    mailtoBtn.href = 'mailto:marketing@digital-x-marketing.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    receiptBox.hidden = false;
    submitBtn.textContent = '✓ ' + ref;
    // Conversions only after the order request was confirmed by /api/lead (HTTP 2xx).
    if (!accepted) return;
    // The order value belongs to 'purchase' only; the lead keeps the standard lead value, so revenue is counted once.
    // Purchase waits for the lead, because that push also gives Google the hashed customer data for this order.
    if (window.DXTracking) await window.DXTracking.trackLead({ formSource: 'shop_checkout', leadSource: 'website', service: item.sku, email: payload.email, phone: payload.phone, name: payload.name,
      street: payload.street, city: payload.city, postalCode: payload.postal, country: payload.country, eventId: tracking && tracking.event_id }).catch(function () {});
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push({
      event: 'purchase',
      ecommerce: {
        transaction_id: ref,
        currency: LOCALE === 'bs' ? 'BAM' : 'EUR',
        value: LOCALE === 'bs' ? item.bam : item.eur,
        shipping: 0,
        items: [{ item_id: item.sku, item_name: item.name[LOCALE], price: LOCALE === 'bs' ? item.bam : item.eur, quantity: 1 }]
      }
    });
  });
})();
</script>
</body>
</html>`;
}

export function publishCheckoutPages() {
  for (const locale of ['bs', 'en', 'de']) {
    const prefix = locale === 'bs' ? '' : `/${locale}`;
    const file = `public${prefix}/checkout/index.html`;
    mkdirSync(dirname(file), { recursive: true });
    writeGeneratedFile(file, renderCheckoutHtml(locale));
  }
}
