// Digital X 3D Studio — Three.js 0.186 Photoreal PBR Viewer
// Real 32-bit Radiance .hdr IBL, Cycles-baked AO (TEXCOORD_1), AgX tone mapping,
// real 3D grounded studio stages, physical glass refraction & Blender 5.3 GLBs.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';

const TAU = Math.PI * 2;
const PI = Math.PI;
const sat = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const smooth5 = (t, a, b) => {
  const x = sat((t - a) / (b - a), 0, 1);
  return x * x * x * (x * (6 * x - 15) + 10);
};
const soft = u => {
  const x = sat(u, 0, 1);
  return x * x * (3 - 2 * x);
};
const $ = id => document.getElementById(id);
const all = sel => Array.from(document.querySelectorAll(sel));

const MONO = {
  A:'0089g0/44c4', B:'0009c9g7g6c5/05c5g4g2c000', C:'g8c949070240c0g1', D:'0009b9g7g2b000',
  E:'g90900g0/05c5', F:'g90900/05c5', G:'g7c949070240c0g2g485', H:'0009/g9g0/05g5', I:'19f9/8980/00g0',
  J:'39g9/d9d23002', K:'0900/g905g0', L:'0900g0', M:'000983g9g0', N:'0009g0g9',
  O:'40c0g2g7c949070240', P:'0009c9g7g6c404', Q:'40c0g2g7c949070240/92g0', R:'0009c9g7g6c404/84g0', S:'g7c949070645c5g3g2c04002',
  T:'09g9/8980', U:'090240c0g2g9', V:'0980g9', W:'094085c0g9', X:'09g0/00g9', Y:'0985g9/8580', Z:'09g900g0',
  0:'40c0g2g7c949070240/32d7', 1:'078980/30d0', 2:'0749c9g7g600g0', 3:'0749c9g7g6b585/b5g3g2c04002',
  4:'g303b9b0', 5:'g90905c5g3g2c04002', 6:'g8c949070240c0g2g3c54504', 7:'09g950', 8:'45c5g7c94907450240c0g2c5', 9:'01c0g2g7c949070645g5'
};
const letterOf = name => name.trim().toUpperCase().replaceAll('Đ', 'D').normalize('NFD').match(/[A-Z0-9]/)?.[0] || 'X';

// Product catalog — exact Bosnian copy & order matching products.mjs
const PRODUCTS = [
  {
    id: 'slusalice', name: 'Forma 01', label: 'Bežične slušalice', env: 'studio',
    yaw: -0.56, pitch: 0.14, dist: 6.4, mDist: 1.04, floorShift: 0.01, shadowOp: 0.56,
    tours: ['Rastavi slušalice', 'Vanjske školjke', 'Jastučići i prstenovi', 'Zvučničke jedinice'],
    story: 'Brušeni aluminij i mekana tkanina. Okrenite slušalice i istražite završnu obradu.',
    color: [['Srebro', '#e8e5e2', '#e4e0db', '#f2efec', '#999290'], ['Grafit', '#393a3f', '#494a4f', '#716d70', '#19191b'], ['Bakar', '#b8725a', '#c9a698', '#e9b5a3', '#803e2b']],
    detail: [['Aluminijsko kućište', 'Okrenite slušalice i pogledajte kako svjetlo prelazi preko metalnog ruba i inicijala.'], ['Tekstilna traka', 'Pogledajte uzorak tkanja i šav koji prati luk iznad jastučića.']],
    marks: [{ p: [1.18, 0.84, 0.12], obj: 'cup' }, { p: [0.55, 2.38, 0.25], obj: 'band' }],
  },
  {
    id: 'lampa', name: 'Luma 02', label: 'Stolna lampa', env: 'warm',
    yaw: -0.32, pitch: 0.10, dist: 7.2, mDist: 1.08, floorShift: 0.02, shadowOp: 0.54,
    action: ['Upali lampu', 'Ugasi lampu'],
    tours: ['Rastavi lampu', 'Gornji vijak', 'Sjenilo i difuzor', 'Sijalica i postolje'],
    story: 'Ugasite lampu pa je ponovo upalite. Pratite odsjaj na rebrastom postolju.',
    color: [['Terakota', '#a62a10', '#fff1df', '#ff764e', '#88200d'], ['Kadulja', '#5c7a69', '#ece9da', '#a2bdac', '#3d5947'], ['Porculan', '#ddd2be', '#f4eacf', '#fffcf3', '#a39276']],
    detail: [['Zaobljeno sjenilo', 'Ispod sjajne kupole i tankog mesinganog ruba krije se difuzor. Pogledajte ga odozdo.'], ['Prekidač na potez', 'Isprobajte toplo svjetlo i pratite kako se mijenja odsjaj na rebrastom postolju.']],
    marks: [{ p: [-0.65, 2.65, 1.05], obj: 'shade' }, { p: [0.80, 1.08, 0.22], obj: 'pull' }],
  },
  {
    id: 'kofer', name: 'Via 03', label: 'Putni kofer', env: 'airport',
    yaw: -0.50, pitch: 0.12, dist: 7.6, mDist: 1.08, floorShift: 0.03, shadowOp: 0.58,
    action: ['Izvuci ručku', 'Spusti ručku'],
    tours: ['Otvori kofer', 'Otvaranje poklopca', 'Unutrašnje trake', 'Pregrada s patentom'],
    story: 'Okrenite kofer, izvucite ručku i pogledajte spojeve na metalnom kućištu.',
    color: [['Titanij', '#8f9e9d', '#2f3236', '#b8c8c6', '#4c5c59'], ['Ponoć', '#2b4057', '#3d414e', '#5d7796', '#162136'], ['Bronza', '#a1704d', '#9c7c58', '#d4a98c', '#704328']],
    detail: [['Teleskopska ručka', 'Izvucite ručku da vidite oba klizna segmenta. Okrenite kofer za pogled sa stražnje strane.'], ['Rebrasta školjka', 'Pogledajte reljef kućišta, metalnu pločicu i spojeve na bočnim stranama.']],
    marks: [{ p: [-0.30, 3.24, -0.29], obj: 'handle' }, { p: [0.55, 1.72, 0.62], obj: 'shell' }],
  },
  {
    id: 'sat', name: 'Tempo 04', label: 'Ručni sat', env: 'slate',
    yaw: -0.14, pitch: 0.09, dist: 8.4, mDist: 1.06, floorShift: 0.02, shadowOp: 0.62,
    action: ['Podesi sat', 'Podesi sat'], config: 'Brojčanik',
    tours: ['Otkrij mehanizam', 'Krunica i okvir', 'Kazaljke i brojčanik', 'Mehanizam sata'],
    story: 'Zlatno kućište i kožni remen. Odaberite boju brojčanika i namjestite kazaljke.',
    color: [['Žad', '#1b6e5e', '#4b2e23', '#5b9282', '#0c3027'], ['Safir', '#1f4980', '#182b44', '#618fc1', '#0b1730'], ['Oniks', '#2e2e36', '#262528', '#6a6975', '#15151a']],
    detail: [['Brojčanik', 'Namjestite vrijeme i pratite kako se obje kazaljke pomjeraju. Ispod znaka brenda nalazi se manji brojčanik.'], ['Krunica', 'Okrenite sat bočno i pogledajte nazubljenu krunicu s umetkom u boji brojčanika.']],
    marks: [{ p: [-0.42, 1.32, 0.84], obj: 'dial' }, { p: [1.10, 1.75, 0.63], obj: 'crown' }],
  },
  {
    id: 'parfem', name: 'Olea 05', label: 'Parfemska bočica', env: 'warm',
    yaw: -0.28, pitch: 0.11, dist: 6.9, mDist: 1.14, floorShift: 0.03, shadowOp: 0.56,
    action: ['Skini čep', 'Vrati čep'], config: 'Bočica',
    tours: ['Rastavi bočicu', 'Poklopac', 'Raspršivač i grlo', 'Pločica i staklo'],
    story: 'Svjetlo se lomi na rebrastom staklu. Skinite čep i pogledajte raspršivač.',
    color: [['Jantar', '#b55408', '#241a16', '#e69b3a', '#592304'], ['Ruža', '#b04e5e', '#e0c0b5', '#de9fa0', '#691f2d'], ['Smaragd', '#125e50', '#122e25', '#429185', '#052c25']],
    detail: [['Rebrasti čep', 'Skinite čep da pregledate raspršivač. Svaka bočica ima drugačiju kombinaciju boje čepa i stakla.'], ['Reljef bočice', 'Okrenite bočicu da pratite odsjaj duž rebara. Na prednjoj pločici možete prikazati inicijal brenda.']],
    marks: [{ p: [0.02, 2.72, 0.40], obj: 'cap' }, { p: [-0.70, 0.72, 0.52], obj: 'flacon' }],
  },
  {
    id: 'sofa', name: 'Meko 06', label: 'Modularna sofa', env: 'interior',
    yaw: -0.20, pitch: 0.12, dist: 8.1, mDist: 1.18, floorShift: 0.03, shadowOp: 0.48, fixed: true,
    action: ['Produži sjedište', 'Skrati sjedište'], config: 'Presvlaka',
    tours: ['Rastavi sofu', 'Ukrasni jastuci', 'Nasloni i sjedišta', 'Drveni okvir i oslonci'],
    story: 'Istražite teksturu presvlake pa produžite jedno sjedište u ležaljku.',
    color: [['Lan', '#e0d1ba', '#ab5e33', '#efe2cb', '#a88c68'], ['Maslina', '#68765d', '#dcc29e', '#9ba88c', '#3d4935'], ['Cigla', '#a8533b', '#e6cbb0', '#d88868', '#783525']],
    detail: [['Presvlake i jastuci', 'Promijenite nijansu presvlake i pogledajte kako se slaže s ukrasnim jastucima.'], ['Ležaljka', 'Produžite lijevo sjedište i pogledajte koliko prostora zauzima ugaona varijanta.']],
    marks: [{ p: [0.64, 1.56, 0.24], obj: 'pillow' }, { p: [-0.78, 0.87, 0.94], obj: 'seat' }],
  },
  {
    id: 'felga', name: 'Rota 07', label: 'Aluminijska felga', env: 'studio',
    yaw: -0.34, pitch: 0.09, dist: 6.7, mDist: 1.06, floorShift: 0.02, shadowOp: 0.58,
    action: ['Zavrti felgu', 'Zaustavi felgu'], config: 'Obrada',
    tours: ['Rastavi felgu', 'Vijci i poklopac', 'Krakovi i obruč', 'Kočioni disk i čeljust'],
    story: 'Zavrtite felgu i pratite odsjaj na pet pari precizno obrađenih krakova.',
    color: [['Grafit', '#585e68', '#d4d8de', '#9aa0aa', '#2e3138'], ['Bronza', '#a8723f', '#e5ba82', '#d4a672', '#613417'], ['Crna', '#22252b', '#888e99', '#4f545b', '#0d0f13']],
    detail: [['Dvostruki krakovi', 'Pogledajte polirane rubove na pet pari krakova. Zatim isprobajte kako se različite obrade vide u pokretu.'], ['Kočiona čeljust', 'Čeljust ostaje na mjestu dok se felga i disk okreću. Pokrenite felgu i pogledajte kroz otvore.']],
    marks: [{ p: [-0.61, 2.48, 0.46], obj: 'spoke' }, { p: [0.98, 1.92, 0.12], obj: 'brake' }],
  },
  {
    id: 'kuhinja', name: 'Lina 08', label: 'Kuhinja po mjeri', env: 'wall',
    yaw: -0.06, pitch: 0.08, dist: 9.2, mDist: 1.24, floorShift: 0.03, shadowOp: 0.44, fixed: true,
    action: ['Dodaj otok', 'Ukloni otok'], config: 'Fronte',
    tours: ['Otvori kuhinju', 'Ostava i police', 'Ladice', 'Donji ormarići'],
    story: 'Uparite drvo s tri boje fronti i pogledajte kuhinju s otokom i bez njega.',
    color: [['Kadulja', '#727d5e', '#e2d7c7', '#a2b09b', '#4d5e48'], ['Pijesak', '#d4be9f', '#5a5650', '#e3d3bc', '#a08460'], ['Antracit', '#3c4045', '#efeae2', '#6b7275', '#1d2226']],
    detail: [['Visoki elementi', 'Pogledajte ugradbenu pećnicu i visoki ormar s drvenim frontama.'], ['Radna ploča', 'Boja fronti mijenja se zajedno s radnom pločom. Dodajte otok i uporedite rasporede iz istog ugla.']],
    marks: [{ p: [-1.33, 1.56, 0.14], obj: 'oven' }, { p: [1.11, 1.04, -0.26], obj: 'sink' }],
  },
];

