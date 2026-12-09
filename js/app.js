'use strict';
const $=id=>document.getElementById(id);
const taxonomy=JSON.parse($('catalogTaxonomy').textContent),categoryData=taxonomy.categories,audienceLabels=taxonomy.audiences;
const collectionNode=$('collectionSelection');
const collectionScope=collectionNode?JSON.parse(collectionNode.textContent):null;
const collectionIds=collectionScope?new Set(collectionScope.ids):null;
const collectionLanding=document.body.dataset.collectionLayout==='expanded';
const writerLanding=document.body.dataset.collectionPilot==='writers';
const dangerousWriters=document.body.dataset.dwHub==='true';
document.body.classList.add('pm-unified-catalog');
const dwTitleSuffix={'knife-edge-critique':'Manuscript Critic','story-bible':'Story Continuity Manager','tone-assassin':'Style & Tone Editor','human-editorial-filter':'Human-Voice Editor','punk-chapter-studio':'Chapter Writing Workshop','transcript-to-chapter':'Transcript Editor','romance-scene-builder':'Romance Scene Developer','publish-ready-check':'Manuscript Readiness Review','book-synopsis':'Book Description Writer','author-bio-architect':'Author Bio Writer','book-sales-page':'Book Sales Copy Writer','kdp-book-optimizer':'KDP Listing Auditor'};
const dwRoot='/collections/for-writers/';
const listingLabels={...dwTitleSuffix,'ai-app-finder':'Free AI Tool Search','evidence-based-reasoning':'Evidence & Reasoning Audit','source-fidelity':'Source & Citation Audit','anti-fuffa':'Business Idea Validator','bdc-tender-hunters':'Tender Research','idea-mixer':'Idea Generator','bdc-ai-team-builder':'AI Team Designer','custom-gpt-blueprint':'Custom GPT Specification','dangerous-prompt-chain-guide':'AI Assistant Workflow Designer','prompt-optimizer-pro':'Prompt Optimization','file-glance':'File Summarizer','god-mode':'AI Work Quality Protocol','protocol-router':'Task Method Selector','quality-gate':'Output Quality Check','quiz-factory':'Quiz Generator','seo-empathizer':'Search Intent & SEO','repair-regression':'Bug Repair & Regression Checks','memory-continuity':'Project Handoff','skill-to-web-app':'Skill-to-App Planner','visual-asset-factory':'Visual Asset Designer','deep-dialogue':'Philosophical Question Generator','infographic-studio':'Infographic Designer','bundle-architect':'Digital Toolkit Validator','business-deepscan':'Company Research','workshop-lab':'Workshop Designer','zero-friction':'Workflow Simplifier','ux-audit':'Interface Audit','web-launch-check':'Website Launch Review'};
const libraryPath=()=>collectionScope?'/collections/'+collectionScope.slug+'/':location.pathname;
const audienceShort={educators:'For Teachers',creators:'For Creators',business:'For Teams',researchers:'For Researchers',builders:'For Designers'};
const purposeLabels=Object.fromEntries(Object.entries(categoryData).map(([key,c])=>[key,c.label]));
const pageCategory=document.body.dataset.category||'all',initialOptions=new URLSearchParams(location.search);
const categoryPath=key=>Object.hasOwn(categoryData,key)?'/category/'+categoryData[key].slug+'/':'/';
let audience=!collectionLanding&&Object.hasOwn(audienceLabels,initialOptions.get('audience'))?initialOptions.get('audience'):'all';
const matchesAudience=p=>audience==='all'||p.audiences?.includes(audience);
function purposeOf(p){const key=p.purpose==='writing'&&!categoryData.writing?'learning':p.purpose;return Object.hasOwn(purposeLabels,key)?key:'uncategorized'}
let archiveMode=true;
let products=[],active=pageCategory,filtered=[],selected=-1,deferredInstall=null,lastFullId=null;
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
function safeURL(value){try{const u=new URL(value,writerLanding?location.origin+'/':document.baseURI);return ['http:','https:'].includes(u.protocol)?u.href:null}catch{return null}}
function purposeTrigger(){return $('purposeMobile')}
let filterReturnFocus=null;
const catalogSortOptions={oldest:'Oldest first',nameAsc:'Name A–Z',nameDesc:'Name Z–A',newest:'Newest first',category:'Group by category',audience:'Group by audience'},catalogNameCollator=new Intl.Collator('en',{numeric:true,sensitivity:'base'});
const sortSequence=collectionScope?['nameAsc','nameDesc','newest','oldest']:['nameAsc','nameDesc','newest','oldest','category','audience'],sortKey='plugmychat-catalog-grouping';
const sortModeNames={oldest:'Oldest first',nameAsc:'By name',nameDesc:'By name Z–A',newest:'Newest first',category:'By category',audience:'By audience'};
const sortGlyph={oldest:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l-4 2"/>',
 nameDesc:'<path d="M3 4h6L3 11h6M3 21l3-7 3 7M4 19h4M16 4v15m-4-4 4 4 4-4"/>',newest:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 nameAsc:'<path d="M3 9 6 3l3 6M4 7h4M3 14h6l-6 7h6M16 4v15m-4-4 4 4 4-4"/>',
 category:'<rect x="3" y="4" width="7" height="6"/><rect x="14" y="4" width="7" height="6"/><rect x="3" y="14" width="7" height="6"/><rect x="14" y="14" width="7" height="6"/>',
 audience:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m3 9v-2a5 5 0 0 0-3-4.5"/>',
 filters:'<path d="M3 5h18l-7 8v5l-4 2v-7z"/>'
};
let catalogSort=sortSequence.includes(initialOptions.get('order'))?initialOptions.get('order'):'nameAsc';
if(!initialOptions.has('order'))try{const saved=localStorage.getItem(sortKey+(collectionScope?'-'+collectionScope.slug:''));if(sortSequence.includes(saved))catalogSort=saved;}catch{}
function nextSortMode(){return sortSequence[(sortSequence.indexOf(catalogSort)+1)%sortSequence.length]}
function saveSort(){try{if(sortSequence.includes(catalogSort))localStorage.setItem(sortKey+(collectionScope?'-'+collectionScope.slug:''),catalogSort)}catch{}}
function cycleCatalogGrouping(){
 if(!products.length)return;
 catalogSort=nextSortMode();saveSort();hideSearchSuggestions();filters();render();
 $('groupingStatus').textContent='Catalog: '+sortModeNames[catalogSort];
}
function scopeIsFavorites(){return favoritesOnly}
function setPurposeExpanded(on){const b=$('purposeMobile');if(favoritesOnly)b.setAttribute('aria-expanded',String(on));}
const filterNames={filterCategory:'category',filterAudience:'audience',filterSort:'sort'};
function renderChoices(id,entries,selected){
 const field=$(id);if(!entries.some(([key])=>key===selected))selected=entries[0]?.[0];
 field.replaceChildren(...entries.map(([key,label])=>{
  const option=make('label','filter-option'),radio=make('input','filter-radio');radio.type='radio';radio.name=filterNames[id];radio.value=key;radio.checked=key===selected;
  const chip=make('span','filter-chip'),mark=make('span','filter-mark');mark.setAttribute('aria-hidden','true');chip.append(mark,make('span','filter-text',label));option.append(radio,chip);return option;
 }));
}
function filterValue(id){return $(id).querySelector('input:checked')?.value}
function setFilterChoice(id,key){const option=[...$(id).querySelectorAll('input')].find(input=>input.value===key)||$(id).querySelector('input');if(option)option.checked=true}
function openFilterScreen(trigger){
 const d=$('filterScreen');if(d.open||!products.length)return;
 hideHomeGuide();hideSearchSuggestions();
 const source=products.filter(p=>(!favoritesOnly||favorites.has(p.id))&&p.status==='Released');
 const available=new Set(source.map(p=>purposeOf(p)));
 $('filterScreenTitle').textContent=favoritesOnly?'Filter favorites':'Filters';
 $('filterScreenHint').textContent=favoritesOnly?'Choose which saved Portables to show.':'Find Portables by category or audience, then choose their order.';
 $('filterDisplay').hidden=false;$('filterDisplay').disabled=false;
 renderChoices('filterCategory',[['all','All categories'],...Object.entries(purposeLabels).filter(([key])=>available.has(key))],active);
 renderChoices('filterAudience',[['all','Everyone'],...Object.entries(audienceLabels).map(([key,label])=>[key,audienceShort[key]||label])],audience);
 renderChoices('filterSort',sortSequence.map(key=>[key,catalogSortOptions[key]||'Oldest first']),catalogSort);
 filterReturnFocus=trigger;setPurposeExpanded(true);d.showModal();d.scrollTop=0;$('filterScreenTitle').focus({preventScroll:true});
}
$('filterDefaults').onclick=()=>{setFilterChoice('filterCategory',pageCategory);setFilterChoice('filterAudience','all');setFilterChoice('filterSort','nameAsc')};
$('catalogFiltersForm').addEventListener('submit',e=>{
 e.preventDefault();
 const key=filterValue('filterCategory')||pageCategory,nextAudience=filterValue('filterAudience')||'all';
 const nextSort=filterValue('filterSort')||catalogSort;
 if(pageCategory!=='all'&&key!==pageCategory){
  const next=new URL(categoryPath(key),location.origin);
  if(nextAudience!=='all')next.searchParams.set('audience',nextAudience);
  if(nextSort!=='nameAsc')next.searchParams.set('order',nextSort);
  location.assign(next);return;
 }
 clearDisplayQuery();
 const previous=$('detail').open?lastFullId:null;
 if(!previous&&!favoritesOnly&&pageCategory==='all')archiveMode=true;
 active=key;audience=nextAudience;catalogSort=nextSort;saveSort();filters();render();
 $('filterScreen').close();
 if(previous)refreshExpanded(previous);else window.scrollTo(0,0);
});
function clearDisplayQuery(){
 const url=new URL(location.href),fields=['audience','order','display'];
 if(!fields.some(field=>url.searchParams.has(field)))return;
 for(const field of fields)url.searchParams.delete(field);history.replaceState(history.state,'',url);
}
function finishFilterScreen(){setPurposeExpanded(false);const previous=filterReturnFocus;filterReturnFocus=null;if(previous?.isConnected&&previous.getClientRects().length)previous.focus({preventScroll:true});else purposeTrigger().focus({preventScroll:true})}
function filters(){
 const available=new Set(products.map(p=>purposeOf(p)));if(active!=='all'&&!available.has(active))active=pageCategory;
 const b=$('purposeMobile'),changed=active!==pageCategory||audience!=='all';
 b.disabled=!products.length;
 b.querySelector('svg').innerHTML=sortGlyph[favoritesOnly?'filters':catalogSort]||sortGlyph.nameAsc;
 if(favoritesOnly){
  b.dataset.active=String(changed);
  b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','filterScreen');
  b.setAttribute('aria-expanded',String($('filterScreen').open));
  b.title=changed?'Filter favorites, options active':'Filter favorites';
 }else{
  b.dataset.active=String(catalogSort!=='nameAsc');
  for(const name of ['aria-haspopup','aria-controls','aria-expanded'])b.removeAttribute(name);
  b.title=(sortModeNames[catalogSort]||catalogSortOptions[catalogSort])+'. Next: '+sortModeNames[nextSortMode()];
 }
 b.setAttribute('aria-label',b.title);
}
let favorites=new Set(),favoritesOnly=false;try{const saved=JSON.parse(localStorage.getItem('plugmychat-favorites')||'[]');if(Array.isArray(saved))favorites=new Set(saved.filter(x=>typeof x==='string'))}catch{}
function toggleFavorite(p,button){const on=!favorites.has(p.id);if(on)favorites.add(p.id);else favorites.delete(p.id);try{localStorage.setItem('plugmychat-favorites',JSON.stringify([...favorites]))}catch{notify('Favorites could not be saved on this device')}const buttons=new Set([button]);for(const article of $('homeSystemTiles').querySelectorAll('[data-favorite-product]'))if(article.dataset.favoriteProduct===p.id){const mirror=article.querySelector('.mirrored-favorite-action');if(mirror)buttons.add(mirror)}
 for(const b of buttons){b.setAttribute('aria-pressed',String(on));b.title=on?'Remove from favorites':'Add to favorites';b.setAttribute('aria-label',b.title+' — '+catalogProductName(p));}syncCatalogControls();if(scopeIsFavorites()){const previous=$('detail').open?lastFullId:null;if(!on&&$('catalogQuick').open)closeCatalogLayer('quick');render();if(previous)refreshExpanded(previous)}}
