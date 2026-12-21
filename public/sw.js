// Service worker RHConnect v13 : réseau d'abord (5 s), cache en secours, SDK Firebase en cache, page hors ligne.
// Les données Firestore (autre domaine) ne passent jamais par ce cache.
const V='rhconnect-v49',RT='rhconnect-sdk-v1';
const CORE=['/','/js/cloche.js','/js/choix.js','/js/qr.js','/img/qr.png','/js/notif-live.js','/js/structures.js','/js/adm-structures.js','/notif-pro.js','/img/fond.jpg','/admin.html','/agent.html','/agents.html','/candidature.html','/css/style.css','/directeur.html','/documents.html','/favicon.ico','/img/banniere.jpg','/img/icon-180.png','/img/icon-192.png','/img/icon-32.png','/img/icon-512.png','/img/icon-64.png','/img/icon-maskable-512.png','/img/logo.png','/index.html','/inscription.html','/js/adm-agents.js','/js/adm-base.js','/js/adm-com.js','/js/adm-demo.js','/js/adm-dossiers.js','/js/adm-effectifs.js','/js/adm-gestion.js','/js/adm-ministeres.js','/js/adm-plus.js','/js/adm-rapports.js','/js/adm-start.js','/js/adm-synthese.js','/js/administrations.js','/js/agent.js','/js/agents.js','/js/app.js','/js/candidature.js','/js/commun.js','/js/directeur.js','/js/documents.js','/js/guide-widget.js','/js/demarches.js','/js/inscription.js','/js/login-plus.js','/js/metier.js','/js/notif.js','/js/offline.js','/js/postes.js','/js/profil.js','/js/regles.js','/js/suivi.js','/js/verif.js','/login.html','/manifest.webmanifest','/offline.html','/profil.html','/suivi.html','/verif.html'];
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


// ══════ RHConnect Gabon notifications pro : push appli fermée, vibration par type, urgence, ne pas déranger ══════
var _NPV = { message:[120,60,120], ami:[100,50,100,50,200], paiement:[80,40,80,40,240], alert:[300,100,300,100,300,100,500], 'default':[200,100,200] };
function _nprType(t) {
  t = String(t || '').toLowerCase();
  if (/urgent|alerte|alert/.test(t)) return 'alert';
  if (/paiement|payment|abonnement/.test(t)) return 'paiement';
  if (/message|chat/.test(t)) return 'message';
  if (/like|aim[eé]|ami|invit/.test(t)) return 'ami';
  return 'default';
}
function _nprShow(title, options, type) {
  return caches.open('rhconnect-notif-settings')
    .then(function (c) { return c.match(self.registration.scope + '__notif_settings__'); })
    .then(function (r) { return r ? r.json() : {}; })
    .catch(function () { return {}; })
    .then(function (s) {
      s = s || {};
      var urgent = (type === 'alert');
      options.vibrate = _NPV[type] || _NPV['default'];
      if (s.vibration === false) delete options.vibrate;
      if (urgent) options.requireInteraction = true;
      var d = s.dnd;
      if (d && d.on && !urgent) {
        var t = new Date(), n = t.getHours() * 60 + t.getMinutes();
        var f = function (h) { var p = String(h || '0:0').split(':'); return (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0); };
        var a = f(d.from), b = f(d.to);
        if (a <= b ? (n >= a && n < b) : (n >= a || n < b)) { options.silent = true; delete options.vibrate; }
      }
      return self.registration.showNotification(title, options);
    });
}
self.addEventListener('push', function (event) {
  var p = {};
  try { p = event.data ? event.data.json() : {}; } catch (e) { p = { notification: { title: 'RHConnect Gabon', body: event.data ? event.data.text() : '' } }; }
  var n = p.notification || {}, d = p.data || {};
  var title = n.title || d.title || d.titre || p.title || 'RHConnect Gabon';
  var body = n.body || d.body || d.message || p.body || '';
  var url = d.url || d.link || (p.fcmOptions && p.fcmOptions.link) || './';
  var type = _nprType((d.type || d.tag || '') + ' ' + title + ' ' + body);
  var options = { body: body, tag: d.tag || ('rhconnect-' + type), renotify: true, data: { url: url }, actions: [{ action: 'open', title: '👀 Voir' }, { action: 'dismiss', title: '✕ Ignorer' }] };
  var ico = n.icon || d.icon || 'img/icon-192.png';
  if (ico) { options.icon = ico; options.badge = ico; }
  event.waitUntil(_nprShow(title, options, type));
});
self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  if (event.action === 'dismiss') return;
  var url = new URL((event.notification.data && event.notification.data.url) || './', self.registration.scope).href;
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if ('focus' in list[i]) { list[i].focus(); if ('navigate' in list[i]) list[i].navigate(url); return; }
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
