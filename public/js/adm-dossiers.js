window.HIER_DIP={"Doctorat": "Doctorat (Bac+8) · A1", "Master": "Master / Ingénieur (Bac+5) · A1", "Licence": "Licence / Licence pro (Bac+3) · A2", "BTS": "BTS / DUT (Bac+2) · A2", "BAC": "Baccalauréat · B1", "BEPC": "BEPC (Brevet d’études du premier cycle) · B2", "CEPE": "CEPE (Certificat d’études primaires élémentaires) · C", "CAP-BEP": "CAP / BEP · C", "Attestation": "Attestation ou certificat de formation · hors concours", "Sans diplôme": "Sans diplôme · hors concours"};
// Administration : onglet Dossiers (candidatures et inscriptions, validation, rejet, création du dossier agent).
(()=>{
const decider=(coll,d,statut,motif)=>{
const lot=db.batch(),m={statut};if(motif)m.motif=motif;
lot.update(d.ref,m);lot.set(db.doc('suivi/'+d.id),{statut});A.trace(lot,statut,coll+'/'+d.id);return lot.commit();};
const archiver=(coll,d)=>{const lot=db.batch();lot.update(d.ref,{archive:!d.archive});A.trace(lot,d.archive?'désarchivage':'archivage',coll+'/'+d.id);return lot.commit();};
const supprimer=async(coll,d)=>{
if(!confirm('Supprimer définitivement ce dossier ? Cette action est irréversible.'))return;
const lot=db.batch();lot.delete(d.ref);lot.delete(db.doc('suivi/'+d.id));A.trace(lot,'suppression',coll+'/'+d.id);
await lot.commit();A.ok('Dossier supprimé.');await A.maj();};

const actions=(coll,d,modifier,prefill)=>{
const r=[];
if(d.statut==='soumise'){
r.push(A.bouton('Valider',async()=>{await decider(coll,d,'validée');A.ok('Dossier validé.');await A.maj();}));
r.push(A.bouton('Rejeter',async()=>{
const v=await A.form('Motif du rejet',[{n:'motif',l:'Motif',t:'textarea',r:true,max:200}],{},'Rejeter');
if(!v)return;await decider(coll,d,'rejetée',v.motif);A.ok('Dossier rejeté.');await A.maj();},'danger'));}
if(d.statut==='validée'&&!d.matricule)
r.push(A.bouton('Créer le dossier agent',async()=>{if(await A.nouvelAgent(prefill(d),d))await A.maj();}));
r.push(A.bouton('Modifier',async()=>{if(await modifier(d)){A.ok('Dossier modifié.');await A.maj();}},'second'));
r.push(A.bouton(d.archive?'Désarchiver':'Archiver',async()=>{await archiver(coll,d);await A.maj();},'second'));
if(A.role==='admin')r.push(A.bouton('Supprimer',()=>supprimer(coll,d),'danger'));
return r;};

const carteDoss=(coll,d,titre,lignes,modifier,prefill)=>h('div',{class:'k'},
h('div',{class:'tete'},h('b',null,titre),A.statut(d.statut)),
lignes.filter(Boolean).map(t=>h('p',{class:'sub'},t)),
d.motif?h('p',null,'Motif : '+d.motif):null,
d.matricule?h('p',null,'Dossier agent : '+d.matricule):null,
d.archive?A.badge('archivé','gris'):null,
h('div',{class:'acts'},actions(coll,d,modifier,prefill)));

const maj=async(coll,d,v,libelle)=>{const lot=db.batch();lot.update(d.ref,v);A.trace(lot,libelle,coll+'/'+d.id);await lot.commit();return true;};

A.onglet('dossiers','Dossiers',async z=>{
const sous=A.sous||'cand';
const [c,i]=await Promise.all([A.charge('cand'),A.charge('insc')]);
const att=l=>l.filter(x=>x.statut==='soumise'&&!x.archive).length;
z.append(h('div',{class:'sous'},[['cand','Candidatures ('+att(c)+')'],['insc','Inscriptions ('+att(i)+')']].map(([k,t])=>
h('button',{type:'button',class:'btn mini '+(k===sous?'':'second'),onclick:()=>{A.sous=k;A.maj();}},t))));
const fs={l:'Tous les statuts',o:[['soumise','À traiter'],['validée','Validées'],['rejetée','Rejetées']],f:(x,v)=>x.statut===v};
if(sous==='cand'){
A.liste(z,c,{archives:true,filtres:[fs],texte:x=>[x.nom,x.poste,x.email,x.diplome].join(' '),
carte:x=>carteDoss('candidatures',x,x.nom,[x.poste+' · '+(window.HIER_DIP[x.diplome]||x.diplome),x.email,'Déposée le '+A.dateJ(x.date)+' · n° '+x.id],
async d=>{const v=await A.form('Modifier la candidature',[{n:'nom',l:'Nom complet',r:true,max:100},{n:'email',l:'E-mail',t:'email',r:true,max:100},{n:'poste',l:'Poste visé',r:true,max:100},{n:'diplome',l:'Diplôme',t:'select',o:['Doctorat','Master','Licence','BTS','BAC','BEPC','CEPE','CAP-BEP','Attestation','Sans diplôme']}],d);
return v?maj('candidatures',d,v,'modification'):false;},
d=>({nom:d.nom,email:d.email,direction:d.poste}))});
}else{
A.liste(z,i,{archives:true,filtres:[fs,{l:'Toutes les catégories',o:A.params.categories,f:(x,v)=>x.categorie===v}],texte:x=>[x.nom,x.prenom,x.email,x.grade,x.direction,x.categorie].join(' '),
carte:x=>carteDoss('inscriptions',x,A.nomComplet(x),['Catégorie '+x.categorie+' · '+x.grade,x.direction,x.email+(x.telephone?' · '+x.telephone:''),'Né(e) le '+x.naissance,
...Object.entries(x.extras||{}).map(([k,v])=>A.libelle(k)+' : '+v),'Déposée le '+A.dateJ(x.date)+' · n° '+x.id],
async d=>{const v=await A.form('Modifier l’inscription',[{n:'nom',l:'Nom',r:true,max:80},{n:'prenom',l:'Prénom',r:true,max:80},{n:'email',l:'E-mail',t:'email',r:true,max:120},{n:'telephone',l:'Téléphone',t:'tel',max:30},{n:'categorie',l:'Catégorie',t:'select',o:A.params.categories},{n:'grade',l:'Grade / fonction',r:true,max:120},{n:'direction',l:'Direction / ministère',r:true,max:150}],d);
return v?maj('inscriptions',d,v,'modification'):false;},
d=>({nom:d.nom,prenom:d.prenom,sexe:d.sexe,naissance:d.naissance,email:d.email,telephone:d.telephone,categorie:d.categorie,grade:d.grade,direction:d.direction,recrutement:d.recrutement,extras:d.extras}))});
}
});
})();

