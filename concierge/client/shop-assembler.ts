// X Assembler (/shop/): the visitor picks packages around the X core and the summary adds up the catalogue's own
// starting prices. Nothing is discounted or estimated here: one-off and monthly prices are summed separately,
// a "+ održavanje" or "+ budžet" billing is carried as a note, and packages without a price stay "on request".
// The selection is shared by the exhibition's "add" buttons, the Assembler nodes, the comparison table and the
// build section, and goes to the existing inquiry form (data-product-inquiry, handled in main.ts).
import {pageLanguage,ui} from './page-language';

export type PickKind='once'|'monthly'|'request';
export type Pick={id:string;name:string;price:number|null;kind:PickKind;billing:string};
export type Totals={once:number;monthly:number;request:number;maintenance:boolean;budget:boolean;count:number};

/** Sums starting prices (in minor units) by how they are billed. */
export function totals(picks:readonly Pick[]):Totals{
 const t:Totals={once:0,monthly:0,request:0,maintenance:false,budget:false,count:picks.length};
 for(const p of picks){
  if(p.kind==='request'||p.price==null){t.request++;continue;}
  if(p.kind==='monthly')t.monthly+=p.price;else t.once+=p.price;
  if(/održavanje/.test(p.billing))t.maintenance=true;
  if(/budžet/.test(p.billing))t.budget=true;
 }
 return t;
}

// The convertible mark is pegged to the euro (the same rate as localize-pages.mjs).
const KM_PER_EUR=1.95583;
/** "1.234 KM", with the euro equivalent on the English and German pages. */
export function formatKM(minor:number,lang:'bs'|'en'|'de'='bs'):string{
 const km=Math.round(minor/100),text=`${km.toLocaleString('de-DE')} KM`;
 if(lang==='bs')return text;
 const eur=Math.round(km/KM_PER_EUR).toLocaleString(lang==='de'?'de-DE':'en-GB');
 return `${text} (≈ ${lang==='de'?`${eur} €`:`€${eur}`})`;
}

/** The summary lines shown for a set of totals (exported for the unit test). */
export function totalLabels(t:Totals,lang:'bs'|'en'|'de'='bs'):{once:string;monthly:string;request:string}{
 const L=(bs:string,en:string,de:string)=>lang==='en'?en:lang==='de'?de:bs;
 const from=L('od','from','ab');
 return {
  once:t.once?`${from} ${formatKM(t.once,lang)}${t.maintenance?L(' + održavanje',' + maintenance',' + Wartung'):''}`:t.maintenance?L('+ održavanje','+ maintenance','+ Wartung'):'—',
  monthly:t.monthly?`${from} ${formatKM(t.monthly,lang)}${t.budget?L(' + oglasni budžet',' + ad budget',' + Werbebudget'):''}`:'—',
  request:t.request?L(`${t.request} ${t.request===1?'paket':'paketa'}`,`${t.request} ${t.request===1?'package':'packages'}`,`${t.request} ${t.request===1?'Paket':'Pakete'}`):'—',
 };
}

const STORE='dx-shop-system';

