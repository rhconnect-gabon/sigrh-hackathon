// Croix de fermeture intégrée au bouton flottant « Comment ça marche », sur toutes les pages.
(function(){
'use strict';
var KEY='rh-aide-fermee-v2',X=null,CIBLE=null;
function ferme(){try{return sessionStorage.getItem(KEY)==='1';}catch(e){return false;}}
function court(n){return ((n.textContent||'').replace(/\s+/g,' ').trim()).length<=40;}
function cherche(){
  var all=document.body?document.body.querySelectorAll('button,a,div,span'):[];
  for(var i=0;i<all.length;i++){
    var e=all[i];
    if(e===X)continue;
    var t=(e.textContent||'').replace(/\s+/g,' ').trim();
    if(t.length>40||!/comment (ç|c)a marche/i.test(t))continue;
    var n=e;
    while(n&&n!==document.body){
      if(getComputedStyle(n).position==='fixed'){
        if(court(n)){
          var r=n.getBoundingClientRect();
          if(r.width>0&&r.right>20&&r.top>0)return n;
        }
        break;
      }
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
  X.style.cssText='position:fixed;z-index:2147483000;width:30px;height:30px;border-radius:50%;border:0;background:rgba(255,255,255,.28);color:#fff;font:700 22px/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;padding:0 0 2px;cursor:pointer';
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
  if(!CIBLE.getAttribute('data-aide-x')){
    CIBLE.style.setProperty('padding-right','46px','important');
    CIBLE.setAttribute('data-aide-x','1');
  }
  var r=CIBLE.getBoundingClientRect();
  if(!r.width||r.right<=20||getComputedStyle(CIBLE).display==='none'){if(X)X.style.display='none';return;}
  if(!X)creer();
  X.style.display='flex';
  X.style.left=(r.right-38)+'px';
  X.style.top=(r.top+(r.height-30)/2)+'px';
}
setInterval(placer,400);
window.addEventListener('resize',placer);
window.addEventListener('scroll',placer,{passive:true});
document.addEventListener('DOMContentLoaded',placer);
})();
