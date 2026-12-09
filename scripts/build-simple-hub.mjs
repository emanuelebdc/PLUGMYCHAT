import {mkdir,readFile,writeFile} from 'node:fs/promises';
const origin='https://plugmychat.emagumroad.workers.dev';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const local=s=>s?.startsWith('products/')?'/'+s:s;
const normalize=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const labels={"knife-edge-critique":"Manuscript Critic","story-bible":"Story Continuity Manager","tone-assassin":"Style & Tone Editor","human-editorial-filter":"Human-Voice Editor","punk-chapter-studio":"Chapter Writing Workshop","transcript-to-chapter":"Transcript Editor","romance-scene-builder":"Romance Scene Developer","publish-ready-check":"Manuscript Readiness Review","book-synopsis":"Book Description Writer","author-bio-architect":"Author Bio Writer","book-sales-page":"Book Sales Copy Writer","kdp-book-optimizer":"KDP Listing Auditor","ai-app-finder":"Free AI Tool Search","evidence-based-reasoning":"Evidence & Reasoning Audit","source-fidelity":"Source & Citation Audit","anti-fuffa":"Business Idea Validator","bdc-tender-hunters":"Tender Research","idea-mixer":"Idea Generator","bdc-ai-team-builder":"AI Team Designer","custom-gpt-blueprint":"Custom GPT Specification","dangerous-prompt-chain-guide":"AI Assistant Workflow Designer","prompt-optimizer-pro":"Prompt Optimization","file-glance":"File Summarizer","god-mode":"AI Work Quality Protocol","protocol-router":"Task Method Selector","quality-gate":"Output Quality Check","quiz-factory":"Quiz Generator","seo-empathizer":"Search Intent & SEO","repair-regression":"Bug Repair & Regression Checks","memory-continuity":"Project Handoff","skill-to-web-app":"Skill-to-App Planner","visual-asset-factory":"Visual Asset Designer","deep-dialogue":"Philosophical Question Generator","infographic-studio":"Infographic Designer","bundle-architect":"Digital Toolkit Validator","business-deepscan":"Company Research","workshop-lab":"Workshop Designer","zero-friction":"Workflow Simplifier","ux-audit":"Interface Audit","web-launch-check":"Website Launch Review"};
export function productTitle(p){
 const name=p.webPage?.displayName||p.name,label=labels[p.id];
 return label&&!normalize(name).includes(normalize(label))?name+' — '+label:name;
}
const productPath=p=>'/portable/'+p.id+'/';
const released=products=>products.filter(p=>p.status==='Released'&&p.webPage);
export async function collectionSpecs(products){
 const {collections}=JSON.parse(await readFile('config/curated-collections.json','utf8'));
 const list=released(products),byId=new Map(list.map(p=>[p.id,p]));
 return collections.map(c=>{
  const rule=c.standard?.selection;
  const ids=rule?list.filter(p=>p.purpose===rule.purpose&&(!rule.audience||p.audiences.includes(rule.audience))).map(p=>p.id):c.sourcePurpose?list.filter(p=>p.purpose===c.sourcePurpose).map(p=>p.id):c.steps.map(s=>s.id);
  if(ids.some(id=>!byId.has(id)))throw Error(c.slug+': invalid collection member');
  return {...c,path:'/collections/'+c.slug+'/',products:ids.map(id=>byId.get(id)),ids};
 });
}
export function siteNav(current='',product=false){
 return '<header class="simple-site-header"><div class="simple-site-nav"><a class="simple-brand" href="/catalog/">PLUGMYCHAT</a><nav aria-label="Main navigation"><a '+(product?'id="catalog-back" ':'')+'href="/catalog/"'+(current==='home'?' aria-current="page"':'')+'>Library</a><a href="/favorites/"'+(current==='favorites'?' aria-current="page"':'')+'>Favorites</a><a href="/about/"'+(current==='about'?' aria-current="page"':'')+'>About</a></nav></div></header>';
}
const svg={
 copy:'<rect x="3" y="3" width="13" height="13" rx="1"/><rect x="8" y="8" width="13" height="13" rx="1"/><path d="M14.5 11v7m-3.5-3.5h7"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
 favorite:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>',
 share:'<circle cx="18" cy="4" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="20" r="3"/><path d="m8.6 10.4 6.8-4.8M8.6 13.6l6.8 4.8"/>',
 page:'<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M7.5 8h9M7.5 12h9M7.5 16h6"/>'
};
const icon=k=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+svg[k]+'</svg>';
function brief(p){
 const claim=p.webPage?.claimLine||p.claim;
 const values=[p.summary,p.webPage?.storeSheet?.simpleSheet?.rows?.find(r=>r[1]==='What you get')?.[2],p.overview?.find(r=>r.title==='What it does')?.items?.[0],p.webPage?.intro,p.description];
 const value=values.find(v=>typeof v==='string'&&v.trim()&&normalize(v)!==normalize(claim))||'';
 const words=value.trim().split(/\s+/);
 return words.length>20?words.slice(0,20).join(' ').replace(/[,;:]$/,'')+'…':value.trim();
}
function row(p,publicMode=false){
 const title=productTitle(p),claim=p.webPage?.claimLine||p.claim,summary=brief(p);
 const outcome=p.webPage?.storeSheet?.simpleSheet?.rows?.find(r=>r[1]==='What you get')?.[2]||summary||claim;
 const search=[title,claim,summary,p.description,...(p.searchKeywords||[]),...(p.topics||[])].join(' ');
 const button=(key,label,disabled=false)=>'<button type="button" class="simple-action action-'+key+'" data-action="'+key+'" title="'+esc(label)+'" aria-label="'+esc(label+' — '+title)+'"'+(key==='favorite'?' aria-pressed="false"':'')+(disabled?' disabled':'')+'>'+icon(key)+'</button>';
 const anchor=(key,label,href,download=false)=>'<a class="simple-action action-'+key+'" href="'+esc(href)+'" title="'+esc(label)+'" aria-label="'+esc(label+' — '+title)+'"'+(download?' download':'')+'>'+icon(key)+'</a>';
 return '<li class="simple-portable" data-id="'+esc(p.id)+'" data-title="'+esc(title)+'" data-number="'+(p.catalogNumber||0)+'" data-search="'+esc(search)+'"><a class="simple-portable-link" href="?portable='+esc(p.id)+'" data-open-portable aria-haspopup="dialog"><img src="'+esc(local(p.cover))+'" alt="" width="1200" height="1800" loading="lazy" decoding="async"><div><h2>'+esc(title)+'</h2><p class="simple-claim">'+esc(publicMode?outcome:claim)+'</p>'+(!publicMode&&summary?'<p class="simple-summary">'+esc(summary)+'</p>':'')+'</div></a><div class="simple-actions" aria-label="Product actions">'+button('copy',p.links?.masterPrompt?'Copy Master Prompt':'Copy AI system',!p.prompt)+(p.links?.masterPrompt?anchor('download','Download Master Prompt (MD)',local(p.links.masterPrompt),true):'')+(p.links?.download?anchor('download','Download ZIP',local(p.links.download),true):button('download','ZIP unavailable',true))+button('favorite','Add to favorites')+button('share','Share')+'</div></li>';
}
export function listPage(title,description,products,{cover,claim,kicker='FREE AI WORKFLOWS',favorites=false,publicMode=false}={}){
 const heading='<section class="simple-collection-heading">'+(cover?'<img src="'+esc(cover)+'" width="1200" height="1800" alt="" fetchpriority="high">':'')+'<div><p class="simple-kicker">'+esc(kicker)+'</p><h1>'+esc(title)+'</h1>'+(claim?'<p class="simple-hero-claim">'+esc(claim)+'</p>':'')+'<p class="simple-lead">'+esc(description)+'</p></div></section>';
 const controls='<div class="app-toolbar"><button type="button" id="app-collection-toggle" aria-expanded="false">Collections</button><a href="/favorites/">Favorites</a><button type="button" id="app-install" hidden>Install app</button></div><div class="simple-controls"><label>Search<input id="library-search" type="search" placeholder="'+(publicMode?'Search AI tools':'Search Portables')+'" autocomplete="off"></label><label>Sort by<select id="library-sort"><option value="az">Name A–Z</option><option value="za">Name Z–A</option><option value="new">Newest first</option><option value="old">Oldest first</option></select></label></div>';
 const sorted=[...products].sort((a,b)=>productTitle(a).localeCompare(productTitle(b),'en',{numeric:true,sensitivity:'base'}));
 return heading+controls+'<p class="simple-count" id="library-count" role="status">'+(favorites?'':'Showing '+products.length+(publicMode?' tools':' Portables'))+'</p><ul id="library-list" class="simple-list"'+(favorites?' hidden':'')+'>'+sorted.map(p=>row(p,publicMode)).join('')+'</ul><p id="library-empty" class="simple-empty" hidden></p>'+(favorites?'<noscript>Favorites require JavaScript and are saved on this device.</noscript>':'');
}
export function frame({title,description,path,current='',body,favorites=false,home=false}){
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#ffffff"><title>'+esc(title)+' | Plug My Chat</title><meta name="description" content="'+esc(description)+'"><link rel="canonical" href="'+origin+path+'"><link rel="icon" href="/icons/plug.svg"><link rel="manifest" href="/manifest.webmanifest"><link rel="stylesheet" href="/css/simple-hub.css?v=3"><script defer src="/js/library.js?v=3"></script></head><body class="simple-hub"'+(favorites?' data-favorites="true"':'')+(home?' data-library-home="true"':'')+'><a class="simple-skip" href="#main">Skip to content</a>'+siteNav(current)+'<main id="main" class="simple-main">'+body+'</main><footer class="simple-footer">Plug My Chat · <a href="/about/">About</a></footer><p id="library-status" class="simple-toast" role="status" hidden></p><dialog id="library-copy" aria-label="Copy manually"><label for="library-copy-text">Select and copy the text</label><textarea id="library-copy-text" readonly rows="8"></textarea><form method="dialog"><button>Close</button></form></dialog></body></html>';
}
async function page(path,html){const dir='dist'+path;await mkdir(dir,{recursive:true});await writeFile(dir+'index.html',html);}
export function relatedProducts(p,products,specs){
 const own=specs.filter(c=>c.ids.includes(p.id)),ids=new Set(own.flatMap(c=>c.ids));
 return released(products).filter(q=>q.id!==p.id&&(ids.has(q.id)||(p.purpose!=='uncategorized'&&q.purpose===p.purpose))).map(q=>({q,score:(ids.has(q.id)?100:0)+(q.purpose===p.purpose?10:0)+(q.topics||[]).filter(t=>(p.topics||[]).includes(t)).length*3+(q.audiences||[]).filter(a=>(p.audiences||[]).includes(a)).length})).sort((a,b)=>b.score-a.score||(b.q.catalogNumber||0)-(a.q.catalogNumber||0)).slice(0,3).map(x=>x.q);
}
export function relatedMarkup(p,products,specs){
 const related=relatedProducts(p,products,specs);
 if(!related.length)return '';
 return '<section class="landing-related" aria-labelledby="related-title"><h2 id="related-title">Related Portables</h2><p>More workflows for similar tasks.</p><div class="landing-related-grid">'+related.map(q=>'<a class="landing-related-card" href="'+productPath(q)+'"><img src="'+esc(local(q.cover))+'" alt="" width="1200" height="1800" loading="lazy"><div><strong>'+esc(productTitle(q))+'</strong><p>'+esc(q.webPage?.claimLine||q.claim)+'</p></div></a>').join('')+'</div></section>';
}
export async function writeSimpleHub(products){
 const all=released(products),specs=await collectionSpecs(products);
 const collectionCards=specs.map(c=>'<li><a class="simple-collection-card" href="'+c.path+'"><img src="/collections/art/'+esc(c.slug)+'.webp" width="1200" height="1800" alt="" loading="lazy"><div><h2>'+esc(c.title)+'</h2><p>'+esc(c.about.intro)+'</p><strong>'+c.ids.length+' Portables →</strong></div></a></li>').join('');
 const homeBody='<section class="simple-home-intro"><p class="simple-kicker">FREE AI RESOURCE HUB</p><h1>AI workflows you can keep.</h1><p class="simple-lead">Choose a collection for your work. Copy a complete AI workflow into a compatible chat or download its ZIP. Free for personal use under each Portable’s license.</p></section><section aria-labelledby="collections-heading"><h2 id="collections-heading">Collections</h2><ul class="simple-collections">'+collectionCards+'</ul></section><p><a class="simple-all-link" href="/catalog/">Browse all '+all.length+' Portables →</a></p>';
 const appBody=listPage('Plug My Chat','Find a workflow. Copy its Master Prompt or download the complete Portable ZIP.',all,{kicker:'PERSONAL AI WORKFLOW LIBRARY'})+ '<section class="app-collection-panel" id="app-collections" hidden><h2>Collections</h2><ul class="simple-collections">'+collectionCards+'</ul></section>';
 await page('/',frame({title:'AI workflow library',description:'Browse curated AI workflows.',path:'/',current:'home',body:appBody,home:true}));
 await page('/collections/',frame({title:'Collections',description:'Browse curated collections of free reusable AI workflows.',path:'/collections/',current:'home',body:homeBody}));
 for(const c of specs){
  const body=listPage(c.title,c.about.intro,c.products,{cover:'/collections/art/'+c.slug+'.webp',claim:c.standard?.claim||c.sales.promise,kicker:'A PLUGMYCHAT COLLECTION'});
  await page(c.path,frame({title:c.title,description:c.about.intro,path:c.path,body}));
  if(c.slug==='for-writers')await page(c.path+'toolkit/',frame({title:c.title,description:c.about.intro,path:c.path,body}));
 }
 await page('/catalog/',frame({title:'All Portables',description:'The complete Plug My Chat library.',path:'/catalog/',current:'home',body:appBody}));
 await page('/favorites/',frame({title:'Favorites',description:'Your saved Portables on this device.',path:'/favorites/',current:'favorites',favorites:true,body:listPage('Favorites','Your saved Portables across all collections. Saved locally on this device.',all,{favorites:true,kicker:'YOUR LIBRARY'})}));
 const about='<section class="simple-home-intro"><h1>About Plug My Chat</h1><p class="simple-lead">An independent library of reusable AI workflows created by Emanuele BDC.</p></section><h2>What is a Portable?</h2><p>A Portable is a complete set of instructions for a specific AI workflow. Copy it into a compatible AI chat or download the ZIP and follow START.md. It is not a native plugin or an AI subscription.</p><h2>Why collections?</h2><p>Collections curate the same library for specific audiences. Each Portable has one Master Prompt and complete ZIP, even when it appears in more than one collection.</p><h2>Usage and compatibility</h2><p>Resources are free for personal use under their individual licenses. Results depend on the AI, available tools and inputs. AI subscriptions, if required, are separate. Review outputs before using them.</p><h2>Creator</h2><p><a href="https://emanuelebdc.com/">Emanuele BDC</a> · <a href="https://github.com/emanuelebdc/PLUGMYCHAT">Source on GitHub</a></p>';
 await page('/about/',frame({title:'About',description:'How Plug My Chat and Portables work.',path:'/about/',current:'about',body:about}));
 const sitemap=await readFile('dist/sitemap.xml','utf8');const add=['/catalog/','/about/'].filter(p=>!sitemap.includes('<loc>'+origin+p+'</loc>')).map(p=>'  <url><loc>'+origin+p+'</loc></url>\n').join('');await writeFile('dist/sitemap.xml',sitemap.replace('</urlset>',add+'</urlset>'));
 console.log('Simple hub: '+specs.length+' collections, '+all.length+' published Portables; shared static list templates.');
}
