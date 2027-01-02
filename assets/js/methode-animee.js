/* ============================================================
 *  methode-animee.js — la méthode et son schéma, en un seul bloc
 *  ------------------------------------------------------------
 *  Une <div class="methode ma" data-methode="…"> contient la liste
 *  des étapes. Ce script y ajoute une scène dessinée et des
 *  commandes : l'étape jouée s'allume dans le texte pendant que le
 *  geste se fait à l'écran. Demande de Loïc (31/12/2026) : le texte
 *  et le schéma de dissolution / dilution avancent ensemble.
 *
 *  Chaque scène est une FONCTION PURE de (étape, avancement) : on
 *  peut avancer, reculer, s'arrêter n'importe où, et tirer de la
 *  même source les vignettes fixes de la fiche et du diaporama
 *  (window.MethodeAnimee.vignette). Aucune image, aucune
 *  bibliothèque, rien n'est enregistré.
 *
 *  Scènes : dissolution, dilution, etalonnage (T1-C5), resultante (T2-C3).
 * ============================================================ */
(function () {
'use strict';

/* ---------------------------------------------------------- outils */
var ENCRE = '#141a26', ROUGE = '#d6402b', GRIS = '#5d6270', OR = '#b28a1d', TITRE = "'Space Grotesk',sans-serif", MONO = "'IBM Plex Mono',monospace", COURS = "'Spectral',Georgia,serif";
var PI = Math.PI, cos = Math.cos, sin = Math.sin, abs = Math.abs, max = Math.max, min = Math.min;
function alea(g) { return function () { g = g + 0x6D2B79F5 | 0; var t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function lim(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
function lin(p, a, b) { return lim((p - a) / (b - a)); }
function seg(p, a, b) { var t = lin(p, a, b); return t * t * (3 - 2 * t); }
function mix(a, b, t) { return a + (b - a) * t; }
function rgba(c, k) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (c[3] * (k == null ? 1 : k)).toFixed(3) + ')'; }
function mixc(a, b, t) { return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t), mix(a[3], b[3], t)]; }
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function ell(c, x, y, rx, ry, a, b) { c.beginPath(); c.ellipse(x, y, max(.01, rx), max(.01, ry), 0, a || 0, b == null ? 2 * PI : b); }
function trait(c, pts, coul, ep) { c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.strokeStyle = coul; c.lineWidth = ep; c.stroke(); }

/* L'eau distillée est presque incolore ; d = 0 (eau) … 1 (solution mère). */
var EAU = [178, 212, 226, .38];
var BLEU = { f: [20, 92, 190, .9], m: [70, 150, 226, .62], g: ['#1c5fc0', '#2f7fe0', '#5aa2f0', '#1a4c98', '#3c8be6', '#86bdf6'] };
var VIOLET = { f: [98, 18, 132, .95], m: [196, 84, 190, .56] };
function teinte(pal, d) { d = lim(d); return d < .28 ? mixc(EAU, pal.m, Math.pow(d / .28, .55)) : mixc(pal.m, pal.f, (d - .28) / .72); }

/* ------------------------------------------------------ décor commun */
var BASE = 400;                         // hauteur de la paillasse
function fond(c, v) {
  var g = c.createLinearGradient(0, v.y, 0, BASE);
  g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#eef4f6');
  c.fillStyle = g; c.fillRect(v.x - 5, v.y - 5, v.w + 10, BASE - v.y + 5);
  g = c.createLinearGradient(0, BASE, 0, BASE + 50);
  g.addColorStop(0, '#d9d2c2'); g.addColorStop(1, '#efeadd');
  c.fillStyle = g; c.fillRect(v.x - 5, BASE, v.w + 10, v.y + v.h - BASE + 5);
  trait(c, [[v.x - 5, BASE], [v.x + v.w + 5, BASE]], '#b9b09b', 1.2);
}
function ombre(c, x, rx, k) { c.save(); c.globalAlpha = .2 * (k == null ? 1 : k); c.fillStyle = ENCRE; ell(c, x, BASE + 3, rx, 5); c.fill(); c.restore(); }

/* ---------------------------------------------------- fiole jaugée */
var F = (function () {
  var P = [], h, e, r, RJ = 178, HT = 240;
  for (h = 0; h <= HT; h += 1) {
    e = 60 * Math.sqrt(max(0, 1 - Math.pow((h - 50) / 60, 2)));
    r = h < 50 ? e : Math.pow(Math.pow(e, 4) + Math.pow(12.5, 4), .25);
    if (h > HT - 5) r = 12.5 + (h - HT + 5) * .8;
    P.push(r);
  }
  // table des volumes (0 … 1 au trait de jauge) et points d'échantillonnage pour la fiole penchée
  var V = [0], i, j, k, pts = [];
  for (i = 1; i <= HT; i++) V.push(V[i - 1] + PI * P[i] * P[i]);
  var tot = V[RJ];
  for (i = 0; i < HT; i += 3) for (j = -9; j <= 9; j++) { k = j / 9.5; pts.push([k * P[i], i + 1.5, 2 * P[i] * Math.sqrt(1 - k * k) * P[i] / 9.5 * 3 / tot]); }
  return { P: P, V: V, tot: tot, RJ: RJ, HT: HT, pts: pts, piv: 78,
    r: function (h) { return P[max(0, min(HT, Math.round(h)))]; },
    niveau: function (f) { var a = 0, b = HT, m; f *= tot; while (b - a > 1) { m = a + b >> 1; if (V[m] < f) a = m; else b = m; } return a + (f - V[a]) / (V[b] - V[a] || 1); } };
})();
var CACHE = {};
/* hauteur du liquide (repère monde, relative au pivot, y vers le bas) quand la fiole est penchée */
function niveauPenche(f, a) {
  var cle = f.toFixed(3) + '|' + a.toFixed(1); if (CACHE[cle] != null) return CACHE[cle];
  var s = sin(a * PI / 180), k = cos(a * PI / 180), L = F.pts.map(function (p) { return [p[0] * s - (p[1] - F.piv) * k, p[2]]; }).sort(function (u, v) { return v[0] - u[0]; }), v = 0, i = 0;
  while (i < L.length && v < f) { v += L[i][1]; i++; }
  return CACHE[cle] = L[min(i, L.length - 1)][0];
}
function contourFiole(c) {
  var h; c.beginPath(); c.moveTo(-F.P[0], 0);
  for (h = 1; h <= F.HT; h++) c.lineTo(-F.P[h], -h);
  for (h = F.HT; h >= 0; h--) c.lineTo(F.P[h], -h);
  c.closePath();
}
/* o : x, y (centre de la base), ech, V (0…1), haut, bas (teintes), angle, houle, grains(c), bouchon (0…1), nom */
function fiole(c, o) {
  var e = o.ech || 1, a = o.angle || 0, piv = F.piv;
  c.save(); c.translate(o.x, o.y); c.scale(e, e); c.translate(0, -piv); c.rotate(a * PI / 180); c.translate(0, piv);
  // verre, face arrière
  contourFiole(c);
  var g = c.createLinearGradient(-60, 0, 60, 0);
  g.addColorStop(0, 'rgba(150,185,200,.42)'); g.addColorStop(.18, 'rgba(205,226,234,.22)'); g.addColorStop(.6, 'rgba(235,245,248,.18)'); g.addColorStop(1, 'rgba(140,178,195,.42)');
  c.fillStyle = g; c.fill();
  ell(c, 0, -F.HT, F.P[F.HT], 3.6); c.fillStyle = 'rgba(225,238,243,.8)'; c.fill(); c.strokeStyle = '#33434f'; c.lineWidth = 1.2; c.stroke();
  // liquide
  if (o.V > .0005) {
    c.save(); contourFiole(c); c.clip();
    c.translate(0, -piv); c.rotate(-a * PI / 180);           // repère monde centré sur le pivot
    var droit = abs(a) < .6 && !o.houle, hn = droit ? F.niveau(o.V) : 0, y0 = droit ? piv - hn : niveauPenche(o.V, a), hl = o.houle || 0;
    if (hl) c.rotate(hl * PI / 180);
    g = c.createLinearGradient(0, y0, 0, y0 + (abs(a) < 20 ? max(24, piv - y0) : 130));
    g.addColorStop(0, rgba(o.haut)); g.addColorStop(1, rgba(o.bas || o.haut));
    c.fillStyle = g; c.fillRect(-260, y0, 520, 520);
    var rs = droit ? F.r(hn) : largeurSurface(a, y0), xs = droit ? 0 : rs[0], w = droit ? rs : rs[1], ry = droit ? (w < 16 ? 0 : min(9, w * .16)) : min(8, w * .15);
    if (ry) { ell(c, xs, y0, w, ry); c.fillStyle = rgba(mixc(o.haut, [255, 255, 255, .7], .45)); c.fill(); c.strokeStyle = rgba(mixc(o.haut, [40, 60, 90, .8], .35), .7); c.lineWidth = .9; c.stroke(); }
    else menisque(c, 0, y0, w, o.haut, 1);
    c.restore();
  }
  if (o.grains) { c.save(); contourFiole(c); c.clip(); o.grains(c); c.restore(); }
  // ombrage des bords, reflets, contour
  c.save(); contourFiole(c); c.clip();
  g = c.createRadialGradient(-8, -54, 26, 0, -50, 62);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.8, 'rgba(20,45,70,.03)'); g.addColorStop(1, 'rgba(15,40,65,.24)');
  c.fillStyle = g; c.fillRect(-62, -112, 124, 112);
  c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.82)'; c.lineWidth = 6; c.beginPath(); c.arc(0, -50, 47, PI * 1.03, PI * 1.33); c.stroke();
  c.lineWidth = 3; c.beginPath(); c.arc(0, -50, 47, PI * 1.38, PI * 1.43); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.beginPath(); c.arc(0, -50, 50, PI * .08, PI * .3); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-7.2, -228); c.lineTo(-7.2, -126); c.stroke();
  c.restore();
  contourFiole(c); c.lineJoin = 'round'; c.strokeStyle = '#2b3a46'; c.lineWidth = 2; c.stroke();
  // trait de jauge : le demi-tour visible
  ell(c, 0, -F.RJ, 13.4, 2.6, 0, PI); c.strokeStyle = ROUGE; c.lineWidth = 2.4; c.stroke();
  if (o.nom) { c.font = '600 13px ' + MONO; c.textAlign = 'center'; c.fillStyle = 'rgba(20,26,38,.78)'; c.fillText(o.nom, 0, -30); }
  if (o.bouchon > 0) { var d = (1 - o.bouchon) * 70; c.globalAlpha = lim(o.bouchon * 3); bouchon(c, 0, -F.HT - d); }
  c.restore();
}
function largeurSurface(a, y0) {
  var s = sin(a * PI / 180), k = cos(a * PI / 180), m = 1e9, M = -1e9, h, r, x, y, j;
  for (h = 0; h <= F.HT; h += 2) { r = F.P[h]; for (j = -1; j <= 1; j += .125) { y = j * r * s - (h - F.piv) * k; if (abs(y - y0) < 3) { x = j * r * k + (h - F.piv) * s; m = min(m, x); M = max(M, x); } } }
  return M < m ? [0, 1] : [(m + M) / 2, (M - m) / 2];
}
/* surface dans un tube étroit : le liquide monte le long du verre */
function menisque(c, x, y, r, coul, s) {
  c.beginPath(); c.moveTo(x - r, y - 3.6 * s); c.quadraticCurveTo(x, y + 3.2 * s, x + r, y - 3.6 * s); c.lineTo(x + r, y + 1); c.lineTo(x - r, y + 1); c.closePath(); c.fillStyle = rgba(coul); c.fill();
  c.beginPath(); c.moveTo(x - r, y - 3.6 * s); c.quadraticCurveTo(x, y + 3.2 * s, x + r, y - 3.6 * s); c.strokeStyle = rgba(mixc(coul, [20, 30, 60, 1], .5)); c.lineWidth = 1; c.stroke();
}
function bouchon(c, x, y) {
  var g = c.createLinearGradient(x - 14, 0, x + 14, 0); g.addColorStop(0, '#8fa3b0'); g.addColorStop(.35, '#e6eef2'); g.addColorStop(1, '#8398a6');
  c.beginPath(); c.moveTo(x - 9.5, y + 17); c.lineTo(x - 12, y - 1); c.lineTo(x - 17, y - 5); c.lineTo(x - 17, y - 15); c.quadraticCurveTo(x, y - 20, x + 17, y - 15); c.lineTo(x + 17, y - 5); c.lineTo(x + 12, y - 1); c.lineTo(x + 9.5, y + 17); c.closePath();
  c.fillStyle = g; c.fill(); c.strokeStyle = '#2b3a46'; c.lineWidth = 1.7; c.lineJoin = 'round'; c.stroke();
}

