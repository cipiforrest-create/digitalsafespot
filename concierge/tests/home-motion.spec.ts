import {expect,test,type Page} from '@playwright/test';

async function chapter(page:Page,id:string,fraction=.36){
 await page.locator('#'+id).evaluate((act,f)=>{
  const rect=act.getBoundingClientRect();
  window.scrollTo({top:scrollY+rect.top+rect.height*f,behavior:'instant'});
 },fraction);
 await expect(page.locator('.chap-nav [aria-current=true]')).toHaveAttribute('href','#'+id);
}

test.beforeEach(async({page})=>{
 await page.addInitScript(()=>{
  Element.prototype.setPointerCapture=()=>{};
  Element.prototype.requestPointerLock=()=>Promise.reject();
 });
});

test('homepage chapters work without WebGL, pause and respect motion changes',async({page})=>{
 test.setTimeout(90000);
 await page.goto('/?world=0',{waitUntil:'domcontentloaded'});
 const world=page.locator('#world'),links=world.locator('.spatial-links:not([hidden]) a');
 await chapter(page,'smjer');
 await expect(world).toHaveAttribute('data-renderer','sequence');
 await expect(links).toHaveCount(4);
 await chapter(page,'sistemi');
 await expect(links).toHaveCount(6);
 await page.locator('#motion').click();
 await expect(world).toHaveAttribute('data-renderer','static');
 await page.locator('#motion').click();
 await expect(world).toHaveAttribute('data-renderer','sequence');
 await page.emulateMedia({reducedMotion:'reduce'});
 await chapter(page,'cilj',0);
 await expect(world).toHaveAttribute('data-renderer','static');
 await expect(links).toHaveCount(4);
});

test('the homepage deck follows chapters and releases the stage to the film',async({page})=>{
 test.setTimeout(90000);
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/?world=1',{waitUntil:'domcontentloaded'});
 await chapter(page,'cilj');
 const world=page.locator('#world');
 await expect(world).toHaveAttribute('data-renderer','webgl',{timeout:30000});
 await chapter(page,'smjer');
 await expect(world.locator('.spatial-links:not([hidden]) a')).toHaveCount(4);
 const box=await world.boundingBox();
 if(!box)throw Error('Missing world');
 await page.mouse.move(box.x+box.width*.4,box.y+box.height*.5);
 await page.mouse.down();
 await page.mouse.move(box.x+box.width*.6,box.y+box.height*.5,{steps:5});
 await page.mouse.up();
 await chapter(page,'sistemi');
 await expect(world.locator('.on-panel a')).toHaveCount(6);
 await page.locator('#cinematic').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
 await page.locator('[data-film-chapter="4"]').click();
 const film=page.locator('#cinematic canvas');
 await expect.poll(async()=>Number(await film.getAttribute('data-frame')),{timeout:20000}).toBeGreaterThan(280);
 await page.locator('[data-film-chapter="1"]').click();
 await expect.poll(async()=>Number(await film.getAttribute('data-frame'))).toBeLessThan(80);
 expect(Number(await film.getAttribute('data-decoded'))).toBeLessThanOrEqual(20);
 expect(errors).toEqual([]);
});

test('journey tabs: orb, X Core and the customer path point to their pages',async({page})=>{
 await page.goto('/?world=0',{waitUntil:'domcontentloaded'});
 const navs=page.locator('#world .spatial-links');
 const read=(i:number)=>navs.nth(i).locator('a').evaluateAll(as=>as.map(a=>[a.querySelector('strong')!.textContent,a.getAttribute('href')]));
 expect(await read(0)).toEqual([['Digitalni asistent','/ai-concierge-preview/'],['Baza znanja','/usluge/ai-second-brain/'],
  ['Cinematic web stranice','/usluge/cinematic-web-stranice/'],['Naši radovi','/projekti/']]);
 expect(await read(1)).toEqual([['Društvene mreže','/usluge/drustvene-mreze/'],['Google profil firme','/usluge/google-business-profile/'],
  ['Web shop','/usluge/izrada-web-shopa/'],['Foto i video sadržaj','/usluge/produkcija-sadrzaja/']]);
 // Panels sit L-top, L-mid, L-bottom, R-bottom, R-mid, R-top, so the left column reads 01–03 and the right 04–06 top to bottom.
 expect((await read(2)).map(r=>r[0])).toEqual(['01 Pronađe vas','02 Razumije ponudu','03 Dobije odgovor','06 Vi vidite rezultat','05 Zakaže termin','04 Pošalje upit']);
 await expect(page.locator('#sistemi .modules a')).toHaveText(['01 Pronađe vas','02 Razumije ponudu','03 Dobije odgovor','04 Pošalje upit','05 Zakaže termin','06 Vi vidite rezultat']);
 // The default direction (web) marks steps 02 and 04; switching to growth marks 01 and 06.
 await expect(page.locator('#sistemi .modules a.selected')).toHaveText(['02 Razumije ponudu','04 Pošalje upit']);
 await page.locator('#change-path').selectOption('growth');
 await expect(page.locator('#sistemi .modules a.selected')).toHaveText(['01 Pronađe vas','06 Vi vidite rezultat']);
});
