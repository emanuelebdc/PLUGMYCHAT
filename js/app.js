'use strict';
const $=id=>document.getElementById(id);
const taxonomy=JSON.parse($('catalogTaxonomy').textContent),categoryData=taxonomy.categories,audienceLabels=taxonomy.audiences;
const audienceShort={educators:'For Teachers',creators:'For Creators',business:'For Teams',researchers:'For Researchers',builders:'For Designers'};
const purposeLabels=Object.fromEntries(Object.entries(categoryData).map(([key,c])=>[key,c.label]));
const pageCategory=document.body.dataset.category||'all';
const categoryPath=key=>Object.hasOwn(categoryData,key)?'/category/'+categoryData[key].slug+'/':'/';
let audience='all';
const matchesAudience=p=>audience==='all'||p.audiences?.includes(audience);
function purposeOf(p){const key=p.purpose==='writing'?'learning':p.purpose;return Object.hasOwn(purposeLabels,key)?key:'uncategorized'}
let products=[],active=pageCategory,filtered=[],selected=-1,deferredInstall=null,lastFullId=null;
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
function safeURL(value){try{const u=new URL(value,document.baseURI);return ['http:','https:'].includes(u.protocol)?u.href:null}catch{return null}}
function setPurpose(key){if(pageCategory!=='all'&&key!==pageCategory){location.assign(categoryPath(key));return}const previous=$('detail').open?lastFullId:null;active=key;filters();render();if(previous)refreshExpanded(previous)}
function purposeTrigger(){return $($('detail').open?'purposeExpanded':'purposeMobile')}
let filterReturnFocus=null;
const catalogSortKey='plugmychat-catalog-sort',catalogSortOptions={category:'Category',audience:'By audience',nameAsc:'Name A–Z',nameDesc:'Name Z–A',newest:'Newest'},catalogNameCollator=new Intl.Collator('en',{numeric:true,sensitivity:'base'});
let catalogSort='category';try{const saved=localStorage.getItem(catalogSortKey);if(Object.hasOwn(catalogSortOptions,saved))catalogSort=saved}catch{}
function scopeIsFavorites(){return favoritesOnly||catalogFavoritesOnly}
function syncCatalogSort(){
 const audienceButton=$('catalogAudienceFilter'),label=audienceShort[audience]||audienceLabels[audience];
 audienceButton.dataset.active=String(Boolean(label));$('catalogAudienceLabel').textContent=label||'Audience';
 audienceButton.setAttribute('aria-label',label?'Audience filter: '+label:'Filter by audience');
 $('catalogFavoritesFilter').setAttribute('aria-pressed',String(catalogFavoritesOnly));
 $('catalogSortSection').hidden=favoritesOnly||!products.length;
 const sortTrigger=$('catalogSortTrigger'),sortLabel=catalogSortOptions[catalogSort];
 $('catalogSortLabel').textContent=catalogSort==='category'?'Sort':sortLabel.replace(/^Name /,'');
 sortTrigger.setAttribute('aria-label','Sort catalog: '+sortLabel);
 sortTrigger.dataset.active=String(catalogSort!=='category');
 for(const b of $('catalogSortChoices').querySelectorAll('[data-sort]'))b.setAttribute('aria-pressed',String(catalogSort===b.dataset.sort));
}
const sortDialog=$('catalogSortDialog'),sortTrigger=$('catalogSortTrigger');
sortTrigger.addEventListener('click',()=>{
 if(sortDialog.open)return;
 hideHomeGuide();hideSearchSuggestions();sortDialog.showModal();sortTrigger.setAttribute('aria-expanded','true');
 $('catalogSortChoices').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
});
sortDialog.addEventListener('click',e=>{if(e.target===sortDialog)sortDialog.close()});
sortDialog.addEventListener('close',()=>{sortTrigger.setAttribute('aria-expanded','false');sortTrigger.focus({preventScroll:true})});
$('catalogSortChoices').addEventListener('click',e=>{
 const key=e.target.closest('button[data-sort]')?.dataset.sort;
 if(!Object.hasOwn(catalogSortOptions,key))return;
 if(catalogSort!==key){catalogSort=key;try{localStorage.setItem(catalogSortKey,key)}catch{}render()}
 sortDialog.close();
});
$('catalogFavoritesFilter').addEventListener('click',()=>{
 hideHomeGuide();hideSearchSuggestions();catalogFavoritesOnly=!catalogFavoritesOnly;render();
});
function setPurposeExpanded(on,audienceOnly=false){for(const id of ['purposeMobile','purposeExpanded','savedFilter'])$(id).setAttribute('aria-expanded',String(on&&!audienceOnly));$('catalogAudienceFilter').setAttribute('aria-expanded',String(on&&audienceOnly))}
$('catalogAudienceFilter').addEventListener('click',e=>openFilterScreen(e.currentTarget,true));
function openFilterScreen(trigger,audienceOnly=false){
 const d=$('filterScreen');if(d.open||!products.length)return;
 hideHomeGuide();const saved=scopeIsFavorites(),source=products.filter(p=>!saved||favorites.has(p.id)),q=$('search').value.trim(),base=rankCatalog(source.filter(matchesAudience),q),counts=new Map();
 $('filterScreenTitle').textContent=audienceOnly?'Who it’s for':saved?'Filter favorites':'Filter by purpose';
 $('filterScreenHint').textContent=audienceOnly?'Choose who will use the Portable.':saved?'Filter your saved systems by category or audience.':'Choose a category, an audience, or both.';
 $('filterScreenOptions').hidden=audienceOnly;$('audienceFilterTitle').hidden=audienceOnly;
 $('audienceFilterSection').classList.toggle('is-standalone',audienceOnly);
 for(const p of base){const key=purposeOf(p);counts.set(key,(counts.get(key)||0)+1)}
 const available=new Set(source.filter(p=>pageCategory==='all'||p.status==='Released').map(p=>purposeOf(p))),keys=['all',...Object.keys(purposeLabels).filter(key=>available.has(key))];
 const icons={all:'gridView',research:'document',writing:'prompt',learning:'guide',business:'bundle',design:'agent',workflow:'script',uncategorized:'info'};
 $('filterScreenOptions').replaceChildren(...keys.map(key=>{
  const label=key==='all'?(saved?'All favorites':'All systems'):purposeLabels[key],count=key==='all'?base.length:counts.get(key)||0,b=make('button','filter-screen-option'),check=make('span','filter-screen-check',key===active?'✓':'');
  b.type='button';b.setAttribute('aria-pressed',String(key===active));b.setAttribute('aria-label',label+', '+count+' systems');check.setAttribute('aria-hidden','true');
  b.append(inventoryIcon(icons[key]),make('strong','',label),make('span','filter-screen-count',String(count)),check);
  b.onclick=()=>{d.close();setPurpose(key)};return b
 }));
 const byAudience=rankCatalog(source.filter(p=>active==='all'||purposeOf(p)===active),q);
 $('audienceFilterOptions').replaceChildren(...['all',...Object.keys(audienceLabels)].map(key=>{
  const label=key==='all'?'Everyone':(audienceOnly?audienceShort[key]:null)||audienceLabels[key],count=key==='all'?byAudience.length:byAudience.filter(p=>p.audiences?.includes(key)).length;
  const b=make('button','filter-screen-option');b.type='button';b.dataset.audience=key;
  b.setAttribute('aria-pressed',String(audience===key));b.setAttribute('aria-label',label+', '+count+' systems');
  const check=make('span','filter-screen-check',key===audience?'✓':'');check.setAttribute('aria-hidden','true');
  b.append(inventoryIcon('agent'),make('strong','',label),make('span','filter-screen-count',String(count)),check);
  b.onclick=()=>{audience=key;d.close();filters();render()};return b;
 }));
 filterReturnFocus=trigger;setPurposeExpanded(true,audienceOnly);d.showModal();d.scrollTop=0;($(audienceOnly?'audienceFilterOptions':'filterScreenOptions').querySelector('[aria-pressed="true"]')||$('filterScreenClose')).focus({preventScroll:true})
}
function finishFilterScreen(){setPurposeExpanded(false);const previous=filterReturnFocus;filterReturnFocus=null;if(previous?.isConnected&&previous.getClientRects().length)previous.focus({preventScroll:true});else purposeTrigger().focus({preventScroll:true})}
function filters(){const available=new Set(products.map(p=>purposeOf(p)));if(active!=='all'&&!available.has(active))active='all';for(const id of ['purposeMobile','purposeExpanded']){const b=$(id);b.disabled=!products.length;b.dataset.active=String(active!==pageCategory||audience!=='all')}}
let favorites=new Set(),favoritesOnly=false,catalogFavoritesOnly=false;try{const saved=JSON.parse(localStorage.getItem('plugmychat-favorites')||'[]');if(Array.isArray(saved))favorites=new Set(saved.filter(x=>typeof x==='string'))}catch{}
function toggleFavorite(p,button){const on=!favorites.has(p.id);if(on)favorites.add(p.id);else favorites.delete(p.id);try{localStorage.setItem('plugmychat-favorites',JSON.stringify([...favorites]))}catch{notify('Favorites could not be saved on this device')}const buttons=new Set([button]);for(const article of $('homeSystemTiles').querySelectorAll('[data-favorite-product]'))if(article.dataset.favoriteProduct===p.id){const mirror=article.querySelector('.magazine-favorite-action');if(mirror)buttons.add(mirror)}
 for(const b of buttons){b.setAttribute('aria-pressed',String(on));b.title=on?'Remove from favorites':'Add to favorites';b.setAttribute('aria-label',b.title+' — '+catalogProductName(p));}if(scopeIsFavorites()){const previous=$('detail').open?lastFullId:null;if(!on&&$('catalogQuick').open)closeCatalogLayer('quick');render();if(previous)refreshExpanded(previous)}}
