const links=[['','Home'],['portablez','Portablez'],['categories','Categories'],['latest','Latest'],['favorites','Favorites'],['about','About']];
export const head='<script src="/js/navigation.js"></script><link rel="stylesheet" href="/css/navigation.css">';
export function menu(active){
 return `<div class="az-bar">
 <a class="az-logo" href="/"><img src="/icons/plug.svg" width="30" height="30" alt="">ARCHIVEZ</a>
 <nav id="az-menu" aria-label="Main">${links.map(([slug,label])=>`<a href="/${slug?slug+'/':''}"${slug===active?' aria-current="page"':''}>${label}</a>`).join('')}<a href="https://github.com/emanuelebdc/PLUGMYCHAT">GitHub ↗</a></nav>
 <div class="az-tools"><a href="/portablez/#search" aria-label="Search Portablez"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l7 7"/></svg></a>
 <select aria-label="Theme" id="az-theme"><option value="auto">Auto</option><option value="light">Light</option><option value="dark">Dark</option></select>
 <button id="az-toggle" aria-controls="az-menu" aria-expanded="false" aria-label="Menu">☰</button></div></div>`;
}
export const footer='<footer class="az-foot"><span>Made with love, caffeine &amp; questionable decisions in Milan by <a href="https://emanuelebdc.com/">Emanuele BDC</a>.</span><a href="#">Back to top ↑</a></footer>';
