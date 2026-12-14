import {cp, mkdir, rm, writeFile} from 'node:fs/promises';
import {pages} from './pages.mjs';
import {layout, site} from './ui.mjs';

await mkdir('dist/assets',{recursive:true});
// Remove old partner image URLs from incremental builds as well as fresh builds.
await rm('dist/assets/partners',{recursive:true,force:true});
await cp('public','dist',{recursive:true});
for (const [path,{title,description,body}] of pages) {
 const directory = 'dist'+path;
 await mkdir(directory,{recursive:true});
 await writeFile(directory+'index.html',layout(path,title,description,body));
}
await writeFile('dist/404.html',layout('/404/','Page not found','The requested page could not be found.','<section class="wrap section"><h1>Page not found</h1><p><a href="/">Return home</a></p></section>'));
const xml = site ? [...pages.keys()].map(path=>`<url><loc>${site+path}</loc></url>`).join('') : '';
await writeFile('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${xml}</urlset>\n`);
await writeFile('dist/robots.txt',site?`User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`:'User-agent: *\nDisallow: /\n');