/* --------------------------------------------------- petit matériel */
function balance(c, x, lecture, w) {
  w = w || 158; ombre(c, x, w * .56);
  var g = c.createLinearGradient(0, BASE - 50, 0, BASE); g.addColorStop(0, '#fbfbf8'); g.addColorStop(1, '#d3d6d6');
  c.beginPath(); c.moveTo(x - w / 2 + 10, BASE - 46); c.lineTo(x + w / 2 - 10, BASE - 46); c.lineTo(x + w / 2, BASE - 6); c.quadraticCurveTo(x + w / 2, BASE, x + w / 2 - 7, BASE); c.lineTo(x - w / 2 + 7, BASE); c.quadraticCurveTo(x - w / 2, BASE, x - w / 2, BASE - 6); c.closePath();
  c.fillStyle = g; c.fill(); c.strokeStyle = '#2b3a46'; c.lineWidth = 1.8; c.lineJoin = 'round'; c.stroke();
  rr(c, x - 46, BASE - 36, 92, 27, 4); c.fillStyle = '#1d2a26'; c.fill(); rr(c, x - 43, BASE - 33, 86, 21, 2.5); g = c.createLinearGradient(0, BASE - 33, 0, BASE - 12); g.addColorStop(0, '#c4dcc0'); g.addColorStop(1, '#a9c8a6'); c.fillStyle = g; c.fill();
  c.font = '600 17px ' + MONO; c.textAlign = 'right'; c.fillStyle = '#12201a'; c.fillText(lecture, x + 37, BASE - 16);
  c.fillStyle = '#9aa6ab'; ell(c, x + w / 2 - 18, BASE - 22, 5, 5); c.fill(); ell(c, x - w / 2 + 18, BASE - 22, 5, 5); c.fill();
  // plateau
  c.fillStyle = '#a4adb2'; c.fillRect(x - 11, BASE - 60, 22, 15); c.strokeStyle = '#2b3a46'; c.lineWidth = 1.3; c.strokeRect(x - 11, BASE - 60, 22, 15);
  c.beginPath(); c.ellipse(x, BASE - 58, 60, 9.5, 0, 0, PI); c.lineTo(x - 60, BASE - 62); c.ellipse(x, BASE - 62, 60, 9.5, 0, PI, 0, true); c.closePath(); c.fillStyle = '#8c979d'; c.fill(); c.stroke();
  g = c.createLinearGradient(x - 60, 0, x + 60, 0); g.addColorStop(0, '#dfe5e8'); g.addColorStop(.4, '#fbfcfd'); g.addColorStop(1, '#c6ced2'); ell(c, x, BASE - 62, 60, 9.5); c.fillStyle = g; c.fill(); c.stroke();
}
/* un grain : un petit cristal à facettes */
function grain(c, x, y, t, g) {
  if (t < .25) return; c.save(); c.translate(x, y); c.rotate(g.a); c.scale(t, t);
  c.beginPath(); g.p.forEach(function (q, i) { i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); c.fillStyle = g.c; c.fill(); c.strokeStyle = 'rgba(8,30,80,.55)'; c.lineWidth = .22; c.stroke();
  c.beginPath(); c.moveTo(g.p[0][0], g.p[0][1]); c.lineTo(g.p[1][0], g.p[1][1]); c.lineTo(g.p[2][0] * .2, g.p[2][1] * .2); c.closePath(); c.fillStyle = 'rgba(255,255,255,.42)'; c.fill();
  c.restore();
}
function lotDeGrains(n, graine, pal, l, h) {
  var R = alea(graine), L = [], i, k, m;
  for (i = 0; i < n; i++) {
    var u = Math.pow((i + 6) / (n + 6), .42), x = (R() + R() - 1) * u, p = []; m = 5 + (R() * 2 | 0);
    for (k = 0; k < m; k++) { var a = 2 * PI * (k + R() * .5) / m, q = .72 + R() * .45; p.push([cos(a) * q, sin(a) * q * .84]); }
    L.push({ x: x * l, y: -h * u * Math.pow(max(0, 1 - abs(x) / u), .8) * (.93 + R() * .12) - R() * .8, t: 1.35 + R() * R() * 1.9, a: R() * 6.3, c: pal[R() * pal.length | 0], p: p, u: R(), v: R(), w: R(), s: R() });
  }
  return L;
}
/* coupelle de pesée (nacelle blanche), fond en (0, 0) du repère courant */
function coupelleDos(c) { ell(c, 0, -14, 46, 7.5); var g = c.createLinearGradient(-46, 0, 46, 0); g.addColorStop(0, '#cfd8dd'); g.addColorStop(.5, '#eef2f4'); g.addColorStop(1, '#dfe6ea'); c.fillStyle = g; c.fill(); c.strokeStyle = '#2b3a46'; c.lineWidth = 1.5; c.stroke(); }
function coupelleFace(c) {
  c.beginPath(); c.moveTo(-46, -14); c.quadraticCurveTo(-40, 1, -26, 2); c.lineTo(26, 2); c.quadraticCurveTo(40, 1, 46, -14); c.ellipse(0, -14, 46, 7.5, 0, 0, PI); c.closePath();
  var g = c.createLinearGradient(-46, 0, 46, 0); g.addColorStop(0, '#e3e9ec'); g.addColorStop(.3, '#ffffff'); g.addColorStop(1, '#cdd6db'); c.fillStyle = g; c.fill(); c.strokeStyle = '#2b3a46'; c.lineWidth = 1.6; c.lineJoin = 'round'; c.stroke();
}
function spatule(c, x, y, a, tas) {
  c.save(); c.translate(x, y); c.rotate(a);
  if (tas) tas(c);
  var g = c.createLinearGradient(0, -5, 0, 5); g.addColorStop(0, '#f4f7f8'); g.addColorStop(.5, '#b9c4ca'); g.addColorStop(1, '#87949b');
  c.beginPath(); c.moveTo(0, -1); c.quadraticCurveTo(-1, 5, 8, 5.4); c.lineTo(28, 5); c.quadraticCurveTo(34, 4.5, 37, 2.6); c.lineTo(118, 2.2); c.quadraticCurveTo(121, 0, 118, -2.2); c.lineTo(37, -2); c.lineTo(33, -.6); c.lineTo(4, -.4); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = '#2b3a46'; c.lineWidth = 1.4; c.lineJoin = 'round'; c.stroke();
  c.restore();
}
var HE = 62;                             // hauteur de l'entonnoir au-dessus du col
function entonnoirDos(c, x, y) { ell(c, x, y - HE, 40, 7); c.fillStyle = 'rgba(196,220,230,.4)'; c.fill(); c.strokeStyle = '#2b3a46'; c.lineWidth = 1.4; c.stroke(); }
function entonnoirFace(c, x, y) {
  c.beginPath(); c.moveTo(x - 40, y - HE); c.lineTo(x - 5.4, y - 14); c.lineTo(x - 5, y + 34); c.lineTo(x + 5, y + 42); c.lineTo(x + 5.4, y - 14); c.lineTo(x + 40, y - HE); c.ellipse(x, y - HE, 40, 7, 0, 0, PI); c.closePath();
  var g = c.createLinearGradient(x - 40, 0, x + 40, 0); g.addColorStop(0, 'rgba(150,185,200,.4)'); g.addColorStop(.35, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(140,178,195,.38)'); c.fillStyle = g; c.fill(); c.strokeStyle = '#2b3a46'; c.lineWidth = 1.8; c.lineJoin = 'round'; c.stroke();
  trait(c, [[x - 29, y - HE + 11], [x - 10, y - 19]], 'rgba(255,255,255,.85)', 2.6);
}
/* pissette d'eau distillée : bec en (bx, by), flacon à droite */
function pissette(c, bx, by, k, plein, muet, bras) {
  if (k <= 0) return; c.save(); c.globalAlpha = lim(k * 1.4); c.translate((1 - k) * 60, 0);
  var x = bx + (bras || 66), y = by + 14, w = 62, h = 104, g; plein = plein == null ? .72 : plein;
  function tube(col, ep) { c.beginPath(); c.moveTo(x + w / 2, y + 40); c.lineTo(x + w / 2, by - 26); c.quadraticCurveTo(x + w / 2, by - 40, x + w / 2 - 15, by - 39); c.lineTo(bx + 14, by - 31); c.quadraticCurveTo(bx, by - 28, bx, by - 12); c.lineTo(bx, by); c.strokeStyle = col; c.lineWidth = ep; c.lineCap = 'butt'; c.stroke(); }
  rr(c, x, y + 8, w, h, 11); g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#cfe0e8'); g.addColorStop(.3, '#f8fbfc'); g.addColorStop(1, '#c3d6df'); c.fillStyle = g; c.fill();
  c.save(); rr(c, x, y + 8, w, h, 11); c.clip(); c.fillStyle = 'rgba(150,200,222,.55)'; c.fillRect(x, y + 8 + h * (1 - plein), w, h); ell(c, x + w / 2, y + 8 + h * (1 - plein), w / 2, 4); c.fillStyle = 'rgba(205,232,242,.95)'; c.fill(); trait(c, [[x + 9, y + 24], [x + 9, y + h - 8]], 'rgba(255,255,255,.85)', 4); c.restore();
  rr(c, x, y + 8, w, h, 11); c.strokeStyle = '#2b3a46'; c.lineWidth = 1.8; c.stroke();
  tube('#2b3a46', 6.4); tube('#e9f3f7', 3.4);
  rr(c, x + 13, y - 7, w - 26, 17, 3.5); g = c.createLinearGradient(x + 13, 0, x + w - 13, 0); g.addColorStop(0, '#2f7f95'); g.addColorStop(.4, '#6bb3c6'); g.addColorStop(1, '#2a7085'); c.fillStyle = g; c.fill(); c.strokeStyle = '#2b3a46'; c.lineWidth = 1.6; c.stroke();
  if (!muet) { c.font = '600 9.5px ' + MONO; c.textAlign = 'center'; c.fillStyle = '#2b3a46'; c.fillText('eau', x + w / 2, y + 72); c.fillText('distillée', x + w / 2, y + 83); }
  c.restore();
}
/* filet de liquide vertical ; phase fait courir les reflets */
function filet(c, x, y0, y1, coul, phase, ep) {
  if (y1 <= y0) return; ep = ep || 3; c.save(); c.lineCap = 'round';
  trait(c, [[x, y0], [x, y1]], rgba(mixc(coul, [60, 130, 165, .85], .35)), ep); c.setLineDash([7, 9]); c.lineDashOffset = -phase * 400; trait(c, [[x - ep * .15, y0], [x - ep * .15, y1]], 'rgba(255,255,255,.85)', ep * .42); c.restore();
}
function goutte(c, x, y, coul, r) { r = r || 3.2; c.beginPath(); c.moveTo(x, y - r * 2); c.quadraticCurveTo(x + r * 1.15, y - r * .3, x + r, y + r * .3); c.arc(x, y + r * .3, r, 0, PI); c.quadraticCurveTo(x - r * 1.15, y - r * .3, x, y - r * 2); c.fillStyle = rgba(mixc(coul, [50, 120, 160, .95], .3)); c.fill(); c.beginPath(); c.arc(x - r * .3, y + r * .1, r * .28, 0, 2 * PI); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); }
/* loupe sur le trait de jauge ; ecart : distance du bas du ménisque au trait (0 = juste) */
function loupe(c, x, y, R, k, ecart, coul, dep) {
  if (k <= 0) return; c.save(); c.globalAlpha = lim(k * 1.5);
  trait(c, [dep, [x + R * .86, y - R * .5]], GRIS, 1.2);
  R *= mix(.6, 1, k); ell(c, x, y, R, R); c.fillStyle = '#fbfdfe'; c.fill(); c.save(); ell(c, x, y, R, R); c.clip();
  var r = R * .56, yb = y + ecart, haut = R * .42;
  c.fillStyle = 'rgba(214,230,237,.5)'; c.fillRect(x - r, y - R, 2 * r, 2 * R);
  c.beginPath(); c.moveTo(x - r, yb - haut); c.bezierCurveTo(x - r * .72, yb - 2, x - r * .4, yb, x, yb); c.bezierCurveTo(x + r * .4, yb, x + r * .72, yb - 2, x + r, yb - haut); c.lineTo(x + r, y + R); c.lineTo(x - r, y + R); c.closePath(); c.fillStyle = rgba(coul); c.fill();
  c.beginPath(); c.moveTo(x - r, yb - haut); c.bezierCurveTo(x - r * .72, yb - 2, x - r * .4, yb, x, yb); c.bezierCurveTo(x + r * .4, yb, x + r * .72, yb - 2, x + r, yb - haut); c.strokeStyle = rgba(mixc(coul, [20, 30, 70, 1], .55)); c.lineWidth = 1.8; c.stroke();
  trait(c, [[x - r, y - R], [x - r, y + R]], '#2b3a46', 3.4); trait(c, [[x + r, y - R], [x + r, y + R]], '#2b3a46', 3.4);
  trait(c, [[x - r - 9, y], [x + r + 9, y]], ROUGE, 2.8); c.restore();
  ell(c, x, y, R, R); c.strokeStyle = '#2b3a46'; c.lineWidth = 3; c.stroke(); c.restore();
}
function becher(c, x, w, h, n, coul, face) {
  var r = w / 2, ry = r * .17, y1 = BASE - 2, y0 = y1 - h, yl = y1 - n, g;
  if (!face) {
    ombre(c, x, r * 1.12); ell(c, x, y0, r, ry); c.fillStyle = 'rgba(214,230,237,.45)'; c.fill(); c.strokeStyle = '#2b3a46'; c.lineWidth = 1.5; c.stroke();
    c.beginPath(); c.moveTo(x - r, yl); c.lineTo(x - r, y1 - ry); c.ellipse(x, y1 - ry, r, ry, 0, PI, 0, true); c.lineTo(x + r, yl); c.closePath(); g = c.createLinearGradient(x - r, 0, x + r, 0); g.addColorStop(0, rgba(mixc(coul, [20, 10, 50, 1], .25))); g.addColorStop(.35, rgba(coul)); g.addColorStop(1, rgba(mixc(coul, [20, 10, 50, 1], .3))); c.fillStyle = g; c.fill();
    ell(c, x, yl, r, ry); c.fillStyle = rgba(mixc(coul, [255, 255, 255, .9], .28)); c.fill(); c.strokeStyle = rgba(mixc(coul, [20, 10, 50, 1], .5)); c.lineWidth = .9; c.stroke(); return;
  }
  c.beginPath(); c.moveTo(x - r, y0); c.lineTo(x - r, y1 - ry); c.ellipse(x, y1 - ry, r, ry, 0, PI, 0, true); c.lineTo(x + r, y0); c.strokeStyle = '#2b3a46'; c.lineWidth = 2; c.stroke();
  ell(c, x, y0, r, ry, 0, PI); c.lineWidth = 1.8; c.stroke();
  trait(c, [[x - r + 7, y0 + 14], [x - r + 7, y1 - 16]], 'rgba(255,255,255,.7)', 4);
  for (var i = 1; i < 5; i++) { ell(c, x, y1 - ry - i * h * .17, r, ry, .25, .25 + (i % 2 ? .35 : .55)); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.5; c.stroke(); }
}
/* pipette jaugée, pointe en bas ; q = volume restant (1 = plein jusqu'au trait) */
var PIP = (function () {
  var P = [], h, e, HT = 206, RJ = 158, V = [0], i;
  for (h = 0; h <= HT; h++) { e = 12 * Math.sqrt(max(0, 1 - Math.pow((h - 98) / 27, 2))); P.push(h < 15 ? 1.3 + h * .13 : Math.pow(Math.pow(e, 3) + 34, 1 / 3)); }
  for (i = 1; i <= HT; i++) V.push(V[i - 1] + P[i] * P[i]);
  return { P: P, HT: HT, RJ: RJ, niveau: function (q) { var c = q * V[RJ], j = 0; while (j < HT && V[j] < c) j++; return j; } };
})();
function pipette(c, x, y, q, coul, serre) {
  function forme(b, t) { var h; c.beginPath(); c.moveTo(-PIP.P[b], -b); for (h = b; h <= t; h++) c.lineTo(-PIP.P[h], -h); for (h = t; h >= b; h--) c.lineTo(PIP.P[h], -h); c.closePath(); }
  c.save(); c.translate(x, y); forme(0, PIP.HT); c.fillStyle = 'rgba(224,237,242,.6)'; c.fill();
  if (q > .002) { var t = PIP.niveau(q); forme(0, max(1, t)); c.fillStyle = rgba(coul); c.fill(); if (t > 8) menisque(c, 0, -t, PIP.P[t], coul, .5); }
  trait(c, [[-8, -88], [-8, -110]], 'rgba(255,255,255,.8)', 2.4);
  forme(0, PIP.HT); c.strokeStyle = '#2b3a46'; c.lineWidth = 1.6; c.lineJoin = 'round'; c.stroke(); trait(c, [[-6.6, -PIP.RJ], [6.6, -PIP.RJ]], ROUGE, 2.6);
  // propipette
  var Y = -PIP.HT, s = 1 - .13 * (serre || 0), g; rr(c, -6, Y - 10, 12, 18, 3); c.fillStyle = '#b8503a'; c.fill(); c.strokeStyle = '#2b3a46'; c.lineWidth = 1.5; c.stroke();
  c.beginPath(); c.moveTo(5, Y - 3); c.lineTo(17, Y - 3); c.lineTo(17, Y + 6); c.strokeStyle = '#2b3a46'; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#d67a62'; c.lineWidth = 2.4; c.stroke();
  ell(c, 0, Y - 29, 21 * s, 20); g = c.createRadialGradient(-7, Y - 37, 3, 0, Y - 29, 23); g.addColorStop(0, '#f6b5a2'); g.addColorStop(.5, '#d97358'); g.addColorStop(1, '#a94631'); c.fillStyle = g; c.fill(); c.strokeStyle = '#2b3a46'; c.lineWidth = 1.7; c.stroke();
  rr(c, -4.5, Y - 57, 9, 10, 2.5); c.fillStyle = '#b8503a'; c.fill(); c.lineWidth = 1.4; c.stroke(); c.restore();
}

/* ------------------------------------------------------ étiquettes
   Notées en repère monde, écrites à la fin en repère écran : elles
   gardent une taille lisible quel que soit le zoom ou l'écran. */
function Etiq(k) { this.L = []; this.k = k; }
Etiq.prototype.mot = function (t, x, y, cible, o) { if (!(o && o.a <= 0)) this.L.push({ t: t, x: x, y: y, c: cible, o: o || {} }); };

/* ================================================= 1. DISSOLUTION */
var XB = 140, XF = 410, YC = BASE - 64, POUDRE = null;
function dissolution(c, k, p, E, v) {
  var G = POUDRE || (POUDRE = lotDeGrains(560, 7, BLEU.g, 37, 27)), n = G.length, i, g;
  var col = BASE - F.HT, xc = XF, seche = 26;      // les derniers grains restent collés jusqu'au rinçage
  /* où est la coupelle ? */
  var cx = XB, cy = YC, ca = 0, vis = 1, ent = 0;
  if (k === 1) {
    var m = seg(p, 0, .2); cx = mix(XB, xc - 47, m); cy = mix(YC, col - HE - 26, m) - 46 * sin(PI * m); ca = 64 * seg(p, .22, .46) - 0; ent = seg(p, 0, .12);
  }
  if (k === 2) { vis = 1 - seg(p, 0, .07); cx = xc - 47 - 50 * (1 - vis); cy = col - HE - 26 - 26 * (1 - vis); ca = 64; ent = vis; }
  if (k === 3) vis = 0;
  var ang = ca * PI / 180;
  function monde(x, y) { return [cx + x * cos(ang) - y * sin(ang), cy + x * sin(ang) + y * cos(ang)]; }

  var ab = k < 2 ? 1 : k === 2 ? 1 - seg(p, 0, .1) : 0;
  if (ab) { c.save(); c.globalAlpha = ab; balance(c, XB, k === 0 ? virg(5 * pese(p)) + ' g' : k === 1 && p < .03 ? '5,00 g' : ''); c.restore(); }
  /* ---- fiole ---- */
  var V = 0, haut = EAU, bas = EAU, angle = 0, dx = 0, dy = 0, houle = 0, bch = 0, dis = 0;
  if (k === 1) V = .05 * seg(p, .74, .97);
  if (k >= 2) {
    V = k === 2 ? mix(.05, .667, lin(p, .08, .42)) : volumeFin(p);
    dis = k === 2 ? seg(p, .1, .93) : 1;
    var homog = k === 2 ? seg(p, .5, .9) : 1, d = .42 * dis * min(1.6, 1 / max(V, .3));
    haut = teinte(BLEU, d * mix(.18, 1, homog)); bas = teinte(BLEU, min(1, d * mix(1.9, 1, homog)));
  } else if (k === 1) bas = teinte(BLEU, .3 * seg(p, .78, .97));
  if (k === 2) { var env = seg(p, .5, .56) * (1 - seg(p, .94, 1)), w = (p - .5) * 62; angle = 9 * sin(w) * env; dx = 9 * sin(w - .6) * env; dy = -10 * env; houle = -7 * sin(w - .9) * env; bch = seg(p, .43, .49); }
  if (k === 3) { var f = finition(p); angle = f.angle; dy = f.dy; bch = f.bch; }
  var fx = xc + dx, fy = BASE - 1 + dy;
  if (k > 0 || !v.serre) ombre(c, xc, 46, 1 - min(1, abs(dy) / 90));
  if (ent > 0) { c.save(); c.globalAlpha = ent; entonnoirDos(c, xc, col - 60 * (1 - ent)); c.restore(); }
  fiole(c, { x: fx, y: fy, V: V, haut: haut, bas: bas, angle: angle, houle: houle, bouchon: bch, nom: '250 mL', grains: k === 0 || k === 3 ? null : function (c) {
    for (i = 0; i < n; i++) { g = G[i]; var q = dansFiole(g, i); if (q) grain(c, q[0], q[1], q[2], g); } } });

  /* position d'un grain dans la fiole (repère de la fiole) */
  function lache(i) { return i >= n - seche ? .72 + .16 * (i - n + seche) / seche : .28 + .36 * Math.pow(1 - i / n, .9) + .02 * G[i].u; }
  function fondF(i) { var g = G[n - 1 - i]; return [g.x * .72, -1.2 + g.y * .42]; }
  function dansFiole(g, i) {
    var t, b = fondF(i);
    if (k === 1) { t = p - lache(i) - .062; if (t < 0) return null; t = lim(t / .045); return [mix((g.u - .5) * 7, b[0], t * t), mix(-F.HT + 40, b[1], t * t), g.t]; }
    var tai = g.t * Math.pow(1 - lin(dis, .3 + .25 * g.s, .68 + .32 * g.v), .6); if (tai < .3) return null;
    var tour = seg(p, .5, .58), a = g.u * 6.3 + (p - .5) * (34 + 14 * g.w), hh = mix(5, max(16, F.niveau(V) - 6), abs((g.v * 2 + p * (7 + 6 * g.s)) % 2 - 1)), R = F.r(hh) * .93 * Math.sqrt(g.w);
    var jet = seg(p, .09, .2) * (1 - tour) * 5; return [mix(b[0] + jet * sin(p * 90 + g.u * 9), R * cos(a), tour), mix(b[1] - jet * (1 + sin(p * 70 + g.v * 9)), -hh, tour), tai];
  }

  /* ---- coupelle, poudre, entonnoir ---- */
  if (vis > 0) {
    c.save(); c.globalAlpha = vis; c.save(); c.translate(cx, cy); c.rotate(ang); coupelleDos(c); c.restore();
    if (k < 2) for (i = 0; i < n; i++) {
      g = G[i];
      if (k === 0) {
        var ti = tombe(i, n), t = p - ti; if (t < 0) continue; t = lim(t / .035); var s = bout(ti);
        grain(c, mix(s[0] + (g.u - .5) * 15, cx + g.x, t), mix(s[1] + 2, cy - 6 + g.y, t * t), g.t, g); continue;
      }
      var L = lache(i), gl = seg(p, L - .07, L), sx = mix(g.x, 45 + (g.u - .5) * 3, gl), sy = mix(-6 + g.y, -13 + (g.v - .5) * 5, gl);
      if (i >= n - seche) { gl = seg(p, .3, .5); sx = mix(g.x, g.x * .7 + 6, gl); sy = mix(-6 + g.y, -5.5 - g.v * 3, gl); if (p > L - .03) { var gz = seg(p, L - .03, L); sx = mix(sx, 46, gz); sy = mix(sy, -13, gz); } }
      var q = monde(sx, sy);
      if (p > L) {                         // chute dans le cône, puis glissade vers la tige
        t = (p - L) / .062; if (t > 1) continue; var cote = (g.v - .5) * 38, yk = col - HE + 14 + abs(cote) * .1;
        q = t < .4 ? [mix(q[0], xc + cote, t / .4), mix(q[1], yk, t * t / .16)] : t < .8 ? [mix(xc + cote, xc + (g.u - .5) * 6, (t - .4) / .4), mix(yk, col - 12, (t - .4) / .4)] : [xc + (g.u - .5) * 6, mix(col - 12, col + 38, (t - .8) / .2)];
      }
      grain(c, q[0], q[1], g.t, g);
    }
    c.save(); c.translate(cx, cy); c.rotate(ang); if (k === 0 || ca < 30) coupelleFace(c); else { c.globalAlpha = vis * .55; coupelleFace(c); } c.restore(); c.restore();
  }
  if (ent > 0) { c.save(); c.globalAlpha = ent; entonnoirFace(c, xc, col - 60 * (1 - ent)); c.restore(); }

  /* ---- gestes propres à chaque étape ---- */
  if (k === 0) {
    var b = bout(p), charge = p < .52 ? 1 - lin(p, .13, .45) : 1 - lin(p, .66, .84);
    spatule(c, b[0], b[1], b[2], function (c) { var N = 46 * charge | 0, j; for (j = 0; j < N; j++) { g = G[j * 7 % n]; grain(c, 5 + g.u * 24, -1 - g.v * 7 * (1 - abs(g.u - .5)) * (.35 + .65 * charge), g.t, g); } });
    E.mot('spatule', b[0] + 96, b[1] - 8, [b[0] + 84 * cos(b[2]), b[1] + 84 * sin(b[2])], { a: b[3] }); E.mot('coupelle', XB - 88, YC - 42, [XB - 40, YC - 9]); E.mot('balance', XB - 78, BASE + 22, null, { ctr: 1 });
  }
  if (k === 1) {
    E.mot('coupelle', xc - 128, col - HE - 60, [cx - 14, cy - 30], { a: seg(p, .2, .26) }); E.mot('entonnoir', xc + 92, col - 26, [xc + 27, col - 40], { a: seg(p, .12, .2) * (1 - seg(p, .62, .67)) }); E.mot('fiole jaugée', xc + 118, BASE - 96, [xc + 59, BASE - 62], { a: seg(p, .12, .2) });
    var kp = seg(p, .64, .7) * (1 - seg(p, .96, 1)), gl2 = seg(p, .82, .87), lev = monde(46, -13), px = mix(cx + 4, xc + 6, gl2), py = mix(cy - 40, col - HE - 40, gl2), surC = p > .71 && p < .83, surE = p > .865 && p < .955;
    pissette(c, px, py, kp, .72, false, mix(96, 66, gl2));
    if (surC) { filet(c, px, py, cy - 2, EAU, p, 2.6); trait(c, [[px, cy - 2], [mix(px, lev[0], .5), mix(cy, lev[1], .35)], lev], 'rgba(120,170,196,.75)', 2.6); filet(c, lev[0], lev[1], col - HE + 14, EAU, p, 2.4); }
    if (surE) filet(c, px, py, col - HE + 8, EAU, p, 2.6);
    if (surC || surE) { filet(c, xc, col - 12, col + 38, EAU, p, 2.4); goutte(c, xc, mix(col + 44, BASE - 16, (p * 22) % 1), EAU); }
    var w1 = seg(p, .7, .73) * (1 - seg(p, .82, .85)), w2 = seg(p, .85, .88) * (1 - seg(p, .96, .99));
    E.mot(v.petit ? 'rincer' : 'rincer la coupelle', xc - 118, col - 4, [cx + 6, cy + 14], { c: '#1f6c84', a: w1 }); E.mot(v.petit ? 'rincer' : "rincer l’entonnoir", xc - 118, col - 4, [xc - 20, col - 34], { c: '#1f6c84', a: w2 });
  }
  if (k === 2) {
    pissette(c, xc, col - 26, seg(p, .04, .1) * (1 - seg(p, .41, .46)), .7 - .25 * lin(p, .08, .42)); if (p > .09 && p < .42) filet(c, xc, col - 26, BASE - F.niveau(V) - 2, EAU, p, 3.2);
    var yd = BASE - F.niveau(.667); c.save(); c.globalAlpha = seg(p, .1, .2) * (1 - seg(p, .5, .54)); c.setLineDash([5, 4]); trait(c, [[xc - 86, yd], [xc - 62, yd]], ENCRE, 1.6); c.restore(); E.mot('aux deux tiers', xc - 92, yd + 4, null, { fin: 1, a: seg(p, .1, .2) * (1 - seg(p, .5, .54)), c: ENCRE });
    E.mot('boucher, agiter', xc - 100, BASE - 40, null, { fin: 1, a: seg(p, .5, .56), c: ENCRE });
  }
  if (k === 3) completer(c, p, E, xc, BASE - 1, 1, haut, V, 'solution prête', v);
}
function virg(x) { return x.toFixed(2).replace('.', ','); }
function tombe(i, n) { var u = i / n; return u < .76 ? .13 + .32 * u / .76 : .66 + .18 * (u - .76) / .24; }
function pese(p) { return p < .5 ? .76 * lin(p, .15, .475) : .76 + .24 * lin(p, .68, .87); }
/* bout de la spatule : deux voyages, le second pour ajuster */
function bout(p) {
  var a = seg(p, 0, .1) * (1 - seg(p, .49, .56)), b = seg(p, .58, .65) * (1 - seg(p, .88, .97)), m = max(a, b), tap = ((p > .13 && p < .46) || (p > .66 && p < .85)) ? 1 : 0;
  return [mix(XB + 175, XB + 4 + 6 * sin(p * 40), m), mix(YC - 150, YC - 62 + tap * 2.6 * abs(sin(p * 210)), m), -.62 + .1 * m - .22 * (tap ? 1 : 0) * seg(p, .1, .16), seg(m, .6, .95)];
}
/* étape 4, commune à la dissolution et à la dilution : compléter, boucher, retourner */
function volumeFin(p) { var n = F.niveau(.667), v = mix(.667, .984, seg(p, .06, .24)), i; for (i = 0; i < 6; i++) v += (1 - .984) / 6 * seg(p, .3 + .037 * i, .315 + .037 * i); return min(1, v); }
function finition(p) {
  var l = seg(p, .62, .68) * (1 - seg(p, .95, 1)), t = lin(p, .68, .95), a = 0; a = 180 * (seg(t, 0, .2) - seg(t, .25, .45) + seg(t, .5, .7) - seg(t, .75, .97));
  return { angle: a, dy: -112 * l, bch: max(1 - seg(p, 0, .04), seg(p, .55, .61)) };
}
function completer(c, p, E, x, y, e, coul, V, fin, v) {
  var col = y - F.HT * e, yj = y - F.RJ * e, kp = seg(p, .02, .07) * (1 - seg(p, .52, .57)), kl = seg(p, .22, .3) * (1 - seg(p, .56, .62)) + seg(p, .96, 1), h = y - F.niveau(V) * e, xl = x - 196, i;
  if (p > .07 && p < .235) filet(c, x, col - 22, h - 2, EAU, p, 2.6);
  for (i = 0; i < 6; i++) { var t = (p - .278 - .037 * i) / .026; if (t > 0 && t < 1) goutte(c, x, mix(col - 18, yj, t * t), EAU, 3); }
  var ec = 30 * (1 - lin(V, .984, 1)); loupe(c, xl, yj + 74, 47, min(1, kl), ec, coul, [x - 13 * e, yj + 7]);
  pissette(c, x, col - 22, kp, .5, v.serre); if (v.serre) { E.mot('eau', x + 128, col + 132, null, { ctr: 1, a: kp }); E.mot('distillée', x + 128, col + 132, null, { ctr: 1, l: 1, a: kp }); }
  E.mot('trait de jauge', x - 40 * e, yj + 4, [x - 14 * e, yj], { fin: 1, c: ROUGE, a: 1 - seg(p, .58, .62) + seg(p, .96, 1) });
  E.mot('bas du ménisque', xl, yj + 142, null, { ctr: 1, c: ENCRE, a: min(1, kl) }); E.mot('sur le trait', xl, yj + 142, null, { ctr: 1, l: 1, c: ROUGE, g: 700, a: min(1, kl) * seg(p, .49, .53) });
  E.mot('boucher, retourner', x - 112, y - 26, null, { fin: 1, c: ENCRE, a: seg(p, .6, .66) * (1 - seg(p, .94, .98)) });
  E.mot(fin, x, BASE + 22, null, { ctr: 1, c: ENCRE, g: 700, a: seg(p, .96, 1) });
}

/* ==================================================== 2. DILUTION */
var XM = 120, XD = 400, ED = .84, D0 = .95;
var ASPIRE = 1.013;      // on aspire juste au-dessus du trait, puis on redescend : jamais jusqu'à la propipette
function dilution(c, k, p, E, v) {
  var mere = teinte(VIOLET, D0), col = BASE - 1 - F.HT * ED, x, y, q = 0, serre = 0, V = 0, haut = EAU, bas = EAU, angle = 0, dx = 0, dy = 0, houle = 0, bch = 0;
  var yBas = BASE - 16, yHaut = BASE - 142;
  /* pipette */
  var haute = 0;
  if (k === 0) { y = mix(yHaut, yBas, seg(p, .04, .2)); y = mix(y, yHaut, seg(p, .82, 1)); x = XM; q = ASPIRE * seg(p, .24, .6) - (ASPIRE - 1) * seg(p, .66, .77); serre = p < .24 ? 1 : 1 - lin(p, .24, .6); }
  if (k === 1) { var m = seg(p, .05, .27); x = mix(XM, XD - 5, m); y = mix(mix(yHaut, col - 18, seg(p, 0, .09)), col + 26, seg(p, .27, .38)); q = 1 - lin(p, .38, .84); haute = seg(p, .92, 1); y -= 34 * haute; }
  if (k === 2) { x = XD - 5; y = col - 8 - 120 * seg(p, 0, .08); haute = 1; }
  var abm = k < 2 ? 1 : k === 2 ? 1 - seg(p, 0, .1) : 0, nb = 66 - 9 * (k ? 1 : seg(p, .24, .6)); c.save(); c.globalAlpha = abm;
  if (abm) becher(c, XM, 104, 104, nb, mere);
  if (k === 0) pipette(c, x, y, q, mere, serre);
  if (abm) becher(c, XM, 104, 104, nb, mere, true); c.restore();
  if (k === 0 && p > .2 && p < .82) { c.save(); c.beginPath(); c.rect(XM - 51, BASE - 66, 102, 50); c.clip(); c.globalAlpha = .55; becher(c, XM, 104, 104, 58, mere); c.restore(); becher(c, XM, 104, 104, 58, mere, true); }
  /* fiole de 100 mL */
  if (k === 1) V = .1 * lin(p, .4, .86);
  if (k === 2) V = mix(.1, .667, lin(p, .1, .44)); if (k === 3) V = volumeFin(p);
  if (k) {
    var h = k === 1 ? 0 : k === 2 ? seg(p, .5, .9) : 1, d = D0 * .1 / max(V, .1), jet = k === 2 ? seg(p, .1, .44) : 0;
    // la quantité colorée se conserve : la teinte pâlit comme 1/V ; avant l'agitation, le fond reste plus foncé
    haut = teinte(VIOLET, k === 1 ? D0 : mix(d * mix(1, .35, jet), pale(V), h)); bas = teinte(VIOLET, k === 1 ? D0 : mix(min(D0, mix(D0, d * 2.6, jet)), pale(V), h));
  }
  if (k === 2) { var env = seg(p, .52, .58) * (1 - seg(p, .94, 1)), w = (p - .52) * 62; angle = 9 * sin(w) * env; dx = 9 * sin(w - .6) * env; dy = -10 * env; houle = -7 * sin(w - .9) * env; bch = seg(p, .46, .52); }
  if (k === 3) { var f = finition(p); angle = f.angle; dy = f.dy; bch = f.bch; }
  if (k || !v.petit) ombre(c, XD, 40, 1 - min(1, abs(dy) / 90));
  if (k === 1 || k === 2 && p < .1) { c.save(); c.globalAlpha = k === 2 ? 1 - seg(p, 0, .08) : 1; pipette(c, x, y, q, mere, k === 1 ? 0 : 0); c.restore(); }
  if (k === 1 && p > .38 && p < .86) filet(c, x + 1, y + 1, BASE - F.niveau(max(V, .004)) * ED - 1, mere, p, 2.4);
  if (k || !v.petit) fiole(c, { x: XD + dx, y: BASE - 1 + dy, ech: ED, V: V, haut: haut, bas: bas, angle: angle, houle: houle, bouchon: bch, nom: '100 mL' });
  if (k === 0) {
    E.mot('propipette', XM + 104, y - PIP.HT - 34, [XM + 21, y - PIP.HT - 30]); E.mot('pipette jaugée', XM + 116, y - 100, [XM + 13, y - 98]);
    E.mot('10 mL au trait', XM + 116, y - PIP.RJ + 4, [XM + 8, y - PIP.RJ], { c: ROUGE, a: seg(p, .5, .6) }); E.mot('solution mère', XM, BASE + 22, null, { ctr: 1, c: ENCRE });
  }
  if (k === 1) { E.mot('10 mL', x + 62, y - 98, [x + 13, y - 98], { a: seg(p, .2, .3), c: ENCRE }); if (v.petit && !v.serre) E.mot('fiole jaugée', XD, BASE + 22, null, { ctr: 1, a: seg(p, .1, .2) }); else E.mot('fiole jaugée', XD + 108, BASE - 78, [XD + 49, BASE - 52], { a: seg(p, .1, .2) }); E.mot('solution mère', XM, BASE + 22, null, { ctr: 1 }); }
  if (k === 2) {
    pissette(c, XD, col - 26, seg(p, .06, .12) * (1 - seg(p, .43, .48)), .7 - .2 * lin(p, .1, .44)); if (p > .11 && p < .44) filet(c, XD, col - 26, BASE - F.niveau(V) * ED - 2, EAU, p, 3);
    var yd = BASE - F.niveau(.667) * ED, al = seg(p, .12, .22) * (1 - seg(p, .52, .56)); c.save(); c.globalAlpha = al; c.setLineDash([5, 4]); trait(c, [[XD - 76, yd], [XD - 52, yd]], ENCRE, 1.6); c.restore(); E.mot('aux deux tiers', XD - 82, yd + 4, null, { fin: 1, a: al, c: ENCRE });
    E.mot('boucher, agiter', XD - 90, BASE - 34, null, { fin: 1, a: seg(p, .52, .58), c: ENCRE });
  }
  if (k === 3) completer(c, p, E, XD, BASE - 1, ED, haut, V, 'solution fille', v);
}
function pale(V) { return .17 / max(V, .2) * .92; }

/* ================================================== 3. ÉTALONNAGE */
var CO = [10, 20, 30, 40, 50, 60], RO = [1002, 1006, 1010, 1014, 1018, 1021], PENTE = 675 / 1750, ORD = 1011.8333 - 35 * PENTE, ROI = 1012, CI = (ROI - ORD) / PENTE;
var XT = 640;                              // la scène a deux postes : la paillasse, puis le graphique
function gx(q) { return XT + 92 + q / 70 * 408; } function gy(r) { return 352 - (r - 1000) / 24 * 268; }
function petite(c, x, y, d, nom, V, e) { fiole(c, { x: x, y: y, ech: e || .42, V: V == null ? 1 : V, haut: EAU, nom: '' }); if (nom) { c.font = '600 14px ' + TITRE; c.textAlign = 'center'; c.fillStyle = ENCRE; c.fillText(nom, x, y - 14); } }
function etalonnage(c, k, p, E, v) {
  var i, x, y, t, XP = 470, rang = function (i) { return 48 + i * 58; };
  if (k < 2) {
    /* le tableau de mesures, rempli au fur et à mesure ; plus gros sur un petit écran et sur la fiche */
    var TX = 18, TL = 188, TC = 58, gr = v.petit, th = gr ? 62 : 44, T0 = gr ? 30 : 48, fo = gr ? 19 : 14, col = function (i) { return TX + TL + TC * (i + .5); };
    rr(c, TX, T0, TL + 6 * TC, 2 * th, 6); c.fillStyle = '#fff'; c.fill(); c.fillStyle = '#f6f1e4'; c.fillRect(TX, T0, TL, th); c.fillStyle = '#ece8fa'; c.fillRect(TX, T0 + th, TL, th);
    c.strokeStyle = '#8b8f98'; c.lineWidth = 1.2; rr(c, TX, T0, TL + 6 * TC, 2 * th, 6); c.stroke(); trait(c, [[TX, T0 + th], [TX + TL + 6 * TC, T0 + th]], '#8b8f98', 1.2); for (i = 0; i < 6; i++) trait(c, [[TX + TL + TC * i, T0], [TX + TL + TC * i, T0 + 2 * th]], '#c9c4b6', 1.1);
    [['concentration', 'en masse', ENCRE], ['masse', 'volumique', '#4a3f9e']].forEach(function (m, j) {
      var y0 = T0 + j * th; c.textAlign = 'left'; c.font = '600 ' + fo + 'px ' + TITRE; c.fillStyle = m[2];
      if (gr) { c.fillText(j ? 'masse volumique' : m[0], TX + 9, y0 + 25); if (!j) c.fillText(m[1], TX + 9, y0 + 49); } else { c.fillText(m[0], TX + 9, y0 + 20); c.fillText(m[1], TX + 9, y0 + 37); }
      c.font = '500 ' + (gr ? 17 : 13) + 'px ' + MONO; c.fillStyle = GRIS; c.fillText('(g·L⁻¹)', TX + (gr ? j ? 9 : 102 : 118), y0 + (gr ? 49 : 30));
    });
    for (i = 0; i < 6; i++) { valeur(c, col(i), T0 + th / 2 + (gr ? 7 : 6), CO[i], k ? 1 : seg(p, .15 + .13 * i, .2 + .13 * i), ENCRE, gr); if (k) valeur(c, col(i), T0 + 1.5 * th + (gr ? 7 : 6), RO[i], seg(p, .1 + .155 * i, .125 + .155 * i), '#4a3f9e', gr); }
    /* paillasse : six fioles, puis la pesée de chacune */
    if (k === 1) balance(c, XP, lecture(p), 150);
    c.fillStyle = '#cfc6b2'; c.fillRect(20, BASE - 34, 348, 6); c.fillStyle = '#b9b09b'; c.fillRect(28, BASE - 28, 8, 28); c.fillRect(352, BASE - 28, 8, 28);
    for (i = 0; i < 6; i++) {
      t = k ? 1 : seg(p, .1 * i, .05 + .1 * i); if (!t) continue;
      x = rang(i); y = BASE - 34; var u = 0;
      if (k === 1) { var a = .03 + .155 * i; u = seg(p, a, a + .045) * (1 - seg(p, a + .105, a + .15)); }
      var X = mix(x, XP, u), Y = mix(y, BASE - 64, u) - 70 * sin(PI * u);
      c.save(); c.globalAlpha = t;
      var Ry = alea(i + 3), N = 9 * (i + 1), j2, sucre = !k ? 1 - seg(p, .13 + .13 * i, .2 + .13 * i) : 0;
      petite(c, X, Y, .06 + .15 * (i + 1), '', k ? 1 : seg(p, .1 + .13 * i, .2 + .13 * i), .47);
      if (sucre) for (j2 = 0; j2 < N; j2++) { var q1 = Ry(), q2 = Ry(), q3 = Ry(), dp = -.02 + .11 * i + .07 * q3, tt = lin(p, dp, dp + .05); if (tt <= 0) continue; var gx1 = X + (q1 - .5) * mix(7, 6 + 3.4 * Math.sqrt(N), tt * tt), gy1 = mix(Y - 150, Y - 3 - q2 * 1.1 * Math.sqrt(N) * (1 - abs(q1 - .5)), tt * tt); c.globalAlpha = sucre; c.fillStyle = '#fff'; c.strokeStyle = '#7d828c'; c.lineWidth = .7; c.save(); c.translate(gx1, gy1); c.rotate(q2 * 3); c.fillRect(-1.6, -1.6, 3.2, 3.2); c.strokeRect(-1.6, -1.6, 3.2, 3.2); c.restore(); }
      c.restore(); if (!k) E.mot((i + 1) + ' g', x, BASE - 164, null, { ctr: 1, c: ENCRE, g: 600, a: t });
    }
    if (!k) { if (v.petit) E.mot('masse de sucre pour 100 mL', 194, BASE - 194, null, { ctr: 1 }); else { E.mot('masse de sucre', 392, BASE - 164, null, { deb: 1, a: seg(p, .02, .1) }); E.mot('pour 100 mL', 392, BASE - 146, null, { deb: 1, a: seg(p, .02, .1) }); } E.mot('six solutions étalons', 194, BASE + 24, null, { ctr: 1, c: ENCRE, a: seg(p, .8, .9) }); }
    else { E.mot('masse de 100,0 mL', XP, BASE + 24, null, { ctr: 1, c: ENCRE }); }
    return;
  }
  /* graphique */
  c.fillStyle = '#fff'; c.fillRect(XT - 40, -60, 720, 560);
  c.lineCap = 'butt'; for (i = 0; i <= 7; i++) trait(c, [[gx(i * 10), gy(1000)], [gx(i * 10), gy(1024)]], '#e8e4d8', 1.2); for (i = 0; i <= 12; i++) trait(c, [[gx(0), gy(1000 + 2 * i)], [gx(70), gy(1000 + 2 * i)]], '#e8e4d8', 1.2);
  trait(c, [[gx(0), gy(1024) - 18], [gx(0), gy(1000)], [gx(70) + 18, gy(1000)]], ENCRE, 2); pointe(c, gx(0), gy(1024) - 22, -PI / 2, ENCRE, 9); pointe(c, gx(70) + 22, gy(1000), 0, ENCRE, 9);
  for (i = 0; i <= 7; i++) E.mot('' + i * 10, gx(i * 10), gy(1000) + 20, null, { ctr: 1, p: 1 }); for (i = 0; i <= 12; i += v.petit ? 2 : 1) E.mot('' + (1000 + 2 * i), gx(0) - 9, gy(1000 + 2 * i) + 5, null, { fin: 1, p: 1 });
  E.mot('concentration en masse (g·L⁻¹)', gx(35), gy(1000) + 42, null, { ctr: 1, c: ENCRE }); E.mot('masse volumique (g·L⁻¹)', gx(0) - 50, gy(1024) - 34, null, { deb: 1, c: ENCRE });
  t = k === 2 ? seg(p, .72, .95) : 1; if (t) trait(c, [[gx(6), gy(ORD + 6 * PENTE)], [gx(mix(6, 64, t)), gy(ORD + mix(6, 64, t) * PENTE)]], '#4a3f9e', 2.6);
  for (i = 0; i < 6; i++) {
    t = k === 2 ? lin(p, .06 + .1 * i, .15 + .1 * i) : 1; if (!t) continue; x = gx(CO[i]); y = gy(RO[i]);
    if (k === 2 && t < 1 || k === 2 && p < .16 + .1 * i) { c.save(); c.globalAlpha = .8; c.setLineDash([4, 4]); trait(c, [[x, gy(1000)], [x, mix(gy(1000), y, t)]], '#8d86c9', 1.4); trait(c, [[gx(0), y], [mix(gx(0), x, t), y]], '#8d86c9', 1.4); c.restore(); }
    if (t > .85) { var r = 5.5 * (t < 1 ? 1.35 : 1); ell(c, x, y, r, r); c.fillStyle = '#4a3f9e'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.stroke(); }
  }
  if (k === 2) E.mot('courbe d’étalonnage', gx(46), gy(1006), [gx(41.5), gy(ORD + 41.5 * PENTE) + 5], { a: seg(p, .9, 1), c: '#4a3f9e' });
  if (k === 3) {
    /* la solution à doser, pesée, puis lue sur la courbe */
    var a1 = seg(p, 0, .1), m = seg(p, .06, .2); c.save(); c.globalAlpha = a1; c.translate(gx(55.5) - 64 * .56, gy(1000.7) - (BASE + 12) * .56); c.scale(.56, .56); c.fillStyle = 'rgba(255,255,255,.94)'; rr(c, -6 + 70, BASE - 196, 208, 208, 10); c.fill(); c.strokeStyle = '#d8d3c4'; c.lineWidth = 1.4; c.stroke();
    balance(c, 168, p > .2 ? '101,2 g' : '', 150); petite(c, 168, BASE - 64 - 26 * (1 - m), .5, '?', 1, .46); c.restore();
    var pr = seg(p, .34, .56), pv = seg(p, .6, .8), Y = gy(ROI), XX = gx(CI);
    E.mot('1012', gx(0) - 9, Y + 5, null, { fin: 1, c: ROUGE, g: 700, p: 1, f: 1, a: seg(p, .26, .33) });
    if (p > .28) { ell(c, gx(0), Y, 5, 5); c.fillStyle = ROUGE; c.fill(); }
    if (pr) trait(c, [[gx(0), Y], [mix(gx(0), XX, pr), Y]], ROUGE, 3); if (pv) { trait(c, [[XX, Y], [XX, mix(Y, gy(1000), pv)]], ROUGE, 3); pointe(c, XX, mix(Y, gy(1000), pv), PI / 2, ROUGE, 11); }
    if (pr > .98) { ell(c, XX, Y, 6, 6); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = ROUGE; c.lineWidth = 2.6; c.stroke(); }
    E.mot('≈ 35 g·L⁻¹', XX - 11, gy(1003.4), null, { fin: 1, c: ROUGE, g: 700, f: 1, a: seg(p, .82, .9) });
  }
}
function valeur(c, x, y, v, a, f, gr) { if (!a) return; c.save(); c.globalAlpha = a; c.font = '600 ' + (gr ? 21 : 16) + 'px ' + MONO; c.textAlign = 'center'; c.fillStyle = f; c.fillText(v, x, y); c.restore(); }
function lecture(p) { for (var i = 5; i >= 0; i--) { var a = .03 + .155 * i; if (p > a + .04) return p < a + .115 ? (RO[i] / 10 * lin(p, a + .04, a + .055)).toFixed(1).replace('.', ',') + ' g' : ''; } return ''; }
function pointe(c, x, y, a, col, t) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.lineTo(-t, -t * .42); c.lineTo(-t * .78, 0); c.lineTo(-t, t * .42); c.closePath(); c.fillStyle = col; c.fill(); c.restore(); }

