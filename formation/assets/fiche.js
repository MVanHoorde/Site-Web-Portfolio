/* ============================================================
 *  fiche.js — une réalisation : fiche.html?f=NN
 *
 *  De haut en bas : la barre de retour (toujours visible), le titre et
 *  une phrase, LES LIENS EN GROS, comment c'est construit, les étapes ou
 *  les images, la démo, les cartes (ce qui marche, à peaufiner, bugs
 *  corrigés, on peut imaginer), la chronologie de toutes les
 *  réalisations, la mention, la précédente et la suivante.
 *  Les textes viennent de donnees/textes.json (assemblé dans fiches.js).
 *
 *  UN UNIVERS FERMÉ (Loïc, 17/12) : aucun lien n'ouvre un nouvel onglet.
 *  Une page ou une image s'ouvre dans la visionneuse, par-dessus la
 *  fiche ; « ← Revenir à la fiche », « ✕ Fermer » ou Échap la referment,
 *  et la fiche est restée au même endroit. La visionneuse est une simple
 *  couche, pas un <dialog> : sur iPad, showModal() fait sauter la page.
 *
 *  Plusieurs démos (volets.js) : un onglet chacune ; l'adresse suit.
 *  Les cadres des démos sont de même origine et SANS sandbox : ils
 *  partagent sessionStorage, c'est ce qui relie la vue prof et la vue
 *  élève (assets/demo.js). Messages reçus des cadres :
 *    { type: 'formation-demo-evenement', vue, texte }  → le journal
 *  Message envoyé à chaque cadre pour tout remettre à zéro :
 *    { type: 'formation-demo-reinitialiser' }
 *
 *  Étoile « Coup de cœur » : donnees/coups-de-coeur.js.
 *  Mode audit (?audit=1) : « relue ou pas encore », et la remarque.
 * ============================================================ */
