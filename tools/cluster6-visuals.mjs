// Cover and diagram images for the cluster 6 guides (concierge/znanje/cluster6.mjs), encoded as WebP in the browser.
// Diagrams are drawn from the numbers quoted in the guides; two covers are screenshots of the live site, because the
// site itself is the subject. Nothing here is a mock-up of a client or an invented result.
// Run: node tools/cluster6-visuals.mjs   (needs network for the two live screenshots)
import {chromium} from '@playwright/test';
import {readFileSync, writeFileSync} from 'node:fs';

const OUT = 'media/znanje/';
const font = readFileSync('fonts/archivo-latin-standard-normal.woff2').toString('base64');
const fontExt = readFileSync('fonts/archivo-latin-ext-standard-normal.woff2').toString('base64');
const mono = readFileSync('fonts/jetbrains-mono-latin-400-normal.woff2').toString('base64');
const base = `@font-face{font-family:A;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900}
@font-face{font-family:A;src:url(data:font/woff2;base64,${fontExt}) format('woff2');font-weight:100 900;unicode-range:U+0100-024F}
@font-face{font-family:M;src:url(data:font/woff2;base64,${mono}) format('woff2')}
*{box-sizing:border-box;margin:0}html,body{width:100%;height:100%;background:#050608;color:#eef1f6;font-family:A,sans-serif}
body{position:relative;overflow:hidden;background:radial-gradient(120% 90% at 78% 10%,#1a1f29 0%,#0a0c11 45%,#050608 100%)}
.mono{font-family:M,monospace}.muted{color:#8d95a3}.hair{border:1px solid #2a303b}
.grid{position:absolute;inset:0;background-image:linear-gradient(#ffffff08 1px,transparent 1px),linear-gradient(90deg,#ffffff08 1px,transparent 1px);background-size:48px 48px;mask-image:radial-gradient(80% 80% at 60% 40%,#000,transparent)}
.brand{position:absolute;left:56px;bottom:44px;font-size:20px;letter-spacing:.28em;color:#9aa3b2}`;

const page = body => `<!doctype html><html><head><meta charset="utf-8"><style>${base}</style></head><body><div class="grid"></div>${body}<div class="brand">DIGITAL X</div></body></html>`;

const bars = (rows, max, unit) => rows.map(([label, value, note], i) => `<div style="display:grid;grid-template-columns:330px 1fr 150px;align-items:center;gap:22px;margin:0 0 30px">
<div style="font-size:24px;line-height:1.2">${label}<div class="mono muted" style="font-size:16px;margin-top:6px">${note}</div></div>
<div style="height:46px;background:#141821;border-radius:3px;position:relative"><div style="position:absolute;inset:0 auto 0 0;width:${Math.max(value / max * 100, 1.5)}%;background:linear-gradient(90deg,#c9d2e0,${i % 2 ? '#9fc4ff' : '#eef1f6'});border-radius:3px"></div></div>
<div style="font-size:30px;font-weight:600;text-align:right">${value.toLocaleString('de-DE')} ${unit}</div></div>`).join('');

