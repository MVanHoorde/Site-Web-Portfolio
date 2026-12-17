/* ============================================================
 *  seance.js — le noyau de la séance du 18/12 (window.Seance), v2
 *
 *  Trois pages, un même noyau :
 *    index.html      le conducteur (ordinateur de Loïc)
 *    projeter.html   l'écran projeté (16:9)
 *    participer.html la tablette des collègues
 *  Chaque page finit par Seance.demarrer('conducteur'|'projeter'|'participer').
 *
 *  Une étape = un module, déclaré par etapes/<type>.js :
 *    Seance.enregistrer('meteo', {
 *      projeter(el, ctx)    → renvoie éventuellement une fonction quitter()
 *      participer(el, ctx)  → absent : « Regardez l'écran 👀 »
 *      conducteur(el, ctx)  → facultatif : boutons propres à l'étape
 *      avancer(ctx), reculer(ctx) → true si la touche est consommée
 *                             (sous-diapos : passer par ctx.etat / ctx.poser,
 *                              ils sont appelés par la page qui navigue)
 *      simuler(p, ctx)      → [[cle, valeur, delaiMs], …] pour un faux participant
 *      pilotageProjete      → false : le pilotage ne paraît pas dans la vue
 *                             conducteur projetée (touche V)
 *      enQuittant           → { cle: valeur, … } : l'état remis ainsi quand on
 *                             passe à une autre étape (une idée montrée, un
 *                             panneau ouvert ne reviennent pas seuls)
 *    });
 *
 *  ctx (même forme pour les trois rôles) :
 *    etape, role, repondre(cle, v), maReponse(cle), reponses(cle, etapeId?),
 *    toutes(etapeId?), surChangement(cb), commande(nom, d), surCommande(cb),
 *    etat, poser(patch), participants(), profil(), reduireMouvement, simulation
 *    + tablettes(), enchainer(), etatDe(id), surEtat(cb)
 *    + monter(etapeId, el) (v2) : la projection d'une autre étape dans el
 *    + vueProjetee (v2) : vrai pour le pilotage montré sur la projection
 *
 *  API de page (v2, CONTRAT.md § 4) :
 *    Seance.repondre(etapeId, cle, v)  réponse hors étape courante (idées, traces…)
 *    Seance.reponses(etapeId, cle) · Seance.toutes(etapeId)
 *    Seance.surReponse(cb)   cb(etapeId, cle, p, v) ; tablette : les siennes
 *    Seance.surEtape(cb)     cb(etape) à chaque changement d'étape
 *    Seance.utiliserTransport(t)  t = { demarrer(salle, role, recevoir),
 *                                       envoyer(msg), arreter() }
 *    Seance.montrerPage(oui) · Seance.vue()  la vue conducteur projetée
 *
 *  Transport : LOCAL par défaut, BroadcastChannel('formation-seance-' + salle).
 *  Un autre transport (la base) se branche par Seance.utiliserTransport(t),
 *  pris seulement si l'adresse porte ?base=1 ou si
 *  window.SEANCE_CONFIG = { transport: 'supabase' }.
 *  Conducteur et projection tiennent le magasin, copié dans
 *  localStorage['formation.seance.' + salle] (rien d'identifiant). Le
 *  participant garde son id et ses réponses en sessionStorage.
 *
 *  Réponses PRIVÉES (défaut : 'idees', le formulaire nominatif) : seul le
 *  conducteur en garde les valeurs ; ailleurs (projection, tablettes,
 *  localStorage, instantanés) elles sont réduites à {v: null, t} — on peut
 *  les compter, jamais les lire. SEANCE_CONFIG.privees remplace la liste.
 *  Elles portent un AUTRE identifiant que le reste : celui que donne
 *  l'appelant (Seance.repondre(etape, cle, v, idPrive)), tiré au hasard par
 *  Seance.idPrive(). Aucun message ne porte les deux : rien ne relie un nom
 *  aux réponses anonymes. Ces identifiants ne comptent ni comme tablettes
 *  ni comme « ont répondu ».
 *  Réponses TECHNIQUES (défaut : 'traces' et 'reactions') : comptées comme tablettes vues,
 *  pas comme « ont répondu ». SEANCE_CONFIG.techniques remplace la liste.
 *
 *  Robustesse : un module qui plante n'arrête pas la séance (try/catch,
 *  avertissement discret en console). Tout se nettoie à chaque changement
 *  d'étape (quitter(), abonnements, montages, minuteries de la simulation).
 * ============================================================ */
