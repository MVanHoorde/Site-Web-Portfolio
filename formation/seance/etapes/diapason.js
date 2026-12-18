/* ============================================================
 *  etapes/diapason.js — le quiz, par équipes de l'amphi
 *
 *  L'équipe de chacun est sa place, donnée à la météo (assets/amphi.js).
 *  Trois façons de jouer, la même compétition :
 *
 *  1. DIAPASON, le vrai (cas normal). La projection affiche son écran de
 *     jeu dans un cadre (outils/quiz/animer.html?seance=1), l'amphi à côté ;
 *     la tablette affiche la page du joueur dans un cadre
 *     (outils/quiz/?seance=1&salle=…&nom=…). Les cadres, de même origine,
 *     parlent à la page par postMessage ; la tablette en tire sa réponse
 *     'score'. Rien n'est ajouté à la base, aucun pseudo ne passe ici.
 *  2. LE QUIZ DIRECT (plan B, sans Diapason) : le conducteur charge un
 *     fichier de quiz (il reste dans ce navigateur) ; chaque question part
 *     aux tablettes quand elle est posée, la bonne réponse à la correction.
 *  3. LA SIMULATION : des scores inventés, question par question. Ils
 *     suivent la partie en cours ; sans partie, ils défilent seuls.
 *
 *  Réponses (tablette)
 *    'score' = { g: partie, q: dernière question corrigée (1…), d: première
 *                question vue, pts, justes, n: total }
 *    'd<i>'  = { g, v: réponse, t: ms, m: mise }        (quiz direct)
 *  État partagé
 *    pas     'invite' | 'jeu' | 'finale' | 'revele'
 *    vue     'moitie' | 'quiz' | 'amphi'
 *    dia     { ecran, phase, vue, idx, total, partie, erreur }, dit par la projection
 *    direct  { g, i, n, phase, t0, pub, corr, corrs }
 *    simuQ   question atteinte par la simulation sans partie
 *    final   { gagnants: [ids], rangs: {id: rang} }
 *    alerte  heure du dernier « Suivant » retenu : Diapason n'est pas connecté
 *
 *  Moyenne d'une équipe = points ÷ questions vues × questions jouées : pour
 *  qui est là depuis le début, c'est la moyenne par personne ; un retardataire
 *  ne pèse que pour ce qu'il a joué. Une équipe s'affiche dès son premier joueur.
 *
 *  Touches de la projection : 1 quiz et classement · 2 quiz seul · 3 classement seul.
 *  Contenu : contenus/ouverture.js (SEANCE_OUVERTURE.diapason).
 * ============================================================ */
