/* ============================================================
 *  depot.js — les quatre entrées du dépôt (window.FORMATION_DEPOT)
 *  Lu par l'accueil (index.html), le formulaire (ensemble.html) et la
 *  lecture de Loïc (depots.html).
 *  Les id partent en base avec chaque message : ne pas les changer.
 *  « nom » ouvre la phrase envoyée : « Un besoin : … ».
 * ============================================================ */
window.FORMATION_DEPOT = {
  question: 'Ce cours que vous rêvez de faire depuis longtemps ?',
  phrase: 'Une ligne suffit. Revenez aussi souvent que vous voulez.',
  sortes: [
    { id: 'besoin', icone: '🧰', nom: 'Un besoin', detail: 'Ce qui vous manque, ou vous prend du temps.', aide: 'Ce qui coince, pour quelle classe, dans quelle matière…' },
    { id: 'envie', icone: '💡', nom: 'Une envie', detail: 'Un cours, un outil, un projet à construire.', aide: 'Même floue, même un peu folle…' },
    { id: 'rendezvous', icone: '📅', nom: 'Un rendez-vous', detail: 'Pour en parler, essayer, avancer.', aide: 'De quoi parlera-t-on ? Vos disponibilités…' },
    { id: 'commentaire', icone: '💬', nom: 'Un commentaire', detail: 'Ce qui vous plaît, ce qui vous gêne.', aide: 'Sur un outil, sur la séance, sur ce site…' }
  ]
};
