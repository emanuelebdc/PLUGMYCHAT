import {execFileSync} from 'node:child_process';
export const kits=[
 ['Founder','Check a business idea before spending money on it.','anti-fuffa business-deepscan bundle-architect decision-log'],
 ['Creator','Turn interviews and source material into a finished piece.','author-interview-builder transcript-to-chapter reverse-outline-mapper visual-asset-factory'],
 ['Research','Inspect source files and separate evidence from assumptions.','file-glance evidence-based-reasoning source-fidelity spreadsheet-assumptions-check'],
 ['No Bullshit','Challenge weak claims and catch mistakes before release.','zero-trust-intake quality-gate repair-regression digital-download-first-run-auditor'],
 ['Productivity','Break a project into roles, handoffs and next steps.','bdc-ai-team-builder handoff-brief-builder memory-continuity zero-friction']
];
export function buildKits(list,esc){
 return kits.map(([name,summary,ids],i)=>{
  const items=ids.split(' ').map(id=>list.find(p=>p.id===id));
  const slug=name.toLowerCase().replaceAll(' ','-');
  const path='/collections/'+slug+'.zip';
  execFileSync('python3',['-c',`import sys,zipfile
with zipfile.ZipFile(sys.argv[1],'w') as archive:
 for path in sys.argv[2:]:
  archive.writestr(zipfile.ZipInfo(path.split('/')[-1]),open(path,'rb').read())`,'dist'+path,...items.map(p=>p.links.download)]);
  return `<section class="kit" id="${slug}"><div class="sleeve">${items.map(p=>`<img src="/${p.cover}" alt="">`).join('')}<b>AZ / KIT 0${i+1}</b></div>
  <div><h2>The ${name} Kit</h2><p>${summary}</p>
  ${items.map(p=>`<a href="/portable/${p.id}/">${esc(p.webPage.displayName||p.name)} ↗</a>`).join('')}
  <a class="cta" download href="${path}">↓ Download kit · 4 ZIPs</a></div></section>`
 }).join('');
}
