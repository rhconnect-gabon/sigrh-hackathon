// Règles métier partagées : paramètres, âge de retraite, champs d'inscription, ouverture des documents.
const R={
DEF:{categories:['A1','A2','B1','B2','C','D'],ageRetraite:60,formulaires:{}},
slug:s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,''),
valide:n=>{if(!/^\d{4}-\d\d-\d\d$/.test(n))return false;const d=new Date(n+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===n;},
retraite:(n,age)=>(+n.slice(0,4)+age)+n.slice(4),
async params(db){let d={};try{d=(await db.doc('parametres/general').get()).data()||{};}catch(e){}return{...R.DEF,...d};},
champs(p,cat){return String((p.formulaires||{})[cat]||'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{
const [lab,t,r]=l.split('|').map(x=>x.trim());
return{n:'x_'+R.slug(lab),l:lab,t:['text','date','number','email'].includes(t)?t:'text',r:/^(oui|o|yes|1)$/i.test(r||'')};});},
async ouvrir(db,d){
if(d.source==='lien'){if(/^https?:\/\//.test(d.lien))window.open(d.lien,'_blank','noopener');return;}
if(d.source==='fichier'){const f=(await db.doc('fichiers/'+d.id).get()).data();const a=document.createElement('a');a.href=f.data;a.download=f.nom;document.body.append(a);a.click();a.remove();return;}
const x=document.createElement('dialog'),f=document.createElement('form'),t=document.createElement('h2'),p=document.createElement('p'),b=document.createElement('button');
x.className='dlg';f.method='dialog';t.textContent=d.titre;p.style.whiteSpace='pre-wrap';p.textContent=d.texte||'';b.className='btn';b.textContent='Fermer';
f.append(t,p,b);x.append(f);x.onclose=()=>x.remove();document.body.append(x);x.showModal();}
};

