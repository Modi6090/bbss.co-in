import assert from 'node:assert/strict';
import {access, readFile} from 'node:fs/promises';
import test from 'node:test';
import {pages} from './pages.mjs';
import {calculateGst, formatPaise} from '../public/assets/gst.js';

test('GST covers inclusive prices, exact rounding, zero and large rupee values',()=>{
 assert.deepEqual(calculateGst('1000.00','18',false),{base:100000n,tax:18000n,total:118000n});
 assert.deepEqual(calculateGst('1180.00','18',true),{base:100000n,tax:18000n,total:118000n});
 assert.deepEqual(calculateGst('0.10','5',false),{base:10n,tax:1n,total:11n});
 assert.deepEqual(calculateGst('123.45','0',true),{base:12345n,tax:0n,total:12345n});
 assert.equal(formatPaise(12345678901234567n),'₹12,34,56,78,90,12,345.67');
});
test('All generated pages have unique metadata and working internal destinations',async ()=>{
 const titles = new Set();
 const descriptions = new Set();
 for (const path of pages.keys()) {
  const html = await readFile('dist'+path+'index.html','utf8');
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && !titles.has(title),path);
  assert.ok(description && !descriptions.has(description),path);
  titles.add(title);
  descriptions.add(description);
  assert.equal([...html.matchAll(/<h1>/g)].length,1,path);
  for (const [,address] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
   const target = new URL(address,'https://example.test');
   if (target.pathname.startsWith('/assets/')) {
    await access('dist'+target.pathname);
   } else {
    assert.ok(pages.has(target.pathname),`${path} → ${address}`);
    if (target.hash) {
     const destination = await readFile('dist'+target.pathname+'index.html','utf8');
     assert.ok(destination.includes(`id="${target.hash.slice(1)}"`),`${path} → ${address}`);
    }
   }
  }
 }
});
test('Build config controls canonical URLs, robots and sitemap',async ()=>{
 const robots = await readFile('dist/robots.txt','utf8');
 const sitemap = await readFile('dist/sitemap.xml','utf8');
 const home = await readFile('dist/index.html','utf8');
 if (process.env.SITE_URL) {
  const origin = new URL(process.env.SITE_URL).origin;
  assert.ok(robots.includes(origin+'/sitemap.xml'));
  assert.ok(home.includes(`rel="canonical" href="${origin}/"`));
  assert.equal([...sitemap.matchAll(/<loc>/g)].length,pages.size);
 } else {
  assert.ok(robots.includes('Disallow: /'));
  assert.ok(!home.includes('rel="canonical"'));
 }
});

test('Firm details, partner portraits, service scopes and office directions are published',async ()=>{
 const {firm, partners, services, offices} = await import('./data/firmData.mjs');
 const {escapeHtml} = await import('./ui.mjs');
 const load = path => readFile('dist'+path+'index.html','utf8');
 const home = await load('/');
 const contact = await load('/contact/');
 assert.equal(firm.registration,'027997C');
 assert.equal(firm.years,8);
 assert.deepEqual(partners.map(({name,years})=>[name,years]),[
  ['CA Saket Kumar',18],['CA Satyam Agarwal',12],['CA Piyush Bansal',10],['CA Basudha Chhawcharria',15],
 ]);
 for (const {id,name,years,portrait,expertise} of partners) {
  const profile = await load(`/partners/${id}/`);
  assert.ok(profile.includes(`<h1>${name}</h1>`));
  assert.ok(profile.includes(`${years} years of experience`));
  assert.ok(profile.includes(`src="${portrait}"`));
  assert.ok(profile.includes(`href="/contact/?partner=${id}"`));
  for (const area of expertise) assert.ok(profile.includes(escapeHtml(area)));
 }
 assert.equal(services.length,9);
 for (const {id,title,scope,additional,qualification} of services) {
  const page = await load(`/services/${id}/`);
  assert.ok(page.includes(`<h1>${title}</h1>`));
  for (const item of [...scope,...(additional?.scope??[])]) assert.ok(page.includes(escapeHtml(item)));
  if (qualification) assert.ok(page.includes(qualification));
  assert.ok(page.includes(`href="/contact/?service=${id}"`));
 }
 assert.equal(offices.length,4);
 for (const {id,address} of offices) {
  assert.ok(home.includes(address));
  assert.ok(contact.includes(address));
  assert.ok(contact.includes(`id="${id}"`));
  assert.ok(contact.includes(encodeURIComponent(address)));
 }
 assert.ok(!contact.includes('mailto:') && !contact.includes('tel:'));
});
