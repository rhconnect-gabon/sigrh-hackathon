// Croix de fermeture pour le bouton flottant « Comment ça marche », sur toutes les pages.
(function(){
'use strict';
var KEY='rh-aide-fermee',X=null,CIBLE=null;
function ferme(){try{return sessionStorage.getItem(KEY)==='1';}catch(e){return false;}}
function cherche(){
  var all=document.body?document.body.querySelectorAll('button,a,div,span'):[];
  for(var i=0;i<all.length;i++){
    var e=all[i];
    if(e===X)continue;
    var t=(e.textContent||'').replace(/\s+/g,' ').trim();
    if(t.length>40||!/comment (ç|c)a marche/i.test(t))continue;
    var n=e;
    while(n&&n!==document.body){
      if(getComputedStyle(n).position==='fixed')return n;
      n=n.parentElement;
    }
  }
  return null;
}
function masque(c){
  c.style.setProperty('display','none','important');
  if(X){X.remove();X=null;}
}
function creer(){
  X=document.createElement('button');
  X.type='button';
  X.setAttribute('aria-label','Fermer l\'aide');
  X.textContent='\u00d7';
  X.style.cssText='position:fixed;z-index:2147483000;width:32px;height:32px;border-radius:50%;border:2px solid #fff;background:#0b2a4a;color:#fff;font:700 20px/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.35)';
  X.addEventListener('click',function(ev){
    ev.preventDefault();ev.stopPropagation();
    try{sessionStorage.setItem(KEY,'1');}catch(e){}
    if(CIBLE)masque(CIBLE);
  });
  document.body.appendChild(X);
}
function placer(){
  if(!document.body)return;
  if(!CIBLE||!document.body.contains(CIBLE)){
    CIBLE=cherche();
    if(X){X.remove();X=null;}
  }
  if(!CIBLE)return;
  if(ferme()){masque(CIBLE);return;}
  var r=CIBLE.getBoundingClientRect();
  if(!r.width||getComputedStyle(CIBLE).display==='none'){if(X)X.style.display='none';return;}
  if(!X)creer();
  X.style.display='flex';
  X.style.left=(r.right-20)+'px';
  X.style.top=(r.top-14)+'px';
}
setInterval(placer,500);
window.addEventListener('resize',placer);
window.addEventListener('scroll',placer,{passive:true});
document.addEventListener('DOMContentLoaded',placer);
})();
