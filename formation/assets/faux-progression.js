/* ============================================================
 *  faux-progression.js — le client de base, sans base.
 *
 *  Les pages du cours parlent à Supabase par un seul objet, Progression
 *  (assets/js/progression.js). Ce fichier fournit un objet de MÊME
 *  interface, branché sur l'état partagé des démos (demo.js) : le vrai
 *  moteur des séquences (assets/js/sequence-snt.js) tourne alors tel
 *  quel — vrai bouton « J'ai vu un bug », vraie fenêtre 🎁, vrais
 *  retours sous la réponse — sans qu'un octet parte sur le réseau.
 *
 *  À charger APRÈS demo.js et AVANT sequence-snt.js, à la place de
 *  progression.js (jamais les deux).
 *
 *  Côté prof, la démo agit sur la même « base » par window.FauxBase :
 *    FauxBase.copies()                         toutes les copies
 *    FauxBase.validerCopie(code, commentaire)  ✓ validée
 *    FauxBase.signalerCopie(code, commentaire) ↺ à reprendre
 *    FauxBase.rouvrirCopie(code)               « Annuler » (rouvrir_copie, 010)
 *      (un retour ne s'archive que s'il porte un message, comme 059)
 *    FauxBase.signalements()                   la liste
 *    FauxBase.traiterSignalement(id) / remettreATraiter(id)
 *    FauxBase.accorderBonus(id) / retirerBonus(id)   +0,5
 *    FauxBase.supprimerSignalement(id)
 *    FauxBase.repondreSignalement(id, texte)
 *    FauxBase.ouvrirCorrige(seq, code, texte) / fermerCorrige(seq, code)
 *    FauxBase.semer(cle, valeur)               amorce, si la clé est vide
 *    FauxBase.profil({ pseudo, classe })        l'élève fictif
 *
 *  Formes des lignes : celles de progression.js (mesReponses, historique,
 *  mesBonus, mesCorriges), pour que le moteur n'y voie aucune différence.
 * ============================================================ */
