'use strict';
const $=id=>document.getElementById(id);
const purposeLabels={"research":"Research","writing":"Writing & SEO","learning":"Learning","business":"Business","design":"AI Design","workflow":"Quality & Workflow","uncategorized":"Other"};function purposeOf(p){return Object.hasOwn(purposeLabels,p.purpose)?p.purpose:'uncategorized'}
let products=[],active='all',filtered=[],selected=-1,page=1,deferredInstall=null,homeMode=true,filterPanelOpen=false;const limit=20;const catalogLayouts={mini:'viewMini',list:'viewList',grid:'viewGrid'};let view='mini';try{const saved=localStorage.getItem('plugmychat-layout');if(Object.hasOwn(catalogLayouts,saved))view=saved}catch{}
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
function safeURL(value){try{const u=new URL(value,location.href);return ['http:','https:'].includes(u.protocol)?u.href:null}catch{return null}}
function setPurpose(key){active=key;page=1;filters();render()}
function purposeTrigger(){return $(window.matchMedia('(max-width: 720px)').matches?'purposeMobile':'purposeOpen')}
function setPurposeExpanded(on){for(const id of ['purposeOpen','purposeMobile'])$(id).setAttribute('aria-expanded',String(on))}
function togglePurposeShelf(){const q=$('search').value.trim();filterPanelOpen=!filterPanelOpen;showCatalogResults(q);const shelf=$('purposeBrowse');if(filterPanelOpen&&!shelf.hidden){shelf.scrollIntoView({block:'nearest'});const options=$('browseOptions'),first=options.querySelector('[aria-pressed="true"]:not([hidden])')||options.querySelector('button:not([hidden])');first?.focus({preventScroll:true})}}
function filters(){
 const counts=new Map();for(const p of products){const key=purposeOf(p);counts.set(key,(counts.get(key)||0)+1)}
 if(active!=='all'&&!counts.has(active))active='all';
 for(const id of ['purposeOpen','purposeMobile']){const open=$(id);open.disabled=!products.length;open.dataset.active=String(active!=='all')}
 const icons={all:'gridView',research:'document',writing:'prompt',learning:'guide',business:'bundle',design:'agent',workflow:'script',uncategorized:'info'};
 const keys=['all',...Object.keys(purposeLabels).filter(key=>counts.has(key))];
 const shortcuts=keys.map(key=>{const b=make('button','favorite-shelf-item category-shelf-item'),label=key==='all'?'All systems':purposeLabels[key],count=key==='all'?products.length:counts.get(key);
 b.type='button';b.dataset.category=key;b.setAttribute('aria-pressed',String(key===active));b.setAttribute('aria-label',label+', '+count+' systems');
 const icon=inventoryIcon(icons[key]);icon.classList.add('category-shelf-icon');b.append(icon,make('strong','',label),make('span','category-shelf-count',String(count)));
 b.onclick=()=>{setPurpose(key);const choices=[...$('browseOptions').children],nextFocus=choices.find(el=>el.dataset.category===key);if(!$('purposeBrowse').hidden&&nextFocus&&!nextFocus.hidden)nextFocus.focus({preventScroll:true});else $('resetCatalog').focus({preventScroll:true})};return b});
 $('browseOptions').replaceChildren(...shortcuts);
 const menu=keys.map(key=>{const b=make('button','home-type-option'),label=key==='all'?'All systems':purposeLabels[key],count=key==='all'?products.length:counts.get(key);
 b.type='button';b.setAttribute('aria-pressed',String(key===active));b.append(make('span','',label),make('span','home-type-count',String(count)));b.onclick=()=>chooseHomeType(key);return b});$('homeTypeMenu').replaceChildren(...menu)
}
let favorites=new Set(),favoritesOnly=false;try{const saved=JSON.parse(localStorage.getItem('plugmychat-favorites')||'[]');if(Array.isArray(saved))favorites=new Set(saved.filter(x=>typeof x==='string'))}catch{}
function toggleFavorite(p,button){const on=!favorites.has(p.id);if(on)favorites.add(p.id);else favorites.delete(p.id);try{localStorage.setItem('plugmychat-favorites',JSON.stringify([...favorites]))}catch{notify('Favorites could not be saved on this device')}button.setAttribute('aria-pressed',String(on));button.title=on?'Remove from favorites':'Add to favorites';button.setAttribute('aria-label',button.title+' — '+p.name);if(favoritesOnly){if(!on&&$('catalogQuick').open)closeCatalogLayer('quick');page=1;render()}else renderHomeFavorites(isSearchHome($('search').value.trim()))}
const starPath='<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>';
function quickAction(key,label,p,href,handler,disabled=false){const e=make(href?'a':'button','tile-quick');e.innerHTML='<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(key==='favorite'?starPath:key==='copy'&&view!=='grid'?icons.copyPlus:icons[key])+'</svg>';if(view!=='grid')e.classList.add('tile-quick-icon');e.title=label;e.setAttribute('aria-label',label+' — '+p.name);if(href){e.href=href;e.download=''}else{e.type='button';e.disabled=disabled;e.onclick=()=>handler(e)}return e}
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
 const title=normalizeSearch(p.name),terms=(p.searchKeywords||[]).map(normalizeSearch);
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
function openSearchSuggestion(i){const p=suggestedProducts[i];if(!p)return;const at=filtered.findIndex(x=>x.id===p.id);hideSearchSuggestions();if(at>=0)show(at)}
function pickSuggestion(i){const list=$('searchSuggestions'),search=$('search');suggestionCursor=i;[...list.children].forEach((el,j)=>el.setAttribute('aria-selected',String(j===i)));const el=list.children[i];if(el)search.setAttribute('aria-activedescendant',el.id);else search.removeAttribute('aria-activedescendant')}
function showSearchSuggestions(){
 const search=$('search'),list=$('searchSuggestions');if(normalizeSearch(search.value).length<2||!filtered.length){hideSearchSuggestions();return}
 suggestedProducts=filtered.slice(0,3);suggestionCursor=-1;search.removeAttribute('aria-activedescendant');
 list.replaceChildren(...suggestedProducts.map((p,i)=>{const li=make('li','search-option');li.id='suggestion-'+i;li.setAttribute('role','option');li.setAttribute('aria-selected','false');li.append(make('strong','',p.name),make('span','search-option-purpose',purposeLabels[purposeOf(p)]));li.addEventListener('mousedown',e=>e.preventDefault());li.onclick=()=>openSearchSuggestion(i);return li}));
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
function isSearchHome(q){return homeMode&&!q&&active==='all'&&!favoritesOnly}
function makeHomeTile(p){
 const b=make('button','favorite-shelf-item'),cover=typeof p.cover==='string'?safeURL(p.cover):null;
 b.type='button';b.dataset.productId=p.id;b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','catalogQuick');
 if(cover){const im=make('img');im.alt='';im.width=34;im.height=34;im.loading='lazy';im.addEventListener('error',()=>im.remove(),{once:true});im.src=cover;b.append(im)}
 else {const icon=inventoryIcon('package');icon.classList.add('home-tile-fallback');b.append(icon)}
 b.append(make('strong','',p.name));b.onclick=()=>{const index=filtered.findIndex(x=>x.id===p.id);if(index>=0)showQuickAt(index)};return b
}
function renderHomeFavorites(home){
 const shelf=$('homeFavorites'),items=$('favoriteShelfItems');if(!home){shelf.hidden=true;return}
 const ordered=[...favorites].reverse().map(id=>products.find(p=>p.id===id)).filter(Boolean).slice(0,3);shelf.hidden=!ordered.length;
 items.replaceChildren(...ordered.map(makeHomeTile))
}
function renderHomeSystems(home){
 const section=$('homeSystems'),items=$('homeSystemTiles');section.hidden=!home||!filtered.length;if(section.hidden)return;
 items.replaceChildren(...filtered.map(makeHomeTile))
}
function showCatalogResults(q){const home=isSearchHome(q),miniView=view==='mini'&&filtered.length>0,homeFilter=homeMode&&!q&&!favoritesOnly,nav=$('catalogMobile');$('searchIntro').hidden=!homeMode||active!=='all'||favoritesOnly;if(!home&&!q&&active==='all'&&!favoritesOnly)nav.setAttribute('aria-current','page');else nav.removeAttribute('aria-current');$('searchMobile').dataset.active=String(home||!!q);$('catalogLayoutBar').hidden=!products.length;$('homeSystemsTitle').textContent=favoritesOnly?'Favorites':active!=='all'?purposeLabels[active]:q?'Search results':'All systems';$('homeTypePicker').hidden=!homeFilter;$('browseAll').hidden=!home;renderHomeSystems(miniView);renderHomeFavorites(home);$('grid').hidden=miniView;$('pages').hidden=miniView;const context=[active!=='all'?purposeLabels[active]:null,favoritesOnly?'Favorites':null].filter(Boolean).join(' · ');$('catalogResults').hidden=!q&&!context;const categoryOptions=$('browseOptions'),shelf=$('purposeBrowse'),slot=$(filterPanelOpen?'homeCategorySlot':'catalogCategorySlot');if(shelf.parentElement!==slot)slot.append(shelf);shelf.hidden=!(home||filterPanelOpen)||!products.length||categoryOptions.children.length<2;if(categoryOptions.firstElementChild)categoryOptions.firstElementChild.hidden=!filterPanelOpen;const expanded=filterPanelOpen&&!shelf.hidden;setPurposeExpanded(expanded);if(!homeFilter)$('homeTypePicker').open=false;$('count').textContent=filtered.length.toLocaleString('en')+' of '+products.length.toLocaleString('en');const el=$('resultsContext');el.hidden=!context;el.textContent=context}
let quickSelected=-1,quickAnimation=null;
let catalogReturn=null,routePending=false;
const catalogPath=()=>location.pathname+location.search;
function currentSlug(){try{return decodeURIComponent(location.hash.slice(1))}catch{return ''}}
function rememberCatalogFocus(id){
 const focus=document.activeElement,grid=$('grid'),source=grid.hidden?$('homeSystemTiles'):grid;
 const tile=[...source.querySelectorAll('[data-product-id]')].find(x=>x.dataset.productId===id);
 catalogReturn={y:window.scrollY,target:focus?.matches?.('[data-product-id]')?focus:tile||grid}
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
 tools.append(quickAction('copy','Copy AI system',p,null,()=>copy(p.prompt),!released||!p.prompt),quickAction('download','Download',p,download,()=>{},!download),fav);if(details)tools.append(quickAction('details','Open product details',p,null,details));return tools
}
function showQuickAt(index,fromSwipe=false,fromHistory=false){
 if(index<0||index>=filtered.length)return;
 const d=$('catalogQuick'),wasOpen=d.open,direction=wasOpen?Math.sign(index-quickSelected):0;quickSelected=index;
 const p=filtered[index],cover=typeof p.cover==='string'&&p.cover.trim()?safeURL(p.cover):null,released=p.status==='Released';
 if(!fromHistory){if(!wasOpen){rememberCatalogFocus(p.id);history.pushState({pmLayer:'quick',pmFrom:'catalog',id:p.id},'',catalogPath())}else history.replaceState({pmLayer:'quick',pmFrom:'catalog',id:p.id},'',catalogPath())}
 const tools=makeCatalogActions(p,()=>show(index));
 showQuickProduct(p,cover,tools,released);
 $('quickPosition').textContent=(index+1)+' / '+filtered.length;$('quickPrev').disabled=index===0;$('quickNext').disabled=index===filtered.length-1;
 const slide=$('quickSlide');if(quickAnimation)quickAnimation.cancel();if(direction&&typeof slide.animate==='function'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)quickAnimation=slide.animate([{transform:'translateX('+(direction*(fromSwipe?52:24))+'px)',opacity:.45},{transform:'translateX(0)',opacity:1}],{duration:fromSwipe?195:150,easing:'ease-out'});
}
function bindQuickSwipe(){
 const sheet=$('catalogQuick'),slide=$('quickSlide'),controls='button,a,input,select,textarea,[role="button"]';let gesture=null;
 const clear=()=>{gesture=null;slide.style.transform='';slide.style.opacity=''};
 slide.addEventListener('touchstart',e=>{clear();if(e.touches.length!==1||e.target.closest(controls))return;const t=e.touches[0];gesture={x:t.clientX,y:t.clientY,id:t.identifier,locked:false}},{passive:true});
 slide.addEventListener('touchmove',e=>{if(!gesture)return;if(e.touches.length!==1){clear();return}const t=e.touches[0];if(t.identifier!==gesture.id){clear();return}
 const dx=t.clientX-gesture.x,dy=t.clientY-gesture.y;if(!gesture.locked){if(Math.abs(dy)>9&&Math.abs(dy)>=Math.abs(dx)){clear();return}if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.25)gesture.locked=true}
 if(gesture.locked&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){const step=dx<0?1:-1,inside=quickSelected+step>=0&&quickSelected+step<filtered.length;slide.style.transform='translateX('+Math.max(-76,Math.min(76,dx*(inside ? .65 : .22)))+'px)';slide.style.opacity=String(1-Math.min(.28,Math.abs(dx)/400))}
 },{passive:true});
 slide.addEventListener('touchend',e=>{if(!gesture)return;const t=[...e.changedTouches].find(x=>x.identifier===gesture.id),dx=t?t.clientX-gesture.x:0,dy=t?t.clientY-gesture.y:0;const go=gesture.locked&&Math.abs(dx)>=46&&Math.abs(dx)>Math.abs(dy)*1.25;clear();if(go)showQuickAt(quickSelected+(dx<0?1:-1),true)},{passive:true});
 slide.addEventListener('touchcancel',clear,{passive:true});sheet.addEventListener('close',clear);
 sheet.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showQuickAt(quickSelected+(e.key==='ArrowLeft'?-1:1))}});
 $('quickPrev').onclick=()=>showQuickAt(quickSelected-1);$('quickNext').onclick=()=>showQuickAt(quickSelected+1)
}
function showQuickProduct(p,cover,tools,released){
 const d=$('catalogQuick'),img=$('quickCover'),claim=$('quickClaim');$('quickTitle').textContent=p.name;claim.textContent=p.claim||'';claim.hidden=!p.claim;
 img.hidden=!cover;if(cover)img.src=cover;else img.removeAttribute('src');
 const tagLabels=[{'Plugins':'Plugin','Skills':'Skill','Prompts':'Prompt','Portable Systems':'Portable','Agents':'Agent','Bundles':'Bundle'}[p.type]||p.type];
 if(purposeOf(p)!=='uncategorized')tagLabels.push(purposeLabels[purposeOf(p)]);if(!released)tagLabels.push('Preview');
 $('quickTags').replaceChildren(...tagLabels.filter(Boolean).map(tag=>make('span','catalog-quick-tag',tag)));
 $('quickToast').hidden=true;$('quickSummary').textContent=p.summary||p.description;const topics=$('quickTopics');topics.textContent=(p.topics||[]).join(' · ');topics.hidden=!topics.textContent;$('quickActions').replaceChildren(tools);$('quickHint').hidden=!(released&&p.prompt);
 if(!d.open){d.showModal();d.scrollTop=0}
}
function render(){const q=$('search').value.trim();const matches=products.filter(p=>(!favoritesOnly||favorites.has(p.id))&&(active==='all'||purposeOf(p)===active));filtered=rankCatalog(matches,q);showCatalogResults(q);const listDisplay=view!=='grid',grid=$('grid');if(grid.hidden){grid.replaceChildren();$('pages').replaceChildren();return}grid.classList.toggle('catalog-list',listDisplay);grid.classList.toggle('catalog-cards',!listDisplay);grid.classList.remove('catalog-home-mini');const cards=filtered.slice((page-1)*limit,page*limit).map((p,i)=>{const b=make('button','product-tile');b.dataset.productId=p.id;const cover=typeof p.cover==='string'&&p.cover.trim()?safeURL(p.cover):null;const info=make('div','tile-info');const typeKey={'Plugins':'plugin','Skills':'skill','Prompts':'prompt','Portable Systems':'package','Agents':'agent','Bundles':'bundle'}[p.type]||'document';info.append(make('strong','',p.name),make('span','tile-claim',p.claim||''));if(p.status!=='Released')info.append(make('span',listDisplay?'home-sr-only':'tile-preview','Preview'));const symbol=inventoryIcon(typeKey);symbol.classList.add('tile-type');symbol.title=p.type;symbol.setAttribute('role','img');symbol.setAttribute('aria-label',p.type);if(!listDisplay){const img=make('img');img.src=cover||'';img.alt='';img.loading='lazy';b.append(img,symbol)}else{const thumb=make('span','tile-cover-thumb');thumb.append(symbol);if(cover){const img=make('img','tile-list-image');img.alt='';img.loading='lazy';img.decoding='async';img.width=48;img.height=48;img.addEventListener('load',()=>thumb.classList.add('is-loaded'),{once:true});img.addEventListener('error',()=>img.remove(),{once:true});img.src=cover;thumb.append(img)}b.append(thumb)}const arrow=inventoryIcon('right');arrow.classList.add('tile-arrow');b.append(info,arrow);const openDetails=()=>show((page-1)*limit+i);b.onclick=openDetails;const row=make('div','catalog-item');if(listDisplay){b.type='button';b.title=p.name;b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','catalogQuick');b.onclick=()=>showQuickAt((page-1)*limit+i);row.append(b)}else{row.append(b,makeCatalogActions(p))}return row});const empty=favoritesOnly&&!favorites.size?'No favorites yet. Tap the star on a product to save it.':q?'No systems match. Try a shorter search or reset your filters.':active!=='all'?'No results in this category. Try resetting the filters.':'No systems are available.';$('grid').replaceChildren(...(cards.length?cards:[make('p','empty-search-state',empty)]));const total=Math.ceil(filtered.length/limit);$('pages').replaceChildren();if(total>1){for(let i=1;i<=total;i++){const b=make('button','page-btn'+(page===i?' active':''),i);b.setAttribute('aria-label','Page '+i);b.onclick=()=>{page=i;render();window.scrollTo(0,0)};$('pages').append(b)}}}
function fillList(id,arr){$(id).replaceChildren(...arr.map(x=>make('li','',x)))}
let toastTimer;function notify(msg){const toast=$('detail').open?$('productToast'):$('catalogQuick').open?$('quickToast'):null;if(toast){const t=toast;clearTimeout(toastTimer);t.textContent=msg;t.hidden=false;toastTimer=setTimeout(()=>t.hidden=true,3000);return}const e=make('div','swiss-toast',msg);$('toast').replaceChildren(e);setTimeout(()=>e.remove(),3000)}
async function copy(txt){try{await navigator.clipboard.writeText(txt);notify('Copied to clipboard')}catch{const d=make('dialog');const t=make('textarea');t.value=txt;t.readOnly=true;t.style.cssText='width:min(80vw,700px);height:45vh;font-size:16px';const close=make('button','','Close');close.onclick=()=>d.close();d.append(make('p','','Select and copy the complete text manually.'),t,close);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();t.focus();t.select()}}
const icons={download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',copyPlus:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4m6-5v6m-3-3h6"/>',source:'<path d="M8 6 2 12l6 6m8-12 6 6-6 6M14 4l-4 16"/>',details:'<path d="M5 12h14m-6-6 6 6-6 6"/>',share:'<circle cx="18" cy="4" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="20" r="3"/><path d="m8.6 10.4 6.8-4.8M8.6 13.6l6.8 4.8"/>'};
function action(key,label,href,handler,disabled=false){const el=make(href?'a':'button','product-action'+(key==='download'?' primary':''));el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[key]+'</svg>';el.append(make('span','',label));if(href){el.href=href;if(key==='source'){el.target='_blank';el.rel='noopener noreferrer'}if(key==='download')el.download=''}else{el.type='button';el.disabled=disabled;el.onclick=handler;if(disabled)el.title='Not available for this product'}return el}
const inventoryIcons={"info":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v6m0-10h.01\"/>","package":"<path d=\"M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4m-9 4v10M7.5 5l9 4\"/>","faq":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01\"/>","skill":"<path d=\"M4 4h5a3 3 0 1 1 6 0h5v5a3 3 0 1 0 0 6v5h-5a3 3 0 1 0-6 0H4v-5a3 3 0 1 0 0-6V4Z\"/>","prompt":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"m7 9 3 3-3 3m6 0h4\"/>","guide":"<path d=\"M4 4h7a3 3 0 0 1 3 3v14a3 3 0 0 0-3-3H4zm16 0h-3a3 3 0 0 0-3 3v14a3 3 0 0 1 3-3h3z\"/>","template":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 9h18M10 9v11\"/>","script":"<path d=\"m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16\"/>","demo":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"m10 8 6 4-6 4z\"/>","agent":"<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21v-2a8 8 0 0 1 16 0v2\"/>","asset":"<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><circle cx=\"8\" cy=\"8\" r=\"1.5\"/><path d=\"m3 17 6-6 4 4 3-3 5 5\"/>","document":"<path d=\"M5 3h9l5 5v13H5zM14 3v5h5M8 12h8m-8 4h8\"/>","plugin":"<path d=\"M8 3v6m8-6v6M5 9h14v3a7 7 0 0 1-7 7v3m-7-10a7 7 0 0 0 7 7\"/>","bundle":"<rect x=\"3\" y=\"3\" width=\"8\" height=\"8\" rx=\"1\"/><rect x=\"13\" y=\"3\" width=\"8\" height=\"8\" rx=\"1\"/><rect x=\"3\" y=\"13\" width=\"8\" height=\"8\" rx=\"1\"/><rect x=\"13\" y=\"13\" width=\"8\" height=\"8\" rx=\"1\"/>","right":"<path d=\"m10 6 6 6-6 6\"/>","run":"<path d=\"M5 4l14 8-14 8z\"/>","gridView":"<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/>","listView":"<path d=\"M9 6h11M9 12h11M9 18h11\"/><circle cx=\"4\" cy=\"6\" r=\"1\"/><circle cx=\"4\" cy=\"12\" r=\"1\"/><circle cx=\"4\" cy=\"18\" r=\"1\"/>"};
function inventoryIcon(key){const wrap=make('span','inventory-icon-wrap');const path=Object.prototype.hasOwnProperty.call(inventoryIcons,key)?inventoryIcons[key]:inventoryIcons.document;wrap.innerHTML='<svg class="inventory-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+path+'</svg>';return wrap;}
function showContents(p){for(const id of ['productOverview','productContents','productLicense'])$(id).open=false;const overview=Array.isArray(p.overview)?p.overview:[],rows=Array.isArray(p.contents)?p.contents:[],usage=Array.isArray(p.usage)?p.usage:[];$('overviewDefinition').textContent=overview[0]?.items?.[0]||'';fillList('overviewFunctions',overview[1]?.items||[]);fillList('overviewUses',overview[2]?.items||[]);$('overviewFunctions').previousElementSibling.querySelector('span').textContent=p.status==='Released'?'Functions':'Planned functions';$('contentsRows').replaceChildren(...rows.map(r=>{const li=make('li','inventory-row'),label=make('div','inventory-label');label.append(make('strong','',r.name),make('span','inventory-detail',r.description));li.append(inventoryIcon(r.icon),label);return li;}));fillList('usageBody',usage);const topics=p.topics||[];$('overviewTopics').hidden=!topics.length;fillList('overviewTopicList',topics);}
function runAction(p,released){const el=action('copy','Copy AI system',null,()=>copy(p.prompt),!released||!p.prompt);el.title='Copy the complete portable system, then paste into your AI';return el;}
function showCopyFallback(p,released){$('copyFallbackSlot').replaceChildren();}
let productTransition=null;
function show(i,fromSwipe=false,fromHistory=false){if(i<0||i>=filtered.length)return;const detail=$('detail'),quick=$('catalogQuick'),wasOpen=detail.open,direction=wasOpen?Math.sign(i-selected):0,p=filtered[i],released=p.status==='Released';selected=i;
 const from=wasOpen||fromHistory?(history.state?.pmFrom||'catalog'):(quick.open?'quick':'catalog');
 if(!fromHistory){const state={pmLayer:'detail',pmFrom:from,id:p.id},hash='#'+encodeURIComponent(p.id);if(wasOpen)history.replaceState(state,'',hash);else{if(!quick.open)rememberCatalogFocus(p.id);history.pushState(state,'',hash)}}
 if(quick.open)quick.close();const back=$('close'),backName=from==='quick'?'Back to quick view':'Back to catalog';back.setAttribute('aria-label',backName);back.title=backName;$('detailBackLabel').textContent=from==='quick'?'Quick view':'Catalog';$('cover').src=safeURL(p.cover)||'';$('cover').alt=p.name+' cover';$('productTitle').textContent=p.name;$('claim').textContent=p.claim||'';$('description').textContent=p.description;showContents(p);showCopyFallback(p,released);$('price').textContent=released?'FREE':'PREVIEW';$('price').classList.toggle('is-preview',!released);const typeLabels={'Plugins':['plugin','Plugin'],'Skills':['skill','Skill'],'Prompts':['prompt','Prompt'],'Portable Systems':['package','Portable AI System'],'Agents':['agent','AI Agent'],'Bundles':['bundle','Bundle']};const [typeIcon,typeLabel]=typeLabels[p.type]||['document',p.type];$('productType').replaceChildren(inventoryIcon(typeIcon),make('span','',typeLabel));$('meta').replaceChildren(...[['Version',p.version],['Format',p.format],['Language',p.language]].filter(([,v])=>v).map(([k,v])=>{const d=make('div','overview-meta-row');d.append(make('dt','',k),make('dd','',v));return d;}));$('rights').textContent=p.rights||'';$('position').textContent=(i+1)+' / '+filtered.length;$('prev').disabled=i===0;$('next').disabled=i===filtered.length-1;const a=$('actions');const download=released&&p.links?.download?safeURL(p.links.download):null;const source=safeURL(p.links?.source||'https://github.com/emanuelebdc/PLUGMYCHAT/tree/main/products/'+p.id);const url=new URL('#'+encodeURIComponent(p.id),location.href);url.search='';a.replaceChildren(action('download','Download',download,null,!download),runAction(p,released),action('source','GitHub',source,null,!source),action('share','Share',null,async()=>{if(navigator.share){try{await navigator.share({title:p.name,text:p.description,url:url.href});return}catch(e){if(e.name==='AbortError')return}}await copy(url.href)}));if(!detail.open)detail.showModal();const sc=$('detail').querySelector('.product-scroll');sc.scrollTop=0;if(productTransition)productTransition.cancel();if(direction&&typeof sc.animate==='function'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){productTransition=sc.animate([{transform:'translateX('+(direction*(fromSwipe?78:28))+'px) rotate('+(fromSwipe?direction*2:0)+'deg)',opacity:fromSwipe ? .4 : .55},{transform:'translateX(0) rotate(0)',opacity:1}],{duration:fromSwipe?220:180,easing:'ease-out'});}}
function setView(v){if(!Object.hasOwn(catalogLayouts,v))return;if(view!==v)page=1;view=v;try{localStorage.setItem('plugmychat-layout',v)}catch{}for(const [layout,id] of Object.entries(catalogLayouts))$(id).setAttribute('aria-pressed',String(layout===v));render()}function syncFavoritesFilter(){for(const id of ['favoritesToggle','favoritesQuick','favoritesMobile'])$(id).setAttribute('aria-pressed',String(favoritesOnly))}function setFavoritesFilter(on){hideSearchSuggestions();favoritesOnly=on;syncFavoritesFilter();page=1;render()}$('favoritesToggle').onclick=()=>{$('menu').close();setFavoritesFilter(!favoritesOnly);$('menuOpen').focus()};for(const [layout,id] of Object.entries(catalogLayouts))$(id).onclick=()=>setView(layout);$('favoritesQuick').onclick=()=>setFavoritesFilter(!favoritesOnly);$('favoritesMobile').onclick=()=>setFavoritesFilter(!favoritesOnly);
$('search').oninput=()=>{page=1;render();showSearchSuggestions()};$('search').onfocus=showSearchSuggestions;$('search').onkeydown=onCatalogSearchKey;$('search').onblur=()=>setTimeout(()=>{if(document.activeElement!==$('search'))hideSearchSuggestions()},130);$('purposeOpen').onclick=togglePurposeShelf;$('purposeMobile').onclick=togglePurposeShelf;function chooseHomeType(key){$('homeTypePicker').open=false;filterPanelOpen=false;setPurpose(key);$('homeTypeFilter').focus({preventScroll:true})}
function homeTypeMenuKeys(e){const picker=$('homeTypePicker'),trigger=$('homeTypeFilter');if(e.key==='Escape'&&picker.open){e.preventDefault();picker.open=false;trigger.focus({preventScroll:true});return}if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;e.preventDefault();picker.open=true;const options=[...$('homeTypeMenu').children];if(!options.length)return;const at=options.indexOf(document.activeElement),step=e.key==='ArrowDown'?1:-1;options[at<0?(step===1?0:options.length-1):(at+step+options.length)%options.length].focus({preventScroll:true})}
$('homeTypePicker').addEventListener('keydown',homeTypeMenuKeys);document.addEventListener('pointerdown',e=>{const picker=$('homeTypePicker');if(picker.open&&!picker.contains(e.target))picker.open=false});function resetCatalog(returnFocus=true){const search=$('search'),hadQuery=!!search.value.trim();search.value='';hideSearchSuggestions();active='all';favoritesOnly=false;filterPanelOpen=false;page=1;syncFavoritesFilter();filters();render();if(returnFocus)(hadQuery?search:purposeTrigger()).focus({preventScroll:true})}$('resetCatalog').onclick=()=>resetCatalog();function showFullCatalog(focusResults){homeMode=false;resetCatalog(false);window.scrollTo(0,0);if(focusResults)$('grid').focus({preventScroll:true})}function showSearchHome(focusSearch){homeMode=true;resetCatalog(false);window.scrollTo(0,0);if(focusSearch)$('search').focus({preventScroll:true})}$('catalogHome').onclick=()=>showSearchHome(false);$('catalogMobile').onclick=()=>showFullCatalog(false);$('searchMobile').onclick=()=>showSearchHome(true);$('browseAll').onclick=()=>showFullCatalog(true);$('favoriteShelfAll').onclick=()=>{setFavoritesFilter(true);$('grid').focus({preventScroll:true})};$('prev').onclick=()=>show(selected-1);$('next').onclick=()=>show(selected+1);$('close').onclick=()=>closeCatalogLayer('detail');$('detail').addEventListener('cancel',e=>{e.preventDefault();closeCatalogLayer('detail')});$('detail').addEventListener('click',e=>{if(e.target===$('detail'))closeCatalogLayer('detail')});$('detail').addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;if(e.key==='ArrowLeft')show(selected-1);if(e.key==='ArrowRight')show(selected+1)});bindQuickSwipe();$('quickClose').onclick=()=>closeCatalogLayer('quick');$('catalogQuick').addEventListener('cancel',e=>{e.preventDefault();closeCatalogLayer('quick')});$('catalogQuick').addEventListener('click',e=>{if(e.target===$('catalogQuick'))closeCatalogLayer('quick')});window.addEventListener('popstate',e=>applyCatalogRoute(e.state));$('quickCover').addEventListener('error',()=>{$('quickCover').hidden=true});$('menuOpen').onclick=()=>$('menu').showModal();$('menuClose').onclick=()=>$('menu').close();$('menu').addEventListener('click',e=>{if(e.target===$('menu'))$('menu').close()});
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

async function start(){try{const r=await fetch('./catalog.json',{cache:'no-store'});if(!r.ok)throw Error('Catalog unavailable');products=await r.json();const total=$('catalogTotal');if(total){total.textContent=products.length.toLocaleString('en');total.setAttribute('aria-label',total.textContent+' AI '+(products.length===1?'system':'systems'));total.hidden=false}filters();setView(view);$('grid').setAttribute('aria-busy','false');const slug=currentSlug(),i=filtered.findIndex(p=>p.id===slug),state=history.state;if(state?.pmLayer==='quick'||state?.pmLayer==='detail'){applyCatalogRoute(state)}else{history.replaceState({pmLayer:'catalog'},'',catalogPath());if(i>=0)show(i)}}catch(e){const grid=$('grid');grid.setAttribute('aria-busy','false');const msg=make('p','','Could not load the catalog. Check your connection and try again.'),retry=make('button','catalog-retry','Retry');retry.type='button';retry.onclick=()=>{grid.setAttribute('aria-busy','true');grid.replaceChildren(make('p','empty-search-state','Loading systems…'));start()};const block=make('div','catalog-load-error');block.setAttribute('role','alert');block.append(msg,retry);grid.replaceChildren(block);console.error(e)}}start();