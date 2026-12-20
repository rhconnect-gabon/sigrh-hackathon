(function(){
var ORDRE=['Recrutement','Carrière','Retraite'];
function phrase(t){t=t.replace(/^\s*[:：]\s*/,'').replace(/\s+/g,' ').trim();return t?t.charAt(0).toUpperCase()+t.slice(1):t;}
function appliquer(){
  var uls=document.querySelectorAll('ul'),k,i;
  for(k=0;k<uls.length;k++){
    var lis=uls[k].children;
    if(lis.length!==3)continue;
    var ok=true;
    for(i=0;i<3;i++){
      var b0=lis[i].tagName==='LI'&&lis[i].querySelector('b');
      if(!b0||b0.textContent.trim()!==ORDRE[i]){ok=false;break;}
    }
    if(!ok)continue;
    for(i=0;i<3;i++){
      var li=lis[i];
      if(li.querySelector('.dm-num'))continue;
      var b=li.querySelector('b'),p=b.parentNode,txt='',n=b.nextSibling,suiv;
      while(n){suiv=n.nextSibling;txt+=n.textContent;p.removeChild(n);n=suiv;}
      var sp=document.createElement('span');sp.className='dm-phrase';sp.textContent=phrase(txt);
      var num=document.createElement('i');num.className='dm-num';num.setAttribute('aria-hidden','true');num.textContent=String(i+1);
      b.className=(b.className?b.className+' ':'')+'dm-titre';
      p.appendChild(sp);p.appendChild(num);
      li.className=(li.className?li.className+' ':'')+'dm-tuile dm-tuile-'+(i+1);
    }
  }
}
var attente=false;
function planifier(){if(attente)return;attente=true;setTimeout(function(){attente=false;appliquer();},120);}
function init(){appliquer();try{new MutationObserver(planifier).observe(document.body,{childList:true,subtree:true});}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.addEventListener('load',function(){appliquer();setTimeout(appliquer,800);});
})();
