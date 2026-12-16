/* ============================================================
 *  stockage-demo.js — démo 10 (livret CFA)
 *
 *  Le vrai script du livret, assets/js/cfa-livret.js, est chargé TEL
 *  QUEL. Sans compte, il garde le travail de l'apprenti dans le
 *  localStorage de l'appareil, sous des clés « cfa-… ».
 *
 *  Or la démo vit sur la même origine que le vrai livret : laissées
 *  telles quelles, ses clés atterriraient dans le livret de la tablette
 *  (fiche 4 cochée, cases remplies), et seraient même remontées dans le
 *  compte d'un apprenti qui se connecterait ensuite sur cet appareil
 *  (reprendreTravailLocal, dans cfa-livret.js).
 *
 *  Ce fichier remplace donc localStorage, pour cette page seulement,
 *  par un faux stockage branché sur la mémoire de la démo (Demo.lire /
 *  Demo.ecrire : sessionStorage préfixé, effacé à la fermeture de
 *  l'onglet). Puis il charge le vrai script — et SEULEMENT si le
 *  remplacement a pris. S'il n'a pas pris, le script n'est pas chargé :
 *  la page reste utilisable (on peut écrire dans les cases), sans barre
 *  de symboles ni compteur, exactement comme le vrai livret quand son
 *  JavaScript ne tourne pas.
 *
 *  À charger APRÈS demo.js.
 * ============================================================ */
(function (global) {
  'use strict';
  var CLE = 'stockage';                 /* une seule entrée Demo : { cle: valeur } */
  var aPropre = Object.prototype.hasOwnProperty;

  function carte() {
    var c = global.Demo ? global.Demo.lire(CLE, {}) : {};
    return (c && typeof c === 'object') ? c : {};
  }
  function poser(c) { if (global.Demo) global.Demo.ecrire(CLE, c); }

  /* Même interface que localStorage, pour ce qu'en utilise cfa-livret.js :
     getItem, setItem, removeItem, key, length. */
  var faux = {
    getItem: function (k) { var c = carte(); return aPropre.call(c, k) ? c[k] : null; },
    setItem: function (k, v) { var c = carte(); c[String(k)] = String(v); poser(c); },
    removeItem: function (k) { var c = carte(); delete c[k]; poser(c); },
    key: function (i) { var t = Object.keys(carte()); return i >= 0 && i < t.length ? t[i] : null; },
    clear: function () { poser({}); }
  };
  Object.defineProperty(faux, 'length', { get: function () { return Object.keys(carte()).length; } });

  var detourne = false;
  try {
    Object.defineProperty(global, 'localStorage', { configurable: true, enumerable: true, get: function () { return faux; } });
    detourne = (global.localStorage === faux);
  } catch (e) { detourne = false; }

  global.DemoStockage = {
    detourne: detourne,
    /* Numéros des fiches déclarées faites (clé cfa-oNN = '1'), comme les
       compte majCompteur() dans cfa-livret.js. */
    fichesCochees: function () {
      var c = carte(), t = [];
      Object.keys(c).forEach(function (k) {
        var m = /^cfa-o(\d\d)$/.exec(k);
        if (m && c[k] === '1') t.push(m[1]);
      });
      return t.sort();
    },
    /* Charge le vrai script, à la condition que localStorage soit bien
       détourné. Appelé en fin de page. */
    charger: function (url) {
      if (!detourne) {
        if (global.console) console.warn('[démo] stockage non détourné : le script du livret n’est pas chargé.');
        return;
      }
      var s = document.createElement('script');
      s.src = url;
      document.body.appendChild(s);
    }
  };
})(window);
