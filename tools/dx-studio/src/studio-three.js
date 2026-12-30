// Digital X 3D Studio — Three.js 0.186 PBR Viewer with Nano Banana environments,
// seamless photographic PBR textures, real PCF soft shadows & Blender 5.3 GLBs.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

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
    yaw: -0.58, pitch: 0.14, dist: 6.6, floorShift: 0.02, shadowOp: 0.54,
    tours: ['Rastavi slušalice', 'Vanjske školjke', 'Jastučići i prstenovi', 'Zvučničke jedinice'],
    story: 'Brušeni aluminij i mekana tkanina. Okrenite slušalice i istražite završnu obradu.',
    color: [['Srebro', '#e8e5e2', '#e4e0db', '#f2efec', '#999290'], ['Grafit', '#393a3f', '#494a4f', '#716d70', '#19191b'], ['Bakar', '#b8725a', '#c9a698', '#e9b5a3', '#803e2b']],
    detail: [['Aluminijsko kućište', 'Okrenite slušalice i pogledajte kako svjetlo prelazi preko metalnog ruba i inicijala.'], ['Tekstilna traka', 'Pogledajte uzorak tkanja i šav koji prati luk iznad jastučića.']],
    marks: [{ p: [1.18, 0.84, 0.12], obj: 'cup' }, { p: [0.55, 2.38, 0.25], obj: 'band' }],
  },
  {
    id: 'lampa', name: 'Luma 02', label: 'Stolna lampa', env: 'warm',
    yaw: -0.32, pitch: 0.10, dist: 7.0, floorShift: -0.02, shadowOp: 0.50,
    action: ['Upali lampu', 'Ugasi lampu'],
    tours: ['Rastavi lampu', 'Gornji vijak', 'Sjenilo i difuzor', 'Sijalica i postolje'],
    story: 'Ugasite lampu pa je ponovo upalite. Pratite odsjaj na rebrastom postolju.',
    color: [['Terakota', '#c93c1e', '#fff1df', '#ff764e', '#a82a17'], ['Kadulja', '#6e8d7b', '#ece9da', '#b2cdbc', '#486753'], ['Porculan', '#e8decb', '#f4eacf', '#fffcf3', '#b1a084']],
    detail: [['Zaobljeno sjenilo', 'Ispod sjajne kupole i tankog mesinganog ruba krije se difuzor. Pogledajte ga odozdo.'], ['Prekidač na potez', 'Isprobajte toplo svjetlo i pratite kako se mijenja odsjaj na rebrastom postolju.']],
    marks: [{ p: [-0.65, 2.65, 1.05], obj: 'shade' }, { p: [0.80, 1.08, 0.22], obj: 'pull' }],
  },
  {
    id: 'kofer', name: 'Via 03', label: 'Putni kofer', env: 'airport',
    yaw: -0.52, pitch: 0.12, dist: 7.6, floorShift: 0.04, shadowOp: 0.56,
    action: ['Izvuci ručku', 'Spusti ručku'],
    tours: ['Otvori kofer', 'Otvaranje poklopca', 'Unutrašnje trake', 'Pregrada s patentom'],
    story: 'Okrenite kofer, izvucite ručku i pogledajte spojeve na metalnom kućištu.',
    color: [['Titanij', '#8f9e9d', '#2f3236', '#b8c8c6', '#4c5c59'], ['Ponoć', '#2b4057', '#3d414e', '#5d7796', '#162136'], ['Bronza', '#a1704d', '#9c7c58', '#d4a98c', '#704328']],
    detail: [['Teleskopska ručka', 'Izvucite ručku da vidite oba klizna segmenta. Okrenite kofer za pogled sa stražnje strane.'], ['Rebrasta školjka', 'Pogledajte reljef kućišta, metalnu pločicu i spojeve na bočnim stranama.']],
    marks: [{ p: [-0.30, 3.24, -0.29], obj: 'handle' }, { p: [0.55, 1.72, 0.62], obj: 'shell' }],
  },
  {
    id: 'sat', name: 'Tempo 04', label: 'Ručni sat', env: 'slate',
    yaw: -0.14, pitch: 0.08, dist: 8.6, floorShift: -0.02, shadowOp: 0.58,
    action: ['Podesi sat', 'Podesi sat'], config: 'Brojčanik',
    tours: ['Otkrij mehanizam', 'Krunica i okvir', 'Kazaljke i brojčanik', 'Mehanizam sata'],
    story: 'Zlatno kućište i kožni remen. Odaberite boju brojčanika i namjestite kazaljke.',
    color: [['Žad', '#1b6e5e', '#4b2e23', '#5b9282', '#0c3027'], ['Safir', '#1f4980', '#182b44', '#618fc1', '#0b1730'], ['Oniks', '#2e2e36', '#262528', '#6a6975', '#15151a']],
    detail: [['Brojčanik', 'Namjestite vrijeme i pratite kako se obje kazaljke pomjeraju. Ispod znaka brenda nalazi se manji brojčanik.'], ['Krunica', 'Okrenite sat bočno i pogledajte nazubljenu krunicu s umetkom u boji brojčanika.']],
    marks: [{ p: [-0.42, 1.32, 0.84], obj: 'dial' }, { p: [1.10, 1.75, 0.63], obj: 'crown' }],
  },
  {
    id: 'parfem', name: 'Olea 05', label: 'Parfemska bočica', env: 'warm',
    yaw: -0.28, pitch: 0.10, dist: 6.9, floorShift: -0.02, shadowOp: 0.52,
    action: ['Skini čep', 'Vrati čep'], config: 'Bočica',
    tours: ['Rastavi bočicu', 'Poklopac', 'Raspršivač i grlo', 'Pločica i staklo'],
    story: 'Svjetlo se lomi na rebrastom staklu. Skinite čep i pogledajte raspršivač.',
    color: [['Jantar', '#e89020', '#332622', '#f7c572', '#a8561a'], ['Ruža', '#d9848f', '#f0d2c8', '#f5c3c1', '#b0485b'], ['Smaragd', '#1e917d', '#184235', '#5eb8ac', '#0b5244']],
    detail: [['Rebrasti čep', 'Skinite čep da pregledate raspršivač. Svaka bočica ima drugačiju kombinaciju boje čepa i stakla.'], ['Reljef bočice', 'Okrenite bočicu da pratite odsjaj duž rebara. Na prednjoj pločici možete prikazati inicijal brenda.']],
    marks: [{ p: [0.02, 2.86, 0.44], obj: 'cap' }, { p: [-0.74, 0.72, 0.56], obj: 'flacon' }],
  },
  {
    id: 'sofa', name: 'Meko 06', label: 'Modularna sofa', env: 'interior',
    yaw: -0.20, pitch: 0.11, dist: 7.8, floorShift: 0.02, shadowOp: 0.46, fixed: true,
    action: ['Produži sjedište', 'Skrati sjedište'], config: 'Presvlaka',
    tours: ['Rastavi sofu', 'Ukrasni jastuci', 'Nasloni i sjedišta', 'Drveni okvir i oslonci'],
    story: 'Istražite teksturu presvlake pa produžite jedno sjedište u ležaljku.',
    color: [['Lan', '#e6d8c3', '#b8683a', '#f5e9d4', '#b99c76'], ['Maslina', '#748269', '#e4c9a7', '#a8b499', '#46543d'], ['Cigla', '#b55d43', '#f0d6b8', '#e59775', '#883f2d']],
    detail: [['Presvlake i jastuci', 'Promijenite nijansu presvlake i pogledajte kako se slaže s ukrasnim jastucima.'], ['Ležaljka', 'Produžite lijevo sjedište i pogledajte koliko prostora zauzima ugaona varijanta.']],
    marks: [{ p: [0.64, 1.56, 0.24], obj: 'pillow' }, { p: [-0.78, 0.87, 0.94], obj: 'seat' }],
  },
  {
    id: 'felga', name: 'Rota 07', label: 'Aluminijska felga', env: 'studio',
    yaw: -0.34, pitch: 0.09, dist: 6.7, floorShift: 0.01, shadowOp: 0.56,
    action: ['Zavrti felgu', 'Zaustavi felgu'], config: 'Obrada',
    tours: ['Rastavi felgu', 'Vijci i poklopac', 'Krakovi i obruč', 'Kočioni disk i čeljust'],
    story: 'Zavrtite felgu i pratite odsjaj na pet pari precizno obrađenih krakova.',
    color: [['Grafit', '#6d7480', '#e0e3e8', '#b4b8c2', '#3d4048'], ['Bronza', '#b87f49', '#f2c88f', '#e0b680', '#703f1e'], ['Crna', '#2c2f36', '#949aa6', '#5e6268', '#121318']],
    detail: [['Dvostruki krakovi', 'Pogledajte polirane rubove na pet pari krakova. Zatim isprobajte kako se različite obrade vide u pokretu.'], ['Kočiona čeljust', 'Čeljust ostaje na mjestu dok se felga i disk okreću. Pokrenite felgu i pogledajte kroz otvore.']],
    marks: [{ p: [-0.61, 2.48, 0.46], obj: 'spoke' }, { p: [0.98, 1.92, 0.12], obj: 'brake' }],
  },
  {
    id: 'kuhinja', name: 'Lina 08', label: 'Kuhinja po mjeri', env: 'wall',
    yaw: -0.06, pitch: 0.08, dist: 8.8, floorShift: 0.02, shadowOp: 0.40, fixed: true,
    action: ['Dodaj otok', 'Ukloni otok'], config: 'Fronte',
    tours: ['Otvori kuhinju', 'Ostava i police', 'Ladice', 'Donji ormarići'],
    story: 'Uparite drvo s tri boje fronti i pogledajte kuhinju s otokom i bez njega.',
    color: [['Kadulja', '#7e8969', '#e9dfd0', '#b1beaa', '#576a51'], ['Pijesak', '#dfcab0', '#635f58', '#eedfc9', '#b0926b'], ['Antracit', '#4a4f54', '#faf5ee', '#7c8487', '#262c30']],
    detail: [['Visoki elementi', 'Pogledajte ugradbenu pećnicu i visoki ormar s drvenim frontama.'], ['Radna ploča', 'Boja fronti mijenja se zajedno s radnom pločom. Dodajte otok i uporedite rasporede iz istog ugla.']],
    marks: [{ p: [-1.33, 1.56, 0.14], obj: 'oven' }, { p: [1.11, 1.04, -0.26], obj: 'sink' }],
  },
];

