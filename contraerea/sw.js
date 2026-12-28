// Rete prima, copia locale se manca la connessione. La cache ha un prefisso proprio:
// l'origine github.io è condivisa con le altre app dello stesso account.
const PREFISSO='contraerea-',CACHE=PREFISSO+'v6',FILE=["./", "index.html", "core.js", "scena.js", "piano.js", "pianificazione.html", "three.min.js", "manifest.webmanifest", "icona-180.png", "icona-192.png", "icona-512.png"];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILE)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(PREFISSO)&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const c=r.clone();e.waitUntil(caches.open(CACHE).then(q=>q.put(e.request,c)))}return r})
  .catch(()=>caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||Response.error())))});
