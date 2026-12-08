'use strict';
const status=document.getElementById('bdc-status'),dialog=document.getElementById('bdc-sheet'),frame=document.getElementById('bdc-frame'),closeButton=document.getElementById('bdc-close'),full=document.getElementById('bdc-full-page'),key='plugmychat-favorites';
const initial=location.href;let opener,timer,active=false;
const catalogPromise=fetch('/catalog.json').then(r=>{if(!r.ok)throw Error();return r.json()}).catch(()=>null);
function announce(message){status.textContent=message;clearTimeout(timer);timer=setTimeout(()=>status.textContent='',3600);}
function saved(){try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}}
function sync(){let ids=saved();document.querySelectorAll('[data-favorite]').forEach(b=>{let on=ids.includes(b.dataset.favorite);b.setAttribute('aria-pressed',String(on));b.textContent=on?'★':'☆'})}
function show(url,record=true){if(!dialog?.showModal){location.href=url;return}if(record){if(active)history.replaceState({writerSheet:url},'',url);else history.pushState({writerSheet:url},'',url)}active=true;full.href=url;if(!dialog.open){dialog.showModal();closeButton.focus()}if(frame.contentWindow&&frame.src)frame.contentWindow.location.replace(url);else frame.src=url;}
function hide(){active=false;if(dialog.open)dialog.close();frame.removeAttribute('src');opener?.focus({preventScroll:true});sync()}
function requestClose(){if(active&&history.state?.writerSheet){history.back()}else hide()}
closeButton?.addEventListener('click',requestClose);dialog?.addEventListener('cancel',e=>{e.preventDefault();requestClose()});
window.addEventListener('popstate',e=>{if(e.state?.writerSheet)show(e.state.writerSheet,false);else hide()});
frame?.addEventListener('load',()=>{try{let doc=frame.contentDocument;if(!active||!doc.body?.classList.contains('bps'))return;doc.body.classList.add('bps-embedded');doc.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();requestClose()}});doc.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.hasAttribute('download')||a.target==='_blank'||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;let u=new URL(a.href);if(u.origin!==location.origin)return;if(u.pathname.startsWith('/portable/')){e.preventDefault();show(u.href)}else{e.preventDefault();if(u.pathname==='/collections/for-writers/catalog/')requestClose();else location.href=u.href}})}catch{}});
document.addEventListener('click',async e=>{const use=e.target.closest('button[data-use]'),fav=e.target.closest('button[data-favorite]'),a=e.target.closest('a[data-sheet]');
 if(use){const list=await catalogPromise,p=list?.find(p=>p.id===use.dataset.use);if(!p?.prompt){announce('Open the full sheet to copy manually.');return}try{await navigator.clipboard.writeText(p.prompt);announce('Copied. Paste into your AI chat.')}catch{announce('Clipboard unavailable. Open the sheet to copy manually.')}return}
 if(fav){try{let set=new Set(saved());set.has(fav.dataset.favorite)?set.delete(fav.dataset.favorite):set.add(fav.dataset.favorite);localStorage.setItem(key,JSON.stringify([...set]));sync()}catch{announce('Favorites unavailable.')}return}
 if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();opener=a;show(a.href)}
});
const search=document.getElementById('bdc-search');search?.addEventListener('input',()=>{let q=search.value.trim().toLowerCase(),n=0;document.querySelectorAll('.bdc-product').forEach(el=>{el.hidden=!el.dataset.search.includes(q);if(!el.hidden)n++});document.querySelectorAll('.bdc-stage').forEach(el=>el.hidden=!el.querySelector('.bdc-product:not([hidden])'));document.getElementById('bdc-results').textContent=n+' results'});
window.addEventListener('storage',sync);sync();