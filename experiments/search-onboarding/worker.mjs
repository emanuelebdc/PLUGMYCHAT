import { html, js, groups } from './bundle.mjs';
const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
export default {async fetch(request,env){
 const url=new URL(request.url),prefix='/preview/'+env.PREVIEW_KEY+'/';
 const res=(body,status,type,extra={})=>new Response(body,{status,headers:{...headers,'Content-Type':type,...extra}});
 if(request.method!=='GET')return res('Not found',404,'text/plain');
 if(url.pathname===prefix.slice(0,-1))return new Response(null,{status:308,headers:{...headers,Location:prefix}});
 if(!url.pathname.startsWith(prefix))return res('Not found',404,'text/plain');
 const tail=url.pathname.slice(prefix.length);
 if(!tail)return res(html,200,'text/html; charset=utf-8',{'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src https://plugmychat.emagumroad.workers.dev; connect-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'"});
 if(tail==='app.js')return res(js,200,'application/javascript; charset=utf-8');
 if(tail==='catalog'){
  try{
   const r=await env.CATALOG.fetch('https://plugmychat.emagumroad.workers.dev/catalog.json');
   if(!r.ok)throw Error('catalog');
   const data=await r.json();
   if(!Array.isArray(data))throw Error('format');
   const items=data.filter(p=>p.status==='Released'&&/^[a-z0-9-]+$/.test(p.id)).map(p=>({id:p.id,name:p.name,claim:p.claim,summary:p.summary,cover:p.cover,purpose:p.purpose,published:p.publishedAt||p.releaseDate||'',number:Number(p.catalogNumber)||0,audiences:Array.isArray(p.audiences)?p.audiences:[],keywords:[...(Array.isArray(p.searchKeywords)?p.searchKeywords:[]),...(Array.isArray(p.topics)?p.topics:[])]}));
   return res(JSON.stringify({items,groups}),200,'application/json; charset=utf-8');
  }catch{return res('Catalog unavailable',502,'text/plain');}
 }
 return res('Not found',404,'text/plain');
}};
