// Administration : compléments (photos de profil, libellés des champs métier, délai moyen de traitement).
// Chargé après adm-base.js ; utilisé par les onglets Synthèse, Agents, Dossiers et Comptes.
(()=>{
const PHOTO=/^data:image\/jpeg;base64,/;

// Photo ronde du compte, ou initiale du nom quand il n'y a pas de photo
A.avatar=(photo,nom)=>PHOTO.test(photo||'')
  ?h('img',{class:'avatar',src:photo,alt:''})
  :h('span',{class:'avatar ini'},(String(nom||'?').trim().charAt(0)||'?').toUpperCase());

// Photos des comptes, indexées par le matricule du dossier agent auquel ils sont reliés
A.photos=comptes=>{
  const p={};
  (comptes||[]).forEach(u=>{if(u.matricule&&PHOTO.test(u.photo||''))p[u.matricule]=u.photo;});
  return p;
};

// Libellé lisible d'un champ « extras » : la clé est le libellé sans accents ni apostrophes
let noms=null;
A.libelle=cle=>{
  if(!noms){
    noms={corps:'Corps'};
    const ajouter=c=>{noms[R.slug(c.l)]=c.l;};
    (R.POSTES||[]).forEach(p=>p.champs.forEach(ajouter));
    (R.COMMUN||[]).forEach(ajouter);
    ['Famille de métier','Spécialité','Fonction ou emploi','Précisez la fonction'].forEach(l=>{noms[R.slug(l)]=l;});
    try{Object.keys(A.params.formulaires||{}).forEach(cat=>R.champs(A.params,cat).forEach(c=>{noms[c.n.slice(2)]=c.l;}));}catch(e){}
  }
  return noms[cle]||String(cle).replace(/_/g,' ');
};

// Délai moyen entre le dépôt d'un dossier et la décision (validation ou rejet), lu dans le journal d'audit
A.delaiMoyen=async(candidatures,inscriptions)=>{
  try{
    const s=await db.collection('journal').where('action','in',['validée','rejetée']).limit(1000).get();
    const decision={}; // objet « collection/id » -> date de la décision la plus récente
    s.docs.forEach(d=>{
      const j=d.data();if(!j.date||!j.date.toMillis)return;
      const t=j.date.toMillis();if(!(decision[j.objet]>t))decision[j.objet]=t;
    });
    const delais=[];
    const lire=(coll,liste)=>liste.forEach(x=>{
      const t=decision[coll+'/'+x.id];
      if(t&&x.date&&x.date.toMillis&&x.statut!=='soumise')delais.push((t-x.date.toMillis())/86400000);
    });
    lire('candidatures',candidatures);lire('inscriptions',inscriptions);
    const ok=delais.filter(d=>d>=0);
    if(!ok.length)return{texte:'—',n:0};
    const moy=ok.reduce((a,b)=>a+b,0)/ok.length;
    return{texte:moy<1?Math.max(1,Math.round(moy*24))+' h':(Math.round(moy*10)/10).toString().replace('.',',')+' j',n:ok.length};
  }catch(e){return{texte:'—',n:0};}
};
})();
