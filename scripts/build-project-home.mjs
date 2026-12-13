import {mkdir,readFile,writeFile} from 'node:fs/promises';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export async function writeProjectHome(products){
 const source=await readFile('dist/index.html','utf8');
 const beacon=source.match(/<script\b[^>]*src="https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js"[^>]*><\/script>/)?.[0]||'';
 await mkdir('dist/catalog',{recursive:true});
 await writeFile('dist/catalog/index.html',source.replace('<head>','<head><link rel="canonical" href="https://archivez.emabdc.uk/catalog/">'));
 const list=products.filter(p=>p.status==='Released').sort((a,b)=>b.catalogNumber-a.catalogNumber);
 const cards=list.map((p,i)=>{
  const name=esc(p.webPage?.displayName||p.name),url='/portable/'+p.id+'/';
  return `<article data-group="${esc(p.purpose)}" data-id="${p.id}" data-tags="${esc(p.searchKeywords.join(' '))}">
   <a class="poster" href="${url}" aria-label="${name}"><img src="/${p.cover}" alt="" loading="${i<4?'eager':'lazy'}" width="1200" height="1800"></a>
   <div class="meta">#${String(p.catalogNumber).padStart(3,'0')} / ${esc(p.purpose)} <button aria-pressed="false" aria-label="Save ${name}">☆</button></div>
   <h2><a href="${url}">${name}</a></h2><p>${esc(p.summary)}</p>
   <div class="actions"><a href="${url}">Details →</a><a href="/${p.links.download}" download>↓ ZIP · ${Math.ceil(p.downloadBytes/1024)} KB</a></div>
  </article>`;
 }).join('\n');
 const template=await readFile('site/home.html','utf8');
 await writeFile('dist/index.html',template.replaceAll('@count',list.length)
  .replace('@filters',()=>[...new Set(list.map(p=>p.purpose))].sort().map(g=>`<button data-group="${esc(g)}">${esc(g)}</button>`).join(''))
  .replace('@cards',()=>cards).replace('@analytics',()=>beacon));
}