const sheetPath='<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M7.5 8h9M7.5 12h9M7.5 16h6"/>';
const starPath='<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>';
function quickAction(key,label,p,href,handler,disabled=false){const e=make(href?'a':'button','tile-quick');e.innerHTML='<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(key==='favorite'?starPath:key==='copy'?icons.copyPlus:key==='details'?sheetPath:icons[key])+'</svg>';e.classList.add('tile-quick-icon');e.title=label;e.setAttribute('aria-label',label+' — '+catalogProductName(p));if(href){e.href=href;e.download=''}else{e.type='button';e.disabled=disabled;e.onclick=()=>handler(e)}return e}
const searchNoise=new Set(['a','an','and','for','i','in','my','of','the','to','with','al','con','da','dei','del','della','di','e','gli','il','la','le','lo','mi','per','un','una','vorrei','come','voglio']);
const searchCache=new WeakMap();
function normalizeSearch(s){return String(s??'').normalize('NFD').replace(/\p{M}+/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
function oneSearchEdit(a,b){
 if(a.length<5||b.length<4||Math.abs(a.length-b.length)>1)return false;
 let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;
 if(a.length===b.length){if(i===a.length)return false;if(a.slice(i+1)===b.slice(i+1))return true;return i+1<a.length&&a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2)}
 const short=a.length<b.length?a:b,long=a.length<b.length?b:a;return short.slice(i)===long.slice(i+1)
}
function searchIndex(p){
 if(searchCache.has(p))return searchCache.get(p);
 const title=normalizeSearch(catalogProductName(p)),legacyTitle=normalizeSearch(p.name),terms=[...(p.searchKeywords||[]).map(normalizeSearch),...(legacyTitle!==title?[legacyTitle]:[])];
 const body=normalizeSearch([p.type,p.claim,p.summary,p.description,...(p.topics||[]),...(p.features||[])].join(' '));
 const item={title,terms,titleWords:title.split(' '),termWords:[...new Set(terms.join(' ').split(' '))],bodyWords:body.split(' '),body};searchCache.set(p,item);return item
}
function rankCatalog(candidates,raw){
 const q=normalizeSearch(String(raw??'').slice(0,100));if(!q)return candidates;
 const words=q.split(' '),meaningful=words.filter(w=>!searchNoise.has(w)),tokens=[...new Set(meaningful.length?meaningful:words)];
 return candidates.map((p,i)=>{
  const x=searchIndex(p);let score=(x.title===q?80:x.title.startsWith(q)?36:x.title.includes(q)?22:0)+(x.terms.includes(q)?28:x.terms.some(v=>v.includes(q))?12:0);
  for(const w of tokens){
   if(x.titleWords.includes(w))score+=16;else if(w.length>=2&&x.titleWords.some(v=>v.startsWith(w)))score+=11;
   else if(x.termWords.includes(w))score+=12;else if(w.length>=3&&x.termWords.some(v=>v.startsWith(w)))score+=8;
   else if(x.bodyWords.includes(w))score+=5;else if(w.length>=3&&x.bodyWords.some(v=>v.startsWith(w)))score+=3;
   else if(x.titleWords.some(v=>oneSearchEdit(w,v)))score+=7;else if(x.termWords.some(v=>oneSearchEdit(w,v)))score+=4;
   else return {p,i,score:0}
  }
  return {p,i,score}
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.i-b.i).map(x=>x.p)
}
let suggestedProducts=[],suggestionCursor=-1;
function hideSearchSuggestions(){suggestedProducts=[];suggestionCursor=-1;const list=$('searchSuggestions'),search=$('search');list.hidden=true;list.replaceChildren();search.setAttribute('aria-expanded','false');search.removeAttribute('aria-activedescendant')}
function openSearchSuggestion(i){const p=suggestedProducts[i];if(!p)return;hideSearchSuggestions();openStaticProduct(p);}
function pickSuggestion(i){const list=$('searchSuggestions'),search=$('search');suggestionCursor=i;[...list.children].forEach((el,j)=>el.setAttribute('aria-selected',String(j===i)));const el=list.children[i];if(el)search.setAttribute('aria-activedescendant',el.id);else search.removeAttribute('aria-activedescendant')}
function showSearchSuggestions(){
 const search=$('search'),list=$('searchSuggestions');if(normalizeSearch(search.value).length<2||!filtered.length){hideSearchSuggestions();return}
 suggestedProducts=filtered.slice(0,3);suggestionCursor=-1;search.removeAttribute('aria-activedescendant');
 list.replaceChildren(...suggestedProducts.map((p,i)=>{const li=make('li','search-option');li.id='suggestion-'+i;li.setAttribute('role','option');li.setAttribute('aria-selected','false');li.append(make('strong','',catalogProductName(p)),make('span','search-option-purpose',purposeLabels[purposeOf(p)]));li.addEventListener('mousedown',e=>e.preventDefault());li.onclick=()=>openSearchSuggestion(i);return li}));
 list.hidden=false;search.setAttribute('aria-expanded','true')
}
function onCatalogSearchKey(e){
 if(e.isComposing)return;
 if(e.key==='Escape'&&suggestedProducts.length){e.preventDefault();hideSearchSuggestions();return}
 if((e.key==='ArrowDown'||e.key==='ArrowUp')&&!suggestedProducts.length)showSearchSuggestions();
 if(!suggestedProducts.length)return;
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const n=suggestedProducts.length,step=e.key==='ArrowDown'?1:-1;pickSuggestion(suggestionCursor<0?(step===1?0:n-1):(suggestionCursor+step+n)%n)}
 else if(e.key==='Enter'&&suggestionCursor>=0){e.preventDefault();openSearchSuggestion(suggestionCursor)}
}
function isSearchHome(q){return !collectionScope&&archiveMode&&!q&&active==='all'&&audience==='all'&&!scopeIsFavorites()}
function catalogProductName(p){const name=p.webPage?.displayName||p.name,label=listingLabels[p.id];return label&&!normalizeSearch(name).includes(normalizeSearch(label))?name+' — '+label:name;}
function productPagePath(p){return '/portable/'+encodeURIComponent(p.id)+'/';}
function visibleCatalogIds(){
 const grid=$('homeSystemTiles');
 if(!$('homeSystems').hidden&&grid.classList.contains('is-grouped')){
  const ids=[...new Set([...grid.querySelectorAll('[data-product-id]')].map(e=>e.dataset.productId))];
  if(ids.length)return ids;
 }
 return filtered.map(p=>p.id);
}
function quickCatalogIndexes(index){
 const ids=visibleCatalogIds();
 if(!ids.includes(filtered[index]?.id))return filtered.map((_,i)=>i);
 const positions=new Map(filtered.map((p,i)=>[p.id,i]));return ids.map(id=>positions.get(id)).filter(i=>i!==undefined);
}
function quickCatalogNeighbor(index,step){const order=quickCatalogIndexes(index);return order[order.indexOf(index)+step]??-1;}
const browseReturnKey='plugmychat-browse-return';
function rememberBrowseOrder(){
 try{
  sessionStorage.setItem('plugmychat-browse-order',JSON.stringify(visibleCatalogIds()));
  if(collectionScope)sessionStorage.setItem('plugmychat-browse-category',location.pathname);else if(pageCategory!=='all')sessionStorage.setItem('plugmychat-browse-category',categoryPath(pageCategory));else sessionStorage.removeItem('plugmychat-browse-category');
  sessionStorage.setItem(browseReturnKey,JSON.stringify({path:location.pathname,favorites:favoritesOnly,category:active,audience,sort:catalogSort,query:$('search').value,at:Date.now()}));
 }catch{}
}
function armSheetEntry(p,direction=0){
 if(!p?.webPage)return;
 try{sessionStorage.setItem('plugmychat-entry-motion',JSON.stringify({path:productPagePath(p),direction,at:Date.now(),rise:!direction}));}catch{}
}
function resumeCatalog(){
 if(initialOptions.get('resume')!=='1')return;
 try{
  const v=JSON.parse(sessionStorage.getItem(browseReturnKey)||'null');
  if(v?.path!==location.pathname||Boolean(v.favorites)!==favoritesOnly||Date.now()-v.at>86400000)return;
  if(v.category==='all'||Object.hasOwn(categoryData,v.category))active=v.category;
  if(v.audience==='all'||Object.hasOwn(audienceLabels,v.audience))audience=v.audience;
  if(Object.hasOwn(catalogSortOptions,v.sort))catalogSort=v.sort;
  if(typeof v.query==='string')$('search').value=v.query.slice(0,100);
 }catch{}
}
function resumeBrowseOrder(slug){try{const ids=JSON.parse(sessionStorage.getItem('plugmychat-browse-order')||'[]');if(!Array.isArray(ids)||!ids.includes(slug))return;const byId=new Map(products.map(p=>[p.id,p]));const order=[...new Set(ids)].map(id=>byId.get(id)).filter(Boolean);if(order.length)filtered=order}catch{}}
const homeViewLabels={mini:'Card',expanded:'List',compact:'Mini',full:'Full Sheet'},viewKey='plugmychat-list-view-v2',generalViewKey='plugmychat-general-view-v3';
const viewModes=['expanded','mini','compact'];
let homeView='expanded',fullBrowse=false;
try{const saved=localStorage.getItem(generalViewKey)||localStorage.getItem(viewKey);if(viewModes.includes(saved))homeView=saved}catch{}
function setHomeView(value){homeView=viewModes.includes(value)?value:'expanded';try{localStorage.setItem(generalViewKey,homeView)}catch{}}
if(initialOptions.get('display')==='card')setHomeView('mini');
if(initialOptions.get('display')==='mini')setHomeView('compact');
if(['expanded','list'].includes(initialOptions.get('display')))setHomeView('expanded');
const viewGlyph={mini:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',expanded:'<path d="M4 5h16M4 12h16M4 19h16"/>',compact:'<rect x="3" y="3" width="5" height="5"/><rect x="10" y="3" width="5" height="5"/><rect x="17" y="3" width="4" height="5"/><rect x="3" y="10" width="5" height="5"/><rect x="10" y="10" width="5" height="5"/><rect x="17" y="10" width="4" height="5"/><rect x="3" y="17" width="5" height="4"/><rect x="10" y="17" width="5" height="4"/><rect x="17" y="17" width="4" height="4"/>',full:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>'};
function nextHomeView(){return viewModes[(viewModes.indexOf(homeView)+1)%viewModes.length]}
function syncViewMode(){
 syncCatalogControls();
 document.body.dataset.catalogView=homeView==='mini'?'card':homeView==='compact'?'mini':'list';
 document.body.dataset.dwView=homeView;
 const next=nextHomeView();
 for(const id of ['viewMobile','viewExpanded']){const b=$(id);b.querySelector('span').textContent=homeViewLabels[homeView];b.querySelector('svg').innerHTML=viewGlyph[homeView];b.title='View: '+homeViewLabels[homeView]+'. Switch to '+homeViewLabels[next];b.setAttribute('aria-label',b.title);}
}
function cycleView(){hideSearchSuggestions();setHomeView(nextHomeView());filters();render();}
function syncCatalogControls(){
 const bar=$('pmCatalogControls');if(!bar)return;
 bar.hidden=false;
 for(const b of bar.querySelectorAll('[data-catalog-mode]'))b.setAttribute('aria-pressed',String(b.dataset.catalogMode===homeView));
 const sort=$('pmSort');if(sort)sort.value=catalogSort;
 const fav=$('pmFavorites');if(fav){const n=products.filter(p=>p.status==='Released'&&favorites.has(p.id)).length;fav.textContent='Favorites ('+n+')';fav.setAttribute('aria-pressed',String(favoritesOnly));}
}
function installCatalogControls(){
 const search=$('search');const group=search?.closest('.catalog-search-group');if(!group||$('pmCatalogControls'))return;
 const bar=make('div','pm-catalog-controls');bar.id='pmCatalogControls';
 const views=make('div','pm-view-options');views.setAttribute('role','group');views.setAttribute('aria-label','View');
 for(const mode of ['compact','expanded','mini']){const b=make('button','pm-control',homeViewLabels[mode]);b.type='button';b.dataset.catalogMode=mode;b.addEventListener('click',()=>{setHomeView(mode);filters();render();});views.append(b);}
 const options=make('div','pm-filter-options');
 const sort=make('select','pm-control');sort.id='pmSort';sort.setAttribute('aria-label','Sort Portables');for(const mode of sortSequence){const opt=make('option','',catalogSortOptions[mode]||'Oldest first');opt.value=mode;sort.append(opt);}
 sort.addEventListener('change',()=>{catalogSort=sort.value;saveSort();hideSearchSuggestions();filters();render();});
 const filter=make('button','pm-control','Filters');filter.type='button';filter.addEventListener('click',()=>openFilterScreen(filter));
 const fav=make('button','pm-control','Favorites');fav.id='pmFavorites';fav.type='button';fav.addEventListener('click',()=>{const url=new URL(libraryPath(),location.origin);if(!favoritesOnly)url.searchParams.set('view','favorites');location.assign(url);});
 options.append(sort,filter,fav);bar.append(views,options);group.after(bar);syncCatalogControls();
}

const catalogTypeLabels={'Plugins':['plugin','Plugin'],'Skills':['skill','Skill'],'Prompts':['prompt','Prompt'],'Portable Systems':['package','Portable AI System'],'Agents':['agent','AI Agent'],'Bundles':['bundle','Bundle']};
function openStaticProduct(p){if(!p.webPage)return;rememberBrowseOrder();location.assign(productPagePath(p));}
function setCatalogTileDestination(b,p){b.dataset.productId=p.id;if(!p.webPage){b.setAttribute('aria-disabled','true');return;}b.href=productPagePath(p);b.addEventListener('click',e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0){rememberBrowseOrder();}});}
function openMini(p){openStaticProduct(p);}
function copyFromTap(p,quick=false){
 if(p.status!=='Released'||!p.prompt)return;
 const report=msg=>{if(!quick||$('catalogQuick').open&&filtered[quickSelected]?.id===p.id)notify(msg);};
 try{
  if(!navigator.clipboard?.writeText){report('Automatic copy unavailable. Tap Copy.');return;}
  navigator.clipboard.writeText(p.prompt).then(()=>report('Copied to clipboard'),()=>report('Automatic copy unavailable. Tap Copy.'));
 }catch{report('Automatic copy unavailable. Tap Copy.');}
}
function makeHomeTile(p){
 const b=make(p.webPage?'a':'div','favorite-shelf-item pm-mini-entry'),cover=typeof p.cover==='string'?safeURL(p.cover):null;
 b.dataset.productId=p.id;
 if(p.webPage)setCatalogTileDestination(b,p);
 const fallback=()=>{const icon=inventoryIcon('package');icon.classList.add('home-tile-fallback');return icon;};
 if(cover){const im=make('img');im.alt='';im.width=34;im.height=51;im.loading='lazy';im.decoding='async';im.addEventListener('error',()=>im.replaceWith(fallback()),{once:true});im.src=cover;b.append(im)}
 else b.append(fallback());
 b.append(make('strong','home-tile-name',catalogProductName(p)));
 return b;
}
function fullSheetAction(p){const el=make(p.webPage?'a':'button','tile-quick full-sheet-action');if(p.webPage){setCatalogTileDestination(el,p);delete el.dataset.productId;}else{el.type='button';el.disabled=true;}el.setAttribute('aria-label','Open full page — '+catalogProductName(p));el.title='Open full page';el.innerHTML='<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+sheetPath+'</svg>';return el;}
function homePurposeOrder(records){
 const rank=new Map(Object.keys(purposeLabels).map((key,i)=>[key,i]));
 return [...records].sort((a,b)=>(rank.get(purposeOf(a))??rank.size)-(rank.get(purposeOf(b))??rank.size));
}
function collectionFacts(p){
 const rows=p.webPage?.storeSheet?.simpleSheet?.rows||[];
 const find=label=>rows.find(r=>r[1]===label)?.[2]||p.webPage?.overviewPoints?.find(r=>r[1]===label)?.[2];
 return [['Best for',find('Best for')],['What you get',find('What you get')]].filter(r=>typeof r[1]==='string'&&r[1].trim());
}
function listingSummary(p,claim){
 const candidates=[p.summary,p.webPage?.storeSheet?.simpleSheet?.profile?.find(r=>r[1]==='What it does')?.[2],p.overview?.find(r=>r.title==='What it does')?.items?.[0],p.webPage?.intro,p.description];
 const source=candidates.find(v=>typeof v==='string'&&v.trim()&&normalizeSearch(v)!==normalizeSearch(claim))||'';
 const words=source.trim().replace(/\s+/g,' ').split(' ');return words.length>20?words.slice(0,20).join(' ').replace(/[,:;]$/,'')+'…':source.trim();
}
function makeExpandedTile(p){
 const article=make('article','pm-portable-entry'),link=make(p.webPage?'a':'div','pm-entry-link');
 article.dataset.productId=p.id;article.dataset.favoriteProduct=p.id;
 if(p.webPage){setCatalogTileDestination(link,p);delete link.dataset.productId;}
 const cover=typeof p.cover==='string'?safeURL(p.cover):null;
 if(cover){const im=make('img','pm-entry-cover');im.alt='';im.width=120;im.height=180;im.loading='lazy';im.decoding='async';im.addEventListener('error',()=>im.replaceWith(inventoryIcon('package')),{once:true});im.src=cover;link.append(im);}else link.append(inventoryIcon('package'));
 const info=make('div','pm-entry-info'),claim=p.webPage?.claimLine||p.claim||'',summary=listingSummary(p,claim);
 info.append(make('h3','pm-entry-title',catalogProductName(p)));if(claim)info.append(make('p','pm-entry-claim',claim));if(summary)info.append(make('p','pm-entry-summary',summary));link.append(info);
 const actions=make('div','pm-entry-actions');actions.append(makeCatalogActions(p,true));article.append(link,actions);return article;
}
function makeHomeEntry(p){return homeView==='compact'?makeHomeTile(p):makeExpandedTile(p);}
function renderAudienceGroups(container){
 const groups=new Map(Object.keys(audienceLabels).map(key=>[key,[]]));groups.set('other',[]);
 for(const p of filtered){
  const keys=(p.audiences||[]).filter(key=>groups.has(key)&&key!=='other');
  for(const key of (keys.length?keys:['other']))groups.get(key).push(p);
 }
 container.replaceChildren(...[...groups].filter(([,records])=>records.length).map(([key,records])=>{
  const label=audienceShort[key]||audienceLabels[key]||'Other Portables',section=make('section','home-purpose-section audience-catalog-group'),header=make('div','home-purpose-header'),title=make('h3','home-purpose-title',label),grid=make('div','home-system-tiles purpose-product-tiles');
  section.dataset.audienceGroup=key;title.id='home-audience-'+key;section.setAttribute('aria-labelledby',title.id);
  const badge=make('span','category-count',records.length);badge.setAttribute('aria-hidden','true');
  title.textContent='';title.classList.add('audience-group-title');header.append(title);
  const name=make('span','audience-group-name',label);
  if(key!=='other'){
   const open=make('button','audience-group-open');open.type='button';open.dataset.viewAudience=key;
   open.setAttribute('aria-label',label+', '+records.length+(records.length===1?' Portable.':' Portables.')+' Show all');
   const down=make('span','audience-group-arrow');down.setAttribute('aria-hidden','true');
   open.append(name,badge,down);title.append(open);
   open.onclick=()=>{audience=key;filters();render();window.scrollTo(0,0);purposeTrigger().focus({preventScroll:true})};
  }else{
   badge.removeAttribute('aria-hidden');badge.setAttribute('aria-label',records.length+' Portables');title.append(name,badge);
  }
  if(homeView==='expanded')grid.classList.add('is-detailed');
  grid.replaceChildren(...records.map(makeHomeEntry));section.append(header,grid);return section;
 }));
}
function renderHomeSystems(home){
 const section=$('homeSystems'),items=$('homeSystemTiles');
 section.hidden=!home||!filtered.length;
 if(section.hidden)return;
 const audienceGrouped=catalogSort==='audience'&&audience==='all';
 const writingGrouped=!dangerousWriters&&collectionScope?.slug==='for-writers'&&!audienceGrouped;
 const grouped=!dangerousWriters&&(audienceGrouped||writingGrouped||pageCategory==='all'&&catalogSort==='category');
 items.classList.toggle('is-grouped',grouped);
 items.classList.toggle('is-detailed',!grouped&&homeView==='expanded');
 if(!grouped){items.replaceChildren(...filtered.map(makeHomeEntry));return;}
 if(audienceGrouped){renderAudienceGroups(items);return;}
 if(writingGrouped){
  const writingStages=taxonomy.writingStages||{};const stages=Object.entries(writingStages);
  const parts=[...stages.filter(([key])=>filtered.some(p=>p.writingStage===key)),...(filtered.some(p=>!Object.hasOwn(writingStages,p.writingStage))?[['other','Other writing tools']]:[])];
  items.replaceChildren(...parts.map(([key,label])=>{
   const section=make('section','home-purpose-section writing-stage'),heading=make('h3','home-purpose-title',label),grid=make('div','home-system-tiles purpose-product-tiles');
   heading.id='writing-stage-'+key;section.setAttribute('aria-labelledby',heading.id);
   if(homeView==='expanded')grid.classList.add('is-detailed');
   grid.replaceChildren(...filtered.filter(p=>key==='other'?!Object.hasOwn(writingStages,p.writingStage):p.writingStage===key).map(makeHomeEntry));
   section.append(heading,grid);return section;
  }));return;
 }
 const groups=new Map();
 for(const p of filtered){const key=purposeOf(p);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p);}
 items.replaceChildren(...[...groups].map(([key,records])=>{
  const meta=categoryData[key],section=make('section','home-purpose-section'),heading=make('h3','home-purpose-title'),grid=make('div','home-system-tiles purpose-product-tiles');
  heading.id='home-purpose-'+key;section.setAttribute('aria-labelledby',heading.id);
  if(homeView==='expanded')grid.classList.add('is-detailed');
  const count=records.filter(p=>p.status==='Released').length,titleLink=count?make('a','category-title-link',meta.label):make('span','',meta.label);
  if(count)titleLink.href=categoryPath(key);
  const badge=make('span','category-count',count);badge.setAttribute('aria-label',count+' Portables');
  heading.append(titleLink,badge);
  const headingBlock=make('div','home-purpose-heading');headingBlock.append(heading);
  const groupHeader=make('div','home-purpose-header');groupHeader.append(headingBlock);
  grid.replaceChildren(...records.map(makeHomeEntry));section.append(groupHeader,grid);return section;
 }));
}

