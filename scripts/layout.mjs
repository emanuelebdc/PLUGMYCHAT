const links=[['','Home','/'],['catalog','Portablez','/catalog/?view=all&amp;order=nameAsc'],['collections','Collections','/collections/'],['latest','Latest','/latest/'],['about','About','/about/'],['favorites','Favorites','/catalog/?view=favorites']];
export const head='<script src="/js/navigation.js"></script><link rel="stylesheet" href="/css/navigation.css"><link rel="stylesheet" href="/css/archivez-edition.css"><link rel="stylesheet" href="/css/portfolio.css"><script defer src="/js/editorial-drawer.js"></script>';
export function menu(active){
 return `<div class="az-bar">
 <a class="az-logo" href="/"><img src="/icons/plug.svg" width="30" height="30" alt="">ARCHIVEZ</a>
<nav class="portfolio-nav" aria-label="Portfolio"><a href="/portablez/">Portablez</a><a href="/collections/">Collections</a><a href="/about/">About</a></nav>
<div class="az-tools"><a href="/catalog/#search" aria-label="Search Portablez"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l7 7"/></svg></a>

 <details class="az-nav-disclosure" id="az-nav-disclosure"><summary id="az-toggle" aria-controls="az-menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg><span>Menu</span></summary><nav id="az-menu" aria-label="Main">${links.map(([slug,label,href])=>`<a data-nav="${slug||'home'}" href="${href}"${slug===active?' aria-current="page"':''}>${label}</a>`).join('')}<a href="https://github.com/emanuelebdc/PLUGMYCHAT">GitHub ↗</a><label class="az-menu-theme" for="az-theme"><span>Theme</span><select aria-label="Theme" id="az-theme"><option value="auto">Auto</option><option value="light">Light</option><option value="dark">Dark</option></select></label></nav></details></div></div>`;
}
export const footer='<footer class="az-foot"><span>Curated in Milan by <a href="https://emanuelebdc.com/">Emanuele BDC</a>.</span><a href="#">Back to top ↑</a></footer>';