const starPath='<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>';
function quickAction(key,label,p,href,handler,disabled=false){const e=make(href?'a':'button','tile-quick');e.innerHTML='<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(key==='favorite'?starPath:key==='copy'?icons.copyPlus:icons[key])+'</svg>';e.classList.add('tile-quick-icon');e.title=label;e.setAttribute('aria-label',label+' — '+catalogProductName(p));if(href){e.href=href;e.download=''}else{e.type='button';e.disabled=disabled;e.onclick=()=>handler(e)}return e}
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
function openSearchSuggestion(i){const p=suggestedProducts[i];if(!p)return;if(p.webPage&&navigator.onLine!==false){rememberBrowseOrder();location.assign(productPagePath(p));return}const at=filtered.findIndex(x=>x.id===p.id);hideSearchSuggestions();if(at>=0)show(at)}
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
function isSearchHome(q){return !q&&active==='all'&&audience==='all'&&!scopeIsFavorites()}
function catalogProductName(p){return p.webPage?.displayName||p.name;}
function updateAvailableCount(){
 const count=products.filter(p=>p.status==='Released').length,badge=$('catalogAvailable');
 badge.textContent=String(count);badge.title=count+' AI systems available';badge.setAttribute('aria-label',badge.title);badge.hidden=false;
}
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
function rememberBrowseOrder(){try{sessionStorage.setItem('plugmychat-browse-order',JSON.stringify(visibleCatalogIds()));if(pageCategory!=='all')sessionStorage.setItem('plugmychat-browse-category',categoryPath(pageCategory));else sessionStorage.removeItem('plugmychat-browse-category')}catch{}}
function resumeBrowseOrder(slug){try{const ids=JSON.parse(sessionStorage.getItem('plugmychat-browse-order')||'[]');if(!Array.isArray(ids)||!ids.includes(slug))return;const byId=new Map(products.map(p=>[p.id,p]));const order=[...new Set(ids)].map(id=>byId.get(id)).filter(Boolean);if(order.length)filtered=order}catch{}}
const homeViewKey='plugmychat-home-view';
const homeViews=['mini','details','covers'],homeViewLabels={mini:'Mini',details:'List',covers:'Magazine'};
const homeViewIcons={mini:'<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><rect x="14" y="14" width="6" height="6"/>',details:'<path d="M8 5h12M8 12h12M8 19h12M4 5h.01M4 12h.01M4 19h.01"/>',covers:'<rect x="4" y="3" width="16" height="18" rx="1"/><circle cx="9" cy="8" r="1.3"/><path d="m4 17 5-5 3 3 3-4 5 6"/>'};
let homeView='mini';try{const saved=localStorage.getItem(homeViewKey);if(homeViews.includes(saved))homeView=saved}catch{}
const catalogTypeLabels={'Plugins':['plugin','Plugin'],'Skills':['skill','Skill'],'Prompts':['prompt','Prompt'],'Portable Systems':['package','Portable AI System'],'Agents':['agent','AI Agent'],'Bundles':['bundle','Bundle']};
function setCatalogTileDestination(b,p){
 b.dataset.productId=p.id;if(p.webPage){b.href=productPagePath(p);b.addEventListener('click',e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){if(navigator.onLine===false){const i=filtered.findIndex(x=>x.id===p.id);if(i>=0){e.preventDefault();finishHomeGuide();show(i);return;}}rememberBrowseOrder()}})}else{b.type='button';b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','detail');}
 if(!p.webPage)b.onclick=()=>{const index=filtered.findIndex(x=>x.id===p.id);if(index>=0){finishHomeGuide();show(index)}};
}
function makeHomeTile(p){
 const b=make('button','favorite-shelf-item'),cover=typeof p.cover==='string'?safeURL(p.cover):null;
 b.type='button';b.dataset.productId=p.id;b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','catalogQuick');
 b.onclick=()=>{const index=filtered.findIndex(x=>x.id===p.id);if(index>=0){finishHomeGuide();b.focus({preventScroll:true});showQuickAt(index);}};
 const fallback=()=>{const icon=inventoryIcon('package');icon.classList.add('home-tile-fallback');return icon;};
 if(cover){const im=make('img');im.alt='';im.width=34;im.height=34;im.loading='lazy';im.decoding='async';im.addEventListener('error',()=>im.replaceWith(fallback()),{once:true});im.src=cover;b.append(im)}
 else b.append(fallback());
 b.append(make('strong','home-tile-name',catalogProductName(p)));
 return b;
}
function fullSheetAction(p){
 const el=make(p.webPage?'a':'button','tile-quick full-sheet-action');setCatalogTileDestination(el,p);delete el.dataset.productId;
 el.setAttribute('aria-label','Open full sheet for '+catalogProductName(p));
 el.append(make('span','quick-action-label','Full Sheet'));
 return el;
}
function makeMagazineTile(p,onFavorite=null){
 const article=make('article','magazine-entry'),art=make('div','magazine-art'),body=make('div','magazine-body');
 article.dataset.favoriteProduct=p.id;
 const cover=typeof p.cover==='string'?safeURL(p.cover):null;
 const missing=()=>{const glyph=inventoryIcon('package');glyph.classList.add('magazine-image-fallback');art.replaceChildren(glyph);};
 if(cover){
  const im=make('img');im.alt='';im.width=1200;im.height=1800;im.loading='lazy';im.decoding='async';im.addEventListener('error',missing,{once:true});im.src=cover;art.append(im);
 }else missing();
 const heading=make('h3','magazine-heading'),link=make(p.webPage?'a':'button','magazine-title',catalogProductName(p));setCatalogTileDestination(link,p);heading.append(link);body.append(heading);
 const facts=make('div','magazine-facts'),type=make('span','magazine-type'),[key,label]=catalogTypeLabels[p.type]||['document',p.type];
 type.append(inventoryIcon(key),make('span','',label));
 facts.append(make('span','magazine-price'+(p.status==='Released'?' is-free':''),p.status==='Released'?'FREE':'PREVIEW'),type);
 body.append(facts);
 const summary=typeof p.summary==='string'&&p.summary.trim()?p.summary.trim():String(p.webPage?.intro||p.description||'').split(/\r?\n/)[0].trim();
 if(summary)body.append(make('p','magazine-summary',summary));
 const tools=make('div','magazine-actions'),released=p.status==='Released',url=released&&p.links?.download?safeURL(p.links.download):null;
 const c=quickAction('copy','Copy AI system',p,null,()=>copy(p.prompt),!released||!p.prompt),d=quickAction('download','Download ZIP',p,url,()=>{},!url);
 const saved=favorites.has(p.id),fav=quickAction('favorite',saved?'Remove from favorites':'Add to favorites',p,null,e=>onFavorite?onFavorite(e):toggleFavorite(p,e));
 c.classList.add('magazine-copy-action');c.append(make('span','magazine-action-label','Copy'));d.append(make('span','magazine-action-label','ZIP'));
 fav.classList.add('magazine-favorite-action');fav.setAttribute('aria-pressed',String(saved));
 tools.setAttribute('role','group');tools.setAttribute('aria-label','Actions for '+catalogProductName(p));tools.append(c,d,fav,fullSheetAction(p));body.append(tools);article.append(art,body);return article;
}
function nextHomeView(){return homeViews[(homeViews.indexOf(homeView)+1)%homeViews.length];}
function homePurposeOrder(records){
 const rank=new Map(Object.keys(purposeLabels).map((key,i)=>[key,i]));
 return [...records].sort((a,b)=>(rank.get(purposeOf(a))??rank.size)-(rank.get(purposeOf(b))??rank.size));
}
function makeHomeEntry(p){return homeView==='covers'?makeMagazineTile(p):makeHomeTile(p);}
function renderAudienceGroups(container){
 const groups=new Map(Object.keys(audienceLabels).map(key=>[key,[]]));groups.set('other',[]);
 for(const p of filtered){
  const keys=(p.audiences||[]).filter(key=>groups.has(key)&&key!=='other');
  for(const key of (keys.length?keys:['other']))groups.get(key).push(p);
 }
 const browsePreview=pageCategory==='all'&&active==='all'&&!$('search').value.trim()&&!scopeIsFavorites();
 container.replaceChildren(...[...groups].filter(([,records])=>records.length).map(([key,records])=>{
  const label=audienceShort[key]||audienceLabels[key]||'Other Portables',section=make('section','home-purpose-section audience-catalog-group'),header=make('div','home-purpose-header'),title=make('h3','home-purpose-title',label),grid=make('div','home-system-tiles purpose-product-tiles');
  section.dataset.audienceGroup=key;title.id='home-audience-'+key;section.setAttribute('aria-labelledby',title.id);
  const badge=make('span','category-count',records.length);badge.setAttribute('aria-hidden','true');
  title.textContent='';title.classList.add('audience-group-title');header.append(title);
  const name=make('span','audience-group-name',label);
  const limit=browsePreview&&key!=='other'?4:records.length;
  if(key!=='other'){
   const open=make('button','audience-group-open');open.type='button';open.dataset.viewAudience=key;
   open.setAttribute('aria-label',label+', '+records.length+(records.length===1?' Portable.':' Portables.')+' Show all');
   const down=make('span','audience-group-arrow');down.setAttribute('aria-hidden','true');
   open.append(name,badge,down);title.append(open);
   open.onclick=()=>{audience=key;filters();render();window.scrollTo(0,0);$('catalogAudienceFilter').focus({preventScroll:true})};
  }else{
   badge.removeAttribute('aria-hidden');badge.setAttribute('aria-label',records.length+' Portables');title.append(name,badge);
  }
  if(homeView==='covers')grid.classList.add('is-covers');else if(homeView==='details')grid.classList.add('is-detailed');
  grid.replaceChildren(...records.slice(0,limit).map(makeHomeEntry));section.append(header,grid);return section;
 }));
}
function renderHomeSystems(home){
 const section=$('homeSystems'),items=$('homeSystemTiles'),toggle=$('homeViewToggle');
 section.hidden=!home||!filtered.length;
 toggle.hidden=favoritesOnly;toggle.disabled=!products.length;
 toggle.setAttribute('aria-label','View: '+homeViewLabels[homeView]+'. Switch to '+homeViewLabels[nextHomeView()]+' view');
 toggle.title='Switch to '+homeViewLabels[nextHomeView()]+' view';
 if(toggle.dataset.view!==homeView){
  toggle.dataset.view=homeView;
  toggle.innerHTML='<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+homeViewIcons[homeView]+'</svg>';
 }
 if(section.hidden)return;
 const audienceGrouped=catalogSort==='audience'&&audience==='all';
 const grouped=audienceGrouped||pageCategory==='all'&&catalogSort==='category'&&isSearchHome($('search').value.trim());
 items.classList.toggle('is-grouped',grouped);
 items.classList.toggle('is-detailed',!grouped&&homeView==='details');
 items.classList.toggle('is-covers',!grouped&&homeView==='covers');
 if(!grouped){items.replaceChildren(...filtered.map(makeHomeEntry));return;}
 if(audienceGrouped){renderAudienceGroups(items);return;}
 const groups=new Map();
 for(const p of filtered){const key=purposeOf(p);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p);}
 items.replaceChildren(...[...groups].map(([key,records])=>{
  const meta=categoryData[key],section=make('section','home-purpose-section'),heading=make('h3','home-purpose-title'),grid=make('div','home-system-tiles purpose-product-tiles');
  heading.id='home-purpose-'+key;section.setAttribute('aria-labelledby',heading.id);
  if(homeView==='covers')grid.classList.add('is-covers');else if(homeView==='details')grid.classList.add('is-detailed');
  const count=records.filter(p=>p.status==='Released').length,titleLink=count?make('a','category-title-link',meta.label):make('span','',meta.label);
  if(count)titleLink.href=categoryPath(key);
  const badge=make('span','category-count',count);badge.setAttribute('aria-label',count+' Portables');
  heading.append(titleLink,badge);
  const headingBlock=make('div','home-purpose-heading');headingBlock.append(heading,make('p','home-purpose-description',meta.description));
  const groupHeader=make('div','home-purpose-header');groupHeader.append(headingBlock);
  if(records.length>4&&count){
   const all=make('a','home-purpose-all','View all');all.href=categoryPath(key);all.dataset.viewPurpose=key;
   all.setAttribute('aria-label','View all '+count+' in '+meta.label);groupHeader.append(all);
  }
  grid.replaceChildren(...records.slice(0,4).map(makeHomeEntry));section.append(groupHeader,grid);return section;
 }));
}
$('homeViewToggle').onclick=()=>{homeView=nextHomeView();try{localStorage.setItem(homeViewKey,homeView)}catch{};render();notify(homeViewLabels[homeView]+' view');};

