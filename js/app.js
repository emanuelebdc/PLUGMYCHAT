'use strict';
const $=id=>document.getElementById(id);
const types=['All products','Plugins','Skills','Prompts','Portable Systems','Agents','Bundles'];
let products=[],active='All products',filtered=[],selected=-1,page=1,deferredInstall=null;const limit=20;let view='list';try{if(localStorage.getItem('plugmychat-view')==='grid')view='grid'}catch{}
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
function safeURL(value){try{const u=new URL(value,location.href);return ['http:','https:'].includes(u.protocol)?u.href:null}catch{return null}}
function filters(){ $('filters').replaceChildren(...types.map(t=>{const b=make('button','filter',t);b.type='button';b.setAttribute('aria-pressed',String(t===active));b.onclick=()=>{active=t;page=1;filters();render()};return b}))}
function render(){const q=$('search').value.toLowerCase().trim();filtered=products.filter(p=>(active===types[0]||p.type===active)&&[p.name,p.type,p.description,...p.features].join(' ').toLowerCase().includes(q));$('count').textContent=filtered.length;const cards=filtered.slice((page-1)*limit,page*limit).map((p,i)=>{const b=make('button','product-tile');const img=make('img');img.src=safeURL(p.cover)||'';img.alt='';img.loading='lazy';const info=make('div','tile-info');info.append(make('strong','',p.name),make('span','tile-claim',p.claim||''),make('small','',p.type+' · '+(p.status==='Released'?'Free':'Preview')));if(view==='grid')b.append(img);b.append(info,make('span','tile-arrow','→'));b.onclick=()=>show((page-1)*limit+i);return b});$('grid').replaceChildren(...(cards.length?cards:[make('p','empty-search-state','No products found.')]));const total=Math.ceil(filtered.length/limit);$('pages').replaceChildren();if(total>1){for(let i=1;i<=total;i++){const b=make('button','page-btn'+(page===i?' active':''),i);b.setAttribute('aria-label','Page '+i);b.onclick=()=>{page=i;render();window.scrollTo(0,0)};$('pages').append(b)}}}
function fillList(id,arr){$(id).replaceChildren(...arr.map(x=>make('li','',x)))}
let toastTimer;function notify(msg){if($('detail').open){const t=$('productToast');clearTimeout(toastTimer);t.textContent=msg;t.hidden=false;toastTimer=setTimeout(()=>t.hidden=true,3000);return}const e=make('div','swiss-toast',msg);$('toast').replaceChildren(e);setTimeout(()=>e.remove(),3000)}
async function copy(txt){try{await navigator.clipboard.writeText(txt);notify('Copied to clipboard')}catch{window.prompt('Copy this text:',txt)}}
const icons={download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',copy:'<rect x="8" y="3" width="13" height="14" rx="2"/><rect x="3" y="8" width="13" height="13" rx="2"/>',source:'<path d="M8 6 2 12l6 6m8-12 6 6-6 6M14 4l-4 16"/>',share:'<circle cx="18" cy="4" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="20" r="3"/><path d="m8.6 10.4 6.8-4.8M8.6 13.6l6.8 4.8"/>'};
function action(key,label,href,handler,disabled=false){const el=make(href?'a':'button','product-action'+(key==='download'?' primary':''));el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[key]+'</svg>';el.append(make('span','',label));if(href){el.href=href;if(key==='source'){el.target='_blank';el.rel='noopener noreferrer'}if(key==='download')el.download=''}else{el.type='button';el.disabled=disabled;el.onclick=handler;if(disabled)el.title='Not available for this product'}return el}
const inventoryIcons={"info":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v6m0-10h.01\"/>","package":"<path d=\"M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4m-9 4v10M7.5 5l9 4\"/>","faq":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01\"/>","skill":"<path d=\"M3 3h7a2 2 0 1 0 4 0h7v7a2 2 0 1 0 0 4v7h-7a2 2 0 1 0-4 0H3v-7a2 2 0 1 0 0-4z\"/>","prompt":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"m7 9 3 3-3 3m6 0h4\"/>","guide":"<path d=\"M4 4h7a3 3 0 0 1 3 3v14a3 3 0 0 0-3-3H4zm16 0h-3a3 3 0 0 0-3 3v14a3 3 0 0 1 3-3h3z\"/>","template":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 9h18M10 9v11\"/>","script":"<path d=\"m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16\"/>","demo":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"m10 8 6 4-6 4z\"/>","agent":"<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21v-2a8 8 0 0 1 16 0v2\"/>","asset":"<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><circle cx=\"8\" cy=\"8\" r=\"1.5\"/><path d=\"m3 17 6-6 4 4 3-3 5 5\"/>","document":"<path d=\"M5 3h9l5 5v13H5zM14 3v5h5M8 12h8m-8 4h8\"/>","plugin":"<path d=\"M8 3v6m8-6v6M5 9h14v3a7 7 0 0 1-7 7v3m-7-10a7 7 0 0 0 7 7\"/>"};
function inventoryIcon(key){const wrap=make('span','inventory-icon-wrap');const path=Object.prototype.hasOwnProperty.call(inventoryIcons,key)?inventoryIcons[key]:inventoryIcons.document;wrap.innerHTML='<svg class="inventory-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+path+'</svg>';return wrap;}
function showContents(p){for(const id of ['productOverview','productContents','productFAQ'])$(id).open=false;const overview=Array.isArray(p.overview)?p.overview:[],rows=Array.isArray(p.contents)?p.contents:[],faq=Array.isArray(p.faq)?p.faq:[];$('overviewBody').replaceChildren(...overview.map(group=>{const e=make('section','overview-group'),list=make('ul');if(group.title==='What it is'&&group.items.length===1){e.append(make('p','overview-definition',group.items[0]));}else{e.append(make('h3','',group.title));list.append(...group.items.map(item=>make('li','',item)));e.append(list);}return e;}));$('contentsRows').replaceChildren(...rows.map(r=>{const li=make('li','inventory-row'),label=make('div','inventory-label');label.append(make('strong','',r.name),make('span','inventory-detail',r.description));li.append(inventoryIcon(r.icon),label);return li;}));$('faqBody').replaceChildren(...faq.map(r=>{const li=make('li','faq-row');li.append(make('strong','',r.name),make('p','',r.description));return li;}));}
function runAction(p,released){if(!released||!p.prompt)return action('copy','Copy & Run',null,null,true);const url=new URL('https://chatgpt.com/');url.searchParams.set('q',p.prompt);const el=action('copy','Copy & Run',url.href);el.target='_blank';el.rel='noopener noreferrer';el.title='Open ChatGPT with activation command; command also copied when permitted';el.addEventListener('click',()=>{if(navigator.clipboard?.writeText)navigator.clipboard.writeText(p.prompt).catch(()=>{});});el.addEventListener('contextmenu',()=>{if(navigator.clipboard?.writeText)navigator.clipboard.writeText(p.prompt).catch(()=>{});});return el;}
function showCopyFallback(p,released){let b=$('copyCommandOnly');if(!b){b=make('button','copy-command-only','Copy activation command only');b.id='copyCommandOnly';b.type='button';$('faqBody').after(b);}b.hidden=!released||!p.prompt;b.onclick=()=>copy(p.prompt);}
function show(i){if(i<0||i>=filtered.length)return;selected=i;const p=filtered[i],released=p.status==='Released';$('cover').src=safeURL(p.cover)||'';$('cover').alt=p.name+' cover';$('productTitle').textContent=p.name;$('claim').textContent=p.claim||'';$('description').textContent=p.description;showContents(p);showCopyFallback(p,released);$('price').textContent=released?'FREE':'PREVIEW';$('price').classList.toggle('is-preview',!released);const typeLabels={'Plugins':['plugin','Plugin'],'Skills':['skill','Skill'],'Prompts':['prompt','Prompt'],'Portable Systems':['package','Portable AI System'],'Agents':['agent','AI Agent'],'Bundles':['package','Bundle']};const [typeIcon,typeLabel]=typeLabels[p.type]||['document',p.type];$('productType').replaceChildren(inventoryIcon(typeIcon),make('span','',typeLabel));$('meta').replaceChildren(...[p.type==='Portable Systems'?'Portable AI System':p.type,p.version?'v'+p.version:'',p.format,p.language].filter(Boolean).map(s=>make('span','product-spec',s)));$('rights').textContent=p.rights||'';$('position').textContent=(i+1)+' / '+filtered.length;$('prev').disabled=i===0;$('next').disabled=i===filtered.length-1;const a=$('actions');const download=released&&p.links?.download?safeURL(p.links.download):null;const source=safeURL(p.links?.source||'https://github.com/emanuelebdc/PLUGMYCHAT/tree/main/products/'+p.id);const url=new URL('#'+encodeURIComponent(p.id),location.href);url.search='';a.replaceChildren(action('download','Download',download,null,!download),runAction(p,released),action('source','GitHub',source,null,!source),action('share','Share',null,async()=>{if(navigator.share){try{await navigator.share({title:p.name,text:p.description,url:url.href});return}catch(e){if(e.name==='AbortError')return}}await copy(url.href)}));history.replaceState(null,'','#'+encodeURIComponent(p.id));if(!$('detail').open)$('detail').showModal();$('detail').querySelector('.product-scroll').scrollTop=0}
function setView(v){view=v;try{localStorage.setItem('plugmychat-view',v)}catch{}$('grid').classList.toggle('catalog-list',v==='list');$('grid').classList.toggle('catalog-cards',v==='grid');$('listView').setAttribute('aria-pressed',String(v==='list'));$('gridView').setAttribute('aria-pressed',String(v==='grid'));render()}$('listView').onclick=()=>setView('list');$('gridView').onclick=()=>setView('grid');
$('search').oninput=()=>{page=1;render()};$('prev').onclick=()=>show(selected-1);$('next').onclick=()=>show(selected+1);$('close').onclick=()=>$('detail').close();$('detail').addEventListener('close',()=>history.replaceState(null,'',location.pathname+location.search));$('detail').addEventListener('click',e=>{if(e.target===$('detail'))$('detail').close()});$('detail').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(selected-1);if(e.key==='ArrowRight')show(selected+1)});$('menuOpen').onclick=()=>$('menu').showModal();$('menuClose').onclick=()=>$('menu').close();$('menu').addEventListener('click',e=>{if(e.target===$('menu'))$('menu').close()});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e});$('install').onclick=async()=>{if(deferredInstall){await deferredInstall.prompt();deferredInstall=null}else{$('installHelp').hidden=false;$('installHelp').textContent='Use your browser’s Install app or Add to Home Screen option, if available.'}};if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(e=>console.warn('PWA registration failed',e));

