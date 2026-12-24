// Service page enquiry form -> /api/lead. Success is shown only after the server confirms it saved or sent the enquiry.
(() => {
  document.querySelectorAll('form[data-service-form]').forEach(form => {
    const status = form.querySelector('[data-form-status]');
    const error = form.querySelector('[data-form-error]');
    const button = form.querySelector('[type="submit"]');
    let busy = false;
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (busy) return;
      const data = Object.fromEntries(new FormData(form).entries());
      busy = true;
      button.disabled = true;
      error.hidden = true;
      status.textContent = form.dataset.sending;
      const tracking = window.DXTracking?.leadTracking?.();
      let sent = false;
      try {
        const response = await fetch('/api/lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(20000),
          body: JSON.stringify({ ...data, locale: document.documentElement.lang, izvor: form.dataset.source, vrijeme: new Date().toISOString(), ...(tracking ? { tracking } : {}) }),
        });
        sent = response.ok;
      } catch { sent = false; }
      busy = false;
      button.disabled = false;
      if (!sent) {
        status.textContent = '';
        error.hidden = false;
        return;
      }
      form.reset();
      status.textContent = form.dataset.ok;
      // A failed analytics call must never look like a failed enquiry.
      if (!data.website) window.DXTracking?.trackLead?.({ formSource: form.dataset.source, leadSource: 'website', email: data.email, phone: data.telefon || undefined, name: data.ime, service: data.usluga, eventId: tracking?.event_id })?.catch?.(() => {});
    });
  });
})();
