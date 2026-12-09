import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {writeWritersBundle} from './build-writers-bundle.mjs';
import {writeBDCCollection} from './build-bdc-collection.mjs';

const origin='https://plugmychat.emagumroad.workers.dev';
const hub='/collections/';
const coverURL=c=>hub+'art/'+c.slug+'.webp';
const token='<!--CURATED_COLLECTION-->';
const afterSelection='</div></section><section id="savedSystems"';
const activeCollectionsNav='<nav class="section-switch" aria-label="Browse Plug My Chat"><a data-browse="catalog" href="/">Catalog</a><a data-browse="collections" href="/collections/" aria-current="page">Collections</a></nav>';
function markCollection(html,path){
 const catalog='<a data-browse="catalog" href="/" aria-current="page">', collections='<a data-browse="collections" href="/collections/">';
 no(html.includes(catalog)&&html.includes(collections),'catalog navigation anchors missing');
 return html.replace(catalog,'<a data-browse="catalog" href="/">').replace(collections,()=>'<a data-browse="collections" href="/collections/"'+(path===hub?' aria-current="page"':' aria-current="location"')+'>').replace(/<body(?=[ >])/,'<body data-collection-layout="expanded"');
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
function toolkitHero(c,count){
 return '<section class="category-page-heading collection-catalog-heading toolkit-hero" aria-labelledby="collectionTitle"><img class="toolkit-cover" src="'+coverURL(c)+'" alt="" width="1200" height="1800" fetchpriority="high"><div class="toolkit-hero-copy"><a class="toolkit-credit" href="/" aria-label="A Plug My Chat collection, open the catalog"><img src="/icons/plug.svg" width="17" height="17" alt="">A Plug My Chat collection</a><div class="category-title-row"><h1 id="collectionTitle">'+esc(c.title)+'</h1><span class="category-count" aria-label="'+count+' Portables">'+count+'</span></div><p class="writers-sales-promise">'+esc(c.sales.promise)+'</p>'+collectionDescription(c)+'<div class="writers-sales-actions"><a class="writers-cta writers-cta-primary" href="#collection-toolkit">Explore the '+count+' Portables <span aria-hidden="true">↓</span></a></div></div></section>';
}
function toolkitFaq(c,id='',rows=c.sales.faqs) {
 return '<section '+(id?'id="'+id+'" tabindex="-1" ':'')+'class="writers-faq collection-about" aria-labelledby="toolkit-faq-title"><h2 id="toolkit-faq-title">FAQ</h2>'+rows.map(([q,a])=>'<details><summary><strong>'+esc(q)+'</strong></summary><div class="collection-about-body"><p>'+esc(a)+'</p></div></details>').join('')+'</section>';
}


const writersRoot=hub+'for-writers/';
const writerGuide=writersRoot+'guide/';
const writerFaq=writersRoot+'faq/';
const writerCSS='/css/writers-editorial.css?v=7';
const writerToolkit=writersRoot+'toolkit/',writerResources=writersRoot+'resources/',writerBundle=writersRoot+'free-bundle/';
function writerLinks(current){return [[writersRoot,'Home'],[writerToolkit,'Writers Toolkit'],[writerFaq,'FAQ'],[writersRoot+'about/','About']].map(([href,label])=>'<a href="'+href+'"'+(href===current?' aria-current="page"':'')+'>'+label+'</a>').join('');}
function writerHeader(current='',home=false,name='For Writers'){
 const links=writerLinks(current,home);
 return '<div class="writer-mast"><a href="'+writersRoot+'" class="writer-wordmark">'+esc('Dangerous Writers')+'</a><nav class="writer-nav-wide" aria-label="Writing toolkit">'+links+'</nav><details class="writer-nav-menu"><summary><svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18" fill="none" stroke="currentColor" stroke-width="2"/></svg>Menu</summary><nav aria-label="For Writers">'+links+'</nav></details></div>';
}
function writerFooter(){return '<footer class="writer-signature"><p>Free. Independent. Always evolving. · By Emanuele BDC.</p><a href="/">Part of Plug My Chat</a></footer>';}
function writerSocial(c,title,description,path){
 return [['og:type','website'],['og:title',title],['og:description',description],['og:url',origin+path],['og:image',origin+coverURL(c)],['og:image:width','1200'],['og:image:height','1800']].map(([k,v])=>'<meta property="'+k+'" content="'+esc(v)+'">').join('')+'<meta name="twitter:card" content="summary">';
}
function writerDocument(c,{path,title,heading,description,body}){
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="'+esc(description)+'"><title>'+esc(title)+'</title><link rel="canonical" href="'+origin+path+'"><link rel="icon" href="/icons/plug.svg"><link rel="stylesheet" href="/css/collections.css"><link rel="stylesheet" href="'+writerCSS+'">'+writerSocial(c,title,description,path)+'</head><body class="collection-page writer-secondary"><a class="collection-skip" href="#writer-content">Skip to content</a><header>'+writerHeader(path,false,c.title)+'</header><main id="writer-content" tabindex="-1"><p class="writer-kicker">Dangerous AI</p><h1>'+esc(heading)+'</h1><p class="writer-standfirst">'+esc(description)+'</p>'+body+writerFooter()+'</main><script src="/js/writers-editorial.js" defer></script></body></html>\n';
}
async function publishWriterResources(c){
 const guide=writerDocument(c,{path:writerGuide,title:'How to Use AI for Writing: A Practical Guide | Dangerous AI',heading:'How to use AI for writing',description:'Use AI to plan, revise and prepare a manuscript while keeping editorial control. Start with one task, one excerpt and a result you can check.',body:`<section class="writer-editorial-section" aria-labelledby="writer-guide-start"><h2 id="writer-guide-start">Start with one writing task</h2><ol class="writer-instructions"><li><strong>Pick the result you need.</strong> For a novel, that might be a continuity note for one scene. For nonfiction, it might be an outline based on an interview.</li><li><strong>Open the relevant Portable.</strong> Use Copy and paste the workflow into a compatible AI chat. For a file-based copy, download the individual ZIP, unzip it and read <code>START.md</code>.</li><li><strong>Give the AI a brief and just enough text.</strong> Say who the reader is, what the passage needs to do, and what should stay unchanged.</li><li><strong>Decide what to keep.</strong> Ask for references to specific lines. Verify factual claims and check any rewrite against your own draft.</li></ol></section><section class="writer-editorial-section" aria-labelledby="writer-guide-example"><h2 id="writer-guide-example">Example: revise a mystery opening</h2><p>In <a href="/portable/knife-edge-critique/">Knife-Edge Critique</a>, paste a short scene and ask:</p><blockquote class="writer-example">The reader should suspect someone is lying without knowing who. Point to one line that gives the clue away, explain why, and suggest one change. Don’t rewrite the rest.</blockquote><p>After editing, use <a href="/portable/publish-ready-check/">Publish-Ready Check</a> to review the revision. For continuity across chapters, keep a separate record with <a href="/portable/story-bible/">Story Bible</a>.</p><a class="writer-resource" href="/downloads/for-writers-revision-card.md" download>Download the one-scene worksheet (.md)</a></section><p><a class="writers-cta writers-cta-primary" href="${writerToolkit}">Explore the toolkit</a></p>`});
 const faq=writerDocument(c,{path:writerFaq,title:'AI Writing Toolkit FAQ: Compatibility, Privacy & Downloads | Dangerous AI',heading:'Dangerous AI FAQ',description:'Answers about AI compatibility, unpublished manuscripts, the Copy button, individual ZIP downloads and what the toolkit license allows.',body:toolkitFaq(c,'writer-faq')+'<p><a class="writers-cta writers-cta-primary" href="'+writerToolkit+'">Explore the toolkit</a></p>'});
 for(const [path,page] of (c.standard?[[writerGuide,guide]]:[[writerGuide,guide],[writerFaq,faq]])){await mkdir('dist'+path,{recursive:true});await writeFile('dist'+path+'index.html',page);}
 return c.standard?[writerGuide]:[writerGuide,writerFaq];
}
function writerOutcome(p){return p.overview?.find(row=>row.title==='What it does')?.items?.[0]||'';}
function writerProducts(c,ids,byId){
 const stages=[['draft','Drafting'],['revision','Revision'],['publication','Publishing']];
 const all=ids.map(id=>byId.get(id));
 return stages.map(([key,label])=>{
  const products=all.filter(p=>p.writingStage===key);if(!products.length)return '';
  return '<section class="home-purpose-section writing-stage" aria-labelledby="native-writing-'+key+'"><h3 class="home-purpose-title" id="native-writing-'+key+'">'+label+'</h3><div class="home-system-tiles purpose-product-tiles is-detailed">'+products.map(p=>'<article class="expanded-entry"><a class="expanded-head" href="'+productPath(p)+'"><img class="expanded-cover" src="/'+esc(p.cover)+'" alt="" width="120" height="180" loading="lazy" decoding="async"><span class="expanded-name">'+esc(pname(p))+'<span class="expanded-summary writer-card-intro">'+esc(p.summary||p.claim)+'</span>'+(writerOutcome(p)?'<span class="writer-tool-outcome"><strong>You get:</strong> '+esc(writerOutcome(p))+'</span>':'')+'</span><span class="writer-view-details">View details</span></a></article>').join('')+'</div></section>';
 }).join('');
}
function writerContentsIntro(){
 return '<p class="writer-toolkit-intro">Every Portable works on its own. Open the full sheet for requirements and examples, press <strong>Copy</strong> to paste its instructions into an AI chat, or keep the individual <strong>ZIP</strong>.</p>';
}
function writerArticle(c,byId){
 const link=id=>'<a href="'+productPath(byId.get(id))+'">'+esc(pname(byId.get(id)))+'</a>';
 return `<section id="writer-difference" class="writer-editorial-section" aria-labelledby="writer-difference-title"><h2 id="writer-difference-title">See the difference</h2><p class="writer-readable">Two illustrative examples of the kind of work the tools guide, not testimonials or guaranteed AI results.</p>
 <div class="writer-example"><h3>Revision · ${link('knife-edge-critique')}</h3><dl class="writer-contrast"><div><dt>Before</dt><dd>“Make the murder scene more suspenseful.”</dd></div><div><dt>After</dt><dd>Flag the line where Mara recognizes the killer’s ring. Let her notice the ring now; save who it belongs to for the next scene. The clue stays, but the reveal moves.</dd></div></dl></div>
 <div class="writer-example"><h3>Publishing · ${link('book-synopsis')}</h3><dl class="writer-contrast"><div><dt>Before</dt><dd>“A gripping mystery full of secrets and twists.”</dd></div><div><dt>After</dt><dd>“A retired ferry captain finds her missing brother’s name in a passenger ledger dated tomorrow.” A specific hook, with the ending still under wraps.</dd></div></dl></div></section>
 <section id="writer-how-to" tabindex="-1" class="writer-editorial-section" aria-labelledby="writer-how-to-title"><h2 id="writer-how-to-title">How it works</h2><ol class="writer-instructions"><li><strong>Pick one tool.</strong> Bring a scene, some notes, or an outline. You don’t need to upload a whole manuscript.</li><li><strong>Start in your AI chat.</strong> Use <b>Copy</b> for paste-ready instructions, or download the individual <b>ZIP</b>, unzip it and read <code>START.md</code>.</li><li><strong>Review the result against your draft.</strong> Decide what to keep, revise, or ignore.</li></ol><p><a class="writer-resource" href="${writerGuide}">Read the practical guide</a> · <a class="writer-resource" href="/downloads/for-writers-revision-card.md" download>Download the revision worksheet (.md)</a></p></section>
`;}

const creativePaths=[
 ['plan','Plan','Make a workable outline and keep your story world consistent.'],
 ['write','Write','Move from notes, scenes or interviews to a draft.'],
 ['edit','Edit','Find the weak lines, preserve your voice and improve the manuscript.'],
 ['publish','Publish','Check the manuscript and prepare it for publication.'],
 ['promote','Promote','Help readers understand why your book is worth their time.']
];
function writerToolLinks(list){
 return '<ul class="writer-resource-list">'+list.map(p=>'<li><a href="'+productPath(p)+'">'+esc(pname(p))+'</a><span>'+esc(writerOutcome(p)||p.claim)+'</span></li>').join('')+'</ul>';
}
async function publishWriterHub(c,items,products){
 const sorted=[...items].sort((a,b)=>(b.publishedOn||'').localeCompare(a.publishedOn||'')||b.catalogNumber-a.catalogNumber);
 const archive=await writeWritersBundle(products,c.sourcePurpose);
 const paths=creativePaths.map(([id,label,desc])=>{
 const found=items.filter(p=>p.writingPath===id);
 return found.length?'<section class="writer-path" id="path-'+id+'"><h3>'+label+'</h3><p>'+desc+'</p>'+writerToolLinks(found)+'</section>':'';
 }).join('');
 const home=writerDocument(c,{path:writersRoot,title:'Dangerous AI — The Independent AI Hub for Writers',heading:c.title,description:c.editorial.intro,body:
 '<section class="writer-hub-hero"><div><p class="writer-promise">Write better. Stay dangerous.</p><p><strong>'+items.length+' free writing tools</strong> · No registration</p><div class="writers-sales-actions"><a class="writers-cta writers-cta-primary" href="'+writerToolkit+'">Explore the toolkit</a><a class="writers-cta" href="'+writerBundle+'">Get the free bundle</a></div></div><img class="toolkit-cover" src="'+coverURL(c)+'" alt="" width="1200" height="1800" fetchpriority="high"></section>'+
 '<section class="writer-editorial-section" id="collection-toolkit"><h2>Where are you in your writing?</h2><p>Choose your next step. Each tool works independently.</p><div class="writer-path-grid">'+paths+'</div></section>'+
 '<section class="writer-editorial-section"><h2>Start here</h2><p>Bring one scene or a few pages, not an entire manuscript.</p><ul class="writer-resource-list"><li><a href="'+writerGuide+'">Practical guide to AI-assisted writing</a><span>From a brief to a revision you can actually check.</span></li><li><a href="/downloads/for-writers-revision-card.md" download>One-scene revision worksheet (.md)</a><span>Set your intention before you ask for feedback.</span></li></ul><a class="writer-resource" href="'+writerResources+'">Explore all resources →</a></section>'+
 '<section class="writer-editorial-section"><h2>Latest publications</h2>'+sorted.slice(0,4).map(p=>'<article class="writer-latest"><a href="'+productPath(p)+'">'+esc(pname(p))+'</a><span>'+esc(p.publishedOn||'')+' · v'+esc(p.version)+'</span><p>'+esc(p.claim)+'</p></article>').join('')+'</section>'+
 '<section class="writer-editorial-section"><h2>The manifesto</h2><p class="writer-promise">Your voice. Your work. Your choice of AI.</p><p>AI should help you make better editorial decisions, not decide what your book sounds like. Your methods should survive changes in platforms and subscriptions. Keep your workflows, question the output, and choose what ends up on the page.</p></section>'+
 '<section class="writer-editorial-section"><h2>About the author</h2><p>I’m Emanuele BDC, an AI educator and consultant based in Milan. I built Plug My Chat to preserve and share the workflows I use, without locking them into a single AI platform. Dangerous AI is the space for writers.</p></section>'+toolkitFaq(c,'writer-faq')});
 const resources=writerDocument(c,{path:writerResources,title:'Free AI Writing Resources | Dangerous AI',heading:'Resources for writers',description:'Practical guides, examples, checklists and downloadable workflows to help you keep control of your writing.',body:
 '<section class="writer-editorial-section"><h2>Guides & worksheets</h2><ul class="writer-resource-list"><li><a href="'+writerGuide+'">How to use AI for writing</a><span>Four practical steps and a mystery revision example.</span></li><li><a href="/downloads/for-writers-revision-card.md" download>One-scene revision worksheet (.md)</a><span>A reusable editorial brief and review checklist.</span></li><li><a href="'+writerFaq+'">Frequently asked questions</a><span>Compatibility, privacy, licensing and downloads.</span></li></ul></section>'+
 writerArticle(c,new Map(items.map(p=>[p.id,p])))+ '<section class="writer-editorial-section"><h2>Workflows, examples & prompts by objective</h2><p>Open each tool for its instructions, copy-ready prompt and included resources. Download the ZIP for its complete files.</p><div class="writer-path-grid">'+paths+'</div></section>'});
 const bundle=writerDocument(c,{path:writerBundle,title:'Free AI Writing Bundle | Dangerous AI',heading:'The free writing bundle',description:'Keep the complete downloadable collection of eligible writing workflows. No account or payment required.',body:
 '<section class="writer-editorial-section"><h2>'+archive.count+' tools in one ZIP</h2><p>Version <code>'+archive.version+'</code> · '+Math.ceil(archive.bytes/1024)+' KB</p><p>Rebuilt automatically from released writing tools with approved distribution and compatible licenses. Each original ZIP retains its license and instructions.</p><a class="writers-cta writers-cta-primary" href="'+archive.path+'" download>Download free bundle (.zip)</a><p>Unpack the collection, choose one tool and follow its START.md. Free for personal, non-commercial use; no additional redistribution rights.</p></section>'+
 '<section class="writer-editorial-section"><h2>Included in this version</h2>'+writerToolLinks(items.filter(p=>archive.ids.includes(p.id)))+(archive.count!==items.length?'<p>Other tools remain available individually according to their own terms.</p>':'')+'<p><code>SHA-256: '+archive.sha256+'</code></p></section>'});
 for(const [path,page] of [[writersRoot,home],[writerResources,resources],[writerBundle,bundle]]){await mkdir('dist'+path,{recursive:true});await writeFile('dist'+path+'index.html',page);}
 await writeFile('dist/downloads/for-writers-bundle.json',JSON.stringify(archive,null,2)+'\n');
 return [writersRoot,writerResources,writerBundle];
}

function collectionDescription(c){return '<div class="collection-description"><p><strong>What it does</strong><span>'+esc(c.about.intro)+'</span></p><p><strong>What it doesn’t do</strong><span>'+esc(c.about.limit)+'</span></p></div>';}
function aboutPanel(c,byId,example){
 const icon=(path)=>'<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="'+path+'"/></svg>';
 const pathIcon=icon('M4 5h16M4 12h16M4 19h16M4 5v14');
 const startIcon=icon('m8 5 11 7-11 7z');
 const use='<details><summary>'+startIcon+'<strong>How to use the toolkit</strong></summary><div class="collection-about-body"><ol class="toolkit-instructions"><li>Pick one Portable for the task you want to do.</li><li>Press Copy and paste the instructions into a compatible AI chat, or use that Portable’s ZIP. If your chat can’t open archives, extract the package and read START.md.</li><li>Provide the material it asks for, then review the result before you use it.</li></ol></div></details>';
 return '<section class="collection-bridge collection-catalog-path collection-about" aria-label="About this collection">'+use+'<details><summary>'+pathIcon+'<strong>Suggested path</strong><span>· '+c.steps.length+' steps</span></summary><div class="collection-about-body">'+stepsHtml(c,byId)+example+'</div></details></section>';
}
function stepsHtml(c,byId){
 return '<ol class="collection-steps">'+c.steps.map(s=>{
   const p=byId.get(s.id);
   return '<li><div class="collection-step"><img src="/'+esc(p.cover)+'" alt="" width="56" height="84" loading="lazy" decoding="async"><div><h2>'+esc(s.task)+'</h2><p>'+esc(s.handoff)+'</p><a class="collection-link" href="'+productPath(p)+'">'+esc(pname(p))+' <span aria-hidden="true">→</span></a></div></div></li>';
 }).join('')+'</ol>';
}
async function publishCover(c){
 no(c.cover==='assets/collections/'+c.slug+'.webp','invalid artwork path for '+c.slug);
 const b=await readFile(c.cover),tag=o=>b.toString('ascii',o,o+4);
 no(b.length>=30&&tag(0)==='RIFF'&&tag(8)==='WEBP','invalid WebP artwork for '+c.slug);
 let width=0,height=0,animated=false;
 for(let o=12;o+8<=b.length;){const k=tag(o),n=b.readUInt32LE(o+4),start=o+8;no(start+n<=b.length,'truncated artwork for '+c.slug);
  if(k==='VP8X'&&n>=10){width=1+b.readUIntLE(start+4,3);height=1+b.readUIntLE(start+7,3);animated=Boolean(b[start]&2);}
  else if(k==='VP8 '&&n>=10&&b[start+3]===0x9d&&b[start+4]===1&&b[start+5]===0x2a&&!width){width=b.readUInt16LE(start+6)&0x3fff;height=b.readUInt16LE(start+8)&0x3fff;}
  else if(k==='VP8L'&&n>=5&&b[start]===0x2f&&!width){const bits=b.readUInt32LE(start+1);width=(bits&0x3fff)+1;height=((bits>>>14)&0x3fff)+1;}
  if(k==='ANIM'||k==='ANMF')animated=true;o=start+n+(n&1);
 }
 no(!animated&&width===1200&&height===1800,'cover must be static 1200×1800 WebP for '+c.slug);
 await mkdir('dist'+hub+'art',{recursive:true});await writeFile('dist'+coverURL(c),b);
}

/* Dangerous Writers uses the shared collection catalog and canonical product sheets. */
function dwMenu(root){return '<div class="dw-masthead"><a class="dw-brand" href="'+root+'">DANGEROUS <span>WRITERS.</span></a><details class="dw-menu"><summary aria-label="Open navigation"><svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></summary><nav aria-label="Dangerous Writers"><a href="'+root+'">Library</a><a href="'+root+'?view=favorites">Favorites</a><a href="'+root+'about/">About</a></nav></details></div>';}
const dwCSS='<link rel="stylesheet" href="/css/dangerous-writers.css?v=1">';
async function writeSharedWriters(c,ids,byId,catalog,path){
 const data=JSON.stringify({slug:c.slug,title:c.title,ids}).replace(/</g,'\\u003c');
 const links=ids.map(id=>'<li><a href="'+productPath(byId.get(id))+'">'+esc(pname(byId.get(id)))+'</a></li>').join('');
 const hero='<section class="dw-collection-hero" aria-labelledby="collectionTitle"><img src="'+coverURL(c)+'" alt="" width="1200" height="1800" fetchpriority="high"><div><p class="dw-kicker">FREE AI HUB FOR WRITERS · <a href="/collections/">A PLUG MY CHAT COLLECTION</a></p><h1 id="collectionTitle">Write better.<br>Stay dangerous.</h1><p class="dw-lead">Free AI workflows for writing, editing and publishing. Pick a tool, copy it into your AI chat, or keep the complete ZIP.</p><p class="dw-count">'+ids.length+' resources · No registration</p></div></section>';
 let page=markCollection(appendPath(catalog,''),path)
 .replace('<head>','<head><base href="/"><link rel="canonical" href="'+origin+path+'">')
 .replace(/<title>[^<]*<\/title>/,'<title>Dangerous Writers — Free AI Hub for Writers</title>')
 .replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+esc(c.about.intro)+'">')
 .replace('<body data-collection-layout="expanded">','<body data-collection-layout="expanded" data-dw-hub="true">')
 .replace(/<nav id="catalogSectionSwitch"[^>]*>.*?<\/nav>/s,()=>dwMenu(path))
 .replace('<!--CATEGORY_HEADING-->',()=>hero)
 .replace('<link rel="manifest" href="/manifest.webmanifest">','<link rel="manifest" href="'+path+'manifest.webmanifest">')
 .replace('</head>',dwCSS+writerSocial(c,'Dangerous Writers — Free AI Hub for Writers',c.about.intro,path)+'</head>')
 .replace(/<noscript><nav aria-label="Portable product pages">.*?<\/nav><\/noscript>/s,()=>'<noscript><nav aria-label="Writing tools"><ul>'+links+'</ul></nav></noscript>')
 .replace('<script src="/js/app.js" defer>','<script type="application/json" id="collectionSelection">'+data+'</script><script src="/js/app.js" defer>');
 no(page.includes('data-dw-hub="true"')&&page.includes('id="collectionSelection"')&&page.includes('class="dw-masthead"'),'missing Dangerous Writers shell anchors');
 await writeFile('dist'+path+'index.html',page);
 const sw=`const CACHE='dangerous-writers-v7';const ROOT='${path}';const SHELL=[ROOT,ROOT+'about/','/catalog.json','/js/app.js','/css/dangerous-writers.css?v=1','/css/catalog-unified.css?v=2','/css/style.css','/css/catalog.css','/css/dock.css','/css/overview-boxes.css','/css/collections.css'];self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('dangerous-writers-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;const net=fetch(e.request);e.waitUntil(net.then(r=>r.ok?caches.open(CACHE).then(c=>c.put(e.request,r.clone())):undefined).catch(()=>{}));e.respondWith(net.catch(async()=>{const c=await caches.open(CACHE);return await c.match(e.request)||(e.request.mode==='navigate'?await c.match(ROOT)||Response.error():Response.error())}))});`;
 await writeFile('dist'+path+'sw.js',sw);
 const aboutPath=path+'about/';
 const about='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="'+esc(c.about.intro)+'"><title>About — Dangerous Writers</title><link rel="canonical" href="'+origin+aboutPath+'"><link rel="icon" href="/icons/plug.svg"><link rel="stylesheet" href="/css/collections.css">'+dwCSS+'</head><body data-dw-hub="true" class="dw-about">'+dwMenu(path)+'<main><h1>About Dangerous Writers</h1><p class="dw-lead">'+esc(c.about.intro)+'</p><p>'+esc(c.about.limit)+'</p><h2>How to use it</h2><p>Choose a resource. Tap Try Now and paste the complete instructions into a compatible AI chat, or download its ZIP and follow START.md. Native skills are listed only when a separate package is available.</p><p>Free for personal, non-commercial use under each resource’s license. Review AI outputs and protect confidential manuscripts.</p><h2>FAQ</h2>'+c.sales.faqs.map(([q,a])=>'<details><summary>'+esc(q)+'</summary><p>'+esc(a.replace(/\bCopy\b/g,'Try Now'))+'</p></details>').join('')+'<h2>The creator</h2><p>'+esc(c.standard.about)+'</p><p><a href="https://emanuelebdc.com/">Emanuele BDC</a> · <a href="/">Plug My Chat</a> · <a href="https://github.com/emanuelebdc/PLUGMYCHAT">Source on GitHub</a></p><p><a href="'+path+'">Back to the library</a></p></main></body></html>';
 await writeFile('dist'+aboutPath+'index.html',about);
 await writeFile('dist'+path+'favorites/index.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url='+path+'?view=favorites"><title>Favorites — Dangerous Writers</title></head><body><a href="'+path+'?view=favorites">Open favorites</a></body></html>');
}

