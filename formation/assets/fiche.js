/* ============================================================
 *  fiche.js — une réalisation : fiche.html?f=NN
 *
 *  De haut en bas : en-tête, carte d'identité, la démo ou les images,
 *  son retour en cartes à puces (dont ce que ça a coûté : du temps, de
 *  l'argent, et ce qui continue de coûter), puis, repliés, le
 *  retour en entier, le temps, les chiffres, les étapes et le code ;
 *  les liens, la navigation dans la porte. En mode audit : « relue ou
 *  pas encore », l'avancement, la remarque, les doutes et les sources.
 *
 *  Fiche à onglets (volets.js) : l'en-tête, l'identité et le
 *  retour sont communs ; la démo, les volets repliés et les liens sont
 *  ceux de l'onglet ouvert. La page garde la longueur d'une fiche seule,
 *  et l'adresse suit l'onglet.
 *
 *  Les cadres sont de même origine et SANS sandbox : ils partagent
 *  sessionStorage, c'est ce qui relie la vue prof et la vue élève
 *  (assets/demo.js). Messages reçus des cadres :
 *    { type: 'formation-demo-evenement', vue, texte }  → le journal
 *  Message envoyé à chaque cadre pour tout remettre à zéro :
 *    { type: 'formation-demo-reinitialiser' }
 *
 *  Badge doré « Coup de cœur » si l'id figure dans
 *  window.FORMATION_COUPS_DE_COEUR (donnees/coups-de-coeur.js ; absent :
 *  pas de badge).
 * ============================================================ */
