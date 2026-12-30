const $=s=>document.getElementById(s), all=s=>Array.from(document.querySelectorAll(s));
const app=$('app'),blank=app.outerHTML,view=$('view'),stage=$('stage'),pts=all('#points button'),links=all('#catalog .modelGrid a'),chips=all('#colors button');
const products=[
 {id:'slusalice',name:'Forma 01',label:'Bežične slušalice',angle:[-.808,.104,-.315],
  color:[['Srebro','#dfd8d4','#e0d3c6','#ece8e5','#908988'],['Grafit','#373639','#454448','#716d70','#19191b'],['Bakar','#b6725c','#d3aba0','#e9b5a3','#803e2b']],
  detail:[['Aluminijsko kućište','Okrenite slušalice i pogledajte kako svjetlo prelazi preko metalnog ruba i inicijala.'],['Tekstilna traka','Pogledajte uzorak tkanja i šav koji prati luk iznad jastučića.']]},
 {id:'lampa',name:'Luma 02',label:'Stolna lampa',angle:[-.42,.066,0],action:['Upali lampu','Ugasi lampu'],
  color:[['Terakota','#cf391b','#fff1df','#ff764e','#a82a17'],['Kadulja','#759987','#ece9da','#b2cdbc','#486753'],['Porculan','#ede1c9','#f4eacf','#fffcf3','#b1a084']],
  detail:[['Zaobljeno sjenilo','Ispod sjajne kupole i tankog mesinganog ruba krije se difuzor. Pogledajte ga odozdo.'],['Prekidač na potez','Isprobajte toplo svjetlo i pratite kako se mijenja odsjaj na rebrastom postolju.']]},
 {id:'kofer',name:'Via 03',label:'Putni kofer',angle:[-.64,.165,0],action:['Izvuci ručku','Spusti ručku'],
  color:[['Titanij','#7c8d8c','#303236','#b1c2c0','#465653'],['Ponoć','#25374c','#46485b','#516b89','#121b2d'],['Bronza','#986643','#ab875e','#cfa283','#693d24']],
  detail:[['Teleskopska ručka','Izvucite ručku da vidite oba klizna segmenta. Okrenite kofer za pogled sa stražnje strane.'],['Rebrasta školjka','Pogledajte reljef kućišta, metalnu pločicu i spojeve na bočnim stranama.']]},
 {id:'sat',name:'Tempo 04',label:'Ručni sat',angle:[-.087,.055,0],action:['Podesi sat','Podesi sat'],config:'Brojčanik',
  color:[['Žad','#165349','#3c251e','#5b9282','#0c3027'],['Safir','#17365f','#14243a','#618fc1','#0b1730'],['Oniks','#24242b','#1e1d1f','#62616c','#121217']],
  detail:[['Brojčanik','Namjestite vrijeme i pratite kako se obje kazaljke pomjeraju. Ispod znaka brenda nalazi se manji brojčanik.'],['Krunica','Okrenite sat bočno i pogledajte nazubljenu krunicu s umetkom u boji brojčanika.']]},
 {id:'parfem',name:'Olea 05',label:'Parfemska bočica',angle:[-.356,.107,0],action:['Skini čep','Vrati čep'],config:'Bočica',
  color:[['Jantar','#d88b36','#2e2421','#f5bd67','#9d4e18'],['Ruža','#d18089','#f2d6ce','#f3bdbb','#aa4355'],['Smaragd','#187e6d','#14382d','#56ada2','#094539']],
  detail:[['Rebrasti čep','Skinite čep da pregledate raspršivač. Svaka bočica ima drugačiju kombinaciju boje čepa i stakla.'],['Reljef bočice','Okrenite bočicu da pratite odsjaj duž rebara. Na prednjoj pločici možete prikazati inicijal brenda.']]},
 {id:'sofa',name:'Meko 06',label:'Modularna sofa',angle:[-.32,.132,0],action:['Produži sjedište','Skrati sjedište'],config:'Presvlaka',
  color:[['Lan','#e6d4bb','#ad693d','#f5e9d4','#b99c76'],['Maslina','#728067','#e4c9a7','#a8b499','#46543d'],['Cigla','#b55d43','#f4d8b7','#e59775','#883f2d']],
  detail:[['Presvlake i jastuci','Promijenite nijansu presvlake i pogledajte kako se slaže s ukrasnim jastucima.'],['Ležaljka','Produžite lijevo sjedište i pogledajte koliko prostora zauzima ugaona varijanta.']]},
 {id:'felga',name:'Rota 07',label:'Aluminijska felga',angle:[-.278,.114,0],action:['Zavrti felgu','Zaustavi felgu'],config:'Obrada',
  color:[['Grafit','#595e68','#ced1d4','#a7aab4','#373940'],['Bronza','#ab7442','#ecc085','#dbae78','#673919'],['Crna','#292931','#777b83','#53565a','#0a0a0f']],
  detail:[['Dvostruki krakovi','Pogledajte polirane rubove na pet pari krakova. Zatim isprobajte kako se različite obrade vide u pokretu.'],['Kočiona čeljust','Čeljust ostaje na mjestu dok se felga i disk okreću. Pokrenite felgu i pogledajte kroz otvore.']]},
 {id:'kuhinja',name:'Lina 08',label:'Kuhinja po mjeri',angle:[-.21,.095,0],action:['Dodaj otok','Ukloni otok'],config:'Fronte',
  color:[['Kadulja','#777d60','#e9dfd0','#b1beaa','#576a51'],['Pijesak','#e4c9a5','#635f58','#eedfc9','#b0926b'],['Antracit','#43484a','#faf5ee','#747c7f','#21272a']],
  detail:[['Visoki elementi','Pogledajte ugradbenu pećnicu i visoki ormar s drvenim frontama.'],['Radna ploča','Boja fronti mijenja se zajedno s radnom pločom. Dodajte otok i uporedite rasporede iz istog ugla.']]}
];
const stories=[
 'Brušeni aluminij i mekana tkanina. Okrenite slušalice i istražite završnu obradu.',
 'Ugasite lampu pa je ponovo upalite. Pratite odsjaj na rebrastom postolju.',
 'Okrenite kofer, izvucite ručku i pogledajte spojeve na metalnom kućištu.',
 'Zlatno kućište i kožni remen. Odaberite boju brojčanika i namjestite kazaljke.',
 'Svjetlo se lomi na rebrastom staklu. Skinite čep i pogledajte raspršivač.',
 'Istražite teksturu presvlake pa produžite jedno sjedište u ležaljku.',
 'Zavrtite felgu i pratite odsjaj na pet pari precizno obrađenih krakova.',
 'Uparite drvo s tri boje fronti i pogledajte kuhinju s otokom i bez njega.'
];
const plates=links.map(a=>a.querySelector('img').src);
const thumbs=products.map((p,i)=>$('thumb'+(i+1)));
const hero=$('heroImage');
let photo=true,marked=false,photoScale=1,panX=0,panY=0,autoTime=0;
const cameraStudio=studioCamera();
let orbitX=0,orbitY=0;
hero.onload=schedule;
function aim(x,y){
 orbitX=sat(orbitX+x,-1,1);orbitY=sat(orbitY+y,-1,1);schedule()
}
const macroShots=[
 ['jastučiće',.5,.61],['sjenilo',.5,.35],['kućište',.58,.41],['brojčanik',.48,.425],
 ['staklo',.49,.561],['tkaninu',.305,.512],['krakove',.48,.465],['radnu ploču',.597,.571]
];
function photoAction(){
 const a=$('action');
 a.querySelector('span').textContent=photoScale>1?'Vrati cijeli kadar':'Približi '+macroShots[index][0];
 a.setAttribute('aria-pressed',String(photoScale>1))
}
function paintPhoto(){
 photoAction();
 const a=hero.getBoundingClientRect();
 const mx=Math.max(0,(hero.offsetWidth||a.width)*(photoScale-1)/2);
 const my=Math.max(0,(hero.offsetHeight||a.height)*(photoScale-1)/2);
 panX=sat(panX,-mx,mx);panY=sat(panY,-my,my);
 hero.style.transform='translate('+panX+'px,'+panY+'px) scale('+photoScale+')';
 cameraStudio.show();
 $('plus').disabled=photoScale>=3.2;$('minus').disabled=photoScale<=1;
}
function setMarks(on){
 marked=on;$('points').hidden=!on;$('markers').setAttribute('aria-pressed',String(on));
 if(!on)closeDetail();schedule()
}
// Hosted pages fetch the light map of the open product only. A failed download still shows the model.
const lightJobs={};
function raiseScene(){
 const k=index,file=preset.light?.[k];
 if(cache[k]||!file||lightBytes(k)||lightJobs[k]==='failed'){scene=cache[k]||(cache[k]=makeScene(k,letter));return}
 lightJobs[k]??=fetch(file).then(a=>{if(!a.ok)throw Error(a.status);return a.arrayBuffer()}).then(a=>{lightCache[k]=new Uint8Array(a)}).catch(()=>{lightJobs[k]='failed'}).then(()=>{
  if(index===k&&!scene&&!photo){raiseScene();resize()}
 })
}
function mode(isPhoto,force=false){
 if(!force&&photo===isPhoto){if(photo)reset();return}
 clearTour();photo=isPhoto;autoplay(false);
 if(photo){
  cameraStudio.hide();orbitX=orbitY=0;spinning=0;panX=panY=0;photoScale=1;
 }
 setMarks(false);
 $('story').textContent=photo?'Povucite za promjenu ugla ili pokrenite kameru. Za boje i dodatne opcije odaberite prikaz.':stories[index];
 app.dataset.mode=photo?'photo':'model';
 view.setAttribute('aria-label',prod.label+(photo?' — pregled, povucite za promjenu ugla':' — interaktivni 3D model'));
 $('status').textContent=photo?'Ambijent · početna varijanta':'Interaktivni 3D prikaz';
 if(!photo){
  if(!engine)startEngine();
  if(!scene)raiseScene();
 }
 syncColor();act();resize();
}
function interactive(){mode(false)}
$('markers').onclick=()=>{if(!marked)reset();setMarks(!marked)};
thumbs.forEach((node,i)=>{
 node.style.backgroundImage='url("'+plates[i]+'")';node.onclick=()=>go(i)
});
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
const clean=s=>typeof s==='string'?s.trim().replace(/[\u0000-\u001F\u007f]/g,'').slice(0,30):'';
let preset={};try{preset=JSON.parse(decodeURIComponent($('setup').content))}catch{}
let brand=clean(preset.name),accent=/^#[\da-f]{6}$/i.test(preset.tint)?preset.tint:'#abbee2';
const options=new URLSearchParams(location.search),embedded=options.get('blok')==='1';
if(options.has('brend'))brand=clean(options.get('brend'));
if(/^[a-f0-9]{6}$/i.test(options.get('akcent')||''))accent='#'+options.get('akcent');
if(embedded)app.classList.add('block');
let clockMinutes=Number.isInteger(preset.time)&&preset.time>=0&&preset.time<1440?preset.time:610;
const timeText=()=>String(Math.floor(clockMinutes/60)).padStart(2,'0')+':'+String(clockMinutes%60).padStart(2,'0');
let dialValue=clockMinutes,spinValue=0;
const prefs=products.map((p,i)=>({c:[0,1,2].includes(preset.c?.[i])?preset.c[i]:0,on:!!(i&&i!==3&&i!==6&&(preset.on?.[i]??(i===1)))}));
let index=0,prod,scene,s,engine,rotation=false,letter='',angle=[0,0,0],target=[0,0,0],zoom=1,goal=1,effect=0,focus=0,focusTarget=0,selected=-1;
let cache={},frame=0,old=0,dim,drag=new Map(),spinning=0;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const portable=!preset.hosted||!/^https?:$/.test(location.protocol);
const slug=()=>location.pathname.replace(/\/index\.html$/,'').split('/').filter(Boolean).pop();
const root=()=>location.pathname.replace(/index\.html$/,'').replace(/(slusalice|lampa|kofer|sat|parfem|sofa|felga|kuhinja)\/?$/,'').replace(/\/?$/,'/');
const route=i=>portable?'#'+products[i].id:root()+products[i].id+'/';
function routeIndex(){
 const hash=location.hash.slice(1),id=hash||(portable?'':slug()),j=products.findIndex(p=>p.id===id);
 return j>=0?j:Number.isInteger(preset.start)&&products[preset.start]?preset.start:0;
}
if(/^[123]$/.test(options.get('boja')||''))prefs[routeIndex()].c=Number(options.get('boja'))-1;
if(options.get('otok')==='1')prefs[7].on=true;
const gradient=color=>'radial-gradient(ellipse at 29% 21%,'+color[3]+', '+color[4]+' 104%)';
function setBrand(){
 app.style.setProperty('--accent',accent);app.classList.toggle('tinted',accent.toLowerCase()!=='#abbee2');
 const [r,g,b]=hex(accent).map(c=>c<.04045?c/12.92:((c+.055)/1.055)**2.4);
 app.style.setProperty('--textOn',.2126*r+.7152*g+.0722*b>.18?'#080808':'#ffffff');
 $('brand').textContent=brand||'DIGITAL X';
 $('brand').classList.toggle('named',!!brand);
 const glyph=brand?letterOf(brand):'X';
 if(glyph!==letter){letter=glyph;cache={}}
 fitBrand();
}
function fitBrand(){
 const node=$('brand');
 node.style.removeProperty('font-size');
 if(brand&&node.scrollWidth>node.clientWidth){
  const fs=parseFloat(getComputedStyle(node).fontSize);
  node.style.fontSize=Math.max(12,Math.floor(fs*(node.clientWidth-6)/node.scrollWidth))+'px';
 }
}
function mountModel(){
 scene=cache[index]||null;
 pts.forEach((p,i)=>{p.setAttribute('aria-label',prod.detail[i][0]);p.title=prod.detail[i][0]});
 document.title=prod.name+' · '+prod.label+' | '+(brand||'Digital X');
 view.setAttribute('aria-label',prod.label+' — interaktivni 3D model');
}
function choose(i){
 interactive();s.c=i;syncColor()
}
function syncColor(){
 const i=photo?0:s.c;
 $('colType').textContent=prod.config||'Boja'; $('colName').textContent=prod.color[i][0];
 chips.forEach((c,j)=>{
  c.setAttribute('aria-pressed',String(i===j));c.setAttribute('aria-label',prod.color[j][0]);
  c.style.background=gradient(prod.color[j]); c.title=prod.color[j][0];
 });
 $('status').textContent='Boja · '+prod.color[i][0];
 schedule();
}
function act(){
 const displayOn=photo?index===1:s.on;
 const label=index===3?'Podesi sat · '+(photo?'10:10':timeText()):prod.action?.[displayOn?1:0]||'';
 $('action').hidden=!prod.action;
 if(index===3)$('action').removeAttribute('aria-pressed');else $('action').setAttribute('aria-pressed',String(displayOn));
 $('action').querySelector('span').textContent=label;if(photo)photoAction();$('tipAct').textContent=label;
 app.classList.toggle('lit',index===1&&s.on);schedule();
}
function toggle(){
 if(photo){
  if(photoScale>1){reset();return}
  autoplay(false);photoScale=2.22;
  const [,x,y]=macroShots[index];
  panX=(.5-x)*photoScale*(hero.offsetWidth||dim.w);panY=(.5-y)*photoScale*(hero.offsetHeight||dim.h);
  schedule();return
 }
 interactive();
 if(index===3){
  $('watchTime').value=timeText();openDialog('timeDialog');return
 }
 s.on=!s.on;
 if(index===1&&!reduce.matches)cordTime=.001;
 if(index!==1)closeDetail();
 act();$('status').textContent=prod.action[s.on?0:1];
}
function setClock(value){
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))return;
 const [hh,mm]=value.split(':').map(Number);
 clockMinutes=hh*60+mm;
 // The hands need travel at most six hours on the analogue dial.
 dialValue+=720*Math.round((clockMinutes-dialValue)/720);
 $('timeDialog').close();act();$('status').textContent='Vrijeme na satu je '+timeText();
}
$('clockForm').onsubmit=e=>{e.preventDefault();setClock($('watchTime').value)};
$('morning').onclick=()=>setClock('10:10');
$('afternoon').onclick=()=>setClock('16:35');
$('allProducts').onclick=()=>openDialog('catalog');
const fixedView=()=>index===5||index===7;
function autoplay(on){
 if(fixedView())on=false;
 if(on){setMarks(false);autoTime=photo?Math.asin(orbitX):0}
 rotation=on;
 $('play').setAttribute('aria-pressed',String(on));
 $('play').querySelector('span').textContent=index===7?(on?'Zaustavi kameru':'Pokreni kameru'):(on?'Zaustavi rotaciju':'Pokreni rotaciju');
 if(on){spinning=0;closeDetail()}
 schedule();
}
products.forEach((p,i)=>p.angle=cameraPose(i,0).slice(0,3));
let running=false,pace=16,quality=1,projection=null,level=0,led=true,frameNo=0,pathPose,openParts={},wants={};
let spinVel=0,gearClock=0,cordTime=0,cordKick=0;
const parts=['pantry','flap','drawer','door'];
function clearParts(){
 openParts={};wants={};parts.forEach(i=>$(i).setAttribute('aria-pressed','false'))
}
function lampLabel(){
 $('level').querySelector('span').textContent=led?'LED •':'LED';
 $('level').title='Rasvjeta radne ploče';
 $('level').setAttribute('aria-label',led?'Ugasi rasvjetu':'Upali rasvjetu')
}
parts.forEach(i=>$(i).onclick=()=>{
 clearTour();closeDetail();autoplay(false);spinning=0;
 wants[i]=!wants[i];$(i).setAttribute('aria-pressed',String(wants[i]));schedule()
});
$('orbitRange').oninput=e=>{
 if(fixedView())return;
 autoplay(false);spinning=0;closeDetail();
 target[0]=angle[0]=prod.angle[0]+Number(e.target.value)*TAU/144;schedule()
};
function setLevel(j){
 level=j;if(index===7){lampLabel();return}
 $('level').title='Promijeni visinu kamere';
 $('level').querySelector('span').textContent=(j+1)+'/3';
 $('level').setAttribute('aria-label','Ugao '+(j+1)+' od 3. Promijeni visinu kamere');
}
$('level').onclick=()=>{
 if(index===5)return;
 if(index===7){led=!led;lampLabel();schedule();return}
 closeDetail();spinning=0;setLevel((level+1)%3);
 target[1]=[prod.angle[1],.35,.65][level];schedule()
};
function pick(i){
 setLevel(0);
 index=(i+products.length)%products.length;prod=products[index];s=prefs[index];led=true;clearParts();setLevel(0);
 $('modes').hidden=$('play').hidden=fixedView();$('level').hidden=index===5;
 $('tips').textContent=fixedView()?'Dodirnite ili povucite prema gore za pregled dijelova.':'Povucite vodoravno za okretanje. Dodirnite za rastavljanje.';
 $('help').querySelector('span').textContent=index===7?'Dodirnite za otvaranje':'Dodirnite za rastavljanje';
 app.dataset.page=String(index);$('count').textContent='0'+(index+1);$('product').textContent=prod.name;$('desc').textContent=prod.label;
 links.forEach((a,j)=>{a.setAttribute('href',route(j));if(j===index)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 autoplay(false);drag.clear();spinning=0;focus=focusTarget=0;selected=-1;$('tip').hidden=true;
 dialValue=clockMinutes;spinValue=0;spinVel=0;gearClock=0;cordTime=0;cordKick=0;
 angle=prod.angle.slice();target=angle.slice();effect=+s.on;zoom=goal=1;
 mountModel();

 thumbs.forEach((b,j)=>b.setAttribute('aria-pressed',String(index===j)));
 hero.src=plates[index];hero.alt=prod.label+' • '+prod.name+' u ambijentu';
 mode(false,true);

}
function go(to){
 const next=(to+products.length)%products.length;if(next===index||embedded)return;
 if(!portable){
  try{history.pushState(null,'',route(next))}catch{location.hash=products[next].id}
 }else location.hash=products[next].id;
 pick(next);
}
function updateLocation(){if(routeIndex()!==index)pick(routeIndex())}
window.addEventListener('popstate',updateLocation);window.addEventListener('hashchange',updateLocation);
links.forEach((link,i)=>link.onclick=e=>{if(!(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)){e.preventDefault();$('catalog').close();go(i)}});
chips.forEach((node,i)=>node.onclick=()=>choose(i));
$('back').onclick=()=>go(index-1);$('next').onclick=()=>go(index+1);
$('action').onclick=$('tipAct').onclick=toggle;
$('play').onclick=()=>autoplay(!rotation);
function resize(){
 const a=view.getBoundingClientRect(),b=stage.getBoundingClientRect();
 const w=a.width,h=a.height;
 dim={w,h,left:a.left-b.left,top:a.top-b.top,narrow:window.innerWidth?window.innerWidth<=620||window.innerWidth<=860&&window.innerHeight>=window.innerWidth:w>b.width*.9};
 fitBrand();schedule();
}
function schedule(){if(!frame)frame=requestAnimationFrame(tick)}
function tick(now){
 frame=0;

 const dt=sat((now-old)/1000,.004,.08);
 // Lower the working resolution while parts move on slower graphics chips.
 if(running&&now-old<400){pace+=((now-old)-pace)*.12;if(pace>36&&quality>.5){quality=Math.max(.5,quality-.12);pace=24}else if(pace<19&&quality<1)quality=Math.min(1,quality+.02)}
 old=now;
 const modal=!!document.querySelector('dialog[open]');
 if(photo){
  if(rotation&&!modal){
   autoTime+=dt*.82;orbitX=Math.sin(autoTime);orbitY*=Math.exp(-dt*4);schedule()
  }
  paintPhoto();return
 }
 let changing=advanceTour(dt,modal);
 if(index===7)for(const i of parts){
  const a=openParts[i]||0,b=+!!wants[i];
  openParts[i]=reduce.matches?b:a+sat(b-a,-dt*1.12,dt*1.12);
  if(openParts[i]!==b)changing=true
 }
 $('units').hidden=index!==7||progress>0||drive!==0||marked;

 const rolling=index===6&&s.on&&!modal;
 if(reduce.matches){
  spinVel=0;if(rolling)spinValue=(spinValue-dt*2.0)%TAU;
 }else{
  const targetVel=rolling?-2.35:0;
  spinVel+=(targetVel-spinVel)*(1-Math.exp(-dt*(rolling?3.8:4.5)));
  if(!rolling&&Math.abs(spinVel)<.005)spinVel=0;
  if(spinVel)spinValue=(spinValue+spinVel*dt)%TAU;
 }
 const ticking=index===3&&progress>.25&&!modal&&!reduce.matches;
 if(ticking)gearClock+=dt;else if(progress===0)gearClock=0;
 cordKick=0;
 if(cordTime>0&&!reduce.matches&&!modal){
  cordTime+=dt;
  if(cordTime>.75)cordTime=0;
  else cordKick=Math.exp(-cordTime*5.5)*Math.sin(cordTime*18);
 }else if(reduce.matches)cordTime=0;
 if(rotation&&!modal){
  target[0]+=dt*.64;
 }
 if(fixedView()){spinning=0;target=prod.angle.slice()}
 if(spinning){target[0]+=spinning*dt;spinning*=Math.exp(-dt*4.8);if(Math.abs(spinning)<.012)spinning=0}
 const t=reduce.matches||drag.size?1:1-Math.exp(-dt*13.6);
 const step=(a,b)=>Math.abs(a-b)<.00075?b:a+(b-a)*t;
 angle=angle.map((a,j)=>step(a,target[j]));
 zoom=step(zoom,goal);
 dialValue=Math.abs(dialValue-clockMinutes)<.04?clockMinutes:step(dialValue,clockMinutes);
 if(!reduce.matches&&(index===4||index===7||index===5))effect=sat(effect+dt*(s.on?1:-1)*(index===4?1.18:1.91),0,1);
 else effect=step(effect,+s.on);
 focus=step(focus,focusTarget);
 if(focus===0&&!focusTarget)selected=-1;
 if(Math.abs(angle[0])>TAU*2){const d=Math.sign(angle[0])*TAU;angle[0]-=d;target[0]-=d}
 const moving=changing||rolling||!!spinVel||ticking||cordTime>0||dialValue!==clockMinutes||(rotation&&!modal)||!!spinning||!!drag.size||target.some((a,j)=>a!==angle[j])||zoom!==goal||effect!==+s.on||focus!==focusTarget;
 const home=angle;
 frameNo=(Math.round((home[0]-prod.angle[0])*144/TAU)%144+144)%144;
 pathPose=cameraPose(index,0);
 $('orbitRange').value=frameNo;
 $('readout').textContent=Math.round(((home[0]-prod.angle[0])*180/PI%360+360)%360)%360+'°';
 const blend=sat(progress/.78,0,1),rise=blend*blend*(3-2*blend);
 angle=fixedView()?prod.angle.slice():[home[0]+[-.16,0,.39,-.87,-.23,-.046,-.62,-.106][index]*rise,pathPose[1]+home[1]-prod.angle[1]+[.07,.06,.016,.08,.05,.24,.08,.15][index]*rise,home[2]];
 running=moving;render(moving);angle=home;
 if(moving&&(changing||!drag.size||rotation||rolling||!!spinVel||ticking||cordTime>0||dialValue!==clockMinutes||effect!==+s.on))schedule();
}
function bounds(sc,ang,ext){
 const v=sc.vertex, [X,Y,Z]=[[1,0,0],[0,1,0],[0,0,1]].map(p=>orbit(p,ang));
 let left=10,right=-10,top=-10,base=10,lowA=10,lowB=10,ax=0,bx=0;
 for(let i=0;i<v.length;i+=11*7){
  const x=v[i],y=v[i+1]+ext*v[i+10]*.395,z=v[i+2],div=1-(x*X[2]+y*Y[2]+z*Z[2])/17;
  const tx=(x*X[0]+y*Y[0]+z*Z[0])/div,ty=(x*X[1]+y*Y[1]+z*Z[1])/div;
  if(tx<left)left=tx;if(tx>right)right=tx;if(ty>top)top=ty;if(ty<base)base=ty;
  if(x<0&&ty<lowA){lowA=ty;ax=tx}
  if(x>0&&ty<lowB){lowB=ty;bx=tx}
 }
 return {left,right,top,base,ax,bx,lowA,lowB}
}
function render(moving){
 if(!scene||!dim||!engine||dim.w<2||dim.h<2)return;
 const {w,h,left,top,narrow}=dim;
 const ext=index===2?effect:0,glow=index===1?effect:index===7?+led:index===4?sat(4-progress*6,0,1):0;
 const k=index,value=k===3?dialValue:k===6?spinValue:effect*effect*(3-2*effect);
 const stamp=[progress,value,k===3&&progress>.25?gearClock:0,k===1?cordKick:0,...(k===7?parts.map(i=>openParts[i]):[])].join('/');
 if(scene.poseStamp!==stamp){
  restorePose(scene);pose(scene,k,value);inspectPose(scene,k,progress,k===7&&parts.some(i=>openParts[i])?openParts:null,gearClock,cordKick);
  scene.poseStamp=stamp
 }
 const B=bounds(scene,angle,ext),W=B.right-B.left,H=B.top-B.base;
 const scale=Math.min(h*(narrow?.878:.889)/Math.max(H,[3.61,3.465,3.49+ext*.75,4.18,3.334,2.51,3.044,3.02][k]),w*(narrow?.79:.82)/Math.max(W,[3.42,2.97,2.45,2.76,2.61,4.28,3.09,4.87][k]));
 const clearance=k===7?0:(k===5?.024:Math.min(.2,112/h))*sat(progress*3,0,1);
 const mix=sat(Math.max(k===7?0:k===5?sat(progress*1.85,0,1):progress*3,k===7||k===2||k===4||k===5?effect:0,Math.abs(angle[1]-pathPose[1])*2),0,1);
 const px=zoom*((k===5?Math.min(scale,.144*w):scale)*(1-clearance)*mix+Math.min(w,h)*.5*pathPose[3]*(1-mix)),ox=w*.5,oy=h*(narrow?.508:.505)+h*clearance*.5;
 let x=ox-px*(B.right+B.left)/2,y=oy+px*(B.top+B.base)/2;
 if(k===3&&H<4.3){const centered=1-sat(progress*4,0,1);x+=(ox-x)*centered;y+=(oy-y)*centered}
 if((k===5||k===7)&&Math.abs(angle[1])<.21){y+=((B.base-B.top)/2+(k===5?1.07:1.36))*px*sat((.21-Math.abs(angle[1]))/.07,0,1)}
 x=x*mix+(1-mix)*w*.5*(1+pathPose[4]*zoom);
 y=y*mix+(1-mix)*h*.5*(1-pathPose[5]*zoom);
 if(k===5||k===7){x=ox;y=h*.5*(1-pathPose[5]*zoom)+(k===5?mix*h*.079:0)}
 const factor=1;
 stage.style.setProperty('--room',100*factor+'%');
 stage.style.setProperty('--bx',(w*pathPose[4]/2)+'px');
 stage.style.setProperty('--by',((.5-.48)*factor-pathPose[5]/2)*h+'px');
 function projected(mark){
  const local=mountPoint(mark,k,value);const P=orbit([local[0],local[1]+.395*ext*(mark.move||0),local[2]],angle);
  const d=px/(1-P[2]/17);return [P[0]*d,-P[1]*d,P[2]]
 }
 if(selected>=0&&focus>0){
  const P=projected(scene.marks[selected]);
  x+=(ox-P[0]-x)*focus*.87;y+=(h*(narrow?.356:.47)-P[1]-y)*focus*.87
 }
 projection={x,y,px};
 const ratio=engine.hardware?Math.min(Math.max(window.devicePixelRatio||1,1.6),2.8,Math.sqrt(2600000/(w*h)))*(moving?quality:1):Math.min(moving?1:Math.max(window.devicePixelRatio||1,1.64),moving?1:1.9,Math.sqrt((moving?188000:1320000)/(w*h)));
 const rw=Math.max(2,Math.round(w*ratio)),rh=Math.max(2,Math.round(h*ratio));
 if(engine.canvas.width!==rw||engine.canvas.height!==rh){engine.canvas.width=rw;engine.canvas.height=rh}
 const color=prod.color[s.c];
 engine.draw(scene,{px,x,y,w,h,k,ang:angle,glow,ext,body:hex(color[1]),tone:hex(color[2])});
 const shadow=(id,cx,cy,wid,hei,alpha)=>{
  const node=$(id);node.style.left=(cx+left)+'px';node.style.top=(cy+top)+'px';
  node.style.width=wid+'px';node.style.height=hei+'px';
  node.style.opacity=String(sat(alpha,0,1)*sat((h+5-cy)/10,0,1)*sat((1.3-zoom)*4.2,0,1))
 };
 const by=y-B.base*px;
 if(!focusTarget&&!focus&&progress===0&&zoom<=1.001)stage.style.setProperty('--floor',(top+by)+'px');
 shadow('ground',ox,by-.015*px,px*(k===1?3.59:W*1.4),px*.386,.76);
 if(k===5){
  const leg=projected({p:[1.59,-.99,.625]});
  const other=projected({p:[-1.59,-.99,.625+value*1.03]});
  shadow('footL',x+other[0],y+other[1],px*.54,px*.10,.85);
  shadow('footR',x+leg[0],y+leg[1],px*.54,px*.10,.85);
  shadow('ground',x,by-.24*px,px*4.8,px*.87,.85)
 }else if(k===4||k===7){
  let p=projected({p:k===4?[0,-1.579,0]:k===5?[0,-.885,.12]:[0,-1.28,-.24]});
  shadow('footL',x+p[0],y+p[1],px*(k===4?2.64:W*1.25),px*(k===4?.224:.588),.61);
  p=projected({p:k===4?[1.77,-1.59,0]:k===5?[-.744,-.9,1.466]:[.2,-1.27,1.62]});
  shadow('footR',x+p[0],y+p[1],px*(k===4?1.18:k===5?2.1:2.97),px*(k===4?.176:.458),value*.62);
 }else if(k===1){
  shadow('footL',ox,by-.02*px,1.99*px,.15*px,.9);$('footR').style.opacity='0';
 }else{
  shadow('footL',x+px*B.ax,y-px*B.lowA-.02*px,px*(k===0?1.82:.68),px*.149,1-(B.lowA-B.base)*1.52);
  shadow('footR',x+px*B.bx,y-px*B.lowB-.02*px,px*(k===0?1.93:.68),px*.15,1-(B.lowB-B.base)*1.52);
 }
 $('flare').style.left=(left+ox)+'px';$('flare').style.top=(top+y+.5*px)+'px';$('flare').style.opacity=String(k===1?glow:0);
 scene.marks.forEach((mark,i)=>{
  const P=projected(mark),a=P[0]+x,b=P[1]+y;
  const facing={cup:-S(angle[0])>.22,band:true,shade:P[2]>.2,pull:P[2]>-.2,handle:Math.abs(angle[1])<.67,shell:C(angle[0])>.23,
   crown:C(angle[0]-.02)>.06&&S(angle[0])<.21,cap:true,flacon:C(angle[0])>.13,
   brake:C(angle[0])>.44&&S(angle[0])<.25,spoke:C(angle[0])>.12,
   sink:C(angle[0])>.4,oven:C(angle[0])>.25,pillow:C(angle[0])>.18&&angle[1]>-.25
  }[mark.obj]??(C(angle[0])>.16);
  const visible=marked&&!focusTarget&&focus<.08&&facing&&a>16&&a<w-(narrow?48:16)&&b>=12&&b<h-10&&(!drag.size||!moving);
  const node=pts[i];node.hidden=!visible;
  if(visible){node.style.left=(a+left)+'px';node.style.top=(b+top)+'px'}
 });
 $('plus').disabled=goal>=2.59;$('minus').disabled=goal<=.68;
}
function closeDetail(){
 if(focusTarget){goal=1;focusTarget=0;$('tip').hidden=true;schedule()}
}
function reset(){
 clearParts();led=true;
 clearTour();
 setLevel(0);
 if(photo){autoplay(false);orbitX=orbitY=0;photoScale=1;panX=panY=0;schedule();return}
 closeDetail();autoplay(false);spinning=0;goal=1;
 target=prod.angle.slice();target[0]+=TAU*Math.round((angle[0]-target[0])/TAU);schedule();
}
function showDetail(i){
 interactive();reset();focusTarget=1;selected=i;goal=dim.narrow?1.54:1.68;
 const item=prod.detail[i],tip=$('tip');
 tip.querySelector('h2').textContent=item[0];tip.querySelector('p').textContent=item[1];tip.hidden=false;
 if(index===6&&s.on&&i===0){s.on=false;act()}
 $('tipAct').hidden=![null,1,0,1,0,1,1,1].some((j,k)=>k===index&&i===j);tip.querySelector('button').focus({preventScroll:true});
 $('status').textContent=item.join('. ');schedule();
}
pts.forEach((n,i)=>n.onclick=()=>showDetail(i));
$('tip').querySelector('button').onclick=closeDetail;
function magnify(factor){
 if(photo){photoScale=sat(photoScale*factor,1,3.2);schedule();return}
 goal=sat(goal*factor,.68,2.6);schedule()
}
$('reset').onclick=reset;$('plus').onclick=()=>magnify(1.25);$('minus').onclick=()=>magnify(.8);
view.addEventListener('wheel',e=>{
 e.preventDefault();
 if(!photo&&!e.shiftKey&&!e.ctrlKey){seekTour(desired+sat(e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?360:1)/990,-.17,.17));return}
 magnify(Math.exp(-sat(e.deltaY*(e.deltaMode===1?18:1),-160,160)*.00185));
},{passive:false});
let distance=0,lastTap=0,velocity=0,lastMotion=0;
const pinch=()=>{let [a,b]=drag.values();return Math.hypot(a.x-b.x,a.y-b.y)||1};
view.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 if(tapJob){clearTimeout(tapJob);tapJob=0}
 view.setPointerCapture(e.pointerId);
 autoplay(false);spinning=velocity=0;
 const saved=goal;closeDetail();goal=saved;target=angle.slice();view.classList.add('grabbing');
 drag.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,moved:0,t:e.timeStamp});
 if(drag.size===2){distance=pinch();for(const v of drag.values())v.moved=50}
});
view.addEventListener('pointermove',e=>{
 const p=drag.get(e.pointerId);if(!p)return;
 const dx=e.clientX-p.x,dy=e.clientY-p.y,dt=Math.max(6,e.timeStamp-p.t);
 p.x=e.clientX;p.y=e.clientY;p.moved+=Math.abs(dx)+Math.abs(dy);p.t=e.timeStamp;
 if(drag.size===2){
  const d=pinch();magnify(d/distance);distance=d;velocity=0;
 }else if(drag.size===1){
  if(photo){
   if(photoScale>1){panX+=dx;panY+=dy;schedule();return}
   if(p.moved<6)return;
   aim(dx*3/dim.w,dy*3/dim.h);return
  }
  if(!p.axis&&p.moved>=4)p.axis=Math.abs(p.y-p.y0)>Math.abs(p.x-p.x0)*1.35&&!e.shiftKey?'scrub':'turn';
  if(!p.axis)return;
  if(p.axis==='scrub'){seekTour(desired-dy/Math.max(130,dim.h*.67),true);return}
  if(fixedView())return;
  const speed=4.4/Math.min(dim.w,dim.h);
  target[0]+=(p.firstTurn?dx:p.x-p.x0)*speed;p.firstTurn=true;
  velocity=velocity*.45+dx*speed/dt*550;lastMotion=e.timeStamp;
  schedule();
 }
});
function release(e){
 const p=drag.get(e.pointerId);if(!p)return;
 drag.delete(e.pointerId);
 if(!drag.size){
  view.classList.remove('grabbing');
  if(e.type==='pointerup'&&!p.axis&&p.moved<7){
   if(index===7&&!progress&&!drive&&!marked&&!focus&&projection){
    const rect=view.getBoundingClientRect();
    const x=(p.x-rect.left-projection.x)/projection.px,y=(projection.y-p.y+rect.top)/projection.px;
    const id=x>-2.25&&x<-1.66&&y<.63&&y>-1.18?'pantry':
     x>-1.07&&x<1.677&&y>.315&&y<1.32?'flap':
     x>-1.07&&x<2.25&&y<-.38&&y>-1.22?(x<.035?'drawer':'door'):null;
    if(id){$(id).click();lastTap=0;return}
   }
   if(e.timeStamp-lastTap<320&&lastTap){reset();lastTap=0}
   else{lastTap=e.timeStamp;if(!photo)tapJob=setTimeout(()=>{tapJob=0;if(!photo)switchTour()},325)}
  }else if(!fixedView()&&p.axis==='turn'&&e.type==='pointerup'&&e.timeStamp-lastMotion<65&&!reduce.matches)spinning=sat(velocity,-3.2,3.2);
  schedule()
 }
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(name,release);
view.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&!photo){e.preventDefault();switchTour();return}
 if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','+','=','-','0',' '].includes(e.key))return;
 e.preventDefault();
 if(e.key===' '){fixedView()?switchTour():autoplay(!rotation);return}
 autoplay(false);spinning=0;
 if(e.key==='0')reset();else if(['+','=','-'].includes(e.key))magnify(e.key==='-'?.8:1.25);
 else if(photo)aim(e.key==='ArrowLeft'?-.2:e.key==='ArrowRight'?.2:0,e.key==='ArrowUp'?-.2:e.key==='ArrowDown'?.2:0);
 else if(fixedView())seekTour(desired+(['ArrowUp','ArrowRight'].includes(e.key)?.1:-.1));
 else{interactive();closeDetail();target[0]+=(e.key==='ArrowLeft'?-.23:e.key==='ArrowRight'?.23:0);target[1]=sat(target[1]+(e.key==='ArrowUp'?-.21:e.key==='ArrowDown'?.21:0),-1.54,1.54)}
 schedule();
});
function openDialog(id){
 $(id).showModal();schedule()
}
for(let dialog of all('dialog')){
 dialog.querySelector('.dismiss').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)dialog.close();
 });
 dialog.addEventListener('close',schedule);
}
$('help').onclick=$('guide').onclick=$('miniHelp').onclick=()=>openDialog('guideDialog');
$('understood').onclick=()=>$('guideDialog').close();
$('brand').onclick=$('custom').onclick=()=>{
 $('business').value=brand;$('tint').value=accent;openDialog('brandDialog');
};
function applyBrand(){
 brand=clean($('business').value);accent=$('tint').value;
 setBrand();mountModel();$('brandDialog').close();mode(photo,true);reset()
}
$('personal').onsubmit=e=>{e.preventDefault();applyBrand()};
$('clear').onclick=()=>{$('business').value='';$('tint').value='#abbee2';applyBrand()};
async function saveCopy(){
 applyBrand();
 const data=encodeURIComponent(JSON.stringify({mode:photo?"photo":"model",start:index,time:clockMinutes,c:prefs.map(p=>p.c),on:prefs.map(p=>p.on),name:brand,tint:accent}));
 let html;
 if(preset.demo){
  // The hosted page streams its parts, so the offline copy comes from one prepared file.
  $('save').disabled=true;$('status').textContent='Priprema se 3D demo.';
  try{
   const file=await fetch(preset.demo);if(!file.ok)throw Error(file.status);
   html=(await file.text()).replace(/(<meta name="demo" id="setup" content=")[^"]*/,(_,a)=>a+data)
  }catch{$('status').textContent='Preuzimanje nije uspjelo. Pokušajte ponovo.'}
  $('save').disabled=false;if(!html)return
 }else html='<!doctype html><html lang="bs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><title>Digital X · 3D</title><meta name="demo" id="setup" content="'+data+'">'+$('skin').outerHTML+'</head><body>'+blank+'<'+'script id="engine">'+$('engine').textContent+'<'+'/script></body></html>';
 const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
 const link=document.createElement('a');link.href=url;
 link.download=(brand||'Digital_X').replace(/[^a-zA-Z0-9čćšžđČĆŠŽĐ-]+/g,'_')+'_3D_'+prod.id+'.html';
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),45000);
}
$('save').onclick=saveCopy;
function compose(){
 const title='3D prikaz proizvoda · '+prod.name;
 const intro=brand?'Pozdrav Digital X, zanima me 3D prikaz za brend '+brand+'.':'Pozdrav Digital X, zanima me 3D prikaz proizvoda na mojoj web stranici.';
 const sample='Sviđa mi se primjer '+prod.name+' ('+prod.label.toLowerCase()+', '+prod.color[photo?0:s.c][0].toLowerCase()+').';
 const spec=[null,'upaljeno svjetlo','izvučena ručka',null,'skinuti čep','produženo sjedište','rotacija felge','kuhinjski otok'][index];
 const msg=[intro,sample,!photo&&s.on&&spec?'Dodatna opcija · '+spec:'',$('idea').value.trim(),'Možete li mi predložiti način izvedbe, rok i cijenu?'].filter(Boolean).join('\n');
 $('whats').href='https://wa.me/387644383566?text='+encodeURIComponent(msg);
 $('email').href='mailto:marketing@digital-x-marketing.com?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(msg);
}
$('offer').onclick=()=>{
 $('choice').textContent=prod.name+' · '+prod.color[photo?0:s.c][0];
 document.querySelector('.pick i').style.background=gradient(prod.color[photo?0:s.c]);compose();openDialog('offerDialog');
};
$('idea').addEventListener('input',compose);
let simulatedFull=false;
function fullIcon(){
 const on=!!document.fullscreenElement||!!simulatedFull;app.classList.toggle('expanded',on);
 $('full').setAttribute('aria-pressed',String(on));$('full').title=on?'Izađi iz cijelog ekrana':'Preko cijelog ekrana';
 $('full').setAttribute('aria-label',$('full').title);resize();
}
$('full').onclick=async()=>{
 if(document.fullscreenElement){await document.exitFullscreen();return}
 if(simulatedFull){simulatedFull=false;fullIcon();return}
 try{await document.documentElement.requestFullscreen()}catch{
  simulatedFull=true;fullIcon();
 }
};
document.addEventListener('fullscreenchange',fullIcon);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!document.querySelector('dialog[open]')){
  if(focusTarget)closeDetail();else if(simulatedFull){simulatedFull=false;fullIcon()}
 }
});
function startEngine(){
 try{engine=gpu(view)}catch{engine=null}
 if(!engine){
  const layer=document.createElement('canvas');layer.id='paint';layer.setAttribute('aria-hidden','true');
  view.insertAdjacentElement('beforebegin',layer);engine=software(layer);view.classList.add('fallback');
 }
}
view.addEventListener('webglcontextlost',e=>{e.preventDefault();engine=null});
view.addEventListener('webglcontextrestored',()=>{startEngine();schedule()});
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',schedule);
wireTour();setBrand();pick(routeIndex());
if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(view);
if(options.get('otvori')==='1'&&!photo)playTour(1);
if(document.fonts)document.fonts.ready.then(fitBrand);
if(embedded&&!fixedView())$('play').setAttribute('title','Automatska rotacija');
