/* ============================================================
 *  etapes/meteo.js — « La météo de la salle » (séance du 18/12)
 *
 *  L'AMPHI (options.plan, tout se règle là ; défauts = CONTRAT.md § 3) :
 *    plan: { blocs: [ { id: 'g', places: 4 }, { id: 'c', places: 12 }, { id: 'd', places: 4 } ],
 *            niveaux: 15, zone: { places: 4, niveaux: 3 }, scene: 'bas',
 *            inclinaison: 0, profondeur: 1 }
 *    - les blocs, de gauche à droite, face à l'écran ; un bloc peut avoir
 *      ses propres niveaux ({ id, places, niveaux }) et un nom ({ nom }) ;
 *    - la scène et l'écran sont EN BAS, les niveaux montent ;
 *    - chaque bloc est découpé en zones d'environ zone.places places sur
 *      zone.niveaux niveaux (4 places → 1 zone, 12 → 3, 15 rangs → 5) ;
 *    - profondeur : celle d'un rang, en largeurs de place (dessin) ;
 *    - inclinaison : les blocs latéraux tournés vers la scène (degrés,
 *      0 = droits).
 *
 *  Tablette : 1) « Où êtes-vous dans l'amphi ? » on touche sa zone (ou
 *  « Je reste furtif ») ; 2) sa météo (six boutons, on peut changer
 *  d'avis) ; puis le noyau enchaîne sur le nuage (ctx.enchainer()).
 *    clés : 'place' = { b: id du bloc, x: zone depuis la gauche, y: zone
 *           depuis le bas (0 = devant, près de la scène) } ou null
 *           'meteo' = 'soleil' | 'eclaircies' | 'nuageux' | 'averses' |
 *                     'orage' | 'arcenciel'
 *
 *  Projection, quatre vues (ctx.etat.vue ; touches) :
 *    carte      C ou L  l'amphi vu de haut, zones teintées, un émoji par personne ;
 *                       à gauche, « Les Furtifs » : ceux qui n'ont pas dit leur place
 *    regrouper  R       les émojis s'empilent par type (l'arc-en-ciel avec
 *                       les éclaircies : il compte comme elles)
 *    melanger   M       tous les émojis flottent ensemble, mêlés
 *    bulletin   B       un titre de présentateur, calculé sur les données
 *  Le nuage de mots est porté par cette étape (même écran) ; ses vues
 *  (état de l'étape du nuage ; touches) : P principaux · T tous · X champs.
 *  L'écran (ctx.etat.ecran ; touches 1, 2, 3, 0) :
 *    meteo 1 · partage 2 (météo à gauche, nuage à droite) · nuage 3 ·
 *    auto 0 (défaut : météo seule, puis partagé dès qu'un mot arrive).
 *
 *  Le fil (→) : carte, regrouper, bulletin, puis le nuage en plein écran,
 *  puis l'étape suivante. « Mélanger » est hors du fil. Choisir une vue de la
 *  météo depuis le nuage plein écran ramène la météo.
 *
 *  Animation : des transform sur des éléments posés une fois (fluide à
 *  200 icônes) ; tout est coupé si prefers-reduced-motion.
 *  Contrat : CONTRAT.md § 3-4.
 * ============================================================ */
