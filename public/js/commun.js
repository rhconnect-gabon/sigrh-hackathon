// Fonctions communes aux pages agent : accès Firestore, éléments d'interface, journal d'audit, fiche agent.
const AGE_RETRAITE=60; // à vérifier dans la réglementation gabonaise
const db=firebase.firestore(),z=document.getElementById('z'),msg=document.getElementById('msg');
const el=(tag,texte,parent=z)=>{const e=document.createElement(tag);e.textContent=texte;parent.append(e);return e;};
const bouton=(t,fn,p)=>{const b=el('button',t,p);b.className='btn';b.onclick=()=>{b.disabled=true;Promise.resolve(fn()).catch(()=>msg.textContent='Action impossible.').finally(()=>b.disabled=false);};return b;};
const carte=()=>{const d=el('div','');d.style.cssText='background:#fff;border-radius:12px;padding:14px;margin:12px 0';return d;};
const trace=(lot,action,objet)=>lot.set(db.collection('journal').doc(),{auteur:firebase.auth().currentUser.uid,action,objet,date:firebase.firestore.FieldValue.serverTimestamp()});
const fiche=(a,m,p)=>[[a.prenom,a.nom].filter(Boolean).join(' '),'Matricule : '+m,...(a.categorie?['Catégorie : '+a.categorie]:[]),'Grade : '+a.grade,'Direction : '+a.direction,'Retraite prévue : '+a.retraite,'Situation : '+a.statut,...(a.historique||[])].forEach(t=>el('div',t,p));
function quand(fn){firebase.auth().onAuthStateChanged(u=>{z.textContent='';if(!u){msg.innerHTML='<div class="cxbox"><div class="cxico">🔒</div><h2>Connexion requise</h2><p>Connectez-vous pour accéder à cette page.</p><a class="cxbtn" href="/login.html">Se connecter</a></div>';return;}msg.textContent='';fn(u).catch(()=>msg.textContent='Accès refusé ou réseau indisponible.');});}

