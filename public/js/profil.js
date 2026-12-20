// Profil du compte connecté : photo de profil et présentation structurée du dossier agent.
// La photo est réduite sur le téléphone (carré 256 px, JPEG) puis stockée dans utilisateurs/{uid}.photo.
(()=>{
const db=firebase.firestore(),auth=firebase.auth(),zone=document.getElementById('z'),msg=document.getElementById('msg');
const PHOTO=/^data:image\/jpeg;base64,/;
const ROLES={agent:'Agent de l’État',rh:'Responsable RH',admin:'Administrateur'};
const ORDRE_METIER=['famille_de_metier','specialite','fonction_ou_emploi','precisez_la_fonction','precisez_le_domaine'];
let etat={}; // { u, profil, role, agent, params }

const creer=(tag,props,...enfants)=>{const e=document.createElement(tag);Object.assign(e,props||{});e.append(...enfants);return e;};
const fr=d=>/^\d{4}-\d\d-\d\d$/.test(d||'')?d.split('-').reverse().join('/'):(d||'');

// Photo ronde, ou initiale du nom quand il n'y a pas de photo
const avatar=(photo,nom)=>PHOTO.test(photo||'')
  ?creer('img',{className:'avatar',src:photo,alt:'Photo de profil'})
  :creer('span',{className:'avatar ini',textContent:(nom||'?').trim().charAt(0).toUpperCase()});

// Carte de profil : un titre et des lignes « libellé / valeur » (les valeurs vides sont ignorées)
const carte=(titre,lignes,...suite)=>{
  const l=lignes.filter(x=>x[1]);
  if(!l.length&&!suite.length)return null;
  const dl=creer('dl');
  l.forEach(([k,v])=>dl.append(creer('dt',{textContent:k}),creer('dd',{textContent:v})));
  return creer('section',{className:'pcarte'},creer('h2',{textContent:titre}),dl,...suite);
};

// Libellés lisibles des champs « extras » (inscription par familles de métiers, champs définis dans Paramètres)
const libelles=(agent,params)=>{
  const n={corps:'Corps'};
  for(const p of R.POSTES||[])for(const c of [...p.champs,...(R.COMMUN||[])])n[R.slug(c.l)]=c.l;
  for(const l of ['Famille de métier','Spécialité','Fonction ou emploi','Précisez la fonction'])n[R.slug(l)]=l;
  if(agent)for(const c of R.champs(params,agent.categorie))n[c.n.slice(2)]=c.l;
  return n;
};

// Réduit la photo choisie : carré centré, JPEG léger (moins de 55 000 caractères une fois encodé)
const reduire=async fichier=>{
  let src;
  try{src=await createImageBitmap(fichier);}
  catch(e){src=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=URL.createObjectURL(fichier);});}
  const l=src.width||src.naturalWidth,h=src.height||src.naturalHeight,c=Math.min(l,h);
  for(const [taille,q] of [[256,.8],[256,.65],[192,.6],[160,.5]]){
    const cv=document.createElement('canvas');cv.width=cv.height=taille;
    const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,taille,taille);
    g.drawImage(src,(l-c)/2,(h-c)/2,c,c,0,0,taille,taille);
    const d=cv.toDataURL('image/jpeg',q);
    if(d.length<55000)return d;
  }
  throw new Error('photo trop lourde');
};

const enregistrer=async photo=>{
  try{
    await db.doc('utilisateurs/'+etat.u.uid).update({photo});
    etat.profil.photo=photo;
    if(window.majAvatar)window.majAvatar(photo,etat.u.email);
    rendre(photo?'Photo enregistrée.':'Photo retirée.');
  }catch(e){rendre('Enregistrement impossible. Vérifiez le réseau et réessayez.');}
};

