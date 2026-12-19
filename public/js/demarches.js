/* Tuiles « Les trois démarches » cliquables : ouvre une fiche d'explication par démarche. */
(function () {
  'use strict';
  var D = {
    recrutement: {
      e: '📝', t: 'Recrutement', s: 'Déposer une candidature',
      p: ["Cette démarche s'adresse aux personnes qui souhaitent rejoindre l'administration publique.",
          "1. Ouvrez « Déposer une candidature ».",
          "2. Renseignez vos informations et joignez les pièces demandées.",
          "3. Envoyez votre candidature et conservez le numéro ou le code de suivi affiché.",
          "4. Suivez l'avancement à tout moment depuis « Suivre un dossier »."],
      a: [['Déposer une candidature', '/candidature.html'], ['Suivre un dossier', '/suivi.html']]
    },
    carriere: {
      e: '📈', t: 'Carrière', s: 'Demander un avancement ou une mutation',
      p: ["Cette démarche s'adresse aux agents déjà inscrits dans RHConnect Gabon.",
          "1. Connectez-vous à votre espace agent.",
          "2. Déposez votre demande d'avancement ou de mutation.",
          "3. Votre demande est transmise à votre direction puis aux ressources humaines.",
          "4. Suivez son statut et lisez les messages qui vous sont adressés."],
      a: [['Se connecter', '/login.html'], ['Suivre un dossier', '/suivi.html'], ['Inscrire un fonctionnaire', '/inscription.html']]
    },
    retraite: {
      e: '🏖️', t: 'Retraite', s: 'Préparer son départ',
      p: ["Cette démarche permet d'anticiper votre départ à la retraite.",
          "1. Connectez-vous à votre espace agent et vérifiez votre dossier (identité, carrière, pièces).",
          "2. Déposez votre demande de départ dans les délais prévus.",
          "3. Consultez les documents officiels utiles à la constitution du dossier.",
          "4. Suivez l'instruction de votre dossier jusqu'à sa clôture."],
      a: [['Se connecter', '/login.html'], ['Documents officiels', '/documents.html']]
    }
  };

  var st = document.createElement('style');
  st.textContent =
    '#services+ul li{cursor:pointer}' +
    '#services+ul li:focus-visible{outline:3px solid #fcd116;outline-offset:2px}' +
    '.dm-ov{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}' +
    '.dm-sh{background:#fff;color:#14213d;width:min(100%,560px);max-height:85vh;overflow:auto;border-radius:16px 16px 0 0;padding:18px 18px 22px;box-shadow:0 -6px 24px rgba(0,0,0,.3)}' +
    '@media(min-width:640px){.dm-ov{align-items:center}.dm-sh{border-radius:16px}}' +
    '.dm-h{display:flex;align-items:center;gap:10px;margin-bottom:4px}' +
    '.dm-h h3{margin:0;flex:1;font-size:1.2rem}' +
    '.dm-x{border:0;background:#eef1f5;border-radius:50%;width:36px;height:36px;font-size:1.2rem;cursor:pointer}' +
    '.dm-sub{margin:0 0 10px;color:#4a5568;font-size:.95rem}' +
    '.dm-sh p.dm-l{margin:8px 0;line-height:1.45}' +
    '.dm-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}' +
    '.dm-acts a,.dm-acts button{flex:1 1 150px;text-align:center;padding:11px 12px;border-radius:10px;border:0;font-weight:700;font-size:.9rem;cursor:pointer;text-decoration:none;background:#009e60;color:#fff}' +
    '.dm-acts .dm-g{background:#fcd116;color:#14213d}';
  document.head.appendChild(st);

  var last = null;
  function fermer() {
    var o = document.getElementById('dm-ov');
    if (o) o.remove();
    document.removeEventListener('keydown', onKey);
    if (last && last.focus) last.focus();
  }
  function onKey(e) { if (e.key === 'Escape') fermer(); }

  function ouvrir(k, src) {
    var d = D[k]; if (!d) return;
    last = src; fermer(); last = src;
    var ov = document.createElement('div'); ov.className = 'dm-ov'; ov.id = 'dm-ov';
    var sh = document.createElement('div'); sh.className = 'dm-sh';
    sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-label', d.t);
    var h = document.createElement('div'); h.className = 'dm-h';
    var h3 = document.createElement('h3'); h3.textContent = d.e + ' ' + d.t;
    var x = document.createElement('button'); x.className = 'dm-x'; x.type = 'button'; x.setAttribute('aria-label', 'Fermer'); x.textContent = '✕'; x.onclick = fermer;
    h.appendChild(h3); h.appendChild(x); sh.appendChild(h);
    var sub = document.createElement('p'); sub.className = 'dm-sub'; sub.textContent = d.s; sh.appendChild(sub);
    d.p.forEach(function (t) { var p = document.createElement('p'); p.className = 'dm-l'; p.textContent = t; sh.appendChild(p); });
    var acts = document.createElement('div'); acts.className = 'dm-acts';
    d.a.forEach(function (l) { var a = document.createElement('a'); a.href = l[1]; a.textContent = l[0]; acts.appendChild(a); });
    if (window.GuideWidget && window.GuideWidget.open) {
      var g = document.createElement('button'); g.type = 'button'; g.className = 'dm-g'; g.textContent = '❓ Guide complet';
      g.onclick = function () { fermer(); window.GuideWidget.open(); };
      acts.appendChild(g);
    }
    sh.appendChild(acts); ov.appendChild(sh);
    ov.addEventListener('click', function (e) { if (e.target === ov) fermer(); });
    document.body.appendChild(ov);
    document.addEventListener('keydown', onKey);
    x.focus();
  }

  function cle(li) {
    var b = li.querySelector('b');
    var t = ((b && b.textContent) || li.textContent || '').trim().toLowerCase().replace(/é/g, 'e').replace(/è/g, 'e');
    if (t.indexOf('recrut') === 0) return 'recrutement';
    if (t.indexOf('carri') === 0) return 'carriere';
    if (t.indexOf('retraite') === 0) return 'retraite';
    return '';
  }
  function prep() {
    document.querySelectorAll('#services + ul li').forEach(function (li) {
      if (!cle(li)) return;
      li.setAttribute('role', 'button'); li.tabIndex = 0; li.setAttribute('aria-haspopup', 'dialog');
    });
  }
  document.addEventListener('click', function (e) {
    var li = e.target.closest && e.target.closest('#services + ul li');
    if (li && cle(li)) ouvrir(cle(li), li);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var li = e.target.closest && e.target.closest('#services + ul li');
    if (li && cle(li)) { e.preventDefault(); ouvrir(cle(li), li); }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', prep); else prep();
})();
