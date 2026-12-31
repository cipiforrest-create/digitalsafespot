// Builds the eight 3D product pages into public/3d-proizvodi/. The gallery itself is a normal
// site page (concierge/znanje/build.mjs), so it shares the header, footer, consent and schema.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { transformSync } from 'esbuild';
import { products, studioPath } from './products.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const read = name => readFileSync(here + name);
const text = name => read(name).toString('utf8');
const base64 = name => read(name).toString('base64');
const MODULES = ['shapes', 'collection', 'light', 'render', 'orbit', 'inside', 'film', 'tour', 'sequence', 'app'];
const PLATES = { PLATE: 'studio', SLATE: 'slate', WARM: 'warm', LAMP: 'room-lampa', SUITCASE: 'thumb/kofer', SOFA: 'thumb/sofa', KITCHEN: 'thumb/kuhinja', LOGO: 'brand' };
// Which background each modelled product stands in front of, for the preload hint.
const BACKDROP = ['studio', null, null, 'slate', 'warm', null, 'studio', null];
const filmFrames = slug => readdirSync(`${here}media/film/${slug}`).sort().map(name => `media/film/${slug}/${name}`);
/** @param {(p: object, i: number) => unknown} value keyed by engine index, filmed products only */
const perFilm = value => Object.fromEntries(products.flatMap((p, i) => p.film ? [[i, value(p, i)]] : []));
const FONTS = [['inter400', 'Inter', 400, ''], ['inter700', 'Inter', 700, ''], ['ah0', 'Archivo', 700, ''], ['ah1', 'Archivo', 700, 'unicode-range:U+0100-017F;']];

/** One module scope for the engine; `prelude` carries embedded data for the offline copy. */
export function engine(prelude = '') {
  const code = `(function(){\n'use strict';\n${prelude}${MODULES.map(m => text(`src/${m}.js`)).join('\n')}\n})();`;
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
    .replace('%%MODELS%%', models).replace('%%THUMBS%%', thumbs)
    .replace('%%ATLAS%%', asset('media/surfaces.webp', 'image/webp')).replace('%%DETAIL%%', asset('media/detail.webp', 'image/webp'));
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
<meta name="theme-color" content="#08090b"><meta name="description" content="${p.type} ${p.name} u interaktivnom 3D prikazu. ${p.film ? 'Pogledajte kako se otvara dio po dio' : 'Rastavite proizvod, promijenite boju'} i dodajte naziv svog brenda.">
<meta name="demo" id="setup" content="${encodeURIComponent(JSON.stringify(setup))}">
<title>${p.name} · ${p.type} u 3D | Digital X</title>
${head}</head><body>
${body}
<noscript>Za ${p.film ? 'otvaranje' : 'okretanje'} proizvoda otvorite ovu stranicu s uključenim JavaScriptom u pregledniku.</noscript>
${script}</body></html>`;
}
/** Everything in one file: used for "Preuzmi svoj 3D demo" and by the interaction checks. */
export function standalone(index = 3) {
  const inline = (file, mime) => `data:${mime};base64,${base64(file)}`;
  // Every second film frame keeps the downloaded copy at a reasonable size.
  const light = `const bakedLight=${JSON.stringify(products.map((p, i) => p.film ? '' : base64(`light/${i}.bin`)))};\nconst bakedFilms=${JSON.stringify(perFilm(p => filmFrames(p.slug).filter((_, i) => i % 2 === 0).map(f => inline(f, 'image/webp'))))};\n`;
  const legal = `/*\n${text('fonts/OFL.txt').replaceAll('*/', '')}\n*/\n`;
  return documentFor({
    index, setup: { start: index, hosted: false },
    head: `<style id="skin">${legal}${styles(inline)}</style>`, body: markup(inline), script: `<script id="engine">${engine(light)}</script>`,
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
  const js = emit('studio.js', minify(engine(), 'js'));
  const light = products.map((p, i) => p.film ? null : emit(`light-${i}.bin`, read(`light/${i}.bin`)));
  const films = perFilm(p => {
    const frames = filmFrames(p.slug).map(read), hash = frames.reduce((h, data) => h.update(data), createHash('sha256')).digest('hex').slice(0, 10);
    const dir = `film-${p.slug}.${hash}/`;
    mkdirSync(`${out}assets/${dir}`, { recursive: true });
    frames.forEach((data, i) => writeFileSync(`${out}assets/${dir}${String(i).padStart(3, '0')}.webp`, data));
    return { path: url + dir, count: frames.length };
  });
  const demo = emit('demo.txt', standalone());
  writeFileSync(`${out}assets/OFL.txt`, read('fonts/OFL.txt'));
  products.forEach((p, index) => {
    mkdirSync(out + p.slug, { recursive: true });
    writeFileSync(`${out}${p.slug}/index.html`, documentFor({
      index, setup: { start: index, hosted: true, light, films, demo },
      head: `<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="canonical" href="https://digital-x-marketing.com${studioPath}${p.slug}/">
${p.film ? `<link rel="preload" href="${films[index].path}000.webp" as="image" fetchpriority="high">` : `<link rel="preload" href="${light[index]}" as="fetch" crossorigin><link rel="preload" href="${asset(`media/${BACKDROP[index]}.webp`)}" as="image" fetchpriority="high">`}
<link rel="stylesheet" id="skin" href="${css}">`,
      body, script: `<script id="engine" src="${js}" defer></script>`,
    }));
  });
  for (const p of products) mkdirSync(`${out}modeli`, { recursive: true }), writeFileSync(`${out}modeli/${p.slug}.webp`, read(`media/gallery/${p.slug}.webp`));
  console.log(`3D Studio: ${products.length} product pages, ${written.size + 11} shared assets.`);
}
