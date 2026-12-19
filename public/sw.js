// Service worker RHConnect v13 : réseau d'abord (5 s), cache en secours, SDK Firebase en cache, page hors ligne.
// Les données Firestore (autre domaine) ne passent jamais par ce cache.
const V='rhconnect-v14',RT='rhconnect-sdk-v1';
const CORE=['/','/img/fond.jpg','/admin.html','/agent.html','/agents.html','/candidature.html','/css/style.css','/directeur.html','/documents.html','/favicon.ico','/img/banniere.jpg','/img/icon-180.png','/img/icon-192.png','/img/icon-32.png','/img/icon-512.png','/img/icon-64.png','/img/icon-maskable-512.png','/img/logo.png','/index.html','/inscription.html','/js/adm-agents.js','/js/adm-base.js','/js/adm-com.js','/js/adm-demo.js','/js/adm-dossiers.js','/js/adm-effectifs.js','/js/adm-gestion.js','/js/adm-ministeres.js','/js/adm-plus.js','/js/adm-rapports.js','/js/adm-start.js','/js/adm-synthese.js','/js/administrations.js','/js/agent.js','/js/agents.js','/js/app.js','/js/candidature.js','/js/commun.js','/js/directeur.js','/js/documents.js','/js/guide-widget.js','/js/inscription.js','/js/login-plus.js','/js/metier.js','/js/notif.js','/js/offline.js','/js/postes.js','/js/profil.js','/js/regles.js','/js/suivi.js','/js/verif.js','/login.html','/manifest.webmanifest','/offline.html','/profil.html','/suivi.html','/verif.html'];
const CDN=['https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(Promise.all([
 caches.open(V).then(c=>Promise.allSettled(CORE.map(u=>c.add(new Request(u,{cache:'reload'}))))),
 caches.open(RT).then(c=>Promise.allSettled(CDN.map(u=>c.add(u))))]));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==RT).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
async function netFirst(r){
 const c=await caches.open(V);
 try{
  const res=await Promise.race([fetch(r),new Promise((_,j)=>setTimeout(j,5000))]);
  if(res&&res.ok)c.put(r,res.clone());
  return res;
 }catch(e){
  const m=await c.match(r,{ignoreSearch:true});
  if(m)return m;
  if(r.mode==='navigate')return (await c.match('/offline.html'))||Response.error();
  return Response.error();
 }
}
async function cacheFirst(r){
 const c=await caches.open(RT),m=await c.match(r);
 if(m)return m;
 try{const res=await fetch(r);if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res;}
 catch(e){return Response.error();}
}
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.origin===location.origin){e.respondWith(netFirst(r));return;}
 if(u.hostname==='www.gstatic.com'&&u.pathname.indexOf('/firebasejs/')===0)e.respondWith(cacheFirst(r));
});
