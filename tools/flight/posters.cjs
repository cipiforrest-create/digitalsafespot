// Renders the still pictures of the Obsidian flight from the live scene, so the first picture and the first live frame
// match. Run after any change to concierge/client/flight/:
//   npm run build && <serve public/ on a local port> && node tools/flight/posters.cjs http://localhost:PORT && npm run build
// Needs Playwright's Chromium and Python with Pillow. Reduced motion holds the scene at POSTER_TIME (client/flight.ts).
const {chromium}=require('playwright'),{execFileSync}=require('node:child_process'),{mkdtempSync}=require('node:fs'),{tmpdir}=require('node:os'),{join}=require('node:path');
const out=join(__dirname,'../../ai-concierge-preview/media/flight-v1'),origin=process.argv[2]||'http://localhost:4317';
const only=process.argv[3];
(async()=>{
  const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),dir=mkdtempSync(join(tmpdir(),'flight-'));
  await Promise.all([['wide',1920,1080,1],['tall',430,932,2]].filter(v=>!only||v[0]===only).map(async([kind,width,height,deviceScaleFactor])=>{
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor,reducedMotion:'reduce'});
    await page.goto(origin+'/?flight=force',{waitUntil:'load'});
    await page.waitForSelector('[data-flight-stage][data-live]',{timeout:120000});
    // Hidden, not removed: the first sculpture is framed below the copy.
    await page.addStyleTag({content:'body>*:not(main),.dx-navigation,.flight-chapter,.flight-veil,.flight-bar,.dx-consent-bar,.chat-launcher{visibility:hidden!important}.flight-canvas{opacity:1!important;transition:none!important}'});
    for(let i=0;i<5;i++){
      await page.evaluate(i=>{const t=document.querySelector('[data-flight-track]'),s=document.querySelector('[data-flight-stage]');scrollTo({top:i/4*(t.offsetHeight-s.offsetHeight),behavior:'instant'});},i);
      await page.waitForTimeout(4000);
      const png=join(dir,`${i}-${kind}.png`);await page.screenshot({path:png,timeout:120000});
      execFileSync('python3',['-c','import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert("RGB")\nim.save(sys.argv[2]+".avif",quality=58,speed=3)\nif sys.argv[3]=="0":im.save(sys.argv[2]+".webp",quality=74,method=6)',png,join(out,`poster-${i}-${kind}`),String(i)]);
    }
    await page.close();
  }));
  await browser.close();
})();
