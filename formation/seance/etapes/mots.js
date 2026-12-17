/* Étape « mots » : les mots de l'IA, des cartes qui se retournent.
 * Contrat : formation/seance/CONTRAT.md § 4. Contenu : contenus/mots.js.
 *
 * Tablette : une grille de mots ; on touche ceux qu'on NE connaît PAS
 *            (bascule). Une seule réponse, clé 'inconnus' = la liste des id,
 *            envoyée au fil des touchers (la dernière remplace) : l'écran monte
 *            en direct. « C'est noté » ouvre les cartes, consultables ensuite ;
 *            la carte montrée à l'écran est signalée.
 * Projection : deux vues. « vote » : chaque carte se remplit, compte ceux qui
 *            ne connaissent pas le mot, et pulse quand ça monte.
 *            « classement » : les cartes se rangent, des plus méconnues aux
 *            mieux connues. Un clic ouvre une carte en grand (fondu si
 *            mouvement réduit) ; un clic dessus, à côté, ou Échap la ferme.
 * Conducteur : chaque mot est un bouton qui ouvre ou ferme sa carte à l'écran.
 *            « Suivant » ferme la carte ouverte, passe du vote au classement,
 *            puis à l'étape suivante ; il n'ouvre jamais de carte.
 * Captures : contenus/img/mot-<id>.png, affichées quand capture.prete vaut
 *            true ; le cadre de réservation se voit en mode audit (?audit=1).
 * État partagé : ctx.etat.vue        'vote' (défaut) | 'classement'
 *                ctx.etat.ouverte    (id montré en grand, ou null)
 *                ctx.etat.zoom       (vrai : la capture de la carte ouverte en grand)
 *                ctx.etat.retournees (ids déjà montrés)
 */
