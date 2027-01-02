import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { load } from 'cheerio';
import { GMC_PRICED_SLUGS, GMC_PRODUCTS, minorToBamMajor, minorToEurMajor } from '../lib/gmc-catalog.mjs';
import { FEED_CONFIGS } from '../concierge/gmc-feeds.mjs';

test('all 4 GMC XML feeds are valid RSS 2.0 XML with 13 enriched SKUs and zero compliance pitfalls', () => {
  for (const cfg of FEED_CONFIGS) {
    assert.ok(existsSync(cfg.file), `missing feed ${cfg.file}`);
    const raw = readFileSync(cfg.file, 'utf8');
    assert.doesNotMatch(raw, /www\.digital-x-marketing\.com/, `${cfg.file} must not use www`);
    const $ = load(raw, { xmlMode: true });
    const items = $('channel > item');
    assert.equal(items.length, 13, `${cfg.file} item count`);

    items.each((_, el) => {
      const node = $(el);
      const id = node.find('g\\:id').text().trim();
      const title = node.find('g\\:title').text().trim();
      const desc = node.find('g\\:description').text().trim();
      const link = node.find('g\\:link').text().trim();
      const checkout = node.find('g\\:checkout_link_template').text().trim();
      const imageLink = node.find('g\\:image_link').text().trim();
      const additionalImages = node.find('g\\:additional_image_link').map((__, x) => $(x).text().trim()).get();
      const price = node.find('g\\:price').text().trim();
      const mpn = node.find('g\\:mpn').text().trim();
      const excluded = node.find('g\\:excluded_destination').map((__, x) => $(x).text().trim()).get();
      const highlights = node.find('g\\:product_highlight').map((__, x) => $(x).text().trim()).get();
      const details = node.find('g\\:product_detail');
      const shippingNodes = node.find('g\\:shipping');

      assert.match(id, /^DX-/, `${cfg.file} id ${id}`);
      assert.equal(mpn, id, `${cfg.file} mpn matches id`);
      assert.ok(title.length >= 45 && title.length <= 150, `${cfg.file} ${id} title length ${title.length}`);
      assert.ok(desc.length >= 220 && desc.length <= 5000, `${cfg.file} ${id} desc length ${desc.length}`);
      assert.ok(link.startsWith('https://digital-x-marketing.com/'), `${cfg.file} ${id} canonical link`);
      assert.ok(existsSync(`public${new URL(link).pathname}index.html`), `${cfg.file} ${id} landing page missing: ${link}`);
      assert.ok(checkout.startsWith('https://digital-x-marketing.com/') && checkout.includes(`sku=${id}`), `${cfg.file} ${id} checkout link`);

      for (const imgUrl of [imageLink, ...additionalImages]) {
        assert.ok(imgUrl.startsWith('https://digital-x-marketing.com/'), `${cfg.file} ${id} image origin`);
        assert.ok(existsSync(`public${new URL(imgUrl).pathname}`), `${cfg.file} ${id} missing image ${imgUrl}`);
      }
      assert.equal(additionalImages.length, 2, `${cfg.file} ${id} additional images`);
      assert.ok(price.endsWith(` ${cfg.currency}`), `${cfg.file} ${id} price currency ${price}`);
      assert.ok(excluded.includes('Free_local_listings'), `${cfg.file} ${id} excludes Free_local_listings`);
      assert.ok(excluded.includes('Local_inventory_ads'), `${cfg.file} ${id} excludes Local_inventory_ads`);
      assert.ok(highlights.length >= 4, `${cfg.file} ${id} highlights >= 4`);
      assert.equal(details.length, 5, `${cfg.file} ${id} product_detail count`);
      assert.ok(shippingNodes.length >= 1, `${cfg.file} ${id} shipping present`);

      shippingNodes.each((__, shipEl) => {
        const country = $(shipEl).find('g\\:country').text().trim();
        const shipPrice = $(shipEl).find('g\\:price').text().trim();
        assert.notEqual(country, 'RU', `${cfg.file} ${id} must never target RU`);
        assert.equal(shipPrice, `0.00 ${cfg.currency}`, `${cfg.file} ${id} shipping currency parity in ${country}`);
        if (cfg.currency === 'BAM') assert.equal(country, 'BA', `${cfg.file} BAM must only target BA`);
      });
    });
  }
});

