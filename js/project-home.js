'use strict';
const oldQuery=new URLSearchParams(location.search);
const oldKey=['view','display','order','audience','resume'].some(key=>oldQuery.has(key));
const oldSlug=/^#[a-z0-9]+(?:-[a-z0-9]+)*$/.test(location.hash)&&!['#main','#updates'].includes(location.hash);
if(oldKey||oldSlug){
 const target=new URL('/catalog/',location.origin);
 target.search=location.search;target.hash=location.hash;
 location.replace(target.href);
}else if('serviceWorker' in navigator){
 navigator.serviceWorker.register('/sw.js').catch(()=>{});
}
