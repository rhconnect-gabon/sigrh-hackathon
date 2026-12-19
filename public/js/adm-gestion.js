// Administration : comptes et rôles, journal d'audit, paramètres.
(()=>{
const ROLES=[['directeur','Directeur'],['agent','Agent'],['rh','Responsable RH'],['admin','Administrateur']];

A.onglet('comptes','Comptes',async z=>{
const [us,ag]=await Promise.all([A.charge('users'),A.charge('agents')]);
const nom=Object.fromEntries(ag.map(a=>[a.id,A.nomComplet(a)]));
us.sort((x,y)=>String(x.email).localeCompare(String(y.email)));
z.append(h('p',{class:'sub'},'Reliez chaque compte à un dossier agent : l’agent verra alors son dossier, ses messages et les documents de sa catégorie. Un compte est relié automatiquement à la création du dossier si l’e-mail est identique.'));
A.liste(z,us,{
filtres:[
{l:'Tous les rôles',o:ROLES,f:(u,v)=>(u.role||'agent')===v},
{l:'Tous les comptes',o:[['sans','Sans dossier agent'],['avec','Avec dossier agent']],f:(u,v)=>v==='sans'?!u.matricule:!!u.matricule}],
texte:u=>[u.email,u.matricule,u.role,nom[u.matricule]].join(' '),
carte:u=>h('div',{class:'k'},
h('div',{class:'tete'},h('span',{class:'qui'},A.avatar(u.photo,u.email),h('b',null,u.email||u.id)),A.badge((ROLES.find(r=>r[0]===(u.role||'agent'))||[0,'Agent'])[1],u.role==='admin'?'ok':'att')),
h('p',{class:'sub'},u.matricule?'Dossier agent : '+u.matricule+(nom[u.matricule]?' · '+nom[u.matricule]:''):'Aucun dossier agent relié'),
h('div',{class:'acts'},A.bouton('Modifier',async()=>{
const champs=[...(A.role==='admin'?[{n:'role',l:'Rôle',t:'select',o:ROLES}]:[]),{n:'matricule',l:'Matricule du dossier agent (vide = délier)',max:20}];
const v=await A.form('Compte '+(u.email||''),champs,{role:u.role||'agent',matricule:u.matricule||''});
if(!v)return;
const mat=(v.matricule||'').toUpperCase(),maj={};
if(mat){if(!/^[A-Z0-9-]{3,20}$/.test(mat))throw new Error('Matricule invalide.');
if(!(await db.doc('agents/'+mat).get()).exists)throw new Error('Aucun agent avec ce matricule.');}
if(A.role==='admin'){
if(u.id===A.u.uid&&v.role!=='admin')throw new Error('Vous ne pouvez pas retirer votre propre rôle administrateur.');
maj.role=v.role;}
maj.matricule=mat||firebase.firestore.FieldValue.delete();
const lot=db.batch();lot.update(u.ref,maj);A.trace(lot,'compte modifié',u.id);await lot.commit();A.ok('Compte mis à jour.');await A.maj();})))});
},true);

A.onglet('params','Paramètres',async z=>{
const P=A.params;
z.append(h('div',{class:'k'},
h('h3',null,'Catégories et règles'),
h('p',null,'Catégories : '+P.categories.join(', ')),
h('p',null,'Âge de départ à la retraite : '+P.ageRetraite+' ans'),
h('p',{class:'sub'},'Valeurs de départ à vérifier et adapter à la réglementation gabonaise en vigueur.'),
h('div',{class:'acts'},A.bouton('Modifier',async()=>{
const v=await A.form('Catégories et règles',[
{n:'categories',l:'Catégories de fonctionnaires (une par ligne)',t:'textarea',rows:7,r:true,max:300},
{n:'age',l:'Âge de départ à la retraite',t:'number',r:true,min:50,maxv:70}],{categories:P.categories.join('\n'),age:P.ageRetraite});
if(!v)return;
const cats=[...new Set(v.categories.split('\n').map(s=>s.trim()).filter(Boolean))];
if(!cats.length||cats.some(c=>c.length>20||c.includes(',')))throw new Error('Catégories invalides (20 caractères maximum, sans virgule).');
await db.doc('parametres/general').set({categories:cats,ageRetraite:v.age,formulaires:P.formulaires||{}});
A.params=await R.params(db);A.ok('Paramètres enregistrés.');await A.maj();}))));

z.append(h('div',{class:'k'},
h('h3',null,'Formulaire d’inscription par catégorie'),
h('p',{class:'sub'},'Chaque catégorie peut demander des informations supplémentaires lors de l’inscription d’un fonctionnaire. Une ligne par champ, au format : Libellé|type|oui ou non (obligatoire). Types : text, date, number, email.'),
...P.categories.map(c=>h('p',null,h('b',null,c+' : '),R.champs(P,c).map(x=>x.l+(x.r?' *':'')).join(', ')||'aucun champ supplémentaire')),
h('div',{class:'acts'},A.bouton('Modifier les champs',async()=>{
const val={};P.categories.forEach(c=>{val['f_'+R.slug(c)]=(P.formulaires||{})[c]||'';});
const v=await A.form('Champs par catégorie',P.categories.map(c=>({n:'f_'+R.slug(c),l:'Catégorie '+c,t:'textarea',rows:3,max:600,ph:'Corps|text|oui'})),val);
if(!v)return;
const f={};P.categories.forEach(c=>{const t=v['f_'+R.slug(c)];if(t)f[c]=t;});
await db.doc('parametres/general').set({categories:P.categories,ageRetraite:P.ageRetraite,formulaires:f});
A.params=await R.params(db);A.ok('Formulaires enregistrés.');await A.maj();}))));
},true);

A.onglet('journal','Journal',async z=>{
const [j,us]=await Promise.all([A.charge('jour'),A.charge('users')]);
const em=Object.fromEntries(us.map(u=>[u.id,u.email]));
z.append(h('p',{class:'sub'},'Les 100 dernières actions effectuées par les responsables RH et administrateurs.'),
h('div',{class:'acts'},A.bouton('Exporter en CSV',()=>A.csv('journal',[['Date','Auteur','Action','Objet'],...j.map(x=>[A.dateH(x.date),em[x.auteur]||x.auteur,x.action,x.objet])]),'second')));
A.liste(z,j,{texte:x=>[x.action,x.objet,em[x.auteur]].join(' '),
carte:x=>h('div',{class:'k'},h('b',null,x.action),h('p',{class:'sub'},A.dateH(x.date)+' · '+(em[x.auteur]||x.auteur)),h('p',{class:'sub'},'Objet : '+x.objet))});
},true);
})();

