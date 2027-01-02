// Audit results are signed in their original language. Translate the display
// fields only, preserving measurements and quotations from the audited page.
const entries = [
  ['Otvaramo javnu web stranicu', 'Opening the public page', 'Die öffentliche Seite wird geöffnet'],
  ['Provjeravamo upute za pretraživače i sitemap', 'Checking crawler instructions and the sitemap', 'Crawling-Anweisungen und Sitemap werden geprüft'],
  ['Računamo rezultat i prioritete', 'Calculating the score and priorities', 'Bewertung und Prioritäten werden berechnet'],
  ['Analiza pregleda vraćeni HTML, ne prikaz stranice u pregledniku.', 'The analysis examines the HTML returned by the server. Browser rendering is outside its scope.', 'Die Analyse prüft das vom Server gelieferte HTML. Die Darstellung im Browser wird nicht geprüft.'],
  ['Ne mjeri AI pozicije, posjete, konverzije ili Core Web Vitals.', 'AI rankings, visits, conversions and Core Web Vitals are outside the scope of this check.', 'KI-Platzierungen, Besuche, Conversions und Core Web Vitals werden nicht gemessen.'],
  ['AI vidljivost zahtijeva zasebnu metodologiju i povezane izvore.', 'Measuring AI visibility requires a separate method and connected sources.', 'Für die Messung der KI-Sichtbarkeit sind eine eigene Methodik und angebundene Quellen erforderlich.'],
  ['Stranica je velika: analizirali smo prvih 1.5 MB HTML-a.', 'For this large page we analysed the first 1.5 MB of HTML.', 'Bei dieser großen Seite wurden die ersten 1,5 MB HTML analysiert.'],
  ['Preusmjereno na drugi domen, pa robots.txt i sitemap nisu provjereni na izvornom domenu.', 'The page redirected to another domain, so robots.txt and the sitemap on the original domain were not checked.', 'Die Seite leitete auf eine andere Domain weiter. robots.txt und Sitemap der ursprünglichen Domain wurden daher nicht geprüft.'],
  ['Dostupnost stranice', 'Page availability', 'Erreichbarkeit der Seite'],
  ['Server je vratio HTTP {0}. Ovo je mrežna provjera, ne WCAG analiza.', 'The server returned HTTP {0}. This checks network availability. WCAG accessibility requires a separate assessment.', 'Der Server antwortete mit HTTP {0}. Geprüft wurde die Erreichbarkeit. Für die Barrierefreiheit nach WCAG ist eine eigene Prüfung nötig.'],
  ['Server je vratio HTTP {0}.', 'The server returned HTTP {0}.', 'Der Server antwortete mit HTTP {0}.'],
  ['Provjerite hosting, preusmjeravanja i dostupnost stranice.', 'Check the hosting, redirects and availability of the page.', 'Prüfen Sie Hosting, Weiterleitungen und Erreichbarkeit der Seite.'],
  ['Sigurna veza (HTTPS)', 'Secure connection (HTTPS)', 'Sichere Verbindung (HTTPS)'],
  ['Stranica se otvara preko HTTPS-a.', 'The page opens over HTTPS.', 'Die Seite ist über HTTPS erreichbar.'],
  ['Konačna adresa nije HTTPS.', 'The final URL does not use HTTPS.', 'Die Zieladresse verwendet kein HTTPS.'],
  ['Uključite SSL certifikat i trajno preusmjerite HTTP na HTTPS; preglednici inače označavaju stranicu kao nesigurnu.', 'Enable an SSL certificate and permanently redirect HTTP to HTTPS to avoid browser security warnings.', 'Aktivieren Sie ein SSL-Zertifikat und leiten Sie HTTP dauerhaft auf HTTPS um, um Sicherheitswarnungen im Browser zu vermeiden.'],
  ['Naslov stranice', 'Page title', 'Seitentitel'],
  ['Vraćeni HTML nema naslov stranice.', 'The returned HTML has no page title.', 'Das gelieferte HTML enthält keinen Seitentitel.'],
  ['Dodajte jasan naslov (15–65 znakova) s nazivom firme i glavnom uslugom.', 'Add a clear title of 15–65 characters naming your business and main service.', 'Ergänzen Sie einen klaren Titel mit 15–65 Zeichen, der Ihr Unternehmen und Ihre wichtigste Leistung nennt.'],
  ['Naslov od 15–65 znakova se u pretrazi prikazuje cijeli i jasno kaže šta nudite.', 'Aim for 15–65 characters and make the offer clear in the search title.', 'Formulieren Sie einen Titel mit 15–65 Zeichen, der Ihr Angebot im Suchergebnis klar benennt.'],
  ['Opis za pretragu', 'Search description', 'Suchbeschreibung'],
  ['Meta opis nije pronađen; pretraživač sam bira tekst ispod naslova.', 'No meta description was found. The search engine chooses the text under the title.', 'Es wurde keine Meta-Beschreibung gefunden. Die Suchmaschine wählt den Text unter dem Titel selbst.'],
  ['Napišite opis od 70–165 znakova: kome pomažete, šta nudite i sljedeći korak.', 'Write a description of 70–165 characters explaining who you help, what you offer and how to proceed.', 'Verfassen Sie eine Beschreibung mit 70–165 Zeichen, die Zielgruppe, Angebot und nächsten Schritt nennt.'],
  ['Opis od 70–165 znakova se prikazuje cijeli i povećava klikove iz pretrage.', 'Aim for 70–165 characters to help people understand the search result before clicking.', 'Zielen Sie auf 70–165 Zeichen, damit Suchende den Inhalt vor dem Klick einschätzen können.'],
  ['Kanonski URL', 'Canonical URL', 'Kanonische URL'],
  ['Kanonska poveznica nije pronađena.', 'No canonical link was found.', 'Es wurde kein Canonical-Link gefunden.'],
  ['Navedite željeni javni URL da se duplikati stranice ne takmiče u pretrazi.', 'Specify the preferred public URL to consolidate duplicate pages in search.', 'Geben Sie die bevorzugte öffentliche URL an, damit Suchmaschinen doppelte Seiten zusammenführen können.'],
  ['Glavni naslov (H1)', 'Main heading (H1)', 'Hauptüberschrift (H1)'],
  ['Jedan glavni naslov.', 'One main heading.', 'Eine Hauptüberschrift.'],
  ['Stranica nema glavni naslov (H1).', 'The page has no main heading (H1).', 'Die Seite hat keine Hauptüberschrift (H1).'],
  ['Dodajte jedan jasan H1 koji kaže šta nudite i za koga.', 'Add one clear H1 explaining what you offer and for whom.', 'Ergänzen Sie eine klare H1 mit Angebot und Zielgruppe.'],
  ['{0} glavnih naslova. {1}', 'Main headings found ({0}): {1}', 'Gefundene Hauptüberschriften ({0}): {1}'],
  ['Koristite jedan jasan glavni naslov i logičnu hijerarhiju podnaslova.', 'Use one clear main heading and a logical hierarchy of subheadings.', 'Verwenden Sie eine klare Hauptüberschrift und logisch gegliederte Zwischenüberschriften.'],
  ['Podnaslovi i struktura', 'Subheadings and structure', 'Zwischenüberschriften und Struktur'],
  ['{0} podnaslova (H2) dijeli sadržaj na jasne cjeline.', 'H2 subheadings divide the content into sections. Count: {0}.', 'H2-Zwischenüberschriften unterteilen den Inhalt in Abschnitte. Anzahl: {0}.'],
  ['{0} podnaslova (H2).', 'H2 subheadings found: {0}.', 'Gefundene H2-Zwischenüberschriften: {0}.'],
  ['Podijelite sadržaj u cjeline s podnaslovima; ljudi i AI asistenti lakše pronalaze odgovore.', 'Divide the content into sections with subheadings to help people and AI assistants find answers.', 'Gliedern Sie den Inhalt durch Zwischenüberschriften, damit Menschen und KI-Assistenten Antworten leichter finden.'],
  ['Količina sadržaja', 'Amount of text', 'Textumfang'],
  ['Oko {0} riječi teksta u HTML-u.', 'About {0} words of text in the HTML.', 'Etwa {0} Wörter im HTML.'],
  ['Samo oko {0} riječi teksta u vraćenom HTML-u.', 'Only about {0} words of text in the returned HTML.', 'Nur etwa {0} Wörter im gelieferten HTML.'],
  ['Dodajte konkretan tekst o uslugama, procesu i čestim pitanjima (300+ riječi).', 'Add specific information about services, process and common questions (300+ words).', 'Ergänzen Sie konkrete Informationen zu Leistungen, Ablauf und häufigen Fragen (mindestens 300 Wörter).'],
  ['Stranica ima premalo teksta koji pretraživači i AI mogu pročitati; objasnite ponudu riječima, ne samo slikama.', 'There is little text for search engines and AI to read. Describe your offer in words alongside the images.', 'Für Suchmaschinen und KI gibt es wenig lesbaren Text. Beschreiben Sie Ihr Angebot zusätzlich zu den Bildern in Worten.'],
  ['Opisi slika (alt)', 'Image descriptions (alt text)', 'Bildbeschreibungen (Alt-Text)'],
  ['U HTML-u nema slika za provjeru.', 'There are no images in the HTML to check.', 'Das HTML enthält keine Bilder zur Prüfung.'],
  ['Samo {0} od {1} slika ima opis.', 'Only {0} of {1} images have a description.', 'Nur {0} von {1} Bildern haben eine Beschreibung.'],
  ['{0} od {1} slika ima opis.', 'Images with a description: {0} of {1}.', 'Bilder mit Beschreibung: {0} von {1}.'],
  ['Dodajte kratke opise slikama: pomažu pristupačnosti i pretrazi slika.', 'Add short image descriptions to support accessibility and image search.', 'Ergänzen Sie kurze Bildbeschreibungen für Barrierefreiheit und Bildersuche.'],
  ['Većina slika nema opis; čitači ekrana i pretraživači ih ne razumiju.', 'Most images lack a description. Add alt text so screen reader users and search engines can understand them.', 'Den meisten Bildern fehlt eine Beschreibung. Ergänzen Sie Alt-Texte für Menschen mit Screenreadern und für Suchmaschinen.'],
  ['Strukturirani podaci', 'Structured data', 'Strukturierte Daten'],
  ['Neispravni JSON-LD blokovi: {0}. {1}', 'Invalid JSON-LD blocks: {0}. {1}', 'Ungültige JSON-LD-Blöcke: {0}. {1}'],
  ['Pronađeni tipovi: {0}.', 'Types found: {0}.', 'Gefundene Typen: {0}.'],
  ['Nisu pronađeni tipizirani JSON-LD entiteti.', 'No typed JSON-LD entities were found.', 'Es wurden keine JSON-LD-Entitäten mit Typangabe gefunden.'],
  ['Popravite neispravne JSON-LD blokove; pretraživači ih ignorišu.', 'Fix invalid JSON-LD blocks so search engines can read them.', 'Korrigieren Sie ungültige JSON-LD-Blöcke, damit Suchmaschinen sie lesen können.'],
  ['Opišite firmu i usluge tačnim strukturiranim podacima (Organization, LocalBusiness, Service).', 'Describe the business and its services with accurate structured data (Organization, LocalBusiness, Service).', 'Beschreiben Sie Unternehmen und Leistungen mit zutreffenden strukturierten Daten (Organization, LocalBusiness, Service).'],
  ['Podaci o poslovnom subjektu', 'Business entity data', 'Unternehmensdaten'],
  ['JSON-LD ne sadrži odgovarajući tip poslovnog subjekta.', 'The JSON-LD lacks a suitable business entity type.', 'Das JSON-LD enthält keinen passenden Typ für das Unternehmen.'],
  ['Povežite naziv organizacije, web stranicu, adresu i kontakt u Organization/LocalBusiness zapisu.', 'Link the organisation name, website, address and contact details in an Organization or LocalBusiness record.', 'Verknüpfen Sie Namen, Website, Adresse und Kontaktdaten in einem Organization- oder LocalBusiness-Eintrag.'],
  ['Pregled pri dijeljenju', 'Link sharing preview', 'Link-Vorschau beim Teilen'],
  ['Open Graph naslov i slika su postavljeni.', 'An Open Graph title and image are set.', 'Open-Graph-Titel und -Bild sind vorhanden.'],
  ['og:title nedostaje. og:image nedostaje.', 'Both og:title and og:image are missing.', 'og:title und og:image fehlen.'],
  ['og:title nedostaje.', 'og:title is missing.', 'og:title fehlt.'],
  ['og:image nedostaje.', 'og:image is missing.', 'og:image fehlt.'],
  ['Dodajte Open Graph naslov i sliku da link izgleda profesionalno na Facebooku, WhatsAppu i LinkedInu.', 'Add an Open Graph title and image for link previews on Facebook, WhatsApp and LinkedIn.', 'Ergänzen Sie Open-Graph-Titel und -Bild für Link-Vorschauen auf Facebook, WhatsApp und LinkedIn.'],
  ['Pitanja i odgovori', 'Questions and answers', 'Fragen und Antworten'],
  ['FAQPage oznake su pronađene; ne garantuju vidljivost ili proširene rezultate.', 'FAQPage markup was found. Its presence does not guarantee visibility or rich results.', 'FAQPage-Markup wurde gefunden. Dies garantiert weder Sichtbarkeit noch Rich-Suchergebnisse.'],
  ['FAQPage oznake nisu pronađene. Opcionalne su i prikladne samo uz stvarna pitanja i odgovore.', 'No FAQPage markup was found. It is optional and only appropriate for genuine questions and answers.', 'Es wurde kein FAQPage-Markup gefunden. Es ist optional und eignet sich nur für tatsächliche Fragen und Antworten.'],
  ['Put do upita', 'Enquiry path', 'Weg zur Anfrage'],
  ['Pronađen je obrazac, e-mail ili telefonska poveznica; slanje nije testirano.', 'A form, email link or phone link was found. Submission was not tested.', 'Ein Formular, E-Mail-Link oder Telefonlink wurde gefunden. Die Übermittlung wurde nicht getestet.'],
  ['Vraćeni HTML nema obrazac, e-mail ili telefonsku poveznicu.', 'The returned HTML has no form, email link or phone link.', 'Das gelieferte HTML enthält weder ein Formular noch einen E-Mail- oder Telefonlink.'],
  ['Ponudite jasan, pristupačan način kontakta na svakoj stranici.', 'Provide a clear, accessible contact option on each page.', 'Bieten Sie auf jeder Seite eine klare, zugängliche Kontaktmöglichkeit an.'],
  ['Informacije o uslugama', 'Service information', 'Informationen zu Leistungen'],
  ['Tekst spominje usluge ili ponudu. Ovo je ograničena provjera izraza.', 'The text mentions services or an offer. This check looks for specific terms.', 'Der Text erwähnt Leistungen oder ein Angebot. Die Prüfung sucht nach bestimmten Begriffen.'],
  ['U tekstu nisu pronađeni izrazi vezani za usluge i ponudu.', 'No terms related to services or offers were found in the text.', 'Im Text wurden keine Begriffe zu Leistungen oder Angeboten gefunden.'],
  ['Objasnite kome pomažete, šta nudite i sljedeći korak.', 'Explain who you help, what you offer and what to do next.', 'Erklären Sie, wem Sie helfen, was Sie anbieten und welcher Schritt folgt.'],
  ['Uputa za indeksiranje', 'Indexing directive', 'Indexierungsanweisung'],
  ['HTML sadrži noindex uputu: pretraživači ne prikazuju ovu stranicu.', 'The HTML contains a noindex directive asking search engines to exclude the page.', 'Das HTML enthält eine noindex-Anweisung, die Suchmaschinen zum Ausschluss der Seite auffordert.'],
  ['HTML nema noindex uputu. To ne dokazuje da je stranica indeksirana.', 'The HTML has no noindex directive. This alone cannot confirm that the page is indexed.', 'Das HTML enthält keine noindex-Anweisung. Ob die Seite indexiert ist, lässt sich daraus allein nicht ablesen.'],
  ['Uklonite noindex ako stranica treba biti pronađena u pretrazi.', 'Remove noindex if the page should appear in search.', 'Entfernen Sie noindex, wenn die Seite in der Suche erscheinen soll.'],
  ['Mobilni prikaz', 'Mobile display', 'Mobile Darstellung'],
  ['Viewport zapis postoji; stvarni raspored nije vizuelno testiran.', 'A viewport tag is present. The visual layout has not been tested.', 'Ein Viewport-Tag ist vorhanden. Das tatsächliche Layout wurde nicht visuell geprüft.'],
  ['Viewport zapis nedostaje; na telefonu se stranica prikazuje umanjeno.', 'The viewport tag is missing, so the page can appear scaled down on phones.', 'Der Viewport-Tag fehlt. Die Seite kann auf Smartphones verkleinert erscheinen.'],
  ['Dodajte viewport zapis i testirajte stvarni mobilni raspored.', 'Add a viewport tag and test the layout on mobile devices.', 'Ergänzen Sie einen Viewport-Tag und prüfen Sie das Layout auf Mobilgeräten.'],
  ['Jezik stranice', 'Page language', 'Seitensprache'],
  ['Označen jezik: {0}.', 'Declared language: {0}.', 'Angegebene Sprache: {0}.'],
  ['Jezik stranice nije označen.', 'No page language is declared.', 'Es wurde keine Seitensprache angegeben.'],
  ['Dodajte lang atribut (npr. bs) za čitače ekrana i pretraživače.', 'Set the lang attribute to the page language for screen readers and search engines.', 'Setzen Sie für Screenreader und Suchmaschinen das lang-Attribut passend zur Seitensprache.'],
  ['AI i Search snippet direktive', 'AI and search snippet directives', 'Snippet-Anweisungen für KI und Suche'],
  ['Meta robots sadrži nosnippet, što ograničava prikaz isječaka u pretrazi i AI pregledima.', 'The robots meta tag contains nosnippet, restricting excerpts in search and AI overviews.', 'Der Robots-Meta-Tag enthält nosnippet und schränkt damit Auszüge in Suche und KI-Übersichten ein.'],
  ['Postavljene su direktive max-snippet:-1 i max-image-preview:large za puni prikaz isječaka.', 'max-snippet:-1 and max-image-preview:large allow full snippets and large image previews.', 'max-snippet:-1 und max-image-preview:large erlauben vollständige Snippets und große Bildvorschauen.'],
  ['Robots direktiva: "{0}". Nema ograničenja isječaka (nosnippet).', 'Robots directive: "{0}". No nosnippet directive is present.', 'Robots-Anweisung: „{0}“. Es liegt keine nosnippet-Anweisung vor.'],
  ['Nema restriktivnih snippet direktiva; preporučuje se eksplicitno max-snippet:-1 i max-image-preview:large.', 'No restrictive snippet directives were found. Consider explicitly setting max-snippet:-1 and max-image-preview:large.', 'Es wurden keine einschränkenden Snippet-Anweisungen gefunden. Erwägen Sie ausdrücklich max-snippet:-1 und max-image-preview:large.'],
  ['Uklonite nosnippet ili kratki max-snippet limit na javnim stranicama koje želite prikazati u pretrazi i AI odgovorima.', 'Remove nosnippet or a short max-snippet limit from public pages you want included in search and AI answers.', 'Entfernen Sie nosnippet oder ein knappes max-snippet-Limit auf öffentlichen Seiten, die in Suche und KI-Antworten erscheinen sollen.'],
  ['Aktuelnost Schema.org tipova', 'Schema.org type support', 'Unterstützung für Schema.org-Typen'],
  ['Pronađeni tipovi koje je Google povukao iz podrške (2025): {0}.', 'Types found for which Google withdrew support in 2025: {0}.', 'Gefundene Typen, deren Unterstützung Google 2025 eingestellt hat: {0}.'],
  ['Nisu pronađeni zastarjeli Schema.org tipovi povučeni u Googleovom čišćenju 2025.', 'No Schema.org types affected by Google’s 2025 support changes were found.', 'Es wurden keine Schema.org-Typen gefunden, die von Googles Änderungen im Jahr 2025 betroffen sind.'],
  ['Zamijenite povučene tipove aktivnim entitetima (Organization, Service, Article, Product, BreadcrumbList) koji tačno prate vidljivi tekst.', 'Replace retired types with supported entities such as Organization, Service, Article, Product or BreadcrumbList that match the visible content.', 'Ersetzen Sie zurückgezogene Typen durch unterstützte Entitäten wie Organization, Service, Article, Product oder BreadcrumbList, die zum sichtbaren Inhalt passen.'],
  ['Porijeklo sadržaja i autorstvo (E-E-A-T)', 'Content provenance and authorship (E-E-A-T)', 'Herkunft und Urheberschaft der Inhalte (E-E-A-T)'],
  ['Pronađeni su i vidljivi podaci o autoru/ažuriranju i strukturirani signali porijekla.', 'Both visible author or update information and structured provenance signals were found.', 'Sichtbare Angaben zu Autor oder Aktualisierung sowie strukturierte Herkunftssignale wurden gefunden.'],
  ['Pronađen je djelimičan signal autorstva ili datuma; nedostaje potpuna veza između vidljivog potpisa i JSON-LD entiteta.', 'A partial author or date signal was found. The visible byline and JSON-LD are not fully linked.', 'Es gibt einen teilweisen Hinweis auf Autor oder Datum. Die sichtbare Autorenangabe und das JSON-LD sind nicht vollständig verknüpft.'],
  ['Nisu pronađeni jasni signali ko stoji iza sadržaja, kada je ažuriran niti urednička metodologija.', 'No clear information about authorship, updates or editorial methods was found.', 'Es wurden keine klaren Angaben zu Urheberschaft, Aktualisierung oder redaktioneller Methodik gefunden.'],
  ['Dodajte vidljiv potpis autora ili uredničkog tima, datum ažuriranja i link na metodologiju ili profil stranicu.', 'Add a visible author or editorial team byline, an update date and a link to the methodology or profile.', 'Ergänzen Sie eine sichtbare Autoren- oder Redaktionsangabe, das Aktualisierungsdatum und einen Link zur Methodik oder zum Profil.'],
  ['Spremnost pasusa za AI izdvajanje', 'Passages suitable for AI extraction', 'Eignung von Absätzen für KI-Auszüge'],
  ['Pronađeno {0} samostalnih pasusa od 30–90 riječi uz strukturirane liste ili tabele.', 'Self-contained passages of 30–90 words: {0}. Structured lists or tables are also present.', 'Eigenständige Absätze mit 30–90 Wörtern: {0}. Strukturierte Listen oder Tabellen sind ebenfalls vorhanden.'],
  ['Pronađeno {0} samostalnih pasusa od 30–90 riječi.', 'Self-contained passages of 30–90 words: {0}.', 'Eigenständige Absätze mit 30–90 Wörtern: {0}.'],
  ['Otvorite ključne H2/H3 cjeline kratkim, samostalnim odgovorom od 40–80 riječi kako bi pretraživači i AI sistemi lakše izdvojili tačan pasus.', 'Open key H2 or H3 sections with a self-contained answer of 40–80 words so search engines and AI systems can extract an accurate passage.', 'Beginnen Sie wichtige H2- oder H3-Abschnitte mit einer eigenständigen Antwort von 40–80 Wörtern, damit Suchmaschinen und KI-Systeme den passenden Absatz erfassen können.'],
  ['Odgovor servera', 'Server response', 'Serverantwort'],
  ['Stranica je stigla za {0} ms (jedno mjerenje s našeg servera, uključuje DNS i TLS). Nije Core Web Vitals mjerenje.', 'The page arrived in {0} ms in one measurement from our server, including DNS and TLS. Core Web Vitals were not measured.', 'Die Seite wurde in {0} ms empfangen. Einzelmessung von unserem Server einschließlich DNS und TLS. Core Web Vitals wurden nicht gemessen.'],
  ['Spor odgovor gubi posjetioce: provjerite hosting, keširanje i veličinu stranice.', 'Check hosting, caching and page size to improve a slow response.', 'Prüfen Sie Hosting, Caching und Seitengröße, um lange Antwortzeiten zu verkürzen.'],
  ['Upute za pretraživače', 'Crawler instructions', 'Crawling-Anweisungen'],
  ['robots.txt postoji i ne blokira ovu putanju.', 'robots.txt is present and allows this path.', 'robots.txt ist vorhanden und erlaubt diesen Pfad.'],
  ['robots.txt blokira ovu putanju za pretraživače.', 'robots.txt blocks this path for crawlers.', 'robots.txt sperrt diesen Pfad für Crawler.'],
  ['Provjerite da li je ovo ograničenje namjerno; blokirana stranica se ne pojavljuje u pretrazi.', 'Check whether the restriction on crawling this page is intentional.', 'Prüfen Sie, ob das Crawling dieser Seite absichtlich eingeschränkt ist.'],
  ['robots.txt nije potvrđen (HTTP {0}). Nedostatak robots.txt datoteke sam po sebi ne blokira pretraživače.', 'robots.txt could not be confirmed (HTTP {0}). A missing robots.txt file does not by itself block crawlers.', 'robots.txt konnte nicht bestätigt werden (HTTP {0}). Eine fehlende robots.txt allein sperrt keine Crawler.'],
  ['robots.txt nije sigurno dohvaćen. Pristup pretraživača nije potvrđen.', 'robots.txt could not be retrieved safely. Crawler access could not be confirmed.', 'robots.txt konnte nicht sicher abgerufen werden. Der Crawler-Zugriff ließ sich nicht bestätigen.'],
  ['XML sitemap je pronađen. Navedeni URL-ovi nisu pojedinačno provjereni.', 'An XML sitemap was found. Its URLs were not checked individually.', 'Eine XML-Sitemap wurde gefunden. Die aufgeführten URLs wurden nicht einzeln geprüft.'],
  ['Sitemap nije potvrđen na dvije uobičajene lokacije. Može postojati na drugoj putanji.', 'No sitemap was confirmed at the two usual locations. It may exist at another path.', 'An den beiden üblichen Stellen wurde keine Sitemap bestätigt. Sie kann unter einem anderen Pfad liegen.'],
  ['Objavite XML sitemap i prijavite ga u Google Search Console da nove stranice brže budu pronađene.', 'Publish an XML sitemap and submit it in Google Search Console to help new pages get discovered.', 'Veröffentlichen Sie eine XML-Sitemap und reichen Sie sie in der Google Search Console ein, um neue Seiten auffindbar zu machen.'],
];

