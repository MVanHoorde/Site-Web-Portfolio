/* ============================================================
 *  faux-diapason.js — la « base » de la démo 21, dans la page.
 *  ------------------------------------------------------------
 *  Le vrai Diapason (outils/quiz/) parle à Supabase : quatre
 *  fonctions côté élève, trois côté écran projeté, toutes en SQL
 *  (bdd/schema/047-quiz.sql, 048-quiz-renommer.sql,
 *  053-quiz-indice-calculatrice.sql). La démo charge les VRAIS
 *  scripts (quiz-commun.js, quiz-animer.js, quiz-eleve.js) et ne
 *  remplace que Quiz.rpc, Quiz.rest et Quiz.canal par cette
 *  imitation, qui répond comme la base : chaque fonction utile est
 *  transcrite du SQL, avec sa provenance en tête.
 *
 *  Les deux moitiés de l'écran partagent l'état par Demo
 *  (sessionStorage + BroadcastChannel) : rien ne part sur le réseau.
 *  Un seul écrivain par clé : l'écran projeté écrit « parties »,
 *  le téléphone écrit « joueurs », « reponses » et « indices ».
 *
 *  Fidèle : le téléphone ne reçoit que ce que rend quiz_etat,
 *  l'énoncé et les choix, jamais la bonne réponse avant la
 *  correction ; l'indice seulement une fois payé.
 *  Pas fidèle : les corrigés sont écrits dans ce fichier, donc
 *  lisibles avec l'inspecteur. En vrai, ils ne quittent pas la base.
 * ============================================================ */
