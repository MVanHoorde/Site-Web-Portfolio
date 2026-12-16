/* ============================================================
 *  etapes/stats.js — « Une dernière chose… » : ce que les tablettes
 *  ont compté, rendu à l'amphi, puis l'objectif du jour revu.
 *
 *  Les chiffres viennent de assets/traces.js : chaque tablette envoie
 *  un résumé anonyme, Seance.repondre('traces', 'resume', {…}).
 *  Simulation : les faux participants répondent ('resume', {…}) dans
 *  l'étape elle-même ; la projection lit les deux.
 *  L'amphi (zones et équipes) : assets/amphi.js, window.SeanceAmphi.
 *
 *  PROJECTION, sept vues (→ avance, ← recule ; ctx.etat.vue) :
 *    0 le temps passé ensemble, par équipe ;
 *    1 les touches, 2 les sorties, 3 les silences, 4 les réactions
 *      (assets/reactions.js), zone par zone, l'équipe en tête cerclée ;
 *    5 la morale : « On peut garder le contrôle » ;
 *    6 l'objectif du jour (window.SEANCE_OBJECTIF) et l'invitation 💡.
 *  Somme ou moyenne par tablette (ctx.etat.mode ; touche M, pastille à
 *  l'écran, bouton du conducteur) : sans choix, la somme pour le temps, la
 *  moyenne pour le reste. En somme, pas d'équipe en tête : les équipes n'ont
 *  pas la même taille.
 *  On ne compare que des groupes : sous SeanceAmphi.SEUIL personnes une
 *  équipe n'a pas de chiffre, sous SEUIL_ZONE une zone reste muette.
 *  Égalité = même valeur affichée : le titre nomme les deux équipes.
 *  TABLETTE : « Vos chiffres », ceux de cette tablette seulement, et le
 *  bouton vers le formulaire d'idées (assets/idees.js).
 *  CONDUCTEUR : les sept vues, le nombre de tablettes comptées.
 *
 *  Titres et phrases : TEXTES et MESURES. « On peut garder le contrôle » : ses mots.
 *  Inactif = aucun geste pendant 30 s (traces.js).
 * ============================================================ */
