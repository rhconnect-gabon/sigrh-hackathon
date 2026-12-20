// Interface commune : en-tête, menu latéral, navigation du bas, menu selon le rôle, installation PWA, avatar.
const I={menu:'M4 6h16M4 12h16M4 18h16',cloche:'M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4',user:'M12 12a4 4 0 100-8 4 4 0 000 8M4 21c0-4 4-6 8-6s8 2 8 6',home:'M3 11l9-8 9 8M5 10v10h14V10',suivi:'M11 18a7 7 0 100-14 7 7 0 000 14M16 16l5 5',cand:'M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5'};
const svg=n=>`<svg viewBox="0 0 24 24"><path d="${I[n]}"/></svg>`;
const page=document.body.dataset.page;
const lien=(h,n,t,p)=>`<a href="${h}" ${p===page?'aria-current="page"':''}>${svg(n)}${t}</a>`;
document.body.insertAdjacentHTML('afterbegin',`
<header><button class="ic" id="ouvrir" aria-label="Ouvrir le menu">${svg('menu')}</button>
<img src="/img/logo.png" alt="" onerror="this.remove()"><b>RHConnect Gabon</b>
<a class="ic" href="/#notifications" aria-label="Notifications">${svg('cloche')}</a>
<a class="ic" href="/login.html" aria-label="Mon compte">${svg('user')}</a></header>
<div class="voile"></div>
<nav class="menu"><h2>Menu</h2><a href="/">Accueil</a><a href="/candidature.html">Déposer une candidature</a><a href="/suivi.html">Suivre un dossier</a><a href="/#services">Les trois démarches</a><a href="/documents.html">Documents officiels</a><a href="/agent.html">Mon dossier</a><a href="/inscription.html">Inscription fonctionnaire</a><a href="/login.html">Se connecter</a><a href="/admin.html">Administration</a><button type="button" id="deco" class="deco" hidden>Se déconnecter</button></nav>
<nav class="bas">${lien('/','home','Accueil','accueil')}${lien('/candidature.html','cand','Candidature','candidature')}${lien('/suivi.html','suivi','Suivi','')}${lien('/login.html','user','Compte','login')}</nav>`);
const bascule=o=>document.body.classList.toggle('ouvert',o);
document.getElementById('ouvrir').onclick=()=>{bascule(true)};
document.querySelector('.voile').onclick=()=>{bascule(false)};
document.querySelector('.menu').onclick=e=>{if(!e.target.closest('a'))bascule(false)};


// habillage
(()=>{
document.querySelector('header b').innerHTML='RHConnect Gabon<small>Recrutement · Carrière · Retraite</small>';
if(!document.querySelector('header img'))document.querySelector('header b').insertAdjacentHTML('beforebegin','<img src="/img/logo.png" alt="">');
document.querySelector('.menu').insertAdjacentHTML('afterbegin','<img src="/img/logo.png" alt="">');
const ici=location.pathname.replace(/\.html$/,'')||'/',meme=a=>!a.hash&&a.pathname.replace(/\.html$/,'')===ici;
document.querySelectorAll('.menu a,.bas a').forEach(a=>meme(a)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
const bas=document.querySelector('.bas'),actif=bas.querySelector('[aria-current]');
if(actif){bas.insertAdjacentHTML('beforeend','<span id="trait"></span>');const t=document.getElementById('trait');
const x=actif.offsetLeft+actif.offsetWidth/2-22;t.style.transform=`translateX(${+sessionStorage.trait||x}px)`;
t.getBoundingClientRect();t.style.transform=`translateX(${x}px)`;sessionStorage.trait=x;}
const teinte=()=>document.querySelectorAll('main .btn').forEach(b=>{const t=b.textContent;if(t.startsWith('Rejeter'))b.classList.add('danger');if(/^(Imprimer|Se déconnecter|Demander)/.test(t))b.classList.add('second');});
teinte();new MutationObserver(teinte).observe(document.querySelector('main'),{childList:true,subtree:true});
})();
// trait menu
(()=>{const m=document.querySelector('.menu'),a=m.querySelector('[aria-current]');if(!a)return;
m.insertAdjacentHTML('beforeend','<span id="traitv"></span>');const t=document.getElementById('traitv'),y=a.offsetTop+8;
t.style.height=(a.offsetHeight-16)+'px';t.style.transform=`translateY(${+sessionStorage.traitV||y}px)`;
document.getElementById('ouvrir').addEventListener('click',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{t.style.transform=`translateY(${y}px)`;sessionStorage.traitV=y;})));})();

// role-menu
(()=>{const m=document.querySelector('.menu'),f=t=>[...m.querySelectorAll('a')].find(a=>a.textContent.trim()===t);
const adm=f('Administration'),dos=f('Mon dossier'),con=f('Se connecter');
if(adm){adm.textContent='Tableau de bord';adm.hidden=true;}if(dos)dos.hidden=true;
addEventListener('load',()=>{try{
if(!window.firebase||!firebase.apps||!firebase.apps.length||!firebase.firestore)return;
firebase.auth().onAuthStateChanged(async u=>{
if(!u){if(con)con.hidden=false;return;}
if(con){con.textContent='Mon compte';}
try{const s=await firebase.firestore().doc('utilisateurs/'+u.uid).get(),r=s.exists?s.data().role:'';
if(adm&&(r==='admin'||r==='rh'))adm.hidden=false;
if(dos&&r==='agent')dos.hidden=false;
const y=document.getElementById('traitv'),a=m.querySelector('[aria-current]');
if(y&&a){y.style.height=(a.offsetHeight-16)+'px';y.style.transform=`translateY(${a.offsetTop+8}px)`;}
}catch(e){}});}catch(e){}});})();

