'use strict';
const q=id=>document.getElementById(id);
const id=document.body.dataset.portable;
let messageTimer,payload;
function notify(s){clearTimeout(messageTimer);q('page-status').textContent=s;q('page-status').hidden=false;messageTimer=setTimeout(()=>q('page-status').hidden=true,3000)}
async function copy(s){
 try{await navigator.clipboard.writeText(s);notify(s===payload?'Copied. Paste into your AI chat.':'Link copied');return true}
 catch{const d=q('manual-copy'),t=q('manual-text');t.value=s;d.showModal();t.focus();t.select();return false}
}
function saved(){try{const a=JSON.parse(localStorage.getItem('plugmychat-favorites')||'[]');return Array.isArray(a)?a.filter(x=>typeof x==='string'):[]}catch{return []}}
const favorite=q('favorite-system'),share=q('share-system'),copyButton=q('copy-system');
function sync(){const on=saved().includes(id);favorite.setAttribute('aria-pressed',String(on));favorite.title=on?'Remove from favorites':'Add to favorites';favorite.setAttribute('aria-label',favorite.title+' · '+document.querySelector('h1').textContent);}
favorite.disabled=false;share.disabled=false;copyButton.disabled=false;sync();
favorite.addEventListener('click',()=>{try{const set=new Set(saved());if(set.has(id))set.delete(id);else set.add(id);localStorage.setItem('plugmychat-favorites',JSON.stringify([...set]));sync()}catch{notify('Favorites could not be saved on this device.')}});
window.addEventListener('storage',e=>{if(e.key==='plugmychat-favorites')sync()});
const catalogBack=q('catalog-back');
const referrer=(()=>{try{const url=new URL(document.referrer);return url.origin===location.origin?url:null}catch{return null}})();
const isCatalogSubsetPath=p=>/^\/(?:category|collections)\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/.test(p);
function readBrowseContext(){
 if(!referrer)return null;
 try{
  const context=JSON.parse(sessionStorage.getItem('plugmychat-browse-return')||'null');
  const ids=JSON.parse(sessionStorage.getItem('plugmychat-browse-order')||'[]');
  if(!context||!(context.path==='/'||isCatalogSubsetPath(context.path))||!Array.isArray(ids)||!ids.includes(id)||!(Date.now()-context.at<=86400000))return null;
  if(referrer.pathname!=='/'&&!isCatalogSubsetPath(referrer.pathname)&&!referrer.pathname.startsWith('/portable/'))return null;
  return {context,ids};
 }catch{return null;}
}
const browseContext=readBrowseContext();
if(browseContext){
 const path=new URL(browseContext.context.path,location.origin);
 if(browseContext.context.favorites)path.searchParams.set('view','favorites');
 path.searchParams.set('resume','1');catalogBack.href=path.pathname+path.search;

}else if(referrer&&isCatalogSubsetPath(referrer.pathname))catalogBack.href=referrer.pathname;
share.addEventListener('click',async()=>{const url=document.querySelector('link[rel="canonical"]').href;if(navigator.share){try{await navigator.share({title:document.querySelector('h1').textContent,url});return}catch(e){if(e.name==='AbortError')return}}await copy(url)});
let catalogPromise;
function loadCatalog(){
 if(!catalogPromise)catalogPromise=fetch('/catalog.json').then(r=>{if(!r.ok)throw Error('catalog');return r.json()}).catch(e=>{catalogPromise=null;throw e;});
 return catalogPromise;
}
copyButton.addEventListener('click',async()=>{copyButton.disabled=true;try{if(!payload){const p=(await loadCatalog()).find(x=>x.id===id);if(!p?.prompt||p.status!=='Released')throw Error('not released');payload=p.prompt}await copy(payload)}catch{notify('Could not load the complete system. Try again or use ZIP.')}finally{copyButton.disabled=false}});
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('/sw.js').catch(()=>{});
const starterButton=q('copy-starter-prompt');
if(starterButton){
 let starterTimer;
 starterButton.addEventListener('click',async()=>{
  if(!await copy(q('usage-example-text').textContent))return;
  const label=starterButton.querySelector('span');
  label.textContent='Copied';
  clearTimeout(starterTimer);
  starterTimer=setTimeout(()=>{label.textContent='Copy prompt'},2000);
 });
}