function renderSavedSystems(visible,q=''){
 const section=$('savedSystems');section.hidden=!visible;if(!visible)return;
 const count=products.reduce((n,p)=>n+(favorites.has(p.id)?1:0),0),none=!filtered.length,empty=$('savedEmpty'),browse=$('savedBrowse');
 $('savedCount').textContent=count+' saved';
 const filter=$('savedFilter'),category=[active==='all'?'':purposeLabels[active],audience==='all'?'':audienceLabels[audience]].filter(Boolean).join(' · ');
 filter.disabled=!count;filter.dataset.active=String(Boolean(category));
 $('savedFilterLabel').textContent=category||'Filters';
 filter.setAttribute('aria-label',category?'Filter favorites. Active: '+category:'Filter favorites');
 empty.hidden=!none;
 $('savedEmptyText').textContent=count?(q?'No favorites match this search.':'No favorites match this filter.'):'No favorites yet. Tap the star on a Portable to save it here.';
 browse.hidden=Boolean(count);
 browse.onclick=showSearchHome;
 const list=$('savedRows');list.classList.add('is-mini','saved-copy-grid');list.classList.remove('is-detailed','is-magazine');
 $('savedCopyHint').hidden=none;
 const rows=filtered.map((p,i)=>{
  const removeSaved=button=>{
   const neighbor=filtered[i+1]?.id??filtered[i-1]?.id;
   toggleFavorite(p,button);notify('Removed from Favorites');
   const target=[...list.querySelectorAll('[data-product-id]')].find(tile=>tile.dataset.productId===neighbor);
   (target||(!$('savedBrowse').hidden?$('savedBrowse'):$('search'))).focus({preventScroll:true});
  };
  const row=make('article','saved-row'),entry=makeHomeTile(p),tools=make('div','saved-system-actions'),released=p.status==='Released',url=released&&p.links?.download?safeURL(p.links.download):null;
  entry.classList.add('saved-card-copy-action');
  entry.removeAttribute('aria-haspopup');entry.removeAttribute('aria-controls');entry.setAttribute('aria-label','Copy AI system for '+catalogProductName(p));entry.title='Copy AI system';
  entry.disabled=!released||!p.prompt;entry.onclick=()=>copy(p.prompt);
  const mark=make('span','saved-card-copy-mark');mark.innerHTML='<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+icons.copy+'</svg>';entry.append(mark);
  const zip=quickAction('download','Download ZIP',p,url,()=>{},!url),remove=quickAction('favorite','Remove from favorites',p,null,removeSaved),full=fullSheetAction(p);
  remove.classList.add('saved-remove-action');
  const openIcon=make('span','saved-full-icon');openIcon.innerHTML='<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+icons.details+'</svg>';
  full.replaceChildren(openIcon);
  tools.setAttribute('role','group');tools.setAttribute('aria-label','Actions for '+catalogProductName(p));tools.append(zip,full,remove);row.append(entry,tools);return row;
 });
 $('savedRows').replaceChildren(...rows);
}
function showCatalogResults(q){
 const home=isSearchHome(q),has=filtered.length>0,nav=$('homeMobile'),search=$('search');
 if(home)nav.setAttribute('aria-current','page');else nav.removeAttribute('aria-current');
 document.body.classList.toggle('favorites-active',favoritesOnly);
 $('catalogBrand').hidden=favoritesOnly;$('savedHeading').hidden=!favoritesOnly;syncCatalogSort();
 search.placeholder=favoritesOnly?'Search favorites':pageCategory!=='all'?'Search this category':'What do you want to do?';
 search.setAttribute('aria-label',favoritesOnly?'Search favorites':pageCategory!=='all'?'Search '+purposeLabels[pageCategory]:'Search AI systems');
 $('homeSystemsTitle').textContent=favoritesOnly?'Favorites':active!=='all'?purposeLabels[active]:q?'Search results':catalogFavoritesOnly?'Favorites':'All systems';
 renderHomeSystems(has&&!favoritesOnly);renderSavedSystems(favoritesOnly,q);$('grid').hidden=has||favoritesOnly;$('pages').hidden=true;
 const context=[active!==pageCategory?purposeLabels[active]:null,favoritesOnly&&audience!=='all'?audienceLabels[audience]:null,favoritesOnly?'Favorites':null].filter(Boolean).join(' · ');
 $('catalogResults').hidden=!q&&active===pageCategory&&audience==='all'&&!catalogFavoritesOnly;
 const total=products.filter(p=>(pageCategory==='all'||purposeOf(p)===pageCategory&&p.status==='Released')&&(!scopeIsFavorites()||favorites.has(p.id))).length;
 $('count').textContent=filtered.length.toLocaleString('en')+' of '+total.toLocaleString('en');
 const resultContext=$('resultsContext');resultContext.hidden=!context;resultContext.textContent=context;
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
 requestAnimationFrame(()=>{if($('detail').open||$('catalogQuick').open)return;const target=saved.target?.isConnected?saved.target:$('grid').hidden?$('catalogHome'):$('grid');target.focus({preventScroll:true});window.scrollTo(0,saved.y)})
}
function showCatalogState(){
 if($('detail').open)$('detail').close();if($('catalogQuick').open)$('catalogQuick').close();restoreCatalogFocus()
}
function closeCatalogLayer(layer){
 const state=history.state;
 if(state?.pmLayer===layer&&state.pmFrom){if(!routePending){routePending=true;history.back()}return}
 history.replaceState({pmLayer:'catalog'},'',catalogPath());showCatalogState()
}
function applyCatalogRoute(state){
 routePending=false;const layer=state?.pmLayer,slug=layer==='quick'?state.id:currentSlug();
 const index=filtered.findIndex(p=>p.id===slug);
 if(index>=0&&!$('detail').open&&!$('catalogQuick').open&&!catalogReturn)rememberCatalogFocus(slug);
 if((layer==='detail'||(!layer&&slug))&&index>=0){show(index,false,true);return}
 if(layer==='quick'&&index>=0){if($('detail').open)$('detail').close();showQuickAt(index,false,true);return}
 showCatalogState()
}