(function (global) {
  'use strict';
  var Q = global.Quiz, D = global.Demo;
  if (!Q || !D) return;

  /* ---------------------------------------------------------
   *  1. Un localStorage à part
   *  Les vrais scripts gardent le jeton du joueur et la partie
   *  en cours dans localStorage (clés quiz.joueur, quiz.animation).
   *  La démo est sur la même origine que le vrai Diapason : sans
   *  cette précaution, elle écraserait le jeton d'un collègue qui
   *  joue une vraie partie. Ici, tout va dans sessionStorage, sous
   *  le préfixe de la démo, et s'efface avec l'onglet.
   * --------------------------------------------------------- */
  var PREF_LS = 'formation.demo.' + D.id + '.ls.', memo = {};
  function ss() { try { return global.sessionStorage; } catch (e) { return null; } }
  var faux = {
    getItem: function (k) {
      var s = ss(); k = String(k);
      try { return s ? s.getItem(PREF_LS + k) : (k in memo ? memo[k] : null); } catch (e) { return null; }
    },
    setItem: function (k, v) {
      var s = ss(); k = String(k); v = String(v);
      try { if (s) s.setItem(PREF_LS + k, v); else memo[k] = v; } catch (e) { memo[k] = v; }
    },
    removeItem: function (k) {
      var s = ss(); k = String(k);
      try { if (s) s.removeItem(PREF_LS + k); } catch (e) { /* rien */ }
      delete memo[k];
    },
    clear: function () { /* rien : la démo se remet à zéro par Demo.reinitialiser() */ },
    key: function () { return null; },
    length: 0
  };
  try {
    Object.defineProperty(global, 'localStorage', { configurable: true, enumerable: true, get: function () { return faux; } });
  } catch (e) { /* navigateur qui refuse : les vrais scripts écriraient dans le vrai localStorage */ }

  /* ---------------------------------------------------------
   *  2. Le quiz de la démo
   *  Quatre QCM PUBLICS de la séquence de SNT « Représenter
   *  l'information » (pages/2nde-snt-m1-representer-information.html,
   *  blocs REP-Q1, REP-Q2, REP-Q4, REP-Q3) : énoncés, choix, bonne
   *  réponse et commentaire (devenu « À retenir ») repris tels quels.
   *  Les notions, les « pourquoi » des réponses fausses et l'indice
   *  sont écrits pour la démo, d'après ces commentaires.
   * --------------------------------------------------------- */
  var PAGE = 'pages/2nde-snt-m1-representer-information.html';
  var QUESTIONS = [
    {
      type: 'qcm', temps: 30, notion: 'Le binaire',
      enonce: 'Pourquoi une machine ne compte-t-elle qu’avec deux chiffres ?',
      options: [
        'Parce que les mathématiques interdisent d’utiliser une autre base',
        'Parce que cela économise de la mémoire pendant les calculs longs',
        'Parce que ses composants ne distinguent que deux états électriques',
        'Parce que les premiers ordinateurs ont été construits en Amérique'
      ],
      correct: [2],
      pourquoi: [
        'Aucune règle de mathématiques n’impose une base : nous comptons bien en base 10, et le temps en base 60.',
        'La raison est matérielle : un transistor laisse passer le courant, ou non. Deux états, deux chiffres.',
        null,
        'Le pays n’y est pour rien : c’est le composant, le transistor, qui n’a que deux états.'
      ],
      cours: 'Un transistor est un interrupteur : le courant passe ou il ne passe pas. Distinguer dix niveaux de tension serait possible, mais bien trop fragile — la moindre variation fausserait la lecture.',
      revoir: { texte: 'S1 · Pourquoi seulement deux chiffres ?', lien: PAGE + '#etape-rep-s1-deux-chiffres' }
    },
    {
      type: 'qcm', temps: 30, notion: 'L’octet',
      enonce: 'Quelle est la plus grande valeur qu’un octet puisse contenir ?',
      options: [
        '256, puisque c’est le nombre de combinaisons possibles',
        '255, parce que la première valeur écrite est 0, pas 1',
        '128, qui est le poids du bit le plus à gauche de l’octet',
        '254, car une valeur est réservée pour indiquer le signe'
      ],
      correct: [1],
      pourquoi: [
        '256 combinaisons, oui, mais la première est 0 : elles vont donc de 0 à 255.',
        null,
        '128 est le poids du bit de gauche seulement. Tous les bits à 1 : 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255.',
        'Rien n’est réservé : les 256 combinaisons servent toutes, de 0 à 255.'
      ],
      indice: 'La plus petite valeur qu’un octet puisse contenir est 0.',
      cours: '256 combinaisons, mais la première est 0 : elles vont donc de 0 à 255. C’est l’erreur la plus fréquente — on compte à partir de zéro.',
      revoir: { texte: 'S1 · L’octet, et le piège du 255', lien: PAGE + '#etape-rep-s1-octet-255' }
    },
    {
      type: 'qcm', temps: 30, notion: 'Bit et octet',
      enonce: '« 100 Mb/s » sur une offre internet, « 100 Mo » pour un fichier : est-ce la même chose ?',
      options: [
        'Oui, o et b sont deux façons d’écrire la même unité',
        'Non : b désigne le bit, o l’octet — un octet vaut huit bits',
        'Oui, mais l’un se dit en anglais et l’autre en français',
        'Non : le premier est un poids, le second une durée'
      ],
      correct: [1],
      pourquoi: [
        'Le b minuscule est le bit, le o l’octet : deux unités différentes, un octet vaut huit bits.',
        null,
        'Ce n’est pas une affaire de langue : le bit et l’octet sont deux unités, et l’octet vaut huit bits.',
        'Ni poids ni durée : 100 Mb/s est un débit (des bits par seconde), 100 Mo une quantité de données.'
      ],
      cours: 'Le petit b, c’est le bit ; le o, c’est l’octet, qui en vaut huit. Un débit de 100 Mb/s télécharge donc environ 12,5 Mo par seconde. C’est la confusion la plus répandue du numérique.',
      revoir: { texte: 'S2 · De l’octet au téraoctet', lien: PAGE + '#etape-rep-s2-prefixes' }
    },
    {
      type: 'qcm', temps: 30, notion: 'Préfixes binaires',
      enonce: 'Ton disque de 500 Go n’en affiche que 465. Que s’est-il passé ?',
      options: [
        'Le fabricant a menti sur la capacité réelle du disque vendu',
        'Le système réserve 35 Go pour ses propres fichiers cachés',
        'Les deux comptent la même chose, avec deux unités différentes',
        'Une partie du disque est défectueuse et se trouve désactivée'
      ],
      correct: [2],
      pourquoi: [
        'Personne ne ment : le fabricant compte en puissances de 10, le système en puissances de 2.',
        'Rien n’est caché : 465, ce sont les mêmes octets, comptés en Gio (2³⁰ octets) au lieu de Go.',
        null,
        'Le disque est entier : c’est l’unité qui change, pas le nombre d’octets.'
      ],
      cours: 'Le fabricant compte en puissances de 10, le système en puissances de 2. Même nombre d’octets, deux façons de le nommer — et le système affiche « Go » là où il calcule des Gio.',
      revoir: { texte: 'S2 · Pourquoi ton disque de 500 Go n’en fait que 465', lien: PAGE + '#etape-rep-s2-1000-1024' }
    }
  ];

  var QUIZ = {
    id: 'quiz-demo', slug: 'demo-representer-information', titre: 'Représenter l’information',
    description: 'Démo de la formation : données fictives.', niveau: '2de', matiere: 'SNT',
    partage: false, catalogue: true, salle: 'SNTDEM', categorie: 'dossier-m1',
    auteur: 'prof-demo', modifie_le: '2026-12-13T08:00:00Z', questions: QUESTIONS
  };
  /* Les dossiers (051) : la vraie section « 2de SNT » et son visuel
     de l'accueil, puis un dossier de chapitre. */
  var DOSSIERS = [
    { id: 'section-snt', parent: null, nom: '2de SNT', sigle: 'SNT', ordre: 0, visible_eleves: true, auteur: 'prof-demo',
      image: 'assets/img/snt/2nde-snt-t0-systemes-informatises/t0-carte-mere.jpg', focus: null },
    { id: 'dossier-m1', parent: 'section-snt', nom: 'Représenter l’information', sigle: null, ordre: 0, visible_eleves: true, auteur: 'prof-demo',
      image: null, focus: null }
  ];

  /* La classe fictive : quatre élèves joués par la démo, qui arrivent
     sur l'affiche l'un après l'autre et répondent selon un scénario
     fixe : [choix, délai en ms, pari, indice] pour chaque question. */
  var FICTIFS = [
    { id: 'fictif-a', pseudo: 'Élève fictif A', arrivee: 1500 },
    { id: 'fictif-b', pseudo: 'Élève fictif B', arrivee: 3000 },
    { id: 'fictif-c', pseudo: 'Élève fictif C', arrivee: 4500 },
    { id: 'fictif-d', pseudo: 'Élève fictif D', arrivee: 6000 }
  ];
  var SCENARIO = {
    'fictif-a': [[2, 3200, true], [1, 4000], [1, 2800, true], [1, 5900]],
    'fictif-b': [[1, 5500], [0, 3100, true], [1, 6000], [2, 4400]],
    'fictif-c': [[2, 4100], [1, 7200, false, true], [0, 4500], [2, 6300, true]],
    'fictif-d': [[2, 6800], [0, 5000], [1, 5200], [0, 3600]]
  };

  /* ---------------------------------------------------------
   *  3. L'état partagé
   * --------------------------------------------------------- */
  var H12 = 12 * 3600000;
  function copie(v) { return v == null ? v : JSON.parse(JSON.stringify(v)); }
  function iso(ms) { return new Date(ms).toISOString(); }
  function nouvellePartie(id, pin, groupe, pari, cree) {
    return { id: id, quiz_id: QUIZ.id, titre: QUIZ.titre, questions: copie(QUESTIONS), pin: pin, groupe: groupe,
             options: { pari: !!pari }, phase: 'accueil', idx: -1, version: 0, cree: cree, close_le: null,
             hist: {}, exclus: [] };
  }
  var t0 = D.lire('t0', null);
  if (!t0) t0 = D.ecrire('t0', Date.now());
  var premiereFois = D.lire('parties', null) == null;
  function parties() {
    return D.lire('parties', null) || { 'partie-demo': nouvellePartie('partie-demo', '123456', '2nde démo', true, t0) };
  }
  function partie(id) { return parties()[id] || null; }
  function enregistrer(p) { var t = parties(); t[p.id] = p; D.ecrire('parties', t); }
  function joueursReels() { return D.lire('joueurs', []); }
  function reponsesReelles() { return D.lire('reponses', []); }
  function indicesReels() { return D.lire('indices', []); }

  function erreur(code) { return new Error(code); }
  var PAS_ICI = 'Pas dans cette démo : en vrai, ce bouton écrit dans la base du site.';

  /* ---------------------------------------------------------
   *  4. Les règles, transcrites du SQL
   * --------------------------------------------------------- */
  /* transcrit de bdd/schema/047-quiz.sql (quiz_juger, cas qcm et vf) */
  function entiersTries(l) {
    var vus = {};
    (l || []).forEach(function (e) { if (/^[0-9]+$/.test(String(e))) vus[+e] = true; });
    return Object.keys(vus).map(Number).sort(function (a, b) { return a - b; });
  }
  function juger(q, r) {
    if (!r || !Array.isArray(r.choix)) return { juste: false, categorie: 'autre' };
    var choix = entiersTries(r.choix), attendu = entiersTries(q.correct);
    var juste = choix.join(',') === attendu.join(',');
    return { juste: juste, categorie: choix.length === 1 ? String(choix[0]) : (juste ? 'juste' : 'faux') };
  }
  /* transcrit de bdd/schema/047-quiz.sql (quiz_points) : 1 000 points au
     plus, la moitié perdue au fil du chrono ; pari : +25 % si juste, −200 sinon */
  function points(juste, t, duree, sur) {
    if (juste) return Math.round(1000 * (1 - Math.min(t, duree) / (2 * Math.max(duree, 1))) * (sur ? 1.25 : 1));
    return sur ? -200 : 0;
  }
  function aIndice(q) { return typeof q.indice === 'string' && q.indice.trim() !== ''; }
  function duree(q) { return (q.temps || 20) * 1000; }
  /* transcrit de bdd/schema/053-quiz-indice-calculatrice.sql (quiz_question_publique) :
     ce que le téléphone reçoit. Ni « correct », ni « pourquoi », ni le texte de l'indice. */
  function publique(q) {
    var o = { type: q.type, enonce: q.enonce, temps: q.temps || 20 };
    if (q.notion) o.notion = q.notion;
    if (q.image) o.image = q.image;
    if (q.type === 'vf') o.options = q.options || ['Vrai', 'Faux'];
    if (q.type === 'qcm') o.options = q.options;
    if (q.type === 'qcm' && q.correct.length > 1) o.multiple = true;
    if (aIndice(q)) o.a_indice = true;
    if (q.calculatrice === true) o.calculatrice = true;
    return copie(o);
  }
  /* transcrit de bdd/schema/053-quiz-indice-calculatrice.sql (quiz_question_corrigee) :
     ce qui n'arrive qu'à la correction */
  function corrigee(q) {
    var o = {};
    if (q.type === 'qcm' || q.type === 'vf') o.correct = q.correct;
    if (q.cours) o.cours = q.cours;
    if (q.revoir) o.revoir = q.revoir;
    if (q.image_correction) o.image_correction = q.image_correction;
    return copie(o);
  }
  /* transcrit de bdd/schema/047-quiz.sql (quiz_pourquoi, cas qcm) */
  function pourquoi(q, categorie) {
    return /^[0-9]+$/.test(String(categorie || '')) && q.pourquoi ? (q.pourquoi[+categorie] || null) : null;
  }

  /* Les élèves fictifs : inscrits, réponses et indices se calculent
     à partir des débuts et fins réels de chaque question (hist). */
  function fictifPresent(p, f, now) { return p.cree + f.arrivee <= now && p.exclus.indexOf(f.id) < 0; }
  function reponseFictive(p, f, i, now) {
    var h = p.hist[i], s = SCENARIO[f.id] && SCENARIO[f.id][i], q = p.questions[i];
    if (!h || !s || !q || p.exclus.indexOf(f.id) >= 0) return null;
    var quand = h.debut + s[1];
    if (quand > Math.min(h.fin, now) || p.cree + f.arrivee > quand) return null;
    var reponse = { choix: [s[0]] }, v = juger(q, reponse);
    var sur = !!s[2] && !!p.options.pari, ind = !!s[3] && aIndice(q);
    var gain = v.juste ? points(true, s[1], duree(q), sur) : 0;
    if (ind) gain = Math.round(gain / 2);
    return { joueur: f.id, partie: p.id, idx: i, reponse: reponse, juste: v.juste, categorie: v.categorie,
             points: gain - (sur && !v.juste ? 200 : 0), temps_ms: s[1], sur: sur, indice: ind };
  }
  function indiceFictif(p, f, i, now) {
    var h = p.hist[i], s = SCENARIO[f.id] && SCENARIO[f.id][i];
    if (!h || !s || !s[3] || !aIndice(p.questions[i]) || p.exclus.indexOf(f.id) >= 0) return false;
    return h.debut + s[1] / 2 <= Math.min(h.fin, now);
  }

  function joueursDe(p, now) {
    var l = FICTIFS.filter(function (f) { return fictifPresent(p, f, now); })
      .map(function (f) { return { id: f.id, pseudo: f.pseudo, rejoint: p.cree + f.arrivee }; });
    joueursReels().forEach(function (j) {
      if (j.partie === p.id && p.exclus.indexOf(j.id) < 0) l.push({ id: j.id, pseudo: j.pseudo, rejoint: j.rejoint });
    });
    return l.sort(function (a, b) { return a.rejoint - b.rejoint; });
  }
  function reponsesDe(p, i, now) {
    var l = [];
    FICTIFS.forEach(function (f) { var r = reponseFictive(p, f, i, now); if (r) l.push(r); });
    reponsesReelles().forEach(function (r) {
      if (r.partie === p.id && r.idx === i && p.exclus.indexOf(r.joueur) < 0) l.push(r);
    });
    return l;
  }
  function toutesReponses(p, now) {
    var l = [];
    for (var i = 0; i < p.questions.length; i++) l = l.concat(reponsesDe(p, i, now));
    return l;
  }
  function nbIndices(p, i, now) {
    var n = FICTIFS.filter(function (f) { return indiceFictif(p, f, i, now); }).length;
    indicesReels().forEach(function (x) { if (x.partie === p.id && x.idx === i && p.exclus.indexOf(x.joueur) < 0) n++; });
    return n;
  }
  function indicePris(joueur, p, i) {
    return indicesReels().some(function (x) { return x.joueur === joueur && x.partie === p && x.idx === i; });
  }
  function joueurParJeton(jeton) {
    return joueursReels().filter(function (j) { return j.jeton === jeton; })[0] || null;
  }
  function hasard() { return Math.random().toString(36).slice(2, 10); }
  function nettoyerPseudo(s) { return String(s == null ? '' : s).trim().replace(/\s+/g, ' '); }
  function verifierPseudo(v) {
    if (/[\u0000-\u001f\u007f<>]/.test(v) || v.charAt(0) === '#') throw erreur('QUIZ_PSEUDO_INVALIDE');
    if (v.length < 2 || v.length > 24) throw erreur('QUIZ_PSEUDO_LONGUEUR');
  }

  /* ---------- côté élève ---------- */
  /* transcrit de bdd/schema/047-quiz.sql (quiz_rejoindre) */
  function rejoindre(a) {
    var v = nettoyerPseudo(a.p_pseudo), now = Date.now();
    verifierPseudo(v);
    var pin = String(a.p_pin || '').replace(/\D/g, ''), t = parties(), p = null;
    Object.keys(t).forEach(function (id) { var x = t[id]; if (x.pin === pin && !x.close_le && x.cree > now - H12) p = x; });
    if (!p) throw erreur('QUIZ_PIN_INCONNU');
    var deja = joueursDe(p, now);
    if (deja.length >= 120) throw erreur('QUIZ_COMPLET');
    if (deja.some(function (j) { return j.pseudo.toLowerCase() === v.toLowerCase(); })) throw erreur('QUIZ_PSEUDO_PRIS');
    var j = { id: 'joueur-' + hasard(), partie: p.id, jeton: 'jeton-' + hasard(), pseudo: v, rejoint: now };
    D.ecrire('joueurs', joueursReels().concat([j]));
    D.evenement('« ' + v + ' » a rejoint la partie, sans compte : son nom s’inscrit sur l’écran projeté.');
    return { jeton: j.jeton, partie: p.id, pseudo: v };
  }
  /* transcrit de bdd/schema/048-quiz-renommer.sql (quiz_renommer) :
     le même joueur change de nom, sans ajouter un concurrent */
  function renommer(a) {
    var v = nettoyerPseudo(a.p_pseudo);
    verifierPseudo(v);
    var l = joueursReels(), j = l.filter(function (x) { return x.jeton === a.p_jeton; })[0];
    var p = j && partie(j.partie);
    if (!j || !p || p.exclus.indexOf(j.id) >= 0) throw erreur('QUIZ_EXCLU');
    if (joueursDe(p, Date.now()).some(function (x) { return x.id !== j.id && x.pseudo.toLowerCase() === v.toLowerCase(); })) throw erreur('QUIZ_PSEUDO_PRIS');
    j.pseudo = v;
    D.ecrire('joueurs', l);
    return { pseudo: v };
  }
  /* transcrit de bdd/schema/053-quiz-indice-calculatrice.sql (quiz_etat) :
     tout ce que le téléphone affiche, en un appel */
  function etat(a) {
    var j = joueurParJeton(a.p_jeton);
    var p = j && partie(j.partie);
    if (!j || !p || p.exclus.indexOf(j.id) >= 0) return { phase: 'exclu' };
    var now = Date.now();
    if (p.cree < now - 24 * 3600000) return { phase: 'expiree' };
    var n = p.questions.length, borne = p.phase === 'question' ? p.idx : n;
    var toutes = toutesReponses(p, now).filter(function (r) { return r.idx < borne; });
    function scoreDe(id) {
      return Math.max(0, toutes.filter(function (r) { return r.joueur === id; })
        .reduce(function (s, r) { return s + r.points; }, 0));
    }
    var js = joueursDe(p, now), v = scoreDe(j.id);
    var res = {
      phase: p.phase, idx: p.idx, total: n, version: p.version, mode: 'classe', titre: p.titre, pseudo: j.pseudo,
      pari: !!p.options.pari, score: v, rang: 1 + js.filter(function (x) { return scoreDe(x.id) > v; }).length, joueurs: js.length
    };
    if ((p.phase === 'question' || p.phase === 'correction') && p.idx >= 0 && p.idx < n) {
      var q = p.questions[p.idx];
      res.question = publique(q);
      if (indicePris(j.id, p.id, p.idx)) res.mon_indice = q.indice;
      var r = reponsesReelles().filter(function (x) { return x.joueur === j.id && x.partie === p.id && x.idx === p.idx; })[0];
      if (r) { res.ma_reponse = copie(r.reponse); res.sur = r.sur; }
      if (p.phase === 'question') res.reste_ms = Math.max(0, Math.floor(p.hist[p.idx].fin - now));
      else {
        var c = corrigee(q);
        c.repondu = !!r; c.juste = r ? r.juste : false; c.points = r ? r.points : 0;
        if (r && r.categorie) c.categorie = r.categorie;
        if (r && r.indice) c.indice = true;
        var pq = pourquoi(q, r && r.categorie);
        if (pq) c.pourquoi = pq;
        res.correction = c;
      }
    } else if (p.phase === 'fin') {
      var miennes = toutesReponses(p, now).filter(function (x) { return x.joueur === j.id; });
      var juste = function (i) { return miennes.some(function (x) { return x.idx === i && x.juste; }); };
      var parNotion = {};
      p.questions.forEach(function (qq, i) {
        var nom = qq.notion || 'Sans notion';
        var e = parNotion[nom] = parNotion[nom] || { notion: nom, ratees: 0, sur: 0, revoir: [] };
        e.sur++;
        if (!juste(i)) {
          e.ratees++;
          if (qq.revoir && !e.revoir.some(function (x) { return JSON.stringify(x) === JSON.stringify(qq.revoir); })) e.revoir.push(qq.revoir);
        }
      });
      res.bilan = {
        justes: miennes.filter(function (x) { return x.juste; }).length,
        notions: Object.keys(parNotion).map(function (k) { return parNotion[k]; })
          .filter(function (e) { return e.ratees > 0; })
          .map(function (e) { if (!e.revoir.length) delete e.revoir; return e; })
          .sort(function (x, y) { return y.ratees - x.ratees || (x.notion < y.notion ? -1 : x.notion > y.notion ? 1 : 0); })
      };
    }
    return res;
  }
  /* transcrit de bdd/schema/053-quiz-indice-calculatrice.sql (quiz_indice) :
     la prise est enregistrée AVANT que le texte ne soit rendu */
  function indice(a) {
    var j = joueurParJeton(a.p_jeton), p = j && partie(j.partie), now = Date.now();
    if (!j || !p || p.exclus.indexOf(j.id) >= 0) throw erreur('QUIZ_EXCLU');
    var h = p.hist[a.p_idx];
    if (p.phase !== 'question' || p.idx !== a.p_idx || !h || now > h.fin + 1500) throw erreur('QUIZ_TROP_TARD');
    var q = p.questions[a.p_idx];
    if (!aIndice(q)) throw erreur('QUIZ_PAS_D_INDICE');
    if (reponsesReelles().some(function (x) { return x.joueur === j.id && x.partie === p.id && x.idx === a.p_idx; })) throw erreur('QUIZ_DEJA_REPONDU');
    if (!indicePris(j.id, p.id, a.p_idx)) D.ecrire('indices', indicesReels().concat([{ joueur: j.id, partie: p.id, idx: a.p_idx }]));
    D.evenement('Indice payé : la base note la prise avant de rendre le texte. Cette question ne rapportera que la moitié des points.');
    return { indice: q.indice };
  }
  /* transcrit de bdd/schema/053-quiz-indice-calculatrice.sql (quiz_repondre) :
     la base juge et compte les points avec SON horloge */
  function repondre(a) {
    var j = joueurParJeton(a.p_jeton), p = j && partie(j.partie), now = Date.now();
    if (!j || !p || p.exclus.indexOf(j.id) >= 0) throw erreur('QUIZ_EXCLU');
    var h = p.hist[a.p_idx];
    if (p.phase !== 'question' || p.idx !== a.p_idx || !h || now > h.fin + 1500) throw erreur('QUIZ_TROP_TARD');
    var r = a.p_reponse;
    if (!r || typeof r !== 'object' || Array.isArray(r) || JSON.stringify(r).length >= 4000) throw erreur('QUIZ_REPONSE_INVALIDE');
    var q = p.questions[a.p_idx], v = juger(q, r);
    var t = Math.max(0, Math.floor(now - h.debut));
    var sur = !!a.p_sur && !!p.options.pari, ind = indicePris(j.id, p.id, a.p_idx);
    var gain = v.juste ? points(true, t, duree(q), sur) : 0;
    if (ind) gain = Math.round(gain / 2);
    var l = reponsesReelles();
    if (l.some(function (x) { return x.joueur === j.id && x.partie === p.id && x.idx === a.p_idx; })) throw erreur('QUIZ_DEJA_REPONDU');
    l.push({ joueur: j.id, partie: p.id, idx: a.p_idx, reponse: copie(r), juste: v.juste, categorie: v.categorie,
             points: gain - (sur && !v.juste ? 200 : 0), temps_ms: t, sur: sur, indice: ind });
    D.ecrire('reponses', l);
    D.evenement('Réponse envoyée' + (sur ? ' avec le pari' : '') + ' : c’est la base qui juge, avec son horloge. Le téléphone ne sait pas encore si c’est juste.');
    return { enregistre: true };
  }

  /* ---------- côté écran projeté ---------- */
  /* transcrit de bdd/schema/053-quiz-indice-calculatrice.sql (quiz_suivi) */
  function suivi(a) {
    var p = partie(a.p_partie), now = Date.now();
    if (!p) throw erreur('QUIZ_PARTIE_INCONNUE');
    var toutes = toutesReponses(p, now);
    return {
      phase: p.phase, idx: p.idx, version: p.version, ferme: !!p.close_le,
      reste_ms: p.phase === 'question' ? Math.max(0, Math.floor(p.hist[p.idx].fin - now)) : null,
      joueurs: joueursDe(p, now).map(function (j) {
        return { id: j.id, pseudo: j.pseudo, score: Math.max(0, toutes.filter(function (r) { return r.joueur === j.id; })
          .reduce(function (s, r) { return s + r.points; }, 0)) };
      }),
      reponses: reponsesDe(p, p.idx, now).map(function (r) {
        return { joueur: r.joueur, reponse: copie(r.reponse), juste: r.juste, categorie: r.categorie, points: r.points,
                 temps_ms: r.temps_ms, sur: r.sur, indice: r.indice };
      }),
      indices: nbIndices(p, p.idx, now)
    };
  }
  /* transcrit de bdd/schema/047-quiz.sql (quiz_piloter) */
  function piloter(a) {
    var p = partie(a.p_partie), now = Date.now();
    if (!p) throw erreur('QUIZ_PARTIE_INCONNUE');
    if (a.p_action === 'question') {
      var i = a.p_idx == null ? p.idx + 1 : a.p_idx;
      if (i < 0 || i >= p.questions.length) throw erreur('QUIZ_QUESTION_HORS_LISTE');
      p.phase = 'question'; p.idx = i; p.hist[i] = { debut: now, fin: now + duree(p.questions[i]) }; p.version++;
      D.evenement('Question ' + (i + 1) + ' lancée : chaque téléphone reçoit l’énoncé et les choix, pas la bonne réponse.');
    } else if (a.p_action === 'corriger') {
      if (p.phase !== 'question') throw erreur('QUIZ_PAS_DE_QUESTION');
      p.phase = 'correction'; p.hist[p.idx].fin = Math.min(p.hist[p.idx].fin, now); p.version++;
      D.evenement('Correction : la bonne réponse arrive enfin sur le téléphone, avec le « pourquoi » de l’erreur et le lien vers le cours.');
    } else if (a.p_action === 'fin') {
      p.phase = 'fin'; p.close_le = p.close_le || now; p.version++;
      D.evenement('Fin de partie : le podium au tableau, et sur chaque téléphone le bilan par notion, avec « Revoir ».');
    } else if (a.p_action === 'fermer') {
      p.close_le = p.close_le || now; p.version++;
    } else throw erreur('QUIZ_ACTION_INCONNUE');
    enregistrer(p);
    return { phase: p.phase, idx: p.idx, version: p.version,
             reste_ms: p.phase === 'question' ? Math.max(0, Math.floor(p.hist[p.idx].fin - now)) : null };
  }
  /* transcrit de bdd/schema/047-quiz.sql (quiz_exclure) : un pseudonyme
     déplacé sort de la partie, ses réponses avec lui */
  function exclure(a) {
    var p = partie(a.p_partie);
    if (!p) return null;
    if (p.exclus.indexOf(a.p_joueur) < 0) p.exclus.push(a.p_joueur);
    enregistrer(p);
    D.evenement('Un pseudonyme retiré de la partie : sur son téléphone, « Tu n’es plus dans cette partie ».');
    return null;
  }
  /* transcrit de bdd/schema/047-quiz.sql (quiz_lancer) : un PIN neuf à chaque
     lancement ; la salle d'attente abandonnée du même quiz se ferme */
  function lancer(a) {
    var now = Date.now(), t = parties(), pris = {};
    Object.keys(t).forEach(function (id) {
      var x = t[id];
      if (x.quiz_id === a.p_quiz && !x.close_le && x.phase === 'accueil') x.close_le = now;
      if (!x.close_le) pris[x.pin] = true;
    });
    var pin;
    do { pin = String(100000 + Math.floor(Math.random() * 900000)); } while (pris[pin]);
    var id = 'partie-' + hasard();
    t[id] = nouvellePartie(id, pin, a.p_groupe ? String(a.p_groupe).trim().slice(0, 60) : null, a.p_options && a.p_options.pari, now);
    D.ecrire('parties', t);
    D.evenement('Nouvelle partie ouverte, code ' + pin.slice(0, 3) + ' ' + pin.slice(3) + ' : les téléphones déjà entrés restent sur l’ancienne.');
    return { id: id, pin: pin };
  }
  function ligne(p) {
    return { id: p.id, quiz_id: p.quiz_id, titre: p.titre, questions: copie(p.questions), pin: p.pin, groupe: p.groupe,
             options: copie(p.options), phase: p.phase, idx: p.idx, version: p.version, mode: 'classe',
             ouverte_le: iso(p.cree), close_le: p.close_le ? iso(p.close_le) : null };
  }

  /* ---------------------------------------------------------
   *  5. Quiz.rpc, Quiz.rest, Quiz.canal : branchés ici
   * --------------------------------------------------------- */
  var RPC = {
    quiz_rejoindre: rejoindre, quiz_renommer: renommer, quiz_etat: etat, quiz_indice: indice, quiz_repondre: repondre,
    quiz_suivi: suivi, quiz_piloter: piloter, quiz_exclure: exclure, quiz_lancer: lancer,
    est_gestionnaire: function () { return false; },
    quiz_anonymiser: function () { return null; }
  };
  function plusTard(fn) {
    /* une page qui passe la main à l'autre fichier ne doit rien écrire */
    if (D.redirection) return new Promise(function () {});
    return new Promise(function (ok, ko) {
      setTimeout(function () { try { ok(copie(fn())); } catch (e) { ko(e); } }, 40);
    });
  }
  Q.rpc = function (nom, params) {
    return plusTard(function () {
      if (RPC[nom]) return RPC[nom](params || {});
      if (/^quiz_(salle|entrainer|solo)$/.test(nom)) throw erreur('Pas dans cette démo : en vrai, le QR code fixe du quiz mène ici à la salle d’attente, ou à l’entraînement seul.');
      throw erreur(PAS_ICI);
    });
  };
  Q.rest = function (chemin, options) {
    return plusTard(function () {
      if (options && options.methode && options.methode !== 'GET') throw erreur(PAS_ICI);
      var now = Date.now(), m;
      if (/^quiz_quiz\?/.test(chemin)) return [QUIZ];
      if (/^quiz_categories\?/.test(chemin)) return DOSSIERS;
      if (/^quiz_parties\?select=id,titre/.test(chemin)) {
        var t = parties();
        return Object.keys(t).map(function (id) { return t[id]; })
          .filter(function (p) { return !p.close_le && p.cree > now - H12; })
          .sort(function (a, b) { return b.cree - a.cree; }).map(ligne);
      }
      if ((m = /^quiz_parties\?id=eq\.([^&]+)/.exec(chemin))) { var p = partie(decodeURIComponent(m[1])); return p ? [ligne(p)] : []; }
      throw erreur(PAS_ICI);
    });
  };
  /* Le « réveil » de l'écran projeté (Supabase Realtime en vrai) :
     ici, un message entre les deux moitiés de l'écran. Il ne porte
     aucune donnée, comme le vrai : le téléphone relit son état. */
  Q.canal = function (idPartie, surReveil, surStatut) {
    var actif = true;
    D.ecouter('reveil', function (v, distant) { if (actif && distant && v && v.partie === idPartie) surReveil({ v: v.v }); });
    if (surStatut) setTimeout(function () { surStatut(true); }, 0);
    return {
      envoyer: function (v) { if (actif) D.ecrire('reveil', { partie: idPartie, v: v, t: Date.now() }); },
      fermer: function () { actif = false; }
    };
  };

  /* Pas de connexion dans la démo : un enseignant fictif. */
  Q.exigerConnexion = function (conteneur, suite) {
    var moi = document.getElementById('moi');
    if (moi) moi.textContent = 'Enseignant fictif';
    suite();
  };
  Q.monUid = function () { return 'prof-demo'; };
  Q.session = function () { return { email: 'Enseignant fictif' }; };
  /* Le QR code de l'affiche mène à la vue élève de la démo (en vrai :
     outils/quiz/?pin=…). Sur un autre appareil, c'est une autre partie
     fictive : rien ne relie deux appareils. */
  Q.urlEleve = function (pin) { var u = new URL('./', global.location.href).href; return pin ? u + '?vue=eleve' : u; };
  Q.urlSalle = function () { return new URL('./', global.location.href).href + '?vue=eleve'; };

  /* À la première ouverture, l'écran projeté s'ouvre directement sur
     la partie de la démo (en vrai : « Lancer » depuis la bibliothèque). */
  if (D.vue === 'projection' && premiereFois && !D.redirection) {
    faux.setItem('quiz.animation', 'partie-demo');
    faux.setItem('quiz.dossier', 'dossier-m1');
    faux.setItem('quiz.groupe', '2nde démo');
  }

  /* ---------------------------------------------------------
   *  6. Les pages que la démo n'a pas
   * --------------------------------------------------------- */
  var AILLEURS = {
    stats: 'Pas dans cette démo : en vrai, les statistiques s’ouvrent ici (réussite par question, par notion, par élève). Elles restent à l’enseignant.',
    editer: 'Pas dans cette démo : en vrai, l’éditeur de quiz s’ouvre ici, avec ses huit types de questions.',
    entrainement: 'Pas dans cette démo : en vrai, la page d’entraînement des élèves s’ouvre ici (sections, chapitres, quiz).'
  };
  var bulle = null, minuteurBulle = null;
  function annoncer(texte) {
    if (!bulle) {
      var st = document.createElement('style');
      st.textContent = '.demo-bulle{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483001;' +
        'max-width:min(560px,92vw);background:#0b1d39;color:#fff;font:500 15px/1.45 Inter,system-ui,sans-serif;' +
        'padding:12px 16px;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.25);cursor:pointer}' +
        '.demo-bulle[hidden]{display:none}';
      document.head.appendChild(st);
      bulle = document.createElement('div');
      bulle.className = 'demo-bulle'; bulle.setAttribute('role', 'status'); bulle.hidden = true;
      bulle.title = 'Toucher pour fermer';
      bulle.onclick = function () { bulle.hidden = true; };
      document.body.appendChild(bulle);
    }
    bulle.textContent = texte; bulle.hidden = false;
    clearTimeout(minuteurBulle);
    minuteurBulle = setTimeout(function () { bulle.hidden = true; }, 7000);
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var m = /^(stats|editer|entrainement|animer)\.html/.exec(a.getAttribute('href') || '');
    if (!m) return;
    e.preventDefault(); e.stopPropagation();
    if (m[1] === 'animer') { global.location.reload(); return; }
    annoncer(AILLEURS[m[1]]);
  }, true);
})(window);
