/* ============================================================
 *  volets.js — les fiches à onglets, et l'avancement de la relecture.
 *  Chargé après formation.js par decouvrir.html, fiche.html et
 *  coulisses.html. N'affiche rien de lui-même.
 *
 *  Une fiche réunit parfois plusieurs réalisations : fiche.volets, un
 *  par onglet, chacun avec son numéro, sa démo, son récit et ses liens
 *  (donnees/regroupements.json, assemblé dans donnees/fiches.js). Une
 *  fiche sans volets est son propre et unique volet.
 *
 *  Adresses : fiche.html?f=13 ouvre la fiche 06 sur l'onglet de la
 *  réalisation 13. Quand l'onglet d'ouverture n'a pas le numéro de la
 *  fiche (18, 39), l'onglet de même numéro s'adresse par &volet=39.
 *
 *  window.FormationVolets :
 *    liste(f) · trouver(f, adresse) · adresse(f, volet) · manquants(f)
 *    nomDe(id) → « fiche 34, « En lot » » pour un renvoi dans un texte
 *    relues.a(id) · relues.poser(id, oui) · relues.nombre() · relues.suivante(id)
 *  Les relues de Loïc restent dans son navigateur
 *  (localStorage 'formation.relues' : { "01": "2026-12-15" }).
 * ============================================================ */
(function (global) {
  'use strict';
  var F = global.Formation;
  if (!F) return;
  var D = F.donnees;

  function deux(id) { return String(id == null ? '' : id).trim().padStart(2, '0'); }
  function liste(f) { return f && f.volets && f.volets.length ? f.volets : [f]; }
  function rang(f, id) {
    var l = liste(f);
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return i;
    return -1;
  }
  /* q : URLSearchParams. Le rang de l'onglet à ouvrir. */
  function trouver(f, q) {
    var i = rang(f, deux(q.get('volet')));
    if (i >= 0) return i;
    var n = deux(q.get('f'));
    return n === f.id ? 0 : Math.max(0, rang(f, n));
  }
  function adresse(f, v) {
    if (v.id === f.id && liste(f)[0] !== v) return 'fiche.html?f=' + f.id + '&volet=' + v.id;
    return 'fiche.html?f=' + (liste(f)[0] === v ? f.id : v.id);
  }
  function manquants(f) {
    var m = [];
    liste(f).forEach(function (v) {
      F.manquants(v).forEach(function (x) { m.push(f.volets ? v.id + ' ' + x : x); });
    });
    return m;
  }
  function nomDe(id) {
    id = deux(id);
    var f = F.fiche(id); if (!f) return '';
    var v = liste(f)[rang(f, id)];
    return 'fiche ' + f.id + (f.volets && v ? ', « ' + v.onglet + ' »' : '');
  }

  /* ---------- la relecture de Loïc ---------- */
  function lues() { var t = F.lireLS('relues', {}); return t && typeof t === 'object' && !Array.isArray(t) ? t : {}; }
  var relues = {
    a: function (id) { return !!lues()[id]; },
    poser: function (id, oui) {
      var t = lues();
      if (oui) t[id] = t[id] || new Date().toISOString().slice(0, 10); else delete t[id];
      F.ecrireLS('relues', t);
    },
    nombre: function () { var t = lues(); return D.fiches.filter(function (f) { return t[f.id]; }).length; },
    /* la prochaine fiche à relire après celle-ci, en reprenant au début */
    suivante: function (id) {
      var t = lues(), l = D.fiches, i = l.map(function (f) { return f.id; }).indexOf(id);
      for (var k = 1; k <= l.length; k++) { var f = l[(i + k) % l.length]; if (f.id !== id && !t[f.id]) return f; }
      return null;
    }
  };

  /* Une remarque écrite sur une réalisation réunie suit sa fiche. */
  (function rattacher() {
    var t = F.remarques.toutes(), change = false;
    Object.keys(t).forEach(function (id) {
      var n = F.numero(id), r = t[id];
      if (n === id || !F.fiche(id) || !r) return;
      var ici = t[n] || { verdict: '', texte: '' };
      var ajout = [r.verdict, r.texte].filter(Boolean).join(' : ');
      if (ajout) ici.texte = (ici.texte ? ici.texte + '\n\n' : '') + '[' + id + '] ' + ajout;
      t[n] = ici; delete t[id]; change = true;
    });
    if (change) F.ecrireLS('remarques', t);
  })();

  global.FormationVolets = { liste: liste, trouver: trouver, adresse: adresse, manquants: manquants, nomDe: nomDe, relues: relues };
})(window);
