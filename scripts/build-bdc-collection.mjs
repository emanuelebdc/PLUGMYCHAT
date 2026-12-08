import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {writeCollectionBundle} from './build-writers-bundle.mjs';

const origin='https://plugmychat.emagumroad.workers.dev';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const name=p=>p.webPage?.displayName||p.name;
const link=p=>'/portable/'+p.id+'/';
const assert=(ok,msg)=>{if(!ok)throw Error('BDC Collection: '+msg)};
const text=s=>typeof s==='string'&&s.trim().length>0;
const shorten=s=>String(s).trim().split(/\s+/).slice(0,70).join(' ');
function header(c,root,path){
 const links=[[root,'Home'],[root+'toolkit/',c.standard.toolkitName],[root+'faq/','FAQ'],[root+'about/','About']].map(([href,label])=>'<a href="'+href+'"'+(href===path?' aria-current="page"':'')+'>'+esc(label)+'</a>').join('');
 return '<header><div class="writer-mast"><a class="writer-wordmark" href="'+root+'">'+esc(c.title)+'</a><nav class="writer-nav-wide" aria-label="Collection">'+links+'</nav><details class="writer-nav-menu"><summary>☰ Menu</summary><nav aria-label="Collection">'+links+'</nav></details></div></header>';
}
function document(c,root,path,title,description,body){
 const cover=origin+'/collections/art/'+c.slug+'.webp';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(description)+'"><link rel="canonical" href="'+origin+path+'"><link rel="icon" href="/icons/plug.svg"><meta property="og:type" content="website"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:image" content="'+cover+'"><meta property="og:url" content="'+origin+path+'"><link rel="stylesheet" href="/css/collections.css"><link rel="stylesheet" href="/css/writers-editorial.css?v=7"><link rel="stylesheet" href="/css/bdc-collection.css?v=1"></head><body class="collection-page writer-secondary bdc-collection"><a href="#main" class="collection-skip">Skip to content</a>'+header(c,root,path)+'<main id="main" tabindex="-1">'+body+'<footer class="writer-signature"><p>Free. Independent. Always evolving. · By '+esc(c.standard.author)+'</p><a href="/">Part of Plug My Chat</a></footer></main><dialog id="bdc-sheet" aria-label="Portable details"><div class="bdc-dialog-head"><a id="bdc-full-page" href="#">Open full page</a><button type="button" id="bdc-close">Close ×</button></div><iframe title="Complete Portable sheet" id="bdc-frame"></iframe></dialog><div class="bdc-toast" role="status" aria-live="polite" id="bdc-status"></div><script src="/js/bdc-collection.js?v=1" defer></script></body></html>\n';
}
function cards(items){
 return items.map(p=>{
 const intro=shorten(p.webPage?.intro||p.description);
 const cases=p.overview?.find(r=>r.title==='Use cases')?.items||[];
 return '<article class="bdc-product"><a class="bdc-cover-link" data-sheet href="'+link(p)+'" aria-label="Details for '+esc(name(p))+'"><img src="/'+esc(p.cover)+'" alt="" width="1200" height="1800" loading="lazy"></a><div class="bdc-product-copy"><h3><a data-sheet href="'+link(p)+'">'+esc(name(p))+'</a></h3><p class="bdc-claim">'+esc(p.webPage?.claimLine||p.claim)+'</p><p>'+esc(intro)+'</p>'+(cases.length?'<ul class="bdc-use-cases">'+cases.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'')+'<div class="bdc-actions">'+(p.prompt?'<button type="button" data-use="'+esc(p.id)+'" class="writers-cta writers-cta-primary" aria-label="Use Now: '+esc(name(p))+'">Use Now</button>':'')+'<a class="writers-cta" href="/'+esc(p.links.download)+'" download aria-label="Download '+esc(name(p))+'">Download</a><a class="bdc-details" data-sheet href="'+link(p)+'">Full details →</a></div></div></article>';
 }).join('');
}
export async function writeBDCCollection(c,items){
 const a=c.standard,root='/collections/'+c.slug+'/',toolkit=root+'toolkit/',faq=root+'faq/',about=root+'about/';
 assert(a.version===1&&[a.claim,a.author,a.audience,a.toolkitName,a.about,a.manifesto].every(text),'invalid profile for '+c.slug);
 assert(/^\/downloads\/[a-z0-9-]+\.zip$/.test(a.download),'invalid bundle route');
 assert(a.toolkitCover===c.cover,'toolkit cover must use validated collection art');
 const archive=await writeCollectionBundle(items,{route:a.download,title:a.toolkitName});
 assert(archive.count===items.length,'standard needs free redistribution authorization for all selected products; review catalog rights');
 const cover='/collections/art/'+c.slug+'.webp',desc=c.editorial?.intro||c.about.intro;
 const button='<a class="writers-cta writers-cta-primary" href="'+a.download+'" download>Download Free Toolkit ↓</a>';
 const hero='<section class="bdc-hero"><div><p class="writer-kicker">'+esc(a.audience)+'</p><h1>'+esc(c.title)+'</h1><p class="writer-promise">'+esc(a.claim)+'</p><p class="bdc-byline">Curated by '+esc(a.author)+' · '+items.length+' free tools</p><p class="writer-standfirst">'+esc(desc)+'</p><div class="bdc-actions">'+button+'<a class="writers-cta" href="'+toolkit+'">Toolkit details</a></div></div><img src="'+cover+'" alt="" width="1200" height="1800" fetchpriority="high"></section>';
 const home=document(c,root,root,c.title+' | Free AI tools for '+a.audience,desc,hero+'<section id="collection-toolkit" class="writer-editorial-section"><h2>Explore the '+items.length+' Portables</h2><p>Choose a tool, copy its instructions into a compatible AI chat, or download the original ZIP.</p><div class="bdc-products">'+cards(items)+'</div></section><section class="writer-editorial-section"><h2>Keep the complete toolkit</h2><p>All '+archive.count+' tools, in one portable archive. Free for personal, non-commercial use.</p>'+button+'</section>');
 const date=new Date().toISOString().slice(0,10);
 const bundle=document(c,root,toolkit,a.toolkitName+' | '+c.title,'Download the complete free collection of '+archive.count+' reusable AI workflows.', '<section class="bdc-hero"><div><p class="writer-kicker">Free complete edition</p><h1>'+esc(a.toolkitName)+'</h1><p class="writer-promise">'+esc(c.promise)+'</p><p>'+archive.count+' tools · '+Math.ceil(archive.bytes/1024)+' KB · Free</p><p>Version <code>'+archive.version+'</code><br>Build date: '+date+'</p>'+button+'</div><img src="'+cover+'" alt="" width="1200" height="1800" fetchpriority="high"></section><section class="writer-editorial-section"><h2>What’s inside</h2><ul class="writer-resource-list">'+items.map(p=>'<li><a href="'+link(p)+'">'+esc(name(p))+'</a><span>'+esc(p.overview?.find(r=>r.title==='What it does')?.items?.[0]||p.claim)+'</span></li>').join('')+'</ul></section><section class="writer-editorial-section"><h2>How to use it</h2><ol class="writer-instructions"><li>Download and extract the complete ZIP.</li><li>Choose an individual Portable ZIP or use its extracted START.md instructions.</li><li>Open a compatible AI chat and supply the material for your task. Review the result.</li></ol><p>Individual licenses and attribution stay intact. Free for personal, non-commercial use. No additional redistribution rights.</p>'+button+'<p><code>SHA-256: '+archive.sha256+'</code></p></section>');
 const faqPage=document(c,root,faq,'FAQ | '+c.title,'Answers about activation, downloads, compatibility and licensing.','<h1>Frequently asked questions</h1><section class="writers-faq collection-about">'+c.sales.faqs.map(([q,r])=>'<details><summary><strong>'+esc(q)+'</strong></summary><div class="collection-about-body"><p>'+esc(r)+'</p></div></details>').join('')+'<details><summary><strong>Is the complete toolkit free?</strong></summary><div class="collection-about-body"><p>Yes. Download the complete ZIP without paying or registering. The same personal-use license applies.</p></div></details></section><p>'+button+'</p>');
 const aboutPage=document(c,root,about,'About | '+c.title,desc,'<p class="writer-kicker">The project</p><h1>About '+esc(c.title)+'</h1><p class="writer-promise">'+esc(a.manifesto)+'</p><p class="writer-standfirst">'+esc(a.about)+'</p><section class="writer-editorial-section"><h2>Why Portables?</h2><p>'+esc(c.about.limit)+'</p><p>These are reusable methods, not a native installation. Choose an AI that can handle the instructions and keep backups of the workflows you value.</p><a class="writer-resource" href="/">Explore Plug My Chat</a></section>');
 for(const [path,page] of [[root,home],[toolkit,bundle],[faq,faqPage],[about,aboutPage]]){await mkdir('dist'+path,{recursive:true});await writeFile('dist'+path+'index.html',page);}
 await writeFile('dist'+a.download.replace(/\.zip$/,'.json'),JSON.stringify({...archive,builtOn:date},null,2)+'\n');
 return [root,toolkit,faq,about];
}