// Touch navigation: one finger, intentional horizontal movement, no wrapping.
function swipeDirection(dx,dy,elapsed){
  if(elapsed>1000||Math.abs(dx)<64||Math.abs(dx)<1.6*Math.abs(dy))return 0;
  return dx<0?1:-1;
}
function installProductSwipe(){
  const scroll=$('detail').querySelector('.product-scroll');
  let gesture=null,suppressClickUntil=0;
  const interactive='a,button,input,textarea,select,summary,[contenteditable="true"],[role="button"]';
  scroll.addEventListener('touchstart',e=>{
    gesture=null;
    if(e.touches.length!==1||e.target.closest(interactive))return;
    if(window.getSelection()?.toString())return;
    const t=e.touches[0];
    if(t.clientX<24||t.clientX>window.innerWidth-24)return;
    gesture={id:t.identifier,x:t.clientX,y:t.clientY,time:performance.now(),index:selected};
  },{passive:true});
  scroll.addEventListener('touchmove',e=>{
    if(!gesture)return;
    if(e.touches.length!==1){gesture=null;return;}
    const t=e.touches[0];
    if(t.identifier!==gesture.id){gesture=null;return;}
    const dx=t.clientX-gesture.x,dy=t.clientY-gesture.y;
    if(Math.abs(dy)>18&&Math.abs(dy)>Math.abs(dx)){gesture=null;return;}
  },{passive:true});
  scroll.addEventListener('touchcancel',()=>{gesture=null;},{passive:true});
  scroll.addEventListener('touchend',e=>{
    const g=gesture;gesture=null;
    if(!g||e.touches.length||!$('detail').open||g.index!==selected||window.getSelection()?.toString())return;
    const t=Array.from(e.changedTouches).find(t=>t.identifier===g.id);
    if(!t)return;
    const delta=swipeDirection(t.clientX-g.x,t.clientY-g.y,performance.now()-g.time);
    if(!delta)return;
    const next=selected+delta;
    if(next<0||next>=filtered.length)return;
    suppressClickUntil=performance.now()+350;
    show(next);
  },{passive:true});
  scroll.addEventListener('click',e=>{if(performance.now()<suppressClickUntil){e.preventDefault();e.stopImmediatePropagation();}},true);
}
installProductSwipe();

async function start(){try{const r=await fetch('./catalog.json');if(!r.ok)throw Error('Catalog unavailable');products=await r.json();filters();setView(view);const slug=decodeURIComponent(location.hash.slice(1));const i=filtered.findIndex(p=>p.id===slug);if(i>=0)show(i)}catch(e){$('grid').textContent='Unable to load catalog. Serve the app over HTTP(S) and reload.';console.error(e)}}start();