(function () {
  'use strict';
  if (!window.Seance || typeof window.Seance.enregistrer !== 'function') return;

  var DONNEES = window.SEANCE_MOTS || { niveaux: [], mots: [] };
  var MOTS = DONNEES.mots || [];
  var PAR_ID = {};
  MOTS.forEach(function (m) { PAR_ID[m.id] = m; });

  var CLE = 'inconnus';
  var AUDIT = false;
  try { AUDIT = new URLSearchParams(location.search).get('audit') === '1'; } catch (e) { AUDIT = false; }
  var DOSSIER_IMG = 'contenus/img/';                     // relatif aux pages de la séance
  var CHEMIN_IMG = 'formation/seance/contenus/img/';     // pour Loïc, depuis la racine du dépôt
  var LOGO_FONCE = '../assets/img/logo-court-couleurs-blanc.png';
  var FORMAT = DONNEES.formatCapture || 'PNG, 16:10 (environ 1600 × 1000 px)';
  var echecs = {}; // captures annoncées prêtes mais introuvables (sur cette page)

  /* ---------- outils ---------- */
  /* Espaces insécables : « 10 % », « 2 500 », « : », « ? » ne se coupent pas en fin de ligne. */
  function typo(s) {
    return String(s)
      .replace(/(\d) (?=\d{3}(?!\d))/g, '$1 ')
      .replace(/ ([%:;!?»])/g, ' $1')
      .replace(/« /g, '« ')
      .replace(/× /g, '× ');
  }
  function h(tag, attrs, enfants) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = typo(v);
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    (enfants || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      el.appendChild(typeof c === 'string' ? document.createTextNode(typo(c)) : c);
    });
    return el;
  }
  /* « LLM (modèle de langage) » : le mot et sa précision, sur une ligne. */
  function nomComplet(m) { return m.mot + (m.sous ? ' (' + m.sous + ')' : ''); }
  function etatDe(ctx) {
    var e = (ctx && ctx.etat) || {};
    return {
      vue: e.vue === 'classement' ? 'classement' : 'vote',
      retournees: Array.isArray(e.retournees) ? e.retournees.filter(function (id) { return PAR_ID[id]; }) : [],
      ouverte: e.ouverte && PAR_ID[e.ouverte] ? e.ouverte : null,
      zoom: !!e.zoom
    };
  }
  /* Une réponse 'inconnus' valide : une liste d'id connus, sans doublon. */
  function lireInconnus(v) {
    if (!Array.isArray(v)) return null;
    var vus = {}, l = [];
    v.forEach(function (id) { if (PAR_ID[id] && !vus[id]) { vus[id] = 1; l.push(id); } });
    return l;
  }

  /* Combien de tablettes ont répondu, et combien ne connaissent pas chaque mot. */
  function stats(ctx) {
    var r = [];
    try { r = ctx.reponses(CLE) || []; } catch (e) { r = []; }
    var n = 0, c = {}, p = {};
    MOTS.forEach(function (m) { c[m.id] = 0; });
    r.forEach(function (x) {
      var l = lireInconnus(x && x.v);
      if (!l) return;
      n++;
      l.forEach(function (id) { c[id]++; });
    });
    MOTS.forEach(function (m) { p[m.id] = n ? Math.round(100 * c[m.id] / n) : 0; });
    return { n: n, c: c, p: p };
  }

  /* Les mots, du plus méconnu au mieux connu ; à égalité, le niveau le plus
   * haut, puis l'ordre du contenu. */
  function tries(ctx, st) {
    st = st || stats(ctx);
    return MOTS.map(function (m, i) { return { m: m, i: i, c: st.c[m.id], p: st.p[m.id] }; })
      .sort(function (a, b) {
        if (b.c !== a.c) return b.c - a.c;
        if (b.m.niveau !== a.m.niveau) return b.m.niveau - a.m.niveau;
        return a.i - b.i;
      });
  }

  /* Les trois mots les moins connus : un cadre doré, à l'écran et sur les touches. */
  function moinsConnus(ctx, st) {
    return tries(ctx, st).slice(0, 3).filter(function (x) { return x.c > 0; }).map(function (x) { return x.m.id; });
  }
  /* La couleur suit la part de « je ne connais pas » : vert, ocre, rouge. Le
   * texte blanc reste lisible partout (contraste 5 au moins). */
  var TEINTES = [[0, [3, 120, 100]], [30, [138, 100, 20]], [60, [178, 45, 60]]];
  function teinte(p) {
    var a = TEINTES[0], b = TEINTES[1], k;
    if (p > 30) { a = TEINTES[1]; b = TEINTES[2]; }
    k = Math.max(0, Math.min(1, (p - a[0]) / (b[0] - a[0])));
    return 'rgb(' + a[1].map(function (v, i) { return Math.round(v + (b[1][i] - v) * k); }).join(',') + ')';
  }

  function nbTablettes(ctx) {
    try { return Number(ctx.tablettes()) || 0; } catch (e) { return 0; }
  }
  /* Y a-t-il de quoi classer ? Au moins un mot touché par quelqu'un. */
  function aClasser(ctx) {
    var c = stats(ctx).c;
    return MOTS.some(function (m) { return c[m.id] > 0; });
  }

  function ouvrir(ctx, id) {
    if (!PAR_ID[id]) return;
    var e = etatDe(ctx);
    if (e.retournees.indexOf(id) < 0) e.retournees.push(id);
    ctx.poser({ retournees: e.retournees, ouverte: id, zoom: false });
  }
  function fermer(ctx) { ctx.poser({ ouverte: null, zoom: false }); }
  function basculer(ctx, id) { if (etatDe(ctx).ouverte === id) fermer(ctx); else ouvrir(ctx, id); }
  function zoomer(ctx, oui) { ctx.poser({ zoom: !!oui }); }
  function poserVue(ctx, vue) { ctx.poser({ vue: vue, ouverte: null, zoom: false }); }

  /* Échap (projection et conducteur) : la capture, puis la carte. */
  function echap(ev, ctx, apres) {
    var e = etatDe(ctx);
    if (ev.key !== 'Escape' || ev.defaultPrevented || !e.ouverte) return;
    ev.preventDefault();
    if (e.zoom) zoomer(ctx, false); else fermer(ctx);
    apres();
  }

  /* Range les éléments dans cet ordre ; animer : chacun glisse vers sa place. */
  function ranger(grille, els, animer) {
    var avant = animer ? els.map(function (x) { return x.getBoundingClientRect(); }) : null;
    var actif = document.activeElement;
    els.forEach(function (x) { grille.appendChild(x); });
    if (actif && actif !== document.activeElement && grille.contains(actif)) actif.focus({ preventScroll: true });
    if (!animer || !els[0] || !els[0].animate) return;
    els.forEach(function (x, i) {
      var r = x.getBoundingClientRect(), dx = avant[i].left - r.left, dy = avant[i].top - r.top;
      if (!dx && !dy) return;
      x.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }],
        { duration: 900, delay: i * 25, fill: 'backwards', easing: 'cubic-bezier(.3, .8, .2, 1)' });
    });
  }

  /* ---------- captures de Claude ---------- */
  function fichierCapture(m) { return 'mot-' + m.id + '.png'; }
  function capturePrete(m) { return !!(m && m.capture && m.capture.prete && !echecs[m.id]); }
  /* La capture a-t-elle sa page sur la projection ? L'image prête, ou son
   * cadre de réservation en mode audit. */
  function pageCapture(m) { return !!(m && m.capture && (capturePrete(m) || AUDIT)); }

  function cadre(m) {
    var c = m.capture || {};
    return h('figure', { class: 's-mots-cadre' }, [
      h('span', { class: 's-mots-cadre-icone', 'aria-hidden': 'true', text: '📷' }),
      h('code', { class: 's-mots-cadre-fichier', text: CHEMIN_IMG + fichierCapture(m) }),
      h('p', { class: 's-mots-cadre-voir', text: c.voir || '' }),
      h('p', { class: 's-mots-cadre-format', text: 'Format : ' + (c.format || FORMAT) + '.' }),
      h('p', { class: 's-mots-cadre-statut', text: c.prete
        ? 'Annoncée prête, mais le fichier est introuvable : vérifier son nom.'
        : 'Capture à prendre dans Claude. Fichier déposé : passer prete à true dans contenus/mots.js.' })
    ]);
  }
  function image(m, surEchec) {
    var img = h('img', {
      class: 's-mots-capture-img', src: DOSSIER_IMG + fichierCapture(m),
      alt: 'Capture d’écran de Claude : ' + m.mot, decoding: 'async'
    });
    img.addEventListener('error', function () { echecs[m.id] = true; if (surEchec) surEchec(); });
    return img;
  }
  /* La capture dans le fil du texte (tablette) : l'image si elle est prête ;
   * sinon le cadre en mode audit ; sinon rien. */
  function captureEnLigne(m, montrerCadre) {
    if (!m.capture) return null;
    if (capturePrete(m)) {
      var fig = h('figure', { class: 's-mots-capture' });
      fig.appendChild(image(m, function () {
        if (!fig.parentNode) return;
        if (montrerCadre) fig.parentNode.replaceChild(cadre(m), fig);
        else fig.parentNode.removeChild(fig);
      }));
      fig.appendChild(h('figcaption', { text: 'Dans Claude' }));
      return fig;
    }
    return montrerCadre ? cadre(m) : null;
  }

  /* ---------- le dos d'une carte (projection, tablette) ---------- */
  function blocPresse(m, lien) {
    var p = m.presse;
    if (!p) return null;
    var titre = (lien && p.url)
      ? h('a', { class: 's-mots-presse-titre', href: p.url, target: '_blank', rel: 'noopener noreferrer' }, [
          p.titre, h('span', { class: 's-mots-presse-fleche', 'aria-hidden': 'true', text: ' ↗' })
        ])
      : h('p', { class: 's-mots-presse-titre', text: p.titre });
    return h('div', { class: 's-mots-bloc s-mots-presse' }, [
      h('div', { class: 's-mots-etiq', text: 'Vu dans la presse' }),
      h('div', { class: 's-mots-presse-une' }, [
        h('span', { class: 's-mots-presse-media', text: p.media }),
        h('span', { class: 's-mots-presse-date', text: p.date })
      ]),
      titre,
      p.fait ? h('p', { class: 's-mots-presse-fait', text: p.fait }) : null
    ]);
  }

  /* La bande de vignettes (les familles d'IA générative, les entreprises). */
  function blocGroupes(m) {
    if (!m.groupes) return null;
    return h('div', { class: 's-mots-groupes' }, m.groupes.map(function (g) {
      return h('div', { class: 's-mots-groupe', style: 'flex-grow:' + g.items.length }, [
        h('div', { class: 's-mots-etiq', text: g.titre }),
        h('div', { class: 's-mots-vignettes' }, g.items.map(function (x) {
          return h('div', { class: 's-mots-vignette' }, [
            x.icone ? h('span', { class: 's-mots-vignette-icone', 'aria-hidden': 'true', text: x.icone }) : null,
            h('b', { text: x.nom }),
            h('span', { text: x.ex })
          ]);
        }))
      ]);
    }));
  }

  /* Le dessin d'une carte, à la place de la bande de vignettes.
   * decoupe : des mots coupés en tokens ; jauge : une part d'un tout ;
   * barres : un classement, la ligne « moi » et la ligne « fr » en couleur ;
   * photo : une image créditée, à gauche des vignettes. */
  function blocVisuel(m) {
    var v = m.visuel;
    if (!v) return null;
    var corps = [];
    if (v.type === 'decoupe') {
      corps = v.lignes.map(function (l) {
        return h('div', { class: 's-mots-coupe' }, [
          h('span', { class: 's-mots-coupe-morceaux' }, l.morceaux.map(function (x) { return h('span', { text: x }); })),
          h('b', { text: l.compte })
        ]);
      });
    } else if (v.type === 'jauge') {
      corps = [h('div', { class: 's-mots-part' }, [
        h('span', { style: 'width:' + (100 * v.valeur / v.max) + '%' }), h('b', { text: v.dit })
      ])];
    } else if (v.type === 'photo') {
      corps = [h('img', { class: 's-mots-photo', src: DOSSIER_IMG + v.img, alt: v.alt })];
    } else if (v.type === 'barres') {
      corps = [h('div', { class: 's-mots-barres', style: '--s-mots-n:' + Math.ceil(v.items.length / 2) }, v.items.map(function (x) {
        return h('div', { class: 's-mots-barre' + (x.moi ? ' s-mots-barre-moi' : '') + (x.fr ? ' s-mots-barre-fr' : '') }, [
          h('span', { text: x.nom }),
          h('span', { class: 's-mots-barre-piste' }, [h('span', { style: 'width:' + (100 * x.val / v.max) + '%' })]),
          h('b', { text: String(x.dit || x.val) })
        ]);
      }))];
    }
    return h('div', { class: 's-mots-groupes s-mots-visuel' }, [
      h('div', { class: 's-mots-groupe' }, [v.titre ? h('div', { class: 's-mots-etiq', text: v.titre }) : null].concat(corps)
        .concat(v.pied ? [h('p', { class: 's-mots-visuel-pied', text: v.pied })] : []))
    ]);
  }

  /* opts : { pct, n (jauge de la salle), lien (presse cliquable),
   *          puce (fonction : la puce « capture » de la projection),
   *          fermer (fonction : le bouton ✕),
   *          enLigne (capture dans le fil), cadre (montrer le cadre) } */
  function dos(m, opts) {
    opts = opts || {};
    var tete = h('div', { class: 's-mots-dos-tete' }, [
      h('span', { class: 's-mots-emoji', 'aria-hidden': 'true', text: m.emoji || '' }),
      h('span', { class: 's-mots-dos-mot' }, [m.mot, m.sous ? h('small', { text: ' ' + m.sous }) : null]),
      opts.puce && pageCapture(m) ? opts.puce(m) : null,
      opts.fermer ? h('button', {
        type: 'button', class: 's-mots-x', 'aria-label': 'Fermer la carte',
        onclick: function (ev) { ev.stopPropagation(); opts.fermer(); }
      }, ['✕']) : null
    ]);
    var texte = h('div', { class: 's-mots-col s-mots-col-texte' }, [
      h('div', { class: 's-mots-bloc s-mots-phrase' }, [
        h('div', { class: 's-mots-etiq', text: 'En une phrase' }),
        h('p', { text: m.phrase })
      ]),
      m.pourUnProf ? h('div', { class: 's-mots-bloc s-mots-prof' }, [
        h('div', { class: 's-mots-etiq', text: m.titreProf || 'Pour un prof' }),
        h('p', { text: m.pourUnProf })
      ]) : null,
      m.piege ? h('div', { class: 's-mots-bloc s-mots-piege' }, [
        h('div', { class: 's-mots-etiq', text: 'Le piège' }),
        h('p', { text: m.piege })
      ]) : null
    ]);
    var plus = h('div', { class: 's-mots-col s-mots-col-plus' }, [
      m.chiffre ? h('div', { class: 's-mots-bloc s-mots-chiffre' }, [
        h('div', { class: 's-mots-etiq', text: m.chiffre.titre || 'Le chiffre' }),
        h('div', { class: 's-mots-valeur', text: m.chiffre.valeur }),
        h('p', { text: m.chiffre.texte })
      ]) : null,
      m.presse && m.presse.tablette && !opts.lien ? null : blocPresse(m, opts.lien)
    ]);
    var photo = m.visuel && m.visuel.type === 'photo';
    var blocs = [tete].concat(photo ? [h('div', { class: 's-mots-cote' }, [blocVisuel(m), blocGroupes(m)])] : [blocGroupes(m), blocVisuel(m)])
      .concat([h('div', { class: 's-mots-dos-corps' }, [texte, plus])]);
    if (opts.enLigne) {
      var cap = captureEnLigne(m, opts.cadre);
      if (cap) blocs.push(cap);
    }
    if (typeof opts.pct === 'number' && opts.n) blocs.push(jaugeDos(opts.pct, opts.n));
    if (m.sources && m.sources.length) {
      blocs.push(h('div', { class: 's-mots-sources', text: 'Sources : ' + m.sources.join(' · ') }));
    }
    return h('div', { class: 's-mots-dos' + (m.groupes || m.visuel ? ' s-mots-dos-dense' : '') }, blocs);
  }
  function jaugeDos(pct, n) {
    return h('div', { class: 's-mots-repart', 'aria-label': pct + ' % ne le connaissaient pas, sur ' + n + ' réponses' }, [
      h('span', { class: 's-mots-repart-txt' }, [h('b', { text: pct + ' %' }), ' ne le connaissaient pas']),
      h('span', { class: 's-mots-repart-piste', 'aria-hidden': 'true' }, [
        h('span', { class: 's-mots-repart-rempli', style: 'width:' + pct + '%' })
      ])
    ]);
  }

  /* =================================================================
   * Projection
   * ================================================================= */
  function projeter(el, ctx) {
    var calme = !!ctx.reduireMouvement;
    var racine = h('div', { class: 's-mots-proj' + (calme ? ' s-mots-calme' : '') + (AUDIT ? ' s-mots-audit' : '') });
    var titre = h('h2', { class: 's-mots-titre' });
    var compteur = h('span', { class: 's-mots-compte' });
    racine.appendChild(h('header', { class: 's-mots-entete' }, [titre, compteur]));
    var grille = h('div', { class: 's-mots-grille' });
    racine.appendChild(grille);
    var cartes = {};
    MOTS.forEach(function (m) {
      var eau = h('span', { class: 's-mots-eau', 'aria-hidden': 'true' });
      var nombre = h('span', { class: 's-mots-nombre', text: '0' });
      var legende = h('span', { class: 's-mots-unite' });
      var rang = h('span', { class: 's-mots-rang', 'aria-hidden': 'true' });
      var carte = h('button', {
        type: 'button', class: 's-mots-carte', 'data-id': m.id,
        onclick: function () { basculer(ctx, m.id); majEtat(); }
      }, [
        eau,
        h('span', { class: 's-mots-carte-mot' }, [
          h('span', { class: 's-mots-emoji', 'aria-hidden': 'true', text: m.emoji || '' }),
          h('span', { class: 's-mots-carte-nom' }, [
            h('span', { text: m.mot }),
            m.sous ? h('small', { text: m.sous }) : null
          ])
        ]),
        h('span', { class: 's-mots-jauge' }, [nombre, legende]),
        rang
      ]);
      cartes[m.id] = { carte: carte, eau: eau, nombre: nombre, legende: legende, rang: rang, n: 0, vu: 0, t: 0 };
      grille.appendChild(carte);
    });

    /* La carte en grand : recto, verso, et la page « capture ». Un clic
     * dessus, à côté, ou Échap : elle se ferme. */
    var voile = h('div', { class: 's-mots-voile', 'aria-hidden': 'true' });
    var scene = h('div', { class: 's-mots-scene', role: 'dialog', 'aria-modal': 'false' });
    var flip = h('div', { class: 's-mots-flip' });
    var faceAvant = h('div', { class: 's-mots-face s-mots-face-avant' });
    var faceArriere = h('div', { class: 's-mots-face s-mots-face-arriere' });
    var pageCapt = h('div', { class: 's-mots-capt', 'aria-hidden': 'true' });
    flip.appendChild(faceAvant); flip.appendChild(faceArriere);
    scene.appendChild(flip); scene.appendChild(pageCapt);
    function fermerIci() { fermer(ctx); majEtat(); }
    voile.addEventListener('click', fermerIci);
    flip.addEventListener('click', fermerIci);
    pageCapt.addEventListener('click', function () { zoomer(ctx, false); majEtat(); });
    racine.appendChild(voile);
    racine.appendChild(scene);
    el.appendChild(racine);
    if (racine.clientHeight < 200) { // conteneur sans hauteur : on prend l'écran
      racine.style.height = Math.max(400, window.innerHeight - racine.getBoundingClientRect().top) + 'px';
    }

    var montree = null;     // id affiché en grand
    var signature = '';
    var minuteur = null, minuteurRang = null, dernierRang = 0;
    var ordreMontre = '';
    var vue = null;

    function puce(m) {
      var prete = capturePrete(m);
      return h('button', {
        type: 'button', class: 's-mots-puce' + (prete ? '' : ' s-mots-puce-audit'),
        onclick: function (ev) { ev.stopPropagation(); zoomer(ctx, true); majEtat(); }
      }, [prete ? '📷 Dans Claude' : '📷 ' + fichierCapture(m)]);
    }

    /* La carte dont le compte vient de monter pulse, et dit de combien.
     * Au plus une fois par seconde et par carte : ça bat, ça ne clignote pas. */
    function pulser(c) {
      var t = Date.now();
      if (c.n <= c.vu) { c.vu = c.n; return; }
      if (t - c.t < 1000) return;
      var plus = c.n - c.vu;
      c.vu = c.n; c.t = t;
      if (calme || !c.carte.animate) return;
      c.carte.classList.remove('s-mots-bat'); void c.carte.offsetWidth; c.carte.classList.add('s-mots-bat');
      var bulle = h('span', { class: 's-mots-plus1', 'aria-hidden': 'true', text: '+' + plus });
      bulle.addEventListener('animationend', function () { bulle.remove(); });
      c.carte.appendChild(bulle);
    }

    function podium(ids) {
      MOTS.forEach(function (m) { cartes[m.id].carte.classList.toggle('s-mots-podium', ids.indexOf(m.id) >= 0); });
    }

    function majJauges() {
      var st = stats(ctx);
      var classement = vue === 'classement';
      // pendant le vote, la jauge se remplit vers la salle entière : elle monte
      var base = classement ? st.n : Math.max(st.n, nbTablettes(ctx));
      MOTS.forEach(function (m) {
        var c = cartes[m.id], n = st.c[m.id], p = st.p[m.id];
        c.n = n;
        c.eau.style.height = (base ? 100 * n / base : 0) + '%';
        c.eau.style.background = teinte(p);
        c.nombre.textContent = classement ? typo(p + ' %') : String(n);
        c.legende.textContent = classement ? '' : (n > 1 ? 'ne connaissent pas' : 'ne connaît pas');
        c.carte.setAttribute('aria-label', nomComplet(m) + ', ' + (classement ? p + ' % ne le connaissent pas' : n + ' sur ' + st.n + ' ne le connaissent pas'));
        if (!classement) pulser(c); else c.vu = n;
      });
      if (!classement) podium(moinsConnus(ctx, st));
      compteur.innerHTML = '';
      compteur.appendChild(h('b', { text: String(st.n) }));
      compteur.appendChild(document.createTextNode(st.n > 1 ? ' réponses' : ' réponse'));
      if (classement) majRangs(false);
      if (montree) {
        var anc = faceArriere.querySelector('.s-mots-repart');
        var neuf = st.n ? jaugeDos(st.p[montree], st.n) : null;
        if (anc && neuf) anc.parentNode.replaceChild(neuf, anc);
        else if (anc && !neuf) anc.parentNode.removeChild(anc);
        else if (!anc && neuf) {
          var d = faceArriere.querySelector('.s-mots-dos');
          if (d) d.insertBefore(neuf, d.querySelector('.s-mots-sources'));
        }
      }
    }

    /* Les cartes prennent leur rang. Les réponses tardives reclassent au plus
     * toutes les 3 s, jamais derrière une carte ouverte. */
    function majRangs(toutDeSuite) {
      clearTimeout(minuteurRang);
      var attente = toutDeSuite ? 0 : 3000 - (Date.now() - dernierRang);
      if (attente > 0) { minuteurRang = setTimeout(function () { majRangs(true); }, attente); return; }
      if (vue === 'classement' && montree) { minuteurRang = setTimeout(function () { majRangs(true); }, 1000); return; }
      dernierRang = Date.now();
      var ordre = vue === 'classement' ? tries(ctx).map(function (x) { return x.m.id; }) : MOTS.map(function (m) { return m.id; });
      ordre.forEach(function (id, i) {
        cartes[id].rang.textContent = vue === 'classement' ? String(i + 1) : '';
      });
      podium(moinsConnus(ctx));
      var cle = ordre.join(',');
      if (cle === ordreMontre) return;
      var premier = !ordreMontre;
      ordreMontre = cle;
      ranger(grille, ordre.map(function (id) { return cartes[id].carte; }), !calme && !premier);
    }

    function majVue(v) {
      if (v === vue) return;
      vue = v;
      MOTS.forEach(function (m) { cartes[m.id].carte.classList.remove('s-mots-bat'); });
      racine.classList.toggle('s-mots-v-classement', v === 'classement');
      titre.textContent = typo(v === 'classement' ? 'Du moins connu au mieux connu' : 'Quels mots ne connaissez-vous pas ?');
      majRangs(true);
      majJauges();
    }

    function majEtat() {
      var e = etatDe(ctx);
      var sig = JSON.stringify(e);
      if (sig === signature) return;
      signature = sig;
      majVue(e.vue);
      MOTS.forEach(function (m) {
        cartes[m.id].carte.classList.toggle('s-mots-active', e.ouverte === m.id);
      });
      if (e.ouverte !== montree) montrer(e.ouverte);
      montrerCapture(e.ouverte && e.zoom);
    }

    function montrerCapture(oui) {
      var m = montree && PAR_ID[montree];
      var ok = !!(oui && m && pageCapture(m));
      racine.classList.toggle('s-mots-zoom', ok);
      pageCapt.setAttribute('aria-hidden', ok ? 'false' : 'true');
    }

    function remplirCapture(m) {
      pageCapt.innerHTML = '';
      if (!pageCapture(m)) return;
      pageCapt.appendChild(h('div', { class: 's-mots-capt-tete' }, [
        h('span', { class: 's-mots-emoji', 'aria-hidden': 'true', text: m.emoji || '' }),
        h('span', { class: 's-mots-capt-mot', text: m.mot }),
        h('span', { class: 's-mots-capt-dans', text: 'dans Claude' })
      ]));
      var zone = h('div', { class: 's-mots-capt-zone' });
      if (capturePrete(m)) {
        zone.appendChild(image(m, function () {
          // fichier introuvable : rien devant les collègues ; le cadre en mode audit
          zone.innerHTML = '';
          if (AUDIT) zone.appendChild(cadre(m));
          else if (montree === m.id) { montrerCapture(false); faceArriere.querySelectorAll('.s-mots-puce').forEach(function (p) { p.remove(); }); }
        }));
      } else {
        zone.appendChild(cadre(m));
      }
      pageCapt.appendChild(zone);
    }

    function montrer(id) {
      clearTimeout(minuteur);
      if (!id) {
        montree = null;
        racine.classList.remove('s-mots-grand', 's-mots-tourne', 's-mots-zoom');
        return;
      }
      var m = PAR_ID[id];
      var st = stats(ctx);
      montree = id;
      faceAvant.innerHTML = '';
      faceAvant.appendChild(h('div', { class: 's-mots-avant s-mots-n' + m.niveau }, [
        h('span', { class: 's-mots-emoji s-mots-emoji-xl', 'aria-hidden': 'true', text: m.emoji || '' }),
        h('span', { class: 's-mots-avant-mot' }, [
          h('span', { text: m.mot }),
          m.sous ? h('small', { text: m.sous }) : null
        ])
      ]));
      faceAvant.appendChild(h('img', { class: 's-mots-logo', src: LOGO_FONCE, alt: '', 'aria-hidden': 'true', decoding: 'async' }));
      faceArriere.innerHTML = '';
      faceArriere.className = 's-mots-face s-mots-face-arriere s-mots-n' + m.niveau;
      faceArriere.appendChild(dos(m, { pct: st.p[id], n: st.n, puce: puce, fermer: fermerIci }));
      remplirCapture(m);
      scene.setAttribute('aria-label', nomComplet(m));
      racine.classList.remove('s-mots-tourne', 's-mots-zoom');
      racine.classList.add('s-mots-grand');
      void flip.offsetWidth; // repart de la face avant
      minuteur = setTimeout(function () { racine.classList.add('s-mots-tourne'); }, calme ? 30 : 420);
    }

    majEtat();
    var des = [
      ctx.surChangement(function () { majJauges(); majEtat(); }),
      ctx.surEtat(majEtat)
    ];
    var veille = setInterval(function () { if (vue === 'vote') MOTS.forEach(function (m) { pulser(cartes[m.id]); }); }, 500);
    function clavier(ev) { echap(ev, ctx, majEtat); }
    document.addEventListener('keydown', clavier);

    return function quitter() {
      clearInterval(veille); clearTimeout(minuteur); clearTimeout(minuteurRang);
      document.removeEventListener('keydown', clavier);
      if (etatDe(ctx).ouverte) fermer(ctx); // au retour sur l'étape, aucune carte oubliée en grand
      des.forEach(function (d) { if (typeof d === 'function') d(); });
      if (racine.parentNode) racine.parentNode.removeChild(racine);
    };
  }

  /* =================================================================
   * Tablette
   * ================================================================= */
  function participer(el, ctx) {
    var calme = !!ctx.reduireMouvement;
    var racine = h('div', { class: 's-mots-tab' + (calme ? ' s-mots-calme' : '') + (AUDIT ? ' s-mots-audit' : '') });
    el.appendChild(racine);

    var deja = lireInconnus(ctx.maReponse(CLE));
    var choix = {};
    (deja || []).forEach(function (id) { choix[id] = true; });
    var mode = deja ? 'cartes' : 'choisir';
    var feuille = null, feuilleClavier = null, retourFocus = null, minuteurFeuille = null;
    var refs = { cartes: {}, bandeau: null, bandeauMot: null };

    /* Les mots touchés partent au fil de l'eau, une seconde après le dernier
     * toucher : l'écran monte en direct, sans une requête par doigt. */
    var minuteurEnvoi = null;
    function envoyer() { clearTimeout(minuteurEnvoi); minuteurEnvoi = null; ctx.repondre(CLE, liste()); }
    function envoyerBientot() { clearTimeout(minuteurEnvoi); minuteurEnvoi = setTimeout(envoyer, 1000); }

    function nbChoisis() { return MOTS.filter(function (m) { return choix[m.id]; }).length; }
    function liste() { return MOTS.filter(function (m) { return choix[m.id]; }).map(function (m) { return m.id; }); }
    function texteCompte(n) {
      return n === 0 ? 'Aucun mot touché' : n + (n > 1 ? ' mots inconnus' : ' mot inconnu');
    }

    function rendre() {
      fermerFeuille(false);
      racine.innerHTML = '';
      refs = { cartes: {}, bandeau: null, bandeauMot: null };
      if (mode === 'choisir') rendreChoix(); else rendreCartes();
      window.scrollTo(0, 0);
    }

    /* 1. On touche les mots qu'on ne connaît pas. */
    function rendreChoix() {
      var compte = h('span', { class: 's-mots-tab-compte', 'aria-live': 'polite', text: texteCompte(nbChoisis()) });
      racine.appendChild(h('header', { class: 's-mots-tab-tete' }, [
        h('div', null, [
          h('h2', { class: 's-mots-tab-titre', text: 'Quels mots ne connaissez-vous pas ?' }),
          h('p', { class: 's-mots-tab-aide', text: 'Touchez-les : l’écran compte en direct. Un second toucher annule.' })
        ]),
        deja ? h('button', { type: 'button', class: 's-mots-tab-lien', onclick: function () {
          choix = {}; deja.forEach(function (id) { choix[id] = true; });
          envoyer(); mode = 'cartes'; rendre();
        } }, ['Retour aux cartes']) : null
      ]));
      var grille = h('div', { class: 's-mots-tuiles', role: 'group', 'aria-label': 'Touchez les mots que vous ne connaissez pas' });
      MOTS.forEach(function (m) {
        var b = h('button', {
          type: 'button', class: 's-mots-tuile' + (choix[m.id] ? ' s-mots-on' : ''),
          'aria-pressed': choix[m.id] ? 'true' : 'false',
          onclick: function () {
            choix[m.id] = !choix[m.id];
            b.classList.toggle('s-mots-on', !!choix[m.id]);
            b.setAttribute('aria-pressed', choix[m.id] ? 'true' : 'false');
            compte.textContent = texteCompte(nbChoisis());
            envoyerBientot();
          }
        }, [
          h('span', { class: 's-mots-tuile-emoji', 'aria-hidden': 'true', text: m.emoji || '' }),
          h('span', { class: 's-mots-tuile-mot' }, [m.mot, m.sous ? h('small', { text: m.sous }) : null]),
          h('span', { class: 's-mots-tuile-etiq', 'aria-hidden': 'true', text: '❓ Je ne connais pas' })
        ]);
        grille.appendChild(b);
      });
      racine.appendChild(grille);
      racine.appendChild(h('div', { class: 's-mots-tab-pied' }, [
        compte,
        h('button', {
          type: 'button', class: 's-mots-tab-ok',
          onclick: function () {
            envoyer();
            deja = liste();
            mode = 'cartes';
            rendre();
          }
        }, ['C’est noté ✓'])
      ]));
    }

    /* 2. Les cartes, consultables à tout moment. */
    function rendreCartes() {
      var n = (deja || []).length;
      racine.appendChild(h('header', { class: 's-mots-tab-tete' }, [
        h('div', null, [
          h('h2', { class: 's-mots-tab-titre', text: 'Les cartes' }),
          h('p', { class: 's-mots-tab-aide', text: n
            ? 'Touchez une carte pour l’ouvrir, encore une fois pour la fermer. ' + (n > 1 ? 'Vos ' + n + ' mots inconnus portent' : 'Votre mot inconnu porte') + ' ❓'
            : 'Touchez une carte pour l’ouvrir, encore une fois pour la fermer.' })
        ]),
        h('button', { type: 'button', class: 's-mots-tab-lien', onclick: function () { mode = 'choisir'; rendre(); } }, ['✏️ Changer d’avis'])
      ]));
      var bandeauMot = h('span', { class: 's-mots-ecran-mot' });
      var bandeau = h('button', {
        type: 'button', class: 's-mots-ecran', hidden: true,
        onclick: function () { var e = etatDe(ctx); if (e.ouverte) ouvrirFeuille(indexDe(e.ouverte)); }
      }, [
        h('span', { class: 's-mots-ecran-etiq', text: 'À l’écran' }),
        bandeauMot,
        h('span', { class: 's-mots-ecran-voir', text: 'Voir la carte ›' })
      ]);
      refs.bandeau = bandeau; refs.bandeauMot = bandeauMot;
      racine.appendChild(bandeau);
      var grille = h('div', { class: 's-mots-tcartes' });
      MOTS.forEach(function (m, i) {
        var inconnu = !!choix[m.id];
        var carte = h('button', {
          type: 'button', class: 's-mots-tcarte s-mots-n' + m.niveau + (inconnu ? ' s-mots-inconnu' : ''),
          'aria-label': nomComplet(m) + (inconnu ? ', marqué inconnu' : ''),
          onclick: function () { ouvrirFeuille(i); }
        }, [
          h('span', { class: 's-mots-tcarte-haut' }, [
            inconnu ? h('span', { class: 's-mots-tcarte-inc', 'aria-hidden': 'true', text: '❓' }) : null
          ]),
          h('span', { class: 's-mots-emoji s-mots-emoji-l', 'aria-hidden': 'true', text: m.emoji || '' }),
          h('span', { class: 's-mots-tcarte-mot' }, [m.mot, m.sous ? h('small', { text: m.sous }) : null]),
          h('span', { class: 's-mots-tcarte-ecran', 'aria-hidden': 'true', text: 'à l’écran' })
        ]);
        refs.cartes[m.id] = carte;
        grille.appendChild(carte);
      });
      racine.appendChild(grille);
      majEcran();
    }
    function indexDe(id) {
      for (var i = 0; i < MOTS.length; i++) if (MOTS[i].id === id) return i;
      return 0;
    }

    /* La carte montrée sur la projection, signalée sur la tablette. */
    function majEcran() {
      if (mode !== 'cartes' || !refs.bandeau) return;
      var e = etatDe(ctx);
      MOTS.forEach(function (m) {
        var c = refs.cartes[m.id];
        if (!c) return;
        c.classList.toggle('s-mots-surecran', e.ouverte === m.id);
        c.classList.toggle('s-mots-deja', e.retournees.indexOf(m.id) >= 0);
      });
      if (e.ouverte) {
        var m = PAR_ID[e.ouverte];
        refs.bandeauMot.textContent = (m.emoji ? m.emoji + ' ' : '') + nomComplet(m);
        refs.bandeau.hidden = false;
      } else {
        refs.bandeau.hidden = true;
      }
    }

    /* La carte ouverte, en grand, sur la tablette. */
    function ouvrirFeuille(i) {
      var garder = feuille ? retourFocus : document.activeElement;
      fermerFeuille(false);
      retourFocus = garder;
      i = (i + MOTS.length) % MOTS.length;
      var m = MOTS[i];
      var flip = h('div', { class: 's-mots-fflip' }, [
        h('div', { class: 's-mots-fface s-mots-fface-avant s-mots-n' + m.niveau }, [
          h('span', { class: 's-mots-emoji s-mots-emoji-xl', 'aria-hidden': 'true', text: m.emoji || '' }),
          h('span', { class: 's-mots-favant-mot' }, [m.mot, m.sous ? h('small', { text: m.sous }) : null]),
          h('img', { class: 's-mots-logo', src: LOGO_FONCE, alt: '', 'aria-hidden': 'true', decoding: 'async' })
        ]),
        h('div', { class: 's-mots-fface s-mots-fface-arriere s-mots-n' + m.niveau, tabindex: '-1' }, [
          dos(m, { lien: true, enLigne: true, cadre: AUDIT })
        ])
      ]);
      // toucher la carte la referme ; un lien ou un texte sélectionné, non
      flip.addEventListener('click', function (ev) {
        if (ev.target.closest('a, button') || String(window.getSelection() || '')) return;
        fermerFeuille(true);
      });
      var fermerB = h('button', { type: 'button', class: 's-mots-fbouton s-mots-ffermer', 'aria-label': 'Fermer la carte', onclick: function () { fermerFeuille(true); } }, ['✕']);
      var prec = h('button', { type: 'button', class: 's-mots-fbouton', 'aria-label': 'Carte précédente', onclick: function () { ouvrirFeuille(i - 1); } }, ['‹']);
      var suiv = h('button', { type: 'button', class: 's-mots-fbouton', 'aria-label': 'Carte suivante', onclick: function () { ouvrirFeuille(i + 1); } }, ['›']);
      feuille = h('div', { class: 's-mots-feuille', role: 'dialog', 'aria-modal': 'true', 'aria-label': m.mot }, [
        h('div', { class: 's-mots-fvoile', onclick: function () { fermerFeuille(true); } }),
        h('div', { class: 's-mots-fboite' }, [
          h('div', { class: 's-mots-fbarre' }, [
            prec,
            h('span', { class: 's-mots-fpos', text: (i + 1) + ' sur ' + MOTS.length }),
            suiv,
            h('span', { class: 's-mots-fespace' }),
            fermerB
          ]),
          flip
        ])
      ]);
      racine.appendChild(feuille);
      document.documentElement.classList.add('s-mots-bloque');
      try { fermerB.focus({ preventScroll: true }); } catch (e) { fermerB.focus(); }
      var f = feuille;
      minuteurFeuille = setTimeout(function () {
        if (feuille !== f) return;
        f.classList.add('s-mots-tourne');
        // la rotation finie, le verso redevient plat : le défilement reste sûr sur iPad
        minuteurFeuille = setTimeout(function () { if (feuille === f) f.classList.add('s-mots-pose'); }, calme ? 10 : 720);
      }, calme ? 20 : 260);
      feuilleClavier = function (ev) {
        if (ev.key === 'Escape') { ev.preventDefault(); fermerFeuille(true); }
        else if (ev.key === 'ArrowLeft') { ev.preventDefault(); ouvrirFeuille(i - 1); }
        else if (ev.key === 'ArrowRight') { ev.preventDefault(); ouvrirFeuille(i + 1); }
      };
      document.addEventListener('keydown', feuilleClavier);
    }
    function fermerFeuille(rendreFocus) {
      clearTimeout(minuteurFeuille);
      if (feuilleClavier) document.removeEventListener('keydown', feuilleClavier);
      feuilleClavier = null;
      if (feuille && feuille.parentNode) feuille.parentNode.removeChild(feuille);
      feuille = null;
      document.documentElement.classList.remove('s-mots-bloque');
      if (rendreFocus && retourFocus && document.contains(retourFocus)) {
        try { retourFocus.focus({ preventScroll: true }); } catch (e) { /* rien */ }
      }
      if (rendreFocus) retourFocus = null;
    }

    rendre();
    var des = [ctx.surChangement(majEcran), ctx.surEtat(majEcran)];
    return function quitter() {
      if (minuteurEnvoi) envoyer(); // l'écran avance : les derniers touchers comptent
      fermerFeuille(false);
      des.forEach(function (d) { if (typeof d === 'function') d(); });
      if (racine.parentNode) racine.parentNode.removeChild(racine);
    };
  }

  /* =================================================================
   * Conducteur
   * Les boutons sont bâtis une fois, puis mis à jour sur place : un clic
   * n'est jamais perdu pendant que les réponses arrivent.
   * ================================================================= */
  function conducteur(el, ctx) {
    var racine = h('div', { class: 's-mots-cond' });
    el.appendChild(racine);

    function bouton(classe, texte, agir) {
      return h('button', { type: 'button', class: classe, onclick: function () { agir(); maj(); } }, [texte]);
    }
    var bVote = bouton('s-mots-cond-vue', '1. Le vote', function () { poserVue(ctx, 'vote'); });
    var bRang = bouton('s-mots-cond-vue', '2. Le classement', function () { poserVue(ctx, 'classement'); });
    var compte = h('span', { class: 's-mots-cond-n', 'aria-live': 'polite' });
    racine.appendChild(h('div', { class: 's-mots-cond-actions' }, [
      h('span', { class: 's-mots-cond-vues', role: 'group', 'aria-label': 'Ce que montre l’écran' }, [bVote, bRang]),
      compte
    ]));

    /* la carte ouverte : de quoi parler sans se retourner */
    var ouverteMot = h('b'), ouvertePhrase = h('span');
    var bFermer = bouton('s-mots-cond-fermer', '✕ Fermer la carte', function () { fermer(ctx); });
    var bCapture = bouton('s-mots-cond-fermer', '📷 La capture', function () { zoomer(ctx, !etatDe(ctx).zoom); });
    var bandeau = h('div', { class: 's-mots-cond-ouverte s-pas-projete', hidden: true }, [
      h('p', null, [ouverteMot, ouvertePhrase]), bCapture, bFermer
    ]);

    var grille = h('div', { class: 's-mots-cond-mots', role: 'group', 'aria-label': 'Les cartes' });
    var refs = {};
    MOTS.forEach(function (m) {
      var eau = h('span', { class: 's-mots-cond-rempli', 'aria-hidden': 'true' });
      var pct = h('span', { class: 's-mots-cond-pct' });
      var b = bouton('s-mots-cond-mot', '', function () { basculer(ctx, m.id); });
      b.setAttribute('data-id', m.id);
      [
        h('span', { class: 's-mots-cond-nom' }, [(m.emoji || '') + ' ' + m.mot]),
        h('span', { class: 's-mots-cond-barre' }, [eau]),
        pct,
        h('span', { class: 's-mots-cond-marque', text: 'à l’écran' })
      ].forEach(function (x) { b.appendChild(x); });
      refs[m.id] = { b: b, eau: eau, pct: pct };
      grille.appendChild(b);
    });
    racine.appendChild(grille);
    racine.appendChild(bandeau);

    var ordreMontre = '', dernierRang = 0, vueMontree = null;
    function majRangs(v) {
      // l'ordre suit l'écran, sans bouger sous la souris ni plus d'une fois toutes les 3 s
      if (v === vueMontree && (v === 'vote' || Date.now() - dernierRang < 3000 || grille.matches(':hover, :focus-within'))) return;
      vueMontree = v; dernierRang = Date.now();
      var ordre = v === 'classement' ? tries(ctx).map(function (x) { return x.m.id; }) : MOTS.map(function (m) { return m.id; });
      var cle = ordre.join(',');
      if (cle === ordreMontre) return;
      ordreMontre = cle;
      ranger(grille, ordre.map(function (id) { return refs[id].b; }), false);
    }

    function maj() {
      var e = etatDe(ctx), st = stats(ctx), top = moinsConnus(ctx, st);
      bVote.setAttribute('aria-pressed', e.vue === 'vote' ? 'true' : 'false');
      bRang.setAttribute('aria-pressed', e.vue === 'classement' ? 'true' : 'false');
      compte.textContent = st.n ? st.n + (st.n > 1 ? ' tablettes ont répondu' : ' tablette a répondu') : 'Aucune réponse pour l’instant';
      MOTS.forEach(function (m) {
        var r = refs[m.id], on = e.ouverte === m.id;
        r.eau.style.width = (st.n ? st.p[m.id] : 0) + '%';
        r.eau.style.background = teinte(st.p[m.id]);
        r.b.setAttribute('data-teinte', st.n ? teinte(st.p[m.id]) : '');
        r.b.classList.toggle('s-mots-top', top.indexOf(m.id) >= 0);
        r.pct.textContent = st.n ? typo(st.p[m.id] + ' %') : '–';
        r.b.setAttribute('aria-pressed', on ? 'true' : 'false');
        r.b.setAttribute('aria-label', nomComplet(m) + (st.n ? ', ' + st.p[m.id] + ' % ne le connaissent pas' : '') + (on ? ', ouverte à l’écran' : ''));
        r.b.classList.toggle('s-mots-deja', e.retournees.indexOf(m.id) >= 0);
      });
      majRangs(e.vue);
      var m = e.ouverte ? PAR_ID[e.ouverte] : null;
      bandeau.hidden = !m;
      if (m) {
        ouverteMot.textContent = nomComplet(m);
        ouvertePhrase.textContent = typo(' : ' + m.phrase);
        bCapture.hidden = !capturePrete(m);
      }
    }

    function rendreFixe() {
      var avecPresse = MOTS.filter(function (m) { return m.presse; });
      if (avecPresse.length) {
        racine.appendChild(h('details', { class: 's-mots-cond-plus' }, [
          h('summary', { text: '📰 Vu dans la presse (' + avecPresse.length + ')' }),
          h('ul', { class: 's-mots-cond-presse' }, avecPresse.map(function (m) {
            var p = m.presse;
            return h('li', null, [
              h('b', { text: m.mot + ' · ' }),
              p.media + ', ' + p.date + ' : ',
              h('a', { href: p.url, target: '_blank', rel: 'noopener noreferrer', text: p.titre })
            ]);
          }))
        ]));
      }
    }

    maj();
    rendreFixe();
    var des = [ctx.surChangement(maj), ctx.surEtat(maj)];
    function clavier(ev) { echap(ev, ctx, maj); }
    document.addEventListener('keydown', clavier);
    return function quitter() {
      document.removeEventListener('keydown', clavier);
      des.forEach(function (d) { if (typeof d === 'function') d(); });
      if (racine.parentNode) racine.parentNode.removeChild(racine);
    };
  }

  /* =================================================================
   * Avancer, reculer, simuler
   * « Suivant » n'ouvre aucune carte : il referme celle qui est ouverte,
   * passe du vote au classement (s'il y a des réponses), puis à la suite.
   * ================================================================= */
  function avancer(ctx) {
    var e = etatDe(ctx);
    if (e.ouverte) { fermer(ctx); return true; }
    if (e.vue === 'vote' && aClasser(ctx)) { poserVue(ctx, 'classement'); return true; }
    return false;
  }
  function reculer(ctx) {
    var e = etatDe(ctx);
    if (e.ouverte) { fermer(ctx); return true; }
    if (e.vue === 'classement') { poserVue(ctx, 'vote'); return true; }
    return false;
  }

  /* Faux participant : la part de « je ne connais pas » monte avec le niveau,
   * et chacun a son aisance. Plausible, pas mesuré. (inconnu franc, entendu parler) */
  var SIMU = {
    'ia-generative': [0.10, 0.35], 'prompt': [0.20, 0.35], 'hallucination': [0.30, 0.35], 'entreprises': [0.16, 0.30],
    'modele-langage': [0.55, 0.30], 'token': [0.65, 0.25], 'donnees-entrainement': [0.30, 0.35], 'fenetre-contexte': [0.72, 0.20],
    'api': [0.58, 0.30], 'agent': [0.45, 0.35], 'poids-ouverts': [0.69, 0.25], 'vibe-coding': [0.62, 0.25], 'biais': [0.25, 0.35],
    'benchmark': [0.80, 0.15], 'data-center': [0.25, 0.45], 'gpu': [0.50, 0.30]
  };
  var PAR_NIVEAU = { 1: [0.15, 0.35], 2: [0.40, 0.35], 3: [0.55, 0.30], 4: [0.67, 0.25] };

  /* Comme une vraie tablette : les mots touchés partent en trois envois,
   * le premier dans la première seconde pour les plus rapides. */
  function simuler(p) {
    var alea = (p && typeof p.alea === 'function') ? p.alea : Math.random;
    var aisance = (alea() - 0.5) * 0.4;       // de -0,2 à +0,2
    var ids = [], poids = {};
    MOTS.forEach(function (m) {
      poids[m.id] = alea();
      var pr = SIMU[m.id] || PAR_NIVEAU[m.niveau] || [0.4, 0.3];
      // « je ne connais pas » : l'inconnu franc, et une part de « j'en ai entendu parler »
      var q = Math.max(0.02, Math.min(0.95, pr[0] + pr[1] * 0.3 - aisance));
      if (alea() < q) ids.push(m.id);
    });
    ids.sort(function (a, b) { return poids[a] - poids[b]; }); // chacun touche dans son ordre
    var t = 400 + alea() * alea() * 14000, pas = 1500 + alea() * 4000;
    var tiers = Math.max(1, Math.ceil(ids.length / 3));
    var sortie = [];
    for (var k = tiers; k < ids.length; k += tiers) { sortie.push([CLE, ids.slice(0, k), Math.round(t)]); t += pas; }
    sortie.push([CLE, ids, Math.round(t)]);
    return sortie;
  }

  window.Seance.enregistrer('mots', {
    qrCoin: false,   // la grille occupe le coin bas droite : pas de petit QR (l'adresse reste en tête)
    projeter: projeter,
    participer: participer,
    conducteur: conducteur,
    avancer: avancer,
    reculer: reculer,
    simuler: simuler
  });
})();