const exact = new Map();
const templates = [];
for (const [source, en, de] of entries) {
  const translations = { en, de };
  if (source.includes('{0}')) {
    const parts = source.split(/\{\d+\}/).map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    templates.push({ pattern: new RegExp('^' + parts.join('(.*?)') + '$', 's'), translations });
  } else {
    exact.set(source, translations);
  }
}

export function auditText(text, locale) {
  if (!text || locale === 'bs') return text;
  const translation = exact.get(text);
  if (translation) return translation[locale];
  for (const { pattern, translations } of templates) {
    const match = pattern.exec(text);
    if (match) return translations[locale].replace(/\{(\d+)\}/g, (_, index) => match[Number(index) + 1]);
  }
  return text;
}

function localEvidence(check, locale) {
  // Quoted HTML belongs to the audited site and can itself match an interface string.
  if (['title', 'description'].includes(check.id) && check.severity !== 'critical') {
    return check.evidence.replace(/\((\d+) znakova\)$/, locale === 'en' ? '($1 characters)' : '($1 Zeichen)');
  }
  if (check.severity === 'good' && ['canonical', 'organization'].includes(check.id)) return check.evidence;
  if (check.id === 'headings' && check.severity === 'good' && check.evidence !== 'Jedan glavni naslov.') return check.evidence;
  return auditText(check.evidence, locale);
}

export function localAudit(report, locale) {
  if (locale === 'bs') return report;
  return {
    ...report,
    checks: report.checks.map(check => ({
      ...check,
      title: auditText(check.title, locale),
      evidence: localEvidence(check, locale),
      recommendation: auditText(check.recommendation, locale),
    })),
    limitations: report.limitations.map(text => auditText(text, locale)),
  };
}
