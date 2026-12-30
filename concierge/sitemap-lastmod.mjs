// Last step of the build: give every sitemap URL a <lastmod> that moves only when the published page changes.
// concierge/.reports/sitemap-lastmod.json keeps {url: {hash, date}}; a URL keeps its date while the hash of its
// published HTML stays the same. New URLs start from the git date of their published file (falling back to today),
// so the first run carries real dates and rebuilding an unchanged site never touches them.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {stripAssetVersions} from './version-assets.mjs';
import {stripChatButton} from './chat-button.mjs';
import {stripDigitRain} from './digit-rain.mjs';
import {sourcePathForService,isServicePath} from '../lib/service-seo.mjs';

const ORIGIN='https://digital-x-marketing.com';
const STORE='concierge/.reports/sitemap-lastmod.json';
const today=new Date().toISOString().slice(0,10);
const store=existsSync(STORE)?JSON.parse(readFileSync(STORE,'utf8')):{};

function publishedFile(pathname){
 const direct='public'+pathname+(pathname.endsWith('/')?'index.html':'');
 if(existsSync(direct))return direct;
 // Service pages are served by the middleware from another published file.
 if(isServicePath(pathname)){const source=sourcePathForService(pathname);if(source){const f='public/'+String(source).replace(/^\//,'');if(existsSync(f))return f;}}
 return null;
}
function gitDate(file){
 try{
  // Changed by this build and not committed yet: the page changes today.
  try{execFileSync('git',['diff','--quiet','HEAD','--',file],{stdio:'ignore'});}catch(e){if(e.status===1)return today;throw e;}
  return execFileSync('git',['log','-1','--format=%cs','--',file],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()||null;
 }catch{return null;}
}

function stripInjectedTracking(html){
 return stripDigitRain(stripChatButton(stripAssetVersions(html)))
  // Which script chunks are preloaded, and their names, change with the site's scripts, not with the page.
  .replace(/<link rel="modulepreload" href="\/ai-concierge-preview\/assets\/[^"]+">\s*/g,'')
  .replace(/(\/ai-concierge-preview\/assets\/[a-z-]+)-[A-Z0-9]{8}\.js/g,'$1.js')
  .replace(/<!-- dx-tracking-head --><script>[\s\S]*?<\/script><script src="\/js\/dx-tracking\.js" defer><\/script>/g,'')
  .replace(/<noscript><iframe src="https:\/\/www\.googletagmanager\.com\/ns\.html\?id=[^"]+"[^>]*><\/iframe><\/noscript>/g,'')
  // The cookie settings dialog is the same on every page.
  .replace(/<dialog\b[^>]*id="consent-dialog"[^>]*>[\s\S]*?<\/dialog>/g,'')
  // The site-wide 3D Studio tab is navigation, not a change to the page itself.
  .replace(/\s*<a\b[^>]*href="\/3d-proizvodi\/"[^>]*>3D Studio(?:\s*<span aria-hidden="true">↗<\/span>)?\s*<\/a>/g,'');
}

const xml=readFileSync('public/sitemap.xml','utf8');
const next={};let dated=0;
const out=xml.replace(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]*)<\/lastmod>)?<\/url>/g,(block,loc,given)=>{
 const file=publishedFile(new URL(loc,ORIGIN).pathname);
 if(!file)return given?block:`<url><loc>${loc}</loc></url>`;
 const raw=readFileSync(file);
 const legacyHash=createHash('sha1').update(raw).digest('hex').slice(0,16);
 const normalized=stripInjectedTracking(raw.toString('utf8').replace(/\r\n/g,'\n'));
 const hash=createHash('sha1').update(normalized).digest('hex').slice(0,16);
 const known=store[loc];
 const unchanged=known&&(known.hash===hash||known.hash===legacyHash);
 const date=unchanged?known.date:(known?today:(gitDate(file)||given||today));
 next[loc]={hash,date};dated++;
 return `<url><loc>${loc}</loc><lastmod>${date}</lastmod></url>`;
});
writeFileSync('public/sitemap.xml',out);
writeFileSync(STORE,JSON.stringify(Object.fromEntries(Object.entries(next).sort()),null,1)+'\n');
console.log(`Sitemap: ${dated} URLs carry a lastmod.`);
