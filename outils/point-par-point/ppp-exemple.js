/* ============================================================
 *  ppp-exemple.js — l'exemple, toujours le même : un lancer de balle
 *  ------------------------------------------------------------
 *  Demande de Loïc (02/01/2027) : un seul exemple, du repère jusqu'à
 *  Python, avec la même forme que le travail sur la fusée (tableau,
 *  deux premières positions identiques, vecteur vers la position prévue).
 *    · <div class="exemple" data-exemple="positions|…"> dans les gabarits :
 *      l'en-tête « Exemple » est ajouté ici, et le dessin s'il est demandé ;
 *    · PPP.montrerExemple('origine' | 'echelle') : la fenêtre proposée par
 *      la scène de la fusée après plusieurs essais manqués.
 *  Les valeurs viennent de PPP_BALLE : ne pas les réécrire ailleurs qu'ici
 *  et dans les programmes montrés (index.html) ; le banc compare les deux.
 *
 *  Un seul personnage, le lanceur : un second, à droite, passait pour le
 *  public de la fusée (Loïc, 02/01/2027).
 *
 *  PICTOGRAMMES, du domaine public : le lanceur est « Handball pictogram »
 *  (Thadius856, Parutakupiu) ; le public de la fusée, « Man and woman icon »
 *  (AIGA), rendus symétriques. Wikimedia Commons.
 * ============================================================ */
