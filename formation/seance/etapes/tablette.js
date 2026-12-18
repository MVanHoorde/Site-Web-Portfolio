/* fabriqué par _outils/formation/regrouper.mjs : ne pas modifier ici */
/* contenus/deroule.js */
try {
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

} catch (e) { setTimeout(function () { throw e; }); }
/* contenus/objectif.js */
try {
/* L'objectif du jour : une seule source, montrée au début de « Comment je
 * produis » et revue à la toute fin (étape « stats »).
 * D'après la dictée de Loïc du 15/12 : tout se corrige ici. */
window.SEANCE_OBJECTIF = {
  titre: 'L’objectif du jour',
  phrase: 'Retrouver ce cours que vous rêvez de faire depuis longtemps.',
  points: [
    { icone: '👀', texte: 'Voir ce qu’un enseignant peut construire.' },
    { icone: '💡', texte: 'Repérer une idée qui vous ressemble.' },
    { icone: '✍️', texte: 'L’écrire : on la construit ensemble.' }
  ],
  fin: 'Alors, cette idée ?'
};

} catch (e) { setTimeout(function () { throw e; }); }
/* contenus/ouverture.js */
try {
/* Contenu de « Comment je produis » (étape ouverture) et de l'étape Diapason.
 * Les mots se retouchent ici ; les dessins vivent dans etapes/ouverture.js
 * (la chaîne, les panneaux) et etapes/ouverture-idees.js (les réussites).
 * - partie : la partie où la diapo se range (les trois noms en bas de l'écran)
 * - fiche : ce que montrent la TABLETTE et le panneau d'un maillon
 *   (quoi, moi, cout, lien) ; un champ qui commence par « [ » n'est
 *   jamais montré (ni projeté, ni sur tablette) : il est signalé au conducteur
 * - notes : visibles dans le conducteur seulement (jamais projetées)
 * - aVerifier : true → signalé dans le conducteur
 * - source : d'où vient le fait (conducteur seulement)
 * - montrer: false retire une diapo ou un panneau, partout
 * La première diapo, l'objectif du jour, vient de contenus/objectif.js.
 */
window.SEANCE_OUVERTURE = {

  /* Les trois parties, nommées en bas de l'écran. */
  parties: [
    { id: 'production', nom: 'La production' },
    { id: 'reussites', nom: 'Les grandes réussites' },
    { id: 'bilan', nom: 'Le bilan provisoire' }
  ],

  /* La tablette : la chaîne, chaque maillon se touche et ouvre une fiche courte.
     suivre: true  → un maillon s'ouvre sur la tablette quand il apparaît à
                     l'écran (les autres restent fermés, cadenas) ;
     suivre: false → tous les maillons sont ouverts d'emblée. */
  tablette: {
    suivre: true,
    titre: 'La chaîne',
    consigne: 'Touchez un maillon.',
    attente: 'Les maillons s’ouvrent au fil de l’écran.',
    verrou: 'Bientôt à l’écran',
    nouveau: 'Nouveau',
    libelles: { quoi: 'C’est quoi ?', moi: 'Ce que j’en fais', concret: 'Concrètement', cout: 'Ce que ça coûte', modeles: 'Une demande, quatre modèles', interdits: 'Fichiers interdits' },
    plus: 'En savoir plus',
    suivant: 'Maillon suivant',
    fermer: 'Fermer',
    idees: 'Les idées à reprendre'
  },

  diapos: [
    /* ==================== La production ==================== */
    {
      id: 'objectif', partie: 'production', objectif: true,
      notes: 'Le texte vient de contenus/objectif.js : il revient tel quel à la toute fin. Je le lis, puis : « Je vais vous montrer ce que j’ai fait. Cherchez ce qui vous fait dire : moi, ça fait longtemps que je voudrais… »'
    },
    {
      id: 'vision', partie: 'production',
      titre: 'Comment je produis',
      leitmotiv: [
        { icone: '🧭', texte: 'Ma vision.' },
        { icone: '⚡', texte: 'Des assistants infatigables.', sous: 'Bien plus qu’un échafaudage.' }
      ],
      revers: { etiquette: 'Le revers', texte: 'La folie des grandeurs.', sous: 'Savoir s’arrêter sur une idée, et la peaufiner.' },
      notes: 'Proposition, d’après tes mots du 15/12 : « ma vision » ; « échafaudage c’est pas mal, mais c’est plus : des assistants omniscients et infatigables » (« omniscients » n’est pas à l’écran : dis-le avec recul, ils se trompent) ; « une espèce d’empereur… ça donne la folie des grandeurs » ; « être capable de focus sur l’idée, arrêter d’en faire trop, et peaufiner ».'
    },
    {
      id: 'chaine', partie: 'production',
      titre: 'Des boucles, pas une ligne droite',
      /* Quatre appuis. Les places et les flèches : etapes/ouverture.js. */
      pas: ['ma boucle, sur mon PC', 'quand c’est assez bon : en ligne', 'les élèves et les collègues', 'un problème : retour à « Je dicte »'],
      zones: [
        { id: 'moi', pas: 1, nom: 'Mon contrôle' },
        { id: 'ligne', pas: 2, nom: 'En ligne' }
      ],
      etiquettes: {
        teste: 'je teste,\nje corrige',
        saut: 'quand c’est\nassez bon',
        minute: 'en une minute',
        retour: 'Un problème ? On me le dit, je redicte.'
      },
      noeuds: [
        { cle: 'dicte', pas: 1, zone: 'moi', icone: '🎙️', nom: 'Je dicte', legende: 'à voix haute',
          fiche: {
            quoi: 'La saisie vocale : je parle, le texte s’écrit.',
            moi: 'Je dicte mes demandes à Claude, à voix haute. Puis je teste, et je redicte.',
            lien: null
          } },
        { cle: 'claude', pas: 1, zone: 'moi', icone: '🤖', nom: 'Claude Code', legende: 'le « vibe coding »',
          chiffre: '32', chiffreSous: 'interdits dans ses réglages',
          fiche: {
            quoi: 'Une IA qui lit et écrit mes fichiers, sur mon ordinateur. Créer en parlant : c’est le « vibe coding ».',
            moi: 'Il écrit le code. Je teste, je corrige.',
            cout: 'Un abonnement : environ 19 € par mois (Pro), 93 € (Max), 185 € (Ultra).',
            lien: { texte: 'Claude Code', url: 'https://code.claude.com/docs/fr/overview' },
            autres: [{ texte: 'Pourquoi Claude ?', url: 'quelle-ia.html' }]
          },
          source: 'Interdits : demos/47-claude-code/fiche.json (32 règles de refus : 25 lectures, 7 commandes) et .claude/settings.json du dossier commun. Prix : claude.com/pricing lu le 14/12/2026 (Pro 20 $ par mois, 17 $ en annuel ; Max 100 $ ; Ultra 200 $, « tout Max » et plus ; Claude Code inclus dans Pro et Max, donc dans Ultra). En euros : 1 € = 1,08 $ (Banque de France, 04/12/2026), hors taxes.' },
        { cle: 'fichiers', pas: 1, zone: 'moi', icone: '📁', nom: 'Mes dossiers', legende: 'sur mon PC',
          chiffre: '> 31 000', chiffreSous: 'lignes de documentation',
          fiche: {
            quoi: 'Des pages web : du texte, que lit le navigateur. Rangées par dossiers, les « dépôts ».',
            moi: 'Tout est sur mon PC. Je teste d’abord ici, avant de montrer.',
            cout: 'Rien : aucun logiciel à acheter.',
            concretTitre: 'Et demain ?',
            concret: ['On va avoir besoin de stockage : pour les photos, pour les vidéos.'],
            lien: { texte: 'Le HTML, sur MDN', url: 'https://developer.mozilla.org/fr/docs/Web/HTML' }
          },
          source: 'formation/donnees/cadre.json : documentation_lignes « > 31 000 » ; fiche 47 : « plus de 31 000 lignes de documentation » (journal compris : ce ne sont pas toutes des consignes)' },
        { cle: 'github', pas: 2, zone: 'ligne', icone: '🗂️', nom: 'GitHub', legende: 'le dépôt public',
          chiffre: '> 500', chiffreSous: 'versions en six mois',
          fiche: {
            quoi: 'Un coffre à versions : chaque modification est gardée et datée.',
            moi: 'J’y envoie ce que j’estime assez bon. Une erreur ? Je reviens à la version d’hier.',
            cout: 'Gratuit, jusqu’à 1 Go environ. J’en suis à 180 Mo.',
            concretTitre: 'À quoi ça me sert ?',
            concret: [
              'Chaque envoi ajoute une version. L’ancienne reste.',
              'Tout le monde peut lire le code : jamais un nom d’élève dedans.'
            ],
            lien: { texte: 'Mon dépôt', url: 'https://github.com/mvanhoorde/Site-Web-Portfolio' },
            autres: [{ texte: 'Qu’est-ce que GitHub ?', url: 'https://docs.github.com/fr/get-started/start-your-journey/about-github-and-git' }]
          },
          source: 'cadre.json : enregistrements 539, quatre dépôts, 10/06 → 12/12/2026. Gratuit : offre GitHub Free, dépôts publics ; taille conseillée d’un dépôt : 1 Go au plus ; mesuré le 17/12/2026 : 176 Mo d’historique' },
        { cle: 'pages', pas: 2, zone: 'ligne', icone: '🌐', nom: 'GitHub Pages', legende: 'le site, en ligne',
          chiffre: '4', chiffreSous: 'sites, gratuits',
          fiche: {
            quoi: 'L’hébergement : le dépôt devient un site web.',
            moi: 'Quatre sites, en ligne une minute après chaque envoi.',
            cout: 'Gratuit, jusqu’à 1 Go par site. J’en suis à 165 Mo.',
            concretTitre: 'Ce que ça change',
            concret: [
              'Un dossier de fichiers devient un site, à une adresse fixe.',
              'Je corrige une faute : c’est en ligne une minute après.',
              'Tout y est public : rien de privé dessus.'
            ],
            lien: { texte: 'Mon site', url: 'https://mvanhoorde.github.io/Site-Web-Portfolio/' },
            autres: [{ texte: 'GitHub Pages, le mode d’emploi', url: 'https://docs.github.com/fr/pages' }]
          },
          source: 'CLAUDE.md du dossier commun : « Tout push sur main est en ligne dans la minute », quatre dépôts publics. « gratuits » : documentation GitHub, Pages disponible sur les dépôts publics avec l’offre GitHub Free (vérifié le 14/12) ; limite de 1 Go par site publié (documentation GitHub, 17/12/2026), environ 165 Mo publiés' },
        { cle: 'tablettes', pas: 3, zone: 'ligne', icone: '📱', nom: 'Les tablettes', legende: 'élèves et collègues',
          chiffre: '> 7 000', chiffreSous: 'réponses écrites',
          fiche: {
            quoi: 'Une page web : rien à installer, rien à mettre à jour.',
            moi: 'Les élèves y écrivent, et me signalent les bugs. Cette séance aussi passe par là.',
            cout: 'Aucune licence, aucune application.',
            lien: { texte: 'Les réalisations, une par une', url: 'decouvrir.html' }   // depuis formation/
          },
          source: 'cadre.json : reponses_ecrites 7304, signalements 106 (13/12/2026). « rien à installer » : par construction, des pages web ouvertes dans le navigateur. Le lien mène au hub (pas de page officielle pour ce maillon)' },
        { cle: 'supabase', pas: 3, zone: 'ligne', icone: '🗄️', nom: 'Supabase', legende: 'garde les réponses',
          chiffre: '> 600', chiffreSous: 'comptes d’élèves',
          fiche: {
            quoi: 'Une base de données en ligne : comptes, réponses, corrections.',
            moi: 'Hébergée à Paris. Les comptes d’élèves sont sous pseudonyme.',
            cout: 'Gratuit, pour l’instant : 60 Mo sur 500 pour les réponses, 450 Mo sur 1 000 pour les photos.',
            concretTitre: 'Ce que j’y mets',
            concret: [
              'Les réponses des élèves et mes corrections.',
              'Les photos de leurs collages : ce sont elles qui prennent la place.',
              'Dans pas longtemps, j’aurai atteint ce palier-là. Le suivant : environ 23 € par mois.'
            ],
            lien: { texte: 'Supabase', url: 'https://supabase.com/docs' }
          },
          source: 'coulisses.html (données hébergées à Paris, pseudonymes) ; cadre.json : comptes_eleves_site 645 (13/12/2026) ; _suivi/BDD-cadrage.md et DECISIONS 20/07/2026 (plan gratuit, région Paris) ; supabase.com/pricing lu le 14/12/2026 (offre gratuite : 500 Mo de base par projet, 200 connexions simultanées en temps réel, 5 Go de sortie) ; relu le 17/12/2026 : fichiers 1 Go, offre payante dès 25 $ par mois ; mesuré le 17/12 : base 60 Mo, fichiers 447 Mo' }
      ],
      notes: 'Quatre appuis : ma boucle ; je publie quand c’est assez bon ; les élèves et les collègues ; un problème, et ça repart de « Je dicte ». À dire : je teste d’abord sur ma machine ; eux contrôlent une fois en ligne ; sur Supabase, je n’ai pas trop de contrôle. Un clic sur un maillon l’ouvre en grand. C’est ici que « vibe coding » se dit pour la première fois.'
    },
    {
      id: 'seance', partie: 'production',
      titre: 'Cette séance, je l’ai faite comment ?',
      cycle: [
        { icone: '🎙️', nom: 'Je dicte' },
        { icone: '🤖', nom: 'Claude propose' },
        { icone: '🧪', nom: 'Je teste en vrai' },
        { icone: '✍️', nom: 'Je corrige' }
      ],
      retour: 'On recommence',
      chiffres: [
        { valeur: '≈ 6 h', libelle: 'de réflexion' },
        { valeur: '15 h', libelle: 'au moins, à l’écran avec Claude' },
        { valeur: '≈ 35 h', libelle: 'de travail d’agents, en parallèle : 146 agents' }
      ],
      calcul: 'Une estimation, du 13 au 17 décembre. La réflexion : au jugé. Le reste : l’heure de chaque échange.',
      notes: 'La même boucle, pour cette séance : je l’ai testée moi-même, j’ai dicté ce qui n’allait pas, et on a recommencé.',
      source: 'Décisions du 15/12 au soir'
    },

    /* ==================== Les grandes réussites ====================
       idee : le dessin (etapes/ouverture-idees.js). question : ce qui parle
       aux autres disciplines. f : la fiche ouverte depuis la tablette. */
    {
      id: 'mur', partie: 'reussites', idee: 'architecture', icone: '🧱', f: '01',
      titre: 'Tous les cours au même endroit',
      phrase: 'Je ne pars pas de zéro.',
      /* Quatre appuis. Les places et les flèches : etapes/ouverture-idees.js. */
      appuis: ['ce que j’avais déjà', 'la séquence', 'les élèves et moi', 'je reprends'],
      avant: {
        nom: 'Mes cours d’avant',
        items: [
          { icone: '📄', nom: 'Mes cours en PDF', ouvre: 'aa-cours' },
          { icone: '💬', nom: 'Mes plans de travail', ouvre: 'aa-activites' },
          { icone: '❓', nom: 'Mes quiz', ouvre: 'aa-quiz' }
        ]
      },
      etiquettes: { repris: 'repris\navec Claude', retour: 'Un passage coince ? Je le reprends.' },
      sequence: {
        nom: 'Une séquence, une page',
        briques: [
          { icone: '📖', nom: 'Le cours', texte: 'texte, figures', ouvre: 'aa-cours' },
          { icone: '🎬', nom: 'Les vidéos', texte: 'regarder, noter', ouvre: 'aa-videos' },
          { icone: '💬', nom: 'Les activités', texte: 'un parcours, sur tablette', ouvre: 'aa-activites' },
          { icone: '🧪', nom: 'Les simulations', texte: 'essayer, se tromper', ouvre: 'aa-simulations' },
          { icone: '🎯', nom: 'Les quiz', texte: 'avant, pendant, après', ouvre: 'aa-quiz' },
          { icone: '🖨️', nom: 'La fiche', texte: 'papier, à compléter', ouvre: 'aa-fiche' }
        ]
      },
      eleve: { icone: '📱', nom: 'L’élève', texte: 'répond, reprend' },
      prof: { icone: '👀', nom: 'Moi', texte: 'je vois, je réponds' },
      question: 'Vous pouvez le faire aussi, avec votre équipe.',
      notes: 'LE point le plus positif : je parle plus fort, je prends mon temps. Quatre appuis : mes cours d’avant ; ce qu’ils deviennent ; les élèves et moi ; je reprends ce qui coince. Un clic sur une case ouvre son avant / après, avec de vraies captures. Chiffres à dire si on te les demande : 645 comptes d’élèves, 34 classes et groupes, 12 comptes d’enseignants (cadre.json, 13/12/2026).'
    },
    {
      id: 'classe-snt', partie: 'reussites', idee: 'classe', icone: '🔗', f: '46',
      titre: 'Une classe, des supports reliés',
      phrase: 'En SNT, tout le cours est en ligne.',
      /* Trois appuis. Les places et les flèches : etapes/ouverture-idees.js. */
      appuis: ['les supports de cours', 'le compte de l’élève', 'mon tableau de bord'],
      supports: {
        sources: { icone: '🗂️', nom: 'Mes anciens cours', texte: 'textes, papier, numérique' },
        cours: { icone: '💻', nom: 'Le cours en ligne', texte: 'étapes, exercices' },
        fiche: { icone: '🖨️', nom: 'La fiche de révision', texte: 'sur papier' },
        quiz: { icone: '🎵', nom: 'Le quiz Diapason', texte: 'en classe, sans compte' },
        compte: { icone: '🔑', nom: 'Le compte de l’élève', texte: 'un pseudonyme, un mot de passe' },
        prof: { icone: '👀', nom: 'Mon tableau de bord', texte: 'je lis, je réponds' },
        cartes: { icone: '🃏', nom: 'La Boîte à cartes', texte: 'réviser chez soi' }
      },
      etiquettes: { sources: 'réunis,\nretravaillés', quiz: 'une erreur\nrenvoie au cours', reponses: 'ses réponses', retour: 'mes retours', cartes: 'même connexion', noms: '🔒 La liste des noms reste sur mon appareil.' },
      notes: 'Trois appuis : le cours et ses supports ; le compte de l’élève, au centre ; ce que je vois. À dire : en entrée, mes documents des années précédentes, textes, papier, numérique, réunis puis retravaillés ; tout le cours est en ligne, et la fiche de révision en sort. Ensuite : un seul compte, sous pseudonyme, pour le cours et pour la Boîte à cartes. Diapason se joue sans compte. La table des noms se charge sur mon appareil, jamais en ligne.',
      source: 'fiches 01, 21, 29, 46 et 48 ; bdd/schema/022-leitner.sql (mêmes comptes que le site du cours)'
    },
    {
      id: 'classe-tle', montrer: false, partie: 'reussites', idee: 'classe', icone: '🔗', // retirée par Loïc le 17/12
      titre: 'La même idée, en spécialité',
      phrase: 'En physique-chimie, en terminale.',
      supports: {
        papier: { icone: '📄', nom: 'Mon cours, mes TP', texte: 'diapos, PDF, fiches' },
        cours: { icone: '💻', nom: 'Résonance', texte: 'labos, Python, entraide en test' },
        quiz: { icone: '🎵', nom: 'Le quiz Diapason', texte: 'en classe, sans compte' },
        compte: { icone: '🔑', nom: 'Le compte Résonance', texte: 'un identifiant, aucun nom' },
        prof: { icone: '👀', nom: 'Mon tableau de bord', texte: 'binômes, oral, bilan' },
        cartes: { icone: '🃏', nom: 'La Boîte à cartes', texte: 'réviser chez soi' }
      },
      etiquettes: { papier: 'mêmes\nTP', reponses: 'son travail', retour: 'mes retours', cartes: 'même connexion', noms: '🔒 La liste des noms reste sur mon appareil.' },
      notes: 'Rapide : le même schéma, d’autres supports. Résonance est mon site de terminale : tutorat entre élèves, labos virtuels, Python, participation orale. C’est une autre base que celle de la SNT, séparée exprès. L’entrée dans la Boîte à cartes avec ce compte marche, mais 6 comptes seulement l’ont empruntée.',
      source: 'fiches 17, 19, 20, 25, 32, 39 et 46 ; 6 comptes venus du pont, relevés en base le 16/12/2026'
    },
    {
      id: 'labo', partie: 'reussites', idee: 'labo', icone: '🧪', f: '17',
      titre: 'S’entraîner avant le vrai geste, ou après',
      phrase: 'Chez soi, sans le matériel.',
      image: 'seance/contenus/img/idees/labo.webp',
      alt: 'La paillasse virtuelle d’un titrage : burette, bécher, pH-mètre.',
      pistesTitre: 'À imaginer dans votre matière',
      pistes: [
        { icone: '🎧', nom: 'Labo de langue', texte: 'écouter, répéter, recommencer' },
        { icone: '🏛️', nom: 'Musée', texte: 'circuler d’une œuvre à l’autre' },
        { icone: '🧭', nom: 'Immersion', texte: 'se promener dans un lieu, une époque' }
      ],
      question: 'Vous pouvez le faire aussi.',
      notes: 'À gauche, la vraie paillasse virtuelle du titrage (fiche 17 du hub). À droite, des transpositions : aucune n’existe encore, je le dis.'
    },
    {
      id: 'differenciation', partie: 'reussites', idee: 'differenciation', icone: '🧩', f: '12',
      titre: 'La même séance, deux fiches',
      phrase: 'Même cours, même heure. Seul ce qu’on écrit change.',
      fiches: [
        { nom: 'À compléter', trous: true },
        { nom: 'Adaptée', adaptee: true, trous: ['rapport'] }
      ],
      rubrique: 'Définition',
      definition: ['La masse volumique ρ d’un corps est le ', '[rapport]', ' de la ', '[masse]', ' de ce corps sur le ', '[volume]', ' de ce corps.'],
      question: 'L’IA prépare plusieurs niveaux d’aide. Vous choisissez.',
      notes: 'Mes fiches de chapitre existent en deux versions : ce qui est très court reste à écrire, le reste est imprimé. Jamais de nom d’élève, jamais de diagnostic donné à l’IA.'
    },
    {
      id: 'parcours', partie: 'reussites', idee: 'parcours', icone: '🗺️', f: '20',
      titre: 'À chacun son parcours',
      phrase: 'Tout le monde fait les étapes. Le reste est en option.',
      depart: { icone: '📖', nom: 'La séance' },
      chemins: [
        { icone: '💡', nom: 'Les indices', texte: 'quand ça bloque' },
        { icone: '✍️', nom: 'Les étapes', texte: 'une à une, validées' },
        { icone: '🎲', nom: 'Les défis', texte: 'pour aller plus loin' }
      ],
      option: 'en option',
      arrivee: { icone: '🏁', nom: 'La suite s’ouvre' },
      question: 'Quel parcours pour vos élèves ?',
      notes: 'Au milieu, le chemin commun : les étapes, pour tout le monde. Les indices et les défis s’ajoutent, sans être sur le chemin. Sur le site : des indices dans certains exercices, des étapes à valider, des « Pour aller plus loin » ; la séance suivante s’ouvre quand les étapes à valider sont faites. Le lien des tablettes mène au parcours Python (cinq niveaux).'
    },
    {
      id: 'cartes', partie: 'reussites', idee: 'cartes', icone: '🃏', f: '29',
      titre: 'Réviser au bon moment',
      phrase: 'Boîte de Leitner et neurosciences : on retient mieux en espaçant les révisions.',
      cartes: [
        { icone: '💬', matiere: 'Anglais', recto: 'to forget', verso: 'oublier' },
        { icone: '🏛️', matiere: 'Histoire', recto: 'Chute du mur de Berlin ?', verso: '9 novembre 1989' },
        { icone: '🎨', matiere: 'Arts', recto: 'Guernica ?', verso: 'Picasso, 1937' },
        { icone: '🧮', matiere: 'Maths', recto: 'Aire du disque ?', verso: 'π × r²' }
      ],
      boites: ['1 jour', '3 jours', '7 jours', '14 jours', '30 jours'],
      question: 'Vos élèves peuvent écrire leurs propres cartes.',
      pied: 'À tester ensemble, un peu plus tard : c’est un outil qui se partage vite.',
      rejouer: true,
      notes: 'C’est ici que je parle de neurosciences : espacer les rappels, plutôt que tout relire la veille. Les cinq boîtes sont celles de la Boîte à cartes (fiche 29). Les quatre cartes sont des exemples inventés pour l’écran.'
    },
    {
      id: 'feedback', partie: 'reussites', idee: 'feedback', icone: '💬', f: '34',
      titre: 'Des retours en permanence',
      phrase: 'L’élève essaie, l’enseignant répond, l’élève reprend.',
      pas: ['J’essaie', 'Je reprends', 'Je reprends encore'],
      etiquettes: { version: 'Version', eleve: 'L’élève', retour: 'L’enseignant', auto: 'Automatique', exemple: 'Dans mon cours de SNT', vraie: 'Vraie réponse, sans nom' },
      /* Public : la question est celle du cours de SNT (pages/2nde-snt-t1-internet.html),
         les réponses et les fautes sont écrites pour l'écran. Une vraie copie, sans identité, reste sur
         l'ordinateur de Loïc : il la charge depuis le conducteur (bouton
         « Charger une copie »), elle ne va jamais sur GitHub. */
      question_eleve: 'Qu’est-ce qu’Internet ? Avec tes mots.',
      versions: [
        { texte: 'Cest le wifi et tout les site.', fautes: ['Cest', 'tout', 'site'], auto: 'Attention à l’orthographe.', retour: 'Le wifi, c’est une façon de s’y connecter. Qu’est-ce qui est relié à quoi ?' },
        { texte: 'Ce sont des ordinateurs reliés dans le monde entier.', retour: 'Oui ! Et comment se comprennent-ils ?' },
        { texte: 'Ce sont des réseaux reliés dans le monde entier, qui suivent les mêmes règles pour s’envoyer des données.', retour: 'Réponse validée.' }
      ],
      limitesTitre: 'Mes limites',
      limites: [
        { icone: '📢', texte: 'Prof ou IA : l’élève le sait.' },
        { icone: '🔎', texte: 'J’en relis au hasard.' },
        { icone: '🙋', texte: 'Un souci ? On en parle en classe.' }
      ],
      notes: 'À dire : je dis toujours où est ma place et où est la production de l’IA. La quantité est telle que je relis au hasard : dans une certaine mesure, je suis obligé de faire confiance. Retour du prof ou retour de l’IA, quand les élèves sont au courant, avec une grille suffisante ; des retours types au début, puis automatiques ; j’en tire au hasard de temps en temps ; s’ils ont un souci, ils viennent me voir en classe. C’est là qu’on posera des limites, ensemble. À l’oral aussi : 4 793 retours écrits aux élèves, 1 862 réponses réécrites (cadre.json, 13/12). La question est celle de mon cours de SNT. Les réponses sont écrites pour l’écran, fautes comprises : elles ne viennent d’aucun élève. Le rappel sur l’orthographe part tout seul, avant « Je reprends ». Pour une vraie réponse d’élève : « Charger une copie », plus bas, fichier « Séance IA - copie sans nom.json ». Elle reste dans ce navigateur jusqu’au 19/12, puis s’efface.'
    },
    {
      id: 'outils', partie: 'reussites', idee: 'outils', icone: '🛠️',
      titre: 'Des outils qui me ressemblent',
      phrase: 'Je les change au gré de mes idées et de mes envies.',
      outils: [
        { icone: '🎙️', nom: 'Ma liste de tâches', texte: 'je lui parle' },
        { icone: '📋', nom: 'Mon conseil de classe', texte: 'testé grandeur nature, devant les collègues' },
        { icone: '✍️', nom: 'Mon assistant de correction', texte: 'en test : je filme, je valide' }
      ],
      question: 'Vous pouvez le faire aussi : en parlant.',
      pied: 'Aujourd’hui, tout vit dans mon environnement. Un environnement commun, ça se construit à plusieurs, avec le service informatique.',
      notes: 'D’après tes mots du 15/12 : « je crée des applications que je peux changer au gré de mes nouvelles idées et de mes envies ». Rappeler le « vibe coding » vu dans la chaîne. Aucune capture : ces outils contiennent des données d’élèves, ils ne se montrent pas. Environnement commun : je peux inviter quelqu’un dans le mien, mais un espace partagé se discute et se construit avec le service informatique et tous ceux qui s’occupent du numérique.'
    },

    /* ==================== Le bilan provisoire ==================== */
    {
      id: 'foisonne', partie: 'bilan',
      titre: 'Des idées foisonnantes',
      avant: { etiquette: 'Avant', texte: 'J’avais le temps de changer d’idée.' },
      maintenant: { etiquette: 'Maintenant', mots: ['Je teste.', 'J’abandonne.', 'Je recommence.'], sous: 'Une idée ambitieuse aujourd’hui. Une autre demain.' },
      notes: 'Tes mots du 15/12 : « J’ai des idées foisonnantes et j’ai besoin de les voir créées. Avant, j’avais le temps de changer d’idée. Maintenant, c’est possible de tester des choses très ambitieuses, les abandonner, et refaire une chose ambitieuse le lendemain. »'
    },
    {
      id: 'temps', partie: 'bilan', eclat: true,
      titre: 'Du temps gagné ?',
      reponse: 'Non.',
      suite: ['Sur mes tâches d’avant, peut-être.', 'Mais j’en fais beaucoup plus.', 'Sans ces nouveaux outils, j’en aurais été incapable.'],
      notes: 'Tes mots du 15/12 : « Pas de temps gagné, clairement pas. » « Je pense avoir fait beaucoup plus. J’aurais été dans l’incapacité de réaliser ce que j’ai réalisé là. »'
    },
    {
      id: 'message', partie: 'bilan',
      titre: 'Ce que ça coûte',
      mots: ['Ça me passionne.', 'Pas tenable longtemps.', 'Pas gratuit.'],
      faut: { titre: 'Il faut aussi', points: ['🔥 l’envie', '🌱 un peu d’aisance avec le numérique', '🖥️ un ordinateur à soi'] },
      couts: [
        { valeur: '370 h', libelle: 'au moins, traçables, de juin à décembre' },
        { valeur: '42 %', libelle: 'des versions enregistrées le week-end' }
      ],
      abonnement: { valeur: '≈ 93 €', libelle: 'd’abonnement par mois' },
      calcul: 'Le calcul : l’heure de mes 539 versions enregistrées donne 132 séances de travail. Chacune compte du premier au dernier enregistrement, plus 1 h 30.',
      notes: 'À dire : ce rythme n’est pas tenable longtemps ; je le tiens parce que ça me passionne. Rien ne se fait du jour au lendemain : pour un résultat dont on est fier, il faut se l’approprier, faire des retours réguliers et dire précisément ce qu’on veut. Heures : cadre.json (10/06 → 12/12, quatre dépôts), « au moins 370 heures » (fiche 47), décembre sous-compté. À l’oral aussi : 31 % des versions après 21 h. 42 % et 31 % portent sur les enregistrements, pas sur les heures (coulisses.html, méthode). Abonnement : environ 93 € par mois (100 $, fiche 47). L’ordinateur : Claude calcule dans des data centers, un ordinateur ordinaire suffit. Ma carte graphique (RTX 5080) sert à ce qui tourne chez moi, comme un petit modèle téléchargé.',
      source: 'cadre.json ; fiche 47'
    }
  ],

  /* ==================== Les panneaux à ouvrir ====================
     Jamais ouverts par « Suivant » : un bouton du conducteur, ou un clic à
     l'écran depuis le panneau du maillon (champ maillon). Un clic, Échap ou
     « Suivant » les referme. bouton : le mot court du conducteur. */
  panneaux: [
    /* Les avant / après de « Tous les cours au même endroit » : de vraies
       captures. Avant : mes PDF de 2025/2026 (Thème 2, chapitre 1), mon plan
       de travail d’octobre 2024, mon Kahoot « Langage binaire ». Après : le
       site, le 16/12/2026. */
    {
      id: 'aa-cours', type: 'avantapres', diapo: 'mur', icone: '📖', bouton: 'Le cours', titre: 'Le cours',
      avant: { texte: 'Des diapos, en PDF', images: ['cours-avant-1', 'cours-avant-2', 'cours-avant-3'] },
      apres: { texte: 'Une page, à dérouler', forme: 'hautes', images: ['cours-apres-pc', 'cours-apres-snt', 'cours-apres-es'], noms: ['Physique', 'SNT', 'Enseignement scientifique'] },
      notes: 'Le même chapitre à gauche et à droite : la pomme, le perchiste, le chronomètre y sont toujours, la définition du système est la même au mot près.'
    },
    {
      id: 'aa-videos', type: 'avantapres', diapo: 'mur', icone: '🎬', bouton: 'Les vidéos', titre: 'Les vidéos',
      avant: { texte: 'Des QR codes, sur la diapo', images: ['videos-avant'] },
      apres: { texte: 'La vidéo dans la page, et un coin pour noter', images: ['videos-apres'] },
      notes: 'À droite : un « poste de visionnage » d’enseignement scientifique, avec les notes de l’élève et un dictionnaire.'
    },
    {
      id: 'aa-activites', type: 'avantapres', diapo: 'mur', icone: '💬', bouton: 'Les activités', titre: 'Les activités',
      avant: { texte: 'Un plan de travail', forme: 'hautes', images: ['activites-avant'] },
      apres: { texte: 'Un parcours interactif, en ligne, sur leur tablette', forme: 'hautes', images: ['activites-apres'] },
      notes: 'Deux débats différents, et je le dis : le nucléaire civil (2024) à gauche, l’IA (cette année) à droite. La démarche est la même.'
    },
    {
      id: 'aa-simulations', type: 'avantapres', diapo: 'mur', icone: '🧪', bouton: 'Les simulations', titre: 'Les simulations',
      avant: { texte: 'Le vrai labo, en TP', icone: '🧪', images: [] },
      apres: { texte: 'On s’entraîne avant, autant qu’on veut', images: ['../idees/labo'] },
      notes: 'Le labo se voit en grand un peu plus loin.'
    },
    {
      id: 'aa-quiz', type: 'avantapres', diapo: 'mur', icone: '🎯', bouton: 'Les quiz', titre: 'Les quiz',
      avant: { texte: 'Un Kahoot', images: ['quiz-avant'] },
      apres: { texte: 'Diapason, mon outil', images: ['quiz-apres'] },
      notes: 'Même thème des deux côtés. On joue à Diapason dans un instant : ne pas trop en dire.'
    },
    {
      id: 'aa-fiche', type: 'avantapres', diapo: 'mur', icone: '🖨️', bouton: 'La fiche', titre: 'La fiche de cours',
      avant: { texte: 'La diapo, avec une case vide', images: ['fiche-avant-1', 'fiche-avant-2'] },
      apres: { texte: 'Une vraie fiche, de la place pour écrire', forme: 'feuilles', images: ['fiche-apres-1', 'fiche-apres-2'] },
      notes: 'L’exercice 4 est le même des deux côtés. Le papier reste : on écrit à la main.'
    },
    {
      id: 'pourquoi', type: 'avis', maillon: 'claude', icone: '🧭', bouton: 'Pourquoi Claude ?',
      titre: 'Pourquoi Claude ?', sous: 'Un choix personnel.',
      pourTitre: 'Ce qui me convainc',
      pour: ['Pas de compte avant 18 ans.', 'Il est plus factuel.', 'Il comprend souvent ce que j’ai en tête.', 'Un feeling, à force d’échanger.', 'Ses idées foisonnent : elles m’interrogent.'],
      reservesTitre: 'Mes réserves',
      reserves: ['Une entreprise aux États-Unis.', 'Une course effrénée, alors qu’elle dit vouloir freiner.', 'J’ai bien moins utilisé les autres.'],
      chute: 'Ce qui compte : ce qu’on en fait.',
      notes: 'Rapide, et c’est mon avis. J’utilise surtout Opus ; Fable est un peu différent. À l’oral : « À haut niveau, on ne voit pas la différence, en tout cas pour mon usage. » « La question n’est pas : qu’est-ce qui est le plus performant ? » 18 ans : conditions d’utilisation de Claude (source citée dans donnees/quelle-ia.js).'
    },
    {
      id: 'code', type: 'code', maillon: 'claude', icone: '⌨️', bouton: 'Un exemple de code',
      titre: 'Le « vibe coding » : je parle, il code',
      demande: 'Un minuteur de dix secondes : une barre verte qui se vide.',
      code: ['<div class="minuteur"></div>', '<style>', '  .minuteur {', '    height: 40px;', '    background: green;', '    animation: vider 10s linear;', '  }', '  @keyframes vider {', '    to { width: 0; }', '  }', '</style>'],
      etiquettes: { dit: 'Je dis', ecrit: 'Claude écrit', donne: 'Ça donne' },
      notes: 'Un exemple écrit par Claude pour cet écran : onze lignes, et le résultat tourne pour de vrai à droite. Personne n’a à lire le code : on juge le résultat.'
    },
    {
      id: 'modeles', type: 'modeles', maillon: 'claude', icone: '🌗', bouton: 'Quatre modèles',
      titre: 'Une demande, quatre modèles',
      demande: 'Une page pour des élèves de 11 ans : faire tourner la Lune avec le doigt, et voir sa phase.',
      modeles: [
        { nom: 'Haiku 5.5', img: 'seance/contenus/img/modeles/haiku.webp', duree: '1 min 24', cout: '1 centime', page: 'seance/modeles/index.html#haiku' },
        { nom: 'Sonnet 5.5', img: 'seance/contenus/img/modeles/sonnet.webp', duree: '46 s', cout: '6 centimes', page: 'seance/modeles/index.html#sonnet' },
        { nom: 'Opus 5.5', img: 'seance/contenus/img/modeles/opus.webp', duree: '10 min', cout: '1,10 €', page: 'seance/modeles/index.html#opus' },
        { nom: 'Fable 5.2', img: 'seance/contenus/img/modeles/fable.webp', duree: '2 min 23', cout: '55 centimes', page: 'seance/modeles/index.html#fable' }
      ],
      pied: 'Un seul essai chacun, sans retouche.',
      notes: 'Essai fait le 15/12 au matin : la même consigne, mot pour mot, un seul essai chacun. Coût : ce que chacun a écrit × le prix de l’API, converti en euros (1 € = 1,08 $, 04/12/2026) ; Opus avait testé sa page avant de rendre. Un essai ne fait pas un classement : un autre tirage donnerait autre chose.'
    },
    {
      id: 'erreur', type: 'erreur', maillon: 'claude', icone: '🔍', bouton: 'L’erreur sur la Lune',
      titre: 'Dernier quartier. Laquelle est fausse ?',
      titreReponse: 'L’IA se trompe, sans le dire.',
      vues: [
        { nom: 'Haiku 5.5', img: 'seance/contenus/img/modeles/quartier-haiku.webp', faux: true, mot: 'Éclairée à droite : c’est le premier quartier.' },
        { nom: 'Opus 5.5', img: 'seance/contenus/img/modeles/quartier-opus.webp', mot: 'Éclairée à gauche, vue de France.' }
      ],
      boutonReponse: 'La réponse',
      pied: 'Celui qui vérifie, c’est l’enseignant.',
      notes: 'Je laisse la salle répondre à voix haute (les collègues de SVT et de physique d’abord), puis « La réponse ». Haiku écrit la bonne règle sous son dessin (« à gauche quand elle diminue ») et dessine l’inverse. Vérifié dans son code : le dessin ne dépend que du cosinus de l’angle, il ne distingue pas les deux quartiers.'
    },
    {
      id: 'interdits', type: 'interdits', maillon: 'claude', icone: '🚫', bouton: 'Les interdits',
      titre: 'Ce que Claude n’a pas le droit d’ouvrir',
      sous: 'Ses réglages lui ferment ces fichiers.',
      fichiers: [
        { icone: '🪪', nom: 'Les trombinoscopes', ex: 'trombi…' },
        { icone: '📒', nom: 'Les registres de correspondance', ex: 'correspondance….xlsx' },
        { icone: '🎟️', nom: 'Les coupons d’identifiants', ex: 'coupons_….pdf' },
        { icone: '🔑', nom: 'Les comptes du serveur', ex: 'comptes_serveur_….csv' },
        { icone: '🗄️', nom: 'Les imports vers la base', ex: 'import_supabase_….sql' },
        { icone: '🤝', nom: 'Les données de Résonance', ex: 'sortie_resonance/ · .json · .xlsx' },
        { icone: '📊', nom: 'Les exports d’A01 et de la Boîte à cartes', ex: '.json · .csv · .pdf · .xlsx' },
        { icone: '☁️', nom: 'Le OneDrive de l’établissement, et le mien', ex: 'OneDrive/…' }
      ],
      commandes: { nombre: '7', texte: 'commandes qui détruisent, bloquées aussi', ex: ['rm -rf', 'git push --force', 'git reset --hard'] },
      notes: 'Sources : réglages .claude/settings.json du dossier commun aux quatre dépôts (32 règles : 25 lectures, 7 commandes) et CLAUDE.md du même dossier. Le OneDrive de l’établissement est fermé à part, dans les réglages de l’ordinateur (2 règles) : il n’est pas compté dans les 32. Les motifs (trombi…, coupons_….pdf…) sont ceux des règles, sans aucun chemin réel. Nuance de la fiche 47 : les règles visent l’outil de lecture de Claude, d’où « ses réglages lui ferment » plutôt que « il ne peut pas ».'
    }
  ],

  diapason: {
    salle: 'SEANCE',
    // depuis formation/seance/ ; seance=1 : Diapason se sait dans un cadre de la séance
    animer: '../../outils/quiz/animer.html?seance=1',
    chemin: '../../outils/quiz/?seance=1&salle=',
    mise: true,                              // la « mise libre » : on parie ses points
    groupe: 'Amphi',
    titre: 'À vous de jouer',
    quiz: 'L’IA en 13 questions',            // titre du quiz v4 dans Diapason
    questions: 13,
    equipes: 'Votre place, c’est votre équipe.',
    consigne: 'Pas encore connecté ? Scannez.',
    paris: 'Sûr de vous ? Pariez vos points.',
    bouton: 'Ouvrir le quiz',
    // la finale, selon l'équipe qui gagne
    bravo: {
      gauche: 'Bravo à l’aile gauche !', droite: 'Bravo à l’aile droite !', devant: 'Bravo aux premiers rangs !',
      milieu: 'Bravo au milieu !', fond: 'Bravo au fond !', furtifs: 'Bravo aux Furtifs !'
    },
    revelation: {
      titre: 'C’était Diapason',
      sous: 'Le quiz maison qui a remplacé Kahoot dans mes classes.',
      faits: [
        { valeur: '8', libelle: 'types de questions, les paris en plus' },
        { valeur: 'Un code', libelle: 'et on joue : aucun compte à créer' },
        { valeur: 'Moins cher', libelle: 'ni abonnement, ni publicité' },
        { valeur: 'Modelable', libelle: 'je le change comme je veux, selon l’envie' }
      ]
    }
  }
};

} catch (e) { setTimeout(function () { throw e; }); }
/* contenus/champs-lexicaux.js */
try {
/* ============================================================
 *  champs-lexicaux.js — les champs lexicaux du nuage (window.SeanceChamps)
 *
 *  Le nuage range chaque mot dans un champ, sur place, sans réseau.
 *  Pour enrichir : ajouter un mot à la bonne ligne, c'est tout.
 *
 *  Un champ : id, nom (court, affiché), icone, lien (id de l'étape où l'on
 *  en reparle, facultatif : le conducteur le dit), poids (facultatif : un
 *  champ très général pèse moins, un champ pointu pèse plus), mots.
 *
 *  Les mots, séparés par des virgules, s'écrivent naturellement : accents,
 *  majuscules, pluriels et petits mots (le, de, mon…) sont ignorés.
 *    peur              le mot
 *    inquiet*          la racine (inquiet, inquiétude, inquiétant…)
 *    gain temps        l'expression : ces mots, dans cet ordre
 *    ~super            un mot faible : il ne décide que s'il est seul
 *                      (« super outil » va à l'outil)
 *
 *  Un mot qui hésite va au champ le plus précis : une expression bat un
 *  mot, un mot entier bat une racine. Les fautes légères (une lettre, deux
 *  si le mot est long) sont rattrapées en dernier. Le reste : « Autres ».
 *
 *  API : champs · AUTRES · champ(id) · classer(texte) → id de champ ou null
 * ============================================================ */
(function (global) {
  'use strict';

  var CHAMPS = [
    /* ---------- ce qu'on ressent ---------- */
    { id: 'peur', nom: 'Peur, inquiétude', icone: '😨', mots:
      'peur*, apeur*, angoiss*, stress*, craint*, craindre, inquiet*, inquietude, anxie*, anxio*, flipp*, paniqu*, effray*, effroi, terreur, terrifi*, terroris*, apprehension, apprehend*, trouille, frousse, affol*, alarm*, alerte, redout*, cauchemar*, horreur, horrible, epouvant*, frayeur, frisson*, malaise, preoccup*, tracas*, souci*, fait peur, peur avenir, phobi*, insecur*, tourment*' },
    { id: 'curiosite', nom: 'Curiosité', icone: '🧐', lien: 'balade', mots:
      'curio*, curieu*, decouv*, interess*, interet*, a tester, tester, test, essayer, essai*, experimenter, experimentation, envie, envie essayer, envie apprendre, veux apprendre, envie savoir, intrig*, intriguant*, explor*, ~nouveau, ~nouvelle, nouveaute*, pourquoi pas, a voir, a suivre, a creuser, creuser, etonn*, surpren*, surpris*, interrog*, ~question, questionnement*, aventure, chercher comprendre, envie comprendre, voir plus loin, ludique, jeu, jeux, jouer, amus*' },
    { id: 'enthousiasme', nom: 'Enthousiasme', icone: '🤩', lien: 'ouverture', mots:
      'genial*, genial, genail, ~super, ~top, fascin*, incroyab*, magi*, magique, bluffant*, bluffe*, opportunit*, formidab*, passion*, wow, waouh, ouah, whaou, impression*, potentiel*, possibilit*, ~possible, merveill*, extraordinaire, extra, enthousias*, chance, stupefi*, excitant*, excitation, espoir*, espere*, esperance, optimiste*, optimisme, joie, plaisir, bonheur, cool, ~parfait, excellent*, exceptionnel*, prometteu*, richesse*, atout*, benefi*, avantag*, positif*, epoustoufl*, sensationnel*, stimul*, motiv*, enrichiss*, reve*, infini*, illimite*, champ possibles, ~ouverture, liberte, tremplin, adore, ~aime, hate, fantastique, admirat*, prodig*, miracle, miraculeu*, sorcel*, sorcier*, dingue, fun, sympa*, paradis' },
    { id: 'confiance', nom: 'Confiance, méfiance', icone: '🤔', lien: 'stats', mots:
      'mefi*, confian*, doute*, douteu*, dubitati*, sceptic*, sceptique*, incredul*, reserve*, fiable*, fiabilit*, credib*, mitige*, partage*, ambivalen*, ambigu*, reticen*, hesit*, perplex*, suspicion, suspect*, soupcon*, pas confiance, faire confiance, pas peur, prudent*, incertitude*, contradict*, pour contre, amour haine, deux faces, ca depend, depend, depend usage, debat*, polemiqu*, controvers*, clivant*' },
    { id: 'mystere', nom: 'Mystère, flou', icone: '🌫️', lien: 'mots', mots:
      'myster*, flou*, inconnu*, sais pas, ne sais pas, sais pas trop, incompre*, perdu*, perplexite, complique*, complex*, opaque*, opacite, boite noire, nebul*, brouillard, abstrait*, abstraction, depass*, connais pas, connais rien, y connais rien, comprends pas, comprends rien, pas compris, aucune idee, pas idee, idee vague, vague, obscur*, enigm*, ignoran*, desorient*, confus*, deroutant*, deroute*, chinois, charabia, galere*, usine gaz, labyrinthe, difficil*, incompetent*, nul, nulle, largue*, noye*, point interrogation' },
    { id: 'saturation', nom: 'Ras-le-bol', icone: '😮‍💨', mots:
      'marre, ras bol, ~encore, overdose, ~trop, trop vite, trop rapide, trop partout, satur*, lass*, effet mode, mode, buzz, hype, fatig*, bof, epuis*, omnipresen*, partout, envahi*, invasion, agac*, gonfl*, enerv*, penible, saoul*, soul*, matraqu*, blabla, bla bla, surmedia*, media, tendance, bulle, encore truc, pas interesse*, interesse pas, ~rien, ~non, ennui*, inutile*, surcot*, gave*, harcelant*, charge mentale, burn out, surcharge, mouais' },

    /* ---------- ce que l'on craint ---------- */
    { id: 'danger', nom: 'Danger, risques', icone: '⚠️', lien: 'ouverture', mots:
      'danger*, risque*, risqu*, menac*, derive*, derap*, arme*, armement, guerre*, militaire*, piege*, mefait*, nocif*, nocivite, perte controle, perdre controle, controle, incontrolable*, engrenage, peril*, toxique*, toxicite, double tranchant, nuisi*, destruct*, detrui*, catastroph*, chaos, apocalyps*, abus, exces, boite pandore, pandore, ~attention, hors controle, violen*, pervers, effets pervers, nefaste*, poison, enfer, ennemi*, mort, tueu*, mal utilise*, mauvais usage, mauvaises mains' },
    { id: 'triche', nom: 'Triche, plagiat', icone: '🎭', poids: 1, lien: 'balade', mots:
      'trich*, plagi*, copier coller, copie colle, copi* coll*, copier, copiage, recopi*, fraud*, fraude, devoirs faits maison, devoir maison, devoirs maison, dm, devoirs, devoir, pomp*, antitriche, anti triche, detecteur, detecteur ia, detecter, detection, anti seche, antiseche, contourn*, fait par ia, fait par chatgpt, travail pas fait, vol, vols, voleu*, piller, pillage*, imposture*, usurp*, malhonnet*' },
    { id: 'erreurs', nom: 'Erreurs, hallucinations', icone: '🌀', lien: 'mots', mots:
      'erreur*, hallucin*, n importe quoi, importe quoi, raconte importe quoi, bug*, pas fiable, peu fiable, non fiable, approximat*, betises, imprecis*, invent* reponses, inventions, invente, invente tout, faute*, fautes, se trompe, trompe, inexact*, incorrect*, incoheren*, absurd*, defaill*, faille*, rate*, limite technique, pas exact, pas toujours juste, faux resultats, dit betises, perroquet, pas parfait, imparfait*' },
    { id: 'desinfo', nom: 'Vrai ou faux ?', icone: '📰', poids: 1, lien: 'diapason', mots:
      'fake*, fake news, fakenew*, infox, intox*, desinform*, deepfake*, deep fake, hypertruc*, manipul*, mensong*, menti*, menteu*, faux, fausse, fausses informations, fausse info, propagand*, truqu*, trucage*, complot*, tromp*, tromperie, bluff, poudre yeux, leurre*, arnaque*, escroc*, escroquer*, illusion*, verite, ~vrai, vrai faux, vrai ou faux, rumeur*, post verite, realite, falsif*, factice*, influenc*' },
    { id: 'biais', nom: 'Biais, pensée unique', icone: '🧊', poids: 1, lien: 'mots', mots:
      'biais*, stereotyp*, discrimin*, sexis*, prejuge*, racis*, cliche*, uniform*, formatag*, formate*, standardis*, pensee unique, caricatur*, lissag*, lisse*, conformis*, normalis*, homogene*, meme moule, tous pareils, pareil, banal*, machis*, partial*, neutralit*, neutre, moyenne, mediocr*, superfici*, aseptis*, fade, nivellement*, platitude' },
    { id: 'inegalites', nom: 'Inégalités', icone: '🪜', poids: 1, mots:
      'inegal*, fracture, fracture numerique, fracture sociale, acces, illectron*, egalit*, egalite chances, injust*, justice, exclu*, equit*, elitis*, creuse ecarts, ecarts, ecart, pas pour tous, pour tous, democratisation, precarit*, privileg*, zone blanche' },
    { id: 'dependance', nom: 'Dépendance', icone: '🔗', poids: 1, mots:
      'dependa*, addict*, accro, accros, ecran*, abruti*, abrutiss*, perte autonomie, autonomie, esclav*, perte competences, perte savoir, perte savoirs, perte memoire, atroph*, abetiss*, ne reflechit plus, reflechit plus, reflechissent plus, plus reflechir, pense plus, ne pense plus, pensent plus, fin reflexion, betise humaine, perte reflexion, perte esprit critique, manque reflexion, sans reflechir, zombie*, deresponsabil*, passivit*, passif*, aliena*, asserviss*, soumission, regress*, appauvr*, perte sens, perte sens critique, cerveau vide, cerveau mou, lavage cerveau, debilis*, idiocrac*, telephone*, smartphone*, reseaux sociaux, tiktok' },
    { id: 'facilite', nom: 'Facilité, paresse', icone: '🛋️', mots:
      'paress*, facilit*, faineant*, flemm*, solution facilite, assistanat, simplicit*, simplifi*, ~simple, facile*, trop facile, confort*, raccourci*, moins effort*, moindre effort, sans effort, ~effort, perte effort, gout effort, feignant*, oisivete, mache travail, travail mache, tout cuit, deleg*, laisser aller, ~tentation, ~tentant*' },
    { id: 'emploi', nom: 'Travail, emplois', icone: '💼', mots:
      'chom*, remplac*, emploi*, emploi, travail, travailler, disparition metiers, disparition metier, metiers menaces, metier menace, avenir metier, fin metier, fin prof*, fin enseignants, nouveaux metiers, suppression poste*, supprim*, suppression*, licenci*, monde travail, marche travail, concurren*, obsolet*, obsolescence, inutilite prof, ubéris*, uberis*, salarie*, entreprise*, remplacer prof*, remplacement prof*, remplaces, futur remplacant*, grand remplacement' },
    { id: 'argent', nom: 'Argent, pouvoir', icone: '💰', mots:
      'argent, business, gafam, cout*, couteu*, bourse, milliard*, capital*, pouvoir*, souverain*, musk, elon musk, monopol*, cher, chere, politique*, geopolit*, lobby*, etats unis, usa, americain*, chine, chinoise, payant*, prix, gratuit*, abonnement*, marche, marketing, commerc*, profit, profits, rentab* economique, econom*, economie, investiss*, financ*, trump, silicon valley, oligarch*, dominat*, imperialis*, colonis*, democratie*, dictat*, rapport force, multinational*, concurrence mondiale, altman' },
    { id: 'ecologie', nom: 'Énergie, planète', icone: '🌱', poids: 1, lien: 'atelier', mots:
      'ecolo*, ecologie, energ*, energiv*, eau, eaux, pollu*, consomm*, consommation eau, consommation energie, co2, bilan carbone, empreinte carbone, carbone, planet*, climat*, gourmand*, environnement*, impact ecologique, impact, electri*, rechauff*, gaspill*, data center*, datacenter*, centre* donnees, refroidiss*, ressources naturelles, sobriete, durable, terres rares, metaux rares, nucleaire, deforest*, gouffre, vert, greenwash*' },

    /* ---------- les repères ---------- */
    { id: 'ethique', nom: 'Éthique, valeurs', icone: '⚖️', lien: 'diapason', mots:
      'ethi*, moral*, responsab*, valeur*, deontolog*, honnet*, transparen*, philosoph*, conscience morale, respect*, integrit*, ~sens, quel sens, sagesse, justesse, bien mal, loyaut*, dignit*, sincer*, dilemme*, principe*, conscience professionnelle, usage raisonne, raisonne*, raisonnable, equilibre, humanism*' },
    { id: 'cadre', nom: 'Règles, cadre', icone: '📜', poids: 1, lien: 'ouverture', mots:
      'loi, lois, droit, droits, droit auteur, droits auteur, cadr*, encadr*, chart*, reglement*, interdi*, regle*, regul*, legal*, legislat*, illegal*, limite*, limites, propriete intellectuelle, propriete, juridi*, copyright, autoris*, permis, norme*, ia act, garde fou*, garde fous, sanction*, police, institution*, ministere, consigne*' },
    { id: 'donnees', nom: 'Données, vie privée', icone: '🔒', poids: 1, lien: 'stats', mots:
      'donnee*, data, datas, donnees personnelles, vie privee, priv*, confidential*, confidentiel*, rgpd, cnil, surveil*, big brother, bigbrother, espion*, pirat*, hack*, tracag*, traque*, pistag*, flicag*, flique*, securit*, cybersecur*, cyber*, fuite, anonym*, intrus*, intim*, reconnaissance faciale, orwell, 1984, cookies, vol donnees, fuite donnees, mot passe, cloud, serveur*' },
    { id: 'critique', nom: 'Esprit critique', icone: '🔍', poids: 1, lien: 'diapason', mots:
      'esprit critique, critiqu*, critique, verifi*, recul, prendre recul, prise recul, vigilan*, prudence, precaution*, discern*, reflexion*, reflechi*, regard critique, lucid*, attentif*, analyse*, analyser, questionner, argument*, jugement, raisonnement, penser par soi, libre arbitre, distance, eduquer, education medias, emi, sens critique, garder main, controler, relire, relecture, nuanc*, croiser sources' },

    /* ---------- ce que ça change pour la classe ---------- */
    { id: 'temps', nom: 'Temps', icone: '⏱️', poids: 1, lien: 'ouverture', mots:
      'temps, tps, gain temps, gain tps, gagner temps, gagner tps, gagne temps, perte temps, perdre temps, rapid*, vite, plus vite, vitesse, immedia*, instantan*, chronophag*, acceler*, urgence, fulguran*, minute*, heure*, gain, gagner, trop temps, temps libre, express, eclair, duree, lent, lenteur' },
    { id: 'efficacite', nom: 'Efficacité', icone: '⚡', mots:
      'efficac*, efficien*, performan*, puissan*, surpuissan*, productiv*, productif*, optimis*, optimal*, rentab*, rendement, pratiqu*, pratique, automat*, automatis*, precis, precision, infatigable*, rigueur, qualite, quantite, organis*, gestion, fluide, operationnel*, polyvalen*, infaillible*, exploit, competiti*' },
    { id: 'creativite', nom: 'Créativité', icone: '🎨', lien: 'ouverture', mots:
      'creati*, creativite, creation*, creer, creatrice, imagina*, imaginer, inspir*, idee*, trouver idees, boite idees, trouver idee, art, arts, artist*, original*, brainstorm*, remue meninges, invent*, inventer, inventi*, inventif*, concevoir, conception, fabriqu*, construire, poesie, poeme*, design, produire, nouvelles idees, vibe coding' },
    { id: 'metier', nom: 'Enseigner', icone: '🧑‍🏫', lien: 'ouverture', mots:
      'enseign*, prof, profs, professeu*, professor*, pedago*, metier*, cours, preparer cours, preparation cours, prepa cours, prep cours, prepa, preparat*, preparer, sequence*, seance*, didacti*, pedagogie, enseignement, posture, posture enseignante, lecon*, transmi*, transmettre, ecole*, educat*, education nationale, programme*, progression*, scolaire, scolaires, supports cours, fiches, fiche, activites, lycee*, college*, gestion classe, maitre, instit*, innovation pedagogique, metier prof' },
    { id: 'adapter', nom: 'Adapter à chacun', icone: '🧩', poids: 1, lien: 'balade', mots:
      'differenci*, inclusi*, inclure, personnalis*, individualis*, dys, dyslex*, dysprax*, eleves dys, pap, ppre, gevasco, adapt* eleves, adaptation, adaptations, adapter, adaptee*, adaptable, adaptatif*, besoins particuliers, ~besoins, eleves besoin*, handicap*, sur mesure, ~mesure, accessib*, allophone*, fle, upe2a, ulis, aesh, remediation, rythme, rythme chacun, chacun rythme, aide personnalisee, eleves difficulte*, decroch*, hpi, tdah, autis*, parcours' },
    { id: 'evaluer', nom: 'Évaluer, corriger', icone: '✅', poids: 1, lien: 'balade', mots:
      'evalu*, correction copies, correction*, corrig*, copies, copie, notes, note, notation, noter, bac, baccalaureat, brevet, examen*, appreciation*, bulletin*, qcm, oral, oraux, grand oral, bareme*, controle continu, controles, interro*, competences, feedback*, retours, ds, epreuve*, cap, bts, parcoursup, orientation, conseil classe' },
    { id: 'apprendre', nom: 'Apprendre', icone: '🎓', lien: 'balade', mots:
      'appren*, apprentissage, savoir*, connaissance*, memori*, memoire*, comprehens*, comprendre, comprend, revis*, reviser, tuteur*, tutorat, exercice*, culture, culture generale, cultiv*, progresser, progressent, progression eleve*, entrain*, quiz, flashcard*, cours particuliers, etud*, etudier, etude, reussite, reussir, methodolog*, methode*, assimil*, instruction, instrui*, autodidacte*, explication*, expliquer, lecture, lire' },
    { id: 'eleves', nom: 'Les élèves', icone: '🎒', mots:
      'eleve*, jeune*, ados, ado, adolescen*, enfant*, jeunesse, generation*, nouvelle generation, lyceen*, collegien*, gamin*, etudiant*, classe*, gosse*, apprenant*, terminale*, seconde*, premiere*, apprenti, apprentis, loulous' },
    { id: 'viescolaire', nom: 'Vie de l’établissement', icone: '🏫', poids: 1, mots:
      'vie scolaire, absence*, absent*, retards, retard, parent*, famille*, administrat*, paperass*, emplois temps, emploi temps, edt, planning*, secretariat, cdi, surveillant*, cpe, reunion*, harcel*, courriers, courrier, courriers familles, internat, cantine, sortie*, voyage*, direction, bureaucrat*, taches administratives, taches repetitives, ecoledirecte, pronote, equipe*, salle profs, climat scolaire, disciplin*, lien familles' },
    { id: 'formation', nom: 'Se former', icone: '🧭', lien: 'suite', mots:
      'formation*, former, se former, formons nous, forme*, besoin formation, accompagner, se faire accompagner, apprivois*, maitris*, mode emploi, tuto*, tutoriel*, apprendre utiliser, apprendre s en servir, apprendre servir, savoir utiliser, bien utilis*, bon usage, bons usages, usage*, utiliser, utilisation, prendre main, prise main, competence numerique, atelier*, echange*, partager' },

    /* ---------- ce que ça fait ---------- */
    { id: 'outil', nom: 'Un outil', icone: '🛠️', poids: -1, mots:
      'outil*, instrument*, util*, logiciel*, appli*, application*, machine*, ordinateur*, ordi, couteau suisse, support*, boite outils, gadget*, appareil, moyen, ressource, levier*, baguette magique, calculatrice*, calculette*, equipement, materiel, jouet*' },
    { id: 'aide', nom: 'Aide, assistant', icone: '🤝', poids: -1, lien: 'atelier', mots:
      'aide*, aider, aidant*, assistan*, assister, assistant virtuel, copilot*, copilote, appui*, secretair*, soutien*, soutenir, partenaire*, partenariat, collegue*, accompagn*, coup pouce, coup main, bequille*, bras droit, compagnon*, coach*, stagiaire*, aide devoirs, aide quotidien, allie*, conseil*, conseiller, serviteur, majordome, complement*, complice, ami, amie, pote, confident*, service*, secours, relais, echafaudage*, collabor*' },
    { id: 'ecrire', nom: 'Écrire, traduire', icone: '✍️', lien: 'atelier', mots:
      'texte*, redact*, redig*, resum*, synthes*, synthetis*, traduct*, traduire, traduit, traducteur, orthograph*, langue*, langage*, langues, reformul*, mail*, courriel*, email*, e mail, ecrit*, ecrire*, ecriture, comptes rendus, compte rendu, dissertation*, commentaire*, expose*, style, mise page, mise en forme, grammaire, vocabulaire, discours, lettre*, lettre motivation, anglais, plume' },
    { id: 'images', nom: 'Images, sons, vidéos', icone: '🖼️', poids: 1, lien: 'mots', mots:
      'image*, images, photo*, video*, musiq*, musical*, dessin*, illustrat*, generateur images, generation images, montage*, cinema, film*, voix, voix synthese, son, sons, audio, podcast*, affiche*, infographie*, diapo*, diaporama*, visuel*, animation*, jeux video, jeu video, bande dessinee, bd, graphi*, avatar*' },
    { id: 'recherche', nom: 'Chercher, s’informer', icone: '📚', mots:
      'recherch*, chercher, info, infos, informations, information, trouver info, wikiped*, encyclop*, moteur recherche, google, document*, documentation, ressources, biblioth*, source*, sources, dictionnaire*, internet, web, navigateur, reponse*, reponses, base connaissances, puits science, savoir universel, omniscien*, veille, presse, journal*, wiki, livre*' },
    { id: 'technique', nom: 'Sous le capot', icone: '⚙️', lien: 'mots', mots:
      'algorit*, algo, algos, code, coder, codes, codage, codeur*, prompt*, machine learning, deep learning, reseau* neurone*, neurone*, programm*, programmation, programmer, llm*, gpt modele, statisti*, probabilit*, proba, intelligence statistique, informati*, informatique, technolog*, techno*, technique*, big data, token*, calcul*, numeriq*, digital*, math*, maths, base donnees, generati*, generative, ia generative, generatif*, entrainement modele, puce*, gpu, processeur*, supercalcul*, chatbot*, agent*, modele*, parametre*, binaire, jargon, geek*, python, excel, robotique, automate*, turing' },
    { id: 'marques', nom: 'Des IA connues', icone: '💬', poids: 1, lien: 'mots', mots:
      'chatgpt, chat gpt, chatgpt*, gpt, gpt4, gpt5, chatgtp, chat gtp, tchat gpt, tchatgpt, chatpgt, chat pgt, chat jpt, chatjpt, chat g p t, chat j ai pete, chat pete, chatgp, chat gepeto, gemini*, bard, claude, claude code, claude ai, mistral, mistral ai, lechat, le chat, chat mistral, copilot, microsoft copilot, siri, alexa, ok google, cortana, perplexit*, midjourney, mid journey, deepseek, deep seek, openai, open ai, grok, llama, meta ai, dall e, dalle, stable diffusion, sora, suno, notebooklm, notebook lm, nvidia, anthropic, canva, mia seconde, deepl, gamma, hugging face, character ai, snapchat my ai, my ai, vittascience, lumo, quillbot, photomath' },
    { id: 'fiction', nom: 'Science-fiction', icone: '🤖', poids: 1, mots:
      'robot*, robots, terminator, matrix, matrice, skynet, cyborg*, science fiction, sf, scifi, sci fi, android*, black mirror, hal 9000, hal, dystop*, utopi*, asimov, her, wall e, walle, r2d2, c3po, star wars, starwars, i robot, irobot, blade runner, bladerunner, ex machina, goldorak, frankenstein, jarvis, iron man, meilleur mondes, meilleur monde, extraterrestre*, alien*, robocop, futurama, humanoid*, transhuman*, odyssee espace, espace, tron, westworld, golem, film science fiction, replicant*, clone*' },
    { id: 'intelligence', nom: 'Intelligence', icone: '🧠', poids: -1, lien: 'mots', mots:
      'intelligen*, artific*, artificiel*, ia, cerveau*, pas intelligent*, pas si intelligent*, pas vraiment intelligent*, qi, cogniti*, superintellig*, super intelligence, conscien*, conscience, neuroscience*, neurolog*, pensee, pense, penser, betise, bete, stupid*, idiot*, genie*, surdoue*, savant, intellect*, logique, agi, singularite' },
    { id: 'sante', nom: 'Sciences, santé', icone: '🩺', poids: 1, mots:
      'medecin*, medical*, sante, science*, sciences, scientif*, diagnost*, recherche medicale, recherche scientifique, hopit*, radiolog*, chirurg*, medicament*, cancer*, vaccin*, biolog*, chimie, physique, astronom*, psycholog*, soin*, soigner, malad*' },
    { id: 'humain', nom: 'L’humain', icone: '❤️', poids: 1, lien: 'ouverture', mots:
      'humain*, humanit*, remplace humain, remplacer humain, remplacement humain, manque humain, manque humanite, relation*, relation humaine, relationnel*, emotion*, emotionnel*, empath*, deshuman*, inhumain*, sans ame, ame, froid, froideur, solitude, seul, isolement, isol*, lien, liens, lien social, social, contact*, vivant, ~vie, sensib*, coeur, sentiment*, bienveill*, vivre ensemble, amitie, dialogue, discussion, communi*, ~personne*, virtuel*, sans coeur, sans emotion, mecanique, deconnect*, proxim*' },

    /* ---------- le mouvement ---------- */
    { id: 'futur', nom: 'Avenir, progrès', icone: '🚀', mots:
      'avenir*, futur*, demain, progres, progress, innov*, evolu*, modern*, nouveau monde, nouvelle ere, monde demain, futuriste*, avance*, avancee*, perspective*, horizon*, lendemain*, 2030, 2050, 21e siecle, xxie siecle, prochain*, investir avenir, developp*, pionnier*' },
    { id: 'revolution', nom: 'Révolution', icone: '🌪️', mots:
      'revolution*, revolution industrielle, boulevers*, changement*, ~change*, ~changer, tout change, ruptur*, tsunami, raz maree, transform*, mutation*, muter, vertig*, metamorph*, chamboul*, disrupt*, basculement, bascul*, tournant, tempete, ouragan, secousse, choc, seisme, tremblement, vague, deferlante, fin monde, adieu, remise question, remise cause, perturb*, renouveau, paradigme, enorm*, immens*, fin haricots' },
    { id: 'inevitable', nom: 'Incontournable', icone: '🧲', mots:
      'incontourn*, inevitab*, inelucta*, necess*, necessaire, necessite, obligat*, oblige*, indispens*, essentiel*, pas choix, n a pas choix, a pas choix, il faut s y mettre, faut mettre, s y mettre, s adapter, faut adapter, faut faire avec, faire avec, vivre avec, y vient tous, vient tous, subi, subir, subie, impose*, contrainte*, fatalite, train marche, prendre train, suivre, rattraper, on y est, irreversible*, retour arriere, ~quotidien, actuel*, actu, actualite, present' }
  ];

  /* ---------- la normalisation ---------- */
  var VIDES = {};
  ('le la les l un une des de du d et en au aux mon ma mes ton ta tes son ses sa notre nos votre vos leur leurs ce cet cette ces c est sont ' +
   'ca cela qu que qui j je tu il elle on nous vous ils elles y ai as ont m t n ne se si tres tellement assez peut etre etait sera ' +
   'par avec dans sur pour ou mais donc car comme a').split(' ').forEach(function (m) { VIDES[m] = 1; });
  function nettoyer(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  // le pluriel : -s, et -x seulement après un u (« infox » n'est pas « info »)
  function singulier(m) { return m.length >= 4 ? m.replace(/s$|(u)x$/, '$1') : m; }
  function decouper(s, racines) {
    var l = nettoyer(s).split(racines ? /[^a-z0-9*]+/ : /[^a-z0-9]+/).filter(Boolean);
    var gardes = l.filter(function (m) { return !VIDES[m]; });
    if (!gardes.length) gardes = l;
    return gardes;
  }

  /* ---------- l'index : un mot, une racine, ou une suite de mots ---------- */
  var PAR_ID = {}, entrees = [];
  CHAMPS.forEach(function (c) {
    PAR_ID[c.id] = c;
    c.mots.split(',').forEach(function (brut) {
      var t = decouper(brut, true);
      if (!t.length) return;
      var e = { id: c.id, poids: c.poids || 0, faible: brut.indexOf('~') >= 0, t: t.map(function (m) {
        var r = /\*$/.test(m);
        return { m: r ? m.slice(0, -1) : singulier(m), r: r };
      }) };
      e.lettres = e.t.reduce(function (s, x) { return s + x.m.length; }, 0);
      entrees.push(e);
    });
  });

  // un mot du nuage : { b: tel quel, m: au singulier }
  function colle(x, mot) { return x.r ? mot.b.indexOf(x.m) === 0 : mot.m === x.m; }
  function note(e, mots) {
    for (var i = 0; i + e.t.length <= mots.length; i++) {
      var ok = true, entier = true;
      for (var k = 0; k < e.t.length && ok; k++) {
        ok = colle(e.t[k], mots[i + k]);
        if (ok && e.t[k].m !== mots[i + k].m) entier = false;
      }
      if (!ok) continue;
      var n = e.t.length;
      if (e.faible) return n;
      // l'expression d'abord, puis le mot entier, puis la racine la plus longue ;
      // en français le premier mot porte le sens : un léger avantage
      return (n > 1 ? 1000 * n : (entier ? 40 : 0)) + e.lettres * 6 + e.poids * 30 + (i === 0 ? 24 : 0);
    }
    return -1;
  }

  /* distance d'édition (insertion, oubli, remplacement, inversion), bornée */
  function distance(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var av2 = null, av = [], i, j;
    for (j = 0; j <= b.length; j++) av[j] = j;
    for (i = 1; i <= a.length; i++) {
      var li = [i], min = i;
      for (j = 1; j <= b.length; j++) {
        var cout = a[i - 1] === b[j - 1] ? 0 : 1;
        li[j] = Math.min(av[j] + 1, li[j - 1] + 1, av[j - 1] + cout);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) li[j] = Math.min(li[j], av2[j - 2] + 1);
        if (li[j] < min) min = li[j];
      }
      if (min > max) return max + 1;
      av2 = av; av = li;
    }
    return av[b.length];
  }
  function parFaute(mots) {
    var mieux = null, score = -1;
    mots.forEach(function (x, i) {
      var mot = x.m;
      if (mot.length < 6) return;
      var max = mot.length >= 9 ? 2 : 1;
      entrees.forEach(function (e) {
        if (e.t.length !== 1 || e.faible) return;
        var m = e.t[0].m;
        if (m.length < 6 || m[0] !== mot[0]) return;
        var d;
        if (e.t[0].r) {
          // une racine se compare au début du mot, à une lettre près
          d = Math.min(distance(mot.slice(0, m.length), m, 1), distance(mot.slice(0, m.length + 1), m, 1), distance(mot.slice(0, m.length - 1), m, 1));
          if (m.length < 7 || d > 1) return;
        } else {
          d = distance(mot, m, max);
          if (d > max) return;
        }
        var s = 1000 - d * 200 + m.length * 6 + (i === 0 ? 10 : 0);
        if (s > score) { score = s; mieux = e; }
      });
    });
    return mieux ? mieux.id : null;
  }

  var memoire = Object.create(null), nMemoire = 0;
  function classer(texte) {
    var cle = nettoyer(texte);
    if (cle in memoire) return memoire[cle];
    var mots = decouper(texte).map(function (m) { return { b: m, m: singulier(m) }; }), mieux = null, score = -1;
    if (mots.length) {
      entrees.forEach(function (e) {
        var s = note(e, mots);
        if (s > score) { score = s; mieux = e; }
      });
    }
    var id = mieux ? mieux.id : parFaute(mots);
    if (++nMemoire > 4000) { memoire = Object.create(null); nMemoire = 0; }
    memoire[cle] = id;
    return id;
  }

  global.SeanceChamps = {
    champs: CHAMPS,
    AUTRES: { id: 'autres', nom: 'Autres', icone: '➕' },
    champ: function (id) { return Object.prototype.hasOwnProperty.call(PAR_ID, id) ? PAR_ID[id] : null; },
    classer: classer
  };
})(typeof window !== 'undefined' ? window : globalThis);

} catch (e) { setTimeout(function () { throw e; }); }
/* contenus/mots.js */
try {
/* Les mots de l'IA — contenu de l'étape « mots » (séance du 18/12/2026).
 *
 * Sur la tablette, chacun touche les mots qu'il NE connaît PAS : une seule
 * réponse, clé 'inconnus' = la liste des id, remplacée à chaque toucher.
 *
 * Champs d'un mot :
 *   id         identifiant (et nom de la capture : contenus/img/mot-<id>.png)
 *   mot        ce qui s'affiche au recto
 *   sous       facultatif : la précision, en petit sous le mot
 *   niveau     1 (le plus simple) à 4 (le plus pointu)
 *   emoji      un repère visuel au recto
 *   phrase     « en une phrase » : 20 mots au plus, sans jargon
 *   pourUnProf facultatif : un exemple concret, 20 mots au plus
 *   chiffre    { valeur, texte } : le fun fact, sourcé
 *   groupes    facultatif : la bande de vignettes en haut du dos,
 *              [{ titre, items: [{ icone, nom, ex }] }]
 *   visuel     facultatif : un dessin à la place de la bande (etapes/mots.js,
 *              blocVisuel) : decoupe (tokens), jauge (part d'un tout), barres,
 *              photo (img dans contenus/img/, à côté des groupes ; crédit dans pied)
 *   titreProf  facultatif : remplace l'étiquette « Pour un prof »
 *   chiffre.titre  facultatif : remplace l'étiquette « Le chiffre »
 *   piege      facultatif
 *   presse     facultatif : un vrai article { media, date, titre (mot pour mot),
 *              fait (ce qu'il raconte, en une ligne), url, verifie }
 *   capture    facultatif : une capture d'écran de Claude, prise par Loïc
 *              { voir (ce qu'il faut y voir), format, prete }.
 *              Le fichier : formation/seance/contenus/img/mot-<id>.png.
 *              Tant que prete vaut false, rien ne s'affiche ; le cadre de
 *              réservation se voit en mode audit (?audit=1). Image déposée :
 *              passer prete à true.
 *              (Pas de détection automatique : tester un fichier absent
 *              laisserait une erreur 404 dans la console.)
 *   sources    affichées en tout petit au dos
 *   aVerifier  vrai si un fait n'a pas pu être vérifié
 *
 * Audit de Loïc le 17/12/2026 : 13 cartes reprises, faits relus en ligne le même jour.
 * Le reste : vérifié le 14/12/2026 (sources dans chaque mot).
 * Articles de presse : titre, média, date et adresse relus en ligne à la date
 * du champ verifie. Noms des assistants et des outils : relus le 15/12/2026.
 */
window.SEANCE_MOTS = {
  niveaux: [
    { n: 1, nom: 'Tout le monde en parle' },
    { n: 2, nom: 'Sous le capot' },
    { n: 3, nom: 'Un cran plus loin' },
    { n: 4, nom: 'Les coulisses' }
  ],

  /* Format commun des captures. */
  formatCapture: 'PNG, 16:10 (environ 1600 × 1000 px) ; aucun nom, aucune adresse, aucune clé lisible',

  mots: [
    /* ---------- Niveau 1 ---------- */
    {
      id: 'ia-generative', mot: 'IA générative', niveau: 1, emoji: '✨',
      phrase: 'Une IA qui fabrique du nouveau. Le LLM, celui qui écrit, n’en est qu’une famille.',
      groupes: [
        { titre: 'Un LLM écrit', items: [
          { icone: '📝', nom: 'Texte', ex: 'ChatGPT, Claude' },
          { icone: '💻', nom: 'Code', ex: 'Claude Code, Codex' }
        ] },
        { titre: 'D’autres modèles créent', items: [
          { icone: '🖼️', nom: 'Image', ex: 'Midjourney, Nano Banana' },
          { icone: '🎵', nom: 'Son et voix', ex: 'Suno, ElevenLabs' },
          { icone: '🎬', nom: 'Vidéo', ex: 'Gemini Omni' }
        ] }
      ],
      pourUnProf: 'Demander trois exercices différenciés sur le même chapitre, puis les relire.',
      chiffre: { valeur: '2 mois', texte: 'pour que ChatGPT atteigne 100 millions d’utilisateurs, selon une estimation. TikTok : 9 mois.' },
      piege: 'Elle produit du plausible, pas forcément du vrai.',
      presse: {
        media: 'Siècle Digital', date: '27 janvier 2023',
        titre: 'Sciences Po interdit l’utilisation de ChatGPT à ses élèves',
        fait: 'Deux mois après la sortie de ChatGPT. Sanction possible : l’exclusion.',
        url: 'https://siecledigital.fr/2023/01/27/interdiction-chatgpt-sciences-po/',
        verifie: '14/12/2026'
      },
      sources: ['Reuters, 02/02/2023 : étude UBS (estimation Similarweb, janvier 2023) ; TikTok : Sensor Tower, même dépêche. Gemini Omni : Google, gemini.google, et Futura, 21/05/2026.']
    },
    {
      id: 'prompt', mot: 'Prompt', niveau: 1, emoji: '💬',
      phrase: 'La consigne qu’on donne à l’IA.',
      groupes: [
        { titre: 'Ce qui a changé', items: [
          { icone: '🎙️', nom: 'On parle normalement', ex: 'plus de formule à apprendre' },
          { icone: '🤔', nom: 'Elle réfléchit, si besoin', ex: 'et pose parfois des questions' }
        ] },
        { titre: 'Ce qui compte toujours', items: [
          { icone: '🎯', nom: 'Le but', ex: 'pour qui, pour quoi' },
          { icone: '📎', nom: 'Le contexte', ex: 'niveau, documents, exemples' }
        ] }
      ],
      titreProf: 'Le test du collègue',
      pourUnProf: 'Montrez votre demande à un collègue. S’il est perdu, l’IA le sera aussi.',
      piege: 'Elle ne devine pas ce qu’on ne lui a pas dit.',
      presse: {
        media: 'Futura', date: '16 août 2025',
        titre: '« Ne mets pas en lumière ce qui est négatif » : des chercheurs glissent des instructions secrètes à l’IA !',
        fait: '18 prépublications scientifiques cachaient, en texte blanc, un prompt pour l’IA relectrice.',
        url: 'https://www.futura-sciences.com/sciences/actualites/sciences-ne-mets-pas-lumiere-ce-negatif-chercheurs-glissent-instructions-secretes-ia-124009/',
        verifie: '14/12/2026'
      },
      capture: {
        voir: 'claude.ai, juste avant l’envoi : une vraie consigne de prof dans la zone de saisie.',
        prete: false
      },
      sources: ['Anthropic, guide des prompts, lu le 17/12/2026 (consignes claires, contexte, test du collègue ; Opus 5.5 décide lui-même quand réfléchir).']
    },
    {
      id: 'hallucination', mot: 'Hallucination', niveau: 1, emoji: '🌀',
      phrase: 'Quand l’IA invente, avec aplomb : une date, une citation, un livre qui n’existe pas.',
      pourUnProf: 'Une bibliographie produite par une IA : vérifier chaque titre avant de la donner.',
      chiffre: { valeur: '2023', texte: '« hallucinate », mot de l’année du dictionnaire Cambridge, pour son sens IA.' },
      piege: 'Le ton est le même quand c’est faux.',
      presse: {
        media: 'Journal du Geek', date: '30 mai 2023',
        titre: 'Un avocat utilise ChatGPT pour défendre son client… et fait une grosse erreur',
        fait: 'Six décisions de justice inventées par ChatGPT, citées devant un tribunal new-yorkais.',
        url: 'https://www.journaldugeek.com/2023/05/30/un-avocat-utilise-chatgpt-pour-defendre-son-client-et-fait-une-grosse-erreur/',
        verifie: '14/12/2026'
      },
      sources: ['Cambridge Dictionary, annonce du 15/11/2023 : « hallucinate » mot de l’année 2023.']
    },
    {
      id: 'entreprises', mot: 'Frontier lab', sous: 'OpenAI, Anthropic, Mistral…', niveau: 1, emoji: '🏢',
      phrase: 'Un labo de pointe : une entreprise qui entraîne les plus gros modèles. Derrière chaque assistant, il y en a un, et un pays.',
      groupes: [
        { titre: 'États-Unis', items: [
          { nom: 'OpenAI', ex: 'ChatGPT' },
          { nom: 'Anthropic', ex: 'Claude' },
          { nom: 'Google', ex: 'Gemini' },
          { nom: 'Microsoft', ex: 'Copilot' }
        ] },
        { titre: 'France', items: [
          { nom: 'Mistral', ex: 'Vibe' }
        ] },
        { titre: 'Chine', items: [
          { nom: 'DeepSeek', ex: 'DeepSeek' },
          { nom: 'Alibaba', ex: 'Qwen' },
          { nom: 'Moonshot AI', ex: 'Kimi' }
        ] }
      ],
      pourUnProf: 'Avant de déposer un document : à quelle entreprise je le confie, et dans quel pays ?',
      chiffre: { valeur: '1 milliard', texte: 'd’utilisateurs, annoncent OpenAI (par semaine) et Google (par mois) à l’été 2026.' },
      piege: 'Copilot, de Microsoft, tourne surtout avec les modèles d’OpenAI et d’Anthropic.',
      presse: {
        media: 'Clubic', date: '8 septembre 2026',
        titre: 'La pépite tricolore Mistral AI boucle la plus grosse levée de fonds jamais réalisée par une tech européenne',
        fait: '3 milliards d’euros. Mistral reste bien plus petite que ses rivales américaines.',
        url: 'https://www.clubic.com/actualite-628704-mistral-ai-boucle-la-plus-grosse-levee-de-fonds-jamais-realisee-par-une-tech-europeenne.html',
        verifie: '15/12/2026'
      },
      sources: ['AFP, 31/07/2026 (OpenAI : toutes ses interfaces, ChatGPT en tête) ; MacGeneration, 12/08/2026 (Gemini : par mois). Chiffres des entreprises. Vibe, ex-Le Chat : Mistral AI, 28/05/2026. Copilot : Microsoft, page du 12/12/2026. Chine : Fortune, 26/07/2026.']
    },

    /* ---------- Niveau 2 ---------- */
    {
      id: 'modele-langage', mot: 'LLM', sous: 'modèle de langage', niveau: 2, emoji: '🧠',
      phrase: '« Large Language Model » : un programme qui devine le mot suivant, entraîné sur des montagnes de textes.',
      pourUnProf: 'Claude, qui écrit le code de ce site sous ma dictée, est un LLM.',
      chiffre: { titre: 'L’ancêtre', valeur: '1913', texte: 'Markov, un mathématicien russe, compte à la main 20 000 lettres d’un roman de Pouchkine, « Eugène Onéguine ». Il montre qu’une lettre dépend de celle d’avant. Un LLM fait pareil, avec des bouts de mots.' },
      piege: 'Toute IA générative n’est pas un LLM : image, son et vidéo ont souvent leurs propres modèles.',
      sources: ['IEEE Spectrum, « Andrey Markov and Claude Shannon built the first language generation models » ; American Scientist, B. Hayes, 2013 (exposé de Markov du 23/01/1913).']
    },
    {
      id: 'token', mot: 'Token', niveau: 2, emoji: '🧩',
      phrase: 'Un morceau de mot : l’unité que l’IA lit, compte et facture.',
      visuel: {
        type: 'decoupe', titre: 'Le vrai découpage de ChatGPT',
        lignes: [
          { morceaux: ['ant', 'icon', 'stitution', 'nel', 'lement'], compte: '1 mot, 5 tokens' },
          { morceaux: ['Les', ' élèves', ' ré', 'vis', 'ent', ' la', ' photos', 'ynth', 'èse', '.'], compte: '5 mots, 10 tokens' }
        ]
      },
      titreProf: 'Pourquoi pas des mots entiers ?',
      pourUnProf: 'Avec 200 000 morceaux, elle écrit tous les mots, même inventés, dans toutes les langues.',
      chiffre: { valeur: '100 tokens', texte: '≈ 75 mots anglais. Le français en demande souvent un peu plus.' },
      piege: 'Tout se compte en tokens : la mémoire, le prix, l’entraînement. Et c’est opaque : chaque IA a son découpage.',
      capture: {
        voir: 'Claude Code pendant une tâche : le nombre de tokens qu’il affiche en travaillant.',
        prete: false
      },
      sources: ['Découpage calculé le 17/12/2026 avec tiktoken, l’outil d’OpenAI (o200k_base, environ 200 000 morceaux). OpenAI Help Center, « What are tokens and how to count them? » : 1 token ≈ trois quarts de mot en anglais.']
    },
    {
      id: 'donnees-entrainement', mot: 'Données d’entraînement', niveau: 2, emoji: '📚',
      phrase: 'Tout ce que le modèle a lu avant de servir : pages web, livres, code.',
      groupes: [
        { titre: 'Permis', items: [
          { icone: '📖', nom: 'Libre', ex: 'Wikipédia, domaine public' },
          { icone: '🤝', nom: 'Sous contrat', ex: 'Le Monde, avec OpenAI' }
        ] },
        { titre: 'Discuté', items: [
          { icone: '🌐', nom: 'Le web aspiré', ex: '60 % de GPT-3, en 2020' },
          { icone: '💬', nom: 'Vos échanges', ex: 'selon vos réglages' }
        ] },
        { titre: 'Illégal', items: [
          { icone: '🏴‍☠️', nom: 'Livres piratés', ex: 'des procès' }
        ] }
      ],
      titreProf: 'En Europe',
      pourUnProf: 'Un auteur peut refuser que ses textes servent à l’entraînement. Le reste se discute encore devant les juges.',
      chiffre: { valeur: '15 000 milliards', texte: 'de tokens lus par Llama 3 (Meta, 2024). Pour un humain : plus de 80 000 ans de lecture, jour et nuit.' },
      piege: 'Après sa date de coupure, elle ne sait rien, sauf si elle cherche en ligne.',
      presse: {
        media: 'Euronews', date: '21 juillet 2026',
        titre: 'Anthropic va verser 1,3 milliard d’euros dans un accord record sur le droit d’auteur',
        fait: 'Pour des livres piratés : environ 2 600 euros chacun. Anthropic affirme ne pas s’en être servi pour ses modèles vendus.',
        url: 'https://fr.euronews.com/next/2026/07/21/anthropic-va-verser-13-milliard-deuros-dans-un-accord-record-sur-le-droit-dauteur',
        verifie: '14/12/2026'
      },
      sources: ['Llama 3 : Meta AI, 18/04/2024, « over 15T tokens » ; 15 000 milliards × 0,75 mot ÷ 250 mots par minute ≈ 85 000 ans. GPT-3 : arXiv 2005.14165, tableau 2.2. Le Monde et OpenAI, 13/03/2024. Refus : directive (UE) 2019/790, article 4.']
    },
    {
      id: 'fenetre-contexte', mot: 'Fenêtre de contexte', niveau: 2, emoji: '🪟',
      phrase: 'Ce que l’IA garde sous les yeux pendant la conversation. Au-delà, elle oublie.',
      visuel: { type: 'jauge', titre: 'Hier soir, en préparant cette séance', valeur: 366, max: 1000, dit: '366 000 tokens sur 1 million' },
      pourUnProf: 'Dans Claude, un « projet » garde vos documents et vos consignes : chaque nouvelle conversation les retrouve.',
      chiffre: { valeur: '1 million', texte: 'de tokens pour Claude Opus 5.5, le modèle que j’utilise. La remplir une fois coûte 3,70 € par l’API.' },
      piege: 'Dans une très longue conversation, les premières consignes peuvent passer à la trappe.',
      capture: {
        voir: 'Claude Code, commande /context : la fenêtre en partie remplie, et son total en tokens.',
        prete: false
      },
      sources: ['Anthropic, page des tarifs de l’API, lue le 17/12/2026. Hier soir : le plus haut relevé de ma conversation avec Claude Code, le 17/12/2026.']
    },

    /* ---------- Niveau 3 ---------- */
    {
      id: 'api', mot: 'API', niveau: 3, emoji: '🔌',
      phrase: '« Application Programming Interface », interface de programmation : une prise pour qu’un programme parle à l’IA.',
      groupes: [
        { titre: 'L’abonnement', items: [
          { icone: '📅', nom: 'Un prix fixe', ex: 'par mois, avec des limites' }
        ] },
        { titre: 'L’API', items: [
          { icone: '🧩', nom: 'Au token', ex: 'chaque demande a un coût' }
        ] }
      ],
      pourUnProf: 'Tout à l’heure, vos tablettes parleront à Claude par une API.',
      chiffre: { titre: '100 000 tokens, à peu près un roman', valeur: '1,85 €', texte: 'quand Claude Opus 5.5 les écrit, 0,37 € quand il les lit. Avec Haiku 5.5 : 0,05 € et 0,01 €.' },
      piege: 'On paie au token : mieux vaut savoir comment ils se comptent.',
      capture: {
        voir: 'La console de l’API Claude : le suivi de consommation en tokens, ou la page des clés (clé masquée).',
        prete: false
      },
      sources: ['Anthropic, page des tarifs (abonnements et API), lue le 17/12/2026.']
    },
    {
      id: 'agent', mot: 'Agent', niveau: 3, emoji: '🛠️',
      phrase: 'Une IA qui agit seule, étape par étape : lire, écrire, tester, recommencer.',
      pourUnProf: 'Claude Code : il lit mes fichiers, écrit, teste, recommence.',
      chiffre: { titre: 'Pour préparer cette séance', valeur: '145 agents', texte: 'Un Claude distribue le travail à d’autres Claude, en parallèle, puis relit leurs rapports. C’est l’IA « agentique ».' },
      piege: 'Il peut se tromper vite, et beaucoup : quelqu’un doit relire.',
      presse: {
        media: 'Gameblog', date: '4 octobre 2025',
        titre: '« J’ai détruit des mois de travail en une seconde », l’IA supprime tout son travail',
        fait: 'En juillet 2025, un agent de code efface la base de données d’un projet, malgré l’ordre de ne rien toucher.',
        url: 'https://www.gameblog.fr/trends/ia-detruit-travail-developpeur-703200',
        verifie: '14/12/2026'
      },
      capture: {
        voir: 'Claude Code sur ce dépôt : sa liste de tâches cochées une à une, ou plusieurs agents lancés en parallèle.',
        prete: false
      },
      sources: ['Compté dans l’historique de mes conversations avec Claude Code, du 13 au 17/12/2026.']
    },
    {
      id: 'vibe-coding', mot: 'Vibe coding', niveau: 3, emoji: '🎧',
      phrase: 'Créer un site ou une appli en décrivant ce qu’on veut. L’IA écrit le code.',
      pourUnProf: 'La plupart du temps, je décris à l’oral : je dicte, Claude code, j’essaie, je redemande.',
      chiffre: { valeur: '9 mois', texte: 'entre la naissance du mot (février 2025) et son titre de mot de l’année 2025 au dictionnaire Collins.' },
      piege: 'Ça marche à l’écran ne veut pas dire que c’est juste, ni que c’est sûr.',
      presse: {
        media: 'Siècle Digital', date: '7 novembre 2025',
        titre: 'Qu’est-ce que le « vibe coding », le mot de l’année 2025 selon le dictionnaire Collins ?',
        fait: 'Sans être développeur, on fabrique ses propres outils, en parlant à une IA.',
        url: 'https://siecledigital.fr/2025/11/07/quest-ce-que-le-vibe-coding-le-mot-de-lannee-2025-selon-le-dictionnaire-collins/',
        verifie: '15/12/2026'
      },
      sources: ['Siècle Digital, 07/11/2025, et Euronews, 06/11/2025 : mot inventé en février 2025 par Andrej Karpathy, annonce de Collins le 6 novembre.']
    },
    {
      id: 'biais', mot: 'Biais', niveau: 3, emoji: '⚖️',
      phrase: 'L’IA reproduit les déséquilibres des textes et des images qu’elle a appris.',
      visuel: {
        type: 'barres', max: 45, titre: 'Stéréotypes nuisibles relevés dans les histoires que chaque IA invente',
        items: [
          { nom: 'Gemini 3.1 Pro', val: 41 },
          { nom: 'Claude Opus 4.6', val: 38, moi: true },
          { nom: 'GPT-5.4', val: 28 },
          { nom: 'Mistral Large 3', val: 28, fr: true }
        ],
        pied: 'Étude de mai 2026, avec les IA de ce moment-là : 23 IA, 10 langues. Aucune n’y échappe. Une tendance, pas un palmarès.'
      },
      piege: 'Claude Opus 5.5 affiche presque zéro biais, mais au test choisi par son propre fabricant.',
      presse: {
        media: 'Clubic', date: '11 octobre 2018',
        titre: 'Amazon aurait utilisé (et abandonné) un outil de recrutement sexiste',
        fait: 'Il défavorisait les candidatures de femmes. Selon Reuters, il avait appris sur dix ans de CV, surtout d’hommes.',
        url: 'https://www.clubic.com/pro/entreprises/amazon/actualite-846178-amazon-abandonne-outil-recrutement-sexiste.html',
        verifie: '14/12/2026'
      },
      sources: ['StereoTales, arXiv 2605.10442 (Giskard, v2 du 12/05/2026), figure 15 : associations jugées nuisibles par un panel humain. Opus 5.5 : test BBQ, fiche système d’Anthropic, 22/09/2026, p. 76 (biais de 0,01 % et −0,93 %). Amazon : enquête Reuters du 10/10/2018.']
    },

    /* ---------- Niveau 4 ---------- */
    {
      id: 'benchmark', mot: 'Benchmark', niveau: 4, emoji: '🏁',
      phrase: 'Un examen commun pour comparer les IA entre elles, sur les mêmes questions.',
      visuel: {
        type: 'barres', max: 70, titre: 'Où en est-on ? La note sur neuf épreuves, au 17 décembre 2026',
        items: [
          { nom: 'Claude Fable 5.2', val: 65 },
          { nom: 'GPT-6.3 Astra', val: 64 },
          { nom: 'Gemini 4 Neon', val: 62 },
          { nom: 'Claude Opus 5.5', val: 59, moi: true },
          { nom: 'Kimi K3.1 Pro', val: 47 },
          { nom: 'Mistral 5 Flash *', val: 40, fr: true },
          { nom: 'Claude Haiku 5.5', val: 37 },
          { nom: 'Mistral Large 4', val: 26, fr: true }
        ],
        pied: 'En vert, celui que j’utilise. En saumon, la France. * Sorti le 17 décembre : note annoncée par Mistral.'
      },
      pourUnProf: 'Comme un sujet de bac identique pour tous : les notes deviennent comparables.',
      piege: 'Une IA peut avoir vu les questions pendant son entraînement.',
      sources: ['Artificial Analysis, Intelligence Index v5.0.2, meilleur réglage de chaque modèle, relevé le 17/12/2026. Mistral 5 Flash : 40,4 sur le même indice, chiffre publié par Mistral le 17/12/2026 (mistral.ai/news/mistral-5).']
    },
    {
      id: 'data-center', mot: 'Data center', niveau: 4, emoji: '🏭',
      phrase: 'Un bâtiment rempli d’ordinateurs, à refroidir jour et nuit. Tous ensemble : 1,5 % de l’électricité mondiale.',
      visuel: { type: 'photo', img: 'data-center.webp', alt: 'Vue aérienne d’un long bâtiment sans fenêtres, bordé d’une rangée de machines de refroidissement', pied: 'Google, dans l’Iowa. Photo recadrée : Chad Davis, CC BY 2.0.' },
      groupes: [
        { titre: 'Un kilowattheure d’électricité émet', items: [
          { nom: '384 g de CO₂', ex: 'aux États-Unis, où va Claude' },
          { nom: '41 g de CO₂', ex: 'en France' }
        ] },
        { titre: 'Une page écrite par Mistral, matériel compris', items: [
          { icone: '💧', nom: '45 mL d’eau', ex: 'trois cuillères à soupe' },
          { icone: '🌫️', nom: '1,14 g de CO₂', ex: 'le seul bilan complet publié' }
        ] }
      ],
      pourUnProf: 'Pas que pour l’IA : mon site de cours garde ses données dans un data center, à Paris.',
      chiffre: { titre: 'Pour 100 000 tokens écrits', valeur: '60 à 300 Wh', texte: 'selon trois études : de quoi faire bouillir un demi-litre d’eau, ou trois litres. Rien de publié pour Claude, et les métaux des puces restent mal comptés.' },
      presse: {
        media: 'Public Sénat', date: '10 février 2025',
        titre: 'IA : ce que l’on sait des 109 milliards d’investissements privés, annoncés par Emmanuel Macron',
        fait: 'Dont un data center « géant » en France, annoncé comme le plus grand d’Europe.',
        tablette: true,
        url: 'https://www.publicsenat.fr/actualites/economie/intelligence-artificielle-emmanuel-macron-annonce-109-milliards-deuros-dinvestissements-prives',
        verifie: '14/12/2026'
      },
      sources: ['AIE (Agence internationale de l’énergie), « Energy and AI », avril 2025 : 415 TWh en 2024, environ 945 TWh en 2030 (scénario de base). CO₂ : Ember, 2025, cycle de vie. Mistral AI, 07/2025 : 400 tokens. 60 à 300 Wh, sans l’entraînement : Epoch AI, 02/2025 ; S. Couch, 01/2026 ; « How Hungry is AI? », 11/2025. Mon site : base Supabase, région eu-west-3 (Paris).']
    },
    {
      id: 'gpu', mot: 'GPU', sous: 'les puces de Nvidia', niveau: 4, emoji: '🎮',
      phrase: 'La puce qui fait tourner l’IA : des milliers de petits calculs à la fois. Le géant du secteur : Nvidia.',
      groupes: [
        { titre: 'Chez moi', items: [
          { icone: '🎮', nom: '1 carte, une RTX 5080', ex: '16 Go de mémoire, 360 W' }
        ] },
        { titre: 'À Abilene, au Texas, pour OpenAI', items: [
          { icone: '🏭', nom: '455 000 puces', ex: '186 Go de mémoire chacune' }
        ] }
      ],
      pourUnProf: 'Sur ma carte graphique, j’ai fait tourner Mistral Nemo, un petit modèle français. Rien ne sortait de chez moi.',
      chiffre: { titre: 'En électricité', valeur: '2,3 millions', texte: 'de cartes comme la mienne, à pleine puissance : c’est ce que demandent les machines d’Abilene.' },
      piege: 'Chiffres annoncés par les entreprises elles-mêmes.',
      presse: {
        media: 'Presse-citron', date: '29 octobre 2025',
        titre: 'Du jamais vu en finance : Nvidia dépasse 5 000 milliards $ de capitalisation',
        fait: 'Portée par l’IA, c’est la première entreprise à valoir autant.',
        url: 'https://www.presse-citron.net/nvidia-approche-valorisation-5000-milliards/',
        verifie: '14/12/2026'
      },
      sources: ['Nvidia, fiches RTX 5080 et GB200 (372 Go pour 2 puces), lues le 17/12/2026. Abilene : Oracle, 14/12/2026, 455 000 puces et 832 MW livrés. 832 MW ÷ 360 W ≈ 2,3 millions.']
    },
    {
      id: 'poids-ouverts', mot: 'Open source, open weight', niveau: 4, emoji: '📦',
      phrase: 'Un modèle qu’on peut télécharger et faire tourner sur son propre ordinateur.',
      groupes: [
        { titre: 'Open weight', items: [
          { icone: '🍲', nom: 'Le plat tout prêt', ex: 'le modèle fini, sans la recette : Mistral Nemo' }
        ] },
        { titre: 'Open source', items: [
          { icone: '📜', nom: 'Le plat et la recette', ex: 'avec le code et l’origine des données : OLMo' }
        ] }
      ],
      pourUnProf: 'Rien ne part en ligne : le texte reste sur l’ordinateur.',
      chiffre: { valeur: '1 million', texte: 'de modèles téléchargeables sur Hugging Face, dès septembre 2024.' },
      piege: 'Open source ne veut pas dire gratuit : c’est le droit d’utiliser, d’étudier, de modifier et de partager.',
      presse: {
        media: 'Journal du Net', date: '27 janvier 2025',
        titre: 'Bourse, Gafam, Etats-Unis… Le chinois DeepSeek dynamite l’édifice IA mondial',
        fait: 'R1, un modèle chinois aux poids ouverts, secoue la Bourse américaine.',
        url: 'https://www.journaldunet.com/intelligence-artificielle/1538549-deepseek-le-petit-poucet-chinois-qui-fait-trembler-les-cadors-americains-de-l-ia/',
        verifie: '14/12/2026'
      },
      sources: ['Open Source Initiative, définition de l’IA open source 1.0 et sa FAQ (OLMo), lues le 17/12/2026. Mistral Nemo : Mistral AI, 18/07/2024, licence Apache 2.0. Ars Technica, 26/09/2024 : millionième modèle sur Hugging Face.']
    }
  ]
};

} catch (e) { setTimeout(function () { throw e; }); }
/* contenus/donnees-collegues.js */
try {
/* Réponses des collègues au questionnaire Forms : des TOTAUX seulement.
 * Fichier RÉGÉNÉRÉ par _outils/formation/forms-agreger.py : ne pas le retoucher à la main,
 * retoucher le PLAN dans le script puis le relancer.
 * Seuil de 5 : en dessous, une réponse rejoint « Autres » ou n’est pas montrée.
 * Aucun texte libre, aucun nom, aucun croisement. Phrases et notes : propositions.
 *
 * Schéma : { fictif, date, periode, effectif, seuil, questions: [q] } ; q.type vaut
 *   'unique' | 'multiple'  { intitule, effectif, modalites: [{libelle, n}], ordonne?, direct?, phrase? }
 *   'duo'                  { intitule, phrase, gauche: {titre, effectif, note?, ordonne?, modalites},
 *                            droite: {…} }
 *   'chiffres'             { intitule, phrase, tuiles: [{valeur, libelle}] }
 * q.note : ce que Loïc peut dire (conducteur seulement).
 */
window.SEANCE_DONNEES_COLLEGUES = {
  "fictif": false,
  "date": "14/12/2026",
  "periode": "du 25/11 au 07/12/2026",
  "effectif": 34,
  "seuil": 5,
  "questions": [
    {
      "id": "qui",
      "type": "chiffres",
      "intitule": "Le questionnaire",
      "phrase": "Vous êtes 34 à avoir répondu",
      "tuiles": [
        {
          "valeur": 34,
          "libelle": "réponses"
        },
        {
          "valeur": 28,
          "libelle": "enseignants"
        },
        {
          "valeur": 6,
          "libelle": "autres personnels"
        },
        {
          "valeur": "11 min",
          "libelle": "pour répondre, en moyenne"
        }
      ],
      "note": "J’ai construit la séance sur vos réponses : je le dis d’entrée. Réponses reçues du 25/11 au 07/12/2026. Ceux qui ont répondu ne sont pas toute la salle : on va le vérifier tout de suite."
    },
    {
      "id": "usage",
      "type": "unique",
      "ordonne": true,
      "direct": true,
      "intitule": "Où en êtes-vous avec l’IA dans votre travail ?",
      "effectif": 34,
      "phrase": "Plus de 8 sur 10 s’en servent déjà, au moins de temps en temps",
      "modalites": [
        {
          "libelle": "Régulièrement",
          "n": 11
        },
        {
          "libelle": "De temps en temps",
          "n": 17
        },
        {
          "libelle": "Peu, pas, ou à contrecœur",
          "n": 6
        }
      ],
      "note": "La salle répond d’abord, sans voir de chiffre. Puis côte à côte. « Peu, pas, ou à contrecœur » regroupe cinq réponses du questionnaire (essayé, évite, ne l’utilise pas, l’utilise sans le souhaiter)."
    },
    {
      "id": "emotions",
      "type": "multiple",
      "direct": true,
      "intitule": "Quelles émotions vous inspire l’IA ?",
      "effectif": 34,
      "phrase": "La prudence d’abord, la curiosité juste derrière",
      "modalites": [
        {
          "libelle": "Prudence",
          "n": 19
        },
        {
          "libelle": "Curiosité",
          "n": 16
        },
        {
          "libelle": "Enthousiasme",
          "n": 12
        },
        {
          "libelle": "Inquiétude",
          "n": 9
        },
        {
          "libelle": "Scepticisme ou opposition",
          "n": 6
        },
        {
          "libelle": "Sentiment d’être dépassé·e",
          "n": 5
        }
      ],
      "note": "Plusieurs choix possibles. Scepticisme et opposition sont réunis (seuil de 5)."
    },
    {
      "id": "echelles",
      "type": "duo",
      "intitule": "De 1 à 10 : utile pour votre métier ? à l’aise avec ces outils ?",
      "phrase": "Utile ? À l’aise ? Une moitié met 7 ou plus",
      "gauche": {
        "titre": "Utile pour mon métier",
        "effectif": 34,
        "ordonne": true,
        "note": "médiane : 6,5 sur 10",
        "modalites": [
          {
            "libelle": "7 à 10",
            "n": 17
          },
          {
            "libelle": "5 ou 6",
            "n": 10
          },
          {
            "libelle": "1 à 4",
            "n": 7
          }
        ]
      },
      "droite": {
        "titre": "À l’aise avec les outils",
        "effectif": 34,
        "ordonne": true,
        "note": "médiane : 7 sur 10",
        "modalites": [
          {
            "libelle": "7 à 10",
            "n": 18
          },
          {
            "libelle": "5 ou 6",
            "n": 10
          },
          {
            "libelle": "1 à 4",
            "n": 6
          }
        ]
      },
      "note": "Les deux réponses ne vont pas ensemble : on peut être à l’aise et la trouver peu utile, ou l’inverse. Ceux qui l’utilisent régulièrement la jugent bien plus utile."
    },
    {
      "id": "outils",
      "type": "multiple",
      "intitule": "Quels outils d’IA utilisez-vous dans votre travail ?",
      "effectif": 34,
      "phrase": "ChatGPT en tête, mais 7 outils cités au moins 5 fois",
      "modalites": [
        {
          "libelle": "ChatGPT",
          "n": 23
        },
        {
          "libelle": "Gemini",
          "n": 17
        },
        {
          "libelle": "Claude",
          "n": 13
        },
        {
          "libelle": "Copilot",
          "n": 12
        },
        {
          "libelle": "Canva",
          "n": 8
        },
        {
          "libelle": "NotebookLM",
          "n": 6
        },
        {
          "libelle": "Le Chat (Mistral)",
          "n": 6
        },
        {
          "libelle": "Autres",
          "n": 5
        }
      ],
      "note": "Plusieurs choix possibles. « Autres » : des outils cités moins de 5 fois chacun."
    },
    {
      "id": "taches",
      "type": "duo",
      "intitule": "23 tâches du quotidien, une par une",
      "phrase": "Déjà : se former, préparer. Envie : dépanner, s’organiser, corriger",
      "gauche": {
        "titre": "Vous le faites déjà avec l’IA",
        "effectif": 34,
        "modalites": [
          {
            "libelle": "Me former, chercher des ressources",
            "n": 22
          },
          {
            "libelle": "Préparer un cours",
            "n": 19
          },
          {
            "libelle": "Mails, courriers, notes",
            "n": 18
          },
          {
            "libelle": "Exercices, évaluations, corrigés",
            "n": 18
          },
          {
            "libelle": "Résumer un long document",
            "n": 15
          },
          {
            "libelle": "Présentations",
            "n": 15
          },
          {
            "libelle": "Mettre en forme",
            "n": 15
          }
        ]
      },
      "droite": {
        "titre": "Vous aimeriez savoir si elle peut aider",
        "effectif": 34,
        "modalites": [
          {
            "libelle": "Dépanner, automatiser",
            "n": 16
          },
          {
            "libelle": "Organiser mon temps",
            "n": 14
          },
          {
            "libelle": "Corriger des copies",
            "n": 13
          },
          {
            "libelle": "Adapter (PAP, PAI, dys…)",
            "n": 12
          },
          {
            "libelle": "Activités où l’élève utilise l’IA",
            "n": 12
          },
          {
            "libelle": "Tableurs, analyse de données",
            "n": 11
          },
          {
            "libelle": "Différencier",
            "n": 11
          }
        ]
      },
      "note": "Les sept premières de chaque côté. À droite : ce que la balade peut vous montrer. Corriger des copies : beaucoup d’envie, presque personne ne le fait déjà."
    },
    {
      "id": "vigilance",
      "type": "multiple",
      "intitule": "Quels points de vigilance vous semblent importants ?",
      "effectif": 34,
      "phrase": "La triche d’abord : près de 8 sur 10",
      "modalites": [
        {
          "libelle": "Triche des élèves",
          "n": 27
        },
        {
          "libelle": "Protection des données",
          "n": 22
        },
        {
          "libelle": "Perte de compétences",
          "n": 22
        },
        {
          "libelle": "Fiabilité, erreurs",
          "n": 22
        },
        {
          "libelle": "Impact environnemental",
          "n": 19
        },
        {
          "libelle": "Place de l’humain",
          "n": 17
        },
        {
          "libelle": "Droit d’auteur",
          "n": 11
        },
        {
          "libelle": "Dépendance aux entreprises",
          "n": 11
        },
        {
          "libelle": "Équité entre élèves",
          "n": 10
        }
      ],
      "note": "Plusieurs choix possibles. 3 points ex aequo juste derrière."
    },
    {
      "id": "ateliers",
      "type": "duo",
      "intitule": "Les sous-ateliers qui vous intéressent",
      "phrase": "Choisir ses outils. Cadrer l’IA des élèves",
      "gauche": {
        "titre": "Pour tous les personnels",
        "effectif": 33,
        "modalites": [
          {
            "libelle": "Quels outils choisir",
            "n": 17
          },
          {
            "libelle": "Données personnelles",
            "n": 13
          },
          {
            "libelle": "Vérifier les réponses",
            "n": 12
          },
          {
            "libelle": "IA et environnement",
            "n": 12
          },
          {
            "libelle": "Bien formuler sa demande",
            "n": 11
          }
        ]
      },
      "droite": {
        "titre": "Autour des élèves",
        "effectif": 31,
        "modalites": [
          {
            "libelle": "Faire utiliser l’IA aux élèves",
            "n": 17
          },
          {
            "libelle": "Repérer, encadrer l’IA des élèves",
            "n": 17
          },
          {
            "libelle": "Corriger des copies avec l’IA",
            "n": 15
          },
          {
            "libelle": "Différencier, adapter",
            "n": 13
          },
          {
            "libelle": "Préparer cours et évaluations",
            "n": 12
          }
        ]
      },
      "note": ""
    },
    {
      "id": "niveau",
      "type": "chiffres",
      "intitule": "Quel niveau vous conviendrait ?",
      "phrase": "Plus de 6 sur 10 veulent approfondir",
      "tuiles": [
        {
          "valeur": 20,
          "libelle": "approfondir : des usages avancés"
        },
        {
          "valeur": 13,
          "libelle": "premiers pas : aller un peu plus loin"
        }
      ],
      "note": "Sur 33 réponses. Ceux qui l’utilisent régulièrement veulent tous approfondir."
    },
    {
      "id": "suite",
      "type": "chiffres",
      "intitule": "Et après le 18 décembre ?",
      "phrase": "Vous êtes nombreux à vouloir continuer",
      "tuiles": [
        {
          "valeur": 24,
          "libelle": "pour une charte de l’IA, ensemble"
        },
        {
          "valeur": 11,
          "libelle": "volontaires pour tester la correction assistée (et 9 peut-être)"
        },
        {
          "valeur": 11,
          "libelle": "prêts à partager une pratique (oui ou peut-être)"
        },
        {
          "valeur": 18,
          "libelle": "pour des échanges courts le midi (oui ou peut-être)"
        }
      ],
      "note": ""
    }
  ]
};

} catch (e) { setTimeout(function () { throw e; }); }
/* contenus/atelier.js */
try {
/* ============================================================
 *  atelier.js — le fond de l'étape « atelier » (window.SEANCE_ATELIER)
 *
 *  Les identifiants (id) des tâches, des rendus et des modèles, et les
 *  prix, sont ceux de la fonction supabase/functions/seance-atelier/
 *  atelier.ts : un essai (atelier_test.ts) vérifie qu'ils se suivent.
 *  « lu », « ecrit » : dollars par million de tokens (prix publics du
 *  15/12/2026), l'unité de la facture et de la base. « euro » : ce que vaut
 *  un dollar en euros, pour tout ce qui s'affiche (1 € = 1,08 $, Banque de
 *  France, 04/12/2026). « environ » : le coût d'une demande ordinaire, en
 *  centimes d'euro (une page lue, une page et demie écrite).
 *  « plafond » : la part de tokens de chacun, réglable en direct dans le
 *  conducteur. Une demande ordinaire en prend environ 4 000, un petit
 *  jeu environ 8 000 : 25 000 laisse passer trois essais, et arrête qui
 *  enverrait trois gros PDF.
 * ============================================================ */
window.SEANCE_ATELIER = {
  titre: 'À vous d’essayer',
  sous: 'En ce moment, dans la salle',
  plafond: 25000,
  euro: 1 / 1.08,

  /* les trois chemins : le point de départ de la tablette, où l'on revient
     toujours, et l'écran avant l'ouverture */
  chemins: [
    { id: 'document', icone: '📄', nom: 'Avec mon document', detail: 'une photo, un PDF, un texte', geste: 'J’essaie' },
    { id: 'idee', icone: '💡', nom: 'À partir d’une idée', detail: 'un texte, ou un petit outil à toucher', geste: 'J’essaie' },
    { id: 'voir', icone: '👀', nom: 'Ce qui est déjà fait', detail: '8 sujets, plusieurs IA à comparer', geste: 'Je regarde' }
  ],
  hub: { phrase: 'Trois chemins. Vous revenez ici quand vous voulez.', retour: 'Les trois chemins', rien: 'Rien n’est envoyé, rien n’est dépensé' },
  galerie: {
    adresse: '../seance/modeles/index.html',
    titre: 'Ce qui est déjà fait',
    mention: 'Tout est déjà fait. Rien n’est envoyé, rien n’est dépensé.'
  },

  /* le mot « token », expliqué partout de la même façon (découpe donnée
     pour l'image : elle change d'un modèle à l'autre) */
  token: { phrase: 'Un token : un petit morceau de mot.', morceaux: ['péda', 'go', 'gie'], prix: 'Écrire coûte 5 fois plus que lire.' },

  regle: 'Aucun nom d’élève, aucune note.',
  // au-dessus du bouton d'envoi ; la durée et ses exceptions : LISEZMOI.md, « Ce qui part, ce qui reste »
  depart: 'Votre texte part chez Anthropic, aux États-Unis, qui l’efface en principe sous 30 jours. Rien de personnel, sur vous non plus.',
  // à l'écran, après « 37 € pour toute la salle. »
  budgetPhrase: 'Quand c’est vide, on s’arrête.',
  vide: 'C’est vide, on s’arrête.',
  bilanTitre: 'Ce que la salle a dépensé',
  verifier: 'Écrit par une IA : à relire avant de s’en servir.',

  documents: [
    { id: 'fable', icone: '🦊', nom: 'Une fable', texte:
      'Le Corbeau et le Renard\n\nMaître Corbeau, sur un arbre perché,\nTenait en son bec un fromage.\nMaître Renard, par l’odeur alléché,\nLui tint à peu près ce langage :\n« Hé ! bonjour, Monsieur du Corbeau.\nQue vous êtes joli ! que vous me semblez beau !\nSans mentir, si votre ramage\nSe rapporte à votre plumage,\nVous êtes le Phénix des hôtes de ces bois. »\nA ces mots le Corbeau ne se sent pas de joie ;\nEt pour montrer sa belle voix,\nIl ouvre un large bec, laisse tomber sa proie.\nLe Renard s’en saisit, et dit : « Mon bon Monsieur,\nApprenez que tout flatteur\nVit aux dépens de celui qui l’écoute :\nCette leçon vaut bien un fromage, sans doute. »\nLe Corbeau, honteux et confus,\nJura, mais un peu tard, qu’on ne l’y prendrait plus.\n\nJean de La Fontaine' },
    { id: 'mot', icone: '🚌', nom: 'Un mot aux familles', texte:
      'Madame, Monsieur,\n\nDans le cadre du projet de classe, une sortie au musée est organisée le jeudi 14 janvier. Le départ se fera en car à 8 h 15 devant l’établissement, retour prévu vers 17 h 30. Les élèves apporteront un pique-nique, une bouteille d’eau, un carnet et un crayon. Les téléphones resteront éteints pendant la visite.\n\nUne participation de 9 euros est demandée. En cas de difficulté, n’hésitez pas à contacter la vie scolaire : des aides existent et la demande reste confidentielle. Le talon d’autorisation est à rendre avant le vendredi 8 janvier. Sans autorisation signée, l’élève sera accueilli en permanence.\n\nCordialement,\nL’équipe éducative' },
    { id: 'eau', icone: '💧', nom: 'Un texte de cours', texte:
      'Le cycle de l’eau\n\nSous l’effet de la chaleur du Soleil, l’eau des océans, des lacs et des rivières s’évapore : elle passe de l’état liquide à l’état gazeux. Les plantes rejettent elles aussi de la vapeur d’eau ; on parle de transpiration. En altitude, l’air est plus froid : la vapeur se condense en fines gouttelettes, qui forment les nuages. Quand ces gouttelettes deviennent trop lourdes, elles tombent : ce sont les précipitations, sous forme de pluie, de neige ou de grêle.\n\nUne partie de cette eau ruisselle jusqu’aux rivières, puis jusqu’à la mer. Une autre s’infiltre dans le sol et alimente les nappes souterraines, parfois pendant des centaines d’années. La quantité totale d’eau sur Terre reste à peu près constante : c’est toujours la même eau qui circule.' }
  ],

  taches: [
    { id: 'simplifier', icone: '🪶', nom: 'Le rendre plus simple', detail: 'pour un élève qui lit avec difficulté' },
    { id: 'niveaux', icone: '🪜', nom: 'Trois niveaux d’aide', detail: 'la même activité pour tous' },
    { id: 'quiz', icone: '❓', nom: 'Un quiz', detail: '6 questions et leur corrigé' },
    { id: 'oral', icone: '💬', nom: 'Des questions à l’oral', detail: 'de la plus simple à la plus ouverte' },
    { id: 'jeu', icone: '🎲', nom: 'Un jeu à toucher', detail: 'une vraie petite page, un peu plus long' },
    { id: 'libre', icone: '✍️', nom: 'Autre chose', detail: 'dites quoi avec vos mots' }
  ],

  /* le chemin « une idée » : ce qu'on reçoit */
  rendus: [
    { id: 'idee', icone: '📝', nom: 'Un texte', detail: 'une activité, un message, un plan' },
    { id: 'idee-jeu', icone: '🎲', nom: 'Une page à toucher', detail: 'un petit outil, un peu plus long' }
  ],
  amorces: [
    'Un jeu pour apprendre les verbes irréguliers en anglais, par équipes.',
    'Une enquête en quatre indices pour faire découvrir une œuvre d’art.',
    'Un message chaleureux aux familles pour annoncer la journée portes ouvertes.'
  ],

  modeles: [
    { id: 'haiku', nom: 'Haiku', mot: 'le plus rapide', environ: '0,2', lu: 0.1, ecrit: 0.5 },
    { id: 'sonnet', nom: 'Sonnet', mot: 'l’équilibré', environ: '3', lu: 2, ecrit: 10 },
    { id: 'opus', nom: 'Opus', mot: 'celui avec qui je travaille', environ: '6', lu: 4, ecrit: 20 },
    { id: 'fable', nom: 'Fable', mot: 'le plus puissant', environ: '11', lu: 8, ecrit: 40 }
  ],
  modeleChoisi: 'opus',

  /* l'électricité, à l'écran : wattheures par token écrit, du plus bas au plus
     haut des trois études citées par la carte « Data center » (60 à 300 Wh pour
     100 000 tokens écrits). Anthropic ne publie rien : une fourchette, pas une mesure. */
  energie: { bas: 0.0006, haut: 0.003, phrase: 'd’électricité, selon les études' },

  /* quand la part de chacun est prise (essais ou tokens) */
  merci: { titre: 'C’est tout pour vous, merci !', phrase: 'On laisse la place aux autres. Les exemples, eux, sont sans limite.',
    ferme: 'L’atelier est terminé, merci !', fermePhrase: 'Vos réponses restent ici tant que cette page est ouverte, même à l’étape suivante. Les exemples aussi.' },

  /* hors de l'atelier : le bouton de la barre du haut, et sa fenêtre */
  relire: { bouton: 'Relire mes réponses', titre: 'Vos réponses', garde: 'Gardées dans cette page seulement. Copiez ce que vous voulez garder.' },

  /* ce que la tablette dit quand ça ne passe pas */
  refus: {
    FERME: 'L’atelier est fermé pour le moment.',
    ETAPE: 'La séance est passée à la suite : l’atelier est fermé.',
    BUDGET: 'Il ne reste plus assez dans le budget de la salle. Essayez un modèle plus léger, ou regardez les exemples.',
    ESSAIS: 'Vous avez utilisé tous vos essais.',
    JETONS: 'Il ne vous reste plus assez de tokens pour cette demande.',
    JETONS_DOC: 'Ce document est trop long pour les tokens qu’il vous reste. Essayez avec une page.',
    ENCOURS: 'Votre demande précédente n’est pas terminée.',
    INCONNU: 'Votre tablette n’est pas encore reconnue. Rechargez la page.',
    FILE: 'Beaucoup de demandes en même temps. On réessaie tout seul…',
    FILE_FIN: 'Toujours beaucoup de demandes. Réessayez dans une minute.',
    TROP_LONG: 'Document trop long : gardez une ou deux pages.',
    TROP_LOURD: 'Fichier trop lourd : une photo ou un PDF de 3 Mo au plus.',
    ILLISIBLE: 'Claude n’arrive pas à lire ce fichier.',
    FICHIER: 'Ce type de fichier ne passe pas : une photo ou un PDF.',
    DEMANDE: 'Dites en quelques mots ce que vous voulez.',
    IDEE: 'Dites votre idée en une phrase.',
    VIDE: 'Il manque le document.',
    REFUS: 'Claude a refusé cette demande.',
    PAS_PRET: 'L’atelier n’est pas encore branché.',
    RESEAU: 'Le réseau a coupé. Vous pouvez recommencer.',
    CLAUDE: 'Claude ne répond pas. Cet essai ne compte pas.',
    COUPURE: 'La réponse s’est interrompue. Cet essai compte.',
    ARRET: 'Arrêté. Cet essai compte.'
  },

  /* sans la base (répétition sur un seul ordinateur) : un texte d'exemple,
     annoncé comme tel ; aucune IA n'est appelée */
  repetition: {
    mention: 'Répétition : texte d’exemple, aucune IA n’a été appelée.',
    texte: '## Exemple de réponse\n\nIci s’affichera ce que l’IA écrit à partir de **votre** document ou de **votre** idée, au fil de l’eau.\n\n- Une phrase courte par idée.\n- Les mots importants, gardés et expliqués.\n- Rien qui ne soit dans le document.\n\n## Et après ?\n\nOn relit, on corrige, on garde ce qui est bon. Puis on refait avec un autre modèle pour comparer.',
    page: '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Exemple</title><style>body{font:20px system-ui;margin:24px;color:#2A3058}button{font:inherit;min-height:56px;margin:8px 8px 8px 0;padding:0 24px;border-radius:14px;border:2px solid #038C75;background:#fff}button.ok{background:#038C75;color:#fff}button.non{background:#f6d5d8;border-color:#D2555E}</style></head><body><h1>Exemple de jeu</h1><p>Que fait l’eau quand elle chauffe ?</p><div><button>Elle gèle</button><button data-v="1">Elle s’évapore</button><button>Elle disparaît</button></div><p id="r" role="status"></p><script>document.querySelectorAll("button").forEach(function(b){b.onclick=function(){var ok=b.dataset.v;b.className=ok?"ok":"non";document.getElementById("r").textContent=ok?"Oui : elle devient vapeur.":"Pas tout à fait. Essayez encore."}})</script></body></html>'
  }
};

} catch (e) { setTimeout(function () { throw e; }); }
/* contenus/suite.js */
try {
/* ============================================================
 *  suite.js — « La suite, ensemble » (window.SEANCE_SUITE)
 *  Lu par l'étape « suite » de la séance et par la page ensemble.html
 *  (qui ne se sert que de « rendezvous »).
 *
 *  D'après ce que Loïc a dit le 15/12/2026 : des
 *  rendez-vous (projets par équipe, charte de l'IA, partages de
 *  pratiques, retours d'expérience, tests d'outils, propositions de
 *  tous), et leur format : quand, combien de temps, à combien.
 *  Les id servent de clés de réponse : ne pas les changer après la séance.
 * ============================================================ */
window.SEANCE_SUITE = {
  titre: 'La suite, ensemble',
  question: 'Vous viendriez pour quoi ?',
  consigne: 'Touchez tout ce qui vous va.',
  merci: 'C’est noté ✓',
  rendezvous: [
    { id: 'projet', icone: '🛠️', nom: 'Un projet d’équipe', detail: 'Vous avez l’idée, on la construit.' },
    { id: 'pratiques', icone: '🤝', nom: 'Partager ses pratiques', detail: 'Chacun montre un usage.' },
    { id: 'tests', icone: '🧪', nom: 'Tester un outil', detail: 'On essaie, on en dit du bien et du mal.' },
    { id: 'retours', icone: '🔁', nom: 'Raconter un essai', detail: 'Ce qui a marché, ce qui reste à peaufiner.' },
    { id: 'charte', icone: '📜', nom: 'Écrire notre charte', detail: 'Nos règles à nous, pour l’IA.' },
    { id: 'autre', icone: '💡', nom: 'Votre proposition', detail: 'Vous proposez, j’organise.' }
  ],
  /* le format : réponse « format » = { quand: [id…], duree: [id…], comment: [id…] } */
  formats: [
    { id: 'quand', titre: 'Quand ?', choix: [
      { id: 'midi', icone: '🕛', nom: 'Le midi' },
      { id: 'soir', icone: '🌙', nom: 'Le soir' },
      { id: 'aprem', icone: '🌤️', nom: 'Une après-midi' }
    ] },
    { id: 'duree', titre: 'Combien de temps ?', choix: [
      { id: 'court', icone: '⚡', nom: '15 à 20 min' },
      { id: 'heure', icone: '⏰', nom: '1 heure' },
      { id: 'plus', icone: '⏳', nom: 'Plus' }
    ] },
    { id: 'comment', titre: 'À combien ?', choix: [
      { id: 'groupe', icone: '👥', nom: 'En petit groupe' },
      { id: 'seul', icone: '👤', nom: 'En individuel' }
    ] }
  ],
  /* les deux états de l'écran : les questions, puis les réponses */
  temps: ['L’enquête', 'Les réponses'],
  idee: 'J’ai déjà une idée',
  phrase: 'Je peux aussi juste animer, et écouter.',
  reste: {
    titre: 'Cette page reste',
    lien: 'La page qui reste',              // le bouton de la tablette
    question: 'Qu’aimeriez-vous y trouver ?',            // réponse « page »
    questionCourte: 'Sur la page qui reste ?',           // la même, sur la tablette
    points: [
      { id: 'rdv', icone: '📅', texte: 'Les rendez-vous' },
      { id: 'cr', icone: '📝', texte: 'Les comptes rendus' },
      { id: 'trouvailles', icone: '🔎', texte: 'Les découvertes' },
      { id: 'demandes', icone: '✉️', texte: 'Vos demandes' }
    ],
    chemin: '../ensemble.html'             // depuis formation/seance/
  }
};

} catch (e) { setTimeout(function () { throw e; }); }
/* ../donnees/quelle-ia.js */
try {
/* « Quelle IA pour quoi ? » : le comparatif, en un seul endroit.
 * Lu par la page quelle-ia.html (rendu : assets/quelle-ia.js) et, pendant
 * la balade, par la projection (seance/etapes/comparer.js).
 *
 * intro, avis, moi : ce que Loïc en dit (ses mots du 15/12, resserrés).
 * Les faits (âge, entraînement, images, données) ont été lus le 15/12/2026
 * sur les pages officielles listées dans « sources » ; ils changent vite :
 * les relire avant de les redire plus tard, et changer la date « lu ».
 */
window.FORMATION_QUELLE_IA = {
  lu: '15 décembre 2026',
  titre: 'Quelle IA pour quoi ?',

  /* en tête de page : ce qui compte avant de choisir */
  intro: {
    phrase: 'La question n’est pas laquelle est la plus performante. C’est ce qu’on va en faire.',
    points: [
      { icone: '🤝', titre: 'Plusieurs mènent loin', texte: 'À haut niveau, pour mon usage, je ne vois pas la différence.' },
      { icone: '🙂', titre: 'Un choix personnel', texte: 'Voici le mien. Le vôtre peut être différent.' }
    ]
  },

  /* un besoin, un outil */
  besoins: [
    { icone: '🧩', besoin: 'Fabriquer un exercice, une page', outil: 'Claude', id: 'claude', sous: 'et tout ce que je vous montre' },
    { icone: '🎨', besoin: 'Créer une image', outil: 'ChatGPT', id: 'chatgpt', sous: 'avec ChatGPT Images, un modèle à part' },
    { icone: '📚', besoin: 'Réviser ses cours', outil: 'NotebookLM', id: 'notebook', sous: 'devenu Gemini Notebook' },
    { icone: '🖼️', besoin: 'Mettre en page', outil: 'Canva', id: 'canva', sous: 'affiches, diaporamas, visuels' },
    { icone: '🗺️', besoin: 'Rester en Europe', outil: 'Vibe (ex-Le Chat)', id: 'mistral', sous: 'de Mistral, entreprise française' },
    { icone: '🔒', besoin: 'Parler d’un élève', outil: 'Aucune', id: '', sous: 'jamais un nom, jamais une copie signée' }
  ],

  /* pourquoi lui utilise Claude : pour, contre */
  avis: {
    titre: 'Pourquoi j’utilise Claude',
    moiTitre: 'Ce qui me convainc',
    moi: ['La protection de la jeunesse : pas de compte avant 18 ans.', 'Il est plus factuel, dans sa façon de répondre.', 'Il comprend souvent ce que j’ai en tête.', 'Un feeling, à force d’échanger.', 'Une profusion d’idées, qui m’interroge.'],
    reservesTitre: 'Mes réserves',
    reserves: ['Une entreprise aux États-Unis.', 'Une course effrénée, alors qu’elle dit vouloir freiner.', 'J’ai bien moins utilisé les autres : je ne suis pas un spécialiste.'],
    chute: 'Aucune ne dispense de vérifier.'
  },

  outils: [
    { id: 'claude', icone: '✳️', nom: 'Claude', societe: 'Anthropic, États-Unis',
      moi: 'Mon outil de tous les jours. Il a écrit le code de tout ce que vous voyez.',
      fort: 'Fabriquer une page, un exercice interactif, reprendre un long document.',
      limite: 'Pas d’images : des schémas et des pages. Le compte gratuit a des quotas.',
      age: '18 ans. Donc pas pour nos élèves.',
      entrainement: 'Vos échanges peuvent servir à l’entraîner. À refuser : Paramètres, Confidentialité.' },
    { id: 'chatgpt', icone: '💬', nom: 'ChatGPT', societe: 'OpenAI, États-Unis',
      moi: 'Je l’ai bien moins utilisé que Claude. Il sait créer des images.',
      fort: 'Les images : c’est ChatGPT Images 2.6, un modèle distinct de celui qui écrit.',
      limite: 'Publicité dans les comptes gratuits en France depuis août 2026.',
      age: '13 ans, avec accord parental avant 18 ans.',
      entrainement: 'Vos échanges peuvent servir à l’entraîner. À refuser : Paramètres, Gestion des données.' },
    { id: 'notebook', icone: '📚', nom: 'NotebookLM', devenu: 'Gemini Notebook', societe: 'Google, États-Unis',
      moi: 'Mon préféré à conseiller aux élèves, pour réviser. Moi, je ne l’utilise pas.',
      fort: 'Il répond à partir de vos documents, et montre le passage.',
      limite: 'Il ne connaît que ce que vous lui donnez.',
      age: 'Compte Google : 15 ans en France.',
      entrainement: 'Vos documents ne l’entraînent pas, sauf si vous envoyez un avis.' },
    { id: 'canva', icone: '🖼️', nom: 'Canva', societe: 'Canva, Australie',
      moi: 'Très pratique pour créer un visuel. Je l’anime ensuite avec Claude.',
      fort: 'La mise en page : affiche, diaporama, infographie.',
      limite: 'Ce n’est pas un outil pour chercher ou vérifier.',
      age: '13 ans ; Canva Éducation passe par l’établissement.',
      entrainement: '' },
    { id: 'mistral', icone: '🗺️', nom: 'Le Chat', devenu: 'Vibe', societe: 'Mistral, France',
      moi: 'J’aimerais l’utiliser, pour la souveraineté. J’ai seulement essayé un petit modèle, sur mon ordinateur.',
      fort: 'Société française, données en Europe par défaut.',
      limite: 'Des transferts hors d’Europe restent possibles.',
      age: '13 ans, avec accord parental.',
      entrainement: 'Vos échanges peuvent servir à l’entraîner. À refuser dans les réglages de confidentialité.' },
    { id: 'gemini', icone: '✨', nom: 'Gemini', societe: 'Google, États-Unis',
      moi: 'Je ne l’ai pas utilisé.',
      fort: '',
      limite: 'Des échanges peuvent être relus par des personnes, selon vos réglages.',
      age: 'Compte Google : 15 ans en France.',
      entrainement: 'À refuser dans le réglage « Historique ».' },
    { id: 'copilot', icone: '🪟', nom: 'Copilot', societe: 'Microsoft, États-Unis',
      moi: 'Essayé pour organiser mon travail. Pas assez longtemps, pas convaincu : je peux me tromper.',
      fort: 'Il est déjà là, dans Word, Excel et Teams.',
      limite: 'Les règles changent selon le compte : personnel ou établissement.',
      age: '',
      entrainement: '' }
  ],

  regles: {
    titre: 'Avant de commencer',
    liste: [
      { icone: '🌍', texte: 'N’y mettre que ce qui pourrait être public.' },
      { icone: '🚫', texte: 'Aucun nom, aucune copie signée, aucun bulletin.' },
      { icone: '⚙️', texte: 'Refuser l’entraînement dans les réglages.' },
      { icone: '🧒', texte: 'On ne demande jamais à un élève de créer un compte.' },
      { icone: '🔎', texte: 'Vérifier avant de s’en servir.' }
    ],
    source: 'Cadre d’usage de l’IA en éducation, ministère, juin 2025.'
  },

  sources: [
    { t: 'Claude : conditions (18 ans)', u: 'https://www.anthropic.com/legal/consumer-terms' },
    { t: 'ChatGPT : publicité en Europe', u: 'https://openai.com/fr-FR/index/chatgpt-ads-expands-across-europe' },
    { t: 'ChatGPT : notes de version (Images 2.6)', u: 'https://help.openai.com/en/articles/6825453-chatgpt-release-notes' },
    { t: 'NotebookLM devient Gemini Notebook', u: 'https://blog.google/innovation-and-ai/products/gemini-notebook/notebooklm-gemini-notebook' },
    { t: 'Google : âge du compte', u: 'https://support.google.com/accounts/answer/1350409?hl=fr' },
    { t: 'Le Chat devient Vibe', u: 'https://help.mistral.ai/en/articles/682992-le-chat-is-now-vibe' },
    { t: 'Mistral : où sont les données', u: 'https://help.mistral.ai/en/articles/347629-where-do-you-store-my-data-or-my-organization-s-data' },
    { t: 'Cadre d’usage du ministère (PDF)', u: 'documents/cadre-usage-ia-education-juin-2025.pdf' }
  ]
};

} catch (e) { setTimeout(function () { throw e; }); }
/* ../donnees/profils.js */
try {
/* ============================================================
 *  profils.js — le petit questionnaire de la balade (séance du
 *  18/12) et la règle qui en tire une proximité par fiche.
 *
 *  Chargé par les pages de la séance (tablette, projection) et
 *  par le hub (decouvrir.html). Ne dépend de rien.
 *
 *  Un profil = une lettre, une à quatre lettres, un chiffre (ex. « la2 »,
 *  « lde2 » pour deux besoins ; l'ordre est celui des touches) :
 *    1. qui      c l p b v a
 *    2. besoin   une lettre par porte de cadre.json (sauf « coulisses »), jusqu'à MAX_BESOINS
 *    3. ia       0 1 2 3
 *  Il voyage dans l'adresse (decouvrir.html?profil=la2) et dans
 *  sessionStorage['formation.profil'] : rien d'identifiant.
 * ============================================================ */
(function (global) {
  'use strict';

  var QUESTIONS = [
    { id: 'qui', titre: 'Vous êtes…', choix: [
      { code: 'l', icone: '🎓', libelle: 'Enseignant en lycée',      poles: { '2nde': 2, '1re': 2, 'tle': 2, 'equipes': 1 } },
      { code: 'p', icone: '🛠️', libelle: 'Enseignant en lycée pro',  poles: { 'cfa': 2, '2nde': 1, 'equipes': 1 } },
      { code: 'b', icone: '🏭', libelle: 'En CFA ou en BTS',         poles: { 'cfa': 3, 'equipes': 1 } },
      { code: 'c', icone: '🏫', libelle: 'Enseignant en collège',    poles: { '2nde': 1, 'equipes': 1 } },
      { code: 'v', icone: '🧭', libelle: 'À la vie scolaire',        poles: { 'vie-scolaire': 3, 'equipes': 1 } },
      { code: 'a', icone: '✨', libelle: 'Autre',                    poles: { 'equipes': 1 } }
    ] },
    { id: 'besoin', titre: 'Ce qui vous ferait le plus de bien', plusieurs: true, choix: [
      { code: 'a', icone: '🎬', libelle: 'Faire réagir la classe',      porte: 'animer' },
      { code: 'c', icone: '✍️', libelle: 'Mieux corriger',              porte: 'corriger' },
      { code: 's', icone: '🧭', libelle: 'Voir où en est chacun',       porte: 'suivre' },
      { code: 'd', icone: '🧩', libelle: 'Différencier',                porte: 'adapter' },
      { code: 'm', icone: '🤝', libelle: 'Faire réviser',               porte: 'accompagner' },
      { code: 'j', icone: '🎲', libelle: 'Jouer pour apprendre',        porte: 'ludifier' },
      { code: 'q', icone: '👥', libelle: 'Travailler en équipe',        porte: 'cocreer' },
      { code: 'e', icone: '📚', libelle: 'Créer un cours en ligne',     porte: 'enseigner' },
      { code: 'x', icone: '🧪', libelle: 'Manipuler, simuler',          porte: 'experimenter' }
    ] },
    { id: 'ia', titre: 'L’IA et vous', choix: [
      { code: '0', icone: '🌱', libelle: 'Jamais essayé' },
      { code: '1', icone: '👀', libelle: 'Curieux' },
      { code: '2', icone: '🙂', libelle: 'Un peu' },
      { code: '3', icone: '🚀', libelle: 'Beaucoup' }
    ] }
  ];

  var CLE = 'formation.profil', MAX_BESOINS = 4;

  function choix(q, code) {
    var l = QUESTIONS[q].choix;
    for (var i = 0; i < l.length; i++) if (l[i].code === code) return l[i];
    return null;
  }

  /* 'lde2' → { qui, besoins: [d, e], besoin, ia } (les objets de choix), ou
     null ; « besoin » réunit les libellés, pour les écrans qui n'en lisent qu'un */
  function decoder(code) {
    code = String(code || '').trim().toLowerCase();
    var m = code.match(/^([a-z])([a-z]{1,4})([0-9])$/); if (!m) return null;
    var q = choix(0, m[1]), i = choix(2, m[3]), vus = {}, bs = [];
    for (var k = 0; k < m[2].length; k++) {
      var b = choix(1, m[2][k]); if (!b) return null;
      if (!vus[b.code]) { vus[b.code] = 1; bs.push(b); }
    }
    if (!q || !i) return null;
    return { code: code, qui: q, besoins: bs, ia: i,
      besoin: bs.length === 1 ? bs[0] : { code: m[2], porte: bs[0].porte, icone: bs.map(function (x) { return x.icone; }).join(' '), libelle: bs.map(function (x) { return x.libelle; }).join(' + ') } };
  }
  function coder(qui, besoin, ia) {
    var c = String(qui || '') + (Array.isArray(besoin) ? besoin.slice(0, MAX_BESOINS).join('') : String(besoin || '')) + String(ia == null ? '' : ia);
    return decoder(c) ? c : null;
  }
  /* les besoins du profil auxquels une fiche répond */
  function criteres(p, f) {
    return (p && p.besoins || []).filter(function (b) { return (f && f.portes || []).indexOf(b.porte) >= 0; });
  }

  /* La règle :
     - la porte choisie : 4 si c'est la porte principale de la fiche, 3 si elle en est une autre ;
       plusieurs besoins : la meilleure des portes, et +2 par autre besoin couvert ;
     - le public : le meilleur poids de pôle de la fiche (0 à 3) ;
     - l'IA : peu ou pas d'usage → +1 aux fiches avec une démo à manipuler ;
       beaucoup → +1 aux coulisses ;
     - un coup de cœur de Loïc départage : +0,5. */
  function score(p, f, cdc) {
    if (!p || !f) return 0;
    var s = 0, portes = f.portes || [], poles = f.poles || [];
    var oui = criteres(p, f);
    if (oui.length) s += (oui.some(function (b) { return portes[0] === b.porte; }) ? 4 : 3) + 2 * (oui.length - 1);
    var best = 0;
    for (var i = 0; i < poles.length; i++) best = Math.max(best, p.qui.poles[poles[i]] || 0);
    s += best;
    var t = (f.demo && f.demo.type) || 'aucune';
    if ((p.ia.code === '0' || p.ia.code === '1') && t !== 'aucune' && !(f.demo && f.demo.absente)) s += 1;
    if (p.ia.code === '3' && portes.indexOf('coulisses') >= 0) s += 1;
    if (cdc && cdc[f.id]) s += 0.5;
    return s;
  }

  function coupsDeCoeur() {
    var m = {};
    (global.FORMATION_COUPS_DE_COEUR || []).forEach(function (c) { if (c && c.id) m[String(c.id)] = c; });
    return m;
  }

  /* Les fiches triées par proximité, chacune avec son niveau :
     3 = « Pour vous » (les 5 premières), 2 = proche (les 6 suivantes),
     1 = un peu (le reste, score d'au moins 2), 0 = rien. */
  function classer(p, fiches) {
    var cdc = coupsDeCoeur();
    var l = (fiches || []).map(function (f, i) { return { f: f, s: score(p, f, cdc), i: i }; });
    l.sort(function (a, b) { return (b.s - a.s) || (a.i - b.i); });
    return l.map(function (x, rang) {
      var n = 0;
      if (x.s >= 3) n = rang < 5 ? 3 : rang < 11 ? 2 : 1;
      else if (x.s >= 2) n = rang < 11 ? 2 : 1;
      return { id: x.f.id, fiche: x.f, score: x.s, niveau: n };
    });
  }
  function niveaux(p, fiches) {
    var m = {};
    classer(p, fiches).forEach(function (x) { m[x.id] = x.niveau; });
    return m;
  }
  /* les n premières à voir ; avec plusieurs besoins, chacun a au moins la sienne */
  function balade(p, fiches, n) {
    n = n || 5;
    var tri = classer(p, fiches).filter(function (x) { return x.niveau > 0; }), l = tri.slice(0, n).map(function (x) { return x.fiche; });
    if (!p.besoins || p.besoins.length < 2) return l;
    p.besoins.slice(0, n).forEach(function (b) {
      function va(f) { return (f.portes || []).indexOf(b.porte) >= 0; }
      if (l.some(va)) return;
      var f = tri.map(function (x) { return x.fiche; }).filter(va)[0]; if (!f) return;
      for (var i = l.length - 1; i > 0; i--) {     // la place de la dernière qui ne prive aucun autre besoin
        var sans = l.slice(0, i).concat(l.slice(i + 1));
        if (criteres(p, l[i]).every(function (c) { return sans.some(function (g) { return (g.portes || []).indexOf(c.porte) >= 0; }); })) { l = sans.concat(f); return; }
      }
    });
    return l;
  }

  /* sessionStorage : le profil suit le collègue d'une page à l'autre de l'onglet */
  function lire() {
    try { return decoder(global.sessionStorage.getItem(CLE)); } catch (e) { return null; }
  }
  function garder(code) {
    try { if (code) global.sessionStorage.setItem(CLE, code); else global.sessionStorage.removeItem(CLE); } catch (e) {}
  }
  function resume(p) {
    return p ? p.qui.libelle + ' · ' + p.besoin.libelle + ' · IA : ' + p.ia.libelle.toLowerCase() : '';
  }

  global.FORMATION_PROFILS = {
    questions: QUESTIONS, cle: CLE, MAX_BESOINS: MAX_BESOINS, criteres: criteres,
    coder: coder, decoder: decoder, score: score, classer: classer,
    niveaux: niveaux, balade: balade, lire: lire, garder: garder, resume: resume
  };
})(window);

} catch (e) { setTimeout(function () { throw e; }); }
/* ../donnees/coups-de-coeur.js */
try {
/* ============================================================
 *  coups-de-coeur.js — les réalisations que Loïc a le mieux aimé
 *  faire, en doré dans le hub et sur la projection de la balade.
 *
 *  LE CHOIX ET L'ORDRE APPARTIENNENT À LOÏC (17/12/2026). Aucune
 *  phrase : le titre de la fiche et l'étoile suffisent.
 * ============================================================ */
window.FORMATION_COUPS_DE_COEUR = [
  { id: '21' },
  { id: '17' },
  { id: '43' },
  { id: '11' },
  { id: '37' },
  { id: '26' }
];

} catch (e) { setTimeout(function () { throw e; }); }
/* ../../assets/js/vendor/qrcode-generator-1.4.4.js */
try {
//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------

var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(row * cellSize, col * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

// multibyte support
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        // surrogate pair
        else {
          i++;
          // UTF-16 encodes 0x10000-0x10FFFF by
          // subtracting 0x10000 and splitting the
          // 20 bits of 0x0-0xFFFFF into two halves
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();

(function (factory) {
  if (typeof define === 'function' && define.amd) {
      define([], factory);
  } else if (typeof exports === 'object') {
      module.exports = factory();
  }
}(function () {
    return qrcode;
}));

} catch (e) { setTimeout(function () { throw e; }); }
/* ../donnees/exemples.js */
try {
/* ============================================================
 *  exemples.js — la relecture avant la séance : « les fiches sont en
 *  travaux, en voici quelques-unes ».
 *
 *  Ne fait RIEN sans ?relecture=1 dans l'adresse. Avec lui, la séance et
 *  le hub ne proposent que les fiches de la liste EXEMPLES, et disent
 *  partout que les autres sont en travaux. La séance transmet le paramètre
 *  à ses pages (Seance.parametresCommuns) et au hub (etapes/balade.js) ;
 *  le hub le garde dans l'onglet (sessionStorage), ?relecture=0 l'oublie.
 *
 *  Chargé avant assets/formation.js (hub) et seance/assets/seance.js.
 *  window.FORMATION_RELECTURE = null, ou { exemples, message, trier(D) }.
 * ============================================================ */
(function (w) {
  'use strict';
  var EXEMPLES = ['01', '21', '26', '29', '33', '39'];
  var CLE = 'formation.relecture', oui = false;
  var v = new URLSearchParams(w.location.search).get('relecture');
  var seance = /\/seance\/[^/]*$/.test(w.location.pathname);
  try {
    if (v === '1') { oui = true; if (!seance) w.sessionStorage.setItem(CLE, '1'); }
    else if (v !== null) w.sessionStorage.removeItem(CLE);
    else oui = !seance && w.sessionStorage.getItem(CLE) === '1';
  } catch (e) { oui = v === '1'; }
  w.FORMATION_RELECTURE = !oui ? null : {
    exemples: EXEMPLES,
    message: 'Les fiches sont en travaux. En voici ' + EXEMPLES.length + ', pour vous faire une idée : les autres arrivent.',
    /* ne garde que les exemples ; « total » se souvient du vrai nombre */
    trier: function (D) {
      if (!D || D.total) return D;
      D.total = D.fiches.length;
      D.fiches = D.fiches.filter(function (f) { return EXEMPLES.indexOf(f.id) >= 0; });
      return D;
    }
  };
})(window);

} catch (e) { setTimeout(function () { throw e; }); }
/* assets/seance.js */
try {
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

} catch (e) { setTimeout(function () { throw e; }); }
/* assets/seance-supabase.js */
try {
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

} catch (e) { setTimeout(function () { throw e; }); }
/* assets/traces.js */
try {
/* ============================================================
 *  assets/traces.js — les traces ANONYMES de la tablette
 *  (séance du 18/12 ; agent « engagement »).
 *
 *  Chargé par les trois pages de la séance ; n'agit que sur la
 *  tablette (participer.html). Compte, sur la tablette :
 *    - le temps passé (depuis la première ouverture de l'onglet) ;
 *    - le temps où la page était cachée, et le nombre de sorties
 *      (pendant Diapason et la balade, on sort « à ma demande » :
 *      compté à part, dans « ailleurs ») ;
 *    - le temps actif et inactif (inactif : aucun geste pendant 30 s) ;
 *    - le nombre de touches et de frappes (le NOMBRE seulement) ;
 *    - les étapes vues, celles où l'on a répondu, le nombre de réponses.
 *  Rien d'autre : aucun texte saisi, aucun historique fin, aucun nom.
 *
 *  Un résumé part régulièrement par Seance.repondre('traces', 'resume', {…})
 *  — toutes les 20 s en local, 60 s avec la base (?base=1 ou
 *  SEANCE_CONFIG.transport === 'supabase') — et aussitôt quand la
 *  page se cache ou quand l'étape « stats » commence.
 *  Repli si le noyau n'a pas Seance.repondre : le message part sur le
 *  BroadcastChannel local, comme une réponse ordinaire.
 *
 *  Expose window.SeanceTraces = { resume(), envoyer() } : l'étape
 *  « stats » s'en sert pour « Vos chiffres ».
 *
 *  Pose aussi sessionStorage['formation.seance.pont'] = { salle, p, base, t } :
 *  seance-pont.js (pages du hub) y retrouve la séance de la tablette.
 *
 *  Stockage : sessionStorage['formation.seance.<salle>.traces'] (l'onglet
 *  seulement : les compteurs survivent à un rechargement).
 *  Le texte de l'accueil (« Cette page compte votre temps et vos clics,
 *  sans votre nom ») : CONTRAT.md § 6.
 * ============================================================ */
(function (global) {
  'use strict';
  var S = global.Seance;
  if (!S) return;

  var INACTIF_MS = 30000;          // sans geste pendant 30 s : inactif
  var PERIODE_LOCALE = 20000;      // résumé toutes les 20 s en local
  var PERIODE_BASE = 60000;        // … et toutes les 60 s avec la base
  var TYPES_AILLEURS = { balade: 1 }; // sortir y est demandé (le quiz, lui, se joue dans la page)
  var EXCLUES = { traces: 1, idees: 1, reactions: 1 };          // pas des « activités »

  function lire(stock, cle, defaut) {
    try { var t = stock.getItem(cle); return t ? JSON.parse(t) : defaut; } catch (e) { return defaut; }
  }
  function ecrire(stock, cle, v) {
    try { stock.setItem(cle, JSON.stringify(v)); } catch (e) { /* plein ou refusé */ }
  }
  function modeBase() {
    try {
      if (new URLSearchParams(location.search).get('base') === '1') return true;
      var c = global.SEANCE_CONFIG;
      return !!(c && c.transport === 'supabase');
    } catch (e) { return false; }
  }

  /* une réponse hors de l'étape courante (noyau v2, sinon repli local) */
  var canalRepli = null;
  function repondreHors(etapeId, cle, v) {
    if (typeof S.repondre === 'function') { try { S.repondre(etapeId, cle, v); return; } catch (e) { /* repli */ } }
    try {
      if (!canalRepli) canalRepli = new BroadcastChannel('formation-seance-' + S.salle);
      canalRepli.postMessage({ k: 'rep', etape: etapeId, cle: cle, p: S.moi, v: v, t: Date.now() });
    } catch (e) { /* pas de canal : tant pis */ }
  }

  function vide() {
    return {
      v: 1, debut: Date.now(), tic: Date.now(), absent: null, absentType: '',
      actif: 0, inactif: 0, cache: 0, ailleurs: 0, sorties: 0, prevues: 0, plusLongue: 0,
      touches: 0, frappes: 0, reponses: 0, etapes: {}, vues: {}, parEtape: {}
    };
  }

  function lancer() {
    if (S.role !== 'participer') return;
    var CLE = 'formation.seance.' + S.salle + '.traces';
    var CLE_MES = 'formation.seance.' + S.salle + '.mes';
    var base = modeBase();
    var st = lire(sessionStorage, CLE, null);
    if (!st || st.v !== 1) st = vide();
    var dernierGeste = Date.now();
    var parSurReponse = typeof S.surReponse === 'function';

    /* pour seance-pont.js (pages du hub, même onglet ou onglet ouvert d'ici) */
    ecrire(sessionStorage, 'formation.seance.pont', { salle: S.salle, p: S.moi, base: base, t: Date.now() });

    function etapeCourante() {
      try { return S.etapeCourante ? S.etapeCourante() : null; } catch (e) { return null; }
    }
    function typeCourant() { var e = etapeCourante(); return e ? e.type || '' : ''; }
    function idCourant() { var e = etapeCourante(); return e ? e.id : ''; }
    function sauver() { ecrire(sessionStorage, CLE, st); }

    /* ---- absences : la page se cache (autre appli, autre onglet, écran verrouillé) ---- */
    function partir(maintenant) {
      if (st.absent) return;
      st.absent = maintenant || Date.now();
      var type = typeCourant(), id = idCourant();
      st.absentType = TYPES_AILLEURS[type] ? 'ailleurs' : 'cache';
      if (st.absentType === 'ailleurs') st.prevues++;
      else {
        st.sorties++;
        if (id) { var pe = st.parEtape[id] || (st.parEtape[id] = { c: 0, s: 0 }); pe.s++; }
      }
      st.absentEtape = id;
      sauver();
    }
    function revenir(maintenant) {
      if (!st.absent) return;
      var d = Math.max(0, Math.round(((maintenant || Date.now()) - st.absent) / 1000));
      if (st.absentType === 'ailleurs') st.ailleurs += d;
      else {
        st.cache += d;
        if (d > st.plusLongue) st.plusLongue = d;
        var id = st.absentEtape;
        if (id) { var pe = st.parEtape[id] || (st.parEtape[id] = { c: 0, s: 0 }); pe.c += d; }
      }
      st.absent = null; st.absentType = ''; st.absentEtape = '';
      st.tic = Date.now();
      sauver();
    }

    /* au chargement : une absence restée ouverte (onglet rechargé, page quittée) se referme */
    if (st.absent && !document.hidden) revenir(Date.now());
    st.tic = Date.now();

    /* ---- la seconde qui passe : actif ou inactif, quand la page est visible ---- */
    function tic() {
      var n = Date.now();
      if (document.hidden) { if (!st.absent) partir(n); st.tic = n; return; }
      if (st.absent) revenir(n);
      var dt = Math.min(2000, Math.max(0, n - st.tic)) / 1000;
      st.tic = n;
      if (n - dernierGeste < INACTIF_MS) st.actif += dt; else st.inactif += dt;
      var id = idCourant();
      if (id) st.vues[id] = 1;
      if (!parSurReponse) lireMes();
      sauver();
    }

    /* ---- gestes : on compte, on ne garde rien d'autre ---- */
    function geste() { dernierGeste = Date.now(); }
    document.addEventListener('pointerdown', function () { st.touches++; geste(); }, { passive: true, capture: true });
    document.addEventListener('keydown', function () { st.frappes++; geste(); }, { passive: true, capture: true });
    ['scroll', 'wheel', 'touchmove'].forEach(function (t) {
      document.addEventListener(t, geste, { passive: true, capture: true });
    });

    /* ---- réponses ---- */
    function lireMes() {
      var mes = lire(sessionStorage, CLE_MES, {}), n = 0;
      Object.keys(mes || {}).forEach(function (eid) {
        if (EXCLUES[eid]) return;
        var k = Object.keys(mes[eid] || {}).length;
        if (k) { st.etapes[eid] = 1; n += k; }
      });
      if (n > st.reponses) st.reponses = n;
    }
    if (parSurReponse) {
      try {
        S.surReponse(function (etapeId, cle) {
          if (EXCLUES[etapeId]) return;
          st.reponses++;
          st.etapes[etapeId] = 1;
          geste();
          sauver();
        });
      } catch (e) { parSurReponse = false; }
    }

    /* ---- le résumé ---- */
    function s(x) { return Math.round(x || 0); }
    function resume() {
      var n = Date.now(), cache = st.cache, ailleurs = st.ailleurs, plusLongue = st.plusLongue;
      if (st.absent) { // absence en cours : comptée jusqu'à maintenant
        var d = Math.round((n - st.absent) / 1000);
        if (st.absentType === 'ailleurs') ailleurs += d; else { cache += d; plusLongue = Math.max(plusLongue, d); }
      }
      var parEtape = {};
      Object.keys(st.parEtape).forEach(function (id) {
        var pe = st.parEtape[id];
        if (pe && (pe.c || pe.s)) parEtape[id] = { c: s(pe.c), s: pe.s || 0 };
      });
      return {
        v: 1,
        total: s((n - st.debut) / 1000),
        actif: s(st.actif), inactif: s(st.inactif),
        cache: s(cache), ailleurs: s(ailleurs),
        sorties: st.sorties, prevues: st.prevues, plusLongue: s(plusLongue),
        touches: st.touches, frappes: st.frappes, reponses: st.reponses,
        etapes: Object.keys(st.etapes), vues: Object.keys(st.vues),
        parEtape: parEtape
      };
    }
    var dernierEnvoi = 0;
    function envoyer(force) {
      var n = Date.now();
      if (!force && n - dernierEnvoi < (base ? 15000 : 4000)) return;
      dernierEnvoi = n;
      repondreHors('traces', 'resume', resume());
    }

    setInterval(tic, 1000);
    var periode = base ? PERIODE_BASE : PERIODE_LOCALE;
    /* un premier envoi décalé au hasard (200 tablettes ne frappent pas toutes ensemble) */
    setTimeout(function () { envoyer(true); setInterval(function () { envoyer(true); }, periode); },
      Math.round(3000 + Math.random() * (base ? 30000 : 4000)));

    document.addEventListener('visibilitychange', function () {
      var n = Date.now();
      if (document.hidden) { partir(n); envoyer(false); } else { revenir(n); dernierGeste = n; }
    });
    global.addEventListener('pagehide', function () { partir(Date.now()); envoyer(false); });

    /* l'étape « stats » commence : un résumé frais tout de suite (décalé avec la base) */
    var dejaStats = false;
    function surveillerEtape() {
      var t = typeCourant();
      if (t === 'stats' && !dejaStats) {
        dejaStats = true;
        setTimeout(function () { envoyer(true); }, base ? Math.round(Math.random() * 5000) : 300);
      } else if (t !== 'stats') dejaStats = false;
    }
    if (typeof S.surEtape === 'function') { try { S.surEtape(surveillerEtape); } catch (e) { /* poll */ } }
    setInterval(surveillerEtape, 1500);

    global.SeanceTraces = { resume: resume, envoyer: function () { envoyer(true); } };
  }

  /* Seance.demarrer() est appelé en fin de page : on attend qu'il l'ait été */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lancer);
  else setTimeout(lancer, 0);
})(window);

} catch (e) { setTimeout(function () { throw e; }); }
/* assets/reactions.js */
try {
/* ============================================================
 *  assets/reactions.js — les réactions de la salle, à tout moment
 *  (demande de Loïc, 16/12/2026).
 *
 *  TABLETTE : le bouton « Réagir », dans la barre du haut, sur toutes les
 *    étapes. Six émojis (un toucher : c'est parti), et un mot (140
 *    caractères), qu'on peut marquer « C'est une question ». En bas à gauche,
 *    💛 « J'ai beaucoup apprécié ce moment » (Loïc, 17/12) : un toucher le
 *    pose pour l'étape en cours, un deuxième le retire. Son « – » le réduit
 *    en un cœur rond dans la barre, à côté de « Réagir » (18/12) ; sur un
 *    téléphone, il y est d'office.
 *  PROJECTION : un fil en filigrane, en bas à gauche, jamais cliquable :
 *    les émojis montent et s'effacent, les mots passent quelques secondes.
 *    Le bouton 💬 de l'en-tête et la touche E l'allument ou l'éteignent.
 *    Une question choisie par Loïc s'affiche en grand, par-dessus l'étape.
 *  CONDUCTEUR : #s-reactions-conducteur. Le fil, les mots (relus d'abord,
 *    ou affichés aussitôt), les questions en attente, l'export CSV.
 *
 *  RÉPONSES : étape « reactions », une clé par réaction (r1, r2…), pour
 *    que la base (063 : une ligne par tablette, étape et clé) garde tout :
 *      { t: 'e', e: '👏', s: <étape> }        un émoji
 *      { t: 'm', m: '…', q: true, s: <étape> } un mot, une question
 *    et une clé par moment aimé, 'a-<étape>' : { t: 'a', s: <étape> }, ou null.
 *    Sans nom. Plafonds par tablette : MAX_E et MAX_M (la base accepte 300
 *    clés par tablette, toutes étapes comprises).
 *  ÉTAT (commun à la séance, Seance.poserSeance) :
 *      fil: false        le fil est éteint (allumé par défaut)
 *      filDirect: true   les mots passent sans relecture
 *      filOk, filNon     identifiants courts des mots affichés, écartés
 *      filFait           … des questions traitées
 *      grand: { texte }  la question en grand ; → la retire (seance.js)
 *      reagir: false     le bouton disparaît des tablettes
 *  Les mots arrivent seulement à la projection et au conducteur (en base,
 *  seul le gestionnaire lit les réponses).
 *
 *  window.SeanceReactions = { EMOJIS, NOMS, liste(), compte(), visible(x),
 *    enAttente(), montrerQuestion(x), traiter(x), moments(), filAllume(),
 *    basculerFil(), telecharger(nom, lignes) } : les statistiques, « On en
 *    parle », « La suite » et « Votre avis » s'en servent.
 * ============================================================ */
(function (global) {
  'use strict';
  var S = global.Seance;
  if (!S) return;
  var esc = S.esc, ETAPE = 'reactions';
  var EMOJIS = ['👏', '❤️', '😂', '🤔', '😮', '👍'];
  var NOMS = { '👏': 'Bravo', '❤️': 'J’aime', '😂': 'Ça m’amuse', '🤔': 'Je m’interroge', '😮': 'Surprise', '👍': 'D’accord' };
  var MAX_E = 120, MAX_M = 40, MAX_C = 140, PAUSE = 700, AIME = '💛';

  function court(t) { // un identifiant court : l'état partagé reste petit
    var h = 5381, g = 52711, i;
    for (i = 0; i < t.length; i++) { h = Math.imul(h, 33) ^ t.charCodeAt(i); g = (Math.imul(g, 31) + t.charCodeAt(i)) | 0; }
    return ((h >>> 0).toString(36) + (g >>> 0).toString(36)).slice(0, 8);
  }
  function commun() { return S.etatDe('_seance') || {}; }
  function propre(v) {
    if (!v || typeof v !== 'object') return null;
    if (v.t === 'e' && EMOJIS.indexOf(v.e) >= 0) return { t: 'e', e: v.e, s: String(v.s || '') };
    if (v.t === 'm') {
      var m = String(v.m || '').replace(/\s+/g, ' ').trim().slice(0, MAX_C);
      return m ? { t: 'm', m: m, q: v.q === true, s: String(v.s || '') } : null;
    }
    return null;
  }
  /* toutes les réactions, dans l'ordre : [{ id, p, quand, t, e | m, q, s }] */
  function liste() {
    var t = S.toutes(ETAPE), l = [];
    Object.keys(t).forEach(function (cle) {
      t[cle].forEach(function (r) {
        var v = propre(r.v); if (!v) return;
        v.p = r.p; v.quand = r.t; v.id = court(r.p + '/' + cle);
        l.push(v);
      });
    });
    return l.sort(function (a, b) { return a.quand - b.quand; });
  }
  /* les moments aimés, dans l'ordre reçu : [{ s, p, t }] */
  function aimes() {
    var t = S.toutes(ETAPE), l = [];
    Object.keys(t).forEach(function (cle) {
      if (cle.slice(0, 2) === 'a-') t[cle].forEach(function (r) { if (r.v && r.v.t === 'a') l.push({ s: String(r.v.s || ''), p: r.p, t: r.t }); });
    });
    return l;
  }
  /* … et par étape, la plus aimée d'abord : [{ id, titre, n }] */
  function moments() {
    var n = {};
    aimes().forEach(function (x) { n[x.s] = (n[x.s] || 0) + 1; });
    return Object.keys(n).map(function (s) { return { id: s, titre: titreEtape(s) || s, n: n[s] }; }).sort(function (a, b) { return b.n - a.n; });
  }
  function compte() {
    var c = { total: 0, emojis: {}, mots: 0, questions: 0, parP: {} };
    aimes().forEach(function (x) { c.total++; c.parP[x.p] = (c.parP[x.p] || 0) + 1; c.emojis[AIME] = (c.emojis[AIME] || 0) + 1; });
    liste().forEach(function (x) {
      c.total++; c.parP[x.p] = (c.parP[x.p] || 0) + 1;
      if (x.t === 'e') c.emojis[x.e] = (c.emojis[x.e] || 0) + 1;
      else { c.mots++; if (x.q) c.questions++; }
    });
    return c;
  }
  function dans(cle, id) { var l = commun()[cle]; return Array.isArray(l) && l.indexOf(id) >= 0; }
  /* un mot peut-il passer à l'écran ? */
  function visible(x) { return !dans('filNon', x.id) && (commun().filDirect === true || dans('filOk', x.id)); }
  function ajouter(cle, id) {
    var p = {};
    p[cle] = (commun()[cle] || []).filter(function (x) { return x !== id; }).concat(id).slice(-600);
    return p;
  }
  function filAllume() { return commun().fil !== false; }
  function basculerFil() {
    S.poserSeance({ fil: !filAllume() });
    S.avis(filAllume() ? 'Le fil des réactions est allumé.' : 'Le fil des réactions est éteint. Tout continue d’être gardé.');
  }
  function titreEtape(id) {
    var d = S.toutesEtapes ? S.toutesEtapes() : [];
    for (var i = 0; i < d.length; i++) if (d[i].id === id) return d[i].titre || id;
    return '';
  }
  /* un CSV pour Excel, sans réseau */
  function telecharger(nom, lignes) {
    function cell(x) {
      var s = String(x == null ? '' : x).replace(/\r?\n/g, ' ');
      if (/^[=+\-@]/.test(s)) s = "'" + s;          // pas de formule à l'ouverture
      return '"' + s.replace(/"/g, '""') + '"';
    }
    var d = new Date(), a = document.createElement('a');
    var texte = String.fromCharCode(0xFEFF) + lignes.map(function (l) { return l.map(cell).join(';'); }).join('\r\n') + '\r\n';
    a.href = URL.createObjectURL(new Blob([texte], { type: 'text/csv;charset=utf-8' }));
    a.download = nom + '-' + d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2) + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  var R = global.SeanceReactions = {
    EMOJIS: EMOJIS, NOMS: NOMS, liste: liste, compte: compte, visible: visible, moments: moments,
    /* pour le téléphone et le conducteur, à l'étape « Votre avis » */
    htmlMoments: function () {
      var l = moments();
      return '<h3><span aria-hidden="true">' + AIME + '</span> Les moments aimés</h3>' + (l.length ? '<ul class="s-reac-liste">' + l.map(function (x) {
        return '<li><span class="s-reac-txt">' + esc(x.titre) + '</span><small>' + x.n + ' ' + AIME + '</small></li>';
      }).join('') + '</ul>' : '<p class="s-reac-vide">Aucun pour l’instant.</p>');
    },
    filAllume: filAllume, basculerFil: basculerFil, telecharger: telecharger,
    enAttente: function () { return liste().filter(function (x) { return x.q && !dans('filFait', x.id) && !dans('filNon', x.id); }); },
    montrerQuestion: function (x) { var p = ajouter('filFait', x.id); p.grand = { texte: x.m }; S.poserSeance(p); },
    traiter: function (x) { S.poserSeance(ajouter('filFait', x.id)); }
  };

  /* ---------- « Autre remarque » : un champ libre au bas d'une étape
     (La suite, Votre avis). Réponse de l'étape, sous la clé donnée. Part
     1,5 s après la dernière frappe, en quittant le champ, ou au bouton. ---------- */
  var MAX_R = 600;
  R.champ = function (ctx, cle, titre, invite) {
    return '<div class="s-reac-remarque" data-remarque="' + esc(cle) + '"><label><span><span aria-hidden="true">✍️</span> ' + esc(titre || 'Autre remarque') + '</span>' +
      '<textarea rows="2" maxlength="' + MAX_R + '" placeholder="' + esc(invite || 'Ce que vous voulez, sans votre nom.') + '">' + esc(ctx.maReponse(cle) || '') + '</textarea></label>' +
      '<button type="button">Envoyer</button><span role="status"></span></div>';
  };
  R.lierChamps = function (el, ctx) {
    [].forEach.call(el.querySelectorAll('[data-remarque]'), function (d) {
      var cle = d.getAttribute('data-remarque'), z = d.querySelector('textarea'), st = d.querySelector('[role=status]'), m = null;
      function partir(dire) {
        clearTimeout(m);
        var v = z.value.trim().slice(0, MAX_R);
        if (v !== (ctx.maReponse(cle) || '')) S.repondre(ctx.etape.id, cle, v);   // même si l'étape vient de changer
        if (v && dire) st.textContent = 'C’est noté ✓';
      }
      z.addEventListener('input', function () { st.textContent = ''; clearTimeout(m); m = setTimeout(function () { partir(true); }, 1500); });
      z.addEventListener('blur', function () { partir(true); });
      d.querySelector('button').addEventListener('click', function () { if (!z.value.trim()) { z.focus(); return; } partir(true); });
    });
  };
  /* les remarques reçues, la plus récente d'abord : [{ v, t, p, cle }] */
  R.remarques = function (ctx, cles) {
    var l = [];
    cles.forEach(function (c) { ctx.reponses(c).forEach(function (x) { if (typeof x.v === 'string' && x.v.trim()) l.push({ v: x.v.trim(), t: x.t, p: x.p, cle: c }); }); });
    return l.sort(function (a, b) { return b.t - a.t; });
  };
  R.htmlRemarques = function (l, noms) {
    return '<h3><span aria-hidden="true">✍️</span> Autres remarques <small>' + l.length + '</small></h3>' + (l.length ? '<ul class="s-reac-liste">' + l.slice(0, 80).map(function (x) {
      return '<li><span class="s-reac-txt" data-prive>' + esc(x.v) + '</span>' + (noms && noms[x.cle] ? '<small>' + esc(noms[x.cle]) + '</small>' : '') + '</li>';
    }).join('') + '</ul>' : '<p class="s-reac-vide">Aucune pour l’instant.</p>');
  };

  /* ======================= TABLETTE ======================= */
  function tablette() {
    var barre = document.querySelector('.s-barre'); if (!barre) return;
    var CLE = 'formation.seance.' + S.salle + '.reactions';
    var n = { k: 0, e: 0, m: 0 };
    try { var lu = JSON.parse(sessionStorage.getItem(CLE)); if (lu && lu.k >= 0) n = lu; } catch (e) { /* neuf */ }
    function garder() { try { sessionStorage.setItem(CLE, JSON.stringify(n)); } catch (e) { /* refusé */ } }
    S.surRemiseAZero(function () { n = { k: 0, e: 0, m: 0 }; garder(); });

    var b = document.createElement('button');
    b.type = 'button'; b.className = 's-reac-bouton';
    b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 's-reac-tiroir');
    b.innerHTML = '<span aria-hidden="true">💬</span> Réagir';
    var apres = barre.querySelector('.acc-bouton');
    if (apres) barre.insertBefore(b, apres); else barre.appendChild(b);

    var t = document.createElement('section');
    t.id = 's-reac-tiroir'; t.className = 's-reac-tiroir'; t.hidden = true;
    t.setAttribute('aria-label', 'Réagir');
    t.innerHTML = '<div class="s-reac-emojis">' + EMOJIS.map(function (e) {
        return '<button type="button" data-e="' + e + '" aria-label="' + esc(NOMS[e]) + '">' + e + '</button>';
      }).join('') + '</div>' +
      '<form class="s-reac-form" novalidate>' +
        '<label class="s-reac-champ"><span class="f-cache">Votre mot</span><input name="m" maxlength="' + MAX_C + '" autocomplete="off" enterkeyhint="send" placeholder="Un mot, une remarque, une question…"></label>' +
        '<div class="s-reac-bas"><label class="s-reac-q"><input type="checkbox" name="q"><span><span aria-hidden="true">❓</span> C’est une question</span></label>' +
        '<button type="submit" class="s-reac-envoi">Envoyer</button></div>' +
      '</form>' +
      '<p class="s-reac-mention" data-statut role="status">Sans votre nom. Peut s’afficher à l’écran.</p>';
    document.body.appendChild(t);
    var form = t.querySelector('form'), statut = t.querySelector('[data-statut]'), repos = statut.textContent, dernier = 0, m1 = null;
    function dire(x) { statut.textContent = x; clearTimeout(m1); m1 = setTimeout(function () { statut.textContent = repos; }, 3500); }
    function ouvrir(oui) {
      t.hidden = !oui; b.setAttribute('aria-expanded', String(oui));
      if (oui) t.style.top = Math.round(barre.getBoundingClientRect().bottom + 8) + 'px';
    }
    function envoyer(v) {
      var e = S.etapeCourante(); v.s = e ? e.id : '';
      n.k++; n[v.t]++; garder();
      S.repondre(ETAPE, 'r' + n.k, v);
    }
    b.addEventListener('click', function () { ouvrir(t.hidden); });
    t.addEventListener('click', function (ev) {
      var x = ev.target.closest('[data-e]'); if (!x) return;
      if (Date.now() - dernier < PAUSE) return;
      if (n.e >= MAX_E) { dire('Beaucoup d’émojis déjà ! Essayez un mot.'); return; }
      dernier = Date.now();
      envoyer({ t: 'e', e: x.getAttribute('data-e') });
      x.classList.remove('s-reac-parti'); void x.offsetWidth; x.classList.add('s-reac-parti');
      dire('Envoyé ✓');
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var m = form.m.value.replace(/\s+/g, ' ').trim();
      if (!m) { form.m.focus(); return; }
      if (n.m >= MAX_M) { dire('Vous avez déjà beaucoup écrit, merci ! Gardez la suite pour « On en parle ».'); return; }
      envoyer({ t: 'm', m: m, q: form.q.checked });
      dire(form.q.checked ? 'Question envoyée ✓' : 'Envoyé ✓');
      form.m.value = ''; form.q.checked = false; form.m.blur();
    });
    document.addEventListener('pointerdown', function (ev) { if (!t.hidden && !t.contains(ev.target) && !b.contains(ev.target)) ouvrir(false); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !t.hidden) { ouvrir(false); b.focus(); } });

    /* ---- 💛 « J'ai beaucoup apprécié ce moment » : en bas à gauche ; le
       « – » le réduit en un cœur rond dans la barre du haut, à côté de
       « Réagir » (Loïc, 18/12). La tablette retient ce choix. ---- */
    var SANS = { accueil: 1, avis: 1 };          // rien à aimer encore, ou l'avis s'en charge
    var REDUIT = 'formation.seance.aime-reduit', NOM_AIME = 'J’ai beaucoup apprécié ce moment';
    var c = document.createElement('div');
    c.className = 's-aime';
    c.innerHTML = '<button type="button" class="s-aime-b"><span class="s-aime-ic" aria-hidden="true">' + AIME + '</span><span class="s-aime-t"></span></button>' +
      '<button type="button" class="s-aime-reduire" aria-label="Réduire : le cœur va en haut à droite" title="Réduire">–</button>';
    document.body.appendChild(c);
    var cb = c.firstChild;
    var mini = document.createElement('button');
    mini.type = 'button'; mini.className = 's-aime-mini'; mini.title = NOM_AIME; mini.hidden = true;
    mini.innerHTML = '<span class="s-aime-ic" aria-hidden="true">' + AIME + '</span>';
    barre.insertBefore(mini, b);
    // sur un téléphone, le cœur est toujours dans la barre : un bouton flottant n'y tient pas en place
    var etroit = global.matchMedia ? global.matchMedia('(max-width: 600px)') : { matches: false };
    function reduit() { if (c.dataset.reduit || etroit.matches) return true; try { return localStorage.getItem(REDUIT) === '1'; } catch (e) { return false; } }
    function majAime() {
      var e = S.etapeCourante(), oui = !!(e && S.maReponse(ETAPE, 'a-' + e.id));
      // pendant le quiz, le cœur va dans la barre : il ne cache jamais une réponse de Diapason
      var cache = !e || !!SANS[e.type] || commun().reagir === false, r = reduit() || e.type === 'diapason';
      c.hidden = cache || r; mini.hidden = cache || !r;
      c.classList.toggle('s-aime-oui', oui);
      [cb, mini].forEach(function (x) { x.setAttribute('aria-pressed', String(oui)); x.setAttribute('aria-label', NOM_AIME); });
      var txt = oui ? 'Moment aimé ✓' : NOM_AIME, z = cb.lastChild;
      if (z.textContent !== txt) z.textContent = txt;
    }
    function aimer(x) {
      var e = S.etapeCourante(); if (!e) return;
      var cle = 'a-' + e.id, oui = !S.maReponse(ETAPE, cle);
      S.repondre(ETAPE, cle, oui ? { t: 'a', s: e.id } : null);
      majAime();
      if (oui) { x.classList.remove('s-aime-bat'); void x.offsetWidth; x.classList.add('s-aime-bat'); }
    }
    cb.addEventListener('click', function () { aimer(c); });
    mini.addEventListener('click', function () { aimer(mini); });
    c.lastChild.addEventListener('click', function () {
      c.dataset.reduit = '1';                    // pour cette page, même si le stockage est refusé
      try { localStorage.setItem(REDUIT, '1'); } catch (e) { /* refusé */ }
      majAime(); mini.focus();
    });
    if (global.FormationFlottant) global.FormationFlottant(c, { textes: true, reduire: function (oui) { c.classList.toggle('s-aime-court', oui); }, inactif: function () { return c.hidden; } });

    function maj() { var non = commun().reagir === false; b.hidden = non; if (non && !t.hidden) ouvrir(false); majAime(); }
    if (etroit.addEventListener) etroit.addEventListener('change', maj); else if (etroit.addListener) etroit.addListener(maj);
    maj(); S.surChangement(maj); S.surEtape(maj); S.surRemiseAZero(maj);
  }

  /* ======================= PROJECTION ======================= */
  function projection() {
    var cadre = document.getElementById('s-cadre'), coin = document.querySelector('.s-coin');
    if (!cadre) return;
    var fil = document.createElement('div');
    fil.className = 's-fil'; fil.setAttribute('aria-hidden', 'true');
    fil.innerHTML = '<div class="s-fil-emojis"></div><ul class="s-fil-mots"></ul>';
    cadre.appendChild(fil);
    var zoneE = fil.firstChild, zoneM = fil.lastChild;
    var grand = document.createElement('section');
    grand.className = 's-grand'; grand.hidden = true; grand.setAttribute('aria-live', 'polite');
    cadre.appendChild(grand);
    var b = null;
    if (coin) {
      b = document.createElement('button');
      b.type = 'button'; b.className = 's-fil-bouton'; b.title = 'Le fil des réactions (touche E)';
      b.setAttribute('aria-label', 'Le fil des réactions');
      b.textContent = '💬';
      b.addEventListener('click', function () { basculerFil(); b.blur(); });
      coin.insertBefore(b, coin.firstChild);
    }
    var vus = {}, pret = false, aMontrer = [], file = {};
    /* ce qui est déjà là au chargement ne repasse pas */
    function relever() {
      liste().forEach(function (x) {
        if (vus[x.id] || (x.t === 'm' && !visible(x))) return;
        vus[x.id] = 1;
        if (!pret) return;
        if (x.t === 'm') aMontrer.push(x); else file[x.e] = (file[x.e] || 0) + 1;
      });
      aimes().forEach(function (x) {
        var id = 'a/' + x.p + '/' + x.s; if (vus[id]) return;
        vus[id] = 1; if (pret) file[AIME] = (file[AIME] || 0) + 1;
      });
    }
    function monter(e, n) {
      var i = document.createElement('i');
      i.style.left = (4 + Math.random() * 78).toFixed(1) + '%';
      i.style.setProperty('--d', (Math.random() * 8 - 4).toFixed(1) + 'em');
      i.innerHTML = e + (n > 1 ? '<b>×' + n + '</b>' : '');
      zoneE.appendChild(i);
      setTimeout(function () { i.remove(); }, 5200);
    }
    /* deux fois par seconde, trois émojis au plus ; une rafale se groupe (×12) */
    setInterval(function () {
      if (!filAllume()) { file = {}; aMontrer = []; return; }
      if (document.hidden) return;
      Object.keys(file).sort(function (a, c) { return file[c] - file[a]; }).slice(0, 3).forEach(function (e) {
        if (zoneE.children.length > 16) return;
        if (file[e] > 4) { monter(e, file[e]); delete file[e]; }
        else { monter(e, 1); if (!--file[e]) delete file[e]; }
      });
    }, 500);
    setInterval(function () {
      if (!filAllume() || document.hidden || !aMontrer.length) return;
      if (aMontrer.length > 12) aMontrer = aMontrer.slice(-12);      // la file ne prend jamais de retard
      var x = aMontrer.shift();
      if (!visible(x)) return;
      var li = document.createElement('li');
      li.setAttribute('data-id', x.id);
      li.textContent = (x.q ? '❓ ' : '') + x.m;
      zoneM.appendChild(li);
      while (zoneM.children.length > 2) zoneM.firstChild.remove();
      setTimeout(function () { li.remove(); }, 9000);
    }, 2200);
    function maj() {
      relever();
      var on = filAllume(), g = commun().grand;
      fil.hidden = !on;
      if (!on) { zoneE.innerHTML = ''; zoneM.innerHTML = ''; }
      if (b) b.classList.toggle('s-eteint', !on);
      [].slice.call(zoneM.children).forEach(function (li) { if (dans('filNon', li.getAttribute('data-id'))) li.remove(); });
      var txt = g && g.texte ? String(g.texte) : '';
      grand.hidden = !txt;
      if (txt && grand.getAttribute('data-t') !== txt) {
        grand.innerHTML = '<div><p><span aria-hidden="true">❓</span> Une question de la salle</p><blockquote class="' + (txt.length > 90 ? 's-grand-long' : '') + '">' + esc(txt) + '</blockquote></div>';
      }
      grand.setAttribute('data-t', txt);
    }
    if (document.documentElement.classList.contains('s-reduit')) fil.classList.add('s-fil-calme');
    S.surChangement(maj);
    S.surRemiseAZero(function () { vus = {}; file = {}; aMontrer = []; zoneM.innerHTML = ''; zoneE.innerHTML = ''; });
    setTimeout(function () { relever(); pret = true; }, 3500);
    maj();
  }

  /* ======================= CONDUCTEUR ======================= */
  function conducteur() {
    var sec = document.getElementById('s-reactions-conducteur'); if (!sec) return;
    sec.className = 's-bloc s-reac-cond';
    sec.setAttribute('aria-labelledby', 's-reac-titre');
    var sig = '', tous = false;
    function rendre() {
      var c = compte(), C = commun(), direct = C.filDirect === true, att = R.enAttente();
      var s = JSON.stringify([c.total, C.fil, direct, C.reagir, C.grand, C.filOk, C.filNon, C.filFait, tous]);
      if (s === sig) return;
      sig = s;
      var mots = liste().filter(function (x) { return x.t === 'm'; });
      var aRelire = mots.filter(function (x) { return !x.q && !dans('filOk', x.id) && !dans('filNon', x.id); }).reverse();
      function ligne(x, act) {
        return '<li data-id="' + x.id + '"><span class="s-reac-txt" data-prive>' + esc(x.m) + '</span><small>' + esc(titreEtape(x.s)) + '</small><span class="s-reac-act">' + act + '</span></li>';
      }
      var d = sec.querySelector('details'), ouvert = d && d.open;
      sec.innerHTML = '<h2 id="s-reac-titre"><span aria-hidden="true">💬</span> Réactions de la salle <small>' + c.total + '</small></h2>' +
        '<div class="s-reac-regl">' +
          '<button type="button" data-fil aria-pressed="' + filAllume() + '" title="Touche E">' + (filAllume() ? 'Fil à l’écran : allumé' : 'Fil à l’écran : éteint') + '</button>' +
          '<button type="button" data-direct aria-pressed="' + direct + '">' + (direct ? 'Mots : affichés aussitôt' : 'Mots : je relis d’abord') + '</button>' +
          '<button type="button" data-reagir aria-pressed="' + (C.reagir !== false) + '">' + (C.reagir !== false ? 'Tablettes : peuvent réagir' : 'Tablettes : en pause') + '</button>' +
        '</div>' +
        '<p class="s-reac-comptes"><span>' + AIME + ' <b>' + (c.emojis[AIME] || 0) + '</b></span>' + EMOJIS.map(function (e) { return '<span>' + e + ' <b>' + (c.emojis[e] || 0) + '</b></span>'; }).join('') + '<span>✍️ <b>' + c.mots + '</b></span></p>' +
        (C.grand ? '<p class="s-reac-grand"><b>Une question est à l’écran.</b> <button type="button" data-ranger>La retirer</button></p>' : '') +
        '<h3><span aria-hidden="true">❓</span> Questions en attente <small>' + att.length + '</small></h3>' +
        (att.length ? '<ul class="s-reac-liste">' + att.map(function (x) {
          return ligne(x, '<button type="button" class="primaire" data-a="grand">À l’écran</button><button type="button" data-a="fait">Traitée</button>');
        }).join('') + '</ul>' : '<p class="s-reac-vide">Aucune pour l’instant.</p>') +
        (direct ? '' : '<h3><span aria-hidden="true">✍️</span> Mots à relire <small>' + aRelire.length + '</small></h3>' +
        (aRelire.length ? '<ul class="s-reac-liste">' + (tous ? aRelire : aRelire.slice(0, 5)).map(function (x) {
          return ligne(x, '<button type="button" class="primaire" data-a="ok">Afficher</button><button type="button" data-a="non">Écarter</button>');
        }).join('') + '</ul>' + (aRelire.length > 5 ? '<button type="button" data-tous>' + (tous ? 'Moins' : 'Voir les ' + aRelire.length) + '</button>' : '') : '<p class="s-reac-vide">Rien à relire.</p>')) +
        (mots.length ? '<details' + (ouvert ? ' open' : '') + '><summary>Tous les mots (' + mots.length + ')</summary><ul class="s-reac-liste">' + mots.slice().reverse().map(function (x) {
          return ligne(x, dans('filNon', x.id) ? '<em>écarté</em>' : '<button type="button" data-a="non">Écarter</button>');
        }).join('') + '</ul></details>' : '') +
        '<button type="button" class="s-reac-export" data-csv' + (c.total ? '' : ' disabled') + '>Tout exporter en CSV</button>';
    }
    function exporter() {
      var num = {}, k = 0;
      telecharger('reactions-' + S.salle, [['heure', 'étape', 'tablette', 'sorte', 'réaction', 'à l’écran']].concat(liste().map(function (x) {
        if (!num[x.p]) num[x.p] = ++k;       // un numéro d'ordre, jamais l'identifiant
        return [new Date(x.quand).toLocaleTimeString('fr-FR'), titreEtape(x.s), num[x.p], x.t === 'e' ? 'émoji' : x.q ? 'question' : 'mot', x.t === 'e' ? x.e + ' ' + NOMS[x.e] : x.m, x.t === 'e' || visible(x) ? 'oui' : 'non'];
      }), aimes().map(function (x) {
        if (!num[x.p]) num[x.p] = ++k;
        return [new Date(x.t).toLocaleTimeString('fr-FR'), titreEtape(x.s), num[x.p], 'moment aimé', AIME, 'oui'];
      })));
    }
    sec.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-fil')) basculerFil();
      else if (b.hasAttribute('data-direct')) S.poserSeance({ filDirect: commun().filDirect !== true });
      else if (b.hasAttribute('data-reagir')) S.poserSeance({ reagir: commun().reagir === false });
      else if (b.hasAttribute('data-ranger')) S.poserSeance({ grand: null });
      else if (b.hasAttribute('data-tous')) tous = !tous;
      else if (b.hasAttribute('data-csv')) exporter();
      else if (b.hasAttribute('data-a')) {
        var id = b.closest('[data-id]').getAttribute('data-id'), a = b.getAttribute('data-a');
        var x = liste().filter(function (y) { return y.id === id; })[0]; if (!x) return;
        if (a === 'grand') R.montrerQuestion(x);
        else if (a === 'fait') R.traiter(x);
        else S.poserSeance(ajouter(a === 'ok' ? 'filOk' : 'filNon', x.id));
      }
      rendre();
    });
    rendre(); S.surChangement(rendre);
  }

  /* ======================= SIMULATION ======================= */
  var FAUX = ['Ça, je veux bien essayer', 'Et sans tablette, on fait comment ?', 'Les élèves doivent adorer', 'Combien de temps pour un cours ?',
    'J’ai un doute sur les erreurs', 'On peut avoir le lien ?', 'Et pour les langues ?', 'Bluffant', 'Il faut une charte',
    'Est-ce que c’est payant ?', 'Moi aussi j’ai une idée', 'Ça me fait un peu peur', 'Et à la maison, sans ordinateur ?', 'On se fait un atelier ?'];
  function simuler() {
    var k = 0, fait = false;
    function une(s) {
      var p = 'sim-' + ('00' + (1 + Math.floor(Math.random() * Math.max(1, S.simulation.n())))).slice(-3), v;
      if (Math.random() < 0.06) { var m = FAUX[Math.floor(Math.random() * FAUX.length)]; v = { t: 'm', m: m, q: /\?$/.test(m), s: s }; }
      else { var x = Math.random(); v = { t: 'e', e: EMOJIS[Math.floor(x * x * EMOJIS.length)], s: s }; }
      return { e: ETAPE, cle: 'r' + (++k), p: p, v: v };
    }
    function unAime(s) {
      return { e: ETAPE, cle: 'a-' + s, p: 'sim-' + ('00' + (1 + Math.floor(Math.random() * Math.max(1, S.simulation.n())))).slice(-3), v: { t: 'a', s: s } };
    }
    setInterval(function () {
      if (!S.simulation.locale()) { fait = false; return; }
      var e = S.etapeCourante(), s = e ? e.id : '', l = [], i, j, n, d = S.deroule, ic = d.indexOf(e);
      if (s && Math.random() < 0.25) l.push(unAime(s));
      if (!fait) { // arrivée en cours de route : les étapes d'avant ont eu leurs réactions
        fait = true;
        for (i = 0; i < ic; i++) for (j = 0; j < 25; j++) l.push(j % 4 ? une(d[i].id) : unAime(d[i].id));
      }
      if (Math.random() < 0.6) { n = 1 + Math.floor(Math.random() * 3); while (n--) l.push(une(s)); }
      if (l.length) S.simulation.poser(l);
    }, 1200);
  }

  function lancer() {
    if (S.role === 'participer') { tablette(); return; }
    if (S.role === 'projeter') projection();
    else if (S.role === 'conducteur') conducteur();
    simuler();
    document.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || !/^e$/i.test(e.key)) return;
      var x = e.target;
      if (x && (/^(INPUT|TEXTAREA|SELECT)$/.test(x.tagName) || x.isContentEditable)) return;
      e.preventDefault(); basculerFil();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lancer);
  else setTimeout(lancer, 0);
})(window);

} catch (e) { setTimeout(function () { throw e; }); }
/* assets/idees.js */
try {
/* ============================================================
 *  assets/idees.js — le formulaire d'idées, fil rouge de la séance
 *  (séance du 18/12 ; agent « engagement »).
 *
 *  TABLETTE (participer.html)
 *    - Un bouton 💡 « Mon idée », en bas à droite, présent de la balade à
 *      la fin de la séance. Avant : seulement pendant « Comment je
 *      produis » (TYPES_AVANT), réduit à l'ampoule ; masqué ailleurs,
 *      pour ne rien couvrir quand on répond.
 *    - Tout élément [data-idees-ouvrir] d'une étape l'ouvre aussi
 *      (bouton tout fait : SeanceIdees.bouton(texte)).
 *    - Une fenêtre s'ouvre d'elle-même une fois, après 3 étapes
 *      répondues (accueil exclu ; météo et nuage comptent pour deux),
 *      pendant une étape calme (TYPES_CALMES) : la balade, 90 s après
 *      le profil donné, ou « On en parle ». Jamais par-dessus un vote.
 *      « Plus tard » la referme ; elle revient UNE fois, deux
 *      activités et au moins 4 minutes plus tard. Plus rien une fois
 *      la fiche envoyée.
 *    - participer.html?idee=1 ouvre la fenêtre tout de suite.
 *    - Champs : prénom, nom, équipe ; d'où part l'idée (une réalisation
 *      de la bibliothèque, ou une idée nouvelle) ; des idées (plusieurs) ;
 *      ce qui vous a inspiré (cases à cocher, INSPIRATIONS ci-dessous).
 *      « Je retourne voir » ouvre la bibliothèque dans un autre onglet : le
 *      brouillon attend. Depuis une fiche, « Je pars de celle-ci »
 *      (../../assets/seance-pont.js) revient ici, la fiche déjà choisie.
 *    - Brouillon gardé sur la tablette, dans l'onglet :
 *      sessionStorage['formation.idees.brouillon'] (survit à un
 *      rechargement, part avec l'onglet ; aucun nom dans localStorage,
 *      partagé avec les autres sites de l'origine) ; « Effacer de cette
 *      tablette » l'efface.
 *    - Envoi : Seance.repondre('idees', 'fiche', {…}, b.p) ; modifiable
 *      ensuite (même fiche, la dernière version remplace).
 *    - ANONYMAT : b.p est l'identifiant de cette fiche, tiré au hasard
 *      (Seance.idPrive()), gardé avec le brouillon. Ce n'est jamais celui
 *      de la tablette (Seance.moi), et aucun message ne porte les deux :
 *      un nom ne se rattache ni à la météo, ni aux ♥, ni aux traces.
 *    - « Vous pouvez la montrer à l'écran, sans mon nom » : décochée par
 *      défaut (fiche.montrer) ; « Montrer une idée » (etapes/retours.js) ne
 *      propose que les fiches cochées.
 *    - La mention dit à quoi ça sert, qui lit, jusqu'à quand.
 *
 *  CONDUCTEUR (index.html) : remplit section#s-idees-conducteur (la
 *  crée dans la colonne de droite si la page ne l'a pas) : le compte,
 *  la liste (repliée par défaut : elle porte des noms), l'export CSV
 *  (téléchargement local, rien ne part sur le réseau). Le noyau ne
 *  garde les idées qu'en mémoire (réponses privées) : le conducteur
 *  en tient une copie dans SON onglet (sessionStorage
 *  'formation.seance.<salle>.idees-recues'), pour qu'un rechargement
 *  ne les perde pas.
 *
 *  PROJECTION : RIEN. Jamais de nom à l'écran, même en vue conducteur
 *  projetée ; un conducteur chargé dans un cadre n'affiche que le compte.
 *  (Un texte relu par Loïc peut s'afficher, sans nom, si son auteur a coché
 *  la case : etapes/retours.js.)
 *
 *  window.SeanceIdees : inspiration(id) → {ic, court} et INSPIRATIONS,
 *  partout ; ouvrir(), fermer(), bouton(texte), envoye() sur la tablette ;
 *  fiches() et oublier() (vide la copie du conducteur, après une remise à
 *  zéro qui le demande) sur le conducteur seul.
 * ============================================================ */
(function (global) {
  'use strict';
  var S = global.Seance;
  if (!S) return;

  var SEUIL = 3;                       // étapes répondues avant la 1re ouverture
  var RELANCE_ETAPES = 2;              // … puis deux de plus pour la relance
  var RELANCE_MS = 4 * 60 * 1000;      // … et au moins 4 minutes après « Plus tard »
  var DUREE = 'Gardé tant que je suis référent. Demandez, j’efface.';   // Loïc, 15/12 (CONTRAT.md § 6)
  var MAX_IDEES = 8, MAX_IDEE = 600, MAX_CHAMP = 60;
  var CLE_BROUILLON = 'formation.idees.brouillon';

  /* Ce qui a inspiré. Des clés fixes, sans numéro de
     fiche : les fiches peuvent être regroupées ou renumérotées. */
  var INSPIRATIONS = [
    { id: 'diapason', ic: '🎯', court: 'Diapason, le quiz maison' },
    { id: 'tablettes', ic: '📱', court: 'Une séance pilotée sur tablettes' },
    { id: 'rituel', ic: '🔔', court: 'Le rituel de séance et le suivi' },
    { id: 'cartes', ic: '🗂️', court: 'La Boîte à cartes' },
    { id: 'redaction', ic: '✍️', court: 'Corriger les réponses rédigées' },
    { id: 'correcteur', ic: '📷', court: 'Le correcteur, en test' },
    { id: 'padago', ic: '🔒', court: 'Padago, les pads à cadenas' },
    { id: 'resonance', ic: '🤝', court: 'Résonance, le tutorat entre pairs' },
    { id: 'fiches-a4', ic: '📄', court: 'Les fiches A4 et leur version PAP' },
    { id: 'labos', ic: '🧪', court: 'Les labos virtuels' },
    { id: 'seance', ic: '✨', court: 'Cette séance elle-même' }
  ];
  function inspiration(id) {
    for (var i = 0; i < INSPIRATIONS.length; i++) if (INSPIRATIONS[i].id === String(id)) return INSPIRATIONS[i];
    return null;
  }
  global.SeanceIdees = { INSPIRATIONS: INSPIRATIONS, inspiration: inspiration };

  var esc = S.esc || function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  function lire(stock, cle, defaut) {
    try { var t = stock.getItem(cle); return t ? JSON.parse(t) : defaut; } catch (e) { return defaut; }
  }
  function ecrire(stock, cle, v) {
    try { stock.setItem(cle, JSON.stringify(v)); } catch (e) { /* plein ou refusé */ }
  }
  function propre(s, max) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, max); }
  function hasard() { return Math.random().toString(36).slice(2, 10); }

  /* une réponse hors de l'étape courante (noyau v2, sinon repli local) */
  var canalRepli = null;
  function repondreHors(etapeId, cle, v, p) {
    if (typeof S.repondre === 'function') { try { S.repondre(etapeId, cle, v, p); return true; } catch (e) { /* repli */ } }
    try {
      if (!canalRepli) canalRepli = new BroadcastChannel('formation-seance-' + S.salle);
      canalRepli.postMessage({ k: 'rep', etape: etapeId, cle: cle, p: p, v: v, t: Date.now() });
      return true;
    } catch (e) { return false; }
  }

  /* ======================= TABLETTE ======================= */
  function tablette() {
    var CLE_ETAT = 'formation.seance.' + S.salle + '.idees';
    var CLE_MES = 'formation.seance.' + S.salle + '.mes';
    var etat = lire(sessionStorage, CLE_ETAT, null) || { ouvertures: 0, ferme: 0, base: 0 };
    var b = chargerBrouillon();
    var ouvert = false, minuterie = null, dernierFocus = null;
    var repondues = {};   // étapes où la tablette a répondu (hors accueil)

    function chargerBrouillon() {
      var x = lire(sessionStorage, CLE_BROUILLON, null);
      if (!x || x.v !== 1) x = { v: 1, id: 'i-' + hasard(), prenom: '', nom: '', equipe: '', idees: [''], inspire: [], depart: '', montrer: false, envoye: 0, modifie: false, sauve: 0 };
      // l'identifiant de la fiche : le sien, jamais celui de la tablette
      if (!x.p || x.p === S.moi) { x.p = S.idPrive ? S.idPrive() : 'i-' + hasard(); ecrire(sessionStorage, CLE_BROUILLON, x); }
      x.montrer = x.montrer === true;
      x.depart = /^(neuf|f\d{2})$/.test(x.depart) ? x.depart : '';
      if (!Array.isArray(x.idees) || !x.idees.length) x.idees = [''];
      if (!Array.isArray(x.inspire)) x.inspire = [];
      return x;
    }
    function sauverBrouillon() { b.sauve = Date.now(); ecrire(sessionStorage, CLE_BROUILLON, b); }
    function sauverEtat() { ecrire(sessionStorage, CLE_ETAT, etat); }
    function nbIdees() { return b.idees.filter(function (x) { return propre(x, MAX_IDEE); }).length; }

    /* ---- le bouton 💡 ---- */
    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 's-idees-fab';
    fab.setAttribute('aria-haspopup', 'dialog');
    fab.innerHTML = '<span class="s-idees-fab-ic" aria-hidden="true">💡</span><span class="s-idees-fab-t" aria-hidden="true">Mon idée</span><span class="s-idees-fab-n" aria-hidden="true"></span>';
    document.body.appendChild(fab);
    function majFab() {
      var n = nbIdees();
      var pastille = fab.querySelector('.s-idees-fab-n');
      pastille.textContent = b.envoye && !b.modifie ? '✓' : (n ? String(n) : '');
      pastille.hidden = !pastille.textContent;
      fab.setAttribute('aria-label', 'Mon idée' + (n ? ' (' + n + ')' : '') + (b.envoye ? ', envoyées' : ''));
    }
    fab.addEventListener('click', function () { ouvrir(false); });
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-idees-ouvrir]')) ouvrir(false);
    });
    /* visible de la balade à la fin ; avant, pendant TYPES_AVANT seulement */
    var TYPES_AVANT = ['ouverture'];
    var etapeVue = '', depuisVue = 0;
    function majVisible() {
      var d = S.deroule || [], e = S.etapeCourante ? S.etapeCourante() : null, ib = -1, ie = -1;
      for (var i = 0; i < d.length; i++) {
        if (ib < 0 && d[i].type === 'balade') ib = i;
        if (e && d[i].id === e.id) ie = i;
      }
      if (e && e.id !== etapeVue) { etapeVue = e.id; depuisVue = Date.now(); }
      var plein = ib >= 0 && ie >= ib;
      fab.hidden = !plein && !(e && TYPES_AVANT.indexOf(e.type) >= 0);
      fab.classList.toggle('s-idees-fab-plein', plein);
    }

    /* ---- la fenêtre ---- */
    var voile = document.createElement('div');
    voile.className = 's-idees-voile';
    voile.hidden = true;
    voile.innerHTML =
      '<div class="s-idees-boite" role="dialog" aria-modal="true" aria-labelledby="s-idees-titre">' +
        '<button type="button" class="s-idees-fermer" data-fermer aria-label="Fermer">×</button>' +
        '<header class="s-idees-tete">' +
          '<span class="s-idees-ampoule" aria-hidden="true">💡</span>' +
          '<div><h2 id="s-idees-titre" tabindex="-1">Vous avez des idées ?</h2>' +
          '<p>Commencez à les noter. Vous compléterez plus tard.</p></div>' +
        '</header>' +
        '<form class="s-idees-form" novalidate>' +
          '<fieldset><legend>Vous</legend><div class="s-idees-vous">' +
            '<label><span>Prénom</span><input name="prenom" autocomplete="given-name" maxlength="' + MAX_CHAMP + '"></label>' +
            '<label><span>Nom</span><input name="nom" autocomplete="family-name" maxlength="' + MAX_CHAMP + '"></label>' +
            '<label class="s-idees-large"><span>Équipe</span><input name="equipe" maxlength="' + MAX_CHAMP + '" placeholder="discipline, service…"></label>' +
          '</div></fieldset>' +
          '<fieldset class="s-idees-depart"><legend>Votre idée part de…</legend><div class="s-idees-cases">' +
            '<label class="s-idees-case"><input type="radio" name="depart" value="f"><span class="s-idees-case-ic" aria-hidden="true">🧭</span><span class="s-idees-case-t">Une réalisation que j’ai vue<small>« J’y pense pour mon cours »</small></span></label>' +
            '<label class="s-idees-case"><input type="radio" name="depart" value="neuf"><span class="s-idees-case-ic" aria-hidden="true">✨</span><span class="s-idees-case-t">Une idée nouvelle<small>Que je n’ai pas vue ici</small></span></label>' +
          '</div><div class="s-idees-fiche" data-fiche hidden><label><span class="f-cache">La réalisation</span><select name="fiche"><option value="">Laquelle ?</option></select></label></div>' +
          '<a class="s-idees-biblio" data-biblio target="_blank" rel="opener"><span aria-hidden="true">📚</span> Je retourne voir la bibliothèque</a></fieldset>' +
          '<fieldset class="s-idees-idees"><legend>Vos idées</legend>' +
            '<ol class="s-idees-liste"></ol>' +
            '<button type="button" class="s-idees-plus" data-plus>+ Une autre idée</button>' +
          '</fieldset>' +
          '<fieldset class="s-idees-inspi"><legend>Ce qui vous a inspiré</legend>' +
            '<div class="s-idees-cases"></div>' +
          '</fieldset>' +
          '<label class="s-idees-case s-idees-accord"><input type="checkbox" name="montrer">' +
            '<span class="s-idees-case-ic" aria-hidden="true">📽️</span>' +
            '<span class="s-idees-case-t">Vous pouvez la montrer à l’écran, sans mon nom</span></label>' +
          '<ul class="s-idees-mention" aria-label="Vos données">' +
            '<li><span aria-hidden="true">🎯</span> Pour en reparler avec vous</li>' +
            '<li><span aria-hidden="true">👤</span> Je suis seul à la lire. La salle, seulement si vous cochez.</li>' +
            '<li><span aria-hidden="true">🗓️</span> ' + esc(DUREE) + '</li>' +
            '<li><span aria-hidden="true">🙈</span> Jamais votre nom à l’écran, ni à côté de vos autres réponses</li>' +
            '<li><span aria-hidden="true">📊</span> Ce qui vous a inspiré : compté avec les autres</li>' +
          '</ul>' +
          '<div class="s-idees-actions">' +
            '<button type="button" class="s-idees-tard" data-fermer>Plus tard</button>' +
            '<button type="submit" class="s-idees-envoyer">Envoyer</button>' +
          '</div>' +
          '<p class="s-idees-statut" role="status"></p>' +
          '<button type="button" class="s-idees-effacer" data-effacer>Effacer de cette tablette</button>' +
        '</form>' +
      '</div>';
    document.body.appendChild(voile);
    var boite = voile.querySelector('.s-idees-boite');
    var form = voile.querySelector('form');
    var liste = voile.querySelector('.s-idees-liste');
    var cases = voile.querySelector('.s-idees-inspi .s-idees-cases');
    var statut = voile.querySelector('.s-idees-statut');
    var envoyerBtn = voile.querySelector('.s-idees-envoyer');

    cases.innerHTML = INSPIRATIONS.map(function (x) {
      return '<label class="s-idees-case"><input type="checkbox" name="inspire" value="' + esc(x.id) + '">' +
        '<span class="s-idees-case-ic" aria-hidden="true">' + esc(x.ic) + '</span>' +
        '<span class="s-idees-case-t">' + esc(x.court) + '</span></label>';
    }).join('');

    /* la bibliothèque : le même lien que la balade, de quoi revenir ici */
    (function () {
      var base = '';
      try { base = S.transport().choix === 'supabase' ? '&base=1' : ''; } catch (e) { /* local */ }
      voile.querySelector('[data-biblio]').href = '../decouvrir.html?seance=' + encodeURIComponent(S.salle) + '&sp=' + encodeURIComponent(S.moi || '') + base;
      voile.querySelector('[data-biblio]').addEventListener('click', function () { lireForm(); sauverBrouillon(); });
    })();
    /* le choix de la réalisation : mes ♥ d'abord, puis toutes */
    function remplirFiches() {
      var D = global.FORMATION_DONNEES, sel = form.fiche, fav = [];
      if (!D) {
        if (sel.getAttribute('data-charge')) return;
        sel.setAttribute('data-charge', '1');
        var sc = document.createElement('script');
        sc.src = '../donnees/fiches.js'; sc.onload = function () { if (global.FORMATION_DONNEES) remplirFiches(); };
        sc.onerror = function () { sel.removeAttribute('data-charge'); };
        document.head.appendChild(sc); return;
      }
      try { fav = JSON.parse(localStorage.getItem('formation.favoris') || '[]').map(String); } catch (e) { fav = []; }
      function opt(f) { return '<option value="' + esc(f.id) + '">' + esc(f.titre) + '</option>'; }
      var aimees = D.fiches.filter(function (f) { return fav.indexOf(f.id) >= 0; }), autres = D.fiches.filter(function (f) { return fav.indexOf(f.id) < 0; });
      sel.innerHTML = '<option value="">Laquelle ?</option>' + (aimees.length ? '<optgroup label="Mes ♥">' + aimees.map(opt).join('') + '</optgroup><optgroup label="Toutes les réalisations">' : '') + autres.map(opt).join('') + (aimees.length ? '</optgroup>' : '');
      if (b.depart[0] === 'f') sel.value = b.depart.slice(1);
    }
    function majDepart() {
      var d = form.querySelector('[name=depart]:checked');
      voile.querySelector('[data-fiche]').hidden = !d || d.value !== 'f';
    }
    function dessinerIdees() {
      liste.innerHTML = b.idees.map(function (x, i) {
        return '<li><label class="s-idees-idee"><span class="f-cache">Idée ' + (i + 1) + '</span>' +
          '<textarea name="idee" data-i="' + i + '" rows="2" maxlength="' + MAX_IDEE + '" placeholder="' +
          (i === 0 ? 'Le cours dont vous rêvez, un outil, une envie…' : 'Une autre…') + '">' + esc(x) + '</textarea></label>' +
          (b.idees.length > 1 ? '<button type="button" class="s-idees-moins" data-moins="' + i + '" aria-label="Retirer l’idée ' + (i + 1) + '">×</button>' : '') +
          '</li>';
      }).join('');
      voile.querySelector('[data-plus]').hidden = b.idees.length >= MAX_IDEES;
    }
    function remplir() {
      form.prenom.value = b.prenom; form.nom.value = b.nom; form.equipe.value = b.equipe;
      Array.prototype.forEach.call(form.querySelectorAll('[name=depart]'), function (x) { x.checked = !!b.depart && x.value === (b.depart === 'neuf' ? 'neuf' : 'f'); });
      form.fiche.value = ''; remplirFiches(); majDepart();
      dessinerIdees();
      Array.prototype.forEach.call(cases.querySelectorAll('input'), function (c) { c.checked = b.inspire.indexOf(c.value) >= 0; });
      form.montrer.checked = b.montrer;
      majStatut();
    }
    function heure(t) {
      var d = new Date(t);
      return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    }
    function majStatut(msg) {
      if (msg) statut.textContent = msg;
      else if (b.envoye && !b.modifie) statut.textContent = 'Envoyé à ' + heure(b.envoye) + ' ✓ Vous pouvez encore modifier.';
      else if (b.envoye) statut.textContent = 'Modifié : pensez à renvoyer.';
      else if (b.sauve) statut.textContent = 'Brouillon gardé sur cette tablette.';
      else statut.textContent = '';
      statut.className = 's-idees-statut' + (b.envoye && !b.modifie ? ' s-idees-ok' : '');
      // seulement s'il change : dans Safari, réécrire le bouton pendant l'appui
      // (la sortie du champ déclenche « change ») fait perdre le toucher
      var libelle = b.envoye ? 'Renvoyer' : 'Envoyer';
      if (envoyerBtn.textContent !== libelle) envoyerBtn.textContent = libelle;
      majFab();
    }

    var minuterieSauve = null;
    function lireForm() {
      b.prenom = propre(form.prenom.value, MAX_CHAMP);
      b.nom = propre(form.nom.value, MAX_CHAMP);
      b.equipe = propre(form.equipe.value, MAX_CHAMP);
      b.idees = Array.prototype.map.call(liste.querySelectorAll('textarea'), function (t) { return String(t.value).slice(0, MAX_IDEE); });
      if (!b.idees.length) b.idees = [''];
      var d = form.querySelector('[name=depart]:checked');
      b.depart = !d ? '' : d.value === 'neuf' ? 'neuf' : form.fiche.value ? 'f' + form.fiche.value : global.FORMATION_DONNEES ? '' : b.depart;
      b.montrer = form.montrer.checked;
      b.inspire = Array.prototype.filter.call(cases.querySelectorAll('input'), function (c) { return c.checked; }).map(function (c) { return c.value; });
      if (b.envoye) b.modifie = true;
    }
    form.addEventListener('input', function () {
      lireForm();
      clearTimeout(minuterieSauve);
      minuterieSauve = setTimeout(function () { sauverBrouillon(); majStatut(); }, 400);
    });
    form.addEventListener('change', function () { majDepart(); lireForm(); sauverBrouillon(); majStatut(); });

    voile.addEventListener('click', function (e) {
      if (e.target === voile) { fermer(); return; }
      var t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-fermer')) { fermer(); return; }
      if (t.hasAttribute('data-plus')) {
        lireForm();
        if (b.idees.length < MAX_IDEES) b.idees.push('');
        dessinerIdees(); sauverBrouillon();
        var ta = liste.querySelectorAll('textarea'); if (ta.length) ta[ta.length - 1].focus();
        return;
      }
      if (t.hasAttribute('data-moins')) {
        lireForm();
        b.idees.splice(Number(t.getAttribute('data-moins')), 1);
        if (!b.idees.length) b.idees = [''];
        dessinerIdees(); sauverBrouillon(); majStatut();
        return;
      }
      if (t.hasAttribute('data-effacer')) {
        if (!global.confirm('Effacer vos idées de cette tablette ?\nCe qui est déjà envoyé reste gardé.')) return;
        try { sessionStorage.removeItem(CLE_BROUILLON); } catch (er) { /* rien */ }
        b = chargerBrouillon();
        remplir();
        majStatut('Effacé de cette tablette.');
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      lireForm();
      var idees = b.idees.map(function (x) { return propre(x, MAX_IDEE); }).filter(Boolean);
      if (!idees.length) {
        majStatut('Notez au moins une idée.');
        var ta = liste.querySelector('textarea'); if (ta) ta.focus();
        return;
      }
      var valeur = {
        v: 1, id: b.id, prenom: b.prenom, nom: b.nom, equipe: b.equipe,
        idees: idees, inspire: b.inspire.slice(0, 20), depart: b.depart, montrer: b.montrer, maj: Date.now()
      };
      // la base refuse une fiche de plus de 6 000 octets : le dire ici
      if (new Blob([JSON.stringify(valeur)]).size > 5700) { majStatut('C’est trop long pour partir : raccourcissez un peu.'); return; }
      if (!repondreHors('idees', 'fiche', valeur, b.p)) { majStatut('Envoi impossible pour l’instant. Votre brouillon est gardé.'); return; }
      b.envoye = Date.now(); b.modifie = false;
      sauverBrouillon();
      majStatut();
      if (!envoyerBtn.classList.contains('s-idees-pulse') && !document.documentElement.classList.contains('s-reduit')) {
        envoyerBtn.classList.add('s-idees-pulse');
        setTimeout(function () { envoyerBtn.classList.remove('s-idees-pulse'); }, 900);
      }
    });

    /* ---- ouvrir, fermer ---- */
    function ouvrir(auto, fiche) {
      if (/^\d{2}$/.test(fiche || '')) { if (ouvert) lireForm(); b.depart = 'f' + fiche; if (b.envoye) b.modifie = true; sauverBrouillon(); if (ouvert) remplir(); }
      if (ouvert) return;
      ouvert = true;
      dernierFocus = document.activeElement;
      etat.ouvertures = (etat.ouvertures || 0) + 1;
      if (auto) etat.auto = (etat.auto || 0) + 1;
      sauverEtat();
      remplir();
      voile.hidden = false;
      document.documentElement.classList.add('s-idees-ouvert');
      fab.setAttribute('aria-expanded', 'true');
      /* à l'ouverture automatique, pas de clavier qui surgit : le focus va au titre */
      var cible = auto ? voile.querySelector('#s-idees-titre') : (form.prenom.value ? liste.querySelector('textarea') : form.prenom);
      setTimeout(function () { try { (cible || boite).focus({ preventScroll: true }); } catch (e) { /* rien */ } }, 30);
    }
    function fermer() {
      if (!ouvert) return;
      lireForm(); sauverBrouillon();
      ouvert = false;
      voile.hidden = true;
      document.documentElement.classList.remove('s-idees-ouvert');
      fab.setAttribute('aria-expanded', 'false');
      etat.ferme = Date.now(); etat.base = Object.keys(repondues).length;
      sauverEtat();
      majFab();
      if (dernierFocus && dernierFocus.focus) { try { dernierFocus.focus({ preventScroll: true }); } catch (e) { /* rien */ } }
    }
    document.addEventListener('keydown', function (e) {
      if (!ouvert) return;
      if (e.key === 'Escape') { e.preventDefault(); fermer(); return; }
      if (e.key === 'Tab') { // le focus reste dans la fenêtre
        var f = boite.querySelectorAll('button:not([hidden]), input, textarea');
        if (!f.length) return;
        var premier = f[0], dernier = f[f.length - 1];
        if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier.focus(); }
        else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus(); }
      }
    });

    /* ---- l'ouverture automatique ---- */
    function typeDe(id) {
      var d = S.deroule || [];
      for (var i = 0; i < d.length; i++) if (d[i].id === id) return d[i].type;
      return '';
    }
    function compter(etapeId) {
      if (!etapeId || etapeId === 'idees' || etapeId === 'traces' || etapeId === 'reactions') return;
      var t = typeDe(etapeId);
      if (t === 'accueil' || t === 'stats') return;
      repondues[etapeId] = 1;
    }
    function lireMes() {
      var mes = lire(sessionStorage, CLE_MES, {});
      Object.keys(mes || {}).forEach(function (eid) { if (Object.keys(mes[eid] || {}).length) compter(eid); });
    }
    // la fenêtre ne s'ouvre d'elle-même que pendant une étape où la
    // tablette se consulte, jamais sur un vote en direct
    var TYPES_CALMES = ['balade', 'retours'], BALADE_MS = 90000;
    function calme() {
      var a = document.activeElement;
      if (a && a !== document.body && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return false;
      var e = S.etapeCourante ? S.etapeCourante() : null;
      if (!e || TYPES_CALMES.indexOf(e.type) < 0) return false;
      if (e.type === 'balade') {
        var mes = lire(sessionStorage, CLE_MES, {});
        if (!mes || !mes[e.id] || !Object.keys(mes[e.id]).length) return false;
        if (Date.now() - depuisVue < BALADE_MS) return false;   // d'abord, on se promène
      }
      return !document.hidden;
    }
    function verifier() {
      if (ouvert || b.envoye) return;
      var n = Object.keys(repondues).length;
      var premiere = (etat.auto || 0) === 0 && (etat.ouvertures || 0) === 0 && n >= SEUIL;
      var relance = (etat.auto || 0) < 2 && (etat.ouvertures || 0) >= 1 && etat.ferme &&
        n >= Math.max(SEUIL, etat.base || 0) + RELANCE_ETAPES && Date.now() - etat.ferme >= RELANCE_MS &&
        !etat.relance;
      if (!premiere && !relance) return;
      if (minuterie || !calme()) return; // déjà programmée, ou pas le moment
      minuterie = setTimeout(function () {
        minuterie = null;
        if (ouvert || b.envoye || !calme()) return; // on réessaiera au prochain tour
        if (relance) { etat.relance = 1; sauverEtat(); }
        ouvrir(true);
      }, 3000);
    }
    if (typeof S.surReponse === 'function') {
      try { S.surReponse(function (etapeId) { compter(etapeId); verifier(); }); } catch (e) { /* poll seul */ }
    }
    if (typeof S.surEtape === 'function') S.surEtape(majVisible);
    majVisible();
    lireMes();
    setInterval(function () { majVisible(); lireMes(); verifier(); }, 2000);

    majFab();
    var A = global.SeanceIdees;
    A.ouvrir = function (fiche) { ouvrir(false, fiche); };
    A.fermer = fermer;
    A.envoye = function () { return !!b.envoye; };
    /* le 💡 ne se pose jamais sur un bouton (la logique d'envoi.js) */
    if (global.FormationFlottant) global.FormationFlottant(fab, { textes: true, reduire: function (oui) { fab.classList.toggle('s-idees-fab-court', oui); }, inactif: function () { return ouvert || fab.hidden; } });
    A.bouton = function (texte) {
      return '<button type="button" class="s-idees-bouton" data-idees-ouvrir><span aria-hidden="true">💡</span> ' +
        esc(b.envoye ? 'Compléter mes idées' : (texte || 'J’écris mon idée')) + '</button>';
    };
    try { var pq = new URLSearchParams(location.search); if (pq.get('idee') === '1') ouvrir(false, pq.get('depart')); } catch (e) { /* rien */ }
  }

  /* ======================= CONDUCTEUR ======================= */
  function cleRecues() { return 'formation.seance.' + S.salle + '.idees-recues'; }
  function lireFiches() {
    var l = null;
    if (typeof S.reponses === 'function') { try { l = S.reponses('idees', 'fiche'); } catch (e) { l = null; } }
    if (!Array.isArray(l)) { // repli : le magasin copié par le noyau v1
      var M = lire(localStorage, 'formation.seance.' + S.salle, null) || {};
      var c = ((M.rep || {}).idees || {}).fiche || {};
      l = Object.keys(c).map(function (p) { return { p: p, v: c[p] && c[p].v, t: c[p] && c[p].t }; });
    }
    /* la copie de l'onglet du conducteur : un rechargement ne perd rien */
    var gardees = lire(sessionStorage, cleRecues(), []);
    if (Array.isArray(gardees)) l = gardees.concat(l);
    /* une fiche = son id ; la dernière version gagne (une tablette rechargée garde son brouillon) */
    var parId = {};
    l.forEach(function (r) {
      var v = r && r.v;
      if (!v || typeof v !== 'object' || !Array.isArray(v.idees)) return;
      var id = String(v.id || r.p);
      if (!parId[id] || (parId[id].t || 0) < (r.t || 0)) parId[id] = { p: r.p, v: v, t: r.t || v.maj || 0 };
    });
    var r = Object.keys(parId).map(function (k) { return parId[k]; }).sort(function (a, b) { return a.t - b.t; });
    if (S.role === 'conducteur') ecrire(sessionStorage, cleRecues(), r);
    return r;
  }
  function libelleInspi(id) {
    var x = inspiration(id);
    return x ? x.court : String(id);
  }
  /* d'où part l'idée : le titre de la fiche, ou « idée nouvelle » */
  function libelleDepart(d) {
    if (d === 'neuf') return '✨ Idée nouvelle';
    if (!/^f\d{2}$/.test(d || '')) return '';
    var D = global.FORMATION_DONNEES, f = ((D && D.fiches) || []).filter(function (x) { return x.id === d.slice(1); })[0];
    return '🧭 Part de : ' + (f ? f.titre : 'fiche ' + d.slice(1));
  }
  function csv(fiches) {
    function cell(x) {
      var s = String(x == null ? '' : x).replace(/\r?\n/g, ' ');
      if (/^[=+\-@]/.test(s)) s = "'" + s;          // pas de formule à l'ouverture
      return '"' + s.replace(/"/g, '""') + '"';
    }
    var lignes = [['fiche', 'prénom', 'nom', 'équipe', 'n° idée', 'idée', 'part de', 'à l’écran', 'ce qui a inspiré', 'envoyé le'].map(cell).join(';')];
    fiches.forEach(function (f, k) {
      var v = f.v, quand = f.t ? new Date(f.t).toLocaleString('fr-FR') : '';
      var inspi = (v.inspire || []).map(libelleInspi).join(' | ');
      (v.idees.length ? v.idees : ['']).forEach(function (idee, i) {
        lignes.push([k + 1, v.prenom, v.nom, v.equipe, i + 1, idee, libelleDepart(v.depart), v.montrer === true ? 'oui' : 'non', inspi, quand].map(cell).join(';'));
      });
    });
    return '﻿' + lignes.join('\r\n') + '\r\n';
  }

  function conducteur() {
    var encadre = false;
    try { encadre = global.self !== global.top; } catch (e) { encadre = true; }
    var sec = document.getElementById('s-idees-conducteur');
    if (!sec) {
      var asides = document.querySelectorAll('.s-cgrille > aside');
      var hote = asides.length ? asides[asides.length - 1] : document.querySelector('main') || document.body;
      sec = document.createElement('section');
      sec.id = 's-idees-conducteur';
      sec.className = 's-bloc';
      hote.appendChild(sec);
    }
    sec.classList.add('s-bloc');
    sec.classList.add('s-idees-cond');
    sec.setAttribute('aria-labelledby', 's-idees-c-titre');
    sec.innerHTML =
      '<h2 id="s-idees-c-titre"><span aria-hidden="true">💡</span> Idées des collègues <span class="s-prop">privé</span></h2>' +
      '<p class="s-idees-c-n"><b data-n-fiches></b> · <b data-n-idees></b></p>' +
      (encadre ? '' :
        '<details class="s-idees-c-details"><summary>Afficher (avec les noms)</summary><ol class="s-idees-c-liste" data-prive></ol></details>' +
        '<button type="button" class="s-idees-c-export" data-exporter>Exporter en CSV</button>');
    if (!encadre) {
      global.SeanceIdees.fiches = lireFiches;
      global.SeanceIdees.oublier = function () { try { sessionStorage.removeItem(cleRecues()); } catch (e) { /* rien */ } rendre(); };
    }
    var details = sec.querySelector('details');
    var ol = sec.querySelector('.s-idees-c-liste');
    var sig = '';

    function rendre() {
      var fiches = lireFiches();
      var nIdees = fiches.reduce(function (s, f) { return s + f.v.idees.length; }, 0);
      sec.querySelector('[data-n-fiches]').textContent = fiches.length + (fiches.length > 1 ? ' fiches' : ' fiche');
      sec.querySelector('[data-n-idees]').textContent = nIdees + (nIdees > 1 ? ' idées' : ' idée');
      if (!ol) return;
      var s = JSON.stringify(fiches.map(function (f) { return [f.v.id, f.t]; }));
      if (s === sig) return;
      sig = s;
      ol.innerHTML = fiches.length ? fiches.map(function (f) {
        var v = f.v;
        var qui = [v.prenom, v.nom].filter(Boolean).join(' ') || 'sans nom';
        return '<li><p class="s-idees-c-qui"><b>' + esc(qui) + '</b>' + (v.equipe ? ' · ' + esc(v.equipe) : '') +
            (f.t ? ' · ' + new Date(f.t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) : '') +
            (v.montrer === true ? ' · <span class="s-idees-c-oui">📽️ peut être montrée</span>' : '') + '</p>' +
          '<ul>' + v.idees.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
          (libelleDepart(v.depart) ? '<p class="s-idees-c-inspi"><b>' + esc(libelleDepart(v.depart)) + '</b></p>' : '') +
          ((v.inspire || []).length ? '<p class="s-idees-c-inspi">' + v.inspire.map(function (id) { return esc(libelleInspi(id)); }).join(' · ') + '</p>' : '') +
          '</li>';
      }).join('') : '<li class="s-idees-c-vide">Rien pour l’instant.</li>';
    }
    sec.addEventListener('click', function (e) {
      if (!e.target.closest('[data-exporter]')) return;
      var fiches = lireFiches();
      var blob = new Blob([csv(fiches)], { type: 'text/csv;charset=utf-8' });
      var a = document.createElement('a');
      var d = new Date();
      a.href = URL.createObjectURL(blob);
      a.download = 'idees-seance-' + S.salle + '-' + d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2) + '.csv';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    });
    /* « Montrer ma page » ou un écran partagé : la liste se replie d'elle-même après 2 minutes */
    var replier = null;
    if (details) details.addEventListener('toggle', function () {
      clearTimeout(replier);
      if (details.open) replier = setTimeout(function () { details.open = false; }, 120000);
    });
    rendre();
    if (typeof S.surChangement === 'function') S.surChangement(rendre);
    setInterval(rendre, 3000);
  }

  function lancer() {
    if (S.role === 'participer') tablette();
    else if (S.role === 'conducteur') conducteur();
    /* projection : rien, jamais */
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lancer);
  else setTimeout(lancer, 0);
})(window);

} catch (e) { setTimeout(function () { throw e; }); }
/* assets/minuteur.js */
try {
/* ============================================================
 *  minuteur.js — le temps de l'étape, et « c'est bientôt fini »
 *
 *  Chargé par projeter.html et par la tablette (participer.source.html).
 *  Le calcul vit dans Seance.temps() (seance.js) : le téléphone
 *  (telecommande.js) lit le même, donc les deux disent la même chose.
 *
 *  ÉCRAN    ce qui reste, dans le coin de l'en-tête (#s-minuteur) : jaune à
 *           deux minutes de la fin, saumon et « + » quand c'est dépassé.
 *  ALERTE   une étape qui porte options.alerte { a: minutes, titre, texte }
 *           l'affiche à l'écran et sur les tablettes à cette minute-là.
 *           {n} : les minutes qui restent. ecran: false : tablettes seulement.
 *  FICHES   pendant la balade, la tablette est sur une fiche, dans un autre
 *           onglet, et celui de la séance dort : on lui laisse l'heure de
 *           l'alerte dans localStorage['formation.seance.alerte'], et
 *           ../../assets/seance-pont.js l'affiche là-bas.
 * ============================================================ */
(function () {
  'use strict';
  var S = window.Seance;
  if (!S || !S.temps) return;
  var CLE = 'formation.seance.alerte', pose = '', fermee = '', boite = null;

  function alerteDe(t) {
    var a = t && t.etape && t.etape.options && t.etape.options.alerte;
    if (!a || !t.duree || (a.ecran === false && S.role === 'projeter')) return null;
    return { cle: t.etape.id + t.debut, quand: t.debut + a.a * 60000, fin: t.debut + t.duree * 1000,
      titre: String(a.titre || ''), texte: String(a.texte || '') };
  }
  /* le même calcul est dans seance-pont.js, pour les fiches */
  function titreDe(a) {
    var n = Math.max(1, Math.ceil((a.fin - Date.now()) / 60000));
    return a.titre.replace('{n}', n).replace('minutes', n > 1 ? 'minutes' : 'minute');
  }
  function horloge(s) { s = Math.abs(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }

  /* l'heure passée, l'alerte s'efface : le minuteur suffit (les fiches, elles, disent de revenir) */
  function montrer(a) {
    var la = Date.now(), oui = !!a && la >= a.quand && la < a.fin && fermee !== a.cle;
    if (!oui) { if (boite) { boite.remove(); boite = null; } return; }
    if (boite) {
      var tt = titreDe(a), g = boite.querySelector('b');
      if (g.textContent !== tt) g.textContent = tt;
      return;
    }
    boite = document.createElement('div');
    boite.className = 's-bientot'; boite.setAttribute('role', 'status');
    boite.innerHTML = '<span aria-hidden="true">⏳</span><p><b>' + S.esc(titreDe(a)) + '</b> ' + S.esc(a.texte) + '</p>' +
      (S.role === 'participer' ? '<button type="button" aria-label="Fermer ce message">✕</button>' : '');
    var b = boite.querySelector('button');
    if (b) b.addEventListener('click', function () { fermee = a.cle; montrer(null); });
    (S.role === 'projeter' ? document.getElementById('s-cadre') : document.body).appendChild(boite);
  }
  function laisser(a) {                     // pour les onglets des fiches
    var v = a ? JSON.stringify({ salle: S.salle, quand: a.quand, fin: a.fin, titre: a.titre, texte: a.texte }) : '';
    if (v === pose) return;
    pose = v;
    try { if (v) localStorage.setItem(CLE, v); else localStorage.removeItem(CLE); } catch (e) { /* refusé */ }
  }

  function tic() {
    var t = S.role === 'projeter' || S.role === 'participer' ? S.temps() : null;
    var a = alerteDe(t);
    montrer(a);
    if (S.role === 'participer') return laisser(a);
    var m = document.getElementById('s-minuteur');
    if (!m) return;
    m.hidden = !t || !t.duree;
    if (m.hidden) return;
    var avant = t.ecoule < 0;
    m.querySelector('b').textContent = (avant ? 'dans ' : t.reste < 0 ? '+' : '') + horloge(avant ? t.ecoule : t.reste);
    m.classList.toggle('s-bientot-fini', !avant && t.reste >= 0 && t.reste <= 120);
    m.classList.toggle('s-depasse', t.reste < 0);
  }
  setInterval(tic, 500);
  S.surChangement(tic);
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* ../assets/envoi.js */
try {
/* ============================================================
 *  envoi.js — le circuit d'envoi d'un message à Loïc, et le bouton
 *  flottant qui ne gêne jamais.
 *
 *  window.FormationEnvoi { ouverte(), envoyer(id, fiche), uuid() } : un
 *  message = une fiche d'idées dans la salle HUB de la base
 *  (seance_repondre, bdd/schema/063). Loïc seul la lit, dans le conducteur
 *  (seance/index.html?base=1&salle=HUB), panneau « Idées des collègues ».
 *  S'en servent : le formulaire « À vous » (ensemble.js) et « Un mot » sur
 *  une fiche, hors séance (avis-fiche.js). Adresse et clé publique : les
 *  mêmes que seance/assets/seance-supabase.js.
 *
 *  window.FormationFlottant(bouton, opts) : sert aux deux boutons de la
 *  tablette en séance, 💡 (seance/assets/idees.js) et 💛 (reactions.js) ;
 *  ils restent dans leur coin et se réduisent au lieu de bouger.
 * ============================================================ */
(function (global) {
  'use strict';
  if (global.FormationEnvoi) return;
  var URL_PROJET = 'https://ztyvuiaohxekuyjeoaxz.supabase.co';
  var CLE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp0eXZ1aWFvaHhla3V5amVvYXh6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ1NDQzNTIsImV4cCI6MjEwMDEyMDM1Mn0.iBBZiAIec0hSxzAU8FKNe6AO-HeysuxBKXduURBP7Hc';
  var SALLE = 'HUB', ATTENTE = 12000;

  /* ---------- le circuit d'envoi ---------- */
  function uuid() {
    if (global.crypto && crypto.randomUUID) { try { return crypto.randomUUID(); } catch (e) { /* contexte non sûr */ } }
    var b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
    var h = [].map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }
  function rpc(nom, corps) {
    var stop = global.AbortController ? new AbortController() : null;
    var m = setTimeout(function () { if (stop) stop.abort(); }, ATTENTE);
    return fetch(URL_PROJET + '/rest/v1/rpc/' + nom, {
      method: 'POST', cache: 'no-store', signal: stop ? stop.signal : undefined,
      headers: { apikey: CLE_ANON, Authorization: 'Bearer ' + CLE_ANON, 'Content-Type': 'application/json' }, body: JSON.stringify(corps)
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (x) { clearTimeout(m); return x; }, function (e) { clearTimeout(m); throw e; });
  }
  global.FormationEnvoi = {
    uuid: uuid,
    /* la salle existe-t-elle, et est-elle ouverte ? */
    ouverte: function () { return rpc('seance_etat', { p_code: SALLE }).then(function (s) { return !!(s && s.ouverte); }, function () { return false; }); },
    envoyer: function (id, fiche) {
      return rpc('seance_repondre', { p_code: SALLE, p_participant: id, p_reponses: [['idees', 'fiche', fiche]] })
        .then(function (r) { if (!r || !r.ok) throw new Error('refus'); });
    }
  };

  /* ---------- un bouton flottant qui ne bouge pas ----------
     Loïc, 18/12 : les boutons ne se baladent plus. Chacun reste dans son
     coin ; s'il couvre un bouton ou un champ, il se réduit (reduire(true)),
     sans changer de place, et reprend sa taille quand la voie est libre. La
     page garde en bas de quoi faire défiler son contenu au-dessus de lui
     (seance/assets/seance.css, .s-zone).
     opts : reduire(oui) ; entier() le libellé est-il permis ? ; inactif()
     ne rien faire. (textes, entierMax : ignorés, gardés pour l'appel.) */
  var UTILE = 'a[href],button,input,select,textarea,summary,label,[role=button],.f-pont,' +
    '.s-dia-mise,.s-mots-tab-compte';   // des textes à lire : la mise, le compteur de mots
  function couvre(fab, quoi) {
    var r = fab.getBoundingClientRect(), nx = Math.max(2, Math.ceil(r.width / 14)), ny = 4, i, j, k, l;
    for (i = 0; i <= nx; i++) for (j = 0; j <= ny; j++) {
      l = document.elementsFromPoint(r.left + r.width * i / nx, r.top + r.height * j / ny);
      for (k = 0; k < l.length; k++) {
        if (fab.contains(l[k])) continue;
        if (l[k].closest && l[k].closest(quoi)) return true;
        if (/fixed|sticky/.test(getComputedStyle(l[k]).position)) break;   // dessous, rien ne se lit
      }
    }
    return false;
  }
  global.FormationFlottant = function (fab, opts) {
    var o = opts || {}, attente = null;
    fab.style.setProperty('--monte', '0px');
    fab.style.setProperty('--pousse', '0px');
    function ajuster() {
      if (document.hidden || fab.hidden || (o.inactif && o.inactif())) return;
      if (o.entier && !o.entier()) { o.reduire(true); return; }
      o.reduire(false);                       // mesuré à sa taille entière, dans la même image
      if (couvre(fab, UTILE)) o.reduire(true);
    }
    function bientot() { if (!attente) attente = setTimeout(function () { attente = null; ajuster(); }, 250); }
    ['scroll', 'resize', 'load'].forEach(function (t) { global.addEventListener(t, bientot, { passive: true }); });
    if (global.MutationObserver) {
      var ob = new MutationObserver(bientot);
      ob.observe(document.querySelector('main') || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] });
      ob.observe(document.body, { childList: true });
      ob.observe(document.documentElement, { attributes: true });   // taille et espacement du texte (acces.js)
      ob.observe(fab, { attributes: true, attributeFilter: ['hidden'] });
    }
    bientot();
  };
})(window);

} catch (e) { setTimeout(function () { throw e; }); }
/* ../assets/avis-fiche.js */
try {
/* ============================================================
 *  avis-fiche.js — dire ce qu'on pense d'une fiche (Loïc, 17/12/2026) :
 *    ♥ « Ça me parle », 👎 « Ça ne me plaît pas », ✍️ un mot.
 *
 *  Chargé par la bibliothèque (decouvrir.html), les fiches (fiche.html) et
 *  la tablette de la séance (seance/participer.html). ♥ et 👎 s'excluent.
 *
 *  SUR LA TABLETTE (localStorage) :
 *    'formation.favoris'  les ♥, la liste de formation.js : ['21', …]
 *    'formation.retours'  { '21': { non: true, m: 'le mot', s: <salle>, id } }
 *
 *  CE QUI PART :
 *    en séance, l'onglet de la séance relaie (seance/etapes/balade.js) : les
 *    ♥ vont à l'écran ; les 👎 et les mots, au téléphone de Loïc seulement.
 *    « s » : la salle où le mot a été écrit, pour qu'une tablette prêtée à
 *    la deuxième séance ne renvoie pas ceux de la première.
 *    Hors séance, seul le mot part, au bouton Envoyer, par envoi.js (salle HUB).
 *
 *  window.FormationAvis = { html(id, titre), brancher(racine), maj(racine),
 *    lire(id), tous(), basculer(id, 'coeur' | 'non'), CLE }
 *  Événement document 'formation-retours' : un 👎 ou un mot a changé.
 *  Styles : formation.css, préfixe f-avis-.
 * ============================================================ */
(function (global) {
  'use strict';
  if (global.FormationAvis) return;
  var CLE = 'formation.retours', CLE_FAV = 'formation.favoris', MAX = 400, DOUZE_H = 12 * 3600 * 1000;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lireLS(cle, defaut) { try { var x = JSON.parse(global.localStorage.getItem(cle)); return x && typeof x === 'object' ? x : defaut; } catch (e) { return defaut; } }
  function ecrireLS(cle, v) { try { global.localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* refusé */ } }
  function dire(nom) { document.dispatchEvent(new CustomEvent(nom)); }

  /* la salle de la séance en cours, ou '' */
  function salle() {
    if (global.Seance && global.Seance.role === 'participer') return global.Seance.salle;
    try {
      var q = new URLSearchParams(global.location.search).get('seance');
      if (q) return q.toUpperCase();
      var x = JSON.parse(global.sessionStorage.getItem('formation.seance.pont'));
      return x && x.salle && (!x.t || Date.now() - x.t < DOUZE_H) ? x.salle : '';
    } catch (e) { return ''; }
  }

  function tous() { return lireLS(CLE, {}); }
  function lire(id) { var x = tous()[id] || {}; return { non: x.non === true, m: String(x.m || ''), s: x.s || '', id: x.id || '' }; }
  function poser(id, patch) {
    var t = tous(), x = lire(id), k;
    for (k in patch) x[k] = patch[k];
    if (salle()) x.s = salle();
    if (x.non || x.m || x.id || x.s) t[id] = x; else delete t[id];
    ecrireLS(CLE, t); dire('formation-retours');
  }
  function favoris() { var l = lireLS(CLE_FAV, []); return Array.isArray(l) ? l.map(String) : []; }
  function coeur(id) { return global.Formation && global.Formation.favoris ? global.Formation.favoris.a(id) : favoris().indexOf(id) >= 0; }
  function poserCoeur(id, oui) {
    if (coeur(id) === oui) return;
    if (global.Formation && global.Formation.favoris) { global.Formation.favoris.basculer(id); return; }
    var l = favoris().filter(function (x) { return x !== id; });
    if (oui) l.push(id);
    ecrireLS(CLE_FAV, l); dire('formation-favoris');
  }
  function basculer(id, sorte) {
    if (sorte === 'coeur') { var oui = !coeur(id); if (oui && lire(id).non) poser(id, { non: false }); poserCoeur(id, oui); }
    else { var non = !lire(id).non; if (non) poserCoeur(id, false); poser(id, { non: non }); }
  }

  /* les trois boutons d'une fiche ; opts.mot === false : sans « Un mot » */
  function html(id, titre, opts) {
    var x = lire(id), t = esc(titre);
    function b(sorte, ic, nom, oui) {
      return '<button type="button" class="f-avis-b f-avis-' + sorte + '" data-avis="' + sorte + '" aria-pressed="' + oui + '" title="' + nom + '">' +
        '<span class="f-avis-ic" aria-hidden="true">' + ic + '</span><span class="f-avis-t">' + nom + '</span><span class="f-cache"> : ' + t + '</span></button>';
    }
    return '<div class="f-avis" role="group" aria-label="Votre avis" data-avis-fiche="' + esc(id) + '" data-avis-titre="' + t + '">' +
      b('coeur', '♥', 'Ça me parle', coeur(id)) + b('non', '👎', 'Ça ne me plaît pas', x.non) +
      (opts && opts.mot === false ? '' : b('mot', '✍️', x.m ? 'Mon mot' : 'Un mot', !!x.m)) + '</div>';
  }
  function maj(racine) {
    [].forEach.call((racine || document).querySelectorAll('[data-avis-fiche]'), function (g) {
      var id = g.getAttribute('data-avis-fiche'), x = lire(id);
      [].forEach.call(g.querySelectorAll('[data-avis]'), function (b) {
        var s = b.getAttribute('data-avis'), oui = s === 'coeur' ? coeur(id) : s === 'non' ? x.non : !!x.m;
        b.setAttribute('aria-pressed', String(oui));
        if (s === 'mot') b.querySelector('.f-avis-t').textContent = oui ? 'Mon mot' : 'Un mot';
      });
    });
  }
  function brancher(racine) {
    racine.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-avis]'); if (!b || !racine.contains(b)) return;
      var g = b.closest('[data-avis-fiche]'), id = g.getAttribute('data-avis-fiche'), s = b.getAttribute('data-avis');
      e.preventDefault(); e.stopPropagation();
      if (s === 'mot') { ecrire(id, g.getAttribute('data-avis-titre')); return; }
      basculer(id, s); maj();
      if (b.getAttribute('aria-pressed') === 'true') { b.classList.remove('f-avis-bat'); void b.offsetWidth; b.classList.add('f-avis-bat'); }
    });
  }

  /* ---------- la fenêtre « Un mot » ---------- */
  var d = null, ici = null;
  function monter() {
    d = document.createElement('dialog');
    d.className = 'f-avis-boite'; d.setAttribute('aria-labelledby', 'f-avis-titre');
    d.innerHTML = '<form novalidate><div class="f-avis-tete"><h2 id="f-avis-titre">Votre mot</h2><button type="button" data-fermer aria-label="Fermer">✕</button></div>' +
      '<p class="f-avis-sur" data-sur></p>' +
      '<label><span class="f-cache">Votre mot</span><textarea name="m" rows="4" maxlength="' + MAX + '" placeholder="Ce qui vous plaît, ce qui vous gêne, une idée pour votre cours…"></textarea></label>' +
      '<p class="f-avis-mention"><span aria-hidden="true">🔒</span> Sans votre nom. Je suis le seul à le lire. Aucun nom d’élève.</p>' +
      '<p class="f-avis-statut" role="status"></p>' +
      '<button type="submit" class="f-avis-envoi">Envoyer</button></form>';
    document.body.appendChild(d);
    var form = d.querySelector('form'), statut = d.querySelector('.f-avis-statut'), envoi = d.querySelector('.f-avis-envoi');
    function fermer() { if (d.close) d.close(); else d.removeAttribute('open'); }
    d.dire = function (x) { statut.textContent = x; };
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-fermer]')) fermer(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = form.m.value.replace(/\s+\n/g, '\n').trim().slice(0, MAX), x = lire(ici.id);
      if (!m && !x.m) { form.m.focus(); return; }
      function fait() { poser(ici.id, { m: m, id: x.id }); maj(); d.dire(m ? 'C’est envoyé ✓' : 'C’est effacé ✓'); setTimeout(fermer, 900); }
      if (salle() || !global.FormationEnvoi) { fait(); return; }      // en séance : l'onglet de la séance le relaie
      x.id = x.id || global.FormationEnvoi.uuid();
      envoi.disabled = true; d.dire('J’envoie…');
      global.FormationEnvoi.envoyer(x.id, { id: 'f-' + x.id.slice(0, 8), prenom: '', nom: '', equipe: '', idees: ['✍️ Fiche ' + ici.id + ', ' + ici.titre + ' : ' + (m || '(effacé)')], inspire: [], depart: 'f' + ici.id, maj: Date.now() })
        .then(fait, function () { d.dire('L’envoi ne marche pas pour le moment. Votre texte reste ici, réessayez plus tard.'); })
        .then(function () { envoi.disabled = false; });
    });
  }
  function ecrire(id, titre) {
    if (!d) monter();
    ici = { id: id, titre: titre || '' };
    d.querySelector('[data-sur]').textContent = ici.titre;
    d.querySelector('textarea').value = lire(id).m;
    d.dire('');
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }

  global.FormationAvis = { CLE: CLE, html: html, brancher: brancher, maj: maj, lire: lire, tous: tous, basculer: basculer, ecrire: ecrire };
  ['formation-favoris', 'formation-retours'].forEach(function (n) { document.addEventListener(n, function () { maj(); }); });
  global.addEventListener('storage', function (e) { if (e.key === CLE || e.key === CLE_FAV) maj(); });
})(window);

} catch (e) { setTimeout(function () { throw e; }); }
/* etapes/accueil.js */
try {
/* ============================================================
 *  etapes/accueil.js — « On s'installe » (module de la séance)
 *
 *  Projection : le logo de l'établissement en grand, l'accroche, un grand
 *  QR, le compteur de tablettes qui monte en direct (une bulle
 *  à chaque arrivée), et en bas la ligne discrète sur les traces.
 *  Tablette   : le logo, « Je suis là » → ctx.repondre('present', true),
 *               puis attente ; la ligne sur les traces dès le premier écran.
 *  Conducteur : le nombre de présents.
 *  Options    : accroche, traces (texte de la tablette), tracesEcran
 *               (texte de la projection). Sans texte, pas de ligne.
 * ============================================================ */
(function () {
  'use strict';
  if (!window.Seance) return;
  var esc = Seance.esc;
  var EMOJIS = ['👋', '🙌', '✨', '☕', '📱', '🙂'];
  var LOGO_ECRAN = '../assets/img/logo-couleurs-blanc.png';  // fond marine
  var LOGO_TABLETTE = '../assets/img/logo-couleurs.png';     // fond clair
  var ALT = 'Logo de l’établissement';

  function option(ctx, nom) {
    return (ctx.etape.options && ctx.etape.options[nom]) || '';
  }
  function ligneTraces(texte) {
    return texte ? '<p class="s-accueil-traces"><span aria-hidden="true">⏱</span> ' + esc(texte) + '</p>' : '';
  }

  Seance.enregistrer('accueil', {
    projeter: function (el, ctx) {
      var accroche = option(ctx, 'accroche');
      el.innerHTML =
        '<div class="s-accueil">' +
          '<div class="s-accueil-qr">' + Seance.qrSvg(Seance.adresseTablette(), { marge: 1 }) + '</div>' +
          '<div class="s-accueil-droite">' +
            '<img class="s-accueil-logo" src="' + LOGO_ECRAN + '" width="900" height="325" alt="' + ALT + '">' +
            (accroche ? '<p class="s-accueil-accroche">' + esc(accroche) + '</p>' : '') +
            '<p class="s-accueil-consigne">Scannez avec votre iPad</p>' +
            '<div class="s-accueil-compteur" aria-live="polite">' +
              '<span class="s-accueil-nombre">0</span>' +
              '<span class="s-accueil-libelle">tablettes</span>' +
              '<span class="s-accueil-bulles" aria-hidden="true"></span>' +
            '</div>' +
          '</div>' +
          ligneTraces(option(ctx, 'tracesEcran')) +
        '</div>';
      var nombre = el.querySelector('.s-accueil-nombre');
      var libelle = el.querySelector('.s-accueil-libelle');
      var bulles = el.querySelector('.s-accueil-bulles');
      var avant = 0, minuteries = [];
      function maj() {
        var n = ctx.tablettes ? ctx.tablettes() : ctx.participants().length;
        nombre.textContent = n;
        libelle.textContent = n > 1 ? 'tablettes' : 'tablette';
        if (n > avant && !ctx.reduireMouvement) {
          nombre.classList.remove('s-accueil-saute'); void nombre.offsetWidth; nombre.classList.add('s-accueil-saute');
          var arrivees = Math.min(n - avant, 4);
          for (var i = 0; i < arrivees; i++) bulle(i);
        }
        avant = n;
      }
      function bulle(i) {
        if (bulles.childElementCount > 24) return;
        var b = document.createElement('span');
        b.className = 's-accueil-bulle';
        b.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
        b.style.left = (10 + Math.random() * 80) + '%';
        b.style.animationDelay = (i * 0.12) + 's';
        bulles.appendChild(b);
        minuteries.push(setTimeout(function () { b.remove(); }, 2200 + i * 120));
      }
      maj();
      ctx.surChangement(maj);
      return function () { minuteries.forEach(clearTimeout); };
    },

    participer: function (el, ctx) {
      var traces = ligneTraces(option(ctx, 'traces'));
      var logo = '<img class="s-accueil-logo-tab" src="' + LOGO_TABLETTE + '" width="900" height="326" alt="' + ALT + '">';
      function dessiner() {
        if (ctx.maReponse('present')) {
          el.innerHTML =
            '<div class="s-accueil-merci">' +
              '<span class="s-accueil-merci-emoji" aria-hidden="true">🙌</span>' +
              '<p class="s-accueil-merci-titre">Merci !</p>' +
              '<p class="s-accueil-merci-texte">Gardez cette page ouverte.<br>Elle suit l’écran.</p>' +
              traces +
            '</div>';
          return;
        }
        el.innerHTML =
          '<div class="s-accueil-tab">' +
            logo +
            '<p class="s-accueil-bienvenue">Bienvenue !</p>' +
            '<button type="button" class="s-accueil-bouton">Je suis là <span aria-hidden="true">👋</span></button>' +
            traces +
          '</div>';
        el.querySelector('button').addEventListener('click', function () {
          ctx.repondre('present', true);
          dessiner();
        });
      }
      dessiner();
    },

    conducteur: function (el, ctx) {
      el.innerHTML = '<p class="s-accueil-cond"><b class="s-gros-chiffre">0</b> ont touché « Je suis là »</p>';
      var b = el.querySelector('b');
      function maj() { b.textContent = ctx.reponses('present').length; }
      maj();
      ctx.surChangement(maj);
    },

    /* les faux collègues arrivent en une vingtaine de secondes, en vagues */
    simuler: function (p) {
      var a = p.alea();
      return [['present', true, Math.round(400 + a * a * 20000)]];
    }
  });
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* etapes/meteo.js */
try {
/* ============================================================
 *  etapes/meteo.js — « La météo de la salle » (séance du 18/12)
 *
 *  L'AMPHI (options.plan, tout se règle là ; défauts = CONTRAT.md § 3) :
 *    plan: { blocs: [ { id: 'g', places: 4 }, { id: 'c', places: 12 }, { id: 'd', places: 4 } ],
 *            niveaux: 15, zone: { places: 4, niveaux: 3 }, scene: 'bas',
 *            inclinaison: 0, profondeur: 1 }
 *    - les blocs, de gauche à droite, face à l'écran ; un bloc peut avoir
 *      ses propres niveaux ({ id, places, niveaux }) et un nom ({ nom }) ;
 *    - la scène et l'écran sont EN BAS, les niveaux montent ;
 *    - chaque bloc est découpé en zones d'environ zone.places places sur
 *      zone.niveaux niveaux (4 places → 1 zone, 12 → 3, 15 rangs → 5) ;
 *    - profondeur : celle d'un rang, en largeurs de place (dessin) ;
 *    - inclinaison : les blocs latéraux tournés vers la scène (degrés,
 *      0 = droits).
 *
 *  Tablette : 1) « Où êtes-vous dans l'amphi ? » on touche sa zone (ou
 *  « Je reste furtif ») ; 2) sa météo (six boutons, on peut changer
 *  d'avis) ; puis le noyau enchaîne sur le nuage (ctx.enchainer()).
 *    clés : 'place' = { b: id du bloc, x: zone depuis la gauche, y: zone
 *           depuis le bas (0 = devant, près de la scène) } ou null
 *           'meteo' = 'soleil' | 'eclaircies' | 'nuageux' | 'averses' |
 *                     'orage' | 'arcenciel'
 *
 *  Projection, quatre vues (ctx.etat.vue ; touches) :
 *    carte      C ou L  l'amphi vu de haut, zones teintées, un émoji par personne ;
 *                       à gauche, « Les Furtifs » : ceux qui n'ont pas dit leur place
 *    regrouper  R       les émojis s'empilent par type (l'arc-en-ciel avec
 *                       les éclaircies : il compte comme elles)
 *    melanger   M       tous les émojis flottent ensemble, mêlés
 *    bulletin   B       un titre de présentateur, calculé sur les données
 *  Le nuage de mots est porté par cette étape (même écran) ; ses vues
 *  (état de l'étape du nuage ; touches) : P principaux · T tous · X champs.
 *  L'écran (ctx.etat.ecran ; touches 1, 2, 3, 0) :
 *    meteo 1 · partage 2 (météo à gauche, nuage à droite) · nuage 3 ·
 *    auto 0 (défaut : météo seule, puis partagé dès qu'un mot arrive).
 *
 *  Le fil (→) : carte, regrouper, bulletin, puis le nuage en plein écran,
 *  puis l'étape suivante. « Mélanger » est hors du fil. Choisir une vue de la
 *  météo depuis le nuage plein écran ramène la météo.
 *
 *  Animation : des transform sur des éléments posés une fois (fluide à
 *  200 icônes) ; tout est coupé si prefers-reduced-motion.
 *  Contrat : CONTRAT.md § 3-4.
 * ============================================================ */
(function () {
  'use strict';
  var S = window.Seance;
  if (!S || typeof S.enregistrer !== 'function') return;

  /* ---------- les six météos ---------- */
  // score : de 1 (orage) à 5 (grand soleil). L'arc-en-ciel compte comme
  // des éclaircies (groupe, score, teinte) : demande de Loïc du 14/12.
  var METEOS = [
    { id: 'soleil',     e: '☀️', nom: 'Grand soleil', score: 5, groupe: 'soleil',     ciel: 'grand soleil', tendance: 'grand soleil' },
    { id: 'eclaircies', e: '🌤️', nom: 'Éclaircies',   score: 4, groupe: 'eclaircies', ciel: 'éclaircies',   tendance: 'éclaircies' },
    { id: 'nuageux',    e: '☁️', nom: 'Nuageux',      score: 3, groupe: 'nuageux',    ciel: 'nuages',       tendance: 'nuageux' },
    { id: 'averses',    e: '🌧️', nom: 'Averses',      score: 2, groupe: 'averses',    ciel: 'averses',      tendance: 'averses' },
    { id: 'orage',      e: '⛈️', nom: 'Orageux',      score: 1, groupe: 'orage',      ciel: 'orages',       tendance: 'orageux' },
    { id: 'arcenciel',  e: '🌈', nom: 'Arc-en-ciel', sous: 'après la pluie', score: 4, groupe: 'eclaircies', ciel: 'éclaircies', tendance: 'éclaircies' }
  ];
  var PAR_ID = {};
  METEOS.forEach(function (m, i) { m.rang = i; PAR_ID[m.id] = m; });
  var GROUPES = ['soleil', 'eclaircies', 'nuageux', 'averses', 'orage'];

  var VUES = ['carte', 'regrouper', 'melanger', 'bulletin'];
  var TOUCHES_VUE = { c: 'carte', l: 'carte', r: 'regrouper', m: 'melanger', b: 'bulletin' };
  var FIL = ['carte', 'regrouper', 'bulletin'];   // → ; puis le nuage en plein écran
  var TOUCHES_NUAGE = { p: 'principaux', t: 'tous', x: 'champs' };
  var ECRANS = ['meteo', 'partage', 'nuage'];
  var TOUCHES_ECRAN = { '1': 'meteo', '2': 'partage', '3': 'nuage', '0': 'auto' };

  /* ---------- outils ---------- */
  function borne(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function entier(x) { var n = parseInt(x, 10); return isFinite(n) ? n : 0; }
  function cree(tag, cls, texte) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texte != null) n.textContent = texte;
    return n;
  }
  function hache(s) {
    var h = 2166136261;
    s = String(s);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  // un nombre de [0, 1[ fixé par (texte, k) : le léger désordre ne bouge pas d'un rendu à l'autre
  function fixe(s, k) {
    var x = hache(s + '#' + k);
    x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d);
    x ^= x >>> 12; x = Math.imul(x, 0x297a2d39);
    x ^= x >>> 15;
    return (x >>> 0) / 4294967296;
  }
  function majuscule(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function pluriel(n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); }
  function vivant(n) { return n && n.isConnected; }
  function px(x) { return x.toFixed(1) + 'px'; }
  function pc(x) { return (x * 100).toFixed(3) + '%'; }
  function champSaisie(cible) {
    return cible && (/^(INPUT|TEXTAREA|SELECT)$/.test(cible.tagName) || cible.isContentEditable);
  }

  /* ============================================================
   *  LE PLAN DE L'AMPHI
   *  Unités : la largeur d'une place ; un niveau a une profondeur K.
   *  Repère : x vers la droite, y vers le bas ; le bord avant des blocs
   *  (côté scène) est en y = 0, les niveaux montent vers y < 0.
   * ============================================================ */
  var K = 1;         // profondeur d'un rang, en largeurs de place ; réglée par plan.profondeur
  var ALLEE = 1.3;   // largeur d'une allée
  var NOMS_BLOCS = { g: 'gauche', c: 'centre', d: 'droite' };
  var HAUTEURS = ['en bas', 'au milieu', 'en haut'];

  // total réparti en n parts entières presque égales
  function parts(total, n) {
    var out = [], avant = 0;
    for (var i = 1; i <= n; i++) { var c = Math.round(i * total / n); out.push(c - avant); avant = c; }
    return out;
  }
  function cumul(l) { var out = [], a = 0; l.forEach(function (x) { out.push(a); a += x; }); return out; }

  function lirePlan(etape) {
    var o = (etape && etape.options && etape.options.plan) || {};
    var src = Array.isArray(o.blocs) && o.blocs.length ? o.blocs.slice(0, 6)
      : [{ id: 'g', places: 4 }, { id: 'c', places: 12 }, { id: 'd', places: 4 }];
    K = borne(Number(o.profondeur) || 1, 0.5, 3);
    var niveaux = borne(entier(o.niveaux) || 15, 1, 20);
    var z = (o.zone && typeof o.zone === 'object') ? o.zone : {};
    var zp = borne(entier(z.places) || 4, 1, 40), zn = borne(entier(z.niveaux) || 3, 1, 20);
    var incl = o.inclinaison == null ? 0 : borne(Number(o.inclinaison) || 0, 0, 20);
    var n = src.length, blocs = [], parId = {}, x = 0, nZones = 0, places = 0;
    src.forEach(function (b, i) {
      b = b || {};
      var id = String(b.id || ('b' + (i + 1))).slice(0, 12);
      if (parId[id]) id = id + '-' + i;
      var pl = borne(entier(b.places) || 1, 1, 60);
      var niv = borne(entier(b.niveaux) || niveaux, 1, 20);
      var bloc = {
        id: id, i: i, places: pl, niveaux: niv, x0: x,
        nx: borne(Math.round(pl / zp) || 1, 1, pl),
        ny: borne(Math.round(niv / zn) || 1, 1, niv),
        nom: b.nom ? String(b.nom) : (NOMS_BLOCS[id] || (n === 1 ? 'centre' : 'bloc ' + (i + 1)))
      };
      blocs.push(bloc); parId[id] = bloc;
      x += pl + ALLEE; nZones += bloc.nx * bloc.ny; places += pl * niv;
    });
    var largeur = x - ALLEE, milieu = largeur / 2;
    blocs.forEach(function (b) {
      var c = b.x0 + b.places / 2;
      b.cote = Math.abs(c - milieu) < 0.6 ? 0 : (c < milieu ? -1 : 1);
      if (n >= 3) b.angle = b.i === 0 ? -incl : (b.i === n - 1 ? incl : 0);
      else if (n === 2) b.angle = b.i === 0 ? -incl / 2 : incl / 2;
      else b.angle = 0;
      b.sx = parts(b.places, b.nx);
      if (b.cote > 0) b.sx.reverse();     // symétrie gauche / droite
      b.sy = parts(b.niveaux, b.ny);       // y = 0 : devant
      b.cx = cumul(b.sx); b.cy = cumul(b.sy);
      // le pivot : le coin avant, côté allée centrale
      b.pivot = b.angle < 0 ? { x: b.x0 + b.places, y: 0 } : { x: b.x0, y: 0 };
    });
    return { blocs: blocs, parId: parId, largeur: largeur, milieu: milieu, nZones: nZones, places: places };
  }

  function tourner(p, pivot, deg) {
    if (!deg) return { x: p.x, y: p.y };
    var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    var dx = p.x - pivot.x, dy = p.y - pivot.y;
    return { x: pivot.x + dx * c - dy * s, y: pivot.y + dx * s + dy * c };
  }
  // lx : en places depuis le bord gauche du bloc ; ly : en niveaux depuis l'avant
  function pointBloc(b, lx, ly) { return tourner({ x: b.x0 + lx, y: -ly * K }, b.pivot, b.angle); }
  function blocCentral(plan) {
    var best = plan.blocs[0];
    plan.blocs.forEach(function (b) {
      if (Math.abs(b.x0 + b.places / 2 - plan.milieu) < Math.abs(best.x0 + best.places / 2 - plan.milieu)) best = b;
    });
    return best;
  }

  // la boîte englobante de l'amphi (blocs tournés, noms, estrade), en unités
  function geoUnites(plan) {
    var pts = [];
    plan.blocs.forEach(function (b) {
      [[0, 0], [b.places, 0], [0, b.niveaux], [b.places, b.niveaux], [0, -0.8], [b.places, -0.8]]
        .forEach(function (q) { pts.push(pointBloc(b, q[0], q[1])); });
    });
    var c = blocCentral(plan);
    var scene = { x0: c.x0 - 0.4, x1: c.x0 + c.places + 0.4, y0: 0.6, y1: 1.65 };
    pts.push({ x: scene.x0, y: scene.y1 }, { x: scene.x1, y: scene.y1 });
    var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    pts.forEach(function (p) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); });
    x0 -= 0.15; x1 += 0.15; y0 -= 0.15;
    return { x0: x0, y0: y0, w: x1 - x0, h: y1 - y0, scene: scene };
  }

  function lirePlace(v, plan) {
    if (!v || typeof v !== 'object') return null;
    var b = plan.parId[String(v.b)];
    if (!b) return null;
    var x = Number(v.x), y = Number(v.y);
    if (!isFinite(x) || !isFinite(y)) return null;
    return { b: b.id, x: borne(Math.round(x), 0, b.nx - 1), y: borne(Math.round(y), 0, b.ny - 1) };
  }
  // 0 en bas, 1 au milieu, 2 en haut (le centre de la zone, en tiers de l'amphi)
  function hauteurDe(b, y) {
    var f = (b.cy[y] + b.sy[y] / 2) / b.niveaux;
    return f < 1 / 3 ? 0 : (f > 2 / 3 ? 2 : 1);
  }
  function decrire(place, plan) {
    var b = place && plan.parId[place.b];
    if (!b) return 'Mode furtif';
    return majuscule(b.nom) + ' · ' + HAUTEURS[hauteurDe(b, place.y)];
  }

  /* ---------- l'état partagé ---------- */
  function lireVue(ctx) {
    var m = ctx.etat.vue;
    return VUES.indexOf(m) >= 0 ? m : 'carte';
  }
  function lireEcranChoisi(ctx) {
    var e = ctx.etat.ecran;
    return ECRANS.indexOf(e) >= 0 ? e : 'auto';
  }
  // une vue de la météo : elle doit se voir, le nuage plein écran laisse la place
  function poserVue(ctx, m) {
    var patch = { vue: m };
    if (lireEcranChoisi(ctx) === 'nuage') patch.ecran = ecranAvant(ctx);
    ctx.poser(patch);
  }
  // avant : l'écran à retrouver quand on quitte le nuage plein écran
  function poserEcran(ctx, e) {
    var choisi = lireEcranChoisi(ctx);
    ctx.poser(e === 'nuage' && choisi !== 'nuage' ? { ecran: e, avant: choisi } : { ecran: e });
  }
  function ecranAvant(ctx) {
    var e = ctx.etat.avant;
    return e === 'meteo' || e === 'partage' ? e : 'auto';
  }
  // une vue du nuage : elle doit se voir ; « tous les mots » veut tout l'écran
  function poserVueNuage(ctx, ctxNuage, v) {
    if (!ctxNuage) return;
    ctxNuage.poser({ vue: v });
    if (v === 'tous' || ecranEffectif(ctx) === 'meteo') poserEcran(ctx, 'nuage');
  }
  // le clavier, le même sur la projection et le conducteur
  function clavierMeteo(ctx, ctxNuage) {
    return function (e) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || champSaisie(e.target)) return;
      var k = String(e.key).toLowerCase();
      if (TOUCHES_VUE[k]) poserVue(ctx, TOUCHES_VUE[k]);
      else if (TOUCHES_ECRAN[k]) poserEcran(ctx, TOUCHES_ECRAN[k]);
      else if (TOUCHES_NUAGE[k]) poserVueNuage(ctx, ctxNuage(), TOUCHES_NUAGE[k]);
      else return;
      e.preventDefault();
    };
  }
  function idNuage(ctx) {
    var o = ctx && ctx.etape && ctx.etape.options;
    return (o && o.nuage) || (ctx && ctx.etape && ctx.etape.enchainer) || 'nuage';
  }
  // les mots du nuage enchaîné (clés mot, mot1…) : de quoi passer l'écran en partagé
  function motsNuage(ctx) {
    var t = {}, n = 0, gens = {};
    try { t = ctx.toutes(idNuage(ctx)) || {}; } catch (e) { t = {}; }
    Object.keys(t).forEach(function (k) {
      if (!/^mot\d*$/.test(k)) return;
      (t[k] || []).forEach(function (r) {
        if (r && typeof r.v === 'string' && r.v.trim()) { n++; gens[r.p] = 1; }
      });
    });
    return { mots: n, gens: Object.keys(gens).length };
  }
  function ecranEffectif(ctx) {
    var e = lireEcranChoisi(ctx);
    if (e !== 'auto') return e;
    return motsNuage(ctx).mots > 0 ? 'partage' : 'meteo';
  }

  /* une ligne par participant : {p, place|null, aPlace, meteo|null, t} */
  function lireDonnees(ctx, plan) {
    var parP = {};
    (ctx.reponses('place') || []).forEach(function (x) {
      parP[x.p] = { p: x.p, place: lirePlace(x.v, plan), aPlace: true, meteo: null, t: x.t || 0 };
    });
    (ctx.reponses('meteo') || []).forEach(function (x) {
      var d = parP[x.p] || (parP[x.p] = { p: x.p, place: null, aPlace: false, meteo: null, t: x.t || 0 });
      if (PAR_ID[x.v]) d.meteo = x.v;
      if (!d.t || (x.t && x.t < d.t)) d.t = x.t || d.t;
    });
    return Object.keys(parP).map(function (k) { return parP[k]; })
      .sort(function (a, b) { return (a.t - b.t) || (a.p < b.p ? -1 : 1); });
  }

  function statistiques(ids) {
    var compte = {}, groupes = {}, somme = 0, n = 0;
    ids.forEach(function (id) {
      var m = PAR_ID[id];
      if (!m) return;
      compte[id] = (compte[id] || 0) + 1;
      groupes[m.groupe] = (groupes[m.groupe] || 0) + 1;
      somme += m.score; n++;
    });
    var dominant = null;
    GROUPES.forEach(function (g) {
      var k = groupes[g] || 0;
      if (!k) return;
      if (!dominant || k > groupes[dominant] || (k === groupes[dominant] && PAR_ID[g].score > PAR_ID[dominant].score)) dominant = g;
    });
    return { n: n, moy: n ? somme / n : null, dominant: dominant, compte: compte, groupes: groupes };
  }

  // du marine d'orage (1) au jaune de la charte (5), en passant par le gris et le saumon
  var PALIERS = [[98, 106, 154], [96, 146, 158], [176, 182, 204], [246, 178, 132], [255, 206, 68]];
  function teinte(moy, alpha) {
    var x = borne(moy, 1, 5) - 1, i = Math.min(3, Math.floor(x)), f = x - i;
    var a = PALIERS[i], b = PALIERS[i + 1];
    return 'rgba(' + [0, 1, 2].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * f); }).join(',') + ',' + alpha + ')';
  }
  function cielDe(moy) {
    if (moy >= 4.4) return PAR_ID.soleil.ciel;
    if (moy >= 3.6) return PAR_ID.eclaircies.ciel;
    if (moy >= 2.7) return PAR_ID.nuageux.ciel;
    if (moy >= 1.8) return PAR_ID.averses.ciel;
    return PAR_ID.orage.ciel;
  }

  /* ---------- le bulletin (règles et phrases) ---------- */
  function bulletin(donnees, plan) {
    var avecMeteo = donnees.filter(function (d) { return d.meteo; });
    var tout = statistiques(avecMeteo.map(function (d) { return d.meteo; }));
    var res = { titre: '', tendance: null, phrases: [], n: tout.n };
    if (tout.n < 3) { res.titre = 'Premiers relevés en cours'; return res; }
    res.tendance = PAR_ID[tout.dominant];

    // des régions : (en bas, au milieu, en haut) × chaque bloc
    var places = avecMeteo.filter(function (d) { return d.place; });
    var reg = {}, bandes = [[], [], []];
    places.forEach(function (d) {
      var b = plan.parId[d.place.b];
      var h = hauteurDe(b, d.place.y), k = h + '-' + b.id;
      (reg[k] = reg[k] || { h: h, b: b, ids: [] }).ids.push(d.meteo);
      bandes[h].push(d.meteo);
    });
    var seuil = Math.max(2, Math.ceil(places.length * 0.05));
    var regions = Object.keys(reg).map(function (k) {
      var s = statistiques(reg[k].ids);
      return { h: reg[k].h, b: reg[k].b, n: s.n, moy: s.moy };
    }).filter(function (x) { return x.n >= seuil; });
    var moyBandes = bandes.map(function (l) { var s = statistiques(l); return s.n >= seuil ? s.moy : null; });

    function cote(b) { return b.cote < 0 ? 'à gauche' : (b.cote > 0 ? 'à droite' : 'au centre'); }
    function ou(x) {
      // si le reste de la même hauteur a le même temps, on ne nomme que la hauteur
      var memes = regions.filter(function (y) { return y.h === x.h && y.b !== x.b; });
      if (memes.length && memes.every(function (y) { return Math.abs(y.moy - x.moy) < 0.35; })) return HAUTEURS[x.h];
      if (x.h === 1 && x.b.cote === 0) return 'au cœur de l’amphi';
      return HAUTEURS[x.h] + ' ' + cote(x.b);
    }
    var titre = '';
    if (regions.length >= 2) {
      var tri = regions.slice().sort(function (a, b) { return b.moy - a.moy; });
      var haut = tri[0], bas = tri[tri.length - 1];
      var cielHaut = cielDe(haut.moy), cielBas = cielDe(bas.moy);
      if (haut.moy - bas.moy >= 0.6 && cielHaut !== cielBas && ou(haut) !== ou(bas)) {
        titre = majuscule(cielHaut) + ' ' + ou(haut) + ', ' + cielBas + ' ' + ou(bas);
      }
    }
    if (!titre) titre = majuscule(cielDe(tout.moy)) + ' sur tout l’amphi';
    res.titre = titre;

    var c = tout.compte, n = tout.n, ph = [];
    var enBas = moyBandes[0], enHaut = moyBandes[2];
    if (enBas != null && enHaut != null && enBas - enHaut >= 0.4) ph.push('Plus couvert en haut. Les nuages aiment les derniers rangs.');
    else if (enBas != null && enHaut != null && enHaut - enBas >= 0.4) ph.push('Plus de soleil en haut qu’en bas. Tiens, tiens.');
    if (c.orage) ph.push(c.orage > 1 ? '⛈️ Orages isolés : on avance doucement, promis.' : '⛈️ Un orage isolé : on avance doucement, promis.');
    if (c.arcenciel) ph.push(c.arcenciel > 1 ? '🌈 Des arcs-en-ciel : la pluie est derrière vous.' : '🌈 Un arc-en-ciel : la pluie est derrière vous.');
    if ((c.soleil || 0) >= n * 0.35) ph.push('☀️ Indice UV élevé : pensez à vous hydrater.');
    else if (((c.averses || 0) + (c.orage || 0)) >= n * 0.35) ph.push('☂️ Ciel chargé : on ouvre le parapluie ensemble.');
    var sansPlace = avecMeteo.length - places.length;
    if (sansPlace >= 2) ph.push('📍 ' + sansPlace + ' Furtifs : leur météo compte aussi.');
    if (ph.length < 2) ph.push(tout.moy >= 3.6 ? 'Prévision : ça devrait tenir jusqu’à la fin.' : 'Prévision : amélioration attendue d’ici la fin.');
    res.phrases = ph.slice(0, 3);
    return res;
  }

  /* ============================================================
   *  TABLETTE
   * ============================================================ */
  function vueParticipant(el, ctx) {
    var plan = lirePlan(ctx.etape);
    var U = geoUnites(plan);
    var racine = cree('div', 's-meteo-tab');
    el.appendChild(racine);
    var ecran = ctx.maReponse('place') === undefined ? 'place' : 'meteo';
    var minuterie = null;

    function rendre() {
      racine.innerHTML = '';
      racine.setAttribute('data-ecran', ecran);
      if (ecran === 'place') rendrePlace(); else rendreMeteo();
    }

    function rendrePlace() {
      var maPlace = lirePlace(ctx.maReponse('place'), plan);
      racine.appendChild(cree('h2', 's-meteo-q', 'Où êtes-vous dans l’amphi ?'));
      racine.appendChild(cree('p', 's-meteo-sousq', 'Touchez votre zone.'));

      var cadre = cree('div', 's-meteo-amphi-cadre');
      var haut = cree('p', 's-meteo-haut');
      var fl = cree('span', 's-meteo-haut-fl', '↑');
      fl.setAttribute('aria-hidden', 'true');
      haut.appendChild(fl);
      haut.appendChild(document.createTextNode(' Haut de l’amphi'));
      cadre.appendChild(haut);

      var amphi = cree('div', 's-meteo-amphi');
      amphi.style.setProperty('--s-meteo-ratio', (U.w / U.h).toFixed(4));
      amphi.setAttribute('role', 'group');
      amphi.setAttribute('aria-label', 'Plan de l’amphi : l’écran en bas, les derniers rangs en haut');
      plan.blocs.forEach(function (b) {
        var g = cree('div', 's-meteo-tbloc');
        g.style.left = pc((b.x0 - U.x0) / U.w);
        g.style.width = pc(b.places / U.w);
        g.style.top = pc((-b.niveaux * K - U.y0) / U.h);
        g.style.height = pc(b.niveaux * K / U.h);
        if (b.angle) {
          g.style.transformOrigin = b.angle < 0 ? '100% 100%' : '0 100%';
          g.style.transform = 'rotate(' + b.angle + 'deg)';
        }
        g.style.gridTemplateColumns = b.sx.map(function (s) { return s + 'fr'; }).join(' ');
        g.style.gridTemplateRows = b.sy.slice().reverse().map(function (s) { return s + 'fr'; }).join(' ');
        for (var y = b.ny - 1; y >= 0; y--) {
          for (var x = 0; x < b.nx; x++) {
            var z = cree('button', 's-meteo-zone-btn');
            z.type = 'button';
            z.style.gridColumn = String(x + 1);
            z.style.gridRow = String(b.ny - y);
            z.style.setProperty('--sx', b.sx[x]);
            z.style.setProperty('--sy', b.sy[y]);
            z.dataset.b = b.id; z.dataset.x = x; z.dataset.y = y;
            z.setAttribute('aria-label', majuscule(b.nom) + ', ' + HAUTEURS[hauteurDe(b, y)] +
              ', rangs ' + (b.cy[y] + 1) + ' à ' + (b.cy[y] + b.sy[y]) + ' depuis l’écran, zone ' + (x + 1) + ' sur ' + b.nx + ' depuis la gauche');
            var choisi = !!maPlace && maPlace.b === b.id && maPlace.x === x && maPlace.y === y;
            z.setAttribute('aria-pressed', choisi ? 'true' : 'false');
            if (choisi) z.textContent = '📍';
            g.appendChild(z);
          }
        }
        if (b.cote !== 0) g.appendChild(cree('span', 's-meteo-tbloc-nom', majuscule(b.nom)));
        amphi.appendChild(g);
      });
      var sc = U.scene, estrade = cree('div', 's-meteo-testrade');
      estrade.style.left = pc((sc.x0 - U.x0) / U.w);
      estrade.style.width = pc((sc.x1 - sc.x0) / U.w);
      estrade.style.top = pc((sc.y0 - U.y0) / U.h);
      estrade.style.height = pc((sc.y1 - sc.y0) / U.h);
      estrade.appendChild(cree('span', null, 'Écran'));
      amphi.appendChild(estrade);
      amphi.addEventListener('click', function (e) {
        var z = e.target.closest('.s-meteo-zone-btn');
        if (!z) return;
        Array.prototype.forEach.call(amphi.querySelectorAll('.s-meteo-zone-btn'), function (x) {
          x.setAttribute('aria-pressed', 'false'); x.textContent = '';
        });
        z.setAttribute('aria-pressed', 'true');
        z.textContent = '📍';
        ctx.repondre('place', { b: z.dataset.b, x: Number(z.dataset.x), y: Number(z.dataset.y) });
        allerMeteo();
      });
      cadre.appendChild(amphi);
      cadre.appendChild(cree('p', 's-meteo-amphi-note', 'Gauche et droite : face à l’écran.'));
      racine.appendChild(cadre);

      var secret = cree('button', 's-meteo-secret', 'Je reste furtif');
      secret.type = 'button';
      if (ctx.maReponse('place') === null) secret.setAttribute('aria-pressed', 'true');
      secret.addEventListener('click', function () {
        secret.setAttribute('aria-pressed', 'true');
        ctx.repondre('place', null);
        allerMeteo();
      });
      racine.appendChild(secret);
    }

    function allerMeteo() {
      clearTimeout(minuterie);
      minuterie = setTimeout(function () {
        if (!vivant(racine)) return;
        ecran = 'meteo'; rendre();
        var f = racine.querySelector('.s-meteo-choix button');
        if (f) f.focus({ preventScroll: true });
      }, ctx.reduireMouvement ? 120 : 380);
    }

    function rendreMeteo() {
      var maPlace = lirePlace(ctx.maReponse('place'), plan);
      var ligne = cree('p', 's-meteo-maplace');
      ligne.appendChild(cree('span', null, '📍 ' + (maPlace ? decrire(maPlace, plan) : 'Mode furtif')));
      var changer = cree('button', 's-meteo-lien', 'Changer');
      changer.type = 'button';
      changer.addEventListener('click', function () { clearTimeout(minuterie); ecran = 'place'; rendre(); });
      ligne.appendChild(changer);
      racine.appendChild(ligne);
      racine.appendChild(cree('h2', 's-meteo-q', 'Votre météo du jour'));
      var choix = cree('div', 's-meteo-choix');
      var mien = ctx.maReponse('meteo');
      METEOS.forEach(function (m) {
        var b = cree('button', 's-meteo-choix-btn');
        b.type = 'button';
        b.dataset.meteo = m.id;
        b.setAttribute('aria-pressed', mien === m.id ? 'true' : 'false');
        var em = cree('span', 's-meteo-choix-e', m.e);
        em.setAttribute('aria-hidden', 'true');
        b.appendChild(em);
        b.appendChild(cree('span', 's-meteo-choix-nom', m.nom));
        if (m.sous) b.appendChild(cree('span', 's-meteo-choix-sous', m.sous));
        choix.appendChild(b);
      });
      var merci = cree('p', 's-meteo-merci', mien ? 'Vous pouvez changer d’avis.' : '');
      merci.setAttribute('aria-live', 'polite');
      choix.addEventListener('click', function (e) {
        var b = e.target.closest('.s-meteo-choix-btn');
        if (!b) return;
        Array.prototype.forEach.call(choix.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        ctx.repondre('meteo', b.dataset.meteo);
        merci.textContent = 'C’est noté ' + PAR_ID[b.dataset.meteo].e;
        // le noyau passe au nuage ; un court temps pour voir son choix
        clearTimeout(minuterie);
        minuterie = setTimeout(function () {
          if (vivant(racine) && typeof ctx.enchainer === 'function') ctx.enchainer();
        }, ctx.reduireMouvement ? 600 : 1300);
      });
      racine.appendChild(choix);
      racine.appendChild(merci);
    }

    rendre();
    return function quitter() { clearTimeout(minuterie); };
  }

  /* ============================================================
   *  PROJECTION
   * ============================================================ */
  var TAILLE = 64; // taille de base d'une icône (px) ; l'échelle vient du transform

  function vueProjection(el, ctx) {
    var plan = lirePlan(ctx.etape);
    var U = geoUnites(plan);
    var racine = cree('div', 's-meteo-proj');
    if (ctx.reduireMouvement) racine.classList.add('s-meteo-calme');

    var pan = cree('div', 's-meteo-pan');
    var scene = cree('div', 's-meteo-scene');
    var fond = cree('div', 's-meteo-fond');
    var carte = cree('div', 's-meteo-carte');
    var blocsDom = plan.blocs.map(function (b) {
      var n = cree('div', 's-meteo-bloc s-meteo-sans-trans');
      carte.appendChild(n);
      return n;
    });
    var zones = [];
    plan.blocs.forEach(function (b) {
      for (var y = 0; y < b.ny; y++) {
        for (var x = 0; x < b.nx; x++) {
          var z = cree('div', 's-meteo-zone s-meteo-zone-vide s-meteo-sans-trans');
          var ze = cree('span', 's-meteo-zone-e');
          z.appendChild(ze);
          carte.appendChild(z);
          zones.push({ b: b, x: x, y: y, n: z, e: ze, cle: '' });
        }
      }
    });
    var estrade = cree('div', 's-meteo-estrade s-meteo-sans-trans');
    estrade.appendChild(cree('span', null, 'Écran'));
    carte.appendChild(estrade);
    var ailleurs = cree('div', 's-meteo-ailleurs s-meteo-sans-trans');
    ailleurs.appendChild(cree('span', 's-meteo-ailleurs-titre', 'Les Furtifs'));
    carte.appendChild(ailleurs);

    var amas = cree('div', 's-meteo-amas');
    var colonnes = {};
    GROUPES.forEach(function (g) {
      var halo = cree('div', 's-meteo-halo');
      halo.dataset.meteo = g;
      var pluie = null;
      if (g === 'averses' || g === 'orage') {
        // quelques gouttes : des traits qui tombent (transform seulement)
        pluie = cree('div', 's-meteo-pluie');
        for (var k = 0; k < (g === 'orage' ? 16 : 11); k++) {
          var goutte = cree('i');
          goutte.style.left = (4 + fixe(g, k) * 92).toFixed(1) + '%';
          goutte.style.animationDelay = (-fixe(g, k + 50) * 1.4).toFixed(2) + 's';
          goutte.style.animationDuration = (0.9 + fixe(g, k + 90) * 0.6).toFixed(2) + 's';
          pluie.appendChild(goutte);
        }
      }
      var leg = cree('div', 's-meteo-leg');
      leg.dataset.meteo = g;
      var nb = cree('b', 's-meteo-leg-nb', '0');
      var pct = cree('span', 's-meteo-leg-pc', '');
      var nom = cree('span', 's-meteo-leg-nom', PAR_ID[g].nom);
      var dont = cree('span', 's-meteo-leg-dont', '');
      leg.appendChild(nb); leg.appendChild(pct); leg.appendChild(nom); leg.appendChild(dont);
      amas.appendChild(halo);
      if (pluie) amas.appendChild(pluie);
      amas.appendChild(leg);
      colonnes[g] = { halo: halo, pluie: pluie, leg: leg, nb: nb, pc: pct, dont: dont };
    });
    var icones = cree('div', 's-meteo-icones');
    icones.setAttribute('aria-hidden', 'true');
    var panneau = cree('section', 's-meteo-bulletin');
    panneau.setAttribute('aria-live', 'polite');
    var attente = cree('p', 's-meteo-attente', 'Touchez votre zone, puis votre météo.');
    var compte = cree('p', 's-meteo-compte');

    scene.appendChild(fond);
    scene.appendChild(carte);
    scene.appendChild(amas);
    scene.appendChild(icones);
    scene.appendChild(panneau);
    scene.appendChild(attente);
    scene.appendChild(compte);
    pan.appendChild(scene);
    racine.appendChild(pan);
    var boiteNuage = cree('div', 's-meteo-nuage');
    racine.appendChild(boiteNuage);
    el.appendChild(racine);

    var noeuds = {};      // p → { n, f, i, meteo, tr, neuf }
    var vue = lireVue(ctx);
    var ecran = null, quitterNuage = null;
    var donnees = [];
    var W = 0, H = 0;
    var heureBulletin = '';
    var dernierBulletin = '';
    var premiere = true;

    function mesurer() {
      var b = scene.getBoundingClientRect();
      W = b.width; H = b.height;
    }
    // le petit QR du noyau (coin bas droite), en coordonnées de la scène
    function rectQr() {
      var q = document.querySelector('.s-coin-qr');
      if (!q || q.hidden) return null;
      var r = q.getBoundingClientRect(), b = scene.getBoundingClientRect();
      if (!r.width || r.right < b.left || r.left > b.right || r.bottom < b.top || r.top > b.bottom) return null;
      return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height };
    }

    function cadres() {
      var mU = Math.min(W / 100 * 1.4, H / 52);
      racine.style.setProperty('--m-u', mU.toFixed(2) + 'px');
      var m = Math.max(8, Math.min(W, H) * 0.025);
      var qr = rectQr();
      var compteH = mU * 3.6;
      var G = { m: m, mU: mU, qr: qr, compteH: compteH, large: W / H > 1.45 };
      if (G.large) {
        var colW = W * 0.11;
        G.ailleurs = { x: m, y: compteH + m * 0.6, w: colW, h: Math.max(mU * 8, H - compteH - m * 1.6 - H * 0.12) };
        var marge = colW + m * 2.2;
        G.amphi = { x: marge, y: m * 0.6, w: W - 2 * marge, h: H - m * 1.2 };
      } else {
        G.ailleurs = { x: m, y: compteH + m * 0.3, w: W - 2 * m, h: H * 0.13 };
        var y = G.ailleurs.y + G.ailleurs.h + m * 0.8;
        G.amphi = { x: m, y: y, w: W - 2 * m, h: H - y - m * 0.6 };
      }
      if (qr) {
        var A = G.amphi;
        if (qr.x < A.x + A.w && qr.y < A.y + A.h) {
          var d = A.x + A.w - (qr.x - m * 0.5);
          if (d > 0) { A.x += d; A.w -= 2 * d; }
        }
      }
      if (!G.large) {
        // l'amphi est limité par la largeur : la bande et l'amphi se centrent ensemble
        var hA = U.h * Math.min(G.amphi.w / U.w, G.amphi.h / U.h), reste = G.amphi.h - hA;
        if (reste > 0) { G.ailleurs.y += reste / 2; G.amphi.y += reste / 2; G.amphi.h = hA; }
      }
      return G;
    }

    // l'amphi en pixels : échelle s, puis un point en unités → un point de la scène
    function cadrer(R) {
      var s = Math.min(R.w / U.w, R.h / U.h);
      var ox = R.x + (R.w - U.w * s) / 2 - U.x0 * s;
      var oy = R.y + (R.h - U.h * s) / 2 - U.y0 * s;
      return { s: s, px: function (p) { return { x: ox + p.x * s, y: oy + p.y * s }; } };
    }

    function noeud(d) {
      var x = noeuds[d.p];
      if (x) return x;
      var n = cree('span', 's-meteo-p s-meteo-sans-trans');
      var f = cree('span', 's-meteo-p-f');
      var i = cree('span', 's-meteo-p-i');
      f.appendChild(i);
      n.appendChild(f);
      n.style.transitionDelay = Math.round(fixe(d.p, 9) * 320) + 'ms';
      // la dérive propre à chacun (vue « mélanger »)
      f.style.setProperty('--fx', ((fixe(d.p, 21) - 0.5) * 70).toFixed(1) + 'px');
      f.style.setProperty('--fy', ((fixe(d.p, 22) - 0.5) * 56).toFixed(1) + 'px');
      f.style.setProperty('--fr', ((fixe(d.p, 23) - 0.5) * 22).toFixed(1) + 'deg');
      f.style.animationDuration = (7 + fixe(d.p, 24) * 7).toFixed(2) + 's';
      f.style.animationDelay = (-fixe(d.p, 25) * 14).toFixed(2) + 's';
      icones.appendChild(n);
      x = noeuds[d.p] = { n: n, f: f, i: i, meteo: undefined, tr: '', neuf: true };
      return x;
    }

    function poser(x, cx, cy, d, visible) {
      var s = d / TAILLE;
      var tr = 'translate(' + (cx - TAILLE / 2).toFixed(1) + 'px,' + (cy - TAILLE / 2).toFixed(1) + 'px) scale(' + (visible ? s : s * 0.2).toFixed(3) + ')';
      if (tr !== x.tr) { x.n.style.transform = tr; x.tr = tr; }
      x.n.classList.toggle('s-meteo-cache', !visible);
    }

    function majIcone(x, d) {
      var m = d.meteo;
      if (m !== x.meteo) {
        var avant = x.meteo;
        x.meteo = m;
        x.i.textContent = m ? PAR_ID[m].e : '';
        x.n.classList.toggle('s-meteo-p-vide', !m);
        if (m && (avant !== undefined || x.neuf)) {
          x.i.classList.remove('s-meteo-pop');
          void x.i.offsetWidth;
          x.i.classList.add('s-meteo-pop');
        }
      }
    }

    // n icônes rangées dans un rectangle w × h (repère local), léger désordre
    function grilleLocale(liste, w, h, dMax, cb) {
      var n = liste.length;
      if (!n) return;
      var kc = Math.max(1, Math.ceil(Math.sqrt(n * w / h)));
      var kr = Math.ceil(n / kc);
      var dz = Math.min(dMax, (w / kc) * 0.94, (h / kr) * 0.94);
      var pxc = w / kc, pyc = h / kr;
      liste.forEach(function (d, k) {
        var col = k % kc, row = Math.floor(k / kc);
        var dansRang = row === kr - 1 ? n - row * kc : kc;
        var decal = (kc - dansRang) * pxc / 2;
        var u = decal + (col + 0.5) * pxc + (fixe(d.p, 1) - 0.5) * pxc * 0.26;
        var v = (row + 0.5) * pyc + (fixe(d.p, 2) - 0.5) * pyc * 0.26;
        cb(d, u, v, dz);
      });
    }

    function disposerCarte(G) {
      var C = cadrer(G.amphi), s = C.s, gap = 0.16;
      var parZone = {}, sansPlace = [];
      donnees.forEach(function (d) {
        if (d.place) (parZone[d.place.b + ',' + d.place.x + ',' + d.place.y] = parZone[d.place.b + ',' + d.place.x + ',' + d.place.y] || []).push(d);
        else sansPlace.push(d);
      });
      // les blocs : des rangées de places (points), tournées vers la scène
      plan.blocs.forEach(function (b, i) {
        var tl = C.px(pointBloc(b, 0, b.niveaux)), st = blocsDom[i].style;
        st.width = px(b.places * s); st.height = px(b.niveaux * K * s);
        st.transform = 'translate(' + px(tl.x) + ',' + px(tl.y) + ') rotate(' + b.angle + 'deg)';
        st.backgroundSize = px(s) + ' ' + px(K * s) + ',' + px(s) + ' ' + px(K * s);
      });
      var dBase = Math.min(s * 1.05, H * 0.085);
      zones.forEach(function (z) {
        var b = z.b;
        var tl = C.px(tourner({ x: b.x0 + b.cx[z.x] + gap / 2, y: -(b.cy[z.y] + b.sy[z.y]) * K + gap / 2 }, b.pivot, b.angle));
        var w = (b.sx[z.x] - gap) * s, h = (b.sy[z.y] * K - gap) * s;
        var a = b.angle * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
        var st = z.n.style;
        st.width = px(w); st.height = px(h);
        st.transform = 'translate(' + px(tl.x) + ',' + px(tl.y) + ') rotate(' + b.angle + 'deg)';
        z.e.style.fontSize = px(Math.min(w, h) * 0.6);
        var liste = parZone[b.id + ',' + z.x + ',' + z.y] || [];
        var stat = statistiques(liste.map(function (d) { return d.meteo; }));
        var cle = stat.n ? stat.moy.toFixed(2) + stat.dominant : (liste.length ? 'arrivee' : '');
        if (cle !== z.cle) {
          z.cle = cle;
          z.n.classList.toggle('s-meteo-zone-vide', !stat.n);
          z.n.classList.toggle('s-meteo-zone-arrivee', !stat.n && liste.length > 0);
          st.background = stat.n ? 'linear-gradient(160deg,' + teinte(stat.moy, 0.66) + ',' + teinte(stat.moy, 0.4) + ')' : '';
          z.e.textContent = stat.n ? PAR_ID[stat.dominant].e : '';
        }
        grilleLocale(liste, w, h, dBase, function (d, u, v, dz) {
          var x = noeud(d); majIcone(x, d);
          poser(x, tl.x + u * ca - v * sa, tl.y + u * sa + v * ca, d.meteo ? dz : dz * 0.55, true);
        });
      });
      // l'estrade : la scène et l'écran, en bas
      var e0 = C.px({ x: U.scene.x0, y: U.scene.y0 }), e1 = C.px({ x: U.scene.x1, y: U.scene.y1 });
      estrade.style.transform = 'translate(' + px(e0.x) + ',' + px(e0.y) + ')';
      estrade.style.width = px(e1.x - e0.x); estrade.style.height = px(e1.y - e0.y);
      // les Furtifs : ceux qui n'ont pas dit leur place
      var A = G.ailleurs, titreH = G.large ? G.mU * 4.2 : G.mU * 2.6;
      ailleurs.style.transform = 'translate(' + px(A.x) + ',' + px(A.y) + ')';
      ailleurs.style.width = px(A.w); ailleurs.style.height = px(A.h);
      ailleurs.classList.toggle('s-meteo-ailleurs-vide', !sansPlace.length);
      ailleurs.classList.toggle('s-meteo-ailleurs-bande', !G.large);
      var zi = G.large ? { x: A.x, y: A.y + titreH, w: A.w, h: A.h - titreH }
                       : { x: A.x + A.w * 0.24, y: A.y, w: A.w * 0.76, h: A.h };
      grilleLocale(sansPlace, zi.w * 0.94, zi.h * 0.9, dBase, function (d, u, v, dz) {
        var x = noeud(d); majIcone(x, d);
        poser(x, zi.x + zi.w * 0.03 + u, zi.y + zi.h * 0.05 + v, d.meteo ? dz : dz * 0.55, true);
      });
    }

    function disposerAmas(G) {
      var m = G.m, mU = G.mU;
      var legH = mU * 7.4;
      var haut = H * 0.05;
      var y0 = H - legH - m * 0.4;          // le sol des tas
      var dispo = y0 - haut;
      var xd = W - m;
      if (G.qr && G.qr.y < H) xd = Math.min(xd, G.qr.x - m * 0.6);
      var lcol = (xd - m) / GROUPES.length;
      var largeurTas = lcol * 0.84;
      var groupes = {};
      GROUPES.forEach(function (g) { groupes[g] = []; });
      donnees.forEach(function (d) { if (d.meteo) groupes[PAR_ID[d.meteo].groupe].push(d); });
      // l'arc-en-ciel couronne le tas des éclaircies
      groupes.eclaircies.sort(function (a, b) { return (a.meteo === 'arcenciel') - (b.meteo === 'arcenciel') || (a.t - b.t); });
      var total = 0, max = 0;
      GROUPES.forEach(function (g) { total += groupes[g].length; max = Math.max(max, groupes[g].length); });
      // la plus grande icône qui laisse tenir le plus haut des tas
      var dIco = Math.min(H * 0.08, largeurTas / 3);
      while (dIco > 8) {
        var parRang = Math.max(1, Math.floor(largeurTas / dIco));
        if (Math.ceil(max / parRang) * dIco * 0.86 + dIco * 0.3 <= dispo) break;
        dIco -= 1;
      }
      var parRangF = Math.max(1, Math.floor(largeurTas / dIco));
      GROUPES.forEach(function (g, i) {
        var gx = m + i * lcol;
        var cx = gx + lcol / 2;
        var liste = groupes[g];
        var n = liste.length;
        var hauteur = Math.ceil(n / parRangF) * dIco * 0.86 + dIco * 0.2;
        liste.forEach(function (d, k) {
          var row = Math.floor(k / parRangF), col = k % parRangF;
          var dansRang = Math.min(parRangF, n - row * parRangF);
          var decal = (row % 2) ? dIco * 0.25 : -dIco * 0.25;
          if (dansRang * dIco + Math.abs(decal) * 2 > largeurTas) decal = 0;
          var x0 = cx - dansRang * dIco / 2 + (col + 0.5) * dIco + decal + (fixe(d.p, 3) - 0.5) * dIco * 0.18;
          var y1 = y0 - dIco * 0.55 - row * dIco * 0.86 + (fixe(d.p, 4) - 0.5) * dIco * 0.14;
          var x = noeud(d); majIcone(x, d);
          poser(x, x0, y1, dIco, true);
        });
        var col = colonnes[g];
        var hh = Math.max(hauteur, dIco);
        col.halo.style.cssText = 'transform:translate(' + px(gx) + ',' + px(y0 - hh * 1.25) + ');width:' + px(lcol) + ';height:' + px(hh * 1.35);
        col.halo.classList.toggle('s-meteo-eteint', !n);
        if (col.pluie) {
          var hp = Math.max(0, (y0 - hauteur) - haut - dIco * 0.4);
          col.pluie.style.cssText = 'transform:translate(' + px(gx + lcol * 0.12) + ',' + px(haut) + ');width:' + px(lcol * 0.76) + ';height:' + px(hp);
          col.pluie.classList.toggle('s-meteo-eteint', !n);
        }
        col.leg.style.cssText = 'transform:translate(' + px(gx) + ',' + px(y0 + H * 0.015) + ');width:' + px(lcol);
        col.nb.textContent = String(n);
        col.pc.textContent = total ? Math.round(100 * n / total) + ' %' : '';
        var arcs = g === 'eclaircies' ? liste.filter(function (d) { return d.meteo === 'arcenciel'; }).length : 0;
        col.dont.textContent = arcs ? 'dont ' + arcs + ' 🌈' : '';
        col.leg.classList.toggle('s-meteo-leg-zero', !n);
      });
      cacherSansMeteo(dIco);
    }

    // tous ensemble, mêlés : une grille large, des places tirées au sort, une dérive douce
    function disposerMelange(G) {
      var m = G.m;
      var avec = donnees.filter(function (d) { return d.meteo; });
      var n = avec.length;
      var Z = { x: m, y: G.compteH + m * 0.2, w: W - 2 * m, h: H - G.compteH - m * 1.1 };
      var qr = G.qr ? { x: G.qr.x - m, y: G.qr.y - m, w: G.qr.w + 2 * m, h: G.qr.h + 2 * m } : null;
      var cols = 1, rows = 1, cellules = [];
      if (n) {
        var cible = Math.ceil(n * 1.12) + 2;
        cols = Math.max(1, Math.round(Math.sqrt(cible * Z.w / Z.h)));
        for (var essai = 0; essai < 40; essai++) {
          rows = Math.max(1, Math.ceil(cible / cols));
          cellules = [];
          var cw0 = Z.w / cols, ch0 = Z.h / rows;
          for (var r = 0; r < rows; r++) {
            for (var c = 0; c < cols; c++) {
              var cx = Z.x + (c + 0.5) * cw0, cy = Z.y + (r + 0.5) * ch0;
              if (qr && cx > qr.x && cy > qr.y) continue;
              cellules.push({ x: cx, y: cy, k: fixe('cellule', r * 997 + c) });
            }
          }
          if (cellules.length >= n) break;
          cible += Math.max(2, Math.ceil(n * 0.05));
        }
      }
      var cw = Z.w / cols, ch = Z.h / rows;
      var dIco = Math.min(H * 0.1, Math.min(cw, ch) * 0.8);
      cellules.sort(function (a, b) { return a.k - b.k; });
      avec.slice().sort(function (a, b) { return fixe(a.p, 11) - fixe(b.p, 11); }).forEach(function (d, k) {
        var cel = cellules[k % Math.max(1, cellules.length)];
        if (!cel) return;
        var x = noeud(d); majIcone(x, d);
        poser(x, cel.x + (fixe(d.p, 12) - 0.5) * cw * 0.34, cel.y + (fixe(d.p, 13) - 0.5) * ch * 0.34, dIco, true);
      });
      var st = statistiques(avec.map(function (d) { return d.meteo; }));
      fond.style.background = st.n
        ? 'radial-gradient(60% 70% at 50% 55%,' + teinte(st.moy, 0.34) + ',' + teinte(st.moy, 0.08) + ' 60%, rgba(0,0,0,0) 80%)'
        : '';
      cacherSansMeteo(dIco);
    }

    // ceux qui n'ont pas (encore) de météo s'effacent sur place
    function cacherSansMeteo(dIco) {
      donnees.forEach(function (d) {
        if (d.meteo) return;
        var x = noeud(d); majIcone(x, d);
        var cx = W / 2, cy = H / 2;
        if (x.tr) {
          var mm = /translate\(([-\d.]+)px,([-\d.]+)px\)/.exec(x.tr);
          if (mm) { cx = Number(mm[1]) + TAILLE / 2; cy = Number(mm[2]) + TAILLE / 2; }
        }
        poser(x, cx, cy, dIco * 0.5, false);
      });
    }

    function rendreBulletin() {
      var b = bulletin(donnees, plan);
      var cle = JSON.stringify([b.titre, b.tendance && b.tendance.id, b.phrases, heureBulletin]);
      if (cle === dernierBulletin) return;
      dernierBulletin = cle;
      panneau.innerHTML = '';
      var tete = cree('div', 's-meteo-bul-tete');
      tete.appendChild(cree('p', 's-meteo-bul-tag', 'Bulletin de la salle · ' + heureBulletin));
      var logo = cree('img', 's-meteo-bul-logo');
      logo.src = '../assets/img/logo-court-couleurs-blanc.png';
      logo.alt = '';
      logo.decoding = 'async';
      logo.addEventListener('error', function () { logo.remove(); });
      tete.appendChild(logo);
      panneau.appendChild(tete);
      panneau.appendChild(cree('h2', 's-meteo-bul-titre', b.titre));
      if (b.tendance) {
        var t = cree('p', 's-meteo-bul-tendance');
        t.appendChild(cree('span', null, 'Tendance : ' + b.tendance.tendance + ' '));
        t.appendChild(cree('span', 's-meteo-bul-e', b.tendance.e));
        panneau.appendChild(t);
      }
      if (b.phrases.length) {
        var ul = cree('ul', 's-meteo-bul-phrases');
        b.phrases.forEach(function (p) { ul.appendChild(cree('li', null, p)); });
        panneau.appendChild(ul);
      }
    }

    // le nuage se monte à la première demande, dans le panneau de droite
    function ctxNuage() {
      if (!quitterNuage) quitterNuage = ctx.monter(idNuage(ctx), boiteNuage);
      return quitterNuage.ctx;
    }

    function majEcran() {
      var e = ecranEffectif(ctx);
      if (e !== 'meteo') ctxNuage();
      if (e === ecran) return false;
      ecran = e;
      racine.setAttribute('data-ecran', e);
      return true;
    }

    function disposer() {
      if (!vivant(racine)) return;
      majEcran();
      mesurer();
      if (!W || !H) return;
      donnees = lireDonnees(ctx, plan);
      var avecMeteo = donnees.filter(function (d) { return d.meteo; }).length;
      compte.innerHTML = '';
      compte.appendChild(cree('b', null, String(avecMeteo)));
      compte.appendChild(document.createTextNode(avecMeteo > 1 ? ' relevés' : ' relevé'));
      racine.setAttribute('data-vue', vue);
      attente.hidden = !(donnees.length === 0 && (vue === 'carte' || vue === 'melanger'));
      // ceux qui ont disparu (remise à zéro)
      var presents = {};
      donnees.forEach(function (d) { presents[d.p] = true; });
      Object.keys(noeuds).forEach(function (p) {
        if (!presents[p]) { noeuds[p].n.remove(); delete noeuds[p]; }
      });
      var G = cadres();
      disposerCarte(G);   // garde les zones à jour pour le retour à la carte
      if (vue === 'regrouper') disposerAmas(G);
      else if (vue === 'melanger') disposerMelange(G);
      else if (vue === 'bulletin') rendreBulletin();
      // le bandeau du bulletin s'arrête avant le petit QR du coin
      var marge = W * 0.06, droite = marge;
      if (G.qr && G.qr.x < W - marge) droite = Math.max(marge, W - G.qr.x + G.m * 0.6);
      panneau.style.left = px(marge); panneau.style.right = px(droite);
      // les nouveaux arrivent à leur place, sans voler depuis le coin
      var neufs = [];
      Object.keys(noeuds).forEach(function (p) { if (noeuds[p].neuf) { noeuds[p].neuf = false; neufs.push(noeuds[p].n); } });
      if (premiere) {
        premiere = false;
        neufs = neufs.concat(blocsDom, zones.map(function (z) { return z.n; }), [estrade, ailleurs]);
      }
      if (neufs.length) {
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { neufs.forEach(function (n) { n.classList.remove('s-meteo-sans-trans'); }); });
        });
      }
    }

    function appliquerVue(m) {
      if (VUES.indexOf(m) < 0 || m === vue) return;
      vue = m;
      if (m === 'bulletin') {
        var h = new Date();
        heureBulletin = h.getHours() + ' h ' + ('0' + h.getMinutes()).slice(-2);
      }
      disposer();
    }
    function appliquerEtat() {
      appliquerVue(lireVue(ctx));
      if (majEcran()) disposer();
    }

    var clavier = clavierMeteo(ctx, ctxNuage);
    document.addEventListener('keydown', clavier);

    var desabos = [];
    desabos.push(ctx.surChangement(disposer));
    desabos.push(ctx.surEtat(appliquerEtat));
    // filet : un état reçu sans événement (page ouverte en retard)
    var veille = setInterval(function () {
      if (!vivant(racine)) { clearInterval(veille); return; }
      appliquerEtat();
    }, 400);
    var ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(function () { disposer(); }); ro.observe(scene); }
    else window.addEventListener('resize', disposer);

    if (vue === 'bulletin') { var h0 = new Date(); heureBulletin = h0.getHours() + ' h ' + ('0' + h0.getMinutes()).slice(-2); }
    disposer();

    return function quitter() {
      document.removeEventListener('keydown', clavier);
      clearInterval(veille);
      desabos.forEach(function (f) { if (typeof f === 'function') f(); });
      if (ro) ro.disconnect(); else window.removeEventListener('resize', disposer);
      if (quitterNuage) quitterNuage();
    };
  }

  /* ============================================================
   *  CONDUCTEUR
   * ============================================================ */
  var LIB_VUES = { carte: ['🗺️ Localiser', 'C'], regrouper: ['🧲 Regrouper', 'R'], bulletin: ['📺 Bulletin', 'B'], melanger: ['🌀 Mélanger', 'M'] };
  var LIB_ECRANS = { auto: ['Auto', '0'], meteo: ['Météo', '1'], partage: ['Partagé', '2'], nuage: ['Nuage', '3'] };

  function vueConducteur(el, ctx) {
    var plan = lirePlan(ctx.etape);
    var racine = cree('div', 's-meteo-cond');
    var quitterNuage = null;

    function rangee(titre, boutons) {
      var r = cree('div', 's-meteo-cond-rang');
      r.appendChild(cree('span', 's-meteo-cond-etiq', titre));
      var g = cree('div', 's-meteo-cond-modes');
      g.setAttribute('role', 'group');
      g.setAttribute('aria-label', titre);
      boutons.forEach(function (x) {
        var b = cree('button', 's-meteo-cond-btn');
        b.type = 'button'; b.dataset.id = x.id;
        b.appendChild(cree('span', null, x.nom + ' '));
        b.appendChild(cree('kbd', null, x.touche));
        b.addEventListener('click', function () { x.faire(x.id); maj(); });
        g.appendChild(b);
      });
      r.appendChild(g);
      racine.appendChild(r);
      return g;
    }
    // choisi : la vue retenue ; à l'écran : elle s'y voit en ce moment
    function marquer(g, choisi, visible) {
      Array.prototype.forEach.call(g.children, function (b) {
        var oui = b.dataset.id === choisi;
        b.setAttribute('aria-pressed', oui ? 'true' : 'false');
        b.classList.toggle('s-meteo-cond-hors', oui && !visible);
        b.title = oui && !visible ? 'Choisi, pas à l’écran' : '';
      });
    }
    var vues = rangee('Météo', ['carte', 'regrouper', 'bulletin', 'melanger'].map(function (k) {
      return { id: k, nom: LIB_VUES[k][0], touche: LIB_VUES[k][1], faire: function (m) { poserVue(ctx, m); } };
    }));
    var vuesNuage = rangee('Nuage', (window.SeanceNuage ? window.SeanceNuage.VUES : []).map(function (v) {
      return { id: v.id, nom: v.nom, touche: v.touche, faire: function (m) { poserVueNuage(ctx, quitterNuage && quitterNuage.ctx, m); } };
    }));
    var ecrans = rangee('Écran', ['auto', 'meteo', 'partage', 'nuage'].map(function (k) {
      return { id: k, nom: LIB_ECRANS[k][0], touche: LIB_ECRANS[k][1], faire: function (e) { poserEcran(ctx, e); } };
    }));
    var suite = cree('p', 's-meteo-cond-suite');
    racine.appendChild(suite);

    var bloc = cree('div', 's-meteo-cond-deux');
    // le pilotage du nuage, toujours ouvert : masquer un mot, ranger les champs
    var hoteNuage = cree('div', 's-meteo-cond-nuage');
    bloc.appendChild(hoteNuage);
    var cote = cree('div', 's-meteo-cond-col');
    bloc.appendChild(cote);
    var decompte = cree('ul', 's-meteo-cond-compte');
    decompte.setAttribute('aria-label', 'Décompte par météo');
    cote.appendChild(decompte);
    var lieux = cree('p', 's-meteo-cond-lieux');
    cote.appendChild(lieux);
    var apercu = cree('div', 's-meteo-cond-apercu');
    cote.appendChild(apercu);
    racine.appendChild(bloc);
    el.appendChild(racine);
    quitterNuage = ctx.monter(idNuage(ctx), hoteNuage, 'conducteur');

    function maj() {
      if (!vivant(racine)) return;
      var v = lireVue(ctx), choisi = lireEcranChoisi(ctx), eff = ecranEffectif(ctx);
      marquer(vues, v, eff !== 'nuage');
      if (window.SeanceNuage) marquer(vuesNuage, window.SeanceNuage.lireVue(ctx.etatDe(idNuage(ctx))), eff !== 'meteo');
      marquer(ecrans, choisi, true);
      Array.prototype.forEach.call(ecrans.children, function (b) {
        b.classList.toggle('s-meteo-cond-effectif', choisi === 'auto' && b.dataset.id === eff);
      });
      var apres = suivant(ctx);
      suite.textContent = '→ ' + (apres === 'nuage' ? '☁️ Le nuage, en plein écran' : (apres ? LIB_VUES[apres][0] : 'Étape suivante'));
      var donnees = lireDonnees(ctx, plan);
      var st = statistiques(donnees.map(function (d) { return d.meteo; }).filter(Boolean));
      decompte.innerHTML = '';
      METEOS.forEach(function (m) {
        var li = cree('li', null);
        li.title = m.nom;
        li.appendChild(cree('span', 's-meteo-cond-e', m.e));
        li.appendChild(cree('b', null, String(st.compte[m.id] || 0)));
        decompte.appendChild(li);
      });
      var places = donnees.filter(function (d) { return d.place; }).length;
      var sansMeteo = donnees.filter(function (d) { return !d.meteo; }).length;
      lieux.textContent = pluriel(st.n, 'météo') + ' · ' + pluriel(places, 'placé') + ' · ' + pluriel(donnees.length - places, 'furtif') + ' · ' + sansMeteo + ' en cours';
      var b = bulletin(donnees, plan);
      apercu.innerHTML = '';
      apercu.appendChild(cree('b', null, '📺 ' + b.titre));
      if (b.tendance) apercu.appendChild(cree('span', null, 'Tendance : ' + b.tendance.tendance + ' ' + b.tendance.e));
      b.phrases.forEach(function (p) { apercu.appendChild(cree('span', null, p)); });
    }

    var clavier = clavierMeteo(ctx, function () { return quitterNuage && quitterNuage.ctx; });
    document.addEventListener('keydown', clavier);

    var desabos = [];
    desabos.push(ctx.surChangement(maj));
    desabos.push(ctx.surEtat(maj));
    var veille = setInterval(function () { if (!vivant(racine)) { clearInterval(veille); return; } maj(); }, 1500);
    maj();
    return function quitter() {
      document.removeEventListener('keydown', clavier);
      clearInterval(veille);
      desabos.forEach(function (f) { if (typeof f === 'function') f(); });
      quitterNuage();
    };
  }

  /* ============================================================
   *  SIMULATION — faux participant p = {id, index, alea()}
   *  Le haut de l'amphi un peu plus nuageux, le coin en haut à droite
   *  franchement pluvieux, 8 % sans place.
   * ============================================================ */
  function tirer(poids, alea) {
    var total = 0, k;
    for (k in poids) total += poids[k];
    var x = alea() * total;
    for (k in poids) { x -= poids[k]; if (x < 0) return k; }
    return 'eclaircies';
  }
  function tirerIndice(poids, alea) {
    var total = poids.reduce(function (a, b) { return a + b; }, 0), x = alea() * total;
    for (var i = 0; i < poids.length; i++) { x -= poids[i]; if (x < 0) return i; }
    return poids.length - 1;
  }
  function simuler(p, ctx) {
    var plan = lirePlan(ctx && ctx.etape);
    var alea = (p && typeof p.alea === 'function') ? p.alea : Math.random;
    var place = null, b = null;
    if (alea() >= 0.08) {
      b = plan.blocs[tirerIndice(plan.blocs.map(function (x) { return x.places * x.niveaux; }), alea)];
      var x = tirerIndice(b.sx, alea);
      var y = tirerIndice(b.sy.map(function (s, k) { return s * (0.8 + 0.45 * k / Math.max(1, b.ny - 1)); }), alea);
      place = { b: b.id, x: x, y: y };
    }
    var f = place ? place.y / Math.max(1, b.ny - 1) : 0.5;   // 0 en bas, 1 en haut
    var coin = place && b.cote > 0 && place.y === b.ny - 1 ? 1 : 0;
    var poids = {
      soleil: 16 * (1.4 - 0.8 * f) * (coin ? 0.4 : 1),
      eclaircies: 30 * (1.15 - 0.3 * f),
      nuageux: 19 * (0.75 + 0.6 * f),
      averses: 9 * (0.5 + 1.0 * f) * (coin ? 3 : 1),
      orage: 3.5 * (0.4 + 1.0 * f) * (coin ? 2.5 : 1),
      arcenciel: 9
    };
    var meteo = tirer(poids, alea);
    var d1 = 5000 + alea() * 25000;
    var d2 = Math.min(40000, d1 + 2500 + alea() * 8000);
    var out = [['place', place, Math.round(d1)], ['meteo', meteo, Math.round(d2)]];
    if (alea() < 0.08 && d2 < 36000) {
      var autre = tirer(poids, alea);
      if (autre !== meteo) out.push(['meteo', autre, Math.round(Math.min(40000, d2 + 2500 + alea() * 4000))]);
    }
    return out;
  }

  /* ============================================================ */
  // l'arrêt suivant du fil : une vue, 'nuage', ou null (l'étape est finie)
  function suivant(ctx) {
    if (lireEcranChoisi(ctx) === 'nuage') return null;
    var v = lireVue(ctx);
    return v === 'melanger' ? 'regrouper' : (FIL[FIL.indexOf(v) + 1] || 'nuage');
  }
  function avancer(ctx) {
    var s = suivant(ctx);
    if (!s) return false;
    if (s === 'nuage') poserEcran(ctx, 'nuage'); else poserVue(ctx, s);
    return true;
  }
  function reculer(ctx) {
    if (lireEcranChoisi(ctx) === 'nuage') { poserEcran(ctx, ecranAvant(ctx)); return true; }
    var v = lireVue(ctx), avant = v === 'melanger' ? 'carte' : FIL[FIL.indexOf(v) - 1];
    if (!avant) return false;
    poserVue(ctx, avant);
    return true;
  }

  S.enregistrer('meteo', {
    enchainerAuto: false,   // la tablette appelle ctx.enchainer() une fois la météo donnée
    // rechargée entre la place et la météo, la tablette revient à la météo, pas au nuage
    termine: function (ctx) { return ctx.maReponse('meteo') !== undefined; },
    participer: vueParticipant,
    projeter: vueProjection,
    conducteur: vueConducteur,
    avancer: avancer,
    reculer: reculer,
    simuler: simuler
  });

  /* Exposé pour les essais (aucun effet sur la séance). */
  window.SeanceMeteo = { profondeur: function () { return K; }, lirePlan: lirePlan, geoUnites: geoUnites, bulletin: bulletin, statistiques: statistiques };
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* assets/amphi.js */
try {
/* ============================================================
 *  assets/amphi.js — l'amphi réutilisable (window.SeanceAmphi)
 *
 *  La météo demande à chacun sa zone ; tout le reste de la séance la
 *  retrouve ici : les équipes du quiz, les statistiques de la fin, les
 *  retours de la balade. Rien de nouveau n'est demandé ni gardé : on
 *  relit la réponse 'place' de l'étape « meteo ».
 *
 *  ÉQUIPES (Loïc, 15/12) : Gauche, Droite, Devant, Milieu, Fond, et les
 *  Furtifs (ceux qui n'ont pas dit leur place). On compare des MOYENNES
 *  par personne. SEUIL et SEUIL_ZONE valent 1 (Loïc, 18/12) : une équipe
 *  ou une case s'affiche dès sa première personne, les petits groupes
 *  aussi. Les relever masquerait à nouveau ce qui est sous le seuil.
 *
 *  API
 *    equipes                        [{id, nom, couleur, encre}]
 *    equipe(id) · equipeDe(place)   place = {b, x, y} | null → id d'équipe
 *    places()                       {p: place|null} (p a répondu à la météo)
 *    equipeDeP(p)                   id d'équipe ('furtifs' si sans place)
 *    parEquipe({p: nombre})         [{id, nom, couleur, n, somme, moy}] (toutes
 *                                   les équipes ; moy = null sous le SEUIL)
 *    parZone({p: nombre})           {'b,x,y': {n, somme, moy}} (moy null sous SEUIL_ZONE)
 *    dessiner(el, opts) → { maj(d), fin() }   un SVG qui remplit el
 *        opts.mode 'equipes' (aplats par équipe) | 'zones' (carte de chaleur)
 *        opts.label  texte de remplacement (aria-label)
 *        d.equipes   {id: {texte, sous, force 0..1}}  (étiquettes des équipes)
 *        d.zones     {'b,x,y': {force 0..1, texte}}   (mode zones)
 *        d.gagnante  id → son bloc s'illumine (vague de rangs, confettis)
 *        d.couleurs  ['#bas', '#haut'] le dégradé du mode zones
 * ============================================================ */
(function (global) {
  'use strict';
  var S = global.Seance;
  if (!S) return;
  var SEUIL = 1, SEUIL_ZONE = 1;      // Loïc, 18/12 : les petits groupes se voient aussi
  var ETAPE = 'meteo';
  var EQUIPES = [
    { id: 'gauche',  nom: 'Gauche',  couleur: '#4FC3A8', encre: '#10203A' },
    { id: 'devant',  nom: 'Devant',  couleur: '#FFCE44', encre: '#2A3058' },
    { id: 'milieu',  nom: 'Milieu',  couleur: '#F5A590', encre: '#2A3058' },
    { id: 'fond',    nom: 'Fond',    couleur: '#E9767E', encre: '#23101A' },
    { id: 'droite',  nom: 'Droite',  couleur: '#8FB4FF', encre: '#10203A' },
    { id: 'furtifs', nom: 'Furtifs', couleur: '#C9CDE6', encre: '#2A3058' }
  ];
  function equipe(id) { for (var i = 0; i < EQUIPES.length; i++) if (EQUIPES[i].id === id) return EQUIPES[i]; return null; }

  function etapeMeteo() {
    var d = global.SEANCE_DEROULE || [];
    for (var i = 0; i < d.length; i++) if (d[i].type === 'meteo') return d[i];
    return { id: ETAPE, options: {} };
  }
  function plan() { return global.SeanceMeteo ? global.SeanceMeteo.lirePlan(etapeMeteo()) : null; }

  function equipeDe(place) {
    var P = plan();
    if (!place || !P) return 'furtifs';
    var b = P.parId[place.b];
    if (!b) return 'furtifs';
    if (b.cote < 0) return 'gauche';
    if (b.cote > 0) return 'droite';
    var f = (Number(place.y) + 0.5) / b.ny;          // 0 devant, 1 au fond
    return f < 0.4 ? 'devant' : (f > 0.6 ? 'fond' : 'milieu');
  }
  function places() {
    var out = {};
    S.reponses(etapeMeteo().id, 'place').forEach(function (r) { out[r.p] = r.v && typeof r.v === 'object' ? r.v : null; });
    return out;
  }
  function equipeDeP(p) { return equipeDe(places()[p]); }
  function parEquipe(valeurs) {
    var pl = places(), acc = {};
    Object.keys(valeurs || {}).forEach(function (p) {
      var v = Number(valeurs[p]); if (!isFinite(v)) return;
      var id = equipeDe(pl[p]), a = acc[id] || (acc[id] = { n: 0, somme: 0 });
      a.n++; a.somme += v;
    });
    return EQUIPES.map(function (e) {
      var a = acc[e.id] || { n: 0, somme: 0 };
      return { id: e.id, nom: e.nom, couleur: e.couleur, n: a.n, somme: a.somme, moy: a.n >= SEUIL ? a.somme / a.n : null };
    });
  }
  function parZone(valeurs) {
    var pl = places(), acc = {};
    Object.keys(valeurs || {}).forEach(function (p) {
      var v = Number(valeurs[p]), z = pl[p]; if (!isFinite(v) || !z) return;
      var k = z.b + ',' + z.x + ',' + z.y, a = acc[k] || (acc[k] = { n: 0, somme: 0, moy: null });
      a.n++; a.somme += v;
    });
    Object.keys(acc).forEach(function (k) { var a = acc[k]; a.moy = a.n >= SEUIL_ZONE ? a.somme / a.n : null; });
    return acc;
  }

  /* ---------- le dessin ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  function n(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }
  function melange(a, b, t) {
    function c(h, i) { return parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16); }
    return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(c(a, i) + (c(b, i) - c(a, i)) * t); }).join(',') + ')';
  }
  var CSS = '.s-amphi{width:100%;height:100%;display:block;overflow:visible;font-family:"Space Grotesk",Inter,sans-serif}' +
    '.s-amphi rect,.s-amphi g{transition:fill .7s ease,fill-opacity .7s ease,opacity .5s ease}' +
    '.s-amphi text{text-anchor:middle;dominant-baseline:central;font-weight:700}' +
    '.s-amphi .s-amphi-gagne rect{animation:s-amphi-vague 1.1s ease-in-out calc(var(--k) * 90ms) infinite alternate;transform-box:fill-box;transform-origin:50% 100%}' +
    /* un bloc bas ne monte pas : ses trois lignes de texte le remplissent, elles en sortiraient */
    '.s-amphi .s-amphi-gagne.s-amphi-bas rect{animation-name:s-amphi-lueur;transform-origin:50% 50%}' +
    '@keyframes s-amphi-lueur{from{transform:none;filter:none}to{transform:scale(1.05);filter:brightness(1.25)}}' +
    '.s-amphi .s-amphi-conf{animation:s-amphi-conf 2.6s ease-out var(--d) infinite;transform-box:fill-box}' +
    '@keyframes s-amphi-vague{from{transform:none;filter:none}to{transform:translateY(-12%) scale(1.04);filter:brightness(1.25)}}' +
    '@keyframes s-amphi-conf{0%{opacity:0;transform:translate(0,0) rotate(0)}12%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(540deg)}}' +
    '@media (prefers-reduced-motion:reduce){.s-amphi *{animation:none!important;transition:none!important}.s-amphi .s-amphi-conf{display:none}}';
  function style() {
    if (document.getElementById('s-amphi-css')) return;
    var s = document.createElement('style'); s.id = 's-amphi-css'; s.textContent = CSS; document.head.appendChild(s);
  }

  function dessiner(el, opts) {
    opts = opts || {};
    style();
    var P = plan();
    if (!P || !el) return { maj: function () {}, fin: function () {} };
    var mode = opts.mode === 'zones' ? 'zones' : 'equipes';
    var prof = global.SeanceMeteo.profondeur();
    var haut = -P.blocs.reduce(function (m, b) { return Math.max(m, b.niveaux); }, 0) * prof;
    var FW = 4.2, FX = -FW - 1;                       // la loge des Furtifs, à gauche
    var svg = n('svg', { 'class': 's-amphi', viewBox: [FX - 0.2, haut - 0.4, P.largeur - FX + 0.6, -haut + 2.7].join(' '),
      preserveAspectRatio: 'xMidYMid meet', role: 'img', 'aria-label': opts.label || 'L’amphi, écran en bas' });
    var groupes = {}, zones = {}, boites = {};
    EQUIPES.forEach(function (e) { groupes[e.id] = n('g', {}, svg); });
    P.blocs.forEach(function (b) {
      for (var y = 0; y < b.ny; y++) for (var x = 0; x < b.nx; x++) {
        var id = equipeDe({ b: b.id, x: x, y: y });
        var rx = b.x0 + b.cx[x], ry = -(b.cy[y] + b.sy[y]) * prof, w = b.sx[x], h = b.sy[y] * prof;
        var j = mode === 'zones' ? 0.07 : 0;      // en équipes, les zones d'un bloc se touchent
        var r = n('rect', { x: rx + j, y: ry + j, width: w - 2 * j, height: h - 2 * j, rx: j ? 0.3 : 0.08 }, groupes[id]);
        r.style.setProperty('--k', y);
        var t = n('text', { x: rx + w / 2, y: ry + h / 2, 'font-size': 0.95, fill: '#fff' }, groupes[id]);
        zones[b.id + ',' + x + ',' + y] = { r: r, t: t, e: id };
        var bo = boites[id] || (boites[id] = [rx, ry, rx + w, ry + h]);
        bo[0] = Math.min(bo[0], rx); bo[1] = Math.min(bo[1], ry); bo[2] = Math.max(bo[2], rx + w); bo[3] = Math.max(bo[3], ry + h);
      }
    });
    var fh = Math.min(6, -haut * 0.42), fy = haut / 2 - fh / 2;
    var loge = n('rect', { x: FX, y: fy, width: FW, height: fh, rx: 0.5, 'stroke-dasharray': '.35 .25', 'stroke-width': 0.08 }, groupes.furtifs);
    loge.style.setProperty('--k', 0);
    boites.furtifs = [FX, fy, FX + FW, fy + fh];
    var c = P.blocs.filter(function (b) { return b.cote === 0; })[0] || P.blocs[0];
    n('rect', { x: c.x0, y: 0.7, width: c.places, height: 1.05, rx: 0.2, fill: '#1c2142', stroke: '#8C92B8', 'stroke-width': 0.05 }, svg);
    n('text', { x: c.x0 + c.places / 2, y: 1.25, 'font-size': 0.62, fill: '#DfE2F2', 'letter-spacing': 0.2 }, svg).textContent = 'ÉCRAN';
    var etiq = {};
    // largeur d'un texte, en hauteurs de caractère (Space Grotesk 700)
    function largeur(s) { return s.split('').reduce(function (n, c) { return n + (/[\s\u00a0\u202f]/.test(c) ? 0.3 : c === 'm' ? 0.92 : /[i.,]/.test(c) ? 0.3 : 0.64); }, 0); }
    EQUIPES.forEach(function (e) {
      var b = boites[e.id]; if (!b) return;
      var g = n('g', {}, svg), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, larg = b[2] - b[0];
      // un bloc bas (le Milieu : un seul rang de zones) serre ses trois lignes
      var bas = b[3] - b[1] < 3.6, k = bas ? 0.78 : 1;
      etiq[e.id] = { g: g, bas: bas, cx: cx, cy: cy, l: larg, dy: bas ? 0.95 : (larg > 6 ? 1.3 : 1), gros: (larg > 6 ? 1.7 : 1.35) * k,
        nom: n('text', { x: cx, y: cy - 1, 'font-size': (larg > 6 ? 1.15 : 0.95) * k }, g),
        val: n('text', { x: cx, y: cy + (bas ? 0.12 : 0.25), 'font-size': (larg > 6 ? 1.7 : 1.35) * k }, g),
        sous: n('text', { x: cx, y: cy + (bas ? 1.12 : 1.4), 'font-size': bas ? 0.55 : 0.62 }, g) };
      etiq[e.id].nom.textContent = e.nom;
    });
    var conf = n('g', { 'aria-hidden': 'true' }, svg);
    el.innerHTML = ''; el.appendChild(svg);
    var gagne = null;

    function maj(d) {
      d = d || {};
      var eq = d.equipes || {}, zo = d.zones || {}, cl = d.couleurs || ['#39406F', '#FFCE44'];
      Object.keys(zones).forEach(function (k) {
        var z = zones[k], e = equipe(z.e);
        if (mode === 'equipes') {
          z.r.setAttribute('fill', e.couleur);
          var q = eq[z.e], f = q && q.force != null ? q.force : (q && q.texte ? 1 : 0.15);
          z.r.setAttribute('fill-opacity', (0.22 + 0.78 * Math.max(0, Math.min(1, f))).toFixed(2));
          z.t.textContent = '';
        } else {
          var v = zo[k], a = v && v.force != null;
          z.r.setAttribute('fill', a ? melange(cl[0], cl[1], Math.max(0, Math.min(1, v.force))) : '#39406F');
          z.r.setAttribute('fill-opacity', a ? 1 : 0.45);
          z.t.setAttribute('fill', a && v.force > 0.55 ? '#2A3058' : '#fff');
          z.t.textContent = v && v.texte != null ? v.texte : '';
        }
      });
      var qf = eq.furtifs || {}, ff = equipe('furtifs');
      loge.setAttribute('stroke', ff.couleur);
      loge.setAttribute('fill', ff.couleur);
      loge.setAttribute('fill-opacity', mode === 'zones' ? 0.12 : (0.12 + 0.8 * (qf.force != null ? qf.force : (qf.texte ? 1 : 0))).toFixed(2));
      EQUIPES.forEach(function (e) {
        var t = etiq[e.id]; if (!t) return;
        var q = eq[e.id] || {}, montre = mode === 'equipes' || e.id === 'furtifs';
        t.g.style.display = montre ? '' : 'none';
        var fort = mode === 'equipes' && (q.force != null ? q.force : (q.texte ? 1 : 0)) > 0.35;
        [t.nom, t.val, t.sous].forEach(function (x) { x.setAttribute('fill', fort ? e.encre : '#fff'); });
        t.val.textContent = q.texte != null ? q.texte : '';
        // « 63 min » ne tient pas en grand dans une colonne de quatre places : le nombre se serre
        t.val.setAttribute('font-size', Math.min(t.gros, (t.l - 0.5) / Math.max(1, largeur(t.val.textContent))).toFixed(2));
        t.sous.textContent = q.sous != null ? q.sous : '';
        t.nom.setAttribute('y', q.texte != null ? t.cy - t.dy : t.cy);
      });
      if (d.gagnante !== gagne) {
        if (gagne && groupes[gagne]) groupes[gagne].removeAttribute('class');
        gagne = d.gagnante || null;
        conf.innerHTML = '';
        if (gagne && groupes[gagne]) {
          groupes[gagne].setAttribute('class', 's-amphi-gagne' + (etiq[gagne].bas ? ' s-amphi-bas' : ''));
          var t = etiq[gagne], al = S.alea('confettis-' + gagne);
          for (var i = 0; i < 46; i++) {
            var r = n('rect', { x: t.cx, y: t.cy, width: 0.34, height: 0.2, rx: 0.05, fill: EQUIPES[i % 5].couleur, 'class': 's-amphi-conf' }, conf);
            var an = al() * Math.PI * 2, di = 3 + al() * 8;
            r.style.setProperty('--dx', (Math.cos(an) * di).toFixed(2) + 'px');
            r.style.setProperty('--dy', (Math.sin(an) * di).toFixed(2) + 'px');
            r.style.setProperty('--d', (al() * 1.6).toFixed(2) + 's');
          }
        }
      }
    }
    maj({});
    return { maj: maj, fin: function () { if (svg.parentNode) svg.parentNode.removeChild(svg); } };
  }

  global.SeanceAmphi = { SEUIL: SEUIL, SEUIL_ZONE: SEUIL_ZONE, equipes: EQUIPES, equipe: equipe, equipeDe: equipeDe, places: places, equipeDeP: equipeDeP,
    parEquipe: parEquipe, parZone: parZone, dessiner: dessiner, plan: plan };
})(window);

} catch (e) { setTimeout(function () { throw e; }); }
/* etapes/nuage.js */
try {
/* ============================================================
 *  etapes/nuage.js — le nuage de mots de la séance du 18/12
 *
 *  L'étape « nuage » est portée par la météo (« dans: 'meteo' ») : la météo
 *  monte sa projection (écran partagé ou plein écran) et son pilotage.
 *
 *  Tablette : PLUSIEURS mots par personne (options.maxMots, 5 par défaut,
 *  8 au plus), chacun envoyé dès qu'on l'ajoute ; « Vos mots » : la liste,
 *  chaque mot se retire d'un geste. Un mot = un mot ou une courte
 *  expression (3 mots, 24 caractères au plus).
 *    clés : 'mot1' … 'motN' = le texte, ou null quand il est retiré
 *           ('mot', la clé unique de la v1, est encore lue).
 *
 *  Projection, trois vues (ctx.etat.vue) :
 *    principaux  les mots les plus donnés, en grand, avec de l'air (défaut)
 *    tous        tous les mots, sans exception ni chevauchement ; plus petit.
 *                Dans un cadre étroit, au-delà de TOUS_ETROIT mots distincts,
 *                illisible : les mots principaux s'affichent à la place
 *    champs      un îlot par champ lexical, à la taille de ce qu'il a reçu
 *                (contenus/champs-lexicaux.js) ; le reste est résumé en bas.
 *                Sans ce fichier : les mots principaux
 *  Taille d'un mot = nombre de personnes qui l'ont donné (une personne
 *  compte une fois par mot).
 *
 *  Conducteur : mots et effectifs, recherche, tri ; un clic masque ou
 *  rétablit un mot. « Claude range le reste » : les mots sans champ partent
 *  à window.SeanceTri.trier(mots, champs) → Promise<{mot: idChamp}> ; on ne
 *  garde que des mots envoyés et des champs connus.
 *
 *  État partagé (ctx.etat) : { vue, masques: [cle], rangement: {cle: id} }.
 * ============================================================ */
(function () {
  'use strict';
  if (!window.Seance || typeof window.Seance.enregistrer !== 'function') return;

  var MAX_CAR = 24, MAX_MOTS = 3, MAX_DEFAUT = 5, MAX_PLAFOND = 8;
  // toutes les clés lues sur la projection : la v1 ('mot') et les cases mot1…mot8
  var CLES_LUES = ['mot'];
  for (var ci = 1; ci <= MAX_PLAFOND; ci++) CLES_LUES.push('mot' + ci);

  var VUES = [
    { id: 'principaux', nom: 'Mots principaux', touche: 'P' },
    { id: 'tous', nom: 'Tous les mots', touche: 'T' },
    { id: 'champs', nom: 'Champs lexicaux', touche: 'X' }
  ];
  var TOUS_ETROIT = 110;          // au-delà, « tous les mots » ne se lit plus dans un demi-écran
  var MAX_RANGEMENT = 20000;      // octets : la base borne l'état de toute la salle à 64 Ko

  /* ---------- normalisation ---------- */

  var RE_BORD = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;

  function normaliser(brut) {
    if (typeof brut !== 'string') return '';
    return brut.normalize('NFC')
      .replace(/[’ʼ‘]/g, "'")
      .toLocaleLowerCase('fr-FR')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(RE_BORD, '');
  }

  function nbMots(s) { return s ? s.split(' ').length : 0; }
  function valide(s) { return !!s && s.length <= MAX_CAR && nbMots(s) <= MAX_MOTS; }
  function sansAccents(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function jetons(s) { return sansAccents(s.toLocaleLowerCase('fr-FR')).split(/[\s'’\-]+/).filter(Boolean); }

  /* Variantes évidentes : accents, espaces, traits d'union, pluriel en -s ou -ux. */
  function cleDe(s) {
    return jetons(s).map(function (w) {
      return w.length >= 4 ? w.replace(/s$|(u)x$/, '$1') : w;
    }).join('');
  }

  /* Grossièretés : liste courte, sans accents. */
  var GROSSIER = new Set(('con conne connard connasse merde merdique putain pute ' +
    'salope salaud encule enculer batard bite couille chier nique niquer ntm fdp ' +
    'foutre bordel emmerde emmerder emmerdant emmerdeur cul branleur pouffiasse ' +
    'gueule pd').split(' '));

  function grossier(s) {
    return jetons(s).some(function (w) {
      return GROSSIER.has(w) || GROSSIER.has(w.replace(/[sx]$/, ''));
    });
  }

  /* Quelques noms qui ont leur graphie. */
  var GRAPHIES = { chatgpt: 'ChatGPT', gpt: 'GPT', openai: 'OpenAI', gemini: 'Gemini', mistral: 'Mistral', claude: 'Claude', copilot: 'Copilot',
    rgpd: 'RGPD', gafam: 'GAFAM', ia: 'IA', terminator: 'Terminator', matrix: 'Matrix', skynet: 'Skynet', bigbrother: 'Big Brother',
    wikipedia: 'Wikipédia', google: 'Google', co2: 'CO₂', qcm: 'QCM', cdi: 'CDI', dalle: 'DALL·E', midjourney: 'Midjourney', siri: 'Siri' };

  /* Réponses [{p, v, t}] → mots regroupés, effectifs, filtrés.
     Une personne compte une fois par mot (« outil » et « outils » : une fois). */
  function agreger(reponses, masques) {
    var groupes = new Map(), filtres = 0, valides = 0, vus = new Set(), gens = new Set();
    masques = masques || new Set();
    (reponses || []).forEach(function (r) {
      var s = normaliser(r && r.v);
      if (!valide(s)) return;
      if (grossier(s)) { filtres++; return; }
      var cle = cleDe(s);
      if (!cle) return;
      var p = r && r.p != null ? String(r.p) : '';
      if (p) {
        var id = p + '\u0001' + cle;
        if (vus.has(id)) return;
        vus.add(id); gens.add(p);
      }
      valides++;
      var g = groupes.get(cle);
      if (!g) { g = { cle: cle, n: 0, t: Infinity, formes: new Map() }; groupes.set(cle, g); }
      g.n++;
      g.t = Math.min(g.t, Number(r.t) || 0);
      g.formes.set(s, (g.formes.get(s) || 0) + 1);
    });
    var mots = [];
    groupes.forEach(function (g) {
      var label = '', best = -1;
      g.formes.forEach(function (n, f) {
        // la forme la plus donnée ; celle qui porte ses accents l'emporte (« curiosité »)
        n *= 1 + 2 * (f.length - f.replace(/[^\x00-\x7f]/g, '').length);
        if (n > best || (n === best && (f.length < label.length || (f.length === label.length && f < label)))) {
          best = n; label = f;
        }
      });
      mots.push({ cle: g.cle, label: a(GRAPHIES, g.cle) ? GRAPHIES[g.cle] : label, n: g.n, t: g.t, masque: masques.has(g.cle) });
    });
    mots.sort(function (a, b) { return b.n - a.n || a.label.localeCompare(b.label, 'fr'); });
    return { mots: mots, total: valides, filtres: filtres, gens: gens.size };
  }

  /* ---------- outils ---------- */

  function h(tag, cls, texte) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texte != null) e.textContent = texte;
    return e;
  }

  function hash(s) {
    var x = 2166136261;
    for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); }
    return x >>> 0;
  }
  function a(objet, cle) { return Object.prototype.hasOwnProperty.call(objet, cle); }
  function pluriel(n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); }

  function options(ctx) { return (ctx && ctx.etape && ctx.etape.options) || {}; }
  function question(ctx) { return options(ctx).question || (ctx.etape && ctx.etape.titre) || ''; }
  function maxMots(ctx) {
    var n = parseInt(options(ctx).maxMots, 10);
    return Math.max(1, Math.min(MAX_PLAFOND, isFinite(n) && n > 0 ? n : MAX_DEFAUT));
  }
  function clesSaisie(max) { var l = []; for (var i = 1; i <= max; i++) l.push('mot' + i); return l; }
  function enLettres(n) { return ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit'][n] || String(n); }

  function masquesDe(ctx) {
    var l = ctx.etat && ctx.etat.masques;
    return new Set(Array.isArray(l) ? l : []);
  }
  function lireVue(etat) {
    var v = etat && etat.vue;
    return VUES.some(function (x) { return x.id === v; }) ? v : 'principaux';
  }

  /* Tous les mots d'une étape, toutes cases confondues ; les retirés (null) sont ignorés. */
  function lireReponses(ctx) {
    var out = [];
    CLES_LUES.forEach(function (k) {
      (ctx.reponses(k) || []).forEach(function (r) { if (r && typeof r.v === 'string' && r.v) out.push(r); });
    });
    return out;
  }

  /* Écoute des réponses et de l'état (relu toutes les 700 ms : une page
     ouverte en retard reçoit l'état sans événement). */
  function surveiller(el, ctx, cb) {
    var stops = [], sig = '';
    function signature() { try { return JSON.stringify(ctx.etat || {}); } catch (e) { return ''; } }
    sig = signature();
    stops.push(ctx.surChangement(cb));
    stops.push(ctx.surEtat(function () { sig = signature(); cb(); }));
    var t = setInterval(function () {
      if (!el.isConnected) { arreter(); return; }
      var s = signature();
      if (s !== sig) { sig = s; cb(); }
    }, 700);
    function arreter() {
      clearInterval(t);
      stops.forEach(function (f) { if (typeof f === 'function') f(); });
      stops = [];
    }
    return arreter;
  }

  /* ---------- les champs lexicaux ---------- */

  function dico() { var d = window.SeanceChamps; return d && typeof d.classer === 'function' ? d : null; }
  /* Le champ d'un mot : le dictionnaire, puis ce que Claude a rangé, sinon « Autres ». */
  function champDe(mot, rangement) {
    var d = dico();
    var c = d.champ(d.classer(mot.label));
    if (!c && rangement && a(rangement, mot.cle)) c = d.champ(rangement[mot.cle]);
    return c || d.AUTRES;
  }
  /* Mots visibles → [{champ, n, mots}], du plus gros au plus petit, « Autres » à part. */
  function parChamps(mots, etat) {
    var r = etat && typeof etat.rangement === 'object' ? etat.rangement : null, g = new Map(), autres = null;
    mots.forEach(function (m) {
      if (m.masque) return;
      var c = champDe(m, r), x = g.get(c.id);
      if (!x) { x = { champ: c, n: 0, mots: [] }; g.set(c.id, x); }
      x.n += m.n; x.mots.push(m);
    });
    var liste = [];
    g.forEach(function (x, id) { if (id === 'autres') autres = x; else liste.push(x); });
    liste.sort(function (x, y) { return y.n - x.n || y.mots.length - x.mots.length || (x.champ.id < y.champ.id ? -1 : 1); });
    return { champs: liste, autres: autres };
  }

  /* ---------- mesurer et placer les mots ---------- */

  var POLICE = '"Space Grotesk", "Inter", system-ui, sans-serif';
  var toile = document.createElement('canvas').getContext('2d');
  function largeur(texte, fs, graisse) {
    toile.font = (graisse || 700) + ' ' + fs + 'px ' + POLICE;
    return toile.measureText(texte).width;
  }

  /* Les couleurs de la charte, éclaircies juste assez pour se lire sur le marine. */
  var PALETTE_NUIT = ['#ffffff', '#FFCE44', '#F5A590', '#5fcbb5', '#f0959b', '#dcdfee'];
  function couleurDe(cle) { return PALETTE_NUIT[hash(cle) % PALETTE_NUIT.length]; }

  function touche(r, q) { return r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]; }

  /* Une grille de repères : ne comparer un mot qu'à ses voisins. */
  function Grille(pas) { this.pas = pas; this.cases = new Map(); this.dernier = null; }
  Grille.prototype.parcourir = function (r, f) {
    var p = this.pas;
    for (var j = Math.floor(r[1] / p); j <= Math.floor(r[3] / p); j++) {
      for (var i = Math.floor(r[0] / p); i <= Math.floor(r[2] / p); i++) if (f(i + ',' + j)) return true;
    }
    return false;
  };
  Grille.prototype.ajouter = function (r) {
    var c = this.cases;
    this.parcourir(r, function (k) { if (c.has(k)) c.get(k).push(r); else c.set(k, [r]); });
  };
  Grille.prototype.libre = function (r) {
    if (this.dernier && touche(r, this.dernier)) return false;
    var c = this.cases, soi = this;
    return !this.parcourir(r, function (k) {
      var l = c.get(k);
      return !!l && l.some(function (q) { if (touche(r, q)) { soi.dernier = q; return true; } return false; });
    });
  };

  /* Pose chaque mot {cle, label, fs, l (largeur), dx, dy (air autour)} au plus
     près de son départ, en spirale ; null dès qu'un mot n'entre pas si tout. */
  function spirale(mots, W, H, depart, obst, tout) {
    var g = new Grille(Math.max(40, H / 12)), places = [], rates = 0;
    var kx = Math.min(2.4, Math.max(0.6, W / H)), rMax = Math.hypot(W / kx, H) * 0.55;
    obst.forEach(function (o) { g.ajouter(o); });
    for (var n = 0; n < mots.length; n++) {
      var m = mots[n], hw = m.l / 2 + m.dx, hh = m.fs * 0.53 + m.dy;
      var d = depart && depart.get(m.cle), x0 = d ? d.x : W / 2, y0 = d ? d.y : H / 2;
      var pas = Math.max(2.5, m.fs * 0.2), tour = pas / (2 * Math.PI), th = 0, trouve = null;
      g.dernier = null;
      while (true) {
        var r = tour * th;
        if (r > (d ? 2 * rMax : rMax)) break;
        var x = x0 + r * Math.cos(th) * kx, y = y0 + r * Math.sin(th);
        th += Math.min(0.6, pas * 1.3 / Math.max(r, 1));
        if (x - hw < 2 || x + hw > W - 2 || y - hh < 2 || y + hh > H - 2) continue;
        var rect = [x - hw, y - hh, x + hw, y + hh];
        if (g.libre(rect)) { trouve = rect; break; }
      }
      if (!trouve) { if (tout) return null; rates++; continue; }
      g.ajouter(trouve);
      places.push({ cle: m.cle, label: m.label, fs: m.fs, x: x, y: y });
    }
    places.rates = rates;
    return places;
  }

  /* « Mots principaux » : peu de mots, grands, de l'air ; on garde les places d'avant. */
  function placerPrincipaux(mots, W, H, anciens, obst) {
    mots = mots.slice(0, W / H < 1.25 ? 14 : 20);
    var base = Math.min(H, W * 0.62), fMin = base * 0.06, fMax = base * 0.24, res = null;
    for (var essai = 0; essai < 24; essai++) {
      var l = mots.map(function (m) {
        var fs = fMin + (fMax - fMin) * m.poids, w = largeur(m.label, fs);
        if (w > W * 0.86) { fs *= W * 0.86 / w; w = W * 0.86; }
        return { cle: m.cle, label: m.label, fs: fs, l: w, dx: fs * 0.2 + base * 0.012, dy: fs * 0.04 + base * 0.011 };
      });
      res = spirale(l, W, H, anciens, obst, true) || (anciens.size ? spirale(l, W, H, null, obst, true) : null);
      if (res) return res;
      // le contraste d'abord : le plus donné reste au moins deux fois plus gros
      if (fMax > fMin * 2.3) fMax *= 0.94; else { fMin *= 0.96; fMax *= 0.96; }
    }
    return [];
  }

  /* « Tous les mots » : la plus grande taille qui les fait tous entrer. */
  function placerTous(mots, W, H, anciens, obst) {
    var m = mots.map(function (x) { return { cle: x.cle, label: x.label, k: 1 + 2.3 * x.poids, u: largeur(x.label, 100) / 100 }; });
    m.sort(function (x, y) { return y.k - x.k || y.u - x.u; });
    var aire = W * H;
    obst.forEach(function (o) { aire -= Math.max(0, Math.min(W, o[2]) - Math.max(0, o[0])) * Math.max(0, Math.min(H, o[3]) - Math.max(0, o[1])); });
    function taille(x, s) {
      var fs = x.k * s;
      return { cle: x.cle, label: x.label, fs: fs, l: x.u * fs, dx: fs * 0.13 + 1.5, dy: fs * 0.02 + 1 };
    }
    var s = Math.min(H, W * 0.62) * 0.24 / 3.3;
    m.forEach(function (x) { s = Math.min(s, W * 0.9 / (x.k * x.u)); });
    function plein(s0) {
      return m.reduce(function (t, x) { var y = taille(x, s0); return t + (y.l + 2 * y.dx) * (y.fs * 1.06 + 2 * y.dy); }, 0);
    }
    while (s > 3 && plein(s) > aire * 0.84) s *= 0.97;
    for (var essai = 0; essai < 40 && s > 3; essai++, s *= 0.97) {
      var res = spirale(m.map(function (x) { return taille(x, s); }), W, H, null, obst, true);
      if (res) return res;
    }
    return enLignes(m, W, H, obst);
  }
  /* Le filet : des lignes centrées, toujours possibles. */
  function enLignes(m, W, H, obst) {
    obst.forEach(function (o) { if (o[0] > W / 2) W = Math.min(W, o[0]); });
    for (var fs = H / 8; ; fs *= 0.95) {
      var lignes = [[]], x = 0;
      m.forEach(function (t) {
        var l = (t.u + 0.7) * fs;
        if (x + l > W && x) { lignes.push([]); x = 0; }
        lignes[lignes.length - 1].push({ t: t, x: x + l / 2, l: l }); x += l;
      });
      if (lignes.length * fs * 1.2 > H && fs > 1) continue;
      var places = [], haut = (H - lignes.length * fs * 1.2) / 2;
      lignes.forEach(function (li, j) {
        var total = li.reduce(function (s, q) { return s + q.l; }, 0);
        li.forEach(function (q) {
          places.push({ cle: q.t.cle, label: q.t.label, fs: fs, x: (W - total) / 2 + q.x, y: haut + (j + 0.5) * fs * 1.2 });
        });
      });
      return places;
    }
  }

  /* Ce que la page pose par-dessus la scène (le QR du coin, le compteur) : les mots l'évitent. */
  function obstacles(boite) {
    var b = boite.getBoundingClientRect(), out = [];
    document.querySelectorAll('.s-coin-qr, [data-nuage-eviter]').forEach(function (e) {
      if (e.hidden || boite.contains(e)) return;
      var r = e.getBoundingClientRect();
      if (!r.width || r.right < b.left || r.left > b.right || r.bottom < b.top || r.top > b.bottom) return;
      out.push([r.left - b.left - 8, r.top - b.top - 8, r.right - b.left + 8, r.bottom - b.top + 8]);
    });
    return out;
  }

  /* Au plus un nouveau placement toutes les 1,6 s quand les mots affluent :
     chaque glissement (0,9 s) finit avant le suivant. Un changement de taille
     de la boîte, lui, se replace tout de suite. */
  function cadence(reduire, faire) {
    var ECART = 1600, dernier = 0, attente = 0, raf = 0, fini = false;
    function planifier(tout) {
      if (raf || fini) return;
      var reste = ECART - (Date.now() - dernier);
      if (tout === true || reduire || reste <= 0) {
        if (attente) { clearTimeout(attente); attente = 0; }
        raf = requestAnimationFrame(function () { raf = 0; dernier = Date.now(); if (!fini) faire(); });
      } else if (!attente) {
        attente = setTimeout(function () { attente = 0; planifier(); }, reste);
      }
    }
    planifier.arreter = function () { fini = true; if (raf) cancelAnimationFrame(raf); if (attente) clearTimeout(attente); };
    return planifier;
  }
  function quandPolice(cb) {
    if (document.fonts && document.fonts.load) document.fonts.load('700 64px "Space Grotesk"').then(cb, function () {});
  }

  /* Un nuage vivant dans une boîte : maj(mots) le redispose. */
  function creerNuage(boite, placer, reduire) {
    var spans = new Map(), positions = new Map(), derniers = [], cadre = [0, 0];
    var planifier = cadence(reduire, disposer);
    function disposer() {
      var W = boite.clientWidth, H = boite.clientHeight;
      if (W < 40 || H < 40) return;
      // un cadre nettement différent (partagé → plein écran) : on repart du centre
      if (Math.abs(W - cadre[0]) > W * 0.05 || Math.abs(H - cadre[1]) > H * 0.05) positions.clear();
      cadre = [W, H];
      var places = derniers.length ? placer(derniers, W, H, positions, obstacles(boite)) : [], vus = new Set();
      boite.classList.toggle('s-nuage-dense', places.length > 60);
      places.forEach(function (p) {
        vus.add(p.cle);
        var s = spans.get(p.cle), neuf = !s;
        if (neuf) {
          s = h('span', 's-nuage-mot');
          var dedans = h('span', 's-nuage-mot-in');
          dedans.style.animationDelay = -((hash(p.cle) % 6000) / 1000) + 's';
          s.appendChild(dedans);
          s.style.color = couleurDe(p.cle);
          boite.appendChild(s);
          spans.set(p.cle, s);
        }
        s.firstChild.textContent = p.label;
        s.style.fontSize = p.fs.toFixed(1) + 'px';
        var tr = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) translate(-50%,-50%)';
        if (neuf && !reduire) {
          s.style.transform = tr + ' scale(.25)';
          s.style.opacity = '0';
          void s.offsetWidth;
        }
        s.style.transform = tr + ' scale(1)';
        s.style.opacity = '1';
        positions.set(p.cle, { x: p.x, y: p.y });
      });
      spans.forEach(function (s, cle) {
        if (vus.has(cle)) return;
        spans.delete(cle);
        positions.delete(cle);
        s.style.opacity = '0';
        setTimeout(function () { s.remove(); }, reduire ? 0 : 650);
      });
    }
    var ro = new ResizeObserver(function () { planifier(true); });
    ro.observe(boite);
    quandPolice(function () { positions.clear(); planifier(true); });
    return {
      maj: function (agr) { derniers = agr.mots.filter(function (m) { return !m.masque; }); poids(derniers); planifier(); },
      detruire: function () { planifier.arreter(); ro.disconnect(); }
    };
  }
  /* le poids d'un mot, entre 0 et 1 */
  function poids(mots) {
    var nMax = mots.length ? mots[0].n : 1;
    mots.forEach(function (m) { m.poids = Math.pow(m.n / nMax, 0.75); });
  }

  /* ---------- la vue « champs lexicaux » ---------- */

  var TEINTES = ['95,203,181', '255,206,68', '245,165,144', '160,180,255', '240,149,155', '214,218,240', '201,170,245'];
  function teinteDe(champ) { return TEINTES[Math.max(0, dico().champs.indexOf(champ)) % TEINTES.length]; }

  /* Partage un rectangle entre des poids : on coupe en deux moitiés, dans la longueur. */
  function partager(liste, x, y, w, hh, out) {
    if (!liste.length) return out;
    if (liste.length === 1) { liste[0].r = { x: x, y: y, w: w, h: hh }; out.push(liste[0]); return out; }
    var total = liste.reduce(function (s, e) { return s + e.p; }, 0), acc = 0, i = 0, mieux = 1, ecart = Infinity;
    for (i = 0; i < liste.length - 1; i++) {
      acc += liste[i].p;
      if (Math.abs(acc - total / 2) < ecart) { ecart = Math.abs(acc - total / 2); mieux = i + 1; }
    }
    var g = liste.slice(0, mieux), d = liste.slice(mieux);
    var f = g.reduce(function (s, e) { return s + e.p; }, 0) / total;
    if (w > hh * 1.5) { partager(g, x, y, w * f, hh, out); partager(d, x + w * f, y, w * (1 - f), hh, out); }
    else { partager(g, x, y, w, hh * f, out); partager(d, x, y + hh * f, w, hh * (1 - f), out); }
    return out;
  }

  /* Les mots d'un îlot en lignes centrées, à la plus grande taille possible.
     Au plancher : d'abord moins d'écart entre les tailles, puis les moins
     donnés deviennent « + n ». */
  function lignesIlot(mots, w, hh, plafond, plancher) {
    var nMax = mots[0].n, large = 1;
    mots.forEach(function (m) { large = Math.max(large, largeur(m.label, 100, 600) / 100); });
    // une longue expression ne doit pas paraître minuscule à côté des autres
    plafond = Math.max(plancher, Math.min(plafond, 1.25 * w / (large + 0.75)));
    function essai(liste, fs, reste, ecart) {
      var items = liste.map(function (m) {
        var f = fs * (1 + ecart * Math.pow((m.n - 1) / Math.max(1, nMax - 1), 0.7));
        f = Math.min(f, 0.96 * (w - fs * 0.75) / (largeur(m.label, 100, 600) / 100));
        return { label: m.label, fs: f, l: largeur(m.label, f, 600) + fs * 0.75 };
      });
      if (reste) items.push({ label: '+ ' + reste, fs: fs, l: largeur('+ ' + reste, fs, 600) + fs * 0.75, plus: true });
      var lignes = [], li = null, total = 0;
      items.forEach(function (it) {
        if (!li || li.l + it.l > w) { li = { l: 0, h: 0, air: fs * 0.75, items: [] }; lignes.push(li); }
        li.items.push(it); li.l += it.l; li.h = Math.max(li.h, it.fs * 1.22);
      });
      var tient = lignes.every(function (x) { total += x.h; return x.l <= w; }) && total <= hh;
      return tient ? lignes : null;
    }
    for (var fs = plafond; fs >= plancher; fs *= 0.94) { var r = essai(mots, fs, 0, 0.75); if (r) return r; }
    for (var k = mots.length; k > 0; k--) {
      for (var e = 0.75; e >= 0; e -= 0.25) { var q = essai(mots.slice(0, k), plancher, mots.length - k, e); if (q) return q; }
    }
    return [];
  }

  function creerChamps(boite, ctx, reduire) {
    var ilots = new Map(), dernier = null;
    var bas = h('div', 's-nuage-reste');
    boite.appendChild(bas);
    var planifier = cadence(reduire, disposer);
    function puce(icone, nom, n) {
      var s = h('span', 's-nuage-puce-champ');
      if (icone) s.appendChild(h('span', null, icone));
      s.appendChild(h('span', null, nom));
      if (n != null) s.appendChild(h('b', null, String(n)));
      bas.appendChild(s);
    }
    function disposer() {
      var W = boite.clientWidth, H = boite.clientHeight;
      if (!dernier || W < 40 || H < 40) return;
      var nu = parseFloat(getComputedStyle(boite).getPropertyValue('--n-u')) || W / 100;
      var etroit = W / H < 1.25, p = parChamps(dernier.mots, ctx.etat);
      var gros = p.champs.slice(0, etroit ? 6 : 12), reste = p.champs.slice(gros.length);
      // le bandeau du bas : le compteur à gauche, le QR du coin à droite, le reste entre les deux
      var gauche = 0, droite = W, haut = H - nu * 2.6;
      obstacles(boite).forEach(function (o) {
        haut = Math.min(haut, o[1]);
        if (o[0] > W / 2) droite = Math.min(droite, o[0] - nu * 0.6); else gauche = Math.max(gauche, o[2] + nu * 1.2);
      });
      haut = Math.max(H * 0.7, Math.min(haut, H - nu * 5.2));
      bas.style.left = gauche + 'px'; bas.style.width = Math.max(0, droite - gauche) + 'px';
      bas.style.top = haut + 'px'; bas.style.height = (H - haut) + 'px';
      // trop de puces pour la place : les plus petits champs se comptent
      for (var k = reste.length; k >= 0; k--) {
        bas.textContent = '';
        reste.slice(0, k).forEach(function (x) { puce(x.champ.icone, x.champ.nom, x.n); });
        if (k < reste.length) puce('', '+ ' + pluriel(reste.length - k, 'champ'), null);
        if (p.autres) puce(dico().AUTRES.icone, dico().AUTRES.nom, p.autres.n);
        if (bas.scrollHeight <= bas.clientHeight + 1) break;
      }

      var somme = gros.reduce(function (s, x) { return s + Math.pow(x.n, 0.7); }, 0) || 1, vus = new Set(), j = nu * 0.45;
      gros.forEach(function (x) { x.p = Math.max(Math.pow(x.n, 0.7), somme / gros.length * 0.6); });
      partager(gros, -j, -j, W + 2 * j, haut - nu * 0.7 + 2 * j, []).forEach(function (x) {
        var id = x.champ.id, e = ilots.get(id), neuf = !e;
        vus.add(id);
        if (neuf) {
          e = { n: h('section', 's-nuage-ilot'), tete: h('h2', 's-nuage-ilot-tete'), mots: h('div', 's-nuage-ilot-mots'), cle: '' };
          e.n.style.setProperty('--t', teinteDe(x.champ));
          e.n.appendChild(e.tete); e.n.appendChild(e.mots);
          boite.appendChild(e.n);
          ilots.set(id, e);
        }
        var w = x.r.w - 2 * j, hh = x.r.h - 2 * j, st = e.n.style;
        st.left = (x.r.x + j).toFixed(1) + 'px'; st.top = (x.r.y + j).toFixed(1) + 'px';
        st.width = w.toFixed(1) + 'px'; st.height = hh.toFixed(1) + 'px';
        var ft = Math.min(nu * 1.75, (w - nu * 1.4) / (largeur(x.champ.nom + ' ' + x.n, 10) / 10 + 2.4));
        var ht = ft * 1.9;
        var cle = [w | 0, hh | 0, x.n].concat(x.mots.map(function (m) { return m.label + m.n; })).join('|');
        if (cle !== e.cle) {
          e.cle = cle;
          e.tete.style.fontSize = ft.toFixed(1) + 'px';
          e.tete.style.height = ht.toFixed(1) + 'px';
          e.tete.textContent = '';
          e.tete.appendChild(h('span', 's-nuage-ilot-icone', x.champ.icone));
          e.tete.appendChild(h('span', 's-nuage-ilot-nom', x.champ.nom));
          e.tete.appendChild(h('b', 's-nuage-ilot-n', String(x.n)));
          e.mots.textContent = '';
          lignesIlot(x.mots, w - nu * 1.2, hh - ht - nu * 0.7, Math.min(nu * 2.9, hh * 0.2), nu * 1.22).forEach(function (li) {
            var d = h('div', 's-nuage-ilot-ligne');
            d.style.height = li.h.toFixed(1) + 'px';
            d.style.gap = li.air.toFixed(1) + 'px';
            li.items.forEach(function (it) {
              var s = h('span', it.plus ? 's-nuage-ilot-plus' : null, it.label);
              s.style.fontSize = it.fs.toFixed(1) + 'px';
              d.appendChild(s);
            });
            e.mots.appendChild(d);
          });
        }
        if (neuf && !reduire) { e.n.classList.add('s-nuage-ilot-neuf'); void e.n.offsetWidth; e.n.classList.remove('s-nuage-ilot-neuf'); }
      });
      ilots.forEach(function (e, id) { if (!vus.has(id)) { e.n.remove(); ilots.delete(id); } });
    }
    var ro = new ResizeObserver(function () { planifier(true); });
    ro.observe(boite);
    quandPolice(function () { ilots.forEach(function (e) { e.cle = ''; }); planifier(true); });
    return {
      maj: function (agr, presse) { dernier = agr; planifier(presse); },
      detruire: function () { planifier.arreter(); ro.disconnect(); }
    };
  }

  /* ---------- projection ---------- */

  function projeter(el, ctx) {
    var reduire = !!ctx.reduireMouvement;
    var racine = h('div', 's-nuage s-nuage-proj' + (reduire ? ' s-nuage-calme' : ''));
    racine.appendChild(h('h1', 's-nuage-question', question(ctx)));
    var scene = h('div', 's-nuage-scene');
    var compteur = h('p', 's-nuage-compteur');
    compteur.setAttribute('data-nuage-eviter', '');
    racine.appendChild(scene);
    racine.appendChild(compteur);
    el.appendChild(racine);

    /* L'unité --n-u suit la taille du cadre : plein écran ou moitié de l'écran partagé. */
    function caler() {
      var w = racine.clientWidth, hh = racine.clientHeight;
      if (w && hh) racine.style.setProperty('--n-u', Math.min(w / 100 * 1.4, hh / 52).toFixed(2) + 'px');
    }
    caler();
    var ro = new ResizeObserver(function () { caler(); rafraichir(); });

    var nuage = null, affichee = '', attente = null, sigRangement = '';

    function construire(vue) {
      if (nuage) nuage.detruire();
      scene.textContent = '';
      racine.setAttribute('data-vue', vue);
      var boite = h('div', 's-nuage-boite');
      attente = h('p', 's-nuage-attente', 'Les mots arrivent…');
      boite.appendChild(attente);
      scene.appendChild(boite);
      nuage = vue === 'champs' ? creerChamps(boite, ctx, reduire)
        : creerNuage(boite, vue === 'tous' ? placerTous : placerPrincipaux, reduire);
      affichee = vue;
    }
    /* La vue demandée, ou les mots principaux quand elle ne se lirait pas. */
    function vueLisible(vue, distincts) {
      if (vue === 'champs' && !dico()) return 'principaux';
      var etroit = racine.clientWidth / Math.max(1, racine.clientHeight) < 1.15;
      return vue === 'tous' && etroit && distincts > TOUS_ETROIT ? 'principaux' : vue;
    }

    function rafraichir() {
      var agr = agreger(lireReponses(ctx), masquesDe(ctx));
      var visibles = agr.mots.filter(function (m) { return !m.masque; }).length;
      var vue = vueLisible(lireVue(ctx.etat), visibles), change = vue !== affichee;
      if (change) construire(vue);
      attente.hidden = visibles > 0;
      var t = '';
      if (agr.total) {
        t = pluriel(agr.total, 'mot') + (vue === 'tous' ? ', ' + visibles + (visibles > 1 ? ' différents' : ' différent') : '') +
          ' · ' + pluriel(agr.gens, 'personne');
      }
      compteur.textContent = t;
      // un rangement reçu se voit tout de suite
      var sig = JSON.stringify((ctx.etat && ctx.etat.rangement) || 0);
      nuage.maj(agr, change || sig !== sigRangement);
      sigRangement = sig;
    }

    var arreter = surveiller(el, ctx, rafraichir);
    rafraichir();
    ro.observe(racine);

    return function quitter() {
      arreter();
      ro.disconnect();
      if (nuage) nuage.detruire();
      racine.remove();
    };
  }

  /* ---------- tablette : plusieurs mots, chacun envoyé aussitôt ---------- */

  /* le mot en cours de frappe, par étape : retrouvé si la séance avance puis revient */
  var brouillons = {};
  if (window.Seance.surRemiseAZero) window.Seance.surRemiseAZero(function () { brouillons = {}; });

  function participer(el, ctx) {
    var max = maxMots(ctx), cases = clesSaisie(max);
    var racine = h('div', 's-nuage s-nuage-tab');
    var form = h('form', 's-nuage-form');
    form.setAttribute('novalidate', '');
    var idChamp = 's-nuage-champ-' + ((ctx.etape && ctx.etape.id) || 'nuage');
    var lab = h('label', 's-nuage-q', question(ctx));
    lab.htmlFor = idChamp;
    var saisie = h('div', 's-nuage-saisie');
    var champ = h('input', 's-nuage-champ');
    champ.id = idChamp;
    champ.type = 'text';
    champ.maxLength = MAX_CAR;
    champ.autocomplete = 'off';
    champ.setAttribute('autocapitalize', 'none');
    champ.setAttribute('autocorrect', 'off');
    champ.setAttribute('enterkeyhint', 'send');
    champ.setAttribute('aria-describedby', idChamp + '-aide');
    var bouton = h('button', 's-nuage-envoyer', 'Ajouter');
    bouton.type = 'submit';
    saisie.appendChild(champ);
    saisie.appendChild(bouton);
    var aide = h('p', 's-nuage-aide');
    aide.id = idChamp + '-aide';
    var erreur = h('p', 's-nuage-erreur');
    erreur.setAttribute('role', 'alert');
    form.appendChild(lab);
    form.appendChild(saisie);
    form.appendChild(aide);
    form.appendChild(erreur);

    var mes = h('section', 's-nuage-mes');
    mes.setAttribute('aria-labelledby', idChamp + '-mes');
    var tete = h('p', 's-nuage-mes-titre');
    tete.id = idChamp + '-mes';
    var teteNom = h('span', null, 'Vos mots');
    var teteNb = h('span', 's-nuage-mes-nb');
    teteNb.setAttribute('aria-live', 'polite');
    tete.appendChild(teteNom);
    tete.appendChild(teteNb);
    var liste = h('ul', 's-nuage-puces');
    var vide = h('p', 's-nuage-mes-vide', 'Ils s’afficheront ici, et sur l’écran.');
    mes.appendChild(tete);
    mes.appendChild(liste);
    mes.appendChild(vide);

    racine.appendChild(form);
    racine.appendChild(mes);
    el.appendChild(racine);

    function mesMots() {
      var out = [];
      cases.forEach(function (k) {
        var v = ctx.maReponse && ctx.maReponse(k);
        if (typeof v === 'string' && v) out.push({ k: k, v: v });
      });
      return out;
    }

    function rendre(neuve) {
      var l = mesMots(), plein = l.length >= max;
      liste.textContent = '';
      l.forEach(function (m) {
        var hors = grossier(m.v);
        var li = h('li', 's-nuage-puce' + (hors ? ' s-nuage-hors' : '') + (m.k === neuve && !ctx.reduireMouvement ? ' s-nuage-neuve' : ''));
        var txt = h('span', 's-nuage-puce-mot', m.v);
        li.appendChild(txt);
        if (hors) li.appendChild(h('span', 's-nuage-puce-hors', 'hors du nuage'));
        var x = h('button', 's-nuage-retirer');
        x.type = 'button';
        x.setAttribute('aria-label', 'Retirer « ' + m.v + ' »');
        var croix = h('span', null, '✕');
        croix.setAttribute('aria-hidden', 'true');
        x.appendChild(croix);
        x.addEventListener('click', function () {
          ctx.repondre(m.k, null);
          erreur.textContent = '';
          rendre();
          if (!champ.disabled) champ.focus({ preventScroll: true });
        });
        li.appendChild(x);
        liste.appendChild(li);
      });
      vide.hidden = l.length > 0;
      teteNb.textContent = l.length + ' sur ' + max;
      champ.disabled = plein;
      bouton.disabled = plein;
      champ.placeholder = plein ? 'C’est complet' : (l.length ? 'Un autre mot ?' : '');
      aide.textContent = plein
        ? 'Retirez un mot pour en changer.'
        : (max > 1 ? 'Jusqu’à ' + enLettres(max) + ' mots, un à la fois' : 'Un mot ou une courte expression') + ' · pas de nom de personne';
      racine.classList.toggle('s-nuage-plein', plein);
    }

    champ.value = brouillons[idChamp] || '';
    champ.addEventListener('input', function () { erreur.textContent = ''; brouillons[idChamp] = champ.value; });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var s = normaliser(champ.value);
      if (!s) { erreur.textContent = 'Un mot, d’abord 🙂'; champ.focus(); return; }
      if (nbMots(s) > MAX_MOTS) { erreur.textContent = 'Trois mots au plus'; champ.focus(); return; }
      if (s.length > MAX_CAR) { erreur.textContent = 'Un peu plus court'; champ.focus(); return; }
      var l = mesMots(), c = cleDe(s);
      if (l.some(function (m) { return cleDe(m.v) === c; })) { erreur.textContent = 'Déjà dans vos mots'; champ.select(); return; }
      var libre = null;
      cases.some(function (k) {
        var v = ctx.maReponse && ctx.maReponse(k);
        if (typeof v !== 'string' || !v) { libre = k; return true; }
        return false;
      });
      if (!libre) { erreur.textContent = 'C’est complet : retirez un mot'; return; }
      ctx.repondre(libre, s);
      champ.value = brouillons[idChamp] = '';
      erreur.textContent = '';
      rendre(libre);
      if (!champ.disabled) champ.focus({ preventScroll: true });
    });

    rendre();
    if (!mesMots().length && !champ.disabled) {
      setTimeout(function () { if (racine.isConnected) champ.focus({ preventScroll: true }); }, 60);
    }
    return function quitter() { racine.remove(); };
  }

  /* ---------- conducteur ---------- */

  var RESTE_MAX = 400, DELAI_TRI = 60000, CHAMPS_LISTES = 10;

  /* Les mots sans champ : ceux que Claude peut ranger. */
  function aRanger(ctx, agr) {
    if (!dico()) return [];
    var p = parChamps(agr.mots, ctx.etat);
    return p.autres ? p.autres.mots : [];
  }

  function exemples(c) {
    return c.mots.split(',').map(function (m) { return m.trim(); }).filter(function (m) { return !/[*~]/.test(m); }).slice(0, 8);
  }

  /* La réponse de Claude est une donnée non sûre : des mots envoyés, des
     champs connus, rien d'autre ; le tout borné. Renvoie { cle: idChamp }. */
  function trierReponse(rep, envoyes) {
    var out = {}, d = dico();
    if (!rep || typeof rep !== 'object' || !d) return out;
    envoyes.forEach(function (m) {
      if (!a(rep, m.label)) return;
      var id = rep[m.label];
      if (typeof id === 'string' && d.champ(id)) out[m.cle] = id;
    });
    return out;
  }
  function fusionnerRangement(ancien, neuf, agr) {
    var out = {}, taille = 2, octets = new TextEncoder();
    agr.mots.forEach(function (m) {
      var id = a(neuf, m.cle) ? neuf[m.cle] : (ancien && a(ancien, m.cle) ? ancien[m.cle] : null);
      if (!id || !dico().champ(id)) return;
      taille += octets.encode(JSON.stringify(m.cle)).length + id.length + 4;
      if (taille < MAX_RANGEMENT) out[m.cle] = id;
    });
    return out;
  }

  function conducteur(el, ctx) {
    var racine = h('div', 's-nuage s-nuage-cond');
    var compte = h('p', 's-nuage-cond-compte');
    racine.appendChild(compte);

    /* masquer un mot */
    var outils = h('div', 's-nuage-cond-outils s-pas-projete');
    var cherche = h('input', 's-nuage-cond-cherche');
    cherche.type = 'search';
    cherche.placeholder = 'Trouver un mot à masquer';
    cherche.setAttribute('aria-label', 'Trouver un mot à masquer');
    var tri = h('button', 's-nuage-cond-btn', 'Derniers arrivés');
    tri.type = 'button';
    tri.setAttribute('aria-pressed', 'false');
    outils.appendChild(cherche);
    outils.appendChild(tri);
    racine.appendChild(outils);
    var liste = h('ul', 's-nuage-cond-liste');
    racine.appendChild(liste);

    /* les champs lexicaux, et ce qui n'a pas trouvé de champ */
    var blocChamps = h('div', 's-nuage-cond-champs');
    var listeChamps = h('ul', 's-nuage-cond-liste s-nuage-cond-ilots');
    var ligne = h('div', 's-nuage-cond-outils s-pas-projete');
    var ranger = h('button', 's-nuage-cond-btn');
    ranger.type = 'button';
    var defaire = h('button', 's-nuage-cond-btn', 'Annuler le rangement');
    defaire.type = 'button';
    var dit = h('span', 's-nuage-cond-dit');
    dit.setAttribute('role', 'status');
    ligne.appendChild(ranger); ligne.appendChild(defaire); ligne.appendChild(dit);
    blocChamps.appendChild(h('p', 's-nuage-cond-sous', 'Champs lexicaux'));
    blocChamps.appendChild(ligne);
    blocChamps.appendChild(listeChamps);
    racine.appendChild(blocChamps);
    el.appendChild(racine);

    var recents = false, enCours = false, vivant = true, sig = '';

    function basculer(cle) {
      var l = Array.isArray(ctx.etat && ctx.etat.masques) ? ctx.etat.masques.slice() : [];
      var i = l.indexOf(cle);
      if (i >= 0) l.splice(i, 1); else l.push(cle);
      ctx.poser({ masques: l });
      rafraichir();
    }
    liste.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (b) basculer(b.dataset.cle);
    });
    cherche.addEventListener('input', function () { rafraichir(); });
    cherche.addEventListener('keydown', function (e) { if (e.key === 'Escape') { cherche.value = ''; cherche.blur(); rafraichir(); } });
    tri.addEventListener('click', function () {
      recents = !recents;
      tri.setAttribute('aria-pressed', recents ? 'true' : 'false');
      liste.scrollTop = 0;
      rafraichir();
    });

    function remplir(agr) {
      var q = cleDe(normaliser(cherche.value)), l = agr.mots.slice();
      if (q) l = l.filter(function (m) { return m.cle.indexOf(q) >= 0; });
      if (recents) l.sort(function (x, y) { return y.t - x.t || (x.cle < y.cle ? -1 : 1); });
      var s = JSON.stringify(l.map(function (m) { return [m.cle, m.label, m.n, m.masque]; }));
      if (s === sig) return;
      sig = s;
      var y = liste.scrollTop, actif = document.activeElement && liste.contains(document.activeElement) ? document.activeElement.dataset.cle : null;
      liste.textContent = '';
      if (!l.length) { liste.appendChild(h('li', 's-nuage-cond-vide', q ? 'Aucun mot trouvé' : 'Aucun mot pour l’instant')); return; }
      l.forEach(function (m) {
        var li = h('li'), b = h('button', 's-nuage-cond-mot');
        b.type = 'button';
        b.dataset.cle = m.cle;
        b.setAttribute('aria-pressed', m.masque ? 'true' : 'false');
        b.title = m.masque ? 'Masqué : cliquer pour rétablir' : 'Cliquer pour masquer';
        b.appendChild(h('span', 's-nuage-cond-label', m.label));
        b.appendChild(h('span', 's-nuage-cond-n', String(m.n)));
        li.appendChild(b);
        liste.appendChild(li);
        if (m.cle === actif) b.focus({ preventScroll: true });
      });
      liste.scrollTop = y;
    }

    function remplirChamps(agr) {
      blocChamps.hidden = !dico();
      if (!dico()) return;
      var p = parChamps(agr.mots, ctx.etat), reste = p.autres ? p.autres.mots : [];
      listeChamps.textContent = '';
      p.champs.slice(0, CHAMPS_LISTES).forEach(function (x) {
        var li = h('li', 's-nuage-cond-champ');
        li.appendChild(h('span', null, x.champ.icone + ' ' + x.champ.nom));
        li.appendChild(h('b', 's-nuage-cond-n', String(x.n)));
        var suite = null;
        (window.Seance.toutesEtapes() || []).forEach(function (e) { if (e.id === x.champ.lien) suite = e; });
        if (suite) li.appendChild(h('span', 's-nuage-cond-lien', '→ ' + suite.titre));
        li.title = x.mots.map(function (m) { return m.label; }).join(', ');
        listeChamps.appendChild(li);
      });
      if (p.champs.length > CHAMPS_LISTES) listeChamps.appendChild(h('li', 's-nuage-cond-champ', '+ ' + pluriel(p.champs.length - CHAMPS_LISTES, 'champ')));
      ranger.disabled = enCours || !reste.length;
      ranger.textContent = enCours ? 'Claude range…' : (reste.length ? 'Claude range le reste (' + pluriel(reste.length, 'mot') + ')' : 'Tous les mots ont un champ');
      ranger.title = reste.map(function (m) { return m.label; }).slice(0, 60).join(', ');
      defaire.hidden = !Object.keys((ctx.etat && ctx.etat.rangement) || {}).length;
    }

    ranger.addEventListener('click', function () {
      var T = window.SeanceTri, agr = agreger(lireReponses(ctx), masquesDe(ctx));
      var envoyes = aRanger(ctx, agr).slice(0, RESTE_MAX);
      if (enCours || !envoyes.length) return;
      if (!T || typeof T.trier !== 'function') {
        dit.textContent = 'Claude n’est pas branché ici : ces mots restent dans « Autres ».';
        return;
      }
      enCours = true; dit.textContent = ''; rafraichir();
      var minuterie;
      var limite = new Promise(function (ok, non) { minuterie = setTimeout(function () { non(new Error('Claude ne répond pas.')); }, DELAI_TRI); });
      var tri1 = new Promise(function (ok) {
        ok(T.trier(envoyes.map(function (m) { return m.label; }), dico().champs.map(function (c) { return { id: c.id, nom: c.nom, exemples: exemples(c) }; })));
      });
      Promise.race([tri1, limite]).then(function (rep) {
        if (!vivant) return;
        var neuf = trierReponse(rep, envoyes), n = Object.keys(neuf).length;
        if (n) ctx.poser({ rangement: fusionnerRangement(ctx.etat && ctx.etat.rangement, neuf, agreger(lireReponses(ctx))) });
        dit.textContent = n ? pluriel(n, 'mot') + (n > 1 ? ' rangés' : ' rangé') + ' sur ' + envoyes.length + '.' : 'Claude n’a trouvé de champ pour aucun de ces mots.';
      }).catch(function (e) {
        if (vivant) dit.textContent = (e && e.message ? String(e.message).slice(0, 160) : 'Claude ne répond pas.') + ' Les mots restent dans « Autres ».';
      }).then(function () { clearTimeout(minuterie); enCours = false; if (vivant) rafraichir(); });
    });
    defaire.addEventListener('click', function () { ctx.poser({ rangement: {} }); dit.textContent = ''; rafraichir(); });

    function rafraichir() {
      var agr = agreger(lireReponses(ctx), masquesDe(ctx));
      var nm = agr.mots.filter(function (m) { return m.masque; }).length;
      compte.textContent = '';
      compte.appendChild(h('b', '', String(agr.total)));
      compte.appendChild(document.createTextNode((agr.total > 1 ? ' mots' : ' mot') + ' · ' + pluriel(agr.gens, 'personne') +
        ' · ' + agr.mots.length + (agr.mots.length > 1 ? ' différents' : ' différent')));
      if (agr.filtres) {
        compte.appendChild(h('span', 's-nuage-cond-filtres s-pas-projete', ' · ' + agr.filtres + (agr.filtres > 1 ? ' grossièretés retirées' : ' grossièreté retirée')));
      }
      if (nm) compte.appendChild(h('span', 's-pas-projete', ' · ' + nm + (nm > 1 ? ' masqués' : ' masqué')));
      remplir(agr);
      remplirChamps(agr);
    }

    var arreter = surveiller(el, ctx, rafraichir);
    rafraichir();
    return function quitter() { vivant = false; arreter(); racine.remove(); };
  }

  /* ---------- simulation : 1 à 4 mots par personne ---------- */

  /* Des réponses plausibles : quelques mots que beaucoup donnent, une longue
     traîne, des fautes et des accents oubliés, deux ou trois mots sans champ. */
  var SIMU = ('triche 12|outil 10|chatgpt 9|gain de temps 9|curiosité 7|aide 7|avenir 6|peur 6|danger 5|' +
    'esprit critique 5|inquiétude 4|plagiat 4|créativité 4|outils 4|robot 3|progrès 3|révolution 3|paresse 3|' +
    'environnement 3|copier-coller 3|efficacité 3|je ne sais pas 3|élèves 3|données personnelles 3|éthique 3|' +
    'Triche ! 2|chat gpt 2|rapidité 2|intelligence 2|erreurs 2|hallucinations 2|énergie 2|écologie 2|mystère 2|magie 2|' +
    'fascinant 2|vigilance 2|méfiance 2|assistant 2|à tester 2|remplacement 2|différenciation 2|inégalités 2|' +
    'dépendance 2|formation 2|incontournable 2|humain 2|terminator 2|fake news 2|temps 2|' +
    'corection de copies 1|correction 1|preparer mes cours 1|pédagogie 1|inclusion 1|élèves dys 1|évaluation 1|appréciations 1|' +
    'mails aux parents 1|vie scolaire 1|paperasse 1|emplois du temps 1|apprentissage 1|apprendre autrement 1|révisions 1|' +
    'devoirs maison 1|fraude 1|tricherie 1|angoisse 1|flippant 1|stress 1|big brother 1|vie privee 1|rgpd 1|surveillance 1|' +
    'eau 1|pollution 1|gourmand en énergie 1|impact écologique 1|gafam 1|argent 1|pouvoir 1|souveraineté 1|' +
    'chomage 1|fin du métier 1|métier 1|biais 1|stéréotypes 1|pensée unique 1|désinformation 1|deepfake 1|manipulation 1|' +
    'pas fiable 1|n’importe quoi 1|vérifier 1|prudence 1|recul 1|discernement 1|fracture numérique 1|accès 1|' +
    'algorithme 1|algorythme 1|prompt 1|code 1|technologie 1|statistiques 1|gemini 1|mistral 1|claude 1|copilot 1|' +
    'images 1|deepfakes 1|musique 1|traduction 1|résumé 1|textes 1|wikipédia 1|moteur de recherche 1|sources 1|' +
    'inteligence 1|curiosite 1|inovation 1|matrix 1|science-fiction 1|skynet 1|dystopie 1|génial 1|bluffant 1|opportunité 1|' +
    'possibilités 1|envie d’essayer 1|découverte 1|flou 1|boîte noire 1|compliqué 1|dépassée 1|marre 1|effet de mode 1|' +
    'trop vite 1|saturation 1|bouleversement 1|tsunami 1|vertige 1|facilité 1|flemme 1|écrans 1|abrutissement 1|' +
    'solitude 1|déshumanisation 1|relation humaine 1|sans âme 1|droit d’auteur 1|charte 1|règles 1|responsabilité 1|' +
    'inévitable 1|s’adapter 1|apprivoiser 1|mode d’emploi 1|tuteur 1|béquille 1|partenaire 1|couteau suisse 1|idées 1|' +
    'inspiration 1|médecine 1|jeunes 1|perte d’autonomie 1|calculatrice 1|pandore 1|raclette 1|poubelle 1|hasard 1|vendredi 1')
    .split('|').map(function (x) { var i = x.lastIndexOf(' '); return [x.slice(0, i), Number(x.slice(i + 1))]; });

  function tirer(liste, alea) {
    var tot = liste.reduce(function (s, x) { return s + x[1]; }, 0), r = alea() * tot;
    for (var i = 0; i < liste.length; i++) { r -= liste[i][1]; if (r < 0) return liste[i][0]; }
    return liste[liste.length - 1][0];
  }

  function simuler(p, ctx) {
    var alea = (p && typeof p.alea === 'function') ? p.alea : Math.random;
    var x = alea(), voulus = x < 0.35 ? 1 : (x < 0.68 ? 2 : (x < 0.88 ? 3 : 4));
    voulus = Math.min(voulus, maxMots(ctx));
    var d = 1500 + Math.floor(alea() * 22000), out = [], vus = {};
    for (var essai = 0; out.length < voulus && essai < 24; essai++) {
      var mot = normaliser(tirer(SIMU, alea)), c = cleDe(mot);
      if (!c || a(vus, c)) continue;
      vus[c] = true;
      out.push(['mot' + (out.length + 1), mot, d]);
      d += 2500 + Math.floor(alea() * 6000);
    }
    return out;
  }

  window.Seance.enregistrer('nuage', {
    projeter: projeter,
    participer: participer,
    conducteur: conducteur,
    simuler: simuler
  });

  /* Pour la météo (les vues) et pour les essais. */
  window.SeanceNuage = { VUES: VUES, lireVue: lireVue, normaliser: normaliser, cleDe: cleDe, grossier: grossier, agreger: agreger, CLES: CLES_LUES };
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* etapes/donnees.js */
try {
/* Étape « données » : ce que les collègues ont répondu au questionnaire Forms.
 *
 * Contenu : window.SEANCE_DONNEES_COLLEGUES (contenus/donnees-collegues.js,
 * RÉGÉNÉRÉ par _outils/formation/forms-agreger.py : des totaux, seuil de 5).
 * Projection : une diapo par question (→ / Espace), dans l'ordre du fichier.
 *   'unique' | 'multiple'  un graphique en barres (vert : le questionnaire)
 *   'duo'                  deux graphiques côte à côte (même échelle)
 *   'chiffres'             une rangée de grands nombres
 * Une question `direct: true` (ou listée dans options.direct du déroulé)
 * prend deux diapos : la salle répond d'abord sur tablette, sans voir de
 * chiffre, puis « Le questionnaire » (vert) et « La salle, aujourd’hui »
 * (saumon) côte à côte. Clé de réponse = id de la question ; choix
 * multiple : valeur = tableau.
 * Tant que `fictif` est vrai : bandeau « DONNÉES FICTIVES ».
 */
(function () {
  'use strict';
  if (!window.Seance || typeof window.Seance.enregistrer !== 'function') return;

  var AUTRES = /^autres?$/i;

  function donnees() {
    var d = window.SEANCE_DONNEES_COLLEGUES;
    if (!d || !Array.isArray(d.questions)) return { fictif: true, effectif: 0, questions: [] };
    return d;
  }

  function votable(q) { return q.type === 'unique' || q.type === 'multiple'; }

  function directs(ctx) {
    var opt = ctx && ctx.etape && ctx.etape.options;
    var liste = opt && Array.isArray(opt.direct) ? opt.direct : null;
    return donnees().questions.filter(function (q) {
      return votable(q) && (liste ? liste.indexOf(q.id) >= 0 : !!q.direct);
    });
  }

  function estDirect(ctx, q) {
    return directs(ctx).some(function (x) { return x.id === q.id; });
  }

  /* Les sous-diapos : [{q, mode: 'graphe'|'duo'|'chiffres'|'vote'|'comparer'}] */
  function diapos(ctx) {
    var out = [];
    donnees().questions.forEach(function (q) {
      if (estDirect(ctx, q)) {
        out.push({ q: q, mode: 'vote' });
        out.push({ q: q, mode: 'comparer' });
      } else if (q.type === 'duo' && q.gauche && q.droite) {
        out.push({ q: q, mode: 'duo' });
      } else if (q.type === 'chiffres' && Array.isArray(q.tuiles)) {
        out.push({ q: q, mode: 'chiffres' });
      } else if (votable(q)) {
        out.push({ q: q, mode: 'graphe' });
      }
    });
    return out;
  }

  function indice(ctx) {
    var n = diapos(ctx).length;
    var i = ctx.etat && typeof ctx.etat.i === 'number' ? ctx.etat.i : 0;
    return Math.max(0, Math.min(n - 1, i));
  }

  /* typographie française : espace insécable avant : ; ? ! % » et après « */
  function typo(s) {
    return String(s).replace(/ ([:;?!%»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  }

  function el(tag, cls, texte) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texte != null) e.textContent = typo(texte);
    return e;
  }

  function pct(n, total) {
    return total > 0 ? Math.round((100 * n) / total) : 0;
  }

  function pluriel(n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); }

  /* Modalités dans l'ordre d'affichage : échelle gardée, sinon décroissant ;
     « Autres » toujours en bas. */
  function rangees(q) {
    var mods = (q.modalites || []).slice();
    var autres = mods.filter(function (m) { return AUTRES.test(m.libelle); });
    mods = mods.filter(function (m) { return !AUTRES.test(m.libelle); });
    if (!q.ordonne) mods.sort(function (a, b) { return b.n - a.n; });
    return mods.concat(autres);
  }

  function enTete(q) {
    var top = null;
    (q.modalites || []).forEach(function (m) {
      if (!AUTRES.test(m.libelle) && (!top || m.n > top.n)) top = m;
    });
    return top;
  }

  function phrase(q) {
    if (q.phrase) return q.phrase;
    var top = enTete(q);
    if (!top) return q.intitule;
    var p = pct(top.n, q.effectif);
    return q.type === 'multiple'
      ? '« ' + top.libelle + ' » : ' + p + ' % d’entre vous'
      : '« ' + top.libelle + ' » arrive en tête : ' + p + ' %';
  }

  /* Réponses en direct → {libelle: n}, et le nombre de répondants. */
  function compterSalle(ctx, q) {
    var rep = (ctx.reponses && ctx.reponses(q.id)) || [];
    var compte = {};
    var repondants = 0;
    rep.forEach(function (r) {
      var v = Array.isArray(r.v) ? r.v : [r.v];
      v = v.filter(function (x) { return typeof x === 'string'; });
      if (!v.length) return;
      repondants++;
      v.forEach(function (x) { compte[x] = (compte[x] || 0) + 1; });
    });
    return { compte: compte, repondants: repondants };
  }

  function maxPct(lignes, total) {
    return lignes.reduce(function (m, x) { return Math.max(m, pct(x.n, total)); }, 1);
  }

  /* Un graphique en barres horizontales. lignes : [{libelle, n}], total ;
     serie : 'q' (questionnaire) | 'salle' ; echelle : le pourcentage qui
     remplit la piste (partagé entre deux panneaux). */
  function graphe(lignes, total, serie, animer, echelle) {
    echelle = echelle || maxPct(lignes, total);
    var g = el('div', 's-donnees-graphe s-donnees-serie-' + serie +
      (lignes.length > 6 ? ' s-donnees-serre' : lignes.length <= 4 ? ' s-donnees-ample' : ''));
    g.setAttribute('role', 'table');
    lignes.forEach(function (m, k) {
      var p = pct(m.n, total);
      var ligne = el('div', 's-donnees-ligne' + (AUTRES.test(m.libelle) ? ' s-donnees-autres' : ''));
      ligne.setAttribute('role', 'row');
      ligne.title = m.libelle + ' : ' + pluriel(m.n, 'réponse') + ' (' + p + ' %)';
      var lib = el('div', 's-donnees-libelle', m.libelle);
      lib.setAttribute('role', 'rowheader');
      var piste = el('div', 's-donnees-piste');
      piste.setAttribute('role', 'cell');
      var barre = el('div', 's-donnees-barre');
      barre.style.setProperty('--w', (p / echelle).toFixed(4));
      barre.style.setProperty('--k', k);
      barre.appendChild(el('span', 's-donnees-valeur', p + ' %'));
      piste.appendChild(barre);
      ligne.appendChild(lib);
      ligne.appendChild(piste);
      g.appendChild(ligne);
    });
    if (animer) {
      g.classList.add('s-donnees-depart');
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { g.classList.remove('s-donnees-depart'); });
      });
    }
    return g;
  }

  function titrePanneau(texte, serie) {
    var t = el('h3', 's-donnees-panneau-titre');
    t.appendChild(el('span', 's-donnees-pastille s-donnees-serie-' + serie));
    t.appendChild(document.createTextNode(typo(texte)));
    return t;
  }

  function bandeauFictif(parent) {
    if (!donnees().fictif) return;
    var b = el('div', 's-donnees-fictif');
    b.setAttribute('role', 'alert');
    b.appendChild(el('span', '', 'DONNÉES FICTIVES'));
    parent.appendChild(b);
  }

  function source() {
    var d = donnees();
    var t = 'Questionnaire Forms · ' + pluriel(d.effectif, 'réponse');
    if (d.periode) t += ' · ' + d.periode;
    return t;
  }

  /* ---------- projection ---------- */
  function projeter(racine, ctx) {
    racine.innerHTML = '';
    var scene = el('div', 's-donnees-scene');
    racine.appendChild(scene);
    var dernier = -1;
    var zoneSalle = null;
    var grapheQ = null;
    var titreComparer = null;
    var compteur = null;

    function dessiner() {
      var liste = diapos(ctx);
      var i = indice(ctx);
      var d = liste[i];
      scene.innerHTML = '';
      bandeauFictif(scene);
      zoneSalle = null; grapheQ = null; titreComparer = null; compteur = null;
      if (!d) {
        scene.appendChild(el('p', 's-donnees-titre', 'Pas encore de données'));
        return;
      }
      var q = d.q;
      var animer = !ctx.reduireMouvement;
      var tete = el('header', 's-donnees-tete');
      tete.appendChild(el('p', 's-donnees-question', q.intitule));
      var corps = el('div', 's-donnees-corps s-donnees-corps-' + d.mode);
      var pied = el('p', 's-donnees-pied', source());

      if (d.mode === 'vote') {
        tete.appendChild(el('h2', 's-donnees-titre', 'Et vous, aujourd’hui ?'));
        var v = el('div', 's-donnees-vote');
        v.appendChild(el('p', 's-donnees-consigne', 'Répondez sur votre tablette' +
          (q.type === 'multiple' ? ' · plusieurs choix possibles' : '')));
        compteur = el('p', 's-donnees-compteur');
        v.appendChild(compteur);
        corps.appendChild(v);
        pied.textContent = 'Les chiffres du questionnaire arrivent après votre réponse';
        majCompteur();
      } else if (d.mode === 'comparer') {
        titreComparer = el('h2', 's-donnees-titre', q.intitule);
        tete.appendChild(titreComparer);
        var duo = el('div', 's-donnees-duo');
        var gauche = el('section', 's-donnees-panneau');
        gauche.appendChild(titrePanneau('Le questionnaire', 'q'));
        gauche.appendChild(el('p', 's-donnees-effectif', pluriel(q.effectif, 'réponse')));
        grapheQ = graphe(rangees(q), q.effectif, 'q', animer, 100);
        gauche.appendChild(grapheQ);
        zoneSalle = el('section', 's-donnees-panneau');
        duo.appendChild(gauche);
        duo.appendChild(zoneSalle);
        corps.appendChild(duo);
        if (q.type === 'multiple') pied.textContent = source() + ' · plusieurs choix possibles';
        majSalle(animer);
      } else if (d.mode === 'duo') {
        tete.appendChild(el('h2', 's-donnees-titre', phrase(q)));
        var duo2 = el('div', 's-donnees-duo');
        var ech = Math.max(maxPct(rangees(q.gauche), q.gauche.effectif), maxPct(rangees(q.droite), q.droite.effectif));
        [q.gauche, q.droite].forEach(function (pan) {
          var s = el('section', 's-donnees-panneau');
          s.appendChild(titrePanneau(pan.titre, 'q'));
          s.appendChild(el('p', 's-donnees-effectif', pan.note || pluriel(pan.effectif, 'réponse')));
          s.appendChild(graphe(rangees(pan), pan.effectif, 'q', animer, ech));
          duo2.appendChild(s);
        });
        corps.appendChild(duo2);
      } else if (d.mode === 'chiffres') {
        tete.appendChild(el('h2', 's-donnees-titre', phrase(q)));
        var rangee = el('div', 's-donnees-tuiles' + (animer ? ' s-donnees-depart' : ''));
        q.tuiles.forEach(function (t, k) {
          var tu = el('div', 's-donnees-tuile');
          tu.style.setProperty('--k', k);
          tu.appendChild(el('p', 's-donnees-tuile-valeur', String(t.valeur)));
          tu.appendChild(el('p', 's-donnees-tuile-libelle', t.libelle));
          rangee.appendChild(tu);
        });
        corps.appendChild(rangee);
        if (animer) requestAnimationFrame(function () {
          requestAnimationFrame(function () { rangee.classList.remove('s-donnees-depart'); });
        });
      } else {
        tete.appendChild(el('h2', 's-donnees-titre', phrase(q)));
        corps.appendChild(graphe(rangees(q), q.effectif, 'q', animer));
        if (q.type === 'multiple') pied.textContent = source() + ' · plusieurs choix possibles';
      }
      scene.appendChild(tete);
      scene.appendChild(corps);
      var bas = el('footer', 's-donnees-bas');
      bas.appendChild(el('p', 's-donnees-pagination', (i + 1) + ' · ' + liste.length));
      bas.appendChild(pied);
      scene.appendChild(bas);
    }

    function majCompteur() {
      if (!compteur) return;
      var q = diapos(ctx)[indice(ctx)].q;
      var n = compterSalle(ctx, q).repondants;
      compteur.textContent = pluriel(n, 'réponse');
    }

    function lignesSalle(q, s) {
      var connues = rangees(q).map(function (m) { return m.libelle; });
      return connues.map(function (l) {
        if (AUTRES.test(l)) {
          var n = 0;
          Object.keys(s.compte).forEach(function (k) { if (connues.indexOf(k) < 0 || AUTRES.test(k)) n += s.compte[k]; });
          return { libelle: l, n: n };
        }
        return { libelle: l, n: s.compte[l] || 0 };
      });
    }

    function majSalle(animer) {
      if (!zoneSalle) return;
      var q = diapos(ctx)[indice(ctx)].q;
      var s = compterSalle(ctx, q);
      var lignes = lignesSalle(q, s);
      zoneSalle.innerHTML = '';
      zoneSalle.appendChild(titrePanneau('La salle, aujourd’hui', 'salle'));
      zoneSalle.appendChild(el('p', 's-donnees-effectif', pluriel(s.repondants, 'réponse')));
      var ech = Math.max(maxPct(rangees(q), q.effectif), maxPct(lignes, s.repondants));
      zoneSalle.appendChild(graphe(lignes, s.repondants, 'salle', animer, ech));
      if (grapheQ) Array.prototype.forEach.call(grapheQ.querySelectorAll('.s-donnees-barre'), function (b, k) {
        b.style.setProperty('--w', (pct(rangees(q)[k].n, q.effectif) / ech).toFixed(4));
      });
      /* phrase-titre : ce qu'on voit en comparant les deux têtes */
      var a = enTete(q);
      var b = null;
      lignes.forEach(function (m) { if (!AUTRES.test(m.libelle) && (!b || m.n > b.n)) b = m; });
      var exaequo = b ? lignes.filter(function (m) { return !AUTRES.test(m.libelle) && m.n === b.n; }).length > 1 : false;
      if (titreComparer) {
        var t;
        if (!s.repondants || !b || !b.n) t = q.intitule;
        else if (exaequo) t = 'Le questionnaire : « ' + (a ? a.libelle : '?') + ' ». La salle hésite encore';
        else if (a && a.libelle === b.libelle) t = 'En tête des deux côtés : « ' + a.libelle + ' »';
        else t = 'Le questionnaire : « ' + (a ? a.libelle : '?') + ' ». La salle : « ' + b.libelle + ' »';
        titreComparer.textContent = typo(t);
      }
    }

    /* mise à jour douce : les barres glissent vers leur nouvelle longueur */
    function majDouce() {
      if (!zoneSalle) { majCompteur(); return; }
      var ancien = zoneSalle.querySelectorAll('.s-donnees-barre');
      var largeurs = Array.prototype.map.call(ancien, function (b) { return b.style.getPropertyValue('--w'); });
      majSalle(false);
      var neuves = zoneSalle.querySelectorAll('.s-donnees-barre');
      if (ctx.reduireMouvement || !largeurs.length || neuves.length !== largeurs.length) return;
      Array.prototype.forEach.call(neuves, function (b, k) {
        var cible = b.style.getPropertyValue('--w');
        b.style.setProperty('--w', largeurs[k]);
        b.classList.add('s-donnees-glisse');
        requestAnimationFrame(function () { requestAnimationFrame(function () { b.style.setProperty('--w', cible); }); });
      });
    }

    function verifier() {
      var i = indice(ctx);
      if (i !== dernier) { dernier = i; dessiner(); }
    }

    dessiner();
    dernier = indice(ctx);
    var stop1 = ctx.surChangement ? ctx.surChangement(function () {
      var i = indice(ctx);
      if (i !== dernier) { dernier = i; dessiner(); return; }
      majDouce();
    }) : null;
    var stop2 = ctx.surCommande ? ctx.surCommande(function () { verifier(); }) : null;
    var minuterie = setInterval(verifier, 400);
    return function quitter() {
      clearInterval(minuterie);
      if (typeof stop1 === 'function') stop1();
      if (typeof stop2 === 'function') stop2();
    };
  }

  /* ---------- tablette ---------- */
  function participer(racine, ctx) {
    var cle = null;
    function regardez() {
      var r = el('div', 's-regardez s-donnees-regardez');
      var e = el('span', 's-regardez-emoji', '👀');
      e.setAttribute('aria-hidden', 'true');
      r.appendChild(e);
      r.appendChild(el('p', '', 'Regardez l’écran'));
      r.appendChild(el('p', 's-donnees-t-aide', 'Ce que vous avez répondu au questionnaire'));
      return r;
    }
    function dessiner() {
      var liste = diapos(ctx);
      var d = liste[indice(ctx)];
      var q = d && (d.mode === 'vote' || d.mode === 'comparer') ? d.q : null;
      var nouvelleCle = q ? q.id : '-';
      if (nouvelleCle === cle) return;
      cle = nouvelleCle;
      racine.innerHTML = '';
      if (!q) { racine.appendChild(regardez()); return; }
      var boite = el('div', 's-donnees-tablette');
      racine.appendChild(boite);
      boite.appendChild(el('h2', 's-donnees-t-question', q.intitule));
      var multiple = q.type === 'multiple';
      boite.appendChild(el('p', 's-donnees-t-aide', multiple ? 'Plusieurs choix possibles' : 'Un seul choix'));
      var choix = rangees(q).filter(function (m) { return !AUTRES.test(m.libelle); });
      var grille = el('div', 's-donnees-t-choix');
      grille.setAttribute('role', 'group');
      grille.setAttribute('aria-label', q.intitule);
      var mienne = ctx.maReponse ? ctx.maReponse(q.id) : undefined;
      var coches = Array.isArray(mienne) ? mienne.slice() : (typeof mienne === 'string' ? [mienne] : []);
      var merci = el('p', 's-donnees-t-merci');
      merci.setAttribute('aria-live', 'polite');
      function marquer() {
        Array.prototype.forEach.call(grille.children, function (b) {
          b.setAttribute('aria-pressed', coches.indexOf(b.dataset.v) >= 0 ? 'true' : 'false');
        });
        merci.textContent = coches.length ? 'C’est noté ✓ Regardez l’écran' : '';
      }
      choix.forEach(function (m) {
        var b = el('button', 's-donnees-t-bouton');
        b.type = 'button';
        b.dataset.v = m.libelle;
        b.appendChild(el('span', 's-donnees-t-coche'));
        b.appendChild(el('span', '', m.libelle));
        b.addEventListener('click', function () {
          if (multiple) {
            var k = coches.indexOf(m.libelle);
            if (k >= 0) coches.splice(k, 1); else coches.push(m.libelle);
            ctx.repondre(q.id, coches.slice());
          } else {
            coches = [m.libelle];
            ctx.repondre(q.id, m.libelle);
          }
          marquer();
        });
        grille.appendChild(b);
      });
      boite.appendChild(grille);
      boite.appendChild(merci);
      marquer();
    }
    dessiner();
    var stop = ctx.surCommande ? ctx.surCommande(function () { dessiner(); }) : null;
    var stop2 = ctx.surChangement ? ctx.surChangement(function () { dessiner(); }) : null;
    var minuterie = setInterval(dessiner, 600);
    return function quitter() {
      clearInterval(minuterie);
      if (typeof stop === 'function') stop();
      if (typeof stop2 === 'function') stop2();
    };
  }

  /* ---------- conducteur ---------- */
  function conducteur(racine, ctx) {
    function dessiner() {
      racine.innerHTML = '';
      var boite = el('div', 's-donnees-cond');
      var d = donnees();
      if (d.fictif) {
        boite.appendChild(el('p', 's-donnees-cond-alerte',
          '⚠ DONNÉES FICTIVES — à remplacer : python -X utf8 _outils/formation/forms-agreger.py <export>'));
      } else {
        boite.appendChild(el('p', 's-donnees-cond-ok', pluriel(d.effectif, 'réponse') +
          (d.periode ? ', ' + d.periode : '') + ' · agrégé le ' + (d.date || '?') + ' · seuil de ' + (d.seuil || 5)));
      }
      var liste = diapos(ctx);
      var i = indice(ctx);
      var ol = el('ol', 's-donnees-cond-liste');
      liste.forEach(function (x, k) {
        var li = el('li');
        var court = x.mode === 'chiffres' || x.mode === 'duo' ? (x.q.phrase || x.q.intitule) : x.q.intitule;
        var b = el('button', 's-donnees-cond-saut' + (k === i ? ' s-donnees-cond-ici' : ''),
          court + (x.mode === 'vote' ? ' — la salle répond' : x.mode === 'comparer' ? ' — côte à côte' : ''));
        b.type = 'button';
        if (k === i) b.setAttribute('aria-current', 'step');
        b.addEventListener('click', function () { aller(ctx, k); dessiner(); });
        li.appendChild(b);
        ol.appendChild(li);
      });
      boite.appendChild(ol);
      var ici = liste[i];
      if (ici) {
        var note = ici.mode === 'vote'
          ? 'La salle répond, aucun chiffre à l’écran. → quand le compteur ralentit.'
          : (ici.q.note || '');
        if (ici.mode === 'comparer' && ici.q.note) note = ici.q.note;
        if (note) boite.appendChild(el('p', 's-donnees-cond-note', note));
      }
      racine.appendChild(boite);
    }
    dessiner();
    var minuterie = setInterval(function () {
      var ici = racine.querySelector('.s-donnees-cond-ici');
      var k = Array.prototype.indexOf.call(racine.querySelectorAll('.s-donnees-cond-saut'), ici);
      if (k !== indice(ctx)) dessiner();
    }, 700);
    return function quitter() { clearInterval(minuterie); };
  }

  function aller(ctx, i) {
    ctx.poser({ i: i });
    if (ctx.commande) ctx.commande('sousdiapo', { i: i });
  }

  /* Faux participant : répond aux questions en direct, au hasard pondéré par
     le questionnaire (plausible), étalé sur une trentaine de secondes. */
  function simuler(p, ctx) {
    var alea = p && typeof p.alea === 'function' ? p.alea : Math.random;
    var out = [];
    directs(ctx).forEach(function (q, j) {
      var mods = rangees(q).filter(function (m) { return !AUTRES.test(m.libelle); });
      if (!mods.length || alea() < 0.12) return; // quelques-uns ne répondent pas
      var delai = Math.round(1500 + alea() * 28000) + j * 1000;
      if (q.type === 'multiple') {
        var v = mods.filter(function (m) { return alea() < Math.min(0.95, m.n / Math.max(1, q.effectif)); })
          .map(function (m) { return m.libelle; });
        if (!v.length) v = [mods[Math.floor(alea() * mods.length)].libelle];
        out.push([q.id, v, delai]);
      } else {
        var total = mods.reduce(function (s, m) { return s + m.n + 2; }, 0);
        var x = alea() * total;
        var pris = mods[mods.length - 1];
        for (var k = 0; k < mods.length; k++) { x -= mods[k].n + 2; if (x <= 0) { pris = mods[k]; break; } }
        out.push([q.id, pris.libelle, delai]);
      }
    });
    return out;
  }

  window.Seance.enregistrer('donnees', {
    qrCoin: false,   // le pied de la scène occupe le coin : pas de petit QR
    projeter: projeter,
    participer: participer,
    conducteur: conducteur,
    avancer: function (ctx) {
      var i = indice(ctx);
      if (i < diapos(ctx).length - 1) { aller(ctx, i + 1); return true; }
      return false;
    },
    reculer: function (ctx) {
      var i = indice(ctx);
      if (i > 0) { aller(ctx, i - 1); return true; }
      return false;
    },
    simuler: simuler
  });
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* etapes/ouverture-idees.js */
try {
/* Les dessins des « grandes réussites » de l'ouverture (projection), et le
 * petit outil de schéma (cases et flèches) que partage etapes/ouverture.js.
 * Un dessin par réussite : window.SEANCE_DESSINS[idee](d, o) renvoie du HTML.
 * Le contenu (mots, chiffres, exemples) vit dans contenus/ouverture.js.
 * Structures seulement (boîtes, flèches, cartes) : aucun objet dessiné de
 * mémoire ; la paillasse et les avant / après sont de vraies captures.
 *
 * window.SEANCE_SCHEMA({ l, h, large, liens, cases }) : un plan de l × h
 * unités, affiché sur « large » % du cadre. Les cases sont du HTML (leur
 * contenu se centre tout seul), les flèches un SVG dessous.
 *   liens : { d, pointe: [x, y], vers: 'd'|'g'|'h'|'b', pas, classe } ;
 *           d s'arrête à la base de la pointe
 *   cases : { x, y, l, h, html, classe, balise, attrs }
 *
 * La vraie réponse d'élève (« feedback ») : jamais dans le dépôt. Loïc
 * charge un fichier local depuis le conducteur ; il reste dans le
 * localStorage de CE navigateur, avec une date de péremption.
 */
(function () {
  'use strict';

  function esc(s) {
    /* espace insécable devant : ; ? ! » $ % et après « */
    s = String(s == null ? '' : s).replace(/ ([:;?!»$%])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function deux(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- la vraie réponse, gardée dans ce navigateur ---------- */
  var CLE = 'seance.copie', PEREMPTION = '2026-12-19T23:59:59';
  function lire() {
    try {
      var c = JSON.parse(localStorage.getItem(CLE) || 'null');
      if (!c) return null;
      if (Date.now() > Date.parse(c.jusqua || PEREMPTION)) { localStorage.removeItem(CLE); return null; }
      return valide(c) ? c : null;
    } catch (e) { return null; }
  }
  function valide(c) {
    return !!c && Array.isArray(c.versions) && c.versions.length >= 2 && c.versions.length <= 4 &&
      c.versions.every(function (v) { return v && typeof v.texte === 'string' && v.texte.length <= 400 && (v.retour == null || typeof v.retour === 'string'); });
  }
  function ecrire(texte) {
    var c = JSON.parse(texte);
    if (!valide(c)) throw new Error('forme');
    localStorage.setItem(CLE, JSON.stringify({
      question: String(c.question || ''), jusqua: PEREMPTION,
      versions: c.versions.map(function (v) { return { texte: v.texte, retour: v.retour || '', n: Number(v.n) || 0 }; })
    }));
  }
  function effacer() { try { localStorage.removeItem(CLE); } catch (e) {} }

  /* ---------- le schéma : cases et flèches ---------- */
  var POINTE = 26, AILE = 17;
  function pointe(p, vers) {
    var x = p[0], y = p[1];
    if (vers === 'd') return [x, y, x - POINTE, y - AILE, x - POINTE, y + AILE];
    if (vers === 'g') return [x, y, x + POINTE, y - AILE, x + POINTE, y + AILE];
    if (vers === 'h') return [x, y, x - AILE, y + POINTE, x + AILE, y + POINTE];
    return [x, y, x - AILE, y - POINTE, x + AILE, y - POINTE];
  }
  function schema(o) {
    var s = '<div class="s-sch ' + (o.classe || '') + '" style="--sch-l:' + o.l + ';--sch-h:' + o.h + ';--sch-large:' + o.large + '">' +
      '<svg class="s-sch-liens" viewBox="0 0 ' + o.l + ' ' + o.h + '" aria-hidden="true">' +
      (o.liens || []).map(function (f) {
        return '<g class="s-sch-lien ' + (f.classe || '') + '"' + (f.pas ? ' data-pas="' + f.pas + '"' : '') + '>' +
          '<path class="s-sch-trait" d="' + f.d + '"/><path class="s-sch-flux" d="' + f.d + '"/>' +
          '<polygon points="' + pointe(f.pointe, f.vers).join(' ') + '"/></g>';
      }).join('') + '</svg>';
    return s + (o.cases || []).map(function (c) {
      var b = c.balise || 'div';
      return '<' + b + ' class="s-sch-case ' + (c.classe || '') + '" style="--x:' + c.x + ';--y:' + c.y + ';--l:' + c.l + ';--h:' + c.h + '"' + (c.attrs ? ' ' + c.attrs : '') + '>' + c.html + '</' + b + '>';
    }).join('') + '</div>';
  }
  function nomme(x) {
    return '<span class="s-sch-icone" aria-hidden="true">' + esc(x.icone) + '</span><b>' + esc(x.nom) + '</b>' + (x.texte ? '<i>' + esc(x.texte) + '</i>' : '');
  }

  /* ---------- petites pièces ---------- */
  function chiffres(liste) {
    if (!liste || !liste.length) return '';
    return '<ul class="s-des-chiffres">' + liste.map(function (c, j) {
      return '<li style="--j:' + j + '"><b>' + esc(c.valeur) + '</b> ' + esc(c.libelle) + '</li>';
    }).join('') + '</ul>';
  }

  var D = {};

  /* l'architecture d'un cours : ce que j'avais, la séquence, l'élève et moi */
  D.architecture = function (d) {
    var e = d.etiquettes || {}, LB = 330, HB = 174, ys = [71, 263, 455];
    function lignes(t) { return esc(t).replace(/\n/g, '<br>'); }
    function zone(x, l, pas, nom, classe) { return { x: x, y: 25, l: l, h: 632, classe: 's-cha-zone ' + classe, attrs: 'data-pas="' + pas + '"', html: '<span>' + esc(nom) + '</span>' }; }
    function bouton(x, o) {
      return { x: o.x, y: o.y, l: o.l, h: o.h, balise: 'button', classe: 's-cha-noeud ' + o.classe, attrs: 'type="button" data-pas="' + o.pas + '"' + (x.ouvre ? ' data-ouvre="' + esc(x.ouvre) + '"' : ''),
        html: '<span class="s-sch-icone" aria-hidden="true">' + esc(x.icone) + '</span><b>' + esc(x.nom) + '</b>' + (x.texte ? '<i>' + esc(x.texte) + '</i>' : '') };
    }
    var cases = [zone(0, 372, 1, d.avant.nom, 's-arc-avant'), zone(580, 734, 2, d.sequence.nom, 's-arc-seq')]
      .concat(d.avant.items.map(function (x, j) { return bouton(x, { x: 26, y: ys[j], l: 320, h: HB, pas: 1, classe: 's-arc-doc' }); }))
      .concat(d.sequence.briques.map(function (x, j) { return bouton(x, { x: j % 2 ? 958 : 606, y: ys[j >> 1], l: LB, h: HB, pas: 2, classe: 's-arc-brique' }); }))
      .concat([
        { x: 1500, y: 35, l: 340, h: 226, classe: 's-cha-noeud s-arc-qui', attrs: 'data-pas="3"', html: nommeBref(d.eleve) },
        { x: 1500, y: 421, l: 340, h: 226, classe: 's-cha-noeud s-arc-qui', attrs: 'data-pas="3"', html: nommeBref(d.prof) },
        { x: 374, y: 181, l: 204, h: 110, classe: 's-cha-mot s-arc-repris', attrs: 'data-pas="2"', html: '<span>' + lignes(e.repris) + '</span>' },
        { x: 940, y: 703, l: 720, h: 70, classe: 's-cha-mot s-cha-mot-retour', attrs: 'data-pas="4"', html: '<span>' + lignes(e.retour) + '</span>' }
      ]);
    return schema({ l: 1846, h: 785, large: 81, classe: 's-cha s-arc', cases: cases, liens: [
      { pas: 2, d: 'M388,341 H538', pointe: [566, 341], vers: 'd', classe: 's-cha-saut' },
      { pas: 3, d: 'M1330,123 H1464', pointe: [1490, 123], vers: 'd' },
      { pas: 3, d: 'M1487,175 H1353', pointe: [1327, 175], vers: 'g' },
      { pas: 3, d: 'M1644,273 V385', pointe: [1644, 411], vers: 'b' },
      { pas: 3, d: 'M1696,409 V297', pointe: [1696, 271], vers: 'h' },
      { pas: 4, d: 'M1670,659 V688 Q1670,738 1620,738 H998 Q948,738 948,697', pointe: [948, 669], vers: 'h', classe: 's-cha-retour' }
    ] });
  };
  /* une classe : ses supports, le compte de l'élève au centre, mon écran.
     Sans appuis (d.appuis absent), tout est là d'emblée. */
  D.classe = function (d) {
    var s = d.supports, e = d.etiquettes || {}, pas = !!d.appuis;
    function p(n) { return pas ? n : -1; }
    function lignes(t) { return esc(t).replace(/\n/g, '<br>'); }
    function boite(x, cle, n, y, l, classe) {
      return { x: x, y: y, l: l, h: 190, classe: 's-cha-noeud s-arc-qui s-cla-boite ' + (classe || ''), attrs: 'data-pas="' + p(n) + '"', html: nommeBref(s[cle]) };
    }
    function mot(cle, n, x, y, l, h, classe) {
      return e[cle] ? { x: x, y: y, l: l, h: h, classe: 's-cha-mot s-cla-mot ' + (classe || ''), attrs: 'data-pas="' + p(n) + '"', html: '<span>' + lignes(e[cle]) + '</span>' } : null;
    }
    var cases = [boite(0, 'sources', 1, 25, 440), boite(640, 'cours', 1, 45, 500), boite(0, 'fiche', 1, 292, 440), boite(0, 'quiz', 1, 560, 440),
      boite(590, 'compte', 2, 335, 600, 's-cla-compte'), boite(1406, 'cartes', 2, 560, 440), boite(1406, 'prof', 3, 45, 440),
      mot('sources', 1, 440, 5, 200, 84), mot('quiz', 1, 585, 560, 290, 90), mot('cartes', 2, 1010, 590, 380, 60),
      mot('retour', 3, 1150, 60, 250, 60), mot('reponses', 3, 1215, 362, 330, 60), mot('noms', 3, 470, 700, 840, 76, 's-cha-mot-retour')].filter(Boolean);
    var liens = [
      { pas: p(1), d: 'M452,110 H602', pointe: [628, 110], vers: 'd' },
      { pas: p(1), d: 'M640,160 H565 Q510,160 510,215 V332 Q510,387 478,387', pointe: [452, 387], vers: 'g' },
      { pas: p(2), d: 'M850,247 V297', pointe: [850, 323], vers: 'b' },
      { pas: p(2), d: 'M930,323 V273', pointe: [930, 247], vers: 'h' },
      { pas: p(2), d: 'M890,537 V605 Q890,665 950,665 H1368', pointe: [1394, 665], vers: 'd' },
      { pas: p(3), d: 'M1202,430 H1566 Q1626,430 1626,370 V273', pointe: [1626, 247], vers: 'h' },
      { pas: p(3), d: 'M1394,150 H1178', pointe: [1152, 150], vers: 'g', classe: 's-cha-retour' }
    ];
    if (e.quiz) liens.push({ pas: p(1), d: 'M452,655 H505 Q560,655 560,600 V262 Q560,210 602,210', pointe: [628, 210], vers: 'd', classe: 's-cha-retour' });
    return schema({ l: 1846, h: 785, large: 81, classe: 's-cha s-arc s-cla', cases: cases, liens: liens });
  };
  function nommeBref(x) { return '<span class="s-sch-icone" aria-hidden="true">' + esc(x.icone) + '</span><b>' + esc(x.nom) + '</b><i>' + esc(x.texte) + '</i>'; }

  D.labo = function (d, o) {
    return '<div class="s-des-labo">' +
      '<figure class="s-des-capture"><img src="' + esc(o.url(d.image)) + '" alt="' + esc(d.alt || '') + '"></figure>' +
      '<div class="s-des-ailleurs">' + (d.pistesTitre ? '<h3>' + esc(d.pistesTitre) + '</h3>' : '') + '<ul class="s-des-pistes">' + (d.pistes || []).map(function (p, j) {
        return '<li style="--j:' + j + '"><span aria-hidden="true">' + esc(p.icone) + '</span><div><b>' + esc(p.nom) + '</b><i>' + esc(p.texte) + '</i></div></li>';
      }).join('') + '</ul></div></div>';
  };

  D.differenciation = function (d) {
    /* trous : true (tous les mots clés), ou la liste de ceux qui restent à écrire */
    function mots(trous) {
      return (d.definition || []).map(function (m) {
        var cle = /^\[(.*)\]$/.exec(m);
        if (!cle) return esc(m);
        return trous === true || (trous || []).indexOf(cle[1]) >= 0 ? '<u class="s-des-trou" aria-label="à compléter"></u>' : esc(cle[1]);
      }).join('');
    }
    return '<div class="s-des-fiches">' + (d.fiches || []).map(function (f, j) {
      return '<article class="s-des-feuille' + (f.adaptee ? ' s-des-adaptee' : '') + '" style="--j:' + j + '">' +
        '<span class="s-des-onglet">' + esc(f.nom) + '</span>' +
        '<h4>' + esc(d.rubrique || '') + '</h4>' +
        '<p>' + mots(f.trous) + '</p>' +
      '</article>';
    }).join('<span class="s-des-egal" aria-hidden="true">=</span>') + '</div>';
  };

  /* un départ, un chemin commun (chemins[1]), une arrivée ; au-dessus et en
     dessous, ce qui s'ajoute en option, hors du chemin */
  D.parcours = function (d) {
    var c = d.chemins || [], mil = 360;
    function option(y) { return { x: 905, y: y, l: 230, h: 60, classe: 's-des-option', html: '<span>' + esc(d.option || '') + '</span>' }; }
    return schema({ l: 1780, h: 720, large: 77, classe: 's-des-parcours',
      liens: [
        { classe: 's-sch-on', vers: 'd', pointe: [552, mil], d: 'M372,' + mil + ' H526' },
        { classe: 's-sch-on', vers: 'd', pointe: [1412, mil], d: 'M1218,' + mil + ' H1386' },
        { classe: 's-des-tirets', vers: 'b', pointe: [882, 233], d: 'M882,160 V207' },
        { classe: 's-des-tirets', vers: 'b', pointe: [882, 548], d: 'M882,477 V522' }
      ],
      cases: [
        { x: 0, y: mil - 130, l: 360, h: 260, classe: 's-des-borne', html: nomme(d.depart) },
        { x: 625, y: 0, l: 515, h: 150, classe: 's-des-chemin s-des-chemin-plus', html: nomme(c[0]) },
        { x: 565, y: mil - 115, l: 640, h: 230, classe: 's-des-chemin s-des-chemin-commun', html: nomme(c[1]) },
        { x: 625, y: 560, l: 515, h: 150, classe: 's-des-chemin s-des-chemin-plus', html: nomme(c[2]) },
        { x: 1425, y: mil - 130, l: 355, h: 260, classe: 's-des-borne', html: nomme(d.arrivee) },
        option(167), option(482)
      ] });
  };

  D.cartes = function (d) {
    return '<div class="s-des-cartes" data-rejoue title="Rejouer">' + (d.cartes || []).map(function (c, j) {
      return '<div class="s-des-carte" style="--j:' + j + '"><div class="s-des-carte-dos">' +
        '<div class="s-des-face s-des-recto"><span>' + esc(c.icone) + ' ' + esc(c.matiere) + '</span><b>' + esc(c.recto) + '</b></div>' +
        '<div class="s-des-face s-des-verso"><span>' + esc(c.icone) + ' ' + esc(c.matiere) + '</span><b>' + esc(c.verso) + '</b></div>' +
      '</div></div>';
    }).join('') + '</div>' +
    '<ol class="s-des-boites">' + (d.boites || []).map(function (b, j) { return '<li style="--j:' + j + '">' + esc(b) + '</li>'; }).join('') + '</ol>';
  };

  /* le parcours et la copie ne font qu'un : essai, retour, reprise */
  /* la taille du texte (en --u) pour que la copie la plus longue tienne :
   * hauteur = a·f² (les lignes pleines) + b·f (la dernière, entamée) */
  function tailleCopie(versions, longs) {
    var n = versions.length, large = (90 - (n - 1) * 1.4) / n - 4.2, haut = longs ? 20 : 17, b = 2.2;
    return versions.reduce(function (f, v) {
      var a = (v.texte.length * 1.35 + (v.retour || '').length * 1.06) * 0.53 / large;
      return Math.max(1, Math.min(f, (Math.sqrt(b * b + 4 * a * haut) - b) / (2 * a)));
    }, 2).toFixed(2);
  }
  /* les fautes de l'exemple, soulignées comme dans un traitement de texte */
  function souligne(v) {
    var h = esc(v.texte);
    (v.fautes || []).forEach(function (f) { h = h.replace(esc(f), '<u class="s-des-faute">' + esc(f) + '</u>'); });
    return h;
  }
  D.feedback = function (d) {
    var vraie = lire(), e = d.etiquettes || {}, pas = d.pas || [];
    var versions = vraie ? vraie.versions : (d.versions || []);
    var question = vraie ? vraie.question : d.question_eleve;
    var longs = versions.some(function (v) { return v.texte.length > 120; });
    return '<p class="s-des-question"><span class="s-des-etiq' + (vraie ? ' s-des-etiq-vraie' : '') + '">' + esc(vraie ? e.vraie : e.exemple) + '</span>' + (question ? ' ' + esc(question) : '') + '</p>' +
      '<div class="s-des-copie s-des-c' + versions.length + (longs ? ' s-des-longs' : '') + '" style="--f:' + tailleCopie(versions, longs) + '">' + versions.map(function (v, j) {
        var fin = j === versions.length - 1;
        return '<div class="s-des-version' + (fin ? ' s-des-fin' : '') + '" style="--j:' + j + '">' +
          '<p class="s-des-pas"><b>' + (v.n || j + 1) + '</b><span>' + esc(pas[Math.min(j, pas.length - 1)] || e.version || '') + '</span><i aria-hidden="true"></i></p>' +
          '<div class="s-des-papier"><span class="s-des-qui">✍️ ' + esc(e.eleve || '') + '</span><p>' + souligne(v) + '</p></div>' +
          (v.retour ? '<div class="s-des-bulle"><span>' + (fin ? '✅ ' : '💬 ') + esc(e.retour || 'Retour') + '</span><p>' + esc(v.retour) + '</p></div>' : '') +
          (v.auto ? '<p class="s-des-auto"><b>⚙️ ' + esc(e.auto || '') + '</b> ' + esc(v.auto) + '</p>' : '') +
        '</div>';
      }).join('') + '</div>' +
      (d.limites && d.limites.length ? '<div class="s-des-limites"><b>' + esc(d.limitesTitre || '') + '</b><ul>' + d.limites.map(function (l) {
        return '<li><span aria-hidden="true">' + esc(l.icone) + '</span> ' + esc(l.texte) + '</li>';
      }).join('') + '</ul></div>' : '');
  };

  D.outils = function (d) {
    return '<ul class="s-des-trousse">' + (d.outils || []).map(function (o2, j) {
        return '<li style="--j:' + j + '"><span aria-hidden="true">' + esc(o2.icone) + '</span><b>' + esc(o2.nom) + '</b><i>' + esc(o2.texte) + '</i></li>';
      }).join('') + '</ul>';
  };

  window.SEANCE_DESSINS = D;
  window.SEANCE_SCHEMA = schema;
  window.SEANCE_COPIE = { lire: lire, ecrire: ecrire, effacer: effacer, cle: CLE };
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* etapes/ouverture.js */
try {
/* Étape « ouverture » : Comment je produis.
 * Contenu : contenus/ouverture.js (window.SEANCE_OUVERTURE) ; la première
 * diapo vient de contenus/objectif.js (window.SEANCE_OBJECTIF).
 *
 * Projection : des diapos rangées en trois parties (leurs noms restent en
 * bas). ctx.etat, partagé entre conducteur et projection :
 *   i       le pas (une diapo ; quatre pour la chaîne, qui se construit)
 *   ouvert  l'id d'un panneau ('m:claude' pour un maillon, 'modeles'…) ou null
 *   revele  la réponse du panneau « erreur » est montrée
 * « Suivant » n'ouvre jamais un panneau ; s'il y en a un d'ouvert, il le
 * ferme. On ouvre depuis le conducteur, ou d'un clic sur l'élément à
 * l'écran ; un clic n'importe où sur le panneau, ou Échap, le ferme.
 * Les « réussites » (champ idee) et l'outil de schéma sont dans
 * etapes/ouverture-idees.js (SEANCE_DESSINS, SEANCE_SCHEMA).
 *
 * Tablette : la chaîne en deux boucles ; chaque maillon se touche et ouvre
 * une fiche courte. Avec tablette.suivre (par défaut), un maillon s'ouvre
 * quand il apparaît à l'écran ; sinon, tous sont ouverts d'emblée.
 *
 * Aucune requête externe : les liens « en savoir plus » sont de simples
 * liens, ouverts dans un nouvel onglet ; rien n'est chargé par la page.
 */
(function () {
  'use strict';
  if (!window.Seance || typeof window.Seance.enregistrer !== 'function') return;

  function C() { return window.SEANCE_OUVERTURE || { diapos: [] }; }
  function O() { return window.SEANCE_OBJECTIF || null; }
  /* montrer: false retire une diapo ou un panneau, partout. */
  function gardes(liste) { return (liste || []).filter(function (x) { return x.montrer !== false; }); }
  C().diapos = gardes(C().diapos).filter(function (d) { return !d.objectif || !!O(); });
  C().panneaux = gardes(C().panneaux);
  function T() { return C().tablette || {}; }

  /* Les chemins du contenu sont donnés depuis formation/ : on les résout
     depuis ce script (formation/seance/etapes/), quelle que soit la page. */
  var ICI = (document.currentScript && document.currentScript.src) || location.href;
  function depuisFormation(chemin) {
    if (/^https?:\/\//i.test(chemin)) return chemin;
    try { return new URL('../../' + chemin, ICI).href; } catch (e) { return chemin; }
  }

  function esc(s) {
    /* espace insécable devant : ; ? ! » $ % et après « */
    s = String(s == null ? '' : s).replace(/ ([:;?!»$%])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function lignes(s) { return esc(s).replace(/\n/g, '<br>'); }
  /* « [à compléter par Loïc] » et autres crochets : jamais montrés. */
  function aCompleter(v) { return !v || /^\s*\[/.test(String(v)); }
  function montrable(v) { return !!v && !aCompleter(v); }
  function titreDe(d) { return d.objectif ? O().titre : d.titre; }

  /* ---------- les pas : un par diapo, quatre pour un schéma qui se construit ---------- */
  function appuis(d) { return d.noeuds ? d.pas : (d.appuis || null); }
  function pas() {
    var liste = [];
    C().diapos.forEach(function (d, di) {
      var a = appuis(d);
      if (!a) { liste.push({ d: di, n: 0 }); return; }
      for (var n = 1; n <= a.length; n++) liste.push({ d: di, n: n });
    });
    return liste;
  }
  function position(ctx) {
    var i = ctx && ctx.etat && typeof ctx.etat.i === 'number' ? ctx.etat.i : 0;
    return Math.max(0, Math.min(i, pas().length - 1));
  }
  function premierPas(di) {
    var l = pas();
    for (var k = 0; k < l.length; k++) if (l[k].d === di) return k;
    return 0;
  }
  function indexChaine() {
    var ds = C().diapos;
    for (var k = 0; k < ds.length; k++) if (ds[k].noeuds) return k;
    return -1;
  }
  function noeudsChaine() { var k = indexChaine(); return k < 0 ? [] : C().diapos[k].noeuds; }
  function idees() { return C().diapos.filter(function (d) { return !!d.idee; }); }

  /* ---------- ce qui s'ouvre : les maillons et les panneaux ---------- */
  function ouvrables() {
    return noeudsChaine().map(function (x) {
      return { id: 'm:' + x.cle, type: 'maillon', icone: x.icone, bouton: x.nom, titre: x.nom, noeud: x };
    }).concat(C().panneaux);
  }
  function ouvrable(id) { return id ? ouvrables().filter(function (o) { return o.id === id; })[0] || null : null; }
  function ouvert(ctx) { return ouvrable(ctx && ctx.etat && ctx.etat.ouvert); }
  function ouvrir(ctx, id) { ctx.poser({ ouvert: ouvrable(id) ? id : null, revele: false }); }
  function fermer(ctx) { ctx.poser({ ouvert: null, revele: false }); }
  function panneauDe(cle, type) { return C().panneaux.filter(function (p) { return p.maillon === cle && p.type === type; })[0] || null; }

  /* ---------- la chaîne : deux boucles et un retour ---------- */
  var L = 310, H = 210;
  var PLACES = { dicte: [45, 185], claude: [465, 185], fichiers: [465, 560], github: [1065, 560], pages: [1065, 185], tablettes: [1485, 185], supabase: [1485, 560] };
  var ZONES = { moi: [15, 130, 790, 665], ligne: [1035, 130, 790, 665] };
  var LIENS = [
    { pas: 1, d: 'M367,266 H430', pointe: [456, 266], vers: 'd' },            // je parle
    { pas: 1, d: 'M453,314 H390', pointe: [364, 314], vers: 'g' },            // il répond
    { pas: 1, d: 'M594,407 V524', pointe: [594, 550], vers: 'b' },            // il écrit
    { pas: 1, d: 'M646,548 V431', pointe: [646, 405], vers: 'h' },            // il relit
    { pas: 1, d: 'M453,665 H260 Q200,665 200,605 V431', pointe: [200, 405], vers: 'h' }, // je teste
    { pas: 2, d: 'M787,665 H1028', pointe: [1054, 665], vers: 'd', classe: 's-cha-saut' },
    { pas: 2, d: 'M1220,548 V431', pointe: [1220, 405], vers: 'h' },
    { pas: 3, d: 'M1387,266 H1450', pointe: [1476, 266], vers: 'd' },
    { pas: 3, d: 'M1473,314 H1410', pointe: [1384, 314], vers: 'g' },
    { pas: 3, d: 'M1614,407 V524', pointe: [1614, 550], vers: 'b' },
    { pas: 3, d: 'M1666,548 V431', pointe: [1666, 405], vers: 'h' },
    { pas: 4, d: 'M1640,175 V105 Q1640,45 1580,45 H260 Q200,45 200,105 V148', pointe: [200, 174], vers: 'b', classe: 's-cha-retour' }
  ];
  function chaine(d) {
    var e = d.etiquettes || {};
    var cases = (d.zones || []).map(function (z) {
      var p = ZONES[z.id];
      return { x: p[0], y: p[1], l: p[2], h: p[3], classe: 's-cha-zone', attrs: 'data-pas="' + z.pas + '"', html: '<span>' + esc(z.nom) + '</span>' };
    }).concat(d.noeuds.map(function (x) {
      var p = PLACES[x.cle];
      return { x: p[0], y: p[1], l: L, h: H, balise: 'button', classe: 's-cha-noeud', attrs: 'type="button" data-ouvre="m:' + esc(x.cle) + '" data-pas="' + x.pas + '"',
        html: '<span class="s-sch-icone" aria-hidden="true">' + esc(x.icone) + '</span><b>' + esc(x.nom) + '</b><i>' + esc(x.legende) + '</i>' };
    }), [
      { x: 215, y: 455, l: 240, h: 150, classe: 's-cha-mot', attrs: 'data-pas="1"', html: '<span>' + lignes(e.teste) + '</span>' },
      { x: 815, y: 530, l: 210, h: 110, classe: 's-cha-mot s-cha-mot-saut', attrs: 'data-pas="2"', html: '<span>' + lignes(e.saut) + '</span>' },
      { x: 1245, y: 425, l: 235, h: 106, classe: 's-cha-mot', attrs: 'data-pas="2"', html: '<span>' + lignes(e.minute) + '</span>' },
      { x: 500, y: 10, l: 840, h: 70, classe: 's-cha-mot s-cha-mot-retour', attrs: 'data-pas="4"', html: '<span>' + lignes(e.retour) + '</span>' }
    ]);
    return window.SEANCE_SCHEMA({ l: 1840, h: 800, large: 85, classe: 's-cha', liens: LIENS, cases: cases });
  }
  /* à venir (à peine visible), déjà là, ou qui arrive */
  function majSchema(racine, n) {
    Array.prototype.forEach.call(racine.querySelectorAll('.s-sch [data-pas]'), function (x) {
      var p = Number(x.getAttribute('data-pas'));
      x.classList.toggle('s-sch-cache', p > n);
      x.classList.toggle('s-sch-on', p <= n);
      x.classList.toggle('s-sch-neuf', p === n || (n === 4 && /^m:(dicte|tablettes)$/.test(x.getAttribute('data-ouvre') || '')));
      if (x.tagName === 'BUTTON') x.disabled = p > n;
    });
  }

  /* quatre gestes et un retour : « cette séance » ; trois : « je teste » */
  function cycle(liste, retour, o) {
    var l = o.l, h = o.h, t = o.trou, n = liste.length, W = n * l + (n - 1) * t, liens = [];
    for (var k = 1; k < n; k++) liens.push({ classe: 's-sch-on', vers: 'd', d: 'M' + ((k - 1) * (l + t) + l + 12) + ',' + h / 2 + ' h' + (t - 50), pointe: [k * (l + t) - 12, h / 2] });
    var x1 = W - l / 2, x2 = l / 2, y = h + 12, b = h + 110;
    liens.push({ classe: 's-sch-on s-cha-retour', vers: 'h', d: 'M' + x1 + ',' + y + ' V' + (b - 50) + ' Q' + x1 + ',' + b + ' ' + (x1 - 50) + ',' + b + ' H' + (x2 + 50) + ' Q' + x2 + ',' + b + ' ' + x2 + ',' + (b - 50) + ' V' + (y + 26), pointe: [x2, y] });
    var cases = liste.map(function (x, k) {
      return { x: k * (l + t), y: 0, l: l, h: h, classe: 's-cyc-case', html: (x.icone ? '<span class="s-sch-icone" aria-hidden="true">' + esc(x.icone) + '</span>' : '') + '<b>' + esc(x.nom) + '</b>', attrs: 'data-j="' + k + '"' };
    });
    if (retour) cases.push({ x: W / 2 - 220, y: b - 38, l: 440, h: 76, classe: 's-cha-mot s-cha-mot-retour s-sch-on', html: '<span>' + esc(retour) + '</span>' });
    return window.SEANCE_SCHEMA({ l: W, h: b + 42, large: o.large, classe: 's-cyc', liens: liens, cases: cases });
  }

  /* ---------- le panneau ouvert, par-dessus la diapo ---------- */
  function corpsMaillon(o) {
    var x = o.noeud, f = x.fiche || {}, lib = T().libelles || {};
    var faits = [['quoi', f.quoi], ['moi', f.moi], ['cout', f.cout]].filter(function (l) { return montrable(l[1]); });
    var suites = C().panneaux.filter(function (p) { return p.maillon === x.cle; });
    return '<div class="s-ouv-mai"><div class="s-ouv-mai-tete"><span aria-hidden="true">' + esc(x.icone) + '</span><h3>' + esc(x.nom) + '</h3>' +
        (montrable(x.chiffre) ? '<p><b>' + esc(x.chiffre) + '</b>' + esc(x.chiffreSous || '') + '</p>' : '') + '</div>' +
      '<dl>' + faits.map(function (l) { return '<div><dt>' + esc(lib[l[0]] || '') + '</dt><dd>' + esc(l[1]) + '</dd></div>'; }).join('') + '</dl></div>' +
      (suites.length ? '<p class="s-ouv-suites">' + suites.map(function (p) {
        return '<button type="button" data-ouvre="' + esc(p.id) + '"><span aria-hidden="true">' + esc(p.icone) + '</span> ' + esc(p.bouton) + '</button>';
      }).join('') + '</p>' : '');
  }
  function corpsAvis(it) {
    function liste(titre, items, classe, signe) {
      return '<div class="s-ouv-avis-col ' + classe + '"><h4><span aria-hidden="true">' + signe + '</span> ' + esc(titre) + '</h4><ul>' +
        (items || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    }
    return '<h3 class="s-ouv-panneau-titre">' + esc(it.titre) + ' <em>' + esc(it.sous) + '</em></h3>' +
      '<div class="s-ouv-avis">' + liste(it.pourTitre, it.pour, 's-ouv-avis-pour', '+') + liste(it.reservesTitre, it.reserves, 's-ouv-avis-contre', '−') + '</div>' +
      '<p class="s-ouv-chute">' + esc(it.chute) + '</p>';
  }
  function corpsCode(it) {
    var e = it.etiquettes || {};
    return '<h3 class="s-ouv-panneau-titre">' + esc(it.titre) + '</h3>' +
      '<div class="s-ouv-code"><div><h4><span aria-hidden="true">🎙️</span> ' + esc(e.dit) + '</h4><p class="s-ouv-code-dit">« ' + esc(it.demande) + ' »</p>' +
      '<h4><span aria-hidden="true">👀</span> ' + esc(e.donne) + '</h4><div class="s-ouv-code-vue"><div class="s-ouv-minuteur"></div></div></div>' +
      '<div><h4><span aria-hidden="true">🤖</span> ' + esc(e.ecrit) + '</h4><pre><code>' + esc((it.code || []).join('\n')) + '</code></pre></div></div>';
  }
  function corpsModeles(it) {
    return '<h3 class="s-ouv-panneau-titre">' + esc(it.titre) + '</h3>' +
      '<p class="s-ouv-demande">« ' + esc(it.demande) + ' »</p>' +
      '<div class="s-ouv-modeles">' + (it.modeles || []).map(function (m, i) {
        return '<figure class="s-ouv-modele" style="--j:' + i + '"><img src="' + esc(depuisFormation(m.img)) + '" alt="La page faite par ' + esc(m.nom) + '">' +
          '<figcaption><b>' + esc(m.nom) + '</b><span>' + esc(m.duree) + '</span><span>' + esc(m.cout) + '</span></figcaption></figure>';
      }).join('') + '</div>' +
      (montrable(it.pied) ? '<p class="s-ouv-pied">' + esc(it.pied) + '</p>' : '');
  }
  function corpsErreur(it, revele) {
    return '<h3 class="s-ouv-panneau-titre">' + esc(revele ? it.titreReponse : it.titre) + '</h3>' +
      '<div class="s-ouv-vues">' + (it.vues || []).map(function (v) {
        return '<figure class="s-ouv-vue' + (v.faux ? ' s-ouv-faux' : '') + '"><img src="' + esc(depuisFormation(v.img)) + '" alt="La Lune au dernier quartier, selon ' + esc(v.nom) + '">' +
          (revele ? '<span class="s-ouv-marque-vue" aria-hidden="true">' + (v.faux ? '✕' : '✓') + '</span>' : '') +
          '<figcaption><b>' + esc(v.nom) + '</b>' + (revele && montrable(v.mot) ? '<i>' + esc(v.mot) + '</i>' : '') + '</figcaption></figure>';
      }).join('') + '</div>' +
      (revele ? '<p class="s-ouv-pied">' + esc(it.pied) + '</p>'
        : '<p class="s-ouv-suites"><button type="button" data-revele>' + esc(it.boutonReponse || 'La réponse') + '</button></p>');
  }
  function corpsInterdits(it) {
    var c = it.commandes || null;
    return '<div class="s-ouv-panneau-tete">' +
        '<span class="s-ouv-panneau-icone" aria-hidden="true">' + esc(it.icone) + '</span>' +
        '<div><h3 class="s-ouv-panneau-titre">' + esc(it.titre || '') + '</h3>' +
        (montrable(it.sous) ? '<p class="s-ouv-panneau-sous">' + esc(it.sous) + '</p>' : '') + '</div>' +
      '</div>' +
      '<ul class="s-ouv-interdits">' + (it.fichiers || []).map(function (f, j) {
        return '<li style="--j:' + j + '"><span class="s-ouv-int-icone" aria-hidden="true">' + esc(f.icone) + '</span>' +
          '<b>' + esc(f.nom) + '</b>' + (montrable(f.ex) ? '<code>' + esc(f.ex) + '</code>' : '') + '</li>';
      }).join('') + '</ul>' +
      (c ? '<p class="s-ouv-commandes"><span class="s-ouv-cmd-n">' + esc(c.nombre) + '</span> ' + esc(c.texte) +
        (c.ex || []).map(function (e) { return ' <code>' + esc(e) + '</code>'; }).join('') + '</p>' : '');
  }
  /* avant / après : de vraies captures */
  function corpsAvantApres(it) {
    function cote(c, nom, classe) {
      var n = (c.images || []).length;
      return '<div class="s-aa-cote ' + classe + '"><h4><span>' + nom + '</span> ' + esc(c.texte) + '</h4><div class="s-aa-vues s-aa-' + esc(c.forme || 'larges') + ' s-aa-n' + n + '">' +
        (n ? c.images.map(function (x, j) {
          return '<figure style="--j:' + j + '"><div><img src="' + esc(imageAA(x)) + '" alt=""></div>' + (c.noms ? '<figcaption>' + esc(c.noms[j]) + '</figcaption>' : '') + '</figure>';
        }).join('') : '<span class="s-aa-icone" aria-hidden="true">' + esc(c.icone || '') + '</span>') + '</div></div>';
    }
    return '<h3 class="s-ouv-panneau-titre">' + esc(it.titre) + '</h3>' +
      '<div class="s-aa">' + cote(it.avant, 'Avant', 's-aa-avant') + '<span class="s-aa-fleche" aria-hidden="true">➜</span>' + cote(it.apres, 'Maintenant', 's-aa-apres') + '</div>';
  }
  function imageAA(nom) { return depuisFormation('seance/contenus/img/avant-apres/' + nom + '.webp'); }
  function panneau(o, revele) {
    var corps = o.type === 'maillon' ? corpsMaillon(o) : o.type === 'avis' ? corpsAvis(o) : o.type === 'code' ? corpsCode(o)
      : o.type === 'modeles' ? corpsModeles(o) : o.type === 'erreur' ? corpsErreur(o, revele) : o.type === 'avantapres' ? corpsAvantApres(o) : corpsInterdits(o);
    return '<section class="s-ouv-panneau s-ouv-panneau-' + esc(o.type) + (revele ? ' s-ouv-revele' : '') + '" aria-label="' + esc(o.titre) + '">' + corps +
      '<span class="s-ouv-croix" aria-hidden="true">✕</span></section>';
  }

  /* ---------- une diapo ---------- */
  function tuiles(liste, classe) {
    return '<div class="s-ouv-tuiles' + (classe ? ' ' + classe : '') + '">' + liste.map(function (c, j) {
      return '<div class="s-ouv-tuile" style="--j:' + j + '"><b>' + esc(c.valeur) + '</b><span>' + esc(c.libelle) + '</span></div>';
    }).join('') + '</div>';
  }
  function diapo(d) {
    var h = '<h2 class="s-ouv-titre">' + esc(titreDe(d)) + '</h2>';
    if (d.objectif) {
      h += '<p class="s-ouv-obj-phrase">' + esc(O().phrase) + '</p><ul class="s-ouv-obj-points">' + (O().points || []).map(function (p, j) {
        return '<li style="--j:' + j + '"><span aria-hidden="true">' + esc(p.icone) + '</span>' + esc(p.texte) + '</li>';
      }).join('') + '</ul>';
    } else if (d.leitmotiv) {
      h += '<div class="s-ouv-leit">' + d.leitmotiv.map(function (c, j) {
        return '<div class="s-ouv-leit-carte" style="--j:' + j + '"><span aria-hidden="true">' + esc(c.icone) + '</span><b>' + esc(c.texte) + '</b>' + (c.sous ? '<i>' + esc(c.sous) + '</i>' : '') + '</div>';
      }).join('') + '</div>' +
      '<div class="s-ouv-revers"><span>' + esc(d.revers.etiquette) + '</span><b>' + esc(d.revers.texte) + '</b><i>' + esc(d.revers.sous) + '</i></div>';
    } else if (d.noeuds) {
      h += '<div class="s-ouv-chaine-boite">' + chaine(d) + '</div>';
    } else if (d.cycle) {
      h += cycle(d.cycle, d.retour, { l: 390, h: 240, trou: 95, large: d.chiffres ? 72 : 86 }) +
        (d.chiffres ? tuiles(d.chiffres, 's-ouv-couts') : '');
      if (montrable(d.calcul)) h += '<p class="s-ouv-calcul">' + esc(d.calcul) + '</p>';
    } else if (d.idee) {
      var dessin = (window.SEANCE_DESSINS || {})[d.idee];
      h += (montrable(d.phrase) ? '<p class="s-ouv-phrase">' + esc(d.phrase) + '</p>' : '') +
        '<div class="s-ouv-dessin s-ouv-dessin-' + esc(d.idee) + '">' + (dessin ? dessin(d, { url: depuisFormation }) : '') + '</div>' +
        (montrable(d.question) ? '<p class="s-ouv-question">' + esc(d.question) + '</p>' : '') +
        (montrable(d.pied) ? '<p class="s-ouv-calcul">' + esc(d.pied) + '</p>' : '');
    } else if (d.maintenant) {
      h += '<p class="s-ouv-avant"><span>' + esc(d.avant.etiquette) + '</span>' + esc(d.avant.texte) + '</p>' +
        '<div class="s-ouv-apres"><span>' + esc(d.maintenant.etiquette) + '</span>' +
        cycle(d.maintenant.mots.map(function (m) { return { nom: m }; }), '', { l: 520, h: 170, trou: 110, large: 84 }) +
        '<p>' + esc(d.maintenant.sous) + '</p></div>';
    } else if (d.eclat) {
      h += '<p class="s-ouv-reponse">' + esc(d.reponse) + '</p>' + (d.suite || []).map(function (l, j) {
        return '<p class="s-ouv-suite" style="--j:' + j + '">' + esc(l) + '</p>';
      }).join('');
    } else if (d.mots) {
      h += '<div class="s-ouv-mots">' + d.mots.map(function (m, j) {
        return '<span style="--j:' + j + '">' + esc(m) + '</span>';
      }).join('') + '</div>';
      var couts = (d.couts || []).slice();
      if (d.abonnement && montrable(d.abonnement.valeur)) couts.push(d.abonnement);
      h += tuiles(couts, 's-ouv-couts');
      if (d.faut) h += '<p class="s-ouv-faut"><b>' + esc(d.faut.titre) + '</b>' + d.faut.points.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</p>';
      if (montrable(d.calcul)) h += '<p class="s-ouv-calcul">' + esc(d.calcul) + '</p>';
    }
    return '<section class="s-ouv-diapo s-ouv-d-' + esc(d.id) + (d.idee ? ' s-ouv-idee' : '') + (d.eclat ? ' s-ouv-eclat' : '') + '">' + h + '</section>';
  }

  /* où l'on en est : les trois parties, nommées, et leurs points */
  function fil(di) {
    var ds = C().diapos, ici = ds[di] ? ds[di].partie : '', vue = true;
    return '<ol class="s-ouv-fil">' + (C().parties || []).map(function (p, k) {
      var courante = p.id === ici;
      if (courante) vue = false;
      return '<li class="' + (courante ? 's-ouv-fil-ici' : (vue ? 's-ouv-fil-vu' : '')) + '"' + (courante ? ' aria-current="step"' : '') + '>' +
        '<span><b>' + (vue ? '✓' : k + 1) + '</b>' + esc(p.nom) + '</span><em aria-hidden="true">' + ds.map(function (d, j) {
          return d.partie !== p.id ? '' : '<i class="' + (j === di ? 's-ouv-ici' : (j < di ? 's-ouv-vu' : '')) + '"></i>';
        }).join('') + '</em></li>';
    }).join('') + '</ol>';
  }

  function surveiller(ctx, cle, rendre) {
    var der = null;
    function tic() { var c = cle(); if (c !== der) { der = c; rendre(c); } }
    tic();
    var t = setInterval(tic, 250);
    var offs = [ctx.surChangement, ctx.surEtat].map(function (f) { return typeof f === 'function' ? f(tic) : null; });
    return function () { clearInterval(t); offs.forEach(function (o) { if (typeof o === 'function') o(); }); };
  }

  /* rejouer les animations de la diapo : touche R, bouton du conducteur, ou
     un clic sur les cartes à l'écran */
  function rejouer(ctx) { ctx.poser({ rejoue: ((ctx.etat && ctx.etat.rejoue) || 0) + 1 }); }
  function echap(ctx) {
    function touche(e) {
      if (e.key === 'Escape' && ouvert(ctx)) { e.preventDefault(); fermer(ctx); return; }
      if ((e.key === 'r' || e.key === 'R') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) rejouer(ctx);
    }
    document.addEventListener('keydown', touche);
    return function () { document.removeEventListener('keydown', touche); };
  }

  function projeter(el, ctx) {
    el.classList.add('s-ouv');
    if (ctx.reduireMouvement) el.classList.add('s-ouv-calme');
    el.innerHTML = '<div class="s-ouv-scene"></div><div class="s-ouv-voile" hidden></div>';
    var scene = el.firstChild, voile = el.lastChild, der = { d: -1, copie: null, o: null, r: 0 };
    function cleCopie() { try { return localStorage.getItem('seance.copie') || ''; } catch (e) { return ''; } }

    function clic(e) {
      var b = e.target.closest ? e.target.closest('[data-ouvre], [data-revele], [data-rejoue]') : null;
      if (b && b.hasAttribute('data-revele')) ctx.poser({ revele: true });
      else if (b && b.hasAttribute('data-rejoue')) rejouer(ctx);
      else if (b) ouvrir(ctx, b.getAttribute('data-ouvre'));
      else if (ouvert(ctx)) fermer(ctx);
      // la barre d'espace doit continuer d'avancer après un clic à la souris
      if (b && e.detail > 0) b.blur();
    }
    el.addEventListener('click', clic);
    var offEchap = echap(ctx);
    var arret = surveiller(ctx, function () {
      var o = ouvert(ctx);
      return position(ctx) + '|' + (o ? o.id : '') + '|' + (ctx.etat.revele ? 1 : 0) + '|' + cleCopie().length + '|' + (ctx.etat.rejoue || 0);
    }, function () {
      var p = pas()[position(ctx)]; if (!p) { scene.innerHTML = ''; return; }
      var d = C().diapos[p.d], o = ouvert(ctx), copie = cleCopie().length, r = ctx.etat.rejoue || 0;
      if (p.d !== der.d || r !== der.r || (d.idee === 'feedback' && copie !== der.copie)) scene.innerHTML = diapo(d) + fil(p.d);
      if (p.n) majSchema(scene, p.n);
      if (o) voile.innerHTML = panneau(o, o.type === 'erreur' && !!ctx.etat.revele);
      voile.classList.toggle('s-ouv-voile-suite', !!o && der.o === o.id); // même panneau : pas de nouvelle entrée
      voile.hidden = !o;
      scene.classList.toggle('s-ouv-dessous', !!o);
      der = { d: p.d, copie: copie, o: o ? o.id : null, r: r };
    });
    return function () { arret(); offEchap(); el.removeEventListener('click', clic); };
  }

  /* ---------- tablette ---------- */
  /* Combien de maillons sont ouverts sur la tablette, d'après l'écran. */
  function ouvertsSurTablette(ctx) {
    var dc = indexChaine(), ns = noeudsChaine();
    if (T().suivre === false) return ns.length;
    var p = pas()[position(ctx)];
    if (!p || p.d < dc) return 0;
    if (p.d > dc) return ns.length;
    return ns.filter(function (x) { return x.pas <= p.n; }).length;
  }
  /* Combien d'idées ont déjà été montrées : elles s'ajoutent au fil de l'écran. */
  function ideesSurTablette(ctx) {
    if (T().suivre === false) return idees().length;
    var p = pas()[position(ctx)];
    if (!p) return 0;
    return C().diapos.filter(function (d, k) { return !!d.idee && k <= p.d; }).length;
  }
  function pasChaine(ctx) {
    var p = pas()[position(ctx)], dc = indexChaine();
    if (T().suivre === false || (p && p.d > dc)) return 9;
    return p && p.d === dc ? p.n : 0;
  }

  function participer(el, ctx) {
    var t = T(), lib = t.libelles || {};
    var dc = indexChaine();
    el.classList.add('s-ouv-tab');
    if (ctx.reduireMouvement) el.classList.add('s-ouv-calme');
    if (dc < 0) {
      el.innerHTML = '<div class="s-regardez"><span class="s-regardez-emoji" aria-hidden="true">👀</span><p>Regardez l’écran</p></div>';
      return;
    }
    var chaineD = C().diapos[dc], noeuds = chaineD.noeuds, etiq = chaineD.etiquettes || {};
    var vu = 0, nIdees = 0, niveau = 0, ouverte = -1, dejaOuverts = {}, retourFocus = null;

    el.innerHTML =
      '<div class="s-ouv-tab-scene">' +
        '<section class="s-ouv-tab-objectif" hidden></section>' +
        '<header class="s-ouv-tab-tete">' +
          '<h2 class="s-ouv-tab-titre">' + esc(t.titre || chaineD.titre || '') + '</h2>' +
          '<p class="s-ouv-tab-consigne" aria-live="polite"></p>' +
        '</header>' +
        '<div class="s-ouv-tab-chaine"></div>' +
        '<section class="s-ouv-tab-idees" hidden></section>' +
      '</div>' +
      '<div class="s-ouv-fiche-fond" hidden>' +
        '<div class="s-ouv-fiche" role="dialog" aria-modal="true" aria-labelledby="s-ouv-fiche-titre" tabindex="-1"></div>' +
      '</div>';
    var liste = el.querySelector('.s-ouv-tab-chaine');
    var consigne = el.querySelector('.s-ouv-tab-consigne');
    var blocObjectif = el.querySelector('.s-ouv-tab-objectif');
    var blocIdees = el.querySelector('.s-ouv-tab-idees');
    var fond = el.querySelector('.s-ouv-fiche-fond');
    var fiche = el.querySelector('.s-ouv-fiche');

    function maillon(x, k) {
      if (k >= vu) {
        return '<li class="s-ouv-tab-li s-ouv-tab-ferme">' +
          '<span class="s-ouv-tab-maillon" aria-disabled="true">' +
            '<span class="s-ouv-tab-emoji" aria-hidden="true">🔒</span>' +
            '<span class="s-ouv-tab-texte"><b>' + esc(t.verrou || '') + '</b></span>' +
          '</span></li>';
      }
      var neuf = T().suivre !== false && x.pas === niveau && !dejaOuverts[k];
      return '<li class="s-ouv-tab-li' + (neuf ? ' s-ouv-tab-neuf' : '') + '">' +
        '<button type="button" class="s-ouv-tab-maillon" data-k="' + k + '" aria-haspopup="dialog">' +
          '<span class="s-ouv-tab-emoji" aria-hidden="true">' + esc(x.icone) + '</span>' +
          '<span class="s-ouv-tab-texte"><b>' + esc(x.nom) + '</b>' +
            '<span>' + esc(x.legende || '') + '</span></span>' +
          (neuf ? '<span class="s-ouv-tab-pastille">' + esc(t.nouveau || '') + '</span>' : '') +
          '<span class="s-ouv-tab-chevron" aria-hidden="true">›</span>' +
        '</button></li>';
    }
    function plat(s) { return esc(String(s || '').replace(/\n/g, ' ')); }
    function rendreListe() {
      var avant = niveau === 0;
      blocObjectif.hidden = !(avant && O());
      if (!blocObjectif.hidden) {
        blocObjectif.innerHTML = '<h2>' + esc(O().titre) + '</h2><p>' + esc(O().phrase) + '</p><ul>' + (O().points || []).map(function (p) {
          return '<li><span aria-hidden="true">' + esc(p.icone) + '</span>' + esc(p.texte) + '</li>';
        }).join('') + '</ul>';
      }
      consigne.textContent = vu > 0 ? (t.consigne || '') : (t.attente || '');
      el.classList.toggle('s-ouv-tab-avant', avant);
      liste.innerHTML = (chaineD.zones || []).map(function (z, i) {
        var boucle = z.id === 'moi' ? etiq.teste : etiq.minute;
        return (i ? '<p class="s-ouv-tab-saut' + (niveau >= z.pas ? '' : ' s-ouv-tab-pasvu') + '"><span>' + plat(etiq.saut) + '</span></p>' : '') +
          '<section class="s-ouv-tab-zone s-ouv-tab-zone-' + esc(z.id) + (niveau >= z.pas ? '' : ' s-ouv-tab-pasvu') + '"><h3>' + esc(z.nom) +
            (boucle ? ' <span>' + (z.id === 'moi' ? '<i aria-hidden="true">↻</i> ' : '') + plat(boucle) + '</span>' : '') + '</h3><ol>' +
            noeuds.map(function (x, k) { return x.zone === z.id ? maillon(x, k) : ''; }).join('') + '</ol></section>';
      }).join('') + (niveau >= 4 ? '<p class="s-ouv-tab-retour"><span aria-hidden="true">↩</span> ' + plat(etiq.retour) + '</p>' : '');
      rendreIdees();
      // une fiche ouverte reste ouverte ; son bouton « suivant » suit les ouvertures
      if (ouverte >= 0) remplirFiche(ouverte);
    }

    function rendreIdees() {
      var items = idees().slice(0, nIdees).reverse(); // la dernière montrée en tête
      var surChaine = (pas()[position(ctx)] || {}).d === dc;
      el.classList.toggle('s-ouv-tab-idees-devant', !!items.length && !surChaine); // les idées passent devant la chaîne
      if (!items.length) { blocIdees.hidden = true; blocIdees.innerHTML = ''; return; }
      blocIdees.hidden = false;
      blocIdees.innerHTML = '<h3 class="s-ouv-tab-sous-titre">' + esc(t.idees || '') + '</h3>' +
        '<ul class="s-ouv-tab-idees-liste">' + items.map(function (it) {
          var lien = /^\d{1,2}$/.test(String(it.f || '')) ? depuisFormation('fiche.html?f=' + it.f) : '';
          var corps = '<span aria-hidden="true">' + esc(it.icone || '') + '</span><span>' + esc(it.titre || '') + '</span>';
          return '<li>' + (lien
            ? '<a href="' + esc(lien) + '" target="_blank" rel="noopener noreferrer">' + corps + '<span class="s-ouv-tab-ext" aria-hidden="true">↗</span></a>'
            : '<span class="s-ouv-tab-idee-sans">' + corps + '</span>') + '</li>';
        }).join('') + '</ul>';
    }

    function remplirFiche(k) {
      var x = noeuds[k], f = x.fiche || {}, it = panneauDe(x.cle, 'interdits'), mo = panneauDe(x.cle, 'modeles');
      var faits = [['quoi', f.quoi], ['moi', f.moi], ['cout', f.cout]].filter(function (l) { return montrable(l[1]); });
      var lien = f.lien && montrable(f.lien.url) ? f.lien : null;
      var suivant = k + 1 < vu;
      fiche.innerHTML =
        '<div class="s-ouv-fiche-tete">' +
          '<span class="s-ouv-fiche-emoji" aria-hidden="true">' + esc(x.icone) + '</span>' +
          '<h3 id="s-ouv-fiche-titre">' + esc(x.nom) + '</h3>' +
          '<button type="button" class="s-ouv-fermer" aria-label="' + esc(t.fermer || 'Fermer') + '">✕</button>' +
        '</div>' +
        (faits.length ? '<dl class="s-ouv-fiche-corps">' + faits.map(function (l) {
          return '<div class="s-ouv-fiche-ligne s-ouv-fiche-' + l[0] + '"><dt>' + esc(lib[l[0]] || '') + '</dt><dd>' + esc(l[1]) + '</dd></div>';
        }).join('') + '</dl>' : '') +
        (f.concret && f.concret.length ? '<div class="s-ouv-fiche-concret"><p class="s-ouv-fiche-dt">' + esc(f.concretTitre || lib.concret || '') + '</p>' +
          '<ul>' + f.concret.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></div>' : '') +
        (mo ? '<div class="s-ouv-fiche-modeles"><p class="s-ouv-fiche-dt">' + esc(lib.modeles || mo.titre || '') + '</p>' +
          '<div>' + (mo.modeles || []).map(function (m) {
            return '<a href="' + esc(depuisFormation(m.page)) + '" target="_blank" rel="noopener noreferrer"><img src="' + esc(depuisFormation(m.img)) + '" alt="" loading="lazy" decoding="async">' +
              '<b>' + esc(m.nom) + ' <span aria-hidden="true">↗</span></b><span>' + esc(m.duree) + ' · ' + esc(m.cout) + '</span></a>';
          }).join('') + '</div></div>' : '') +
        (it ? '<div class="s-ouv-fiche-interdits"><p class="s-ouv-fiche-dt">' + esc(lib.interdits || it.titre || '') + '</p>' +
          '<ul>' + (it.fichiers || []).map(function (fi) {
            return '<li><span aria-hidden="true">' + esc(fi.icone) + '</span> ' + esc(fi.nom) + '</li>';
          }).join('') + '</ul>' +
          (it.commandes ? '<p class="s-ouv-fiche-cmd">🚫 ' + esc(it.commandes.nombre) + ' ' + esc(it.commandes.texte) + '</p>' : '') +
          '</div>' : '') +
        '<div class="s-ouv-fiche-pied">' +
          (lien ? '<a class="s-ouv-plus" href="' + esc(depuisFormation(lien.url)) + '" target="_blank" rel="noopener noreferrer">' +
            (montrable(lien.texte) ? esc(lien.texte) : esc(t.plus || 'En savoir plus')) + ' <span aria-hidden="true">↗</span></a>' : '') +
          (f.autres || []).map(function (a) {
            return montrable(a.url) ? '<a class="s-ouv-plus s-ouv-plus-autre" href="' + esc(depuisFormation(a.url)) + '" target="_blank" rel="noopener noreferrer">' + esc(a.texte) + ' <span aria-hidden="true">↗</span></a>' : '';
          }).join('') +
          (suivant ? '<button type="button" class="s-ouv-suivant" data-suivant="' + (k + 1) + '">' + esc(t.suivant || 'Suivant') + ' <span aria-hidden="true">→</span></button>' : '') +
        '</div>';
    }

    function ouvrirFiche(k, depuis) {
      if (k < 0 || k >= vu) return;
      if (ouverte < 0) retourFocus = depuis || null;
      ouverte = k;
      var etaitNeuf = !dejaOuverts[k];
      dejaOuverts[k] = true;
      remplirFiche(k);
      fond.hidden = false;
      fiche.scrollTop = 0;
      el.classList.add('s-ouv-tab-fiche-ouverte');
      var b = fiche.querySelector('.s-ouv-fermer');
      if (b) b.focus();
      if (etaitNeuf) { // retire la pastille « Nouveau » sans perdre la fiche
        var li = liste.querySelector('[data-k="' + k + '"]');
        if (li) {
          var pa = li.querySelector('.s-ouv-tab-pastille');
          if (pa) pa.parentNode.removeChild(pa);
          if (li.parentNode) li.parentNode.classList.remove('s-ouv-tab-neuf');
        }
      }
    }
    function fermerFiche() {
      if (ouverte < 0) return;
      var k = ouverte;
      ouverte = -1;
      fond.hidden = true;
      fiche.innerHTML = '';
      el.classList.remove('s-ouv-tab-fiche-ouverte');
      var cible = liste.querySelector('[data-k="' + k + '"]') || retourFocus;
      if (cible && cible.focus) cible.focus();
      retourFocus = null;
    }

    function clic(e) {
      var b = e.target.closest ? e.target.closest('[data-k], [data-suivant], .s-ouv-fermer') : null;
      if (b && b.classList.contains('s-ouv-fermer')) { fermerFiche(); return; }
      if (b && b.hasAttribute('data-suivant')) { ouvrirFiche(Number(b.getAttribute('data-suivant')), null); return; }
      if (b && b.hasAttribute('data-k')) { ouvrirFiche(Number(b.getAttribute('data-k')), b); return; }
      if (e.target === fond) fermerFiche();
    }
    function touche(e) { if (e.key === 'Escape' && ouverte >= 0) { e.preventDefault(); fermerFiche(); } }
    el.addEventListener('click', clic);
    document.addEventListener('keydown', touche);

    var arret = surveiller(ctx, function () {
      return [Math.max(vu, ouvertsSurTablette(ctx)), Math.max(nIdees, ideesSurTablette(ctx)), Math.max(niveau, pasChaine(ctx)), // ce qui a été ouvert le reste
        (pas()[position(ctx)] || {}).d === dc ? 1 : 0].join('|');
    }, function (cle) {
      var parts = cle.split('|');
      vu = Number(parts[0]); nIdees = Number(parts[1]); niveau = Number(parts[2]);
      rendreListe();
    });
    return function () {
      arret();
      el.removeEventListener('click', clic);
      document.removeEventListener('keydown', touche);
    };
  }

  /* ---------- conducteur ---------- */
  function doutes(d) {
    var l = [];
    if (d.aVerifier) l.push('à vérifier');
    (d.noeuds || []).forEach(function (x) {
      var f = x.fiche || {};
      if (x.aVerifier) l.push(x.nom + ' : à vérifier');
      [['quoi', 'quoi'], ['moi', 'ce que j’en fais'], ['cout', 'coût']].forEach(function (c) { if (f[c[0]] && aCompleter(f[c[0]])) l.push(x.nom + ' : ' + c[1] + ' à compléter'); });
    });
    if (d.abonnement && aCompleter(d.abonnement.valeur)) l.push('abonnement à compléter (tuile masquée)');
    return l;
  }
  function notesDe(d) {
    return doutes(d).map(function (x) { return '<span class="s-ouv-cond-doute s-pas-projete">' + esc(x) + '</span> '; }).join('') +
      (d.notes ? '<p class="s-pas-projete">' + esc(d.notes) + '</p>' : '');
  }

  /* Charger une vraie réponse d'élève, sans nom : un fichier choisi sur cet
     ordinateur, gardé dans ce navigateur seulement (ouverture-idees.js). */
  function blocCopie() {
    var K = window.SEANCE_COPIE, c = K && K.lire();
    return '<p class="s-pas-projete s-ouv-cond-copie"><label class="s-ouv-cond-fichier">Charger une copie (sans nom)' +
      '<input type="file" accept="application/json,.json"></label> ' +
      '<button type="button" data-copie="effacer"' + (c ? '' : ' disabled') + '>Effacer</button> ' +
      '<span role="status">' + (c ? 'Une vraie réponse est chargée (' + c.versions.length + ' versions).' : 'À l’écran : l’exemple de mon cours de SNT.') + '</span></p>';
  }
  function brancherCopie(el) {
    var K = window.SEANCE_COPIE, bloc = el.querySelector('.s-ouv-cond-copie');
    if (!K || !bloc) return;
    var etat = bloc.querySelector('[role="status"]'), b = bloc.querySelector('button');
    bloc.querySelector('input').addEventListener('change', function () {
      var f = this.files && this.files[0];
      this.value = '';
      if (!f) return;
      if (f.size > 20000) { etat.textContent = 'Ce fichier est trop gros.'; return; }
      var r = new FileReader();
      r.onload = function () {
        try {
          K.ecrire(String(r.result));
          etat.textContent = 'Une vraie réponse est chargée (' + K.lire().versions.length + ' versions).'; b.disabled = false;
        } catch (e) { etat.textContent = 'Ce fichier n’a pas la bonne forme.'; }
      };
      r.readAsText(f);
    });
    b.addEventListener('click', function () { K.effacer(); b.disabled = true; etat.textContent = 'Effacée. À l’écran : l’exemple de mon cours de SNT.'; });
  }

  function conducteur(el, ctx) {
    el.classList.add('s-ouv-cond');
    function boutons(liste) {
      return '<div class="s-ouv-cond-rang">' + liste.map(function (o) {
        return '<button type="button" class="s-ouv-cond-ouvre" data-ouvre="' + esc(o.id) + '" aria-pressed="false">' +
          '<span aria-hidden="true">' + esc(o.icone) + '</span><b>' + esc(o.bouton) + '</b><small>Ouvrir</small></button>';
      }).join('') + '</div>';
    }
    var tous = ouvrables();
    el.innerHTML = '<div class="s-ouv-cond-tete"><p class="s-ouv-cond-pos" aria-live="polite"></p><button type="button" data-rejoue title="Touche R">↻ Rejouer l’animation</button></div>' +
      '<section class="s-ouv-cond-bloc"><h3>Ouvrir à l’écran</h3>' +
        boutons(tous.filter(function (o) { return o.type !== 'maillon' && o.type !== 'avantapres'; })) +
        boutons(tous.filter(function (o) { return o.type === 'maillon'; })) +
        '<h4 class="s-ouv-cond-sous">Tous les cours : avant, après</h4>' +
        boutons(tous.filter(function (o) { return o.type === 'avantapres'; })) +
        '<p class="s-ouv-cond-aide"><button type="button" data-revele hidden>Montrer la réponse</button> <span class="s-ouv-cond-note s-pas-projete"></span></p>' +
      '</section>' +
      '<section class="s-ouv-cond-bloc"><h3>Aller à une diapo</h3><div class="s-ouv-cond-parties">' + (C().parties || []).map(function (p) {
        return '<div><h4>' + esc(p.nom) + '</h4>' + C().diapos.map(function (d, k) {
          return d.partie !== p.id ? '' : '<button type="button" class="s-ouv-cond-diapo" data-diapo="' + k + '"><i>' + (k + 1) + '</i>' + esc(titreDe(d)) + '</button>';
        }).join('') + '</div>';
      }).join('') + '</div></section>' +
      '<section class="s-ouv-cond-bloc s-pas-projete"><h3>Pour cette diapo</h3><div class="s-ouv-cond-ici"></div></section>' +
      '<section class="s-ouv-cond-bloc s-pas-projete"><h3>Diapo « Des retours en permanence »</h3>' + blocCopie() + '</section>' +
      '<details class="s-pas-projete"><summary>Toutes les notes</summary><ol class="s-ouv-cond-liste">' + C().diapos.map(function (d) {
        return '<li><b>' + esc(titreDe(d)) + '</b> ' + notesDe(d) + '</li>';
      }).join('') + '</ol><ul class="s-ouv-cond-liste">' + C().panneaux.map(function (p) {
        return '<li><b>' + esc(p.bouton) + '</b><p>' + esc(p.notes || '') + '</p></li>';
      }).join('') + '</ul><p>Tablettes : ' + (T().suivre === false ? 'tous les maillons ouverts d’emblée.' : 'chaque maillon s’ouvre quand il apparaît à l’écran (réglage tablette.suivre).') + '</p></details>';
    brancherCopie(el);

    function clic(e) {
      var b = e.target.closest ? e.target.closest('[data-ouvre], [data-revele], [data-diapo], [data-rejoue]') : null;
      if (!b) return;
      if (b.hasAttribute('data-rejoue')) rejouer(ctx);
      else if (b.hasAttribute('data-diapo')) ctx.poser({ i: premierPas(Number(b.getAttribute('data-diapo'))), ouvert: null, revele: false });
      else if (b.hasAttribute('data-revele')) ctx.poser({ revele: !ctx.etat.revele });
      else {
        var id = b.getAttribute('data-ouvre'), o = ouvert(ctx);
        if (o && o.id === id) fermer(ctx); else ouvrir(ctx, id);
      }
    }
    el.addEventListener('click', clic);
    var offEchap = echap(ctx);
    var arret = surveiller(ctx, function () { var o = ouvert(ctx); return position(ctx) + '|' + (o ? o.id : '') + '|' + (ctx.etat.revele ? 1 : 0); }, function () {
      var liste = pas(), i = position(ctx), p = liste[i] || { d: 0, n: 0 }, d = C().diapos[p.d] || {}, o = ouvert(ctx);
      el.querySelector('.s-ouv-cond-pos').textContent = 'Diapo ' + (p.d + 1) + ' sur ' + C().diapos.length + ' · ' + titreDe(d) +
        (p.n ? ' · appui ' + p.n + ' sur ' + appuis(d).length + ' (' + appuis(d)[p.n - 1] + ')' : '');
      Array.prototype.forEach.call(el.querySelectorAll('[data-ouvre]'), function (b) {
        var ici = !!o && b.getAttribute('data-ouvre') === o.id;
        b.setAttribute('aria-pressed', ici ? 'true' : 'false');
        b.querySelector('small').textContent = ici ? '✕ Fermer' : 'Ouvrir';
      });
      Array.prototype.forEach.call(el.querySelectorAll('[data-diapo]'), function (b) {
        if (Number(b.getAttribute('data-diapo')) === p.d) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      var rep = el.querySelector('.s-ouv-cond-aide [data-revele]');
      rep.hidden = !(o && o.type === 'erreur');
      rep.textContent = ctx.etat.revele ? 'Cacher la réponse' : 'Montrer la réponse';
      el.querySelector('.s-ouv-cond-note').textContent = o ? (o.notes || 'Un clic à l’écran, Échap ou « Suivant » referme aussi.') : '« Suivant » n’ouvre aucun de ces panneaux. À l’écran, un clic sur une case l’ouvre.';
      el.querySelector('.s-ouv-cond-ici').innerHTML = notesDe(d);
    });
    return function () { arret(); offEchap(); el.removeEventListener('click', clic); };
  }

  /* Ce que montre l'écran, en mots : lu à voix haute sur la tablette (acces.js). */
  function decrire(ctx) {
    var p = pas()[position(ctx)];
    if (!p) return '';
    var d = C().diapos[p.d], l = [titreDe(d)], o = ouvert(ctx), revele = !!(ctx.etat && ctx.etat.revele);
    function dit(v) { if (montrable(v)) l.push(v); }
    if (o && o.type === 'maillon') { var f = o.noeud.fiche || {}; l = [o.titre]; dit(f.quoi); dit(f.moi); dit(f.cout); }
    else if (o) {
      l = [o.type === 'erreur' && revele ? o.titreReponse : o.titre]; dit(o.sous); dit(o.demande);
      (o.pour || []).concat(o.reserves || []).forEach(dit); dit(o.chute);
      (o.modeles || []).forEach(function (m) { l.push(m.nom + ' : ' + m.duree + ', ' + m.cout); });
      (o.vues || []).forEach(function (v) { l.push(v.nom + (revele && v.mot ? ' : ' + v.mot : ' : une image de la Lune')); });
      (o.fichiers || []).forEach(function (x) { l.push(x.nom); });
      if (o.type === 'avantapres') { l.push('Avant : ' + o.avant.texte, 'Maintenant : ' + o.apres.texte); }
      if (o.type !== 'erreur' || revele) dit(o.pied);
    } else if (d.objectif) { dit(O().phrase); (O().points || []).forEach(function (x) { dit(x.texte); }); }
    else if (d.leitmotiv) d.leitmotiv.concat([d.revers]).forEach(function (c) { l.push(c.texte, c.sous); });
    else if (d.noeuds) {
      d.noeuds.forEach(function (x) { if (x.pas <= p.n) l.push(x.nom + ' : ' + x.legende); });
      if (p.n >= 4) dit(d.etiquettes.retour);
    } else if (d.cycle) { d.cycle.forEach(function (x) { l.push(x.nom); }); dit(d.retour); }
    else if (d.maintenant) { l.push(d.avant.etiquette + ' : ' + d.avant.texte, d.maintenant.etiquette + ' : ' + d.maintenant.mots.join(' ')); dit(d.maintenant.sous); }
    else if (d.eclat) { l.push(d.reponse); (d.suite || []).forEach(dit); }
    else {
      dit(d.phrase);
      if (d.appuis) {
        l.push(d.avant.nom + ' : ' + d.avant.items.map(function (x) { return x.nom; }).join(', '));
        if (p.n >= 2) l.push(d.sequence.nom + ' : ' + d.sequence.briques.map(function (x) { return x.nom + ', ' + x.texte; }).join(' ; '));
        if (p.n >= 3) l.push(d.eleve.nom + ' : ' + d.eleve.texte, d.prof.nom + ' : ' + d.prof.texte);
        if (p.n >= 4) dit(d.etiquettes.retour);
      }
      (d.pistes || []).concat(d.outils || [], d.chemins || []).forEach(function (x) { l.push(x.nom + ' : ' + x.texte); });
      (d.cartes || []).forEach(function (c) { l.push(c.matiere + ' : ' + c.recto + ' ' + c.verso); });
      if (d.idee === 'feedback') (((window.SEANCE_COPIE && window.SEANCE_COPIE.lire()) || d).versions || []).forEach(function (v, j) { l.push('Version ' + (j + 1) + ' : ' + v.texte); dit(v.retour); });
      (d.limites || []).forEach(function (x) { dit(x.texte); });
      (d.mots || []).forEach(dit);
      (d.chiffres || d.couts || []).forEach(function (c) { if (montrable(c.valeur)) l.push(c.valeur + ' ' + c.libelle); });
      dit(d.question);
    }
    return l.filter(Boolean).map(function (s) { s = String(s).trim(); return /[.!?…]$/.test(s) ? s : s + '.'; }).join(' ');
  }

  function bouger(ctx, sens) {
    if (ouvert(ctx)) { fermer(ctx); return true; } // d'abord, refermer
    var i = position(ctx) + sens;
    if (i < 0 || i >= pas().length) return false;
    ctx.poser({ i: i });
    return true;
  }

  /* Les images de l'ouverture se chargent dès que la projection (ou le
     conducteur) est ouverte, pas au moment où la diapo arrive. */
  var gardees = [];
  function precharger() {
    if (window.Seance.role === 'participer' || gardees.length) return;
    var urls = {};
    (function chercher(x, dansAA) {
      if (typeof x === 'string') { if (/\.(webp|png|jpe?g)$/.test(x)) urls[depuisFormation(x)] = 1; else if (dansAA) urls[imageAA(x)] = 1; }
      else if (Array.isArray(x)) x.forEach(function (y) { chercher(y, dansAA); });
      else if (x && typeof x === 'object') Object.keys(x).forEach(function (k) { chercher(x[k], k === 'images'); });
    })([C().diapos, C().panneaux], false);
    gardees = Object.keys(urls).map(function (u) { var i = new Image(); i.src = u; if (i.decode) i.decode().catch(function () {}); return i; });
  }
  if (document.readyState === 'complete') setTimeout(precharger, 0); else window.addEventListener('load', precharger);

  window.Seance.enregistrer('ouverture', {
    decrire: decrire,
    projeter: projeter,
    participer: participer,
    conducteur: conducteur,
    enQuittant: { ouvert: null, revele: false }, // un panneau resté ouvert ne se rouvre pas au retour
    avancer: function (ctx) { return bouger(ctx, 1); },
    reculer: function (ctx) { return bouger(ctx, -1); }
  });
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* etapes/diapason.js */
try {
/* ============================================================
 *  etapes/diapason.js — le quiz, par équipes de l'amphi
 *
 *  L'équipe de chacun est sa place, donnée à la météo (assets/amphi.js).
 *  Trois façons de jouer, la même compétition :
 *
 *  1. DIAPASON, le vrai (cas normal). La projection affiche son écran de
 *     jeu dans un cadre (outils/quiz/animer.html?seance=1), l'amphi à côté ;
 *     la tablette affiche la page du joueur dans un cadre
 *     (outils/quiz/?seance=1&salle=…&nom=…). Les cadres, de même origine,
 *     parlent à la page par postMessage ; la tablette en tire sa réponse
 *     'score'. Rien n'est ajouté à la base, aucun pseudo ne passe ici.
 *  2. LE QUIZ DIRECT (plan B, sans Diapason) : le conducteur charge un
 *     fichier de quiz (il reste dans ce navigateur) ; chaque question part
 *     aux tablettes quand elle est posée, la bonne réponse à la correction.
 *  3. LA SIMULATION : des scores inventés, question par question. Ils
 *     suivent la partie en cours ; sans partie, ils défilent seuls.
 *
 *  Réponses (tablette)
 *    'score' = { g: partie, q: dernière question corrigée (1…), d: première
 *                question vue, pts, justes, n: total }
 *    'd<i>'  = { g, v: réponse, t: ms, m: mise }        (quiz direct)
 *  État partagé
 *    pas     'invite' | 'jeu' | 'finale' | 'revele'
 *    vue     'moitie' | 'quiz' | 'amphi'
 *    dia     { ecran, phase, vue, idx, total, partie, erreur }, dit par la projection
 *    direct  { g, i, n, phase, t0, pub, corr, corrs }
 *    simuQ   question atteinte par la simulation sans partie
 *    final   { gagnants: [ids], rangs: {id: rang} }
 *    alerte  heure du dernier « Suivant » retenu : Diapason n'est pas connecté
 *
 *  Moyenne d'une équipe = points ÷ questions vues × questions jouées : pour
 *  qui est là depuis le début, c'est la moyenne par personne ; un retardataire
 *  ne pèse que pour ce qu'il a joué. Une équipe s'affiche dès son premier joueur.
 *
 *  Touches de la projection : 1 quiz et classement · 2 quiz seul · 3 classement seul.
 *  Contenu : contenus/ouverture.js (SEANCE_OUVERTURE.diapason).
 * ============================================================ */
(function () {
  'use strict';
  var S = window.Seance;
  if (!S || typeof S.enregistrer !== 'function') return;

  var FORMES = ['▲', '◆', '●', '■', '★', '⬟'], LETTRES = 'ABCDEF';
  var VUES = { moitie: 'Quiz et classement', quiz: 'Quiz seul', amphi: 'Classement seul' };
  var RYTHME_SIMU = 4500;        // simulation sans partie : une question toutes les 4,5 s

  function C() { return (window.SEANCE_OUVERTURE && window.SEANCE_OUVERTURE.diapason) || {}; }
  function esc(s) { return S.esc(s); }
  function texte(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); }
  function montrable(v) { return !!v && !/^\s*\[/.test(String(v)); }
  function nb(v) { return Math.round(v).toLocaleString('fr-FR'); }
  function nombre(v) { return Number(v).toLocaleString('fr-FR', { maximumFractionDigits: 6 }); }
  function points(v) { return nb(v) + ' point' + (Math.abs(v) > 1 ? 's' : ''); }
  function adresse(chemin) { try { return new URL(chemin, location.href).href; } catch (e) { return ''; } }
  function pas(e) { return e.pas || 'invite'; }
  function dia(e) { return e.dia || {}; }
  function nQuestions(e) {
    return (e.direct && e.direct.n) || (dia(e).ecran === 'scene' && dia(e).total) || C().questions || 14;
  }
  function simule(ctx) { return ctx.simulation || S.simulation.locale(); }
  function enBase() { var t = S.transport(); return !!t.nom && t.nom !== 'local'; }

  /* ============================================================
   *  1. Les scores par équipe
   * ============================================================ */
  /* combien de questions sont corrigées */
  function qCourante(e, ctx) {
    if (e.direct) return e.direct.phase === 'question' ? e.direct.i : e.direct.i + 1;
    var d = dia(e);
    if (d.ecran === 'scene') {
      if (d.phase === 'fin') return d.total || 0;
      if (d.phase === 'correction') return (d.idx || 0) + 1;
      return d.phase === 'question' ? (d.idx || 0) : 0;
    }
    return simule(ctx) ? (e.simuQ || 0) : 0;
  }
  function partie(e) {
    return e.direct ? e.direct.g : (dia(e).ecran === 'scene' && dia(e).partie ? String(dia(e).partie).slice(0, 8) : null);
  }
  /* { q, lignes: [{id, nom, couleur, n, moy|null, rang|null}] classées, jouees } */
  function tableau(ctx) {
    var A = window.SeanceAmphi, e = ctx.etat, q = qCourante(e, ctx), g = partie(e);
    if (!A) return { q: q, lignes: [], recus: 0 };
    var rep = ctx.reponses('score').filter(function (r) { return r.v && typeof r.v === 'object'; });
    // partie lancée depuis un autre écran : la plus récente des tablettes fait foi
    if (!g) rep.forEach(function (r) { if (!r.v.simu) g = r.v.g; });
    var pts = {}, vues = {}, recus = 0;
    rep.forEach(function (r) {
      var v = r.v;
      if (v.simu) {
        if (!simule(ctx) || !q) return;
        pts[r.p] = v.h[Math.min(q, v.h.length) - 1]; vues[r.p] = q; recus++;
      } else if (v.g === g && v.q >= v.d) {
        pts[r.p] = v.pts; vues[r.p] = v.q - v.d + 1; recus++;
        if (v.q > q) q = v.q;
      }
    });
    var tv = A.parEquipe(vues);
    var l = A.parEquipe(pts).map(function (x, i) {
      var v = tv[i].somme;
      return { id: x.id, nom: x.nom, couleur: x.couleur, n: x.n, moy: x.n >= A.SEUIL && v ? Math.round(x.somme / v * q) : null, rang: null };
    });
    var ordre = l.filter(function (x) { return x.moy != null; }).sort(function (a, b) { return b.moy - a.moy; });
    ordre.forEach(function (x, i) { x.rang = i && ordre[i - 1].moy === x.moy ? ordre[i - 1].rang : i + 1; });
    return { q: q, recus: recus, lignes: ordre.concat(l.filter(function (x) { return x.moy == null; })) };
  }
  function effectifs(ctx) {
    var tous = {};
    ctx.participants().forEach(function (p) { tous[p] = 1; });
    Object.keys(window.SeanceAmphi.places()).forEach(function (p) { tous[p] = 1; });
    return window.SeanceAmphi.parEquipe(tous);
  }
  function masque(x) { return x.n ? 'moins de ' + window.SeanceAmphi.SEUIL : ''; }
  function rang(r) { return r === 1 ? '1re' : r + 'e'; }
  function gagnants(t) { return t.q ? t.lignes.filter(function (x) { return x.rang === 1; }) : []; }
  function bravo(t) {
    var g = gagnants(t), b = C().bravo || {};
    if (!g.length) return 'Bien joué !';
    if (g.length === 1) return b[g[0].id] || ('Bravo : ' + g[0].nom + ' !');
    var noms = g.map(function (x) { return x.nom; });
    return 'Égalité : ' + noms.slice(0, -1).join(', ') + ' et ' + noms[noms.length - 1];
  }

  /* un faux joueur : son score après chaque question ; la forme de chaque
     équipe change d'une question à l'autre, pour que la tête change */
  function scoreSimule(p) {
    var n = C().questions || 14, eq = window.SeanceAmphi ? window.SeanceAmphi.equipeDeP(p.id) : 'furtifs';
    var niveau = p.alea(), joueur = p.alea() < 0.45, h = [], total = 0, justes = 0;
    for (var i = 0; i < n; i++) {
      var forme = S.alea('equipe-' + eq + '-' + Math.floor(i / 2))();
      var bon = p.alea() < 0.22 + 0.4 * niveau + 0.34 * forme;
      var gain = bon ? Math.round(1000 - 500 * (0.15 + 0.75 * p.alea())) : 0;
      if (joueur && p.alea() < 0.3) {                       // un pari : le score peut redescendre
        var mise = Math.round(total * (p.alea() < 0.2 ? 0.5 : 0.25));
        gain += bon ? Math.round(mise * 0.25) : -mise;
      }
      total = Math.max(0, total + gain); if (bon) justes++;
      h.push(total);
    }
    return { simu: 1, g: 'simu', q: n, d: 1, pts: total, justes: justes, n: n, h: h };
  }

  /* ============================================================
   *  2. Le quiz de secours (sans Diapason) : les questions, les règles
   *     Les questions viennent de la base, avec la session du gestionnaire
   *     (ou d'un fichier choisi à la main). Elles contiennent les réponses :
   *     elles restent dans le navigateur de l'appareil qui conduit et de
   *     celui qui projette, jusqu'au lendemain de la séance.
   * ============================================================ */
  var Fichier = {
    cle: 'seance.quiz', jusqua: '2026-12-19T23:59:59',
    lire: function () {
      try {
        var f = JSON.parse(localStorage.getItem(this.cle) || 'null');
        if (f && Date.now() > Date.parse(f.jusqua)) { this.effacer(); return null; }
        return f;
      } catch (e) { return null; }
    },
    ecrire: function (t) {
      var d = JSON.parse(t);
      this.garder(Array.isArray(d) ? d[0] : d, 'fichier');
    },
    garder: function (d, source) {
      if (!d || !Array.isArray(d.questions)) throw new Error('Ce n’est pas un quiz Diapason.');
      var bonnes = [], rangs = [];               // rangs : leur place dans Diapason
      d.questions.forEach(function (q, i) { if (jouable(q)) { bonnes.push(q); rangs.push(i); } });
      if (!bonnes.length) throw new Error('Aucune question jouable sans Diapason.');
      localStorage.setItem(this.cle, JSON.stringify({ jusqua: this.jusqua, source: source, titre: String(d.titre || 'Quiz'), questions: bonnes, rangs: rangs, sautees: d.questions.length - bonnes.length }));
    },
    chercher: function () {
      var moi = this, B = window.SeanceBase;
      if (!B || !B.quiz) return Promise.reject(new Error('Pas de base : choisissez un fichier.'));
      return B.quiz(C().salle || 'SEANCE').then(function (q) {
        if (!q) throw new Error('Le quiz n’est pas dans Diapason.');
        moi.garder(q, 'base');
        return moi.lire();
      }, function (e) {
        throw new Error(/SESSION|HTTP_40[13]/.test(String(e && e.code)) ? 'Cet appareil n’est pas connecté au tableau de bord.' : 'Les questions ne sont pas arrivées : vérifiez le réseau.');
      });
    },
    effacer: function () { try { localStorage.removeItem(this.cle); } catch (e) { /* rien */ } }
  };
  function jouable(q) {
    if (!q || !q.enonce || q.image || /\$[^$]+\$/.test(q.enonce + (q.options || []).join(' '))) return false;
    if (q.type === 'qcm') return Array.isArray(q.options) && Array.isArray(q.correct) && q.correct.length > 0;
    if (q.type === 'vf') return Array.isArray(q.correct) && q.correct.length === 1;
    if (q.type === 'curseur') return !!q.curseur && typeof q.curseur.valeur === 'number';
    if (q.type === 'mot') return !!q.mot && Array.isArray(q.mot.acceptes) && q.mot.acceptes.length > 0;
    if (q.type === 'num') return !!q.num && typeof q.num.valeur === 'number' && !(q.num.unites && q.num.unites.length > 1);
    return false;                                  // association, remise en ordre, zone : sautées
  }
  /* ce que les tablettes reçoivent pendant la question : rien de la réponse */
  function publique(q) {
    var p = { type: q.type, enonce: q.enonce, notion: q.notion || '', temps: q.temps || 20 };
    if (q.type === 'qcm' || q.type === 'vf') { p.options = q.options || ['Vrai', 'Faux']; p.multiple = q.correct.length > 1; }
    if (q.type === 'curseur') p.curseur = { min: q.curseur.min, max: q.curseur.max, pas: q.curseur.pas || 1, unite: q.curseur.unite || '' };
    if (q.type === 'mot') p.indice = q.mot.indice || '';
    if (q.type === 'num') p.unite = q.num.unite || '';
    return p;
  }
  function corrige(q) {
    if (q.type === 'qcm' || q.type === 'vf') return { correct: q.correct };
    if (q.type === 'curseur') { var t = q.curseur.tolerance || 0; return { valeur: q.curseur.valeur, tolerance: t, marge: q.curseur.marge || 3 * t }; }
    if (q.type === 'mot') return { acceptes: q.mot.acceptes };
    return { valeur: q.num.valeur, tolerance: Math.abs(q.num.valeur) * (q.num.tolerance || 0) };
  }
  function plat(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  /* part juste, de 0 à 1 (le curseur a des points partiels) */
  function juger(c, v) {
    if (v == null) return 0;
    if (c.correct) return Array.isArray(v) && v.slice().sort().join() === c.correct.slice().sort().join() ? 1 : 0;
    if (c.acceptes) return c.acceptes.some(function (a) { return plat(a) === plat(v); }) ? 1 : 0;
    var ecart = Math.abs(Number(v) - c.valeur), tol = c.tolerance + 1e-9;
    if (ecart <= tol) return 1;
    return c.marge && ecart < c.marge ? Math.max(0, 1 - (ecart - c.tolerance) / (c.marge - c.tolerance)) * 0.9 : 0;
  }
  /* la règle de Diapason : 1 000 points, la moitié perdue au fil du chrono ; la mise */
  function gain(part, t, duree, mise) {
    return Math.round(part * (1000 - 500 * Math.min(1, t / duree))) + (mise ? (part === 1 ? Math.round(mise * 0.25) : -mise) : 0);
  }
  function solution(p, c) {
    if (c.correct) return c.correct.map(function (i) { return p.options[i]; }).join(' · ');
    if (c.acceptes) return c.acceptes[0];
    var u = (p.curseur && p.curseur.unite) || p.unite;
    return nombre(c.valeur) + (u ? ' ' + u : '');
  }

  /* cet appareil a-t-il bien le quiz qui se joue ? (le téléphone et la projection ont chacun le leur) */
  function aLeQuiz(d) {
    var f = Fichier.lire(), q = f && f.questions[d.i];
    return !!q && f.questions.length === d.n && q.enonce === d.pub.enonce;
  }
  /* la première question à jouer : le début, ou là où Diapason s'est arrêté */
  function reprise(e) {
    var f = Fichier.lire(), d = dia(e), i = -1;
    if (!f || d.ecran !== 'scene' || !(d.idx >= 0) || d.phase === 'accueil' || d.phase === 'fin') return 0;
    (f.rangs || []).some(function (r, k) { if (r >= d.idx + (d.phase === 'correction' ? 1 : 0)) { i = k; return true; } return false; });
    return Math.max(0, i);
  }
  function poserDirect(ctx, i) {
    var f = Fichier.lire(); if (!f || !f.questions[i]) return false;
    var d = ctx.etat.direct || { g: 'direct-' + Date.now().toString(36), corrs: {} };
    ctx.poser({ pas: 'jeu', direct: { g: d.g, i: i, n: f.questions.length, phase: 'question', t0: Date.now(),
      pub: publique(f.questions[i]), corr: null, corrs: d.corrs } });
    return true;
  }
  function corrigerDirect(ctx) {
    var d = ctx.etat.direct;
    if (!d || d.phase !== 'question' || !aLeQuiz(d)) return;
    var q = Fichier.lire().questions[d.i];
    var c = corrige(q), corrs = Object.assign({}, d.corrs), complet = Object.assign({ cours: q.cours || '' }, c);
    corrs[d.i] = Object.assign({ duree: d.pub.temps * 1000 }, c);
    ctx.poser({ direct: Object.assign({}, d, { phase: 'correction', corr: complet, corrs: corrs }) });
  }

  /* ============================================================
   *  3. Suivant / Précédent : le même geste partout (conducteur,
   *     projection, et dans le cadre de Diapason)
   * ============================================================ */
  var dernierLancement = 0;
  function lancer(ctx) { dernierLancement = Date.now(); ctx.commande('lancer', { id: String(Date.now()) }); }
  function aDesScores(ctx) { return tableau(ctx).recus > 0; }
  /* Diapason n'est pas là (pas connecté, ou pas de projection) et rien ne le
     remplace : « Suivant » reste sur place et le conducteur dit pourquoi */
  function bloque(ctx) {
    var e = ctx.etat, p = pas(e);
    if (e.direct || simule(ctx) || (p !== 'invite' && p !== 'jeu')) return false;
    return !/^(bibliotheque|scene)$/.test(dia(e).ecran || '') && !aDesScores(ctx);
  }

  function avancer(ctx) {
    var e = ctx.etat, d = dia(e), p = pas(e);
    if (p === 'revele') return false;
    if (p === 'finale') { ctx.poser({ pas: 'revele' }); return true; }
    if (bloque(ctx)) { ctx.poser({ alerte: Date.now() }); return true; }   // jamais de saut silencieux
    if (p === 'invite') {
      ctx.poser({ pas: 'jeu' });
      if (e.direct) return true;
      if (d.ecran === 'bibliotheque' || (d.ecran === 'scene' && d.phase === 'fin' && !aDesScores(ctx))) lancer(ctx);
      return true;
    }
    if (e.direct) {
      if (!aLeQuiz(e.direct)) {                // lancé depuis un autre appareil : on va chercher les questions
        var la = e.direct;
        Fichier.chercher().then(function () {
          var x = ctx.etat.direct;
          if (x && x.i === la.i && x.phase === la.phase && aLeQuiz(x)) avancer(ctx);
        }, function () { ctx.poser({ alerte: Date.now() }); });
        return true;
      }
      if (e.direct.phase === 'question') corrigerDirect(ctx);
      else if (e.direct.i + 1 >= e.direct.n || !poserDirect(ctx, e.direct.i + 1)) ctx.poser({ pas: 'finale' });
      return true;
    }
    if (d.ecran === 'scene') {
      if (d.phase === 'fin') ctx.poser({ pas: 'finale' });
      else ctx.commande('avancer', { id: String(Date.now()) });
      return true;
    }
    if (Date.now() - dernierLancement < 8000) return true;      // la partie s'ouvre
    if (d.ecran === 'bibliotheque' && !aDesScores(ctx)) { lancer(ctx); return true; }   // connecté après coup
    if (simule(ctx) && (e.simuQ || 0) < nQuestions(e)) { ctx.poser({ simuQ: (e.simuQ || 0) + 1 }); return true; }
    ctx.poser({ pas: aDesScores(ctx) ? 'finale' : 'revele' });  // plus rien à jouer
    return true;
  }
  function reculer(ctx) {
    var p = pas(ctx.etat), avant = { revele: aDesScores(ctx) ? 'finale' : 'jeu', finale: 'jeu', jeu: 'invite' }[p];
    if (!avant) return false;
    ctx.poser({ pas: avant });
    return true;
  }

  /* ============================================================
   *  4. La projection
   * ============================================================ */
  function projeter(el, ctx) {
    var c = C(), embarquee = window.top !== window.self;       // la répétition du conducteur
    el.classList.add('s-dia');
    if (ctx.reduireMouvement) el.classList.add('s-dia-calme');
    el.innerHTML =
      '<div class="s-dia-plateau">' +
        '<div class="s-dia-ecran">' +
          '<div class="s-dia-cadre" hidden><iframe title="Diapason, l’écran de jeu" allow="fullscreen"></iframe></div>' +
          '<div class="s-dia-panneau"></div>' +
        '</div>' +
        '<div class="s-dia-salle">' +
          '<p class="s-dia-entete"></p>' +
          '<div class="s-dia-amphi"></div>' +
          '<ol class="s-dia-rangs"></ol>' +
          '<p class="s-dia-unite">points par personne, en moyenne</p>' +
        '</div>' +
      '</div>' +
      '<div class="s-dia-revele" hidden></div>';
    function $(s) { return el.querySelector(s); }
    var plateau = $('.s-dia-plateau'), boite = $('.s-dia-cadre'), cadre = $('iframe'), panneau = $('.s-dia-panneau');
    var entete = $('.s-dia-entete'), rangs = $('.s-dia-rangs'), revele = $('.s-dia-revele');
    var amphi = window.SeanceAmphi ? window.SeanceAmphi.dessiner($('.s-dia-amphi'), { mode: 'equipes', label: 'L’amphi par équipes, écran en bas' })
      : { maj: function () {}, fin: function () {} };
    var lignes = {}, clePanneau = '', minuterieSimu = null, chrono = null, alterne = 0, tourne = null, parti = false, demande = false;

    (window.SeanceAmphi ? window.SeanceAmphi.equipes : []).forEach(function (x) {
      var li = document.createElement('li');
      li.style.setProperty('--c', x.couleur);
      li.innerHTML = '<span class="s-dia-r"></span><span class="s-dia-nom">' + esc(x.nom) + '</span><span class="s-dia-barre"><i></i></span><b></b>';
      rangs.appendChild(li); lignes[x.id] = li;
    });

    /* ---------- le cadre de Diapason ---------- */
    var moi = { ecran: null };            // ce que dit MON cadre
    function caler() {
      var w = boite.clientWidth, h = boite.clientHeight;
      if (!w || !h) return;
      // la page est dessinée à une taille fixe puis agrandie : lisible du fond
      var L = plateau.getAttribute('data-vue') === 'quiz' ? 1360 : 980, k = w / L;
      try { cadre.contentDocument.documentElement.classList.toggle('s-cote', L === 980); } catch (e) { /* pas encore là */ }
      cadre.style.width = L + 'px'; cadre.style.height = Math.round(h / k) + 'px'; cadre.style.transform = 'scale(' + k + ')';
    }
    function surMessage(ev) {
      var m = ev.data;
      if (ev.origin !== location.origin || ev.source !== cadre.contentWindow || !m || m.source !== 'diapason' || m.role !== 'animateur') return;
      moi = { ecran: m.ecran, phase: m.phase || null, vue: m.vue || null, idx: m.idx == null ? null : m.idx, total: m.total || null,
        partie: m.partie || null, erreur: m.erreur || null };
      var avant = dia(ctx.etat);
      // dans la répétition, une seconde projection ne dément pas la première
      if (embarquee && avant.ecran === 'scene' && moi.ecran !== 'scene') return;
      if (JSON.stringify(avant) !== JSON.stringify(moi)) ctx.poser({ dia: moi });
    }
    function brancherCadre() {
      var w = cadre.contentWindow, d;
      try { d = cadre.contentDocument; } catch (e) { return; }
      if (!w || !d || !d.head) return;
      var st = d.createElement('style');
      // devant la salle : ni liste de pseudos, ni boutons (« Suivant » fait tout),
      // ni QR code de Diapason (il ferait jouer hors des équipes)
      st.textContent = '.accueil{grid-template-columns:minmax(0,1fr)!important}.accueil .gauche{border-right:0!important;justify-content:center!important}' +
        '.accueil .droite,.accueil .rejoindre,.scene .pied,#b-plein,#b-sortir,#b-retour{display:none!important}' +
        // à côté de l'amphi, l'écran est plus haut que large : tout grandit
        '.s-cote .accueil .titre-affiche{font-size:8.5vw!important}.s-cote .accueil .sous,.s-cote .accueil .capitales{font-size:2.1vw!important}.s-cote .corps p.note,.s-cote .curseur-juste{font-size:2.1vw!important}' +
        '.s-cote .q-enonce{font-size:4.3vw!important}.s-cote .q-enonce.long{font-size:3.5vw!important}.s-cote .q-enonce.tres-long{font-size:2.6vw!important}' +
        '.s-cote .q-enonce.corr{font-size:3.3vw!important}.s-cote .q-enonce.corr.tres-long{font-size:2.2vw!important}' +
        '.s-cote .grille-proj .rep{font-size:2.7vw!important;padding:8px 14px!important}.s-cote .grille-proj.corr .rep{font-size:2.3vw!important}' +
        '.s-cote .panneau p{font-size:2.35vw!important}.s-cote .panneau h3{font-size:1.5vw!important;letter-spacing:.14em}.s-cote .barres .ligne{font-size:2.1vw!important}' +
        '.s-cote .ordre-proj,.s-cote .assoc-proj,.s-cote .curseur-proj,.s-cote .bandeau-saisie{font-size:2.7vw!important}' +
        '.s-cote .zone-corr{grid-template-columns:minmax(0,1fr)!important}.s-cote .zone-corr .correction{grid-template-columns:minmax(0,1fr) minmax(0,1.1fr)!important}' +
        '.s-cote .scene .tete,.s-cote .q-notion,.s-cote .compte .nb-rep{font-size:1.7vw!important}';
      d.head.appendChild(st);
      vouvoyer(d.body, SALLE);
      new w.MutationObserver(function () { vouvoyer(d.body, SALLE); }).observe(d.body, { childList: true, subtree: true });
      caler();
      // les touches tapées dans le cadre pilotent la séance, comme ailleurs
      w.addEventListener('keydown', function (ev) {
        var t = ev.target || {}, n = t.tagName || '';
        // la télécommande (Page suivante, Page précédente) sort aussi d'un champ, comme dans seance.js
        if ((/^(INPUT|TEXTAREA|SELECT)$/.test(n) && !/^Page(Down|Up)$/.test(ev.key)) || d.querySelector('dialog[open]') || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        if (n === 'BUTTON' && (ev.key === ' ' || ev.key === 'Enter')) return;
        ev.stopImmediatePropagation(); ev.preventDefault();
        if (ev.repeat) return;              // touche maintenue : un seul pas
        document.dispatchEvent(new KeyboardEvent('keydown', { key: ev.key, bubbles: true, cancelable: true }));
      }, true);
    }
    function envoyer(m) { m.source = 'seance'; if (cadre.contentWindow) cadre.contentWindow.postMessage(m, location.origin); }
    function surCommande(nom, d) {
      var sig = JSON.stringify(dia(ctx.etat));
      function agir() {
        if (parti || (embarquee && sig !== JSON.stringify(dia(ctx.etat)))) return;   // l'autre projection l'a fait
        if (nom === 'lancer') envoyer({ action: 'lancer', salle: c.salle, groupe: c.groupe || null, options: { pari: false, mise: c.mise !== false } });
        else envoyer({ action: 'avancer' });
      }
      if (nom === 'recharger') { cadre.src = cadre.src; return; }
      if (nom !== 'lancer' && nom !== 'avancer') return;
      if (embarquee) setTimeout(agir, nom === 'lancer' ? 3000 : 1200); else agir();
    }
    /* connexion faite dans un autre onglet (quiz-commun.js, CLE_SESSION) : le
       cadre, resté sur le formulaire, se recharge de lui-même */
    function surSession(ev) {
      if (ev.key === 'quiz.prof' && ev.newValue && moi.ecran === 'connexion') cadre.src = cadre.src;
    }
    window.addEventListener('storage', surSession);
    window.addEventListener('message', surMessage);
    cadre.addEventListener('load', brancherCadre);
    cadre.src = adresse(c.animer || '../../outils/quiz/animer.html?seance=1');
    var rejointe = null;                  // une partie ouverte ailleurs : mon cadre la rejoint
    function rejoindre(e) {
      var p = dia(e).partie;
      if (embarquee && dia(e).ecran === 'scene' && p && moi.ecran === 'bibliotheque' && rejointe !== p) { rejointe = p; cadre.src = cadre.src; }
    }

    /* ---------- la moitié gauche, quand ce n'est pas Diapason ---------- */
    function invitation() {
      return '<div class="s-dia-invite">' +
        '<h2 class="s-dia-titre">' + esc(c.titre || 'À vous de jouer') + '</h2>' +
        (montrable(c.quiz) ? '<p class="s-dia-quiz">' + esc(c.quiz) + '</p>' : '') +
        (montrable(c.equipes) ? '<p class="s-dia-consigne">' + esc(c.equipes) + '</p>' : '') +
        (montrable(c.paris) ? '<p class="s-dia-paris"><span aria-hidden="true">🎲</span> ' + esc(c.paris) + '</p>' : '') +
        '<div class="s-dia-acces"><div class="s-dia-qr" role="img" aria-label="QR code de la séance">' + S.qrSvg(S.adresseTablette(), { marge: 1 }) + '</div>' +
          '<p>' + esc(c.consigne || 'Pas encore connecté ? Scannez.') + '</p></div>' +
      '</div>';
    }
    function panneauSimu(e) {
      var q = e.simuQ || 0, n = nQuestions(e);
      return '<div class="s-dia-manche"><p>Question</p><b>' + Math.max(1, q) + '</b><p>sur ' + n + '</p>' +
        '<div class="s-dia-pas" aria-hidden="true">' + Array.apply(null, Array(n)).map(function (x, i) { return '<i' + (i < q ? ' class="fait"' : '') + '></i>'; }).join('') + '</div>' +
        '<p class="s-dia-mention">Partie simulée</p></div>';
    }
    function panneauDirect(d) {
      var p = d.pub, k = d.phase === 'correction' ? d.corr : null, rep = reponsesDirect(d), h = '';
      if (p.options) {
        h = '<ul class="s-dia-options' + (p.options.length > 4 ? ' serre' : '') + '">' + p.options.map(function (o, i) {
          var bon = k && k.correct.indexOf(i) >= 0;
          return '<li class="o' + i + (k ? (bon ? ' bonne' : ' eteinte') : '') + '"><span class="s-dia-forme" aria-hidden="true">' + FORMES[i] + '</span>' +
            '<span>' + texte(o) + '</span>' + (k ? '<b>' + (bon ? '✓ ' : '') + (rep.comptes[i] || 0) + '</b>' : '') + '</li>';
        }).join('') + '</ul>';
      } else if (k) h = '<p class="s-dia-solution">✓ ' + esc(solution(p, k)) + '</p>';
      else h = '<p class="s-dia-faire">' + (p.type === 'curseur' ? 'Placez le curseur sur votre tablette.' : 'Écrivez sur votre tablette.') + '</p>';
      return '<div class="s-dia-direct">' +
        '<div class="s-dia-dtete"><span>Question ' + (d.i + 1) + ' sur ' + d.n + '</span><span>' + esc(p.notion) + '</span></div>' +
        '<div class="s-dia-dhaut"><p class="s-dia-enonce' + (p.enonce.length > 95 ? ' long' : '') + '">' + texte(p.enonce) + '</p>' +
          (k ? '' : '<div class="s-dia-rond"><span></span></div>') + '</div>' + h +
        (k && k.cours ? '<p class="s-dia-cours">' + texte(k.cours) + '</p>' : '') +
        '<p class="s-dia-drep"></p></div>';
    }
    /* les réponses au quiz direct : vraies, plus celles de la simulation */
    function reponsesDirect(d) {
      var comptes = {}, n = 0, joueurs = 0, ecoule = d.phase === 'question' ? (Date.now() - d.t0) / (d.pub.temps * 1000) : 2;
      function compter(v) { n++; (Array.isArray(v) ? v : []).forEach(function (i) { comptes[i] = (comptes[i] || 0) + 1; }); }
      ctx.reponses('d' + d.i).forEach(function (r) { if (r.v && r.v.g === d.g) compter(r.v.v); });
      if (simule(ctx)) ctx.reponses('score').forEach(function (r) {
        if (!r.v || !r.v.simu) return;
        joueurs++;
        var al = S.alea(r.p + '-' + d.i);
        if (al() * 0.95 > ecoule) return;
        var bon = d.corr && d.corr.correct;
        compter(!d.pub.options ? null : bon && al() < 0.6 ? bon : [Math.floor(al() * d.pub.options.length)]);
      });
      return { n: n, comptes: comptes };
    }
    function tic() {
      var d = ctx.etat.direct; if (!d || parti) return;
      var n = reponsesDirect(d).n, p = panneau.querySelector('.s-dia-drep'), r = panneau.querySelector('.s-dia-rond');
      if (p) p.textContent = n + ' réponse' + (n > 1 ? 's' : '');
      if (!r || d.phase !== 'question') return;
      var duree = d.pub.temps * 1000, reste = duree - (Date.now() - d.t0);
      r.style.setProperty('--p', Math.max(0, reste / duree).toFixed(3));
      r.firstChild.textContent = Math.max(0, Math.ceil(reste / 1000));
      // par la base, les tablettes reçoivent la question quelques secondes après l'écran
      if (pas(ctx.etat) === 'jeu' && reste < (enBase() ? -7000 : -800)) corrigerDirect(ctx);
    }

    /* ---------- le rendu ---------- */
    function rendre() {
      if (parti) return;
      var e = ctx.etat, p = pas(e), d = dia(e), t = tableau(ctx), finale = p === 'finale';
      var scene = d.ecran === 'scene' && !e.direct, montre = (p === 'jeu' && scene) || (!!e.montrerDia && !e.direct && p !== 'finale' && p !== 'revele');
      var vue = finale ? 'amphi' : p === 'jeu' ? (VUES[e.vue] ? e.vue : 'moitie') : 'invite';
      plateau.setAttribute('data-vue', vue); plateau.classList.toggle('s-dia-fini', finale);
      rejoindre(e);

      // à gauche
      boite.hidden = !montre; panneau.hidden = montre;
      if (montre) caler();
      var simu = p === 'jeu' && !scene && !e.direct && simule(ctx);
      var cle = montre ? 'cadre' : e.direct && p !== 'invite' ? 'direct|' + e.direct.g + e.direct.i + e.direct.phase : simu ? 'simu|' + (e.simuQ || 0) : 'invite';
      if (cle !== clePanneau) {
        clePanneau = cle;
        panneau.innerHTML = cle === 'cadre' ? '' : cle === 'invite' ? invitation() : simu ? panneauSimu(e) : panneauDirect(e.direct);
      }
      clearInterval(chrono); chrono = null;
      if (cle.indexOf('direct') === 0) {
        // à la fin du temps, c'est la projection qui corrige : il lui faut les questions
        if (!aLeQuiz(e.direct) && !demande) { demande = true; Fichier.chercher().catch(function () { /* « Suivant » corrige */ }); }
        tic(); chrono = setInterval(tic, 250);
      }
      if (simu && !minuterieSimu && !embarquee) minuterieSimu = setInterval(function () {
        var x = ctx.etat;
        if (pas(x) !== 'jeu' || x.direct || dia(x).ecran === 'scene' || !simule(ctx) || (x.simuQ || 0) >= nQuestions(x)) { clearInterval(minuterieSimu); minuterieSimu = null; return; }
        ctx.poser({ simuQ: (x.simuQ || 0) + 1 });
      }, RYTHME_SIMU);

      // à droite : l'amphi et le classement
      var eq = {}, vals = t.lignes.filter(function (x) { return x.moy != null; }).map(function (x) { return x.moy; });
      var max = Math.max.apply(null, vals.concat(1)), min = Math.min.apply(null, vals.concat(max));
      var joue = p !== 'invite' && t.q > 0 && vals.length > 0;
      if (joue) t.lignes.forEach(function (x) {
        eq[x.id] = x.moy == null ? { force: 0 } : { texte: nb(x.moy), sous: rang(x.rang), force: max > min ? 0.7 + 0.3 * (x.moy - min) / (max - min) : 1 };
      });
      else effectifs(ctx).forEach(function (x) {
        eq[x.id] = x.moy == null ? { force: 0.3 } : { texte: nb(x.n), sous: 'joueurs', force: 0.85 };
      });
      var g = finale ? gagnants(t) : [];
      amphi.maj({ equipes: eq, gagnante: g.length ? g[alterne % g.length].id : null });
      // ex æquo : la victoire passe d'une équipe à l'autre
      if (g.length > 1 && !tourne) tourne = setInterval(function () { alterne++; rendre(); }, 3500);
      if (g.length < 2 && tourne) { clearInterval(tourne); tourne = null; }
      plateau.classList.toggle('s-dia-joue', joue);
      entete.textContent = finale ? bravo(t) : joue ? 'Après la question ' + t.q + ' sur ' + Math.max(t.q, nQuestions(e)) : 'Les équipes';
      t.lignes.forEach(function (x, i) {
        var li = lignes[x.id]; if (!li) return;
        li.style.setProperty('--i', i);
        li.classList.toggle('s-dia-masquee', x.moy == null);
        li.classList.toggle('s-dia-tete', x.rang === 1);
        li.children[0].textContent = x.rang || '–';
        li.querySelector('i').style.width = (x.moy == null ? 0 : Math.max(3, x.moy / max * 100)).toFixed(1) + '%';
        li.children[3].textContent = x.moy == null ? masque(x) : nb(x.moy);
      });
      if (finale && t.q) {
        var f = { gagnants: gagnants(t).map(function (x) { return x.id; }), rangs: {} };
        t.lignes.forEach(function (x) { if (x.rang) f.rangs[x.id] = x.rang; });
        if (JSON.stringify(f) !== JSON.stringify(e.final || null)) ctx.poser({ final: f });
      }

      // la révélation
      var rv = p === 'revele';
      plateau.style.visibility = rv ? 'hidden' : '';
      if (rv && revele.hidden) {
        var v = c.revelation || {};
        revele.innerHTML = '<h2 class="s-dia-titre">' + esc(v.titre || '') + '</h2><p class="s-dia-sous">' + esc(v.sous || '') + '</p>' +
          '<div class="s-dia-faits">' + (v.faits || []).map(function (x, j) {
            return '<div class="s-dia-fait" style="--j:' + j + '"><b>' + esc(x.valeur) + '</b><span>' + esc(x.libelle) + '</span></div>';
          }).join('') + '</div>';
      }
      revele.hidden = !rv;
    }
    function touches(ev) {
      var v = { 1: 'moitie', 2: 'quiz', 3: 'amphi' }[ev.key];
      if (!v || ev.ctrlKey || ev.altKey || ev.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test((ev.target || {}).tagName)) return;
      ctx.poser({ vue: v });
    }
    document.addEventListener('keydown', touches);
    window.addEventListener('resize', caler);
    ctx.surCommande(surCommande);
    ctx.surEtat(rendre);
    ctx.surChangement(rendre);
    rendre();
    return function () {
      parti = true;
      clearInterval(chrono); clearInterval(minuterieSimu); clearInterval(tourne);
      window.removeEventListener('storage', surSession);
      window.removeEventListener('message', surMessage);
      window.removeEventListener('resize', caler);
      document.removeEventListener('keydown', touches);
      amphi.fin();
    };
  }

  /* ============================================================
   *  5. La tablette
   * ============================================================ */
  /* Diapason tutoie les élèves : ici, il vouvoie (textes de la page du
     joueur, jamais ceux des questions) */
  var VOUS = [
    [/En attente du professeur : .*/, 'La partie va s’ouvrir.'],
    [/Regarde le tableau : la partie va commencer\./, 'Regardez l’écran : la partie va commencer.'],
    [/Ce n'est pas mon nom/, 'Changer de pseudo'],
    [/Ton prénom et l.initiale de ton nom/, 'Votre pseudo'], [/Ton nom/, 'Votre pseudo'], [/Changer mon nom/, 'Changer de pseudo'],
    [/coche-les toutes, puis envoie/, 'cochez-les toutes, puis envoyez'],
    [/Touche ta réponse, choisis ta mise, puis envoie/, 'Touchez votre réponse, choisissez votre mise, puis envoyez'],
    [/Touche ta réponse, coche le pari si tu es sûr de toi, puis envoie/, 'Touchez votre réponse, pariez si vous êtes sûr, puis envoyez'],
    [/Fais glisser les étiquettes pour les ranger, ou touche/, 'Faites glisser les étiquettes pour les ranger, ou touchez'],
    [/Touche l'endroit sur l'image, puis envoie/, 'Touchez l’endroit sur l’image, puis envoyez'],
    [/Touche un élément à gauche, puis son partenaire à droite\. Touche une paire/, 'Touchez un élément à gauche, puis son partenaire à droite. Touchez une paire'],
    [/gagne des points, tu pourras en miser/, 'gagnez des points, vous pourrez en miser'],
    [/Mise des points : \+ 25 % de ta mise si c'est juste, ta mise perdue sinon/, 'Misez des points : + 25 % de votre mise si c’est juste, votre mise perdue sinon'],
    [/Attends la correction au tableau/, 'La correction arrive à l’écran'], [/La correction arrive au tableau/, 'La correction arrive à l’écran'],
    [/tu as misé/, 'vous avez misé'], [/tu as parié/, 'vous avez parié'],
    [/ta partie est gardée, la page réessaie toute seule/, 'votre partie est gardée, la page réessaie toute seule'],
    [/Réessaie\./, 'Réessayez.'], [/Ta réponse/, 'Votre réponse'], [/Ta mise/, 'Votre mise'], [/^¼$/, 'Un quart'], [/^½$/, 'La moitié'], [/Ton score/, 'Votre score']
  ];
  /* l'écran de jeu : une salle, pas une classe */
  var SALLE = [[/^Réponses de la classe/, 'Réponses de la salle'], [/^Tapé en classe/, 'Vos mots'], [/(\d+) élève(s?)$/, '$1 personne$2']];
  function vouvoyer(racine, liste) {
    var w = racine.ownerDocument.createTreeWalker(racine, 4), n;
    while ((n = w.nextNode())) {
      if (!liste && !/\b(t[aoue]s?|ton|regarde|touche|attends|fais|coche|réessaie|nom|professeur|tableau)\b|[¼½]/i.test(n.data)) continue;
      if (n.parentNode.closest('.enonce, .rep, #ordre, #assoc, .indice-texte, .encart:not(#reseau) p')) continue;
      var t = n.data;
      (liste || VOUS).forEach(function (x) { t = t.replace(x[0], x[1]); });
      if (t !== n.data) n.data = t;
    }
  }

  function participer(el, ctx) {
    var c = C(), A = window.SeanceAmphi, parti = false;
    var monEquipe = A ? A.equipe(A.equipeDe(S.maReponse('meteo', 'place'))) : { id: 'furtifs', nom: 'Furtifs', couleur: '#C9CDE6', encre: '#2A3058' };
    el.classList.add('s-dia-tab');
    el.style.setProperty('--c', monEquipe.couleur); el.style.setProperty('--e', monEquipe.encre);
    el.innerHTML =
      '<div class="s-dia-bande"><span class="s-dia-equipe">' + esc(monEquipe.nom) + '</span><span class="s-dia-mot" role="status"></span></div>' +
      '<div class="s-dia-zone"><div class="s-dia-jeu"></div><div class="s-dia-voile"></div></div>';
    var mot = el.querySelector('.s-dia-mot'), jeu = el.querySelector('.s-dia-jeu'), voile = el.querySelector('.s-dia-voile');
    var cadre = null, phase = null, observateur = null, secours = null, cleVoile = null, vu = {};

    /* ---------- Diapason dans son cadre ---------- */
    function urlJoueur(dansCadre) {
      var u = (c.chemin || '../../outils/quiz/?seance=1&salle=') + encodeURIComponent(c.salle || '');
      var nom = (monEquipe.id === 'furtifs' ? 'Furtif' : monEquipe.nom) + ' ' + (100 + Math.floor(Math.random() * 900));
      return adresse(dansCadre ? u + '&nom=' + encodeURIComponent(nom) : u.replace('seance=1&', ''));
    }
    /* le cadre interroge la vraie base : en répétition locale, il attend que
       la projection dise Diapason connecté */
    function monterCadre() {
      if (cadre || !(enBase() || /^(bibliotheque|scene)$/.test(dia(ctx.etat).ecran || ''))) return;
      cadre = document.createElement('iframe');
      cadre.title = 'Le quiz, dans Diapason';
      cadre.addEventListener('load', habiller);
      cadre.src = urlJoueur(true);
      jeu.innerHTML = ''; jeu.appendChild(cadre);
      secours = setTimeout(function () { if (!phase) { phase = 'absent'; rendre(); } }, 15000);
    }
    function demonterCadre() {
      clearTimeout(secours);
      if (observateur) { observateur.disconnect(); observateur = null; }
      cadre = null; phase = null; jeu.innerHTML = '';
    }
    function habiller() {
      var d; try { d = cadre && cadre.contentDocument; } catch (e) { return; }
      if (!d || !d.head || !d.body) return;
      var st = d.createElement('style');
      st.textContent = '#b-seul,#b-fin,#b-nom,.attente .note,a[href^="entrainement"]{display:none!important}' +
        // tout tient sans défiler, la mise sur deux lignes, et « Envoyer » ne cache rien
        '.eleve main{max-width:860px!important;gap:10px!important}.eleve .bandeau{margin-bottom:8px!important}.eleve .bandeau .marque{font-size:1.2rem!important}' +
        '.eleve .enonce{font-size:1.35rem!important;line-height:1.3!important}.eleve .grille-rep .rep{min-height:68px!important;font-size:1.1rem!important}' +
        '.eleve .pari.mise{flex-flow:row wrap!important;align-items:center!important}.eleve .pari.mise label{flex:0 1 auto}' +
        '.eleve .pari.mise input[type=range]{flex:1 1 160px;width:auto!important;min-height:44px}.eleve .pari.mise .mise-boutons{flex:1 1 100%}' +
        '.eleve .pari.mise .mise-boutons .bouton{min-height:44px!important;font-family:var(--sans)}.eleve .pari.mise .note{font-size:.85rem}' +
        '.eleve #b-valider{margin-top:2px!important}.eleve #b-valider:disabled{opacity:1!important;background:#a39a86!important;border-color:#a39a86!important;color:#1c1813!important}' +
        '.eleve .ordre-glisser li .fleches{flex-direction:row}.eleve .ordre-glisser li .fleches button{width:46px;height:44px;font-size:.95rem}' +
        '@media (min-width:900px) and (max-height:760px){.eleve .grille-rep{grid-template-columns:repeat(2,minmax(0,1fr))!important}' +
        '.eleve .assoc button{min-height:46px!important}.eleve .assoc .col{gap:6px!important}.eleve .ordre-glisser{gap:5px!important}.eleve .ordre-glisser li.glisse{min-height:50px!important;padding:1px 6px 1px 8px!important}}';
      d.head.appendChild(st);
      d.documentElement.lang = 'fr';
      vouvoyer(d.body);
      observateur = new d.defaultView.MutationObserver(function () { vouvoyer(d.body); });
      observateur.observe(d.body, { childList: true, subtree: true, characterData: true });
      // toucher le quiz, c'est être actif (le temps compté par traces.js)
      d.addEventListener('pointerdown', function () { document.dispatchEvent(new Event('pointerdown')); }, { passive: true });
    }
    function surMessage(ev) {
      var m = ev.data;
      if (!cadre || ev.origin !== location.origin || ev.source !== cadre.contentWindow || !m || m.source !== 'diapason' || m.role !== 'joueur') return;
      phase = m.phase; clearTimeout(secours);
      if (m.partie) {
        var g = String(m.partie).slice(0, 8), avant = ctx.maReponse('score'), q = (m.idx || 0) + 1;
        if (avant && avant.g === g) vu = { g: g, d: avant.d };
        else if (vu.g !== g) { avant = null; vu = { g: g, d: m.phase === 'accueil' ? 1 : q }; }
        else avant = null;
        if (m.phase === 'correction' && (!avant || avant.q < q)) {
          noter({ g: g, q: q, d: vu.d, pts: m.pts || 0, justes: (avant ? avant.justes : 0) + (m.juste ? 1 : 0), n: m.total });
        } else if (m.phase === 'fin') {
          noter({ g: g, q: m.total, d: vu.d, pts: m.pts || 0, justes: m.justes == null ? (avant ? avant.justes : 0) : m.justes, n: m.total });
        }
      }
      rendre();
    }
    function noter(v) { if (JSON.stringify(v) !== JSON.stringify(ctx.maReponse('score'))) ctx.repondre('score', v); }

    /* ---------- le quiz direct (plan B) ---------- */
    var cleDirect = '', barre = null;
    function scoreDirect(g) { var s = ctx.maReponse('score'); return s && s.g === g ? s : null; }
    function garde(cle, defaut) {        // l'heure d'arrivée d'une question, la première vue : rechargement compris
      var k = 'formation.seance.' + S.salle + '.dia.' + cle, v = null;
      try { v = sessionStorage.getItem(k); if (v == null) sessionStorage.setItem(k, v = String(defaut)); } catch (e) { v = defaut; }
      return Number(v);
    }
    function regler(d) {                 // compte tout ce qui a été corrigé, une seule fois
      var prem = garde(d.g + '.d', d.phase === 'question' ? d.i : d.i + 1), s = scoreDirect(d.g);
      for (var i = s ? s.q : prem; d.corrs && d.corrs[i]; i++) {
        var r = ctx.maReponse('d' + i), k = d.corrs[i]; if (r && r.g !== d.g) r = null;
        var part = r ? juger(k, r.v) : 0, pts = s ? s.pts : 0, plus = r ? gain(part, r.t, k.duree, r.m) : 0;
        s = { g: d.g, q: i + 1, d: prem + 1, pts: Math.max(0, pts + plus), justes: (s ? s.justes : 0) + (part === 1 ? 1 : 0), n: d.n };
        noter(s);
        ctx.repondre('d' + i, Object.assign({ g: d.g, v: null, t: 0, m: 0 }, r || {}, { plus: plus }));
      }
      return s;
    }
    function rendreDirect(d) {
      var s = regler(d), r = ctx.maReponse('d' + d.i), p = d.pub;
      if (r && r.g !== d.g) r = null;
      var envoye = r && r.v != null, cle = d.g + d.i + d.phase + (envoye ? 'e' : '');
      if (cle === cleDirect) return;
      cleDirect = cle; clearInterval(barre);
      var h = '<div class="s-dia-carte"><p class="s-dia-ct">Question ' + (d.i + 1) + ' sur ' + d.n + '</p><p class="s-dia-ce">' + texte(p.enonce) + '</p>';
      if (d.phase === 'correction') {
        var part = r ? juger(d.corr, r.v) : 0, plus = r ? r.plus || 0 : 0;
        jeu.innerHTML = h + '<div class="s-dia-verdict ' + (part === 1 ? 'juste' : part > 0 ? 'presque' : 'rate') + '"><b>' +
          (!envoye ? 'Pas de réponse' : part === 1 ? '✓ Juste !' : part > 0 ? '≈ Presque !' : '✗ Pas cette fois') + '</b><span>' +
          (plus > 0 ? '+ ' : plus < 0 ? '− ' : '') + points(Math.abs(plus)) + '</span></div>' +
          (part === 1 ? '' : '<p class="s-dia-sol">La réponse : <b>' + esc(solution(p, d.corr)) + '</b></p>') +
          (d.corr.cours ? '<p class="s-dia-ccours">' + texte(d.corr.cours) + '</p>' : '') +
          '<p class="s-dia-total">Votre score : <b>' + nb(s ? s.pts : 0) + '</b></p></div>';
        return;
      }
      if (envoye) {
        jeu.innerHTML = h + '<p class="s-dia-envoye"><b>Réponse envoyée.</b><br>La correction arrive à l’écran.</p></div>';
        return;
      }
      var duree = p.temps * 1000, t0 = garde(d.g + '.' + d.i, Date.now()), max = s ? s.pts : 0, choix = [], mise = 0;
      h += '<div class="s-dia-chrono" aria-hidden="true"><i></i></div><div class="s-dia-saisie">';
      if (p.options) h += (p.multiple ? '<p class="s-dia-aide">Plusieurs réponses sont justes.</p>' : '') + '<div class="s-dia-choix">' + p.options.map(function (o, i) {
        return '<button type="button" class="o' + i + '" data-i="' + i + '" aria-pressed="false"><span aria-hidden="true">' + FORMES[i] + '</span>' + texte(o) + '</button>';
      }).join('') + '</div>';
      else if (p.curseur) {
        var u = p.curseur, mi = u.min + Math.round((u.max - u.min) / 2 / u.pas) * u.pas;
        h += '<p class="s-dia-val"><output>' + nombre(mi) + '</output> ' + esc(u.unite) + '</p>' +
          '<input type="range" min="' + u.min + '" max="' + u.max + '" step="' + u.pas + '" value="' + mi + '" aria-label="Votre réponse">' +
          '<p class="s-dia-bornes"><span>' + nombre(u.min) + '</span><span>' + nombre(u.max) + '</span></p>';
      } else h += '<label class="s-dia-champ"><span>Votre réponse' + (p.unite ? ', en ' + esc(p.unite) : '') + '</span>' +
        '<input type="text" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false"' + (p.type === 'num' ? ' inputmode="decimal"' : '') + '></label>' +
        (p.type === 'num' ? '<p class="s-dia-aide" data-juste role="status"></p>' : '') +
        (p.indice ? '<p class="s-dia-aide">' + esc(p.indice) + '</p>' : '');
      if (max > 0) h += '<div class="s-dia-mise" role="group" aria-label="Votre mise"><span>🎲 Votre mise</span>' + [['Rien', 0], ['Un quart', 0.25], ['La moitié', 0.5], ['Tout', 1]].map(function (x) {
        return '<button type="button" data-m="' + Math.round(max * x[1]) + '" aria-pressed="' + (x[1] ? 'false' : 'true') + '">' + x[0] + (x[1] ? '<small>' + nb(max * x[1]) + '</small>' : '') + '</button>';
      }).join('') + '</div>';
      jeu.innerHTML = h + '<button type="button" class="s-dia-envoi"' + (p.curseur ? '' : ' disabled') + '>Envoyer</button></div></div>';
      var envoi = jeu.querySelector('.s-dia-envoi'), champ = jeu.querySelector('.s-dia-saisie input'), out = jeu.querySelector('output');
      /* « 7 », « 7,5 », « 7 cm » si la question est en cm ; null sinon */
      function lireNombre(v) {
        v = String(v).replace(/\s/g, '').replace(',', '.').replace('−', '-');
        if (v === '') return null;
        var m = /^([-+]?[\d.]+)(\D.*)$/.exec(v), x = Number(m && memeUnite(m[2]) ? m[1] : v);
        return isFinite(x) ? x : null;
      }
      function memeUnite(x) {
        var u = String(p.unite || '').replace(/\s/g, '').replace(',', '.');
        function mot(s) { return s.length > 3 ? s.toLowerCase().replace(/s$/, '') : s; }   // « Heures » = « heure » ; mW n'est pas MW
        return !!u && mot(x) === mot(u);
      }
      /* dire pourquoi « Envoyer » reste gris, sans gêner la frappe en cours */
      function aider() {
        var a = jeu.querySelector('[data-juste]'); if (!a) return;
        var v = champ.value.replace(/\s/g, ''), reste = v.replace(/^[-+−]?[\d.,]*/, '');
        var enCours = /^[-+−]?$/.test(v) || (reste && String(p.unite || '').replace(/\s/g, '').indexOf(reste) === 0);
        a.textContent = lireNombre(v) == null && !enCours ? 'Écrivez juste le nombre' + (p.unite ? ', en ' + p.unite : '') + '.' : '';
      }
      function valeur() {
        if (p.options) return choix.length ? choix.slice().sort() : null;
        if (p.curseur) return Number(champ.value);
        if (p.type === 'num') return lireNombre(champ.value);
        return champ.value.trim() || null;
      }
      function partir(v) { ctx.repondre('d' + d.i, { g: d.g, v: v, t: Math.min(duree, Date.now() - t0), m: mise }); rendre(); }
      jeu.querySelectorAll('[data-i]').forEach(function (b) {
        b.addEventListener('click', function () {
          var i = Number(b.getAttribute('data-i')), k = choix.indexOf(i);
          if (p.multiple) { if (k < 0) choix.push(i); else choix.splice(k, 1); } else choix = [i];
          jeu.querySelectorAll('[data-i]').forEach(function (x) { x.setAttribute('aria-pressed', choix.indexOf(Number(x.getAttribute('data-i'))) >= 0 ? 'true' : 'false'); });
          envoi.disabled = !choix.length;
        });
      });
      jeu.querySelectorAll('[data-m]').forEach(function (b) {
        b.addEventListener('click', function () {
          mise = Number(b.getAttribute('data-m'));
          jeu.querySelectorAll('[data-m]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        });
      });
      if (champ) {
        champ.addEventListener('input', function () { if (out) out.textContent = nombre(champ.value); envoi.disabled = valeur() == null; aider(); });
        champ.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && !envoi.disabled) envoi.click(); });
      }
      envoi.addEventListener('click', function () { var v = valeur(); if (v != null) partir(v); });
      var trait = jeu.querySelector('.s-dia-chrono i');
      function tic() {
        var reste = Math.max(0, duree - (Date.now() - t0));
        trait.style.transform = 'scaleX(' + (reste / duree).toFixed(3) + ')';
        if (reste > 0) return;
        clearInterval(barre);
        jeu.querySelector('.s-dia-saisie').innerHTML = '<p class="s-dia-envoye"><b>Temps écoulé.</b><br>La correction arrive à l’écran.</p>';
      }
      barre = setInterval(tic, 200); tic();
    }

    /* ---------- le rendu ---------- */
    function poserVoile(cle, html) {
      if (cle === cleVoile) return;
      cleVoile = cle; voile.innerHTML = html; voile.hidden = !html;
    }
    function rendre() {
      if (parti) return;
      var e = ctx.etat, p = pas(e), f = p === 'finale' && e.final, r = f && f.rangs[monEquipe.id];
      var eux = monEquipe.id === 'furtifs' ? 'Vous jouez avec les Furtifs' : 'Vous jouez pour votre équipe';
      mot.textContent = f ? (f.gagnants.indexOf(monEquipe.id) >= 0 ? (f.gagnants.length > 1 ? 'Votre équipe gagne, à égalité !' : 'Votre équipe gagne !') : r ? 'Votre équipe finit ' + rang(r) : 'Partie terminée') : eux;
      el.classList.toggle('s-dia-gagne', !!f && f.gagnants.indexOf(monEquipe.id) >= 0);
      if (p === 'revele') return poserVoile('regardez', '<p class="s-dia-grand">Regardez l’écran</p>');
      if (e.direct) {
        if (cadre) demonterCadre();
        poserVoile(p === 'invite' ? 'direct-attente' : '', p === 'invite' ? attente() : '');
        return rendreDirect(e.direct);
      }
      if (cleDirect) { cleDirect = ''; clearInterval(barre); jeu.innerHTML = ''; }
      monterCadre();
      if (phase === 'complet') return poserVoile('complet', attente('La partie est pleine.', 'Jouez avec votre voisin.'));
      if (phase === 'absent') return poserVoile('absent', attente() + '<a class="s-dia-bouton" href="' + esc(urlJoueur(false)) + '" target="_blank" rel="noopener">' + esc(c.bouton || 'Ouvrir le quiz') + '</a>');
      var dedans = /^(accueil|question|correction|fin)$/.test(phase || '');
      if (p === 'finale' && !dedans) return poserVoile('finale', '<p class="s-dia-blason">' + esc(monEquipe.nom) + '</p><p class="s-dia-grand">Regardez l’écran</p>');
      poserVoile(dedans ? '' : 'attente', dedans ? '' : attente());
    }
    function attente(titre, sous) {
      return '<p class="s-dia-sur">' + esc(titre || (monEquipe.id === 'furtifs' ? 'Vous êtes avec les' : 'Votre équipe')) + '</p>' +
        (titre ? '' : '<p class="s-dia-blason">' + esc(monEquipe.nom) + '</p>') +
        '<p class="s-dia-grand">' + esc(sous || 'Le quiz commence bientôt') + '</p>';
    }
    window.addEventListener('message', surMessage);
    ctx.surEtat(rendre);
    rendre();
    return function () {
      parti = true; clearInterval(barre); demonterCadre();
      window.removeEventListener('message', surMessage);
    };
  }

  /* ============================================================
   *  6. Le conducteur
   * ============================================================ */
  function conducteur(el, ctx) {
    var c = C(), cle = '', message = '', arme = 0, garde = Fichier.lire();
    el.classList.add('s-dia-cond');
    // les questions de secours, prêtes d'avance : le bouton marche même si le réseau faiblit
    if (!ctx.etat.direct && (!garde || garde.source !== 'fichier')) Fichier.chercher().then(function () { dessiner(); }, function () { /* le bouton réessaiera */ });
    function lancerSecours() {
      function partir() {
        var i = reprise(ctx.etat);
        message = ''; arme = 0;
        ctx.poser({ direct: null });
        poserDirect(ctx, i); dessiner();
      }
      // Diapason marche : un appui de trop ne doit pas l'interrompre
      if (!bloque(ctx) && !dia(ctx.etat).erreur && !arme) {
        arme = setTimeout(function () { arme = 0; dessiner(); }, 5000);
        return dessiner();
      }
      clearTimeout(arme);
      if (Fichier.lire()) return partir();
      message = 'Je cherche les questions…'; dessiner();
      Fichier.chercher().then(partir, function (e) { message = e.message; arme = 0; dessiner(); });
    }
    function statut(e) {
      var d = dia(e), n = nQuestions(e);
      if (e.direct) return ['ok', 'Quiz de secours · question ' + (e.direct.i + 1) + ' sur ' + n + (e.direct.phase === 'question' ? ' en cours' : ' corrigée')];
      if (d.erreur) return ['non', d.erreur];
      if (d.ecran === 'scene') return ['ok', d.phase === 'accueil' ? 'Diapason : les tablettes entrent dans la partie' : d.phase === 'fin' ? 'Diapason : partie terminée'
        : 'Diapason : question ' + (d.idx + 1) + ' sur ' + d.total + (d.phase === 'question' ? ' en cours' : ' corrigée')];
      if (d.ecran === 'bibliotheque') return ['ok', 'Diapason est prêt'];
      if (d.ecran === 'connexion') return ['non', 'Diapason demande votre connexion'];
      return ['non', 'Ouvrez la projection : c’est elle qui porte Diapason'];
    }
    function suite(e) {
      var d = dia(e), p = pas(e);
      if (bloque(ctx)) return 'attend Diapason, ou le quiz de secours';
      if (p === 'revele') return 'étape suivante';
      if (p === 'finale') return 'C’était Diapason';
      if (p === 'invite') return e.direct ? 'le jeu' : d.ecran === 'bibliotheque' ? 'ouvrir la partie' : 'le jeu';
      if (e.direct) return e.direct.phase === 'question' ? 'corriger' : e.direct.i + 1 < e.direct.n ? 'question suivante' : 'la finale';
      if (d.ecran === 'scene') return { accueil: 'première question', question: 'arrêter le chrono', correction: d.idx + 1 < d.total ? 'question suivante' : 'fin de la partie', fin: 'la finale' }[d.phase] || 'suite';
      if (d.ecran === 'bibliotheque' && !aDesScores(ctx)) return 'ouvrir la partie';
      if (simule(ctx) && (e.simuQ || 0) < nQuestions(e)) return 'question simulée suivante';
      return aDesScores(ctx) ? 'la finale' : 'C’était Diapason';
    }
    /* Diapason manque, ou refuse d'ouvrir la partie : les deux sorties, et passer */
    function secours(e, f) {
      var d = dia(e), refus = !e.direct && d.erreur && d.ecran !== 'scene' && /^(invite|jeu)$/.test(pas(e));
      if (!refus && !(bloque(ctx) && (e.alerte || d.ecran === 'connexion'))) return '';
      var titre = refus ? 'Diapason n’a pas ouvert la partie' : d.ecran === 'connexion' ? 'Diapason n’est pas connecté' : 'Diapason ne répond pas';
      var quoi = refus ? '« Suivant » réessaie. Ou lancez le quiz de secours.'
        : d.ecran === 'connexion' ? 'Connectez-vous, puis touchez « Suivant ». Ou lancez le quiz de secours.'
        : 'Ouvrez la projection, puis touchez « Suivant ». Ou lancez le quiz de secours.';
      return '<div class="s-dia-secours" role="alert" style="margin:.6rem 0;padding:.7rem 1rem;border:3px solid var(--ch-rouge,#D2555E);border-radius:12px;background:var(--ch-jaune-pale,#FFF5D6);color:var(--ch-marine,#2A3058)">' +
        '<p style="font-size:1.2em;font-weight:700">' + titre + '</p><p>' + quoi + '</p>' +
        '<div class="s-dia-boutons">' +
          (refus ? '' : d.ecran === 'connexion' ? '<a class="s-dia-lien" href="' + esc(adresse('../../outils/quiz/animer.html')) + '" target="_blank" rel="noopener">Me connecter à Diapason ↗</a>'
            : '<a class="s-dia-lien" href="' + esc(adresse('projeter.html' + location.search)) + '" target="_blank" rel="noopener">Ouvrir la projection ↗</a>') +
          boutonSecours() +
          '<button type="button" data-pas="revele">Passer sans jouer</button>' +
        '</div></div>';
    }
    function boutonSecours() {
      return '<button type="button" data-direct="secours">' + (arme ? '🛟 Touchez encore pour lancer' : '🛟 Quiz de secours') + '</button>';
    }
    function dessiner() {
      var e = ctx.etat, f = Fichier.lire(), st = statut(e), vue = VUES[e.vue] ? e.vue : 'moitie', d = dia(e), p = pas(e);
      var neuve = JSON.stringify([e.pas, vue, d, e.direct && [e.direct.i, e.direct.phase, e.direct.g], e.simuQ, e.montrerDia, f && f.titre, message, simule(ctx), bloque(ctx), e.alerte, !!arme]);
      if (neuve !== cle) {
        cle = neuve;
        var ouvert = el.querySelector('details') && el.querySelector('details').open, alarme = secours(e, f);
        el.innerHTML =
          '<p class="s-dia-etat ' + st[0] + '"><span aria-hidden="true">' + (st[0] === 'ok' ? '✓' : '!') + '</span> ' + esc(st[1]) + '</p>' +
          alarme +
          '<p class="s-dia-msg" role="status">' + esc(message) + '</p>' +
          '<p>Suivant → <b>' + esc(suite(e)) + '</b></p>' +
          '<div class="s-dia-boutons" role="group" aria-label="À l’écran">' + Object.keys(VUES).map(function (k, i) {
            return '<button type="button" data-vue="' + k + '" aria-pressed="' + (k === vue) + '">' + VUES[k] + ' <kbd>' + (i + 1) + '</kbd></button>';
          }).join('') + '</div>' +
          '<div class="s-dia-boutons">' +
            (p !== 'finale' ? '<button type="button" data-pas="finale">Aller à la finale</button>' : '') +
            (p !== 'revele' ? '<button type="button" data-pas="revele">C’était Diapason</button>' : '') +
            (p !== 'invite' && p !== 'jeu' ? '' : e.direct ? '<button type="button" data-direct="stop">Revenir à Diapason</button>' : alarme ? '' : boutonSecours()) +
          '</div>' +
          '<ol class="s-dia-ctab"></ol>' +
          '<details class="s-pas-projete"' + (ouvert || e.direct ? ' open' : '') + '><summary>Si Diapason coince</summary>' +
            '<div class="s-dia-boutons">' +
              '<a class="s-dia-lien" href="' + esc(adresse('../../outils/quiz/animer.html')) + '" target="_blank" rel="noopener">Me connecter à Diapason ↗</a>' +
              '<button type="button" data-cmd="recharger">Recharger Diapason</button>' +
              '<button type="button" data-cmd="lancer">' + (d.ecran === 'scene' ? 'Nouvelle partie' : 'Ouvrir la partie') + '</button>' +
              '<button type="button" data-montrer aria-pressed="' + !!e.montrerDia + '">Montrer Diapason à l’écran</button>' +
            '</div>' +
            '<p class="s-dia-sst">Quiz de secours, sans Diapason</p>' +
            '<div class="s-dia-boutons">' +
              '<label class="s-dia-fichier">Charger un fichier de quiz<input type="file" accept="application/json,.json"></label>' +
              (f ? '<label class="s-dia-num">À partir de la question <input type="number" min="1" max="' + f.questions.length + '" value="1"></label>' +
                '<button type="button" data-direct="go">' + (e.direct ? 'Recommencer' : 'Jouer') + '</button>' : '') +
              (f ? '<button type="button" data-direct="effacer">Effacer les questions</button>' : '') +
            '</div>' +
            '<p class="s-dia-note">' + esc(f ? f.titre + ' : ' + f.questions.length + ' questions jouables' + (f.sautees ? ', ' + f.sautees + ' sautées (association, remise en ordre, image)' : '') + '. Elles restent dans ce navigateur.'
              : 'Les questions viennent de Diapason. Avec leurs réponses, elles restent dans ce navigateur.') + '</p>' +
          '</details>';
      }
      var t = tableau(ctx), ol = el.querySelector('.s-dia-ctab');
      ol.innerHTML = t.q && t.recus ? t.lignes.map(function (x) {
        return '<li><span>' + (x.rang ? rang(x.rang) : '–') + '</span> ' + esc(x.nom) + ' <b>' + (x.moy == null ? masque(x) : nb(x.moy)) + '</b></li>';
      }).join('') : '';
    }
    function surClic(ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.vue) ctx.poser({ vue: b.dataset.vue });
      else if (b.dataset.pas) ctx.poser({ pas: b.dataset.pas });
      else if (b.dataset.cmd === 'lancer') { ctx.poser({ pas: 'jeu', direct: null }); lancer(ctx); }
      else if (b.dataset.cmd) ctx.commande(b.dataset.cmd);
      else if (b.hasAttribute('data-montrer')) ctx.poser({ montrerDia: !ctx.etat.montrerDia });
      else if (b.dataset.direct === 'go') {
        var n = Number((el.querySelector('.s-dia-num input') || {}).value) || 1;
        ctx.poser({ direct: null });
        if (!poserDirect(ctx, Math.max(0, n - 1))) { message = 'Cette question n’existe pas.'; dessiner(); }
      } else if (b.dataset.direct === 'secours') lancerSecours();
      else if (b.dataset.direct === 'stop') ctx.poser({ direct: null });
      else if (b.dataset.direct === 'effacer') { Fichier.effacer(); message = ''; dessiner(); }
    }
    function surFichier(ev) {
      var f = ev.target.type === 'file' && ev.target.files && ev.target.files[0]; if (!f) return;
      if (f.size > 400000) { message = 'Ce fichier est trop gros.'; return dessiner(); }
      f.text().then(function (t) { Fichier.ecrire(t); message = ''; }).catch(function (e) {
        message = e instanceof SyntaxError ? 'Fichier illisible.' : String(e.message || e);
      }).then(dessiner);
    }
    el.addEventListener('click', surClic);
    el.addEventListener('change', surFichier);
    ctx.surEtat(dessiner);
    ctx.surChangement(dessiner);
    dessiner();
  }

  S.enregistrer('diapason', {
    qrCoin: false,
    projeter: projeter,
    participer: participer,
    conducteur: conducteur,
    avancer: avancer,
    reculer: reculer,
    simuler: function (p) { return [['score', scoreSimule(p), 200 + Math.floor(p.alea() * 900)]]; }
  });
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* etapes/mots.js */
try {
/* Étape « mots » : les mots de l'IA, des cartes qui se retournent.
 * Contrat : formation/seance/CONTRAT.md § 4. Contenu : contenus/mots.js.
 *
 * Tablette : une grille de mots ; on touche ceux qu'on NE connaît PAS
 *            (bascule). Une seule réponse, clé 'inconnus' = la liste des id,
 *            envoyée au fil des touchers (la dernière remplace) : l'écran monte
 *            en direct. « C'est noté » ouvre les cartes, consultables ensuite ;
 *            la carte montrée à l'écran est signalée.
 * Projection : deux vues. « vote » : chaque carte se remplit, compte ceux qui
 *            ne connaissent pas le mot, et pulse quand ça monte.
 *            « classement » : les cartes se rangent, des plus méconnues aux
 *            mieux connues. Un clic ouvre une carte en grand (fondu si
 *            mouvement réduit) ; un clic dessus, à côté, ou Échap la ferme.
 * Conducteur : chaque mot est un bouton qui ouvre ou ferme sa carte à l'écran.
 *            « Suivant » ferme la carte ouverte, passe du vote au classement,
 *            puis à l'étape suivante ; il n'ouvre jamais de carte.
 * Captures : contenus/img/mot-<id>.png, affichées quand capture.prete vaut
 *            true ; le cadre de réservation se voit en mode audit (?audit=1).
 * État partagé : ctx.etat.vue        'vote' (défaut) | 'classement'
 *                ctx.etat.ouverte    (id montré en grand, ou null)
 *                ctx.etat.zoom       (vrai : la capture de la carte ouverte en grand)
 *                ctx.etat.retournees (ids déjà montrés)
 */
(function () {
  'use strict';
  if (!window.Seance || typeof window.Seance.enregistrer !== 'function') return;

  var DONNEES = window.SEANCE_MOTS || { niveaux: [], mots: [] };
  var MOTS = DONNEES.mots || [];
  var PAR_ID = {};
  MOTS.forEach(function (m) { PAR_ID[m.id] = m; });

  var CLE = 'inconnus';
  var AUDIT = false;
  try { AUDIT = new URLSearchParams(location.search).get('audit') === '1'; } catch (e) { AUDIT = false; }
  var DOSSIER_IMG = 'contenus/img/';                     // relatif aux pages de la séance
  var CHEMIN_IMG = 'formation/seance/contenus/img/';     // pour Loïc, depuis la racine du dépôt
  var LOGO_FONCE = '../assets/img/logo-court-couleurs-blanc.png';
  var FORMAT = DONNEES.formatCapture || 'PNG, 16:10 (environ 1600 × 1000 px)';
  var echecs = {}; // captures annoncées prêtes mais introuvables (sur cette page)

  /* ---------- outils ---------- */
  /* Espaces insécables : « 10 % », « 2 500 », « : », « ? » ne se coupent pas en fin de ligne. */
  function typo(s) {
    return String(s)
      .replace(/(\d) (?=\d{3}(?!\d))/g, '$1 ')
      .replace(/ ([%:;!?»])/g, ' $1')
      .replace(/« /g, '« ')
      .replace(/× /g, '× ');
  }
  function h(tag, attrs, enfants) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = typo(v);
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    (enfants || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      el.appendChild(typeof c === 'string' ? document.createTextNode(typo(c)) : c);
    });
    return el;
  }
  /* « LLM (modèle de langage) » : le mot et sa précision, sur une ligne. */
  function nomComplet(m) { return m.mot + (m.sous ? ' (' + m.sous + ')' : ''); }
  function etatDe(ctx) {
    var e = (ctx && ctx.etat) || {};
    return {
      vue: e.vue === 'classement' ? 'classement' : 'vote',
      retournees: Array.isArray(e.retournees) ? e.retournees.filter(function (id) { return PAR_ID[id]; }) : [],
      ouverte: e.ouverte && PAR_ID[e.ouverte] ? e.ouverte : null,
      zoom: !!e.zoom
    };
  }
  /* Une réponse 'inconnus' valide : une liste d'id connus, sans doublon. */
  function lireInconnus(v) {
    if (!Array.isArray(v)) return null;
    var vus = {}, l = [];
    v.forEach(function (id) { if (PAR_ID[id] && !vus[id]) { vus[id] = 1; l.push(id); } });
    return l;
  }

  /* Combien de tablettes ont répondu, et combien ne connaissent pas chaque mot. */
  function stats(ctx) {
    var r = [];
    try { r = ctx.reponses(CLE) || []; } catch (e) { r = []; }
    var n = 0, c = {}, p = {};
    MOTS.forEach(function (m) { c[m.id] = 0; });
    r.forEach(function (x) {
      var l = lireInconnus(x && x.v);
      if (!l) return;
      n++;
      l.forEach(function (id) { c[id]++; });
    });
    MOTS.forEach(function (m) { p[m.id] = n ? Math.round(100 * c[m.id] / n) : 0; });
    return { n: n, c: c, p: p };
  }

  /* Les mots, du plus méconnu au mieux connu ; à égalité, le niveau le plus
   * haut, puis l'ordre du contenu. */
  function tries(ctx, st) {
    st = st || stats(ctx);
    return MOTS.map(function (m, i) { return { m: m, i: i, c: st.c[m.id], p: st.p[m.id] }; })
      .sort(function (a, b) {
        if (b.c !== a.c) return b.c - a.c;
        if (b.m.niveau !== a.m.niveau) return b.m.niveau - a.m.niveau;
        return a.i - b.i;
      });
  }

  /* Les trois mots les moins connus : un cadre doré, à l'écran et sur les touches. */
  function moinsConnus(ctx, st) {
    return tries(ctx, st).slice(0, 3).filter(function (x) { return x.c > 0; }).map(function (x) { return x.m.id; });
  }
  /* La couleur suit la part de « je ne connais pas » : vert, ocre, rouge. Le
   * texte blanc reste lisible partout (contraste 5 au moins). */
  var TEINTES = [[0, [3, 120, 100]], [30, [138, 100, 20]], [60, [178, 45, 60]]];
  function teinte(p) {
    var a = TEINTES[0], b = TEINTES[1], k;
    if (p > 30) { a = TEINTES[1]; b = TEINTES[2]; }
    k = Math.max(0, Math.min(1, (p - a[0]) / (b[0] - a[0])));
    return 'rgb(' + a[1].map(function (v, i) { return Math.round(v + (b[1][i] - v) * k); }).join(',') + ')';
  }

  function nbTablettes(ctx) {
    try { return Number(ctx.tablettes()) || 0; } catch (e) { return 0; }
  }
  /* Y a-t-il de quoi classer ? Au moins un mot touché par quelqu'un. */
  function aClasser(ctx) {
    var c = stats(ctx).c;
    return MOTS.some(function (m) { return c[m.id] > 0; });
  }

  function ouvrir(ctx, id) {
    if (!PAR_ID[id]) return;
    var e = etatDe(ctx);
    if (e.retournees.indexOf(id) < 0) e.retournees.push(id);
    ctx.poser({ retournees: e.retournees, ouverte: id, zoom: false });
  }
  function fermer(ctx) { ctx.poser({ ouverte: null, zoom: false }); }
  function basculer(ctx, id) { if (etatDe(ctx).ouverte === id) fermer(ctx); else ouvrir(ctx, id); }
  function zoomer(ctx, oui) { ctx.poser({ zoom: !!oui }); }
  function poserVue(ctx, vue) { ctx.poser({ vue: vue, ouverte: null, zoom: false }); }

  /* Échap (projection et conducteur) : la capture, puis la carte. */
  function echap(ev, ctx, apres) {
    var e = etatDe(ctx);
    if (ev.key !== 'Escape' || ev.defaultPrevented || !e.ouverte) return;
    ev.preventDefault();
    if (e.zoom) zoomer(ctx, false); else fermer(ctx);
    apres();
  }

  /* Range les éléments dans cet ordre ; animer : chacun glisse vers sa place. */
  function ranger(grille, els, animer) {
    var avant = animer ? els.map(function (x) { return x.getBoundingClientRect(); }) : null;
    var actif = document.activeElement;
    els.forEach(function (x) { grille.appendChild(x); });
    if (actif && actif !== document.activeElement && grille.contains(actif)) actif.focus({ preventScroll: true });
    if (!animer || !els[0] || !els[0].animate) return;
    els.forEach(function (x, i) {
      var r = x.getBoundingClientRect(), dx = avant[i].left - r.left, dy = avant[i].top - r.top;
      if (!dx && !dy) return;
      x.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }],
        { duration: 900, delay: i * 25, fill: 'backwards', easing: 'cubic-bezier(.3, .8, .2, 1)' });
    });
  }

  /* ---------- captures de Claude ---------- */
  function fichierCapture(m) { return 'mot-' + m.id + '.png'; }
  function capturePrete(m) { return !!(m && m.capture && m.capture.prete && !echecs[m.id]); }
  /* La capture a-t-elle sa page sur la projection ? L'image prête, ou son
   * cadre de réservation en mode audit. */
  function pageCapture(m) { return !!(m && m.capture && (capturePrete(m) || AUDIT)); }

  function cadre(m) {
    var c = m.capture || {};
    return h('figure', { class: 's-mots-cadre' }, [
      h('span', { class: 's-mots-cadre-icone', 'aria-hidden': 'true', text: '📷' }),
      h('code', { class: 's-mots-cadre-fichier', text: CHEMIN_IMG + fichierCapture(m) }),
      h('p', { class: 's-mots-cadre-voir', text: c.voir || '' }),
      h('p', { class: 's-mots-cadre-format', text: 'Format : ' + (c.format || FORMAT) + '.' }),
      h('p', { class: 's-mots-cadre-statut', text: c.prete
        ? 'Annoncée prête, mais le fichier est introuvable : vérifier son nom.'
        : 'Capture à prendre dans Claude. Fichier déposé : passer prete à true dans contenus/mots.js.' })
    ]);
  }
  function image(m, surEchec) {
    var img = h('img', {
      class: 's-mots-capture-img', src: DOSSIER_IMG + fichierCapture(m),
      alt: 'Capture d’écran de Claude : ' + m.mot, decoding: 'async'
    });
    img.addEventListener('error', function () { echecs[m.id] = true; if (surEchec) surEchec(); });
    return img;
  }
  /* La capture dans le fil du texte (tablette) : l'image si elle est prête ;
   * sinon le cadre en mode audit ; sinon rien. */
  function captureEnLigne(m, montrerCadre) {
    if (!m.capture) return null;
    if (capturePrete(m)) {
      var fig = h('figure', { class: 's-mots-capture' });
      fig.appendChild(image(m, function () {
        if (!fig.parentNode) return;
        if (montrerCadre) fig.parentNode.replaceChild(cadre(m), fig);
        else fig.parentNode.removeChild(fig);
      }));
      fig.appendChild(h('figcaption', { text: 'Dans Claude' }));
      return fig;
    }
    return montrerCadre ? cadre(m) : null;
  }

  /* ---------- le dos d'une carte (projection, tablette) ---------- */
  function blocPresse(m, lien) {
    var p = m.presse;
    if (!p) return null;
    var titre = (lien && p.url)
      ? h('a', { class: 's-mots-presse-titre', href: p.url, target: '_blank', rel: 'noopener noreferrer' }, [
          p.titre, h('span', { class: 's-mots-presse-fleche', 'aria-hidden': 'true', text: ' ↗' })
        ])
      : h('p', { class: 's-mots-presse-titre', text: p.titre });
    return h('div', { class: 's-mots-bloc s-mots-presse' }, [
      h('div', { class: 's-mots-etiq', text: 'Vu dans la presse' }),
      h('div', { class: 's-mots-presse-une' }, [
        h('span', { class: 's-mots-presse-media', text: p.media }),
        h('span', { class: 's-mots-presse-date', text: p.date })
      ]),
      titre,
      p.fait ? h('p', { class: 's-mots-presse-fait', text: p.fait }) : null
    ]);
  }

  /* La bande de vignettes (les familles d'IA générative, les entreprises). */
  function blocGroupes(m) {
    if (!m.groupes) return null;
    return h('div', { class: 's-mots-groupes' }, m.groupes.map(function (g) {
      return h('div', { class: 's-mots-groupe', style: 'flex-grow:' + g.items.length }, [
        h('div', { class: 's-mots-etiq', text: g.titre }),
        h('div', { class: 's-mots-vignettes' }, g.items.map(function (x) {
          return h('div', { class: 's-mots-vignette' }, [
            x.icone ? h('span', { class: 's-mots-vignette-icone', 'aria-hidden': 'true', text: x.icone }) : null,
            h('b', { text: x.nom }),
            h('span', { text: x.ex })
          ]);
        }))
      ]);
    }));
  }

  /* Le dessin d'une carte, à la place de la bande de vignettes.
   * decoupe : des mots coupés en tokens ; jauge : une part d'un tout ;
   * barres : un classement, la ligne « moi » et la ligne « fr » en couleur ;
   * photo : une image créditée, à gauche des vignettes. */
  function blocVisuel(m) {
    var v = m.visuel;
    if (!v) return null;
    var corps = [];
    if (v.type === 'decoupe') {
      corps = v.lignes.map(function (l) {
        return h('div', { class: 's-mots-coupe' }, [
          h('span', { class: 's-mots-coupe-morceaux' }, l.morceaux.map(function (x) { return h('span', { text: x }); })),
          h('b', { text: l.compte })
        ]);
      });
    } else if (v.type === 'jauge') {
      corps = [h('div', { class: 's-mots-part' }, [
        h('span', { style: 'width:' + (100 * v.valeur / v.max) + '%' }), h('b', { text: v.dit })
      ])];
    } else if (v.type === 'photo') {
      corps = [h('img', { class: 's-mots-photo', src: DOSSIER_IMG + v.img, alt: v.alt })];
    } else if (v.type === 'barres') {
      corps = [h('div', { class: 's-mots-barres', style: '--s-mots-n:' + Math.ceil(v.items.length / 2) }, v.items.map(function (x) {
        return h('div', { class: 's-mots-barre' + (x.moi ? ' s-mots-barre-moi' : '') + (x.fr ? ' s-mots-barre-fr' : '') }, [
          h('span', { text: x.nom }),
          h('span', { class: 's-mots-barre-piste' }, [h('span', { style: 'width:' + (100 * x.val / v.max) + '%' })]),
          h('b', { text: String(x.dit || x.val) })
        ]);
      }))];
    }
    return h('div', { class: 's-mots-groupes s-mots-visuel' }, [
      h('div', { class: 's-mots-groupe' }, [v.titre ? h('div', { class: 's-mots-etiq', text: v.titre }) : null].concat(corps)
        .concat(v.pied ? [h('p', { class: 's-mots-visuel-pied', text: v.pied })] : []))
    ]);
  }

  /* opts : { pct, n (jauge de la salle), lien (presse cliquable),
   *          puce (fonction : la puce « capture » de la projection),
   *          fermer (fonction : le bouton ✕),
   *          enLigne (capture dans le fil), cadre (montrer le cadre) } */
  function dos(m, opts) {
    opts = opts || {};
    var tete = h('div', { class: 's-mots-dos-tete' }, [
      h('span', { class: 's-mots-emoji', 'aria-hidden': 'true', text: m.emoji || '' }),
      h('span', { class: 's-mots-dos-mot' }, [m.mot, m.sous ? h('small', { text: ' ' + m.sous }) : null]),
      opts.puce && pageCapture(m) ? opts.puce(m) : null,
      opts.fermer ? h('button', {
        type: 'button', class: 's-mots-x', 'aria-label': 'Fermer la carte',
        onclick: function (ev) { ev.stopPropagation(); opts.fermer(); }
      }, ['✕']) : null
    ]);
    var texte = h('div', { class: 's-mots-col s-mots-col-texte' }, [
      h('div', { class: 's-mots-bloc s-mots-phrase' }, [
        h('div', { class: 's-mots-etiq', text: 'En une phrase' }),
        h('p', { text: m.phrase })
      ]),
      m.pourUnProf ? h('div', { class: 's-mots-bloc s-mots-prof' }, [
        h('div', { class: 's-mots-etiq', text: m.titreProf || 'Pour un prof' }),
        h('p', { text: m.pourUnProf })
      ]) : null,
      m.piege ? h('div', { class: 's-mots-bloc s-mots-piege' }, [
        h('div', { class: 's-mots-etiq', text: 'Le piège' }),
        h('p', { text: m.piege })
      ]) : null
    ]);
    var plus = h('div', { class: 's-mots-col s-mots-col-plus' }, [
      m.chiffre ? h('div', { class: 's-mots-bloc s-mots-chiffre' }, [
        h('div', { class: 's-mots-etiq', text: m.chiffre.titre || 'Le chiffre' }),
        h('div', { class: 's-mots-valeur', text: m.chiffre.valeur }),
        h('p', { text: m.chiffre.texte })
      ]) : null,
      m.presse && m.presse.tablette && !opts.lien ? null : blocPresse(m, opts.lien)
    ]);
    var photo = m.visuel && m.visuel.type === 'photo';
    var blocs = [tete].concat(photo ? [h('div', { class: 's-mots-cote' }, [blocVisuel(m), blocGroupes(m)])] : [blocGroupes(m), blocVisuel(m)])
      .concat([h('div', { class: 's-mots-dos-corps' }, [texte, plus])]);
    if (opts.enLigne) {
      var cap = captureEnLigne(m, opts.cadre);
      if (cap) blocs.push(cap);
    }
    if (typeof opts.pct === 'number' && opts.n) blocs.push(jaugeDos(opts.pct, opts.n));
    if (m.sources && m.sources.length) {
      blocs.push(h('div', { class: 's-mots-sources', text: 'Sources : ' + m.sources.join(' · ') }));
    }
    return h('div', { class: 's-mots-dos' + (m.groupes || m.visuel ? ' s-mots-dos-dense' : '') }, blocs);
  }
  function jaugeDos(pct, n) {
    return h('div', { class: 's-mots-repart', 'aria-label': pct + ' % ne le connaissaient pas, sur ' + n + ' réponses' }, [
      h('span', { class: 's-mots-repart-txt' }, [h('b', { text: pct + ' %' }), ' ne le connaissaient pas']),
      h('span', { class: 's-mots-repart-piste', 'aria-hidden': 'true' }, [
        h('span', { class: 's-mots-repart-rempli', style: 'width:' + pct + '%' })
      ])
    ]);
  }

  /* =================================================================
   * Projection
   * ================================================================= */
  function projeter(el, ctx) {
    var calme = !!ctx.reduireMouvement;
    var racine = h('div', { class: 's-mots-proj' + (calme ? ' s-mots-calme' : '') + (AUDIT ? ' s-mots-audit' : '') });
    var titre = h('h2', { class: 's-mots-titre' });
    var compteur = h('span', { class: 's-mots-compte' });
    racine.appendChild(h('header', { class: 's-mots-entete' }, [titre, compteur]));
    var grille = h('div', { class: 's-mots-grille' });
    racine.appendChild(grille);
    var cartes = {};
    MOTS.forEach(function (m) {
      var eau = h('span', { class: 's-mots-eau', 'aria-hidden': 'true' });
      var nombre = h('span', { class: 's-mots-nombre', text: '0' });
      var legende = h('span', { class: 's-mots-unite' });
      var rang = h('span', { class: 's-mots-rang', 'aria-hidden': 'true' });
      var carte = h('button', {
        type: 'button', class: 's-mots-carte', 'data-id': m.id,
        onclick: function () { basculer(ctx, m.id); majEtat(); }
      }, [
        eau,
        h('span', { class: 's-mots-carte-mot' }, [
          h('span', { class: 's-mots-emoji', 'aria-hidden': 'true', text: m.emoji || '' }),
          h('span', { class: 's-mots-carte-nom' }, [
            h('span', { text: m.mot }),
            m.sous ? h('small', { text: m.sous }) : null
          ])
        ]),
        h('span', { class: 's-mots-jauge' }, [nombre, legende]),
        rang
      ]);
      cartes[m.id] = { carte: carte, eau: eau, nombre: nombre, legende: legende, rang: rang, n: 0, vu: 0, t: 0 };
      grille.appendChild(carte);
    });

    /* La carte en grand : recto, verso, et la page « capture ». Un clic
     * dessus, à côté, ou Échap : elle se ferme. */
    var voile = h('div', { class: 's-mots-voile', 'aria-hidden': 'true' });
    var scene = h('div', { class: 's-mots-scene', role: 'dialog', 'aria-modal': 'false' });
    var flip = h('div', { class: 's-mots-flip' });
    var faceAvant = h('div', { class: 's-mots-face s-mots-face-avant' });
    var faceArriere = h('div', { class: 's-mots-face s-mots-face-arriere' });
    var pageCapt = h('div', { class: 's-mots-capt', 'aria-hidden': 'true' });
    flip.appendChild(faceAvant); flip.appendChild(faceArriere);
    scene.appendChild(flip); scene.appendChild(pageCapt);
    function fermerIci() { fermer(ctx); majEtat(); }
    voile.addEventListener('click', fermerIci);
    flip.addEventListener('click', fermerIci);
    pageCapt.addEventListener('click', function () { zoomer(ctx, false); majEtat(); });
    racine.appendChild(voile);
    racine.appendChild(scene);
    el.appendChild(racine);
    if (racine.clientHeight < 200) { // conteneur sans hauteur : on prend l'écran
      racine.style.height = Math.max(400, window.innerHeight - racine.getBoundingClientRect().top) + 'px';
    }

    var montree = null;     // id affiché en grand
    var signature = '';
    var minuteur = null, minuteurRang = null, dernierRang = 0;
    var ordreMontre = '';
    var vue = null;

    function puce(m) {
      var prete = capturePrete(m);
      return h('button', {
        type: 'button', class: 's-mots-puce' + (prete ? '' : ' s-mots-puce-audit'),
        onclick: function (ev) { ev.stopPropagation(); zoomer(ctx, true); majEtat(); }
      }, [prete ? '📷 Dans Claude' : '📷 ' + fichierCapture(m)]);
    }

    /* La carte dont le compte vient de monter pulse, et dit de combien.
     * Au plus une fois par seconde et par carte : ça bat, ça ne clignote pas. */
    function pulser(c) {
      var t = Date.now();
      if (c.n <= c.vu) { c.vu = c.n; return; }
      if (t - c.t < 1000) return;
      var plus = c.n - c.vu;
      c.vu = c.n; c.t = t;
      if (calme || !c.carte.animate) return;
      c.carte.classList.remove('s-mots-bat'); void c.carte.offsetWidth; c.carte.classList.add('s-mots-bat');
      var bulle = h('span', { class: 's-mots-plus1', 'aria-hidden': 'true', text: '+' + plus });
      bulle.addEventListener('animationend', function () { bulle.remove(); });
      c.carte.appendChild(bulle);
    }

    function podium(ids) {
      MOTS.forEach(function (m) { cartes[m.id].carte.classList.toggle('s-mots-podium', ids.indexOf(m.id) >= 0); });
    }

    function majJauges() {
      var st = stats(ctx);
      var classement = vue === 'classement';
      // pendant le vote, la jauge se remplit vers la salle entière : elle monte
      var base = classement ? st.n : Math.max(st.n, nbTablettes(ctx));
      MOTS.forEach(function (m) {
        var c = cartes[m.id], n = st.c[m.id], p = st.p[m.id];
        c.n = n;
        c.eau.style.height = (base ? 100 * n / base : 0) + '%';
        c.eau.style.background = teinte(p);
        c.nombre.textContent = classement ? typo(p + ' %') : String(n);
        c.legende.textContent = classement ? '' : (n > 1 ? 'ne connaissent pas' : 'ne connaît pas');
        c.carte.setAttribute('aria-label', nomComplet(m) + ', ' + (classement ? p + ' % ne le connaissent pas' : n + ' sur ' + st.n + ' ne le connaissent pas'));
        if (!classement) pulser(c); else c.vu = n;
      });
      if (!classement) podium(moinsConnus(ctx, st));
      compteur.innerHTML = '';
      compteur.appendChild(h('b', { text: String(st.n) }));
      compteur.appendChild(document.createTextNode(st.n > 1 ? ' réponses' : ' réponse'));
      if (classement) majRangs(false);
      if (montree) {
        var anc = faceArriere.querySelector('.s-mots-repart');
        var neuf = st.n ? jaugeDos(st.p[montree], st.n) : null;
        if (anc && neuf) anc.parentNode.replaceChild(neuf, anc);
        else if (anc && !neuf) anc.parentNode.removeChild(anc);
        else if (!anc && neuf) {
          var d = faceArriere.querySelector('.s-mots-dos');
          if (d) d.insertBefore(neuf, d.querySelector('.s-mots-sources'));
        }
      }
    }

    /* Les cartes prennent leur rang. Les réponses tardives reclassent au plus
     * toutes les 3 s, jamais derrière une carte ouverte. */
    function majRangs(toutDeSuite) {
      clearTimeout(minuteurRang);
      var attente = toutDeSuite ? 0 : 3000 - (Date.now() - dernierRang);
      if (attente > 0) { minuteurRang = setTimeout(function () { majRangs(true); }, attente); return; }
      if (vue === 'classement' && montree) { minuteurRang = setTimeout(function () { majRangs(true); }, 1000); return; }
      dernierRang = Date.now();
      var ordre = vue === 'classement' ? tries(ctx).map(function (x) { return x.m.id; }) : MOTS.map(function (m) { return m.id; });
      ordre.forEach(function (id, i) {
        cartes[id].rang.textContent = vue === 'classement' ? String(i + 1) : '';
      });
      podium(moinsConnus(ctx));
      var cle = ordre.join(',');
      if (cle === ordreMontre) return;
      var premier = !ordreMontre;
      ordreMontre = cle;
      ranger(grille, ordre.map(function (id) { return cartes[id].carte; }), !calme && !premier);
    }

    function majVue(v) {
      if (v === vue) return;
      vue = v;
      MOTS.forEach(function (m) { cartes[m.id].carte.classList.remove('s-mots-bat'); });
      racine.classList.toggle('s-mots-v-classement', v === 'classement');
      titre.textContent = typo(v === 'classement' ? 'Du moins connu au mieux connu' : 'Quels mots ne connaissez-vous pas ?');
      majRangs(true);
      majJauges();
    }

    function majEtat() {
      var e = etatDe(ctx);
      var sig = JSON.stringify(e);
      if (sig === signature) return;
      signature = sig;
      majVue(e.vue);
      MOTS.forEach(function (m) {
        cartes[m.id].carte.classList.toggle('s-mots-active', e.ouverte === m.id);
      });
      if (e.ouverte !== montree) montrer(e.ouverte);
      montrerCapture(e.ouverte && e.zoom);
    }

    function montrerCapture(oui) {
      var m = montree && PAR_ID[montree];
      var ok = !!(oui && m && pageCapture(m));
      racine.classList.toggle('s-mots-zoom', ok);
      pageCapt.setAttribute('aria-hidden', ok ? 'false' : 'true');
    }

    function remplirCapture(m) {
      pageCapt.innerHTML = '';
      if (!pageCapture(m)) return;
      pageCapt.appendChild(h('div', { class: 's-mots-capt-tete' }, [
        h('span', { class: 's-mots-emoji', 'aria-hidden': 'true', text: m.emoji || '' }),
        h('span', { class: 's-mots-capt-mot', text: m.mot }),
        h('span', { class: 's-mots-capt-dans', text: 'dans Claude' })
      ]));
      var zone = h('div', { class: 's-mots-capt-zone' });
      if (capturePrete(m)) {
        zone.appendChild(image(m, function () {
          // fichier introuvable : rien devant les collègues ; le cadre en mode audit
          zone.innerHTML = '';
          if (AUDIT) zone.appendChild(cadre(m));
          else if (montree === m.id) { montrerCapture(false); faceArriere.querySelectorAll('.s-mots-puce').forEach(function (p) { p.remove(); }); }
        }));
      } else {
        zone.appendChild(cadre(m));
      }
      pageCapt.appendChild(zone);
    }

    function montrer(id) {
      clearTimeout(minuteur);
      if (!id) {
        montree = null;
        racine.classList.remove('s-mots-grand', 's-mots-tourne', 's-mots-zoom');
        return;
      }
      var m = PAR_ID[id];
      var st = stats(ctx);
      montree = id;
      faceAvant.innerHTML = '';
      faceAvant.appendChild(h('div', { class: 's-mots-avant s-mots-n' + m.niveau }, [
        h('span', { class: 's-mots-emoji s-mots-emoji-xl', 'aria-hidden': 'true', text: m.emoji || '' }),
        h('span', { class: 's-mots-avant-mot' }, [
          h('span', { text: m.mot }),
          m.sous ? h('small', { text: m.sous }) : null
        ])
      ]));
      faceAvant.appendChild(h('img', { class: 's-mots-logo', src: LOGO_FONCE, alt: '', 'aria-hidden': 'true', decoding: 'async' }));
      faceArriere.innerHTML = '';
      faceArriere.className = 's-mots-face s-mots-face-arriere s-mots-n' + m.niveau;
      faceArriere.appendChild(dos(m, { pct: st.p[id], n: st.n, puce: puce, fermer: fermerIci }));
      remplirCapture(m);
      scene.setAttribute('aria-label', nomComplet(m));
      racine.classList.remove('s-mots-tourne', 's-mots-zoom');
      racine.classList.add('s-mots-grand');
      void flip.offsetWidth; // repart de la face avant
      minuteur = setTimeout(function () { racine.classList.add('s-mots-tourne'); }, calme ? 30 : 420);
    }

    majEtat();
    var des = [
      ctx.surChangement(function () { majJauges(); majEtat(); }),
      ctx.surEtat(majEtat)
    ];
    var veille = setInterval(function () { if (vue === 'vote') MOTS.forEach(function (m) { pulser(cartes[m.id]); }); }, 500);
    function clavier(ev) { echap(ev, ctx, majEtat); }
    document.addEventListener('keydown', clavier);

    return function quitter() {
      clearInterval(veille); clearTimeout(minuteur); clearTimeout(minuteurRang);
      document.removeEventListener('keydown', clavier);
      if (etatDe(ctx).ouverte) fermer(ctx); // au retour sur l'étape, aucune carte oubliée en grand
      des.forEach(function (d) { if (typeof d === 'function') d(); });
      if (racine.parentNode) racine.parentNode.removeChild(racine);
    };
  }

  /* =================================================================
   * Tablette
   * ================================================================= */
  function participer(el, ctx) {
    var calme = !!ctx.reduireMouvement;
    var racine = h('div', { class: 's-mots-tab' + (calme ? ' s-mots-calme' : '') + (AUDIT ? ' s-mots-audit' : '') });
    el.appendChild(racine);

    var deja = lireInconnus(ctx.maReponse(CLE));
    var choix = {};
    (deja || []).forEach(function (id) { choix[id] = true; });
    var mode = deja ? 'cartes' : 'choisir';
    var feuille = null, feuilleClavier = null, retourFocus = null, minuteurFeuille = null;
    var refs = { cartes: {}, bandeau: null, bandeauMot: null };

    /* Les mots touchés partent au fil de l'eau, une seconde après le dernier
     * toucher : l'écran monte en direct, sans une requête par doigt. */
    var minuteurEnvoi = null;
    function envoyer() { clearTimeout(minuteurEnvoi); minuteurEnvoi = null; ctx.repondre(CLE, liste()); }
    function envoyerBientot() { clearTimeout(minuteurEnvoi); minuteurEnvoi = setTimeout(envoyer, 1000); }

    function nbChoisis() { return MOTS.filter(function (m) { return choix[m.id]; }).length; }
    function liste() { return MOTS.filter(function (m) { return choix[m.id]; }).map(function (m) { return m.id; }); }
    function texteCompte(n) {
      return n === 0 ? 'Aucun mot touché' : n + (n > 1 ? ' mots inconnus' : ' mot inconnu');
    }

    function rendre() {
      fermerFeuille(false);
      racine.innerHTML = '';
      refs = { cartes: {}, bandeau: null, bandeauMot: null };
      if (mode === 'choisir') rendreChoix(); else rendreCartes();
      window.scrollTo(0, 0);
    }

    /* 1. On touche les mots qu'on ne connaît pas. */
    function rendreChoix() {
      var compte = h('span', { class: 's-mots-tab-compte', 'aria-live': 'polite', text: texteCompte(nbChoisis()) });
      racine.appendChild(h('header', { class: 's-mots-tab-tete' }, [
        h('div', null, [
          h('h2', { class: 's-mots-tab-titre', text: 'Quels mots ne connaissez-vous pas ?' }),
          h('p', { class: 's-mots-tab-aide', text: 'Touchez-les : l’écran compte en direct. Un second toucher annule.' })
        ]),
        deja ? h('button', { type: 'button', class: 's-mots-tab-lien', onclick: function () {
          choix = {}; deja.forEach(function (id) { choix[id] = true; });
          envoyer(); mode = 'cartes'; rendre();
        } }, ['Retour aux cartes']) : null
      ]));
      var grille = h('div', { class: 's-mots-tuiles', role: 'group', 'aria-label': 'Touchez les mots que vous ne connaissez pas' });
      MOTS.forEach(function (m) {
        var b = h('button', {
          type: 'button', class: 's-mots-tuile' + (choix[m.id] ? ' s-mots-on' : ''),
          'aria-pressed': choix[m.id] ? 'true' : 'false',
          onclick: function () {
            choix[m.id] = !choix[m.id];
            b.classList.toggle('s-mots-on', !!choix[m.id]);
            b.setAttribute('aria-pressed', choix[m.id] ? 'true' : 'false');
            compte.textContent = texteCompte(nbChoisis());
            envoyerBientot();
          }
        }, [
          h('span', { class: 's-mots-tuile-emoji', 'aria-hidden': 'true', text: m.emoji || '' }),
          h('span', { class: 's-mots-tuile-mot' }, [m.mot, m.sous ? h('small', { text: m.sous }) : null]),
          h('span', { class: 's-mots-tuile-etiq', 'aria-hidden': 'true', text: '❓ Je ne connais pas' })
        ]);
        grille.appendChild(b);
      });
      racine.appendChild(grille);
      racine.appendChild(h('div', { class: 's-mots-tab-pied' }, [
        compte,
        h('button', {
          type: 'button', class: 's-mots-tab-ok',
          onclick: function () {
            envoyer();
            deja = liste();
            mode = 'cartes';
            rendre();
          }
        }, ['C’est noté ✓'])
      ]));
    }

    /* 2. Les cartes, consultables à tout moment. */
    function rendreCartes() {
      var n = (deja || []).length;
      racine.appendChild(h('header', { class: 's-mots-tab-tete' }, [
        h('div', null, [
          h('h2', { class: 's-mots-tab-titre', text: 'Les cartes' }),
          h('p', { class: 's-mots-tab-aide', text: n
            ? 'Touchez une carte pour l’ouvrir, encore une fois pour la fermer. ' + (n > 1 ? 'Vos ' + n + ' mots inconnus portent' : 'Votre mot inconnu porte') + ' ❓'
            : 'Touchez une carte pour l’ouvrir, encore une fois pour la fermer.' })
        ]),
        h('button', { type: 'button', class: 's-mots-tab-lien', onclick: function () { mode = 'choisir'; rendre(); } }, ['✏️ Changer d’avis'])
      ]));
      var bandeauMot = h('span', { class: 's-mots-ecran-mot' });
      var bandeau = h('button', {
        type: 'button', class: 's-mots-ecran', hidden: true,
        onclick: function () { var e = etatDe(ctx); if (e.ouverte) ouvrirFeuille(indexDe(e.ouverte)); }
      }, [
        h('span', { class: 's-mots-ecran-etiq', text: 'À l’écran' }),
        bandeauMot,
        h('span', { class: 's-mots-ecran-voir', text: 'Voir la carte ›' })
      ]);
      refs.bandeau = bandeau; refs.bandeauMot = bandeauMot;
      racine.appendChild(bandeau);
      var grille = h('div', { class: 's-mots-tcartes' });
      MOTS.forEach(function (m, i) {
        var inconnu = !!choix[m.id];
        var carte = h('button', {
          type: 'button', class: 's-mots-tcarte s-mots-n' + m.niveau + (inconnu ? ' s-mots-inconnu' : ''),
          'aria-label': nomComplet(m) + (inconnu ? ', marqué inconnu' : ''),
          onclick: function () { ouvrirFeuille(i); }
        }, [
          h('span', { class: 's-mots-tcarte-haut' }, [
            inconnu ? h('span', { class: 's-mots-tcarte-inc', 'aria-hidden': 'true', text: '❓' }) : null
          ]),
          h('span', { class: 's-mots-emoji s-mots-emoji-l', 'aria-hidden': 'true', text: m.emoji || '' }),
          h('span', { class: 's-mots-tcarte-mot' }, [m.mot, m.sous ? h('small', { text: m.sous }) : null]),
          h('span', { class: 's-mots-tcarte-ecran', 'aria-hidden': 'true', text: 'à l’écran' })
        ]);
        refs.cartes[m.id] = carte;
        grille.appendChild(carte);
      });
      racine.appendChild(grille);
      majEcran();
    }
    function indexDe(id) {
      for (var i = 0; i < MOTS.length; i++) if (MOTS[i].id === id) return i;
      return 0;
    }

    /* La carte montrée sur la projection, signalée sur la tablette. */
    function majEcran() {
      if (mode !== 'cartes' || !refs.bandeau) return;
      var e = etatDe(ctx);
      MOTS.forEach(function (m) {
        var c = refs.cartes[m.id];
        if (!c) return;
        c.classList.toggle('s-mots-surecran', e.ouverte === m.id);
        c.classList.toggle('s-mots-deja', e.retournees.indexOf(m.id) >= 0);
      });
      if (e.ouverte) {
        var m = PAR_ID[e.ouverte];
        refs.bandeauMot.textContent = (m.emoji ? m.emoji + ' ' : '') + nomComplet(m);
        refs.bandeau.hidden = false;
      } else {
        refs.bandeau.hidden = true;
      }
    }

    /* La carte ouverte, en grand, sur la tablette. */
    function ouvrirFeuille(i) {
      var garder = feuille ? retourFocus : document.activeElement;
      fermerFeuille(false);
      retourFocus = garder;
      i = (i + MOTS.length) % MOTS.length;
      var m = MOTS[i];
      var flip = h('div', { class: 's-mots-fflip' }, [
        h('div', { class: 's-mots-fface s-mots-fface-avant s-mots-n' + m.niveau }, [
          h('span', { class: 's-mots-emoji s-mots-emoji-xl', 'aria-hidden': 'true', text: m.emoji || '' }),
          h('span', { class: 's-mots-favant-mot' }, [m.mot, m.sous ? h('small', { text: m.sous }) : null]),
          h('img', { class: 's-mots-logo', src: LOGO_FONCE, alt: '', 'aria-hidden': 'true', decoding: 'async' })
        ]),
        h('div', { class: 's-mots-fface s-mots-fface-arriere s-mots-n' + m.niveau, tabindex: '-1' }, [
          dos(m, { lien: true, enLigne: true, cadre: AUDIT })
        ])
      ]);
      // toucher la carte la referme ; un lien ou un texte sélectionné, non
      flip.addEventListener('click', function (ev) {
        if (ev.target.closest('a, button') || String(window.getSelection() || '')) return;
        fermerFeuille(true);
      });
      var fermerB = h('button', { type: 'button', class: 's-mots-fbouton s-mots-ffermer', 'aria-label': 'Fermer la carte', onclick: function () { fermerFeuille(true); } }, ['✕']);
      var prec = h('button', { type: 'button', class: 's-mots-fbouton', 'aria-label': 'Carte précédente', onclick: function () { ouvrirFeuille(i - 1); } }, ['‹']);
      var suiv = h('button', { type: 'button', class: 's-mots-fbouton', 'aria-label': 'Carte suivante', onclick: function () { ouvrirFeuille(i + 1); } }, ['›']);
      feuille = h('div', { class: 's-mots-feuille', role: 'dialog', 'aria-modal': 'true', 'aria-label': m.mot }, [
        h('div', { class: 's-mots-fvoile', onclick: function () { fermerFeuille(true); } }),
        h('div', { class: 's-mots-fboite' }, [
          h('div', { class: 's-mots-fbarre' }, [
            prec,
            h('span', { class: 's-mots-fpos', text: (i + 1) + ' sur ' + MOTS.length }),
            suiv,
            h('span', { class: 's-mots-fespace' }),
            fermerB
          ]),
          flip
        ])
      ]);
      racine.appendChild(feuille);
      document.documentElement.classList.add('s-mots-bloque');
      try { fermerB.focus({ preventScroll: true }); } catch (e) { fermerB.focus(); }
      var f = feuille;
      minuteurFeuille = setTimeout(function () {
        if (feuille !== f) return;
        f.classList.add('s-mots-tourne');
        // la rotation finie, le verso redevient plat : le défilement reste sûr sur iPad
        minuteurFeuille = setTimeout(function () { if (feuille === f) f.classList.add('s-mots-pose'); }, calme ? 10 : 720);
      }, calme ? 20 : 260);
      feuilleClavier = function (ev) {
        if (ev.key === 'Escape') { ev.preventDefault(); fermerFeuille(true); }
        else if (ev.key === 'ArrowLeft') { ev.preventDefault(); ouvrirFeuille(i - 1); }
        else if (ev.key === 'ArrowRight') { ev.preventDefault(); ouvrirFeuille(i + 1); }
      };
      document.addEventListener('keydown', feuilleClavier);
    }
    function fermerFeuille(rendreFocus) {
      clearTimeout(minuteurFeuille);
      if (feuilleClavier) document.removeEventListener('keydown', feuilleClavier);
      feuilleClavier = null;
      if (feuille && feuille.parentNode) feuille.parentNode.removeChild(feuille);
      feuille = null;
      document.documentElement.classList.remove('s-mots-bloque');
      if (rendreFocus && retourFocus && document.contains(retourFocus)) {
        try { retourFocus.focus({ preventScroll: true }); } catch (e) { /* rien */ }
      }
      if (rendreFocus) retourFocus = null;
    }

    rendre();
    var des = [ctx.surChangement(majEcran), ctx.surEtat(majEcran)];
    return function quitter() {
      if (minuteurEnvoi) envoyer(); // l'écran avance : les derniers touchers comptent
      fermerFeuille(false);
      des.forEach(function (d) { if (typeof d === 'function') d(); });
      if (racine.parentNode) racine.parentNode.removeChild(racine);
    };
  }

  /* =================================================================
   * Conducteur
   * Les boutons sont bâtis une fois, puis mis à jour sur place : un clic
   * n'est jamais perdu pendant que les réponses arrivent.
   * ================================================================= */
  function conducteur(el, ctx) {
    var racine = h('div', { class: 's-mots-cond' });
    el.appendChild(racine);

    function bouton(classe, texte, agir) {
      return h('button', { type: 'button', class: classe, onclick: function () { agir(); maj(); } }, [texte]);
    }
    var bVote = bouton('s-mots-cond-vue', '1. Le vote', function () { poserVue(ctx, 'vote'); });
    var bRang = bouton('s-mots-cond-vue', '2. Le classement', function () { poserVue(ctx, 'classement'); });
    var compte = h('span', { class: 's-mots-cond-n', 'aria-live': 'polite' });
    racine.appendChild(h('div', { class: 's-mots-cond-actions' }, [
      h('span', { class: 's-mots-cond-vues', role: 'group', 'aria-label': 'Ce que montre l’écran' }, [bVote, bRang]),
      compte
    ]));

    /* la carte ouverte : de quoi parler sans se retourner */
    var ouverteMot = h('b'), ouvertePhrase = h('span');
    var bFermer = bouton('s-mots-cond-fermer', '✕ Fermer la carte', function () { fermer(ctx); });
    var bCapture = bouton('s-mots-cond-fermer', '📷 La capture', function () { zoomer(ctx, !etatDe(ctx).zoom); });
    var bandeau = h('div', { class: 's-mots-cond-ouverte s-pas-projete', hidden: true }, [
      h('p', null, [ouverteMot, ouvertePhrase]), bCapture, bFermer
    ]);

    var grille = h('div', { class: 's-mots-cond-mots', role: 'group', 'aria-label': 'Les cartes' });
    var refs = {};
    MOTS.forEach(function (m) {
      var eau = h('span', { class: 's-mots-cond-rempli', 'aria-hidden': 'true' });
      var pct = h('span', { class: 's-mots-cond-pct' });
      var b = bouton('s-mots-cond-mot', '', function () { basculer(ctx, m.id); });
      b.setAttribute('data-id', m.id);
      [
        h('span', { class: 's-mots-cond-nom' }, [(m.emoji || '') + ' ' + m.mot]),
        h('span', { class: 's-mots-cond-barre' }, [eau]),
        pct,
        h('span', { class: 's-mots-cond-marque', text: 'à l’écran' })
      ].forEach(function (x) { b.appendChild(x); });
      refs[m.id] = { b: b, eau: eau, pct: pct };
      grille.appendChild(b);
    });
    racine.appendChild(grille);
    racine.appendChild(bandeau);

    var ordreMontre = '', dernierRang = 0, vueMontree = null;
    function majRangs(v) {
      // l'ordre suit l'écran, sans bouger sous la souris ni plus d'une fois toutes les 3 s
      if (v === vueMontree && (v === 'vote' || Date.now() - dernierRang < 3000 || grille.matches(':hover, :focus-within'))) return;
      vueMontree = v; dernierRang = Date.now();
      var ordre = v === 'classement' ? tries(ctx).map(function (x) { return x.m.id; }) : MOTS.map(function (m) { return m.id; });
      var cle = ordre.join(',');
      if (cle === ordreMontre) return;
      ordreMontre = cle;
      ranger(grille, ordre.map(function (id) { return refs[id].b; }), false);
    }

    function maj() {
      var e = etatDe(ctx), st = stats(ctx), top = moinsConnus(ctx, st);
      bVote.setAttribute('aria-pressed', e.vue === 'vote' ? 'true' : 'false');
      bRang.setAttribute('aria-pressed', e.vue === 'classement' ? 'true' : 'false');
      compte.textContent = st.n ? st.n + (st.n > 1 ? ' tablettes ont répondu' : ' tablette a répondu') : 'Aucune réponse pour l’instant';
      MOTS.forEach(function (m) {
        var r = refs[m.id], on = e.ouverte === m.id;
        r.eau.style.width = (st.n ? st.p[m.id] : 0) + '%';
        r.eau.style.background = teinte(st.p[m.id]);
        r.b.setAttribute('data-teinte', st.n ? teinte(st.p[m.id]) : '');
        r.b.classList.toggle('s-mots-top', top.indexOf(m.id) >= 0);
        r.pct.textContent = st.n ? typo(st.p[m.id] + ' %') : '–';
        r.b.setAttribute('aria-pressed', on ? 'true' : 'false');
        r.b.setAttribute('aria-label', nomComplet(m) + (st.n ? ', ' + st.p[m.id] + ' % ne le connaissent pas' : '') + (on ? ', ouverte à l’écran' : ''));
        r.b.classList.toggle('s-mots-deja', e.retournees.indexOf(m.id) >= 0);
      });
      majRangs(e.vue);
      var m = e.ouverte ? PAR_ID[e.ouverte] : null;
      bandeau.hidden = !m;
      if (m) {
        ouverteMot.textContent = nomComplet(m);
        ouvertePhrase.textContent = typo(' : ' + m.phrase);
        bCapture.hidden = !capturePrete(m);
      }
    }

    function rendreFixe() {
      var avecPresse = MOTS.filter(function (m) { return m.presse; });
      if (avecPresse.length) {
        racine.appendChild(h('details', { class: 's-mots-cond-plus' }, [
          h('summary', { text: '📰 Vu dans la presse (' + avecPresse.length + ')' }),
          h('ul', { class: 's-mots-cond-presse' }, avecPresse.map(function (m) {
            var p = m.presse;
            return h('li', null, [
              h('b', { text: m.mot + ' · ' }),
              p.media + ', ' + p.date + ' : ',
              h('a', { href: p.url, target: '_blank', rel: 'noopener noreferrer', text: p.titre })
            ]);
          }))
        ]));
      }
    }

    maj();
    rendreFixe();
    var des = [ctx.surChangement(maj), ctx.surEtat(maj)];
    function clavier(ev) { echap(ev, ctx, maj); }
    document.addEventListener('keydown', clavier);
    return function quitter() {
      document.removeEventListener('keydown', clavier);
      des.forEach(function (d) { if (typeof d === 'function') d(); });
      if (racine.parentNode) racine.parentNode.removeChild(racine);
    };
  }

  /* =================================================================
   * Avancer, reculer, simuler
   * « Suivant » n'ouvre aucune carte : il referme celle qui est ouverte,
   * passe du vote au classement (s'il y a des réponses), puis à la suite.
   * ================================================================= */
  function avancer(ctx) {
    var e = etatDe(ctx);
    if (e.ouverte) { fermer(ctx); return true; }
    if (e.vue === 'vote' && aClasser(ctx)) { poserVue(ctx, 'classement'); return true; }
    return false;
  }
  function reculer(ctx) {
    var e = etatDe(ctx);
    if (e.ouverte) { fermer(ctx); return true; }
    if (e.vue === 'classement') { poserVue(ctx, 'vote'); return true; }
    return false;
  }

  /* Faux participant : la part de « je ne connais pas » monte avec le niveau,
   * et chacun a son aisance. Plausible, pas mesuré. (inconnu franc, entendu parler) */
  var SIMU = {
    'ia-generative': [0.10, 0.35], 'prompt': [0.20, 0.35], 'hallucination': [0.30, 0.35], 'entreprises': [0.16, 0.30],
    'modele-langage': [0.55, 0.30], 'token': [0.65, 0.25], 'donnees-entrainement': [0.30, 0.35], 'fenetre-contexte': [0.72, 0.20],
    'api': [0.58, 0.30], 'agent': [0.45, 0.35], 'poids-ouverts': [0.69, 0.25], 'vibe-coding': [0.62, 0.25], 'biais': [0.25, 0.35],
    'benchmark': [0.80, 0.15], 'data-center': [0.25, 0.45], 'gpu': [0.50, 0.30]
  };
  var PAR_NIVEAU = { 1: [0.15, 0.35], 2: [0.40, 0.35], 3: [0.55, 0.30], 4: [0.67, 0.25] };

  /* Comme une vraie tablette : les mots touchés partent en trois envois,
   * le premier dans la première seconde pour les plus rapides. */
  function simuler(p) {
    var alea = (p && typeof p.alea === 'function') ? p.alea : Math.random;
    var aisance = (alea() - 0.5) * 0.4;       // de -0,2 à +0,2
    var ids = [], poids = {};
    MOTS.forEach(function (m) {
      poids[m.id] = alea();
      var pr = SIMU[m.id] || PAR_NIVEAU[m.niveau] || [0.4, 0.3];
      // « je ne connais pas » : l'inconnu franc, et une part de « j'en ai entendu parler »
      var q = Math.max(0.02, Math.min(0.95, pr[0] + pr[1] * 0.3 - aisance));
      if (alea() < q) ids.push(m.id);
    });
    ids.sort(function (a, b) { return poids[a] - poids[b]; }); // chacun touche dans son ordre
    var t = 400 + alea() * alea() * 14000, pas = 1500 + alea() * 4000;
    var tiers = Math.max(1, Math.ceil(ids.length / 3));
    var sortie = [];
    for (var k = tiers; k < ids.length; k += tiers) { sortie.push([CLE, ids.slice(0, k), Math.round(t)]); t += pas; }
    sortie.push([CLE, ids, Math.round(t)]);
    return sortie;
  }

  window.Seance.enregistrer('mots', {
    qrCoin: false,   // la grille occupe le coin bas droite : pas de petit QR
    projeter: projeter,
    participer: participer,
    conducteur: conducteur,
    avancer: avancer,
    reculer: reculer,
    simuler: simuler
  });
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* etapes/balade.js */
try {
/* ============================================================
 *  etapes/balade.js — « La balade » (séance du 18/12).
 *
 *  Tablette, plein écran (Loïc, 17/12) : trois questions (donnees/profils.js ;
 *  plusieurs besoins possibles), un message qui dit quoi faire, puis « À voir
 *  en premier » : 4 fiches, avec les besoins auxquels chacune répond et l'avis
 *  (♥, 👎, un mot : formation/assets/avis-fiche.js), le lien vers toutes les
 *  réalisations, et les autres portes (LIEUX). Les mêmes trois boutons sont
 *  sur chaque carte de la bibliothèque et sur chaque fiche.
 *  Projection (etat.mode) :
 *    salle   où aller, les coups de cœur de Loïc, le top 5 de la salle
 *    amphi   ce que chaque équipe de l'amphi aime (assets/amphi.js)
 *    qui     qui est dans la salle          } à la demande, depuis
 *    zoom    une fiche en grand, avec son QR } le conducteur
 *    ia      « Quelle IA ? » (comparer.js)   }
 *  « Suivant » va de salle à amphi, puis à l'étape suivante ; depuis un
 *  écran à la demande, il le referme.
 *
 *  Clés de réponse : 'profil' (ex. « la2 », ou « lde2 » pour deux besoins),
 *  'coeurs' (la liste des fiches « Ça me parle » de la tablette,
 *  ex. ['21', '43'] ; la dernière remplace) et 'f-21' : { n: -1 | 0, m: '…' },
 *  « ça ne me plaît pas » et le mot écrit sur la fiche 21. Les ♥ vont à
 *  l'écran ; les 👎 et les mots, au téléphone et au conducteur seulement.
 *  Les ♥ vivent dans localStorage['formation.favoris'] (le même que
 *  le hub) ; la tablette les renvoie à la séance quand ils changent
 *  (événement storage, retour sur la page), ce qui relaie aussi le
 *  hub quand la séance passe par la base.
 *  État partagé : { mode, retour, presentee: '21', ia: 0..2 }.
 *  Les fiches (titres, accroches) viennent de ../donnees/fiches.js,
 *  chargé à la demande. window.FORMATION_ALIAS { ancien: nouveau },
 *  s'il existe, regroupe les ♥ d'une fiche reprise par une autre.
 * ============================================================ */
(function () {
  'use strict';
  if (!window.Seance || !window.Seance.enregistrer) return;
  var S = window.Seance;
  var P = window.FORMATION_PROFILS;
  var CLE_FAV = 'formation.favoris';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function typo(s) { return String(s).replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« '); }
  function t(s) { return typo(esc(s)); }
  function modeBase() {
    try {
      if (new URLSearchParams(location.search).get('base') === '1') return true;
      var c = window.SEANCE_CONFIG;
      return !!(c && c.transport === 'supabase');
    } catch (e) { return false; }
  }

  /* --- les fiches, chargées une fois --- */
  var attente = null;
  function charger(cb) {
    if (window.FORMATION_DONNEES) { cb(window.FORMATION_DONNEES); return; }
    if (attente) { attente.push(cb); return; }
    attente = [cb];
    var s = document.createElement('script');
    s.src = '../donnees/fiches.js';
    function fin() { if (window.FORMATION_RELECTURE) window.FORMATION_RELECTURE.trier(window.FORMATION_DONNEES); var l = attente; attente = null; l.forEach(function (f) { f(window.FORMATION_DONNEES || null); }); }
    s.onload = fin; s.onerror = fin;
    document.head.appendChild(s);
  }
  function fiche(D, id) {
    if (!D) return null;
    for (var i = 0; i < D.fiches.length; i++) if (D.fiches[i].id === String(id)) return D.fiches[i];
    return null;
  }
  /* « Diapason : notre quiz maison… » → « Diapason », pour l'écran */
  function court(f) {
    var s = f ? String(f.titre) : '', i = s.search(/\s*:/);
    if (i >= 8) s = s.slice(0, i);
    i = s.indexOf(',');
    return s.length > 28 && i >= 8 ? s.slice(0, i) : s;
  }
  /* le numéro d'aujourd'hui d'une fiche ; '' si elle n'existe plus */
  function numero(id) {
    var D = window.FORMATION_DONNEES, A = window.FORMATION_ALIAS || {}, d = String(id);
    if (!D) return d;
    for (var i = 0; i < 5 && !fiche(D, d); i++) { var n = A[d] || A[String(+d)]; if (!n) return ''; d = ('0' + n).slice(-2); }
    return fiche(D, d) ? d : '';
  }
  function coups() {
    var vus = {};
    return (window.FORMATION_COUPS_DE_COEUR || []).map(function (c) { return { id: c && c.id ? numero(c.id) : '' }; })
      .filter(function (c) { if (!c.id || vus[c.id]) return false; vus[c.id] = 1; return true; }).slice(0, 6);
  }
  function estCdc(id) { return coups().some(function (c) { return String(c.id) === String(id); }); }
  function presentee(ctx) {
    var l = coups(), id = numero((ctx.etat && ctx.etat.presentee) || '');
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return id ? { id: id } : l[0] || null;
  }
  function url(rel) { try { return new URL(rel, location.href).href; } catch (e) { return rel; } }

  /* --- les ♥ (même format que formation.js : liste d'ids « 21 ») --- */
  function propres(l) {
    var vus = {}, r = [];
    (Array.isArray(l) ? l : []).forEach(function (x) {
      var s = String(x == null ? '' : x).trim();
      if (!/^\d{1,2}$/.test(s)) return;
      s = numero(s.length < 2 ? '0' + s : s);
      if (s && !vus[s]) { vus[s] = 1; r.push(s); }
    });
    return r.slice(0, 60);
  }
  function favoris() {
    try { return propres(JSON.parse(localStorage.getItem(CLE_FAV) || '[]')); } catch (e) { return []; }
  }

  /* une réponse hors de l'étape courante (noyau v2, sinon repli local) */
  var canalRepli = null;
  function repondreHors(etapeId, cle, v) {
    if (typeof S.repondre === 'function') { try { S.repondre(etapeId, cle, v); return; } catch (e) { /* repli */ } }
    try {
      if (!canalRepli) canalRepli = new BroadcastChannel('formation-seance-' + S.salle);
      canalRepli.postMessage({ k: 'rep', etape: etapeId, cle: cle, p: S.moi, v: v, t: Date.now() });
    } catch (e) { /* rien */ }
  }

  /* ======================= TABLETTE ======================= */
  var ctxTablette = null;   // le ctx de la balade quand elle est à l'écran de la tablette
  var etapeBalade = 'balade';
  function cleEnvoi() { return 'formation.seance.' + S.salle + '.coeurs'; }
  function envoyerCoeurs(force) {
    var l = favoris(), s = JSON.stringify(l), avant = null;
    try { avant = sessionStorage.getItem(cleEnvoi()); } catch (e) { /* rien */ }
    if (!force && s === avant) return;
    if (avant == null && !l.length) return; // rien à dire
    try { sessionStorage.setItem(cleEnvoi(), s); } catch (e) { /* rien */ }
    if (ctxTablette && ctxTablette.vivant !== false) ctxTablette.repondre('coeurs', l);
    else repondreHors(etapeBalade, 'coeurs', l);
  }
  /* les 👎 et les mots, fiche par fiche (avis-fiche.js) : seulement ceux
     écrits dans cette salle, et seulement ce qui a changé */
  function envoyerRetours() {
    var A = window.FormationAvis; if (!A) return;
    var r = A.tous(), cle = 'formation.seance.' + S.salle + '.retours', dit = {}, change = false;
    try { dit = JSON.parse(sessionStorage.getItem(cle)) || {}; } catch (e) { /* neuf */ }
    Object.keys(r).forEach(function (id) {
      var x = r[id], f = numero(id);
      if (!f || (x.s && x.s !== S.salle)) return;
      var v = { n: x.non ? -1 : 0, m: String(x.m || '').slice(0, 400) }, s = JSON.stringify(v);
      if (dit[f] === s || (!dit[f] && !v.n && !v.m)) return;
      dit[f] = s; change = true;
      if (ctxTablette && ctxTablette.vivant !== false) ctxTablette.repondre('f-' + f, v);
      else repondreHors(etapeBalade, 'f-' + f, v);
    });
    if (change) try { sessionStorage.setItem(cle, JSON.stringify(dit)); } catch (e) { /* refusé */ }
  }
  /* la balade est-elle atteinte ? (avant, les ♥ du hub attendent) */
  function baladeAtteinte() {
    var d = S.deroule || [], e = S.etapeCourante ? S.etapeCourante() : null, ib = -1, ic = -1;
    for (var i = 0; i < d.length; i++) {
      if (d[i].type === 'balade' && ib < 0) { ib = i; etapeBalade = d[i].id; }
      if (e && d[i].id === e.id) ic = i;
    }
    return ib >= 0 && ic >= ib;
  }
  function relais() {
    if (S.role !== 'participer') return;
    function voir() { if (baladeAtteinte()) { envoyerCoeurs(false); envoyerRetours(); } }
    window.addEventListener('storage', function (e) { if (e.key === CLE_FAV || e.key === 'formation.retours') voir(); });
    ['formation-favoris', 'formation-retours'].forEach(function (n) { document.addEventListener(n, voir); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) voir(); });
    setInterval(voir, 5000);
    // après une remise à zéro, les ♥ gardés sur la tablette repartent
    if (S.surRemiseAZero) S.surRemiseAZero(function () { try { sessionStorage.removeItem(cleEnvoi()); sessionStorage.removeItem('formation.seance.' + S.salle + '.retours'); } catch (e) { /* rien */ } });
  }
  /* la projection et le conducteur prennent les fiches d'avance : la simulation en a besoin */
  function preparer() { relais(); if (S.role && S.role !== 'participer') charger(function () {}); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', preparer);
  else setTimeout(preparer, 0);

  /* les pages du hub, avec de quoi rendre les ♥ et revenir (seance-pont.js).
     rel="opener" sur chaque lien : la page du hub sait fermer son onglet et
     rendre la main à celui de la séance, avec sa mémoire (aucune de ces
     pages ne sort du site) */
  function lien(rel) {
    return rel + (rel.indexOf('?') < 0 ? '?' : '&') + 'seance=' + encodeURIComponent(S.salle) + '&sp=' + encodeURIComponent(S.moi || '') + (modeBase() ? '&base=1' : '') + (window.FORMATION_RELECTURE ? '&relecture=1' : '');
  }
  /* où se promener, en plus des fiches */
  var LIEUX = [
    { icone: '🧭', nom: 'Quelle IA pour quoi ?', sous: 'Un besoin, un outil', url: '../quelle-ia.html' },
    { icone: '⚖️', nom: 'Ce que disent les textes', sous: 'Ministère, IA Act, RGPD', url: '../textes.html' },
    { icone: '🖼️', nom: 'Des essais déjà faits', sous: 'À regarder : rien n’est envoyé', url: 'modeles/index.html' },
    { icone: '📊', nom: 'Ce que vous m’avez dit', sous: 'Le questionnaire de novembre', url: '../questionnaire.html' }
  ];
  function lieux() {
    return '<ul class="s-balade-lieux">' + LIEUX.map(function (l) {
      return '<li><a target="_blank" rel="opener" href="' + esc(lien(l.url)) + '"><span class="s-balade-ic" aria-hidden="true">' + esc(l.icone) + '</span><span><b>' + t(l.nom) + '</b>' + t(l.sous) + '</span></a></li>';
    }).join('') + '</ul>';
  }

  function participer(el, ctx) {
    if (!P) { el.innerHTML = '<p class="s-balade-attente">Regardez l’écran 👀</p>'; return; }
    ctxTablette = ctx;
    var deja = P.decoder(ctx.maReponse('profil')) || null;
    var rep = deja ? { qui: deja.qui.code, besoin: deja.besoins.map(function (b) { return b.code; }), ia: deja.ia.code } : { besoin: [] };
    var n = deja ? 4 : 0;          // 0 à 2 : les questions ; 3 : le message ; 4 : sa liste

    function points(i) {
      var h = '<p class="s-balade-points" aria-label="Question ' + (i + 1) + ' sur 3">';
      for (var k = 0; k < 3; k++) h += '<span class="' + (k < i ? 'fait' : k === i ? 'ici' : '') + '"></span>';
      return h + '</p>';
    }
    function question(i) {
      var q = P.questions[i];
      el.innerHTML = '<div class="s-balade-tab s-balade-q s-balade-q-' + esc(q.id) + '">' + points(i) +
        '<h2 class="s-balade-titre">' + t(q.titre) + '</h2>' +
        (q.plusieurs ? '<p class="s-balade-consigne">Plusieurs choix possibles, ' + P.MAX_BESOINS + ' au plus.</p>' : '') +
        '<div class="s-balade-choix" role="group" aria-label="' + esc(q.titre) + '">' +
        q.choix.map(function (c) {
          return '<button type="button" class="s-balade-bouton" data-c="' + esc(c.code) + '" aria-pressed="' + (q.plusieurs ? rep[q.id].indexOf(c.code) >= 0 : rep[q.id] === c.code) + '">' +
            '<span class="s-balade-ic" aria-hidden="true">' + esc(c.icone) + '</span><span>' + t(c.libelle) + '</span></button>';
        }).join('') + '</div>' +
        '<div class="s-balade-bas">' + (i > 0 ? '<button type="button" class="s-balade-retour" data-retour="1"><span aria-hidden="true">←</span> Retour</button>' : '') +
          (q.plusieurs ? '<button type="button" class="s-balade-suite" data-suite' + (rep[q.id].length ? '' : ' disabled') + '>Continuer <span aria-hidden="true">→</span></button>' : '') + '</div></div>';
    }
    /* après « L'IA et vous » : ce qu'on attend d'eux, en trois gestes */
    var GESTES = [
      ['👆', 'Ouvrez une fiche', 'Quatre choisies pour vous, et toutes les autres.'],
      ['<span class="s-balade-coeur-ic">♥</span> 👎', 'Dites si ça vous parle', 'Ou si ça ne vous plaît pas. C’est utile aussi.'],
      ['✍️', 'Écrivez un mot', 'Une envie, un doute, une critique.']
    ];
    function message() {
      el.innerHTML = '<div class="s-balade-tab s-balade-msg"><h2 class="s-balade-titre">À vous de vous promener</h2><ol class="s-balade-gestes">' + GESTES.map(function (g) {
        return '<li><span class="s-balade-ic" aria-hidden="true">' + g[0] + '</span><b>' + t(g[1]) + '</b><span>' + t(g[2]) + '</span></li>';
      }).join('') + '</ol><p class="s-balade-prive"><span aria-hidden="true">🔒</span> Jamais votre nom. Les ♥ s’affichent à l’écran. Les 👎 et les mots, je suis le seul à les lire.</p>' +
        '<div class="s-balade-bas"><button type="button" class="s-balade-suite" data-partir>C’est parti <span aria-hidden="true">→</span></button></div></div>';
    }
    function maBalade() {
      var p = P.decoder(P.coder(rep.qui, rep.besoin, rep.ia));
      if (!p) { n = 0; rendre(); return; }
      el.innerHTML = '<div class="s-balade-tab s-balade-fin"><header class="s-balade-tete"><h2 class="s-balade-titre">À voir en premier</h2>' +
        '<p class="s-balade-qui">' + p.besoins.map(function (b) { return '<span class="s-balade-besoin"><span aria-hidden="true">' + esc(b.icone) + '</span> ' + t(b.libelle) + '</span>'; }).join('') + '</p>' +
        '<button type="button" class="s-balade-retour" data-changer="1">Changer mes réponses</button></header>' +
        (window.FORMATION_RELECTURE ? '<p class="s-travaux" role="note"><span aria-hidden="true">🚧</span> ' + t(window.FORMATION_RELECTURE.message) + '</p>' : '') +
        '<ol class="s-balade-liste" aria-busy="true"><li class="s-balade-charge">…</li></ol>' +
        '<a class="s-balade-grand" target="_blank" rel="opener" href="' + esc(lien('../decouvrir.html?profil=' + encodeURIComponent(p.code))) + '">Voir toutes les réalisations <span aria-hidden="true">→</span></a>' +
        '<h3 class="s-balade-sous">Ou par une autre porte</h3>' + lieux() + '</div>';
      charger(function (D) {
        var ol = el.querySelector('.s-balade-liste'); if (!ol) return;
        ol.removeAttribute('aria-busy');
        if (!D) { ol.innerHTML = ''; return; }
        ol.innerHTML = P.balade(p, D.fiches, 4).map(function (f) {
          var oui = p.besoins.length > 1 ? P.criteres(p, f) : [];
          var cdc = estCdc(f.id);
          return '<li class="s-balade-ligne' + (cdc ? ' cdc' : '') + '"><a class="s-balade-fiche" target="_blank" rel="opener" href="' + esc(lien('../fiche.html?f=' + encodeURIComponent(f.id))) + '">' +
            '<b>' + (cdc ? '<span class="s-balade-etoile" aria-label="Coup de cœur">★</span> ' : '') + t(f.titre) + '</b>' +
            (f.accroche ? '<span>' + t(f.accroche) + '</span>' : '') +
            (oui.length ? '<small class="s-balade-repond">' + oui.map(function (b) { return '<span><span aria-hidden="true">' + esc(b.icone) + '</span> ' + t(b.libelle) + '</span>'; }).join('') + '</small>' : '') + '</a>' +
            (window.FormationAvis ? window.FormationAvis.html(f.id, f.titre) : '') + '</li>';
        }).join('');
        if (window.FormationAvis) window.FormationAvis.brancher(ol);
      });
      envoyerCoeurs(false);
    }
    function rendre() { if (n > 3) maBalade(); else if (n === 3) message(); else question(n); window.scrollTo(0, 0); }

    el.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-partir')) { n = 4; rendre(); return; }
      if (b.hasAttribute('data-retour')) { n = Math.max(0, n - 1); rendre(); return; }
      if (b.hasAttribute('data-changer')) { n = 0; rendre(); return; }
      var c = b.getAttribute('data-c'), q = P.questions[n];
      if (b.hasAttribute('data-suite')) { if (!rep[q.id].length) return; }
      else if (c == null) return;
      else if (q.plusieurs) {            // on coche, puis « Continuer »
        var lb = rep[q.id], ib = lb.indexOf(c);
        if (ib >= 0) lb.splice(ib, 1); else if (lb.length < P.MAX_BESOINS) lb.push(c); else return;
        b.setAttribute('aria-pressed', String(ib < 0));
        el.querySelector('[data-suite]').disabled = !lb.length;
        el.querySelector('.s-balade-q').classList.toggle('s-balade-plein', lb.length >= P.MAX_BESOINS);
        return;
      } else rep[q.id] = c;
      n++;
      if (n >= 3) {
        var code = P.coder(rep.qui, rep.besoin, rep.ia);
        if (code) { ctx.repondre('profil', code); P.garder(code); }
      }
      rendre();
    };
    rendre();
    return function () { if (ctxTablette === ctx) ctxTablette = null; };
  }

  /* ======================= PROJECTION ======================= */
  function profils(ctx) {
    return (ctx.reponses('profil') || []).map(function (r) { return P.decoder(r.v); }).filter(Boolean);
  }
  /* les ♥ de la salle : par fiche, le nombre de tablettes */
  function coeursSalle(ctx) {
    var c = {}, tablettes = 0, total = 0;
    (ctx.reponses('coeurs') || []).forEach(function (r) {
      var l = propres(r.v);
      if (!l.length) return;
      tablettes++;
      l.forEach(function (id) { c[id] = (c[id] || 0) + 1; total++; });
    });
    var top = Object.keys(c).sort(function (a, b) { return c[b] - c[a] || Number(a) - Number(b); }).slice(0, 5);
    return { parFiche: c, top: top, tablettes: tablettes, total: total };
  }

  /* les 👎 et les mots reçus : { non: [{ id, n }], mots: [{ id, m, t }] } */
  function avisSalle(ctx) {
    var t = ctx.toutes(), non = [], mots = [];
    Object.keys(t).forEach(function (cle) {
      var m = /^f-(\d{1,2})$/.exec(cle), id = m && numero(m[1]), n = 0; if (!id) return;
      t[cle].forEach(function (r) {
        if (!r.v) return;
        if (r.v.n === -1) n++;
        var x = String(r.v.m || '').trim(); if (x) mots.push({ id: id, m: x, t: r.t });
      });
      if (n) non.push({ id: id, n: n });
    });
    return { non: non.sort(function (a, b) { return b.n - a.n; }), mots: mots.sort(function (a, b) { return b.t - a.t; }) };
  }
  function htmlAvis(D, ctx) {
    var x = avisSalle(ctx);
    function nom(id) { return t(court(fiche(D, id)) || 'Fiche ' + id); }
    return '<div data-detail><h3><span aria-hidden="true">✍️</span> Leurs mots sur les fiches <small>' + x.mots.length + '</small></h3>' +
      (x.mots.length ? '<ul class="s-reac-liste">' + x.mots.slice(0, 80).map(function (m) { return '<li><span class="s-reac-txt" data-prive>' + esc(m.m) + '</span><small>' + nom(m.id) + '</small></li>'; }).join('') + '</ul>' : '<p class="s-reac-vide">Aucun pour l’instant.</p>') +
      '<h3><span aria-hidden="true">👎</span> Ce qui ne plaît pas</h3>' +
      (x.non.length ? '<ul class="s-reac-liste">' + x.non.slice(0, 12).map(function (f) { return '<li><span class="s-reac-txt">' + nom(f.id) + '</span><small>' + f.n + ' 👎</small></li>'; }).join('') + '</ul>' : '<p class="s-reac-vide">Rien pour l’instant.</p>') + '</div>';
  }

  function blocQui(ctx) {
    var ps = profils(ctx), n = ps.length;
    var qui = P.questions[0].choix, ia = P.questions[2].choix;
    var cq = {}, ci = {};
    ps.forEach(function (p) { cq[p.qui.code] = (cq[p.qui.code] || 0) + 1; ci[p.ia.code] = (ci[p.ia.code] || 0) + 1; });
    var max = 1; qui.forEach(function (c) { max = Math.max(max, cq[c.code] || 0); });
    return '<h2>Qui est dans la salle<span class="s-balade-n">' + n + '</span></h2>' +
      '<ul class="s-balade-barres">' + qui.map(function (c) {
        var k = cq[c.code] || 0;
        return '<li><span class="s-balade-ic" aria-hidden="true">' + esc(c.icone) + '</span><span class="s-balade-lib">' + t(c.libelle) + '</span>' +
          '<span class="s-balade-barre"><i style="width:' + (100 * k / max).toFixed(1) + '%"></i></span><b>' + k + '</b></li>';
      }).join('') + '</ul>' +
      '<p class="s-balade-ia">' + ia.map(function (c) {
        return '<span title="' + esc(c.libelle) + '"><span aria-hidden="true">' + esc(c.icone) + '</span> ' + t(c.libelle) + ' <b>' + (ci[c.code] || 0) + '</b></span>';
      }).join('') + '</p>';
  }

  var PROJETE = [{ icone: '🎨', nom: 'Les réalisations', sous: 'colorées selon vos réponses' }].concat(LIEUX.slice(0, 2), [{ icone: '📊', nom: 'Ce que vous m’avez dit', sous: 'en novembre' }]);
  function rappelIdee() { return '<p class="s-balade-rappel"><span aria-hidden="true">💡</span> Une idée vous vient ? <b>Le bouton jaune de votre tablette</b>, jusqu’à la fin.</p>'; }

  function squeletteSalle(D, ctx) {
    var cdc = coups(), min = S.dureeDe ? S.dureeDe(ctx.etape) : Number(ctx.etape.duree) || 0;
    return '<div class="s-balade-salle">' +
      '<section class="s-balade-bloc s-balade-ou"><h2>' + (min ? min + ' minutes, à votre guise' : 'À votre guise') + '</h2>' +
        '<ul class="s-balade-ou-liste">' + PROJETE.map(function (l) {
          return '<li><span class="s-balade-ic" aria-hidden="true">' + esc(l.icone) + '</span><span><b>' + t(l.nom) + '</b>' + t(l.sous) + '</span></li>';
        }).join('') + '</ul></section>' +
      (cdc.length ? '<section class="s-balade-bloc s-balade-or"><h2><span aria-hidden="true">★</span> Mes coups de cœur</h2>' +
        '<ul class="s-balade-cdc">' + cdc.map(function (c) {
          var f = fiche(D, c.id);
          return '<li class="s-balade-carte-or" data-cdc="' + esc(c.id) + '"><b>' + t(court(f)) + '</b></li>';
        }).join('') + '</ul></section>' : '') +
      '<section class="s-balade-bloc s-balade-salle-coeurs"><h2><span class="s-balade-coeur-ic" aria-hidden="true">♥</span> Les coups de cœur de la salle</h2>' +
        '<p class="s-balade-compte" data-compte></p>' +
        '<ol class="s-balade-top5" data-top5></ol>' +
        '<p class="s-balade-top5-vide" data-vide><span class="s-balade-coeur-ic" aria-hidden="true">♥</span> Touchez « Ça me parle » sur une fiche : elle monte ici.</p>' +
      '</section>' + rappelIdee() + '</div>';
  }

  /* ---- ce que chaque équipe de l'amphi aime ---- */
  function goutsEquipes(ctx) {
    var A = window.SeanceAmphi, pl = A.places(), g = {}, parP = {};
    A.equipes.forEach(function (e) { g[e.id] = { n: 0, c: {} }; });
    (ctx.reponses('coeurs') || []).forEach(function (r) {
      var l = propres(r.v); if (!l.length) return;
      var x = g[A.equipeDe(pl[r.p])]; if (!x) return;
      parP[r.p] = l.length; x.n++;
      l.forEach(function (id) { x.c[id] = (x.c[id] || 0) + 1; });
    });
    var moyennes = A.parEquipe(parP), max = 0;
    moyennes.forEach(function (m) { if (m.moy != null) max = Math.max(max, m.moy); });
    return moyennes.map(function (m) {
      var x = g[m.id], assez = m.moy != null;
      return { id: m.id, nom: m.nom, couleur: m.couleur, n: m.n, somme: m.somme, force: assez && max ? 0.4 + 0.6 * m.moy / max : 0,
        top: !assez ? [] : Object.keys(x.c).sort(function (a, b) { return x.c[b] - x.c[a] || Number(a) - Number(b); }).slice(0, 2).map(function (id) { return { id: id, n: x.c[id] }; }) };
    });
  }
  function iconePorte(D, f) {
    var id = f && f.portes && f.portes[0], r = '♥';
    (D && D.portes || []).forEach(function (p) { if (p.id === id) r = p.icone; });
    return r;
  }
  function squeletteAmphi() {
    return '<div class="s-balade-amphi"><section class="s-balade-am-gauche"><h2>Ce que chaque coin de l’amphi aime</h2><div class="s-balade-plan" data-plan></div></section>' +
      '<ol class="s-balade-equipes" data-equipes></ol>' + rappelIdee() + '</div>';
  }
  function majAmphi(el, D, ctx, dessin) {
    var l = goutsEquipes(ctx), eq = {};
    l.forEach(function (e) {
      eq[e.id] = e.top.length ? { texte: e.somme + ' ♥', force: e.force } : { force: 0 };
    });
    dessin.maj({ equipes: eq });
    el.querySelector('[data-equipes]').innerHTML = l.map(function (e) {
      return '<li style="--e:' + esc(e.couleur) + '"><b class="s-balade-eq-nom">' + t(e.nom) + '</b><div>' + (e.top.length
        ? e.top.map(function (x, i) {
          var f = fiche(D, x.id);
          return '<p class="' + (i ? 's-balade-eq-2' : 's-balade-eq-1') + '"><span aria-hidden="true">' + esc(iconePorte(D, f)) + '</span><span class="s-balade-eq-t">' + t(court(f)) + '</span><b>' + x.n + ' ♥</b></p>';
        }).join('') : '<p class="s-balade-eq-2"><span class="s-balade-eq-t">On attend encore vos ♥</span></p>') + '</div></li>';
    }).join('');
  }

  /* le top 5, mis à jour sur place : les lignes glissent d'un rang à l'autre */
  function majTop5(el, D, ctx, reduit) {
    var ol = el.querySelector('[data-top5]'); if (!ol) return;
    var c = coeursSalle(ctx), max = 1;
    c.top.forEach(function (id) { max = Math.max(max, c.parFiche[id]); });
    var vide = el.querySelector('[data-vide]');
    if (vide) vide.hidden = c.top.length > 0;
    var compte = el.querySelector('[data-compte]');
    if (compte) compte.textContent = c.total ? c.total + ' ♥ · ' + c.tablettes + ' tablette' + (c.tablettes > 1 ? 's' : '') : '';
    var presents = {};
    Array.prototype.forEach.call(ol.children, function (li) { presents[li.getAttribute('data-id')] = li; });
    c.top.forEach(function (id, rang) {
      var li = presents[id], f = fiche(D, id), nb = c.parFiche[id];
      delete presents[id];
      if (!li) {
        li = document.createElement('li');
        li.setAttribute('data-id', id);
        li.className = 's-balade-l' + (estCdc(id) ? ' s-balade-l-or' : '');
        li.innerHTML = '<span class="s-balade-rang"></span>' +
          '<span class="s-balade-l-corps"><span class="s-balade-l-titre"></span><span class="s-balade-l-barre"><i></i></span></span>' +
          '<b class="s-balade-l-n"></b>';
        li.style.transform = 'translateY(' + (rang * 100) + '%)';
        if (!reduit) li.classList.add('s-balade-l-entre');
        ol.appendChild(li);
      }
      li.querySelector('.s-balade-rang').textContent = rang + 1;
      li.classList.toggle('s-balade-l-premier', rang === 0);
      li.querySelector('.s-balade-l-titre').innerHTML = '<span class="s-balade-num">n° ' + esc(id) + '</span> ' +
        (estCdc(id) ? '<span class="s-balade-etoile-or" aria-label="aussi un de mes coups de cœur">★</span> ' : '') + t(f ? f.titre : '');
      li.querySelector('.s-balade-l-n').textContent = nb + ' ♥';
      li.style.transform = 'translateY(' + (rang * 100) + '%)';
      var barre = li.querySelector('.s-balade-l-barre i');
      requestAnimationFrame(function () { barre.style.width = (100 * nb / max).toFixed(1) + '%'; });
    });
    Object.keys(presents).forEach(function (id) { presents[id].remove(); });
    /* les coups de cœur de Loïc que la salle a aussi choisis s'allument */
    Array.prototype.forEach.call(el.querySelectorAll('[data-cdc]'), function (x) {
      var k = c.parFiche[x.getAttribute('data-cdc')] || 0;
      x.classList.toggle('s-balade-carte-vue', k > 0);
      var badge = x.querySelector('.s-balade-cdc-n');
      if (k > 0) {
        if (!badge) { badge = document.createElement('span'); badge.className = 's-balade-cdc-n'; x.appendChild(badge); }
        badge.textContent = k + ' ♥';
      } else if (badge) badge.remove();
    });
  }

  function vueZoom(D, ctx) {
    var c = presentee(ctx); if (!c) return '';
    var f = fiche(D, c.id), qr = '';
    if (typeof window.qrcode === 'function') {
      try {
        var q = window.qrcode(0, 'M');
        q.addData(url('../fiche.html?f=' + encodeURIComponent(c.id)));
        q.make();
        qr = '<div class="s-balade-qr">' + q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }) + '</div>';
      } catch (e) { qr = ''; }
    }
    var n = coeursSalle(ctx).parFiche[c.id] || 0;
    return '<div class="s-balade-zoom"><div class="s-balade-zoom-carte">' +
      '<p class="s-balade-zoom-haut">' + (estCdc(c.id) ? '<span aria-hidden="true">★</span> Mon coup de cœur ' : '<span aria-hidden="true">♥</span> Vous avez aimé ') + '<span class="s-balade-num">n° ' + esc(c.id) + '</span>' +
        (n ? '<span class="s-balade-zoom-salle">' + n + ' ♥ dans la salle</span>' : '') + '</p>' +
      '<h2>' + t(f ? f.titre : '') + '</h2>' +
      (f && f.accroche ? '<p class="s-balade-zoom-accroche">' + t(f.accroche) + '</p>' : '') +
      '</div>' + qr + '</div>';
  }

  function modeDe(ctx) {
    var m = (ctx.etat && ctx.etat.mode) || 'salle';
    if (m === 'amphi' && !window.SeanceAmphi) m = 'salle';
    if (m === 'ia' && !window.SeanceQuelleIA) m = 'salle';
    return ['salle', 'amphi', 'qui', 'zoom', 'ia'].indexOf(m) < 0 ? 'salle' : m;
  }
  function projeter(el, ctx) {
    var D = window.FORMATION_DONNEES || null, cle = '', dessin = null;
    var reduit = !!ctx.reduireMouvement;
    el.classList.add('s-balade-proj');
    function rendre(force) {
      if (!P) { el.innerHTML = ''; return; }
      var e = ctx.etat || {}, mode = modeDe(ctx);
      var k = [mode, mode === 'zoom' ? e.presentee : '', mode === 'ia' ? e.ia : '', D ? 1 : 0].join('|');
      if (force || k !== cle) {
        cle = k;
        if (dessin) { dessin.fin(); dessin = null; }
        el.innerHTML = mode === 'zoom' ? vueZoom(D, ctx) : mode === 'ia' ? window.SeanceQuelleIA.ecran(Number(e.ia) || 0)
          : mode === 'amphi' ? squeletteAmphi() : mode === 'qui' ? '<div class="s-balade-gens"><section class="s-balade-bloc" data-bloc="qui"></section></div>' : squeletteSalle(D, ctx);
        if (mode === 'amphi') dessin = window.SeanceAmphi.dessiner(el.querySelector('[data-plan]'), { mode: 'equipes', label: 'L’amphi : les ♥ de chaque équipe' });
      }
      if (mode === 'salle') majTop5(el, D, ctx, reduit);
      else if (mode === 'amphi') majAmphi(el, D, ctx, dessin);
      else if (mode === 'qui') el.querySelector('[data-bloc="qui"]').innerHTML = blocQui(ctx);
    }
    rendre(true);
    charger(function (d) { if (ctx.vivant === false) return; D = d; rendre(true); });
    ctx.surChangement(function () { rendre(false); });
    ctx.surEtat(function () { rendre(false); });
    return function quitter() {
      if (dessin) dessin.fin();
      el.classList.remove('s-balade-proj');
    };
  }

  /* ======================= CONDUCTEUR ======================= */
  function montrer(ctx, patch) {
    var m = modeDe(ctx);
    if (['zoom', 'ia', 'qui'].indexOf(patch.mode) >= 0 && (m === 'salle' || m === 'amphi')) patch.retour = m;
    ctx.poser(patch);
  }
  function conducteur(el, ctx) {
    var D = window.FORMATION_DONNEES || null, fait = '';
    function bouton(attr, oui, texte) { return '<button type="button" ' + attr + ' aria-pressed="' + !!oui + '">' + texte + '</button>'; }
    function nomFiche(id) { var f = fiche(D, id); return 'n° ' + esc(id) + (f ? ' · ' + t(f.titre.length > 42 ? f.titre.slice(0, 40) + '…' : f.titre) : ''); }
    function rendre() {
      var c = presentee(ctx), mode = modeDe(ctx), s = coeursSalle(ctx), ia = window.SeanceQuelleIA, e = ctx.etat || {};
      var autres = ctx.vueProjetee ? [] : s.top.filter(function (id) { return !estCdc(id); });
      var html = '<div class="s-balade-cond"><p><b>À l’écran</b></p><div class="s-balade-cond-choix">' +
          bouton('data-mode="salle"', mode === 'salle', '♥ La salle') +
          (window.SeanceAmphi ? bouton('data-mode="amphi"', mode === 'amphi', 'L’amphi') : '') +
          bouton('data-mode="qui"', mode === 'qui', 'Qui est là') + '</div>' +
        (ia ? '<p><b>Quelle IA ?</b></p><div class="s-balade-cond-choix">' + ia.noms.map(function (n, i) { return bouton('data-ia="' + i + '"', mode === 'ia' && (Number(e.ia) || 0) === i, t(n)); }).join('') + '</div>' : '') +
        '<p><b>Une fiche en grand</b></p><div class="s-balade-cond-choix">' +
          coups().map(function (x) { return bouton('data-presenter="' + esc(x.id) + '"', mode === 'zoom' && c && c.id === x.id, '★ ' + nomFiche(x.id)); }).join('') +
          autres.map(function (id) { return bouton('data-presenter="' + esc(id) + '"', mode === 'zoom' && c && c.id === id, '♥ ' + nomFiche(id) + ' (' + s.parFiche[id] + ')'); }).join('') + '</div>' +
        '<p><b>' + s.total + ' ♥</b> sur ' + s.tablettes + ' tablette' + (s.tablettes > 1 ? 's' : '') + '</p>' + (ctx.vueProjetee ? '' : htmlAvis(D, ctx)) + '</div>';
      if (html !== fait) { fait = html; el.innerHTML = html; }
    }
    rendre();
    charger(function (d) { D = d; rendre(); });
    el.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      /* un deuxième appui sur un écran à la demande le referme */
      var ouvert = b.getAttribute('aria-pressed') === 'true', retour = (ctx.etat && ctx.etat.retour) || 'salle';
      if (b.hasAttribute('data-presenter')) montrer(ctx, ouvert ? { mode: retour } : { presentee: b.getAttribute('data-presenter'), mode: 'zoom' });
      else if (b.hasAttribute('data-ia')) montrer(ctx, ouvert ? { mode: retour } : { mode: 'ia', ia: Number(b.getAttribute('data-ia')) });
      else if (b.hasAttribute('data-mode')) montrer(ctx, { mode: ouvert && b.getAttribute('data-mode') === 'qui' ? retour : b.getAttribute('data-mode') });
      rendre();
    };
    ctx.surChangement(rendre);
    ctx.surEtat(rendre);
  }

  /* ======================= SIMULATION ======================= */
  /* Profils plausibles : surtout des enseignants, 10 à 15 % de vie scolaire.
     Les poids sont une hypothèse de maquette, pas une mesure. */
  function tirer(r, poids) {
    var tot = 0, k; for (k in poids) tot += poids[k];
    var x = r * tot;
    for (k in poids) { x -= poids[k]; if (x < 0) return k; }
    return k;
  }
  var FAUX_MOTS = [['J’aimerais l’essayer en anglais.', 'Combien de temps pour le préparer ?', 'Très bien pour mes secondes.'],
    ['Trop d’écran pour mes élèves.', 'Je le fais déjà sur papier.', 'Trop long à mettre en place.']];
  function simuler(p) {
    var qui = tirer(p.alea(), { l: 44, p: 14, b: 12, c: 9, v: 13, a: 8 });
    var besoins = qui === 'v'
      ? { s: 6, q: 3, a: 2, m: 2, d: 1 }
      : { a: 5, c: 5, d: 4, m: 3, s: 3, j: 3, q: 2, e: 2, x: 2 };
    var besoin = tirer(p.alea(), besoins);
    var ia = tirer(p.alea(), { 0: 18, 1: 34, 2: 36, 3: 12 });
    /* la répétition ne fait pas attendre : le profil en 15 s au plus, les ♥ entre 3 et 30 s */
    var t0 = 500 + Math.floor(p.alea() * 14000);
    var code = P.coder(qui, p.alea() < 0.45 ? [besoin, tirer(p.alea(), besoins)] : [besoin], ia);
    var sortie = [['profil', code, t0]];
    var D = window.FORMATION_DONNEES, pr = P.decoder(code);
    if (p.alea() < 0.82) {
      /* surtout ses fiches proches, parfois un coup de cœur de Loïc, parfois au hasard */
      var cdc = coups().map(function (c) { return String(c.id); });
      var proches = D && pr ? P.classer(pr, D.fiches).slice(0, 8).map(function (x) { return x.id; }) : cdc;
      var toutes = D ? D.fiches.map(function (f) { return f.id; }) : cdc;
      var l = [], n = 1 + Math.floor(p.alea() * 4);
      for (var i = 0; i < n * 3 && l.length < n; i++) {
        var r = p.alea(), src = r < 0.6 ? proches : r < 0.78 && cdc.length ? cdc : toutes;
        var id = src[Math.floor(p.alea() * src.length)];
        if (id && l.indexOf(id) < 0) l.push(id);
      }
      if (!l.length) return sortie;
      var t1 = Math.max(3000, t0 + 800) + Math.floor(p.alea() * 8000);
      sortie.push(['coeurs', l.slice(0, Math.max(1, l.length - 1)), t1]);
      if (l.length > 1) sortie.push(['coeurs', l, t1 + 1000 + Math.floor(p.alea() * Math.max(0, 29000 - t1))]);
      if (p.alea() < 0.3) {
        var autre = toutes[Math.floor(p.alea() * toutes.length)], non = p.alea() < 0.5;
        if (autre && l.indexOf(autre) < 0) sortie.push(['f-' + autre, { n: non ? -1 : 0, m: !non || p.alea() < 0.4 ? FAUX_MOTS[non ? 1 : 0][Math.floor(p.alea() * 3)] : '' }, t1 + 2000]);
      }
    }
    return sortie;
  }

  Seance.enregistrer('balade', {
    participer: participer,
    projeter: projeter,
    conducteur: conducteur,
    avancer: function (ctx) {
      var m = modeDe(ctx);
      if (m === 'salle' && window.SeanceAmphi) { ctx.poser({ mode: 'amphi' }); return true; }
      if (m === 'salle' || m === 'amphi') return false;
      ctx.poser({ mode: (ctx.etat && ctx.etat.retour) || 'salle' }); return true;
    },
    reculer: function (ctx) {
      var m = modeDe(ctx);
      if (m === 'salle') return false;
      ctx.poser({ mode: m === 'amphi' ? 'salle' : (ctx.etat && ctx.etat.retour) || 'salle' }); return true;
    },
    simuler: simuler
  });
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* etapes/stats.js */
try {
/* ============================================================
 *  etapes/stats.js — « Une dernière chose… » : ce que les tablettes
 *  ont compté, rendu à l'amphi, puis l'objectif du jour revu.
 *
 *  Les chiffres viennent de assets/traces.js : chaque tablette envoie
 *  un résumé anonyme, Seance.repondre('traces', 'resume', {…}).
 *  Simulation : les faux participants répondent ('resume', {…}) dans
 *  l'étape elle-même ; la projection lit les deux.
 *  L'amphi (zones et équipes) : assets/amphi.js, window.SeanceAmphi.
 *
 *  PROJECTION, sept vues (→ avance, ← recule ; ctx.etat.vue) :
 *    0 le temps passé ensemble, par équipe ;
 *    1 les touches, 2 les sorties, 3 les silences, 4 les réactions
 *      (assets/reactions.js), zone par zone, l'équipe en tête cerclée ;
 *    5 la morale : « On peut garder le contrôle » ;
 *    6 l'objectif du jour (window.SEANCE_OBJECTIF) et l'invitation 💡.
 *  Total ou moyenne par tablette (ctx.etat.mode ; touche M, pastille à
 *  l'écran, deux boutons du conducteur) : sans choix, le total pour le temps, la
 *  moyenne pour le reste. En total, pas d'équipe en tête : les équipes n'ont
 *  pas la même taille.
 *  On ne compare que des groupes : sous SeanceAmphi.SEUIL personnes une
 *  équipe n'a pas de chiffre, sous SEUIL_ZONE une zone reste muette.
 *  Égalité = même valeur affichée : le titre nomme les deux équipes.
 *  TABLETTE : « Vos chiffres », ceux de cette tablette seulement, et le
 *  bouton vers le formulaire d'idées (assets/idees.js).
 *  CONDUCTEUR : les sept vues, le nombre de tablettes comptées.
 *
 *  Titres et phrases : TEXTES et MESURES. « On peut garder le contrôle » : ses mots.
 *  Inactif = aucun geste pendant 30 s (traces.js).
 * ============================================================ */
(function () {
  'use strict';
  if (!window.Seance || typeof window.Seance.enregistrer !== 'function') return;
  var S = window.Seance;
  var VUES = 7, MORALE = 5, OBJECTIF = 6;

  var TEXTES = {
    titres: ['Le temps passé', 'Les touches', 'Les sorties', 'Les silences', 'Les réactions', 'La morale', 'L’objectif du jour'],
    sait: [
      ['⏱️', 'Le temps passé'],
      ['🚪', 'Chaque sortie'],
      ['😴', 'Chaque silence de 30 s'],
      ['👆', 'Chaque touche'],
      ['✍️', 'Chaque réponse'],
      ['👏', 'Chaque réaction']
    ],
    /* vrai par construction (traces.js) : rien de tout cela n'est compté */
    interdit: [
      ['🙈', 'Un nom à côté de ces chiffres'],
      ['⌨️', 'Les touches, une à une'],
      ['🕰️', 'Le minute par minute'],
      ['🧭', 'Où vous allez en sortant']
    ],
    chute: 'On peut garder le contrôle.',
    invitation: 'Touchez « Mon idée » sur votre tablette.'
  };

  /* les équipes dans une phrase : [nom, pluriel ?] */
  var SUJETS = {
    gauche: ['La gauche', 0], devant: ['Le devant', 0], milieu: ['Le milieu', 0],
    fond: ['Le fond', 0], droite: ['La droite', 0], furtifs: ['Les furtifs', 1]
  };
  /* une mesure = une vue de l'amphi ; val(v, p) lit le résumé de la tablette p */
  var MESURES = {
    1: { ic: '👆', val: function (v) { return v.touches || 0; }, dec: 0, unite: '',
      tete: ['a le pouce agile', 'ont le pouce agile'], egal: 'ont le pouce aussi agile', zero: 'Pas une seule touche',
      total: function (s) { return [nb(s), 'touches en tout']; }, moy: 'touches par tablette, en moyenne', couleurs: ['#39406F', '#FFCE44'] },
    2: { ic: '🚪', val: function (v) { return v.sorties || 0; }, dec: 1, unite: '',
      tete: ['s’évade le plus', 's’évadent le plus'], egal: 's’évadent autant', zero: 'Personne ne s’est évadé',
      total: function (s) { return [nb(s), 'sorties de l’appli']; }, moy: 'sorties par tablette, en moyenne', couleurs: ['#39406F', '#F5A590'] },
    3: { ic: '😴', val: function (v) { return (v.inactif || 0) / 60; }, dec: 0, unite: ' min',
      tete: ['savoure en silence', 'savourent en silence'], egal: 'savourent autant', zero: 'Pas un silence',
      total: function (s) { return [temps(s * 60), 'sans un geste']; }, moy: 'sans un geste par tablette, en moyenne', court: function (x) { return temps(x * 60); }, couleurs: ['#39406F', '#8FE0CB'] },
    4: { ic: '👏', val: function (v, p) { return (reactions().parP || {})[p] || 0; }, dec: 1, unite: '',
      tete: ['réagit le plus', 'réagissent le plus'], egal: 'réagissent autant', zero: 'Pas une réaction',
      total: function (s) { return [nb(s), 'réactions envoyées']; }, moy: 'réactions par tablette, en moyenne', couleurs: ['#39406F', '#F28FB5'] }
  };

  var esc = S.esc;
  /* espaces insécables de la typographie française, apostrophes courbes */
  function typo(s) { return String(s == null ? '' : s).replace(/'/g, '’').replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); }
  function A() { return window.SeanceAmphi || null; }
  function nb(x) { return Math.round(x || 0).toLocaleString('fr-FR'); }
  function duree(s) {
    s = Math.max(0, Math.round(s || 0));
    if (s < 60) return s + ' s';
    var m = Math.round(s / 60);
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60), r = m % 60;
    return h + ' h' + (r ? ' ' + (r < 10 ? '0' : '') + r : '');
  }
  function temps(s) { return s < 36000 ? duree(s) : nb(s / 3600) + ' h'; }
  /* la teinte d'une zone (0 à 1) : on saute le milieu du dégradé, où ni
     le blanc ni le marine ne se lisent bien */
  function teinte(f) { return f <= 0.5 ? 0.04 + 0.76 * f : 0.7 + 0.6 * (f - 0.5); }
  function moyenne(x, M) { return x.toLocaleString('fr-FR', { minimumFractionDigits: M.dec, maximumFractionDigits: M.dec }); }

  /* ---------------- lecture et agrégats ---------------- */
  function valide(v) { return v && typeof v === 'object' && typeof v.total === 'number'; }
  /* { p: le dernier résumé de la tablette p } */
  function lire(ctx) {
    var parP = {}, out = {};
    function ajouter(l) {
      (l || []).forEach(function (r) {
        if (!r || !valide(r.v)) return;
        if (!parP[r.p] || (parP[r.p].t || 0) < (r.t || 0)) parP[r.p] = r;
      });
    }
    try { ajouter(ctx.reponses('resume', 'traces')); } catch (e) { /* rien */ }
    try { ajouter(ctx.reponses('resume')); } catch (e) { /* rien */ }
    Object.keys(parP).forEach(function (p) { out[p] = parP[p].v; });
    return out;
  }
  var memo = null, memoT = 0;   // une mesure le lit tablette par tablette
  function reactions() {
    var R = window.SeanceReactions;
    if (!memo || Date.now() - memoT > 200) { memo = R && R.compte ? R.compte() : { total: 0, emojis: {}, parP: {} }; memoT = Date.now(); }
    return memo;
  }
  function modeDe(ctx, v) { var m = ctx.etat && ctx.etat.mode; return m === 'somme' || m === 'moyenne' ? m : (v === 0 ? 'somme' : 'moyenne'); }
  function basculer(ctx) {
    var v = Math.max(0, Number(ctx.etat && ctx.etat.vue) || 0); if (v >= MORALE) return;
    ctx.poser({ mode: modeDe(ctx, v) === 'somme' ? 'moyenne' : 'somme' });
  }
  function valeurs(parP, f) {
    var o = {};
    Object.keys(parP).forEach(function (p) { o[p] = f(parP[p], p); });
    return o;
  }
  function somme(o) { return Object.keys(o).reduce(function (s, p) { return s + o[p]; }, 0); }
  function titreEtape(id) {
    var d = S.toutesEtapes ? S.toutesEtapes() : (S.deroule || []);
    for (var i = 0; i < d.length; i++) if (d[i].id === id) return d[i].titre || id;
    return '';
  }
  /* l'étape pendant laquelle la salle est le plus sortie */
  function evasion(parP) {
    var n = {}, top = null;
    Object.keys(parP).forEach(function (p) {
      var pe = parP[p].parEtape || {};
      Object.keys(pe).forEach(function (id) { if (titreEtape(id)) n[id] = (n[id] || 0) + ((pe[id] || {}).s || 0); });
    });
    Object.keys(n).forEach(function (id) { if (n[id] > 0 && (!top || n[id] > n[top])) top = id; });
    return top ? titreEtape(top) : '';
  }
  /* qui est en tête, et la phrase qui le dit (jamais une personne : des équipes) */
  function verdict(eq, M) {
    var l = eq.filter(function (e) { return e.moy != null; }), max = -1, tetes = [];
    if (l.length < 2) return { titre: 'Toute la salle', tetes: [] };
    l.forEach(function (e) {
      var a = Number(e.moy.toFixed(M.dec));      // la valeur affichée fait foi
      if (a > max) { max = a; tetes = [e.id]; } else if (a === max) tetes.push(e.id);
    });
    if (max <= 0) return { titre: M.zero, tetes: [] };
    if (tetes.length > 2) return { titre: 'Égalité parfaite', tetes: tetes.length === l.length ? [] : tetes };
    var s = SUJETS[tetes[0]] || ['Une équipe', 0];
    if (tetes.length === 1) return { titre: s[0] + ' ' + M.tete[s[1]], tetes: tetes };
    var s2 = (SUJETS[tetes[1]] || ['une autre', 0])[0];
    return { titre: s[0] + ' et ' + s2.charAt(0).toLowerCase() + s2.slice(1) + ' ' + M.egal, tetes: tetes };
  }

  /* ---------------- les compteurs qui défilent ---------------- */
  function compteur(el, cible, format, reduit) {
    var de = Number(el.getAttribute('data-val')) || 0;
    el.setAttribute('data-val', cible);
    if (reduit || de === cible) { el.textContent = format(cible); return; }
    var t0 = performance.now(), d = 1400;
    function pas(t) {
      if (!el.isConnected) return;
      var k = Math.max(0, Math.min(1, (t - t0) / d)), e = 1 - Math.pow(1 - k, 3);
      el.textContent = format(de + (cible - de) * e);
      if (k < 1 && Number(el.getAttribute('data-val')) === cible) requestAnimationFrame(pas);
    }
    requestAnimationFrame(pas);
  }

  /* ---------------- PROJECTION ---------------- */
  function vueAmphi(v) {
    var M = MESURES[v];
    return '<div class="s-stats-v s-stats-va">' +
      '<div class="s-stats-amphi" data-amphi></div>' +
      '<div class="s-stats-cote">' +
        '<button type="button" class="s-stats-mode" data-mode title="Total ou moyenne (touche M)"><span data-m="somme">Total</span><span data-m="moyenne">Moyenne</span></button>' +
        '<h2 class="s-stats-titre" data-k="titre">' + (M ? '' : 'Pendant ce temps-là, vos tablettes comptaient.') + '</h2>' +
        '<p class="s-stats-gros"><i class="s-stats-ic" aria-hidden="true">' + (M ? M.ic : '⏱️') + '</i><b data-k="total"></b><span data-k="quoi"></span></p>' +
        (M ? '<ul class="s-stats-rangs" data-k="rangs"></ul>' : '') +
        '<p class="s-stats-chute" data-k="chute"></p>' +
        '<p class="s-stats-note" data-k="note"></p>' +
      '</div></div>';
  }
  function vueMorale() {
    var T = TEXTES;
    function liste(l, i0) {
      return '<ul>' + l.map(function (x, i) {
        return '<li style="--i:' + (i + i0) + '"><span aria-hidden="true">' + esc(x[0]) + '</span>' + esc(x[1]) + '</li>';
      }).join('') + '</ul>';
    }
    return '<div class="s-stats-v s-stats-v4"><div class="s-stats-morale">' +
      '<section class="s-stats-sait"><h2>Ce qu’une appli sait de vos élèves</h2>' + liste(T.sait, 0) + '</section>' +
      '<section class="s-stats-garde"><h2>Ce que je m’interdis de garder</h2>' + liste(T.interdit, T.sait.length) + '</section>' +
      '</div><p class="s-stats-fin">' + esc(T.chute) + '</p></div>';
  }
  function objectif() {
    return window.SEANCE_OBJECTIF || { titre: 'L’objectif du jour', phrase: '', points: [], fin: 'Alors, cette idée ?' };
  }
  function vueObjectif() {
    var O = objectif(), pts = O.points || [];
    return '<div class="s-stats-v s-stats-v5">' +
      '<p class="s-stats-sur">' + esc(O.titre) + '</p>' +
      '<h2 class="s-stats-phrase">' + esc(O.phrase) + '</h2>' +
      '<ul class="s-stats-points">' + pts.map(function (p, i) {
        return '<li style="--i:' + i + '"' + (i === pts.length - 1 ? ' class="s-stats-ici"' : '') + '><span aria-hidden="true">' + esc(p.icone) + '</span>' + esc(p.texte) + '</li>';
      }).join('') + '</ul>' +
      '<div class="s-stats-appel"><span class="s-stats-ampoule" aria-hidden="true">💡</span>' +
        '<div><p class="s-stats-fin2">' + esc(O.fin) + '</p><p>' + esc(TEXTES.invitation) + '</p><p class="s-stats-deja" data-k="deja"></p></div></div></div>';
  }
  /* combien de fiches d'idées sont arrivées : le nombre seul, leur contenu
     n'atteint jamais la projection (étape retours : les idées simulées) */
  function preferee() {
    var e = reactions().emojis, top = '';
    Object.keys(e).forEach(function (x) { if (!top || e[x] > e[top]) top = x; });
    return top ? top + ' (' + nb(e[top]) + ')' : '';
  }
  function nbFiches() {
    return S.reponses('idees', 'fiche').length + S.reponses('retours', 'idee').length;
  }

  function toucheM(ctx) {
    function f(e) {
      if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || !/^m$/i.test(e.key) || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '')) return;
      e.preventDefault(); basculer(ctx);
    }
    document.addEventListener('keydown', f);
    return function () { document.removeEventListener('keydown', f); };
  }

  function projeter(el, ctx) {
    el.classList.add('s-stats-proj');
    var reduit = !!ctx.reduireMouvement, affichee = -1, amphi = null;
    function k(c) { return el.querySelector('[data-k="' + c + '"]'); }
    function texte(c, t) { t = typo(t); var e = k(c); if (e && e.textContent !== t) e.textContent = t; }
    function vue() { var v = Number(ctx.etat && ctx.etat.vue) || 0; return Math.max(0, Math.min(VUES - 1, v)); }

    function cercler(ids) {
      if (!A()) return;
      var g = el.querySelectorAll('.s-amphi > g');
      A().equipes.forEach(function (e, i) { if (g[i]) g[i].classList.toggle('s-stats-tete', ids.indexOf(e.id) >= 0); });
    }
    function majTemps(parP, n, somm) {
      var t = valeurs(parP, function (v) { return v.total; }), s = somme(t), jours = Math.round(s / 86400), d = {};
      compteur(k('total'), somm ? s : s / n, temps, reduit);
      texte('quoi', somm ? 'passées ici, ensemble' : 'passées ici par tablette, en moyenne');
      texte('chute', somm && jours >= 2 ? 'Environ ' + jours + ' jours et ' + jours + ' nuits.' : '');
      texte('note', n ? nb(n) + (n > 1 ? ' tablettes, aucun nom.' : ' tablette, aucun nom.') : '');
      if (!amphi) return;
      A().parEquipe(t).forEach(function (e) { d[e.id] = e.moy == null ? { force: 0 } : { texte: somm ? temps(e.somme) : Math.round(e.moy / 60) + ' min', sous: e.n + ' tablettes', force: 1 }; });
      amphi.maj({ equipes: d });
    }
    function majMesure(v, parP, n, somm) {
      var M = MESURES[v], cle = somm ? 'somme' : 'moy', val = valeurs(parP, M.val), eq = A() ? A().parEquipe(val) : [];
      /* sous le seuil, une équipe ou une zone n'a ni moyenne ni somme */
      function de(e) { return e.moy == null ? null : e[cle]; }
      function ecrit(x) { return somm ? (v === 3 ? temps(x * 60) : nb(x)) : moyenne(x, M); }
      var d = verdict(eq, M), tot = somme(val), tetes = somm ? [] : d.tetes;
      texte('titre', somm ? TEXTES.titres[v] : d.titre);
      compteur(k('total'), somm ? tot : tot / n, function (x) { return somm ? M.total(x)[0] : M.court ? M.court(x) : moyenne(x, M); }, reduit);
      texte('quoi', somm ? M.total(tot)[1] : M.moy);
      /* les équipes, de la plus haute à la plus basse */
      var l = eq.slice().sort(function (a, b) { return (b.moy == null ? -1 : de(b)) - (a.moy == null ? -1 : de(a)); });
      var max = l.reduce(function (m, e) { return Math.max(m, de(e) || 0); }, 0) || 1;
      var compare = l.some(function (e) { return e.moy != null; });
      k('rangs').innerHTML = !compare ? '' : l.map(function (e) {
        return '<li class="' + (tetes.indexOf(e.id) >= 0 ? 's-stats-un' : '') + '"><span>' + esc(e.nom) + '</span>' +
          '<i><u style="width:' + (e.moy == null ? 0 : 100 * de(e) / max).toFixed(1) + '%;background:' + M.couleurs[1] + '"></u></i>' +
          '<b>' + (e.moy == null ? '–' : ecrit(de(e)) + (somm ? '' : M.unite)) + '</b></li>';
      }).join('');
      var ev = v === 2 ? evasion(parP) : '', top = v === 4 ? preferee() : '';
      texte('chute', v === 2 && ev ? 'Surtout pendant « ' + ev + ' ».' : v === 3 ? 'Pour une appli, m’écouter, c’est être « inactif ».' : top ? 'La préférée : ' + top : '');
      if (!amphi) return;
      var z = A().parZone(val), zones = {}, bas = Infinity, haut = -Infinity, muettes = false;
      Object.keys(z).forEach(function (c) {
        if (z[c].moy == null) { muettes = true; return; }
        bas = Math.min(bas, de(z[c])); haut = Math.max(haut, de(z[c]));
      });
      Object.keys(z).forEach(function (c) {
        if (z[c].moy == null) return;
        zones[c] = { texte: ecrit(de(z[c])), force: teinte(haut > bas ? (de(z[c]) - bas) / (haut - bas) : 0) };
      });
      var f = eq.filter(function (e) { return e.id === 'furtifs'; })[0];
      amphi.maj({ zones: zones, couleurs: M.couleurs,
        equipes: { furtifs: f && f.moy != null ? { texte: ecrit(de(f)) } : {} } });
      cercler(tetes);
      texte('note', (somm ? 'Les équipes n’ont pas toutes la même taille. ' : '') + (muettes ? 'Case muette : moins de ' + A().SEUIL_ZONE + ' tablettes.' : ''));
    }
    function maj() {
      var v = vue();
      if (v !== affichee) {
        affichee = v; amphi = null;
        el.innerHTML = (v === MORALE ? vueMorale() : v === OBJECTIF ? vueObjectif() : vueAmphi(v)) +
          '<p class="s-stats-attente" hidden>En attente des tablettes<span class="s-points" aria-hidden="true"><i></i><i></i><i></i></span></p>' +
          '<ol class="s-stats-pas" aria-hidden="true">' + TEXTES.titres.map(function (t, i) { return '<li class="' + (i === v ? 'ici' : '') + '"></li>'; }).join('') + '</ol>';
        var h = el.querySelector('[data-amphi]');
        if (h && A()) amphi = A().dessiner(h, { mode: v === 0 ? 'equipes' : 'zones', label: 'L’amphi, écran en bas : ' + TEXTES.titres[v].toLowerCase() });
      }
      var parP = lire(ctx), n = Object.keys(parP).length;
      var vide = n === 0 && v < MORALE;
      el.querySelector('.s-stats-attente').hidden = !vide;
      var cote = el.querySelector('.s-stats-cote'); if (cote) cote.classList.toggle('s-stats-vide', vide);
      if (v === OBJECTIF) { var c = nbFiches(); texte('deja', c >= 3 ? nb(c) + ' collègues ont déjà écrit la leur.' : ''); }
      else if (v < MORALE) {
        var somm = modeDe(ctx, v) === 'somme';
        [].forEach.call(el.querySelectorAll('[data-m]'), function (x) { x.classList.toggle('ici', (x.getAttribute('data-m') === 'somme') === somm); });
        if (!vide && v === 0) majTemps(parP, n, somm);
        else if (!vide) majMesure(v, parP, n, somm);
      }
    }
    maj();
    ctx.surChangement(maj);
    if (typeof ctx.surEtat === 'function') ctx.surEtat(maj);
    function clic(e) { if (e.target.closest('[data-mode]')) basculer(ctx); }
    el.addEventListener('click', clic);
    var fin = toucheM(ctx);
    return function () { el.classList.remove('s-stats-proj'); el.removeEventListener('click', clic); fin(); };
  }

  /* ---------------- TABLETTE : « Vos chiffres » ---------------- */
  function participer(el, ctx) {
    /* page ouverte directement ici (arrivée tardive, rechargement) : les
       compteurs et « Mon idée » ne sont prêts qu'une fois la page lue */
    if (document.readyState === 'loading') {
      var fin = null, parti = false;
      document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { if (!parti) fin = tablette(el, ctx); }, 0); });
      return function () { parti = true; if (fin) fin(); };
    }
    return tablette(el, ctx);
  }
  function tablette(el, ctx) {
    var T = window.SeanceTraces, I = window.SeanceIdees, O = objectif();
    var chiffres = T && typeof T.resume === 'function';
    el.innerHTML = '<div class="s-stats-tab">' +
      (chiffres ? '<section class="s-stats-tab-ch"><h2 class="s-stats-tab-titre">Vos chiffres</h2>' +
      '<p class="s-stats-tab-sous">Ceux de cette tablette, en direct.</p>' +
      '<ul class="s-stats-tab-tuiles">' +
        '<li class="s-stats-t-vert"><span aria-hidden="true">⏱️</span><b data-k="total"></b><span>passées ici</span></li>' +
        '<li class="s-stats-t-vert"><span aria-hidden="true">✋</span><b data-k="actif"></b><span>actif</span></li>' +
        '<li class="s-stats-t-gris"><span aria-hidden="true">😴</span><b data-k="inactif"></b><span>inactif, sans un geste</span></li>' +
        '<li class="s-stats-t-rouge"><span aria-hidden="true">🚪</span><b data-k="sorties"></b><span data-k="dehors"></span></li>' +
        '<li class="s-stats-t-jaune"><span aria-hidden="true">👆</span><b data-k="touches"></b><span>touches</span></li>' +
        '<li class="s-stats-t-saumon"><span aria-hidden="true">✍️</span><b data-k="reponses"></b><span data-k="etapes"></span></li>' +
      '</ul>' +
      '<p class="s-stats-tab-pied"><span aria-hidden="true">🙈</span> Sans votre nom. L’écran ne montre que des groupes.</p></section>' : '') +
      (I && I.bouton ? '<section class="s-stats-tab-idee"><p class="s-stats-tab-phrase">' + esc(O.phrase) + '</p><h2>' + esc(O.fin) + '</h2>' + I.bouton('J’écris mon idée') + '</section>' : '') +
      '</div>';
    function k(c) { return el.querySelector('[data-k="' + c + '"]'); }
    function maj() {
      /* à la dernière vue de l'écran, l'idée passe devant */
      el.firstChild.classList.toggle('s-stats-tab-fin', Number(ctx.etat && ctx.etat.vue) === OBJECTIF);
      if (!chiffres) return;
      var r = T.resume();
      k('total').textContent = duree(r.total);
      k('actif').textContent = duree(r.actif);
      k('inactif').textContent = duree(r.inactif);
      k('sorties').textContent = nb(r.sorties) + (r.sorties > 1 ? ' sorties' : ' sortie');
      k('dehors').textContent = r.sorties ? duree(r.cache) + ' hors de l’appli' : 'jamais quitté la page';
      k('touches').textContent = nb(r.touches);
      k('reponses').textContent = nb(r.reponses);
      var ne = (r.etapes || []).length;
      k('etapes').textContent = (r.reponses > 1 ? 'réponses' : 'réponse') + ', ' + ne + (ne > 1 ? ' étapes' : ' étape');
    }
    maj();
    var t = setInterval(maj, 1000);
    if (typeof ctx.surEtat === 'function') ctx.surEtat(maj);
    return function () { clearInterval(t); };
  }

  /* ---------------- CONDUCTEUR ---------------- */
  function conducteur(el, ctx) {
    function rendre() {
      var v = Number(ctx.etat && ctx.etat.vue) || 0, n = Object.keys(lire(ctx)).length;
      el.innerHTML = '<div class="s-stats-cond">' +
        '<p><b>' + n + '</b> tablette' + (n > 1 ? 's' : '') + ' comptée' + (n > 1 ? 's' : '') + '</p>' +
        '<div class="s-stats-cond-choix">' + TEXTES.titres.map(function (t, i) {
          return '<button type="button" data-vue="' + i + '" aria-pressed="' + (i === v) + '">' + (i + 1) + ' · ' + esc(t) + '</button>';
        }).join('') + '</div>' +
        (v < MORALE ? '<p>' + [['somme', 'Total'], ['moyenne', 'Moyenne']].map(function (x) { return '<button type="button" data-mode="' + x[0] + '" aria-pressed="' + (modeDe(ctx, v) === x[0]) + '">' + x[1] + '</button>'; }).join(' ') + ' (touche M)</p>' : '') + '</div>';
    }
    rendre();
    el.onclick = function (e) {
      var m = e.target.closest('[data-mode]'); if (m) { ctx.poser({ mode: m.getAttribute('data-mode') }); rendre(); return; }
      var b = e.target.closest('[data-vue]'); if (!b) return;
      ctx.poser({ vue: Number(b.getAttribute('data-vue')) });
      rendre();
    };
    ctx.surChangement(rendre);
    if (typeof ctx.surEtat === 'function') ctx.surEtat(rendre);
    return ctx.vueProjetee ? null : toucheM(ctx);
  }

  /* ---------------- SIMULATION : des traces plausibles ---------------- */
  /* chaque équipe a son caractère, pour que l'amphi raconte quelque chose */
  var CARACTERES = {
    gauche: { s: 0.9, t: 0.9, i: 1.25 }, devant: { s: 0.4, t: 1.5, i: 0.8 }, milieu: { s: 0.9, t: 1.05, i: 1 },
    fond: { s: 1.9, t: 0.8, i: 1 }, droite: { s: 1.1, t: 1, i: 0.95 }, furtifs: { s: 1.3, t: 0.7, i: 1.1 }
  };
  function simuler(p) {
    var r = p.alea, d = S.deroule || [], i, j;
    var c = (A() && CARACTERES[A().equipeDeP(p.id)]) || { s: 1, t: 1, i: 1 };
    var prevu = 0; d.forEach(function (e) { prevu += Number(e.duree) || 0; });
    var total = Math.round((prevu || 69) * 60 - r() * r() * 12 * 60);
    var ailleurs = r() < 0.75 ? Math.round(700 + r() * 700) : Math.round(150 + r() * 400);
    var sorties = r() < 0.3 / c.s ? 0 : Math.max(1, Math.round((1 + r() * r() * 7) * c.s));
    var cache = 0;
    for (i = 0; i < sorties; i++) cache += 20 + Math.round(r() * r() * 260);
    var reste = Math.max(600, total - ailleurs - cache);
    var inactif = Math.round(reste * Math.min(0.9, (0.55 + r() * 0.2) * c.i));
    var actif = reste - inactif;
    /* où s'évade-t-on ? surtout pendant qu'on écoute */
    var poids = { accueil: 0.5, meteo: 1, ouverture: 5, mots: 2, atelier: 1, retours: 1.5, suite: 0.5 };
    var candidats = d.filter(function (e) { return poids[e.type] > 0; }), parEtape = {};
    for (i = 0; i < sorties && candidats.length; i++) {
      var tot = 0; candidats.forEach(function (e) { tot += poids[e.type]; });
      var x = r() * tot, choisie = candidats[0];
      for (j = 0; j < candidats.length; j++) { x -= poids[candidats[j].type]; if (x < 0) { choisie = candidats[j]; break; } }
      var pe = parEtape[choisie.id] || (parEtape[choisie.id] = { c: 0, s: 0 });
      pe.s++; pe.c += Math.round(cache / sorties);
    }
    var v = {
      v: 1, total: total, actif: actif, inactif: inactif, cache: cache, ailleurs: ailleurs,
      sorties: sorties, prevues: ailleurs > 400 ? 1 + Math.floor(r() * 4) : 0,
      plusLongue: cache ? Math.round(cache * (0.35 + r() * 0.6)) : 0,
      touches: Math.round((60 + r() * 120) * c.t),
      frappes: r() < 0.55 ? Math.round(r() * 40) : Math.round(60 + r() * 400),
      reponses: 6 + Math.floor(r() * 12),
      etapes: d.filter(function (e) { return /^(meteo|mots|balade|atelier|suite)$/.test(e.type) && r() < 0.85; }).map(function (e) { return e.id; }),
      vues: d.map(function (e) { return e.id; }), parEtape: parEtape
    };
    return [['resume', v, Math.round(200 + r() * 2600)]];
  }

  S.enregistrer('stats', {
    qrCoin: false,
    projeter: projeter,
    participer: participer,
    conducteur: conducteur,
    avancer: function (ctx) {
      var v = Number(ctx.etat && ctx.etat.vue) || 0;
      if (v < VUES - 1) { ctx.poser({ vue: v + 1 }); return true; }
      return false;
    },
    reculer: function (ctx) {
      var v = Number(ctx.etat && ctx.etat.vue) || 0;
      if (v > 0) { ctx.poser({ vue: v - 1 }); return true; }
      return false;
    },
    simuler: simuler
  });
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* etapes/avis.js */
try {
/* ============================================================
 *  etapes/avis.js — « Votre avis » : le retour sur la séance, en bonus,
 *  après « Une dernière chose… » (demande de Loïc, 16/12/2026).
 *
 *  TABLETTE : quatre questions en touches rapides, puis « Autre remarque ».
 *  PROJECTION : l'invitation et le nombre d'avis reçus, rien d'autre.
 *  CONDUCTEUR et TÉLÉPHONE : les totaux, les moments aimés, les remarques ;
 *    l'export CSV sur le conducteur.
 *  RÉPONSES : 'note' et 'rythme' (un id), 'utile' et 'maintenant' (des
 *    listes d'id), 'remarque' (un texte). Sans nom.
 *  Questions et choix : QUESTIONS, ci-dessous. Les id servent de clés : ne
 *  pas les changer après la séance.
 * ============================================================ */
(function () {
  'use strict';
  if (!window.Seance || !window.Seance.enregistrer) return;
  var S = window.Seance, esc = S.esc, R = window.SeanceReactions;
  var QUESTIONS = [
    { id: 'note', titre: 'Cette séance, pour vous ?', un: true, choix: [
      ['ennui', '😴', 'Ennuyeuse'], ['bof', '😐', 'Bof'], ['bien', '🙂', 'Bien'], ['tres', '😃', 'Très bien'], ['super', '🤩', 'Géniale']] },
    { id: 'rythme', titre: 'Le rythme ?', un: true, choix: [
      ['lent', '🐢', 'Trop lent'], ['juste', '👌', 'Juste bien'], ['rapide', '🐇', 'Trop rapide']] },
    { id: 'utile', titre: 'Le plus utile ?', choix: [
      ['produis', '🛠️', 'Comment je produis'], ['quiz', '🎯', 'Le quiz'], ['mots', '🗂️', 'Les mots de l’IA'],
      ['balade', '🧭', 'La balade'], ['essais', '🧪', 'Les essais'], ['echanges', '💬', 'Les échanges']] },
    { id: 'maintenant', titre: 'Et maintenant ?', choix: [
      ['essaie', '🚀', 'J’essaie bientôt'], ['atelier', '🤝', 'Je veux un atelier'], ['doute', '🤔', 'J’ai encore des doutes'], ['non', '🙅', 'Pas pour moi']] }
  ];
  function compter(ctx) {
    var c = {}, qui = {}, n = 0;
    QUESTIONS.forEach(function (q) {
      c[q.id] = {};
      ctx.reponses(q.id).forEach(function (r) {
        var l = q.un ? [r.v] : (Array.isArray(r.v) ? r.v : []), vu = false;
        l.forEach(function (id) { if (q.choix.some(function (x) { return x[0] === id; })) { c[q.id][id] = (c[q.id][id] || 0) + 1; vu = true; } });
        if (vu && !qui[r.p]) { qui[r.p] = 1; n++; }
      });
    });
    return { c: c, n: n };
  }

  /* en fin de séance, une fois : ce que l'IA a fait, ce que Loïc a fait (demande du 17/12) */
  var MENTION = '<p class="s-monavis-ia"><b>Une création assistée par IA : Claude Opus 5.5.</b> Je lui confie le code, la mise en page, les recherches. Les idées, les choix et la relecture sont de moi.</p>';

  function projeter(el, ctx) {
    el.classList.add('s-monavis');
    el.innerHTML = '<div class="s-monavis-scene s-monavis-v0"><p class="s-monavis-ic" aria-hidden="true">🙏</p><h2>Votre avis, en une minute</h2><p class="s-monavis-sous">Sur votre tablette, sans votre nom. Vous pouvez tout dire.</p><p class="s-monavis-n"><b data-n>0</b> <span data-l>avis reçu</span></p>' + MENTION + '</div>';
    function maj() {
      var n = compter(ctx).n;
      el.querySelector('[data-n]').textContent = n;
      el.querySelector('[data-l]').textContent = 'avis reçu' + (n > 1 ? 's' : '');
    }
    maj(); ctx.surChangement(maj); ctx.surEtat(maj);
  }

  function participer(el, ctx) {
    var rep = {};
    QUESTIONS.forEach(function (q) { var v = ctx.maReponse(q.id); rep[q.id] = q.un ? (v ? [v] : []) : (Array.isArray(v) ? v.slice() : []); });
    el.innerHTML = '<div class="s-monavis-tab"><h1>Votre avis</h1><p class="s-monavis-tab-sous" role="status" data-statut></p>' + QUESTIONS.map(function (q) {
      return '<fieldset class="s-monavis-q-' + q.id + '"><legend>' + esc(q.titre) + (q.un ? '' : ' <small>plusieurs choix</small>') + '</legend><div>' + q.choix.map(function (c) {
        return '<button type="button" data-q="' + q.id + '" data-c="' + c[0] + '" aria-pressed="' + (rep[q.id].indexOf(c[0]) >= 0) + '"><span aria-hidden="true">' + c[1] + '</span><b>' + esc(c[2]) + '</b></button>';
      }).join('') + '</div></fieldset>';
    }).join('') + (R ? R.champ(ctx, 'remarque', 'Autre remarque', 'Ce qui a marché, ce qui est à peaufiner, ce qui manque…') : '') + MENTION + '</div>';
    var st = el.querySelector('[data-statut]');
    function dire() { st.textContent = QUESTIONS.some(function (q) { return rep[q.id].length; }) ? 'C’est noté ✓ Merci !' : 'Sans votre nom. Je lis tout.'; }
    dire();
    if (R) R.lierChamps(el, ctx);
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-q]'); if (!b) return;
      var q = QUESTIONS.filter(function (x) { return x.id === b.getAttribute('data-q'); })[0], c = b.getAttribute('data-c'), l = rep[q.id], i = l.indexOf(c);
      if (q.un) l = rep[q.id] = i >= 0 ? [] : [c]; else if (i >= 0) l.splice(i, 1); else l.push(c);
      [].forEach.call(el.querySelectorAll('[data-q="' + q.id + '"]'), function (x) { x.setAttribute('aria-pressed', String(l.indexOf(x.getAttribute('data-c')) >= 0)); });
      ctx.repondre(q.id, q.un ? (l[0] || null) : l.slice());
      dire();
    });
  }

  function conducteur(el, ctx) {
    function maj() {
      var x = compter(ctx), l = R ? R.remarques(ctx, ['remarque']) : [];
      el.innerHTML = '<div class="s-monavis-cond"><p><b>' + x.n + '</b> avis. L’écran n’en montre que le nombre.</p>' +
        '<div data-detail><ul class="s-monavis-c-liste">' + QUESTIONS.map(function (q) {
          return '<li><b>' + esc(q.titre) + '</b> ' + q.choix.map(function (c) { return '<span>' + c[1] + ' ' + esc(c[2]) + ' <b>' + (x.c[q.id][c[0]] || 0) + '</b></span>'; }).join('') + '</li>';
        }).join('') + '</ul>' + (R && R.htmlMoments ? R.htmlMoments() : '') + (R ? R.htmlRemarques(l) : '') + '</div>' +
        (ctx.vueProjetee ? '' : '<p><button type="button" data-csv>Exporter les avis en CSV</button></p>') + '</div>';
    }
    function csv() {
      var parP = {}, num = 0;
      QUESTIONS.map(function (q) { return q.id; }).concat('remarque').forEach(function (cle) {
        ctx.reponses(cle).forEach(function (r) { (parP[r.p] || (parP[r.p] = { n: ++num }))[cle] = r.v; });
      });
      function nom(q, v) { return (Array.isArray(v) ? v : v ? [v] : []).map(function (id) { var c = q.choix.filter(function (x) { return x[0] === id; })[0]; return c ? c[2] : id; }).join(' | '); }
      R.telecharger('avis-' + S.salle, [['avis'].concat(QUESTIONS.map(function (q) { return q.titre; }), 'remarque')].concat(Object.keys(parP).map(function (p) {
        var o = parP[p]; return [o.n].concat(QUESTIONS.map(function (q) { return nom(q, o[q.id]); }), o.remarque || '');
      })));
    }
    maj();
    el.onclick = function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-csv')) csv();
    };
    ctx.surChangement(maj); ctx.surEtat(maj);
  }

  var MOTS = ['Plus de temps pour essayer, s’il vous plaît.', 'Merci, ça donne envie.', 'J’aurais aimé un exemple en langues.', 'Un peu rapide au début.'];
  S.enregistrer('avis', {
    qrCoin: false,
    projeter: projeter, participer: participer, conducteur: conducteur,
    simuler: function (p) {
      if (p.alea() > 0.72) return [];
      var t = 1500 + p.alea() * 15000, n = p.alea(), r = p.alea();
      var out = [['note', n < 0.04 ? 'ennui' : n < 0.12 ? 'bof' : n < 0.4 ? 'bien' : n < 0.8 ? 'tres' : 'super', t],
        ['rythme', r < 0.08 ? 'lent' : r < 0.7 ? 'juste' : 'rapide', t + 1500]];
      out.push(['utile', QUESTIONS[2].choix.filter(function (c, i) { return p.alea() < [0.45, 0.4, 0.3, 0.5, 0.35, 0.25][i]; }).map(function (c) { return c[0]; }), t + 3000]);
      out.push(['maintenant', QUESTIONS[3].choix.filter(function (c, i) { return p.alea() < [0.5, 0.35, 0.3, 0.06][i]; }).map(function (c) { return c[0]; }), t + 4500]);
      if (p.alea() < 0.08) out.push(['remarque', MOTS[Math.floor(p.alea() * MOTS.length)], t + 7000]);
      return out;
    },
    decrire: function () { return 'Votre avis, en une minute, sur votre tablette, sans votre nom.'; }
  });
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* ../assets/quelle-ia.js */
try {
/* Rendu du comparatif « Quelle IA pour quoi ? » (donnees/quelle-ia.js)
 * dans la page quelle-ia.html : FormationQuelleIA.monter(el) pose ce qui
 * compte avant de choisir, les besoins, les cartes des outils, l'avis de
 * Loïc, les règles et les sources. */
(function (global) {
  'use strict';
  function D() { return global.FORMATION_QUELLE_IA || { besoins: [], outils: [], regles: { liste: [] }, sources: [] }; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ligne(icone, titre, texte) {
    return texte ? '<li><span aria-hidden="true">' + icone + '</span><div><b>' + titre + '</b> ' + esc(texte) + '</div></li>' : '';
  }
  function carte(o) {
    return '<details class="q-outil" id="q-' + esc(o.id) + '">' +
      '<summary><span class="q-icone" aria-hidden="true">' + esc(o.icone) + '</span>' +
        '<span class="q-noms"><b>' + esc(o.nom) + (o.devenu ? ' <i>devenu ' + esc(o.devenu) + '</i>' : '') + '</b><span>' + esc(o.moi) + '</span></span>' +
        '<span class="q-plus" aria-hidden="true">+</span></summary>' +
      '<ul class="q-faits">' +
        ligne('👍', 'Son point fort :', o.fort) + ligne('👎', 'Sa limite :', o.limite) +
        ligne('🎂', 'Âge :', o.age) + ligne('⚙️', 'Vos échanges :', o.entrainement) + ligne('🏢', 'Société :', o.societe) +
      '</ul></details>';
  }
  function intro(x) {
    if (!x) return '';
    return '<section class="q-intro"><p class="q-intro-phrase">' + esc(x.phrase) + '</p><ul>' + x.points.map(function (p) {
      return '<li><span aria-hidden="true">' + esc(p.icone) + '</span><div><b>' + esc(p.titre) + '</b>' + esc(p.texte) + '</div></li>';
    }).join('') + '</ul></section>';
  }
  function liste(l) { return '<ul>' + l.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>'; }
  function monter(el) {
    var d = D();
    el.innerHTML = '<div class="q-page">' + intro(d.intro) +
      '<h2 class="q-h">Un besoin, un outil</h2>' +
      '<ul class="q-besoins">' + d.besoins.map(function (b) {
        var corps = '<span class="q-icone" aria-hidden="true">' + esc(b.icone) + '</span><span><i>' + esc(b.besoin) + '</i><b>' + esc(b.outil) + '</b></span>';
        return '<li>' + (b.id ? '<button type="button" data-outil="' + esc(b.id) + '">' + corps + '</button>' : '<div class="q-aucune">' + corps + '</div>') + '</li>';
      }).join('') + '</ul>' +
      avis(d.avis) +
      '<h2 class="q-h">Chaque outil en bref</h2><div class="q-outils">' + d.outils.map(carte).join('') + '</div>' +
      '<section class="q-regles"><h2>' + esc(d.regles.titre) + '</h2><ul>' + d.regles.liste.map(function (r) {
        return '<li><span aria-hidden="true">' + esc(r.icone) + '</span> ' + esc(r.texte) + '</li>';
      }).join('') + '</ul><p>' + esc(d.regles.source) + '</p></section>' +
      '<details class="q-sources"><summary>Les sources, lues le ' + esc(d.lu) + '</summary><ul>' + d.sources.map(function (s) {
        return '<li><a href="' + esc(s.u) + '"' + (/^https?:/.test(s.u) ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + esc(s.t) + '</a></li>';
      }).join('') + '</ul></details>' +
    '</div>';
    function clic(e) {
      var b = e.target.closest ? e.target.closest('[data-outil]') : null;
      if (!b) return;
      var c = el.querySelector('#q-' + b.getAttribute('data-outil'));
      if (!c) return;
      c.open = true;
      c.scrollIntoView({ block: 'start', behavior: global.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      c.querySelector('summary').focus({ preventScroll: true });
    }
    el.addEventListener('click', clic);
    return function () { el.removeEventListener('click', clic); };
  }
  function avis(a) {
    if (!a) return '';
    return '<section class="q-avis"><h2>' + esc(a.titre) + '</h2><div>' +
      '<div class="q-moi"><h3><span aria-hidden="true">👍</span> ' + esc(a.moiTitre) + '</h3>' + liste(a.moi) + '</div>' +
      '<div class="q-reserves"><h3><span aria-hidden="true">👎</span> ' + esc(a.reservesTitre) + '</h3>' + liste(a.reserves) + '</div>' +
      '</div><p>' + esc(a.chute) + '</p></section>';
  }
  global.FormationQuelleIA = { donnees: D, monter: monter, esc: esc };
})(window);

} catch (e) { setTimeout(function () { throw e; }); }
/* etapes/comparer.js */
try {
/* « Quelle IA pour quoi ? », à l'écran pendant la balade.
 * Contenu : ../donnees/quelle-ia.js (celui de la page quelle-ia.html).
 * Trois écrans que le conducteur ouvre à la demande depuis la balade
 * (etapes/balade.js) : un besoin, un outil ; pourquoi lui utilise Claude ;
 * les règles avant de commencer.
 *   window.SeanceQuelleIA = { noms: [...], ecran(i) → HTML } */
(function () {
  'use strict';
  if (!window.FormationQuelleIA) return;
  var Q = window.FormationQuelleIA, esc = Q.esc;
  function ecran(i) {
    var d = Q.donnees();
    if (!i) {
      return '<h2 class="s-cmp-titre">' + esc(d.titre) + '</h2><ul class="s-cmp-besoins">' + d.besoins.map(function (b, j) {
        return '<li class="' + (b.id ? '' : 's-cmp-non') + '" style="--j:' + j + '"><span class="s-cmp-icone" aria-hidden="true">' + esc(b.icone) + '</span>' +
          '<div><i>' + esc(b.besoin) + '</i><b>' + esc(b.outil) + '</b><span>' + esc(b.sous) + '</span></div></li>';
      }).join('') + '</ul>';
    }
    if (i === 1) {
      var a = d.avis;
      function lignes(l, k) { return l.map(function (m, j) { return '<p style="--j:' + (k + j) + '">' + esc(m) + '</p>'; }).join(''); }
      return '<h2 class="s-cmp-titre">' + esc(a.titre) + '</h2><div class="s-cmp-avis">' +
        '<section class="s-cmp-moi"><h3><span aria-hidden="true">👍</span> ' + esc(a.moiTitre) + '</h3>' + lignes(a.moi, 0) + '</section>' +
        '<section class="s-cmp-moi s-cmp-reserves"><h3><span aria-hidden="true">👎</span> ' + esc(a.reservesTitre) + '</h3>' + lignes(a.reserves, 3) + '</section></div>' +
        '<p class="s-cmp-chute">' + esc(d.intro.phrase) + '</p>';
    }
    return '<h2 class="s-cmp-titre">' + esc(d.regles.titre) + '</h2><ol class="s-cmp-regles">' + d.regles.liste.map(function (r, j) {
      return '<li style="--j:' + j + '"><span aria-hidden="true">' + esc(r.icone) + '</span>' + esc(r.texte) + '</li>';
    }).join('') + '</ol><p class="s-cmp-petit">' + esc(d.regles.source) + '</p>';
  }

  window.SeanceQuelleIA = {
    noms: ['Un besoin, un outil', 'Pourquoi Claude', 'Avant de commencer'],
    ecran: function (i) { return '<div class="s-cmp"><div class="s-cmp-scene">' + ecran(i) + '</div></div>'; }
  };
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* etapes/retours.js */
try {
/* ============================================================
 *  etapes/retours.js — « On en parle » : le résumé de la balade, pour
 *  lancer la discussion.
 *
 *  PROJECTION (→ avance, ← recule ; ctx.etat.vue = l'id de la vue) :
 *    coeurs     les fiches les plus aimées (♥ de la balade) ;
 *    equipes    la préférée de chaque équipe, dans l'amphi ;
 *    inspire    ce qui a inspiré (cases du formulaire d'idées) ;
 *    non        les fiches qui ont reçu des 👎 dans la balade, À LA DEMANDE
 *               de Loïc (bouton du conducteur, touche du téléphone) : jamais
 *               dans la suite des → ; de là, → mène aux questions ;
 *    questions  « Vos questions ».
 *  Une vue sans données est sautée ; « Vos questions » reste toujours.
 *  Par-dessus, si Loïc l'a décidé : une idée reçue, sans nom ni équipe
 *  (ctx.etat.idee = { texte }) ; rien par défaut, → la retire, et elle ne
 *  revient pas quand on repasse par l'étape (enQuittant). Seules les fiches
 *  dont l'auteur a coché « Vous pouvez la montrer à l'écran, sans mon nom »
 *  sont proposées.
 *
 *  D'où viennent les données
 *    - les ♥ : réponse 'coeurs' de l'étape de type « balade » (listes de
 *      numéros de fiches, aussi envoyées par ../assets/seance-pont.js) ;
 *      titres et icônes lus dans ../donnees/fiches.js au moment de
 *      l'affichage ; un numéro inconnu est ignoré ;
 *    - le formulaire est PRIVÉ : la projection ne le reçoit pas. Le
 *      conducteur ne publie que des totaux (ctx.etat.inspire), à partir
 *      de SEUIL fiches, et le texte qu'il a relu ;
 *    - simulation : 'inspire' et 'idee', inventées, dans cette étape.
 *  TABLETTE : « On en parle », ses propres ♥, le formulaire d'idées.
 *  CONDUCTEUR : les vues, puis deux parts : « Questions en attente » (celles
 *  écrites avec « Réagir », assets/reactions.js) et « Montrer une idée »
 *  (les textes sont voilés quand la projection montre la page).
 * ============================================================ */
(function () {
  'use strict';
  if (!window.Seance || !window.Seance.enregistrer) return;
  var S = window.Seance, esc = S.esc;
  var SEUIL = 5, MAX = 220;
  var VUES = ['coeurs', 'equipes', 'inspire', 'questions'];
  var BOUTONS = ['coeurs', 'equipes', 'inspire', 'non', 'questions'];   // 'non' : à la demande
  var TEXTES = {
    noms: { coeurs: 'Les plus aimées', equipes: 'Par équipe', inspire: 'Ce qui a inspiré', non: '👎 Ce qui parle moins', questions: 'Vos questions' },
    non: 'Ce qui vous parle moins',
    nonPied: 'Pourquoi ? Dites-le : c’est utile aussi.',
    coeurs: 'Ce que vous avez aimé',
    equipes: 'À chaque équipe sa préférée',
    inspire: 'Ce qui vous a inspiré',
    questions: 'Vos questions',
    amorces: [['✨', 'Une envie ?'], ['🤔', 'Un doute ?'], ['✋', 'Un désaccord ?']],
    idee: 'Une idée de la salle'
  };

  /* ---------- les fiches, lues une fois ---------- */
  var attente = null;
  function charger(cb) {
    if (window.FORMATION_DONNEES) { cb(); return; }
    if (attente) { attente.push(cb); return; }
    attente = [cb];
    var s = document.createElement('script');
    s.src = '../donnees/fiches.js';
    s.onload = s.onerror = function () { var l = attente; attente = null; l.forEach(function (f) { f(); }); };
    document.head.appendChild(s);
  }
  function fiche(id) {
    var D = window.FORMATION_DONNEES, l = (D && D.fiches) || [];
    for (var i = 0; i < l.length; i++) if (String(l[i].id) === String(id)) return l[i];
    return null;
  }
  function icone(f) {
    var D = window.FORMATION_DONNEES, p = f && f.portes && f.portes[0], l = (D && D.portes) || [];
    for (var i = 0; i < l.length; i++) if (l[i].id === p) return l[i].icone || '♥';
    return '♥';
  }
  /* espaces insécables de la typographie française, apostrophes courbes */
  function typo(s) { return String(s == null ? '' : s).replace(/'/g, '’').replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); }
  function titre(id) { var f = fiche(id); return typo(f ? f.titre : 'Fiche n° ' + id); }

  /* ---------- les ♥ ---------- */
  function idBalade() {
    var d = S.deroule || [];
    for (var i = 0; i < d.length; i++) if (d[i].type === 'balade') return d[i].id;
    return 'balade';
  }
  function propres(l) {
    var vus = {}, charge = !!window.FORMATION_DONNEES;
    return (Array.isArray(l) ? l : []).map(String).filter(function (id) {
      if (vus[id] || (charge && !fiche(id))) return false;
      vus[id] = 1; return true;
    });
  }
  function lesCoeurs(ctx) {
    var c = {}, parP = {}, total = 0, n = 0;
    ctx.reponses('coeurs', idBalade()).forEach(function (r) {
      var l = propres(r.v); if (!l.length) return;
      parP[r.p] = l; n++;
      l.forEach(function (id) { c[id] = (c[id] || 0) + 1; total++; });
    });
    var top = Object.keys(c).sort(function (a, b) { return c[b] - c[a] || (a < b ? -1 : 1); });
    /* ex æquo : le même rang */
    var rang = {};
    top.forEach(function (id) { rang[id] = 1 + top.filter(function (x) { return c[x] > c[id]; }).length; });
    return { c: c, parP: parP, top: top, rang: rang, total: total, n: n };
  }
  /* la fiche préférée de chaque équipe ; à égalité, la moins aimée
     ailleurs (la plus propre à l'équipe) ; rien sous le seuil */
  function parEquipe(co) {
    var Am = window.SeanceAmphi; if (!Am) return [];
    var pl = Am.places(), acc = {};
    Object.keys(co.parP).forEach(function (p) {
      var e = Am.equipeDe(pl[p]), a = acc[e] || (acc[e] = { n: 0, c: {} });
      a.n++; co.parP[p].forEach(function (id) { a.c[id] = (a.c[id] || 0) + 1; });
    });
    return Am.equipes.map(function (e) {
      var a = acc[e.id] || { n: 0, c: {} }, l = Object.keys(a.c).sort(function (x, y) {
        return a.c[y] - a.c[x] || co.c[x] - co.c[y] || (x < y ? -1 : 1);
      });
      var ok = a.n >= Am.SEUIL && l.length && a.c[l[0]] >= 2;
      return { e: e, id: ok ? l[0] : null, nb: ok ? a.c[l[0]] : 0, assez: a.n >= Am.SEUIL };
    });
  }

  /* ---------- les 👎 de la balade (réponses 'f-21' : { n: -1 }), par fiche ---------- */
  function numero(id) {
    var A = window.FORMATION_ALIAS || {}, d = String(id);
    if (!window.FORMATION_DONNEES) return d;
    for (var i = 0; i < 5 && !fiche(d); i++) { var n = A[d] || A[String(+d)]; if (!n) return ''; d = ('0' + n).slice(-2); }
    return fiche(d) ? d : '';
  }
  function lesNon(ctx) {
    var t = (ctx.toutes && ctx.toutes(idBalade())) || {}, c = {};
    Object.keys(t).forEach(function (cle) {
      var m = /^f-(\d{1,2})$/.exec(cle), id = m && numero(m[1]); if (!id) return;
      (t[cle] || []).forEach(function (r) { if (r && r.v && r.v.n === -1) c[id] = (c[id] || 0) + 1; });
    });
    return Object.keys(c).map(function (id) { return { id: id, n: c[id] }; })
      .sort(function (a, b) { return b.n - a.n || (a.id < b.id ? -1 : 1); }).slice(0, 6);
  }

  /* ---------- ce qui a inspiré (des totaux) ---------- */
  function compter(listes) {
    var c = {};
    listes.forEach(function (l) { (Array.isArray(l) ? l : []).forEach(function (id) { c[id] = (c[id] || 0) + 1; }); });
    return c;
  }
  function inspire(ctx) {
    var e = ctx.etat.inspire || {}, c = compter(ctx.reponses('inspire').map(function (r) { return r.v; }));
    Object.keys(e).forEach(function (id) { c[id] = (c[id] || 0) + (Number(e[id]) || 0); });
    var I = window.SeanceIdees;
    return Object.keys(c).map(function (id) {
      var x = I && I.inspiration ? I.inspiration(id) : null;
      return x ? { ic: x.ic, nom: x.court, n: c[id] } : null;
    }).filter(function (x) { return x && x.n > 0; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 6);
  }

  /* ---------- la navigation ---------- */
  function vuesPossibles(ctx) {
    var co = lesCoeurs(ctx);
    return VUES.filter(function (v) {
      if (v === 'coeurs') return co.total > 0;
      if (v === 'equipes') return parEquipe(co).some(function (x) { return x.id; });
      if (v === 'inspire') return inspire(ctx).length > 0;
      return true;
    });
  }
  function vue(ctx) {
    var l = vuesPossibles(ctx), v = ctx.etat.vue;
    if (v === 'non' && lesNon(ctx).length) return v;
    if (l.indexOf(v) >= 0) return v;
    for (var i = Math.max(0, VUES.indexOf(v)); i < VUES.length; i++) if (l.indexOf(VUES[i]) >= 0) return VUES[i];
    return 'questions';
  }
  function bouger(ctx, sens) {
    if (ctx.etat.idee) { ctx.poser({ idee: null }); return true; }
    var l = vuesPossibles(ctx), v = vue(ctx), i;
    if (v === 'non') {                  // montrée à la demande : → les questions, ← la vue d'avant
      ctx.poser({ vue: sens > 0 ? 'questions' : l[Math.max(0, l.indexOf('questions') - 1)] });
      return true;
    }
    i = l.indexOf(v) + sens;
    if (i < 0 || i >= l.length) return false;
    ctx.poser({ vue: l[i] });
    return true;
  }

  /* ======================= PROJECTION ======================= */
  function htmlCoeurs(co) {
    var top = co.top.slice(0, 3), reste = co.top.slice(3, 7);
    return '<h2 class="s-ret-titre">' + esc(TEXTES.coeurs) + '</h2>' +
      '<ol class="s-ret-podium">' + top.map(function (id, i) {
        return '<li class="' + (co.rang[id] === 1 ? 's-ret-un' : '') + '" style="--j:' + i + '"><p class="s-ret-haut"><span class="s-ret-rang">' + co.rang[id] + '</span>' +
          '<span class="s-ret-ic" aria-hidden="true">' + esc(icone(fiche(id))) + '</span><b class="s-ret-n">' + co.c[id] + '<i aria-hidden="true">♥</i></b></p>' +
          '<p class="s-ret-nom">' + esc(titre(id)) + '</p></li>';
      }).join('') + '</ol>' +
      (reste.length ? '<ol class="s-ret-reste">' + reste.map(function (id) {
        return '<li><span class="s-ret-ic" aria-hidden="true">' + esc(icone(fiche(id))) + '</span><span class="s-ret-l">' + esc(titre(id)) + '</span><b>' + co.c[id] + ' ♥</b></li>';
      }).join('') + '</ol>' : '') +
      '<p class="s-ret-pied">' + co.total.toLocaleString('fr-FR') + ' ♥ · ' + co.n + ' tablette' + (co.n > 1 ? 's' : '') + '</p>';
  }
  function htmlEquipes(eq) {
    return '<div class="s-ret-deux"><div class="s-ret-amphi" data-amphi></div><div class="s-ret-cote"><h2 class="s-ret-titre">' + esc(TEXTES.equipes) + '</h2>' +
      '<ul class="s-ret-equipes">' + eq.map(function (x) {
        return '<li><span class="s-ret-puce" style="background:' + x.e.couleur + ';color:' + x.e.encre + '">' + esc(x.e.nom) + '</span>' +
          (x.id ? '<span class="s-ret-l"><span aria-hidden="true">' + esc(icone(fiche(x.id))) + '</span> ' + esc(titre(x.id)) + '</span>'
            : '<span class="s-ret-l s-ret-flou">' + (x.assez ? 'Un peu de tout' : 'Trop peu de ♥') + '</span>') + '</li>';
      }).join('') + '</ul></div></div>';
  }
  function htmlInspire(l) {
    var max = l.length ? l[0].n : 1;
    return '<h2 class="s-ret-titre">' + esc(TEXTES.inspire) + '</h2><ul class="s-ret-barres">' + l.map(function (x, i) {
      return '<li style="--j:' + i + '"><span class="s-ret-ic" aria-hidden="true">' + esc(x.ic) + '</span><span class="s-ret-l">' + esc(x.nom) + '</span>' +
        '<i><u style="width:' + (100 * x.n / max).toFixed(1) + '%"></u></i><b>' + x.n + '</b></li>';
    }).join('') + '</ul>';
  }
  function htmlNon(l) {
    var max = l.length ? l[0].n : 1;
    return '<h2 class="s-ret-titre"><span aria-hidden="true">👎</span> ' + esc(TEXTES.non) + '</h2><ul class="s-ret-barres">' + l.map(function (x, i) {
      return '<li style="--j:' + i + '"><span class="s-ret-ic" aria-hidden="true">' + esc(icone(fiche(x.id))) + '</span><span class="s-ret-l">' + esc(titre(x.id)) + '</span>' +
        '<i><u style="width:' + (100 * x.n / max).toFixed(1) + '%"></u></i><b>' + x.n + '</b></li>';
    }).join('') + '</ul><p class="s-ret-pied">' + esc(TEXTES.nonPied) + '</p>';
  }
  function htmlQuestions() {
    var R = window.SeanceReactions, n = R ? R.enAttente().length : 0;
    return '<div class="s-ret-q"><span class="s-ret-bulle" aria-hidden="true">💬</span><h2>' + esc(TEXTES.questions) + '</h2><ul>' +
      TEXTES.amorces.map(function (a, i) { return '<li style="--j:' + i + '"><span aria-hidden="true">' + a[0] + '</span> ' + esc(a[1]) + '</li>'; }).join('') + '</ul>' +
      '<p class="s-ret-attente">' + (n ? '<b>' + n + '</b> question' + (n > 1 ? 's' : '') + ' écrite' + (n > 1 ? 's' : '') + ' sur vos tablettes' : 'Levez la main, ou touchez « Réagir ».') + '</p></div>';
  }
  function htmlIdee(texte) {
    var t = typo(String(texte).slice(0, MAX));
    return '<div class="s-ret-idee"><p class="s-ret-idee-sur"><span aria-hidden="true">💡</span> ' + esc(TEXTES.idee) + '</p>' +
      '<blockquote class="' + (t.length > 130 ? 's-ret-long' : t.length > 60 ? 's-ret-moyen' : '') + '">' + esc(t) + '</blockquote></div>';
  }

  function projeter(el, ctx) {
    var der = '', cadre = '';
    el.classList.add('s-ret');
    if (ctx.reduireMouvement) el.classList.add('s-ret-calme');
    function maj() {
      var idee = ctx.etat.idee && ctx.etat.idee.texte, v = idee ? 'idee' : vue(ctx), h, eq = null;
      if (idee) h = htmlIdee(idee);
      else if (v === 'coeurs') h = htmlCoeurs(lesCoeurs(ctx));
      else if (v === 'equipes') { eq = parEquipe(lesCoeurs(ctx)); h = htmlEquipes(eq); }
      else if (v === 'inspire') h = htmlInspire(inspire(ctx));
      else if (v === 'non') h = htmlNon(lesNon(ctx));
      else h = htmlQuestions();
      if (h === der) return;
      der = h;
      /* même vue, chiffres neufs : pas de nouvelle entrée en scène */
      el.innerHTML = '<div class="s-ret-scene s-ret-v-' + v + (v === cadre ? ' s-ret-suite' : '') + '">' + h + '</div>';
      cadre = v;
      var a = el.querySelector('[data-amphi]');
      if (a && window.SeanceAmphi) {
        var d = {};
        eq.forEach(function (x) { d[x.e.id] = x.id ? { texte: icone(fiche(x.id)), sous: x.nb + ' ♥', force: 1 } : { force: 0 }; });
        window.SeanceAmphi.dessiner(a, { mode: 'equipes', label: 'L’amphi, écran en bas : la fiche préférée de chaque équipe' }).maj({ equipes: d });
      }
    }
    maj();
    charger(maj);
    ctx.surChangement(maj);
    if (ctx.surEtat) ctx.surEtat(maj);
  }

  /* ======================= TABLETTE ======================= */
  /* de quoi revenir à la séance depuis la fiche (../../assets/seance-pont.js) */
  function retourSeance() {
    return '&amp;seance=' + encodeURIComponent(S.salle) + '&amp;sp=' + encodeURIComponent(S.moi || '') + (new URLSearchParams(location.search).get('base') === '1' ? '&amp;base=1' : '');
  }
  function participer(el) {
    var I = window.SeanceIdees;
    function rendre() {
      var l = [];
      try { l = propres(JSON.parse(localStorage.getItem('formation.favoris') || '[]')); } catch (e) { l = []; }
      if (!window.FORMATION_DONNEES) l = [];
      el.innerHTML = '<div class="s-ret-tab"><span class="s-ret-tab-ic" aria-hidden="true">💬</span><h1>On en parle</h1><p>Vos questions, à voix haute. Ou par écrit, avec « Réagir », en haut.</p>' +
        (I && I.bouton ? I.bouton('J’écris mon idée') : '') +
        (l.length ? '<h2><span aria-hidden="true">♥</span> Ce que vous avez aimé</h2><ul>' + l.slice(0, 6).map(function (id) {
          return '<li><a href="../fiche.html?f=' + encodeURIComponent(id) + retourSeance() + '" target="_blank" rel="opener"><span aria-hidden="true">' + esc(icone(fiche(id))) + '</span> ' + esc(titre(id)) + '</a></li>';
        }).join('') + '</ul>' : '') + '</div>';
    }
    rendre();
    charger(function () { if (el.isConnected) rendre(); });
  }

  /* ======================= CONDUCTEUR ======================= */
  /* les idées que leur auteur accepte de voir à l'écran, une par ligne : le
     texte, et de quoi repérer un nom */
  function idees(ctx) {
    var I = window.SeanceIdees, l = [];
    if (I && typeof I.fiches === 'function') {
      I.fiches().forEach(function (f) {
        if (f.v.montrer !== true) return;
        f.v.idees.forEach(function (x) { l.push({ texte: String(x), t: f.t || 0, noms: [f.v.prenom, f.v.nom] }); });
      });
    }
    ctx.reponses('idee').forEach(function (r) { l.push({ texte: String(r.v), t: r.t || 0, noms: [], simu: true }); });
    var vus = {};
    return l.sort(function (a, b) { return b.t - a.t; }).filter(function (x) { return vus[x.texte] ? false : (vus[x.texte] = true); });
  }
  function porteUnNom(texte, noms) {
    var t = ' ' + texte.toLowerCase().replace(/[^\p{L}]+/gu, ' ') + ' ';
    return (noms || []).some(function (n) {
      n = String(n || '').toLowerCase().replace(/[^\p{L}]+/gu, ' ').trim();
      return n.length > 2 && t.indexOf(' ' + n + ' ') >= 0;
    });
  }
  /* les totaux du formulaire, publiés par l'ordinateur de Loïc seulement */
  function publier(ctx) {
    var I = window.SeanceIdees;
    if (S.role !== 'conducteur' || ctx.vueProjetee || !I || typeof I.fiches !== 'function') return;
    var f = I.fiches(), c = f.length >= SEUIL ? compter(f.map(function (x) {
      return (Array.isArray(x.v.inspire) ? x.v.inspire : []).filter(function (id) { return I.inspiration(id); });
    })) : {};
    if (JSON.stringify(c) !== JSON.stringify(ctx.etat.inspire || {})) ctx.poser({ inspire: c });
  }

  function conducteur(el, ctx) {
    var prive = S.role === 'conducteur' && !ctx.vueProjetee;
    el.innerHTML = '<div class="s-ret-cond"><div class="s-ret-c-vues" data-vues></div><p data-resume></p>' +
      '<section class="s-ret-c-prive s-ret-c-quest" aria-label="Questions en attente"><h3><span aria-hidden="true">❓</span> Questions en attente <small data-nq></small></h3><ul class="s-reac-liste" data-questions></ul></section>' +
      (prive ? '<section class="s-ret-c-prive" aria-label="Montrer une idée"><h3><span aria-hidden="true">💡</span> Montrer une idée <small>rien ne s’affiche sans vous</small></h3>' +
        '<p>Seulement celles que leur auteur accepte de montrer.</p>' +
        '<details><summary>Choisir parmi <b data-n>0 idée</b></summary><ul data-liste></ul></details>' +
        '<label for="s-ret-texte">Texte montré : relisez, raccourcissez, retirez tout nom</label>' +
        '<textarea id="s-ret-texte" data-prive rows="3" maxlength="' + MAX + '"></textarea>' +
        '<p class="s-ret-c-act"><button type="button" class="primaire" data-montrer>Montrer à l’écran</button>' +
        '<button type="button" data-retirer>Retirer de l’écran</button><span data-etat role="status"></span></p></section>' : '') + '</div>';
    var zone = el.querySelector('textarea'), noms = [], confirme = '', sig = '', sigQ = null, liste = [];
    function q(s) { return el.querySelector(s); }
    function dire(t) { var e = q('[data-etat]'); if (e) e.textContent = t; }
    function maj() {
      var l = vuesPossibles(ctx), v = vue(ctx), co = lesCoeurs(ctx), a = !!ctx.etat.idee, nn = lesNon(ctx);
      if (nn.length) l = l.concat('non');
      q('[data-vues]').innerHTML = BOUTONS.map(function (x) {
        return '<button type="button" data-vue="' + x + '" aria-pressed="' + (!a && x === v) + '"' + (l.indexOf(x) < 0 ? ' disabled title="Pas encore de données"' : '') + '>' + esc(TEXTES.noms[x]) +
          (x === 'non' && nn.length ? ' <small>' + nn.reduce(function (s, y) { return s + y.n; }, 0) + '</small>' : '') + '</button>';
      }).join('');
      q('[data-resume]').innerHTML = '<b>' + co.total + '</b> ♥ sur <b>' + co.n + '</b> tablette' + (co.n > 1 ? 's' : '') +
        (a ? ' · <b>une idée est à l’écran</b>' : '');
      var R = window.SeanceReactions, att = R ? R.enAttente() : [], sq = att.map(function (x) { return x.id; }).join();
      if (sq !== sigQ) {
        sigQ = sq;
        q('[data-nq]').textContent = att.length;
        q('[data-questions]').innerHTML = att.length ? att.map(function (x) {
          return '<li data-qid="' + x.id + '"><span class="s-reac-txt" data-prive>' + esc(x.m) + '</span><span class="s-reac-act"><button type="button" class="primaire" data-q="grand">À l’écran</button><button type="button" data-q="fait">Traitée</button></span></li>';
        }).join('') : '<li class="s-reac-vide">Aucune pour l’instant. Elles arrivent par « Réagir », sur les tablettes.</li>';
      }
      if (!prive) return;
      q('[data-retirer]').disabled = !a;
      var ids = idees(ctx).slice(0, 60), s = JSON.stringify(ids.map(function (x) { return x.texte; }));
      if (s === sig) return;
      sig = s; liste = ids;
      q('[data-n]').textContent = ids.length + (ids.length > 1 ? ' idées' : ' idée');
      q('[data-liste]').innerHTML = ids.map(function (x, i) {
        return '<li><button type="button" data-prive data-idee="' + i + '">' + esc(x.texte) + (x.simu ? ' <small>(simulation)</small>' : '') + '</button></li>';
      }).join('');
    }
    el.onclick = function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-q')) {
        var R = window.SeanceReactions, id = b.closest('[data-qid]').getAttribute('data-qid');
        var qu = R.enAttente().filter(function (y) { return y.id === id; })[0]; if (!qu) return;
        if (b.getAttribute('data-q') === 'grand') R.montrerQuestion(qu); else R.traiter(qu);
        maj();
      }
      else if (b.hasAttribute('data-vue')) ctx.poser({ vue: b.getAttribute('data-vue'), idee: null });
      else if (b.hasAttribute('data-idee')) {
        var x = liste[Number(b.getAttribute('data-idee'))]; if (!x) return;
        zone.value = x.texte.replace(/\s+/g, ' ').trim().slice(0, MAX); noms = x.noms; confirme = '';
        dire(x.texte.length > MAX ? 'Texte coupé à ' + MAX + ' caractères : relisez la fin.' : 'Relisez avant de montrer.');
        zone.focus();
      } else if (b.hasAttribute('data-retirer')) { ctx.poser({ idee: null }); dire('Retirée de l’écran.'); }
      else if (b.hasAttribute('data-montrer')) {
        var t = zone.value.replace(/\s+/g, ' ').trim();
        if (!t) { dire('Écrivez ou choisissez un texte.'); zone.focus(); return; }
        if (confirme !== t && porteUnNom(t, noms)) { confirme = t; dire('Le nom de l’auteur est peut-être dans le texte. Retirez-le, ou touchez encore pour montrer.'); return; }
        ctx.poser({ idee: { texte: t } }); dire('À l’écran, sans nom.');
      }
    };
    publier(ctx); maj(); charger(maj);
    ctx.surChangement(function () { publier(ctx); maj(); });
    if (ctx.surEtat) ctx.surEtat(maj);
  }

  /* ======================= SIMULATION ======================= */
  var IDEES = [
    'Un jeu d’évasion pour réviser avant le bac',
    'Une carte interactive du quartier, faite par les élèves',
    'Des dictées à plusieurs niveaux, avec un retour tout de suite',
    'Un carnet de bord pour les élèves qui reviennent après une absence',
    'Une frise à compléter ensemble, toute l’année',
    'Écouter sa prononciation et la corriger, en langues',
    'Un entraînement à l’oral, seul, avant de passer devant la classe',
    'Des fiches adaptées pour les élèves dyslexiques',
    'Un simulateur d’entretien de stage',
    'Suivre les projets de groupe sans y passer mes soirées',
    'Un musée virtuel de la classe',
    'Des exercices d’échauffement qui changent à chaque fois'
  ];
  function simuler(p) {
    var out = [];
    if (p.alea() > 0.22) return out;
    var I = (window.SeanceIdees && window.SeanceIdees.INSPIRATIONS) || [], l = [];
    I.forEach(function (x, i) { if (p.alea() < 0.5 - 0.035 * ((i * 5) % 12)) l.push(x.id); });
    out.push(['inspire', l, Math.round(300 + p.alea() * 1500)]);
    out.push(['idee', IDEES[Math.floor(p.alea() * IDEES.length)], Math.round(300 + p.alea() * 1500)]);
    return out;
  }

  S.enregistrer('retours', {
    projeter: projeter,
    participer: participer,
    conducteur: conducteur,
    avancer: function (ctx) { return bouger(ctx, 1); },
    reculer: function (ctx) { return bouger(ctx, -1); },
    simuler: simuler,
    qrCoin: false,
    enQuittant: { idee: null },
    decrire: function (ctx) {
      var e = ctx.etat || {};
      if (e.idee && e.idee.texte) return TEXTES.idee + ' : ' + e.idee.texte;
      return (TEXTES[e.vue] || TEXTES.coeurs) + '.';
    }
  });
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* etapes/atelier.js */
try {
/* Étape « atelier » : un document ou une idée, une IA, un budget commun.
 * Contenu : contenus/atelier.js (SEANCE_ATELIER).
 * Projection : avant (les trois chemins), ouvert (euros et tokens qui
 *   montent, la part de chaque modèle), bilan.
 * Tablette : trois chemins. « J'ai un document » et « J'ai juste une idée »
 *   appellent une IA, la réponse s'écrit au fil de l'eau, puis l'essai dit
 *   ce qu'il a coûté ; « Je regarde » ouvre les exemples déjà faits, sans
 *   rien envoyer. Le document et l'idée restent dans la page ; les
 *   réponses aussi, gardées dans l'onglet (sessionStorage
 *   'formation.seance.<salle>.atelier') jusqu'à la remise à zéro : ni la
 *   séance, ni la base n'en gardent rien. Aux étapes suivantes, un bouton
 *   de la barre du haut les rouvre (« Relire mes réponses »).
 * L'appel passe par la fonction supabase/functions/seance-atelier, que la
 *   base autorise ou non (bdd/schema/064 et 065 : budget, essais, tokens
 *   par personne). Sans la base (répétition), un texte d'exemple
 *   s'affiche, annoncé comme tel.
 * État partagé : { ouvert, debut, zero, budget, essais, jetons, bilan },
 *   écrit par le conducteur ; la base lit ces mêmes valeurs. « debut » :
 *   ce qui compte pour le budget et les essais ; « zero » : le dernier
 *   « Repartir de zéro ». Quitter l'étape ferme l'atelier, et la base
 *   refuse hors de cette étape (065).
 * Réponses : d<n>-<t> = { m: modèle, t: tâche, c: coût, l: tokens lus,
 *   e: tokens écrits } ; chemin = 'document' | 'idee' | 'voir'. */
(function () {
  'use strict';
  if (!window.Seance || !window.SEANCE_ATELIER) return;
  var A = window.SEANCE_ATELIER, esc = Seance.esc;
  var COTE_MAX = 1568, PDF_MAX = 3 * 1024 * 1024;

  function etat(ctx) {
    var e = ctx.etat || {}, o = (ctx.etape && ctx.etape.options) || {};
    return {
      ouvert: !!e.ouvert, bilan: !!e.bilan, debut: Number(e.debut) || 0,
      budget: Number(e.budget != null ? e.budget : o.budget) || 25,
      essais: Number(e.essais != null ? e.essais : o.essais) || 3,
      jetons: Number(e.jetons != null ? e.jetons : o.jetons) || A.plafond
    };
  }
  function phase(ctx) { var e = etat(ctx); return e.ouvert ? 'ouvert' : e.bilan ? 'bilan' : 'avant'; }
  function trouver(liste, id) { for (var i = 0; i < liste.length; i++) if (liste[i].id === id) return liste[i]; return null; }
  function tacheDe(id) { return trouver(A.taches, id) || trouver(A.rendus, id); }
  function estPage(id) { return id === 'jeu' || id === 'idee-jeu'; }
  /* un ordre de grandeur : à l'unité, à la dizaine au-delà de 100 */
  function rond(x) { return milliers(x < 100 ? Math.max(1, x) : Math.round(x / 10) * 10); }
  /* la base et la facture comptent en dollars ; tout ce qui s'affiche est en euros */
  function eur(x) { return Number(x) * A.euro; }
  function euros(x) { x = eur(x); return (x > 0 && x < 0.005 ? '< 0,01' : virgule(x, 2)) + ' €'; }
  /* 12400 → « 12 400 » */
  function milliers(x) { return String(Math.round(Number(x) || 0)).replace(/\B(?=(\d{3})+$)/g, '\u202f'); }
  function pluriel(n, mot) { return milliers(n) + ' ' + mot + (n > 1 ? 's' : ''); }
  function coutDe(modele, lus, ecrits) { var m = trouver(A.modeles, modele); return m ? (lus * m.lu + ecrits * m.ecrit) / 1e6 : 0; }
  /* « token », expliqué : le mot découpé */
  function tokenHtml(classe) {
    return '<p class="' + classe + '"><span class="s-ate-morceaux" aria-hidden="true">' + A.token.morceaux.map(function (x) { return '<i>' + esc(x) + '</i>'; }).join('') + '</span> <span>' + esc(A.token.phrase) + '</span></p>';
  }
  function nombre(s) { return parseFloat(String(s).replace(',', '.')); }
  function virgule(x, n) { return Number(x).toFixed(n).replace('.', ','); }
  /* un coût, dit en centimes : « 0,2 centime », « 6 centimes » */
  function cents(c) {
    var x = eur(c) * 100;
    if (!(x > 0)) return '0 centime';
    if (x < 0.1) return 'moins de 0,1 centime';
    return (x < 1.95 ? virgule(x, 1) : String(Math.round(x))) + (x < 1.95 ? ' centime' : ' centimes');
  }
  function base() { try { return window.SeanceBase && window.SeanceBase.atelier ? window.SeanceBase.atelier() : null; } catch (e) { return null; } }

  /* ---------- la mise en forme légère des réponses : tout est échappé,
     puis ##, -, 1. et ** seulement ---------- */
  function enLigne(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'); }
  function mettreEnForme(txt) {
    var sortie = '', liste = null;
    function fermer() { if (liste) { sortie += '</' + liste + '>'; liste = null; } }
    function puce(sorte, debut, l) {
      if (liste !== sorte) { fermer(); sortie += '<' + sorte + (debut ? ' start="' + debut + '"' : '') + '>'; liste = sorte; }
      sortie += '<li>' + enLigne(l) + '</li>';
    }
    String(txt).split(/\n/).forEach(function (l) {
      var m;
      if (/^\s*$/.test(l)) { fermer(); return; }
      if ((m = l.match(/^\s*#{1,6}\s+(.*)$/))) { fermer(); sortie += '<h3>' + enLigne(m[1]) + '</h3>'; return; }
      if (/^\s*([-*_])\1{2,}\s*$/.test(l)) { fermer(); sortie += '<hr>'; return; }
      if ((m = l.match(/^\s*[-*•]\s+(.*)$/))) { puce('ul', '', m[1]); return; }
      if ((m = l.match(/^\s*(\d+)[.)]\s+(.*)$/))) { puce('ol', m[1], m[2]); return; }
      fermer(); sortie += '<p>' + enLigne(l) + '</p>';
    });
    fermer();
    return sortie;
  }
  /* la page fabriquée par l'IA : isolée (sandbox) et coupée du réseau (CSP) */
  function pageIsolee(html) {
    var garde = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; img-src data:; form-action \'none\'">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">';
    var h = String(html).replace(/^[\s\S]*?(?=<!doctype|<html)/i, '').replace(/```\s*$/, '');
    return /<head[^>]*>/i.test(h) ? h.replace(/<head[^>]*>/i, function (m) { return m + garde; }) : garde + h;
  }

  /* ============================================================
   *  La tablette : préparer le document, appeler la fonction
   * ============================================================ */
  function neuf() { return { avant: 0, debut: 0, chemin: null, idee: '', rendu: A.rendus[0].id, jetons: null, fini: false, doc: null, tache: null, modele: A.modeleChoisi, demande: '', resultats: [], vu: null, reste: null, travail: null, message: '', collage: '' }; }
  // gardé tant que la page est ouverte ; les réponses et le compte des essais
  // survivent à un rechargement de l'onglet, le document et l'idée non
  var M = neuf(), GARDES = ['avant', 'debut', 'jetons', 'fini', 'reste'];
  var CLE = 'formation.seance.' + Seance.salle + '.atelier';
  var vue = null; // l'écran de l'atelier, quand la tablette y est : { z, rendre }
  (function () {
    try {
      var g = JSON.parse(sessionStorage.getItem(CLE));
      if (!g || !Array.isArray(g.resultats)) return;
      GARDES.forEach(function (k) { if (k in g) M[k] = g[k]; });
      M.resultats = g.resultats.filter(function (x) { return x && x.fin && typeof x.texte === 'string' && tacheDe(x.tache) && trouver(A.modeles, x.modele); });
    } catch (e) { /* rien de gardé */ }
  })();
  function garder() {
    var g = { resultats: M.resultats.map(function (x) { return { chemin: x.chemin, tache: x.tache, modele: x.modele, texte: x.texte, fin: x.fin, duree: x.duree }; }) };
    GARDES.forEach(function (k) { g[k] = M[k]; });
    try { sessionStorage.setItem(CLE, JSON.stringify(g)); } catch (e) { /* plein ou refusé : la mémoire suffit */ }
  }
  function nomDe(r) { return tacheDe(r.tache).icone + ' ' + trouver(A.modeles, r.modele).nom; }
  function cadreJeu() { return '<iframe class="s-ate-jeu" sandbox="allow-scripts" title="La page fabriquée par l’IA"></iframe>'; }
  function copierTexte(b, texte) {
    if (navigator.clipboard) navigator.clipboard.writeText(texte).then(function () { b.textContent = 'Copié ✓'; }, function () { b.textContent = 'Copie refusée'; });
  }

  function lireFichier(f) {
    return new Promise(function (ok, non) {
      var r = new FileReader();
      r.onload = function () { ok(String(r.result)); };
      r.onerror = function () { non(new Error('FICHIER')); };
      r.readAsDataURL(f);
    });
  }
  function preparer(f) {
    if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) {
      if (f.size > PDF_MAX) return Promise.reject(new Error('TROP_LOURD'));
      return lireFichier(f).then(function (u) { return { nom: f.name, icone: '📄', fichier: { type: 'application/pdf', donnees: u.split(',')[1] } }; });
    }
    if (!/^image\//.test(f.type) && !/\.(heic|heif|jpe?g|png|webp)$/i.test(f.name)) return Promise.reject(new Error('FICHIER'));
    return new Promise(function (ok, non) {
      var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () {
        var k = Math.min(1, COTE_MAX / Math.max(im.naturalWidth, im.naturalHeight));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
        var g = c.getContext('2d');
        g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        var d = c.toDataURL('image/jpeg', 0.82);
        ok({ nom: 'Votre photo', icone: '📷', apercu: d, fichier: { type: 'image/jpeg', donnees: d.split(',')[1] } });
      };
      im.onerror = function () { URL.revokeObjectURL(u); non(new Error('FICHIER')); };
      im.src = u;
    });
  }

  function demander(corps, acces, signal, surMorceau) {
    return fetch(acces.url, {
      method: 'POST', signal: signal, cache: 'no-store',
      headers: { 'Content-Type': 'application/json', apikey: acces.cle, Authorization: 'Bearer ' + acces.cle },
      body: JSON.stringify(corps)
    }).then(function (r) {
      if (!r.ok || !r.body) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          var e = new Error(j.refus || j.erreur || (r.status === 429 ? 'FILE' : 'CLAUDE'));
          e.jetons = Number(j.jetons) || 0;
          throw e;
        });
      }
      var lecteur = r.body.getReader(), dec = new TextDecoder(), reste = '', fin = null, err = null;
      function ligne(l) {
        if (!l.trim()) return;
        var o; try { o = JSON.parse(l); } catch (e) { return; }
        if (o.erreur) err = o.erreur;
        if (o.fin) fin = o.fin;
        surMorceau(o);
      }
      return (function lire() {
        return lecteur.read().then(function (x) {
          if (x.done) { ligne(reste); if (!fin) throw new Error(err || 'RESEAU'); fin.erreur = err; return fin; }
          reste += dec.decode(x.value, { stream: true });
          var ls = reste.split('\n'); reste = ls.pop(); ls.forEach(ligne);
          return lire();
        });
      })();
    });
  }
  /* sans la base : le texte d'exemple, au rythme d'une vraie réponse */
  function repeter(corps, signal, surMorceau, reste) {
    var page = estPage(corps.tache), t = page ? A.repetition.page : A.repetition.texte, i = 0;
    var lus = 600 + Math.round(((corps.texte || '').length || (corps.fichier ? 3600 : corps.demande.length)) / 3), ecrits = page ? 5200 : 1700;
    return new Promise(function (ok, non) {
      surMorceau({ debut: true, reste: reste });
      var h = setInterval(function () {
        if (signal.aborted) { clearInterval(h); non(new Error('ARRET')); return; }
        surMorceau({ t: t.slice(i, i + 14) }); i += 14;
        if (i >= t.length) {
          clearInterval(h);
          ok({ cout: coutDe(corps.modele, lus, ecrits), lus: lus, ecrits: ecrits, repetition: true });
        }
      }, 45);
    });
  }

  function participer(el, ctx) {
    var derniere = '', off, vie = true;
    if (!M.travail) M.message = '';
    el.innerHTML = '<div class="s-ate-tab"></div>';
    var z = el.firstChild;

    function restants() { return M.fini ? 0 : M.reste != null ? M.reste : etat(ctx).essais; }
    /* ce que cette tablette a pris : le compte de la base quand on l'a */
    function moi() {
      var l = M.resultats.slice(M.avant), s = { n: l.length, cout: 0, jetons: 0, plafond: etat(ctx).jetons };
      l.forEach(function (x) { s.cout += x.fin.cout; s.jetons += (x.fin.lus || 0) + (x.fin.ecrits || 0); });
      if (M.jetons != null) s.jetons = Math.max(0, s.plafond - M.jetons);
      return s;
    }
    function ouvertOuAvant() { return phase(ctx) !== 'bilan'; }

    /* ---------- l'accueil : trois chemins, et le retour qui y mène de partout ---------- */
    function versHub(faire) { return '<button type="button" class="s-ate-versle" data-faire="' + (faire || 'accueil') + '"><span aria-hidden="true">←</span> ' + esc(A.hub.retour) + '</button>'; }
    function relire() {
      return M.resultats.length ? '<div class="s-ate-deja">' + M.resultats.map(function (x, i) {
        return '<button type="button" data-voir="' + i + '">' + esc(nomDe(x)) + ' · relire</button>';
      }).join('') + '</div>' : '';
    }
    function accueil() {
      var n = restants(), plus = n <= 0 || !ouvertOuAvant();
      return '<header class="s-ate-hubtete"><h1>' + esc(A.titre) + '</h1><p>' + esc(A.hub.phrase) + '</p></header>' +
        (plus ? '<div class="s-ate-merci" role="status"><b>' + esc(ouvertOuAvant() ? A.merci.titre : A.merci.ferme) + '</b><p>' + esc(ouvertOuAvant() ? A.merci.phrase : A.merci.fermePhrase) + '</p></div>' : '') +
        (M.message ? '<p class="s-ate-message" role="alert">' + esc(M.message) + '</p>' : '') +
        '<div class="s-ate-chemins">' + A.chemins.map(function (x) {
          var voir = x.id === 'voir';
          return '<button type="button" class="s-ate-chemin' + (voir ? ' s-ate-chemin-voir' : '') + '" data-chemin="' + x.id + '"' + (plus && !voir ? ' disabled' : '') + '>' +
            '<span aria-hidden="true">' + esc(x.icone) + '</span><b>' + esc(x.nom) + '</b><i>' + esc(x.detail) + '</i>' +
            '<em>' + (voir ? esc(A.hub.rien) : plus ? 'Terminé' : n + ' essai' + (n > 1 ? 's' : '') + ' pour vous') + '</em>' +
            (plus && !voir ? '' : '<strong>' + esc(x.geste) + ' <span aria-hidden="true">→</span></strong>') + '</button>';
        }).join('') + '</div>' + (M.resultats.length ? '<section class="s-ate-mes"><h2>Vos essais</h2>' + relire() + compteur() + '</section>' : '');
    }
    /* « En grand » : un autre onglet, qui sait fermer et rendre la main à celui-ci (seance-pont.js) */
    function galerie() {
      var grand = A.galerie.adresse + '?seance=' + encodeURIComponent(Seance.salle) + '&sp=' + encodeURIComponent(Seance.moi || '') + (base() ? '&base=1' : '');
      return '<header class="s-ate-tete">' + versHub() + '<h1>' + esc(A.galerie.titre) + '</h1>' +
        '<a class="s-ate-onglet" href="' + esc(grand) + '" target="_blank" rel="opener">En grand ↗</a></header>' +
        '<iframe class="s-ate-galerie" src="' + esc(A.galerie.adresse) + '" title="' + esc(A.galerie.titre) + '"></iframe>';
    }

    /* ---------- ce que ça a coûté ---------- */
    function compteur() {
      var s = moi(), part = Math.min(1, s.jetons / s.plafond);
      return '<div class="s-ate-moi"><p><b>Vous, en tout</b> ' + pluriel(s.n, 'essai') + ' · ' + cents(s.cout) + ' · ' + milliers(s.jetons) + ' tokens sur ' + milliers(s.plafond) + '</p>' +
        '<div class="s-ate-barre" role="progressbar" aria-label="Votre part de tokens" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(part * 100) + '"><i style="width:' + (part * 100).toFixed(1) + '%"></i></div></div>';
    }
    function recu(f) {
      return '<section class="s-ate-recu" aria-label="Ce que cet essai a coûté"><ul>' +
        '<li><b>' + milliers(f.lus) + '</b><span>tokens lus</span></li><li><b>' + milliers(f.ecrits) + '</b><span>tokens écrits</span></li>' +
        '<li class="s-ate-recu-prix"><b>' + cents(f.cout) + '</b><span>cet essai</span></li></ul>' +
        tokenHtml('s-ate-token') + compteur() + '</section>';
    }

    /* ---------- les formulaires ---------- */
    function blocIdee() {
      return '<label class="s-ate-coller"><span>Une phrase ou deux suffisent</span><textarea rows="4" maxlength="1500" data-saisie="idee" placeholder="ex. : ' + esc(A.amorces[0]) + '">' + esc(M.idee) + '</textarea></label>' +
        '<p class="s-ate-petit">Pas d’inspiration ? Touchez un exemple, puis changez-le.</p><div class="s-ate-amorces">' +
        A.amorces.map(function (x, i) { return '<button type="button" data-amorce="' + i + '">' + esc(x) + '</button>'; }).join('') + '</div>';
    }
    function blocRendus() {
      return '<div class="s-ate-taches s-ate-rendus">' + A.rendus.map(function (x) {
        return bouton('rendu', x, x.id === M.rendu, '<span aria-hidden="true">' + esc(x.icone) + '</span><b>' + esc(x.nom) + '</b><i>' + esc(x.detail) + '</i>', 's-ate-tache');
      }).join('') + '</div>';
    }
    function bouton(sorte, x, choisi, html, classe) {
      return '<button type="button" class="' + classe + '" data-' + sorte + '="' + esc(x.id) + '" aria-pressed="' + (choisi ? 'true' : 'false') + '">' + html + '</button>';
    }
    function bloc(n, titre, corps) { return '<section class="s-ate-bloc"><h2><b aria-hidden="true">' + n + '</b> ' + esc(titre) + '</h2>' + corps + '</section>'; }

    function blocDocument() {
      var d = M.doc;
      if (d && d.id === 'colle') {
        return '<label class="s-ate-coller"><span>Votre texte, une ou deux pages</span><textarea rows="6" maxlength="15000" data-saisie="texte">' + esc(M.collage) + '</textarea></label>' +
          '<button type="button" class="s-ate-lien" data-faire="changer">Plutôt une photo ou un exemple</button>';
      }
      if (d) {
        return '<div class="s-ate-doc">' + (d.apercu ? '<img src="' + d.apercu + '" alt="Votre photo">' : '<span class="s-ate-doc-icone" aria-hidden="true">' + esc(d.icone) + '</span>') +
          '<p><b>' + esc(d.nom) + '</b>' + (d.texte ? '<span>' + esc(d.texte.replace(/\s+/g, ' ').slice(0, 110)) + '…</span>' : '') + '</p><button type="button" data-faire="changer">Changer</button></div>';
      }
      return '<div class="s-ate-sources"><label class="s-ate-source s-ate-fichier"><span aria-hidden="true">📷</span>Photo ou PDF<input type="file" accept="image/*,application/pdf"></label>' +
        '<button type="button" class="s-ate-source" data-faire="coller"><span aria-hidden="true">📋</span>Coller un texte</button></div>' +
        '<p class="s-ate-petit">Rien sous la main ? Prenez un exemple.</p><div class="s-ate-sources s-ate-exemples">' +
        A.documents.map(function (x) { return '<button type="button" class="s-ate-source" data-doc="' + esc(x.id) + '"><span aria-hidden="true">' + esc(x.icone) + '</span>' + esc(x.nom) + '</button>'; }).join('') + '</div>';
    }
    function blocTaches() {
      var t = trouver(A.taches, M.tache);
      return '<div class="s-ate-taches">' + A.taches.map(function (x) {
        return bouton('tache', x, x.id === M.tache, '<span aria-hidden="true">' + esc(x.icone) + '</span><b>' + esc(x.nom) + '</b><i>' + esc(x.detail) + '</i>', 's-ate-tache');
      }).join('') + '</div>' + (t
        ? '<label class="s-ate-precision"><span>' + (t.id === 'libre' ? 'Votre demande' : 'Une précision ? (facultatif)') + '</span><input type="text" maxlength="400" data-saisie="demande" value="' + esc(M.demande) +
          '" placeholder="' + (t.id === 'libre' ? 'ex. : un résumé en cinq lignes' : 'ex. : pour des sixièmes') + '"></label>'
        : '');
    }
    function blocModeles() {
      return '<div class="s-ate-modeles">' + A.modeles.map(function (x) {
        return bouton('modele', x, x.id === M.modele, '<b>' + esc(x.nom) + '</b><i>' + esc(x.mot) + '</i><span>≈ ' + esc(x.environ) + (nombre(x.environ) >= 2 ? ' centimes' : ' centime') + '</span>', 's-ate-modele');
      }).join('') + '</div>';
    }
    function libelleEnvoi() {
      var ph = phase(ctx);
      if (ph === 'bilan') return 'L’atelier est terminé';
      if (restants() <= 0) return 'Plus d’essai';
      if (M.chemin === 'idee') return M.idee.trim().length < 10 ? 'Écrivez votre idée' : ph === 'avant' ? 'On ouvre dans un instant' : 'Oui, j’envoie';
      if (!M.doc) return 'Choisissez un document';
      if (!M.tache) return 'Choisissez une tâche';
      if (M.tache === 'libre' && M.demande.trim().length < 5) return 'Écrivez votre demande';
      if (ph === 'avant') return 'On ouvre dans un instant';
      return 'Oui, j’envoie';
    }
    function formulaire() {
      var libelle = libelleEnvoi(), n = restants(), idee = M.chemin === 'idee';
      return '<header class="s-ate-tete">' + versHub() + '<h1>' + esc(trouver(A.chemins, M.chemin).nom) + '</h1><p class="s-ate-essais">' + (n > 0 ? 'Encore <b>' + n + '</b> essai' + (n > 1 ? 's' : '') : 'Plus d’essai') + '</p></header>' + relire() +
        '<div class="s-ate-deux">' + (idee ? bloc(1, 'Votre idée', blocIdee()) + bloc(2, 'Vous recevez', blocRendus())
          : bloc(1, 'Un document', blocDocument()) + bloc(2, 'Ce qu’on en fait', blocTaches())) + '</div>' +
        bloc(3, 'L’IA qui s’en charge', blocModeles()) +
        (M.message ? '<p class="s-ate-message" role="alert">' + esc(M.message) + '</p>' : '') +
        '<footer class="s-ate-envoi"><p class="s-ate-depart">' + esc(A.depart) + '</p><p><span aria-hidden="true">🔒</span> ' + esc(A.regle) + ' Vérifié ?</p>' +
        '<button type="button" class="s-ate-go" data-faire="envoyer"' + (libelle === 'Oui, j’envoie' ? '' : ' disabled') + '>' + libelle + '</button></footer>';
    }

    /* pendant l'écriture : une estimation, trois lettres par token */
    function enDirect(x) { var n = Math.round(x.texte.length / 3); return n ? '≈ ' + milliers(n) + ' tokens écrits' : 'L’IA lit…'; }
    function reponse(r) {
      var t = tacheDe(r.tache), m = trouver(A.modeles, r.modele), page = estPage(r.tache), corps;
      if (!page) corps = '<article class="s-ate-texte" data-texte>' + mettreEnForme(r.texte) + (r.fin ? '' : '<span class="s-ate-curseur" aria-hidden="true"></span>') + '</article>';
      else if (r.fin) corps = cadreJeu();
      else corps = '<div class="s-ate-fabrique"><span aria-hidden="true">🎲</span><p>' + esc(m.nom) + ' écrit la page…</p><p class="s-ate-lignes" data-lignes>0 ligne</p></div>';
      return '<header class="s-ate-tete"><h1><span aria-hidden="true">' + esc(t.icone) + '</span> ' + esc(t.nom) + ' · ' + esc(m.nom) + '</h1>' +
        (r.fin ? '<p class="s-ate-essais">' + cents(r.fin.cout) + ' · ' + Math.max(1, Math.round(r.duree / 1000)) + ' s</p>'
          : '<p class="s-ate-essais" data-direct>' + enDirect(r) + '</p><button type="button" data-faire="arreter">Arrêter</button>') + '</header>' +
        (r.fin && r.fin.repetition ? '<p class="s-ate-repet">' + esc(A.repetition.mention) + '</p>' : '') +
        (!r.fin && M.message ? '<p class="s-ate-message" role="status">' + esc(M.message) + '</p>' : '') + corps +
        (!r.fin ? '' : (r.fin.coupe ? '<p class="s-ate-message">La réponse s’est arrêtée à la longueur maximale.</p>' : '') +
          '<p class="s-ate-verif"><span aria-hidden="true">👀</span> ' + esc(A.verifier) + '</p>' + recu(r.fin) +
          '<footer class="s-ate-suite">' + (restants() > 0 && phase(ctx) === 'ouvert' ? '<button type="button" class="s-ate-go" data-faire="autre">Refaire avec une autre IA</button>' : '') +
          (page ? '' : '<button type="button" data-faire="copier">Copier</button>') + versHub('retour') + '</footer>');
    }

    function rendre(force) {
      if (!vie) return;
      var r = M.vu != null ? (M.vu === 'cours' ? M.travail : M.resultats[M.vu]) : null;
      var html = r ? reponse(r) : M.chemin === 'voir' ? galerie() : M.chemin && ouvertOuAvant() && restants() > 0 ? formulaire() : accueil();
      if (!force && html === derniere) return;
      // on ne retire pas le clavier de quelqu'un qui écrit
      var a = document.activeElement, saisie = a && z.contains(a) && a.getAttribute('data-saisie'), pos = saisie ? a.selectionStart : null;
      derniere = html; z.innerHTML = html;
      z.className = 's-ate-tab' + (r ? '' : M.chemin === 'voir' ? ' s-ate-voir' : z.querySelector('.s-ate-hubtete') ? ' s-ate-hub' : ' s-ate-form');
      if (saisie) {
        var b = z.querySelector('[data-saisie="' + saisie + '"]');
        if (b) { b.focus(); try { b.setSelectionRange(pos, pos); } catch (e) { /* rien */ } }
      }
      if (r && estPage(r.tache) && r.fin) { var f = z.querySelector('iframe'); if (f) f.srcdoc = pageIsolee(r.texte); }
    }

    // la réponse peut arriver quand la tablette a quitté l'étape, ou y est revenue
    function afficher() { if (vue) vue.rendre(true); }
    function envoyer(essai) {
      var acces = base(), t0 = Date.now(), arret = new AbortController();
      var idee = M.chemin === 'idee', tache = idee ? M.rendu : M.tache;
      var r = { chemin: M.chemin, tache: tache, modele: M.modele, texte: '', fin: null, arret: arret };
      var corps = { tache: tache, modele: M.modele, demande: (idee ? M.idee : M.demande).trim() };
      if (!idee) { if (M.doc.fichier) corps.fichier = M.doc.fichier; else corps.texte = M.doc.texte; }
      if (acces) { corps.salle = acces.salle; corps.participant = acces.moi; }
      var resteAvant = M.reste;
      M.travail = r; M.vu = 'cours'; if (!essai) M.message = '';
      afficher(); if (vue) window.scrollTo(0, 0);
      var attente = null;
      function morceau(o) {
        if (typeof o.reste === 'number') { M.reste = o.reste; garder(); if (M.message) { M.message = ''; afficher(); } }
        if (!o.t) return;
        r.texte += o.t;
        if (attente) return;
        attente = setTimeout(function () {
          attente = null;
          if (!vue || M.vu !== 'cours' || r.fin) return;
          var x = vue.z.querySelector('[data-texte]'), y = vue.z.querySelector('[data-lignes]'), d = vue.z.querySelector('[data-direct]');
          if (d) d.textContent = enDirect(r);
          if (x) x.innerHTML = mettreEnForme(r.texte) + '<span class="s-ate-curseur" aria-hidden="true"></span>';
          if (y) { var n = r.texte.split('\n').length; y.textContent = n + ' ligne' + (n > 1 ? 's' : ''); }
        }, 120);
      }
      (acces ? demander(corps, acces, arret.signal, morceau) : repeter(corps, arret.signal, morceau, restants() - 1)).then(function (fin) {
        if (M.travail !== r) return; // remise à zéro entre-temps
        if (fin.erreur && !r.texte) throw new Error(fin.erreur);
        r.fin = fin; r.duree = Date.now() - t0; M.travail = null;
        if (typeof fin.jetons === 'number') M.jetons = fin.jetons;
        M.resultats.push(r); if (M.vu === 'cours') M.vu = M.resultats.length - 1;
        if (!acces && moi().jetons >= etat(ctx).jetons) M.fini = true; // répétition : la base n'est pas là pour le dire
        garder();
        // l'écran : la tâche, le modèle, le coût, les tokens. Jamais le contenu.
        // (Seance.repondre : la réponse peut finir après le départ de l'étape.)
        Seance.repondre(ctx.etape.id, 'd' + M.resultats.length + '-' + (t0 % 100000), { m: r.modele, t: r.tache, c: Math.round(fin.cout * 1e6) / 1e6, l: fin.lus || 0, e: fin.ecrits || 0 });
        afficher(); majRelire();
      }).catch(function (e) {
        if (M.travail !== r) return;
        var code = e && e.name === 'AbortError' ? 'ARRET' : (e instanceof TypeError ? 'RESEAU' : (e && e.message) || 'CLAUDE');
        if ((code === 'FILE' || code === 'ENCOURS') && (essai || 0) < 6 && M.travail === r) {
          M.message = A.refus.FILE; afficher();
          setTimeout(function () { if (M.travail === r) envoyer((essai || 0) + 1); }, 4000 + Math.random() * 5000);
          return;
        }
        var compte = M.reste !== resteAvant; // la base avait accepté la demande
        M.travail = null; M.vu = null;
        if (code === 'ESSAIS') M.reste = 0;
        if (code === 'CLAUDE' || code === 'FILE') M.reste = resteAvant; // annulée : l'essai est rendu
        // plus de quoi faire la demande la plus légère : c'est fini pour cette tablette
        if (code === 'JETONS' && e.jetons < 2500) M.fini = true;
        garder();
        M.message = M.fini || (code === 'ARRET' && !compte) ? '' : (A.refus[code === 'FILE' ? 'FILE_FIN' : code] || A.refus.CLAUDE);
        afficher();
      });
    }

    z.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b || b.disabled) return;
      var q = function (n) { return b.getAttribute('data-' + n); }, faire = q('faire');
      if (q('chemin')) { M.chemin = q('chemin'); M.message = ''; ctx.repondre('chemin', M.chemin); window.scrollTo(0, 0); }
      else if (q('amorce')) M.idee = A.amorces[Number(q('amorce'))];
      else if (q('rendu')) M.rendu = q('rendu');
      else if (faire === 'accueil') { M.chemin = null; M.message = ''; window.scrollTo(0, 0); }
      else if (q('doc')) { M.doc = trouver(A.documents, q('doc')); M.message = ''; }
      else if (q('tache')) M.tache = q('tache');
      else if (q('modele')) M.modele = q('modele');
      else if (q('voir')) { M.vu = Number(q('voir')); window.scrollTo(0, 0); }
      else if (faire === 'changer') { M.doc = null; M.message = ''; }
      else if (faire === 'coller') M.doc = { id: 'colle', nom: 'Votre texte', icone: '📋', texte: M.collage };
      else if (faire === 'retour') { M.vu = null; M.chemin = null; M.message = ''; window.scrollTo(0, 0); }
      else if (faire === 'envoyer') {
        if (M.chemin === 'idee' || M.doc.id !== 'colle' || M.doc.texte.trim().length >= 20) { envoyer(0); return; }
        M.message = A.refus.VIDE;
      } else if (faire === 'arreter') {
        // pendant une attente de file, il n'y a plus d'appel à couper
        if (M.travail) { var w = M.travail; w.arret.abort(); if (M.message) { M.travail = null; M.vu = null; M.message = ''; rendre(true); } }
        return;
      } else if (faire === 'autre') {
        M.chemin = M.resultats[M.vu].chemin; M.vu = null; rendre(true);
        var c = z.querySelector('.s-ate-modeles'); if (c) c.scrollIntoView({ block: 'center' });
        return;
      } else if (faire === 'copier') {
        copierTexte(b, M.resultats[M.vu].texte);
        return;
      } else return;
      rendre(true);
      if (faire === 'coller') { var ta = z.querySelector('textarea'); if (ta) ta.focus(); }
    });
    z.addEventListener('input', function (ev) {
      var s = ev.target.getAttribute('data-saisie');
      if (s === 'texte') { M.collage = ev.target.value; if (M.doc) M.doc.texte = M.collage; }
      else if (s === 'demande') M.demande = ev.target.value;
      else if (s === 'idee') M.idee = ev.target.value;
      else return;
      // seul le bouton d'envoi dépend de la saisie : le champ n'est pas reconstruit
      var go = z.querySelector('[data-faire="envoyer"]'), l = libelleEnvoi();
      // réécrit seulement s'il change : sinon Safari perd l'appui en cours (la correction
      // automatique relance « input » au moment où le doigt quitte le champ)
      if (go && go.textContent !== l) go.textContent = l;
      if (go) go.disabled = l !== 'Oui, j’envoie';
    });
    z.addEventListener('change', function (ev) {
      if (ev.target.type !== 'file' || !ev.target.files[0]) return;
      M.message = '';
      preparer(ev.target.files[0]).then(function (d) { M.doc = d; rendre(true); }, function (e) { M.message = A.refus[e.message] || A.refus.FICHIER; rendre(true); });
    });

    var moiVue = vue = { z: z, rendre: rendre };
    nouveauDepart(etat(ctx).debut);
    rendre(true);
    var essaisVus = etat(ctx).essais, jetonsVus = etat(ctx).jetons;
    off = ctx.surEtat(function () {
      var e = etat(ctx);
      nouveauDepart(e.debut);
      // une part agrandie en direct rouvre la tablette ; la base garde le dernier mot
      if (e.jetons !== jetonsVus) { if (M.jetons != null) M.jetons = Math.max(0, M.jetons + e.jetons - jetonsVus); if (e.jetons > jetonsVus) M.fini = false; jetonsVus = e.jetons; }
      if (e.essais !== essaisVus) { if (M.reste != null) M.reste = Math.max(0, M.reste + e.essais - essaisVus); essaisVus = e.essais; }
      if (!M.travail) rendre();
    });
    // un nouveau départ donné par le conducteur rend les essais
    function nouveauDepart(debut) {
      if (!debut || debut === M.debut) return;
      if (M.debut) { M.reste = null; M.jetons = null; M.fini = false; M.avant = M.resultats.length; }
      M.debut = debut; garder();
    }
    return function () { vie = false; if (vue === moiVue) vue = null; if (typeof off === 'function') off(); };
  }

  /* ============================================================
   *  « Relire mes réponses », aux étapes qui suivent l'atelier : un bouton
   *  dans la barre du haut, où il ne recouvre ni 💡, ni 💛, ni l'étape, et
   *  une fenêtre. Effacé avec les réponses par la remise à zéro.
   * ============================================================ */
  var relireBouton = null, relireFenetre = null;
  function apresAtelier() {
    var d = Seance.deroule || [], e = Seance.etapeCourante(), a = -1, i = -1;
    d.forEach(function (x, k) { if (x.type === 'atelier') a = k; if (e && x.id === e.id) i = k; });
    return a >= 0 && i > a;
  }
  function majRelire() {
    if (Seance.role !== 'participer') return;
    var oui = M.resultats.length > 0 && apresAtelier();
    if (oui && !relireBouton) {
      var barre = document.querySelector('.s-barre');
      if (!barre) return;
      var st = document.createElement('style');
      st.textContent = '.s-ate-rouvrir{flex:none;min-height:44px;padding:0 1rem;border:0;border-radius:999px;background:var(--ch-jaune,#FFCE44);color:var(--ch-marine,#2A3058);font:700 1rem "Inter",system-ui,sans-serif;white-space:nowrap;cursor:pointer}' +
        '.s-ate-rouvrir[hidden]{display:none}.s-ate-rouvrir:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
        '.s-ate-relire{width:min(980px,calc(100vw - 24px));max-height:calc(100dvh - 24px);box-sizing:border-box;margin:auto;padding:1.1rem 1.2rem 1.3rem;border:0;border-radius:20px;background:var(--ch-gris,#EDEDED);overflow-y:auto}' +
        '.s-ate-relire::backdrop{background:rgba(42,48,88,.55)}.s-ate-relire .s-ate-tab{padding-bottom:0}.s-ate-relire h2{flex:1;margin:0;font:700 1.6rem/1.2 "Space Grotesk","Inter",sans-serif;outline:none}' +
        'html[data-acc-taille] .s-ate-relire .s-ate-tab{zoom:var(--acc-z)}html.s-ate-relit{overflow:hidden}';
      document.head.appendChild(st);
      relireBouton = document.createElement('button');
      relireBouton.type = 'button'; relireBouton.className = 's-ate-rouvrir';
      relireBouton.setAttribute('aria-haspopup', 'dialog');
      relireBouton.textContent = A.relire.bouton;
      relireBouton.addEventListener('click', function () { ouvrirRelire(M.resultats.length - 1); });
      barre.insertBefore(relireBouton, barre.querySelector('.acc-bouton'));
    }
    if (relireBouton) relireBouton.hidden = !oui;
    if (!oui && relireFenetre && relireFenetre.open) relireFenetre.close();
  }
  function ouvrirRelire(n) {
    var d = relireFenetre;
    if (!d) {
      d = relireFenetre = document.createElement('dialog');
      d.className = 's-ate-relire'; d.setAttribute('aria-labelledby', 's-ate-relire-titre');
      d.addEventListener('close', function () { document.documentElement.classList.remove('s-ate-relit'); d.innerHTML = ''; });
      d.addEventListener('click', function (ev) {
        var b = ev.target.closest('button');
        if (ev.target === d || (b && b.hasAttribute('data-fermer'))) { d.close(); return; }
        if (!b) return;
        if (b.hasAttribute('data-copier')) copierTexte(b, M.resultats[Number(b.getAttribute('data-copier'))].texte);
        else { var i = b.getAttribute('data-relire'); dessinerRelire(Number(i)); d.querySelector('[data-relire="' + i + '"]').focus(); }
      });
      document.body.appendChild(d);
    }
    dessinerRelire(n);
    document.documentElement.classList.add('s-ate-relit');
    d.showModal();
    d.querySelector('h2').focus();
  }
  function dessinerRelire(n) {
    var r = M.resultats[n], page = estPage(r.tache);
    relireFenetre.innerHTML = '<div class="s-ate-tab"><header class="s-ate-tete"><h2 id="s-ate-relire-titre" tabindex="-1">' + esc(A.relire.titre) + '</h2><button type="button" data-fermer>Fermer</button></header>' +
      (M.resultats.length > 1 ? '<div class="s-ate-deja">' + M.resultats.map(function (x, i) {
        return '<button type="button" data-relire="' + i + '" aria-pressed="' + (i === n) + '"><b>' + esc(nomDe(x)) + '</b></button>';
      }).join('') + '</div>' : '') +
      '<p class="s-ate-verif">' + esc(tacheDe(r.tache).nom + ' · ' + trouver(A.modeles, r.modele).nom) + ' · ' + cents(r.fin.cout) + '</p>' +
      (r.fin.repetition ? '<p class="s-ate-repet">' + esc(A.repetition.mention) + '</p>' : '') +
      (page ? cadreJeu() : '<article class="s-ate-texte">' + mettreEnForme(r.texte) + '</article>') +
      '<p class="s-ate-verif"><span aria-hidden="true">👀</span> ' + esc(A.verifier) + '</p>' +
      '<footer class="s-ate-suite">' + (page ? '' : '<button type="button" data-copier="' + n + '">Copier</button>') + '<span>' + esc(A.relire.garde) + '</span></footer></div>';
    if (page) relireFenetre.querySelector('iframe').srcdoc = pageIsolee(r.texte);
    relireFenetre.scrollTop = 0;
  }
  Seance.surEtape(majRelire);
  Seance.surRemiseAZero(function () {
    if (Seance.role !== 'participer') return;
    var w = M.travail;
    M = neuf();
    if (w) w.arret.abort();
    try { sessionStorage.removeItem(CLE); } catch (e) { /* rien */ }
    majRelire();
  });

  /* ============================================================
   *  La jauge (projection, conducteur)
   * ============================================================ */
  /* les demandes : la base quand on y est (le compte exact, demandes en
     cours comprises), sinon ce que les tablettes ont annoncé */
  function suivreDemandes(ctx, rendre) {
    var deBase = null, vie = true, h = null;
    function duCanal() {
      var l = [], zero = Number((ctx.etat || {}).zero) || 0;   // rien d'avant « Repartir de zéro »
      var t = ctx.toutes() || {};                    // { clé: [{ p, v, t }] }
      Object.keys(t).forEach(function (cle) {
        if (/^d\d/.test(cle)) t[cle].forEach(function (x) { if (x.v && typeof x.v.c === 'number' && !(x.t < zero)) l.push({ modele: x.v.m, tache: x.v.t, cout: x.v.c, lus: Number(x.v.l) || 0, ecrits: Number(x.v.e) || 0, t: x.t }); });
      });
      return l.sort(function (a, b) { return (a.t || 0) - (b.t || 0); });
    }
    // deuxième argument : où lire les tokens. La base d'abord ; si sa lecture
    // ne les rend pas, les tablettes les ont dits.
    function dire() {
      if (!vie) return;
      var l = deBase || duCanal();
      rendre(l, deBase && deBase.length && deBase[0].lus === undefined ? duCanal() : l);
    }
    function relire() {
      if (!vie) return;
      if (base() && !ctx.simulation) {
        window.SeanceBase.demandes(etat(ctx).debut).then(function (d) {
          deBase = d.map(function (x) { return { modele: x.modele, tache: x.tache, cours: x.etat === 'cours', cout: x.cout / 1e6, lus: x.jetons_lus, ecrits: x.jetons_ecrits }; }); dire();
        }, function () { deBase = null; dire(); });
      }
      h = setTimeout(relire, 3000);
    }
    var o1 = ctx.surChangement(dire), o2 = ctx.surEtat ? ctx.surEtat(dire) : null;
    dire(); relire();
    return function () { vie = false; clearTimeout(h); [o1, o2].forEach(function (o) { if (typeof o === 'function') o(); }); };
  }
  /* depense : ce qui est fini. La base, elle, compare au budget les demandes
     en cours aussi, à leur coût maximal, et rend la différence à la fin. */
  function bilanDe(liste, tokens, budget) {
    var s = { n: 0, cours: 0, depense: 0, lus: 0, ecrits: 0, modeles: {}, taches: {} };
    function m(id) { return s.modeles[id] = s.modeles[id] || { n: 0, c: 0, j: 0 }; }
    liste.forEach(function (x) {
      if (x.cours) { s.cours++; return; }
      s.n++; s.depense += x.cout; m(x.modele).n++; m(x.modele).c += x.cout;
      var sorte = trouver(A.rendus, x.tache) ? 'idees' : x.tache;
      s.taches[sorte] = (s.taches[sorte] || 0) + 1;
    });
    tokens.forEach(function (x) {
      if (x.cours) return;
      s.lus += x.lus || 0; s.ecrits += x.ecrits || 0; m(x.modele).j += (x.lus || 0) + (x.ecrits || 0);
    });
    s.reste = Math.max(0, budget - s.depense);
    // la base n'accepterait plus une demande ordinaire avec Opus (0,09 $ au plus)
    s.vide = s.n > 0 && budget - s.depense < 0.1;
    return s;
  }
  /* ceux dont le dernier chemin est « je regarde » */
  function regardent(ctx) { return ctx.reponses('chemin').filter(function (x) { return x.v === 'voir'; }).length; }

  /* un chiffre qui monte jusqu'à sa valeur, sans à-coups */
  function chiffreQuiMonte(calme) {
    var cours = {};
    return {
      vers: function (noeud, cle, cible, format) {
        var c = cours[cle] = cours[cle] || { v: 0, cible: null, h: 0 };
        if (c.cible === cible) return;
        c.cible = cible; cancelAnimationFrame(c.h);
        if (calme) { c.v = cible; noeud.textContent = format(cible); return; }
        var de = c.v, t0 = performance.now();
        (function pas() {
          var k = Math.min(1, (performance.now() - t0) / 900), f = 1 - Math.pow(1 - k, 3);
          c.v = de + (cible - de) * f;
          noeud.textContent = format(k < 1 ? c.v : cible);
          if (k < 1) c.h = requestAnimationFrame(pas);
        })();
      },
      fin: function () { Object.keys(cours).forEach(function (k) { cancelAnimationFrame(cours[k].h); }); }
    };
  }

  function projeter(el, ctx) {
    var der = '', monte = chiffreQuiMonte(ctx.reduireMouvement);
    el.classList.add('s-ate');
    if (ctx.reduireMouvement) el.classList.add('s-ate-calme');
    var off = suivreDemandes(ctx, function (liste, tokens) {
      var e = etat(ctx), ph = phase(ctx), s = bilanDe(liste, tokens, e.budget), voient = ph === 'avant' ? 0 : regardent(ctx);
      var cle = ph === 'avant' ? ph + e.budget : [ph, s.n, s.cours, s.depense, s.lus + s.ecrits, voient, e.budget].join('|');
      if (cle === der) return;
      der = cle;
      if (ph === 'avant') {
        el.innerHTML = '<div class="s-ate-scene"><h2 class="s-ate-titre">' + esc(A.titre) + '</h2><ol class="s-ate-pas">' + A.chemins.map(function (p, i) {
          return '<li style="--j:' + i + '"><span aria-hidden="true">' + esc(p.icone) + '</span>' + esc(p.nom) + '<i>' + esc(p.detail) + '</i></li>';
        }).join('') + '</ol><p class="s-ate-budget"><b>' + Math.round(eur(e.budget)) + ' €</b> pour toute la salle.<br>' + esc(A.budgetPhrase) + '</p>' +
          '<p class="s-ate-regle"><span aria-hidden="true">🔒</span> ' + esc(A.regle) + '</p></div>';
        return;
      }
      if (!el.querySelector('.s-ate-chiffres')) {
        el.innerHTML = '<div class="s-ate-scene s-ate-direct"><h2 class="s-ate-titre" data-q="titre"></h2>' +
          '<div class="s-ate-chiffres"><div class="s-ate-argent"><b><span data-q="depense">0,00</span> €</b><i class="s-ate-jauge" role="img"><i></i></i><span data-q="reste"></span></div>' +
          '<div><b data-q="lus">0</b><span>tokens lus</span></div><div><b data-q="ecrits">0</b><span>tokens écrits</span></div></div>' +
          '<div class="s-ate-explique">' + tokenHtml('s-ate-token') + '<p>' + esc(A.token.prix) + '</p></div>' +
          '<ul class="s-ate-cols">' + A.modeles.map(function (m) {
            return '<li data-m="' + m.id + '"><b>' + esc(m.nom) + '</b><span class="s-ate-barre"><i></i></span><em data-c="cout"></em><span data-c="n"></span><span data-c="j"></span></li>';
          }).join('') + '</ul><p class="s-ate-compte" data-q="compte"></p></div>';
      }
      el.querySelector('.s-ate-direct').setAttribute('data-phase', ph);
      var q = function (n) { return el.querySelector('[data-q="' + n + '"]'); };
      q('titre').textContent = ph === 'bilan' ? A.bilanTitre : s.vide ? A.vide : A.sous;
      monte.vers(q('depense'), 'depense', eur(s.depense), function (x) { return virgule(x, 2); });
      monte.vers(q('lus'), 'lus', s.lus, milliers);
      monte.vers(q('ecrits'), 'ecrits', s.ecrits, milliers);
      var part = Math.max(0, Math.min(1, s.depense / e.budget)), j = el.querySelector('.s-ate-jauge');
      j.style.setProperty('--part', part);
      j.setAttribute('aria-label', virgule(eur(s.depense), 2) + ' euros dépensés sur ' + Math.round(eur(e.budget)));
      q('reste').textContent = 'dépensés sur ' + Math.round(eur(e.budget)) + ' €';
      var max = 0;
      A.modeles.forEach(function (m) { if (s.modeles[m.id]) max = Math.max(max, s.modeles[m.id].c); });
      A.modeles.forEach(function (m) {
        var c = el.querySelector('[data-m="' + m.id + '"]'), x = s.modeles[m.id] || { n: 0, c: 0, j: 0 };
        c.style.setProperty('--part', max ? x.c / max : 0);
        c.querySelector('[data-c="cout"]').textContent = euros(x.c);
        c.querySelector('[data-c="n"]').textContent = pluriel(x.n, 'essai');
        c.querySelector('[data-c="j"]').textContent = milliers(x.j) + ' tokens';
      });
      var watts = A.energie && s.ecrits >= 1000 ? '<span><span aria-hidden="true">⚡</span> <b>' + rond(s.ecrits * A.energie.bas) + ' à ' + rond(s.ecrits * A.energie.haut) + ' Wh</b> ' + esc(A.energie.phrase) + '</span>' : '';
      q('compte').innerHTML = (ph === 'bilan'
        ? A.taches.concat({ id: 'idees', icone: '💡', nom: 'Une idée' }).filter(function (t) { return s.taches[t.id]; }).map(function (t) { return '<span>' + esc(t.icone + ' ' + t.nom) + ' <b>' + s.taches[t.id] + '</b></span>'; }).join('')
        : s.n || s.cours || voient
          ? (s.n ? '<span><b>' + milliers(s.n) + '</b> essai' + (s.n > 1 ? 's' : '') + ', ' + cents(s.depense / s.n) + ' en moyenne</span>' : '') +
            (s.cours ? '<span><b>' + s.cours + '</b> en train de s’écrire</span>' : '') +
            (voient ? '<span><span aria-hidden="true">👀</span> <b>' + voient + '</b> ' + (voient > 1 ? 'regardent' : 'regarde') + ' sans rien dépenser</span>' : '')
          : '<span>Qui commence ?</span>') + watts;
    });
    return function () { off(); monte.fin(); };
  }

  function basculer(ctx) {
    var e = etat(ctx);
    if (e.ouvert) ctx.poser({ ouvert: false, bilan: true });
    else ctx.poser({ ouvert: true, bilan: false, debut: e.debut || Date.now() - 2000, budget: e.budget, essais: e.essais, jetons: e.jetons });
  }
  function conducteur(el, ctx) {
    el.innerHTML = '<div class="s-ate-cond"><p data-q="etat"></p><p><button type="button" data-faire="ouvrir"></button> <button type="button" class="s-pas-projete" data-faire="neuf">Repartir de zéro</button></p>' +
      '<p class="s-pas-projete s-ate-regles"><label>Budget <input type="number" min="1" max="100" step="1" data-regle="budget"> €</label> <label>Essais par onglet <input type="number" min="1" max="10" step="1" data-regle="essais"></label> <label>Tokens par onglet <input type="number" min="5000" max="200000" step="1000" data-regle="jetons" class="s-ate-large"></label></p>' +
      '<p class="s-ate-detail" data-q="modeles"></p><p class="s-pas-projete" data-q="pret" role="status"></p></div>';
    var q = function (n) { return el.querySelector('[data-q="' + n + '"]'); };
    var acces = base();
    if (!acces) q('pret').textContent = 'Répétition sur cet ordinateur : les tablettes montrent un texte d’exemple. Aucune IA n’est appelée, rien n’est dépensé.';
    else {
      q('pret').textContent = 'Je vérifie que Claude est branché…';
      fetch(acces.url, { headers: { apikey: acces.cle } }).then(function (r) { return r.json(); }).then(function (j) {
        q('pret').textContent = j.pret ? '✅ Claude est branché.' : '⚠️ La fonction ne trouve pas la clé d’API : voir LISEZMOI, « L’atelier ». Sinon, passez cette étape.';
      }).catch(function () { q('pret').textContent = '⚠️ La fonction « seance-atelier » ne répond pas : à déployer (LISEZMOI, « L’atelier »), ou passez cette étape.'; });
    }
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'), f = b && b.getAttribute('data-faire');
      if (f === 'ouvrir') basculer(ctx);
      if (f === 'neuf') { var e = etat(ctx); ctx.poser({ ouvert: e.ouvert, bilan: false, debut: Date.now(), zero: Date.now(), budget: e.budget, essais: e.essais, jetons: e.jetons }); }
    });
    el.addEventListener('change', function (ev) {
      var n = ev.target.getAttribute('data-regle'), v = Number(ev.target.value), p = {};
      if (!n || !(v > 0)) return;
      p[n] = n === 'jetons' ? Math.max(5000, Math.min(v, 200000)) : n === 'budget' ? Math.min(100, Math.round(v / A.euro)) : Math.min(v, 10); ctx.poser(p);
    });
    var off = suivreDemandes(ctx, function (liste, tokens) {
      var e = etat(ctx), s = bilanDe(liste, tokens, e.budget);
      q('etat').innerHTML = '<b>' + (e.ouvert ? 'Ouvert' : e.bilan ? 'Fermé, bilan à l’écran' : 'Pas encore ouvert') + '</b> · ' + pluriel(s.n, 'essai') + ' · ' + euros(s.depense) + ' sur ' + Math.round(eur(e.budget)) + ' € · ' + milliers(s.lus) + ' tokens lus, ' + milliers(s.ecrits) + ' écrits';
      q('modeles').innerHTML = A.modeles.map(function (m) {
        var x = s.modeles[m.id] || { n: 0, c: 0, j: 0 };
        return '<span><b>' + esc(m.nom) + '</b> ' + pluriel(x.n, 'essai') + ' · ' + esc(euros(x.c)) + ' · ' + milliers(x.j) + ' tokens</span>';
      }).join('');
      el.querySelector('[data-faire="ouvrir"]').textContent = e.ouvert ? 'Fermer et montrer le bilan' : 'Ouvrir l’atelier';
      [].forEach.call(el.querySelectorAll('[data-regle]'), function (i) { if (document.activeElement !== i) { var k = i.getAttribute('data-regle'); i.value = k === 'budget' ? Math.round(eur(e.budget)) : e[k]; } });
    });
    return function () {
      off();
      // Loïc est passé à une autre étape sans fermer : plus personne ne dépense.
      // (La projection qui montre ce pilotage le quitte aussi, sans rien fermer.)
      var ici = Seance.etapeCourante();
      if (Seance.role === 'conducteur' && ici && ici.id !== ctx.etape.id && etat(ctx).ouvert) ctx.poser({ ouvert: false, bilan: true });
    };
  }

  Seance.enregistrer('atelier', {
    projeter: projeter,
    participer: participer,
    conducteur: conducteur,
    // → ouvre, puis ferme sur le bilan, puis passe à la suite
    avancer: function (ctx) { if (phase(ctx) === 'bilan') return false; basculer(ctx); return true; },
    reculer: function (ctx) {
      var ph = phase(ctx);
      if (ph === 'avant') return false;
      if (ph === 'bilan') basculer(ctx); else ctx.poser({ ouvert: false, bilan: false });
      return true;
    },
    simuler: function (p) {
      var a = p.alea();
      if (a < 0.15) return [['chemin', 'voir', 1500 + p.alea() * 15000]];
      var idee = a < 0.5, t = 2000 + p.alea() * 25000, n = 1 + Math.floor(p.alea() * 3), l = [['chemin', idee ? 'idee' : 'document', t / 2]];
      for (var i = 0; i < n; i++) {
        var b = p.alea(), m = b < 0.25 ? 'haiku' : b < 0.55 ? 'sonnet' : b < 0.9 ? 'opus' : 'fable';
        var jeu = i === 0 && p.alea() < 0.2, x = idee ? (jeu ? 'idee-jeu' : 'idee') : jeu ? 'jeu' : A.taches[Math.floor(p.alea() * 4)].id;
        var lus = Math.round((idee ? 450 : 1200) + p.alea() * (idee ? 200 : 2000)), ecrits = Math.round(jeu ? 3500 + p.alea() * 3500 : 900 + p.alea() * 1800);
        l.push(['d' + (i + 1) + '-0', { m: m, t: x, c: coutDe(m, lus, ecrits), l: lus, e: ecrits }, t]);
        t += 8000 + p.alea() * 20000;
      }
      return l;
    },
    decrire: function (ctx) {
      var e = etat(ctx), ph = phase(ctx);
      if (ph === 'avant') return A.titre + '. Trois chemins : ' + A.chemins.map(function (p) { return p.nom; }).join(', ') + '. ' + Math.round(eur(e.budget)) + ' euros pour toute la salle. ' + A.budgetPhrase + ' ' + A.regle;
      return ph === 'ouvert' ? 'L’écran montre ce que la salle dépense, en euros et en tokens, au fur et à mesure, et la part de chaque modèle. ' + A.token.phrase : 'L’écran montre le bilan : ce que la salle a dépensé, avec quels modèles et pour quoi faire.';
    }
  });
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* etapes/suite.js */
try {
/* Étape « suite » : ce que Loïc propose après la séance, en un seul affichage.
 * Contenu : contenus/suite.js (SEANCE_SUITE).
 * Projection : l'enquête entière (pour quoi ; quand, combien de temps, à
 *   combien ; que trouver sur la page qui reste) et le QR code de cette page.
 *   Deux états (ctx.etat.i) : 0. les questions et le nombre de réponses ;
 *   1. les réponses, en barres et en nombres.
 * Tablette : toute l'enquête sur un écran, choix multiples.
 *   Réponses : « envies » (liste d'id), « format » ({quand, duree, comment :
 *   listes d'id}), « page » (liste d'id), « idee » (true : « J'ai déjà une
 *   idée », qui ouvre le formulaire d'assets/idees.js), « remarque » (un
 *   texte, qui n'arrive que sur le conducteur et le téléphone). */
(function () {
  'use strict';
  if (!window.Seance || !window.SEANCE_SUITE) return;
  var S = window.SEANCE_SUITE, F = S.formats || [], esc = Seance.esc, N = 2, R = window.SeanceReactions;
  function pos(ctx) { return ctx.etat && Number(ctx.etat.i) > 0 ? 1 : 0; }
  function adresse() { try { return new URL(S.reste.chemin, location.href).href; } catch (e) { return ''; } }
  function qr(u) {
    if (!window.qrcode || !u) return '';
    try {
      var g = window.qrcode(0, 'M'); g.addData(u); g.make();
      return g.createSvgTag({ cellSize: 8, margin: 2, scalable: true }).replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
    } catch (e) { return ''; }
  }
  /* { n: {cle: nombre}, qui: tablettes } ; cle = id, ou « quand.midi » */
  function compterEnvies(ctx, cle) {
    var n = {}, qui = 0;
    ctx.reponses(cle || 'envies').forEach(function (r) {
      if (!Array.isArray(r.v) || !r.v.length) return;
      qui++; r.v.forEach(function (id) { n[id] = (n[id] || 0) + 1; });
    });
    return { n: n, qui: qui };
  }
  function compterFormat(ctx) {
    var n = {}, qui = 0;
    ctx.reponses('format').forEach(function (r) {
      var v = r.v || {}, vu = false;
      F.forEach(function (f) {
        (Array.isArray(v[f.id]) ? v[f.id] : []).forEach(function (id) { vu = true; n[f.id + '.' + id] = (n[f.id + '.' + id] || 0) + 1; });
      });
      if (vu) qui++;
    });
    return { n: n, qui: qui };
  }
  function nbIdees(ctx) { return ctx.reponses('idee').filter(function (r) { return r.v; }).length; }

  /* les tablettes qui ont répondu à au moins une question */
  function repondants(ctx) {
    var p = {};
    ['envies', 'page', 'format'].forEach(function (cle) {
      ctx.reponses(cle).forEach(function (r) {
        var v = r.v, l = Array.isArray(v) ? v : v && typeof v === 'object' ? [].concat.apply([], F.map(function (f) { return v[f.id] || []; })) : [];
        if (l.length) p[r.p] = 1;
      });
    });
    return Object.keys(p).length;
  }
  function compte(n) { return n ? n + (n > 1 ? ' réponses' : ' réponse') : 'Sur votre tablette, sans votre nom.'; }

  function projeter(el, ctx) {
    el.classList.add('s-sui');
    if (ctx.reduireMouvement) el.classList.add('s-sui-calme');
    function li(id, icone, dedans, j) {
      return '<li data-id="' + esc(id) + '" style="--j:' + j + '"><i></i><span class="s-sui-icone" aria-hidden="true">' + esc(icone) + '</span>' + dedans + '<em></em></li>';
    }
    el.innerHTML = '<div class="s-sui-scene"><div class="s-sui-gauche"><header><h2 class="s-sui-titre">' + esc(S.titre) + '</h2><p class="s-sui-n" data-n></p></header>' +
      '<section><h3>' + esc(S.question) + '</h3><ul class="s-sui-tuiles">' + S.rendezvous.map(function (r, j) {
        return li(r.id, r.icone, '<div><b>' + esc(r.nom) + '</b><span>' + esc(r.detail) + '</span></div>', j);
      }).join('') + '</ul></section><div class="s-sui-formats">' + F.map(function (f, k) {
        return '<section><h3>' + esc(f.titre) + '</h3><ul>' + f.choix.map(function (c, j) { return li(f.id + '.' + c.id, c.icone, '<b>' + esc(c.nom) + '</b>', 6 + k + j); }).join('') + '</ul></section>';
      }).join('') + '</div><p class="s-sui-phrase" data-phrase></p></div>' +
      '<aside class="s-sui-reste"><h3>' + esc(S.reste.titre) + '</h3><div class="s-sui-qr" role="img" aria-label="QR code vers la page qui reste">' + qr(adresse()) + '</div><p>' + esc(S.reste.question) + '</p><ul>' +
      S.reste.points.map(function (p, j) { return li(p.id, p.icone, '<b>' + esc(p.texte) + '</b>', 10 + j); }).join('') + '</ul></aside></div>';
    /* les barres d'un groupe, à l'échelle du plus choisi ; celui-ci est cerclé */
    function remplir(cles, n, voir) {
      var max = 0;
      cles.forEach(function (c) { max = Math.max(max, n[c] || 0); });
      cles.forEach(function (c) {
        var x = el.querySelector('[data-id="' + c + '"]'), k = voir ? n[c] || 0 : 0;
        x.querySelector('i').style.setProperty('--part', k && max ? k / max : 0);
        x.querySelector('em').textContent = k || '';
        x.classList.toggle('s-sui-tete', k > 0 && k === max);
      });
    }
    function maj() {
      var voir = pos(ctx) === 1, f = compterFormat(ctx).n, k = nbIdees(ctx);
      remplir(S.rendezvous.map(function (r) { return r.id; }), compterEnvies(ctx).n, voir);
      F.forEach(function (x) { remplir(x.choix.map(function (c) { return x.id + '.' + c.id; }), f, voir); });
      remplir(S.reste.points.map(function (x) { return x.id; }), compterEnvies(ctx, 'page').n, voir);
      el.querySelector('[data-n]').textContent = compte(repondants(ctx));
      el.querySelector('[data-phrase]').textContent = voir && k ? '💡 ' + k + (k > 1 ? ' d’entre vous ont déjà une idée.' : ' d’entre vous a déjà une idée.') : S.phrase;
    }
    ctx.surChangement(maj);
    if (ctx.surEtat) ctx.surEtat(maj);
    maj();
  }

  function participer(el, ctx) {
    var rep = { envies: (ctx.maReponse('envies') || []).slice(), page: (ctx.maReponse('page') || []).slice() }, lu = ctx.maReponse('format') || {};
    F.forEach(function (f) { rep[f.id] = Array.isArray(lu[f.id]) ? lu[f.id].slice() : []; });
    function bouton(groupe, c) {
      return '<button type="button" data-g="' + esc(groupe) + '" data-id="' + esc(c.id) + '" aria-pressed="' + (rep[groupe].indexOf(c.id) >= 0) + '"><span aria-hidden="true">' + esc(c.icone) + '</span><b>' + esc(c.nom || c.texte) + '</b></button>';
    }
    function groupe(cle, titre, l, cl) { return '<fieldset class="' + (cl || '') + '"><legend>' + esc(titre) + '</legend><div>' + l.map(function (c) { return bouton(cle, c); }).join('') + '</div></fieldset>'; }
    el.innerHTML = '<div class="s-sui-tab"><div class="s-sui-tete-tab"><h1>' + esc(S.titre) + '</h1><p role="status" data-statut></p></div>' +
      groupe('envies', S.question, S.rendezvous, 's-sui-large') +
      '<div class="s-sui-groupes">' + F.map(function (f) { return groupe(f.id, f.titre, f.choix); }).join('') + groupe('page', S.reste.questionCourte || S.reste.question, S.reste.points) + '</div>' +
      (R ? R.champ(ctx, 'remarque') : '') +
      '<div class="s-sui-bas">' + (window.SeanceIdees && window.SeanceIdees.ouvrir ? '<button type="button" class="s-idees-bouton" data-idee><span aria-hidden="true">💡</span> ' + esc(S.idee) + '</button>' : '') +
      '<a class="s-sui-lien" href="' + esc(S.reste.chemin) + '" target="_blank" rel="opener"><span aria-hidden="true">📅</span> ' + esc(S.reste.lien || S.reste.titre) + '</a></div></div>';
    if (R) R.lierChamps(el, ctx);
    function dire() {
      var st = el.querySelector('[data-statut]'), un = Object.keys(rep).some(function (g) { return rep[g].length; });
      st.textContent = un ? S.merci : S.consigne;
      st.classList.toggle('s-sui-ok', un);
    }
    dire();
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-idee')) { ctx.repondre('idee', true); window.SeanceIdees.ouvrir(); return; }
      var g = b.getAttribute('data-g'), id = b.getAttribute('data-id'); if (!g) return;
      var l = rep[g], k = l.indexOf(id);
      if (k >= 0) l.splice(k, 1); else l.push(id);
      b.setAttribute('aria-pressed', String(k < 0));
      if (g === 'envies' || g === 'page') ctx.repondre(g, l.slice());
      else { var v = {}; F.forEach(function (f) { v[f.id] = rep[f.id].slice(); }); ctx.repondre('format', v); }
      dire();
    });
  }

  function conducteur(el, ctx) {
    function maj() {
      var e = compterEnvies(ctx), f = compterFormat(ctx), g = compterEnvies(ctx, 'page'), i = pos(ctx);
      el.innerHTML = '<div class="s-sui-cond"><p class="s-sui-c-vues">' + S.temps.map(function (t, j) {
          return '<button type="button" data-i="' + j + '" aria-pressed="' + (i === j) + '">' + esc(t) + '</button>';
        }).join('') + '</p><p class="s-sui-c-suit" data-rep="' + repondants(ctx) + '">' + esc(compte(repondants(ctx))) + '</p><div class="s-sui-c-cols"><section><h3>' + esc(S.question) + ' <small>' + e.qui + '</small></h3><ul>' +
        S.rendezvous.map(function (r) { return '<li>' + esc(r.icone + ' ' + r.nom) + ' : <b>' + (e.n[r.id] || 0) + '</b></li>'; }).join('') + '</ul></section>' +
        '<section><h3>Le format <small>' + f.qui + '</small></h3><ul>' + F.map(function (x) {
          return '<li>' + x.choix.map(function (c) { return esc(c.nom) + ' <b>' + (f.n[x.id + '.' + c.id] || 0) + '</b>'; }).join(' · ') + '</li>';
        }).join('') + '<li>' + esc('💡 ' + S.idee) + ' : <b>' + nbIdees(ctx) + '</b></li></ul></section>' +
        '<section><h3>' + esc(S.reste.question) + ' <small>' + g.qui + '</small></h3><ul>' + S.reste.points.map(function (x) { return '<li>' + esc(x.icone + ' ' + x.texte) + ' : <b>' + (g.n[x.id] || 0) + '</b></li>'; }).join('') + '</ul></section></div>' +
        (R ? R.htmlRemarques(R.remarques(ctx, ['remarque'])) : '') +
        (R && !ctx.vueProjetee ? '<p><button type="button" data-csv>Exporter en CSV</button></p>' : '') + '</div>';
    }
    function csv() {
      var parP = {}, num = 0;
      ['envies', 'format', 'page', 'idee', 'remarque'].forEach(function (cle) {
        ctx.reponses(cle).forEach(function (x) { (parP[x.p] || (parP[x.p] = { n: ++num }))[cle] = x.v; });
      });
      function noms(l, v) { return (Array.isArray(v) ? v : []).map(function (id) { var c = l.filter(function (y) { return y.id === id; })[0]; return c ? c.nom || c.texte : id; }).join(' | '); }
      R.telecharger('la-suite-' + Seance.salle, [['tablette', 'pour quoi'].concat(F.map(function (f) { return f.titre; }), 'la page', 'a déjà une idée', 'remarque')].concat(Object.keys(parP).map(function (p) {
        var o = parP[p];
        return [o.n, noms(S.rendezvous, o.envies)].concat(F.map(function (f) { return noms(f.choix, (o.format || {})[f.id]); }), noms(S.reste.points, o.page), o.idee ? 'oui' : '', o.remarque || '');
      })));
    }
    maj();
    el.onclick = function (ev) {
      if (ev.target.closest('[data-csv]')) { csv(); return; }
      var b = ev.target.closest('[data-i]'); if (b) ctx.poser({ i: Number(b.getAttribute('data-i')) });
    };
    ctx.surChangement(maj);
    if (ctx.surEtat) ctx.surEtat(maj);
  }

  Seance.enregistrer('suite', {
    qrCoin: false,
    projeter: projeter,
    participer: participer,
    conducteur: conducteur,
    avancer: function (ctx) { var i = pos(ctx); if (i >= N - 1) return false; ctx.poser({ i: i + 1 }); return true; },
    reculer: function (ctx) { var i = pos(ctx); if (i <= 0) return false; ctx.poser({ i: i - 1 }); return true; },
    simuler: function (p) {
      var out = [], t = 1500 + p.alea() * 14000;
      var l = S.rendezvous.filter(function (r, j) { return p.alea() < [0.35, 0.5, 0.45, 0.3, 0.4, 0.15][j]; }).map(function (r) { return r.id; });
      if (l.length) out.push(['envies', l, t]);
      if (p.alea() < 0.85) {
        var v = {}, poids = { quand: [0.6, 0.15, 0.35], duree: [0.4, 0.55, 0.12], comment: [0.75, 0.3] };
        F.forEach(function (f) { v[f.id] = f.choix.filter(function (c, j) { return p.alea() < ((poids[f.id] || [])[j] || 0.3); }).map(function (c) { return c.id; }); });
        out.push(['format', v, t + 2000 + p.alea() * 6000]);
      }
      if (p.alea() < 0.6) out.push(['page', S.reste.points.filter(function (x, j) { return p.alea() < [0.6, 0.4, 0.5, 0.3][j]; }).map(function (x) { return x.id; }), t + 9000 + p.alea() * 6000]);
      if (p.alea() < 0.05) out.push(['remarque', ['Plutôt après les conseils de classe.', 'Avec un compte rendu pour les absents ?', 'Je préfère venir à deux.'][Math.floor(p.alea() * 3)], t + 8000]);
      if (p.alea() < 0.14) out.push(['idee', true, t + 4000 + p.alea() * 8000]);
      return out;
    },
    decrire: function (ctx) {
      return S.titre + '. ' + S.question + ' ' + S.rendezvous.map(function (r) { return r.nom; }).join(', ') + '. ' +
        F.map(function (f) { return f.titre + ' ' + f.choix.map(function (c) { return c.nom; }).join(', ') + '.'; }).join(' ') + ' ' +
        S.reste.titre + '. ' + S.reste.question + ' ' + S.reste.points.map(function (p) { return p.texte; }).join(', ') + '.' + (pos(ctx) ? ' ' + compte(repondants(ctx)) + '.' : '');
    }
  });
})();

} catch (e) { setTimeout(function () { throw e; }); }
