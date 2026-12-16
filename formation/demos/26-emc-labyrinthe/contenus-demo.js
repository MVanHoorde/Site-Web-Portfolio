/* repris de Site-Web-Portfolio/bdd/schema/031-emc.sql (contenus de départ), complétés par
 * 033 (titre de l'étape 1, émojis, numéros, icônes), 036 (missions des tables 3, 5, 8, places)
 * et 042 (la loi, les repères et les chiffres du harcèlomètre).
 * Recopiés par un script, pas à la main. Différences voulues : pas de lien vers les vidéos,
 * le message d'aide ne nomme pas les enseignants, le contenu attendu des missions est retiré.
 * Les retouches faites depuis au tableau de bord vivent en base : elles ne sont pas ici. */
window.CONTENUS_DEMO = {
 "etapes": [
  {
   "n": 0,
   "titre": "Installation et connexion",
   "duree": 5
  },
  {
   "n": 1,
   "titre": "Premiers mots, premières émotions",
   "duree": 10
  },
  {
   "n": 2,
   "titre": "Révélation des missions",
   "duree": 3
  },
  {
   "n": 3,
   "titre": "Le Labyrinthe de Nina",
   "duree": 40
  },
  {
   "n": 4,
   "titre": "Carte mentale et débat",
   "duree": 35
  },
  {
   "n": 5,
   "titre": "Vidéo et numéros d'urgence",
   "duree": 7
  },
  {
   "n": 6,
   "titre": "Harcèlomètre",
   "duree": 15
  },
  {
   "n": 7,
   "titre": "Enquête et témoignage anonymes",
   "duree": 5
  }
 ],
 "mots": {
  "question_mots": "Quels mots te viennent pour harcèlement / cyberharcèlement ?",
  "aide_mots": "1 à 3 mots",
  "question_emojis": "Quelle émotion ressens-tu ?",
  "aide_emojis": "1 ou 2 émojis",
  "emojis": [
   {
    "e": "😨",
    "l": "peur"
   },
   {
    "e": "😢",
    "l": "tristesse"
   },
   {
    "e": "😡",
    "l": "colère"
   },
   {
    "e": "😔",
    "l": "impuissance"
   },
   {
    "e": "😶",
    "l": "malaise"
   },
   {
    "e": "🤢",
    "l": "dégoût"
   },
   {
    "e": "😟",
    "l": "inquiétude"
   },
   {
    "e": "🙈",
    "l": "envie de détourner le regard"
   },
   {
    "e": "😐",
    "l": "indifférence"
   },
   {
    "e": "💪",
    "l": "envie d'agir"
   },
   {
    "e": "🤝",
    "l": "solidarité"
   },
   {
    "e": "❓",
    "l": "je ne sais pas"
   },
   {
    "e": "😰",
    "l": "angoisse"
   },
   {
    "e": "😞",
    "l": "déception"
   },
   {
    "e": "😤",
    "l": "révolte"
   },
   {
    "e": "😳",
    "l": "honte"
   },
   {
    "e": "😖",
    "l": "souffrance"
   },
   {
    "e": "😱",
    "l": "choc"
   },
   {
    "e": "😓",
    "l": "culpabilité"
   },
   {
    "e": "😒",
    "l": "agacement"
   },
   {
    "e": "🤐",
    "l": "envie de me taire"
   },
   {
    "e": "💔",
    "l": "cœur brisé"
   },
   {
    "e": "🤯",
    "l": "incompréhension"
   },
   {
    "e": "⚖️",
    "l": "injustice"
   },
   {
    "e": "🥀",
    "l": "solitude"
   },
   {
    "e": "😬",
    "l": "gêne"
   },
   {
    "e": "🤗",
    "l": "envie de soutenir"
   },
   {
    "e": "🛡️",
    "l": "envie de protéger"
   },
   {
    "e": "🗣️",
    "l": "envie d'en parler"
   },
   {
    "e": "🤔",
    "l": "questionnement"
   },
   {
    "e": "😌",
    "l": "soulagement"
   },
   {
    "e": "🙏",
    "l": "espoir"
   }
  ]
 },
 "missions": [
  {
   "table": 1,
   "zone": "NE intérieur",
   "verbe": "Relever",
   "texte": "les moments où une liberté de Nina n'est pas respectée.",
   "questions": [
    "Quelle liberté exactement (image, vie privée, sécurité, création) ?",
    "À quel moment cela commence-t-il ?"
   ],
   "sous_zones": [
    "Les moments relevés",
    "Quelle liberté ?",
    "Quand cela commence-t-il ?"
   ],
   "icone": "🔎",
   "places": 5
  },
  {
   "table": 2,
   "zone": "NE extérieur",
   "verbe": "Décrire",
   "texte": "ce que Nina ressent et les signaux qu'elle laisse.",
   "questions": [
    "Où apparaissent-ils (agenda, dessins, messages) ?",
    "Comment vous sentiriez-vous à sa place ?"
   ],
   "sous_zones": [
    "Ce que Nina ressent",
    "Les signaux",
    "À sa place, je…"
   ],
   "icone": "💭",
   "places": 4
  },
  {
   "table": 3,
   "zone": "NO intérieur",
   "verbe": "Identifier",
   "texte": "les actes des autres qui dépassent la limite.",
   "questions": [
    "Quel est l'élément déclencheur dans l'esprit des harceleurs ? Indice : recoupez les dates (l'agenda de Nina, la conversation de la classe, les posts d'Instalike). Que se passe-t-il le 3 novembre ?",
    "Est-ce une justification ?"
   ],
   "sous_zones": [
    "Les actes",
    "Le déclencheur",
    "Une justification ?"
   ],
   "icone": "🎯",
   "places": 5
  },
  {
   "table": 4,
   "zone": "NO extérieur",
   "verbe": "Distinguer",
   "texte": "la liberté d'expression du harcèlement.",
   "questions": [
    "Quand « c'est pour rire » cesse-t-il de l'être ?",
    "Liker ou partager, est-ce participer ?"
   ],
   "sous_zones": [
    "Expression ou harcèlement ?",
    "« C'est pour rire »",
    "Liker, partager"
   ],
   "icone": "⚖️",
   "places": 5
  },
  {
   "table": 5,
   "zone": "SO intérieur",
   "verbe": "Repérer",
   "texte": "les témoins : les adultes qui ont réagi, et les camarades qui ont vu sans agir.",
   "questions": [
    "Les adultes : pensez-vous qu'ils auraient dû agir autrement, ou qu'ils ont eu la bonne réaction ?",
    "Les camarades : qu'est-ce qui a pu les empêcher d'agir ?",
    "Les camarades : quels freins psychologiques ?"
   ],
   "sous_zones": [
    "Les adultes : la bonne réaction ?",
    "Les camarades témoins",
    "Ce qui les a empêchés d'agir"
   ],
   "icone": "👀",
   "places": 5
  },
  {
   "table": 6,
   "zone": "SO extérieur",
   "verbe": "Proposer",
   "texte": "ce qu'un témoin aurait pu faire, et à quel moment.",
   "questions": [
    "Quel geste simple ?",
    "Que risque-t-on à agir… et à ne pas agir ?"
   ],
   "sous_zones": [
    "Ce qu'un témoin aurait pu faire",
    "Un geste simple",
    "Agir, ne pas agir : les risques"
   ],
   "icone": "💡",
   "places": 4
  },
  {
   "table": 7,
   "zone": "SE intérieur",
   "verbe": "Retracer",
   "texte": "les moments où Nina aurait pu se tourner vers un adulte.",
   "questions": [
    "Vers lequel ?",
    "Qu'est-ce qui l'en a empêchée ?"
   ],
   "sous_zones": [
    "Les moments",
    "Vers quel adulte ?",
    "Ce qui l'en a empêchée"
   ],
   "icone": "🧭",
   "places": 3
  },
  {
   "table": 8,
   "zone": "SE extérieur",
   "verbe": "Comprendre",
   "texte": "la réaction de Nina et lister les ressources.",
   "questions": [
    "Que lui diriez-vous ?",
    "Qui contacter ?"
   ],
   "sous_zones": [
    "Comprendre sa réaction",
    "Que lui dire ?",
    "Qui contacter ?"
   ],
   "icone": "🤝",
   "places": 3
  }
 ],
 "carte": {
  "titre": "La liberté à l'épreuve du labyrinthe de Nina",
  "centre": "Ma liberté s'arrête là où commence celle des autres.",
  "centre_source": "DDHC 1789, art. 4 : « La liberté consiste à pouvoir faire tout ce qui ne nuit pas à autrui »",
  "nord": "Les libertés en jeu",
  "sud": "Les actions possibles",
  "est": "Nina",
  "ouest": "Les autres",
  "quadrants": {
   "NE": "Les libertés de Nina atteintes",
   "NO": "La liberté des autres qui dérape",
   "SO": "Ce que les témoins et adultes auraient pu faire",
   "SE": "Ce que Nina vit et aurait pu faire"
  },
  "anneau_interieur": "Les faits du jeu",
  "anneau_exterieur": "L'analyse, les ressentis, les propositions",
  "couleurs": [
   {
    "cle": "bleu",
    "hex": "#2563c9",
    "sens": "Fait observé dans le jeu"
   },
   {
    "cle": "orange",
    "hex": "#e8743b",
    "sens": "Liberté ou droit en jeu"
   },
   {
    "cle": "rouge",
    "hex": "#d6402b",
    "sens": "Émotion, ressenti"
   },
   {
    "cle": "violet",
    "hex": "#7a3e8f",
    "sens": "Personne impliquée"
   },
   {
    "cle": "vert",
    "hex": "#2fae6a",
    "sens": "Action, solution, ressource"
   },
   {
    "cle": "noir",
    "hex": "#161f33",
    "sens": "Décoration, titres, flèches (libre)"
   }
  ]
 },
 "harcelometre": {
  "echelle": [
   {
    "de": 0,
    "a": 2,
    "titre": "Pas du harcèlement, ou bonne réaction"
   },
   {
    "de": 3,
    "a": 5,
    "titre": "Conflit ou maladresse, à surveiller"
   },
   {
    "de": 6,
    "a": 8,
    "titre": "Harcèlement"
   },
   {
    "de": 9,
    "a": 10,
    "titre": "Harcèlement grave : alerter tout de suite"
   }
  ],
  "criteres": [
   "Est-ce répété ?",
   "Y a-t-il un rapport de force ?",
   "Une intention de nuire, ou un effet de souffrance ?",
   "Une diffusion, un public ?"
  ],
  "situations": [
   {
    "id": "s10",
    "texte": "Faire une blague, une fois, qui fait rire toute la classe, y compris la personne visée",
    "lien": "Contraste",
    "attendu": "0–2 / 3–5 (débat)",
    "actif": true,
    "loi": {
     "titre": "Pas de délit : c'est la liberté d'expression",
     "texte": "Une blague, une seule fois, que la personne visée prend bien, n'est ni du harcèlement ni une infraction. Le harcèlement suppose une répétition, ou plusieurs personnes qui s'y mettent. Attention quand même : rire avec les autres n'est pas toujours rire de bon cœur.",
     "risque": "Rien, tant que la blague reste isolée. Mais si elle vise l'origine, la religion, le sexe, l'orientation sexuelle ou un handicap, c'est une injure discriminatoire, punissable même « pour rire ».",
     "demarches": "Si la même blague revient chaque jour, ce n'est plus une blague : en parler.",
     "source": "Code pénal, art. 222-33-2-2 (la répétition) ; loi du 29 juillet 1881 (l'injure)."
    }
   },
   {
    "id": "s1",
    "texte": "Organiser un vote en ligne « like la personne que tu aimes le moins » avec des photos de la classe",
    "lien": "Direct",
    "attendu": "9–10",
    "actif": true,
    "loi": {
     "titre": "Harcèlement scolaire, en ligne, et droit à l'image",
     "texte": "Exposer des camarades au jugement de tous, avec leur photo, c'est s'en prendre à leur dignité devant un public. Celui qui organise entraîne les autres. Et utiliser la photo de quelqu'un sans son accord porte atteinte à son droit à l'image.",
     "risque": "Harcèlement scolaire : jusqu'à 3 ans de prison et 45 000 € d'amende ; 10 ans et 150 000 € si la victime se suicide ou tente de le faire. Le juge peut aussi suspendre les comptes de réseaux sociaux de l'auteur. Droit à l'image : retrait et dommages et intérêts. Au lycée : conseil de discipline.",
     "demarches": "Ne pas voter, ne pas partager. Faire une capture (date, nom du compte), signaler la publication, prévenir la CPE ou appeler le 3018, qui peut faire retirer le contenu.",
     "source": "Code pénal, art. 222-33-2-3 et 131-35-1 ; Code civil, art. 9."
    }
   },
   {
    "id": "s18",
    "texte": "Dire « arrête, ce n'est pas drôle » à quelqu'un qui se moque",
    "lien": "Témoin",
    "attendu": "0–2 ✅",
    "actif": true,
    "loi": {
     "titre": "Le bon réflexe",
     "texte": "Personne ne peut te reprocher de défendre quelqu'un. Le témoin qui réagit prive le harceleur du public dont il a besoin : souvent, il s'arrête quand les rires s'arrêtent.",
     "risque": "Aucun. Et si tu deviens la cible à ton tour, c'est du harcèlement : ça se signale.",
     "demarches": "Le dire calmement, sans insulter ni bousculer (sinon on passe du mauvais côté), puis en parler à un adulte.",
     "source": "Programme pHARe de l'Éducation nationale : le rôle des témoins."
    }
   },
   {
    "id": "s6",
    "texte": "Donner à quelqu'un le code d'accès aux créations de son amie",
    "lien": "Direct",
    "attendu": "3–5 (débat)",
    "actif": true,
    "loi": {
     "titre": "Trahir un secret, ou ouvrir la porte d'un compte ?",
     "texte": "Se connecter au compte de quelqu'un sans son accord est un délit, même si on connaît le mot de passe. Celui qui donne le code en sachant ce qu'on va en faire peut être poursuivi comme complice.",
     "risque": "Accès frauduleux à un système informatique : jusqu'à 3 ans et 100 000 €. Si des contenus sont modifiés ou supprimés : jusqu'à 5 ans et 150 000 €.",
     "demarches": "Ne jamais donner un code, même à son meilleur ami. Victime : changer ses mots de passe, activer la double authentification.",
     "source": "Code pénal, art. 323-1 et 121-7 (complicité)."
    }
   },
   {
    "id": "s3",
    "texte": "Bousculer la même élève à chaque cours de sport, quand le prof ne regarde pas",
    "lien": "Direct",
    "attendu": "9–10",
    "actif": true,
    "loi": {
     "titre": "Violences volontaires, et harcèlement scolaire",
     "texte": "Une bousculade « pour rien » est déjà une violence. Répétée, ciblée, cachée de l'adulte : tous les critères du harcèlement sont réunis (répétition, rapport de force, intention).",
     "risque": "Violences dans un établissement scolaire, même sans blessure : jusqu'à 3 ans et 45 000 €. Harcèlement scolaire : 3 ans et 45 000 €, 5 ans et 75 000 € si l'incapacité de travail (ITT) dépasse 8 jours. Au lycée : conseil de discipline, exclusion possible.",
     "demarches": "La victime peut faire constater ses blessures par un médecin (certificat, ITT). Les témoins le disent au professeur d'EPS ou à la CPE.",
     "source": "Code pénal, art. 222-13 et 222-33-2-3."
    }
   },
   {
    "id": "s21",
    "texte": "Prévenir la CPE qu'une élève est mise à l'écart",
    "lien": "Adulte ressource",
    "attendu": "0–2 ✅ (ce n'est pas « balancer »)",
    "actif": true,
    "loi": {
     "titre": "Ce n'est pas « balancer », c'est protéger",
     "texte": "La loi donne à chaque élève le droit à une scolarité sans harcèlement. Une fois prévenue, la CPE doit agir : écouter la victime, la protéger, entendre les auteurs, prévenir les familles (protocole pHARe). On peut demander que son nom ne soit pas cité.",
     "risque": "Aucun pour celui qui alerte.",
     "demarches": "CPE, professeur principal, infirmière, ou le 3018. Dire : qui, quoi, depuis quand, où.",
     "source": "Code de l'éducation, art. L511-3-1."
    }
   },
   {
    "id": "s2",
    "texte": "Liker ce vote « juste pour voir »",
    "lien": "Direct (témoins)",
    "attendu": "6–8",
    "actif": true,
    "loi": {
     "titre": "Un like, c'est participer",
     "texte": "Le vote n'existe que parce que des gens votent. La loi vise aussi le harcèlement « en meute » : plusieurs personnes, chacune une seule fois, qui savent qu'elles s'ajoutent aux autres. Chaque like fait grandir l'humiliation.",
     "risque": "Harcèlement scolaire, y compris à plusieurs : jusqu'à 3 ans et 45 000 €. Le juge regarde le rôle de chacun : l'organisateur n'est pas jugé comme celui qui a liké une fois, mais liker n'est pas neutre.",
     "demarches": "Ne pas liker, ne pas partager, ne pas commenter. Signaler. Si tu as liké : retire-le, et dis-le à un adulte.",
     "source": "Code pénal, art. 222-33-2-2 (harcèlement à plusieurs, loi du 3 août 2018) et 222-33-2-3."
    }
   },
   {
    "id": "s7",
    "texte": "Se disputer une fois avec une amie et se dire des mots durs",
    "lien": "Contraste",
    "attendu": "3–5",
    "actif": true,
    "loi": {
     "titre": "Un conflit, pas du harcèlement",
     "texte": "Entre deux amies, à égalité, une seule fois : pas de répétition, pas de rapport de force. C'est un conflit, qui se règle en se parlant, parfois avec l'aide d'un médiateur.",
     "risque": "Pas de délit de harcèlement. Une insulte en privé reste une contravention (injure non publique : 38 € d'amende au plus).",
     "demarches": "Laisser redescendre, puis se parler. Si les mots durs reviennent chaque jour, ou si d'autres s'en mêlent, ça change de nature.",
     "source": "Code pénal, art. R621-2."
    }
   },
   {
    "id": "s4",
    "texte": "Monter un faux rendez-vous pour se moquer de quelqu'un",
    "lien": "Direct",
    "attendu": "6–8",
    "actif": true,
    "loi": {
     "titre": "Une humiliation : la loi regarde la suite",
     "texte": "Une fois, sans diffusion : pas forcément un délit, mais une vraie humiliation, que le lycée peut sanctionner. Filmée et postée : atteinte au droit à l'image. Une moquerie de plus dans une série : harcèlement.",
     "risque": "Si une vidéo circule : retrait et dommages et intérêts. Si ça s'ajoute à d'autres moqueries : harcèlement scolaire, jusqu'à 3 ans et 45 000 €.",
     "demarches": "Ne pas jouer le jeu, prévenir la personne visée. Si une vidéo circule : capture, signalement, 3018.",
     "source": "Code civil, art. 9 ; Code pénal, art. 222-33-2-3."
    }
   },
   {
    "id": "s16",
    "texte": "S'arranger pour que personne ne s'assoie avec la même élève à la cantine, chaque jour",
    "lien": "Isolement",
    "attendu": "6–8",
    "actif": true,
    "loi": {
     "titre": "Isoler quelqu'un, c'est une forme de harcèlement",
     "texte": "Pas un coup, pas un mot, et pourtant : organiser l'exclusion de quelqu'un, chaque jour, dégrade ses conditions de vie. La loi parle de « propos ou comportements répétés » : mettre à l'écart en est un.",
     "risque": "Harcèlement scolaire : jusqu'à 3 ans et 45 000 €, davantage si la santé de la victime est atteinte. Celui qui organise est visé en premier.",
     "demarches": "S'asseoir avec elle : c'est le geste qui casse le mécanisme. Prévenir la CPE ou la vie scolaire.",
     "source": "Code pénal, art. 222-33-2-3 ; Code de l'éducation, art. L511-3-1."
    }
   },
   {
    "id": "s5",
    "texte": "Modifier les dessins de quelqu'un et les montrer à la classe",
    "attendu": "6–8",
    "actif": false,
    "loi": {
     "titre": "Abîmer l'œuvre de quelqu'un",
     "texte": "Un dessin appartient à son auteur, même élève : on n'a pas le droit de le modifier sans son accord, ni de le diffuser. S'en servir pour le ridiculiser devant la classe, et recommencer, c'est du harcèlement.",
     "risque": "Atteinte au droit d'auteur : réparation du préjudice. Répété : harcèlement scolaire, jusqu'à 3 ans et 45 000 €.",
     "demarches": "Rendre l'original, s'excuser. Victime : en parler au professeur.",
     "source": "Code de la propriété intellectuelle, art. L121-1 ; Code pénal, art. 222-33-2-3."
    }
   },
   {
    "id": "s20",
    "texte": "Faire une capture d'écran pour garder une preuve",
    "attendu": "0–2 ✅",
    "actif": false,
    "loi": {
     "titre": "Garder des preuves : oui, et c'est utile",
     "texte": "Une capture faite pour se défendre ou défendre quelqu'un n'est pas une faute : c'est ce que demandent la police et le 3018. On la garde pour soi ou on la remet à un adulte, on ne la fait pas circuler.",
     "risque": "Aucun si elle sert de preuve. La diffuser pour humilier, c'est autre chose.",
     "demarches": "Capturer avec la date, le nom du compte, l'adresse de la page. La ranger dans le coffre-fort de l'appli 3018, ou la montrer à un adulte.",
     "source": "Conseils du 3018 et de la plateforme Pharos."
    }
   },
   {
    "id": "s15",
    "texte": "Diffuser une photo de quelqu'un sans son accord pour s'en moquer",
    "attendu": "9–10",
    "actif": false,
    "loi": {
     "titre": "Droit à l'image : chacun décide de son image",
     "texte": "Toute personne peut s'opposer à la diffusion de son image. Publier la photo de quelqu'un pour s'en moquer porte atteinte à sa vie privée ; si elle a été prise dans un lieu privé (chambre, vestiaire, toilettes), c'est un délit.",
     "risque": "Photo prise ou diffusée sans accord dans un lieu privé : jusqu'à 1 an et 45 000 €. Image intime : 2 ans et 60 000 €. Montage ou image truquée (IA comprise) : 1 an et 15 000 €, 2 ans et 45 000 € en ligne. Plus les dommages et intérêts, et le harcèlement si ça se répète.",
     "demarches": "Demander le retrait à l'auteur, signaler à la plateforme, appeler le 3018 (les plateformes doivent traiter ses demandes en priorité). Porter plainte au commissariat ou à la gendarmerie. Contenu illégal : signalement sur internet-signalement.gouv.fr (Pharos).",
     "source": "Code civil, art. 9 ; Code pénal, art. 226-1, 226-2, 226-2-1 et 226-8."
    }
   },
   {
    "id": "s19",
    "texte": "Envoyer un message de soutien à la personne visée",
    "attendu": "0–2 ✅",
    "actif": false,
    "loi": {
     "titre": "Soutenir, c'est protéger",
     "texte": "Le sentiment d'être seul est ce qui fait le plus de mal. Un message de soutien rappelle à la victime qu'elle n'y est pour rien et qu'on peut l'aider.",
     "risque": "Aucun.",
     "demarches": "« Je suis avec toi, ce n'est pas normal. Tu veux qu'on en parle à quelqu'un ? » Et lui donner le 3018.",
     "source": ""
    }
   },
   {
    "id": "s9",
    "texte": "Donner chaque jour un surnom que la personne a déjà dit ne pas aimer",
    "attendu": "6–8",
    "actif": false,
    "loi": {
     "titre": "La répétition fait le harcèlement",
     "texte": "Un surnom, une fois, ça peut passer. Chaque jour, alors que la personne a dit stop : c'est exactement la définition du harcèlement, des propos répétés qui dégradent ses conditions de vie. S'il vise le physique, l'origine ou le genre, il est en plus discriminatoire.",
     "risque": "Harcèlement scolaire : jusqu'à 3 ans et 45 000 €. Au lycée : sanctions disciplinaires.",
     "demarches": "Victime : dire stop clairement, puis en parler à un adulte. Témoins : ne pas reprendre le surnom, ne pas rire.",
     "source": "Code pénal, art. 222-33-2-3."
    }
   },
   {
    "id": "s17",
    "texte": "Envoyer des messages insultants en privé, tous les soirs",
    "attendu": "9–10",
    "actif": false,
    "loi": {
     "titre": "Le harcèlement ne s'arrête pas à la grille du lycée",
     "texte": "En privé ne veut pas dire sans conséquence. Le soir, chez soi, sur son téléphone : la victime n'a plus de refuge. Le harcèlement scolaire vaut aussi en ligne, dès que l'auteur est du même établissement.",
     "risque": "Harcèlement scolaire : jusqu'à 3 ans et 45 000 €. Messages malveillants répétés : 1 an et 15 000 €. Le juge peut suspendre les comptes de réseaux sociaux de l'auteur jusqu'à 6 mois.",
     "demarches": "Ne pas répondre, faire des captures, bloquer et signaler, en parler à un adulte, appeler le 3018. Les captures serviront si on porte plainte.",
     "source": "Code pénal, art. 222-16, 222-33-2-3 et 131-35-1."
    }
   },
   {
    "id": "s14",
    "texte": "Créer un faux compte au nom de quelqu'un",
    "attendu": "9–10",
    "actif": false,
    "loi": {
     "titre": "Usurpation d'identité : un délit à part entière",
     "texte": "Se faire passer pour quelqu'un pour nuire à sa réputation ou à sa tranquillité est puni par la loi, y compris en ligne, même « pour rire ».",
     "risque": "Jusqu'à 1 an et 15 000 €, et le harcèlement en plus si les publications se répètent.",
     "demarches": "Signaler le faux compte à la plateforme (« se fait passer pour moi ») ; le 3018 peut obtenir sa fermeture. Garder des captures. Plainte possible.",
     "source": "Code pénal, art. 226-4-1."
    }
   },
   {
    "id": "s22",
    "texte": "Bloquer et signaler un compte qui insulte",
    "attendu": "0–2 ✅",
    "actif": false,
    "loi": {
     "titre": "Un droit, et une obligation pour la plateforme",
     "texte": "Le règlement européen sur les services numériques (DSA) oblige les plateformes à traiter les signalements et à retirer rapidement les contenus illicites.",
     "risque": "Aucun.",
     "demarches": "Faire une capture d'abord (le contenu peut disparaître), puis bloquer et signaler. Si rien ne bouge : 3018, Pharos.",
     "source": "Règlement (UE) 2022/2065 sur les services numériques."
    }
   },
   {
    "id": "s23",
    "texte": "Appeler le 3018",
    "attendu": "0–2 ✅",
    "actif": false,
    "loi": {
     "titre": "Le 3018 : gratuit, anonyme, efficace",
     "texte": "Des écoutants de l'association e-Enfance, 7 jours sur 7. Ils conseillent, et peuvent faire retirer des contenus : les plateformes doivent traiter leurs demandes en priorité (« signaleur de confiance »).",
     "risque": "Aucun.",
     "demarches": "Par téléphone, par tchat sur 3018.fr, ou dans l'appli 3018 (avec un coffre-fort pour les preuves).",
     "source": "Rapport de transparence 2025 d'e-Enfance/3018.",
     "chiffre": "En 2025, le 3018 a reçu 124 500 sollicitations et transmis 4 150 demandes de suppression de contenus ou de comptes, dont 3 326 pour des victimes mineures."
    }
   },
   {
    "id": "s8",
    "texte": "Ne pas inviter quelqu'un à son anniversaire",
    "attendu": "0–2 / 3–5",
    "actif": false,
    "loi": {
     "titre": "On choisit ses amis",
     "texte": "On a le droit de ne pas inviter tout le monde : ce n'est ni un délit ni du harcèlement. Sauf si l'exclusion est organisée, répétée, affichée pour blesser (« tout le monde sauf elle », photos postées pour qu'elle les voie).",
     "risque": "Aucun, en soi.",
     "demarches": "Rester discret sur la fête devant ceux qui ne sont pas invités.",
     "source": ""
    }
   },
   {
    "id": "s11",
    "texte": "Critiquer avec des arguments l'exposé d'un camarade",
    "attendu": "0–2",
    "actif": false,
    "loi": {
     "titre": "Critiquer un travail, pas une personne",
     "texte": "Critiquer avec des arguments, c'est ce qu'on apprend à faire en classe, et c'est la liberté d'expression. La limite : l'insulte, la moquerie sur la personne.",
     "risque": "Aucun.",
     "demarches": "Critiquer le travail, pas la personne ; proposer une piste pour l'améliorer.",
     "source": "Déclaration des droits de l'homme et du citoyen (1789), art. 11."
    }
   },
   {
    "id": "s12",
    "texte": "Recevoir une mauvaise note d'un professeur",
    "attendu": "0–2",
    "actif": false,
    "loi": {
     "titre": "Une évaluation n'est pas du harcèlement",
     "texte": "Une note évalue un travail, selon des critères. Un adulte du lycée peut, lui aussi, être auteur de harcèlement scolaire (humiliations répétées, propos blessants), mais une mauvaise note, seule, n'en est pas.",
     "risque": "Aucun.",
     "demarches": "Demander des explications au professeur, calmement ; le professeur principal ou les parents peuvent relayer.",
     "source": "Code pénal, art. 222-33-2-3 (élèves et personnels)."
    }
   },
   {
    "id": "s13",
    "texte": "Quitter un groupe de discussion",
    "attendu": "0–2",
    "actif": false,
    "loi": {
     "titre": "On a le droit de partir",
     "texte": "Quitter un groupe, c'est user de sa liberté. C'est parfois la meilleure réponse quand un groupe devient le lieu des moqueries.",
     "risque": "Aucun.",
     "demarches": "Avant de partir, si des messages visent quelqu'un : une capture, et un adulte prévenu.",
     "source": ""
    }
   }
  ],
  "loi_note": "Peines maximales prévues pour un majeur. Entre 13 et 18 ans, la prison encourue est en principe divisée par deux.",
  "loi_reperes": [
   {
    "titre": "⚖️ Un délit depuis 2022",
    "texte": "La loi du 2 mars 2022 fait du harcèlement scolaire un délit : des propos ou comportements répétés contre un élève, par un élève ou un adulte du même établissement, qui dégradent ses conditions de vie. Dans la cour, sur le trajet ou le soir sur les réseaux. Jusqu'à 3 ans de prison et 45 000 € d'amende ; 5 ans et 75 000 € si l'incapacité de travail (ITT) dépasse 8 jours ; 10 ans et 150 000 € si la victime se suicide ou tente de le faire."
   },
   {
    "titre": "👥 À plusieurs, chacun compte",
    "texte": "Il y a harcèlement même si chacun n'a agi qu'une fois, quand plusieurs personnes s'y mettent ensemble, ou les unes après les autres en sachant qu'elles s'ajoutent (« raid », loi de 2018)."
   },
   {
    "titre": "🧒 Mineur, mais responsable",
    "texte": "Dès 13 ans, on peut être jugé et condamné. La prison encourue est en principe divisée par deux (à partir de 16 ans, le juge peut l'écarter, à titre exceptionnel). Le tribunal pour enfants privilégie les mesures éducatives. Les dommages et intérêts sont payés par les parents."
   },
   {
    "titre": "🏫 Et au lycée",
    "texte": "En plus de la justice, et sans l'attendre : conseil de discipline, exclusion temporaire ou définitive. Le lycée doit agir dès qu'il est prévenu (protocole pHARe)."
   },
   {
    "titre": "📵 Privé de réseaux",
    "texte": "Depuis la loi de 2024 sur l'espace numérique, le juge peut interdire à un auteur de cyberharcèlement d'utiliser ses comptes de réseaux sociaux pendant 6 mois (1 an en récidive)."
   },
   {
    "titre": "🧾 Que faire ?",
    "texte": "Parler à un adulte (CPE, professeur, infirmière, parents). Garder des preuves : captures avec la date, le nom du compte, le lien. Signaler sur la plateforme. Appeler le 3018. Porter plainte au commissariat ou à la gendarmerie, avec un parent ou un adulte de confiance ; un certificat médical (ITT) appuie la plainte."
   }
  ],
  "chiffres": [
   {
    "valeur": "2 %",
    "texte": "des lycéens se disent harcelés, 4 % des collégiens, 3 % des écoliers.",
    "source": "Enquête nationale du ministère de l'Éducation nationale, novembre 2025 (publiée en juin 2026)"
   },
   {
    "valeur": "37 %",
    "texte": "des 6-18 ans disent avoir déjà subi une forme de harcèlement ou de cyberharcèlement.",
    "source": "Baromètre Caisse d'Épargne – e-Enfance/3018, mai 2025"
   },
   {
    "valeur": "124 500",
    "texte": "sollicitations reçues par le 3018 en 2025 ; 4 150 demandes de suppression de contenus ou de comptes.",
    "source": "Rapport de transparence 2025 d'e-Enfance/3018"
   }
  ],
  "chiffres_question": "2 % ou 37 % ? Les deux enquêtes ne posent pas la même question : l'une compte les élèves harcelés au moment de l'enquête, avec une définition stricte ; l'autre, ceux qui ont subi au moins une fois une forme de harcèlement, à l'école ou en ligne. Qu'en pensez-vous ?"
 },
 "enquete": {
  "questions": [
   {
    "id": "q1",
    "texte": "As-tu déjà été dans la situation de Nina, même un peu ?",
    "choix": [
     "oui",
     "non",
     "je préfère ne pas répondre"
    ]
   },
   {
    "id": "q2",
    "texte": "As-tu déjà été témoin d'une situation de ce type ?",
    "choix": [
     "oui",
     "non",
     "je préfère ne pas répondre"
    ]
   },
   {
    "id": "q3",
    "texte": "As-tu déjà participé, même sans le vouloir (like, partage, rire) ?",
    "choix": [
     "oui",
     "non",
     "je préfère ne pas répondre"
    ]
   },
   {
    "id": "q4",
    "texte": "Après cette séance, saurais-tu vers qui te tourner ?",
    "choix": [
     "oui",
     "non",
     "je ne sais pas"
    ]
   }
  ],
  "temoignage": "Témoignage libre, anonyme et facultatif.",
  "mention": "Si tu veux qu'un adulte vienne te voir, utilise le cadre « J'ai besoin d'en parler », qui n'est pas anonyme."
 },
 "numeros": [
  {
   "numero": "3018",
   "sens": "Harcèlement et cyberharcèlement",
   "icone": "💬",
   "qui": "Des écoutants de l'association e-Enfance, spécialistes du harcèlement. Gratuit, anonyme et confidentiel, 7 jours sur 7 de 9 h à 23 h ; aussi par tchat sur 3018.fr et dans l'appli 3018.",
   "quand": "Tu es harcelé·e, à l'école ou en ligne, ou tu en es témoin. Ils peuvent aussi faire retirer une photo ou fermer un compte."
  },
  {
   "numero": "3114",
   "sens": "Prévention du suicide",
   "icone": "💙",
   "qui": "Des infirmiers et des psychologues formés, 24 h sur 24, 7 jours sur 7. Gratuit et confidentiel.",
   "quand": "Tu as des idées noires, tu penses à mourir, ou tu t'inquiètes pour quelqu'un."
  },
  {
   "numero": "119",
   "sens": "Enfance en danger",
   "icone": "🧒",
   "qui": "Allô Enfance en danger : des écoutants professionnels, 24 h sur 24, 7 jours sur 7. Gratuit, et l'appel n'apparaît pas sur les factures.",
   "quand": "Tu subis des violences, à la maison ou ailleurs, ou tu penses qu'un autre mineur est en danger."
  },
  {
   "numero": "17",
   "sens": "Danger immédiat",
   "icone": "🚨",
   "qui": "La police ou la gendarmerie. Depuis un portable, le 112 marche aussi ; par SMS, le 114.",
   "quand": "Quelqu'un est en danger tout de suite : une agression, une menace grave en cours."
  }
 ],
 "videos": [
  {
   "titre": "Et si l'autre c'était toi ?",
   "mp4": "",
   "lien": "",
   "credits": "Ministère de l'Éducation nationale — campagne #NonAuHarcèlement 2022-2023",
   "note": ""
  },
  {
   "titre": "À plusieurs, on est plus fort contre le harcèlement !",
   "mp4": "",
   "lien": "",
   "credits": "MAE — campagne Non au harcèlement",
   "note": "⚠️ Cette vidéo cite le 3020 : ce numéro a été remplacé par le 3018, aujourd'hui le numéro national contre le harcèlement."
  }
 ],
 "aide": {
  "titre": "J'ai besoin d'en parler",
  "avertissement": "Ce message n'est pas anonyme : il sera lu par les deux enseignants de la séance pour pouvoir venir te voir.",
  "cases": [
   "Cette activité me met mal à l'aise",
   "Je me sens concerné·e",
   "J'aimerais parler à un adulte"
  ]
 }
};
