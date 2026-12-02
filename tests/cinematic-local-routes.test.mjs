import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const site = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => readFileSync(resolve(site, relative), "utf8");
const origin = "https://digital-x-marketing.com";
const mirroredRoutes = [
  {
    slug: "cinematic-hotel",
    title: "HALCYON — A Glass and Travertine Estate",
    mediaReference: "assets/film/arrival.mp4",
    mediaFile: "assets/film/arrival.mp4",
  },
  {
    slug: "cinematic-watch",
    title: "AURUM & NOIR — Eclipse",
    mediaReference: "watch/desktop/frame_%03d.webp",
    mediaFile: "media/watch/desktop/frame_000.webp",
  },
  {
    slug: "cinematic-penthouse",
    title: "THE MERIDIAN — Sixty floors above everything",
    mediaReference: "assets/tour/manifest.json",
    mediaFile: "assets/tour/manifest.json",
  },
  {
    slug: "cinematic-clothes",
    title: "ONYX SUPPLY — MIDNIGHT DROP",
    mediaReference: "assets/videos/cloth-4.mp4",
    mediaFile: "assets/videos/cloth-4.mp4",
  },
  {
    slug: "cinematic-deepsea",
    title: "ABYSSAL — Descend Aboard the EREBUS",
    mediaReference: "frames/f_",
    mediaFile: "frames/f_0001.jpg",
  },
];

function entryRuntime(slug) {
  const html = read(`${slug}/index.html`);
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)];
  const entries = scripts.map(([, src]) => new URL(src, `${origin}/${slug}/`))
    .filter(url => url.origin === origin && url.pathname.startsWith(`/${slug}/`));
  assert.equal(entries.length, 1, `${slug} must load its local entry script`);
  return read(entries[0].pathname.slice(1));
}

test("all five cinematic demos ship their local entry scripts and media", () => {
  for (const { slug, title, mediaReference, mediaFile } of mirroredRoutes) {
    assert.ok(read(`${slug}/index.html`).includes(`<title>${title}</title>`), slug);
    const runtime = entryRuntime(slug);
    assert.ok(runtime.includes(mediaReference), `${slug} runtime must reference ${mediaReference}`);
    assert.ok(!runtime.includes("digital-x-pi.vercel.app"), slug);
    assert.ok(statSync(resolve(site, slug, mediaFile)).size > 0, `${slug}/${mediaFile}`);
  }

  for (const file of [
    "cinematic-shared/lenis.css",
    "cinematic-shared/lenis.min.js",
    "cinematic-shared/scroll-cinematic.css",
    "cinematic-shared/scroll-cinematic.js",
  ]) {
    assert.ok(read(file).length > 0, file);
  }
});

test("VANTA ships its local cinematic page and contiguous frame set", () => {
  const html = read("cinematic-vanta/index.html");
  const runtime = read("cinematic-vanta/app.js");

  assert.match(html, /<canvas id="drive"/);
  assert.match(html, /href="https:\/\/digital-x-marketing\.com\/cinematic-vanta\/"/);
  assert.match(html, /rel="preload" as="image" href="\/assets\/primjeri\/vanta\/frames\/frame_001\.jpg"/);
  assert.match(html, /rel="preload" as="image" href="\/assets\/primjeri\/vanta\/hero\.jpg"/);
  assert.match(html, /src="\/cinematic-vanta\/app\.js"/);

  // Scroll-driven frames resolve to the local, self-hosted asset directory.
  assert.match(runtime, /const FRAME_COUNT = 361;/);
  assert.match(runtime, /\/assets\/primjeri\/vanta\/frames\/frame_/);
  assert.match(runtime, /HERO_SRC\s+=\s+"\/assets\/primjeri\/vanta\/hero\.jpg"/);
  // Frame-rate independent easing preserves the original 6% step at 60 Hz.
  assert.match(runtime, /reduce \? 1 : 1 - Math\.pow\(0\.94, dt \* 60\)/);
  assert.match(runtime, /smoothProg \+= Math\.sign\(gap\) \* Math\.min\(step, cap\)/);

  const expected = Array.from({ length: 361 }, (_, index) => `frame_${String(index + 1).padStart(3, "0")}.jpg`);
  const frames = readdirSync(resolve(site, "assets/primjeri/vanta/frames"))
    .filter((name) => name.endsWith(".jpg"))
    .sort();
  assert.deepEqual(frames, expected);
});

test("Dentist ships its local semantic landing page and cinematic runtime", () => {
  const html = read("cinematic-dentist/index.html");
  const runtime = read("js/cinematic-dentist.js");

  assert.match(html, /<main id="top">/);
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.match(html, /<canvas id="heroCanvas">/);
  assert.match(html, /rel="preload" as="image" href="\/media\/frames\/dentist\/hero_001\.jpg"/);
  assert.match(html, /href="\/css\/cinematic-dentist\.css"/);
  for (const film of ["builder", "closer"]) {
    assert.match(html, new RegExp(`<video[^>]+src="/assets/primjeri/dentist/${film}\\.mp4"[^>]+poster="/assets/primjeri/dentist/${film}_poster\\.jpg"`));
  }
  assert.match(html, /src="\/js\/cinematic-dentist\.js"/);
  assert.doesNotMatch(html, /src="\/js\/(?:cinema|cine-hero|cinematic-scroll)\.js"/);

  // Runtime scrubs a preloaded frame sequence from the local media directory.
  assert.match(runtime, /const FRAME_COUNT = 192;/);
  assert.match(runtime, /\/media\/frames\/dentist\/hero_/);
  assert.match(runtime, /gsap\.registerPlugin\(ScrollTrigger\)/);

  const expected = Array.from({ length: 192 }, (_, index) => `hero_${String(index + 1).padStart(3, "0")}.jpg`);
  const frames = readdirSync(resolve(site, "media/frames/dentist"))
    .filter((name) => name.endsWith(".jpg"))
    .sort();
  assert.deepEqual(frames, expected);
});