const visuals = {
  'cluster6-web-packages-cover': [1536, 1024, page(`<div style="position:absolute;left:96px;top:110px;font-size:22px;letter-spacing:.24em;color:#9aa3b2">WEB · 2026</div>
<div style="position:absolute;left:96px;right:96px;top:200px;display:grid;grid-template-columns:1fr 1fr;gap:40px">
${[['449 KM', '≈ €230', 'Premium Web Presence', ['Mobile-first', 'SEO · Schema.org', '7–14 d']], ['499 KM', '≈ €255', 'Smart Website Launch', ['≤ 5 pages · cinematic', 'AI Lead Assistant · 3 × 30 d', '7–14 d']]].map(([p, e, n, l], i) => `<div class="hair" style="border-radius:6px;padding:56px 52px;background:${i ? '#0f141c' : '#0b0e14'}${i ? ';border-color:#4a5568' : ''}">
<div style="font-size:150px;font-weight:700;letter-spacing:-.04em;line-height:1">${p}</div><div class="mono muted" style="font-size:26px;margin:18px 0 40px">${e}</div>
<div style="font-size:36px;font-weight:600;margin-bottom:28px">${n}</div>${l.map(x => `<div class="mono" style="font-size:22px;color:#c3cad6;padding:14px 0;border-top:1px solid #222834">${x}</div>`).join('')}</div>`).join('')}</div>`)],
  'cluster6-first-year-cost-diagram': [1200, 675, page(`<div style="position:absolute;left:64px;top:52px;font-size:34px;font-weight:600">12 mj · KM</div>
<div class="mono muted" style="position:absolute;right:64px;top:62px;font-size:18px">digital-x-marketing.com/cjenovnik · 29.12.2026</div>
<div style="position:absolute;left:64px;right:64px;top:150px">${bars([['Premium', 449, '449'], ['Premium + Care', 1649, '449 + 12 × 100'], ['Smart', 499, '499'], ['Smart + AI Care', 1840, '499 + 9 × 149']], 1840, 'KM')}</div>`)],
  'cluster6-motion-contract-diagram': [1200, 675, page(`<div style="position:absolute;left:64px;top:52px;font-size:34px;font-weight:600">Motion policy</div>
<div style="position:absolute;left:64px;top:150px;display:grid;gap:18px">${['prefers-reduced-motion', 'pause (body.motion-paused)', 'visibilitychange', 'Save-Data'].map(x => `<div class="mono hair" style="font-size:20px;padding:16px 22px;border-radius:4px;width:380px;background:#0b0e14">${x}</div>`).join('')}</div>
<svg style="position:absolute;left:444px;top:150px" width="190" height="300" viewBox="0 0 190 300">${[30, 105, 180, 255].map(y => `<path d="M0 ${y} C 90 ${y}, 90 150, 180 150" fill="none" stroke="#6b7484" stroke-width="2"/>`).join('')}</svg>
<div style="position:absolute;left:624px;top:252px;width:200px;height:96px;border:1px solid #9fc4ff;border-radius:6px;display:grid;place-items:center;background:#0f141c"><div style="font-size:26px;font-weight:600;text-align:center;line-height:1.15">motion<br>state</div></div>
<svg style="position:absolute;left:824px;top:150px" width="100" height="300" viewBox="0 0 100 300">${[45, 150, 255].map(y => `<path d="M0 150 C 50 150, 50 ${y}, 100 ${y}" fill="none" stroke="#6b7484" stroke-width="2"/>`).join('')}</svg>
<div style="position:absolute;left:924px;top:168px;display:grid;gap:42px">${['film · 180/360', '3D deck', 'canvas 0/1'].map(x => `<div class="mono hair" style="font-size:20px;padding:16px 20px;border-radius:4px;width:220px;background:#0b0e14">${x}</div>`).join('')}</div>`)],
  'cluster6-hreflang-map-diagram': [1200, 675, page(`<div style="position:absolute;left:64px;top:52px;font-size:34px;font-weight:600">hreflang · sitemap.xml</div>
<div class="mono muted" style="position:absolute;right:64px;top:62px;font-size:18px">15.12.2026 · 349 URL</div>
<svg style="position:absolute;inset:0" width="1200" height="675" viewBox="0 0 1200 675"><defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#9fc4ff"/></marker></defs>
<path d="M520 300 L 330 470" stroke="#9fc4ff" stroke-width="2" marker-start="url(#a)" marker-end="url(#a)"/><path d="M680 300 L 870 470" stroke="#9fc4ff" stroke-width="2" marker-start="url(#a)" marker-end="url(#a)"/><path d="M420 540 L 780 540" stroke="#9fc4ff" stroke-width="2" marker-start="url(#a)" marker-end="url(#a)"/></svg>
${[['bs', '/', '134', 470, 170], ['en', '/en/', '108', 140, 460], ['de', '/de/', '107', 800, 460]].map(([l, p, n, x, y]) => `<div class="hair" style="position:absolute;left:${x}px;top:${y}px;width:260px;padding:22px 26px;border-radius:6px;background:#0b0e14${l === 'bs' ? ';border-color:#9fc4ff' : ''}"><div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font-size:44px;font-weight:700">${l}</span><span class="mono" style="font-size:30px">${n}</span></div><div class="mono muted" style="font-size:20px;margin-top:6px">${p}${l === 'bs' ? ' · x-default' : ''}</div></div>`).join('')}`)],
  'cluster6-redirects-cover': [1536, 1024, page(`<div style="position:absolute;left:96px;top:110px;font-size:22px;letter-spacing:.24em;color:#9aa3b2">HTTP · 301 · 308</div>
<div style="position:absolute;left:96px;right:96px;top:250px;display:flex;align-items:center;gap:26px">${['http://www.', 'https://www.', 'https://'].map((u, i) => `${i ? `<div style="flex:0 0 auto;text-align:center"><div class="mono" style="font-size:30px;color:#9fc4ff">308</div><div style="font-size:54px;color:#6b7484;line-height:1">→</div></div>` : ''}<div class="hair mono" style="flex:1;padding:44px 30px;border-radius:6px;font-size:40px;text-align:center;background:${i === 2 ? '#0f141c;border-color:#9fc4ff' : '#0b0e14'}">${u}</div>`).join('')}</div>
<div style="position:absolute;left:96px;top:520px;font-size:120px;font-weight:700;letter-spacing:-.04em">2 → 1</div>
<div class="mono muted" style="position:absolute;left:100px;top:680px;font-size:30px">200 OK · canonical</div>`)],
  'cluster6-redirect-hops-diagram': [1200, 675, page(`<div style="position:absolute;left:64px;top:52px;font-size:34px;font-weight:600">Redirect hops → 200</div>
<div class="mono muted" style="position:absolute;right:64px;top:62px;font-size:18px">digital-x-marketing.com · 12 & 15.12.2026</div>
<div style="position:absolute;left:64px;right:64px;top:150px;font-family:M,monospace">${[['https://', 0], ['http://', 1], ['https://www.', 1], ['http://www.', 2]].map(([u, n]) => `<div style="display:grid;grid-template-columns:300px 1fr 70px;align-items:center;gap:22px;margin-bottom:34px"><div style="font-size:26px">${u}</div>
<div style="display:flex;gap:12px">${Array.from({length: n}, () => `<div style="width:170px;height:46px;border-radius:3px;background:#c9d2e0;color:#050608;display:grid;place-items:center;font-size:20px;font-weight:600">308</div>`).join('')}<div style="width:120px;height:46px;border-radius:3px;border:1px solid #9fc4ff;display:grid;place-items:center;font-size:20px">200</div></div>
<div style="font-size:40px;font-weight:600;text-align:right;font-family:A">${n}</div></div>`).join('')}</div>`)],
};

const live = {
  'cluster6-cinematic-review-cover': 'https://digital-x-marketing.com/',
  'cluster6-multilingual-cover': 'https://digital-x-marketing.com/de/',
};

const browser = await chromium.launch({channel: 'chrome'});
const ctx = await browser.newContext({viewport: {width: 1536, height: 1024}, deviceScaleFactor: 1, locale: 'de-DE'});
const p = await ctx.newPage();

async function encode(png, w, h, name) {
  const variants = await p.evaluate(async ([src, w, h]) => {
    const img = new Image(); img.src = src; await img.decode();
    const out = {};
    for (const [tw, suffix] of [[w, ''], [768, '-768']]) {
      const th = Math.round(tw * h / w), c = document.createElement('canvas'); c.width = tw; c.height = th;
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, tw, th);
      out[suffix] = c.toDataURL('image/webp', .82).split(',')[1];
    }
    return out;
  }, ['data:image/png;base64,' + png.toString('base64'), w, h]);
  for (const [suffix, data] of Object.entries(variants)) writeFileSync(`${OUT}${name}${suffix}.webp`, Buffer.from(data, 'base64'));
  console.log('wrote', name);
}

for (const [name, [w, h, html]] of Object.entries(visuals)) {
  await p.setViewportSize({width: w, height: h});
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await encode(await p.screenshot(), w, h, name);
}

for (const [name, url] of Object.entries(live)) {
  await p.setViewportSize({width: 1536, height: 1024});
  await p.goto(url, {waitUntil: 'load', timeout: 90000});
  const decline = p.locator('.dx-consent-decline');
  if (await decline.isVisible().catch(() => false)) await decline.click();
  await p.waitForTimeout(4000);
  await encode(await p.screenshot(), 1536, 1024, name);
}

await browser.close();
