/* ============================================================
 *  exemples.js — la relecture avant la séance : « les fiches sont en
 *  travaux, en voici quelques-unes ».
 *
 *  Ne fait RIEN sans ?relecture=1 dans l'adresse. Avec lui, la séance et
 *  le hub ne proposent que les fiches de la liste EXEMPLES, et disent
 *  partout que les autres sont en travaux. La séance transmet le paramètre
 *  à ses pages (Seance.parametresCommuns) et au hub (etapes/balade.js) ;
 *  le hub le garde dans l'onglet (sessionStorage), ?relecture=0 l'oublie.
 *
 *  Chargé avant assets/formation.js (hub) et seance/assets/seance.js.
 *  window.FORMATION_RELECTURE = null, ou { exemples, message, trier(D) }.
 * ============================================================ */
(function (w) {
  'use strict';
  var EXEMPLES = ['01', '21', '26', '29', '33', '39'];
  var CLE = 'formation.relecture', oui = false;
  var v = new URLSearchParams(w.location.search).get('relecture');
  var seance = /\/seance\/[^/]*$/.test(w.location.pathname);
  try {
    if (v === '1') { oui = true; if (!seance) w.sessionStorage.setItem(CLE, '1'); }
    else if (v !== null) w.sessionStorage.removeItem(CLE);
    else oui = !seance && w.sessionStorage.getItem(CLE) === '1';
  } catch (e) { oui = v === '1'; }
  w.FORMATION_RELECTURE = !oui ? null : {
    exemples: EXEMPLES,
    message: 'Les fiches sont en travaux. En voici ' + EXEMPLES.length + ', pour vous faire une idée : les autres arrivent.',
    /* ne garde que les exemples ; « total » se souvient du vrai nombre */
    trier: function (D) {
      if (!D || D.total) return D;
      D.total = D.fiches.length;
      D.fiches = D.fiches.filter(function (f) { return EXEMPLES.indexOf(f.id) >= 0; });
      return D;
    }
  };
})(window);
