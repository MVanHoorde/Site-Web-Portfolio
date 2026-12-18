/* ============================================================
 *  telecommande.js — le conducteur réduit à l'essentiel, sur le
 *  téléphone de Loïc (telecommande.html).
 *
 *  Même rôle que index.html (Seance.demarrer('conducteur')). Le pilotage
 *  complet de l'étape est monté par le noyau dans #s-scene, au fond du
 *  volet « Tout ». Les grosses touches ne font que PRESSER ses boutons :
 *  aucune logique en double, une étape modifiée reste pilotable.
 *
 *  ETAPES[type](p, e, n) décrit une étape : p = le pilotage monté (DOM),
 *  e = l'état partagé de l'étape, n = l'étape. Rend
 *    { ecran, info, suite, touches: [{ t, d, el, large, teinte, part, cadre, mis,
 *      tiers, ligne, prive } | { titre } | '-'], alerte, detail }
 *  suite : ce que fera « Suivant » ; absente = l'étape suivante. titre : une
 *  ligne au-dessus des touches qui suivent. mis : pressée ou non, dit ici.
 *  detail : du HTML déjà échappé, pour Loïc seul, sous les touches.
 *
 *  « Suivant » ignore un double appui (ANTI ms). Pendant le quiz, il attend
 *  que la projection ait répondu (ATTENTE ms au plus) : l'ordre passe par la
 *  base, et un second appui sauterait une question.
 * ============================================================ */
