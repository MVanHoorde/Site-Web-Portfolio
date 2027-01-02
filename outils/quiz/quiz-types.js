/* ============================================================
 *  quiz-types.js — les façons de questionner du 073 (31/12/2026)
 *                  et du 074 (02/01/2027)
 *  ------------------------------------------------------------
 *  Partagé par la page élève et l'écran projeté :
 *    1. l'ordre neutre des étiquettes (le même que quiz_ordre_neutre)
 *    2. le son : synthèse, boutons d'écoute
 *    3. « Règle la courbe »      type reglage
 *    4. « Place sur l'axe »      type axe
 *    5. « Trie vite »            type tri
 *       « Légende le schéma »    type legende
 *       « Monte le protocole »   type protocole
 *       « Trace la flèche »      type vecteur
 *    6. « Qui suis-je ? »        champ devoile
 *       et « À relier » (type assoc) : deux appuis, ou un trait
 *    7. ce que quiz-eleve.js et quiz-animer.js appellent : Quiz.types
 *
 *  La base juge, comme pour tout le reste : ici, on dessine et on lit
 *  la réponse. Pendant la question, ce fichier ne reçoit ni la valeur
 *  attendue, ni la place d'une étiquette, ni la boîte d'une carte, ni
 *  lesquelles sont des intrus.
 * ============================================================ */
