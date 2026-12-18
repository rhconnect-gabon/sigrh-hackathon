// Page agent : dossier de l'agent connecté, carrière et demandes (fonctions dans commun.js).
quand(async function voir(u){
z.textContent='';el('h1','Mon dossier');
const m=(await db.doc('utilisateurs/'+u.uid).get()).data()?.matricule;
if(!m){msg.textContent='Aucun matricule n’est encore lié à ce compte.';return;}
fiche((await db.doc('agents/'+m).get()).data(),m,carte());
el('h2','Nouvelle demande');
for(const [t,type,q] of [['Demander un avancement','avancement','Nouveau grade'],['Demander une mutation','mutation','Nouvelle direction'],['Demander mon départ à la retraite','retraite','Date de départ souhaitée']])
bouton(t,async()=>{const detail=prompt(q);if(!detail)return;await db.collection('demandes').add({matricule:m,type,detail,statut:'soumise'});await voir(u);});
el('h2','Mes demandes');
(await db.collection('demandes').where('matricule','==',m).get()).forEach(d=>el('p',d.data().type+' : '+d.data().detail+' ('+d.data().statut+')'));
});
