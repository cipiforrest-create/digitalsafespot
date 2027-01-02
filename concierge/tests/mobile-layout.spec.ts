import {test,expect,type Page} from '@playwright/test';

// Phones: no page may be wider than the screen, whether it is opened directly or reached from another page.
// In-site navigation swaps <main> only, so a page's own <head> styles have to come along (navigation.ts).
test.use({viewport:{width:393,height:780},isMobile:true,hasTouch:true,deviceScaleFactor:2});

const width=(page:Page)=>page.evaluate(()=>document.documentElement.scrollWidth);
const headStyles=(page:Page)=>page.evaluate(()=>[...document.head.querySelectorAll<HTMLElement>('link[rel="stylesheet"],style')]
 .map(n=>n instanceof HTMLLinkElement?new URL(n.href).pathname+n.media:(n.textContent||'').slice(0,80)).sort());
// What a visitor sees: fonts and the place of every top-level block.
const look=(page:Page)=>page.evaluate(()=>({body:getComputedStyle(document.body).fontFamily,h1:getComputedStyle(document.querySelector('main h1')!).fontFamily,
 size:getComputedStyle(document.querySelector('main h1')!).fontSize,blocks:[...document.querySelectorAll('main>*')].map(e=>Math.round(e.getBoundingClientRect().width))}));
async function follow(page:Page,href:string){
 await page.evaluate(h=>{
  (window as unknown as {__same:boolean}).__same=true;
  const a=document.createElement('a');a.href=h;document.querySelector('main')!.append(a);a.click();
 },href);
 await page.waitForFunction(h=>location.pathname===h,href);
 await page.waitForLoadState('load');
}

for(const [from,to,css] of [
 ['/','/shop/','/ai-concierge-preview/shop.css'],
 ['/cjenovnik/','/shop/','/ai-concierge-preview/shop.css'],
 ['/','/usluge/seo-aeo-geo/','/ai-concierge-preview/x-signal.css'],
 ['/shop/','/usluge/cinematic-web-stranice/','/ai-concierge-preview/x-signal.css'],
]as const){
 test(`${from} → ${to} brings the page's own styles`,async({page})=>{
  await page.goto(to);const direct=await headStyles(page),expected=await look(page);
  expect(direct).toContain(css);
  await page.goto(from);await follow(page,to);
  expect(await page.evaluate(()=>(window as unknown as {__same?:boolean}).__same)).toBe(true);
  await expect.poll(()=>headStyles(page)).toEqual(direct);
  await page.waitForTimeout(1500);
  expect(await width(page)).toBe(393);
  expect(await look(page)).toEqual(expected);
 });
}

test('the shop scene keeps its frame after in-site navigation',async({page})=>{
 await page.goto('/');await follow(page,'/shop/');
 await page.waitForTimeout(3000);
 const box=await page.locator('[data-shop-frame]').boundingBox();
 expect(box!.width).toBeLessThanOrEqual(393);
 expect(box!.height).toBeLessThan(700);
});

test('leaving a page drops the styles only that page uses',async({page})=>{
 await page.goto('/shop/');await follow(page,'/cjenovnik/');
 await expect.poll(()=>headStyles(page)).not.toContain('/ai-concierge-preview/shop.css');
});

for(const w of [320,360,393,430]){
 test(`X Core cards keep their text clear of the arrow at ${w}px`,async({page})=>{
  await page.setViewportSize({width:w,height:780});
  for(const path of ['/','/en/','/de/']){
   await page.goto(path);test.skip(await page.locator('.core-detail').count()===0,'X Core cards exist only in a DX_FLIGHT=0 build');
   const gaps=await page.locator('.core-detail').evaluateAll(cards=>cards.flatMap(card=>{
    const arrow=card.querySelector('.core-cta>[aria-hidden]')!.getBoundingClientRect();
    return [...card.querySelectorAll('h3,p')].map(text=>{const r=document.createRange();r.selectNodeContents(text);return arrow.left-r.getBoundingClientRect().right;});
   }));
   expect(gaps).toHaveLength(8);
   for(const gap of gaps)expect(gap).toBeGreaterThanOrEqual(6);
  }
 });
 test(`3D Studio shows three products in a row at ${w}px`,async({page})=>{
  await page.setViewportSize({width:w,height:780});await page.goto('/3d-proizvodi/');
  const tops=await page.locator('.dx3-tile').evaluateAll(tiles=>tiles.map(tile=>Math.round(tile.getBoundingClientRect().top)));
  expect(tops).toHaveLength(8);expect(new Set(tops).size).toBe(3);expect(tops[2]).toBe(tops[0]);
  expect(await width(page)).toBe(w);
 });
}

