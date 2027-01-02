/* ============================================================
 *  ppp-scenes.js — de quoi dessiner et guider, et la fusée du TP6
 *  ------------------------------------------------------------
 *  1. Scene : un canvas, son échelle, ses gestes, sa loupe.
 *  2. Guide : le panneau au-dessus d'une scène. Il montre UNE chose à
 *     faire à la fois, avec son numéro (ppp-bareme.js), et ouvre la
 *     suivante quand elle est faite.
 *  3. Le décollage à pointer : reconstitution à partir du tableau 1.
 *     La fusée est l'Ariane 5 du document de contexte, détourée. UNE SEULE
 *     IMAGE du début à la fin (Loïc, 02/01/2027) : le public est à gauche,
 *     le pas de tir à droite, et l'échelle se voit en même temps que
 *     l'origine. La distance (PPP_FUSEE.public) est dans le texte de la
 *     page : elle est plus courte qu'en vrai, pour que la trajectoire
 *     remplisse l'image. Une erreur compte un essai ; les indices, puis l'exemple de la
 *     balle (ppp-exemple.js), n'arrivent qu'après plusieurs essais.
 *  Le canon du TP7 est dans ppp-canon.js.
 * ============================================================ */
(function (global) {
  'use strict';
  var PPP = global.PPP, el = PPP.el, V = PPP.virgule;
  var BLEU = '#1f5fbf', ROUGE = '#c0322b', VERT = '#1c7a4a', ENCRE = '#17233c', AMBRE = '#b36b00';

  /* ---------- un canvas, son échelle, ses gestes, sa loupe ---------- */
  function Scene(W, H, nom, peindre, gestes) {
    var cv = el('canvas', { class: 'scene', role: 'img', 'aria-label': nom });
    var R = 2, x = cv.getContext('2d'), loupe = null, id = null;
    cv.width = W * R; cv.height = H * R;
    cv.style.aspectRatio = W + ' / ' + H;
    function rendre() {
      x.setTransform(R, 0, 0, R, 0, 0);
      x.clearRect(0, 0, W, H);
      peindre(x);
      if (loupe) peindreLoupe();
    }
    function peindreLoupe() {
      var r = 62 * Math.min(2, Math.max(1, W / (cv.clientWidth || W))), g = 3, p = loupe;
      var cx = p.x < W / 2 ? Math.min(W - r - 6, p.x + r + 48) : Math.max(r + 6, p.x - r - 48);
      var cy = Math.min(H - r - 6, Math.max(r + 6, p.y - 70));
      x.save();
      x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = '#fff'; x.fill(); x.clip();
      x.drawImage(cv, (p.x - r / g) * R, (p.y - r / g) * R, 2 * r / g * R, 2 * r / g * R, cx - r, cy - r, 2 * r, 2 * r);
      x.strokeStyle = 'rgba(23,35,60,.75)'; x.lineWidth = 1;
      x.beginPath(); x.moveTo(cx - r, cy); x.lineTo(cx + r, cy); x.moveTo(cx, cy - r); x.lineTo(cx, cy + r); x.stroke();
      x.restore();
      x.strokeStyle = ENCRE; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke();
    }
    function ici(ev) {
      var b = cv.getBoundingClientRect();
      return { x: Math.min(W, Math.max(0, (ev.clientX - b.left) * W / b.width)), y: Math.min(H, Math.max(0, (ev.clientY - b.top) * H / b.height)) };
    }
    cv.addEventListener('pointerdown', function (ev) {
      if (id !== null || ev.button > 0) return;
      var p = ici(ev);
      if (!gestes.debut(p)) return;
      id = ev.pointerId; cv.setPointerCapture(id); ev.preventDefault();
      loupe = voir() ? p : null; rendre();
    });
    cv.addEventListener('pointermove', function (ev) {
      if (id === null && gestes.survol) { cv.style.cursor = gestes.survol(ici(ev)); return; }
      if (ev.pointerId !== id) return;
      var p = ici(ev); if (gestes.bouge) gestes.bouge(p);
      loupe = voir() ? p : null; rendre();
    });
    /* la loupe sert à viser : pas quand on déplace un gros objet */
    function voir() { return !gestes.loupe || gestes.loupe(); }
    function fin(ev) {
      if (ev.pointerId !== id) return;
      id = null; loupe = null;
      if (ev.type === 'pointerup') gestes.fin(ici(ev)); else if (gestes.annule) gestes.annule();
      rendre();
    }
    cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
    this.cv = cv; this.rendre = rendre;
    this.toucher = function (oui) { cv.style.touchAction = oui ? 'none' : 'auto'; if (!gestes.survol) cv.classList.toggle('vise', !!oui); };
  }

  function fleche(x, a, b, couleur, ep, double) {
    var ang = Math.atan2(b.y - a.y, b.x - a.x), l = Math.hypot(b.x - a.x, b.y - a.y), t = Math.min(12, l * 0.5);
    x.strokeStyle = x.fillStyle = couleur; x.lineWidth = ep || 3; x.lineCap = 'butt';
    x.beginPath();
    x.moveTo(a.x + (double ? Math.cos(ang) * t * 0.8 : 0), a.y + (double ? Math.sin(ang) * t * 0.8 : 0));
    x.lineTo(b.x - Math.cos(ang) * t * 0.8, b.y - Math.sin(ang) * t * 0.8); x.stroke();
    function pointe(p, g) {
      x.beginPath(); x.moveTo(p.x, p.y);
      x.lineTo(p.x - t * Math.cos(g - 0.42), p.y - t * Math.sin(g - 0.42));
      x.lineTo(p.x - t * Math.cos(g + 0.42), p.y - t * Math.sin(g + 0.42));
      x.closePath(); x.fill();
    }
    pointe(b, ang); if (double) pointe(a, ang + Math.PI);
  }
  function texte(x, t, px, py, opts) {
    opts = opts || {};
    x.font = (opts.gras ? '600 ' : '') + (opts.taille || 14) + 'px "Space Grotesk", "Inter", sans-serif';
    x.textAlign = opts.align || 'left'; x.textBaseline = opts.base || 'middle';
    if (opts.halo !== false) { x.lineWidth = 4; x.strokeStyle = 'rgba(255,255,255,.88)'; x.lineJoin = 'round'; x.strokeText(t, px, py); }
    x.fillStyle = opts.couleur || ENCRE; x.fillText(t, px, py);
  }
  function croix(x, p, c, r) {
    x.strokeStyle = c; x.lineWidth = 2; x.beginPath();
    x.moveTo(p.x - r, p.y); x.lineTo(p.x + r, p.y); x.moveTo(p.x, p.y - r); x.lineTo(p.x, p.y + r); x.stroke();
  }
  /* un nom de vecteur sur le canvas : lettre, indice, flèche au-dessus */
  function nomVecteur(x, lettre, indice, px, py, c, u) {
    u = u || 1;
    texte(x, lettre, px, py, { gras: true, taille: 19 * u, couleur: c });
    var l = x.measureText(lettre).width;
    texte(x, indice, px + l + 1, py + 7 * u, { gras: true, taille: 12.5 * u, couleur: c });
    var l2 = l + 1 + x.measureText(indice).width;
    fleche(x, { x: px - 1, y: py - 14 * u }, { x: px + l2 + 3, y: py - 14 * u }, c, 1.6 * u);
  }
  /* M et son numéro en indice, sur le canvas puis dans un texte de la page */
  function nomPoint(x, i, px, py, t, c) {
    texte(x, 'M', px, py, { taille: t, gras: true, couleur: c }); var l = x.measureText('M').width;
    texte(x, String(i), px + l + 0.5, py + t * 0.32, { taille: t * 0.8, gras: true, couleur: c });
    return px + l + 0.5 + x.measureText(String(i)).width;
  }
  PPP.indices = function (hote, t) {
    hote.textContent = '';
    t.split(/(M\d+)/).forEach(function (m) { if (/^M\d+$/.test(m)) hote.append('M', el('sub', { text: m.slice(1) })); else hote.append(m); });
  };

  PPP.dessin = { Scene: Scene, fleche: fleche, texte: texte, croix: croix, nomVecteur: nomVecteur, nomPoint: nomPoint, BLEU: BLEU, ROUGE: ROUGE, VERT: VERT, ENCRE: ENCRE, AMBRE: AMBRE };

  /* ============================================================
   *  LE GUIDE
   *  b : le TP dans ppp-bareme.js. montrer(code, phrase, contenu)
   * ============================================================ */
  PPP.Guide = function (b) {
    var n = el('b', { class: 'n' }), titre = el('h4', {}), phrase = el('p', { class: 'guide-phrase', role: 'status' }), corps = el('div', { class: 'guide-corps' }), vu = null;
    var noeud = el('div', { class: 'guide' }, el('div', { class: 'guide-tete' }, n, titre), phrase, corps);
    return {
      noeud: noeud,
      montrer: function (code, texteP, contenu) {
        var t = b.tache(code);
        n.textContent = t.n; titre.textContent = t.titre;
        if (phrase.textContent !== texteP) PPP.indices(phrase, texteP);
        /* remplacer un champ en cours de frappe ferait perdre le clavier */
        if (vu !== code) { corps.textContent = ''; (contenu || []).forEach(function (c) { if (c) corps.append(c); }); vu = code; }
        noeud.dataset.tache = code;
      }
    };
  };

  /* ============================================================
   *  LE DÉCOLLAGE À POINTER
   *  aller(code) : appelé quand la suite se passe ailleurs dans la page
   * ============================================================ */
  PPP.Fusee = function (hote, hoteMesures, cle, aller) {
    var F = global.PPP_FUSEE, B = global.PPP_BAREME[cle], K = 270, OX = 74 + K * F.public, SOL = 660, W = OX + 167, H = SOL + 62, HAUT = 84, E = HAUT / 92;      /* K : pixels pour 1 km, le même sur les deux axes ; E : la fusée et son pas de tir */
    var PAS = { x: OX, y: SOL }, PUB = { x: OX - K * F.public, y: SOL };      /* les deux repères, à l'échelle de l'image */
    var etat = PPP.etat(cle);
    var s = etat.fusee = etat.fusee || {};
    s.points = s.points || F.t.map(function () { return null; }); s.essais = s.essais || {};
    var image = 0, mode = 'origine', prise = null, film = null, note = '';
    var ariane = new global.Image(); ariane.onload = function () { scene.rendre(); }; ariane.src = 'img/ariane5-seule.png';

    /* position entre deux dates : interpolation monotone, pour que la
       fusée ne « saute » pas d'une ligne du tableau à l'autre */
    function pentes(v) {
      var n = v.length, d = [], m = [];
      for (var i = 0; i < n - 1; i++) d.push((v[i + 1] - v[i]) / (F.t[i + 1] - F.t[i]));
      m[0] = d[0]; m[n - 1] = d[n - 2];
      for (i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
      return m;
    }
    var mx = pentes(F.x), mz = pentes(F.z);
    function entre(v, m, t) {
      var i = 0; while (i < F.t.length - 2 && t > F.t[i + 1]) i++;
      var h = F.t[i + 1] - F.t[i], u = (t - F.t[i]) / h, u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * v[i] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * v[i + 1] + (u3 - u2) * h * m[i + 1];
    }
    function ou(t) { return { x: OX + K * entre(F.x, mx, t), y: SOL - K * entre(F.z, mz, t) }; }

    /* --- le décor, peint une fois --- */
    var decor = null;
    function peindreDecor() {
      decor = document.createElement('canvas'); decor.width = W * 2; decor.height = H * 2;
      var x = decor.getContext('2d'), i; x.scale(2, 2);
      var g = x.createLinearGradient(0, 0, 0, SOL);
      g.addColorStop(0, '#4c8fc7'); g.addColorStop(0.55, '#9cc6e6'); g.addColorStop(1, '#e6f1f6');
      x.fillStyle = g; x.fillRect(0, 0, W, SOL);
      /* nuages bas, au loin */
      [[120, 520, 74], [196, 506, 50], [60, 530, 42], [300, 420, 54], [356, 412, 36], [70, 330, 46], [122, 340, 32], [250, 236, 48], [196, 246, 34], [590, 380, 46]].forEach(function (c) {
        var n = x.createRadialGradient(c[0], c[1], 0, c[0], c[1], c[2]);
        n.addColorStop(0, 'rgba(255,255,255,.75)'); n.addColorStop(1, 'rgba(255,255,255,0)');
        x.save(); x.translate(0, c[1] * 0.62); x.scale(1, 0.38); x.fillStyle = n; x.fillRect(c[0] - c[2], c[1] - c[2], 2 * c[2], 2 * c[2]); x.restore();
      });
      /* la forêt, puis la savane rase autour du pas de tir */
      x.fillStyle = '#5d8a63'; x.beginPath(); x.moveTo(0, SOL);
      for (i = 0; i <= W; i += 6) x.lineTo(i, SOL - 9 - 3 * Math.sin(i * 0.11) - 2.4 * Math.sin(i * 0.37 + 1));
      x.lineTo(W, SOL); x.fill();
      g = x.createLinearGradient(0, SOL, 0, H); g.addColorStop(0, '#93a870'); g.addColorStop(1, '#7a8f58');
      x.fillStyle = g; x.fillRect(0, SOL, W, H - SOL);
      peindrePas(x);
      peindrePublic(x);
    }
    function peindrePas(x) {
      var i;
      x.save(); x.translate(OX, SOL); x.scale(E, E); x.translate(-OX, -SOL);
      /* les quatre pylônes paratonnerres et le mât ombilical */
      x.strokeStyle = 'rgba(70,82,100,.75)'; x.lineWidth = 1.1;
      [-52, -40, 44, 56].forEach(function (d) { x.beginPath(); x.moveTo(OX + d - 3, SOL + 2); x.lineTo(OX + d, SOL - 96); x.lineTo(OX + d + 3, SOL + 2); x.stroke(); });
      x.fillStyle = '#7b8594'; x.fillRect(OX - 31, SOL - 82, 7, 84);
      x.strokeStyle = '#5c6675'; x.lineWidth = 0.8;
      for (i = 0; i < 8; i++) { x.beginPath(); x.moveTo(OX - 31, SOL - 2 - i * 10); x.lineTo(OX - 24, SOL - 12 - i * 10); x.moveTo(OX - 24, SOL - 2 - i * 10); x.lineTo(OX - 31, SOL - 12 - i * 10); x.stroke(); }
      /* la table de lancement */
      x.fillStyle = '#b9bdc2'; x.fillRect(OX - 40, SOL, 80, 7); x.fillStyle = '#8d939b'; x.fillRect(OX - 40, SOL + 7, 80, 4);
      x.restore();
    }
    /* --- le public, sur son site d'observation --- */
    function personne(x, nom, px, py, haut, couleur) {
      var p = PPP.PICTOS[nom], k = haut / 450;
      x.save(); x.translate(px, py); x.scale(k, -k); x.translate(-p.m, -12); x.fillStyle = couleur;
      x.beginPath(); x.arc(p.tete[0], p.tete[1], p.tete[2], 0, 7); x.fill(); x.fill(new global.Path2D(p.corps)); x.restore();
    }
    /* [qui, place, taille] : adultes et enfants, toujours les mêmes */
    var FOULE = [['homme', -80, 0.93, '#5b6883'], ['femme', -36, 0.9, '#5b6883'], ['homme', 12, 0.95, '#5b6883'], ['femme', 62, 0.91, '#5b6883'],
      ['femme', -62, 0.98, '#33415f'], ['homme', -14, 1, '#33415f'], ['femme', 34, 0.66, '#33415f'], ['homme', 78, 0.97, '#33415f']];
    function peindrePublic(x) {
      FOULE.forEach(function (f, j) { personne(x, f[0], PUB.x + f[1] * 0.58, SOL - (j < 4 ? 4 : 0), 52 * f[2], f[3]); });
    }
    /* le nom des deux repères, et le point bleu du public. Le point rouge du pas
       de tir, lui, n'apparaît qu'avec l'origine : il donnerait la réponse */
    function peindreReperes(x) {
      var u = gros();
      x.beginPath(); x.arc(PUB.x, PUB.y, 6, 0, 7); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.arc(PUB.x, PUB.y, 4.2, 0, 7); x.fillStyle = BLEU; x.fill();
      texte(x, 'public', PUB.x, SOL + 43, { align: 'center', taille: 14 * u });
      texte(x, 'pas de tir', OX + 14, SOL + 43, { align: 'center', taille: 14 * u });
    }
    /* l'échelle : le trait que l'élève trace, puis, validée, une cote qui reste */
    function peindreEchelle(x) {
      var e = prise && prise.quoi === 'etalon' ? prise : s.etalon, u = gros(), y = SOL + 25; if (!e) return;
      if (s.valide && e === s.etalon) {
        /* la cote s'ouvre autour du nombre : rien ne le barre */
        var t = String(s.longueur).trim().replace('.', ',') + ' km', g = Math.min(e.a.x, e.b.x), d = Math.max(e.a.x, e.b.x), m = (g + d) / 2;
        texte(x, t, m, y + 1, { align: 'center', gras: true, taille: 18 * u, couleur: BLEU });
        var l = x.measureText(t).width / 2 + 8 * u;
        fleche(x, { x: m - l, y: y }, { x: g, y: y }, BLEU, 2.4); fleche(x, { x: m + l, y: y }, { x: d, y: y }, BLEU, 2.4);
      } else {
        fleche(x, e.a, e.b, BLEU, 3, true);
        if (e === s.etalon) texte(x, '? km', (e.a.x + e.b.x) / 2, y + 3, { align: 'center', gras: true, taille: 18 * u, couleur: BLEU });
      }
    }
    /* pixels de l'image pour 1 km, d'après l'échelle de l'élève */
    function parKm() {
      var l = PPP.nombre(s.longueur);
      return s.etalon && l > 0 ? Math.hypot(s.etalon.b.x - s.etalon.a.x, s.etalon.b.y - s.etalon.a.y) / l : null;
    }
    function graduer(x) {
      var k = s.valide && parKm(), i, o = s.origine, t = 13 * gros(); if (!k) return;
      x.strokeStyle = ROUGE; x.lineWidth = 1.5; x.beginPath();
      for (i = 1; i < 6; i++) { x.moveTo(o.x - 5, o.y - i * k / 2); x.lineTo(o.x + 5, o.y - i * k / 2); x.moveTo(o.x + i * k / 2, o.y - 5); x.lineTo(o.x + i * k / 2, o.y + 5); }
      x.stroke();
      for (i = 1; i < 6; i++) { if (o.y - i * k / 2 > 12) texte(x, V(i / 2, 1), o.x - 10, o.y - i * k / 2, { align: 'right', taille: t, couleur: ROUGE }); if (o.x + i * k / 2 < W - 20) texte(x, V(i / 2, 1), o.x + i * k / 2, o.y + 17, { align: 'center', taille: t, couleur: ROUGE }); }
    }
    /* la traînée : des bouffées posées le long du chemin, qui s'élargissent
       et s'effacent. Le hasard est figé : la même image donne la même fumée. */
    function hasard(n) { var v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
    function bouffee(x, px, py, r, a, ton) {
      var g = x.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, 'rgba(' + ton + ',' + a + ')'); g.addColorStop(0.6, 'rgba(' + ton + ',' + a * 0.55 + ')'); g.addColorStop(1, 'rgba(' + ton + ',0)');
      x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill();
    }
    function peindreFumee(x, t) {
      var i, n;
      if (t > 2) {                    /* au pied : le nuage des moteurs, qui s'étale */
        var f = Math.min(1, (t - 2) / 8);
        for (i = 0; i < 26; i++) bouffee(x, OX + (hasard(i) - 0.5) * 210 * f, SOL + 3 - hasard(i + 40) * 26 * f, 10 + 20 * f * hasard(i + 80), 0.5 * f * Math.max(0.35, 1 - (t - 10) / 70), '250,250,250');
      }
      if (t <= 7) return;
      for (var u = 7.2, k = 0; u < t; u += 0.2, k++) {
        var p = ou(u), age = t - u;
        n = 4 + 1.15 * Math.pow(age, 0.82);
        bouffee(x, p.x + (hasard(k) - 0.5) * n * 0.9, p.y + 14 + (hasard(k + 500) - 0.5) * 5, n + 2, 0.62 * Math.exp(-age / 26), k % 3 ? '255,255,255' : '232,232,236');
      }
    }
    function flamme(x, dx, l, r) {
      var g = x.createLinearGradient(0, 0, 0, l);
      g.addColorStop(0, 'rgba(255,255,235,.98)'); g.addColorStop(0.25, 'rgba(255,214,102,.95)'); g.addColorStop(0.65, 'rgba(255,138,40,.6)'); g.addColorStop(1, 'rgba(255,120,30,0)');
      x.fillStyle = g; x.beginPath(); x.moveTo(dx - r, 0); x.quadraticCurveTo(dx - r * 1.5, l * 0.5, dx, l); x.quadraticCurveTo(dx + r * 1.5, l * 0.5, dx + r, 0); x.fill();
    }
    function peindreFusee(x, t) {
      var p = ou(t), q = ou(Math.max(0, t - 0.5)), a = t > 9 ? Math.atan2(p.x - q.x, q.y - p.y) : 0;
      x.save(); x.translate(p.x, p.y); x.rotate(a); x.scale(E, E);
      /* le moteur principal s'allume à t = 0, les deux moteurs à poudre à 7 s : la fusée décolle alors */
      if (t > 0) flamme(x, 0, 20, 1.7);
      if (t > 7) { flamme(x, -8.1, 34, 3); flamme(x, 8.1, 34, 3); }
      if (ariane.complete && ariane.naturalWidth) {
        var l = 92 * ariane.naturalWidth / ariane.naturalHeight;
        x.drawImage(ariane, -l / 2, -92, l, 92);
      }
      x.restore();
      /* le point suivi : il donnerait l'origine, il n'apparaît qu'ensuite, ou après 4 essais */
      if (!s.origine && !(s.essais.origine >= 4)) return;
      x.beginPath(); x.arc(p.x, p.y, 4.6, 0, 7); x.fillStyle = '#fff'; x.fill();
      x.beginPath(); x.arc(p.x, p.y, 3, 0, 7); x.fillStyle = ROUGE; x.fill();
    }

    function peindre(x) {
      if (!decor) peindreDecor();
      x.drawImage(decor, 0, 0, W, H);
      var t = film === null ? F.t[image] : film;
      peindreFumee(x, t); peindreFusee(x, t);
      texte(x, 't = ' + V(t, film === null && t % 1 === 0 ? 0 : 1) + ' s', OX - 62, 30, { align: 'right', gras: true, taille: 24 });
      if (film !== null) { peindreReperes(x); return; }
      if (s.origine) {
        x.strokeStyle = ROUGE; x.lineWidth = 1.3; x.setLineDash([6, 5]); x.beginPath();
        x.moveTo(0, s.origine.y); x.lineTo(W, s.origine.y); x.moveTo(s.origine.x, 0); x.lineTo(s.origine.x, H); x.stroke(); x.setLineDash([]);
        var u = s.valide ? ' (km)' : '', g = gros();
        texte(x, 'O', s.origine.x + (g > 1.2 ? 14 : -13) * g, s.origine.y + 12 * g,   /* petite image : de l'autre côté de l'axe, hors de la flèche de l'échelle */
          { gras: true, couleur: ROUGE, align: 'center', taille: 15 * g });
        texte(x, 'x' + u, W - 8, s.origine.y - 14, { gras: true, couleur: ROUGE, align: 'right', taille: 14 * g }); texte(x, 'z' + u, s.origine.x + 9, 14, { gras: true, couleur: ROUGE, taille: 14 * g });
        graduer(x);
      }
      peindreEchelle(x); peindreReperes(x);
      s.points.forEach(function (c, i) {
        if (!c) return;
        x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 5; x.beginPath(); x.moveTo(c.x - 8, c.y); x.lineTo(c.x + 8, c.y); x.moveTo(c.x, c.y - 8); x.lineTo(c.x, c.y + 8); x.stroke();
        croix(x, c, '#0b5c34', i === image ? 9 : 7);
        /* M1 et M2 sont confondus : une étiquette pour les deux */
        var g = gros(), q = s.points[1 - i], y = c.y + (i < 2 ? 2 : i === 3 ? -5 : 0);
        if (i < 2 && q && Math.hypot(c.x - q.x, c.y - q.y) < 14 * g) {
          if (i) return;
          var l = nomPoint(x, 1, c.x + 13, y, 14 * g, '#0b5c34'); texte(x, ',', l + 2.5 * g, y, { taille: 14 * g, gras: true, couleur: '#0b5c34' }); nomPoint(x, 2, l + 10 * g, y, 14 * g, '#0b5c34');
        } else nomPoint(x, i + 1, i === 2 ? c.x - 16 - 24 * g : c.x + 13, y, 14 * g, '#0b5c34');
      });
      if (prise && prise.quoi === 'point') croix(x, prise, VERT, 9);
    }

    var scene = new Scene(W, H, 'Reconstitution du décollage d\'une fusée Ariane 5, vue de côté. Le public est à gauche, au sol ; le pas de tir est à droite. La position de la fusée se lit image par image.', peindre, {
      debut: function (p) {
        if (film !== null || mode === 'cap1') return false;
        note = '';
        prise = mode === 'etalon' ? { quoi: 'etalon', a: p, b: p } : { quoi: mode === 'origine' ? 'origine' : 'point', x: p.x, y: p.y };
        return true;
      },
      bouge: function (p) { if (prise.quoi === 'etalon') prise.b = p; else { prise.x = p.x; prise.y = p.y; } },
      annule: function () { prise = null; },
      fin: function (p) {
        var q = prise; prise = null;
        if (q.quoi === 'origine') {
          var loin = Math.hypot(p.x - OX, p.y - SOL);
          /* plus serré que l'échelle : une origine décalée fausse toutes les mesures */
          if (loin > 8 * gros()) { if (loin < 45 * gros()) { note = '!Presque. Garde le doigt posé et sers-toi de la loupe pour viser plus juste.'; maj(); } else rater('origine'); return; }
          var refait = !!s.origine; s.origine = { x: p.x, y: p.y }; PPP.perimer(cle, 'photo1');
          choisir('cap1'); note = refait ? 'Origine corrigée. ' : ''; PPP.noter(cle); maj(); return;
        }
        if (q.quoi === 'etalon') {
          if (Math.hypot(p.x - q.a.x, p.y - q.a.y) < 20) { note = '!Pour tracer un trait, pose le doigt et glisse sans le lever.'; maj(); return; }
          /* chaque bout sur son repère, dans un sens ou dans l'autre */
          var ecart = Math.min.apply(null, [[q.a, p], [p, q.a]].map(function (d) { return Math.max(Math.hypot(d[0].x - PAS.x, d[0].y - PAS.y), Math.hypot(d[1].x - PUB.x, d[1].y - PUB.y)); }));
          if (ecart > 10 * gros()) { if (ecart < 45 * gros()) { note = '!Presque. Ce sont les bons repères, mais un bout de ton trait est à côté. Sers-toi de la loupe.'; maj(); } else rater('etalon'); return; }
          note = '';
          /* le trait s'accroche aux deux repères : sur 1,5 km, un bout à côté fausserait toutes les mesures */
          var sens = Math.hypot(q.a.x - PAS.x, q.a.y - PAS.y) < Math.hypot(q.a.x - PUB.x, q.a.y - PUB.y);
          s.etalon = { a: sens ? PAS : PUB, b: sens ? PUB : PAS }; s.valide = false;
        } else {
          s.points[image] = { x: p.x, y: p.y };
          if (fait('points')) mode = 'cap1'; else if (image < F.t.length - 1) image++;
        }
        PPP.perimer(cle, 'photo1'); PPP.noter(cle); maj();
        if (q.quoi === 'etalon') longueur.focus({ preventScroll: true });
      }
    });

    /* --- les essais : d'abord seul, puis un indice, puis l'exemple, enfin la marche à suivre --- */
    function gros() { return Math.min(1.7, Math.max(1, W / (scene.cv.clientWidth || W))); }
    var AIDES = {
      origine: ['Ce n\'est pas l\'origine. Relis ta réponse à la tâche ' + B.tache('q3').n + ', puis réessaie.',
        'Indice : à t = 0 s, la position relevée est x = 0 et z = 0. L\'origine est donc là où se trouve le point suivi à t = 0 s.',
        'Toujours pas. Regarde comment on fait avec un lancer de balle, puis réessaie.',
        'Le point suivi est à la base de la fusée, posée sur son pas de tir : touche le point rouge.'],
      etalon: ['Ce trait ne relie pas deux repères dont tu connais la distance réelle. Réessaie.',
        'Indice : le texte « Le jour du lancement » donne une distance réelle. Entre quels repères ?',
        'Toujours pas. Regarde comment on fait avec un lancer de balle, puis réessaie.',
        'Pose le doigt sur le point rouge du pas de tir, et glisse jusqu\'au point bleu du public sans le lever.'],
      longueur: ['Ce n\'est pas la distance réelle entre ces deux repères. Réessaie.',
        'Indice : cette distance est écrite dans le texte « Le jour du lancement ». Vérifie aussi l\'unité.',
        'Toujours pas. Regarde comment on fait avec un lancer de balle, puis réessaie.',
        'Le texte dit que le public est à ' + V(F.public, 1) + ' km du pas de tir : écris ce nombre.']
    };
    function rater(quoi) {
      var n = s.essais[quoi] = (s.essais[quoi] || 0) + 1;
      note = '!' + AIDES[quoi][Math.min(n, 4) - 1]; PPP.noter(cle); maj();
    }
    function boutonExemple(genre) { return el('button', { type: 'button', class: 'btn', hidden: true, onclick: function () { PPP.montrerExemple(genre); } }, 'Voir un exemple : le lancer de balle'); }
    var exOrigine = boutonExemple('origine'), exEchelle = boutonExemple('echelle');

    /* --- une chose à la fois --- */
    var ORDRE = ['origine', 'etalon', 'points', 'cap1'];
    function fait(code) { return global.PPP_FAIT(B.tache(code), etat); }
    function choisir(code) {
      /* on ne saute pas une étape : sans origine ni échelle, pas de kilomètres */
      var i = 0; while (i < ORDRE.indexOf(code) && fait(ORDRE[i])) i++;
      note = ORDRE[i] === code ? '' : 'Commence par la tâche ' + B.tache(ORDRE[i]).n + '. ';
      mode = ORDRE[i]; film = null;
      if (mode === 'origine' || mode === 'etalon') image = 0;
      if (mode === 'points') { var v = s.points.findIndex(function (p) { return !p; }); image = v < 0 ? 0 : v; }
      maj();
    }
    var guide = PPP.Guide(B);
    var longueur = el('input', { type: 'text', inputmode: 'decimal', id: 'etalon-km', class: 'court', autocomplete: 'off' });
    longueur.value = s.longueur || '';
    longueur.addEventListener('input', function () { s.longueur = longueur.value; s.valide = false; note = ''; PPP.perimer(cle, 'photo1'); PPP.noter(cle); maj(); });
    function valider(ev) {
      ev.preventDefault();
      if (!s.etalon) { note = '!Trace d\'abord un trait sur l\'image, entre deux repères.'; maj(); return; }
      var l = PPP.nombre(longueur.value);
      if (l === null) { note = '!Écris la distance réelle en km, avec des chiffres seulement.'; maj(); longueur.focus(); return; }
      if (Math.abs(l - F.public) > 0.0005) { if (Math.abs(l - 1000 * F.public) < 0.5) { note = '!C\'est la bonne distance, mais en mètres. Écris-la en km.'; maj(); } else rater('longueur'); longueur.focus(); return; }
      note = '';
      s.valide = true; PPP.noter(cle); choisir(fait('points') ? 'cap1' : 'points');
    }
    var formEtalon = el('form', { class: 'barre', onsubmit: null }, el('label', { for: 'etalon-km', text: 'Ce trait représente' }), longueur, el('span', { text: 'km' }), el('button', { class: 'btn fort' }, 'Valider l\'échelle'));
    formEtalon.addEventListener('submit', valider);
    var avant = el('button', { type: 'button', class: 'btn', 'aria-label': 'Image précédente', onclick: function () { film = null; image = Math.max(0, image - 1); maj(); } }, '◀');
    var apres = el('button', { type: 'button', class: 'btn', 'aria-label': 'Image suivante', onclick: function () { film = null; image = Math.min(F.t.length - 1, image + 1); maj(); } }, '▶');
    var num = el('span', { class: 'num-image' });
    var gomme = el('button', { type: 'button', class: 'btn', onclick: function () { film = null; s.points[image] = null; PPP.perimer(cle, 'photo1'); PPP.noter(cle); maj(); } }, 'Effacer ce point');
    var barreImages = el('div', { class: 'barre' }, avant, num, apres, gomme);
    var capture = PPP.Capture({
      cle: cle, code: 'photo1', bouton: 'Enregistrer mon pointage', titre: 'TP6 · Mon pointage',
      fournir: function () {
        if (!fait('points')) return { refus: 'Pointe d\'abord les 8 positions.' };
        image = F.t.length - 1; film = null; maj();
        return { source: scene.cv, donnees: { mesures: mesures(), longueur: s.longueur, essais: s.essais }, consignes: self.consignes() };
      },
      apres: function () { maj(); }
    });
    var suite = el('button', { type: 'button', class: 'btn fort', onclick: function () { aller('pa'); } }, 'Continuer : tâche ' + B.tache('pa').n + ' →');
    var reprendre = el('button', { type: 'button', class: 'btn', onclick: function () { mode = 'points'; image = 0; maj(); } }, 'Corriger un point');
    var barreCap = el('div', { class: 'barre' }, suite, reprendre);
    var CORPS = { origine: [el('div', { class: 'barre' }, exOrigine)], etalon: [formEtalon, el('div', { class: 'barre' }, exEchelle)], points: [barreImages], cap1: [capture.noeud, barreCap] };

    var jouer = el('button', { type: 'button', class: 'btn', onclick: lancerFilm }, '▶ Voir le décollage');
    function lancerFilm() {
      if (film !== null) { film = null; maj(); return; }
      /* jamais plus loin que le tableau : au-delà, la courbe prolongée redescend */
      var t0 = null, fin = F.t[F.t.length - 1]; film = 0; jouer.textContent = '■ Arrêter';
      (function pas(h) {
        if (film === null) return;
        if (t0 === null) t0 = h;
        film = Math.min(fin, (h - t0) / 1000 * 5);
        scene.rendre();
        if (film >= fin) { film = null; maj(); return; }
        global.requestAnimationFrame(pas);
      })(global.performance.now());
    }

    /* tes mesures et le tableau 1 dans le même tableau : on compare ligne à ligne */
    var corps = el('tbody');
    var tableau = el('table', { class: 'mesures' },
      el('thead', {}, el('tr', {}, el('th', { rowspan: 2, scope: 'col', text: 'position' }), el('th', { rowspan: 2, scope: 'col', text: 't (s)' }), el('th', { colspan: 2, scope: 'colgroup', class: 'a-toi-col', text: 'Tes mesures' }), el('th', { colspan: 2, scope: 'colgroup', text: 'Tableau 1' })),
        el('tr', {}, el('th', { scope: 'col', class: 'a-toi-col', text: 'x (km)' }), el('th', { scope: 'col', class: 'a-toi-col', text: 'z (km)' }), el('th', { scope: 'col', text: 'x (km)' }), el('th', { scope: 'col', text: 'z (km)' }))), corps);
    function officiel(v) { return v === 0 ? '0' : V(v, 3); }

    function mesures() {
      var k = parKm();
      if (!s.origine || !k) return s.points.map(function () { return null; });
      return s.points.map(function (p) { return p ? { x: (p.x - s.origine.x) / k, z: (s.origine.y - p.y) / k } : null; });
    }
    /* une note qui commence par « ! » remplace la consigne, les autres la précèdent */
    function phrase() {
      var t = String(F.t[image]).replace('.', ',');
      if (note.charAt(0) === '!') return note.slice(1);
      if (mode === 'origine') return note + 'Place l\'origine O du repère : touche, sur l\'image, le point pris pour origine de l\'espace.';
      if (mode === 'etalon') return note + (s.etalon ? 'Écris la distance réelle que représente ton trait, puis valide.' : 'Trace un trait entre deux repères dont tu connais la distance réelle : pose le doigt et glisse sans le lever.');
      if (mode === 'points') return note + 'Position M' + (image + 1) + ', à t = ' + t + ' s : touche le point rouge à la base de la fusée.' + (image < F.t.length - 1 ? ' L\'image suivante arrive toute seule.' : '');
      return note + 'Tes 8 positions sont pointées. Vérifie que chaque croix est bien placée, puis enregistre.';
    }
    function maj() {
      num.textContent = 'Image ' + (image + 1) + ' sur ' + F.t.length;
      avant.disabled = image === 0; apres.disabled = image === F.t.length - 1;
      gomme.disabled = !s.points[image];
      jouer.textContent = film === null ? '▶ Voir le décollage' : '■ Arrêter';
      exOrigine.hidden = !(s.essais.origine >= 3); exEchelle.hidden = !(Math.max(s.essais.etalon || 0, s.essais.longueur || 0) >= 3);
      guide.montrer(mode, phrase(), CORPS[mode]);
      capture.maj(); suite.hidden = !fait('cap1');
      corps.textContent = '';
      var m = mesures();
      F.t.forEach(function (t, i) {
        corps.append(el('tr', { class: i === image && mode === 'points' ? 'courante' : '' }, el('td', {}, 'M', el('sub', { text: String(i + 1) })), el('td', { text: String(t).replace('.', ',') }),
          el('td', { class: 'a-toi-col', text: m[i] ? V(m[i].x, 3) : (s.points[i] ? '…' : '') }), el('td', { class: 'a-toi-col', text: m[i] ? V(m[i].z, 3) : (s.points[i] ? '…' : '') }),
          el('td', { text: officiel(F.x[i]) }), el('td', { text: officiel(F.z[i]) })));
      });
      scene.toucher(mode !== 'cap1'); scene.rendre();
      if (self.surMaj) self.surMaj();
    }
    hote.append(guide.noeud, scene.cv, el('div', { class: 'barre sous-scene' }, jouer), el('p', { class: 'legende', text: 'Reconstitution faite avec les 8 positions du tableau 1. La fusée est dessinée environ 6 fois plus grande que nature, et le public encore plus : à l\'échelle, on ne les verrait presque pas. Fusée : ESA/CNES/Arianespace, dessin de D. Ducros. Personnages : pictogrammes AIGA, domaine public.' }));
    hoteMesures.append(el('div', { class: 't-large' }, tableau));

    var self = {
      noeud: hote, surMaj: null, choisir: choisir, tache: function () { return mode; },
      consignes: function () {
        return [{ t: 'Origine placée', ok: !!s.origine }, { t: 'Échelle donnée', ok: fait('etalon') },
                { t: 'Les 8 positions pointées (' + s.points.filter(Boolean).length + ' sur 8)', ok: s.points.every(Boolean) }];
      },
      maj: maj
    };
    /* on reprend à la première chose qui reste à faire */
    choisir(ORDRE.filter(function (c) { return !fait(c); })[0] || 'cap1'); note = ''; maj();
    return self;
  };
})(window);
