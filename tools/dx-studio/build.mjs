// Builds the eight 3D product pages into public/3d-proizvodi/. The gallery itself is a normal
// site page (concierge/znanje/build.mjs), so it shares the header, footer, consent and schema.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildSync, transformSync } from 'esbuild';
import { products, studioPath } from './products.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const read = name => readFileSync(here + name);
const text = name => read(name).toString('utf8');
const PLATES = { PLATE: 'studio', SLATE: 'slate', ROOM: 'interior', WARM: 'warm', WALL: 'wall', AIRPORT: 'airport', LOGO: 'brand' };
const ENV_KEYS = ['studio', 'slate', 'warm', 'interior', 'wall', 'airport'];
const PBR_KEYS = [
  'leather_col', 'leather_nrm', 'leather_rgh',
  'linen_col', 'linen_nrm', 'linen_rgh',
  'boucle_col', 'boucle_nrm', 'boucle_rgh',
  'walnut_col', 'walnut_nrm', 'walnut_rgh',
  'marble_col', 'marble_nrm', 'marble_rgh',
  'knit_col', 'knit_nrm', 'knit_rgh',
  'brushed_nrm', 'brushed_rgh',
  'radial_nrm', 'radial_rgh',
  'sunburst_nrm',
];
// Which background each product stands in front of, for the preload hint.
const BACKDROP = ['studio', 'warm', 'airport', 'slate', 'warm', 'interior', 'studio', 'wall'];
const FONTS = [['inter400', 'Inter', 400, ''], ['inter700', 'Inter', 700, ''], ['ah0', 'Archivo', 700, ''], ['ah1', 'Archivo', 700, 'unicode-range:U+0100-017F;']];

