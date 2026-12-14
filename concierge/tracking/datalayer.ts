import type { Attribution, Currency, GoogleUserData, HashedUserData, TrackEventName } from './types';
export type DataLayerEntry = Record<string, unknown>;
/** Deterministic, unique event ID: the same value goes to GTM, the Meta Pixel and /api/capi for deduplication. */
export function makeEventId(event: TrackEventName, now = Date.now(), rand: () => string = () => crypto.randomUUID()) {
  return `${event}.${now.toString(36)}.${rand().replace(/-/g, '').slice(0, 16)}`;
}
export function currencyForPath(pathname: string, lang = ''): Currency {
  return /^\/(en|de)(\/|$)/.test(pathname) || /^(en|de)\b/i.test(lang) ? 'EUR' : 'BAM';
}
export interface EnrichedEventInput {
  event: TrackEventName; eventId: string; attribution: Attribution; location: { href: string; pathname: string }; title: string;
  value?: number; currency?: Currency; params?: Record<string, unknown>; user?: HashedUserData; googleUser?: GoogleUserData;
}
/** Builds the dataLayer object. Google Ads enhanced conversions read user_data (SHA-256 fields). */
export function buildDataLayerEvent(i: EnrichedEventInput): DataLayerEntry {
  const entry: DataLayerEntry = {
    event: i.event, event_id: i.eventId,
    page_location: i.location.href.split('#')[0], page_path: i.location.pathname, page_title: i.title,
    ...i.params,
    ...i.attribution,
  };
  if (i.value !== undefined) { entry.value = i.value; entry.currency = i.currency; }
  // Google Ads / GA4 enhanced conversions (normalised per Google) and Meta advanced matching (normalised per Meta).
  if (i.googleUser && Object.keys(i.googleUser).length) entry.user_data = i.googleUser;
  if (i.user && Object.keys(i.user).length) entry.meta_user_data = i.user;
  return entry;
}
