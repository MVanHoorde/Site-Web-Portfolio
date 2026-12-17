/* ============================================================
 *  etapes/balade.js — « La balade » (séance du 18/12).
 *
 *  Tablette, plein écran (Loïc, 17/12) : trois questions (donnees/profils.js ;
 *  plusieurs besoins possibles), un message qui dit quoi faire, puis « À voir
 *  en premier » : 4 fiches, avec les besoins auxquels chacune répond et l'avis
 *  (♥, 👎, un mot : formation/assets/avis-fiche.js), le lien vers toutes les
 *  réalisations, et les autres portes (LIEUX). Les mêmes trois boutons sont
 *  sur chaque carte de la bibliothèque et sur chaque fiche.
 *  Projection (etat.mode) :
 *    salle   où aller, les coups de cœur de Loïc, le top 5 de la salle
 *    amphi   ce que chaque équipe de l'amphi aime (assets/amphi.js)
 *    qui     qui est dans la salle          } à la demande, depuis
 *    zoom    une fiche en grand, avec son QR } le conducteur
 *    ia      « Quelle IA ? » (comparer.js)   }
 *  « Suivant » va de salle à amphi, puis à l'étape suivante ; depuis un
 *  écran à la demande, il le referme.
 *
 *  Clés de réponse : 'profil' (ex. « la2 », ou « lde2 » pour deux besoins),
 *  'coeurs' (la liste des fiches « Ça me parle » de la tablette,
 *  ex. ['21', '43'] ; la dernière remplace) et 'f-21' : { n: -1 | 0, m: '…' },
 *  « ça ne me plaît pas » et le mot écrit sur la fiche 21. Les ♥ vont à
 *  l'écran ; les 👎 et les mots, au téléphone et au conducteur seulement.
 *  Les ♥ vivent dans localStorage['formation.favoris'] (le même que
 *  le hub) ; la tablette les renvoie à la séance quand ils changent
 *  (événement storage, retour sur la page), ce qui relaie aussi le
 *  hub quand la séance passe par la base.
 *  État partagé : { mode, retour, presentee: '21', ia: 0..2 }.
 *  Les fiches (titres, accroches) viennent de ../donnees/fiches.js,
 *  chargé à la demande. window.FORMATION_ALIAS { ancien: nouveau },
 *  s'il existe, regroupe les ♥ d'une fiche reprise par une autre.
 * ============================================================ */
