import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';

const route='/downloads/for-writers-toolkit.zip';
const productRoot='https://plugmychat.emagumroad.workers.dev/portable/';
const safe=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const order=['draft','revision','publication'];
const labels={draft:'Drafting',revision:'Revision',publication:'Publishing'};
const encoder=new TextEncoder();
const decoder=new TextDecoder('utf-8',{fatal:true});
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);return c>>>0;});
function crc(a){let c=0xffffffff;for(const byte of a)c=(c>>>8)^crcTable[(c^byte)&255];return (c^0xffffffff)>>>0;}
function header(length,values){const u=new Uint8Array(length),d=new DataView(u.buffer);for(const [at,len,value] of values){if(len===4)d.setUint32(at,value,true);else d.setUint16(at,value,true);}return u;}
function concat(chunks){const result=new Uint8Array(chunks.reduce((n,x)=>n+x.length,0));let at=0;for(const x of chunks){result.set(x,at);at+=x.length;}return result;}
function archive(entries){
 const files=[],central=[];let offset=0;
 for(const [name,data] of entries){
  const n=encoder.encode(name),c=crc(data),date=33; // deterministic 1980-01-01 ZIP timestamp
  const local=header(30,[[0,4,0x04034b50],[4,2,20],[12,2,date],[14,4,c],[18,4,data.length],[22,4,data.length],[26,2,n.length]]);
  const directory=header(46,[[0,4,0x02014b50],[4,2,20],[6,2,20],[14,2,date],[16,4,c],[20,4,data.length],[24,4,data.length],[28,2,n.length],[42,4,offset]]);
  files.push(local,n,data);central.push(directory,n);offset+=local.length+n.length+data.length;
 }
 const directory=concat(central),n=entries.length;
 return concat([...files,directory,header(22,[[0,4,0x06054b50],[8,2,n],[10,2,n],[12,4,directory.length],[16,4,offset]])]);
}
function verify(a,entries){
 const d=new DataView(a.buffer,a.byteOffset,a.byteLength),end=a.length-22;
 if(d.getUint32(end,true)!==0x06054b50||d.getUint16(end+10,true)!==entries.length)throw Error('Writers bundle end record');
 let offset=d.getUint32(end+16,true);
 for(const [name,data] of entries){
  if(d.getUint32(offset,true)!==0x02014b50)throw Error('Writers bundle central directory');
  const n=d.getUint16(offset+28,true),at=d.getUint32(offset+42,true),l=d.getUint32(offset+24,true);
  if(d.getUint32(at,true)!==0x04034b50||decoder.decode(a.slice(offset+46,offset+46+n))!==name||decoder.decode(a.slice(at+30,at+30+n))!==name)throw Error('Writers bundle entry name');
  const start=at+30+d.getUint16(at+26,true)+d.getUint16(at+28,true),received=a.slice(start,start+l);
  if(received.length!==data.length||crc(received)!==d.getUint32(offset+16,true)||hash(received)!==hash(data))throw Error('Writers bundle byte mismatch '+name);
  offset+=46+n+d.getUint16(offset+30,true)+d.getUint16(offset+32,true);
 }
 if(offset!==end)throw Error('Writers bundle unexpected directory length');
}
export async function writeCollectionBundle(candidates,{route:outputRoute=route,title='Dangerous AI — Free Bundle'}={}){
 candidates=candidates.filter(p=>p.status==='Released');
 const picked=[];
 for(const p of candidates){
  if(p.distributionApproved!==true||!p.activationRoot||!/^Copyright \d{4} Emanuele BDC \/ EmaF205\. All rights reserved\. Free for personal, non-commercial use\./.test(p.rights))continue;
  const license=await readFile(p.activationRoot+'/LICENSE.md','utf8');
  if(!license.includes(p.rights))throw Error('Writers bundle license mismatch '+p.id);
  picked.push(p);
 }
 if(!picked.length||picked.length>100)throw Error('Writers bundle requires between 1 and 100 released products');
 picked.sort((a,b)=>(order.indexOf(a.writingStage)-order.indexOf(b.writingStage))||(a.webPage?.displayName||a.name).localeCompare(b.webPage?.displayName||b.name,'en'));
 const seen=new Set(),entries=[],checks=[],lines=['# '+title,'','Choose one workflow first. This outer ZIP is an archive, not an installer. Unpack it, then use an individual Portable ZIP in a compatible AI chat or follow the included START.md after extracting it. Each Portable retains its own terms; see its license before reuse. This bundle grants no additional distribution rights.',''];
 let stage=null;
 for(const p of picked){
  if(!safe.test(p.id)||seen.has(p.id))throw Error('Writers bundle invalid product '+p.id);
  seen.add(p.id);
  const local='products/'+p.id+'/'+p.id+'.zip';
  if(p.links?.download!==local)throw Error('Writers bundle requires canonical local ZIP for '+p.id);
  const bytes=await readFile('dist/'+local);
  if(bytes.length<22||bytes[0]!==80||bytes[1]!==75||bytes[2]!==3||bytes[3]!==4)throw Error('Writers bundle source is not a ZIP: '+p.id);
  const stageKey=order.includes(p.writingStage)?p.writingStage:'tools';
  const path=stageKey+'/'+p.id+'.zip';
  entries.push([path,bytes]);checks.push(hash(bytes)+'  '+path);
  if(stage!==stageKey){if(stage!==null)lines.push('');stage=stageKey;lines.push('## '+(labels[stage]||'Tools'),'');}
  const name=String(p.webPage?.displayName||p.name).replace(/[\r\n\[\]]+/g,' ');
  lines.push('- ['+name+']('+productRoot+p.id+'/) · `'+path+'`');
 }
 const all=[['README.md',encoder.encode(lines.join('\n')+'\n')],['SHA256SUMS.txt',encoder.encode(checks.join('\n')+'\n')],...entries];
 const bytes=archive(all);if(bytes.length>25*1024*1024)throw Error('Writers bundle exceeds the hosting asset limit');
 verify(bytes,all);await mkdir('dist/downloads',{recursive:true});await writeFile('dist'+outputRoute,bytes);
 console.log('PLUGMYCHAT: verified Writers bundle with '+picked.length+' individual ZIPs.');
 const version=hash(bytes).slice(0,12);
 return {path:outputRoute,count:picked.length,ids:picked.map(p=>p.id),version,bytes:bytes.length,sha256:hash(bytes)};
}

export async function writeWritersBundle(products,category){return writeCollectionBundle(products.filter(p=>p.purpose===category));}
