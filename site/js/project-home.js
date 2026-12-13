const $=s=>document.querySelector(s);
const cards=[...document.querySelectorAll('article')], grid=$('.grid'), search=$('input');
const filters=[...document.querySelectorAll('.filters button')];
const key='plugmychat-favorites';
let category='',onlySaved=location.pathname==='/favorites/'||new URLSearchParams(location.search).get('view')==='favorites',installEvent,saved=new Set();
function restore(){
 try{ saved=new Set(JSON.parse(localStorage.getItem(key)||'[]')) }catch{}
 render();
}
function render(){
 if(!grid)return;grid.hidden=false;
 let count=0;
 const terms=search.value.toLowerCase().trim().split(/\s+/);
 for(const card of cards){
  const starred=saved.has(card.dataset.id),button=card.querySelector('button');
  button.textContent=starred?'★':'☆';
  button.setAttribute('aria-pressed',starred);
  const match=(card.textContent+' '+card.dataset.tags).toLowerCase();
  card.hidden=(category && category!==card.dataset.group)||(onlySaved&&!starred)||!terms.every(t=>match.includes(t));
  if(!card.hidden) count++;
 }
 $('#empty').hidden=count>0;
 $('output').textContent=count+' / '+cards.length;
 $('#saved span').textContent=cards.filter(c=>saved.has(c.dataset.id)).length;
 $('#saved').setAttribute('aria-pressed',onlySaved);
 for(const button of filters) button.setAttribute('aria-pressed',button.dataset.group===category);
}
filters.forEach(b=>b.onclick=()=>{category=b.dataset.group;render()});
if(grid){
search.oninput=render;
$('#saved').onclick=()=>{if(location.pathname==='/favorites/')location.href='/portablez/';else{onlySaved=!onlySaved;render()}};
$('#empty button').onclick=()=>{if(location.pathname==='/favorites/'){location.href='/portablez/';return}category=search.value='';onlySaved=false;render()};
$('.tools select').onchange=e=>{
 const order=e.target.selectedIndex,list=cards.slice();
 if(order===1)list.sort((a,b)=>a.querySelector('h2').textContent.localeCompare(b.querySelector('h2').textContent));
 if(order===2)list.reverse();
 grid.replaceChildren(...list);
};
grid.onclick=e=>{
 if(!e.target.closest('button'))return;
 const id=e.target.closest('article').dataset.id;
 if(saved.has(id))saved.delete(id);else saved.add(id);
 try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{}
 render();
};
}
window.addEventListener('pageshow',restore);
window.addEventListener('storage',restore);
restore();
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js');
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e});
$('#install').onclick=async()=>{
 if(!installEvent)return $('dialog').showModal();
 const event=installEvent;installEvent=null;await event.prompt();
};
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)$('#install').hidden=true;
window.addEventListener('appinstalled',()=>$('#install').hidden=true);
