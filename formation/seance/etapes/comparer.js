/* « Quelle IA pour quoi ? », à l'écran pendant la balade.
 * Contenu : ../donnees/quelle-ia.js (celui de la page quelle-ia.html).
 * Trois écrans que le conducteur ouvre à la demande depuis la balade
 * (etapes/balade.js) : un besoin, un outil ; pourquoi lui utilise Claude ;
 * les règles avant de commencer.
 *   window.SeanceQuelleIA = { noms: [...], ecran(i) → HTML } */
(function () {
  'use strict';
  if (!window.FormationQuelleIA) return;
  var Q = window.FormationQuelleIA, esc = Q.esc;
  function ecran(i) {
    var d = Q.donnees();
    if (!i) {
      return '<h2 class="s-cmp-titre">' + esc(d.titre) + '</h2><ul class="s-cmp-besoins">' + d.besoins.map(function (b, j) {
        return '<li class="' + (b.id ? '' : 's-cmp-non') + '" style="--j:' + j + '"><span class="s-cmp-icone" aria-hidden="true">' + esc(b.icone) + '</span>' +
          '<div><i>' + esc(b.besoin) + '</i><b>' + esc(b.outil) + '</b><span>' + esc(b.sous) + '</span></div></li>';
      }).join('') + '</ul>';
    }
    if (i === 1) {
      var a = d.avis;
      function lignes(l, k) { return l.map(function (m, j) { return '<p style="--j:' + (k + j) + '">' + esc(m) + '</p>'; }).join(''); }
      return '<h2 class="s-cmp-titre">' + esc(a.titre) + '</h2><div class="s-cmp-avis">' +
        '<section class="s-cmp-moi"><h3><span aria-hidden="true">👍</span> ' + esc(a.moiTitre) + '</h3>' + lignes(a.moi, 0) + '</section>' +
        '<section class="s-cmp-moi s-cmp-reserves"><h3><span aria-hidden="true">👎</span> ' + esc(a.reservesTitre) + '</h3>' + lignes(a.reserves, 3) + '</section></div>' +
        '<p class="s-cmp-chute">' + esc(d.intro.phrase) + '</p>';
    }
    return '<h2 class="s-cmp-titre">' + esc(d.regles.titre) + '</h2><ol class="s-cmp-regles">' + d.regles.liste.map(function (r, j) {
      return '<li style="--j:' + j + '"><span aria-hidden="true">' + esc(r.icone) + '</span>' + esc(r.texte) + '</li>';
    }).join('') + '</ol><p class="s-cmp-petit">' + esc(d.regles.source) + '</p>';
  }

  window.SeanceQuelleIA = {
    noms: ['Un besoin, un outil', 'Pourquoi Claude', 'Avant de commencer'],
    ecran: function (i) { return '<div class="s-cmp"><div class="s-cmp-scene">' + ecran(i) + '</div></div>'; }
  };
})();
