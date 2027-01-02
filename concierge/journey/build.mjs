// Builds /cinematic-journey/: one script and three static pages. Run alone with `npm run build:journey`.
import {build} from 'esbuild';import {createHash} from 'node:crypto';import {mkdirSync,readFileSync,readdirSync,writeFileSync,cpSync,rmSync} from 'node:fs';import {pathToFileURL} from 'node:url';import {resolve} from 'node:path';
const out='cinematic-journey';mkdirSync(out+'/fonts',{recursive:true});
await build({entryPoints:['concierge/journey/main.ts'],outfile:`${out}/app.js`,bundle:true,format:'esm',target:['es2022'],minify:true,legalComments:'none'});
await build({entryPoints:['concierge/journey/start.js'],outfile:`${out}/start.js`,bundle:true,format:'iife',target:['es2022'],minify:true});
await build({entryPoints:['concierge/journey/page.ts'],outfile:'.concierge/journey-page.mjs',bundle:true,format:'esm',platform:'node'});
cpSync('concierge/journey/journey.css',`${out}/journey.css`);cpSync('fonts/archivo-latin-standard-normal.woff2',`${out}/fonts/archivo.woff2`);cpSync('fonts/archivo-latin-ext-standard-normal.woff2',`${out}/fonts/archivo-ext.woff2`);cpSync('favicon.svg',`${out}/favicon.svg`);cpSync('assets/brand/digital-x-header.webp',`${out}/logo.webp`);
const hash=createHash('sha256').update(readFileSync(`${out}/app.js`)).update(readFileSync(`${out}/journey.css`)).update(readFileSync(`${out}/start.js`)).update(readFileSync(`${out}/logo.webp`));for(const f of readdirSync(`${out}/media`,{recursive:true}).map(String).filter(f=>/\.\w+$/.test(f)).sort())hash.update(f).update(readFileSync(`${out}/media/${f}`));
const version=hash.digest('hex').slice(0,8);
const {renderPage}=await import(pathToFileURL(resolve('.concierge/journey-page.mjs')).href);
for(const lang of ['bs','en','de']){const dir=lang==='bs'?out:`${out}/${lang}`;mkdirSync(dir,{recursive:true});writeFileSync(`${dir}/index.html`,renderPage(lang,version));}
rmSync('.concierge/journey-page.mjs');console.log(`Journey built (${version}).`);
