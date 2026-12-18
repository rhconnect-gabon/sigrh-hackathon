// Candidature publique : envoi du formulaire et création du suivi.
const f=document.getElementById('f'),msg=document.getElementById('msg');
f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('button');b.disabled=true;msg.textContent='Envoi…';
try{const db=firebase.firestore(),r=db.collection('candidatures').doc(),lot=db.batch();
lot.set(r,{...Object.fromEntries(new FormData(f)),statut:'soumise',date:firebase.firestore.FieldValue.serverTimestamp()});
lot.set(db.doc('suivi/'+r.id),{statut:'soumise'});await lot.commit();
msg.textContent='Candidature envoyée. Numéro de dossier : '+r.id;f.reset();}
catch(x){msg.textContent='Envoi impossible. Vérifiez les champs et le réseau.';}
b.disabled=false;};
