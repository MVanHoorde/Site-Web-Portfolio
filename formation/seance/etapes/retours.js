/* ============================================================
 *  etapes/retours.js — « On en parle » : le résumé de la balade, pour
 *  lancer la discussion.
 *
 *  PROJECTION (→ avance, ← recule ; ctx.etat.vue = l'id de la vue) :
 *    coeurs     les fiches les plus aimées (♥ de la balade) ;
 *    equipes    la préférée de chaque équipe, dans l'amphi ;
 *    inspire    ce qui a inspiré (cases du formulaire d'idées) ;
 *    non        les fiches qui ont reçu des 👎 dans la balade, À LA DEMANDE
 *               de Loïc (bouton du conducteur, touche du téléphone) : jamais
 *               dans la suite des → ; de là, → mène aux questions ;
 *    questions  « Vos questions ».
 *  Une vue sans données est sautée ; « Vos questions » reste toujours.
 *  Par-dessus, si Loïc l'a décidé : une idée reçue, sans nom ni équipe
 *  (ctx.etat.idee = { texte }) ; rien par défaut, → la retire, et elle ne
 *  revient pas quand on repasse par l'étape (enQuittant). Seules les fiches
 *  dont l'auteur a coché « Vous pouvez la montrer à l'écran, sans mon nom »
 *  sont proposées.
 *
 *  D'où viennent les données
 *    - les ♥ : réponse 'coeurs' de l'étape de type « balade » (listes de
 *      numéros de fiches, aussi envoyées par ../assets/seance-pont.js) ;
 *      titres et icônes lus dans ../donnees/fiches.js au moment de
 *      l'affichage ; un numéro inconnu est ignoré ;
 *    - le formulaire est PRIVÉ : la projection ne le reçoit pas. Le
 *      conducteur ne publie que des totaux (ctx.etat.inspire), à partir
 *      de SEUIL fiches, et le texte qu'il a relu ;
 *    - simulation : 'inspire' et 'idee', inventées, dans cette étape.
 *  TABLETTE : « On en parle », ses propres ♥, le formulaire d'idées.
 *  CONDUCTEUR : les vues, puis deux parts : « Questions en attente » (celles
 *  écrites avec « Réagir », assets/reactions.js) et « Montrer une idée »
 *  (les textes sont voilés quand la projection montre la page).
 * ============================================================ */
