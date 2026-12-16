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

  /* pourquoi lui utilise Claude : pour, contre, et les mesures */
  avis: {
    titre: 'Pourquoi j’utilise Claude',
    moiTitre: 'Ce qui me convainc',
    moi: ['Un feeling, à force d’échanger : plus factuel dans sa façon de répondre.', 'Il comprend souvent ce que j’ai en tête, et va au bout d’un long travail.', 'Une profusion d’idées, qui m’interroge.', 'La protection de la jeunesse : pas de compte avant 18 ans.'],
    reservesTitre: 'Mes réserves',
    reserves: ['J’ai bien moins utilisé ChatGPT et Copilot : je ne suis pas un spécialiste.', 'Une entreprise américaine.', 'Un développement effréné, alors qu’elle dit vouloir freiner.'],
    testsTitre: 'Les mesures',
    tests: [
      { valeur: '79 %', texte: 'de réponses exactes : 1er d’un test de connaissances' },
      { valeur: '59 %', texte: 'd’inventions quand il ne sait pas. Gemini : 14 %.', alerte: true },
      { valeur: '0', texte: 'publicité. ChatGPT gratuit en affiche.' }
    ],
    chute: 'Aucune ne dispense de vérifier.',
    petit: 'Test AA-Omniscience 1.1, Claude Fable 5.2 (compte payant), lu le 15/12/2026.'
  },

  outils: [
    { id: 'claude', icone: '✳️', nom: 'Claude', societe: 'Anthropic, États-Unis',
      moi: 'Mon outil de tous les jours. Il a écrit le code de tout ce que vous voyez.',
      fort: 'Fabriquer une page, un exercice interactif, reprendre un long document.',
      limite: 'Pas d’images : des schémas et des pages. Le compte gratuit a des quotas.',
      age: '18 ans. Donc pas pour nos élèves.',
      entrainement: 'Vos échanges peuvent servir à l’entraîner. À refuser : Paramètres, Confidentialité.',
      lien: 'https://claude.ai' },
    { id: 'chatgpt', icone: '💬', nom: 'ChatGPT', societe: 'OpenAI, États-Unis',
      moi: 'Pour créer des images, là où Claude ne sait pas faire.',
      fort: 'Les images : c’est ChatGPT Images 2.6, un modèle distinct de celui qui écrit.',
      limite: 'Publicité dans les comptes gratuits en France depuis août 2026.',
      age: '13 ans, avec accord parental avant 18 ans.',
      entrainement: 'Vos échanges peuvent servir à l’entraîner. À refuser : Paramètres, Gestion des données.',
      lien: 'https://chatgpt.com' },
    { id: 'notebook', icone: '📚', nom: 'NotebookLM', devenu: 'Gemini Notebook', societe: 'Google, États-Unis',
      moi: 'Mon préféré pour réviser à partir de ses propres cours.',
      fort: 'Il répond à partir de vos documents, et montre le passage.',
      limite: 'Il ne connaît que ce que vous lui donnez.',
      age: 'Compte Google : 15 ans en France.',
      entrainement: 'Vos documents ne l’entraînent pas, sauf si vous envoyez un avis.',
      lien: 'https://notebooklm.google.com' },
    { id: 'canva', icone: '🖼️', nom: 'Canva', societe: 'Canva, Australie',
      moi: 'Pour les visuels, quand il me manque une image.',
      fort: 'La mise en page : affiche, diaporama, infographie.',
      limite: 'Ce n’est pas un outil pour chercher ou vérifier.',
      age: '13 ans ; Canva Éducation passe par l’établissement.',
      entrainement: '',
      lien: 'https://www.canva.com/fr_fr/education/' },
    { id: 'mistral', icone: '🗺️', nom: 'Le Chat', devenu: 'Vibe', societe: 'Mistral, France',
      moi: 'Celui que je préfère pour la souveraineté.',
      fort: 'Société française, données en Europe par défaut.',
      limite: 'Derrière les meilleurs dans les tests. Des transferts hors d’Europe restent possibles.',
      age: '13 ans, avec accord parental.',
      entrainement: 'Vos échanges peuvent servir à l’entraîner. À refuser dans les réglages de confidentialité.',
      lien: 'https://chat.mistral.ai' },
    { id: 'gemini', icone: '✨', nom: 'Gemini', societe: 'Google, États-Unis',
      moi: 'Je l’utilise très peu.',
      fort: 'Quand il ne sait pas, il le dit plus souvent que les autres.',
      limite: 'Des échanges peuvent être relus par des personnes, selon vos réglages.',
      age: 'Compte Google : 15 ans en France.',
      entrainement: 'À refuser dans le réglage « Historique ».',
      lien: 'https://gemini.google.com' },
    { id: 'copilot', icone: '🪟', nom: 'Copilot', societe: 'Microsoft, États-Unis',
      moi: 'Je l’utilise très peu.',
      fort: 'Il est déjà là, dans Word, Excel et Teams.',
      limite: 'Les règles changent selon le compte : personnel ou établissement.',
      age: '13 ans, parfois plus.',
      entrainement: '',
      lien: 'https://copilot.microsoft.com' }
  ],

  regles: {
    titre: 'Avant de commencer',
    liste: [
      { icone: '🌍', texte: 'Je n’y mets que ce qui pourrait être public.' },
      { icone: '🚫', texte: 'Aucun nom, aucune copie signée, aucun bulletin.' },
      { icone: '⚙️', texte: 'Je refuse l’entraînement dans les réglages.' },
      { icone: '🧒', texte: 'On ne demande jamais à un élève de créer un compte.' },
      { icone: '🔎', texte: 'Je vérifie avant de m’en servir.' }
    ],
    source: 'Cadre d’usage de l’IA en éducation, ministère, juin 2025.'
  },

  sources: [
    { t: 'Claude : conditions (18 ans)', u: 'https://www.anthropic.com/legal/consumer-terms' },
    { t: 'Claude : sans publicité', u: 'https://www.anthropic.com/news/claude-is-a-space-to-think' },
    { t: 'ChatGPT : publicité en Europe', u: 'https://openai.com/fr-FR/index/chatgpt-ads-expands-across-europe' },
    { t: 'ChatGPT : notes de version (Images 2.6)', u: 'https://help.openai.com/en/articles/6825453-chatgpt-release-notes' },
    { t: 'NotebookLM devient Gemini Notebook', u: 'https://blog.google/innovation-and-ai/products/gemini-notebook/notebooklm-gemini-notebook' },
    { t: 'Google : âge du compte', u: 'https://support.google.com/accounts/answer/1350409?hl=fr' },
    { t: 'Le Chat devient Vibe', u: 'https://help.mistral.ai/en/articles/682992-le-chat-is-now-vibe' },
    { t: 'Mistral : où sont les données', u: 'https://help.mistral.ai/en/articles/347629-where-do-you-store-my-data-or-my-organization-s-data' },
    { t: 'Test AA-Omniscience', u: 'https://artificialanalysis.ai/evaluations/omniscience' },
    { t: 'Cadre d’usage du ministère (copie académique)', u: 'https://philosophie.ac-normandie.fr/IMG/pdf/ia-education.pdf' }
  ]
};
