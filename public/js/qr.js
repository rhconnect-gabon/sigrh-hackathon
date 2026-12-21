(function(){
var URL_APP='https://rhconnect-gabon.web.app/',IMG='/img/qr.png';
var main=document.querySelector('main');if(!main)return;
var st=document.createElement('style');
st.textContent='.qr-carte{background:rgba(255,255,255,.95);border-radius:16px;padding:16px;margin:16px auto;max-width:340px;text-align:center;color:#0b2a4a}.qr-carte img{width:100%;max-width:240px;height:auto}.qr-carte p{margin:8px 0;font-weight:700}.qr-act{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.qr-act[hidden]{display:none}.qr-act button,.qr-act a{border:0;border-radius:10px;padding:10px 14px;background:#0b2a4a;color:#fff;font:700 14px Roboto,Arial,sans-serif;text-decoration:none}#qr-page{display:none}@media print{body.qr-imprime{background:#fff!important}body.qr-imprime>*{display:none!important}body.qr-imprime>#qr-page{display:block!important;text-align:center;color:#000;padding-top:40px}#qr-page img{width:12cm}}';
document.head.appendChild(st);
var s=document.createElement('section');
s.innerHTML='<h2>Partager l’application</h2><div class="qr-carte"><img src="'+IMG+'" alt="QR code de RHConnect Gabon"><p>Scannez pour ouvrir RHConnect Gabon et vous connecter</p><div class="qr-act" hidden><button type="button" data-a="print">Imprimer</button><button type="button" data-a="share">Partager</button><a href="'+IMG+'" download="rhconnect-qr.png">Enregistrer</a></div></div>';
main.appendChild(s);
var act=s.querySelector('.qr-act'),fichier=null;
s.querySelector('[data-a=print]').onclick=function(){
  var p=document.getElementById('qr-page');
  if(!p){p=document.createElement('div');p.id='qr-page';p.innerHTML='<h1>RHConnect Gabon</h1><img src="'+IMG+'" alt=""><p>Scannez pour ouvrir l’application<br>'+URL_APP+'</p>';document.body.appendChild(p);}
  document.body.classList.add('qr-imprime');window.print();
};
window.addEventListener('afterprint',function(){document.body.classList.remove('qr-imprime');});
s.querySelector('[data-a=share]').onclick=function(){
  var d={title:'RHConnect Gabon',text:'Scannez ou ouvrez RHConnect Gabon : '+URL_APP};
  if(fichier&&navigator.canShare&&navigator.canShare({files:[fichier]}))d.files=[fichier];else d.url=URL_APP;
  if(navigator.share)navigator.share(d).catch(function(){});
  else navigator.clipboard.writeText(URL_APP).then(function(){alert('Lien copié');});
};
firebase.auth().onAuthStateChanged(function(u){
  act.hidden=true;if(!u)return;
  firebase.firestore().doc('utilisateurs/'+u.uid).get().then(function(d){
    if(!d.exists||d.data().role!=='admin'||firebase.auth().currentUser!==u)return;
    act.hidden=false;
    fetch(IMG).then(function(r){return r.blob();}).then(function(b){fichier=new File([b],'rhconnect-qr.png',{type:'image/png'});});
  }).catch(function(){});
});
})();
