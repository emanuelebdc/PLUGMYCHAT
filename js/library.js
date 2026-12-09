'use strict';
const $=id=>document.getElementById(id);
const locationURL=new URL(location.href);
if(document.body.dataset.libraryHome==='true'){
 const view=locationURL.searchParams.get('view'),hash=locationURL.hash.slice(1);
 if(view==='favorites')location.replace('/favorites/');
 else if(hash==='about')location.replace('/about/');
 else if(hash!=='main'&&hash!=='collections-heading'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(hash))location.replace('/portable/'+hash+'/');
}
const list=$('library-list'),search=$('library-search'),sort=$('library-sort'),empty=$('library-empty'),count=$('library-count');
const favoritesPage=document.body.dataset.favorites==='true',key='plugmychat-favorites',sortKey='pm-simple-sort:'+location.pathname;
function saved(){try{const a=JSON.parse(localStorage.getItem(key)||'[]');return new Set(Array.isArray(a)?a.filter(x=>typeof x==='string'):[])}catch{return new Set()}}
let favorites=saved(),messageTimer,catalogPromise;
const normalize=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const rows=list?[...list.querySelectorAll('.simple-portable')]:[];
const collator=new Intl.Collator('en',{numeric:true,sensitivity:'base'});
function notify(s){const t=$('library-status');if(!t)return;clearTimeout(messageTimer);t.textContent=s;t.hidden=false;messageTimer=setTimeout(()=>{t.hidden=true},3000)}
function render(){
 if(!list)return;
 const words=normalize(search.value).split(' ').filter(Boolean);
 const mode=sort.value;
 rows.sort((a,b)=>mode==='new'?Number(b.dataset.number)-Number(a.dataset.number)||collator.compare(a.dataset.title,b.dataset.title):mode==='old'?Number(a.dataset.number)-Number(b.dataset.number)||collator.compare(a.dataset.title,b.dataset.title):(mode==='za'?-1:1)*collator.compare(a.dataset.title,b.dataset.title));
 let shown=0;for(const row of rows){
  const on=favorites.has(row.dataset.id),button=row.querySelector('[data-action="favorite"]');button.setAttribute('aria-pressed',String(on));button.title=on?'Remove from favorites':'Add to favorites';button.setAttribute('aria-label',button.title+' — '+row.dataset.title);
  row.hidden=(favoritesPage&&!on)||!words.every(w=>normalize(row.dataset.search).includes(w));if(!row.hidden)shown++;list.append(row);
 }
 const total=favoritesPage?rows.filter(r=>favorites.has(r.dataset.id)).length:rows.length;
 list.hidden=false;count.textContent=shown+' of '+total+(document.body.classList.contains('public-library')?' tools':' Portables');empty.hidden=shown!==0;
 empty.textContent=favoritesPage&&!total?'No saved Portables yet. Tap the star on any product to save it.':'No matching Portables.';
}
function loadCatalog(){if(!catalogPromise)catalogPromise=fetch('/catalog.json').then(r=>{if(!r.ok)throw Error('catalog unavailable');return r.json()}).catch(e=>{catalogPromise=null;throw e});return catalogPromise}
async function copy(text,message){try{await navigator.clipboard.writeText(text);notify(message);return}catch{}const d=$('library-copy'),t=$('library-copy-text');t.value=text;if(!d.open)d.showModal();t.focus();t.select()}
if(list){
 try{const mode=localStorage.getItem(sortKey);if(['az','za','new','old'].includes(mode))sort.value=mode}catch{}
 search.addEventListener('input',render);sort.addEventListener('change',()=>{try{localStorage.setItem(sortKey,sort.value)}catch{}render()});
 list.addEventListener('click',async e=>{
  const b=e.target.closest('button[data-action]'),row=b?.closest('.simple-portable');if(!row)return;
  const id=row.dataset.id,action=b.dataset.action;
  if(action==='favorite'){const next=saved();if(next.has(id))next.delete(id);else next.add(id);try{localStorage.setItem(key,JSON.stringify([...next]));favorites=next;render();notify(next.has(id)?'Saved to favorites':'Removed from favorites')}catch{notify('Favorites could not be saved on this device')}return}
  if(action==='copy'){b.disabled=true;try{const p=(await loadCatalog()).find(p=>p.id===id&&p.status==='Released');if(!p?.prompt)throw Error('missing prompt');await copy(p.prompt,'Copied. Paste into your AI chat.')}catch{notify('Could not load the complete system. Try the ZIP instead.')}finally{b.disabled=false}return}
  if(action==='share'){const url=new URL('/portable/'+id+'/',location.origin).href;if(navigator.share){try{await navigator.share({title:row.dataset.title,url});return}catch(err){if(err.name==='AbortError')return}}await copy(url,'Link copied')}
 });
 window.addEventListener('storage',e=>{if(e.key===key){favorites=saved();render()}});window.addEventListener('pageshow',()=>{favorites=saved();render()});render();
}
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('/sw.js').catch(()=>{});
