// Page agents : liste des agents et délivrance d'attestations.
quand(async function voir(){
const [cands,dem,ag]=await Promise.all([db.collection('candidatures').where('statut','==','validée').get(),db.collection('demandes').where('statut','==','vérifiée').get(),db.collection('agents').get()]);
z.textContent='';const ids=new Set(ag.docs.map(d=>d.id));
el('h1','Agents et carrières');el('h2','Dossiers à créer');
cands.forEach(d=>{const c=d.data(),m='RH-'+d.id.slice(0,6).toUpperCase();if(ids.has(m))return;const k=carte();el('div',c.nom+', '+c.poste,k);
bouton('Créer le dossier agent',async()=>{const n=prompt('Date de naissance (AAAA-MM-JJ)');if(!/^\d{4}-\d\d-\d\d$/.test(n)||isNaN(Date.parse(n)))return;
const lot=db.batch();lot.set(db.doc('agents/'+m),{nom:c.nom,email:c.email,grade:'Débutant',direction:c.poste,naissance:n,retraite:(+n.slice(0,4)+AGE_RETRAITE)+n.slice(4),statut:'en activité',historique:[]});
trace(lot,'création du dossier',m);await lot.commit();await voir();},k);});
el('h2','Demandes à traiter');
dem.forEach(d=>{const x=d.data(),k=carte();el('div',x.matricule+' : '+x.type+', '+x.detail,k);
for(const [t,statut] of [['Valider','validée'],['Rejeter','rejetée']])bouton(t,async()=>{const lot=db.batch();lot.update(d.ref,{statut});
if(statut==='validée'){const maj={historique:firebase.firestore.FieldValue.arrayUnion(new Date().toLocaleDateString('fr')+' : '+x.type+', '+x.detail)};
if(x.type==='avancement')maj.grade=x.detail;if(x.type==='mutation')maj.direction=x.detail;if(x.type==='retraite')maj.statut='retraité';
lot.update(db.doc('agents/'+x.matricule),maj);}
trace(lot,statut,d.id);await lot.commit();await voir();},k);});
const limite=new Date();limite.setFullYear(limite.getFullYear()+1);
el('h2','Départs dans les 12 mois');
ag.forEach(d=>{const a=d.data();if(a.statut!=='retraité'&&a.retraite<=limite.toISOString().slice(0,10))el('p',a.nom+' : '+a.retraite);});
el('h2','Tous les agents ('+ag.size+')');ag.forEach(d=>{const k=carte(),a=d.data();fiche(a,d.id,k);bouton('Délivrer une attestation',async()=>{const r=db.collection('documents').doc(),lot=db.batch();lot.set(r,{type:a.statut==='retraité'?'Attestation de départ à la retraite':'Attestation de situation administrative',nom:a.nom,matricule:d.id,grade:a.grade,situation:a.statut,date:new Date().toLocaleDateString('fr')});trace(lot,'attestation',d.id);await lot.commit();location.href='/verif.html?c='+r.id;},k);});
});
