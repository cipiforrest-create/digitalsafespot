// Enquiry form for a service page (landings.mjs / localized-services.mjs entries with `form`).
// Posts to the existing /api/lead endpoint through znanje/assets/service-form.js.
// Field names are the ones concierge/server/enquiry-format.ts already labels; unknown names reach the e-mail as written.
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const EMAIL = 'marketing@digital-x-marketing.com';

const COPY = {
  bs: {
    title: 'Pošaljite upit za svoj događaj', intro: 'Opišite snimak i šta želite dobiti od njega. Snimke ne šaljite ovim obrascem. Način prijenosa dogovaramo nakon prvog razgovora.',
    name: 'Ime i prezime', company: 'Firma ili organizacija', email: 'E-mail', phone: 'Telefon', optional: 'nije obavezno',
    type: 'Vrsta snimka', types: ['Konferencija', 'Webinar', 'Podcast', 'Korporativni događaj', 'Drugo'],
    length: 'Ukupno trajanje', lengths: ['Do 1 sat', '1 do 3 sata', '3 do 8 sati', 'Više od 8 sati', 'Još ne znam'],
    choose: 'Odaberite', message: 'Šta želite dobiti od snimka?',
    consent: 'Slažem se s obradom podataka iz ovog obrasca radi odgovora na upit, prema', privacy: 'politici privatnosti',
    submit: 'Pošalji upit', sending: 'Šaljem...', ok: 'Hvala, upit je primljen. Odgovorit ćemo na e-mail koji ste naveli.',
    fail: 'Upit nije poslan. Vaš tekst je i dalje u obrascu. Pokušajte ponovo ili nam pišite na', noscript: 'Za slanje obrasca potreban je JavaScript. Možete nam pisati na',
  },
  en: {
    title: 'Send an enquiry about your event', intro: 'Describe the recording and what you want to get from it. Please do not send recordings through this form. We agree on the transfer after the first conversation.',
    name: 'Full name', company: 'Company or organisation', email: 'Email', phone: 'Phone', optional: 'optional',
    type: 'Type of recording', types: ['Conference', 'Webinar', 'Podcast', 'Corporate event', 'Other'],
    length: 'Total length', lengths: ['Up to 1 hour', '1 to 3 hours', '3 to 8 hours', 'More than 8 hours', 'Not sure yet'],
    choose: 'Choose', message: 'What do you want to get from the recording?',
    consent: 'I agree to the processing of the data in this form to answer my enquiry, under the', privacy: 'privacy policy',
    submit: 'Send enquiry', sending: 'Sending...', ok: 'Thank you, we have received your enquiry. We will reply to the email address you entered.',
    fail: 'Your enquiry was not sent. Your text is still in the form. Try again or write to us at', noscript: 'This form needs JavaScript. You can write to us at',
  },
  de: {
    title: 'Anfrage zu Ihrer Veranstaltung senden', intro: 'Beschreiben Sie die Aufnahme und was Sie daraus gewinnen möchten. Bitte senden Sie keine Aufnahmen über dieses Formular. Die Übertragung vereinbaren wir nach dem ersten Gespräch.',
    name: 'Vor- und Nachname', company: 'Firma oder Organisation', email: 'E-Mail', phone: 'Telefon', optional: 'optional',
    type: 'Art der Aufnahme', types: ['Konferenz', 'Webinar', 'Podcast', 'Firmenveranstaltung', 'Sonstiges'],
    length: 'Gesamtdauer', lengths: ['Bis 1 Stunde', '1 bis 3 Stunden', '3 bis 8 Stunden', 'Mehr als 8 Stunden', 'Noch offen'],
    choose: 'Bitte wählen', message: 'Was möchten Sie aus der Aufnahme gewinnen?',
    consent: 'Ich stimme der Verarbeitung der Formulardaten zur Beantwortung meiner Anfrage zu, gemäß der', privacy: 'Datenschutzerklärung',
    submit: 'Anfrage senden', sending: 'Wird gesendet...', ok: 'Vielen Dank, wir haben Ihre Anfrage erhalten. Wir antworten an die angegebene E-Mail-Adresse.',
    fail: 'Ihre Anfrage wurde nicht gesendet. Ihr Text steht noch im Formular. Versuchen Sie es erneut oder schreiben Sie uns an', noscript: 'Für dieses Formular ist JavaScript erforderlich. Sie können uns schreiben an',
  },
};

export const FORM_ID = 'upit';
export const formTitle = lang => COPY[lang].title;
export const formScript = '<script src="/znanje/assets/service-form.js" defer></script>';

/** @param {'bs'|'en'|'de'} lang @param {{source: string, service: string}} form */
export function serviceForm(lang, { source, service }) {
  const c = COPY[lang];
  const optional = `<span class="svc-optional">(${esc(c.optional)})</span>`;
  const mail = `<a href="mailto:${EMAIL}">${EMAIL}</a>`;
  const select = (name, label, options) => `<div><label for="svc-${name}">${esc(label)} ${optional}</label><select id="svc-${name}" name="${name}"><option value="">${esc(c.choose)}</option>${options.map(o => `<option>${esc(o)}</option>`).join('')}</select></div>`;
  return `<section id="${FORM_ID}"><h2>${esc(c.title)}</h2><p>${esc(c.intro)}</p>
<form class="svc-form" data-service-form data-source="${esc(source)}" data-sending="${esc(c.sending)}" data-ok="${esc(c.ok)}">
<input type="hidden" name="usluga" value="${esc(service)}">
<div><label for="svc-ime">${esc(c.name)}</label><input id="svc-ime" name="ime" autocomplete="name" maxlength="120" required></div>
<div><label for="svc-firma">${esc(c.company)} ${optional}</label><input id="svc-firma" name="firma" autocomplete="organization" maxlength="160"></div>
<div><label for="svc-email">${esc(c.email)}</label><input id="svc-email" name="email" type="email" autocomplete="email" maxlength="200" required></div>
<div><label for="svc-telefon">${esc(c.phone)} ${optional}</label><input id="svc-telefon" name="telefon" type="tel" autocomplete="tel" maxlength="40"></div>
${select('vrsta_snimka', c.type, c.types)}
${select('trajanje_snimka', c.length, c.lengths)}
<div class="svc-wide"><label for="svc-poruka">${esc(c.message)}</label><textarea id="svc-poruka" name="poruka" rows="5" maxlength="4000" required></textarea></div>
<div class="svc-trap" aria-hidden="true"><input name="website" type="text" tabindex="-1" autocomplete="off" aria-label="Website"></div>
<label class="svc-wide svc-consent"><input type="checkbox" name="consent" value="da" required><span>${esc(c.consent)} <a href="/privatnost.html">${esc(c.privacy)}</a>.</span></label>
<div class="svc-wide"><button class="btn btn-primary" type="submit">${esc(c.submit)}</button></div>
<p class="svc-wide svc-status" role="status" data-form-status></p>
<p class="svc-wide svc-error" role="alert" data-form-error hidden>${esc(c.fail)} ${mail}.</p>
<noscript><p class="svc-wide">${esc(c.noscript)} ${mail}.</p></noscript>
</form></section>`;
}
