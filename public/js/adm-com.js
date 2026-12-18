// Administration : communication (messages ciblés et documents officiels).
(()=>{
const libelleCible=c=>c==='tous'?'Tous les utilisateurs':c.startsWith('categorie:')?'Catégorie '+c.slice(10):'Agent '+c.slice(10);

A.onglet('messages','Messages',async z=>{
const ms=await A.charge('msg');
z.append(h('div',{class:'acts'},A.bouton('Nouveau message',async()=>{
const v=await A.form('Nouveau message',[
{n:'titre',l:'Objet',r:true,max:150},
{n:'texte',l:'Message',t:'textarea',r:true,max:2000,rows:6},
{n:'type',l:'Destinataires',t:'select',o:[['tous','Tous les utilisateurs'],['categorie','Une catégorie'],['matricule','Un agent (matricule)']]},
{n:'categorie',l:'Catégorie (si choisie ci-dessus)',t:'select',o:A.params.categories},
{n:'matricule',l:'Matricule (si choisi ci-dessus)',max:20}],{},'Envoyer');
if(!v)return;
const mat=v.matricule.toUpperCase();
if(v.type==='matricule'){
if(!/^[A-Z0-9-]{3,20}$/.test(mat)){A.ok('Indiquez un matricule valide.');return;}
if(!(await db.doc('agents/'+mat).get()).exists){A.ok('Matricule inconnu.');return;}}
const cible=v.type==='tous'?'tous':v.type==='categorie'?'categorie:'+v.categorie:'matricule:'+mat;
const lot=db.batch();
lot.set(db.collection('messages').doc(),{titre:v.titre,texte:v.texte,cible,auteur:A.u.uid,date:TS(),archive:false});
A.trace(lot,'message envoyé',cible);await lot.commit();A.ok('Message envoyé.');await A.maj();})));
A.liste(z,ms,{archives:true,texte:m=>[m.titre,m.texte,m.cible].join(' '),
carte:m=>h('div',{class:'k'},
h('div',{class:'tete'},h('b',null,m.titre),A.badge(libelleCible(m.cible),'att')),
h('p',{class:'sub'},A.dateH(m.date)),
h('p',{class:'texte'},m.texte),
h('div',{class:'acts'},
A.bouton(m.archive?'Désarchiver':'Archiver',async()=>{const lot=db.batch();lot.update(m.ref,{archive:!m.archive});A.trace(lot,m.archive?'désarchivage':'archivage',m.id);await lot.commit();await A.maj();},'second'),
A.role==='admin'?A.bouton('Supprimer',async()=>{if(!confirm('Supprimer ce message ?'))return;const lot=db.batch();lot.delete(m.ref);A.trace(lot,'suppression',m.id);await lot.commit();await A.maj();},'danger'):null))});
});

const TYPES=['Modèle officiel','Texte réglementaire','Circulaire ou note','Autre'];
const cibles=()=>[['toutes','Toutes les catégories'],...A.params.categories.map(c=>[c,'Catégorie '+c])];
const lectureFichier=f=>new Promise((ok,ko)=>{const x=new FileReader();x.onload=()=>ok(x.result);x.onerror=ko;x.readAsDataURL(f);});

const nouveau=async()=>{
const v=await A.form('Nouveau document',[
{n:'titre',l:'Titre',r:true,max:200},
{n:'type',l:'Type',t:'select',o:TYPES},
{n:'description',l:'Description',t:'textarea',rows:3,max:500},
{n:'cibles',l:'Visible par',t:'cases',o:cibles()},
{n:'source',l:'Contenu',t:'select',o:[['fichier','Fichier (PDF, Word… 650 Ko maximum)'],['lien','Lien web'],['texte','Texte saisi']]},
{n:'fichier',l:'Fichier',t:'file',accept:'.pdf,.doc,.docx,.xls,.xlsx,.png,.jpg'},
{n:'lien',l:'Lien web (https://…)',t:'url',max:300},
{n:'texte',l:'Texte',t:'textarea',rows:8,max:20000}],{cibles:['toutes']},'Publier');
if(!v)return;
if(!v.cibles.length)throw new Error('Choisissez au moins une catégorie.');
const r=db.collection('bibliotheque').doc(),lot=db.batch();
const d={titre:v.titre,type:v.type,description:v.description,cibles:v.cibles.includes('toutes')?['toutes']:v.cibles,source:v.source,date:TS(),auteur:A.u.uid,archive:false};
if(v.source==='lien'){if(!/^https?:\/\//.test(v.lien))throw new Error('Lien invalide.');d.lien=v.lien;}
else if(v.source==='texte'){if(!v.texte)throw new Error('Saisissez le texte.');d.texte=v.texte;}
else{
const f=v.fichier;
if(!f)throw new Error('Choisissez un fichier.');
if(f.size>650*1024)throw new Error('Fichier trop volumineux (650 Ko maximum).');
const nom=f.name.slice(0,100);
d.fichier={nom,taille:f.size};
lot.set(db.doc('fichiers/'+r.id),{data:await lectureFichier(f),nom,mime:f.type||'application/octet-stream'});}
lot.set(r,d);A.trace(lot,'document publié',r.id);await lot.commit();A.ok('Document publié.');await A.maj();};

const modifierDoc=async d=>{
const v=await A.form('Modifier le document',[
{n:'titre',l:'Titre',r:true,max:200},
{n:'type',l:'Type',t:'select',o:TYPES},
{n:'description',l:'Description',t:'textarea',rows:3,max:500},
{n:'cibles',l:'Visible par',t:'cases',o:cibles()}],d);
if(!v)return;if(!v.cibles.length)throw new Error('Choisissez au moins une catégorie.');
v.cibles=v.cibles.includes('toutes')?['toutes']:v.cibles;
const lot=db.batch();lot.update(d.ref,v);A.trace(lot,'document modifié',d.id);await lot.commit();A.ok('Document modifié.');await A.maj();};

A.onglet('docs','Documents',async z=>{
const dc=await A.charge('docs');
z.append(h('p',{class:'sub'},'Les modèles officiels et textes réglementaires publiés ici sont visibles par les agents des catégories choisies, dans « Documents officiels ».'),
h('div',{class:'acts'},A.bouton('Nouveau document',nouveau)));
A.liste(z,dc,{archives:true,filtres:[{l:'Tous les types',o:TYPES,f:(d,v)=>d.type===v}],
texte:d=>[d.titre,d.description,d.type,(d.cibles||[]).join(' ')].join(' '),
carte:d=>h('div',{class:'k'},
h('div',{class:'tete'},h('b',null,d.titre),A.badge(d.type,'att')),
d.description?h('p',null,d.description):null,
h('p',{class:'sub'},'Visible par : '+((d.cibles||[]).includes('toutes')?'toutes les catégories':(d.cibles||[]).join(', '))),
h('p',{class:'sub'},({fichier:'Fichier : '+(d.fichier?d.fichier.nom:''),lien:'Lien web',texte:'Texte saisi'})[d.source]+' · publié le '+A.dateJ(d.date)),
h('div',{class:'acts'},
A.bouton('Ouvrir',()=>R.ouvrir(db,d)),
A.bouton('Modifier',()=>modifierDoc(d),'second'),
A.bouton(d.archive?'Désarchiver':'Archiver',async()=>{const lot=db.batch();lot.update(d.ref,{archive:!d.archive});A.trace(lot,d.archive?'désarchivage':'archivage',d.id);await lot.commit();await A.maj();},'second'),
A.role==='admin'?A.bouton('Supprimer',async()=>{if(!confirm('Supprimer définitivement ce document ?'))return;const lot=db.batch();lot.delete(d.ref);if(d.source==='fichier')lot.delete(db.doc('fichiers/'+d.id));A.trace(lot,'suppression',d.id);await lot.commit();await A.maj();},'danger'):null))});
});
})();

