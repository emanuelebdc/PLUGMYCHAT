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
function sync(){favorite.setAttribute('aria-pressed',String(saved().includes(id)))}
favorite.disabled=false;share.disabled=false;copyButton.disabled=false;sync();
favorite.addEventListener('click',()=>{try{const set=new Set(saved());if(set.has(id))set.delete(id);else set.add(id);localStorage.setItem('plugmychat-favorites',JSON.stringify([...set]));sync()}catch{notify('Favorites could not be saved on this device.')}});
window.addEventListener('storage',e=>{if(e.key==='plugmychat-favorites')sync()});
q('catalog-back').addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!document.referrer)return;const from=new URL(document.referrer);if(from.origin===location.origin&&from.pathname==='/'&&history.length>1){e.preventDefault();history.back()}});
share.addEventListener('click',async()=>{const url=document.querySelector('link[rel="canonical"]').href;if(navigator.share){try{await navigator.share({title:document.querySelector('h1').textContent,url});return}catch(e){if(e.name==='AbortError')return}}await copy(url)});
copyButton.addEventListener('click',async()=>{copyButton.disabled=true;try{if(!payload){const r=await fetch('/catalog.json');if(!r.ok)throw Error('catalog');const p=(await r.json()).find(x=>x.id===id);if(!p?.prompt||p.status!=='Released')throw Error('not released');payload=p.prompt}await copy(payload)}catch{notify('Could not load the complete system. Try again or use ZIP.')}finally{copyButton.disabled=false}});
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('/sw.js').catch(()=>{});