function makeCatalogActions(p,details){
 const tools=make('div','tile-quick-actions'),released=p.status==='Released',download=released&&p.links?.download?safeURL(p.links.download):null;
 const fav=quickAction('favorite',favorites.has(p.id)?'Remove from favorites':'Add to favorites',p,null,el=>toggleFavorite(p,el));fav.setAttribute('aria-pressed',String(favorites.has(p.id)));
 const append=(el,caption)=>{el.append(make('span','quick-action-label',caption));tools.append(el);};
 const copyButton=quickAction('copy','Copy AI system',p,null,()=>copy(p.prompt),!released||!p.prompt);
 copyButton.classList.add('quick-copy-action');append(copyButton,'Copy');
 append(quickAction('download','Download ZIP',p,download,()=>{},!download),'ZIP');append(fav,'Favorite');
 if(details)append(quickAction('details','Open full sheet',p,null,details),'Full Sheet');return tools
}
function showQuickAt(index,fromSwipe=false,fromHistory=false){
 if(index<0||index>=filtered.length)return;
 const d=$('catalogQuick'),wasOpen=d.open,direction=wasOpen?Math.sign(index-quickSelected):0;quickSelected=index;
 const p=filtered[index],cover=typeof p.cover==='string'&&p.cover.trim()?safeURL(p.cover):null,released=p.status==='Released';
 if(!fromHistory){if(!wasOpen){rememberCatalogFocus(p.id);history.pushState({pmLayer:'quick',pmFrom:'catalog',id:p.id},'',catalogPath())}else history.replaceState({pmLayer:'quick',pmFrom:'catalog',id:p.id},'',catalogPath())}
 const tools=makeCatalogActions(p,()=>show(index));
 showQuickProduct(p,cover,tools,released);
 const order=quickCatalogIndexes(index),position=order.indexOf(index);
 $('quickPosition').textContent=(position+1)+' / '+order.length;$('quickPrev').disabled=position<=0;$('quickNext').disabled=position>=order.length-1;
 const slide=$('quickSlide');if(quickAnimation)quickAnimation.cancel();if(direction&&typeof slide.animate==='function'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)quickAnimation=slide.animate([{transform:'translateX('+(direction*(fromSwipe?52:24))+'px)',opacity:.45},{transform:'translateX(0)',opacity:1}],{duration:fromSwipe?195:150,easing:'ease-out'});
}
function bindQuickSwipe(){
 const sheet=$('catalogQuick'),slide=$('quickSlide'),controls='button,a,input,select,textarea,[role="button"]';let gesture=null;
 const clear=()=>{gesture=null;slide.style.transform='';slide.style.opacity=''};
 slide.addEventListener('touchstart',e=>{clear();if(e.touches.length!==1||e.target.closest(controls))return;const t=e.touches[0];gesture={x:t.clientX,y:t.clientY,id:t.identifier,locked:false}},{passive:true});
 slide.addEventListener('touchmove',e=>{if(!gesture)return;if(e.touches.length!==1){clear();return}const t=e.touches[0];if(t.identifier!==gesture.id){clear();return}
 const dx=t.clientX-gesture.x,dy=t.clientY-gesture.y;if(!gesture.locked){if(Math.abs(dy)>9&&Math.abs(dy)>=Math.abs(dx)){clear();return}if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.25)gesture.locked=true}
 if(gesture.locked&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){const step=dx<0?1:-1,inside=quickCatalogNeighbor(quickSelected,step)>=0;slide.style.transform='translateX('+Math.max(-76,Math.min(76,dx*(inside ? .65 : .22)))+'px)';slide.style.opacity=String(1-Math.min(.28,Math.abs(dx)/400))}
 },{passive:true});
 slide.addEventListener('touchend',e=>{if(!gesture)return;const t=[...e.changedTouches].find(x=>x.identifier===gesture.id),dx=t?t.clientX-gesture.x:0,dy=t?t.clientY-gesture.y:0;const go=gesture.locked&&Math.abs(dx)>=46&&Math.abs(dx)>Math.abs(dy)*1.25;clear();if(go)showQuickAt(quickCatalogNeighbor(quickSelected,dx<0?1:-1),true)},{passive:true});
 slide.addEventListener('touchcancel',clear,{passive:true});sheet.addEventListener('close',clear);
 sheet.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showQuickAt(quickCatalogNeighbor(quickSelected,e.key==='ArrowLeft'?-1:1))}});
 $('quickPrev').onclick=()=>showQuickAt(quickCatalogNeighbor(quickSelected,-1));$('quickNext').onclick=()=>showQuickAt(quickCatalogNeighbor(quickSelected,1))
}
function showQuickProduct(p,cover,tools,released){
 const d=$('catalogQuick'),img=$('quickCover'),claim=$('quickClaim');$('quickTitle').textContent=catalogProductName(p);claim.textContent=p.webPage?.claimLine||p.claim||'';claim.hidden=!claim.textContent;
 img.hidden=!cover;if(cover)img.src=cover;else img.removeAttribute('src');
 const tagLabels=[{'Plugins':'Plugin','Skills':'Skill','Prompts':'Prompt','Portable Systems':'Portable','Agents':'Agent','Bundles':'Bundle'}[p.type]||p.type];
 if(purposeOf(p)!=='uncategorized')tagLabels.push(purposeLabels[purposeOf(p)]);if(!released)tagLabels.push('Preview');
 $('quickTags').replaceChildren(...tagLabels.filter(Boolean).map(tag=>make('span','catalog-quick-tag',tag)));
 $('quickToast').hidden=true;$('quickSummary').textContent=p.summary||p.description;const topics=$('quickTopics');topics.textContent=(p.topics||[]).join(' · ');topics.hidden=!topics.textContent;$('quickActions').replaceChildren(tools);$('quickHint').hidden=!(released&&p.prompt);
 if(!d.open){d.showModal();d.scrollTop=0}
}
function render(){if(favoritesOnly&&active!=='all'&&!products.some(p=>favorites.has(p.id)&&purposeOf(p)===active)){active='all';filters();}const q=$('search').value.trim(),matches=products.filter(p=>(pageCategory==='all'||p.status==='Released')&&matchesAudience(p)&&(!scopeIsFavorites()||favorites.has(p.id))&&(active==='all'||purposeOf(p)===active));const savedRank=favoritesOnly&&!q?new Map([...favorites].reverse().map((id,i)=>[id,i])):null;filtered=rankCatalog(savedRank?[...matches].sort((a,b)=>savedRank.get(a.id)-savedRank.get(b.id)):matches,q);if(!favoritesOnly){
 // Permanent catalog numbers are allocated in publication order, not edit order.
 if(catalogSort==='newest'){filtered=[...filtered].sort((a,b)=>(b.catalogNumber??0)-(a.catalogNumber??0)||catalogNameCollator.compare(catalogProductName(a),catalogProductName(b)));}
 else if(catalogSort==='nameAsc'||catalogSort==='nameDesc'){const dir=catalogSort==='nameAsc'?1:-1;filtered=[...filtered].sort((a,b)=>dir*catalogNameCollator.compare(catalogProductName(a),catalogProductName(b)));}
 else if(catalogSort==='category'&&isSearchHome(q))filtered=homePurposeOrder(filtered);
 }showCatalogResults(q);const grid=$('grid');if(filtered.length){grid.replaceChildren();return}const empty=scopeIsFavorites()&&!products.some(p=>favorites.has(p.id))?'No favorites yet. Tap the star on a product to save it.':q?'No systems match. Try a shorter search or reset your filters.':active!=='all'?'No results in this category. Try resetting the filters.':catalogFavoritesOnly?'No favorites match. Turn off Favorites to see all systems.':'No systems are available.';grid.replaceChildren(make('p','empty-search-state',empty))}