test('all 15 shop product pages have enriched specs + depth across BS, EN and DE, and 13 priced SKUs match feed prices in Product JSON-LD', () => {
  for (const [slug, meta] of Object.entries(GMC_PRODUCTS)) {
    for (const [locale, prefix] of [['bs', ''], ['en', '/en'], ['de', '/de']]) {
      const file = `public${prefix}/shop/product/${slug}/index.html`;
      assert.ok(existsSync(file), `missing ${file}`);
      const html = readFileSync(file, 'utf8');
      assert.match(html, /id="dx-product-specs"/, `${file} missing dx-product-specs`);
      assert.match(html, /id="dx-product-depth"/, `${file} missing dx-product-depth`);
      assert.ok(html.includes(meta.gmcId), `${file} displays SKU ${meta.gmcId}`);

      const rawSchema = html.match(/<script[^>]*data-page-schema[^>]*>([\s\S]*?)<\/script>/i)?.[1];
      assert.ok(rawSchema, `${file} missing data-page-schema`);
      const graph = JSON.parse(rawSchema)['@graph'];
      const productNode = graph.find((n) => n['@type'] === 'Product');

      if (meta.priceMinor === null) {
        assert.equal(productNode, undefined, `${file} custom-quote SKU emits Service only`);
      } else {
        assert.ok(productNode, `${file} missing Product schema`);
        assert.equal(productNode.sku, meta.gmcId, `${file} Product.sku`);
        assert.equal(productNode.mpn, meta.mpn, `${file} Product.mpn`);
        assert.equal(Array.isArray(productNode.image) && productNode.image.length, 3, `${file} 3 gallery images`);
        assert.equal(Array.isArray(productNode.additionalProperty) && productNode.additionalProperty.length, 5, `${file} additionalProperty`);

        if (locale === 'bs') {
          assert.equal(productNode.offers.priceCurrency, 'BAM', `${file} BS BAM`);
          assert.equal(productNode.offers.price, minorToBamMajor(meta.priceMinor).toFixed(2), `${file} BS price`);
        } else {
          assert.ok(Array.isArray(productNode.offers) && productNode.offers.length === 2, `${file} localized EUR+BAM offers`);
          const eurOffer = productNode.offers.find((o) => o.priceCurrency === 'EUR');
          const bamOffer = productNode.offers.find((o) => o.priceCurrency === 'BAM');
          assert.equal(eurOffer?.price, minorToEurMajor(meta.priceMinor).toFixed(2), `${file} EUR offer matches feed`);
          assert.equal(eurOffer?.shippingDetails?.shippingRate?.currency, 'EUR', `${file} EUR shipping currency`);
          assert.equal(bamOffer?.price, minorToBamMajor(meta.priceMinor).toFixed(2), `${file} BAM offer preserved`);
        }
      }
    }
  }
});

test('localized checkout pages exist, carry noindex,follow, stay out of sitemap, and embed all 13 priced SKUs', () => {
  const sitemap = readFileSync('public/sitemap.xml', 'utf8');
  for (const prefix of ['', '/en', '/de']) {
    const file = `public${prefix}/checkout/index.html`;
    assert.ok(existsSync(file), `missing ${file}`);
    const html = readFileSync(file, 'utf8');
    assert.match(html, /<meta name="robots" content="noindex,follow">/i, `${file} noindex`);
    assert.ok(!sitemap.includes(`${prefix}/checkout/`), `sitemap must exclude ${prefix}/checkout/`);
    for (const slug of GMC_PRICED_SLUGS) {
      assert.ok(html.includes(GMC_PRODUCTS[slug].gmcId), `${file} includes ${GMC_PRODUCTS[slug].gmcId}`);
    }
  }
});
