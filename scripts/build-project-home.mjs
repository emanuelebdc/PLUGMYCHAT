
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const site='https://plugmychat.emagumroad.workers.dev';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const wordmark='<a class="ph-brand" href="/" aria-label="Plug My Chat home"><img src="/icons/plug.svg" width="28" height="28" alt="">Plug My Chat</a>';
const log='https://github.com/emanuelebdc/PLUGMYCHAT#release-log';
export function projectHomeHTML(products,beacon=''){
 const released=products.filter(p=>p.status==='Released'&&p.webPage);
 const latest=released.slice().sort((a,b)=>b.catalogNumber-a.catalogNumber).slice(0,10);
 const cards=latest.map((p,i)=>{
  const w=p.webPage;
  return '<li><a class="ph-card" href="/portable/'+esc(p.id)+'/"><img src="/'+esc(p.cover)+'" alt="" width="1200" height="1800" '+(i<2?'':'loading="lazy" ')+'decoding="async"><span><strong>'+esc(w.displayName||p.name)+'</strong><span class="ph-claim">'+esc(p.claim)+'</span></span><span class="ph-arrow" aria-hidden="true">↗</span></a></li>';
 }).join('');
 const title='Plug My Chat | Ready-to-run AI workflows you can keep';
 const description='Discover the latest portable AI workflows by Emanuele BDC. Keep the full ZIP or copy the workflow into a compatible AI chat.';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#fff"><meta name="description" content="'+esc(description)+'"><title>'+title+'</title><link rel="canonical" href="'+site+'/"><link rel="icon" href="/icons/plug.svg"><link rel="apple-touch-icon" href="/icons/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest"><link rel="stylesheet" href="/css/project-home.css"><script defer src="/js/project-home.js"></script></head><body class="ph"><a class="ph-skip" href="#main">Skip to content</a><header class="ph-header"><div class="ph-shell">'+wordmark+'<nav aria-label="Main navigation"><a href="/catalog/">Catalog</a><a href="/catalog/?view=favorites">Favorites</a><a href="/catalog/#about">About</a></nav></div></header><main id="main" class="ph-shell" tabindex="-1"><section class="ph-hero" aria-labelledby="ph-title"><div><h1 id="ph-title">Change AI.<br><em>Keep your work.</em></h1><p>Ready-to-run AI workflows I build and share. Copy one into your AI or keep the complete ZIP.</p></div><div class="ph-entry"><a class="ph-button" href="/catalog/">Open the catalog <span aria-hidden="true">→</span></a><span>'+released.length+' Portables <span aria-hidden="true">·</span> by Emanuele BDC</span></div></section><section class="ph-updates" id="updates" aria-labelledby="ph-updates-title"><div class="ph-section-head"><h2 id="ph-updates-title">What’s new</h2><a href="'+log+'">Release log <span aria-hidden="true">↗</span></a></div><ul class="ph-grid" role="list">'+cards+'</ul></section></main><footer class="ph-shell ph-footer"><a href="/catalog/">Browse the full catalog <span aria-hidden="true">→</span></a><a href="/catalog/#about">About the project</a></footer>'+beacon+'</body></html>';
}
export async function writeProjectHome(products){
 const source=await readFile('dist/index.html','utf8');
 if(!source.includes('id="catalogTaxonomy"')||!source.includes('id="grid"'))throw Error('Missing built catalog');
 const beacon=source.match(/<script\b[^>]*src="https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js"[^>]*><\/script>/)?.[0]||'';
 const catalog=source.replace('<head>','<head><link rel="canonical" href="'+site+'/catalog/">').replace(/<title>[^<]*<\/title>/,'<title>Catalog | Plug My Chat</title>');
 await mkdir('dist/catalog',{recursive:true});
 await writeFile('dist/catalog/index.html',catalog);
 await writeFile('dist/index.html',projectHomeHTML(products,beacon));
}
