// Digital X Shop. The static and interactive views share the same catalogue and studio renderer.
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {categories,products,previewPath:path}=require('../.concierge/catalogue.cjs');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MEDIA='/ai-concierge-preview/media/shop-silver';
export const ISLE_ORDER=['web','ai','automation','growth','content'];
const money=p=>p.priceMinor==null?'Procjena po zahtjevu':`${p.id==='smart-website-launch'?'':'od '}${(p.priceMinor/100).toLocaleString('bs-BA')} KM`;
const byCategory=id=>products.filter(p=>p.category===id);
// Products in category order, the order the Assembler's orbit and the comparison table use.
const ordered=()=>ISLE_ORDER.flatMap(byCategory);

const T=(bs,en,de)=>[bs,en,de];
// New visible copy on /shop/ in EN and DE (merged into the page dictionaries by localize-pages.mjs).
export const shopTranslations=(()=>{
 const list=[
  T('Svi paketi','All packages','Alle Pakete'),
  T('Digital X Shop','Digital X Shop','Digital X Shop'),
  T('Paketi i početne cijene digitalnih usluga.','Digital service packages and starting prices.','Digitale Leistungen und Einstiegspreise.'),
  T('DIGITAL X SHOP / MARKETPLACE DIGITALNIH RJEŠENJA','DIGITAL X SHOP / MARKETPLACE OF DIGITAL SOLUTIONS','DIGITAL X SHOP / MARKTPLATZ DIGITALER LÖSUNGEN'),
  T('kategorija','categories','Kategorien'),T('paketa','packages','Pakete'),T('početne cijene u KM','starting prices in KM','Startpreise in KM'),
  T('Istražite pakete ↓','Explore the packages ↓','Pakete ansehen ↓'),T('Sastavite sistem ↓','Build your system ↓','System zusammenstellen ↓'),
  T('Pet kategorija paketa oko Digital X jezgre','Five package categories around the Digital X core','Fünf Paketkategorien rund um den Digital-X-Kern'),
  T('Prikaži pakete','Show packages','Pakete zeigen'),T('Sakrij pakete','Hide packages','Pakete ausblenden'),T('Zatvori','Close','Schließen'),
  T('Kategorija','Category','Kategorie'),T('Otvorite kategoriju ↗','Open the category ↗','Kategorie öffnen ↗'),
  T('IZLOŽBA PAKETA','PACKAGE EXHIBITION','PAKETAUSSTELLUNG'),
  T('Svaki paket s početnom cijenom, načinom naplate i onim što uključuje.','Every package with its starting price, billing and what it includes.','Jedes Paket mit Startpreis, Abrechnung und Leistungsumfang.'),
  T('Detalji paketa ↗','Package details ↗','Paketdetails ↗'),T('Dodaj u sistem','Add to system','Zum System hinzufügen'),
  T('X ASSEMBLER','X ASSEMBLER','X ASSEMBLER'),T('Sastavite svoj digitalni sistem.','Build your digital system.','Stellen Sie Ihr digitales System zusammen.'),
  T('Odaberite pakete oko X jezgre. Zbir se računa samo iz cijena u katalogu; paketi bez cijene ostaju na upit.','Choose packages around the X core. Totals use catalogue prices only; packages without a price stay on request.','Wählen Sie Pakete rund um den X-Kern. Summen nutzen nur Katalogpreise; Pakete ohne Preis bleiben auf Anfrage.'),
  T('Paketi za vaš sistem','Packages for your system','Pakete für Ihr System'),T('Vaš sistem','Your system','Ihr System'),
  T('Još niste odabrali nijedan paket.','You have not chosen a package yet.','Sie haben noch kein Paket gewählt.'),
  T('Jednokratno','One-off','Einmalig'),T('Mjesečno','Monthly','Monatlich'),T('Na upit','On request','Auf Anfrage'),
  T('Početne cijene. Konačna ponuda nakon potvrde obima.','Starting prices. Final proposal once the scope is confirmed.','Startpreise. Endgültiges Angebot nach Bestätigung des Umfangs.'),
  T('Zatražite ponudu za sistem ↗','Request a proposal for this system ↗','Angebot für dieses System anfordern ↗'),T('Očisti odabir','Clear selection','Auswahl löschen'),
  T('POREĐENJE','COMPARISON','VERGLEICH'),T('Uporedite pakete.','Compare the packages.','Vergleichen Sie die Pakete.'),
  T('Svi paketi iz kataloga, s početnom cijenom i načinom naplate.','Every package in the catalogue, with its starting price and billing.','Alle Pakete im Katalog mit Startpreis und Abrechnung.'),
  T('Prikaži samo odabrane','Show only selected','Nur ausgewählte zeigen'),
  T('Poređenje Digital X paketa: kategorija, početna cijena, naplata i uključene stavke','Digital X package comparison: category, starting price, billing and included items','Vergleich der Digital-X-Pakete: Kategorie, Startpreis, Abrechnung und enthaltene Leistungen'),
  T('Paket','Package','Paket'),T('Početna cijena','Starting price','Startpreis'),T('Naplata','Billing','Abrechnung'),T('Uključeno','Included','Enthalten'),
  T('IZGRADITE SVOJ SISTEM','BUILD YOUR SYSTEM','IHR SYSTEM'),T('Od odabranih paketa do jednog plana.','From chosen packages to one plan.','Von gewählten Paketen zu einem Plan.'),
  T('Pošaljite odabir. Dobijete plan, redoslijed i procjenu za cijeli sistem.','Send your selection. You receive a plan, an order of work and an estimate for the whole system.','Senden Sie Ihre Auswahl. Sie erhalten einen Plan, eine Reihenfolge und eine Schätzung für das ganze System.'),
  T('Odaberite pakete u X Assembleru.','Choose packages in the X Assembler.','Wählen Sie Pakete im X Assembler.'),
  T('Ili pošaljite opći upit ↓','Or send a general inquiry ↓','Oder allgemeine Anfrage senden ↓'),
  T('Monumentalni metalni X na crnom jezeru, okružen s pet kamenih otoka s objektima kategorija','A monumental metal X on a black lake, surrounded by five stone islands carrying the category objects','Ein monumentales Metall-X auf einem schwarzen See, umgeben von fünf Steininseln mit den Kategorieobjekten'),
  T('—','—','—'),
  T('X jezgra Digital X Assemblera','The X core of the Digital X Assembler','Der X-Kern des Digital X Assemblers'),
  // The site-care package's own copy, which no other page renders in this form.
  T('Tri paketa: 100 KM osnovno tehničko održavanje, 149 KM uz održavanje AI asistenta, 249 KM uz održavanje automatizacija.','Three tiers: 100 KM core technical care, 149 KM with AI assistant care, 249 KM with automation care.','Drei Stufen: 100 KM technische Basiswartung, 149 KM mit Betreuung des KI-Assistenten, 249 KM mit Betreuung der Automatisierungen.'),
  T('Osnovno tehničko održavanje — 100 KM','Core technical care — 100 KM','Technische Basiswartung — 100 KM'),
  T('+ održavanje AI asistenta — 149 KM','+ AI assistant care — 149 KM','+ Betreuung des KI-Assistenten — 149 KM'),
  T('+ održavanje automatizacija — 249 KM','+ automation care — 249 KM','+ Betreuung der Automatisierungen — 249 KM'),
 ];
 // Numbers shown on their own (counts) stay as they are.
 for(const n of new Set([Object.keys(categories).length,products.length,...ISLE_ORDER.map(id=>byCategory(id).length)]))list.push(T(String(n),String(n),String(n)));
 return Object.fromEntries(list.map(([bs,en,de])=>[bs,[en,de]]));
})();