// High-contrast studio lighting calibrated to each real 32-bit .hdr dome (NO flat frontFill!)
const ENV_LIGHTS = {
  studio:   { bg: 0x0b0d11, fog: 0x0b0d11, fogD: 0.028, hemiSky: 0xdce6f5, hemiGnd: 0x14171d, hemiInt: 0.22, keyCol: 0xfff8f0, keyInt: 2.35, keyPos: [-5.8, 6.6, 4.6], rimCol: 0xb0d4ff, rimInt: 0.95, rimPos: [6.4, 3.6, -4.0], envScale: 1.05 },
  slate:    { bg: 0x090b10, fog: 0x090b10, fogD: 0.030, hemiSky: 0xcadbf0, hemiGnd: 0x12141a, hemiInt: 0.20, keyCol: 0xffe4be, keyInt: 2.45, keyPos: [-5.6, 6.2, 4.4], rimCol: 0x94c2ff, rimInt: 1.00, rimPos: [6.2, 3.4, -3.8], envScale: 1.10 },
  warm:     { bg: 0x16110d, fog: 0x16110d, fogD: 0.022, hemiSky: 0xffecd4, hemiGnd: 0x2c1d13, hemiInt: 0.24, keyCol: 0xffd8aa, keyInt: 2.40, keyPos: [-6.0, 5.6, 4.4], rimCol: 0xffe4c2, rimInt: 0.80, rimPos: [6.0, 3.2, -3.5], envScale: 1.08 },
  airport:  { bg: 0x0b0f17, fog: 0x0b0f17, fogD: 0.022, hemiSky: 0xa2c0e6, hemiGnd: 0x161b24, hemiInt: 0.22, keyCol: 0xf4eee4, keyInt: 2.15, keyPos: [-5.0, 6.6, 5.2], rimCol: 0x7caae8, rimInt: 1.00, rimPos: [2.0, 3.6, -6.5], envScale: 1.05 },
  interior: { bg: 0x1e1915, fog: 0x1e1915, fogD: 0.014, hemiSky: 0xfff3e0, hemiGnd: 0x423325, hemiInt: 0.30, keyCol: 0xffe8c6, keyInt: 2.20, keyPos: [-6.5, 5.2, 4.8], rimCol: 0xf0e2cf, rimInt: 0.55, rimPos: [6.0, 3.8, -2.5], envScale: 0.96 },
  wall:     { bg: 0x1c1915, fog: 0x1c1915, fogD: 0.012, hemiSky: 0xf6f0e6, hemiGnd: 0x40372d, hemiInt: 0.32, keyCol: 0xfff0d8, keyInt: 2.15, keyPos: [6.8, 5.4, 4.8],  rimCol: 0xede6dc, rimInt: 0.52, rimPos: [-5.5, 3.4, -2.0], envScale: 0.94 },
};

const hexToRgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
const cleanStr = s => typeof s === 'string' ? s.trim().replace(/[\u0000-\u001F\u007f]/g, '').slice(0, 30) : '';
const gradient = color => `radial-gradient(ellipse at 29% 21%,${color[3]}, ${color[4]} 104%)`;

let preset = {};
try { preset = JSON.parse(decodeURIComponent($('setup')?.content || '')); } catch {}
const options = new URLSearchParams(location.search);
const embedded = options.get('blok') === '1';
const app = $('app');
const view = $('view');
const stage = $('stage');
const pts = all('#points button');
const links = all('#catalog .modelGrid a');
const chips = all('#colors button');
const thumbs = PRODUCTS.map((_, i) => $('thumb' + (i + 1)));
const parts = ['pantry', 'flap', 'drawer', 'door'];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const portable = !preset.hosted || !/^https?:$/.test(location.protocol);

let brand = cleanStr(preset.name);
let accent = /^#[\da-f]{6}$/i.test(preset.tint) ? preset.tint : '#abbee2';
if (options.has('brend')) brand = cleanStr(options.get('brend'));
if (/^[a-f0-9]{6}$/i.test(options.get('akcent') || '')) accent = '#' + options.get('akcent');
if (embedded) app.classList.add('block');

let clockMinutes = Number.isInteger(preset.time) && preset.time >= 0 && preset.time < 1440 ? preset.time : 610;
const timeText = () => `${String(Math.floor(clockMinutes / 60)).padStart(2, '0')}:${String(clockMinutes % 60).padStart(2, '0')}`;
const prefs = PRODUCTS.map((p, i) => ({
  c: [0, 1, 2].includes(preset.c?.[i]) ? preset.c[i] : 0,
  on: !!(i && i !== 3 && i !== 6 && (preset.on?.[i] ?? (i === 1))),
}));

const slugOf = () => location.pathname.replace(/\/index\.html$/, '').split('/').filter(Boolean).pop();
const rootOf = () => location.pathname.replace(/index\.html$/, '').replace(/(slusalice|lampa|kofer|sat|parfem|sofa|felga|kuhinja)\/?$/, '').replace(/\/?$/, '/');
const route = i => portable ? '#' + PRODUCTS[i].id : rootOf() + PRODUCTS[i].id + '/';
function routeIndex() {
  const hash = location.hash.slice(1);
  const id = hash || (portable ? '' : slugOf());
  const j = PRODUCTS.findIndex(p => p.id === id);
  return j >= 0 ? j : Number.isInteger(preset.start) && PRODUCTS[preset.start] ? preset.start : 0;
}
if (/^[123]$/.test(options.get('boja') || '')) prefs[routeIndex()].c = Number(options.get('boja')) - 1;
if (options.get('otok') === '1') prefs[7].on = true;

// State
let index = 0, prod = PRODUCTS[0], s = prefs[0];
let progress = 0, desired = 0, drive = 0;
let rotation = false, marked = false, led = true, level = 0;
let yaw = 0, pitch = 0, targetYaw = 0, targetPitch = 0, zoom = 1, goalZoom = 1;
let effect = 0, dialValue = clockMinutes, spinValue = 0, spinVel = 0;
let spinning = 0, velocity = 0, gearClock = 0, cordTime = 0, cordKick = 0;
let focus = 0, focusTarget = 0, selected = -1;
let openParts = {}, wants = {};
let letter = 'X', raf = 0, lastNow = 0, tapJob = 0, lastTap = 0, lastMotion = 0;
let drag = new Map(), pinchDist = 0, dim = { w: 720, h: 720, left: 0, top: 0, narrow: false };
let prevCaption = '';
const fixedView = () => !!PRODUCTS[index].fixed;

// Three.js PBR Setup (gracefully disabled in fake DOM / no-WebGL environments)
let renderer = null, threeScene = null, camera = null, pmrem = null, gltfLoader = null, texLoader = null, hdrLoader = null;
let stageGroup = null, contactShadowMesh = null, capContactMesh = null;
let keyLight = null, rimLight = null, hemiLight = null, lampLight = null, kitchenLed = null;
const envCache = new Map();
const texCache = new Map();
const aoCache = new Map();
const modelCache = new Map();
let activeEntry = null;
let badgeMeshGroup = null;
let pbrTexturesReady = null;
let activeStageKey = '';
let perfumeLabelTex = null, perfumeLabelMat = null, perfumeElixirTex = null, perfumeElixirMat = null;

function makeRadialShadowTex(rx = 0.45, ry = 0.45, innerAlpha = 0.72) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    ctx.save();
    ctx.translate(128, 128);
    ctx.scale(rx / 0.5, ry / 0.5);
    const g = ctx.createRadialGradient(0, 0, 8, 0, 0, 128);
    g.addColorStop(0.0, `rgba(0,0,0,${innerAlpha})`);
    g.addColorStop(0.38, `rgba(0,0,0,${innerAlpha * 0.55})`);
    g.addColorStop(0.72, `rgba(0,0,0,${innerAlpha * 0.14})`);
    g.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 128, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeDualEarShadowTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    for (const cx of [74, 182]) {
      ctx.save();
      ctx.translate(cx, 128);
      ctx.scale(0.68, 1.0);
      const g = ctx.createRadialGradient(0, 0, 6, 0, 0, 64);
      g.addColorStop(0.0, 'rgba(0,0,0,0.82)');
      g.addColorStop(0.45, 'rgba(0,0,0,0.42)');
      g.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 64, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeGalleryCycloramaTex(topHex, midHex, botHex, warmLeft = false) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    const vg = ctx.createLinearGradient(0, 0, 0, 512);
    vg.addColorStop(0.0, topHex);
    vg.addColorStop(0.48, midHex);
    vg.addColorStop(1.0, botHex);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 512, 512);
    // Subtle sunlit directional plaster wash (NO fake 2D furniture!)
    const gx = warmLeft ? 130 : 382;
    const rg = ctx.createRadialGradient(gx, 195, 18, gx, 195, 290);
    rg.addColorStop(0.0, warmLeft ? 'rgba(255,220,175,0.22)' : 'rgba(235,230,220,0.18)');
    rg.addColorStop(0.6, 'rgba(0,0,0,0.03)');
    rg.addColorStop(1.0, 'rgba(0,0,0,0.32)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 512, 512);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeAirportWallTex() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.0, '#101826');
    g.addColorStop(0.48, '#26384e');
    g.addColorStop(0.76, '#1c2432');
    g.addColorStop(1.0, '#090d14');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);
    // Subtle architectural mullion silhouettes for authentic terminal reflections
    ctx.fillStyle = 'rgba(6,8,12,0.85)';
    for (let x = 0; x <= 512; x += 64) ctx.fillRect(x - 3, 0, 6, 256);
    ctx.fillRect(0, 148, 512, 4);
    ctx.fillRect(0, 64, 512, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makePerfumePaperRoughTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(256, 256);
    let seed = 1337;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let i = 0; i < img.data.length; i += 4) {
      const grain = 216 + Math.floor((rnd() - 0.5) * 32); // roughness ~0.80–0.92
      img.data[i] = img.data[i + 1] = img.data[i + 2] = grain;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
}

function drawPerfumeLabel(brandName) {
  if (!perfumeLabelTex) {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 856;
    perfumeLabelTex = new THREE.CanvasTexture(c);
    perfumeLabelTex.colorSpace = THREE.SRGBColorSpace;
    perfumeLabelTex.flipY = false; // glTF TEXCOORD_0 has V=0 at top!
    perfumeLabelTex.anisotropy = 8;
  }
  const c = perfumeLabelTex.image;
  const ctx = c.getContext('2d');
  if (!ctx) return perfumeLabelTex;
  const W = c.width, H = c.height;

  // Warm unbleached matte cotton paper ground
  ctx.fillStyle = '#efe9de';
  ctx.fillRect(0, 0, W, H);
  // Subtle laid-paper fiber texture
  let seed = 4242;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  ctx.fillStyle = 'rgba(130,115,96,0.035)';
  for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 1);
  for (let i = 0; i < 6500; i++) {
    const a = 0.02 + rnd() * 0.04;
    ctx.fillStyle = rnd() > 0.5 ? `rgba(110,95,78,${a})` : `rgba(255,252,245,${a})`;
    ctx.fillRect(Math.floor(rnd() * W), Math.floor(rnd() * H), 2, 2);
  }

  // Crisp debossed double hairline border
  ctx.strokeStyle = '#755827';
  ctx.lineWidth = 6;
  ctx.strokeRect(48, 48, W - 96, H - 96);
  ctx.strokeStyle = 'rgba(20,18,16,0.36)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(66, 66, W - 132, H - 132);

  // Corner botanical accents
  ctx.fillStyle = '#755827';
  for (const [cx, cy] of [[66, 66], [W - 66, 66], [66, H - 66], [W - 66, H - 66]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, TAU);
    ctx.fill();
  }

  // Top brand name (live personalized!)
  const house = (brandName || 'DIGITAL X').toUpperCase();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#141210';
  const houseFs = house.length > 16 ? 28 : house.length > 11 ? 34 : 38;
  ctx.font = `600 ${houseFs}px Georgia, "Times New Roman", serif`;
  ctx.fillText(house.split('').join(' '), W / 2, 174);

  // Subtle engraved monogram crest
  const mono = brandName ? letterOf(brandName) : 'X';
  ctx.strokeStyle = '#755827';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(W / 2, 286, 48, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = '#141210';
  ctx.font = '500 48px Georgia, "Times New Roman", serif';
  ctx.fillText(mono, W / 2, 290);

  // Main fragrance title
  ctx.fillStyle = '#141210';
  ctx.font = '600 118px Georgia, "Times New Roman", serif';
  ctx.fillText('OLEA', W / 2, 466);
  ctx.font = '500 54px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#755827';
  ctx.fillText('N° 05', W / 2, 558);

  // Delicate divider rule
  ctx.strokeStyle = '#755827';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 148, 622);
  ctx.lineTo(W / 2 - 18, 622);
  ctx.moveTo(W / 2 + 18, 622);
  ctx.lineTo(W / 2 + 148, 622);
  ctx.stroke();
  ctx.fillStyle = '#755827';
  ctx.save();
  ctx.translate(W / 2, 622);
  ctx.rotate(PI / 4);
  ctx.fillRect(-5.5, -5.5, 11, 11);
  ctx.restore();

  // Concentration & volume
  ctx.fillStyle = '#141210';
  ctx.font = '600 34px Georgia, "Times New Roman", serif';
  ctx.fillText('EAU DE PARFUM', W / 2, 682);
  ctx.fillStyle = '#4a4236';
  ctx.font = '500 25px Georgia, "Times New Roman", serif';
  ctx.fillText('50 ML  ·  1.7 FL. OZ.', W / 2, 740);

  perfumeLabelTex.needsUpdate = true;
  return perfumeLabelTex;
}

