(function(){
if(!window.firebase||!firebase.auth||!firebase.firestore||!window.HTMLDialogElement)return;
var db,uid='',sources={},off=[],noms={},passe=false,dlg=null;
var NOMS={avancement:'Demande d’avancement',mutation:'Demande de mutation',retraite:'Demande de retraite'};
var st=document.createElement('style');
st.textContent='dialog.clo{width:94vw;max-width:500px;max-height:82vh;padding:0;border:0;border-radius:18px;background:#fff;color:#0b2a4a;overflow:hidden;font-family:Roboto,Arial,sans-serif}dialog.clo[open]{display:flex;flex-direction:column}dialog.clo::backdrop{background:rgba(4,18,46,.65)}.clo-t{display:flex;gap:8px;align-items:center;padding:10px;background:#0b2a4a;color:#fff}.clo-t b{flex:1}.clo-t button{width:auto;min-width:40px;height:40px;margin:0;padding:0 12px;border:0;border-radius:20px;background:#fff;color:#0b2a4a;font-weight:700}.clo-l{overflow:auto}.clo-l button{display:block;width:100%;margin:0;padding:12px 16px;border:0;border-left:4px solid #16a34a;border-bottom:1px solid #dde3ee;border-radius:0;background:#fff;color:#0b2a4a;text-align:left;font-size:14px;box-shadow:none}.clo-l span{display:block;color:#55637a;font-size:13px}.clo-l p{text-align:center;padding:20px}';
document.head.appendChild(st);
function cle(){return 'rhc_lues_'+uid;}
function lues(){try{return JSON.parse(localStorage.getItem(cle())||'[]');}catch(e){return [];}}
function lire(ids){try{localStorage.setItem(cle(),JSON.stringify(lues().concat(ids).slice(-2000)));}catch(e){}peindre();}
function nonLues(){var l=lues(),t=[];for(var k in sources)t=t.concat(sources[k]);return t.filter(function(x){return l.indexOf(x.id)<0;}).sort(function(a,b){return b.d-a.d;});}
function el(tag,txt,cls){var e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e;}
function peindre(){
  var liste=uid?nonLues():[],a=document.querySelector('a[aria-label="Notifications"]');
  if(a){var b=a.querySelector('.clc'),t=liste.length>99?'99+':String(liste.length);
    if(!liste.length){if(b)b.remove();}else{
      if(!b){a.style.position='relative';b=el('span','','clc');b.style.cssText='position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#dc2626;color:#fff;font:700 11px/18px sans-serif;text-align:center';a.appendChild(b);}
      if(b.textContent!==t)b.textContent=t;}}
  if(dlg)remplir(liste);
}
function remplir(liste){
  var z=dlg.querySelector('.clo-l');z.textContent='';
  if(!uid){z.appendChild(el('p','Connectez-vous pour voir vos notifications.'));return;}
  if(!liste.length){z.appendChild(el('p','Aucune notification non lue.'));return;}
  liste.forEach(function(x){
    var b=el('button');b.type='button';b.appendChild(el('b',x.titre));
    if(x.texte)b.appendChild(el('span',x.texte));
    if(x.d)b.appendChild(el('span',new Date(x.d).toLocaleString('fr')));
    b.onclick=function(){lire([x.id]);if(x.url&&x.url!==location.pathname){dlg.close();location.href=x.url;}};
    z.appendChild(b);
  });
}
function ouvrir(){
  if(dlg)return;
  dlg=el('dialog','','clo');var t=el('div','','clo-t'),z=el('div','','clo-l');t.appendChild(el('b','🔔 Notifications'));
  [['Tout lu',function(){lire(nonLues().map(function(x){return x.id;}));}],['⚙️',function(){dlg.close();var a=document.querySelector('a[aria-label="Notifications"]');if(a){passe=true;a.click();passe=false;}}],['✕',function(){dlg.close();}]].forEach(function(c){var b=el('button',c[0]);b.type='button';b.onclick=c[1];t.appendChild(b);});
  dlg.append(t,z);var moi=dlg;moi.addEventListener('close',function(){moi.remove();if(dlg===moi)dlg=null;});
  document.body.appendChild(dlg);dlg.showModal();remplir(nonLues());
}
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[aria-label="Notifications"],#nprList');
  if(!a||passe)return;
  e.preventDefault();e.stopPropagation();
  var p=document.getElementById('nprPanel');if(p)p.remove();
  ouvrir();
},true);
function ecouter(nom,q,fn){off.push(q.onSnapshot(function(s){var t=[];s.forEach(function(d){var v=d.data()||{},x=fn(d.id,v);if(x){x.d=v.date&&v.date.toMillis?v.date.toMillis():0;t.push(x);}});sources[nom]=t;peindre();},function(){}));}
function n(id,titre,texte,url){return {id:id,titre:titre,texte:texte,url:url};}
async function demarrer(u){
  db=firebase.firestore();var c=function(x){return db.collection(x);},p={},ag={};
  try{p=(await db.doc('utilisateurs/'+u.uid).get()).data()||{};}catch(e){return;}
  if(uid!==u.uid)return;
  var role=p.role||'agent',mat=p.matricule||'';
  if(role==='admin'||role==='rh'){
    ecouter('cand',c('candidatures').where('statut','==','soumise').limit(50),function(id,d){return n('cand-'+id,'Nouvelle candidature',(d.nom||'')+' — '+(d.poste||''),'/admin.html');});
    ecouter('insc',c('inscriptions').where('statut','==','soumise').limit(50),function(id,d){return n('insc-'+id,'Nouvelle inscription',(d.prenom||'')+' '+(d.nom||''),'/admin.html');});
    ecouter('dem',c('demandes').where('statut','==','vérifiée').limit(50),function(id,d){return n('dem-'+id+'-v','Demande à traiter',(NOMS[d.type]||'Demande')+' — '+(d.matricule||''),'/admin.html');});
    ecouter('comptes',c('utilisateurs').orderBy('date','desc').limit(50),function(id,d){noms[id]=d.email;return id===u.uid?null:n('cpt-'+id,'Nouveau compte',d.email,'/admin.html');});
    if(role==='admin')ecouter('journal',c('journal').orderBy('date','desc').limit(50),function(id,d){return d.auteur===u.uid?null:n('jr-'+id,d.action||'Action',(noms[d.auteur]||'Utilisateur')+' · '+(d.objet||''),'/admin.html');});
    return;
  }
  if(mat){try{ag=(await db.doc('agents/'+mat).get()).data()||{};}catch(e){}}
  if(uid!==u.uid)return;
  if(role==='directeur'&&ag.direction)ecouter('dir',c('demandes').where('direction','==',ag.direction).where('statut','==','soumise').limit(50),function(id,d){return n('dem-'+id+'-s','Demande à vérifier',(NOMS[d.type]||'Demande')+' — '+(d.matricule||''),'/directeur.html');});
  if(mat)ecouter('mine',c('demandes').where('matricule','==',mat).limit(50),function(id,d){return n('moi-'+id+'-'+d.statut,(NOMS[d.type]||'Demande')+' : '+d.statut,d.motif||d.detail||'','/agent.html');});
  var cibles=['tous'];if(mat)cibles.push('matricule:'+mat);if(ag.categorie)cibles.push('categorie:'+ag.categorie);
  cibles.forEach(function(x,i){ecouter('msg'+i,c('messages').where('cible','==',x).limit(30),function(id,d){return d.archive?null:n('msg-'+id,d.titre||'Message',d.texte||'','/');});});
  ['toutes',ag.categorie].filter(Boolean).forEach(function(x,i){ecouter('bib'+i,c('bibliotheque').where('cibles','array-contains',x).limit(30),function(id,d){return d.archive?null:n('bib-'+id,'Nouveau document',d.titre,'/documents.html');});});
}
firebase.auth().onAuthStateChanged(function(u){off.forEach(function(f){f();});off=[];sources={};noms={};uid=u?u.uid:'';peindre();if(u)demarrer(u);});
var att=0;new MutationObserver(function(){if(att)return;att=requestAnimationFrame(function(){att=0;var a=document.querySelector('a[aria-label="Notifications"]');if(a&&!a.querySelector('.clc')&&uid&&nonLues().length)peindre();});}).observe(document.documentElement,{childList:true,subtree:true});
})();
