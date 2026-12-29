/* ============================================================
 *  formation.js — le noyau commun des pages de la formation
 *  (accueil, les outils, fiche, quelle IA, les textes, ensemble,
 *  questionnaire). coulisses.html et avenir.html restent en ligne, mais
 *  plus aucun lien n'y mène (Loïc, 17/12).
 *
 *  Données : window.FORMATION_DONNEES (donnees/fiches.js, généré par
 *  `node _outils/formation/assembler.mjs` depuis donnees/textes.json,
 *  demos/<dossier>/fiche.json et donnees/cadre.json — ne pas l'éditer à la main).
 *
 *  Chaque page porte <body class="f-page" data-page="accueil|decouvrir|fiche|quelle-ia|textes|ensemble|questionnaire|coulisses|avenir">
 *  et deux hôtes vides : <header id="f-entete"></header> … <footer id="f-pied"></footer>
 *  (un <div> convient aussi : la barre prend alors elle-même la balise).
 *
 *  Favoris, remarques d'audit et réglages restent sur la tablette
 *  (localStorage, préfixe « formation. »). Ne partent, au bouton Envoyer,
 *  que les messages du formulaire « À vous » (ensemble.html) et « Un mot »
 *  sur une fiche (avis-fiche.js) ; le pied de page le dit.
 *
 *  Chargé d'ici, si la tablette vient de la séance : seance-pont.js.
 *
 *  Fiches regroupées : window.FORMATION_ALIAS { ancien: nouveau }
 *  (donnees/fiches.js) rattache un ancien numéro (favori, lien) à la
 *  fiche qui l'a repris.
 *
 *  Fin de la visite : window.FORMATION_OUVERTURE (donnees/ouverture.js).
 *  Passé cette date, <html class="f-ferme">, et la bibliothèque comme les
 *  fiches laissent la place à un mot qui mène au dépôt. Un élément
 *  [data-f-jusquau] reçoit « Ouvert jusqu'au … » ; [data-f-visite] se cache
 *  quand c'est fini, [data-f-apres] se montre alors.
 *
 *  Mode audit (pour Loïc) : ?audit=1 l'allume, ?audit=0 l'éteint ; il
 *  reste allumé sur l'appareil. Il montre le statut de chaque fiche et une
 *  zone de remarques exportable. Sur l'ordinateur de Loïc (127.0.0.1 ou
 *  localhost), il charge en plus donnees/audit-local.js : les doutes et les
 *  sources, hors de Git, jamais en ligne.
 * ============================================================ */
