'use strict';
const q=id=>document.getElementById(id);
const id=document.body.dataset.portable;
const sheetQuery=new URLSearchParams(location.search),embeddedWriter=window.parent!==window&&sheetQuery.get('embed')==='collection';
if(embeddedWriter)document.documentElement.dataset.writerSheet='embedded';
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
 path.searchParams.set('display','mini');q('sheet-view-mini').href=path.pathname+path.search;
}else if(referrer&&isCatalogSubsetPath(referrer.pathname))catalogBack.href=referrer.pathname;
share.addEventListener('click',async()=>{const url=document.querySelector('link[rel="canonical"]').href;if(navigator.share){try{await navigator.share({title:document.querySelector('h1').textContent,url});return}catch(e){if(e.name==='AbortError')return}}await copy(url)});
let catalogPromise;
function loadCatalog(){
 if(!catalogPromise)catalogPromise=fetch('/catalog.json').then(r=>{if(!r.ok)throw Error('catalog');return r.json()}).catch(e=>{catalogPromise=null;throw e;});
 return catalogPromise;
}
copyButton.addEventListener('click',async()=>{markTip('copy');copyButton.disabled=true;try{if(!payload){const p=(await loadCatalog()).find(x=>x.id===id);if(!p?.prompt||p.status!=='Released')throw Error('not released');payload=p.prompt}await copy(payload)}catch{notify('Could not load the complete system. Try again or use ZIP.')}finally{copyButton.disabled=false}});
const browseKey='plugmychat-browse-order';
function browseOrder(catalog){
 const byId=new Map(catalog.map(p=>[p.id,p]));
 if(browseContext)return [...new Set(browseContext.ids)].map(x=>byId.get(x)).filter(Boolean);
 return catalog.filter(p=>p.status==='Released'&&p.webPage);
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
const surface=document.querySelector('main'), product=surface.querySelector('article');
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const canAnimate=()=>!reduce()&&typeof product.animate==='function';
let gesture,dragX=0,flight,traveling=false;
const control='a,button,summary,input,textarea,select,[contenteditable]';
function clearDrag(){dragX=0;product.style.transform='';product.style.opacity='';product.style.willChange='';}
function snapBack(){
 const x=dragX,opacity=product.style.opacity||'1';clearDrag();
 if(x&&canAnimate()){flight?.cancel();flight=product.animate([{transform:'translateX('+x+'px)',opacity},{transform:'translateX(0)',opacity:1}],{duration:155,easing:'ease-out'});}
}
function startAnimation(){
 let direction=0,rise=true;
 try{const entry=JSON.parse(sessionStorage.getItem('plugmychat-entry-motion')||'null');if(entry?.path===location.pathname){sessionStorage.removeItem('plugmychat-entry-motion');if(Date.now()-entry.at<5500){direction=Math.sign(entry.direction);rise=entry.rise!==false;}}}catch{}
 if(!canAnimate())return;
 const initial=direction?'translateX('+(direction*60)+'px)':rise?'translateY(min(21vh, 132px))':'translateY(12px)';
 flight=product.animate([{transform:initial,opacity:.35},{transform:'translate(0,0)',opacity:1}],{duration:direction?245:320,easing:'cubic-bezier(.15,.77,.25,1)'});
}
function target(direction){const anchor=direction>0?next:prev;return !anchor.hidden&&anchor.hasAttribute('href')?anchor:null;}
function go(direction,fromSwipe=false){
 if(embeddedWriter){
  if(sheetQuery.get(direction<0?'previous':'next')!=='1')return false;
  clearDrag();parent.postMessage({type:'pm-writer-move',product:id,step:direction},location.origin);return true;
 }
 const anchor=target(direction);if(!anchor||traveling)return false;
 traveling=true;if(fromSwipe)markTip('swipe');
 const url=new URL(anchor.href);
 if(url.pathname.startsWith('/portable/'))try{sessionStorage.setItem('plugmychat-entry-motion',JSON.stringify({path:url.pathname,direction,at:Date.now()}))}catch{}
 const jump=()=>browseContext?location.replace(url.href):location.assign(url.href);
 if(!canAnimate()){clearDrag();jump();return true;}
 const x=dragX;flight?.cancel();
 flight=product.animate([{transform:'translateX('+x+'px)',opacity:product.style.opacity||1},{transform:'translateX('+(-direction*105)+'px)',opacity:.3}],{duration:145,easing:'ease-in',fill:'forwards'});
 flight.finished.then(jump,jump);return true;
}
for(const [anchor,dir] of [[prev,-1],[next,1]])anchor.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!target(dir))return;e.preventDefault();go(dir);});
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||q('manual-copy').open)return;
 if(embeddedWriter&&e.key==='Escape'){e.preventDefault();parent.postMessage({type:'pm-writer-close',product:id},location.origin);return;}
 if(e.target.closest?.(control))return;
 const dir=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(dir&&go(dir)){e.preventDefault();}
});
surface.addEventListener('touchstart',e=>{
 gesture=null;if(traveling||e.touches.length!==1||e.target.closest(control)||window.getSelection()?.toString())return;
 flight?.cancel();clearDrag();const t=e.touches[0];gesture={id:t.identifier,x:t.clientX,y:t.clientY,at:Date.now(),locked:false};
},{passive:true});
surface.addEventListener('touchmove',e=>{
 if(!gesture)return;
 const t=[...e.touches].find(x=>x.identifier===gesture.id);if(e.touches.length!==1||!t){gesture=null;snapBack();return;}
 const dx=t.clientX-gesture.x,dy=t.clientY-gesture.y,x=Math.abs(dx),y=Math.abs(dy);
 if(!gesture.locked&&y>12&&y>=x){gesture=null;return;}
 if(x>10&&x>1.3*y)gesture.locked=true;
 if(gesture.locked&&!reduce()){
  dragX=Math.max(-120,Math.min(120,dx*(target(dx<0?1:-1)? .65:.23)));
  product.style.willChange='transform, opacity';product.style.transform='translateX('+dragX+'px)';product.style.opacity=String(1-Math.min(.25,Math.abs(dragX)/420));
 }
},{passive:true});
surface.addEventListener('touchend',e=>{
 if(!gesture)return;const start=gesture;gesture=null;
 const t=[...e.changedTouches].find(x=>x.identifier===start.id);
 if(!t||Date.now()-start.at>800){snapBack();return;}
 const dx=t.clientX-start.x,dy=t.clientY-start.y;
 if(Math.abs(dx)>=55&&Math.abs(dx)>=1.35*Math.abs(dy)&&go(dx<0?1:-1,true))return;
 snapBack();
},{passive:true});
surface.addEventListener('touchcancel',()=>{gesture=null;snapBack();},{passive:true});
window.addEventListener('pageshow',e=>{if(e.persisted){traveling=false;flight?.cancel();clearDrag();}});
const tipBox=q('page-guide'), tipKey='plugmychat-guide-v1';let tip=null,tipTimer=null;
function seenTips(){try{const values=JSON.parse(localStorage.getItem(tipKey)||'[]');return new Set(Array.isArray(values)?values:[])}catch{return new Set()}}
function markTip(key){
 if(!key)return;
 try{const values=seenTips();values.add(key);localStorage.setItem(tipKey,JSON.stringify([...values]))}catch{}
 if(tip===key){clearTimeout(tipTimer);tipBox.hidden=true;tip=null;}
}
q('page-guide-close').addEventListener('click',()=>{markTip(tip);copyButton.focus({preventScroll:true});});
if(!embeddedWriter)setTimeout(()=>{if(traveling||scrollY>45||q('manual-copy').open)return;const seen=seenTips();tip=!seen.has('swipe')&&(target(-1)||target(1))?'swipe':!seen.has('copy')?'copy':null;if(!tip)return;q('page-guide-text').textContent=tip==='swipe'?'Swipe left or right to browse.':'Tap Copy, then paste into your AI chat.';tipBox.hidden=false;tipTimer=setTimeout(()=>markTip(tip),10000);},1400);
if(!embeddedWriter)startAnimation();