/* ================================================== 4. RÉSULTANTE */
var CM = 40, FO = [{ x: 4, y: -1, n: 'F', i: '1', c: '#4a3f9e' }, { x: 2, y: 2, n: 'F', i: '2', c: '#4a3f9e' }, { x: -2, y: 2, n: 'F', i: '3', c: '#4a3f9e' }], DEP = [372, 318];
function vecteur(c, E, x, y, f, a, ep, nom) {
  if (a <= 0) return; var X = x + f.x * CM, Y = y - f.y * CM, L = Math.hypot(X - x, Y - y), an = Math.atan2(Y - y, X - x), q = 13;
  c.save(); c.globalAlpha = a; if (f.t) c.setLineDash([10, 6]); trait(c, [[x, y], [X - cos(an) * q * .7, Y - sin(an) * q * .7]], f.c, ep || 3.4); c.setLineDash([]); pointe(c, X, Y, an, f.c, q + 2); c.restore();
  if (nom !== false) { var s = f.cote == null ? 1 : f.cote, d = f.loin || 24, mx = (x + X) / 2 + sin(an) * d * s, my = (y + Y) / 2 - cos(an) * d * s; E.mot(f.n, mx, my + 6, null, { vec: 1, i: f.i, s: f.s, c: f.c, a: a, ctr: 1 }); }
}
function resultante(c, k, p, E, v) {
  var i, x, y, X = DEP[0], Y = DEP[1];
  c.fillStyle = '#fff'; c.fillRect(v.x - 5, v.y - 5, v.w + 10, v.h + 10);
  /* papier quadrillé : un grand carreau = 1 cm */
  c.save(); c.globalAlpha = k ? 1 : seg(p, .1, .4); for (x = DEP[0] - 10 * CM; x < v.x + v.w + CM; x += CM) if (x > v.x - 2) trait(c, [[x, v.y], [x, v.y + v.h]], '#e2ebf0', 1.1); for (y = DEP[1] - 8 * CM; y < v.y + v.h + CM; y += CM) if (y > v.y - 2) trait(c, [[v.x, y], [v.x + v.w, y]], '#e2ebf0', 1.1); c.restore();
  /* le système et ses trois forces, à gauche */
  var S = [66, 190], loin = v.petit ? 38 : 24, net = k === 0 ? 1 : .32; c.save(); c.globalAlpha = 1; rr(c, 10, 62, 270, 236, 12); c.fillStyle = 'rgba(255,255,255,.93)'; c.fill(); c.strokeStyle = '#d8d3c4'; c.lineWidth = 1.4; c.stroke(); c.restore();
  E.mot(v.petit ? 'les forces' : 'les forces du système', 24, 86, null, { deb: 1, p: 1 });
  /* une force s'estompe au moment où elle PART : à l'étape III, F3 reste nette tant que F2 voyage */
  FO.forEach(function (f, j) { var part = k === 3 ? 1 : k === 2 ? [1, seg(p, .04, .1), seg(p, .52, .58)][j] : k === 1 && !j ? seg(p, .1, .16) : 0; vecteur(c, E, S[0] + 34, S[1] + 22, { x: f.x, y: f.y, n: f.n, i: f.i, c: f.c, loin: loin, cote: j ? 1 : -1 }, 1 - .62 * part, 3); });
  ell(c, S[0] + 34, S[1] + 22, 6, 6); c.fillStyle = ENCRE; c.fill();
  /* échelle */
  var ae = k ? 1 : seg(p, .3, .5); c.save(); c.globalAlpha = ae; trait(c, [[24, 404], [24 + CM, 404]], ENCRE, 3); trait(c, [[24, 398], [24, 410]], ENCRE, 2); trait(c, [[24 + CM, 398], [24 + CM, 410]], ENCRE, 2); c.restore(); E.mot('1 cm pour 100 N', 80, 409, null, { deb: 1, c: ENCRE, g: 600, a: ae });
  /* construction */
  var ad = k ? 1 : seg(p, .62, .8); if (ad) { c.save(); c.globalAlpha = ad; ell(c, X, Y, 6 + 10 * (1 - ad), 6 + 10 * (1 - ad)); c.fillStyle = ENCRE; c.fill(); c.restore(); E.mot('départ', X - 13, Y + 5, null, { fin: 1, a: ad * (k === 3 ? 0 : 1) }); }
  var ordre = [0, 1, 2], px = X, py = Y;
  function pose(j, t, op) {
    var f = FO[j], sx = S[0] + 34, sy = S[1] + 22, u = t * t * (3 - 2 * t), cote = j ? 1 - 2 * u : -1;
    if (t > 0) vecteur(c, E, mix(sx, px, u), mix(sy, py, u) - 30 * sin(PI * u), { x: f.x, y: f.y, n: f.n, i: f.i, c: f.c, loin: loin, cote: cote }, op == null ? 1 : op, 3.8);
    if (t >= 1) { px += f.x * CM; py -= f.y * CM; if (k === 2) { ell(c, px, py, 4, 4); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = ENCRE; c.lineWidth = 1.6; c.stroke(); } return true; }
  }
  if (k === 1) pose(0, lin(p, .1, .7));
  if (k === 2) { pose(0, 1); if (pose(1, lin(p, .04, .4))) pose(2, lin(p, .52, .88)); }
  if (k === 3) {
    var au = seg(p, .56, .64) * (1 - seg(p, .92, .98));
    var o1 = Math.max(0, 1 - 2 * au), o2 = p < .8 ? 1 : Math.max(0, 2 * au - 1); if (o1) { pose(0, 1, o1); pose(1, 1, o1); pose(2, 1, o1); }
    else { [2, 1, 0].forEach(function (j, r) { var f = FO[j], t = seg(p, .6 + .07 * r, .67 + .07 * r); vecteur(c, E, px, py, { x: f.x * t, y: f.y * t, n: f.n, i: f.i, c: f.c, loin: loin, cote: 1 }, t * o2, 3.8); if (t >= 1) { px += f.x * CM; py -= f.y * CM; } }); }
    var r = seg(p, .06, .34); vecteur(c, E, X, Y, { x: 4 * r, y: 3 * r, n: 'F', s: 1, c: OR, t: 1, loin: loin, cote: au >= .5 ? -1 : 1 }, r ? 1 : 0, 5, r > .7);
    ell(c, X, Y, 6, 6); c.fillStyle = ENCRE; c.fill();
    E.mot('5 cm, donc 500 N', X + 120, Y - 152, null, { ctr: 1, c: OR, g: 700, a: seg(p, .38, .48) * o1 }); E.mot('autre ordre, même résultante', X + 104, Y + 52, null, { ctr: 1, c: ENCRE, a: Math.max(0, 2 * au - 1) });
  }
}