// cadre menu
(()=>{const m=document.querySelector('.menu');if(!m||document.getElementById('cadre'))return;
m.insertAdjacentHTML('afterbegin','<span id="cadre"></span>');
const c=document.getElementById('cadre'),v=()=>document.getElementById('traitv');
const poser=(a,anim)=>{if(!a)return;if(!anim){c.style.transition='none';const t=v();if(t)t.style.transition='none';}
c.style.height=a.offsetHeight+'px';c.style.width=a.offsetWidth+'px';c.style.left=a.offsetLeft+'px';c.style.transform=`translateY(${a.offsetTop}px)`;
const t=v();if(t){t.style.height=(a.offsetHeight-16)+'px';t.style.transform=`translateY(${a.offsetTop+8}px)`;}
if(!anim){c.getBoundingClientRect();c.style.transition='';if(t)t.style.transition='';}};
const actif=()=>m.querySelector('a[aria-current]');
const init=()=>poser(actif(),false);init();
new MutationObserver(init).observe(m,{attributes:true,attributeFilter:['hidden'],subtree:true,childList:true});
m.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||a.hidden||e.ctrlKey||e.metaKey||a.target)return;
const u=new URL(a.href,location.href);if(u.origin!==location.origin)return;
if(u.pathname===location.pathname&&u.search===location.search&&u.hash===location.hash){bascule(false);e.preventDefault();return;}
e.preventDefault();poser(a,true);
setTimeout(()=>{if(u.pathname===location.pathname)bascule(false);location.href=a.href;},260);},true);})();

// PWA : manifest, couleur du navigateur et service worker
(()=>{document.head.insertAdjacentHTML('beforeend','<link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#00693e">');
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));})();

// Icônes : favicon et icône d'écran d'accueil iOS
(()=>{document.head.insertAdjacentHTML('beforeend','<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="64x64" href="/img/icon-64.png"><link rel="apple-touch-icon" href="/img/icon-180.png">');})();

// Avatar du compte : photo de profil (ou initiale) à la place de l'icône « tête » quand on est connecté.
// Une copie est gardée dans localStorage pour l'afficher aussi sur les pages sans connexion Firebase.
(()=>{
const CLE='rhc_avatar',PHOTO=/^data:image\/jpeg;base64,/;
const lien=document.querySelector('header a[aria-label="Mon compte"]');if(!lien)return;
const icone=lien.innerHTML;
const lire=()=>{try{return JSON.parse(localStorage.getItem(CLE)||'null');}catch(e){return null;}};
const ecrire=v=>{try{if(v)localStorage.setItem(CLE,JSON.stringify(v));else localStorage.removeItem(CLE);}catch(e){}};
const afficher=v=>{
  const cible=v?'/profil.html':'/login.html';
  document.querySelectorAll('.menu a[href="/login.html"],.menu a[href="/profil.html"],.bas a[href="/login.html"],.bas a[href="/profil.html"]').forEach(a=>a.setAttribute('href',cible));
  lien.setAttribute('href',cible);lien.setAttribute('aria-label',v?'Mon profil':'Mon compte');
  lien.textContent='';
  if(!v){lien.innerHTML=icone;return;}
  if(PHOTO.test(v.photo||'')){const i=document.createElement('img');i.className='avatar';i.alt='Mon profil';i.src=v.photo;lien.append(i);}
  else{const s=document.createElement('span');s.className='avatar ini';s.textContent=(v.mail||'?').charAt(0).toUpperCase();lien.append(s);}
};
window.majAvatar=(photo,mail)=>{const v={photo:photo||'',mail:mail||(lire()||{}).mail||''};ecrire(v);afficher(v);};
afficher(lire());
addEventListener('load',()=>{try{
  if(!window.firebase||!firebase.apps||!firebase.apps.length||!firebase.auth||!firebase.firestore)return;
  firebase.auth().onAuthStateChanged(async u=>{
    if(!u){ecrire(null);afficher(null);return;}
    let photo='';
    try{photo=((await firebase.firestore().doc('utilisateurs/'+u.uid).get()).data()||{}).photo||'';}catch(e){}
    window.majAvatar(photo,u.email);
  });
}catch(e){}});
})();


// Se déconnecter (menu) : visible seulement si connecté
(()=>{const b=document.getElementById('deco');if(!b)return;
addEventListener('load',()=>{try{
if(!window.firebase||!firebase.apps||!firebase.apps.length)return;
firebase.auth().onAuthStateChanged(u=>{b.hidden=!u;});
b.onclick=()=>firebase.auth().signOut().then(()=>{location.href='/';});
}catch(e){}});})();