const pct=v=>`${(v*100).toFixed(2)}%`;
const posterSet=[1024,1440,1920].map(w=>`${MEDIA}/hero-${w}.webp ${w}w`).join(', ');
export function shopHead(){
 return `<link rel="preload" as="image" media="(min-width:721px)" imagesrcset="${posterSet}" imagesizes="100vw">
<link rel="preload" as="image" media="(max-width:720px)" href="${MEDIA}/phone.webp">
<link rel="stylesheet" href="/ai-concierge-preview/shop.css">`;
}

const symbols={
 web:'M3 4h18v16H3z M3 9h18 M6 6.5h1 M9 6.5h1',
 ai:'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M3 8h18 M3 16h18 M2 12h20',
 automation:'M3 13h8v8H3z M13 3h8v8h-8z M7 13V7h6 M17 11v6h-6',
 growth:'M4 20v-6h3v6z M11 20V9h3v11z M18 20V4h3v16z',
 content:'M3 6h11v15H3z M8 3l11 1-2 15 M21 7l2 1-4 11'
};
function pin(id){
 const c=categories[id];
 return `<li class="sx-pin" data-isle="${id}"><div class="sx-pin-card">
 <button class="sx-pin-open" type="button" data-isle-open="${id}" aria-expanded="false" aria-controls="sx-panel-${id}">
 <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${symbols[id]}"/></svg>
 <span class="sx-pin-name">${esc(c.name)}</span><span class="sx-pin-meta">${byCategory(id).length} PONUDA</span></button>
 <a class="sx-pin-link" href="${path('shop-'+id)}" data-isle-link="${id}" aria-label="${esc(c.name)}">↗</a></div></li>`;
}
// A category's packages, opened from its pin (the camera moves toward that island meanwhile).
function panel(id){
 const c=categories[id];
 return `<div class="sx-panel" id="sx-panel-${id}" data-isle-panel="${id}" role="region" aria-label="${esc(c.name)}" hidden><p class="eyebrow">Kategorija</p><p class="sx-panel-title">${esc(c.name)}</p><p>${esc(c.description)}</p><ul>${byCategory(id).map(p=>`<li><a href="${path('product-'+p.id)}">${esc(p.name)}</a><span>${money(p)}</span><small>${esc(p.billing)}</small></li>`).join('')}</ul><div class="sx-panel-actions"><a class="text-link" href="${path('shop-'+id)}">Otvorite kategoriju ↗</a><button class="sx-panel-close" type="button" data-isle-close>Zatvori</button></div></div>`;
}

