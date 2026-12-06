import {mkdir,readFile,writeFile} from 'node:fs/promises';
export async function writeProductPages(products){
 const site='https://plugmychat.emagumroad.workers.dev';
 const pathFor=p=>'/portable/'+p.id+'/';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const local=s=>s.startsWith('products/')?'/'+s:s;
 const str=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
 const textList=(list,count,max)=>Array.isArray(list)&&list.length===count&&list.every(s=>str(s,max));
 const pairs=(list,count,a,b)=>Array.isArray(list)&&list.length===count&&list.every(row=>Array.isArray(row)&&row.length===2&&str(row[0],a)&&str(row[1],b));
 const bullet=values=>'<ul>'+values.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>';
 const labeled=values=>'<dl>'+values.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>';
 const disclosure=(title,body)=>'<details><summary>'+title+'</summary><div class="detail-body">'+body+'</div></details>';
 const selected=products.filter(p=>p.webPage!==undefined);
 for(const p of selected){
  const w=p.webPage;
  if(p.status!=='Released'||!w||!str(w.title,80)||!str(w.description,165)||!pairs(w.idealFor,4,50,130)||!textList(w.when,4,165)||!textList(w.tips,2,190)||!str(w.example,240)||!pairs(w.faq,5,120,280))throw Error(p.id+': invalid public product page');
  const cover=site+local(p.cover), url=site+pathFor(p), title=p.editorialSheet?.headline||p.name, intro=p.editorialSheet?.intro||p.description.split(/\r?\n/)[0];
  const overview='<h2>Ideal For</h2>'+labeled(w.idealFor)+'<h2>Use It When</h2>'+bullet(w.when)+'<h2>Get a Better Result</h2>'+bullet(w.tips)+'<p class="example">'+esc(w.example)+'</p>';
  const items=labeled(p.contents.map(r=>[r.name,r.description]));
  const about='<a href="/#about">About the project</a>';
  const footer='<p>Part of <a href="/">Plug My Chat</a>, Emanuele BDC’s library of reusable workflows for AI chats. '+about+'.</p>';
  const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#ffffff">
<title>${esc(w.title)}</title><meta name="description" content="${esc(w.description)}"><link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Plug My Chat"><meta property="og:title" content="${esc(w.title)}"><meta property="og:description" content="${esc(w.description)}"><meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${esc(cover)}">
<link rel="icon" href="/icons/plug.svg"><link rel="manifest" href="/manifest.webmanifest"><link rel="stylesheet" href="/css/product-page.css"><script defer src="/js/product-page.js"></script>
</head><body data-portable="${esc(p.id)}">
<header class="catalog-head"><nav aria-label="Site"><a href="/" id="catalog-back">← Catalog</a><a href="/">Plug My Chat</a>${about}</nav></header>
<nav class="actions" aria-label="Product actions"><button id="copy-system" type="button" disabled>Copy</button><a class="zip" href="${esc(local(p.links.download))}" download>ZIP</a><button id="favorite-system" type="button" aria-pressed="false" disabled>Favorite</button><button id="share-system" type="button" disabled>Share</button></nav>
<main><article><header class="masthead"><img src="${esc(local(p.cover))}" alt="${esc(p.name)} cover" width="1200" height="1800"><div><h1>${esc(title)}</h1><p class="type">Portable AI System</p></div></header>
<p class="intro">${esc(intro)}</p>
${disclosure('Overview',overview)}${disclosure('What’s Inside',items)}${disclosure('FAQ',labeled(w.faq))}${disclosure('Copyright &amp; License','<p>'+esc(p.rights)+'</p>')}
</article><footer>${footer}</footer></main>
<p id="page-status" role="status" hidden></p>
<dialog id="manual-copy" aria-label="Copy manually"><label for="manual-text">Select and copy the text</label><textarea id="manual-text" readonly rows="8"></textarea><form method="dialog"><button>Close</button></form></dialog>
</body></html>`;
  const dir='dist'+pathFor(p);await mkdir(dir,{recursive:true});await writeFile(dir+'index.html',html);
 }
 const home=await readFile('dist/index.html','utf8');
 if(selected.length){
  const links=selected.map(p=>'<li><a href="'+esc(pathFor(p))+'">'+esc(p.name)+'</a></li>').join('');
  const anchor='<noscript><nav aria-label="Portable product pages"><ul>'+links+'</ul></nav></noscript>';
  if(!home.includes('<main class="swiss-main">'))throw Error('Missing root catalog main');
  await writeFile('dist/index.html',home.replace('<main class="swiss-main">','<main class="swiss-main">'+anchor));
 }
 const urls=[site+'/',...selected.map(p=>site+pathFor(p))];
 await writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'  <url><loc>'+esc(u)+'</loc></url>').join('\n')+'\n</urlset>\n');
 await writeFile('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml\n');
 console.log('PLUGMYCHAT: built '+selected.length+' standalone product page(s).');
}