function drawPerfumeElixir(hexColor) {
  if (!perfumeElixirTex) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    perfumeElixirTex = new THREE.CanvasTexture(c);
    perfumeElixirTex.colorSpace = THREE.SRGBColorSpace;
    perfumeElixirTex.flipY = false;
  }
  const c = perfumeElixirTex.image;
  const ctx = c.getContext('2d');
  if (!ctx) return perfumeElixirTex;
  const base = new THREE.Color(hexColor);
  const bright = base.clone().lerp(new THREE.Color(0xe69a38), 0.14);
  const mid = base.clone().multiplyScalar(0.76);
  const deep = base.clone().multiplyScalar(0.32);
  const darkEdge = base.clone().multiplyScalar(0.14);

  // Luminous Beer-Lambert optical absorption (NO emissive!): warm golden backlit core,
  // deepening smoothly into rich cognac at base & vertical glass corners.
  const vg = ctx.createLinearGradient(0, 0, 0, 512);
  vg.addColorStop(0.0, '#' + bright.getHexString());
  vg.addColorStop(0.24, '#' + mid.getHexString());
  vg.addColorStop(0.76, '#' + deep.getHexString());
  vg.addColorStop(1.0, '#' + darkEdge.getHexString());
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, 512, 512);

  const hg = ctx.createLinearGradient(0, 0, 512, 0);
  hg.addColorStop(0.0, 'rgba(0,0,0,0.28)');
  hg.addColorStop(0.18, 'rgba(0,0,0,0)');
  hg.addColorStop(0.82, 'rgba(0,0,0,0)');
  hg.addColorStop(1.0, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, 512, 512);

  perfumeElixirTex.needsUpdate = true;
  return perfumeElixirTex;
}

function initThree() {
  if (renderer) return true;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: view, antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = 0.98;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.setClearColor(0x090b0f, 1);

    threeScene = new THREE.Scene();
    threeScene.background = new THREE.Color(0x090b0f);
    threeScene.fog = new THREE.FogExp2(0x090b0f, 0.042);
    camera = new THREE.PerspectiveCamera(34, 1, 0.05, 80);
    pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    gltfLoader = new GLTFLoader();
    texLoader = new THREE.TextureLoader();
    hdrLoader = new HDRLoader();

    hemiLight = new THREE.HemisphereLight(0xdce6f5, 0x101216, 0.16);
    threeScene.add(hemiLight);

    keyLight = new THREE.DirectionalLight(0xfff8f0, 2.35);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.radius = 3.0;
    const d = 5.0;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 24;
    threeScene.add(keyLight);

    rimLight = new THREE.DirectionalLight(0xaad0ff, 0.85);
    threeScene.add(rimLight);

    // NO flat frontFill DirectionalLight! High-contrast .hdr IBL handles reflections naturally.

    // Real dynamic practical lights
    lampLight = new THREE.PointLight(0xffaa52, 0, 7.5, 1.8);
    lampLight.position.set(0, 1.72, 0);
    threeScene.add(lampLight);

    // Subtle under-cabinet LED strip glow tucked beneath upper shelf (NO yellow hotspot on fronts!)
    kitchenLed = new THREE.PointLight(0xffd29a, 0, 2.5, 2.0);
    kitchenLed.position.set(0.55, 1.48, -0.34);
    threeScene.add(kitchenLed);

    stageGroup = new THREE.Group();
    stageGroup.name = 'dx_studio_stage';
    threeScene.add(stageGroup);

    view.addEventListener?.('webglcontextlost', e => {
      e.preventDefault();
      renderer = null;
    });
    return true;
  } catch {
    renderer = null;
    return false;
  }
}

function clearStageGroup() {
  if (!stageGroup) return;
  while (stageGroup.children.length) {
    const child = stageGroup.children.pop();
    stageGroup.remove(child);
    if (child.geometry) child.geometry.dispose();
    if (child.material && child.material.dispose) {
      if (child.material.map && child.material.map.isCanvasTexture) child.material.map.dispose();
      child.material.dispose();
    }
  }
  contactShadowMesh = null;
  capContactMesh = null;
}

function buildStudioStage(envKey, prodIdx) {
  if (!stageGroup) return;
  const key = `${envKey}:${prodIdx}`;
  if (activeStageKey === key) return;
  activeStageKey = key;
  clearStageGroup();
  const pbr = loadPbrSet();

  const spec = ENV_LIGHTS[envKey] || ENV_LIGHTS.studio;
  threeScene.background = new THREE.Color(spec.bg);
  threeScene.fog = new THREE.FogExp2(spec.fog, spec.fogD);
  renderer.setClearColor(spec.bg, 1);

  if (envKey === 'studio') {
    // Deep honed graphite micro-concrete studio floor disc + soft cyclorama sweep
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(18, 64),
      new THREE.MeshPhysicalMaterial({ color: 0x22262e, roughness: 0.44, metalness: 0.08, roughnessMap: pbr.brushed?.roughnessMap, envMapIntensity: 0.65 })
    );
    floor.rotation.x = -PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    stageGroup.add(floor);

    const cyc = new THREE.Mesh(
      new THREE.CylinderGeometry(11, 11, 14, 48, 1, true, PI * 0.5, PI),
      new THREE.MeshStandardMaterial({ map: makeGalleryCycloramaTex('#0e1117', '#232934', '#181c23', true), roughness: 0.94, metalness: 0, side: THREE.BackSide, envMapIntensity: 0.30 })
    );
    cyc.position.set(0, 5.8, 0);
    stageGroup.add(cyc);

    const pool = new THREE.PointLight(0xeef3fa, 4.5, 11, 1.5);
    pool.position.set(-1.4, 4.4, -2.2);
    stageGroup.add(pool);

    const csTex = prodIdx === 0 ? makeDualEarShadowTex() : makeRadialShadowTex(0.46, 0.16, 0.82);
    contactShadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(prodIdx === 0 ? 2.85 : 2.8, prodIdx === 0 ? 1.15 : 1.1),
      new THREE.MeshBasicMaterial({ map: csTex, transparent: true, opacity: prodIdx === 0 ? 0.85 : 0.72, depthWrite: false })
    );
    contactShadowMesh.rotation.x = -PI / 2;
    contactShadowMesh.position.y = 0.003;
    stageGroup.add(contactShadowMesh);
  } else if (envKey === 'warm') {
    // Rich oiled dark walnut gallery tabletop meeting the curved plaster wall seamlessly (zero gap!)
    const topGeo = new THREE.BoxGeometry(11.0, 0.28, 7.6);
    const woodMat = new THREE.MeshPhysicalMaterial({
      color: 0x9c7b5c, map: pbr.walnut?.map, normalMap: pbr.walnut?.normalMap, normalScale: new THREE.Vector2(0.18, 0.18),
      roughnessMap: pbr.walnut?.roughnessMap, roughness: 1.0, metalness: 0.0, clearcoat: 0.24, clearcoatRoughness: 0.26, envMapIntensity: 0.88
    });
    const table = new THREE.Mesh(topGeo, woodMat);
    table.position.set(0, -0.14, -1.2);
    table.receiveShadow = true;
    stageGroup.add(table);

    const apron = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.6, 6.8), new THREE.MeshStandardMaterial({ color: 0x261a12, roughness: 0.85 }));
    apron.position.set(0, -1.08, -1.2);
    stageGroup.add(apron);

    // Venetian-plaster curved gallery wall sitting solidly behind the tabletop
    const cyc = new THREE.Mesh(
      new THREE.CylinderGeometry(5.4, 5.4, 14, 48, 1, true, PI * 0.5, PI),
      new THREE.MeshStandardMaterial({ map: makeGalleryCycloramaTex('#221b16', '#6b5a4a', '#241d17', true), roughness: 0.94, metalness: 0, side: THREE.BackSide, envMapIntensity: 0.35 })
    );
    cyc.position.set(0, 5.5, 0);
    stageGroup.add(cyc);

    const wallWash = new THREE.PointLight(0xffdfb4, 7.5, 12, 1.5);
    wallWash.position.set(-1.6, 3.0, -3.0);
    stageGroup.add(wallWash);

    const csW = prodIdx === 4 ? 2.3 : 2.15;
    const csD = prodIdx === 4 ? 1.45 : 2.15;
    contactShadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(csW, csD),
      new THREE.MeshBasicMaterial({ map: makeRadialShadowTex(0.45, 0.45, 0.82), transparent: true, opacity: 0.86, depthWrite: false })
    );
    contactShadowMesh.rotation.x = -PI / 2;
    contactShadowMesh.position.y = 0.003;
    stageGroup.add(contactShadowMesh);

    if (prodIdx === 4) {
      capContactMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.14, 1.14),
        new THREE.MeshBasicMaterial({ map: makeRadialShadowTex(0.44, 0.44, 0.82), transparent: true, opacity: 0, depthWrite: false })
      );
      capContactMesh.rotation.x = -PI / 2;
      capContactMesh.position.set(1.66, 0.003, 0);
      stageGroup.add(capContactMesh);
    }
  } else if (envKey === 'slate') {
    // Moody horology studio floor + curved slate cyclorama + sculpted 3D dark honed slate plinth
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(16, 48),
      new THREE.MeshStandardMaterial({ color: 0x12151c, roughness: 0.80, metalness: 0.04, envMapIntensity: 0.40 })
    );
    floor.rotation.x = -PI / 2;
    floor.position.y = -0.38;
    floor.receiveShadow = true;
    stageGroup.add(floor);

    const cyc = new THREE.Mesh(
      new THREE.CylinderGeometry(8.5, 8.5, 14, 48, 1, true, PI * 0.5, PI),
      new THREE.MeshStandardMaterial({ map: makeGalleryCycloramaTex('#0b0e14', '#1e2430', '#0e1118', true), roughness: 0.94, metalness: 0, side: THREE.BackSide, envMapIntensity: 0.30 })
    );
    cyc.position.set(0, 5.5, 0);
    stageGroup.add(cyc);

    const plinthMat = new THREE.MeshPhysicalMaterial({
      color: 0x1b1f26, normalMap: pbr.marble?.normalMap, normalScale: new THREE.Vector2(0.22, 0.22),
      roughness: 0.54, metalness: 0.06, clearcoat: 0.10, clearcoatRoughness: 0.44, envMapIntensity: 0.65
    });
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.38, 3.4), plinthMat);
    plinth.position.set(0, -0.19, 0);
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    stageGroup.add(plinth);

    const backGlow = new THREE.PointLight(0xa4c6ee, 6.5, 12, 1.5);
    backGlow.position.set(-1.8, 3.4, -2.8);
    stageGroup.add(backGlow);

    contactShadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 1.4),
      new THREE.MeshBasicMaterial({ map: makeRadialShadowTex(0.42, 0.38, 0.86), transparent: true, opacity: 0.90, depthWrite: false })
    );
    contactShadowMesh.rotation.x = -PI / 2;
    contactShadowMesh.position.y = 0.003;
    stageGroup.add(contactShadowMesh);
  } else if (envKey === 'airport') {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(20, 64),
      new THREE.MeshPhysicalMaterial({ color: 0x2a3340, roughness: 0.34, metalness: 0.10, clearcoat: 0.22, clearcoatRoughness: 0.28, envMapIntensity: 0.82 })
    );
    floor.rotation.x = -PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    stageGroup.add(floor);

    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 10),
      new THREE.MeshStandardMaterial({ map: makeAirportWallTex(), roughness: 0.58, metalness: 0.22, envMapIntensity: 0.42 })
    );
    wall.position.set(0, 4.8, -7.8);
    stageGroup.add(wall);

    const skyWash = new THREE.PointLight(0x98beef, 8.5, 14, 1.4);
    skyWash.position.set(0, 4.2, -5.2);
    stageGroup.add(skyWash);

    contactShadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.0, 2.0),
      new THREE.MeshBasicMaterial({ map: makeRadialShadowTex(0.44, 0.42, 0.80), transparent: true, opacity: 0.85, depthWrite: false })
    );
    contactShadowMesh.rotation.x = -PI / 2;
    contactShadowMesh.position.y = 0.003;
    stageGroup.add(contactShadowMesh);
  } else if (envKey === 'interior') {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 20),
      new THREE.MeshPhysicalMaterial({ color: 0xa6896d, map: pbr.walnut?.map, normalMap: pbr.walnut?.normalMap, normalScale: new THREE.Vector2(0.14, 0.14), roughnessMap: pbr.walnut?.roughnessMap, roughness: 1.0, clearcoat: 0.12, clearcoatRoughness: 0.40, envMapIntensity: 0.72 })
    );
    floor.rotation.x = -PI / 2;
    floor.position.set(0, 0, 1.5);
    floor.receiveShadow = true;
    stageGroup.add(floor);

    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.025, 3.8),
      new THREE.MeshPhysicalMaterial({ color: 0xc2b29d, map: pbr.linen?.map, normalMap: pbr.linen?.normalMap, normalScale: new THREE.Vector2(0.32, 0.32), roughness: 0.96, metalness: 0.0, sheen: 0.30, envMapIntensity: 0.50 })
    );
    rug.position.set(0, 0.005, 0.35);
    rug.receiveShadow = true;
    stageGroup.add(rug);

    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 12),
      new THREE.MeshStandardMaterial({ map: makeGalleryCycloramaTex('#6b5e51', '#ad9b88', '#756658', true), roughness: 0.94, metalness: 0, envMapIntensity: 0.32 })
    );
    wall.position.set(0, 5.8, -1.65);
    wall.receiveShadow = true;
    stageGroup.add(wall);

    const baseboard = new THREE.Mesh(new THREE.BoxGeometry(24, 0.22, 0.06), new THREE.MeshStandardMaterial({ color: 0x503f30, roughness: 0.65 }));
    baseboard.position.set(0, 0.11, -1.62);
    stageGroup.add(baseboard);

    contactShadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 2.3),
      new THREE.MeshBasicMaterial({ map: makeRadialShadowTex(0.45, 0.42, 0.64), transparent: true, opacity: 0.78, depthWrite: false })
    );
    contactShadowMesh.rotation.x = -PI / 2;
    contactShadowMesh.position.y = 0.020;
    stageGroup.add(contactShadowMesh);
  } else if (envKey === 'wall') {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 22),
      new THREE.MeshPhysicalMaterial({ color: 0x999085, map: pbr.marble?.map, normalMap: pbr.marble?.normalMap, normalScale: new THREE.Vector2(0.14, 0.14), roughness: 0.54, metalness: 0.0, envMapIntensity: 0.64 })
    );
    floor.rotation.x = -PI / 2;
    floor.position.set(0, 0, 1.5);
    floor.receiveShadow = true;
    stageGroup.add(floor);

    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 12),
      new THREE.MeshStandardMaterial({ map: makeGalleryCycloramaTex('#7a7268', '#b0a699', '#82796e', false), roughness: 0.92, metalness: 0, envMapIntensity: 0.32 })
    );
    wall.position.set(0, 5.8, -0.78);
    wall.receiveShadow = true;
    stageGroup.add(wall);

    contactShadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 1.8),
      new THREE.MeshBasicMaterial({ map: makeRadialShadowTex(0.46, 0.35, 0.60), transparent: true, opacity: 0.72, depthWrite: false })
    );
    contactShadowMesh.rotation.x = -PI / 2;
    contactShadowMesh.position.set(0, 0.004, -0.1);
    stageGroup.add(contactShadowMesh);
  }
}