/** The first screen of /shop/: breadcrumbs, the page's single h1, catalogue counts and the island pins. */
export function shopHero(p,breadcrumbs){
 const alt='Monumentalni metalni X na crnom jezeru, okružen s pet kamenih otoka s objektima kategorija';
 return `<section class="sx-hero" id="shop-hero" data-shop-hero data-quiet-zone aria-labelledby="sx-title">
<div class="sx-scroll" data-shop-scroll><div class="sx-stage" data-shop-stage><div class="sx-view"><div class="sx-frame" data-shop-frame>
<picture class="sx-poster"><source media="(max-width:720px)" srcset="${MEDIA}/phone.webp"><img src="${MEDIA}/hero-1920.webp" srcset="${posterSet}" sizes="100vw" width="1920" height="1000" alt="${esc(alt)}" fetchpriority="high" decoding="async"></picture>
<canvas class="sx-canvas" data-shop-canvas aria-hidden="true"></canvas></div><div class="sx-veil" aria-hidden="true"></div></div>
<div class="sx-copy">${breadcrumbs}<h1 id="sx-title">Digital X Shop</h1><p class="sx-subtitle">Paketi i početne cijene digitalnih usluga.</p><p class="sx-lede">${esc(p.intro)}</p>
<ul class="sx-stats"><li><strong>${Object.keys(categories).length}</strong> <span>kategorija</span></li><li><strong>${products.length}</strong> <span>paketa</span></li><li><span>početne cijene u KM</span></li></ul>
<div class="sx-ctas"><a class="button primary" href="#shop">Istražite pakete ↓</a><a class="button" href="#shop-assembler">Sastavite sistem ↓</a></div></div>
<ol class="sx-pins" aria-label="Pet kategorija paketa oko Digital X jezgre">${ISLE_ORDER.map(pin).join('')}</ol>
<div class="sx-panels">${ISLE_ORDER.map(panel).join('')}</div>
</div></div></section>`;
}

