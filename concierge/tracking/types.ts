// Shared event contract for the browser tracker (dataLayer / Meta Pixel) and the /api/capi route.
export type TrackEventName = 'page_view' | 'generate_lead' | 'schedule_meeting' | 'contact_click' | 'view_service';
export type MetaEventName = 'PageView' | 'Lead' | 'Schedule' | 'Contact' | 'ViewContent';
export const META_EVENT: Record<TrackEventName, MetaEventName> = {
  page_view: 'PageView',
  generate_lead: 'Lead',
  schedule_meeting: 'Schedule',
  contact_click: 'Contact',
  view_service: 'ViewContent',
};
export type Currency = 'BAM' | 'EUR';
export interface Attribution {
  utm_source?: string; utm_medium?: string; utm_campaign?: string; utm_term?: string; utm_content?: string;
  gclid?: string; gbraid?: string; wbraid?: string; fbclid?: string; msclkid?: string; ttclid?: string;
  landing_page?: string; referrer?: string; first_seen?: string;
  /** When the stored fbclid was seen, for the _fbc cookie. */
  fbclid_seen?: string;
}
/** PII as the visitor typed it. It is only ever hashed in the browser; raw values never leave the page. */
export interface RawUserData { email?: string; phone?: string; firstName?: string; lastName?: string; street?: string; city?: string; postalCode?: string; country?: string; externalId?: string }
/** SHA-256 hex digests, in the field names Meta CAPI uses. */
export interface HashedUserData { em?: string; ph?: string; fn?: string; ln?: string; ct?: string; zp?: string; country?: string; external_id?: string }
export interface TrackOptions {
  value?: number; currency?: Currency; params?: Record<string, string | number | boolean | undefined>;
  user?: RawUserData; eventId?: string;
}
/** Google's user_data shape (enhanced conversions). Google wants city, postal code and country unhashed, the rest SHA-256. */
export interface GoogleUserData {
  sha256_email_address?: string; sha256_phone_number?: string;
  address?: { sha256_first_name: string; sha256_last_name: string; sha256_street?: string; city?: string; postal_code: string; country: string };
}
/** Sent with every lead, so the CRM knows the campaign and can report the sale back to Google Ads and Meta. */
export interface LeadTracking {
  event_id: string; consent: string; page: string; fbp?: string; fbc?: string; ga_client_id?: string; attribution?: Attribution;
}
/** Body accepted by /api/capi. */
export interface CapiRequestBody {
  event_name: TrackEventName; event_id: string; event_time: number; event_source_url: string;
  value?: number; currency?: Currency; custom_data?: Record<string, string | number | boolean>;
  user_data?: HashedUserData; fbp?: string; fbc?: string;
}
