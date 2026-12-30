// 3D Studio: page rules on the published site, GLB node contracts, and real Three.js interaction checks.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';
import test from 'node:test';
import { galleryOrder, products, studioPath } from '../tools/dx-studio/products.mjs';

const read = path => readFileSync('public' + path, 'utf8');
const htmlFiles = dir => readdirSync(dir, { withFileTypes: true, recursive: true }).filter(e => e.isFile() && e.name.endsWith('.html')).map(e => `${e.parentPath}/${e.name}`);

const REQUIRED_NODES = {
  slusalice: ['part_shell_L', 'part_shell_R', 'part_trim_L', 'part_trim_R', 'part_cup_L', 'part_cup_R', 'part_driver_L', 'part_driver_R', 'part_pad_L', 'part_pad_R', 'badge_mount'],
  lampa: ['part_bulb', 'part_shade', 'part_diffuser', 'part_finial', 'part_cord', 'badge_mount'],
  kofer: ['part_handle_stage1', 'part_handle_stage2', 'part_lid', 'part_divider', 'badge_mount'],
  sat: ['part_bezel', 'part_crown', 'part_movement', 'part_gear_0', 'part_gear_1', 'part_gear_2', 'part_dial', 'part_hand_hour', 'part_hand_min', 'badge_mount'],
  parfem: ['part_collar', 'part_pump', 'part_label', 'part_cap', 'badge_mount'],
  sofa: ['part_backrest', 'part_arm_L', 'part_arm_R', 'part_bolster_L', 'part_bolster_R', 'part_frame_L', 'part_frame_R', 'part_support_L', 'part_support_R', 'part_seat_L', 'part_seat_R', 'part_chaise_leg_L', 'part_scatter_L', 'part_scatter_R', 'badge_mount'],
  felga: ['part_caliper', 'part_spin_group', 'part_rotor', 'part_barrel', 'part_spokes', 'part_bolts_0', 'part_bolts_4', 'part_hub', 'badge_mount'],
  kuhinja: ['part_pantry', 'part_flap_0', 'part_flap_4', 'part_drawer_0', 'part_drawer_5', 'part_door_0', 'part_door_3', 'part_island', 'badge_mount'],
};