function renderSavedSystems(visible,q=''){
 const section=$('savedSystems');section.hidden=!visible;if(!visible)return;
 const count=products.reduce((n,p)=>n+(p.status==='Released'&&favorites.has(p.id)?1:0),0),none=!filtered.length,empty=$('savedEmpty'),browse=$('savedBrowse');
 $('savedCount').textContent=count+' saved';
 empty.hidden=!none;
 $('savedEmptyText').textContent=count?(q?'No favorites match this search.':'No favorites match this filter.'):'No favorites yet. Tap the star on a Portable to save it here.';
 browse.hidden=Boolean(count);
 browse.onclick=()=>location.assign(libraryPath());
 const list=$('savedRows');list.hidden=none;
 list.classList.toggle('is-detailed',homeView==='expanded');list.replaceChildren(...filtered.map(makeHomeEntry));
}
function showCatalogResults(q){
 syncCatalogControls();
 const listing=!favoritesOnly,has=filtered.length>0,nav=$('homeMobile'),search=$('search');
 if(!collectionScope&&!favoritesOnly&&pageCategory==='all')nav.setAttribute('aria-current','page');else nav.removeAttribute('aria-current');
 document.body.classList.toggle('favorites-active',favoritesOnly);
 $('savedHeading').hidden=!favoritesOnly;
 const published=products.filter(p=>p.status==='Released').length,badge=$('archiveCount');badge.textContent=published+(published===1?' Portable':' Portables');badge.hidden=false;
 search.placeholder=favoritesOnly?'Search favorites':collectionScope?'Search this collection':pageCategory!=='all'?'Search this category':'Search Portables';
 search.setAttribute('aria-label',favoritesOnly?'Search favorites':collectionScope?'Search '+collectionScope.title:pageCategory!=='all'?'Search '+purposeLabels[pageCategory]:'Search AI systems');
 $('homeSystemsTitle').textContent=favoritesOnly?'Favorites':active!=='all'?purposeLabels[active]:q?'Search results':dangerousWriters?'Library':collectionLanding?'The toolkit':'All systems';
 renderHomeSystems(has&&listing);renderSavedSystems(favoritesOnly,q);
 $('grid').hidden=has||favoritesOnly;$('pages').hidden=true;
 const context=[
  active!==pageCategory?purposeLabels[active]:null,audience!=='all'?(audienceShort[audience]||audienceLabels[audience]):null,
  !favoritesOnly&&catalogSort!=='nameAsc'?catalogSortOptions[catalogSort]:null,
  homeViewLabels[homeView]
 ].filter(Boolean).join(' · ');
 $('catalogResults').hidden=!q&&!context;
 const total=products.filter(p=>(p.status==='Released'&&(pageCategory==='all'||purposeOf(p)===pageCategory))&&(!scopeIsFavorites()||favorites.has(p.id))).length;
 $('count').textContent=filtered.length.toLocaleString('en')+' of '+total.toLocaleString('en');
 const resultContext=$('resultsContext');resultContext.hidden=!context;resultContext.textContent=context;syncViewMode();
}
let quickSelected=-1,quickAnimation=null;
let catalogReturn=null,routePending=false;
const catalogPath=()=>location.pathname+location.search;
function currentSlug(){try{return decodeURIComponent(location.hash.slice(1))}catch{return ''}}
function rememberCatalogFocus(id){
 const focus=document.activeElement,grid=$('grid'),source=grid.hidden?$(favoritesOnly?'savedRows':'homeSystemTiles'):grid;
 const tile=[...source.querySelectorAll('[data-product-id]')].find(x=>x.dataset.productId===id);
 catalogReturn={y:window.scrollY,target:focus===$('aboutMobile')||focus?.matches?.('[data-product-id]')?focus:tile||grid}
}
function restoreCatalogFocus(){
 const saved=catalogReturn;catalogReturn=null;if(!saved)return;
 requestAnimationFrame(()=>{if($('detail').open||$('catalogQuick').open)return;const target=saved.target?.isConnected?saved.target:$('grid').hidden?$('search'):$('grid');target.focus({preventScroll:true});window.scrollTo(0,saved.y)})
}
function showCatalogState(){
 if($('detail').open)$('detail').close();if($('catalogQuick').open)$('catalogQuick').close();fullBrowse=false;syncViewMode();restoreCatalogFocus()
}
function closeCatalogLayer(layer){
 const state=history.state;
 if(state?.pmLayer===layer&&state.pmFrom){if(!routePending){routePending=true;history.back()}return}
 history.replaceState({pmLayer:'catalog'},'',catalogPath());showCatalogState()
}
function applyCatalogRoute(state){
 routePending=false; if(state?.pmLayer==='detail'||state?.pmLayer==='quick'){const old=products.find(p=>p.id===(state.id||currentSlug())&&p.webPage);if(old){rememberBrowseOrder();location.replace(productPagePath(old));return;}}
const layer=state?.pmLayer,slug=layer==='quick'?state.id:currentSlug();
 const index=filtered.findIndex(p=>p.id===slug);
 if(index>=0&&!$('detail').open&&!$('catalogQuick').open&&!catalogReturn)rememberCatalogFocus(slug);
 if((layer==='detail'||(!layer&&slug))&&index>=0){fullBrowse=state?.pmFrom==='view';show(index,false,true);return}
 if(layer==='quick'&&index>=0&&homeView!=='expanded'){if($('detail').open)$('detail').close();showQuickAt(index,false,true);return}
 showCatalogState()
}

