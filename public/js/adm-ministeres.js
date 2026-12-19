// Administration : onglet Ministères (réservé à l'administrateur) — supervision globale et par ministère, directions et services.
(()=>{
const N=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’]/g,"'");
const MIN=R.ADMIN.map(x=>x[0]).filter(n=>!/^Établissements? ou agences? publi/.test(n));
const SANS='Non rattaché';
// Mots clés du texte « direction » → ministère du catalogue (l'ordre compte : le premier qui correspond gagne)
const REGLES=[
['numerique|telecom','numerique'],
['superieur|universit|recherche','superieur'],
['education|ecole|lycee|college','education'],
['financ|econom|budget|impot|tresor|douane|dette','financ'],
['travaux|equipement|infrastructure|route','travaux'],
['interieur|police|securite','interieur'],
['sante|hospital|centre hospitalier|pharmac','sante'],
['justice|tribunal|penitent','justice'],
['gouvernement','services du gouv'],
['defense|gendarm|armee|armees','defense'],
['etranger|ambassade|consulat','etrangers'],
['transport|marine|aviation','transports'],
['petrole|mines|energie|hydrocarbure','petrole'],
['eaux|foret|environnement|peche','eaux'],
['agricult|elevage','agriculture'],
['commerce|industrie|pme','commerce'],
['fonction publique|reforme','fonction publique'],
['travail|emploi','travail'],
['habitat|urbanisme|cadastre','habitat'],
['tourisme|culture','tourisme'],
['jeunesse|sport','jeunesse'],
['famille|femme|droits humains','famille'],
['collectivit|mairie|commune','collectivit'],
['cour des comptes|constitutionnelle|conseil d','institutions et organismes'],
['presidence','presidence']];

const ministereDe=a=>{
if(a.ministere&&MIN.includes(a.ministere))return a.ministere;
const C=R.CORRESP||{};
for(const o of [a.ministere,String(a.direction||'').split(' — ')[0]]){if(!o)continue;if(MIN.includes(o))return o;const c=C[o];if(typeof c==='string'&&MIN.includes(c))return c;if(Array.isArray(c))return null;}
const t=N(a.direction);if(!t)return null;
for(const [r,k] of REGLES){if(new RegExp(r).test(t)){const m=MIN.find(n=>N(n).includes(k));if(m)return m;}}
return null;};

const lim=new Date();lim.setFullYear(lim.getFullYear()+1);
const L=lim.toISOString().slice(0,10);

