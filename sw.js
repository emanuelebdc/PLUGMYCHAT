const CACHE='plugmychat-v8.0';
const SHELL=['/','/index.html','/collections/','/catalog/','/favorites/','/about/','/css/simple-hub.css?v=1','/js/library.js?v=1','/css/collections.css','/css/style.css','/css/catalog.css','/css/catalog-unified.css?v=2','/css/dock.css','/css/overview-boxes.css','/css/product-page.css?v=3','/js/app.js','/js/product-page.js?v=3','/catalog.json','/manifest.webmanifest','/icons/plug.svg','/icons/plug-192.png','/icons/plug-512.png','/icons/plug-maskable-512.png','/icons/apple-touch-icon.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('plugmychat-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin||(req.cache==='only-if-cached'&&req.mode!=='same-origin'))return;
 const network=fetch(req);
 event.waitUntil(network.then(r=>r.ok?caches.open(CACHE).then(c=>c.put(req,r.clone())):undefined).catch(()=>{}));
 event.respondWith(network.catch(async()=>{
  const cache=await caches.open(CACHE);return await cache.match(req)||(req.mode==='navigate'?await cache.match('/')||Response.error():Response.error());
 }));
});
