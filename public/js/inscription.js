// Inscription publique d'un fonctionnaire : listes ministère et secteur, champs par catégorie, envoi du dossier.
(()=>{
const db=firebase.firestore(),f=document.getElementById('f'),msg=document.getElementById('msg'),ex=document.getElementById('extras'),cat=document.getElementById('categorie');
let P=R.DEF;
const mi=document.getElementById('min'),se=document.getElementById('sec'),au=document.getElementById('autre'),ai=document.getElementById('aut'),di=document.getElementById('direction');
mi.append(new Option('Choisir le ministère ou l’administration…',''),...R.ADMIN.map((m,i)=>new Option(m[0],i)));
const AUTRE='Autre secteur (à préciser)';
const syncDir=()=>{const m=R.ADMIN[mi.value];if(!m||!se.value){di.value='';return;}
const s=se.value===AUTRE?(ai.value.trim()):se.value;di.value=s?(m[0]+' — '+s).slice(0,149):'';};
mi.onchange=()=>{se.textContent='';const m=R.ADMIN[mi.value];au.style.display='none';ai.required=false;
if(m){se.append(new Option('Choisir le secteur ou la direction…',''),...m[1].map(x=>new Option(x,x)),new Option(AUTRE,AUTRE));}syncDir();};
se.onchange=()=>{const a=se.value===AUTRE;au.style.display=a?'':'none';ai.required=a;syncDir();};
ai.oninput=syncDir;
mi.onchange();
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
syncDir();const v=Object.fromEntries(new FormData(f)),sup={};
if(!v.direction)throw new Error('direction');
for(const k of Object.keys(v))if(k.startsWith('x_')){sup[k.slice(2)]=String(v[k]).slice(0,100);delete v[k];}
if(!R.valide(v.naissance))throw new Error('date');
const r=db.collection('inscriptions').doc(),lot=db.batch();
lot.set(r,{...v,extras:sup,statut:'soumise',date:firebase.firestore.FieldValue.serverTimestamp()});
lot.set(db.doc('suivi/'+r.id),{statut:'soumise'});
await lot.commit();
msg.textContent='Inscription envoyée. Numéro de dossier : '+r.id+' (à conserver pour le suivi).';
f.reset();majExtras();mi.onchange();}
catch(x){msg.textContent='Envoi impossible. Vérifiez les champs et le réseau.';}
b.disabled=false;};
})();

