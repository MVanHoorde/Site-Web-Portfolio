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
