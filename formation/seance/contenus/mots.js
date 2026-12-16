/* Les mots de l'IA — contenu de l'étape « mots » (séance du 18/12/2026).
 *
 * Les notes du conducteur (champ notesConducteur) ne s'affichent jamais sur
 * la projection ni la tablette.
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
 *   pourUnProf un exemple concret, 20 mots au plus (démos du hub quand c'est possible)
 *   chiffre    { valeur, texte } : le fun fact, sourcé
 *   groupes    facultatif : la bande de vignettes en haut du dos,
 *              [{ titre, items: [{ icone, nom, ex }] }]
 *   piege      facultatif
 *   presse     facultatif : un vrai article { media, date, titre (mot pour mot),
 *              fait (ce qu'il raconte, en une ligne), url, verifie }
 *   capture    facultatif : une capture d'écran de Claude, prise par Loïc
 *              { voir (ce qu'il faut y voir), format, prete }.
 *              Le fichier : formation/seance/contenus/img/mot-<id>.png.
 *              Tant que prete vaut false, rien ne s'affiche devant les
 *              collègues ; le cadre de réservation se voit dans le conducteur
 *              et en mode audit (?audit=1). Image déposée : passer prete à true.
 *              (Pas de détection automatique : tester un fichier absent
 *              laisserait une erreur 404 dans la console.)
 *   sources    affichées en tout petit au dos
 *   aVerifier  vrai si un fait n'a pas pu être vérifié
 *
 * Fun facts vérifiés par recherche web le 14/12/2026 (sources dans chaque mot).
 * Articles de presse : titre, média, date et adresse relus en ligne à la date
 * du champ verifie. Noms des assistants et des outils : relus le 15/12/2026.
 * « Le Correcteur » (carte API) : CLAUDE.md du dossier parent. Carte
 * « poids ouverts » : formation/demos/36-ia-locale/fiche.json (dans la fiche 38).
 */
