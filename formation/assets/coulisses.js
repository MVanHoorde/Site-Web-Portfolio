/* ============================================================
 *  coulisses.js — la page « Comment c'est fait, et ce que ça coûte ».
 *  Le texte est dans coulisses.html ; ce script pose les chiffres de
 *  donnees/cadre.json (via window.FORMATION_DONNEES), dessine le graphique
 *  des heures par mois (SVG maison, aucune bibliothèque) et relie chaque
 *  échec à sa fiche, sur le bon onglet (volets.js). Rien ne part sur le réseau.
 * ============================================================ */
(function () {
  'use strict';
  var F = window.Formation, V = window.FormationVolets;
  if (!F || !V) return;
  var D = F.donnees, C = (D.cadre && D.cadre.chiffres) || {};
  var NB = ' ';

  /* échappe, puis typographie : insécables avant : ; ! ? », après « et ≈,
     et entre un nombre et son unité (h, %, Mo) */
  function T(s) {
    return F.typo(F.esc(s)).replace(/(\d) (?=(h|%|Mo)\b)/g, '$1' + NB).replace(/≈ /g, '≈' + NB);
  }
  function fmt(v) {
    if (typeof v === 'number') return v.toLocaleString('fr-FR');
    return String(v == null ? '' : v).replace(/ /g, NB);
  }
  function lire(cle) {
    return cle.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, C);
  }
  function aRediger(texte, titre) {
    return F.audit ? '<span class="f-a-rediger"' + (titre ? ' title="' + F.esc(titre) + '"' : '') + '>' + T(texte) + '</span>' : '';
  }

  /* ---------- liens vers les fiches ---------- */
  var relies = [];
  /* la réalisation de ce numéro : un onglet de sa fiche, ou la fiche elle-même */
  function volet(id) {
    var l = V.liste(F.fiche(id));
    return l.filter(function (x) { return x.id === id; })[0] || l[0];
  }
  /* compact : « Fiche 21 → » seulement (dans une tuile), le titre reste lu */
  function lienFiche(id, compact) {
    var f = F.fiche(id);
    if (!f) return aRediger('fiche ' + id + ' introuvable');
    if (relies.indexOf(f.id) < 0) relies.push(f.id);
    var v = volet(id), titre = f.titre + (f.volets ? ' · ' + v.onglet : '');
    var h = '<a class="c-lien-fiche" href="' + F.esc(V.adresse(f, v)) + '">' +
      '<span class="c-lien-num">Fiche ' + F.esc(f.id) + '</span> ' +
      (compact ? '<span class="f-cache">' + T(' : ' + titre) + '</span>' : '<span class="c-lien-titre">' + T(titre) + '</span> ') +
      '<span aria-hidden="true">→</span></a>';
    if (F.audit) {
      var m = F.manquants(v);
      if (m.length) h += ' ' + aRediger('fiche à compléter (' + m.length + ')', m.join(', '));
    }
    return h;
  }
  function poserLiens() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-fiches]'), function (p) {
      var ids = (p.getAttribute('data-fiches') || '').split(/\s+/).filter(Boolean);
      if (!ids.length) {
        if (F.audit) p.innerHTML = aRediger('à relier à une fiche, ou à laisser sans lien');
        else p.hidden = true;
        return;
      }
      p.innerHTML = ids.map(function (id) { return lienFiche(id); }).join('');
    });
  }

  /* ---------- 1. l'année en chiffres ---------- */
  var TEMPS = [
    { cle: 'heures_tracables', valeur: function (v) { return '≈ ' + fmt(v) + NB + 'h'; }, libelle: 'heures traçables',
      def: 'Le temps des séances de travail visibles dans l’historique des versions. Un plancher : la réflexion et les essais en classe n’y sont pas.' },
    { cle: 'seances_de_travail', libelle: 'séances de travail',
      def: 'Des enregistrements espacés de moins de 3 h, comptés du premier au dernier, plus 1 h 30.' },
    { cle: 'jours_travailles', libelle: 'jours travaillés',
      def: 'Les jours où au moins une version a été enregistrée.' },
    { cle: 'enregistrements', libelle: 'versions enregistrées',
      def: 'Chaque modification gardée dans l’historique des quatre outils en ligne : le site du cours, la Boîte à cartes, A01 et Résonance.' },
    { cle: 'documentation_lignes', libelle: 'lignes de documentation',
      def: 'Consignes, décisions datées, journal : ce qui rend le travail transmissible.' }
  ];
  var USAGE = [
    { cle: 'comptes_eleves_site', libelle: 'comptes élèves sur le site du cours',
      def: function () {
        var e = C.comptes_par_espace || {};
        var liste = Object.keys(e).map(function (k) { return k + ' ' + fmt(e[k]); }).join(', ');
        return 'Des pseudonymes' + (C.classes_et_groupes ? ', dans ' + C.classes_et_groupes + ' classes et groupes' : '') +
          (liste ? ' : ' + liste + ' (un élève peut compter dans plusieurs)' : '') + '.' + (C.eleves_resonance ? ' Et ' + C.eleves_resonance + ' élèves sur Résonance.' : '');
      } },
    { cle: 'reponses_ecrites', libelle: 'réponses écrites par les élèves',
      def: function () { return 'Dont ' + fmt(C.reponses_corrigees) + ' corrigées et ' + fmt(C.reponses_a_reprendre) + ' renvoyées à reprendre.'; } },
    { cle: 'retours_enseignant', libelle: 'retours écrits par l’enseignant',
      def: function () { return C.reponses_types ? 'Avec ' + fmt(C.reponses_types) + ' réponses types, partagées entre collègues.' : ''; } },
    { cle: 'reecritures', libelle: 'réécritures après un retour',
      def: 'Des réponses reprises par l’élève après avoir lu le retour.' },
    { cle: 'photos_deposees', libelle: 'photos déposées par les élèves',
      def: 'Déposées depuis la tablette, dans les étapes du cours.' },
    { cle: 'diapason.parties', libelle: 'parties de Diapason', fiche: '21',
      def: function () {
        var d = C.diapason || {};
        return 'Le quiz maison : ' + fmt(d.quiz) + ' quiz, ' + fmt(d.joueurs) + ' joueurs, ' + fmt(d.reponses) +
          ' réponses ; dont ' + fmt(d.parties_solo) + ' parties en entraînement seul.';
      } },
    { cle: 'signalements', libelle: 'signalements « J’ai vu un bug »', fiche: '33',
      def: function () { return 'Des élèves qui relisent le cours et signalent une erreur' + (C.signalements_recompenses ? ' ; ' + fmt(C.signalements_recompenses) + ' récompensés (+0,5).' : '.'); } },
    { cle: 'enseignants_avec_compte', libelle: 'enseignants avec un compte',
      def: function () { return 'Sur le site du cours' + (C.collegues_utilisateurs ? ' ; ' + C.collegues_utilisateurs + ' collègues utilisent au moins un outil.' : '.'); } }
  ];
  function tuiles(hoteId, defs) {
    var hote = document.getElementById(hoteId); if (!hote) return;
    hote.innerHTML = defs.map(function (d) {
      var v = lire(d.cle);
      if (v == null || v === '') return F.audit ? '<div class="f-chiffre c-tuile">' + aRediger('chiffre « ' + d.cle + ' » absent de cadre.json') + '</div>' : '';
      var def = typeof d.def === 'function' ? d.def() : d.def;
      return '<div class="f-chiffre c-tuile">' +
        '<b>' + T(d.valeur ? d.valeur(v) : fmt(v)) + '</b>' +
        '<span>' + T(d.libelle) + '</span>' +
        (def ? '<p class="c-def">' + T(def) + '</p>' : aRediger('définition à rédiger')) +
        (d.fiche ? '<p class="c-fiches c-fiches-tuile">' + lienFiche(d.fiche, true) + '</p>' : '') +
        '</div>';
    }).join('');
  }

  /* ---------- champs simples : data-c ---------- */
  function poserTextes() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-c]'), function (e) {
      var cle = e.getAttribute('data-c'), v;
      if (cle === 'maj') v = (D.cadre && D.cadre.maj) || D.maj;
      else if (cle === 'periode') v = C.periode && C.periode.replace(/\s*→\s*/, ' au ');
      else v = C[cle];
      if (v == null || v === '') { if (F.audit) e.innerHTML = aRediger('« ' + cle + ' » absent de cadre.json'); return; }
      e.innerHTML = T(typeof v === 'number' ? fmt(v) : v);
    });
    /* le coût de la méthode, tiré de la fiche (fourchette de l'historique Git) */
    Array.prototype.forEach.call(document.querySelectorAll('[data-c-temps]'), function (e) {
      var id = e.getAttribute('data-c-temps'), f = F.fiche(id) && volet(id), t = f && f.temps, fg = t && t.fourchetteGit;
      var p = e.closest('[data-c-si-temps]');
      if (fg && fg.length === 2) { e.textContent = 'entre ' + fg[0] + ' et ' + fg[1] + NB + 'heures'; return; }
      if (F.audit) e.outerHTML = aRediger('fourchette de temps absente de la fiche');
      else if (p) p.hidden = true;
    });
  }

  /* ---------- 2. quand ? le graphique des heures par mois ---------- */
  var MOIS = C.heures_par_mois || [];
  function svgHeures(w) {
    var n = MOIS.length; if (!n) return '';
    var etroit = w < 480;
    var H = etroit ? 230 : 280;
    var mg = { h: 30, b: 34, g: etroit ? 40 : 48, d: 6 };
    var pw = w - mg.g - mg.d, ph = H - mg.h - mg.b;
    var max = Math.max.apply(null, MOIS.map(function (m) { return m.h; }));
    var pas = 25, haut = Math.max(pas, Math.ceil(max / pas) * pas);
    function y(v) { return mg.h + ph - v / haut * ph; }
    var y0 = y(0), bande = pw / n, bw = Math.min(64, bande * 0.62);
    var desc = MOIS.map(function (m) { return m.mois + ' : ' + m.h + ' h' + (m.note ? ' (' + m.note + ')' : ''); }).join(' ; ');
    var s = '<svg class="c-svg" width="' + w + '" height="' + H + '" viewBox="0 0 ' + w + ' ' + H + '" role="img" aria-labelledby="c-graphe-titre c-graphe-desc">' +
      '<title id="c-graphe-titre">Heures traçables par mois, ' + T(C.periode || '') + '</title>' +
      '<desc id="c-graphe-desc">' + T(desc) + '.</desc>' +
      '<defs><pattern id="c-hachures" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)">' +
      '<rect width="7" height="7" class="c-hachure-fond"/><line x1="0" y1="0" x2="0" y2="7" class="c-hachure-trait"/></pattern></defs>';
    for (var t = 0; t <= haut; t += pas) {
      var yt = y(t).toFixed(1);
      s += '<line class="' + (t ? 'c-svg-grille' : 'c-svg-base') + '" x1="' + mg.g + '" x2="' + (w - mg.d) + '" y1="' + yt + '" y2="' + yt + '"/>';
      if (!etroit || t % 50 === 0) s += '<text class="c-svg-axe" x="' + (mg.g - 8) + '" y="' + (+yt + 4) + '" text-anchor="end">' + t + NB + 'h</text>';
    }
    MOIS.forEach(function (m, i) {
      var x = mg.g + i * bande + (bande - bw) / 2, cx = x + bw / 2, y1 = y(m.h);
      var r = Math.min(4, bw / 2, y0 - y1);
      var d = 'M' + x.toFixed(1) + ',' + y0.toFixed(1) + 'V' + (y1 + r).toFixed(1) +
        'Q' + x.toFixed(1) + ',' + y1.toFixed(1) + ' ' + (x + r).toFixed(1) + ',' + y1.toFixed(1) +
        'H' + (x + bw - r).toFixed(1) + 'Q' + (x + bw).toFixed(1) + ',' + y1.toFixed(1) + ' ' + (x + bw).toFixed(1) + ',' + (y1 + r).toFixed(1) +
        'V' + y0.toFixed(1) + 'Z';
      s += '<g class="c-svg-mois' + (m.note ? ' c-svg-incomplet' : '') + '">' +
        '<title>' + T(m.mois + ' : ' + m.h + ' h' + (m.note ? ', ' + m.note : '')) + '</title>' +
        '<path class="c-svg-barre" d="' + d + '"/>' +
        '<text class="c-svg-val" x="' + cx.toFixed(1) + '" y="' + (y1 - 8).toFixed(1) + '" text-anchor="middle">' + m.h + NB + 'h' + (m.note ? '*' : '') + '</text>' +
        '<text class="c-svg-lib" x="' + cx.toFixed(1) + '" y="' + (H - mg.b + 21) + '" text-anchor="middle">' + F.esc(m.mois) + '</text>' +
        '</g>';
    });
    return s + '</svg>';
  }
  function graphe() {
    var hote = document.getElementById('c-graphe'); if (!hote) return;
    if (!MOIS.length) { hote.innerHTML = aRediger('heures_par_mois absent de cadre.json'); return; }
    var largeur = 0;
    function maj() {
      var w = Math.floor(hote.clientWidth);
      if (!w || Math.abs(w - largeur) < 2) return;
      largeur = w; hote.innerHTML = svgHeures(Math.max(280, w));
    }
    if ('ResizeObserver' in window) new ResizeObserver(maj).observe(hote);
    else window.addEventListener('resize', maj);
    maj();

    var notes = MOIS.filter(function (m) { return m.note; });
    var fin = C.periode && C.periode.split(/\s*→\s*/)[1];
    var note = document.getElementById('c-graphe-note');
    if (note) note.innerHTML =
      (C.heures_tracables ? '<b>' + T('Total : ≈ ' + fmt(C.heures_tracables) + ' h.') + '</b> ' : '') +
      notes.map(function (m) { return T('* ' + m.mois + ' ' + m.note + '.'); }).join(' ') +
      (fin ? ' ' + T('Le relevé s’arrête au ' + fin + '.') : '');
    var corps = document.getElementById('c-tableau-corps');
    if (corps) corps.innerHTML = MOIS.map(function (m) {
      return '<tr><th scope="row">' + F.esc(m.mois) + '</th><td>' + m.h + NB + 'h' + (m.note ? ' <span class="tresmuet">(' + T(m.note) + ')</span>' : '') + '</td></tr>';
    }).join('') + (C.heures_tracables ? '<tr class="c-total"><th scope="row">Total</th><td>≈' + NB + fmt(C.heures_tracables) + NB + 'h</td></tr>' : '');
  }

  function jauges() {
    var hote = document.getElementById('c-jauges'); if (!hote) return;
    var J = [
      { v: C.part_week_end, libelle: 'des versions enregistrées le week-end' },
      { v: C.part_apres_21h, libelle: 'des versions enregistrées après 21 h' }
    ];
    hote.innerHTML = J.map(function (j) {
      if (typeof j.v !== 'number') return F.audit ? '<div class="c-jauge">' + aRediger('part absente de cadre.json') + '</div>' : '';
      var p = Math.max(0, Math.min(100, j.v));
      return '<div class="f-carte c-jauge">' +
        '<p class="c-jauge-val"><b>' + p + NB + '%</b> ' + T(j.libelle) + '</p>' +
        '<div class="c-jauge-piste" aria-hidden="true"><span style="width:' + p + '%"></span></div>' +
        '</div>';
    }).join('');
  }

  /* ---------- mode audit : état des fiches reliées ---------- */
  function encartAudit() {
    var hote = document.getElementById('c-audit-fiches'); if (!hote || !F.audit) return;
    hote.hidden = false;
    relies.sort();
    hote.innerHTML = '<p><b>Fiches reliées depuis cette page</b> (statut, champs à rédiger)&nbsp;:</p><ul class="c-audit-liste">' +
      relies.map(function (id) {
        var f = F.fiche(id), ok = (f.audit || {}).statut === 'valide', m = V.manquants(f);
        return '<li><a href="' + F.esc(F.urlFiche(id)) + '">' + F.esc(id) + '</a> · <span class="f-pastille f-statut" data-statut="' + (ok ? 'valide' : 'brouillon') + '">' + (ok ? 'validée' : 'non validée') + '</span> ' +
          (m.length ? T(m.length + ' à rédiger : ' + m.join(', ')) : 'complète') + '</li>';
      }).join('') + '</ul>';
  }

  function demarrer() {
    tuiles('c-temps', TEMPS);
    tuiles('c-usage', USAGE);
    poserTextes();
    graphe();
    jauges();
    poserLiens();
    encartAudit();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer); else demarrer();
})();
