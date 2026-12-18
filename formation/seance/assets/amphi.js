/* ============================================================
 *  assets/amphi.js — l'amphi réutilisable (window.SeanceAmphi)
 *
 *  La météo demande à chacun sa zone ; tout le reste de la séance la
 *  retrouve ici : les équipes du quiz, les statistiques de la fin, les
 *  retours de la balade. Rien de nouveau n'est demandé ni gardé : on
 *  relit la réponse 'place' de l'étape « meteo ».
 *
 *  ÉQUIPES (Loïc, 15/12) : Gauche, Droite, Devant, Milieu, Fond, et les
 *  Furtifs (ceux qui n'ont pas dit leur place). On compare des MOYENNES
 *  par personne. SEUIL et SEUIL_ZONE valent 1 (Loïc, 18/12) : une équipe
 *  ou une case s'affiche dès sa première personne, les petits groupes
 *  aussi. Les relever masquerait à nouveau ce qui est sous le seuil.
 *
 *  API
 *    equipes                        [{id, nom, couleur, encre}]
 *    equipe(id) · equipeDe(place)   place = {b, x, y} | null → id d'équipe
 *    places()                       {p: place|null} (p a répondu à la météo)
 *    equipeDeP(p)                   id d'équipe ('furtifs' si sans place)
 *    parEquipe({p: nombre})         [{id, nom, couleur, n, somme, moy}] (toutes
 *                                   les équipes ; moy = null sous le SEUIL)
 *    parZone({p: nombre})           {'b,x,y': {n, somme, moy}} (moy null sous SEUIL_ZONE)
 *    dessiner(el, opts) → { maj(d), fin() }   un SVG qui remplit el
 *        opts.mode 'equipes' (aplats par équipe) | 'zones' (carte de chaleur)
 *        opts.label  texte de remplacement (aria-label)
 *        d.equipes   {id: {texte, sous, force 0..1}}  (étiquettes des équipes)
 *        d.zones     {'b,x,y': {force 0..1, texte}}   (mode zones)
 *        d.gagnante  id → son bloc s'illumine (vague de rangs, confettis)
 *        d.couleurs  ['#bas', '#haut'] le dégradé du mode zones
 * ============================================================ */
