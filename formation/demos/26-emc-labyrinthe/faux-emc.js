/* ============================================================
 *  faux-emc.js — démo 26 : la « base » d'une séance EMC, sans serveur.
 *
 *  Se charge APRÈS le vrai assets/js/emc-commun.js et AVANT
 *  emc-vues.js et emc-eleve.js. Il ne remplace que ce qui part sur
 *  le réseau (EMC.lire, ecrire, modifier, supprimer, rpc, ecouter,
 *  la carte de l'élève) par une mémoire partagée entre les vues
 *  (Demo.lire / Demo.ecrire : sessionStorage + BroadcastChannel).
 *  Le reste d'EMC est le vrai : file d'attente, contenus, géométrie
 *  de la carte, messages d'erreur.
 *
 *  Quelques règles de la base (031) rejouées ici, en petit :
 *   · un élève ne lit que sa propre ligne (participants, mots, votes) ;
 *   · « J'ai besoin d'en parler » (emc_aide) n'est lisible que par les
 *     enseignants : la projection ne le demande jamais, et la fausse
 *     base le lui refuserait ;
 *   · un vote n'est accepté que sur la situation ouverte, avant la
 *     révélation ;
 *   · sur la carte, un élève n'écrit que dans la zone de sa table
 *     (EMC.dansZone, la vraie fonction), à l'étape 4.
 *
 *  Données fictives : 28 élèves simulés (« fictif-01 »…) et un élève
 *  de la démo, table 3. Les mots, les notes, les éléments de carte et
 *  les votes des élèves simulés sont inventés.
 * ============================================================ */
