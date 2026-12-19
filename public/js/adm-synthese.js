// Administration : onglet Synthèse (indicateurs, courbes, départs à la retraite prévus).
(()=>{
const PAL=['#009e60','#fcd116','#3a75c4','#0b2a4a','#7fc8a9','#f5e28a','#8fb2de','#566b86'];
A.onglet('synthese','Synthèse',async z=>{
let [c,i,ag,dm,ms,dc]=await Promise.all(['cand','insc','agents','dem','msg','docs'].map(n=>A.charge(n)));
const ag0=ag,fo=A.fo=A.fo||{m:'',d:''};
if(fo.m||fo.d){const okA=a=>(!fo.m||A.ministereDe(a)===fo.m)&&(!fo.d||a.direction===fo.d),mm={};
ag0.forEach(a=>{mm[a.id]=a;});
ag=ag0.filter(okA);dm=dm.filter(d=>mm[d.matricule]&&okA(mm[d.matricule]));i=i.filter(x=>okA({direction:x.direction}));c=[];}
const vivants=ag.filter(a=>a.statut!=='archivé');
const att=l=>l.filter(x=>x.statut==='soumise'&&!x.archive).length;
const lim=new Date();lim.setFullYear(lim.getFullYear()+1);const L=lim.toISOString().slice(0,10);
const delai=await A.delaiMoyen(c,i);
const K=[
['Agents en activité',ag.filter(a=>a.statut==='en activité').length,'agents'],
['Retraités',ag.filter(a=>a.statut==='retraité').length,'agents'],
['Candidatures à traiter',att(c),'dossiers'],
['Inscriptions à traiter',att(i),'dossiers'],
['Demandes à traiter',dm.filter(x=>x.statut==='vérifiée').length,'demandes'],
['Départs sous 12 mois',vivants.filter(a=>a.statut!=='retraité'&&a.retraite&&a.retraite<=L).length,'agents'],
['Messages envoyés',ms.length,'messages'],
['Documents publiés',dc.filter(d=>!d.archive).length,'docs'],
['Délai moyen de traitement',delai.texte,'dossiers']];
z.append(A.barreFiltre(ag0));
z.append(h('div',{class:'kpis'},K.map(([t,v,l])=>h('button',{type:'button',class:'kpi',onclick:()=>{location.hash='#'+l;}},h('b',null,v),h('span',null,t)))));

const g=h('div',{class:'graphes'});z.append(h('h2',null,'Chiffres et courbes'),g);
const opt={responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'bottom'}}};
const ech={...opt,scales:{y:{beginAtZero:true,ticks:{precision:0}}}};
const graphe=(titre,cfg,vide)=>{
const cv=h('canvas'),b=h('div',{class:'graphe'},h('h3',null,titre));
if(vide)b.append(h('p',{class:'sub'},'Pas encore de données.'));
else if(typeof Chart==='undefined')b.append(h('p',{class:'sub'},'Graphiques indisponibles : connexion internet requise.'));
else{b.append(h('div',{class:'cv'},cv));g.append(b);new Chart(cv,cfg);return;}
g.append(b);};

const par={};vivants.forEach(a=>{const k=a.categorie||'Non classé';par[k]=(par[k]||0)+1;});
graphe('Agents par catégorie',{type:'doughnut',data:{labels:Object.keys(par),datasets:[{data:Object.values(par),backgroundColor:PAL}]},options:opt},!vivants.length);

const tous=[...c,...i];
const st=s=>tous.filter(x=>x.statut===s).length;
graphe('Dossiers par statut',{type:'bar',data:{labels:['À traiter','Validés','Rejetés'],datasets:[{label:'Candidatures et inscriptions',data:[st('soumise'),st('validée'),st('rejetée')],backgroundColor:['#fcd116','#009e60','#b3261e']}]},options:{...ech,plugins:{legend:{display:false}}}},!tous.length);

const mois=[],n=new Date();
for(let k=11;k>=0;k--)mois.push(new Date(n.getFullYear(),n.getMonth()-k,1));
const cle=d=>d.getFullYear()+'-'+d.getMonth();
const cpt=l=>mois.map(m=>l.filter(x=>x.date&&x.date.toDate&&cle(x.date.toDate())===cle(m)).length);
graphe('Dossiers déposés par mois',{type:'line',data:{labels:mois.map(d=>d.toLocaleDateString('fr',{month:'short'})),datasets:[
{label:'Candidatures',data:cpt(c),borderColor:'#009e60',backgroundColor:'#009e6033',tension:.3,fill:true},
{label:'Inscriptions',data:cpt(i),borderColor:'#3a75c4',backgroundColor:'#3a75c433',tension:.3,fill:true}]},options:ech},!tous.length);

const an=n.getFullYear(),ann=[0,1,2,3,4,5,6,7].map(k=>an+k);
const dep=ann.map(y=>vivants.filter(a=>a.statut!=='retraité'&&a.retraite&&+a.retraite.slice(0,4)===y).length);
graphe('Départs à la retraite prévus',{type:'bar',data:{labels:ann.map(String),datasets:[{label:'Agents',data:dep,backgroundColor:'#3a75c4'}]},options:{...ech,plugins:{legend:{display:false}}}},!vivants.length);

// Départs prévus dans les 12 mois : liste nominative, échéances dépassées en tête
const proches=vivants.filter(a=>a.statut!=='retraité'&&a.retraite&&a.retraite<=L).sort((a,b)=>a.retraite.localeCompare(b.retraite));
const auj=new Date().toISOString().slice(0,10),jma=d=>d.split('-').reverse().join('/');
z.append(h('h2',null,'Départs prévus sous 12 mois ('+proches.length+')'));
if(!proches.length)z.append(h('p',{class:'sub'},'Aucun départ prévu dans les 12 prochains mois.'));
proches.forEach(a=>z.append(h('div',{class:'k'},
  h('b',null,A.nomComplet(a)),
  h('p',{class:'sub'},a.id+' · '+(a.grade||'')+(a.direction?' · '+a.direction:'')),
  h('p',{class:'sub'},(a.retraite<auj?'Échéance dépassée : ':'Départ le ')+jma(a.retraite)))));
z.append(h('p',{class:'sub'},'Données calculées en direct à partir des dossiers enregistrés. Les archives ne sont pas comptées dans les agents par catégorie.'));
});
})();

