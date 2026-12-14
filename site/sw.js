const CACHE='plugmychat-archivez-48';
const SHELL=['/','/index.html','/catalog/','/css/catalog.css','/css/audience-archive.css','/css/dock.css','/css/style.css','/js/app.js','/fonts/Anton.ttf','/icons/disk.svg','/css/project-home.css','/js/project-home.js','/css/navigation.css','/css/archivez-edition.css','/css/portfolio.css','/js/editorial-drawer.js','/js/navigation.js','/portablez/','/favorites/','/latest/','/collections/','/categories/','/about/','/css/archive.css','/css/overview-boxes.css','/css/product-page.css','/css/product-sheet-quality.css','/js/product-page.js','/catalog.json','/manifest.webmanifest','/icons/plug.svg','/icons/plug-192.png','/icons/plug-512.png','/icons/plug-maskable-512.png','/icons/apple-touch-icon.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('plugmychat-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin||(req.cache==='only-if-cached'&&req.mode!=='same-origin'))return;
 if(new URL(req.url).pathname.startsWith('/api/'))return;const network=fetch(req);
 event.waitUntil(network.then(r=>r.ok?caches.open(CACHE).then(c=>c.put(req,r.clone())):undefined).catch(()=>{}));
 event.respondWith(network.catch(async()=>{
  const cache=await caches.open(CACHE);return await cache.match(req)||(req.mode==='navigate'?await cache.match(new URL(req.url).pathname)||(new URL(req.url).pathname.startsWith('/portable/')?Response.error():await cache.match('/')||Response.error()):Response.error());
 }));
});
