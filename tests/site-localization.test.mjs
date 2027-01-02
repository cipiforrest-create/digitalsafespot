import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cleanPathForLegacy } from "../lib/service-seo.mjs";

const site = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const origin = "https://digital-x-marketing.com";
// This suite covers the hand-maintained Bosnian pages whose EN/DE copies live in /en/ and /de/ of the repo.
// Generated output is localized at build time and checked against public/ by other suites, so it is skipped:
// public/ (build output), dot directories (.concierge build cache), ai-concierge-preview/ and concierge/
// (preview app and its sources), and the generator-owned sections from concierge/znanje/build.mjs and
// concierge/publish.mjs (znanje, industrije, usluge, projekti, tim, uredjivacka-politika, cinjenice, pojmovnik, and the Bosnian-only 3d-proizvodi).
// tools/ (render scripts and design prototypes) is never published (see excluded in concierge/build.mjs).
// Single-language cinematic demos are skipped as well (cinematic-digitalx has EN/DE copies and stays in scope).
const excludedDirectories = new Set([
  "en", "de", "_preview", "tests", "tools", "seo-intelligence", "node_modules", "public", "ai-concierge-preview", "concierge",
  "znanje", "industrije", "usluge", "projekti", "tim", "uredjivacka-politika", "cinjenice", "pojmovnik", "3d-proizvodi",
  "cinematic-clothes", "cinematic-deepsea", "cinematic-dentist", "cinematic-hotel", "cinematic-penthouse", "cinematic-vanta", "cinematic-watch",
  "cinematic-kodent", "cinematic-perfume", "cinematic-sneakers",
  // Keeps its EN/DE copies in its own folder (/cinematic-journey/en/, /de/); concierge/tests/journey.test.ts checks them.
  "cinematic-journey",
]);
// google-business-profile.html is the source of the middleware-served /usluge/google-business-profile/ (Bosnian only).
const excludedFiles = new Set(["404.html", "audit.html", "hvala.html", "shop/product.html", "shop/category.html", "google-business-profile.html"]);

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory() && (excludedDirectories.has(entry.name) || entry.name.startsWith("."))) return [];
    const absolute = join(directory, entry.name);
    return entry.isDirectory() ? walk(absolute) : [absolute];
  });
}

const sources = walk(site)
  .filter((path) => path.endsWith(".html"))
  .map((path) => relative(site, path).replaceAll("\\", "/"))
  .filter((path) => !excludedFiles.has(path));

function routeFor(file) {
  if (file === "index.html") return "/";
  return file.endsWith("/index.html") ? `/${file.slice(0, -"index.html".length)}` : `/${file}`;
}

test("every public Bosnian document has English and German variants", () => {
  assert.equal(sources.length, 49);
  for (const source of sources) {
    for (const lang of ["en", "de"]) {
      assert.ok(existsSync(join(site, lang, source)), `${lang}/${source}`);
    }
  }
});

test("localized pages have language, self-canonical, reciprocal hreflang and switcher", () => {
  for (const source of sources) {
    const route = routeFor(source);
    for (const lang of ["en", "de"]) {
      const file = `${lang}/${source}`;
      const html = readFileSync(join(site, file), "utf8");
      const localized = route === "/" ? `/${lang}/` : `/${lang}${route}`;
      assert.match(html, new RegExp(`<html[^>]+lang=["']${lang}["']`), file);
      assert.ok(html.includes(`rel="canonical" href="${origin}${localized}"`) || html.includes(`href="${origin}${localized}" rel="canonical"`), `${file}: canonical`);
      // The Bosnian alternate may be the legacy URL or the clean service URL it moved to
      // (landing-web.html -> /usluge/izrada-web-stranica/). EN/DE landing-ai/-seo redirect to /en|de/usluge/ themselves.
      const bsTargets = [route, cleanPathForLegacy(route)].filter(Boolean);
      assert.ok(html.includes('hreflang="bs"') && bsTargets.some((target) => html.includes(`${origin}${target}"`)), `${file}: bs`);
      for (const [code, target] of [["en", route === "/" ? "/en/" : `/en${route}`], ["de", route === "/" ? "/de/" : `/de${route}`]]) {
        assert.ok(html.includes(`hreflang="${code}"`) && html.includes(`${origin}${target}`), `${file}: ${code}`);
      }
      assert.match(html, /class="language-switcher"/, `${file}: switcher`);
    }
  }
});

test("localized page links stay in the current locale", () => {
  const pageRoute = /^(?:\/|https:\/\/digital-x-marketing\.com\/)(?!assets\/|css\/|js\/|api\/|_vercel\/)(?!en\/|de\/)(?:[^"'#?]+\.html|(?:blog|shop|primjeri-web-stranica)\/)/;
  for (const source of sources.filter((file) => file !== "index.html")) {
    for (const lang of ["en", "de"]) {
      const file = `${lang}/${source}`;
      const html = readFileSync(join(site, file), "utf8");
      const links = [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>/g)]
        .filter((match) => !/\bhreflang="(?:bs|x-default)"/.test(match[0]))
        .map((match) => match[1]);
      for (const href of links) assert.doesNotMatch(href, pageRoute, `${file}: ${href}`);
    }
  }
});

test("localized documents use root-absolute shared resource URLs", () => {
  for (const source of sources) {
    for (const lang of ["en", "de"]) {
      const file = `${lang}/${source}`;
      const html = readFileSync(join(site, file), "utf8");
      for (const match of html.matchAll(/<(?:script|link|img|source|video)\b[^>]*\b(?:src|href|poster)="([^"]+)"/g)) {
        if (/^(?:https?:|data:|#|\/)/.test(match[1])) continue;
        assert.fail(`${file}: relative resource ${match[1]}`);
      }
    }
  }
});