function loadTex(url, srgb = false, repeat = 1) {
  if (!url || !texLoader) return null;
  const key = `${url}|${srgb}|${repeat}`;
  if (texCache.has(key)) return texCache.get(key);
  const t = texLoader.load(url, () => schedule());
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.flipY = false;
  t.anisotropy = Math.min(8, renderer?.capabilities?.getMaxAnisotropy?.() || 4);
  texCache.set(key, t);
  return t;
}

function loadAoTex(slug) {
  const url = preset.ao?.[slug];
  if (!url || !texLoader) return null;
  if (aoCache.has(slug)) return aoCache.get(slug);
  const t = texLoader.load(url, () => schedule());
  t.colorSpace = THREE.NoColorSpace;
  t.flipY = false;
  t.channel = 1; // Maps to TEXCOORD_1 (UVMap_AO baked in Blender Cycles)
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  aoCache.set(slug, t);
  return t;
}

function loadPbrSet() {
  if (pbrTexturesReady || !preset.pbr) return pbrTexturesReady || {};
  const p = preset.pbr;
  pbrTexturesReady = {
    leather: { map: loadTex(p.leather_col, true, 1.8), normalMap: loadTex(p.leather_nrm, false, 1.8), roughnessMap: loadTex(p.leather_rgh, false, 1.8) },
    linen:   { map: loadTex(p.linen_col, true, 2.0),   normalMap: loadTex(p.linen_nrm, false, 2.0),   roughnessMap: loadTex(p.linen_rgh, false, 2.0) },
    boucle:  { map: loadTex(p.boucle_col, true, 2.4),  normalMap: loadTex(p.boucle_nrm, false, 2.4),  roughnessMap: loadTex(p.boucle_rgh, false, 2.4) },
    walnut:  { map: loadTex(p.walnut_col, true, 1.1),  normalMap: loadTex(p.walnut_nrm, false, 1.1),  roughnessMap: loadTex(p.walnut_rgh, false, 1.1) },
    marble:  { map: loadTex(p.marble_col, true, 1.0),  normalMap: loadTex(p.marble_nrm, false, 1.0),  roughnessMap: loadTex(p.marble_rgh, false, 1.0) },
    knit:    { map: loadTex(p.knit_col, true, 2.6),    normalMap: loadTex(p.knit_nrm, false, 2.6),    roughnessMap: loadTex(p.knit_rgh, false, 2.6) },
    brushed: { normalMap: loadTex(p.brushed_nrm, false, 1.5), roughnessMap: loadTex(p.brushed_rgh, false, 1.5) },
    radial:  { normalMap: loadTex(p.radial_nrm, false, 1.0),  roughnessMap: loadTex(p.radial_rgh, false, 1.0) },
    sunburst:{ normalMap: loadTex(p.sunburst_nrm, false, 1.0) },
  };
  return pbrTexturesReady;
}

function applyEnvironment(envKey) {
  if (!threeScene || !pmrem || !hdrLoader) return;
  const spec = ENV_LIGHTS[envKey] || ENV_LIGHTS.studio;
  hemiLight.color.setHex(spec.hemiSky);
  hemiLight.groundColor.setHex(spec.hemiGnd);
  hemiLight.intensity = spec.hemiInt;
  keyLight.color.setHex(spec.keyCol);
  keyLight.intensity = spec.keyInt;
  keyLight.position.set(...spec.keyPos);
  rimLight.color.setHex(spec.rimCol);
  rimLight.intensity = spec.rimInt;
  rimLight.position.set(...spec.rimPos);
  threeScene.environmentIntensity = spec.envScale ?? 1.0;

  const url = preset.envs?.[envKey];
  if (!url) return;
  if (envCache.has(envKey)) {
    threeScene.environment = envCache.get(envKey);
    return;
  }
  hdrLoader.load(url, tex => {
    tex.mapping = THREE.EquirectangularReflectionMapping;
    const rt = pmrem.fromEquirectangular(tex);
    tex.dispose();
    envCache.set(envKey, rt.texture);
    if (prod.env === envKey && threeScene) {
      threeScene.environment = rt.texture;
      schedule();
    }
  });
}

const LIGHT_MATS = new Set(['mat_bulb', 'mat_opal', 'mat_led']);
const GLASS_MATS = new Set(['mat_crystal', 'mat_sapphire', 'mat_elixir', 'mat_dip_tube']);

