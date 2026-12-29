/* ============================================================
 *  ouverture.js — jusqu'à quand les fiches se visitent.
 *
 *  UNE SEULE LIGNE À CHANGER : « jusquau », la dernière journée ouverte
 *  (AAAA-MM-JJ). Vide ('') : ouvert sans limite, et aucune date affichée.
 *  Le lendemain, l'accueil n'ouvre plus la visite, « Les outils » et les
 *  fiches disent que la visite est finie et mènent au dépôt. Restent
 *  ouverts : le dépôt, les rendez-vous, les projets (ensemble.html),
 *  « Quelle IA ? » et « Les textes ».
 *
 *  🔴 C'est une porte, pas un verrou : le site est public, une démo ouverte
 *  par son adresse directe répond toujours. Rien de confidentiel ici.
 *  Ne ferment jamais : une tablette en séance, et le mode audit (?audit=1).
 *
 *  Lu par assets/formation.js, avant lequel il se charge.
 * ============================================================ */
window.FORMATION_OUVERTURE = {
  jusquau: '2027-02-12'      // la veille des vacances d'hiver (zone A)
};
