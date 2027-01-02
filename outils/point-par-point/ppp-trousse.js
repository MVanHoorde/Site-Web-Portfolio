/* ============================================================
 *  ppp-trousse.js — la trousse : règle, équerre, rapporteur, compas
 *  ------------------------------------------------------------
 *  À disposition dans toutes les parties du TP7 où l'on voit le canon
 *  (Loïc, 02/01/2027) : à l'élève de choisir l'outil utile, rien ne le lui
 *  souffle. Les instruments sont posés sur la scène, en pixels du canvas :
 *  ils ne bougent pas quand la vue change, comme sur une feuille.
 *  1 cm = CM pixels, la même règle que celle des flèches.
 *
 *  On les attrape par leurs deux poignées seulement (✥ déplacer, ↻ tourner) :
 *  partout ailleurs, le doigt traverse l'outil et trace le long de son bord.
 * ============================================================ */
(function (global) {
  'use strict';
  var PPP = global.PPP, el = PPP.el, D = PPP.dessin, CM = 66, ENCRE = D.ENCRE;
  var BORD = '#6b5a1e', GRIS = '#39435a';      /* un plastique clair et transparent : on lit la trajectoire au travers */
  var ICONES = {
    regle: '<g transform="rotate(-45 16 16)"><rect x="1.5" y="10.5" width="29" height="11" rx="1.6" fill="#fff3c4" stroke="#4d4217" stroke-width="1.5"/><path d="M5.5 10.5v5M9 10.5v3M12.5 10.5v5M16 10.5v3M19.5 10.5v5M23 10.5v3M26.5 10.5v5" stroke="#4d4217" stroke-width="1.3"/></g>',
    equerre: '<path d="M4 4.5v22.5h24.5z" fill="#fff3c4" stroke="#4d4217" stroke-width="1.5" stroke-linejoin="round"/><path d="M9.5 16.8v5.2h5.7z" fill="#fff" stroke="#4d4217" stroke-width="1.3" stroke-linejoin="round"/>',
    rapporteur: '<path d="M2 23.5a14 14 0 0 1 28 0z" fill="#fff3c4" stroke="#4d4217" stroke-width="1.5" stroke-linejoin="round"/><path d="M16 9.5v4M6 13.5l2.9 2.9M26 13.5l-2.9 2.9M2.5 23h4M29.5 23h-4" stroke="#4d4217" stroke-width="1.3"/><path d="M10.5 23.5a5.5 5.5 0 0 1 11 0z" fill="#fff" stroke="#4d4217" stroke-width="1.3"/>',
    compas: '<path d="M16 2.5v4" stroke="#4d4217" stroke-width="3" stroke-linecap="round"/><path d="M15 9L8 27l-1 3 2.3-2.3L17 9z" fill="#c9d1de" stroke="#39435a" stroke-width="1.2" stroke-linejoin="round"/><path d="M15 9l7.7 18.7L25 30l-1-3L17 9z" fill="#ffd666" stroke="#4d4217" stroke-width="1.2" stroke-linejoin="round"/><circle cx="16" cy="9" r="3.2" fill="#fff3c4" stroke="#4d4217" stroke-width="1.5"/>'
  };
  var NOMS = { regle: 'Règle', equerre: 'Équerre', rapporteur: 'Rapporteur', compas: 'Compas' };

  /* W, H : le canvas ; gros() : facteur des scènes étroites ; change() : tout redessiner */
  PPP.Trousse = function (W, H, gros, change) {
    var o = {
      regle: { x: W * 0.3, y: H * 0.16, a: 0 }, equerre: { x: W * 0.44, y: H * 0.72, a: 0 },
      rapporteur: { x: W * 0.62, y: H * 0.6, a: 0 }, compas: { x: W * 0.5, y: H * 0.8, a: 0, r: 2 * CM }
    };
    var mis = [], prise = null, boutons = {}, self;

    /* --- les poignées, dans le repère de l'outil. Près de la pointe du compas
       et du 0 de la règle : elles doivent rester dans la scène quand on les pose
       sur M6 ou M7, tout en haut --- */
    function charniere(c) { var h = Math.sqrt(Math.max(400, 120 * 120 - c.r * c.r / 4)), s = Math.cos(c.a) >= 0 ? 1 : -1; return { x: c.r / 2, y: -s * h }; }
    function taille() { return Math.min(1.6, gros()); }      /* sur iPad, la scène est réduite : chiffres et poignées grandissent d'autant */
    function poignees(nom) {
      /* à ces deux places, elles ne cachent aucune position quand la règle joint deux points voisins */
      if (nom === 'regle') { var y = 21 + 12 * taille(); return { bouge: { x: 1.5 * CM, y: y }, tourne: { x: 3.5 * CM, y: y } }; }
      if (nom === 'equerre') return { bouge: { x: 105, y: -60 }, tourne: { x: 3.5 * CM, y: -42 } };
      if (nom === 'rapporteur') return { bouge: { x: 0, y: -72 }, tourne: { x: 102, y: -27 } };
      return { bouge: charniere(o.compas), tourne: { x: o.compas.r, y: 0 } };
    }
    function monde(nom, p) { var t = o[nom], c = Math.cos(t.a), s = Math.sin(t.a); return { x: t.x + p.x * c - p.y * s, y: t.y + p.x * s + p.y * c }; }

    /* --- le dessin --- */
    /* le contour courant devient une plaque : ombre, matière, bord net */
    function plaque(x, y0, y1, regle) {
      var g = x.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, 'rgba(255,252,236,.86)'); g.addColorStop(0.45, 'rgba(255,246,205,.62)'); g.addColorStop(1, 'rgba(255,240,178,.74)');
      x.save(); x.shadowColor = 'rgba(12,24,50,.4)'; x.shadowBlur = 9; x.shadowOffsetY = 3; x.fillStyle = g; x.fill(regle || 'nonzero'); x.restore();
      x.strokeStyle = BORD; x.lineWidth = 1.3; x.lineJoin = 'round'; x.stroke();
    }
    function reflet(x, pts) { x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 2; x.lineCap = 'round'; x.beginPath(); pts.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.stroke(); x.lineCap = 'butt'; }
    /* un polygone aux coins arrondis, ajouté au contour */
    function arrondi(x, pts, r) {
      var n = pts.length, d = pts[n - 1], a = pts[0];
      x.moveTo((d[0] + a[0]) / 2, (d[1] + a[1]) / 2);
      for (var i = 0; i < n; i++) { var s = pts[(i + 1) % n]; x.arcTo(pts[i][0], pts[i][1], s[0], s[1], r); }
      x.closePath();
    }
    function grade(x, n, sens) {      /* les centimètres et les millimètres, le long de y = 0 */
      x.strokeStyle = ENCRE;
      [[1, 0.8, 6], [5, 1, 10], [10, 1.5, 15]].forEach(function (q) {
        x.lineWidth = q[1]; x.beginPath();
        for (var i = 0; i <= n * 10; i += q[0]) { x.moveTo(i * CM / 10, 0); x.lineTo(i * CM / 10, sens * q[2]); }
        x.stroke();
      });
    }
    function chiffre(x, t, px, py, angle, taille) { x.save(); x.translate(px, py); x.rotate(angle || 0); x.font = '600 ' + taille + 'px "Space Grotesk", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = ENCRE; x.fillText(t, 0, 0); x.restore(); }
    var PEINDRE = {
      regle: function (x, u) {
        var l = 8 * CM + 14, h = 40 + 12 * u, i;
        x.beginPath(); arrondi(x, [[-14, 0], [l, 0], [l, h], [-14, h]], 5); plaque(x, 0, h);
        reflet(x, [[0, h - 6], [l - 30, h - 6]]); grade(x, 8, 1);
        for (i = 0; i <= 8; i++) chiffre(x, String(i), i * CM, 17 + 8 * u, 0, 14 * u);
        chiffre(x, 'cm', 0.5 * CM, 17 + 8 * u, 0, 12 * u);
      },
      equerre: function (x, u) {
        x.beginPath(); arrondi(x, [[0, 0], [5 * CM, 0], [0, -3.2 * CM]], 3); arrondi(x, [[74, -34], [74, -98], [172, -34]], 7); plaque(x, -3.2 * CM, 0, 'evenodd');
        grade(x, 4, -1); x.save(); x.rotate(-Math.PI / 2); grade(x, 2, 1); x.restore();
        for (var i = 1; i <= 4; i++) chiffre(x, String(i), i * CM, -17 - 6 * u, 0, 12 * u);
        for (i = 1; i <= 2; i++) chiffre(x, String(i), 17 + 5 * u, -i * CM, 0, 12 * u);
        x.strokeStyle = ENCRE; x.lineWidth = 1.2; x.strokeRect(0, -14, 14, 14);
      },
      rapporteur: function (x, u) {
        /* chiffres grossis : un sur trois, sinon ils se touchent ; un trait tous les 2° */
        var r = 168, i, a, c, s, l, serre = u > 1.15, pas = serre ? 30 : 10;
        x.beginPath(); x.arc(0, 0, r, Math.PI, 0); x.lineTo(r, 15); x.lineTo(-r, 15); x.closePath(); plaque(x, -r, 15);
        x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, r - 48, Math.PI * 1.06, Math.PI * 1.94); x.stroke();
        x.strokeStyle = ENCRE;
        for (i = 0; i <= 180; i++) {
          if (serre && i % 2) continue;
          a = i * Math.PI / 180; c = Math.cos(a); s = -Math.sin(a); l = i % 10 ? i % 5 ? 6 : 10 : 15;
          x.lineWidth = i % 10 ? 0.8 : 1.4; x.beginPath(); x.moveTo(r * c, r * s); x.lineTo((r - l) * c, (r - l) * s); x.stroke();
          if (i % 30 === 0 && i % 180) { x.lineWidth = 0.7; x.beginPath(); x.moveTo((r - 46) * c, (r - 46) * s); x.lineTo(16 * c, 16 * s); x.stroke(); }
          if (i % pas === 0) chiffre(x, String(i), (r - (i % 180 ? 19 + 8 * u : 18 + 12 * u)) * c, i % 180 ? (r - 19 - 8 * u) * s : 7, i % 180 ? Math.PI / 2 - a : 0, (i % 180 ? 12.5 : 11.5) * u);
        }
        x.lineWidth = 1.4; x.beginPath(); x.moveTo(-12, 0); x.lineTo(12, 0); x.moveTo(0, -9); x.lineTo(0, 9); x.stroke();
      },
      /* deux branches articulées : une pointe sèche, et un crayon qui fait le cercle */
      compas: function (x) {
        var c = o.compas, h = charniere(c);
        x.strokeStyle = GRIS; x.setLineDash([6, 5]); x.lineWidth = 1.5; x.beginPath(); x.arc(0, 0, c.r, 0, 7); x.stroke(); x.setLineDash([]);
        function branche(px, fond, trait, pointe) {
          var dx = h.x - px, dy = h.y, l = Math.hypot(dx, dy);
          x.save(); x.translate(px, 0); x.rotate(Math.atan2(dy, dx));      /* la pointe à l'origine, la charnière à x = l */
          x.shadowColor = 'rgba(12,24,50,.35)'; x.shadowBlur = 6; x.shadowOffsetY = 2;
          x.beginPath(); x.moveTo(16, -3.5); x.lineTo(l, -6); x.lineTo(l, 6); x.lineTo(16, 3.5); x.closePath(); x.fillStyle = fond; x.fill(); x.shadowColor = 'transparent';
          x.strokeStyle = trait; x.lineWidth = 1.2; x.stroke();
          x.beginPath(); x.moveTo(0, 0); x.lineTo(17, -pointe); x.lineTo(17, pointe); x.closePath(); x.fillStyle = pointe > 2 ? '#e9c79a' : GRIS; x.fill(); x.stroke();
          if (pointe > 2) { x.beginPath(); x.moveTo(0, 0); x.lineTo(6, -pointe * 0.36); x.lineTo(6, pointe * 0.36); x.closePath(); x.fillStyle = ENCRE; x.fill(); }
          x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(24, -1); x.lineTo(l - 8, -2); x.stroke(); x.restore();
        }
        branche(c.r, '#ffcf4d', '#7a5b00', 3.6); branche(0, '#c6cfdd', GRIS, 1.3);
        x.fillStyle = ENCRE; x.beginPath(); x.arc(0, 0, 2.6, 0, 7); x.fill();
      }
    };
    function poignee(x, p, signe, u) {
      x.beginPath(); x.arc(p.x, p.y, 15 * u, 0, 7); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = BORD; x.lineWidth = 2; x.stroke();
      x.strokeStyle = x.fillStyle = BORD; x.lineWidth = 2; var k = 7.5 * u, i;
      if (signe === 'bouge') for (i = 0; i < 4; i++) {
        x.save(); x.translate(p.x, p.y); x.rotate(i * Math.PI / 2); x.beginPath(); x.moveTo(0, 0); x.lineTo(k, 0); x.stroke();
        x.beginPath(); x.moveTo(k + 3.5 * u, 0); x.lineTo(k - 1, -3.5 * u); x.lineTo(k - 1, 3.5 * u); x.fill(); x.restore();
      } else {
        x.beginPath(); x.arc(p.x, p.y, k, -0.4, 4.4); x.stroke();
        x.save(); x.translate(p.x + k * Math.cos(-0.4), p.y + k * Math.sin(-0.4)); x.rotate(-0.4); x.beginPath(); x.moveTo(-4.5 * u, 1); x.lineTo(4.5 * u, 1); x.lineTo(0, -6 * u); x.fill(); x.restore();
      }
    }

    /* --- les gestes --- */
    function sous(p) {      /* le dernier posé est au-dessus */
      for (var i = mis.length - 1; i >= 0; i--) {
        var q = poignees(mis[i]);
        for (var k in q) { var m = monde(mis[i], q[k]); if (Math.hypot(p.x - m.x, p.y - m.y) < 22 * gros()) return { nom: mis[i], quoi: k }; }
      }
      return null;
    }
    /* un outil ne sort pas de la scène : sa poignée reste attrapable */
    function retenir(nom) {
      var m = monde(nom, poignees(nom).bouge), t = o[nom];
      t.x += Math.max(18, Math.min(W - 18, m.x)) - m.x; t.y += Math.max(18, Math.min(H - 18, m.y)) - m.y;
    }
    function basculer(nom) {
      var i = mis.indexOf(nom); if (i < 0) mis.push(nom); else mis.splice(i, 1);
      boutons[nom].setAttribute('aria-pressed', String(i < 0)); change();
    }
    var noeud = el('div', { class: 'trousse', role: 'group', 'aria-label': 'La trousse' }, el('span', { text: 'Trousse' }));
    Object.keys(NOMS).forEach(function (n) {
      var b = boutons[n] = el('button', { type: 'button', 'aria-pressed': 'false', 'aria-label': NOMS[n], title: NOMS[n], onclick: function () { basculer(n); } });
      b.innerHTML = '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">' + ICONES[n] + '</svg>'; noeud.append(b);
    });

    self = {
      noeud: noeud, cachee: false, sortis: function () { return mis.length > 0; }, outils: o, poignee: function (nom, k) { return monde(nom, poignees(nom)[k]); },
      survol: function (p) { return !!sous(p); },
      debut: function (p) { var q = sous(p); if (!q) return false; var m = monde(q.nom, poignees(q.nom)[q.quoi]); prise = { nom: q.nom, quoi: q.quoi, dx: p.x - m.x, dy: p.y - m.y }; return true; },
      bouge: function (p) {
        var t = o[prise.nom], c = { x: p.x - prise.dx, y: p.y - prise.dy };
        if (prise.quoi === 'bouge') { var m = monde(prise.nom, poignees(prise.nom).bouge); t.x += c.x - m.x; t.y += c.y - m.y; retenir(prise.nom); return; }
        var q = poignees(prise.nom).tourne;
        t.a = Math.atan2(c.y - t.y, c.x - t.x) - Math.atan2(q.y, q.x);
        if (prise.nom === 'compas') t.r = Math.max(20, Math.min(4.8 * CM, Math.hypot(c.x - t.x, c.y - t.y)));
      },
      fin: function () { prise = null; },
      peindre: function (x) {
        if (self.cachee) return;
        mis.forEach(function (nom) {
          var t = o[nom], u = taille();
          x.save(); x.translate(t.x, t.y); x.rotate(t.a); PEINDRE[nom](x, u); x.restore();
          var q = poignees(nom); poignee(x, monde(nom, q.bouge), 'bouge', u); poignee(x, monde(nom, q.tourne), 'tourne', u);
        });
      }
    };
    return self;
  };
})(window);
