// Administration : activation et suppression de 10 agents de démonstration (DEMO-01 à DEMO-10).
(()=>{
const D=[
['A1','Moussavou','Jean-Pierre','M','1971-04-12','Administrateur civil',"Ministère de l'Économie",'1998-10-01','Administration générale','en activité'],
['A1','Nzamba','Marie-Claire','F','1980-09-23','Ingénieur principal des travaux','Ministère des Travaux publics','2006-03-15','Génie civil','en activité'],
['A2','Obame','Stéphane','M','1986-02-07',"Attaché d'administration",'Ministère de l’Intérieur','2012-01-09','Administration générale','en activité'],
['A2','Ndong','Estelle','F','1990-11-30','Professeur certifié','Ministère de l’Éducation nationale','2016-10-03','Enseignement','détaché'],
['B1','Mba Ondo','Patrick','M','1975-06-18',"Secrétaire d'administration principal",'Ministère de la Santé','2002-05-20','Secrétariat','en activité'],
['B2','Ella Ngoua','Sandrine','F','1983-01-09',"Infirmière diplômée d'État",'Centre hospitalier universitaire de Libreville','2009-09-14','Santé','en activité'],
['C','Mintsa','Rodrigue','M','1967-03-14',"Commis d'administration",'Ministère des Finances','1995-02-06','Administration générale','en activité'],
['C','Bivigou','Léa','F','1995-07-21','Agent de saisie','Direction générale des impôts','2019-11-04','Informatique','en activité'],
['D','Essono','Gilbert','M','1978-12-05','Agent de service','Secrétariat général du gouvernement','2004-08-23','Services généraux','suspendu'],
['B1','Oyane','Joséphine','F','1964-05-02','Secrétaire principale','Ministère de la Justice','1990-06-11','Secrétariat','retraité']];
const fr=d=>d.split('-').reverse().join('/');
A.demoBouton=ag=>{
const ex=ag.filter(a=>String(a.id).startsWith('DEMO-'));
if(ex.length)return A.bouton('Supprimer les '+ex.length+' agents démo',async()=>{
if(!confirm('Supprimer les '+ex.length+' agents de démonstration ?'))return;
const lot=db.batch();ex.forEach(a=>lot.delete(a.ref));A.trace(lot,'suppression des agents démo','DEMO');
await lot.commit();A.ok('Agents démo supprimés.');await A.maj();},'danger');
return A.bouton('Activer 10 agents démo',async()=>{
const cats=A.params.categories.map(c=>Array.isArray(c)?c[0]:c),lot=db.batch();
D.forEach((d,i)=>{const [c,nom,prenom,sexe,naissance,grade,direction,recrutement,corps,statut]=d,m='DEMO-'+String(i+1).padStart(2,'0');
const cat=cats.includes(c)?c:cats[i%cats.length],hist=['Recrutement le '+fr(recrutement)];
if(statut==='retraité')hist.push('Départ à la retraite');if(statut==='détaché')hist.push('Mise en détachement');
lot.set(db.doc('agents/'+m),{nom,prenom,sexe,naissance,email:'demo'+(i+1)+'@demo.ga',telephone:'+241 06 00 00 0'+i,categorie:cat,grade,direction,recrutement,statut,
retraite:R.retraite(naissance,A.params.ageRetraite),extras:{corps},historique:hist,demo:true,creation:TS()});});
A.trace(lot,'activation de 10 agents démo','DEMO');await lot.commit();A.ok('10 agents démo ajoutés.');await A.maj();});};
})();