(function () {
  'use strict';
  if (!window.Seance || !window.Seance.enregistrer) return;
  var S = window.Seance, esc = S.esc;
  var SEUIL = 5, MAX = 220;
  var VUES = ['coeurs', 'equipes', 'inspire', 'questions'];
  var BOUTONS = ['coeurs', 'equipes', 'inspire', 'non', 'questions'];   // 'non' : à la demande
  var TEXTES = {
    noms: { coeurs: 'Les plus aimées', equipes: 'Par équipe', inspire: 'Ce qui a inspiré', non: '👎 Ce qui parle moins', questions: 'Vos questions' },
    non: 'Ce qui vous parle moins',
    nonPied: 'Pourquoi ? Dites-le : c’est utile aussi.',
    coeurs: 'Ce que vous avez aimé',
    equipes: 'À chaque équipe sa préférée',
    inspire: 'Ce qui vous a inspiré',
    questions: 'Vos questions',
    amorces: [['✨', 'Une envie ?'], ['🤔', 'Un doute ?'], ['✋', 'Un désaccord ?']],
    idee: 'Une idée de la salle'
  };

  /* ---------- les fiches, lues une fois ---------- */
  var attente = null;
  function charger(cb) {
    if (window.FORMATION_DONNEES) { cb(); return; }
    if (attente) { attente.push(cb); return; }
    attente = [cb];
    var s = document.createElement('script');
    s.src = '../donnees/fiches.js';
    s.onload = s.onerror = function () { var l = attente; attente = null; l.forEach(function (f) { f(); }); };
    document.head.appendChild(s);
  }
  function fiche(id) {
    var D = window.FORMATION_DONNEES, l = (D && D.fiches) || [];
    for (var i = 0; i < l.length; i++) if (String(l[i].id) === String(id)) return l[i];
    return null;
  }
  function icone(f) {
    var D = window.FORMATION_DONNEES, p = f && f.portes && f.portes[0], l = (D && D.portes) || [];
    for (var i = 0; i < l.length; i++) if (l[i].id === p) return l[i].icone || '♥';
    return '♥';
  }
  /* espaces insécables de la typographie française, apostrophes courbes */
  function typo(s) { return String(s == null ? '' : s).replace(/'/g, '’').replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); }
  function titre(id) { var f = fiche(id); return typo(f ? f.titre : 'Fiche n° ' + id); }

  /* ---------- les ♥ ---------- */
  function idBalade() {
    var d = S.deroule || [];
    for (var i = 0; i < d.length; i++) if (d[i].type === 'balade') return d[i].id;
    return 'balade';
  }
  function propres(l) {
    var vus = {}, charge = !!window.FORMATION_DONNEES;
    return (Array.isArray(l) ? l : []).map(String).filter(function (id) {
      if (vus[id] || (charge && !fiche(id))) return false;
      vus[id] = 1; return true;
    });
  }
  function lesCoeurs(ctx) {
    var c = {}, parP = {}, total = 0, n = 0;
    ctx.reponses('coeurs', idBalade()).forEach(function (r) {
      var l = propres(r.v); if (!l.length) return;
      parP[r.p] = l; n++;
      l.forEach(function (id) { c[id] = (c[id] || 0) + 1; total++; });
    });
    var top = Object.keys(c).sort(function (a, b) { return c[b] - c[a] || (a < b ? -1 : 1); });
    /* ex æquo : le même rang */
    var rang = {};
    top.forEach(function (id) { rang[id] = 1 + top.filter(function (x) { return c[x] > c[id]; }).length; });
    return { c: c, parP: parP, top: top, rang: rang, total: total, n: n };
  }
  /* la fiche préférée de chaque équipe ; à égalité, la moins aimée
     ailleurs (la plus propre à l'équipe) ; rien sous le seuil */
  function parEquipe(co) {
    var Am = window.SeanceAmphi; if (!Am) return [];
    var pl = Am.places(), acc = {};
    Object.keys(co.parP).forEach(function (p) {
      var e = Am.equipeDe(pl[p]), a = acc[e] || (acc[e] = { n: 0, c: {} });
      a.n++; co.parP[p].forEach(function (id) { a.c[id] = (a.c[id] || 0) + 1; });
    });
    return Am.equipes.map(function (e) {
      var a = acc[e.id] || { n: 0, c: {} }, l = Object.keys(a.c).sort(function (x, y) {
        return a.c[y] - a.c[x] || co.c[x] - co.c[y] || (x < y ? -1 : 1);
      });
      var ok = a.n >= Am.SEUIL && l.length && a.c[l[0]] >= 2;
      return { e: e, id: ok ? l[0] : null, nb: ok ? a.c[l[0]] : 0, assez: a.n >= Am.SEUIL };
    });
  }

  /* ---------- les 👎 de la balade (réponses 'f-21' : { n: -1 }), par fiche ---------- */
  function numero(id) {
    var A = window.FORMATION_ALIAS || {}, d = String(id);
    if (!window.FORMATION_DONNEES) return d;
    for (var i = 0; i < 5 && !fiche(d); i++) { var n = A[d] || A[String(+d)]; if (!n) return ''; d = ('0' + n).slice(-2); }
    return fiche(d) ? d : '';
  }
  function lesNon(ctx) {
    var t = (ctx.toutes && ctx.toutes(idBalade())) || {}, c = {};
    Object.keys(t).forEach(function (cle) {
      var m = /^f-(\d{1,2})$/.exec(cle), id = m && numero(m[1]); if (!id) return;
      (t[cle] || []).forEach(function (r) { if (r && r.v && r.v.n === -1) c[id] = (c[id] || 0) + 1; });
    });
    return Object.keys(c).map(function (id) { return { id: id, n: c[id] }; })
      .sort(function (a, b) { return b.n - a.n || (a.id < b.id ? -1 : 1); }).slice(0, 6);
  }

  /* ---------- ce qui a inspiré (des totaux) ---------- */
  function compter(listes) {
    var c = {};
    listes.forEach(function (l) { (Array.isArray(l) ? l : []).forEach(function (id) { c[id] = (c[id] || 0) + 1; }); });
    return c;
  }
  function inspire(ctx) {
    var e = ctx.etat.inspire || {}, c = compter(ctx.reponses('inspire').map(function (r) { return r.v; }));
    Object.keys(e).forEach(function (id) { c[id] = (c[id] || 0) + (Number(e[id]) || 0); });
    var I = window.SeanceIdees;
    return Object.keys(c).map(function (id) {
      var x = I && I.inspiration ? I.inspiration(id) : null;
      return x ? { ic: x.ic, nom: x.court, n: c[id] } : null;
    }).filter(function (x) { return x && x.n > 0; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 6);
  }

  /* ---------- la navigation ---------- */
  function vuesPossibles(ctx) {
    var co = lesCoeurs(ctx);
    return VUES.filter(function (v) {
      if (v === 'coeurs') return co.total > 0;
      if (v === 'equipes') return parEquipe(co).some(function (x) { return x.id; });
      if (v === 'inspire') return inspire(ctx).length > 0;
      return true;
    });
  }
  function vue(ctx) {
    var l = vuesPossibles(ctx), v = ctx.etat.vue;
    if (v === 'non' && lesNon(ctx).length) return v;
    if (l.indexOf(v) >= 0) return v;
    for (var i = Math.max(0, VUES.indexOf(v)); i < VUES.length; i++) if (l.indexOf(VUES[i]) >= 0) return VUES[i];
    return 'questions';
  }
  function bouger(ctx, sens) {
    if (ctx.etat.idee) { ctx.poser({ idee: null }); return true; }
    var l = vuesPossibles(ctx), v = vue(ctx), i;
    if (v === 'non') {                  // montrée à la demande : → les questions, ← la vue d'avant
      ctx.poser({ vue: sens > 0 ? 'questions' : l[Math.max(0, l.indexOf('questions') - 1)] });
      return true;
    }
    i = l.indexOf(v) + sens;
    if (i < 0 || i >= l.length) return false;
    ctx.poser({ vue: l[i] });
    return true;
  }

  /* ======================= PROJECTION ======================= */
  function htmlCoeurs(co) {
    var top = co.top.slice(0, 3), reste = co.top.slice(3, 7);
    return '<h2 class="s-ret-titre">' + esc(TEXTES.coeurs) + '</h2>' +
      '<ol class="s-ret-podium">' + top.map(function (id, i) {
        return '<li class="' + (co.rang[id] === 1 ? 's-ret-un' : '') + '" style="--j:' + i + '"><p class="s-ret-haut"><span class="s-ret-rang">' + co.rang[id] + '</span>' +
          '<span class="s-ret-ic" aria-hidden="true">' + esc(icone(fiche(id))) + '</span><b class="s-ret-n">' + co.c[id] + '<i aria-hidden="true">♥</i></b></p>' +
          '<p class="s-ret-nom">' + esc(titre(id)) + '</p></li>';
      }).join('') + '</ol>' +
      (reste.length ? '<ol class="s-ret-reste">' + reste.map(function (id) {
        return '<li><span class="s-ret-ic" aria-hidden="true">' + esc(icone(fiche(id))) + '</span><span class="s-ret-l">' + esc(titre(id)) + '</span><b>' + co.c[id] + ' ♥</b></li>';
      }).join('') + '</ol>' : '') +
      '<p class="s-ret-pied">' + co.total.toLocaleString('fr-FR') + ' ♥ · ' + co.n + ' tablette' + (co.n > 1 ? 's' : '') + '</p>';
  }
  function htmlEquipes(eq) {
    return '<div class="s-ret-deux"><div class="s-ret-amphi" data-amphi></div><div class="s-ret-cote"><h2 class="s-ret-titre">' + esc(TEXTES.equipes) + '</h2>' +
      '<ul class="s-ret-equipes">' + eq.map(function (x) {
        return '<li><span class="s-ret-puce" style="background:' + x.e.couleur + ';color:' + x.e.encre + '">' + esc(x.e.nom) + '</span>' +
          (x.id ? '<span class="s-ret-l"><span aria-hidden="true">' + esc(icone(fiche(x.id))) + '</span> ' + esc(titre(x.id)) + '</span>'
            : '<span class="s-ret-l s-ret-flou">' + (x.assez ? 'Un peu de tout' : 'Trop peu de ♥') + '</span>') + '</li>';
      }).join('') + '</ul></div></div>';
  }
  function htmlInspire(l) {
    var max = l.length ? l[0].n : 1;
    return '<h2 class="s-ret-titre">' + esc(TEXTES.inspire) + '</h2><ul class="s-ret-barres">' + l.map(function (x, i) {
      return '<li style="--j:' + i + '"><span class="s-ret-ic" aria-hidden="true">' + esc(x.ic) + '</span><span class="s-ret-l">' + esc(x.nom) + '</span>' +
        '<i><u style="width:' + (100 * x.n / max).toFixed(1) + '%"></u></i><b>' + x.n + '</b></li>';
    }).join('') + '</ul>';
  }
  function htmlNon(l) {
    var max = l.length ? l[0].n : 1;
    return '<h2 class="s-ret-titre"><span aria-hidden="true">👎</span> ' + esc(TEXTES.non) + '</h2><ul class="s-ret-barres">' + l.map(function (x, i) {
      return '<li style="--j:' + i + '"><span class="s-ret-ic" aria-hidden="true">' + esc(icone(fiche(x.id))) + '</span><span class="s-ret-l">' + esc(titre(x.id)) + '</span>' +
        '<i><u style="width:' + (100 * x.n / max).toFixed(1) + '%"></u></i><b>' + x.n + '</b></li>';
    }).join('') + '</ul><p class="s-ret-pied">' + esc(TEXTES.nonPied) + '</p>';
  }
  function htmlQuestions() {
    var R = window.SeanceReactions, n = R ? R.enAttente().length : 0;
    return '<div class="s-ret-q"><span class="s-ret-bulle" aria-hidden="true">💬</span><h2>' + esc(TEXTES.questions) + '</h2><ul>' +
      TEXTES.amorces.map(function (a, i) { return '<li style="--j:' + i + '"><span aria-hidden="true">' + a[0] + '</span> ' + esc(a[1]) + '</li>'; }).join('') + '</ul>' +
      '<p class="s-ret-attente">' + (n ? '<b>' + n + '</b> question' + (n > 1 ? 's' : '') + ' écrite' + (n > 1 ? 's' : '') + ' sur vos tablettes' : 'Levez la main, ou touchez « Réagir ».') + '</p></div>';
  }
  function htmlIdee(texte) {
    var t = typo(String(texte).slice(0, MAX));
    return '<div class="s-ret-idee"><p class="s-ret-idee-sur"><span aria-hidden="true">💡</span> ' + esc(TEXTES.idee) + '</p>' +
      '<blockquote class="' + (t.length > 130 ? 's-ret-long' : t.length > 60 ? 's-ret-moyen' : '') + '">' + esc(t) + '</blockquote></div>';
  }

  function projeter(el, ctx) {
    var der = '', cadre = '';
    el.classList.add('s-ret');
    if (ctx.reduireMouvement) el.classList.add('s-ret-calme');
    function maj() {
      var idee = ctx.etat.idee && ctx.etat.idee.texte, v = idee ? 'idee' : vue(ctx), h, eq = null;
      if (idee) h = htmlIdee(idee);
      else if (v === 'coeurs') h = htmlCoeurs(lesCoeurs(ctx));
      else if (v === 'equipes') { eq = parEquipe(lesCoeurs(ctx)); h = htmlEquipes(eq); }
      else if (v === 'inspire') h = htmlInspire(inspire(ctx));
      else if (v === 'non') h = htmlNon(lesNon(ctx));
      else h = htmlQuestions();
      if (h === der) return;
      der = h;
      /* même vue, chiffres neufs : pas de nouvelle entrée en scène */
      el.innerHTML = '<div class="s-ret-scene s-ret-v-' + v + (v === cadre ? ' s-ret-suite' : '') + '">' + h + '</div>';
      cadre = v;
      var a = el.querySelector('[data-amphi]');
      if (a && window.SeanceAmphi) {
        var d = {};
        eq.forEach(function (x) { d[x.e.id] = x.id ? { texte: icone(fiche(x.id)), sous: x.nb + ' ♥', force: 1 } : { force: 0 }; });
        window.SeanceAmphi.dessiner(a, { mode: 'equipes', label: 'L’amphi, écran en bas : la fiche préférée de chaque équipe' }).maj({ equipes: d });
      }
    }
    maj();
    charger(maj);
    ctx.surChangement(maj);
    if (ctx.surEtat) ctx.surEtat(maj);
  }

  /* ======================= TABLETTE ======================= */
  /* de quoi revenir à la séance depuis la fiche (../../assets/seance-pont.js) */
  function retourSeance() {
    return '&amp;seance=' + encodeURIComponent(S.salle) + '&amp;sp=' + encodeURIComponent(S.moi || '') + (new URLSearchParams(location.search).get('base') === '1' ? '&amp;base=1' : '');
  }
  function participer(el) {
    var I = window.SeanceIdees;
    function rendre() {
      var l = [];
      try { l = propres(JSON.parse(localStorage.getItem('formation.favoris') || '[]')); } catch (e) { l = []; }
      if (!window.FORMATION_DONNEES) l = [];
      el.innerHTML = '<div class="s-ret-tab"><span class="s-ret-tab-ic" aria-hidden="true">💬</span><h1>On en parle</h1><p>Vos questions, à voix haute. Ou par écrit, avec « Réagir », en haut.</p>' +
        (I && I.bouton ? I.bouton('J’écris mon idée') : '') +
        (l.length ? '<h2><span aria-hidden="true">♥</span> Ce que vous avez aimé</h2><ul>' + l.slice(0, 6).map(function (id) {
          return '<li><a href="../fiche.html?f=' + encodeURIComponent(id) + retourSeance() + '" target="_blank" rel="opener"><span aria-hidden="true">' + esc(icone(fiche(id))) + '</span> ' + esc(titre(id)) + '</a></li>';
        }).join('') + '</ul>' : '') + '</div>';
    }
    rendre();
    charger(function () { if (el.isConnected) rendre(); });
  }

  /* ======================= CONDUCTEUR ======================= */
  /* les idées que leur auteur accepte de voir à l'écran, une par ligne : le
     texte, et de quoi repérer un nom */
  function idees(ctx) {
    var I = window.SeanceIdees, l = [];
    if (I && typeof I.fiches === 'function') {
      I.fiches().forEach(function (f) {
        if (f.v.montrer !== true) return;
        f.v.idees.forEach(function (x) { l.push({ texte: String(x), t: f.t || 0, noms: [f.v.prenom, f.v.nom] }); });
      });
    }
    ctx.reponses('idee').forEach(function (r) { l.push({ texte: String(r.v), t: r.t || 0, noms: [], simu: true }); });
    var vus = {};
    return l.sort(function (a, b) { return b.t - a.t; }).filter(function (x) { return vus[x.texte] ? false : (vus[x.texte] = true); });
  }
  function porteUnNom(texte, noms) {
    var t = ' ' + texte.toLowerCase().replace(/[^\p{L}]+/gu, ' ') + ' ';
    return (noms || []).some(function (n) {
      n = String(n || '').toLowerCase().replace(/[^\p{L}]+/gu, ' ').trim();
      return n.length > 2 && t.indexOf(' ' + n + ' ') >= 0;
    });
  }
  /* les totaux du formulaire, publiés par l'ordinateur de Loïc seulement */
  function publier(ctx) {
    var I = window.SeanceIdees;
    if (S.role !== 'conducteur' || ctx.vueProjetee || !I || typeof I.fiches !== 'function') return;
    var f = I.fiches(), c = f.length >= SEUIL ? compter(f.map(function (x) {
      return (Array.isArray(x.v.inspire) ? x.v.inspire : []).filter(function (id) { return I.inspiration(id); });
    })) : {};
    if (JSON.stringify(c) !== JSON.stringify(ctx.etat.inspire || {})) ctx.poser({ inspire: c });
  }

  function conducteur(el, ctx) {
    var prive = S.role === 'conducteur' && !ctx.vueProjetee;
    el.innerHTML = '<div class="s-ret-cond"><div class="s-ret-c-vues" data-vues></div><p data-resume></p>' +
      '<section class="s-ret-c-prive s-ret-c-quest" aria-label="Questions en attente"><h3><span aria-hidden="true">❓</span> Questions en attente <small data-nq></small></h3><ul class="s-reac-liste" data-questions></ul></section>' +
      (prive ? '<section class="s-ret-c-prive" aria-label="Montrer une idée"><h3><span aria-hidden="true">💡</span> Montrer une idée <small>rien ne s’affiche sans vous</small></h3>' +
        '<p>Seulement celles que leur auteur accepte de montrer.</p>' +
        '<details><summary>Choisir parmi <b data-n>0 idée</b></summary><ul data-liste></ul></details>' +
        '<label for="s-ret-texte">Texte montré : relisez, raccourcissez, retirez tout nom</label>' +
        '<textarea id="s-ret-texte" data-prive rows="3" maxlength="' + MAX + '"></textarea>' +
        '<p class="s-ret-c-act"><button type="button" class="primaire" data-montrer>Montrer à l’écran</button>' +
        '<button type="button" data-retirer>Retirer de l’écran</button><span data-etat role="status"></span></p></section>' : '') + '</div>';
    var zone = el.querySelector('textarea'), noms = [], confirme = '', sig = '', sigQ = null, liste = [];
    function q(s) { return el.querySelector(s); }
    function dire(t) { var e = q('[data-etat]'); if (e) e.textContent = t; }
    function maj() {
      var l = vuesPossibles(ctx), v = vue(ctx), co = lesCoeurs(ctx), a = !!ctx.etat.idee, nn = lesNon(ctx);
      if (nn.length) l = l.concat('non');
      q('[data-vues]').innerHTML = BOUTONS.map(function (x) {
        return '<button type="button" data-vue="' + x + '" aria-pressed="' + (!a && x === v) + '"' + (l.indexOf(x) < 0 ? ' disabled title="Pas encore de données"' : '') + '>' + esc(TEXTES.noms[x]) +
          (x === 'non' && nn.length ? ' <small>' + nn.reduce(function (s, y) { return s + y.n; }, 0) + '</small>' : '') + '</button>';
      }).join('');
      q('[data-resume]').innerHTML = '<b>' + co.total + '</b> ♥ sur <b>' + co.n + '</b> tablette' + (co.n > 1 ? 's' : '') +
        (a ? ' · <b>une idée est à l’écran</b>' : '');
      var R = window.SeanceReactions, att = R ? R.enAttente() : [], sq = att.map(function (x) { return x.id; }).join();
      if (sq !== sigQ) {
        sigQ = sq;
        q('[data-nq]').textContent = att.length;
        q('[data-questions]').innerHTML = att.length ? att.map(function (x) {
          return '<li data-qid="' + x.id + '"><span class="s-reac-txt" data-prive>' + esc(x.m) + '</span><span class="s-reac-act"><button type="button" class="primaire" data-q="grand">À l’écran</button><button type="button" data-q="fait">Traitée</button></span></li>';
        }).join('') : '<li class="s-reac-vide">Aucune pour l’instant. Elles arrivent par « Réagir », sur les tablettes.</li>';
      }
      if (!prive) return;
      q('[data-retirer]').disabled = !a;
      var ids = idees(ctx).slice(0, 60), s = JSON.stringify(ids.map(function (x) { return x.texte; }));
      if (s === sig) return;
      sig = s; liste = ids;
      q('[data-n]').textContent = ids.length + (ids.length > 1 ? ' idées' : ' idée');
      q('[data-liste]').innerHTML = ids.map(function (x, i) {
        return '<li><button type="button" data-prive data-idee="' + i + '">' + esc(x.texte) + (x.simu ? ' <small>(simulation)</small>' : '') + '</button></li>';
      }).join('');
    }
    el.onclick = function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-q')) {
        var R = window.SeanceReactions, id = b.closest('[data-qid]').getAttribute('data-qid');
        var qu = R.enAttente().filter(function (y) { return y.id === id; })[0]; if (!qu) return;
        if (b.getAttribute('data-q') === 'grand') R.montrerQuestion(qu); else R.traiter(qu);
        maj();
      }
      else if (b.hasAttribute('data-vue')) ctx.poser({ vue: b.getAttribute('data-vue'), idee: null });
      else if (b.hasAttribute('data-idee')) {
        var x = liste[Number(b.getAttribute('data-idee'))]; if (!x) return;
        zone.value = x.texte.replace(/\s+/g, ' ').trim().slice(0, MAX); noms = x.noms; confirme = '';
        dire(x.texte.length > MAX ? 'Texte coupé à ' + MAX + ' caractères : relisez la fin.' : 'Relisez avant de montrer.');
        zone.focus();
      } else if (b.hasAttribute('data-retirer')) { ctx.poser({ idee: null }); dire('Retirée de l’écran.'); }
      else if (b.hasAttribute('data-montrer')) {
        var t = zone.value.replace(/\s+/g, ' ').trim();
        if (!t) { dire('Écrivez ou choisissez un texte.'); zone.focus(); return; }
        if (confirme !== t && porteUnNom(t, noms)) { confirme = t; dire('Le nom de l’auteur est peut-être dans le texte. Retirez-le, ou touchez encore pour montrer.'); return; }
        ctx.poser({ idee: { texte: t } }); dire('À l’écran, sans nom.');
      }
    };
    publier(ctx); maj(); charger(maj);
    ctx.surChangement(function () { publier(ctx); maj(); });
    if (ctx.surEtat) ctx.surEtat(maj);
  }

  /* ======================= SIMULATION ======================= */
  var IDEES = [
    'Un jeu d’évasion pour réviser avant le bac',
    'Une carte interactive du quartier, faite par les élèves',
    'Des dictées à plusieurs niveaux, avec un retour tout de suite',
    'Un carnet de bord pour les élèves qui reviennent après une absence',
    'Une frise à compléter ensemble, toute l’année',
    'Écouter sa prononciation et la corriger, en langues',
    'Un entraînement à l’oral, seul, avant de passer devant la classe',
    'Des fiches adaptées pour les élèves dyslexiques',
    'Un simulateur d’entretien de stage',
    'Suivre les projets de groupe sans y passer mes soirées',
    'Un musée virtuel de la classe',
    'Des exercices d’échauffement qui changent à chaque fois'
  ];
  function simuler(p) {
    var out = [];
    if (p.alea() > 0.22) return out;
    var I = (window.SeanceIdees && window.SeanceIdees.INSPIRATIONS) || [], l = [];
    I.forEach(function (x, i) { if (p.alea() < 0.5 - 0.035 * ((i * 5) % 12)) l.push(x.id); });
    out.push(['inspire', l, Math.round(300 + p.alea() * 1500)]);
    out.push(['idee', IDEES[Math.floor(p.alea() * IDEES.length)], Math.round(300 + p.alea() * 1500)]);
    return out;
  }

  S.enregistrer('retours', {
    projeter: projeter,
    participer: participer,
    conducteur: conducteur,
    avancer: function (ctx) { return bouger(ctx, 1); },
    reculer: function (ctx) { return bouger(ctx, -1); },
    simuler: simuler,
    qrCoin: false,
    enQuittant: { idee: null },
    decrire: function (ctx) {
      var e = ctx.etat || {};
      if (e.idee && e.idee.texte) return TEXTES.idee + ' : ' + e.idee.texte;
      return (TEXTES[e.vue] || TEXTES.coeurs) + '.';
    }
  });
})();
