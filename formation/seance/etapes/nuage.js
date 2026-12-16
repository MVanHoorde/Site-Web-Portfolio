/* ============================================================
 *  etapes/nuage.js — le nuage de mots de la séance du 18/12
 *
 *  L'étape « nuage » est portée par la météo (« dans: 'meteo' ») : la météo
 *  monte sa projection (écran partagé ou plein écran) et son pilotage.
 *
 *  Tablette : PLUSIEURS mots par personne (options.maxMots, 5 par défaut,
 *  8 au plus), chacun envoyé dès qu'on l'ajoute ; « Vos mots » : la liste,
 *  chaque mot se retire d'un geste. Un mot = un mot ou une courte
 *  expression (3 mots, 24 caractères au plus).
 *    clés : 'mot1' … 'motN' = le texte, ou null quand il est retiré
 *           ('mot', la clé unique de la v1, est encore lue).
 *
 *  Projection, trois vues (ctx.etat.vue) :
 *    principaux  les mots les plus donnés, en grand, avec de l'air (défaut)
 *    tous        tous les mots, sans exception ni chevauchement ; plus petit.
 *                Dans un cadre étroit, au-delà de TOUS_ETROIT mots distincts,
 *                illisible : les mots principaux s'affichent à la place
 *    champs      un îlot par champ lexical, à la taille de ce qu'il a reçu
 *                (contenus/champs-lexicaux.js) ; le reste est résumé en bas.
 *                Sans ce fichier : les mots principaux
 *  Taille d'un mot = nombre de personnes qui l'ont donné (une personne
 *  compte une fois par mot).
 *
 *  Conducteur : mots et effectifs, recherche, tri ; un clic masque ou
 *  rétablit un mot. « Claude range le reste » : les mots sans champ partent
 *  à window.SeanceTri.trier(mots, champs) → Promise<{mot: idChamp}> ; on ne
 *  garde que des mots envoyés et des champs connus.
 *
 *  État partagé (ctx.etat) : { vue, masques: [cle], rangement: {cle: id} }.
 * ============================================================ */
