(()=>{
'use strict';
const by=id=>document.getElementById(id);
const query=by('query'), form=by('searchForm'), suggestions=by('suggestions'), menu=by('panel'), hero=by('hero');
const selectors=[...document.querySelectorAll('[data-menu]')];
const live='https://plugmychat.emagumroad.workers.dev/';
const mission=[
  ['anti-fuffa','Challenge the assumptions behind your idea.'],
  ['source-fidelity','Check which claims the sources actually support.'],
  ['quality-gate','Review blockers and decide whether to test, revise or stop.']
];
const aliases={
  'source-fidelity':'controllare le fonti controlla fonti verificare le fonti verifica citazioni fact check source validation',
  'quality-gate':'controllo qualita prima di pubblicare consegna quality review',
  'anti-fuffa':'validare un idea mercato testare idee prima di costruire',
  'quiz-factory':'quiz lezione docenti insegnanti esercizi'
};
const stop=new Set(['a','the','for','to','my','il','lo','la','le','gli','un','una','di','come','per','and','e']);
function norm(s){return String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();}
const esc=s=>String(s??'');
const make=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e};
const section=()=>/^#(?:catalog|filters)$/.test(location.hash)?'catalog':'home';
let current=section();
const favoriteKey='pmc-preview-favorites-v1';
let favorites=new Set();
try{const stored=JSON.parse(localStorage.getItem(favoriteKey)||'[]');if(Array.isArray(stored))favorites=new Set(stored.filter(id=>typeof id==='string'));}catch{}
const state={items:[],groups:{},menu:'',facet:{},mode:'idle',active:-1,shown:[],ready:false};
let doneSet=new Set(), decision='';
const decisionKey='pmc-preview-mission-kill-bad-idea-verdict-v1';
try{decision=localStorage.getItem(decisionKey)||'';}catch{}
try{const saved=JSON.parse(localStorage.getItem('pmc-preview-mission-kill-bad-idea-v1')||'[]');if(Array.isArray(saved))doneSet=new Set(saved.filter(id=>mission.some(x=>x[0]===id)));}catch{}
function detail(p){return new URL('portable/'+p.id+'/',live).href;}
function base(){
  return state.items.filter(p=>(!state.facet.audiences||p.audiences.includes(state.facet.audiences))&&(!state.facet.categories||p.purpose===state.facet.categories));
}
function score(p,raw){
  const words=raw.split(' ').filter(x=>!stop.has(x));if(!words.length)return 0;
  let points=0, matched=0;
  const name=norm(p.name), extra=norm([p.claim,p.summary,...p.keywords,aliases[p.id]].join(' '));
  for(const word of words){
    if(name.split(' ').some(x=>x.startsWith(word))){points+=7;matched++;}
    else if(extra.split(' ').some(x=>x.startsWith(word))){points+=3;matched++;}
  }
  if(matched!==words.length)return 0;
  return points+(name.includes(raw)?20:0)+(norm(aliases[p.id]).includes(raw)?12:0);
}
function matched(){const raw=norm(query.value);if(!raw)return base();return base().map(p=>[p,score(p,raw)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]||a[0].name.localeCompare(b[0].name)).map(x=>x[0]);}
function status(s){by('message').textContent=s;by('message').hidden=!s;}
function hideSuggestions(){suggestions.hidden=true;query.setAttribute('aria-expanded','false');query.removeAttribute('aria-activedescendant');state.active=-1;}
function active(n){
  if(!state.shown.length)return;
  state.active=(n+state.shown.length)%state.shown.length;
  [...suggestions.children].forEach((el,i)=>el.setAttribute('aria-selected',String(i===state.active)));
  query.setAttribute('aria-activedescendant','suggestion-'+state.active);
}
function resultCard(p){
  const link=make('a',null,'mini');link.href=detail(p);const image=make('img',null,'mini-img');image.alt='';image.loading='lazy';
  if(/^products\/[a-z0-9-]+\/[a-z0-9._-]+$/i.test(p.cover))image.src=new URL(p.cover,live).href;
  const box=make('div');box.append(make('strong',p.name.split(' · ')[0]),make('small',p.claim||p.summary));
  link.append(image,box);
  const wrap=make('div',null,'mini-wrap');
  const star=make('button',favorites.has(p.id)?'★':'☆','star');star.type='button';star.dataset.favorite=p.id;
  star.setAttribute('aria-label','Favorite: '+p.name);star.setAttribute('aria-pressed',String(favorites.has(p.id)));
  star.addEventListener('click',()=>{
    const save=!favorites.has(p.id);
    if(save)favorites.add(p.id);else favorites.delete(p.id);
    try{localStorage.setItem(favoriteKey,JSON.stringify([...favorites]));}catch{}
    for(const b of document.querySelectorAll('[data-favorite="'+p.id+'"]')){
      b.textContent=save?'★':'☆';b.setAttribute('aria-pressed',String(save));
    }
    const inFavorites=by('favoriteGrid').contains(star);
    showFavorites();
    if(inFavorites)(by('favoriteGrid').querySelector('.star')||by('favoritesTitle')).focus({preventScroll:true});
    by('favoriteNotice').textContent=save?'Saved '+p.name:'Removed '+p.name+' from Favorites';
  });
  wrap.append(link,star);return wrap;
}
function showFavorites(){
  const show=current==='home'&&state.ready&&state.mode!=='results';
  by('favorites').hidden=!show;
  if(!show)return;
  const list=[...favorites].reverse().map(id=>state.items.find(p=>p.id===id)).filter(Boolean);
  by('favoritesEmpty').hidden=!!list.length;
  by('favoriteGrid').replaceChildren(...list.map(resultCard));
}
function catalogList(){
  const order=by('catalogOrder').value;
  const list=base().slice().sort((a,b)=>(order==='new'?(b.published||'').localeCompare(a.published||'')||b.number-a.number:0)||a.name.localeCompare(b.name));
  const target=by('grid');target.replaceChildren();by('results').hidden=false;
  const groups=[state.groups.categories?.[state.facet.categories]?.label,state.groups.audiences?.[state.facet.audiences]?.label].filter(Boolean);
  by('resultsTitle').textContent=(groups.length?groups.join(' · ')+' · ':'')+list.length+(list.length===1?' Portable':' Portables');
  by('reset').hidden=!Object.keys(state.facet).length;
  if(order==='group'){
    const buckets=new Map();
    for(const p of list){const key=p.purpose||'uncategorized';if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(p);}
    for(const key of new Set([...Object.keys(state.groups.categories),...buckets.keys()])){
      if(!buckets.has(key))continue;
      const entries=buckets.get(key);
      const group=make('section',null,'catalog-group'),grid=make('div',null,'grid');group.append(make('h3',(state.groups.categories[key]?.label||'Other')+' · '+entries.length),grid);grid.append(...entries.map(resultCard));target.append(group);
    }
  }else target.append(...list.map(resultCard));
  status(list.length?'':'No Portables match these filters.');
}
function results(){
  hideSuggestions();by('quest').hidden=true;
  by('reset').hidden=false;
  const list=matched();by('results').hidden=false;by('grid').replaceChildren(...list.map(resultCard));
  const labels=[state.groups.audiences?.[state.facet.audiences]?.label,state.groups.categories?.[state.facet.categories]?.label].filter(Boolean);
  by('resultsTitle').textContent=labels.length?labels.join(' · ')+' ('+list.length+')':list.length+(list.length===1?' result':' results');
  status(list.length?'':'No match. Try a different phrase or reset the filters.');
}
function updateButtons(){
 for(const button of selectors){const k=button.dataset.menu;const label={audiences:'By Audience',categories:'By Category',collections:'Collections'}[k];
  button.textContent=state.facet[k]?state.groups[k]?.[state.facet[k]]?.label||label:label;button.setAttribute('aria-expanded',String(state.menu===k));
 }
}
function toggleMenu(name){
  state.menu=state.menu===name?'':name;
  hideSuggestions();menu.replaceChildren();menu.hidden=!state.menu;updateButtons();
  if(!state.menu)return;
  const heading=make('h2',name==='audiences'?'Choose an audience':name==='categories'?'Choose a category':'Missions');menu.append(heading);
  const add=(title,desc,run)=>{const b=make('button',title,'option');b.type='button';if(desc)b.append(make('span',desc));b.addEventListener('click',run);menu.append(b);};
  if(name==='collections'){
    add('Kill a Bad Idea','Three Portables, one decision.',()=>{toggleMenu(name);showMission();});return;
  }
  for(const [id,g] of Object.entries(state.groups[name]||{})){
    const count=state.items.filter(p=>name==='audiences'?p.audiences.includes(id):p.purpose===id).length;
    if(count)add(g.label+' ('+count+')',g.description||'',()=>{state.facet[name]=id;state.mode='results';toggleMenu(name);render();});
  }
  if(state.facet[name])add('Clear this filter','',()=>{delete state.facet[name];state.mode=query.value.trim()||Object.keys(state.facet).length?'results':'idle';toggleMenu(name);render();});
}
function showMission(){
  state.mode='quest';hideSuggestions();by('results').hidden=true;by('quest').hidden=false;hero.classList.add('active');status('');
  const list=by('steps');list.replaceChildren();
  for(const [index,[id,summary]] of mission.entries()){
    const p=state.items.find(i=>i.id===id);if(!p)continue;
    const li=make('li');li.dataset.step=id;
    const cb=document.createElement('input');cb.type='checkbox';cb.checked=doneSet.has(id);cb.setAttribute('aria-label','Mark '+p.name.split(' · ')[0]+' complete');
    cb.addEventListener('change',()=>{if(cb.checked)doneSet.add(id);else doneSet.delete(id);try{localStorage.setItem('pmc-preview-mission-kill-bad-idea-v1',JSON.stringify([...doneSet]));}catch{}renderProgress();});
    const text=make('div'), anchor=make('a',(index+1)+'. '+p.name.split(' · ')[0]);anchor.href=detail(p);text.append(anchor,make('small',summary));
    const label=make('label',null,'check-step');label.append(cb,make('span','Done'));li.append(text,label);list.append(li);
  }
  renderProgress();
}
function renderProgress(){
 const all=doneSet.size===mission.length;
 by('progress').textContent=doneSet.size+' of 3 steps complete';
 [...by('missionMeter').children].forEach((el,i)=>el.classList.toggle('on',i<doneSet.size));
 for(const li of by('steps').children)li.classList.toggle('done',doneSet.has(li.dataset.step));
 by('verdict').hidden=!all;
 const result=by('decisionResult');
 const label={test:'Run one small test before building.',revise:'Revise the weak assumption, then retest.',drop:'Park the idea and keep what you learned.'}[decision];
 result.hidden=!all||!label;
 result.textContent=label?'Mission complete. Next move: '+label:'';
 for(const btn of by('verdict').querySelectorAll('[data-choice]'))btn.setAttribute('aria-pressed',String(btn.dataset.choice===decision));
}
for(const btn of by('verdict').querySelectorAll('[data-choice]'))btn.addEventListener('click',()=>{
 if(doneSet.size!==mission.length)return;
 decision=btn.dataset.choice;
 try{localStorage.setItem(decisionKey,decision);}catch{}
 renderProgress();
});
function render(){
  const q=query.value.trim();by('clear').hidden=!q;
  hero.classList.toggle('active',!!q||state.mode!=='idle'||!!state.menu);
  by('quest').hidden=state.mode!=='quest';by('results').hidden=state.mode!=='results';hideSuggestions();
  showFavorites();
  if(!state.ready){status('Loading catalog…');return;}
  if(current==='catalog'){if(state.mode==='quest')return;catalogList();return;}
  if(state.mode==='results'){results();return;}
  if(state.mode==='quest')return;
  status('');
  if(!q||norm(q).length<2||state.menu)return;
  state.shown=matched().slice(0,5);
  suggestions.replaceChildren();
  if(!state.shown.length){status('No suggestion yet. Try a different phrase.');return;}
  for(const [index,p] of state.shown.entries()){
    const item=make('li');item.id='suggestion-'+index;item.setAttribute('role','option');item.setAttribute('aria-selected','false');
    item.append(make('strong',p.name.split(' · ')[0]),make('small',p.claim||p.summary));
    item.addEventListener('mousedown',e=>e.preventDefault());item.addEventListener('click',()=>location.assign(detail(p)));suggestions.append(item);
  }
  suggestions.hidden=false;query.setAttribute('aria-expanded','true');
}
function reset(){query.value='';state.facet={};state.mode='idle';if(state.menu)toggleMenu(state.menu);updateButtons();render();(current==='home'?query:by('catalogOrder')).focus();}
const onboardingKey='pmc-search-onboarding-v1';
const ob=by('onboard');
let answers={}, step=0;
const goals={research:'Check sources or compare evidence',business:'Test an idea or make a decision',design:'Write prompts or build an assistant',workflow:'Improve a workflow or check quality',learning:'Create content or teach something'};
function questions(){
 return [
  ['Who are you using AI as?','Pick the closest fit. You can change this anytime.',[...Object.entries(state.groups.audiences).map(([v,o])=>[v,o.label]),['any','Just exploring']]],
  ['What do you want to get done?','Choose the job you want to start with.',Object.entries(goals)],
  ['How do you want to start?','You can come back to the full catalog anytime.',[['tool','Give me one tool'],['path','Show me a short path']]]
 ];
}
function config(){
 try {const value=JSON.parse(localStorage.getItem(onboardingKey)||'null');return value&&typeof value==='object'?value:null;}catch{return null;}
}
function saveOnboard(value){try{localStorage.setItem(onboardingKey,JSON.stringify(value));}catch{}}
function drawQuestion(){
 const [question,description,opts]=questions()[step];
 by('obStep').textContent='Get started · '+(step+1)+' / 3';
 by('obQuestion').textContent=question;by('obDesc').textContent=description;by('obBack').hidden=!step;
 by('obOptions').replaceChildren(...opts.map(([key,label])=>{
   const b=make('button',label);b.type='button';b.dataset.answer=key;b.setAttribute('aria-pressed',String(answers[step]===key));
   b.addEventListener('click',()=>{answers[step]=key;if(step<2){step++;drawQuestion();return;}saveOnboard({answers});ob.close();showPicks(answers);});return b;
 }));
 by('obQuestion').focus();
}
function launchOnboarding(){
 if(!state.ready||ob.open)return;
 answers={...(config()?.answers||{})};step=0;ob.showModal();drawQuestion();
}
function skipOnboarding(){
 if(!config()?.answers)saveOnboard({skipped:true});ob.close();by('startGuide').focus({preventScroll:true});
}
function hidePicks(){by('onboardResult').hidden=true;}
function showPicks(values){
 const audience=values[0],goal=values[1],path=values[2]==='path';
 const pool=state.items.filter(p=>p.purpose===goal);
 const ranked=(pool.length?pool:state.items).slice().sort((a,b)=>Number(b.audiences.includes(audience))-Number(a.audiences.includes(audience)));
 const visible=ranked.slice(0,path?3:1);
 if(!visible.length){status('No recommendation available. Try searching the catalog.');return;}
 if(state.menu)toggleMenu(state.menu);state.mode='idle';query.value='';state.facet={};updateButtons();render();
 by('picksTitle').textContent=path?'Your starting path':'Your first Portable';
 by('pickContext').textContent=goals[goal]||'A starting point to explore the catalog.';
 by('picks').replaceChildren(...visible.map(resultCard));
 by('pickMission').hidden=!(path&&goal==='business'&&mission.every(([id])=>state.items.some(p=>p.id===id)));
 by('onboardResult').hidden=false;hero.classList.add('active');by('picksTitle').focus({preventScroll:true});
}
by('startGuide').addEventListener('click',launchOnboarding);
by('obSkip').addEventListener('click',skipOnboarding);
ob.addEventListener('cancel',e=>{e.preventDefault();skipOnboarding();});
by('obBack').addEventListener('click',()=>{step--;drawQuestion();});
by('closePicks').addEventListener('click',()=>{hidePicks();render();by('startGuide').focus({preventScroll:true});});
by('pickMission').addEventListener('click',()=>{hidePicks();showMission();by('closeQuest').focus();});

query.addEventListener('input',()=>{hidePicks();if(state.menu)toggleMenu(state.menu);state.mode=query.value.trim()?'suggest':(Object.keys(state.facet).length?'results':'idle');render();});
query.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(!suggestions.hidden){e.preventDefault();hideSuggestions();}return;}
 if(!suggestions.hidden && (e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();active(state.active<0?(e.key==='ArrowDown'?0:state.shown.length-1):state.active+(e.key==='ArrowDown'?1:-1));}
});
form.addEventListener('submit',e=>{e.preventDefault();if(!state.ready||!query.value.trim())return;if(state.active>=0&&!suggestions.hidden){location.assign(detail(state.shown[state.active]));return;}if(state.menu)toggleMenu(state.menu);state.mode='results';render();});
selectors.forEach(btn=>btn.addEventListener('click',()=>{hidePicks();if(state.ready)toggleMenu(btn.dataset.menu);}));
by('reset').addEventListener('click',reset);by('clear').addEventListener('click',reset);
by('closeQuest').addEventListener('click',()=>{state.mode='idle';render();by('openMission').focus();});
by('openMission').addEventListener('click',()=>{if(!state.ready)return;hidePicks();showMission();by('closeQuest').focus();});
by('catalogOrder').addEventListener('change',()=>{hidePicks();state.mode='idle';render();});
let catalogFacet={}, homeQuery='',homeMode='idle';
function syncView(focus){
  const next=section();
  if(next!==current){
    if(current==='home'){homeQuery=query.value;homeMode=state.mode==='results'?'results':'idle';}
    else catalogFacet=state.facet;
    if(state.menu)toggleMenu(state.menu);hidePicks();
    current=next;
    state.mode=current==='home'?homeMode:'idle';
    state.facet=current==='catalog'?catalogFacet:{};
    query.value=current==='home'?homeQuery:'';
    updateButtons();
  }
  if(location.hash==='#favorites'){query.value='';state.mode='idle';hidePicks();}
  hero.hidden=current!=='home';
  by('navCatalog').hidden=current==='catalog';
  by('catalogControls').hidden=current!=='catalog';
  by('extras').hidden=current!=='catalog';
  for(const name of ['Home','Favorites','Filters']){
    const selected={Home:current==='home'&&location.hash!=='#favorites',Favorites:location.hash==='#favorites',Filters:location.hash==='#filters'}[name];
    if(selected)by('dock'+name).setAttribute('aria-current','location');else by('dock'+name).removeAttribute('aria-current');
  }
  render();
  if(focus){
    if(location.hash==='#favorites'&&state.ready){by('favoritesTitle').focus();by('favoritesTitle').scrollIntoView({block:'start'});}
    else if(location.hash==='#filters'){by('catalogOrder').focus({preventScroll:true});window.scrollTo(0,0);}
    else{(current==='home'?by('homeTitle'):by('catalogTitle')).focus({preventScroll:true});window.scrollTo(0,0);}
  }
}
function go(hash){if(location.hash===hash)syncView(true);else location.hash=hash;}
by('dockHome').addEventListener('click',()=>go('#home'));
by('dockFavorites').addEventListener('click',()=>go('#favorites'));
by('dockFilters').addEventListener('click',()=>go('#filters'));
const about=by('aboutDialog');
by('dockAbout').addEventListener('click',()=>{about.showModal();by('aboutTitle').focus();});
by('closeAbout').addEventListener('click',()=>about.close());
about.addEventListener('close',()=>by('dockAbout').focus());
window.addEventListener('hashchange',()=>syncView(true));
const intro=by('introSlides');
const slides=[
 ['Find','Start with a task.','Search for what you want to get done. Plug My Chat suggests Portables as you type.'],
 ['Keep','Make it yours.','Copy the workflow into your AI chat or download the ZIP to keep a local copy.'],
 ['Explore','Take a challenge.','Follow a short mission under Guided discovery in the Catalog. Try the steps and decide what to do next.']
];
let slide=0,startSwipe=null;
const reduceSlideMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let slideAnimations=[];
function cancelSlideMotion(){for(const animation of slideAnimations)animation.cancel();slideAnimations=[];}
function animateSlide(direction){
 cancelSlideMotion();
 if(reduceSlideMotion.matches || typeof by('slideTitle').animate!=='function')return;
 const initial=direction===0;
 const sign=direction<0?-1:1;
 const glitchFree=[['slideKicker',180,0,9,.68],['slideTitle',400,26,38,.22],['slideText',330,98,22,.48]];
 for(const [id,duration,delay,shift,opacity] of glitchFree){
   const el=by(id);
   const from=initial?'translate3d(0,'+shift+'px,0)':'translate3d('+(shift*sign)+'px,0,0)';
   slideAnimations.push(el.animate([{opacity,transform:from},{opacity:1,transform:'translate3d(0,0,0)'}],{
     duration,delay,easing:'cubic-bezier(.18,.75,.22,1)',fill:'backwards'
   }));
 }
}
reduceSlideMotion.addEventListener?.('change',()=>{if(reduceSlideMotion.matches)cancelSlideMotion();});

