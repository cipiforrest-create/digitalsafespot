import { leadTrackingSchema, type LeadInput } from '../shared/contracts';
import { enquiryHtml } from '../shared/audit-report';
export const esc = (v: string) => v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

/** One line for the team e-mail: which campaign brought the enquiry. Empty for direct visits. */
export function campaignLine(tracking: LeadInput['tracking']): string {
  const a = tracking?.attribution; if (!a) return '';
  const source = [a.utm_source, a.utm_medium, a.utm_campaign].filter(Boolean).join(' / ');
  const ads = [a.gclid || a.gbraid || a.wbraid ? 'Google Ads' : '', a.fbclid ? 'Meta' : ''].filter(Boolean).join(', ');
  const parts = [source, ads && `klik s oglasa ili objave: ${ads}`].filter(Boolean);
  return parts.length ? `Izvor posjete: ${parts.join(' · ')}` : '';
}

const LABELS: Record<string, string> = {
  orderRef: 'Broj narudžbe', productName: 'Proizvod', sku: 'Šifra', priceBam: 'Cijena', priceEur: 'Cijena (EUR)', paymentMethod: 'Plaćanje',
  name: 'Ime', ime: 'Ime', contactName: 'Ime', company: 'Firma', firma: 'Firma', email: 'E-mail', contactEmail: 'E-mail', kontakt: 'Kontakt', phone: 'Telefon', telefon: 'Telefon',
  street: 'Ulica', postal: 'Poštanski broj', city: 'Grad', country: 'Država', url: 'Web stranica', usluga: 'Usluga', service: 'Usluga',
  poruka: 'Poruka', message: 'Poruka', notes: 'Napomena', locale: 'Jezik', izvor: 'Obrazac', source: 'Obrazac', vrijeme: 'Vrijeme',
};
const HIDDEN = new Set(['website', 'consent', 'tracking', 'slug', 'shipping']);
const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/;

/** Builds the owner's e-mail from any website form or shop order. Every value is escaped and length-limited. */
export function formatEnquiry(body: Record<string, unknown>): { subject: string; html: string; text: string; replyTo?: string } {
  const value = (key: string) => typeof body[key] === 'string' || typeof body[key] === 'number' ? String(body[key]).trim().slice(0, 4000) : '';
  const email = value('email') || value('contactEmail') || value('kontakt'), kontaktIsEmail = value('kontakt') === value('email');
  const order = Object.keys(LABELS), rank = (key: string) => (order.indexOf(key) + 1) || order.length + 1;
  const rows = Object.keys(body).filter(key => !HIDDEN.has(key) && value(key) && !(key === 'kontakt' && kontaktIsEmail))
    .sort((a, b) => rank(a) - rank(b)).slice(0, 40).map(key => [LABELS[key] || key.slice(0, 40), value(key)] as const);
  const tracking = leadTrackingSchema.safeParse(body.tracking), campaign = tracking.success ? campaignLine(tracking.data) : '';
  const who = value('name') || value('ime') || value('contactName') || value('company') || email;
  const subject = value('orderRef') ? `Nova narudžba ${value('orderRef')} — ${value('productName')} (${value('priceBam')}) — ${who}`
    : value('izvor') === 'audit-alat' ? `Besplatna analiza — ${value('url')} — ${who}` : `Novi upit s web stranice — ${who}`;
  const cells = rows.map(([label, text]) => `<tr><td style="padding:6px 14px 6px 0;color:#64748b;vertical-align:top;white-space:nowrap">${esc(label)}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(text)}</td></tr>`).join('');
  return {
    subject: subject.replace(/\s+/g, ' ').slice(0, 180),
    html: enquiryHtml(`<table style="border-collapse:collapse;font-size:14px">${cells}</table>${campaign ? `<p>${esc(campaign)}</p>` : ''}`),
    text: [...rows.map(([label, text]) => `${label}: ${text}`), ...(campaign ? ['', campaign] : [])].join('\n'),
    ...(EMAIL.test(email) ? { replyTo: email } : {}),
  };
}
