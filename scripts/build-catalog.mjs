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
async function validateCover(path,slug){
 const b=await readFile(path);
 const tag=o=>b.toString('ascii',o,o+4);
 assert(b.length>=30&&tag(0)==='RIFF'&&tag(8)==='WEBP',slug+': invalid WebP container');
 let width=0,height=0,animated=false;
 for(let o=12;o+8<=b.length;){
  const kind=tag(o),size=b.readUInt32LE(o+4),start=o+8;
  assert(start+size<=b.length,slug+': truncated WebP chunk');
  if(kind==='VP8X'&&size>=10){animated=Boolean(b[start]&2);width=1+b.readUIntLE(start+4,3);height=1+b.readUIntLE(start+7,3);}
  else if(kind==='VP8 '&&size>=10&&b[start+3]===0x9d&&b[start+4]===1&&b[start+5]===0x2a&&!width){width=b.readUInt16LE(start+6)&0x3fff;height=b.readUInt16LE(start+8)&0x3fff;}
  else if(kind==='VP8L'&&size>=5&&b[start]===0x2f&&!width){const bits=b.readUInt32LE(start+1);width=(bits&0x3fff)+1;height=((bits>>>14)&0x3fff)+1;}
  if(kind==='ANIM'||kind==='ANMF')animated=true;
  o=start+size+(size&1);
 }
 assert(!animated&&width===1200&&height===1800,slug+': cover must be static WebP 1200 x 1800 px (2:3), got '+width+' x '+height);
}
for(const dir of (await readdir('products',{withFileTypes:true})).filter(d=>d.isDirectory()).sort((a,b)=>a.name.localeCompare(b.name))){
 const slug=dir.name;assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug),'Invalid product folder '+slug);
 const p=JSON.parse(await readFile(join('products',slug,'product.json'),'utf8'));
 assert(p.id===slug,slug+': id must match folder');
 for(const k of ['name','version','claim','description','rights','format','language'])assert(isText(p[k]),slug+': missing '+k);
 assert(p.description.trim().split(/\s+/).length<=70,slug+': description exceeds 70 words');
 assert(types.has(p.type)&&statuses.has(p.status),slug+': invalid type or status');
 for(const k of ['features','guide'])assert(Array.isArray(p[k])&&p[k].every(isText),slug+': invalid '+k);
 const inventoryTypes=new Set(["info","package","faq","skill","prompt","guide","template","script","demo","agent","asset","document","plugin"]);
 const validRows=rows=>Array.isArray(rows)&&rows.length>0&&rows.every(r=>r&&typeof r==='object'&&!Array.isArray(r)&&isText(r.name)&&isText(r.description));
 assert(validRows(p.contents)&&p.contents.every(r=>inventoryTypes.has(r.icon)),slug+': contents requires verified inventory and icon keys');
 assert(Array.isArray(p.overview)&&p.overview.length===3&&p.overview[0]?.title==='What it is'&&Array.isArray(p.overview[0].items)&&p.overview[0].items.length===1&&isText(p.overview[0].items[0])&&p.overview[0].items[0].trim().split(/\s+/).length<=25&&['What it does','Planned functions'].includes(p.overview[1]?.title)&&Array.isArray(p.overview[1].items)&&p.overview[1].items.length>=1&&p.overview[1].items.length<=3&&p.overview[1].items.every(s=>isText(s)&&s.trim().split(/\s+/).length<=18)&&p.overview[2]?.title==='Use cases'&&Array.isArray(p.overview[2].items)&&p.overview[2].items.length>=1&&p.overview[2].items.length<=3&&p.overview[2].items.every(s=>isText(s)&&s.trim().split(/\s+/).length<=18),slug+': overview requires definition, functions and use cases');
 assert(Array.isArray(p.usage)&&p.usage.length>=1&&p.usage.length<=5&&p.usage.every(isText),slug+': invalid usage instructions');
 await asset(p.cover,slug,/\.webp$/i);
 await validateCover(p.cover,slug);
 assert(p.links&&typeof p.links==='object'&&!Array.isArray(p.links),slug+': links must be an object');
 assert(p.prompt===null||typeof p.prompt==='string',slug+': invalid prompt');
 if(p.status==='Released'){
  assert(p.distributionApproved===true,slug+': distribution approval required');
  assert(isText(p.links.download),slug+': released product requires download');
  for(const [k,v] of Object.entries(p.links)){
   assert(['install','source','download'].includes(k)&&isText(v),slug+': invalid action');
   if(v.startsWith('products/')){assert(k==='download',slug+': local links are for downloads');await asset(v,slug,/\.(zip|pdf|md|txt|json|html|epub|docx|xlsx|pptx|png|jpe?g|webp)$/i)}
   else {const u=new URL(v);assert(u.protocol==='https:'&&!u.username&&!u.password,slug+': external action must use public HTTPS')}
  }
  p.links.source='https://github.com/emanuelebdc/PLUGMYCHAT/tree/main/products/'+slug;
  if(p.activationRoot){
   const root=p.activationRoot;
   assert(typeof root==='string'&&(root==='products/'+slug||root.startsWith('products/'+slug+'/'))&&/^[a-zA-Z0-9._/-]+$/.test(root)&&!root.split('/').some(s=>s==='.'||s==='..'||s===''),slug+': invalid activation root');
   for(const name of ['START.md','MASTER.md','MANIFEST.json']){const f=await stat(join(root,name));assert(f.isFile()&&f.size>0,slug+': missing activation file '+name);}
   const manifest=JSON.parse(await readFile(join(root,'MANIFEST.json'),'utf8'));
   const required=manifest.required_files??manifest.required;
   assert(Array.isArray(required)&&required.length>0,slug+': missing manifest requirements');
   for(const entry of required){const path=typeof entry==='string'?entry:entry?.path;assert(isText(path)&&/^[a-zA-Z0-9._/-]+$/.test(path)&&!path.split('/').some(s=>s==='.'||s==='..'||s===''),slug+': invalid required path');const info=await stat(join(root,path));assert(info.isFile()&&info.size>0,slug+': missing required file '+path);}
   p.prompt=[
    'Activate '+p.name+' as a conversational portable AI system, not a native plugin.',
    'Use your connected GitHub tool if available, otherwise use web access. Repository: emanuelebdc/PLUGMYCHAT.',
    'Read https://api.github.com/repos/emanuelebdc/PLUGMYCHAT/branches/main once and obtain commit.sha. Never invent a revision.',
    'At that exact commit, read '+root+'/MANIFEST.json, START.md and MASTER.md using the GitHub file tool with ref=commit.sha, or direct raw URLs in the form https://raw.githubusercontent.com/emanuelebdc/PLUGMYCHAT/COMMIT_SHA/'+root+'/FILE (replace COMMIT_SHA and FILE).',
    'Read every path in manifest.required_files (strings) or manifest.required (objects with path). Paths are relative to '+root+'. Read actual complete contents, not search snippets. Check manifest hashes when a hashing tool is available; disclose if unavailable. Follow stricter package-specific verification rules.',
    'If remote access fails, do not claim activation. Ask me to download the ZIP from https://plugmychat.emagumroad.workers.dev/'+p.links.download+' and upload it here, or extract and attach the required files if ZIP reading is unavailable. Follow START.md for this documented fallback.',
    'Never execute external scripts automatically or modify the repository. Once all required resources are read and package checks pass, follow START.md and MASTER.md within host capabilities and begin.'
   ].join('\n');
  }else p.prompt=null;
 }else assert(!Object.keys(p.links).length&&!p.prompt&&!p.activationRoot,slug+': preview cannot expose release resources');
 const {id,name,type,version,status,claim,description,features,guide,cover,rights,links,prompt,format,language,contents,overview,usage}=p;
 products.push({id,name,type,version,status,claim,description,features,guide,cover,rights,links,prompt,format,language,contents,overview,usage});
}
await rm('dist',{recursive:true,force:true});await mkdir('dist',{recursive:true});
for(const f of ['index.html','manifest.webmanifest','sw.js','css','js','icons'])await cp(f,join('dist',f),{recursive:true});
for(const f of assets){const out=join('dist',f);await mkdir(dirname(out),{recursive:true});await cp(f,out)}
await writeFile('dist/catalog.json',JSON.stringify(products,null,2)+'\n');
console.log('PLUGMYCHAT: validated and built '+products.length+' product(s).');
