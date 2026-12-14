(()=>{
 const media=matchMedia('(prefers-color-scheme: light)');
 let mode='auto';
 try{mode=localStorage.getItem('archivez-theme')||'auto'}catch{}
 function apply(){
  const light=mode==='light'||mode==='auto'&&media.matches;
  document.documentElement.dataset.theme=light?'light':'dark';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',light?'#faf8f3':'#171814');
 }
 apply();
 media.addEventListener('change',apply);
 document.addEventListener('DOMContentLoaded',()=>{
  const select=document.querySelector('#az-theme'), toggle=document.querySelector('#az-toggle'),disclosure=document.querySelector('#az-nav-disclosure');
  if(select){select.value=mode;select.onchange=()=>{
   mode=select.value;
   try{localStorage.setItem('archivez-theme',mode)}catch{}
   apply();
  };}
  window.addEventListener('pageshow',()=>{
   try{mode=localStorage.getItem('archivez-theme')||'auto'}catch{}
   if(select)select.value=mode;apply();
   if(disclosure)disclosure.open=false;
  });
  if(location.hash==='#search')document.getElementById('search')?.focus();
  if(!disclosure||!toggle)return;
  const panel=disclosure.querySelector('#az-menu');
  disclosure.addEventListener('toggle',()=>{
   if(disclosure.open&&panel)panel.scrollTop=0;
  });
  function closeOutside(e){
   if(disclosure.open&&!disclosure.contains(e.target))disclosure.open=false;
  }
  document.addEventListener('click',closeOutside);
  document.addEventListener('focusin',closeOutside);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&disclosure.open){disclosure.open=false;toggle.focus();e.preventDefault()}});
  disclosure.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{disclosure.open=false}));
 });
})();

document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
  e.preventDefault();
  const search=document.getElementById('search');
  if(search){
   const drawer=document.getElementById('portableDrawer');
   if(drawer?.open){document.getElementById('portableDrawerClose')?.click();setTimeout(()=>search.focus(),220);}
   else{document.querySelector('dialog[open]')?.close();search.focus();}
  }else location.assign('/catalog/?view=all#search');
 }
});
window.recordCopy=id=>fetch('/api/copy/'+id,{method:'POST',keepalive:true}).catch(()=>{});
document.addEventListener('DOMContentLoaded',()=>{
 const disk=document.querySelector('.disk');
 if(disk&&matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
  const hero=disk.closest('.hero');
  hero.onpointermove=e=>{
   const r=hero.getBoundingClientRect();
   disk.style.transform='perspective(750px) rotateY('+((e.clientX-r.left)/r.width*24-12)+'deg) rotateX('+(10-(e.clientY-r.top)/r.height*20)+'deg)';
  };
  hero.onpointerleave=()=>disk.style.transform='';
 }
 const surprise=document.getElementById('surprise');
 const recent=document.querySelector('.recent');
 const id=document.body.dataset.portable;
 const key='archivez-recent';
 let seen=[];
 try{
  seen=JSON.parse(localStorage.getItem(key)||'[]');
  if(id)localStorage.setItem(key,JSON.stringify([id,...seen.filter(x=>x!==id)].slice(0,8)));
 }catch{}
 if(surprise||recent)fetch('/index-list.json').then(r=>r.json()).then(list=>{
  if(surprise)surprise.onclick=()=>location.assign('/portable/'+list[Math.floor(Math.random()*list.length)][0]+'/');
  if(!recent)return;
  for(const item of seen){
   const row=list.find(r=>r[0]===item);
   if(!row)continue;
   const a=document.createElement('a'),img=new Image();
   img.alt='';img.src='/'+row[2];a.href='/portable/'+item+'/';a.append(img,row[1]);recent.append(a);recent.hidden=false;
  }
  recent.querySelector('button').onclick=()=>{localStorage.removeItem(key);recent.hidden=true};
 }).catch(()=>{if(surprise)surprise.hidden=true});
 if(id)fetch('/api/counts').then(r=>r.json()).then(data=>{
  const [copies,zips]=data[id]||[0,0];
  document.getElementById('stats').textContent=copies+' copies · '+zips+' ZIP requests';
 }).catch(()=>{});
});
