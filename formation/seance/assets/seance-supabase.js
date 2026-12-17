/* ============================================================
 *  seance-supabase.js — le transport « base » de la séance du 18/12
 *  (agent « base » ; schéma : bdd/schema/063-seance-formation.sql)
 *
 *  Branché par Seance.utiliserTransport quand l'adresse porte ?base=1
 *  ou que window.SEANCE_CONFIG = { transport: 'supabase' }. Sinon il
 *  ne fait rien (le noyau garde son transport local).
 *
 *  Projet Supabase du site (ztyv…, celui de assets/js/progression.js) :
 *  même adresse, même clé publique, HTTP nu (fetch), sans supabase-js
 *  et SANS TEMPS RÉEL (offre gratuite : 200 connexions temps réel au
 *  plus ; voir l'en-tête du 063).
 *
 *  Interface (CONTRAT.md § 4) : { demarrer(salle, role, recevoir),
 *  envoyer(msg), arreter() } ; recevoir(msg) reçoit les messages du
 *  transport local (CONTRAT.md § 4).
 *
 *  TABLETTE (participer)
 *    · relit l'étape toutes les 4 à 6 s (décalage tiré au hasard),
 *      15 s quand la page est cachée : seance_etat(salle, version),
 *      qui ne rend que { v } quand rien n'a changé ;
 *    · ses réponses partent par lots (seance_repondre, 300 ms après la
 *      dernière), gardées dans une file (sessionStorage de l'onglet) :
 *      une coupure du réseau ne perd rien, l'envoi reprend seul ;
 *    · l'étape « idees » (le formulaire nominatif) va, côté base, dans
 *      sa propre table, que seul le gestionnaire lit. Elle part dans un
 *      appel à part, sous son propre identifiant (msg.p, tiré au hasard
 *      par idees.js), sans génération ni rien d'autre : en base, rien ne
 *      relie une fiche aux réponses anonymes de la même tablette. La base
 *      range cet identifiant parmi les tablettes (063) : les pages
 *      l'écartent de leur compte (Seance.estIdPrive) ;
 *    · un uuid tiré au hasard, gardé dans l'onglet (sessionStorage).
 *  CONDUCTEUR et PROJECTION (Loïc)
 *    · pilotent avec la session du gestionnaire : celle du tableau de
 *      bord du site (localStorage 'snt.prof', déjà posée par
 *      prof/index.html sur cet ordinateur ; renouvelée ici sur place,
 *      ses autres champs intacts). Sans elle : un bandeau le dit ;
 *    · relisent toutes les 2 s : seance_lire(salle, depuis, version) ;
 *    · se parlent aussi entre onglets d'un même navigateur
 *      (BroadcastChannel 'formation-seance-base-<salle>') : la
 *      projection suit le conducteur sans attendre la base ;
 *    · la simulation (faux participants) reste sur cet ordinateur :
 *      elle n'écrit jamais en base ;
 *    · le conducteur (pas la projection, ni une page en cadre) relit
 *      les idées toutes les 10 s (seance_idees_lire) pour son panneau.
 *  Rien d'identifiant en localStorage : l'uuid et la file vivent dans
 *  sessionStorage ; le seul localStorage touché est la session du
 *  tableau de bord, quand elle se renouvelle.
 *
 *  Test de charge (avant le 18/12) : sur le conducteur, connecté,
 *    index.html?base=1&salle=CHARGE&charge=200
 *  simule 200 tablettes pendant 2 min (&duree=… en secondes) depuis
 *  cet ordinateur, puis remet la salle CHARGE à zéro. Résultat dans un
 *  panneau et dans la console. Refusé pour toute salle qui ne commence
 *  pas par CHARGE.
 *
 *  window.SeanceBase = { etat(), testerCharge(n, secondes), transport,
 *    atelier()    → de quoi appeler la fonction « seance-atelier » (étape
 *                   atelier) : { url, cle publique, salle, moi }, ou null
 *                   quand la séance ne passe pas par la base ;
 *    effacerIdees() → (gestionnaire) efface les idées reçues de la salle ;
 *                   promesse. Sur un geste explicite de Loïc seulement ;
 *    demandes(debut) → (gestionnaire) les demandes de l'atelier, sans
 *                   contenu : promesse de [{ modele, tache, etat, cout }] }.
 * ============================================================ */
