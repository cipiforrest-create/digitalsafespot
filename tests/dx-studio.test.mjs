// 3D Studio: page rules on the published site, and the viewer's interaction rules run in a small fake DOM.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { galleryOrder, products, studioPath } from '../tools/dx-studio/products.mjs';
import { standalone } from '../tools/dx-studio/build.mjs';

const read = path => readFileSync('public' + path, 'utf8');
const htmlFiles = dir => readdirSync(dir, { withFileTypes: true, recursive: true }).filter(e => e.isFile() && e.name.endsWith('.html')).map(e => `${e.parentPath}/${e.name}`);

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
    for (const file of [...setup.light, setup.demo]) assert.ok(existsSync('public' + file), file);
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

const page = standalone();
function open(slug, query = '') {
  const ids = {}, lists = {}, W = 390, H = 405;
  let queue = [], clock = 0;
  const element = id => {
    const n = {
      id, style: { removeProperty() {}, setProperty(k, v) { this[k] = v; } }, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, dataset: {}, events: {},
      content: '', textContent: '', value: '', hidden: false, append() {}, remove() {}, focus() {}, click() { this.onclick?.({ preventDefault() {} }); }, setPointerCapture() {}, showModal() { this.open = true; }, close() { this.open = false; },
      setAttribute(k, v) { this[k] = v; }, removeAttribute(k) { delete this[k]; }, addEventListener(k, fn) { this.events[k] = fn; }, querySelector: k => ids[`${id} ${k}`] ??= element(`${id} ${k}`),
      insertAdjacentElement() {}, getBoundingClientRect: () => ({ width: W, height: id === 'view' ? H : 700, left: 0, top: 0 }), getContext: kind => kind === '2d' ? {} : null,
    };
    return n;
  };
  for (const [, id] of page.matchAll(/id="([A-Za-z0-9]+)"/g)) ids[id] = element(id);
  ids.setup.content = encodeURIComponent(JSON.stringify({ hosted: true, start: 3 }));
  lists['#points button'] = [element('p0'), element('p1')];
  lists['#catalog .modelGrid a'] = products.map((_, i) => element('a' + i));
  lists['#colors button'] = [element('b0'), element('b1'), element('b2')];
  lists.dialog = [ids.brandDialog, ids.offerDialog, ids.guideDialog, ids.timeDialog, ids.catalog];
  const window = { innerWidth: W, innerHeight: 844, devicePixelRatio: 1, addEventListener() {} };
  const env = { atob, URLSearchParams, URL, Blob, setTimeout() {}, clearTimeout() {}, console, window, history: { pushState() {} }, location: { search: query, pathname: `${studioPath}${slug}/`, hash: '', protocol: 'https:' }, matchMedia: () => ({ matches: false }), requestAnimationFrame: f => (queue.push(f), 1),
    document: { body: element('body'), addEventListener() {}, getElementById: id => ids[id] ?? assert.fail('unknown ' + id), querySelectorAll: s => lists[s] ?? assert.fail('unknown ' + s), querySelector: s => s === 'dialog[open]' ? lists.dialog.find(d => d.open) : element(s), createElement: element } };
  const code = page.split('<script id="engine">')[1].split('</script>')[0];
  vm.runInNewContext(code.replace('engine=software(layer)', 'engine={canvas:layer,draw(){}}').replace(/\}\)\(\);\s*$/, 'window.state=()=>({progress,drive,angle,scene,led,rotation,photo});})();'), env);
  const step = (n = 1) => { while (n--) { const now = queue; queue = []; clock += 50; for (const f of now) f(2500 + clock); } };
  step();
  return { ids, step, state: window.state, scrub: v => { ids.scrub.oninput({ target: { value: v } }); step(); } };
}
const drag = ({ ids, step }, from, to) => {
  ids.view.events.pointerdown({ clientX: from[0], clientY: from[1], button: 0, pointerId: 1, timeStamp: 12 });
  ids.view.events.pointermove({ clientX: from[0] + (to[0] - from[0]) * .05, clientY: from[1] + (to[1] - from[1]) * .05, pointerId: 1, timeStamp: 40 });
  ids.view.events.pointermove({ clientX: to[0], clientY: to[1], pointerId: 1, timeStamp: 90 });
  ids.view.events.pointerup({ type: 'pointerup', clientX: to[0], clientY: to[1], pointerId: 1, timeStamp: 260 });
  step();
};

for (const { slug } of products) test(`${slug}: plays, pauses, scrubs and reassembles exactly`, () => {
  const app = open(slug), rest = app.state().scene.vertex.slice();
  assert.equal(app.state().scene.lighting.length, 4, 'baked light matches the mesh');
  app.ids.reveal.click(); app.step(20);
  assert.ok(app.state().progress > .05 && app.state().drive === 1);
  app.ids.reveal.click(); const paused = app.state().progress; app.step(4);
  assert.equal(app.state().progress, paused);
  app.scrub(870);
  assert.equal(app.state().progress, .87);
  assert.ok(app.state().scene.vertex.some((v, i) => v !== rest[i]) && app.state().scene.vertex.every(Number.isFinite));
  app.ids.reveal.click(); app.step(120); assert.equal(app.state().progress, 1);
  app.ids.rejoin.click(); app.step(140); assert.equal(app.state().progress, 0);
  assert.ok(app.state().scene.vertex.every((v, i) => v === rest[i]));
  drag(app, [170, 280], [172, 175]);
  assert.ok(app.state().progress > .25, 'vertical drag opens');
});

for (const { slug } of products) test(`${slug}: ${['sofa', 'kuhinja'].includes(slug) ? 'keeps a fixed camera' : 'turns with a horizontal drag'}, closed and open`, () => {
  const app = open(slug), fixed = ['sofa', 'kuhinja'].includes(slug), start = app.state().angle[0];
  app.ids.play.click(); app.step(8);
  assert.equal(app.state().rotation, !fixed);
  assert.equal(app.state().angle[0] === start, fixed);
  app.ids.reset.click(); app.step(40);
  for (const v of [0, 500]) {
    app.scrub(v); const before = app.state().angle[0];
    drag(app, [162, 236], [311, 236]);
    assert.equal(Math.abs(app.state().angle[0] - before) > .3, !fixed);
    assert.equal(app.state().progress, v / 1000);
  }
});

test('kitchen units open one by one and return exactly; the light switches off', () => {
  const { ids, step, state } = open('kuhinja'), rest = state().scene.vertex.slice();
  for (const unit of ['drawer', 'pantry', 'door', 'flap']) {
    ids[unit].click(); step(30); assert.ok(state().scene.vertex.some((v, i) => v !== rest[i]), unit);
    ids[unit].click(); step(30); assert.ok(state().scene.vertex.every((v, i) => v === rest[i]), unit);
  }
  ids.level.click(); step(); assert.equal(state().led, false);
});

test('a custom brand initial keeps the baked light on every product', () => {
  for (const { slug } of products) for (const name of ['Bosna', 'Šator', 'Kiosk']) {
    const { lighting, vertex } = open(slug, `?brend=${encodeURIComponent(name)}`).state().scene;
    assert.ok(lighting?.every(stage => stage.length === vertex.length / 11 && stage.every(v => v > 0 && v <= 1)), `${slug} ${name}`);
  }
});
