import {test,expect} from '@playwright/test';
const route='/';
const sse=(event:string,data:unknown)=>`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
// Since 24c9b4fe the first screen is the #dx-home hero (#signal[data-x-stage]): the old full-bleed X stage with the
// orb on the X crossing (.xs-camera, .xh-actions) was replaced by a heading, the X Signal scan, the actions, the
// assistant's talk/text controls and the four goals, in that order.
test.beforeEach(async({request})=>{const html=await (await request.get('/')).text();test.skip(html.includes('data-flight'),'the previous intro: build with DX_FLIGHT=0 to run these');});
test('the X hero is the first screen, above the 3D story, with one h1 and the assistant under the scan',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const [w,h] of [[1440,900],[1920,1080],[820,1180],[390,844]]){
  await page.setViewportSize({width:w,height:h});await page.goto(route);
  const hero=page.locator('[data-x-stage]');await expect(hero).toBeVisible();
  expect(await page.evaluate(()=>{const x=document.querySelector('[data-x-stage]')!,story=document.querySelector('[data-cinema-story]')!;return x.getBoundingClientRect().top<=0&&Boolean(x.compareDocumentPosition(story)&Node.DOCUMENT_POSITION_FOLLOWING);})).toBe(true);
  // Screen 1 carries the page's single h1 above the fold.
  await expect(page.locator('h1')).toHaveCount(1);await expect(hero.locator('h1')).toHaveText('Digitalna agencija Sarajevo: Otkrijte šta popraviti. Rastite sigurnije.');
  expect((await hero.locator('h1').boundingBox())!.y).toBeLessThan(h);
  // Heading, scan, actions, the assistant orb, then the goals; nothing scrolls sideways.
  const boxes=await Promise.all(['h1','#scan','.hero-actions','.xh-orb','.xh-goals'].map(s=>hero.locator(s).boundingBox()));
  for(let i=1;i<boxes.length;i++)expect(boxes[i]!.y).toBeGreaterThanOrEqual(boxes[i-1]!.y+boxes[i-1]!.height);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
 }
});
test('hero goals, text and audit reach the concierge; the hero follows its state',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/api/concierge/session',route=>route.fulfill({json:{expiresAt:Date.now()+600000,leadConfigured:false}}));
 let asked='';
 await page.route('**/api/concierge/chat',async route=>{const body=route.request().postDataJSON();asked=body.context?.messages?.at(-1)?.content||'';await new Promise(r=>setTimeout(r,400));await route.fulfill({contentType:'text/event-stream',body:sse('delta',{text:'Evo prvog koraka.'})+sse('done',{})});});
 await page.goto(route);const hero=page.locator('[data-x-stage]');
 // The hero's state display is wired when the page effects mount (after the hero paints).
 await expect(page.locator('[data-cinema-story]')).toHaveAttribute('data-mounted','',{timeout:20000});
 await hero.locator('[data-goal=website]').click();
 await expect(hero).toHaveAttribute('data-state','thinking');await expect(hero.locator('[data-x-status]')).toHaveText('Razmišljam…');
 await expect(hero.locator('[data-goal=website]')).toHaveAttribute('aria-pressed','true');
 await expect(hero).toHaveAttribute('data-state','idle');await expect(hero.locator('[data-x-status]')).toHaveText('Spreman za razgovor');
 expect(asked).toContain('Web stranici treba novi izgled');
 await expect(page.locator('#transcript')).toContainText('Evo prvog koraka.');
 await hero.locator('[data-text]').click();await expect(page.locator('#conversation')).toBeVisible();await expect(page.locator('#chat-input')).toBeFocused();await page.locator('#close-conversation').click();
 // The hero's audit is now the X Signal scan (#scan), not a concierge button; the concierge audit dialog opens
 // from the story's visible audit button.
 await page.locator('#cinematic [data-audit]').click();await expect(page.locator('#audit-dialog')).toBeVisible();
 expect(errors).toEqual([]);
});
test('the homepage URL serves the indexable 3D homepage, and Back from a page returns to it',async({page})=>{
 await page.goto('/');await expect(page.locator('[data-x-stage]')).toBeVisible();
 await expect(page.locator('meta[name=robots]')).toHaveAttribute('content',/^index,follow/);
 await expect(page).toHaveTitle('Digitalna agencija Sarajevo | Web, SEO i AI — Digital X');
 await page.locator('.desktop-nav').getByRole('link',{name:'Usluge',exact:true}).click();await expect(page).toHaveURL(/\/usluge\/$/);
 await page.goBack();await expect.poll(()=>new URL(page.url()).pathname).toBe('/');await expect(page.locator('[data-x-stage]')).toBeVisible();
});