(function () {
  'use strict';
  var S = window.Seance;
  if (!S || typeof S.enregistrer !== 'function') return;

  var FORMES = ['▲', '◆', '●', '■', '★', '⬟'], LETTRES = 'ABCDEF';
  var VUES = { moitie: 'Quiz et classement', quiz: 'Quiz seul', amphi: 'Classement seul' };
  var RYTHME_SIMU = 4500;        // simulation sans partie : une question toutes les 4,5 s

  function C() { return (window.SEANCE_OUVERTURE && window.SEANCE_OUVERTURE.diapason) || {}; }
  function esc(s) { return S.esc(s); }
  function texte(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); }
  function montrable(v) { return !!v && !/^\s*\[/.test(String(v)); }
  function nb(v) { return Math.round(v).toLocaleString('fr-FR'); }
  function nombre(v) { return Number(v).toLocaleString('fr-FR', { maximumFractionDigits: 6 }); }
  function points(v) { return nb(v) + ' point' + (Math.abs(v) > 1 ? 's' : ''); }
  function adresse(chemin) { try { return new URL(chemin, location.href).href; } catch (e) { return ''; } }
  function pas(e) { return e.pas || 'invite'; }
  function dia(e) { return e.dia || {}; }
  function nQuestions(e) {
    return (e.direct && e.direct.n) || (dia(e).ecran === 'scene' && dia(e).total) || C().questions || 14;
  }
  function simule(ctx) { return ctx.simulation || S.simulation.locale(); }
  function enBase() { var t = S.transport(); return !!t.nom && t.nom !== 'local'; }

  /* ============================================================
   *  1. Les scores par équipe
   * ============================================================ */
  /* combien de questions sont corrigées */
  function qCourante(e, ctx) {
    if (e.direct) return e.direct.phase === 'question' ? e.direct.i : e.direct.i + 1;
    var d = dia(e);
    if (d.ecran === 'scene') {
      if (d.phase === 'fin') return d.total || 0;
      if (d.phase === 'correction') return (d.idx || 0) + 1;
      return d.phase === 'question' ? (d.idx || 0) : 0;
    }
    return simule(ctx) ? (e.simuQ || 0) : 0;
  }
  function partie(e) {
    return e.direct ? e.direct.g : (dia(e).ecran === 'scene' && dia(e).partie ? String(dia(e).partie).slice(0, 8) : null);
  }
  /* { q, lignes: [{id, nom, couleur, n, moy|null, rang|null}] classées, jouees } */
  function tableau(ctx) {
    var A = window.SeanceAmphi, e = ctx.etat, q = qCourante(e, ctx), g = partie(e);
    if (!A) return { q: q, lignes: [], recus: 0 };
    var rep = ctx.reponses('score').filter(function (r) { return r.v && typeof r.v === 'object'; });
    // partie lancée depuis un autre écran : la plus récente des tablettes fait foi
    if (!g) rep.forEach(function (r) { if (!r.v.simu) g = r.v.g; });
    var pts = {}, vues = {}, recus = 0;
    rep.forEach(function (r) {
      var v = r.v;
      if (v.simu) {
        if (!simule(ctx) || !q) return;
        pts[r.p] = v.h[Math.min(q, v.h.length) - 1]; vues[r.p] = q; recus++;
      } else if (v.g === g && v.q >= v.d) {
        pts[r.p] = v.pts; vues[r.p] = v.q - v.d + 1; recus++;
        if (v.q > q) q = v.q;
      }
    });
    var tv = A.parEquipe(vues);
    var l = A.parEquipe(pts).map(function (x, i) {
      var v = tv[i].somme;
      return { id: x.id, nom: x.nom, couleur: x.couleur, n: x.n, moy: x.n >= A.SEUIL && v ? Math.round(x.somme / v * q) : null, rang: null };
    });
    var ordre = l.filter(function (x) { return x.moy != null; }).sort(function (a, b) { return b.moy - a.moy; });
    ordre.forEach(function (x, i) { x.rang = i && ordre[i - 1].moy === x.moy ? ordre[i - 1].rang : i + 1; });
    return { q: q, recus: recus, lignes: ordre.concat(l.filter(function (x) { return x.moy == null; })) };
  }
  function effectifs(ctx) {
    var tous = {};
    ctx.participants().forEach(function (p) { tous[p] = 1; });
    Object.keys(window.SeanceAmphi.places()).forEach(function (p) { tous[p] = 1; });
    return window.SeanceAmphi.parEquipe(tous);
  }
  function masque(x) { return x.n ? 'moins de ' + window.SeanceAmphi.SEUIL : ''; }
  function rang(r) { return r === 1 ? '1re' : r + 'e'; }
  function gagnants(t) { return t.q ? t.lignes.filter(function (x) { return x.rang === 1; }) : []; }
  function bravo(t) {
    var g = gagnants(t), b = C().bravo || {};
    if (!g.length) return 'Bien joué !';
    if (g.length === 1) return b[g[0].id] || ('Bravo : ' + g[0].nom + ' !');
    var noms = g.map(function (x) { return x.nom; });
    return 'Égalité : ' + noms.slice(0, -1).join(', ') + ' et ' + noms[noms.length - 1];
  }

  /* un faux joueur : son score après chaque question ; la forme de chaque
     équipe change d'une question à l'autre, pour que la tête change */
  function scoreSimule(p) {
    var n = C().questions || 14, eq = window.SeanceAmphi ? window.SeanceAmphi.equipeDeP(p.id) : 'furtifs';
    var niveau = p.alea(), joueur = p.alea() < 0.45, h = [], total = 0, justes = 0;
    for (var i = 0; i < n; i++) {
      var forme = S.alea('equipe-' + eq + '-' + Math.floor(i / 2))();
      var bon = p.alea() < 0.22 + 0.4 * niveau + 0.34 * forme;
      var gain = bon ? Math.round(1000 - 500 * (0.15 + 0.75 * p.alea())) : 0;
      if (joueur && p.alea() < 0.3) {                       // un pari : le score peut redescendre
        var mise = Math.round(total * (p.alea() < 0.2 ? 0.5 : 0.25));
        gain += bon ? Math.round(mise * 0.25) : -mise;
      }
      total = Math.max(0, total + gain); if (bon) justes++;
      h.push(total);
    }
    return { simu: 1, g: 'simu', q: n, d: 1, pts: total, justes: justes, n: n, h: h };
  }

  /* ============================================================
   *  2. Le quiz de secours (sans Diapason) : les questions, les règles
   *     Les questions viennent de la base, avec la session du gestionnaire
   *     (ou d'un fichier choisi à la main). Elles contiennent les réponses :
   *     elles restent dans le navigateur de l'appareil qui conduit et de
   *     celui qui projette, jusqu'au lendemain de la séance.
   * ============================================================ */
  var Fichier = {
    cle: 'seance.quiz', jusqua: '2026-12-19T23:59:59',
    lire: function () {
      try {
        var f = JSON.parse(localStorage.getItem(this.cle) || 'null');
        if (f && Date.now() > Date.parse(f.jusqua)) { this.effacer(); return null; }
        return f;
      } catch (e) { return null; }
    },
    ecrire: function (t) {
      var d = JSON.parse(t);
      this.garder(Array.isArray(d) ? d[0] : d, 'fichier');
    },
    garder: function (d, source) {
      if (!d || !Array.isArray(d.questions)) throw new Error('Ce n’est pas un quiz Diapason.');
      var bonnes = [], rangs = [];               // rangs : leur place dans Diapason
      d.questions.forEach(function (q, i) { if (jouable(q)) { bonnes.push(q); rangs.push(i); } });
      if (!bonnes.length) throw new Error('Aucune question jouable sans Diapason.');
      localStorage.setItem(this.cle, JSON.stringify({ jusqua: this.jusqua, source: source, titre: String(d.titre || 'Quiz'), questions: bonnes, rangs: rangs, sautees: d.questions.length - bonnes.length }));
    },
    chercher: function () {
      var moi = this, B = window.SeanceBase;
      if (!B || !B.quiz) return Promise.reject(new Error('Pas de base : choisissez un fichier.'));
      return B.quiz(C().salle || 'SEANCE').then(function (q) {
        if (!q) throw new Error('Le quiz n’est pas dans Diapason.');
        moi.garder(q, 'base');
        return moi.lire();
      }, function (e) {
        throw new Error(/SESSION|HTTP_40[13]/.test(String(e && e.code)) ? 'Cet appareil n’est pas connecté au tableau de bord.' : 'Les questions ne sont pas arrivées : vérifiez le réseau.');
      });
    },
    effacer: function () { try { localStorage.removeItem(this.cle); } catch (e) { /* rien */ } }
  };
  function jouable(q) {
    if (!q || !q.enonce || q.image || /\$[^$]+\$/.test(q.enonce + (q.options || []).join(' '))) return false;
    if (q.type === 'qcm') return Array.isArray(q.options) && Array.isArray(q.correct) && q.correct.length > 0;
    if (q.type === 'vf') return Array.isArray(q.correct) && q.correct.length === 1;
    if (q.type === 'curseur') return !!q.curseur && typeof q.curseur.valeur === 'number';
    if (q.type === 'mot') return !!q.mot && Array.isArray(q.mot.acceptes) && q.mot.acceptes.length > 0;
    if (q.type === 'num') return !!q.num && typeof q.num.valeur === 'number' && !(q.num.unites && q.num.unites.length > 1);
    return false;                                  // association, remise en ordre, zone : sautées
  }
  /* ce que les tablettes reçoivent pendant la question : rien de la réponse */
  function publique(q) {
    var p = { type: q.type, enonce: q.enonce, notion: q.notion || '', temps: q.temps || 20 };
    if (q.type === 'qcm' || q.type === 'vf') { p.options = q.options || ['Vrai', 'Faux']; p.multiple = q.correct.length > 1; }
    if (q.type === 'curseur') p.curseur = { min: q.curseur.min, max: q.curseur.max, pas: q.curseur.pas || 1, unite: q.curseur.unite || '' };
    if (q.type === 'mot') p.indice = q.mot.indice || '';
    if (q.type === 'num') p.unite = q.num.unite || '';
    return p;
  }
  function corrige(q) {
    if (q.type === 'qcm' || q.type === 'vf') return { correct: q.correct };
    if (q.type === 'curseur') { var t = q.curseur.tolerance || 0; return { valeur: q.curseur.valeur, tolerance: t, marge: q.curseur.marge || 3 * t }; }
    if (q.type === 'mot') return { acceptes: q.mot.acceptes };
    return { valeur: q.num.valeur, tolerance: Math.abs(q.num.valeur) * (q.num.tolerance || 0) };
  }
  function plat(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  /* part juste, de 0 à 1 (le curseur a des points partiels) */
  function juger(c, v) {
    if (v == null) return 0;
    if (c.correct) return Array.isArray(v) && v.slice().sort().join() === c.correct.slice().sort().join() ? 1 : 0;
    if (c.acceptes) return c.acceptes.some(function (a) { return plat(a) === plat(v); }) ? 1 : 0;
    var ecart = Math.abs(Number(v) - c.valeur), tol = c.tolerance + 1e-9;
    if (ecart <= tol) return 1;
    return c.marge && ecart < c.marge ? Math.max(0, 1 - (ecart - c.tolerance) / (c.marge - c.tolerance)) * 0.9 : 0;
  }
  /* la règle de Diapason : 1 000 points, la moitié perdue au fil du chrono ; la mise */
  function gain(part, t, duree, mise) {
    return Math.round(part * (1000 - 500 * Math.min(1, t / duree))) + (mise ? (part === 1 ? Math.round(mise * 0.25) : -mise) : 0);
  }
  function solution(p, c) {
    if (c.correct) return c.correct.map(function (i) { return p.options[i]; }).join(' · ');
    if (c.acceptes) return c.acceptes[0];
    var u = (p.curseur && p.curseur.unite) || p.unite;
    return nombre(c.valeur) + (u ? ' ' + u : '');
  }

  /* cet appareil a-t-il bien le quiz qui se joue ? (le téléphone et la projection ont chacun le leur) */
  function aLeQuiz(d) {
    var f = Fichier.lire(), q = f && f.questions[d.i];
    return !!q && f.questions.length === d.n && q.enonce === d.pub.enonce;
  }
  /* la première question à jouer : le début, ou là où Diapason s'est arrêté */
  function reprise(e) {
    var f = Fichier.lire(), d = dia(e), i = -1;
    if (!f || d.ecran !== 'scene' || !(d.idx >= 0) || d.phase === 'accueil' || d.phase === 'fin') return 0;
    (f.rangs || []).some(function (r, k) { if (r >= d.idx + (d.phase === 'correction' ? 1 : 0)) { i = k; return true; } return false; });
    return Math.max(0, i);
  }
  function poserDirect(ctx, i) {
    var f = Fichier.lire(); if (!f || !f.questions[i]) return false;
    var d = ctx.etat.direct || { g: 'direct-' + Date.now().toString(36), corrs: {} };
    ctx.poser({ pas: 'jeu', direct: { g: d.g, i: i, n: f.questions.length, phase: 'question', t0: Date.now(),
      pub: publique(f.questions[i]), corr: null, corrs: d.corrs } });
    return true;
  }
  function corrigerDirect(ctx) {
    var d = ctx.etat.direct;
    if (!d || d.phase !== 'question' || !aLeQuiz(d)) return;
    var q = Fichier.lire().questions[d.i];
    var c = corrige(q), corrs = Object.assign({}, d.corrs), complet = Object.assign({ cours: q.cours || '' }, c);
    corrs[d.i] = Object.assign({ duree: d.pub.temps * 1000 }, c);
    ctx.poser({ direct: Object.assign({}, d, { phase: 'correction', corr: complet, corrs: corrs }) });
  }

  /* ============================================================
   *  3. Suivant / Précédent : le même geste partout (conducteur,
   *     projection, et dans le cadre de Diapason)
   * ============================================================ */
  var dernierLancement = 0;
  function lancer(ctx) { dernierLancement = Date.now(); ctx.commande('lancer', { id: String(Date.now()) }); }
  function aDesScores(ctx) { return tableau(ctx).recus > 0; }
  /* Diapason n'est pas là (pas connecté, ou pas de projection) et rien ne le
     remplace : « Suivant » reste sur place et le conducteur dit pourquoi */
  function bloque(ctx) {
    var e = ctx.etat, p = pas(e);
    if (e.direct || simule(ctx) || (p !== 'invite' && p !== 'jeu')) return false;
    return !/^(bibliotheque|scene)$/.test(dia(e).ecran || '') && !aDesScores(ctx);
  }

  function avancer(ctx) {
    var e = ctx.etat, d = dia(e), p = pas(e);
    if (p === 'revele') return false;
    if (p === 'finale') { ctx.poser({ pas: 'revele' }); return true; }
    if (bloque(ctx)) { ctx.poser({ alerte: Date.now() }); return true; }   // jamais de saut silencieux
    if (p === 'invite') {
      ctx.poser({ pas: 'jeu' });
      if (e.direct) return true;
      if (d.ecran === 'bibliotheque' || (d.ecran === 'scene' && d.phase === 'fin' && !aDesScores(ctx))) lancer(ctx);
      return true;
    }
    if (e.direct) {
      if (!aLeQuiz(e.direct)) {                // lancé depuis un autre appareil : on va chercher les questions
        var la = e.direct;
        Fichier.chercher().then(function () {
          var x = ctx.etat.direct;
          if (x && x.i === la.i && x.phase === la.phase && aLeQuiz(x)) avancer(ctx);
        }, function () { ctx.poser({ alerte: Date.now() }); });
        return true;
      }
      if (e.direct.phase === 'question') corrigerDirect(ctx);
      else if (e.direct.i + 1 >= e.direct.n || !poserDirect(ctx, e.direct.i + 1)) ctx.poser({ pas: 'finale' });
      return true;
    }
    if (d.ecran === 'scene') {
      if (d.phase === 'fin') ctx.poser({ pas: 'finale' });
      else ctx.commande('avancer', { id: String(Date.now()) });
      return true;
    }
    if (Date.now() - dernierLancement < 8000) return true;      // la partie s'ouvre
    if (d.ecran === 'bibliotheque' && !aDesScores(ctx)) { lancer(ctx); return true; }   // connecté après coup
    if (simule(ctx) && (e.simuQ || 0) < nQuestions(e)) { ctx.poser({ simuQ: (e.simuQ || 0) + 1 }); return true; }
    ctx.poser({ pas: aDesScores(ctx) ? 'finale' : 'revele' });  // plus rien à jouer
    return true;
  }
  function reculer(ctx) {
    var p = pas(ctx.etat), avant = { revele: aDesScores(ctx) ? 'finale' : 'jeu', finale: 'jeu', jeu: 'invite' }[p];
    if (!avant) return false;
    ctx.poser({ pas: avant });
    return true;
  }

  /* ============================================================
   *  4. La projection
   * ============================================================ */
  function projeter(el, ctx) {
    var c = C(), embarquee = window.top !== window.self;       // la répétition du conducteur
    el.classList.add('s-dia');
    if (ctx.reduireMouvement) el.classList.add('s-dia-calme');
    el.innerHTML =
      '<div class="s-dia-plateau">' +
        '<div class="s-dia-ecran">' +
          '<div class="s-dia-cadre" hidden><iframe title="Diapason, l’écran de jeu" allow="fullscreen"></iframe></div>' +
          '<div class="s-dia-panneau"></div>' +
        '</div>' +
        '<div class="s-dia-salle">' +
          '<p class="s-dia-entete"></p>' +
          '<div class="s-dia-amphi"></div>' +
          '<ol class="s-dia-rangs"></ol>' +
          '<p class="s-dia-unite">points par personne, en moyenne</p>' +
        '</div>' +
      '</div>' +
      '<div class="s-dia-revele" hidden></div>';
    function $(s) { return el.querySelector(s); }
    var plateau = $('.s-dia-plateau'), boite = $('.s-dia-cadre'), cadre = $('iframe'), panneau = $('.s-dia-panneau');
    var entete = $('.s-dia-entete'), rangs = $('.s-dia-rangs'), revele = $('.s-dia-revele');
    var amphi = window.SeanceAmphi ? window.SeanceAmphi.dessiner($('.s-dia-amphi'), { mode: 'equipes', label: 'L’amphi par équipes, écran en bas' })
      : { maj: function () {}, fin: function () {} };
    var lignes = {}, clePanneau = '', minuterieSimu = null, chrono = null, alterne = 0, tourne = null, parti = false, demande = false;

    (window.SeanceAmphi ? window.SeanceAmphi.equipes : []).forEach(function (x) {
      var li = document.createElement('li');
      li.style.setProperty('--c', x.couleur);
      li.innerHTML = '<span class="s-dia-r"></span><span class="s-dia-nom">' + esc(x.nom) + '</span><span class="s-dia-barre"><i></i></span><b></b>';
      rangs.appendChild(li); lignes[x.id] = li;
    });

    /* ---------- le cadre de Diapason ---------- */
    var moi = { ecran: null };            // ce que dit MON cadre
    function caler() {
      var w = boite.clientWidth, h = boite.clientHeight;
      if (!w || !h) return;
      // la page est dessinée à une taille fixe puis agrandie : lisible du fond
      var L = plateau.getAttribute('data-vue') === 'quiz' ? 1360 : 980, k = w / L;
      try { cadre.contentDocument.documentElement.classList.toggle('s-cote', L === 980); } catch (e) { /* pas encore là */ }
      cadre.style.width = L + 'px'; cadre.style.height = Math.round(h / k) + 'px'; cadre.style.transform = 'scale(' + k + ')';
    }
    function surMessage(ev) {
      var m = ev.data;
      if (ev.origin !== location.origin || ev.source !== cadre.contentWindow || !m || m.source !== 'diapason' || m.role !== 'animateur') return;
      moi = { ecran: m.ecran, phase: m.phase || null, vue: m.vue || null, idx: m.idx == null ? null : m.idx, total: m.total || null,
        partie: m.partie || null, erreur: m.erreur || null };
      var avant = dia(ctx.etat);
      // dans la répétition, une seconde projection ne dément pas la première
      if (embarquee && avant.ecran === 'scene' && moi.ecran !== 'scene') return;
      if (JSON.stringify(avant) !== JSON.stringify(moi)) ctx.poser({ dia: moi });
    }
    function brancherCadre() {
      var w = cadre.contentWindow, d;
      try { d = cadre.contentDocument; } catch (e) { return; }
      if (!w || !d || !d.head) return;
      var st = d.createElement('style');
      // devant la salle : ni liste de pseudos, ni boutons (« Suivant » fait tout),
      // ni QR code de Diapason (il ferait jouer hors des équipes)
      st.textContent = '.accueil{grid-template-columns:minmax(0,1fr)!important}.accueil .gauche{border-right:0!important;justify-content:center!important}' +
        '.accueil .droite,.accueil .rejoindre,.scene .pied,#b-plein,#b-sortir,#b-retour{display:none!important}' +
        // à côté de l'amphi, l'écran est plus haut que large : tout grandit
        '.s-cote .accueil .titre-affiche{font-size:8.5vw!important}.s-cote .accueil .sous,.s-cote .accueil .capitales{font-size:2.1vw!important}.s-cote .corps p.note,.s-cote .curseur-juste{font-size:2.1vw!important}' +
        '.s-cote .q-enonce{font-size:4.3vw!important}.s-cote .q-enonce.long{font-size:3.5vw!important}.s-cote .q-enonce.tres-long{font-size:2.6vw!important}' +
        '.s-cote .q-enonce.corr{font-size:3.3vw!important}.s-cote .q-enonce.corr.tres-long{font-size:2.2vw!important}' +
        '.s-cote .grille-proj .rep{font-size:2.7vw!important;padding:8px 14px!important}.s-cote .grille-proj.corr .rep{font-size:2.3vw!important}' +
        '.s-cote .panneau p{font-size:2.35vw!important}.s-cote .panneau h3{font-size:1.5vw!important;letter-spacing:.14em}.s-cote .barres .ligne{font-size:2.1vw!important}' +
        '.s-cote .ordre-proj,.s-cote .assoc-proj,.s-cote .curseur-proj,.s-cote .bandeau-saisie{font-size:2.7vw!important}' +
        '.s-cote .zone-corr{grid-template-columns:minmax(0,1fr)!important}.s-cote .zone-corr .correction{grid-template-columns:minmax(0,1fr) minmax(0,1.1fr)!important}' +
        '.s-cote .scene .tete,.s-cote .q-notion,.s-cote .compte .nb-rep{font-size:1.7vw!important}';
      d.head.appendChild(st);
      vouvoyer(d.body, SALLE);
      new w.MutationObserver(function () { vouvoyer(d.body, SALLE); }).observe(d.body, { childList: true, subtree: true });
      caler();
      // les touches tapées dans le cadre pilotent la séance, comme ailleurs
      w.addEventListener('keydown', function (ev) {
        var t = ev.target || {}, n = t.tagName || '';
        // la télécommande (Page suivante, Page précédente) sort aussi d'un champ, comme dans seance.js
        if ((/^(INPUT|TEXTAREA|SELECT)$/.test(n) && !/^Page(Down|Up)$/.test(ev.key)) || d.querySelector('dialog[open]') || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        if (n === 'BUTTON' && (ev.key === ' ' || ev.key === 'Enter')) return;
        ev.stopImmediatePropagation(); ev.preventDefault();
        if (ev.repeat) return;              // touche maintenue : un seul pas
        document.dispatchEvent(new KeyboardEvent('keydown', { key: ev.key, bubbles: true, cancelable: true }));
      }, true);
    }
    function envoyer(m) { m.source = 'seance'; if (cadre.contentWindow) cadre.contentWindow.postMessage(m, location.origin); }
    function surCommande(nom, d) {
      var sig = JSON.stringify(dia(ctx.etat));
      function agir() {
        if (parti || (embarquee && sig !== JSON.stringify(dia(ctx.etat)))) return;   // l'autre projection l'a fait
        if (nom === 'lancer') envoyer({ action: 'lancer', salle: c.salle, groupe: c.groupe || null, options: { pari: false, mise: c.mise !== false } });
        else envoyer({ action: 'avancer' });
      }
      if (nom === 'recharger') { cadre.src = cadre.src; return; }
      if (nom !== 'lancer' && nom !== 'avancer') return;
      if (embarquee) setTimeout(agir, nom === 'lancer' ? 3000 : 1200); else agir();
    }
    /* connexion faite dans un autre onglet (quiz-commun.js, CLE_SESSION) : le
       cadre, resté sur le formulaire, se recharge de lui-même */
    function surSession(ev) {
      if (ev.key === 'quiz.prof' && ev.newValue && moi.ecran === 'connexion') cadre.src = cadre.src;
    }
    window.addEventListener('storage', surSession);
    window.addEventListener('message', surMessage);
    cadre.addEventListener('load', brancherCadre);
    cadre.src = adresse(c.animer || '../../outils/quiz/animer.html?seance=1');
    var rejointe = null;                  // une partie ouverte ailleurs : mon cadre la rejoint
    function rejoindre(e) {
      var p = dia(e).partie;
      if (embarquee && dia(e).ecran === 'scene' && p && moi.ecran === 'bibliotheque' && rejointe !== p) { rejointe = p; cadre.src = cadre.src; }
    }

    /* ---------- la moitié gauche, quand ce n'est pas Diapason ---------- */
    function invitation() {
      return '<div class="s-dia-invite">' +
        '<h2 class="s-dia-titre">' + esc(c.titre || 'À vous de jouer') + '</h2>' +
        (montrable(c.quiz) ? '<p class="s-dia-quiz">' + esc(c.quiz) + '</p>' : '') +
        (montrable(c.equipes) ? '<p class="s-dia-consigne">' + esc(c.equipes) + '</p>' : '') +
        (montrable(c.paris) ? '<p class="s-dia-paris"><span aria-hidden="true">🎲</span> ' + esc(c.paris) + '</p>' : '') +
        '<div class="s-dia-acces"><div class="s-dia-qr" role="img" aria-label="QR code de la séance">' + S.qrSvg(S.adresseTablette(), { marge: 1 }) + '</div>' +
          '<p>' + esc(c.consigne || 'Pas encore connecté ? Scannez.') + '</p></div>' +
      '</div>';
    }
    function panneauSimu(e) {
      var q = e.simuQ || 0, n = nQuestions(e);
      return '<div class="s-dia-manche"><p>Question</p><b>' + Math.max(1, q) + '</b><p>sur ' + n + '</p>' +
        '<div class="s-dia-pas" aria-hidden="true">' + Array.apply(null, Array(n)).map(function (x, i) { return '<i' + (i < q ? ' class="fait"' : '') + '></i>'; }).join('') + '</div>' +
        '<p class="s-dia-mention">Partie simulée</p></div>';
    }
    function panneauDirect(d) {
      var p = d.pub, k = d.phase === 'correction' ? d.corr : null, rep = reponsesDirect(d), h = '';
      if (p.options) {
        h = '<ul class="s-dia-options' + (p.options.length > 4 ? ' serre' : '') + '">' + p.options.map(function (o, i) {
          var bon = k && k.correct.indexOf(i) >= 0;
          return '<li class="o' + i + (k ? (bon ? ' bonne' : ' eteinte') : '') + '"><span class="s-dia-forme" aria-hidden="true">' + FORMES[i] + '</span>' +
            '<span>' + texte(o) + '</span>' + (k ? '<b>' + (bon ? '✓ ' : '') + (rep.comptes[i] || 0) + '</b>' : '') + '</li>';
        }).join('') + '</ul>';
      } else if (k) h = '<p class="s-dia-solution">✓ ' + esc(solution(p, k)) + '</p>';
      else h = '<p class="s-dia-faire">' + (p.type === 'curseur' ? 'Placez le curseur sur votre tablette.' : 'Écrivez sur votre tablette.') + '</p>';
      return '<div class="s-dia-direct">' +
        '<div class="s-dia-dtete"><span>Question ' + (d.i + 1) + ' sur ' + d.n + '</span><span>' + esc(p.notion) + '</span></div>' +
        '<div class="s-dia-dhaut"><p class="s-dia-enonce' + (p.enonce.length > 95 ? ' long' : '') + '">' + texte(p.enonce) + '</p>' +
          (k ? '' : '<div class="s-dia-rond"><span></span></div>') + '</div>' + h +
        (k && k.cours ? '<p class="s-dia-cours">' + texte(k.cours) + '</p>' : '') +
        '<p class="s-dia-drep"></p></div>';
    }
    /* les réponses au quiz direct : vraies, plus celles de la simulation */
    function reponsesDirect(d) {
      var comptes = {}, n = 0, joueurs = 0, ecoule = d.phase === 'question' ? (Date.now() - d.t0) / (d.pub.temps * 1000) : 2;
      function compter(v) { n++; (Array.isArray(v) ? v : []).forEach(function (i) { comptes[i] = (comptes[i] || 0) + 1; }); }
      ctx.reponses('d' + d.i).forEach(function (r) { if (r.v && r.v.g === d.g) compter(r.v.v); });
      if (simule(ctx)) ctx.reponses('score').forEach(function (r) {
        if (!r.v || !r.v.simu) return;
        joueurs++;
        var al = S.alea(r.p + '-' + d.i);
        if (al() * 0.95 > ecoule) return;
        var bon = d.corr && d.corr.correct;
        compter(!d.pub.options ? null : bon && al() < 0.6 ? bon : [Math.floor(al() * d.pub.options.length)]);
      });
      return { n: n, comptes: comptes };
    }
    function tic() {
      var d = ctx.etat.direct; if (!d || parti) return;
      var n = reponsesDirect(d).n, p = panneau.querySelector('.s-dia-drep'), r = panneau.querySelector('.s-dia-rond');
      if (p) p.textContent = n + ' réponse' + (n > 1 ? 's' : '');
      if (!r || d.phase !== 'question') return;
      var duree = d.pub.temps * 1000, reste = duree - (Date.now() - d.t0);
      r.style.setProperty('--p', Math.max(0, reste / duree).toFixed(3));
      r.firstChild.textContent = Math.max(0, Math.ceil(reste / 1000));
      // par la base, les tablettes reçoivent la question quelques secondes après l'écran
      if (pas(ctx.etat) === 'jeu' && reste < (enBase() ? -7000 : -800)) corrigerDirect(ctx);
    }

    /* ---------- le rendu ---------- */
    function rendre() {
      if (parti) return;
      var e = ctx.etat, p = pas(e), d = dia(e), t = tableau(ctx), finale = p === 'finale';
      var scene = d.ecran === 'scene' && !e.direct, montre = (p === 'jeu' && scene) || (!!e.montrerDia && !e.direct && p !== 'finale' && p !== 'revele');
      var vue = finale ? 'amphi' : p === 'jeu' ? (VUES[e.vue] ? e.vue : 'moitie') : 'invite';
      plateau.setAttribute('data-vue', vue); plateau.classList.toggle('s-dia-fini', finale);
      rejoindre(e);

      // à gauche
      boite.hidden = !montre; panneau.hidden = montre;
      if (montre) caler();
      var simu = p === 'jeu' && !scene && !e.direct && simule(ctx);
      var cle = montre ? 'cadre' : e.direct && p !== 'invite' ? 'direct|' + e.direct.g + e.direct.i + e.direct.phase : simu ? 'simu|' + (e.simuQ || 0) : 'invite';
      if (cle !== clePanneau) {
        clePanneau = cle;
        panneau.innerHTML = cle === 'cadre' ? '' : cle === 'invite' ? invitation() : simu ? panneauSimu(e) : panneauDirect(e.direct);
      }
      clearInterval(chrono); chrono = null;
      if (cle.indexOf('direct') === 0) {
        // à la fin du temps, c'est la projection qui corrige : il lui faut les questions
        if (!aLeQuiz(e.direct) && !demande) { demande = true; Fichier.chercher().catch(function () { /* « Suivant » corrige */ }); }
        tic(); chrono = setInterval(tic, 250);
      }
      if (simu && !minuterieSimu && !embarquee) minuterieSimu = setInterval(function () {
        var x = ctx.etat;
        if (pas(x) !== 'jeu' || x.direct || dia(x).ecran === 'scene' || !simule(ctx) || (x.simuQ || 0) >= nQuestions(x)) { clearInterval(minuterieSimu); minuterieSimu = null; return; }
        ctx.poser({ simuQ: (x.simuQ || 0) + 1 });
      }, RYTHME_SIMU);

      // à droite : l'amphi et le classement
      var eq = {}, vals = t.lignes.filter(function (x) { return x.moy != null; }).map(function (x) { return x.moy; });
      var max = Math.max.apply(null, vals.concat(1)), min = Math.min.apply(null, vals.concat(max));
      var joue = p !== 'invite' && t.q > 0 && vals.length > 0;
      if (joue) t.lignes.forEach(function (x) {
        eq[x.id] = x.moy == null ? { force: 0 } : { texte: nb(x.moy), sous: rang(x.rang), force: max > min ? 0.7 + 0.3 * (x.moy - min) / (max - min) : 1 };
      });
      else effectifs(ctx).forEach(function (x) {
        eq[x.id] = x.moy == null ? { force: 0.3 } : { texte: nb(x.n), sous: 'joueurs', force: 0.85 };
      });
      var g = finale ? gagnants(t) : [];
      amphi.maj({ equipes: eq, gagnante: g.length ? g[alterne % g.length].id : null });
      // ex æquo : la victoire passe d'une équipe à l'autre
      if (g.length > 1 && !tourne) tourne = setInterval(function () { alterne++; rendre(); }, 3500);
      if (g.length < 2 && tourne) { clearInterval(tourne); tourne = null; }
      plateau.classList.toggle('s-dia-joue', joue);
      entete.textContent = finale ? bravo(t) : joue ? 'Après la question ' + t.q + ' sur ' + Math.max(t.q, nQuestions(e)) : 'Les équipes';
      t.lignes.forEach(function (x, i) {
        var li = lignes[x.id]; if (!li) return;
        li.style.setProperty('--i', i);
        li.classList.toggle('s-dia-masquee', x.moy == null);
        li.classList.toggle('s-dia-tete', x.rang === 1);
        li.children[0].textContent = x.rang || '–';
        li.querySelector('i').style.width = (x.moy == null ? 0 : Math.max(3, x.moy / max * 100)).toFixed(1) + '%';
        li.children[3].textContent = x.moy == null ? masque(x) : nb(x.moy);
      });
      if (finale && t.q) {
        var f = { gagnants: gagnants(t).map(function (x) { return x.id; }), rangs: {} };
        t.lignes.forEach(function (x) { if (x.rang) f.rangs[x.id] = x.rang; });
        if (JSON.stringify(f) !== JSON.stringify(e.final || null)) ctx.poser({ final: f });
      }

      // la révélation
      var rv = p === 'revele';
      plateau.style.visibility = rv ? 'hidden' : '';
      if (rv && revele.hidden) {
        var v = c.revelation || {};
        revele.innerHTML = '<h2 class="s-dia-titre">' + esc(v.titre || '') + '</h2><p class="s-dia-sous">' + esc(v.sous || '') + '</p>' +
          '<div class="s-dia-faits">' + (v.faits || []).map(function (x, j) {
            return '<div class="s-dia-fait" style="--j:' + j + '"><b>' + esc(x.valeur) + '</b><span>' + esc(x.libelle) + '</span></div>';
          }).join('') + '</div>';
      }
      revele.hidden = !rv;
    }
    function touches(ev) {
      var v = { 1: 'moitie', 2: 'quiz', 3: 'amphi' }[ev.key];
      if (!v || ev.ctrlKey || ev.altKey || ev.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test((ev.target || {}).tagName)) return;
      ctx.poser({ vue: v });
    }
    document.addEventListener('keydown', touches);
    window.addEventListener('resize', caler);
    ctx.surCommande(surCommande);
    ctx.surEtat(rendre);
    ctx.surChangement(rendre);
    rendre();
    return function () {
      parti = true;
      clearInterval(chrono); clearInterval(minuterieSimu); clearInterval(tourne);
      window.removeEventListener('storage', surSession);
      window.removeEventListener('message', surMessage);
      window.removeEventListener('resize', caler);
      document.removeEventListener('keydown', touches);
      amphi.fin();
    };
  }

  /* ============================================================
   *  5. La tablette
   * ============================================================ */
  /* Diapason tutoie les élèves : ici, il vouvoie (textes de la page du
     joueur, jamais ceux des questions) */
  var VOUS = [
    [/En attente du professeur : .*/, 'La partie va s’ouvrir.'],
    [/Regarde le tableau : la partie va commencer\./, 'Regardez l’écran : la partie va commencer.'],
    [/Ce n'est pas mon nom/, 'Changer de pseudo'],
    [/Ton prénom et l.initiale de ton nom/, 'Votre pseudo'], [/Ton nom/, 'Votre pseudo'], [/Changer mon nom/, 'Changer de pseudo'],
    [/coche-les toutes, puis envoie/, 'cochez-les toutes, puis envoyez'],
    [/Touche ta réponse, choisis ta mise, puis envoie/, 'Touchez votre réponse, choisissez votre mise, puis envoyez'],
    [/Touche ta réponse, coche le pari si tu es sûr de toi, puis envoie/, 'Touchez votre réponse, pariez si vous êtes sûr, puis envoyez'],
    [/Fais glisser les étiquettes pour les ranger, ou touche/, 'Faites glisser les étiquettes pour les ranger, ou touchez'],
    [/Touche l'endroit sur l'image, puis envoie/, 'Touchez l’endroit sur l’image, puis envoyez'],
    [/Touche un élément à gauche, puis son partenaire à droite\. Touche une paire/, 'Touchez un élément à gauche, puis son partenaire à droite. Touchez une paire'],
    [/gagne des points, tu pourras en miser/, 'gagnez des points, vous pourrez en miser'],
    [/Mise des points : \+ 25 % de ta mise si c'est juste, ta mise perdue sinon/, 'Misez des points : + 25 % de votre mise si c’est juste, votre mise perdue sinon'],
    [/Attends la correction au tableau/, 'La correction arrive à l’écran'], [/La correction arrive au tableau/, 'La correction arrive à l’écran'],
    [/tu as misé/, 'vous avez misé'], [/tu as parié/, 'vous avez parié'],
    [/ta partie est gardée, la page réessaie toute seule/, 'votre partie est gardée, la page réessaie toute seule'],
    [/Réessaie\./, 'Réessayez.'], [/Ta réponse/, 'Votre réponse'], [/Ta mise/, 'Votre mise'], [/^¼$/, 'Un quart'], [/^½$/, 'La moitié'], [/Ton score/, 'Votre score']
  ];
  /* l'écran de jeu : une salle, pas une classe */
  var SALLE = [[/^Réponses de la classe/, 'Réponses de la salle'], [/^Tapé en classe/, 'Vos mots'], [/(\d+) élève(s?)$/, '$1 personne$2']];
  function vouvoyer(racine, liste) {
    var w = racine.ownerDocument.createTreeWalker(racine, 4), n;
    while ((n = w.nextNode())) {
      if (!liste && !/\b(t[aoue]s?|ton|regarde|touche|attends|fais|coche|réessaie|nom|professeur|tableau)\b|[¼½]/i.test(n.data)) continue;
      if (n.parentNode.closest('.enonce, .rep, #ordre, #assoc, .indice-texte, .encart:not(#reseau) p')) continue;
      var t = n.data;
      (liste || VOUS).forEach(function (x) { t = t.replace(x[0], x[1]); });
      if (t !== n.data) n.data = t;
    }
  }

  function participer(el, ctx) {
    var c = C(), A = window.SeanceAmphi, parti = false;
    var monEquipe = A ? A.equipe(A.equipeDe(S.maReponse('meteo', 'place'))) : { id: 'furtifs', nom: 'Furtifs', couleur: '#C9CDE6', encre: '#2A3058' };
    el.classList.add('s-dia-tab');
    el.style.setProperty('--c', monEquipe.couleur); el.style.setProperty('--e', monEquipe.encre);
    el.innerHTML =
      '<div class="s-dia-bande"><span class="s-dia-equipe">' + esc(monEquipe.nom) + '</span><span class="s-dia-mot" role="status"></span></div>' +
      '<div class="s-dia-zone"><div class="s-dia-jeu"></div><div class="s-dia-voile"></div></div>';
    var mot = el.querySelector('.s-dia-mot'), jeu = el.querySelector('.s-dia-jeu'), voile = el.querySelector('.s-dia-voile');
    var cadre = null, phase = null, observateur = null, secours = null, cleVoile = null, vu = {};

    /* ---------- Diapason dans son cadre ---------- */
    function urlJoueur(dansCadre) {
      var u = (c.chemin || '../../outils/quiz/?seance=1&salle=') + encodeURIComponent(c.salle || '');
      var nom = (monEquipe.id === 'furtifs' ? 'Furtif' : monEquipe.nom) + ' ' + (100 + Math.floor(Math.random() * 900));
      return adresse(dansCadre ? u + '&nom=' + encodeURIComponent(nom) : u.replace('seance=1&', ''));
    }
    /* le cadre interroge la vraie base : en répétition locale, il attend que
       la projection dise Diapason connecté */
    function monterCadre() {
      if (cadre || !(enBase() || /^(bibliotheque|scene)$/.test(dia(ctx.etat).ecran || ''))) return;
      cadre = document.createElement('iframe');
      cadre.title = 'Le quiz, dans Diapason';
      cadre.addEventListener('load', habiller);
      cadre.src = urlJoueur(true);
      jeu.innerHTML = ''; jeu.appendChild(cadre);
      secours = setTimeout(function () { if (!phase) { phase = 'absent'; rendre(); } }, 15000);
    }
    function demonterCadre() {
      clearTimeout(secours);
      if (observateur) { observateur.disconnect(); observateur = null; }
      cadre = null; phase = null; jeu.innerHTML = '';
    }
    function habiller() {
      var d; try { d = cadre && cadre.contentDocument; } catch (e) { return; }
      if (!d || !d.head || !d.body) return;
      var st = d.createElement('style');
      st.textContent = '#b-seul,#b-fin,#b-nom,.attente .note,a[href^="entrainement"]{display:none!important}' +
        // tout tient sans défiler, la mise sur deux lignes, et « Envoyer » ne cache rien
        '.eleve main{max-width:860px!important;gap:10px!important}.eleve .bandeau{margin-bottom:8px!important}.eleve .bandeau .marque{font-size:1.2rem!important}' +
        '.eleve .enonce{font-size:1.35rem!important;line-height:1.3!important}.eleve .grille-rep .rep{min-height:68px!important;font-size:1.1rem!important}' +
        '.eleve .pari.mise{flex-flow:row wrap!important;align-items:center!important}.eleve .pari.mise label{flex:0 1 auto}' +
        '.eleve .pari.mise input[type=range]{flex:1 1 160px;width:auto!important;min-height:44px}.eleve .pari.mise .mise-boutons{flex:1 1 100%}' +
        '.eleve .pari.mise .mise-boutons .bouton{min-height:44px!important;font-family:var(--sans)}.eleve .pari.mise .note{font-size:.85rem}' +
        '.eleve #b-valider{margin-top:2px!important}.eleve #b-valider:disabled{opacity:1!important;background:#a39a86!important;border-color:#a39a86!important;color:#1c1813!important}' +
        '.eleve .ordre-glisser li .fleches{flex-direction:row}.eleve .ordre-glisser li .fleches button{width:46px;height:44px;font-size:.95rem}' +
        '@media (min-width:900px) and (max-height:760px){.eleve .grille-rep{grid-template-columns:repeat(2,minmax(0,1fr))!important}' +
        '.eleve .assoc button{min-height:46px!important}.eleve .assoc .col{gap:6px!important}.eleve .ordre-glisser{gap:5px!important}.eleve .ordre-glisser li.glisse{min-height:50px!important;padding:1px 6px 1px 8px!important}}';
      d.head.appendChild(st);
      d.documentElement.lang = 'fr';
      vouvoyer(d.body);
      observateur = new d.defaultView.MutationObserver(function () { vouvoyer(d.body); });
      observateur.observe(d.body, { childList: true, subtree: true, characterData: true });
      // toucher le quiz, c'est être actif (le temps compté par traces.js)
      d.addEventListener('pointerdown', function () { document.dispatchEvent(new Event('pointerdown')); }, { passive: true });
    }
    function surMessage(ev) {
      var m = ev.data;
      if (!cadre || ev.origin !== location.origin || ev.source !== cadre.contentWindow || !m || m.source !== 'diapason' || m.role !== 'joueur') return;
      phase = m.phase; clearTimeout(secours);
      if (m.partie) {
        var g = String(m.partie).slice(0, 8), avant = ctx.maReponse('score'), q = (m.idx || 0) + 1;
        if (avant && avant.g === g) vu = { g: g, d: avant.d };
        else if (vu.g !== g) { avant = null; vu = { g: g, d: m.phase === 'accueil' ? 1 : q }; }
        else avant = null;
        if (m.phase === 'correction' && (!avant || avant.q < q)) {
          noter({ g: g, q: q, d: vu.d, pts: m.pts || 0, justes: (avant ? avant.justes : 0) + (m.juste ? 1 : 0), n: m.total });
        } else if (m.phase === 'fin') {
          noter({ g: g, q: m.total, d: vu.d, pts: m.pts || 0, justes: m.justes == null ? (avant ? avant.justes : 0) : m.justes, n: m.total });
        }
      }
      rendre();
    }
    function noter(v) { if (JSON.stringify(v) !== JSON.stringify(ctx.maReponse('score'))) ctx.repondre('score', v); }

    /* ---------- le quiz direct (plan B) ---------- */
    var cleDirect = '', barre = null;
    function scoreDirect(g) { var s = ctx.maReponse('score'); return s && s.g === g ? s : null; }
    function garde(cle, defaut) {        // l'heure d'arrivée d'une question, la première vue : rechargement compris
      var k = 'formation.seance.' + S.salle + '.dia.' + cle, v = null;
      try { v = sessionStorage.getItem(k); if (v == null) sessionStorage.setItem(k, v = String(defaut)); } catch (e) { v = defaut; }
      return Number(v);
    }
    function regler(d) {                 // compte tout ce qui a été corrigé, une seule fois
      var prem = garde(d.g + '.d', d.phase === 'question' ? d.i : d.i + 1), s = scoreDirect(d.g);
      for (var i = s ? s.q : prem; d.corrs && d.corrs[i]; i++) {
        var r = ctx.maReponse('d' + i), k = d.corrs[i]; if (r && r.g !== d.g) r = null;
        var part = r ? juger(k, r.v) : 0, pts = s ? s.pts : 0, plus = r ? gain(part, r.t, k.duree, r.m) : 0;
        s = { g: d.g, q: i + 1, d: prem + 1, pts: Math.max(0, pts + plus), justes: (s ? s.justes : 0) + (part === 1 ? 1 : 0), n: d.n };
        noter(s);
        ctx.repondre('d' + i, Object.assign({ g: d.g, v: null, t: 0, m: 0 }, r || {}, { plus: plus }));
      }
      return s;
    }
    function rendreDirect(d) {
      var s = regler(d), r = ctx.maReponse('d' + d.i), p = d.pub;
      if (r && r.g !== d.g) r = null;
      var envoye = r && r.v != null, cle = d.g + d.i + d.phase + (envoye ? 'e' : '');
      if (cle === cleDirect) return;
      cleDirect = cle; clearInterval(barre);
      var h = '<div class="s-dia-carte"><p class="s-dia-ct">Question ' + (d.i + 1) + ' sur ' + d.n + '</p><p class="s-dia-ce">' + texte(p.enonce) + '</p>';
      if (d.phase === 'correction') {
        var part = r ? juger(d.corr, r.v) : 0, plus = r ? r.plus || 0 : 0;
        jeu.innerHTML = h + '<div class="s-dia-verdict ' + (part === 1 ? 'juste' : part > 0 ? 'presque' : 'rate') + '"><b>' +
          (!envoye ? 'Pas de réponse' : part === 1 ? '✓ Juste !' : part > 0 ? '≈ Presque !' : '✗ Pas cette fois') + '</b><span>' +
          (plus > 0 ? '+ ' : plus < 0 ? '− ' : '') + points(Math.abs(plus)) + '</span></div>' +
          (part === 1 ? '' : '<p class="s-dia-sol">La réponse : <b>' + esc(solution(p, d.corr)) + '</b></p>') +
          (d.corr.cours ? '<p class="s-dia-ccours">' + texte(d.corr.cours) + '</p>' : '') +
          '<p class="s-dia-total">Votre score : <b>' + nb(s ? s.pts : 0) + '</b></p></div>';
        return;
      }
      if (envoye) {
        jeu.innerHTML = h + '<p class="s-dia-envoye"><b>Réponse envoyée.</b><br>La correction arrive à l’écran.</p></div>';
        return;
      }
      var duree = p.temps * 1000, t0 = garde(d.g + '.' + d.i, Date.now()), max = s ? s.pts : 0, choix = [], mise = 0;
      h += '<div class="s-dia-chrono" aria-hidden="true"><i></i></div><div class="s-dia-saisie">';
      if (p.options) h += (p.multiple ? '<p class="s-dia-aide">Plusieurs réponses sont justes.</p>' : '') + '<div class="s-dia-choix">' + p.options.map(function (o, i) {
        return '<button type="button" class="o' + i + '" data-i="' + i + '" aria-pressed="false"><span aria-hidden="true">' + FORMES[i] + '</span>' + texte(o) + '</button>';
      }).join('') + '</div>';
      else if (p.curseur) {
        var u = p.curseur, mi = u.min + Math.round((u.max - u.min) / 2 / u.pas) * u.pas;
        h += '<p class="s-dia-val"><output>' + nombre(mi) + '</output> ' + esc(u.unite) + '</p>' +
          '<input type="range" min="' + u.min + '" max="' + u.max + '" step="' + u.pas + '" value="' + mi + '" aria-label="Votre réponse">' +
          '<p class="s-dia-bornes"><span>' + nombre(u.min) + '</span><span>' + nombre(u.max) + '</span></p>';
      } else h += '<label class="s-dia-champ"><span>Votre réponse' + (p.unite ? ', en ' + esc(p.unite) : '') + '</span>' +
        '<input type="text" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false"' + (p.type === 'num' ? ' inputmode="decimal"' : '') + '></label>' +
        (p.type === 'num' ? '<p class="s-dia-aide" data-juste role="status"></p>' : '') +
        (p.indice ? '<p class="s-dia-aide">' + esc(p.indice) + '</p>' : '');
      if (max > 0) h += '<div class="s-dia-mise" role="group" aria-label="Votre mise"><span>🎲 Votre mise</span>' + [['Rien', 0], ['Un quart', 0.25], ['La moitié', 0.5], ['Tout', 1]].map(function (x) {
        return '<button type="button" data-m="' + Math.round(max * x[1]) + '" aria-pressed="' + (x[1] ? 'false' : 'true') + '">' + x[0] + (x[1] ? '<small>' + nb(max * x[1]) + '</small>' : '') + '</button>';
      }).join('') + '</div>';
      jeu.innerHTML = h + '<button type="button" class="s-dia-envoi"' + (p.curseur ? '' : ' disabled') + '>Envoyer</button></div></div>';
      var envoi = jeu.querySelector('.s-dia-envoi'), champ = jeu.querySelector('.s-dia-saisie input'), out = jeu.querySelector('output');
      /* « 7 », « 7,5 », « 7 cm » si la question est en cm ; null sinon */
      function lireNombre(v) {
        v = String(v).replace(/\s/g, '').replace(',', '.').replace('−', '-');
        if (v === '') return null;
        var m = /^([-+]?[\d.]+)(\D.*)$/.exec(v), x = Number(m && memeUnite(m[2]) ? m[1] : v);
        return isFinite(x) ? x : null;
      }
      function memeUnite(x) {
        var u = String(p.unite || '').replace(/\s/g, '').replace(',', '.');
        function mot(s) { return s.length > 3 ? s.toLowerCase().replace(/s$/, '') : s; }   // « Heures » = « heure » ; mW n'est pas MW
        return !!u && mot(x) === mot(u);
      }
      /* dire pourquoi « Envoyer » reste gris, sans gêner la frappe en cours */
      function aider() {
        var a = jeu.querySelector('[data-juste]'); if (!a) return;
        var v = champ.value.replace(/\s/g, ''), reste = v.replace(/^[-+−]?[\d.,]*/, '');
        var enCours = /^[-+−]?$/.test(v) || (reste && String(p.unite || '').replace(/\s/g, '').indexOf(reste) === 0);
        a.textContent = lireNombre(v) == null && !enCours ? 'Écrivez juste le nombre' + (p.unite ? ', en ' + p.unite : '') + '.' : '';
      }
      function valeur() {
        if (p.options) return choix.length ? choix.slice().sort() : null;
        if (p.curseur) return Number(champ.value);
        if (p.type === 'num') return lireNombre(champ.value);
        return champ.value.trim() || null;
      }
      function partir(v) { ctx.repondre('d' + d.i, { g: d.g, v: v, t: Math.min(duree, Date.now() - t0), m: mise }); rendre(); }
      jeu.querySelectorAll('[data-i]').forEach(function (b) {
        b.addEventListener('click', function () {
          var i = Number(b.getAttribute('data-i')), k = choix.indexOf(i);
          if (p.multiple) { if (k < 0) choix.push(i); else choix.splice(k, 1); } else choix = [i];
          jeu.querySelectorAll('[data-i]').forEach(function (x) { x.setAttribute('aria-pressed', choix.indexOf(Number(x.getAttribute('data-i'))) >= 0 ? 'true' : 'false'); });
          envoi.disabled = !choix.length;
        });
      });
      jeu.querySelectorAll('[data-m]').forEach(function (b) {
        b.addEventListener('click', function () {
          mise = Number(b.getAttribute('data-m'));
          jeu.querySelectorAll('[data-m]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        });
      });
      if (champ) {
        champ.addEventListener('input', function () { if (out) out.textContent = nombre(champ.value); envoi.disabled = valeur() == null; aider(); });
        champ.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && !envoi.disabled) envoi.click(); });
      }
      envoi.addEventListener('click', function () { var v = valeur(); if (v != null) partir(v); });
      var trait = jeu.querySelector('.s-dia-chrono i');
      function tic() {
        var reste = Math.max(0, duree - (Date.now() - t0));
        trait.style.transform = 'scaleX(' + (reste / duree).toFixed(3) + ')';
        if (reste > 0) return;
        clearInterval(barre);
        jeu.querySelector('.s-dia-saisie').innerHTML = '<p class="s-dia-envoye"><b>Temps écoulé.</b><br>La correction arrive à l’écran.</p>';
      }
      barre = setInterval(tic, 200); tic();
    }

    /* ---------- le rendu ---------- */
    function poserVoile(cle, html) {
      if (cle === cleVoile) return;
      cleVoile = cle; voile.innerHTML = html; voile.hidden = !html;
    }
    function rendre() {
      if (parti) return;
      var e = ctx.etat, p = pas(e), f = p === 'finale' && e.final, r = f && f.rangs[monEquipe.id];
      var eux = monEquipe.id === 'furtifs' ? 'Vous jouez avec les Furtifs' : 'Vous jouez pour votre équipe';
      mot.textContent = f ? (f.gagnants.indexOf(monEquipe.id) >= 0 ? (f.gagnants.length > 1 ? 'Votre équipe gagne, à égalité !' : 'Votre équipe gagne !') : r ? 'Votre équipe finit ' + rang(r) : 'Partie terminée') : eux;
      el.classList.toggle('s-dia-gagne', !!f && f.gagnants.indexOf(monEquipe.id) >= 0);
      if (p === 'revele') return poserVoile('regardez', '<p class="s-dia-grand">Regardez l’écran</p>');
      if (e.direct) {
        if (cadre) demonterCadre();
        poserVoile(p === 'invite' ? 'direct-attente' : '', p === 'invite' ? attente() : '');
        return rendreDirect(e.direct);
      }
      if (cleDirect) { cleDirect = ''; clearInterval(barre); jeu.innerHTML = ''; }
      monterCadre();
      if (phase === 'complet') return poserVoile('complet', attente('La partie est pleine.', 'Jouez avec votre voisin.'));
      if (phase === 'absent') return poserVoile('absent', attente() + '<a class="s-dia-bouton" href="' + esc(urlJoueur(false)) + '" target="_blank" rel="noopener">' + esc(c.bouton || 'Ouvrir le quiz') + '</a>');
      var dedans = /^(accueil|question|correction|fin)$/.test(phase || '');
      if (p === 'finale' && !dedans) return poserVoile('finale', '<p class="s-dia-blason">' + esc(monEquipe.nom) + '</p><p class="s-dia-grand">Regardez l’écran</p>');
      poserVoile(dedans ? '' : 'attente', dedans ? '' : attente());
    }
    function attente(titre, sous) {
      return '<p class="s-dia-sur">' + esc(titre || (monEquipe.id === 'furtifs' ? 'Vous êtes avec les' : 'Votre équipe')) + '</p>' +
        (titre ? '' : '<p class="s-dia-blason">' + esc(monEquipe.nom) + '</p>') +
        '<p class="s-dia-grand">' + esc(sous || 'Le quiz commence bientôt') + '</p>';
    }
    window.addEventListener('message', surMessage);
    ctx.surEtat(rendre);
    rendre();
    return function () {
      parti = true; clearInterval(barre); demonterCadre();
      window.removeEventListener('message', surMessage);
    };
  }

  /* ============================================================
   *  6. Le conducteur
   * ============================================================ */
  function conducteur(el, ctx) {
    var c = C(), cle = '', message = '', arme = 0, garde = Fichier.lire();
    el.classList.add('s-dia-cond');
    // les questions de secours, prêtes d'avance : le bouton marche même si le réseau faiblit
    if (!ctx.etat.direct && (!garde || garde.source !== 'fichier')) Fichier.chercher().then(function () { dessiner(); }, function () { /* le bouton réessaiera */ });
    function lancerSecours() {
      function partir() {
        var i = reprise(ctx.etat);
        message = ''; arme = 0;
        ctx.poser({ direct: null });
        poserDirect(ctx, i); dessiner();
      }
      // Diapason marche : un appui de trop ne doit pas l'interrompre
      if (!bloque(ctx) && !dia(ctx.etat).erreur && !arme) {
        arme = setTimeout(function () { arme = 0; dessiner(); }, 5000);
        return dessiner();
      }
      clearTimeout(arme);
      if (Fichier.lire()) return partir();
      message = 'Je cherche les questions…'; dessiner();
      Fichier.chercher().then(partir, function (e) { message = e.message; arme = 0; dessiner(); });
    }
    function statut(e) {
      var d = dia(e), n = nQuestions(e);
      if (e.direct) return ['ok', 'Quiz de secours · question ' + (e.direct.i + 1) + ' sur ' + n + (e.direct.phase === 'question' ? ' en cours' : ' corrigée')];
      if (d.erreur) return ['non', d.erreur];
      if (d.ecran === 'scene') return ['ok', d.phase === 'accueil' ? 'Diapason : les tablettes entrent dans la partie' : d.phase === 'fin' ? 'Diapason : partie terminée'
        : 'Diapason : question ' + (d.idx + 1) + ' sur ' + d.total + (d.phase === 'question' ? ' en cours' : ' corrigée')];
      if (d.ecran === 'bibliotheque') return ['ok', 'Diapason est prêt'];
      if (d.ecran === 'connexion') return ['non', 'Diapason demande votre connexion'];
      return ['non', 'Ouvrez la projection : c’est elle qui porte Diapason'];
    }
    function suite(e) {
      var d = dia(e), p = pas(e);
      if (bloque(ctx)) return 'attend Diapason, ou le quiz de secours';
      if (p === 'revele') return 'étape suivante';
      if (p === 'finale') return 'C’était Diapason';
      if (p === 'invite') return e.direct ? 'le jeu' : d.ecran === 'bibliotheque' ? 'ouvrir la partie' : 'le jeu';
      if (e.direct) return e.direct.phase === 'question' ? 'corriger' : e.direct.i + 1 < e.direct.n ? 'question suivante' : 'la finale';
      if (d.ecran === 'scene') return { accueil: 'première question', question: 'arrêter le chrono', correction: d.idx + 1 < d.total ? 'question suivante' : 'fin de la partie', fin: 'la finale' }[d.phase] || 'suite';
      if (d.ecran === 'bibliotheque' && !aDesScores(ctx)) return 'ouvrir la partie';
      if (simule(ctx) && (e.simuQ || 0) < nQuestions(e)) return 'question simulée suivante';
      return aDesScores(ctx) ? 'la finale' : 'C’était Diapason';
    }
    /* Diapason manque, ou refuse d'ouvrir la partie : les deux sorties, et passer */
    function secours(e, f) {
      var d = dia(e), refus = !e.direct && d.erreur && d.ecran !== 'scene' && /^(invite|jeu)$/.test(pas(e));
      if (!refus && !(bloque(ctx) && (e.alerte || d.ecran === 'connexion'))) return '';
      var titre = refus ? 'Diapason n’a pas ouvert la partie' : d.ecran === 'connexion' ? 'Diapason n’est pas connecté' : 'Diapason ne répond pas';
      var quoi = refus ? '« Suivant » réessaie. Ou lancez le quiz de secours.'
        : d.ecran === 'connexion' ? 'Connectez-vous, puis touchez « Suivant ». Ou lancez le quiz de secours.'
        : 'Ouvrez la projection, puis touchez « Suivant ». Ou lancez le quiz de secours.';
      return '<div class="s-dia-secours" role="alert" style="margin:.6rem 0;padding:.7rem 1rem;border:3px solid var(--ch-rouge,#D2555E);border-radius:12px;background:var(--ch-jaune-pale,#FFF5D6);color:var(--ch-marine,#2A3058)">' +
        '<p style="font-size:1.2em;font-weight:700">' + titre + '</p><p>' + quoi + '</p>' +
        '<div class="s-dia-boutons">' +
          (refus ? '' : d.ecran === 'connexion' ? '<a class="s-dia-lien" href="' + esc(adresse('../../outils/quiz/animer.html')) + '" target="_blank" rel="noopener">Me connecter à Diapason ↗</a>'
            : '<a class="s-dia-lien" href="' + esc(adresse('projeter.html' + location.search)) + '" target="_blank" rel="noopener">Ouvrir la projection ↗</a>') +
          boutonSecours() +
          '<button type="button" data-pas="revele">Passer sans jouer</button>' +
        '</div></div>';
    }
    function boutonSecours() {
      return '<button type="button" data-direct="secours">' + (arme ? '🛟 Touchez encore pour lancer' : '🛟 Quiz de secours') + '</button>';
    }
    function dessiner() {
      var e = ctx.etat, f = Fichier.lire(), st = statut(e), vue = VUES[e.vue] ? e.vue : 'moitie', d = dia(e), p = pas(e);
      var neuve = JSON.stringify([e.pas, vue, d, e.direct && [e.direct.i, e.direct.phase, e.direct.g], e.simuQ, e.montrerDia, f && f.titre, message, simule(ctx), bloque(ctx), e.alerte, !!arme]);
      if (neuve !== cle) {
        cle = neuve;
        var ouvert = el.querySelector('details') && el.querySelector('details').open, alarme = secours(e, f);
        el.innerHTML =
          '<p class="s-dia-etat ' + st[0] + '"><span aria-hidden="true">' + (st[0] === 'ok' ? '✓' : '!') + '</span> ' + esc(st[1]) + '</p>' +
          alarme +
          '<p class="s-dia-msg" role="status">' + esc(message) + '</p>' +
          '<p>Suivant → <b>' + esc(suite(e)) + '</b></p>' +
          '<div class="s-dia-boutons" role="group" aria-label="À l’écran">' + Object.keys(VUES).map(function (k, i) {
            return '<button type="button" data-vue="' + k + '" aria-pressed="' + (k === vue) + '">' + VUES[k] + ' <kbd>' + (i + 1) + '</kbd></button>';
          }).join('') + '</div>' +
          '<div class="s-dia-boutons">' +
            (p !== 'finale' ? '<button type="button" data-pas="finale">Aller à la finale</button>' : '') +
            (p !== 'revele' ? '<button type="button" data-pas="revele">C’était Diapason</button>' : '') +
            (p !== 'invite' && p !== 'jeu' ? '' : e.direct ? '<button type="button" data-direct="stop">Revenir à Diapason</button>' : alarme ? '' : boutonSecours()) +
          '</div>' +
          '<ol class="s-dia-ctab"></ol>' +
          '<details class="s-pas-projete"' + (ouvert || e.direct ? ' open' : '') + '><summary>Si Diapason coince</summary>' +
            '<div class="s-dia-boutons">' +
              '<a class="s-dia-lien" href="' + esc(adresse('../../outils/quiz/animer.html')) + '" target="_blank" rel="noopener">Me connecter à Diapason ↗</a>' +
              '<button type="button" data-cmd="recharger">Recharger Diapason</button>' +
              '<button type="button" data-cmd="lancer">' + (d.ecran === 'scene' ? 'Nouvelle partie' : 'Ouvrir la partie') + '</button>' +
              '<button type="button" data-montrer aria-pressed="' + !!e.montrerDia + '">Montrer Diapason à l’écran</button>' +
            '</div>' +
            '<p class="s-dia-sst">Quiz de secours, sans Diapason</p>' +
            '<div class="s-dia-boutons">' +
              '<label class="s-dia-fichier">Charger un fichier de quiz<input type="file" accept="application/json,.json"></label>' +
              (f ? '<label class="s-dia-num">À partir de la question <input type="number" min="1" max="' + f.questions.length + '" value="1"></label>' +
                '<button type="button" data-direct="go">' + (e.direct ? 'Recommencer' : 'Jouer') + '</button>' : '') +
              (f ? '<button type="button" data-direct="effacer">Effacer les questions</button>' : '') +
            '</div>' +
            '<p class="s-dia-note">' + esc(f ? f.titre + ' : ' + f.questions.length + ' questions jouables' + (f.sautees ? ', ' + f.sautees + ' sautées (association, remise en ordre, image)' : '') + '. Elles restent dans ce navigateur.'
              : 'Les questions viennent de Diapason. Avec leurs réponses, elles restent dans ce navigateur.') + '</p>' +
          '</details>';
      }
      var t = tableau(ctx), ol = el.querySelector('.s-dia-ctab');
      ol.innerHTML = t.q && t.recus ? t.lignes.map(function (x) {
        return '<li><span>' + (x.rang ? rang(x.rang) : '–') + '</span> ' + esc(x.nom) + ' <b>' + (x.moy == null ? masque(x) : nb(x.moy)) + '</b></li>';
      }).join('') : '';
    }
    function surClic(ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.vue) ctx.poser({ vue: b.dataset.vue });
      else if (b.dataset.pas) ctx.poser({ pas: b.dataset.pas });
      else if (b.dataset.cmd === 'lancer') { ctx.poser({ pas: 'jeu', direct: null }); lancer(ctx); }
      else if (b.dataset.cmd) ctx.commande(b.dataset.cmd);
      else if (b.hasAttribute('data-montrer')) ctx.poser({ montrerDia: !ctx.etat.montrerDia });
      else if (b.dataset.direct === 'go') {
        var n = Number((el.querySelector('.s-dia-num input') || {}).value) || 1;
        ctx.poser({ direct: null });
        if (!poserDirect(ctx, Math.max(0, n - 1))) { message = 'Cette question n’existe pas.'; dessiner(); }
      } else if (b.dataset.direct === 'secours') lancerSecours();
      else if (b.dataset.direct === 'stop') ctx.poser({ direct: null });
      else if (b.dataset.direct === 'effacer') { Fichier.effacer(); message = ''; dessiner(); }
    }
    function surFichier(ev) {
      var f = ev.target.type === 'file' && ev.target.files && ev.target.files[0]; if (!f) return;
      if (f.size > 400000) { message = 'Ce fichier est trop gros.'; return dessiner(); }
      f.text().then(function (t) { Fichier.ecrire(t); message = ''; }).catch(function (e) {
        message = e instanceof SyntaxError ? 'Fichier illisible.' : String(e.message || e);
      }).then(dessiner);
    }
    el.addEventListener('click', surClic);
    el.addEventListener('change', surFichier);
    ctx.surEtat(dessiner);
    ctx.surChangement(dessiner);
    dessiner();
  }

  S.enregistrer('diapason', {
    qrCoin: false,
    projeter: projeter,
    participer: participer,
    conducteur: conducteur,
    avancer: avancer,
    reculer: reculer,
    simuler: function (p) { return [['score', scoreSimule(p), 200 + Math.floor(p.alea() * 900)]]; }
  });
})();
