/* ============================================================
 *  agenda.js — lire donnees/vie.js, pour l'accueil et « Ensemble »
 *
 *  window.FormationVie = { liste(nom), aVenir(), jour(date, long),
 *    sorte(id), dates(liste, bouton), projets(liste), lien(l), vide(nom) }
 *  Chargé après formation.js, vie.js et seance/contenus/suite.js.
 *  Styles : ensemble.css (préfixe e-).
 * ============================================================ */
(function (global) {
  'use strict';
  var F = global.Formation, V = global.FORMATION_VIE || {}, S = global.SEANCE_SUITE || { rendezvous: [] };
  if (!F) return;
  function t(s) { return F.typo(F.esc(s)); }
  function montrable(x) { var v = x && (x.titre || x.question); return !!v && !/^\s*\[/.test(v); }
  function liste(n) { return (V[n] || []).filter(montrable); }
  function vide(n) { return '<p class="e-vide">' + t((V.vide || {})[n] || '') + '</p>'; }
  function lien(l) {
    if (!l || !l.u || (l.visite && F.ferme)) return '';
    var dehors = /^https?:/.test(l.u);
    return '<a class="e-lien" href="' + F.esc(l.u) + '"' + (dehors ? ' target="_blank" rel="noopener"' : '') + '>' + t(l.t || 'En savoir plus') + '</a>';
  }
  function jour(d, long) {
    var x = new Date(d + 'T12:00:00');
    return isNaN(x) ? '' : x.toLocaleDateString('fr-FR', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' }).replace(/(^| )1 /, '$11er ');
  }
  function sorte(id) { return S.rendezvous.filter(function (r) { return r.id === id; })[0] || { icone: '📅', nom: '' }; }
  function minutes(h) { var m = /(\d{1,2})\s*h\s*(\d{2})?/.exec(h || ''); return m ? m[1] * 60 + (+m[2] || 0) : 0; }
  /* les dates à venir, la plus proche d'abord ; le jour même reste affiché */
  function aVenir() {
    return liste('rendezvous').filter(function (r) { return new Date(r.date + 'T23:59:59') >= new Date(); })
      .sort(function (a, b) { return a.date === b.date ? minutes(a.heure) - minutes(b.heure) : a.date < b.date ? -1 : 1; });
  }
  function quand(r) { return jour(r.date, true) + (r.heure ? ', ' + r.heure : ''); }
  /* « Je viens » ouvre le dépôt, déjà rempli (ensemble.js lit ?rdv=) */
  function dates(l) {
    return '<ul class="e-dates">' + l.map(function (r) {
      return '<li><span class="e-icone" aria-hidden="true">' + F.esc(sorte(r.sorte).icone) + '</span><div><i>' + t(quand(r)) + (r.lieu ? ' · ' + t(r.lieu) : '') + '</i><b>' + t(r.titre) + '</b>' + (r.texte ? '<span>' + t(r.texte) + '</span>' : '') + '</div>' +
        '<a class="e-viens" href="ensemble.html?rdv=' + encodeURIComponent('Je viens : ' + r.titre + ', ' + quand(r) + '.') + '#demande">Je viens<span class="f-cache"> : ' + t(r.titre) + '</span></a></li>';
    }).join('') + '</ul>';
  }
  function projets(l) {
    function pas(nom, x) { return x ? '<p><b>' + nom + '</b> ' + t(x) + '</p>' : ''; }
    return '<ul class="e-cartes e-projets">' + l.map(function (p) {
      return '<li>' + (p.image && p.image.chemin ? '<img src="' + F.esc(p.image.chemin) + '" alt="' + F.esc(p.image.alt || '') + '" loading="lazy">' : '<span class="e-icone" aria-hidden="true">' + F.esc(p.icone || '🛠️') + '</span>') +
        '<h3>' + t(p.titre) + '</h3><i>' + t([p.equipe, p.etat, p.date ? jour(p.date) : ''].filter(Boolean).join(' · ')) + '</i>' +
        pas('Le besoin.', p.besoin) + pas('Ce qu’on a construit.', p.fait) + pas('Ce que ça donne.', p.bilan) + lien(p.lien) + '</li>';
    }).join('') + '</ul>';
  }
  global.FormationVie = { t: t, liste: liste, aVenir: aVenir, jour: jour, sorte: sorte, dates: dates, projets: projets, lien: lien, vide: vide };
})(window);
