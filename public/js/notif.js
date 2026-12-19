// Notifications de l'agent : alerte de départ à la retraite, décisions sur ses demandes et messages ciblés.
// Tout est calculé à l'ouverture de la page à partir de Firestore (pas de serveur, donc aucun envoi automatique).
(()=>{
const z=document.getElementById('notifs');
const NOMS={avancement:'Demande d’avancement',mutation:'Demande de mutation',retraite:'Demande de départ à la retraite'};
const jma=d=>/^\d{4}-\d\d-\d\d$/.test(d||'')?d.split('-').reverse().join('/'):'';

// Une notification : titre, ligne secondaire, texte ; « alerte » ajoute un liseré jaune
const carte=(titre,sous,texte,alerte)=>{
  const k=document.createElement('div'),t=document.createElement('b');
  k.className=alerte?'k alerte':'k';t.textContent=titre;k.append(t);
  if(sous){const d=document.createElement('p');d.className='sub';d.textContent=sous;k.append(d);}
  if(texte){const x=document.createElement('p');x.style.whiteSpace='pre-wrap';x.textContent=texte;k.append(x);}
  return k;
};

firebase.auth().onAuthStateChanged(async u=>{
  if(!u){z.innerHTML='<p><a href="/login.html">Connectez-vous</a> pour voir vos messages.</p>';return;}
  const db=firebase.firestore(),cibles=['tous'];
  let agent=null,matricule='';
  try{
    const p=(await db.doc('utilisateurs/'+u.uid).get()).data()||{};
    if(p.matricule){
      matricule=p.matricule;cibles.push('matricule:'+matricule);
      agent=(await db.doc('agents/'+matricule).get()).data();
      if(agent&&agent.categorie)cibles.push('categorie:'+agent.categorie);
    }
  }catch(e){}
  const liste=[];

  // 1. Alerte de départ à la retraite : dans les 12 mois, ou échéance déjà dépassée
  if(agent&&agent.statut!=='retraité'&&agent.retraite){
    const lim=new Date();lim.setFullYear(lim.getFullYear()+1);
    const auj=new Date().toISOString().slice(0,10),depasse=agent.retraite<auj;
    if(agent.retraite<=lim.toISOString().slice(0,10))
      liste.push(carte(depasse?'Échéance de départ dépassée':'Départ à la retraite à venir','Date prévue : '+jma(agent.retraite),
        depasse?'La date prévue est passée. Rapprochez-vous de la direction des ressources humaines.'
               :'Vous pouvez déposer une demande de départ à la retraite depuis « Mon dossier ».',true));
  }

  // 2. Décisions de la RH sur les demandes de l'agent (avancement, mutation, retraite)
  if(matricule){
    try{
      const s=await db.collection('demandes').where('matricule','==',matricule).get();
      s.docs.map(d=>d.data()).filter(d=>d.statut&&!['soumise','vérifiée'].includes(d.statut)).forEach(d=>
        liste.push(carte(NOMS[d.type]||'Demande',(d.statut==='validée'?'Validée':'Rejetée')+' par la direction des ressources humaines',d.detail)));
    }catch(e){}
  }

  // 3. Messages ciblés : à tous, à un matricule, à une catégorie
  const r=await Promise.all(cibles.map(c=>db.collection('messages').where('cible','==',c).get().then(s=>s.docs).catch(()=>[])));
  r.flat().map(d=>({...d.data(),id:d.id})).filter(m=>!m.archive)
    .sort((a,b)=>((b.date&&b.date.seconds)||0)-((a.date&&a.date.seconds)||0)).slice(0,20)
    .forEach(m=>liste.push(carte(m.titre,m.date&&m.date.toDate?m.date.toDate().toLocaleDateString('fr'):'',m.texte)));

  z.textContent='';
  if(!liste.length){const p=document.createElement('p');p.textContent='Aucune notification.';z.append(p);return;}
  z.append(...liste);
});
})();
