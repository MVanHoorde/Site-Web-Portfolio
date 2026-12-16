/* Rendu du comparatif « Quelle IA pour quoi ? » (donnees/quelle-ia.js)
 * dans la page quelle-ia.html : FormationQuelleIA.monter(el) pose ce qui
 * compte avant de choisir, les besoins, les cartes des outils, l'avis de
 * Loïc, les règles et les sources. */
(function (global) {
  'use strict';
  function D() { return global.FORMATION_QUELLE_IA || { besoins: [], outils: [], regles: { liste: [] }, sources: [] }; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ligne(icone, titre, texte) {
    return texte ? '<li><span aria-hidden="true">' + icone + '</span><div><b>' + titre + '</b> ' + esc(texte) + '</div></li>' : '';
  }
  function carte(o) {
    return '<details class="q-outil" id="q-' + esc(o.id) + '">' +
      '<summary><span class="q-icone" aria-hidden="true">' + esc(o.icone) + '</span>' +
        '<span class="q-noms"><b>' + esc(o.nom) + (o.devenu ? ' <i>devenu ' + esc(o.devenu) + '</i>' : '') + '</b><span>' + esc(o.moi) + '</span></span>' +
        '<span class="q-plus" aria-hidden="true">+</span></summary>' +
      '<ul class="q-faits">' +
        ligne('👍', 'Son point fort :', o.fort) + ligne('👎', 'Sa limite :', o.limite) +
        ligne('🎂', 'Âge :', o.age) + ligne('⚙️', 'Vos échanges :', o.entrainement) + ligne('🏢', 'Société :', o.societe) +
      '</ul>' +
      (o.lien ? '<a class="q-lien" href="' + esc(o.lien) + '" target="_blank" rel="noopener noreferrer">Ouvrir ' + esc(o.nom) + ' <span aria-hidden="true">↗</span></a>' : '') +
    '</details>';
  }
  function intro(x) {
    if (!x) return '';
    return '<section class="q-intro"><p class="q-intro-phrase">' + esc(x.phrase) + '</p><ul>' + x.points.map(function (p) {
      return '<li><span aria-hidden="true">' + esc(p.icone) + '</span><div><b>' + esc(p.titre) + '</b>' + esc(p.texte) + '</div></li>';
    }).join('') + '</ul></section>';
  }
  function liste(l) { return '<ul>' + l.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>'; }
  function monter(el) {
    var d = D();
    el.innerHTML = '<div class="q-page">' + intro(d.intro) +
      '<h2 class="q-h">Un besoin, un outil</h2>' +
      '<ul class="q-besoins">' + d.besoins.map(function (b) {
        var corps = '<span class="q-icone" aria-hidden="true">' + esc(b.icone) + '</span><span><i>' + esc(b.besoin) + '</i><b>' + esc(b.outil) + '</b></span>';
        return '<li>' + (b.id ? '<button type="button" data-outil="' + esc(b.id) + '">' + corps + '</button>' : '<div class="q-aucune">' + corps + '</div>') + '</li>';
      }).join('') + '</ul>' +
      avis(d.avis) +
      '<h2 class="q-h">Chaque outil en bref</h2><div class="q-outils">' + d.outils.map(carte).join('') + '</div>' +
      '<section class="q-regles"><h2>' + esc(d.regles.titre) + '</h2><ul>' + d.regles.liste.map(function (r) {
        return '<li><span aria-hidden="true">' + esc(r.icone) + '</span> ' + esc(r.texte) + '</li>';
      }).join('') + '</ul><p>' + esc(d.regles.source) + '</p></section>' +
      '<details class="q-sources"><summary>Les sources, lues le ' + esc(d.lu) + '</summary><ul>' + d.sources.map(function (s) {
        return '<li><a href="' + esc(s.u) + '" target="_blank" rel="noopener noreferrer">' + esc(s.t) + '</a></li>';
      }).join('') + '</ul></details>' +
    '</div>';
    function clic(e) {
      var b = e.target.closest ? e.target.closest('[data-outil]') : null;
      if (!b) return;
      var c = el.querySelector('#q-' + b.getAttribute('data-outil'));
      if (!c) return;
      c.open = true;
      c.scrollIntoView({ block: 'start', behavior: global.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      c.querySelector('summary').focus({ preventScroll: true });
    }
    el.addEventListener('click', clic);
    return function () { el.removeEventListener('click', clic); };
  }
  function avis(a) {
    if (!a) return '';
    return '<section class="q-avis"><h2>' + esc(a.titre) + '</h2><div>' +
      '<div class="q-moi"><h3><span aria-hidden="true">👍</span> ' + esc(a.moiTitre) + '</h3>' + liste(a.moi) + '</div>' +
      '<div class="q-reserves"><h3><span aria-hidden="true">👎</span> ' + esc(a.reservesTitre) + '</h3>' + liste(a.reserves) + '</div>' +
      '<div class="q-tests"><h3><span aria-hidden="true">📏</span> ' + esc(a.testsTitre) + '</h3><ul>' + a.tests.map(function (t) { return '<li><b>' + esc(t.valeur) + '</b> ' + esc(t.texte) + '</li>'; }).join('') + '</ul></div>' +
      '</div><p>' + esc(a.chute) + ' <small>' + esc(a.petit) + '</small></p></section>';
  }
  global.FormationQuelleIA = { donnees: D, monter: monter, esc: esc };
})(window);