(function () {
  'use strict';
  if (!window.Seance || typeof window.Seance.enregistrer !== 'function') return;
  var S = window.Seance;
  var VUES = 7, MORALE = 5, OBJECTIF = 6;

  var TEXTES = {
    titres: ['Le temps passé', 'Les touches', 'Les sorties', 'Les silences', 'Les réactions', 'La morale', 'L’objectif du jour'],
    sait: [
      ['⏱️', 'Le temps passé'],
      ['🚪', 'Chaque sortie'],
      ['😴', 'Chaque silence de 30 s'],
      ['👆', 'Chaque touche'],
      ['✍️', 'Chaque réponse'],
      ['👏', 'Chaque réaction']
    ],
    /* vrai par construction (traces.js) : rien de tout cela n'est compté */
    interdit: [
      ['🙈', 'Un nom à côté de ces chiffres'],
      ['⌨️', 'Les touches, une à une'],
      ['🕰️', 'Le minute par minute'],
      ['🧭', 'Où vous allez en sortant']
    ],
    chute: 'On peut garder le contrôle.',
    invitation: 'Touchez « Mon idée » sur votre tablette.'
  };

  /* les équipes dans une phrase : [nom, pluriel ?] */
  var SUJETS = {
    gauche: ['La gauche', 0], devant: ['Le devant', 0], milieu: ['Le milieu', 0],
    fond: ['Le fond', 0], droite: ['La droite', 0], furtifs: ['Les furtifs', 1]
  };
  /* une mesure = une vue de l'amphi ; val(v, p) lit le résumé de la tablette p */
  var MESURES = {
    1: { ic: '👆', val: function (v) { return v.touches || 0; }, dec: 0, unite: '',
      tete: ['a le pouce agile', 'ont le pouce agile'], egal: 'ont le pouce aussi agile', zero: 'Pas une seule touche',
      total: function (s) { return [nb(s), 'touches en tout']; }, moy: 'touches par tablette, en moyenne', couleurs: ['#39406F', '#FFCE44'] },
    2: { ic: '🚪', val: function (v) { return v.sorties || 0; }, dec: 1, unite: '',
      tete: ['s’évade le plus', 's’évadent le plus'], egal: 's’évadent autant', zero: 'Personne ne s’est évadé',
      total: function (s) { return [nb(s), 'sorties de l’appli']; }, moy: 'sorties par tablette, en moyenne', couleurs: ['#39406F', '#F5A590'] },
    3: { ic: '😴', val: function (v) { return (v.inactif || 0) / 60; }, dec: 0, unite: ' min',
      tete: ['savoure en silence', 'savourent en silence'], egal: 'savourent autant', zero: 'Pas un silence',
      total: function (s) { return [temps(s * 60), 'sans un geste']; }, moy: 'sans un geste par tablette, en moyenne', court: function (x) { return temps(x * 60); }, couleurs: ['#39406F', '#8FE0CB'] },
    4: { ic: '👏', val: function (v, p) { return (reactions().parP || {})[p] || 0; }, dec: 1, unite: '',
      tete: ['réagit le plus', 'réagissent le plus'], egal: 'réagissent autant', zero: 'Pas une réaction',
      total: function (s) { return [nb(s), 'réactions envoyées']; }, moy: 'réactions par tablette, en moyenne', couleurs: ['#39406F', '#F28FB5'] }
  };

  var esc = S.esc;
  /* espaces insécables de la typographie française, apostrophes courbes */
  function typo(s) { return String(s == null ? '' : s).replace(/'/g, '’').replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); }
  function A() { return window.SeanceAmphi || null; }
  function nb(x) { return Math.round(x || 0).toLocaleString('fr-FR'); }
  function duree(s) {
    s = Math.max(0, Math.round(s || 0));
    if (s < 60) return s + ' s';
    var m = Math.round(s / 60);
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60), r = m % 60;
    return h + ' h' + (r ? ' ' + (r < 10 ? '0' : '') + r : '');
  }
  function temps(s) { return s < 36000 ? duree(s) : nb(s / 3600) + ' h'; }
  /* la teinte d'une zone (0 à 1) : on saute le milieu du dégradé, où ni
     le blanc ni le marine ne se lisent bien */
  function teinte(f) { return f <= 0.5 ? 0.04 + 0.76 * f : 0.7 + 0.6 * (f - 0.5); }
  function moyenne(x, M) { return x.toLocaleString('fr-FR', { minimumFractionDigits: M.dec, maximumFractionDigits: M.dec }); }

  /* ---------------- lecture et agrégats ---------------- */
  function valide(v) { return v && typeof v === 'object' && typeof v.total === 'number'; }
  /* { p: le dernier résumé de la tablette p } */
  function lire(ctx) {
    var parP = {}, out = {};
    function ajouter(l) {
      (l || []).forEach(function (r) {
        if (!r || !valide(r.v)) return;
        if (!parP[r.p] || (parP[r.p].t || 0) < (r.t || 0)) parP[r.p] = r;
      });
    }
    try { ajouter(ctx.reponses('resume', 'traces')); } catch (e) { /* rien */ }
    try { ajouter(ctx.reponses('resume')); } catch (e) { /* rien */ }
    Object.keys(parP).forEach(function (p) { out[p] = parP[p].v; });
    return out;
  }
  var memo = null, memoT = 0;   // une mesure le lit tablette par tablette
  function reactions() {
    var R = window.SeanceReactions;
    if (!memo || Date.now() - memoT > 200) { memo = R && R.compte ? R.compte() : { total: 0, emojis: {}, parP: {} }; memoT = Date.now(); }
    return memo;
  }
  function modeDe(ctx, v) { var m = ctx.etat && ctx.etat.mode; return m === 'somme' || m === 'moyenne' ? m : (v === 0 ? 'somme' : 'moyenne'); }
  function basculer(ctx) {
    var v = Math.max(0, Number(ctx.etat && ctx.etat.vue) || 0); if (v >= MORALE) return;
    ctx.poser({ mode: modeDe(ctx, v) === 'somme' ? 'moyenne' : 'somme' });
  }
  function valeurs(parP, f) {
    var o = {};
    Object.keys(parP).forEach(function (p) { o[p] = f(parP[p], p); });
    return o;
  }
  function somme(o) { return Object.keys(o).reduce(function (s, p) { return s + o[p]; }, 0); }
  function titreEtape(id) {
    var d = S.toutesEtapes ? S.toutesEtapes() : (S.deroule || []);
    for (var i = 0; i < d.length; i++) if (d[i].id === id) return d[i].titre || id;
    return '';
  }
  /* l'étape pendant laquelle la salle est le plus sortie */
  function evasion(parP) {
    var n = {}, top = null;
    Object.keys(parP).forEach(function (p) {
      var pe = parP[p].parEtape || {};
      Object.keys(pe).forEach(function (id) { if (titreEtape(id)) n[id] = (n[id] || 0) + ((pe[id] || {}).s || 0); });
    });
    Object.keys(n).forEach(function (id) { if (n[id] > 0 && (!top || n[id] > n[top])) top = id; });
    return top ? titreEtape(top) : '';
  }
  /* qui est en tête, et la phrase qui le dit (jamais une personne : des équipes) */
  function verdict(eq, M) {
    var l = eq.filter(function (e) { return e.moy != null; }), max = -1, tetes = [];
    if (l.length < 2) return { titre: 'Toute la salle', tetes: [] };
    l.forEach(function (e) {
      var a = Number(e.moy.toFixed(M.dec));      // la valeur affichée fait foi
      if (a > max) { max = a; tetes = [e.id]; } else if (a === max) tetes.push(e.id);
    });
    if (max <= 0) return { titre: M.zero, tetes: [] };
    if (tetes.length > 2) return { titre: 'Égalité parfaite', tetes: tetes.length === l.length ? [] : tetes };
    var s = SUJETS[tetes[0]] || ['Une équipe', 0];
    if (tetes.length === 1) return { titre: s[0] + ' ' + M.tete[s[1]], tetes: tetes };
    var s2 = (SUJETS[tetes[1]] || ['une autre', 0])[0];
    return { titre: s[0] + ' et ' + s2.charAt(0).toLowerCase() + s2.slice(1) + ' ' + M.egal, tetes: tetes };
  }

  /* ---------------- les compteurs qui défilent ---------------- */
  function compteur(el, cible, format, reduit) {
    var de = Number(el.getAttribute('data-val')) || 0;
    el.setAttribute('data-val', cible);
    if (reduit || de === cible) { el.textContent = format(cible); return; }
    var t0 = performance.now(), d = 1400;
    function pas(t) {
      if (!el.isConnected) return;
      var k = Math.max(0, Math.min(1, (t - t0) / d)), e = 1 - Math.pow(1 - k, 3);
      el.textContent = format(de + (cible - de) * e);
      if (k < 1 && Number(el.getAttribute('data-val')) === cible) requestAnimationFrame(pas);
    }
    requestAnimationFrame(pas);
  }

  /* ---------------- PROJECTION ---------------- */
  function vueAmphi(v) {
    var M = MESURES[v];
    return '<div class="s-stats-v s-stats-va">' +
      '<div class="s-stats-amphi" data-amphi></div>' +
      '<div class="s-stats-cote">' +
        '<button type="button" class="s-stats-mode" data-mode title="Somme ou moyenne (touche M)"><span data-m="somme">Somme</span><span data-m="moyenne">Moyenne</span></button>' +
        '<h2 class="s-stats-titre" data-k="titre">' + (M ? '' : 'Pendant ce temps-là, vos tablettes comptaient.') + '</h2>' +
        '<p class="s-stats-gros"><i class="s-stats-ic" aria-hidden="true">' + (M ? M.ic : '⏱️') + '</i><b data-k="total"></b><span data-k="quoi"></span></p>' +
        (M ? '<ul class="s-stats-rangs" data-k="rangs"></ul>' : '') +
        '<p class="s-stats-chute" data-k="chute"></p>' +
        '<p class="s-stats-note" data-k="note"></p>' +
      '</div></div>';
  }
  function vueMorale() {
    var T = TEXTES;
    function liste(l, i0) {
      return '<ul>' + l.map(function (x, i) {
        return '<li style="--i:' + (i + i0) + '"><span aria-hidden="true">' + esc(x[0]) + '</span>' + esc(x[1]) + '</li>';
      }).join('') + '</ul>';
    }
    return '<div class="s-stats-v s-stats-v4"><div class="s-stats-morale">' +
      '<section class="s-stats-sait"><h2>Ce qu’une appli sait de vos élèves</h2>' + liste(T.sait, 0) + '</section>' +
      '<section class="s-stats-garde"><h2>Ce que je m’interdis de garder</h2>' + liste(T.interdit, T.sait.length) + '</section>' +
      '</div><p class="s-stats-fin">' + esc(T.chute) + '</p></div>';
  }
  function objectif() {
    return window.SEANCE_OBJECTIF || { titre: 'L’objectif du jour', phrase: '', points: [], fin: 'Alors, cette idée ?' };
  }
  function vueObjectif() {
    var O = objectif(), pts = O.points || [];
    return '<div class="s-stats-v s-stats-v5">' +
      '<p class="s-stats-sur">' + esc(O.titre) + '</p>' +
      '<h2 class="s-stats-phrase">' + esc(O.phrase) + '</h2>' +
      '<ul class="s-stats-points">' + pts.map(function (p, i) {
        return '<li style="--i:' + i + '"' + (i === pts.length - 1 ? ' class="s-stats-ici"' : '') + '><span aria-hidden="true">' + esc(p.icone) + '</span>' + esc(p.texte) + '</li>';
      }).join('') + '</ul>' +
      '<div class="s-stats-appel"><span class="s-stats-ampoule" aria-hidden="true">💡</span>' +
        '<div><p class="s-stats-fin2">' + esc(O.fin) + '</p><p>' + esc(TEXTES.invitation) + '</p><p class="s-stats-deja" data-k="deja"></p></div></div></div>';
  }
  /* combien de fiches d'idées sont arrivées : le nombre seul, leur contenu
     n'atteint jamais la projection (étape retours : les idées simulées) */
  function preferee() {
    var e = reactions().emojis, top = '';
    Object.keys(e).forEach(function (x) { if (!top || e[x] > e[top]) top = x; });
    return top ? top + ' (' + nb(e[top]) + ')' : '';
  }
  function nbFiches() {
    return S.reponses('idees', 'fiche').length + S.reponses('retours', 'idee').length;
  }

  function toucheM(ctx) {
    function f(e) {
      if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || !/^m$/i.test(e.key) || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '')) return;
      e.preventDefault(); basculer(ctx);
    }
    document.addEventListener('keydown', f);
    return function () { document.removeEventListener('keydown', f); };
  }

  function projeter(el, ctx) {
    el.classList.add('s-stats-proj');
    var reduit = !!ctx.reduireMouvement, affichee = -1, amphi = null;
    function k(c) { return el.querySelector('[data-k="' + c + '"]'); }
    function texte(c, t) { t = typo(t); var e = k(c); if (e && e.textContent !== t) e.textContent = t; }
    function vue() { var v = Number(ctx.etat && ctx.etat.vue) || 0; return Math.max(0, Math.min(VUES - 1, v)); }

    function cercler(ids) {
      if (!A()) return;
      var g = el.querySelectorAll('.s-amphi > g');
      A().equipes.forEach(function (e, i) { if (g[i]) g[i].classList.toggle('s-stats-tete', ids.indexOf(e.id) >= 0); });
    }
    function majTemps(parP, n, somm) {
      var t = valeurs(parP, function (v) { return v.total; }), s = somme(t), jours = Math.round(s / 86400), d = {};
      compteur(k('total'), somm ? s : s / n, temps, reduit);
      texte('quoi', somm ? 'passées ici, ensemble' : 'passées ici par tablette, en moyenne');
      texte('chute', somm && jours >= 2 ? 'Environ ' + jours + ' jours et ' + jours + ' nuits.' : '');
      texte('note', n ? nb(n) + (n > 1 ? ' tablettes, aucun nom.' : ' tablette, aucun nom.') : '');
      if (!amphi) return;
      A().parEquipe(t).forEach(function (e) { d[e.id] = e.moy == null ? { force: 0 } : { texte: somm ? temps(e.somme) : Math.round(e.moy / 60) + ' min', sous: e.n + ' tablettes', force: 1 }; });
      amphi.maj({ equipes: d });
    }
    function majMesure(v, parP, n, somm) {
      var M = MESURES[v], cle = somm ? 'somme' : 'moy', val = valeurs(parP, M.val), eq = A() ? A().parEquipe(val) : [];
      /* sous le seuil, une équipe ou une zone n'a ni moyenne ni somme */
      function de(e) { return e.moy == null ? null : e[cle]; }
      function ecrit(x) { return somm ? (v === 3 ? temps(x * 60) : nb(x)) : moyenne(x, M); }
      var d = verdict(eq, M), tot = somme(val), tetes = somm ? [] : d.tetes;
      texte('titre', somm ? TEXTES.titres[v] : d.titre);
      compteur(k('total'), somm ? tot : tot / n, function (x) { return somm ? M.total(x)[0] : M.court ? M.court(x) : moyenne(x, M); }, reduit);
      texte('quoi', somm ? M.total(tot)[1] : M.moy);
      /* les équipes, de la plus haute à la plus basse */
      var l = eq.slice().sort(function (a, b) { return (b.moy == null ? -1 : de(b)) - (a.moy == null ? -1 : de(a)); });
      var max = l.reduce(function (m, e) { return Math.max(m, de(e) || 0); }, 0) || 1;
      var compare = l.some(function (e) { return e.moy != null; });
      k('rangs').innerHTML = !compare ? '' : l.map(function (e) {
        return '<li class="' + (tetes.indexOf(e.id) >= 0 ? 's-stats-un' : '') + '"><span>' + esc(e.nom) + '</span>' +
          '<i><u style="width:' + (e.moy == null ? 0 : 100 * de(e) / max).toFixed(1) + '%;background:' + M.couleurs[1] + '"></u></i>' +
          '<b>' + (e.moy == null ? '–' : ecrit(de(e)) + (somm ? '' : M.unite)) + '</b></li>';
      }).join('');
      var ev = v === 2 ? evasion(parP) : '', top = v === 4 ? preferee() : '';
      texte('chute', v === 2 && ev ? 'Surtout pendant « ' + ev + ' ».' : v === 3 ? 'Pour une appli, m’écouter, c’est être « inactif ».' : top ? 'La préférée : ' + top : '');
      if (!amphi) return;
      var z = A().parZone(val), zones = {}, bas = Infinity, haut = -Infinity, muettes = false;
      Object.keys(z).forEach(function (c) {
        if (z[c].moy == null) { muettes = true; return; }
        bas = Math.min(bas, de(z[c])); haut = Math.max(haut, de(z[c]));
      });
      Object.keys(z).forEach(function (c) {
        if (z[c].moy == null) return;
        zones[c] = { texte: ecrit(de(z[c])), force: teinte(haut > bas ? (de(z[c]) - bas) / (haut - bas) : 0) };
      });
      var f = eq.filter(function (e) { return e.id === 'furtifs'; })[0];
      amphi.maj({ zones: zones, couleurs: M.couleurs,
        equipes: { furtifs: f && f.moy != null ? { texte: ecrit(de(f)) } : {} } });
      cercler(tetes);
      texte('note', (somm ? 'Les équipes n’ont pas toutes la même taille. ' : '') + (muettes ? 'Case muette : moins de ' + A().SEUIL_ZONE + ' tablettes.' : ''));
    }
    function maj() {
      var v = vue();
      if (v !== affichee) {
        affichee = v; amphi = null;
        el.innerHTML = (v === MORALE ? vueMorale() : v === OBJECTIF ? vueObjectif() : vueAmphi(v)) +
          '<p class="s-stats-attente" hidden>En attente des tablettes<span class="s-points" aria-hidden="true"><i></i><i></i><i></i></span></p>' +
          '<ol class="s-stats-pas" aria-hidden="true">' + TEXTES.titres.map(function (t, i) { return '<li class="' + (i === v ? 'ici' : '') + '"></li>'; }).join('') + '</ol>';
        var h = el.querySelector('[data-amphi]');
        if (h && A()) amphi = A().dessiner(h, { mode: v === 0 ? 'equipes' : 'zones', label: 'L’amphi, écran en bas : ' + TEXTES.titres[v].toLowerCase() });
      }
      var parP = lire(ctx), n = Object.keys(parP).length;
      var vide = n === 0 && v < MORALE;
      el.querySelector('.s-stats-attente').hidden = !vide;
      var cote = el.querySelector('.s-stats-cote'); if (cote) cote.classList.toggle('s-stats-vide', vide);
      if (v === OBJECTIF) { var c = nbFiches(); texte('deja', c >= 3 ? nb(c) + ' collègues ont déjà écrit la leur.' : ''); }
      else if (v < MORALE) {
        var somm = modeDe(ctx, v) === 'somme';
        [].forEach.call(el.querySelectorAll('[data-m]'), function (x) { x.classList.toggle('ici', (x.getAttribute('data-m') === 'somme') === somm); });
        if (!vide && v === 0) majTemps(parP, n, somm);
        else if (!vide) majMesure(v, parP, n, somm);
      }
    }
    maj();
    ctx.surChangement(maj);
    if (typeof ctx.surEtat === 'function') ctx.surEtat(maj);
    function clic(e) { if (e.target.closest('[data-mode]')) basculer(ctx); }
    el.addEventListener('click', clic);
    var fin = toucheM(ctx);
    return function () { el.classList.remove('s-stats-proj'); el.removeEventListener('click', clic); fin(); };
  }

  /* ---------------- TABLETTE : « Vos chiffres » ---------------- */
  function participer(el, ctx) {
    /* page ouverte directement ici (arrivée tardive, rechargement) : les
       compteurs et « Mon idée » ne sont prêts qu'une fois la page lue */
    if (document.readyState === 'loading') {
      var fin = null, parti = false;
      document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { if (!parti) fin = tablette(el, ctx); }, 0); });
      return function () { parti = true; if (fin) fin(); };
    }
    return tablette(el, ctx);
  }
  function tablette(el, ctx) {
    var T = window.SeanceTraces, I = window.SeanceIdees, O = objectif();
    var chiffres = T && typeof T.resume === 'function';
    el.innerHTML = '<div class="s-stats-tab">' +
      (chiffres ? '<section class="s-stats-tab-ch"><h2 class="s-stats-tab-titre">Vos chiffres</h2>' +
      '<p class="s-stats-tab-sous">Ceux de cette tablette, en direct.</p>' +
      '<ul class="s-stats-tab-tuiles">' +
        '<li class="s-stats-t-vert"><span aria-hidden="true">⏱️</span><b data-k="total"></b><span>passées ici</span></li>' +
        '<li class="s-stats-t-vert"><span aria-hidden="true">✋</span><b data-k="actif"></b><span>actif</span></li>' +
        '<li class="s-stats-t-gris"><span aria-hidden="true">😴</span><b data-k="inactif"></b><span>inactif, sans un geste</span></li>' +
        '<li class="s-stats-t-rouge"><span aria-hidden="true">🚪</span><b data-k="sorties"></b><span data-k="dehors"></span></li>' +
        '<li class="s-stats-t-jaune"><span aria-hidden="true">👆</span><b data-k="touches"></b><span>touches</span></li>' +
        '<li class="s-stats-t-saumon"><span aria-hidden="true">✍️</span><b data-k="reponses"></b><span data-k="etapes"></span></li>' +
      '</ul>' +
      '<p class="s-stats-tab-pied"><span aria-hidden="true">🙈</span> Sans votre nom. L’écran ne montre que des groupes.</p></section>' : '') +
      (I && I.bouton ? '<section class="s-stats-tab-idee"><p class="s-stats-tab-phrase">' + esc(O.phrase) + '</p><h2>' + esc(O.fin) + '</h2>' + I.bouton('J’écris mon idée') + '</section>' : '') +
      '</div>';
    function k(c) { return el.querySelector('[data-k="' + c + '"]'); }
    function maj() {
      /* à la dernière vue de l'écran, l'idée passe devant */
      el.firstChild.classList.toggle('s-stats-tab-fin', Number(ctx.etat && ctx.etat.vue) === OBJECTIF);
      if (!chiffres) return;
      var r = T.resume();
      k('total').textContent = duree(r.total);
      k('actif').textContent = duree(r.actif);
      k('inactif').textContent = duree(r.inactif);
      k('sorties').textContent = nb(r.sorties) + (r.sorties > 1 ? ' sorties' : ' sortie');
      k('dehors').textContent = r.sorties ? duree(r.cache) + ' hors de l’appli' : 'jamais quitté la page';
      k('touches').textContent = nb(r.touches);
      k('reponses').textContent = nb(r.reponses);
      var ne = (r.etapes || []).length;
      k('etapes').textContent = (r.reponses > 1 ? 'réponses' : 'réponse') + ', ' + ne + (ne > 1 ? ' étapes' : ' étape');
    }
    maj();
    var t = setInterval(maj, 1000);
    if (typeof ctx.surEtat === 'function') ctx.surEtat(maj);
    return function () { clearInterval(t); };
  }

  /* ---------------- CONDUCTEUR ---------------- */
  function conducteur(el, ctx) {
    function rendre() {
      var v = Number(ctx.etat && ctx.etat.vue) || 0, n = Object.keys(lire(ctx)).length;
      el.innerHTML = '<div class="s-stats-cond">' +
        '<p><b>' + n + '</b> tablette' + (n > 1 ? 's' : '') + ' comptée' + (n > 1 ? 's' : '') + '</p>' +
        '<div class="s-stats-cond-choix">' + TEXTES.titres.map(function (t, i) {
          return '<button type="button" data-vue="' + i + '" aria-pressed="' + (i === v) + '">' + (i + 1) + ' · ' + esc(t) + '</button>';
        }).join('') + '</div>' +
        (v < MORALE ? '<p><button type="button" data-mode>Passer en ' + (modeDe(ctx, v) === 'somme' ? 'moyenne' : 'somme') + '</button> À l’écran : la ' + (modeDe(ctx, v) === 'somme' ? 'somme' : 'moyenne par tablette') + ' (touche M)</p>' : '') +
        (ctx.vueProjetee ? '' : '<p class="s-stats-cond-note">Proposition à valider : tous les titres. Une équipe de moins de ' + (A() ? A().SEUIL : 5) + ' personnes n’a pas de chiffre.</p>') + '</div>';
    }
    rendre();
    el.onclick = function (e) {
      if (e.target.closest('[data-mode]')) { basculer(ctx); rendre(); return; }
      var b = e.target.closest('[data-vue]'); if (!b) return;
      ctx.poser({ vue: Number(b.getAttribute('data-vue')) });
      rendre();
    };
    ctx.surChangement(rendre);
    if (typeof ctx.surEtat === 'function') ctx.surEtat(rendre);
    return ctx.vueProjetee ? null : toucheM(ctx);
  }

  /* ---------------- SIMULATION : des traces plausibles ---------------- */
  /* chaque équipe a son caractère, pour que l'amphi raconte quelque chose */
  var CARACTERES = {
    gauche: { s: 0.9, t: 0.9, i: 1.25 }, devant: { s: 0.4, t: 1.5, i: 0.8 }, milieu: { s: 0.9, t: 1.05, i: 1 },
    fond: { s: 1.9, t: 0.8, i: 1 }, droite: { s: 1.1, t: 1, i: 0.95 }, furtifs: { s: 1.3, t: 0.7, i: 1.1 }
  };
  function simuler(p) {
    var r = p.alea, d = S.deroule || [], i, j;
    var c = (A() && CARACTERES[A().equipeDeP(p.id)]) || { s: 1, t: 1, i: 1 };
    var prevu = 0; d.forEach(function (e) { prevu += Number(e.duree) || 0; });
    var total = Math.round((prevu || 69) * 60 - r() * r() * 12 * 60);
    var ailleurs = r() < 0.75 ? Math.round(700 + r() * 700) : Math.round(150 + r() * 400);
    var sorties = r() < 0.3 / c.s ? 0 : Math.max(1, Math.round((1 + r() * r() * 7) * c.s));
    var cache = 0;
    for (i = 0; i < sorties; i++) cache += 20 + Math.round(r() * r() * 260);
    var reste = Math.max(600, total - ailleurs - cache);
    var inactif = Math.round(reste * Math.min(0.9, (0.55 + r() * 0.2) * c.i));
    var actif = reste - inactif;
    /* où s'évade-t-on ? surtout pendant qu'on écoute */
    var poids = { accueil: 0.5, meteo: 1, ouverture: 5, mots: 2, atelier: 1, retours: 1.5, suite: 0.5 };
    var candidats = d.filter(function (e) { return poids[e.type] > 0; }), parEtape = {};
    for (i = 0; i < sorties && candidats.length; i++) {
      var tot = 0; candidats.forEach(function (e) { tot += poids[e.type]; });
      var x = r() * tot, choisie = candidats[0];
      for (j = 0; j < candidats.length; j++) { x -= poids[candidats[j].type]; if (x < 0) { choisie = candidats[j]; break; } }
      var pe = parEtape[choisie.id] || (parEtape[choisie.id] = { c: 0, s: 0 });
      pe.s++; pe.c += Math.round(cache / sorties);
    }
    var v = {
      v: 1, total: total, actif: actif, inactif: inactif, cache: cache, ailleurs: ailleurs,
      sorties: sorties, prevues: ailleurs > 400 ? 1 + Math.floor(r() * 4) : 0,
      plusLongue: cache ? Math.round(cache * (0.35 + r() * 0.6)) : 0,
      touches: Math.round((60 + r() * 120) * c.t),
      frappes: r() < 0.55 ? Math.round(r() * 40) : Math.round(60 + r() * 400),
      reponses: 6 + Math.floor(r() * 12),
      etapes: d.filter(function (e) { return /^(meteo|mots|balade|atelier|suite)$/.test(e.type) && r() < 0.85; }).map(function (e) { return e.id; }),
      vues: d.map(function (e) { return e.id; }), parEtape: parEtape
    };
    return [['resume', v, Math.round(200 + r() * 2600)]];
  }

  S.enregistrer('stats', {
    qrCoin: false,
    projeter: projeter,
    participer: participer,
    conducteur: conducteur,
    avancer: function (ctx) {
      var v = Number(ctx.etat && ctx.etat.vue) || 0;
      if (v < VUES - 1) { ctx.poser({ vue: v + 1 }); return true; }
      return false;
    },
    reculer: function (ctx) {
      var v = Number(ctx.etat && ctx.etat.vue) || 0;
      if (v > 0) { ctx.poser({ vue: v - 1 }); return true; }
      return false;
    },
    simuler: simuler
  });
})();
