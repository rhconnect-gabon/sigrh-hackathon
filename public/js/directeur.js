// Page directeur : vérification des demandes de sa direction (première étape du circuit).
quand(async function voir(u){
const uid=(u&&u.uid)||firebase.auth().currentUser.uid;
const p=(await db.doc('utilisateurs/'+uid).get()).data()||{};
if(p.role!=='directeur'||!p.matricule){z.textContent='';el('p','Accès réservé aux directeurs liés à un dossier agent.');return;}
const dir=(await db.doc('agents/'+p.matricule).get()).data().direction;
const dem=await db.collection('demandes').where('direction','==',dir).where('statut','==','soumise').get();
z.textContent='';el('h1','Demandes de ma direction');el('p',dir);
el('h2','À vérifier ('+dem.size+')');
dem.forEach(d=>{const x=d.data(),k=carte();el('div',x.matricule+' : '+x.type+', '+x.detail,k);
for(const [t,statut] of [['Vérifier','vérifiée'],['Rejeter','rejetée']])bouton(t,async()=>{const lot=db.batch();lot.update(d.ref,{statut});
lot.set(db.collection('journal').doc(),{auteur:uid,action:statut,objet:d.id,date:firebase.firestore.FieldValue.serverTimestamp()});
await lot.commit();await voir(u);},k);});
});
