// Browser entry: bundled to /js/dx-tracking.js and loaded on every page by the tracking head (lib/tracking-head.mjs).
import { createTracker, linkIntent, serviceFromPath } from './track';

(() => {
  if (window.DXTracking) return;
  const c = window.__dxTrackingConfig || {};
  const tracker = createTracker({ gtmId: c.gtmId || '', pixelId: c.pixelId || '', strict: Boolean(c.strict), capiPath: c.capiPath || '/api/capi' });
  window.DXTracking = tracker;
  window.__dxEnrichedTracking = true; // turns off js/tracking-fallback.js
  void tracker.pageView();
  const service = serviceFromPath(location.pathname);
  if (service) void tracker.viewService(service);
  document.addEventListener('click', event => {
    const a = (event.target as Element | null)?.closest?.('a[href]');
    if (!a) return;
    const explicit = a.getAttribute('data-track');
    const intent = explicit === 'schedule' ? { kind: 'schedule' as const } : linkIntent(a.getAttribute('href') || '');
    if (!intent) return;
    const extra = { click_text: (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 100), click_location: a.closest('header,nav') ? 'header' : a.closest('footer') ? 'footer' : 'body' };
    if (intent.kind === 'contact') void tracker.trackContactClick(intent.method, extra);
    else void tracker.trackScheduleMeeting(extra);
  }, true);
})();
