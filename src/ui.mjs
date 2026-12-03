import {firm, services, offices} from './data/firmData.mjs';

import {icons} from './icons.mjs';

export const site = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : '';
export const escapeHtml = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
export const link = (href, text, style='text-link') => `<a class="${style}" href="${href}">${text}</a>`;
const arrow = '<span class="arrow" aria-hidden="true">→</span>';
export const action = (href,text,style) => link(href, text + arrow, style);
const logo = `<a class="logo" href="/" aria-label="BBSS &amp; Co. home"><span class="mark" aria-hidden="true"><i></i><i></i><i></i></span><span><strong>${escapeHtml(firm.name)}</strong><small>${firm.designation}</small></span></a>`;
const navigation = [
 ['Home','/'], ['About','/about/',[['About Us','/about/'],['Our Partners','/partners/']]],
 ['Services','/services/',services.map(({id,title})=>[title,`/services/${id}/`])],
 ['Industries','/industries/'], ['Resources','/resources/',[['All Resources','/resources/'],['GST Calculator','/resources/gst-calculator/'],['Document Checklist','/resources/document-checklist/'],['Official Portals','/resources/official-portals/']]],
 ['Knowledge Centre','/knowledge/'], ['Careers','/careers/'],
];
function header(path) {
  return `<header class="header"><div class="wrap masthead">${logo}<button class="menu-button" aria-expanded="false" aria-controls="navigation">${icon('menu')} Menu</button><nav id="navigation" aria-label="Main navigation">${navigation.map(([name,url,children])=>{
    const current = path===url ? ' aria-current="page"' : '';
    const active = current || (url!=='/' && path.startsWith(url)) || children?.some(([,child])=>path===child || (child==='/partners/' && path.startsWith(child)));
    return `<div class="nav-item${active?' active':''}"><a href="${url}"${current}>${name}</a>${children?`<button class="dropdown-button" aria-label="${name} submenu" aria-expanded="false" aria-controls="nav-${name.toLowerCase()}">${icon('chevron')}</button><div id="nav-${name.toLowerCase()}" class="dropdown" hidden>${children.map(([label,href])=>`<a href="${href}"${path===href?' aria-current="page"':''}>${label}</a>`).join('')}</div>`:''}</div>`;
  }).join('')}${link('/contact/','Contact','button nav-contact')}</nav></div></header>`;
}
function footer() {
  const column = (heading, items) => `<div><h2>${heading}</h2><ul>${items.map(([name,url,symbol])=>`<li>${link(url,(symbol?icon(symbol):'')+`<span>${name}</span>`,'footer-link')}</li>`).join('')}</ul></div>`;
  return `<footer class="site-footer"><div class="wrap"><div class="footer-grid"><div class="footer-brand">${logo}<p>Audit, taxation, corporate governance and financing for business growth.</p><p>Firm Registration Number ${firm.registration}</p></div>
  ${column('Quick Links',[['Home','/'],['About Us','/about/'],['Our Partners','/partners/'],['Careers','/careers/']])}
  ${column('Our Services',services.map(({id,title})=>[title,`/services/${id}/`]))}
  ${column('Resources',[['Knowledge Centre','/knowledge/'],['GST Calculator','/resources/gst-calculator/'],['Document Checklist','/resources/document-checklist/'],['Official Portals','/resources/official-portals/']])}
  ${column('Office Locations',offices.map(({city,id})=>[city,'/contact/#'+id,'pin']))}
  </div><div class="legal"><span>© ${new Date().getUTCFullYear()} BBSS &amp; Co. All rights reserved.</span><div>${link('/privacy/','Privacy Policy','')} ${link('/terms/','Terms of Use','')}</div></div></div></footer>`;
}
export function layout(path,title,description,content) {
  const pageTitle = path==='/' ? 'BBSS &amp; Co. | Chartered Accountants' : title+' | BBSS &amp; Co.';
  const firmSchema = path==='/' ? JSON.stringify({
    '@context':'https://schema.org',
    '@type':'AccountingService',
    name:firm.name,
    url:site || firm.website,
    identifier:{'@type':'PropertyValue',propertyID:'Firm Registration Number',value:firm.registration},
    description:firm.introduction,
  }).replaceAll('<','\\u003c') : '';
  return `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${pageTitle}</title><meta name="description" content="${description}"><meta property="og:title" content="${pageTitle}"><meta property="og:description" content="${description}"><meta property="og:type" content="website">${site?`<link rel="canonical" href="${site+path}"><meta property="og:url" content="${site+path}"><meta property="og:image" content="${site}/assets/architecture.webp">`:''}${firmSchema?`<script type="application/ld+json">${firmSchema}</script>`: ''}<meta name="theme-color" content="#faf9f6"><link rel="stylesheet" href="/assets/site.css"><script src="/assets/site.js" type="module"></script></head><body><a href="#main" class="skip">Skip to content</a>${header(path)}<main id="main" tabindex="-1">${content}</main>${footer()}</body></html>`;
}
export const intro = (label,title,description) => `<div class="page-heading"><div class="wrap"><p class="eyebrow">${label}</p><h1>${title}</h1><p>${description}</p></div></div>`;
export const banner = () => `<section class="banner"><div class="wrap banner-content"><div><h2>Let’s Discuss Your Requirements</h2><p>Connect with our team for professional assistance in audit, tax, GST or advisory.</p></div>${action('/contact/','Get in Touch','button light')}</div></section>`;
export const card = (href, name, symbol, description) => `<a class="card" href="${href}">${icon(symbol)}<span><strong>${name}</strong><span class="description">${description}</span></span>${arrow}</a>`;