function rendre(info){
  const {u,profil,role,agent,params}=etat;
  zone.textContent='';
  const nom=agent?[agent.prenom,agent.nom].filter(Boolean).join(' '):u.email.split('@')[0];
  const sous=agent?[agent.grade,agent.direction].filter(Boolean).join(' · '):ROLES[role];

  // En-tête : photo, nom, fonction, actions sur la photo
  const fichier=creer('input',{type:'file',accept:'image/*',hidden:true});
  fichier.onchange=async()=>{
    const f=fichier.files[0];if(!f)return;
    msg.textContent='Traitement de la photo…';
    try{const d=await reduire(f);msg.textContent='';await enregistrer(d);}
    catch(e){msg.textContent='Photo non enregistrée. Essayez une autre image.';}
    fichier.value='';
  };
  const ajouter=creer('button',{type:'button',className:'btn',textContent:profil.photo?'Changer la photo':'Ajouter une photo'});
  ajouter.onclick=()=>fichier.click();
  const actions=creer('div',{className:'acts'},ajouter);
  if(profil.photo){
    const retirer=creer('button',{type:'button',className:'btn second',textContent:'Retirer la photo'});
    retirer.onclick=()=>enregistrer('');
    actions.append(retirer);
  }
  zone.append(creer('div',{className:'profil-tete'},avatar(profil.photo,nom),
    creer('div',{},creer('h2',{textContent:nom}),creer('p',{className:'sub',textContent:sous}),actions,fichier)));
  if(info)msg.textContent=info;

  // Cartes du dossier agent
  if(agent){
    const noms=libelles(agent,params),ex=agent.extras||{};
    const cles=Object.keys(ex).sort((a,b)=>{const i=ORDRE_METIER.indexOf(a),j=ORDRE_METIER.indexOf(b);return (i<0?99:i)-(j<0?99:j);});
    const hist=(agent.historique||[]).length
      ?creer('ul',{},...agent.historique.map(t=>creer('li',{textContent:t}))):null;
    [
      carte('Identité',[['Matricule',profil.matricule],['Nom',agent.nom],['Prénom',agent.prenom],['Sexe',agent.sexe==='M'?'Masculin':agent.sexe==='F'?'Féminin':agent.sexe],
        ['Date de naissance',fr(agent.naissance)],['E-mail',agent.email],['Téléphone',agent.telephone]]),
      carte('Poste et affectation',[['Catégorie',agent.categorie],['Grade',agent.grade],['Direction',agent.direction],
        ['Date de recrutement',fr(agent.recrutement)],['Situation',agent.statut]]),
      carte('Métier et compétences',cles.map(k=>[noms[k]||k.replace(/_/g,' '),String(ex[k]||'')])),
      carte('Carrière et retraite',[['Retraite prévue',fr(agent.retraite)]],...(hist?[creer('h3',{textContent:'Historique'}),hist]:[]))
    ].forEach(c=>c&&zone.append(c));
  }else if(role==='agent'){
    zone.append(creer('section',{className:'pcarte'},creer('h2',{textContent:'Dossier agent'}),
      creer('p',{textContent:'Votre compte n’est pas encore rattaché à un dossier agent. Une fois votre inscription validée, la direction des ressources humaines vous attribue un matricule.'})));
  }

  // Compte et accès rapides
  const date=profil.date&&profil.date.toDate?profil.date.toDate().toLocaleDateString('fr'):'';
  zone.append(carte('Compte',[['Adresse de connexion',u.email],['Rôle',ROLES[role]||role],['Compte créé le',date]]));
  const bas=creer('div',{className:'acts'});
  const lien=(t,h,c)=>creer('a',{className:'btn'+(c?' '+c:''),textContent:t,href:h});
  if(role==='admin'||role==='rh')bas.append(lien('Tableau de bord','/admin.html'));
  if(role==='agent'||role==='directeur')bas.append(lien('Mon dossier et mes demandes','/agent.html'));if(role==='directeur')bas.append(lien('Demandes de ma direction','/directeur.html'));
  const sortir=creer('button',{type:'button',className:'btn second',textContent:'Se déconnecter'});
  sortir.onclick=()=>auth.signOut().then(()=>{location.href='/';});
  bas.append(sortir);
  zone.append(bas);
}

auth.onAuthStateChanged(async u=>{
  zone.textContent='';
  if(!u){msg.innerHTML='<div class="cxbox"><div class="cxico">🔒</div><h2>Connexion requise</h2><p>Connectez-vous pour voir votre profil.</p><a class="cxbtn" href="/login.html">Se connecter</a></div>';return;}
  msg.textContent='Chargement…';
  try{
    const profil=(await db.doc('utilisateurs/'+u.uid).get()).data()||{};
    let agent=null;
    if(profil.matricule){const s=await db.doc('agents/'+profil.matricule).get();agent=s.exists?s.data():null;}
    const params=await R.params(db);
    etat={u,profil,role:profil.role||'agent',agent,params};
    msg.textContent='';
    rendre();
    if(window.majAvatar)window.majAvatar(profil.photo||'',u.email);
  }catch(e){msg.textContent='Profil indisponible. Vérifiez le réseau.';}
});
})();
