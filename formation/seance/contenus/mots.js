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
