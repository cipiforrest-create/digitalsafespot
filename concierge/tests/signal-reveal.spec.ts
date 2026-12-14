import {expect,test} from '@playwright/test';
// Prototype tests: Answer Signal needs a build made with DX_SIGNAL=1; Silver Studio is in the default build (see concierge/experience-prototypes.mjs).
// Without those flags the prototypes are not in the page, and these tests are skipped.
const url='/usluge/seo-aeo-geo/',studioUrl='/usluge/cinematic-web-stranice/';

test.describe('Answer Signal',()=>{
 test.beforeEach(async({page})=>{
  await page.goto(url);
  test.skip(await page.locator('[data-signal-ask]').count()===0,'build without DX_SIGNAL=1');
  await page.locator('[data-signal-ask][data-ready]').waitFor();
 });
 test('a question neither re-renders the page nor scrolls when its answer is in view',async({page})=>{
  const stage=await page.locator('[data-signal-ask]').elementHandle();
  await expect(page.locator('[data-signal-ask]')).toHaveAttribute('data-progress','1');
  const y=await page.evaluate(()=>scrollY);
  await page.locator('[data-signal-question="includes"]').click();
  await page.waitForTimeout(600);
  expect(await stage!.evaluate(n=>n.isConnected)).toBe(true);
  expect(await page.evaluate(()=>scrollY)).toBe(y);
  await expect(page).not.toHaveURL(/#odgovor/);
 });
 test('the price answer reveals on its own when the hero is in view',async({page})=>{
  await expect(page.locator('[data-signal-ask]')).toHaveAttribute('data-progress','1');
  await expect(page.locator('[data-signal-question="price"]')).toHaveAttribute('aria-current','true');
  await expect(page.locator('.signal-price')).toContainText('249 KM');
 });
 test('the second question swaps answers and redraws the line',async({page})=>{
  const stage=page.locator('[data-signal-ask]');
  await expect(stage).toHaveAttribute('data-progress','1');
  const y1=Number(await stage.getAttribute('data-end-y'));
  await page.locator('[data-signal-question="includes"]').click();
  await expect(page.locator('#odgovor-ukljuceno')).toBeVisible();
  await expect(page.locator('#odgovor-cijena')).toBeHidden();
  await expect(page.locator('#odgovor-ukljuceno li')).toHaveCount(3);
  await expect(stage).toHaveAttribute('data-progress','1');
  expect(Number(await stage.getAttribute('data-end-y'))).not.toBe(y1);
  await page.locator('[data-signal-question="price"]').click();
  await expect(page.locator('#odgovor-cijena')).toBeVisible();
 });
 test('one high-priority image and one h1',async({page})=>{
  await expect(page.locator('img[fetchpriority="high"]')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveCount(1);
 });
 test('price question points at the unchanged answer',async({page})=>{
  const answer=page.locator('#odgovor-cijena');const before=await answer.textContent();
  await page.locator('[data-signal-question="price"]').click();
  await expect(answer).toHaveClass(/is-signal-target/);
  await expect(answer).toBeFocused();
  await expect(page.locator('[data-signal-ask]')).toHaveAttribute('data-progress','1');
  await expect(page.locator('#matrix-background')).toHaveAttribute('data-state','quiet');
  expect(await answer.textContent()).toBe(before);
  await expect(answer).toContainText('249 KM');
 });
 test('reduce during reveal ends immediately',async({page})=>{
  await page.locator('[data-signal-question="price"]').click();
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('[data-signal-ask]')).toHaveAttribute('data-progress','1');
 });
 test('reduced motion shows the final state without animating',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('[data-signal-question="price"]').click();
  expect(await page.locator('[data-signal-ask]').getAttribute('data-progress')).toBe('1');
 });
 test('rapid clicks leave one selected target and a finished reveal',async({page})=>{
  const q=page.locator('[data-signal-question="price"]');
  for(let i=0;i<6;i++)await q.click();
  await expect(page.locator('.is-signal-target')).toHaveCount(1);
  await expect(page.locator('[data-signal-ask]')).toHaveAttribute('data-progress','1');
 });
 test('hairline follows answer after resize',async({page})=>{
  await page.locator('[data-signal-question="price"]').click();
  const stage=page.locator('[data-signal-ask]');
  await expect(stage).toHaveAttribute('data-progress','1');
  const y1=Number(await stage.getAttribute('data-end-y'));
  await page.setViewportSize({width:420,height:900});
  await expect.poll(async()=>Number(await stage.getAttribute('data-end-y'))).not.toBe(y1);
 });
 test('mobile tap scrolls and focuses answer',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(url);
  await page.locator('[data-signal-ask][data-ready]').waitFor();
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.locator('[data-signal-question="price"]').tap();
  await expect(page.locator('#odgovor-cijena')).toBeInViewport();
  await expect(page.locator('#odgovor-cijena')).toBeFocused();
 });
 test('navigation cancels the reveal',async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.locator('[data-signal-question="price"]').click();
  await page.locator('a[href="/kontakt.html"]').first().click();
  await expect(page.locator('[data-signal-ask]')).toHaveCount(0);
  await page.waitForTimeout(800);
  expect(errors).toEqual([]);
 });
 test('works as a plain anchor link without scripts',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();
  await page.goto(url);
  await page.locator('[data-signal-question="price"]').click();
  await expect(page).toHaveURL(/#odgovor-cijena$/);
  await context.close();
 });
 test('EN and DE carry translated questions',async({page})=>{
  for(const [lang,text,inc] of [['en','How much does it cost?','What is included?'],['de','Was kostet das?','Was ist enthalten?']]){
   await page.goto('/'+lang+url);
   await expect(page.locator('[data-signal-question="price"]')).toHaveText(text);
   await expect(page.locator('[data-signal-question="includes"]')).toHaveText(inc);
  }
 });
});

