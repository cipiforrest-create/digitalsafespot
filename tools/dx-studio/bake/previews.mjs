// node tools/dx-studio/bake/previews.mjs <work dir>  Renders the gallery images and thumbnails from the viewer itself.
// Afterwards run previews.py on the same folder to write the WebP files.
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { products } from '../products.mjs';
import { standalone } from '../build.mjs';

const out = resolve(process.argv[2]);
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/studio.html`, standalone());
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const { slug } of products.filter(p => !p.film)) {
  const page = await browser.newPage({ viewport: { width: 720, height: 720 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await page.goto(`file://${out}/studio.html#${slug}`, { timeout: 90000 });
  await page.addStyleTag({ content: '#stage>:not(#view):not(#ambient),#stage:after{display:none!important}#app #stage #view,#app[data-page] #stage:before{-webkit-mask:none!important;mask:none!important}' });
  await page.evaluate(() => { document.documentElement.requestFullscreen = () => Promise.reject(); document.getElementById('full').click(); });
  await page.waitForTimeout(6000);
  await page.screenshot({ path: `${out}/${slug}.png`, timeout: 120000 });
  await page.close();
  console.log(slug);
}
await browser.close();