function upgradeMaterial(orig, matsByName, aoTex, hasUv1) {
  const name = (orig.name || '').split('.')[0];
  const cacheKey = `${name}|${aoTex && hasUv1 && !GLASS_MATS.has(name) && !LIGHT_MATS.has(name) ? 1 : 0}`;
  if (matsByName.has(cacheKey)) return matsByName.get(cacheKey);
  const pbr = loadPbrSet();
  let m;
  const baseCol = orig.color ? orig.color.clone() : new THREE.Color(0xcccccc);

  if (name === 'mat_leather') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: pbr.leather?.map, normalMap: pbr.leather?.normalMap, normalScale: new THREE.Vector2(0.75, 0.75), roughnessMap: pbr.leather?.roughnessMap, roughness: 1.0, metalness: 0.0, clearcoat: 0.14, clearcoatRoughness: 0.40, envMapIntensity: 0.85 });
  } else if (name === 'mat_linen') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xf0e8dc, map: pbr.linen?.map, normalMap: pbr.linen?.normalMap, normalScale: new THREE.Vector2(0.55, 0.55), roughnessMap: pbr.linen?.roughnessMap, roughness: 1.0, metalness: 0.0, sheen: 0.42, sheenRoughness: 0.68, sheenColor: new THREE.Color(0xffffff), envMapIntensity: 0.78 });
  } else if (name === 'mat_boucle') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xbf6838, map: pbr.boucle?.map, normalMap: pbr.boucle?.normalMap, normalScale: new THREE.Vector2(0.72, 0.72), roughnessMap: pbr.boucle?.roughnessMap, roughness: 1.0, metalness: 0.0, sheen: 0.68, sheenRoughness: 0.56, sheenColor: new THREE.Color(0xffeedd), envMapIntensity: 0.78 });
  } else if (name === 'mat_walnut') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xf2e4d2, map: pbr.walnut?.map, normalMap: pbr.walnut?.normalMap, normalScale: new THREE.Vector2(0.16, 0.16), roughnessMap: pbr.walnut?.roughnessMap, roughness: 1.0, metalness: 0.0, clearcoat: 0.22, clearcoatRoughness: 0.28, envMapIntensity: 0.88 });
  } else if (name === 'mat_marble') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xfaf8f5, map: pbr.marble?.map, normalMap: pbr.marble?.normalMap, normalScale: new THREE.Vector2(0.20, 0.20), roughnessMap: pbr.marble?.roughnessMap, roughness: 1.0, metalness: 0.0, clearcoat: 0.36, clearcoatRoughness: 0.10, envMapIntensity: 0.90 });
  } else if (name === 'mat_knit') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xe6e1da, map: pbr.knit?.map, normalMap: pbr.knit?.normalMap, normalScale: new THREE.Vector2(0.55, 0.55), roughnessMap: pbr.knit?.roughnessMap, roughness: 1.0, metalness: 0.0, sheen: 0.48, sheenRoughness: 0.64, sheenColor: new THREE.Color(0xffffff), envMapIntensity: 0.80 });
  } else if (name === 'mat_brushed') {
    m = new THREE.MeshPhysicalMaterial({ color: baseCol, normalMap: pbr.brushed?.normalMap, normalScale: new THREE.Vector2(0.18, 0.18), roughnessMap: pbr.brushed?.roughnessMap, roughness: 1.0, metalness: 0.95, envMapIntensity: 1.15 });
  } else if (name === 'mat_radial_metal') {
    m = new THREE.MeshPhysicalMaterial({ color: baseCol, normalMap: pbr.radial?.normalMap, normalScale: new THREE.Vector2(0.18, 0.18), roughnessMap: pbr.radial?.roughnessMap, roughness: 1.0, metalness: 0.95, clearcoat: 0.22, clearcoatRoughness: 0.16, envMapIntensity: 1.18 });
  } else if (name === 'mat_dial') {
    m = new THREE.MeshPhysicalMaterial({ color: baseCol, normalMap: pbr.sunburst?.normalMap, normalScale: new THREE.Vector2(0.14, 0.14), roughness: 0.26, metalness: 0.80, clearcoat: 0.48, clearcoatRoughness: 0.06, envMapIntensity: 1.20 });
  } else if (name === 'mat_sapphire') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xf4f9ff, roughness: 0.02, metalness: 0.0, transparent: true, opacity: 0.14, ior: 1.77, reflectivity: 0.95, clearcoat: 1.0, clearcoatRoughness: 0.02, envMapIntensity: 1.25, depthWrite: false });
  } else if (name === 'mat_crystal') {
    // True refractive crystal glass with heavy clear optical response (NOT flat milky opacity!)
    m = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, roughness: 0.018, metalness: 0.0,
      transmission: 0.98, transparent: false, opacity: 1.0,
      ior: 1.52, thickness: 0.65,
      attenuationColor: new THREE.Color(0xf6f9f7), attenuationDistance: 4.5,
      specularIntensity: 1.0, clearcoat: 1.0, clearcoatRoughness: 0.015,
      envMapIntensity: 1.25,
    });
  } else if (name === 'mat_elixir') {
    // Opaque to transmission pass so Three.js refracts the Beer-Lambert amber liquid cleanly inside crystal!
    perfumeElixirMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, map: drawPerfumeElixir(PRODUCTS[4].color[0][1]),
      roughness: 0.04, metalness: 0.06, transparent: false, opacity: 1.0,
      ior: 1.36, clearcoat: 0.65, clearcoatRoughness: 0.05,
      emissive: new THREE.Color(0x000000), emissiveIntensity: 0,
      envMapIntensity: 0.85,
    });
    m = perfumeElixirMat;
  } else if (name === 'mat_label_paper') {
    // Matte cotton-paper printed typographic label (zero plastic shine!)
    const paperRough = makePerfumePaperRoughTex();
    perfumeLabelMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, map: drawPerfumeLabel(brand),
      roughnessMap: paperRough, bumpMap: paperRough, bumpScale: 0.004,
      roughness: 1.0, metalness: 0.0, clearcoat: 0.0,
      emissive: new THREE.Color(0x000000), emissiveIntensity: 0,
      envMapIntensity: 0.65,
    });
    m = perfumeLabelMat;
  } else if (name === 'mat_dip_tube') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xf4f0e8, roughness: 0.25, metalness: 0.0, transparent: false, envMapIntensity: 0.8 });
  } else if (name === 'mat_brass') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xf0be68, metalness: 0.96, roughness: 0.16, envMapIntensity: 1.20 });
  } else if (name === 'mat_chrome' || name === 'mat_diamond_cut') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xecedef, metalness: 0.98, roughness: 0.10, envMapIntensity: 1.22 });
  } else if (name === 'mat_anodized') {
    m = new THREE.MeshPhysicalMaterial({ color: baseCol, metalness: 0.90, roughness: 0.26, clearcoat: 0.35, clearcoatRoughness: 0.14, envMapIntensity: 1.15 });
  } else if (name === 'mat_poly') {
    m = new THREE.MeshPhysicalMaterial({ color: baseCol, metalness: 0.42, roughness: 0.28, clearcoat: 0.44, clearcoatRoughness: 0.14, normalMap: pbr.brushed?.normalMap, normalScale: new THREE.Vector2(0.06, 0.06), envMapIntensity: 1.08 });
  } else if (name === 'mat_enamel') {
    m = new THREE.MeshPhysicalMaterial({ color: baseCol, metalness: 0.04, roughness: 0.20, clearcoat: 0.95, clearcoatRoughness: 0.05, envMapIntensity: 0.78 });
  } else if (name === 'mat_lacquer') {
    m = new THREE.MeshPhysicalMaterial({ color: baseCol, metalness: 0.0, roughness: 0.42, clearcoat: 0.12, clearcoatRoughness: 0.30, envMapIntensity: 0.82 });
  } else if (name === 'mat_cap_lacquer') {
    m = new THREE.MeshPhysicalMaterial({ color: baseCol, metalness: 0.18, roughness: 0.18, clearcoat: 0.95, clearcoatRoughness: 0.04, envMapIntensity: 1.12 });
  } else if (name === 'mat_caliper') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xa80c08, metalness: 0.16, roughness: 0.20, clearcoat: 1.0, clearcoatRoughness: 0.04, envMapIntensity: 1.10 });
  } else if (name === 'mat_blackglass') {
    m = new THREE.MeshPhysicalMaterial({ color: 0x0a0b0f, metalness: 0.15, roughness: 0.06, clearcoat: 0.9, clearcoatRoughness: 0.03, envMapIntensity: 1.18 });
  } else if (name === 'mat_opal') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xf4eee2, roughness: 0.36, metalness: 0.0, emissive: new THREE.Color(0xffb85e), emissiveIntensity: 0.85 });
  } else if (name === 'mat_bulb') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xfff0d0, roughness: 0.22, metalness: 0.0, emissive: new THREE.Color(0xffc068), emissiveIntensity: 2.0 });
  } else if (name === 'mat_led') {
    m = new THREE.MeshStandardMaterial({ color: 0xffe4b8, emissive: new THREE.Color(0xffbe68), emissiveIntensity: 1.8 });
  } else if (name === 'mat_ivory') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xe6ddd0, roughness: 0.56, clearcoat: 0.16, clearcoatRoughness: 0.24, envMapIntensity: 0.82 });
  } else {
    m = new THREE.MeshStandardMaterial({ color: baseCol, metalness: orig.metalness ?? 0.0, roughness: orig.roughness ?? 0.55, envMapIntensity: 0.85 });
  }

  // Strict zero-emissive invariant on EVERY non-light material!
  if (!LIGHT_MATS.has(name) && m.emissive) {
    m.emissive.setHex(0x000000);
    m.emissiveIntensity = 0;
  }

  // Attach Blender Cycles–baked AO map on TEXCOORD_1 (non-glass, non-emissive, non-label)
  if (aoTex && hasUv1 && !GLASS_MATS.has(name) && !LIGHT_MATS.has(name) && name !== 'mat_label_paper') {
    m.aoMap = aoTex;
    m.aoMapIntensity = 0.78;
  }

  m.name = name;
  matsByName.set(cacheKey, m);
  if (!matsByName.has(name)) matsByName.set(name, m);
  return m;
}

function buildBadgeGeometry(ch, mat) {
  const grp = new THREE.Group();
  const paths = (MONO[ch] || MONO.X).split('/');
  for (const path of paths) {
    let prev = null;
    for (let i = 0; i < path.length; i += 2) {
      const x = (parseInt(path[i], 17) / 16 - 0.5) * 0.88;
      const y = (parseInt(path[i + 1], 10) / 9 - 0.5) * 1.06;
      const pt = new THREE.Vector3(x, y, 0);
      if (prev) {
        const dir = pt.clone().sub(prev);
        const len = dir.length();
        if (len > 1e-4) {
          const geo = new THREE.CylinderGeometry(0.042, 0.042, len, 10);
          const mesh = new THREE.Mesh(geo, mat);
          mesh.position.copy(prev).add(pt).multiplyScalar(0.5);
          mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
          grp.add(mesh);
        }
      }
      prev = pt;
    }
  }
  return grp;
}

function attachBadge(entry) {
  // Perfume uses the printed matte cotton-paper typographic label (no 3D stick glyph!)
  if (index === 4) {
    if (badgeMeshGroup) {
      badgeMeshGroup.parent?.remove(badgeMeshGroup);
      badgeMeshGroup = null;
    }
    if (perfumeLabelMat) drawPerfumeLabel(brand);
    return;
  }
  if (!entry?.badgeMount) return;
  if (badgeMeshGroup) {
    badgeMeshGroup.parent?.remove(badgeMeshGroup);
    badgeMeshGroup = null;
  }
  const ch = brand ? letterOf(brand) : 'X';
  const isDarkBadge = index === 0 || index === 2;
  const mat = new THREE.MeshPhysicalMaterial({
    color: isDarkBadge ? 0x22252b : (index === 6 ? 0xdfe4ea : 0xefc06e),
    metalness: 0.96, roughness: 0.16, envMapIntensity: 1.15,
  });
  badgeMeshGroup = buildBadgeGeometry(ch, mat);
  badgeMeshGroup.rotation.x = -PI / 2;
  badgeMeshGroup.name = 'dx_brand_glyph';
  entry.badgeMount.add(badgeMeshGroup);
}

function applyColors() {
  if (!activeEntry) return;
  const c = prod.color[s.c];
  const primary = new THREE.Color(c[1]);
  const secondary = new THREE.Color(c[2]);
  const mats = activeEntry.mats;

  if (index === 0) {
    if (mats.has('mat_anodized')) mats.get('mat_anodized').color.copy(primary);
    if (mats.has('mat_radial_metal')) mats.get('mat_radial_metal').color.copy(primary);
    if (mats.has('mat_knit')) mats.get('mat_knit').color.copy(secondary);
  } else if (index === 1) {
    if (mats.has('mat_enamel')) mats.get('mat_enamel').color.copy(primary);
  } else if (index === 2) {
    if (mats.has('mat_poly')) mats.get('mat_poly').color.copy(primary);
    if (mats.has('mat_trim')) mats.get('mat_trim').color.copy(secondary);
  } else if (index === 3) {
    if (mats.has('mat_dial')) mats.get('mat_dial').color.copy(primary);
    if (mats.has('mat_leather')) mats.get('mat_leather').color.copy(secondary);
  } else if (index === 4) {
    if (perfumeElixirMat) drawPerfumeElixir(c[1]);
    if (mats.has('mat_cap_lacquer')) mats.get('mat_cap_lacquer').color.copy(secondary);
  } else if (index === 5) {
    if (mats.has('mat_linen')) mats.get('mat_linen').color.copy(primary);
    if (mats.has('mat_boucle')) mats.get('mat_boucle').color.copy(secondary);
  } else if (index === 6) {
    if (mats.has('mat_anodized')) mats.get('mat_anodized').color.copy(primary);
    if (mats.has('mat_diamond_cut')) mats.get('mat_diamond_cut').color.copy(secondary);
  } else if (index === 7) {
    if (mats.has('mat_lacquer')) mats.get('mat_lacquer').color.copy(primary);
    if (mats.has('mat_marble')) mats.get('mat_marble').color.copy(s.c === 2 ? new THREE.Color(0xdcdad6) : new THREE.Color(0xffffff));
  }
}

async function loadProductModel(i) {
  if (!initThree() || !gltfLoader) return null;
  if (modelCache.has(i)) return modelCache.get(i);
  const url = preset.models?.[i];
  if (!url) return null;
  const slug = PRODUCTS[i].id;
  const aoTex = loadAoTex(slug);
  const gltf = await gltfLoader.loadAsync(url);
  const root = gltf.scene;
  const mats = new Map();
  const named = {};
  let badgeMount = null;

  root.traverse(obj => {
    if (obj.name) {
      named[obj.name] = obj;
      obj.userData.restPos = obj.position.clone();
      obj.userData.restQuat = obj.quaternion.clone();
      obj.userData.restRot = obj.rotation.clone();
    }
    if (obj.name === 'badge_mount') badgeMount = obj;
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      const hasUv1 = !!obj.geometry?.attributes?.uv1;
      const upgraded = Array.isArray(obj.material)
        ? obj.material.map(mt => upgradeMaterial(mt, mats, aoTex, hasUv1))
        : upgradeMaterial(obj.material, mats, aoTex, hasUv1);
      obj.material = upgraded;
      const mName = (Array.isArray(upgraded) ? upgraded[0]?.name : upgraded?.name) || '';
      if (mName === 'mat_sapphire' || mName === 'mat_crystal') {
        obj.castShadow = false;
        obj.renderOrder = 3;
      } else if (mName === 'mat_elixir' || mName === 'mat_dip_tube') {
        obj.castShadow = false;
        obj.renderOrder = 1;
      }
      // Exclude exterior perfume label & brass frame from glass transmission refraction pass
      if (i === 4 && (obj.name === 'label_frame' || obj.name === 'label_paper' || obj.parent?.name === 'part_label')) {
        const lm = (Array.isArray(obj.material) ? obj.material[0] : obj.material).clone();
        lm.transparent = true;
        lm.opacity = 1.0;
        lm.depthWrite = true;
        obj.material = lm;
        if (mName === 'mat_label_paper') perfumeLabelMat = lm;
        obj.renderOrder = 4;
      }
    }
  });

  // Compute resting bounding box so camera framing is always crisp
  const box = new THREE.Box3().setFromObject(root);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const entry = { root, mats, named, badgeMount, box, center, size };
  modelCache.set(i, entry);
  return entry;
}

