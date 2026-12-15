// Cluster 6 (December 2026): four guides built on Digital X's own evidence — the public catalogue, a review of
// this site's code, its three-language setup and live redirect/cache measurements. Every number traces to a dated
// source named in the guide's "Izvori" section. Do not add figures here without a source.
const a = (href, text) => `<a href="${href}">${text}</a>`;
const ext = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
const fig = (name, alt, caption) => `<figure class="guide-figure"><img src="/media/znanje/${name}.webp" srcset="/media/znanje/${name}-768.webp 768w, /media/znanje/${name}.webp 1200w" sizes="(max-width:760px) 92vw, 740px" width="1200" height="675" loading="lazy" decoding="async" alt="${alt}"><figcaption>${caption}</figcaption></figure>`;
const table = (head, rows) => `<div class="table-wrap"><table><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([th, ...td]) => `<tr><th scope="row">${th}</th>${td.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

export const cluster6Guides = [
  {
    slug: 'premium-web-ili-smart-website-launch', cluster: 'web', stage: 'planirati', minutes: 6, published: '2026-12-15',
    title: 'Web za 449 ili 499 KM: koji paket odabrati?',
    h1: 'Web stranica za 449 ili 499 KM: Premium web prisustvo ili Smart Website Launch?',
    desc: 'Razlika između paketa od 449 KM i 499 KM: šta dobijate, šta se dešava nakon tri mjeseca AI asistenta i koliko košta prva godina, uz primjer računice.',
    keywords: ['web stranica 449 km', 'smart website launch', 'premium web prisustvo', 'koji web paket odabrati', 'web stranica s ai asistentom cijena'],
    cover: {
      alt: 'Poređenje dva web paketa: Premium web prisustvo od 449 KM i Smart Website Launch od 499 KM s AI asistentom tri mjeseca',
      caption: 'Dva paketa, razlika od 50 KM na startu. Prava razlika se vidi od četvrtog mjeseca.',
    },
    diagram: '/media/znanje/cluster6-first-year-cost-diagram.webp',
    answer: 'Premium web prisustvo (od 449 KM) je bolji izbor ako vam treba uredna prezentacijska stranica i upiti preko kontakt forme. Smart Website Launch (499 KM) odaberite ako vas ljudi stalno pitaju iste stvari, posebno van radnog vremena, i imate odobrene odgovore za AI asistenta. Oba paketa se isporučuju za 7–14 radnih dana i u oba domena, kod i nalozi ostaju vaši.',
    sections: [
      ['Poređenje paketa iz javnog cjenovnika', `<p>Oba paketa su objavljena u našem ${a('/cjenovnik/', 'javnom cjenovniku')} s fiksnom cijenom i specifikacijom. Tabela ispod prenosi uslove sa stranica proizvoda, provjerene 15. decembra 2026.</p>
${table(['', 'Premium web prisustvo', 'Smart Website Launch'], [
  ['Cijena', 'od 449 KM (≈ €230), jednokratno', '499 KM (≈ €255), jednokratno'],
  ['Obim', 'Prezentacijska stranica: struktura, dizajn, mobilna verzija', 'Do 5 stranica'],
  ['Vizuelni stil', 'Uredan, brz, mobile-first', 'Cinematic vizuelno iskustvo'],
  ['AI asistent', 'Nije uključen', 'AI Lead Assistant, prva 3 mjeseca'],
  ['SEO', 'Osnovni tehnički SEO, meta oznake, sitemap, Schema.org', 'Čist indeksabilan HTML, osnovni tehnički SEO, Schema.org'],
  ['Rok', '7–14 radnih dana', '7–14 radnih dana nakon prijema materijala'],
  ['Vlasništvo', 'Domena, kod i nalozi ostaju vaši', 'Domena, kod i nalozi ostaju vaši'],
  ['Odustanak', '15 dana za ugovor na daljinu; puni povrat prije početka rada', 'Isto'],
])}
<p>Jedna razlika u formulaciji je bitna. ${a('/shop/product/web-presence/', 'Premium web prisustvo')} košta <strong>„od 449 KM“</strong>, pa cijena raste ako dogovorimo više stranica ili posebnu integraciju. ${a('/shop/product/smart-website-launch/', 'Smart Website Launch')} košta <strong>499 KM za do pet stranica</strong>, s fiksnom gornjom granicom obima.</p>`],
      ['Šta se dešava nakon tri mjeseca AI asistenta', `<p>U cjenovniku piše: nakon tri mjeseca stranica ostaje vaša. Asistenta možete isključiti ili nastaviti uz održavanje za 149 KM mjesečno.</p>
<ul><li><strong>Ako isključite asistenta</strong>, i dalje imate cinematic stranicu do pet stranica na vašoj domeni, s kontakt formom, bez mjesečnog troška za asistenta.</li>
<li><strong>Ako nastavite</strong>, prelazite na ${a('/shop/product/site-care/', 'održavanje stranice')} od 149 KM mjesečno. Održavanje ima tri nivoa: 49 KM (osnovno tehničko), 149 KM (uz održavanje AI asistenta) i 249 KM (uz održavanje automatizacija).</li></ul>
<p>Tri mjeseca su dovoljna da vidite koliko upita asistent zaista primi i koliko ih je korisno. O nastavku odlučujete na osnovu toga, a ne obećanja. Kako asistent odgovara samo iz odobrenih izvora, objašnjavamo u vodiču ${a('/znanje/ai-chatbot-rag-za-web-stranicu/', 'AI chatbot za web (RAG)')}.</p>`],
      ['Koliko košta prva godina: primjer računice', `<p>Ovo je primjer, ne ponuda. Računamo standardni obim bez dodataka. Domenu, hosting i eventualne doplate potvrđujemo pisano prije početka.</p>
${fig('cluster6-first-year-cost-diagram', 'Stubičasti grafikon troška prve godine: Premium 449 KM, Premium s osnovnim održavanjem 1.037 KM, Smart bez asistenta nakon tri mjeseca 499 KM, Smart s asistentom cijelu godinu 1.840 KM', 'Prva godina u četiri scenarija, izračunato iz javnih cijena (15. 12. 2026).')}
${table(['Scenarij', 'Izračun', 'Prva godina'], [
  ['Premium, bez održavanja', '449', '<strong>449 KM</strong>'],
  ['Premium + osnovno održavanje 12 mjeseci', '449 + 12 × 49', '<strong>1.037 KM</strong>'],
  ['Smart, asistent isključen nakon 3 mjeseca', '499', '<strong>499 KM</strong>'],
  ['Smart, asistent nastavljen od 4. mjeseca', '499 + 9 × 149', '<strong>1.840 KM</strong>'],
])}
<p>Zadnja dva reda uporedite s vrijednošću jednog upita. Ako jedan upit koji asistent uhvati u 22 sata vrijedi više od 149 KM, računica se brzo zatvara. Ako takvih upita nema, Premium je pametniji izbor, a asistenta možete dodati kasnije kao ${a('/shop/product/ai-concierge/', 'AI prodajnog asistenta (od 490 KM)')}. Kako izračunati cijenu upita, pišemo u vodiču ${a('/znanje/kako-mjeriti-rezultate-marketinga/', '6 brojeva za mjerenje marketinga')}.</p>`],
      ['Pet pitanja prije nego odaberete', `<ol><li><strong>Da li vas ljudi pitaju iste stvari?</strong> Radno vrijeme, cijene, termini, lokacija, otkazivanje. Ako da, asistent ima šta raditi.</li>
<li><strong>Da li upiti stižu van radnog vremena?</strong> Mnogi kupci pišu navečer i vikendom. Asistent je najkorisniji baš tada.</li>
<li><strong>Imate li odobrene odgovore?</strong> Asistent smije odgovarati samo iz sadržaja koji ste vi potvrdili. Bez toga ga ne treba uključivati.</li>
<li><strong>Prodaje li vam vizuelni utisak uslugu?</strong> Hotel, klinika, restoran ili brend imaju više koristi od cinematic prikaza nego, recimo, knjigovodstveni servis, kojem je važnija jasna lista usluga.</li>
<li><strong>Imate li fotografije koje smijete objaviti?</strong> Cinematic stranica bez dobrih fotografija gubi smisao. Ako ih nemate, planirajte ${a('/usluge/produkcija-sadrzaja/', 'produkciju sadržaja')}.</li></ol>
<p>Za Smart paket pripremite listu do pet stranica i za svaku odredite kuda vodi posjetioca. Na primjeru hotela: početna, sobe, sadržaji, lokacija i kontakt. Priložite fotografije koje smijete objaviti i odobrene odgovore o dolasku, rezervaciji i otkazivanju. Da li je cinematic stranica i brza, provjerite po listi iz vodiča ${a('/znanje/cinematic-web-brzina-pristupacnost/', 'Cinematic web bez kazne')}.</p>`],
      ['Već imate stranicu?', `<p>Onda vam možda ne treba nijedan od ova dva paketa. Prvo pokrenite besplatnu ${a('/usluge/x-signal/', 'X Signal analizu')} postojećeg sajta. Ona provjerava javni HTML i tehničke signale (naslove, canonical, strukturirane podatke, upute za indeksiranje) i pokazuje je li problem u stranici ili u putu do upita. Ponekad je dovoljna ${a('/shop/product/speed-optimization/', 'speed optimizacija od 99 KM')} ili ${a('/shop/product/landing-starter/', 'landing stranica od 199 KM')}. Širi pregled cijena na tržištu je u vodiču ${a('/blog/koliko-kosta-web-stranica-bih.html', 'Koliko košta web stranica u BiH')}.</p>`],
      ['Izvori', `<ul><li>${a('/cjenovnik/', 'Digital X cjenovnik')}, ${a('/shop/product/web-presence/', 'Premium web prisustvo')} i ${a('/shop/product/smart-website-launch/', 'Smart Website Launch')}: provjereno 15. decembra 2026.</li>
<li>${a('/otkazivanje-povrat.html', 'Otkazivanje, povrat i reklamacije')}.</li>
<li>Cijene su u KM. EUR je preračunat po fiksnom kursu 1 EUR = 1,95583 KM.</li></ul>`],
    ],
    faq: [
      ['Koja je razlika između paketa od 449 KM i 499 KM?', 'Premium web prisustvo (od 449 KM) je prezentacijska stranica s mobilnim dizajnom, osnovnim SEO-om i kontakt formom. Smart Website Launch (499 KM) uključuje cinematic web do pet stranica i AI Lead Assistant za prva tri mjeseca.'],
      ['Šta se dešava s AI asistentom nakon tri mjeseca?', 'Stranica ostaje vaša. Asistenta možete isključiti bez mjesečnog troška ili ga nastaviti uz paket održavanja od 149 KM mjesečno.'],
      ['Koliko traje izrada?', 'Oba paketa imaju plan isporuke od 7 do 14 radnih dana. Kod Smart paketa rok teče od prijema sadržaja i materijala.'],
      ['Kome pripada stranica?', 'Klijent zadržava 100% vlasništva nad domenom, kodom i nalozima u oba paketa.'],
      ['Mogu li odustati nakon narudžbe?', 'Imate 15 dana za odustanak kod ugovora na daljinu i puni povrat ako se odustane prije početka rada, prema dokumentu o otkazivanju i povratu.'],
    ],
    related: [['/shop/product/web-presence/', 'Premium web prisustvo — od 449 KM'], ['/shop/product/smart-website-launch/', 'Smart Website Launch — 499 KM'], ['/cjenovnik/', 'Cjenovnik i poređenje paketa']],
  },
  {
    slug: 'cinematic-web-brzina-pristupacnost', cluster: 'web', stage: 'izgraditi', minutes: 7, published: '2026-12-15',
    title: 'Cinematic web bez kazne: 4 problema s našeg sajta',
    h1: 'Cinematic web bez kazne za brzinu i pristupačnost: 4 problema koja smo našli na vlastitom sajtu',
    desc: 'Pregledali smo kod vlastite cinematic stranice: dvije pauze koje ne rade zajedno, reduced motion, Save-Data i keš. Šta smo popravili i kako provjeriti svoj sajt.',
    keywords: ['cinematic web stranica', 'animacije i brzina sajta', 'prefers-reduced-motion', 'save-data', 'wcag pauza animacije'],
    cover: {
      alt: 'Početna stranica digital-x-marketing.com s cinematic scenom, snimak live stranice',
      caption: 'Naša početna stranica: film, 3D scena i animirana pozadina rade zajedno, uz jednu pauzu za sve.',
    },
    diagram: '/media/znanje/cluster6-motion-contract-diagram.webp',
    answer: 'Cinematic stranica (film koji se pokreće skrolanjem, 3D scena, animirana pozadina) može biti brza i pristupačna samo ako svaki pokretni dio poštuje pauzu posjetioca, postavku „smanji pokret“ i štednju podataka na mobitelu. U pregledu vlastitog koda 13. decembra 2026. našli smo četiri mjesta gdje to nije bilo tako. Tri smo popravili, a četvrto se pokazalo manjim nego što je izgledalo.',
    sections: [
      ['Kako je naša početna stranica složena', `<p>Prodajemo ${a('/usluge/cinematic-web-stranice/', 'cinematic web stranice')}. Ako tvrdimo da efekti ne moraju kočiti stranicu, trebamo pokazati i gdje smo sami pogriješili. Na digital-x-marketing.com se pokreću tri stvari:</p>
<ul><li><strong>Film na početnoj:</strong> niz sličica koje se smjenjuju dok skrolate, 180 na mobitelu i 360 na računaru. Dekodiramo najviše šest sličica istovremeno, a u memoriji držimo ograničen broj.</li>
<li><strong>3D scena:</strong> učitava se tek kad zatreba. Uz uključenu štednju podataka (Save-Data) posjetilac dobija statičnu sliku umjesto 3D-a.</li>
<li><strong>Pozadina od 0 i 1:</strong> crta se na canvasu, oko 30 sličica u sekundi, s ograničenom rezolucijom i pauzira se kad nije vidljiva.</li></ul>
<p>Sve to je bilo u redu. Problemi su bili na spojevima između tih dijelova.</p>`],
      ['Problem 1: dvije tipke za pauzu koje nisu znale jedna za drugu', `<p><strong>Šta smo našli:</strong> na početnoj su postojale dvije kontrole za pauzu. Ona u sceni zaustavljala je samo 3D putovanje, a ona u podnožju film i pozadinu. Posjetilac koji pritisne vidljivu pauzu u sceni i dalje je gledao film i „kišu“ brojeva.</p>
<p><strong>Zašto je bitno:</strong> kriterij ${ext('https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html', 'WCAG 2.2.2 (Pause, Stop, Hide)')} traži da sadržaj koji se sam kreće, traje duže od pet sekundi i prikazuje se uz drugi sadržaj, ima način da se zaustavi. Pauza koja zaustavi samo dio pokreta ne ispunjava taj cilj.</p>
<p><strong>Šta smo promijenili:</strong> pauza je sada jedno zajedničko stanje stranice. Svaka kontrola ga mijenja, a film, 3D i pozadina ga čitaju.</p>`],
      ['Problem 2: postavka „smanji pokret“ pročitana samo jednom', `<p><strong>Šta smo našli:</strong> film i 3D scena slušali su promjenu sistemske postavke ${ext('https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', 'prefers-reduced-motion')}. Pozadina od brojeva ju je pročitala samo pri učitavanju. Ko uključi „smanji pokret“ dok je na stranici, nastavio bi gledati kako pozadina pada.</p>
<p><strong>Zašto je bitno:</strong> ljudi uključuju tu postavku zbog vrtoglavice, migrene ili koncentracije, često baš onda kad im animacija zasmeta.</p>
<p><strong>Šta smo promijenili:</strong> umjesto da svaki efekat sam provjerava postavke, postoji jedno zajedničko pravilo pokreta za cijelu stranicu. Ono prati četiri stvari i obavještava svaki efekat kad se bilo šta promijeni.</p>
${fig('cluster6-motion-contract-diagram', 'Dijagram zajedničkog pravila pokreta: četiri ulaza (smanji pokret, pauza posjetioca, skrivena kartica, štednja podataka) vode u jedno stanje koje čitaju film, 3D scena i animirana pozadina', 'Jedno pravilo pokreta za cijelu stranicu: četiri ulaza, tri efekta, isto ponašanje.')}`],
      ['Problem 3: štednja podataka blokirala je pripremu filma, ali ne i film', `<p><strong>Šta smo našli:</strong> film je imao dva okidača. Prvi počinje pripremu sličica kad je film još 1.200 piksela ispod ekrana i poštovao je ${ext('https://developer.mozilla.org/en-US/docs/Web/API/NetworkInformation/saveData', 'Save-Data')}. Drugi pokreće učitavanje kad film postane vidljiv i nije ga poštovao. Mobitel sa štednjom podataka mogao je preuzeti do 180 sličica čim posjetilac dođe do filma.</p>
<p><strong>Šta smo promijenili:</strong> uz Save-Data film se ne preuzima sam. Posjetilac vidi poruku „Film je pauziran radi uštede podataka. Odaberite poglavlje ili pomjerite klizač.“ i sam odlučuje hoće li ga pokrenuti.</p>`],
      ['Problem 4: keš glavnih skripti, i zašto prvo mjerimo', `<p><strong>Šta smo našli u kodu:</strong> dvije glavne skripte nemaju „otisak“ sadržaja u nazivu, pa je prema lokalnoj konfiguraciji izgledalo da se ne keširaju i da ih svaka stranica ponovo preuzima.</p>
<p><strong>Šta smo izmjerili na živom sajtu 15. decembra 2026:</strong> server šalje zaglavlje <code>public, max-age=0, must-revalidate</code> i ETag. Preglednik pri svakom posjetu pita server je li se datoteka promijenila. Ako nije, dobija odgovor <code>304</code> bez sadržaja (0 bajta) umjesto ponovnog preuzimanja oko 56 KB po datoteci.</p>
${table(['Datoteka', 'Veličina', 'Cache-Control (live)', 'Ponovni posjet'], [
  ['Glavna skripta (main.js)', '55.983 B', 'public, max-age=0, must-revalidate', '304, 0 B'],
  ['3D scena (deck.js)', '56.146 B', 'public, max-age=0, must-revalidate', 'Uslovni zahtjev (ETag)'],
])}
<p><strong>Zaključak:</strong> stvarni trošak je jedan dodatni zahtjev serveru po stranici, a ne ponovno preuzimanje. To vrijedi popraviti nazivima s otiskom i dugim kešom, ali nije hitno. Pouka za svaki projekat: ${a('/znanje/core-web-vitals-optimizacija-brzine/', 'brzinu mjerite na živom sajtu')}, ne samo u konfiguraciji.</p>`],
      ['Provjerite svoju cinematic stranicu za 10 minuta', `<p>Ove provjere možete uraditi bez programera, u Chromeu ili Edgeu:</p>
<ol><li><strong>Pauza:</strong> pritisnite pauzu. Zaustavlja li se sve što se kreće, uključujući pozadinu i video?</li>
<li><strong>Smanji pokret:</strong> uključite smanjenje animacija u postavkama sistema (Windows: Pristupačnost → Vizuelni efekti → Animacijski efekti; iPhone: Pristupačnost → Pokret → Smanji pokret). Probajte i dok je stranica otvorena.</li>
<li><strong>Štednja podataka:</strong> na Androidu uključite uštedu podataka i otvorite stranicu na mobilnoj mreži. Kreće li video sam od sebe?</li>
<li><strong>Keš:</strong> otvorite DevTools (F12) → Network i osvježite stranicu dva puta. Glavni JS i CSS pri drugom učitavanju trebaju doći iz keša ili kao <code>304</code>.</li>
<li><strong>Tekst bez efekata:</strong> je li naslov čitljiv i ponuda jasna i kad animacija ne radi?</li>
<li><strong>Tastatura:</strong> možete li tipkom Tab doći do pauze i do glavnog poziva na akciju?</li></ol>
<p>Za tehničke SEO signale (naslovi, canonical, strukturirani podaci) pokrenite besplatnu ${a('/usluge/x-signal/', 'X Signal analizu')}. Ona ne mjeri pristupačnost animacija, pa za to koristite listu iznad. Ako birate paket s cinematic stranicom, pogledajte i ${a('/znanje/premium-web-ili-smart-website-launch/', 'poređenje paketa od 449 i 499 KM')}.</p>`],
      ['Izvori i metodologija', `<ul><li>Interni pregled koda digital-x-marketing.com, 13. decembar 2026; stanje ispravki provjereno u produkcijskom kodu 15. decembra 2026.</li>
<li>Zaglavlja i uslovni zahtjevi izmjereni na živom sajtu 15. decembra 2026 (curl, HEAD i If-None-Match).</li>
<li>${ext('https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html', 'W3C: Understanding SC 2.2.2 Pause, Stop, Hide')} · ${ext('https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', 'MDN: prefers-reduced-motion')} · ${ext('https://developer.mozilla.org/en-US/docs/Web/API/NetworkInformation/saveData', 'MDN: NetworkInformation.saveData')}</li></ul>`],
    ],
    faq: [
      ['Usporava li cinematic web stranicu?', 'Ne mora. Film i 3D trebaju se učitavati tek kad zatrebaju, poštovati štednju podataka i zaustavljati se kad nisu vidljivi. Problem nastaje kad efekti ne dijele ista pravila.'],
      ['Šta je prefers-reduced-motion?', 'To je sistemska postavka kojom korisnik traži manje animacija. Dobra stranica je poštuje odmah, i kad se uključi dok je stranica otvorena.'],
      ['Mora li animacija na stranici imati pauzu?', 'Prema WCAG 2.2.2, sadržaj koji se sam kreće duže od pet sekundi uz drugi sadržaj mora imati način da se zaustavi. Pauza treba zaustaviti sav takav pokret, ne samo dio.'],
      ['Šta je Save-Data?', 'To je signal preglednika da korisnik štedi mobilne podatke. Stranica tada ne bi trebala sama preuzimati velike medije, poput filma od stotinu sličica.'],
      ['Kako provjeriti keš na svom sajtu?', 'U DevTools → Network osvježite stranicu dva puta. Glavne skripte i stilovi pri drugom učitavanju trebaju doći iz keša ili kao odgovor 304 bez sadržaja.'],
    ],
    related: [['/usluge/cinematic-web-stranice/', 'Cinematic web stranice'], ['/primjeri-web-stranica/', 'Primjeri web stranica'], ['/shop/product/speed-optimization/', 'Speed optimizacija — od 99 KM']],
  },
  {
    slug: 'visejezicna-web-stranica-bih-dijaspora', cluster: 'web', stage: 'izgraditi', minutes: 7, published: '2026-12-15',
    title: 'Web stranica na BS, EN i DE za BiH i dijasporu',
    h1: 'Višejezična web stranica za BiH i dijasporu: kako smo postavili bosanski, engleski i njemački',
    desc: 'Kako firma iz BiH može imati sajt na bosanskom, engleskom i njemačkom: posebni URL-ovi, hreflang, cijene u KM i EUR, provjera prevoda i šta prevesti prvo.',
    keywords: ['višejezična web stranica', 'web stranica za dijasporu', 'hreflang bs en de', 'web stranica na njemačkom bih', 'cijene u km i eur'],
    cover: {
      alt: 'Njemačka verzija početne stranice digital-x-marketing.com, snimak live stranice /de/',
      caption: 'Njemačka verzija našeg sajta: poseban URL, isti entitet, cijene u KM uz ekvivalent u eurima.',
    },
    diagram: '/media/znanje/cluster6-hreflang-map-diagram.webp',
    answer: 'Firma iz BiH koja radi s kupcima u Njemačkoj, Austriji ili Švicarskoj treba posebnu stranicu za svaki jezik, na posebnom URL-u, s recipročnim hreflang oznakama. Cijene prikažite u KM uz ekvivalent u eurima po fiksnom kursu. Strojni prevod koristite kao nacrt koji čovjek provjeri. Naš sajt tako ima 349 URL-ova u sitemapi: 134 na bosanskom, 108 na engleskom i 107 na njemačkom.',
    sections: [
      ['Svaki jezik dobija svoj URL', `<p>Mnogi naši klijenti imaju kupce u dijaspori. Naš sajt koristi jednostavnu strukturu: <code>/</code> za bosanski, <code>/en/</code> za engleski i <code>/de/</code> za njemački.</p>
<p>Jezik ne mijenjamo automatski prema lokaciji posjetioca. Čovjek iz Beča može htjeti bosansku verziju, a Google mora moći vidjeti sve verzije. ${ext('https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites', 'Google za višejezične sajtove')} savjetuje da se ne preusmjerava automatski prema pretpostavljenom jeziku, nego da korisnik sam bira.</p>
${table(['Jezik', 'Prefiks', 'URL-ova u sitemapi'], [
  ['Bosanski', '/', '134'],
  ['Engleski', '/en/', '108'],
  ['Njemački', '/de/', '107'],
  ['Ukupno', '', '349'],
])}
<p>Nisu sve stranice prevedene, i to je namjerno. Prevodimo ono što kupci iz inostranstva zaista čitaju, o čemu je riječ niže.</p>`],
      ['Hreflang oznake moraju ići u oba smjera', `<p>Svaka stranica u zaglavlju navodi sve svoje jezične verzije: <code>bs</code>, <code>en</code>, <code>de</code> i <code>x-default</code> (kod nas bosanska verzija). Pravilo iz ${ext('https://developers.google.com/search/docs/specialty/international/localized-versions', 'Google dokumentacije')}: oznake moraju biti recipročne. Ako engleska stranica pokazuje na njemačku, njemačka mora pokazivati nazad.</p>
${fig('cluster6-hreflang-map-diagram', 'Mapa hreflang veza: bosanska, engleska i njemačka verzija iste stranice povezane recipročnim strelicama, x-default pokazuje na bosansku verziju', 'Recipročne hreflang veze između tri jezične verzije, uz x-default na bosansku.')}
<p>Dvije greške koje sprječavamo automatskim testovima:</p>
<ul><li><strong>Linkovi u podnožju na pogrešnom jeziku.</strong> Na engleskoj stranici linkovi na privatnost, uslove i kontakt moraju voditi na englesku verziju tih stranica.</li>
<li><strong>Pregledne stranice u indeksu.</strong> Stranice koje još nisu za javnost dobijaju <code>noindex,follow</code> i nemaju jezične alternative, da ne bi završile u Googleu kao „prevod“.</li></ul>`],
      ['Cijene u KM, uz EUR po fiksnom kursu', `<p>Konvertibilna marka je fiksno vezana za euro: <strong>1 EUR = 1,95583 KM</strong>. Zato na engleskoj i njemačkoj verziji prikazujemo cijenu u KM i ekvivalent u eurima, izračunat automatski:</p>
${table(['Na bosanskom', 'Na engleskom', 'Na njemačkom'], [
  ['499 KM', '499 KM (≈ €255)', '499 KM (≈ 255 €)'],
  ['49/149/249 KM', '≈ €25/€76/€127', '≈ 25/76/127 €'],
])}
<p>KM je cijena, euro je orijentacija. Ne zaokružujemo ručno na svakoj stranici, jer se onda iste cijene razlikuju od stranice do stranice. Pazite i na format: na njemačkom je <code>255 €</code>, na engleskom <code>€255</code>. Primjer je naš ${a('/cjenovnik/', 'cjenovnik')} na sva tri jezika.</p>`],
      ['Prevod je nacrt, provjera je obavezna', `<p>Naš proces ima tri sloja:</p>
<ol><li><strong>Strojni nacrt.</strong> Tekst prvo prevode lokalni modeli za prevođenje (OPUS-MT) koji rade na našem računaru, bez slanja teksta vanjskoj usluzi.</li>
<li><strong>Pregledani prevodi.</strong> Rečenice koje čovjek ispravi čuvaju se posebno i imaju prednost nad strojnim prevodom, pa se ne gube kad ponovo pokrenemo prevođenje.</li>
<li><strong>Test čistoće jezika.</strong> Prije objave test provjerava da na engleskim i njemačkim stranicama nije ostao nijedan bosanski tekst: u naslovima, tabelama, opisima slika i potpisima. Ako ostane, objava ne prolazi.</li></ol>
<p>Strojni prevod je dobar za obim, ali griješi u terminologiji, npr. kako se u B2B njemačkom kaže „upit“ ili „ponuda“. Zato najvažnije stranice uvijek pregleda čovjek: cjenovnik, kontakt i stranice usluga.</p>`],
      ['Jedna firma, tri jezika u strukturiranim podacima', `<p>U ${a('/znanje/schema-markup-za-ai-pretragu/', 'Schema.org podacima')} firma je jedna bez obzira na jezik: ista organizacija i isti web sajt imaju isti identifikator na sve tri verzije. Mijenja se sama stranica: svaka ima svoj <code>inLanguage</code> (<code>bs</code>, <code>en</code> ili <code>de</code>) i datum zadnje izmjene. Tako pretraživači i AI sistemi vide tri prevoda jedne firme, a ne tri različite firme.</p>`],
      ['Šta prevesti prvo', `<p>Ne morate prevesti cijeli sajt odjednom. Za firmu iz BiH koja cilja dijasporu ovaj redoslijed obično ima smisla:</p>
<ol><li><strong>Početna i kontakt:</strong> ko ste, gdje ste, koji jezici se govore.</li>
<li><strong>Cijene ili okvirne cijene</strong> u KM i EUR, s napomenom šta je uključeno.</li>
<li><strong>Dvije ili tri glavne usluge</strong> koje zaista prodajete kupcima vani.</li>
<li><strong>Pravne stranice:</strong> privatnost i uslovi, posebno ako primate upite iz EU. Više u vodiču ${a('/znanje/gdpr-pristupacnost-web-stranice/', 'GDPR, kolačići i pristupačnost')}.</li>
<li><strong>Blog i vodiči</strong>, tek kad su osnove stabilne.</li></ol>
<p>Bolje je pet dobro prevedenih stranica nego pedeset loše prevedenih. Ako gradite i lokalne stranice za više gradova, pogledajte ${a('/znanje/lokalni-seo-vise-gradova-bih/', 'lokalni SEO bez doorway stranica')}.</p>`],
      ['Brza provjera vašeg sajta', `<ul><li>Otvorite izvorni kod (Ctrl+U) i potražite <code>hreflang</code>. Postoje li oznake za sve jezike i <code>x-default</code>?</li>
<li>Na engleskoj verziji kliknite „Privatnost“ u podnožju. Vodi li na englesku stranicu?</li>
<li>Uporedite istu cijenu na dvije jezične verzije. Je li ista?</li>
<li>Na engleskoj stranici pretražite (Ctrl+F) slova č, ć, š, ž i đ. Ako nađete domaće riječi, prevod nije završen.</li>
<li>Provjerite da sve jezične verzije završavaju na istoj glavnoj domeni, bez lanca preusmjerenja. Kako, pišemo u vodiču ${a('/znanje/preusmjerenja-www-http-301-308/', 'www, HTTP i 301/308 preusmjerenja')}.</li></ul>
<p>Besplatna ${a('/usluge/x-signal/', 'X Signal analiza')} provjerava oznaku jezika, canonical i strukturirane podatke na javnom HTML-u. Svi naši paketi, od ${a('/shop/product/web-presence/', 'Premium web prisustva')} do ${a('/shop/product/smart-website-launch/', 'Smart Website Launcha')}, podržavaju bosanski, hrvatski, srpski, engleski i njemački.</p>`],
      ['Izvori', `<ul><li>Sitemapa digital-x-marketing.com (349 URL-ova, uključujući ovaj vodič), stanje 15. decembra 2026.</li>
<li>Interna pravila lokalizacije i testovi jezika sajta.</li>
<li>${ext('https://developers.google.com/search/docs/specialty/international/localized-versions', 'Google Search Central: Localized versions of your pages')} · ${ext('https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites', 'Google Search Central: Managing multi-regional and multilingual sites')}</li></ul>`],
    ],
    faq: [
      ['Kako napraviti web stranicu na više jezika?', 'Napravite poseban URL za svaki jezik (npr. /en/ i /de/), povežite verzije recipročnim hreflang oznakama s x-default i ne preusmjeravajte posjetioce automatski prema lokaciji.'],
      ['Šta je hreflang?', 'Hreflang je oznaka u zaglavlju stranice koja pretraživaču kaže koje jezične verzije iste stranice postoje. Oznake moraju biti recipročne: svaka verzija navodi sve ostale.'],
      ['Treba li prikazivati cijene u eurima?', 'Za kupce iz EU i Švicarske korisno je prikazati KM uz ekvivalent u eurima po fiksnom kursu 1 EUR = 1,95583 KM, izračunat automatski da cijene budu iste na svim stranicama.'],
      ['Može li se koristiti automatski prevod?', 'Može kao nacrt. Najvažnije stranice, poput cjenovnika, kontakta i usluga, treba pregledati čovjek, jer strojni prevod griješi u stručnoj terminologiji.'],
      ['Koje stranice prevesti prvo?', 'Početnu i kontakt, zatim cijene, dvije ili tri glavne usluge i pravne stranice. Blog i vodiči dolaze kad su osnove stabilne.'],
    ],
    related: [['/cjenovnik/', 'Cjenovnik na BS, EN i DE'], ['/shop/product/web-presence/', 'Premium web prisustvo — od 449 KM'], ['/usluge/x-signal/', 'Besplatna X Signal analiza']],
  },
  {
    slug: 'preusmjerenja-www-http-301-308', cluster: 'seo', stage: 'pronadjen', minutes: 6, published: '2026-12-15',
    title: 'WWW, HTTP i 301/308 preusmjerenja: provjera',
    h1: 'Koliko skokova do vaše početne stranice? WWW, HTTP i 301/308 preusmjerenja',
    desc: 'Izmjerili smo preusmjerenja na vlastitoj domeni: 0, 1 ili 2 skoka i 308 umjesto 301. Šta to znači za Google i kako provjeriti svoj sajt za pet minuta.',
    keywords: ['301 308 preusmjerenje', 'www i https preusmjerenje', 'redirect chain seo', 'kako provjeriti preusmjerenje', 'canonical domena'],
    cover: {
      alt: 'Lanac preusmjerenja od http://www do https adrese bez www, prikazan kao niz skokova',
      caption: 'Četiri adrese, jedna glavna domena. Cilj je jedan skok iz svake varijante.',
    },
    diagram: '/media/znanje/cluster6-redirect-hops-diagram.webp',
    answer: 'Vaš sajt je dostupan na najmanje četiri adrese: sa i bez www, preko http i https. Sve četiri trebaju trajnim preusmjerenjem (301 ili 308) završiti na jednoj adresi, idealno u jednom skoku. Google oba statusa tretira kao trajna. Na vlastitoj domeni izmjerili smo 0, 1, 1 i 2 skoka: lanac od dva skoka nije katastrofa, ali je nepotreban.',
    sections: [
      ['Šta smo izmjerili na vlastitoj domeni', `<p>Dana 12. decembra 2026. poslali smo 24 HEAD zahtjeva na digital-x-marketing.com: šest važnih stranica (početna, cjenovnik i četiri stranice izrade weba i web shopa), svaku preko četiri varijante adrese. Ponovili smo provjeru za početnu stranicu 15. decembra, s istim rezultatom.</p>
${table(['Varijanta adrese', 'Skokova', 'Put'], [
  ['<code>https://digital-x-marketing.com</code>', '0', 'Direktno na stranicu'],
  ['<code>http://digital-x-marketing.com</code>', '1', '→ https, bez www'],
  ['<code>https://www.<wbr>digital-x-marketing.com</code>', '1', '→ bez www'],
  ['<code>http://www.<wbr>digital-x-marketing.com</code>', '<strong>2</strong>', '→ https s www → bez www'],
])}
${fig('cluster6-redirect-hops-diagram', 'Grafikon broja skokova po varijanti adrese: https bez www 0, http bez www 1, https s www 1, http s www 2', 'Broj preusmjerenja do glavne adrese za četiri varijante (12. i 15. 12. 2026).')}
<ul><li><strong>Svih 24 zahtjeva završilo je statusom 200 na istoj putanji.</strong> Nijedna stranica nije bačena na početnu.</li>
<li><strong>Nije bilo petlji.</strong></li>
<li><strong>Parametri u adresi (npr. <code>?utm_source=...</code>) su sačuvani</strong>, pa mjerenje kampanja radi.</li>
<li><strong>Server je vratio 308, iako pravila u našem kodu traže 301.</strong> Razlog je ponašanje hosting platforme, ne greška u stranici.</li></ul>`],
      ['Da li je 308 problem za Google?', `<p>Nije. ${ext('https://developers.google.com/search/docs/crawling-indexing/301-redirects', 'Google u dokumentaciji o preusmjerenjima')} navodi i <code>301</code> i <code>308</code> kao <strong>trajna</strong> preusmjerenja. Googlebot ih prati i koristi kao signal da je odredište kanonska adresa. Razlika je tehnička: ${ext('https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/308', '308')} zabranjuje pregledniku da promijeni metodu zahtjeva (npr. POST u GET). Za obične stranice to ne mijenja ništa.</p>
<p>Problem su <strong>privremena</strong> preusmjerenja (<code>302</code>, <code>307</code>) tamo gdje treba trajno. Kod njih Google ne tretira odredište kao kanonsko, pa u rezultatima može ostati stara adresa.</p>
${table(['Status', 'Vrsta', 'Kanonsko odredište za Google'], [
  ['301', 'Trajno', 'Da'],
  ['308', 'Trajno', 'Da'],
  ['302 / 307', 'Privremeno', 'Ne (izvor može ostati u rezultatima)'],
])}`],
      ['Da li su dva skoka problem?', `<p>Rijetko ozbiljan, ali vrijedi ga ukloniti:</p>
<ul><li>svaki skok je dodatni krug do servera prije nego posjetilac vidi išta, što se najviše osjeti na sporoj mobilnoj mreži;</li>
<li>duži lanci se lakše pokvare pri sljedećoj selidbi ili redizajnu, kad se na postojeći lanac doda novo pravilo.</li></ul>
<p>Kod nas <code>http://www</code> koristi malo posjetilaca, uglavnom preko starih linkova. Zato to nismo „popravljali“ na brzinu novim pravilom u kodu: drugo pravilo preko postojećeg lako napravi petlju. Prvo provjeravamo postavke hosting platforme.</p>`],
      ['Provjerite svoj sajt za pet minuta', `<p>U PowerShellu (Windows) ili Terminalu (Mac) pokrenite za svaku varijantu, uz vašu domenu umjesto <code>vasa-domena.ba</code>:</p>
<pre><code>curl -sIL http://www.vasa-domena.ba
curl -sIL http://vasa-domena.ba
curl -sIL https://www.vasa-domena.ba
curl -sIL https://vasa-domena.ba</code></pre>
<ul><li>Broj linija koje počinju s <code>HTTP/</code>, umanjen za jedan, je broj skokova.</li>
<li>Svaki skok treba biti <code>301</code> ili <code>308</code>, ne <code>302</code> ili <code>307</code>.</li>
<li>Zadnja linija treba biti <code>200</code>, na istoj adresi za sve četiri varijante.</li>
<li>Probajte i unutrašnju stranicu, npr. <code>/kontakt</code>, da vidite vodi li na <code>/kontakt</code>, a ne na početnu.</li></ul>`],
      ['Šta tražiti od programera ili hostinga', `<ol><li>Odaberite jednu glavnu adresu (sa ili bez www, uvijek https).</li>
<li>Neka svaka druga varijanta ide direktno na nju, u jednom skoku, trajnim preusmjerenjem.</li>
<li>Neka se putanja i parametri čuvaju.</li>
<li>Neka <code>canonical</code> oznaka na stranicama pokazuje na istu glavnu adresu. U našoj ${a('/znanje/tehnicki-seo-audit-checklist/', 'X Signal analizi 78 BiH poslovnih sajtova')} 21 od 78 sajtova (26,9%) nije imao canonical oznaku.</li></ol>
<p>Ako planirate redizajn ili selidbu domene, preusmjerenja su dio većeg posla. Pročitajte ${a('/znanje/redizajn-web-stranice-bez-gubitka-seo/', 'redizajn bez gubitka SEO pozicija')}. Za sajt na više jezika provjerite i da sve verzije koriste istu glavnu domenu, kako pišemo u vodiču ${a('/znanje/visejezicna-web-stranica-bih-dijaspora/', 'višejezična web stranica za BiH i dijasporu')}.</p>`],
      ['Izvori i metodologija', `<ul><li>Interno mjerenje Digital X: 24 HEAD zahtjeva na digital-x-marketing.com, 12. decembar 2026; ponovljeno za početnu 15. decembra 2026.</li>
<li>X Signal benchmark 78 javnih BiH poslovnih sajtova, 22. novembar 2026: canonical prisutan na 57 od 78.</li>
<li>${ext('https://developers.google.com/search/docs/crawling-indexing/301-redirects', 'Google Search Central: Redirects and Google Search')} · ${ext('https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/308', 'MDN: 308 Permanent Redirect')}</li></ul>`],
    ],
    faq: [
      ['Koja je razlika između 301 i 308 preusmjerenja?', 'Oba su trajna i Google ih jednako koristi kao signal kanonske adrese. Razlika je da 308 ne dozvoljava pregledniku da promijeni metodu zahtjeva, npr. iz POST u GET.'],
      ['Koliko preusmjerenja smije imati domena?', 'Cilj je jedan skok iz svake varijante adrese (http, https, sa i bez www) do glavne adrese. Lanci od dva ili više skokova dodaju čekanje i lakše se pokvare pri redizajnu.'],
      ['Da li je bolje sa www ili bez?', 'Nijedna opcija nije bolja za SEO. Bitno je odabrati jednu, preusmjeriti ostale na nju trajnim preusmjerenjem i usaglasiti canonical oznake.'],
      ['Kako provjeriti preusmjerenja na svom sajtu?', 'Pokrenite curl -sIL za sve četiri varijante adrese i provjerite da svaka završava statusom 200 na istoj adresi, uz 301 ili 308 na svakom skoku.'],
      ['Šta ako sajt koristi 302 preusmjerenje?', 'Za trajnu promjenu adrese 302 nije pravi izbor, jer Google tada ne tretira odredište kao kanonsko. Zamijenite ga s 301 ili 308.'],
    ],
    related: [['/usluge/x-signal/', 'Besplatna X Signal analiza'], ['/znanje/tehnicki-seo-audit-checklist/', 'Tehnički SEO audit u 15 minuta'], ['/shop/product/seo-aeo/', 'SEO · GEO · AEO — od 249 KM']],
  },
];