(function () {
  'use strict';
  var F = window.Formation, V = window.FormationVolets;
  var main = document.getElementById('fiche');
  if (!F || !V || !main) return;
  var esc = F.esc, typo = F.typo, A = F.audit, NB = ' ';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function txt(s) { return typo(esc(s)); }
  function vide(s) { return s == null || String(s).trim() === ''; }
  /* « fiche 35 », dans un texte, mène à la fiche et à l'onglet qui la portent
     aujourd'hui */
  function renvois(h) {
    return h.replace(/\bfiche[ \u00a0](?:n°[ \u00a0])?(\d\d)(?!\d)/g, function (tout, id) {
      var n = V.nomDe(id);
      return n ? '<a href="fiche.html?f=' + id + '">' + typo(esc(n)) + '</a>' : tout;
    });
  }
  function riche(s) { return renvois(txt(s)); }
  function paras(s) { return String(s).split(/\n{2,}/).map(function (p) { return '<p>' + riche(p) + '</p>'; }).join(''); }
  function aRediger(nom) { return A ? '<p><span class="f-a-rediger">' + esc(nom) + NB + ': à rédiger</span></p>' : ''; }
  function nomVue(v) { return F.NOMS_VUES[v] || v; }
  function iso(date) { var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(date || ''); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; }

  var q = new URLSearchParams(location.search), brut = q.get('f') || '';
  var f = /^\d{1,2}$/.test(brut) ? F.fiche(brut) : null;
  if (!f && window.FORMATION_RELECTURE) {
    main.innerHTML = '<h1 class="f-titre">Cette fiche est en travaux</h1>' +
      '<p><a class="bouton primaire" href="decouvrir.html">Voir les exemples déjà prêts</a></p>';
    return;
  }
  if (!f) {
    main.innerHTML = '<p class="f-surtitre">Fiche introuvable</p>' +
      '<h1 class="f-titre">Cette réalisation n’existe pas</h1>' +
      '<p class="f-chapo">Le numéro demandé ne correspond à aucune fiche.</p>' +
      '<p><a class="bouton primaire" href="decouvrir.html">Retour aux dix thèmes</a></p>';
    return;
  }
  document.title = 'n° ' + f.id + ' · ' + f.titre + ' — IA & pédagogie';

  /* ce que l'onglet ouvert apporte : démo, récit, temps (posés par ouvrir) */
  var volets = V.liste(f), v, d, r, t, vues, aDemo;
  function choisir(i) {
    v = volets[i]; d = v.demo || {}; r = v.retour || {}; t = v.temps || {};
    vues = (d.vues || []).filter(function (x) { return /^[a-z]+$/.test(x); });
    aDemo = d.type !== 'aucune' && !d.absente && vues.length > 0;
  }
  choisir(V.trouver(f, q));
  var p0 = F.porte((f.portes || [])[0]);
  var ICONE_PLEIN = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';

  /* ---------- les morceaux de la page ---------- */
  function coeur(cls) {
    return '<button type="button" class="f-coeur fi-coeur ' + cls + '" data-coeur aria-pressed="' + F.favoris.a(f.id) + '">' +
      '<span aria-hidden="true">♥</span> Ça me parle</button>';
  }

  /* Coup de cœur : liste d'ids (« 21 » ou 21), d'objets { id }, ou
     dictionnaire { "21": true }. Fichier absent : pas de badge. */
  function coupDeCoeur() {
    var l = window.FORMATION_COUPS_DE_COEUR;
    if (!l || typeof l !== 'object') return false;
    function meme(x) {
      if (x && typeof x === 'object') x = x.id;
      return x != null && /^\d{1,2}$/.test(String(x)) && String(x).padStart(2, '0') === f.id;
    }
    if (!Array.isArray(l)) l = Array.isArray(l.ids) ? l.ids : Object.keys(l).filter(function (k) { return !!l[k]; });
    return l.some(meme);
  }

  function tete() {
    var ok = (f.audit || {}).statut === 'valide';
    var nd = volets.reduce(function (n, x) { return n + (((x.audit || {}).doutes) || []).length; }, 0);
    var portes = (f.portes || []).slice(0, 1).map(function (id) {   // une seule porte par réalisation
      var p = F.porte(id); if (!p) return '';
      return '<a class="f-pastille fi-porte" data-porte="' + esc(id) + '" href="decouvrir.html#porte=' + encodeURIComponent(id) + '">' +
        '<span aria-hidden="true">' + esc(p.icone) + '</span> ' + esc(p.nom) + '</a>';
    }).join(' ');
    var poles = (f.poles || []).map(function (id) {
      var p = F.pole(id); return '<span class="f-pastille">' + esc(p ? p.nom : id) + '</span>';
    }).join(' ');
    return '<nav class="fi-ariane" aria-label="Fil d’Ariane"><a href="decouvrir.html">Les dix thèmes</a>' +
        (p0 ? ' <span aria-hidden="true">›</span> <a href="decouvrir.html#porte=' + encodeURIComponent(p0.id) + '">' + esc(p0.nom) + '</a>' : '') + '</nav>' +
      '<div class="fi-tete" style="--c: var(--p-' + esc(p0 ? p0.id : 'enseigner') + ')">' +
        '<div class="fi-tete-texte">' +
          '<p class="f-surtitre">Réalisation n°' + NB + esc(f.id) +
            (coupDeCoeur() ? ' <span class="fi-cdc"><span aria-hidden="true">★</span> Coup de cœur</span>' : '') +
            (A ? ' <a class="f-pastille f-statut fi-audit-lien" data-statut="' + (ok ? 'valide' : 'brouillon') + '" href="#fi-audit">' + (ok ? 'validée' : 'non validée') + (F.notes ? ' · ' + nd + ' doute' + (nd > 1 ? 's' : '') : '') + ' <span aria-hidden="true">↓</span></a>' : '') + '</p>' +
          '<h1 class="f-titre">' + txt(f.titre) + '</h1>' +
          (vide(f.exemple) ? '' : '<p class="fi-exemple"><b>Mon exemple</b> ' + txt(f.exemple) + '</p>') +
          (vide(f.accroche) ? aRediger('Accroche') : '<p class="f-chapo">' + txt(f.accroche) + '</p>') +
          '<div class="fi-meta">' + (portes ? '<span class="fi-meta-groupe">' + portes + '</span>' : '') +
            (poles ? '<span class="fi-meta-groupe">' + poles + '</span>' : '') + '</div>' +
        '</div>' +
        coeur('fi-coeur-haut') +
      '</div>';
  }

  function sectionDemo() {
    if (d.type === 'aucune') {
      /* pas de démo, pas de cadre : des extraits s'il y en a, sinon la phrase seule */
      var im = illustrations(), dit = vide(d.consigne) ? aRediger('Consigne') : '<p>' + riche(d.consigne) + '</p>';
      if (!im) return dit ? '<div class="fi-dit">' + dit + '</div>' : '';
      return '<section class="fi-encart-demo fi-sans-demo" aria-labelledby="fi-sd-titre">' +
        '<h2 id="fi-sd-titre">Extraits</h2>' + dit + im + '</section>';
    }
    if (!aDemo) {
      return '<section class="fi-encart-demo fi-construction" aria-labelledby="fi-co-titre">' +
        '<h2 id="fi-co-titre"><span aria-hidden="true">🚧</span> Démo en construction</h2>' +
        '<p>La démo de cette réalisation n’est pas encore prête. En attendant, voici ce qu’on en sait' +
        ((v.liens || []).length ? ', et le lien vers la version complète en bas de page' : '') + '.</p>' +
        '</section>';
    }
    var boutons;
    if (vues.length > 1) {
      boutons = (d.type === 'scinde' ? '<button type="button" class="fi-vue" data-mode="cote" aria-pressed="false"><span aria-hidden="true">◧</span> Côte à côte</button>' : '') +
        vues.map(function (v) { return '<button type="button" class="fi-vue" data-mode="' + esc(v) + '" aria-pressed="false">' + esc(nomVue(v)) + '</button>'; }).join('');
    } else {
      boutons = '<span class="fi-vue-unique">' + esc(nomVue(vues[0])) + '</span>';
    }
    return '<section class="fi-demo" aria-labelledby="fi-demo-titre">' +
      '<h2 class="f-cache" id="fi-demo-titre">La démo</h2>' +
      (vide(d.consigne) ? aRediger('Consigne « Essayez »') : '<p class="fi-consigne"><b>Essayez' + NB + ':</b> ' + riche(d.consigne) + '</p>') +
      '<div class="fi-zone" id="fi-zone">' +
        '<div class="fi-barre-demo">' +
          '<div class="fi-vues" role="group" aria-label="Vue affichée">' + boutons + '</div>' +
          '<div class="fi-actions">' +
            '<button type="button" id="fi-recommencer" title="Efface tout ce qui a été fait dans la démo"><span aria-hidden="true">↺</span> Recommencer</button>' +
            '<button type="button" id="fi-plein">' + ICONE_PLEIN + ' <span id="fi-plein-texte">Plein écran</span></button>' +
          '</div>' +
        '</div>' +
        '<div class="fi-cadres" id="fi-cadres"></div>' +
        '<div class="fi-journal"' + (vues.length > 1 ? '' : ' hidden') + '>' +
          '<h3 id="fi-journal-titre">Ce qui vient de se passer</h3>' +
          '<ol id="fi-journal" aria-live="polite" aria-labelledby="fi-journal-titre">' +
            '<li class="fi-journal-vide">Rien pour l’instant. Manipulez la démo' + NB + ': ce qui passe d’une vue à l’autre s’affichera ici.</li>' +
          '</ol>' +
        '</div>' +
      '</div>' +
      '<p class="tresmuet fi-fictif">Données fictives. Rien de ce que vous faites dans la démo ne quitte la tablette, et tout s’efface à la fermeture de l’onglet.</p>' +
      '</section>';
  }

  var BLOCS = [
    ['pourquoi', 'Pourquoi'],
    ['marche', 'Ce qui a marché'],
    ['rate', 'Ce qui a raté'],
    ['cout', 'Ce que ça m’a coûté'],
    ['apport', 'Ce que ça m’apporte']
  ];

  /* Sans démo : quelques images du vrai (captures de pages publiques,
     visuels déjà dans le dépôt), chemin depuis la racine du dépôt. Toucher
     une image l'ouvre en grand dans un nouvel onglet. */
  function illustrations() {
    var im = (d.images || []).map(function (x) {
      if (!x) return '';
      var ch = String(x.chemin || '').replace(/^\/+/, '');
      if (!ch || /^[a-z]+:/i.test(ch) || ch.indexOf('..') >= 0) return '';
      return '<figure><a href="../' + esc(ch) + '" target="_blank" rel="noopener">' +
        '<img src="../' + esc(ch) + '" alt="' + esc(x.alt || '') + '" loading="lazy">' +
        '<span class="f-cache"> (ouvrir en grand, nouvel onglet)</span></a>' +
        (vide(x.legende) ? '' : '<figcaption>' + txt(x.legende) + '</figcaption>') + '</figure>';
    }).join('');
    return im ? '<div class="fi-illus">' + im + '</div>' : '';
  }

  function liens() {
    var l = (v.liens || []).map(function (x) {
      if (!x) return '';
      /* un renvoi vers un onglet de cette même fiche ferait doublon */
      var m = /^formation\/fiche\.html\?f=(\d\d)$/.exec(x.chemin || '');
      if (m && volets.some(function (y) { return y.id === m[1]; })) return '';
      if (x.url && /^https?:\/\//i.test(x.url)) {
        return '<li><a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + txt(x.texte || x.url) +
          ' <span aria-hidden="true">↗</span><span class="f-cache"> (nouvel onglet)</span></a></li>';
      }
      var ch = String(x.chemin || '').replace(/^\/+/, '');
      if (!ch || /^[a-z]+:/i.test(ch) || ch.indexOf('..') >= 0) return '';
      var dit = x.texte || ch;
      if (m) dit = dit.replace(/fiche \d\d/, V.nomDe(m[1]));
      return '<li><a href="../' + esc(ch) + '">' + txt(dit) + '</a></li>';
    }).join('');
    if (!l) return (v.liens || []).length ? '' : aRediger('Liens');
    return '<section class="fi-liens" aria-labelledby="fi-li-titre"><h2 id="fi-li-titre">À ouvrir</h2><ul>' + l + '</ul></section>';
  }

  /* ---------- mode audit (Loïc) ---------- */
  function barreRelue() {
    return A ? '<section class="f-audit-encart fi-relue" aria-label="Ma relecture">' +
      '<button type="button" id="fi-relue" aria-pressed="false"></button>' +
      '<p class="fi-relue-n"><b id="fi-relue-n"></b><progress id="fi-relue-barre" max="' + F.donnees.fiches.length + '" value="0" aria-labelledby="fi-relue-n"></progress></p>' +
      '<a id="fi-relue-suite" href="decouvrir.html"></a></section>' : '';
  }
  function auditEncart() {
    if (!A) return '';
    var rem = F.remarques.lire(f.id), m = V.manquants(f);
    var verdicts = [['', 'Pas encore'], ['Fiche validée', 'Fiche validée'], ['À reprendre', 'À reprendre'], ['À retirer du hub', 'À retirer du hub']];
    function liste(titre, l, balise) {
      l = l || [];
      return '<h3>' + esc(titre) + ' (' + l.length + ')</h3>' + (l.length ? '<' + balise + '>' + l.map(function (x) { return '<li>' + txt(x) + '</li>'; }).join('') + '</' + balise + '>' : '<p class="muet">Aucun.</p>');
    }
    return '<section class="f-audit-encart fi-audit" id="fi-audit" aria-labelledby="fi-audit-titre">' +
      '<h2 id="fi-audit-titre">Ma remarque</h2>' +
      '<div class="fi-remarque">' +
        '<fieldset class="fi-verdicts"><legend>Verdict sur la fiche</legend>' +
          verdicts.map(function (x, i) {
            return '<label class="fi-radio"><input type="radio" name="fi-verdict" value="' + esc(x[0]) + '"' + ((rem.verdict || '') === x[0] ? ' checked' : '') + (i === 0 ? ' id="fi-verdict-0"' : '') + '> ' + esc(x[1]) + '</label>';
          }).join('') +
        '</fieldset>' +
        '<label for="fi-rem-texte">Remarque, gardée sur cet appareil et exportable depuis le hub</label>' +
        '<textarea id="fi-rem-texte" rows="5" placeholder="Ce qui est à reformuler, à vérifier, à retirer…">' + esc(rem.texte) + '</textarea>' +
        '<p class="tresmuet" id="fi-rem-etat" role="status"></p>' +
      '</div>' +
      (m.length ? '<p><b>Champs vides' + NB + ':</b> ' + esc(m.join(' · ')) + '</p>' : '') +
      (!F.notes ? '<p class="tresmuet">Les notes de relecture s’ouvrent sur mon ordinateur.</p>' : volets.map(function (x) {
        var au = x.audit || {};
        return '<details class="fi-volet"><summary>Doutes et sources' + (f.volets ? NB + ': ' + txt(x.onglet) : '') + '</summary><div class="fi-volet-corps">' +
          '<p class="tresmuet">formation/demos/' + esc(x.dossier) + '/fiche.json</p>' +
          liste('Doutes', au.doutes, 'ol') + liste('Sources', au.sources, 'ul') + '</div></details>';
      }).join('')) +
      (f.volets ? '<p class="tresmuet">Le titre, l’accroche et le retour commun' + NB + ': formation/donnees/regroupements.json</p>' : '') +
      '</section>';
  }

  function navigation() {
    if (!p0) return '<nav class="fi-nav" aria-label="Navigation"><a class="fi-nav-hub" href="decouvrir.html">Retour aux portes</a></nav>';
    var liste = F.fichesDe(p0.id), i = liste.indexOf(f);
    var prec = i > 0 ? liste[i - 1] : null, suiv = i >= 0 && i < liste.length - 1 ? liste[i + 1] : null;
    function lien(g, cls, sens) {
      if (!g) return '<span class="fi-nav-lien fi-nav-vide ' + cls + '" aria-hidden="true"></span>';
      return '<a class="fi-nav-lien ' + cls + '" href="' + esc(F.urlFiche(g.id)) + '"><span class="fi-nav-sens">' + sens + '</span>' +
        '<span class="fi-nav-titre">n°' + NB + esc(g.id) + ' · ' + txt(g.titre) + '</span></a>';
    }
    return '<nav class="fi-nav" aria-label="' + esc('Dans le thème ' + p0.nom) + '">' +
      lien(prec, 'fi-prec', '← Précédente') +
      '<a class="fi-nav-hub" href="decouvrir.html#porte=' + encodeURIComponent(p0.id) + '"><span aria-hidden="true">' + esc(p0.icone) + '</span> ' +
        typo('Retour au thème « ' + esc(p0.nom) + ' »') + '</a>' +
      lien(suiv, 'fi-suiv', 'Suivante →') + '</nav>';
  }

  /* ---------- identité, phrase, retour : communs à toute la fiche ---------- */
  var idt = f.identite || {}, rc = f.retourCourt || {};

  function verdict(k) {
    var x = F.VERDICTS[k];
    return x ? '<span class="fi-verdict" data-verdict="' + esc(k) + '"><span aria-hidden="true">' + x.icone + '</span> ' + esc(x.nom) + '</span>' : '';
  }
  function identite() {
    var vd = F.VERDICTS[(f.retour || {}).verdict];
    var lignes = [['⏱', 'Temps passé', idt.temps], ['👥', 'Pour qui', idt.pourQui], ['🧰', 'Fait avec', idt.outil]]
      .filter(function (x) { return !vide(x[2]); })
      .map(function (x) {
        return '<div><dt><span aria-hidden="true">' + x[0] + '</span> ' + esc(x[1]) + '</dt><dd>' + txt(x[2]) + '</dd></div>';
      }).join('');
    if (vd) lignes += '<div><dt><span aria-hidden="true">🧭</span> Verdict</dt><dd>' + verdict(f.retour.verdict) + '</dd></div>';
    var tu = (f.tuiles || []).filter(function (x) { return x && !vide(x.valeur); }).slice(0, 3).map(function (x) {
      return '<div class="fi-id-tuile"><b>' + esc(x.valeur) + '</b><span>' + txt(x.libelle) + '</span>' +
        (A && x.source ? '<small class="f-source">' + txt(x.source) + '</small>' : '') + '</div>';
    }).join('');
    if (!lignes && !tu) return '';
    return '<section class="fi-identite" aria-label="La fiche en un coup d’œil">' +
      (lignes ? '<dl class="fi-id-liste">' + lignes + '</dl>' : '') +
      (tu ? '<div class="fi-id-tuiles">' + tu + '</div>' : '') + '</section>';
  }

  var CARTES = [
    ['marche', '✅', 'Ce qui marche'],
    ['rate', '❌', 'Ce qui a raté'],
    ['cout', '💸', 'Ce que ça m’a coûté'],
    ['apport', '🎁', 'Ce que ça m’apporte'],
    ['pourVous', '💡', 'Dans votre matière']
  ];
  /* trois lignes nommées : on ne mélange pas des heures et des dollars */
  var COUTS = [['temps', '⏱', 'Du temps'], ['argent', '💵', 'De l’argent'], ['suite', '🔁', 'Et ensuite']];
  function carteCout(c) {
    var l = COUTS.filter(function (x) { return !vide((f.cout || {})[x[0]]); }).map(function (x) {
      return '<div><dt><span aria-hidden="true">' + x[1] + '</span> ' + x[2] + '</dt><dd>' + txt(f.cout[x[0]]) + '</dd></div>';
    }).join('');
    return l ? '<article class="fi-carte-r fi-carte-cout"><h3><span class="fi-carte-ico" aria-hidden="true">' + c[1] + '</span> ' + esc(c[2]) + '</h3><dl class="fi-couts">' + l + '</dl></article>' : '';
  }
  function retourCartes() {
    var cartes = CARTES.map(function (c) {
      if (c[0] === 'cout') return carteCout(c);
      var l = (Array.isArray(rc[c[0]]) ? rc[c[0]] : []).filter(function (x) { return !vide(x); });
      if (!l.length) return A ? '<article class="fi-carte-r fi-carte-' + c[0] + '"><h3>' + esc(c[2]) + '</h3>' + aRediger(c[2]) + '</article>' : '';
      return '<article class="fi-carte-r fi-carte-' + c[0] + '"><h3><span class="fi-carte-ico" aria-hidden="true">' + c[1] + '</span> ' + esc(c[2]) + '</h3>' +
        '<ul>' + l.map(function (x) { return '<li>' + txt(x) + '</li>'; }).join('') + '</ul></article>';
    }).join('');
    if (!cartes) return '';
    return '<section class="fi-retour-court" aria-labelledby="fi-retour-titre"><h2 id="fi-retour-titre">Mon retour</h2>' +
      '<div class="fi-cartes-r">' + cartes + '</div></section>';
  }

  /* le reste, replié : un volet <details> fermé par sujet */
  function volet(ico, titre, corps) {
    if (!corps) return '';
    return '<details class="fi-volet"><summary><span class="fi-volet-ico" aria-hidden="true">' + ico + '</span> ' + esc(titre) + '</summary>' +
      '<div class="fi-volet-corps">' + corps + '</div></details>';
  }
  function corpsRetourComplet() {
    var h = (f.volets ? '<p><b>' + txt(v.titre) + '</b> ' + verdict(r.verdict) + '</p>' : '') +
      (vide(v.enBref) ? '' : '<h3>En bref</h3>' + paras(v.enBref));
    BLOCS.forEach(function (b) { if (!vide(r[b[0]])) h += '<h3>' + esc(b[1]) + '</h3>' + paras(r[b[0]]); });
    if (!vide(r.pourVous)) h += '<h3>Pour vous</h3>' + paras(r.pourVous);
    return h;
  }
  function corpsTemps() {
    var l = [];
    if (!vide(t.estimation)) l.push('<p><b>Estimation' + NB + ':</b> ' + txt(t.estimation) + '</p>');
    var m = [];
    if (t.versions) m.push(t.versions + ' versions enregistrées');
    if (t.jours) m.push(t.jours + ' jours de travail');
    if (t.debut || t.fin) m.push('du ' + (t.debut || '…') + ' au ' + (t.fin || '…'));
    var fg = t.fourchetteGit;
    if (fg && fg.length === 2) m.push(fg[0] + ' à ' + fg[1] + NB + 'h selon l’historique (une fourchette, pas une mesure)');
    if (m.length) l.push('<ul>' + m.map(function (x) { return '<li>' + txt(x) + '</li>'; }).join('') + '</ul>');
    if (!vide(t.note)) l.push('<p class="muet">' + riche(t.note) + '</p>');
    return l.join('');
  }
  function corpsChiffres() {
    var c = (v.chiffres || []).filter(function (x) { return x && x.valeur != null && x.valeur !== ''; });
    return c.length ? '<div class="f-chiffres">' + c.map(function (x) {
      return '<div class="f-chiffre"><b>' + esc(x.valeur) + '</b><span>' + txt(x.libelle) + '</span>' +
        (x.source ? '<span class="f-source">Source' + NB + ': ' + txt(x.source) + '</span>' : '') + '</div>';
    }).join('') + '</div><p class="tresmuet"><a href="coulisses.html#c-sources-titre">D’où viennent les chiffres, et leurs limites</a></p>' : '';
  }
  function corpsTraces() {
    var tr = (v.traces || []).filter(function (x) { return x && x.texte; });
    return tr.length ? '<ol class="fi-frise">' + tr.map(function (x) {
      var dt = iso(x.date);
      return '<li>' + (x.date ? '<time' + (dt ? ' datetime="' + dt + '"' : '') + '>' + esc(x.date) + '</time>' : '') + '<p>' + riche(x.texte) + '</p></li>';
    }).join('') + '</ol>' : '';
  }
  function corpsCode() {
    var c = (d.code || []).filter(function (x) { return x && (x.source || x.quoi); });
    return c.length ? '<ul class="fi-code-liste">' + c.map(function (x) {
      return '<li>' + (x.source ? '<code>' + esc(x.source) + '</code>' : '') + (x.quoi ? (x.source ? ' — ' : '') + txt(x.quoi) : '') +
        (x.comment ? '<br><span class="muet">' + txt(x.comment) + '</span>' : '') + '</li>';
    }).join('') + '</ul>' : '';
  }
  function replies() {
    var h = (vide(d.simule) || (d.type === 'aucune' && !(d.images || []).length) ? '' : volet('🎭', d.type !== 'aucune' ? 'Ce qui est simulé dans la démo' : 'D’où viennent ces extraits', paras(d.simule))) +
      volet('📖', 'Mon retour en entier', corpsRetourComplet()) +
      volet('⏱', 'Le temps, en détail', corpsTemps()) +
      volet('🔢', 'Tous les chiffres', corpsChiffres()) +
      volet('🗓', 'Les étapes, datées', corpsTraces()) +
      volet('🔩', 'Ce qu’il y a derrière : le code', corpsCode());
    return h ? '<section class="fi-volets" aria-labelledby="fi-volets-titre"><h2 id="fi-volets-titre"' + (f.volets ? '' : ' class="f-cache"') + '>' +
      (f.volets ? 'En détail' + NB + ': ' + txt(v.onglet) : 'Pour aller plus loin') + '</h2>' + h + '</section>' : '';
  }

  /* ---------- les onglets ---------- */
  function onglets() {
    if (!f.volets) return '';
    return '<div class="fi-onglets" role="tablist" aria-label="Ce que réunit cette fiche">' + volets.map(function (x, i) {
      var dx = x.demo || {}, quoi = dx.type !== 'aucune' && !dx.absente ? '▶ démo' : (dx.images || []).length ? 'extraits' : '';
      return '<button type="button" role="tab" class="fi-onglet" id="fi-onglet-' + i + '" aria-controls="fi-panneau" data-i="' + i + '">' +
        '<b>' + txt(x.onglet) + '</b>' + (quoi ? '<small>' + quoi + '</small>' : '') + '</button>';
    }).join('') + '</div>';
  }

  /* ---------- assemblage ---------- */
  main.innerHTML = tete() + barreRelue() + identite() + onglets() +
    '<div id="fi-panneau"' + (f.volets ? ' role="tabpanel" tabindex="-1"' : '') + '></div>' +
    retourCartes() +
    '<div id="fi-suite"></div>' +
    '<div class="fi-coeur-bas"><p>Cette réalisation vous parle' + NB + '? Gardez-la' + NB + ': on y revient à la fin, dans «' + NB + 'Et vous' + NB + '?' + NB + '».</p>' + coeur('fi-coeur-bas-btn') + '</div>' +
    auditEncart() + navigation();

  var panneau = $('#fi-panneau'), suite = $('#fi-suite'), tabs = $$('.fi-onglet');
  /* ouvre l'onglet i : sa démo, ses volets repliés, ses liens, et l'adresse */
  function ouvrir(i, adresse) {
    choisir(i);
    panneau.innerHTML = sectionDemo();
    suite.innerHTML = replies() + liens();
    tabs.forEach(function (b, k) {
      b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1;
    });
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
      e.preventDefault(); k = (k + n) % n; ouvrir(k, true); tabs[k].focus();
    });
  });

  /* ---------- ♥ ---------- */
  $$('[data-coeur]').forEach(function (b) { b.addEventListener('click', function () { F.favoris.basculer(f.id); }); });
  document.addEventListener('formation-favoris', function () {
    var on = F.favoris.a(f.id);
    $$('[data-coeur]').forEach(function (b) { b.setAttribute('aria-pressed', String(on)); });
  });

  /* ---------- la démo ---------- */
  var surMessage = null, surPlein = null;        /* ceux de la démo à l'écran */
  window.addEventListener('message', function (e) { if (surMessage) surMessage(e); });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) {
    document.addEventListener(n, function () { if (surPlein) surPlein(); });
  });
  function brancherDemo() {
    surMessage = surPlein = null;
    var zone = $('#fi-zone'); if (!zone) return;
    var laDemo = v;
    var conteneur = $('#fi-cadres'), journal = $('#fi-journal'), boiteJournal = $('.fi-journal', zone);
    var boutonsVue = $$('.fi-vue', zone), cadres = {}, mode = vues[0], nbEv = 0;

    function cadre(vue) {
      if (cadres[vue]) return cadres[vue];
      var fig = document.createElement('figure');
      fig.className = 'fi-cadre'; fig.setAttribute('data-vue', vue);
      fig.style.order = String(vues.indexOf(vue));     /* jamais déplacer un iframe : il se rechargerait */
      var cap = document.createElement('figcaption'); cap.textContent = nomVue(vue);
      var ifr = document.createElement('iframe');
      ifr.src = F.urlDemo(laDemo, vue);
      ifr.title = 'Démo n° ' + laDemo.id + ', ' + nomVue(vue);
      fig.appendChild(cap); fig.appendChild(ifr); conteneur.appendChild(fig);
      return (cadres[vue] = { fig: fig, ifr: ifr });
    }
    function afficher(m) {
      mode = m;
      var visibles = m === 'cote' ? vues.slice(0, 2) : [m];
      visibles.forEach(cadre);
      Object.keys(cadres).forEach(function (v) { cadres[v].fig.hidden = visibles.indexOf(v) < 0; });
      conteneur.classList.toggle('cote', m === 'cote');
      boutonsVue.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === m)); });
    }
    boutonsVue.forEach(function (b) { b.addEventListener('click', function () { afficher(b.getAttribute('data-mode')); }); });
    afficher(d.type === 'scinde' && vues.length > 1 && window.innerWidth > 1000 ? 'cote' : vues[0]);

    /* journal : ce que les cadres racontent */
    function noter(vue, texte, systeme) {
      if (!nbEv) journal.innerHTML = '';
      nbEv++;
      var li = document.createElement('li');
      if (systeme) li.className = 'fi-journal-sys';
      var h = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      li.innerHTML = '<time>' + esc(h) + '</time> ' + (vue ? '<b>' + esc(nomVue(vue)) + '</b> ' : '') + '<span>' + txt(texte) + '</span>';
      journal.insertBefore(li, journal.firstChild);
      while (journal.children.length > 30) journal.removeChild(journal.lastChild);
      boiteJournal.hidden = false;
    }
    surMessage = function (e) {
      if (e.origin !== location.origin) return;
      var m = e.data;
      if (!m || m.type !== 'formation-demo-evenement') return;
      var deChezNous = Object.keys(cadres).some(function (v) { return cadres[v].ifr.contentWindow === e.source; });
      if (!deChezNous) return;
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
      Object.keys(cadres).forEach(function (v) {
        try { cadres[v].ifr.contentWindow.postMessage({ type: 'formation-demo-reinitialiser' }, location.origin); } catch (err) { /* cadre pas prêt */ }
      });
      nbEv = 0;
      noter('', 'Démo remise à zéro.', true);
    });

    /* plein écran : la zone entière ; sinon un nouvel onglet */
    var tPlein = $('#fi-plein-texte');
    function enPlein() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
    function aPart() {
      return mode === 'cote' ? 'assets/banc-demo.html?d=' + encodeURIComponent(laDemo.dossier) + '&vues=' + vues.slice(0, 2).join(',') : F.urlDemo(laDemo, mode);
    }
    function repli() { window.open(aPart(), '_blank', 'noopener'); }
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
  ouvrir(volets.indexOf(v), false);

  /* ---------- mode audit : relue ou pas encore ---------- */
  function majRelue() {
    var b = $('#fi-relue'); if (!b) return;
    var on = V.relues.a(f.id), n = V.relues.nombre(), total = F.donnees.fiches.length, s = V.relues.suivante(f.id), a = $('#fi-relue-suite');
    b.setAttribute('aria-pressed', String(on));
    b.innerHTML = on ? '<span aria-hidden="true">✔</span> Relue par Loïc' : '<span aria-hidden="true">○</span> Pas encore relue par Loïc';
    b.title = on ? 'Toucher pour la remettre à relire' : 'Toucher quand la relecture est faite';
    $('#fi-relue-n').textContent = n + ' sur ' + total + (n > 1 ? ' relues' : ' relue');
    $('#fi-relue-barre').value = n;
    a.href = s ? F.urlFiche(s.id) : 'decouvrir.html';
    a.textContent = s ? 'À relire ensuite : n° ' + s.id + ' →' : 'Tout est relu : retour au hub →';
  }
  if ($('#fi-relue')) {
    $('#fi-relue').addEventListener('click', function () { V.relues.poser(f.id, !V.relues.a(f.id)); majRelue(); });
    majRelue();
  }

  /* ---------- mode audit : la remarque ---------- */
  (function brancherAudit() {
    var ta = $('#fi-rem-texte'); if (!ta) return;
    var etat = $('#fi-rem-etat'), minuterie = null;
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