// ---- Animation engine (exact rest match when progress === 0 & actions === 0!) ----
function resetNodes(entry) {
  if (!entry) return;
  for (const obj of Object.values(entry.named)) {
    if (obj.userData.restPos) obj.position.copy(obj.userData.restPos);
    if (obj.userData.restQuat) obj.quaternion.copy(obj.userData.restQuat);
  }
}

const tmpE = new THREE.Euler();
const tmpQ = new THREE.Quaternion();
function addRot(obj, rx = 0, ry = 0, rz = 0) {
  if (!obj) return;
  tmpE.set(rx, ry, rz, 'XYZ');
  tmpQ.setFromEuler(tmpE);
  obj.quaternion.copy(obj.userData.restQuat).multiply(tmpQ);
}
function addPos(obj, dx = 0, dy = 0, dz = 0) {
  if (!obj) return;
  obj.position.set(
    obj.userData.restPos.x + dx,
    obj.userData.restPos.y + dy,
    obj.userData.restPos.z + dz
  );
}

function applyPose(entry, k, t, eff, units) {
  if (!entry) return;
  resetNodes(entry);
  const N = entry.named;
  const a = smooth5(t, 0.0, 0.46);
  const b = smooth5(t, 0.14, 0.66);
  const c = smooth5(t, 0.32, 0.86);
  const d = smooth5(t, 0.50, 1.0);

  if (k === 0) {
    // Headphones (Forma 01): splay shells & pads outward symmetrically
    for (const [tag, sgn] of [['L', -1], ['R', 1]]) {
      addPos(N[`part_shell_${tag}`], sgn * 0.88 * a, -0.06 * a, 0);
      addRot(N[`part_shell_${tag}`], 0, sgn * 0.16 * a, 0);
      addPos(N[`part_trim_${tag}`], sgn * 0.52 * b, 0, 0);
      addPos(N[`part_cup_${tag}`], sgn * 0.18 * c, 0, 0);
      addPos(N[`part_driver_${tag}`], -sgn * 0.16 * c, 0, 0);
      addPos(N[`part_pad_${tag}`], -sgn * 0.48 * b, 0.04 * b, 0);
      addRot(N[`part_pad_${tag}`], 0, -sgn * 0.12 * b, 0);
    }
  } else if (k === 1) {
    // Table Lamp (Luma 02): unscrew finial, lift shade, drop diffuser & cord, live toggle spring tug!
    addPos(N.part_finial, 0, 1.25 * a, 0);
    addRot(N.part_finial, 0, 2.8 * a, 0);
    addPos(N.part_shade, 0, 0.92 * b, 0);
    addPos(N.part_diffuser, 0, -0.45 * c, 0);
    addPos(N.part_bulb, 0, 0.24 * d, 0);
    addPos(N.part_cord, 0, -0.45 * c - 0.06 * Math.abs(cordKick), 0);
    addRot(N.part_cord, 0, 0, 0.09 * cordKick);
    // Real practical lamp glow!
    const g = eff;
    if (entry.mats.has('mat_opal')) entry.mats.get('mat_opal').emissiveIntensity = 0.04 + 1.55 * g;
    if (entry.mats.has('mat_bulb')) entry.mats.get('mat_bulb').emissiveIntensity = 0.05 + 3.6 * g;
    if (lampLight) {
      lampLight.intensity = 7.5 * g;
      lampLight.position.set(0, 1.72 + 0.24 * d, 0);
    }
  } else if (k === 2) {
    // Suitcase (Via 03): 2-stage telescoping handle + hinged lid & swinging fabric divider
    addPos(N.part_handle_stage1, 0, 0.44 * eff, 0);
    addPos(N.part_handle_stage2, 0, 0.94 * eff, 0);
    const swing = -2.75 * smooth5(t, 0.08, 0.78);
    addRot(N.part_lid, 0, swing, 0);
    addRot(N.part_divider, 0, swing - 0.35 * d, 0);
    addPos(N.part_divider, 0, 0.08 * d, 0.14 * d);
  } else if (k === 3) {
    // Watch (Tempo 04): adjustable hands, unscrewing crown, live counter-rotating brass gears!
    const hourAng = -TAU * dialValue / 720;
    const minAng = -TAU * dialValue / 60;
    addPos(N.part_bezel, 0, 0, 1.48 * a);
    addPos(N.part_hand_hour, 0, 0, 1.08 * b);
    addRot(N.part_hand_hour, 0, 0, hourAng);
    addPos(N.part_hand_min, 0, 0, 1.08 * b);
    addRot(N.part_hand_min, 0, 0, minAng);
    addPos(N.part_dial, 0, 0, 0.68 * c);
    addPos(N.part_movement, 0, 0, 0.30 * d);
    addPos(N.part_crown, 0.48 * a, 0, 0);
    addRot(N.part_crown, 2.8 * a, 0, 0);
    for (let gi = 0; gi < 3; gi++) {
      const ratio = gi === 1 ? -1.35 : gi === 2 ? 1.15 : 1.0;
      addPos(N[`part_gear_${gi}`], 0, 0, 0.30 * d + 0.04 * d);
      addRot(N[`part_gear_${gi}`], 0, 0, ratio * (d * 2.2 + gearClock * 0.9 * smooth5(t, 0.25, 0.65)));
    }
  } else if (k === 4) {
    // Perfume (Olea 05): smooth quintic cap-off arc onto 3D walnut table + unscrewing exploded stack
    const lift = smooth5(eff, 0.0, 0.34);
    const tx = smooth5(eff, 0.16, 0.76);
    const drop = smooth5(eff, 0.52, 1.0);
    // part_cap bottom rests at y=2.36; subtract (0.56*lift + 2.36) so removed cap lands flush at y=0!
    addPos(N.part_cap, 1.66 * tx, 0.58 * a + 0.56 * lift - 2.91 * drop, 0);
    addRot(N.part_cap, 0, 1.9 * a, 0);
    addPos(N.part_pump, 0, 0.62 * b, 0);
    addPos(N.part_collar, 0, 0.26 * c, 0);
    addPos(N.part_label, 0, 0, 0.58 * d);
    if (capContactMesh) {
      capContactMesh.position.set(1.66 * tx, 0.003, 0);
      capContactMesh.material.opacity = 0.85 * drop * (1 - a);
    }
  } else if (k === 5) {
    // Sofa (Meko 06): chaise extension + sculpted exploded view with tilted throw pillows!
    const extZ = 0.88 * eff;
    addPos(N.part_chaise_leg_L, 0, 0, extZ);
    addPos(N.part_backrest, 0, 0.10 * c, -0.52 * c);
    for (const [tag, sgn] of [['L', -1], ['R', 1]]) {
      const isLeft = tag === 'L';
      addPos(N[`part_scatter_${tag}`], sgn * 0.42 * a, 1.15 * a, 0.40 * a);
      addRot(N[`part_scatter_${tag}`], -0.22 * a, 0, -sgn * 0.16 * a);
      addPos(N[`part_bolster_${tag}`], 0, 0.78 * b, -0.18 * b);
      addPos(N[`part_arm_${tag}`], sgn * 0.62 * c, 0, 0);
      addPos(N[`part_seat_${tag}`], sgn * 0.08 * c, 0.42 * c, 0.32 * c + (isLeft ? extZ : 0));
      addPos(N[`part_support_${tag}`], sgn * 0.08 * d, 0.14 * d, isLeft ? extZ * 0.88 : 0);
      addPos(N[`part_frame_${tag}`], sgn * 0.08 * d, 0, isLeft ? extZ * 0.88 : 0);
    }
  } else if (k === 6) {
    // Alloy Wheel (Rota 07): inertial spin (caliper stays fixed!) + lug bolts unscrewing individually!
    if (N.part_spin_group) addRot(N.part_spin_group, 0, 0, spinValue);
    addPos(N.part_caliper, 0.48 * c, 0.16 * c, -0.62 * d);
    addPos(N.part_rotor, 0, 0, -0.68 * d);
    addPos(N.part_barrel, 0, 0, 0.32 * c);
    addPos(N.part_spokes, 0, 0, 1.02 * b);
    for (let i = 0; i < 5; i++) {
      addPos(N[`part_bolts_${i}`], 0, 0, 1.02 * b + 0.50 * a);
    }
    addPos(N.part_hub, 0, 0, 1.02 * b + 0.88 * a);
    addRot(N.part_hub, 0, 0, 1.3 * a);
  } else if (k === 7) {
    // Kitchen (Lina 08): European soft-close pantry, flaps, drawers, doors + toggleable island & LED!
    const pOpen = Math.max(soft(units?.pantry || 0), smooth5(t, 0.0, 0.29));
    addRot(N.part_pantry, 0, -1.48 * pOpen, 0);
    for (let j = 0; j < 5; j++) {
      const fOpen = Math.max(soft(units?.flap || 0), smooth5(t, 0.12 + j * 0.04, 0.49 + j * 0.04));
      addRot(N[`part_flap_${j}`], -1.68 * fOpen, 0, 0);
    }
    for (let j = 0; j < 6; j++) {
      const dOpen = Math.max(soft(units?.drawer || 0), smooth5(t, 0.36 + j * 0.03, 0.65 + j * 0.03));
      addPos(N[`part_drawer_${j}`], 0, 0, (0.52 - 0.12 * (j % 3)) * dOpen);
    }
    for (let j = 0; j < 4; j++) {
      const sgn = j % 2 ? 1 : -1;
      const cOpen = Math.max(soft(units?.door || 0), smooth5(t, 0.54 + j * 0.025, 0.87 + j * 0.025));
      addRot(N[`part_door_${j}`], 0, sgn * 1.48 * cOpen, 0);
    }
    if (N.part_island) {
      N.part_island.visible = eff > 0.02;
      const sc = 0.001 + 0.999 * eff;
      N.part_island.scale.set(sc, sc, sc);
    }
    if (entry.mats.has('mat_led')) entry.mats.get('mat_led').emissiveIntensity = led ? 1.8 : 0.02;
    if (kitchenLed) kitchenLed.intensity = led ? 1.8 : 0.0;
  }
}