if(q('install-page-app')){
const installButton=q('install-page-app'),installHelp=q('install-page-help');
let installPrompt,appInstalled=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function syncInstall(){
 installButton.disabled=appInstalled;
 installButton.querySelector('span').textContent=appInstalled?'App installed':'Install App';
}
function showInstallHelp(){
 const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 installHelp.textContent=apple?'In Safari, open Share, then Add to Home Screen.':'In your browser menu, choose Install app or Add to Home Screen, if available.';
 installHelp.hidden=false;
}
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;installHelp.hidden=true;syncInstall();});
window.addEventListener('appinstalled',()=>{appInstalled=true;installPrompt=null;installHelp.hidden=true;syncInstall();});
installButton.addEventListener('click',async()=>{
 if(!installPrompt){showInstallHelp();return;}
 const prompt=installPrompt;installPrompt=null;installHelp.hidden=true;
 try{await prompt.prompt();const picked=await prompt.userChoice;if(picked.outcome==='accepted'&&!appInstalled)notify('Install requested.');}
 catch{showInstallHelp();}
});
syncInstall();
}
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('/sw.js').catch(()=>{});
function startStoreMotion(){
 if(!('IntersectionObserver' in window)||!window.matchMedia('(prefers-reduced-motion: no-preference)').matches)return;
 const targets=document.querySelectorAll('.store-highlights,.store-story-scenarios>li');
 if(!targets.length)return;
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   entry.target.dataset.motion='play';
   observer.unobserve(entry.target);
  }
 },{threshold:.12});
 targets.forEach(target=>observer.observe(target));
}
startStoreMotion();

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
