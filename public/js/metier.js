// Inscription : famille de métier (tuiles), spécialité, fonction et champs propres à la famille.
// Les valeurs partent dans « extras » (champs x_…) : aucune modification des règles Firestore.
(()=>{
const f=document.getElementById('f'),zone=document.getElementById('metier'),min=document.getElementById('min');
if(!f||!zone||!R.POSTES)return;

const AUTRE='Autre fonction (précisez)';
let gradeAuto=''; // dernière valeur écrite automatiquement dans le champ « grade »
const nom=libelle=>'x_'+R.slug(libelle);
const creer=(tag,props,...enfants)=>{const e=document.createElement(tag);Object.assign(e,props||{});e.append(...enfants);return e;};

// Construit un champ (libellé + liste ou saisie) depuis sa description
const champ=c=>{
  const ctl=c.t==='select'?creer('select'):creer('input',{type:c.t||'text',maxLength:100});
  if(c.t==='select')ctl.append(new Option('Choisir…',''),...c.o.map(o=>new Option(o,o)));
  ctl.name=nom(c.l);ctl.required=!!c.r;
  return creer('label',{},c.l+(c.r?' *':''),ctl);
};

// Champ invisible mais obligatoire : le navigateur refuse l'envoi tant qu'aucune tuile n'est choisie
const famille=creer('input',{type:'text',required:true,tabIndex:-1,autocomplete:'off',className:'cache-req',name:nom('Famille de métier')});
famille.setAttribute('aria-hidden','true');
const tuiles=creer('div',{className:'tuiles'});
tuiles.setAttribute('role','group');tuiles.setAttribute('aria-label','Famille de métier');
const detail=creer('div');
zone.append(
  creer('h3',{textContent:'Votre métier dans l’administration *'}),
  creer('p',{className:'sub',textContent:'Touchez la famille qui correspond à votre fonction : les listes suivantes s’adaptent.'}),
  famille,tuiles,detail);

// Recopie la fonction choisie dans le champ « grade » tant que l'utilisateur ne l'a pas modifié
const majGrade=valeur=>{
  const g=f.querySelector('[name=grade]');
  if(g&&g.tagName==='INPUT'&&valeur&&valeur!==AUTRE&&(!g.value||g.value===gradeAuto)){g.value=valeur.slice(0,119);gradeAuto=g.value;}
};

// Choisit une famille et reconstruit les listes qui en dépendent (id vide = tout effacer)
const choisir=id=>{
  const p=R.POSTES.find(x=>x.id===id);
  famille.value=p?p.t:'';
  tuiles.querySelectorAll('.tuile').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===id)));
  detail.textContent='';
  if(!p){gradeAuto='';return;}
  if(p.spec.length)detail.append(champ({l:'Spécialité',t:'select',r:true,o:p.spec}));
  if(p.fonctions.length){
    const fonction=champ({l:'Fonction ou emploi',t:'select',r:true,o:[...p.fonctions,AUTRE]});
    const precision=champ({l:'Précisez la fonction',r:true}),saisie=precision.querySelector('input'),liste=fonction.querySelector('select');
    precision.hidden=true;saisie.disabled=true;saisie.required=false; // désactivé = non envoyé tant qu'il est masqué
    liste.onchange=()=>{const autre=liste.value===AUTRE;precision.hidden=!autre;saisie.disabled=!autre;saisie.required=autre;majGrade(liste.value);};
    detail.append(fonction,precision);
  }
  [...p.champs,...R.COMMUN].forEach(c=>detail.append(champ(c)));
};

R.POSTES.forEach(p=>{
  const b=creer('button',{type:'button',className:'tuile'},creer('span',{className:'em',textContent:p.ic}),creer('b',{textContent:p.t}));
  b.dataset.id=p.id;b.setAttribute('aria-pressed','false');
  b.onclick=()=>choisir(p.id);
  tuiles.append(b);
});

// Suggestion : met en avant la famille la plus probable selon le ministère choisi (sans l'imposer)
const SUGGESTIONS=[
  [/numérique/i,'numerique'],[/santé|famille/i,'sante'],[/éducation|enseignement/i,'education'],
  [/justice|défense|intérieur/i,'justice'],[/contrôle/i,'juridique'],[/travaux|habitat/i,'travaux'],
  [/transports|pétrole|mines|énergie/i,'transport'],[/agriculture|eaux/i,'agri'],[/finances/i,'finances'],
  [/commerce|économie/i,'eco'],[/tourisme|culture|jeunesse|sports/i,'com'],
  [/présidence|gouvernement|fonction publique|affaires étrangères|travail|collectivités/i,'admin']
];
const suggerer=()=>{
  const m=R.ADMIN&&R.ADMIN[min.value],s=m&&SUGGESTIONS.find(x=>x[0].test(m[0]));
  tuiles.querySelectorAll('.tuile').forEach(b=>b.classList.toggle('sug',!!s&&b.dataset.id===s[1]));
};
if(min)min.addEventListener('change',suggerer);

// Après « f.reset() » (envoi réussi) : repartir d'un formulaire vide
f.addEventListener('reset',()=>setTimeout(()=>{choisir('');suggerer();},0));
})();
