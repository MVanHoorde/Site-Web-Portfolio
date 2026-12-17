/* ============================================================
 *  deroule.js — le déroulé de la séance du 18/12 (window.SEANCE_DEROULE)
 *
 *  Une entrée par étape : id, type (le module etapes/<type>.js), titre,
 *  duree (minutes ; 0 : en bonus, hors du total), options (lues par le module), enchainer (tablette :
 *  l'étape suivante s'affiche dès la réponse donnée), ecran (ce que montre
 *  la projection, en une ou deux phrases : lu sur la tablette par « Que
 *  montre l'écran ? », panneau Aa ; un module qui a decrire() s'en passe),
 *  notes (ce que Loïc
 *  fait et dit : dans le conducteur, et sur la projection quand il montre
 *  sa page avec la touche V).
 *
 *  Une note qui commence par 🔒 reste sur le conducteur : elle n'est
 *  jamais projetée. Une note qui contient « [à compléter » non plus.
 *
 *  Ordre et durées : CONTRAT.md § 3 (Loïc, 14 et 15/12).
 * ============================================================ */
window.SEANCE_DEROULE = [
  { id: 'accueil', type: 'accueil', titre: 'On s’installe', duree: 5,
    ecran: 'À gauche, un grand QR code à scanner. À droite, le logo, la phrase « Ceci n’est pas une formation. » et le nombre de tablettes connectées, qui monte en direct.',
    options: {
      accroche: 'Ceci n’est pas une formation.',
      // la ligne discrète sur les traces (CONTRAT.md § 6) : tablette, puis écran
      traces: 'Cette page compte votre temps et vos clics, sans votre nom. Vous verrez pourquoi à la fin.',
      tracesEcran: 'Vos tablettes comptent votre temps et vos clics, sans votre nom. Vous verrez pourquoi à la fin.'
    },
    notes: ['Je lis à voix haute la ligne sur les traces.'] },

  { id: 'meteo', type: 'meteo', titre: 'La météo de la salle', duree: 4,
    ecran: 'Le plan de l’amphi se remplit : chaque zone prend la météo de ceux qui s’y trouvent. Viennent ensuite le total de chaque météo, un court bulletin, puis le nuage de vos mots sur l’IA : plus un mot revient, plus il est gros.',
    enchainer: 'nuage',
    options: {
      // l'amphi : 3 blocs (4, 12, 4 places), 15 rangs, l'écran en bas (compté par Loïc) ;
      // zones de 4 places sur 3 rangs (CONTRAT.md § 3)
      plan: { blocs: [ { id: 'g', places: 4 }, { id: 'c', places: 12 }, { id: 'd', places: 4 } ],
              niveaux: 15, zone: { places: 4, niveaux: 3 }, scene: 'bas', inclinaison: 0, profondeur: 1 }
    },
    notes: ['« Touchez votre place dans l’amphi, puis votre météo du jour. »'] },

  // porté par la météo (même écran, même étape : Loïc, 15/12) : jamais dans
  // le déroulé ni dans la navigation ; ses réponses gardent l'id « nuage »
  { id: 'nuage', type: 'nuage', dans: 'meteo', titre: 'L’IA, pour vous, c’est…', duree: 0,
    options: { question: 'L’IA, pour vous, c’est…', moment: 'debut' },
    notes: ['Je lis les plus gros à voix haute.'] },

  { id: 'ouverture', type: 'ouverture', titre: 'Comment je produis', duree: 15,
    notes: ['Je n’ai pas gagné de temps, j’ai fait plus.'] },

  { id: 'diapason', type: 'diapason', titre: 'À vous de jouer', duree: 9,
    ecran: 'D’abord le plan de l’amphi, partagé en équipes : Devant, Milieu, Fond, Gauche, Droite et Furtifs. Puis les questions du quiz, une par une, et à la fin le classement des équipes.',
    notes: ['On parie ses points.', '🔒 Si Diapason coince : 🛟 « Quiz de secours », sur le téléphone.'] },

  { id: 'mots', type: 'mots', titre: 'Les mots de l’IA', duree: 6,
    ecran: 'Seize cartes, une par mot de l’IA, avec le nombre de personnes qui ne le connaissent pas. Ensuite, les cartes se rangent du mot le moins connu au mieux connu, et certaines s’ouvrent sur leur définition.',
    notes: ['Touchez les mots que vous ne connaissez pas.'] },

  { id: 'balade', type: 'balade', titre: 'La balade', duree: 14,
    ecran: 'À gauche, ce que vous pouvez explorer et mes coups de cœur. À droite, les réalisations qui reçoivent le plus de cœurs dans la salle. Ensuite, ce que chaque coin de l’amphi préfère.',
    // à la 11e minute, un message à l'écran et sur les tablettes, fiches comprises (assets/minuteur.js)
    options: { alerte: { a: 11, titre: 'C’est bientôt fini : encore {n} minutes.', texte: 'Tout reste en ligne : vous pourrez y revenir.' } },
    notes: ['🔒 Trois minutes avant la fin, un message s’affiche partout : je rappelle tout le monde.'] },

  { id: 'atelier', type: 'atelier', titre: 'À vous d’essayer', duree: 8,
    // le budget de la salle (en dollars), puis les essais et les tokens par
    // onglet ouvert (rouvrir la page en redonne) : modifiables en direct depuis le conducteur
    options: { budget: 40, essais: 3, jetons: 25000,
      alerte: { a: 6, ecran: false, titre: 'Encore {n} minutes.', texte: 'C’est le moment de finir votre essai.' } },
    notes: ['Essayez un petit modèle, puis un grand.', '🔒 Claude pas branché : je passe cette étape.'] },

  { id: 'retours', type: 'retours', titre: 'On en parle', duree: 4,
    notes: ['Vos questions : à voix haute, ou avec « Réagir ».'] },

  { id: 'suite', type: 'suite', titre: 'La suite, ensemble', duree: 2,
    notes: ['Vos tablettes suivent l’écran.'] },

  // la surprise de la fin : le titre ne la dévoile pas (il paraît dans le
  // déroulé projeté quand Loïc montre sa page)
  { id: 'stats', type: 'stats', titre: 'Une dernière chose…', duree: 2,
    ecran: 'Le plan de l’amphi, avec ce que vos tablettes ont compté par groupe : le temps passé, les touches, les sorties de l’appli, les moments sans un geste. Puis vos réactions, ce que je m’interdis de garder, et l’objectif du jour.',
    notes: ['Ce que vos tablettes ont compté, sans un seul nom.'] },

  // en bonus, « si j'ai le temps » (Loïc, 16/12) : hors du total minuté
  { id: 'avis', type: 'avis', titre: 'Votre avis', duree: 0,
    notes: ['Une minute, sans nom.'] }
];