window.SEANCE_MOTS = {
  niveaux: [
    { n: 1, nom: 'Tout le monde en parle' },
    { n: 2, nom: 'Sous le capot' },
    { n: 3, nom: 'Un cran plus loin' },
    { n: 4, nom: 'Les coulisses' }
  ],

  /* Pour le conducteur seulement. */
  notesConducteur: [
    'À valider : les 16 mots, leurs 4 niveaux, chaque phrase, chaque exemple « pour un prof » et chaque piège.',
    'À valider : la carte « Les entreprises » (OpenAI, Anthropic, Google, Microsoft, Mistral AI) et la bande « un LLM écrit / d’autres modèles créent » de la carte « IA générative ».',
    'Noms relus en ligne le 15/12 : l’assistant de Mistral s’appelle Vibe depuis le 28 mai 2026 ; la vidéo de Google, Gemini Omni (il remplace Veo) ; Sora n’est pas cité, OpenAI a annoncé sa fermeture en mars 2026.',
    'Le milliard d’utilisateurs : OpenAI compte par semaine et y met toutes ses interfaces, Google compte par mois l’application Gemini. Chiffres d’entreprise, non comparables entre eux.',
    'Articles « Vu dans la presse » : titres, médias, dates et liens relus en ligne. Fortune (benchmark) est en anglais : aucun article français trouvé qui donne ces chiffres.',
    'Plusieurs chiffres viennent des entreprises elles-mêmes (Google, xAI, OpenAI), dits comme tels au dos.',
    '« Données d’entraînement » : les 80 000 ans de lecture sont un calcul (hypothèses dans la source).',
    'Exemples tirés du hub : démos 36 (IA locale), 38 (Correcteur), 47 (Claude Code) ; à reformuler dans vos mots.'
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
      pourUnProf: 'Demander trois exercices différenciés sur le même chapitre, en une minute.',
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
      phrase: 'La consigne qu’on donne à l’IA. Plus elle est précise, meilleure est souvent la réponse.',
      pourUnProf: '« Trois questions sur l’atome, niveau seconde, avec le corrigé » : voilà un prompt.',
      chiffre: { valeur: '0,24 Wh', texte: 'pour un prompt texte médian à Gemini : moins que 9 secondes de télévision, et 5 gouttes d’eau.' },
      piege: 'Chiffre donné par Google lui-même, pour du texte seulement.',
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
      sources: ['Google Cloud, « Measuring the environmental impact of AI inference », 21/08/2025 (et arXiv 2508.15734). Chiffre de l’entreprise, non audité.']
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
      id: 'entreprises', mot: 'Les entreprises', sous: 'OpenAI, Anthropic, Mistral…', niveau: 1, emoji: '🏢',
      phrase: 'Derrière chaque assistant, il y a une entreprise, et un pays.',
      groupes: [
        { titre: 'États-Unis', items: [
          { nom: 'ChatGPT', ex: 'OpenAI' },
          { nom: 'Claude', ex: 'Anthropic' },
          { nom: 'Gemini', ex: 'Google' },
          { nom: 'Copilot', ex: 'Microsoft' }
        ] },
        { titre: 'France', items: [
          { nom: 'Vibe', ex: 'Mistral AI' }
        ] }
      ],
      pourUnProf: 'Avant de déposer un document : à quelle entreprise je le confie, et dans quel pays ?',
      chiffre: { valeur: '1 milliard', texte: 'd’utilisateurs, annoncent OpenAI (par semaine) et Google (par mois) à l’été 2026.' },
      piege: 'Les noms bougent : Vibe s’appelait « Le Chat » jusqu’en mai 2026.',
      presse: {
        media: 'Clubic', date: '8 septembre 2026',
        titre: 'La pépite tricolore Mistral AI boucle la plus grosse levée de fonds jamais réalisée par une tech européenne',
        fait: '3 milliards d’euros. Mistral reste bien plus petite que ses rivales américaines.',
        url: 'https://www.clubic.com/actualite-628704-mistral-ai-boucle-la-plus-grosse-levee-de-fonds-jamais-realisee-par-une-tech-europeenne.html',
        verifie: '15/12/2026'
      },
      sources: ['AFP, 31/07/2026 (OpenAI : toutes ses interfaces, ChatGPT en tête) ; MacGeneration, 12/08/2026 (Gemini : par mois). Chiffres des entreprises. Vibe : Mistral AI, note du 28/05/2026.']
    },

    /* ---------- Niveau 2 ---------- */
    {
      id: 'modele-langage', mot: 'LLM', sous: 'modèle de langage', niveau: 2, emoji: '🧠',
      phrase: '« Large Language Model » : un programme qui devine le mot suivant, entraîné sur des montagnes de textes.',
      pourUnProf: 'Claude, qui écrit le code de ce site sous ma dictée, est un LLM.',
      chiffre: { valeur: '20 000 lettres', texte: 'En 1913, Markov compte voyelles et consonnes dans « Eugène Onéguine », le roman en vers de Pouchkine : un ancêtre de ces modèles.' },
      piege: 'Toute IA générative n’est pas un LLM : image, son et vidéo ont souvent leurs propres modèles.',
      sources: ['IEEE Spectrum, « Andrey Markov and Claude Shannon built the first language generation models » ; American Scientist, B. Hayes, 2013 (exposé de Markov du 23/01/1913).']
    },
    {
      id: 'token', mot: 'Token', niveau: 2, emoji: '🧩',
      phrase: 'Un morceau de mot : l’unité que l’IA lit, compte et facture.',
      pourUnProf: '« Anticonstitutionnellement » : un mot pour vous, plusieurs tokens pour l’IA.',
      chiffre: { valeur: '100 tokens', texte: '≈ 75 mots anglais. Le français en demande souvent un peu plus.' },
      piege: 'Elle peut mal compter les lettres d’un mot : elle ne les voit pas une à une.',
      capture: {
        voir: 'Claude Code pendant une tâche : le nombre de tokens qu’il affiche en travaillant.',
        prete: false
      },
      sources: ['OpenAI Help Center, « What are tokens and how to count them? » : 1 token ≈ 4 caractères ≈ trois quarts de mot en anglais ; autres langues : rapport différent.']
    },
    {
      id: 'donnees-entrainement', mot: 'Données d’entraînement', niveau: 2, emoji: '📚',
      phrase: 'Tout ce que le modèle a lu avant de servir : pages web, livres, code.',
      pourUnProf: 'Ce qu’elle sait de nos programmes dépend de ce qu’elle a lu, et de quand.',
      chiffre: { valeur: '15 000 milliards', texte: 'de tokens lus par Llama 3 (Meta, 2024). Pour un humain : plus de 80 000 ans de lecture, jour et nuit.' },
      piege: 'Après sa date de coupure, elle ne sait rien, sauf si elle cherche en ligne.',
      presse: {
        media: 'Euronews', date: '21 juillet 2026',
        titre: 'Anthropic va verser 1,5 milliard de dollars dans un accord record sur les droits d’auteur',
        fait: 'Accusée d’avoir entraîné Claude sur des livres piratés. Accord validé en juillet 2026 : 3 000 dollars par livre, pour 500 000 livres environ.',
        url: 'https://fr.euronews.com/next/2026/07/21/anthropic-va-verser-13-milliard-deuros-dans-un-accord-record-sur-le-droit-dauteur',
        verifie: '14/12/2026'
      },
      sources: ['Meta AI, annonce de Llama 3, 18/04/2024 : « over 15T tokens ». Calcul : 15 000 milliards × 0,75 mot ÷ 250 mots par minute ≈ 85 000 ans.']
    },
    {
      id: 'fenetre-contexte', mot: 'Fenêtre de contexte', niveau: 2, emoji: '🪟',
      phrase: 'Ce que l’IA garde sous les yeux pendant la conversation. Au-delà, elle oublie.',
      pourUnProf: 'Déposer tout un chapitre et demander un QCM dessus : il tient dans la fenêtre.',
      chiffre: { valeur: '1 million', texte: 'de tokens pour Gemini 1.5 Pro (2024) : 700 000 mots, ou 11 heures d’audio.' },
      piege: 'Dans une très longue conversation, les premières consignes peuvent passer à la trappe.',
      capture: {
        voir: 'Claude Code, commande /context : la fenêtre en partie remplie, et son total en tokens.',
        prete: false
      },
      sources: ['Google, « Our next-generation model: Gemini 1.5 », 15/02/2024 (1 million de tokens en aperçu privé, 128 000 en standard).']
    },

    /* ---------- Niveau 3 ---------- */
    {
      id: 'api', mot: 'API', niveau: 3, emoji: '🔌',
      phrase: 'Une prise pour qu’un programme parle à l’IA, sans passer par la fenêtre de chat.',
      pourUnProf: 'Le Correcteur, plus tard : envoyer les copies pseudonymisées à l’IA par API, sans copier-coller.',
      chiffre: { valeur: '2 millions', texte: 'de développeurs branchés sur l’API d’OpenAI, fin 2023.' },
      piege: 'Par API, on paie au token : chaque copie a un coût.',
      capture: {
        voir: 'La console de l’API Claude : le suivi de consommation en tokens, ou la page des clés (clé masquée).',
        prete: false
      },
      sources: ['OpenAI, DevDay, 06/11/2023 (TechCrunch, même date) : « over 2 million developers ».']
    },
    {
      id: 'agent', mot: 'Agent', niveau: 3, emoji: '🛠️',
      phrase: 'Une IA qui agit seule, étape par étape : lire, écrire, tester, recommencer.',
      pourUnProf: 'Cette séance : plusieurs agents ont écrit ses pages en même temps, chacun sa partie.',
      chiffre: { valeur: '7 mois', texte: 'De 2019 à 2025, la longueur des tâches qu’une IA réussit une fois sur deux a doublé tous les 7 mois environ. Plus vite depuis 2024.' },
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
      sources: ['METR, « Measuring AI Ability to Complete Long Tasks », 19/03/2025 (arXiv 2503.14499) : longueur = temps qu’y met un humain qualifié ; tâches réussies une fois sur deux. METR, « Time Horizon 1.1 », 29/01/2026 : ≈ 7 mois sur 2019-2025, ≈ 3 mois depuis 2024.']
    },
    {
      id: 'vibe-coding', mot: 'Vibe coding', niveau: 3, emoji: '🎧',
      phrase: 'Créer un site ou une appli en décrivant ce qu’on veut. L’IA écrit le code.',
      pourUnProf: 'Mes outils de tous les jours : je décris, Claude code, j’essaie, je demande autre chose.',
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
      pourUnProf: 'Une IA qui corrige peut préférer les copies longues ou bien tournées.',
      chiffre: { valeur: '0,8 % contre 34,7 %', texte: 'd’erreurs pour deviner le genre sur une photo : au plus 0,8 % chez les hommes à peau claire, jusqu’à 34,7 % chez les femmes à peau foncée (2018).' },
      presse: {
        media: 'Clubic', date: '11 octobre 2018',
        titre: 'Amazon aurait utilisé (et abandonné) un outil de recrutement sexiste',
        fait: 'Il défavorisait les candidatures de femmes. Selon Reuters, il avait appris sur dix ans de CV, surtout d’hommes.',
        url: 'https://www.clubic.com/pro/entreprises/amazon/actualite-846178-amazon-abandonne-outil-recrutement-sexiste.html',
        verifie: '14/12/2026'
      },
      sources: ['MIT News, 11/02/2018 : étude « Gender Shades » (J. Buolamwini, T. Gebru, publiée en 2018), trois logiciels commerciaux de reconnaissance faciale. Amazon : enquête Reuters du 10/10/2018.']
    },

    /* ---------- Niveau 4 ---------- */
    {
      id: 'benchmark', mot: 'Benchmark', niveau: 4, emoji: '🏁',
      phrase: 'Un examen commun pour comparer les IA entre elles, sur les mêmes questions.',
      pourUnProf: 'Comme un sujet de bac identique pour tous : les notes deviennent comparables.',
      chiffre: { valeur: '2 500 questions', texte: 'écrites par près de 1 000 experts : le « dernier examen de l’humanité ». À sa sortie, en janvier 2025 (3 000 questions alors), les meilleures IA testées font moins de 10 %.' },
      piege: 'Une IA peut avoir vu les questions pendant son entraînement.',
      presse: {
        media: 'Fortune', date: '12 février 2025',
        titre: 'OpenAI’s deep research can complete 26% of Humanity’s Last Exam—a benchmark for the frontier of human knowledge',
        fait: 'Moins de 10 % fin janvier ; dix jours plus tard, un agent d’OpenAI qui cherche sur le web fait 26,6 %.',
        url: 'https://fortune.com/2025/02/12/openai-deepresearch-humanity-last-exam/',
        verifie: '14/12/2026'
      },
      sources: ['Humanity’s Last Exam, arXiv 2501.14249 : v1 du 24/01/2025, 3 000 questions, au mieux 9,4 % (DeepSeek-R1, texte seul) ; version actuelle : 2 500 questions. Deep Research d’OpenAI, annoncé le 02/02/2025 : 26,6 %, avec recherche sur le web (Fortune, 12/02/2025).']
    },
    {
      id: 'data-center', mot: 'Data center', niveau: 4, emoji: '🏭',
      phrase: 'Un bâtiment rempli d’ordinateurs, qui tournent jour et nuit et qu’il faut refroidir.',
      pourUnProf: 'Une question posée à ChatGPT depuis l’iPad ne reste pas dans l’iPad : elle part dans un data center.',
      chiffre: { valeur: '1,5 %', texte: 'de l’électricité mondiale en 2024. Environ le double en 2030, selon le scénario central de l’AIE.' },
      presse: {
        media: 'Public Sénat', date: '10 février 2025',
        titre: 'IA : ce que l’on sait des 109 milliards d’investissements privés, annoncés par Emmanuel Macron',
        fait: 'Dont un data center « géant » en France, annoncé comme le plus grand d’Europe.',
        url: 'https://www.publicsenat.fr/actualites/economie/intelligence-artificielle-emmanuel-macron-annonce-109-milliards-deuros-dinvestissements-prives',
        verifie: '14/12/2026'
      },
      sources: ['AIE (Agence internationale de l’énergie), « Energy and AI », avril 2025 : 415 TWh en 2024, environ 945 TWh en 2030 (scénario de base).']
    },
    {
      id: 'gpu', mot: 'GPU', sous: 'les puces de Nvidia', niveau: 4, emoji: '🎮',
      phrase: 'La puce qui fait tourner l’IA : des milliers de petits calculs à la fois. Le géant du secteur : Nvidia.',
      pourUnProf: 'Faire tourner une IA chez soi demande une bonne carte graphique, pas seulement un bon processeur.',
      chiffre: { valeur: '100 000', texte: 'GPU Nvidia dans un seul data center (Colossus, Memphis), monté en 122 jours en 2024.' },
      piege: 'Chiffres annoncés par l’entreprise elle-même.',
      presse: {
        media: 'Presse-citron', date: '29 octobre 2025',
        titre: 'Du jamais vu en finance : Nvidia dépasse 5 000 milliards $ de capitalisation',
        fait: 'Portée par l’IA, c’est la première entreprise à valoir autant.',
        url: 'https://www.presse-citron.net/nvidia-approche-valorisation-5000-milliards/',
        verifie: '14/12/2026'
      },
      sources: ['xAI, annonce de septembre 2024 ; Fortune, 03/09/2024 ; Tom’s Hardware (100 000 H100, 122 jours).']
    },
    {
      id: 'poids-ouverts', mot: 'Open source, poids ouverts', niveau: 4, emoji: '📦',
      phrase: 'Un modèle qu’on peut télécharger et faire tourner sur son propre ordinateur.',
      pourUnProf: 'Un modèle Mistral, installé sur mon ordinateur, pré-corrigeait des réponses sans rien envoyer en ligne.',
      chiffre: { valeur: '1 million', texte: 'de modèles téléchargeables sur Hugging Face, dès septembre 2024.' },
      piege: 'Poids ouverts ne veut pas dire open source : les données restent souvent secrètes.',
      presse: {
        media: 'Journal du Net', date: '27 janvier 2025',
        titre: 'Bourse, Gafam, Etats-Unis… Le chinois DeepSeek dynamite l’édifice IA mondial',
        fait: 'R1, un modèle chinois aux poids ouverts, secoue la Bourse américaine.',
        url: 'https://www.journaldunet.com/intelligence-artificielle/1538549-deepseek-le-petit-poucet-chinois-qui-fait-trembler-les-cadors-americains-de-l-ia/',
        verifie: '14/12/2026'
      },
      sources: ['Ars Technica, 26/09/2024 ; Hugging Face, annonce du millionième modèle public.']
    }
  ]
};
