/* ============================================================
 *  profils.js — le petit questionnaire de la balade (séance du
 *  18/12) et la règle qui en tire une proximité par fiche.
 *
 *  Chargé par les pages de la séance (tablette, projection) et
 *  par le hub (decouvrir.html). Ne dépend de rien.
 *
 *  Un profil = une lettre, une à quatre lettres, un chiffre (ex. « la2 »,
 *  « lde2 » pour deux besoins ; l'ordre est celui des touches) :
 *    1. qui      c l p b v a
 *    2. besoin   une lettre par porte de cadre.json, jusqu'à MAX_BESOINS
 *    3. ia       0 1 2 3
 *  Il voyage dans l'adresse (decouvrir.html?profil=la2) et dans
 *  sessionStorage['formation.profil'] : rien d'identifiant.
 * ============================================================ */
(function (global) {
  'use strict';

  var QUESTIONS = [
    { id: 'qui', titre: 'Vous êtes…', choix: [
      { code: 'l', icone: '🎓', libelle: 'Enseignant en lycée',      poles: { '2nde': 2, '1re': 2, 'tle': 2, 'equipes': 1 } },
      { code: 'p', icone: '🛠️', libelle: 'Enseignant en lycée pro',  poles: { 'cfa': 2, '2nde': 1, 'equipes': 1 } },
      { code: 'b', icone: '🏭', libelle: 'En CFA ou en BTS',         poles: { 'cfa': 3, 'equipes': 1 } },
      { code: 'c', icone: '🏫', libelle: 'Enseignant en collège',    poles: { '2nde': 1, 'equipes': 1 } },
      { code: 'v', icone: '🧭', libelle: 'À la vie scolaire',        poles: { 'vie-scolaire': 3, 'equipes': 1 } },
      { code: 'a', icone: '✨', libelle: 'Autre',                    poles: { 'equipes': 1 } }
    ] },
    { id: 'besoin', titre: 'Ce qui vous ferait le plus de bien', plusieurs: true, choix: [
      { code: 'a', icone: '🎬', libelle: 'Faire réagir la classe',      porte: 'animer' },
      { code: 'c', icone: '✍️', libelle: 'Mieux corriger',              porte: 'corriger' },
      { code: 's', icone: '🧭', libelle: 'Voir où en est chacun',       porte: 'suivre' },
      { code: 'd', icone: '🧩', libelle: 'Différencier',                porte: 'adapter' },
      { code: 'm', icone: '🤝', libelle: 'Faire réviser',               porte: 'accompagner' },
      { code: 'j', icone: '🎲', libelle: 'Jouer, sans perdre l’exigence', porte: 'ludifier' },
      { code: 'q', icone: '👥', libelle: 'Travailler en équipe',        porte: 'cocreer' },
      { code: 'e', icone: '📚', libelle: 'Créer un cours en ligne',     porte: 'enseigner' },
      { code: 'x', icone: '🧪', libelle: 'Manipuler, simuler',          porte: 'experimenter' },
      { code: 'k', icone: '🔧', libelle: 'Voir comment c’est fait',     porte: 'coulisses' }
    ] },
    { id: 'ia', titre: 'L’IA et vous', choix: [
      { code: '0', icone: '🌱', libelle: 'Jamais essayé' },
      { code: '1', icone: '👀', libelle: 'Curieux' },
      { code: '2', icone: '🙂', libelle: 'Un peu' },
      { code: '3', icone: '🚀', libelle: 'Beaucoup' }
    ] }
  ];

  var CLE = 'formation.profil', MAX_BESOINS = 4;

  function choix(q, code) {
    var l = QUESTIONS[q].choix;
    for (var i = 0; i < l.length; i++) if (l[i].code === code) return l[i];
    return null;
  }

  /* 'lde2' → { qui, besoins: [d, e], besoin, ia } (les objets de choix), ou
     null ; « besoin » réunit les libellés, pour les écrans qui n'en lisent qu'un */
  function decoder(code) {
    code = String(code || '').trim().toLowerCase();
    var m = code.match(/^([a-z])([a-z]{1,4})([0-9])$/); if (!m) return null;
    var q = choix(0, m[1]), i = choix(2, m[3]), vus = {}, bs = [];
    for (var k = 0; k < m[2].length; k++) {
      var b = choix(1, m[2][k]); if (!b) return null;
      if (!vus[b.code]) { vus[b.code] = 1; bs.push(b); }
    }
    if (!q || !i) return null;
    return { code: code, qui: q, besoins: bs, ia: i,
      besoin: bs.length === 1 ? bs[0] : { code: m[2], porte: bs[0].porte, icone: bs.map(function (x) { return x.icone; }).join(' '), libelle: bs.map(function (x) { return x.libelle; }).join(' + ') } };
  }
  function coder(qui, besoin, ia) {
    var c = String(qui || '') + (Array.isArray(besoin) ? besoin.slice(0, MAX_BESOINS).join('') : String(besoin || '')) + String(ia == null ? '' : ia);
    return decoder(c) ? c : null;
  }
  /* les besoins du profil auxquels une fiche répond */
  function criteres(p, f) {
    return (p && p.besoins || []).filter(function (b) { return (f && f.portes || []).indexOf(b.porte) >= 0; });
  }

  /* La règle :
     - la porte choisie : 4 si c'est la porte principale de la fiche, 3 si elle en est une autre ;
       plusieurs besoins : la meilleure des portes, et +2 par autre besoin couvert ;
     - le public : le meilleur poids de pôle de la fiche (0 à 3) ;
     - l'IA : peu ou pas d'usage → +1 aux fiches avec une démo à manipuler ;
       beaucoup → +1 aux coulisses ;
     - un coup de cœur de Loïc départage : +0,5. */
  function score(p, f, cdc) {
    if (!p || !f) return 0;
    var s = 0, portes = f.portes || [], poles = f.poles || [];
    var oui = criteres(p, f);
    if (oui.length) s += (oui.some(function (b) { return portes[0] === b.porte; }) ? 4 : 3) + 2 * (oui.length - 1);
    var best = 0;
    for (var i = 0; i < poles.length; i++) best = Math.max(best, p.qui.poles[poles[i]] || 0);
    s += best;
    var t = (f.demo && f.demo.type) || 'aucune';
    if ((p.ia.code === '0' || p.ia.code === '1') && t !== 'aucune' && !(f.demo && f.demo.absente)) s += 1;
    if (p.ia.code === '3' && portes.indexOf('coulisses') >= 0) s += 1;
    if (cdc && cdc[f.id]) s += 0.5;
    return s;
  }

  function coupsDeCoeur() {
    var m = {};
    (global.FORMATION_COUPS_DE_COEUR || []).forEach(function (c) { if (c && c.id) m[String(c.id)] = c; });
    return m;
  }

  /* Les fiches triées par proximité, chacune avec son niveau :
     3 = « Pour vous » (les 5 premières), 2 = proche (les 6 suivantes),
     1 = un peu (le reste, score d'au moins 2), 0 = rien. */
  function classer(p, fiches) {
    var cdc = coupsDeCoeur();
    var l = (fiches || []).map(function (f, i) { return { f: f, s: score(p, f, cdc), i: i }; });
    l.sort(function (a, b) { return (b.s - a.s) || (a.i - b.i); });
    return l.map(function (x, rang) {
      var n = 0;
      if (x.s >= 3) n = rang < 5 ? 3 : rang < 11 ? 2 : 1;
      else if (x.s >= 2) n = rang < 11 ? 2 : 1;
      return { id: x.f.id, fiche: x.f, score: x.s, niveau: n };
    });
  }
  function niveaux(p, fiches) {
    var m = {};
    classer(p, fiches).forEach(function (x) { m[x.id] = x.niveau; });
    return m;
  }
  /* les n premières à voir ; avec plusieurs besoins, chacun a au moins la sienne */
  function balade(p, fiches, n) {
    n = n || 5;
    var tri = classer(p, fiches).filter(function (x) { return x.niveau > 0; }), l = tri.slice(0, n).map(function (x) { return x.fiche; });
    if (!p.besoins || p.besoins.length < 2) return l;
    p.besoins.slice(0, n).forEach(function (b) {
      function va(f) { return (f.portes || []).indexOf(b.porte) >= 0; }
      if (l.some(va)) return;
      var f = tri.map(function (x) { return x.fiche; }).filter(va)[0]; if (!f) return;
      for (var i = l.length - 1; i > 0; i--) {     // la place de la dernière qui ne prive aucun autre besoin
        var sans = l.slice(0, i).concat(l.slice(i + 1));
        if (criteres(p, l[i]).every(function (c) { return sans.some(function (g) { return (g.portes || []).indexOf(c.porte) >= 0; }); })) { l = sans.concat(f); return; }
      }
    });
    return l;
  }

  /* sessionStorage : le profil suit le collègue d'une page à l'autre de l'onglet */
  function lire() {
    try { return decoder(global.sessionStorage.getItem(CLE)); } catch (e) { return null; }
  }
  function garder(code) {
    try { if (code) global.sessionStorage.setItem(CLE, code); else global.sessionStorage.removeItem(CLE); } catch (e) {}
  }
  function resume(p) {
    return p ? p.qui.libelle + ' · ' + p.besoin.libelle + ' · IA : ' + p.ia.libelle.toLowerCase() : '';
  }

  global.FORMATION_PROFILS = {
    questions: QUESTIONS, cle: CLE, MAX_BESOINS: MAX_BESOINS, criteres: criteres,
    coder: coder, decoder: decoder, score: score, classer: classer,
    niveaux: niveaux, balade: balade, lire: lire, garder: garder, resume: resume
  };
})(window);
