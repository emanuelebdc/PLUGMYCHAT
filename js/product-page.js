'use strict';
const q=id=>document.getElementById(id);
const id=document.body.dataset.portable;
let messageTimer,payload;
function notify(s){clearTimeout(messageTimer);q('page-status').textContent=s;q('page-status').hidden=false;messageTimer=setTimeout(()=>q('page-status').hidden=true,3000)}
async function copy(s){
 try{await navigator.clipboard.writeText(s);notify('Copied to clipboard')}
 catch{const d=q('manual-copy'),t=q('manual-text');t.value=s;d.showModal();t.focus();t.select()}
}
function saved(){try{const a=JSON.parse(localStorage.getItem('plugmychat-favorites')||'[]');return Array.isArray(a)?a.filter(x=>typeof x==='string'):[]}catch{return []}}
const favorite=q('favorite-system'),share=q('share-system'),copyButton=q('copy-system');
function sync(){const on=saved().includes(id);favorite.setAttribute('aria-pressed',String(on));favorite.title=on?'Remove from favorites':'Add to favorites';favorite.setAttribute('aria-label',favorite.title+' · '+document.querySelector('h1').textContent);}
favorite.disabled=false;share.disabled=false;copyButton.disabled=false;sync();
favorite.addEventListener('click',()=>{try{const set=new Set(saved());if(set.has(id))set.delete(id);else set.add(id);localStorage.setItem('plugmychat-favorites',JSON.stringify([...set]));sync()}catch{notify('Favorites could not be saved on this device.')}});
window.addEventListener('storage',e=>{if(e.key==='plugmychat-favorites')sync()});
q('catalog-back').addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!document.referrer)return;const from=new URL(document.referrer);if(from.origin===location.origin&&from.pathname==='/'&&history.length>1){e.preventDefault();history.back()}});
share.addEventListener('click',async()=>{const url=document.querySelector('link[rel="canonical"]').href;if(navigator.share){try{await navigator.share({title:document.querySelector('h1').textContent,url});return}catch(e){if(e.name==='AbortError')return}}await copy(url)});
let catalogPromise;
function loadCatalog(){
 if(!catalogPromise)catalogPromise=fetch('/catalog.json').then(r=>{if(!r.ok)throw Error('catalog');return r.json()}).catch(e=>{catalogPromise=null;throw e;});
 return catalogPromise;
}
copyButton.addEventListener('click',async()=>{copyButton.disabled=true;try{if(!payload){const p=(await loadCatalog()).find(x=>x.id===id);if(!p?.prompt||p.status!=='Released')throw Error('not released');payload=p.prompt}await copy(payload)}catch{notify('Could not load the complete system. Try again or use ZIP.')}finally{copyButton.disabled=false}});
const browseKey='plugmychat-browse-order';
function browseOrder(catalog){
 try{
  if(document.referrer&&new URL(document.referrer).origin===location.origin){
    const ids=JSON.parse(sessionStorage.getItem(browseKey)||'[]'),byId=new Map(catalog.map(p=>[p.id,p]));
    if(Array.isArray(ids)&&ids.includes(id))return [...new Set(ids)].map(x=>byId.get(x)).filter(Boolean);
  }
 }catch{}
 return catalog;
}
const prev=q('previous-product'),next=q('next-product');
function link(pr,anchor){
 anchor.hidden=!pr;
 if(!pr){anchor.removeAttribute('href');return;}
 anchor.href=pr.webPage?'/portable/'+encodeURIComponent(pr.id)+'/':'/?view=browse#'+encodeURIComponent(pr.id);
}
loadCatalog().then(catalog=>{
 const order=browseOrder(catalog),i=order.findIndex(p=>p.id===id);
 if(i<0)return;
 try{sessionStorage.setItem(browseKey,JSON.stringify(order.map(p=>p.id)))}catch{}
 link(order[i-1],prev);link(order[i+1],next);q('product-position').textContent=(i+1)+' / '+order.length;
}).catch(()=>{});
const surface=document.querySelector('main');
let gesture;
const control='a,button,summary,input,textarea,select,[contenteditable]';
surface.addEventListener('touchstart',e=>{
 gesture=null;if(e.touches.length!==1||e.target.closest(control))return;
 const t=e.touches[0];gesture={id:t.identifier,x:t.clientX,y:t.clientY,at:Date.now()};
},{passive:true});
surface.addEventListener('touchmove',e=>{
 if(!gesture)return;
 const t=[...e.touches].find(x=>x.identifier===gesture.id);if(e.touches.length!==1||!t){gesture=null;return;}
 const x=Math.abs(t.clientX-gesture.x),y=Math.abs(t.clientY-gesture.y);
 if(y>12&&y>x)gesture=null;
},{passive:true});
surface.addEventListener('touchend',e=>{
 if(!gesture)return;const start=gesture;gesture=null;
 const t=[...e.changedTouches].find(x=>x.identifier===start.id);if(!t||Date.now()-start.at>800)return;
 const dx=t.clientX-start.x,dy=t.clientY-start.y;
 if(Math.abs(dx)<55||Math.abs(dx)<1.35*Math.abs(dy))return;
 const action=dx<0?next:prev;if(!action.hidden&&action.hasAttribute('href'))location.assign(action.href);
},{passive:true});
surface.addEventListener('touchcancel',()=>{gesture=null},{passive:true});
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('/sw.js').catch(()=>{});