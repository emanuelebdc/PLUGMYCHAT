import {head,menu,footer} from './layout.mjs';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export async function writeProjectHome(products,taxonomy){
 const beacon='<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=\'{"token":"912abcf842b24c7b807062b20a57be20","spa":false}\'></script>';
 const list=products.filter(p=>p.status==='Released').sort((a,b)=>b.catalogNumber-a.catalogNumber);
 const cards=items=>items.map((p,i)=>{
  const name=esc(p.webPage?.displayName||p.name),url='/portable/'+p.id+'/';
  return `<article data-group="${esc(p.purpose)}" data-id="${p.id}" data-tags="${esc(p.searchKeywords.join(' '))}">
   <a class="poster" href="${url}" aria-label="${name}"><img src="/${p.thumbnail||p.cover}" alt="" loading="${i<4?'eager':'lazy'}" width="1200" height="1800"></a>
   <div class="meta">AZ-${String(p.catalogNumber).padStart(3,'0')} / ${esc(p.purpose)} <button aria-pressed="false" aria-label="Save ${name}">☆</button></div>
   <h2><a href="${url}">${name}</a></h2><p>${esc(p.summary)}</p>
   ${p.focus?'<span class="listing-focus"><span class="listing-focus-use">'+esc(p.focus.use)+'</span><span class="listing-focus-audience">For '+esc(p.focus.audience)+'</span></span>':''}
   <div class="actions"><a href="${url}">Details →</a><a href="/${p.links.download}" download>↓ ZIP · ${Math.ceil(p.downloadBytes/1024)} KB</a></div>
  </article>`;
 }).join('\n');
 const collectionEntries=JSON.parse(await readFile('config/collections.json','utf8'));
 const collectionIDs=new Set(),releaseById=new Map(list.map(p=>[p.id,p]));
 const directoryCovers=new Set();
 for(const col of collectionEntries){
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(col.id)||collectionIDs.has(col.id)||typeof col.title!=='string'||!col.title.trim()||typeof col.desc!=='string'||!col.desc.trim()||![col.audience,col.purpose].every(label=>typeof label==='string'&&label.trim()&&label.length<=34)||!Array.isArray(col.items)||col.items.length<3||new Set(col.items).size!==col.items.length||col.items.some(id=>!releaseById.has(id))||!Array.isArray(col.covers)||col.covers.length!==2||new Set(col.covers).size!==2||col.covers.some(id=>!col.items.includes(id)))throw Error('Invalid curated collection: '+col.id);
  for(const id of col.covers){if(directoryCovers.has(id))throw Error('Repeated collection cover: '+id);directoryCovers.add(id);}
  collectionIDs.add(col.id);
 }
 function collectionCovers(col,loading='lazy'){
  return col.covers.map(id=>{
   const p=releaseById.get(id);
   return '<img src="/'+esc(p.thumbnail||p.cover)+'" alt="" width="'+(p.thumbnail?384:1200)+'" height="'+(p.thumbnail?576:1800)+'" loading="'+loading+'" decoding="async">';
  }).join('');
 }
 function collectionTags(col){
  return '<span class="collection-tags"><span class="collection-tag collection-for">For '+esc(col.audience)+'</span><span class="collection-tag collection-purpose">'+esc(col.purpose)+'</span></span>';
 }
 function collectionDirectory(){
  const rows=collectionEntries.map((col,i)=>{
   const title=esc(col.title), where='/collections/'+col.id+'/';
   const entries=col.items.map(id=>{
    const p=releaseById.get(id);
    return '<li><a href="/portable/'+id+'/"><span>'+esc(p.webPage?.displayName||p.name)+'</span><span class="collection-entry-arrow" aria-hidden="true">↗</span></a></li>';
   }).join('');
   return '<div class="collection-shelf" role="group" aria-labelledby="shelf-'+col.id+'">'+
    '<div class="collection-shelf-intro"><p class="collection-shelf-kicker"><span>'+esc(col.audience)+'</span><span>'+esc(col.purpose)+'</span></p>'+
    '<a class="collection-shelf-link" href="'+where+'"><div class="collection-shelf-caption">'+
    '<h3 id="shelf-'+col.id+'">'+title+'</h3><span class="collection-shelf-desc">'+esc(col.desc)+'</span>'+
    '<span class="collection-shelf-cta">VIEW COLLECTION <span aria-hidden="true">↗</span></span></div>'+
    '<span class="collection-shelf-art" aria-hidden="true">'+collectionCovers(col,i===0?'eager':'lazy')+'</span></a></div>'+
    '<ul class="collection-entries" aria-label="Portables in '+title+'">'+entries+'</ul></div>';
  }).join('');
  return '<section id="homeCollections" class="audience-explorer home-collections" aria-labelledby="collectionsTitle"><div class="audience-top"><h2 id="collectionsTitle">Collections</h2></div><div class="collection-shelves">'+rows+'</div></section>';
 }
 const aboutHome='<section id="about" class="home-about" aria-labelledby="home-about-title">'+
  '<div class="section-top"><h2 id="home-about-title">About</h2></div>'+
  '<p class="home-about-lead">I built Archivez to keep good workflows out of forgotten chats. These are my tools, shared so you can make them yours.</p>'+
  '<div class="home-about-topics"><details><summary>Why I built it</summary><p>I kept losing useful work in old chats. Now I keep the instructions and supporting files together, so I can reuse, inspect and adapt them instead of rebuilding from scratch.</p></details>'+
  '<details><summary>How to use a Portable</summary><ol><li>Pick a collection or search PORTABLEZ. Open a card to see what the workflow gives you.</li><li>Press COPY and paste the full prompt into a compatible AI chat. Pasting starts the workflow; no upload is required.</li><li>Choose ZIP if you want to keep or adapt the separate source files.</li></ol></details></div>'+
  '<a class="archivez-signature" href="https://emanuelebdc.com/">Emanuele BDC ↗</a></section>';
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
    .replace(/<section class="hero(?:\s[^"]*)?">[\s\S]*?<\/section>/,()=>'<h1 class="az-title">'+esc(title)+'</h1>'+extra);
  }
  if(!slug){
   const heroPosters=["client-brief-gap-map","voice-constraint-card","constraint-collision-review"].map(id=>releaseById.get(id)).filter(Boolean).map(p=>'<a href="/portable/'+p.id+'/" aria-label="'+esc(p.webPage?.displayName||p.name)+'"><img src="/'+esc(p.thumbnail||p.cover)+'" alt="" width="'+(p.thumbnail?384:1200)+'" height="'+(p.thumbnail?576:1800)+'" decoding="async"><span class="archivez-hero-plate">'+esc(p.webPage?.displayName||p.name)+'</span></a>').join('');
   html=html.replace('@heroPosters',()=>heroPosters);
   html=html.replace(/<section id="files"[\s\S]*?<\/section>/,()=>collectionDirectory());
   const drops=list.slice(0,4).map(p=>'<a class="drop-plate" href="/portable/'+p.id+'/"><img width="384" height="576" loading="lazy" decoding="async" src="/'+esc(p.thumbnail||p.cover)+'" alt=""><span>'+esc(p.webPage?.displayName||p.name)+' <span aria-hidden="true">↗</span></span></a>').join('');
   html=html.replace('<section id="guide">',`<section class="drops"><div class="section-top"><h2>Fresh Drops</h2><a href="/latest/">All releases →</a></div><div class="drops-plates">${drops}</div></section><section id="guide">`);
  }
  if(slug!=='about'){
   html=html.replace(/<!--landing-->[\s\S]*?<!--endlanding-->/g,'').replace(/<section id="guide">[\s\S]*?<\/section>/,()=>slug?'':aboutHome);
  }else html=html.replaceAll('<!--landing-->','').replaceAll('<!--endlanding-->','');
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
 const audienceCards=Object.entries(taxonomy.audiences).map(([key,label],i)=>{
  const matches=list.filter(p=>p.audiences.includes(key));
  if(!matches.length)return '';
  const leads=(leadCovers[key]??[]).map(id=>matches.find(p=>p.id===id)).filter(Boolean);
  const picks=[...leads,...matches.filter(p=>!leads.includes(p))].slice(0,2);
  return '<a class="audience-tile" href="/catalog/?audience='+encodeURIComponent(key)+'&amp;order=newest">'+
    '<span class="audience-art" aria-hidden="true">'+picks.map(p=>'<img src="/'+esc(p.thumbnail||p.cover)+'" alt="" width="'+(p.thumbnail?384:1200)+'" height="'+(p.thumbnail?576:1800)+'" loading="'+(i<2?'eager':'lazy')+'" decoding="async">').join('')+'</span>'+
    '<span class="audience-tile-copy"><strong>'+esc(label)+'</strong><span class="audience-description">'+esc(audienceCopy[key]??'Browse matching workflows.')+'</span>'+
    '<span class="audience-count">'+matches.length+' '+(matches.length===1?'Portable':'Portables')+'</span></span></a>';
 }).join('');
 function renderAudienceExplorer(onHome=false){
  const heading=onHome?'h2':'h1',all=onHome?'/catalog/?view=all&amp;order=nameAsc':'#homeSystems',direction=onHome?'↗':'↓';
  const allLink=onHome?'':'<a href="'+all+'" id="browseAllAudiences">All '+list.length+' Portables <span aria-hidden="true">'+direction+'</span></a>';
  return '<section id="audienceExplorer" class="audience-explorer" aria-labelledby="audienceTitle"><div class="audience-top"><'+heading+' id="audienceTitle">Browse by audience</'+heading+'>'+allLink+'</div><div class="audience-grid">'+audienceCards+'</div></section>';
 }
 await page('','Home');
 const audienceExplorer=renderAudienceExplorer();
 const archive=(await readFile('site/catalog.html','utf8')).replace('@head',head).replace('@menu',()=>menu('catalog')).replace('<!--COLLECTION_INTRO-->','').replace('<!--AUDIENCE_EXPLORER-->',()=>audienceExplorer)
  .replace('<!--CATALOG_TAXONOMY-->',()=>'<script type="application/json" id="catalogTaxonomy">'+JSON.stringify(taxonomy).replaceAll('<','\\u003c')+'</script>');
 for(const slug of ['portablez','catalog']){
  await mkdir('dist/'+slug,{recursive:true});
  await writeFile('dist/'+slug+'/index.html',archive);
 }
 paths.push(base+'/catalog/');
 await mkdir('dist/collections',{recursive:true});
 await page('collections','Collections',list,'collections',collectionDirectory());
 for(const col of collectionEntries){
  const href='/collections/'+col.id+'/';
  const heading='<section class="catalog-intro collection-intro collection-hero" aria-labelledby="collection-title">'+
   '<div class="collection-hero-copy"><a class="collection-back" href="/#homeCollections">← All collections</a><h1 id="collection-title">'+esc(col.title)+'</h1><p>'+esc(col.desc)+'</p>'+collectionTags(col)+'</div>'+
   '<div class="collection-hero-art" aria-hidden="true">'+collectionCovers(col,'eager')+'</div></section>';
  const data=JSON.stringify({...taxonomy,collection:{id:col.id,title:col.title,audience:col.audience,purpose:col.purpose,items:col.items}}).replaceAll('<','\\u003c');
  const html=(await readFile('site/catalog.html','utf8')).replace('@head',head).replace('@menu',()=>menu('catalog'))
   .replace('<!--COLLECTION_INTRO-->',()=>heading)
   .replace('<!--AUDIENCE_EXPLORER-->','')
   .replace('<!--CATALOG_TAXONOMY-->',()=>'<script type="application/json" id="catalogTaxonomy">'+data+'</script>')
   .replace('<title>Portablez | THE DAMN ARCHIVEZ</title>','<title>'+esc(col.title)+' | THE DAMN ARCHIVEZ</title>')
   .replace('href="'+base+'/catalog/"','href="'+base+href+'"');
  await mkdir('dist'+href,{recursive:true});await writeFile('dist'+href+'index.html',html);paths.push(base+href);
 }
 await page('404','404 / Disk missing',list,'404','<a class="cta" href="/catalog/">Return to the archive →</a>');
 await writeFile('dist/index-list.json',JSON.stringify(list.map(p=>[p.id,p.webPage.displayName||p.name,p.thumbnail||p.cover])));
 await page('latest','Latest releases',list.slice(0,10));
 await page('favorites','Favorites');
 await page('about','About Archivez');
 await page('categories','Categories',list,'categories','<div class="az-cats">'+groupList.map(c=>`<a href="/category/${c.slug}/">${esc(c.label)}<small>${c.items.length} Portablez →</small></a>`).join('')+'</div>');
 for(const c of groupList)await page('category/'+c.slug,c.label,c.items,'categories','<p>'+esc(c.description)+'</p>');
 const xml=await readFile('dist/sitemap.xml','utf8');
 await writeFile('dist/sitemap.xml',xml.replace('</urlset>',paths.map(path=>'<url><loc>'+path+'</loc></url>').join('\n')+'</urlset>'));
}
