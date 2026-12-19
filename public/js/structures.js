// Structures administratives dynamiques (document parametres/structures) : ministères, administrations, directions, fonctions.
(function(){
const N=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’]/g,"'").trim();
const AUT=['Présidence et Gouvernement','Institutions et autres administrations'];
R.ADMIN_STATIQUE=R.ADMIN_STATIQUE||R.ADMIN;
R.CATEGORIES_STATIQUE=R.CATEGORIES_STATIQUE||(R.CATEGORIES||[]).slice();
const S=R.structures={N:N,
graine:()=>({version:1,
liste:R.ADMIN_STATIQUE.map((m,i)=>({id:'m'+String(i+1).padStart(2,'0'),nom:m[0],type:AUT.includes(m[2])?'administration':'ministere',cat:m[2]||'Autres administrations',actif:true,tutelle:'',anciens:[],directions:m[1].map((n,j)=>({id:'d'+(j+1),nom:n,actif:true}))})),
fonctions:(R.FONCTIONS||[]).map((n,i)=>({id:'f'+(i+1),nom:n,actif:true}))}),
vers:(d,tous)=>{const L=(d&&d.liste)||[],ok=x=>tous||x.actif!==false,dl=L.filter(x=>x.type==='delegue'&&ok(x));
return L.filter(x=>x.type!=='delegue'&&ok(x)).map(x=>[x.nom,[...(x.directions||[]).filter(ok).map(y=>y.nom),...dl.filter(y=>y.tutelle===x.id).map(y=>'Ministre délégué : '+y.nom)],x.cat||'Autres administrations']);},
appliquer:(d,tous)=>{const a=S.vers(d,tous);if(!a.length)return false;
R.ADMIN=a;
const c=(R.CATEGORIES_STATIQUE||[]).slice();a.forEach(m=>{if(!c.includes(m[2]))c.push(m[2]);});R.CATEGORIES=c;
((d&&d.liste)||[]).forEach(x=>{if(x.type!=='delegue')(x.anciens||[]).forEach(o=>{R.CORRESP=R.CORRESP||{};R.CORRESP[o]=x.nom;});});
if(d.fonctions){const f=d.fonctions.filter(y=>y.actif!==false).map(y=>y.nom);if(f.length)R.FONCTIONS=f;}
return true;},
charger:async db=>{try{const s=await db.doc('parametres/structures').get();return s.exists?s.data():null;}catch(e){return null;}}};
})();
