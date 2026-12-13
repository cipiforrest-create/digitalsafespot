import {expect,test,type Page} from '@playwright/test';
// X Core and the phone assistant from the mockups (build with DX_HOME=1). Skipped on a default build.

test.beforeEach(async({page})=>{
 await page.goto('/',{waitUntil:'domcontentloaded'});
 test.skip(await page.locator('#x-core').count()===0,'build without DX_HOME=1');
});

async function toCore(page:Page){
 await page.locator('#x-core').scrollIntoViewIfNeeded();
 await expect(page.locator('#x-core [data-core-stage]')).toHaveAttribute('data-shown',/.+/);
}

for(const [w,h] of [[1440,900],[1180,760]])test(`desktop ${w}: six labelled stones, SEO chosen, labels clear of each other and the title`,async({page})=>{
 await page.setViewportSize({width:w,height:h});
 await toCore(page);
 const pins=page.locator('#x-core .core-pin');
 await expect(pins).toHaveCount(6);
 await expect(page.locator('#x-core .core-pin[aria-pressed=true]')).toHaveText('SEO · AEO · GEO');
 await expect(page.locator('#x-core [data-core-detail]:visible a')).toHaveText(/Istražite SEO/);
 const boxes=await Promise.all((await page.locator('#x-core .core-pin span').all()).map(s=>s.boundingBox()));
 const title=(await page.locator('#x-core .core-head').boundingBox())!;
 const hit=(a:{x:number;y:number;width:number;height:number},b:typeof a)=>a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height;
 for(let i=0;i<boxes.length;i++){
  expect(hit(boxes[i]!,title)).toBe(false);
  for(let j=i+1;j<boxes.length;j++)expect(hit(boxes[i]!,boxes[j]!)).toBe(false);
 }
});

test('choosing a stone moves the light path, the note and the link',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await toCore(page);
 await page.locator('#x-core [data-core-module=auto]').click();
 await expect(page.locator('#x-core [data-core-module=auto]')).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('#x-core [data-core-module=seo]')).toHaveAttribute('aria-pressed','false');
 const link=page.locator('#x-core [data-core-detail]:visible a');
 await expect(link).toHaveText(/Istražite automatizaciju/);
 await expect(link).toHaveAttribute('href','/usluge/ai-automatizacija/');
 await expect(page.locator('#x-core [data-core-detail]:visible')).toHaveCount(1);
 // The path ends at the chosen stone's pin (image coordinates).
 const {d,pin,size}=await page.locator('#x-core').evaluate(s=>({d:s.querySelector('path')!.getAttribute('d')!,
  pin:s.querySelector<HTMLElement>('[data-core-module=auto]')!.dataset.pin!.split(',').map(Number),size:s.dataset.size!.split(',').map(Number)}));
 const n=d.match(/-?\d+(\.\d+)?/g)!.map(Number);
 expect(Math.abs(n[4]-pin[0]*size[0])).toBeLessThan(1);
 expect(Math.abs(n[5]-pin[1]*size[1])).toBeLessThan(1);
 await expect(page.locator('#x-core [data-core-stage]')).toHaveAttribute('data-shown','auto');
});

test('reduced motion: the chosen stone is lit and the path drawn at once',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:1280,height:800});
 await toCore(page);
 await page.locator('#x-core [data-core-module=data]').click();
 const v=await page.locator('#x-core [data-core-stage]').evaluate(s=>[getComputedStyle(s).getPropertyValue('--draw'),getComputedStyle(s).getPropertyValue('--lr')].map(x=>x.trim()));
 expect(v).toEqual(['1','1']);
});

test('phone: the assistant shows the orb, two starting points and the message button',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 const a=page.locator('#asistent');
 await a.scrollIntoViewIfNeeded();
 await expect(a.getByRole('heading',{name:'Digitalni asistent'})).toBeVisible();
 await expect(a.locator('[data-goal=website]')).toHaveText(/Trebam web stranicu/);
 await expect(a.locator('[data-goal=customers]')).toHaveText(/Želim više klijenata/);
 await expect(a.locator('[data-text]')).toBeVisible();
 for(const b of await a.locator('button').all())expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
 // The six modules become a list under the scene, each an easy tap target.
 await page.locator('#x-core').scrollIntoViewIfNeeded();
 for(const p of await page.locator('#x-core .core-pin').all()){
  const box=(await p.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(390);
 }
});

test('desktop hides the phone assistant; the page keeps one h1 and one high-priority image',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await expect(page.locator('#asistent')).toBeHidden();
 await expect(page.locator('h1')).toHaveCount(1);
 await expect(page.locator('img[fetchpriority=high]')).toHaveCount(1);
});

for(const [path,sub,cta] of [['/en/','Six connected systems. Choose a module.','Explore SEO'],['/de/','Sechs verbundene Systeme. Wählen Sie ein Modul.','SEO entdecken']]){
 test(`${path}: X Core and the assistant are translated`,async({page})=>{
  await page.goto(path,{waitUntil:'domcontentloaded'});
  await expect(page.locator('#x-core .core-head p')).toHaveText(sub);
  await expect(page.locator('#x-core [data-core-detail=seo] a')).toHaveText(new RegExp(cta));
  await expect(page.locator('#asistent [data-goal=website] span')).not.toHaveText('Trebam web stranicu');
 });
}