/* ======================================================== catalogue */
var SCENES = {
  dissolution: { f: dissolution, d: [7.5, 9, 10, 13], L: 1.27, cam: [[[178, 306, 330]], [[300, 236, 540, 0], [404, 200, 560, .3]], [[404, 214, 520]], [[376, 222, 530]]], fin: [.4, .42, .3, .5], cadre: [[150, 312, 262], [400, 214, 470], [382, 214, 470], [376, 226, 510]], q: [.9, .43, .74, .53] },
  dilution: { f: dilution, d: [8, 8, 9.5, 13], L: 1.27, cam: [[[176, 214, 560]], [[300, 196, 600]], [[400, 226, 500]], [[376, 230, 520]]], cadre: [[176, 238, 440], [372, 190, 590], [376, 226, 470], [376, 232, 500]], q: [.72, .6, .76, .53] },
  etalonnage: { f: etalonnage, d: [8, 13, 9, 9], L: 1.27, cam: [[[284, 244, 570]], [[284, 244, 570]], [[XT + 278, 208, 600]], [[XT + 278, 208, 600]]], blanc: [0, 0, 1, 1], cadre: [[284, 244, 570], [284, 244, 570], [XT + 278, 208, 600], [XT + 278, 208, 600]], q: [1, .585, 1, 1] },
  resultante: { f: resultante, d: [5, 5, 8, 11], L: 1.42, cam: [[[322, 222, 640]], [[322, 222, 640]], [[322, 222, 640]], [[322, 222, 640]]], blanc: [1, 1, 1, 1], cadre: [[322, 222, 640], [322, 222, 640], [322, 222, 640], [322, 222, 640]], q: [1, 1, 1, .5] }
};
function camera(s, k, p) {
  var L = s.cam[k], a = L[0], b = L[1]; if (b) { var t = seg(p, a[3], b[3]); return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; }
  var av = k ? s.cam[k - 1][s.cam[k - 1].length - 1] : a, u = s.blanc && s.blanc[k] !== s.blanc[k - (k ? 1 : 0)] ? 1 : seg(p, 0, .1); return [mix(av[0], a[0], u), mix(av[1], a[1], u), mix(av[2], a[2], u)];
}
/* dessine la scène dans un contexte de L × H pixels CSS */
function peindre(c, nom, k, p, L, H, o) {
  var s = SCENES[nom], m = o && o.cadre ? s.cadre[k] : camera(s, k, p), z = L / m[2], v = { x: m[0] - m[2] / 2, y: m[1] - H / z / 2, w: m[2], h: H / z, serre: !!(o && o.cadre), petit: L < 400 }, E = new Etiq();
  c.save(); c.beginPath(); c.rect(0, 0, L, H); c.clip(); c.fillStyle = '#fff'; c.fillRect(0, 0, L, H); c.scale(z, z); c.translate(-v.x, -v.y); c.lineCap = 'round';
  if (!(s.blanc && s.blanc[k])) fond(c, v);
  s.f(c, k, p, E, v); c.restore();
  var T = o && o.police || (v.petit ? 11.5 : max(12.5, min(15, L / 34))); c.save();
  E.L.forEach(function (e) {
    var q = e.o, a = q.a == null ? 1 : lim(q.a), t = q.p ? T * .92 : T, x = (e.x - v.x) * z, y = (e.y - v.y) * z + (q.l || 0) * T * 1.25, al = q.ctr ? 'center' : q.fin ? 'right' : q.deb ? 'left' : null; c.globalAlpha = a;
    if (q.vec) return motVecteur(c, e, x, y, T * 1.35);
    c.font = (q.g || 500) + ' ' + t.toFixed(1) + 'px ' + MONO; var w = c.measureText(e.t).width, cx, cy;
    if (e.c) { cx = (e.c[0] - v.x) * z; cy = (e.c[1] - v.y) * z; }
    if (!al) al = cx < x ? 'left' : 'right';
    if (al === 'center') x = max(w / 2 + 5, min(L - w / 2 - 5, x)); else if (al === 'left') x = max(5, min(L - w - 5, x)); else x = max(w + 5, min(L - 5, x));
    y = max(t + 2, min(H - 5, y));
    if (e.c) { var bx = al === 'left' ? x - 4 : x + 4, by = y - t * .33; c.beginPath(); c.moveTo(bx, by); c.lineTo(cx, cy); c.strokeStyle = GRIS; c.lineWidth = 1.1; c.stroke(); ell(c, cx, cy, 1.9, 1.9); c.fillStyle = GRIS; c.fill(); }
    c.textAlign = al; c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = q.f ? 7 : 4; c.strokeText(e.t, x, y); c.fillStyle = q.c || GRIS; c.fillText(e.t, x, y);
  });
  c.restore();
}
function motVecteur(c, e, x, y, t) {
  var s = e.o.s ? '∑' : '', i = e.o.i || ''; c.font = 'italic 600 ' + t + 'px ' + COURS; var ws = 0, wf = c.measureText(e.t).width;
  if (s) { c.font = '600 ' + t + 'px ' + COURS; ws = c.measureText(s).width; } c.font = '600 ' + t * .62 + 'px ' + COURS; var wi = i ? c.measureText(i).width : 0, g = x - (ws + wf + wi) / 2;
  function ecrit(f, tx, X, Y) { c.font = f; c.textAlign = 'left'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 4; c.strokeText(tx, X, Y); c.fillStyle = e.o.c; c.fillText(tx, X, Y); }
  if (s) ecrit('600 ' + t + 'px ' + COURS, s, g, y); ecrit('italic 600 ' + t + 'px ' + COURS, e.t, g + ws, y); if (i) ecrit('600 ' + t * .62 + 'px ' + COURS, i, g + ws + wf, y + t * .2);
  var X = g + ws + wf * .1, Y = y - t * .86, W = wf + t * .12; trait(c, [[X, Y], [X + W, Y]], e.o.c, 1.5); trait(c, [[X + W - 4, Y - 3], [X + W, Y], [X + W - 4, Y + 3]], e.o.c, 1.5);
}