(function () {
  'use strict';
  var F = window.Formation, V = window.FormationVolets;
  var main = document.getElementById('fiche');
  if (!F || !V || !main) return;
  var D = F.donnees, esc = F.esc, typo = F.typo, A = F.audit, NB = ' ';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function txt(s) { return typo(esc(s)); }
  function nomVue(v) { return F.NOMS_VUES[v] || v; }

  var q = new URLSearchParams(location.search), brut = q.get('f') || '';
  var f = /^\d{1,2}$/.test(brut) ? F.fiche(brut) : null;
  if (!f) {
    main.innerHTML = '<h1 class="f-titre">' + (window.FORMATION_RELECTURE ? 'Cette fiche est en travaux' : 'Cette fiche n’existe pas') + '</h1>' +
      '<p><a class="bouton primaire" href="decouvrir.html">← Tous les outils</a></p>';
    return;
  }
  document.title = f.titre + ' — IA & pédagogie';

  var volets = V.liste(f), v, d, vues;
  function choisir(i) {
    v = volets[i]; d = v.demo || {};
    vues = (d.vues || []).filter(function (x) { return /^[a-z]+$/.test(x); });
  }
  choisir(V.trouver(f, q));
  var aDemo = f.demo.type !== 'aucune';
  var p0 = F.porte((f.portes || [])[0]);
  var cdc = (window.FORMATION_COUPS_DE_COEUR || []).reduce(function (o, x) { o[x.id] = true; return o; }, {});
  var ETOILE = '<span aria-hidden="true">⭐</span>';

  /* ---------- le haut : retour, titre, phrase ---------- */
  /* la page d'où l'on vient : l'accueil propose lui aussi des fiches */
  var DE = (document.referrer || '').split(/[?#]/)[0];
  var ACCUEIL = DE === new URL('index.html', location.href).href || DE === new URL('./', location.href).href;
  function retour() {
    var de = /^\d{2}$/.test(q.get('de') || '') && q.get('de') !== f.id ? F.fiche(q.get('de')) : null;
    return '<div class="fi-barre"><a class="fi-barre-retour" href="' + (ACCUEIL ? 'index.html' : 'decouvrir.html') + '"><span aria-hidden="true">←</span> ' + (ACCUEIL ? 'Retour à l’accueil' : 'Tous les outils') + '</a>' +
      (de ? '<a class="fi-barre-de" href="' + esc(F.urlFiche(de.id)) + '"><span aria-hidden="true">↩</span> ' + txt(de.court) + '</a>' : '') +
      window.FormationAvis.html(f.id, f.titre) + '</div>';
  }
  function tete() {
    return '<header class="fi-tete">' +
      '<p class="fi-surtitre">' +
        (p0 ? '<a class="f-pastille fi-porte" data-porte="' + esc(p0.id) + '" href="decouvrir.html#porte=' + encodeURIComponent(p0.id) + '"><span aria-hidden="true">' + esc(p0.icone) + '</span> ' + txt(p0.nom) + '</a>' : '') +
        (cdc[f.id] ? '<span class="fi-cdc">' + ETOILE + ' Coup de cœur</span>' : '') +
        (A ? '<span class="f-pastille">n°' + NB + esc(f.id) + '</span>' : '') + '</p>' +
      '<h1 class="f-titre">' + txt(f.titre) + '</h1>' +
      '<p class="fi-exemple"><b>Mon exemple</b> ' + txt(f.exemple) + '</p>' +
      '<p class="fi-phrase">' + txt(f.accroche) + '</p></header>';
  }

  /* ---------- les liens : ouverts dans la visionneuse ---------- */
  var ouvrables = [];
  function versVisionneuse(o) { ouvrables.push(o); return ' data-ouvrir="' + (ouvrables.length - 1) + '"'; }
  function lien(l, cls, signe) {
    var url = l.url || '../' + l.chemin;
    return '<div class="' + cls + '"><a href="' + esc(url) + '"' + versVisionneuse({ url: url, titre: l.texte, geste: l.geste }) + '>' +
      (signe ? '<span aria-hidden="true">▶</span> ' : '') + txt(l.texte) + '</a>' +
      (l.geste ? '<small>' + txt(l.geste) + '</small>' : '') + '</div>';
  }
  function liens() {
    if (!(f.liens || []).length) return '';
    return '<section class="fi-liens" aria-label="À ouvrir">' +
      f.liens.map(function (l, i) { return lien(l, 'fi-lien' + (i ? '' : ' fi-lien-1'), true); }).join('') + '</section>';
  }
  function ailleurs() {
    var a = f.ailleurs;
    return a ? '<section class="fi-ailleurs"><h2>' + txt(a.titre) + '</h2><div class="fi-liens">' +
      a.liens.map(function (l) { return lien(l, 'fi-lien'); }).join('') + '</div></section>' : '';
  }

  /* ---------- construit, étapes, images ---------- */
  function construit() {
    var c = f.construit;
    return c ? '<section class="fi-construit"><h2>' + txt(c.titre) + '</h2><ol>' +
      c.puces.map(function (p) { return '<li>' + txt(p) + '</li>'; }).join('') + '</ol></section>' : '';
  }
  var images = [];
  function image(im) {
    images.push(im);
    var haute = im.h > im.l * 1.1;
    return '<figure class="fi-image' + (haute ? ' fi-haute' : '') + '"><button type="button" data-image="' + (images.length - 1) + '" aria-label="' + esc('Agrandir : ' + (im.legende || im.alt)) + '">' +
      '<img src="../' + esc(im.chemin) + '" alt="' + esc(im.alt) + '" width="' + im.l + '" height="' + im.h + '" loading="lazy">' +
      '<span class="fi-loupe" aria-hidden="true">⤢</span></button>' +
      (im.legende ? '<figcaption>' + txt(im.legende) + '</figcaption>' : '') + '</figure>';
  }
  function etapes() {
    if (!(f.etapes || []).length) return '';
    var seules = f.etapes.every(function (e) { return e.images.length === 1 && !e.texte; });
    return '<section class="fi-etapes' + (seules ? ' fi-cote' : '') + '"><h2>' + txt(f.etapesTitre || 'Étape par étape') + '</h2><ol>' +
      f.etapes.map(function (e, i) {
        return '<li><h3><span class="fi-num" aria-hidden="true">' + (i + 1) + '</span> ' + txt(e.titre) + (e.duree ? ' <small>' + txt(e.duree) + '</small>' : '') + '</h3>' +
          (e.texte ? '<p>' + txt(e.texte) + '</p>' : '') +
          (e.images.length ? '<div class="fi-images" data-n="' + e.images.length + '">' + e.images.map(image).join('') + '</div>' : '') + '</li>';
      }).join('') + '</ol>' + (f.conclusion ? '<p class="fi-conclusion">' + txt(f.conclusion) + '</p>' : '') + '</section>';
  }
  function galerie() {
    var l = f.images || [];
    return l.length ? '<section class="fi-galerie" aria-label="En images"><div class="fi-images" data-n="' + l.length + '">' + l.map(image).join('') + '</div></section>' : '';
  }

  /* ---------- la démo ---------- */
  var ICONE_PLEIN = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  function demo() {
    if (!aDemo) return '';
    var onglets = f.volets ? '<div class="fi-onglets" role="tablist" aria-label="Les démos de cette fiche">' + volets.map(function (x, i) {
      return '<button type="button" role="tab" class="fi-onglet" id="fi-onglet-' + i + '" aria-controls="fi-panneau">' + txt(x.onglet) + '</button>';
    }).join('') + '</div>' : '';
    return '<section class="fi-demo" aria-labelledby="fi-demo-titre"><h2 id="fi-demo-titre">Essayez</h2>' + onglets +
      '<div id="fi-panneau"' + (f.volets ? ' role="tabpanel"' : '') + '></div>' +
      '<p class="f-tresmuet">Une démo, avec des données fictives : rien n’est enregistré.</p></section>';
  }
  function panneauDemo() {
    var boutons = vues.length > 1
      ? (d.type === 'scinde' ? '<button type="button" class="fi-vue" data-mode="cote" aria-pressed="false"><span aria-hidden="true">◧</span> Côte à côte</button>' : '') +
        vues.map(function (x) { return '<button type="button" class="fi-vue" data-mode="' + esc(x) + '" aria-pressed="false">' + esc(nomVue(x)) + '</button>'; }).join('')
      : '';
    return '<p class="fi-consigne">' + txt(d.consigne) + '</p>' +
      '<div class="fi-zone" id="fi-zone"><div class="fi-barre-demo">' +
        '<div class="fi-vues" role="group" aria-label="Vue affichée">' + boutons + '</div>' +
        '<div class="fi-actions">' +
          '<button type="button" id="fi-recommencer"><span aria-hidden="true">↺</span> Recommencer</button>' +
          '<button type="button" id="fi-plein">' + ICONE_PLEIN + ' <span id="fi-plein-texte">Plein écran</span></button></div></div>' +
        '<div class="fi-cadres" id="fi-cadres"></div>' +
        '<div class="fi-journal" hidden><h3 id="fi-journal-titre">Ce qui vient de se passer</h3><ol id="fi-journal" aria-live="polite" aria-labelledby="fi-journal-titre"></ol></div>' +
      '</div>';
  }

  /* ---------- les cartes ---------- */
  var CARTES = [['marche', '✅', 'Ce qui marche'], ['peaufiner', '🔧', 'Encore à peaufiner'], ['corrige', '🐞', 'Un bug corrigé'], ['noms', '🔒', 'Et les noms des élèves ?'], ['imaginer', '💡', 'On peut imaginer']];
  function cartes() {
    var h = CARTES.map(function (c) {
      var l = f[c[0]];
      return l ? '<section class="fi-carte fi-carte-' + c[0] + '"><h2><span aria-hidden="true">' + c[1] + '</span> ' + c[2] + '</h2><ul>' +
        l.map(function (p) { return '<li>' + txt(p) + '</li>'; }).join('') + '</ul></section>' : '';
    }).join('');
    return h ? '<div class="fi-cartes">' + h + '</div>' : '';
  }

  /* ---------- les fiches voisines : ?de= garde le chemin du retour ---------- */
  function voir() {
    var l = (f.voir || []).map(function (x) { return { g: F.fiche(x.fiche), raison: x.raison }; }).filter(function (x) { return x.g; });
    return l.length ? '<section class="fi-voir" aria-labelledby="fi-voir-titre"><h2 id="fi-voir-titre">Sur le même fil</h2><ul>' +
      l.map(function (x) {
        return '<li><a href="' + esc(F.urlFiche(x.g.id) + '&de=' + f.id) + '"><b>' + txt(x.g.court) + '</b><span>' + txt(x.raison) + '</span></a></li>';
      }).join('') + '</ul></section>' : '';
  }

  /* ---------- toutes les réalisations, mois par mois ---------- */
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  function chronologie() {
    var c = D.chronologie || {}, par = {};
    D.fiches.forEach(function (x) { if (x.quand) (par[x.quand] = par[x.quand] || []).push(x); });
    return '<section class="fi-chrono" aria-labelledby="fi-chrono-titre"><h2 id="fi-chrono-titre">' + txt(c.titre) + '</h2><p>' + txt(c.phrase) + '</p><ol>' +
      Object.keys(par).sort().map(function (m) {
        return '<li><h3>' + MOIS[+m.slice(5) - 1] + '</h3><ul>' + par[m].map(function (x) {
          var ici = x === f, dedans = (cdc[x.id] ? ETOILE + ' ' : '') + txt(x.court);
          return '<li>' + (ici ? '<span class="fi-puce" aria-current="page">' + dedans + '</span>'
            : '<a class="fi-puce" href="' + esc(F.urlFiche(x.id)) + '">' + dedans + '</a>') + '</li>';
        }).join('') + '</ul></li>';
      }).join('') + '</ol><p class="fi-mention">' + txt(D.mention) + '</p></section>';
  }
  function navigation() {
    var l = p0 ? F.fichesDe(p0.id) : [f], i = l.indexOf(f);
    function vers(g, cls, sens) {
      return g ? '<a class="fi-nav-lien ' + cls + '" href="' + esc(F.urlFiche(g.id)) + '"><small>' + sens + '</small>' + txt(g.titre) + '</a>' : '';
    }
    return '<nav class="fi-nav" aria-label="' + esc(p0 ? 'Dans « ' + p0.nom + ' »' : 'Navigation') + '">' +
      vers(l[i - 1], 'fi-prec', '← Précédente') +
      '<a class="fi-nav-hub" href="decouvrir.html">Tous les outils</a>' +
      vers(l[i + 1], 'fi-suiv', 'Suivante →') + '</nav>';
  }

  /* ---------- mode audit (Loïc) ---------- */
  function barreRelue() {
    return A ? '<section class="f-audit-encart fi-relue" aria-label="Ma relecture">' +
      '<button type="button" id="fi-relue" aria-pressed="false"></button>' +
      '<p class="fi-relue-n"><b id="fi-relue-n"></b><progress id="fi-relue-barre" max="' + D.fiches.length + '" value="0" aria-labelledby="fi-relue-n"></progress></p>' +
      '<a id="fi-relue-suite" href="decouvrir.html"></a></section>' : '';
  }
  function remarque() {
    if (!A) return '';
    var rem = F.remarques.lire(f.id);
    return '<section class="f-audit-encart fi-audit" aria-labelledby="fi-audit-titre"><h2 id="fi-audit-titre">Ma remarque</h2>' +
      '<fieldset class="fi-verdicts"><legend>Verdict sur la fiche</legend>' +
        [['', 'Pas encore'], ['Fiche validée', 'Fiche validée'], ['À reprendre', 'À reprendre'], ['À retirer du hub', 'À retirer du hub']].map(function (x) {
          return '<label class="fi-radio"><input type="radio" name="fi-verdict" value="' + esc(x[0]) + '"' + ((rem.verdict || '') === x[0] ? ' checked' : '') + '> ' + esc(x[1]) + '</label>';
        }).join('') + '</fieldset>' +
      '<label for="fi-rem-texte">Remarque, gardée sur cet appareil et exportable depuis le hub</label>' +
      '<textarea id="fi-rem-texte" rows="5">' + esc(rem.texte) + '</textarea>' +
      '<p class="tresmuet" id="fi-rem-etat" role="status"></p></section>';
  }

  /* ---------- assemblage ---------- */
  if (p0) main.style.setProperty('--c', 'var(--p-' + p0.id + ')');
  main.innerHTML = retour() + barreRelue() + tete() + liens() + construit() + etapes() + galerie() + demo() + cartes() + ailleurs() + voir() +
    chronologie() + remarque() + navigation();

  /* la barre de retour se range sous l'en-tête, quelle que soit sa hauteur */
  (function caler() {
    var tete = document.getElementById('f-entete');
    function poser() { if (tete) document.documentElement.style.setProperty('--fi-haut', tete.offsetHeight + 'px'); }
    poser();
    if (window.ResizeObserver && tete) new ResizeObserver(poser).observe(tete); else window.addEventListener('resize', poser);
  })();
  /* venu du hub : on y revient à l'endroit quitté, filtres compris */
  $$('.fi-barre-retour, .fi-nav-hub').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || history.length < 2) return;
      if (ACCUEIL || DE === new URL('decouvrir.html', location.href).href) { e.preventDefault(); history.back(); }
    });
  });

  /* ---------- la visionneuse ---------- */
  var Visio = (function () {
    var couche = null, corps, titre, geste, avant, apres, rang = -1, rendre = null, hauteur = 0, dessous = [];
    function creer() {
      couche = document.createElement('div');
      couche.className = 'fi-visio'; couche.hidden = true;
      couche.setAttribute('role', 'dialog'); couche.setAttribute('aria-modal', 'true'); couche.setAttribute('aria-labelledby', 'fi-visio-titre');
      couche.innerHTML = '<div class="fi-visio-barre">' +
          '<button type="button" class="fi-visio-retour" data-fermer><span aria-hidden="true">←</span> Revenir à la fiche</button>' +
          '<p class="fi-visio-quoi"><b id="fi-visio-titre"></b><span class="fi-visio-geste"></span></p>' +
          (window.FormationEnvoi && document.querySelector('.f-coin') ? '<button type="button" class="fi-visio-fermer" data-coin aria-label="Une remarque\u00a0? Un bug, une idée"><span aria-hidden="true">💬</span></button>' : '') +
          '<button type="button" class="fi-visio-fermer" data-fermer><span aria-hidden="true">✕</span> Fermer</button></div>' +
        '<div class="fi-visio-corps"></div>' +
        '<button type="button" class="fi-visio-pas fi-visio-avant" aria-label="Image précédente">‹</button>' +
        '<button type="button" class="fi-visio-pas fi-visio-apres" aria-label="Image suivante">›</button>';
      document.body.appendChild(couche);
      corps = $('.fi-visio-corps', couche); titre = $('#fi-visio-titre'); geste = $('.fi-visio-geste', couche);
      avant = $('.fi-visio-avant', couche); apres = $('.fi-visio-apres', couche);
      $$('[data-fermer]', couche).forEach(function (b) { b.addEventListener('click', fermer); });
      avant.addEventListener('click', function () { montrer(rang - 1); });
      apres.addEventListener('click', function () { montrer(rang + 1); });
    }
    function clavier(e) {
      if (e.key === 'Escape') { e.preventDefault(); fermer(); }
      else if (rang >= 0 && e.key === 'ArrowLeft' && rang > 0) montrer(rang - 1);
      else if (rang >= 0 && e.key === 'ArrowRight' && rang < images.length - 1) montrer(rang + 1);
    }
    function ouvrir(quoi, aide) {
      if (!couche) creer();
      if (couche.hidden) {
        rendre = document.activeElement; hauteur = window.scrollY;
        dessous = $$('body > *').filter(function (x) { return x !== couche && !x.inert && x.tagName !== 'SCRIPT'; });
        dessous.forEach(function (x) { x.inert = true; });
        document.documentElement.classList.add('fi-visio-ouverte');
        couche.hidden = false;
        document.addEventListener('keydown', clavier);
      }
      titre.innerHTML = txt(quoi); geste.innerHTML = txt(aide || '');
      corps.textContent = ''; corps.scrollTop = 0;
      $('.fi-visio-retour', couche).focus({ preventScroll: true });
    }
    function fermer() {
      if (!couche || couche.hidden) return;
      couche.hidden = true; corps.textContent = ''; rang = -1;       /* le cadre retiré : son et vidéo s'arrêtent */
      document.documentElement.classList.remove('fi-visio-ouverte');
      dessous.forEach(function (x) { x.inert = false; });
      document.removeEventListener('keydown', clavier);
      window.scrollTo(0, hauteur);
      if (rendre && rendre.focus) rendre.focus({ preventScroll: true });
    }
    /* une page : mes sites seulement (l'assembleur le vérifie) */
    function page(o) {
      ouvrir(o.titre, o.geste);
      rang = -1; avant.hidden = apres.hidden = true;
      couche.classList.remove('fi-visio-image');
      var c = document.createElement('iframe');
      c.title = o.titre; c.allow = 'camera; microphone; fullscreen; clipboard-write'; c.src = o.url;
      c.addEventListener('load', function () {
        try {                                                        /* même origine, en ligne comme en local pour le dépôt */
          c.contentWindow.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !e.defaultPrevented) fermer(); });
          /* dans cette page, un lien vers le même site reste dans le cadre */
          c.contentDocument.addEventListener('click', function (e) {
            var a = e.target.closest && e.target.closest('a[target="_blank"]');
            if (a && a.origin === location.origin && !/\.(pdf|pptx|docx|xlsx)$/i.test(a.pathname)) a.removeAttribute('target');
          }, true);
        } catch (err) { /* autre origine : rien à ajuster */ }
      });
      corps.appendChild(c);
    }
    function montrer(i) {
      var im = images[i]; if (!im) return;
      ouvrir(im.legende || '', images.length > 1 ? (i + 1) + ' sur ' + images.length : '');
      rang = i; avant.hidden = i === 0; apres.hidden = i === images.length - 1;
      couche.classList.add('fi-visio-image');
      var e = document.createElement('img');
      e.src = '../' + im.chemin; e.alt = im.alt; e.width = im.l; e.height = im.h;
      corps.appendChild(e);
    }
    return { page: page, image: montrer, fermer: fermer };
  })();
  main.addEventListener('click', function (e) {
    var a = e.target.closest('[data-ouvrir]'), b = e.target.closest('[data-image]');
    if (a && !(e.metaKey || e.ctrlKey || e.shiftKey)) { e.preventDefault(); Visio.page(ouvrables[+a.getAttribute('data-ouvrir')]); }
    else if (b) Visio.image(+b.getAttribute('data-image'));
  });

  /* ---------- ♥, 👎, un mot (avis-fiche.js) ---------- */
  window.FormationAvis.brancher($('.fi-barre'));

  /* ---------- la démo à l'écran ---------- */
  var surMessage = null, surPlein = null;
  window.addEventListener('message', function (e) { if (surMessage) surMessage(e); });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) {
    document.addEventListener(n, function () { if (surPlein) surPlein(); });
  });
  function brancherDemo() {
    var zone = $('#fi-zone'), laDemo = v, nomDemo = v.onglet || f.titre;
    var conteneur = $('#fi-cadres'), journal = $('#fi-journal'), boiteJournal = $('.fi-journal', zone);
    var boutonsVue = $$('.fi-vue', zone), cadres = {}, mode = vues[0],
      debut = vues.indexOf(d.debut) >= 0 ? d.debut : vues[0];     /* la vue par laquelle la consigne commence */

    function cadre(vue) {
      if (cadres[vue]) return;
      var fig = document.createElement('figure');
      fig.className = 'fi-cadre'; fig.style.order = String(vues.indexOf(vue));     /* jamais déplacer un iframe : il se rechargerait */
      var cap = document.createElement('figcaption'); cap.textContent = nomVue(vue);
      var ifr = document.createElement('iframe');
      ifr.src = F.urlDemo(laDemo, vue); ifr.title = 'Démo « ' + nomDemo + ' », ' + nomVue(vue);
      fig.appendChild(cap); fig.appendChild(ifr); conteneur.appendChild(fig);
      cadres[vue] = { fig: fig, ifr: ifr };
    }
    function afficher(m) {
      mode = m;
      var visibles = m === 'cote' ? vues.slice(0, 2) : [m];
      visibles.forEach(cadre);
      Object.keys(cadres).forEach(function (x) { cadres[x].fig.hidden = visibles.indexOf(x) < 0; });
      conteneur.classList.toggle('cote', m === 'cote');
      boutonsVue.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === m)); });
    }
    boutonsVue.forEach(function (b) { b.addEventListener('click', function () { afficher(b.getAttribute('data-mode')); }); });
    afficher(d.type === 'scinde' && vues.length > 1 && window.innerWidth > 1000 ? 'cote' : debut);

    /* le journal : ce que les cadres racontent, quand une vue parle à l'autre */
    function noter(vue, texte, systeme) {
      var li = document.createElement('li');
      if (systeme) li.className = 'fi-journal-sys';
      li.innerHTML = (vue ? '<b>' + esc(nomVue(vue)) + '</b> ' : '') + '<span>' + txt(texte) + '</span>';
      journal.insertBefore(li, journal.firstChild);
      while (journal.children.length > 30) journal.removeChild(journal.lastChild);
      boiteJournal.hidden = vues.length < 2;
    }
    surMessage = function (e) {
      var m = e.data;
      if (e.origin !== location.origin || !m || m.type !== 'formation-demo-evenement') return;
      if (!Object.keys(cadres).some(function (x) { return cadres[x].ifr.contentWindow === e.source; })) return;
      noter(typeof m.vue === 'string' ? m.vue : '', String(m.texte || '').slice(0, 400));
    };

    /* ↺ Recommencer : la mémoire de la démo, puis chaque cadre */
    $('#fi-recommencer').addEventListener('click', function () {
      var pre = 'formation.demo.' + laDemo.dossier + '.';
      try {
        var s = window.sessionStorage, a = [];
        for (var i = 0; i < s.length; i++) { var k = s.key(i); if (k && k.indexOf(pre) === 0) a.push(k); }
        a.forEach(function (k) { s.removeItem(k); });
      } catch (err) { /* stockage refusé : les cadres videront le leur */ }
      Object.keys(cadres).forEach(function (x) {
        try { cadres[x].ifr.contentWindow.postMessage({ type: 'formation-demo-reinitialiser' }, location.origin); } catch (err) { /* cadre pas prêt */ }
      });
      journal.textContent = '';
      noter('', 'Démo remise à zéro.', true);
    });

    /* plein écran ; refusé (téléphone) : la démo s'ouvre dans la visionneuse */
    var tPlein = $('#fi-plein-texte');
    function enPlein() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
    function repli() {
      Visio.page({ titre: nomDemo, url: mode === 'cote' ? 'assets/banc-demo.html?d=' + encodeURIComponent(laDemo.dossier) + '&vues=' + vues.slice(0, 2).join(',') : F.urlDemo(laDemo, mode) });
    }
    $('#fi-plein').addEventListener('click', function () {
      if (enPlein()) { var sortir = document.exitFullscreen || document.webkitExitFullscreen; if (sortir) sortir.call(document); return; }
      var demander = zone.requestFullscreen || zone.webkitRequestFullscreen;
      if (!demander) { repli(); return; }
      try { var p = demander.call(zone); if (p && typeof p.catch === 'function') p.catch(repli); } catch (err) { repli(); }
    });
    surPlein = function () {
      var on = enPlein() === zone;
      zone.classList.toggle('plein', on);
      tPlein.textContent = on ? 'Quitter le plein écran' : 'Plein écran';
    };
  }
  (function ongletsDemo() {
    var panneau = $('#fi-panneau'); if (!panneau) return;
    var tabs = $$('.fi-onglet');
    function ouvrir(i, adresse) {
      choisir(i);
      panneau.innerHTML = panneauDemo();
      tabs.forEach(function (b, k) { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
      if (tabs.length) panneau.setAttribute('aria-labelledby', 'fi-onglet-' + i);
      if (adresse) {
        var p = new URLSearchParams(V.adresse(f, v).split('?')[1]);
        new URLSearchParams(location.search).forEach(function (val, cle) { if (cle !== 'f' && cle !== 'volet') p.set(cle, val); });
        history.replaceState(null, '', location.pathname + '?' + p);
      }
      brancherDemo();
    }
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { if (volets[i] !== v) ouvrir(i, true); });
      b.addEventListener('keydown', function (e) {
        var n = tabs.length, k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
        if (k == null) return;
        e.preventDefault(); k = (k + n) % n; ouvrir(k, true); tabs[k].focus({ preventScroll: true });
      });
    });
    ouvrir(volets.indexOf(v), false);
  })();

  /* ---------- mode audit : relue ou pas encore, et la remarque ---------- */
  if (A) (function () {
    function majRelue() {
      var b = $('#fi-relue'), on = V.relues.a(f.id), n = V.relues.nombre(), s = V.relues.suivante(f.id), a = $('#fi-relue-suite');
      b.setAttribute('aria-pressed', String(on));
      b.innerHTML = on ? '<span aria-hidden="true">✔</span> Relue par Loïc' : '<span aria-hidden="true">○</span> Pas encore relue par Loïc';
      $('#fi-relue-n').textContent = n + ' sur ' + D.fiches.length + (n > 1 ? ' relues' : ' relue');
      $('#fi-relue-barre').value = n;
      a.href = s ? F.urlFiche(s.id) : 'decouvrir.html';
      a.textContent = s ? 'À relire ensuite : n° ' + s.id + ' →' : 'Tout est relu : retour au hub →';
    }
    $('#fi-relue').addEventListener('click', function () { V.relues.poser(f.id, !V.relues.a(f.id)); majRelue(); });
    majRelue();

    var ta = $('#fi-rem-texte'), etat = $('#fi-rem-etat'), minuterie = null;
    function sauver() {
      var coche = $('input[name="fi-verdict"]:checked');
      F.remarques.ecrire(f.id, { verdict: coche ? coche.value : '', texte: ta.value });
      etat.textContent = 'Gardé sur cet appareil à ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + '.';
    }
    ta.addEventListener('input', function () { clearTimeout(minuterie); minuterie = setTimeout(sauver, 400); });
    ta.addEventListener('blur', function () { clearTimeout(minuterie); sauver(); });
    $$('input[name="fi-verdict"]').forEach(function (i) {
      i.addEventListener('change', function () { sauver(); if (i.value) { V.relues.poser(f.id, true); majRelue(); } });
    });
  })();
})();
