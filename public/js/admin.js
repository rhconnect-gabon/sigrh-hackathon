const db=firebase.firestore(),msg=document.getElementById('msg'),liste=document.getElementById('liste');
let stop;
firebase.auth().onAuthStateChanged(u=>{
if(stop)stop();liste.textContent='';
if(!u){msg.innerHTML='<a href="/login.html">Connectez-vous</a> avec un compte RH.';return;}
stop=db.collection('candidatures').orderBy('date','desc').limit(50).onSnapshot(s=>{
msg.textContent=s.size?'':'Aucune candidature pour le moment.';liste.textContent='';
s.forEach(d=>{const c=d.data(),bloc=document.createElement('div');
bloc.style.cssText='background:#fff;border-radius:12px;padding:14px;margin:12px 0';
for(const t of [c.nom,c.poste+', '+c.diplome,c.email,'Statut : '+c.statut+(c.motif?' ('+c.motif+')':'')]){const p=document.createElement('div');p.textContent=t;bloc.append(p);}
if(c.statut==='soumise')for(const [texte,statut] of [['Valider','validée'],['Rejeter','rejetée']]){
const b=document.createElement('button');b.className='btn';b.textContent=texte;
b.onclick=()=>{const maj={statut};
if(statut==='rejetée'){const m=prompt('Motif du rejet');if(!m)return;maj.motif=m;}
const lot=db.batch();lot.update(d.ref,maj);lot.set(db.doc('suivi/'+d.id),{statut});
lot.set(db.collection('journal').doc(),{auteur:u.uid,action:statut,objet:d.id,date:firebase.firestore.FieldValue.serverTimestamp()});
lot.commit().catch(()=>msg.textContent='Action refusée. Vérifiez le réseau et vos droits.');};
bloc.append(b);}
liste.append(bloc);});
},()=>msg.textContent='Accès refusé : ce compte n’a pas le rôle RH ou administrateur.');
});
