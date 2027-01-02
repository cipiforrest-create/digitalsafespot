import {test,expect} from '@playwright/test';
// The old X-hero storm (.xs-storm lightning) was removed on purpose when the #dx-home hero replaced the
// X stage as the first screen (24c9b4fe); the story, the system links and the feature stages remain.
test('the story mounts without scrolling and every feature stage shows its three images',async({page})=>{
 await page.goto('/');const story=page.locator('[data-flight]');
 await expect(story).toHaveAttribute('data-mounted','',{timeout:20000});
 expect(await page.evaluate(()=>scrollY)).toBe(0);
 await expect(page.locator('#main > .source-link a[href*="eynna-hair.ba"]')).toHaveCount(0);
 await expect(page.locator('[data-station="4"] .flight-pin')).toHaveCount(6);
 for(const stage of await page.locator('[data-visual]').all()){
  const sources=await stage.locator('[data-feature-image]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('src')));expect(new Set(sources).size).toBe(3);
  for(let i=0;i<3;i++){await stage.locator(`[data-feature-index="${i}"]`).click();const img=stage.locator(`[data-feature-image="${i}"]`);await expect(img).toBeVisible();await expect.poll(()=>img.evaluate(n=>(n as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);}
 }
 await page.locator('#jedan-sistem').scrollIntoViewIfNeeded();await page.screenshot({path:'concierge/.reports/final-system.png'});
});
// The EN/DE homepages now use the #dx-home hero (#signal) instead of the old #hero/#analiza blocks, and the
// free audit lives at the localized X Signal page that the header links to.
test('translated homepages describe the actual free audit and link to it',async({page,request})=>{
 for(const lang of ['en','de']){await page.goto('/'+lang+'/');await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('#signal h1')).toContainText(lang==='en'?'See what to fix':'Erkennen, was bremst');const audit=`/${lang}/usluge/x-signal/`;await expect(page.locator('.desktop-nav').locator(`a[href="${audit}"]`)).toHaveText(lang==='en'?/Free audit/:/Kostenlose Analyse/);expect((await request.get(audit)).status()).toBe(200);await expect(page.locator('#signal')).not.toContainText(/60 seconds|60 Sekunden|Digital X PDF/);}
});
