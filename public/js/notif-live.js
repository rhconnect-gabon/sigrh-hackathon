/* notif-live.js : signaux d'activité en direct (application ouverte) -> sonnerie, vibration, notification, pastille sur la cloche */
(function(){
'use strict';
if(!window.firebase||!firebase.auth||!firebase.firestore||!window.appNotif)return;
var db=firebase.firestore(),N=window.appNotif,uid='',off=[],unread=0,pt=0,ABASE='/#notifications';
var NOMS={avancement:'Demande d’avancement',mutation:'Demande de mutation',retraite:'Demande de départ à la retraite'};
function ls(k,d){try{var v=localStorage.getItem(k);return v===null?d:JSON.parse(v);}catch(e){return d;}}
function ss(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function K(s){return 'rhc_live_'+s+'_'+uid;}

/* pastille sur la cloche de l'en-tête */
function paintBell(){
  var a=document.querySelector('a[aria-label="Notifications"]'),b=a&&a.querySelector('.nlv'),t=unread>99?'99+':String(unread);
  if(!a)return;
  if(unread>0){
    a.style.position='relative';
    if(!b){b=document.createElement('span');b.className='nlv';
      b.style.cssText='position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#dc2626;color:#fff;font:700 11px/18px system-ui,sans-serif;text-align:center;box-shadow:0 0 0 2px #fff;pointer-events:none';
      a.appendChild(b);}
    if(b.textContent!==t)b.textContent=t;
  }else if(b)b.remove();
}
function setUnread(n){
  unread=Math.max(0,n);ss(K('unread'),unread);paintBell();
  try{var p=unread>0?(navigator.setAppBadge&&navigator.setAppBadge(unread)):(navigator.clearAppBadge&&navigator.clearAppBadge());if(p&&p.catch)p.catch(function(){});}catch(e){}
}
new MutationObserver(function(){if(pt)return;pt=requestAnimationFrame(function(){pt=0;paintBell();});}).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[aria-label="Notifications"]');if(a&&uid)setUnread(0);});
function onHash(){if(uid&&location.hash==='#notifications')setUnread(0);}
addEventListener('hashchange',onHash);

/* signal : 1re lecture silencieuse (historique), ensuite son + vibration + notification pour chaque nouveauté */
function feed(name,items,fromCache){
  var pk=K('p_'+name),seen=ls(K('seen'),[]);
  if(!ls(pk,false)){
    if(fromCache)return;
    items.forEach(function(x){if(seen.indexOf(x.id)<0)seen.push(x.id);});
    ss(K('seen'),seen.slice(-500));ss(pk,true);return;
  }
  var fresh=items.filter(function(x){return seen.indexOf(x.id)<0;});
  if(!fresh.length)return;
  fresh.forEach(function(x){seen.push(x.id);});
  ss(K('seen'),seen.slice(-500));
  setUnread(unread+fresh.length);
  if(fresh.length<=3)fresh.forEach(function(x){N.afficher(x.titre,x.corps,x.url);});
  else N.afficher(fresh.length+' nouvelles notifications','Ouvrez RHConnect Gabon pour les consulter.',ABASE);
}
function listen(name,q,map){
  off.push(q.onSnapshot({includeMetadataChanges:true},function(s){
    var items=[];s.forEach(function(d){var m=map(d.id,d.data()||{});if(m)items.push(m);});
    feed(name,items,s.metadata.fromCache);
  },function(){}));
}

async function start(u){
  var p={},ag={},col=function(c){return db.collection(c);};
  try{p=(await db.doc('utilisateurs/'+u.uid).get()).data()||{};}catch(e){return;}
  var role=p.role||'agent',mat=p.matricule||'';
  if(role==='admin'||role==='rh'){
    listen('cand',col('candidatures').where('statut','==','soumise').limit(50),function(id,d){return{id:'cand-'+id,titre:'Nouvelle candidature',corps:((d.poste||'')+(d.nom?' — '+d.nom:'')).slice(0,110),url:'/admin.html'};});
    listen('insc',col('inscriptions').where('statut','==','soumise').limit(50),function(id,d){return{id:'insc-'+id,titre:'Nouvelle inscription à valider',corps:(((d.prenom||'')+' '+(d.nom||'')).trim()).slice(0,110),url:'/admin.html'};});
    listen('dem',col('demandes').where('statut','==','vérifiée').limit(50),function(id,d){return{id:'dem-'+id+'-v',titre:'Demande à traiter',corps:(NOMS[d.type]||'Demande')+' — matricule '+(d.matricule||''),url:'/admin.html'};});
    return;
  }
  if(mat){try{ag=(await db.doc('agents/'+mat).get()).data()||{};}catch(e){}}
  if(role==='directeur'&&ag.direction){
    listen('dir',col('demandes').where('direction','==',ag.direction).where('statut','==','soumise').limit(50),function(id,d){return{id:'dem-'+id+'-s',titre:'Demande à vérifier',corps:(NOMS[d.type]||'Demande')+' — matricule '+(d.matricule||''),url:'/directeur.html'};});
  }
  var cibles=['tous'];
  if(mat){cibles.push('matricule:'+mat);if(ag.categorie)cibles.push('categorie:'+ag.categorie);}
  cibles.forEach(function(c,i){
    listen('msg'+i,col('messages').where('cible','==',c).limit(30),function(id,d){return d.archive?null:{id:'msg-'+id,titre:d.titre||'Nouveau message',corps:String(d.texte||'').slice(0,110),url:ABASE};});
  });
  if(mat){
    listen('mine',col('demandes').where('matricule','==',mat).limit(50),function(id,d){
      if(d.statut!=='validée'&&d.statut!=='rejetée')return null;
      return{id:'dem-'+id+'-'+d.statut,titre:(NOMS[d.type]||'Demande')+(d.statut==='validée'?' validée':' rejetée'),corps:'Consultez « Mon dossier » pour le détail.',url:ABASE};
    });
  }
}

firebase.auth().onAuthStateChanged(function(u){
  off.forEach(function(f){try{f();}catch(e){}});off=[];
  if(!u){uid='';return;}
  uid=u.uid;unread=ls(K('unread'),0);paintBell();onHash();
  start(u);
});
})();
