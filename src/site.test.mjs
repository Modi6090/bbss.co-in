import assert from 'node:assert/strict';
import {access, readFile} from 'node:fs/promises';
import test from 'node:test';
import {pages} from './pages.mjs';
import {calculateGst, formatPaise} from '../public/assets/gst.js';
import {officialUrl, sources} from './regulatory-sources.mjs';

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
  assert.ok(!html.includes('/assets/partners/'),path);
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

test('Firm details, text-only partner profiles, service scopes and office directions are published',async ()=>{
 const {firm, partners, services, offices} = await import('./data/firmData.mjs');
 const {escapeHtml} = await import('./ui.mjs');
 const load = path => readFile('dist'+path+'index.html','utf8');
 const home = await load('/');
 const contact = await load('/contact/');
 const directory = await load('/partners/');
 assert.doesNotMatch(directory,/<img\b/i);
 await assert.rejects(access('dist/assets/partners'),{code:'ENOENT'});
 assert.equal(firm.registration,'027997C');
 assert.equal(firm.years,8);
 assert.deepEqual(partners.map(({name,years})=>[name,years]),[
  ['CA Saket Kumar',18],['CA Satyam Agarwal',12],['CA Piyush Bansal',10],['CA Basudha Chhawcharria',15],
 ]);
 for (const {id,name,years,expertise} of partners) {
  assert.ok(directory.includes(`href="/partners/${id}/"`));
  assert.ok(directory.includes(name));
  const profile = await load(`/partners/${id}/`);
  assert.ok(profile.includes(`<h1>${name}</h1>`));
  assert.ok(profile.includes(`${years} years of experience`));
  assert.doesNotMatch(profile,/<img\b/i);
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

test('Regulatory updates render three latest notices on the homepage and an archive',async ()=>{
 const home = await readFile('dist/index.html','utf8');
 const archive = await readFile('dist/knowledge/regulatory-updates/index.html','utf8');
 assert.equal([...home.matchAll(/<article[^>]+data-update-category="[^"]+">/g)].length,3);
 assert.equal([...home.matchAll(/data-regulatory-filter=/g)].length,4);
 assert.ok(home.includes('href="/knowledge/regulatory-updates/"'));
 assert.ok(home.includes('class="grid regulatory-grid"'));
 assert.ok(!home.includes('class="regulatory-details"'));
 const rows = [...archive.matchAll(/<article class="regulatory-row"[^>]*>([\s\S]*?)<\/article>/g)];
 assert.ok(rows.length>3);
 const dates = rows.map(([,row])=>{
  assert.match(row,/<h2>[^<]+<\/h2>/);
  assert.match(row,/href="https:\/\/[^"]+">Official source/);
  return row.match(/datetime="(\d{4}-\d{2}-\d{2})"/)?.[1];
 });
 assert.ok(dates.every(Boolean));
 assert.deepEqual(dates,[...dates].sort().reverse());
 assert.ok(archive.includes('data-regulatory-search'));
 assert.ok(archive.includes('Official sources and check status'));
 assert.ok(archive.includes('Upcoming Deadlines'));
 assert.ok(archive.includes('Who it affects'));
 for (const category of ['gst','mca','news']) assert.ok(archive.includes(`data-update-category="${category}"`));
});

test('Official source parsers preserve dates and reject unsafe document links',()=>{
 const gst = sources['gst-portal'].parse(JSON.stringify({data:[
  {id:1,title:'Advisory &amp; instructions',date:'01/12/2026',IsExternal:'Y',linkURl:'https://gst.gov.in.example.org/notice'},
  {id:2,title:'Invalid date',date:'31/11/2026'},
 ]}));
 assert.deepEqual(gst,[{id:'1',title:'Advisory & instructions',published:'2026-12-01',url:'https://www.gst.gov.in/newsandupdates/read/1'}]);
 assert.equal(officialUrl('javascript:alert(1)','https://www.mca.gov.in/'),undefined);
 assert.equal(officialUrl('https://user@mca.gov.in/'),undefined);

 const mca = sources['mca-circulars'];
 const [circular] = mca.parse('<tr><td>Annual filing circular</td><td>54 KB</td><td>05-12-2026</td><td><a href="/bin/dms/getdocument?mds=abc&amp;type=open">Download</a></td></tr>',mca.page);
 assert.equal(circular.published,'2026-12-05');
 assert.equal(circular.url,'https://www.mca.gov.in/bin/dms/getdocument?mds=abc&type=open');

 const pib = '<ul><h3>Ministry of Corporate Affairs</h3><li><a href="/PressReleseDetail.aspx?PRID=123">Corporate affairs announcement</a><span>Posted on: 09 Dec 2026</li><h3>Ministry of Finance</h3><li><a href="/PressReleseDetail.aspx?PRID=456">Pre-Budget consultation</a><span>Posted on: 10 Dec 2026</li></ul>';
 assert.deepEqual(sources['mca-pib'].parse(pib).map(({id})=>id),['123']);
 assert.deepEqual(sources['pib-news'].parse(pib).map(({id})=>id),['456']);
});
