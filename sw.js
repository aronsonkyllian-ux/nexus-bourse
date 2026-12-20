// Radar Invest : réseau d'abord (les données changent chaque jour), cache en secours hors ligne.
// Remplace l'ancien service worker Nexus : on vide tous les anciens caches.
const C="radar-invest-v24";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html","style.css?v=24","lightweight-charts.standalone.production.js","app.js?v=24","pf.js?v=24","ui.js?v=24","manifest.json","icons/icon-192.png","icons/favicon-32.png"])).catch(()=>{}))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{});return r}).catch(()=>caches.match(e.request)))});
