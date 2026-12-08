'use strict';
const writerMenu=document.querySelector('.writer-nav-menu');
writerMenu?.addEventListener('keydown',event=>{
 if(event.key!=='Escape'||!writerMenu.open)return;
 event.preventDefault();writerMenu.open=false;writerMenu.querySelector('summary').focus();
});
writerMenu?.addEventListener('click',event=>{
 const link=event.target.closest('a[href^="#"]');
 if(!link)return;
 writerMenu.open=false;
 const target=document.getElementById(link.hash.slice(1));
 if(target)target.focus({preventScroll:true});
});
