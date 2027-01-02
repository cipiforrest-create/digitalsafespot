import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { load } from "cheerio";

const site = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const published = resolve(site, "public");
const origin = "https://digital-x-marketing.com";
const variants = [
  { lang: "bs", path: "/", locale: "bs_BA", heading: "Digitalna agencija Sarajevo: Otkrijte šta popraviti. Rastite sigurnije.", contact: "Kontakt", nav: "Jezik", scope: "Web do pet stranica", visual: "Cinematic vizuelno iskustvo", assistant: "AI Lead Assistant · prva tri mjeseca", delivery: "Plan isporuke 7–14 radnih dana", alt: "Cinematic web stranica i razgovorni asistent", quote: "Zatražite ponudu" },
  { lang: "en", path: "/en/", locale: "en_US", heading: "Digital agency Sarajevo: See what to fix. Grow with confidence.", contact: "Contact", nav: "Language", scope: "Website of up to five pages", visual: "Cinematic visual experience", assistant: "AI Lead Assistant · first three months", delivery: "Delivery plan: 7–14 working days", alt: "Cinematic website and conversational assistant", quote: "Request a quote" },
  { lang: "de", path: "/de/", locale: "de_DE", heading: "Digitalagentur Sarajevo: Erkennen, was bremst. Sicherer wachsen.", contact: "Kontakt", nav: "Sprache", scope: "Website mit bis zu fünf Seiten", visual: "Cinematic Bilderlebnis", assistant: "AI Lead Assistant · erste drei Monate", delivery: "Lieferplan: 7–14 Werktage", alt: "Cinematic Website und Dialogassistent", quote: "Angebot anfragen" },
];
const homepage = path => load(readFileSync(resolve(published, "." + path, "index.html"), "utf8"));
const demos = ["hotel", "watch", "penthouse", "kodent", "perfume", "sneakers", "dentist", "deepsea", "vanta"];

test("published homepages have reciprocal hreflang, localized headings, metadata and navigation", () => {
  for (const page of variants) {
    const $ = homepage(page.path);
    assert.equal($("html").attr("lang"), page.lang);
    assert.equal($('link[rel="canonical"]').attr("href"), origin + page.path);
    assert.equal($("h1").length, 1, page.path);
    assert.equal($("h1").text(), page.heading);
    assert.equal($('meta[property="og:locale"]').attr("content"), page.locale);
    assert.ok($(`a[href="${page.path}kontakt.html"]`).text().includes(page.contact));
    const nav = $("nav.language-nav");
    assert.equal(nav.length, 1, page.path);
    assert.equal(nav.attr("aria-label"), page.nav);
    assert.equal(nav.find("a[aria-current]").length, 1);
    assert.match(nav.find(`a[lang="${page.lang}"]`).attr("aria-current"), /^(page|true)$/);
    for (const other of variants) {
      const alternate = $(`link[rel="alternate"][hreflang="${other.lang}"]`);
      assert.equal(alternate.length, 1);
      assert.equal(alternate.attr("href"), origin + other.path);
      const link = nav.find(`a[hreflang="${other.lang}"]`);
      assert.equal(link.attr("href"), other.path);
      assert.equal(link.text(), other.lang.toUpperCase());
    }
    assert.equal($('link[rel="alternate"][hreflang="x-default"]').attr("href"), origin + "/");
  }
});

test("the published sitemap lists each localized homepage once and the source sitemap preserves reciprocal alternates", () => {
  const publishedXml = load(readFileSync(resolve(published, "sitemap.xml"), "utf8"), { xmlMode: true });
  const sourceXml = load(readFileSync(resolve(site, "sitemap.xml"), "utf8"), { xmlMode: true });
  for (const page of variants) {
    const url = origin + page.path;
    assert.equal(publishedXml("url > loc").filter((_, el) => publishedXml(el).text() === url).length, 1, url);
    const entry = sourceXml("loc").filter((_, el) => sourceXml(el).text() === url).parent();
    for (const other of [...variants, { lang: "x-default", path: "/" }]) {
      assert.equal(entry.find(`[hreflang="${other.lang}"]`).attr("href"), origin + other.path, url);
    }
  }
});

test("localized cinematic selectors link directly to their published demos", () => {
  for (const { path } of variants) {
    const $ = homepage(path);
    for (const demo of demos) {
      const tab = $(`#examples [role="tab"][data-showcase="${demo}"]`);
      const panel = $(`#examples [role="tabpanel"][data-showcase-panel="${demo}"]`);
      const route = `/cinematic-${demo}/`;
      assert.equal(tab.attr("aria-controls"), panel.attr("id"), demo);
      assert.equal(panel.attr("aria-labelledby"), tab.attr("id"), demo);
      assert.ok(panel.find(`a[href="${route}"][rel~="noopener"]`).length, route);
      assert.ok(existsSync(resolve(published, "." + route, "index.html")), route);
    }
  }
});

test("Smart Website Launch has translated deliverables, working product and quote actions and responsive artwork", () => {
  for (const page of variants) {
    const $ = homepage(page.path);
    const offer = $("#launch");
    assert.equal(offer.length, 1);
    assert.equal(offer.find(".launch-price strong").text(), "499 KM");
    assert.deepEqual(offer.find("li").map((_, el) => $(el).text()).get(), [page.scope, page.visual, page.assistant, page.delivery]);
    const path = page.path + "shop/product/smart-website-launch/";
    assert.equal(offer.find(`a[href="${path}"]`).length, 1);
    assert.ok(existsSync(resolve(published, "." + path, "index.html")), path);
    assert.ok(offer.find('button[data-product-inquiry="Smart Website Launch"]').text().includes(page.quote));
    const image = offer.find(".launch-art img");
    assert.equal(image.attr("alt"), page.alt);
    assert.equal(image.attr("width"), "1536");
    assert.equal(image.attr("height"), "1024");
    assert.equal(image.attr("src"), "/ai-concierge-preview/media/visuals/launch.webp");
    const candidates = image.attr("srcset").split(",").map(item => item.trim().split(/\s+/));
    assert.deepEqual(candidates.map(([, width]) => width), ["640w", "1536w"]);
    for (const [asset] of candidates) {
      const bytes = readFileSync(resolve(published, "." + asset));
      assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
      assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
    }
  }
});

