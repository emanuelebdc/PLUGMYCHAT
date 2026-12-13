import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
const path='config/releases.json';
const releases=JSON.parse(readFileSync(path));
for(const id of readdirSync('products').sort()){
 const file='products/'+id+'/product.json';
 if(!/^[a-z0-9-]+$/.test(id))continue;
 const product=JSON.parse(readFileSync(file));
 if(product.status!=='Released')continue;
 const [date,sha]=execFileSync('git',['log','-1','--format=%cs %H','--',product.links.download],{encoding:'utf8'}).trim().split(' ');
 if(!sha)throw Error('Missing ZIP history for '+id);
 const entries=releases[id]??=[];
 if(!entries.some(entry=>sha.startsWith(entry[2])))entries.unshift([date,product.version,sha.slice(0,10)]);
}
writeFileSync(path,JSON.stringify(releases,null,2)+'\n');