/** Scene 3: every package as a glass display, grouped by category; each can be added to the Assembler. Its intro is the
 *  page's first .offer-intro, so the short answer pages.mjs adds after it sits here, not in the hero's copy column. */
function exhibition(){
 return `<section class="visual-section sx-exhibition" id="shop"><div class="sx-head"><p class="eyebrow">IZLOŽBA PAKETA</p><h2>Kategorije digitalnih paketa.</h2><p class="offer-intro">Svaki paket s početnom cijenom, načinom naplate i onim što uključuje.</p></div>
<div class="sx-filters"><button type="button" data-shop-filter="" aria-pressed="true">Svi paketi</button>${ISLE_ORDER.map(id=>`<button type="button" data-shop-filter="${id}" aria-pressed="false">${esc(categories[id].name)}</button>`).join('')}</div>
${ISLE_ORDER.map(id=>`<div class="sx-group" data-isle-group="${id}"><h3><a href="${path('shop-'+id)}">${esc(categories[id].name)} ↗</a></h3><ul class="sx-displays">${byCategory(id).map(p=>`<li class="sx-display" data-product="${esc(p.id)}"><p class="eyebrow">${esc(categories[id].name)}</p><h4>${esc(p.name)}</h4><p>${esc(p.summary)}</p><ul class="sx-features">${(p.features||[]).slice(0,4).map(f=>`<li>${esc(f)}</li>`).join('')}</ul><p class="sx-price"><strong>${money(p)}</strong> <small>${esc(p.billing)}</small></p><div class="sx-display-actions"><a class="text-link" href="${path('product-'+p.id)}">Detalji paketa ↗</a><button class="sx-add" type="button" data-assemble="${esc(p.id)}" aria-pressed="false">Dodaj u sistem</button></div></li>`).join('')}</ul></div>`).join('')}</section>`;
}

// Keep all prices outside the central sculpture, with balanced rails on either side.
function orbit(){
 const list=ordered(),split=Math.ceil(list.length/2);
 return list.map((p,i)=>{
  const left=i<split,n=left?split:list.length-split;
  const v=((left?i:i-split)+.5)/n,y=v*900;
  const inset=158+62*Math.pow(2*v-1,2),x=left?inset:1200-inset;
  return {p,x,y,d:`M${x} ${y}C600 ${y} 380 440 600 440`};
 });
}
const kind=p=>p.priceMinor==null?'request':/mjesečno/.test(p.billing)?'monthly':'once';