function showSlide(n, initial=false){
 const previous=slide;
 slide=Math.min(slides.length-1,Math.max(0,n));
 const [kicker,title,description]=slides[slide];
 intro.dataset.slide=String(slide);
 for(const art of intro.querySelectorAll('[data-art]'))art.toggleAttribute('hidden',Number(art.dataset.art)!==slide);
 by('slideCount').textContent='Plug My Chat · '+(slide+1)+' / '+slides.length;
 by('slideKicker').textContent=kicker;by('slideTitle').textContent=title;
 by('slideText').textContent=description;by('slidePrev').disabled=slide===0;
 by('slideNext').textContent=slide===slides.length-1?'Start exploring':'Next';
 [...by('slideBars').children].forEach((el,i)=>el.classList.toggle('on',i===slide));
 by('slideTitle').focus({preventScroll:true});
 if(initial||slide!==previous)animateSlide(initial?0:slide-previous);
}
function finishSlides(){intro.close('explore');}
by('openSlides').addEventListener('click',()=>{intro.returnValue='';intro.showModal();showSlide(0,true);});
by('slideClose').addEventListener('click',()=>intro.close());
by('slidePrev').addEventListener('click',()=>showSlide(slide-1));
by('slideNext').addEventListener('click',()=>slide===slides.length-1?finishSlides():showSlide(slide+1));
intro.addEventListener('close',()=>{cancelSlideMotion();if(intro.returnValue==='explore'){window.addEventListener('hashchange',()=>query.focus({preventScroll:true}),{once:true});location.hash='home';}else by('openSlides').focus({preventScroll:true});});
intro.addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&slide<slides.length-1){e.preventDefault();showSlide(slide+1);}else if(e.key==='ArrowLeft'&&slide>0){e.preventDefault();showSlide(slide-1);}});
intro.addEventListener('touchstart',e=>{const t=e.touches[0];startSwipe=e.touches.length===1&&t?[t.clientX,t.clientY]:null;},{passive:true});
intro.addEventListener('touchcancel',()=>{startSwipe=null;},{passive:true});
intro.addEventListener('touchend',e=>{const t=e.changedTouches[0];if(startSwipe&&t){const dx=t.clientX-startSwipe[0],dy=t.clientY-startSwipe[1];if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5){const next=slide+(dx<0?1:-1);if(next>=0&&next<slides.length)showSlide(next);}}startSwipe=null;},{passive:true});

syncView(false);
fetch('./catalog').then(r=>{if(!r.ok)throw Error('catalog');return r.json();}).then(data=>{state.items=data.items;state.groups=data.groups;state.ready=true;by('startGuide').hidden=false;syncView(false);}).catch(()=>status('The catalog is unavailable. Try reloading this preview.'));
})();