(function (global) {
  'use strict';
  var D = global.FORMATION_DONNEES || { portes: [], poles: [], fiches: [], cadre: {} };
  var R = global.FORMATION_RELECTURE || null;   // ?relecture=1 : quelques exemples, le reste en travaux (donnees/exemples.js)
  if (R) R.trier(D);
  var O = global.FORMATION_OUVERTURE || {};      // la dernière journée ouverte (donnees/ouverture.js)
  var LS = (function () { try { return global.localStorage; } catch (e) { return null; } })();
  function lireLS(cle, defaut) {
    try { var v = LS && LS.getItem('formation.' + cle); return v == null ? defaut : JSON.parse(v); } catch (e) { return defaut; }
  }
  function ecrireLS(cle, val) { try { if (LS) LS.setItem('formation.' + cle, JSON.stringify(val)); } catch (e) { /* plein ou refusé */ } }

  /* ---------- mode audit ---------- */
  var params = new URLSearchParams(global.location.search);
  if (params.get('audit') === '1') ecrireLS('audit', true);
  if (params.get('audit') === '0') ecrireLS('audit', false);
  var audit = !!lireLS('audit', false);
  var local = audit && /^(127\.0\.0\.1|localhost)$/.test(global.location.hostname);
  if (audit) document.documentElement.classList.add('f-audit');

  /* ---------- jusqu'à quand ---------- */
  var fin = /^\d{4}-\d{2}-\d{2}$/.test(O.jusquau || '') ? new Date(O.jusquau + 'T23:59:59') : null;
  if (fin && isNaN(fin)) fin = null;
  var jusquau = fin ? fin.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/ 1 /, ' 1er ') : '';
  var ferme = !!fin && Date.now() > fin.getTime() && !audit && !enSeance();
  if (ferme) document.documentElement.classList.add('f-ferme');

  /* ---------- accès aux données ---------- */
  var parId = {};
  D.fiches.forEach(function (f) { parId[f.id] = f; });
  /* le numéro d'aujourd'hui d'une fiche : le sien, ou celui qui l'a reprise */
  function numero(id) {
    id = String(id).trim(); var d = id.padStart(2, '0'), A = global.FORMATION_ALIAS || {};
    for (var i = 0; i < 5 && !parId[d]; i++) { var n = A[d] || A[String(+d)]; if (!n) break; d = String(n).padStart(2, '0'); }
    return parId[d] ? d : id;
  }
  function fiche(id) { return parId[numero(id)] || null; }
  function porte(id) { return D.portes.filter(function (p) { return p.id === id; })[0] || null; }
  function pole(id) { return D.poles.filter(function (p) { return p.id === id; })[0] || null; }
  /* Une réalisation ne s'affiche que derrière UNE porte : la première de sa
     liste « portes » (Loïc, 15/12). Les suivantes ne servent qu'au
     rapprochement du profil (donnees/profils.js). */
  function maison(f) { return (f.portes || [])[0] || ''; }
  function fichesDe(porteId) { return D.fiches.filter(function (f) { return maison(f) === porteId; }); }

  var NOMS_VUES = { eleve: 'Vue élève', prof: 'Vue prof', projection: 'Projection', collegue: 'Vue collègue', gestionnaire: 'Vue gestionnaire', observateur: 'Vue observateur', referent: 'Vue référent', normale: 'Fiche normale', pap: 'Fiche PAP' };
  var VERDICTS = { ok: { icone: '✅', nom: 'Ça marche' }, peaufiner: { icone: '🔧', nom: 'À peaufiner' }, limite: { icone: '❌', nom: 'Limite ou abandon' } };

  /* ---------- favoris : « ça me parle » ---------- */
  var favoris = {
    liste: function () {
      var vus = {}, l = lireLS('favoris', []);
      return (Array.isArray(l) ? l : []).map(numero).filter(function (id) {
        if (vus[id] || (D.fiches.length && !parId[id])) return false;
        vus[id] = 1; return true;
      });
    },
    a: function (id) { return favoris.liste().indexOf(numero(id)) >= 0; },
    basculer: function (id) {
      id = numero(id);
      var l = favoris.liste(), i = l.indexOf(id);
      if (i >= 0) l.splice(i, 1); else l.push(id);
      ecrireLS('favoris', l);
      document.dispatchEvent(new CustomEvent('formation-favoris', { detail: l }));
      majCompteur();
      return i < 0;
    }
  };

  /* ---------- remarques d'audit (Loïc) ---------- */
  var remarques = {
    toutes: function () { return lireLS('remarques', {}); },
    lire: function (id) { return remarques.toutes()[id] || { verdict: '', texte: '' }; },
    ecrire: function (id, r) { var t = remarques.toutes(); t[id] = r; ecrireLS('remarques', t); },
    /* Markdown à recoller dans une conversation avec Claude */
    exporter: function () {
      var t = remarques.toutes();
      var lignes = ['# Remarques d’audit — formation IA', '', 'Exportées le ' + new Date().toLocaleString('fr-FR') + '.', ''];
      D.fiches.forEach(function (f) {
        var r = t[f.id];
        if (!r || (!r.texte && !r.verdict)) return;
        lignes.push('## ' + f.id + ' · ' + f.titre + ' : ' + f.exemple + ' (' + f.dossier + ')');
        if (r.verdict) lignes.push('Verdict : ' + r.verdict);
        if (r.texte) lignes.push('', r.texte);
        lignes.push('');
      });
      return lignes.join('\n');
    }
  };

  /* ---------- ce qui manque à une fiche (mode audit : hub et fiche) ---------- */
  function manquants(f) {
    function vide(s) { return s == null || String(s).trim() === ''; }
    var d = f.demo || {}, r = f.retour || {}, m = [];
    if (vide(f.accroche)) m.push('accroche');
    if (vide(f.enBref)) m.push('en bref');
    if (d.absente) m.push('démo');
    if (d.type !== 'aucune' && vide(d.consigne)) m.push('consigne');
    if (vide(d.simule)) m.push('simulé');
    if (vide(r.pourquoi) && vide(r.marche) && vide(r.rate)) m.push('retour');
    else if (vide(r.verdict)) m.push('verdict');
    if (!(f.traces || []).length) m.push('traces');
    if (notes && !((f.audit || {}).sources || []).length) m.push('sources');
    return m;
  }

  /* ---------- doutes et sources : donnees/audit-local.js appelle poserAudit ----------
     { fiches: { id: { tuiles, volets: [{ doutes, sources, chiffres }] } },
       pages: { accueil: [puces en HTML], … } } : mêmes rangs que dans fiches.js */
  var notes = null;
  function poserAudit(a) {
    notes = global.Formation.notes = a;
    function sources(l, s) { (l || []).forEach(function (x, i) { if (s && s[i]) x.source = s[i]; }); }
    D.fiches.forEach(function (f) {
      var n = a.fiches[f.id]; if (!n) return;
      sources(f.tuiles, n.tuiles);
      (f.volets || [f]).forEach(function (v, i) {
        var x = n.volets[i]; if (!x) return;
        sources(v.chiffres, x.chiffres);
        v.audit = { statut: (v.audit || {}).statut, doutes: x.doutes, sources: x.sources };
      });
    });
  }
  function notesDePage() {
    var l = notes && notes.pages[document.body.getAttribute('data-page')], hote = document.querySelector('main');
    if (!l || !l.length || !hote) return;
    hote.insertAdjacentHTML('beforeend', '<aside class="f-audit-encart f-audit-notes" aria-label="Notes d’audit de cette page"><h2>Notes d’audit de cette page</h2><ul><li>' +
      l.join('</li><li>') + '</li></ul></aside>');
  }

  /* ---------- échappement ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- typographie française ----------
     Sur un texte DÉJÀ échappé : espace insécable avant : ; ! ? » et après «.
     Les fiches sont saisies avec des espaces ordinaires. */
  function typo(s) {
    return String(s == null ? '' : s).replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« ');
  }

  /* ---------- en-tête et pied ---------- */
  /* le logo mène à l'accueil : c'est la page envoyée aux collègues */
  var PAGES = [
    { id: 'accueil', url: 'index.html', nom: 'Accueil' },
    { id: 'decouvrir', url: 'decouvrir.html', nom: 'Les outils' },
    { id: 'quelle-ia', url: 'quelle-ia.html', nom: 'Quelle IA\u00a0?' },
    { id: 'textes', url: 'textes.html', nom: 'Les textes' },
    { id: 'ensemble', url: 'ensemble.html', nom: 'Ensemble' }
  ];
  function majCompteur() {
    var n = favoris.liste().length;
    Array.prototype.forEach.call(document.querySelectorAll('[data-f-compteur-favoris]'), function (e) {
      e.textContent = n; e.parentNode.classList.toggle('vide', !n);
    });
  }
  function entete() {
    var hote = document.getElementById('f-entete'); if (!hote) return;
    var actif = document.body.getAttribute('data-page');
    if (actif === 'fiche') actif = 'decouvrir';
    /* pas de <header> dans un <header> : l'hôte donne déjà la balise */
    var balise = hote.tagName === 'HEADER' ? 'div' : 'header';
    /* le logo de la charte, version courte « couleurs sur fond foncé » ;
       le nom de l'établissement n'est jamais écrit en texte */
    hote.innerHTML = '<' + balise + ' class="f-barre">' +
      '<a class="f-marque" href="index.html" title="Accueil">' +
      '<img class="f-logo" src="assets/img/logo-court-couleurs-blanc.png" alt="logo de l’établissement" width="900" height="283">' +
      '<span class="f-marque-texte"><span class="f-marque-ia">IA</span><span class="f-marque-suite">&nbsp;&amp; pédagogie</span></span></a>' +
      '<nav class="f-nav" aria-label="Parties du site">' +
      PAGES.map(function (p) {
        return '<a href="' + p.url + '"' + (p.id === actif ? ' aria-current="page"' : '') + '>' + p.nom + '</a>';
      }).join('') + '</nav>' +
      '<a class="f-favoris-lien" href="decouvrir.html#fav=1" title="Ce qui vous a parlé"><span aria-hidden="true">♥</span><span class="f-cache">Ce qui vous a parlé\u00a0:</span> <span data-f-compteur-favoris>0</span></a>' +
      (audit ? '<span class="f-audit-tag" title="Mode audit allumé sur cet appareil (?audit=0 pour l’éteindre)">audit</span>' : '') +
      '</' + balise + '>';
    /* téléphone : la partie ouverte est visible dans la ligne qui défile */
    var nav = hote.querySelector('.f-nav'), ici = nav.querySelector('[aria-current]');
    if (ici) nav.scrollLeft = ici.offsetLeft - nav.offsetLeft - 40;
    majCompteur();
  }
  /* Une tablette venue de la séance (seance-pont.js) : ses ♥ partent à l'écran. */
  function enSeance() {
    try {
      return /[?&]seance=/.test(global.location.search) || !!global.sessionStorage.getItem('formation.seance.pont');
    } catch (e) { return false; }
  }
  function pied() {
    var hote = document.getElementById('f-pied'); if (!hote) return;
    var c = D.cadre || {}, vie = global.FORMATION_VIE || {};
    var maj = vie.maj ? vie.maj.split('-').reverse().join('/') : c.maj;   // la page qui montre vie.js porte sa date
    var balise = hote.tagName === 'FOOTER' ? 'div' : 'footer';
    hote.innerHTML = '<' + balise + ' class="f-pied">' +
      '<img class="f-pied-logo" src="assets/img/logo-couleurs.png" alt="logo de l’établissement" width="900" height="326" loading="lazy">' +
      '<section class="f-ia" aria-labelledby="f-ia-titre"><h2 id="f-ia-titre">Une création assistée par IA</h2>' +
      '<p class="f-ia-qui">Loïc Van Hoorde, professeur de physique-chimie, référent numérique pédagogique, avec <b>Claude Opus 5.5</b> (Anthropic), dans Claude Code.</p>' +
      '<div class="f-ia-deux"><div><h3><span aria-hidden="true">🤖</span> Ce que je lui confie</h3><p>Écrire le code, mettre en page, chercher des sources, proposer des formulations, traquer les bugs.</p></div>' +
      '<div><h3><span aria-hidden="true">✍️</span> Ce que je fais toujours</h3><p>L’idée de départ, les choix pédagogiques, la relecture de chaque page. Les noms des élèves restent chez moi.</p></div></div></section>' +
      '<p class="f-tresmuet">Les démos tournent sur des données fictives. Aucun nom d’élève. ' +
      'Rien de ce que vous faites ici ne quitte votre ' + (enSeance() ? 'tablette' : 'appareil') + ', sauf les messages que vous m’envoyez' + (enSeance()
        ? ' et, pendant la séance, vos ♥ (à l’écran), vos 👎 et vos mots sur les fiches (pour moi seul). Jamais votre nom.' : '.') + (maj ? ' Mise à jour\u00a0: ' + esc(maj) + '.' : '') + '</p>' +
      '</' + balise + '>';
  }

  /* « Ouvert jusqu'au … », et la porte une fois la date passée */
  function visite() {
    function tous(s, f) { Array.prototype.forEach.call(document.querySelectorAll(s), f); }
    tous('[data-f-jusquau]', function (e) { e.hidden = !fin || ferme; e.textContent = 'Ouvert jusqu’au ' + jusquau; });
    if (ferme) tous('[data-f-visite]', function (e) { e.hidden = true; });   // ne montre rien de ce que la page a caché
    tous('[data-f-apres]', function (e) { e.hidden = !ferme; });
    var page = document.body.getAttribute('data-page'), m = document.querySelector('main');
    if (!ferme || !m || (page !== 'decouvrir' && page !== 'fiche')) return;
    m.hidden = true;                      // la page garde ses éléments : ses scripts les cherchent
    m.insertAdjacentHTML('beforebegin', '<main class="f-contenu f-finie"><h1 class="f-titre">La visite est finie</h1>' +
      '<p class="f-chapo">Les fiches étaient ouvertes jusqu’au ' + esc(jusquau) + '. L’une d’elles vous manque\u00a0? Dites-le-moi, je vous la rouvre.</p>' +
      '<p><a class="f-bouton" href="ensemble.html?pour=besoin#demande">M’écrire</a></p></main>');
  }

  var ici = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
  function charger(nom) {
    if (!ici || document.querySelector('script[src*="' + nom + '"]')) return;
    var s = document.createElement('script'); s.async = false; s.src = ici + nom; document.body.appendChild(s);   // dans l'ordre demandé
  }
  function monter() {
    entete(); pied(); notesDePage(); visite();
    if (R && document.getElementById('f-entete')) document.getElementById('f-entete').insertAdjacentHTML('afterend', '<p class="f-travaux" role="note"><span aria-hidden="true">🚧</span> ' + esc(R.message) + '</p>');
    if (enSeance()) charger('seance-pont.js');
    else if (!audit) { charger('envoi.js'); charger('coin.js'); }     // « Une remarque ? », partout
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', monter); else monter();

  global.Formation = {
    donnees: D, audit: audit, fiche: fiche, numero: numero, porte: porte, pole: pole, maison: maison, fichesDe: fichesDe,
    favoris: favoris, remarques: remarques, esc: esc, typo: typo, manquants: manquants, poserAudit: poserAudit, notes: null, NOMS_VUES: NOMS_VUES, VERDICTS: VERDICTS,
    lireLS: lireLS, ecrireLS: ecrireLS, ferme: ferme, jusquau: jusquau,
    urlFiche: function (id) { return 'fiche.html?f=' + encodeURIComponent(id); },
    urlDemo: function (f, vue) { return 'demos/' + f.dossier + '/' + (f.demo && f.demo.entree || 'index.html') + (vue ? '?vue=' + encodeURIComponent(vue) : ''); }
  };
  /* avant les scripts de la page, qui lisent les doutes et les sources */
  if (local && ici && document.readyState === 'loading') document.write('<script src="' + esc(ici) + '../donnees/audit-local.js"><\/script>');
})(window);