export function mountAssembler(root:ParentNode,signal:AbortSignal){
 const found=root.querySelector<HTMLElement>('[data-shop-assembler]');
 if(!found)return;
 const section:HTMLElement=found;
 // The node buttons carry the catalogue data; their visible text is already in the page's language.
 const catalogue=new Map<string,Pick>();
 section.querySelectorAll<HTMLButtonElement>('.sx-node[data-assemble]').forEach(b=>{
  const price=b.dataset.price?Number(b.dataset.price):null;
  catalogue.set(b.dataset.assemble!,{id:b.dataset.assemble!,name:b.querySelector('span')?.textContent?.trim()||b.dataset.assemble!,price:Number.isFinite(price)?price:null,
   kind:(b.dataset.kind as PickKind)||'request',billing:b.dataset.billing||''});
 });
 let picked:string[]=[];
 try{picked=(JSON.parse(sessionStorage.getItem(STORE)||'[]') as string[]).filter(id=>catalogue.has(id));}catch{picked=[];}
 const lang=pageLanguage();
 const list=section.querySelector<HTMLElement>('[data-assembler-list]'),empty=section.querySelector<HTMLElement>('[data-assembler-empty]');
 const status=section.querySelector<HTMLElement>('[data-assembler-status]');
 const compareTable=root.querySelector<HTMLTableElement>('.sx-table'),filter=root.querySelector<HTMLButtonElement>('[data-compare-selected]');
 const buildList=root.querySelector<HTMLElement>('[data-build-list]');

 function render(announce?:string){
  const picks=picked.map(id=>catalogue.get(id)!).filter(Boolean),t=totals(picks),labels=totalLabels(t,lang),set=new Set(picked);
  root.querySelectorAll<HTMLButtonElement>('[data-assemble]').forEach(b=>{
   const on=set.has(b.dataset.assemble!);b.setAttribute('aria-pressed',String(on));
   if(b.classList.contains('sx-add'))b.textContent=on?ui('Dodano u sistem ✓','Added to system ✓','Im System ✓'):ui('Dodaj u sistem','Add to system','Zum System hinzufügen');
   b.closest('.sx-display')?.classList.toggle('is-picked',on);
  });
  section.querySelectorAll<SVGPathElement>('[data-link]').forEach(p=>p.classList.toggle('is-on',set.has(p.dataset.link!)));
  if(list){
   list.replaceChildren(...picks.map(p=>{
    const li=document.createElement('li'),name=document.createElement('span'),price=document.createElement('strong'),note=document.createElement('small'),remove=document.createElement('button');
    name.textContent=p.name;price.textContent=p.price==null?ui('na upit','on request','auf Anfrage'):formatKM(p.price,lang);
    note.textContent=root.querySelector(`.sx-display[data-product="${CSS.escape(p.id)}"] .sx-price small`)?.textContent||'';
    remove.type='button';remove.textContent='×';remove.setAttribute('aria-label',`${ui('Ukloni','Remove','Entfernen')}: ${p.name}`);
    remove.addEventListener('click',()=>toggle(p.id),{signal});
    li.append(name,price,remove,note);return li;
   }));
  }
  if(empty)empty.hidden=picks.length>0;
  for(const k of ['once','monthly','request'] as const){const dd=section.querySelector(`[data-total="${k}"]`);if(dd)dd.textContent=labels[k];}
  const summary=picks.map(p=>p.name).join(' + ');
  root.querySelectorAll<HTMLButtonElement>('[data-assembler-inquiry]').forEach(b=>{b.disabled=!picks.length;if(picks.length)b.dataset.productInquiry=`${ui('Sistem','System','System')}: ${summary}`;else delete b.dataset.productInquiry;});
  section.querySelector<HTMLButtonElement>('[data-assembler-clear]')!.disabled=!picks.length;
  compareTable?.querySelectorAll<HTMLTableRowElement>('[data-product-row]').forEach(r=>r.classList.toggle('is-picked',set.has(r.dataset.productRow!)));
  if(filter){filter.disabled=!picks.length;if(!picks.length){filter.setAttribute('aria-pressed','false');compareTable?.classList.remove('only-picked');}}
  if(buildList){
   if(!picks.length){const li=document.createElement('li');li.className='sx-modules-empty';li.textContent=ui('Odaberite pakete u X Assembleru.','Choose packages in the X Assembler.','Wählen Sie Pakete im X Assembler.');buildList.replaceChildren(li);}
   else buildList.replaceChildren(...picks.map(p=>{const li=document.createElement('li');li.textContent=p.name;return li;}));
  }
  if(announce&&status)status.textContent=announce;
  try{sessionStorage.setItem(STORE,JSON.stringify(picked));}catch{/* storage off: the selection lasts for this page view */}
  document.dispatchEvent(new CustomEvent('concierge:shop-system',{detail:{ids:[...picked],categories:[...new Set(picks.map(p=>section.querySelector<HTMLElement>(`.sx-node[data-assemble="${CSS.escape(p.id)}"]`)?.dataset.isle).filter(Boolean))]}}));
 }
 function toggle(id:string){
  const p=catalogue.get(id);if(!p)return;
  const on=!picked.includes(id);picked=on?[...picked,id]:picked.filter(x=>x!==id);
  const t=totalLabels(totals(picked.map(x=>catalogue.get(x)!)),lang);
  render(`${on?ui('Dodano','Added','Hinzugefügt'):ui('Uklonjeno','Removed','Entfernt')}: ${p.name}. ${ui('Jednokratno','One-off','Einmalig')} ${t.once}, ${ui('mjesečno','monthly','monatlich')} ${t.monthly}.`);
 }
 root.querySelectorAll<HTMLButtonElement>('[data-assemble]').forEach(b=>b.addEventListener('click',()=>toggle(b.dataset.assemble!),{signal}));
 section.querySelector('[data-assembler-clear]')?.addEventListener('click',()=>{picked=[];render(ui('Odabir je očišćen.','Selection cleared.','Auswahl gelöscht.'));},{signal});
 filter?.addEventListener('click',()=>{const on=filter.getAttribute('aria-pressed')!=='true';filter.setAttribute('aria-pressed',String(on));compareTable?.classList.toggle('only-picked',on);},{signal});
 render();
}
