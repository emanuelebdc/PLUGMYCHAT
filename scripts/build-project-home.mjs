
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const site='https://plugmychat.emagumroad.workers.dev';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const wordmark='<a class="ph-brand" href="/" aria-label="Plug My Chat home"><img src="/icons/plug.svg" width="28" height="28" alt="">Plug My Chat</a>';
const log='https://github.com/emanuelebdc/PLUGMYCHAT#release-log';
const translation={
 en:{html:'en',root:'/',catalog:'/catalog/',catalogName:'Catalog',favorites:'Favorites',about:'About',skip:'Skip to content',nav:'Main navigation',hero:'Change AI.<br><em>Keep your work.</em>',intro:'Ready-to-run AI workflows I build and share. Copy one into your AI or keep the complete ZIP.',open:'Open the catalog',by:'by Emanuele BDC',updates:'What’s new',log:'Release log',browse:'Browse the full catalog',project:'About the project',title:'Plug My Chat | Ready-to-run AI workflows you can keep',description:'Discover the latest portable AI workflows by Emanuele BDC. Keep the full ZIP or copy the workflow into a compatible AI chat.'},
 it:{html:'it',root:'/it/',catalog:'/catalog/?lang=it',catalogName:'Catalogo',favorites:'Preferiti',about:'Progetto',skip:'Salta al contenuto',nav:'Navigazione principale',hero:'Cambia AI.<br><em>Tieni il tuo lavoro.</em>',intro:'Creo e condivido workflow AI pronti da usare. Copiane uno nella tua AI o conserva lo ZIP completo.',open:'Apri il catalogo',by:'di Emanuele BDC',updates:'Novità',log:'Registro aggiornamenti',browse:'Esplora tutto il catalogo',project:'Il progetto',title:'Plug My Chat | I tuoi workflow AI, anche quando cambi piattaforma',description:'Scopri gli ultimi workflow AI portatili di Emanuele BDC. Copia il workflow nella tua AI o conserva lo ZIP completo.'}
};
export function projectHomeHTML(products,beacon='',language='en',italian={}){
 const t=translation[language];
 const other=language==='it'?'en':'it';
 const switcher='<a href="'+translation[other].root+'" hreflang="'+other+'" lang="'+other+'">'+(other==='it'?'Italiano':'English')+'</a>';
 const localizedWordmark=wordmark.replace('href="/"','href="'+t.root+'"').replace('Plug My Chat home',language==='it'?'Home di Plug My Chat':'Plug My Chat home');
 const route=(path,query)=>{const [pathname,search='']=path.split('?');const q=new URLSearchParams(search);for(const [k,v] of Object.entries(query))q.set(k,v);return pathname+'?'+q.toString();};
 const released=products.filter(p=>p.status==='Released'&&p.webPage);
 const latest=released.slice().sort((a,b)=>b.catalogNumber-a.catalogNumber).slice(0,10);
 const cards=latest.map((p,i)=>{
  const w=p.webPage;
  return '<li><a class="ph-card" href="/portable/'+esc(p.id)+'/'+(language==='it'?'?lang=it':'')+'"><img src="/'+esc(p.cover)+'" alt="" width="1200" height="1800" '+(i<2?'':'loading="lazy" ')+'decoding="async"><span><strong>'+esc(w.displayName||p.name)+'</strong><span class="ph-claim">'+esc(language==='it'?(italian[p.id]?.claim||p.claim):p.claim)+'</span></span><span class="ph-arrow" aria-hidden="true">↗</span></a></li>';
 }).join('');
 const title=t.title;
 const description=t.description;
 return '<!doctype html><html lang="'+t.html+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#fff"><meta name="description" content="'+esc(description)+'"><title>'+title+'</title><link rel="canonical" href="'+site+t.root+'"><link rel="alternate" hreflang="en" href="'+site+'/"><link rel="alternate" hreflang="it" href="'+site+'/it/"><link rel="icon" href="/icons/plug.svg"><link rel="apple-touch-icon" href="/icons/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest"><link rel="stylesheet" href="/css/project-home.css"><script defer src="/js/project-home.js"></script></head><body class="ph"><a class="ph-skip" href="#main">'+t.skip+'</a><header class="ph-header"><div class="ph-shell">'+localizedWordmark+'<nav aria-label="'+t.nav+'"><a href="'+t.catalog+'">'+t.catalogName+'</a><a href="'+esc(route(t.catalog,{view:'favorites'}))+'">'+t.favorites+'</a><a href="'+t.catalog+'#about">'+t.about+'</a>'+switcher+'</nav></div></header><main id="main" class="ph-shell" tabindex="-1"><section class="ph-hero" aria-labelledby="ph-title"><div><h1 id="ph-title">'+t.hero+'</h1><p>'+t.intro+'</p></div><div class="ph-entry"><a class="ph-button" href="'+t.catalog+'">'+t.open+' <span aria-hidden="true">→</span></a><span>'+released.length+' Portables <span aria-hidden="true">·</span> '+t.by+'</span></div></section><section class="ph-updates" id="updates" aria-labelledby="ph-updates-title"><div class="ph-section-head"><h2 id="ph-updates-title">'+t.updates+'</h2><a href="'+log+'">'+t.log+' <span aria-hidden="true">↗</span></a></div><ul class="ph-grid" role="list">'+cards+'</ul></section></main><footer class="ph-shell ph-footer"><a href="'+t.catalog+'">'+t.browse+' <span aria-hidden="true">→</span></a><a href="'+t.catalog+'#about">'+t.project+'</a></footer>'+beacon+'</body></html>';
}
export async function writeProjectHome(products){
 const source=await readFile('dist/index.html','utf8');
 if(!source.includes('id="catalogTaxonomy"')||!source.includes('id="grid"'))throw Error('Missing built catalog');
 const beacon=source.match(/<script\b[^>]*src="https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js"[^>]*><\/script>/)?.[0]||'';
 const catalog=source.replace('<head>','<head><link rel="canonical" href="'+site+'/catalog/">').replace(/<title>[^<]*<\/title>/,'<title>Catalog | Plug My Chat</title>');
 await mkdir('dist/catalog',{recursive:true});
 await writeFile('dist/catalog/index.html',catalog);
 await writeFile('dist/index.html',projectHomeHTML(products,beacon));
 await mkdir('dist/it',{recursive:true});
 const italian=JSON.parse(await readFile('config/catalog-copy.it.json','utf8'));
 if(products.some(p=>p.status==='Released'&&p.webPage&&!italian[p.id]?.claim))throw Error('Missing Italian homepage copy');
 await writeFile('dist/it/index.html',projectHomeHTML(products,beacon,'it',italian));
}
