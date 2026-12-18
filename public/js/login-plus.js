// Connexion : affichage du mot de passe, mot de passe oublié, création de compte (rôle agent).
const mdp=document.getElementById('m'),msg=document.getElementById('msg');
mdp.parentElement.insertAdjacentHTML('afterend',`<div style="display:flex;justify-content:space-between;margin-top:-6px">
<button type="button" class="ic" id="oeil" aria-label="Afficher le mot de passe"><svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 15a3 3 0 100-6 3 3 0 000 6"/></svg></button>
<button type="button" class="ic" id="oubli">Mot de passe oublié ?</button></div>`);
document.getElementById('oeil').onclick=function(){
const voir=mdp.type==='password';mdp.type=voir?'text':'password';
this.setAttribute('aria-label',voir?'Masquer le mot de passe':'Afficher le mot de passe');
this.style.color=voir?'var(--vert)':'';};
document.getElementById('oubli').onclick=()=>{
const e=document.getElementById('e');
if(!e.value||!e.checkValidity()){msg.textContent='Saisissez d’abord votre adresse e-mail.';return;}
firebase.auth().languageCode='fr';
firebase.auth().sendPasswordResetEmail(e.value)
.then(()=>msg.textContent='Si un compte existe, un e-mail de réinitialisation a été envoyé. Vérifiez aussi les spams.')
.catch(()=>msg.textContent='Envoi impossible. Vérifiez le réseau et réessayez.');};

// creer un compte
(function(){
 var f=document.querySelector('form'); if(!f||document.getElementById('creer'))return;
 var b=document.createElement('button'); b.type='button'; b.id='creer'; b.className='btn'; b.textContent='Créer un compte';
 f.appendChild(b);
 b.onclick=function(){
  var e=(document.querySelector('input[type=email]')||{}).value, p=(document.querySelector('input[type=password]')||{}).value;
  if(!e||!p||p.length<8){alert('Email et mot de passe (8 caractères minimum) requis.');return;}
  var a=firebase.auth();
  a.createUserWithEmailAndPassword(e,p).then(function(c){
   return firebase.firestore().doc('utilisateurs/'+c.user.uid).set({email:e.toLowerCase(),role:'agent',date:firebase.firestore.FieldValue.serverTimestamp()});
  }).then(function(){location.href='/';}).catch(function(x){alert(x.message);});
 };
})();
