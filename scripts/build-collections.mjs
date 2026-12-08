import {mkdir,readFile,writeFile} from 'node:fs/promises';

const origin='https://plugmychat.emagumroad.workers.dev';
const hub='/collections/';
const token='<!--CURATED_COLLECTION-->';
const afterSelection='</div></section><section id="savedSystems"';
const activeCollectionsNav='<nav class="section-switch" aria-label="Browse Plug My Chat"><a data-browse="catalog" href="/">Catalog</a><a data-browse="collections" href="/collections/" aria-current="page">Collections</a></nav>';
function markCollection(html,path){
 const catalog='<a data-browse="catalog" href="/" aria-current="page">', collections='<a data-browse="collections" href="/collections/">';
 no(html.includes(catalog)&&html.includes(collections),'catalog navigation anchors missing');
 return html.replace(catalog,'<a data-browse="catalog" href="/">').replace(collections,()=>'<a data-browse="collections" href="/collections/"'+(path===hub?' aria-current="page"':' aria-current="location"')+'>');
}
function appendPath(html,block){
 no(html.split(token).length===2&&html.split(afterSelection).length===2,'catalog selection anchors missing');
 return html.replace(token,'').replace(afterSelection,()=>'</div></section>'+block+'<section id="savedSystems"');
}
const slugOk=s=>typeof s==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
const valid=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const pname=p=>p.webPage?.displayName||p.name;
const productPath=p=>'/portable/'+p.id+'/';
function no(condition,message){if(!condition)throw Error('Collections: '+message);}
function scaffold({title,description,path,body}){
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#ffffff"><meta name="description" content="'+esc(description)+'"><title>'+esc(title)+' | Plug My Chat</title><link rel="canonical" href="'+origin+path+'"><link rel="icon" href="/icons/plug.svg"><link rel="stylesheet" href="/css/collections.css"><link rel="manifest" href="/manifest.webmanifest"></head><body class="collection-page"><a class="collection-skip" href="#collection-main">Skip to content</a><header class="collection-top"><a href="/" class="collection-brand" aria-label="Plug My Chat catalog"><img src="/icons/plug.svg" width="24" height="24" alt="">Plug My Chat</a>'+activeCollectionsNav+'</header><main id="collection-main" class="collection-main">'+body+'</main></body></html>\n';
}
function stepsHtml(c,byId){
 return '<ol class="collection-steps">'+c.steps.map(s=>{
   const p=byId.get(s.id);
   return '<li><div class="collection-step"><img src="/'+esc(p.cover)+'" alt="" width="56" height="84" loading="lazy" decoding="async"><div><h2>'+esc(s.task)+'</h2><p>'+esc(s.handoff)+'</p><a class="collection-link" href="'+productPath(p)+'">'+esc(pname(p))+' <span aria-hidden="true">→</span></a></div></div></li>';
 }).join('')+'</ol>';
}
export async function writeCollectionPages(products,taxonomy){
 const config=JSON.parse(await readFile('config/curated-collections.json','utf8'));
 no(config.version===1&&Array.isArray(config.collections)&&config.collections.length>0,'invalid curated collections registry');
 const byId=new Map(products.filter(p=>p.status==='Released'&&p.webPage).map(p=>[p.id,p]));
 const used=new Set(),paths=new Set(),specs=[];
 for(const c of config.collections){
  no(c&&slugOk(c.slug)&&!used.has(c.slug),'invalid or duplicated collection slug');used.add(c.slug);
  no(valid(c.title,64)&&valid(c.promise,175)&&valid(c.example,370),'incomplete copy for '+c.slug);
  no(Array.isArray(c.steps)&&c.steps.length>=2&&c.steps.length<=6,'expected two to six steps in '+c.slug);
  const local=new Set();
  for(const s of c.steps){no(s&&slugOk(s.id)&&byId.has(s.id)&&!local.has(s.id),'unreleased, invalid or duplicated Portable '+s?.id+' in '+c.slug);local.add(s.id);no(valid(s.task,70)&&valid(s.handoff,235),'invalid step for '+s.id);}
  let path=hub+c.slug+'/';
  if(c.category){const cat=taxonomy.categories[c.category];no(cat&&cat.slug&&c.path==='/category/'+cat.slug+'/','existing category mismatch '+c.slug);no(c.steps.every(s=>byId.get(s.id).purpose===c.category),'category path has a step outside the category '+c.slug);path=c.path;}
  else no(c.path===undefined,'paths are generated unless using an existing category');
  no(!paths.has(path),'duplicate public route '+path);paths.add(path);
  specs.push({c,path});
 }
 const cards=specs.map(({c,path})=>'<li class="collection-index-card"><h2><a href="'+path+'">'+esc(c.title)+' <span aria-hidden="true">→</span></a></h2><p>'+esc(c.promise)+'</p><span class="collection-small">'+c.steps.length+'-step starter path</span></li>').join('');
 const index=scaffold({title:'Curated Collections',description:'Practical paths through the Plug My Chat catalog. Choose a goal and follow a short sequence of Portable AI workflows.',path:hub,body:'<h1>Curated Collections</h1><p class="collection-lead">Choose a collection for your work. Each landing page explains what it helps you do and gives you a focused selection of Portables to use right away.</p><ul class="collection-index">'+cards+'</ul>'});
 await mkdir('dist'+hub,{recursive:true});await writeFile('dist'+hub+'index.html',index);
 const published=[hub];
 const catalog=await readFile('dist/index.html','utf8');
 no(catalog.split(token).length===2&&catalog.includes('<!--CATEGORY_HEADING-->'),'catalog shell anchors missing');
 for(const {c,path} of specs){
  const example='<aside class="collection-example" aria-label="Example"><strong>Example</strong><p>'+esc(c.example)+'</p></aside>';
  if(c.category){
   const f='dist'+path+'index.html',s=await readFile(f,'utf8');
   no(s.split(token).length===2,'missing writer path insertion point');
   const block='<div class="collection-bridge"><details><summary>Start here: '+c.steps.length+' steps for writers</summary><p>'+esc(c.promise)+'</p>'+stepsHtml(c,byId)+example+'</details></div>';
   await writeFile(f,markCollection(appendPath(s,block),path));
   continue; // This canonical category URL is already in the sitemap.
  }
  const hero='<section class="category-page-heading collection-catalog-heading" aria-labelledby="collectionTitle"><div class="category-title-row"><h1 id="collectionTitle">'+esc(c.title)+'</h1><span class="category-count" aria-label="'+c.steps.length+' Portables">'+c.steps.length+'</span></div><p>'+esc(c.promise)+'</p></section>';
  const bridge='<div class="collection-bridge collection-catalog-path"><details><summary>Suggested path <span>· '+c.steps.length+' steps</span></summary>'+stepsHtml(c,byId)+example+'</details></div>';
  const data=JSON.stringify({title:c.title,ids:c.steps.map(s=>s.id)}).replace(/</g,'\\u003c');
  const links=c.steps.map(s=>'<li><a href="'+productPath(byId.get(s.id))+'">'+esc(pname(byId.get(s.id)))+'</a></li>').join('');
  const page=markCollection(appendPath(catalog,bridge),path).replace('<head>','<head><base href="/"><link rel="canonical" href="'+origin+path+'">')
   .replace(/<title>[^<]*<\/title>/,'<title>'+esc(c.title)+' | Plug My Chat</title>')
   .replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+esc(c.promise)+'">')
   .replace('<body>','<body data-collection="'+esc(c.slug)+'">')
   .replace('<!--CATEGORY_HEADING-->',()=>hero)
   .replace('id="homeSystemsTitle" class="home-sr-only"','id="homeSystemsTitle" class="collection-results-heading"')
   .replace(/<noscript><nav aria-label="Portable product pages">.*?<\/nav><\/noscript>/s,()=>'<noscript><nav aria-label="Selected Portables"><ul>'+links+'</ul></nav></noscript>')
   .replace('<script src="/js/app.js" defer>','<script type="application/json" id="collectionSelection">'+data+'</script><script src="/js/app.js" defer>');
  await mkdir('dist'+path,{recursive:true});
  await writeFile('dist'+path+'index.html',page);
  published.push(path);
 }
 const f='dist/sitemap.xml',s=await readFile(f,'utf8');
 no(s.includes('</urlset>'),'missing sitemap end');
 await writeFile(f,s.replace('</urlset>',published.map(path=>'  <url><loc>'+origin+path+'</loc></url>\n').join('')+'</urlset>'));
 console.log('PLUGMYCHAT: built '+specs.length+' curated collection(s).');
}