(function () {
  'use strict';
  var Q = window.Quiz, esc = Q.esc;

  function borne(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rond(v, pas) { return +(Math.round(v / pas) * pas).toFixed(6); }
  function s(n) { return n > 1 ? 's' : ''; }

  /* ---------------- 1. l'ordre neutre ----------------
     Un brassage tiré du texte lui-même : la somme des codes de ses
     caractères, pesés selon leur place. La base fait pareil
     (quiz_ordre_neutre) : l'écran projeté sait donc quelle étiquette porte
     le numéro 2 dans les réponses, sans que le téléphone l'ait jamais su. */
  function ordreNeutre(textes) {
    return textes.map(function (t, i) {
      var c = Array.from(String(t)).map(function (x) { return x.codePointAt(0); });
      return { i: i, c: c, n: c.reduce(function (n, v, k) { return n + v * ((k + 1) * 37 % 101 + 1); }, 0) % 997 };
    }).sort(function (a, b) {
      if (a.n !== b.n) return a.n - b.n;
      for (var k = 0; k < Math.min(a.c.length, b.c.length); k++) if (a.c[k] !== b.c[k]) return a.c[k] - b.c[k];
      return a.c.length - b.c.length || a.i - b.i;
    }).map(function (x) { return x.i; });
  }
  /* Une réponse d'élève peut avoir été écrite à la main dans l'inspecteur : on
     ne garde que des paires, une seule par étiquette. Sans cela, une seule
     réponse tordue empêchait la correction de s'afficher pour la classe. */
  function paires(l) {
    var vus = {};
    return Array.isArray(l) ? l.filter(function (p) {
      return Array.isArray(p) && typeof p[0] === 'number' && !vus[p[0]] && (vus[p[0]] = true);
    }) : [];
  }

  /* ---------------- 2. le son ---------------- */
  var ctx = null, enCours = [], fins = [];
  function contexte() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    // iPad et iPhone en mode silencieux : un exercice d'écoute doit s'entendre
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* ancien Safari */ }
    if (!ctx) ctx = new AC();
    // « suspended » avant le premier geste ; « interrupted » (Safari) après un appel ou un écran verrouillé
    if (ctx.state !== 'running') { var reprise = ctx.resume(); if (reprise && reprise.catch) reprise.catch(function () { /* au prochain geste */ }); }
    return ctx;
  }
  function taire() {
    fins.forEach(clearTimeout); fins = [];
    enCours.forEach(function (o) { try { o.stop(); } catch (e) { /* déjà fini */ } });
    enCours = [];
    document.querySelectorAll('.piste-son.joue').forEach(function (b) { b.classList.remove('joue'); });
  }
  function dureePiste(p) {
    return (p.notes || [{ d: p.duree || 1.6 }]).reduce(function (t, n) { return t + (n.d || 0.6); }, 0);
  }
  /* Une piste : une fréquence f et ses harmoniques a (rang 1, 2, 3…), ou une
     suite de notes. vol : de 0 à 1. pince : le son s'éteint, comme une corde. */
  function poser(c, p, depart) {
    var a = p.a && p.a.length ? p.a : [1], t = depart;
    var re = new Float32Array(a.length + 1), im = new Float32Array(a.length + 1);
    a.forEach(function (v, k) { im[k + 1] = v; });
    var onde = c.createPeriodicWave(re, im), force = 0.24 * (p.vol == null ? 1 : borne(p.vol, 0, 1));
    (p.notes || [{ f: p.f, d: p.duree || 1.6, vers: p.vers }]).forEach(function (n) {
      var o = c.createOscillator(), g = c.createGain(), d = n.d || 0.6, v = force * (n.vol == null ? 1 : borne(n.vol, 0, 1));
      o.setPeriodicWave(onde); o.frequency.setValueAtTime(n.f, t);
      if (n.vers) o.frequency.exponentialRampToValueAtTime(n.vers, t + d);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(Math.max(v, 0.0001), t + 0.02);
      if (p.pince) g.gain.exponentialRampToValueAtTime(0.0008, t + d - 0.03);
      else g.gain.setValueAtTime(Math.max(v, 0.0001), t + d - 0.07);
      g.gain.linearRampToValueAtTime(0.0001, t + d - 0.01);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d);
      enCours.push(o); t += d;
    });
    return t;
  }
  /* Joue une ou plusieurs pistes à la suite ; chaque bouton s'allume à son tour. */
  function jouer(pistes, boutons) {
    var c = contexte(); if (!c) return false;
    taire();
    var t0 = c.currentTime + 0.06, t = t0;
    pistes.forEach(function (p, k) {
      var debut = t; t = poser(c, p, t); var fin = t; t += 0.45;
      var b = boutons && boutons[k]; if (!b) return;
      fins.push(setTimeout(function () { b.classList.add('joue'); }, (debut - t0) * 1000));
      fins.push(setTimeout(function () { b.classList.remove('joue'); }, (fin - t0) * 1000));
    });
    return true;
  }
  var HP = '<svg class="hp" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.2h3.8L12 5v14l-5.2-4.2H3z" fill="currentColor"/>' +
    '<path class="o1" d="M15 9.2q1.9 2.8 0 5.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
    '<path class="o2" d="M17.8 6.7q3.7 5.3 0 10.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
  function boutonSon(p, i) {
    return '<button type="button" class="piste-son" data-piste="' + i + '">' + HP + '<span>' + esc(p.nom || 'Écouter') + '</span></button>';
  }
  /* Les boutons d'écoute seuls (l'aperçu du professeur). */
  function sonHtml(son) {
    if (!son || !son.pistes) return '';
    return '<div class="son-barre" role="group" aria-label="Les sons à écouter">' + son.pistes.map(boutonSon).join('') + '</div>';
  }
  /* Ce que l'élève voit pendant la question : les graphes et les fréquences,
     avec de quoi écouter. En classe, c'est l'ordinateur du professeur qui
     joue : la tablette montre les graphes, sans bouton. */
  function sonVue(son) {
    if (!son) return '';
    return (son.pistes ? '' : '<p class="son-classe">' + HP + '<span>Écoute le son diffusé en classe, et regarde les graphes.</span></p>') + graphes(son);
  }
  function sonBrancher(racine, son) {
    if (!son || !son.pistes) return;
    racine.querySelectorAll('.piste-son').forEach(function (b) {
      b.addEventListener('click', function () { jouer([son.pistes[+b.dataset.piste]], [b]); });
    });
  }
  function sonTout(racine, son) {
    if (!son || !son.pistes) return;
    jouer(son.pistes, Array.prototype.slice.call(racine.querySelectorAll('.piste-son')));
  }

  /* Ce que l'oreille entend, dessiné : le signal de chaque son et sa fréquence,
     tous à la même échelle de temps ; et, si son.spectre, le spectre à côté.
     Affiché dès la question (Loïc, 02/01/2027) : personne n'a à reconnaître une
     fréquence à l'oreille, on la lit, et le son l'illustre. */
  function graphes(son) {
    var pistes = son && (son.pistes || son.graphes), muet = !(son && son.pistes);
    if (!pistes) return '';
    // avec le spectre à côté, les figures sont moins hautes : deux sons tiennent sur l'écran projeté
    var sp = !!son.spectre, notes = [], LG = 300, HS = sp ? 84 : 104, x0 = 8, x1 = 292, y0 = sp ? 51 : 60, demi = sp ? 29 : 38;
    pistes.forEach(function (p, k) {
      (p.notes || [{ f: p.f }]).forEach(function (n) {
        notes.push({ k: k, f: n.f, a: p.a && p.a.length ? p.a : [1], vol: (p.vol == null ? 1 : p.vol) * (n.vol == null ? 1 : n.vol) });
      });
    });
    var vols = notes.map(function (n) { return n.vol; }), vmax = Math.max.apply(null, vols);
    // un petit écart de volume ne sert qu'à équilibrer l'écoute : on ne le montre pas
    var egaux = Math.min.apply(null, vols) >= 0.7 * vmax;
    var duree = 3 / Math.min.apply(null, notes.map(function (n) { return n.f; }));
    var fmax = 1.12 * Math.max.apply(null, notes.map(function (n) { return n.f * n.a.length; }));
    var grad = [100, 200, 500, 1000, 2000].filter(function (g) { return fmax / g <= 6; })[0] || 5000;
    function force(n) { return egaux ? 1 : n.vol / vmax; }
    function signal(n) {
      var N = 360, y = [], i, crete = 0, d = '', T = x0 + (x1 - x0) / (duree * n.f);
      for (i = 0; i <= N; i++) {
        var v = n.a.reduce(function (s0, c, h) { return s0 + c * Math.sin(2 * Math.PI * n.f * (h + 1) * duree * i / N); }, 0);
        y.push(v); crete = Math.max(crete, Math.abs(v));
      }
      for (i = 0; i <= N; i++) d += (i ? 'L' : 'M') + (x0 + (x1 - x0) * i / N).toFixed(1) + ' ' + (y0 - demi * force(n) * y[i] / crete).toFixed(1);
      return '<svg viewBox="0 0 ' + LG + ' ' + HS + '" role="img" aria-label="Signal de fréquence ' + n.f + ' hertz">' +
        '<path class="ax" d="M' + x0 + ' ' + y0 + 'H' + x1 + '"/><path class="sg" d="' + d + '"/>' +
        '<path class="pe" d="M' + x0 + ' 9v8M' + T.toFixed(1) + ' 9v8M' + x0 + ' 13H' + T.toFixed(1) + '"/>' +
        '<text class="pt" x="' + (T + 6).toFixed(1) + '" y="18">T</text></svg>';
    }
    function spectre(n) {
      var am = Math.max.apply(null, n.a), yb = HS - 22, h = '', g;
      function X(f) { return x0 + (x1 - x0) * f / fmax; }
      for (g = 0; g <= fmax; g += grad) h += '<path class="ax" d="M' + X(g).toFixed(1) + ' ' + yb + 'v5"/><text x="' + X(g).toFixed(1) + '" y="' + (yb + 19) + '" text-anchor="' + (g ? 'middle' : 'start') + '">' + Q.ecrireNombre(g) + '</text>';
      n.a.forEach(function (c, r) { h += '<path class="pic" d="M' + X(n.f * (r + 1)).toFixed(1) + ' ' + yb + 'V' + (yb - (yb - 8) * force(n) * c / am).toFixed(1) + '"/>'; });
      return '<svg viewBox="0 0 ' + LG + ' ' + HS + '" role="img" aria-label="Spectre en fréquence, premier pic à ' + n.f + ' hertz">' +
        '<path class="ax" d="M' + x0 + ' ' + yb + 'H' + x1 + '"/>' + h + '<text x="' + (x1 + 4) + '" y="' + (yb - 5) + '" text-anchor="end">Hz</text></svg>';
    }
    var n1 = pistes.length, une = notes.length === n1;   // une note par son : son nom et sa fréquence sur la même ligne
    return '<div class="son-graphes ' + (son.spectre ? 'sp' : 'n' + Math.min(n1, 3)) + (une ? '' : ' suite') + '">' + pistes.map(function (p, k) {
      var nom = muet ? '<span class="sg-nom">' + esc(p.nom || '') + '</span>' : boutonSon(p, k);
      return '<div class="sg-piste">' + (une ? '' : '<h4>' + nom + '</h4>') + '<div class="sg-notes">' + notes.filter(function (n) { return n.k === k; }).map(function (n) {
        return '<figure><figcaption>' + (une ? nom : '') + '<b>' + Q.ecrireNombre(n.f) + ' Hz</b></figcaption><div class="sg-vues">' + signal(n) +
          (son.spectre ? spectre(n) : '') + '</div></figure>';
      }).join('') + '</div></div>';
    }).join('') + '<p class="note">' + (son.spectre ? 'Le signal au cours du temps, puis le spectre, gradué en hertz.' : 'Les signaux au cours du temps, à la même échelle. <i>T</i> : la période.') + '</p></div>';
  }

  /* ---------------- 3. « Règle la courbe » ---------------- */
  var L = 360, H = 205, X0 = 14, X1 = 348, Y0 = 88, DEMI = 74;   // l'écran de l'oscilloscope
  function amax(r) { return r.amax || (r.a && r.a.max) || 1; }
  function trace(r, f, a) {
    var forme = r.forme && r.forme.length ? r.forme : [1], n = 320, d = '', k, crete = 0, y = [];
    for (k = 0; k <= n; k++) {
      var t = r.tmax * k / n / 1000, v = 0;
      forme.forEach(function (c, i) { v += c * Math.sin(2 * Math.PI * f * (i + 1) * t); });
      y.push(v); crete = Math.max(crete, Math.abs(v));
    }
    if (forme.length === 1) crete = 1;
    for (k = 0; k <= n; k++) d += (k ? 'L' : 'M') + (X0 + (X1 - X0) * k / n).toFixed(1) + ' ' + (Y0 - DEMI * (a / amax(r)) * y[k] / crete).toFixed(1);
    return d;
  }
  function depart(r) { return { f: r.f.depart, a: r.a ? r.a.depart : amax(r) * 0.7 }; }
  function oscillo(r, courbes, titre) {
    var pas = r.grad || r.tmax / 10, h = '', k, x, m = amax(r), y, un = r.tmax / pas > 12 ? 2 : 1;   // un nombre sur deux si l'axe est serré
    for (k = 0; k * pas <= r.tmax + 1e-9; k++) {
      x = X0 + (X1 - X0) * k * pas / r.tmax;
      h += '<path class="g" d="M' + x.toFixed(1) + ' ' + (Y0 - DEMI - 4) + 'V' + (Y0 + DEMI + 4) + '"/>' +
        (k % un ? '' : '<text x="' + x.toFixed(1) + '" y="' + (Y0 + DEMI + 19) + '" text-anchor="middle">' + Q.ecrireNombre(+(k * pas).toFixed(6)) + '</text>');
    }
    if (r.a) for (k = -Math.floor(m); k <= m; k++) { y = Y0 - DEMI * k / m; h += '<path class="g" d="M' + X0 + ' ' + y.toFixed(1) + 'H' + X1 + '"/>'; }
    return '<svg class="oscillo" viewBox="0 0 ' + L + ' ' + H + '" role="img" aria-label="' + esc(titre || 'Le signal, gradué en milliseconde') + '">' + h +
      '<path class="ax" d="M' + X0 + ' ' + Y0 + 'H' + X1 + '"/>' + courbes +
      '<text class="ti" x="' + X1 + '" y="' + (H - 6) + '" text-anchor="end">temps (ms)</text></svg>';
  }
  function curseurHtml(cle, c, bas, haut, nom) {
    var pas = c.pas || 1;
    return '<div class="reg-c" data-regle="' + cle + '"><span class="reg-n">' + nom + '</span>' +
      '<button type="button" class="reg-pas" data-pas="-1" aria-label="' + bas + '">−</button>' +
      '<input type="range" min="' + esc(c.min) + '" max="' + esc(c.max) + '" step="' + esc(pas) + '" value="' + esc(c.depart) + '" aria-label="' + nom + '">' +
      '<button type="button" class="reg-pas" data-pas="1" aria-label="' + haut + '">+</button>' +
      '<span class="reg-b">' + bas + '</span><span class="reg-h">' + haut + '</span></div>';
  }
  var reglage = {
    nom: 'Règle la courbe', cote: true,      // projetée à côté de l'énoncé
    note: 'Change la courbe avec le réglage au-dessous, puis envoie.',
    saisie: function (q) {
      var r = q.reglage, d = depart(r);
      return '<div class="reglage" id="reglage">' + oscillo(r, '<path class="sg" id="reg-sg" d="' + trace(r, d.f, d.a) + '"/>') +
        curseurHtml('f', r.f, 'plus grave', 'plus aigu', 'Fréquence') +
        (r.a ? curseurHtml('a', r.a, 'plus faible', 'plus fort', 'Amplitude') : '') + '</div>';
    },
    brancher: function (q, racine, pret) {
      var r = q.reglage, v = depart(r), sg = racine.querySelector('#reg-sg');
      racine.querySelectorAll('.reg-c').forEach(function (bloc) {
        var cle = bloc.dataset.regle, c = r[cle], i = bloc.querySelector('input');
        var poserV = function (x) {
          v[cle] = borne(+(rond(x - c.min, c.pas || 1) + c.min).toFixed(6), c.min, c.max); i.value = v[cle];   // les crans partent de min
          sg.setAttribute('d', trace(r, v.f, v.a)); pret(true);
        };
        i.addEventListener('input', function () { poserV(+i.value); });
        bloc.querySelectorAll('.reg-pas').forEach(function (b) {
          b.addEventListener('click', function () { poserV(v[cle] + (+b.dataset.pas) * (c.pas || 1)); });
        });
      });
      return function () { var o = { f: v.f }; if (r.a) o.a = v.a; return o; };
    },
    corrige: function (q, c, ma) {
      var g = c.reglage || {}, r = q.reglage;
      var h = '<path class="sg juste" d="' + trace(r, g.f.valeur, g.a ? g.a.valeur : depart(r).a) + '"/>';
      if (ma && typeof ma.f === 'number') h = '<path class="sg mienne" d="' + trace(r, ma.f, typeof ma.a === 'number' ? ma.a : depart(r).a) + '"/>' + h;
      return '<div class="reglage">' + oscillo(r, h, 'La bonne courbe, et la tienne en pointillés') + '</div>' +
        '<p class="note">En vert, la bonne courbe : <b>' + Q.ecrireNombre(g.f.valeur) + ' Hz</b>.' +
        (ma && typeof ma.f === 'number' ? ' En pointillés, la tienne : ' + Q.ecrireNombre(ma.f) + ' Hz.' : '') + '</p>';
    },
    total: function (q) { return q.reglage.a ? 2 : 1; },
    compte: function (n, t) { return n + ' réglage' + s(n) + ' juste' + s(n) + ' sur ' + t; },
    proj: function (q) {
      var r = q.reglage, d = depart(r);
      return '<div class="types-proj reglage">' + oscillo(r, '<path class="sg depart" d="' + trace(r, d.f, d.a) + '"/>') +
        '<p class="note">La courbe de départ. À régler sur le téléphone, avec ' + (r.a ? 'les deux curseurs' : 'le curseur') + '.</p></div>';
    },
    projCorr: function (q, rep) {
      var r = q.reglage;
      return '<div class="types-proj reglage">' + oscillo(r, (rep || []).map(function (x) {
        return x.reponse && typeof x.reponse.f === 'number' ? '<path class="sg classe" d="' + trace(r, x.reponse.f, typeof x.reponse.a === 'number' ? x.reponse.a : depart(r).a) + '"/>' : '';
      }).join('') + '<path class="sg juste" d="' + trace(r, r.f.valeur, r.a ? r.a.valeur : depart(r).a) + '"/>') +
        '<p class="note">En vert, la bonne courbe : <b>' + Q.ecrireNombre(r.f.valeur) + ' Hz</b>.' + ((rep || []).length ? ' En rouge, celles de la classe.' : '') + '</p></div>';
    },
    texte: function (q) {
      var r = q.reglage;
      return '<p>✓ fréquence <b>' + Q.ecrireNombre(r.f.valeur) + ' Hz</b> (± ' + Q.ecrireNombre(r.f.tolerance || 0) + ')' +
        (r.a ? ' · amplitude <b>' + Q.ecrireNombre(r.a.valeur) + '</b> carreaux (± ' + Q.ecrireNombre(r.a.tolerance || 0) + ')' : '') + '</p>' +
        (r.pieges || []).map(function (p) { return '<p class="note">piège ' + Q.ecrireNombre(p.f) + ' Hz → ' + Q.rendre(p.message || '') + '</p>'; }).join('');
    }
  };

  /* ---------------- 4. « Place sur l'axe » ---------------- */
  function gradAxe(a) { return a.grad || (a.max - a.min) / 6; }
  function pcAxe(a, v) { return borne((v - a.min) / (a.max - a.min) * 100, 0, 100); }
  function unite(a) { return a.unite ? ' ' + esc(a.unite) : ''; }
  /* De petites graduations entre les nombres : 200 se coupe en quatre, 100 et
     500 en cinq ; en deux si l'échelle deviendrait illisible. */
  function coupes(a, g) {
    var n = (a.max - a.min) / g, tete = g / Math.pow(10, Math.floor(Math.log(g) / Math.LN10 + 1e-9));
    return [Math.abs(tete - 2) < 1e-6 || Math.abs(tete - 4) < 1e-6 ? 4 : 5, 2].filter(function (d) { return n * d <= 45; })[0] || 1;
  }
  function graduations(a, sens) {
    var h = '', g = gradAxe(a), d = coupes(a, g), n = Math.round((a.max - a.min) / g * d), serre = (a.max - a.min) / g > 9;
    for (var k = 0; k <= n; k++) {
      var v = a.min + k * g / d, grand = k % d === 0;
      // « un » : sur un petit écran, un nombre sur deux suffit
      h += '<span class="ag' + (grand ? (serre && (k / d) % 2 ? ' un' : '') : ' m') + '" style="' + sens + ':' + pcAxe(a, v).toFixed(2) + '%"><i></i>' +
        (grand ? '<b>' + Q.ecrireNombre(+v.toFixed(6)) + '</b>' : '') + '</span>';
    }
    return h;
  }
  /* L'axe est debout sur le téléphone : les étiquettes ont toute la largeur. */
  var axe = {
    nom: 'Place sur l’axe',
    note: 'Fais glisser le rond rouge. Les boutons, dessous, servent à ajuster.',
    saisie: function (q) {
      var a = q.axe;
      return '<div class="axe-v" id="axe"><p class="sr" aria-live="polite">À placer : <b id="axe-nom"></b></p>' +
        '<div class="axe-reserve"><p class="axe-fini" hidden><b>Tout est placé.</b> Reprends une étiquette pour la corriger, ou envoie.</p>' + a.etiquettes.map(function (e) {
          return '<button type="button" class="axe-puce" data-id="' + e.id + '">' + Q.rendre(e.texte) + '</button>';
        }).join('') + '<button type="button" class="axe-autre">↻ Une autre</button></div>' +
        '<div class="axe-zone"><span class="axe-titre">' + esc(a.titre || '') + (a.unite ? ' (' + esc(a.unite) + ')' : '') + '</span>' +
        '<div class="axe-piste">' + graduations(a, 'bottom') + '</div><div class="axe-prise"></div><svg class="axe-fils" aria-hidden="true"></svg>' + a.etiquettes.map(function (e) {
          return '<span class="axe-main" data-id="' + e.id + '" aria-hidden="true" hidden><svg viewBox="0 0 24 24"><path d="M12 3l5 6H7zM12 21l5-6H7z"/></svg></span>';
        }).join('') + '<div class="axe-poses">' + a.etiquettes.map(function (e) {
          return '<button type="button" class="axe-pose" data-id="' + e.id + '" hidden><span>' + Q.rendre(e.texte) + '</span> <b></b></button>';
        }).join('') + '</div></div>' +
        // la dernière étiquette posée s'ajuste ici, d'un pas à chaque appui
        '<div class="axe-regle"><span class="ar-nom"></span><span class="ar-outils"><button type="button" data-pas="-1" aria-label="Diminuer la valeur">−</button>' +
        '<b class="ar-val" aria-live="polite"></b><button type="button" data-pas="1" aria-label="Augmenter la valeur">+</button></span></div></div>';
    },
    brancher: function (q, racine, pret) {
      var a = q.axe, places = {}, choisi = a.etiquettes[0].id, regle = null, pas = a.pas || 1, tient = false, ecart = 0;
      var zone = racine.querySelector('.axe-zone'), piste = racine.querySelector('.axe-piste'), fils = racine.querySelector('.axe-fils');
      function texte(id) { return a.etiquettes.filter(function (e) { return e.id === id; })[0].texte; }
      function el(classe, id) { return racine.querySelector(classe + '[data-id="' + id + '"]'); }
      function poseeA(v) { return rond(v - a.min, pas) + a.min; }
      /* où attend la poignée d'une étiquette pas encore posée : au milieu de
         l'échelle, ou plus loin si une autre y est déjà */
      function repos() {
        var pris = Object.keys(places).map(function (id) { return pcAxe(a, places[id]); });
        var p = [50, 32, 68, 15, 85, 41, 59].filter(function (x) { return pris.every(function (y) { return Math.abs(x - y) > 11; }); })[0];
        return +poseeA(a.min + (a.max - a.min) * (p == null ? 50 : p) / 100).toFixed(6);
      }
      /* l'étiquette proposée : celle qu'on a choisie, ou la première qui attend */
      function enVue() {
        var l = a.etiquettes.filter(function (e) { return places[e.id] == null; }).map(function (e) { return e.id; });
        return l.indexOf(choisi) >= 0 ? choisi : l[0];
      }
      function dessiner() {
        var reste = a.etiquettes.filter(function (e) { return places[e.id] == null; });
        racine.querySelectorAll('.axe-puce').forEach(function (b) {
          var id = +b.dataset.id;
          b.hidden = places[id] != null; b.setAttribute('aria-pressed', id === choisi ? 'true' : 'false');
          b.classList.toggle('vue', id === enVue());      // la seule montrée sur un téléphone
        });
        racine.querySelector('.axe-autre').hidden = reste.length < 2;
        racine.querySelector('.axe-fini').hidden = reste.length > 0;
        racine.querySelector('#axe-nom').innerHTML = choisi == null ? 'tout est placé'
          : Q.rendre(texte(choisi)) + (places[choisi] == null ? '' : ', posée à ' + Q.ecrireNombre(places[choisi]) + unite(a));
        // la réserve garde sa hauteur quand elle se vide : l'échelle ne bouge pas sous le doigt
        var reserve = racine.querySelector('.axe-reserve');
        if (!reserve.style.minHeight) reserve.style.minHeight = reserve.offsetHeight + 'px';
        var barre = racine.querySelector('.axe-regle');
        barre.classList.toggle('vide', regle == null);
        barre.querySelector('.ar-nom').innerHTML = regle == null ? 'Pose une étiquette : tu pourras l’ajuster ici.' : Q.rendre(texte(regle));
        barre.querySelector('.ar-val').innerHTML = regle == null ? '' : Q.ecrireNombre(places[regle]) + unite(a);
        if (!racine.classList.contains('fige')) barre.querySelectorAll('button').forEach(function (b) {
          b.disabled = regle == null || places[regle] === (b.dataset.pas > 0 ? a.max : a.min);
        });
        var haut = piste.offsetHeight, deb = piste.offsetTop, l = [];
        a.etiquettes.forEach(function (e) {
          var attend = places[e.id] == null, vu = !attend || e.id === choisi, v = attend ? (vu ? repos() : 0) : places[e.id];
          var p = el('.axe-pose', e.id), m = el('.axe-main', e.id);
          p.hidden = m.hidden = !vu;
          [p, m].forEach(function (x) { x.classList.toggle('active', e.id === choisi); x.classList.toggle('attente', vu && attend); x.classList.toggle('reglee', e.id === regle); });
          if (!vu) return;
          p.querySelector('b').innerHTML = attend ? '?' : Q.ecrireNombre(v) + unite(a);
          l.push({ p: p, m: m, y: deb + haut * (1 - pcAxe(a, v) / 100), actif: e.id === choisi });
        });
        // chaque étiquette à la hauteur de sa valeur ; deux voisines se poussent sans se couvrir
        l.sort(function (x, y) { return x.y - y.y; });
        var bas = -1e9, k, trop, h = '', H = zone.clientHeight, x0 = piste.offsetLeft + 2, x1 = racine.querySelector('.axe-poses').offsetLeft;
        l.forEach(function (e) { e.h = e.p.offsetHeight; e.t = Math.max(e.y - e.h / 2, bas); bas = e.t + e.h + 4; });
        trop = bas - 4 - H;
        for (k = l.length - 1; k >= 0 && trop > 0; k--) { l[k].t = Math.min(l[k].t, (k === l.length - 1 ? H : l[k + 1].t - 4) - l[k].h); }
        fils.setAttribute('viewBox', '0 0 ' + zone.clientWidth + ' ' + H);
        l.forEach(function (e) {
          e.t = Math.max(0, e.t); e.p.style.top = e.t.toFixed(1) + 'px'; e.m.style.top = e.y.toFixed(1) + 'px';
          h += '<path' + (e.actif ? ' class="actif"' : '') + ' d="M' + x0 + ' ' + e.y.toFixed(1) + 'L' + x1 + ' ' + (e.t + e.h / 2).toFixed(1) + '"/>';
        });
        fils.innerHTML = h;
        pret(!reste.length);
      }
      function valeurA(ev) {
        var r = piste.getBoundingClientRect();
        return borne(+poseeA(a.min + (1 - (ev.clientY - ecart - r.top) / r.height) * (a.max - a.min)).toFixed(6), a.min, a.max);
      }
      racine.querySelector('.axe-reserve').addEventListener('click', function (ev) {
        if (racine.classList.contains('fige')) return;
        var b = ev.target.closest('.axe-puce');
        if (b) choisi = +b.dataset.id;
        else if (ev.target.closest('.axe-autre')) {          // téléphone : une seule étiquette à la fois
          var reste = a.etiquettes.filter(function (e) { return places[e.id] == null; }).map(function (e) { return e.id; });
          choisi = reste[(reste.indexOf(enVue()) + 1) % reste.length];
        } else return;
        dessiner();
      });
      // Au doigt, on tient le rond rouge, l'échelle ou une étiquette posée ;
      // ailleurs dans le cadre, le geste fait défiler la page et un simple appui place.
      var direct = false;
      zone.addEventListener('pointerdown', function (ev) {
        if (racine.classList.contains('fige')) return;
        var b = ev.target.closest('.axe-pose, .axe-main');
        direct = !!b || ev.pointerType === 'mouse' || !!ev.target.closest('.axe-prise');
        if (!direct) return;
        if (b) choisi = +b.dataset.id;                     // reprendre une étiquette déjà posée
        else if (choisi == null) return;
        ev.preventDefault(); tient = true;
        try { zone.setPointerCapture(ev.pointerId); } catch (x) { /* rien */ }
        if (b) {                                           // elle part d'où elle est, sans sauter sous le doigt
          var v = places[choisi] == null ? repos() : places[choisi], r = piste.getBoundingClientRect();
          ecart = ev.clientY - (r.top + r.height * (1 - pcAxe(a, v) / 100)); places[choisi] = v;
        } else { ecart = 0; places[choisi] = valeurA(ev); }
        regle = choisi; dessiner();
      });
      zone.addEventListener('click', function (ev) {
        if (direct || choisi == null || racine.classList.contains('fige') || ev.target.closest('.axe-pose, .axe-main')) return;
        ecart = 0; places[choisi] = valeurA(ev); regle = choisi; suivante();
      });
      // au clavier : les flèches posent l'étiquette, puis la déplacent
      racine.addEventListener('keydown', function (ev) {
        var b = ev.target.closest('[data-id]');
        var d = { ArrowUp: pas, ArrowRight: pas, ArrowDown: -pas, ArrowLeft: -pas, PageUp: 5 * pas, PageDown: -5 * pas }[ev.key];
        if (!b || !d || racine.classList.contains('fige')) return;
        ev.preventDefault(); choisi = +b.dataset.id;
        places[choisi] = places[choisi] == null ? a.min : borne(+(places[choisi] + d).toFixed(6), a.min, a.max);
        regle = choisi; dessiner(); el('.axe-pose', choisi).focus();
      });
      // − et + : un pas par appui ; le doigt qui reste dessus continue
      var barre0 = racine.querySelector('.axe-regle'), rep = null;
      function ajusterDe(s0) {
        if (regle == null || racine.classList.contains('fige')) return;
        places[regle] = borne(+(places[regle] + s0 * pas).toFixed(6), a.min, a.max); dessiner();
      }
      function finir() { clearTimeout(rep); clearInterval(rep); rep = null; }
      barre0.addEventListener('pointerdown', function (ev) {
        var b = ev.target.closest('button'); if (!b || b.disabled) return;
        var s0 = +b.dataset.pas; finir(); ajusterDe(s0);
        window.addEventListener('pointerup', finir, { once: true });
        rep = setTimeout(function () { rep = setInterval(function () { if (barre0.isConnected) ajusterDe(s0); else finir(); }, 110); }, 450);
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { barre0.addEventListener(n, finir); });
      barre0.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
      barre0.addEventListener('click', function (ev) {          // au clavier : un appui sans pointeur
        var b = ev.target.closest('button'); if (b && ev.detail === 0) ajusterDe(+b.dataset.pas);
      });
      zone.addEventListener('pointermove', function (ev) {
        if (!tient) return;
        ev.preventDefault();
        places[choisi] = valeurA(ev); dessiner();
      });
      function suivante() {
        var reste = a.etiquettes.filter(function (e) { return places[e.id] == null; });
        choisi = reste.length ? reste[0].id : null; dessiner();
      }
      function lacher() {
        if (!tient) return;
        tient = false; suivante();
      }
      zone.addEventListener('pointerup', lacher);
      zone.addEventListener('pointercancel', lacher);
      window.addEventListener('resize', function suivre() {
        racine.querySelector('.axe-reserve').style.minHeight = '';
        if (zone.isConnected) dessiner(); else window.removeEventListener('resize', suivre);
      });
      dessiner();
      return function () { return { places: Object.keys(places).map(function (id) { return [+id, places[id]]; }) }; };
    },
    corrige: function (q, c, ma) {
      var l = c.etiquettes || [], o = ordreNeutre(l.map(function (e) { return e.t; })), miennes = {};
      paires(ma && ma.places).forEach(function (p) { if (typeof p[1] === 'number') miennes[o[p[0]]] = p[1]; });
      return '<ul class="types-corr">' + l.map(function (e, i) { return { e: e, m: miennes[i] }; })
        .sort(function (x, y) { return y.e.v - x.e.v; }).map(function (x) {
          var ok = x.m != null && Math.abs(x.m - x.e.v) <= (x.e.tolerance || 0) + 1e-9;
          return '<li class="' + (ok ? 'ok' : 'rate') + '"><b>' + (ok ? '✓ ' : '✗ ') + Q.ecrireNombre(x.e.v) + unite(q.axe) + '</b><span>' + Q.rendre(x.e.t) +
            (ok ? '' : ' <span class="note">' + (x.m == null ? '(pas placée)' : '(ta réponse : ' + Q.ecrireNombre(x.m) + unite(q.axe) + ')') + '</span>') + '</span></li>';
        }).join('') + '</ul>';
    },
    total: function (q) { return q.axe.etiquettes.length; },
    compte: function (n, t) { return n + ' étiquette' + s(n) + ' bien placée' + s(n) + ' sur ' + t; },
    proj: function (q) {
      var a = q.axe, t = a.etiquettes.map(function (e) { return e.t; });
      return '<div class="types-proj axe-h"><div class="axe-cartes">' + ordreNeutre(t).map(function (k) { return '<span>' + Q.rendre(t[k]) + '</span>'; }).join('') + '</div>' +
        '<div class="axe-ligne">' + graduations(a, 'left') + '</div><p class="note">' + esc(a.titre || '') + (a.unite ? ' (' + esc(a.unite) + ')' : '') + ' · à placer sur le téléphone</p></div>';
    },
    /* les étiquettes à leur place, un point rouge par réponse de la classe */
    projCorr: function (q, rep) {
      var a = q.axe, l = a.etiquettes, o = ordreNeutre(l.map(function (e) { return e.t; }));
      var par = l.map(function () { return []; });
      (rep || []).forEach(function (r) { paires(r.reponse && r.reponse.places).forEach(function (p) { if (par[o[p[0]]] && typeof p[1] === 'number') par[o[p[0]]].push(p[1]); }); });
      return '<div class="types-proj axe-h corr">' + l.map(function (e, i) { return { e: e, p: par[i] }; }).sort(function (x, y) { return x.e.v - y.e.v; }).map(function (x) {
        return '<div class="axe-rang"><span class="axe-nom">' + Q.rendre(x.e.t) + ' <b>' + Q.ecrireNombre(x.e.v) + unite(a) + '</b></span><span class="axe-bande">' +
          x.p.map(function (v) { return '<i style="left:' + pcAxe(a, v).toFixed(2) + '%"></i>'; }).join('') + '<u style="left:' + pcAxe(a, x.e.v).toFixed(2) + '%"></u></span></div>';
      }).join('') + '<div class="axe-rang"><span></span><div class="axe-ligne">' + graduations(a, 'left') + '</div></div><p class="note">En vert, la bonne place. Un point rouge par réponse.</p></div>';
    },
    texte: function (q) {
      return '<ul style="margin:4px 0">' + q.axe.etiquettes.map(function (e) {
        var t = e.tolerance != null ? e.tolerance : q.axe.tolerance != null ? q.axe.tolerance : (q.axe.pas || 0);
        return '<li>' + Q.rendre(e.t) + ' → <b>' + Q.ecrireNombre(e.v) + unite(q.axe) + '</b> (± ' + Q.ecrireNombre(t) + ')</li>';
      }).join('') + '</ul>';
    }
  };

  /* ---------------- 5. « Trie vite » ---------------- */
  var tri = {
    nom: 'Trie vite',
    note: '',
    saisie: function (q) {
      var t = q.tri;
      return '<div class="tri" id="tri"><p class="note tri-aide">Touche la boîte où va la carte, ou fais glisser la carte dedans.</p>' +
        '<div class="tri-pile" aria-live="polite"></div>' +
        '<div class="tri-boites n' + t.boites.length + '">' + t.boites.map(function (b, i) {
          return '<div class="tri-boite c' + i + '" data-b="' + i + '"><button type="button" class="tri-titre">' + Q.rendre(b) + '</button><div class="tri-dedans"></div></div>';
        }).join('') + '</div></div>';
    },
    brancher: function (q, racine, pret) {
      var t = q.tri, ou = {}, suivi = [], file = t.cartes.map(function (c) { return c.id; });
      var pile = racine.querySelector('.tri-pile'), boites = Array.prototype.slice.call(racine.querySelectorAll('.tri-boite')), glisse = null;
      function texte(id) { return t.cartes.filter(function (c) { return c.id === id; })[0].texte; }
      function dessiner() {
        var id = file[0];
        pile.innerHTML = file.length
          ? '<div class="tri-tete"><span class="tri-rang">Carte ' + (t.cartes.length - file.length + 1) + ' sur ' + t.cartes.length + '</span>' +
            (suivi.length ? '<button type="button" class="tri-annuler">↶ Carte d’avant</button>' : '') + '</div>' +
            '<div class="tri-carte' + (file.length > 1 ? ' suite' : '') + '">' + Q.rendre(texte(id)) + '</div>'
          : '<p class="tri-fini"><b>Tout est rangé.</b> Relis tes boîtes : touche une carte pour la reprendre, ou envoie.</p>';
        boites.forEach(function (b, i) {
          b.querySelector('.tri-dedans').innerHTML = t.cartes.filter(function (c) { return ou[c.id] === i; }).map(function (c) {
            // une carte rangée ne se reprend qu'à la fin : avant, l'appui destiné à la boîte la faisait ressortir
            return file.length ? '<span class="tri-mini">' + Q.rendre(c.texte) + '</span>'
              : '<button type="button" class="tri-mini" data-id="' + c.id + '">' + Q.rendre(c.texte) + '</button>';
          }).join('');
        });
        pret(!file.length);
      }
      function ranger(b) {
        if (!file.length || racine.classList.contains('fige')) return;
        var carte = pile.querySelector('.tri-carte'), cible = boites[b];
        if (carte && carte.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          var a = carte.getBoundingClientRect(), z = cible.getBoundingClientRect(), f = carte.cloneNode(true);
          f.className = 'tri-carte vole'; f.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px';
          document.body.appendChild(f);
          f.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + (z.left + z.width / 2 - a.left - a.width / 2) + 'px,' + (z.top + 30 - a.top) + 'px) scale(.35)', opacity: .15 }], { duration: 210, easing: 'ease-in' }).onfinish = function () { f.remove(); };
        }
        suivi.push(file[0]); ou[file.shift()] = b; dessiner();
        cible.classList.remove('recoit'); void cible.offsetWidth; cible.classList.add('recoit');
      }
      racine.querySelector('.tri-boites').addEventListener('click', function (ev) {
        if (racine.classList.contains('fige')) return;
        var m = ev.target.closest('button.tri-mini');
        if (m) return reprendre(+m.dataset.id);
        var b = ev.target.closest('.tri-boite'); if (b) ranger(+b.dataset.b);
      });
      function reprendre(id) {
        delete ou[id]; suivi = suivi.filter(function (x) { return x !== id; }); file.unshift(id); dessiner();
      }
      pile.addEventListener('click', function (ev) {
        if (ev.target.closest('.tri-annuler') && suivi.length && !racine.classList.contains('fige')) reprendre(suivi[suivi.length - 1]);
      });
      // la carte suit le doigt ; elle tombe dans la boîte qui est sous le doigt,
      // sinon dans celle qu'elle recouvre le plus : il suffit qu'elle y entre un
      // peu. Avec deux boîtes, la pousser franchement d'un côté suffit aussi.
      var visee = function (ev) {
        var dx = ev.clientX - glisse.x, dy = ev.clientY - glisse.y, v = -1, mieux = 0.15, c = glisse.c.getBoundingClientRect();
        boites.forEach(function (b, i) {
          var r = b.getBoundingClientRect();
          var l = Math.min(c.right, r.right) - Math.max(c.left, r.left), h = Math.min(c.bottom, r.bottom) - Math.max(c.top, r.top);
          var part = l > 0 && h > 0 ? l * h / (c.width * c.height) : 0;
          if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) part = 2;
          if (part > mieux) { mieux = part; v = i; }
        });
        return v < 0 && boites.length === 2 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 0 : 1) : v;
      };
      pile.addEventListener('pointerdown', function (ev) {
        var c = ev.target.closest('.tri-carte'); if (!c || racine.classList.contains('fige')) return;
        glisse = { c: c, x: ev.clientX, y: ev.clientY };
        try { pile.setPointerCapture(ev.pointerId); } catch (x) { /* rien */ }
      });
      pile.addEventListener('pointermove', function (ev) {
        if (!glisse) return;
        var dx = ev.clientX - glisse.x, v = visee(ev);
        glisse.c.style.transform = 'translate(' + dx + 'px,' + (ev.clientY - glisse.y) + 'px) rotate(' + borne(dx / 22, -12, 12) + 'deg)';
        boites.forEach(function (b, i) { b.classList.toggle('vise', i === v); });
      });
      var fin = function (ev) {
        if (!glisse) return;
        var v = ev.type === 'pointerup' ? visee(ev) : -1;
        glisse.c.style.transform = ''; glisse = null;
        boites.forEach(function (b) { b.classList.remove('vise'); });
        if (v >= 0) ranger(v);
      };
      pile.addEventListener('pointerup', fin); pile.addEventListener('pointercancel', fin);
      dessiner();
      return function () { return { tri: Object.keys(ou).map(function (id) { return [+id, ou[id]]; }) }; };
    },
    corrige: function (q, c, ma) {
      var l = c.cartes || [], o = ordreNeutre(l.map(function (x) { return x[0]; })), miennes = {};
      paires(ma && ma.tri).forEach(function (p) { miennes[o[p[0]]] = p[1]; });
      return '<div class="tri-corr">' + q.tri.boites.map(function (b, i) {
        return '<div><h4>' + Q.rendre(b) + '</h4>' + l.map(function (x, k) {
          if (x[1] !== i) return '';
          var rate = miennes[k] !== i;
          return '<span class="tri-mini' + (rate ? ' rate' : ' ok') + '">' + (rate ? '✗ ' : '✓ ') + Q.rendre(x[0]) + '</span>';
        }).join('') + '</div>';
      }).join('') + '</div>';
    },
    total: function (q) { return q.tri.cartes.length; },
    compte: function (n, t) { return n + ' carte' + s(n) + ' bien rangée' + s(n) + ' sur ' + t; },
    proj: function (q) {
      var t = q.tri.cartes.map(function (c) { return c[0]; });
      return '<div class="types-proj tri-proj"><div class="axe-cartes">' + ordreNeutre(t).map(function (k) { return '<span>' + Q.rendre(t[k]) + '</span>'; }).join('') + '</div>' +
        '<div class="tri-cols n' + q.tri.boites.length + '">' + q.tri.boites.map(function (b) { return '<div><h4>' + Q.rendre(b) + '</h4></div>'; }).join('') + '</div>' +
        '<p class="note">À ranger sur le téléphone.</p></div>';
    },
    projCorr: function (q, rep) {
      var l = q.tri.cartes, o = ordreNeutre(l.map(function (c) { return c[0]; })), bons = l.map(function () { return 0; }), n = (rep || []).length;
      (rep || []).forEach(function (r) { paires(r.reponse && r.reponse.tri).forEach(function (p) { var k = o[p[0]]; if (l[k] && l[k][1] === p[1]) bons[k]++; }); });
      return '<div class="types-proj tri-proj corr"><div class="tri-cols n' + q.tri.boites.length + '">' + q.tri.boites.map(function (b, i) {
        return '<div><h4>' + Q.rendre(b) + '</h4>' + l.map(function (c, k) {
          return c[1] === i ? '<span class="tri-mini">' + Q.rendre(c[0]) + (n ? ' <b>' + Math.round(bons[k] / n * 100) + ' %</b>' : '') + '</span>' : '';
        }).join('') + '</div>';
      }).join('') + '</div>' + (n ? '<p class="note">Pour chaque carte, la part de la classe qui l’a bien rangée.</p>' : '') + '</div>';
    },
    texte: function (q) {
      return '<ul style="margin:4px 0">' + q.tri.boites.map(function (b, i) {
        return '<li><b>' + Q.rendre(b) + '</b> : ' + q.tri.cartes.filter(function (c) { return c[1] === i; }).map(function (c) { return Q.rendre(c[0]); }).join(' · ') + '</li>';
      }).join('') + '</ul>';
    }
  };

  /* ---------------- 5 bis. « Légende le schéma » (074) ----------------
     Des repères numérotés sur une image, des étiquettes à y poser. L'image ne
     porte pas les numéros : ils sont dessinés ici. Au large, chaque repère a sa
     case dans la marge ; en colonne étroite, l'étiquette posée garde sa place et
     prend le numéro du repère. */
  /* Deux repères trop proches s'écartent jusqu'à d pixels l'un de l'autre ; un
     petit trait ramène alors au point exact. Rend des places en % de l'image. */
  function lgEcarter(points, W, H, d) {
    var r = d / 2, l = points.map(function (p) { return { x: p.x / 100 * W, y: p.y / 100 * H }; });
    for (var t = 0, bouge = true; t < 120 && bouge; t++) {
      bouge = false;
      for (var i = 0; i < l.length; i++) for (var j = i + 1; j < l.length; j++) {
        var dx = l[j].x - l[i].x, dy = l[j].y - l[i].y, e = Math.sqrt(dx * dx + dy * dy);
        if (e > d - 0.5) continue;
        if (e < 0.01) { dx = e = 1; dy = 0; }
        var k = (d - e) / 2 / e; bouge = true;
        l[i].x -= dx * k; l[i].y -= dy * k; l[j].x += dx * k; l[j].y += dy * k;
      }
      l.forEach(function (p) { p.x = borne(p.x, r, W - r); p.y = borne(p.y, r, H - r); });
    }
    return l.map(function (p) { return { x: +(p.x / W * 100).toFixed(2), y: +(p.y / H * 100).toFixed(2) }; });
  }
  /* La case de chaque repère : à gauche ou à droite, quatre au plus par côté,
     dans l'ordre des hauteurs pour que les traits ne se croisent pas. */
  function lgCases(points) {
    var n = points.length, mini = Math.max(1, n - 4, Math.ceil(n / 2) - 1), r = [];
    var o = points.map(function (p, i) { return i; }).sort(function (a, b) { return points[a].x - points[b].x || a - b; });
    var g = borne(points.filter(function (p) { return p.x < 50; }).length, mini, Math.min(4, n - mini));
    [o.slice(0, g), o.slice(g)].forEach(function (l, c) {
      var avant = -99;
      l.sort(function (a, b) { return points[a].y - points[b].y; }).forEach(function (i, k) {
        avant = Math.min(Math.max(points[i].y, avant + 25, 12.5), 87.5 - 25 * (l.length - 1 - k));
        r[i] = { g: c === 0, y: +avant.toFixed(2) };
      });
    });
    return r;
  }
  function lgFils(points, P, C) {
    return points.map(function (p, i) {
      var q = P[i], ecart = Math.abs(q.x - p.x) + Math.abs(q.y - p.y) > 1.5;
      return (C ? '<path class="f f' + i + '" d="M' + (C[i].g ? -3.5 : 103.5) + ' ' + C[i].y + 'L' + q.x + ' ' + q.y + '"/>' : '') +
        (ecart ? '<path class="r" d="M' + q.x + ' ' + q.y + 'L' + p.x + ' ' + p.y + '"/><path class="o" d="M' + p.x + ' ' + p.y + 'h.01"/>' : '');
    }).join('');
  }
  /* o.cases : le contenu des cases, ou rien ; o.classes ; o.bouton : sur la tablette, on y touche */
  function lgPlanche(l, o) {
    var P = lgEcarter(l.points, 560, 400, 46), C = o.cases && lgCases(l.points);
    return '<div class="lg-planche' + (C ? ' avec-cases' : '') + '"><div class="lg-image"><img src="' + esc(Q.urlImage(l.src)) + '" alt="' + esc(l.alt || '') + '" draggable="false">' +
      '<svg class="lg-fils" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + lgFils(l.points, P, C) + '</svg>' +
      l.points.map(function (p, i) {
        var cl = (o.classes && o.classes[i]) || '', x = o.bouton ? 'button' : 'span', ou = ' style="left:' + P[i].x + '%;top:' + P[i].y + '%"';
        return '<' + x + (o.bouton ? ' type="button"' : '') + ' class="lg-repere ' + cl + '" data-r="' + i + '" data-x="' + p.x + '" data-y="' + p.y + '"' + ou + '>' +
          (o.bouton ? '<span class="sr"></span><span aria-hidden="true">' + (i + 1) + '</span>' : i + 1) + '</' + x + '>' +
          (C ? '<' + x + (o.bouton ? ' type="button" tabindex="-1" aria-hidden="true"' : '') + ' class="lg-case ' + (C[i].g ? 'g ' : 'd ') + cl + '" data-r="' + i + '" style="top:' + C[i].y + '%"><b>' + (i + 1) + '</b><span class="lg-mot">' + o.cases[i] + '</span></' + x + '>' : '');
      }).join('') + '</div></div>';
  }
  /* Les cases à leur hauteur réelle : sur une petite image, un texte de deux ou trois lignes
     n'en couvre pas un autre. Ce qui dépasse sous l'image pousse la suite. */
  function lgEtager(p, image, C, H) {
    var cases = Array.prototype.slice.call(p.querySelectorAll('.lg-case')), depasse = 0;
    [true, false].forEach(function (g) {
      var l = cases.filter(function (b) { return C[+b.dataset.r].g === g; }).sort(function (a, b) { return C[+a.dataset.r].y - C[+b.dataset.r].y; });
      var h = l.map(function (b) { return b.offsetHeight; }), mini = [], bas = 0, fin = H;
      if (!l.length || !h[0]) return;                      // téléphone : pas de cases
      var t = h.map(function (x, k) { mini[k] = k ? mini[k - 1] + h[k - 1] + 4 : 0; bas = Math.max(C[+l[k].dataset.r].y * H / 100 - x / 2, bas); var y = bas; bas += x + 4; return y; });
      for (var k = l.length - 1; k >= 0; k--) {
        t[k] = Math.max(Math.min(t[k], fin - h[k]), mini[k]); fin = t[k] - 4;
        C[+l[k].dataset.r].y = +((t[k] + h[k] / 2) / H * 100).toFixed(2);
        l[k].style.top = C[+l[k].dataset.r].y + '%'; depasse = Math.max(depasse, t[k] + h[k] - H);
      }
    });
    image.style.marginBottom = depasse > 1 ? Math.ceil(depasse) + 'px' : '';
  }
  /* Les repères à leur place pour la taille réelle de l'image : aucun n'en couvre un autre,
     et sous le doigt ils gardent 46 pixels d'un centre à l'autre. */
  function lgPlacer(p) {
    var image = p.querySelector('.lg-image'), W = image.clientWidth, H = image.clientHeight, l = Array.prototype.slice.call(p.querySelectorAll('.lg-repere'));
    if (!W || H < 40 || !l.length) return;
    var points = l.map(function (b) { return { x: +b.dataset.x, y: +b.dataset.y }; });
    var P = lgEcarter(points, W, H, l[0].offsetWidth + (l[0].tagName === 'BUTTON' ? 12 : 2));
    l.forEach(function (b, i) { b.style.left = P[i].x + '%'; b.style.top = P[i].y + '%'; });
    var C = p.classList.contains('avec-cases') && lgCases(points);
    if (C) lgEtager(p, image, C, H);
    p.querySelector('.lg-fils').innerHTML = lgFils(points, P, C);
    l.forEach(function (b, i) { var f = p.querySelector('.lg-fils .f' + i); if (f) f.classList.toggle('plein', b.classList.contains('plein')); });
  }
  /* L'image donne ses proportions à la planche dès qu'elle est chargée */
  document.addEventListener('load', function (ev) {
    var i = ev.target;
    if (!i.matches || !i.matches('.lg-image img') || !i.naturalWidth || !i.naturalHeight) return;
    var p = i.closest('.lg-planche'), r = i.naturalWidth / i.naturalHeight;
    p.style.setProperty('--ratio', r.toFixed(4));
    lgPlacer(p);
    if (!p.parentNode.classList.contains('lg-proj')) return;
    p.parentNode.classList.toggle('haut', r < 1);          // projetée, une image en hauteur a ses étiquettes à côté
    window.dispatchEvent(new Event('resize'));             // et l'écran se remesure
  }, true);
  window.addEventListener('resize', function () { document.querySelectorAll('.lg-planche').forEach(lgPlacer); });
  function lgTextes(l) { return l.points.map(function (p) { return p.t; }).concat(l.leurres || []); }
  /* ce que l'élève a posé : pour chaque repère, l'indice d'origine de l'étiquette */
  function lgLu(l, rep) {
    var o = ordreNeutre(lgTextes(l)), r = l.points.map(function () { return null; }), n = l.points.map(function () { return 0; });
    paires(rep && rep.legende).forEach(function (p) { if (o[p[0]] != null && p[1] in r) { n[p[1]]++; r[p[1]] = o[p[0]]; } });
    return r.map(function (x, i) { return n[i] === 1 ? x : null; });
  }
  var legende = {
    nom: 'Légende le schéma',
    note: 'Touche une étiquette, puis le numéro où elle va. Tu peux aussi la faire glisser.',
    cote: true,
    saisie: function (q) {
      var l = q.legende, trop = l.etiquettes.length - l.points.length;
      return '<div class="legende" id="legende"><p class="sr" aria-live="polite"></p>' +
        lgPlanche(l, { cases: l.points.map(function () { return ''; }), bouton: true }) +
        '<div class="lg-reserve" role="group" aria-label="Étiquettes à poser">' + l.etiquettes.map(function (e) {
          return '<button type="button" class="lg-puce" data-id="' + e.id + '" aria-pressed="false"><b hidden></b><span>' + Q.rendre(e.texte) + '</span><span class="sr"></span></button>';
        }).join('') + '</div>' +
        (trop > 0 ? '<p class="note">Il y a ' + (trop > 1 ? trop + ' étiquettes' : 'une étiquette') + ' en trop.</p>' : '') + '</div>';
    },
    brancher: function (q, racine, pret) {
      var l = q.legende, ou = {}, choisi = null, vise = null, tire = null, muet = false;
      var dit = racine.querySelector('.sr'), reperes = Array.prototype.slice.call(racine.querySelectorAll('.lg-repere'));
      function texte(id) { return l.etiquettes.filter(function (e) { return e.id === id; })[0].texte; }
      function simple(id) { return racine.querySelector('.lg-puce[data-id="' + id + '"] span').textContent; }
      function occupant(r) { var k = Object.keys(ou).filter(function (id) { return ou[id] === r; })[0]; return k == null ? null : +k; }
      function peindreFils() {
        l.points.forEach(function (p, r) { var f = racine.querySelector('.lg-fils .f' + r); if (f) f.classList.toggle('plein', occupant(r) != null); });
      }
      function dessiner() {
        racine.querySelectorAll('.lg-puce').forEach(function (b) {
          var id = +b.dataset.id, r = ou[id], n = b.querySelector('b');
          b.setAttribute('aria-pressed', id === choisi ? 'true' : 'false'); b.classList.toggle('posee', r != null);
          n.hidden = r == null; n.textContent = r == null ? '' : r + 1;
          b.querySelector('.sr').textContent = r == null ? '' : ', posée sur le repère ' + (r + 1);
        });
        racine.querySelectorAll('[data-r]').forEach(function (b) {
          var r = +b.dataset.r, id = occupant(r);
          b.classList.toggle('plein', id != null); b.classList.toggle('vise', vise === r); b.classList.toggle('attend', choisi != null && id == null);
          if (b.classList.contains('lg-case')) b.querySelector('.lg-mot').innerHTML = id == null ? '' : Q.rendre(texte(id));
          else b.querySelector('.sr').textContent = 'Repère ' + (r + 1) + (id == null ? ', vide' : ' : ' + simple(id));
        });
        peindreFils();
        pret(Object.keys(ou).length === l.points.length);
      }
      function poser(id, r) {
        var avant = occupant(r); if (avant != null) delete ou[avant];
        ou[id] = r; choisi = vise = null;
        dit.textContent = simple(id) + ' : posée sur le repère ' + (r + 1) + '.'; dessiner();
      }
      function prendre(id) {
        delete ou[id]; choisi = id; vise = null;
        dit.textContent = simple(id) + ' : choisis un repère, de 1 à ' + l.points.length + '.'; dessiner();
      }
      function puce(id) {
        if (vise != null) return poser(id, vise);
        if (choisi === id) { choisi = null; return dessiner(); }
        prendre(id);
      }
      function repere(r) {
        var id = occupant(r);
        if (choisi != null) return poser(choisi, r);
        if (id != null) return prendre(id);
        vise = vise === r ? null : r;                      // d'abord le repère, puis l'étiquette : ça marche aussi
        if (vise != null) dit.textContent = 'Repère ' + (r + 1) + ' : choisis son étiquette.';
        dessiner();
      }
      /* le repère sous le doigt : sa case, ou le numéro le plus proche à moins de 52 pixels */
      function sous(x, y) {
        var mieux = 52, v = null;
        racine.querySelectorAll('.lg-case').forEach(function (b) {
          var z = b.getBoundingClientRect(); if (z.width && x >= z.left && x <= z.right && y >= z.top && y <= z.bottom) { v = +b.dataset.r; mieux = -1; }
        });
        reperes.forEach(function (b, r) {
          var z = b.getBoundingClientRect(), e = Math.sqrt(Math.pow(x - z.left - z.width / 2, 2) + Math.pow(y - z.top - z.height / 2, 2));
          if (e < mieux) { mieux = e; v = r; }
        });
        return v;
      }
      racine.addEventListener('click', function (ev) {
        if (muet || racine.classList.contains('fige')) return;
        var p = ev.target.closest('.lg-puce'), r = ev.target.closest('[data-r]');
        if (p) return puce(+p.dataset.id);
        if (r) return repere(+r.dataset.r);
        if (ev.target.closest('.lg-image')) { r = sous(ev.clientX, ev.clientY); if (r != null) repere(r); }
      });
      racine.addEventListener('keydown', function (ev) {      // au clavier : le numéro du repère suffit
        var p = ev.target.closest('.lg-puce');
        if (p && /^[1-9]$/.test(ev.key) && +ev.key <= l.points.length && !racine.classList.contains('fige')) { ev.preventDefault(); poser(+p.dataset.id, +ev.key - 1); }
      });
      racine.addEventListener('pointerdown', function (ev) {
        if (racine.classList.contains('fige') || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
        var p = ev.target.closest('.lg-puce'), r = ev.target.closest('[data-r]'), id = p ? +p.dataset.id : r ? occupant(+r.dataset.r) : null;
        if (id != null) tire = { id: id, x: ev.clientX, y: ev.clientY, p: ev.pointerId, f: null };
      });
      racine.addEventListener('pointermove', function (ev) {
        if (!tire || ev.pointerId !== tire.p) return;
        if (!tire.f) {
          if (Math.abs(ev.clientX - tire.x) + Math.abs(ev.clientY - tire.y) < 9) return;
          prendre(tire.id);
          tire.f = document.createElement('div'); tire.f.className = 'lg-vole'; tire.f.innerHTML = Q.rendre(texte(tire.id));
          document.body.appendChild(tire.f);
          try { racine.setPointerCapture(ev.pointerId); } catch (x) { /* rien */ }
        }
        ev.preventDefault();
        tire.f.style.left = ev.clientX + 'px'; tire.f.style.top = ev.clientY + 'px';
        var v = sous(ev.clientX, ev.clientY);
        racine.querySelectorAll('[data-r]').forEach(function (b) { b.classList.toggle('vise', +b.dataset.r === v); });
      });
      function fin(ev) {
        if (!tire || ev.pointerId !== tire.p) return;
        var t = tire; tire = null; if (!t.f) return;
        t.f.remove(); muet = true; setTimeout(function () { muet = false; }, 80);
        var r = ev.type === 'pointerup' ? sous(ev.clientX, ev.clientY) : null;
        if (racine.classList.contains('fige')) return;
        if (r != null) poser(t.id, r); else { choisi = null; dessiner(); }    // lâchée à côté : elle revient dans la réserve
      }
      racine.addEventListener('pointerup', fin); racine.addEventListener('pointercancel', fin);
      dessiner(); lgPlacer(racine.querySelector('.lg-planche'));
      return function () { return { legende: Object.keys(ou).map(function (id) { return [+id, ou[id]]; }) }; };
    },
    corrige: function (q, c, ma) {
      var l = c.legende, m = lgLu(l, ma), t = lgTextes(l);
      return lgPlanche(l, { classes: l.points.map(function (p, i) { return m[i] === i ? 'ok' : 'rate'; }) }) +
        '<ul class="types-corr lg-corr">' + l.points.map(function (p, i) {
          var ok = m[i] === i;
          return '<li class="' + (ok ? 'ok' : 'rate') + '"><b>' + (ok ? '✓ ' : '✗ ') + (i + 1) + '</b><span>' + Q.rendre(p.t) +
            (ok ? '' : ' <span class="note">(' + (m[i] == null ? 'rien de posé' : 'ta réponse : ' + Q.rendre(t[m[i]])) + ')</span>') + '</span></li>';
        }).join('') + '</ul>';
    },
    total: function (q) { return q.legende.points.length; },
    compte: function (n, t) { return n + ' étiquette' + s(n) + ' bien posée' + s(n) + ' sur ' + t; },
    proj: function (q) {
      var t = lgTextes(q.legende);
      return '<div class="types-proj lg-proj">' + lgPlanche(q.legende, {}) +
        '<div class="axe-cartes">' + ordreNeutre(t).map(function (k) { return '<span>' + Q.rendre(t[k]) + '</span>'; }).join('') + '</div></div>';
    },
    projCorr: function (q, rep) {
      var l = q.legende, n = (rep || []).length, bons = l.points.map(function () { return 0; });
      (rep || []).forEach(function (r) { lgLu(l, r.reponse).forEach(function (x, i) { if (x === i) bons[i]++; }); });
      return '<div class="types-proj lg-proj corr">' + lgPlanche(l, { cases: l.points.map(function (p, i) {
        return Q.rendre(p.t) + (n ? ' <small>' + Math.round(bons[i] / n * 100) + ' %</small>' : '');
      }), classes: l.points.map(function () { return 'ok'; }) }) +
        ((l.leurres || []).length ? '<p class="lg-trop">En trop : ' + l.leurres.map(function (x) { return '<s>' + Q.rendre(x) + '</s>'; }).join(' · ') + '</p>' : '') +
        (n ? '<p class="note">Sous chaque mot, la part de la classe qui l’a bien posé.</p>' : '') + '</div>';
    },
    texte: function (q) {
      var l = q.legende, u = Q.urlImage(l.src);
      return (u ? '<div class="lg-apercu">' + lgPlanche(l, {}) + '</div>' : '') + '<ol style="margin:4px 0">' + l.points.map(function (p) { return '<li>' + Q.rendre(p.t) + '</li>'; }).join('') + '</ol>' +
        ((l.leurres || []).length ? '<p class="note">étiquettes en trop : ' + l.leurres.map(Q.rendre).join(' · ') + '</p>' : '');
    }
  };

  /* ---------------- 5 ter. « Monte le protocole » (074) ----------------
     Une pile de cartes, dont des intrus, et une liste à construire. */
  /* la plus longue suite croissante : les étapes qui sont dans le bon ordre entre elles */
  function suiteJuste(l) {
    var long = [], avant = [], fin = -1, r = [];
    l.forEach(function (v, k) {
      long[k] = 1; avant[k] = -1;
      for (var j = 0; j < k; j++) if (l[j] < v && long[j] + 1 > long[k]) { long[k] = long[j] + 1; avant[k] = j; }
      if (fin < 0 || long[k] > long[fin]) fin = k;
    });
    for (; fin >= 0; fin = avant[fin]) r.unshift(l[fin]);
    return r;
  }
  function prTextes(p) { return p.etapes.concat((p.intrus || []).map(function (x) { return x[0]; })); }
  /* la réponse d'un élève, jugée comme la base : étapes bien rangées, intrus posés */
  function prLu(p, rep) {
    var o = ordreNeutre(prTextes(p)), l = rep && Array.isArray(rep.protocole) ? rep.protocole : [], n = p.etapes.length, vus = {};
    var bon = l.every(function (id) { return typeof id === 'number' && o[id] != null && !vus[id] && (vus[id] = true); });
    l = bon ? l.map(function (id) { return o[id]; }) : [];
    return { l: l, bien: suiteJuste(l.filter(function (k) { return k < n; })), intrus: l.filter(function (k) { return k >= n; }) };
  }
  var protocole = {
    nom: 'Monte le protocole',
    note: '',
    saisie: function (q) {
      return '<div class="proto" id="protocole"><p class="sr" aria-live="assertive"></p>' +
        '<section class="pr-pile"><h4>Les cartes</h4><p class="note">Touche une carte pour l’ajouter à ton protocole. Attention : il peut y avoir des intrus.</p><div class="pr-cartes"></div></section>' +
        '<section class="pr-fait"><h4>Ton protocole</h4><p class="pr-vide">Touche la première étape.</p>' +
        '<ol class="ordre-glisser pr-suite" aria-label="Ton protocole. Flèches haut et bas pour déplacer une étape, Suppr pour la retirer."></ol></section></div>';
    },
    brancher: function (q, racine, pret) {
      var cartes = q.protocole.cartes, suite = [], dernier = -1e9;
      var pile = racine.querySelector('.pr-cartes'), liste = racine.querySelector('.pr-suite'), vide = racine.querySelector('.pr-vide'), dit = racine.querySelector('.sr');
      function texte(id) { return Q.rendre(cartes.filter(function (c) { return c.id === id; })[0].texte); }
      function li(id) { return liste.querySelector('li[data-id="' + id + '"]'); }
      function dessiner() {
        pile.innerHTML = cartes.filter(function (c) { return suite.indexOf(c.id) < 0; }).map(function (c) {
          return '<button type="button" class="pr-carte" data-id="' + c.id + '"><span class="pr-plus" aria-hidden="true">+</span><span>' + Q.rendre(c.texte) + '</span></button>';
        }).join('') || '<p class="note">Toutes les cartes sont dans ton protocole.</p>';
        liste.innerHTML = suite.map(function (id, k) {
          return '<li class="glisse" data-id="' + id + '" tabindex="0" aria-roledescription="étape à déplacer"><span class="poignee" aria-hidden="true"></span><span class="texte">' + texte(id) + '</span>' +
            '<span class="fleches"><button type="button" data-dir="-1" aria-label="Monter" tabindex="-1"' + (k ? '' : ' disabled') + '>▲</button><button type="button" data-dir="1" aria-label="Descendre" tabindex="-1"' + (k < suite.length - 1 ? '' : ' disabled') + '>▼</button></span>' +
            '<button type="button" class="pr-retirer" aria-label="Retirer cette étape">✕</button></li>';
        }).join('');
        vide.hidden = suite.length > 0;
        pret(suite.length > 0);
      }
      function annoncer(id, quoi) { dit.textContent = '« ' + (li(id) || pile).querySelector('.texte, [data-id="' + id + '"] span + span').textContent.trim() + ' » : ' + quoi; }
      function bouger(id, d) {
        var k = suite.indexOf(id), v = k + d; if (v < 0 || v >= suite.length) return;
        suite.splice(k, 1); suite.splice(v, 0, id); dessiner(); annoncer(id, 'étape ' + (v + 1) + ' sur ' + suite.length + '.');
        li(id).classList.add('deplace'); setTimeout(function () { var x = li(id); if (x) x.classList.remove('deplace'); }, 350);
      }
      function retirer(id) { suite.splice(suite.indexOf(id), 1); dessiner(); annoncer(id, 'remise avec les cartes.'); }
      function fige() { return racine.classList.contains('fige'); }
      pile.addEventListener('click', function (ev) {
        var b = ev.target.closest('.pr-carte'); if (!b || fige()) return;
        // les cartes se décalent : un second appui dans la foulée en prendrait une autre
        if (ev.timeStamp - dernier < 250 && ev.detail > 0) return;
        dernier = ev.timeStamp;
        var id = +b.dataset.id, k = Array.prototype.indexOf.call(pile.children, b);
        suite.push(id); dessiner(); annoncer(id, 'étape ' + suite.length + '.');
        li(id).classList.add('deplace'); setTimeout(function () { var x = li(id); if (x) x.classList.remove('deplace'); }, 350);
        if (ev.detail === 0) { var s0 = pile.querySelectorAll('.pr-carte'); (s0[Math.min(k, s0.length - 1)] || li(id)).focus(); }   // au clavier, on reste dans la pile
      });
      liste.addEventListener('click', function (ev) {
        var l = ev.target.closest('li'); if (!l || fige()) return;
        var id = +l.dataset.id, f = ev.target.closest('[data-dir]');
        if (f) bouger(id, +f.dataset.dir);
        else if (ev.target.closest('.pr-retirer')) { retirer(id); if (ev.detail === 0) (liste.querySelector('li') || pile.querySelector('.pr-carte')).focus(); }
      });
      liste.addEventListener('keydown', function (ev) {
        var l = ev.target; if (!l.matches('li.glisse') || fige()) return;
        var id = +l.dataset.id;
        if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') { ev.preventDefault(); bouger(id, ev.key === 'ArrowUp' ? -1 : 1); li(id).focus(); }
        else if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); retirer(id); (liste.querySelector('li') || pile.querySelector('.pr-carte')).focus(); }
      });
      // au doigt, on déplace par la poignée : ailleurs, le geste fait défiler la page
      liste.addEventListener('pointerdown', function (ev) { if (ev.pointerType !== 'mouse' && !ev.target.closest('.poignee')) ev.stopImmediatePropagation(); });
      if (Q.glisser) Q.glisser(liste, function (l) {
        suite = Array.prototype.map.call(liste.children, function (x) { return +x.dataset.id; });
        var id = +l.dataset.id; dessiner(); annoncer(id, 'étape ' + (suite.indexOf(id) + 1) + ' sur ' + suite.length + '.');
      });
      dessiner();
      return function () { return { protocole: suite.slice() }; };
    },
    corrige: function (q, c, ma) {
      var p = c.protocole, m = prLu(p, ma), n = p.etapes.length;
      return '<ol class="pr-corr">' + p.etapes.map(function (t, i) {
        var ok = m.bien.indexOf(i) >= 0;
        return '<li class="' + (ok ? 'ok' : 'rate') + '"><b>' + (ok ? '✓ ' : '✗ ') + (i + 1) + '</b><span>' + Q.rendre(t) + (ok || !ma ? '' : ' <span class="note">(' + (m.l.indexOf(i) < 0 ? 'oubliée' : 'mal placée') + ')</span>') + '</span></li>';
      }).join('') + '</ol>' + prIntrus(p, function (k) { return m.intrus.indexOf(n + k) >= 0 ? '<b class="pr-pose">tu l’avais posé</b>' : ''; });
    },
    total: function (q, e) { return ((e && e.correction && e.correction.protocole) || q.protocole).etapes.length; },
    /* e : l'état de l'élève ; l'écran projeté, lui, ne connaît que les points */
    compte: function (n, t, e) {
      var k = e ? prLu(e.correction.protocole, e.ma_reponse).intrus.length : 0;
      if (!e) return n + ' étape' + s(n) + ' comptée' + s(n) + ' sur ' + t;
      return (n + k) + ' étape' + s(n + k) + ' bien rangée' + s(n + k) + ' sur ' + t + (k ? ', moins ' + k + ' intrus' : '');
    },
    proj: function (q) {
      var t = prTextes(q.protocole);
      return '<div class="types-proj pr-proj"><div class="pr-etale">' + ordreNeutre(t).map(function (k) { return '<span>' + Q.rendre(t[k]) + '</span>'; }).join('') + '</div>' +
        '<p class="note">À choisir et à ranger sur la tablette. Il peut y avoir des intrus.</p></div>';
    },
    projCorr: function (q, rep) {
      var p = q.protocole, n = (rep || []).length, bons = p.etapes.map(function () { return 0; }), poses = (p.intrus || []).map(function () { return 0; });
      (rep || []).forEach(function (r) { var m = prLu(p, r.reponse); m.bien.forEach(function (k) { bons[k]++; }); m.intrus.forEach(function (k) { poses[k - p.etapes.length]++; }); });
      return '<div class="types-proj pr-proj corr' + (poses.length ? ' deux' : '') + '"><ol class="pr-corr">' + p.etapes.map(function (t, i) {
        return '<li class="ok"><b>' + (i + 1) + '</b><span>' + Q.rendre(t) + '</span>' + (n ? '<small>' + Math.round(bons[i] / n * 100) + ' %</small>' : '') + '</li>';
      }).join('') + '</ol>' + prIntrus(p, function (k) { return n ? '<b class="pr-pose">posé par ' + poses[k] + ' élève' + s(poses[k]) + '</b>' : ''; }) + '</div>';
    },
    texte: function (q) {
      return '<ol style="margin:4px 0">' + q.protocole.etapes.map(function (t) { return '<li>' + Q.rendre(t) + '</li>'; }).join('') + '</ol>' + prIntrus(q.protocole, function () { return ''; });
    }
  };
  function prIntrus(p, mot) {
    return (p.intrus || []).length ? '<div class="pr-intrus"><h4>' + (p.intrus.length > 1 ? 'Les intrus' : 'L’intrus') + '</h4><ul>' + p.intrus.map(function (x, k) {
      return '<li><s>' + Q.rendre(x[0]) + '</s> ' + mot(k) + '<span>' + Q.rendre(x[1]) + '</span></li>';
    }).join('') + '</ul></div>' : '';
  }

  /* ---------------- 5 quater. « Trace la flèche » (074) ----------------
     Un quadrillage, des flèches déjà tracées, une flèche à tirer. L'unité est le
     carreau ; y descend, comme à l'écran. U : le côté d'un carreau dans le dessin. */
  var U = 40, CORPS = 29;
  function taille(v) { return Math.sqrt(v[0] * v[0] + v[1] * v[1]); }
  function carreaux(n) { return Q.ecrireNombre(+n.toFixed(1)) + ' carreau' + (n >= 2 ? 'x' : ''); }
  function direVec(v) {
    var h = v[0] ? carreaux(Math.abs(v[0])) + ' vers la ' + (v[0] > 0 ? 'droite' : 'gauche') : '', k = v[1] ? carreaux(Math.abs(v[1])) + ' vers le ' + (v[1] > 0 ? 'bas' : 'haut') : '';
    return h && k ? h + ', ' + k : h || k || 'aucune flèche';
  }
  /* Le nom, sa flèche au-dessus de la lettre. « ∑F » : elle n'est que sur le F. */
  function nomLu(nom, indice) { var m = /^([∑ΣΔ]?)\s*(.+)$/.exec(String(nom).trim()) || ['', '', '']; return { devant: m[1].replace('Σ', '∑'), lettre: m[2], indice: indice == null ? '' : String(indice) }; }
  function nomHtml(nom, indice) {
    var n = nomLu(nom, indice), nu = function (t) { return t.replace(/[\\{}$_^%#&~]/g, ''); };
    return Q.rendre('$' + (n.devant === '∑' ? '\\sum ' : n.devant ? '\\Delta ' : '') + (n.lettre.length > 1 ? '\\overrightarrow{' : '\\vec{') + nu(n.lettre) + '}' + (n.indice ? '_{\\text{' + nu(n.indice) + '}}' : '') + '$');
  }
  function nomLarge(n) {
    var p = n.devant ? CORPS * (n.devant === '∑' ? 1.02 : 0.86) : 0, l = CORPS * (/^[a-z]/.test(n.lettre) ? 0.52 : 0.68) * n.lettre.length, i = n.indice ? CORPS * 0.34 * n.indice.length + 3 : 0;
    return { p: p, l: l, i: i, t: p + l + i };
  }
  function nomSvg(n, x, y, classe) {
    var w = nomLarge(n), x0 = x - w.t / 2, c = x0 + w.p + w.l / 2, bas = y + CORPS * 0.43, a = Math.max(w.l / 2, CORPS * 0.36), g = c - a + 3, d = c + a + 4, h = y - CORPS * 0.5;
    var trait = 'M' + g.toFixed(1) + ' ' + h.toFixed(1) + 'H' + d.toFixed(1) + 'm-6 -4.4l6 4.4l-6 4.4';
    return '<g class="vn ' + classe + '"><path class="h" d="' + trait + '"/>' + (n.devant ? '<text class="d" x="' + x0.toFixed(1) + '" y="' + bas.toFixed(1) + '">' + n.devant + '</text>' : '') +
      '<text class="l" text-anchor="middle" x="' + c.toFixed(1) + '" y="' + bas.toFixed(1) + '">' + esc(n.lettre) + '</text>' +
      (n.indice ? '<text class="i" x="' + (x0 + w.p + w.l + 1).toFixed(1) + '" y="' + (bas + CORPS * 0.2).toFixed(1) + '">' + esc(n.indice) + '</text>' : '') +
      '<path d="' + trait + '"/></g>';
  }
  function flecheSvg(f, classe) {
    var dx = f[2] - f[0], dy = f[3] - f[1], L = Math.sqrt(dx * dx + dy * dy); if (!L) return '';
    var ux = dx / L, uy = dy / L, p = Math.min(17, L * 0.6), b = p * 0.46, cx = f[2] - ux * p, cy = f[3] - uy * p;
    return '<g class="vf ' + classe + '"><path class="t" d="M' + f[0] + ' ' + f[1] + 'L' + (f[2] - ux * p * 0.8).toFixed(1) + ' ' + (f[3] - uy * p * 0.8).toFixed(1) + '"/>' +
      '<path class="p" d="M' + f[2] + ' ' + f[3] + 'L' + (cx - uy * b).toFixed(1) + ' ' + (cy + ux * b).toFixed(1) + 'L' + (cx + uy * b).toFixed(1) + ' ' + (cy - ux * b).toFixed(1) + 'Z"/></g>';
  }
  function seg(de, v) { return [de[0] * U, de[1] * U, (de[0] + v[0]) * U, (de[1] + v[1]) * U]; }
  /* Où écrire un nom : au flanc de sa flèche ou devant sa pointe, là où il ne
     couvre ni une autre flèche ni un autre nom. */
  function placerNom(n, f, segs, noms, v) {
    var L = Math.sqrt(Math.pow(f[2] - f[0], 2) + Math.pow(f[3] - f[1], 2)) || 1, ux = (f[2] - f[0]) / L, uy = (f[3] - f[1]) / L, w = nomLarge(n).t / 2 + 2, h = CORPS * 0.66, mieux = null;
    var essais = [];
    [0.5, 0.68, 0.34, 0.85].forEach(function (t) { [1, -1].forEach(function (c) {
      var e = Math.abs(uy) * w + Math.abs(ux) * h + 11; essais.push([f[0] + ux * L * t + uy * e * c, f[1] + uy * L * t - ux * e * c]);
    }); });
    var b = Math.abs(ux) * w + Math.abs(uy) * h + 8; essais.push([f[2] + ux * b, f[3] + uy * b]);
    essais.forEach(function (p, rang) {
      var libre = 30;
      segs.forEach(function (z) { for (var k = 0; k <= 16; k++) {
        var x = z[0] + (z[2] - z[0]) * k / 16, y = z[1] + (z[3] - z[1]) * k / 16;
        libre = Math.min(libre, Math.max(Math.abs(x - p[0]) - w, Math.abs(y - p[1]) - h));
      } });
      noms.forEach(function (z) { libre = Math.min(libre, Math.max(Math.abs(z.x - p[0]) - w - z.w, Math.abs(z.y - p[1]) - h - z.h)); });
      if (p[0] - w < -10 || p[1] - h < -12 || p[0] + w > v.l * U + 10 || p[1] + h > v.h * U + 10) libre -= 40;
      libre = Math.min(libre, 5) - rang * 0.01;
      if (!mieux || libre > mieux.s) mieux = { s: libre, x: p[0], y: p[1], w: w, h: h };
    });
    noms.push(mieux); return mieux;
  }
  /* fleches : [{ de, v, nom, indice, classe }], tracées dans cet ordre, leurs noms par-dessus */
  function quadrillage(v, fleches, plus) {
    var W = v.l * U, H = v.h * U, d = '', k, segs, noms = [], h = '';
    for (k = 0; k <= v.l; k++) d += 'M' + k * U + ' 0V' + H;
    for (k = 0; k <= v.h; k++) d += 'M0 ' + k * U + 'H' + W;
    segs = fleches.map(function (f) { return seg(f.de, f.v); });
    fleches.forEach(function (f, i) { h += flecheSvg(segs[i], f.classe); });
    fleches.forEach(function (f, i) { if (!f.nom) return; var n = nomLu(f.nom, f.indice), p = placerNom(n, segs[i], segs, noms, v); h += nomSvg(n, p.x, p.y, f.classe); });
    return '<svg class="vec-svg" style="--r:' + ((W + 28) / (H + 28)).toFixed(3) + '" viewBox="-14 -14 ' + (W + 28) + ' ' + (H + 28) + '" role="img" aria-label="' + esc('Quadrillage de ' + v.l + ' carreaux sur ' + v.h + '. ' +
      fleches.filter(function (f) { return f.nom; }).map(function (f) { var n = nomLu(f.nom, f.indice); return 'Flèche ' + n.devant + n.lettre + (n.indice ? ' ' + n.indice : '') + ' : ' + direVec(f.v) + '.'; }).join(' ')) + '">' +
      '<path class="q" d="' + d + '"/>' + h + '<circle class="dep" cx="' + v.origine[0] * U + '" cy="' + v.origine[1] * U + '" r="7"/>' + (plus || '') + '</svg>';
  }
  function donnees(v) { return (v.donnes || []).map(function (d, i) { return { de: d.de, v: d.v, nom: d.nom, indice: d.indice, classe: 'c-' + (d.couleur || ['violet', 'bleu', 'or', 'vert'][i]) }; }); }
  /* Une somme de forces se construit bout à bout : si les flèches données
     s'ajoutent jusqu'à la réponse, chacune se reporte à la pointe de la précédente. */
  function construction(v) {
    var d = donnees(v), x = 0, y = 0, tol = (v.tolerance == null ? 0.5 : v.tolerance) + 1e-6, r = [];
    d.forEach(function (f) { x += f.v[0]; y += f.v[1]; });
    if (d.length < 2 || nomLu(v.nom).devant !== '∑' || taille([x - v.valeur[0], y - v.valeur[1]]) > tol) return r;
    function suite(l) {
      var p = v.origine, t = l.map(function (f) { var a = { de: p, v: f.v, classe: f.classe + ' report', neuf: p[0] !== f.de[0] || p[1] !== f.de[1] }; p = [p[0] + f.v[0], p[1] + f.v[1]]; return a; });
      return t.every(function (a) { var z = [a.de[0] + a.v[0], a.de[1] + a.v[1]]; return z[0] >= 0 && z[1] >= 0 && z[0] <= v.l && z[1] <= v.h; }) ? t : null;
    }
    r = suite(d) || suite(d.slice().reverse()) || [];
    return r.filter(function (a) { return a.neuf; });
  }
  function vecLu(rep) {
    var v = rep && rep.v;
    return Array.isArray(v) && v.length === 2 && v.every(function (x) { return typeof x === 'number' && Math.abs(x) <= 100; }) && (v[0] || v[1]) ? v : null;
  }
  /* les deux moitiés des points, jugées comme la base */
  function vecMoities(v, m) {
    var a = v.valeur, tol = (v.tolerance == null ? 0.5 : v.tolerance) + 1e-9;
    return { sens: Math.abs(Math.atan2(a[0] * m[1] - a[1] * m[0], a[0] * m[0] + a[1] * m[1])) * 180 / Math.PI <= 8 + 1e-9, norme: Math.abs(taille(m) - taille(a)) <= tol };
  }
  var PAS = [['0,-1', '↑', 'plus haut'], ['-1,0', '←', 'plus à gauche'], ['0,1', '↓', 'plus bas'], ['1,0', '→', 'plus à droite']];
  var vecteur = {
    nom: 'Trace la flèche',
    note: 'Pars du rond et tire jusqu’à l’arrivée, ou touche directement l’arrivée.',
    cote: true,
    saisie: function (q) {
      var v = q.vecteur, demi = v.pas === 0.5;
      return '<div class="vecteur" id="vecteur"><div class="vec-dessin" tabindex="0" role="application" aria-label="Quadrillage : les quatre flèches du clavier déplacent l’arrivée."></div>' +
        '<div class="vec-cote"><div class="vec-nom">À tracer : ' + nomHtml(v.nom, v.indice) + '</div>' + (v.echelle ? '<p class="vec-ech">Échelle : ' + Q.rendre(v.echelle) + '</p>' : '') +
        '<p class="vec-dit" aria-live="polite"></p><div class="vec-pas" role="group" aria-label="Déplacer l’arrivée">' + PAS.map(function (p, i) {
          return '<button type="button" class="vp' + i + '" data-d="' + p[0] + '" aria-label="Arrivée ' + (demi ? 'd’un demi-carreau' : 'd’un carreau') + ' ' + p[2] + '">' + p[1] + '</button>';
        }).join('') + '</div></div></div>';
    },
    brancher: function (q, racine, pret) {
      var v = q.vecteur, pas = v.pas || 1, o = v.origine, bout = null, tient = false, seuil = false;
      var zone = racine.querySelector('.vec-dessin'), dit = racine.querySelector('.vec-dit');
      function fl() { return bout ? [+(bout[0] - o[0]).toFixed(3), +(bout[1] - o[1]).toFixed(3)] : null; }
      function dessiner() {
        var f = fl(), l = donnees(v);
        if (f) l.push({ de: o, v: f, nom: v.nom, indice: v.indice, classe: 'mienne' });
        zone.innerHTML = quadrillage(v, l, f ? '<circle class="prise" cx="' + bout[0] * U + '" cy="' + bout[1] * U + '" r="19"/>' : '<circle class="appel" cx="' + o[0] * U + '" cy="' + o[1] * U + '" r="15"/>');
        dit.textContent = f ? 'Ta flèche : ' + direVec(f) + '.' : 'Pas encore de flèche.';
        if (!racine.classList.contains('fige')) racine.querySelectorAll('[data-d]').forEach(function (b) {
          var d = b.dataset.d.split(','), p = bout || o, x = p[0] + d[0] * pas, y = p[1] + d[1] * pas;
          b.disabled = x < 0 || y < 0 || x > v.l || y > v.h;
        });
        pret(!!f);
      }
      function aller(x, y) {
        x = borne(rond(x, pas), 0, v.l); y = borne(rond(y, pas), 0, v.h);
        var n = x === o[0] && y === o[1] ? null : [x, y];
        if (String(n) === String(bout)) return;
        bout = n; dessiner();
      }
      function pousser(d) { var p = bout || o; if (!racine.classList.contains('fige')) aller(p[0] + d[0] * pas, p[1] + d[1] * pas); }
      function lire(ev) {                     // du doigt au carreau, même si le dessin est centré dans sa place
        var m = zone.querySelector('svg').getScreenCTM().inverse();
        return [(m.a * ev.clientX + m.c * ev.clientY + m.e) / U, (m.b * ev.clientX + m.d * ev.clientY + m.f) / U];
      }
      zone.addEventListener('pointerdown', function (ev) {
        if (racine.classList.contains('fige') || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
        var p = lire(ev); if (p[0] < -0.6 || p[1] < -0.6 || p[0] > v.l + 0.6 || p[1] > v.h + 0.6) return;
        ev.preventDefault(); tient = true;
        try { zone.focus({ preventScroll: true }); zone.setPointerCapture(ev.pointerId); } catch (x) { /* rien */ }
        // parti du rond, ou de la pointe : rien ne bouge avant que le doigt ait vraiment tiré
        var pres = function (z) { return z && taille([p[0] - z[0], p[1] - z[1]]) < 0.75; };
        seuil = pres(o) || pres(bout) ? p : null;
        if (!seuil) aller(p[0], p[1]);
      });
      zone.addEventListener('pointermove', function (ev) {
        if (!tient) return;
        ev.preventDefault(); var p = lire(ev);
        if (seuil && taille([p[0] - seuil[0], p[1] - seuil[1]]) < 0.4) return;
        seuil = null; aller(p[0], p[1]);
      });
      function lacher() { tient = false; seuil = null; }
      zone.addEventListener('pointerup', lacher); zone.addEventListener('pointercancel', lacher);
      zone.addEventListener('keydown', function (ev) {
        var d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[ev.key];
        if (d) { ev.preventDefault(); pousser(d); }
      });
      racine.querySelector('.vec-pas').addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) pousser(b.dataset.d.split(',').map(Number)); });
      dessiner();
      return function () { return { v: fl() || [] }; };
    },
    corrige: function (q, c, ma) {
      var v = c.vecteur, m = vecLu(ma), a = v.valeur, h = '';
      if (m) {
        var na = taille(a), nm = taille(m), j = vecMoities(v, m), sens = j.sens, norme = j.norme;
        h = '<ul class="types-corr vec-corr"><li class="' + (sens ? 'ok' : 'rate') + '"><b>' + (sens ? '✓' : '✗') + '</b><span>Direction et sens' + (sens ? '' : ' <span class="note">(ta flèche : ' + direVec(m) + ')</span>') + '</span></li>' +
          '<li class="' + (norme ? 'ok' : 'rate') + '"><b>' + (norme ? '✓' : '✗') + '</b><span>Norme : ' + carreaux(na) + (norme ? '' : ' <span class="note">(la tienne : ' + carreaux(nm) + ')</span>') + '</span></li>' +
          (sens && norme ? '<li class="rate"><b>✗</b><span>La pointe <span class="note">(à ' + carreaux(taille([m[0] - a[0], m[1] - a[1]])) + ' de la bonne arrivée)</span></span></li>' : '') + '</ul>';
      }
      return quadrillage(v, donnees(v).concat(construction(v), m ? [{ de: v.origine, v: m, classe: 'ratee' }] : [], [{ de: v.origine, v: a, nom: v.nom, indice: v.indice, classe: 'juste' }])) +
        '<p class="note">En vert, la bonne flèche : ' + direVec(a) + '.' + (m ? ' En rouge, la tienne.' : '') + '</p>' + h;
    },
    total: function () { return 2; },
    compte: function () { return 'Direction et norme justes, mais la pointe est à côté'; },
    /* une moitié des points : laquelle ? */
    dire: function (cat, e) {
      var m = /^piege/.test(cat) && e && vecLu(e.ma_reponse), j = m && e.correction && e.correction.vecteur && vecMoities(e.correction.vecteur, m);
      if (j) cat = j.sens && !j.norme ? 'direction' : j.norme && !j.sens ? 'norme' : '';
      return { direction: 'Direction et sens justes, pas la norme', norme: 'Norme juste, pas la direction ou le sens' }[cat] || '';
    },
    libelle: function (q, cat) {
      var m = /^piege:(\d+)$/.exec(cat), p = m && q.vecteur.pieges[+m[1]];
      return p ? 'Flèche tracée : ' + direVec(p.v) : vecteur.dire(cat);
    },
    proj: function (q) {
      var v = q.vecteur;
      return '<div class="types-proj vec-proj">' + quadrillage(v, donnees(v), '<circle class="appel" cx="' + v.origine[0] * U + '" cy="' + v.origine[1] * U + '" r="15"/>') +
        '<p class="vec-ech">À tracer depuis le rond : ' + nomHtml(v.nom, v.indice) + (v.echelle ? '<br>Échelle : ' + Q.rendre(v.echelle) : '') + '</p></div>';
    },
    projCorr: function (q, rep) {
      var v = q.vecteur, l = (rep || []).map(function (r) { return r.juste ? null : vecLu(r.reponse); }).filter(Boolean), r = construction(v);
      return '<div class="types-proj vec-proj corr">' + quadrillage(v, l.map(function (x) { return { de: v.origine, v: x, classe: 'classe' }; })
        .concat(donnees(v), r, [{ de: v.origine, v: v.valeur, nom: v.nom, indice: v.indice, classe: 'juste' }])) +
        '<p class="note">En vert, la flèche juste.' + (r.length ? ' En pointillé, les flèches mises bout à bout.' : '') + (l.length ? ' En rouge, celles de la classe.' : '') + '</p></div>';
    },
    texte: function (q) {
      var v = q.vecteur;
      return '<div class="vec-apercu">' + quadrillage(v, donnees(v).concat(construction(v), [{ de: v.origine, v: v.valeur, nom: v.nom, indice: v.indice, classe: 'juste' }])) + '</div>' +
        '<p>✓ <b>' + direVec(v.valeur) + '</b> (norme : ' + carreaux(taille(v.valeur)) + ', ± ' + Q.ecrireNombre(v.tolerance == null ? 0.5 : v.tolerance) + ')' + (v.echelle ? ' · échelle : ' + Q.rendre(v.echelle) : '') + '</p>' +
        (v.pieges || []).map(function (p) { return '<p class="note">piège ' + direVec(p.v) + ' → ' + Q.rendre(p.message) + '</p>'; }).join('');
    }
  };

  /* ---------------- 6 bis. « À relier » ----------------
     L'association (type assoc, ancien) se fait de deux façons : toucher une
     case puis l'autre, ou tirer un trait de l'une à l'autre. Le rond, au bord
     de chaque case, montre où poser le doigt. */
  var relier = {
    saisie: function (q) {
      function colonne(titre, l, cle) {
        return '<div class="col ' + cle + '"><h4>' + titre + '</h4>' + l.map(function (t, i) {
          return '<button type="button" data-' + cle + '="' + i + '"><span class="pastille"></span><span>' + Q.rendre(t) + '</span></button>';
        }).join('') + '</div>';
      }
      return '<p class="note">Tire un trait d’un rond à l’autre, ou touche une case puis sa partenaire. Touche une paire pour la défaire.</p>' +
        '<div class="assoc" id="assoc">' + colonne('À relier', q.gauche, 'g') + colonne('Avec', q.droite, 'd') + '<svg class="assoc-fils" aria-hidden="true"></svg></div>';
    },
    brancher: function (q, racine, pret) {
      var paires = {}, choix = null, tire = null, muet = false;
      var cases = Array.prototype.slice.call(racine.querySelectorAll('button')), fils = racine.querySelector('.assoc-fils');
      function lire(b) { return b.dataset.g != null ? { c: 'g', n: +b.dataset.g } : { c: 'd', n: +b.dataset.d }; }
      function laCase(c, n) { return racine.querySelector('[data-' + c + '="' + n + '"]'); }
      function ancre(b) {
        var z = racine.getBoundingClientRect(), p = b.querySelector('.pastille').getBoundingClientRect();
        return { x: p.left + p.width / 2 - z.left, y: p.top + p.height / 2 - z.top };
      }
      function trait(a, b, classe) { return '<path class="' + classe + '" d="M' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + 'L' + b.x.toFixed(1) + ' ' + b.y.toFixed(1) + '"/>'; }
      function avec(d) { return Object.keys(paires).filter(function (g) { return paires[g] === d; })[0]; }
      function peindre(bout) {
        var rangs = Object.keys(paires).map(Number).sort(function (a, b) { return a - b; }), h = '';
        cases.forEach(function (b) {
          var x = lire(b), g = x.c === 'g' ? x.n : avec(x.n), k = g != null && paires[g] != null ? rangs.indexOf(+g) : -1;
          b.className = k >= 0 ? 'lie p' + (k % 6) : '';
          b.querySelector('.pastille').textContent = k >= 0 ? k + 1 : '';
          if (choix && choix.c === x.c && choix.n === x.n) b.classList.add('choisi');
        });
        fils.setAttribute('viewBox', '0 0 ' + racine.clientWidth + ' ' + racine.clientHeight);
        rangs.forEach(function (g) { h += trait(ancre(laCase('g', g)), ancre(laCase('d', paires[g])), 'fil'); });
        if (bout) h += trait(ancre(tire.b), bout, 'fil tire');
        fils.innerHTML = h;
        pret(rangs.length === q.gauche.length);
      }
      function lier(a, b) {
        var g = a.c === 'g' ? a.n : b.n, d = a.c === 'g' ? b.n : a.n, deja = avec(d);
        if (deja != null) delete paires[deja];
        paires[g] = d; choix = null;
      }
      cases.forEach(function (b) {
        b.addEventListener('click', function () {
          if (muet) return;                        // la fin d'un trait n'est pas un appui
          var x = lire(b), g = x.c === 'g' ? x.n : avec(x.n);
          if (choix && choix.c !== x.c) lier(choix, x);
          else if (g != null && paires[g] != null) { delete paires[g]; choix = null; }
          else choix = choix && choix.n === x.n ? null : x;
          peindre();
        });
      });
      /* la case d'en face, sous le doigt ou tout près de son rond */
      function arrivee(ev) {
        var c = lire(tire.b).c === 'g' ? 'd' : 'g';
        return cases.filter(function (b) {
          var r = b.getBoundingClientRect();
          return lire(b).c === c && ev.clientY >= r.top - 4 && ev.clientY <= r.bottom + 4 && ev.clientX >= r.left - 24 && ev.clientX <= r.right + 24;
        })[0];
      }
      racine.addEventListener('pointerdown', function (ev) {
        var b = ev.target.closest('button'); if (!b || b.disabled) return;
        tire = { b: b, x: ev.clientX, y: ev.clientY, id: ev.pointerId, bouge: false };
      });
      racine.addEventListener('pointermove', function (ev) {
        if (!tire || ev.pointerId !== tire.id) return;
        if (!tire.bouge) {
          if (Math.abs(ev.clientX - tire.x) + Math.abs(ev.clientY - tire.y) < 10) return;
          tire.bouge = true; choix = null;
          try { racine.setPointerCapture(ev.pointerId); } catch (x) { /* rien */ }
        }
        ev.preventDefault();
        var z = racine.getBoundingClientRect(), v = arrivee(ev);
        peindre({ x: ev.clientX - z.left, y: ev.clientY - z.top });
        tire.b.classList.add('choisi'); if (v) v.classList.add('choisi');
      });
      function fin(ev) {
        if (!tire || ev.pointerId !== tire.id) return;
        var t = tire, v = t.bouge && ev.type === 'pointerup' ? arrivee(ev) : null;
        tire = null; if (!t.bouge) return;
        muet = true; setTimeout(function () { muet = false; }, 80);
        if (v) lier(lire(t.b), lire(v));
        peindre();
      }
      racine.addEventListener('pointerup', fin); racine.addEventListener('pointercancel', fin);
      window.addEventListener('resize', function suivre() { if (racine.isConnected) peindre(); else window.removeEventListener('resize', suivre); });
      peindre();
      return function () { return { paires: Object.keys(paires).map(function (g) { return [+g, paires[g]]; }) }; };
    }
  };

  /* ---------------- 6. « Qui suis-je ? » ---------------- */
  function devoileHtml(liste, total) {
    if (!liste || !total) return '';
    var h = '';
    for (var k = 0; k < total; k++) {
      h += k < liste.length ? '<li class="su">' + Q.rendre(liste[k]) + '</li>' : '<li class="cache"><span>indice ' + (k + 1) + '</span></li>';
    }
    return '<ol class="devoile">' + h + '</ol>';
  }
  /* L'écran projeté connaît tous les indices : il suit la même horloge que la
     base (le premier tout de suite, le dernier à 60 % du temps). */
  function devoiles(q, ecoule) {
    var n = q.devoile.length, pas = Math.max(1, Math.floor((q.temps || 20) * 600 / Math.max(n - 1, 1)));
    return Math.min(n, 1 + Math.floor(Math.max(0, ecoule) / pas));
  }

  /* Les polices des formules, demandées dès l'ouverture : à la première
     question qui en contient une, sa place restait blanche une à deux secondes. */
  if (document.fonts && document.fonts.load) {
    ['16px KaTeX_Main', 'italic 16px KaTeX_Math', '16px KaTeX_Size1', '16px KaTeX_Size2'].forEach(function (p) {
      document.fonts.load(p).catch(function () { /* elle viendra avec la formule */ });
    });
  }

  /* ---------------- « Trouve l'erreur » : une copie d'élève ----------------
     Les options d'un QCM, écrites à la main sur une feuille réglée : on voit
     d'un coup d'œil que ce sont les lignes d'une copie, et non des réponses. */
  var COPIE = '<div class="copie-tete" aria-hidden="true"><span>Copie d’élève</span></div>';

  /* ---------------- un énoncé qui s'appuie sur une formule ----------------
     Une ligne qui n'est qu'une formule passe seule, encadrée ; après « | »,
     ce que veut dire chaque lettre, en petit. La question reste au-dessous. */
  var FORMULE = /^\s*(\$[^$]+\$)\s*(?:\|\s*(.+))?$/;
  function enonce(t) {
    var h = '', texte = [], lignes = String(t == null ? '' : t).split('\n');
    if (!lignes.some(function (l) { return FORMULE.test(l); })) return Q.rendre(t);
    function vider() { if (texte.length) h += '<span class="en-ligne">' + Q.rendre(texte.join('\n')) + '</span>'; texte = []; }
    lignes.forEach(function (l) {
      var m = FORMULE.exec(l);
      if (!m) return texte.push(l);
      vider();
      h += '<span class="formule-seule">' + Q.rendre(m[1]) + (m[2] ? '<small>' + Q.rendre(m[2]) + '</small>' : '') + '</span>';
    });
    vider();
    return h;
  }

  /* ---------------- 7. ce que les deux pages appellent ---------------- */
  var TYPES = { reglage: reglage, axe: axe, tri: tri, legende: legende, protocole: protocole, vecteur: vecteur };
  Q.types = {
    de: function (type) { return TYPES[type] || null; },
    ordreNeutre: ordreNeutre,
    devoileHtml: devoileHtml, devoiles: devoiles,
    /* « 3 paires justes sur 4 » : les points partiels, dits avec les mots du type.
       e : l'état de l'élève à la correction, quand on l'a (074) */
    total: function (q, e) {
      var T = TYPES[q.type];
      return T ? T.total(q, e) : (q.gauche || q.paires || []).length;
    },
    partiel: function (q, n, e) {
      var T = TYPES[q.type], t = Q.types.total(q, e);
      if (T) return T.compte(n, t, e);
      return n + ' paire' + s(n) + ' juste' + s(n) + ' sur ' + t;
    }
  };
  Q.relier = relier;
  Q.enonce = enonce; Q.copie = COPIE;
  Q.son = { html: sonHtml, vue: sonVue, brancher: sonBrancher, tout: sonTout, jouer: jouer, taire: taire, duree: dureePiste, graphes: graphes, hp: HP };
})();