(function (global) {
  'use strict';
  if (!global.Demo) throw new Error('faux-progression.js : charger demo.js avant.');
  var D = global.Demo;

  function maintenant() { return new Date().toISOString(); }
  function profil() {
    return D.lire('profil', { eleveId: 'eleve-demo', pseudo: 'eleve-demo', classe: '2nde démo', annee: '2026-2027' });
  }
  function ok(v) { return Promise.resolve(v); }
  function lireTable(nom, defaut) { return D.lire(nom, defaut); }

  /* ---------- progression (domaine, clé) ---------- */
  function lire(domaine, cle) {
    var p = lireTable('progression', {});
    return ok((p[domaine] && p[domaine][cle]) || {});
  }
  function lireTout(domaine) {
    var p = lireTable('progression', {});
    return ok(p[domaine] || {});
  }
  function ecrire(domaine, cle, valeur) {
    var p = lireTable('progression', {});
    p[domaine] = p[domaine] || {};
    var fusion = Object.assign({ v: 1 }, p[domaine][cle] || {}, valeur);
    p[domaine][cle] = fusion;
    D.ecrire('progression', p);
    return ok(fusion);
  }

  /* ---------- copies ---------- */
  function poserCopie(code, texte, statut) {
    var propre = String(texte || '').trim();
    if (!propre) return Promise.reject(new Error('REPONSE_VIDE'));
    if (propre.length > 4000) return Promise.reject(new Error('REPONSE_TROP_LONGUE : 4000 caractères maximum.'));
    var copies = lireTable('copies', {});
    var avant = copies[code];
    if (avant) {
      /* la base archive la version précédente (déclencheur du fichier 005) */
      var v = lireTable('versions', []);
      v.push({ code_activite: code, version: avant.version || 1, texte: avant.texte, statut: avant.statut,
               envoye_le: avant.envoye_le, archive_le: maintenant() });
      D.ecrire('versions', v);
    }
    copies[code] = { code_activite: code, texte: propre, statut: statut, version: avant ? (avant.version || 1) + 1 : 1,
                     commentaire_prof: null, envoye_le: maintenant(), corrige_le: null };
    D.ecrire('copies', copies);
    return ok(copies[code]);
  }
  function envoyerReponse(code, texte) {
    var b = document.body;
    if (b && b.getAttribute('data-reponses') === 'personnelles') return partager(code, texte);
    return poserCopie(code, texte, 'en_attente');
  }
  function partager(code, texte) { return poserCopie(code, texte, 'partage'); }
  function mesReponses(codes) {
    var copies = lireTable('copies', {});
    return ok(Object.keys(copies).filter(function (c) { return !codes || !codes.length || codes.indexOf(c) >= 0; })
      .map(function (c) { return copies[c]; }));
  }
  function versions(code) {
    return ok(lireTable('versions', []).filter(function (v) { return v.code_activite === code; }));
  }
  function historique(codes) {
    codes = codes || [];
    var dans = function (l) { return codes.indexOf(l.code_activite) >= 0; };
    return ok({ versions: lireTable('versions', []).filter(dans), retours: lireTable('retours', []).filter(dans) });
  }

  /* ---------- signalements ---------- */
  function signaler(infos) {
    infos = infos || {};
    var message = String(infos.message || '').trim();
    if (message.length < 3) return Promise.reject(new Error('MESSAGE_VIDE'));
    var l = lireTable('signalements', []);
    l.push({ id: 's' + (l.length + 1) + '-' + Date.now().toString(36), cree_le: maintenant(),
             eleve: profil().eleveId, cle: infos.cle || 'demo', page: infos.page || 'demo', etape: infos.etape || null,
             message: message.slice(0, 1000), appareil: infos.appareil || null,
             traite: false, bonus_le: null, bonus_vu_le: null, reponse: null, reponse_le: null, reponse_vu_le: null });
    D.ecrire('signalements', l);
    D.evenement('Un signalement vient d’arriver dans l’onglet du professeur.');
    return ok(true);
  }
  /* Comme en base (mes_bonus) : seulement les signalements de CET élève.
     Une ligne amorcée sans « eleve » appartient à l'élève de la démo. */
  function aMoi(x) { return !x.eleve || x.eleve === profil().eleveId; }
  function mesBonus() {
    return ok(lireTable('signalements', []).filter(function (x) {
      return aMoi(x) && ((x.bonus_le && !x.bonus_vu_le) || (x.reponse && !x.reponse_vu_le));
    }).map(function (x) {
      return { id: x.id, cree_le: x.cree_le, etape: x.etape, extrait: x.message, bonus_le: x.bonus_le, reponse: x.reponse };
    }));
  }
  function bonusVus(ids) {
    var l = lireTable('signalements', []), t = maintenant();
    l.forEach(function (x) {
      if (ids.indexOf(x.id) < 0) return;
      if (x.bonus_le && !x.bonus_vu_le) x.bonus_vu_le = t;
      if (x.reponse && !x.reponse_vu_le) x.reponse_vu_le = t;
    });
    D.ecrire('signalements', l);
    return ok(ids.length);
  }

  /* ---------- photos déposées : en mémoire de l'onglet ---------- */
  function deposerImage(sequence, code, blob) {
    return new Promise(function (resolve) {
      var fr = new FileReader();
      fr.onload = function () {
        var im = lireTable('images', {});
        im[sequence + '/' + code] = fr.result;
        try { D.ecrire('images', im); } catch (e) { /* trop lourd : la démo garde l'aperçu à l'écran */ }
        resolve(sequence + '/' + code + '.jpg');
      };
      fr.onerror = function () { resolve(null); };
      fr.readAsDataURL(blob);
    });
  }
  function lireImage(sequence, code) { return ok(lireTable('images', {})[sequence + '/' + code] || null); }
  function supprimerImage(sequence, code) {
    var im = lireTable('images', {}); delete im[sequence + '/' + code]; D.ecrire('images', im); return ok(true);
  }

  function mesCorriges(sequence) { return ok((lireTable('corriges', {})[sequence] || []).slice()); }

  var rien = function () { return ok(null); };
  global.Progression = {
    disponible: function () { return true; },
    session: function () { return ok(profil()); },
    plafond: function () { return ok({ classe: false }); },
    creerCompte: rien, seConnecter: rien, quitter: rien, monterAccueil: function () {},
    reconnecter: function () {}, surRechargement: function () {},
    lire: lire, lireTout: lireTout, ecrire: ecrire,
    journal: rien,
    envoyerReponse: envoyerReponse, partager: partager,
    signaler: signaler, mesBonus: mesBonus, bonusVus: bonusVus,
    deposerImage: deposerImage, lireImage: lireImage, supprimerImage: supprimerImage,
    rejoindreAutreClasse: rien, changerGroupeSnt: rien,
    mesInscriptions: function () { return ok([]); },
    mesReponses: mesReponses, versions: versions, historique: historique,
    lienVideo: rien, mesCorriges: mesCorriges,
    friseIa: function () { return Promise.reject(new Error('DEMO : pas de tirage en démo')); },
    pen: function () { return Promise.reject(new Error('DEMO : pas de groupes en démo')); }
  };

  /* ---------- le côté prof ---------- */
  function decider(code, statut, commentaire) {
    var copies = lireTable('copies', {}), c = copies[code];
    if (!c) return null;
    c.statut = statut; c.commentaire_prof = commentaire || null; c.corrige_le = maintenant();
    D.ecrire('copies', copies);
    /* comme le déclencheur de 059 : seul un retour AVEC message s'archive
       (sans message, l'historique de l'élève n'a rien à montrer) */
    if (c.commentaire_prof && String(c.commentaire_prof).trim()) {
      var r = lireTable('retours', []);
      r.push({ code_activite: code, version: c.version || 1, commentaire: c.commentaire_prof, statut: statut, donne_le: c.corrige_le });
      D.ecrire('retours', r);
    }
    return c;
  }
  /* comme rouvrir_copie (010) : le « Annuler » du prof. Le retour déjà
     archivé reste dans l'historique de l'élève, comme en vrai. */
  function rouvrir(code) {
    var copies = lireTable('copies', {}), c = copies[code];
    if (!c) return null;
    c.statut = 'en_attente'; c.corrige_le = null; c.commentaire_prof = null;
    D.ecrire('copies', copies);
    return c;
  }
  function majSignalement(id, fn) {
    var l = lireTable('signalements', []);
    l.forEach(function (x) { if (x.id === id) fn(x); });
    D.ecrire('signalements', l);
    return l;
  }
  global.FauxBase = {
    copies: function () { return lireTable('copies', {}); },
    retours: function () { return lireTable('retours', []); },
    validerCopie: function (code, commentaire) { return decider(code, 'corrige', commentaire); },
    signalerCopie: function (code, commentaire) { return decider(code, 'signale', commentaire); },
    rouvrirCopie: rouvrir,
    signalements: function () { return lireTable('signalements', []); },
    traiterSignalement: function (id) { return majSignalement(id, function (x) { x.traite = true; }); },
    remettreATraiter: function (id) { return majSignalement(id, function (x) { x.traite = false; }); },
    /* comme le déclencheur de 026 : le +0,5 date le bonus et passe en traité */
    accorderBonus: function (id) { return majSignalement(id, function (x) { x.traite = true; x.bonus_le = maintenant(); }); },
    retirerBonus: function (id) { return majSignalement(id, function (x) { x.bonus_le = null; x.bonus_vu_le = null; }); },
    supprimerSignalement: function (id) {
      var l = lireTable('signalements', []).filter(function (x) { return x.id !== id; });
      D.ecrire('signalements', l); return l;
    },
    repondreSignalement: function (id, texte) { return majSignalement(id, function (x) { x.reponse = String(texte || '').trim() || null; x.reponse_le = maintenant(); }); },
    ouvrirCorrige: function (seq, code, texte) {
      var c = lireTable('corriges', {}); c[seq] = (c[seq] || []).filter(function (x) { return x.code !== code; });
      c[seq].push({ code: code, texte: texte }); D.ecrire('corriges', c);
    },
    fermerCorrige: function (seq, code) {
      var c = lireTable('corriges', {}); c[seq] = (c[seq] || []).filter(function (x) { return x.code !== code; }); D.ecrire('corriges', c);
    },
    progression: function () { return lireTable('progression', {}); },
    semer: function (cle, valeur) { if (D.lire(cle, undefined) === undefined) D.ecrire(cle, valeur); },
    profil: function (p) { D.ecrire('profil', Object.assign(profil(), p || {})); }
  };

  /* ---------- l'élève voit arriver le retour ----------
     Le moteur relève les copies toutes les 60 s ET quand la page redevient
     visible (sequence-snt.js, suivreCorrections). Quand le prof décide dans
     l'autre moitié de l'écran, on simule ce retour au premier plan : le vrai
     relevé du moteur tourne, et sa vraie fenêtre 📬 s'ouvre.
     La fenêtre 🎁 du +0,5 ne s'annonce qu'à l'ouverture d'une page : on
     rouvre donc la page de l'élève quand un bonus ou une réponse l'attend. */
  if (D.vue === 'eleve') {
    D.ecouter('copies', function (v, distant) { if (distant) document.dispatchEvent(new Event('visibilitychange')); });
    D.ecouter('signalements', function (l, distant) {
      if (!distant) return;
      var attend = (l || []).some(function (x) { return aMoi(x) && ((x.bonus_le && !x.bonus_vu_le) || (x.reponse && !x.reponse_vu_le)); });
      if (attend) setTimeout(function () { global.location.reload(); }, 400);
    });
  }
})(window);
