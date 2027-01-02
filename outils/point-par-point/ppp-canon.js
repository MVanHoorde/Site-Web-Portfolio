/* ============================================================
 *  ppp-canon.js — le tir au canon du TP7
 *  ------------------------------------------------------------
 *  Refait d'après la simulation « Mouvement d'un projectile » de PhET
 *  (écran Intro), celle du TP d'origine : mêmes cotes, mêmes gestes,
 *  mêmes réglages. Tout est redessiné et réécrit ici : ni image, ni
 *  code, ni logo de PhET. Le crédit demandé par leur licence
 *  (CC BY-NC 4.0) est affiché sous la scène : ne pas l'enlever.
 *
 *  Comme l'original : on glisse le socle (hauteur, par 1 m), le tube
 *  (angle, par 5°) et la cible ; le boulet part de l'axe du canon et
 *  laisse un point toutes les 0,1 s ; « Lent » = 0,33 fois la vitesse
 *  réelle ; le pas à pas avance de 0,025 s ; le vecteur vitesse mesure
 *  15 unités par m/s, quel que soit le zoom.
 *  Ajouté pour le TP : le guide, le zoom sur M0 à M10, un zoom plus serré
 *  avec une règle en cm pour tracer (PPP_CANON.cm), les flèches à tracer, le curseur du boulet, la
 *  trousse (ppp-trousse.js). Les croix du mètre se posent d'elles-mêmes
 *  sur une position quand on les lâche tout près, comme les flèches.
 *
 *  Unités : le mètre, z vers le haut ; E() passe au canvas.
 * ============================================================ */
