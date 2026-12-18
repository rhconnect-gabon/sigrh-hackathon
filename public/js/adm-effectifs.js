// Administration : onglet Effectifs (réservé à l'administrateur) — zones de tension : déficits et excédents par ministère et direction.
(()=>{
const AN=new Date().getFullYear(),ANS=[0,1,2,3,4].map(k=>AN+k),FEN=5;
const COUL={rouge:['#f8d7da','#8a1c14'],orange:['#fde9c7','#7a4a00'],vert:['#d6efe0','#0b5a36'],neutre:['#eef1f4','#3b4a5c'],vide:['#ffffff','#999999']};
const LIB={rouge:'Déficit',orange:'Tension',vert:'Excédent',neutre:'Équilibre',vide:'—'};
const ORDRE={rouge:0,orange:1,neutre:2,vert:3,vide:4};

// Effectif, rythme de recrutement (moyenne des 5 dernières années) et départs prévus par année
const calc=l=>{
const act=l.filter(a=>a.statut!=='archivé'&&a.statut!=='retraité');
const eff=act.length;
const an=a=>+String(a).slice(0,4);
const rec=l.filter(a=>a.recrutement&&an(a.recrutement)>=AN-FEN&&an(a.recrutement)<AN).length/FEN;
const dep=ANS.map(y=>act.filter(a=>a.retraite&&(y===AN?an(a.retraite)<=y:an(a.retraite)===y)).length);
const net=dep.map(d=>Math.round((rec-d)*10)/10);
const total=dep.reduce((s,n)=>s+n,0),solde=rec*FEN-total;
return {eff,rec,dep,net,total,solde,part:eff?solde/eff:0};};

const niveau=c=>!c.eff?'vide':c.part<=-0.2?'rouge':c.part<=-0.1?'orange':c.part>=0.1?'vert':'neutre';
const cellNet=(n,eff)=>{const r=eff?n/eff:0;return r<=-0.05?'rouge':n<0?'orange':n>0?'vert':'neutre';};
const td=(t,k,gras)=>h('td',{style:'padding:6px 4px;text-align:center;font-size:12px;background:'+COUL[k][0]+';color:'+COUL[k][1]+(gras?';font-weight:700':'')},t);
const sg=n=>n>0?'+'+n:String(n);

A.onglet('effectifs','Effectifs',async z=>{
const ag=await A.charge('agents');
z.append(A.barreFiltre(ag));
const fo=A.fo||{m:'',d:''};
const base=ag.filter(a=>(!fo.m||A.ministereDe(a)===fo.m)&&(!fo.d||a.direction===fo.d));
const cle=a=>fo.m?(a.direction||'Sans direction'):(A.ministereDe(a)||'Non rattaché');
const g={};base.forEach(a=>{const k=cle(a);(g[k]=g[k]||[]).push(a);});
const lignes=Object.keys(g).map(n=>{const c=calc(g[n]);return {n,c,k:niveau(c)};})
.sort((a,b)=>ORDRE[a.k]-ORDRE[b.k]||a.c.part-b.c.part);

const nb=k=>lignes.filter(x=>x.k===k).length;
z.append(h('h2',null,'Zones de tension : '+(fo.m?fo.m:'tous les ministères')));
z.append(h('div',{class:'kpis'},[['Déficit','rouge'],['Tension','orange'],['Équilibre','neutre'],['Excédent','vert']].map(([t,k])=>
h('div',{class:'kpi',style:'background:'+COUL[k][0]+';color:'+COUL[k][1]},h('b',null,nb(k)),h('span',null,t)))));

if(!lignes.length){z.append(h('p',{class:'sub'},'Aucun agent dans ce périmètre.'));return;}

z.append(h('div',{class:'acts'},A.bouton('Exporter en CSV',()=>A.csv('effectifs',[
[fo.m?'Direction':'Ministère','Effectif','Recrutements par an (moy. 5 ans)',...ANS.map(y=>'Départs '+y),'Départs sur 5 ans','Solde sur 5 ans','Situation'],
...lignes.map(x=>[x.n,x.c.eff,x.c.rec.toFixed(1),...x.c.dep,x.c.total,x.c.solde.toFixed(1),LIB[x.k]])]),'second')));

const th=t=>h('th',{style:'padding:6px 4px;font-size:11px;text-align:center'},t);
z.append(h('div',{style:'overflow-x:auto'},h('table',{style:'border-collapse:separate;border-spacing:2px;width:100%'},
h('thead',null,h('tr',null,h('th',{style:'text-align:left;font-size:11px;padding:6px'},fo.m?'Direction':'Ministère'),th('Eff.'),...ANS.map(y=>th(String(y))),th('Bilan 5 ans'))),
h('tbody',null,lignes.map(x=>h('tr',null,
h('td',{style:'text-align:left;padding:6px;font-size:12px;min-width:140px;border-left:4px solid '+COUL[x.k][1]},x.n),
h('td',{style:'text-align:center;font-size:12px'},String(x.c.eff)),
...x.c.net.map(n=>td(sg(n),x.c.eff?cellNet(n,x.c.eff):'vide')),
td(LIB[x.k]+(x.c.eff?' '+sg(Math.round(x.c.part*100))+' %':''),x.k,true)))))));

z.append(h('p',{class:'sub'},'Lecture : chaque case = recrutements moyens par an − départs en retraite prévus cette année-là. Rouge : départs non compensés d’au moins 5 % de l’effectif. Bilan sur 5 ans : déficit si l’effectif baisse de 20 % ou plus, tension de 10 à 20 %, excédent si hausse de 10 % ou plus.'));
z.append(h('p',{class:'sub'},'Le rythme de recrutement est la moyenne des recrutements enregistrés sur les 5 dernières années. Avec peu de dossiers, lisez ces couleurs comme une alerte, pas comme un besoin chiffré.'));
},true);
})();