// <body> hides sideways overflow on most pages, so a block that is too wide shows up as cut-off text, not as scrolling.
for(const path of ['/cinjenice/','/de/shop/product/workflow-starter/','/de/shop/product/second-brain-os/','/de/usluge/x-lead-desk/','/de/usluge/seo-aeo-geo/','/de/cinematic-digitalx/','/de/projekti/eynna-hair-dizajner-perika/']){
 test(`nothing is cut off at the right edge of ${path}`,async({page})=>{
  await page.setViewportSize({width:360,height:780});await page.goto(path);
  expect(await width(page)).toBe(360);
  const cut=await page.evaluate(()=>[...document.querySelectorAll('main *,footer *,article *')].filter(e=>{
   if(e.getBoundingClientRect().right<=innerWidth+1||!e.getBoundingClientRect().width)return false;
   for(let a:Element|null=e;a&&a!==document.body;a=a.parentElement){const s=getComputedStyle(a);if(s.position==='fixed'||s.position==='absolute'||(a!==e&&s.overflowX!=='visible'))return false;}
   return true;
  }).map(e=>`${e.tagName}.${e.className}`));
  expect(cut).toEqual([]);
 });
}

for(const path of ['/','/cjenovnik/','/blog/aeo-vodic.html']){
 test(`the menu button is visible and opens the menu on a tablet at ${path}`,async({page})=>{
  await page.setViewportSize({width:768,height:1024});await page.goto(path);
  const button=page.locator('.dx-navigation .menu-toggle');
  const box=await button.boundingBox();expect(box!.width).toBeGreaterThanOrEqual(44);expect(box!.height).toBeGreaterThanOrEqual(44);
  expect((await button.locator('span').first().boundingBox())!.width).toBeGreaterThanOrEqual(18);
  await button.tap();await expect(page.locator('#mobile-menu')).toBeVisible();
 });
}
for(const path of ['/en/','/en/growthos.html','/de/privatnost.html','/de/landing-web.html','/de/shop/product/growth-campaigns/']){
 test(`${path} fits a 320px screen`,async({page})=>{
  await page.setViewportSize({width:320,height:640});await page.goto(path);await page.waitForTimeout(400);
  expect(await width(page)).toBe(320);
  for(const sel of ['.nav-in .burger','.breadcrumbs','main h1']){const el=page.locator(sel).first();if(await el.count()&&await el.isVisible()){const b=await el.boundingBox();expect(b!.x+b!.width).toBeLessThanOrEqual(320);}}
 });
}

for(const [width,height] of [[320,568],[393,852],[740,360]])test(`the blog galaxy card stays below the header at ${width}x${height}`,async({page})=>{
  await page.setViewportSize({width,height});await page.goto('/blog/');
  await page.evaluate(()=>{const s=document.querySelector<HTMLElement>('.g-scroll')!,n=document.querySelectorAll('.g-panel').length;window.scrollTo({top:s.getBoundingClientRect().top+scrollY+(s.offsetHeight-innerHeight)*2/(n-1),behavior:'instant'});});
  const card=page.locator('.g-panel.is-active[data-stop="2"]');await expect(card).toBeVisible();
  // Wait out the card's slide-in before measuring it.
  await page.waitForTimeout(900);
  const box=(await card.boundingBox())!,skip=(await page.locator('.g-skip').boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(76);
  expect(box.y+box.height).toBeLessThanOrEqual(skip.y);
});