test('the gallery is an indexable page of the site and the eight viewers are not indexed', () => {
  const gallery = read(`${studioPath}index.html`);
  assert.match(gallery, /<link rel="canonical" href="https:\/\/digital-x-marketing\.com\/3d-proizvodi\/">/);
  assert.match(gallery, /<meta name="robots" content="index,follow/);
  assert.equal((gallery.match(/<h1\b/g) || []).length, 1);
  assert.deepEqual([...gallery.matchAll(/class="dx3-tile" href="([^"]+)"/g)].map(m => m[1]), galleryOrder.map(s => `${studioPath}${s}/`));
  assert.doesNotMatch(gallery, /studio\.[0-9a-f]+\.js/, 'WebGL code loads on product pages only');
  const sitemap = read('/sitemap.xml');
  assert.ok(sitemap.includes('<loc>https://digital-x-marketing.com/3d-proizvodi/</loc>'));
  for (const { slug } of products) {
    const html = read(`${studioPath}${slug}/index.html`);
    assert.match(html, /<meta name="robots" content="noindex,follow">/, slug);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, slug);
    assert.ok(!sitemap.includes(`${studioPath}${slug}/`), slug);
    assert.ok(Buffer.byteLength(html) < 80_000, `${slug}: shared files stay out of the page`);
    for (const [, file] of html.matchAll(/(?:src|href)="(\/3d-proizvodi\/[^"]+\.\w+)"/g)) assert.ok(existsSync('public' + file), file);
    const setup = JSON.parse(decodeURIComponent(html.match(/id="setup" content="([^"]+)"/)[1]));
    assert.equal(setup.models.length, 8, `${slug}: setup.models`);
    const allAssets = [
      ...setup.models,
      ...Object.values(setup.envs),
      ...Object.values(setup.ao),
      ...Object.values(setup.pbr),
    ];
    assert.equal(Object.keys(setup.envs).length, 6, `${slug}: 6 HDR env domes`);
    for (const file of Object.values(setup.envs)) assert.match(file, /\.hdr$/, `${slug}: env is .hdr (${file})`);
    assert.equal(Object.keys(setup.ao).length, 8, `${slug}: 8 AO maps`);
    for (const file of Object.values(setup.ao)) assert.match(file, /\.webp$/, `${slug}: ao is .webp (${file})`);
    assert.equal(Object.keys(setup.pbr).length, 23, `${slug}: 23 pbr maps`);
    for (const file of allAssets) assert.ok(existsSync('public' + file), `${slug}: missing ${file}`);
  }
});

test('all eight Blender GLBs have valid headers, meshes, materials, and required rig nodes', () => {
  for (const { slug } of products) {
    const buf = readFileSync(`tools/dx-studio/models/${slug}.glb`);
    assert.equal(buf.toString('ascii', 0, 4), 'glTF', `${slug}: magic`);
    assert.equal(buf.readUInt32LE(4), 2, `${slug}: glTF version 2`);
    assert.equal(buf.readUInt32LE(8), buf.length, `${slug}: declared length`);
    const jsonLen = buf.readUInt32LE(12);
    assert.equal(buf.readUInt32LE(16), 0x4E4F534A, `${slug}: JSON chunk`);
    const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
    assert.ok((gltf.meshes || []).length > 0, `${slug}: has meshes`);
    assert.ok((gltf.materials || []).length > 0, `${slug}: has materials`);
    const names = new Set((gltf.nodes || []).map(n => n.name));
    for (const req of REQUIRED_NODES[slug]) assert.ok(names.has(req), `${slug}: missing node ${req}`);
    let hasUv1 = false;
    for (const m of gltf.meshes || []) {
      for (const prim of m.primitives || []) {
        if (prim.attributes?.TEXCOORD_1 !== undefined) hasUv1 = true;
      }
    }
    assert.ok(hasUv1, `${slug}: GLB includes TEXCOORD_1 for Cycles AO`);
  }
});

test('every site menu lists 3D Studio once, between the examples and the shop', () => {
  let menus = 0;
  for (const file of htmlFiles('public')) {
    const html = readFileSync(file, 'utf8');
    for (const [nav] of html.matchAll(/<nav\b[^>]*(?:class="(?:desktop-nav|mobile-menu|zn-nav|zn-mobile)")[^>]*>[\s\S]*?<\/nav>|<div class="nav-links"[^>]*>[\s\S]*?<\/div>/g)) {
      const links = [...nav.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)];
      // The client demos (for example cinematic-kodent) have menus of their own.
      if (!links.some(([, href]) => /primjeri-web-stranica\/$/.test(href))) continue;
      const at = links.findIndex(([, href]) => href === studioPath);
      assert.ok(at > 0 && links.filter(([, href]) => href === studioPath).length === 1, file);
      assert.match(links[at - 1][1], /primjeri-web-stranica\/$/, file);
      assert.match(links[at + 1][1], /\/shop\/$/, file);
      if (/^public\/(en|de)\//.test(file)) assert.match(links[at][0], /hreflang="bs"/, file);
      menus++;
    }
  }
  assert.ok(menus > 600, `${menus} menus`);
});

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
test('Three.js viewer loads, plays/scrubs/rejoins, respects fixed cameras, opens kitchen units, and accepts brand param', { skip: !existsSync(CHROME) ? 'System Chrome not installed' : false }, async () => {
  const { chromium } = await import('playwright');
  const PUBLIC_DIR = resolve('public');
  const MIME = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff': 'font/woff',
    '.glb': 'model/gltf-binary', '.hdr': 'application/octet-stream', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8',
  };
  const server = createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
    if (urlPath.startsWith('/metrics') || urlPath.startsWith('/api/')) { res.writeHead(204); res.end(); return; }
    let filePath = join(PUBLIC_DIR, urlPath);
    if (urlPath.endsWith('/')) filePath = join(filePath, 'index.html');
    if (!existsSync(filePath)) { errors.push(`404: ${urlPath}`); res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[extname(filePath)] || 'application/octet-stream' });
    res.end(readFileSync(filePath));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}${studioPath}`;
  const browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
  });
  const errors = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 } });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') errors.push(`console.error: ${m.text()}`); });

    // Watch (orbitable): play, pause, scrub, rejoin, horizontal drag orbit
    await page.goto(`${base}sat/?brend=Bosna`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__dxStudioState?.().ready === true, null, { timeout: 25000 });
    assert.equal(await page.textContent('#brand'), 'Bosna');
    const startYaw = (await page.evaluate(() => window.__dxStudioState())).yaw;
    await page.click('#reveal');
    await page.waitForTimeout(450);
    const playing = await page.evaluate(() => window.__dxStudioState());
    assert.ok(playing.drive === 1 && playing.progress > 0.01, 'watch starts exploding');
    await page.click('#reveal');
    const paused = (await page.evaluate(() => window.__dxStudioState())).progress;
    await page.waitForTimeout(200);
    assert.equal((await page.evaluate(() => window.__dxStudioState())).progress, paused, 'watch pauses');
    await page.evaluate(() => { const el = document.getElementById('scrub'); el.value = '870'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    assert.equal((await page.evaluate(() => window.__dxStudioState())).progress, 0.87);
    await page.evaluate(() => { const el = document.getElementById('scrub'); el.value = '0'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    assert.equal((await page.evaluate(() => window.__dxStudioState())).progress, 0);
    // Keyboard orbit arrow on watch moves yaw
    await page.focus('#view');
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(y => Math.abs(window.__dxStudioState().yaw - y) > 0.01, startYaw, { timeout: 8000 });
    assert.notEqual((await page.evaluate(() => window.__dxStudioState())).yaw, startYaw, 'watch orbits');

    // Sofa (fixed camera): ArrowRight & autoplay do NOT move yaw
    await page.goto(`${base}sofa/`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__dxStudioState?.().ready === true, null, { timeout: 25000 });
    const sofaYaw = (await page.evaluate(() => window.__dxStudioState())).yaw;
    await page.focus('#view');
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(200);
    assert.equal((await page.evaluate(() => window.__dxStudioState())).yaw, sofaYaw, 'sofa keeps fixed camera');
    assert.equal((await page.evaluate(() => window.__dxStudioState())).rotation, false);

    // Kitchen (units + LED toggle + fixed camera)
    await page.goto(`${base}kuhinja/`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__dxStudioState?.().ready === true, null, { timeout: 25000 });
    const kitYaw = (await page.evaluate(() => window.__dxStudioState())).yaw;
    await page.click('#drawer');
    await page.waitForFunction(() => (window.__dxStudioState().openParts.drawer || 0) > 0.1, null, { timeout: 8000 });
    assert.ok((await page.evaluate(() => window.__dxStudioState())).openParts.drawer > 0.1, 'kitchen drawer opens');
    await page.click('#level');
    await page.waitForFunction(() => window.__dxStudioState().led === false, null, { timeout: 5000 });
    assert.equal((await page.evaluate(() => window.__dxStudioState())).led, false, 'kitchen LED toggles off');
    await page.focus('#view');
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(200);
    assert.equal((await page.evaluate(() => window.__dxStudioState())).yaw, kitYaw, 'kitchen keeps fixed camera');

    assert.deepEqual(errors, [], errors.join('\n'));
    await ctx.close();
  } finally {
    await browser.close();
    server.close();
  }
});
