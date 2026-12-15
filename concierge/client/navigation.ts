import {pageFromPath,previewPath,type PageId} from './routes';
import {trackPage} from './dom';
let navigation:AbortController|null=null;
// A <main> swap leaves <head> alone, so styles only one page uses (shop.css, x-signal.css, the homepage's inline sheets)
// must be exchanged with it: without shop.css the 3D shop fell back to its natural size and stretched phones to 1920px.
// The homepage's inlined copies of the shared sheets are scoped to the homepage (integrate.mjs), so they never stand in for
// the real files: inline styles are matched by their text, links by their address.
type Sheet=HTMLLinkElement|HTMLStyleElement;
const sheets=(head:ParentNode)=>[...head.querySelectorAll<Sheet>('link[rel="stylesheet"],style')];
const sheetKey=(n:Sheet)=>n.tagName==='STYLE'?n.textContent||'':n.getAttribute('href')||'';
// Only styles that came with the served page are ever removed; anything a script adds later (the consent banner) stays.
const served=new Set<Sheet>(sheets(document.head));
async function prepareStyles(next:Document,signal:AbortSignal){
  const wanted=sheets(next.head),keep=new Set(wanted.map(sheetKey)),present=new Set(sheets(document.head).map(sheetKey));
  // New sheets download with a media query that never matches, so the page being left is not restyled while they load.
  const added=wanted.filter(n=>!present.has(sheetKey(n))).map(n=>{const node=document.importNode(n,true);return{node,media:node.getAttribute('media')};});
  const discard=()=>added.forEach(({node})=>node.remove());
  try{
    await Promise.all(added.map(({node})=>new Promise<void>((resolve,reject)=>{
      node.media='not all';
      if(node.tagName!=='LINK'){document.head.append(node);resolve();return;}
      const timer=setTimeout(()=>reject(new Error('Stylesheet timed out')),8000);
      const done=(end:()=>void)=>()=>{clearTimeout(timer);end();};
      node.addEventListener('load',done(resolve),{once:true});
      node.addEventListener('error',done(()=>reject(new Error('Stylesheet unavailable'))),{once:true});
      signal.addEventListener('abort',done(()=>reject(new DOMException('Aborted','AbortError'))),{once:true});
      document.head.append(node);
    })));
  }catch(error){discard();throw error;}
  return{discard,apply(){
    for(const {node,media} of added){if(media===null)node.removeAttribute('media');else node.media=media;served.add(node);}
    for(const node of served)if(!keep.has(sheetKey(node))){node.remove();served.delete(node);}
  }};
}
export async function navigate(id:PageId,hash='',push=true):Promise<boolean>{
  if(document.querySelector('dialog[open]'))return false;
  const locale=document.documentElement.lang;const path=(locale==='en'||locale==='de'?`/${locale}`:'')+previewPath(id);navigation?.abort();const controller=new AbortController();navigation=controller;
  try{
    // The homepage carries inline head styles and its own 3D scripts that a <main> swap cannot bring along
    // (the X plate rendered at its natural 1536px width with no hero copy). Load it as a full page instead.
    if(id==='home'&&document.body.dataset.page!=='home'){if(push)location.assign(path+hash);else location.replace(path+hash);return true;}
    if(document.body.dataset.page!==id){
      const response=await fetch(path,{signal:controller.signal,credentials:'same-origin'});
      if(!response.ok)throw new Error('Navigation unavailable');
      if(pageFromPath(new URL(response.url).pathname)!==id){if(push)location.assign(path+hash);else location.replace(path+hash);return true;}
      const html=await response.text();if(html.length>1_000_000)throw new Error('Page too large');
      if(controller.signal.aborted)return false;
      const doc=new DOMParser().parseFromString(html,'text/html');const next=doc.querySelector('main#main');
      // Pages built outside the catalogue template (the /blog/ galaxy, guides) cannot be swapped in: open them normally.
      if(!next||doc.documentElement.dataset.experience!=='digital-x-preview'){if(push)location.assign(path+hash);else location.replace(path+hash);return true;}
      // Only registered first-party build output enters the document. Never audit or model HTML.
      next.querySelectorAll('script').forEach(n=>n.remove());
      // Crossfade the page swap where supported instead of a hard cut while the concierge keeps talking.
      // The swap runs once: if the browser is not rendering (a background tab), it falls back to a plain swap.
      let styles:Awaited<ReturnType<typeof prepareStyles>>;
      try{styles=await prepareStyles(doc,controller.signal);}
      catch{if(controller.signal.aborted)return false;if(push)location.assign(path+hash);else location.replace(path+hash);return true;}
      if(controller.signal.aborted){styles.discard();return false;}
      let swapped=false;const swap=()=>{if(swapped)return;swapped=true;styles.apply();document.querySelector('main#main')!.replaceWith(document.importNode(next,true));};
      const start=(document as Document&{startViewTransition?:(update:()=>void)=>{updateCallbackDone:Promise<void>}}).startViewTransition;
      if(start&&document.visibilityState==='visible'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)await Promise.race([start.call(document,swap).updateCallbackDone.catch(()=>undefined),new Promise(resolve=>setTimeout(resolve,400))]);
      swap();
      document.title=doc.title;
      for(const selector of ['meta[name="description"]','meta[name="robots"]','meta[name="keywords"]','meta[property="og:image"]','meta[property="og:title"]','meta[property="og:description"]','meta[property="og:url"]','link[rel="canonical"]','link[rel="alternate"][hreflang]','script[data-page-schema]']){
        document.querySelectorAll(selector).forEach(node=>node.remove());doc.querySelectorAll(selector).forEach(node=>document.head.append(document.importNode(node,true)));
      }
      document.body.dataset.page=id;document.dispatchEvent(new Event('concierge:navigated'));
    }
    if(controller.signal.aborted)return false;
    if(push)history.pushState({pageId:id},'',path+hash);
    trackPage();
    const target=hash?document.getElementById(hash.slice(1)):document.querySelector('main h1');
    if(target){target.setAttribute('tabindex','-1');(target as HTMLElement).focus({preventScroll:true});if(hash)target.scrollIntoView({behavior:'instant'});else window.scrollTo(0,0);}
    return true;
  }finally{if(navigation===controller)navigation=null;}
}
