'use strict';
const payload=JSON.parse(document.getElementById('bps-payload').textContent),manual=document.getElementById('manual'),area=document.getElementById('activation-text'),status=document.getElementById('bps-status'),id=document.body.dataset.id,key='plugmychat-favorites',fav=document.querySelector('[data-favorite]');area.value=payload;
function say(s){status.textContent=s}
async function copy(){try{await navigator.clipboard.writeText(payload);say('Copied. Paste into your new AI chat.');return true}catch{manual.open=true;area.focus();area.select();say('Clipboard unavailable. Select and copy the activation shown below.');return false}}
document.querySelector('[data-copy]').addEventListener('click',copy);
for(const a of document.querySelectorAll('[data-ai]'))a.addEventListener('click',()=>{void copy()});
const canonicalURL=document.querySelector('link[rel="canonical"]')?.href||location.origin+location.pathname;
const inHub=window.parent!==window&&new URLSearchParams(location.search).get('hub')==='writers';
if(inHub){document.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();parent.postMessage({type:'pm-writer-close',product:id},location.origin)}else if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!e.target.closest('input,textarea,button,a,summary')){e.preventDefault();parent.postMessage({type:'pm-writer-move',product:id,step:e.key==='ArrowLeft'?-1:1},location.origin)}});document.querySelector('[data-copy]').textContent='Try Now';}
document.querySelector('[data-share]').addEventListener('click',async()=>{try{if(navigator.share){await navigator.share({title:document.querySelector('h1').textContent,url:canonicalURL});return}await navigator.clipboard.writeText(canonicalURL);say('Link copied.')}catch(e){if(e.name!=='AbortError')say('Share unavailable. Copy the URL from your address bar.')}});
function saved(){try{let v=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string'):[]}catch{return []}}
function sync(){let on=saved().includes(id);fav.setAttribute('aria-pressed',String(on));fav.textContent=on?'★ Saved':'☆ Save favorite'}
fav.addEventListener('click',()=>{try{let s=new Set(saved());if(s.has(id))s.delete(id);else s.add(id);localStorage.setItem(key,JSON.stringify([...s]));sync();say(s.has(id)?'Saved to Plug My Chat favorites.':'Removed from favorites.')}catch{say('Favorites unavailable in this browser.')}});window.addEventListener('storage',e=>{if(e.key===key)sync()});sync();
