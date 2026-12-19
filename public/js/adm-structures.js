// Administration : « Gestion des ministères et administrations » (réservé à l'administrateur).
(()=>{
const S=R.structures,N=S.N,REF=()=>db.doc('parametres/structures');
const TYPES=[['ministere','Ministère'],['administration','Autre administration'],['delegue','Ministre délégué (rattaché à un ministère)']];
const TL=Object.fromEntries(TYPES),AGENCE=/^Établissements? ou agences? publi/;
const lire=async()=>{const s=await REF().get();return s.exists?s.data():null;};
const sync=d=>{if(d&&S.appliquer(d,true)&&A.MIN){const n=R.ADMIN.map(x=>x[0]).filter(x=>!AGENCE.test(x));A.MIN.length=0;A.MIN.push(...n);}};
const ecrire=async(d,action,objet)=>{const lot=db.batch();lot.set(REF(),{...d,maj:firebase.firestore.FieldValue.serverTimestamp()});A.trace(lot,'structure : '+action,String(objet).slice(0,120));await lot.commit();sync(d);};
const newId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const cats=()=>[...new Set([...(R.CATEGORIES||[]),'Autres administrations'])].map(c=>[c,c]);
const ministres=d=>d.liste.filter(x=>x.type!=='delegue').map(x=>[x.id,x.nom]);
const trouve=(d,id)=>{const s=d.liste.find(y=>y.id===id);if(!s)throw new Error('Structure introuvable. Rechargez la page.');return s;};
const nomOk=(v,max)=>{const n=String(v||'').trim().replace(/\s+/g,' ');if(!n)throw new Error('Intitulé obligatoire.');if(n.length>max)throw new Error('Intitulé trop long.');return n;};
const longOk=(nom,dirs)=>{if((dirs||[]).some(y=>(nom+' — '+y.nom).length>149))throw new Error('Intitulé trop long : « ministère — direction » dépasse 149 caractères.');};
const dirsDe=(d,s)=>[...(s.directions||[]),...d.liste.filter(y=>y.tutelle===s.id).map(y=>({nom:'Ministre délégué : '+y.nom}))];
const fn=d=>d.fonctions||(d.fonctions=[]);
const SANSDOC='Liste non initialisée.';

const ajouter=async()=>{const d=await lire();if(!d)throw new Error(SANSDOC);
const v=await A.form('Ajouter un ministère ou une administration',[{n:'nom',l:'Intitulé',r:true,max:90},{n:'type',l:'Type',t:'select',o:TYPES,r:true},{n:'cat',l:'Catégorie',t:'select',o:cats()},{n:'tutelle',l:'Ministère de tutelle (obligatoire pour un ministre délégué)',t:'select',o:[['','—'],...ministres(d)]}],{type:'ministere',cat:cats()[0][0],tutelle:''});
if(!v)return;
const nom=nomOk(v.nom,90);
if(d.liste.some(x=>N(x.nom)===N(nom)))throw new Error('Cette structure existe déjà.');
let tutelle='';
if(v.type==='delegue'){const t=d.liste.find(x=>x.id===v.tutelle&&x.type!=='delegue');if(!t)throw new Error('Choisissez le ministère de tutelle.');tutelle=t.id;longOk(t.nom,[{nom:'Ministre délégué : '+nom}]);}
d.liste.push({id:newId('s'),nom,type:v.type||'ministere',cat:v.cat||'Autres administrations',actif:true,tutelle,anciens:[],directions:[]});
await ecrire(d,'ajout',nom);await A.maj();};

const modifier=async id=>{const d=await lire();if(!d)throw new Error(SANSDOC);const s=trouve(d,id);
const ch=[{n:'nom',l:'Intitulé',r:true,max:90},{n:'cat',l:'Catégorie',t:'select',o:cats()}];
if(s.type==='delegue')ch.push({n:'tutelle',l:'Ministère de tutelle',t:'select',o:ministres(d),r:true});
const v=await A.form('Modifier : '+s.nom,ch,{nom:s.nom,cat:s.cat||'Autres administrations',tutelle:s.tutelle||''});if(!v)return;
const nom=nomOk(v.nom,90);
if(d.liste.some(x=>x.id!==s.id&&N(x.nom)===N(nom)))throw new Error('Cette structure existe déjà.');
if(s.type==='delegue'){const t=d.liste.find(x=>x.id===v.tutelle&&x.type!=='delegue');if(!t)throw new Error('Choisissez le ministère de tutelle.');longOk(t.nom,[{nom:'Ministre délégué : '+nom}]);s.tutelle=t.id;}
else longOk(nom,dirsDe(d,s));
const ancien=s.nom;
if(nom!==ancien)s.anciens=[...new Set([...(s.anciens||[]),ancien])];
s.nom=nom;s.cat=v.cat||s.cat;
await ecrire(d,'modification',ancien===nom?nom:ancien+' → '+nom);await A.maj();};

const basculer=async id=>{const d=await lire();if(!d)throw new Error(SANSDOC);const s=trouve(d,id);s.actif=s.actif===false;
await ecrire(d,s.actif?'réactivation':'désactivation',s.nom);await A.maj();};

const ajDir=async id=>{const d=await lire();if(!d)throw new Error(SANSDOC);const s=trouve(d,id);
const v=await A.form('Ajouter une direction ou un service — '+s.nom,[{n:'nom',l:'Intitulé',r:true,max:70}],{nom:''});if(!v)return;
const nom=nomOk(v.nom,70);s.directions=s.directions||[];
if(s.directions.some(y=>N(y.nom)===N(nom)))throw new Error('Cette direction existe déjà.');
longOk(s.nom,[{nom}]);
s.directions.push({id:newId('d'),nom,actif:true});
await ecrire(d,'ajout direction',s.nom+' — '+nom);await A.maj();};
const modDir=async(id,did)=>{const d=await lire();if(!d)throw new Error(SANSDOC);const s=trouve(d,id),y=(s.directions||[]).find(z=>z.id===did);if(!y)throw new Error('Direction introuvable.');
const v=await A.form('Renommer la direction',[{n:'nom',l:'Intitulé',r:true,max:70}],{nom:y.nom});if(!v)return;
const nom=nomOk(v.nom,70);
if(s.directions.some(z=>z.id!==did&&N(z.nom)===N(nom)))throw new Error('Cette direction existe déjà.');
longOk(s.nom,[{nom}]);const a=y.nom;y.nom=nom;
await ecrire(d,'renommage direction',s.nom+' : '+a+' → '+nom);await A.maj();};
const togDir=async(id,did)=>{const d=await lire();if(!d)throw new Error(SANSDOC);const s=trouve(d,id),y=(s.directions||[]).find(z=>z.id===did);if(!y)throw new Error('Direction introuvable.');
y.actif=y.actif===false;await ecrire(d,y.actif?'réactivation direction':'désactivation direction',s.nom+' — '+y.nom);await A.maj();};

const ajFn=async()=>{const d=await lire();if(!d)throw new Error(SANSDOC);
const v=await A.form('Ajouter une fonction',[{n:'nom',l:'Intitulé de la fonction',r:true,max:80}],{nom:''});if(!v)return;
const nom=nomOk(v.nom,80);if(fn(d).some(y=>N(y.nom)===N(nom)))throw new Error('Cette fonction existe déjà.');
fn(d).push({id:newId('f'),nom,actif:true});await ecrire(d,'ajout fonction',nom);await A.maj();};
const modFn=async fid=>{const d=await lire();if(!d)throw new Error(SANSDOC);const y=fn(d).find(z=>z.id===fid);if(!y)throw new Error('Fonction introuvable.');
const v=await A.form('Renommer la fonction',[{n:'nom',l:'Intitulé',r:true,max:80}],{nom:y.nom});if(!v)return;
const nom=nomOk(v.nom,80);if(fn(d).some(z=>z.id!==fid&&N(z.nom)===N(nom)))throw new Error('Cette fonction existe déjà.');
const a=y.nom;y.nom=nom;await ecrire(d,'renommage fonction',a+' → '+nom);await A.maj();};
const togFn=async fid=>{const d=await lire();if(!d)throw new Error(SANSDOC);const y=fn(d).find(z=>z.id===fid);if(!y)throw new Error('Fonction introuvable.');
y.actif=y.actif===false;await ecrire(d,y.actif?'réactivation fonction':'désactivation fonction',y.nom);await A.maj();};

A.onglet('structures','Structures',async z=>{
const d=await lire();
z.append(h('h3',null,'Gestion des ministères et administrations'));
if(!d){z.append(h('p',{class:'sub'},'La liste n’est pas encore enregistrée dans la base : le formulaire d’inscription utilise la liste intégrée à l’application. Initialisez-la pour pouvoir la gérer ici. Aucune donnée d’agent n’est modifiée.'),
h('div',{class:'acts'},A.bouton('Initialiser depuis la liste actuelle',async()=>{if(await lire())throw new Error('Déjà initialisée.');const g=S.graine(),lot=db.batch();lot.set(REF(),{...g,maj:firebase.firestore.FieldValue.serverTimestamp()});A.trace(lot,'structure : initialisation','liste de départ');await lot.commit();sync(g);await A.maj();})));return;}
sync(d);
const nm=d.liste.filter(x=>x.type==='ministere'&&x.actif!==false).length,na=d.liste.filter(x=>x.type==='administration'&&x.actif!==false).length,nd=d.liste.filter(x=>x.type==='delegue'&&x.actif!==false).length;
z.append(h('p',{class:'sub'},nm+' ministères actifs · '+na+' autres administrations · '+nd+' ministres délégués (rattachés, non comptés comme ministères). Les changements apparaissent dans le formulaire d’inscription. Les structures désactivées restent visibles dans les anciens dossiers.'),
h('div',{class:'acts'},A.bouton('Ajouter un ministère ou une administration',ajouter)));
A.liste(z,d.liste.slice(),{
filtres:[{l:'Tous les types',o:TYPES,f:(x,v)=>x.type===v},{l:'Actives et inactives',o:[['actif','Actives'],['inactif','Inactives']],f:(x,v)=>(x.actif!==false)===(v==='actif')}],
texte:x=>[x.nom,x.cat,(x.anciens||[]).join(' ')].join(' '),
carte:x=>h('div',{class:'k'},
h('div',{class:'tete'},h('b',null,x.nom),A.badge(x.actif===false?'Inactive':'Active',x.actif===false?'att':'ok')),
h('p',{class:'sub'},TL[x.type]+(x.type==='delegue'?' · tutelle : '+((d.liste.find(y=>y.id===x.tutelle)||{}).nom||'—'):' · '+(x.cat||''))+((x.anciens||[]).length?' · anciennement : '+x.anciens.join(', '):'')),
h('div',{class:'acts'},A.bouton('Modifier',()=>modifier(x.id),'second'),A.bouton(x.actif===false?'Réactiver':'Désactiver',()=>basculer(x.id),'second'),x.type==='delegue'?null:A.bouton('Ajouter une direction',()=>ajDir(x.id))),
x.type==='delegue'?null:h('details',null,h('summary',null,'Directions et services ('+(x.directions||[]).length+')'),
...(x.directions||[]).map(y=>h('div',{class:'acts'},h('span',null,y.nom+(y.actif===false?' (inactive)':'')),A.bouton('Renommer',()=>modDir(x.id,y.id),'second'),A.bouton(y.actif===false?'Réactiver':'Désactiver',()=>togDir(x.id,y.id),'second')))))});
z.append(h('details',null,h('summary',null,'Fonctions et grades ('+fn(d).length+')'),
h('div',{class:'acts'},A.bouton('Ajouter une fonction',ajFn)),
...fn(d).map(y=>h('div',{class:'acts'},h('span',null,y.nom+(y.actif===false?' (inactive)':'')),A.bouton('Renommer',()=>modFn(y.id),'second'),A.bouton(y.actif===false?'Réactiver':'Désactiver',()=>togFn(y.id),'second')))));
let j=[];try{j=(await A.charge('jour')).filter(x=>String(x.action).startsWith('structure')).slice(0,40);}catch(e){}
z.append(h('details',null,h('summary',null,'Historique des modifications ('+j.length+')'),
...j.map(x=>h('p',{class:'sub'},A.dateH(x.date)+' · '+x.action+' · '+(x.objet||'')))));
},true);

(async()=>{try{const d=await lire();if(d)sync(d);}catch(e){}})();
})();
