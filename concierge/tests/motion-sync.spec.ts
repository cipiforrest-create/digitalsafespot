import {expect,test} from '@playwright/test';

test('the footer button pauses and resumes every home effect',async({page})=>{
 await page.goto('/?world=0',{waitUntil:'domcontentloaded'});
 const toggle=page.locator('[data-motion-toggle]');
 await toggle.scrollIntoViewIfNeeded();await toggle.click();
 await expect(page.locator('body')).toHaveClass(/motion-paused/);
 await expect(toggle).toHaveAttribute('aria-pressed','true');
 await toggle.click();
 await expect(page.locator('body')).not.toHaveClass(/motion-paused/);
 await expect(toggle).toHaveAttribute('aria-pressed','false');
});

const service='/usluge/seo-aeo-geo/';
async function belowHero(page:import('@playwright/test').Page){
 await page.locator('.offer-hero').evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().bottom+scrollY+40,behavior:'instant'}));
}

test('no digits over the service hero; digits after it',async({page})=>{
 await page.goto(service);
 const field=page.locator('#matrix-background');
 await expect(field).toHaveAttribute('data-state','quiet');
 await expect(field).toHaveCSS('opacity','0');
 await belowHero(page);
 await expect(field).toHaveAttribute('data-state','running');
});

test('quiet field does no per-frame work and builds nothing',async({page})=>{
 await page.goto(service);
 const field=page.locator('#matrix-background');
 await expect(field).toHaveAttribute('data-state','quiet');
 await page.waitForTimeout(1000);
 expect(await field.getAttribute('data-frames')).toBeNull();
});

test('no digits while the home 3D journey or the film is on screen',async({page})=>{
 await page.goto('/?world=0');
 const field=page.locator('#matrix-background');
 await expect(field).toHaveAttribute('data-state','quiet');
 await page.locator('#journey').evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().top+scrollY+innerHeight,behavior:'instant'}));
 await expect(field).toHaveAttribute('data-state','quiet');
 await page.locator('#cinematic').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
 await expect(field).toHaveAttribute('data-state','quiet');
});

test('field follows reduced motion live',async({page})=>{
 await page.goto(service);
 await belowHero(page);
 const field=page.locator('#matrix-background');
 await expect(field).toHaveAttribute('data-state','running');
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(field).toHaveAttribute('data-state','static');
 await page.emulateMedia({reducedMotion:'no-preference'});
 await expect(field).toHaveAttribute('data-state','running');
});

test('footer pause stops the field',async({page})=>{
 await page.goto(service);
 await belowHero(page);
 const field=page.locator('#matrix-background');
 await expect(field).toHaveAttribute('data-state','running');
 await page.locator('[data-motion-toggle]').click();
 await expect(field).toHaveAttribute('data-state','paused');
 const frames=await field.getAttribute('data-frames');
 await page.waitForTimeout(600);
 expect(await field.getAttribute('data-frames')).toBe(frames);
});

test('save-data fetches no film frames until the visitor asks',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true},configurable:true}));
 let frames=0;page.on('request',r=>{if(r.url().includes('/media/frames/journey/'))frames++;});
 await page.goto('/?world=0');
 await page.locator('#cinematic').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
 await page.waitForTimeout(1500);
 expect(frames).toBe(0);
 await expect(page.locator('#cinematic [data-film-loading]')).toContainText('uštede podataka');
 await page.locator('[data-film-chapter="1"]').click();
 await expect.poll(()=>frames).toBeGreaterThan(0);
});

// Windows with "Animation effects" off reports reduced motion. The owner wants the effects for every visitor
// (concierge/client/motion.ts), so the 3D story and the film play; the footer button still pauses them.
test('reduced motion: the homepage flight still mounts and the footer can pause it',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/');
 await expect(page.locator('[data-flight]')).toHaveAttribute('data-mounted','',{timeout:20000});
 const toggle=page.locator('[data-motion-toggle]');
 await toggle.scrollIntoViewIfNeeded();await toggle.click();
 await expect(page.locator('body')).toHaveClass(/motion-paused/);
});
test('reduced motion: the film still loads and plays',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 const frames:string[]=[];page.on('request',r=>{if(r.url().includes('/media/frames/journey/'))frames.push(r.url());});
 await page.goto('/usluge/cinematic-web-stranice/');
 await page.locator('[data-film-loading]').scrollIntoViewIfNeeded();
 await expect.poll(()=>frames.length,{timeout:20000}).toBeGreaterThan(1);
 await expect(page.locator('[data-film-loading]')).not.toContainText('Animacije su isključene');
 await expect(page.locator('.sequence-section canvas')).toHaveAttribute('data-frame',/\d/);
});
