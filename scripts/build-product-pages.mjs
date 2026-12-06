import {mkdir,readFile,writeFile} from 'node:fs/promises';
export async function writeProductPages(products){
 const site='https://plugmychat.emagumroad.workers.dev';
 const pathFor=p=>'/portable/'+p.id+'/';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const local=s=>s.startsWith('products/')?'/'+s:s;
 const str=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
 const standardFaq=[
 [
  "What is Plug My Chat?",
  "An independent library of reusable AI workflows by Emanuele BDC. Each Portable gives your AI chat a specific job, such as testing demand for a business idea."
 ],
 [
  "What is a Portable, exactly?",
  "A self-contained set of instructions and resources for an AI chat. Unlike a one-line prompt, it gives the AI a method, a sequence of steps, and a defined result."
 ],
 [
  "Where can I use it?",
  "In an AI chat such as ChatGPT, Claude, or Gemini, provided the chat accepts the Portable’s required inputs. Browsing, file reading, and text limits vary by platform."
 ],
 [
  "Do I need to install anything?",
  "No native plugin is required. You run the Portable in your AI chat. Installing Plug My Chat as a web app is optional."
 ],
 [
  "How do I start with Copy?",
  "Copy the complete system, paste it into a fresh AI chat, and then describe the task you want it to work on."
 ],
 [
  "What is the ZIP for?",
  "It’s a downloadable copy you can keep. If pasting doesn’t work, follow the ZIP’s start guide and use the files your AI can read."
 ],
 [
  "Will it work the same way in every AI?",
  "The instructions are the same, but results and tools differ. If the task needs browsing or attachments, use a chat that supports them."
 ],
 [
  "Could I still use it if the site disappeared?",
  "Yes, if you kept the ZIP and can open it in a compatible AI chat. The downloaded instructions don’t require you to return to the catalog."
 ],
 [
  "What does the license let me do?",
  "You can use AntiFuffa for personal, non-commercial work. Emanuele BDC reserves all rights. Commercial use or redistribution requires prior permission unless otherwise authorized by law."
 ],
 [
  "Who created it?",
  "Emanuele BDC (EmaF205), an AI educator and consultant based in Milan. Plug My Chat is his project for making reusable AI workflows easier to find and try."
 ]
];
 const glyphs={"info":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v6m0-10h.01\"/>","package":"<path d=\"M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4m-9 4v10M7.5 5l9 4\"/>","faq":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01\"/>","prompt":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"m7 9 3 3-3 3m6 0h4\"/>","guide":"<path d=\"M4 4h7a3 3 0 0 1 3 3v14a3 3 0 0 0-3-3H4zm16 0h-3a3 3 0 0 0-3 3v14a3 3 0 0 1 3-3h3z\"/>","document":"<path d=\"M5 3h9l5 5v13H5zM14 3v5h5M8 12h8m-8 4h8\"/>","people":"<circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 4v2\"/>","clock":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>","spark":"<path d=\"M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z\"/>","check":"<path d=\"m5 12 4 4 10-10\"/>","arrow":"<path d=\"M5 12h13m-5-5 5 5-5 5\"/>","shield":"<path d=\"M12 3 3 7v5c0 5 5 8 9 10 4-2 9-5 9-10V7zM8 12l3 3 5-6\"/>"};
 const icon=(key)=>'<svg class="page-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(Object.hasOwn(glyphs,key)?glyphs[key]:glyphs.document)+'</svg>';
 const labeled=(values,cls)=>'<dl class="'+cls+'">'+values.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>';
 const disclosure=(title,key,cls,body)=>'<details class="'+cls+'"><summary>'+icon(key)+'<span>'+title+'</span></summary><div class="detail-body">'+body+'</div></details>';
 const selected=products.filter(p=>p.webPage!==undefined);
 for(const p of selected){
  const w=p.webPage;
  const points=w?.overviewPoints;
  const validPoints=Array.isArray(points)&&points.length>=5&&points.length<=6&&points.every(row=>Array.isArray(row)&&row.length===3&&Object.hasOwn(glyphs,row[0])&&str(row[1],40)&&str(row[2],160))&&points.flatMap(row=>row.slice(1)).join(' ').trim().split(/\s+/).length<=100;
  const validCopyright=typeof w?.copyright?.year==='string'&&/^\d{4}$/.test(w.copyright.year)&&str(w.copyright.holder,100);
  if(p.status!=='Released'||!w||!str(w.title,80)||!str(w.description,165)||!str(w.intro,400)||!validPoints||!validCopyright)throw Error(p.id+': invalid public product page');
  const cover=site+local(p.cover), url=site+pathFor(p), title=p.editorialSheet?.headline||p.name, intro=w.intro||p.editorialSheet?.intro||p.description.split(/\r?\n/)[0];
  const overview='<ul class="overview-points" role="list">'+w.overviewPoints.map(([key,label,copy])=>'<li>'+icon(key)+'<div><strong>'+esc(label)+'</strong><span>'+esc(copy)+'</span></div></li>').join('')+'</ul>';
  const items='<ul class="page-inventory" role="list">'+p.contents.map(r=>'<li>'+icon(r.icon)+'<div><strong>'+esc(r.name)+'</strong><span>'+esc(r.description)+'</span></div></li>').join('')+'</ul>';
  const notice='© '+w.copyright.year+' '+w.copyright.holder+'. All rights reserved.';
  const terms=p.rights.replace(/\s+Copyright \d{4} Emanuele BDC \/ EmaF205\.$/,'');
  const rights='<p class="copyright-notice"><strong>'+esc(notice)+'</strong></p><p class="license-terms">'+esc(terms)+'</p><p class="license-credit">Published by <a href="https://linktr.ee/emaf205">Emanuele BDC / EmaF205</a> · Made with ♥ in Milan.</p>';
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
${disclosure('Overview','info','overview-panel',overview)}${disclosure('What’s Inside','package','inventory-panel',items)}${disclosure('FAQ','faq','faq-panel',labeled(standardFaq,'page-faq'))}${disclosure('Copyright &amp; License','shield','license-panel',rights)}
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