// Environment lighting definitions matching each Nano Banana backdrop
const ENV_LIGHTS = {
  slate:    { hemiSky: 0xd0e2f8, hemiGnd: 0x1a1a1d, hemiInt: 0.55, keyCol: 0xffe4bc, keyInt: 3.1, keyPos: [-5.5, 6.0, 5.0], rimCol: 0x94c2ff, rimInt: 1.7, rimPos: [6.0, 3.8, -3.5] },
  studio:   { hemiSky: 0xe6ecf4, hemiGnd: 0x1e2024, hemiInt: 0.65, keyCol: 0xfbf8f2, keyInt: 2.9, keyPos: [-4.5, 7.5, 5.5], rimCol: 0xaad0ff, rimInt: 1.5, rimPos: [5.5, 4.0, -4.0] },
  warm:     { hemiSky: 0xffe8cc, hemiGnd: 0x3b2416, hemiInt: 0.72, keyCol: 0xffd7a3, keyInt: 3.2, keyPos: [-5.5, 5.8, 4.8], rimCol: 0xffe2be, rimInt: 1.1, rimPos: [5.0, 3.5, -3.0] },
  interior: { hemiSky: 0xfff5e6, hemiGnd: 0x5c4734, hemiInt: 0.92, keyCol: 0xffe8c6, keyInt: 3.0, keyPos: [-6.5, 5.2, 5.2], rimCol: 0xf5e8d6, rimInt: 0.9, rimPos: [5.5, 4.0, -2.5] },
  wall:     { hemiSky: 0xf8f3eb, hemiGnd: 0x62574a, hemiInt: 0.96, keyCol: 0xfff0d8, keyInt: 2.9, keyPos: [6.8, 5.4, 5.0],  rimCol: 0xf0ebe2, rimInt: 0.85, rimPos: [-5.0, 3.6, -2.0] },
  airport:  { hemiSky: 0x9cbbe0, hemiGnd: 0x1b222c, hemiInt: 0.68, keyCol: 0xf2f0eb, keyInt: 2.5, keyPos: [-4.0, 6.5, 6.2], rimCol: 0x76a8e8, rimInt: 1.9, rimPos: [0.0, 3.5, -6.5] },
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
let renderer = null, threeScene = null, camera = null, pmrem = null, gltfLoader = null, texLoader = null;
let floorMesh = null, keyLight = null, rimLight = null, hemiLight = null, lampLight = null, kitchenLed = null;
const envCache = new Map();
const texCache = new Map();
const modelCache = new Map();
let activeEntry = null;
let badgeMeshGroup = null;
let pbrTexturesReady = null;

function initThree() {
  if (renderer) return true;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: view, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    threeScene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34, 1, 0.05, 80);
    pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    gltfLoader = new GLTFLoader();
    texLoader = new THREE.TextureLoader();

    hemiLight = new THREE.HemisphereLight(0xffffff, 0x222222, 0.7);
    threeScene.add(hemiLight);

    keyLight = new THREE.DirectionalLight(0xffffff, 3.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
    keyLight.shadow.radius = 3.2;
    const d = 4.6;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 22;
    threeScene.add(keyLight);

    rimLight = new THREE.DirectionalLight(0xaad0ff, 1.4);
    threeScene.add(rimLight);

    const frontFill = new THREE.DirectionalLight(0xf6f8fc, 1.15);
    frontFill.position.set(1.8, 2.2, 6.5);
    threeScene.add(frontFill);

    // Real dynamic practical lights
    lampLight = new THREE.PointLight(0xffaa52, 0, 7.5, 1.5);
    lampLight.position.set(0, 1.72, 0);
    threeScene.add(lampLight);

    kitchenLed = new THREE.PointLight(0xffc078, 0, 6.5, 1.4);
    kitchenLed.position.set(0.6, 1.56, 0.05);
    threeScene.add(kitchenLed);

    // Grounded 3D shadow catcher plane at Y = 0 (exact resting bottom of every Blender GLB!)
    const floorGeo = new THREE.PlaneGeometry(24, 24);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.48, transparent: true, color: 0x050608 });
    floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -PI / 2;
    floorMesh.position.y = 0.0;
    floorMesh.receiveShadow = true;
    threeScene.add(floorMesh);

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
  if (!threeScene || !pmrem || !texLoader) return;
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
  floorMesh.material.opacity = prod.shadowOp;

  const url = preset.envs?.[envKey];
  if (!url) return;
  if (envCache.has(envKey)) {
    threeScene.environment = envCache.get(envKey);
    return;
  }
  texLoader.load(url, tex => {
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    const rt = pmrem.fromEquirectangular(tex);
    tex.dispose();
    envCache.set(envKey, rt.texture);
    if (prod.env === envKey && threeScene) {
      threeScene.environment = rt.texture;
      schedule();
    }
  });
}