async function sharePortable(p){
 const url=new URL(p.webPage?productPagePath(p):'/#'+encodeURIComponent(p.id),location.origin);
 if(navigator.share){try{await navigator.share({title:catalogProductName(p),url:url.href});return}catch(e){if(e.name==='AbortError')return;}}
 await copy(url.href);
}
function makeCatalogActions(p,details){
 const tools=make('div','tile-quick-actions'),released=p.status==='Released',download=released&&p.links?.download?safeURL(p.links.download):null;
 const fav=quickAction('favorite',favorites.has(p.id)?'Remove from favorites':'Add to favorites',p,null,el=>toggleFavorite(p,el));fav.setAttribute('aria-pressed',String(favorites.has(p.id)));
 const append=el=>tools.append(el);
 const copyButton=quickAction('copy','Copy AI system',p,null,()=>copy(p.prompt,'Copied! Paste into your AI chat to get started.'),!released||!p.prompt);
 copyButton.classList.add('quick-copy-action');append(copyButton,'Copy');
 append(quickAction('download','Download ZIP',p,download,()=>{},!download),'ZIP');append(fav,'Favorite');
 append(quickAction('share','Share',p,null,()=>sharePortable(p)));
 fav.classList.add('mirrored-favorite-action');
 if(details===true)tools.append(fullSheetAction(p));else if(details)append(quickAction('details','Open full sheet',p,null,details),'Full Sheet');return tools
}
function openCollectionSheet(p,trigger){
 const index=filtered.findIndex(x=>x.id===p.id);if(index<0)return;
 hideHomeGuide();trigger?.focus({preventScroll:true});show(index);
 if(catalogReturn&&trigger)catalogReturn.target=trigger;
}
function showQuickAt(index,fromSwipe=false,fromHistory=false){
 if(index<0||index>=filtered.length)return;
 const d=$('catalogQuick'),wasOpen=d.open,direction=wasOpen?Math.sign(index-quickSelected):0;quickSelected=index;$('quickToast').hidden=true;
 const p=filtered[index],cover=typeof p.cover==='string'&&p.cover.trim()?safeURL(p.cover):null,released=p.status==='Released';
 if(!fromHistory){if(!wasOpen){rememberCatalogFocus(p.id);history.pushState({pmLayer:'quick',pmFrom:'catalog',id:p.id},'',catalogPath())}else history.replaceState({pmLayer:'quick',pmFrom:'catalog',id:p.id},'',catalogPath())}
 const tools=makeCatalogActions(p,()=>show(index));
 showQuickProduct(p,cover,tools,released);
 const order=quickCatalogIndexes(index),position=order.indexOf(index);
 $('quickPosition').textContent=(position+1)+' / '+order.length;$('quickPrev').disabled=position<=0;$('quickNext').disabled=position>=order.length-1;
 const slide=$('quickSlide');if(quickAnimation)quickAnimation.cancel();if(direction&&typeof slide.animate==='function'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)quickAnimation=slide.animate([{transform:'translateX('+(direction*(fromSwipe?52:24))+'px)',opacity:.45},{transform:'translateX(0)',opacity:1}],{duration:fromSwipe?195:150,easing:'ease-out'});
}
function browseQuick(step,fromSwipe=false){
 const index=quickCatalogNeighbor(quickSelected,step);
 if(index<0||!$('catalogQuick').open)return;
 showQuickAt(index,fromSwipe);
 copyFromTap(filtered[index],true);
}
function bindQuickSwipe(){
 const sheet=$('catalogQuick'),slide=$('quickSlide'),controls='button,a,input,select,textarea,[role="button"]';let gesture=null;
 const clear=()=>{gesture=null;slide.style.transform='';slide.style.opacity=''};
 slide.addEventListener('touchstart',e=>{clear();if(e.touches.length!==1||e.target.closest(controls))return;const t=e.touches[0];gesture={x:t.clientX,y:t.clientY,id:t.identifier,locked:false}},{passive:true});
 slide.addEventListener('touchmove',e=>{if(!gesture)return;if(e.touches.length!==1){clear();return}const t=e.touches[0];if(t.identifier!==gesture.id){clear();return}
 const dx=t.clientX-gesture.x,dy=t.clientY-gesture.y;if(!gesture.locked){if(Math.abs(dy)>9&&Math.abs(dy)>=Math.abs(dx)){clear();return}if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.25)gesture.locked=true}
 if(gesture.locked&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){const step=dx<0?1:-1,inside=quickCatalogNeighbor(quickSelected,step)>=0;slide.style.transform='translateX('+Math.max(-76,Math.min(76,dx*(inside ? .65 : .22)))+'px)';slide.style.opacity=String(1-Math.min(.28,Math.abs(dx)/400))}
 },{passive:true});
 slide.addEventListener('touchend',e=>{if(!gesture)return;const t=[...e.changedTouches].find(x=>x.identifier===gesture.id),dx=t?t.clientX-gesture.x:0,dy=t?t.clientY-gesture.y:0;const go=gesture.locked&&Math.abs(dx)>=46&&Math.abs(dx)>Math.abs(dy)*1.25;clear();if(go)browseQuick(dx<0?1:-1,true)},{passive:true});
 slide.addEventListener('touchcancel',clear,{passive:true});sheet.addEventListener('close',clear);
 sheet.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();browseQuick(e.key==='ArrowLeft'?-1:1)}});
 $('quickPrev').onclick=()=>browseQuick(-1);$('quickNext').onclick=()=>browseQuick(1)
}
function showQuickProduct(p,cover,tools,released){
 const d=$('catalogQuick'),img=$('quickCover'),claim=$('quickClaim');$('quickTitle').textContent=catalogProductName(p);claim.textContent=p.webPage?.claimLine||p.claim||'';claim.hidden=!claim.textContent;
 img.hidden=!cover;if(cover)img.src=cover;else img.removeAttribute('src');
 const tagLabels=[{'Plugins':'Plugin','Skills':'Skill','Prompts':'Prompt','Portable Systems':'Portable','Agents':'Agent','Bundles':'Bundle'}[p.type]||p.type];
 if(purposeOf(p)!=='uncategorized')tagLabels.push(purposeLabels[purposeOf(p)]);if(!released)tagLabels.push('Preview');
 $('quickTags').replaceChildren(...tagLabels.filter(Boolean).map(tag=>make('span','catalog-quick-tag',tag)));
 $('quickToast').hidden=true;$('quickSummary').textContent=(collectionLanding?p.webPage?.intro:null)||p.summary||p.description;$('quickActions').replaceChildren(tools);$('quickHint').hidden=!(released&&p.prompt);
 if(!d.open){d.showModal();d.scrollTop=0}
}
function render(){const sectionSwitch=$('catalogSectionSwitch');if(sectionSwitch)sectionSwitch.hidden=favoritesOnly&&!dangerousWriters;if(favoritesOnly&&active!=='all'&&!products.some(p=>favorites.has(p.id)&&purposeOf(p)===active)){active='all';filters();}const q=$('search').value.trim(),matches=products.filter(p=>(p.status==='Released'||!!currentSlug()&&currentSlug()===p.id)&&matchesAudience(p)&&(!scopeIsFavorites()||favorites.has(p.id))&&(active==='all'||purposeOf(p)===active));const savedRank=favoritesOnly&&!q?new Map([...favorites].reverse().map((id,i)=>[id,i])):null;filtered=rankCatalog(savedRank?[...matches].sort((a,b)=>savedRank.get(a.id)-savedRank.get(b.id)):matches,q);if(catalogSort==='oldest'){filtered=[...filtered].sort((a,b)=>(a.catalogNumber??0)-(b.catalogNumber??0)||catalogNameCollator.compare(catalogProductName(a),catalogProductName(b)));}else{
 // Permanent catalog numbers are allocated in publication order, not edit order.
 if(catalogSort==='newest'){filtered=[...filtered].sort((a,b)=>(b.catalogNumber??0)-(a.catalogNumber??0)||catalogNameCollator.compare(catalogProductName(a),catalogProductName(b)));}
 else if(catalogSort==='nameAsc'||catalogSort==='nameDesc'){const dir=catalogSort==='nameAsc'?1:-1;filtered=[...filtered].sort((a,b)=>dir*catalogNameCollator.compare(catalogProductName(a),catalogProductName(b)));}
 else if(catalogSort==='category'&&pageCategory==='all')filtered=homePurposeOrder(filtered);
 }showCatalogResults(q);const grid=$('grid');if(filtered.length){grid.replaceChildren();return}const empty=scopeIsFavorites()&&!products.some(p=>favorites.has(p.id))?'No favorites yet. Tap the star on a product to save it.':q?'No systems match. Try a shorter search or reset your filters.':active!=='all'?'No results in this category. Try resetting the filters.':audience!=='all'?'No results for this audience. Try resetting the filters.':'No systems are available.';grid.replaceChildren(make('p','empty-search-state',empty))}
