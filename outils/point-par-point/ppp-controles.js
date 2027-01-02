/* ============================================================
 *  ppp-controles.js — ce que la machine sait contrôler dans une copie
 *  ------------------------------------------------------------
 *  Chargé par la page de correction seulement (et par le banc d'essai).
 *  Un contrôle par élément du barème : (état) → [{ t, ok }]. C'est une aide :
 *  les points restent ceux que le professeur valide.
 * ============================================================ */
(function (global) {
  'use strict';
  var N = global.PPP_NOMBRE, FUSEE = global.PPP_FUSEE, CANON = global.PPP_CANON;
  function c(e, k) { return N((e.champs || {})[k]); }
  function v(x, n) { return x.toFixed(n).replace('.', ','); }

  /* écart entre un pointage et le tableau 1, en km */
  function ecartsFusee(d) {
    if (!d || !d.mesures) return null;
    var m = 0, n = 0;
    d.mesures.forEach(function (p, i) {
      if (!p) return;
      n++; m = Math.max(m, Math.hypot(p.x - FUSEE.x[i], p.z - FUSEE.z[i]));
    });
    return { n: n, max: m };
  }
  function fleche(d, i, j) {
    var f = d && d.fleches && d.fleches['v' + i + j];
    if (!f) return [{ t: 'Flèche v' + i + '→' + j + ' tracée', ok: false }];
    var a = CANON.position(i), b = CANON.position(j);
    var dep = Math.hypot(f.a.x - a.x, f.a.z - a.z);
    /* juste si la flèche suit le déplacement (le cours) ou la tangente (Loïc, 02/01/2027) */
    var g = Math.atan2(f.b.z - f.a.z, f.b.x - f.a.x) * 180 / Math.PI, t = CANON.angle * Math.PI / 180;
    var sens = [Math.atan2(b.z - a.z, b.x - a.x), Math.atan2(CANON.v0 * Math.sin(t) - CANON.g * i * CANON.dt, CANON.v0 * Math.cos(t))].map(function (r) { return Math.abs(g - r * 180 / Math.PI); });
    var ang = Math.min(sens[0], sens[1]);
    var l = Math.hypot(f.b.x - f.a.x, f.b.z - f.a.z) / CANON.cm, att = 2 * CANON.distance(i, j) / CANON.dt / 10;
    return [
      { t: 'v' + i + '→' + j + ' part de M' + i, ok: dep < 0.2 },
      { t: 'direction et sens : ' + (sens[0] <= sens[1] ? 'parallèle à M' + i + 'M' + j : 'tangente en M' + i) + ' (écart ' + v(ang, 0) + '°)', ok: ang < 6 },
      { t: 'longueur ' + v(l, 1) + ' cm (attendu ' + v(att, 1) + ' cm)', ok: Math.abs(l - att) <= 0.25 }
    ];
  }

  global.PPP_CONTROLES = {
    'pc-tp6': {
      photo1: function (e) {
        var d = e.photos && e.photos.photo1 && e.photos.photo1.donnees, r = ecartsFusee(d);
        if (!r) return [{ t: 'Pointage enregistré', ok: false }];
        return [{ t: r.n + ' positions pointées sur 8', ok: r.n === 8 },
                { t: 'plus grand écart au tableau 1 : ' + v(r.max, 3) + ' km', ok: r.max <= 0.08 }];
      }
    },
    'pc-tp7': {
      photo1: function (e) {
        var d = e.photos && e.photos.photo1 && e.photos.photo1.donnees;
        if (!d) return [{ t: 'Tir enregistré', ok: false }];
        return [{ t: 'hauteur ' + d.h + ' m', ok: d.h === CANON.h }, { t: 'angle ' + d.angle + '°', ok: d.angle === CANON.angle },
                { t: 'vitesse initiale ' + d.v0 + ' m/s', ok: d.v0 === CANON.v0 }];
      },
      q1: function (e) {
        return [[3, 4], [6, 7]].map(function (p) {
          var att = CANON.distance(p[0], p[1]), x = c(e, 'm' + p[0] + p[1]);
          return { t: 'M' + p[0] + 'M' + p[1] + ' = ' + (x === null ? '?' : v(x, 2)) + ' m (calcul : ' + v(att, 2) + ' m)', ok: x !== null && Math.abs(x - att) <= 0.06 };
        });
      },
      q2: function (e) {
        return [[3, 4], [6, 7]].map(function (p) {
          var d = c(e, 'm' + p[0] + p[1]), x = c(e, 'v' + p[0] + p[1]);
          return { t: 'v' + p[0] + '→' + p[1] + ' = ' + (x === null ? '?' : v(x, 1)) + ' m·s⁻¹' + (d === null ? '' : ' (avec sa mesure : ' + v(d / CANON.dt, 1) + ')'),
                   ok: x !== null && d !== null && Math.abs(x - d / CANON.dt) <= 0.6 };
        });
      },
      q3: function (e) {
        return [[3, 4], [6, 7]].map(function (p) {
          var w = c(e, 'v' + p[0] + p[1]), x = c(e, 'l' + p[0] + p[1]);
          return { t: 'flèche v' + p[0] + '→' + p[1] + ' : ' + (x === null ? '?' : v(x, 1)) + ' cm' + (w === null ? '' : ' (avec sa vitesse : ' + v(w / 5, 1) + ')'),
                   ok: x !== null && w !== null && Math.abs(x - w / 5) <= 0.11 };
        });
      },
      q4: function (e) {
        var d = e.photos && e.photos.photo2 && e.photos.photo2.donnees;
        return fleche(d, 3, 4).concat(fleche(d, 6, 7));
      },
      q6: function (e) { return [{ t: 'répond « ' + ((e.champs || {}).q6c || '?') + ' »', ok: (e.champs || {}).q6c === 'non' }]; },
      f1: function (e) {
        var d = e.photos && e.photos.photo3 && e.photos.photo3.donnees, f = d && d.fleches && d.fleches.p;
        if (!f) return [{ t: 'Force tracée', ok: false }];
        var p = CANON.position(10), ang = Math.abs(Math.atan2(f.b.x - f.a.x, f.a.z - f.b.z)) * 180 / Math.PI;
        return [{ t: 'part du boulet (M10)', ok: Math.hypot(f.a.x - p.x, f.a.z - p.z) < 0.25 },
                { t: 'à peu près verticale, vers le bas (écart ' + v(ang, 0) + '°)', ok: ang < 10 }];
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
