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