function fillList(id,arr){$(id).replaceChildren(...arr.map(x=>make('li','',x)))}
let toastTimer;function notify(msg){const toast=$('detail').open?$('productToast'):$('catalogQuick').open?$('quickToast'):null;if(toast){const t=toast;clearTimeout(toastTimer);t.textContent=msg;t.hidden=false;toastTimer=setTimeout(()=>t.hidden=true,3000);return}const e=make('div','swiss-toast',msg);$('toast').replaceChildren(e);setTimeout(()=>e.remove(),3000)}
async function copy(txt,message='Copied to clipboard'){try{await navigator.clipboard.writeText(txt);notify(message)}catch{const d=make('dialog');const t=make('textarea');t.value=txt;t.readOnly=true;t.style.cssText='width:min(80vw,700px);height:45vh;font-size:16px';const close=make('button','','Close');close.onclick=()=>d.close();d.append(make('p','','Select and copy the complete text manually.'),t,close);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();t.focus();t.select()}}
const icons={download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',copyPlus:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4m6-5v6m-3-3h6"/>',source:'<path d="M8 6 2 12l6 6m8-12 6 6-6 6M14 4l-4 16"/>',details:'<path d="M5 12h14m-6-6 6 6-6 6"/>',share:'<circle cx="18" cy="4" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="20" r="3"/><path d="m8.6 10.4 6.8-4.8M8.6 13.6l6.8 4.8"/>'};
function action(key,label,href,handler,disabled=false){const el=make(href?'a':'button','product-action'+(key==='download'?' primary':''));el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(key==='favorite'?starPath:icons[key])+'</svg>';el.setAttribute('aria-label',label);el.title=label;if(href){el.href=href;if(key==='source'){el.target='_blank';el.rel='noopener noreferrer'}if(key==='download')el.download=''}else{el.type='button';el.disabled=disabled;el.onclick=handler;if(disabled)el.title='Not available for this product'}return el}
const inventoryIcons={"info":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v6m0-10h.01\"/>","package":"<path d=\"M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4m-9 4v10M7.5 5l9 4\"/>","faq":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01\"/>","skill":"<path d=\"M4 4h5a3 3 0 1 1 6 0h5v5a3 3 0 1 0 0 6v5h-5a3 3 0 1 0-6 0H4v-5a3 3 0 1 0 0-6V4Z\"/>","prompt":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"m7 9 3 3-3 3m6 0h4\"/>","guide":"<path d=\"M4 4h7a3 3 0 0 1 3 3v14a3 3 0 0 0-3-3H4zm16 0h-3a3 3 0 0 0-3 3v14a3 3 0 0 1 3-3h3z\"/>","template":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 9h18M10 9v11\"/>","script":"<path d=\"m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16\"/>","demo":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"m10 8 6 4-6 4z\"/>","agent":"<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21v-2a8 8 0 0 1 16 0v2\"/>","asset":"<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><circle cx=\"8\" cy=\"8\" r=\"1.5\"/><path d=\"m3 17 6-6 4 4 3-3 5 5\"/>","document":"<path d=\"M5 3h9l5 5v13H5zM14 3v5h5M8 12h8m-8 4h8\"/>","plugin":"<path d=\"M8 3v6m8-6v6M5 9h14v3a7 7 0 0 1-7 7v3m-7-10a7 7 0 0 0 7 7\"/>","bundle":"<rect x=\"3\" y=\"3\" width=\"8\" height=\"8\" rx=\"1\"/><rect x=\"13\" y=\"3\" width=\"8\" height=\"8\" rx=\"1\"/><rect x=\"3\" y=\"13\" width=\"8\" height=\"8\" rx=\"1\"/><rect x=\"13\" y=\"13\" width=\"8\" height=\"8\" rx=\"1\"/>","right":"<path d=\"m10 6 6 6-6 6\"/>","run":"<path d=\"M5 4l14 8-14 8z\"/>","gridView":"<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/>","listView":"<path d=\"M9 6h11M9 12h11M9 18h11\"/><circle cx=\"4\" cy=\"6\" r=\"1\"/><circle cx=\"4\" cy=\"12\" r=\"1\"/><circle cx=\"4\" cy=\"18\" r=\"1\"/>"};
function inventoryIcon(key){const wrap=make('span','inventory-icon-wrap');const path=Object.prototype.hasOwnProperty.call(inventoryIcons,key)?inventoryIcons[key]:inventoryIcons.document;wrap.innerHTML='<svg class="inventory-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+path+'</svg>';return wrap;}
function showContents(p){for(const id of ['productOverview','productContents'])$(id).open=false;const overview=Array.isArray(p.overview)?p.overview:[],rows=Array.isArray(p.contents)?p.contents:[],usage=Array.isArray(p.usage)?p.usage:[];fillList('overviewFunctions',overview[1]?.items||[]);$('overviewFunctions').previousElementSibling.querySelector('span').textContent=p.status==='Released'?'Functions':'Planned functions';fillList('overviewUses',overview[2]?.items||[]);$('contentsRows').replaceChildren(...rows.map(r=>{const li=make('li','inventory-row'),label=make('div','inventory-label');label.append(make('strong','',r.name),make('span','inventory-detail',r.description));li.append(inventoryIcon(r.icon),label);return li;}));fillList('usageBody',usage);}
const guideMessages={home:'Tap a Portable to open its full page.',swipe:'Swipe left or right to browse.',copy:'Tap Copy, then paste into your AI chat.'};
const guideSeen=new Set();try{const saved=JSON.parse(localStorage.getItem('plugmychat-guide-v1')||'[]');if(Array.isArray(saved))saved.filter(x=>Object.hasOwn(guideMessages,x)).forEach(x=>guideSeen.add(x))}catch{}
let guideStep=null,guideTimer=null,guideDelay=null,homeGuideDelay=null,homeGuideTimer=null;
function saveGuide(){try{localStorage.setItem('plugmychat-guide-v1',JSON.stringify([...guideSeen]))}catch{}}
function rememberGuide(step){guideSeen.add(step);saveGuide()}
function hideHomeGuide(){clearTimeout(homeGuideDelay);clearTimeout(homeGuideTimer);homeGuideDelay=null;homeGuideTimer=null;$('homeGuide').hidden=true}
function finishHomeGuide(){rememberGuide('home');hideHomeGuide()}
function scheduleHomeGuide(){
 hideHomeGuide();if(guideSeen.has('home')||!products.length)return;
 homeGuideDelay=setTimeout(()=>{
  if(!isSearchHome($('search').value.trim())||$('detail').open||$('projectAbout').open||$('filterScreen').open||document.activeElement===$('search')||window.scrollY>30)return;
  $('homeGuideText').textContent=guideMessages.home;$('homeGuide').hidden=false;homeGuideTimer=setTimeout(finishHomeGuide,10000)
 },2200)
}
function hideProductGuide(){clearTimeout(guideDelay);clearTimeout(guideTimer);guideDelay=null;guideTimer=null;guideStep=null;$('productGuide').hidden=true}
function finishGuide(step){rememberGuide(step);if(guideStep===step)hideProductGuide()}
function showProductGuide(canCopy,direction){
 if(direction)finishGuide('swipe');
 const next=!guideSeen.has('swipe')&&filtered.length>1?'swipe':canCopy&&!guideSeen.has('copy')?'copy':null;
 if(!next){hideProductGuide();return}if(next===guideStep)return;
 hideProductGuide();guideStep=next;guideDelay=setTimeout(()=>{
  if(!$('detail').open||$('projectAbout').open||$('filterScreen').open){hideProductGuide();return}
  $('guideText').textContent=guideMessages[next];$('productGuide').hidden=false;guideTimer=setTimeout(()=>finishGuide(next),10000)
 },1350)
}
function allowsMotion(){return !window.matchMedia('(prefers-reduced-motion: reduce)').matches}
function runAction(p,released){const el=action('copy','Copy',null,()=>{finishGuide('copy');return copy(p.prompt)},!released||!p.prompt);el.setAttribute('aria-label','Copy AI system');if(!el.disabled)el.title='Copy the complete portable system, then paste into your AI';return el;}
function showCopyFallback(p,released){$('copyFallbackSlot').replaceChildren();}
let productTransition=null,productArtTransition=null;
function animateProductSwitch(sc,direction,fromSwipe,wasOpen){
 if(productTransition)productTransition.cancel();if(productArtTransition)productArtTransition.cancel();
 if(!allowsMotion()||typeof sc.animate!=='function'||writerLanding&&!wasOpen)return;
 if(direction){const shift=direction*(fromSwipe?82:34);
  productTransition=sc.animate([{transform:'translateX('+shift+'px) rotate('+(direction*1.7)+'deg)',opacity:.42},{transform:'translateX('+(-direction*3)+'px)',opacity:1,offset:.81},{transform:'translateX(0)',opacity:1}],{duration:fromSwipe?280:230,easing:'cubic-bezier(.19,.8,.26,1)'});
 }else if(!wasOpen){
  productTransition=sc.animate([{transform:'translateY(17px) scale(.986)',opacity:.2},{transform:'translateY(-2px) scale(1)',opacity:1,offset:.83},{transform:'translateY(0) scale(1)',opacity:1}],{duration:330,easing:'cubic-bezier(.16,.76,.28,1)'});
  const art=$('cover');if(typeof art.animate==='function')productArtTransition=art.animate([{clipPath:'inset(5% 5% 7% 5% round 8px)',transform:'scale(.94)',opacity:.55},{clipPath:'inset(0 0 0 0 round 5px)',transform:'scale(1)',opacity:1}],{duration:360,easing:'ease-out'})
 }
}

const introIcons={"search":"<circle cx=\"10.5\" cy=\"10.5\" r=\"6.5\"/><path d=\"m16 16 4 4\"/>","check":"<path d=\"m4 12 5 5L20 6\"/>","compare":"<path d=\"M3 19h18M5 15V9h3v6m3 0V5h3v10m3 0v-4h3v4\"/>","people":"<circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 4v2\"/>","steps":"<path d=\"M4 19h5v-5h5V9h6V4\"/>","file":"<path d=\"M6 3h8l4 4v14H6zM14 3v5h5M9 12h6m-6 4h6\"/>","tool":"<path d=\"m14 7 3 3 3-3a5 5 0 0 1-7 6l-7 7-3-3 7-7a5 5 0 0 1 6-7z\"/>","clock":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>","link":"<path d=\"m10 13 4-4m-7 8-1 1a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m3 4a3 3 0 0 0 4 0l4-4a3 3 0 0 0-4-4l-1 1\"/>","test":"<path d=\"M10 3h4m-3 0v6l-6 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-6-9V3M8 16h8\"/>","copy":"<rect x=\"8\" y=\"8\" width=\"12\" height=\"12\" rx=\"2\"/><path d=\"M16 8V4H4v12h4\"/>","list":"<path d=\"M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01\"/>","flag":"<path d=\"M5 21V4h13l-2 4 2 4H5\"/>","bundle":"<path d=\"M12 3 3 7v10l9 4 9-4V7zM3 7l9 4 9-4m-9 4v10\"/>","edit":"<path d=\"m5 16 11-11 3 3L8 19H5zM14 7l3 3\"/>","numbers":"<path d=\"M4 9h6m-3-3v6m7-3h6M4 16h6m4-2 5 5m0-5-5 5\"/>"};
function renderProductDescription(value,iconKeys=[],subtitle=''){
 const nodes=[];let list=null,i=0,leadText='';
 for(const raw of String(value||'').split(/\r?\n/)){
  const line=raw.trim();if(!line){list=null;continue}
  const item=line.match(/^[-•]\s+(.+)$/);
  if(item){
   if(!list){list=make('ul','description-points');list.setAttribute('role','list');nodes.push(list)}
   const key=iconKeys[i++],glyph=Object.hasOwn(introIcons,key)?introIcons[key]:null,li=make('li',glyph?'description-point-visual':'');
   if(glyph){const mark=make('span','description-point-icon');mark.setAttribute('aria-hidden','true');mark.innerHTML='<svg class="ui-icon" viewBox="0 0 24 24" focusable="false">'+glyph+'</svg>';li.append(mark)}
   li.append(make('span','',item[1]));list.append(li);continue
  }
  list=null;if(!leadText&&!nodes.length)leadText=line;else nodes.push(make('p','description-paragraph',line))
 }
 const lead=$('claim'),body=$('description');lead.textContent=leadText||subtitle;lead.hidden=!lead.textContent;body.replaceChildren(...nodes);body.hidden=!nodes.length;$('product-benefits-title').hidden=!body.querySelector('.description-points');
}
function renderEditorialSheet(p){
 const sheet=p.editorialSheet,editorial=$('editorialOverview'),standard=$('standardOverview');
 editorial.hidden=!sheet;standard.hidden=!!sheet;
 $('productTitle').textContent=p.webPage?.displayName||sheet?.headline||catalogProductName(p);
 const specialized=String(p.description||'').split(/\r?\n/).filter(line=>/^[-•]\s+/.test(line.trim()));
 renderProductDescription(sheet?[sheet.intro,'',...specialized].join('\n'):p.description,p.descriptionIcons,p.claim);
 if(!sheet){editorial.replaceChildren();return;}
 function section(title){
  const block=make('section','overview-section');
  block.append(make('h3','overview-heading',title));
  return block;
 }
 function list(items,cls=''){
  const el=make('ul',cls);el.setAttribute('role','list');el.append(...items.map(item=>make('li','',item)));return el;
 }
 const audience=section('Best For');audience.append(list(sheet.bestFor,'product-audience'));
 const timing=section('Use It When');timing.append(list(sheet.useWhen));
 const demo=section('See It in Action'),example=make('div','product-example');
 example.append(make('p','example-label','Illustrative example'),make('p','example-input',sheet.demoInput));
 const result=make('dl','example-output');
 result.append(...sheet.demoOutput.map(([label,value])=>{
  const row=make('div','example-output-row');row.append(make('dt','',label),make('dd','',value));return row;
 }));
 example.append(result);demo.append(example);
 const start=section('Try It in Your AI');
 start.append(make('p','starter-help','Tap Copy to load the system into your AI chat. Then send this message in the same chat.'),make('p','product-starter',sheet.starter));
 const button=make('button','starter-copy','Copy starter');button.type='button';button.addEventListener('click',()=>copy(sheet.starter));start.append(button);
 editorial.replaceChildren(audience,timing,demo,start);
}
function renderCollectionFullDetails(p){
 const overview=$('standardOverview');
 let facts=$('collectionOverviewFacts');if(!facts){facts=make('dl','collection-overview-facts');facts.id='collectionOverviewFacts';overview.prepend(facts);}
 facts.replaceChildren(...collectionFacts(p).map(([label,value])=>{const row=make('div');row.append(make('dt','',label),make('dd','',value));return row;}));
 facts.hidden=!facts.childElementCount;
 let extra=$('collectionSheetDetails');if(!extra){extra=make('div','collection-sheet-details');extra.id='collectionSheetDetails';$('productContents').parentElement.append(extra);}
 const collapsible=(title,node)=>{const d=make('details','product-contents'),s=make('summary','collection-sheet-summary',title);d.append(s,node);return d;};
 const specs=[['Version',p.version],['Format',p.format],['Language',p.language],...(p.webPage?.storeSheet?.simpleSheet?.tech||[])],used=new Set();
 const table=make('dl','collection-sheet-specs');
 for(const [label,value] of specs){const k=String(label||'').trim().toLowerCase();if(!k||used.has(k)||typeof value!=='string'||!value.trim())continue;used.add(k);const row=make('div');row.append(make('dt','',label),make('dd','',value));table.append(row);}
 const legal=make('div','collection-sheet-legal');if(p.rights)legal.append(make('p','',p.rights));
 if(p.webPage?.copyright?.holder)legal.append(make('p','','© '+(p.webPage.copyright.year?p.webPage.copyright.year+' ':'')+p.webPage.copyright.holder));
 const parts=[];if(table.childElementCount)parts.push(collapsible('Technical specifications',table));if(legal.childElementCount)parts.push(collapsible('License & credits',legal));
 if(p.webPage){const canonical=make('a','collection-sheet-canonical','Open standalone page');canonical.href=productPagePath(p);canonical.addEventListener('click',()=>rememberBrowseOrder());parts.push(canonical);}
 extra.replaceChildren(...parts);
}
let writerFrame=null,writerFrameId=null;
function hideWriterFrame(){
 writerFrameId=null;if(writerFrame)writerFrame.remove();writerFrame=null;
 $('detail').classList.remove('writer-sheet-loaded');
}
function openWriterOriginal(p,previous,next){
 const dialog=$('detail');let live=$('writerDrawerTitle');
 if(!live){live=make('span','home-sr-only');live.id='writerDrawerTitle';live.setAttribute('aria-live','polite');dialog.querySelector('.product-top').append(live);}
 live.textContent=catalogProductName(p);dialog.setAttribute('aria-labelledby',live.id);
 if(writerLanding||dangerousWriters){
  let standalone=$('writerStandaloneSheet');
  if(!standalone){standalone=make('a','writer-sheet-standalone','Open full page');standalone.id='writerStandaloneSheet';dialog.querySelector('.product-top').append(standalone);}
  standalone.hidden=!p.webPage;standalone.href=p.webPage?productPagePath(p):'#';
  const fallback=dialog.querySelector('.product-scroll');
  if(fallback)fallback.setAttribute('aria-label','Product details');
 }
 if(!p.webPage||navigator.onLine===false){hideWriterFrame();return;}
 if(!writerFrame){
  writerFrame=make('iframe','writer-product-frame');
  writerFrame.setAttribute('allow','clipboard-write; web-share');writerFrame.hidden=true;
  const frame=writerFrame,scroll=dialog.querySelector('.product-scroll');
  if(!writerLanding)scroll.after(frame);
  frame.addEventListener('load',()=>{
   try{const content=frame.contentDocument;
    if(frame!==writerFrame||!dialog.open||!writerFrameId||!content)return;
    const canonical=content.body?.dataset.portable===writerFrameId&&content.querySelector('#sheet-main .masthead');
    const writing=dangerousWriters&&content.body?.dataset.id===writerFrameId&&content.querySelector('#bps-payload');
    if(!canonical&&!writing)return;
    if(writing){content.documentElement.dataset.dwEmbedded='true';const css=content.createElement('style');css.textContent='.bps-mast,.bps-breadcrumb,.bps-nav,.writer-signature,.bps-related,.collection-skip{display:none!important}';content.head.append(css);for(const a of content.querySelectorAll('a[href^="/portable/"]')){a.target='_blank';a.rel='noopener';}}
    frame.hidden=false;dialog.classList.add('writer-sheet-loaded');
   }catch{}
  });
 }
 writerFrameId=p.id;writerFrame.title='Full product sheet: '+catalogProductName(p);
 writerFrame.hidden=true;dialog.classList.remove('writer-sheet-loaded');
 const url=new URL(productPagePath(p),location.origin);url.searchParams.set('embed','collection');if(dangerousWriters)url.searchParams.set('hub','writers');
 if(previous)url.searchParams.set('previous','1');
 if(next)url.searchParams.set('next','1');
 // Replace the nested history entry so Back still closes the outer drawer.
 if(writerLanding&&!writerFrame.isConnected){
  writerFrame.src=url.href;
  dialog.querySelector('.product-scroll').after(writerFrame);
 }else try{writerFrame.contentWindow.location.replace(url.href);}catch{writerFrame.src=url.href;}
}
window.addEventListener('message',e=>{
 if(!collectionLanding||!$('detail').open||e.origin!==location.origin||!writerFrame||e.source!==writerFrame.contentWindow||e.data?.product!==writerFrameId)return;
 if(e.data.type==='pm-writer-close')closeCatalogLayer('detail');
 else if(e.data.type==='pm-writer-move'&&(e.data.step===-1||e.data.step===1))moveSheet(e.data.step);
});
window.addEventListener('storage',e=>{
 if(!collectionLanding||e.key!=='plugmychat-favorites')return;
 try{const list=JSON.parse(e.newValue||'[]');if(!Array.isArray(list))return;favorites=new Set(list);
 for(const tile of $('homeSystemTiles').querySelectorAll('[data-favorite-product]')){
  const b=tile.querySelector('.mirrored-favorite-action'),p=products.find(x=>x.id===tile.dataset.favoriteProduct);
  if(!b||!p)continue;const on=favorites.has(p.id);b.setAttribute('aria-pressed',String(on));b.title=on?'Remove from favorites':'Add to favorites';b.setAttribute('aria-label',b.title+' — '+catalogProductName(p));
 }
 }catch{}
});
function sheetNeighbor(index,step){return collectionLanding?quickCatalogNeighbor(index,step):index+step;}
function moveSheet(step,fromSwipe=false){const i=sheetNeighbor(selected,step);if(i>=0&&i<filtered.length)show(i,fromSwipe);}
function show(i,fromSwipe=false,fromHistory=false){if(i<0||i>=filtered.length)return;const detail=$('detail'),quick=$('catalogQuick'),wasOpen=detail.open,order=collectionLanding?quickCatalogIndexes(i):filtered.map((_,j)=>j),position=order.indexOf(i),direction=wasOpen?Math.sign(position-order.indexOf(selected)):0,p=filtered[i],released=p.status==='Released';if(!collectionLanding&&p.webPage&&!fullBrowse&&!fromHistory&&navigator.onLine!==false){rememberBrowseOrder();armSheetEntry(p,direction);location.assign(productPagePath(p));return}selected=i;lastFullId=p.id;
 const from=wasOpen||fromHistory?(history.state?.pmFrom||'catalog'):(fullBrowse?'view':quick.open?'quick':'catalog');
 if(!fromHistory){const state={pmLayer:'detail',pmFrom:from,id:p.id},hash=catalogPath()+'#'+encodeURIComponent(p.id);if(wasOpen)history.replaceState(state,'',hash);else{if(!quick.open&&!fullBrowse)rememberCatalogFocus(p.id);history.pushState(state,'',hash)}}
 if(quick.open)quick.close();const back=$('close'),backName=collectionLanding?'Close and return to collection':from==='quick'?'Close and return to quick view':'Close and return to catalog';back.setAttribute('aria-label',backName);back.title=backName;$('cover').src=safeURL(p.cover)||'';$('cover').alt=catalogProductName(p)+' cover';renderEditorialSheet(p);showContents(p);if(collectionLanding)renderCollectionFullDetails(p);showCopyFallback(p,released);$('price').textContent=released?'FREE':'PREVIEW';$('price').classList.toggle('is-preview',!released);const typeLabels={'Plugins':['plugin','Plugin'],'Skills':['skill','Skill'],'Prompts':['prompt','Prompt'],'Portable Systems':['package','Portable AI System'],'Agents':['agent','AI Agent'],'Bundles':['bundle','Bundle']};const [typeIcon,typeLabel]=typeLabels[p.type]||['document',p.type];$('productType').replaceChildren(inventoryIcon(typeIcon),make('span','',typeLabel));$('rights').textContent=p.rights||'';$('position').textContent=(position+1)+' / '+order.length;$('prev').disabled=position<=0;$('next').disabled=position>=order.length-1;const a=$('actions');const download=released&&p.links?.download?safeURL(p.links.download):null;const zip=action('download','ZIP',download,null,!download);zip.setAttribute('aria-label','Download ZIP');const fav=action('favorite','Favorite',null,()=>toggleFavorite(p,fav));const isFavorite=favorites.has(p.id);fav.setAttribute('aria-pressed',String(isFavorite));fav.title=isFavorite?'Remove from favorites':'Add to favorites';fav.setAttribute('aria-label',fav.title+' — '+catalogProductName(p));a.replaceChildren(runAction(p,released),zip,fav,action('share','Share',null,()=>sharePortable(p)));if(!collectionLanding)showProductGuide(released&&!!p.prompt,direction);if(!detail.open)detail.showModal();if(collectionLanding)openWriterOriginal(p,position>0,position<order.length-1);syncViewMode();const sc=detail.querySelector('.product-scroll');sc.scrollTop=0;animateProductSwitch(sc,direction,fromSwipe,wasOpen);}
function syncFavoritesFilter(){for(const id of ['favoritesMobile','favoritesExpanded','aboutFavorites'])$(id).setAttribute('aria-pressed',String(favoritesOnly))}
function openSavedList(){if(collectionScope){location.assign(libraryPath()+'?view=favorites');return;}if(collectionScope||pageCategory!=='all'||initialOptions.get('view')!=='favorites'||$('detail').open||$('catalogQuick').open){location.assign('/?view=favorites');return}hideHomeGuide();if($('projectAbout').open)closeProjectAbout();audience='all';$('search').value='';hideSearchSuggestions();active='all';archiveMode=false;favoritesOnly=true;syncFavoritesFilter();filters();render();window.scrollTo(0,0)}
function refreshExpanded(previous){if(!$('detail').open)return;const at=filtered.findIndex(p=>p.id===previous);if(filtered.length)show(at>=0?at:0);else returnToMini()}
function returnToMini(){
 if(!$('detail').open)return;
 const state=history.state;if(state?.pmLayer==='detail'&&state.pmFrom==='quick'){if(!routePending){routePending=true;history.go(-2)}return}
 closeCatalogLayer('detail')
}
function goHomeFromExpanded(){if(dangerousWriters){location.assign(dwRoot);return;}if(fullBrowse&&!favoritesOnly&&pageCategory==='all'){returnToMini();return}location.assign('/')}
$('homeExpanded').onclick=goHomeFromExpanded;$('favoritesExpanded').onclick=openSavedList;
$('favoritesMobile').onclick=openSavedList;
$('skip-catalog').onclick=e=>{e.preventDefault();const main=$('catalog-main');main.focus({preventScroll:true});main.scrollIntoView({block:'start'});};
for(const id of ['viewMobile','viewExpanded'])$(id).onclick=e=>cycleView(e.currentTarget);
$('search').oninput=()=>{hideHomeGuide();render();showSearchSuggestions()};$('search').onfocus=showSearchSuggestions;$('search').onkeydown=onCatalogSearchKey;$('search').onblur=()=>setTimeout(()=>{if(document.activeElement!==$('search'))hideSearchSuggestions()},130);$('purposeMobile').onclick=e=>favoritesOnly?openFilterScreen(e.currentTarget):cycleCatalogGrouping();$('filterScreenClose').onclick=()=>$('filterScreen').close();$('filterScreen').addEventListener('close',finishFilterScreen);function resetCatalog(returnFocus=true){const search=$('search'),hadQuery=!!search.value.trim();search.value='';hideSearchSuggestions();active=pageCategory;audience='all';catalogSort='nameAsc';saveSort();clearDisplayQuery();filters();render();if(returnFocus)(hadQuery?search:purposeTrigger()).focus({preventScroll:true})}$('resetCatalog').onclick=()=>resetCatalog();function showSearchHome(){if(collectionScope){location.assign(libraryPath());return;}if(collectionScope||pageCategory!=='all'||favoritesOnly){location.assign('/');return}hideSearchSuggestions();window.scrollTo(0,0)}$('homeMobile').onclick=showSearchHome;function openProjectAbout(){if(dangerousWriters){location.assign(dwRoot+'about/');return;}const d=$('projectAbout');if(!d.open){hideHomeGuide();d.showModal();d.querySelector('.project-about-scroll').scrollTop=0;$('aboutTitle').focus({preventScroll:true})}}
function closeProjectAbout(){if($('projectAbout').open)$('projectAbout').close()}
$('aboutMobile').onclick=openProjectAbout;$('aboutExpanded').onclick=openProjectAbout;$('aboutCurrent').onclick=()=>$('projectAbout').querySelector('.project-about-scroll').scrollTo({top:0});$('aboutClose').onclick=closeProjectAbout;$('homeGuideClose').onclick=()=>{finishHomeGuide();if(document.activeElement===$('homeGuideClose'))$('homeMobile').focus({preventScroll:true})};
$('aboutHome').onclick=()=>{closeProjectAbout();if($('detail').open)goHomeFromExpanded();else showSearchHome()};
$('aboutFavorites').onclick=openSavedList;
$('prev').onclick=()=>moveSheet(-1);$('next').onclick=()=>moveSheet(1);$('close').onclick=()=>closeCatalogLayer('detail');$('guideClose').onclick=()=>{if(guideStep)finishGuide(guideStep);if(document.activeElement===$('guideClose'))$('close').focus({preventScroll:true})};$('detail').addEventListener('close',()=>{hideProductGuide();if(collectionLanding)hideWriterFrame();});$('detail').addEventListener('cancel',e=>{e.preventDefault();closeCatalogLayer('detail')});$('detail').addEventListener('click',e=>{if(e.target===$('detail'))closeCatalogLayer('detail')});$('detail').addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;if(e.key==='ArrowLeft')moveSheet(-1);if(e.key==='ArrowRight')moveSheet(1)});bindQuickSwipe();$('quickClose').onclick=()=>closeCatalogLayer('quick');$('catalogQuick').addEventListener('cancel',e=>{e.preventDefault();closeCatalogLayer('quick')});$('catalogQuick').addEventListener('click',e=>{if(e.target===$('catalogQuick'))closeCatalogLayer('quick')});window.addEventListener('popstate',e=>applyCatalogRoute(e.state));$('quickCover').addEventListener('error',()=>{$('quickCover').hidden=true});
window.addEventListener('pageshow',e=>{if(!e.persisted)return;try{const saved=JSON.parse(localStorage.getItem('plugmychat-favorites')||'[]');if(Array.isArray(saved)){favorites=new Set(saved.filter(x=>typeof x==='string'));render()}}catch{}});
const installButton=$('install'),installHelp=$('installHelp');
let installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function syncInstall(){
 installButton.disabled=installed;
 installButton.querySelector('span').textContent=installed?'App installed':'Install app';
}
function showInstallHelp(){
 const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 installHelp.textContent=apple?'In Safari, tap Share, then Add to Home Screen. Turn on Open as Web App if offered.':'Open the browser menu and look for Install app or Add to Home Screen. Availability depends on your browser.';
 installHelp.hidden=false;
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;installHelp.hidden=true;syncInstall();});
window.addEventListener('appinstalled',()=>{installed=true;deferredInstall=null;installHelp.hidden=false;installHelp.textContent='Plug My Chat is installed.';syncInstall();});
installButton.onclick=async()=>{
 if(!deferredInstall){showInstallHelp();return;}
 const prompt=deferredInstall;deferredInstall=null;installHelp.hidden=true;
 try{await prompt.prompt();const choice=await prompt.userChoice;if(choice.outcome==='accepted'&&!installed){installHelp.textContent='Install requested.';installHelp.hidden=false;}}
 catch{showInstallHelp();}
};
syncInstall();
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register(dangerousWriters?dwRoot+'sw.js':'/sw.js').catch(e=>console.warn('PWA registration failed',e));

