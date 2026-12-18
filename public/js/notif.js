(()=>{
const z=document.getElementById('notifs');
firebase.auth().onAuthStateChanged(async u=>{
if(!u){z.innerHTML='<p><a href="/login.html">Connectez-vous</a> pour voir vos messages.</p>';return;}
const db=firebase.firestore(),cibles=['tous'];
try{
const p=(await db.doc('utilisateurs/'+u.uid).get()).data()||{};
if(p.matricule){
cibles.push('matricule:'+p.matricule);
const a=(await db.doc('agents/'+p.matricule).get()).data();
if(a&&a.categorie)cibles.push('categorie:'+a.categorie);}
}catch(e){}
const r=await Promise.all(cibles.map(c=>db.collection('messages').where('cible','==',c).get().then(s=>s.docs).catch(()=>[])));
const l=r.flat().map(d=>({...d.data(),id:d.id})).filter(m=>!m.archive)
.sort((a,b)=>((b.date&&b.date.seconds)||0)-((a.date&&a.date.seconds)||0)).slice(0,20);
z.textContent='';
if(!l.length){const p=document.createElement('p');p.textContent='Aucune notification.';z.append(p);return;}
for(const m of l){
const k=document.createElement('div'),t=document.createElement('b'),d=document.createElement('p'),x=document.createElement('p');
k.className='k';t.textContent=m.titre;
d.className='sub';d.textContent=m.date&&m.date.toDate?m.date.toDate().toLocaleDateString('fr'):'';
x.style.whiteSpace='pre-wrap';x.textContent=m.texte;
k.append(t,d,x);z.append(k);}
});
})();

