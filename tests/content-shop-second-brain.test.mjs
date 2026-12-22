import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { load } from "cheerio";

const require = createRequire(import.meta.url);
const site = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(resolve(site, path), "utf8");
const published = resolve(site, "public");
const publishedHtml = readdirSync(published, { recursive: true })
  .filter((file) => file.endsWith(".html"));

test("homepage preserves cinematic animation and integrates new destinations", () => {
  const $ = load(read("public/index.html"));
  assert.equal($("#cinematic[data-sequence] canvas").length, 1);
  assert.equal($('script[type="module"][src="/ai-concierge-preview/assets/main.js"]').length, 1);
  for (const section of ["services", "shop", "strategy"]) assert.equal($("#" + section).length, 1);
  for (const route of ["/usluge/ai-second-brain/", "/shop/"]) {
    assert.ok($(`a[href="${route}"]`).length, route);
    assert.ok(existsSync(resolve(published, "." + route, "index.html")), route);
  }
});

test("three real before visuals are paired with existing premium after concepts", () => {
  const $ = load(read("public/index.html"));
  for (const pair of ["legal", "dental", "commerce"]) {
    const before = `/media/live/before-${pair}.webp`;
    const after = `/media/live/portfolio-${pair}.webp`;
    const comparison = $("#transformations [data-comparison]").has(`img[src="${before}"]`);
    assert.equal(comparison.length, 1, before);
    assert.equal(comparison.find(`img[src="${after}"]`).length, 1, after);
    assert.equal(comparison.find('input[type="range"]').length, 1, pair);
    for (const image of [before, after]) assert.ok(existsSync(resolve(published, "." + image)), image);
  }
});

test("AI Second Brain OS page contains the smooth galaxy journey and Co-Pilot contract", () => {
  const html = read("second-brain-os.html");
  assert.ok(html.includes('class="brain-experience"'));
  assert.ok(html.includes("data-brain-hero"));
  assert.ok(html.includes('id="brain-journey"'));
  assert.ok(html.includes("data-brain-sector"));
  assert.ok(html.includes("assets/images/second-brain-galaxy.webp"));
  assert.ok(html.includes("assets/images/jarvis-avatar.webp"));
  assert.ok(html.includes("Co-Pilot"));
  assert.ok(html.includes("Vaš privatni asistent"));
  assert.ok(html.includes('src="js/brain-cinema.js"'));
  assert.ok(html.includes('class="warp-field"'));
});

test("Brain Galaxy camera uses damped zoom, rotation, and hero fade", () => {
  const js = read("js/brain-cinema.js");
  assert.ok(js.includes("cameraTarget"));
  assert.ok(js.includes("cameraCurrent"));
  assert.ok(js.includes("rotation"));
  assert.ok(js.includes("heroOpacity"));
  assert.ok(js.includes("requestAnimationFrame"));
});

test("site-wide Digital X assistant has a local company knowledge base", () => {
  const js = read("js/main.js");
  for (const term of ["digitalx-assistant", "Digital X Co-Pilot", "GrowthOS", "Second Brain", "SEO / GEO / AEO", "2.490 KM", "marketing@digital-x-marketing.com"]) {
    assert.ok(js.includes(term), `missing assistant knowledge: ${term}`);
  }
  assert.ok(js.includes('role="dialog"'));
  assert.ok(js.includes('aria-live="polite"'));
  assert.ok(js.includes("addEventListener(\"submit\""));
});

