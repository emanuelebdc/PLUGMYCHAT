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
 const links=[[root,'Home'],[root+'catalog/','Catalog'],[root+'about/','About'],[c.standard.download,'Download Free Toolkit']].map(([href,label])=>'<a href="'+href+'"'+(href===c.standard.download?' download':'')+(href===path?' aria-current="page"':'')+'>'+esc(label)+'</a>').join('');
 return '<header><div class="writer-mast"><a class="writer-wordmark" href="'+root+'">'+esc(c.title)+'</a><nav class="writer-nav-wide" aria-label="Collection">'+links+'</nav><details class="writer-nav-menu"><summary>☰ Menu</summary><nav aria-label="Collection">'+links+'</nav></details></div></header>';
}
function document(c,root,path,title,description,body){
 const cover=origin+'/collections/art/'+c.slug+'.webp';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(description)+'"><link rel="canonical" href="'+origin+path+'"><link rel="icon" href="/icons/plug.svg"><meta property="og:type" content="website"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:image" content="'+cover+'"><meta property="og:url" content="'+origin+path+'"><link rel="stylesheet" href="/css/collections.css"><link rel="stylesheet" href="/css/writers-editorial.css?v=7"><link rel="stylesheet" href="/css/bdc-collection.css?v=3"></head><body class="collection-page writer-secondary bdc-collection"><a href="#main" class="collection-skip">Skip to content</a>'+header(c,root,path)+'<main id="main" tabindex="-1">'+body+'<footer class="writer-signature"><p>Free. Independent. Always evolving. · By '+esc(c.standard.author)+'</p><a href="/">Part of Plug My Chat</a></footer></main><dialog id="bdc-sheet" aria-label="Portable details"><div class="bdc-dialog-head"><button type="button" id="bdc-close" aria-label="Close product sheet">← Catalog</button><a id="bdc-full-page" href="#">Open full page</a></div><iframe title="Complete Portable sheet" id="bdc-frame"></iframe></dialog><div class="bdc-toast" role="status" aria-live="polite" id="bdc-status"></div><script src="/js/bdc-collection.js?v=3" defer></script></body></html>\n';
}
function cards(items){
 return items.map(p=>{
 const intro=shorten(p.webPage?.intro||p.description);
 const cases=p.overview?.find(r=>r.title==='Use cases')?.items||[];
 return '<article class="bdc-product" data-search="'+esc([name(p),p.claim,intro,...(p.searchKeywords||[])].join(' ').toLowerCase())+'"><a data-sheet class="bdc-cover-link" href="'+link(p)+'" aria-label="Details for '+esc(name(p))+'"><img src="/'+esc(p.cover)+'" alt="" width="1200" height="1800" loading="lazy"></a><div class="bdc-product-copy"><h4><a data-sheet href="'+link(p)+'">'+esc(name(p))+'</a></h4><p class="bdc-claim">'+esc(p.webPage?.claimLine||p.claim)+'</p><p>'+esc(intro)+'</p>' + '<div class="bdc-actions">'+(p.prompt?'<button type="button" data-use="'+esc(p.id)+'" class="writers-cta writers-cta-primary" aria-label="Use Now: '+esc(name(p))+'">⧉</button>':'')+'<a class="writers-cta" href="/'+esc(p.links.download)+'" download aria-label="Download '+esc(name(p))+'">↓</a><button type="button" class="writers-cta" data-favorite="'+esc(p.id)+'" aria-label="Toggle favorite: '+esc(name(p))+'" aria-pressed="false">☆</button></div></div></article>';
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

 const catalog=root+'catalog/',date=new Date().toISOString().slice(0,10);
 const groups=[['draft','Drafting','Write and develop.'],['revision','Revision','Challenge and refine.'],['publication','Publishing','Prepare and publish.']];
 const grid=(rows)=>'<div class="bdc-tile-grid">'+rows.map(([title,copy,href])=>href?'<a class="bdc-tile" href="'+href+'"><strong>'+esc(title)+'</strong><p>'+esc(copy)+'</p><span aria-hidden="true">→</span></a>':'<div class="bdc-tile"><strong>'+esc(title)+'</strong><p>'+esc(copy)+'</p></div>').join('')+'</div>';
 const hero='<section class="bdc-hero"><div><p class="writer-kicker">'+esc(a.audience)+'</p><h1>'+esc(c.title)+'</h1><p class="writer-promise">'+esc(a.claim)+'</p><h2>'+esc(a.heroLine||c.promise)+'</h2><p class="writer-standfirst">'+esc(a.heroDescription||desc)+'</p><p class="bdc-byline">'+items.length+' free workflows · '+esc(a.author)+'</p><div class="bdc-actions"><a class="writers-cta writers-cta-primary" href="'+catalog+'">Explore the Catalog →</a>'+button+'</div></div><img src="'+cover+'" alt="" width="1200" height="1800" fetchpriority="high"></section>';
 const box=(heading,body)=>'<section class="writer-editorial-section"><h2>'+heading+'</h2>'+body+'</section>';
 const chosen=(a.featured||[]).map(id=>items.find(p=>p.id===id)).filter(Boolean);for(const p of items)if(chosen.length<3&&!chosen.includes(p))chosen.push(p);
 const featured='<div class="bdc-featured">'+chosen.slice(0,3).map(p=>'<a href="'+link(p)+'"><img src="/'+esc(p.cover)+'" alt="" width="1200" height="1800" loading="lazy"><strong>'+esc(name(p))+'</strong><p>'+esc(p.claim)+'</p></a>').join('')+'</div>';
 const home=document(c,root,root,c.title+' | Free AI tools for '+a.audience,desc,hero+
 box('Not just prompts. Complete AI workflows.',grid([['Reusable','Keep your method.'],['Cross-platform','Choose compatible AI.'],['Ready to use','Copy or extract a ZIP.'],['Free for personal use','No registration required.']]))+
 box('Your AI. Your choice.','<div class="bdc-platforms">'+['ChatGPT','Claude','Gemini','Copilot'].map(n=>'<span>'+n+'</span>').join('')+'</div><p>Choose your assistant. Results and capabilities vary by platform.</p>')+
 box('Explore by purpose',grid(groups.map(([id,label,copy])=>[label,copy+' · '+items.filter(p=>p.writingStage===id).length+' tools',catalog+'#'+id])))+
 box('Featured Portables',featured)+box('How it works',grid([['01 Choose','Pick a workflow.'],['02 Activate','Copy into a compatible AI.'],['03 Start working','Add your material and review the result.']]))+
 box(esc(a.toolkitName),'<div id="toolkit" class="bdc-bundle"><img src="'+cover+'" alt="" width="1200" height="1800" loading="lazy"><div><p>Keep all '+archive.count+' workflows in one downloadable archive. Free for personal, non-commercial use.</p><p>Version '+esc(archive.version)+' · Updated '+date+'</p>'+button+'</div></div>'));
 const listing=document(c,root,catalog,'Catalog | '+c.title,'Explore '+items.length+' free writing workflows by purpose.','<h1>Catalog</h1><p>'+items.length+' free Portables · Choose, copy, download.</p><label for="bdc-search">Search Portables</label><input id="bdc-search" type="search" placeholder="Search by name or purpose"><p id="bdc-results" role="status"></p><nav class="bdc-jump" aria-label="Catalog sections">'+groups.map(([id,label])=>'<a href="#'+id+'">'+label+'</a>').join('')+'</nav><div class="bdc-products">'+groups.map(([id,label])=>{const group=items.filter(p=>p.writingStage===id);return group.length?'<section class="bdc-stage" id="'+id+'"><h2>'+label+'</h2>'+cards(group)+'</section>':''}).join('')+'</div>');
 const aboutPage=document(c,root,about,'About | '+c.title,desc,'<p class="writer-kicker">The project</p><h1>About '+esc(c.title)+'</h1><p class="writer-promise">'+esc(a.manifesto)+'</p><p class="writer-standfirst">'+esc(a.about)+'</p><section class="writer-editorial-section"><h2>Why Portables?</h2><p>'+esc(c.about.limit)+'</p><p>These are reusable methods, not a native installation. Choose an AI that can handle the instructions and keep backups of the workflows you value.</p><a class="writer-resource" href="/">Explore Plug My Chat</a></section><section class="writer-editorial-section" id="faq"><h2>Frequently asked questions</h2>'+c.sales.faqs.map(([q,r])=>'<details><summary>'+esc(q)+'</summary><p>'+esc(r)+'</p></details>').join('')+'<details><summary>Is the complete toolkit free?</summary><p>Yes, for personal non-commercial use. Individual licenses remain intact.</p></details>'+button+'</section>');
 const redirect=target=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="canonical" href="'+origin+target+'"><meta http-equiv="refresh" content="0;url='+target+'"></head><body><a href="'+target+'">Continue</a></body></html>';
 for(const [path,page] of [[root,home],[catalog,listing],[toolkit,redirect(root+'#toolkit')],[faq,redirect(about+'#faq')],[about,aboutPage]]){await mkdir('dist'+path,{recursive:true});await writeFile('dist'+path+'index.html',page);}
 await writeFile('dist'+a.download.replace(/\.zip$/,'.json'),JSON.stringify({...archive,builtOn:date},null,2)+'\n');
 return [root,catalog,about];
}
