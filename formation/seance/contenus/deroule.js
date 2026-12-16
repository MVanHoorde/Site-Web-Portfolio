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
    notes: [
      'Le QR est à l’écran. Je laisse le compteur monter, je ne parle pas encore.',
      '« Ceci n’est pas une formation » : clin d’œil à Magritte. C’est la première fois que je fais ça, je le dis.',
      'La ligne sur les traces, en bas : je la lis à voix haute. Rien de caché.',
      'Quand le compteur ralentit : on passe à la météo.'
    ] },

  { id: 'meteo', type: 'meteo', titre: 'La météo de la salle', duree: 4,
    ecran: 'Le plan de l’amphi se remplit : chaque zone prend la météo de ceux qui s’y trouvent. Viennent ensuite le total de chaque météo, un court bulletin, puis le nuage de vos mots sur l’IA : plus un mot revient, plus il est gros.',
    enchainer: 'nuage',
    options: {
      // l'amphi : 3 blocs (4, 12, 4 places), 15 rangs, l'écran en bas (compté par Loïc) ;
      // zones de 4 places sur 3 rangs (CONTRAT.md § 3)
      plan: { blocs: [ { id: 'g', places: 4 }, { id: 'c', places: 12 }, { id: 'd', places: 4 } ],
              niveaux: 15, zone: { places: 4, niveaux: 3 }, scene: 'bas', inclinaison: 0, profondeur: 1 }
    },
    notes: [
      '« Touchez votre place dans l’amphi, puis votre météo du jour. »',
      'Je laisse l’amphi se remplir à l’écran, sans commenter.',
      'Puis → : je regroupe, je lis le bulletin, j’ouvre le nuage. Mélanger : touche M.',
      'Les tablettes passent seules au nuage : l’écran peut montrer les deux.',
      'Le nuage : plusieurs mots possibles. Je lis les plus gros à voix haute. Un mot déplacé : je le masque d’un clic, sans commentaire.'
    ] },

  // porté par la météo (même écran, même étape : Loïc, 15/12) : jamais dans
  // le déroulé ni dans la navigation ; ses réponses gardent l'id « nuage »
  { id: 'nuage', type: 'nuage', dans: 'meteo', titre: 'L’IA, pour vous, c’est…', duree: 0,
    options: { question: 'L’IA, pour vous, c’est…', moment: 'debut' },
    notes: [
      'Plusieurs mots possibles. Je lis les plus gros à voix haute.',
      'Un mot déplacé : je le masque d’un clic, sans commentaire.'
    ] },

  { id: 'ouverture', type: 'ouverture', titre: 'Comment je produis', duree: 15,
    notes: [
      'L’objectif du jour d’abord, puis ma vision et le revers : la folie des grandeurs.',
      'La chaîne en quatre appuis : ma boucle, je publie, les tablettes, un problème. Un clic sur un maillon l’ouvre.',
      'Au choix, si j’ai le temps : pourquoi Claude, du code, quatre modèles, l’erreur sur la Lune, les interdits.',
      'Puis les grandes réussites, et le bilan : je n’ai pas gagné de temps, j’ai fait plus.'
    ] },

  { id: 'diapason', type: 'diapason', titre: 'À vous de jouer', duree: 9,
    ecran: 'D’abord le plan de l’amphi, partagé en équipes : Devant, Milieu, Fond, Gauche, Droite et Furtifs. Puis les questions du quiz, une par une, et à la fin le classement des équipes.',
    notes: [
      'Diapason, mon quiz maison, a remplacé Kahoot dans mes classes.',
      'On parie ses points. Après chaque question, une ou deux réactions, pas plus.',
      '🔒 Suivant fait tout : il ouvre la partie (mise libre cochée), pose la question, arrête le chrono, montre la finale. 14 questions, 6 minutes de chrono. Si Diapason coince : le quiz direct, dans le pilotage.'
    ] },

  { id: 'mots', type: 'mots', titre: 'Les mots de l’IA', duree: 6,
    ecran: 'Seize cartes, une par mot de l’IA, avec le nombre de personnes qui ne le connaissent pas. Ensuite, les cartes se rangent du mot le moins connu au mieux connu, et certaines s’ouvrent sur leur définition.',
    notes: [
      'Touchez les mots que vous ne connaissez pas. L’écran compte.',
      'Suivant : les cartes se rangent, des moins connues aux mieux connues. Je clique sur celles que je veux ouvrir.',
      'Les cartes restent sur vos tablettes : vous les relirez quand vous voudrez.'
    ] },

  { id: 'balade', type: 'balade', titre: 'La balade', duree: 14,
    ecran: 'À gauche, ce que vous pouvez explorer et mes coups de cœur. À droite, les réalisations qui reçoivent le plus de cœurs dans la salle. Ensuite, ce que chaque coin de l’amphi préfère.',
    notes: [
      'Trois questions, et les fiches qui vous ressemblent se colorent.',
      'En doré : mes coups de cœur. Marquez les vôtres, l’écran les montre.',
      'Promenez-vous, essayez. Je passe dans les rangs.',
      'Sur vos tablettes aussi : Quelle IA pour quoi, des essais déjà faits, le questionnaire.',
      'Le bouton jaune « Mon idée » est là jusqu’à la fin. Suivant montre ce que chaque coin de l’amphi aime.',
      '🔒 Trois minutes avant la fin, je rappelle tout le monde.'
    ] },

  { id: 'atelier', type: 'atelier', titre: 'À vous d’essayer', duree: 8,
    // le budget de la salle (en dollars), puis les essais et les tokens par
    // onglet ouvert (rouvrir la page en redonne) : modifiables en direct depuis le conducteur
    options: { budget: 25, essais: 3, jetons: 25000 },
    notes: [
      'Trois chemins : un document, juste une idée, ou regarder sans rien envoyer. Aucun nom d’élève.',
      'Essayez un petit modèle, puis un grand : regardez la différence.',
      'Les dollars et les tokens montent en direct : voilà ce que coûte l’IA.',
      '🔒 Claude pas branché ? Le conducteur le dit : je passe cette étape.'
    ] },

  { id: 'retours', type: 'retours', titre: 'On en parle', duree: 4,
    notes: [
      'Ce que la salle a aimé pendant la balade. On en discute.',
      'Vos questions : à voix haute, ou celles que vous avez écrites avec « Réagir ».',
      '🔒 Deux choses à piocher dans le pilotage : les questions en attente, et une ou deux idées reçues, sans nom (seules celles dont l’auteur a coché la case me sont proposées).'
    ] },

  { id: 'suite', type: 'suite', titre: 'La suite, ensemble', duree: 2,
    notes: [
      'Vos tablettes suivent l’écran : pour quoi, puis quand et comment, puis la page qui reste. Vous touchez, ça monte ici.',
      'À chaque fois, un champ « Autre remarque ». Vous pouvez tout écrire.',
      'Je peux venir avec une idée, ou juste animer et écouter.',
      'La page qui reste est provisoire : je la revois avec vos réponses. Le QR code sera en salle des profs.'
    ] },

  // la surprise de la fin : le titre ne la dévoile pas (il paraît dans le
  // déroulé projeté quand Loïc montre sa page)
  { id: 'stats', type: 'stats', titre: 'Une dernière chose…', duree: 2,
    ecran: 'Le plan de l’amphi, avec ce que vos tablettes ont compté par groupe : le temps passé, les touches, les sorties de l’appli, les moments sans un geste. Puis vos réactions, ce que je m’interdis de garder, et l’objectif du jour.',
    notes: [
      'Ce que vos tablettes ont compté pendant la séance. Sans un seul nom.',
      'Somme ou moyenne par tablette : je passe de l’une à l’autre avec la touche M.',
      'Le message : on peut garder le contrôle.',
      'Je montre ma page une dernière fois : rien de caché.',
      'Dernière vue : l’objectif du jour. J’invite à toucher « Mon idée ».',
      'Merci. Je reste là pour les questions.',
      'S’il reste une minute : Suivant ouvre « Votre avis ».'
    ] },

  // en bonus, « si j'ai le temps » (Loïc, 16/12) : hors du total minuté
  { id: 'avis', type: 'avis', titre: 'Votre avis', duree: 0,
    notes: [
      'Une minute, sans nom : ce que vous avez pensé de la séance.',
      'Les remarques écrites n’arrivent que sur mon ordinateur, jamais à l’écran.',
      '🔒 Suivant montre le résumé. Je peux aussi ne pas le montrer : tout est gardé (export CSV, dans le pilotage).'
    ] }
];