// ---- UI & Control Sync ----
function setBrand() {
  app.style.setProperty('--accent', accent);
  app.classList.toggle('tinted', accent.toLowerCase() !== '#abbee2');
  const [r, g, b] = hexToRgb(accent).map(c => c < 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  app.style.setProperty('--textOn', 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? '#080808' : '#ffffff');
  $('brand').textContent = brand || 'DIGITAL X';
  $('brand').classList.toggle('named', !!brand);
  letter = brand ? letterOf(brand) : 'X';
  if (activeEntry) attachBadge(activeEntry);
  fitBrand();
}
function fitBrand() {
  const node = $('brand');
  node.style.removeProperty?.('font-size');
  if (brand && node.scrollWidth > node.clientWidth) {
    const fs = parseFloat(getComputedStyle(node).fontSize);
    node.style.fontSize = Math.max(12, Math.floor(fs * (node.clientWidth - 6) / node.scrollWidth)) + 'px';
  }
}
function setMarks(on) {
  marked = on;
  $('points').hidden = !on;
  $('markers').setAttribute('aria-pressed', String(on));
  if (!on) closeDetail();
  schedule();
}
function showTour() {
  const a = $('reveal'), slider = $('scrub'), label = $('partTitle');
  const play = drive !== 0;
  const caption = play ? 'Pauziraj' : progress > 0.999 ? (index === 7 ? 'Zatvori' : 'Sastavi') : progress > 0.001 ? 'Nastavi' : prod.tours[0];
  if (caption !== prevCaption) {
    a.querySelector('span').textContent = caption;
    prevCaption = caption;
  }
  a.setAttribute('aria-label', `${caption} · ${prod.name}`);
  a.dataset.state = play ? 'pause' : progress > 0.999 ? 'close' : 'play';
  $('transport').hidden = !(play || progress > 0 || desired > 0);
  label.textContent = prod.tours[progress < 0.32 ? 1 : progress < 0.68 ? 2 : 3];
  slider.value = Math.round(progress * 1000);
  slider.setAttribute('aria-valuetext', `${label.textContent} ${Math.round(progress * 100)}%`);
}
function clearTour() {
  if (tapJob) { clearTimeout(tapJob); tapJob = 0; }
  progress = desired = drive = 0;
  showTour();
}
function prepareTour() {
  if (index === 7) for (const i of parts) { wants[i] = false; $(i).setAttribute('aria-pressed', 'false'); }
  autoplay(false); spinning = velocity = 0; closeDetail(); setMarks(false); goalZoom = 1;
}
function playTour(dir) {
  prepareTour();
  if (reduce.matches) { progress = desired = dir > 0 ? 1 : 0; drive = 0; }
  else { drive = dir; desired = progress; }
  showTour(); schedule();
}
function switchTour() {
  if (drive) { drive = 0; desired = progress; showTour(); schedule(); return; }
  playTour(progress >= 0.999 ? -1 : 1);
}
function seekTour(value, direct = false) {
  prepareTour(); drive = 0; desired = sat(value, 0, 1);
  if (direct || reduce.matches) progress = desired;
  showTour(); schedule();
}
function syncColor() {
  const i = s.c;
  $('colType').textContent = prod.config || 'Boja';
  $('colName').textContent = prod.color[i][0];
  chips.forEach((c, j) => {
    c.setAttribute('aria-pressed', String(i === j));
    c.setAttribute('aria-label', prod.color[j][0]);
    c.style.background = gradient(prod.color[j]);
    c.title = prod.color[j][0];
  });
  applyColors();
  $('status').textContent = `Boja · ${prod.color[i][0]}`;
  schedule();
}
function act() {
  const label = index === 3 ? `Podesi sat · ${timeText()}` : prod.action?.[s.on ? 1 : 0] || '';
  $('action').hidden = !prod.action;
  if (index === 3) $('action').removeAttribute('aria-pressed');
  else $('action').setAttribute('aria-pressed', String(s.on));
  $('action').querySelector('span').textContent = label;
  $('tipAct').textContent = label;
  app.classList.toggle('lit', index === 1 && s.on);
  schedule();
}
function toggle() {
  if (index === 3) {
    $('watchTime').value = timeText();
    openDialog('timeDialog');
    return;
  }
  s.on = !s.on;
  if (index === 1 && !reduce.matches) cordTime = 0.001;
  if (index !== 1) closeDetail();
  act();
  $('status').textContent = prod.action[s.on ? 0 : 1];
}
function setClock(value) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return;
  const [hh, mm] = value.split(':').map(Number);
  clockMinutes = hh * 60 + mm;
  dialValue += 720 * Math.round((clockMinutes - dialValue) / 720);
  $('timeDialog').close();
  act();
  $('status').textContent = `Vrijeme na satu je ${timeText()}`;
}
function autoplay(on) {
  if (fixedView()) on = false;
  if (on) { setMarks(false); spinning = 0; closeDetail(); }
  rotation = on;
  $('play').setAttribute('aria-pressed', String(on));
  $('play').querySelector('span').textContent = on ? 'Zaustavi rotaciju' : 'Pokreni rotaciju';
  schedule();
}
function clearParts() {
  openParts = {}; wants = {};
  parts.forEach(i => $(i).setAttribute('aria-pressed', 'false'));
}
function lampLabel() {
  $('level').querySelector('span').textContent = led ? 'LED •' : 'LED';
  $('level').title = 'Rasvjeta radne ploče';
  $('level').setAttribute('aria-label', led ? 'Ugasi rasvjetu' : 'Upali rasvjetu');
}
function setLevel(j) {
  level = j;
  if (index === 7) { lampLabel(); return; }
  $('level').title = 'Promijeni visinu kamere';
  $('level').querySelector('span').textContent = `${j + 1}/3`;
  $('level').setAttribute('aria-label', `Ugao ${j + 1} od 3. Promijeni visinu kamere`);
}
function closeDetail() {
  if (focusTarget) { goalZoom = 1; focusTarget = 0; $('tip').hidden = true; schedule(); }
}
function showDetail(i) {
  reset(); focusTarget = 1; selected = i; goalZoom = dim.narrow ? 1.48 : 1.62;
  const item = prod.detail[i], tip = $('tip');
  tip.querySelector('h2').textContent = item[0];
  tip.querySelector('p').textContent = item[1];
  tip.hidden = false;
  if (index === 6 && s.on && i === 0) { s.on = false; act(); }
  $('tipAct').hidden = ![null, 1, 0, 1, 0, 1, 1, 1].some((j, k) => k === index && i === j);
  tip.querySelector('button').focus({ preventScroll: true });
  $('status').textContent = item.join('. ');
  schedule();
}
function reset() {
  clearParts(); led = true; clearTour(); setLevel(0);
  closeDetail(); autoplay(false); spinning = 0; goalZoom = 1;
  targetYaw = prod.yaw; targetPitch = prod.pitch;
  schedule();
}
function magnify(factor) {
  goalZoom = sat(goalZoom * factor, 0.72, 2.5);
  schedule();
}

