/*!
 * guide-widget.js (adapté à RHConnect Gabon) — Module « Comment ça marche » (neutre et réutilisable)
 *
 * Ajoute à n'importe quel site ou application web :
 *   1. une bulle éphémère au démarrage de l'accueil
 *   2. une ligne dans le menu latéral
 *   3. un bouton permanent sur les pages admin
 *   4. une fenêtre de guide avec un onglet par profil
 *
 * INSTALLATION : copier ce fichier à la racine du projet, puis ajouter
 * avant </body> de chaque page concernée :
 *     <script src="/js/guide-widget.js" defer></script>
 * Tout se règle dans le bloc CONFIG ci-dessous. Rien d'autre à modifier.
 *
 * API : GuideWidget.open()            ouvre le guide (profil par défaut)
 *       GuideWidget.open("admin")     ouvre le guide sur un profil précis
 *       GuideWidget.close()           ferme le guide
 */
(function () {
  if (window.GuideWidget) return;

  /* ============================================================
   *  CONFIG — adaptée à RHConnect Gabon
   * ============================================================ */
  var CONFIG = {
    title: "❓ Comment ça marche",

    // Pages d’accueil et pages « espace de travail » (bouton permanent)
    homePathRegex: /(\/|\/index(\.html)?)$/,
    fabPathRegex: /\/(admin|agents?|directeur)(\.html)?$/i,

    // Ligne ajoutée au menu latéral, sous « Suivre un dossier »
    menuLabel: "❓ Comment ça marche",
    menuAnchor: { textRegex: /Suivre un dossier/i, hrefContains: "suivi" },

    // Bulle éphémère sur l’accueil (au-dessus de la barre du bas)
    toast: {
      enabled: true,
      text: "Comment utiliser RHConnect ?",
      delayMs: 1500,
      durationMs: 7000,
      oncePerSession: true,
      bottomPx: 84
    },

    // Bouton permanent sur les pages agent, directeur et RH/admin
    fab: { enabled: true, text: "❓ Comment ça marche", side: "left", bottomPx: 84 },

    color: "#009E60", // vert du drapeau gabonais

    // Profil ouvert selon la page
    defaultRoleFor: function (p) {
      if (/directeur/i.test(p)) return "directeur";
      if (/\/agent(\.html)?$/i.test(p) || /profil/i.test(p)) return "agent";
      if (/admin|agents/i.test(p)) return "rh";
      return "visiteur";
    },

    roles: [
      {
        id: "visiteur",
        label: "🔍 Visiteur",
        intro: "Je n’ai pas de compte : je candidate ou je suis un dossier.",
        secs: [
          { t: "✅ Ce que je peux faire", p: [
            "Déposer une candidature sans compte.",
            "Inscrire un fonctionnaire avec le formulaire d’inscription.",
            "Suivre l’état d’un dossier avec son numéro.",
            "Vérifier un document officiel dans « Documents officiels »."
          ]},
          { t: "⚠️ Ce que je dois faire", p: [
            "Écrire mon nom et mon e-mail sans faute.",
            "Choisir mon vrai diplôme dans la liste, du Doctorat au BEPC, CEPE, CAP ou BEP, ou « Sans diplôme ».",
            "Garder mon numéro de dossier."
          ]},
          { t: "🔧 Comment faire", p: [
            "Touchez « Déposer une candidature » sur l’accueil.",
            "Remplissez le formulaire, puis envoyez-le.",
            "Ouvrez « Suivi » et saisissez le numéro.",
            "Touchez « Voir le statut »."
          ]},
          { t: "⭐ Points importants", p: [
            "Le suivi public montre seulement le statut du dossier.",
            "Les pièces et les données personnelles restent privées."
          ]}
        ]
      },
      {
        id: "agent",
        label: "👤 Agent",
        intro: "Je suis un agent de l’État avec un compte lié à mon matricule.",
        secs: [
          { t: "✅ Ce que je peux faire", p: [
            "Consulter ma fiche : matricule, grade, direction.",
            "Demander un avancement, une mutation ou mon départ à la retraite.",
            "Suivre le statut de mes demandes.",
            "Lire mes notifications avec la cloche.",
            "Ajouter ma photo depuis mon profil."
          ]},
          { t: "⚠️ Ce que je dois faire", p: [
            "Demander à la RH de lier mon matricule à mon compte.",
            "Indiquer le grade, la direction ou la date exacts."
          ]},
          { t: "🔧 Comment faire", p: [
            "Connectez-vous, puis ouvrez « Mon dossier et mes demandes ».",
            "Touchez le type de demande et remplissez la question posée.",
            "Ouvrez « Mes demandes » pour voir où elle en est."
          ]},
          { t: "⭐ Points importants", p: [
            "Ma demande passe d’abord par mon directeur, puis par la RH.",
            "Je ne peux plus modifier une demande envoyée : relisez avant d’envoyer."
          ]}
        ]
      },
      {
        id: "directeur",
        label: "🧭 Directeur",
        intro: "Je vérifie les demandes des agents de ma direction.",
        secs: [
          { t: "✅ Ce que je peux faire", p: [
            "Voir les demandes en attente de ma direction.",
            "Vérifier une demande pour l’envoyer à la RH.",
            "Rejeter une demande qui n’est pas justifiée."
          ]},
          { t: "⚠️ Ce que je dois faire", p: [
            "Avoir un compte au rôle Directeur, lié à mon matricule.",
            "Contrôler le détail de la demande avant de répondre."
          ]},
          { t: "🔧 Comment faire", p: [
            "Ouvrez « Demandes de ma direction » depuis votre profil.",
            "Lisez la demande, puis touchez « Vérifier » ou « Rejeter »."
          ]},
          { t: "⭐ Points importants", p: [
            "La décision finale appartient à la RH, après ma vérification.",
            "Je vois uniquement ma direction.",
            "Chacune de mes actions est inscrite dans le journal."
          ]}
        ]
      },
      {
        id: "rh",
        label: "🗂️ RH",
        intro: "Je traite les dossiers et je suis les effectifs.",
        secs: [
          { t: "✅ Ce que je peux faire", p: [
            "Valider ou rejeter candidatures et inscriptions.",
            "Valider ou rejeter les demandes déjà vérifiées par un directeur.",
            "Créer les dossiers agents et délivrer des attestations.",
            "Suivre effectifs, ministères et départs à la retraite.",
            "Envoyer des messages et des documents aux agents."
          ]},
          { t: "⚠️ Ce que je dois faire", p: [
            "Traiter les dossiers en attente sans tarder.",
            "Indiquer un motif en cas de rejet."
          ]},
          { t: "🔧 Comment faire", p: [
            "Ouvrez « Tableau de bord » depuis votre profil.",
            "Choisissez un onglet, puis filtrez la liste.",
            "Touchez les boutons d’action sur chaque dossier."
          ]},
          { t: "⭐ Points importants", p: [
            "Une demande validée met à jour la fiche de l’agent.",
            "Comptes et journal sont réservés à l’administrateur."
          ]}
        ]
      },
      {
        id: "admin",
        label: "🛠️ Admin",
        intro: "Je supervise la plateforme (accès réservé).",
        secs: [
          { t: "✅ Ce que je peux faire", p: [
            "Faire tout ce que fait la RH.",
            "Attribuer les rôles : agent, directeur, RH, administrateur.",
            "Lier un compte à un matricule dans « Comptes ».",
            "Consulter le journal : qui a fait quoi, et quand."
          ]},
          { t: "⚠️ Ce que je dois faire", p: [
            "Garder mon accès administrateur confidentiel.",
            "Vérifier chaque rôle avant de l’attribuer."
          ]},
          { t: "🔧 Comment faire", p: [
            "Ouvrez le tableau de bord, puis l’onglet « Comptes ».",
            "Touchez un compte et choisissez son rôle.",
            "Ouvrez « Journal » pour contrôler les actions."
          ]},
          { t: "⭐ Points importants", p: [
            "La suppression est définitive : vérifiez avant de confirmer.",
            "Le journal ne peut être ni modifié ni effacé.",
            "N’utilisez jamais de données réelles pour la démonstration."
          ]}
        ]
      }
    ]
  };

  /* ============================================================
   *  Code du module — ne pas modifier
   * ============================================================ */
  var path = location.pathname;
  var showFab = CONFIG.fabPathRegex.test(path);
  var isHome = !showFab && CONFIG.homePathRegex.test(path);
  var c = CONFIG.color;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (m) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m];
    });
  }

  var css =
    ".gw-modal{position:fixed;inset:0;z-index:99999;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.6);padding:16px}" +
    ".gw-modal.on{display:flex}" +
    ".gw-card{background:var(--nuit,#1b2030);color:#fff;max-width:440px;width:100%;max-height:85vh;overflow:auto;border-radius:16px;padding:18px;border:1px solid " + c + ";font-family:inherit}" +
    ".gw-card h3{margin:0 0 12px;color:#35d08a;font-size:18px}" +
    ".gw-card h4{margin:14px 0 6px;color:#ffd24d;font-size:14px}" +
    ".gw-card ol{margin:0;padding-left:20px;line-height:1.5;font-size:14px}" +
    ".gw-card li{margin-bottom:5px}" +
    ".gw-x{float:right;background:" + c + ";color:#fff;border:0;border-radius:50%;width:32px;height:32px;font-size:16px;cursor:pointer}" +
    ".gw-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}" +
    ".gw-tab{flex:1 1 28%;background:rgba(255,255,255,.12);color:#fff;border:0;border-radius:10px;padding:8px 4px;font-size:12px;cursor:pointer}" +
    ".gw-tab.on{background:" + c + ";font-weight:700}" +
    ".gw-intro{margin:0;color:#ccc;font-size:13px}" +
    ".gw-toast{position:fixed;left:12px;right:12px;bottom:" + CONFIG.toast.bottomPx + "px;z-index:99998;max-width:360px;margin:auto;background:" + c + ";color:#fff;border-radius:14px;padding:12px 14px;display:flex;gap:10px;align-items:center;box-shadow:0 6px 20px rgba(0,0,0,.4);transition:opacity .4s,transform .4s;cursor:pointer;font-size:14px}" +
    ".gw-toast.off{opacity:0;transform:translateY(10px)}" +
    ".gw-toast b{flex:1}" +
    ".gw-toast button{background:rgba(0,0,0,.25);color:#fff;border:0;border-radius:50%;width:26px;height:26px;cursor:pointer}" +
    ".gw-fab{position:fixed;" + (CONFIG.fab.side === "right" ? "right" : "left") + ":12px;bottom:" + CONFIG.fab.bottomPx + "px;z-index:99997;background:" + c + ";color:#fff;border:0;border-radius:999px;padding:10px 16px;font-weight:700;box-shadow:0 4px 14px rgba(0,0,0,.4);cursor:pointer}";

  var modal, tabsEl, bodyEl;

  function findRole(id) {
    for (var i = 0; i < CONFIG.roles.length; i++) {
      if (CONFIG.roles[i].id === id) return CONFIG.roles[i];
    }
    return CONFIG.roles[0];
  }

  function render(id) {
    var r = findRole(id);
    tabsEl.innerHTML = CONFIG.roles.map(function (x) {
      return "<button class='gw-tab" + (x.id === r.id ? " on" : "") + "' data-r='" + esc(x.id) + "'>" + esc(x.label) + "</button>";
    }).join("");
    bodyEl.innerHTML = "<p class='gw-intro'>" + esc(r.intro) + "</p>" + r.secs.map(function (s) {
      return "<h4>" + esc(s.t) + "</h4><ol>" + s.p.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>";
    }).join("");
    modal.querySelector(".gw-card").scrollTop = 0;
  }

  function open(roleId) {
    if (!modal) {
      modal = document.createElement("div");
      modal.className = "gw-modal";
      modal.innerHTML = "<div class='gw-card'><button class='gw-x' aria-label='Fermer'>✕</button><h3>" + esc(CONFIG.title) + "</h3><div class='gw-tabs'></div><div class='gw-body'></div></div>";
      tabsEl = modal.querySelector(".gw-tabs");
      bodyEl = modal.querySelector(".gw-body");
      modal.addEventListener("click", function (e) {
        var t = e.target;
        if (t === modal || t.className === "gw-x") close();
        else if (t.getAttribute && t.getAttribute("data-r")) render(t.getAttribute("data-r"));
      });
      document.body.appendChild(modal);
    }
    render(roleId || CONFIG.defaultRoleFor(path));
    modal.classList.add("on");
  }

  function close() {
    if (modal) modal.classList.remove("on");
  }

  function addMenu() {
    var cfg = CONFIG.menuAnchor;
    if (!cfg || document.getElementById("gwMenuItem")) return;
    var links = [].slice.call(document.querySelectorAll("a"));
    var ref = links.filter(function (a) {
      var href = a.getAttribute("href") || "";
      return cfg.textRegex.test(a.textContent) && (!cfg.hrefContains || href.indexOf(cfg.hrefContains) > -1);
    })[0];
    if (!ref) return;
    var a = ref.cloneNode(false);
    a.removeAttribute("onclick");
    a.id = "gwMenuItem";
    a.setAttribute("href", "#");
    a.textContent = CONFIG.menuLabel;
    a.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      document.body.classList.remove("ouvert"); // referme le menu latéral de RHConnect
      open();
    });
    ref.parentNode.insertBefore(a, ref.nextSibling);
  }

  function showToast() {
    var T = CONFIG.toast;
    if (!T.enabled) return;
    if (T.oncePerSession) {
      try {
        if (sessionStorage.getItem("gwSeen")) return;
        sessionStorage.setItem("gwSeen", "1");
      } catch (e) {}
    }
    var t = document.createElement("div");
    t.className = "gw-toast";
    t.innerHTML = "<span>❓</span><b>" + esc(T.text) + "</b><button aria-label='Fermer'>✕</button>";
    function hide() {
      t.classList.add("off");
      setTimeout(function () { t.remove(); }, 500);
    }
    t.addEventListener("click", function (e) {
      if (e.target.tagName === "BUTTON") hide();
      else { hide(); open(); }
    });
    document.body.appendChild(t);
    setTimeout(hide, T.durationMs);
  }

  function addFab() {
    if (!CONFIG.fab.enabled) return;
    var b = document.createElement("button");
    b.className = "gw-fab";
    b.textContent = CONFIG.fab.text;
    b.addEventListener("click", function () { open(); });
    document.body.appendChild(b);
  }

  function init() {
    var st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);
    addMenu();
    var timer;
    new MutationObserver(function () {
      clearTimeout(timer);
      timer = setTimeout(addMenu, 300);
    }).observe(document.body, { childList: true, subtree: true });
    if (showFab) addFab();
    if (isHome) setTimeout(showToast, CONFIG.toast.delayMs);
  }

  window.GuideWidget = { open: open, close: close, config: CONFIG };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
