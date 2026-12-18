/* ============================================================
 *  assets/reactions.js — les réactions de la salle, à tout moment
 *  (demande de Loïc, 16/12/2026).
 *
 *  TABLETTE : le bouton « Réagir », dans la barre du haut, sur toutes les
 *    étapes. Six émojis (un toucher : c'est parti), et un mot (140
 *    caractères), qu'on peut marquer « C'est une question ». En bas à gauche,
 *    💛 « J'ai beaucoup apprécié ce moment » (Loïc, 17/12) : un toucher le
 *    pose pour l'étape en cours, un deuxième le retire. Son « – » le réduit
 *    en un cœur rond dans la barre, à côté de « Réagir » (18/12) ; sur un
 *    téléphone, il y est d'office.
 *  PROJECTION : un fil en filigrane, en bas à gauche, jamais cliquable :
 *    les émojis montent et s'effacent, les mots passent quelques secondes.
 *    Le bouton 💬 de l'en-tête et la touche E l'allument ou l'éteignent.
 *    Une question choisie par Loïc s'affiche en grand, par-dessus l'étape.
 *  CONDUCTEUR : #s-reactions-conducteur. Le fil, les mots (relus d'abord,
 *    ou affichés aussitôt), les questions en attente, l'export CSV.
 *
 *  RÉPONSES : étape « reactions », une clé par réaction (r1, r2…), pour
 *    que la base (063 : une ligne par tablette, étape et clé) garde tout :
 *      { t: 'e', e: '👏', s: <étape> }        un émoji
 *      { t: 'm', m: '…', q: true, s: <étape> } un mot, une question
 *    et une clé par moment aimé, 'a-<étape>' : { t: 'a', s: <étape> }, ou null.
 *    Sans nom. Plafonds par tablette : MAX_E et MAX_M (la base accepte 300
 *    clés par tablette, toutes étapes comprises).
 *  ÉTAT (commun à la séance, Seance.poserSeance) :
 *      fil: false        le fil est éteint (allumé par défaut)
 *      filDirect: true   les mots passent sans relecture
 *      filOk, filNon     identifiants courts des mots affichés, écartés
 *      filFait           … des questions traitées
 *      grand: { texte }  la question en grand ; → la retire (seance.js)
 *      reagir: false     le bouton disparaît des tablettes
 *  Les mots arrivent seulement à la projection et au conducteur (en base,
 *  seul le gestionnaire lit les réponses).
 *
 *  window.SeanceReactions = { EMOJIS, NOMS, liste(), compte(), visible(x),
 *    enAttente(), montrerQuestion(x), traiter(x), moments(), filAllume(),
 *    basculerFil(), telecharger(nom, lignes) } : les statistiques, « On en
 *    parle », « La suite » et « Votre avis » s'en servent.
 * ============================================================ */