A.MIN=MIN;A.ministereDe=ministereDe;
// Barre de filtre commune : Global > Ministère > Direction (état conservé dans A.fo)
A.barreFiltre=ag=>{
const fo=A.fo=A.fo||{m:'',d:''};
const ms=[...new Set(ag.map(a=>ministereDe(a)).filter(Boolean))].sort();
const ds=[...new Set(ag.filter(a=>!fo.m||ministereDe(a)===fo.m).map(a=>a.direction).filter(Boolean))].sort();
const sel=(lib,val,liste,fn)=>h('select',{onchange:e=>{fn(e.target.value);A.maj();}},
[h('option',{value:''},lib),...liste.map(x=>h('option',x===val?{value:x,selected:true}:{value:x},x))]);
const actif=!!(fo.m||fo.d);
return h('div',null,
h('div',{class:'acts'},
sel('Global (tous les ministères)',fo.m,ms,v=>{fo.m=v;fo.d='';}),
sel('Toutes les directions',fo.d,ds,v=>{fo.d=v;}),
actif?A.bouton('Réinitialiser',()=>{fo.m='';fo.d='';A.maj();},'second'):null),
actif?h('p',{class:'sub'},'Vue filtrée. Les candidatures ne sont pas comptées : elles n’ont pas encore de ministère.'):null);};
A.onglet('ministeres','Ministères',async z=>{
const [ag,dm,ins]=await Promise.all([A.charge('agents'),A.charge('dem'),A.charge('insc')]);
const vivants=ag.filter(a=>a.statut!=='archivé');
const grp={},parMat={};
ag.forEach(a=>{parMat[a.id]=ministereDe(a)||SANS;});
vivants.forEach(a=>{const m=parMat[a.id];(grp[m]=grp[m]||[]).push(a);});
const dem={},insc={};
dm.filter(x=>x.statut==='vérifiée').forEach(d=>{const m=parMat[d.matricule]||SANS;dem[m]=(dem[m]||0)+1;});
ins.filter(x=>x.statut==='soumise'&&!x.archive).forEach(i=>{const m=ministereDe({direction:i.direction})||SANS;insc[m]=(insc[m]||0)+1;});

const actifs=l=>l.filter(a=>a.statut==='en activité').length;
const retraites=l=>l.filter(a=>a.statut==='retraité').length;
const departs=l=>l.filter(a=>a.statut!=='retraité'&&a.retraite&&a.retraite<=L).length;

const rattacher=async(a,m)=>{
if(!m)return;
const lot=db.batch();lot.update(a.ref,{ministere:m});
A.trace(lot,'rattachement au ministère : '+m,a.id);
await lot.commit();A.ok('Agent rattaché.');await A.maj();};

const aAttacher=ag.filter(a=>!a.ministere&&ministereDe(a));
const noms=Object.keys(grp).sort((x,y)=>x===SANS?1:y===SANS?-1:grp[y].length-grp[x].length);

z.append(h('div',{class:'kpis'},[
['Ministères avec agents',noms.filter(n=>n!==SANS).length],
['Agents rattachés',vivants.length-(grp[SANS]||[]).length],
['Agents non rattachés',(grp[SANS]||[]).length],
['Demandes à traiter',Object.values(dem).reduce((s,n)=>s+n,0)]
].map(([t,v])=>h('div',{class:'kpi'},h('b',null,v),h('span',null,t)))));

z.append(h('div',{class:'acts'},
aAttacher.length?A.bouton('Rattacher automatiquement ('+aAttacher.length+')',async()=>{
if(!confirm('Enregistrer le ministère déduit pour '+aAttacher.length+' agents ?'))return;
const lot=db.batch();
aAttacher.slice(0,400).forEach(a=>lot.update(a.ref,{ministere:ministereDe(a)}));
A.trace(lot,'rattachement automatique des agents aux ministères','MIN');
await lot.commit();A.ok('Agents rattachés.');await A.maj();}):null,
A.bouton('Exporter en CSV',()=>{
const rows=[['Ministère','Direction / service','Agents en activité','Retraités','Départs sous 12 mois']];
noms.forEach(n=>{const d={};grp[n].forEach(a=>{const k=a.direction||'—';(d[k]=d[k]||[]).push(a);});
Object.keys(d).forEach(k=>rows.push([n,k,actifs(d[k]),retraites(d[k]),departs(d[k])]));});
A.csv('ministeres',rows);},'second')));

z.append(h('h2',null,'Vue globale par ministère'));
if(!noms.length)z.append(h('p',{class:'sub'},'Aucun agent enregistré.'));

noms.forEach(n=>{
const l=grp[n],d={};
l.forEach(a=>{const k=a.direction||'—';(d[k]=d[k]||[]).push(a);});
z.append(h('details',{class:'k'},
h('summary',null,h('b',null,n+' ('+l.length+')')),
h('p',{class:'sub'},actifs(l)+' en activité · '+retraites(l)+' retraités · '+departs(l)+' départs sous 12 mois'),
h('p',{class:'sub'},(dem[n]||0)+' demandes à traiter · '+(insc[n]||0)+' inscriptions à traiter'),
h('h3',null,'Directions et services'),
Object.keys(d).sort().map(k=>h('p',{class:'sub'},k+' : '+d[k].length+' agent'+(d[k].length>1?'s':''))),
h('h3',null,'Agents'),
l.map(a=>h('div',{class:'tete'},
h('span',{class:'sub'},A.nomComplet(a)+' · '+a.id+' · '+(a.grade||'')),
n===SANS?h('select',{onchange:e=>rattacher(a,e.target.value)},
[h('option',{value:''},'Rattacher à…'),...MIN.map(m=>h('option',{value:m},m))]):null))));});

z.append(h('p',{class:'sub'},'Le ministère est déduit du champ Direction tant que l’agent n’est pas rattaché. Les candidatures n’ont pas encore de ministère.'));
},true);
})();
