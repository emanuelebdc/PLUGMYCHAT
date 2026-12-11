
const text=(s,min=1,max=410)=>typeof s==='string'&&s.trim().length>=min&&s.length<=max;
export function validateEditorialSheet(id,sheet){
 const fields=['input','method','output','limit','example'];
 if(!sheet||!Array.isArray(sheet.keyPoints)||sheet.keyPoints.length!==5||!sheet.keyPoints.every(p=>text(p,12,130))||new Set(sheet.keyPoints.map(p=>p.trim().toLowerCase())).size!==5||!fields.every(k=>text(sheet[k],24))||new Set(fields.map(k=>sheet[k].trim().toLowerCase())).size!==fields.length||
  !Array.isArray(sheet.faq)||sheet.faq.length<2||sheet.faq.length>5||
  !sheet.faq.every(q=>Array.isArray(q)&&q.length===2&&text(q[0],8,130)&&text(q[1],3,260))||
  new Set(sheet.faq.map(q=>q[0].trim().toLowerCase())).size!==sheet.faq.length)throw Error(id+': incomplete workflow sheet (five distinct Key Points, input, method, output, limits, example and specific FAQs required)');
}
export function archivePaths(data,id){
 const fail=reason=>{throw Error(id+': '+reason)};
 if(data.length<22)fail('ZIP footer missing');
 let e=data.length-22;
 for(;e>=Math.max(0,data.length-65557);e--)if(data.readUInt32LE(e)===0x06054b50&&e+22+data.readUInt16LE(e+20)===data.length)break;
 if(e<Math.max(0,data.length-65557)||data.readUInt32LE(e)!==0x06054b50)fail('ZIP footer missing');
 const count=data.readUInt16LE(e+10), length=data.readUInt32LE(e+12), start=data.readUInt32LE(e+16);
 if(!count||count>1500||start+length!==e)fail('invalid ZIP directory');
 const seen=new Set(),paths=[];
 let offset=start;
 for(let i=0;i<count;i++){
  if(offset+46>e||data.readUInt32LE(offset)!==0x02014b50)fail('invalid ZIP directory entry');
  const nameLength=data.readUInt16LE(offset+28),extraLength=data.readUInt16LE(offset+30),commentLength=data.readUInt16LE(offset+32);
  const localOffset=data.readUInt32LE(offset+42),next=offset+46+nameLength+extraLength+commentLength;
  if(next>e||localOffset+30>start||data.readUInt32LE(localOffset)!==0x04034b50)fail('invalid ZIP entry location');
  const path=data.subarray(offset+46,offset+46+nameLength).toString('utf8');
  if(!path||path.startsWith('/')||path.includes('\\')||path.split('/').includes('..')||seen.has(path))fail('unsafe or duplicate ZIP path');
  seen.add(path);if(!path.endsWith('/'))paths.push(path);
  offset=next;
 }
 if(offset!==e||!paths.length)fail('ZIP inventory incomplete');
 return paths;
}