test.describe('Silver Studio',()=>{
 // The slider is the fallback (no WebGL, Save-Data, ?studio=0); the 3D scene is covered below.
 test.beforeEach(async({page})=>{
  await page.goto(studioUrl+'?studio=0');
  test.skip(await page.locator('[data-studio]').count()===0,'build made with DX_STUDIO=0');
  await page.locator('[data-studio][data-ready]').waitFor();
 });
 test('fallback: buttons and slider switch between before and after',async({page})=>{
  const studio=page.locator('[data-studio]'),slider=studio.locator('input[type=range]');
  await expect(studio).not.toHaveClass(/is-3d/);await expect(studio.locator('[data-studio-scroll]')).toBeHidden();
  const [before,after]=[studio.locator('[data-studio-set="100"]'),studio.locator('[data-studio-set="0"]')];
  await before.click();
  await expect(before).toHaveAttribute('aria-pressed','true');
  await expect(slider).toHaveValue('100');
  await expect(studio.locator('.studio-compare')).toHaveAttribute('style',/--comparison:\s*100%/);
  await after.click();
  await expect(after).toHaveAttribute('aria-pressed','true');
  await expect(before).toHaveAttribute('aria-pressed','false');
  await slider.fill('40');
  await expect(after).toHaveAttribute('aria-pressed','false');
 });
 test('is labelled as an illustration, keeps one h1 and describes both pages',async({page})=>{
  await expect(page.locator('[data-studio]')).toContainText('Ilustrativni primjer');
  await expect(page.locator('h1')).toHaveCount(1);
  for(const img of await page.locator('[data-studio] .studio-shot').all())expect((await img.getAttribute('alt'))!.length).toBeGreaterThan(40);
 });
 test('keyboard moves the slider',async({page})=>{
  const slider=page.locator('[data-studio] input[type=range]');
  await slider.focus();await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveValue('51');
 });
 test('EN and DE are translated',async({page})=>{
  for(const [lang,text,beat] of [['en','Same page. A clearer path to an enquiry.','tile by tile'],['de','Dieselbe Seite. Ein klarerer Weg zur Anfrage.','Kachel für Kachel']]){
   await page.goto('/'+lang+studioUrl+'?studio=0');
   await expect(page.locator('[data-studio] h2')).toHaveText(text);
   await expect(page.locator('[data-studio] [data-beat="1"]')).toContainText(beat);
  }
 });
});

test.describe('Silver Studio 3D',()=>{
 type Stats={p:number;beat:number;sweep:number};
 const stats=(page:import('@playwright/test').Page)=>page.locator('[data-studio-stage]').evaluate(n=>(n as HTMLElement&{studio?:{stats():Stats}}).studio?.stats()??null);
 const seek=(page:import('@playwright/test').Page,t:number)=>page.evaluate(t=>{const s=document.querySelector<HTMLElement>('[data-studio-scroll]')!;scrollTo(0,s.getBoundingClientRect().top+scrollY+t*(s.offsetHeight-innerHeight));},t);
 test.beforeEach(async({page})=>{
  await page.goto(studioUrl);
  test.skip(await page.locator('[data-studio]').count()===0,'build made with DX_STUDIO=0');
  await page.locator('[data-studio-scroll]').scrollIntoViewIfNeeded();
  await page.locator('[data-studio-stage][data-ready]').waitFor({timeout:20000});
 });
 test('scroll drives the transformation forward and back, captions follow',async({page})=>{
  const studio=page.locator('[data-studio]');
  await expect(studio).toHaveClass(/is-3d/);await expect(studio.locator('.studio-frame')).toBeHidden();
  await seek(page,0);await expect.poll(async()=>(await stats(page))?.beat).toBe(0);
  await expect(studio.locator('[data-beat="0"]')).toHaveAttribute('data-active','');
  await seek(page,.45);await expect.poll(async()=>(await stats(page))?.sweep).toBeGreaterThan(.3);
  await expect(studio.locator('[data-beat="1"]')).toHaveAttribute('data-active','');
  await seek(page,1);await expect.poll(async()=>(await stats(page))?.p).toBeGreaterThan(.99);
  await expect(studio.locator('[data-beat="3"]')).toHaveAttribute('data-active','');
  // Scrolling back reverses it: the old page is whole again.
  await seek(page,.05);await expect.poll(async()=>(await stats(page))?.sweep).toBe(0);
  await expect(studio.locator('[data-beat="0"]')).toHaveAttribute('data-active','');
 });
 test('the skip link jumps past the pinned scene to the notes',async({page})=>{
  await page.locator('.studio-skip').click();
  await expect(page.locator('#studio-notes')).toBeInViewport();
 });
});