(function () {
  'use strict';
  var S = window.Seance;
  if (!S) return;
  var P = S._page, esc = S.esc, ANTI = 450, ATTENTE = 5000;
  function $(id) { return document.getElementById(id); }
  var panneau = $('s-scene');
  function un(sel) { return panneau.querySelector(sel); }
  function tous(sel) { return Array.prototype.slice.call(panneau.querySelectorAll(sel)); }
  function texte(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function presse(el) { return !!el && el.getAttribute('aria-pressed') === 'true'; }
  function t(nom, sel, plus) {
    var el = typeof sel === 'string' ? un(sel) : sel;
    return el && !el.disabled && !el.hidden ? Object.assign({ t: nom, el: el }, plus) : null;
  }
  function suivanteDe(e) { var d = S.deroule, i = d.indexOf(e); return i >= 0 ? d[i + 1] : null; }
  function dansLOrdre(boutons, noms) { // la suite d'une série de vues : le bouton après celui qui est pressé
    var i = boutons.findIndex(presse);
    return i >= 0 && i + 1 < boutons.length ? (noms ? noms(boutons[i + 1]) : texte(boutons[i + 1])) : null;
  }
  function sansNumero(s) { return s.replace(/^\d+\s*[·.]\s*/, ''); }

  var ETAPES = {
    accueil: function () { return { ecran: 'Le QR code' }; },

    /* ce qui est à l'écran (l'amphi seul, les deux, les mots seuls), puis ce que
       montre l'amphi, puis ce que montrent les mots */
    meteo: function () {
      var B = function (id) { return un('.s-meteo-cond-btn[data-id="' + id + '"]'); };
      var ici = ['meteo', 'partage', 'nuage'].filter(function (x) { var b = B(x); return presse(b) || (b && b.classList.contains('s-meteo-cond-effectif')); })[0] || 'meteo';
      var suite = texte(un('.s-meteo-cond-suite')).replace(/^→\s*/, '');
      var l = [['🗺️ Amphi seul', 'meteo'], ['Amphi et mots', 'partage'], ['☁️ Mots seuls', 'nuage']].map(function (x) { return t(x[0], B(x[1]), { mis: ici === x[1], tiers: true }); });
      if (ici !== 'nuage') l.push({ titre: 'L’amphi' }, t('Par place', B('carte'), { tiers: true }), t('Regroupé', B('regrouper'), { tiers: true }), t('Bulletin', B('bulletin'), { tiers: true }));
      if (ici !== 'meteo') l.push({ titre: 'Les mots' }, t('Principaux', B('principaux'), { tiers: true }), t('Tous', B('tous'), { tiers: true }), t('Par thème', B('champs'), { tiers: true }));
      return { ecran: { meteo: 'L’amphi seul', partage: 'L’amphi et les mots', nuage: 'Les mots seuls' }[ici],
        suite: /^Étape suivante/i.test(suite) ? null : suite.replace(/, en plein écran/, ''), touches: l };
    },

    ouverture: function (p, e) {
      var C = window.SEANCE_OUVERTURE || { diapos: [] }, pos = texte(un('.s-ouv-cond-pos'));
      var m = /^Diapo (\d+) sur (\d+)/.exec(pos), k = m ? Number(m[1]) - 1 : 0, d = C.diapos[k] || {}, ap = /appui (\d+) sur (\d+)/.exec(pos);
      var nom = function (x) { return x ? (x.objectif ? (window.SEANCE_OBJECTIF || {}).titre : x.titre) : null; };
      var ouvert = tous('[data-ouvre]').filter(presse)[0], l = [];
      if (ouvert) {
        l.push(t('✕ Fermer', ouvert, { large: true, muet: true }));
        l.push(t(e.revele ? 'Cacher la réponse' : '💡 La réponse', '[data-revele]', { large: true, muet: true }));
        return { ecran: texte(ouvert.querySelector('b')), suite: 'Fermer', touches: l };
      }
      var ids = d.noeuds ? d.noeuds.map(function (x) { return 'm:' + x.cle; }).concat('-', C.panneaux.filter(function (x) { return x.maillon; }).map(function (x) { return x.id; }))
        : C.panneaux.filter(function (x) { return x.diapo === d.id; }).map(function (x) { return x.id; });
      ids.forEach(function (id) {
        if (id === '-') { l.push('-'); return; }
        var b = un('[data-ouvre="' + id + '"]');
        if (b) l.push(t(texte(b.querySelector('span')) + ' ' + texte(b.querySelector('b')), b));
      });
      return { ecran: nom(d), info: (k + 1) + ' / ' + C.diapos.length + (ap ? ' · temps ' + ap[1] + ' sur ' + ap[2] : ''),
        suite: ap && Number(ap[1]) < Number(ap[2]) ? 'La suite du schéma' : nom(C.diapos[k + 1]), touches: l };
    },

    diapason: function (p, e) {
      var dia = e.dia || {}, pas = e.pas || 'invite', secours = un('.s-dia-secours'), x = e.direct, phase = x ? x.phase : dia.phase;
      var mot = texte(un('.s-dia-msg')), bouee = un('[data-direct="secours"]');
      var suite = texte(tous('p').filter(function (x) { return /^Suivant →/.test(texte(x)); })[0]).replace(/^Suivant →\s*/, '');
      var q = x ? 'Question ' + (x.i + 1) + ' sur ' + x.n : dia.ecran === 'scene' && dia.idx != null && dia.phase !== 'accueil' ? 'Question ' + (dia.idx + 1) + (dia.total ? ' sur ' + dia.total : '') : '';
      return { ecran: { invite: 'L’invitation', finale: 'La finale', revele: 'C’était Diapason' }[pas] || q || 'Le quiz',
        info: (pas === 'jeu' && phase === 'question' ? 'Chrono en cours' : pas === 'jeu' && phase === 'correction' ? 'Correction' : '') + (x && pas === 'jeu' ? ' · quiz de secours' : ''),
        alerte: mot ? mot : x ? '' : secours ? texte(secours.querySelector('p')) + '. Regarde la tablette.' : window.SeanceBase && window.SeanceBase.transport && /[?&]base=1\b/.test(location.search) && dia.ecran === 'connexion' ? 'Tablette déconnectée : ouvre le tableau de bord dessus.' : '',
        suite: /^étape suivante/i.test(suite) ? null : suite.charAt(0).toUpperCase() + suite.slice(1),
        touches: [t('Quiz et classement', '[data-vue="moitie"]'), t('Quiz seul', '[data-vue="quiz"]'), t('🏆 Classement seul', '[data-vue="amphi"]')]
          .concat(pas === 'jeu' ? t('🏁 La finale', '[data-pas="finale"]') : null, '-',
            bouee ? t(texte(bouee), bouee, { large: true, muet: true, d: 'sans Diapason' }) : null,
            t('↩ Revenir à Diapason', '[data-direct="stop"]', { large: true, muet: true }),
            secours ? t('Passer sans jouer', secours.querySelector('[data-pas="revele"]'), { large: true, muet: true }) : null) };
    },

    mots: function (p, e) {
      var ouvert = tous('.s-mots-cond-mot').filter(presse)[0], vote = presse(tous('.s-mots-cond-vue')[0]);
      var l = tous('.s-mots-cond-mot').map(function (b) { var pct = texte(b.querySelector('.s-mots-cond-pct')); return t(texte(b.querySelector('.s-mots-cond-nom')), b, { d: pct === '–' ? '' : pct, teinte: b.getAttribute('data-teinte'), part: parseInt(pct, 10) || 0, cadre: b.classList.contains('s-mots-top') }); });
      if (ouvert) l.unshift(t('✕ Fermer la carte', ouvert, { large: true, muet: true }));
      return { ecran: ouvert ? texte(ouvert.querySelector('.s-mots-cond-nom')) : vote ? 'Le vote' : 'Le classement', info: texte(un('.s-mots-cond-n')),
        suite: ouvert ? 'Fermer la carte' : vote && S.reponses('mots', 'inconnus').length ? 'Le classement' : null, touches: l };
    },

    balade: function () {
      var M = { salle: '♥ Les cœurs', amphi: '🏟️ Par équipe', qui: 'Qui est là' }, mode = ['salle', 'amphi', 'qui'].filter(function (x) { return presse(un('[data-mode="' + x + '"]')); })[0];
      var ias = tous('[data-ia]'), ia = ias.filter(presse)[0], l = Object.keys(M).map(function (x) { return t(M[x], '[data-mode="' + x + '"]'); });
      if (ias[0]) l.push(t('🤖 Quelle IA ?', ia || ias[0]));
      if (ia) l.push('-'), ias.forEach(function (b) { l.push(t(texte(b), b)); });
      var coeurs = tous('p').map(texte).filter(function (x) { return /♥ sur/.test(x); })[0] || '', d = un('[data-detail]');
      return { detail: d ? d.innerHTML : '', ecran: mode ? M[mode].replace(/^\S+\s/, function (x) { return mode === 'qui' ? x : ''; }) : ia ? 'Quelle IA ?' : 'Une fiche', info: coeurs,
        suite: mode === 'salle' ? 'Par équipe' : mode === 'amphi' ? null : 'Retour aux cœurs', touches: l };
    },

    atelier: function (p, e) {
      var pret = texte(un('[data-q="pret"]')), et = texte(un('[data-q="etat"]')).split(' · ');
      return { ecran: e.ouvert ? 'L’atelier est ouvert' : e.bilan ? 'Le bilan' : 'Les trois chemins', info: et.slice(1, 3).join(' · '),
        alerte: /^⚠️/.test(pret) ? 'Claude ne répond pas : passe cette étape.' : '',
        suite: e.ouvert ? 'Fermer, montrer le bilan' : e.bilan ? null : 'Ouvrir l’atelier', touches: [] };
    },

    /* les vues, puis les questions reçues : une touche la met en grand à l'écran */
    retours: function (p, e) {
      var l = tous('[data-vues] [data-vue]').filter(function (b) { return !b.disabled; }), q = tous('[data-questions] [data-qid]');
      var ici = texte(l.filter(presse)[0]), touches = l.map(function (b) { return t(texte(b), b); });
      touches.push({ titre: q.length ? 'Questions reçues : touche, elle s’affiche en grand' : 'Aucune question reçue pour l’instant' });
      q.slice(0, 8).forEach(function (x) { touches.push(t('❓ ' + texte(x.querySelector('.s-reac-txt')), x.querySelector('[data-q="grand"]'), { ligne: true, prive: true })); });
      return { ecran: e.idee ? 'Une idée de la salle' : ici, info: /question/i.test(ici) ? 'L’écran invite à parler, et compte les questions écrites.' : '',
        // 👎 : seulement à la demande, jamais « la suite » d'une autre vue
        suite: e.idee ? 'Retirer l’idée' : dansLOrdre(l.filter(function (b) { return b.getAttribute('data-vue') !== 'non' || presse(b); })), touches: touches };
    },

    suite: function () {
      var l = tous('[data-i]'), n = texte(un('[data-rep]'));
      return { ecran: texte(l.filter(presse)[0]), info: /réponse/.test(n) ? n : 'Aucune réponse pour l’instant', suite: dansLOrdre(l), touches: l.map(function (b) { return t(texte(b), b); }) };
    },

    /* tout sur un écran : les sept vues, puis total ou moyenne */
    stats: function () {
      var N = ['⏱️ Temps passé', '👆 Touches', '🚪 Sorties', '😴 Silences', '👏 Réactions', '🧭 La morale', '🎯 L’objectif'];
      var l = tous('[data-vue]'), m = tous('[data-mode]'), touches = l.map(function (b, i) { return t(N[i] || texte(b), b); });
      if (m.length) touches.push({ titre: 'Les chiffres' }, t('Total', m[0]), t('Moyenne', m[1]));
      return { ecran: sansNumero(texte(l.filter(presse)[0])), info: m.length ? (presse(m[0]) ? 'Total de la salle' : 'Moyenne par tablette') : '',
        suite: dansLOrdre(l, function (b) { return sansNumero(texte(b)); }), touches: touches };
    },

    /* les totaux et les remarques : ici seulement, jamais à l'écran */
    avis: function () {
      var d = un('[data-detail]'), n = texte(un('.s-monavis-cond p b'));
      return { ecran: 'L’invitation, et le nombre d’avis', info: n + ' avis. La suite n’est que sur ton téléphone.', touches: [], detail: d ? d.innerHTML : '' };
    }
  };

  /* ---------- l'écran du téléphone ---------- */
  var touches = [], sigTouches = '', sigDetail = '', attente = null;
  function poser(id, v) { var el = $(id); if (el.textContent !== v) el.textContent = v; }
  function decrire() {
    var e = S.etapeCourante(); if (!e) return null;
    try { return (ETAPES[e.type] || function () { return {}; })(panneau, S.etatDe(e.id), e) || {}; }
    catch (err) { try { console.warn('[télécommande]', err); } catch (x) { /* rien */ } return {}; }
  }
  function rendre() {
    var e = S.etapeCourante(), d = decrire(); if (!e || !d) return;
    var i = S.deroule.indexOf(e), apres = suivanteDe(e), commun = S.etatDe('_seance'), qr = !!commun.qr && !commun.grand, grand = !!commun.grand || qr;
    poser('t-titre', e.titre || e.id);
    poser('t-ecran', qr ? 'Le QR code, en grand' : grand ? 'Une question de la salle' : d.ecran || e.titre || '');
    poser('t-info', grand ? '' : d.info || '');
    $('t-alerte').hidden = !d.alerte; poser('t-alerte', d.alerte || '');
    var change = !grand && !d.suite;
    poser('t-suite', qr ? 'Retirer le QR code' : grand ? 'Retirer la question' : d.suite || (apres ? apres.titre : 'C’est la fin'));
    $('t-suiv').classList.toggle('t-change', change && !!apres);
    $('t-suiv').disabled = change && !apres;
    touches = (d.touches || []).filter(Boolean);
    while (touches[touches.length - 1] === '-') touches.pop();
    var html = touches.map(function (x, n) {
      if (x === '-') return '<hr class="t-trait">';
      if (x.titre) return '<p class="t-sous">' + esc(x.titre) + '</p>';
      return '<button type="button" class="t-touche' + (x.large ? ' t-large' : '') + (x.tiers ? ' t-tiers' : '') + (x.ligne ? ' t-ligne' : '') + (x.teinte ? ' t-jauge' : '') + (x.cadre ? ' t-cadre' : '') + '"' + (x.teinte ? ' style="--teinte:' + x.teinte + ';--part:' + x.part + '%"' : '') + ' data-n="' + n + '"' + (x.muet ? '' : ' aria-pressed="' + (x.mis != null ? x.mis : !x.eteint && presse(x.el)) + '"') + '><span>' + esc(x.t) + '</span>' + (x.d ? '<small>' + esc(x.d) + '</small>' : '') + '</button>';
    }).join('');
    if (html !== sigTouches) { sigTouches = html; $('t-touches').innerHTML = html; }
    var detail = grand ? '' : d.detail || '';
    if (detail !== sigDetail) { sigDetail = detail; $('t-detail').innerHTML = detail; $('t-detail').hidden = !detail; }
    // plus de onze touches (le schéma, les mots) : tout se serre, pour tenir sans faire défiler
    document.body.classList.toggle('t-serre', touches.filter(function (x) { return x.el; }).length > 11);
    if (attente && (attente.sig !== signature() || Date.now() - attente.t > ATTENTE)) attente = null;
    $('t-suiv').classList.toggle('t-attend', !!attente);
    var R = window.SeanceReactions, nq = R ? R.enAttente().length : 0;
    poser('t-nq', String(nq)); $('t-nq').parentNode.classList.toggle('t-sonne', nq > 0);
    if (R) $('t-fil').setAttribute('aria-pressed', String(R.filAllume()));
    poser('t-tablettes', String(S.tablettes()));
    $('t-qr').setAttribute('aria-pressed', String(qr));
  }
  function signature() { var e = S.etapeCourante(), x = e ? S.etatDe(e.id) : {}; return (e && e.id) + JSON.stringify([x.pas, x.dia, x.simuQ, x.direct && [x.direct.i, x.direct.phase]]); }

  /* le temps : ce qui reste pour l'étape (Seance.temps, le même qu'à l'écran), et
     l'écart avec la fin prévue. Deux petites vibrations à deux minutes, trois à zéro. */
  function horloge(s) { s = Math.abs(s); return s > 5999 ? '—' : Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  var sonne = '';
  function minutesDebut() { var v = S.debutSeance().split(':'); return Number(v[0]) * 60 + Number(v[1]); }
  function chrono() {
    var e = S.etapeCourante(); if (!e) return;
    var T = S.temps(), avant = T.ecoule < 0, s = Math.max(0, T.ecoule), m = S.dureeDe(e), d = S.deroule, i = d.indexOf(e), prevu = 0, reste = 0, n = new Date();
    poser('t-chrono', avant ? horloge(T.ecoule) : !m ? horloge(s) : (T.reste < 0 && T.reste > -6000 ? '+' : '') + horloge(T.reste));
    $('t-chrono').classList.toggle('t-bientot', !!m && !avant && T.reste >= 0 && T.reste <= 120);
    document.querySelector('.t-tete').classList.toggle('t-fini', !!m && T.reste < 0);
    var seuil = !m || avant ? '' : T.reste <= 0 ? 'fin' : T.reste <= 120 ? 'bientot' : '', cle = e.id + T.debut + seuil;
    if (seuil && sonne !== cle && T.reste > -5) { try { if (navigator.vibrate) navigator.vibrate(seuil === 'fin' ? [250, 120, 250, 120, 250] : [200, 120, 200]); } catch (x) { /* iPhone : pas de vibration */ } }
    sonne = cle;
    d.forEach(function (x, k) { prevu += Number(x.duree) || 0; if (k > i) reste += S.dureeDe(x); });
    var la = n.getHours() * 60 + n.getMinutes() + n.getSeconds() / 60, debut = minutesDebut(), fin = debut + prevu;
    var ecart = Math.round(fin - (la + Math.max(0, m - s / 60) + reste)), enSeance = la >= debut - 5 && la <= fin + 45;
    poser('t-prevu', avant ? 'avant le début' : !m ? 'bonus' : T.reste < 0 ? 'dépassé' : 'reste, sur ' + m + ' min');
    var dit = enSeance && !avant && ecart <= -2 ? ' · <i>retard ' + (-ecart) + ' min</i>' : enSeance && !avant && ecart >= 2 ? ' · avance ' + ecart + ' min' : '';
    var num = (i + 1) + ' / ' + d.length + dit;
    if ($('t-num').innerHTML !== num) $('t-num').innerHTML = num;
    var b = $('t-barre'); b.style.width = (m ? Math.min(100, s / 60 / m * 100) : 0) + '%'; b.classList.toggle('t-depasse', m > 0 && s > m * 60);
  }

  /* ---------- les volets ---------- */
  function ouvrir(nom) {
    ['etapes', 'questions', 'tout'].forEach(function (x) { $('v-' + x).hidden = x !== nom; });
    if (nom === 'etapes') {
      var c = S.etapeCourante();
      $('t-liste').innerHTML = S.deroule.map(function (x, i) {
        return '<li><button type="button" data-aller="' + esc(x.id) + '"' + (c && c.id === x.id ? ' aria-current="step"' : '') + '><i>' + (i + 1) + '</i>' + esc(x.titre || x.id) + '</button></li>';
      }).join('');
    }
  }
  function vibrer() { try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { /* rien */ } }

  var dernier = 0;
  function bouger(sens) {
    if (Date.now() - dernier < ANTI || (sens > 0 && attente)) return;
    dernier = Date.now(); vibrer();
    var e = S.etapeCourante(), avant = signature();
    if (sens > 0) S.avancer(); else S.reculer();
    if (sens > 0 && e && e.type === 'diapason' && S.etatDe(e.id).pas === 'jeu' && signature() === avant) attente = { t: Date.now(), sig: avant };
    rendre(); chrono();
  }
  $('t-suiv').addEventListener('click', function () { bouger(1); });
  $('t-prec').addEventListener('click', function () { bouger(-1); });
  $('t-touches').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-n]'), x = b && touches[Number(b.getAttribute('data-n'))];
    if (!x || !x.el) return;
    vibrer(); x.el.click(); setTimeout(rendre, 0); setTimeout(rendre, 250);
  });
  // « J'ai perdu le lien » : le QR code par-dessus l'étape, à tout moment
  $('t-qr').addEventListener('click', function () { vibrer(); S.poserSeance(S.etatDe('_seance').qr ? { qr: null } : { qr: 1, grand: null }); rendre(); });
  $('t-fil').addEventListener('click', function () { if (window.SeanceReactions) { window.SeanceReactions.basculerFil(); rendre(); } });
  document.addEventListener('click', function (ev) {
    var v = ev.target.closest('[data-volet]'), a = ev.target.closest('[data-aller]');
    if (v) ouvrir(v.getAttribute('data-volet'));
    else if (a) { S.allerA(a.getAttribute('data-aller')); ouvrir(null); rendre(); }
    else if (ev.target.closest('[data-fermer]')) ouvrir(null);
  });

  /* ---------- le départ ----------
     Une salle qui a déjà servi (une répétition, la veille) ne repart pas d'elle-même
     à la première étape : on demande. Recharger la page en pleine séance ne demande
     rien. À la première étape, le minuteur part quand le téléphone s'ouvre. */
  var DEBUT = (/[?&]debut=(\d\d:\d\d)(?:&|$)/.exec(decodeURIComponent(location.search)) || [])[1], EN_BASE = /[?&]base=1(?:&|$)/.test(location.search);
  function poserDepart(neuf) {
    var x = {};
    if (DEBUT) x.debut = DEBUT;
    if (neuf) x.t0 = Date.now();
    if (DEBUT || neuf) S.poserSeance(x);
  }
  function recharge() { try { var n = performance.getEntriesByType('navigation')[0]; return !!n && n.type !== 'navigate'; } catch (e) { return false; } }
  function zero(b) {
    if (!b.hasAttribute('data-sur')) {         // deux appuis : des réponses vont disparaître
      var dit = b.innerHTML;
      b.setAttribute('data-sur', ''); b.innerHTML = 'Toucher encore : tout effacer<small>les réponses de cette salle</small>';
      setTimeout(function () { b.removeAttribute('data-sur'); b.innerHTML = dit; }, 5000);
      return;
    }
    $('t-depart').hidden = true; ouvrir(null);
    S.remettreAZero(); poserDepart(true); rendre(); chrono();
  }
  function demander() {
    var e = S.etapeCourante(), i = S.deroule.indexOf(e), n = S.tablettes();
    if (i <= 0) { if (!recharge()) poserDepart(true); return; }
    if (recharge()) return;
    $('t-depart-ou').textContent = 'Étape ' + (i + 1) + ' sur ' + S.deroule.length + ' : ' + (e.titre || e.id) + (n ? ' · ' + n + (n > 1 ? ' tablettes' : ' tablette') : '') + '.';
    // une répétition repart d'ordinaire de zéro ; une vraie séance se reprend
    document.querySelector('#t-depart ' + (DEBUT ? '[data-reprendre]' : '[data-zero]')).classList.add('t-d-abord');
    $('t-depart').hidden = false;
  }
  $('t-depart').addEventListener('click', function (ev) { if (ev.target.closest('[data-reprendre]')) $('t-depart').hidden = true; });
  document.addEventListener('click', function (ev) { var b = ev.target.closest('[data-zero]'); if (b) zero(b); });
  S.surRemiseAZero(function () { setTimeout(function () { poserDepart(false); }, 0); });

  P.etape = function () { attente = null; setTimeout(rendre, 0); chrono(); };
  P.demarrer = function () {
    poserDepart(false);
    var fois = 0, voir = setInterval(function () {          // en base : attendre de savoir où en est la salle
      var B = window.SeanceBase, su = !EN_BASE || (B && B.etat().synchro);
      if (!su && ++fois < 240) return;
      clearInterval(voir);
      if (su) setTimeout(demander, EN_BASE ? 600 : 0);
    }, 250);
    $('t-complet').href = 'index.html' + (location.search ? location.search + '&' : '?') + 'complet=1';
  };
  S.surChangement(rendre);
  setInterval(function () { rendre(); chrono(); }, 500);
  S.demarrer('conducteur');
  rendre(); chrono();
  window.SeanceTelecommande = { rendre: rendre, decrire: decrire };
})();
