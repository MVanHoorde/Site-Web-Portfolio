/* ============================================================
 *  vie.js — la vie du hub après la séance (page ensemble.html)
 *
 *  C'est LE fichier à compléter après chaque midi. Loïc dit à Claude
 *  « ajoute le compte rendu de mardi », Claude ajoute une entrée en TÊTE
 *  de la bonne liste, Loïc relit, puis publie.
 *
 *  🔴 Site public : aucun nom d'élève, aucun nom de collègue (une équipe
 *  ou une matière suffit), aucun nom d'établissement. Une demande reçue
 *  par le formulaire ne se recopie ici qu'avec l'accord de son auteur.
 *
 *  Une liste vide affiche sa phrase « vide » (« echanges » vide : la
 *  partie « On en parle » ne s'affiche pas) ; une entrée dont le titre
 *  commence par [ n'est jamais montrée.
 *
 *  rendezvous   { date: '2027-01-12', heure: '12 h 45', lieu: 'CDI',
 *                 sorte: 'tests', titre: '…', texte: '…' }
 *               (sorte : un id de seance/contenus/suite.js ; une date
 *               passée quitte la page d'elle-même)
 *  comptes      { date: '2027-01-12', titre: '…', points: ['…', '…'],
 *                 lien?: { t: '…', u: '…' } }
 *  decouvertes  { date, icone, titre, texte, lien?: { t, u } }
 *  projets      { icone, titre, equipe, etat: 'idée' | 'en cours' | 'fini',
 *                 texte, lien? }
 *  echanges     { date, question, reponse }
 * ============================================================ */
window.FORMATION_VIE = {
  maj: '2026-12-15',

  rendezvous: [],
  comptes: [],

  // trois vraies nouveautés, sources lues le 15/12/2026
  decouvertes: [
    { date: '2026-12-15', icone: '📚', titre: 'NotebookLM a changé de nom', texte: 'Il s’appelle Gemini Notebook depuis juillet. Même outil : il répond à partir de vos documents.',
      lien: { t: 'L’annonce de Google (en anglais)', u: 'https://blog.google/innovation-and-ai/products/gemini-notebook/notebooklm-gemini-notebook' } },
    { date: '2026-12-15', icone: '🗺️', titre: 'Le Chat s’appelle Vibe', texte: 'L’IA française de Mistral a changé de nom en mai. Vos conversations suivent.',
      lien: { t: 'La page d’aide de Mistral (en anglais)', u: 'https://help.mistral.ai/en/articles/682992-le-chat-is-now-vibe' } },
    { date: '2026-12-15', icone: '📢', titre: 'De la publicité dans ChatGPT', texte: 'Les comptes gratuits en affichent, en France, depuis la fin août.',
      lien: { t: 'L’annonce d’OpenAI', u: 'https://openai.com/fr-FR/index/chatgpt-ads-expands-across-europe' } }
  ],

  projets: [],
  echanges: [],

  vide: {
    rendezvous: 'Les dates s’afficheront ici.',
    comptes: 'Après chaque rendez-vous, l’essentiel en quelques lignes.',
    projets: 'Le premier sera peut-être le vôtre.'
  }
};
