/* ============================================================
 *  quiz-types.js — les façons de questionner du 073 (31/12/2026)
 *  ------------------------------------------------------------
 *  Partagé par la page élève et l'écran projeté :
 *    1. l'ordre neutre des étiquettes (le même que quiz_ordre_neutre)
 *    2. le son : synthèse, boutons d'écoute
 *    3. « Règle la courbe »      type reglage
 *    4. « Place sur l'axe »      type axe
 *    5. « Trie vite »            type tri
 *    6. « Qui suis-je ? »        champ devoile
 *       et « À relier » (type assoc) : deux appuis, ou un trait
 *    7. ce que quiz-eleve.js et quiz-animer.js appellent : Quiz.types
 *
 *  La base juge, comme pour tout le reste : ici, on dessine et on lit
 *  la réponse. Pendant la question, ce fichier ne reçoit ni la valeur
 *  attendue, ni la place d'une étiquette, ni la boîte d'une carte.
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
  var TYPES = { reglage: reglage, axe: axe, tri: tri };
  Q.types = {
    de: function (type) { return TYPES[type] || null; },
    ordreNeutre: ordreNeutre,
    devoileHtml: devoileHtml, devoiles: devoiles,
    /* « 3 paires justes sur 4 » : les points partiels, dits avec les mots du type */
    total: function (q) {
      var T = TYPES[q.type];
      return T ? T.total(q) : (q.gauche || q.paires || []).length;
    },
    partiel: function (q, n) {
      var T = TYPES[q.type], t = Q.types.total(q);
      if (T) return T.compte(n, t);
      return n + ' paire' + s(n) + ' juste' + s(n) + ' sur ' + t;
    }
  };
  Q.relier = relier;
  Q.enonce = enonce; Q.copie = COPIE;
  Q.son = { html: sonHtml, vue: sonVue, brancher: sonBrancher, tout: sonTout, jouer: jouer, taire: taire, duree: dureePiste, graphes: graphes, hp: HP };
})();