export async function writeCollectionPages(products){
 const cfg=JSON.parse(await readFile('config/curated-collections.json','utf8'));
 no(cfg.version===1&&Array.isArray(cfg.collections)&&cfg.collections.length,'invalid curated collections registry');
 const byId=new Map(products.filter(p=>p.status==='Released'&&p.webPage).map(p=>[p.id,p]));
 const used=new Set(),specs=[];
 for(const c of cfg.collections){
  no(c&&slugOk(c.slug)&&!used.has(c.slug),'invalid or duplicate collection slug');used.add(c.slug);
  no(valid(c.title,64)&&valid(c.promise,175)&&valid(c.example,370),'incomplete copy '+c.slug);
  no(c.about&&valid(c.about.intro,245)&&valid(c.about.limit,210),'incomplete explanation '+c.slug);
  no(c.sales&&valid(c.sales.promise,110)&&Array.isArray(c.sales.faqs)&&c.sales.faqs.length===(c.slug==='for-writers'?8:5)&&c.sales.faqs.every(r=>Array.isArray(r)&&r.length===2&&valid(r[0],95)&&valid(r[1],440)),'incomplete toolkit sales page for '+c.slug);
  if(c.slug==='for-writers')no(c.editorial&&valid(c.editorial.headline,100)&&valid(c.editorial.intro,325),'incomplete Writers editorial introduction');
  no(Array.isArray(c.steps)&&c.steps.length>=2&&c.steps.length<=6,'expected two to six starter steps '+c.slug);
  const local=new Set();
  for(const s of c.steps){no(s&&slugOk(s.id)&&byId.has(s.id)&&!local.has(s.id),'unreleased, invalid or duplicated Portable '+s?.id+' in '+c.slug);local.add(s.id);no(valid(s.task,70)&&valid(s.handoff,235),'invalid step for '+s.id);}
  no(!c.sourcePurpose||c.standard||c.slug==='for-writers'&&c.sourcePurpose==='writing','unexpected computed selection '+c.slug);
  no(!c.legacyPath||c.slug==='for-writers'&&c.legacyPath==='/category/for-writers/','unexpected redirect '+c.slug);
  const criteria=c.standard?.selection;
  if(criteria)no(typeof criteria.purpose==='string'&&criteria.purpose.length>0&&(!criteria.audience||typeof criteria.audience==='string'),'invalid standard selection');
  const ids=criteria?[...byId.values()].filter(p=>p.purpose===criteria.purpose&&(!criteria.audience||p.audiences.includes(criteria.audience))).map(p=>p.id):c.sourcePurpose?[...byId.values()].filter(p=>p.purpose===c.sourcePurpose).map(p=>p.id):c.steps.map(s=>s.id);
  no(ids.length&&c.steps.every(s=>ids.includes(s.id)),'starter outside the collection '+c.slug);
  await publishCover(c);
  specs.push({c,ids,path:hub+c.slug+'/'});
 }
 const cards=specs.map(({c,path,ids})=>'<li class="collection-index-card toolkit-index-card"><img src="'+coverURL(c)+'" alt="" width="1200" height="1800" loading="lazy"><div><h2><a href="'+path+'">'+esc(c.title)+' <span aria-hidden="true">→</span></a></h2><p>'+esc(c.promise)+'</p><span class="collection-small">'+ids.length+' Portables</span></div></li>').join('');
 const index=scaffold({title:'Curated Collections',description:'Specialist pages with a curated selection of Portable AI workflows.',path:hub,body:'<h1>Curated Collections</h1><p class="collection-lead">Choose a toolkit for the work you do. Each collection explains what it helps with and offers a focused selection of Portables to use right away.</p><ul class="collection-index">'+cards+'</ul>'});
 await mkdir('dist'+hub,{recursive:true});await writeFile('dist'+hub+'index.html',index);
 const published=[hub],catalog=await readFile('dist/index.html','utf8'),redirects=[];
 no(catalog.split(token).length===2&&catalog.includes('<!--CATEGORY_HEADING-->'),'catalog shell anchors missing');
 for(const {c,ids,path} of specs){
  if(c.standard){published.push(...await writeBDCCollection(c,ids.map(id=>byId.get(id))));
   if(c.slug==='for-writers')await writeSharedWriters(c,ids,byId,catalog,path);
   if(c.slug==='for-writers'){const worksheet=await readFile('assets/collections/for-writers-revision-card.md','utf8');await mkdir('dist/downloads',{recursive:true});await writeFile('dist/downloads/for-writers-revision-card.md',worksheet);published.push(...await publishWriterResources(c));redirects.push(path+'free-bundle/ '+path+'toolkit/ 301',path+'resources/ '+path+'guides/ 301');}
   if(c.legacyPath)redirects.push(c.legacyPath+' '+path+' 301',c.legacyPath.slice(0,-1)+' '+path+' 301');continue; }
  const example='<aside class="collection-example" aria-label="Example"><strong>Example</strong><p>'+esc(c.example)+'</p></aside>';
  const writers=c.slug==='for-writers';
  const bridge=writers?writerFooter():aboutPanel(c,byId,example)+toolkitFaq(c);
  const data=JSON.stringify({slug:c.slug,title:c.title,ids}).replace(/</g,'\\u003c');
  const links=ids.map(id=>'<li><a href="'+productPath(byId.get(id))+'">'+esc(pname(byId.get(id)))+'</a></li>').join('');
  const mode=c.slug==='for-writers'?' data-collection-pilot="writers"':'';
  let page=markCollection(appendPath(catalog,bridge),path).replace('<head>','<head><base href="/"><link rel="canonical" href="'+origin+(writers?writerToolkit:path)+'">')
   .replace(/<title>[^<]*<\/title>/,'<title>'+esc(c.title)+' | Plug My Chat</title>')
   .replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+esc(c.about.intro)+'">')
   .replace('<body data-collection-layout="expanded">','<body data-collection-layout="expanded" data-collection="'+esc(c.slug)+'"'+mode+'>')
   .replace('<!--CATEGORY_HEADING-->',()=>writers?'<section class="writer-editorial-section"><p class="writer-kicker">Dangerous AI / Toolkit</p><h1 id="collectionTitle">AI writing toolkit</h1><p class="writer-standfirst">'+ids.length+' free workflows. Choose a tool for the task in front of you.</p></section>':toolkitHero(c,ids.length))
   .replace('<section id="homeSystems"', '<div id="collection-toolkit" class="writer-toolkit-anchor" tabindex="-1"></div><section id="homeSystems"')
   .replace('id="homeSystemsTitle" class="home-sr-only"','id="homeSystemsTitle" class="collection-results-heading"')
   .replace(/<noscript><nav aria-label="Portable product pages">.*?<\/nav><\/noscript>/s,()=>'<noscript><nav aria-label="Selected Portables"><ul>'+links+'</ul></nav></noscript>')
   .replace('<script src="/js/app.js" defer>','<script type="application/json" id="collectionSelection">'+data+'</script><script src="/js/app.js" defer>');
  if(writers){
   const menu=/<nav id="catalogSectionSwitch"[^>]*>.*?<\/nav>/s;
   const dock='<nav class="pm-dock catalog-mobile-nav catalog-view-dock"';
   no(menu.test(page)&&page.includes(dock)&&page.includes('<base href="/">'),'missing Writers shell anchors');
   const worksheet=await readFile('assets/collections/for-writers-revision-card.md','utf8');
   no(worksheet.startsWith('# For Writers'),'missing revision worksheet');
   await mkdir('dist/downloads',{recursive:true});await writeFile('dist/downloads/for-writers-revision-card.md',worksheet);
   page=page.replace('<base href="/">','').replace(menu,()=>writerHeader(writerToolkit,false,c.title))
    .replace(dock,'<nav hidden inert class="pm-dock catalog-mobile-nav catalog-view-dock"')
     .replace('<title>'+esc(c.title)+' | Plug My Chat</title>','<title>AI Writing Toolkit | Dangerous AI</title>')
    .replace('</head>','<link rel="stylesheet" href="'+writerCSS+'">'+writerSocial(c,'AI Writing Toolkit | Dangerous AI',c.editorial.intro,writerToolkit)+'</head>')
    .replace('<section id="homeSystems" class="home-systems" aria-labelledby="homeSystemsTitle" hidden>','<section id="homeSystems" class="home-systems" aria-labelledby="homeSystemsTitle">')
    .replace('<h2 id="homeSystemsTitle" class="collection-results-heading">All systems</h2>','<h2 id="homeSystemsTitle" class="collection-results-heading">What’s inside</h2>'+writerContentsIntro())
    .replace('<div id="homeSystemTiles" class="home-system-tiles"></div>',()=>'<div id="homeSystemTiles" class="home-system-tiles is-grouped">'+writerProducts(c,ids,byId)+'</div>')
    .replace('Skip to catalog','Skip to toolkit').replace('>Catalog results</span>','>For Writers toolkit</span>')
    .replace('<h1 id="savedTitle">Favorites</h1>','<h2 id="savedTitle">Favorites</h2>')
    .replace('src="/js/app.js" defer','src="/js/app.js?v=writers-editorial-7" defer')
    .replace('</body>','<script src="/js/writers-editorial.js" defer></script></body>');
  }
  if(writers){
   await mkdir('dist'+writerToolkit,{recursive:true});await writeFile('dist'+writerToolkit+'index.html',page);published.push(writerToolkit);
   published.push(...await publishWriterResources(c),...await publishWriterHub(c,ids.map(id=>byId.get(id)),products));
  }else{await mkdir('dist'+path,{recursive:true});await writeFile('dist'+path+'index.html',page);published.push(path);}
  if(c.legacyPath)redirects.push(c.legacyPath+' '+path+' 301',c.legacyPath.slice(0,-1)+' '+path+' 301');
 }
 if(redirects.length)await writeFile('dist/_redirects',redirects.join('\n')+'\n');
 const f='dist/sitemap.xml',s=await readFile(f,'utf8');
 no(s.includes('</urlset>'),'missing sitemap end');
 await writeFile(f,s.replace('</urlset>',published.map(path=>'  <url><loc>'+origin+path+'</loc></url>\n').join('')+'</urlset>'));
 console.log('PLUGMYCHAT: built '+specs.length+' independent toolkits.');
}