test("legacy pages load Vercel Analytics and Speed Insights through their published runtime", () => {
  const js = read("public/js/main.js");
  assert.ok(js.includes("/_vercel/insights/script.js"));
  assert.ok(js.includes("/_vercel/speed-insights/script.js"));
  assert.match(js, /window\.va\s*=\s*window\.va\s*\|\|/);
  assert.match(js, /window\.si\s*=\s*window\.si\s*\|\|/);
  assert.match(js, /location\.protocol\s*===\s*["']file:["']/);

  for (const file of publishedHtml) {
    const html = read("public/" + file);
    if (!/href="(?:[^"]*\/)?css\/style\.css"/.test(html)) continue;
    const $ = load(html);
    const base = "https://digital-x-marketing.com/" + file.replaceAll("\\", "/");
    const scripts = $("script[src]").map((_, el) => new URL(el.attribs.src, base).pathname).get();
    assert.ok(scripts.includes("/js/main.js"), file);
  }
});

test("every published page carries one first-party tracking head for the current GTM container", () => {
  const id = "GTM-MRZ2SZT7";
  const runtime = "/ai-concierge-preview/assets/main.js";
  const bundle = read("public" + runtime);
  // The concierge runtime no longer loads its own container; the head does, through /metrics.
  assert.deepEqual(bundle.match(/GTM-[A-Z0-9]+/g) || [], []);
  for (const file of publishedHtml) {
    const html = read("public/" + file);
    if (!/<head[\s>]/i.test(html)) continue;
    assert.equal((html.match(/<!-- dx-tracking-head -->/g) || []).length, 1, file);
    assert.doesNotMatch(html, /GTM-5JT2X695/, file);
    assert.doesNotMatch(html, /googletagmanager\.com\/gtm\.js/, file);
    assert.match(html, new RegExp(`'/metrics/\\?id='\\+i[\\s\\S]*'${id}'`), file);
    assert.match(html, /<script src="\/js\/dx-tracking\.js" defer><\/script>/, file);
  }
});

test("public copy no longer uses Jarvis", () => {
  const textFiles = [
    "index.html",
    "second-brain-os.html",
    "shop/index.html",
    "shop/category.html",
    "shop/product.html",
    "js/shop.js",
  ];
  for (const file of textFiles) {
    const visibleCopy = read(file).replace(/jarvis-avatar\.(?:png|webp)/g, "");
    assert.doesNotMatch(visibleCopy, /jarvis/i, file);
  }
});

test("AI Second Brain page intent-loads the secure GrowthOS premium embed", () => {
  const html = read("second-brain-os.html");
  const js = read("js/growthos-embed.js");
  assert.ok(html.includes('id="growthos-live-demo"'));
  assert.ok(html.includes('data-growthos-embed-load'));
  assert.ok(html.includes('data-src="/embed/beauty-salon?lang=bs&amp;view=second-brain"'));
  assert.ok(html.includes('sandbox="allow-scripts allow-same-origin allow-forms allow-downloads allow-popups"'));
  assert.ok(html.includes('src="js/growthos-embed.js"'));
  assert.ok(js.includes('event.origin !== expectedOrigin'));
  assert.ok(js.includes('event.source !== frame.contentWindow'));
  assert.ok(js.includes('Math.max(520, Math.min(1400'));
  assert.doesNotMatch(html, /<iframe[^>]+src="https:\/\/web\.digitalx\.ba/i);
});

test("public URLs use the canonical production domain", () => {
  for (const file of ["index.html", "growthos.html", "second-brain-os.html", "sitemap.xml", "robots.txt", "llms.txt"]) {
    const content = read(file);
    assert.doesNotMatch(content, /https:\/\/(?:web\.)?digitalx\.ba/);
    assert.doesNotMatch(content, /https:\/\/digital-x-agency\.vercel\.app/);
    assert.match(content, /https:\/\/digital-x-marketing\.com/);
  }
  for (const prefix of ["", "en/", "de/"]) {
    const page = read(prefix + "second-brain-os.html");
    assert.ok(page.includes('href="/assets/images/growthos-second-brain.webp"'));
    assert.ok(page.includes('href="/' + prefix + 'growthos.html#platforma"'));
    assert.doesNotMatch(page, /digital-x-growthos\.vercel\.app/);
  }
});

test("file and public previews keep the first-party links", () => {
  const js = read("js/growthos-embed.js");
  assert.doesNotMatch(js, /location\.protocol\s*===\s*["']file:/);
  assert.match(js, /\["127\.0\.0\.1",\s*"localhost"\]\.includes\(location\.hostname\)/);
});

test("the published shop links the catalogue, AI category and product inquiry", () => {
  const catalogPage = load(read("public/shop/index.html"));
  const aiCategory = load(read("public/shop/category/ai/index.html"));
  const product = load(read("public/shop/product/second-brain-os/index.html"));
  assert.ok(catalogPage('a[href="/shop/category/ai/"]').length);
  assert.ok(aiCategory('a[href="/shop/product/second-brain-os/"]').length);
  assert.equal(product("h1").text(), "AI Second Brain OS");
  assert.ok(product('button[data-product-inquiry="AI Second Brain OS"]').length);
});

test("legacy shop views retain their local cart and unique catalogue images", () => {
  for (const file of ["shop/index.html", "shop/category/ai/index.html", "shop/product/second-brain-os/index.html", "js/shop.js", "js/shop-catalog.js"]) {
    assert.ok(existsSync(resolve(site, file)), `missing ${file}`);
  }
  assert.ok(read("shop/index.html").includes('data-shop-view="catalog"'));
  assert.ok(read("shop/category/ai/index.html").includes('data-shop-view="category"'));
  assert.ok(read("shop/product/second-brain-os/index.html").includes('data-shop-view="product"'));
  const js = read("js/shop.js");
  assert.ok(js.includes("localStorage"));
  assert.ok(js.includes("window.DigitalXShopCatalog"));
  const catalog = require("../js/shop-catalog.js");
  assert.ok(catalog.products.some((product) => product.id === "second-brain-os"));
  const primaryImages = catalog.products.map((product) => product.image);
  assert.equal(new Set(primaryImages).size, primaryImages.length, "shop products must use unique primary images");
});

test("all local image, script, and stylesheet references resolve", () => {
  for (const relative of publishedHtml) {
    const html = read("public/" + relative);
    const base = dirname(resolve(published, relative));
    const refs = [
      ...html.matchAll(/(?:src|href)="([^"#?]+)"/g),
    ].map((match) => match[1]).filter((ref) =>
      !/^(?:https?:|mailto:|tel:)/.test(ref) && /\.(?:png|jpg|jpeg|webp|css|js|html)$/.test(ref)
    );
    for (const ref of refs) {
      const target = ref.startsWith("/") ? resolve(published, `.${ref}`) : resolve(base, ref);
      assert.ok(existsSync(target), `${relative} references missing ${ref}`);
    }
  }
});