/** Bundle the Three.js PBR viewer (studio-three.js) into a single minified IIFE. */
export function engine() {
  const result = buildSync({
    entryPoints: [`${here}src/studio-three.js`],
    bundle: true,
    format: 'iife',
    minify: true,
    target: 'es2022',
    legalComments: 'none',
    write: false,
  });
  const code = result.outputFiles[0].text;
  if (/<\/script/i.test(code)) throw new Error('3D Studio: the engine must not contain a closing script tag');
  return code;
}
/** @param {(file: string, mime: string) => string} asset resolves a file to a URL or data URI */
export function markup(asset) {
  const icons = JSON.parse(text('src/icons.json'));
  const models = products.map((p, i) => `<a href="#${p.slug}"><img alt="" width="320" height="320" src="${asset(`media/thumb/${p.slug}.webp`, 'image/webp')}"><span><i>0${i + 1}</i> ${p.short}</span></a>`).join('\n');
  const thumbs = products.map((p, i) => `<button id="thumb${i + 1}" aria-label="${p.short}" title="${p.short}"></button>`).join('');
  return text('src/page.html')
    .replace(/@(\w+)@/g, (_, name) => `<svg viewBox="0 0 ${name === 'drag' ? 48 : 24} 24" class="${name}" aria-hidden="true" focusable="false">${icons[name]}</svg>`)
    .replace('%%MODELS%%', models).replace('%%THUMBS%%', thumbs);
}
export function styles(asset) {
  const faces = FONTS.map(([file, family, weight, extra]) => `@font-face{font-family:'${family}';font-style:normal;font-weight:${weight};font-display:swap;${extra}src:url(${asset(`fonts/${file}.woff`, 'font/woff')}) format('woff')}`).join('\n');
  let css = text('src/style.css');
  for (const [token, file] of Object.entries(PLATES)) css = css.replaceAll(`%%${token}%%`, asset(`media/${file}.webp`, 'image/webp'));
  return `${faces}\n${css}`;
}
function documentFor({ index, setup, head, body, script }) {
  const p = products[index];
  return `<!doctype html>
<html lang="bs"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,follow">
<meta name="theme-color" content="#08090b"><meta name="description" content="${p.type} ${p.name} u interaktivnom 3D prikazu. Rastavite proizvod, promijenite boju i dodajte naziv svog brenda.">
<meta name="demo" id="setup" content="${encodeURIComponent(JSON.stringify(setup))}">
<title>${p.name} · ${p.type} u 3D | Digital X</title>
${head}</head><body>
${body}
<noscript>Za okretanje proizvoda otvorite ovu stranicu s uključenim JavaScriptom u pregledniku.</noscript>
${script}</body></html>`;
}
/** Lightweight standalone HTML export (keeps compatibility for tooling/tests). */
export function standalone(index = 3) {
  const inline = (file, mime) => `data:${mime};base64,${read(file).toString('base64')}`;
  const legal = `/*\n${text('fonts/OFL.txt').replaceAll('*/', '')}\n*/\n`;
  return documentFor({
    index, setup: { start: index, hosted: false },
    head: `<style id="skin">${legal}${styles(inline)}</style>`, body: markup(inline), script: `<script id="engine">${engine()}</script>`,
  });
}
export function buildStudio(outRoot) {
  const out = `${outRoot}${studioPath}`, url = `${studioPath}assets/`, written = new Map();
  mkdirSync(`${out}assets`, { recursive: true });
  // Hashed names, so browsers may keep the files for a year.
  const emit = (name, data) => {
    const dot = name.lastIndexOf('.'), hash = createHash('sha256').update(data).digest('hex').slice(0, 10);
    const file = `${name.slice(0, dot)}.${hash}${name.slice(dot)}`;
    writeFileSync(`${out}assets/${file}`, data);
    return url + file;
  };
  const asset = file => {
    if (!written.has(file)) written.set(file, emit(file.split('/').slice(1).join('-'), read(file)));
    return written.get(file);
  };
  const minify = (code, loader) => transformSync(code, { loader, minify: true, target: loader === 'js' ? 'es2022' : undefined, legalComments: 'none' }).code;
  const body = markup(asset).replace('<div class="modelGrid">', `<a class="textButton toStudio" href="${studioPath}">← 3D Studio</a><div class="modelGrid">`);
  const css = emit('studio.css', minify(styles(asset), 'css'));
  const js = emit('studio.js', engine());
  const models = products.map(p => emit(`model-${p.slug}.glb`, read(`models/${p.slug}.glb`)));
  const envs = Object.fromEntries(ENV_KEYS.map(k => [k, asset(`media/env/env-${k}.webp`)]));
  const backdrops = Object.fromEntries(ENV_KEYS.map(k => [k, asset(`media/${k}.webp`)]));
  const pbr = Object.fromEntries(PBR_KEYS.map(k => [k, asset(`media/pbr/${k}.webp`)]));
  writeFileSync(`${out}assets/OFL.txt`, read('fonts/OFL.txt'));
  products.forEach((p, index) => {
    mkdirSync(out + p.slug, { recursive: true });
    const bgKey = BACKDROP[index];
    writeFileSync(`${out}${p.slug}/index.html`, documentFor({
      index, setup: { start: index, hosted: true, models, envs, backdrops, pbr },
      head: `<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="canonical" href="https://digital-x-marketing.com${studioPath}${p.slug}/">
<link rel="preload" href="${models[index]}" as="fetch" crossorigin><link rel="preload" href="${backdrops[bgKey]}" as="image" fetchpriority="high">
<link rel="preload" href="${envs[bgKey]}" as="image" crossorigin>
<link rel="stylesheet" id="skin" href="${css}">`,
      body, script: `<script id="engine" src="${js}" defer></script>`,
    }));
  });
  for (const p of products) mkdirSync(`${out}modeli`, { recursive: true }), writeFileSync(`${out}modeli/${p.slug}.webp`, read(`media/gallery/${p.slug}.webp`));
  console.log(`3D Studio: ${products.length} product pages, ${written.size + models.length + 2} shared assets.`);
}
