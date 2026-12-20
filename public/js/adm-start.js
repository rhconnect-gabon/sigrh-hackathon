// Administration : contrôle d'accès (rôles RH et admin) et affichage des onglets.
firebase.auth().onAuthStateChanged(async u=>{
$('#z').textContent='';$('#nav').textContent='';A.u=u;A.role='';
if(!u){$('#msg').innerHTML='<div class="cxbox"><div class="cxico">🔒</div><h2>Connexion requise</h2><p>Connectez-vous avec un compte RH ou administrateur.</p><a class="cxbtn" href="/login.html">Se connecter</a></div>';return;}
try{
const p=(await db.doc('utilisateurs/'+u.uid).get()).data()||{};A.role=p.role||'';
if(!['admin','rh'].includes(A.role)){A.msg('Accès refusé : ce compte n’a pas le rôle RH ou administrateur.');return;}
A.params=await R.params(db);
$('#qui').textContent=u.email+' · '+(A.role==='admin'?'Administrateur':'Responsable RH');
const vis=A.ordre.filter(o=>!o.admin||A.role==='admin');
$('#nav').append(...vis.map(o=>h('button',{type:'button','data-id':o.id,role:'tab',onclick:()=>{location.hash='#'+o.id;}},o.titre)));
window.onhashchange=A.rendre;A.rendre();
}catch(e){console.error(e);A.msg('Accès impossible. Vérifiez le réseau.');}});

