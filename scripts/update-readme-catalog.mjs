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
    return '| ['+title+'](<'+detail+'>) | '+summary+' | [ZIP](<'+link(zip, origin)+'>) |';
  });
  return [start, '', '**'+records.length+' published Portables** · [Browse in the app]('+origin+'/)', '',
    '| Portable | What it does | Download |', '| --- | --- | --- |', ...lines, '', end].join('\n');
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
const i = text.indexOf(start), j = text.indexOf(end);
if(i===-1 || j<i || text.indexOf(start,i+1)!==-1 || text.indexOf(end,j+1)!==-1) throw new Error('Expected exactly one catalog table block in README.md');
const next = text.slice(0,i) + renderPortableTable(products) + text.slice(j+end.length);
if(process.argv.includes('--check')){if(next!==text)throw new Error('README catalog is out of sync. Run node scripts/update-readme-catalog.mjs.');}
else if(next!==text)await writeFile(readmePath,next);