(function (global) {
  'use strict';
  var PPP = global.PPP, el = PPP.el, V = PPP.virgule;

  /* v0 : 3 m/s vers l'avant, 5 m/s vers le haut, lâchée à t = 0,2 s */
  var BALLE = global.PPP_BALLE = {
    t: [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2],
    x: [0, 0, 0.6, 1.2, 1.8, 2.4, 3.0],
    z: [0, 0, 0.80, 1.22, 1.23, 0.86, 0.10]
  };

  /* y vers le haut, pieds vers y = 12, tête vers y = 462 ; milieu : x = m */
  PPP.PICTOS = {
    homme: { m: 320.5, tete: [320.5, 430.7, 37.2], corps: 'M407 219v115c0 24-19 49-48 49h-77c-29 0-48-25-48-49V219c0-22 32-22 32 0v106h8V34c0-31 43-30 43 0v169h6V34c1-30 44-31 44 0v291h8V219c0-22 32-22 32 0z' },
    femme: { m: 114.1, tete: [114.1, 421.3, 36.3], corps: 'M109.1 154.8V28.6c-.2-22.9-34.3-22.9-34.6 0v126.2H29.8l48 168.7H70L42.1 227.4C35 206.2 6.3 214.8 13 237.5l31.3 103.9c3.6 11.9 18.6 33 44.7 33.5h50.3c26-.5 41-21.6 44.7-33.5l31.2-103.9c6.8-22.7-22-31.3-29-10.1l-27.9 96.1h-8.9l49.1-168.7h-45.8V28.6c.4-22.9-33.6-22.8-33.5 0v126.2z' }
  };
  var LANCEUR = '<circle cx="195.9" cy="68.5" r="21.5"/><path d="M64.8 284.9c16.9-32.7 35.6-64.3 58.2-93.5a198.6 198.6 0 0 1 25.7-27.1 12.8 12.8 0 0 1 18 1.4c4.5 5.2 3.7 12.3-.3 17.3a153 153 0 0 1-10.6 14.1c-10.7 13.1-24.3 26.3-36.1 38.7-11.7 12.1-26.2 27.2-38.1 38.9-4.3 4.1-8.9 8.7-13.4 12.6a2.1 2.1 0 0 1-3.4-2.4z"/><path d="M85.1 190.3c7.3-15.1 16.9-29.8 29.8-40.6 3-2.5 7.6-4.6 11.2-6.4 13.6-6.3 25.1 11.5 13.9 21.3-13.7 11.7-25.4 25.2-36.3 39.5-9.9 11.5-26.3-.9-18.6-13.8z"/><path d="M140.6 90.6c-13.2-7.4-31.1-20.9-32.3-37.3-.4-13.6 11.6-23 21.3-30.4 3-2.3 6.1-4.4 9.3-6.5a1.5 1.5 0 0 1 2 2.1c-5.1 7.6-20.7 24.3-17.7 33.2 2.3 4.7 6.7 7.3 11.1 10.5 5.4 3.8 11.5 7.6 17.1 12.3 8.8 7.5-.5 21.4-10.8 16.1z"/><path d="M242.5 143.1c-1-12.8-17.3-28.1-26.9-35.8-9.9-7.2-22.3 5.6-14.4 15.3 7.2 8.9 16.7 14.7 23.9 23-1.5 2.9-4.3 4.9-6.7 7-5.7 4.7-21.4 14.9-27.6 19.3a1.6 1.6 0 0 0 1.4 2.8c12.3-3.2 24.5-6.4 36.1-12.1 7.6-3.5 15-10.5 14.2-19.5z"/>';

  /* ---------- le dessin : 110 px pour 1 m, l'origine dans la main ---------- */
  var K = 110, OX = 120, OY = 199, SOL = 430;
  function P(i) { return [OX + K * BALLE.x[i], OY - K * BALLE.z[i]]; }
  function plot(x) { return '<path d="M' + (x - 9) + ' ' + SOL + 'h18l-6-24h-6z" fill="#e0701c"/><path d="M' + (x - 6.5) + ' ' + (SOL - 10) + 'h13" stroke="#fff" stroke-width="4"/>'; }
  function dessin(genre) {
    var s = '', i, a = P(0), b = P(6);
    s += '<rect width="560" height="470" fill="#eef5fb"/><rect y="' + SOL + '" width="560" height="40" fill="#dcd6c3"/><path d="M0 ' + SOL + 'H560" stroke="#8a8672" stroke-width="2"/>';
    s += '<g fill="#46526b"><g transform="translate(-14.1 175.2) scale(.894)">' + LANCEUR + '</g></g>';
    s += plot(a[0]) + plot(b[0]);
    /* la courbe : le calcul, pas des segments ; elle continue jusqu'au sol */
    var d = ''; for (i = 0; i <= 53; i++) { var t = i / 40; d += (i ? 'L' : 'M') + (OX + K * 3 * t).toFixed(1) + ' ' + (OY - K * (5 * t - 4.905 * t * t)).toFixed(1); }
    s += '<path d="' + d + '" fill="none" stroke="#9aa3b5" stroke-width="2" stroke-dasharray="5 5"/>';
    for (i = genre === 'positions' ? 1 : 0; i < (genre === 'positions' ? 7 : 1); i++) s += '<circle cx="' + P(i)[0] + '" cy="' + P(i)[1] + '" r="10" fill="#f6c945" stroke="#7a5b00" stroke-width="2"/>';
    if (genre === 'positions') {
      s += '<g font-size="15" fill="#17233c" text-anchor="middle">';
      for (i = 2; i < 7; i++) s += '<text x="' + P(i)[0] + '" y="' + (P(i)[1] - 18) + '">' + V(BALLE.t[i], 1) + ' s</text>';
      s += '<text x="' + (a[0] - 10) + '" y="' + (a[1] - 26) + '" text-anchor="end">0 et 0,2 s</text></g>';
    }
    /* le repère et l'échelle se voient ensemble, comme sur l'image de la fusée */
    s += '<g stroke="#c0322b" fill="#c0322b" stroke-width="2"><path d="M' + a[0] + ' ' + a[1] + 'H538" /><path d="M548 ' + a[1] + 'l-13-5v10z"/><path d="M' + a[0] + ' ' + a[1] + 'V24"/><path d="M' + a[0] + ' 12l-5 13h10z"/></g><circle cx="' + a[0] + '" cy="' + a[1] + '" r="3.5" fill="#c0322b"/>'
      + '<g font-size="20" font-weight="700" fill="#c0322b"><text x="' + (a[0] + 9) + '" y="' + (a[1] + 23) + '">O</text><text x="536" y="' + (a[1] + 24) + '">x</text><text x="' + (a[0] + 12) + '" y="26">z</text></g>';
    if (genre === 'echelle') {
      s += '<g stroke="#1f5fbf" fill="#1f5fbf"><path d="M' + (a[0] + 10) + ' ' + (SOL + 2) + 'H' + (b[0] - 10) + '" stroke-width="4"/><path d="M' + a[0] + ' ' + (SOL + 2) + 'l15-7v14zM' + b[0] + ' ' + (SOL + 2) + 'l-15-7v14z"/></g><text x="' + (a[0] + b[0]) / 2 + '" y="' + (SOL + 28) + '" font-size="21" font-weight="700" fill="#1f5fbf" text-anchor="middle">3 m</text>';
    }
    var n = el('figure', { class: 'balle' });
    n.innerHTML = '<svg viewBox="0 0 560 470" role="img" aria-label="' + { origine: 'Un lanceur tient une balle. L\'origine O du repère est au centre de la balle, dans sa main.', echelle: 'L\'origine O est placée dans la main du lanceur. Un trait bleu relie deux plots posés au sol : il représente 3 mètres.', positions: 'Les positions de la balle toutes les 0,2 seconde. Les deux premières sont au même endroit, dans la main du lanceur.' }[genre] + '">' + s + '</svg>';
    return n;
  }

  /* data-balle="indices" : la liste x seule, sous le numéro de chaque valeur */
  function tableau(t) {
    var indices = t.dataset.balle === 'indices';
    t.append(el('caption', { text: indices ? 'La liste x de la balle, et l\'indice de chaque valeur' : 'Tableau de l\'exemple — un lancer de balle' }));
    (indices ? [['indice', [0, 1, 2, 3, 4, 5, 6], 0], ['x (m)', BALLE.x, 1]] : [['t (s)', BALLE.t, 1], ['x (m)', BALLE.x, 1], ['z (m)', BALLE.z, 2]]).forEach(function (l) {
      var tr = el('tr', {}, el('th', { scope: 'row', text: l[0] }));
      l[1].forEach(function (v, i) { tr.append(el('td', { class: i < 2 && !indices ? 'double' : '', text: v === 0 ? '0' : V(v, l[2]) })); });
      t.append(tr);
    });
  }

  function etiquette() { return el('p', { class: 'exemple-titre' }, el('b', { text: 'Exemple' }), ' le lancer de balle'); }
  PPP.brancherExemples = function (racine) {
    racine.querySelectorAll('table[data-balle]').forEach(tableau);
    racine.querySelectorAll('.exemple').forEach(function (x) {
      if (x.dataset.exemple) x.prepend(dessin(x.dataset.exemple));
      x.prepend(etiquette());
    });
  };

  /* ---------- la fenêtre, proposée après plusieurs essais ---------- */
  var TEXTES = {
    origine: { titre: 'Placer une origine\u00a0: l\'exemple de la balle', fin: 'À toi\u00a0: où se trouve le point suivi de la fusée à t\u00a0=\u00a00\u00a0s\u00a0?', etapes: [
      'On suit un seul point\u00a0: le centre de la balle.',
      'À t\u00a0=\u00a00\u00a0s, la position relevée est x\u00a0=\u00a00 et z\u00a0=\u00a00. L\'origine est donc là où se trouve ce point à t\u00a0=\u00a00\u00a0s.',
      'À cet instant, la balle est encore dans la main. On place l\'origine O au centre de la balle.'] },
    echelle: { titre: 'Donner une échelle\u00a0: l\'exemple de la balle', fin: 'À toi\u00a0: quelle distance réelle le texte donne-t-il autour de la fusée\u00a0?', etapes: [
      'On cherche une distance réelle dans le texte\u00a0: «\u00a0Les deux plots sont à 3\u00a0m l\'un de l\'autre.\u00a0»',
      'On trace le trait d\'un plot à l\'autre, au sol.',
      'On écrit la distance réelle que représente ce trait\u00a0: 3, en m.'] }
  };
  PPP.montrerExemple = function (genre) {
    var t = TEXTES[genre], ol = el('ol'), d = el('dialog', { class: 'fenetre-exemple', 'aria-labelledby': 'exemple-t' });
    t.etapes.forEach(function (x) { ol.append(el('li', { text: x })); });
    d.append(el('div', { class: 'dlg' }, etiquette(), el('h2', { id: 'exemple-t', text: t.titre }), el('div', { class: 'cote' }, dessin(genre), el('div', {}, ol, el('p', { class: 'fin', text: t.fin }))),
      el('button', { type: 'button', class: 'btn fort', onclick: function () { d.close(); } }, 'Fermer et réessayer')));
    d.addEventListener('close', function () { d.remove(); });
    global.document.body.append(d); d.showModal();
  };
})(window);
