// Public output is a separate, allowlisted snapshot, never the private dist directory.
import {mkdir,readFile,writeFile,cp,rm,stat} from 'node:fs/promises';
import {join,dirname,resolve} from 'node:path';
import {collectionSpecs,listPage,frame,relatedMarkup,productTitle} from './build-simple-hub.mjs';
const central='https://plugmychat.emagumroad.workers.dev';
const registry=JSON.parse(await readFile('config/public-sites.json','utf8'));
const slug=process.argv[2];
const site=registry.sites.find(s=>s.slug===slug);
const check=(condition,message)=>{if(!condition)throw Error('Public export: '+message)};
check(registry.version===1&&site&&site.enabled,'unknown or not enabled site '+slug);
check(/^[a-z0-9-]+$/.test(site.worker)&&site.origin==='https://'+site.worker+'.emagumroad.workers.dev','invalid public site host');
const out=join('dist-public',slug);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const products=JSON.parse(await readFile('dist/catalog.json','utf8'));
const specs=await collectionSpecs(products),collection=specs.find(c=>c.slug===slug);
check(collection&&collection.products.length>0,'empty collection');
const selected=collection.products;
const ids=new Set(selected.map(p=>p.id));
check(ids.size===selected.length&&selected.every(p=>p.status==='Released'&&p.distributionApproved===true&&p.webPage),'unapproved or duplicate resource');
const safePath=path=>typeof path==='string'&&/^[a-zA-Z0-9._/-]+$/.test(path)&&!path.startsWith('/')&&!path.split('/').some(s=>s==='.'||s==='..'||!s);
async function put(path,data){check(safePath(path),'unsafe output path');const target=join(out,path);await mkdir(dirname(target),{recursive:true});await writeFile(target,data);}
const allowed=new Set();
async function asset(path){check(safePath(path),'nonlocal or unsafe asset '+path);const source=join('dist',path);const info=await stat(source);check(info.isFile()&&info.size>0,'missing asset '+path);const target=join(out,path);await mkdir(dirname(target),{recursive:true});await cp(source,target);allowed.add(path);}
function replaceBrand(html){
 return html.replaceAll(central,site.origin)
 .replace(/Plug My Chat/gi,site.brand)
 .replace(/PLUGMYCHAT/g,esc(site.brand))
 .replace(/<link rel="apple-touch-icon"[^>]*>/g,'')
 .replace(/<link rel="icon" href="\/icons\/plug\.svg">/g,'<link rel="icon" type="image/webp" href="/cover.webp">')
 .replace(/<script>if\(window\.top===window\)\{const beacon=[\s\S]*?<\/script>/g,'')
 .replace(/<a href="https:\/\/github\.com\/emanuelebdc\/PLUGMYCHAT[^"]*">[^<]*<\/a>/gi,'<a href="/about/">About this project</a>');
}
function cleanPage(html){
 const result=replaceBrand(html);
 check(!result.includes(central)&&!/(?:github\.com|raw\.githubusercontent\.com)\/emanuelebdc\/PLUGMYCHAT/i.test(result),'private hub reference in public page');
 return result;
}
function makeFrame(current,title,description,path,body,favorites=false,home=false){
 return cleanPage(frame({title,description,path,current,body,favorites,home})).replace(
 '<footer class="simple-footer">'+site.brand+' · <a href="/about/">An independent project by Emanuele BDC</a></footer>',
 '<footer class="simple-footer">'+esc(site.tagline)+' · <a href="'+esc(registry.authorUrl)+'">by '+esc(registry.author)+'</a></footer>');
}
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
for(const f of ['css/simple-hub.css','css/product-page.css','css/overview-boxes.css','js/library.js','js/product-page.js'])await asset(f);
await asset('collections/art/'+slug+'.webp');await cp(join(out,'collections/art',slug+'.webp'),join(out,'cover.webp'));
const publicCatalog=[];
for(const p of selected){
 for(const path of [p.cover,p.links.download]){check(safePath(path)&&path.startsWith('products/'+p.id+'/'),p.id+': nonlocal download or cover');await asset(path);}
 if(p.activationRoot){
  check(p.activationRoot.startsWith('products/'+p.id),p.id+': invalid activation path');
  await asset(p.activationRoot+'/ACTIVATE.md');
 }
 let prompt=p.prompt;
 if(prompt){
  // Change ONLY launch credit outside the verified embedded package. Do not edit the manifest or file hashes.
  const mark='\n\n# ';
  const split=prompt.indexOf(mark);
  check(split>=0,p.id+': missing activation boundary');
  const before=prompt.slice(0,split),payload=prompt.slice(split);
  const old='by [Plug My Chat]('+central+'/)';
  check(before.includes(old),p.id+': unexpected launch credit');
  const updatedPrefix=before.replace(old,'by [Emanuele BDC]('+registry.authorUrl+')');
  prompt=updatedPrefix+payload;
  // Source attribution may exist inside old packages. Activation must not rely on fetching a private URL.
  check(/Do not fetch external activation files/i.test(before),p.id+': missing embedded-activation contract');
  check(!updatedPrefix.includes(central),p.id+': private activation entrypoint');
 }
 publicCatalog.push({id:p.id,status:'Released',prompt});
 let html=await readFile(join('dist','portable',p.id,'index.html'),'utf8');
 const context='<div class="landing-context"><a href="/">'+esc(site.brand)+'</a><span aria-hidden="true">/</span><span>'+esc(site.tagline)+'</span></div>';
 check(/<div class="landing-context">[\s\S]*?<\/div>/.test(html),p.id+': missing context');
 html=html.replace(/<div class="landing-context">[\s\S]*?<\/div>/,()=>context);
 const related=relatedMarkup(p,selected,[collection]);
 html=html.replace(/<section class="landing-related"[\s\S]*?<\/section>/g,()=>related);
 if(related&&!html.includes('id="related-title"'))html=html.replace('</article><footer',related+'</article><footer');
 // Canonical owner is the first enabled public collection containing the Portable.
 const owner=registry.sites.find(s=>s.enabled&&specs.find(c=>c.slug===s.slug)?.ids.includes(p.id))||site;
 html=cleanPage(html).replace(/<link rel="canonical" href="[^"]*">/,'<link rel="canonical" href="'+esc(owner.origin+'/portable/'+p.id+'/')+'">');
 html=html.replace('FREE REUSABLE AI WORKFLOW','FREE AI TOOL · BY EMANUELE BDC')
 .replace('<span>Explore the catalog</span>','<span>Explore '+esc(site.brand)+'</span>')
 .replace('>Explore the catalog</a>','>Explore '+esc(site.brand)+'</a>');
 // Preserve each product page and check that all product links stay within the collection.
 for(const m of html.matchAll(/href="\/portable\/([a-z0-9-]+)\//g))check(ids.has(m[1]),p.id+': leaked unrelated product '+m[1]);
 await put('portable/'+p.id+'/index.html',html);
}
await put('catalog.json',JSON.stringify(publicCatalog)+'\n');
const intro=collection.about.intro;
const heading=listPage(site.brand,intro,selected,{cover:'/cover.webp',claim:site.tagline,kicker:'BY '+registry.author.toUpperCase()});
await put('index.html',makeFrame('home',site.tagline+' by '+registry.author,intro,'/',heading,false,true));
await put('favorites/index.html',makeFrame('favorites','Favorites','Saved tools on this device.','/favorites/',listPage('Favorites','Your saved AI tools in '+site.brand+'.',selected,{favorites:true,kicker:site.brand}),true));
const about='<section class="simple-home-intro"><p class="simple-kicker">BY '+esc(registry.author.toUpperCase())+'</p><h1>About '+esc(site.brand)+'</h1><p class="simple-lead">'+esc(intro)+'</p></section><h2>Free AI tools for your work</h2><p>'+esc(collection.promise)+'</p><h2>How to use them</h2><p>Copy a complete workflow into a compatible AI chat or download the ZIP and follow START.md. No account is needed to browse or download. Your AI provider’s fees and limits are separate.</p><h2>License and responsible use</h2><p>Free for personal use under each tool’s license. Review AI outputs and protect confidential inputs. '+esc(collection.about.limit)+'</p><h2>Creator</h2><p><a href="'+esc(registry.authorUrl)+'">'+esc(registry.author)+'</a> · AI educator and consultant.</p>';
await put('about/index.html',makeFrame('about','About '+site.brand,intro,'/about/',about));
await put('manifest.webmanifest',JSON.stringify({name:site.brand,short_name:site.brand,start_url:'/',scope:'/',display:'standalone',background_color:'#ffffff',theme_color:'#ffffff',description:site.tagline+' by '+registry.author,icons:[{src:'/cover.webp',sizes:'1200x1800',type:'image/webp',purpose:'any'}]},null,2));
const urls=['/','/about/',...selected.map(p=>'/portable/'+p.id+'/')];
await put('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(p=>'<url><loc>'+esc(site.origin+p)+'</loc></url>').join('')+'</urlset>\n');
await put('robots.txt','User-agent: *\nDisallow: /favorites/\nSitemap: '+site.origin+'/sitemap.xml\n');
await put('404.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Not found</title><body><h1>Page not found</h1><p><a href="/">Return to '+esc(site.brand)+'</a></p></body></html>');
// Network-first static resources; no private archive and no blanket fallback to an unrelated page.
await put('sw.js','const CACHE='+JSON.stringify(site.worker+'-public-v1')+';self.addEventListener("install",e=>e.waitUntil(self.skipWaiting()));self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;const net=fetch(e.request);e.waitUntil(net.then(r=>r.ok?caches.open(CACHE).then(c=>c.put(e.request,r.clone())):undefined).catch(()=>{}));e.respondWith(net.catch(async()=>{const c=await caches.open(CACHE);return await c.match(e.request)||Response.error()}))});');
await writeFile('wrangler.public-'+slug+'.json',JSON.stringify({name:site.worker,compatibility_date:'2026-12-04',workers_dev:true,preview_urls:false,assets:{directory:'./'+out,not_found_handling:'404-page'}},null,2)+'\n');
console.log('Public export PASS: '+slug+' · '+selected.length+' approved products · '+allowed.size+' allowlisted assets · '+site.origin);
