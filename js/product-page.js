'use strict';
const q=id=>document.getElementById(id);
const id=document.body.dataset.portable;
let messageTimer,payload;
function notify(s){clearTimeout(messageTimer);q('page-status').textContent=s;q('page-status').hidden=false;messageTimer=setTimeout(()=>q('page-status').hidden=true,3000)}
async function copy(s){
 try{await navigator.clipboard.writeText(s);notify(s===payload?'Copied. Paste into your AI chat.':'Link copied');return true}
 catch{const d=q('manual-copy'),t=q('manual-text');t.value=s;if(!d.open)d.showModal();t.focus();t.select();return false}
}
function saved(){try{const a=JSON.parse(localStorage.getItem('plugmychat-favorites')||'[]');return Array.isArray(a)?a.filter(x=>typeof x==='string'):[]}catch{return []}}
const favorite=q('favorite-system'),share=q('share-system'),copyButton=q('copy-system');
function sync(){const on=saved().includes(id);favorite.setAttribute('aria-pressed',String(on));favorite.title=on?'Remove from favorites':'Add to favorites';favorite.setAttribute('aria-label',favorite.title+' · '+document.querySelector('h1').textContent);if(document.body.classList.contains('public-tool')){const label=favorite.querySelector('span');if(label)label.textContent=on?'Saved':'Save';}}
favorite.disabled=false;share.disabled=false;copyButton.disabled=copyButton.dataset.copyAvailable!=='true';sync();
favorite.addEventListener('click',()=>{try{const set=new Set(saved());if(set.has(id))set.delete(id);else set.add(id);localStorage.setItem('plugmychat-favorites',JSON.stringify([...set]));sync()}catch{notify('Favorites could not be saved on this device.')}});
window.addEventListener('storage',e=>{if(e.key==='plugmychat-favorites')sync()});
share.addEventListener('click',async()=>{const url=document.body.classList.contains('public-tool')?location.origin+location.pathname:document.querySelector('link[rel="canonical"]').href;if(navigator.share){try{await navigator.share({title:document.querySelector('h1').textContent,url});return}catch(e){if(e.name==='AbortError')return}}await copy(url)});
let catalogPromise;
function loadCatalog(){
 if(!catalogPromise)catalogPromise=fetch('/catalog.json').then(r=>{if(!r.ok)throw Error('catalog');return r.json()}).catch(e=>{catalogPromise=null;throw e;});
 return catalogPromise;
}
copyButton.addEventListener('click',async()=>{copyButton.disabled=true;try{if(!payload){const p=(await loadCatalog()).find(x=>x.id===id);if(!p?.prompt||p.status!=='Released')throw Error('not released');payload=p.prompt}const ok=await copy(payload);if(ok&&q('copy-next')){q('copy-next').hidden=false;const label=copyButton.querySelector('span');if(label){label.textContent='Copied';setTimeout(()=>label.textContent='Copy & use',2000)}}}catch{notify('Could not load the complete system. Try again or use ZIP.')}finally{copyButton.disabled=false}});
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