(function () {
  'use strict';
  var S = window.Seance;
  if (!S || typeof S.enregistrer !== 'function') return;

  /* ---------- les six météos ---------- */
  // score : de 1 (orage) à 5 (grand soleil). L'arc-en-ciel compte comme
  // des éclaircies (groupe, score, teinte) : demande de Loïc du 14/12.
  var METEOS = [
    { id: 'soleil',     e: '☀️', nom: 'Grand soleil', score: 5, groupe: 'soleil',     ciel: 'grand soleil', tendance: 'grand soleil' },
    { id: 'eclaircies', e: '🌤️', nom: 'Éclaircies',   score: 4, groupe: 'eclaircies', ciel: 'éclaircies',   tendance: 'éclaircies' },
    { id: 'nuageux',    e: '☁️', nom: 'Nuageux',      score: 3, groupe: 'nuageux',    ciel: 'nuages',       tendance: 'nuageux' },
    { id: 'averses',    e: '🌧️', nom: 'Averses',      score: 2, groupe: 'averses',    ciel: 'averses',      tendance: 'averses' },
    { id: 'orage',      e: '⛈️', nom: 'Orageux',      score: 1, groupe: 'orage',      ciel: 'orages',       tendance: 'orageux' },
    { id: 'arcenciel',  e: '🌈', nom: 'Arc-en-ciel', sous: 'après la pluie', score: 4, groupe: 'eclaircies', ciel: 'éclaircies', tendance: 'éclaircies' }
  ];
  var PAR_ID = {};
  METEOS.forEach(function (m, i) { m.rang = i; PAR_ID[m.id] = m; });
  var GROUPES = ['soleil', 'eclaircies', 'nuageux', 'averses', 'orage'];

  var VUES = ['carte', 'regrouper', 'melanger', 'bulletin'];
  var TOUCHES_VUE = { c: 'carte', l: 'carte', r: 'regrouper', m: 'melanger', b: 'bulletin' };
  var FIL = ['carte', 'regrouper', 'bulletin'];   // → ; puis le nuage en plein écran
  var TOUCHES_NUAGE = { p: 'principaux', t: 'tous', x: 'champs' };
  var ECRANS = ['meteo', 'partage', 'nuage'];
  var TOUCHES_ECRAN = { '1': 'meteo', '2': 'partage', '3': 'nuage', '0': 'auto' };

  /* ---------- outils ---------- */
  function borne(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function entier(x) { var n = parseInt(x, 10); return isFinite(n) ? n : 0; }
  function cree(tag, cls, texte) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texte != null) n.textContent = texte;
    return n;
  }
  function hache(s) {
    var h = 2166136261;
    s = String(s);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  // un nombre de [0, 1[ fixé par (texte, k) : le léger désordre ne bouge pas d'un rendu à l'autre
  function fixe(s, k) {
    var x = hache(s + '#' + k);
    x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d);
    x ^= x >>> 12; x = Math.imul(x, 0x297a2d39);
    x ^= x >>> 15;
    return (x >>> 0) / 4294967296;
  }
  function majuscule(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function pluriel(n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); }
  function vivant(n) { return n && n.isConnected; }
  function px(x) { return x.toFixed(1) + 'px'; }
  function pc(x) { return (x * 100).toFixed(3) + '%'; }
  function champSaisie(cible) {
    return cible && (/^(INPUT|TEXTAREA|SELECT)$/.test(cible.tagName) || cible.isContentEditable);
  }

  /* ============================================================
   *  LE PLAN DE L'AMPHI
   *  Unités : la largeur d'une place ; un niveau a une profondeur K.
   *  Repère : x vers la droite, y vers le bas ; le bord avant des blocs
   *  (côté scène) est en y = 0, les niveaux montent vers y < 0.
   * ============================================================ */
  var K = 1;         // profondeur d'un rang, en largeurs de place ; réglée par plan.profondeur
  var ALLEE = 1.3;   // largeur d'une allée
  var NOMS_BLOCS = { g: 'gauche', c: 'centre', d: 'droite' };
  var HAUTEURS = ['en bas', 'au milieu', 'en haut'];

  // total réparti en n parts entières presque égales
  function parts(total, n) {
    var out = [], avant = 0;
    for (var i = 1; i <= n; i++) { var c = Math.round(i * total / n); out.push(c - avant); avant = c; }
    return out;
  }
  function cumul(l) { var out = [], a = 0; l.forEach(function (x) { out.push(a); a += x; }); return out; }

  function lirePlan(etape) {
    var o = (etape && etape.options && etape.options.plan) || {};
    var src = Array.isArray(o.blocs) && o.blocs.length ? o.blocs.slice(0, 6)
      : [{ id: 'g', places: 4 }, { id: 'c', places: 12 }, { id: 'd', places: 4 }];
    K = borne(Number(o.profondeur) || 1, 0.5, 3);
    var niveaux = borne(entier(o.niveaux) || 15, 1, 20);
    var z = (o.zone && typeof o.zone === 'object') ? o.zone : {};
    var zp = borne(entier(z.places) || 4, 1, 40), zn = borne(entier(z.niveaux) || 3, 1, 20);
    var incl = o.inclinaison == null ? 0 : borne(Number(o.inclinaison) || 0, 0, 20);
    var n = src.length, blocs = [], parId = {}, x = 0, nZones = 0, places = 0;
    src.forEach(function (b, i) {
      b = b || {};
      var id = String(b.id || ('b' + (i + 1))).slice(0, 12);
      if (parId[id]) id = id + '-' + i;
      var pl = borne(entier(b.places) || 1, 1, 60);
      var niv = borne(entier(b.niveaux) || niveaux, 1, 20);
      var bloc = {
        id: id, i: i, places: pl, niveaux: niv, x0: x,
        nx: borne(Math.round(pl / zp) || 1, 1, pl),
        ny: borne(Math.round(niv / zn) || 1, 1, niv),
        nom: b.nom ? String(b.nom) : (NOMS_BLOCS[id] || (n === 1 ? 'centre' : 'bloc ' + (i + 1)))
      };
      blocs.push(bloc); parId[id] = bloc;
      x += pl + ALLEE; nZones += bloc.nx * bloc.ny; places += pl * niv;
    });
    var largeur = x - ALLEE, milieu = largeur / 2;
    blocs.forEach(function (b) {
      var c = b.x0 + b.places / 2;
      b.cote = Math.abs(c - milieu) < 0.6 ? 0 : (c < milieu ? -1 : 1);
      if (n >= 3) b.angle = b.i === 0 ? -incl : (b.i === n - 1 ? incl : 0);
      else if (n === 2) b.angle = b.i === 0 ? -incl / 2 : incl / 2;
      else b.angle = 0;
      b.sx = parts(b.places, b.nx);
      if (b.cote > 0) b.sx.reverse();     // symétrie gauche / droite
      b.sy = parts(b.niveaux, b.ny);       // y = 0 : devant
      b.cx = cumul(b.sx); b.cy = cumul(b.sy);
      // le pivot : le coin avant, côté allée centrale
      b.pivot = b.angle < 0 ? { x: b.x0 + b.places, y: 0 } : { x: b.x0, y: 0 };
    });
    return { blocs: blocs, parId: parId, largeur: largeur, milieu: milieu, nZones: nZones, places: places };
  }

  function tourner(p, pivot, deg) {
    if (!deg) return { x: p.x, y: p.y };
    var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    var dx = p.x - pivot.x, dy = p.y - pivot.y;
    return { x: pivot.x + dx * c - dy * s, y: pivot.y + dx * s + dy * c };
  }
  // lx : en places depuis le bord gauche du bloc ; ly : en niveaux depuis l'avant
  function pointBloc(b, lx, ly) { return tourner({ x: b.x0 + lx, y: -ly * K }, b.pivot, b.angle); }
  function blocCentral(plan) {
    var best = plan.blocs[0];
    plan.blocs.forEach(function (b) {
      if (Math.abs(b.x0 + b.places / 2 - plan.milieu) < Math.abs(best.x0 + best.places / 2 - plan.milieu)) best = b;
    });
    return best;
  }

  // la boîte englobante de l'amphi (blocs tournés, noms, estrade), en unités
  function geoUnites(plan) {
    var pts = [];
    plan.blocs.forEach(function (b) {
      [[0, 0], [b.places, 0], [0, b.niveaux], [b.places, b.niveaux], [0, -0.8], [b.places, -0.8]]
        .forEach(function (q) { pts.push(pointBloc(b, q[0], q[1])); });
    });
    var c = blocCentral(plan);
    var scene = { x0: c.x0 - 0.4, x1: c.x0 + c.places + 0.4, y0: 0.6, y1: 1.65 };
    pts.push({ x: scene.x0, y: scene.y1 }, { x: scene.x1, y: scene.y1 });
    var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    pts.forEach(function (p) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); });
    x0 -= 0.15; x1 += 0.15; y0 -= 0.15;
    return { x0: x0, y0: y0, w: x1 - x0, h: y1 - y0, scene: scene };
  }

  function lirePlace(v, plan) {
    if (!v || typeof v !== 'object') return null;
    var b = plan.parId[String(v.b)];
    if (!b) return null;
    var x = Number(v.x), y = Number(v.y);
    if (!isFinite(x) || !isFinite(y)) return null;
    return { b: b.id, x: borne(Math.round(x), 0, b.nx - 1), y: borne(Math.round(y), 0, b.ny - 1) };
  }
  // 0 en bas, 1 au milieu, 2 en haut (le centre de la zone, en tiers de l'amphi)
  function hauteurDe(b, y) {
    var f = (b.cy[y] + b.sy[y] / 2) / b.niveaux;
    return f < 1 / 3 ? 0 : (f > 2 / 3 ? 2 : 1);
  }
  function decrire(place, plan) {
    var b = place && plan.parId[place.b];
    if (!b) return 'Mode furtif';
    return majuscule(b.nom) + ' · ' + HAUTEURS[hauteurDe(b, place.y)];
  }

  /* ---------- l'état partagé ---------- */
  function lireVue(ctx) {
    var m = ctx.etat.vue;
    return VUES.indexOf(m) >= 0 ? m : 'carte';
  }
  function lireEcranChoisi(ctx) {
    var e = ctx.etat.ecran;
    return ECRANS.indexOf(e) >= 0 ? e : 'auto';
  }
  // une vue de la météo : elle doit se voir, le nuage plein écran laisse la place
  function poserVue(ctx, m) {
    var patch = { vue: m };
    if (lireEcranChoisi(ctx) === 'nuage') patch.ecran = ecranAvant(ctx);
    ctx.poser(patch);
  }
  // avant : l'écran à retrouver quand on quitte le nuage plein écran
  function poserEcran(ctx, e) {
    var choisi = lireEcranChoisi(ctx);
    ctx.poser(e === 'nuage' && choisi !== 'nuage' ? { ecran: e, avant: choisi } : { ecran: e });
  }
  function ecranAvant(ctx) {
    var e = ctx.etat.avant;
    return e === 'meteo' || e === 'partage' ? e : 'auto';
  }
  // une vue du nuage : elle doit se voir ; « tous les mots » veut tout l'écran
  function poserVueNuage(ctx, ctxNuage, v) {
    if (!ctxNuage) return;
    ctxNuage.poser({ vue: v });
    if (v === 'tous' || ecranEffectif(ctx) === 'meteo') poserEcran(ctx, 'nuage');
  }
  // le clavier, le même sur la projection et le conducteur
  function clavierMeteo(ctx, ctxNuage) {
    return function (e) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || champSaisie(e.target)) return;
      var k = String(e.key).toLowerCase();
      if (TOUCHES_VUE[k]) poserVue(ctx, TOUCHES_VUE[k]);
      else if (TOUCHES_ECRAN[k]) poserEcran(ctx, TOUCHES_ECRAN[k]);
      else if (TOUCHES_NUAGE[k]) poserVueNuage(ctx, ctxNuage(), TOUCHES_NUAGE[k]);
      else return;
      e.preventDefault();
    };
  }
  function idNuage(ctx) {
    var o = ctx && ctx.etape && ctx.etape.options;
    return (o && o.nuage) || (ctx && ctx.etape && ctx.etape.enchainer) || 'nuage';
  }
  // les mots du nuage enchaîné (clés mot, mot1…) : de quoi passer l'écran en partagé
  function motsNuage(ctx) {
    var t = {}, n = 0, gens = {};
    try { t = ctx.toutes(idNuage(ctx)) || {}; } catch (e) { t = {}; }
    Object.keys(t).forEach(function (k) {
      if (!/^mot\d*$/.test(k)) return;
      (t[k] || []).forEach(function (r) {
        if (r && typeof r.v === 'string' && r.v.trim()) { n++; gens[r.p] = 1; }
      });
    });
    return { mots: n, gens: Object.keys(gens).length };
  }
  function ecranEffectif(ctx) {
    var e = lireEcranChoisi(ctx);
    if (e !== 'auto') return e;
    return motsNuage(ctx).mots > 0 ? 'partage' : 'meteo';
  }

  /* une ligne par participant : {p, place|null, aPlace, meteo|null, t} */
  function lireDonnees(ctx, plan) {
    var parP = {};
    (ctx.reponses('place') || []).forEach(function (x) {
      parP[x.p] = { p: x.p, place: lirePlace(x.v, plan), aPlace: true, meteo: null, t: x.t || 0 };
    });
    (ctx.reponses('meteo') || []).forEach(function (x) {
      var d = parP[x.p] || (parP[x.p] = { p: x.p, place: null, aPlace: false, meteo: null, t: x.t || 0 });
      if (PAR_ID[x.v]) d.meteo = x.v;
      if (!d.t || (x.t && x.t < d.t)) d.t = x.t || d.t;
    });
    return Object.keys(parP).map(function (k) { return parP[k]; })
      .sort(function (a, b) { return (a.t - b.t) || (a.p < b.p ? -1 : 1); });
  }

  function statistiques(ids) {
    var compte = {}, groupes = {}, somme = 0, n = 0;
    ids.forEach(function (id) {
      var m = PAR_ID[id];
      if (!m) return;
      compte[id] = (compte[id] || 0) + 1;
      groupes[m.groupe] = (groupes[m.groupe] || 0) + 1;
      somme += m.score; n++;
    });
    var dominant = null;
    GROUPES.forEach(function (g) {
      var k = groupes[g] || 0;
      if (!k) return;
      if (!dominant || k > groupes[dominant] || (k === groupes[dominant] && PAR_ID[g].score > PAR_ID[dominant].score)) dominant = g;
    });
    return { n: n, moy: n ? somme / n : null, dominant: dominant, compte: compte, groupes: groupes };
  }

  // du marine d'orage (1) au jaune de la charte (5), en passant par le gris et le saumon
  var PALIERS = [[98, 106, 154], [96, 146, 158], [176, 182, 204], [246, 178, 132], [255, 206, 68]];
  function teinte(moy, alpha) {
    var x = borne(moy, 1, 5) - 1, i = Math.min(3, Math.floor(x)), f = x - i;
    var a = PALIERS[i], b = PALIERS[i + 1];
    return 'rgba(' + [0, 1, 2].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * f); }).join(',') + ',' + alpha + ')';
  }
  function cielDe(moy) {
    if (moy >= 4.4) return PAR_ID.soleil.ciel;
    if (moy >= 3.6) return PAR_ID.eclaircies.ciel;
    if (moy >= 2.7) return PAR_ID.nuageux.ciel;
    if (moy >= 1.8) return PAR_ID.averses.ciel;
    return PAR_ID.orage.ciel;
  }

  /* ---------- le bulletin (règles et phrases) ---------- */
  function bulletin(donnees, plan) {
    var avecMeteo = donnees.filter(function (d) { return d.meteo; });
    var tout = statistiques(avecMeteo.map(function (d) { return d.meteo; }));
    var res = { titre: '', tendance: null, phrases: [], n: tout.n };
    if (tout.n < 3) { res.titre = 'Premiers relevés en cours'; return res; }
    res.tendance = PAR_ID[tout.dominant];

    // des régions : (en bas, au milieu, en haut) × chaque bloc
    var places = avecMeteo.filter(function (d) { return d.place; });
    var reg = {}, bandes = [[], [], []];
    places.forEach(function (d) {
      var b = plan.parId[d.place.b];
      var h = hauteurDe(b, d.place.y), k = h + '-' + b.id;
      (reg[k] = reg[k] || { h: h, b: b, ids: [] }).ids.push(d.meteo);
      bandes[h].push(d.meteo);
    });
    var seuil = Math.max(2, Math.ceil(places.length * 0.05));
    var regions = Object.keys(reg).map(function (k) {
      var s = statistiques(reg[k].ids);
      return { h: reg[k].h, b: reg[k].b, n: s.n, moy: s.moy };
    }).filter(function (x) { return x.n >= seuil; });
    var moyBandes = bandes.map(function (l) { var s = statistiques(l); return s.n >= seuil ? s.moy : null; });

    function cote(b) { return b.cote < 0 ? 'à gauche' : (b.cote > 0 ? 'à droite' : 'au centre'); }
    function ou(x) {
      // si le reste de la même hauteur a le même temps, on ne nomme que la hauteur
      var memes = regions.filter(function (y) { return y.h === x.h && y.b !== x.b; });
      if (memes.length && memes.every(function (y) { return Math.abs(y.moy - x.moy) < 0.35; })) return HAUTEURS[x.h];
      if (x.h === 1 && x.b.cote === 0) return 'au cœur de l’amphi';
      return HAUTEURS[x.h] + ' ' + cote(x.b);
    }
    var titre = '';
    if (regions.length >= 2) {
      var tri = regions.slice().sort(function (a, b) { return b.moy - a.moy; });
      var haut = tri[0], bas = tri[tri.length - 1];
      var cielHaut = cielDe(haut.moy), cielBas = cielDe(bas.moy);
      if (haut.moy - bas.moy >= 0.6 && cielHaut !== cielBas && ou(haut) !== ou(bas)) {
        titre = majuscule(cielHaut) + ' ' + ou(haut) + ', ' + cielBas + ' ' + ou(bas);
      }
    }
    if (!titre) titre = majuscule(cielDe(tout.moy)) + ' sur tout l’amphi';
    res.titre = titre;

    var c = tout.compte, n = tout.n, ph = [];
    var enBas = moyBandes[0], enHaut = moyBandes[2];
    if (enBas != null && enHaut != null && enBas - enHaut >= 0.4) ph.push('Plus couvert en haut. Les nuages aiment les derniers rangs.');
    else if (enBas != null && enHaut != null && enHaut - enBas >= 0.4) ph.push('Plus de soleil en haut qu’en bas. Tiens, tiens.');
    if (c.orage) ph.push(c.orage > 1 ? '⛈️ Orages isolés : on avance doucement, promis.' : '⛈️ Un orage isolé : on avance doucement, promis.');
    if (c.arcenciel) ph.push(c.arcenciel > 1 ? '🌈 Des arcs-en-ciel : la pluie est derrière vous.' : '🌈 Un arc-en-ciel : la pluie est derrière vous.');
    if ((c.soleil || 0) >= n * 0.35) ph.push('☀️ Indice UV élevé : pensez à vous hydrater.');
    else if (((c.averses || 0) + (c.orage || 0)) >= n * 0.35) ph.push('☂️ Ciel chargé : on ouvre le parapluie ensemble.');
    var sansPlace = avecMeteo.length - places.length;
    if (sansPlace >= 2) ph.push('📍 ' + sansPlace + ' Furtifs : leur météo compte aussi.');
    if (ph.length < 2) ph.push(tout.moy >= 3.6 ? 'Prévision : ça devrait tenir jusqu’à la fin.' : 'Prévision : amélioration attendue d’ici la fin.');
    res.phrases = ph.slice(0, 3);
    return res;
  }

  /* ============================================================
   *  TABLETTE
   * ============================================================ */
  function vueParticipant(el, ctx) {
    var plan = lirePlan(ctx.etape);
    var U = geoUnites(plan);
    var racine = cree('div', 's-meteo-tab');
    el.appendChild(racine);
    var ecran = ctx.maReponse('place') === undefined ? 'place' : 'meteo';
    var minuterie = null;

    function rendre() {
      racine.innerHTML = '';
      racine.setAttribute('data-ecran', ecran);
      if (ecran === 'place') rendrePlace(); else rendreMeteo();
    }

    function rendrePlace() {
      var maPlace = lirePlace(ctx.maReponse('place'), plan);
      racine.appendChild(cree('h2', 's-meteo-q', 'Où êtes-vous dans l’amphi ?'));
      racine.appendChild(cree('p', 's-meteo-sousq', 'Touchez votre zone.'));

      var cadre = cree('div', 's-meteo-amphi-cadre');
      var haut = cree('p', 's-meteo-haut');
      var fl = cree('span', 's-meteo-haut-fl', '↑');
      fl.setAttribute('aria-hidden', 'true');
      haut.appendChild(fl);
      haut.appendChild(document.createTextNode(' Haut de l’amphi'));
      cadre.appendChild(haut);

      var amphi = cree('div', 's-meteo-amphi');
      amphi.style.setProperty('--s-meteo-ratio', (U.w / U.h).toFixed(4));
      amphi.setAttribute('role', 'group');
      amphi.setAttribute('aria-label', 'Plan de l’amphi : l’écran en bas, les derniers rangs en haut');
      plan.blocs.forEach(function (b) {
        var g = cree('div', 's-meteo-tbloc');
        g.style.left = pc((b.x0 - U.x0) / U.w);
        g.style.width = pc(b.places / U.w);
        g.style.top = pc((-b.niveaux * K - U.y0) / U.h);
        g.style.height = pc(b.niveaux * K / U.h);
        if (b.angle) {
          g.style.transformOrigin = b.angle < 0 ? '100% 100%' : '0 100%';
          g.style.transform = 'rotate(' + b.angle + 'deg)';
        }
        g.style.gridTemplateColumns = b.sx.map(function (s) { return s + 'fr'; }).join(' ');
        g.style.gridTemplateRows = b.sy.slice().reverse().map(function (s) { return s + 'fr'; }).join(' ');
        for (var y = b.ny - 1; y >= 0; y--) {
          for (var x = 0; x < b.nx; x++) {
            var z = cree('button', 's-meteo-zone-btn');
            z.type = 'button';
            z.style.gridColumn = String(x + 1);
            z.style.gridRow = String(b.ny - y);
            z.style.setProperty('--sx', b.sx[x]);
            z.style.setProperty('--sy', b.sy[y]);
            z.dataset.b = b.id; z.dataset.x = x; z.dataset.y = y;
            z.setAttribute('aria-label', majuscule(b.nom) + ', ' + HAUTEURS[hauteurDe(b, y)] +
              ', rangs ' + (b.cy[y] + 1) + ' à ' + (b.cy[y] + b.sy[y]) + ' depuis l’écran, zone ' + (x + 1) + ' sur ' + b.nx + ' depuis la gauche');
            var choisi = !!maPlace && maPlace.b === b.id && maPlace.x === x && maPlace.y === y;
            z.setAttribute('aria-pressed', choisi ? 'true' : 'false');
            if (choisi) z.textContent = '📍';
            g.appendChild(z);
          }
        }
        if (b.cote !== 0) g.appendChild(cree('span', 's-meteo-tbloc-nom', majuscule(b.nom)));
        amphi.appendChild(g);
      });
      var sc = U.scene, estrade = cree('div', 's-meteo-testrade');
      estrade.style.left = pc((sc.x0 - U.x0) / U.w);
      estrade.style.width = pc((sc.x1 - sc.x0) / U.w);
      estrade.style.top = pc((sc.y0 - U.y0) / U.h);
      estrade.style.height = pc((sc.y1 - sc.y0) / U.h);
      estrade.appendChild(cree('span', null, 'Écran'));
      amphi.appendChild(estrade);
      amphi.addEventListener('click', function (e) {
        var z = e.target.closest('.s-meteo-zone-btn');
        if (!z) return;
        Array.prototype.forEach.call(amphi.querySelectorAll('.s-meteo-zone-btn'), function (x) {
          x.setAttribute('aria-pressed', 'false'); x.textContent = '';
        });
        z.setAttribute('aria-pressed', 'true');
        z.textContent = '📍';
        ctx.repondre('place', { b: z.dataset.b, x: Number(z.dataset.x), y: Number(z.dataset.y) });
        allerMeteo();
      });
      cadre.appendChild(amphi);
      cadre.appendChild(cree('p', 's-meteo-amphi-note', 'Gauche et droite : face à l’écran.'));
      racine.appendChild(cadre);

      var secret = cree('button', 's-meteo-secret', 'Je reste furtif');
      secret.type = 'button';
      if (ctx.maReponse('place') === null) secret.setAttribute('aria-pressed', 'true');
      secret.addEventListener('click', function () {
        secret.setAttribute('aria-pressed', 'true');
        ctx.repondre('place', null);
        allerMeteo();
      });
      racine.appendChild(secret);
    }

    function allerMeteo() {
      clearTimeout(minuterie);
      minuterie = setTimeout(function () {
        if (!vivant(racine)) return;
        ecran = 'meteo'; rendre();
        var f = racine.querySelector('.s-meteo-choix button');
        if (f) f.focus({ preventScroll: true });
      }, ctx.reduireMouvement ? 120 : 380);
    }

    function rendreMeteo() {
      var maPlace = lirePlace(ctx.maReponse('place'), plan);
      var ligne = cree('p', 's-meteo-maplace');
      ligne.appendChild(cree('span', null, '📍 ' + (maPlace ? decrire(maPlace, plan) : 'Mode furtif')));
      var changer = cree('button', 's-meteo-lien', 'Changer');
      changer.type = 'button';
      changer.addEventListener('click', function () { clearTimeout(minuterie); ecran = 'place'; rendre(); });
      ligne.appendChild(changer);
      racine.appendChild(ligne);
      racine.appendChild(cree('h2', 's-meteo-q', 'Votre météo du jour'));
      var choix = cree('div', 's-meteo-choix');
      var mien = ctx.maReponse('meteo');
      METEOS.forEach(function (m) {
        var b = cree('button', 's-meteo-choix-btn');
        b.type = 'button';
        b.dataset.meteo = m.id;
        b.setAttribute('aria-pressed', mien === m.id ? 'true' : 'false');
        var em = cree('span', 's-meteo-choix-e', m.e);
        em.setAttribute('aria-hidden', 'true');
        b.appendChild(em);
        b.appendChild(cree('span', 's-meteo-choix-nom', m.nom));
        if (m.sous) b.appendChild(cree('span', 's-meteo-choix-sous', m.sous));
        choix.appendChild(b);
      });
      var merci = cree('p', 's-meteo-merci', mien ? 'Vous pouvez changer d’avis.' : '');
      merci.setAttribute('aria-live', 'polite');
      choix.addEventListener('click', function (e) {
        var b = e.target.closest('.s-meteo-choix-btn');
        if (!b) return;
        Array.prototype.forEach.call(choix.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        ctx.repondre('meteo', b.dataset.meteo);
        merci.textContent = 'C’est noté ' + PAR_ID[b.dataset.meteo].e;
        // le noyau passe au nuage ; un court temps pour voir son choix
        clearTimeout(minuterie);
        minuterie = setTimeout(function () {
          if (vivant(racine) && typeof ctx.enchainer === 'function') ctx.enchainer();
        }, ctx.reduireMouvement ? 600 : 1300);
      });
      racine.appendChild(choix);
      racine.appendChild(merci);
    }

    rendre();
    return function quitter() { clearTimeout(minuterie); };
  }

  /* ============================================================
   *  PROJECTION
   * ============================================================ */
  var TAILLE = 64; // taille de base d'une icône (px) ; l'échelle vient du transform

  function vueProjection(el, ctx) {
    var plan = lirePlan(ctx.etape);
    var U = geoUnites(plan);
    var racine = cree('div', 's-meteo-proj');
    if (ctx.reduireMouvement) racine.classList.add('s-meteo-calme');

    var pan = cree('div', 's-meteo-pan');
    var scene = cree('div', 's-meteo-scene');
    var fond = cree('div', 's-meteo-fond');
    var carte = cree('div', 's-meteo-carte');
    var blocsDom = plan.blocs.map(function (b) {
      var n = cree('div', 's-meteo-bloc s-meteo-sans-trans');
      carte.appendChild(n);
      return n;
    });
    var zones = [];
    plan.blocs.forEach(function (b) {
      for (var y = 0; y < b.ny; y++) {
        for (var x = 0; x < b.nx; x++) {
          var z = cree('div', 's-meteo-zone s-meteo-zone-vide s-meteo-sans-trans');
          var ze = cree('span', 's-meteo-zone-e');
          z.appendChild(ze);
          carte.appendChild(z);
          zones.push({ b: b, x: x, y: y, n: z, e: ze, cle: '' });
        }
      }
    });
    var estrade = cree('div', 's-meteo-estrade s-meteo-sans-trans');
    estrade.appendChild(cree('span', null, 'Écran'));
    carte.appendChild(estrade);
    var ailleurs = cree('div', 's-meteo-ailleurs s-meteo-sans-trans');
    ailleurs.appendChild(cree('span', 's-meteo-ailleurs-titre', 'Les Furtifs'));
    carte.appendChild(ailleurs);

    var amas = cree('div', 's-meteo-amas');
    var colonnes = {};
    GROUPES.forEach(function (g) {
      var halo = cree('div', 's-meteo-halo');
      halo.dataset.meteo = g;
      var pluie = null;
      if (g === 'averses' || g === 'orage') {
        // quelques gouttes : des traits qui tombent (transform seulement)
        pluie = cree('div', 's-meteo-pluie');
        for (var k = 0; k < (g === 'orage' ? 16 : 11); k++) {
          var goutte = cree('i');
          goutte.style.left = (4 + fixe(g, k) * 92).toFixed(1) + '%';
          goutte.style.animationDelay = (-fixe(g, k + 50) * 1.4).toFixed(2) + 's';
          goutte.style.animationDuration = (0.9 + fixe(g, k + 90) * 0.6).toFixed(2) + 's';
          pluie.appendChild(goutte);
        }
      }
      var leg = cree('div', 's-meteo-leg');
      leg.dataset.meteo = g;
      var nb = cree('b', 's-meteo-leg-nb', '0');
      var pct = cree('span', 's-meteo-leg-pc', '');
      var nom = cree('span', 's-meteo-leg-nom', PAR_ID[g].nom);
      var dont = cree('span', 's-meteo-leg-dont', '');
      leg.appendChild(nb); leg.appendChild(pct); leg.appendChild(nom); leg.appendChild(dont);
      amas.appendChild(halo);
      if (pluie) amas.appendChild(pluie);
      amas.appendChild(leg);
      colonnes[g] = { halo: halo, pluie: pluie, leg: leg, nb: nb, pc: pct, dont: dont };
    });
    var icones = cree('div', 's-meteo-icones');
    icones.setAttribute('aria-hidden', 'true');
    var panneau = cree('section', 's-meteo-bulletin');
    panneau.setAttribute('aria-live', 'polite');
    var attente = cree('p', 's-meteo-attente', 'Touchez votre zone, puis votre météo.');
    var compte = cree('p', 's-meteo-compte');

    scene.appendChild(fond);
    scene.appendChild(carte);
    scene.appendChild(amas);
    scene.appendChild(icones);
    scene.appendChild(panneau);
    scene.appendChild(attente);
    scene.appendChild(compte);
    pan.appendChild(scene);
    racine.appendChild(pan);
    var boiteNuage = cree('div', 's-meteo-nuage');
    racine.appendChild(boiteNuage);
    el.appendChild(racine);

    var noeuds = {};      // p → { n, f, i, meteo, tr, neuf }
    var vue = lireVue(ctx);
    var ecran = null, quitterNuage = null;
    var donnees = [];
    var W = 0, H = 0;
    var heureBulletin = '';
    var dernierBulletin = '';
    var premiere = true;

    function mesurer() {
      var b = scene.getBoundingClientRect();
      W = b.width; H = b.height;
    }
    // le petit QR du noyau (coin bas droite), en coordonnées de la scène
    function rectQr() {
      var q = document.querySelector('.s-coin-qr');
      if (!q || q.hidden) return null;
      var r = q.getBoundingClientRect(), b = scene.getBoundingClientRect();
      if (!r.width || r.right < b.left || r.left > b.right || r.bottom < b.top || r.top > b.bottom) return null;
      return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height };
    }

    function cadres() {
      var mU = Math.min(W / 100 * 1.4, H / 52);
      racine.style.setProperty('--m-u', mU.toFixed(2) + 'px');
      var m = Math.max(8, Math.min(W, H) * 0.025);
      var qr = rectQr();
      var compteH = mU * 3.6;
      var G = { m: m, mU: mU, qr: qr, compteH: compteH, large: W / H > 1.45 };
      if (G.large) {
        var colW = W * 0.11;
        G.ailleurs = { x: m, y: compteH + m * 0.6, w: colW, h: Math.max(mU * 8, H - compteH - m * 1.6 - H * 0.12) };
        var marge = colW + m * 2.2;
        G.amphi = { x: marge, y: m * 0.6, w: W - 2 * marge, h: H - m * 1.2 };
      } else {
        G.ailleurs = { x: m, y: compteH + m * 0.3, w: W - 2 * m, h: H * 0.13 };
        var y = G.ailleurs.y + G.ailleurs.h + m * 0.8;
        G.amphi = { x: m, y: y, w: W - 2 * m, h: H - y - m * 0.6 };
      }
      if (qr) {
        var A = G.amphi;
        if (qr.x < A.x + A.w && qr.y < A.y + A.h) {
          var d = A.x + A.w - (qr.x - m * 0.5);
          if (d > 0) { A.x += d; A.w -= 2 * d; }
        }
      }
      if (!G.large) {
        // l'amphi est limité par la largeur : la bande et l'amphi se centrent ensemble
        var hA = U.h * Math.min(G.amphi.w / U.w, G.amphi.h / U.h), reste = G.amphi.h - hA;
        if (reste > 0) { G.ailleurs.y += reste / 2; G.amphi.y += reste / 2; G.amphi.h = hA; }
      }
      return G;
    }

    // l'amphi en pixels : échelle s, puis un point en unités → un point de la scène
    function cadrer(R) {
      var s = Math.min(R.w / U.w, R.h / U.h);
      var ox = R.x + (R.w - U.w * s) / 2 - U.x0 * s;
      var oy = R.y + (R.h - U.h * s) / 2 - U.y0 * s;
      return { s: s, px: function (p) { return { x: ox + p.x * s, y: oy + p.y * s }; } };
    }

    function noeud(d) {
      var x = noeuds[d.p];
      if (x) return x;
      var n = cree('span', 's-meteo-p s-meteo-sans-trans');
      var f = cree('span', 's-meteo-p-f');
      var i = cree('span', 's-meteo-p-i');
      f.appendChild(i);
      n.appendChild(f);
      n.style.transitionDelay = Math.round(fixe(d.p, 9) * 320) + 'ms';
      // la dérive propre à chacun (vue « mélanger »)
      f.style.setProperty('--fx', ((fixe(d.p, 21) - 0.5) * 70).toFixed(1) + 'px');
      f.style.setProperty('--fy', ((fixe(d.p, 22) - 0.5) * 56).toFixed(1) + 'px');
      f.style.setProperty('--fr', ((fixe(d.p, 23) - 0.5) * 22).toFixed(1) + 'deg');
      f.style.animationDuration = (7 + fixe(d.p, 24) * 7).toFixed(2) + 's';
      f.style.animationDelay = (-fixe(d.p, 25) * 14).toFixed(2) + 's';
      icones.appendChild(n);
      x = noeuds[d.p] = { n: n, f: f, i: i, meteo: undefined, tr: '', neuf: true };
      return x;
    }

    function poser(x, cx, cy, d, visible) {
      var s = d / TAILLE;
      var tr = 'translate(' + (cx - TAILLE / 2).toFixed(1) + 'px,' + (cy - TAILLE / 2).toFixed(1) + 'px) scale(' + (visible ? s : s * 0.2).toFixed(3) + ')';
      if (tr !== x.tr) { x.n.style.transform = tr; x.tr = tr; }
      x.n.classList.toggle('s-meteo-cache', !visible);
    }

    function majIcone(x, d) {
      var m = d.meteo;
      if (m !== x.meteo) {
        var avant = x.meteo;
        x.meteo = m;
        x.i.textContent = m ? PAR_ID[m].e : '';
        x.n.classList.toggle('s-meteo-p-vide', !m);
        if (m && (avant !== undefined || x.neuf)) {
          x.i.classList.remove('s-meteo-pop');
          void x.i.offsetWidth;
          x.i.classList.add('s-meteo-pop');
        }
      }
    }

    // n icônes rangées dans un rectangle w × h (repère local), léger désordre
    function grilleLocale(liste, w, h, dMax, cb) {
      var n = liste.length;
      if (!n) return;
      var kc = Math.max(1, Math.ceil(Math.sqrt(n * w / h)));
      var kr = Math.ceil(n / kc);
      var dz = Math.min(dMax, (w / kc) * 0.94, (h / kr) * 0.94);
      var pxc = w / kc, pyc = h / kr;
      liste.forEach(function (d, k) {
        var col = k % kc, row = Math.floor(k / kc);
        var dansRang = row === kr - 1 ? n - row * kc : kc;
        var decal = (kc - dansRang) * pxc / 2;
        var u = decal + (col + 0.5) * pxc + (fixe(d.p, 1) - 0.5) * pxc * 0.26;
        var v = (row + 0.5) * pyc + (fixe(d.p, 2) - 0.5) * pyc * 0.26;
        cb(d, u, v, dz);
      });
    }

    function disposerCarte(G) {
      var C = cadrer(G.amphi), s = C.s, gap = 0.16;
      var parZone = {}, sansPlace = [];
      donnees.forEach(function (d) {
        if (d.place) (parZone[d.place.b + ',' + d.place.x + ',' + d.place.y] = parZone[d.place.b + ',' + d.place.x + ',' + d.place.y] || []).push(d);
        else sansPlace.push(d);
      });
      // les blocs : des rangées de places (points), tournées vers la scène
      plan.blocs.forEach(function (b, i) {
        var tl = C.px(pointBloc(b, 0, b.niveaux)), st = blocsDom[i].style;
        st.width = px(b.places * s); st.height = px(b.niveaux * K * s);
        st.transform = 'translate(' + px(tl.x) + ',' + px(tl.y) + ') rotate(' + b.angle + 'deg)';
        st.backgroundSize = px(s) + ' ' + px(K * s) + ',' + px(s) + ' ' + px(K * s);
      });
      var dBase = Math.min(s * 1.05, H * 0.085);
      zones.forEach(function (z) {
        var b = z.b;
        var tl = C.px(tourner({ x: b.x0 + b.cx[z.x] + gap / 2, y: -(b.cy[z.y] + b.sy[z.y]) * K + gap / 2 }, b.pivot, b.angle));
        var w = (b.sx[z.x] - gap) * s, h = (b.sy[z.y] * K - gap) * s;
        var a = b.angle * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
        var st = z.n.style;
        st.width = px(w); st.height = px(h);
        st.transform = 'translate(' + px(tl.x) + ',' + px(tl.y) + ') rotate(' + b.angle + 'deg)';
        z.e.style.fontSize = px(Math.min(w, h) * 0.6);
        var liste = parZone[b.id + ',' + z.x + ',' + z.y] || [];
        var stat = statistiques(liste.map(function (d) { return d.meteo; }));
        var cle = stat.n ? stat.moy.toFixed(2) + stat.dominant : (liste.length ? 'arrivee' : '');
        if (cle !== z.cle) {
          z.cle = cle;
          z.n.classList.toggle('s-meteo-zone-vide', !stat.n);
          z.n.classList.toggle('s-meteo-zone-arrivee', !stat.n && liste.length > 0);
          st.background = stat.n ? 'linear-gradient(160deg,' + teinte(stat.moy, 0.66) + ',' + teinte(stat.moy, 0.4) + ')' : '';
          z.e.textContent = stat.n ? PAR_ID[stat.dominant].e : '';
        }
        grilleLocale(liste, w, h, dBase, function (d, u, v, dz) {
          var x = noeud(d); majIcone(x, d);
          poser(x, tl.x + u * ca - v * sa, tl.y + u * sa + v * ca, d.meteo ? dz : dz * 0.55, true);
        });
      });
      // l'estrade : la scène et l'écran, en bas
      var e0 = C.px({ x: U.scene.x0, y: U.scene.y0 }), e1 = C.px({ x: U.scene.x1, y: U.scene.y1 });
      estrade.style.transform = 'translate(' + px(e0.x) + ',' + px(e0.y) + ')';
      estrade.style.width = px(e1.x - e0.x); estrade.style.height = px(e1.y - e0.y);
      // les Furtifs : ceux qui n'ont pas dit leur place
      var A = G.ailleurs, titreH = G.large ? G.mU * 4.2 : G.mU * 2.6;
      ailleurs.style.transform = 'translate(' + px(A.x) + ',' + px(A.y) + ')';
      ailleurs.style.width = px(A.w); ailleurs.style.height = px(A.h);
      ailleurs.classList.toggle('s-meteo-ailleurs-vide', !sansPlace.length);
      ailleurs.classList.toggle('s-meteo-ailleurs-bande', !G.large);
      var zi = G.large ? { x: A.x, y: A.y + titreH, w: A.w, h: A.h - titreH }
                       : { x: A.x + A.w * 0.24, y: A.y, w: A.w * 0.76, h: A.h };
      grilleLocale(sansPlace, zi.w * 0.94, zi.h * 0.9, dBase, function (d, u, v, dz) {
        var x = noeud(d); majIcone(x, d);
        poser(x, zi.x + zi.w * 0.03 + u, zi.y + zi.h * 0.05 + v, d.meteo ? dz : dz * 0.55, true);
      });
    }

    function disposerAmas(G) {
      var m = G.m, mU = G.mU;
      var legH = mU * 7.4;
      var haut = H * 0.05;
      var y0 = H - legH - m * 0.4;          // le sol des tas
      var dispo = y0 - haut;
      var xd = W - m;
      if (G.qr && G.qr.y < H) xd = Math.min(xd, G.qr.x - m * 0.6);
      var lcol = (xd - m) / GROUPES.length;
      var largeurTas = lcol * 0.84;
      var groupes = {};
      GROUPES.forEach(function (g) { groupes[g] = []; });
      donnees.forEach(function (d) { if (d.meteo) groupes[PAR_ID[d.meteo].groupe].push(d); });
      // l'arc-en-ciel couronne le tas des éclaircies
      groupes.eclaircies.sort(function (a, b) { return (a.meteo === 'arcenciel') - (b.meteo === 'arcenciel') || (a.t - b.t); });
      var total = 0, max = 0;
      GROUPES.forEach(function (g) { total += groupes[g].length; max = Math.max(max, groupes[g].length); });
      // la plus grande icône qui laisse tenir le plus haut des tas
      var dIco = Math.min(H * 0.08, largeurTas / 3);
      while (dIco > 8) {
        var parRang = Math.max(1, Math.floor(largeurTas / dIco));
        if (Math.ceil(max / parRang) * dIco * 0.86 + dIco * 0.3 <= dispo) break;
        dIco -= 1;
      }
      var parRangF = Math.max(1, Math.floor(largeurTas / dIco));
      GROUPES.forEach(function (g, i) {
        var gx = m + i * lcol;
        var cx = gx + lcol / 2;
        var liste = groupes[g];
        var n = liste.length;
        var hauteur = Math.ceil(n / parRangF) * dIco * 0.86 + dIco * 0.2;
        liste.forEach(function (d, k) {
          var row = Math.floor(k / parRangF), col = k % parRangF;
          var dansRang = Math.min(parRangF, n - row * parRangF);
          var decal = (row % 2) ? dIco * 0.25 : -dIco * 0.25;
          if (dansRang * dIco + Math.abs(decal) * 2 > largeurTas) decal = 0;
          var x0 = cx - dansRang * dIco / 2 + (col + 0.5) * dIco + decal + (fixe(d.p, 3) - 0.5) * dIco * 0.18;
          var y1 = y0 - dIco * 0.55 - row * dIco * 0.86 + (fixe(d.p, 4) - 0.5) * dIco * 0.14;
          var x = noeud(d); majIcone(x, d);
          poser(x, x0, y1, dIco, true);
        });
        var col = colonnes[g];
        var hh = Math.max(hauteur, dIco);
        col.halo.style.cssText = 'transform:translate(' + px(gx) + ',' + px(y0 - hh * 1.25) + ');width:' + px(lcol) + ';height:' + px(hh * 1.35);
        col.halo.classList.toggle('s-meteo-eteint', !n);
        if (col.pluie) {
          var hp = Math.max(0, (y0 - hauteur) - haut - dIco * 0.4);
          col.pluie.style.cssText = 'transform:translate(' + px(gx + lcol * 0.12) + ',' + px(haut) + ');width:' + px(lcol * 0.76) + ';height:' + px(hp);
          col.pluie.classList.toggle('s-meteo-eteint', !n);
        }
        col.leg.style.cssText = 'transform:translate(' + px(gx) + ',' + px(y0 + H * 0.015) + ');width:' + px(lcol);
        col.nb.textContent = String(n);
        col.pc.textContent = total ? Math.round(100 * n / total) + ' %' : '';
        var arcs = g === 'eclaircies' ? liste.filter(function (d) { return d.meteo === 'arcenciel'; }).length : 0;
        col.dont.textContent = arcs ? 'dont ' + arcs + ' 🌈' : '';
        col.leg.classList.toggle('s-meteo-leg-zero', !n);
      });
      cacherSansMeteo(dIco);
    }

    // tous ensemble, mêlés : une grille large, des places tirées au sort, une dérive douce
    function disposerMelange(G) {
      var m = G.m;
      var avec = donnees.filter(function (d) { return d.meteo; });
      var n = avec.length;
      var Z = { x: m, y: G.compteH + m * 0.2, w: W - 2 * m, h: H - G.compteH - m * 1.1 };
      var qr = G.qr ? { x: G.qr.x - m, y: G.qr.y - m, w: G.qr.w + 2 * m, h: G.qr.h + 2 * m } : null;
      var cols = 1, rows = 1, cellules = [];
      if (n) {
        var cible = Math.ceil(n * 1.12) + 2;
        cols = Math.max(1, Math.round(Math.sqrt(cible * Z.w / Z.h)));
        for (var essai = 0; essai < 40; essai++) {
          rows = Math.max(1, Math.ceil(cible / cols));
          cellules = [];
          var cw0 = Z.w / cols, ch0 = Z.h / rows;
          for (var r = 0; r < rows; r++) {
            for (var c = 0; c < cols; c++) {
              var cx = Z.x + (c + 0.5) * cw0, cy = Z.y + (r + 0.5) * ch0;
              if (qr && cx > qr.x && cy > qr.y) continue;
              cellules.push({ x: cx, y: cy, k: fixe('cellule', r * 997 + c) });
            }
          }
          if (cellules.length >= n) break;
          cible += Math.max(2, Math.ceil(n * 0.05));
        }
      }
      var cw = Z.w / cols, ch = Z.h / rows;
      var dIco = Math.min(H * 0.1, Math.min(cw, ch) * 0.8);
      cellules.sort(function (a, b) { return a.k - b.k; });
      avec.slice().sort(function (a, b) { return fixe(a.p, 11) - fixe(b.p, 11); }).forEach(function (d, k) {
        var cel = cellules[k % Math.max(1, cellules.length)];
        if (!cel) return;
        var x = noeud(d); majIcone(x, d);
        poser(x, cel.x + (fixe(d.p, 12) - 0.5) * cw * 0.34, cel.y + (fixe(d.p, 13) - 0.5) * ch * 0.34, dIco, true);
      });
      var st = statistiques(avec.map(function (d) { return d.meteo; }));
      fond.style.background = st.n
        ? 'radial-gradient(60% 70% at 50% 55%,' + teinte(st.moy, 0.34) + ',' + teinte(st.moy, 0.08) + ' 60%, rgba(0,0,0,0) 80%)'
        : '';
      cacherSansMeteo(dIco);
    }

    // ceux qui n'ont pas (encore) de météo s'effacent sur place
    function cacherSansMeteo(dIco) {
      donnees.forEach(function (d) {
        if (d.meteo) return;
        var x = noeud(d); majIcone(x, d);
        var cx = W / 2, cy = H / 2;
        if (x.tr) {
          var mm = /translate\(([-\d.]+)px,([-\d.]+)px\)/.exec(x.tr);
          if (mm) { cx = Number(mm[1]) + TAILLE / 2; cy = Number(mm[2]) + TAILLE / 2; }
        }
        poser(x, cx, cy, dIco * 0.5, false);
      });
    }

    function rendreBulletin() {
      var b = bulletin(donnees, plan);
      var cle = JSON.stringify([b.titre, b.tendance && b.tendance.id, b.phrases, heureBulletin]);
      if (cle === dernierBulletin) return;
      dernierBulletin = cle;
      panneau.innerHTML = '';
      var tete = cree('div', 's-meteo-bul-tete');
      tete.appendChild(cree('p', 's-meteo-bul-tag', 'Bulletin de la salle · ' + heureBulletin));
      var logo = cree('img', 's-meteo-bul-logo');
      logo.src = '../assets/img/logo-court-couleurs-blanc.png';
      logo.alt = '';
      logo.decoding = 'async';
      logo.addEventListener('error', function () { logo.remove(); });
      tete.appendChild(logo);
      panneau.appendChild(tete);
      panneau.appendChild(cree('h2', 's-meteo-bul-titre', b.titre));
      if (b.tendance) {
        var t = cree('p', 's-meteo-bul-tendance');
        t.appendChild(cree('span', null, 'Tendance : ' + b.tendance.tendance + ' '));
        t.appendChild(cree('span', 's-meteo-bul-e', b.tendance.e));
        panneau.appendChild(t);
      }
      if (b.phrases.length) {
        var ul = cree('ul', 's-meteo-bul-phrases');
        b.phrases.forEach(function (p) { ul.appendChild(cree('li', null, p)); });
        panneau.appendChild(ul);
      }
    }

    // le nuage se monte à la première demande, dans le panneau de droite
    function ctxNuage() {
      if (!quitterNuage) quitterNuage = ctx.monter(idNuage(ctx), boiteNuage);
      return quitterNuage.ctx;
    }

    function majEcran() {
      var e = ecranEffectif(ctx);
      if (e !== 'meteo') ctxNuage();
      if (e === ecran) return false;
      ecran = e;
      racine.setAttribute('data-ecran', e);
      return true;
    }

    function disposer() {
      if (!vivant(racine)) return;
      majEcran();
      mesurer();
      if (!W || !H) return;
      donnees = lireDonnees(ctx, plan);
      var avecMeteo = donnees.filter(function (d) { return d.meteo; }).length;
      compte.innerHTML = '';
      compte.appendChild(cree('b', null, String(avecMeteo)));
      compte.appendChild(document.createTextNode(avecMeteo > 1 ? ' relevés' : ' relevé'));
      racine.setAttribute('data-vue', vue);
      attente.hidden = !(donnees.length === 0 && (vue === 'carte' || vue === 'melanger'));
      // ceux qui ont disparu (remise à zéro)
      var presents = {};
      donnees.forEach(function (d) { presents[d.p] = true; });
      Object.keys(noeuds).forEach(function (p) {
        if (!presents[p]) { noeuds[p].n.remove(); delete noeuds[p]; }
      });
      var G = cadres();
      disposerCarte(G);   // garde les zones à jour pour le retour à la carte
      if (vue === 'regrouper') disposerAmas(G);
      else if (vue === 'melanger') disposerMelange(G);
      else if (vue === 'bulletin') rendreBulletin();
      // le bandeau du bulletin s'arrête avant le petit QR du coin
      var marge = W * 0.06, droite = marge;
      if (G.qr && G.qr.x < W - marge) droite = Math.max(marge, W - G.qr.x + G.m * 0.6);
      panneau.style.left = px(marge); panneau.style.right = px(droite);
      // les nouveaux arrivent à leur place, sans voler depuis le coin
      var neufs = [];
      Object.keys(noeuds).forEach(function (p) { if (noeuds[p].neuf) { noeuds[p].neuf = false; neufs.push(noeuds[p].n); } });
      if (premiere) {
        premiere = false;
        neufs = neufs.concat(blocsDom, zones.map(function (z) { return z.n; }), [estrade, ailleurs]);
      }
      if (neufs.length) {
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { neufs.forEach(function (n) { n.classList.remove('s-meteo-sans-trans'); }); });
        });
      }
    }

    function appliquerVue(m) {
      if (VUES.indexOf(m) < 0 || m === vue) return;
      vue = m;
      if (m === 'bulletin') {
        var h = new Date();
        heureBulletin = h.getHours() + ' h ' + ('0' + h.getMinutes()).slice(-2);
      }
      disposer();
    }
    function appliquerEtat() {
      appliquerVue(lireVue(ctx));
      if (majEcran()) disposer();
    }

    var clavier = clavierMeteo(ctx, ctxNuage);
    document.addEventListener('keydown', clavier);

    var desabos = [];
    desabos.push(ctx.surChangement(disposer));
    desabos.push(ctx.surEtat(appliquerEtat));
    // filet : un état reçu sans événement (page ouverte en retard)
    var veille = setInterval(function () {
      if (!vivant(racine)) { clearInterval(veille); return; }
      appliquerEtat();
    }, 400);
    var ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(function () { disposer(); }); ro.observe(scene); }
    else window.addEventListener('resize', disposer);

    if (vue === 'bulletin') { var h0 = new Date(); heureBulletin = h0.getHours() + ' h ' + ('0' + h0.getMinutes()).slice(-2); }
    disposer();

    return function quitter() {
      document.removeEventListener('keydown', clavier);
      clearInterval(veille);
      desabos.forEach(function (f) { if (typeof f === 'function') f(); });
      if (ro) ro.disconnect(); else window.removeEventListener('resize', disposer);
      if (quitterNuage) quitterNuage();
    };
  }

  /* ============================================================
   *  CONDUCTEUR
   * ============================================================ */
  var LIB_VUES = { carte: ['🗺️ Localiser', 'C'], regrouper: ['🧲 Regrouper', 'R'], bulletin: ['📺 Bulletin', 'B'], melanger: ['🌀 Mélanger', 'M'] };
  var LIB_ECRANS = { auto: ['Auto', '0'], meteo: ['Météo', '1'], partage: ['Partagé', '2'], nuage: ['Nuage', '3'] };

  function vueConducteur(el, ctx) {
    var plan = lirePlan(ctx.etape);
    var racine = cree('div', 's-meteo-cond');
    var quitterNuage = null;

    function rangee(titre, boutons) {
      var r = cree('div', 's-meteo-cond-rang');
      r.appendChild(cree('span', 's-meteo-cond-etiq', titre));
      var g = cree('div', 's-meteo-cond-modes');
      g.setAttribute('role', 'group');
      g.setAttribute('aria-label', titre);
      boutons.forEach(function (x) {
        var b = cree('button', 's-meteo-cond-btn');
        b.type = 'button'; b.dataset.id = x.id;
        b.appendChild(cree('span', null, x.nom + ' '));
        b.appendChild(cree('kbd', null, x.touche));
        b.addEventListener('click', function () { x.faire(x.id); maj(); });
        g.appendChild(b);
      });
      r.appendChild(g);
      racine.appendChild(r);
      return g;
    }
    // choisi : la vue retenue ; à l'écran : elle s'y voit en ce moment
    function marquer(g, choisi, visible) {
      Array.prototype.forEach.call(g.children, function (b) {
        var oui = b.dataset.id === choisi;
        b.setAttribute('aria-pressed', oui ? 'true' : 'false');
        b.classList.toggle('s-meteo-cond-hors', oui && !visible);
        b.title = oui && !visible ? 'Choisi, pas à l’écran' : '';
      });
    }
    var vues = rangee('Météo', ['carte', 'regrouper', 'bulletin', 'melanger'].map(function (k) {
      return { id: k, nom: LIB_VUES[k][0], touche: LIB_VUES[k][1], faire: function (m) { poserVue(ctx, m); } };
    }));
    var vuesNuage = rangee('Nuage', (window.SeanceNuage ? window.SeanceNuage.VUES : []).map(function (v) {
      return { id: v.id, nom: v.nom, touche: v.touche, faire: function (m) { poserVueNuage(ctx, quitterNuage && quitterNuage.ctx, m); } };
    }));
    var ecrans = rangee('Écran', ['auto', 'meteo', 'partage', 'nuage'].map(function (k) {
      return { id: k, nom: LIB_ECRANS[k][0], touche: LIB_ECRANS[k][1], faire: function (e) { poserEcran(ctx, e); } };
    }));
    var suite = cree('p', 's-meteo-cond-suite');
    racine.appendChild(suite);

    var bloc = cree('div', 's-meteo-cond-deux');
    // le pilotage du nuage, toujours ouvert : masquer un mot, ranger les champs
    var hoteNuage = cree('div', 's-meteo-cond-nuage');
    bloc.appendChild(hoteNuage);
    var cote = cree('div', 's-meteo-cond-col');
    bloc.appendChild(cote);
    var decompte = cree('ul', 's-meteo-cond-compte');
    decompte.setAttribute('aria-label', 'Décompte par météo');
    cote.appendChild(decompte);
    var lieux = cree('p', 's-meteo-cond-lieux');
    cote.appendChild(lieux);
    var apercu = cree('div', 's-meteo-cond-apercu');
    cote.appendChild(apercu);
    cote.appendChild(cree('p', 's-meteo-cond-note s-pas-projete',
      'Le plan (' + plan.blocs.map(function (b) { return b.places; }).join(' · ') + ' places, ' +
      plan.blocs[0].niveaux + ' rangs) se règle dans contenus/deroule.js.'));
    racine.appendChild(bloc);
    el.appendChild(racine);
    quitterNuage = ctx.monter(idNuage(ctx), hoteNuage, 'conducteur');

    function maj() {
      if (!vivant(racine)) return;
      var v = lireVue(ctx), choisi = lireEcranChoisi(ctx), eff = ecranEffectif(ctx);
      marquer(vues, v, eff !== 'nuage');
      if (window.SeanceNuage) marquer(vuesNuage, window.SeanceNuage.lireVue(ctx.etatDe(idNuage(ctx))), eff !== 'meteo');
      marquer(ecrans, choisi, true);
      Array.prototype.forEach.call(ecrans.children, function (b) {
        b.classList.toggle('s-meteo-cond-effectif', choisi === 'auto' && b.dataset.id === eff);
      });
      var apres = suivant(ctx);
      suite.textContent = '→ ' + (apres === 'nuage' ? '☁️ Le nuage, en plein écran' : (apres ? LIB_VUES[apres][0] : 'Étape suivante'));
      var donnees = lireDonnees(ctx, plan);
      var st = statistiques(donnees.map(function (d) { return d.meteo; }).filter(Boolean));
      decompte.innerHTML = '';
      METEOS.forEach(function (m) {
        var li = cree('li', null);
        li.title = m.nom;
        li.appendChild(cree('span', 's-meteo-cond-e', m.e));
        li.appendChild(cree('b', null, String(st.compte[m.id] || 0)));
        decompte.appendChild(li);
      });
      var places = donnees.filter(function (d) { return d.place; }).length;
      var sansMeteo = donnees.filter(function (d) { return !d.meteo; }).length;
      lieux.textContent = pluriel(st.n, 'météo') + ' · ' + pluriel(places, 'placé') + ' · ' + pluriel(donnees.length - places, 'furtif') + ' · ' + sansMeteo + ' en cours';
      var b = bulletin(donnees, plan);
      apercu.innerHTML = '';
      apercu.appendChild(cree('b', null, '📺 ' + b.titre));
      if (b.tendance) apercu.appendChild(cree('span', null, 'Tendance : ' + b.tendance.tendance + ' ' + b.tendance.e));
      b.phrases.forEach(function (p) { apercu.appendChild(cree('span', null, p)); });
    }

    var clavier = clavierMeteo(ctx, function () { return quitterNuage && quitterNuage.ctx; });
    document.addEventListener('keydown', clavier);

    var desabos = [];
    desabos.push(ctx.surChangement(maj));
    desabos.push(ctx.surEtat(maj));
    var veille = setInterval(function () { if (!vivant(racine)) { clearInterval(veille); return; } maj(); }, 1500);
    maj();
    return function quitter() {
      document.removeEventListener('keydown', clavier);
      clearInterval(veille);
      desabos.forEach(function (f) { if (typeof f === 'function') f(); });
      quitterNuage();
    };
  }

  /* ============================================================
   *  SIMULATION — faux participant p = {id, index, alea()}
   *  Le haut de l'amphi un peu plus nuageux, le coin en haut à droite
   *  franchement pluvieux, 8 % sans place.
   * ============================================================ */
  function tirer(poids, alea) {
    var total = 0, k;
    for (k in poids) total += poids[k];
    var x = alea() * total;
    for (k in poids) { x -= poids[k]; if (x < 0) return k; }
    return 'eclaircies';
  }
  function tirerIndice(poids, alea) {
    var total = poids.reduce(function (a, b) { return a + b; }, 0), x = alea() * total;
    for (var i = 0; i < poids.length; i++) { x -= poids[i]; if (x < 0) return i; }
    return poids.length - 1;
  }
  function simuler(p, ctx) {
    var plan = lirePlan(ctx && ctx.etape);
    var alea = (p && typeof p.alea === 'function') ? p.alea : Math.random;
    var place = null, b = null;
    if (alea() >= 0.08) {
      b = plan.blocs[tirerIndice(plan.blocs.map(function (x) { return x.places * x.niveaux; }), alea)];
      var x = tirerIndice(b.sx, alea);
      var y = tirerIndice(b.sy.map(function (s, k) { return s * (0.8 + 0.45 * k / Math.max(1, b.ny - 1)); }), alea);
      place = { b: b.id, x: x, y: y };
    }
    var f = place ? place.y / Math.max(1, b.ny - 1) : 0.5;   // 0 en bas, 1 en haut
    var coin = place && b.cote > 0 && place.y === b.ny - 1 ? 1 : 0;
    var poids = {
      soleil: 16 * (1.4 - 0.8 * f) * (coin ? 0.4 : 1),
      eclaircies: 30 * (1.15 - 0.3 * f),
      nuageux: 19 * (0.75 + 0.6 * f),
      averses: 9 * (0.5 + 1.0 * f) * (coin ? 3 : 1),
      orage: 3.5 * (0.4 + 1.0 * f) * (coin ? 2.5 : 1),
      arcenciel: 9
    };
    var meteo = tirer(poids, alea);
    var d1 = 5000 + alea() * 25000;
    var d2 = Math.min(40000, d1 + 2500 + alea() * 8000);
    var out = [['place', place, Math.round(d1)], ['meteo', meteo, Math.round(d2)]];
    if (alea() < 0.08 && d2 < 36000) {
      var autre = tirer(poids, alea);
      if (autre !== meteo) out.push(['meteo', autre, Math.round(Math.min(40000, d2 + 2500 + alea() * 4000))]);
    }
    return out;
  }

  /* ============================================================ */
  // l'arrêt suivant du fil : une vue, 'nuage', ou null (l'étape est finie)
  function suivant(ctx) {
    if (lireEcranChoisi(ctx) === 'nuage') return null;
    var v = lireVue(ctx);
    return v === 'melanger' ? 'regrouper' : (FIL[FIL.indexOf(v) + 1] || 'nuage');
  }
  function avancer(ctx) {
    var s = suivant(ctx);
    if (!s) return false;
    if (s === 'nuage') poserEcran(ctx, 'nuage'); else poserVue(ctx, s);
    return true;
  }
  function reculer(ctx) {
    if (lireEcranChoisi(ctx) === 'nuage') { poserEcran(ctx, ecranAvant(ctx)); return true; }
    var v = lireVue(ctx), avant = v === 'melanger' ? 'carte' : FIL[FIL.indexOf(v) - 1];
    if (!avant) return false;
    poserVue(ctx, avant);
    return true;
  }

  S.enregistrer('meteo', {
    enchainerAuto: false,   // la tablette appelle ctx.enchainer() une fois la météo donnée
    // rechargée entre la place et la météo, la tablette revient à la météo, pas au nuage
    termine: function (ctx) { return ctx.maReponse('meteo') !== undefined; },
    participer: vueParticipant,
    projeter: vueProjection,
    conducteur: vueConducteur,
    avancer: avancer,
    reculer: reculer,
    simuler: simuler
  });

  /* Exposé pour les essais (aucun effet sur la séance). */
  window.SeanceMeteo = { profondeur: function () { return K; }, lirePlan: lirePlan, geoUnites: geoUnites, bulletin: bulletin, statistiques: statistiques };
})();
