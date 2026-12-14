const gstPortal = 'https://www.gst.gov.in/newsandupdates';
const mca = 'https://www.mca.gov.in/content/mca/global/en/notifications-tender/';
const pib = 'https://www.pib.gov.in/AllRelease.aspx?MenuId=30&lang=1&reg=3';
const incomeTax = 'https://www.incometax.gov.in/iec/foportal/latest-news';

export const categories = {gst:'GST Updates', mca:'MCA Updates', news:'Tax & Business News'};

const entities = {amp:'&', apos:"'", quot:'"', lt:'<', gt:'>', nbsp:' ', ndash:'–', mdash:'—', rsquo:'’', lsquo:'‘', rdquo:'”', ldquo:'“'};
function decode(value) {
 return value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi,(entity,key)=>{
  if (!key.startsWith('#')) return entities[key] ?? entity;
  const code = key[1].toLowerCase()==='x' ? Number.parseInt(key.slice(2),16) : Number(key.slice(1));
  return code<=0x10ffff ? String.fromCodePoint(code) : entity;
 });
}
function plainText(html) {
 return decode(html.replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim();
}
function findHref(html) {
 return html.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i)?.slice(1).find(Boolean);
}
const governmentDomains = ['gst.gov.in','cbic.gov.in','cbic-gst.gov.in','mca.gov.in','incometax.gov.in','incometaxindia.gov.in','pib.gov.in'];
export function officialUrl(value, base) {
 try {
  const url = new URL(decode(value),base);
  if (!['https:','http:'].includes(url.protocol) || url.username || url.password || url.port) return;
  if (!governmentDomains.some(domain=>url.hostname===domain || url.hostname.endsWith('.'+domain))) return;
  url.protocol = 'https:';
  url.hash = '';
  return url.href;
 } catch {}
}

const months = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const datePattern = /\b(\d{1,2})[-/\s]+(\d{1,2}|[a-z]{3,9})[-/\s]+(20\d{2})\b/i;
function dateFrom(text) {
 const match = text.match(datePattern);
 if (!match) return;
 const [,day,month,year] = match;
 const monthNo = Number(month) || months.indexOf(month.slice(0,3).toLowerCase())+1;
 const date = new Date(Date.UTC(Number(year),monthNo-1,Number(day)));
 if (date.getUTCMonth()!==monthNo-1 || date.getUTCDate()!==Number(day)) return;
 return date.toISOString().slice(0,10);
}
function item(id, title, published, url) {
 title = plainText(title);
 if (title && published && url) return {id,title,published,url};
}
function gstUpdates(body) {
 return JSON.parse(body).data.map(({id,title,date,IsExternal,linkURl})=>{
  if (!Number.isInteger(id) || typeof title!=='string' || typeof date!=='string') return;
  const direct = officialUrl('/newsandupdates/read/'+id,gstPortal);
  return item(String(id),title,dateFrom(date),IsExternal==='Y' && linkURl ? officialUrl(linkURl,gstPortal) ?? direct : direct);
 }).filter(Boolean);
}
function mcaUpdates(body, source) {
 return [...body.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].flatMap(([,row])=>{
  const cells = [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(([,cell])=>cell);
  if (cells.length<3) return [];
  const published = cells.slice(1).map(cell=>dateFrom(plainText(cell))).find(Boolean);
  const href = findHref(row);
  if (!href || !/^(?:https:\/\/(?:www\.)?mca\.gov\.in\/|\/)/i.test(href)) return [];
  const url = officialUrl(href,source);
  const notice = item(url,cells[0],published,url);
  return notice ? [notice] : [];
 });
}
function incomeTaxUpdates(body) {
 return body.split(/<div class="views-row">/i).slice(1).flatMap(row=>{
  const published = dateFrom(row.match(/class="up-date">([^<]+)/i)?.[1] ?? '');
  const paragraph = row.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? '';
  const title = paragraph.replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi,'');
  const href = findHref(paragraph);
  const anchor = row.match(/<div id="([\da-f-]{36})"/i)?.[1];
  const url = href ? officialUrl(href,incomeTax) : undefined;
  const id = url ?? anchor;
  const notice = id && item(id,title,published,url ?? incomeTax);
  return notice ? [notice] : [];
 });
}
function pibUpdates(body, ministries, relevant=()=>true) {
 const groups = [...body.matchAll(/<h3>([^<]+)<\/h3>(\s*<li>[\s\S]*?)(?=<h3>|<\/ul>)/gi)];
 if (!groups.some(([, ,group])=>/\bPRID=\d+/i.test(group))) throw new Error('PIB release listing could not be read');
 return groups.flatMap(([,name,group])=>{
  if (!ministries.includes(plainText(name))) return [];
  return [...group.matchAll(/<li>([\s\S]*?)<\/li>/gi)].flatMap(([,row])=>{
   const href = findHref(row);
   const url = href ? officialUrl(href,pib) : undefined;
   const published = dateFrom(row.split('Posted on:')[1] ?? '');
   const title = row.match(/<a\b[^>]*>([\s\S]*?)<\/a>/i)?.[1] ?? '';
   const id = url && new URL(url).searchParams.get('PRID');
   const notice = id && relevant(plainText(title)) && item(id,title,published,url);
   return notice ? [notice] : [];
  });
 });
}
function cbicUpdates(body, source) {
 return [...body.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)].flatMap(([anchor,label])=>{
  const href = findHref(anchor);
  if (!href || !/\/view-pdf\/\d+\/ENG\/(?:Notifications|Circulars)/i.test(href)) return [];
  const text = plainText(label);
  const published = dateFrom(text);
  const url = officialUrl(href,source);
  const title = text.replace(datePattern,'').trim();
  const notice = item(url,title,published,url);
  return notice ? [notice] : [];
 });
}
const finance = ['Ministry of Finance'];
const gstHeadline = /\bGST\b|goods and services tax/i;
export const sources = {
 'gst-portal': {name:'GST Portal', category:'gst', page:gstPortal, feed:'https://www.gst.gov.in/fomessage/newsupdates', parse:gstUpdates},
 'cbic': {name:'CBIC Tax Information Portal', category:'gst', page:'https://taxinformation.cbic.gov.in/', parse:cbicUpdates},
 'mca-circulars': {name:'MCA Circulars', category:'mca', page:mca+'circulars.html', parse:mcaUpdates},
 'mca-news': {name:'MCA What’s New', category:'mca', page:mca+'whats-new.html', parse:mcaUpdates},
 'mca-notifications': {name:'MCA Notifications', category:'mca', page:'https://www.mca.gov.in/content/mca/global/en/acts-rules/ebooks/notifications-circulars.html', parse:mcaUpdates},
 'mca-pib': {name:'MCA releases via PIB', category:'mca', page:pib, usePib:true, parse:body=>pibUpdates(body,['Ministry of Corporate Affairs'])},
 'income-tax': {name:'Income Tax Department', category:'news', page:incomeTax, parse:incomeTaxUpdates},
 'pib-gst': {name:'GST announcements via PIB', category:'gst', page:pib, usePib:true, parse:body=>pibUpdates(body,finance,title=>gstHeadline.test(title))},
 'pib-news': {name:'Finance and business releases via PIB', category:'news', page:pib, usePib:true, parse:body=>pibUpdates(body,[...finance,'Ministry of Commerce & Industry'],title=>/budget|tax|trade|export|import|business|enterprise|investment/i.test(title) && !/seiz|smuggl/i.test(title) && !gstHeadline.test(title))},
};
