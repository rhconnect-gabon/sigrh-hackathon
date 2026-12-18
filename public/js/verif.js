// Vérification publique d'un document par QR code.
const zone=document.getElementById('doc'),code=new URLSearchParams(location.search).get('c');
(async()=>{try{
const d=code&&!code.includes('/')?await firebase.firestore().doc('documents/'+code).get():null;
if(!d||!d.exists){zone.textContent='Document introuvable : il n’est pas authentifié par RHConnect.';return;}
const x=d.data();zone.textContent='';
for(const t of ['✔ Document authentique',x.type,'Agent : '+x.nom,'Matricule : '+x.matricule,'Grade : '+x.grade,'Situation : '+x.situation,'Délivré le : '+x.date,'Code : '+d.id,'Prototype de concours, sans valeur officielle.']){const p=document.createElement('p');p.textContent=t;zone.append(p);}
new QRCode(document.getElementById('qr'),{text:location.href,width:160,height:160});
}catch(x){zone.textContent='Vérification impossible. Vérifiez le réseau.';}})();
