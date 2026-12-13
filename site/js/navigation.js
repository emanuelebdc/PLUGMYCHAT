(()=>{
 const media=matchMedia('(prefers-color-scheme: light)');
 let mode='auto';
 try{mode=localStorage.getItem('archivez-theme')||'auto'}catch{}
 function apply(){
  const light=mode==='light'||mode==='auto'&&media.matches;
  document.documentElement.dataset.theme=light?'light':'dark';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',light?'#f7f6ee':'#10110f');
 }
 apply();
 media.addEventListener('change',apply);
 document.addEventListener('DOMContentLoaded',()=>{
  const select=document.querySelector('#az-theme'), toggle=document.querySelector('#az-toggle'),menu=document.querySelector('#az-menu');
  select.value=mode;
  select.onchange=()=>{
   mode=select.value;
   try{localStorage.setItem('archivez-theme',mode)}catch{}
   apply();
  };
  window.addEventListener('pageshow',()=>{
   try{mode=localStorage.getItem('archivez-theme')||'auto'}catch{}
   select.value=mode;apply();
   if(toggle)open(false);
  });
  if(location.hash==='#search')document.getElementById('search')?.focus();
  if(!toggle)return;
  function open(on){
   menu.classList.toggle('open',on);
   toggle.setAttribute('aria-expanded',on);
   toggle.textContent=on?'×':'☰';
  }
  toggle.onclick=()=>open(!menu.classList.contains('open'));
  document.addEventListener('click',e=>{if(e.target!==toggle)open(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){open(false);toggle.focus()}});
 });
})();
