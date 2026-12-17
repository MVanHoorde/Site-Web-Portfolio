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
        { valeur: '≈ 11 h', libelle: 'à l’écran, avec Claude' },
        { valeur: '≈ 35 h', libelle: 'de travail d’agents, en parallèle : 145 agents' }
      ],
      calcul: 'Une estimation. La réflexion : au jugé. Le reste : l’heure de chaque échange, du 13 au 17 décembre, sans les pauses de plus de 15 minutes.',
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
      phrase: 'La boîte de Leitner : oubliée, la carte revient demain. Sue, elle attend.',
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
        { valeur: 'Un caoutchouc', libelle: 'on code ce qu’on veut, selon l’envie' }
      ]
    }
  }
};
