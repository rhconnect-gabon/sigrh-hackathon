// Administration : socle commun (accès Firestore, onglets, formulaires, journal d'audit, utilitaires).
const db=firebase.firestore(),TS=()=>firebase.firestore.FieldValue.serverTimestamp();
const A={role:'',u:null,params:R.DEF,ordre:[],tok:0};
const $=(s,r=document)=>r.querySelector(s);
function h(t,a,...c){
const e=document.createElement(t);
for(const k in a||{}){const v=a[k];if(v==null||v===false)continue;
if(k==='class')e.className=v;else if(k.slice(0,2)==='on')e[k]=v;else e.setAttribute(k,v===true?'':v);}
c.flat(9).forEach(x=>{if(x!=null&&x!==false)e.append(x.nodeType?x:document.createTextNode(x));});
return e;}
A.msg=t=>{$('#msg').textContent=t||'';};
A.ok=t=>{const e=h('div',{class:'toast',role:'status'},t);document.body.append(e);setTimeout(()=>e.remove(),3500);};
A.dateJ=ts=>ts&&ts.toDate?ts.toDate().toLocaleDateString('fr'):'';
A.dateH=ts=>ts&&ts.toDate?ts.toDate().toLocaleString('fr'):'';
A.nomComplet=a=>[a.prenom,a.nom].filter(Boolean).join(' ');
A.trace=(lot,action,objet)=>lot.set(db.collection('journal').doc(),{auteur:A.u.uid,action,objet,date:TS()});
const BC={soumise:'att',vérifiée:'att',validée:'ok',rejetée:'ko','en activité':'ok',retraité:'gris',archivé:'gris',suspendu:'ko',détaché:'att'};
A.badge=(t,c)=>h('span',{class:'badge b-'+c},t);
A.statut=s=>A.badge(s==='soumise'?'À traiter':s,BC[s]||'gris');
A.bouton=(t,fn,cls='')=>h('button',{type:'button',class:'btn mini '+cls,onclick:async e=>{
const b=e.currentTarget;b.disabled=true;
try{await fn();}catch(x){console.error(x);A.ok(x.code?'Action refusée ou impossible ('+x.code+').':(x.message||'Action impossible.'));}
b.disabled=false;}},t);

A.form=(titre,champs,val={},ok='Enregistrer')=>new Promise(res=>{
const d=h('dialog',{class:'dlg'}),f=h('form',{method:'dialog'});let out=null;
const opt=o=>{const [k,l]=Array.isArray(o)?o:[o,o];return[k,l];};
f.append(h('h2',null,titre));
for(const c of champs){
const v=val[c.n]??'';let i;
if(c.t==='select')i=h('select',{name:c.n,required:c.r},c.o.map(o=>{const [k,l]=opt(o);return h('option',{value:k,selected:String(k)===String(v)},l);}));
else if(c.t==='textarea')i=h('textarea',{name:c.n,rows:c.rows||4,required:c.r,maxlength:c.max},v);
else if(c.t==='cases')i=h('div',null,c.o.map(o=>{const [k,l]=opt(o);return h('label',{class:'case'},h('input',{type:'checkbox',name:c.n,value:k,checked:(v||[]).includes(k)}),l);}));
else i=h('input',{type:c.t||'text',name:c.n,value:v,required:c.r,maxlength:c.max,placeholder:c.ph,accept:c.accept,min:c.min,max:c.maxv});
f.append(c.t==='cases'?h('fieldset',null,h('legend',null,c.l),i):h('label',null,c.l+(c.r?' *':''),i));
}
f.append(h('button',{class:'btn',value:'ok'},ok),h('button',{type:'button',class:'btn second',onclick:()=>d.close()},'Annuler'));
f.onsubmit=()=>{out={};for(const c of champs){
if(c.t==='cases')out[c.n]=[...f.querySelectorAll('input[name="'+c.n+'"]:checked')].map(x=>x.value);
else{const i=f.elements[c.n];out[c.n]=c.t==='file'?(i.files[0]||null):c.t==='number'?(i.value===''?'':+i.value):i.value.trim();}}};
d.addEventListener('close',()=>{d.remove();res(d.returnValue==='ok'?out:null);});
d.append(f);document.body.append(d);d.showModal();});

A.liste=(parent,items,o)=>{
const F=o.filtres||[],est=o.arch||(i=>!!i.archive);
const q=h('input',{type:'search',placeholder:'Rechercher…'});
const sel=F.map(f=>h('select',null,h('option',{value:''},f.l),f.o.map(x=>{const [k,l]=Array.isArray(x)?x:[x,x];return h('option',{value:k},l);})));
const arc=o.archives?h('label',{class:'case'},h('input',{type:'checkbox'}),'Afficher les archives'):null;
const res=h('div'),nb=h('p',{class:'sub'});
const m=()=>{const t=q.value.toLowerCase(),a=!!(arc&&arc.firstChild.checked);
const r=items.filter(i=>(!o.archives||est(i)===a)&&(!t||o.texte(i).toLowerCase().includes(t))&&F.every((f,k)=>!sel[k].value||f.f(i,sel[k].value)));
nb.textContent=r.length+' résultat'+(r.length>1?'s':'');
res.replaceChildren(...(r.length?r.map(x=>o.carte(x)):[h('p',null,o.vide||'Aucun élément.')]));};
[q,...sel].forEach(e=>{e.oninput=m;e.onchange=m;});
if(arc)arc.firstChild.onchange=m;
parent.append(h('div',{class:'barre'},q,sel,arc),nb,res);m();};

A.csv=(nom,lignes)=>{
const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
const t='\ufeff'+lignes.map(l=>l.map(q).join(';')).join('\r\n');
const a=h('a',{href:URL.createObjectURL(new Blob([t],{type:'text/csv;charset=utf-8'})),download:nom+'.csv'});
document.body.append(a);a.click();a.remove();};

const Q={
cand:()=>db.collection('candidatures').orderBy('date','desc').limit(500),
insc:()=>db.collection('inscriptions').orderBy('date','desc').limit(500),
agents:()=>db.collection('agents'),
dem:()=>db.collection('demandes'),
msg:()=>db.collection('messages').orderBy('date','desc').limit(100),
docs:()=>db.collection('bibliotheque').orderBy('date','desc').limit(200),
users:()=>db.collection('utilisateurs'),
jour:()=>db.collection('journal').orderBy('date','desc').limit(100)};
A.charge=async n=>(await Q[n]().get()).docs.map(d=>({...d.data(),id:d.id,ref:d.ref}));

A.onglet=(id,titre,rendu,admin)=>A.ordre.push({id,titre,rendu,admin:!!admin});
A.rendre=async()=>{
const vis=A.ordre.filter(o=>!o.admin||A.role==='admin'),id=location.hash.slice(1),o=vis.find(x=>x.id===id)||vis[0],t=++A.tok;
document.querySelectorAll('.onglets button').forEach(b=>b.setAttribute('aria-selected',b.dataset.id===o.id));
const cont=h('div');$('#z').replaceChildren(cont);A.msg('Chargement…');
try{await o.rendu(cont);if(t===A.tok)A.msg('');}
catch(e){console.error(e);if(t===A.tok)A.msg('Accès refusé ou réseau indisponible. ['+((e||{}).code||(e||{}).message)+']');}};
A.maj=async()=>{const y=scrollY;await A.rendre();scrollTo(0,y);};