(function () {
  'use strict';
  if (!window.Seance || !window.Seance.enregistrer) return;
  var S = window.Seance;
  var P = window.FORMATION_PROFILS;
  var CLE_FAV = 'formation.favoris';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function typo(s) { return String(s).replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« '); }
  function t(s) { return typo(esc(s)); }
  function modeBase() {
    try {
      if (new URLSearchParams(location.search).get('base') === '1') return true;
      var c = window.SEANCE_CONFIG;
      return !!(c && c.transport === 'supabase');
    } catch (e) { return false; }
  }

  /* --- les fiches, chargées une fois --- */
  var attente = null;
  function charger(cb) {
    if (window.FORMATION_DONNEES) { cb(window.FORMATION_DONNEES); return; }
    if (attente) { attente.push(cb); return; }
    attente = [cb];
    var s = document.createElement('script');
    s.src = '../donnees/fiches.js';
    function fin() { if (window.FORMATION_RELECTURE) window.FORMATION_RELECTURE.trier(window.FORMATION_DONNEES); var l = attente; attente = null; l.forEach(function (f) { f(window.FORMATION_DONNEES || null); }); }
    s.onload = fin; s.onerror = fin;
    document.head.appendChild(s);
  }
  function fiche(D, id) {
    if (!D) return null;
    for (var i = 0; i < D.fiches.length; i++) if (D.fiches[i].id === String(id)) return D.fiches[i];
    return null;
  }
  /* « Diapason : notre quiz maison… » → « Diapason », pour l'écran */
  function court(f) {
    var s = f ? String(f.titre) : '', i = s.search(/\s*:/);
    if (i >= 8) s = s.slice(0, i);
    i = s.indexOf(',');
    return s.length > 28 && i >= 8 ? s.slice(0, i) : s;
  }
  /* le numéro d'aujourd'hui d'une fiche ; '' si elle n'existe plus */
  function numero(id) {
    var D = window.FORMATION_DONNEES, A = window.FORMATION_ALIAS || {}, d = String(id);
    if (!D) return d;
    for (var i = 0; i < 5 && !fiche(D, d); i++) { var n = A[d] || A[String(+d)]; if (!n) return ''; d = ('0' + n).slice(-2); }
    return fiche(D, d) ? d : '';
  }
  function coups() {
    var vus = {};
    return (window.FORMATION_COUPS_DE_COEUR || []).map(function (c) { return { id: c && c.id ? numero(c.id) : '' }; })
      .filter(function (c) { if (!c.id || vus[c.id]) return false; vus[c.id] = 1; return true; }).slice(0, 6);
  }
  function estCdc(id) { return coups().some(function (c) { return String(c.id) === String(id); }); }
  function presentee(ctx) {
    var l = coups(), id = numero((ctx.etat && ctx.etat.presentee) || '');
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return id ? { id: id } : l[0] || null;
  }
  function url(rel) { try { return new URL(rel, location.href).href; } catch (e) { return rel; } }

  /* --- les ♥ (même format que formation.js : liste d'ids « 21 ») --- */
  function propres(l) {
    var vus = {}, r = [];
    (Array.isArray(l) ? l : []).forEach(function (x) {
      var s = String(x == null ? '' : x).trim();
      if (!/^\d{1,2}$/.test(s)) return;
      s = numero(s.length < 2 ? '0' + s : s);
      if (s && !vus[s]) { vus[s] = 1; r.push(s); }
    });
    return r.slice(0, 60);
  }
  function favoris() {
    try { return propres(JSON.parse(localStorage.getItem(CLE_FAV) || '[]')); } catch (e) { return []; }
  }

  /* une réponse hors de l'étape courante (noyau v2, sinon repli local) */
  var canalRepli = null;
  function repondreHors(etapeId, cle, v) {
    if (typeof S.repondre === 'function') { try { S.repondre(etapeId, cle, v); return; } catch (e) { /* repli */ } }
    try {
      if (!canalRepli) canalRepli = new BroadcastChannel('formation-seance-' + S.salle);
      canalRepli.postMessage({ k: 'rep', etape: etapeId, cle: cle, p: S.moi, v: v, t: Date.now() });
    } catch (e) { /* rien */ }
  }

  /* ======================= TABLETTE ======================= */
  var ctxTablette = null;   // le ctx de la balade quand elle est à l'écran de la tablette
  var etapeBalade = 'balade';
  function cleEnvoi() { return 'formation.seance.' + S.salle + '.coeurs'; }
  function envoyerCoeurs(force) {
    var l = favoris(), s = JSON.stringify(l), avant = null;
    try { avant = sessionStorage.getItem(cleEnvoi()); } catch (e) { /* rien */ }
    if (!force && s === avant) return;
    if (avant == null && !l.length) return; // rien à dire
    try { sessionStorage.setItem(cleEnvoi(), s); } catch (e) { /* rien */ }
    if (ctxTablette && ctxTablette.vivant !== false) ctxTablette.repondre('coeurs', l);
    else repondreHors(etapeBalade, 'coeurs', l);
  }
  /* les 👎 et les mots, fiche par fiche (avis-fiche.js) : seulement ceux
     écrits dans cette salle, et seulement ce qui a changé */
  function envoyerRetours() {
    var A = window.FormationAvis; if (!A) return;
    var r = A.tous(), cle = 'formation.seance.' + S.salle + '.retours', dit = {}, change = false;
    try { dit = JSON.parse(sessionStorage.getItem(cle)) || {}; } catch (e) { /* neuf */ }
    Object.keys(r).forEach(function (id) {
      var x = r[id], f = numero(id);
      if (!f || (x.s && x.s !== S.salle)) return;
      var v = { n: x.non ? -1 : 0, m: String(x.m || '').slice(0, 400) }, s = JSON.stringify(v);
      if (dit[f] === s || (!dit[f] && !v.n && !v.m)) return;
      dit[f] = s; change = true;
      if (ctxTablette && ctxTablette.vivant !== false) ctxTablette.repondre('f-' + f, v);
      else repondreHors(etapeBalade, 'f-' + f, v);
    });
    if (change) try { sessionStorage.setItem(cle, JSON.stringify(dit)); } catch (e) { /* refusé */ }
  }
  /* la balade est-elle atteinte ? (avant, les ♥ du hub attendent) */
  function baladeAtteinte() {
    var d = S.deroule || [], e = S.etapeCourante ? S.etapeCourante() : null, ib = -1, ic = -1;
    for (var i = 0; i < d.length; i++) {
      if (d[i].type === 'balade' && ib < 0) { ib = i; etapeBalade = d[i].id; }
      if (e && d[i].id === e.id) ic = i;
    }
    return ib >= 0 && ic >= ib;
  }
  function relais() {
    if (S.role !== 'participer') return;
    function voir() { if (baladeAtteinte()) { envoyerCoeurs(false); envoyerRetours(); } }
    window.addEventListener('storage', function (e) { if (e.key === CLE_FAV || e.key === 'formation.retours') voir(); });
    ['formation-favoris', 'formation-retours'].forEach(function (n) { document.addEventListener(n, voir); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) voir(); });
    setInterval(voir, 5000);
    // après une remise à zéro, les ♥ gardés sur la tablette repartent
    if (S.surRemiseAZero) S.surRemiseAZero(function () { try { sessionStorage.removeItem(cleEnvoi()); sessionStorage.removeItem('formation.seance.' + S.salle + '.retours'); } catch (e) { /* rien */ } });
  }
  /* la projection et le conducteur prennent les fiches d'avance : la simulation en a besoin */
  function preparer() { relais(); if (S.role && S.role !== 'participer') charger(function () {}); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', preparer);
  else setTimeout(preparer, 0);

  /* les pages du hub, avec de quoi rendre les ♥ et revenir (seance-pont.js).
     rel="opener" sur chaque lien : la page du hub sait fermer son onglet et
     rendre la main à celui de la séance, avec sa mémoire (aucune de ces
     pages ne sort du site) */
  function lien(rel) {
    return rel + (rel.indexOf('?') < 0 ? '?' : '&') + 'seance=' + encodeURIComponent(S.salle) + '&sp=' + encodeURIComponent(S.moi || '') + (modeBase() ? '&base=1' : '') + (window.FORMATION_RELECTURE ? '&relecture=1' : '');
  }
  /* où se promener, en plus des fiches */
  var LIEUX = [
    { icone: '🧭', nom: 'Quelle IA pour quoi ?', sous: 'Un besoin, un outil', url: '../quelle-ia.html' },
    { icone: '⚖️', nom: 'Ce que disent les textes', sous: 'Ministère, IA Act, RGPD', url: '../textes.html' },
    { icone: '🖼️', nom: 'Des essais déjà faits', sous: 'À regarder : rien n’est envoyé', url: 'modeles/index.html' },
    { icone: '📊', nom: 'Ce que vous m’avez dit', sous: 'Le questionnaire de novembre', url: '../questionnaire.html' }
  ];
  function lieux() {
    return '<ul class="s-balade-lieux">' + LIEUX.map(function (l) {
      return '<li><a target="_blank" rel="opener" href="' + esc(lien(l.url)) + '"><span class="s-balade-ic" aria-hidden="true">' + esc(l.icone) + '</span><span><b>' + t(l.nom) + '</b>' + t(l.sous) + '</span></a></li>';
    }).join('') + '</ul>';
  }

  function participer(el, ctx) {
    if (!P) { el.innerHTML = '<p class="s-balade-attente">Regardez l’écran 👀</p>'; return; }
    ctxTablette = ctx;
    var deja = P.decoder(ctx.maReponse('profil')) || null;
    var rep = deja ? { qui: deja.qui.code, besoin: deja.besoins.map(function (b) { return b.code; }), ia: deja.ia.code } : { besoin: [] };
    var n = deja ? 4 : 0;          // 0 à 2 : les questions ; 3 : le message ; 4 : sa liste

    function points(i) {
      var h = '<p class="s-balade-points" aria-label="Question ' + (i + 1) + ' sur 3">';
      for (var k = 0; k < 3; k++) h += '<span class="' + (k < i ? 'fait' : k === i ? 'ici' : '') + '"></span>';
      return h + '</p>';
    }
    function question(i) {
      var q = P.questions[i];
      el.innerHTML = '<div class="s-balade-tab s-balade-q s-balade-q-' + esc(q.id) + '">' + points(i) +
        '<h2 class="s-balade-titre">' + t(q.titre) + '</h2>' +
        (q.plusieurs ? '<p class="s-balade-consigne">Plusieurs choix possibles, ' + P.MAX_BESOINS + ' au plus.</p>' : '') +
        '<div class="s-balade-choix" role="group" aria-label="' + esc(q.titre) + '">' +
        q.choix.map(function (c) {
          return '<button type="button" class="s-balade-bouton" data-c="' + esc(c.code) + '" aria-pressed="' + (q.plusieurs ? rep[q.id].indexOf(c.code) >= 0 : rep[q.id] === c.code) + '">' +
            '<span class="s-balade-ic" aria-hidden="true">' + esc(c.icone) + '</span><span>' + t(c.libelle) + '</span></button>';
        }).join('') + '</div>' +
        '<div class="s-balade-bas">' + (i > 0 ? '<button type="button" class="s-balade-retour" data-retour="1"><span aria-hidden="true">←</span> Retour</button>' : '') +
          (q.plusieurs ? '<button type="button" class="s-balade-suite" data-suite' + (rep[q.id].length ? '' : ' disabled') + '>Continuer <span aria-hidden="true">→</span></button>' : '') + '</div></div>';
    }
    /* après « L'IA et vous » : ce qu'on attend d'eux, en trois gestes */
    var GESTES = [
      ['👆', 'Ouvrez une fiche', 'Quatre choisies pour vous, et toutes les autres.'],
      ['<span class="s-balade-coeur-ic">♥</span> 👎', 'Dites si ça vous parle', 'Ou si ça ne vous plaît pas. C’est utile aussi.'],
      ['✍️', 'Écrivez un mot', 'Une envie, un doute, une critique.']
    ];
    function message() {
      el.innerHTML = '<div class="s-balade-tab s-balade-msg"><h2 class="s-balade-titre">À vous de vous promener</h2><ol class="s-balade-gestes">' + GESTES.map(function (g) {
        return '<li><span class="s-balade-ic" aria-hidden="true">' + g[0] + '</span><b>' + t(g[1]) + '</b><span>' + t(g[2]) + '</span></li>';
      }).join('') + '</ol><p class="s-balade-prive"><span aria-hidden="true">🔒</span> Jamais votre nom. Les ♥ s’affichent à l’écran. Les 👎 et les mots, je suis le seul à les lire.</p>' +
        '<div class="s-balade-bas"><button type="button" class="s-balade-suite" data-partir>C’est parti <span aria-hidden="true">→</span></button></div></div>';
    }
    function maBalade() {
      var p = P.decoder(P.coder(rep.qui, rep.besoin, rep.ia));
      if (!p) { n = 0; rendre(); return; }
      el.innerHTML = '<div class="s-balade-tab s-balade-fin"><header class="s-balade-tete"><h2 class="s-balade-titre">À voir en premier</h2>' +
        '<p class="s-balade-qui">' + p.besoins.map(function (b) { return '<span class="s-balade-besoin"><span aria-hidden="true">' + esc(b.icone) + '</span> ' + t(b.libelle) + '</span>'; }).join('') + '</p>' +
        '<button type="button" class="s-balade-retour" data-changer="1">Changer mes réponses</button></header>' +
        (window.FORMATION_RELECTURE ? '<p class="s-travaux" role="note"><span aria-hidden="true">🚧</span> ' + t(window.FORMATION_RELECTURE.message) + '</p>' : '') +
        '<ol class="s-balade-liste" aria-busy="true"><li class="s-balade-charge">…</li></ol>' +
        '<a class="s-balade-grand" target="_blank" rel="opener" href="' + esc(lien('../decouvrir.html?profil=' + encodeURIComponent(p.code))) + '">Voir toutes les réalisations <span aria-hidden="true">→</span></a>' +
        '<h3 class="s-balade-sous">Ou par une autre porte</h3>' + lieux() + '</div>';
      charger(function (D) {
        var ol = el.querySelector('.s-balade-liste'); if (!ol) return;
        ol.removeAttribute('aria-busy');
        if (!D) { ol.innerHTML = ''; return; }
        ol.innerHTML = P.balade(p, D.fiches, 4).map(function (f) {
          var oui = p.besoins.length > 1 ? P.criteres(p, f) : [];
          var cdc = estCdc(f.id);
          return '<li class="s-balade-ligne' + (cdc ? ' cdc' : '') + '"><a class="s-balade-fiche" target="_blank" rel="opener" href="' + esc(lien('../fiche.html?f=' + encodeURIComponent(f.id))) + '">' +
            '<b>' + (cdc ? '<span class="s-balade-etoile" aria-label="Coup de cœur">★</span> ' : '') + t(f.titre) + '</b>' +
            (f.accroche ? '<span>' + t(f.accroche) + '</span>' : '') +
            (oui.length ? '<small class="s-balade-repond">' + oui.map(function (b) { return '<span><span aria-hidden="true">' + esc(b.icone) + '</span> ' + t(b.libelle) + '</span>'; }).join('') + '</small>' : '') + '</a>' +
            (window.FormationAvis ? window.FormationAvis.html(f.id, f.titre) : '') + '</li>';
        }).join('');
        if (window.FormationAvis) window.FormationAvis.brancher(ol);
      });
      envoyerCoeurs(false);
    }
    function rendre() { if (n > 3) maBalade(); else if (n === 3) message(); else question(n); window.scrollTo(0, 0); }

    el.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-partir')) { n = 4; rendre(); return; }
      if (b.hasAttribute('data-retour')) { n = Math.max(0, n - 1); rendre(); return; }
      if (b.hasAttribute('data-changer')) { n = 0; rendre(); return; }
      var c = b.getAttribute('data-c'), q = P.questions[n];
      if (b.hasAttribute('data-suite')) { if (!rep[q.id].length) return; }
      else if (c == null) return;
      else if (q.plusieurs) {            // on coche, puis « Continuer »
        var lb = rep[q.id], ib = lb.indexOf(c);
        if (ib >= 0) lb.splice(ib, 1); else if (lb.length < P.MAX_BESOINS) lb.push(c); else return;
        b.setAttribute('aria-pressed', String(ib < 0));
        el.querySelector('[data-suite]').disabled = !lb.length;
        el.querySelector('.s-balade-q').classList.toggle('s-balade-plein', lb.length >= P.MAX_BESOINS);
        return;
      } else rep[q.id] = c;
      n++;
      if (n >= 3) {
        var code = P.coder(rep.qui, rep.besoin, rep.ia);
        if (code) { ctx.repondre('profil', code); P.garder(code); }
      }
      rendre();
    };
    rendre();
    return function () { if (ctxTablette === ctx) ctxTablette = null; };
  }

  /* ======================= PROJECTION ======================= */
  function profils(ctx) {
    return (ctx.reponses('profil') || []).map(function (r) { return P.decoder(r.v); }).filter(Boolean);
  }
  /* les ♥ de la salle : par fiche, le nombre de tablettes */
  function coeursSalle(ctx) {
    var c = {}, tablettes = 0, total = 0;
    (ctx.reponses('coeurs') || []).forEach(function (r) {
      var l = propres(r.v);
      if (!l.length) return;
      tablettes++;
      l.forEach(function (id) { c[id] = (c[id] || 0) + 1; total++; });
    });
    var top = Object.keys(c).sort(function (a, b) { return c[b] - c[a] || Number(a) - Number(b); }).slice(0, 5);
    return { parFiche: c, top: top, tablettes: tablettes, total: total };
  }

  /* les 👎 et les mots reçus : { non: [{ id, n }], mots: [{ id, m, t }] } */
  function avisSalle(ctx) {
    var t = ctx.toutes(), non = [], mots = [];
    Object.keys(t).forEach(function (cle) {
      var m = /^f-(\d{1,2})$/.exec(cle), id = m && numero(m[1]), n = 0; if (!id) return;
      t[cle].forEach(function (r) {
        if (!r.v) return;
        if (r.v.n === -1) n++;
        var x = String(r.v.m || '').trim(); if (x) mots.push({ id: id, m: x, t: r.t });
      });
      if (n) non.push({ id: id, n: n });
    });
    return { non: non.sort(function (a, b) { return b.n - a.n; }), mots: mots.sort(function (a, b) { return b.t - a.t; }) };
  }
  function htmlAvis(D, ctx) {
    var x = avisSalle(ctx);
    function nom(id) { return t(court(fiche(D, id)) || 'Fiche ' + id); }
    return '<div data-detail><h3><span aria-hidden="true">✍️</span> Leurs mots sur les fiches <small>' + x.mots.length + '</small></h3>' +
      (x.mots.length ? '<ul class="s-reac-liste">' + x.mots.slice(0, 80).map(function (m) { return '<li><span class="s-reac-txt" data-prive>' + esc(m.m) + '</span><small>' + nom(m.id) + '</small></li>'; }).join('') + '</ul>' : '<p class="s-reac-vide">Aucun pour l’instant.</p>') +
      '<h3><span aria-hidden="true">👎</span> Ce qui ne plaît pas</h3>' +
      (x.non.length ? '<ul class="s-reac-liste">' + x.non.slice(0, 12).map(function (f) { return '<li><span class="s-reac-txt">' + nom(f.id) + '</span><small>' + f.n + ' 👎</small></li>'; }).join('') + '</ul>' : '<p class="s-reac-vide">Rien pour l’instant.</p>') + '</div>';
  }

  function blocQui(ctx) {
    var ps = profils(ctx), n = ps.length;
    var qui = P.questions[0].choix, ia = P.questions[2].choix;
    var cq = {}, ci = {};
    ps.forEach(function (p) { cq[p.qui.code] = (cq[p.qui.code] || 0) + 1; ci[p.ia.code] = (ci[p.ia.code] || 0) + 1; });
    var max = 1; qui.forEach(function (c) { max = Math.max(max, cq[c.code] || 0); });
    return '<h2>Qui est dans la salle<span class="s-balade-n">' + n + '</span></h2>' +
      '<ul class="s-balade-barres">' + qui.map(function (c) {
        var k = cq[c.code] || 0;
        return '<li><span class="s-balade-ic" aria-hidden="true">' + esc(c.icone) + '</span><span class="s-balade-lib">' + t(c.libelle) + '</span>' +
          '<span class="s-balade-barre"><i style="width:' + (100 * k / max).toFixed(1) + '%"></i></span><b>' + k + '</b></li>';
      }).join('') + '</ul>' +
      '<p class="s-balade-ia">' + ia.map(function (c) {
        return '<span title="' + esc(c.libelle) + '"><span aria-hidden="true">' + esc(c.icone) + '</span> ' + t(c.libelle) + ' <b>' + (ci[c.code] || 0) + '</b></span>';
      }).join('') + '</p>';
  }

  var PROJETE = [{ icone: '🎨', nom: 'Les réalisations', sous: 'colorées selon vos réponses' }].concat(LIEUX.slice(0, 2), [{ icone: '📊', nom: 'Ce que vous m’avez dit', sous: 'en novembre' }]);
  function rappelIdee() { return '<p class="s-balade-rappel"><span aria-hidden="true">💡</span> Une idée vous vient ? <b>Le bouton jaune de votre tablette</b>, jusqu’à la fin.</p>'; }

  function squeletteSalle(D, ctx) {
    var cdc = coups(), min = S.dureeDe ? S.dureeDe(ctx.etape) : Number(ctx.etape.duree) || 0;
    return '<div class="s-balade-salle">' +
      '<section class="s-balade-bloc s-balade-ou"><h2>' + (min ? min + ' minutes, à votre guise' : 'À votre guise') + '</h2>' +
        '<ul class="s-balade-ou-liste">' + PROJETE.map(function (l) {
          return '<li><span class="s-balade-ic" aria-hidden="true">' + esc(l.icone) + '</span><span><b>' + t(l.nom) + '</b>' + t(l.sous) + '</span></li>';
        }).join('') + '</ul></section>' +
      (cdc.length ? '<section class="s-balade-bloc s-balade-or"><h2><span aria-hidden="true">★</span> Mes coups de cœur</h2>' +
        '<ul class="s-balade-cdc">' + cdc.map(function (c) {
          var f = fiche(D, c.id);
          return '<li class="s-balade-carte-or" data-cdc="' + esc(c.id) + '"><b>' + t(court(f)) + '</b></li>';
        }).join('') + '</ul></section>' : '') +
      '<section class="s-balade-bloc s-balade-salle-coeurs"><h2><span class="s-balade-coeur-ic" aria-hidden="true">♥</span> Les coups de cœur de la salle</h2>' +
        '<p class="s-balade-compte" data-compte></p>' +
        '<ol class="s-balade-top5" data-top5></ol>' +
        '<p class="s-balade-top5-vide" data-vide><span class="s-balade-coeur-ic" aria-hidden="true">♥</span> Touchez « Ça me parle » sur une fiche : elle monte ici.</p>' +
      '</section>' + rappelIdee() + '</div>';
  }

  /* ---- ce que chaque équipe de l'amphi aime ---- */
  function goutsEquipes(ctx) {
    var A = window.SeanceAmphi, pl = A.places(), g = {}, parP = {};
    A.equipes.forEach(function (e) { g[e.id] = { n: 0, c: {} }; });
    (ctx.reponses('coeurs') || []).forEach(function (r) {
      var l = propres(r.v); if (!l.length) return;
      var x = g[A.equipeDe(pl[r.p])]; if (!x) return;
      parP[r.p] = l.length; x.n++;
      l.forEach(function (id) { x.c[id] = (x.c[id] || 0) + 1; });
    });
    var moyennes = A.parEquipe(parP), max = 0;
    moyennes.forEach(function (m) { if (m.moy != null) max = Math.max(max, m.moy); });
    return moyennes.map(function (m) {
      var x = g[m.id], assez = m.moy != null;
      return { id: m.id, nom: m.nom, couleur: m.couleur, n: m.n, somme: m.somme, force: assez && max ? 0.4 + 0.6 * m.moy / max : 0,
        top: !assez ? [] : Object.keys(x.c).sort(function (a, b) { return x.c[b] - x.c[a] || Number(a) - Number(b); }).slice(0, 2).map(function (id) { return { id: id, n: x.c[id] }; }) };
    });
  }
  function iconePorte(D, f) {
    var id = f && f.portes && f.portes[0], r = '♥';
    (D && D.portes || []).forEach(function (p) { if (p.id === id) r = p.icone; });
    return r;
  }
  function squeletteAmphi() {
    return '<div class="s-balade-amphi"><section class="s-balade-am-gauche"><h2>Ce que chaque coin de l’amphi aime</h2><div class="s-balade-plan" data-plan></div></section>' +
      '<ol class="s-balade-equipes" data-equipes></ol>' + rappelIdee() + '</div>';
  }
  function majAmphi(el, D, ctx, dessin) {
    var l = goutsEquipes(ctx), eq = {};
    l.forEach(function (e) {
      eq[e.id] = e.top.length ? { texte: e.somme + ' ♥', force: e.force } : { force: 0 };
    });
    dessin.maj({ equipes: eq });
    el.querySelector('[data-equipes]').innerHTML = l.map(function (e) {
      return '<li style="--e:' + esc(e.couleur) + '"><b class="s-balade-eq-nom">' + t(e.nom) + '</b><div>' + (e.top.length
        ? e.top.map(function (x, i) {
          var f = fiche(D, x.id);
          return '<p class="' + (i ? 's-balade-eq-2' : 's-balade-eq-1') + '"><span aria-hidden="true">' + esc(iconePorte(D, f)) + '</span><span class="s-balade-eq-t">' + t(court(f)) + '</span><b>' + x.n + ' ♥</b></p>';
        }).join('') : '<p class="s-balade-eq-2"><span class="s-balade-eq-t">On attend encore vos ♥</span></p>') + '</div></li>';
    }).join('');
  }

  /* le top 5, mis à jour sur place : les lignes glissent d'un rang à l'autre */
  function majTop5(el, D, ctx, reduit) {
    var ol = el.querySelector('[data-top5]'); if (!ol) return;
    var c = coeursSalle(ctx), max = 1;
    c.top.forEach(function (id) { max = Math.max(max, c.parFiche[id]); });
    var vide = el.querySelector('[data-vide]');
    if (vide) vide.hidden = c.top.length > 0;
    var compte = el.querySelector('[data-compte]');
    if (compte) compte.textContent = c.total ? c.total + ' ♥ · ' + c.tablettes + ' tablette' + (c.tablettes > 1 ? 's' : '') : '';
    var presents = {};
    Array.prototype.forEach.call(ol.children, function (li) { presents[li.getAttribute('data-id')] = li; });
    c.top.forEach(function (id, rang) {
      var li = presents[id], f = fiche(D, id), nb = c.parFiche[id];
      delete presents[id];
      if (!li) {
        li = document.createElement('li');
        li.setAttribute('data-id', id);
        li.className = 's-balade-l' + (estCdc(id) ? ' s-balade-l-or' : '');
        li.innerHTML = '<span class="s-balade-rang"></span>' +
          '<span class="s-balade-l-corps"><span class="s-balade-l-titre"></span><span class="s-balade-l-barre"><i></i></span></span>' +
          '<b class="s-balade-l-n"></b>';
        li.style.transform = 'translateY(' + (rang * 100) + '%)';
        if (!reduit) li.classList.add('s-balade-l-entre');
        ol.appendChild(li);
      }
      li.querySelector('.s-balade-rang').textContent = rang + 1;
      li.classList.toggle('s-balade-l-premier', rang === 0);
      li.querySelector('.s-balade-l-titre').innerHTML = '<span class="s-balade-num">n° ' + esc(id) + '</span> ' +
        (estCdc(id) ? '<span class="s-balade-etoile-or" aria-label="aussi un de mes coups de cœur">★</span> ' : '') + t(f ? f.titre : '');
      li.querySelector('.s-balade-l-n').textContent = nb + ' ♥';
      li.style.transform = 'translateY(' + (rang * 100) + '%)';
      var barre = li.querySelector('.s-balade-l-barre i');
      requestAnimationFrame(function () { barre.style.width = (100 * nb / max).toFixed(1) + '%'; });
    });
    Object.keys(presents).forEach(function (id) { presents[id].remove(); });
    /* les coups de cœur de Loïc que la salle a aussi choisis s'allument */
    Array.prototype.forEach.call(el.querySelectorAll('[data-cdc]'), function (x) {
      var k = c.parFiche[x.getAttribute('data-cdc')] || 0;
      x.classList.toggle('s-balade-carte-vue', k > 0);
      var badge = x.querySelector('.s-balade-cdc-n');
      if (k > 0) {
        if (!badge) { badge = document.createElement('span'); badge.className = 's-balade-cdc-n'; x.appendChild(badge); }
        badge.textContent = k + ' ♥';
      } else if (badge) badge.remove();
    });
  }

  function vueZoom(D, ctx) {
    var c = presentee(ctx); if (!c) return '';
    var f = fiche(D, c.id), qr = '';
    if (typeof window.qrcode === 'function') {
      try {
        var q = window.qrcode(0, 'M');
        q.addData(url('../fiche.html?f=' + encodeURIComponent(c.id)));
        q.make();
        qr = '<div class="s-balade-qr">' + q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }) + '</div>';
      } catch (e) { qr = ''; }
    }
    var n = coeursSalle(ctx).parFiche[c.id] || 0;
    return '<div class="s-balade-zoom"><div class="s-balade-zoom-carte">' +
      '<p class="s-balade-zoom-haut">' + (estCdc(c.id) ? '<span aria-hidden="true">★</span> Mon coup de cœur ' : '<span aria-hidden="true">♥</span> Vous avez aimé ') + '<span class="s-balade-num">n° ' + esc(c.id) + '</span>' +
        (n ? '<span class="s-balade-zoom-salle">' + n + ' ♥ dans la salle</span>' : '') + '</p>' +
      '<h2>' + t(f ? f.titre : '') + '</h2>' +
      (f && f.accroche ? '<p class="s-balade-zoom-accroche">' + t(f.accroche) + '</p>' : '') +
      '</div>' + qr + '</div>';
  }

  function modeDe(ctx) {
    var m = (ctx.etat && ctx.etat.mode) || 'salle';
    if (m === 'amphi' && !window.SeanceAmphi) m = 'salle';
    if (m === 'ia' && !window.SeanceQuelleIA) m = 'salle';
    return ['salle', 'amphi', 'qui', 'zoom', 'ia'].indexOf(m) < 0 ? 'salle' : m;
  }
  function projeter(el, ctx) {
    var D = window.FORMATION_DONNEES || null, cle = '', dessin = null;
    var reduit = !!ctx.reduireMouvement;
    el.classList.add('s-balade-proj');
    function rendre(force) {
      if (!P) { el.innerHTML = ''; return; }
      var e = ctx.etat || {}, mode = modeDe(ctx);
      var k = [mode, mode === 'zoom' ? e.presentee : '', mode === 'ia' ? e.ia : '', D ? 1 : 0].join('|');
      if (force || k !== cle) {
        cle = k;
        if (dessin) { dessin.fin(); dessin = null; }
        el.innerHTML = mode === 'zoom' ? vueZoom(D, ctx) : mode === 'ia' ? window.SeanceQuelleIA.ecran(Number(e.ia) || 0)
          : mode === 'amphi' ? squeletteAmphi() : mode === 'qui' ? '<div class="s-balade-gens"><section class="s-balade-bloc" data-bloc="qui"></section></div>' : squeletteSalle(D, ctx);
        if (mode === 'amphi') dessin = window.SeanceAmphi.dessiner(el.querySelector('[data-plan]'), { mode: 'equipes', label: 'L’amphi : les ♥ de chaque équipe' });
      }
      if (mode === 'salle') majTop5(el, D, ctx, reduit);
      else if (mode === 'amphi') majAmphi(el, D, ctx, dessin);
      else if (mode === 'qui') el.querySelector('[data-bloc="qui"]').innerHTML = blocQui(ctx);
    }
    rendre(true);
    charger(function (d) { if (ctx.vivant === false) return; D = d; rendre(true); });
    ctx.surChangement(function () { rendre(false); });
    ctx.surEtat(function () { rendre(false); });
    return function quitter() {
      if (dessin) dessin.fin();
      el.classList.remove('s-balade-proj');
    };
  }

  /* ======================= CONDUCTEUR ======================= */
  function montrer(ctx, patch) {
    var m = modeDe(ctx);
    if (['zoom', 'ia', 'qui'].indexOf(patch.mode) >= 0 && (m === 'salle' || m === 'amphi')) patch.retour = m;
    ctx.poser(patch);
  }
  function conducteur(el, ctx) {
    var D = window.FORMATION_DONNEES || null, fait = '';
    function bouton(attr, oui, texte) { return '<button type="button" ' + attr + ' aria-pressed="' + !!oui + '">' + texte + '</button>'; }
    function nomFiche(id) { var f = fiche(D, id); return 'n° ' + esc(id) + (f ? ' · ' + t(f.titre.length > 42 ? f.titre.slice(0, 40) + '…' : f.titre) : ''); }
    function rendre() {
      var c = presentee(ctx), mode = modeDe(ctx), s = coeursSalle(ctx), ia = window.SeanceQuelleIA, e = ctx.etat || {};
      var autres = ctx.vueProjetee ? [] : s.top.filter(function (id) { return !estCdc(id); });
      var html = '<div class="s-balade-cond"><p><b>À l’écran</b></p><div class="s-balade-cond-choix">' +
          bouton('data-mode="salle"', mode === 'salle', '♥ La salle') +
          (window.SeanceAmphi ? bouton('data-mode="amphi"', mode === 'amphi', 'L’amphi') : '') +
          bouton('data-mode="qui"', mode === 'qui', 'Qui est là') + '</div>' +
        (ia ? '<p><b>Quelle IA ?</b></p><div class="s-balade-cond-choix">' + ia.noms.map(function (n, i) { return bouton('data-ia="' + i + '"', mode === 'ia' && (Number(e.ia) || 0) === i, t(n)); }).join('') + '</div>' : '') +
        '<p><b>Une fiche en grand</b></p><div class="s-balade-cond-choix">' +
          coups().map(function (x) { return bouton('data-presenter="' + esc(x.id) + '"', mode === 'zoom' && c && c.id === x.id, '★ ' + nomFiche(x.id)); }).join('') +
          autres.map(function (id) { return bouton('data-presenter="' + esc(id) + '"', mode === 'zoom' && c && c.id === id, '♥ ' + nomFiche(id) + ' (' + s.parFiche[id] + ')'); }).join('') + '</div>' +
        '<p><b>' + s.total + ' ♥</b> sur ' + s.tablettes + ' tablette' + (s.tablettes > 1 ? 's' : '') + '</p>' + (ctx.vueProjetee ? '' : htmlAvis(D, ctx)) + '</div>';
      if (html !== fait) { fait = html; el.innerHTML = html; }
    }
    rendre();
    charger(function (d) { D = d; rendre(); });
    el.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      /* un deuxième appui sur un écran à la demande le referme */
      var ouvert = b.getAttribute('aria-pressed') === 'true', retour = (ctx.etat && ctx.etat.retour) || 'salle';
      if (b.hasAttribute('data-presenter')) montrer(ctx, ouvert ? { mode: retour } : { presentee: b.getAttribute('data-presenter'), mode: 'zoom' });
      else if (b.hasAttribute('data-ia')) montrer(ctx, ouvert ? { mode: retour } : { mode: 'ia', ia: Number(b.getAttribute('data-ia')) });
      else if (b.hasAttribute('data-mode')) montrer(ctx, { mode: ouvert && b.getAttribute('data-mode') === 'qui' ? retour : b.getAttribute('data-mode') });
      rendre();
    };
    ctx.surChangement(rendre);
    ctx.surEtat(rendre);
  }

  /* ======================= SIMULATION ======================= */
  /* Profils plausibles : surtout des enseignants, 10 à 15 % de vie scolaire.
     Les poids sont une hypothèse de maquette, pas une mesure. */
  function tirer(r, poids) {
    var tot = 0, k; for (k in poids) tot += poids[k];
    var x = r * tot;
    for (k in poids) { x -= poids[k]; if (x < 0) return k; }
    return k;
  }
  var FAUX_MOTS = [['J’aimerais l’essayer en anglais.', 'Combien de temps pour le préparer ?', 'Très bien pour mes secondes.'],
    ['Trop d’écran pour mes élèves.', 'Je le fais déjà sur papier.', 'Trop long à mettre en place.']];
  function simuler(p) {
    var qui = tirer(p.alea(), { l: 44, p: 14, b: 12, c: 9, v: 13, a: 8 });
    var besoins = qui === 'v'
      ? { s: 6, q: 3, a: 2, m: 2, d: 1 }
      : { a: 5, c: 5, d: 4, m: 3, s: 3, j: 3, q: 2, e: 2, x: 2 };
    var besoin = tirer(p.alea(), besoins);
    var ia = tirer(p.alea(), { 0: 18, 1: 34, 2: 36, 3: 12 });
    /* la répétition ne fait pas attendre : le profil en 15 s au plus, les ♥ entre 3 et 30 s */
    var t0 = 500 + Math.floor(p.alea() * 14000);
    var code = P.coder(qui, p.alea() < 0.45 ? [besoin, tirer(p.alea(), besoins)] : [besoin], ia);
    var sortie = [['profil', code, t0]];
    var D = window.FORMATION_DONNEES, pr = P.decoder(code);
    if (p.alea() < 0.82) {
      /* surtout ses fiches proches, parfois un coup de cœur de Loïc, parfois au hasard */
      var cdc = coups().map(function (c) { return String(c.id); });
      var proches = D && pr ? P.classer(pr, D.fiches).slice(0, 8).map(function (x) { return x.id; }) : cdc;
      var toutes = D ? D.fiches.map(function (f) { return f.id; }) : cdc;
      var l = [], n = 1 + Math.floor(p.alea() * 4);
      for (var i = 0; i < n * 3 && l.length < n; i++) {
        var r = p.alea(), src = r < 0.6 ? proches : r < 0.78 && cdc.length ? cdc : toutes;
        var id = src[Math.floor(p.alea() * src.length)];
        if (id && l.indexOf(id) < 0) l.push(id);
      }
      if (!l.length) return sortie;
      var t1 = Math.max(3000, t0 + 800) + Math.floor(p.alea() * 8000);
      sortie.push(['coeurs', l.slice(0, Math.max(1, l.length - 1)), t1]);
      if (l.length > 1) sortie.push(['coeurs', l, t1 + 1000 + Math.floor(p.alea() * Math.max(0, 29000 - t1))]);
      if (p.alea() < 0.3) {
        var autre = toutes[Math.floor(p.alea() * toutes.length)], non = p.alea() < 0.5;
        if (autre && l.indexOf(autre) < 0) sortie.push(['f-' + autre, { n: non ? -1 : 0, m: !non || p.alea() < 0.4 ? FAUX_MOTS[non ? 1 : 0][Math.floor(p.alea() * 3)] : '' }, t1 + 2000]);
      }
    }
    return sortie;
  }

  Seance.enregistrer('balade', {
    participer: participer,
    projeter: projeter,
    conducteur: conducteur,
    avancer: function (ctx) {
      var m = modeDe(ctx);
      if (m === 'salle' && window.SeanceAmphi) { ctx.poser({ mode: 'amphi' }); return true; }
      if (m === 'salle' || m === 'amphi') return false;
      ctx.poser({ mode: (ctx.etat && ctx.etat.retour) || 'salle' }); return true;
    },
    reculer: function (ctx) {
      var m = modeDe(ctx);
      if (m === 'salle') return false;
      ctx.poser({ mode: m === 'amphi' ? 'salle' : (ctx.etat && ctx.etat.retour) || 'salle' }); return true;
    },
    simuler: simuler
  });
})();
