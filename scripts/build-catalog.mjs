import { readdir, readFile, writeFile, mkdir, cp, rm, stat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
const types=new Set(['Plugins','Skills','Prompts','Portable Systems','Agents','Bundles']);
const statuses=new Set(['Preview only','Released']);
const products=[], assets=new Set();
const assert=(ok,message)=>{if(!ok)throw new Error(message)};
const isText=v=>typeof v==='string'&&v.trim().length>0;
async function asset(path,slug,extensions){
 assert(typeof path==='string'&&path.startsWith('products/'+slug+'/')&&/^[a-zA-Z0-9._/-]+$/.test(path)&&!path.split('/').some(s=>s==='..'||s==='.'||s===''),slug+': invalid local asset path');
 assert(extensions.test(path),slug+': unsupported file type: '+path);
 const info=await stat(path);assert(info.isFile()&&info.size>0&&info.size<=25*1024*1024,slug+': asset missing, empty or over 25 MiB: '+path);
 assets.add(path);
}
for(const dir of (await readdir('products',{withFileTypes:true})).filter(d=>d.isDirectory()).sort((a,b)=>a.name.localeCompare(b.name))){
 const slug=dir.name;assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug),'Invalid product folder '+slug);
 const p=JSON.parse(await readFile(join('products',slug,'product.json'),'utf8'));
 assert(p.id===slug,slug+': id must match folder');
 for(const k of ['name','version','description','rights'])assert(isText(p[k]),slug+': missing '+k);
 assert(types.has(p.type)&&statuses.has(p.status),slug+': invalid type or status');
 for(const k of ['features','guide'])assert(Array.isArray(p[k])&&p[k].every(isText),slug+': invalid '+k);
 await asset(p.cover,slug,/\.(svg|png|jpe?g|webp|avif)$/i);
 assert(p.links&&typeof p.links==='object'&&!Array.isArray(p.links),slug+': links must be an object');
 assert(p.prompt===null||typeof p.prompt==='string',slug+': invalid prompt');
 if(p.status==='Released'){
  assert(p.distributionApproved===true,slug+': distribution approval required');
  for(const [k,v] of Object.entries(p.links)){
   assert(['install','source','download'].includes(k)&&isText(v),slug+': invalid action');
   if(v.startsWith('products/')){assert(k==='download',slug+': local links are for downloads');await asset(v,slug,/\.(zip|pdf|md|txt|json|html|epub|docx|xlsx|pptx|png|jpe?g|webp)$/i)}
   else {const u=new URL(v);assert(u.protocol==='https:'&&!u.username&&!u.password,slug+': external action must use public HTTPS')}
  }
 }else assert(!Object.keys(p.links).length&&!p.prompt,slug+': preview cannot expose release resources');
 const {id,name,type,version,status,description,features,guide,cover,rights,links,prompt}=p;
 products.push({id,name,type,version,status,description,features,guide,cover,rights,links,prompt});
}
await rm('dist',{recursive:true,force:true});await mkdir('dist',{recursive:true});
for(const f of ['index.html','manifest.webmanifest','sw.js','css','js','icons'])await cp(f,join('dist',f),{recursive:true});
for(const f of assets){const out=join('dist',f);await mkdir(dirname(out),{recursive:true});await cp(f,out)}
await writeFile('dist/catalog.json',JSON.stringify(products,null,2)+'\n');
console.log('PLUGMYCHAT: validated and built '+products.length+' product(s).');
