/* ============================================================
 *  prof-tp-son.js — la page prof/tp-son.html (31/12/2026)
 *  ------------------------------------------------------------
 *  Noter le TP « Trois façons de produire un son » (ES 1re) :
 *  · pendant la séance, cinq critères par élève, iPad en main ;
 *  · ensuite, les comptes rendus, question par question.
 *  Barème : tp-son-bareme.js. Base : bdd/schema/072. Client : prof-api.js.
 *
 *  🔴 L'ENREGISTREMENT, LA RÈGLE À NE PAS DÉFAIRE
 *  Chaque geste est d'abord écrit dans une file d'attente locale, puis
 *  envoyé. La file ne porte que l'élève, le code et les points : ni nom,
 *  ni texte. Envoyer = relire la ligne de l'élève, y poser les seuls
 *  points touchés, la réécrire. Un point ne quitte la file que si la base
 *  a répondu : rechargement, Wi-Fi coupé, session expirée, rien ne se
 *  perd, et un deuxième onglet n'écrase pas ce qu'il n'a pas touché.
 *
 *  RGPD : les noms déchiffrés et la clé restent dans des variables. Le mot
 *  à l'élève aussi, jusqu'à son envoi : il peut contenir un prénom.
 * ============================================================ */
(function (global) {
  'use strict';
  var doc = global.document, A = global.ProfAPI, B = global.TP_SON, page = doc.getElementById('page');
  var TP = B.tp, CRIT = B.seance.criteres, P2 = B.obligatoire;
  var K = global.TPS_PREFIXE || 'tps-son';
  var CODES = [], IMAGES = [];
  Object.keys(B.postes).forEach(function (p) {
    B.postes[p].questions.forEach(function (q) { if (q.photo) IMAGES.push(q.code); else CODES.push(q.code); if (q.dessin) IMAGES.push(q.dessin); });
  });
  var SUR_CR = B.sur - B.seance.sur;

  var S = {
    moi: null, repris: false, classes: [], classe: null, vue: 'seance', jour: null, jourCorriger: '',
    eleves: [], seances: [], base: {}, brou: {}, ecrits: {}, images: {}, rendus: {},
    att: {}, memo: {}, acquis: {}, panne: null, coupe: false, luLe: null,
    cle: null, attendus: null, noms: {}, vus: {}, chiffresLus: {},
    cherche: '', groupe: {}, aide: {}, autres: false, copie: null, sig: '', cartes: []
  };

  /* ---------- petits outils ---------- */
  /* espaces insécables devant : ; ? ! et dans les guillemets */
  function fr(t) { return typeof t === 'string' ? t.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : t; }
  function el(tag, attrs) {
    var n = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var x = attrs[k]; if (x == null || x === false) return;
      if (k === 'text') n.textContent = fr(x); else if (k === 'class') n.className = x;
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), x); else n.setAttribute(k, x === true ? '' : x);
    });
    for (var i = 2; i < arguments.length; i++) if (arguments[i] != null) n.append(fr(arguments[i]));
    return n;
  }
  function bouton(texte, faire, attrs) {
    var a = { type: 'button', class: 'btn', onclick: faire };
    Object.keys(attrs || {}).forEach(function (k) { a[k] = attrs[k]; });
    return el('button', a, texte);
  }
  function mettre(n, t) { t = fr(t); if (n.textContent !== t) n.textContent = t; }
  function nb(x) { return String(Math.round(x * 100) / 100).replace('.', ','); }
  function pl(n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); }
  function arr(x) { return Math.round(x * 100) / 100; }
  function sansAccent(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  /* l'heure de la base : fermer « maintenant » ne dépend pas d'un iPad mal réglé */
  var decalage = 0;
  function maintenant() { return new Date((global.TPS_HORLOGE ? global.TPS_HORLOGE() : Date.now()) + decalage); }
  function jourParis(d) { return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); }
  function heure(iso) {
    var p = {}; new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date(iso)).forEach(function (x) { p[x.type] = x.value; });
    return +p.hour + ' h ' + p.minute;
  }
  function libelle(jour, court) { return new Date(jour + 'T12:00:00').toLocaleDateString('fr-FR', court ? { day: 'numeric', month: 'long' } : { weekday: 'long', day: 'numeric', month: 'long' }); }
  function quand(iso, jour) { var j = jourParis(new Date(iso)); return (j === jour ? '' : 'le ' + libelle(j, true) + ' ') + 'à ' + heure(iso); }

  var secours = {};       /* si le navigateur refuse d'écrire (navigation privée) */
  function lireLocal(k) { if (k in secours) return secours[k]; try { return JSON.parse(global.localStorage.getItem(k)); } catch (e) { return null; } }
  function ecrireLocal(k, x) {
    try { if (x == null) global.localStorage.removeItem(k); else global.localStorage.setItem(k, JSON.stringify(x)); delete secours[k]; }
    catch (e) { secours[k] = x; }
  }

  /* ---------- le réseau ---------- */
  function absent(e) { return e instanceof TypeError || /^DELAI$|Failed to fetch|Load failed|NetworkError|hors ligne/i.test((e && e.message) || ''); }
  function deconnecte(e) { return /SESSION/.test((e && e.message) || ''); }
  function direErreur(e) {
    var m = (e && e.message) || '';
    if (absent(e)) return 'Pas de réseau.';
    if (deconnecte(e)) return 'Ta session a expiré.';
    if (/PGRST20[25]|42P01|schema cache/.test(m)) return 'Les tables du TP ne sont pas encore en base : coller bdd/schema/072 dans le SQL Editor.';
    try { m = JSON.parse(m).message || m; } catch (x) {}
    return m || 'Erreur inconnue.';
  }
  function delai(p, ms) {
    return new Promise(function (ok, ko) {
      var t = global.setTimeout(function () { ko(new Error('DELAI')); }, ms);
      p.then(function (x) { global.clearTimeout(t); ok(x); }, function (e) { global.clearTimeout(t); ko(e); });
    });
  }
  /* prof-api.js efface la session (et les noms) si le jeton, qui dure une
     heure, doit se renouveler pendant une coupure. On vérifie donc d'abord
     que le réseau répond, par un appel qui n'engage rien. */
  function sonder() {
    var s = lireLocal('snt.prof');
    if (!A.public || !s || Date.now() < s.expires_at) return Promise.resolve();
    return delai(A.public('frise_ia_dates_classe', { p_code: '' }), 12000).catch(function (e) { if (absent(e)) throw e; });
  }
  function api(faire) {
    if (global.navigator.onLine === false) return Promise.reject(new TypeError('hors ligne'));
    return sonder().then(function () {
      if (S.repris) return null;
      return delai(A.reprendre(), 15000).then(function () { S.repris = true; S.moi = A.monId() || 'moi'; });
    }).then(function () { return delai(faire(), 15000); });
  }

  /* ============================================================
   *  1. La file d'attente
   *  { eleve_id: { s: {critère: {v, t}}, p: {question: {v, t}}, c: choix, n: version,
   *                j: jour de la séance, f: noté ce jour-là } }
   *  v = null : effacer ce point. t : marque du geste, pour ne retirer de
   *  la file que ce qui est vraiment parti.
   * ============================================================ */
  function cleAttente() { return K + '.attente.' + S.moi; }
  function lireAttente() { return lireLocal(cleAttente()) || {}; }
  var tours = 0;
  function marque() { return Date.now() + '-' + (++tours) + '-' + Math.random().toString(36).slice(2, 7); }
  function vide(o) { return !o || !Object.keys(o).length; }

  function noter(changes) {
    var a = lireAttente();
    changes.forEach(function (c) {
      var e = a[c.id] = a[c.id] || { s: {}, p: {} }, i = infos(c.id);
      e[c.genre][c.code] = { v: c.v, t: marque() };
      /* le jour affiché pendant la séance : noté aujourd'hui, l'élève est là aujourd'hui */
      if (c.genre === 's' && c.v != null && S.vue === 'seance' && !S.copie && S.jour) { e.j = S.jour; e.f = S.jour === jourParis(maintenant()); }
      e.c = i.choix; e.n = i.rendu ? i.rendu.version : null;
    });
    S.att = a; ecrireLocal(cleAttente(), a);
    var z = doc.getElementById('annonce'); if (z) z.hidden = true;      /* elle couvrirait des boutons */
    planifier(300); majAffichage();
  }
  /* le mot, « rendre », « relu » : en mémoire seulement */
  function memoriser(id, genre, x) { (S.memo[id] = S.memo[id] || {})[genre] = { v: x, t: marque() }; }

  function compter() {
    var n = 0;
    Object.keys(S.att).forEach(function (id) { n += Object.keys(S.att[id].s).length + Object.keys(S.att[id].p).length; });
    Object.keys(S.memo).forEach(function (id) { n += Object.keys(S.memo[id]).length; });
    return n;
  }

  function neuve(id) { return { eleve_id: id, tp: TP, seance: {}, points: {}, note: null, sur: B.sur, commentaire: null, version: null, jour: null, maj_le: null, rendu_le: null, renvoi_le: null }; }

  /* la ligne telle qu'elle sera : la base, plus ce qui attend */
  function fusion(id, base, a, m) {
    var r = Object.assign(neuve(id), base), i = infos(id);
    r.seance = Object.assign({}, r.seance); r.points = Object.assign({}, r.points);
    [['s', 'seance'], ['p', 'points']].forEach(function (g) {
      Object.keys((a && a[g[0]]) || {}).forEach(function (code) { var x = a[g[0]][code].v; if (x == null) delete r[g[1]][code]; else r[g[1]][code] = x; });
    });
    var choix = i.choix || (a && a.c) || null, version = i.rendu ? i.rendu.version : (a && a.n) || r.version;
    /* un seul jour de TP par élève : la base refuse un envoi pour un autre jour que celui-ci */
    r.jour = vide(r.seance) ? null : (a && a.f && a.j) || r.jour || (a && a.j) || i.jour || null;
    if (m && m.mot) r.commentaire = m.mot.v || null;
    if (m && m.rendre) r.rendu_le = m.rendre.v;
    if (m && m.renvoi) r.renvoi_le = m.renvoi.v;
    if ((a && !vide(a.p)) || (m && (m.mot || m.rendre || m.relu))) r.version = version;
    var b = bilan(r, choix);
    r.note = version && choix && (!b.manque || r.rendu_le) ? b.total : null;
    r.sur = B.sur;
    return r;
  }
  function ligne(id) { return fusion(id, S.base[id], S.att[id], S.memo[id]); }

  /* les sommes, pour les critères, le poste 2 et le poste choisi */
  function bilan(r, choix) {
    var b = { seance: 0, manqueSeance: 0, cr: 0, manqueCr: 0 };
    CRIT.forEach(function (c) { if (r.seance[c.code] == null) b.manqueSeance++; else b.seance += +r.seance[c.code]; });
    questions(choix).forEach(function (q) { if (r.points[q.code] == null) b.manqueCr++; else b.cr += +r.points[q.code]; });
    b.seance = arr(b.seance); b.cr = arr(b.cr); b.total = arr(b.seance + b.cr); b.manque = b.manqueSeance + b.manqueCr;
    return b;
  }
  function questions(choix) { return B.postes[P2].questions.concat(choix ? B.postes[choix].questions : []); }

  var minuteur = null, envoi = null, rates = 0;
  function planifier(ms) { global.clearTimeout(minuteur); minuteur = global.setTimeout(envoyer, ms); }
  function seul(faire) {
    /* deux onglets du même navigateur partagent la file : chacun son tour */
    return global.navigator.locks ? global.navigator.locks.request(K + '.envoi', faire) : faire();
  }
  function envoyer() {
    global.clearTimeout(minuteur);
    if (envoi) return envoi;
    S.att = lireAttente();
    if (!compter()) { if (S.panne && S.panne.genre !== 'session') S.panne = null; voyant(); return Promise.resolve(true); }
    envoi = seul(passer).then(function () { S.panne = null; S.coupe = false; rates = 0; return true; }, function (e) {
      S.panne = { genre: absent(e) ? 'reseau' : deconnecte(e) ? 'session' : 'refus', dit: direErreur(e) }; rates++;
      if (S.panne.genre === 'session') S.repris = false;
      return false;
    }).then(function (ok) {
      envoi = null;
      if (compter()) { if (ok) planifier(50); else if (S.panne.genre !== 'session') planifier(Math.min(20000, 2000 * Math.pow(2, rates - 1))); }
      majAffichage();
      return ok;
    });
    voyant();
    return envoi;
  }
  /* tout ce qui attend est-il parti ? */
  function vider() { return envoyer().then(function (ok) { return ok && compter() ? vider() : ok; }); }

  function passer() {
    var a = lireAttente(), m = {}, ids = Object.keys(a);
    Object.keys(S.memo).forEach(function (id) { m[id] = Object.assign({}, S.memo[id]); if (ids.indexOf(id) < 0) ids.push(id); });
    if (!ids.length) return Promise.resolve();
    return api(function () { return A.lire('tps_notes?select=*&tp=eq.' + TP + '&eleve_id=in.(' + ids.join(',') + ')'); }).then(function (l) {
      var par = {}, le = maintenant().toISOString(); l.forEach(function (x) { par[x.eleve_id] = x; });
      var lignes = ids.map(function (id) { var r = fusion(id, par[id], a[id], m[id]); r.maj_le = le; return r; });
      return api(function () { return A.ecrire('tps_notes', lignes, true); }).then(function () { solder(lignes, a, m); }, function (e) {
        if (absent(e) || deconnecte(e) || lignes.length === 1) throw e;
        /* une ligne refusée ne doit pas retenir les autres */
        var premiere = null, suite = Promise.resolve();
        lignes.forEach(function (x) {
          suite = suite.then(function () { return api(function () { return A.ecrire('tps_notes', x, true); }); })
            .then(function () { solder([x], a, m); }, function (y) { if (absent(y) || deconnecte(y)) throw y; premiere = premiere || y; });
        });
        return suite.then(function () { if (premiere) throw premiere; });
      });
    });
  }
  function solder(lignes, a, m) {
    var b = lireAttente();
    lignes.forEach(function (r) {
      var id = r.eleve_id;
      S.base[id] = r; S.acquis[id] = { le: Date.now(), ligne: r };
      ['s', 'p'].forEach(function (g) { Object.keys((a[id] && a[id][g]) || {}).forEach(function (c) { if (b[id] && b[id][g][c] && b[id][g][c].t === a[id][g][c].t) delete b[id][g][c]; }); });
      if (b[id] && vide(b[id].s) && vide(b[id].p)) delete b[id];
      Object.keys(m[id] || {}).forEach(function (g) { if (S.memo[id] && S.memo[id][g] && S.memo[id][g].t === m[id][g].t) delete S.memo[id][g]; });
      if (vide(S.memo[id])) delete S.memo[id];
    });
    S.att = b; ecrireLocal(cleAttente(), vide(b) ? null : b); garder();
  }

  /* ---------- le voyant : toujours l'état vrai ---------- */
  function etatVoyant() {
    var n = compter(), notes = n > 1 ? n + ' notes' : n + ' note';
    if (S.panne && S.panne.genre === 'session') return ['attente', n ? notes + ' en attente : reconnecte-toi' : 'Session expirée : reconnecte-toi'];
    if (!n) return S.coupe ? ['coupe', 'Tout est enregistré, réseau coupé'] : ['ok', 'Enregistré'];
    if (!S.panne) return ['cours', 'Enregistrement…'];
    if (S.panne.genre === 'reseau') return ['attente', notes + ' en attente de réseau'];
    return ['refus', notes + (n > 1 ? ' non enregistrées' : ' non enregistrée')];
  }
  function voyant() {
    var v = doc.getElementById('voyant'); if (!v) return;
    var e = etatVoyant();
    if (v.dataset.etat !== e[0]) v.dataset.etat = e[0];
    mettre(v.lastChild, e[1]);
    v.title = S.panne && compter() ? S.panne.dit + ' Touche pour réessayer.' : '';
  }
  function toucherVoyant() {
    if (S.panne && S.panne.genre === 'session') return reconnecter();
    if (S.panne && S.panne.genre === 'refus') annonce(S.panne.dit);
    if (compter()) envoyer(); else rafraichir();
  }

  /* ============================================================
   *  2. Lire la classe
   * ============================================================ */
  function index(l, cle) { var o = {}; l.forEach(function (x) { o[x[cle]] = x; }); return o; }
  function charger() {
    var depart = Date.now(), classe = S.classe;
    return api(function () {
      return Promise.all([
        A.lire('eleves_classes?select=eleves(id,pseudo,auth_id)&classe_id=eq.' + classe),
        A.lire('tps_seances?select=jour,ferme_le&tp=eq.' + TP + '&classe_id=eq.' + classe + '&order=jour.asc'),
        A.appeler('tps_mon_rendu', { p_tp: TP })
      ]);
    }).then(function (r) {
      decalage = 0; decalage = new Date(r[2].maintenant) - maintenant() || 0;
      var eleves = r[0].map(function (x) { return x.eleves; }).filter(Boolean);
      var ids = eleves.length ? '&eleve_id=in.(' + eleves.map(function (e) { return e.id; }).join(',') + ')' : '&eleve_id=is.null';
      return api(function () {
        return Promise.all([
          A.lire('tps_notes?select=*&tp=eq.' + TP + ids),
          A.lire('tps_rendus?select=id,eleve_id,version,jour,envoye_le,choix:contenu->>choix,paillasse:contenu->>paillasse&tp=eq.' + TP + ids + '&order=version.desc'),
          A.lire('progression?select=eleve_id,maj_le,seance:valeur->>seance,paillasse:valeur->>paillasse,choix:valeur->>choix&domaine=eq.cours&cle=eq.' + TP + ids),
          A.lire('reponses_libres?select=eleve_id,code_activite&code_activite=in.(' + CODES.join(',') + ')' + ids)
        ]);
      }).then(function (d) {
        if (classe !== S.classe) return;            /* une autre classe a été choisie entre-temps */
        S.eleves = eleves; S.seances = r[1];
        lireNotes(d[0], depart);
        S.rendus = {}; d[1].forEach(function (x) { (S.rendus[x.eleve_id] = S.rendus[x.eleve_id] || []).push(x); });
        S.brou = index(d[2], 'eleve_id');
        S.ecrits = {}; d[3].forEach(function (x) { (S.ecrits[x.eleve_id] = S.ecrits[x.eleve_id] || {})[x.code_activite] = 1; });
        S.coupe = false; S.luLe = Date.now();
        garder();
        return dechiffrer();
      });
    });
  }
  function lireNotes(l, depart) {
    var reprises = [], neuf = index(l, 'eleve_id');
    Object.keys(S.acquis).forEach(function (id) {
      var q = S.acquis[id], r = neuf[id];
      if (q.le >= depart) { neuf[id] = q.ligne; return; }        /* écrit pendant cette lecture */
      /* une écriture ancienne, bloquée par le réseau, arrivée après la nôtre */
      if (r && Date.now() - q.le < 120000 && new Date(r.maj_le) < new Date(q.ligne.maj_le)) {
        [['s', 'seance'], ['p', 'points']].forEach(function (g) {
          Object.keys(Object.assign({}, r[g[1]], q.ligne[g[1]])).forEach(function (c) {
            if (r[g[1]][c] !== q.ligne[g[1]][c]) reprises.push({ id: id, genre: g[0], code: c, v: q.ligne[g[1]][c] == null ? null : q.ligne[g[1]][c] });
          });
        });
      }
    });
    S.base = neuf;
    if (reprises.length) noter(reprises);
  }
  /* de quoi rouvrir la page sans réseau : pseudonymes et points, 12 h au plus */
  function garder() {
    var notes = {}; Object.keys(S.base).forEach(function (id) { notes[id] = Object.assign({}, S.base[id], { commentaire: null }); });
    ecrireLocal(K + '.classe', { le: Date.now(), moi: S.moi, classes: S.classes, classe: S.classe, eleves: S.eleves, seances: S.seances, base: notes, rendus: S.rendus, brou: S.brou, ecrits: S.ecrits, images: S.images });
  }
  function gardee() {
    var g = lireLocal(K + '.classe');
    if (g && Date.now() - g.le > 12 * 3600000) { ecrireLocal(K + '.classe', null); return null; }
    return g;
  }
  /* les images du brouillon n'existent que dans le stockage : une demande par
     élève, donc moins souvent, et seulement pour qui n'a pas rendu */
  function lireImages() {
    var file = S.eleves.filter(function (e) { return e.auth_id && !S.rendus[e.id] && S.brou[e.id]; });
    function suivant() {
      var e = file.shift(); if (!e) return Promise.resolve();
      return api(function () { return A.listerDepots(e.auth_id + '/' + B.sequence); }).then(function (l) {
        S.images[e.id] = {}; l.forEach(function (n) { S.images[e.id][n.replace(/\.jpg$/, '')] = 1; });
      }).then(suivant);
    }
    return Promise.all([suivant(), suivant(), suivant()]).then(function () { garder(); majAffichage(); }).catch(function () {});
  }
  var tournee = 0;
  function rafraichir() {
    if (S.lit || !S.classe) return Promise.resolve();
    S.lit = true;
    return charger().then(function () { if (tournee++ % 4 === 0) lireImages(); }, function (e) { if (absent(e)) S.coupe = true; else if (deconnecte(e)) { S.repris = false; S.panne = { genre: 'session', dit: direErreur(e) }; if (!S.demande) reconnecter(); } })
      .then(function () { S.lit = false; if (S.copie) voyant(); else repeindreListe(); });
  }

  /* ---------- ce qu'on sait d'un élève ---------- */
  /* un seul envoi par élève, sauf permission donnée depuis le dernier : elle sert une fois */
  function permis(id) { var d = S.rendus[id], r = ligne(id).renvoi_le; return !!(d && r && new Date(r) > new Date(d[0].envoye_le)); }
  function connu(j) { return S.seances.some(function (s) { return s.jour === j; }) ? j : null; }
  function choixDe(id) {
    var d = S.rendus[id], b = S.brou[id], c = (d && d[0].choix) || (b && b.choix);
    if (B.choix.indexOf(c) >= 0) return c;
    /* pas de choix lisible : le poste où il a déjà des points, ou des réponses */
    var pts = (S.base[id] && S.base[id].points) || {}, ec = S.ecrits[id] || {}, best = null, n = 0;
    B.choix.forEach(function (p) { var k = B.postes[p].questions.filter(function (q) { return pts[q.code] != null || ec[q.code]; }).length; if (k > n) { n = k; best = p; } });
    return best;
  }
  function infos(id) {
    var d = S.rendus[id], b = S.brou[id] || {}, r = d ? d[0] : null, choix = choixDe(id);
    var ec = S.ecrits[id] || {}, im = S.images[id] || {}, q = questions(choix);
    return { rendu: r, envois: d ? d.length : 0, choix: choix, jour: (S.base[id] && S.base[id].jour) || (r ? r.jour : connu(b.seance)), paillasse: String((r && r.paillasse) || b.paillasse || '').trim() || null,
      faits: q.filter(function (x) { return x.photo ? im[x.code] : ec[x.code]; }).length, sur: choix ? q.length : null };
  }
  function seanceDe(jour) { return S.seances.filter(function (s) { return s.jour === jour; })[0] || null; }
  function etatJour(jour) {
    var s = seanceDe(jour), m = maintenant(), j = jourParis(m);
    if (!s) return 'inconnu';
    /* une minute de marge : l'heure de la base n'est connue qu'à une seconde près */
    if (s.ferme_le ? m - new Date(s.ferme_le) > -60000 : j > jour) return 'ferme';
    return j < jour ? 'avant' : 'ouvert';
  }
  function nom(id) {
    var e = S.eleves.filter(function (x) { return x.id === id; })[0]; if (!e) return '';
    var n = A.nomDe(e.pseudo);
    if (n && n !== e.pseudo) { S.vus[id] = n; return n; }
    if (S.vus[id]) return S.vus[id];
    n = S.noms[id]; return n ? n.nom + ' ' + n.prenom : e.pseudo;
  }
  function pseudo(id) { var e = S.eleves.filter(function (x) { return x.id === id; })[0]; return e ? e.pseudo : ''; }
  function tries(ids) { return ids.sort(function (a, b) { return nom(a).localeCompare(nom(b), 'fr', { numeric: true, sensitivity: 'base' }); }); }

  /* ============================================================
   *  3. Les noms et les réponses attendues, en mémoire seulement
   * ============================================================ */
  function ouvrirFichiers(liste) {
    return Promise.all(Array.prototype.map.call(liste, function (f) {
      return f.text().then(function (t) {
        var d; try { d = JSON.parse(t); } catch (e) { throw new Error('« ' + f.name + ' » n’est pas un fichier de clé ni de corrigés.'); }
        var fait = [];
        if (d.attendus && (d.tp === TP || d.attendus[TP])) { S.attendus = d.tp === TP ? d.attendus : d.attendus[TP]; fait.push('corriges'); }
        if (!d.cle_privee) { if (!fait.length) throw new Error('« ' + f.name + ' » : ni clé, ni corrigés de ce TP.'); return fait; }
        var j = {}; ['kty', 'n', 'e', 'd', 'p', 'q', 'dp', 'dq', 'qi'].forEach(function (k) { j[k] = d.cle_privee[k]; });
        /* non extractable : même cette page ne peut plus la ressortir */
        return global.crypto.subtle.importKey('jwk', j, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['decrypt'])
          .then(function (k) { S.cle = k; S.chiffresLus = {}; return dechiffrer(); }, function () { throw new Error('« ' + f.name + ' » : clé illisible.'); });
      });
    }));
  }
  function octets(t) { return Uint8Array.from(global.atob(t), function (c) { return c.charCodeAt(0); }); }
  function ouvrirNom(c) {
    var p = String(c || '').split('.'), sub = global.crypto.subtle;
    if (p.length !== 4 || p[0] !== 'h1') return Promise.resolve(null);
    return Promise.resolve().then(function () { return sub.decrypt({ name: 'RSA-OAEP' }, S.cle, octets(p[1])); })
      .then(function (k) { return sub.importKey('raw', k, 'AES-GCM', false, ['decrypt']); })
      .then(function (k) { return sub.decrypt({ name: 'AES-GCM', iv: octets(p[2]) }, k, octets(p[3])); })
      .then(function (b) { var n = JSON.parse(new TextDecoder().decode(b)); return { nom: String(n.n || ''), prenom: String(n.p || ''), avec: n.avec ? String(n.avec) : '' }; })
      .catch(function () { return null; });
  }
  function dechiffrer() {
    if (!S.cle) return Promise.resolve();
    /* seulement ceux dont l'envoi ou le brouillon a changé depuis la dernière fois */
    var aLire = S.eleves.filter(function (e) {
      var i = infos(e.id), b = S.brou[e.id], sig = i.rendu ? 'r' + i.rendu.version : b ? 'b' + b.maj_le : '';
      if (!sig || S.chiffresLus[e.id] === sig || (S.noms[e.id] && sig[0] === 'b')) return false;
      e._sig = sig; return true;
    });
    if (!aLire.length) return Promise.resolve();
    var ids = '&eleve_id=in.(' + aLire.map(function (e) { return e.id; }).join(',') + ')';
    return api(function () {
      return Promise.all([
        A.lire('tps_rendus?select=eleve_id,version,nom_chiffre&tp=eq.' + TP + ids + '&order=version.asc'),
        A.lire('progression?select=eleve_id,c:valeur->id->>c&domaine=eq.cours&cle=eq.' + TP + ids)
      ]);
    }).then(function (r) {
      var c = {}; r[1].forEach(function (x) { c[x.eleve_id] = x.c; }); r[0].forEach(function (x) { c[x.eleve_id] = x.nom_chiffre; });
      return Promise.all(aLire.map(function (e) { return ouvrirNom(c[e.id]).then(function (n) { S.chiffresLus[e.id] = e._sig; if (n) S.noms[e.id] = n; }); }));
    }, function () { /* pas de réseau : au prochain passage */ });
  }

  /* un corrigé : du texte, quelques balises, et les fractions empilées. Le document inerte de
     DOMParser n'exécute rien et ne charge rien. */
  function assainir(html) {
    var z = el('div', { class: 'attendu-texte' }), OK = { B: 'b', STRONG: 'b', SUB: 'sub', SUP: 'sup', UL: 'ul', LI: 'li' };
    (function copier(de, vers) {
      Array.prototype.forEach.call(de.childNodes, function (n) {
        if (n.nodeType === 3) { vers.append(n.nodeValue); return; }
        if (n.nodeType !== 1 || /^(SCRIPT|STYLE|IFRAME|OBJECT|SVG|MATH|TEMPLATE)$/i.test(n.nodeName)) return;
        if (n.nodeName === 'BR') { vers.append(el('br')); return; }
        var c = OK[n.nodeName];
        if (c) { var k = el(c); vers.append(k); copier(n, k); return; }
        if (n.nodeName === 'SPAN' && n.classList.contains('frac') && n.children.length === 2) {
          var fr = el('span', { class: 'frac' }), haut = el('span'), bas = el('span');
          copier(n.children[0], haut); copier(n.children[1], bas); fr.append(haut, bas); vers.append(fr); return;
        }
        copier(n, vers); if (/^(P|DIV|TR|H[1-6])$/.test(n.nodeName)) vers.append(el('br'));
      });
    })(new global.DOMParser().parseFromString(String(html), 'text/html').body, z);
    return z;
  }

  /* la réponse de l'élève : son texte exact, où (a)/(b) s'affiche empilé,
     comme sur sa page (es-tp.js) */
  var FRAC = /\(([^()]{1,60})\)\s*\/\s*\(([^()]{1,60})\)/g;
  function empiler(z, t) {
    var m, i = 0; FRAC.lastIndex = 0;
    while ((m = FRAC.exec(t))) { z.append(t.slice(i, m.index), el('span', { class: 'frac' }, el('span', { text: m[1] }), el('span', { text: m[2] }))); i = m.index + m[0].length; }
    z.append(t.slice(i)); return z;
  }

  /* ============================================================
   *  4. Fenêtres et annonces
   * ============================================================ */
  function fenetre(titre, corps, actions) {
    var d = el('dialog', { class: 'fenetre' });
    function fermer() { d.close(); d.remove(); }
    var pied = el('div', { class: 'fenetre-pied' });
    (actions || []).forEach(function (a) { pied.append(bouton(a.texte, function () { if (a.faire) a.faire(fermer); else fermer(); }, { class: 'btn' + (a.fort ? ' fort' : '') + (a.danger ? ' danger' : '') })); });
    d.append(el('h2', { text: titre }), corps, pied);
    d.addEventListener('cancel', function () { global.setTimeout(function () { d.remove(); }, 0); });
    doc.body.append(d); d.showModal();
    return { fermer: fermer, noeud: d };
  }
  function demander(titre, corps, oui, danger) {
    return new Promise(function (ok) {
      var f = fenetre(titre, typeof corps === 'string' ? el('p', { text: corps }) : corps, [
        { texte: 'Annuler', faire: function (x) { x(); ok(false); } }, { texte: oui, fort: !danger, danger: danger, faire: function (x) { x(); ok(true); } }]);
      f.noeud.addEventListener('cancel', function () { ok(false); });
    });
  }
  var finAnnonce = null;
  function annonce(texte, action, faire) {
    var z = doc.getElementById('annonce');
    if (!z) { z = el('div', { id: 'annonce', role: 'status' }); doc.body.append(z); }
    z.textContent = ''; z.append(el('span', { text: texte }));
    if (action) z.append(bouton(action, function () { z.hidden = true; faire(); }, { class: 'btn clair' }));
    z.hidden = false; global.clearTimeout(finAnnonce);
    finAnnonce = global.setTimeout(function () { z.hidden = true; }, action ? 9000 : 6000);
  }

  /* ---------- connexion ---------- */
  function formulaire(erreur, apres) {
    var mail = el('input', { type: 'email', id: 'mail', autocomplete: 'username', required: true });
    var mdp = el('input', { type: 'password', id: 'mdp', autocomplete: 'current-password', required: true });
    var dire = el('p', { class: 'dire', role: 'alert', text: erreur || '' }), go = el('button', { class: 'btn fort' }, 'Se connecter');
    var f = el('form', { class: 'porte' }, el('label', { for: 'mail' }, 'Adresse', mail), el('label', { for: 'mdp' }, 'Mot de passe', mdp), go, dire);
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); dire.textContent = 'Un instant…'; go.disabled = true;
      A.connexion(mail.value, mdp.value).then(function () { S.repris = true; S.moi = A.monId() || 'moi'; S.panne = null; S.demande = false; apres(); }).catch(function (e) {
        go.disabled = false;
        dire.textContent = absent(e) ? 'Pas de réseau : réessaie dans un instant.' : e.message === 'PAS_ENSEIGNANT' ? 'Ce compte n’est pas un compte enseignant.' : 'Adresse ou mot de passe refusé.';
      });
    });
    return f;
  }
  function porte(erreur) {
    var n = 0;
    try { Object.keys(global.localStorage).forEach(function (k) { if (k.indexOf(K + '.attente.') === 0) { var a = lireLocal(k) || {}; Object.keys(a).forEach(function (id) { n += Object.keys(a[id].s).length + Object.keys(a[id].p).length; }); } }); } catch (e) {}
    page.textContent = '';
    page.append(el('div', { class: 'porte-zone' }, el('h2', { text: 'Espace du professeur' }),
      n ? el('p', { class: 'avis', text: pl(n, 'note') + (n > 1 ? ' attendent' : ' attend') + ' sur cet appareil. Elles partiront dès que tu seras reconnecté.' }) : null, formulaire(erreur, entrer)));
  }
  function reconnecter() {
    if (doc.querySelector('dialog.fenetre')) return;
    S.demande = true;          /* proposé une fois ; ensuite, par le voyant */
    var z = el('div', {}, el('p', { text: 'Ta session a expiré. Tes notes sont gardées ici et partiront après la connexion.' })), f;
    z.append(formulaire('', function () { f.fermer(); envoyer().then(rafraichir); }));
    f = fenetre('Reconnecte-toi', z, [{ texte: 'Plus tard' }]);
  }

  /* ============================================================
   *  5. Entrer
   * ============================================================ */
  function vueGardee() { return lireLocal(K + '.vue') || {}; }
  function garderVue() { ecrireLocal(K + '.vue', { classe: S.classe, jour: S.jour, vue: S.vue }); }
  function entrer() {
    page.textContent = 'Chargement…';
    return api(function () { return A.lire('classes?select=id,code,libelle,actif,espace&espace=eq.es1&order=code.asc'); }).then(function (l) {
      S.classes = l.filter(function (c) { return c.actif !== false; });
      if (!S.classes.length) { page.textContent = 'Aucune classe d’enseignement scientifique de 1re n’est rattachée à ce compte.'; return null; }
      var g = vueGardee();
      S.classe = S.classes.some(function (c) { return c.id === g.classe; }) ? g.classe : S.classes[0].id;
      S.vue = g.vue || S.vue;
      return charger().then(function () { choisirJour(g.jour); peindre(); lireImages(); tournee = 1; envoyer(); });
    }).catch(function (e) { if (absent(e) && horsLigne()) return; if (deconnecte(e)) return porte(''); impasse(e); });
  }
  function impasse(e) {
    page.textContent = '';
    page.append(el('p', { class: 'alerte', role: 'alert', text: direErreur(e) }), bouton('Réessayer', demarrer, { class: 'btn fort' }));
  }
  /* la page rouverte sans réseau : la dernière classe lue, et on continue */
  function horsLigne() {
    var g = gardee(); if (!g || !g.eleves) return false;
    ['moi', 'classes', 'classe', 'eleves', 'seances', 'base', 'rendus', 'brou', 'ecrits', 'images'].forEach(function (k) { S[k] = g[k]; });
    var v = vueGardee(); S.vue = v.vue || 'seance'; S.coupe = true; S.luLe = g.le;
    S.att = lireAttente(); if (compter()) S.panne = { genre: 'reseau', dit: 'Pas de réseau.' };
    choisirJour(v.jour); peindre(); planifier(3000);
    return true;
  }
  /* aujourd'hui s'il y a TP ; sinon le jour déjà regardé, le prochain, le dernier */
  function choisirJour(garde) {
    var j = jourParis(maintenant()), l = S.seances.map(function (s) { return s.jour; });
    S.jour = l.indexOf(j) >= 0 ? j : l.indexOf(garde) >= 0 ? garde : l.filter(function (x) { return x > j; })[0] || l[l.length - 1] || null;
  }
  function demarrer() {
    page.textContent = 'Connexion…';
    if (lireLocal('snt.prof') === null && !global.TPS_PREFIXE) return porte('');
    api(function () { return Promise.resolve(); }).then(entrer, function (e) {
      if (absent(e)) { if (!horsLigne()) impasse(e); return; }
      porte(e.message === 'PAS_ENSEIGNANT' ? 'Ce compte n’est pas un compte enseignant.' : '');
    });
  }

  /* ============================================================
   *  6. L'écran commun
   * ============================================================ */
  function peindre() {
    S.copie = null; S.cartes = []; S.sig = '';
    garderVue();
    page.textContent = '';
    var liste = el('div', { id: 'liste' });
    page.append(reglages(), barre(), liste);
    repeindreListe();
  }
  function choisirVue(v) { return function () { S.vue = v; S.cherche = ''; peindre(); }; }
  function barre() {
    var b = el('div', { class: 'barre' }, el('div', { class: 'onglets', role: 'group', 'aria-label': 'Vue' },
      bouton('Pendant la séance', choisirVue('seance'), { class: 'onglet', 'aria-pressed': String(S.vue === 'seance') }),
      bouton('Corriger', choisirVue('corriger'), { class: 'onglet', 'aria-pressed': String(S.vue === 'corriger') })));
    var ch = el('input', { type: 'search', id: 'cherche', placeholder: 'Chercher un élève', 'aria-label': 'Chercher un élève', autocomplete: 'off', oninput: function () { S.cherche = ch.value; repeindreListe(true); } });
    ch.value = S.cherche;
    b.append(el('div', { id: 'sauts', class: 'sauts' }), ch, boutonVoyant());
    return b;
  }
  function boutonVoyant() { return el('button', { type: 'button', id: 'voyant', class: 'voyant', 'data-etat': 'ok', onclick: toucherVoyant }, el('span', { class: 'point', 'aria-hidden': 'true' }), el('span', { role: 'status' })); }

  function reglages() {
    var z = el('div', { class: 'reglages' });
    var cl = el('select', { id: 'ch-classe', onchange: function () { S.classe = cl.value; S.base = {}; S.acquis = {}; page.textContent = 'Chargement…'; charger().then(function () { choisirJour(); peindre(); lireImages(); }).catch(impasse); } });
    S.classes.forEach(function (c) { cl.append(el('option', { value: c.id, text: c.libelle })); }); cl.value = S.classe;
    var jo = el('select', { id: 'ch-jour', onchange: function () { if (S.vue === 'seance') S.jour = jo.value; else S.jourCorriger = jo.value; peindre(); } });
    if (S.vue === 'corriger') jo.append(el('option', { value: '', text: 'Tous les jours' }));
    S.seances.forEach(function (s) { jo.append(el('option', { value: s.jour, text: libelle(s.jour) })); });
    if (!S.seances.length && S.vue === 'seance') jo.append(el('option', { value: '', text: 'aucun jour prévu' }));
    jo.value = (S.vue === 'seance' ? S.jour : S.jourCorriger) || '';
    z.append(el('label', { for: 'ch-classe' }, 'Classe', cl), el('label', { for: 'ch-jour' }, 'Jour', jo), bouton('Jours de TP', gererJours));
    var fic = el('input', { type: 'file', id: 'fic-noms', accept: '.json,application/json', multiple: true, class: 'sr', tabindex: '-1', 'aria-hidden': 'true', onchange: function () {
      if (!fic.files.length) return;
      ouvrirFichiers(fic.files).then(function () { peindre(); annonce(S.cle && S.attendus ? 'Noms et réponses attendues ouverts, dans cet onglet seulement.' : S.cle ? 'Noms ouverts, dans cet onglet seulement.' : 'Réponses attendues ouvertes, dans cet onglet seulement.'); })
        .catch(function (e) { annonce(direErreur(e)); });
      fic.value = '';
    } });
    var table = A.nomsCharges() > 0;
    var manque = S.cle || table ? (S.attendus ? null : 'Ouvrir les corrigés') : S.attendus ? 'Ouvrir les noms' : 'Ouvrir les noms et les corrigés';
    z.append(fic);
    if (manque) z.append(bouton(manque, function () { fic.click(); }, { id: 'ouvrir-noms', class: 'btn' + (S.cle || table ? '' : ' fort') }));
    if (S.cle || S.attendus) z.append(bouton(S.cle ? 'Refermer les noms' : 'Refermer les corrigés', function () { S.cle = null; S.noms = {}; S.vus = {}; S.chiffresLus = {}; S.attendus = null; peindre(); }, { title: 'Oublie les noms et les corrigés ouverts dans cet onglet' }));
    return z;
  }

  function gererJours() {
    var dire = el('p', { class: 'dire', role: 'alert' }), liste = el('ul', { class: 'jours' }), f;
    function utilise(j) { return S.eleves.some(function (e) { return infos(e.id).jour === j; }); }
    function lister() {
      liste.textContent = '';
      if (!S.seances.length) liste.append(el('li', { text: 'Aucun jour pour cette classe.' }));
      S.seances.forEach(function (s) {
        liste.append(el('li', {}, el('span', { text: libelle(s.jour) + ' ' + s.jour.slice(0, 4) }), utilise(s.jour) ? el('span', { class: 'discret', text: 'choisi par des élèves' }) : bouton('Retirer', function () {
          api(function () { return A.supprimer('tps_seances?classe_id=eq.' + S.classe + '&tp=eq.' + TP + '&jour=eq.' + s.jour); })
            .then(function () { S.seances = S.seances.filter(function (x) { return x !== s; }); if (S.jour === s.jour) choisirJour(); lister(); }).catch(function (e) { dire.textContent = direErreur(e); });
        })));
      });
    }
    var date = el('input', { type: 'date', id: 'nv-jour' });
    function ajouter() {
      var j = date.value;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(j)) { dire.textContent = 'Choisis une date.'; return; }
      if (seanceDe(j)) { dire.textContent = 'Ce jour est déjà dans la liste.'; return; }
      dire.textContent = 'Un instant…';
      api(function () { return A.ecrire('tps_seances', { classe_id: S.classe, tp: TP, jour: j }, true); }).then(function () {
        S.seances = S.seances.concat({ jour: j, ferme_le: null }).sort(function (a, b) { return a.jour < b.jour ? -1 : 1; });
        dire.textContent = ''; date.value = ''; S.jour = j; lister();
      }).catch(function (e) { dire.textContent = 'Jour non ajouté. ' + direErreur(e); });
    }
    lister();
    f = fenetre('Jours de TP', el('div', {}, el('p', { text: 'Les élèves ne peuvent rendre leur TP que ces jours-là. Les envois se ferment à minuit, ou plus tôt si tu les fermes.' }), liste,
      el('div', { class: 'ligne' }, el('label', { for: 'nv-jour' }, 'Ajouter un jour', date), bouton('Ajouter', ajouter, { class: 'btn fort' })), dire), [{ texte: 'Fermer', faire: function (x) { x(); peindre(); } }]);
    f.noeud.addEventListener('cancel', function () { peindre(); });
  }

  /* ============================================================
   *  7. Pendant la séance
   * ============================================================ */
  function repartir() {
    var g = {}, placer = [], autres = [], q = sansAccent(S.cherche).trim();
    S.eleves.forEach(function (e) {
      var i = infos(e.id);
      if (q) { if (sansAccent(nom(e.id) + ' ' + e.pseudo).indexOf(q) < 0) return; }
      else if (i.jour && i.jour !== S.jour) { autres.push(e.id); return; }
      if (i.jour && i.paillasse && (q || i.jour === S.jour)) (g[i.paillasse] = g[i.paillasse] || []).push(e.id); else placer.push(e.id);
    });
    var l = Object.keys(g).sort(function (a, b) { return a.localeCompare(b, 'fr', { numeric: true }); }).map(function (p) { return { p: p, ids: tries(g[p]) }; });
    if (placer.length) l.push({ p: null, ids: tries(placer) });
    return { groupes: l, autres: tries(autres), cherche: !!q };
  }
  function repeindreListe(force) {
    var z = doc.getElementById('liste'); if (!z) return;
    if (S.vue === 'corriger') { z.textContent = ''; z.append(tableau()); voyant(); return; }
    var r = repartir(), sig = JSON.stringify([r, S.jour, S.autres, !!S.cle]);
    if (sig === S.sig && !force) { majAffichage(); return; }
    /* la carte sous les yeux ne bouge pas si un élève change de paillasse */
    var repere = null;
    if (S.sig && !force) Array.prototype.some.call(z.querySelectorAll('.carte'), function (c) { var h = c.getBoundingClientRect(); if (h.bottom < 130) return false; repere = { id: c.id, y: h.top }; return true; });
    S.sig = sig; S.cartes = [];
    z.textContent = '';
    if (!r.cherche) z.append(envois());
    if (!S.eleves.length) z.append(el('p', { class: 'vide', text: 'Aucun élève n’est inscrit dans cette classe pour l’instant.' }));
    r.groupes.forEach(function (g) { z.append(paillasse(g)); });
    if (r.cherche && !r.groupes.length) z.append(el('p', { class: 'vide', text: 'Aucun élève ne correspond à « ' + S.cherche.trim() + ' ».' }));
    if (r.autres.length) z.append(autreJour(r.autres));
    sauts(r.cherche ? [] : r.groupes);
    majAffichage();
    var c = repere && doc.getElementById(repere.id);
    if (c) global.scrollBy(0, c.getBoundingClientRect().top - repere.y);
  }
  function sauts(groupes) {
    var s = doc.getElementById('sauts'); if (!s) return;
    s.textContent = '';
    if (groupes.length < 2) return;
    s.append(el('span', { class: 'sauts-titre', text: 'Paillasse' }));
    groupes.forEach(function (g) {
      var b = bouton(g.p || 'À placer', function () { doc.getElementById('p-' + (g.p || 'placer')).scrollIntoView({ block: 'start' }); }, { class: 'saut', 'aria-label': g.p ? 'Aller à la paillasse ' + g.p : 'Aller aux élèves à placer' });
      s.append(b);
      S.cartes.push(function () { b.classList.toggle('fait', g.ids.every(function (id) { return !bilan(ligne(id), null).manqueSeance; })); });
    });
  }
  function majAffichage() { S.cartes.forEach(function (f) { f(); }); voyant(); }

  /* ---------- l'état des envois du jour ---------- */
  function envois() {
    var z = el('section', { class: 'envois', 'aria-label': 'Envois du jour' }), avant = '';
    S.cartes.push(function () {
      var e = etatJour(S.jour), s = seanceDe(S.jour), du = [], sans = [], rendus = 0;
      S.eleves.forEach(function (x) { var i = infos(x.id); if (i.rendu) { if (i.jour === S.jour) rendus++; } else if (i.jour === S.jour) du.push(x.id); else if (!i.jour) sans.push(x.id); });
      tries(du); tries(sans);
      var sig = JSON.stringify([e, s, du.map(nom), sans.map(nom), rendus]); if (sig === avant) return; avant = sig;
      z.textContent = ''; z.dataset.etat = e;
      var total = rendus + du.length;
      if (e === 'inconnu') { z.append(el('p', { text: 'Aucun jour de TP pour cette classe.' }), bouton('Ajouter un jour', gererJours, { class: 'btn fort' })); return; }
      if (e === 'avant') { z.append(el('p', {}, el('b', { text: 'Pas encore ouvert.' }), ' Les élèves pourront rendre le ' + libelle(S.jour) + '. ' + (total ? pl(total, 'élève') + (total > 1 ? ' ont' : ' a') + ' déjà choisi ce jour.' : ''))); return; }
      if (e === 'ouvert') {
        z.append(el('p', {}, el('b', { text: 'Envois ouverts' }), ' jusqu’à ' + (s.ferme_le ? quand(s.ferme_le, S.jour).replace(/^à /, '') : 'minuit') + '. ' + (total ? rendus + (rendus > 1 ? ' rendus' : ' rendu') + ' sur ' + pl(total, 'élève') + '.' : '')),
          bouton('Fermer les envois maintenant', function () { fermer(du); }, { id: 'fermer', class: 'btn danger' }));
        return;
      }
      z.append(el('p', {}, el('b', { text: 'Envois fermés' }), (s.ferme_le ? ' depuis ' + quand(s.ferme_le, S.jour).replace(/^à /, '') : ' depuis minuit') + '. ' + (total ? rendus + (rendus > 1 ? ' rendus' : ' rendu') + ' sur ' + pl(total, 'élève') + '.' : '')), bouton('Rouvrir', rouvrir, { id: 'rouvrir' }));
      if (du.length) z.append(el('div', { class: 'remplacement' }, el('h3', { text: 'Pas rendu : évaluation de remplacement' }), noms(du)));
      if (sans.length) z.append(el('div', { class: 'remplacement doute' }, el('h3', { text: 'Aucun jour choisi : absent, ou pas connecté' }), noms(sans)));
    });
    return z;
  }
  function noms(ids) { var u = el('ul', { class: 'liste-noms' }); ids.forEach(function (id) { u.append(el('li', { text: nom(id) })); }); return u; }
  function reglerJour(ferme_le) {
    var jour = S.jour;
    return api(function () { return A.modifier('tps_seances?classe_id=eq.' + S.classe + '&tp=eq.' + TP + '&jour=eq.' + jour, { ferme_le: ferme_le }); }).then(function () {
      seanceDe(jour).ferme_le = ferme_le; garder(); majAffichage(); return true;
    });
  }
  function fermer(du) {
    var z = el('div', {}, el('p', { text: 'Plus aucun élève ne pourra rendre pour le ' + libelle(S.jour) + '. Tu pourras rouvrir.' }));
    if (du.length) z.append(el('p', { text: pl(du.length, 'élève') + (du.length > 1 ? ' n’ont' : ' n’a') + ' pas encore rendu :' }), noms(du));
    demander('Fermer les envois ?', z, 'Fermer les envois', true).then(function (oui) {
      if (oui) reglerJour(maintenant().toISOString()).then(function () { annonce('Envois fermés.'); rafraichir(); }, function (e) { annonce('Les envois ne sont pas fermés. ' + direErreur(e)); });
    });
  }
  function rouvrir() {
    var j = jourParis(maintenant()), passe = j > S.jour, fin = null;
    if (passe) { fin = new Date(maintenant()); fin.setHours(24, 0, 0, 0); fin = fin.toISOString(); }
    demander('Rouvrir les envois ?', passe ? 'Le jour du TP est passé. Les élèves du ' + libelle(S.jour) + ' pourront rendre jusqu’à ce soir, minuit.' : 'Les élèves pourront rendre jusqu’à minuit.', 'Rouvrir').then(function (oui) {
      if (oui) reglerJour(fin).then(function () { annonce('Envois rouverts jusqu’à minuit.'); }, function (e) { annonce('Les envois restent fermés. ' + direErreur(e)); });
    });
  }

  /* ---------- une paillasse, ses cartes ---------- */
  function paillasse(g) {
    var cle = g.p || 'placer', grille = el('div', { class: 'grille' }), tete = el('div', { class: 'paillasse-tete' });
    tete.append(el('h2', { text: g.p ? 'Paillasse ' + g.p : 'À placer' }), el('span', { class: 'discret', text: g.p ? pl(g.ids.length, 'élève') : 'sans jour ou sans paillasse' }));
    if (g.p && g.ids.length > 1) {
      tete.append(bouton('Même note à toute la paillasse', function () { S.groupe[cle] = !S.groupe[cle]; repeindreListe(true); }, { 'aria-expanded': String(!!S.groupe[cle]) }));
      if (S.groupe[cle]) grille.append(carteGroupe(g));
    }
    g.ids.forEach(function (id) { grille.append(carte(id)); });
    return el('section', { class: 'paillasse', id: 'p-' + cle }, tete, grille);
  }
  function titreCritere(c, choix) { return c.code === 'gestes-choix' && choix ? 'Gestes, poste ' + choix : c.titre; }
  function lignesCriteres(qui, cle, valeur, choisir, choix) {
    var z = el('div', { class: 'criteres' }), blocs = [];
    CRIT.forEach(function (c) {
      var ka = cle + '.' + c.code, bs = [], aide = el('div', { class: 'paliers', hidden: !S.aide[ka] });
      aide.append(el('p', { text: c.dit }));
      Object.keys(c.paliers).sort().forEach(function (p) { aide.append(el('p', {}, el('b', { text: nb(+p) }), ' ' + c.paliers[p])); });
      var titre = el('button', { type: 'button', class: 'critere', 'aria-expanded': String(!!S.aide[ka]), onclick: function () { S.aide[ka] = !S.aide[ka]; aide.hidden = !S.aide[ka]; titre.setAttribute('aria-expanded', String(!!S.aide[ka])); } }, titreCritere(c, choix));
      var gr = el('div', { class: 'choix', role: 'group', 'aria-label': c.titre + ', ' + qui });
      for (var x = 0; x <= c.pts; x += B.seance.pas) (function (x) {
        var b = el('button', { type: 'button', class: 'niveau n' + String(x).replace('.', ''), 'data-v': x, 'aria-pressed': 'false', 'aria-label': nb(x) + (c.paliers[x] ? ', ' + c.paliers[x] : ''), onclick: function () { choisir(c, b.getAttribute('aria-pressed') === 'true' ? null : x); } }, nb(x));
        b.disabled = A.observateur && A.observateur();
        bs.push([b, x]); gr.append(b);
      })(x);
      blocs.push([c.code, bs]);
      z.append(el('div', { class: 'ligne-critere' }, titre, gr, aide));
    });
    return { n: z, maj: function () { blocs.forEach(function (b) { var v = valeur(b[0]); b[1].forEach(function (y) { var p = String(v != null && +v === y[1]); if (y[0].getAttribute('aria-pressed') !== p) y[0].setAttribute('aria-pressed', p); }); }); } };
  }
  function etatEleve(id) {
    var i = infos(id);
    if (i.rendu) return ['rendu', 'Rendu ' + quand(i.rendu.envoye_le, S.jour) + (permis(id) ? ', nouvel envoi permis' : i.envois > 1 ? ', ' + i.envois + 'e envoi' : '')];
    if (i.jour && etatJour(i.jour) === 'ferme') return ['pas', 'Pas rendu'];
    if (!i.jour) return ['rien', S.brou[id] ? 'Jour pas encore choisi' : 'Pas encore connecté'];
    if (!i.sur) return ['rien', i.faits ? pl(i.faits, 'réponse') : 'Rien d’écrit'];
    return [i.faits ? 'cours' : 'rien', i.faits + (i.faits > 1 ? ' réponses' : ' réponse') + ' sur ' + i.sur];
  }
  function carte(id, prefixe) {
    var h = el('h3'), total = el('p', { class: 'total-seance' }), poste = el('span', { class: 'poste' }), etat = el('button', { type: 'button', class: 'etat', onclick: function () { ouvrirCopie(id); } });
    var l = lignesCriteres(pseudo(id), id, function (code) { return ligne(id).seance[code]; }, function (c, x) { noter([{ id: id, genre: 's', code: c.code, v: x }]); }, infos(id).choix);
    var n = el('article', { class: 'carte', id: (prefixe || 'c-') + id }, el('div', { class: 'carte-tete' }, h, total), el('div', { class: 'carte-infos' }, poste, etat), l.n);
    S.cartes.push(function () {
      var i = infos(id), e = etatEleve(id), b = bilan(ligne(id), null), faits = CRIT.length - b.manqueSeance;
      mettre(h, nom(id));
      mettre(total, faits ? nb(b.seance) + ' sur ' + B.seance.sur : 'à noter');
      total.classList.toggle('complet', !b.manqueSeance); total.classList.toggle('vide', !faits);
      mettre(poste, (i.choix ? 'Poste ' + i.choix + ', ' + B.postes[i.choix].court.toLowerCase() : 'Poste 1 ou 3 : pas choisi') + (i.jour && i.jour !== S.jour ? ' · ' + libelle(i.jour, true) : '') + (i.jour === S.jour && !i.paillasse ? ' · paillasse pas choisie' : ''));
      mettre(etat, e[1]); etat.dataset.etat = e[0];
      l.maj();
    });
    return n;
  }
  function carteGroupe(g) {
    function valeur(code) { var v = g.ids.map(function (id) { return ligne(id).seance[code]; }); return v.every(function (x) { return x != null && x === v[0]; }) ? v[0] : null; }
    var l = lignesCriteres('toute la paillasse ' + g.p, 'p' + g.p, valeur, function (c, x) {
      var avant = g.ids.map(function (id) { var v = ligne(id).seance[c.code]; return { id: id, genre: 's', code: c.code, v: v == null ? null : v }; });
      noter(g.ids.map(function (id) { return { id: id, genre: 's', code: c.code, v: x }; }));
      annonce(c.titre + (x == null ? ' : effacé' : ' : ' + nb(x)) + ' pour les ' + g.ids.length + ' élèves de la paillasse ' + g.p + '.', 'Annuler', function () { noter(avant); });
    }, null);
    S.cartes.push(l.maj);
    return el('article', { class: 'carte groupe' }, el('div', { class: 'carte-tete' }, el('h3', { text: 'Toute la paillasse' })), el('div', { class: 'carte-infos' }, el('span', { class: 'poste', text: 'Remplace la note des ' + g.ids.length + ' élèves.' })), l.n);
  }
  function autreJour(ids) {
    var d = el('details', { class: 'autres' }, el('summary', { text: 'Inscrits un autre jour : ' + pl(ids.length, 'élève') })), z = el('div', { class: 'grille' });
    if (S.autres) { d.open = true; ids.forEach(function (id) { z.append(carte(id)); }); }
    d.addEventListener('toggle', function () { if (d.open !== S.autres) { S.autres = d.open; repeindreListe(true); } });
    d.append(z); return d;
  }

  /* ============================================================
   *  8. Corriger : le tableau
   * ============================================================ */
  function avancement(id) {
    var i = infos(id), r = ligne(id), b = bilan(r, i.choix), e;
    if (!i.rendu) e = i.jour && etatJour(i.jour) === 'ferme' ? ['pas', 'pas rendu : évaluation de remplacement'] : ['rien', 'pas encore rendu'];
    else if (r.version && r.version < i.rendu.version) e = ['relire', 'nouvel envoi à relire'];
    else if (r.rendu_le) e = ['rendue', 'rendue à l’élève'];
    else if (r.note != null) e = ['prete', 'prête à rendre'];
    else if (b.manqueCr < questions(i.choix).length) e = ['commencee', b.manqueCr ? pl(b.manqueCr, 'question') + ' sans points' : 'séance à compléter'];
    else e = ['acorriger', 'à corriger'];
    return { i: i, r: r, b: b, etat: e[0], dit: e[1] };
  }
  function idsCorriger() {
    var q = sansAccent(S.cherche).trim();
    return tries(S.eleves.map(function (e) { return e.id; }).filter(function (id) {
      if (q && sansAccent(nom(id) + ' ' + pseudo(id)).indexOf(q) < 0) return false;
      return !S.jourCorriger || infos(id).jour === S.jourCorriger;
    }));
  }
  function tableau() {
    var ids = idsCorriger(), corps = el('tbody'), pretes = [], aFaire = [], rendus = 0, notees = 0;
    ids.forEach(function (id) {
      var a = avancement(id), i = a.i;
      if (i.rendu) rendus++;
      if (a.r.note != null) notees++;
      if (a.etat === 'prete') pretes.push(id);
      if (/acorriger|commencee|relire/.test(a.etat)) aFaire.push(id);
      function td(l, t) { return el('td', { 'data-l': l }, t); }
      corps.append(el('tr', { 'data-etat': a.etat },
        el('th', { scope: 'row' }, bouton(nom(id), function () { ouvrirCopie(id); }, { class: 'nom' }), nom(id) === pseudo(id) ? null : el('span', { class: 'discret', text: pseudo(id) })),
        td('Jour', i.jour ? libelle(i.jour, true) : '—'), td('Rendu', i.rendu ? quand(i.rendu.envoye_le, i.jour) : '—'),
        td('Séance sur ' + B.seance.sur, a.b.manqueSeance === CRIT.length ? '—' : nb(a.b.seance) + (a.b.manqueSeance ? ' (partiel)' : '')),
        td('Compte rendu sur ' + SUR_CR, i.rendu && a.b.manqueCr < questions(i.choix).length ? nb(a.b.cr) + (a.b.manqueCr ? ' (partiel)' : '') : '—'),
        el('td', { 'data-l': 'Note sur ' + B.sur, class: 'note', text: a.r.note != null ? nb(+a.r.note) : '—' }),
        el('td', { 'data-l': 'État' }, el('span', { class: 'marque', 'data-etat': a.etat, text: a.dit }))));
    });
    var tetes = el('tr'); ['Élève', 'Jour', 'Rendu', 'Séance sur ' + B.seance.sur, 'Compte rendu sur ' + SUR_CR, 'Note sur ' + B.sur, 'État'].forEach(function (t) { tetes.append(el('th', { scope: 'col', text: t })); });
    return el('div', {},
      el('div', { class: 'envois' }, el('p', {}, el('b', { text: rendus + (rendus > 1 ? ' comptes rendus' : ' compte rendu') }), ' pour ' + pl(ids.length, 'élève') + ', ' + (notees > 1 ? notees + ' notés' : notees + ' noté') + '.'),
        bouton(aFaire.length ? 'Corriger la prochaine copie' : 'Rien à corriger', function () { ouvrirCopie(aFaire[0]); }, { class: 'btn fort', disabled: !aFaire.length }),
        bouton('Rendre toutes les corrections prêtes (' + pretes.length + ')', function () { rendreTout(pretes); }, { id: 'rendre-tout', disabled: !pretes.length }),
        bouton('Exporter (.csv)', exporter, { disabled: !ids.length })),
      ids.length ? el('div', { class: 'tableau' }, el('table', { id: 'copies' }, el('thead', {}, tetes), corps)) : el('p', { class: 'vide', text: 'Aucun élève à afficher.' }));
  }
  /* « rendre » et « permettre » ne restent jamais en attente : fait tout de suite, ou pas fait */
  function rendre(ids, quoi, genre) {
    genre = genre || 'rendre';
    ids.forEach(function (id) { memoriser(id, genre, quoi); });
    return vider().then(function (ok) {
      if (ok) return true;
      ids.forEach(function (id) { if (S.memo[id]) { delete S.memo[id][genre]; if (vide(S.memo[id])) delete S.memo[id]; } });
      majAffichage();
      throw new Error((S.panne && S.panne.dit) || 'Pas de réseau.');
    });
  }
  function rendreTout(ids) {
    demander('Rendre ' + pl(ids.length, 'correction') + ' ?', el('div', {}, el('p', { text: 'Chaque élève verra sa note, ses points et ton mot. Il ne pourra plus renvoyer ce TP.' }), noms(ids)), 'Rendre').then(function (oui) {
      if (!oui) return;
      rendre(ids, maintenant().toISOString()).then(function () { annonce(ids.length > 1 ? ids.length + ' corrections rendues.' : 'Correction rendue.'); repeindreListe(); }, function (e) { annonce('Rien n’a été rendu. ' + direErreur(e)); });
    });
  }
  function exporter() {
    /* un champ qui commence par = + - @ serait lu comme une formule par le tableur */
    function c(t) { t = String(t == null ? '' : t).replace(/"/g, '""'); return '"' + (/^[=+\-@\t\r]/.test(t) ? '\'' : '') + t + '"'; }
    var l = [['Élève', 'Identifiant', 'Jour', 'Séance sur ' + B.seance.sur, 'Compte rendu sur ' + SUR_CR, 'Note sur ' + B.sur, 'État'].map(c).join(';')];
    idsCorriger().forEach(function (id) {
      var a = avancement(id);
      l.push([c(nom(id)), c(pseudo(id)), c(a.i.jour || ''), a.b.manqueSeance === CRIT.length ? '' : nb(a.b.seance), a.i.rendu && a.b.manqueCr < questions(a.i.choix).length ? nb(a.b.cr) : '', a.r.note != null ? nb(+a.r.note) : '', c(a.dit)].join(';'));
    });
    var u = global.URL.createObjectURL(new global.Blob(['\ufeff' + l.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    var a = el('a', { href: u, download: 'TP-son-notes.csv' }); doc.body.append(a); a.click(); a.remove();
    global.setTimeout(function () { global.URL.revokeObjectURL(u); }, 5000);
  }

  /* ============================================================
   *  9. Corriger : une copie
   * ============================================================ */
  var urls = [];
  function oublierImages() { urls.forEach(function (u) { global.URL.revokeObjectURL(u); }); urls = []; }
  function quitter() { oublierImages(); S.copie = null; peindre(); global.scrollTo(0, S.defile || 0); }
  function ouvrirCopie(id, version) {
    var e = S.eleves.filter(function (x) { return x.id === id; })[0], d = S.rendus[id];
    if (!S.copie) S.defile = global.scrollY;
    oublierImages(); S.copie = id; S.cartes = [];
    page.textContent = 'Chargement…';
    var r = d && (d.filter(function (x) { return x.version === version; })[0] || d[0]);
    (r ? api(function () {
      return Promise.all([A.lire('tps_rendus?select=contenu,version,envoye_le,jour&id=eq.' + r.id), e.auth_id ? A.listerDepots(e.auth_id + '/' + B.sequence).catch(function () { return []; }) : []]);
    }).then(function (l) { var x = l[0][0]; x.depots = {}; l[1].forEach(function (n) { x.depots[n.replace(/\.jpg$/, '')] = 1; }); return x; }) : brouillon(e))
      .then(function (x) { if (S.copie !== id) return; copie(e, x); global.scrollTo(0, 0); })
      .catch(function (x) { page.textContent = ''; page.append(el('p', { class: 'alerte', role: 'alert', text: direErreur(x) }), bouton('Réessayer', function () { ouvrirCopie(id, version); }, { class: 'btn fort' }), ' ', bouton('Retour', quitter)); });
  }
  /* rien de rendu : ce qui est écrit, en lecture seule */
  function brouillon(e) {
    return api(function () {
      return Promise.all([A.lire('reponses_libres?select=code_activite,texte&eleve_id=eq.' + e.id + '&code_activite=in.(' + CODES.join(',') + ')'), e.auth_id ? A.listerDepots(e.auth_id + '/' + B.sequence).catch(function () { return []; }) : []]);
    }).then(function (r) {
      var c = { champs: {}, photos: {}, choix: choixDe(e.id) };
      r[0].forEach(function (x) { c.champs[x.code_activite] = x.texte; });
      r[1].forEach(function (n) { n = n.replace(/\.jpg$/, ''); if (IMAGES.indexOf(n) >= 0) c.photos[n] = {}; });
      return { contenu: c, brouillon: true, rien: !r[0].length && vide(c.photos) };
    });
  }
  function empreinte(blob) {
    return blob.arrayBuffer().then(function (b) { return global.crypto.subtle.digest('SHA-256', b); }).then(function (h) {
      return Array.prototype.map.call(new Uint8Array(h), function (o) { return o.toString(16).padStart(2, '0'); }).join('');
    });
  }
  function image(e, code, contenu, titre) {
    var ph = (contenu.photos || {})[code], z = el('div', { class: 'image' });
    if (!ph) return null;
    (function charge() {
      z.textContent = 'Image en cours de chargement…';
      api(function () { return A.lireDepot(e.auth_id + '/' + B.sequence + '/' + code + '.jpg'); }).then(function (b) {
        z.textContent = '';
        if (!b) { z.append(el('p', { class: 'alerte', text: 'L’image n’est plus dans le stockage.' })); return null; }
        var u = global.URL.createObjectURL(b); urls.push(u);
        z.append(el('button', { type: 'button', class: 'vignette', 'aria-label': 'Agrandir : ' + titre, onclick: function () { agrandir(u, titre); } }, el('img', { src: u, alt: titre })));
        if (!ph.sha) return null;
        return empreinte(b).then(function (s) { if (s !== ph.sha) z.append(el('p', { class: 'alerte', role: 'alert', text: 'Cette image a changé après l’envoi : ce n’est pas celle que l’élève a rendue.' })); });
      }).catch(function () { z.textContent = ''; z.append(el('p', { class: 'alerte', text: 'Image illisible pour l’instant.' }), bouton('Réessayer', charge)); });
    })();
    return z;
  }
  function agrandir(u, titre) {
    var im = el('img', { src: u, alt: titre }), t = 0;
    var f = fenetre(titre, el('div', { class: 'grande' }, im), [{ texte: 'Tourner', faire: function () { t = (t + 90) % 360; im.style.transform = 'rotate(' + t + 'deg)'; } }, { texte: 'Fermer', fort: true }]);
    f.noeud.classList.add('large');
  }
  /* déposée, mais pas dans l'envoi : ajoutée après coup, ou jamais jointe. À toi de juger. */
  function horsEnvoi(e, code, contenu, depots, titre) {
    if ((contenu.photos || {})[code] || !depots || !depots[code]) return null;
    var c = { photos: {} }; c.photos[code] = {};
    return el('div', {}, el('p', { class: 'alerte', text: 'Image déposée, mais absente de cet envoi.' }), image(e, code, c, titre));
  }
  function reponse(e, q, contenu, depots) {
    var z = el('div', { class: 'reponse' }), t = String((contenu.champs || {})[q.code] == null ? '' : contenu.champs[q.code]).replace(/\s+$/, '');
    if (q.texte) {
      var p = el('p', { class: 'texte' + (t.trim() ? '' : ' rien') });
      empiler(p, t.trim() ? t : 'Pas de réponse.');
      z.append(p);
    }
    if (q.photo) z.append(image(e, q.code, contenu, q.titre) || horsEnvoi(e, q.code, contenu, depots, q.titre) || el('p', { class: 'texte rien', text: 'Pas d’image.' }));
    var d = q.dessin && (image(e, q.dessin, contenu, q.titre + ', dessin') || horsEnvoi(e, q.dessin, contenu, depots, q.titre + ', dessin'));
    if (d) z.append(el('p', { class: 'discret', text: 'Dessin ajouté par l’élève' }), d);
    return z;
  }

  function copie(e, rendu) {
    var id = e.id, contenu = rendu.contenu || {}, liste = idsCorriger().filter(function (x) { return S.rendus[x]; }), place = liste.indexOf(id);
    var dernier = S.rendus[id] ? S.rendus[id][0] : null, ancien = !rendu.brouillon && rendu.version !== dernier.version, note = !rendu.brouillon && !ancien;
    var choix = B.choix.indexOf(contenu.choix) >= 0 ? contenu.choix : choixDe(id), avec = S.noms[id] && S.noms[id].avec;
    page.textContent = ''; S.cartes = [];

    var tete = el('div', { class: 'copie-tete' }, bouton(S.vue === 'seance' ? '← La séance' : '← Toutes les copies', quitter), el('h2', { text: nom(id) }),
      bouton('Précédent', function () { ouvrirCopie(liste[place - 1]); }, { disabled: place <= 0 }), bouton('Suivant', function () { ouvrirCopie(liste[place + 1]); }, { disabled: place < 0 ? true : place >= liste.length - 1 }));
    if (S.rendus[id] && S.rendus[id].length > 1) {
      var vs = el('select', { 'aria-label': 'Envoi affiché', onchange: function () { ouvrirCopie(id, +vs.value); } });
      S.rendus[id].forEach(function (x, k) { vs.append(el('option', { value: x.version, text: 'Envoi n° ' + x.version + ', ' + quand(x.envoye_le, x.jour) + (k ? '' : ' (le dernier)') })); });
      vs.value = rendu.version; tete.append(vs);
    }
    page.append(tete);
    var sous = [nom(id) === pseudo(id) ? null : pseudo(id), rendu.brouillon ? null : 'rendu ' + quand(rendu.envoye_le, rendu.jour) + ', séance du ' + libelle(rendu.jour, true), contenu.paillasse ? 'paillasse ' + contenu.paillasse : null, avec ? 'avec ' + avec : null].filter(Boolean);
    page.append(el('p', { class: 'discret sous-tete', text: sous.join(' · ') }));

    if (rendu.brouillon) {
      var fini = infos(id).jour && etatJour(infos(id).jour) === 'ferme';
      page.append(el('p', { class: 'avis', text: fini ? 'Pas rendu : évaluation de remplacement. Ce brouillon se lit, il ne se note pas.' : 'Pas encore rendu. Ce brouillon se lit, il ne se note pas encore.' }));
    }
    if (ancien) page.append(el('p', { class: 'avis', text: 'Envoi précédent, pour comparer. Les points portent sur le dernier.' }));
    if (!choix) page.append(el('p', { class: 'avis', text: 'L’élève n’a pas indiqué de poste au choix : seul le poste 2 s’affiche.' }));

    if (note) page.append(barreCopie(id, choix, rendu));
    else page.append(el('div', { class: 'barre' }, boutonVoyant()));
    if (note) page.append(relireAvis(id, rendu), renvoi(id));

    /* les cinq points de séance, modifiables ici aussi */
    var l = lignesCriteres(pseudo(id), 'k' + id, function (code) { return ligne(id).seance[code]; }, function (c, x) { noter([{ id: id, genre: 's', code: c.code, v: x }]); }, choix);
    var ts = el('span', { class: 'sous-total' });
    S.cartes.push(l.maj, function () { mettre(ts, sousTotal(CRIT, ligne(id).seance, B.seance.sur)); });
    page.append(el('section', { class: 'bloc seance-copie' }, el('div', { class: 'bloc-tete' }, el('h3', { text: B.seance.titre }), ts), l.n));

    [P2].concat(choix ? [choix] : []).forEach(function (p) {
      var st = el('span', { class: 'sous-total' }), z = el('section', { class: 'bloc' }, el('div', { class: 'bloc-tete' }, el('h3', { text: 'Poste ' + p + ' : ' + B.postes[p].titre.charAt(0).toLowerCase() + B.postes[p].titre.slice(1) }), st));
      if (note) S.cartes.push(function () { mettre(st, sousTotal(B.postes[p].questions, ligne(id).points, B.postes[p].sur)); });
      B.postes[p].questions.forEach(function (q) { z.append(question(e, q, contenu, note, rendu.depots)); });
      page.append(z);
    });

    B.choix.filter(function (p) { return p !== choix; }).forEach(function (p) {
      /* le rendu ne porte que les deux postes choisis : le reste se lit dans ses réponses de séance */
      var ec = S.ecrits[id] || {}, n = B.postes[p].questions.filter(function (q) { return ec[q.code] || String((contenu.champs || {})[q.code] || '').trim() || (contenu.photos || {})[q.code]; }).length;
      if (!n || !choix) return;
      var d = el('details', { class: 'bloc autre-poste' }, el('summary', { text: 'Poste ' + p + ', non compté : ' + pl(n, 'réponse') })), lu = false;
      d.addEventListener('toggle', function () {
        if (!d.open || lu) return;
        lu = true;
        var codes = B.postes[p].questions.map(function (q) { return q.code; }), dit = el('p', { class: 'discret', text: 'Chargement…' });
        d.append(dit);
        api(function () { return A.lire('reponses_libres?select=code_activite,texte&eleve_id=eq.' + id + '&code_activite=in.(' + codes.join(',') + ')'); }).then(function (l) {
          var c = { champs: {}, photos: contenu.photos }; l.forEach(function (x) { c.champs[x.code_activite] = x.texte; }); Object.assign(c.champs, contenu.champs);
          dit.remove(); B.postes[p].questions.forEach(function (q) { d.append(question(e, q, c, false, rendu.depots)); });
        }).catch(function (x) { lu = false; dit.remove(); d.open = false; annonce(direErreur(x)); });
      });
      page.append(d);
    });

    if (note) page.append(motEleve(id));
    majAffichage();
  }
  function sousTotal(l, points, sur) {
    var n = 0, t = 0; l.forEach(function (x) { if (points[x.code] == null) n++; else t += +points[x.code]; });
    return n === l.length ? 'sur ' + nb(sur) : nb(t) + ' sur ' + nb(sur) + (n ? ', ' + n + ' sans points' : '');
  }
  function barreCopie(id, choix, rendu) {
    var gros = el('b'), detail = el('span', { class: 'detail' }), rb = bouton('', function () {
      var r = ligne(id), b = bilan(r, choix);
      if (r.rendu_le) {
        demander('Reprendre la correction ?', 'L’élève ne verra plus sa note tant que tu ne la rends pas de nouveau.', 'Reprendre').then(function (oui) { if (oui) finir(rendre([id], null), 'La correction n’est plus visible par l’élève.', 'La correction reste rendue. '); });
        return;
      }
      (b.manque ? demander('Rendre quand même ?', manques(b) + ' : ils comptent zéro.', 'Rendre') : Promise.resolve(true)).then(function (oui) { if (oui) finir(rendre([id], maintenant().toISOString()), 'Correction rendue : l’élève la voit.', 'La correction n’est pas rendue. '); });
    }, { id: 'rendre', class: 'btn clair' });
    function finir(p, bien, mal) { rb.disabled = true; p.then(function () { annonce(bien); }, function (e) { annonce(mal + direErreur(e)); }).then(function () { rb.disabled = false; majAffichage(); }); }
    S.cartes.push(function () {
      var r = ligne(id), b = bilan(r, choix);
      mettre(gros, nb(b.total) + ' sur ' + B.sur);
      mettre(detail, 'séance ' + nb(b.seance) + ', compte rendu ' + nb(b.cr) + (b.manque ? '. ' + manques(b) : ''));
      mettre(rb, r.rendu_le ? 'Reprendre la correction' : 'Rendre à l’élève');
    });
    return el('div', { class: 'barre barre-copie' }, gros, detail, rb, boutonVoyant());
  }
  function manques(b) { return [b.manqueCr ? pl(b.manqueCr, 'question') : null, b.manqueSeance ? pl(b.manqueSeance, 'critère') : null].filter(Boolean).join(' et ') + ' sans points'; }
  function relireAvis(id, rendu) {
    var z = el('div', { class: 'avis', hidden: true }, el('span', { text: 'L’élève a renvoyé son TP depuis ta correction : vérifie que tes points tiennent toujours.' }), bouton('C’est relu', function () { memoriser(id, 'relu', true); envoyer(); majAffichage(); }));
    S.cartes.push(function () { var v = ligne(id).version; z.hidden = !(v && v < rendu.version); });
    return z;
  }
  function renvoi(id) {
    var dit = el('span'), b = bouton('', function () {
      var oui = !permis(id), ferme = etatJour(infos(id).jour) === 'ferme';
      (oui ? demander('Permettre un nouvel envoi ?', 'Cet élève pourra corriger ses réponses et rendre son TP une seconde fois, ' + (ferme ? 'pendant 15 minutes.' : 'tant que les envois sont ouverts.') + ' Tu garderas les deux envois.', 'Permettre') : Promise.resolve(true)).then(function (ok) {
        if (!ok) return;
        b.disabled = true;
        rendre([id], oui ? maintenant().toISOString() : null, 'renvoi').then(function () { annonce(oui ? 'Nouvel envoi permis. L’élève le voit dans son onglet « Rendre ».' : 'Permission retirée.'); }, function (e) { annonce('Rien n’a changé. ' + direErreur(e)); })
          .then(function () { b.disabled = !!(A.observateur && A.observateur()); majAffichage(); });
      });
    }, { id: 'renvoi', disabled: !!(A.observateur && A.observateur()) }), z = el('div', { class: 'renvoi' }, dit, b);
    S.cartes.push(function () {
      var oui = permis(id); z.hidden = !!ligne(id).rendu_le;
      mettre(dit, oui ? 'Nouvel envoi permis depuis ' + heure(ligne(id).renvoi_le) + '.' : 'Un élève ne rend son TP qu’une fois.');
      mettre(b, oui ? 'Retirer la permission' : 'Permettre un nouvel envoi');
    });
    return z;
  }
  function question(e, q, contenu, note, depots) {
    var gauche = reponse(e, q, contenu, depots), att = S.attendus && S.attendus[q.code];
    if (att) gauche.append(el('div', { class: 'attendu' }, el('b', { text: 'Réponse attendue' }), assainir(att)));
    return el('div', { class: 'question' + (note ? '' : ' lecture') }, el('h4', {}, el('span', { class: 'num', text: q.n }), q.titre), gauche, note ? points(e.id, q) : null);
  }
  function points(id, q) {
    var lu = el('output', { class: 'valeur' }), bs = [];
    function poser(x) { noter([{ id: id, genre: 'p', code: q.code, v: x }]); }
    function val() { var x = ligne(id).points[q.code]; return x == null ? null : +x; }
    var rang = el('div', { class: 'choix', role: 'group', 'aria-label': 'Points, ' + q.n + ' ' + q.titre });
    [['0', 0, 'n0'], ['Moitié', arr(q.pts / 2), 'n05'], ['Tout', q.pts, 'n1']].forEach(function (x) {
      var b = el('button', { type: 'button', class: 'niveau ' + x[2], 'aria-pressed': 'false', onclick: function () { poser(val() === x[1] ? null : x[1]); } }, x[0]);
      b.disabled = A.observateur && A.observateur();
      bs.push([b, x[1]]); rang.append(b);
    });
    function pas(d) { return function () { var v = val(); poser(arr(Math.max(0, Math.min(q.pts, v == null ? (d > 0 ? d : q.pts + d) : v + d)))); }; }
    S.cartes.push(function () {
      var v = val();
      bs.forEach(function (b) { b[0].setAttribute('aria-pressed', String(v === b[1])); });
      mettre(lu, v == null ? 'sur ' + nb(q.pts) : nb(v) + ' sur ' + nb(q.pts)); lu.classList.toggle('vide', v == null);
    });
    return el('div', { class: 'points', 'data-code': q.code }, rang, el('div', { class: 'reglage' }, bouton('−', pas(-0.25), { class: 'btn pas', 'aria-label': 'Enlever un quart de point' }), lu, bouton('+', pas(0.25), { class: 'btn pas', 'aria-label': 'Ajouter un quart de point' })));
  }
  function motEleve(id) {
    var t = null, z = el('textarea', { id: 'mot', maxlength: 2000, rows: 4 });
    z.value = ligne(id).commentaire || '';
    z.addEventListener('input', function () { memoriser(id, 'mot', z.value.trim()); S.panne = S.panne && S.panne.genre === 'refus' ? null : S.panne; voyant(); global.clearTimeout(t); t = global.setTimeout(envoyer, 900); });
    z.addEventListener('blur', function () { if (S.memo[id]) envoyer(); });
    return el('section', { class: 'bloc' }, el('div', { class: 'bloc-tete' }, el('h3', {}, el('label', { for: 'mot', text: 'Un mot pour l’élève' }))), z);
  }

  /* ============================================================
   *  10. La vie de la page
   * ============================================================ */
  global.addEventListener('storage', function (ev) { if (S.moi && ev.key === cleAttente()) { S.att = lireAttente(); majAffichage(); } });
  global.addEventListener('online', function () { if (S.moi) envoyer().then(rafraichir); });
  global.addEventListener('offline', function () { S.coupe = true; if (compter()) S.panne = { genre: 'reseau', dit: 'Pas de réseau.' }; voyant(); });
  doc.addEventListener('visibilitychange', function () { if (!doc.hidden && S.moi && S.repris) envoyer().then(rafraichir); });
  global.addEventListener('beforeunload', function (ev) { if (!vide(S.memo) || !vide(secours)) { ev.preventDefault(); ev.returnValue = ''; } });
  global.setInterval(function () { if (!doc.hidden && S.moi && S.classe && !S.copie && !doc.querySelector('dialog.fenetre')) rafraichir(); }, 30000);
  demarrer();
})(window);
