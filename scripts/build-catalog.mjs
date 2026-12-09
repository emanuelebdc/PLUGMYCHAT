import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile, mkdir, cp, rm, stat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { writeProductPages } from './build-product-pages.mjs';
import { writeCategoryPages } from './build-category-pages.mjs';
import { writeCollectionPages } from './build-collections.mjs';
import {writeWritersSheets} from './build-writers-sheets.mjs';
import {writePreviewSheet} from './build-preview-sheet.mjs';
import {writeSimpleHub,collectionSpecs} from './build-simple-hub.mjs';
const config=JSON.parse(await readFile('config/catalog-taxonomy.json','utf8'));
const audienceKeys=Object.keys(config.audiences);
const taxonomy={categories:Object.fromEntries(Object.entries(config.categories).filter(([,c])=>!c.hidden)),writingStages:config.categories.writing?.stages||{},audiences:Object.fromEntries(audienceKeys.map(key=>[key,config.audiences[key].label]))};
const types=new Set(['Plugins','Skills','Prompts','Portable Systems','Agents','Bundles']);
const purposes=new Set(["research","writing","learning","business","design","workflow","uncategorized"]);
const statuses=new Set(['Preview only','Released']);
const products=[], assets=new Set(), catalogNumbers=new Set();
const assert=(ok,message)=>{if(!ok)throw new Error(message)};
const identities=JSON.parse(await readFile('config/catalog-identities.json','utf8'));
assert(identities.version===1&&identities.issued&&typeof identities.issued==='object'&&!Array.isArray(identities.issued),'Invalid catalog identity registry');
const issuedNumbers=new Set();
for(const [id,n] of Object.entries(identities.issued)){
 assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)&&Number.isInteger(n)&&n>0&&n<=99999&&!issuedNumbers.has(n),'Invalid or duplicate registered catalog identity: '+id);
 issuedNumbers.add(n);
}
const isText=v=>typeof v==='string'&&v.trim().length>0;
async function asset(path,slug,extensions){
 assert(typeof path==='string'&&path.startsWith('products/'+slug+'/')&&/^[a-zA-Z0-9._/-]+$/.test(path)&&!path.split('/').some(s=>s==='..'||s==='.'||s===''),slug+': invalid local asset path');
 assert(extensions.test(path),slug+': unsupported file type: '+path);
 const info=await stat(path);assert(info.isFile()&&info.size>0&&info.size<=25*1024*1024,slug+': asset missing, empty or over 25 MiB: '+path);
 assets.add(path);
 return info.size;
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
 const catalogNumber=p.catalogNumber??null;
 if(p.status==='Released'||catalogNumber!==null){
  assert(Number.isInteger(catalogNumber)&&catalogNumber>0&&catalogNumber<=99999,slug+': invalid or missing permanent catalog number');
  assert(!catalogNumbers.has(catalogNumber),slug+': duplicate permanent catalog number');catalogNumbers.add(catalogNumber);
  assert(Object.hasOwn(identities.issued,slug)&&identities.issued[slug]===catalogNumber,slug+': catalogNumber must match its permanent registered identity');
 }
 for(const k of ['name','version','claim','description','rights','format','language'])assert(isText(p[k]),slug+': missing '+k);
 assert(p.description.trim().split(/\s+/).length<=70,slug+': description exceeds 70 words');
 assert(types.has(p.type)&&statuses.has(p.status),slug+': invalid type or status');
 const purpose=p.purpose??'uncategorized';assert(purposes.has(purpose),slug+': invalid purpose');
 const summary=p.summary??'';assert(typeof summary==='string'&&summary.length<=100,slug+': invalid short summary');
 const descriptionIcons=p.descriptionIcons??[];assert(Array.isArray(descriptionIcons)&&descriptionIcons.length<=5&&descriptionIcons.every(k=>["search","check","compare","people","steps","file","tool","clock","link","test","copy","list","flag","bundle","edit","numbers"].includes(k)),slug+': invalid description icons');
 const topics=p.topics??[];assert(Array.isArray(topics)&&topics.length<=3&&new Set(topics).size===topics.length&&topics.every(t=>isText(t)&&t.length<=30),slug+': invalid topics');
 const searchKeywords=p.searchKeywords??[];assert(Array.isArray(searchKeywords)&&searchKeywords.length<=16&&searchKeywords.every(x=>isText(x)&&x.length<=80),slug+': invalid search keywords');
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
 let downloadBytes=null;
 if(p.status==='Released'){
  assert(p.distributionApproved===true,slug+': distribution approval required');
  assert(isText(p.links.download),slug+': released product requires download');
  for(const [k,v] of Object.entries(p.links)){
   assert(['install','source','download'].includes(k)&&isText(v),slug+': invalid action');
   if(v.startsWith('products/')){assert(k==='download',slug+': local links are for downloads');downloadBytes=await asset(v,slug,/\.(zip|pdf|md|txt|json|html|epub|docx|xlsx|pptx|png|jpe?g|webp)$/i)}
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
   const paths=[...new Set(['MANIFEST.json','START.md','MASTER.md',...required.map(e=>typeof e==='string'?e:e.path)])];
   const sections=[];
   for(const path of paths){
    const bytes=await readFile(join(root,path));
    const entry=required.find(e=>(typeof e==='string'?e:e.path)===path);
    const expected=typeof entry==='object'?entry.sha256:manifest.sha256?.[path];
    if(expected)assert(createHash('sha256').update(bytes).digest('hex')===expected,slug+': hash mismatch '+path);
    const content=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
    sections.push(JSON.stringify({path,content}));
   }
   const activation=['# '+p.name+' — GitHub portable activation','Read all virtual files below in full. Follow START.md and MASTER.md within host capabilities and higher-priority instructions. Do not execute scripts automatically. Do not claim independent hash verification unless performed. If truncated, stop and request the ZIP. This is conversational activation, not native installation.','BEGIN PORTABLE FILES',...sections,'END PORTABLE FILES',''].join('\n');
   assert(await readFile(join(root,'ACTIVATE.md'),'utf8')===activation,slug+': ACTIVATE.md stale; regenerate from required files before publishing');
   await asset(join(root,'ACTIVATE.md'),slug,/\.md$/i);
   const creditName=(p.webPage?.displayName||p.name).replace(/[\r\n\u2028\u2029]+/g,' ').replace(/([\\\[\]_*\x60<>])/g,'\\$1');
   const launchCredit=creditName+' by [Plug My Chat](https://plugmychat.emagumroad.workers.dev/)';
   p.prompt=['Activate '+p.name+' as a conversational portable AI system using the complete embedded files below. Do not fetch external activation files. Check completeness against the embedded manifest; if incomplete or truncated, request the ZIP. Follow START.md and MASTER.md within host capabilities. Never execute scripts automatically or claim native installation. Use my language. On successful activation only, start your first reply with this exact Markdown line:\n'+launchCredit+'\nPut it on a line by itself before the task response or essential first question. Do not repeat this credit on later replies or follow the link. Disclose material limitations concisely.',activation].join('\n\n');
   p.usage=['Press Copy AI system to copy the complete verified text package.','Open ChatGPT, Claude, Gemini or another compatible AI and paste into a new chat.','No remote retrieval is required for activation; context limits and host capabilities still apply.','If the text is too large or activation fails, download and attach the ZIP or extracted files.'];

  }else p.prompt=null;
  if(p.masterPromptPath){
   await asset(p.masterPromptPath,slug,/\.md$/i);
   const master=await readFile(p.masterPromptPath,'utf8');
   assert(master.trim().length>500&&master.includes('## Now operate'),slug+': invalid standalone master prompt');
   p.prompt=master;
   p.links.masterPrompt=p.masterPromptPath;
   p.usage=['Copy the standalone Master Prompt and paste it into a compatible AI chat.','Download the Markdown file to keep the prompt, or download the complete Portable ZIP for the original resources and files.','Rendering and export depend on the host AI capabilities.'];
  }
 }else assert(!Object.keys(p.links).length&&!p.prompt&&!p.activationRoot,slug+': preview cannot expose release resources');
 const editorialSheet=p.editorialSheet;
 if(editorialSheet!==undefined){
  const validText=(s,max)=>isText(s)&&s.length<=max;
  const validList=(a,max)=>Array.isArray(a)&&a.length>=2&&a.length<=5&&a.every(s=>validText(s,max));
  const validDemo=Array.isArray(editorialSheet?.demoOutput)&&editorialSheet.demoOutput.length>=2&&editorialSheet.demoOutput.length<=4&&editorialSheet.demoOutput.every(row=>Array.isArray(row)&&row.length===2&&validText(row[0],65)&&validText(row[1],200));
  assert(editorialSheet&&validText(editorialSheet.headline,95)&&validText(editorialSheet.intro,300)&&validList(editorialSheet.bestFor,50)&&validList(editorialSheet.useWhen,180)&&validText(editorialSheet.demoInput,210)&&validDemo&&validText(editorialSheet.starter,360),slug+': invalid editorial sheet');
 }
 const {id,name,type,version,status,claim,description,features,guide,cover,rights,links,prompt,format,language,contents,overview,usage}=p;
 const compatibility=isText(p.compatibility)?p.compatibility.trim():p.activationRoot?'AI chat with text input':'See Overview';
 const writingStage=p.writingStage;
 const writingPath=p.writingPath??({draft:'write',revision:'edit',publication:'publish'}[writingStage]);
 if(purpose==='writing')assert(['plan','write','edit','publish','promote'].includes(writingPath),slug+': invalid writing path');
 if(purpose==='writing'&&config.categories.writing?.stages)assert(Object.hasOwn(config.categories.writing.stages,writingStage),slug+': invalid or missing writing stage');
 const audiences=p.audiences??audienceKeys.filter(key=>config.audiences[key].products.includes(id));
 assert(Array.isArray(audiences)&&new Set(audiences).size===audiences.length&&audiences.every(key=>audienceKeys.includes(key)),slug+': invalid audience keys');
 products.push({id,name,catalogNumber,type,purpose,writingStage,writingPath,publishedOn:p.publishedOn,distributionApproved:p.distributionApproved,activationRoot:p.activationRoot,audiences,summary,searchKeywords,topics,descriptionIcons,editorialSheet,webPage:p.webPage,version,status,claim,description,features,guide,cover,rights,links,prompt,format,language,downloadBytes,compatibility,contents,overview,usage});
}
await rm('dist',{recursive:true,force:true});await mkdir('dist',{recursive:true});
for(const f of ['index.html','manifest.webmanifest','sw.js','css','js','icons'])await cp(f,join('dist',f),{recursive:true});
for(const f of assets){const out=join('dist',f);await mkdir(dirname(out),{recursive:true});await cp(f,out)}
await writeFile('dist/catalog.json',JSON.stringify(products,null,2)+'\n');
await writeProductPages(products);
await writeCategoryPages(products,taxonomy);
await writeCollectionPages(products,taxonomy);
await writePreviewSheet(products);
await writeWritersSheets(products,{validateOnly:true});
await writeSimpleHub(products);
for(const c of await collectionSpecs(products)){const html=await readFile(join('dist',c.path,'index.html'),'utf8');assert(html.includes('id="library-search"')&&html.includes('id="library-sort"')&&!html.includes('id="viewMobile"'),c.slug+': invalid simple collection controls');assert((html.match(/class="simple-portable" data-id=/g)||[]).length===c.ids.length,c.slug+': mismatched selection');}
// Every released Portable must resolve to a standalone canonical page.
for(const p of products.filter(p=>p.status==='Released')){assert(p.webPage,p.id+': missing public product page');const html=await readFile(join('dist','portable',p.id,'index.html'),'utf8');assert(html.includes('id="catalog-back"')&&html.includes('id="copy-system"'),p.id+': incomplete canonical page');for(const section of ['class="portable-landing"','id="landing-benefits-title"','Overview</span>','What’s Inside the ZIP</span>','Technical Specifications</span>','FAQ &amp; Compatibility</span>','License &amp; Credits</span>','class="landing-footer"','id="landing-start-title"','class="landing-context"','FREE REUSABLE AI WORKFLOW'])assert(html.includes(section),p.id+': missing full landing section '+section);for(const legacy of ['id="previous-product"','id="next-product"','id="product-position"','id="sheet-view-mini"','class="pm-dock standalone-bottom-nav"','id="page-guide"'])assert(!html.includes(legacy),p.id+': unexpected product navigation '+legacy);}
console.log('PLUGMYCHAT: standalone product page contract passed.');
console.log('PLUGMYCHAT: validated and built '+products.length+' product(s).');
