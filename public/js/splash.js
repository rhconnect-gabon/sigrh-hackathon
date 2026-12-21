(function(){
var force=/[?&#]splash/.test(location.href);
try{if(!force&&sessionStorage.getItem('splash_vu'))return;sessionStorage.setItem('splash_vu','1');}catch(e){}
var IMG='/img/fond.jpg';
var MOTS=['Recrutement','Carrière','Retraite','Concours','Candidature','Mon dossier','Documents','Suivi','Attestations','Congés','Mutations','Avancement','Pension','Formation','Ministères','Directions'];
var reduit=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var DUREE=10000;
var css=[
'#spl{position:fixed;left:0;top:0;right:0;bottom:0;z-index:99999;background:#0b2a5b url('+IMG+') center bottom/cover no-repeat;overflow:hidden;transition:opacity .6s;font-family:Roboto,Arial,sans-serif}',
'#spl.out{opacity:0;pointer-events:none}',
'#spl .spl-voile{position:absolute;left:0;top:0;right:0;bottom:0;background:linear-gradient(to bottom,rgba(11,42,91,.35),rgba(0,0,0,0) 35%,rgba(0,0,0,.3))}',
'#spl .spl-titre{position:absolute;top:calc(env(safe-area-inset-top,0px) + 14px);left:0;right:0;text-align:center;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.65)}',
'#spl .spl-titre b{display:block;font-size:24px}',
'#spl .spl-titre span{font-size:13px;color:#fcd116;font-weight:700}',
'#spl .spl-b{position:absolute;left:0;top:0;white-space:nowrap;padding:1px 2px;font-weight:900;font-size:18px;line-height:1.2;letter-spacing:.3px;color:var(--c);text-shadow:-1px -1px 0 #04122e,1px -1px 0 #04122e,-1px 1px 0 #04122e,1px 1px 0 #04122e,0 3px 4px rgba(0,0,0,.7),0 0 8px var(--g),0 0 16px var(--g);will-change:transform}',
'#spl .spl-pct{position:absolute;left:8%;right:8%;bottom:calc(env(safe-area-inset-bottom,0px) + 50px);text-align:center;color:#fff;font-weight:700;font-size:13px;text-shadow:0 1px 4px rgba(0,0,0,.8)}',
'#spl .spl-barre{position:absolute;left:8%;right:8%;bottom:calc(env(safe-area-inset-bottom,0px) + 28px);height:14px;border-radius:999px;background:rgba(255,255,255,.35);overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.35)}',
'#spl .spl-barre i{display:block;height:100%;width:0;border-radius:999px;background:linear-gradient(90deg,#0a8f3c,#2ccb62)}'
,'#spl .spl-voile{z-index:0;background:linear-gradient(to bottom,rgba(4,18,46,.8),rgba(4,18,46,.45) 11%,rgba(0,0,0,0) 22%,rgba(0,0,0,0) 70%,rgba(0,0,0,.35))}','#spl .spl-b{z-index:1}','#spl .spl-titre,#spl .spl-pct,#spl .spl-barre{z-index:3}'].join('');
var st=document.createElement('style');st.textContent=css;document.documentElement.appendChild(st);
var o=document.createElement('div');o.id='spl';
o.innerHTML='<div class="spl-voile"></div><div class="spl-titre"><b>RHConnect Gabon</b><span>Recrutement · Carrière · Retraite</span></div><div class="spl-pct">Chargement… 0 %</div><div class="spl-barre"><i></i></div>';
document.documentElement.appendChild(o);
var barre=o.querySelector('.spl-barre i'),pct=o.querySelector('.spl-pct');
var W=0,H=0,HAUT=0,BAS=0,B=[],fini=false,raf=0,t0=0,last=0;
function mesurer(){var vv=window.visualViewport,c=[o.clientWidth,window.innerWidth,document.documentElement.clientWidth,vv&&vv.width].filter(function(x){return x>0;}),h=[o.clientHeight,window.innerHeight,vv&&vv.height].filter(function(x){return x>0;});W=Math.min.apply(null,c);H=Math.min.apply(null,h);BAS=H;}
window.addEventListener('resize',mesurer);
function finir(){
  if(fini)return;fini=true;
  barre.style.width='100%';pct.textContent='Chargement… 100 %';
  setTimeout(function(){o.classList.add('out');},250);
  setTimeout(function(){cancelAnimationFrame(raf);if(o.parentNode)o.parentNode.removeChild(o);if(st.parentNode)st.parentNode.removeChild(st);},900);
}
o.addEventListener('click',finir);
setTimeout(finir,16000);
function pas(now){
  if(fini)return;
  var dt=Math.max(0,Math.min(.033,(now-last)/1000));last=now;
  var k,l,b,c;
  for(k=0;k<B.length;k++){
    b=B[k];b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx+=(Math.random()-.5)*dt*300;b.vy+=(Math.random()-.5)*dt*300;
    if(b.x<b.w){b.x=b.w;b.vx=Math.abs(b.vx);}
    if(b.x>W-b.w){b.x=W-b.w;b.vx=-Math.abs(b.vx);}
    if(b.y<HAUT+b.h){b.y=HAUT+b.h;b.vy=Math.abs(b.vy);}
    if(b.y>BAS-b.h){b.y=BAS-b.h;b.vy=-Math.abs(b.vy);}
  }
  for(k=0;k<B.length;k++){for(l=k+1;l<B.length;l++){
    b=B[k];c=B[l];
    var dx=c.x-b.x,dy=c.y-b.y,ox=b.w+c.w-Math.abs(dx),oy=b.h+c.h-Math.abs(dy);
    if(ox>0&&oy>0){
      var X=ox<oy,d=(X?dx:dy)<0?-1:1,ov=X?ox:oy,p1=X?'x':'y',v=X?'vx':'vy',q=X?'vy':'vx',tm=b.m+c.m;
      b[p1]-=d*ov*c.m/tm;c[p1]+=d*ov*b.m/tm;
      var rel=(b[v]-c[v])*d;
      if(rel>0){var im=1.95*rel/(1/b.m+1/c.m),rk=(Math.random()-.5)*14;
        b[v]-=d*im/b.m;c[v]+=d*im/c.m;b[q]-=rk;c[q]+=rk;}
    }
  }}
  for(k=0;k<B.length;k++){b=B[k];
    var sp=Math.sqrt(b.vx*b.vx+b.vy*b.vy);
    if(!reduit&&sp<32&&sp>0){b.vx*=32/sp;b.vy*=32/sp;}
    if(sp>100){b.vx*=100/sp;b.vy*=100/sp;}
    b.el.style.transform='translate3d('+(b.x-b.w)+'px,'+(b.y-b.h)+'px,0)';
  }
  var p=Math.min(1,(now-t0)/DUREE);
  if(document.readyState!=='complete')p=Math.min(p,.92);
  barre.style.width=(p*100)+'%';pct.textContent='Chargement… '+Math.round(p*100)+' %';
  if(p>=1){finir();return;}
  raf=requestAnimationFrame(pas);
}
function demarrer(){
  mesurer();
  var n=W<500?14:16,i,j;
  for(i=0;i<n;i++){
    var el=document.createElement('div');el.className='spl-b';el.textContent=MOTS[i];
    var t1=Math.round(i*360/n);el.style.setProperty('--c','hsl('+t1+',100%,85%)');el.style.setProperty('--g','hsl('+t1+',100%,55%)');
    o.appendChild(el);
    var w=el.offsetWidth/2,h=el.offsetHeight/2,cx,cy,ok,t=0;
    do{cx=w+Math.random()*Math.max(1,W-2*w);cy=HAUT+h+Math.random()*Math.max(10,BAS-HAUT-2*h);ok=true;
      for(j=0;j<B.length;j++){if(Math.abs(cx-B[j].x)<w+B[j].w+2&&Math.abs(cy-B[j].y)<h+B[j].h+2){ok=false;break;}}
      t++;}while(!ok&&t<80);
    var a=Math.random()*6.283,v=reduit?0:45+Math.random()*25;
    el.style.transform='translate3d('+(cx-w)+'px,'+(cy-h)+'px,0)';
    B.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:w,h:h,m:w*h,el:el});
  }
  t0=performance.now();last=t0;
  raf=requestAnimationFrame(pas);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',demarrer);else demarrer();
})();