async function pick(i) {
  setLevel(0);
  index = (i + PRODUCTS.length) % PRODUCTS.length;
  prod = PRODUCTS[index];
  s = prefs[index];
  led = true;
  clearParts();
  setLevel(0);
  clearTour();
  autoplay(false);
  drag.clear();
  spinning = velocity = spinVel = spinValue = gearClock = cordTime = cordKick = 0;
  focus = focusTarget = 0;
  selected = -1;
  $('tip').hidden = true;
  dialValue = clockMinutes;
  yaw = targetYaw = prod.yaw;
  pitch = targetPitch = prod.pitch;
  effect = +s.on;
  zoom = goalZoom = 1;

  $('modes').hidden = $('play').hidden = fixedView();
  $('level').hidden = index === 5;
  $('tips').textContent = fixedView() ? 'Dodirnite ili povucite prema gore za pregled dijelova.' : 'Povucite vodoravno za okretanje. Dodirnite za rastavljanje.';
  $('help').querySelector('span').textContent = index === 7 ? 'Dodirnite za otvaranje' : 'Dodirnite za rastavljanje';
  app.dataset.page = String(index);
  app.dataset.mode = 'model';
  $('count').textContent = `0${index + 1}`;
  $('product').textContent = prod.name;
  $('desc').textContent = prod.label;
  $('story').textContent = prod.story;
  document.title = `${prod.name} · ${prod.label} | ${brand || 'Digital X'}`;
  view.setAttribute('aria-label', `${prod.label} — interaktivni 3D model`);
  pts.forEach((p, j) => { p.setAttribute('aria-label', prod.detail[j][0]); p.title = prod.detail[j][0]; });
  links.forEach((a, j) => { a.setAttribute('href', route(j)); if (j === index) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  thumbs.forEach((b, j) => b.setAttribute('aria-pressed', String(index === j)));

  // Ensure WebGL renderer/scene exist BEFORE applying HDR environment & 3D stage!
  if (activeEntry && threeScene) threeScene.remove(activeEntry.root);
  activeEntry = null;
  if (lampLight) lampLight.intensity = 0;
  if (kitchenLed) kitchenLed.intensity = 0;

  syncColor();
  act();
  if (initThree()) {
    applyEnvironment(prod.env);
    buildStudioStage(prod.env, index);
  }

  const wantedIdx = index;
  const entry = await loadProductModel(wantedIdx).catch(() => null);
  if (index !== wantedIdx || !entry) return;
  activeEntry = entry;
  threeScene.add(entry.root);
  applyColors();
  attachBadge(entry);
  resize();
  schedule();
  if (options.get('otvori') === '1' && progress === 0) playTour(1);
}

function go(to) {
  const next = (to + PRODUCTS.length) % PRODUCTS.length;
  if (next === index || embedded) return;
  if (!portable) {
    try { history.pushState(null, '', route(next)); } catch { location.hash = PRODUCTS[next].id; }
  } else location.hash = PRODUCTS[next].id;
  pick(next);
}

function resize() {
  const a = view.getBoundingClientRect(), b = stage.getBoundingClientRect();
  dim = {
    w: a.width || 720, h: a.height || 720,
    left: a.left - b.left, top: a.top - b.top,
    narrow: window.innerWidth ? window.innerWidth <= 620 || (window.innerWidth <= 860 && window.innerHeight >= window.innerWidth) : false,
  };
  if (renderer && camera && dim.w > 1 && dim.h > 1) {
    const ratio = Math.min(window.devicePixelRatio || 1, 2.0);
    renderer.setPixelRatio(ratio);
    renderer.setSize(dim.w, dim.h, false);
    camera.aspect = dim.w / dim.h;
    camera.updateProjectionMatrix();
  }
  fitBrand();
  schedule();
}

function schedule() {
  if (!raf) raf = requestAnimationFrame(tick);
}

const tmpV = new THREE.Vector3();
function tick(now) {
  raf = 0;
  const dt = lastNow ? sat((now - lastNow) / 1000, 0.004, 0.08) : 0.016;
  lastNow = now;
  const modal = !!document.querySelector('dialog[open]');

  let changing = false;
  if (!modal) {
    if (drive) {
      const env = 0.55 + 0.9 * Math.sin(PI * sat(progress, 0.04, 0.96));
      desired = progress = sat(progress + dt * drive * env / (drive > 0 ? 5.4 : 3.6), 0, 1);
      if (progress === 0 || progress === 1) drive = 0;
      showTour();
      changing = drive !== 0;
    } else if (desired !== progress) {
      progress += sat(desired - progress, -dt * 0.92, dt * 0.92);
      if (Math.abs(desired - progress) < 0.00001) progress = desired;
      showTour();
      changing = desired !== progress;
    }
  }

  if (index === 7) {
    for (const i of parts) {
      const a = openParts[i] || 0, b = +!!wants[i];
      openParts[i] = reduce.matches ? b : a + sat(b - a, -dt * 1.15, dt * 1.15);
      if (openParts[i] !== b) changing = true;
    }
  }
  $('units').hidden = index !== 7 || progress > 0 || drive !== 0 || marked;

  const rolling = index === 6 && s.on && !modal;
  if (reduce.matches) {
    spinVel = 0;
    if (rolling) spinValue = (spinValue - dt * 2.0) % TAU;
  } else {
    const tv = rolling ? -2.35 : 0;
    spinVel += (tv - spinVel) * (1 - Math.exp(-dt * (rolling ? 3.8 : 4.5)));
    if (!rolling && Math.abs(spinVel) < 0.005) spinVel = 0;
    if (spinVel) spinValue = (spinValue + spinVel * dt) % TAU;
  }
  const ticking = index === 3 && progress > 0.25 && !modal && !reduce.matches;
  if (ticking) gearClock += dt; else if (progress === 0) gearClock = 0;

  cordKick = 0;
  if (cordTime > 0 && !reduce.matches && !modal) {
    cordTime += dt;
    if (cordTime > 0.75) cordTime = 0;
    else cordKick = Math.exp(-cordTime * 5.5) * Math.sin(cordTime * 18);
  } else if (reduce.matches) cordTime = 0;

  if (rotation && !modal && !fixedView()) targetYaw += dt * 0.62;
  if (fixedView()) { spinning = 0; targetYaw = prod.yaw; targetPitch = prod.pitch; }
  if (spinning) { targetYaw += spinning * dt; spinning *= Math.exp(-dt * 4.8); if (Math.abs(spinning) < 0.012) spinning = 0; }

  const kEase = reduce.matches || drag.size ? 1 : 1 - Math.exp(-dt * 12.5);
  const step = (a, b) => Math.abs(a - b) < 0.0006 ? b : a + (b - a) * kEase;
  yaw = step(yaw, targetYaw);
  pitch = step(pitch, targetPitch);
  zoom = step(zoom, goalZoom);
  dialValue = Math.abs(dialValue - clockMinutes) < 0.04 ? clockMinutes : step(dialValue, clockMinutes);
  if (!reduce.matches && (index === 4 || index === 5 || index === 7)) {
    effect = sat(effect + dt * (s.on ? 1 : -1) * (index === 4 ? 1.15 : 1.9), 0, 1);
  } else effect = step(effect, +s.on);
  focus = step(focus, focusTarget);
  if (focus === 0 && !focusTarget) selected = -1;

  const frameNo = (Math.round((yaw - prod.yaw) * 144 / TAU) % 144 + 144) % 144;
  $('orbitRange').value = frameNo;
  $('readout').textContent = `${Math.round(((yaw - prod.yaw) * 180 / PI % 360 + 360) % 360) % 360}°`;

  if (activeEntry && renderer && camera) {
    applyPose(activeEntry, index, progress, effect, index === 7 ? openParts : null);
    if (contactShadowMesh) {
      contactShadowMesh.material.opacity = (index === 0 ? 0.85 : index === 3 ? 0.90 : 0.78) * (1 - 0.55 * progress);
    }
    const aspectScale = camera.aspect < 0.95 ? sat(0.96 / Math.max(0.55, camera.aspect), 1.0, 1.38) : 1.0;
    const distMult = dim.narrow ? (prod.mDist ?? 1.08) * aspectScale : 1.0;
    const cy = activeEntry.center.y + (progress * 0.25);
    const baseDist = (prod.dist * distMult) / zoom * (1 + progress * (index === 7 ? 0.14 : index === 4 ? 0.30 : 0.24));
    const camPitch = sat(pitch + (fixedView() ? 0 : progress * 0.08), -0.45, 0.95);
    const camYaw = yaw;
    camera.position.set(
      activeEntry.center.x + Math.sin(camYaw) * Math.cos(camPitch) * baseDist,
      cy + Math.sin(camPitch) * baseDist + 0.15,
      Math.cos(camYaw) * Math.cos(camPitch) * baseDist
    );
    // Lift framing slightly on mobile portrait so product sits cleanly below #reveal pill
    const mobileLift = dim.narrow ? 0.085 * activeEntry.size.y : 0;
    const lookY = cy + prod.floorShift * baseDist * 0.55 + mobileLift;
    camera.lookAt(activeEntry.center.x, lookY, 0);
    renderer.render(threeScene, camera);

    // Update hotspot markers
    prod.marks.forEach((mark, i) => {
      const node = pts[i];
      tmpV.set(...mark.p);
      tmpV.project(camera);
      const sx = (tmpV.x * 0.5 + 0.5) * dim.w;
      const sy = (-tmpV.y * 0.5 + 0.5) * dim.h;
      const visible = marked && !focusTarget && focus < 0.08 && tmpV.z < 1 && sx > 16 && sx < dim.w - 16 && sy > 12 && sy < dim.h - 10;
      node.hidden = !visible;
      if (visible) { node.style.left = `${sx + dim.left}px`; node.style.top = `${sy + dim.top}px`; }
    });
  }

  $('plus').disabled = goalZoom >= 2.49;
  $('minus').disabled = goalZoom <= 0.73;

  const moving = changing || rolling || !!spinVel || ticking || cordTime > 0 || dialValue !== clockMinutes ||
    (rotation && !modal) || !!spinning || yaw !== targetYaw || pitch !== targetPitch ||
    zoom !== goalZoom || effect !== +s.on || focus !== focusTarget;
  if (moving) schedule();
}

// ---- Wire Controls ----
$('reveal').onclick = switchTour;
$('rejoin').onclick = () => playTour(-1);
$('scrub').oninput = e => seekTour(Number(e.target.value) / 1000, true);
$('clockForm').onsubmit = e => { e.preventDefault(); setClock($('watchTime').value); };
$('morning').onclick = () => setClock('10:10');
$('afternoon').onclick = () => setClock('16:35');
$('allProducts').onclick = () => openDialog('catalog');
$('back').onclick = () => go(index - 1);
$('next').onclick = () => go(index + 1);
$('action').onclick = $('tipAct').onclick = toggle;
$('play').onclick = () => autoplay(!rotation);
$('reset').onclick = reset;
$('plus').onclick = () => magnify(1.25);
$('minus').onclick = () => magnify(0.8);
$('markers').onclick = () => { if (!marked) reset(); setMarks(!marked); };
pts.forEach((n, i) => n.onclick = () => showDetail(i));
$('tip').querySelector('button').onclick = closeDetail;
chips.forEach((n, i) => n.onclick = () => { s.c = i; syncColor(); });
links.forEach((link, i) => link.onclick = e => { if (!(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) { e.preventDefault(); $('catalog').close(); go(i); } });
thumbs.forEach((btn, i) => {
  const plate = links[i]?.querySelector('img')?.src;
  if (plate) btn.style.backgroundImage = `url("${plate}")`;
  btn.onclick = () => go(i);
});
parts.forEach(i => $(i).onclick = () => {
  clearTour(); closeDetail(); autoplay(false); spinning = 0;
  wants[i] = !wants[i];
  $(i).setAttribute('aria-pressed', String(wants[i]));
  schedule();
});
$('orbitRange').oninput = e => {
  if (fixedView()) return;
  autoplay(false); spinning = 0; closeDetail();
  targetYaw = yaw = prod.yaw + Number(e.target.value) * TAU / 144;
  schedule();
};
$('level').onclick = () => {
  if (index === 5) return;
  if (index === 7) { led = !led; lampLabel(); schedule(); return; }
  closeDetail(); spinning = 0; setLevel((level + 1) % 3);
  targetPitch = [prod.pitch, 0.34, 0.62][level];
  schedule();
};

// Pointer gestures: horizontal drag orbits, vertical drag scrubs explosion, tap toggles explosion
const pinch = () => { const [a, b] = drag.values(); return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
view.addEventListener('wheel', e => {
  e.preventDefault();
  if (!e.shiftKey && !e.ctrlKey) {
    seekTour(desired + sat(e.deltaY * (e.deltaMode === 1 ? 18 : 1) / 950, -0.17, 0.17));
    return;
  }
  magnify(Math.exp(-sat(e.deltaY * (e.deltaMode === 1 ? 18 : 1), -160, 160) * 0.0018));
}, { passive: false });
view.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  if (tapJob) { clearTimeout(tapJob); tapJob = 0; }
  view.setPointerCapture?.(e.pointerId);
  autoplay(false); spinning = velocity = 0;
  const savedZoom = goalZoom; closeDetail(); goalZoom = savedZoom;
  targetYaw = yaw; targetPitch = pitch;
  view.classList.add('grabbing');
  drag.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, moved: 0, t: e.timeStamp });
  if (drag.size === 2) { pinchDist = pinch(); for (const v of drag.values()) v.moved = 50; }
});
view.addEventListener('pointermove', e => {
  const p = drag.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y, dt = Math.max(6, e.timeStamp - p.t);
  p.x = e.clientX; p.y = e.clientY; p.moved += Math.abs(dx) + Math.abs(dy); p.t = e.timeStamp;
  if (drag.size === 2) {
    const d = pinch(); magnify(d / pinchDist); pinchDist = d; velocity = 0;
  } else if (drag.size === 1) {
    if (!p.axis && p.moved >= 4) p.axis = Math.abs(p.y - p.y0) > Math.abs(p.x - p.x0) * 1.35 && !e.shiftKey ? 'scrub' : 'turn';
    if (!p.axis) return;
    if (p.axis === 'scrub') { seekTour(desired - dy / Math.max(130, dim.h * 0.65), true); return; }
    if (fixedView()) return;
    const speed = 4.2 / Math.min(dim.w, dim.h);
    targetYaw -= (p.firstTurn ? dx : p.x - p.x0) * speed;
    p.firstTurn = true;
    velocity = velocity * 0.45 - dx * speed / dt * 550;
    lastMotion = e.timeStamp;
    schedule();
  }
});
function release(e) {
  const p = drag.get(e.pointerId); if (!p) return;
  drag.delete(e.pointerId);
  if (!drag.size) {
    view.classList.remove('grabbing');
    if (e.type === 'pointerup' && !p.axis && p.moved < 7) {
      if (e.timeStamp - lastTap < 320 && lastTap) { reset(); lastTap = 0; }
      else { lastTap = e.timeStamp; tapJob = setTimeout(() => { tapJob = 0; switchTour(); }, 325); }
    } else if (!fixedView() && p.axis === 'turn' && e.type === 'pointerup' && e.timeStamp - lastMotion < 65 && !reduce.matches) {
      spinning = sat(velocity, -3.2, 3.2);
    }
    schedule();
  }
}
for (const nm of ['pointerup', 'pointercancel', 'lostpointercapture']) view.addEventListener(nm, release);
view.addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); switchTour(); return; }
  if (!['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', '+', '=', '-', '0', ' '].includes(e.key)) return;
  e.preventDefault();
  if (e.key === ' ') { fixedView() ? switchTour() : autoplay(!rotation); return; }
  autoplay(false); spinning = 0;
  if (e.key === '0') reset();
  else if (['+', '=', '-'].includes(e.key)) magnify(e.key === '-' ? 0.8 : 1.25);
  else if (fixedView()) seekTour(desired + (['ArrowUp', 'ArrowRight'].includes(e.key) ? 0.1 : -0.1));
  else { closeDetail(); targetYaw += e.key === 'ArrowLeft' ? 0.24 : e.key === 'ArrowRight' ? -0.24 : 0; targetPitch = sat(targetPitch + (e.key === 'ArrowUp' ? -0.18 : e.key === 'ArrowDown' ? 0.18 : 0), -0.4, 0.9); }
  schedule();
});

// Dialogs, Brand, Offer, Fullscreen
function openDialog(id) { $(id).showModal(); schedule(); }
for (const dialog of all('dialog')) {
  dialog.querySelector('.dismiss').onclick = () => dialog.close();
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', schedule);
}
$('help').onclick = $('guide').onclick = $('miniHelp').onclick = () => openDialog('guideDialog');
$('understood').onclick = () => $('guideDialog').close();
$('brand').onclick = $('custom').onclick = () => { $('business').value = brand; $('tint').value = accent; openDialog('brandDialog'); };
function applyBrand() { brand = cleanStr($('business').value); accent = $('tint').value; setBrand(); $('brandDialog').close(); schedule(); }
$('personal').onsubmit = e => { e.preventDefault(); applyBrand(); };
$('clear').onclick = () => { $('business').value = ''; $('tint').value = '#abbee2'; applyBrand(); };
$('save').onclick = () => { $('status').textContent = 'Koristite live link za dijeljenje 3D prikaza.'; };
function compose() {
  const title = `3D prikaz proizvoda · ${prod.name}`;
  const intro = brand ? `Pozdrav Digital X, zanima me 3D prikaz za brend ${brand}.` : 'Pozdrav Digital X, zanima me 3D prikaz proizvoda na mojoj web stranici.';
  const sample = `Sviđa mi se primjer ${prod.name} (${prod.label.toLowerCase()}, ${prod.color[s.c][0].toLowerCase()}).`;
  const msg = [intro, sample, $('idea').value.trim(), 'Možete li mi predložiti način izvedbe, rok i cijenu?'].filter(Boolean).join('\n');
  $('whats').href = `https://wa.me/387644383566?text=${encodeURIComponent(msg)}`;
  $('email').href = `mailto:marketing@digital-x-marketing.com?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(msg)}`;
}
$('offer').onclick = () => {
  $('choice').textContent = `${prod.name} · ${prod.color[s.c][0]}`;
  document.querySelector('.pick i').style.background = gradient(prod.color[s.c]);
  compose(); openDialog('offerDialog');
};
$('idea').addEventListener('input', compose);
let simulatedFull = false;
function fullIcon() {
  const on = !!document.fullscreenElement || !!simulatedFull;
  app.classList.toggle('expanded', on);
  $('full').setAttribute('aria-pressed', String(on));
  $('full').title = on ? 'Izađi iz cijelog ekrana' : 'Preko cijelog ekrana';
  $('full').setAttribute('aria-label', $('full').title);
  resize();
}
$('full').onclick = async () => {
  if (document.fullscreenElement) { await document.exitFullscreen(); return; }
  if (simulatedFull) { simulatedFull = false; fullIcon(); return; }
  try { await document.documentElement.requestFullscreen(); } catch { simulatedFull = true; fullIcon(); }
};
document.addEventListener('fullscreenchange', fullIcon);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
    if (focusTarget) closeDetail();
    else if (simulatedFull) { simulatedFull = false; fullIcon(); }
  }
});
window.addEventListener('popstate', () => { if (routeIndex() !== index) pick(routeIndex()); });
window.addEventListener('hashchange', () => { if (routeIndex() !== index) pick(routeIndex()); });
window.addEventListener('resize', resize);
document.addEventListener('visibilitychange', schedule);
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(resize).observe(view);

// Boot!
setBrand();
pick(routeIndex());
window.__dxStudioState = () => ({ index, slug: prod.id, progress, drive, yaw, pitch, led, rotation, openParts, ready: !!activeEntry });
