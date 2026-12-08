'use strict';
let catalogPromise;
const status=document.getElementById('bdc-status'),dialog=document.getElementById('bdc-sheet'),frame=document.getElementById('bdc-frame');
let timer,opener;
function announce(message){status.textContent=message;clearTimeout(timer);timer=setTimeout(()=>status.textContent='',3600);}
document.addEventListener('click',async event=>{
 const button=event.target.closest('button[data-use]');
 if(button){button.disabled=true;try{catalogPromise??=fetch('/catalog.json').then(r=>{if(!r.ok)throw Error();return r.json()});const list=await catalogPromise,p=list.find(p=>p.id===button.dataset.use);if(!p?.prompt)throw Error();await navigator.clipboard.writeText(p.prompt);announce('Copied. Paste into your AI chat.');}catch{catalogPromise=null;announce('Copy unavailable. Open the full sheet or download the ZIP.');}finally{button.disabled=false;}return;}
 const anchor=event.target.closest('a[data-sheet]');
 if(!anchor||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!dialog?.showModal)return;
 event.preventDefault();opener=anchor;document.getElementById('bdc-full-page').href=anchor.href;frame.src=anchor.href;dialog.showModal();document.getElementById('bdc-close').focus();
});
document.getElementById('bdc-close')?.addEventListener('click',()=>dialog.close());
dialog?.addEventListener('close',()=>{frame.removeAttribute('src');opener?.focus();});
frame?.addEventListener('load',()=>{try{for(const element of frame.contentDocument.querySelectorAll('.pm-dock,.catalog-head'))element.hidden=true;}catch{}});
