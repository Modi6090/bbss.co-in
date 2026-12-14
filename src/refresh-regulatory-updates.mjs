import {mkdir, readFile, rename, writeFile} from 'node:fs/promises';
import {sources} from './regulatory-sources.mjs';

const seedFile = new URL('./data/regulatory-seed.json',import.meta.url);
const cacheFile = new URL('../.cache/regulatory-updates.json',import.meta.url);
const now = new Date().toISOString();
const today = new Intl.DateTimeFormat('en-CA',{dateStyle:'short',timeZone:'Asia/Kolkata'}).format(new Date(now));
const seed = JSON.parse(await readFile(seedFile,'utf8'));
const previous = await readFile(cacheFile,'utf8').then(JSON.parse,error=>{
 if (error.code!=='ENOENT') throw error;
 return {items:[],status:{}};
});
const records = new Map([...seed.items,...previous.items].map(entry=>[entry.key,entry]));
const status = {...seed.status,...previous.status};
const downloads = new Map();

async function download(url) {
 const response = await fetch(url,{
  headers:{accept:'application/json, text/html;q=0.9', 'user-agent':'BBSS Regulatory Updates (automated public notice reader)'},
  signal:AbortSignal.timeout(18_000),
 });
 if (!response.ok) throw new Error('HTTP '+response.status);
 return response.text();
}

const outcomes = await Promise.all(Object.entries(sources).map(async ([key,source])=>{
 try {
  const url = source.feed ?? source.page;
  if (!downloads.has(url)) downloads.set(url,download(url));
  const entries = source.parse(await downloads.get(url),source.page);
  if (!entries.length && !source.usePib) throw new Error('No dated notices with official links found');
  for (const {id,...entry} of entries) {
   if (entry.published>today) continue;
   const recordKey = key+':'+id;
   records.set(recordKey,{...entry,key:recordKey,source:key});
  }
  status[key] = {attemptedAt:now, succeededAt:now, ok:true};
  console.log(`${source.name}: ${entries.length} notices`);
  return true;
 } catch (error) {
  status[key] = {attemptedAt:now, succeededAt:status[key]?.succeededAt ?? null, ok:false};
  console.warn(`${source.name}: ${error.cause?.code ?? error.message}`);
  return false;
 }
}));
const items = [...records.values()].sort((a,b)=>b.published.localeCompare(a.published) || a.key.localeCompare(b.key));
await mkdir(new URL('../.cache/',import.meta.url),{recursive:true});
const temporary = new URL('.regulatory-updates-'+process.pid+'.tmp',new URL('../.cache/',import.meta.url));
await writeFile(temporary,JSON.stringify({items,status},null,2)+'\n');
await rename(temporary,cacheFile);
if (!outcomes.some(Boolean)) process.exitCode = 1;
