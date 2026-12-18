// Service worker RHConnect : réseau d'abord, cache en secours, page hors ligne.
// Les données Firestore (autre domaine) ne passent jamais par ce cache.
const V='rhconnect-v10',BASE=['/','/offline.html','/css/style.css','/js/app.js','/img/logo.png','/img/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
const r=e.request,u=new URL(r.url);
if(r.method!=='GET'||u.origin!==location.origin)return;
e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c));}return res;})
.catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('/offline.html'):Response.error()))));});
