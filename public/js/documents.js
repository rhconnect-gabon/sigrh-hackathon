// Page Documents officiels : bibliothèque filtrée par catégorie de l'agent.
quand(async u=>{
z.textContent='';el('h1','Documents officiels');
const p=(await db.doc('utilisateurs/'+u.uid).get()).data()||{};
let cat='';
if(p.matricule){const a=(await db.doc('agents/'+p.matricule).get()).data();cat=(a&&a.categorie)||'';}
const q=v=>db.collection('bibliotheque').where('cibles','array-contains',v).get().then(s=>s.docs).catch(()=>[]);
const r=await Promise.all([q('toutes'),...(cat?[q(cat)]:[])]);
const m=new Map();
r.flat().forEach(d=>m.set(d.id,{...d.data(),id:d.id}));
const l=[...m.values()].filter(d=>!d.archive).sort((a,b)=>((b.date&&b.date.seconds)||0)-((a.date&&a.date.seconds)||0));
el('p',cat?'Documents de la catégorie '+cat+' et documents pour tous.':'Documents accessibles à tous. Les documents de votre catégorie apparaîtront quand votre compte sera relié à votre dossier agent.').className='sub';
if(!l.length){el('p','Aucun document disponible pour le moment.');return;}
for(const t of [...new Set(l.map(d=>d.type))]){
el('h2',t);
l.filter(d=>d.type===t).forEach(d=>{
const k=carte();
el('b',d.titre,k);
if(d.description)el('p',d.description,k);
bouton('Ouvrir',()=>R.ouvrir(db,d),k).classList.add('mini');});}
});