/* ==================================================== le composant */
var CSS = '.methode.ma{max-width:none;padding:1rem 1.2rem 1.1rem}.ma-corps{display:block}.ma-gauche{width:100%;max-width:max(430px,min(620px,calc((100vh - 370px)*1.27)));margin:0 auto .9rem}' +
 '.ma-scene{position:relative}.ma-scene canvas{display:block;width:100%;border:1px solid var(--grille,#e8e4d8);border-radius:10px;background:#fff;touch-action:pan-y}' +
 '.ma-jouer{position:absolute;inset:0;margin:auto;width:74px;height:74px;border-radius:50%;border:0;background:rgba(20,26,38,.86);color:#fff;cursor:pointer;display:grid;place-items:center;box-shadow:0 4px 18px rgba(20,26,38,.3)}.ma-jouer svg{width:30px;height:30px;margin-left:5px}.ma-jouer[hidden]{display:none}' +
 '.ma-barre{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin:.6rem 0 .55rem}.ma-barre button{height:22px;padding:0;border:0;background:none;cursor:pointer;display:flex;align-items:center}.ma-barre i{display:block;height:7px;width:100%;border-radius:4px;background:linear-gradient(90deg,var(--or-fonce,#b28a1d) var(--p,0%),#e6dcc0 var(--p,0%))}' +
 '.ma-cmd{display:flex;gap:.5rem}.ma-cmd button{min-height:44px;flex:1 1 auto;border:1px solid var(--encre,#141a26);border-radius:9px;background:#fff;color:var(--encre,#141a26);font:600 .9rem/1.1 "Space Grotesk",sans-serif;cursor:pointer;padding:.3rem .5rem;display:flex;align-items:center;justify-content:center;gap:.45rem}.ma-cmd button:first-child,.ma-cmd button:last-child{flex:0 0 50px}.ma-cmd .ma-lire{background:var(--encre,#141a26);color:#fff}.ma-cmd button:disabled{opacity:.35;cursor:default}.ma-cmd svg{width:16px;height:16px;flex:none}' +
 '.ma button:focus-visible{outline:3px solid #1d9aaa;outline-offset:2px}' +
 '.methode.ma ol{margin:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.35rem .6rem}.methode.ma ol .frac{font-size:.82em}.methode.ma ol>li{padding:.5rem .6rem .5rem 2.9rem;margin:0;line-height:1.5;border-radius:8px;border-left:4px solid transparent;transition:background .25s,border-color .25s;cursor:pointer;text-align:left;hyphens:manual}.methode.ma ol>li::before{left:.35rem;top:.5rem}.methode.ma ol>li.ici{background:#fff3cf;border-left-color:var(--or-fonce,#b28a1d)}.methode.ma ol>li:last-child{margin-bottom:0}' +
 '.ma-fin{margin:.7rem 0 0!important}.ma-legende{font-family:"IBM Plex Mono",monospace;font-size:.74rem;line-height:1.55;color:var(--gris,#5d6270);margin:.8rem 0 0!important;max-width:none!important;text-align:left}.ma-legende b{color:var(--encre,#141a26)}.ma-papier{display:none}.ma-papier canvas{width:100%;display:block;border:1px solid #d8d3c4;border-radius:6px}.ma-papier span{display:block;text-align:center;font:600 .8rem "IBM Plex Mono",monospace;margin-bottom:.2rem}' +
 '@media (max-width:680px){.methode.ma{padding:.9rem .8rem}.methode.ma ol{grid-template-columns:minmax(0,1fr)}.methode.ma.joue ol>li:not(.ici){display:none}}' +
 '@media print{.ma-scene,.ma-cmd,.ma-barre{display:none!important}.ma-papier{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:.8rem}.methode.ma ol>li.ici{background:none;border-color:transparent}}';
