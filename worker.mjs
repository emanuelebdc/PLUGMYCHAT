import { DurableObject } from 'cloudflare:workers';
import list from './dist/index-list.json';
const ids=new Set(list.map(([id])=>id));

export class ArchiveStats extends DurableObject {
 constructor(ctx,env){
  super(ctx,env);
  this.sql=ctx.storage.sql;
  this.sql.exec('CREATE TABLE IF NOT EXISTS totals (id TEXT PRIMARY KEY, copies INTEGER, downloads INTEGER)');
 }
 increment(id,copy){
  this.sql.exec('INSERT INTO totals VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET copies=copies+excluded.copies, downloads=downloads+excluded.downloads',id,copy?1:0,copy?0:1);
 }
 read(){
  return Object.fromEntries([...this.sql.exec('SELECT * FROM totals')].map(r=>[r.id,[r.copies,r.downloads]]));
 }
}

export default {
 async fetch(request,env,ctx){
  const url=new URL(request.url);
  const stats=()=>env.STATS.getByName('archive');
  if(url.pathname==='/api/counts'&&request.method==='GET'){
   return Response.json(await stats().read(),{headers:{'Cache-Control':'no-store'}});
  }
  const id=url.pathname.split('/')[3];
  if(url.pathname.startsWith('/api/')){
   if(request.method!=='POST'||request.headers.get('Origin')!==url.origin||!ids.has(id)||url.pathname!=='/api/copy/'+id)return new Response(null,{status:403});
   await stats().increment(id,true);
   return new Response(null,{status:204});
  }
  const response=await env.ASSETS.fetch(request);
  const product=url.pathname.split('/')[2];
  if(request.method==='GET'&&response.status===200&&ids.has(product)&&url.pathname==='/products/'+product+'/'+product+'.zip'){
   ctx.waitUntil(stats().increment(product,false));
  }
  return response;
 }
};