// Touch navigation: drag horizontally, commit to the adjacent product, no wrapping.
function swipeDirection(dx,dy,elapsed){
  if(elapsed>1000||Math.abs(dx)<64||Math.abs(dx)<1.6*Math.abs(dy))return 0;
  return dx<0?1:-1;
}
function installProductSwipe(){
  const detail=$('detail'),scroll=detail.querySelector('.product-scroll');
  let gesture=null,suppressClickUntil=0,leaving=null;
  const interactive='a,button,input,textarea,select,summary,[contenteditable="true"],[role="button"]';
  const canAnimate=()=>typeof scroll.animate==='function'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clear=()=>{scroll.style.transform='';scroll.style.opacity='';};
  const reset=(smooth=false)=>{const from=scroll.style.transform,opacity=scroll.style.opacity;clear();if(smooth&&from&&canAnimate())scroll.animate([{transform:from,opacity},{transform:'translateX(0)',opacity:1}],{duration:145,easing:'ease-out'});};
  detail.addEventListener('close',()=>{gesture=null;if(leaving)leaving.cancel();leaving=null;clear();});
  scroll.addEventListener('touchstart',e=>{
    gesture=null;
    if(leaving||e.touches.length!==1)return;
    if(e.target.closest(interactive))return;
    if(window.getSelection()?.toString())return;
    const t=e.touches[0];if(t.clientX<24||t.clientX>window.innerWidth-24)return;
    gesture={id:t.identifier,x:t.clientX,y:t.clientY,time:performance.now(),index:selected,locked:false};
  },{passive:true});
  scroll.addEventListener('touchmove',e=>{
    const g=gesture;if(!g)return;
    if(e.touches.length!==1||e.touches[0].identifier!==g.id||g.index!==selected){gesture=null;reset();return;}
    const t=e.touches[0], dx=t.clientX-g.x, dy=t.clientY-g.y;
    if(!g.locked&&Math.abs(dy)>18&&Math.abs(dy)>Math.abs(dx)){gesture=null;reset();return;}
    if(!g.locked&&Math.abs(dx)>12&&Math.abs(dx)>1.35*Math.abs(dy)){g.locked=true;if(productTransition)productTransition.cancel();}
    if(!g.locked||!canAnimate())return;
    const neighbor=sheetNeighbor(selected,dx<0?1:-1), valid=neighbor>=0&&neighbor<filtered.length;
    const x=Math.sign(dx)*Math.min(Math.abs(dx)*(valid ? .64 : .18),valid?112:30);
    scroll.style.transform='translate3d('+x+'px,0,0) rotate('+(x/28)+'deg)';
    scroll.style.opacity=String(1-Math.min(Math.abs(x)/700,.16));
  },{passive:true});
  scroll.addEventListener('touchcancel',()=>{gesture=null;reset();},{passive:true});
  scroll.addEventListener('touchend',e=>{
    const g=gesture;gesture=null;
    if(!g||e.touches.length||!detail.open||g.index!==selected||window.getSelection()?.toString()){reset();return;}
    const t=Array.from(e.changedTouches).find(t=>t.identifier===g.id);if(!t){reset();return;}
    const dx=t.clientX-g.x,dy=t.clientY-g.y,delta=swipeDirection(dx,dy,performance.now()-g.time);
    if(g.locked||delta)suppressClickUntil=performance.now()+350;
    const next=sheetNeighbor(selected,delta);
    if(!delta||next<0||next>=filtered.length){reset(true);return;}
    const finish=()=>{leaving=null;clear();if(detail.open&&selected===g.index)show(next,true);};
    if(!canAnimate()){finish();return;}
    const x=-delta*Math.min(window.innerWidth*.4,175);
    leaving=scroll.animate([{transform:scroll.style.transform||'translateX(0)',opacity:scroll.style.opacity||1},{transform:'translateX('+x+'px) rotate('+(-delta*5)+'deg)',opacity:0}],{duration:135,easing:'ease-in',fill:'forwards'});
    leaving.onfinish=()=>{const finished=leaving;leaving=null;finished?.cancel();finish();};
  },{passive:true});
  scroll.addEventListener('click',e=>{if(performance.now()<suppressClickUntil){e.preventDefault();e.stopImmediatePropagation();}},true);
}
installProductSwipe();

