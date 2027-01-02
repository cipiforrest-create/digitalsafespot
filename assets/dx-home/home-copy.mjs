// The first route is already rendered in HTML. Read it once so that changing
// routes and returning to it preserves the page's published translation.
export function getDirections(locale, root) {
  const text = selector => root.querySelector(selector).textContent.trim();
  const title = id => text('#change-path option[value="' + id + '"]');
  const otherDirections = {
    bs: [
      ['Budite tamo gdje vas traže.', 'Povežite pretragu, kampanju i sadržaj sa stranicom koja odgovara na konkretno pitanje kupca.', ['Pretraga ili kampanja', 'Relevantna stranica', 'Sljedeći korak'], 'Vidljivost radi na koracima 01 i 06: kupac vas pronađe, a vi vidite šta je dovelo do upita.'],
      ['Od novog upita do vašeg tima.', 'Počnite od jednog zadatka koji se ponavlja. Dogovorimo odgovor, odgovornu osobu i trenutak predaje.', ['Novi upit', 'Odgovor i organizacija', 'Predaja timu'], 'Automatizacija radi na koracima 03 do 05: odgovor, upit i termin idu dalje i kad vi ne stignete.'],
    ],
    en: [
      ['Reach people where they search.', 'Connect search, campaigns and content to a page that answers a specific customer question.', ['Search or campaign', 'Relevant page', 'Next step'], 'Visibility works on steps 01 and 06: customers find you, and you see what led to the enquiry.'],
      ['From a new enquiry to your team.', 'Start with one recurring task. Together we define the response, who owns it and when to hand it over.', ['New enquiry', 'Response and organisation', 'Handover to your team'], 'Automation works on steps 03 to 05: the reply, the enquiry and the booking move on even when you are busy.'],
    ],
    de: [
      ['Seien Sie dort präsent, wo Ihre Kunden suchen.', 'Verbinden Sie Suche, Kampagnen und Inhalte mit einer Seite, die eine konkrete Kundenfrage beantwortet.', ['Suche oder Kampagne', 'Passende Seite', 'Nächster Schritt'], 'Sichtbarkeit wirkt bei den Schritten 01 und 06: Kunden finden Sie, und Sie sehen, was zur Anfrage geführt hat.'],
      ['Von der ersten Anfrage bis zu Ihrem Team.', 'Beginnen Sie mit einer wiederkehrenden Aufgabe. Gemeinsam klären wir, wer antwortet und wann die Übergabe erfolgt.', ['Neue Anfrage', 'Antwort und Zuordnung', 'Übergabe an Ihr Team'], 'Automatisierung wirkt bei den Schritten 03 bis 05: Antwort, Anfrage und Termin laufen weiter, auch wenn Sie keine Zeit haben.'],
    ],
  };
  function direction(id, modules, [heading, detail, steps, system], goal = detail) {
    return { title: title(id), heading, detail, steps, system, modules, goal };
  }
  const [growth, automation] = otherDirections[locale];
  return {
    web: direction('web', [1, 5], [
      text('#path-title'), text('#path-desc'),
      Array.from(root.querySelectorAll('#path-steps li'), li => li.textContent.trim()), text('#system-note'),
    ], text('#goal-copy')),
    growth: direction('growth', [0, 3], growth),
    auto: direction('auto', [2, 5, 4], automation),
  };
}