function fillList(id,arr){$(id).replaceChildren(...arr.map(x=>make('li','',x)))}
let toastTimer;function notify(msg){const toast=$('detail').open?$('productToast'):$('catalogQuick').open?$('quickToast'):null;if(toast){const t=toast;clearTimeout(toastTimer);t.textContent=msg;t.hidden=false;toastTimer=setTimeout(()=>t.hidden=true,3000);return}const e=make('div','swiss-toast',msg);$('toast').replaceChildren(e);setTimeout(()=>e.remove(),3000)}
async function copy(txt){try{await navigator.clipboard.writeText(txt);notify('Copied to clipboard')}catch{const d=make('dialog');const t=make('textarea');t.value=txt;t.readOnly=true;t.style.cssText='width:min(80vw,700px);height:45vh;font-size:16px';const close=make('button','','Close');close.onclick=()=>d.close();d.append(make('p','','Select and copy the complete text manually.'),t,close);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();t.focus();t.select()}}
const icons={download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',copyPlus:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4m6-5v6m-3-3h6"/>',source:'<path d="M8 6 2 12l6 6m8-12 6 6-6 6M14 4l-4 16"/>',details:'<path d="M5 12h14m-6-6 6 6-6 6"/>',share:'<circle cx="18" cy="4" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="20" r="3"/><path d="m8.6 10.4 6.8-4.8M8.6 13.6l6.8 4.8"/>'};
function action(key,label,href,handler,disabled=false){const el=make(href?'a':'button','product-action'+(key==='download'?' primary':''));el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(key==='favorite'?starPath:icons[key])+'</svg>';el.append(make('span','',label));if(href){el.href=href;if(key==='source'){el.target='_blank';el.rel='noopener noreferrer'}if(key==='download')el.download=''}else{el.type='button';el.disabled=disabled;el.onclick=handler;if(disabled)el.title='Not available for this product'}return el}
const inventoryIcons={"info":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v6m0-10h.01\"/>","package":"<path d=\"M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4m-9 4v10M7.5 5l9 4\"/>","faq":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01\"/>","skill":"<path d=\"M4 4h5a3 3 0 1 1 6 0h5v5a3 3 0 1 0 0 6v5h-5a3 3 0 1 0-6 0H4v-5a3 3 0 1 0 0-6V4Z\"/>","prompt":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"m7 9 3 3-3 3m6 0h4\"/>","guide":"<path d=\"M4 4h7a3 3 0 0 1 3 3v14a3 3 0 0 0-3-3H4zm16 0h-3a3 3 0 0 0-3 3v14a3 3 0 0 1 3-3h3z\"/>","template":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 9h18M10 9v11\"/>","script":"<path d=\"m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16\"/>","demo":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"m10 8 6 4-6 4z\"/>","agent":"<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21v-2a8 8 0 0 1 16 0v2\"/>","asset":"<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><circle cx=\"8\" cy=\"8\" r=\"1.5\"/><path d=\"m3 17 6-6 4 4 3-3 5 5\"/>","document":"<path d=\"M5 3h9l5 5v13H5zM14 3v5h5M8 12h8m-8 4h8\"/>","plugin":"<path d=\"M8 3v6m8-6v6M5 9h14v3a7 7 0 0 1-7 7v3m-7-10a7 7 0 0 0 7 7\"/>","bundle":"<rect x=\"3\" y=\"3\" width=\"8\" height=\"8\" rx=\"1\"/><rect x=\"13\" y=\"3\" width=\"8\" height=\"8\" rx=\"1\"/><rect x=\"3\" y=\"13\" width=\"8\" height=\"8\" rx=\"1\"/><rect x=\"13\" y=\"13\" width=\"8\" height=\"8\" rx=\"1\"/>","right":"<path d=\"m10 6 6 6-6 6\"/>","run":"<path d=\"M5 4l14 8-14 8z\"/>","gridView":"<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/>","listView":"<path d=\"M9 6h11M9 12h11M9 18h11\"/><circle cx=\"4\" cy=\"6\" r=\"1\"/><circle cx=\"4\" cy=\"12\" r=\"1\"/><circle cx=\"4\" cy=\"18\" r=\"1\"/>"};
function inventoryIcon(key){const wrap=make('span','inventory-icon-wrap');const path=Object.prototype.hasOwnProperty.call(inventoryIcons,key)?inventoryIcons[key]:inventoryIcons.document;wrap.innerHTML='<svg class="inventory-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+path+'</svg>';return wrap;}
function showContents(p){for(const id of ['productOverview','productContents'])$(id).open=false;const overview=Array.isArray(p.overview)?p.overview:[],rows=Array.isArray(p.contents)?p.contents:[],usage=Array.isArray(p.usage)?p.usage:[];fillList('overviewFunctions',overview[1]?.items||[]);$('overviewFunctions').previousElementSibling.querySelector('span').textContent=p.status==='Released'?'Functions':'Planned functions';fillList('overviewUses',overview[2]?.items||[]);$('contentsRows').replaceChildren(...rows.map(r=>{const li=make('li','inventory-row'),label=make('div','inventory-label');label.append(make('strong','',r.name),make('span','inventory-detail',r.description));li.append(inventoryIcon(r.icon),label);return li;}));fillList('usageBody',usage);}
const guideMessages={home:'Tap a Portable to open its full sheet.',swipe:'Swipe left or right to browse.',copy:'Tap Copy, then paste into your AI chat.'};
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
 if(!allowsMotion()||typeof sc.animate!=='function')return;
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
function show(i,fromSwipe=false,fromHistory=false){if(i<0||i>=filtered.length)return;const detail=$('detail'),quick=$('catalogQuick'),wasOpen=detail.open,direction=wasOpen?Math.sign(i-selected):0,p=filtered[i],released=p.status==='Released';if(p.webPage&&!fromHistory&&navigator.onLine!==false){rememberBrowseOrder();if(direction)try{sessionStorage.setItem('plugmychat-entry-motion',JSON.stringify({path:productPagePath(p),direction,at:Date.now()}))}catch{}location.assign(productPagePath(p));return}selected=i;lastFullId=p.id;
 const from=wasOpen||fromHistory?(history.state?.pmFrom||'catalog'):(quick.open?'quick':'catalog');
 if(!fromHistory){const state={pmLayer:'detail',pmFrom:from,id:p.id},hash=catalogPath()+'#'+encodeURIComponent(p.id);if(wasOpen)history.replaceState(state,'',hash);else{if(!quick.open)rememberCatalogFocus(p.id);history.pushState(state,'',hash)}}
 if(quick.open)quick.close();const back=$('close'),backName=from==='quick'?'Close and return to quick view':'Close and return to mini cards';back.setAttribute('aria-label',backName);back.title=backName;$('cover').src=safeURL(p.cover)||'';$('cover').alt=catalogProductName(p)+' cover';$('detailTabTitle').textContent=catalogProductName(p);renderEditorialSheet(p);showContents(p);showCopyFallback(p,released);$('price').textContent=released?'FREE':'PREVIEW';$('price').classList.toggle('is-preview',!released);const typeLabels={'Plugins':['plugin','Plugin'],'Skills':['skill','Skill'],'Prompts':['prompt','Prompt'],'Portable Systems':['package','Portable AI System'],'Agents':['agent','AI Agent'],'Bundles':['bundle','Bundle']};const [typeIcon,typeLabel]=typeLabels[p.type]||['document',p.type];$('productType').replaceChildren(inventoryIcon(typeIcon),make('span','',typeLabel));$('rights').textContent=p.rights||'';$('position').textContent=(i+1)+' / '+filtered.length;$('prev').disabled=i===0;$('next').disabled=i===filtered.length-1;const a=$('actions');const download=released&&p.links?.download?safeURL(p.links.download):null;const url=new URL(p.webPage?productPagePath(p):'#'+encodeURIComponent(p.id),location.href);url.search='';const zip=action('download','ZIP',download,null,!download);zip.setAttribute('aria-label','Download ZIP');const fav=action('favorite','Favorite',null,()=>toggleFavorite(p,fav));const isFavorite=favorites.has(p.id);fav.setAttribute('aria-pressed',String(isFavorite));fav.title=isFavorite?'Remove from favorites':'Add to favorites';fav.setAttribute('aria-label',fav.title+' — '+catalogProductName(p));a.replaceChildren(runAction(p,released),zip,fav,action('share','Share',null,async()=>{if(navigator.share){try{await navigator.share({title:catalogProductName(p),text:p.description,url:url.href});return}catch(e){if(e.name==='AbortError')return}}await copy(url.href)}));showProductGuide(released&&!!p.prompt,direction);if(!detail.open)detail.showModal();const sc=detail.querySelector('.product-scroll');sc.scrollTop=0;animateProductSwitch(sc,direction,fromSwipe,wasOpen);}
function syncFavoritesFilter(){for(const id of ['favoritesMobile','favoritesExpanded','aboutFavorites'])$(id).setAttribute('aria-pressed',String(favoritesOnly))}
function openSavedList(){if(pageCategory!=='all'){location.assign('/?view=favorites');return}audience='all';hideHomeGuide();const wasDetail=$('detail').open;if($('projectAbout').open)closeProjectAbout();$('search').value='';hideSearchSuggestions();active='all';favoritesOnly=true;syncFavoritesFilter();filters();render();if(wasDetail){catalogReturn={y:0,target:$('favoritesMobile')};returnToMini()}else window.scrollTo(0,0)}
function refreshExpanded(previous){if(!$('detail').open)return;const at=filtered.findIndex(p=>p.id===previous);if(filtered.length)show(at>=0?at:0);else returnToMini()}
function returnToMini(){
 if(!$('detail').open)return;
 const state=history.state;if(state?.pmLayer==='detail'&&state.pmFrom==='quick'){if(!routePending){routePending=true;history.go(-2)}return}
 closeCatalogLayer('detail')
}
function goHomeFromExpanded(){resetCatalog(false);catalogReturn={y:0,target:$('homeMobile')};returnToMini()}
$('homeExpanded').onclick=goHomeFromExpanded;$('favoritesExpanded').onclick=openSavedList;
$('favoritesMobile').onclick=openSavedList;
$('search').oninput=()=>{hideHomeGuide();render();showSearchSuggestions()};$('search').onfocus=showSearchSuggestions;$('search').onkeydown=onCatalogSearchKey;$('search').onblur=()=>setTimeout(()=>{if(document.activeElement!==$('search'))hideSearchSuggestions()},130);for(const id of ['purposeMobile','purposeExpanded','savedFilter'])$(id).onclick=e=>openFilterScreen(e.currentTarget);$('filterScreenClose').onclick=()=>$('filterScreen').close();$('filterScreen').addEventListener('close',finishFilterScreen);function resetCatalog(returnFocus=true){const search=$('search'),hadQuery=!!search.value.trim();search.value='';hideSearchSuggestions();active=pageCategory;audience='all';favoritesOnly=false;catalogFavoritesOnly=false;syncFavoritesFilter();filters();render();if(returnFocus)(hadQuery?search:purposeTrigger()).focus({preventScroll:true})}$('resetCatalog').onclick=()=>resetCatalog();function showSearchHome(){if(pageCategory!=='all'){location.assign('/');return}resetCatalog(false);window.scrollTo(0,0);scheduleHomeGuide()}$('catalogHome').onclick=showSearchHome;$('homeMobile').onclick=showSearchHome;function openProjectAbout(){const d=$('projectAbout');if(!d.open){hideHomeGuide();d.showModal();d.querySelector('.project-about-scroll').scrollTop=0}}
function closeProjectAbout(){if($('projectAbout').open)$('projectAbout').close()}
$('aboutMobile').onclick=openProjectAbout;$('aboutExpanded').onclick=openProjectAbout;$('aboutClose').onclick=closeProjectAbout;$('homeGuideClose').onclick=()=>{finishHomeGuide();if(document.activeElement===$('homeGuideClose'))$('homeMobile').focus({preventScroll:true})};$('replayTips').onclick=()=>{guideSeen.clear();saveGuide();closeProjectAbout();if($('detail').open){const p=filtered[selected];if(p){hideProductGuide();showProductGuide(p.status==='Released'&&!!p.prompt,0)}}else scheduleHomeGuide()};$('aboutCurrent').onclick=()=>{$('projectAbout').querySelector('.project-about-scroll').scrollTop=0};
$('aboutHome').onclick=()=>{closeProjectAbout();if($('detail').open)goHomeFromExpanded();else showSearchHome()};
$('aboutFavorites').onclick=openSavedList;
$('aboutFilters').onclick=()=>{closeProjectAbout();openFilterScreen(purposeTrigger())};
$('prev').onclick=()=>show(selected-1);$('next').onclick=()=>show(selected+1);$('close').onclick=()=>closeCatalogLayer('detail');$('guideClose').onclick=()=>{if(guideStep)finishGuide(guideStep);if(document.activeElement===$('guideClose'))$('close').focus({preventScroll:true})};$('detail').addEventListener('close',hideProductGuide);$('detail').addEventListener('cancel',e=>{e.preventDefault();closeCatalogLayer('detail')});$('detail').addEventListener('click',e=>{if(e.target===$('detail'))closeCatalogLayer('detail')});$('detail').addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;if(e.key==='ArrowLeft')show(selected-1);if(e.key==='ArrowRight')show(selected+1)});bindQuickSwipe();$('quickClose').onclick=()=>closeCatalogLayer('quick');$('catalogQuick').addEventListener('cancel',e=>{e.preventDefault();closeCatalogLayer('quick')});$('catalogQuick').addEventListener('click',e=>{if(e.target===$('catalogQuick'))closeCatalogLayer('quick')});window.addEventListener('popstate',e=>applyCatalogRoute(e.state));$('quickCover').addEventListener('error',()=>{$('quickCover').hidden=true});
window.addEventListener('pageshow',e=>{if(!e.persisted)return;try{const saved=JSON.parse(localStorage.getItem('plugmychat-favorites')||'[]');if(Array.isArray(saved)){favorites=new Set(saved.filter(x=>typeof x==='string'));render()}}catch{}});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e});$('install').onclick=async()=>{if(deferredInstall){await deferredInstall.prompt();deferredInstall=null}else{$('installHelp').hidden=false;$('installHelp').textContent='Use your browser’s Install app or Add to Home Screen option, if available.'}};if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(e=>console.warn('PWA registration failed',e));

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
    const neighbor=selected+(dx<0?1:-1), valid=neighbor>=0&&neighbor<filtered.length;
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
    const next=selected+delta;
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

