// Digital X: cookie settings (opened from the footer) + Google Consent Mode v2 update.
// The tracking head sets defaults and restores saved choices before GTM loads.
// Nobody is asked on arrival (the owner's choice): measurement is on until a visitor switches it off here.
// Only an opt-in build (DX_STRICT_CONSENT=1) starts denied.
(function () {
  var settings = document.querySelectorAll('.dx-cookie-settings');
  var KEY = "dx-consent";
  var locale = document.documentElement.lang || "bs";
  var copy = locale === "en" ? {
    label: "Cookie settings",
    text: "Choose essential cookies only, allow analytics, or also allow advertising measurement. ",
    privacy: "Privacy Policy", decline: "Decline", accept: "Allow all", privacyHref: "/en/privatnost.html"
  } : locale === "de" ? {
    label: "Cookie-Einstellungen",
    text: "Wählen Sie nur notwendige Cookies, erlauben Sie die Analyse oder zusätzlich die Werbemessung. ",
    privacy: "Datenschutzerklärung", decline: "Ablehnen", accept: "Alle erlauben", privacyHref: "/de/privatnost.html"
  } : {
    label: "Postavke kolačića",
    text: "Možete koristiti samo nužne kolačiće, uključiti analitiku ili dozvoliti i mjerenje oglasa. ",
    privacy: "Politika privatnosti", decline: "Odbij", accept: "Dozvoli sve", privacyHref: "/privatnost.html"
  };
  function gtag() { window.dataLayer = window.dataLayer || []; window.dataLayer.push(arguments); }

  // Static pages do not have the Concierge preferences dialog.
  if (!settings.length && !document.getElementById('cookie-preferences')) {
    var footer = document.querySelector('footer');
    if (footer) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'dx-cookie-settings';
      button.textContent = copy.label;
      button.style.cssText = 'font:inherit;color:inherit;background:none;border:0;cursor:pointer;text-decoration:underline;padding:8px';
      var links = footer.querySelector('.foot-legal') || footer.querySelector('div') || footer;
      links.appendChild(button);
      settings = document.querySelectorAll('.dx-cookie-settings');
    }
  }
  var stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  // The head already restored valid choices. Let visitors reopen the controls.
  settings.forEach(function (button) { button.addEventListener('click', show); });
  // Opt-in build, no choice: the tracker sends its page view now, without cookies, ad identifiers or campaign data, as after a refusal.
  if (window.__dxStrictConsent && !["all", "analytics", "denied"].includes(stored)) {
    window.dispatchEvent(new CustomEvent("dx:consent", { detail: "not_chosen" }));
  }

  function apply(state) {
    var ads = state === "all" ? "granted" : "denied";
    var analytics = ads === "granted" || state === "analytics" ? "granted" : "denied";
    gtag("consent", "update", {
      ad_storage: ads, ad_user_data: ads, ad_personalization: ads, analytics_storage: analytics
    });
    if (state !== stored) window.dataLayer.push({ event: state === "analytics" ? "consent_analytics" : ads === "granted" ? "consent_granted" : "consent_denied" });
    if (analytics === "granted" && typeof window.__dxLoadGtm === "function") {
      window.__dxLoadGtm();
    }
  }

  var style;
  function show() {
    if (document.querySelector(".dx-consent")) return;
    if (!style) {
      style = document.createElement("style");
      style.textContent =
        ".dx-consent{position:fixed;left:16px;right:16px;bottom:16px;z-index:99999;max-width:720px;margin:0 auto;" +
        "background:#0b1220;color:#e7eefc;border:1px solid rgba(95,201,255,.35);border-radius:14px;padding:16px 18px;" +
        "display:flex;gap:16px;align-items:center;flex-wrap:wrap;box-shadow:0 18px 50px rgba(0,0,0,.5);" +
        "font-family:Inter,system-ui,sans-serif}" +
        ".dx-consent p{margin:0;font-size:.85rem;line-height:1.5;flex:1 1 280px}.dx-consent a{color:#5fc9ff}" +
        ".dx-consent-actions{display:flex;gap:10px;flex:0 1 auto;flex-wrap:wrap}" +
        ".dx-consent button{cursor:pointer;border-radius:9px;padding:10px 18px;font-size:.85rem;font-weight:600;border:1px solid transparent}" +
        ".dx-consent-decline{background:transparent;color:#e7eefc;border-color:rgba(255,255,255,.25)}" +
        ".dx-consent-accept{background:#5fc9ff;color:#05224a}" +
        "@media(max-width:640px){.dx-consent.dx-consent-audit{position:relative;left:auto;right:auto;bottom:auto;" +
        "max-width:none;margin:0 0 18px;padding:13px 14px;box-shadow:0 12px 32px rgba(0,0,0,.35)}" +
        ".dx-consent.dx-consent-audit .dx-consent-actions{width:100%}" +
        ".dx-consent.dx-consent-audit button{flex:1}}";
      document.head.appendChild(style);
    }

    var bar = document.createElement("div");
    bar.className = "dx-consent";
    var auditForm = document.getElementById("audit-form");
    if (auditForm) bar.classList.add("dx-consent-audit");
    bar.setAttribute("role", "dialog");
    bar.setAttribute("aria-label", copy.label);
    bar.innerHTML =
      "<p>" + copy.text +
      '<a href="' + copy.privacyHref + '">' + copy.privacy + "</a>.</p>" +
      '<div class="dx-consent-actions">' +
      '<button type="button" data-consent="denied" class="dx-consent-decline">' + copy.decline + "</button>" +
      '<button type="button" data-consent="analytics">' + (locale === 'en' ? 'Analytics only' : locale === 'de' ? 'Nur Analyse' : 'Samo analitika') + '</button>' +
      '<button type="button" data-consent="all" class="dx-consent-accept">' + copy.accept + "</button>" +
      "</div>";
    bar.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-consent]");
      if (!btn) return;
      var state = btn.getAttribute("data-consent");
      try { localStorage.setItem(KEY, state); } catch (e2) {}
      apply(state);
      stored = state;
      // The tracker sends the page view it held back until this choice (concierge/tracking/track.ts).
      window.dispatchEvent(new CustomEvent("dx:consent", { detail: state }));
      bar.remove();
    });

    if (auditForm && auditForm.parentNode) auditForm.parentNode.insertBefore(bar, auditForm);
    else (document.body || document.documentElement).appendChild(bar);
  }
})();