var IC = { lire: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 3v18l16-9z"/></svg>', pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg>', av: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 4v16l11-8zM16 4h4v16h-4z"/></svg>', re: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20 4v16L9 12zM4 4h4v16H4z"/></svg>', enc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M19.5 12a7.5 7.5 0 1 1-2.3-5.4M19.5 3v5h-5"/></svg>' };

function monter(bloc) {
  var nom = bloc.getAttribute('data-methode'), s = SCENES[nom], ol = bloc.querySelector('ol'); if (!s || !ol || bloc.dataset.pret) return; bloc.dataset.pret = '1';
  var li = [].slice.call(ol.children), N = li.length, k = 0, p = 0, joue = false, suite = true, dernier = 0, attente = 0, demande = 0;
  var corps = document.createElement('div'), sc = document.createElement('div'); corps.className = 'ma-corps'; sc.className = 'ma-gauche';
  sc.innerHTML = '<div class="ma-scene"><canvas role="img"></canvas><button type="button" class="ma-jouer" aria-label="Lancer l’animation">' + IC.lire + '</button></div><div class="ma-barre"></div><div class="ma-cmd"><button type="button" aria-label="Étape précédente">' + IC.re + '</button><button type="button" class="ma-lire"></button><button type="button" aria-label="Étape suivante">' + IC.av + '</button></div>';
  ol.before(corps); corps.append(sc, ol);
  var cv = sc.querySelector('canvas'), c = cv.getContext('2d'), gros = sc.querySelector('.ma-jouer'), cmd = sc.querySelectorAll('.ma-cmd button'), barre = sc.querySelector('.ma-barre'), L = 0, H = 0;
  li.forEach(function (e, i) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Voir l’étape ' + (i + 1)); b.innerHTML = '<i></i>'; b.onclick = function () { va(i, 0, true); }; barre.append(b);
    e.addEventListener('click', function (ev) { if (!ev.target.closest('a')) va(i, 0, true, true); });
  });
  function mesure() { var w = cv.clientWidth; if (!w) return false; if (w !== L) { L = w; H = Math.round(w / s.L); var d = min(3, window.devicePixelRatio || 1); cv.width = L * d; cv.height = H * d; cv.style.height = H + 'px'; c.setTransform(d, 0, 0, d, 0, 0); } return true; }
  function rendu() {
    demande = 0; if (!mesure()) return; peindre(c, nom, k, p, L, H);
    bloc.classList.toggle('joue', joue); li.forEach(function (e, i) { e.classList.toggle('ici', i === k); }); [].forEach.call(barre.children, function (b, i) { b.firstChild.style.setProperty('--p', (i < k ? 100 : i > k ? 0 : p * 100) + '%'); });
    cv.setAttribute('aria-label', 'Animation, étape ' + (k + 1) + ' sur ' + N + ' : ' + li[k].textContent.replace(/\s+/g, ' ').trim());
    var fini = k === N - 1 && p >= 1, t = joue ? 'Pause' : fini ? 'Revoir' : 'Lecture'; if (cmd[1].dataset.t !== t) { cmd[1].dataset.t = t; cmd[1].innerHTML = (joue ? IC.pause : fini ? IC.enc : IC.lire) + '<span>' + t + '</span>'; }
    cmd[0].disabled = k === 0 && (p === 0 || calme); cmd[2].disabled = fini; gros.hidden = joue || k > 0 || p > 0;
  }
  function demander() { if (!demande) demande = requestAnimationFrame(pas); }
  function pas(t) {
    demande = 0;
    if (joue) {
      var dt = min(.05, (t - dernier) / 1000 || 0); dernier = t;
      if (attente > 0) { attente -= dt; if (attente <= 0) { k++; p = 0; } }
      else { p += dt / s.d[k]; if (p >= 1) { p = 1; if (k === N - 1 || !suite) joue = false; else attente = .9; } }
    }
    rendu(); if (joue) demander();
  }
  var calme = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function va(i, q, lance, seule) { k = max(0, min(N - 1, i)); p = q; attente = 0; suite = !seule; joue = !!lance && !calme; if (calme) p = 1; dernier = performance.now(); demander(); }
  gros.onclick = function () { va(0, 0, true); };
  cmd[1].onclick = function () { if (joue) { joue = false; demander(); } else if (p >= 1) { va(k === N - 1 ? 0 : k + 1, 0, true); } else va(k, p, true); };
  cmd[0].onclick = function () { va(!calme && p > .12 ? k : k - 1, 0, joue); }; cmd[2].onclick = function () { if (k === N - 1) { joue = false; p = 1; demander(); } else va(k + 1, 0, joue); if (!joue && !calme) { p = 0; } };
  if (window.ResizeObserver) new ResizeObserver(function () { L = 0; demander(); }).observe(cv.parentNode);
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { if (!e[0].isIntersecting && joue) { joue = false; demander(); } }).observe(bloc);
  if (document.fonts) { if (document.fonts.ready) document.fonts.ready.then(demander); if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', demander); }
  /* sur papier : les quatre étapes côte à côte, à la place de la scène */
  var papier = document.createElement('div'); papier.className = 'ma-papier'; corps.before(papier);
  window.addEventListener('beforeprint', function () { if (!papier.firstChild) li.forEach(function (e, i) { var d = document.createElement('div'), v = document.createElement('canvas'), l = 300, h = Math.round(l / s.L), x = v.getContext('2d'); d.innerHTML = '<span>' + ['I', 'II', 'III', 'IV'][i] + '</span>'; v.width = l * 3; v.height = h * 3; x.setTransform(3, 0, 0, 3, 0, 0); peindre(x, nom, i, s.q[i], l, h, { cadre: 1 }); d.append(v); papier.append(d); }); });
  document.addEventListener('visibilitychange', function () { dernier = performance.now(); });
  bloc.ma = { va: va, etat: function () { return [k, p, joue]; } }; demander();
}
function demarrer() { var B = document.querySelectorAll('.methode.ma'); if (!B.length) return; var st = document.createElement('style'); st.textContent = CSS; document.head.append(st); [].forEach.call(B, monter); }
window.MethodeAnimee = { peindre: peindre, scenes: SCENES, monter: monter, demarrer: demarrer };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer); else demarrer();
})();
