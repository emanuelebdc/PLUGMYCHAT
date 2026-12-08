import {mkdir,readFile,writeFile} from 'node:fs/promises';
const site='https://plugmychat.emagumroad.workers.dev';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export async function writeCategoryPages(products,taxonomy){
 const file='dist/index.html',source=await readFile(file,'utf8');
 const config='<script type="application/json" id="catalogTaxonomy">'+JSON.stringify(taxonomy).replace(/</g,'\\u003c')+'</script>';
 if(!source.includes('<!--CATALOG_TAXONOMY-->')||!source.includes('<!--CATEGORY_HEADING-->'))throw Error('Missing category layout anchors');
 const home=source.replace('<!--CATALOG_TAXONOMY-->',()=>config);
 await writeFile(file,home);
 const urls=[];
 for(const [key,c] of Object.entries(taxonomy.categories)){
  if(!/^[a-z-]+$/.test(c.slug)||!c.label||!c.description)throw Error('Invalid category: '+key);
  const items=products.filter(p=>p.status==='Released'&&(p.purpose==='writing'&&!taxonomy.categories.writing?'learning':p.purpose)===key);
  if(!items.length)continue;
  const path='/category/'+c.slug+'/',url=site+path;
  const listing=ps=>ps.filter(p=>p.webPage).map(p=>'<li><a href="/portable/'+encodeURIComponent(p.id)+'/">'+esc(p.webPage.displayName||p.name)+'</a></li>').join('');
  const list=c.stages?Object.entries(c.stages).map(([stage,label])=>{const group=listing(items.filter(p=>p.writingStage===stage));return group?'<li><strong>'+esc(label)+'</strong><ul>'+group+'</ul></li>':'';}).join(''):listing(items);
  const headline='<section class="category-page-heading" aria-labelledby="categoryTitle"><a class="category-back" href="/">← All Portables</a><div class="category-title-row"><h1 id="categoryTitle">'+esc(c.label)+'</h1><span class="category-count" aria-label="'+items.length+' Portables">'+items.length+'</span></div><p>'+esc(c.description)+'</p></section>';
  const page=home.replace('<head>','<head><base href="/"><link rel="canonical" href="'+url+'">')
   .replace(/<title>[^<]*<\/title>/,'<title>'+esc(c.label)+' | Plug My Chat</title>')
   .replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+esc(c.description)+'">')
   .replace('<body>','<body data-category="'+key+'">')
   .replace('<h1 class="brand-title">','<div class="brand-title">')
   .replace('class="catalog-available" hidden></span></h1>','class="catalog-available" hidden></span></div>')
   .replace('<!--CATEGORY_HEADING-->',headline)
   .replace(/<noscript><nav aria-label="Portable product pages">.*?<\/nav><\/noscript>/s,'<noscript><nav aria-label="'+esc(c.label)+' products"><ul>'+list+'</ul></nav></noscript>');
  const dir='dist'+path;await mkdir(dir,{recursive:true});await writeFile(dir+'index.html',page);urls.push(url);
 }
 const sitemap=await readFile('dist/sitemap.xml','utf8');
 await writeFile('dist/sitemap.xml',sitemap.replace('</urlset>',urls.map(url=>'  <url><loc>'+esc(url)+'</loc></url>\n').join('')+'</urlset>'));
}
