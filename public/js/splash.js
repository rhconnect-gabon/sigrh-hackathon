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
'#spl .spl-b{position:absolute;left:0;top:0;border-radius:50%;display:flex;align-items:center;justify-content:center;text-align:center;box-sizing:border-box;padding:3px;color:#071f4a;font-weight:800;font-size:11px;letter-spacing:.2px;line-height:1.1;text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 6px #fff,1px 1px 0 #fff,-1px -1px 0 #fff,1px -1px 0 #fff,-1px 1px 0 #fff;will-change:transform;border:1px solid rgba(255,255,255,.75);background:radial-gradient(circle at 30% 28%,rgba(255,255,255,.95) 0,rgba(255,255,255,.55) 10%,rgba(255,255,255,.42) 40%,rgba(255,255,255,.3) 62%,rgba(110,200,255,.28) 82%,rgba(255,140,230,.38) 100%);box-shadow:inset 0 0 12px rgba(255,255,255,.7),inset -6px -8px 14px rgba(255,120,220,.28),inset 6px 6px 14px rgba(90,200,255,.32),0 2px 10px rgba(0,0,0,.22)}',
'#spl .spl-pct{position:absolute;left:8%;right:8%;bottom:calc(env(safe-area-inset-bottom,0px) + 50px);text-align:center;color:#fff;font-weight:700;font-size:13px;text-shadow:0 1px 4px rgba(0,0,0,.8)}',
'#spl .spl-barre{position:absolute;left:8%;right:8%;bottom:calc(env(safe-area-inset-bottom,0px) + 28px);height:14px;border-radius:999px;background:rgba(255,255,255,.35);overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.35)}',
'#spl .spl-barre i{display:block;height:100%;width:0;border-radius:999px;background:linear-gradient(90deg,#0a8f3c,#2ccb62)}'
,'#spl .spl-voile{z-index:0}','#spl .spl-b{z-index:1}','#spl .spl-titre,#spl .spl-pct,#spl .spl-barre{z-index:3}','#spl .spl-t{display:block;white-space:nowrap;padding:1.5px 3px;border-radius:7px;border:1.5px solid #0a8f3c;background:linear-gradient(#fff,#e6f0ff);color:#071f4a;font-weight:900;font-size:8px;letter-spacing:0;line-height:1.15;text-shadow:none;box-shadow:0 2px 5px rgba(0,0,0,.3)}','#spl .spl-b{background:radial-gradient(circle at 30% 28%,rgba(255,255,255,.95) 0,rgba(255,255,255,.55) 10%,var(--t1) 40%,var(--t2) 62%,var(--t3) 82%,var(--t4) 100%);box-shadow:inset 0 0 12px rgba(255,255,255,.7),inset -6px -8px 14px var(--t5),inset 6px 6px 14px var(--t6),0 0 0 2px var(--t7),0 2px 10px rgba(0,0,0,.22)}'].join('');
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
    if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx);}
    if(b.x>W-b.r){b.x=W-b.r;b.vx=-Math.abs(b.vx);}
    if(b.y<HAUT+b.r){b.y=HAUT+b.r;b.vy=Math.abs(b.vy);}
    if(b.y>BAS-b.r){b.y=BAS-b.r;b.vy=-Math.abs(b.vy);}
  }
  for(k=0;k<B.length;k++){for(l=k+1;l<B.length;l++){
    b=B[k];c=B[l];
    var dx=c.x-b.x,dy=c.y-b.y,d=Math.sqrt(dx*dx+dy*dy),mn=b.r+c.r;
    if(d<mn&&d>0){
      var nx=dx/d,ny=dy/d,ov=mn-d,tm=b.m+c.m;
      b.x-=nx*ov*(c.m/tm);b.y-=ny*ov*(c.m/tm);c.x+=nx*ov*(b.m/tm);c.y+=ny*ov*(b.m/tm);
      var vn=(b.vx-c.vx)*nx+(b.vy-c.vy)*ny;
      if(vn>0){var im=-(1+.95)*vn/(1/b.m+1/c.m);
        b.vx+=im*nx/b.m;b.vy+=im*ny/b.m;c.vx-=im*nx/c.m;c.vy-=im*ny/c.m;var rk=(Math.random()-.5)*14;b.vx-=ny*rk;b.vy+=nx*rk;c.vx+=ny*rk;c.vy-=nx*rk;}
    }
  }}
  for(k=0;k<B.length;k++){b=B[k];
    var sp=Math.sqrt(b.vx*b.vx+b.vy*b.vy);
    if(!reduit&&sp<32&&sp>0){b.vx*=32/sp;b.vy*=32/sp;}
    if(sp>100){b.vx*=100/sp;b.vy*=100/sp;}
    b.el.style.transform='translate3d('+(b.x-b.r)+'px,'+(b.y-b.r)+'px,0)';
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
    var m=MOTS[i],r=31,cx,cy,ok,t=0;
    do{cx=r+Math.random()*Math.max(1,W-2*r);cy=HAUT+r+Math.random()*Math.max(10,BAS-HAUT-2*r);ok=true;
      for(j=0;j<B.length;j++){var ex=cx-B[j].x,ey=cy-B[j].y;if(Math.sqrt(ex*ex+ey*ey)<r+B[j].r+2){ok=false;break;}}
      t++;}while(!ok&&t<80);
    var a=Math.random()*6.283,v=reduit?0:45+Math.random()*25;
    var el=document.createElement('div');el.className='spl-b';el.innerHTML='<span class="spl-t"></span>';el.firstChild.textContent=m;
    el.style.width=el.style.height=(2*r)+'px';var h=Math.round((i*360/n+Math.random()*20)%360),sy=el.style;sy.setProperty('--t1','hsla('+h+',95%,72%,.40)');sy.setProperty('--t2','hsla('+h+',95%,64%,.45)');sy.setProperty('--t3','hsla('+h+',100%,58%,.55)');sy.setProperty('--t4','hsla('+h+',100%,50%,.72)');sy.setProperty('--t5','hsla('+((h+40)%360)+',100%,60%,.55)');sy.setProperty('--t6','hsla('+((h+200)%360)+',100%,60%,.5)');sy.setProperty('--t7','hsla('+h+',100%,50%,.9)');
    el.style.transform='translate3d('+(cx-r)+'px,'+(cy-r)+'px,0)';
    o.appendChild(el);
    B.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:r,m:r*r,el:el});
  }
  t0=performance.now();last=t0;
  raf=requestAnimationFrame(pas);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',demarrer);else demarrer();
})();