function upgradeMaterial(orig, matsByName) {
  const name = (orig.name || '').split('.')[0];
  if (matsByName.has(name)) return matsByName.get(name);
  const pbr = loadPbrSet();
  let m;
  const baseCol = orig.color ? orig.color.clone() : new THREE.Color(0xcccccc);

  if (name === 'mat_leather') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: pbr.leather?.map, normalMap: pbr.leather?.normalMap, normalScale: new THREE.Vector2(0.85, 0.85), roughnessMap: pbr.leather?.roughnessMap, roughness: 1.0, metalness: 0.0, clearcoat: 0.16, clearcoatRoughness: 0.36 });
  } else if (name === 'mat_linen') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xf4ede2, map: pbr.linen?.map, normalMap: pbr.linen?.normalMap, normalScale: new THREE.Vector2(0.85, 0.85), roughnessMap: pbr.linen?.roughnessMap, roughness: 1.0, metalness: 0.0, sheen: 0.55, sheenRoughness: 0.62, sheenColor: new THREE.Color(0xffffff) });
  } else if (name === 'mat_boucle') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xbf6838, map: pbr.boucle?.map, normalMap: pbr.boucle?.normalMap, normalScale: new THREE.Vector2(1.0, 1.0), roughnessMap: pbr.boucle?.roughnessMap, roughness: 1.0, metalness: 0.0, sheen: 0.85, sheenRoughness: 0.48, sheenColor: new THREE.Color(0xffeedd) });
  } else if (name === 'mat_walnut') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xfaf0e2, map: pbr.walnut?.map, normalMap: pbr.walnut?.normalMap, normalScale: new THREE.Vector2(0.16, 0.16), roughnessMap: pbr.walnut?.roughnessMap, roughness: 1.0, metalness: 0.0, clearcoat: 0.24, clearcoatRoughness: 0.26, envMapIntensity: 1.1 });
  } else if (name === 'mat_marble') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: pbr.marble?.map, normalMap: pbr.marble?.normalMap, normalScale: new THREE.Vector2(0.26, 0.26), roughnessMap: pbr.marble?.roughnessMap, roughness: 1.0, metalness: 0.0, clearcoat: 0.44, clearcoatRoughness: 0.08 });
  } else if (name === 'mat_knit') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xf0ece6, map: pbr.knit?.map, normalMap: pbr.knit?.normalMap, normalScale: new THREE.Vector2(0.72, 0.72), roughnessMap: pbr.knit?.roughnessMap, roughness: 1.0, metalness: 0.0, sheen: 0.68, sheenRoughness: 0.56, sheenColor: new THREE.Color(0xffffff) });
  } else if (name === 'mat_brushed') {
    m = new THREE.MeshPhysicalMaterial({ color: baseCol, normalMap: pbr.brushed?.normalMap, normalScale: new THREE.Vector2(0.20, 0.20), roughnessMap: pbr.brushed?.roughnessMap, roughness: 1.0, metalness: 0.94, envMapIntensity: 1.9 });
  } else if (name === 'mat_radial_metal') {
    m = new THREE.MeshPhysicalMaterial({ color: baseCol, normalMap: pbr.radial?.normalMap, normalScale: new THREE.Vector2(0.22, 0.22), roughnessMap: pbr.radial?.roughnessMap, roughness: 1.0, metalness: 0.94, clearcoat: 0.26, clearcoatRoughness: 0.14, envMapIntensity: 2.0 });
  } else if (name === 'mat_dial') {
    m = new THREE.MeshPhysicalMaterial({ color: baseCol, normalMap: pbr.sunburst?.normalMap, normalScale: new THREE.Vector2(0.18, 0.18), roughness: 0.28, metalness: 0.76, clearcoat: 0.52, clearcoatRoughness: 0.05, envMapIntensity: 2.2 });
  } else if (name === 'mat_sapphire') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xe6f2ff, roughness: 0.02, metalness: 0.0, transparent: true, opacity: 0.18, ior: 1.77, reflectivity: 0.95, clearcoat: 1.0, clearcoatRoughness: 0.02, envMapIntensity: 2.4, depthWrite: false });
  } else if (name === 'mat_crystal') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xf4f9ff, roughness: 0.03, metalness: 0.0, transparent: true, opacity: 0.24, ior: 1.54, reflectivity: 1.0, clearcoat: 1.0, clearcoatRoughness: 0.02, envMapIntensity: 2.6, depthWrite: false, side: THREE.DoubleSide });
  } else if (name === 'mat_elixir') {
    m = new THREE.MeshPhysicalMaterial({ color: baseCol, roughness: 0.05, metalness: 0.0, transparent: true, opacity: 0.68, ior: 1.36, clearcoat: 0.65, clearcoatRoughness: 0.06, emissive: baseCol.clone().multiplyScalar(0.32), envMapIntensity: 1.8, depthWrite: false });
  } else if (name === 'mat_dip_tube') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xfbf8f2, roughness: 0.22, transparent: true, opacity: 0.58, depthWrite: false });
  } else if (name === 'mat_brass') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xf6c46e, metalness: 0.96, roughness: 0.16, envMapIntensity: 2.1 });
  } else if (name === 'mat_chrome' || name === 'mat_diamond_cut') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xf0f2f5, metalness: 0.98, roughness: 0.09, envMapIntensity: 2.2 });
  } else if (name === 'mat_anodized') {
    m = new THREE.MeshPhysicalMaterial({ color: baseCol, metalness: 0.88, roughness: 0.26, clearcoat: 0.48, clearcoatRoughness: 0.11, envMapIntensity: 2.0 });
  } else if (name === 'mat_poly') {
    m = new THREE.MeshPhysicalMaterial({ color: baseCol, metalness: 0.36, roughness: 0.28, clearcoat: 0.50, clearcoatRoughness: 0.14, normalMap: pbr.brushed?.normalMap, normalScale: new THREE.Vector2(0.06, 0.06), envMapIntensity: 1.65 });
  } else if (name === 'mat_enamel') {
    m = new THREE.MeshPhysicalMaterial({ color: baseCol, metalness: 0.04, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.04, envMapIntensity: 1.3 });
  } else if (name === 'mat_lacquer') {
    m = new THREE.MeshPhysicalMaterial({ color: baseCol, metalness: 0.0, roughness: 0.38, clearcoat: 0.16, clearcoatRoughness: 0.26, envMapIntensity: 1.0 });
  } else if (name === 'mat_cap_lacquer') {
    m = new THREE.MeshPhysicalMaterial({ color: baseCol, metalness: 0.18, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.04, envMapIntensity: 1.35 });
  } else if (name === 'mat_caliper') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xb80e0a, metalness: 0.18, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.03, envMapIntensity: 1.4 });
  } else if (name === 'mat_blackglass') {
    m = new THREE.MeshPhysicalMaterial({ color: 0x0b0c10, metalness: 0.15, roughness: 0.06, clearcoat: 0.9, clearcoatRoughness: 0.03, envMapIntensity: 1.6 });
  } else if (name === 'mat_opal') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xf4eee2, roughness: 0.36, metalness: 0.0, emissive: new THREE.Color(0xffb85e), emissiveIntensity: 0.9 });
  } else if (name === 'mat_bulb') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xfff0d0, roughness: 0.22, metalness: 0.0, emissive: new THREE.Color(0xffc068), emissiveIntensity: 2.2 });
  } else if (name === 'mat_led') {
    m = new THREE.MeshStandardMaterial({ color: 0xffe4b8, emissive: new THREE.Color(0xffbe68), emissiveIntensity: 2.0 });
  } else if (name === 'mat_ivory') {
    m = new THREE.MeshPhysicalMaterial({ color: 0xede5d6, roughness: 0.50, clearcoat: 0.25, clearcoatRoughness: 0.18 });
  } else {
    m = new THREE.MeshStandardMaterial({ color: baseCol, metalness: orig.metalness ?? 0.0, roughness: orig.roughness ?? 0.55 });
  }
  m.name = name;
  matsByName.set(name, m);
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
  if (!entry?.badgeMount) return;
  if (badgeMeshGroup) {
    badgeMeshGroup.parent?.remove(badgeMeshGroup);
    badgeMeshGroup = null;
  }
  const ch = brand ? letterOf(brand) : 'X';
  const isDarkBadge = index === 0 || index === 2;
  const mat = new THREE.MeshPhysicalMaterial({
    color: isDarkBadge ? 0x22252b : (index === 6 ? 0xdfe4ea : 0xefc06e),
    metalness: 0.96, roughness: 0.16, envMapIntensity: 1.5,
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
    if (mats.has('mat_elixir')) {
      mats.get('mat_elixir').color.copy(primary);
      mats.get('mat_elixir').emissive.copy(primary).multiplyScalar(0.22);
    }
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
      const upgraded = Array.isArray(obj.material)
        ? obj.material.map(mt => upgradeMaterial(mt, mats))
        : upgradeMaterial(obj.material, mats);
      obj.material = upgraded;
      const mName = (Array.isArray(upgraded) ? upgraded[0]?.name : upgraded?.name) || '';
      if (mName === 'mat_sapphire' || mName === 'mat_crystal') {
        obj.castShadow = false;
        obj.renderOrder = 3;
      } else if (mName === 'mat_elixir' || mName === 'mat_dip_tube') {
        obj.castShadow = false;
        obj.renderOrder = 1;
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
      lampLight.intensity = 10.5 * g;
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
    // Perfume (Olea 05): smooth quintic cap-off arc + unscrewing exploded stack
    const lift = smooth5(eff, 0.0, 0.34);
    const tx = smooth5(eff, 0.16, 0.76);
    const drop = smooth5(eff, 0.52, 1.0);
    addPos(N.part_cap, 1.72 * tx, 1.05 * a + 0.56 * lift - 2.98 * drop, 0);
    addRot(N.part_cap, 0, 1.9 * a, 0);
    addPos(N.part_pump, 0, 0.62 * b, 0);
    addPos(N.part_collar, 0, 0.26 * c, 0);
    addPos(N.part_label, 0, 0, 0.58 * d);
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
    if (entry.mats.has('mat_led')) entry.mats.get('mat_led').emissiveIntensity = led ? 2.2 : 0.02;
    if (kitchenLed) kitchenLed.intensity = led ? 5.2 : 0.0;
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

  // Swap backdrop & environment map
  const bgUrl = preset.backdrops?.[prod.env];
  if (bgUrl) stage.style.setProperty('--backdrop', `url("${bgUrl}")`);
  if (activeEntry && threeScene) threeScene.remove(activeEntry.root);
  activeEntry = null;
  if (lampLight) lampLight.intensity = 0;
  if (kitchenLed) kitchenLed.intensity = 0;

  syncColor();
  act();
  applyEnvironment(prod.env);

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
    const cy = activeEntry.center.y + (progress * 0.25);
    const baseDist = prod.dist / zoom * (1 + progress * (index === 7 ? 0.14 : 0.24));
    const camPitch = sat(pitch + (fixedView() ? 0 : progress * 0.08), -0.45, 0.95);
    const camYaw = yaw;
    camera.position.set(
      activeEntry.center.x + Math.sin(camYaw) * Math.cos(camPitch) * baseDist,
      cy + Math.sin(camPitch) * baseDist + 0.15,
      Math.cos(camYaw) * Math.cos(camPitch) * baseDist
    );
    const lookY = cy + prod.floorShift * baseDist * 0.55;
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
