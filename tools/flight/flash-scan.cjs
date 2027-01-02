// Records every frame the browser presents while the flight loads, travels, resizes, turns, pauses and loses its WebGL
// context, and looks for flashes: a frame that differs strongly from both neighbours while the neighbours agree, or a
// frame that is almost entirely black or white.
//   node tools/flight/flash-scan.cjs http://localhost:PORT [width height] [path]
const {chromium}=require('playwright'),{writeFileSync,mkdirSync}=require('node:fs'),{execFileSync}=require('node:child_process'),{join}=require('node:path');
const [,,origin='http://localhost:4317',W='800',H='450',path='/?flight=force',keep='']=process.argv,w=+W,h=+H;
const analyse=`
import sys,json,io,base64
from PIL import Image
import numpy as np
frames=json.load(open(sys.argv[1]));out=sys.argv[2];a=[]
for f in frames:
    im=Image.open(io.BytesIO(base64.b64decode(f['d']))).convert('L');a.append(np.asarray(im.resize((48,30),Image.BILINEAR)).astype(float))
bad=[]
for i,x in enumerate(a):
    black=(x<7).mean();white=(x>235).mean()
    if black>.93 or white>.5:bad.append((i,frames[i]['s'],'blank',round(black,2),round(white,2)))
    if 0<i<len(a)-1:
        p=abs(x-a[i-1]).mean();n=abs(x-a[i+1]).mean();o=abs(a[i+1]-a[i-1]).mean()
        if min(p,n)>7 and o<.45*min(p,n):bad.append((i,frames[i]['s'],'flash',round(p,1),round(n,1),round(o,1)))
steps={}
for i in range(1,len(a)):
    s=frames[i]['s'];d=abs(a[i]-a[i-1]).mean();k=steps.setdefault(s,[0,0.0]);k[0]+=1;k[1]=max(k[1],d)
print(json.dumps({'frames':len(a),'problems':bad,'largest step per phase':{k:[v[0],round(v[1],1)] for k,v in steps.items()}}))
if out!='-':
    for i,*_ in bad:
        for j in (i-1,i,i+1):
            if 0<=j<len(frames):open(f'{out}/{i}-{j}.jpg','wb').write(base64.b64decode(frames[j]['d']))
`;
(async()=>{
  const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const page=await browser.newPage({viewport:{width:w,height:h},hasTouch:w<h}),errors=[];
  await page.addInitScript(()=>localStorage.setItem('dx-consent','denied'));
  page.on('pageerror',e=>errors.push(e.message));
  const cdp=await page.context().newCDPSession(page),frames=[];let phase='load';
  cdp.on('Page.screencastFrame',f=>{frames.push({d:f.data,s:phase});cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{});});
  await page.goto(origin+path,{waitUntil:'domcontentloaded'});
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:70,maxWidth:640,maxHeight:640,everyNthFrame:1});
  const live='[data-flight-stage][data-live]',wait=ms=>page.waitForTimeout(ms);
  await page.waitForSelector(live,{timeout:90000,state:'attached'});await wait(1500);
  const wheel=async(n,dy)=>{for(let i=0;i<n;i++){await page.mouse.wheel(0,dy);await wait(90);}};
  await page.mouse.move(w/2,h/2);
  const total=Math.ceil(8.2*h/(h*.16));
  phase='forward';await wheel(total,h*.16);await wait(900);
  phase='back';await wheel(total,-h*.16);await wait(900);
  phase='rail';for(const i of [3,1,4,0])  {await page.evaluate(i=>document.querySelector('[data-flight-go="'+i+'"]').click(),i);await wait(3600);}
  phase='resize';for(const k of [.92,.8,.7,.85,1]){await page.setViewportSize({width:Math.round(w*k),height:h});await wait(700);}
  phase='turn';await page.setViewportSize({width:h,height:w});await wait(2500);await page.setViewportSize({width:w,height:h});await wait(2500);
  phase='pause';for(let i=0;i<2;i++){await page.evaluate(()=>document.querySelector('[data-flight-motion]').click());await wait(700);}
  phase='menu';const menu=page.locator('.menu-toggle');if(await menu.isVisible()){await menu.click();await wait(900);await menu.click();await wait(900);}
  phase='panel';await page.evaluate(()=>document.querySelector('[data-flight-panel]').click());await wait(1200);await page.keyboard.press('Escape');await wait(900);
  phase='context';await page.evaluate(()=>{const c=document.querySelector('[data-flight-canvas]');window.__x=c.getContext('webgl2').getExtension('WEBGL_lose_context');window.__x.loseContext();});await wait(1200);
  await page.evaluate(()=>window.__x.restoreContext());await page.waitForSelector(live,{timeout:60000,state:'attached'});await wait(1500);
  phase='exit';await wheel(total+6,h*.2);await wait(600);
  await cdp.send('Page.stopScreencast');await browser.close();
  const dir=keep||'-';if(keep)mkdirSync(keep,{recursive:true});
  const file=join(require('node:os').tmpdir(),`flight-frames-${w}x${h}.json`);writeFileSync(file,JSON.stringify(frames));
  console.log(`${w}x${h}`,execFileSync('python3',['-c',analyse,file,dir],{maxBuffer:1e8}).toString().trim(),errors.length?errors:'no page errors');
})();
