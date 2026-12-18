(()=>{
const db=firebase.firestore(),f=document.getElementById('f'),msg=document.getElementById('msg'),ex=document.getElementById('extras'),cat=document.getElementById('categorie');
let P=R.DEF;
const majExtras=()=>{
ex.textContent='';
for(const c of R.champs(P,cat.value)){
const l=document.createElement('label'),i=document.createElement('input');
i.type=c.t;i.name=c.n;i.required=c.r;i.maxLength=100;
l.append(c.l+(c.r?' *':''),i);ex.append(l);}};
(async()=>{
P=await R.params(db);
cat.append(...P.categories.map(c=>new Option(c,c)));
cat.onchange=majExtras;majExtras();})();
f.onsubmit=async e=>{
e.preventDefault();
const b=f.querySelector('button.btn');b.disabled=true;msg.textContent='Envoi…';
try{
const v=Object.fromEntries(new FormData(f)),sup={};
for(const k of Object.keys(v))if(k.startsWith('x_')){sup[k.slice(2)]=String(v[k]).slice(0,100);delete v[k];}
if(!R.valide(v.naissance))throw new Error('date');
const r=db.collection('inscriptions').doc(),lot=db.batch();
lot.set(r,{...v,extras:sup,statut:'soumise',date:firebase.firestore.FieldValue.serverTimestamp()});
lot.set(db.doc('suivi/'+r.id),{statut:'soumise'});
await lot.commit();
msg.textContent='Inscription envoyée. Numéro de dossier : '+r.id+' (à conserver pour le suivi).';
f.reset();majExtras();}
catch(x){msg.textContent='Envoi impossible. Vérifiez les champs et le réseau.';}
b.disabled=false;};
})();

