import {buildKits} from './kits.mjs';
import {head,menu,footer} from './layout.mjs';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export async function writeProjectHome(products,taxonomy){
 const beacon='<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=\'{"token":"912abcf842b24c7b807062b20a57be20","spa":false}\'></script>';
 const list=products.filter(p=>p.status==='Released').sort((a,b)=>b.catalogNumber-a.catalogNumber);
 const cards=items=>items.map((p,i)=>{
  const name=esc(p.webPage?.displayName||p.name),url='/portable/'+p.id+'/';
  return `<article data-group="${esc(p.purpose)}" data-id="${p.id}" data-tags="${esc(p.searchKeywords.join(' '))}">
   <a class="poster" href="${url}" aria-label="${name}"><img src="/${p.cover}" alt="" loading="${i<4?'eager':'lazy'}" width="1200" height="1800"></a>
   <div class="meta">AZ-${String(p.catalogNumber).padStart(3,'0')} / ${esc(p.purpose)} <button aria-pressed="false" aria-label="Save ${name}">☆</button></div>
   <h2><a href="${url}">${name}</a></h2><p>${esc(p.summary)}</p>
   <div class="actions"><a href="${url}">Details →</a><a href="/${p.links.download}" download>↓ ZIP · ${Math.ceil(p.downloadBytes/1024)} KB</a></div>
  </article>`;
 }).join('\n');
 const template=await readFile('site/home.html','utf8');
 const base='https://archivez.emabdc.uk';
 const paths=[];
 const groupList=Object.entries(taxonomy.categories).map(([key,c])=>({
  ...c,items:list.filter(p=>(p.purpose==='writing'?'learning':p.purpose)===key)
 })).filter(c=>c.items.length);
 async function page(slug,title,items=list,active=slug,extra=''){
  const path=slug?'/'+slug+'/':'/';
  let html=template.replace('@menu',()=>menu(active)).replace('@head',head).replace('@footer',()=>footer).replace('@analytics',()=>beacon);
  if(slug){
   html=html.replace(/<title>.*?<\/title>/,'<title>'+esc(title)+' · THE DAMN ARCHIVEZ</title>')
    .replace('href="'+base+'/"','href="'+base+(slug==='catalog'?'/portablez/':path)+'"')
    .replace(/<section class="hero">[\s\S]*?<\/section>/,()=>'<h1 class="az-title">'+esc(title)+'</h1>'+extra);
  }
  if(!slug){
   const picks=['outline-to-scene-cards','source-quote-ledger','constraint-collision-review'].map(id=>list.find(p=>p.id===id)).filter(Boolean);
   for(const p of list){if(picks.length>=3)break;if(!picks.includes(p))picks.push(p);}
   const posters=picks.map((p,i)=>{
    const name=esc(p.webPage?.displayName||p.name);
    return '<a class="hero-poster" href="/portable/'+p.id+'/"><img src="/'+esc(p.cover)+'" alt="" width="1200" height="1800" decoding="async"'+(i===0?' fetchpriority="high"':'')+'><span>'+name+'</span></a>';
   }).join('');
   html=html.replace('<!--HERO_COVERS-->',()=>'<div class="hero-cover-feature"><div class="hero-cover-label">FROM THE ARCHIVE <span>01–0'+picks.length+'</span></div><div class="hero-cover-grid">'+posters+'</div></div>');
   const shelves=[['writers','Writers & Authors'],['educators','Teachers & Trainers'],['creators','Creators & Marketers'],['business','Founders & Teams'],['researchers','Researchers & Analysts'],['builders','Designers & Developers']].map(([key,label])=>({key,label,count:list.filter(p=>p.audiences.includes(key)).length})).filter(x=>x.count);
   const shelfLinks=shelves.map(({key,label,count})=>'<a href="/catalog/?audience='+key+'&amp;display=poster&amp;order=newest"><strong>'+esc(label)+'</strong><span>'+count+' Portables ↗</span></a>').join('');
   html=html.replace(/<section id="files"[\s\S]*?<\/section>/,()=>'<section id="files" class="home-shelves" aria-labelledby="home-shelves-title"><div class="section-top"><h2 id="home-shelves-title">Browse by audience</h2><a href="/catalog/">Browse all '+list.length+' →</a></div><div class="home-shelf-grid">'+shelfLinks+'</div></section>');
   const drops=list.slice(0,4).map(p=>`<a href="/portable/${p.id}/"><img loading="lazy" src="/${p.cover}" alt=""><small>AZ-${String(p.catalogNumber).padStart(3,'0')}</small>${esc(p.webPage.displayName||p.name)}<span>↗</span></a>`).join('');
   html=html.replace('<section id="guide">',`<section class="drops"><div class="section-top"><h2>Fresh Drops</h2><a href="/latest/">All releases →</a></div>${drops}</section><section class="close-archive"><h2>Curated collections.</h2><a href="/collections/" class="cta">Explore collections ↗</a></section><section id="guide">`);
  }else html=html.replace(/<!--landing-->[\s\S]*?<!--endlanding-->/g,'');
  if(slug!=='about'&&slug)html=html.replace(/<section id="guide">[\s\S]*?<\/section>/,'');
  if(['about','categories','collections','404'].includes(slug))html=html.replace(/<section id="files"[\s\S]*?<\/section>/,'');
  if(slug==='favorites')html=html.replace('<div class="grid">','<div class="grid" hidden>').replace('No matches.','No saved matches. Star a Portable to keep it on this device.').replace('Clear filters','Browse Portablez');
  html=html.replaceAll('@count',items.length)
   .replace('@filters',()=>[...new Set(items.map(p=>p.purpose))].sort().map(g=>`<button data-group="${esc(g)}">${esc(g)}</button>`).join(''))
   .replace('@cards',()=>cards(items));
  if(slug==='favorites')html=html.replace('</main>','<section class="recent" hidden><h2>Recently viewed</h2><button>Clear history</button></section></main>');
  if(slug==='404')return writeFile('dist/404.html',html.replace('<head>','<head><meta name="robots" content="noindex">'));
  await mkdir('dist'+path,{recursive:true});
  await writeFile('dist'+path+'index.html',html);
  if(slug&&slug!=='catalog')paths.push(base+path);
 }
 await page('','Home');

 const audienceCopy={
  writers:'Plan scenes, sharpen drafts and protect your voice.',
  educators:'Design lessons, activities and checks that teach.',
  creators:'Find ideas, shape messages and make visual assets.',
  business:'Clarify briefs, decisions and what teams do next.',
  researchers:'Trace sources, check claims and keep context.',
  builders:'Prototype, define requirements and catch conflicts.'
 };
 const leadCovers={
  writers:['outline-to-scene-cards','scene-promise-audit'],
  educators:['objection-to-exercise','facilitation-run-of-show'],
  creators:['voice-constraint-card','slide-argument-architect'],
  business:['client-brief-gap-map','decision-log-distiller'],
  researchers:['source-quote-ledger','evidence-based-reasoning'],
  builders:['acceptance-criteria-builder','constraint-collision-review']
 };
 const audienceCards=Object.entries(taxonomy.audiences).map(([key,label])=>{
  const matches=list.filter(p=>p.audiences.includes(key));
  if(!matches.length)return '';
  const leads=(leadCovers[key]??[]).map(id=>matches.find(p=>p.id===id)).filter(Boolean);
  const picks=[...leads,...matches.filter(p=>!leads.includes(p))].slice(0,2);
  return '<a class="audience-tile" href="/catalog/?audience='+encodeURIComponent(key)+'&amp;display=poster&amp;order=newest">'+
    '<span class="audience-art" aria-hidden="true">'+picks.map(p=>'<img src="/'+esc(p.cover)+'" alt="" width="1200" height="1800" loading="lazy" decoding="async">').join('')+'</span>'+
    '<span class="audience-tile-copy"><strong>'+esc(label)+'</strong><span class="audience-description">'+esc(audienceCopy[key]??'Browse matching workflows.')+'</span>'+
    '<span class="audience-count">'+matches.length+' '+(matches.length===1?'Portable':'Portables')+'</span></span></a>';
 }).join('');
 const audienceExplorer='<section id="audienceExplorer" class="audience-explorer" aria-labelledby="audienceTitle"><div class="audience-top"><h1 id="audienceTitle">Browse by audience</h1><a href="#homeSystems" id="browseAllAudiences">All '+list.length+' Portables <span aria-hidden="true">↓</span></a></div><div class="audience-grid">'+audienceCards+'</div></section>';
 const archive=(await readFile('site/catalog.html','utf8')).replace('@head',head).replace('@menu',()=>menu('catalog')).replace('<!--AUDIENCE_EXPLORER-->',()=>audienceExplorer)
  .replace('<!--CATALOG_TAXONOMY-->',()=>'<script type="application/json" id="catalogTaxonomy">'+JSON.stringify(taxonomy).replaceAll('<','\\u003c')+'</script>');
 for(const slug of ['portablez','catalog']){
  await mkdir('dist/'+slug,{recursive:true});
  await writeFile('dist/'+slug+'/index.html',archive);
 }
 paths.push(base+'/catalog/');
 await mkdir('dist/collections',{recursive:true});
 await page('collections','Collections',list,'collections','<p>Pick a kit or <a href="/categories/"><u>browse by category →</u></a></p>'+buildKits(list,esc));
 await page('404','404 / Disk missing',list,'404','<a class="cta" href="/catalog/">Return to the archive →</a>');
 await writeFile('dist/index-list.json',JSON.stringify(list.map(p=>[p.id,p.webPage.displayName||p.name,p.cover])));
 await page('latest','Latest releases',list.slice(0,10));
 await page('favorites','Favorites');
 await page('about','About Archivez');
 await page('categories','Categories',list,'categories','<div class="az-cats">'+groupList.map(c=>`<a href="/category/${c.slug}/">${esc(c.label)}<small>${c.items.length} Portablez →</small></a>`).join('')+'</div>');
 for(const c of groupList)await page('category/'+c.slug,c.label,c.items,'categories','<p>'+esc(c.description)+'</p>');
 const xml=await readFile('dist/sitemap.xml','utf8');
 await writeFile('dist/sitemap.xml',xml.replace('</urlset>',paths.map(path=>'<url><loc>'+path+'</loc></url>').join('\n')+'</urlset>'));
}