async function start(){try{const r=await fetch('./catalog.json',{cache:'no-store'});if(!r.ok)throw Error('Catalog unavailable');products=await r.json();updateAvailableCount();const slug=currentSlug(),view=new URLSearchParams(location.search).get('view'),landing=products.find(p=>p.id===slug&&p.webPage);if(landing&&history.state?.pmLayer!=='detail'&&navigator.onLine!==false){location.replace(productPagePath(landing));return}filters();render();if(slug&&view==='browse')resumeBrowseOrder(slug);$('grid').setAttribute('aria-busy','false');const i=filtered.findIndex(p=>p.id===slug),state=history.state;if(state?.pmLayer==='quick'||state?.pmLayer==='detail'){applyCatalogRoute(state)}else{history.replaceState({pmLayer:'catalog'},'',view?location.pathname:catalogPath());if(i>=0)show(i);else if(slug==='about')openProjectAbout();else if(view==='favorites')openSavedList();else if(view==='filters')openFilterScreen($('purposeMobile'));else scheduleHomeGuide()}}catch(e){const grid=$('grid');grid.setAttribute('aria-busy','false');const msg=make('p','','Could not load the catalog. Check your connection and try again.'),retry=make('button','catalog-retry','Retry');retry.type='button';retry.onclick=()=>{grid.setAttribute('aria-busy','true');grid.replaceChildren(make('p','empty-search-state','Loading systems…'));start()};const block=make('div','catalog-load-error');block.setAttribute('role','alert');block.append(msg,retry);grid.replaceChildren(block);console.error(e)}}start();