(function (global) {
  'use strict';
  var PPP = global.PPP, el = PPP.el, V = PPP.virgule, D = PPP.dessin;
  var ENCRE = D.ENCRE, VIOLET = '#6b3fa0', ORANGE = '#d9480f', CARMIN = '#b3262b';
  var I = 0.0145455;      /* l'unité des dessins du canon, en mètres : la bouche est à 275 × I = 4 m de l'axe */

  function svg(d, l, h, corps) { var s = el('span', { class: 'icone', 'aria-hidden': 'true' }); s.innerHTML = '<svg viewBox="' + d + '" width="' + l + '" height="' + h + '">' + corps + '</svg>'; return s; }
  var ICONES = {
    tir: function () { return svg('0 0 44 34', 40, 31, '<g fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"><path d="M10 22C6 17 11 11 17 10L30 5l5 9-12 7c-4 3-9 5-13 1z"/><path d="M5 31c0-9 3-14 8-14s8 5 8 14z"/><path d="M3 30h20v3H3z" fill="#fff"/></g><path d="M36 4l1-4m2 7l5-3m-5 7l5 1" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none"/>'); },
    gomme: function () { return svg('0 0 34 26', 32, 25, '<g stroke="#333" stroke-width="1.5" stroke-linejoin="round"><path d="M2 18L18 3h13L16 18z" fill="#fff"/><path d="M16 18L31 3v6L16 24z" fill="#cfd3d8"/><path d="M2 18h14v6H2z" fill="#eceff2"/></g>'); },
    lecture: function () { return svg('0 0 24 24', 22, 22, '<path d="M7 4l13 8-13 8z" fill="#111"/>'); },
    pause: function () { return svg('0 0 24 24', 22, 22, '<path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="#111"/>'); },
    pas: function () { return svg('0 0 24 24', 20, 20, '<path d="M5 4h3v16H5zM11 4l10 8-10 8z" fill="#111"/>'); },
    refaire: function () { return svg('0 0 24 24', 24, 24, '<path d="M19 12a7 7 0 1 1-2.5-5.4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M20.5 3v6h-6z" fill="#fff"/>'); },
    metre: function () { return svg('0 0 34 24', 34, 24, '<path d="M2 9a7 7 0 0 1 7-7h6a5 5 0 0 1 5 5v13H2z" fill="#f2df16" stroke="#8f8300"/><circle cx="11" cy="11" r="5.6" fill="#1291cf" stroke="#8f8300"/><path d="M20 20h11" stroke="#666" stroke-width="2"/><path d="M28 20h6m-3-3v6" stroke="#e05f20" stroke-width="2"/>'); }
  };

  /* ============================================================
   *  Le dessin : décor, canon, personnage, mètre ruban
   *  E : mètres → canvas ; k : pixels par mètre
   * ============================================================ */
  function peindreDecor(x, W, H, E, k) {
    var g = x.createLinearGradient(0, 0, 0, H * 0.68); g.addColorStop(0, '#02ace4'); g.addColorStop(1, '#cfecfc');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    var y = E({ x: 0, z: 0 }).y; if (y - k > H) return;
    x.fillStyle = '#00ad4e'; x.fillRect(0, y - 0.467 * k, W, H);
    x.fillStyle = '#4d4d4b'; x.fillRect(0, y - 0.333 * k, W, 0.667 * k);
    x.strokeStyle = '#ebea30'; x.lineWidth = Math.max(1, 0.05 * k); x.setLineDash([k / 3, k / 3]); x.lineDashOffset = -(E({ x: 0, z: 0 }).x % (2 * k / 3));
    x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); x.setLineDash([]); x.lineDashOffset = 0;
  }
  function trace(x, l) {      /* ['M', x, y], ['C', …], ['L', …], ['Q', …] */
    x.beginPath();
    l.forEach(function (c) { var a = c.slice(1); x[{ M: 'moveTo', L: 'lineTo', C: 'bezierCurveTo', Q: 'quadraticCurveTo' }[c[0]]].apply(x, a); });
    x.closePath();
  }
  var TUBE = [['M', 257, -38], ['C', 212, -42, 168, -61, 116, -66], ['C', 62, -72, 4, -72, -26, -49], ['C', -59, -23, -59, 26, -26, 50], ['C', 4, 72, 62, 72, 116, 66], ['C', 168, 61, 212, 43, 257, 39]];
  var FLAMMES = [['M', 262, -80], ['L', 214, -46], ['L', 140, -49], ['L', 218, -25], ['L', 84, -21], ['L', 218, 1], ['L', 84, 26], ['L', 218, 28], ['L', 130, 57], ['L', 214, 47], ['L', 262, 80]];
  var PIED = [['M', -71, 114], ['C', -66, 28, -46, -37, 0, -37], ['C', 46, -37, 66, 28, 71, 114]];
  var SEMELLE = [['M', -73, 109], ['Q', 0, 118, 73, 109], ['C', 83, 110, 83, 127, 72, 129], ['Q', 0, 137, -72, 129], ['C', -83, 127, -83, 110, -73, 109]];
  function peindreTube(x) {
    x.lineJoin = 'round';
    x.save(); trace(x, TUBE); x.fillStyle = '#ea2127'; x.fill(); x.clip();
    /* le dessous dans l'ombre, les flammes, puis la lumière sur le dessus */
    trace(x, [['M', -70, -20], ['C', -20, -30, -10, 38, 60, 38], ['C', 140, 42, 200, 32, 270, 24], ['L', 270, 90], ['L', -70, 90]]); x.fillStyle = 'rgba(110,8,16,.36)'; x.fill();
    trace(x, FLAMMES); x.fillStyle = '#fbec20'; x.fill();
    trace(x, [['M', 262, 24], ['C', 230, 30, 190, 34, 120, 40], ['L', 120, 90], ['L', 262, 90]]); x.fillStyle = 'rgba(130,100,0,.16)'; x.fill();
    trace(x, [['M', -60, -44], ['C', 40, -66, 150, -50, 262, -20], ['L', 262, -90], ['L', -60, -90]]); x.fillStyle = 'rgba(255,255,255,.26)'; x.fill();
    x.restore();
    trace(x, TUBE); x.strokeStyle = '#1d1d1b'; x.lineWidth = 2; x.stroke();
    var g = x.createLinearGradient(0, -44, 0, 45); g.addColorStop(0, '#fbf07a'); g.addColorStop(0.3, '#fbec20'); g.addColorStop(1, '#e0cf17');
    x.beginPath(); x.moveTo(260, -44); x.lineTo(270, -44); x.quadraticCurveTo(275, -44, 275, -39); x.lineTo(275, 40); x.quadraticCurveTo(275, 45, 270, 45); x.lineTo(260, 45); x.quadraticCurveTo(256, 45, 256, 40); x.lineTo(256, -39); x.quadraticCurveTo(256, -44, 260, -44); x.closePath();
    x.fillStyle = g; x.fill(); x.stroke();
  }
  function peindrePied(x) {
    x.save(); trace(x, PIED); x.fillStyle = '#c42027'; x.fill(); x.clip();
    trace(x, [['M', -80, 60], ['C', -40, -10, -10, -22, 60, -8], ['L', 60, -50], ['L', -80, -50]]); x.fillStyle = '#ea2127'; x.fill();
    trace(x, [['M', 32, -30], ['C', 52, 30, 50, 90, 48, 120], ['L', 90, 120], ['L', 90, -30]]); x.fillStyle = 'rgba(70,0,8,.2)'; x.fill();
    x.restore();
    trace(x, PIED); x.strokeStyle = '#1d1d1b'; x.lineWidth = 2; x.stroke();
    trace(x, SEMELLE); x.fillStyle = '#fbec20'; x.fill(); x.lineWidth = 1.6; x.stroke();
  }
  function peindreCanon(x, W, H, E, k, s) {
    var p = E({ x: 0, z: s.h }), sol = E({ x: 0, z: 0 }), a = 2.91 * k, b = 0.364 * k, haut = p.y + 122.5 * I * k, trou = haut > sol.y;
    var g = x.createLinearGradient(sol.x - a, 0, sol.x + a, 0);
    g.addColorStop(0, trou ? '#808080' : '#676767'); g.addColorStop(0.3, trou ? '#fff' : '#e6e6e6'); g.addColorStop(1, trou ? '#808080' : '#676767');
    if (trou) { x.beginPath(); x.ellipse(sol.x, sol.y, a, b, 0, 0, 7); x.fillStyle = g; x.fill(); x.strokeStyle = '#e6e6e6'; x.lineWidth = 1; x.stroke(); }
    x.save();
    /* ce qui est sous le sol ne se voit pas : on coupe le long du bord avant */
    x.beginPath(); x.moveTo(-10, -10); x.lineTo(W + 10, -10); x.lineTo(W + 10, sol.y); x.lineTo(sol.x + a, sol.y); x.ellipse(sol.x, sol.y, a, b, 0, 0, Math.PI); x.lineTo(-10, sol.y); x.closePath(); x.clip();
    if (!trou) {
      x.beginPath(); x.moveTo(sol.x - a, haut); x.lineTo(sol.x - a, sol.y); x.ellipse(sol.x, sol.y, a, b, 0, Math.PI, 0, true); x.lineTo(sol.x + a, haut); x.closePath();
      x.fillStyle = g; x.fill(); x.strokeStyle = '#e6e6e6'; x.lineWidth = 1.2; x.stroke();
      x.beginPath(); x.ellipse(sol.x, haut, a, b, 0, 0, 7); x.fillStyle = '#676767'; x.fill(); x.stroke();
    }
    x.translate(p.x, p.y); x.scale(I * k, I * k);
    x.save(); x.rotate(-s.angle * Math.PI / 180); peindreTube(x); x.restore();
    peindrePied(x);
    x.restore();
  }
  /* un clin d'œil à la statue de l'original, et surtout une échelle : 2 m */
  function peindreStatue(x, E, k) {
    var p = E({ x: 7, z: 0 }), u = 2 * k / 100;
    x.save(); x.translate(p.x, p.y); x.scale(u, u); x.lineJoin = x.lineCap = 'round';
    x.strokeStyle = '#4c5561'; x.lineWidth = 2; x.fillStyle = '#d2d6db';
    [[['M', -9, -50], ['C', -12, -30, -11, -18, -10, -5], ['L', -14, 0], ['L', -3, 0], ['C', -4, -16, -1, -30, 1, -48]],
     [['M', 0, -50], ['C', 4, -32, 8, -20, 9, -6], ['L', 9, 0], ['L', 20, 0], ['L', 16, -6], ['C', 16, -22, 13, -36, 11, -50]],
     [['M', -14, -80], ['C', -20, -66, -20, -54, -18, -44], ['L', -13, -44], ['C', -13, -54, -11, -62, -9, -70]],
     [['M', -13, -82], ['C', -6, -86, 6, -86, 13, -82], ['C', 14, -70, 10, -62, 11, -50], ['L', -10, -50], ['C', -9, -62, -14, -72, -13, -82]],
     [['M', 12, -82], ['C', 20, -76, 21, -70, 14, -76], ['L', 7, -86], ['L', 11, -88]]].forEach(function (l) { trace(x, l); x.fill(); x.stroke(); });
    x.beginPath(); x.ellipse(0, -92, 5.6, 7.2, 0, 0, 7); x.fill(); x.stroke();
    trace(x, [['M', -6.4, -91], ['C', -10, -101, 8, -105, 7, -92], ['C', 5, -98, -3, -97, -6.4, -91]]); x.fillStyle = '#9aa1a9'; x.fill(); x.stroke();
    x.save(); trace(x, [['M', -10, -57], ['L', 11, -57], ['L', 14, -33], ['L', 4, -33], ['L', 1, -42], ['L', -2, -33], ['L', -12, -33]]); x.fillStyle = '#d3242b'; x.fill(); x.clip();
    x.strokeStyle = '#fbe21c'; x.lineWidth = 2.2; x.beginPath(); [-8, -2, 4, 10].forEach(function (d) { x.moveTo(d, -58); x.lineTo(d * 1.15, -30); }); x.stroke(); x.restore();
    x.restore();
  }
  function etoile(x, px, py, r) {
    x.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.42 : r; x.lineTo(px + q * Math.cos(a), py + q * Math.sin(a)); } x.closePath();
    x.fillStyle = '#fcff03'; x.fill(); x.strokeStyle = '#111'; x.lineWidth = 1; x.stroke();
  }
  function fond(x, t, px, py, taille, gras) {      /* un texte noir sur blanc à 75 %, comme les étiquettes de l'original */
    x.font = (gras ? '700 ' : '') + taille + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    var l = x.measureText(t).width; x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(px - l / 2 - 4, py - taille * 0.68, l + 8, taille * 1.36);
    x.fillStyle = '#000'; x.fillText(t, px, py + 1); return l;
  }
  /* la flèche de l'original : pleine, bordée de noir */
  function grosseFleche(x, a, b, tige, tete, long, couleur) {
    var l = Math.hypot(b.x - a.x, b.y - a.y); if (l < 2) return;
    long = Math.min(long, l * 0.8);
    x.save(); x.translate(a.x, a.y); x.rotate(Math.atan2(b.y - a.y, b.x - a.x));
    x.beginPath(); x.moveTo(0, -tige / 2); x.lineTo(l - long, -tige / 2); x.lineTo(l - long, -tete / 2); x.lineTo(l, 0); x.lineTo(l - long, tete / 2); x.lineTo(l - long, tige / 2); x.lineTo(0, tige / 2); x.closePath();
    x.fillStyle = couleur; x.fill(); x.strokeStyle = '#000'; x.lineWidth = 1; x.lineJoin = 'miter'; x.stroke(); x.restore();
  }

  /* ============================================================
   *  LE CANON
   *  cle : clé du TP ; aller(code) : la suite se passe ailleurs dans la
   *  page ; libre : sans guide ni enregistrement, pour « aller plus loin »
   * ============================================================ */
  PPP.Canon = function (cle, aller, libre) {
    var C = global.PPP_CANON, B = libre ? null : global.PPP_BAREME[cle], W = 960, H = 520, K1 = 28.2;
    var etat = libre ? {} : PPP.etat(cle);
    var s = etat.canon = etat.canon || { h: 10, angle: 0, v0: 10, tire: false };
    s.fleches = s.fleches || {};
    if (!s.metre) s.metre = { a: { x: 9, z: 6 }, b: { x: 10, z: 6 } };
    var o = { partie: 0, code: null, zoom: 1, vitesse: false, t: null, cible: libre ? 20 : 15, fl: 'v34', verrou: '', lent: false, pause: false };
    var vol = null, prise = null, vieux = [], eclair = null, etoiles = null, trans = null, vue = null, note = '', suivi = null, feu = true;
    var calme = global.matchMedia('(prefers-reduced-motion: reduce)');

    /* --- le mouvement, sans frottement --- */
    function rad(r) { return r.angle * Math.PI / 180; }
    function duree(r) { r = r || s; var vz = r.v0 * Math.sin(rad(r)); return (vz + Math.sqrt(vz * vz + 2 * C.g * r.h)) / C.g; }
    function pos(t, r) { r = r || s; return { x: r.v0 * Math.cos(rad(r)) * t, z: r.h + r.v0 * Math.sin(rad(r)) * t - C.g * t * t / 2 }; }
    function vit(t) { return { x: s.v0 * Math.cos(rad(s)), z: s.v0 * Math.sin(rad(s)) - C.g * t }; }
    function nb(T) { return Math.floor(T / C.dt + 1e-9); }
    function protocole() { return s.h === C.h && s.angle === C.angle && s.v0 === C.v0; }
    function fini() { return !!s.tire && vol === null; }
    /* sous un certain angle, le tube toucherait son socle */
    function angleMin(h) { return h >= 4 ? -90 : [25, -5, -20, -40][h]; }

    /* --- ce qu'on voit : 'points' cadre M0 à M10, sinon un zoom comme l'original --- */
    function cadreDe(z) { return z === 'points' ? o.partie === 2 ? { k: 88, x0: 0.4, z0: s.h + 1.8 } : { k: 66, x0: -1.6, z0: s.h - 0.7 } : { k: K1 * z, x0: -3.3 / z, z0: -0.95 / z }; }
    function cadre() { return trans ? trans.ici : vue; }
    function E(p) { var c = cadre(); return { x: (p.x - c.x0) * c.k, y: H - (p.z - c.z0) * c.k }; }
    function M(p) { var c = cadre(); return { x: p.x / c.k + c.x0, z: (H - p.y) / c.k + c.z0 }; }
    /* sur une scène étroite, les textes et les points restent lisibles */
    function gros() { var l = scene ? scene.cv.clientWidth : 0; return l ? Math.min(2.3, Math.max(1, W / l)) : 1; }

    function peindre(x) {
      var c = cadre(), k = c.k, u = gros(), i, pts = o.zoom === 'points', ax = E({ x: 0, z: s.h }), sol = E({ x: 0, z: 0 });
      peindreDecor(x, W, H, E, k);
      if (!pts) {
        peindreStatue(x, E, k);
        var ci = E({ x: o.cible, z: 0 });
        if (seRegle()) [[1, '#f00', 1], [2 / 3, '#fff', 0.5], [1 / 3, '#f00', 0.5]].forEach(function (r) { x.beginPath(); x.ellipse(ci.x, ci.y, 1.5 * k * r[0], 0.3 * k * r[0], 0, 0, 7); x.fillStyle = r[1]; x.fill(); x.strokeStyle = '#000'; x.lineWidth = r[2]; x.stroke(); });
      }
      /* le boulet : dans le tube, le canon le cache */
      var T = duree(), dedans = vol !== null && s.v0 * vol < 4;
      var tb = vol !== null ? vol : s.tire ? (o.code === 'force' || o.code === 'cap3' ? 1 : o.vitesse && o.t !== null ? o.t : pts ? null : T) : null, be = tb === null ? null : E(pos(tb));
      function boulet() { x.fillStyle = '#000'; x.beginPath(); x.arc(be.x, be.y, Math.max(0.09 * k, 5 * u), 0, 7); x.fill(); }
      if (dedans) boulet();
      peindreCanon(x, W, H, E, k, s);
      if (eclair !== null) peindreEclair(x, k);
      if (!pts) peindreReperes(x, ax, sol, k, u);
      /* les courbes : les anciennes pâlissent */
      if (!pts) vieux.forEach(function (r, j) { x.globalAlpha = Math.max(0.2, 0.5 - 0.1 * (vieux.length - 1 - j)); courbe(x, r, duree(r), u, false, '#4d5b78'); x.globalAlpha = 1; });
      if (s.tire || vol !== null) courbe(x, s, s.tire ? T : vol, u, pts);
      if (!pts && seRegle()) {
        /* à côté de la cible, pas dessus */
        var t = V(o.cible, 1) + ' m', y = ci.y, cx;
        x.font = 14 * u + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; var l = x.measureText(t).width + 16;
        cx = ci.x + 1.5 * k + 6 + l / 2; if (cx + l / 2 > W - 4) cx = ci.x - 1.5 * k - 6 - l / 2;
        x.fillStyle = '#fff'; x.fillRect(cx - l / 2, y - 10 * u, l, 20 * u); x.strokeStyle = '#bbb'; x.lineWidth = 1; x.strokeRect(cx - l / 2, y - 10 * u, l, 20 * u); x.fillStyle = '#000'; x.fillText(t, cx, y + 1);
      }
      if (tb !== null) {
        if (!dedans) boulet();
        if (o.vitesse && tb < T - 1e-6) { var w = vit(tb), f = 14 * Math.min(1.5, u); grosseFleche(x, be, { x: be.x + w.x * f, y: be.y - w.z * f }, 6 * u, 13 * u, 11 * u, '#32ff32'); }
      }
      if (etoiles !== null && !pts && seRegle()) for (i = 0; i < etoiles.n; i++) { x.globalAlpha = 1 - etoiles.t; etoile(x, ci.x + (i - (etoiles.n - 1) / 2) * 34 * u, ci.y - 12 - 66 * etoiles.t, (8 + 9 * etoiles.t) * u); x.globalAlpha = 1; }
      if (pts && o.partie === 2) peindreRegle(x, k * C.cm, u);      /* en cm : seulement quand on trace */
      if (pts) [['v34', 'v', '3→4', CARMIN], ['v67', 'v', '6→7', ORANGE], ['p', 'F', '', VIOLET]].forEach(function (n) {
        if ((n[0] === 'p') !== (o.partie === 4) || o.partie < 2) return;
        var f = prise && prise.quoi === n[0] ? prise : protocole() ? s.fleches[n[0]] : null; if (!f) return;
        var a = E(f.a), z = E(f.b), actif = enTrace() === n[0], cote = Math.atan2(z.y - a.y, z.x - a.x), v = Math.min(1.5, u);
        D.fleche(x, a, z, n[3], 4 * Math.min(1.5, u));
        if (actif) { x.strokeStyle = n[3]; x.lineWidth = 1.4; x.beginPath(); x.arc(z.x, z.y, 13 * u, 0, 7); x.stroke(); }
        /* le nom, du côté libre de la flèche */
        if (n[0] === 'p') D.nomVecteur(x, n[1], n[2], (a.x + z.x) / 2 + 16, (a.y + z.y) / 2 + 8, n[3], Math.min(1.5, u));
        else D.nomVecteur(x, n[1], n[2], (a.x + z.x) / 2 + Math.sin(cote) * 38 * v - 28 * v, (a.y + z.y) / 2 - Math.cos(cote) * 32 * v, n[3], v);
      });
      if (montreMetre()) peindreMetre(x, u);
      if (trousse) trousse.peindre(x);
    }
    function courbe(x, r, T, u, noms, couleur) {
      var i, q, plein = x.globalAlpha;
      x.lineJoin = 'round'; x.beginPath();
      for (i = 0; i <= 140; i++) { q = E(pos(T * i / 140, r)); if (i) x.lineTo(q.x, q.y); else x.moveTo(q.x, q.y); }
      /* de près, un liseré blanc : la courbe se détache du canon */
      if (noms) { x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 6 * Math.min(1.5, u); x.stroke(); }
      x.strokeStyle = couleur || '#0000ff'; x.lineWidth = 2 * Math.min(1.5, u); x.stroke();
      for (i = 0; i <= nb(T); i++) {
        q = E(pos(i * C.dt, r));
        x.beginPath(); x.arc(q.x, q.y, (noms ? 4 : i % 10 ? 2.2 : 3.6) * Math.min(1.6, u), 0, 7);
        if (noms || i % 10) { if (noms) { x.strokeStyle = '#fff'; x.lineWidth = 3.5; x.stroke(); } x.fillStyle = couleur || '#10182b'; x.fill(); } else { x.fillStyle = '#fff'; x.fill(); x.strokeStyle = '#10182b'; x.lineWidth = 1.4; x.stroke(); }
        if (noms) D.nomPoint(x, i, q.x + 8, q.y + 17 * Math.min(1.4, u), 15 * Math.min(1.5, u));
      }
      x.globalAlpha = plein;
    }
    function peindreReperes(x, ax, sol, k, u) {
      var r = k / 30, i;
      x.strokeStyle = 'gray'; x.lineWidth = 1; x.beginPath(); x.moveTo(ax.x - 30 * r, ax.y); x.lineTo(ax.x + 120 * r, ax.y); x.moveTo(ax.x, ax.y - 120 * r); x.lineTo(ax.x, ax.y + 120 * r); x.stroke();
      x.beginPath(); x.arc(ax.x, ax.y, 80 * r, 0, -rad(s), s.angle > 0); x.stroke();
      x.strokeStyle = '#000'; x.lineWidth = 3; x.beginPath(); x.moveTo(ax.x - 8, ax.y); x.lineTo(ax.x + 8, ax.y); x.moveTo(ax.x, ax.y - 8); x.lineTo(ax.x, ax.y + 8); x.stroke();
      /* l'angle s'écrit là où le tube n'est pas */
      fond(x, String(s.angle).replace('-', '\u2212') + '°', ax.x + 90 * r + 14 * u, ax.y + (s.angle >= 20 || s.angle <= -40 ? -13 * u : s.angle >= 0 ? 1.25 * k + 12 * u : -1.25 * k - 12 * u), 15 * u);
      var cx = Math.max(E({ x: -2.6, z: 0 }).x, 25 * u);
      x.strokeStyle = '#000'; x.lineWidth = 1.3; x.setLineDash([5, 5]); x.beginPath(); x.moveTo(cx, sol.y); x.lineTo(cx, ax.y); x.stroke(); x.setLineDash([]);
      x.lineWidth = 2; x.beginPath(); [sol.y, ax.y].forEach(function (y) { x.moveTo(cx - 6, y); x.lineTo(cx + 6, y); }); x.stroke();
      var ty = ax.y - 13 * u; fond(x, s.h + ' m', cx, ty, 15 * u);
      if (seRegle() && !prise) for (i = -1; i < 2; i += 2) {
        if ((i < 0 && s.h === 15) || (i > 0 && s.h === 0)) continue;
        var d = i < 0 ? 13 * u : 17 * u; grosseFleche(x, { x: cx, y: ty + i * d }, { x: cx, y: ty + i * (d + 16 * u) }, 8 * u, 15 * u, 8 * u, '#64c8ff');
      }
    }
    function peindreEclair(x, k) {
      var a = Math.min(1, 0.36 + eclair * 1.5), e = 2 * a * a, p = E({ x: 4 * Math.cos(rad(s)), z: s.h + 4 * Math.sin(rad(s)) });
      x.save(); x.globalAlpha = a * 0.85; x.translate(p.x, p.y); x.rotate(-rad(s)); x.scale(I * k * e * 0.72, I * k * e * 0.72);
      [['#ffff00', 1], ['#ffc800', 0.7]].forEach(function (c) {
        x.beginPath(); for (var t = 0; t <= 6.3; t += 0.1) { x.lineTo(100 * c[1] * (1 - Math.cos(t)), 100 * c[1] * Math.sin(t) * Math.pow(Math.sin((6.2832 - t) / 2), 3)); }
        x.fillStyle = c[0]; x.fill();
      });
      x.restore();
    }
    function peindreRegle(x, k, u) {
      var rx = W - 34 - 4 * k, ry = H - 16, i; u = Math.min(1.5, u);
      x.fillStyle = 'rgba(255,255,255,.78)'; x.fillRect(rx - 14, ry - 34 * u, 4 * k + 40, 34 * u + 10);
      x.strokeStyle = ENCRE; x.lineWidth = 2; x.beginPath(); x.moveTo(rx, ry); x.lineTo(rx + 4 * k, ry);
      for (i = 0; i <= 40; i++) { x.moveTo(rx + i * k / 10, ry); x.lineTo(rx + i * k / 10, ry - (i % 10 ? i % 5 ? 4 : 7 : 11)); }
      x.lineWidth = 1.3; x.stroke();
      for (i = 0; i <= 4; i++) D.texte(x, i + (i === 4 ? ' cm' : ''), rx + i * k, ry - 21 * u, { align: 'center', taille: 14 * u, halo: false });
    }
    function peindreMetre(x, u) {
      var a = E(s.metre.a), b = E(s.metre.b), g = Math.atan2(b.y - a.y, b.x - a.x), t = 38 * Math.min(1.5, u);
      x.strokeStyle = '#777'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke();
      x.save(); x.translate(a.x, a.y); x.rotate(g); x.scale(t / 40, t / 40);
      var c = x.createLinearGradient(-40, -40, 0, 0); c.addColorStop(0, '#fff36b'); c.addColorStop(0.5, '#efdb12'); c.addColorStop(1, '#b8a500');
      x.beginPath(); x.moveTo(0, 0); x.lineTo(-40, 0); x.lineTo(-40, -22); x.quadraticCurveTo(-40, -40, -22, -40); x.lineTo(-8, -40); x.quadraticCurveTo(0, -40, 0, -32); x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = '#7d7000'; x.lineWidth = 1; x.stroke();
      x.beginPath(); x.arc(-20, -20, 13.5, 0, 7); x.fillStyle = '#1595d3'; x.fill(); x.stroke(); x.restore();
      [a, b].forEach(function (p) { x.beginPath(); x.arc(p.x, p.y, 13 * Math.min(1.6, u), 0, 7); x.fillStyle = 'rgba(0,0,0,.13)'; x.fill(); D.croix(x, p, '#e05f20', 7 * Math.min(1.5, u)); });
      var l = V(Math.hypot(s.metre.b.x - s.metre.a.x, s.metre.b.z - s.metre.a.z), 2) + ' m', bas = Math.max(a.y, b.y) + 34 * Math.min(1.6, u);
      fond(x, l, Math.min(W - 40 * u, Math.max(40 * u, (a.x + b.x) / 2 + 20)), bas > H - 50 ? Math.min(a.y, b.y) - 46 * u : bas, 18 * Math.min(1.6, u), true);
    }

    /* --- les gestes --- */
    var DEPART = { v34: 3, v67: 6, p: 10 };      /* le point d'où part chaque flèche */
    function seRegle() { return libre || o.partie === 0; }
    function montreMetre() { return !libre && o.partie === 1 && fini() && protocole(); }
    function enTrace() { return !fini() || !protocole() ? null : o.partie === 2 && o.code === 'fleches' ? o.fl : o.partie === 4 && o.code === 'force' ? 'p' : null; }
    function pres(p, q, r) { return Math.hypot(p.x - q.x, p.y - q.y) < r * gros(); }
    function accroche(p) {      /* le départ d'une flèche se pose exactement sur une position */
      for (var i = 0, l = nb(duree()); i <= l; i++) { var m = pos(i * C.dt); if (pres(E(m), p, 13)) return m; }
      return M(p);
    }
    function surTube(p) { var m = M(p), a = rad(s), dx = m.x, dz = m.z - s.h, l = dx * Math.cos(a) + dz * Math.sin(a), t = -dx * Math.sin(a) + dz * Math.cos(a); return l > 0.5 && l < 4.6 && Math.abs(t) < 1.3; }
    function quoi(p) {
      if (vol !== null && !seRegle()) return null;
      if (montreMetre()) {
        var a = E(s.metre.a), b = E(s.metre.b), da = Math.hypot(p.x - a.x, p.y - a.y), db = Math.hypot(p.x - b.x, p.y - b.y), g = Math.atan2(b.y - a.y, b.x - a.x);
        if (Math.min(da, db) < 22 * gros()) return { quoi: 'metre', bout: db <= da ? 'b' : 'a' };
        if (pres(p, { x: a.x - 27 * Math.cos(g - Math.PI / 4), y: a.y - 27 * Math.sin(g + Math.PI / 4) }, 30)) return { quoi: 'metre', bout: 'tout' };
      }
      if (enTrace()) return { quoi: enTrace() };
      if (!seRegle() || o.zoom === 'points') return null;
      var m = M(p);
      if (Math.abs(m.x - o.cible) < 1.7 && Math.abs(m.z) < 1.1) return { quoi: 'cible' };
      if (surTube(p)) return { quoi: 'angle' };
      if (m.x > -3.6 && m.x < 3 && m.z < s.h + 1.6) return { quoi: 'h' };
      return null;
    }
    var scene = null, trousse = null;
    scene = new D.Scene(W, H, 'Tir au canon vu de côté : un canon rouge et jaune sur un socle, une route, une cible, et les positions du boulet toutes les 0,1 seconde.', peindre, {
      loupe: function () { return prise && ['cible', 'angle', 'h', 'outil'].indexOf(prise.quoi) < 0; },
      survol: function (p) { if (trousse.survol(p)) return 'grab'; var q = quoi(p); return !q ? '' : q.quoi === 'metre' || q.quoi === 'cible' ? 'grab' : q.quoi === 'h' ? 'ns-resize' : q.quoi === 'angle' ? 'grab' : 'crosshair'; },
      debut: function (p) {
        if (trousse.debut(p)) { prise = { quoi: 'outil' }; return true; }
        var q = quoi(p); if (!q) return false;
        prise = q; prise.de = M(p);
        if (q.quoi === 'metre') { prise.avant = JSON.parse(JSON.stringify(s.metre)); return true; }
        if (q.quoi === 'h') { prise.h0 = s.h; return true; }
        if (q.quoi === 'cible') { prise.c0 = o.cible; return true; }
        if (q.quoi === 'angle') return true;
        var f = s.fleches[q.quoi];
        if (f && pres(p, E(f.b), 22)) { prise.a = f.a; prise.b = f.b; prise.pointe = true; } else { var d = accroche(p); prise.a = d; prise.b = d; }
        return true;
      },
      bouge: function (p) {
        var m = M(p), q = prise;
        if (q.quoi === 'outil') trousse.bouge(p);
        else if (q.quoi === 'h') regler('h', Math.round(q.h0 + m.z - q.de.z));
        else if (q.quoi === 'angle') regler('angle', Math.round(Math.atan2(m.z - s.h, m.x) * 180 / Math.PI / 5) * 5);
        else if (q.quoi === 'cible') o.cible = Math.min(30.6, Math.max(4.5, Math.round((q.c0 + m.x - q.de.x) * 10) / 10));
        else if (q.quoi === 'metre') {
          if (q.bout === 'tout') ['a', 'b'].forEach(function (b) { s.metre[b] = { x: q.avant[b].x + m.x - q.de.x, z: q.avant[b].z + m.z - q.de.z }; });
          else s.metre[q.bout] = accroche(p);
        } else { q.b = m; dire(); }
      },
      annule: function () { prise = null; trousse.fin(); },
      fin: function (p) {
        var q = prise; prise = null;
        if (q.quoi === 'outil') { trousse.fin(); return; }
        note = '';
        if (q.quoi === 'v34' || q.quoi === 'v67' || q.quoi === 'p') {
          q.b = M(p);
          var i = DEPART[q.quoi], m = pos(i * C.dt);
          if (!q.pointe && Math.hypot(q.a.x - m.x, q.a.z - m.z) > 0.02) { note = '!Ta flèche ne part pas de M' + i + '. Pose le doigt sur M' + i + ', puis glisse sans le lever.'; maj(); return; }
          if (Math.hypot(q.b.x - q.a.x, q.b.z - q.a.z) < 0.15) { note = '!C\'est trop court. Pose le doigt sur M' + i + ' et glisse plus loin, sans le lever.'; maj(); return; }
          s.fleches[q.quoi] = { a: q.a, b: q.b }; PPP.perimer(cle, q.quoi === 'p' ? 'photo3' : 'photo2');
        }
        if (q.quoi === 'h' && s.h === q.h0) { maj(); return; }
        noter(); maj();
      }
    });
    trousse = PPP.Trousse(W, H, gros, function () { maj(); });
    function noter() { if (!libre) PPP.noter(cle); }

    /* --- régler, tirer, faire passer le temps --- */
    function regler(k, v) {
      v = Math.min({ h: 15, angle: 90, v0: 30 }[k], Math.max({ h: 0, angle: angleMin(s.h), v0: 0 }[k], v));
      if (s[k] === v) return;
      /* les flèches tracées ne bougent pas : elles vont avec le tir du protocole */
      if (s.tire) { vieux.push({ h: s.h, angle: s.angle, v0: s.v0 }); vieux = vieux.slice(-4); }
      s[k] = v; s.angle = Math.max(s.angle, angleMin(s.h)); s.tire = false; vol = null; o.t = null;
      if (vue) vue = cadreDe(o.zoom);
      maj();
    }
    function tirer() {
      o.t = null; etoiles = null;
      if (calme.matches) { arrive(); return; }
      vol = 0; feu = false; animer(); maj();
    }
    function arrive() {
      vol = null; s.tire = true;
      var d = Math.abs(pos(duree()).x - o.cible), n = d <= 0.5 ? 3 : d <= 1 ? 2 : d <= 1.5 ? 1 : 0;
      if (n) etoiles = { n: n, t: 0 };
      noter(); maj();
      /* le panneau dit quoi faire ensuite : il doit être sous les yeux */
      if (guide && o.partie === 0 && guide.noeud.getBoundingClientRect().top < 0) noeud.parentNode.scrollIntoView({ block: 'start' });
    }
    var derniere = null, tourne = false;
    function animer() { if (!tourne) { tourne = true; derniere = null; global.requestAnimationFrame(pas); } }
    function pas(h) {
      var dt = derniere === null ? 0 : Math.min(0.05, (h - derniere) / 1000); derniere = h;
      if (trans) { trans.t = Math.min(1, trans.t + dt / 0.35); var e = trans.t * trans.t * (3 - 2 * trans.t); ['k', 'x0', 'z0'].forEach(function (c) { trans.ici[c] = trans.de[c] + (vue[c] - trans.de[c]) * e; }); if (trans.t >= 1) trans = null; }
      if (eclair !== null) { eclair += dt; if (eclair > 0.4) eclair = null; }
      if (etoiles) { etoiles.t += dt; if (etoiles.t >= 1) etoiles = null; }
      if (vol !== null && !o.pause) { vol += dt * (o.lent ? 0.33 : 1); if (!feu && s.v0 * vol >= 4) { feu = true; eclair = 0; } if (vol >= duree()) arrive(); }
      scene.rendre();
      if (trans || eclair !== null || etoiles || (vol !== null && !o.pause)) global.requestAnimationFrame(pas); else tourne = false;
    }
    function zoomer(z, vite) {
      var avant = vue; if (o.zoom === z && vue) { vue = cadreDe(z); return; }
      o.zoom = z; vue = cadreDe(z);
      if (avant && !vite && !calme.matches) { trans = { t: 0, de: { k: avant.k, x0: avant.x0, z0: avant.z0 }, ici: { k: avant.k, x0: avant.x0, z0: avant.z0 } }; animer(); } else trans = null;
    }

    /* --- les commandes : la bande du haut (ciel), celle du bas (herbe) --- */
    var NIVEAUX = [0.25, 0.5, 1, 'points'];
    function rond(classe, nom, icone, fn) { return el('button', { type: 'button', class: classe, 'aria-label': nom, title: nom, onclick: fn }, icone); }
    var bMoins = rond('loupe', 'Voir de plus loin', '−', function () { zoomer(NIVEAUX[Math.max(0, NIVEAUX.indexOf(o.zoom) - 1)]); maj(); });
    var bPlus = rond('loupe', 'Voir de plus près', '+', function () { zoomer(NIVEAUX[Math.min(3, NIVEAUX.indexOf(o.zoom) + 1)]); maj(); });
    var caseV = el('input', { type: 'checkbox' }); caseV.addEventListener('change', function () { o.vitesse = caseV.checked; maj(); });
    var pVitesse = el('label', { class: 'panneau vecteurs' }, caseV, 'Vecteur vitesse', svg('0 0 34 12', 34, 12, '<path d="M1 4h22V1l10 5-10 5V8H1z" fill="#32ff32" stroke="#000"/>'));
    var bMetre = el('button', { type: 'button', class: 'panneau', onclick: function () { rangerMetre(true); scene.rendre(); } }, ICONES.metre(), 'Reprendre le mètre');
    var haut = el('div', { class: 'ciel-barre' }, el('div', { class: 'loupes' }, bMoins, bPlus), bMetre, pVitesse, trousse.noeud);

    var reglages = [];
    function panneau(nom, k, min, max, pasK, unite) {
      var idr = 'canon-' + k + (libre ? '-libre' : ''), valeur = el('output', { for: idr }), r = el('input', { type: 'range', id: idr, min: min, max: max, step: pasK });
      function poser(v) { regler(k, v); noter(); }
      r.addEventListener('input', function () { poser(parseFloat(r.value)); });
      r.maj = function () { r.value = s[k]; valeur.textContent = String(s[k]).replace('-', '\u2212') + unite; }; reglages.push(r);
      return el('div', { class: 'panneau reglage' }, el('div', { class: 'reglage-tete' }, el('label', { for: idr, text: nom }), valeur),
        el('div', { class: 'reglage-piste' }, el('button', { type: 'button', 'aria-label': nom + ' : diminuer', onclick: function () { poser(s[k] - pasK); } }, '◀'), r, el('button', { type: 'button', 'aria-label': nom + ' : augmenter', onclick: function () { poser(s[k] + pasK); } }, '▶')));
    }
    var pReglages = el('div', { class: 'reglages' }, panneau('Hauteur', 'h', 0, 15, 1, ' m'), panneau('Angle', 'angle', -90, 90, 5, '°'), panneau('Vitesse initiale', 'v0', 0, 30, 1, ' m/s'));
    var bGomme = rond('carre gomme', 'Effacer les trajectoires', ICONES.gomme(), function () { vieux = []; vol = null; eclair = null; s.tire = false; o.t = null; noter(); maj(); });
    var bTir = el('button', { type: 'button', class: 'carre tir', onclick: tirer }, ICONES.tir(), 'Tirer');
    var bPause = rond('rond', 'Pause', ICONES.pause(), function () { o.pause = !o.pause; if (vol !== null) animer(); maj(); });
    var bPas = rond('rond petit', 'Avancer d\'un petit pas de temps', ICONES.pas(), function () { if (vol === null) return; vol += 0.025; if (vol >= duree()) arrive(); else scene.rendre(); });
    var nomR = 'canon-allure' + (libre ? '-libre' : '');
    function allure(t, lent) { var r = el('input', { type: 'radio', name: nomR }); r.checked = o.lent === lent; r.addEventListener('change', function () { o.lent = lent; }); return el('label', {}, r, t); }
    var pAllure = el('fieldset', { class: 'allure' }, el('legend', { class: 'sr', text: 'Vitesse du film' }), allure('Normal', false), allure('Lent', true));
    var bRefaire = rond('rond refaire', 'Tout remettre comme au départ', ICONES.refaire(), function () {
      vieux = []; vol = null; s.h = 10; s.angle = 0; s.v0 = 10; s.tire = false; o.pause = false; o.t = null; o.vitesse = false; o.cible = libre ? 20 : 15; zoomer(1); noter(); maj();
    });
    var gestes = el('div', { class: 'gestes' }, bGomme, bTir, bPause, bPas, pAllure, bRefaire);
    var bas = el('div', { class: 'herbe-barre' }, pReglages, gestes);
    var glisse = el('input', { type: 'range', min: 0, max: 100, step: 1, value: 100 });
    glisse.addEventListener('input', function () { o.t = glisse.value / 100 * duree() * 0.999; scene.rendre(); });
    var pGlisse = el('label', { class: 'glisse' }, 'Fais glisser le boulet le long de sa trajectoire : ', glisse);

    /* le mètre se range dans le coin libre, long de 1 m */
    function rangerMetre(force) {
      var p = [E(s.metre.a), E(s.metre.b)];
      if (!force && p.every(function (q) { return q.x > 20 && q.x < W - 20 && q.y > 20 && q.y < H - 20; })) return;
      var a = M({ x: W * 0.7, y: H * 0.58 }); s.metre = { a: a, b: { x: a.x + 1, z: a.z } };
    }

    /* ============================================================
     *  Le guide : une chose à la fois
     * ============================================================ */
    var guide = null, captures = {}, corps = {}, PAR = [['regler', 'tirer', 'cap1'], ['q1', 'q2', 'q3'], ['fleches', 'cap2'], ['q5', 'q6', 'q7', 'q8'], ['q9', 'force', 'cap3']];
    var liste, choix = {}, longueur, versCap2, versCap3, versFleches;
    function fait(code) { return global.PPP_FAIT(B.tache(code), etat); }
    function premiere(p) { return PAR[p].filter(function (c) { return !fait(c); })[0]; }
    function preparerGuide() {
      guide = PPP.Guide(B);
      liste = el('ul', { class: 'consignes a-regler' });
      function capture(photo, code, bouton, titre, suite, manque) {
        var b = el('button', { type: 'button', class: 'btn fort', onclick: function () { aller(suite); } }, 'Continuer : tâche ' + B.tache(suite).n + ' →');
        captures[code] = PPP.Capture({ cle: cle, code: photo, bouton: bouton, titre: titre, apres: maj, fournir: function () {
          var m = manque(); if (m) return { refus: m };
          prise = null; vol = null; vieux = photo === 'photo1' ? [] : vieux; zoomer(photo === 'photo1' ? 1 : 'points', true);
          /* la trousse n'est pas sur l'image : maj() la ressort */
          trousse.cachee = true; scene.rendre();
          return { source: scene.cv, consignes: [], donnees: { h: s.h, angle: s.angle, v0: s.v0, fleches: JSON.parse(JSON.stringify(s.fleches)) } };
        } });
        captures[code].suite = b; corps[code] = [captures[code].noeud, el('div', { class: 'barre' }, b)];
      }
      capture('photo1', 'cap1', 'Enregistrer mon tir', 'TP7 · Mon tir : 5 m, 50°, 15 m/s', 'q1', function () { return protocole() && fini() ? '' : 'Règle le canon et tire d\'abord.'; });
      capture('photo2', 'cap2', 'Enregistrer mon tracé', 'TP7 · Mes deux vecteurs vitesse', 'q5', function () { return fait('fleches') && self.pret() ? '' : 'Trace d\'abord les deux flèches.'; });
      capture('photo3', 'cap3', 'Enregistrer mon schéma', 'TP7 · La force qui agit sur le boulet', 'lire', function () { return fait('force') && self.pret() ? '' : 'Trace d\'abord la force.'; });
      function bascule(f, i, c) {
        var b = el('button', { type: 'button', class: 'btn bascule', onclick: function () { o.fl = f; maj(); } }, 'Flèche ', el('span', { class: 'vec' }, 'v', el('sub', { text: i })));
        b.style.setProperty('--trait', c); choix[f] = b; return b;
      }
      longueur = el('span', { class: 'longueur' });
      versCap2 = el('button', { type: 'button', class: 'btn fort', onclick: function () { choisir('cap2'); } }, 'Mes deux flèches sont prêtes →');
      versCap3 = el('button', { type: 'button', class: 'btn fort', onclick: function () { choisir('cap3'); } }, 'Ma force est prête →');
      corps.regler = [liste];
      corps.fleches = [el('div', { class: 'barre' }, bascule('v34', '3→4', CARMIN), bascule('v67', '6→7', ORANGE), longueur, versCap2)];
      corps.force = [el('div', { class: 'barre' }, versCap3)];
      versFleches = el('button', { type: 'button', class: 'btn fort', onclick: function () { aller('fleches'); } }, 'Aller à la tâche ' + B.tache('fleches').n);
      corps.q5 = corps.q6 = [el('div', { class: 'barre' }, versFleches)];
    }
    function choisir(code) {
      if (libre) return;
      var p = B.tache(code).partie, l = PAR[p]; if (p !== o.partie || !l) return;
      note = '';
      /* parties à gestes : pas de tir sans réglage, pas d'enregistrement sans tracé */
      if (p === 0 || p === 2 || code === 'cap3') {
        var avant = l.slice(0, l.indexOf(code)).filter(function (c) { return c !== 'q9' && !fait(c); })[0];
        if (avant) { note = 'Commence par la tâche ' + B.tache(avant).n + '. '; code = avant; }
      }
      o.code = code; if (p === 0 && code !== 'cap1') zoomer(1);
      cadrer(); maj();
    }
    function cadrer() {
      if (o.partie === 0) return;
      zoomer(o.partie === 3 && (o.code === 'q7' || o.code === 'q8') ? 1 : 'points');
    }
    function phrase() {
      if (note.charAt(0) === '!') return note.slice(1);
      switch (o.code) {
        case 'regler': return note + 'Glisse le socle pour changer la hauteur, le tube pour changer l\'angle, ou sers-toi des boutons sous le dessin.';
        case 'tirer': return note + (vol !== null ? 'Le boulet est en vol. Il laisse un point toutes les 0,1\u00a0s.' : 'Le canon est réglé. Appuie sur le bouton rouge « Tirer ».');
        case 'cap1': return note + 'Les points sont les positions successives du boulet, toutes les 0,1\u00a0s : M0, M1, M2… Appuie sur + pour les voir de près, puis enregistre ton tir.';
        case 'q1': return 'Attrape les deux croix orange du mètre et pose-les au centre de M3 et de M4. Lis la distance, note-la dans la question. Recommence avec M6 et M7.';
        case 'q2': return 'Tes distances sont notées. Entre deux points voisins, il s\'écoule 0,1\u00a0s. Calcule maintenant les vitesses dans la question.';
        case 'q3': return 'Convertis chaque vitesse en longueur de flèche, dans la question, avec tes calculs. Ce sont les longueurs que tu traceras dans la partie suivante.';
        case 'fleches':
          var f = o.fl === 'v34' ? '3' : '6';
          if (!s.fleches[o.fl] || prise) return note + 'Pose le doigt sur M' + f + ', puis glisse sans le lever pour tracer la flèche.';
          return note + (fait('fleches') ? 'Tes deux flèches sont tracées. Compare leurs longueurs à celles que tu as calculées.' : 'Première flèche tracée. Vérifie sa longueur, puis touche l\'autre bouton « Flèche » pour tracer la seconde.')
            + ' Pour changer une pointe, attrape-la. Pour tout refaire, repars de M' + f + '.';
        case 'cap2': return note + 'Vérifie le départ, la direction et la longueur de tes deux flèches, puis enregistre.';
        case 'q5': case 'q6': return fait('fleches') ? 'Voici les deux vecteurs que tu as tracés. Compare-les pour répondre à la question.' : 'Tes deux vecteurs vitesse ne sont pas encore tracés : c\'est la tâche ' + B.tache('fleches').n + '.';
        case 'q7': case 'q8': return o.verrou || 'Coche « Vecteur vitesse », choisis « Lent », puis tire. Observe la flèche verte pendant tout le vol, avec la pause si tu veux. Puis réponds aux tâches ' + B.tache('q7').n + ' et ' + B.tache('q8').n + '.';
        case 'q9': return 'Le boulet a quitté le canon. Nomme d\'abord la force et décris son effet, puis tu la traceras ici.';
        case 'force': return note + (s.fleches.p && !prise ? 'Ta force est tracée. Pour changer sa pointe, attrape-la. Pour la refaire, repars de M10.' : 'Le boulet est en M10. Pose le doigt sur son centre et glisse pour tracer la force. Seules la direction et le sens comptent.');
        case 'cap3': return note + 'Vérifie le départ, la direction et le sens de ta flèche, puis enregistre.';
      }
      return '';
    }
    function dire() {
      if (!guide) return;
      guide.montrer(o.code, phrase(), corps[o.code]);
      var f = prise && prise.quoi === o.fl ? prise : s.fleches[o.fl];
      longueur.textContent = f ? 'Longueur : ' + V(Math.hypot(f.b.x - f.a.x, f.b.z - f.a.z) / C.cm, 1) + ' cm' : '';
    }
    function maj() {
      trousse.cachee = false;
      if (guide) {
        /* le réglage et le tir s'enchaînent tout seuls */
        if (o.partie === 0 && !(vol !== null && o.code === 'cap1')) { var un = !fait('regler') ? 'regler' : !fait('tirer') ? 'tirer' : null; if (un) { if (o.code !== un) note = ''; o.code = un; } else if (o.code !== 'cap1') { o.code = 'cap1'; note = ''; } }
        liste.textContent = '';
        [['Hauteur : 5 m', s.h === C.h], ['Angle : 50°', s.angle === C.angle], ['Vitesse initiale : 15 m/s', s.v0 === C.v0]].forEach(function (r) {
          liste.append(el('li', { class: r[1] ? 'ok' : '' }, el('span', { class: 'coche', 'aria-hidden': 'true', text: r[1] ? '✓' : '○' }), el('span', { class: 'sr', text: r[1] ? 'réglé : ' : 'à régler : ' }), r[0]));
        });
        dire();
        Object.keys(captures).forEach(function (c) { captures[c].maj(); captures[c].suite.hidden = !fait(c); });
        Object.keys(choix).forEach(function (f) { choix[f].setAttribute('aria-pressed', String(o.fl === f)); choix[f].classList.toggle('tracee', !!s.fleches[f]); });
        versCap2.hidden = !fait('fleches'); versCap3.hidden = !fait('force'); versFleches.hidden = fait('fleches');
      }
      reglages.forEach(function (r) { r.maj(); });
      var film = libre || o.partie === 0 || (o.partie === 3 && o.zoom !== 'points');
      pReglages.hidden = bGomme.hidden = bRefaire.hidden = !seRegle(); gestes.hidden = !film; bas.hidden = !film;
      bTir.disabled = vol !== null;
      bPause.textContent = ''; bPause.append(o.pause ? ICONES.lecture() : ICONES.pause()); bPause.setAttribute('aria-label', o.pause ? 'Reprendre' : 'Pause'); bPause.title = o.pause ? 'Reprendre' : 'Pause';
      bPas.disabled = !o.pause || vol === null;
      pVitesse.hidden = !(libre || (o.partie === 3 && film)); caseV.disabled = !libre && !!o.verrou; if (caseV.disabled) o.vitesse = false; caseV.checked = o.vitesse; pVitesse.classList.toggle('inactif', caseV.disabled);
      bMetre.hidden = !montreMetre();
      var i = NIVEAUX.indexOf(o.zoom); bMoins.disabled = i === 0; bPlus.disabled = i === 3; bMoins.parentNode.hidden = o.partie === 2 || o.partie === 4;
      pGlisse.hidden = !(o.vitesse && fini() && film); if (o.t === null) glisse.value = 100;
      scene.toucher(!!(enTrace() || montreMetre() || trousse.sortis() || (seRegle() && o.zoom !== 'points')));
      scene.rendre();
      if (self.surMaj) self.surMaj();
    }

    var boite = el('div', { class: 'tir-boite' }, haut, scene.cv, bas);
    var noeud = el('div', { class: 'canon' }, boite, pGlisse, el('p', { class: 'legende' }, 'Dessin refait pour ce TP d\'après « Mouvement d\'un projectile ». Simulation de PhET Interactive Simulations, University of Colorado Boulder, sous licence CC BY-NC 4.0 (https://phet.colorado.edu).'));
    var self = {
      noeud: noeud, surMaj: null, trousse: trousse, maj: maj, choisir: choisir, tache: function () { return o.code; },
      placer: function (hote, partie) {
        var ailleurs = hote !== noeud.parentNode || partie !== o.partie;
        hote.append(noeud); o.partie = partie; note = '';
        if (ailleurs) { vol = null; prise = null; o.vitesse = false; o.t = null; o.pause = false; }
        if (libre) { if (!vue) zoomer(1, true); maj(); return; }
        if (ailleurs || !o.code) { o.code = premiere(partie) || PAR[partie][PAR[partie].length - 1]; if (partie === 2) o.fl = s.fleches.v34 && !s.fleches.v67 ? 'v67' : 'v34'; suivi = null; }
        if (partie === 0) zoomer(o.zoom === 'points' && ailleurs ? 1 : o.zoom, true); else { trans = null; vue = null; cadrer(); }
        if (partie === 1) rangerMetre(false);
        maj();
      },
      /* la tâche du moment a changé dans la page : le guide suit */
      suivre: function (code) { if (code === suivi) return; suivi = code; var t = B.tache(code); if (t && t.partie === o.partie && (o.partie === 1 || o.partie === 3)) { o.code = code; cadrer(); maj(); } },
      verrou: function (texte) { if (o.verrou !== texte) { o.verrou = texte; maj(); } },
      pret: function () { return !!s.tire && protocole(); }
    };
    if (!libre) { preparerGuide(); noeud.prepend(guide.noeud); o.code = premiere(0) || 'cap1'; }
    zoomer(1, true);
    global.addEventListener('resize', function () { if (noeud.isConnected) scene.rendre(); });
    return self;
  };
})(window);