(function () {
  'use strict';
  if (!window.Seance || typeof window.Seance.enregistrer !== 'function') return;

  var MAX_CAR = 24, MAX_MOTS = 3, MAX_DEFAUT = 5, MAX_PLAFOND = 8;
  // toutes les clés lues sur la projection : la v1 ('mot') et les cases mot1…mot8
  var CLES_LUES = ['mot'];
  for (var ci = 1; ci <= MAX_PLAFOND; ci++) CLES_LUES.push('mot' + ci);

  var VUES = [
    { id: 'principaux', nom: 'Mots principaux', touche: 'P' },
    { id: 'tous', nom: 'Tous les mots', touche: 'T' },
    { id: 'champs', nom: 'Champs lexicaux', touche: 'X' }
  ];
  var TOUS_ETROIT = 110;          // au-delà, « tous les mots » ne se lit plus dans un demi-écran
  var MAX_RANGEMENT = 20000;      // octets : la base borne l'état de toute la salle à 64 Ko

  /* ---------- normalisation ---------- */

  var RE_BORD = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;

  function normaliser(brut) {
    if (typeof brut !== 'string') return '';
    return brut.normalize('NFC')
      .replace(/[’ʼ‘]/g, "'")
      .toLocaleLowerCase('fr-FR')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(RE_BORD, '');
  }

  function nbMots(s) { return s ? s.split(' ').length : 0; }
  function valide(s) { return !!s && s.length <= MAX_CAR && nbMots(s) <= MAX_MOTS; }
  function sansAccents(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function jetons(s) { return sansAccents(s.toLocaleLowerCase('fr-FR')).split(/[\s'’\-]+/).filter(Boolean); }

  /* Variantes évidentes : accents, espaces, traits d'union, pluriel en -s ou -ux. */
  function cleDe(s) {
    return jetons(s).map(function (w) {
      return w.length >= 4 ? w.replace(/s$|(u)x$/, '$1') : w;
    }).join('');
  }

  /* Grossièretés : liste courte, sans accents. */
  var GROSSIER = new Set(('con conne connard connasse merde merdique putain pute ' +
    'salope salaud encule enculer batard bite couille chier nique niquer ntm fdp ' +
    'foutre bordel emmerde emmerder emmerdant emmerdeur cul branleur pouffiasse ' +
    'gueule pd').split(' '));

  function grossier(s) {
    return jetons(s).some(function (w) {
      return GROSSIER.has(w) || GROSSIER.has(w.replace(/[sx]$/, ''));
    });
  }

  /* Quelques noms qui ont leur graphie. */
  var GRAPHIES = { chatgpt: 'ChatGPT', gpt: 'GPT', openai: 'OpenAI', gemini: 'Gemini', mistral: 'Mistral', claude: 'Claude', copilot: 'Copilot',
    rgpd: 'RGPD', gafam: 'GAFAM', ia: 'IA', terminator: 'Terminator', matrix: 'Matrix', skynet: 'Skynet', bigbrother: 'Big Brother',
    wikipedia: 'Wikipédia', google: 'Google', co2: 'CO₂', qcm: 'QCM', cdi: 'CDI', dalle: 'DALL·E', midjourney: 'Midjourney', siri: 'Siri' };

  /* Réponses [{p, v, t}] → mots regroupés, effectifs, filtrés.
     Une personne compte une fois par mot (« outil » et « outils » : une fois). */
  function agreger(reponses, masques) {
    var groupes = new Map(), filtres = 0, valides = 0, vus = new Set(), gens = new Set();
    masques = masques || new Set();
    (reponses || []).forEach(function (r) {
      var s = normaliser(r && r.v);
      if (!valide(s)) return;
      if (grossier(s)) { filtres++; return; }
      var cle = cleDe(s);
      if (!cle) return;
      var p = r && r.p != null ? String(r.p) : '';
      if (p) {
        var id = p + '\u0001' + cle;
        if (vus.has(id)) return;
        vus.add(id); gens.add(p);
      }
      valides++;
      var g = groupes.get(cle);
      if (!g) { g = { cle: cle, n: 0, t: Infinity, formes: new Map() }; groupes.set(cle, g); }
      g.n++;
      g.t = Math.min(g.t, Number(r.t) || 0);
      g.formes.set(s, (g.formes.get(s) || 0) + 1);
    });
    var mots = [];
    groupes.forEach(function (g) {
      var label = '', best = -1;
      g.formes.forEach(function (n, f) {
        // la forme la plus donnée ; celle qui porte ses accents l'emporte (« curiosité »)
        n *= 1 + 2 * (f.length - f.replace(/[^\x00-\x7f]/g, '').length);
        if (n > best || (n === best && (f.length < label.length || (f.length === label.length && f < label)))) {
          best = n; label = f;
        }
      });
      mots.push({ cle: g.cle, label: a(GRAPHIES, g.cle) ? GRAPHIES[g.cle] : label, n: g.n, t: g.t, masque: masques.has(g.cle) });
    });
    mots.sort(function (a, b) { return b.n - a.n || a.label.localeCompare(b.label, 'fr'); });
    return { mots: mots, total: valides, filtres: filtres, gens: gens.size };
  }

  /* ---------- outils ---------- */

  function h(tag, cls, texte) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texte != null) e.textContent = texte;
    return e;
  }

  function hash(s) {
    var x = 2166136261;
    for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); }
    return x >>> 0;
  }
  function a(objet, cle) { return Object.prototype.hasOwnProperty.call(objet, cle); }
  function pluriel(n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); }

  function options(ctx) { return (ctx && ctx.etape && ctx.etape.options) || {}; }
  function question(ctx) { return options(ctx).question || (ctx.etape && ctx.etape.titre) || ''; }
  function maxMots(ctx) {
    var n = parseInt(options(ctx).maxMots, 10);
    return Math.max(1, Math.min(MAX_PLAFOND, isFinite(n) && n > 0 ? n : MAX_DEFAUT));
  }
  function clesSaisie(max) { var l = []; for (var i = 1; i <= max; i++) l.push('mot' + i); return l; }
  function enLettres(n) { return ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit'][n] || String(n); }

  function masquesDe(ctx) {
    var l = ctx.etat && ctx.etat.masques;
    return new Set(Array.isArray(l) ? l : []);
  }
  function lireVue(etat) {
    var v = etat && etat.vue;
    return VUES.some(function (x) { return x.id === v; }) ? v : 'principaux';
  }

  /* Tous les mots d'une étape, toutes cases confondues ; les retirés (null) sont ignorés. */
  function lireReponses(ctx) {
    var out = [];
    CLES_LUES.forEach(function (k) {
      (ctx.reponses(k) || []).forEach(function (r) { if (r && typeof r.v === 'string' && r.v) out.push(r); });
    });
    return out;
  }

  /* Écoute des réponses et de l'état (relu toutes les 700 ms : une page
     ouverte en retard reçoit l'état sans événement). */
  function surveiller(el, ctx, cb) {
    var stops = [], sig = '';
    function signature() { try { return JSON.stringify(ctx.etat || {}); } catch (e) { return ''; } }
    sig = signature();
    stops.push(ctx.surChangement(cb));
    stops.push(ctx.surEtat(function () { sig = signature(); cb(); }));
    var t = setInterval(function () {
      if (!el.isConnected) { arreter(); return; }
      var s = signature();
      if (s !== sig) { sig = s; cb(); }
    }, 700);
    function arreter() {
      clearInterval(t);
      stops.forEach(function (f) { if (typeof f === 'function') f(); });
      stops = [];
    }
    return arreter;
  }

  /* ---------- les champs lexicaux ---------- */

  function dico() { var d = window.SeanceChamps; return d && typeof d.classer === 'function' ? d : null; }
  /* Le champ d'un mot : le dictionnaire, puis ce que Claude a rangé, sinon « Autres ». */
  function champDe(mot, rangement) {
    var d = dico();
    var c = d.champ(d.classer(mot.label));
    if (!c && rangement && a(rangement, mot.cle)) c = d.champ(rangement[mot.cle]);
    return c || d.AUTRES;
  }
  /* Mots visibles → [{champ, n, mots}], du plus gros au plus petit, « Autres » à part. */
  function parChamps(mots, etat) {
    var r = etat && typeof etat.rangement === 'object' ? etat.rangement : null, g = new Map(), autres = null;
    mots.forEach(function (m) {
      if (m.masque) return;
      var c = champDe(m, r), x = g.get(c.id);
      if (!x) { x = { champ: c, n: 0, mots: [] }; g.set(c.id, x); }
      x.n += m.n; x.mots.push(m);
    });
    var liste = [];
    g.forEach(function (x, id) { if (id === 'autres') autres = x; else liste.push(x); });
    liste.sort(function (x, y) { return y.n - x.n || y.mots.length - x.mots.length || (x.champ.id < y.champ.id ? -1 : 1); });
    return { champs: liste, autres: autres };
  }

  /* ---------- mesurer et placer les mots ---------- */

  var POLICE = '"Space Grotesk", "Inter", system-ui, sans-serif';
  var toile = document.createElement('canvas').getContext('2d');
  function largeur(texte, fs, graisse) {
    toile.font = (graisse || 700) + ' ' + fs + 'px ' + POLICE;
    return toile.measureText(texte).width;
  }

  /* Les couleurs de la charte, éclaircies juste assez pour se lire sur le marine. */
  var PALETTE_NUIT = ['#ffffff', '#FFCE44', '#F5A590', '#5fcbb5', '#f0959b', '#dcdfee'];
  function couleurDe(cle) { return PALETTE_NUIT[hash(cle) % PALETTE_NUIT.length]; }

  function touche(r, q) { return r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]; }

  /* Une grille de repères : ne comparer un mot qu'à ses voisins. */
  function Grille(pas) { this.pas = pas; this.cases = new Map(); this.dernier = null; }
  Grille.prototype.parcourir = function (r, f) {
    var p = this.pas;
    for (var j = Math.floor(r[1] / p); j <= Math.floor(r[3] / p); j++) {
      for (var i = Math.floor(r[0] / p); i <= Math.floor(r[2] / p); i++) if (f(i + ',' + j)) return true;
    }
    return false;
  };
  Grille.prototype.ajouter = function (r) {
    var c = this.cases;
    this.parcourir(r, function (k) { if (c.has(k)) c.get(k).push(r); else c.set(k, [r]); });
  };
  Grille.prototype.libre = function (r) {
    if (this.dernier && touche(r, this.dernier)) return false;
    var c = this.cases, soi = this;
    return !this.parcourir(r, function (k) {
      var l = c.get(k);
      return !!l && l.some(function (q) { if (touche(r, q)) { soi.dernier = q; return true; } return false; });
    });
  };

  /* Pose chaque mot {cle, label, fs, l (largeur), dx, dy (air autour)} au plus
     près de son départ, en spirale ; null dès qu'un mot n'entre pas si tout. */
  function spirale(mots, W, H, depart, obst, tout) {
    var g = new Grille(Math.max(40, H / 12)), places = [], rates = 0;
    var kx = Math.min(2.4, Math.max(0.6, W / H)), rMax = Math.hypot(W / kx, H) * 0.55;
    obst.forEach(function (o) { g.ajouter(o); });
    for (var n = 0; n < mots.length; n++) {
      var m = mots[n], hw = m.l / 2 + m.dx, hh = m.fs * 0.53 + m.dy;
      var d = depart && depart.get(m.cle), x0 = d ? d.x : W / 2, y0 = d ? d.y : H / 2;
      var pas = Math.max(2.5, m.fs * 0.2), tour = pas / (2 * Math.PI), th = 0, trouve = null;
      g.dernier = null;
      while (true) {
        var r = tour * th;
        if (r > (d ? 2 * rMax : rMax)) break;
        var x = x0 + r * Math.cos(th) * kx, y = y0 + r * Math.sin(th);
        th += Math.min(0.6, pas * 1.3 / Math.max(r, 1));
        if (x - hw < 2 || x + hw > W - 2 || y - hh < 2 || y + hh > H - 2) continue;
        var rect = [x - hw, y - hh, x + hw, y + hh];
        if (g.libre(rect)) { trouve = rect; break; }
      }
      if (!trouve) { if (tout) return null; rates++; continue; }
      g.ajouter(trouve);
      places.push({ cle: m.cle, label: m.label, fs: m.fs, x: x, y: y });
    }
    places.rates = rates;
    return places;
  }

  /* « Mots principaux » : peu de mots, grands, de l'air ; on garde les places d'avant. */
  function placerPrincipaux(mots, W, H, anciens, obst) {
    mots = mots.slice(0, W / H < 1.25 ? 14 : 20);
    var base = Math.min(H, W * 0.62), fMin = base * 0.06, fMax = base * 0.24, res = null;
    for (var essai = 0; essai < 24; essai++) {
      var l = mots.map(function (m) {
        var fs = fMin + (fMax - fMin) * m.poids, w = largeur(m.label, fs);
        if (w > W * 0.86) { fs *= W * 0.86 / w; w = W * 0.86; }
        return { cle: m.cle, label: m.label, fs: fs, l: w, dx: fs * 0.2 + base * 0.012, dy: fs * 0.04 + base * 0.011 };
      });
      res = spirale(l, W, H, anciens, obst, true) || (anciens.size ? spirale(l, W, H, null, obst, true) : null);
      if (res) return res;
      // le contraste d'abord : le plus donné reste au moins deux fois plus gros
      if (fMax > fMin * 2.3) fMax *= 0.94; else { fMin *= 0.96; fMax *= 0.96; }
    }
    return [];
  }

  /* « Tous les mots » : la plus grande taille qui les fait tous entrer. */
  function placerTous(mots, W, H, anciens, obst) {
    var m = mots.map(function (x) { return { cle: x.cle, label: x.label, k: 1 + 2.3 * x.poids, u: largeur(x.label, 100) / 100 }; });
    m.sort(function (x, y) { return y.k - x.k || y.u - x.u; });
    var aire = W * H;
    obst.forEach(function (o) { aire -= Math.max(0, Math.min(W, o[2]) - Math.max(0, o[0])) * Math.max(0, Math.min(H, o[3]) - Math.max(0, o[1])); });
    function taille(x, s) {
      var fs = x.k * s;
      return { cle: x.cle, label: x.label, fs: fs, l: x.u * fs, dx: fs * 0.13 + 1.5, dy: fs * 0.02 + 1 };
    }
    var s = Math.min(H, W * 0.62) * 0.24 / 3.3;
    m.forEach(function (x) { s = Math.min(s, W * 0.9 / (x.k * x.u)); });
    function plein(s0) {
      return m.reduce(function (t, x) { var y = taille(x, s0); return t + (y.l + 2 * y.dx) * (y.fs * 1.06 + 2 * y.dy); }, 0);
    }
    while (s > 3 && plein(s) > aire * 0.84) s *= 0.97;
    for (var essai = 0; essai < 40 && s > 3; essai++, s *= 0.97) {
      var res = spirale(m.map(function (x) { return taille(x, s); }), W, H, null, obst, true);
      if (res) return res;
    }
    return enLignes(m, W, H, obst);
  }
  /* Le filet : des lignes centrées, toujours possibles. */
  function enLignes(m, W, H, obst) {
    obst.forEach(function (o) { if (o[0] > W / 2) W = Math.min(W, o[0]); });
    for (var fs = H / 8; ; fs *= 0.95) {
      var lignes = [[]], x = 0;
      m.forEach(function (t) {
        var l = (t.u + 0.7) * fs;
        if (x + l > W && x) { lignes.push([]); x = 0; }
        lignes[lignes.length - 1].push({ t: t, x: x + l / 2, l: l }); x += l;
      });
      if (lignes.length * fs * 1.2 > H && fs > 1) continue;
      var places = [], haut = (H - lignes.length * fs * 1.2) / 2;
      lignes.forEach(function (li, j) {
        var total = li.reduce(function (s, q) { return s + q.l; }, 0);
        li.forEach(function (q) {
          places.push({ cle: q.t.cle, label: q.t.label, fs: fs, x: (W - total) / 2 + q.x, y: haut + (j + 0.5) * fs * 1.2 });
        });
      });
      return places;
    }
  }

  /* Ce que la page pose par-dessus la scène (le QR du coin, le compteur) : les mots l'évitent. */
  function obstacles(boite) {
    var b = boite.getBoundingClientRect(), out = [];
    document.querySelectorAll('.s-coin-qr, [data-nuage-eviter]').forEach(function (e) {
      if (e.hidden || boite.contains(e)) return;
      var r = e.getBoundingClientRect();
      if (!r.width || r.right < b.left || r.left > b.right || r.bottom < b.top || r.top > b.bottom) return;
      out.push([r.left - b.left - 8, r.top - b.top - 8, r.right - b.left + 8, r.bottom - b.top + 8]);
    });
    return out;
  }

  /* Au plus un nouveau placement toutes les 1,6 s quand les mots affluent :
     chaque glissement (0,9 s) finit avant le suivant. Un changement de taille
     de la boîte, lui, se replace tout de suite. */
  function cadence(reduire, faire) {
    var ECART = 1600, dernier = 0, attente = 0, raf = 0, fini = false;
    function planifier(tout) {
      if (raf || fini) return;
      var reste = ECART - (Date.now() - dernier);
      if (tout === true || reduire || reste <= 0) {
        if (attente) { clearTimeout(attente); attente = 0; }
        raf = requestAnimationFrame(function () { raf = 0; dernier = Date.now(); if (!fini) faire(); });
      } else if (!attente) {
        attente = setTimeout(function () { attente = 0; planifier(); }, reste);
      }
    }
    planifier.arreter = function () { fini = true; if (raf) cancelAnimationFrame(raf); if (attente) clearTimeout(attente); };
    return planifier;
  }
  function quandPolice(cb) {
    if (document.fonts && document.fonts.load) document.fonts.load('700 64px "Space Grotesk"').then(cb, function () {});
  }

  /* Un nuage vivant dans une boîte : maj(mots) le redispose. */
  function creerNuage(boite, placer, reduire) {
    var spans = new Map(), positions = new Map(), derniers = [], cadre = [0, 0];
    var planifier = cadence(reduire, disposer);
    function disposer() {
      var W = boite.clientWidth, H = boite.clientHeight;
      if (W < 40 || H < 40) return;
      // un cadre nettement différent (partagé → plein écran) : on repart du centre
      if (Math.abs(W - cadre[0]) > W * 0.05 || Math.abs(H - cadre[1]) > H * 0.05) positions.clear();
      cadre = [W, H];
      var places = derniers.length ? placer(derniers, W, H, positions, obstacles(boite)) : [], vus = new Set();
      boite.classList.toggle('s-nuage-dense', places.length > 60);
      places.forEach(function (p) {
        vus.add(p.cle);
        var s = spans.get(p.cle), neuf = !s;
        if (neuf) {
          s = h('span', 's-nuage-mot');
          var dedans = h('span', 's-nuage-mot-in');
          dedans.style.animationDelay = -((hash(p.cle) % 6000) / 1000) + 's';
          s.appendChild(dedans);
          s.style.color = couleurDe(p.cle);
          boite.appendChild(s);
          spans.set(p.cle, s);
        }
        s.firstChild.textContent = p.label;
        s.style.fontSize = p.fs.toFixed(1) + 'px';
        var tr = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) translate(-50%,-50%)';
        if (neuf && !reduire) {
          s.style.transform = tr + ' scale(.25)';
          s.style.opacity = '0';
          void s.offsetWidth;
        }
        s.style.transform = tr + ' scale(1)';
        s.style.opacity = '1';
        positions.set(p.cle, { x: p.x, y: p.y });
      });
      spans.forEach(function (s, cle) {
        if (vus.has(cle)) return;
        spans.delete(cle);
        positions.delete(cle);
        s.style.opacity = '0';
        setTimeout(function () { s.remove(); }, reduire ? 0 : 650);
      });
    }
    var ro = new ResizeObserver(function () { planifier(true); });
    ro.observe(boite);
    quandPolice(function () { positions.clear(); planifier(true); });
    return {
      maj: function (agr) { derniers = agr.mots.filter(function (m) { return !m.masque; }); poids(derniers); planifier(); },
      detruire: function () { planifier.arreter(); ro.disconnect(); }
    };
  }
  /* le poids d'un mot, entre 0 et 1 */
  function poids(mots) {
    var nMax = mots.length ? mots[0].n : 1;
    mots.forEach(function (m) { m.poids = Math.pow(m.n / nMax, 0.75); });
  }

  /* ---------- la vue « champs lexicaux » ---------- */

  var TEINTES = ['95,203,181', '255,206,68', '245,165,144', '160,180,255', '240,149,155', '214,218,240', '201,170,245'];
  function teinteDe(champ) { return TEINTES[Math.max(0, dico().champs.indexOf(champ)) % TEINTES.length]; }

  /* Partage un rectangle entre des poids : on coupe en deux moitiés, dans la longueur. */
  function partager(liste, x, y, w, hh, out) {
    if (!liste.length) return out;
    if (liste.length === 1) { liste[0].r = { x: x, y: y, w: w, h: hh }; out.push(liste[0]); return out; }
    var total = liste.reduce(function (s, e) { return s + e.p; }, 0), acc = 0, i = 0, mieux = 1, ecart = Infinity;
    for (i = 0; i < liste.length - 1; i++) {
      acc += liste[i].p;
      if (Math.abs(acc - total / 2) < ecart) { ecart = Math.abs(acc - total / 2); mieux = i + 1; }
    }
    var g = liste.slice(0, mieux), d = liste.slice(mieux);
    var f = g.reduce(function (s, e) { return s + e.p; }, 0) / total;
    if (w > hh * 1.5) { partager(g, x, y, w * f, hh, out); partager(d, x + w * f, y, w * (1 - f), hh, out); }
    else { partager(g, x, y, w, hh * f, out); partager(d, x, y + hh * f, w, hh * (1 - f), out); }
    return out;
  }

  /* Les mots d'un îlot en lignes centrées, à la plus grande taille possible.
     Au plancher : d'abord moins d'écart entre les tailles, puis les moins
     donnés deviennent « + n ». */
  function lignesIlot(mots, w, hh, plafond, plancher) {
    var nMax = mots[0].n, large = 1;
    mots.forEach(function (m) { large = Math.max(large, largeur(m.label, 100, 600) / 100); });
    // une longue expression ne doit pas paraître minuscule à côté des autres
    plafond = Math.max(plancher, Math.min(plafond, 1.25 * w / (large + 0.75)));
    function essai(liste, fs, reste, ecart) {
      var items = liste.map(function (m) {
        var f = fs * (1 + ecart * Math.pow((m.n - 1) / Math.max(1, nMax - 1), 0.7));
        f = Math.min(f, 0.96 * (w - fs * 0.75) / (largeur(m.label, 100, 600) / 100));
        return { label: m.label, fs: f, l: largeur(m.label, f, 600) + fs * 0.75 };
      });
      if (reste) items.push({ label: '+ ' + reste, fs: fs, l: largeur('+ ' + reste, fs, 600) + fs * 0.75, plus: true });
      var lignes = [], li = null, total = 0;
      items.forEach(function (it) {
        if (!li || li.l + it.l > w) { li = { l: 0, h: 0, air: fs * 0.75, items: [] }; lignes.push(li); }
        li.items.push(it); li.l += it.l; li.h = Math.max(li.h, it.fs * 1.22);
      });
      var tient = lignes.every(function (x) { total += x.h; return x.l <= w; }) && total <= hh;
      return tient ? lignes : null;
    }
    for (var fs = plafond; fs >= plancher; fs *= 0.94) { var r = essai(mots, fs, 0, 0.75); if (r) return r; }
    for (var k = mots.length; k > 0; k--) {
      for (var e = 0.75; e >= 0; e -= 0.25) { var q = essai(mots.slice(0, k), plancher, mots.length - k, e); if (q) return q; }
    }
    return [];
  }

  function creerChamps(boite, ctx, reduire) {
    var ilots = new Map(), dernier = null;
    var bas = h('div', 's-nuage-reste');
    boite.appendChild(bas);
    var planifier = cadence(reduire, disposer);
    function puce(icone, nom, n) {
      var s = h('span', 's-nuage-puce-champ');
      if (icone) s.appendChild(h('span', null, icone));
      s.appendChild(h('span', null, nom));
      if (n != null) s.appendChild(h('b', null, String(n)));
      bas.appendChild(s);
    }
    function disposer() {
      var W = boite.clientWidth, H = boite.clientHeight;
      if (!dernier || W < 40 || H < 40) return;
      var nu = parseFloat(getComputedStyle(boite).getPropertyValue('--n-u')) || W / 100;
      var etroit = W / H < 1.25, p = parChamps(dernier.mots, ctx.etat);
      var gros = p.champs.slice(0, etroit ? 6 : 12), reste = p.champs.slice(gros.length);
      // le bandeau du bas : le compteur à gauche, le QR du coin à droite, le reste entre les deux
      var gauche = 0, droite = W, haut = H - nu * 2.6;
      obstacles(boite).forEach(function (o) {
        haut = Math.min(haut, o[1]);
        if (o[0] > W / 2) droite = Math.min(droite, o[0] - nu * 0.6); else gauche = Math.max(gauche, o[2] + nu * 1.2);
      });
      haut = Math.max(H * 0.7, Math.min(haut, H - nu * 5.2));
      bas.style.left = gauche + 'px'; bas.style.width = Math.max(0, droite - gauche) + 'px';
      bas.style.top = haut + 'px'; bas.style.height = (H - haut) + 'px';
      // trop de puces pour la place : les plus petits champs se comptent
      for (var k = reste.length; k >= 0; k--) {
        bas.textContent = '';
        reste.slice(0, k).forEach(function (x) { puce(x.champ.icone, x.champ.nom, x.n); });
        if (k < reste.length) puce('', '+ ' + pluriel(reste.length - k, 'champ'), null);
        if (p.autres) puce(dico().AUTRES.icone, dico().AUTRES.nom, p.autres.n);
        if (bas.scrollHeight <= bas.clientHeight + 1) break;
      }

      var somme = gros.reduce(function (s, x) { return s + Math.pow(x.n, 0.7); }, 0) || 1, vus = new Set(), j = nu * 0.45;
      gros.forEach(function (x) { x.p = Math.max(Math.pow(x.n, 0.7), somme / gros.length * 0.6); });
      partager(gros, -j, -j, W + 2 * j, haut - nu * 0.7 + 2 * j, []).forEach(function (x) {
        var id = x.champ.id, e = ilots.get(id), neuf = !e;
        vus.add(id);
        if (neuf) {
          e = { n: h('section', 's-nuage-ilot'), tete: h('h2', 's-nuage-ilot-tete'), mots: h('div', 's-nuage-ilot-mots'), cle: '' };
          e.n.style.setProperty('--t', teinteDe(x.champ));
          e.n.appendChild(e.tete); e.n.appendChild(e.mots);
          boite.appendChild(e.n);
          ilots.set(id, e);
        }
        var w = x.r.w - 2 * j, hh = x.r.h - 2 * j, st = e.n.style;
        st.left = (x.r.x + j).toFixed(1) + 'px'; st.top = (x.r.y + j).toFixed(1) + 'px';
        st.width = w.toFixed(1) + 'px'; st.height = hh.toFixed(1) + 'px';
        var ft = Math.min(nu * 1.75, (w - nu * 1.4) / (largeur(x.champ.nom + ' ' + x.n, 10) / 10 + 2.4));
        var ht = ft * 1.9;
        var cle = [w | 0, hh | 0, x.n].concat(x.mots.map(function (m) { return m.label + m.n; })).join('|');
        if (cle !== e.cle) {
          e.cle = cle;
          e.tete.style.fontSize = ft.toFixed(1) + 'px';
          e.tete.style.height = ht.toFixed(1) + 'px';
          e.tete.textContent = '';
          e.tete.appendChild(h('span', 's-nuage-ilot-icone', x.champ.icone));
          e.tete.appendChild(h('span', 's-nuage-ilot-nom', x.champ.nom));
          e.tete.appendChild(h('b', 's-nuage-ilot-n', String(x.n)));
          e.mots.textContent = '';
          lignesIlot(x.mots, w - nu * 1.2, hh - ht - nu * 0.7, Math.min(nu * 2.9, hh * 0.2), nu * 1.22).forEach(function (li) {
            var d = h('div', 's-nuage-ilot-ligne');
            d.style.height = li.h.toFixed(1) + 'px';
            d.style.gap = li.air.toFixed(1) + 'px';
            li.items.forEach(function (it) {
              var s = h('span', it.plus ? 's-nuage-ilot-plus' : null, it.label);
              s.style.fontSize = it.fs.toFixed(1) + 'px';
              d.appendChild(s);
            });
            e.mots.appendChild(d);
          });
        }
        if (neuf && !reduire) { e.n.classList.add('s-nuage-ilot-neuf'); void e.n.offsetWidth; e.n.classList.remove('s-nuage-ilot-neuf'); }
      });
      ilots.forEach(function (e, id) { if (!vus.has(id)) { e.n.remove(); ilots.delete(id); } });
    }
    var ro = new ResizeObserver(function () { planifier(true); });
    ro.observe(boite);
    quandPolice(function () { ilots.forEach(function (e) { e.cle = ''; }); planifier(true); });
    return {
      maj: function (agr, presse) { dernier = agr; planifier(presse); },
      detruire: function () { planifier.arreter(); ro.disconnect(); }
    };
  }

  /* ---------- projection ---------- */

  function projeter(el, ctx) {
    var reduire = !!ctx.reduireMouvement;
    var racine = h('div', 's-nuage s-nuage-proj' + (reduire ? ' s-nuage-calme' : ''));
    racine.appendChild(h('h1', 's-nuage-question', question(ctx)));
    var scene = h('div', 's-nuage-scene');
    var compteur = h('p', 's-nuage-compteur');
    compteur.setAttribute('data-nuage-eviter', '');
    racine.appendChild(scene);
    racine.appendChild(compteur);
    el.appendChild(racine);

    /* L'unité --n-u suit la taille du cadre : plein écran ou moitié de l'écran partagé. */
    function caler() {
      var w = racine.clientWidth, hh = racine.clientHeight;
      if (w && hh) racine.style.setProperty('--n-u', Math.min(w / 100 * 1.4, hh / 52).toFixed(2) + 'px');
    }
    caler();
    var ro = new ResizeObserver(function () { caler(); rafraichir(); });

    var nuage = null, affichee = '', attente = null, sigRangement = '';

    function construire(vue) {
      if (nuage) nuage.detruire();
      scene.textContent = '';
      racine.setAttribute('data-vue', vue);
      var boite = h('div', 's-nuage-boite');
      attente = h('p', 's-nuage-attente', 'Les mots arrivent…');
      boite.appendChild(attente);
      scene.appendChild(boite);
      nuage = vue === 'champs' ? creerChamps(boite, ctx, reduire)
        : creerNuage(boite, vue === 'tous' ? placerTous : placerPrincipaux, reduire);
      affichee = vue;
    }
    /* La vue demandée, ou les mots principaux quand elle ne se lirait pas. */
    function vueLisible(vue, distincts) {
      if (vue === 'champs' && !dico()) return 'principaux';
      var etroit = racine.clientWidth / Math.max(1, racine.clientHeight) < 1.15;
      return vue === 'tous' && etroit && distincts > TOUS_ETROIT ? 'principaux' : vue;
    }

    function rafraichir() {
      var agr = agreger(lireReponses(ctx), masquesDe(ctx));
      var visibles = agr.mots.filter(function (m) { return !m.masque; }).length;
      var vue = vueLisible(lireVue(ctx.etat), visibles), change = vue !== affichee;
      if (change) construire(vue);
      attente.hidden = visibles > 0;
      var t = '';
      if (agr.total) {
        t = pluriel(agr.total, 'mot') + (vue === 'tous' ? ', ' + visibles + (visibles > 1 ? ' différents' : ' différent') : '') +
          ' · ' + pluriel(agr.gens, 'personne');
      }
      compteur.textContent = t;
      // un rangement reçu se voit tout de suite
      var sig = JSON.stringify((ctx.etat && ctx.etat.rangement) || 0);
      nuage.maj(agr, change || sig !== sigRangement);
      sigRangement = sig;
    }

    var arreter = surveiller(el, ctx, rafraichir);
    rafraichir();
    ro.observe(racine);

    return function quitter() {
      arreter();
      ro.disconnect();
      if (nuage) nuage.detruire();
      racine.remove();
    };
  }

  /* ---------- tablette : plusieurs mots, chacun envoyé aussitôt ---------- */

  /* le mot en cours de frappe, par étape : retrouvé si la séance avance puis revient */
  var brouillons = {};
  if (window.Seance.surRemiseAZero) window.Seance.surRemiseAZero(function () { brouillons = {}; });

  function participer(el, ctx) {
    var max = maxMots(ctx), cases = clesSaisie(max);
    var racine = h('div', 's-nuage s-nuage-tab');
    var form = h('form', 's-nuage-form');
    form.setAttribute('novalidate', '');
    var idChamp = 's-nuage-champ-' + ((ctx.etape && ctx.etape.id) || 'nuage');
    var lab = h('label', 's-nuage-q', question(ctx));
    lab.htmlFor = idChamp;
    var saisie = h('div', 's-nuage-saisie');
    var champ = h('input', 's-nuage-champ');
    champ.id = idChamp;
    champ.type = 'text';
    champ.maxLength = MAX_CAR;
    champ.autocomplete = 'off';
    champ.setAttribute('autocapitalize', 'none');
    champ.setAttribute('autocorrect', 'off');
    champ.setAttribute('enterkeyhint', 'send');
    champ.setAttribute('aria-describedby', idChamp + '-aide');
    var bouton = h('button', 's-nuage-envoyer', 'Ajouter');
    bouton.type = 'submit';
    saisie.appendChild(champ);
    saisie.appendChild(bouton);
    var aide = h('p', 's-nuage-aide');
    aide.id = idChamp + '-aide';
    var erreur = h('p', 's-nuage-erreur');
    erreur.setAttribute('role', 'alert');
    form.appendChild(lab);
    form.appendChild(saisie);
    form.appendChild(aide);
    form.appendChild(erreur);

    var mes = h('section', 's-nuage-mes');
    mes.setAttribute('aria-labelledby', idChamp + '-mes');
    var tete = h('p', 's-nuage-mes-titre');
    tete.id = idChamp + '-mes';
    var teteNom = h('span', null, 'Vos mots');
    var teteNb = h('span', 's-nuage-mes-nb');
    teteNb.setAttribute('aria-live', 'polite');
    tete.appendChild(teteNom);
    tete.appendChild(teteNb);
    var liste = h('ul', 's-nuage-puces');
    var vide = h('p', 's-nuage-mes-vide', 'Ils s’afficheront ici, et sur l’écran.');
    mes.appendChild(tete);
    mes.appendChild(liste);
    mes.appendChild(vide);

    racine.appendChild(form);
    racine.appendChild(mes);
    el.appendChild(racine);

    function mesMots() {
      var out = [];
      cases.forEach(function (k) {
        var v = ctx.maReponse && ctx.maReponse(k);
        if (typeof v === 'string' && v) out.push({ k: k, v: v });
      });
      return out;
    }

    function rendre(neuve) {
      var l = mesMots(), plein = l.length >= max;
      liste.textContent = '';
      l.forEach(function (m) {
        var hors = grossier(m.v);
        var li = h('li', 's-nuage-puce' + (hors ? ' s-nuage-hors' : '') + (m.k === neuve && !ctx.reduireMouvement ? ' s-nuage-neuve' : ''));
        var txt = h('span', 's-nuage-puce-mot', m.v);
        li.appendChild(txt);
        if (hors) li.appendChild(h('span', 's-nuage-puce-hors', 'hors du nuage'));
        var x = h('button', 's-nuage-retirer');
        x.type = 'button';
        x.setAttribute('aria-label', 'Retirer « ' + m.v + ' »');
        var croix = h('span', null, '✕');
        croix.setAttribute('aria-hidden', 'true');
        x.appendChild(croix);
        x.addEventListener('click', function () {
          ctx.repondre(m.k, null);
          erreur.textContent = '';
          rendre();
          if (!champ.disabled) champ.focus({ preventScroll: true });
        });
        li.appendChild(x);
        liste.appendChild(li);
      });
      vide.hidden = l.length > 0;
      teteNb.textContent = l.length + ' sur ' + max;
      champ.disabled = plein;
      bouton.disabled = plein;
      champ.placeholder = plein ? 'C’est complet' : (l.length ? 'Un autre mot ?' : '');
      aide.textContent = plein
        ? 'Retirez un mot pour en changer.'
        : (max > 1 ? 'Jusqu’à ' + enLettres(max) + ' mots, un à la fois' : 'Un mot ou une courte expression') + ' · pas de nom de personne';
      racine.classList.toggle('s-nuage-plein', plein);
    }

    champ.value = brouillons[idChamp] || '';
    champ.addEventListener('input', function () { erreur.textContent = ''; brouillons[idChamp] = champ.value; });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var s = normaliser(champ.value);
      if (!s) { erreur.textContent = 'Un mot, d’abord 🙂'; champ.focus(); return; }
      if (nbMots(s) > MAX_MOTS) { erreur.textContent = 'Trois mots au plus'; champ.focus(); return; }
      if (s.length > MAX_CAR) { erreur.textContent = 'Un peu plus court'; champ.focus(); return; }
      var l = mesMots(), c = cleDe(s);
      if (l.some(function (m) { return cleDe(m.v) === c; })) { erreur.textContent = 'Déjà dans vos mots'; champ.select(); return; }
      var libre = null;
      cases.some(function (k) {
        var v = ctx.maReponse && ctx.maReponse(k);
        if (typeof v !== 'string' || !v) { libre = k; return true; }
        return false;
      });
      if (!libre) { erreur.textContent = 'C’est complet : retirez un mot'; return; }
      ctx.repondre(libre, s);
      champ.value = brouillons[idChamp] = '';
      erreur.textContent = '';
      rendre(libre);
      if (!champ.disabled) champ.focus({ preventScroll: true });
    });

    rendre();
    if (!mesMots().length && !champ.disabled) {
      setTimeout(function () { if (racine.isConnected) champ.focus({ preventScroll: true }); }, 60);
    }
    return function quitter() { racine.remove(); };
  }

  /* ---------- conducteur ---------- */

  var RESTE_MAX = 400, DELAI_TRI = 60000, CHAMPS_LISTES = 10;

  /* Les mots sans champ : ceux que Claude peut ranger. */
  function aRanger(ctx, agr) {
    if (!dico()) return [];
    var p = parChamps(agr.mots, ctx.etat);
    return p.autres ? p.autres.mots : [];
  }

  function exemples(c) {
    return c.mots.split(',').map(function (m) { return m.trim(); }).filter(function (m) { return !/[*~]/.test(m); }).slice(0, 8);
  }

  /* La réponse de Claude est une donnée non sûre : des mots envoyés, des
     champs connus, rien d'autre ; le tout borné. Renvoie { cle: idChamp }. */
  function trierReponse(rep, envoyes) {
    var out = {}, d = dico();
    if (!rep || typeof rep !== 'object' || !d) return out;
    envoyes.forEach(function (m) {
      if (!a(rep, m.label)) return;
      var id = rep[m.label];
      if (typeof id === 'string' && d.champ(id)) out[m.cle] = id;
    });
    return out;
  }
  function fusionnerRangement(ancien, neuf, agr) {
    var out = {}, taille = 2, octets = new TextEncoder();
    agr.mots.forEach(function (m) {
      var id = a(neuf, m.cle) ? neuf[m.cle] : (ancien && a(ancien, m.cle) ? ancien[m.cle] : null);
      if (!id || !dico().champ(id)) return;
      taille += octets.encode(JSON.stringify(m.cle)).length + id.length + 4;
      if (taille < MAX_RANGEMENT) out[m.cle] = id;
    });
    return out;
  }

  function conducteur(el, ctx) {
    var racine = h('div', 's-nuage s-nuage-cond');
    var compte = h('p', 's-nuage-cond-compte');
    racine.appendChild(compte);

    /* masquer un mot */
    var outils = h('div', 's-nuage-cond-outils s-pas-projete');
    var cherche = h('input', 's-nuage-cond-cherche');
    cherche.type = 'search';
    cherche.placeholder = 'Trouver un mot à masquer';
    cherche.setAttribute('aria-label', 'Trouver un mot à masquer');
    var tri = h('button', 's-nuage-cond-btn', 'Derniers arrivés');
    tri.type = 'button';
    tri.setAttribute('aria-pressed', 'false');
    outils.appendChild(cherche);
    outils.appendChild(tri);
    racine.appendChild(outils);
    var liste = h('ul', 's-nuage-cond-liste');
    racine.appendChild(liste);
    racine.appendChild(h('p', 's-nuage-cond-note s-pas-projete', 'Un clic masque ou rétablit un mot sur l’écran.'));

    /* les champs lexicaux, et ce qui n'a pas trouvé de champ */
    var blocChamps = h('div', 's-nuage-cond-champs');
    var listeChamps = h('ul', 's-nuage-cond-liste s-nuage-cond-ilots');
    var ligne = h('div', 's-nuage-cond-outils s-pas-projete');
    var ranger = h('button', 's-nuage-cond-btn');
    ranger.type = 'button';
    var defaire = h('button', 's-nuage-cond-btn', 'Annuler le rangement');
    defaire.type = 'button';
    var dit = h('span', 's-nuage-cond-dit');
    dit.setAttribute('role', 'status');
    ligne.appendChild(ranger); ligne.appendChild(defaire); ligne.appendChild(dit);
    blocChamps.appendChild(h('p', 's-nuage-cond-sous', 'Champs lexicaux'));
    blocChamps.appendChild(ligne);
    blocChamps.appendChild(listeChamps);
    racine.appendChild(blocChamps);
    el.appendChild(racine);

    var recents = false, enCours = false, vivant = true, sig = '';

    function basculer(cle) {
      var l = Array.isArray(ctx.etat && ctx.etat.masques) ? ctx.etat.masques.slice() : [];
      var i = l.indexOf(cle);
      if (i >= 0) l.splice(i, 1); else l.push(cle);
      ctx.poser({ masques: l });
      rafraichir();
    }
    liste.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (b) basculer(b.dataset.cle);
    });
    cherche.addEventListener('input', function () { rafraichir(); });
    cherche.addEventListener('keydown', function (e) { if (e.key === 'Escape') { cherche.value = ''; cherche.blur(); rafraichir(); } });
    tri.addEventListener('click', function () {
      recents = !recents;
      tri.setAttribute('aria-pressed', recents ? 'true' : 'false');
      liste.scrollTop = 0;
      rafraichir();
    });

    function remplir(agr) {
      var q = cleDe(normaliser(cherche.value)), l = agr.mots.slice();
      if (q) l = l.filter(function (m) { return m.cle.indexOf(q) >= 0; });
      if (recents) l.sort(function (x, y) { return y.t - x.t || (x.cle < y.cle ? -1 : 1); });
      var s = JSON.stringify(l.map(function (m) { return [m.cle, m.label, m.n, m.masque]; }));
      if (s === sig) return;
      sig = s;
      var y = liste.scrollTop, actif = document.activeElement && liste.contains(document.activeElement) ? document.activeElement.dataset.cle : null;
      liste.textContent = '';
      if (!l.length) { liste.appendChild(h('li', 's-nuage-cond-vide', q ? 'Aucun mot trouvé' : 'Aucun mot pour l’instant')); return; }
      l.forEach(function (m) {
        var li = h('li'), b = h('button', 's-nuage-cond-mot');
        b.type = 'button';
        b.dataset.cle = m.cle;
        b.setAttribute('aria-pressed', m.masque ? 'true' : 'false');
        b.title = m.masque ? 'Masqué : cliquer pour rétablir' : 'Cliquer pour masquer';
        b.appendChild(h('span', 's-nuage-cond-label', m.label));
        b.appendChild(h('span', 's-nuage-cond-n', String(m.n)));
        li.appendChild(b);
        liste.appendChild(li);
        if (m.cle === actif) b.focus({ preventScroll: true });
      });
      liste.scrollTop = y;
    }

    function remplirChamps(agr) {
      blocChamps.hidden = !dico();
      if (!dico()) return;
      var p = parChamps(agr.mots, ctx.etat), reste = p.autres ? p.autres.mots : [];
      listeChamps.textContent = '';
      p.champs.slice(0, CHAMPS_LISTES).forEach(function (x) {
        var li = h('li', 's-nuage-cond-champ');
        li.appendChild(h('span', null, x.champ.icone + ' ' + x.champ.nom));
        li.appendChild(h('b', 's-nuage-cond-n', String(x.n)));
        var suite = null;
        (window.Seance.toutesEtapes() || []).forEach(function (e) { if (e.id === x.champ.lien) suite = e; });
        if (suite) li.appendChild(h('span', 's-nuage-cond-lien', '→ ' + suite.titre));
        li.title = x.mots.map(function (m) { return m.label; }).join(', ');
        listeChamps.appendChild(li);
      });
      if (p.champs.length > CHAMPS_LISTES) listeChamps.appendChild(h('li', 's-nuage-cond-champ', '+ ' + pluriel(p.champs.length - CHAMPS_LISTES, 'champ')));
      ranger.disabled = enCours || !reste.length;
      ranger.textContent = enCours ? 'Claude range…' : (reste.length ? 'Claude range le reste (' + pluriel(reste.length, 'mot') + ')' : 'Tous les mots ont un champ');
      ranger.title = reste.map(function (m) { return m.label; }).slice(0, 60).join(', ');
      defaire.hidden = !Object.keys((ctx.etat && ctx.etat.rangement) || {}).length;
    }

    ranger.addEventListener('click', function () {
      var T = window.SeanceTri, agr = agreger(lireReponses(ctx), masquesDe(ctx));
      var envoyes = aRanger(ctx, agr).slice(0, RESTE_MAX);
      if (enCours || !envoyes.length) return;
      if (!T || typeof T.trier !== 'function') {
        dit.textContent = 'Claude n’est pas branché ici : ces mots restent dans « Autres ».';
        return;
      }
      enCours = true; dit.textContent = ''; rafraichir();
      var minuterie;
      var limite = new Promise(function (ok, non) { minuterie = setTimeout(function () { non(new Error('Claude ne répond pas.')); }, DELAI_TRI); });
      var tri1 = new Promise(function (ok) {
        ok(T.trier(envoyes.map(function (m) { return m.label; }), dico().champs.map(function (c) { return { id: c.id, nom: c.nom, exemples: exemples(c) }; })));
      });
      Promise.race([tri1, limite]).then(function (rep) {
        if (!vivant) return;
        var neuf = trierReponse(rep, envoyes), n = Object.keys(neuf).length;
        if (n) ctx.poser({ rangement: fusionnerRangement(ctx.etat && ctx.etat.rangement, neuf, agreger(lireReponses(ctx))) });
        dit.textContent = n ? pluriel(n, 'mot') + (n > 1 ? ' rangés' : ' rangé') + ' sur ' + envoyes.length + '.' : 'Claude n’a trouvé de champ pour aucun de ces mots.';
      }).catch(function (e) {
        if (vivant) dit.textContent = (e && e.message ? String(e.message).slice(0, 160) : 'Claude ne répond pas.') + ' Les mots restent dans « Autres ».';
      }).then(function () { clearTimeout(minuterie); enCours = false; if (vivant) rafraichir(); });
    });
    defaire.addEventListener('click', function () { ctx.poser({ rangement: {} }); dit.textContent = ''; rafraichir(); });

    function rafraichir() {
      var agr = agreger(lireReponses(ctx), masquesDe(ctx));
      var nm = agr.mots.filter(function (m) { return m.masque; }).length;
      compte.textContent = '';
      compte.appendChild(h('b', '', String(agr.total)));
      compte.appendChild(document.createTextNode((agr.total > 1 ? ' mots' : ' mot') + ' · ' + pluriel(agr.gens, 'personne') +
        ' · ' + agr.mots.length + (agr.mots.length > 1 ? ' différents' : ' différent')));
      if (agr.filtres) {
        compte.appendChild(h('span', 's-nuage-cond-filtres s-pas-projete', ' · ' + agr.filtres + (agr.filtres > 1 ? ' grossièretés retirées' : ' grossièreté retirée')));
      }
      if (nm) compte.appendChild(h('span', 's-pas-projete', ' · ' + nm + (nm > 1 ? ' masqués' : ' masqué')));
      remplir(agr);
      remplirChamps(agr);
    }

    var arreter = surveiller(el, ctx, rafraichir);
    rafraichir();
    return function quitter() { vivant = false; arreter(); racine.remove(); };
  }

  /* ---------- simulation : 1 à 4 mots par personne ---------- */

  /* Des réponses plausibles : quelques mots que beaucoup donnent, une longue
     traîne, des fautes et des accents oubliés, deux ou trois mots sans champ. */
  var SIMU = ('triche 12|outil 10|chatgpt 9|gain de temps 9|curiosité 7|aide 7|avenir 6|peur 6|danger 5|' +
    'esprit critique 5|inquiétude 4|plagiat 4|créativité 4|outils 4|robot 3|progrès 3|révolution 3|paresse 3|' +
    'environnement 3|copier-coller 3|efficacité 3|je ne sais pas 3|élèves 3|données personnelles 3|éthique 3|' +
    'Triche ! 2|chat gpt 2|rapidité 2|intelligence 2|erreurs 2|hallucinations 2|énergie 2|écologie 2|mystère 2|magie 2|' +
    'fascinant 2|vigilance 2|méfiance 2|assistant 2|à tester 2|remplacement 2|différenciation 2|inégalités 2|' +
    'dépendance 2|formation 2|incontournable 2|humain 2|terminator 2|fake news 2|temps 2|' +
    'corection de copies 1|correction 1|preparer mes cours 1|pédagogie 1|inclusion 1|élèves dys 1|évaluation 1|appréciations 1|' +
    'mails aux parents 1|vie scolaire 1|paperasse 1|emplois du temps 1|apprentissage 1|apprendre autrement 1|révisions 1|' +
    'devoirs maison 1|fraude 1|tricherie 1|angoisse 1|flippant 1|stress 1|big brother 1|vie privee 1|rgpd 1|surveillance 1|' +
    'eau 1|pollution 1|gourmand en énergie 1|impact écologique 1|gafam 1|argent 1|pouvoir 1|souveraineté 1|' +
    'chomage 1|fin du métier 1|métier 1|biais 1|stéréotypes 1|pensée unique 1|désinformation 1|deepfake 1|manipulation 1|' +
    'pas fiable 1|n’importe quoi 1|vérifier 1|prudence 1|recul 1|discernement 1|fracture numérique 1|accès 1|' +
    'algorithme 1|algorythme 1|prompt 1|code 1|technologie 1|statistiques 1|gemini 1|mistral 1|claude 1|copilot 1|' +
    'images 1|deepfakes 1|musique 1|traduction 1|résumé 1|textes 1|wikipédia 1|moteur de recherche 1|sources 1|' +
    'inteligence 1|curiosite 1|inovation 1|matrix 1|science-fiction 1|skynet 1|dystopie 1|génial 1|bluffant 1|opportunité 1|' +
    'possibilités 1|envie d’essayer 1|découverte 1|flou 1|boîte noire 1|compliqué 1|dépassée 1|marre 1|effet de mode 1|' +
    'trop vite 1|saturation 1|bouleversement 1|tsunami 1|vertige 1|facilité 1|flemme 1|écrans 1|abrutissement 1|' +
    'solitude 1|déshumanisation 1|relation humaine 1|sans âme 1|droit d’auteur 1|charte 1|règles 1|responsabilité 1|' +
    'inévitable 1|s’adapter 1|apprivoiser 1|mode d’emploi 1|tuteur 1|béquille 1|partenaire 1|couteau suisse 1|idées 1|' +
    'inspiration 1|médecine 1|jeunes 1|perte d’autonomie 1|calculatrice 1|pandore 1|raclette 1|poubelle 1|hasard 1|vendredi 1')
    .split('|').map(function (x) { var i = x.lastIndexOf(' '); return [x.slice(0, i), Number(x.slice(i + 1))]; });

  function tirer(liste, alea) {
    var tot = liste.reduce(function (s, x) { return s + x[1]; }, 0), r = alea() * tot;
    for (var i = 0; i < liste.length; i++) { r -= liste[i][1]; if (r < 0) return liste[i][0]; }
    return liste[liste.length - 1][0];
  }

  function simuler(p, ctx) {
    var alea = (p && typeof p.alea === 'function') ? p.alea : Math.random;
    var x = alea(), voulus = x < 0.35 ? 1 : (x < 0.68 ? 2 : (x < 0.88 ? 3 : 4));
    voulus = Math.min(voulus, maxMots(ctx));
    var d = 1500 + Math.floor(alea() * 22000), out = [], vus = {};
    for (var essai = 0; out.length < voulus && essai < 24; essai++) {
      var mot = normaliser(tirer(SIMU, alea)), c = cleDe(mot);
      if (!c || a(vus, c)) continue;
      vus[c] = true;
      out.push(['mot' + (out.length + 1), mot, d]);
      d += 2500 + Math.floor(alea() * 6000);
    }
    return out;
  }

  window.Seance.enregistrer('nuage', {
    projeter: projeter,
    participer: participer,
    conducteur: conducteur,
    simuler: simuler
  });

  /* Pour la météo (les vues) et pour les essais. */
  window.SeanceNuage = { VUES: VUES, lireVue: lireVue, normaliser: normaliser, cleDe: cleDe, grossier: grossier, agreger: agreger, CLES: CLES_LUES };
})();
