import {expect,test,type Page} from '@playwright/test';
// Home hero from the mockup (default build; skipped with DX_HOME=0): the marble X and its plinth stay clear of the X Signal strip and
// the goal buttons. Skipped on a default build.

// The visible parts of the X in media/x-stage/environment-1536.webp (1536 x 1024): its four arm tips, the crossing,
// and the plinth. Its bounding box would also flag the empty sky between the arms.
const X_PARTS=[[525,376,640,425],[885,376,1010,425],[505,620,650,672],[875,620,1025,672],[640,430,895,620],[414,660,1122,692]];
type Rect={left:number;top:number;right:number;bottom:number};

async function xParts(page:Page):Promise<Rect[]>{
 // The scene eases in on load; measure once the image has stopped moving.
 let last='';
 for(let i=0;i<40;i++){
  const now=await page.locator('#signal .hero-art picture img').evaluate(img=>JSON.stringify(img.getBoundingClientRect()));
  if(now===last)break;
  last=now;await page.waitForTimeout(150);
 }
 return page.locator('#signal .hero-art picture img').evaluate((img,parts)=>{
  const r=img.getBoundingClientRect(),s=Math.max(r.width/1536,r.height/1024);
  const [px,py]=getComputedStyle(img).objectPosition.split(' ').map(v=>parseFloat(v)/100);
  const ox=r.left+(r.width-1536*s)*px,oy=r.top+(r.height-1024*s)*py;
  return parts.map(([l,t,rt,b])=>({left:ox+l*s,top:oy+t*s,right:ox+rt*s,bottom:oy+b*s}));
 },X_PARTS);
}
const overlaps=(parts:Rect[],b:{x:number;y:number;width:number;height:number})=>
 parts.some(a=>a.left<b.x+b.width&&b.x<a.right&&a.top<b.y+b.height&&b.y<a.bottom);

test.beforeEach(async({page})=>{
 await page.goto('/');
 test.skip(await page.locator('#signal.hero-v2').count()===0,'the previous intro: build with DX_FLIGHT=0 to run these');
});

for(const [w,h] of [[1440,900],[1280,800],[1920,1080],[1200,760],[1024,768],[820,1180]]){
 test(`X stays clear of the strip and the goals at ${w}x${h}`,async({page})=>{
  await page.setViewportSize({width:w,height:h});
  await page.waitForTimeout(300);
  const x=await xParts(page);
  const card=(await page.locator('#signal-board').boundingBox())!;
  expect(card.width).toBeLessThan(300);
  expect(overlaps(x,card)).toBe(false);
  for(const goal of await page.locator('.xh-goal').all())expect(overlaps(x,(await goal.boundingBox())!)).toBe(false);
  // The website-check form must not cover the X either.
  expect(overlaps(x,(await page.locator('#scan').boundingBox())!)).toBe(false);
 });
}

test('the strip keeps the dial working and opens the example',async({page})=>{
 const dial=page.locator('#demo-dial');
 await expect(dial).toBeVisible();
 await dial.focus();await page.keyboard.press('ArrowUp');
 await expect(dial).not.toHaveAttribute('aria-valuenow','72');
 await page.locator('#see-priorities').click();
 await expect(page.locator('#result')).toBeVisible();
 await expect(page.locator('#signal-board')).toBeHidden();
});

test('phone: the strip sits below the X band and is short',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.reload();
 const band=(await page.locator('#signal .hero-art').boundingBox())!,card=(await page.locator('#signal-board').boundingBox())!;
 expect(card.y).toBeGreaterThanOrEqual(band.y+band.height-1);
 expect(card.height).toBeLessThan(140);
});
