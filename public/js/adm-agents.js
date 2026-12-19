// Administration : onglets Agents et Demandes (création, modification, attestation, traitement des demandes).
(()=>{
const SITUATIONS=['en activité','suspendu','détaché','retraité','archivé'];

A.champsAgent=(cat,edition)=>[
...(edition?[]:[{n:'matricule',l:'Matricule (vide = généré automatiquement)',max:20}]),
{n:'nom',l:'Nom',r:true,max:80},
{n:'prenom',l:'Prénom',r:true,max:80},
{n:'sexe',l:'Sexe',t:'select',o:[['','—'],['M','Masculin'],['F','Féminin']]},
{n:'naissance',l:'Date de naissance',t:'date',r:true},
{n:'email',l:'E-mail',t:'email',max:120},
{n:'telephone',l:'Téléphone',t:'tel',max:30},
...(edition?[{n:'categorie',l:'Catégorie',t:'select',r:true,o:[['','Choisir…'],...A.params.categories]}]:[]),
{n:'grade',l:'Grade / fonction',r:true,max:120},
{n:'direction',l:'Direction / ministère',r:true,max:150},
{n:'recrutement',l:'Date de recrutement',t:'date'},
...(edition?[{n:'statut',l:'Situation',t:'select',o:SITUATIONS}]:[]),
...R.champs(A.params,cat)];

A.sauveAgent=async(v,ag,source)=>{
if(!R.valide(v.naissance))throw new Error('Date de naissance invalide.');
const extras={},base={};
for(const k of Object.keys(v)){if(k.startsWith('x_'))extras[k.slice(2)]=v[k];else base[k]=v[k];}
const m=ag?ag.id:String(base.matricule||'RH-'+Date.now().toString(36).slice(-6)).toUpperCase();
if(!/^[A-Z0-9-]{3,20}$/.test(m))throw new Error('Matricule invalide (lettres, chiffres et tirets).');
delete base.matricule;
base.retraite=R.retraite(base.naissance,A.params.ageRetraite);base.extras=extras;
const lot=db.batch(),ref=db.doc('agents/'+m);
if(ag){lot.update(ref,base);A.trace(lot,'modification du dossier',m);}
else{
if((await ref.get()).exists)throw new Error('Ce matricule existe déjà.');
lot.set(ref,{...base,statut:'en activité',historique:[],creation:TS()});A.trace(lot,'création du dossier',m);
if(source)lot.update(source.ref,{matricule:m});
if(base.email){const us=await db.collection('utilisateurs').where('email','==',base.email.toLowerCase()).get();
us.forEach(x=>{if(!x.data().matricule)lot.update(x.ref,{matricule:m});});}}
await lot.commit();return m;};

A.nouvelAgent=async(pre={},source)=>{
let cat=pre.categorie;
if(!cat){const c=await A.form('Catégorie de l’agent',[{n:'categorie',l:'Catégorie',t:'select',r:true,o:[['','Choisir…'],...A.params.categories]}],{},'Continuer');
if(!c)return false;cat=c.categorie;}
const val={...pre};for(const [k,x] of Object.entries(pre.extras||{}))val['x_'+k]=x;
const v=await A.form('Dossier agent · catégorie '+cat,A.champsAgent(cat,false),val,'Créer le dossier');
if(!v)return false;v.categorie=cat;
for(const [k,x] of Object.entries(pre.extras||{}))if(!('x_'+k in v))v['x_'+k]=x;
const m=await A.sauveAgent(v,null,source);A.ok('Dossier agent créé : '+m);return true;};

const modifier=async a=>{
const val={...a};for(const [k,x] of Object.entries(a.extras||{}))val['x_'+k]=x;
const v=await A.form('Modifier '+a.id,A.champsAgent(a.categorie,true),val);
if(!v)return;await A.sauveAgent(v,a);A.ok('Dossier modifié.');await A.maj();};

const attestation=async a=>{
const r=db.collection('documents').doc(),lot=db.batch();
lot.set(r,{type:a.statut==='retraité'?'Attestation de départ à la retraite':'Attestation de situation administrative',nom:A.nomComplet(a),matricule:a.id,grade:a.grade,situation:a.statut,date:new Date().toLocaleDateString('fr')});
A.trace(lot,'attestation',a.id);await lot.commit();location.href='/verif.html?c='+r.id;};

const changerSituation=async(a,statut)=>{
const lot=db.batch();lot.update(a.ref,{statut});A.trace(lot,statut==='archivé'?'archivage':'réactivation',a.id);await lot.commit();await A.maj();};

const supprimerAgent=async a=>{
if(!confirm('Supprimer définitivement le dossier de '+A.nomComplet(a)+' ?'))return;
const lot=db.batch();lot.delete(a.ref);A.trace(lot,'suppression du dossier',a.id);await lot.commit();A.ok('Dossier supprimé.');await A.maj();};

A.onglet('agents','Agents',async z=>{
const [ag,us]=await Promise.all([A.charge('agents'),A.charge('users').catch(()=>[])]);const photos=A.photos(us);ag.sort((x,y)=>A.nomComplet(x).localeCompare(A.nomComplet(y)));
z.append(h('div',{class:'acts'},
A.bouton('Nouvel agent',async()=>{if(await A.nouvelAgent())await A.maj();}),
A.bouton('Exporter en CSV',()=>A.csv('agents',[['Matricule','Nom','Prénom','Sexe','Naissance','E-mail','Téléphone','Catégorie','Grade','Direction','Recrutement','Situation','Retraite prévue'],
...ag.map(a=>[a.id,a.nom,a.prenom,a.sexe,a.naissance,a.email,a.telephone,a.categorie,a.grade,a.direction,a.recrutement,a.statut,a.retraite])]),'second'),
A.role==='admin'&&A.demoBouton?A.demoBouton(ag):null));
A.liste(z,ag,{archives:true,arch:a=>a.statut==='archivé',
filtres:[{l:'Tous les ministères',o:A.MIN||[],f:(a,v)=>A.ministereDe(a)===v},{l:'Toutes les catégories',o:[...A.params.categories,['_','Non classé']],f:(a,v)=>(a.categorie||'_')===v},{l:'Toutes les situations',o:SITUATIONS,f:(a,v)=>a.statut===v}],
texte:a=>[a.id,a.nom,a.prenom,a.categorie,a.grade,a.direction,a.email].join(' '),
carte:a=>h('div',{class:'k'},
h('div',{class:'tete'},h('span',{class:'qui'},A.avatar(photos[a.id],A.nomComplet(a)),h('b',null,A.nomComplet(a))),A.statut(a.statut)),
h('p',{class:'sub'},a.id+' · Catégorie '+(a.categorie||'non classé')),
h('p',{class:'sub'},a.grade+' · '+a.direction),
a.email?h('p',{class:'sub'},a.email+(a.telephone?' · '+a.telephone:'')):null,
h('p',{class:'sub'},'Retraite prévue : '+(a.retraite||'—')),
Object.keys(a.extras||{}).length?h('p',{class:'sub'},Object.entries(a.extras).map(([k,x])=>A.libelle(k)+' : '+x).join(' · ')):null,
(a.historique||[]).length?h('details',null,h('summary',null,'Historique ('+a.historique.length+')'),a.historique.map(t=>h('p',{class:'sub'},t))):null,
h('div',{class:'acts'},
A.bouton('Modifier',()=>modifier(a)),
A.bouton('Attestation',()=>attestation(a),'second'),
a.statut==='archivé'?A.bouton('Réactiver',()=>changerSituation(a,'en activité'),'second'):A.bouton('Archiver',()=>changerSituation(a,'archivé'),'second'),
A.role==='admin'?A.bouton('Supprimer',()=>supprimerAgent(a),'danger'):null))});
});

const TYPES={avancement:'Avancement',mutation:'Mutation',retraite:'Départ à la retraite'};
const traiter=async(d,statut)=>{
const lot=db.batch();lot.update(d.ref,{statut});
if(statut==='validée'){
const maj={historique:firebase.firestore.FieldValue.arrayUnion(new Date().toLocaleDateString('fr')+' : '+d.type+', '+d.detail)};
if(d.type==='avancement')maj.grade=d.detail;
if(d.type==='mutation')maj.direction=d.detail;
if(d.type==='retraite')maj.statut='retraité';
lot.update(db.doc('agents/'+d.matricule),maj);}
A.trace(lot,statut,d.id);await lot.commit();A.ok(statut==='validée'?'Demande validée.':'Demande rejetée.');await A.maj();};

A.onglet('demandes','Demandes',async z=>{
const [dm,ag]=await Promise.all([A.charge('dem'),A.charge('agents')]);
const nom=Object.fromEntries(ag.map(a=>[a.id,A.nomComplet(a)]));
dm.sort((x,y)=>(x.statut==='vérifiée'?0:1)-(y.statut==='vérifiée'?0:1));
A.liste(z,dm,{filtres:[{l:'Toutes les situations',o:[['soumise','Chez le directeur'],['vérifiée','À valider (RH)'],['validée','Validées'],['rejetée','Rejetées']],f:(d,v)=>d.statut===v}],
texte:d=>[d.matricule,d.type,d.detail,nom[d.matricule]].join(' '),
carte:d=>h('div',{class:'k'},
h('div',{class:'tete'},h('b',null,TYPES[d.type]||d.type),A.statut(d.statut)),
h('p',{class:'sub'},(nom[d.matricule]||'Agent inconnu')+' · '+d.matricule),
h('p',null,d.detail),
h('div',{class:'acts'},
d.statut==='vérifiée'?[A.bouton('Valider',()=>traiter(d,'validée')),A.bouton('Rejeter',()=>traiter(d,'rejetée'),'danger')]:null,
A.role==='admin'?A.bouton('Supprimer',async()=>{if(!confirm('Supprimer cette demande ?'))return;const lot=db.batch();lot.delete(d.ref);A.trace(lot,'suppression',d.id);await lot.commit();await A.maj();},'danger'):null))});
});
})();

