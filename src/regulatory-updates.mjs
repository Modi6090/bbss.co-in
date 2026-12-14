import {readFile} from 'node:fs/promises';
import {action, escapeHtml, link} from './ui.mjs';
import {categories, officialUrl, sources} from './regulatory-sources.mjs';
import {filingDeadlines, reviewedUpdates} from './data/regulatory-editorial.mjs';

const files = [new URL('./data/regulatory-seed.json',import.meta.url), new URL('../.cache/regulatory-updates.json',import.meta.url)];
const [seed,cached] = await Promise.all(files.map(filename=>readFile(filename,'utf8').then(JSON.parse,error=>{
 if (error.code!=='ENOENT' || filename===files[0]) throw error;
 return {items:[],status:{}};
})));
const statuses = {...seed.status,...cached.status};
const records = [...new Map([...seed.items,...cached.items].map(entry=>[entry.key,entry])).values()]
 .filter(entry=>Object.hasOwn(sources,entry.source) && officialUrl(entry.url) && /^\d{4}-\d{2}-\d{2}$/.test(entry.published))
 .sort((a,b)=>b.published.localeCompare(a.published) || a.key.localeCompare(b.key));

export const regulatoryPath = '/knowledge/regulatory-updates/';
const dateFormat = new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeZone:'Asia/Kolkata'});
const timestampFormat = new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'});
const dateKeyFormat = new Intl.DateTimeFormat('en-CA',{dateStyle:'short',timeZone:'Asia/Kolkata'});
const today = dateKeyFormat.format(new Date());
const dateTag = date => `<time datetime="${date}">${dateFormat.format(new Date(date))}</time>`;
const checkTag = timestamp => `<time datetime="${escapeHtml(timestamp)}">${timestampFormat.format(new Date(timestamp))} IST</time>`;
const latestCheck = Object.values(statuses).map(status=>status.attemptedAt).filter(Boolean).sort().at(-1);
const unavailableCount = Object.values(statuses).filter(status=>!status.ok).length;

function updateCard(entry, archive, hidden=false) {
 const source = sources[entry.source];
 const heading = archive ? 'h2' : 'h3';
 const review = archive ? reviewedUpdates[entry.key] : undefined;
 const reviewedDetails = review ? [
  ['Who it affects',review.affects && escapeHtml(review.affects)],
  ['What changed',review.summary && escapeHtml(review.summary)],
  ['What to do',review.action && escapeHtml(review.action)],
  ['Effective date',review.effective && dateTag(review.effective)],
  ['Deadline',review.deadline && dateTag(review.deadline)],
 ].filter(([,value])=>value).map(([label,value])=>`<dt>${label}</dt><dd>${value}</dd>`).join('') : '';
 return `<article class="${archive?'regulatory-row':'detail-card regulatory-card'}" data-update-category="${source.category}"${hidden?' hidden':''}>
 <div class="regulatory-notice"><p class="regulatory-meta">${escapeHtml(source.name)} <span aria-hidden="true">·</span> ${dateTag(entry.published)}</p><${heading}>${escapeHtml(entry.title)}</${heading}>${reviewedDetails?`<dl class="regulatory-details">${reviewedDetails}</dl>`:''}</div>
 ${action(escapeHtml(officialUrl(entry.url)),'Official source')}
 </article>`;
}

function upcomingDeadlines() {
 const upcoming = filingDeadlines.filter(({date})=>date>=today).sort((a,b)=>a.date.localeCompare(b.date));
 return `<aside class="regulatory-deadlines" aria-labelledby="deadline-heading"><h2 id="deadline-heading">Upcoming Deadlines</h2><ul>${upcoming.map(({title,date,audience,url})=>`<li data-filing-date="${date}">${dateTag(date)} ${link(escapeHtml(officialUrl(url)),escapeHtml(title))}<p>${escapeHtml(audience)}</p></li>`).join('')}</ul><p data-no-deadlines${upcoming.length?' hidden':''}>Check the official calendar for filing dates and extensions.</p>${action('https://www.incometaxindia.gov.in/tax-calendar','Official income tax calendar')}</aside>`;
}
function sourceStatus() {
 return `<details class="regulatory-sources"><summary>Official sources and check status</summary><ul>${Object.entries(sources).map(([key,source])=>{
  const status = statuses[key];
  const checked = status?.ok ? `Checked ${checkTag(status.succeededAt)}` : status
   ? `Latest check unavailable${status.succeededAt?`. Last successful check ${checkTag(status.succeededAt)}`:''}` : 'Automatic check pending';
  return `<li>${link(escapeHtml(source.page),escapeHtml(source.name))} <small>${checked}</small></li>`;
 }).join('')}</ul></details>`;
}

export function regulatoryUpdates(archive=false) {
 const filters = `<div class="regulatory-controls" hidden><div class="regulatory-filters" role="group" aria-label="Filter regulatory updates">${[['','All Updates'],...Object.entries(categories)].map(([id,label])=>`<button type="button" data-regulatory-filter="${id}" aria-pressed="${id?'false':'true'}">${escapeHtml(label)}</button>`).join('')}</div>${archive?'<label class="regulatory-search">Search updates<input type="search" data-regulatory-search placeholder="Search by topic or source"></label>':''}</div>`;
 const freshness = `<p class="regulatory-meta regulatory-check">${latestCheck?`Last checked ${checkTag(latestCheck)}.`:'Published notices from official sources.'}${unavailableCount?' Some sources could not be checked.':''}</p>`;
 const remaining = {gst:3,mca:3,news:3};
 const cards = archive ? records : records.filter(entry=>remaining[sources[entry.source].category]-- > 0);
 return `<section class="wrap section regulatory-updates${archive?' regulatory-archive':''}" data-regulatory-updates${archive?'':' data-update-limit="3"'} aria-label="Regulatory updates">
 ${archive ? freshness+sourceStatus()+upcomingDeadlines() : `<div class="inline-heading"><h2>Regulatory Updates</h2>${action(regulatoryPath,'View All Updates')}</div>`}
 ${filters}<p data-regulatory-status role="status"></p>
 <div class="${archive?'regulatory-list':'grid regulatory-grid'}">${cards.map((entry,index)=>updateCard(entry,archive,!archive && index>=3)).join('')}</div>
 ${archive?'':freshness}
 </section>`;
}
