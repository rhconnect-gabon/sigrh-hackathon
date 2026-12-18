// Suivi public d'un dossier par numéro (statut uniquement).
const msg=document.getElementById('msg');
document.getElementById('f').onsubmit=async e=>{e.preventDefault();msg.textContent='Recherche…';
try{const d=await firebase.firestore().doc('suivi/'+document.getElementById('n').value.trim()).get();
msg.textContent=d.exists?'Statut : '+d.data().statut:'Aucun dossier avec ce numéro.';}
catch(x){msg.textContent='Recherche impossible. Vérifiez le réseau.';}};