(function (global) {
  'use strict';
  var EMC = global.EMC, Demo = global.Demo;
  if (!EMC || !Demo) return;
  var CLASSE = 'demo-nina', MOI = 'eleve-demo', MA_TABLE = 3, NB_FICTIFS = 28;
  var VUE = Demo.vue;
  var TABLES = { emc_seances: 'seance', emc_participants: 'participants', emc_mots: 'mots', emc_notes: 'notes',
                 emc_votes: 'votes', emc_carte: 'carte', emc_aide: 'aide', emc_enquete: 'enquete' };
  var CONTENUS = global.CONTENUS_DEMO || {};

  function maintenant() { return new Date().toISOString(); }
  function copie(v) { return JSON.parse(JSON.stringify(v)); }
  function refus(texte, statut) { var e = new Error(texte); e.statut = statut || 403; return Promise.reject(e); }
  function uid() { return 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  /* Un hasard qui donne toujours la même chose pour la même graine. */
  function graine(t) { var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function hasard(t) { var a = graine(t); return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }

  function fictif(i) { return 'fictif-' + (i < 10 ? '0' : '') + i; }

  /* ---------- l'amorce : ce que la séance contient au départ ---------- */
  function semer() {
    if (Demo.lire('seance')) return;
    var r = hasard('demo-26');
    var participants = [];
    for (var i = 1; i <= NB_FICTIFS; i++) {
      participants.push({ classe_id: CLASSE, eleve_id: fictif(i), table_num: ((i - 1) % 8) + 1,
                          pret: i <= 22, pseudo: 'fictif-' + i, entre_le: maintenant() });
    }
    participants.push({ classe_id: CLASSE, eleve_id: MOI, table_num: MA_TABLE, pret: false, pseudo: 'demo-hibou-03', entre_le: maintenant() });

    /* des mots et des émotions inventés, pour que le nuage ne soit pas vide */
    var MOTS = ['moqueries', 'répétition', 'isolement', 'humiliation', 'réseaux sociaux', 'rumeurs', 'insultes', 'peur',
                'exclusion', 'solitude', 'injustice', 'méchanceté', 'photos', 'silence', 'témoins', 'honte', 'menaces', 'tristesse'];
    var EMOS = ['😢', '😡', '😔', '😨', '💪', '🤝', '😶', '😟', '💔', '🗣️'];
    var mots = [];
    for (var k = 1; k <= 18; k++) {
      var n = 1 + Math.floor(r() * 3), m = [];
      while (m.length < n) { var w = MOTS[Math.floor(Math.pow(r(), 1.6) * MOTS.length)]; if (m.indexOf(w) < 0) m.push(w); }
      var e = [EMOS[Math.floor(Math.pow(r(), 1.4) * EMOS.length)]];
      if (r() < 0.4) { var e2 = EMOS[Math.floor(r() * EMOS.length)]; if (e2 !== e[0]) e.push(e2); }
      mots.push({ classe_id: CLASSE, eleve_id: fictif(k), mots: m, emojis: e, maj_le: maintenant() });
    }

    /* deux camarades de la table 3 ont déjà pris des notes (textes inventés) */
    var notes = [
      { classe_id: CLASSE, eleve_id: fictif(3), texte: 'Le vote « like la personne que tu aimes le moins » : là, ça dépasse clairement.', maj_le: maintenant() },
      { classe_id: CLASSE, eleve_id: fictif(11), texte: 'Les dessins modifiés et montrés à toute la classe.', maj_le: maintenant() }
    ];

    /* quelques éléments déjà posés par les autres tables (inventés) */
    var EXEMPLES = { 1: ['Droit à l’image', 'orange'], 2: ['Honte, isolement', 'rouge'], 4: ['« C’est pour rire » ?', 'orange'],
                     5: ['Ceux qui likent', 'violet'], 6: ['Dire « stop »', 'vert'], 7: ['En parler à la CPE', 'vert'], 8: ['Le 3018', 'vert'] };
    var carte = [];
    Object.keys(EXEMPLES).forEach(function (z) {
      z = +z;
      var c = EMC.milieu(z), d = { x: Math.round(c.x - 210), y: Math.round(c.y - 50), l: 420, h: 100, texte: EXEMPLES[z][0], taille: 56 };
      if (!EMC.dansZone(z, 'texte', d)) return;
      carte.push({ id: 'exemple-' + z, classe_id: CLASSE, eleve_id: fictif(z), auteur: fictif(z), zone: z, type: 'texte',
                   couleur: EXEMPLES[z][1], donnees: d, masque: false, supprime: false, maj_le: maintenant() });
    });

    Demo.ecrire('participants', participants);
    Demo.ecrire('mots', mots);
    Demo.ecrire('notes', notes);
    Demo.ecrire('carte', carte);
    Demo.ecrire('votes', []);
    Demo.ecrire('aide', []);
    Demo.ecrire('enquete', []);
    Demo.ecrire('session', uid());
    Demo.ecrire('seance', { classe_id: CLASSE, module: 'nina', etape: 0, situation_courante: null, situation_revelee: false,
                            carte_figee: false, zones_verrouillees: [], cloturee_le: null });
  }
  semer();

  /* La vraie page élève garde des brouillons dans le localStorage
     (« emc.mots.<classe> »…). Une démo neuve repart sans eux. */
  if (VUE === 'eleve') {
    try {
      var s = Demo.lire('session');
      if (localStorage.getItem('formation.demo26.session') !== s) {
        var aOter = [];
        for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && /^emc\.[a-z]+\.demo-nina/.test(k)) aOter.push(k); }
        aOter.forEach(function (k) { localStorage.removeItem(k); });
        localStorage.setItem('formation.demo26.session', s);
      }
    } catch (e) { /* rien */ }
  }

  /* ---------- lire un chemin PostgREST ---------- */
  function analyser(chemin) {
    var q = chemin.indexOf('?'), table = q < 0 ? chemin : chemin.slice(0, q), f = {};
    (q < 0 ? '' : chemin.slice(q + 1)).split('&').forEach(function (p) {
      var i = p.indexOf('='); if (i < 0) return;
      f[p.slice(0, i)] = decodeURIComponent(p.slice(i + 1));
    });
    return { table: table, f: f };
  }
  function egal(f, cle) { return f[cle] && f[cle].indexOf('eq.') === 0 ? f[cle].slice(3) : null; }
  function moi() { return (Demo.lire('participants', []) || []).filter(function (p) { return p.eleve_id === MOI; })[0] || null; }

  function lignes(a) {
    var t = a.table, f = a.f;
    if (t === 'emc_contenus') return Object.keys(CONTENUS).map(function (k) { return { cle: k, valeur: copie(CONTENUS[k]) }; });
    if (t === 'emc_seances') return [Demo.lire('seance')];
    var cle = TABLES[t];
    if (!cle) return [];
    var l = Demo.lire(cle, []) || [];
    if (t === 'emc_aide' && VUE !== 'prof') return null;              // refusé : enseignants seulement
    if (t === 'emc_enquete' && VUE === 'eleve') return [];
    if (VUE === 'eleve') {
      if (t === 'emc_notes') {
        var table = (moi() || {}).table_num, ici = {};
        (Demo.lire('participants', []) || []).forEach(function (p) { if (p.table_num === table) ici[p.eleve_id] = true; });
        l = l.filter(function (x) { return ici[x.eleve_id]; });
      } else if (t !== 'emc_carte') {
        l = l.filter(function (x) { return x.eleve_id === MOI; });
      }
    }
    if (t === 'emc_carte') l = l.filter(function (x) { return !x.masque || VUE === 'prof'; });
    var e = egal(f, 'eleve_id'); if (e) l = l.filter(function (x) { return x.eleve_id === e; });
    var s = egal(f, 'situation'); if (s) l = l.filter(function (x) { return x.situation === s; });
    if (f.maj_le && f.maj_le.indexOf('gt.') === 0) { var d = f.maj_le.slice(3); l = l.filter(function (x) { return x.maj_le > d; }); }
    if (t === 'emc_participants' && VUE === 'prof') l = l.map(function (p) { return Object.assign({ eleves: { pseudo: p.pseudo, classe_id: null } }, p); });
    if (/^maj_le|^cree_le/.test(f.order || '')) l = l.slice().sort(function (x, y) { var k = f.order.split('.')[0]; return String(x[k]).localeCompare(String(y[k])); });
    /* seulement les colonnes demandées : la projection ne reçoit jamais d'identifiant */
    if (f.select && f.select !== '*' && f.select.indexOf('(') < 0) {
      var cols = f.select.split(',');
      l = l.map(function (x) { var o = {}; cols.forEach(function (c) { if (c in x) o[c] = x[c]; }); return o; });
    }
    return copie(l);
  }

  /* ---------- écrire ---------- */
  function poser(cle, l) { Demo.ecrire(cle, l); }
  function upsert(cle, ligne, memeQue) {
    var l = Demo.lire(cle, []) || [];
    ligne.maj_le = maintenant();
    var i = -1;
    l.forEach(function (x, j) { if (memeQue(x)) i = j; });
    if (i >= 0) l[i] = Object.assign(l[i], ligne); else l.push(ligne);
    poser(cle, l);
  }
  var dernierEvtCarte = 0;

  var ecrire = function (chemin, corps) {
    var a = analyser(chemin), t = a.table, seance = Demo.lire('seance');
    corps = copie(corps || {});
    if (t === 'emc_aide') {
      var l = Demo.lire('aide', []) || [];
      l.push(Object.assign({ id: uid(), statut: 'a_traiter', cree_le: maintenant() }, corps));
      poser('aide', l);
      Demo.evenement('« J’ai besoin d’en parler » : l’alerte rouge s’affiche au pilotage, et nulle part ailleurs. La projection ne la lit jamais.');
      return Promise.resolve();
    }
    if (t === 'emc_mots') {
      upsert('mots', corps, function (x) { return x.eleve_id === corps.eleve_id; });
      Demo.evenement('Mots et émotions reçus : ils entrent dans le nuage de la projection, sans nom.');
      return Promise.resolve();
    }
    if (t === 'emc_notes') {
      upsert('notes', corps, function (x) { return x.eleve_id === corps.eleve_id; });
      return Promise.resolve();
    }
    if (t === 'emc_votes') {
      if (seance.etape !== 6 || seance.situation_courante !== corps.situation || seance.situation_revelee) {
        return refus('new row violates row-level security policy');
      }
      upsert('votes', corps, function (x) { return x.eleve_id === corps.eleve_id && x.situation === corps.situation; });
      if (corps.eleve_id === MOI) Demo.evenement('Vote reçu : la jauge bouge au pilotage et à la projection. Ni le pilotage ni la projection n’affichent qui a voté quoi.');
      return Promise.resolve();
    }
    if (t === 'emc_carte') {
      var ok = seance.etape === 4 && !seance.carte_figee && (seance.zones_verrouillees || []).indexOf(corps.zone) < 0 &&
               (VUE === 'prof' || corps.zone === MA_TABLE) && EMC.dansZone(corps.zone, corps.type, corps.donnees);
      if (!ok) return refus('new row violates row-level security policy');
      var lc = Demo.lire('carte', []) || [];
      if (lc.some(function (x) { return x.id === corps.id; })) return Promise.resolve();     // « ignorer » les doublons
      lc.push(Object.assign({ masque: false, supprime: false }, corps, { maj_le: maintenant() }));
      poser('carte', lc);
      if (Date.now() - dernierEvtCarte > 8000) {
        dernierEvtCarte = Date.now();
        Demo.evenement('Un élément sur la carte mentale : il apparaît à la projection. La base refuse tout ce qui sort de la zone de la table.');
      }
      return Promise.resolve();
    }
    return refus('table inconnue dans la démo : ' + t, 400);
  };

  var modifier = function (chemin, champs) {
    var a = analyser(chemin), t = a.table, id;
    if (t === 'emc_seances') {
      if (VUE !== 'prof') return refus('new row violates row-level security policy');
      var s = Demo.lire('seance');
      Object.keys(champs).forEach(function (k) { s[k] = champs[k]; });
      Demo.ecrire('seance', s);
      return Promise.resolve();
    }
    if (t === 'emc_aide' && (id = egal(a.f, 'id'))) {
      if (VUE !== 'prof') return refus('new row violates row-level security policy');
      poser('aide', (Demo.lire('aide', []) || []).map(function (x) { return x.id === id ? Object.assign(x, champs) : x; }));
      return Promise.resolve();
    }
    if (t === 'emc_carte' && (id = egal(a.f, 'id'))) {
      var l = Demo.lire('carte', []) || [], trouve = false;
      l = l.map(function (x) {
        if (x.id !== id) return x;
        if (VUE !== 'prof' && x.eleve_id !== MOI) return x;
        trouve = true;
        return Object.assign(x, champs, { maj_le: maintenant() });
      });
      if (!trouve) return refus('new row violates row-level security policy');
      poser('carte', l);
      return Promise.resolve();
    }
    return refus('modification inconnue dans la démo : ' + t, 400);
  };

  var supprimer = function (chemin) {
    var a = analyser(chemin), id = egal(a.f, 'id');
    if (a.table === 'emc_aide' && id && VUE === 'prof') {
      poser('aide', (Demo.lire('aide', []) || []).filter(function (x) { return x.id !== id; }));
      return Promise.resolve();
    }
    return refus('suppression inconnue dans la démo', 400);
  };

  var rpc = function (nom, p) {
    p = p || {};
    if (nom === 'emc_entrer') return Promise.resolve({ classe_id: CLASSE, libelle: 'Groupe démo · séance fictive', table_num: MA_TABLE });
    if (nom === 'emc_pret') {
      var l = Demo.lire('participants', []) || [];
      l.forEach(function (x) { if (x.eleve_id === MOI) { x.pret = !!p.p_pret; x.pret_le = maintenant(); } });
      poser('participants', l);
      var n = l.filter(function (x) { return x.pret; }).length;
      Demo.evenement('« Je suis prêt·e » : le compteur du pilotage passe à ' + n + ' sur ' + l.length + '.');
      return Promise.resolve();
    }
    if (nom === 'emc_repondre_enquete') {
      /* comme la vraie fonction : ni l'élève ni l'heure ne sont gardés */
      var e = Demo.lire('enquete', []) || [];
      e.push({ id: uid(), reponses: p.p_reponses || {}, temoignage: p.p_temoignage || null });
      poser('enquete', e);
      Demo.evenement('Enquête reçue : la projection compte une réponse de plus. Rien ne la relie à l’élève.');
      return Promise.resolve();
    }
    return refus('fonction inconnue dans la démo : ' + nom, 400);
  };

  /* ---------- le « direct » : chaque changement de la mémoire partagée ---------- */
  var ecouter = function (table, filtre, rappel, relecture) {
    var cle = TABLES[table], actif = true, vus = {};
    if (relecture) { try { relecture(); } catch (e) { /* rien */ } }
    if (cle) {
      if (table === 'emc_carte') (Demo.lire('carte', []) || []).forEach(function (x) { vus[x.id] = x.maj_le; });
      Demo.ecouter(cle, function (v) {
        if (!actif) return;
        if (relecture) { relecture(); return; }
        if (!rappel) return;
        if (table === 'emc_seances') { rappel(copie(v), 'UPDATE'); return; }
        if (table === 'emc_carte') {
          var zone = /canal=eq\.[^:]+:(\d+)/.exec(filtre || '');
          (v || []).forEach(function (x) {
            if (vus[x.id] === x.maj_le) return;
            vus[x.id] = x.maj_le;
            if (zone && x.zone !== +zone[1]) return;
            rappel(copie(x), 'UPDATE');
          });
        }
      });
    }
    return { arreter: function () { actif = false; } };
  };

  EMC.lire = function (chemin) {
    var l = lignes(analyser(chemin));
    return l === null ? refus('permission denied for table emc_aide') : Promise.resolve(l);
  };
  EMC.ecrire = ecrire;
  EMC.modifier = modifier;
  EMC.supprimer = supprimer;
  EMC.rpc = rpc;
  EMC.ecouter = ecouter;
  EMC.etatDirect = function () { return 'direct'; };
  EMC.connecterCarte = function () { return Promise.resolve(); };
  EMC.carte = function () { return VUE === 'eleve' ? { identifiant: 'demo-hibou-03', sub: MOI } : null; };
  EMC.quitterCarte = function () {};

  /* ---------- propre à la démo : les votes des 28 élèves simulés ----------
     En vrai, une trentaine de tablettes votent en même temps. Ici, les
     élèves fictifs « prêts » votent en quelques secondes, autour de la
     zone attendue de la situation. Appelé par le pilotage quand il ouvre
     une situation. */
  var simulation = null;
  function centreAttendu(s) {
    var m = /(\d+)\s*[–-]\s*(\d+)/.exec((s && s.attendu) || '');
    var c = m ? (+m[1] + +m[2]) / 2 : 5, large = /débat|\//.test((s && s.attendu) || '');
    return { c: c, ecart: large ? 2.4 : 1.3 };
  }
  function simulerVotes(sit) {
    if (simulation) clearTimeout(simulation);
    if (!sit) return;
    var ca = centreAttendu(sit), r = hasard('votes-' + sit.id);
    var votants = (Demo.lire('participants', []) || []).filter(function (p) { return p.pret && p.eleve_id !== MOI; });
    var deja = {};
    (Demo.lire('votes', []) || []).forEach(function (v) { if (v.situation === sit.id) deja[v.eleve_id] = true; });
    votants = votants.filter(function (p) { return !deja[p.eleve_id]; });
    function suivant() {
      var s = Demo.lire('seance');
      if (!votants.length || s.situation_courante !== sit.id || s.situation_revelee) { simulation = null; return; }
      var p = votants.shift();
      var g = (r() + r() + r() - 1.5) * 2 * ca.ecart, v = Math.max(0, Math.min(10, Math.round(ca.c + g)));
      upsert('votes', { classe_id: CLASSE, situation: sit.id, eleve_id: p.eleve_id, valeur: v }, function (x) { return x.eleve_id === p.eleve_id && x.situation === sit.id; });
      simulation = setTimeout(suivant, 180 + Math.floor(r() * 260));
    }
    simulation = setTimeout(suivant, 600);
  }

  global.FauxEMC = { CLASSE: CLASSE, MOI: MOI, simulerVotes: simulerVotes,
                     nomDe: function (pseudo) { return pseudo === 'demo-hibou-03' ? 'Élève de la démo' : 'Élève ' + pseudo; } };
})(window);
