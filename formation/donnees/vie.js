/* ============================================================
 *  vie.js — la vie du hub après la séance (index.html, ensemble.html)
 *
 *  C'est LE fichier à compléter après chaque midi. Loïc dit à Claude
 *  « ajoute le compte rendu de mardi », Claude ajoute une entrée en TÊTE
 *  de la bonne liste, Loïc relit, puis publie.
 *
 *  🔴 Site public : aucun nom d'élève, aucun nom de collègue (une équipe
 *  ou une matière suffit), aucun nom d'établissement. Une demande reçue
 *  par le formulaire ne se recopie ici qu'avec l'accord de son auteur ; un
 *  travail mené avec un collègue, quand il est fini et avec son accord.
 *
 *  « rendezvous » et « projets » vides affichent leur phrase « vide » ;
 *  toute autre liste vide cache sa partie et son lien en haut de page ;
 *  une entrée dont le titre commence par [ n'est jamais montrée.
 *
 *  rendezvous   { date: '2027-01-12', heure: '12 h 45', lieu: 'CDI',
 *                 sorte: 'tests', titre: '…', texte: '…' }
 *               (sorte : un id de seance/contenus/suite.js ; une date
 *               passée quitte la page d'elle-même)
 *  projets      « Ce qu'on construit ensemble » :
 *               { date: '2027-01-04', icone: '🧭', titre: '…',
 *                 equipe: 'avec un collègue de …', etat: 'idée' | 'en cours' | 'fini',
 *                 besoin: 'ce qu'il voulait', fait: 'ce qu'on a construit',
 *                 bilan: 'ce que ça donne', image?: { chemin, alt },
 *                 lien?: { t: '…', u: '…' } }
 *               (seul le titre est obligatoire)
 *  comptes      { date: '2027-01-12', titre: '…', points: ['…', '…'],
 *                 lien?: { t: '…', u: '…' } }
 *  decouvertes  { date, icone, titre, texte, lien?: { t, u } }
 *  echanges     { date, question, reponse }
 *  aimees       les fiches montrées sur l'accueil (numéros), la plus aimée d'abord
 *  retour       « Ce que vous m'avez dit » : { titre, points: [{ icone, titre,
 *                 texte, lien?: { t, u, visite?: true } }], source }
 *               (visite : le lien disparaît quand la visite des fiches est finie)
 * ============================================================ */
window.FORMATION_VIE = {
  maj: '2026-12-29',

  rendezvous: [],
  projets: [],
  comptes: [],

  // les ♥ de la balade du 18/12 (séance de 10 h 30, 24 tablettes) : 15, 7, 7, 7
  aimees: ['21', '25', '01', '22'],

  // totaux seulement ; sources recomptées le 29/12/2026 (réponses de 10 h 30,
  // quiz des deux séances). Rien du formulaire d'idées : il promettait
  // que Loïc serait seul à le lire.
  retour: {
    titre: 'Ce que vous m’avez dit le 18 décembre',
    points: [
      { icone: '🌤️', titre: 'Curieux, et lucides', texte: 'Il fallait donner une météo à l’IA : l’éclaircie arrive en tête. Vos mots : « utile », « outil », « aide », mais aussi « dangereux », « risqué », « déshumanisant ».' },
      { icone: '❤️', titre: 'Ce qui vous a le plus parlé', texte: 'Les quiz, loin devant. Puis la participation orale, le cours où chacun avance à son rythme et les parcours à débloquer.', lien: { t: 'Les revoir', u: 'index.html#aimees', visite: true } },
      { icone: '🐇', titre: 'Un peu rapide', texte: 'Plusieurs l’ont dit, d’autres ont trouvé le rythme juste. Tout est en ligne, à reprendre à votre vitesse.', lien: { t: 'Reprendre', u: 'index.html', visite: true } },
      { icone: '🛠️', titre: 'Vous voulez construire', texte: 'Sur dix réponses, sept demandent des projets d’équipe et cinq des tests d’outils. Plutôt en petit groupe, le midi ou l’après-midi, environ une heure.' },
      { icone: '⚖️', titre: 'Ce qui reste flou', texte: 'Ce qu’on peut déposer dans une IA, ce que prouve un détecteur, à partir de quelle classe les élèves s’en servent : au quiz, une majorité s’est trompée ou a hésité.', lien: { t: 'Ce que disent les textes', u: 'textes.html' } }
    ],
    source: 'Séance de 10 h 30 : 19 réponses à la météo, 24 tablettes pour les ♥, 10 réponses pour la suite. Le quiz : les deux séances. Vous étiez à celle de 9 h ? Dites-moi ce que vous en avez pensé.'
  },

  // trois vraies nouveautés, sources relues le 17/12/2026
  decouvertes: [
    { date: '2026-12-15', icone: '📚', titre: 'NotebookLM a changé de nom', texte: 'Il s’appelle Gemini Notebook depuis juillet. Même outil : il répond à partir de vos documents.' },
    { date: '2026-12-15', icone: '🗺️', titre: 'Le Chat s’appelle Vibe', texte: 'L’IA française de Mistral a changé de nom. Vos conversations suivent.' },
    { date: '2026-12-15', icone: '📢', titre: 'De la publicité dans ChatGPT', texte: 'Les comptes gratuits en affichent, en France, depuis la fin août.',
      lien: { t: 'L’annonce d’OpenAI', u: 'https://openai.com/fr-FR/index/chatgpt-ads-expands-across-europe' } }
  ],

  echanges: [],

  vide: {
    rendezvous: 'Les prochaines dates s’afficheront ici. Vous pouvez déjà proposer la vôtre.',
    projets: 'Les travaux menés avec vous arrivent ici, au fil des semaines. Le vôtre ?'
  }
};
