// node tools/dx-studio/bake/previews.mjs <work dir>
// Serves public/ over local HTTP and captures high-res square renders from the real Three.js viewer.
// Afterwards run Blender with previews.py on the same folder to write gallery (760x760) & thumb (320x320) WebPs.
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';
import { chromium } from 'playwright';
import { products, studioPath } from '../products.mjs';

const out = resolve(process.argv[2]);
mkdirSync(out, { recursive: true });
const PUBLIC_DIR = resolve('public');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff': 'font/woff',
  '.glb': 'model/gltf-binary', '.hdr': 'application/octet-stream', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8',
};

const server = createServer((req, res) => {
  const raw = (req.url || '/').split('?')[0];
  let urlPath = raw;
  try { urlPath = decodeURIComponent(raw); } catch { res.writeHead(400); res.end('Bad URI'); return; }
  if (urlPath.startsWith('/metrics') || urlPath.startsWith('/api/')) { res.writeHead(204); res.end(); return; }
  let filePath = join(PUBLIC_DIR, urlPath);
  if (urlPath.endsWith('/')) filePath = join(filePath, 'index.html');
  if (!existsSync(filePath)) { res.writeHead(404); res.end('Not found'); return; }
  res.writeHead(200, { 'Content-Type': MIME[extname(filePath)] || 'application/octet-stream' });
  res.end(readFileSync(filePath));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}${studioPath}`;

const browser = await chromium.launch({
  executablePath: existsSync(CHROME) ? CHROME : undefined,
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
});

try {
  for (const { slug } of products) {
    const ctx = await browser.newContext({ viewport: { width: 760, height: 760 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(`${base}${slug}/`, { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForFunction(() => window.__dxStudioState?.().ready === true, null, { timeout: 30000 });
    await page.addStyleTag({
      content: 'header,footer,#details,#modes,#explore,#level,#full,.zoom,#assist,#units,#points,#tip,#stage:after,.dx-chat-btn{display:none!important}#app{display:block!important;min-height:0!important;height:100vh!important}main,#stage{display:block!important;position:fixed!important;inset:0!important;margin:0!important;width:100%!important;height:100%!important}#app #stage #view{-webkit-mask:none!important;mask:none!important}'
    });
    await page.evaluate(() => window.dispatchEvent(new Event('resize')));
    await page.waitForTimeout(1800);
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    await page.screenshot({ path: join(out, `${slug}.png`), timeout: 120000 });
    await ctx.close();
    console.log(slug);
  }
} finally {
  await browser.close();
  server.close();
}