(function (global) {
  'use strict';
  var S = global.Seance;
  if (!S) return;
  var SEUIL = 1, SEUIL_ZONE = 1;      // Loïc, 18/12 : les petits groupes se voient aussi
  var ETAPE = 'meteo';
  var EQUIPES = [
    { id: 'gauche',  nom: 'Gauche',  couleur: '#4FC3A8', encre: '#10203A' },
    { id: 'devant',  nom: 'Devant',  couleur: '#FFCE44', encre: '#2A3058' },
    { id: 'milieu',  nom: 'Milieu',  couleur: '#F5A590', encre: '#2A3058' },
    { id: 'fond',    nom: 'Fond',    couleur: '#E9767E', encre: '#23101A' },
    { id: 'droite',  nom: 'Droite',  couleur: '#8FB4FF', encre: '#10203A' },
    { id: 'furtifs', nom: 'Furtifs', couleur: '#C9CDE6', encre: '#2A3058' }
  ];
  function equipe(id) { for (var i = 0; i < EQUIPES.length; i++) if (EQUIPES[i].id === id) return EQUIPES[i]; return null; }

  function etapeMeteo() {
    var d = global.SEANCE_DEROULE || [];
    for (var i = 0; i < d.length; i++) if (d[i].type === 'meteo') return d[i];
    return { id: ETAPE, options: {} };
  }
  function plan() { return global.SeanceMeteo ? global.SeanceMeteo.lirePlan(etapeMeteo()) : null; }

  function equipeDe(place) {
    var P = plan();
    if (!place || !P) return 'furtifs';
    var b = P.parId[place.b];
    if (!b) return 'furtifs';
    if (b.cote < 0) return 'gauche';
    if (b.cote > 0) return 'droite';
    var f = (Number(place.y) + 0.5) / b.ny;          // 0 devant, 1 au fond
    return f < 0.4 ? 'devant' : (f > 0.6 ? 'fond' : 'milieu');
  }
  function places() {
    var out = {};
    S.reponses(etapeMeteo().id, 'place').forEach(function (r) { out[r.p] = r.v && typeof r.v === 'object' ? r.v : null; });
    return out;
  }
  function equipeDeP(p) { return equipeDe(places()[p]); }
  function parEquipe(valeurs) {
    var pl = places(), acc = {};
    Object.keys(valeurs || {}).forEach(function (p) {
      var v = Number(valeurs[p]); if (!isFinite(v)) return;
      var id = equipeDe(pl[p]), a = acc[id] || (acc[id] = { n: 0, somme: 0 });
      a.n++; a.somme += v;
    });
    return EQUIPES.map(function (e) {
      var a = acc[e.id] || { n: 0, somme: 0 };
      return { id: e.id, nom: e.nom, couleur: e.couleur, n: a.n, somme: a.somme, moy: a.n >= SEUIL ? a.somme / a.n : null };
    });
  }
  function parZone(valeurs) {
    var pl = places(), acc = {};
    Object.keys(valeurs || {}).forEach(function (p) {
      var v = Number(valeurs[p]), z = pl[p]; if (!isFinite(v) || !z) return;
      var k = z.b + ',' + z.x + ',' + z.y, a = acc[k] || (acc[k] = { n: 0, somme: 0, moy: null });
      a.n++; a.somme += v;
    });
    Object.keys(acc).forEach(function (k) { var a = acc[k]; a.moy = a.n >= SEUIL_ZONE ? a.somme / a.n : null; });
    return acc;
  }

  /* ---------- le dessin ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  function n(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }
  function melange(a, b, t) {
    function c(h, i) { return parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16); }
    return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(c(a, i) + (c(b, i) - c(a, i)) * t); }).join(',') + ')';
  }
  var CSS = '.s-amphi{width:100%;height:100%;display:block;overflow:visible;font-family:"Space Grotesk",Inter,sans-serif}' +
    '.s-amphi rect,.s-amphi g{transition:fill .7s ease,fill-opacity .7s ease,opacity .5s ease}' +
    '.s-amphi text{text-anchor:middle;dominant-baseline:central;font-weight:700}' +
    '.s-amphi .s-amphi-gagne rect{animation:s-amphi-vague 1.1s ease-in-out calc(var(--k) * 90ms) infinite alternate;transform-box:fill-box;transform-origin:50% 100%}' +
    /* un bloc bas ne monte pas : ses trois lignes de texte le remplissent, elles en sortiraient */
    '.s-amphi .s-amphi-gagne.s-amphi-bas rect{animation-name:s-amphi-lueur;transform-origin:50% 50%}' +
    '@keyframes s-amphi-lueur{from{transform:none;filter:none}to{transform:scale(1.05);filter:brightness(1.25)}}' +
    '.s-amphi .s-amphi-conf{animation:s-amphi-conf 2.6s ease-out var(--d) infinite;transform-box:fill-box}' +
    '@keyframes s-amphi-vague{from{transform:none;filter:none}to{transform:translateY(-12%) scale(1.04);filter:brightness(1.25)}}' +
    '@keyframes s-amphi-conf{0%{opacity:0;transform:translate(0,0) rotate(0)}12%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(540deg)}}' +
    '@media (prefers-reduced-motion:reduce){.s-amphi *{animation:none!important;transition:none!important}.s-amphi .s-amphi-conf{display:none}}';
  function style() {
    if (document.getElementById('s-amphi-css')) return;
    var s = document.createElement('style'); s.id = 's-amphi-css'; s.textContent = CSS; document.head.appendChild(s);
  }

  function dessiner(el, opts) {
    opts = opts || {};
    style();
    var P = plan();
    if (!P || !el) return { maj: function () {}, fin: function () {} };
    var mode = opts.mode === 'zones' ? 'zones' : 'equipes';
    var prof = global.SeanceMeteo.profondeur();
    var haut = -P.blocs.reduce(function (m, b) { return Math.max(m, b.niveaux); }, 0) * prof;
    var FW = 4.2, FX = -FW - 1;                       // la loge des Furtifs, à gauche
    var svg = n('svg', { 'class': 's-amphi', viewBox: [FX - 0.2, haut - 0.4, P.largeur - FX + 0.6, -haut + 2.7].join(' '),
      preserveAspectRatio: 'xMidYMid meet', role: 'img', 'aria-label': opts.label || 'L’amphi, écran en bas' });
    var groupes = {}, zones = {}, boites = {};
    EQUIPES.forEach(function (e) { groupes[e.id] = n('g', {}, svg); });
    P.blocs.forEach(function (b) {
      for (var y = 0; y < b.ny; y++) for (var x = 0; x < b.nx; x++) {
        var id = equipeDe({ b: b.id, x: x, y: y });
        var rx = b.x0 + b.cx[x], ry = -(b.cy[y] + b.sy[y]) * prof, w = b.sx[x], h = b.sy[y] * prof;
        var j = mode === 'zones' ? 0.07 : 0;      // en équipes, les zones d'un bloc se touchent
        var r = n('rect', { x: rx + j, y: ry + j, width: w - 2 * j, height: h - 2 * j, rx: j ? 0.3 : 0.08 }, groupes[id]);
        r.style.setProperty('--k', y);
        var t = n('text', { x: rx + w / 2, y: ry + h / 2, 'font-size': 0.95, fill: '#fff' }, groupes[id]);
        zones[b.id + ',' + x + ',' + y] = { r: r, t: t, e: id };
        var bo = boites[id] || (boites[id] = [rx, ry, rx + w, ry + h]);
        bo[0] = Math.min(bo[0], rx); bo[1] = Math.min(bo[1], ry); bo[2] = Math.max(bo[2], rx + w); bo[3] = Math.max(bo[3], ry + h);
      }
    });
    var fh = Math.min(6, -haut * 0.42), fy = haut / 2 - fh / 2;
    var loge = n('rect', { x: FX, y: fy, width: FW, height: fh, rx: 0.5, 'stroke-dasharray': '.35 .25', 'stroke-width': 0.08 }, groupes.furtifs);
    loge.style.setProperty('--k', 0);
    boites.furtifs = [FX, fy, FX + FW, fy + fh];
    var c = P.blocs.filter(function (b) { return b.cote === 0; })[0] || P.blocs[0];
    n('rect', { x: c.x0, y: 0.7, width: c.places, height: 1.05, rx: 0.2, fill: '#1c2142', stroke: '#8C92B8', 'stroke-width': 0.05 }, svg);
    n('text', { x: c.x0 + c.places / 2, y: 1.25, 'font-size': 0.62, fill: '#DfE2F2', 'letter-spacing': 0.2 }, svg).textContent = 'ÉCRAN';
    var etiq = {};
    // largeur d'un texte, en hauteurs de caractère (Space Grotesk 700)
    function largeur(s) { return s.split('').reduce(function (n, c) { return n + (/[\s\u00a0\u202f]/.test(c) ? 0.3 : c === 'm' ? 0.92 : /[i.,]/.test(c) ? 0.3 : 0.64); }, 0); }
    EQUIPES.forEach(function (e) {
      var b = boites[e.id]; if (!b) return;
      var g = n('g', {}, svg), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, larg = b[2] - b[0];
      // un bloc bas (le Milieu : un seul rang de zones) serre ses trois lignes
      var bas = b[3] - b[1] < 3.6, k = bas ? 0.78 : 1;
      etiq[e.id] = { g: g, bas: bas, cx: cx, cy: cy, l: larg, dy: bas ? 0.95 : (larg > 6 ? 1.3 : 1), gros: (larg > 6 ? 1.7 : 1.35) * k,
        nom: n('text', { x: cx, y: cy - 1, 'font-size': (larg > 6 ? 1.15 : 0.95) * k }, g),
        val: n('text', { x: cx, y: cy + (bas ? 0.12 : 0.25), 'font-size': (larg > 6 ? 1.7 : 1.35) * k }, g),
        sous: n('text', { x: cx, y: cy + (bas ? 1.12 : 1.4), 'font-size': bas ? 0.55 : 0.62 }, g) };
      etiq[e.id].nom.textContent = e.nom;
    });
    var conf = n('g', { 'aria-hidden': 'true' }, svg);
    el.innerHTML = ''; el.appendChild(svg);
    var gagne = null;

    function maj(d) {
      d = d || {};
      var eq = d.equipes || {}, zo = d.zones || {}, cl = d.couleurs || ['#39406F', '#FFCE44'];
      Object.keys(zones).forEach(function (k) {
        var z = zones[k], e = equipe(z.e);
        if (mode === 'equipes') {
          z.r.setAttribute('fill', e.couleur);
          var q = eq[z.e], f = q && q.force != null ? q.force : (q && q.texte ? 1 : 0.15);
          z.r.setAttribute('fill-opacity', (0.22 + 0.78 * Math.max(0, Math.min(1, f))).toFixed(2));
          z.t.textContent = '';
        } else {
          var v = zo[k], a = v && v.force != null;
          z.r.setAttribute('fill', a ? melange(cl[0], cl[1], Math.max(0, Math.min(1, v.force))) : '#39406F');
          z.r.setAttribute('fill-opacity', a ? 1 : 0.45);
          z.t.setAttribute('fill', a && v.force > 0.55 ? '#2A3058' : '#fff');
          z.t.textContent = v && v.texte != null ? v.texte : '';
        }
      });
      var qf = eq.furtifs || {}, ff = equipe('furtifs');
      loge.setAttribute('stroke', ff.couleur);
      loge.setAttribute('fill', ff.couleur);
      loge.setAttribute('fill-opacity', mode === 'zones' ? 0.12 : (0.12 + 0.8 * (qf.force != null ? qf.force : (qf.texte ? 1 : 0))).toFixed(2));
      EQUIPES.forEach(function (e) {
        var t = etiq[e.id]; if (!t) return;
        var q = eq[e.id] || {}, montre = mode === 'equipes' || e.id === 'furtifs';
        t.g.style.display = montre ? '' : 'none';
        var fort = mode === 'equipes' && (q.force != null ? q.force : (q.texte ? 1 : 0)) > 0.35;
        [t.nom, t.val, t.sous].forEach(function (x) { x.setAttribute('fill', fort ? e.encre : '#fff'); });
        t.val.textContent = q.texte != null ? q.texte : '';
        // « 63 min » ne tient pas en grand dans une colonne de quatre places : le nombre se serre
        t.val.setAttribute('font-size', Math.min(t.gros, (t.l - 0.5) / Math.max(1, largeur(t.val.textContent))).toFixed(2));
        t.sous.textContent = q.sous != null ? q.sous : '';
        t.nom.setAttribute('y', q.texte != null ? t.cy - t.dy : t.cy);
      });
      if (d.gagnante !== gagne) {
        if (gagne && groupes[gagne]) groupes[gagne].removeAttribute('class');
        gagne = d.gagnante || null;
        conf.innerHTML = '';
        if (gagne && groupes[gagne]) {
          groupes[gagne].setAttribute('class', 's-amphi-gagne' + (etiq[gagne].bas ? ' s-amphi-bas' : ''));
          var t = etiq[gagne], al = S.alea('confettis-' + gagne);
          for (var i = 0; i < 46; i++) {
            var r = n('rect', { x: t.cx, y: t.cy, width: 0.34, height: 0.2, rx: 0.05, fill: EQUIPES[i % 5].couleur, 'class': 's-amphi-conf' }, conf);
            var an = al() * Math.PI * 2, di = 3 + al() * 8;
            r.style.setProperty('--dx', (Math.cos(an) * di).toFixed(2) + 'px');
            r.style.setProperty('--dy', (Math.sin(an) * di).toFixed(2) + 'px');
            r.style.setProperty('--d', (al() * 1.6).toFixed(2) + 's');
          }
        }
      }
    }
    maj({});
    return { maj: maj, fin: function () { if (svg.parentNode) svg.parentNode.removeChild(svg); } };
  }

  global.SeanceAmphi = { SEUIL: SEUIL, SEUIL_ZONE: SEUIL_ZONE, equipes: EQUIPES, equipe: equipe, equipeDe: equipeDe, places: places, equipeDeP: equipeDeP,
    parEquipe: parEquipe, parZone: parZone, dessiner: dessiner, plan: plan };
})(window);
