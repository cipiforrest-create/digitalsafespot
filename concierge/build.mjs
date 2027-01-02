import { build, stop, transformSync } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, cpSync, copyFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import {resolve,dirname} from 'node:path';
// For visual iteration after a full build, reuse the real bundle settings without
// republishing thousands of unrelated media files. HTML still requires a full build.
async function bundleClient(outdir) {
  await build({ entryPoints: ['concierge/client/main.ts', 'concierge/client/deck.ts', 'concierge/client/chat.ts'], outdir, bundle: true, splitting: true, format: 'esm', target: ['es2022'], minify: true, sourcemap: false, entryNames: '[name]', chunkNames: '[name]-[hash]' });
}
if (process.argv.includes('--preview-shop-assets')) {
  if (!existsSync('public/shop/index.html') || !existsSync('public/ai-concierge-preview/assets/main.js')) {
    throw new Error('Run npm run build before refreshing the shop preview.');
  }
  const source='ai-concierge-preview', target='public/'+source;
  await bundleClient(source+'/assets');
  await stop();
  // Leave older chunks accessible to already-open tabs until the next clean build.
  cpSync(source+'/assets',target+'/assets',{recursive:true});
  cpSync(source+'/media/shop-silver',target+'/media/shop-silver',{recursive:true});
  copyFileSync(source+'/shop.css',target+'/shop.css');
  console.log('Shop preview assets built. HTML and catalogue unchanged.');
  process.exit(0);
}
await build({entryPoints:['concierge/shared/catalogue.ts'],outfile:'.concierge/catalogue.cjs',bundle:true,platform:'node',format:'cjs',target:'node24'});
// The browser bundle navigates with an id -> path map instead of the whole catalogue (concierge/client/routes.ts).
{const {pageIds,previewPath}=createRequire(import.meta.url)('../.concierge/catalogue.cjs');writeFileSync('concierge/shared/page-routes.json',JSON.stringify(Object.fromEntries(pageIds.map(id=>[id,previewPath(id)])),null,1)+'\n');}
await import('./pages.mjs');
// Centar znanja is generated into /znanje/ before the static copy below picks it up.
await import('./znanje/build.mjs');
mkdirSync('ai-concierge-preview/assets', { recursive: true });
for (const name of readdirSync('ai-concierge-preview/assets')) {
  if (name.endsWith('.js')) rmSync(`ai-concierge-preview/assets/${name}`, { force: true });
}
if (existsSync('concierge/client/main.ts')) await bundleClient('ai-concierge-preview/assets');
// First-party tracker (concierge/tracking) -> /js/dx-tracking.js, loaded by the tracking head on every page.
await build({ entryPoints: ['concierge/tracking/browser.ts'], outfile: 'js/dx-tracking.js', bundle: true, format: 'iife', target: ['es2020'], minify: true, legalComments: 'none' });
for (const name of ['session', 'chat', 'audit', 'brief', 'execution', 'form-lead', 'mail-outbox']) {
  if (existsSync(`concierge/server/${name}.ts`)) await build({ entryPoints: [`concierge/server/${name}.ts`], outfile: `.concierge/${name}.cjs`, bundle: true, platform: 'node', format: 'cjs', target: 'node24', packages: 'external' });
}
if (existsSync('concierge/server/lead.ts')) await build({ entryPoints: ['concierge/server/lead.ts'], outfile: '.concierge/lead.cjs', bundle: true, platform: 'node', format: 'cjs', target: 'node24', packages: 'external' });
await import('./journey/build.mjs');
await stop();
console.log('Concierge assets built; existing site files preserved.');
// Build an isolated static output; server sources, dependencies and local secrets are never served.
const output=resolve('public');if(dirname(output)!==process.cwd())throw new Error('Output must remain inside the site workspace');
rmSync(output,{recursive:true,force:true,maxRetries:10,retryDelay:200});mkdirSync(output, { recursive: true });
const excluded = new Set(['public','api','concierge','docs','tests','tools','seo-intelligence','node_modules','package.json','package-lock.json','tsconfig.json','eslint.config.mjs','vercel.json','test-results','playwright-report','AUDIT_REPORT.md','AGENTS.md','domain-seo-migration-report.txt']);
for (const entry of readdirSync('.', { withFileTypes: true })) {
  if (entry.name.startsWith('.') || /\.(log|pid)$/.test(entry.name) || excluded.has(entry.name)) continue;
  if (process.platform === 'win32' && entry.isDirectory()) {
    try {
      execFileSync('robocopy', [entry.name, `public/${entry.name}`, '/E', '/MT:16', '/R:2', '/W:1', '/NFL', '/NDL', '/NJH', '/NJS', '/NC', '/NS'], { stdio: 'ignore' });
    } catch (err) {
      if (typeof err?.status !== 'number' || err.status >= 8) throw err;
    }
  } else if (process.platform === 'win32') {
    for (let attempt = 0; ; attempt++) {
      try {
        copyFileSync(entry.name, `public/${entry.name}`);
        break;
      } catch (err) {
        if (attempt >= 5 || (err?.code !== 'EBUSY' && err?.code !== 'EPERM')) throw err;
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 150);
      }
    }
  } else {
    cpSync(entry.name, `public/${entry.name}`, { recursive: true });
  }
}
// The 3D homepage (X hero + cinema story) is the site's indexable homepage at /. /ai-concierge-preview/ is a
// separate concierge landing page. The classic index.html stays in the repo as the source of the homepage's
// search and social head (visual-pages.mjs) and is no longer published.
await import('./publish.mjs');
// The eight 3D product viewers behind /3d-proizvodi/ (the gallery page comes from znanje/build.mjs).
await import('../tools/dx-studio/build.mjs').then(({buildStudio})=>buildStudio('public'));
// Minify static JS/CSS copies in public/ (source files stay readable).
{
  const assetDirs = [
    'public/js',
    'public/css',
    'public/znanje/assets',
    'public/cinematic-shared',
    'public/assets/dx-home',
    'public/ai-concierge-preview',
  ];
  const shouldSkip = name =>
    name.endsWith('.min.js') ||
    name.endsWith('.min.css') ||
    name === 'dx-tracking.js' ||
    name.startsWith('chunk-') ||
    name.startsWith('deck-') ||
    name === 'home-base.css' ||
    name === 'home-v2-bundle.css';
  const staticAssets = [];
  for (const dir of assetDirs) {
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir)) {
      if (!name.endsWith('.js') && !name.endsWith('.css')) continue;
      if (shouldSkip(name)) continue;
      const fp = `${dir}/${name}`;
      if (statSync(fp).isFile()) staticAssets.push(fp);
    }
  }
  for (const file of staticAssets) {
    const loader = file.endsWith('.css') ? 'css' : 'js';
    const src = readFileSync(file, 'utf8');
    const out = transformSync(src, { loader, minify: true, legalComments: 'none' }).code;
    writeFileSync(file, out);
  }
  console.log(`Minified ${staticAssets.length} static JS/CSS assets in public/.`);
}
// One tracking head (Consent Mode v2 + GTM via /metrics + /js/dx-tracking.js) on every published page.
await import('./tracking/inject.mjs');
// Chat button on pages without the Concierge panel; before the asset versions so the script gets one too.
await import('./chat-button.mjs').then(({publishChatButton})=>publishChatButton('public'));
await import('./digit-rain.mjs').then(({publishDigitRain})=>publishDigitRain('public'));
// Content hash on every stylesheet and script address, so a new release never meets styles cached from the old one.
await import('./version-assets.mjs').then(({versionAssets})=>versionAssets('public'));
// Last: sitemap <lastmod> from the final published pages (publish.mjs still rewrites links after writing the sitemap).
await import('./sitemap-lastmod.mjs');