/** Scene 4: the X Assembler. Totals are computed in the browser from the data-* values (client/shop-assembler.ts). */
function assembler(){
 const nodes=orbit();
 return `<section class="visual-section sx-assembler" id="shop-assembler" data-shop-assembler aria-labelledby="sx-asm-title">
<div class="sx-head"><p class="eyebrow">X ASSEMBLER</p><h2 id="sx-asm-title">Sastavite svoj digitalni sistem.</h2><p>Odaberite pakete oko X jezgre. Zbir se računa samo iz cijena u katalogu; paketi bez cijene ostaju na upit.</p></div>
<div class="sx-asm-body"><div class="sx-core"><img src="${MEDIA}/core.webp" width="1200" height="900" alt="X jezgra Digital X Assemblera" loading="lazy" decoding="async">
<svg class="sx-links" viewBox="0 0 1200 900" preserveAspectRatio="none" aria-hidden="true" focusable="false">${nodes.map(({p,d})=>`<path data-link="${esc(p.id)}" d="${d}" pathLength="1"/>`).join('')}</svg>
<fieldset class="sx-nodes"><legend class="sr-only">Paketi za vaš sistem</legend>${nodes.map(({p,x,y})=>`<button class="sx-node" type="button" data-assemble="${esc(p.id)}" data-price="${p.priceMinor??''}" data-kind="${kind(p)}" data-billing="${esc(p.billing)}" data-isle="${p.category}" aria-pressed="false" style="--x:${pct(x/1200)};--y:${pct(y/900)}"><span>${esc(p.name)}</span><small>${money(p)}</small></button>`).join('')}</fieldset></div>
<aside class="sx-summary" aria-labelledby="sx-sum-title"><h3 id="sx-sum-title">Vaš sistem</h3><p class="sx-empty" data-assembler-empty>Još niste odabrali nijedan paket.</p><ul class="sx-picked" data-assembler-list></ul>
<dl class="sx-totals"><div><dt>Jednokratno</dt><dd data-total="once">—</dd></div><div><dt>Mjesečno</dt><dd data-total="monthly">—</dd></div><div><dt>Na upit</dt><dd data-total="request">—</dd></div></dl>
<p class="evidence-note">Početne cijene. Konačna ponuda nakon potvrde obima.</p>
<div class="sx-summary-actions"><button class="button primary" type="button" data-assembler-inquiry disabled>Zatražite ponudu za sistem ↗</button><button class="button" type="button" data-assembler-clear disabled>Očisti odabir</button></div>
<p class="sr-only" role="status" data-assembler-status></p></aside></div></section>`;
}

/** Scene 5: every package side by side; the toggle narrows the table to the Assembler's selection. */
function compare(){
 return `<section class="visual-section sx-compare" id="shop-compare"><div class="sx-head"><p class="eyebrow">POREĐENJE</p><h2>Uporedite pakete.</h2><p>Svi paketi iz kataloga, s početnom cijenom i načinom naplate.</p>
<button class="sx-filter" type="button" data-compare-selected aria-pressed="false" disabled>Prikaži samo odabrane</button></div>
<div class="price-table-wrap"><table class="price-table sx-table"><caption>Poređenje Digital X paketa: kategorija, početna cijena, naplata i uključene stavke</caption><thead><tr><th scope="col">Paket</th><th scope="col">Kategorija</th><th scope="col">Početna cijena</th><th scope="col">Naplata</th><th scope="col">Uključeno</th></tr></thead>
<tbody>${ordered().map(p=>`<tr data-product-row="${esc(p.id)}"><th scope="row"><a href="${path('product-'+p.id)}">${esc(p.name)}</a></th><td>${esc(categories[p.category].name)}</td><td>${money(p)}</td><td>${esc(p.billing)}</td><td><ul>${(p.features||[]).map(f=>`<li>${esc(f)}</li>`).join('')}</ul></td></tr>`).join('')}</tbody></table></div></section>`;
}

/** Scene 6: the chosen modules dock around a small X and go to the existing inquiry form. */
function build(){
 return `<section class="visual-section sx-build" id="shop-build"><div class="sx-dock" aria-hidden="true"><img src="${MEDIA}/core.webp" loading="lazy" alt="" width="1200" height="900"></div>
<div><p class="eyebrow">IZGRADITE SVOJ SISTEM</p><h2>Od odabranih paketa do jednog plana.</h2><p>Pošaljite odabir. Dobijete plan, redoslijed i procjenu za cijeli sistem.</p>
<ul class="sx-modules" data-build-list><li class="sx-modules-empty">Odaberite pakete u X Assembleru.</li></ul>
<div class="sx-ctas"><button class="button primary" type="button" data-assembler-inquiry disabled>Zatražite ponudu za sistem ↗</button><a class="text-link" href="#strategy">Ili pošaljite opći upit ↓</a></div></div></section>`;
}

/** Everything below the hero on /shop/, in scroll order. */
export function shopSections(){return exhibition()+assembler()+compare()+build();}