async function start(){try{installCatalogControls();const r=await fetch('/catalog.json',{cache:'no-store'});if(!r.ok)throw Error('Catalog unavailable');products=await r.json();if(collectionIds)products=products.filter(p=>collectionIds.has(p.id)&&p.status==='Released');const slug=currentSlug(),view=initialOptions.get('view'),landing=products.find(p=>p.id===slug&&p.webPage);if(view==='favorites'&&pageCategory==='all'){favoritesOnly=true;archiveMode=false;syncFavoritesFilter();}resumeCatalog();filters();render();if(landing){rememberBrowseOrder();location.replace(productPagePath(landing));return;}if(slug&&view==='browse')resumeBrowseOrder(slug);$('grid').setAttribute('aria-busy','false');const i=filtered.findIndex(p=>p.id===slug),state=history.state;if(state?.pmLayer==='quick'||state?.pmLayer==='detail'){const old=products.find(p=>p.id===state.id&&p.webPage);if(old){rememberBrowseOrder();location.replace(productPagePath(old));return;}history.replaceState({pmLayer:'catalog'},'',catalogPath());}else{history.replaceState({pmLayer:'catalog'},'',view==='filters'? '/?view=catalog':initialOptions.has('resume')?location.pathname+(favoritesOnly?'?view=favorites':''):catalogPath()+(writerLanding&&['collection-toolkit','writer-how-to','writer-faq','writer-editions'].includes(slug)?location.hash:''));if(i>=0&&filtered[i].webPage)openStaticProduct(filtered[i]);else if(slug==='about')openProjectAbout();else if(!collectionLanding&&view==='filters')openFilterScreen($('purposeMobile'))}}catch(e){const grid=$('grid');grid.setAttribute('aria-busy','false');const msg=make('p','','Could not load the catalog. Check your connection and try again.'),retry=make('button','catalog-retry','Retry');retry.type='button';retry.onclick=()=>{grid.setAttribute('aria-busy','true');grid.replaceChildren(make('p','empty-search-state','Loading systems…'));start()};const block=make('div','catalog-load-error');block.setAttribute('role','alert');block.append(msg,retry);grid.replaceChildren(block);console.error(e)}}start();