(function (global) {
  'use strict';
  var S = global.Seance;
  if (!S) return;
  var esc = S.esc, ETAPE = 'reactions';
  var EMOJIS = ['👏', '❤️', '😂', '🤔', '😮', '👍'];
  var NOMS = { '👏': 'Bravo', '❤️': 'J’aime', '😂': 'Ça m’amuse', '🤔': 'Je m’interroge', '😮': 'Surprise', '👍': 'D’accord' };
  var MAX_E = 120, MAX_M = 40, MAX_C = 140, PAUSE = 700, AIME = '💛';

  function court(t) { // un identifiant court : l'état partagé reste petit
    var h = 5381, g = 52711, i;
    for (i = 0; i < t.length; i++) { h = Math.imul(h, 33) ^ t.charCodeAt(i); g = (Math.imul(g, 31) + t.charCodeAt(i)) | 0; }
    return ((h >>> 0).toString(36) + (g >>> 0).toString(36)).slice(0, 8);
  }
  function commun() { return S.etatDe('_seance') || {}; }
  function propre(v) {
    if (!v || typeof v !== 'object') return null;
    if (v.t === 'e' && EMOJIS.indexOf(v.e) >= 0) return { t: 'e', e: v.e, s: String(v.s || '') };
    if (v.t === 'm') {
      var m = String(v.m || '').replace(/\s+/g, ' ').trim().slice(0, MAX_C);
      return m ? { t: 'm', m: m, q: v.q === true, s: String(v.s || '') } : null;
    }
    return null;
  }
  /* toutes les réactions, dans l'ordre : [{ id, p, quand, t, e | m, q, s }] */
  function liste() {
    var t = S.toutes(ETAPE), l = [];
    Object.keys(t).forEach(function (cle) {
      t[cle].forEach(function (r) {
        var v = propre(r.v); if (!v) return;
        v.p = r.p; v.quand = r.t; v.id = court(r.p + '/' + cle);
        l.push(v);
      });
    });
    return l.sort(function (a, b) { return a.quand - b.quand; });
  }
  /* les moments aimés, dans l'ordre reçu : [{ s, p, t }] */
  function aimes() {
    var t = S.toutes(ETAPE), l = [];
    Object.keys(t).forEach(function (cle) {
      if (cle.slice(0, 2) === 'a-') t[cle].forEach(function (r) { if (r.v && r.v.t === 'a') l.push({ s: String(r.v.s || ''), p: r.p, t: r.t }); });
    });
    return l;
  }
  /* … et par étape, la plus aimée d'abord : [{ id, titre, n }] */
  function moments() {
    var n = {};
    aimes().forEach(function (x) { n[x.s] = (n[x.s] || 0) + 1; });
    return Object.keys(n).map(function (s) { return { id: s, titre: titreEtape(s) || s, n: n[s] }; }).sort(function (a, b) { return b.n - a.n; });
  }
  function compte() {
    var c = { total: 0, emojis: {}, mots: 0, questions: 0, parP: {} };
    aimes().forEach(function (x) { c.total++; c.parP[x.p] = (c.parP[x.p] || 0) + 1; c.emojis[AIME] = (c.emojis[AIME] || 0) + 1; });
    liste().forEach(function (x) {
      c.total++; c.parP[x.p] = (c.parP[x.p] || 0) + 1;
      if (x.t === 'e') c.emojis[x.e] = (c.emojis[x.e] || 0) + 1;
      else { c.mots++; if (x.q) c.questions++; }
    });
    return c;
  }
  function dans(cle, id) { var l = commun()[cle]; return Array.isArray(l) && l.indexOf(id) >= 0; }
  /* un mot peut-il passer à l'écran ? */
  function visible(x) { return !dans('filNon', x.id) && (commun().filDirect === true || dans('filOk', x.id)); }
  function ajouter(cle, id) {
    var p = {};
    p[cle] = (commun()[cle] || []).filter(function (x) { return x !== id; }).concat(id).slice(-600);
    return p;
  }
  function filAllume() { return commun().fil !== false; }
  function basculerFil() {
    S.poserSeance({ fil: !filAllume() });
    S.avis(filAllume() ? 'Le fil des réactions est allumé.' : 'Le fil des réactions est éteint. Tout continue d’être gardé.');
  }
  function titreEtape(id) {
    var d = S.toutesEtapes ? S.toutesEtapes() : [];
    for (var i = 0; i < d.length; i++) if (d[i].id === id) return d[i].titre || id;
    return '';
  }
  /* un CSV pour Excel, sans réseau */
  function telecharger(nom, lignes) {
    function cell(x) {
      var s = String(x == null ? '' : x).replace(/\r?\n/g, ' ');
      if (/^[=+\-@]/.test(s)) s = "'" + s;          // pas de formule à l'ouverture
      return '"' + s.replace(/"/g, '""') + '"';
    }
    var d = new Date(), a = document.createElement('a');
    var texte = String.fromCharCode(0xFEFF) + lignes.map(function (l) { return l.map(cell).join(';'); }).join('\r\n') + '\r\n';
    a.href = URL.createObjectURL(new Blob([texte], { type: 'text/csv;charset=utf-8' }));
    a.download = nom + '-' + d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2) + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  var R = global.SeanceReactions = {
    EMOJIS: EMOJIS, NOMS: NOMS, liste: liste, compte: compte, visible: visible, moments: moments,
    /* pour le téléphone et le conducteur, à l'étape « Votre avis » */
    htmlMoments: function () {
      var l = moments();
      return '<h3><span aria-hidden="true">' + AIME + '</span> Les moments aimés</h3>' + (l.length ? '<ul class="s-reac-liste">' + l.map(function (x) {
        return '<li><span class="s-reac-txt">' + esc(x.titre) + '</span><small>' + x.n + ' ' + AIME + '</small></li>';
      }).join('') + '</ul>' : '<p class="s-reac-vide">Aucun pour l’instant.</p>');
    },
    filAllume: filAllume, basculerFil: basculerFil, telecharger: telecharger,
    enAttente: function () { return liste().filter(function (x) { return x.q && !dans('filFait', x.id) && !dans('filNon', x.id); }); },
    montrerQuestion: function (x) { var p = ajouter('filFait', x.id); p.grand = { texte: x.m }; S.poserSeance(p); },
    traiter: function (x) { S.poserSeance(ajouter('filFait', x.id)); }
  };

  /* ---------- « Autre remarque » : un champ libre au bas d'une étape
     (La suite, Votre avis). Réponse de l'étape, sous la clé donnée. Part
     1,5 s après la dernière frappe, en quittant le champ, ou au bouton. ---------- */
  var MAX_R = 600;
  R.champ = function (ctx, cle, titre, invite) {
    return '<div class="s-reac-remarque" data-remarque="' + esc(cle) + '"><label><span><span aria-hidden="true">✍️</span> ' + esc(titre || 'Autre remarque') + '</span>' +
      '<textarea rows="2" maxlength="' + MAX_R + '" placeholder="' + esc(invite || 'Ce que vous voulez, sans votre nom.') + '">' + esc(ctx.maReponse(cle) || '') + '</textarea></label>' +
      '<button type="button">Envoyer</button><span role="status"></span></div>';
  };
  R.lierChamps = function (el, ctx) {
    [].forEach.call(el.querySelectorAll('[data-remarque]'), function (d) {
      var cle = d.getAttribute('data-remarque'), z = d.querySelector('textarea'), st = d.querySelector('[role=status]'), m = null;
      function partir(dire) {
        clearTimeout(m);
        var v = z.value.trim().slice(0, MAX_R);
        if (v !== (ctx.maReponse(cle) || '')) S.repondre(ctx.etape.id, cle, v);   // même si l'étape vient de changer
        if (v && dire) st.textContent = 'C’est noté ✓';
      }
      z.addEventListener('input', function () { st.textContent = ''; clearTimeout(m); m = setTimeout(function () { partir(true); }, 1500); });
      z.addEventListener('blur', function () { partir(true); });
      d.querySelector('button').addEventListener('click', function () { if (!z.value.trim()) { z.focus(); return; } partir(true); });
    });
  };
  /* les remarques reçues, la plus récente d'abord : [{ v, t, p, cle }] */
  R.remarques = function (ctx, cles) {
    var l = [];
    cles.forEach(function (c) { ctx.reponses(c).forEach(function (x) { if (typeof x.v === 'string' && x.v.trim()) l.push({ v: x.v.trim(), t: x.t, p: x.p, cle: c }); }); });
    return l.sort(function (a, b) { return b.t - a.t; });
  };
  R.htmlRemarques = function (l, noms) {
    return '<h3><span aria-hidden="true">✍️</span> Autres remarques <small>' + l.length + '</small></h3>' + (l.length ? '<ul class="s-reac-liste">' + l.slice(0, 80).map(function (x) {
      return '<li><span class="s-reac-txt" data-prive>' + esc(x.v) + '</span>' + (noms && noms[x.cle] ? '<small>' + esc(noms[x.cle]) + '</small>' : '') + '</li>';
    }).join('') + '</ul>' : '<p class="s-reac-vide">Aucune pour l’instant.</p>');
  };

  /* ======================= TABLETTE ======================= */
  function tablette() {
    var barre = document.querySelector('.s-barre'); if (!barre) return;
    var CLE = 'formation.seance.' + S.salle + '.reactions';
    var n = { k: 0, e: 0, m: 0 };
    try { var lu = JSON.parse(sessionStorage.getItem(CLE)); if (lu && lu.k >= 0) n = lu; } catch (e) { /* neuf */ }
    function garder() { try { sessionStorage.setItem(CLE, JSON.stringify(n)); } catch (e) { /* refusé */ } }
    S.surRemiseAZero(function () { n = { k: 0, e: 0, m: 0 }; garder(); });

    var b = document.createElement('button');
    b.type = 'button'; b.className = 's-reac-bouton';
    b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 's-reac-tiroir');
    b.innerHTML = '<span aria-hidden="true">💬</span> Réagir';
    var apres = barre.querySelector('.acc-bouton');
    if (apres) barre.insertBefore(b, apres); else barre.appendChild(b);

    var t = document.createElement('section');
    t.id = 's-reac-tiroir'; t.className = 's-reac-tiroir'; t.hidden = true;
    t.setAttribute('aria-label', 'Réagir');
    t.innerHTML = '<div class="s-reac-emojis">' + EMOJIS.map(function (e) {
        return '<button type="button" data-e="' + e + '" aria-label="' + esc(NOMS[e]) + '">' + e + '</button>';
      }).join('') + '</div>' +
      '<form class="s-reac-form" novalidate>' +
        '<label class="s-reac-champ"><span class="f-cache">Votre mot</span><input name="m" maxlength="' + MAX_C + '" autocomplete="off" enterkeyhint="send" placeholder="Un mot, une remarque, une question…"></label>' +
        '<div class="s-reac-bas"><label class="s-reac-q"><input type="checkbox" name="q"><span><span aria-hidden="true">❓</span> C’est une question</span></label>' +
        '<button type="submit" class="s-reac-envoi">Envoyer</button></div>' +
      '</form>' +
      '<p class="s-reac-mention" data-statut role="status">Sans votre nom. Peut s’afficher à l’écran.</p>';
    document.body.appendChild(t);
    var form = t.querySelector('form'), statut = t.querySelector('[data-statut]'), repos = statut.textContent, dernier = 0, m1 = null;
    function dire(x) { statut.textContent = x; clearTimeout(m1); m1 = setTimeout(function () { statut.textContent = repos; }, 3500); }
    function ouvrir(oui) {
      t.hidden = !oui; b.setAttribute('aria-expanded', String(oui));
      if (oui) t.style.top = Math.round(barre.getBoundingClientRect().bottom + 8) + 'px';
    }
    function envoyer(v) {
      var e = S.etapeCourante(); v.s = e ? e.id : '';
      n.k++; n[v.t]++; garder();
      S.repondre(ETAPE, 'r' + n.k, v);
    }
    b.addEventListener('click', function () { ouvrir(t.hidden); });
    t.addEventListener('click', function (ev) {
      var x = ev.target.closest('[data-e]'); if (!x) return;
      if (Date.now() - dernier < PAUSE) return;
      if (n.e >= MAX_E) { dire('Beaucoup d’émojis déjà ! Essayez un mot.'); return; }
      dernier = Date.now();
      envoyer({ t: 'e', e: x.getAttribute('data-e') });
      x.classList.remove('s-reac-parti'); void x.offsetWidth; x.classList.add('s-reac-parti');
      dire('Envoyé ✓');
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var m = form.m.value.replace(/\s+/g, ' ').trim();
      if (!m) { form.m.focus(); return; }
      if (n.m >= MAX_M) { dire('Vous avez déjà beaucoup écrit, merci ! Gardez la suite pour « On en parle ».'); return; }
      envoyer({ t: 'm', m: m, q: form.q.checked });
      dire(form.q.checked ? 'Question envoyée ✓' : 'Envoyé ✓');
      form.m.value = ''; form.q.checked = false; form.m.blur();
    });
    document.addEventListener('pointerdown', function (ev) { if (!t.hidden && !t.contains(ev.target) && !b.contains(ev.target)) ouvrir(false); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !t.hidden) { ouvrir(false); b.focus(); } });

    /* ---- 💛 « J'ai beaucoup apprécié ce moment » : en bas à gauche ; le
       « – » le réduit en un cœur rond dans la barre du haut, à côté de
       « Réagir » (Loïc, 18/12). La tablette retient ce choix. ---- */
    var SANS = { accueil: 1, avis: 1 };          // rien à aimer encore, ou l'avis s'en charge
    var REDUIT = 'formation.seance.aime-reduit', NOM_AIME = 'J’ai beaucoup apprécié ce moment';
    var c = document.createElement('div');
    c.className = 's-aime';
    c.innerHTML = '<button type="button" class="s-aime-b"><span class="s-aime-ic" aria-hidden="true">' + AIME + '</span><span class="s-aime-t"></span></button>' +
      '<button type="button" class="s-aime-reduire" aria-label="Réduire : le cœur va en haut à droite" title="Réduire">–</button>';
    document.body.appendChild(c);
    var cb = c.firstChild;
    var mini = document.createElement('button');
    mini.type = 'button'; mini.className = 's-aime-mini'; mini.title = NOM_AIME; mini.hidden = true;
    mini.innerHTML = '<span class="s-aime-ic" aria-hidden="true">' + AIME + '</span>';
    barre.insertBefore(mini, b);
    // sur un téléphone, le cœur est toujours dans la barre : un bouton flottant n'y tient pas en place
    var etroit = global.matchMedia ? global.matchMedia('(max-width: 600px)') : { matches: false };
    function reduit() { if (c.dataset.reduit || etroit.matches) return true; try { return localStorage.getItem(REDUIT) === '1'; } catch (e) { return false; } }
    function majAime() {
      var e = S.etapeCourante(), oui = !!(e && S.maReponse(ETAPE, 'a-' + e.id));
      // pendant le quiz, le cœur va dans la barre : il ne cache jamais une réponse de Diapason
      var cache = !e || !!SANS[e.type] || commun().reagir === false, r = reduit() || e.type === 'diapason';
      c.hidden = cache || r; mini.hidden = cache || !r;
      c.classList.toggle('s-aime-oui', oui);
      [cb, mini].forEach(function (x) { x.setAttribute('aria-pressed', String(oui)); x.setAttribute('aria-label', NOM_AIME); });
      var txt = oui ? 'Moment aimé ✓' : NOM_AIME, z = cb.lastChild;
      if (z.textContent !== txt) z.textContent = txt;
    }
    function aimer(x) {
      var e = S.etapeCourante(); if (!e) return;
      var cle = 'a-' + e.id, oui = !S.maReponse(ETAPE, cle);
      S.repondre(ETAPE, cle, oui ? { t: 'a', s: e.id } : null);
      majAime();
      if (oui) { x.classList.remove('s-aime-bat'); void x.offsetWidth; x.classList.add('s-aime-bat'); }
    }
    cb.addEventListener('click', function () { aimer(c); });
    mini.addEventListener('click', function () { aimer(mini); });
    c.lastChild.addEventListener('click', function () {
      c.dataset.reduit = '1';                    // pour cette page, même si le stockage est refusé
      try { localStorage.setItem(REDUIT, '1'); } catch (e) { /* refusé */ }
      majAime(); mini.focus();
    });
    if (global.FormationFlottant) global.FormationFlottant(c, { textes: true, reduire: function (oui) { c.classList.toggle('s-aime-court', oui); }, inactif: function () { return c.hidden; } });

    function maj() { var non = commun().reagir === false; b.hidden = non; if (non && !t.hidden) ouvrir(false); majAime(); }
    if (etroit.addEventListener) etroit.addEventListener('change', maj); else if (etroit.addListener) etroit.addListener(maj);
    maj(); S.surChangement(maj); S.surEtape(maj); S.surRemiseAZero(maj);
  }

  /* ======================= PROJECTION ======================= */
  function projection() {
    var cadre = document.getElementById('s-cadre'), coin = document.querySelector('.s-coin');
    if (!cadre) return;
    var fil = document.createElement('div');
    fil.className = 's-fil'; fil.setAttribute('aria-hidden', 'true');
    fil.innerHTML = '<div class="s-fil-emojis"></div><ul class="s-fil-mots"></ul>';
    cadre.appendChild(fil);
    var zoneE = fil.firstChild, zoneM = fil.lastChild;
    var grand = document.createElement('section');
    grand.className = 's-grand'; grand.hidden = true; grand.setAttribute('aria-live', 'polite');
    cadre.appendChild(grand);
    var b = null;
    if (coin) {
      b = document.createElement('button');
      b.type = 'button'; b.className = 's-fil-bouton'; b.title = 'Le fil des réactions (touche E)';
      b.setAttribute('aria-label', 'Le fil des réactions');
      b.textContent = '💬';
      b.addEventListener('click', function () { basculerFil(); b.blur(); });
      coin.insertBefore(b, coin.firstChild);
    }
    var vus = {}, pret = false, aMontrer = [], file = {};
    /* ce qui est déjà là au chargement ne repasse pas */
    function relever() {
      liste().forEach(function (x) {
        if (vus[x.id] || (x.t === 'm' && !visible(x))) return;
        vus[x.id] = 1;
        if (!pret) return;
        if (x.t === 'm') aMontrer.push(x); else file[x.e] = (file[x.e] || 0) + 1;
      });
      aimes().forEach(function (x) {
        var id = 'a/' + x.p + '/' + x.s; if (vus[id]) return;
        vus[id] = 1; if (pret) file[AIME] = (file[AIME] || 0) + 1;
      });
    }
    function monter(e, n) {
      var i = document.createElement('i');
      i.style.left = (4 + Math.random() * 78).toFixed(1) + '%';
      i.style.setProperty('--d', (Math.random() * 8 - 4).toFixed(1) + 'em');
      i.innerHTML = e + (n > 1 ? '<b>×' + n + '</b>' : '');
      zoneE.appendChild(i);
      setTimeout(function () { i.remove(); }, 5200);
    }
    /* deux fois par seconde, trois émojis au plus ; une rafale se groupe (×12) */
    setInterval(function () {
      if (!filAllume()) { file = {}; aMontrer = []; return; }
      if (document.hidden) return;
      Object.keys(file).sort(function (a, c) { return file[c] - file[a]; }).slice(0, 3).forEach(function (e) {
        if (zoneE.children.length > 16) return;
        if (file[e] > 4) { monter(e, file[e]); delete file[e]; }
        else { monter(e, 1); if (!--file[e]) delete file[e]; }
      });
    }, 500);
    setInterval(function () {
      if (!filAllume() || document.hidden || !aMontrer.length) return;
      if (aMontrer.length > 12) aMontrer = aMontrer.slice(-12);      // la file ne prend jamais de retard
      var x = aMontrer.shift();
      if (!visible(x)) return;
      var li = document.createElement('li');
      li.setAttribute('data-id', x.id);
      li.textContent = (x.q ? '❓ ' : '') + x.m;
      zoneM.appendChild(li);
      while (zoneM.children.length > 2) zoneM.firstChild.remove();
      setTimeout(function () { li.remove(); }, 9000);
    }, 2200);
    function maj() {
      relever();
      var on = filAllume(), g = commun().grand;
      fil.hidden = !on;
      if (!on) { zoneE.innerHTML = ''; zoneM.innerHTML = ''; }
      if (b) b.classList.toggle('s-eteint', !on);
      [].slice.call(zoneM.children).forEach(function (li) { if (dans('filNon', li.getAttribute('data-id'))) li.remove(); });
      var txt = g && g.texte ? String(g.texte) : '';
      grand.hidden = !txt;
      if (txt && grand.getAttribute('data-t') !== txt) {
        grand.innerHTML = '<div><p><span aria-hidden="true">❓</span> Une question de la salle</p><blockquote class="' + (txt.length > 90 ? 's-grand-long' : '') + '">' + esc(txt) + '</blockquote></div>';
      }
      grand.setAttribute('data-t', txt);
    }
    if (document.documentElement.classList.contains('s-reduit')) fil.classList.add('s-fil-calme');
    S.surChangement(maj);
    S.surRemiseAZero(function () { vus = {}; file = {}; aMontrer = []; zoneM.innerHTML = ''; zoneE.innerHTML = ''; });
    setTimeout(function () { relever(); pret = true; }, 3500);
    maj();
  }

  /* ======================= CONDUCTEUR ======================= */
  function conducteur() {
    var sec = document.getElementById('s-reactions-conducteur'); if (!sec) return;
    sec.className = 's-bloc s-reac-cond';
    sec.setAttribute('aria-labelledby', 's-reac-titre');
    var sig = '', tous = false;
    function rendre() {
      var c = compte(), C = commun(), direct = C.filDirect === true, att = R.enAttente();
      var s = JSON.stringify([c.total, C.fil, direct, C.reagir, C.grand, C.filOk, C.filNon, C.filFait, tous]);
      if (s === sig) return;
      sig = s;
      var mots = liste().filter(function (x) { return x.t === 'm'; });
      var aRelire = mots.filter(function (x) { return !x.q && !dans('filOk', x.id) && !dans('filNon', x.id); }).reverse();
      function ligne(x, act) {
        return '<li data-id="' + x.id + '"><span class="s-reac-txt" data-prive>' + esc(x.m) + '</span><small>' + esc(titreEtape(x.s)) + '</small><span class="s-reac-act">' + act + '</span></li>';
      }
      var d = sec.querySelector('details'), ouvert = d && d.open;
      sec.innerHTML = '<h2 id="s-reac-titre"><span aria-hidden="true">💬</span> Réactions de la salle <small>' + c.total + '</small></h2>' +
        '<div class="s-reac-regl">' +
          '<button type="button" data-fil aria-pressed="' + filAllume() + '" title="Touche E">' + (filAllume() ? 'Fil à l’écran : allumé' : 'Fil à l’écran : éteint') + '</button>' +
          '<button type="button" data-direct aria-pressed="' + direct + '">' + (direct ? 'Mots : affichés aussitôt' : 'Mots : je relis d’abord') + '</button>' +
          '<button type="button" data-reagir aria-pressed="' + (C.reagir !== false) + '">' + (C.reagir !== false ? 'Tablettes : peuvent réagir' : 'Tablettes : en pause') + '</button>' +
        '</div>' +
        '<p class="s-reac-comptes"><span>' + AIME + ' <b>' + (c.emojis[AIME] || 0) + '</b></span>' + EMOJIS.map(function (e) { return '<span>' + e + ' <b>' + (c.emojis[e] || 0) + '</b></span>'; }).join('') + '<span>✍️ <b>' + c.mots + '</b></span></p>' +
        (C.grand ? '<p class="s-reac-grand"><b>Une question est à l’écran.</b> <button type="button" data-ranger>La retirer</button></p>' : '') +
        '<h3><span aria-hidden="true">❓</span> Questions en attente <small>' + att.length + '</small></h3>' +
        (att.length ? '<ul class="s-reac-liste">' + att.map(function (x) {
          return ligne(x, '<button type="button" class="primaire" data-a="grand">À l’écran</button><button type="button" data-a="fait">Traitée</button>');
        }).join('') + '</ul>' : '<p class="s-reac-vide">Aucune pour l’instant.</p>') +
        (direct ? '' : '<h3><span aria-hidden="true">✍️</span> Mots à relire <small>' + aRelire.length + '</small></h3>' +
        (aRelire.length ? '<ul class="s-reac-liste">' + (tous ? aRelire : aRelire.slice(0, 5)).map(function (x) {
          return ligne(x, '<button type="button" class="primaire" data-a="ok">Afficher</button><button type="button" data-a="non">Écarter</button>');
        }).join('') + '</ul>' + (aRelire.length > 5 ? '<button type="button" data-tous>' + (tous ? 'Moins' : 'Voir les ' + aRelire.length) + '</button>' : '') : '<p class="s-reac-vide">Rien à relire.</p>')) +
        (mots.length ? '<details' + (ouvert ? ' open' : '') + '><summary>Tous les mots (' + mots.length + ')</summary><ul class="s-reac-liste">' + mots.slice().reverse().map(function (x) {
          return ligne(x, dans('filNon', x.id) ? '<em>écarté</em>' : '<button type="button" data-a="non">Écarter</button>');
        }).join('') + '</ul></details>' : '') +
        '<button type="button" class="s-reac-export" data-csv' + (c.total ? '' : ' disabled') + '>Tout exporter en CSV</button>';
    }
    function exporter() {
      var num = {}, k = 0;
      telecharger('reactions-' + S.salle, [['heure', 'étape', 'tablette', 'sorte', 'réaction', 'à l’écran']].concat(liste().map(function (x) {
        if (!num[x.p]) num[x.p] = ++k;       // un numéro d'ordre, jamais l'identifiant
        return [new Date(x.quand).toLocaleTimeString('fr-FR'), titreEtape(x.s), num[x.p], x.t === 'e' ? 'émoji' : x.q ? 'question' : 'mot', x.t === 'e' ? x.e + ' ' + NOMS[x.e] : x.m, x.t === 'e' || visible(x) ? 'oui' : 'non'];
      }), aimes().map(function (x) {
        if (!num[x.p]) num[x.p] = ++k;
        return [new Date(x.t).toLocaleTimeString('fr-FR'), titreEtape(x.s), num[x.p], 'moment aimé', AIME, 'oui'];
      })));
    }
    sec.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-fil')) basculerFil();
      else if (b.hasAttribute('data-direct')) S.poserSeance({ filDirect: commun().filDirect !== true });
      else if (b.hasAttribute('data-reagir')) S.poserSeance({ reagir: commun().reagir === false });
      else if (b.hasAttribute('data-ranger')) S.poserSeance({ grand: null });
      else if (b.hasAttribute('data-tous')) tous = !tous;
      else if (b.hasAttribute('data-csv')) exporter();
      else if (b.hasAttribute('data-a')) {
        var id = b.closest('[data-id]').getAttribute('data-id'), a = b.getAttribute('data-a');
        var x = liste().filter(function (y) { return y.id === id; })[0]; if (!x) return;
        if (a === 'grand') R.montrerQuestion(x);
        else if (a === 'fait') R.traiter(x);
        else S.poserSeance(ajouter(a === 'ok' ? 'filOk' : 'filNon', x.id));
      }
      rendre();
    });
    rendre(); S.surChangement(rendre);
  }

  /* ======================= SIMULATION ======================= */
  var FAUX = ['Ça, je veux bien essayer', 'Et sans tablette, on fait comment ?', 'Les élèves doivent adorer', 'Combien de temps pour un cours ?',
    'J’ai un doute sur les erreurs', 'On peut avoir le lien ?', 'Et pour les langues ?', 'Bluffant', 'Il faut une charte',
    'Est-ce que c’est payant ?', 'Moi aussi j’ai une idée', 'Ça me fait un peu peur', 'Et à la maison, sans ordinateur ?', 'On se fait un atelier ?'];
  function simuler() {
    var k = 0, fait = false;
    function une(s) {
      var p = 'sim-' + ('00' + (1 + Math.floor(Math.random() * Math.max(1, S.simulation.n())))).slice(-3), v;
      if (Math.random() < 0.06) { var m = FAUX[Math.floor(Math.random() * FAUX.length)]; v = { t: 'm', m: m, q: /\?$/.test(m), s: s }; }
      else { var x = Math.random(); v = { t: 'e', e: EMOJIS[Math.floor(x * x * EMOJIS.length)], s: s }; }
      return { e: ETAPE, cle: 'r' + (++k), p: p, v: v };
    }
    function unAime(s) {
      return { e: ETAPE, cle: 'a-' + s, p: 'sim-' + ('00' + (1 + Math.floor(Math.random() * Math.max(1, S.simulation.n())))).slice(-3), v: { t: 'a', s: s } };
    }
    setInterval(function () {
      if (!S.simulation.locale()) { fait = false; return; }
      var e = S.etapeCourante(), s = e ? e.id : '', l = [], i, j, n, d = S.deroule, ic = d.indexOf(e);
      if (s && Math.random() < 0.25) l.push(unAime(s));
      if (!fait) { // arrivée en cours de route : les étapes d'avant ont eu leurs réactions
        fait = true;
        for (i = 0; i < ic; i++) for (j = 0; j < 25; j++) l.push(j % 4 ? une(d[i].id) : unAime(d[i].id));
      }
      if (Math.random() < 0.6) { n = 1 + Math.floor(Math.random() * 3); while (n--) l.push(une(s)); }
      if (l.length) S.simulation.poser(l);
    }, 1200);
  }

  function lancer() {
    if (S.role === 'participer') { tablette(); return; }
    if (S.role === 'projeter') projection();
    else if (S.role === 'conducteur') conducteur();
    simuler();
    document.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || !/^e$/i.test(e.key)) return;
      var x = e.target;
      if (x && (/^(INPUT|TEXTAREA|SELECT)$/.test(x.tagName) || x.isContentEditable)) return;
      e.preventDefault(); basculerFil();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lancer);
  else setTimeout(lancer, 0);
})(window);