(function (global) {
  'use strict';

  var params = new URLSearchParams(location.search);
  var salle = String(params.get('salle') || 'DEMO').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 16) || 'DEMO';
  var CLE = 'formation.seance.' + salle;
  var CLE_MOI = 'formation.seance.moi';
  var CLE_MES = 'formation.seance.' + salle + '.mes';
  var CLE_PROFIL = 'formation.seance.' + salle + '.profil';
  var CLE_DEBUT = 'formation.seance.' + salle + '.debut';
  var SEANCE = '_seance'; // id réservé : l'état commun à la séance (vue, heure de début)
  var instance = Math.random().toString(36).slice(2, 10);
  var reduire = false;
  try { reduire = global.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* rien */ }

  var modules = {};
  var role = null;
  var deroule = [];      // les étapes du déroulé (celles où l'on s'arrête)
  var toutesEtapes = []; // … et celles portées par une autre (« dans ») : le nuage dans la météo
  var demarre = false;

  /* ---------- petits outils ---------- */
  function avertir(quoi, err) {
    try { console.warn('[séance] ' + quoi + (err ? ' : ' + (err && err.message ? err.message : err) : '')); } catch (e) { /* rien */ }
  }
  function essayer(quoi, fn) {
    try { return fn(); } catch (e) { avertir(quoi, e); return undefined; }
  }
  function lireJSON(stock, cle, defaut) {
    try { var t = stock.getItem(cle); return t ? JSON.parse(t) : defaut; } catch (e) { return defaut; }
  }
  function ecrireJSON(stock, cle, val) {
    try { stock.setItem(cle, JSON.stringify(val)); } catch (e) { /* stockage plein ou refusé */ }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hhmm(min) {
    min = ((Math.round(min) % 1440) + 1440) % 1440;
    var h = Math.floor(min / 60), m = min % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }

  /* ---------- la configuration (lue au démarrage : SEANCE_CONFIG peut
     être posée par un script chargé après celui-ci) ---------- */
  function lireConfig() {
    var c = global.SEANCE_CONFIG;
    return (c && typeof c === 'object') ? c : {};
  }
  function listeConfig(nom, defaut) {
    var v = lireConfig()[nom];
    return Array.isArray(v) ? v.map(String) : defaut;
  }
  var privees = ['idees'];
  var techniques = ['traces', 'reactions'];
  function estPrivee(etapeId) { return privees.indexOf(etapeId) >= 0; }
  function estTechnique(etapeId) { return techniques.indexOf(etapeId) >= 0; }
  /* ce qu'une page garde d'une réponse reçue : le conducteur, tout ; les
     autres, rien de lisible pour les réponses privées */
  function valeurGardee(etapeId, v) {
    return (role !== 'conducteur' && estPrivee(etapeId)) ? null : v;
  }

  /* l'identifiant d'une réponse privée : un uuid tiré au hasard, sans lien
     avec celui de la tablette. Sa version (8, « à usage propre ») le fait
     reconnaître : la base le range parmi les tablettes, les pages non. */
  function idPrive() {
    var b = new Uint8Array(16), c = global.crypto;
    if (c && c.getRandomValues) c.getRandomValues(b);
    else for (var i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
    b[6] = (b[6] & 15) | 128; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }
  function estIdPrive(p) { return /^[0-9a-f]{8}-[0-9a-f]{4}-8[0-9a-f]{3}-/i.test(String(p)); }
  function estSimule(p) { return /^sim-/.test(String(p)); }

  /* id anonyme du participant (sessionStorage : propre à l'onglet) */
  var moi = (function () {
    var id = null;
    try { id = sessionStorage.getItem(CLE_MOI); } catch (e) { /* rien */ }
    if (!id) {
      id = 'p-' + Math.random().toString(36).slice(2, 10);
      try { sessionStorage.setItem(CLE_MOI, id); } catch (e) { /* rien */ }
    }
    return id;
  })();

  /* générateur à graine (mulberry32 sur un hachage de l'id) */
  function graine(texte) {
    var h = 1779033703 ^ texte.length;
    for (var i = 0; i < texte.length; i++) {
      h = Math.imul(h ^ texte.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return h >>> 0;
  }
  function aleaGraine(texte) {
    var a = graine(texte);
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- le magasin ----------
     { etape: id|null, depuis: ms (début de l'étape), rep: {etape: {cle: {p: {v, t}}}},
       etat: {etape: {…}, _seance: {vue, debut}}, vus: {p: t}, simu: n } */
  function magasinVide() { return { etape: null, depuis: 0, rep: {}, etat: {}, vus: {}, simu: 0 }; }
  var M = magasinVide();
  var tient = false; // conducteur et projection tiennent (et copient) le magasin

  /* la copie qui quitte la mémoire (localStorage, instantanés) : les
     réponses privées y sont réduites à {v: null, t} */
  function copiePublique() {
    var ids = Object.keys(M.rep);
    if (!ids.some(estPrivee)) return M;
    var rep = {};
    ids.forEach(function (eid) {
      if (!estPrivee(eid)) { rep[eid] = M.rep[eid]; return; }
      var e = M.rep[eid] || {}, e2 = {};
      Object.keys(e).forEach(function (cle) {
        var c = e[cle] || {}, c2 = {};
        Object.keys(c).forEach(function (p) { if (c[p]) c2[p] = { v: null, t: c[p].t }; });
        e2[cle] = c2;
      });
      rep[eid] = e2;
    });
    var copie = {};
    Object.keys(M).forEach(function (k) { copie[k] = M[k]; });
    copie.rep = rep;
    return copie;
  }

  /* 250 ms après la dernière réponse, et au moins une fois par seconde sous
     un flot continu ; tout de suite au changement d'étape et quand la page
     se ferme (maintenant = true) */
  var minuterieCopie = null, copieDue = 0;
  function copier(maintenant) {
    if (!tient) return;
    clearTimeout(minuterieCopie);
    var n = Date.now();
    if (!copieDue) copieDue = n + 1000;
    if (maintenant === true || n >= copieDue) { ecrireCopie(); return; }
    minuterieCopie = setTimeout(ecrireCopie, Math.min(250, copieDue - n));
  }
  function ecrireCopie() {
    clearTimeout(minuterieCopie);
    minuterieCopie = null; copieDue = 0;
    ecrireJSON(localStorage, CLE, copiePublique());
  }

  function poserReponse(etapeId, cle, p, v, t) {
    var e = M.rep[etapeId] || (M.rep[etapeId] = {});
    var c = e[cle] || (e[cle] = {});
    var ancienne = c[p];
    if (ancienne && ancienne.t > t) return false; // plus récente déjà là
    // une copie publique (valeur effacée) n'écrase jamais la vraie valeur
    if (ancienne && ancienne.t === t && v === null && ancienne.v !== null) return false;
    c[p] = { v: v, t: t };
    return true;
  }

  function fusionner(d) {
    if (!d || typeof d !== 'object') return;
    var avecSimu = simu.actif || M.simu > 0 || Number(d.simu) > 0;
    Object.keys(d.rep || {}).forEach(function (eid) {
      var e = d.rep[eid] || {};
      Object.keys(e).forEach(function (cle) {
        var c = e[cle] || {};
        Object.keys(c).forEach(function (p) {
          if (c[p] && (avecSimu || !estSimule(p))) poserReponse(eid, cle, p, valeurGardee(eid, c[p].v), c[p].t || 0);
        });
      });
    });
    Object.keys(d.etat || {}).forEach(function (eid) {
      M.etat[eid] = Object.assign({}, M.etat[eid] || {}, d.etat[eid] || {});
    });
    Object.keys(d.vus || {}).forEach(function (p) {
      if (!M.vus[p] || M.vus[p] < d.vus[p]) M.vus[p] = d.vus[p];
    });
    // la page qui simule garde son compte : l'instantané d'une autre ne l'éteint pas
    if (typeof d.simu === 'number' && !simu.actif) M.simu = d.simu;
  }

  function idsDe(filtre) {
    var ids = {};
    Object.keys(M.rep).forEach(function (eid) {
      if (filtre && !filtre(eid)) return;
      var e = M.rep[eid];
      Object.keys(e).forEach(function (cle) {
        Object.keys(e[cle]).forEach(function (p) { ids[p] = 1; });
      });
    });
    return ids;
  }
  /* tablettes vues : un bonjour, ou n'importe quelle réponse (traces
     comprises) ; pas les réponses privées, qui ont leur propre identifiant */
  function idsTablettes() {
    var ids = idsDe(function (eid) { return !estPrivee(eid); });
    Object.keys(M.vus).forEach(function (p) { if (!estIdPrive(p)) ids[p] = 1; });
    return Object.keys(ids);
  }
  function tablettes() { return idsTablettes().length; }
  function vraiesTablettes() { return idsTablettes().filter(function (p) { return !estSimule(p); }).length; }
  /* ont répondu : à quoi que ce soit, hors réponses techniques (traces) et privées */
  function participants() {
    return Object.keys(idsDe(function (eid) { return !estTechnique(eid) && !estPrivee(eid); }));
  }
  function lireReponses(etapeId, cle) {
    var c = (M.rep[etapeId] || {})[cle] || {};
    return Object.keys(c).map(function (p) { return { p: p, v: c[p].v, t: c[p].t }; })
      .sort(function (a, b) { return a.t - b.t; });
  }
  function lireToutes(etapeId) {
    var e = M.rep[etapeId] || {}, r = {};
    Object.keys(e).forEach(function (cle) { r[cle] = lireReponses(etapeId, cle); });
    return r;
  }

  /* réponses du participant, gardées sur sa tablette */
  var mes = lireJSON(sessionStorage, CLE_MES, {});
  function garderMienne(etapeId, cle, v) {
    (mes[etapeId] || (mes[etapeId] = {}))[cle] = v;
    ecrireJSON(sessionStorage, CLE_MES, mes);
  }
  function maReponse(etapeId, cle) {
    var e = mes[etapeId];
    return e && Object.prototype.hasOwnProperty.call(e, cle) ? e[cle] : undefined;
  }

  /* ---------- le transport ----------
     Interface : { demarrer(salle, role, recevoir), envoyer(msg), arreter() } ;
     recevoir(msg) reçoit les messages de CONTRAT.md § 4. */
  var transportLocal = {
    nom: 'local',
    canal: null,
    demarrer: function (s, r, recevoirMsg) {
      try {
        this.canal = new BroadcastChannel('formation-seance-' + s);
        this.canal.onmessage = function (ev) { recevoirMsg(ev && ev.data); };
      } catch (e) { avertir('BroadcastChannel indisponible : les pages ne se parlent pas', e); }
    },
    envoyer: function (msg) { if (this.canal) this.canal.postMessage(msg); },
    arreter: function () {
      if (!this.canal) return;
      try { this.canal.close(); } catch (e) { /* rien */ }
      this.canal = null;
    }
  };
  var transport = null;         // le transport branché
  var transportPropose = null;  // celui que Seance.utiliserTransport a reçu

  function choixTransport() {
    var b = params.get('base');
    if (b === '1' || b === 'oui' || b === 'true') return 'supabase';
    if (b === '0' || b === 'non' || b === 'false') return 'local';
    var c = lireConfig().transport;
    return c ? String(c) : 'local';
  }
  function envoyer(msg) {
    if (!transport) return;
    try { transport.envoyer(msg); } catch (e) { avertir('envoi impossible', e); }
  }
  function brancher(t) {
    if (transport && transport !== t) {
      var ancien = transport;
      essayer('arrêt du transport', function () { if (typeof ancien.arreter === 'function') ancien.arreter(); });
    }
    transport = t;
    essayer('démarrage du transport « ' + (t.nom || 'externe') + ' »', function () { t.demarrer(salle, role, recevoir); });
  }
  function saluer() {
    envoyer({ k: 'bonjour', role: role, p: role === 'participer' ? moi : undefined });
    // annonce : la plus récente des deux pages l'emporte (recevoir) ; une page
    // qui démarre sans rien savoir n'annonce pas l'accueil
    if (tient && M.etape && !parDefaut) envoyer({ k: 'etape', id: M.etape, t: M.depuis || Date.now(), annonce: true });
  }
  function utiliserTransport(t) {
    if (!t || typeof t.demarrer !== 'function' || typeof t.envoyer !== 'function') {
      avertir('transport refusé : il faut { demarrer(salle, role, recevoir), envoyer(msg), arreter() }');
      return false;
    }
    transportPropose = t;
    if (choixTransport() === 'local') return false; // gardé, pas branché (ajoutez ?base=1)
    if (demarre) { brancher(t); saluer(); signalerChangement(); }
    return true;
  }

  /* ---------- abonnés ---------- */
  var abonnes = { changement: [], commande: [], etat: [] };
  var minuterieChangement = null;
  function signalerChangement() {
    if (minuterieChangement) return;
    minuterieChangement = setTimeout(function () {
      minuterieChangement = null;
      abonnes.changement.slice().forEach(function (a) { essayer('surChangement', a.cb); });
      ecouteursPage.forEach(function (f) { essayer('écouteur de page', f); });
    }, 300);
  }
  var ecouteursPage = [];    // le chrome des pages (compteur, conducteur)
  var ecouteursReponse = []; // Seance.surReponse
  var ecouteursEtape = [];   // Seance.surEtape
  var ecouteursRaz = [];     // Seance.surRemiseAZero
  var ecouteursVue = [];     // Seance.surVue
  function retirer(liste, f) {
    return function () { var i = liste.indexOf(f); if (i >= 0) liste.splice(i, 1); };
  }
  function signalerReponse(etapeId, cle, p, v) {
    if (!ecouteursReponse.length) return;
    ecouteursReponse.slice().forEach(function (f) {
      essayer('surReponse', function () { f(etapeId, cle, p, v); });
    });
  }

  /* ---------- répondre (tablette) ----------
     une réponse privée part sous l'identifiant donné par l'appelant (à
     défaut, un neuf), jamais sous celui de la tablette */
  function repondreEn(etapeId, cle, v, id) {
    var t = Date.now();
    var p = !estPrivee(etapeId) ? moi : (id && id !== moi ? String(id) : idPrive());
    garderMienne(etapeId, cle, v);
    poserReponse(etapeId, cle, p, v, t);
    copier();
    envoyer({ k: 'rep', etape: etapeId, cle: cle, p: p, v: v, t: t });
    signalerReponse(etapeId, cle, p, v);
    signalerChangement();
  }

  /* ---------- le ctx d'une étape ---------- */
  function fabriquerCtx(etape, r) {
    var vivant = true;
    var mesAbonnements = [];
    var montages = [];
    function abonner(liste, cb) {
      var a = { cb: cb, e: etape.id };
      abonnes[liste].push(a);
      mesAbonnements.push([liste, a]);
      return function () {
        var i = abonnes[liste].indexOf(a);
        if (i >= 0) abonnes[liste].splice(i, 1);
      };
    }
    var ctx = {
      etape: etape,
      role: r || role,
      salle: salle,
      reduireMouvement: reduire,
      repondre: function (cle, v) {
        if (!vivant) return;
        repondreEn(etape.id, cle, v);
        if (ctx._apresReponse) essayer('enchaînement', ctx._apresReponse);
      },
      maReponse: function (cle) { return maReponse(etape.id, cle); },
      reponses: function (cle, etapeId) { return lireReponses(etapeId || etape.id, cle); },
      etatDe: function (etapeId) { return M.etat[etapeId] || {}; },
      toutes: function (etapeId) { return lireToutes(etapeId || etape.id); },
      surChangement: function (cb) { return abonner('changement', cb); },
      surEtat: function (cb) { return abonner('etat', cb); },
      commande: function (nom, d) {
        if (!vivant) return;
        envoyer({ k: 'cmd', etape: etape.id, nom: nom, d: d });
        // reçue aussi par la page qui l'envoie (une projection qui se pilote seule)
        setTimeout(function () { livrerCommande(etape.id, nom, d); }, 0);
      },
      surCommande: function (cb) { return abonner('commande', cb); },
      poser: function (patch) {
        if (!vivant || !patch) return;
        M.etat[etape.id] = Object.assign({}, M.etat[etape.id] || {}, patch);
        copier();
        envoyer({ k: 'etat', etape: etape.id, patch: patch });
        livrerEtat(etape.id, patch);
      },
      /* v2 : la projection d'une autre étape dans el (écran partagé météo + nuage) */
      monter: function (etapeId, el, vue) {
        if (!vivant) return function () {};
        var q = monterVue(etapeId, el, vue || 'projeter');
        montages.push(q);
        return q;
      },
      participants: participants,
      tablettes: tablettes,
      profil: function () {
        var p = lireJSON(sessionStorage, CLE_PROFIL, null);
        if (p) return p;
        var trouve = null;
        Object.keys(mes).forEach(function (eid) { if (mes[eid] && mes[eid].profil != null) trouve = mes[eid].profil; });
        return trouve;
      },
      enchainer: function () { if (ctx._enchainer) essayer('enchaîner', ctx._enchainer); },
      _fermer: function () {
        vivant = false;
        montages.forEach(function (q) { q(); });
        montages = [];
        mesAbonnements.forEach(function (x) {
          var i = abonnes[x[0]].indexOf(x[1]);
          if (i >= 0) abonnes[x[0]].splice(i, 1);
        });
        mesAbonnements = [];
      }
    };
    Object.defineProperty(ctx, 'etat', { get: function () { return M.etat[etape.id] || {}; }, enumerable: true });
    Object.defineProperty(ctx, 'simulation', { get: function () { return M.simu > 0; }, enumerable: true });
    Object.defineProperty(ctx, 'vivant', { get: function () { return vivant; } });
    return ctx;
  }

  /* commandes et état : livrés aux abonnés de CETTE étape (l'étape
     courante, une étape montée, l'étape enchaînée de la tablette) */
  function livrerCommande(etapeId, nom, d) {
    abonnes.commande.slice().forEach(function (a) {
      if (a.e !== etapeId) return;
      essayer('surCommande « ' + nom + ' »', function () { a.cb(nom, d); });
    });
  }
  function livrerEtat(etapeId, patch) {
    abonnes.etat.slice().forEach(function (a) {
      if (a.e !== etapeId) return;
      essayer('surEtat', function () { a.cb(patch); });
    });
    if (etapeId === SEANCE) appliquerSeance();
    signalerChangement();
  }

  /* ---------- le rendu de l'étape courante ---------- */
  var courant = null; // { etape, ctx, ctxs[], quitter[] }
  var hote = null;     // l'élément qui reçoit la scène
  var epingle = null;  // participer.html?etape=… : étape fixée localement
  var dernierSignale = null;

  function trouverEtape(id) {
    for (var i = 0; i < toutesEtapes.length; i++) if (toutesEtapes[i].id === id) return toutesEtapes[i];
    return null;
  }
  function indexEtape(id) {
    for (var i = 0; i < deroule.length; i++) if (deroule[i].id === id) return i;
    return -1;
  }

  function nettoyer() {
    if (!courant) return;
    courant.quitter.forEach(function (f) { essayer('quitter', f); });
    courant.ctxs.forEach(function (c) { c._fermer(); });
    arreterSimuEtape();
    courant = null;
  }

  function appeler(module, nom, el, ctx, etape) {
    if (!module || typeof module[nom] !== 'function') return false;
    var q = essayer('module « ' + etape.type + ' » (' + nom + ')', function () { return module[nom](el, ctx); });
    if (typeof q === 'function') courant.quitter.push(q);
    return true;
  }

  function scenePlaceholder(el, etape, quoi) {
    if (quoi === 'projeter') {
      el.innerHTML = '<div class="s-vide"><p class="s-vide-titre">' + esc(etape.titre || '') + '</p></div>';
    } else if (quoi === 'participer') {
      el.innerHTML = '<div class="s-regardez"><span class="s-regardez-emoji" aria-hidden="true">👀</span>' +
        '<p>Regardez l’écran</p></div>';
    } else {
      el.innerHTML = '';
    }
  }

  /* monte la vue `vue` ('projeter' par défaut) de l'étape etapeId dans el,
     avec son propre ctx ; renvoie quitter() (sûr à appeler deux fois).
     Le montage est défait de lui-même au changement d'étape. */
  function monterVue(etapeId, el, vue, extra) {
    var e2 = trouverEtape(etapeId);
    if (!e2 || !el) {
      avertir('monter : étape « ' + etapeId + ' » introuvable');
      var rien = function () {}; rien.rendu = false; return rien;
    }
    vue = vue || 'projeter';
    var mod = modules[e2.type];
    var boite = document.createElement('div');
    boite.className = 's-monte s-etape-' + e2.type;
    boite.setAttribute('data-etape', e2.id);
    el.innerHTML = '';
    el.appendChild(boite);
    var c2 = fabriquerCtx(e2, vue);
    if (extra) Object.keys(extra).forEach(function (k) { c2[k] = extra[k]; });
    var q = null, rendu = false;
    if (mod && typeof mod[vue] === 'function') {
      rendu = true;
      q = essayer('module « ' + e2.type + ' » (' + vue + ', monté)', function () { return mod[vue](boite, c2); });
    } else {
      scenePlaceholder(boite, e2, vue);
    }
    var fini = false;
    function quitter() {
      if (fini) return;
      fini = true;
      if (typeof q === 'function') essayer('quitter (monté)', q);
      c2._fermer();
      if (boite.parentNode) boite.parentNode.removeChild(boite);
    }
    quitter.rendu = rendu;
    quitter.ctx = c2;
    if (courant) courant.quitter.push(quitter);
    return quitter;
  }

  function rendre() {
    var id = epingle || M.etape;
    var etape = trouverEtape(id);
    if (courant && etape && courant.etape.id === etape.id) return;
    nettoyer();
    if (role === 'conducteur') {
      if (pageHooks.etape) essayer('conducteur', function () { pageHooks.etape(etape); });
    }
    if (!hote) { signalerEtape(etape); return; }
    hote.innerHTML = '';
    if (!etape) {
      if (pageHooks.attente) pageHooks.attente(hote);
      if (pageHooks.apresRendu) pageHooks.apresRendu(null);
      return;
    }
    var module = modules[etape.type];
    courant = { etape: etape, quitter: [], ctxs: [] };
    var ctx = fabriquerCtx(etape, role);
    courant.ctxs.push(ctx);
    courant.ctx = ctx;
    var el = document.createElement('div');
    el.className = 's-etape s-etape-' + etape.type;
    el.setAttribute('data-etape', etape.id);
    hote.appendChild(el);
    var rendu = false;
    if (role === 'participer') {
      rendu = rendreParticipant(el, etape, module, ctx);
    } else {
      rendu = appeler(module, role, el, ctx, etape);
      if (!rendu) scenePlaceholder(el, etape, role);
    }
    if (pageHooks.apresRendu) essayer('page', function () { pageHooks.apresRendu(etape, ctx, rendu); });
    if (simu.actif) lancerSimuEtape(etape);
    signalerEtape(etape);
  }
  function signalerEtape(etape) {
    if (!etape || etape.id === dernierSignale) return;
    dernierSignale = etape.id;
    ecouteursEtape.slice().forEach(function (f) { essayer('surEtape', function () { f(etape); }); });
  }

  /* tablette : l'étape, puis éventuellement l'étape enchaînée */
  function rendreParticipant(el, etape, module, ctx) {
    var suite = etape.enchainer ? trouverEtape(etape.enchainer) : null;
    var dejaPasse = false;
    function montrerPremiere(revenu) {
      el.innerHTML = '';
      if (revenu) { // rien à changer, finalement : le chemin du retour
        var aller = document.createElement('button');
        aller.type = 'button';
        aller.className = 's-retour s-retour-suite';
        aller.textContent = suite.type === 'nuage' ? 'Retour au nuage →' : 'Continuer →';
        aller.addEventListener('click', function () { if (ctx._enchainer) ctx._enchainer(); });
        el.appendChild(aller);
      }
      var zone = document.createElement('div');
      zone.className = 's-zone';
      el.appendChild(zone);
      if (!appeler(module, 'participer', zone, ctx, etape)) scenePlaceholder(zone, etape, 'participer');
    }
    function montrerSuite() {
      if (!suite || !courant || courant.ctx !== ctx) return;
      dejaPasse = true;
      el.innerHTML = '';
      var retour = document.createElement('button');
      retour.type = 'button';
      retour.className = 's-retour';
      retour.textContent = '← Modifier ma réponse';
      retour.addEventListener('click', function () {
        dejaPasse = false;
        ctx2._fermer();
        montrerPremiere(true);
      });
      el.appendChild(retour);
      var zone = document.createElement('div');
      zone.className = 's-zone s-zone-suite';
      el.appendChild(zone);
      var ctx2 = fabriquerCtx(suite, role);
      courant.ctxs.push(ctx2);
      var mod2 = modules[suite.type];
      if (!appeler(mod2, 'participer', zone, ctx2, suite)) scenePlaceholder(zone, suite, 'participer');
    }
    if (suite) {
      var minuterie = null;
      ctx._enchainer = function () { clearTimeout(minuterie); if (!dejaPasse) montrerSuite(); };
      // repli si le module n'appelle pas ctx.enchainer() : 2,5 s après la dernière réponse
      ctx._apresReponse = function () {
        if (module && module.enchainerAuto === false) return;
        clearTimeout(minuterie);
        minuterie = setTimeout(function () { if (!dejaPasse) montrerSuite(); }, 2500);
      };
      courant.quitter.push(function () { clearTimeout(minuterie); });
    }
    // module.termine(ctx) dit si la tablette a fini l'étape (météo : la place
    // seule ne suffit pas) ; sans lui, une réponse quelconque suffit
    var aRepondu = (module && typeof module.termine === 'function')
      ? essayer('termine', function () { return module.termine(ctx); }) === true
      : !!(mes[etape.id] && Object.keys(mes[etape.id]).length > 0);
    if (suite && aRepondu) montrerSuite(); else montrerPremiere();
    return true;
  }

  /* ---------- navigation ---------- */
  var parDefaut = false; // l'étape affichée n'est que la première du déroulé, faute de mieux
  /* ce qu'une étape ne doit pas retrouver au retour (module.enQuittant) */
  function oublierEnQuittant(id) {
    var e = trouverEtape(id), mod = e && modules[e.type], x = mod && mod.enQuittant, etat = M.etat[id] || {}, patch = {}, n = 0;
    Object.keys(x || {}).forEach(function (c) { if (etat[c] != null && etat[c] !== x[c]) { patch[c] = x[c]; n++; } });
    if (!n) return;
    M.etat[id] = Object.assign({}, etat, patch);
    envoyer({ k: 'etat', etape: id, patch: patch });
  }
  function allerA(id, diffuser) {
    var cible = trouverEtape(id);
    if (!cible) return;
    if (cible.dans) id = cible.dans;
    if (diffuser !== false && M.etape !== id) retirerGrand();
    if (M.etape && M.etape !== id) oublierEnQuittant(M.etape);
    M.etape = id;
    M.depuis = Date.now();
    parDefaut = false;
    copier(true);
    if (diffuser !== false) envoyer({ k: 'etape', id: id, t: M.depuis });
    rendre();
    signalerChangement();
  }
  function navCtx() {
    if (courant && courant.ctx && courant.etape.id === M.etape) return courant.ctx;
    var e = trouverEtape(M.etape);
    return e ? fabriquerCtx(e, role) : null;
  }
  /* une question de la salle (assets/reactions.js) ou le QR code (bouton « QR »
     de la télécommande) est affiché en grand : le premier appui le retire, le
     suivant navigue */
  function retirerGrand() {
    if (!etatSeance().grand && !etatSeance().qr) return false;
    poserSeance({ grand: null, qr: null });
    return true;
  }
  function avancer() {
    if (retirerGrand()) return;
    var e = trouverEtape(M.etape);
    if (!e) { if (deroule[0]) allerA(deroule[0].id); return; }
    var mod = modules[e.type], ctx = navCtx();
    if (mod && typeof mod.avancer === 'function' && essayer('avancer', function () { return mod.avancer(ctx); }) === true) return;
    var i = indexEtape(e.id);
    if (i < deroule.length - 1) allerA(deroule[i + 1].id);
  }
  function reculer() {
    if (retirerGrand()) return;
    var e = trouverEtape(M.etape);
    if (!e) return;
    var mod = modules[e.type], ctx = navCtx();
    if (mod && typeof mod.reculer === 'function' && essayer('reculer', function () { return mod.reculer(ctx); }) === true) return;
    var i = indexEtape(e.id);
    if (i > 0) allerA(deroule[i - 1].id);
  }

  /* ---------- l'état commun : vue conducteur projetée, heure de début ---------- */
  function etatSeance() { return M.etat[SEANCE] || {}; }
  function vue() { return etatSeance().vue === 'conducteur' ? 'conducteur' : 'scene'; }
  function poserSeance(patch) {
    if (!patch) return;
    M.etat[SEANCE] = Object.assign({}, etatSeance(), patch);
    copier();
    envoyer({ k: 'etat', etape: SEANCE, patch: patch });
    livrerEtat(SEANCE, patch);
  }
  var vueAppliquee = null;
  function appliquerSeance() {
    var v = vue();
    if (v === vueAppliquee) return;
    vueAppliquee = v;
    if (pageHooks.vue) essayer('page (vue)', function () { pageHooks.vue(v); });
    ecouteursVue.slice().forEach(function (f) { essayer('surVue', function () { f(v); }); });
  }
  function montrerPage(oui) {
    if (role === 'participer') return;
    poserSeance({ vue: oui ? 'conducteur' : 'scene' });
  }
  function debutSeance() {
    var d = etatSeance().debut;
    if (!d) { try { d = localStorage.getItem(CLE_DEBUT); } catch (e) { /* rien */ } }
    return /^\d{1,2}:\d{2}$/.test(String(d || '')) ? String(d) : '10:00';
  }
  /* la durée d'une étape : celle que Loïc a réglée en séance (état commun
     « durees »), sinon celle du déroulé */
  function dureeDe(e) {
    var d = etatSeance().durees, v = d && e ? d[e.id] : null;
    return typeof v === 'number' && v >= 0 ? v : Number(e && e.duree) || 0;
  }
  /* le temps de l'étape en cours, en secondes : { etape, debut (ms), ecoule, duree,
     reste }. La première part à l'heure prévue (&debut=09:00) si on ouvre en
     avance (ecoule est alors négatif), sinon quand le téléphone s'ouvre (t0). */
  function temps() {
    var e = trouverEtape(M.etape), la = Date.now(), s = etatSeance();
    if (!e) return null;
    var t0 = M.depuis || la;
    if (deroule[0] && e.id === deroule[0].id) {
      t0 = Math.max(t0, Number(s.t0) || 0);
      var h = /^(\d{1,2}):(\d{2})$/.exec(String(s.debut || ''));
      if (h) {
        var d = new Date(la); d.setHours(Number(h[1]), Number(h[2]), 0, 0);
        if (Math.abs(d - la) < 2 * 3600000) t0 = Math.max(t0, d.getTime());
      }
    }
    var m = Math.round(dureeDe(e) * 60), n = Math.floor((la - t0) / 1000);
    return { etape: e, debut: t0, ecoule: n, duree: m, reste: m - n };
  }
  /* le déroulé minuté : [{etape, debut: 'HH:MM', fin: 'HH:MM', duree}] */
  function horaires() {
    var v = debutSeance().split(':');
    var t = (Number(v[0]) || 0) * 60 + (Number(v[1]) || 0);
    return deroule.map(function (e) {
      var d = dureeDe(e), x = { etape: e, debut: hhmm(t), fin: hhmm(t + d), duree: d };
      t += d;
      return x;
    });
  }

  /* ---------- la simulation ---------- */
  var simu = { actif: false, n: 0, minuteries: [], simulees: {}, file: [] };
  function fauxParticipants(n) {
    var l = [];
    for (var i = 1; i <= n; i++) {
      var id = 'sim-' + ('00' + i).slice(-3);
      l.push({ id: id, index: i - 1, alea: aleaGraine(id) });
    }
    return l;
  }
  function arreterSimuEtape() {
    var reste = simu.file;
    simu.minuteries.forEach(clearTimeout);
    simu.minuteries = [];
    simu.file = [];
    // on quitte l'étape avant la fin : les réponses qui restaient arrivent
    // toutes d'un coup (Loïc, 15/12 : la simulation va toujours au bout)
    if (simu.actif) livrerSimu(reste);
  }
  // pose un lot de réponses simulées, puis l'envoie en un seul instantané
  function livrerSimu(lot) {
    var rep = {}, k = 0, t = Date.now();
    (lot || []).forEach(function (x) {
      if (x.fait) return;
      x.fait = true;
      if (!poserReponse(x.e, x.cle, x.p, x.v, t)) return;
      k++;
      var e = rep[x.e] || (rep[x.e] = {}), c = e[x.cle] || (e[x.cle] = {});
      c[x.p] = { v: x.v, t: t };
      signalerReponse(x.e, x.cle, x.p, x.v);
    });
    if (!k) return;
    copier();
    envoyer({ k: 'instantane', donnees: { rep: rep } });
    signalerChangement();
  }
  function simulerEtape(etape, decalage, sansDelai) {
    if (!etape || simu.simulees[etape.id]) return 0;
    var mod = modules[etape.type];
    if (!mod || typeof mod.simuler !== 'function') return 0;
    simu.simulees[etape.id] = true;
    var ctx = fabriquerCtx(etape, 'simulation');
    var max = 0;
    fauxParticipants(simu.n).forEach(function (p) {
      var liste = essayer('simuler (' + etape.type + ')', function () { return mod.simuler(p, ctx); });
      if (!Array.isArray(liste)) return;
      liste.forEach(function (x) {
        if (!Array.isArray(x) || x.length < 2) return;
        var delai = Math.max(0, Number(x[2]) || 0) + (decalage || 0);
        if (delai > max) max = delai;
        var enFile = { e: etape.id, cle: x[0], p: p.id, v: x[1], fait: false };
        simu.file.push(enFile);
        if (sansDelai) return;
        simu.minuteries.push(setTimeout(function () {
          if (!simu.actif || enFile.fait) return;
          enFile.fait = true;
          var t = Date.now();
          if (poserReponse(etape.id, x[0], p.id, x[1], t)) {
            copier();
            envoyer({ k: 'rep', etape: etape.id, cle: x[0], p: p.id, v: x[1], t: t });
            signalerReponse(etape.id, x[0], p.id, x[1]);
            signalerChangement();
          }
        }, delai));
      });
    });
    return max;
  }
  function lancerSimuEtape(etape) {
    if (!simu.actif || !etape) return;
    // on arrive directement au milieu de la séance : les étapes d'avant se
    // remplissent d'un coup (les places de l'amphi servent jusqu'à la fin)
    var avant = [], iCour = toutesEtapes.indexOf(etape);
    for (var i = 0; i < iCour; i++) if (toutesEtapes[i].id !== etape.enchainer) avant.push(toutesEtapes[i]);
    avant.forEach(function (e) { simulerEtape(e, 0, true); });
    if (simu.file.length) { livrerSimu(simu.file); simu.file = []; }
    var fin = simulerEtape(etape, 0);
    // l'étape portée commence pendant la première, comme dans la salle
    if (etape.enchainer) simulerEtape(trouverEtape(etape.enchainer), Math.min(fin + 800, 12000));
  }
  function demarrerSimulation(n) {
    n = Math.max(1, Math.min(400, Math.round(Number(n) || 150)));
    simu.actif = true; simu.n = n; simu.simulees = {};
    M.simu = n; copier();
    envoyer({ k: 'simu', n: n, src: instance });
    arreterSimuEtape();
    lancerSimuEtape(trouverEtape(M.etape));
    signalerChangement();
  }
  function arreterSimulation(diffuser) {
    simu.actif = false; simu.n = 0;
    arreterSimuEtape();
    M.simu = 0;
    retirerSimules();
    copier(true);
    if (diffuser !== false) envoyer({ k: 'simu', n: 0, src: instance });
    signalerChangement();
  }
  /* la simulation s'arrête : les faux participants s'en vont avec elle */
  function retirerSimules() {
    Object.keys(M.rep).forEach(function (eid) {
      Object.keys(M.rep[eid]).forEach(function (cle) {
        var c = M.rep[eid][cle];
        Object.keys(c).forEach(function (p) { if (estSimule(p)) delete c[p]; });
      });
    });
    Object.keys(M.vus).forEach(function (p) { if (estSimule(p)) delete M.vus[p]; });
  }

  /* ---------- remise à zéro ---------- */
  function remettreAZero(diffuser) {
    if (simu.actif) arreterSimulation(false);
    M = magasinVide();
    M.etape = deroule[0] ? deroule[0].id : null;
    M.depuis = Date.now();
    parDefaut = false;
    if (role === 'participer') {
      mes = {};
      try { sessionStorage.removeItem(CLE_MES); sessionStorage.removeItem(CLE_PROFIL); } catch (e) { /* rien */ }
    }
    if (tient) { try { localStorage.removeItem(CLE); } catch (e) { /* rien */ } copier(true); }
    if (diffuser !== false) envoyer({ k: 'raz' });
    // la tablette redit bonjour : le compteur repart aussitôt (en base, pas
    // toutes à la même seconde)
    if (role === 'participer') {
      var local = !transport || transport.nom === 'local';
      setTimeout(saluer, local ? 150 + Math.random() * 350 : Math.random() * 3000);
    }
    nettoyer();
    dernierSignale = null;
    ecouteursRaz.slice().forEach(function (f) { essayer('surRemiseAZero', f); });
    rendre();
    appliquerSeance();
    signalerChangement();
  }

  /* ---------- réception (tout transport) ---------- */
  function recevoir(m) {
    if (m && m.data && typeof m.data === 'object' && !m.k) m = m.data; // un MessageEvent tel quel
    if (!m || typeof m !== 'object') return;
    switch (m.k) {
      case 'etape':
        // l'annonce d'une page qui s'ouvre ne ramène pas une étape plus ancienne
        if (m.annonce && tient && !parDefaut && (Number(m.t) || 0) < M.depuis) break;
        parDefaut = false;
        if (M.etape !== m.id) {
          M.etape = m.id; M.depuis = Number(m.t) || Date.now();
          copier(true); rendre(); signalerChangement();
        } else if (m.t && (!M.depuis || !m.annonce)) { M.depuis = Number(m.t); }   // la base fait foi sur l'heure
        break;
      case 'rep':
        if (estSimule(m.p) && !simu.actif && !(M.simu > 0)) break; // partie juste avant l'arrêt
        var v = valeurGardee(m.etape, m.v);
        if (poserReponse(m.etape, m.cle, m.p, v, m.t || Date.now())) {
          copier();
          if (role !== 'participer') signalerReponse(m.etape, m.cle, m.p, v);
          signalerChangement();
        }
        break;
      case 'cmd':
        livrerCommande(m.etape, m.nom, m.d);
        break;
      case 'etat':
        M.etat[m.etape] = Object.assign({}, M.etat[m.etape] || {}, m.patch || {});
        copier();
        livrerEtat(m.etape, m.patch || {});
        break;
      case 'raz':
        remettreAZero(false);
        break;
      case 'simu':
        if (m.src !== instance && simu.actif) { simu.actif = false; arreterSimuEtape(); }
        M.simu = m.n || 0;
        if (!M.simu) retirerSimules();
        copier(); signalerChangement();
        break;
      case 'avis':
        if (role === 'conducteur') montrerAvis(m.texte);
        break;
      case 'bonjour':
        if (m.p) { M.vus[m.p] = Date.now(); copier(); signalerChangement(); }
        if (tient) envoyer({ k: 'instantane', donnees: copiePublique() });
        break;
      case 'instantane':
        var d = m.donnees || {};
        fusionner(d);
        if (d.etape && d.etape !== M.etape && (!tient || !M.etape || parDefaut || (Number(d.depuis) || 0) >= M.depuis)) {
          M.depuis = Number(d.depuis) || Date.now();
          M.etape = d.etape;
        }
        if (d.etape) parDefaut = false;
        copier();
        rendre();
        appliquerSeance();
        signalerChangement();
        break;
    }
  }

  /* ---------- clavier ---------- */
  function pleinEcran() {
    var d = document;
    if (d.fullscreenElement) { d.exitFullscreen && d.exitFullscreen(); return; }
    var el = d.documentElement;
    if (el.requestFullscreen) el.requestFullscreen().catch(function () { /* refusé */ });
  }
  function enChamp(x) { return !!x && (/^(INPUT|TEXTAREA|SELECT)$/.test(x.tagName) || x.isContentEditable); }
  function clavier(e) {
    if (role === 'participer') return; // une tablette ne pilote jamais la séance
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    var cible = e.target, k = e.key;
    var avance = k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'Spacebar';
    var recule = k === 'ArrowLeft' || k === 'PageUp';
    // la télécommande (Page suivante, Page précédente) passe même quand le
    // curseur est resté dans un champ ; le reste sert à écrire
    if (enChamp(cible)) {
      if (k !== 'PageDown' && k !== 'PageUp') return;
      if (cible.tagName === 'INPUT' && !e.repeat) cible.blur(); // ce qui vient d'être tapé est pris avant d'avancer
    }
    if (k === ' ' && cible && cible.tagName === 'BUTTON') return;
    // une touche maintenue compte pour un seul appui
    if (e.repeat) { if (avance || recule) e.preventDefault(); return; }
    if (avance) {
      e.preventDefault(); avancer();
    } else if (recule) {
      e.preventDefault(); reculer();
    } else if ((k === 'f' || k === 'F') && role === 'projeter') {
      pleinEcran();
    } else if (k === 'v' || k === 'V') {
      e.preventDefault(); montrerPage(vue() !== 'conducteur');
    } else if (k === 's' || k === 'S') {
      toucheSimulation();
    }
  }
  /* S : pour répéter seul. Jamais de faux participants par-dessus une vraie salle. */
  function toucheSimulation() {
    if (M.simu > 0) { arreterSimulation(); return; }
    var n = vraiesTablettes();
    if (transport && transport.nom !== 'local') { avis('Touche S : pas de simulation pendant une séance en ligne.'); return; }
    if (n) { avis('Touche S : pas de simulation, ' + (n > 1 ? n + ' vraies tablettes sont là.' : 'une vraie tablette est là.') + ' Pour simuler quand même : « Démarrer », à droite.'); return; }
    demarrerSimulation(Number(params.get('simu')) || 150);
  }

  /* un mot pour Loïc, sur sa page seulement (jamais projeté) */
  var boiteAvis = null, minuterieAvis = null;
  function avis(texte) {
    if (role === 'conducteur') montrerAvis(texte);
    else if (role === 'projeter') envoyer({ k: 'avis', texte: String(texte) });
  }
  function montrerAvis(texte) {
    if (!document.body) return;
    if (!boiteAvis) {
      boiteAvis = document.createElement('p');
      boiteAvis.className = 's-avis';
      boiteAvis.setAttribute('role', 'status');
      document.body.appendChild(boiteAvis);
    }
    boiteAvis.textContent = String(texte || '').slice(0, 240);
    boiteAvis.hidden = !texte;
    clearTimeout(minuterieAvis);
    minuterieAvis = setTimeout(function () { boiteAvis.hidden = true; }, 8000);
  }

  /* un nombre ou une heure changés : le champ rend la main au clavier (tout
     de suite après Entrée ou un clic ailleurs, sinon 1,5 s après la
     dernière frappe, pour ne pas couper une saisie) */
  var minuterieChamp = null, entree = 0;
  function rendreLaMain(e) {
    var x = e.target;
    if (role === 'participer' || !x || x.tagName !== 'INPUT' || !/^(number|time)$/.test(x.type)) return;
    var touche = e.type === 'keydown';
    if (touche && e.key === 'Enter') entree = Date.now();
    else if (touche && !minuterieChamp) return;
    clearTimeout(minuterieChamp);
    minuterieChamp = setTimeout(lacher, Date.now() - entree < 300 ? 0 : 1500);
    function lacher() { minuterieChamp = null; if (document.activeElement === x) x.blur(); }
  }

  /* ---------- les adresses ---------- */
  /* paramètres que les pages se transmettent : la salle, et ?base= s'il
     a été donné dans l'adresse (les tablettes doivent suivre le même transport) */
  function parametresCommuns() {
    var q = new URLSearchParams();
    if (salle !== 'DEMO') q.set('salle', salle);
    if (params.has('base')) q.set('base', params.get('base'));
    if (params.get('relecture') === '1') q.set('relecture', '1');
    var s = q.toString();
    return s ? '?' + s : '';
  }
  function adresseTablette() {
    var u = new URL('participer.html', location.href);
    u.search = parametresCommuns();
    u.hash = '';
    return u.href;
  }
  function adresseCourte() {
    return adresseTablette().replace(/^https?:\/\//, '');
  }
  function qrSvg(texte, opts) {
    opts = opts || {};
    if (!global.qrcode) return '<code class="s-qr-repli">' + esc(texte) + '</code>';
    try {
      var q = global.qrcode(0, opts.niveau || 'M');
      q.addData(texte); q.make();
      var svg = q.createSvgTag({ cellSize: 4, margin: opts.marge == null ? 2 : opts.marge, scalable: true });
      return svg.replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
    } catch (e) {
      avertir('QR', e);
      return '<code class="s-qr-repli">' + esc(texte) + '</code>';
    }
  }

  /* ---------- démarrage ---------- */
  var pageHooks = {};

  function demarrer(r) {
    if (demarre) return;
    demarre = true;
    role = r;
    Seance.role = r;
    toutesEtapes = Array.isArray(global.SEANCE_DEROULE) ? global.SEANCE_DEROULE : [];
    deroule = toutesEtapes.filter(function (e) { return !e.dans; });
    Seance.deroule = deroule;
    privees = listeConfig('privees', privees);
    techniques = listeConfig('techniques', techniques);
    tient = (r === 'conducteur' || r === 'projeter');
    document.documentElement.setAttribute('data-seance', r);
    if (reduire) document.documentElement.classList.add('s-reduit');

    if (tient) {
      var lu = lireJSON(localStorage, CLE, null);
      fusionner(lu || magasinVide());
      if (lu && lu.etape && indexEtape(lu.etape) >= 0) { M.etape = lu.etape; M.depuis = Number(lu.depuis) || Date.now(); }
      if (!M.etape && deroule[0]) { M.etape = deroule[0].id; M.depuis = Date.now(); parDefaut = true; }
      global.addEventListener('pagehide', function () { if (copieDue) ecrireCopie(); });
    }
    if (r === 'participer') {
      var ep = params.get('etape');
      if (ep && trouverEtape(ep)) epingle = ep;
    }
    var choix = choixTransport();
    if (choix !== 'local' && !transportPropose) {
      avertir('transport « ' + choix + ' » demandé, mais aucun n’est branché (assets/seance-supabase.js ?) : transport local');
    }
    brancher(choix !== 'local' && transportPropose ? transportPropose : transportLocal);

    hote = document.getElementById('s-scene');
    if (pageHooks.demarrer) essayer('page', function () { pageHooks.demarrer(); });
    document.addEventListener('keydown', clavier);
    document.addEventListener('keydown', rendreLaMain);
    document.addEventListener('change', rendreLaMain);
    rendre();
    appliquerSeance();
    saluer();
    if (tient && params.get('simu')) demarrerSimulation(params.get('simu'));
    signalerChangement();
  }

  function enregistrer(type, module) {
    if (!type || !module) return;
    modules[type] = module;
    // un module arrivé après le démarrage : rendre l'étape s'il la concerne
    if (demarre && courant && courant.etape.type === type) { nettoyer(); rendre(); }
    else if (demarre && !courant) rendre();
  }

  var Seance = {
    demarrer: demarrer,
    enregistrer: enregistrer,
    role: null,
    salle: salle,
    moi: moi,
    deroule: global.SEANCE_DEROULE || [],
    modules: modules,
    /* v2 : réponses et lectures hors étape courante */
    repondre: function (etapeId, cle, v, id) {
      if (!etapeId || cle == null) return;
      repondreEn(String(etapeId), String(cle), v, id);
    },
    /* réponses privées : un identifiant neuf, sans lien avec Seance.moi */
    idPrive: idPrive,
    estIdPrive: estIdPrive,
    avis: avis,
    maReponse: maReponse,
    reponses: function (etapeId, cle) { return lireReponses(etapeId, cle); },
    toutes: function (etapeId) { return lireToutes(etapeId); },
    etatDe: function (etapeId) { return M.etat[etapeId] || {}; },
    surReponse: function (f) { if (typeof f === 'function') ecouteursReponse.push(f); return retirer(ecouteursReponse, f); },
    surEtape: function (f) { if (typeof f === 'function') ecouteursEtape.push(f); return retirer(ecouteursEtape, f); },
    surRemiseAZero: function (f) { if (typeof f === 'function') ecouteursRaz.push(f); return retirer(ecouteursRaz, f); },
    /* v2 : le transport */
    utiliserTransport: utiliserTransport,
    transport: function () { return { nom: transport ? (transport.nom || 'externe') : null, choix: choixTransport() }; },
    /* v2 : monter une vue d'étape hors du rendu courant (la vue conducteur
       projetée s'en sert pour le pilotage) */
    monter: function (etapeId, el, vueNom, extra) { return monterVue(etapeId, el, vueNom, extra); },
    /* v2 : la vue conducteur projetée (touche V, « Montrer ma page ») */
    vue: vue,
    montrerPage: montrerPage,
    surVue: function (f) { if (typeof f === 'function') ecouteursVue.push(f); return retirer(ecouteursVue, f); },
    poserSeance: poserSeance,
    debutSeance: debutSeance,
    horaires: horaires,
    dureeDe: dureeDe,
    depuis: function () { return M.depuis || Date.now(); },
    temps: temps,
    estPrivee: estPrivee,
    hhmm: hhmm,
    /* pour les pages du noyau (conducteur, projection, tablette) */
    _page: pageHooks,
    etapeCourante: function () { return trouverEtape(epingle || M.etape); },
    allerA: function (id) { if (role === 'participer') { epingle = id; rendre(); } else allerA(id); },
    avancer: avancer,
    reculer: reculer,
    tablettes: tablettes,
    vraiesTablettes: vraiesTablettes,
    participants: participants,
    toutesEtapes: function () { return toutesEtapes; },
    simulation: { demarrer: demarrerSimulation, arreter: arreterSimulation, active: function () { return M.simu > 0; }, locale: function () { return simu.actif; },
      /* des réponses simulées hors étape (les réactions) : [{ e, cle, p, v }] */
      poser: function (lot) { if (simu.actif) livrerSimu(lot); }, n: function () { return M.simu; } },
    remettreAZero: remettreAZero,
    surChangement: function (f) { ecouteursPage.push(f); return retirer(ecouteursPage, f); },
    adresseTablette: adresseTablette,
    adresseCourte: adresseCourte,
    parametresCommuns: parametresCommuns,
    qrSvg: qrSvg,
    poserProfil: function (p) { ecrireJSON(sessionStorage, CLE_PROFIL, p); },
    esc: esc,
    alea: aleaGraine
  };
  global.Seance = Seance;
})(window);
