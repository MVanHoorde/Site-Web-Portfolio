/* ============================================================
 *  Démo 40 — les données FICTIVES, communes aux deux vues.
 *
 *  Ce que la vraie base garde (bdd/schema/009 et 013) : des faits,
 *  jamais un « retard ». Ici, les mêmes formes de lignes :
 *    classes         id, code, libelle, avance_max, ouvert_jusqu_au
 *    seances_faites  classe_id, sequence, seance, faite_le, origine,
 *                    note, travail_donne, non_termine
 *    absences        eleve_id, sequence, seance (aucun motif)
 *  et, côté élève, le résumé que chaque séquence écrit (EtatSNT.resume).
 *
 *  Tout est inventé : la classe « 2nde démo », son code, les pseudos
 *  « demo-… », les dates (calculées à partir d'aujourd'hui) et les
 *  textes du cahier de textes du groupe B, écrits pour la démo à partir
 *  de l'objectif affiché de la séance (pages/2nde-snt-t1-internet.html).
 *  Semés une fois par onglet (FauxBase.semer) : les deux vues lisent
 *  et écrivent la même « base ».
 * ============================================================ */
(function (global) {
  'use strict';

  /* 'AAAA-MM-JJ' à J + n, à l'heure locale (même raison que
     aujourdhui() dans prof/index.html : toISOString() rend l'UTC) */
  function jour(n) {
    var d = new Date(); d.setDate(d.getDate() + (n || 0));
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  var A = 'demo-a', B = 'demo-b';

  var DonneesDemo = {
    jour: jour,
    CLASSE: A,
    /* l'élève de la vue de droite */
    MOI: 'eleve-demo',

    classes: [
      { id: A, code: 'DEMO40', libelle: '2nde démo',   espace: 'snt', actif: true, avance_max: 2, ouvert_jusqu_au: null },
      { id: B, code: 'DEMO41', libelle: '2nde démo B', espace: 'snt', actif: true, avance_max: 2, ouvert_jusqu_au: null }
    ],

    /* eleves_classes de la 2nde démo : des pseudonymes, rien d'autre */
    eleves: [
      { id: 'eleve-demo',     pseudo: 'eleve-demo' },
      { id: 'demo-loutre-11', pseudo: 'demo-loutre-11' },
      { id: 'demo-cedre-12',  pseudo: 'demo-cedre-12' },
      { id: 'demo-orque-13',  pseudo: 'demo-orque-13' },
      { id: 'demo-lynx-14',   pseudo: 'demo-lynx-14' },
      { id: 'demo-saule-15',  pseudo: 'demo-saule-15' },
      { id: 'demo-pic-16',    pseudo: 'demo-pic-16' }
    ],

    faites: function () {
      function f(classe, sequence, seance, n, textes) {
        return Object.assign({ classe_id: classe, sequence: sequence, seance: seance, origine: 'saisie',
                               faite_le: jour(n), note: null, travail_donne: null, non_termine: null }, textes || {});
      }
      return [
        f(A, 'snt-t0', 's1', -70), f(A, 'snt-t0', 's2', -63), f(A, 'snt-t0', 's3', -56), f(A, 'snt-t0', 's4', -49),
        f(A, 'snt-t1', 's1', -7),
        f(B, 'snt-t0', 's1', -69), f(B, 'snt-t0', 's2', -62), f(B, 'snt-t0', 's3', -55), f(B, 'snt-t0', 's4', -48),
        f(B, 'snt-t1', 's1', -6),
        /* texte écrit pour la démo (voir l'en-tête) */
        f(B, 'snt-t1', 's2', -1, {
          note: 'Histoire du réseau, d’ARPANET au modèle TCP/IP, avec la France dedans. Remise en ordre sur une frise.',
          travail_donne: 'Finir la frise de la séance 2 sur le site.',
          non_termine: 'La frise, pour ceux qui ne l’ont pas terminée.'
        })
      ];
    },

    absences: [
      { eleve_id: 'demo-lynx-14', sequence: 'snt-t1', seance: 's1' }
    ],

    /* Le résumé de chaque élève, séance par séance : f étapes à valider
       faites sur t. Les t sont ceux des vraies pages (étapes data-gate). */
    T: { 'snt-t0': { s1: 6, s2: 8, s3: 6, s4: 3 },
         'snt-t1': { s1: 3, s2: 4, s3: 3, s4: 5, s5: 4, s6: 5 } },
    avancement: {
      'eleve-demo':     { 'snt-t0': { s1: 6, s2: 8, s3: 6, s4: 3 }, 'snt-t1': { s1: 3, s2: 2 } },
      'demo-loutre-11': { 'snt-t0': { s1: 6, s2: 8, s3: 6, s4: 3 }, 'snt-t1': { s1: 3, s2: 4, s3: 1 } },
      'demo-cedre-12':  { 'snt-t0': { s1: 6, s2: 8, s3: 6, s4: 3 }, 'snt-t1': { s1: 3, s2: 1 } },
      'demo-orque-13':  { 'snt-t0': { s1: 6, s2: 8, s3: 6, s4: 1 }, 'snt-t1': { s1: 1 } },
      'demo-lynx-14':   { 'snt-t0': { s1: 6, s2: 8, s3: 6, s4: 3 }, 'snt-t1': {} },
      'demo-saule-15':  { 'snt-t0': { s1: 6, s2: 8, s3: 6, s4: 3 }, 'snt-t1': { s1: 3, s2: 2 } },
      'demo-pic-16':    { 'snt-t0': { s1: 6, s2: 8, s3: 2 },        'snt-t1': {} }
    },

    /* le résumé, à la forme de EtatSNT.resume() (assets/js/sequence-snt.js) */
    resume: function (eleveId, sequence) {
      var faits = (DonneesDemo.avancement[eleveId] || {})[sequence];
      var t = DonneesDemo.T[sequence];
      if (!faits || !t) return null;
      var noms = (global.SEANCES_SNT || {})[sequence] || [];
      var out = { seances: [], f: 0, t: 0 };
      Object.keys(t).forEach(function (id) {
        var s = noms.find(function (x) { return x.id === id; }) || {};
        var f = faits[id] || 0;
        out.seances.push({ id: id, num: s.num || '', nom: s.nom || '', f: f, t: t[id] });
        out.f += f; out.t += t[id];
      });
      return out;
    },

    /* Amorce de la « base » commune : une fois par onglet. */
    semer: function () {
      var FB = global.FauxBase;
      FB.semer('classes', DonneesDemo.classes);
      FB.semer('seances_faites', DonneesDemo.faites());
      FB.semer('absences', DonneesDemo.absences);
      FB.profil({ eleveId: 'eleve-demo', pseudo: 'eleve-demo', classe: '2nde démo' });
      /* la progression de l'élève de droite, que le hub lit
         (Progression.lireTout('cours')) et que la grille du professeur
         lit aussi : une seule source */
      var p = global.Demo.lire('progression', {});
      if (!p.cours) {
        p.cours = {};
        ['snt-t0', 'snt-t1'].forEach(function (k) {
          p.cours[k] = { v: 1, resume: DonneesDemo.resume('eleve-demo', k), vu_le: new Date().toISOString() };
        });
        global.Demo.ecrire('progression', p);
      }
    }
  };

  global.DonneesDemo = DonneesDemo;
})(window);