const rows = {
  scene1: ['Stakleni orb na stijeni', 'Glass orb on a rock', 'Glaskugel auf einem Felsen'],
  scene2: ['Mramorni X na vodi', 'Marble X on water', 'Marmor-X auf dem Wasser'],
  scene3: ['Šest povezanih kamenih otoka', 'Six connected stone islands', 'Sechs miteinander verbundene Felseninseln'],
  resume: ['Pokreni animacije', 'Play animations', 'Animationen starten'],
  pause: ['Pauza', 'Pause', 'Pause'],
  projects: ['Pogledaj projekte ↓', 'View projects ↓', 'Projekte ansehen ↓'],
  nextService: ['Sljedeća usluga →', 'Next service →', 'Nächste Leistung →'],
  guidePause: ['Pauziraj glas', 'Pause voice', 'Stimme anhalten'],
  guidePlay: ['Slušaj', 'Listen', 'Anhören'],
  offerGood: ['Tehnička osnova je dobra. Ova provjera ne mjeri pozicije na Googleu, preporuke u AI pretrazi ni koliko posjetilaca pošalje upit. To možemo pregledati zajedno s vama.', 'The technical basis is good. This check does not measure Google positions, AI search recommendations or how many visitors send an enquiry. We can review those together with you.', 'Die technische Basis ist gut. Diese Prüfung misst weder Google-Positionen noch Empfehlungen in der KI-Suche oder wie viele Besucher eine Anfrage senden. Das können wir gemeinsam mit Ihnen prüfen.'],
  offerFix: ['Ove stavke možemo popraviti umjesto vas. Javite nam se za prijedlog i cijenu.', 'We can fix these items for you. Contact us for a proposal and price.', 'Wir können diese Punkte für Sie beheben. Fragen Sie uns nach einem Vorschlag und Preis.'],
  offerLink: ['Zatražite prijedlog →', 'Request a proposal →', 'Vorschlag anfordern →'],
  question: ['Kako ovo mogu primijeniti na svoj posao?', 'How could I use this in my business?', 'Wie kann ich das in meinem Unternehmen einsetzen?'],
  assistantConnecting: ['Povezujemo se s asistentom…', 'Connecting to the assistant…', 'Verbindung zum Assistenten wird hergestellt…'],
  noAnswer: ['Odgovor trenutno nije dostupan. Pokušajte ponovo.', 'No answer is available right now. Please try again.', 'Derzeit ist keine Antwort verfügbar. Bitte versuchen Sie es erneut.'],
  assistantUnavailable: ['Asistent trenutno nije dostupan. Pitanje je sačuvano u ovom prozoru za ponovni pokušaj.', 'The assistant is unavailable. Your question is still in this window so you can try again.', 'Der Assistent ist derzeit nicht verfügbar. Ihre Frage bleibt für einen weiteren Versuch in diesem Fenster erhalten.'],
  closeResult: ['Zatvori rezultat', 'Close result', 'Ergebnis schließen'],
  explain: ['Objasni nalaz ↗', 'Explain this finding ↗', 'Befund erklären ↗'],
  example: ['Ilustrativni primjer', 'Illustrative example', 'Beispiel'],
  recommendations: ['Preporuke za stranicu', 'Website recommendations', 'Empfehlungen für die Website'],
  contact: ['Istaknite kontakt na mjestu gdje posjetilac odlučuje o kupovini.', 'Make contact details easy to find where visitors decide whether to buy.', 'Zeigen Sie die Kontaktmöglichkeit dort, wo Besucher ihre Kaufentscheidung treffen.'],
  images: ['Opišite važne slike tako da ih mogu razumjeti i korisnici čitača ekrana.', 'Describe important images so people using screen readers can understand them.', 'Beschreiben Sie wichtige Bilder so, dass Menschen mit Screenreadern ihren Inhalt erfassen können.'],
  headline: ['U naslovu objasnite kome pomažete i šta nudite.', 'Use the heading to say who you help and what you offer.', 'Erklären Sie in der Überschrift, wem Sie helfen und was Sie anbieten.'],
  exampleNote: ['Ovo su ilustrativne preporuke. Za vlastite nalaze unesite adresu stranice.', 'These are sample recommendations. Enter your website address to see findings for your site.', 'Dies sind beispielhafte Empfehlungen. Geben Sie Ihre Webadresse ein, um die Befunde für Ihre Seite zu sehen.'],
  result: ['Rezultat provjere', 'Website check result', 'Ergebnis der Website-Prüfung'],
  measured: ['javni HTML i tehnički signali', 'public HTML and technical signals', 'öffentliches HTML und technische Signale'],
  enquiryImpact: ['Posjetiocu pomaže da dođe do kontakta ili kupovine.', 'This helps visitors get in touch or make a purchase.', 'Dies erleichtert Besuchern die Kontaktaufnahme oder den Kauf.'],
  searchImpact: ['Ovaj signal utiče na to kako pretraživači mogu pristupiti sadržaju ili ga protumačiti.', 'This signal affects how search engines access or interpret the content.', 'Dieses Signal beeinflusst, wie Suchmaschinen auf Inhalte zugreifen oder sie interpretieren.'],
  contentImpact: ['Jasan opis pomaže ljudima da razumiju šta stranica nudi.', 'A clear description helps people understand what the page offers.', 'Eine klare Beschreibung hilft Menschen, das Angebot der Seite zu verstehen.'],
  technicalImpact: ['Ovo je dio tehničke osnove za pristup stranici i ispravan prikaz.', 'This affects how the page can be accessed or displayed.', 'Dies beeinflusst, wie die Seite aufgerufen oder dargestellt werden kann.'],
  nextStep: ['Sljedeći korak', 'Next step', 'Nächster Schritt'],
  signalFor: ['X Signal za', 'X Signal for', 'X Signal für'],
  noChecks: ['Nema dostupnih provjera.', 'No checks are available.', 'Es liegen keine Prüfergebnisse vor.'],
  scope: ['Sve provjere i obuhvat', 'All checks and scope', 'Alle Prüfungen und ihr Umfang'],
  other: ['Ostali prioriteti', 'Other priorities', 'Weitere Prioritäten'],
  invalidUrl: ['Unesite javnu HTTP ili HTTPS adresu, na primjer vasa-stranica.ba.', 'Enter a public HTTP or HTTPS address, such as example.com.', 'Geben Sie eine öffentliche HTTP- oder HTTPS-Adresse ein, zum Beispiel beispiel.de.'],
  checking: ['Provjeravamo stranicu', 'Checking the website', 'Website wird geprüft'],
  connecting: ['Uspostavljamo vezu…', 'Connecting…', 'Verbindung wird hergestellt…'],
  incomplete: ['Provjera nije završena', 'The check could not be completed', 'Die Prüfung konnte nicht abgeschlossen werden'],
  unavailable: ['Trenutno ne možemo potvrditi nalaze za ovu adresu. Provjerite adresu ili pokušajte ponovo.', 'We could not verify findings for this address. Check the address or try again.', 'Für diese Adresse konnten wir keine Befunde bestätigen. Prüfen Sie die Adresse oder versuchen Sie es erneut.'],
  retry: ['Pokušaj ponovo', 'Try again', 'Erneut versuchen'],
};

export function getHomeCopy(locale) {
  const index = { bs: 0, en: 1, de: 2 }[locale];
  return Object.fromEntries(Object.entries(rows).map(([key, values]) => [key, values[index]]));
}

export function scoreScope(locale, { score, scored }) {
  if (locale === 'en') return `The score of ${score}/100 is based on the ${scored} automated checks in this report. They cover public HTML, robots.txt, the sitemap and one server response measurement. Rankings, traffic and conversions are outside the scope of this check.`;
  if (locale === 'de') return `Die Bewertung von ${score}/100 basiert auf den ${scored} automatisierten Prüfungen dieses Berichts. Geprüft wurden öffentliches HTML, robots.txt, die Sitemap und eine einzelne Serverantwort. Rankings, Besucherzahlen und Conversions werden nicht gemessen.`;
  return `Rezultat ${score}/100 računa se samo iz ${scored} automatskih provjera prikazanih u izvještaju (javni HTML, robots.txt, sitemap i jedno mjerenje odgovora servera). Ne mjeri pozicije, promet ni konverzije.`;
}