(function (global) {
  'use strict';

  var URL_PROJET = 'https://ztyvuiaohxekuyjeoaxz.supabase.co';
  var CLE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp0eXZ1aWFvaHhla3V5amVvYXh6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ1NDQzNTIsImV4cCI6MjEwMDEyMDM1Mn0.iBBZiAIec0hSxzAU8FKNe6AO-HeysuxBKXduURBP7Hc';
  var CLE_PROF = 'snt.prof';               // la session du tableau de bord (prof-api.js)
  var PEREMPTION_PROF = 12 * 3600000;      // la même que prof-api.js

  var RELECTURE_MIN = 4000, RELECTURE_MAX = 6000;   // tablette
  var RELECTURE_CACHEE = 15000;                     // tablette, page cachée
  var RELECTURE_SALLE_ABSENTE = 5000;               // la salle n'est pas encore ouverte
  var RELECTURE_PROJECTION = 900;                   // conducteur, projection : le téléphone commande, la tablette suit
  var RELECTURE_IDEES = 10000;                      // conducteur seul
  var RECOUVREMENT = 3000;                          // relire un peu avant la dernière lecture
  var LOT_MAX = 20, DELAI_LOT = 300;
  var RETENUE = 10000;                              // une valeur posée ici prime sur une relecture plus ancienne
  var DELAI_REQUETE = 12000;

  function avertir(quoi, err) {
    try { console.warn('[séance · base] ' + quoi + (err ? ' : ' + ((err && err.message) || err) : '')); } catch (e) { /* rien */ }
  }
  function alea(a, b) { return a + Math.random() * (b - a); }
  function maintenant() { return Date.now(); }
  function attendre(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function lireJSON(stock, cle, defaut) {
    try { var t = stock.getItem(cle); return t ? JSON.parse(t) : defaut; } catch (e) { return defaut; }
  }
  function ecrireJSON(stock, cle, v) {
    try { stock.setItem(cle, JSON.stringify(v)); } catch (e) { /* stockage plein ou refusé */ }
  }
  /* JSON aux clés triées : jsonb réordonne les clés, on compare le fond */
  function canon(v) {
    if (v === undefined) return 'null';
    if (v === null || typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    return '{' + Object.keys(v).sort().filter(function (k) { return v[k] !== undefined; })
      .map(function (k) { return JSON.stringify(k) + ':' + canon(v[k]); }).join(',') + '}';
  }
  function fusion(a, b) {
    var r = {};
    Object.keys(a || {}).forEach(function (k) { r[k] = a[k]; });
    Object.keys(b || {}).forEach(function (k) { r[k] = b[k]; });
    return r;
  }
  function erreur(code, extra) {
    var e = new Error(code);
    e.code = code;
    if (extra) Object.keys(extra).forEach(function (k) { e[k] = extra[k]; });
    return e;
  }
  /* le nom de l'erreur SQL (SEANCE_…) ou de PostgREST */
  function nomErreur(e) {
    var m = String((e && e.message) || '');
    var x = m.match(/SEANCE_[A-Z_]+/);
    if (x) return x[0];
    if (e && e.reseau) return 'RESEAU';
    if (e && (e.code === 'PGRST202' || e.statut === 404)) return 'FONCTION_ABSENTE';
    if (e && (e.statut === 401 || /JWT/i.test(m))) return 'JETON';
    if (e && e.code) return String(e.code);
    return m || 'INCONNUE';
  }
  var RE_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  function uuid4() {
    var c = global.crypto;
    if (c && typeof c.randomUUID === 'function') { try { return c.randomUUID(); } catch (e) { /* contexte non sûr */ } }
    var b = new Uint8Array(16);
    if (c && c.getRandomValues) c.getRandomValues(b);
    else for (var i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }

  /* ---------- les appels HTTP ---------- */
  var mesures = {};   // nom → { n, erreurs, ms: [] } (les 400 dernières durées)
  function mesurer(nom, ms, ok) {
    var m = mesures[nom] || (mesures[nom] = { n: 0, erreurs: 0, ms: [] });
    m.n++;
    if (!ok) m.erreurs++;
    if (ms != null) { m.ms.push(ms); if (m.ms.length > 400) m.ms.shift(); }
  }
  function rpc(nom, corps, jeton, options) {
    options = options || {};
    var h = { apikey: CLE_ANON, 'Content-Type': 'application/json' };
    if (jeton) h.Authorization = 'Bearer ' + jeton;
    var init = { method: 'POST', headers: h, body: JSON.stringify(corps || {}), cache: 'no-store', credentials: 'omit' };
    if (options.keepalive) init.keepalive = true;
    var ctl = null, minuterie = null;
    if (global.AbortController && !options.keepalive) {
      ctl = new AbortController();
      init.signal = ctl.signal;
      minuterie = setTimeout(function () { try { ctl.abort(); } catch (e) { /* rien */ } }, options.delai || DELAI_REQUETE);
    }
    var t0 = maintenant();
    return fetch(URL_PROJET + '/rest/v1/rpc/' + nom, init).then(function (r) {
      return r.text().then(function (txt) {
        clearTimeout(minuterie);
        var d = null;
        try { d = txt ? JSON.parse(txt) : null; } catch (e) { d = null; }
        if (!r.ok) {
          mesurer(nom, maintenant() - t0, false);
          throw erreur((d && d.message) || ('HTTP ' + r.status), { statut: r.status, code: d && d.code, message: (d && d.message) || ('HTTP ' + r.status) });
        }
        mesurer(nom, maintenant() - t0, true);
        return d;
      });
    }, function (e) {
      clearTimeout(minuterie);
      mesurer(nom, null, false);
      throw erreur('RESEAU', { reseau: true, cause: e });
    });
  }

  /* ---------- la session du gestionnaire (conducteur, projection) ---------- */
  function lireSessionProf() {
    var v = lireJSON(global.localStorage, CLE_PROF, null);
    if (!v || !v.access_token || !v.refresh_token) return null;
    if (!v.ouverte || maintenant() - v.ouverte > PEREMPTION_PROF) return null; // prof-api.js l'effacera
    return v;
  }
  var renouvellement = null;
  var jetonRefuse = null;
  function jetonProf() {
    var s = lireSessionProf();
    if (!s) return Promise.reject(erreur('SANS_SESSION'));
    if (maintenant() < Number(s.expires_at) && s.access_token !== jetonRefuse) return Promise.resolve(s.access_token);
    if (renouvellement) return renouvellement;
    var ancien = s.refresh_token;
    // un petit délai tiré au hasard : la projection et le conducteur ouverts
    // ensemble ne renouvellent pas le même jeton à la même milliseconde
    renouvellement = attendre(alea(0, 600)).then(function () {
      var s2 = lireSessionProf();
      if (s2 && s2.refresh_token !== ancien && maintenant() < Number(s2.expires_at)) return s2.access_token;
      return fetch(URL_PROJET + '/auth/v1/token?grant_type=refresh_token', {
        method: 'POST', cache: 'no-store', credentials: 'omit',
        headers: { apikey: CLE_ANON, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: ancien })
      }).then(function (r) {
        return r.json().then(function (d) {
          if (!r.ok) throw erreur('SESSION_EXPIREE');
          return d;
        }, function () { throw erreur('SESSION_EXPIREE'); });
      }, function () { throw erreur('RESEAU', { reseau: true }); }).then(function (d) {
        var cur = lireSessionProf() || s2 || s;
        if (cur.refresh_token !== ancien && maintenant() < Number(cur.expires_at)) return cur.access_token;
        var copie = {};
        Object.keys(cur).forEach(function (k) { copie[k] = cur[k]; }); // noms, ouverte… intacts
        copie.access_token = d.access_token;
        copie.refresh_token = d.refresh_token;
        copie.expires_at = (d.expires_at ? d.expires_at * 1000 : maintenant() + (Number(d.expires_in) || 3600) * 1000) - 60000;
        try { global.localStorage.setItem(CLE_PROF, JSON.stringify(copie)); } catch (e) { /* on garde le jeton en mémoire */ }
        jetonRefuse = null;
        return d.access_token;
      }, function (e) {
        var s3 = lireSessionProf(); // un autre onglet a pu renouveler entre-temps
        if (s3 && s3.refresh_token !== ancien && maintenant() < Number(s3.expires_at)) return s3.access_token;
        throw e;
      });
    });
    var fin = function () { renouvellement = null; };
    renouvellement.then(fin, fin);
    return renouvellement;
  }
  function rpcProf(nom, corps) {
    return jetonProf().then(function (j) {
      return rpc(nom, corps, j).catch(function (e) {
        if (nomErreur(e) !== 'JETON') throw e;
        jetonRefuse = j;           // refusé par le serveur : on renouvelle, une fois
        return jetonProf().then(function (j2) { return rpc(nom, corps, j2); });
      });
    });
  }

  /* ---------- le bandeau d'état (discret) ---------- */
  function poserStyle() {
    if (document.getElementById('s-base-style')) return;
    var st = document.createElement('style');
    st.id = 's-base-style';
    st.textContent =
      '.s-base-etat{position:fixed;left:12px;bottom:12px;z-index:9000;max-width:min(92vw,560px);' +
      'padding:.45em .9em;border-radius:999px;font:500 13px/1.35 Inter,system-ui,sans-serif;' +
      'background:var(--ch-marine,#2A3058);color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.25);' +
      'display:flex;gap:.5em;align-items:center}' +
      '.s-base-etat[hidden]{display:none}' +
      '.s-base-etat i{width:.6em;height:.6em;border-radius:50%;flex:none;background:var(--ch-vert,#038C75)}' +
      '.s-base-etat[data-niveau="alerte"] i{background:var(--ch-jaune,#FFCE44)}' +
      '.s-base-etat[data-niveau="erreur"] i{background:var(--ch-rouge,#D2555E)}' +
      '.s-base-etat a{color:var(--ch-jaune,#FFCE44);font-weight:600}' +
      'html[data-seance="participer"] .s-base-etat{left:50%;transform:translateX(-50%);bottom:16px;font-size:15px;border-radius:14px;text-align:center}' +
      /* projection : en haut, sous l'en-tête (le bas porte la ligne des traces et le QR) */
      'html[data-seance="projeter"] .s-base-etat{left:50%;transform:translateX(-50%);top:64px;bottom:auto;border-radius:14px;text-align:center}' +
      '.s-base-charge{position:fixed;right:12px;top:12px;z-index:9001;width:min(94vw,640px);max-height:80vh;overflow:auto;' +
      'padding:1em 1.2em;border-radius:12px;background:#fff;color:var(--ch-marine,#2A3058);' +
      'box-shadow:0 6px 30px rgba(0,0,0,.35);font:14px/1.45 Inter,system-ui,sans-serif}' +
      '.s-base-charge h2{margin:0 0 .4em;font:600 18px/1.2 "Space Grotesk",Inter,sans-serif}' +
      '.s-base-charge table{border-collapse:collapse;width:100%;margin:.5em 0}' +
      '.s-base-charge td,.s-base-charge th{border-bottom:1px solid #EDEDED;padding:.25em .4em;text-align:right}' +
      '.s-base-charge td:first-child,.s-base-charge th:first-child{text-align:left}' +
      '.s-base-charge button{min-height:44px;padding:0 1em;border-radius:8px;border:0;background:var(--ch-marine,#2A3058);color:#fff;font:inherit;cursor:pointer}';
    (document.head || document.documentElement).appendChild(st);
  }
  function bandeau() {
    var el = document.getElementById('s-base-etat');
    if (!el) {
      if (!document.body) return null;
      poserStyle();
      el = document.createElement('p');
      el.id = 's-base-etat';
      el.className = 's-base-etat';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.hidden = true;
      document.body.appendChild(el);
    }
    return el;
  }
  function montrer(niveau, html) {
    var el = bandeau();
    if (!el) return;
    if (!html) { el.hidden = true; el.removeAttribute('data-niveau'); return; }
    if (el.getAttribute('data-html') !== html || el.getAttribute('data-niveau') !== niveau) {
      el.innerHTML = '<i aria-hidden="true"></i><span>' + html + '</span>';
      el.setAttribute('data-html', html);
      el.setAttribute('data-niveau', niveau);
    }
    el.hidden = false;
  }

  /* ============================================================
   *  Le transport
   * ============================================================ */
  function creerTransport() {
    var T = {
      nom: 'supabase',
      salle: null, role: null, recevoir: null,
      instance: 'b' + Math.random().toString(36).slice(2, 10),
      seq: 0,
      arrete: true,
      tient: false,
      moi: null,                 // uuid de la tablette
      // ce que cette page sait de la salle
      connu: { v: null, g: null, etape: null, etat: {}, etatObj: {}, dn: 0, synchro: false },
      retenues: { etape: null, etat: {} },   // valeurs posées ici, prioritaires un moment
      razAttendues: 0,
      dejaRecus: {},             // diffusions déjà reçues par le canal local
      vusRep: {},                // clé de réponse → t déjà transmis
      vusTablettes: {},
      vusIdees: {},
      depuis: null,              // horodatage serveur (ms) de la dernière lecture réussie
      depuisIdees: null,
      // la file des réponses (tablette)
      fileIdees: [], ideeEnCours: false, minuterieIdee: null, generationIdees: 0,
      file: [], presence: false, envoiEnCours: false, minuterieEnvoi: null, pauseEnvoiJusqua: 0,
      // la file du pilotage (conducteur, projection)
      pilotes: [], piloteEnCours: false, minuteriePilote: null, piloteRepriseA: 0,
      // relectures
      minuterie: null, minuterieIdees: null, echecs: 0, echecsPilote: 0,
      salleAbsente: false, sansSession: false, pasGestionnaire: false, fonctionAbsente: false,
      tablettes: 0, idees: 0, derniereReussite: 0,
      canal: null,
      ecouteurs: []
    };

    function emettre(m) {
      if (!T.recevoir || T.arrete) return;
      try { T.recevoir(m); } catch (e) { avertir('réception', e); }
    }
    function cleSession(suffixe) { return 'formation.seance.' + T.salle + '.' + suffixe; }
    function etapePremiere() {
      var d = (global.Seance && Array.isArray(global.Seance.deroule) && global.Seance.deroule.length)
        ? global.Seance.deroule : (global.SEANCE_DEROULE || []);
      return d[0] && d[0].id ? String(d[0].id) : null;
    }
    function ecouter(cible, type, f) { cible.addEventListener(type, f); T.ecouteurs.push([cible, type, f]); }

    /* ---------- appliquer un état venu de la base ---------- */
    function retenueActive(r) { return r && maintenant() < r.jusqua; }
    function appliquer(s, propre) {
      if (!s || typeof s !== 'object' || T.arrete) return;
      if (s.inconnue) { T.salleAbsente = true; return; }
      T.salleAbsente = false;
      if (typeof s.v !== 'number') return;
      if (!Object.prototype.hasOwnProperty.call(s, 'etat')) return;   // { v } : rien n'a changé
      if (!propre && T.connu.v !== null && s.v < T.connu.v) return;   // relecture partie avant un changement
      var premier = !T.connu.synchro;

      // la remise à zéro
      if (!premier && s.g !== T.connu.g) {
        T.connu.etat = {}; T.connu.etatObj = {}; T.vusRep = {}; T.vusTablettes = {};
        T.retenues = { etape: null, etat: {} };
        T.depuis = null;
        if (T.role === 'participer') { T.file = []; sauverFile(); }
        if (T.razAttendues > 0) T.razAttendues--; else emettre({ k: 'raz' });
      }
      /* la page s'ouvre : sa copie locale date peut-être d'avant une remise à zéro
         (une répétition, un autre jour). On ne la garde que si c'est la même partie. */
      var coffre = T.tient ? global.localStorage : global.sessionStorage;
      if (premier) {
        var gardee = lireJSON(coffre, cleSession('partie'), null);
        if (gardee !== s.g && (T.tient || gardee !== null)) {
          if (!T.tient) { T.file = []; sauverFile(); }
          emettre({ k: 'raz' });
        }
      }
      if (s.g !== T.connu.g) ecrireJSON(coffre, cleSession('partie'), s.g);
      T.connu.g = s.g;

      // l'état partagé, étape par étape (avant l'étape : elle se rend avec)
      var etat = s.etat || {};
      Object.keys(etat).forEach(function (eid) {
        var c = canon(etat[eid]);
        var r = T.retenues.etat[eid];
        if (retenueActive(r)) {
          if (r.canon !== c) return;          // une valeur posée ici, pas encore en base
          delete T.retenues.etat[eid];
        }
        if (T.connu.etat[eid] === c) return;
        T.connu.etat[eid] = c;
        T.connu.etatObj[eid] = etat[eid];
        emettre({ k: 'etat', etape: eid, patch: etat[eid] });
      });

      // l'étape courante
      if (s.etape) {
        var re = T.retenues.etape;
        var garder = retenueActive(re) && re.id !== s.etape;
        if (retenueActive(re) && re.id === s.etape) T.retenues.etape = null;
        if (!garder && s.etape !== T.connu.etape) {
          T.connu.etape = s.etape;
          emettre({ k: 'etape', id: s.etape, t: Number(s.depuis) || maintenant() });
        }
      }

      // les commandes diffusées (pas celles d'avant l'arrivée de la page)
      var dn = Number(s.dn) || 0;
      if (!premier) {
        (Array.isArray(s.diff) ? s.diff : []).forEach(function (d) {
          if (!d || !(Number(d.n) > T.connu.dn)) return;
          var src = String(d.src || '');
          if (src.indexOf(T.instance + ':') === 0 || T.dejaRecus[src]) return;
          if (d.m && typeof d.m === 'object') emettre(d.m);
        });
      }
      T.connu.dn = Math.max(T.connu.dn, dn);
      if (T.connu.v === null || s.v > T.connu.v) T.connu.v = s.v;
      if (premier) {
        T.connu.synchro = true;
        if (T.tient) servirPilotes();
      }
    }
    /* une retenue expirée sans que la base l'ait confirmée : relire tout l'état */
    function verifierRetenues() {
      var expiree = false, n = maintenant();
      if (T.retenues.etape && n >= T.retenues.etape.jusqua) { T.retenues.etape = null; expiree = true; }
      Object.keys(T.retenues.etat).forEach(function (eid) {
        if (n >= T.retenues.etat[eid].jusqua) { delete T.retenues.etat[eid]; expiree = true; }
      });
      if (expiree) T.connu.v = null;
    }
    function retenirEtape(id) {
      T.connu.etape = id;
      T.retenues.etape = { id: id, jusqua: maintenant() + RETENUE };
    }
    function retenirEtat(eid, patch) {
      var obj = fusion(T.connu.etatObj[eid], patch);
      T.connu.etatObj[eid] = obj;
      T.connu.etat[eid] = canon(obj);
      T.retenues.etat[eid] = { canon: T.connu.etat[eid], jusqua: maintenant() + RETENUE };
    }

    /* ---------- le bandeau ---------- */
    function majBandeau() {
      if (T.arrete) return;
      if (T.role === 'participer') {
        // trois échecs ET huit secondes sans réussite : un simple hoquet du wifi ne s'affiche pas
        if (T.echecs >= 3 && maintenant() - T.derniereReussite > 8000) montrer('alerte', 'Connexion perdue… vos réponses sont gardées, la page réessaie toute seule.');
        else montrer(null, '');
        return;
      }
      var lien = '<a href="' + new URL('../../prof/', location.href).href + '" target="_blank" rel="noopener">tableau de bord</a>';
      if (T.sansSession) return montrer('erreur', 'Base : connectez-vous au ' + lien + ' dans ce navigateur (compte gestionnaire). La page reprend seule.');
      if (T.pasGestionnaire) return montrer('erreur', 'Base : ce compte n’est pas celui du gestionnaire.');
      if (T.fonctionAbsente) return montrer('erreur', 'Base : la séance n’est pas encore installée (fichier 063 à pousser).');
      if (T.echecs >= 2 || T.echecsPilote >= 2) return montrer('alerte', 'Base : reconnexion… (la séance continue sur cet ordinateur)');
      if (T.role === 'conducteur' && T.connu.synchro) {
        var m = mesures.seance_lire, ms = m && m.ms.length ? m.ms[m.ms.length - 1] : null;
        return montrer('ok', 'Base · salle ' + T.salle + ' · ' + T.tablettes + ' tablette' + (T.tablettes > 1 ? 's' : '') +
          (ms != null ? ' · ' + ms + ' ms' : '') + (T.pilotes.length ? ' · ' + T.pilotes.length + ' en attente' : ''));
      }
      montrer(null, '');
    }

    /* ======================= TABLETTE ======================= */
    function chargerFile() {
      var f = lireJSON(global.sessionStorage, cleSession('envoi'), []);
      T.file = Array.isArray(f) ? f.filter(function (x) { return x && x.e && x.c != null; }) : [];
    }
    function sauverFile() { ecrireJSON(global.sessionStorage, cleSession('envoi'), T.file); }

    /* les idées : leur file, leur appel, leur identifiant. Une par appel, et
       pas dans la foulée d'un lot de réponses (sauf page qui se ferme). Une
       remise à zéro ne les jette pas (la base les garde aussi). */
    function chargerIdees() {
      var f = lireJSON(global.sessionStorage, cleSession('envoi-idees'), []);
      T.fileIdees = Array.isArray(f) ? f.filter(function (x) { return x && RE_UUID.test(x.p) && x.p !== T.moi && x.c != null; }) : [];
    }
    function sauverIdees() { ecrireJSON(global.sessionStorage, cleSession('envoi-idees'), T.fileIdees); }
    function mettreIdee(p, c, v) {
      if (!RE_UUID.test(p) || p === T.moi) { avertir('idée refusée : il lui faut son propre identifiant'); return; }
      T.fileIdees = T.fileIdees.filter(function (x) { return !(x.p === p && x.c === c); });
      T.fileIdees.push({ p: p, c: c, v: v === undefined ? null : v });
      sauverIdees();
      programmerIdee(alea(400, 1500));
    }
    function programmerIdee(ms) {
      clearTimeout(T.minuterieIdee);
      T.minuterieIdee = setTimeout(envoyerIdee, ms);
    }
    function envoyerIdee(urgent) {
      if (T.arrete || T.ideeEnCours || !T.fileIdees.length) return;
      if (!T.connu.synchro || T.salleAbsente) { programmerIdee(3000); return; }
      var x = T.fileIdees[0], attente = 0;
      T.ideeEnCours = true;
      rpc('seance_repondre', { p_code: T.salle, p_participant: x.p, p_reponses: [['idees', x.c, x.v]] }, null, { keepalive: urgent === true }).then(function (r) {
        reussite();
        if (r && r.fermee) { attente = 15000; return; }
        if (r && Array.isArray(r.refus) && r.refus.length) avertir('idée refusée par la base : ' + JSON.stringify(r.refus));
        T.fileIdees = T.fileIdees.filter(function (y) { return y !== x; });   // pas la version écrite entre-temps
        sauverIdees();
      }, function (e) {
        var n = nomErreur(e);
        if (n === 'SEANCE_LOT_TROP_GROS' || n === 'SEANCE_FORMAT' || n === 'SEANCE_TROP_DE_REPONSES') {
          avertir('idée abandonnée (' + n + ')');
          T.fileIdees = T.fileIdees.filter(function (y) { return y !== x; });
          sauverIdees();
          return;
        }
        if (n.indexOf('SEANCE_') !== 0 && n !== 'FONCTION_ABSENTE') echec(e);
        attente = n === 'SEANCE_TROP_VITE' ? 10000 : 15000;
        if (n === 'RESEAU') attente = delaiReprise();
      }).then(function () {
        T.ideeEnCours = false;
        if (T.fileIdees.length) programmerIdee(attente || 500);
      });
    }
    function mettreEnFile(e, c, v) {
      T.file = T.file.filter(function (x) { return !(x.e === e && x.c === c); });
      T.file.push({ e: e, c: c, v: v === undefined ? null : v });
      sauverFile();
      programmerEnvoi(DELAI_LOT);
    }
    function programmerEnvoi(ms) {
      clearTimeout(T.minuterieEnvoi);
      T.minuterieEnvoi = setTimeout(vider, Math.max(ms, T.pauseEnvoiJusqua - maintenant(), 0));
    }
    function vider(urgent) {
      if (T.arrete || T.envoiEnCours) return;
      if (!T.file.length && !T.presence) return;
      // salle pas encore ouverte (QR scanné avant l'heure) : on garde, sans
      // frapper la base ; la relecture qui la trouvera relancera l'envoi
      if (!T.connu.synchro || T.salleAbsente) return;
      if (!urgent && maintenant() < T.pauseEnvoiJusqua) { programmerEnvoi(0); return; }
      var lot = T.file.slice(0, LOT_MAX);
      T.envoiEnCours = true;
      var corps = { p_code: T.salle, p_participant: T.moi, p_reponses: lot.map(function (x) { return [x.e, x.c, x.v]; }) };
      if (T.connu.g != null) corps.p_g = T.connu.g;
      rpc('seance_repondre', corps, null, { keepalive: !!urgent }).then(function (r) {
        reussite();
        if (r && r.raz) { T.file = []; sauverFile(); T.connu.v = null; relireBientot(0); return; }   // remise à zéro entre-temps
        if (r && r.fermee) { T.pauseEnvoiJusqua = maintenant() + 15000; return; }                    // on garde, on attend
        T.presence = false;
        // ne retirer que ce qui n'a pas été remplacé pendant l'envoi
        T.file = T.file.filter(function (x) { return lot.indexOf(x) < 0; });
        sauverFile();
        if (r && Array.isArray(r.refus) && r.refus.length) avertir('réponses refusées par la base : ' + JSON.stringify(r.refus));
        if (r && typeof r.v === 'number' && T.connu.v !== null && r.v > T.connu.v) relireBientot(0);
      }, function (e) {
        var n = nomErreur(e);
        if (n === 'SEANCE_TROP_VITE') { T.pauseEnvoiJusqua = maintenant() + 10000; return; }
        if (n === 'SEANCE_LOT_TROP_GROS' || n === 'SEANCE_FORMAT' || n === 'SEANCE_TROP_DE_REPONSES') {
          avertir('lot abandonné (' + n + ')');
          T.file = T.file.filter(function (x) { return lot.indexOf(x) < 0; });
          sauverFile();
          return;
        }
        if (n === 'SEANCE_INCONNUE' || n === 'SEANCE_COMPLETE' || n === 'FONCTION_ABSENTE') {
          T.pauseEnvoiJusqua = maintenant() + 15000;
          return;
        }
        echec(e);
        T.pauseEnvoiJusqua = maintenant() + delaiReprise();
      }).then(function () {
        T.envoiEnCours = false;
        if (T.file.length || T.presence) programmerEnvoi(DELAI_LOT);
      });
    }
    function boucleTablette() {
      if (T.arrete) return;
      clearTimeout(T.minuterie);
      verifierRetenues();
      rpc('seance_etat', { p_code: T.salle, p_version: T.connu.synchro ? T.connu.v : null }).then(function (s) {
        appliquer(s, false);
        reussite();
        if ((T.file.length || T.presence) && T.connu.synchro && !T.salleAbsente && !T.envoiEnCours) programmerEnvoi(0);
      }, echec).then(function () {
        if (T.arrete) return;
        var d;
        if (T.echecs) d = delaiReprise();
        else if (T.salleAbsente) d = RELECTURE_SALLE_ABSENTE;
        else if (document.hidden) d = RELECTURE_CACHEE;
        else d = alea(RELECTURE_MIN, RELECTURE_MAX);
        T.minuterie = setTimeout(boucleTablette, d);
      });
    }

    /* =================== CONDUCTEUR, PROJECTION =================== */
    function piloter(action, donnee) {
      // regrouper ce qui s'accumule pendant une coupure
      var dernier = T.pilotes[T.pilotes.length - 1];
      if (dernier && !dernier.enVol && dernier.action === action) {
        if (action === 'etape') { dernier.donnee = donnee; return servirPilotes(); }
        if (action === 'etat' && dernier.donnee.etape === donnee.etape) {
          dernier.donnee = { etape: donnee.etape, patch: fusion(dernier.donnee.patch, donnee.patch) };
          return servirPilotes();
        }
      }
      if (T.pilotes.length > 200) T.pilotes.splice(1, 1); // file bornée (l'ouverture reste en tête)
      T.pilotes.push({ action: action, donnee: donnee || {} });
      servirPilotes();
    }
    function rouvrir() {
      T.connu.synchro = false;
      if (!T.pilotes.length || T.pilotes[0].action !== 'ouvrir') {
        T.pilotes.unshift({ action: 'ouvrir', donnee: { etape: T.connu.etape || etapePremiere() } });
      }
    }
    function servirPilotes(force) {
      if (T.arrete || T.piloteEnCours || !T.pilotes.length) return;
      if (!force && maintenant() < T.piloteRepriseA) return;   // on attend la fin du délai de reprise
      var x = T.pilotes[0];
      if (x.action !== 'ouvrir' && !T.connu.synchro) return; // l'ouverture d'abord
      T.piloteEnCours = true;
      x.enVol = true;
      clearTimeout(T.minuteriePilote);
      rpcProf('seance_piloter', { p_code: T.salle, p_action: x.action, p_donnee: x.donnee }).then(function (s) {
        T.pilotes.shift();
        T.echecsPilote = 0;
        T.sansSession = false; T.pasGestionnaire = false; T.fonctionAbsente = false;
        appliquer(s, true);
        if (x.action === 'ouvrir' && T.depuis === null) relireBientot(0);
        majBandeau();
        return 0;
      }, function (e) {
        x.enVol = false;
        var n = nomErreur(e);
        if (n === 'SANS_SESSION' || n === 'SESSION_EXPIREE') { T.sansSession = true; majBandeau(); return 5000; }
        if (n === 'SEANCE_PAS_GESTIONNAIRE') { T.pasGestionnaire = true; majBandeau(); return 15000; }
        if (n === 'FONCTION_ABSENTE') { T.fonctionAbsente = true; majBandeau(); return 15000; }
        if (n === 'SEANCE_INCONNUE') { rouvrir(); return 0; }
        if (n === 'RESEAU' || n === 'JETON' || (e && e.statut >= 500)) {
          T.echecsPilote++; majBandeau();
          return Math.min(15000, 1000 * Math.pow(2, T.echecsPilote)) + alea(0, 500);
        }
        avertir('pilotage « ' + x.action + ' » refusé (' + n + ')', e);
        T.pilotes.shift();
        return 0;
      }).then(function (delai) {
        T.piloteEnCours = false;
        T.piloteRepriseA = maintenant() + (delai || 0);
        if (T.pilotes.length) T.minuteriePilote = setTimeout(function () { servirPilotes(true); }, delai || 0);
      });
    }
    function boucleLecture() {
      if (T.arrete) return;
      clearTimeout(T.minuterie);
      if (!T.connu.synchro) { // l'ouverture n'a pas encore abouti
        servirPilotes();
        T.minuterie = setTimeout(boucleLecture, 1000);
        return;
      }
      verifierRetenues();
      var corps = { p_code: T.salle, p_version: T.connu.v };
      if (T.depuis !== null) corps.p_depuis = new Date(T.depuis - RECOUVREMENT).toISOString();
      rpcProf('seance_lire', corps).then(function (r) {
        T.sansSession = false; T.pasGestionnaire = false; T.fonctionAbsente = false;
        var g = T.connu.g;
        appliquer(r, false);
        if (r && typeof r.g === 'number' && r.g !== g && g !== null) { T.depuis = null; } // remise à zéro : tout relire
        else {
          livrerReponses(r && r.rep);
          livrerVus(r && r.vus);
          if (r && typeof r.maintenant === 'number') T.depuis = r.maintenant;
        }
        T.tablettes = Object.keys(T.vusTablettes).length;   // sans les identifiants des idées, que la base compte aussi
        T.idees = Number(r && r.idees) || 0;
        reussite();
      }, function (e) {
        var n = nomErreur(e);
        if (n === 'SANS_SESSION' || n === 'SESSION_EXPIREE') T.sansSession = true;
        else if (n === 'SEANCE_PAS_GESTIONNAIRE') T.pasGestionnaire = true;
        else if (n === 'FONCTION_ABSENTE') T.fonctionAbsente = true;
        else if (n === 'SEANCE_INCONNUE') rouvrir();
        echec(e);
      }).then(function () {
        if (T.arrete) return;
        T.minuterie = setTimeout(boucleLecture, T.echecs ? delaiReprise() : (T.sansSession ? 5000 : RELECTURE_PROJECTION));
      });
    }
    function livrerReponses(liste) {
      if (!Array.isArray(liste)) return;
      liste.forEach(function (x) {
        if (!Array.isArray(x) || x.length < 5) return;
        var k = x[0] + '\u0001' + x[1] + '\u0001' + x[2];
        if (T.vusRep[k] === x[4]) return;   // déjà transmise (relecture recouvrante)
        T.vusRep[k] = x[4];
        emettre({ k: 'rep', etape: x[0], cle: x[1], p: x[2], v: x[3], t: x[4] });
      });
    }
    /* l'identifiant d'une fiche d'idées n'est pas une tablette de plus */
    function pourUneIdee(p) { var S = global.Seance; return !!(S && S.estIdPrive && S.estIdPrive(p)); }
    function livrerVus(liste) {
      if (!Array.isArray(liste)) return;
      var vus = {}, n = 0;
      liste.forEach(function (x) {
        if (!Array.isArray(x) || !x[0] || T.vusTablettes[x[0]] || pourUneIdee(x[0])) return;
        T.vusTablettes[x[0]] = 1;
        vus[x[0]] = Number(x[1]) || maintenant();
        n++;
      });
      // un seul message pour toutes les tablettes nouvelles : un « bonjour »
      // par tablette ferait répondre la page par un instantané à chaque fois
      if (n) emettre({ k: 'instantane', donnees: { vus: vus } });
    }
    function boucleIdees() {
      if (T.arrete) return;
      clearTimeout(T.minuterieIdees);
      var suite = function () { if (!T.arrete) T.minuterieIdees = setTimeout(boucleIdees, RELECTURE_IDEES); };
      if (!T.connu.synchro || T.sansSession || T.pasGestionnaire) return suite();
      var corps = { p_code: T.salle };
      if (T.depuisIdees !== null) corps.p_depuis = new Date(T.depuisIdees - RECOUVREMENT).toISOString();
      var gi = T.generationIdees;
      rpcProf('seance_idees_lire', corps).then(function (liste) {
        if (gi !== T.generationIdees) return;   // effacées pendant la lecture
        (Array.isArray(liste) ? liste : []).forEach(function (i) {
          if (!i || !i.p || !i.contenu || typeof i.contenu !== 'object') return;
          var t = Number(i.t) || maintenant();
          if (T.depuisIdees === null || t > T.depuisIdees) T.depuisIdees = t;
          Object.keys(i.contenu).forEach(function (cle) {
            var k = i.p + '\u0001' + cle;
            if (T.vusIdees[k] === t) return;
            T.vusIdees[k] = t;
            emettre({ k: 'rep', etape: 'idees', cle: cle, p: i.p, v: i.contenu[cle], t: t });
          });
        });
      }, function (e) { avertir('idées non relues (' + nomErreur(e) + ')'); }).then(suite);
    }

    /* le canal local entre le conducteur et la projection d'un même navigateur */
    function ouvrirCanal() {
      try {
        T.canal = new BroadcastChannel('formation-seance-base-' + T.salle);
        T.canal.onmessage = function (ev) {
          var x = ev && ev.data;
          if (!x || !x.m || x.src === T.instance) return;
          var m = x.m;
          if (m.k === 'etape') retenirEtape(m.id);
          else if (m.k === 'etat') retenirEtat(m.etape, m.patch || {});
          else if (m.k === 'raz') { T.razAttendues++; T.connu.etat = {}; T.connu.etatObj = {}; T.retenues = { etape: null, etat: {} }; }
          if (x.u) T.dejaRecus[x.u] = 1;
          emettre(m);
        };
      } catch (e) { T.canal = null; }
    }
    function surCanal(m, u) {
      if (!T.canal) return;
      try { T.canal.postMessage({ src: T.instance, m: m, u: u || null }); } catch (e) { /* message non clonable */ }
    }

    /* ---------- réussites et échecs ---------- */
    function reussite() {
      var avant = T.echecs;
      T.echecs = 0;
      T.derniereReussite = maintenant();
      if (avant) { // le réseau revient : vider ce qui attendait
        if (T.role === 'participer') programmerEnvoi(0); else servirPilotes(true);
      }
      majBandeau();
    }
    function echec(e) {
      T.echecs++;
      var n = nomErreur(e);
      if (T.echecs === 1 || T.echecs % 10 === 0) avertir('base injoignable (' + n + ', essai ' + T.echecs + ')');
      majBandeau();
    }
    function delaiReprise() { return Math.min(15000, 1000 * Math.pow(2, Math.min(T.echecs, 4))) + alea(0, 1000); }
    function relireBientot(ms) {
      clearTimeout(T.minuterie);
      T.minuterie = setTimeout(T.role === 'participer' ? boucleTablette : boucleLecture, ms || 0);
    }

    /* ======================= l'interface ======================= */
    T.demarrer = function (salle, role, recevoir) {
      T.salle = String(salle || 'DEMO').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 16) || 'DEMO';
      T.role = role;
      T.recevoir = recevoir;
      T.arrete = false;
      T.tient = (role === 'conducteur' || role === 'projeter');
      if (role === 'participer') {
        var u = lireJSON(global.sessionStorage, cleSession('base'), null);
        T.moi = (u && RE_UUID.test(u.id)) ? u.id : uuid4();
        ecrireJSON(global.sessionStorage, cleSession('base'), { id: T.moi });
        chargerFile();
        chargerIdees();
        if (T.file.length) programmerEnvoi(500);
        if (T.fileIdees.length) programmerIdee(alea(1000, 2500));
        boucleTablette();
        ecouter(document, 'visibilitychange', function () {
          if (document.hidden) { vider(true); envoyerIdee(true); } else { relireBientot(0); programmerEnvoi(0); if (T.fileIdees.length) programmerIdee(500); }
        });
        ecouter(global, 'pagehide', function () { vider(true); envoyerIdee(true); });
      } else if (T.tient) {
        ouvrirCanal();
        T.pilotes.unshift({ action: 'ouvrir', donnee: { etape: etapePremiere() } });
        boucleLecture();
        if (role === 'conducteur' && global.top === global.self) T.minuterieIdees = setTimeout(boucleIdees, 1500);
        ecouter(global, 'storage', function (ev) {
          if (ev.key === CLE_PROF && T.sansSession) { T.sansSession = false; servirPilotes(true); relireBientot(200); }
        });
        ecouter(document, 'visibilitychange', function () { if (!document.hidden) relireBientot(0); });
      }
      ecouter(global, 'online', function () { relireBientot(0); if (T.role === 'participer') programmerEnvoi(0); else servirPilotes(true); });
      if (document.body) majBandeau(); else ecouter(document, 'DOMContentLoaded', majBandeau);
    };

    T.envoyer = function (msg) {
      if (!msg || typeof msg !== 'object' || T.arrete) return;
      if (T.role === 'participer') {
        if (msg.k === 'rep' && msg.etape === 'idees' && msg.cle != null) mettreIdee(String(msg.p), String(msg.cle), msg.v);
        else if (msg.k === 'rep' && msg.etape != null && msg.cle != null) mettreEnFile(String(msg.etape), String(msg.cle), msg.v);
        else if (msg.k === 'bonjour') { T.presence = true; programmerEnvoi(0); }
        return; // une tablette ne pilote rien
      }
      if (!T.tient) return;
      switch (msg.k) {
        case 'etape':
          // l'annonce faite au démarrage d'une page vient de sa copie locale :
          // la base fait foi
          if (msg.annonce) return;
          retenirEtape(msg.id);
          surCanal(msg);
          piloter('etape', { id: msg.id });
          break;
        case 'etat':
          if (!msg.etape || !msg.patch || typeof msg.patch !== 'object') return;
          retenirEtat(msg.etape, msg.patch);
          surCanal(msg);
          piloter('etat', { etape: msg.etape, patch: msg.patch });
          break;
        case 'raz':
          T.razAttendues++;
          T.connu.etat = {}; T.connu.etatObj = {}; T.retenues = { etape: null, etat: {} };
          T.vusRep = {}; T.vusTablettes = {}; T.vusIdees = {}; T.depuis = null; T.depuisIdees = null;
          surCanal(msg);
          T.pilotes = T.pilotes.filter(function (x) { return x.enVol || x.action === 'ouvrir'; });
          piloter('raz', { etape: etapePremiere() });
          break;
        case 'cmd':
          var u = T.instance + ':' + (++T.seq);
          surCanal(msg, u);
          piloter('diffuser', { msg: msg, src: u });
          break;
        default:
          // rep (simulation), simu, bonjour, instantane : cet ordinateur seulement
          surCanal(msg);
      }
    };

    T.arreter = function () {
      T.arrete = true;
      clearTimeout(T.minuterie); clearTimeout(T.minuterieIdees);
      clearTimeout(T.minuterieEnvoi); clearTimeout(T.minuteriePilote); clearTimeout(T.minuterieIdee);
      if (T.role === 'participer' && T.file.length) vider(true);
      T.ecouteurs.forEach(function (x) { x[0].removeEventListener(x[1], x[2]); });
      T.ecouteurs = [];
      if (T.canal) { try { T.canal.close(); } catch (e) { /* rien */ } T.canal = null; }
      montrer(null, '');
    };

    /* efface les fiches de CETTE salle (063 : le gestionnaire seul en a le droit) */
    T.effacerIdees = function () {
      if (T.arrete || T.role !== 'conducteur') return Promise.reject(erreur('SANS_BASE'));
      return jetonProf().then(function (j) {
        return fetch(URL_PROJET + '/rest/v1/seance_idees?salle=eq.' + encodeURIComponent(T.salle), {
          method: 'DELETE', cache: 'no-store', credentials: 'omit', headers: { apikey: CLE_ANON, Authorization: 'Bearer ' + j, Prefer: 'return=minimal' }
        });
      }).then(function (r) {
        if (!r.ok) throw erreur('HTTP_' + r.status);
        T.generationIdees++; T.vusIdees = {}; T.depuisIdees = null; T.idees = 0;
      });
    };

    T.etat = function () {
      var m = {};
      Object.keys(mesures).forEach(function (k) {
        var x = mesures[k], l = x.ms.slice().sort(function (a, b) { return a - b; });
        m[k] = { n: x.n, erreurs: x.erreurs, mediane: l.length ? l[Math.floor(l.length / 2)] : null, p95: l.length ? l[Math.floor(l.length * 0.95)] : null };
      });
      return {
        role: T.role, salle: T.salle, synchro: T.connu.synchro, version: T.connu.v, generation: T.connu.g,
        etape: T.connu.etape, salleAbsente: T.salleAbsente, echecs: T.echecs, sansSession: T.sansSession,
        pasGestionnaire: T.pasGestionnaire, fonctionAbsente: T.fonctionAbsente,
        fileReponses: T.file.length, fileIdees: T.fileIdees.length, filePilotage: T.pilotes.length,
        tablettes: T.tablettes, idees: T.idees, mesures: m
      };
    };
    return T;
  }

  /* ============================================================
   *  Le test de charge : N tablettes simulées depuis cet ordinateur
   *  (le serveur est mesuré ; le wifi de l'amphi, non)
   * ============================================================ */
  function centile(l, p) { if (!l.length) return null; var s = l.slice().sort(function (a, b) { return a - b; }); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; }
  function testerCharge(n, secondes) {
    var salle = (global.Seance && global.Seance.salle) || 'DEMO';
    if (!/^CHARGE/.test(salle)) return Promise.reject(erreur('Le test de charge ne tourne que dans une salle CHARGE… (?salle=CHARGE)'));
    n = Math.max(1, Math.min(400, Math.round(Number(n) || 200)));
    secondes = Math.max(20, Math.min(900, Math.round(Number(secondes) || 120)));
    var fin = maintenant() + secondes * 1000;
    var res = { n: 0, ok: 0, erreurs: {}, ms: {}, debut: maintenant() };
    var panneau = null;
    function noter(nom, t0, e) {
      res.n++;
      (res.ms[nom] || (res.ms[nom] = [])).push(maintenant() - t0);
      if (e) { var k = nom + ' · ' + nomErreur(e); res.erreurs[k] = (res.erreurs[k] || 0) + 1; } else res.ok++;
    }
    function appel(nom, corps, prof) {
      var t0 = maintenant();
      return (prof ? rpcProf(nom, corps) : rpc(nom, corps)).then(function (r) { noter(nom, t0, null); return r; },
        function (e) { noter(nom, t0, e); return null; });
    }
    function afficher(final) {
      if (!document.body) return;
      if (!panneau) { poserStyle(); panneau = document.createElement('section'); panneau.className = 's-base-charge'; panneau.setAttribute('aria-live', 'polite'); document.body.appendChild(panneau); }
      var duree = Math.max(1, (maintenant() - res.debut) / 1000);
      var lignes = Object.keys(res.ms).map(function (k) {
        var l = res.ms[k];
        return '<tr><td>' + k + '</td><td>' + l.length + '</td><td>' + (l.length / duree).toFixed(1) + '</td><td>' + centile(l, 0.5) + '</td><td>' + centile(l, 0.95) + '</td><td>' + Math.max.apply(null, l) + '</td></tr>';
      }).join('');
      var errs = Object.keys(res.erreurs).map(function (k) { return '<li>' + k + ' : ' + res.erreurs[k] + '</li>'; }).join('') || '<li>aucune</li>';
      panneau.innerHTML = '<h2>Test de charge · ' + n + ' tablettes · salle ' + salle + '</h2>' +
        '<p>' + (final ? 'Terminé' : 'En cours') + ' : ' + Math.round(duree) + ' s sur ' + secondes + ' · ' + res.n + ' requêtes · ' + (res.n / duree).toFixed(1) + ' par seconde</p>' +
        '<table><tr><th>fonction</th><th>appels</th><th>par s</th><th>médiane ms</th><th>95 % ms</th><th>max ms</th></tr>' + lignes + '</table>' +
        '<p>Erreurs :</p><ul>' + errs + '</ul>' +
        (final ? '<button type="button" data-fermer>Fermer</button>' : '');
      var b = panneau.querySelector('[data-fermer]');
      if (b) b.onclick = function () { panneau.remove(); };
    }
    var minuteries = [];
    function plus_tard(f, ms) { minuteries.push(setTimeout(f, ms)); }
    var version = null;
    return appel('seance_piloter', { p_code: salle, p_action: 'ouvrir', p_donnee: { etape: 'accueil' } }, true).then(function (s) {
      if (!s) throw erreur('ouverture impossible : ' + JSON.stringify(res.erreurs));
      return appel('seance_piloter', { p_code: salle, p_action: 'raz', p_donnee: { etape: 'accueil' } }, true);
    }).then(function (s) {
      var g = s ? s.g : null;
      // le conducteur : une sous-diapo toutes les 10 s, une étape toutes les 30 s
      var k = 0;
      (function conduire() {
        if (maintenant() > fin) return;
        k++;
        var p = k % 3 === 0 ? appel('seance_piloter', { p_code: salle, p_action: 'etape', p_donnee: { id: ['meteo', 'nuage', 'mots', 'balade'][k % 4] } }, true)
          : appel('seance_piloter', { p_code: salle, p_action: 'etat', p_donnee: { etape: 'meteo', patch: { vue: k } } }, true);
        p.then(function () { plus_tard(conduire, 10000); });
      })();
      // la projection : une lecture toutes les 2 s
      var depuis = null, vproj = null;
      (function projeter() {
        if (maintenant() > fin) return;
        var corps = { p_code: salle, p_version: vproj };
        if (depuis) corps.p_depuis = new Date(depuis - RECOUVREMENT).toISOString();
        appel('seance_lire', corps, true).then(function (r) {
          if (r) { depuis = r.maintenant; vproj = r.v; }
          plus_tard(projeter, RELECTURE_PROJECTION);
        });
      })();
      // les tablettes
      for (var i = 0; i < n; i++) (function (i) {
        var moi = uuid4(), v = null;
        function relire() {
          if (maintenant() > fin) return;
          appel('seance_etat', { p_code: salle, p_version: v }).then(function (s) {
            if (s && typeof s.v === 'number') v = s.v;
            plus_tard(relire, alea(RELECTURE_MIN, RELECTURE_MAX));
          });
        }
        function repondre(reponses) {
          if (maintenant() > fin) return;
          appel('seance_repondre', { p_code: salle, p_participant: moi, p_reponses: reponses, p_g: g });
        }
        plus_tard(function () { repondre([]); relire(); }, alea(0, 5000));
        plus_tard(function () { repondre([['meteo', 'place', { b: 'c', x: i % 9, y: i % 8 }], ['meteo', 'meteo', ['soleil', 'nuage', 'pluie'][i % 3]]]); }, alea(5000, 30000));
        plus_tard(function () { repondre([['nuage', 'mot', ['curiosité', 'outil', 'inquiétude'][i % 3]]]); }, alea(20000, 45000));
        // les mots partent au fil des touchers : trois envois par tablette
        [['api'], ['api', 'benchmark'], ['api', 'benchmark', 'token']].forEach(function (mots, k) {
          plus_tard(function () { repondre([['mots', 'inconnus', mots]]); }, 40000 + k * 4000 + alea(0, 25000));
        });
        (function traces() {
          plus_tard(function () {
            if (maintenant() > fin) return;
            repondre([['traces', 'resume', { actif: 120, inactif: 30, touches: 42, sorties: 1, etapes: ['accueil', 'meteo', 'nuage'] }]]);
            traces();
          }, alea(20000, 60000));
        })();
      })(i);
      var ecran = setInterval(function () { afficher(false); }, 1000);
      return attendre(secondes * 1000 + 6000).then(function () {
        clearInterval(ecran);
        minuteries.forEach(clearTimeout);
        return appel('seance_piloter', { p_code: salle, p_action: 'raz', p_donnee: { etape: 'accueil' } }, true);
      }).then(function () {
        return appel('seance_piloter', { p_code: salle, p_action: 'fermer' }, true);
      }).then(function () {
        afficher(true);
        var rapport = { tablettes: n, secondes: secondes, requetes: res.n, parSeconde: +(res.n / ((maintenant() - res.debut) / 1000)).toFixed(1), erreurs: res.erreurs, fonctions: {} };
        Object.keys(res.ms).forEach(function (k) { rapport.fonctions[k] = { appels: res.ms[k].length, mediane: centile(res.ms[k], 0.5), p95: centile(res.ms[k], 0.95), max: Math.max.apply(null, res.ms[k]) }; });
        try { console.log('[séance · base] test de charge', JSON.stringify(rapport)); } catch (e) { /* rien */ }
        global.SeanceBase.dernierTest = rapport;
        return rapport;
      });
    });
  }

  /* ============================================================
   *  Le branchement
   * ============================================================ */
  var params = new URLSearchParams(location.search);
  function demande() {
    var b = params.get('base');
    if (b === '1' || b === 'oui' || b === 'true') return true;
    if (b === '0' || b === 'non' || b === 'false') return false;
    var c = global.SEANCE_CONFIG;
    return !!(c && typeof c === 'object' && c.transport === 'supabase');
  }
  var transport = creerTransport();
  global.SeanceBase = {
    transport: transport,
    etat: function () { return transport.etat(); },
    // Diapason, dans le cadre de la projection, travaille avec cette session (quiz-commun.js)
    sessionProf: lireSessionProf,
    jetonProf: jetonProf,
    testerCharge: testerCharge,
    dernierTest: null,
    atelier: function () {
      if (transport.arrete) return null;
      return { url: URL_PROJET + '/functions/v1/seance-atelier', cle: CLE_ANON, salle: transport.salle, moi: transport.moi };
    },
    effacerIdees: function () { return transport.effacerIdees(); },
    // le quiz de secours : les questions se lisent dans Diapason, avec la session du gestionnaire
    quiz: function (salle) {
      return jetonProf().then(function (j) {
        return fetch(URL_PROJET + '/rest/v1/quiz_quiz?select=titre,questions&order=modifie_le.desc&limit=1&salle=eq.' + encodeURIComponent(salle),
          { headers: { apikey: CLE_ANON, Authorization: 'Bearer ' + j }, cache: 'no-store', credentials: 'omit' });
      }).then(function (r) {
        if (!r.ok) throw erreur('HTTP_' + r.status);
        return r.json();
      }).then(function (l) { return (l && l[0]) || null; });
    },
    demandes: function (debut) {
      if (transport.arrete) return Promise.reject(erreur('SANS_BASE'));
      var chemin = '/rest/v1/seance_atelier_demandes?select=modele,tache,etat,cout,jetons_lus,jetons_ecrits&etat=neq.annule&order=cree_le&limit=2000' +
        '&salle=eq.' + encodeURIComponent(transport.salle) + '&cree_le=gte.' + encodeURIComponent(new Date(Number(debut) || 0).toISOString());
      return jetonProf().then(function (j) {
        return fetch(URL_PROJET + chemin, { headers: { apikey: CLE_ANON, Authorization: 'Bearer ' + j }, cache: 'no-store' });
      }).then(function (r) {
        if (!r.ok) throw erreur('HTTP_' + r.status);
        return r.json();
      });
    }
  };
  if (!global.Seance || typeof global.Seance.utiliserTransport !== 'function') {
    if (demande()) avertir('Seance.utiliserTransport absent : la séance reste en transport local');
    return;
  }
  // proposé dans tous les cas : le noyau ne le branche que si ?base=1 ou
  // SEANCE_CONFIG.transport === 'supabase' (la config peut arriver après ce script)
  global.Seance.utiliserTransport(transport);

  // ?charge=N : le test de charge, lancé par le conducteur une fois la page prête
  if (params.get('charge') && demande()) {
    var lancer = function () {
      if (global.Seance.role !== 'conducteur') return;
      testerCharge(params.get('charge'), params.get('duree')).catch(function (e) { avertir('test de charge', e); montrer('erreur', 'Test de charge : ' + (e.message || e)); });
    };
    if (document.readyState === 'complete') setTimeout(lancer, 1500);
    else global.addEventListener('load', function () { setTimeout(lancer, 1500); });
  }
})(window);
