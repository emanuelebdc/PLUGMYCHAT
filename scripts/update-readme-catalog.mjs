import { readdir, readFile, writeFile } from 'node:fs/promises';

const base = 'https://plugmychat.emagumroad.workers.dev';
const start = '<!-- PORTABLES:START -->';
const end = '<!-- PORTABLES:END -->';
const cell = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replace(/[|\[\]\\*_`]/g, '\\$&').replace(/\s+/g,' ').trim();
const link = (path, origin) => {
  const url = new URL(path, origin);
  if(url.protocol !== 'https:' || url.username || url.password) throw new Error('Public downloads require an HTTPS URL.');
  return url.href;
};
function renderPortableTable(products, origin = base) {
  const records = products.filter(p => p.status === 'Released').sort((a,b)=>
    String(a.webPage?.displayName || a.displayName || a.name).localeCompare(String(b.webPage?.displayName || b.displayName || b.name),'en'));
  const seen = new Set();
  const lines=records.map(p => {
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.id) || seen.has(p.id)) throw new Error('Invalid or duplicate Portable ID: '+p.id);
    seen.add(p.id);
    const zip = p.links?.download;
    if(!zip) throw new Error('Missing released package: '+p.id);
    const title = cell(p.webPage?.displayName || p.displayName || p.name);
    const summary = cell(p.summary || p.claim);
    const detail = link(p.webPage ? '/portable/'+p.id+'/' : '/#'+p.id, origin);
    return '| **['+title+'](<'+detail+'>)**'+(summary?'<br>'+summary:'')+' | [ZIP](<'+link(zip, origin)+'>) |';
  });
  return [start, '', '**'+records.length+' published Portables** · [Browse in the app]('+origin+'/)', '',
    '| Portable | Download |', '| --- | --- |', ...lines, '', end].join('\n');
}

const logStart = '<!-- RELEASES:START -->';
const logEnd = '<!-- RELEASES:END -->';
const dateLabel = value => new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T00:00:00Z'));

function renderReleaseLog(products, registry, origin = base) {
  if(registry.schemaVersion !== 1 || registry.timezone !== 'Europe/Rome' || !registry.entries || typeof registry.entries !== 'object') throw new Error('Invalid release history registry.');
  const groups = new Map();
  for(const p of products.filter(p => p.status === 'Released')) {
    const historical = Object.hasOwn(registry.entries,p.id) ? registry.entries[p.id] : null;
    const date = historical?.publishedOn ?? p.publishedOn;
    if(historical && p.publishedOn && historical.publishedOn !== p.publishedOn) throw new Error('Cannot override the first release date for '+p.id);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '') || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date) {
      throw new Error('Missing or invalid first publication date for '+p.id+'; set publishedOn to YYYY-MM-DD.');
    }
    const group = groups.get(date) ?? [];
    group.push(p);
    groups.set(date,group);
  }
  const batches = [...groups].sort(([a],[b]) => b.localeCompare(a));
  const names = p => String(p.webPage?.displayName || p.displayName || p.name);
  const items = ps => [...ps].sort((a,b)=>names(a).localeCompare(names(b),'en')).map(p=>'- ['+cell(names(p))+'](<'+link(p.webPage ? '/portable/'+p.id+'/' : '/#'+p.id,origin)+'>)');
  if(!batches.length) return [logStart,'','No public releases yet.','',logEnd].join('\n');
  const [[date,latest],...past] = batches;
  const lines = [logStart,'','**'+dateLabel(date)+'** · '+latest.length+(latest.length===1?' new Portable':' new Portables'),'',...items(latest)];
  if(past.length) {
    lines.push('','<details>','<summary><strong>Earlier releases</strong></summary>','');
    for(const [d,ps] of past) lines.push('**'+dateLabel(d)+'** · '+ps.length+(ps.length===1?' new Portable':' new Portables'),'',...items(ps),'');
    lines.push('</details>');
  }
  return [...lines,'',logEnd].join('\n');
}

function replaceBlock(text,start,end,block) {
  const i=text.indexOf(start), j=text.indexOf(end);
  if(i===-1 || j<i || text.indexOf(start,i+1)!==-1 || text.indexOf(end,j+1)!==-1) throw new Error('Expected exactly one '+start+' block in README.md');
  return text.slice(0,i) + block + text.slice(j+end.length);
}

const productsDir = new URL('../products/', import.meta.url);
const readmePath = new URL('../README.md', import.meta.url);
const products = [];
for(const entry of await readdir(productsDir,{withFileTypes:true})) {
  if(!entry.isDirectory()) continue;
  try { products.push(JSON.parse(await readFile(new URL(encodeURIComponent(entry.name)+'/product.json',productsDir),'utf8'))); }
  catch(error) {if(error.code!=='ENOENT')throw error;}
}
const text = await readFile(readmePath,'utf8');
const registry = JSON.parse(await readFile(new URL('../config/catalog-releases.json',import.meta.url),'utf8'));
const withCatalog = replaceBlock(text,start,end,renderPortableTable(products));
const next = replaceBlock(withCatalog,logStart,logEnd,renderReleaseLog(products,registry));
if(process.argv.includes('--check')){if(next!==text)throw new Error('README catalog or release log is out of sync. Run node scripts/update-readme-catalog.mjs.');}
else if(next!==text)await writeFile(readmePath,next);