test("Vercel leaves every cinematic on its local route source", () => {
  const config = JSON.parse(read("vercel.json"));
  // /cinematic-digiritalx/ was a typo in the route name; it 301s to the correct
  // local route and is the one cinematic redirect this guard allows.
  const typoRedirect = /^\/(?:en\/|de\/)?cinematic-digiritalx(?:\/(?::path\+)?)?$/;
  const cinematicRedirects = config.redirects
    .filter(({ source }) => source.startsWith("/cinematic-"))
    .filter(({ source }) => !typoRedirect.test(source));
  const dentistAssetRedirects = config.redirects.filter(({ source }) => source.startsWith("/assets/primjeri/dentist"));
  const cinematicRewrites = config.rewrites.filter(({ source }) => source.startsWith("/cinematic-"));

  assert.deepEqual(cinematicRedirects, []);
  const typoRedirects = config.redirects.filter(({ source }) => typoRedirect.test(source));
  // Bare, trailing-slash and deep paths, in all three locales.
  assert.equal(typoRedirects.length, 9);
  for (const redirect of typoRedirects) {
    assert.ok(redirect.destination.includes("/cinematic-digitalx/"), redirect.source);
    assert.equal(redirect.statusCode, 301);
  }
  assert.deepEqual(dentistAssetRedirects, []);
  assert.deepEqual(cinematicRewrites, []);
});

test("reference media origin is narrowly allowlisted for cinematic assets", () => {
  const config = JSON.parse(read("vercel.json"));
  const globalHeaders = config.headers.find(({ source }) => source === "/(.*)");
  const csp = globalHeaders?.headers.find(({ key }) => key === "Content-Security-Policy")?.value;

  assert.ok(csp, "missing global CSP");
  assert.match(csp, /media-src 'self' https:\/\/digital-x-pi\.vercel\.app blob: data:/);
  assert.match(csp, /connect-src 'self' https:\/\/digital-x-pi\.vercel\.app /);
});

test("Dentist and VANTA cinematic media receive route-scoped cache headers", () => {
  const config = JSON.parse(read("vercel.json"));
  const headerSources = config.headers.map(({ source }) => source);

  assert.ok(headerSources.includes("/media/frames/dentist/(.*)"));
  assert.ok(headerSources.includes("/assets/primjeri/dentist/(.*)"));
  assert.ok(headerSources.includes("/assets/primjeri/vanta/(.*)"));
  assert.ok(headerSources.includes("/cinematic-shared/(.*)"));
  for (const source of [
    "/media/frames/dentist/(.*)",
    "/assets/primjeri/dentist/(.*)",
    "/assets/primjeri/vanta/(.*)",
  ]) {
    const value = config.headers
      .find((entry) => entry.source === source)
      ?.headers.find(({ key }) => key === "Cache-Control")?.value;
    assert.equal(value, "public, max-age=31536000, immutable", source);
  }

  const sharedValue = config.headers
    .find((entry) => entry.source === "/cinematic-shared/(.*)")
    ?.headers.find(({ key }) => key === "Cache-Control")?.value;
  assert.equal(
    sharedValue,
    "public, max-age=86400, stale-while-revalidate=604800",
    "shared assets use stable filenames and must remain revalidatable",
  );
});

test("cinematics share lifecycle performance controls and art-directed hero copy", () => {
  const sharedScript = read("cinematic-shared/performance.js");
  const sharedStyles = read("cinematic-shared/performance.css");

  assert.match(sharedScript, /IntersectionObserver/);
  assert.match(sharedScript, /visibilitychange/);
  assert.match(sharedScript, /video\[data-src\]/);
  assert.match(sharedStyles, /data-cinematic="clothes"[^}]+hero__content/s);
  assert.match(sharedStyles, /data-cinematic="dentist"[^}]+hero__type/s);
  assert.match(sharedStyles, /data-cinematic="watch"[^}]+cine__loader/s);

  for (const route of ["hotel", "watch", "penthouse", "clothes", "deepsea", "dentist", "vanta"]) {
    const html = read(`cinematic-${route}/index.html`);
    assert.match(html, new RegExp(`<body data-cinematic="${route}">`), route);
    assert.match(html, /href="\/cinematic-shared\/performance\.css"/, route);
  }

  for (const route of ["clothes", "deepsea", "dentist", "vanta"]) {
    assert.match(read(`cinematic-${route}/index.html`), /src="\/cinematic-shared\/performance\.js"/, route);
  }
});

test("frame sequence engines use bounded preload and visibility-aware animation", () => {
  const shared = read("cinematic-shared/scroll-cinematic.js");
  const dentist = read("js/cinematic-dentist.js");
  const vanta = read("cinematic-vanta/app.js");
  const watch = entryRuntime("cinematic-watch");

  // Smoothing is per-section now; the shared default it falls back to is unchanged.
  assert.match(shared, /Number\.isFinite\(section\.lerp\) \? section\.lerp : 0\.085/);
  assert.match(shared, /section\.progress \+ Math\.sign\(delta\) \* Math\.min\(step, cap\)/);
  assert.match(shared, /document\.hidden\) stopLoop\(\)/);
  assert.match(dentist, /const concurrency = Math\.min\(8/);
  assert.match(dentist, /index === lastDrawnFrame/);
  assert.match(vanta, /function stopRaf\(\)/);
  assert.match(vanta, /lastHud/);
  assert.match(watch, /this\.mobile\?4:8/);
  assert.ok(watch.includes('className:"cine__loader"') && watch.includes('"data-active"'), "watch load progress");
});
