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
