import {test,expect,type Page} from '@playwright/test';
// The Obsidian flight (default build; DX_FLIGHT=0 builds the previous intro). ?flight=force also draws the scene on
// machines without a graphics chip, where visitors get the still pictures instead.
const LIVE='/?flight=force',sse=(event:string,data:unknown)=>`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
const stage=(page:Page)=>page.locator('[data-flight-stage]');
let errors:string[]=[];
test.setTimeout(150_000);
test.beforeEach(async({page})=>{
 await page.addInitScript(()=>{try{localStorage.setItem('dx-consent','denied');}catch{/* about:blank has no storage */}});
 errors=[];page.on('pageerror',e=>errors.push(e.message));
 // Nothing leaves the test: sessions and answers are stubbed, leads would fail loudly.
 await page.route('**/api/**',r=>r.fulfill({status:599,body:'not stubbed'}));
 await page.route('**/api/concierge/session',r=>r.fulfill({json:{expiresAt:Date.now()+600000,leadConfigured:false}}));
});
test.afterEach(()=>{expect(errors).toEqual([]);});
async function open(page:Page,path=LIVE,live=true){
 await page.goto(path);test.skip(await page.locator('[data-flight]').count()===0,'build made with DX_FLIGHT=0');
 await expect(page.locator('[data-flight]')).toHaveAttribute('data-mounted','',{timeout:30000});
 if(live)await expect(stage(page)).toHaveAttribute('data-live','',{timeout:90000});
}
const seek=(page:Page,progress:number)=>page.evaluate(p=>{const t=document.querySelector<HTMLElement>('[data-flight-track]')!,s=document.querySelector<HTMLElement>('[data-flight-stage]')!;scrollTo({top:p*(t.offsetHeight-s.offsetHeight),behavior:'instant'});},progress);
async function at(page:Page,station:number){await seek(page,station/4);await expect(stage(page)).toHaveAttribute('data-station',String(station),{timeout:30000});await expect(stage(page)).not.toHaveAttribute('data-moving','',{timeout:30000});}

test('five stations and four transitions both ways follow the scroll, and any position holds',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await open(page);
 const titles=['Digitalna agencija Sarajevo','X Core','Digitalni Asistent','Infrastruktura rasta','X se pretvara'];
 for(const i of [0,1,2,3,4,3,2,1,0]){
  await at(page,i);
  await expect(page.locator('.flight-chapter[data-on]')).toHaveCount(1);await expect(page.locator('.flight-chapter[data-on] :is(h1,h2)')).toContainText(titles[i]);
  await expect(page.locator('.flight-rail [aria-current=step]')).toHaveText(`0${i+1}`);
 }
 for(const p of [.125,.4,.62,.87]){
  await seek(page,p);await page.waitForTimeout(300);const before=await page.evaluate(()=>scrollY);
  await page.waitForTimeout(2300);expect(await page.evaluate(()=>scrollY)).toBe(before);
 }
});
test('all 18 service cards open their details and lead to their page',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await open(page);let seen=0;
 for(const station of [1,2,3,4]){
  await at(page,station);const pins=page.locator('.flight-chapter[data-on] .flight-pin'),n=await pins.count();
  for(let k=0;k<n;k++){
   const pin=pins.nth(k),label=(await pin.innerText()).trim(),href=await pin.getAttribute('href');
   await pin.click();const sheet=page.locator('#flight-sheet');await expect(sheet).toBeVisible();
   await expect(sheet.locator('h2')).toHaveText(label);await expect(sheet.locator('[data-sheet-info] li')).toHaveCount(3);await expect(sheet.locator('[data-sheet-info] strong')).not.toBeEmpty();
   expect(new URL((await sheet.locator('[data-sheet-link]').getAttribute('href'))!,page.url()).pathname).toBe(href);
   await page.keyboard.press('Escape');await expect(sheet).toBeHidden();await expect(pin).toBeFocused();seen++;
  }
 }
 expect(seen).toBe(18);
 await page.locator('.flight-chapter[data-on] .flight-pin').first().click();await page.locator('[data-sheet-link]').click();await expect(page).toHaveURL(/\/usluge\/cinematic-web-stranice\/$/);
 await page.goBack();await expect(page.locator('[data-flight]')).toHaveAttribute('data-mounted','',{timeout:30000});
});
test('a request for a proposal leaves the details and opens the existing form',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await open(page);await at(page,1);
 await page.locator('.flight-chapter[data-on] .flight-pin').first().click();await page.locator('#flight-sheet [data-strategy]').click();
 await expect(page.locator('#flight-sheet')).toBeHidden();await expect(page.locator('dialog[open]')).toHaveCount(1);
});
test('the four questions and the four goals reach the AI Concierge',async({page})=>{
 const asked:string[]=[];
 await page.route('**/api/concierge/chat',async r=>{asked.push(r.request().postDataJSON().context?.messages?.at(-1)?.content||'');await r.fulfill({contentType:'text/event-stream',body:sse('delta',{text:'Evo prvog koraka.'})+sse('done',{})});});
 await page.emulateMedia({reducedMotion:'reduce'});await open(page);
 for(const goal of ['customers','website','visibility','response']){
  await at(page,2);await page.locator(`.flight-questions [data-goal=${goal}]`).click();
  await expect(page.locator('#transcript')).toContainText('Evo prvog koraka.');await expect(page.locator('#conversation')).toBeVisible();await expect(page.locator('#conversation-status')).toHaveText('Spreman za razgovor');await page.locator('#close-conversation').click();
 }
 expect(asked).toEqual(['Pomozite mi da odredim sljedeći korak za rast poslovanja.','Kako mogu unaprijediti performanse web stranice?','Kako mogu unaprijediti vidljivost u pretragama?','Koje poslovne procese mogu automatizovati?']);
 await at(page,0);await page.locator('[data-flight-panel]').click();await page.locator('#flight-panel [data-goal=customers]').click();
 await expect(page.locator('#flight-panel')).toBeHidden();await expect(page.locator('#conversation')).toBeVisible();expect(asked.at(-1)).toContain('Želim više klijenata');
});
test('the website check runs from the first screen and shows its result beside the scene',async({page})=>{
 const report={url:'https://example.com/',finalUrl:'https://example.com/',checkedAt:'2026-09-11T10:00:00Z',checks:[{id:'title',title:'Page title',status:'pass',evidence:'Naslov postoji.',recommendation:'',url:'https://example.com/'}],limitations:['Pozicije nisu mjerene.']};
 let checked='';await page.route('**/api/concierge/audit',r=>{checked=r.request().postDataJSON().url;return r.fulfill({contentType:'text/event-stream',body:sse('progress',{message:'Reading the public page'})+sse('result',report)});});
 await page.emulateMedia({reducedMotion:'reduce'});await open(page);
 await page.locator('#url').fill('nije adresa');await page.locator('#scan button').click();await expect(page.locator('#flight-panel')).toBeHidden();
 await page.locator('#url').fill('example.com');await page.locator('#scan button').click();
 const panel=page.locator('#flight-panel');await expect(panel).toBeVisible();await expect(panel.locator('#result')).toContainText('example.com');await expect(panel.locator('#result')).toContainText('Naslov postoji.');await expect(panel.locator('.signal-board')).toBeHidden();expect(checked).toBe('https://example.com/');
 await panel.locator('[data-flight-close]').click();await expect(panel).toBeHidden();await expect(page.locator('#result')).toBeHidden();await expect(page.locator('#url')).toBeFocused();
 await page.locator('#example').click();await expect(panel.locator('#result')).toBeVisible();await page.keyboard.press('Escape');await expect(panel).toBeHidden();
 await page.locator('[data-flight-panel]').click();const dial=panel.locator('#demo-dial');await expect(dial).toBeVisible();await dial.focus();const before=await dial.getAttribute('aria-valuenow');await page.keyboard.press('ArrowRight');expect(await dial.getAttribute('aria-valuenow')).not.toBe(before);
 await panel.locator('#see-priorities').click();await expect(panel.locator('#result')).toBeVisible();
});
test('rail clicks, rail dragging, arrow keys and the tour all move the page itself',async({page})=>{
 await open(page);
 await page.locator('[data-flight-go="2"]').click();await expect(stage(page)).toHaveAttribute('data-station','2',{timeout:30000});
 await expect.poll(()=>page.evaluate(()=>scrollY/innerHeight),{timeout:30000}).toBeCloseTo(4,1);
 await page.keyboard.press('ArrowRight');await expect.poll(()=>page.evaluate(()=>scrollY/innerHeight),{timeout:30000}).toBeCloseTo(6,1);
 const from=(await page.locator('[data-flight-go="3"]').boundingBox())!,to=(await page.locator('[data-flight-go="1"]').boundingBox())!;
 await page.mouse.move(from.x+from.width/2,from.y+from.height/2);await page.mouse.down();await page.mouse.move(to.x+to.width+8,to.y+to.height/2,{steps:6});await page.mouse.up();
 const held=await page.evaluate(()=>scrollY/innerHeight);expect(held).toBeGreaterThan(2);expect(held).toBeLessThan(4);await page.waitForTimeout(800);expect(await page.evaluate(()=>scrollY/innerHeight)).toBeCloseTo(held,2);
 const tour=page.locator('[data-flight-tour]');await tour.click();await expect(tour).toHaveAttribute('aria-pressed','true');await expect.poll(()=>page.evaluate(()=>scrollY/innerHeight),{timeout:30000}).toBeGreaterThan(held+.05);
 await page.mouse.move(400,400);await page.mouse.wheel(0,40);await expect(tour).toHaveAttribute('aria-pressed','false');
});
test('old addresses still open their part of the page, also through Back',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const [hash,station] of [['x-core-map',1],['digitalni-asistent',2],['x-core',3],['povezani-sistemi',4]] as const){await page.goto('about:blank');await open(page,`${LIVE}#${hash}`,false);await expect(stage(page)).toHaveAttribute('data-station',String(station),{timeout:30000});}
 await page.goto('about:blank');await open(page,`${LIVE}#jedan-sistem`,false);await expect(page.locator('#jedan-sistem h2')).toBeInViewport();
 await page.locator('.flight-skip').focus();await page.keyboard.press('Enter');await expect(page).toHaveURL(/#usluge$/);await expect(page.locator('#usluge h2')).toBeInViewport();
 await page.goBack();await expect(page.locator('#jedan-sistem h2')).toBeInViewport();
});
test('one WebGL canvas, prepared before it is shown, and no drawing away from the stage',async({page})=>{
 await page.addInitScript(()=>{const w=window as unknown as {draws:number;links:number;canvases:Set<unknown>};w.draws=0;w.links=0;w.canvases=new Set();const get=HTMLCanvasElement.prototype.getContext as (...a:unknown[])=>unknown;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,...a:unknown[]){const c=get.apply(this,a);if(String(a[0]).startsWith('webgl')&&c)w.canvases.add(c);return c;} as never;const p=WebGL2RenderingContext.prototype,d=p.drawElements,l=p.linkProgram;p.drawElements=function(...a){w.draws++;return d.apply(this,a);};p.linkProgram=function(...a){w.links++;return l.apply(this,a);};});
 await open(page);const read=()=>page.evaluate(()=>{const w=window as unknown as {draws:number;links:number;canvases:Set<unknown>};return {draws:w.draws,links:w.links,canvases:w.canvases.size};});
 const ready=await read();expect(ready.canvases).toBe(1);
 for(const i of [1,2,3,4])await at(page,i);
 // Compiling a program in the middle of the flight is what made the picture stall and flash.
 expect((await read()).links).toBe(ready.links);
 await page.evaluate(()=>document.querySelector('#usluge')!.scrollIntoView({behavior:'instant'}));await page.waitForTimeout(700);const away=(await read()).draws;await page.waitForTimeout(900);expect((await read()).draws).toBe(away);
 await at(page,4);await expect.poll(async()=>(await read()).draws,{timeout:20000}).toBeGreaterThan(away);
 // The labels float with the islands, so Playwright never sees them as still: click them directly.
 await page.locator('.flight-chapter[data-on] .flight-pin').first().evaluate(n=>(n as HTMLElement).click());await expect(page.locator('#flight-sheet')).toBeVisible();await page.waitForTimeout(500);const behind=(await read()).draws;await page.waitForTimeout(700);expect((await read()).draws).toBe(behind);
});
test('a lost graphics context shows the matching still, keeps the place and comes back',async({page})=>{
 await open(page);await at(page,3);const y=await page.evaluate(()=>scrollY);
 await page.evaluate(()=>{const gl=document.querySelector<HTMLCanvasElement>('[data-flight-canvas]')!.getContext('webgl2')!;const x=gl.getExtension('WEBGL_lose_context')!;(window as unknown as {x:unknown}).x=x;x.loseContext();});
 await expect(stage(page)).not.toHaveAttribute('data-live','');await expect(stage(page)).toHaveAttribute('data-still','');expect(await page.locator('[data-flight-still]').evaluate(n=>getComputedStyle(n).backgroundImage)).toContain('poster-3-wide');
 await page.evaluate(()=>(window as unknown as {x:{restoreContext():void}}).x.restoreContext());
 await expect(stage(page)).toHaveAttribute('data-live','',{timeout:60000});expect(await page.evaluate(()=>scrollY)).toBe(y);await expect(stage(page)).toHaveAttribute('data-station','3');
});
test('without WebGL the stills, labels, details and controls all work',async({page})=>{
 await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=new Proxy(HTMLCanvasElement.prototype.getContext,{apply:(f,self,args)=>String(args[0]).startsWith('webgl')?null:Reflect.apply(f,self,args)});});
 await open(page,LIVE,false);
 for(const i of [1,2,3,4]){await at(page,i);await expect(stage(page)).toHaveAttribute('data-still','');const pins=page.locator('.flight-chapter[data-on] .flight-pin');await expect(pins).toHaveCount(i===4?6:4);for(const box of await pins.evaluateAll(n=>n.map(x=>{const r=x.getBoundingClientRect();return [r.left,r.right,r.top,r.bottom];}))){expect(box[0]).toBeGreaterThanOrEqual(0);expect(box[1]).toBeLessThanOrEqual(1440);expect(box[2]).toBeGreaterThan(100);expect(box[3]).toBeLessThan(900);}}
 await page.locator('.flight-chapter[data-on] .flight-pin').first().click();await expect(page.locator('#flight-sheet')).toBeVisible();
});
test('without scripts the whole intro reads as a page',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}}),page=await context.newPage();
 await page.goto(test.info().project.use.baseURL+'/');
 for(const text of ['X Core','Digitalni Asistent','Shopify','E-commerce Launch od 2.490 KM jednokratno','Lead sistemi'])await expect(page.locator('#signal').getByText(text,{exact:true}).first()).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await context.close();
});
test('reduced motion rests until the visitor starts it; pause is shared with the rest of the page',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await open(page);const button=page.locator('[data-flight-motion]');
 await expect(button).toHaveAttribute('aria-label','Pokreni animacije');await expect(button).toHaveAttribute('aria-pressed','true');
 await page.locator('[data-flight-go="4"]').click();await expect.poll(()=>page.evaluate(()=>scrollY/innerHeight)).toBeCloseTo(8,1);
 await button.click();await expect(button).toHaveAttribute('aria-label','Pauziraj animacije');
 await button.click();await expect(page.locator('body')).toHaveClass(/motion-paused/);await expect(button).toHaveAttribute('aria-label','Pokreni animacije');
});
for(const [w,h] of [[360,740],[390,844],[412,915],[768,1024],[1366,768],[1920,1080],[844,390]])test(`${w}x${h}: every control of every station is on screen, in BS, EN and DE`,async({page})=>{
 await page.setViewportSize({width:w,height:h});await page.emulateMedia({reducedMotion:'reduce'});
 for(const path of ['/','/en/','/de/']){
  await open(page,`${path}?flight=stills`,false);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  for(let i=0;i<5;i++){
   await at(page,i);
   const lost=await page.evaluate(()=>[...document.querySelectorAll('.flight-chapter[data-on] :is(h1,h2,a,button,input),.flight-bar :is(a,button)')].filter(n=>{const s=getComputedStyle(n),r=n.getBoundingClientRect();return s.visibility==='visible'&&r.width>2&&(r.left<-1||r.right>innerWidth+1||r.top<(n.matches('a,button,input')?50:40)||r.bottom>innerHeight+1);}).map(n=>n.textContent!.trim().slice(0,40)));
   expect(lost,`${path} station ${i+1}`).toEqual([]);
  }
 }
});
test('the language switcher and the phone menu work over the flight',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});await open(page,'/',false);
 await page.locator('.menu-toggle').click();await expect(page.locator('#mobile-menu')).toBeVisible();await page.locator('.menu-toggle').click();await expect(page.locator('#mobile-menu')).toBeHidden();
 await page.locator('.language-nav a[lang=de]').first().click();await expect(page).toHaveURL(/\/de\/$/);await expect(page.locator('#signal h1')).toContainText('Erkennen, was bremst.');
});
