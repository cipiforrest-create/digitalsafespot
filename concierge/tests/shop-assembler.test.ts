import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {load} from 'cheerio';
import {totals,totalLabels,formatKM,type Pick} from '../client/shop-assembler';
// The shop markup is ESM JavaScript because the static-page builder imports it directly.
// @ts-expect-error No type declarations; its output is checked here.
import {shopHero,shopSections,shopTranslations,ISLE_ORDER} from '../shop-exhibition.mjs';

const require=createRequire(import.meta.url);
const {products,categories}=require('../../.concierge/catalogue.cjs') as {products:{id:string;category:string;name:string;priceMinor:number|null;billing:string}[];categories:Record<string,{name:string}>};
const pick=(id:string,price:number|null,kind:Pick['kind'],billing:string):Pick=>({id,name:id,price,kind,billing});

test('one-off and monthly starting prices are summed separately, never mixed', () => {
 const t=totals([pick('a',44900,'once','jednokratno'),pick('b',24900,'monthly','mjesečno'),pick('c',4900,'monthly','mjesečno'),pick('d',9900,'once','jednokratno')]);
 assert.equal(t.once,54800);assert.equal(t.monthly,29800);assert.equal(t.request,0);assert.equal(t.count,4);
});

test('packages without a price stay on request and add nothing to the totals', () => {
 const t=totals([pick('mvp',null,'request','procjena'),pick('brain',null,'request','procjena'),pick('web',44900,'once','jednokratno')]);
 assert.equal(t.once,44900);assert.equal(t.monthly,0);assert.equal(t.request,2);
 assert.equal(totalLabels(t).request,'2 paketa');assert.equal(totalLabels(t,'en').request,'2 packages');
});

test('maintenance and ad budget are carried as notes, not invented amounts', () => {
 const t=totals([pick('ai',49000,'once','+ održavanje'),pick('ads',24900,'monthly','mjesečno + budžet')]);
 assert.ok(t.maintenance);assert.ok(t.budget);
 const labels=totalLabels(t);
 assert.equal(labels.once,'od 490 KM + održavanje');assert.equal(labels.monthly,'od 249 KM + oglasni budžet');assert.equal(labels.request,'—');
});

test('an empty system shows dashes', () => {
 assert.deepEqual(totalLabels(totals([])),{once:'—',monthly:'—',request:'—'});
});

test('KM amounts use the site format and the fixed euro peg on EN/DE pages', () => {
 assert.equal(formatKM(249000),'2.490 KM');
 assert.equal(formatKM(49900,'en'),'499 KM (≈ €255)');
 assert.equal(formatKM(49900,'de'),'499 KM (≈ 255 €)');
});

test('the Assembler, the exhibition and the comparison list every catalogue package with its catalogue price', () => {
 const $=load(shopSections());
 const nodes=$('.sx-node[data-assemble]');
 assert.equal(nodes.length,products.length);
 for(const p of products){
  const node=$(`.sx-node[data-assemble="${p.id}"]`);
  assert.equal(node.length,1,p.id);
  assert.equal(node.attr('data-price'),p.priceMinor==null?'':String(p.priceMinor),p.id);
  assert.equal(node.attr('data-kind'),p.priceMinor==null?'request':/mjesečno/.test(p.billing)?'monthly':'once',p.id);
  assert.equal($(`.sx-display[data-product="${p.id}"]`).length,1,p.id);
  assert.equal($(`tr[data-product-row="${p.id}"]`).length,1,p.id);
 }
 for(const id of Object.keys(categories))assert.ok($(`a[href="/shop/category/${id}/"]`).length,id);
});

test('the hero carries the one h1, counts from the catalogue and a pin per category', () => {
 const $=load(shopHero({headline:'Digital X Shop: paketi i početne cijene digitalnih usluga.',intro:'Uvod.'},''));
 assert.equal($('h1').length,1);
 assert.equal($('h2,h3,h4').length,0,'no heading below the h1 inside the hero (levels must not skip)');
 assert.equal($('.sx-stats strong').first().text(),String(Object.keys(categories).length));
 assert.equal($('.sx-stats strong').eq(1).text(),String(products.length));
 assert.deepEqual($('.sx-pin').map((_,n)=>$(n).attr('data-isle')).get(),[...ISLE_ORDER]);
 assert.equal($('img[fetchpriority="high"]').length,1);
 for(const id of ISLE_ORDER)assert.ok($(`a[href="/shop/category/${id}/"]`).length,id);
});

test('every new visible shop string has English and German copy', () => {
 for(const [bs,[en,de]] of Object.entries(shopTranslations as Record<string,[string,string]>)){assert.ok(en&&de,bs);}
});
