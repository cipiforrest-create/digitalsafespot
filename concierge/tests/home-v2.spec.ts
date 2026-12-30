import {expect,test,type Page} from '@playwright/test';
// X Core and the phone assistant from the mockups (default build). Skipped when built with DX_HOME=0.

test.beforeEach(async({page})=>{
 await page.goto('/',{waitUntil:'domcontentloaded'});
 test.skip(await page.locator('#x-core-map [data-core-stage]').count()===0,'the previous intro: build with DX_FLIGHT=0 to run these');
});

async function toCore(page:Page){
 await page.locator('#x-core-map').scrollIntoViewIfNeeded();
 await expect(page.locator('#x-core-map [data-core-stage]')).toHaveAttribute('data-shown',/.+/);
}

for(const [w,h] of [[1440,900],[1180,760]])test(`desktop ${w}: four labelled stones, AI chosen, labels clear of each other and the title`,async({page})=>{
 await page.setViewportSize({width:w,height:h});
 await toCore(page);
 const pins=page.locator('#x-core-map .core-pin');
 await expect(pins).toHaveCount(4);
 await expect(pins).toHaveText(['AI i automatizacija','Digitalni marketing i oglašavanje','Web stranice i dizajn','SEO, GEO i AEO optimizacija i vidljivost']);
 await expect(page.locator('#x-core-map .core-pin[aria-pressed=true]')).toHaveText('AI i automatizacija');
 await expect(page.locator('#x-core-map [data-core-detail]:visible a')).toHaveText(/Istražite AI i automatizaciju/);
 const boxes=await Promise.all((await page.locator('#x-core-map .core-pin span').all()).map(s=>s.boundingBox()));
 const title=(await page.locator('#x-core-map .core-head').boundingBox())!;
 const hit=(a:{x:number;y:number;width:number;height:number},b:typeof a)=>a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height;
 for(let i=0;i<boxes.length;i++){
  expect(hit(boxes[i]!,title)).toBe(false);
  for(let j=i+1;j<boxes.length;j++)expect(hit(boxes[i]!,boxes[j]!)).toBe(false);
 }
});

test('choosing a stone moves the light path, the note and the link',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await toCore(page);
 await page.locator('#x-core-map [data-core-module=ads]').click();
 await expect(page.locator('#x-core-map [data-core-module=ads]')).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('#x-core-map [data-core-module=ai]')).toHaveAttribute('aria-pressed','false');
 const link=page.locator('#x-core-map [data-core-detail]:visible a');
 await expect(link).toHaveText(/Istražite digitalni marketing/);
 await expect(link).toHaveAttribute('href','/usluge/digitalne-kampanje/');
 // The other two destinations.
 for(const [id,href] of [['web','/usluge/x-convert/'],['seo','/usluge/seo-aeo-geo/']])
  await expect(page.locator(`#x-core-map [data-core-detail=${id}] a`)).toHaveAttribute('href',href);
 await page.locator('#x-core-map [data-core-module=ads]').click();
 await expect(page.locator('#x-core-map [data-core-detail]:visible')).toHaveCount(1);
 // The path ends at the chosen stone's pin (image coordinates).
 const {d,pin,size}=await page.locator('#x-core-map').evaluate(s=>({d:s.querySelector('path')!.getAttribute('d')!,
  pin:s.querySelector<HTMLElement>('[data-core-module=ads]')!.dataset.pin!.split(',').map(Number),size:s.dataset.size!.split(',').map(Number)}));
 const n=d.match(/-?\d+(\.\d+)?/g)!.map(Number);
 expect(Math.abs(n[4]-pin[0]*size[0])).toBeLessThan(1);
 expect(Math.abs(n[5]-pin[1]*size[1])).toBeLessThan(1);
 await expect(page.locator('#x-core-map [data-core-stage]')).toHaveAttribute('data-shown','ads');
 // The pulse follows the same path.
 expect(await page.locator('#x-core-map .core-flow').getAttribute('d')).toBe(d);
});

test('reduced motion: the chosen stone is lit and the path drawn at once',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:1280,height:800});
 await toCore(page);
 await page.locator('#x-core-map [data-core-module=seo]').click();
 const v=await page.locator('#x-core-map [data-core-stage]').evaluate(s=>[getComputedStyle(s).getPropertyValue('--draw'),getComputedStyle(s).getPropertyValue('--lr')].map(x=>x.trim()));
 expect(v).toEqual(['1','1']);
 // No falling digits and no running idle effects.
 await expect(page.locator('#x-core-map .core-digits')).toBeHidden();
 expect(await page.locator('#x-core-map .core-veins').evaluate(e=>getComputedStyle(e).animationName)).toBe('none');
});

test('idle effects: digits fall behind the X while the scene is on screen, and stop when paused',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await toCore(page);
 const stage=page.locator('#x-core-map [data-core-stage]');
 await expect(stage).toHaveClass(/in-view/);
 // The canvas is drawn on: some of it is no longer transparent.
 const painted=()=>page.locator('#x-core-map .core-digits').evaluate((c:HTMLCanvasElement)=>{
  const d=c.getContext('2d')!.getImageData(0,0,c.width,Math.round(c.height*.6)).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n;});
 await expect.poll(painted).toBeGreaterThan(200);
 expect(await page.locator('#x-core-map .core-veins i').evaluate(e=>getComputedStyle(e).animationName)).toBe('core-vein-run');
 await page.evaluate(()=>{document.body.classList.add('motion-paused');document.dispatchEvent(new Event('concierge:motion'));});
 await expect(stage).toHaveClass(/still/);
 await expect(page.locator('#x-core-map .core-digits')).toBeHidden();
});

test('phone: X Core shows four cards with their note, each opens its page with one tap',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await expect(page.locator('#asistent')).toHaveCount(0);
 await page.locator('#x-core-map').scrollIntoViewIfNeeded();
 await expect(page.locator('#x-core-map .core-pins')).toBeHidden();
 const cards=page.locator('#x-core-map .core-detail');
 await expect(cards).toHaveCount(4);
 for(const card of await cards.all()){
  await expect(card.locator('h3')).toBeVisible();await expect(card.locator('p')).toBeVisible();
  const box=(await card.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(390);
 }
 const link=cards.nth(1).locator('a');
 // The link covers the whole card, so a tap on the note text opens the page too.
 const [area,card]=[(await link.boundingBox())!,(await cards.nth(1).boundingBox())!];
 expect(area.width).toBeGreaterThanOrEqual(card.width-3);expect(area.height).toBeGreaterThanOrEqual(card.height-3);
 await link.click({position:{x:40,y:area.height/2}});
 await expect(page).toHaveURL(/\/usluge\/digitalne-kampanje\/$/);
});

test('desktop: the page keeps one h1 and one high-priority image',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await expect(page.locator('#x-core-map .core-detail h3').first()).toBeHidden();
 await expect(page.locator('h1')).toHaveCount(1);
 await expect(page.locator('img[fetchpriority=high]')).toHaveCount(1);
});

for(const [path,sub,cta] of [['/en/','Four pillars of digital growth. Choose one.','Explore SEO'],['/de/','Vier Säulen für digitales Wachstum. Wählen Sie eine.','SEO entdecken']]){
 test(`${path}: X Core is translated`,async({page})=>{
  await page.goto(path,{waitUntil:'domcontentloaded'});
  await expect(page.locator('#x-core-map .core-head p')).toHaveText(sub);
  await expect(page.locator('#x-core-map [data-core-detail=seo] a')).toHaveText(new RegExp(cta));
 });
}
