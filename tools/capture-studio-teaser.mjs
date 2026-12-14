// Homepage teaser frame for Silver Studio: the real 3D scene mid-transformation, captions hidden, saved as WebP.
// Run against the dev server (node concierge/dev.mjs):  node tools/capture-studio-teaser.mjs ai-concierge-preview/media/studio-v1 .44
import {chromium} from '@playwright/test';
import {writeFileSync} from 'node:fs';
const [,,outDir,pArg]=process.argv;const P=Number(pArg||.44);
const b=await chromium.launch({channel:'chrome',args:['--use-angle=d3d11','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1600,height:900},deviceScaleFactor:1});
await p.goto('http://localhost:4317/usluge/cinematic-web-stranice/');
await p.addStyleTag({content:'header,.navigation,.dx-navigation,#mobile-menu,.studio-beats,.studio-progress,.concierge-launcher,[data-concierge-launcher]{visibility:hidden!important}'});
await p.evaluate(()=>document.querySelector('[data-studio-scroll]').scrollIntoView());
await p.waitForSelector('[data-studio-stage][data-ready]',{timeout:30000});
await p.evaluate(t=>{const s=document.querySelector('[data-studio-scroll]');scrollTo(0,s.getBoundingClientRect().top+scrollY+t*(s.offsetHeight-innerHeight));},P);
await p.waitForTimeout(2500);
const png=await p.locator('[data-studio-stage]').screenshot();

// Crop to 16:9 around the page and encode WebP in the browser.
const out=await p.evaluate(async src=>{const img=new Image();img.src=src;await img.decode();
 const res={};for(const w of [1280,760]){const h=Math.round(w*9/16),c=document.createElement('canvas');c.width=w;c.height=h;
  const sw=img.width*.86,sh=sw*9/16,sx=(img.width-sw)/2,sy=Math.max(0,(img.height-sh)/2+img.height*.02);
  const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,sx,sy,sw,sh,0,0,w,h);res[w]=c.toDataURL('image/webp',.8).split(',')[1];}
 return res;},'data:image/png;base64,'+png.toString('base64'));
for(const [w,d] of Object.entries(out))writeFileSync(`${outDir}/studio-teaser-${w}.webp`,Buffer.from(d,'base64'));
await b.close();console.log('ok');
