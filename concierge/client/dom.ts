export function el<T extends Element = HTMLElement>(selector: string): T { const node = document.querySelector<T>(selector); if (!node) throw new Error(`Missing element: ${selector}`); return node; }
export function text<K extends keyof HTMLElementTagNameMap>(tag: K, value: string, className = '') { const node = document.createElement(tag); node.textContent = value; node.className = className; return node; }
let noticeTimer: ReturnType<typeof setTimeout>;
export function notice(message: string) { const node = el('#notice'); node.textContent = message; node.hidden = false; clearTimeout(noticeTimer); noticeTimer = setTimeout(() => { node.hidden = true; }, 6500); }
export async function post(path: string, body: unknown, signal?: AbortSignal) {
  const response = await fetch(path, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: signal ? AbortSignal.any([signal,AbortSignal.timeout(45000)]) : AbortSignal.timeout(45000) });
  if (!response.ok) { const value = await response.json().catch(() => ({})) as { message?: string }; throw new Error(value.message || 'Zahtjev nije završen. Pokušajte ponovo.'); } return response;
}
export type ConsentChoice = 'all' | 'analytics' | 'granted' | 'denied';
let currentChoice: ConsentChoice | null = null;
export function getConsent(): ConsentChoice | null {
  if (currentChoice) return currentChoice;
  try {
    const v = localStorage.getItem('dx-consent');
    return v === 'all' || v === 'analytics' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
}
// Explicit choices also apply to the current page if storage is unavailable.
function strictConsent() { return Boolean(window.__dxStrictConsent); }
function hasConsent() { const v = getConsent(); return v === null ? !strictConsent() : v === 'analytics' || v === 'all'; }
// Keep the established Google consent-command queue format used by the existing site.
let consentBootstrapped = false;
// eslint-disable-next-line prefer-rest-params
function gtag(..._args: unknown[]) { window.dataLayer ||= []; window.dataLayer.push(arguments); }
function consentPayload(choice: ConsentChoice | null) {
  const analytics = choice === 'analytics' || choice === 'granted' || choice === 'all' ? 'granted' : 'denied';
  const ads = choice === 'all' ? 'granted' : 'denied';
  return {
    analytics_storage: analytics,
    ad_storage: ads,
    ad_user_data: ads,
    ad_personalization: ads,
    functionality_storage: 'granted',
    security_storage: 'granted',
  };
}
export function ensureConsentDefaults() {
  if (consentBootstrapped) return;
  consentBootstrapped = true;
  // The tracking head on every page already set the Consent Mode defaults before GTM.
  if (window.__dxTrackingConfig) return;
  gtag('consent', 'default', { ...consentPayload(null), wait_for_update: 500 });
  const saved = getConsent();
  if (saved) gtag('consent', 'update', consentPayload(saved));
}
export function track(event: string, detail: Record<string, string> = {}) { if (!hasConsent()) return; window.dataLayer ||= []; const mapped = event === 'concierge_lead_handoff' ? 'generate_lead' : event === 'concierge_audit_download' ? 'file_download' : 'cta_click'; window.dataLayer.push({ event: mapped, interaction: event, cta_text: event, ...detail, experience: 'digital_x', page_path: location.pathname }); }
// Before a choice the tracker holds the page view itself.
export function trackPage() { if (hasConsent() || !getConsent()) void window.DXTracking?.pageView(); }
// GTM itself is loaded by the tracking head through the first-party gateway (/metrics); this only starts it early.
export function loadAnalytics() { ensureConsentDefaults(); if (hasConsent()) window.__dxLoadGtm?.(); }
export function applyConsent(choice: ConsentChoice) {
  ensureConsentDefaults();
  if (choice === 'granted') choice = 'analytics'; // legacy analytics button, never an ad opt-in
  currentChoice = choice;
  try { localStorage.setItem('dx-consent', choice); } catch { /* Optional storage. */ }
  gtag('consent', 'update', consentPayload(choice));
  if (hasConsent()) loadAnalytics();
  window.dispatchEvent(new CustomEvent('dx:consent', { detail: choice }));
}
