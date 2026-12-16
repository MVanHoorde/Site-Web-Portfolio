/* ============================================================
 *  Démo 29 — la « fausse base » de la Boîte à cartes.
 *
 *  Tout ce qui est dans leitner/ est le VRAI code de l'application
 *  (dépôt Appli_Leitner), recopié tel quel. Ce fichier-ci remplace
 *  seulement ce qui, en vrai, parle au serveur (Supabase) ou à la
 *  mémoire de l'appareil (IndexedDB) : Depot, Nuage, Photos, Porte…
 *  À la place, la mémoire partagée des deux moitiés d'écran
 *  (Demo.lire / Demo.ecrire, formation/assets/demo.js) : rien ne part
 *  sur le réseau, tout s'efface à la fermeture de l'onglet.
 *
 *  Le paquet du professeur, ses deux premières cartes et l'élève
 *  sont fictifs.
 * ============================================================ */
'use strict';

const VUE = Demo.vue;                 // 'prof' (à gauche) ou 'eleve' (à droite)
const PROF = VUE === 'prof';
const cleVue = (cle) => `${VUE}.${cle}`;

/* Le paquet publié par le professeur de la démo : une ligne de la table
 * leitner_paquets, au même format qu'en vrai. */
const LIGNE_PAQUET_DEMO = {
  id: 'paquet-demo',
  auteur: 'prof-demo',
  titre: '2nde démo · cartes du professeur',
  theme: 'Physique-chimie',
  description: 'Paquet fictif, publié dans la bibliothèque commune par le professeur de la démo.',
  couleur: '#E8792E',
  public: true,
  niveaux: ['seconde'],
  reglages: {},
  cree_le: '2026-09-01T08:00:00.000Z',
  maj_le: '2026-09-01T08:00:00.000Z',
};

/* Deux cartes déjà dans le paquet (lignes de leitner_cartes, fictives). */
const CARTES_SEMEES = [
  { id: 'carte-demo-1', paquet_id: 'paquet-demo', auteur: 'prof-demo', modele: 'qcm', ordre: 1,
    contenu: { recto: 'Quelle est l’unité de la quantité de matière ?', verso: 'la mole', aide: '',
      faux: ['le gramme', 'le litre', 'le kelvin'] },
    cree_le: '2026-09-01T08:01:00.000Z', maj_le: '2026-09-01T08:01:00.000Z' },
  { id: 'carte-demo-2', paquet_id: 'paquet-demo', auteur: 'prof-demo', modele: 'saisie', ordre: 2,
    contenu: { recto: 'Symbole de la masse volumique ?', verso: 'ρ', aide: '', acceptees: ['rho'] },
    cree_le: '2026-09-01T08:02:00.000Z', maj_le: '2026-09-01T08:02:00.000Z' },
];

/* ---------- Depot (en vrai : 14-depot.js, IndexedDB + file d'attente vers Supabase) ---------- */

const Depot = {
  uid: PROF ? 'prof-demo' : 'eleve-demo',
  statut: 'ok',
  contenu: { paquets: [], cartes: [], publics: [], cartesPubliques: [] },

  async lire(cle) { return Demo.lire(cleVue(cle), null); },
  async ecrire(cle, valeur) { Demo.ecrire(cleVue(cle), valeur); },

  async lireEtats() { return Object.values(Demo.lire(cleVue('etats'), {})); },
  async ecrireEtat(carte) {
    const etats = Demo.lire(cleVue('etats'), {});
    etats[carte.id] = carte;
    Demo.ecrire(cleVue('etats'), etats);
  },
  async supprimerEtats(ids) {
    const etats = Demo.lire(cleVue('etats'), {});
    for (const id of ids) delete etats[id];
    Demo.ecrire(cleVue('etats'), etats);
  },

  /* En vrai : la copie locale de ce que le serveur a renvoyé. Ici, les cartes
   * du paquet publié vont dans la mémoire partagée : l'autre moitié les reçoit. */
  async enregistrerContenu(store) {
    const avant = (Demo.lire('lignes', null) || []).length;
    this.contenu = store;
    Demo.ecrire('lignes', PROF ? store.cartes : store.cartesPubliques);
    if (PROF) {
      const apres = store.cartes.length;
      Demo.evenement(apres > avant
        ? 'Carte enregistrée dans le paquet publié : à droite, l’élève la trouve parmi ses cartes nouvelles. '
          + 'En vrai, il la reçoit à sa prochaine ouverture de la Boîte à cartes.'
        : apres < avant
          ? 'Carte supprimée du paquet publié : elle disparaît aussi chez l’élève.'
          : 'Carte modifiée : l’élève voit la nouvelle version, sa progression sur cette carte est gardée.');
    }
  },

  chargerContenu() {
    const lignes = Demo.lire('lignes', null) || CARTES_SEMEES;
    this.contenu = PROF
      ? { paquets: [LIGNE_PAQUET_DEMO], cartes: lignes, publics: [], cartesPubliques: [] }
      : { paquets: [], cartes: [], publics: [LIGNE_PAQUET_DEMO], cartesPubliques: lignes };
  },
};

/* ---------- Nuage (en vrai : 12-nuage.js, requêtes vers Supabase) ----------
 * Imite les réponses du serveur pour la seule table des cartes : l'éditeur
 * et l'import tournent ainsi avec leur vrai code (Perso.enregistrerCarte…). */

const Nuage = {
  compte() { return { prof: PROF, resonance: false }; },

  async api(chemin, { method = 'GET', corps = null } = {}) {
    if (!String(chemin).startsWith('leitner_cartes')) throw new Error('Pas dans cette démo.');
    const maintenant = new Date().toISOString();
    const idVise = (/id=eq\.([^&]+)/.exec(chemin) || [])[1];
    if (method === 'POST') {
      return [].concat(corps).map((c) => ({ id: nouvelId(), cree_le: maintenant, maj_le: maintenant, ...c }));
    }
    if (method === 'PATCH') {
      const avant = Depot.contenu.cartes.find((c) => c.id === idVise);
      return [{ ...avant, ...corps, maj_le: maintenant }];
    }
    if (method === 'DELETE') return [];
    throw new Error('Pas dans cette démo.');
  },

  async tout() { throw new Error('Pas dans cette démo.'); },
};

/* En vrai : 12-nuage.js traduit les codes d'erreur du serveur. */
function messageNuage(erreur) {
  return (erreur && erreur.message) || 'Erreur inconnue.';
}

/* ---------- Photos (en vrai : 26-photos.js, stockage privé en ligne) ---------- */

const Photos = {
  image(chemin, classe) { return el('span', { class: `${classe || ''} discret`, text: '(photo)' }); },
  url() { return Promise.resolve(null); },
  async deposer() { throw new Error('Les photos ne sont pas dans cette démo.'); },
  async supprimer() {},
};

/* Remplace controlePhoto de 86-editeur.js : en vrai, deux boutons
 * « prendre une photo / choisir une image » et une vignette. */
function controlePhoto() {
  return el('p', { class: 'discret petit demo-sans-photo', text: '📷 Photo : pas dans la démo (en vrai, appareil photo ou galerie).' });
}

/* ---------- Le reste du décor ---------- */

/* En vrai : 22-profil.js. Deux portes (trombinoscope, flashcards) ; ici, les flashcards seulement. */
const Porte = {
  courante: 'eleve',
  enseignant: () => PROF,
  autorise: () => true,
  accueil: () => 'accueil',
};

const Profil = {
  donnees: { ...PROFIL_DEFAUT },
  niveau: null,
  async enregistrer(changements) {
    this.donnees = { ...this.donnees, ...changements };
    Demo.ecrire(cleVue('profil'), this.donnees);
  },
};

/* Les paquets livrés de la démo ne s'ouvrent pas niveau par niveau (37-niveaux.js absent). */
const Niveaux = { actif: () => false, ouvert: () => 0 };
/* Pas d'objectif daté dans la démo (38-objectifs.js absent). */
const Objectifs = { datesPour: () => [] };
function blocObjectifs() { return null; }
function blocAuditBibliotheque() { return null; }

/* ---------- Écrans absents de la démo ---------- */

const HORS_DEMO = {
  accueil: 'L’accueil : la séance du jour tous paquets confondus, les objectifs, le compte.',
  catalogue: 'La bibliothèque du prof : le catalogue des paquets publiés par les enseignants, où chaque élève choisit ceux qu’il ajoute.',
  'editer-paquet': 'La fiche d’un paquet : titre, thème, couleur, niveaux et, pour un enseignant, la publication dans la bibliothèque commune.',
  'editer-objectif': 'Les objectifs : plusieurs paquets à réviser avant une date (contrôle, bac blanc).',
  statistiques: 'La progression : jours travaillés, séries, répartition des cartes par paquet.',
};

/* d'après Appli_Leitner/src/js/40-navigation.js (afficher), sans les portes,
 * le verrou du trombinoscope ni le bouton ✉️ pour écrire au gestionnaire. */
let lignesEnAttente = null;

async function afficher() {
  const { nom, param } = lireRoute();
  if (lignesEnAttente && nom !== 'session-contenu') {
    Depot.contenu.cartesPubliques = lignesEnAttente;
    lignesEnAttente = null;
    Perso.inscrire();
  }
  const zone = $('#ecran');
  toucheEcran = null;
  zone.replaceChildren();
  const retour = $('#retour');
  majBandeauDate();

  const ecran = HORS_DEMO[nom] ? null : Ecrans[nom];
  if (!ecran) {
    document.body.classList.remove('plein');
    definirTitre('Pas dans la démo');
    retour.hidden = true;
    zone.append(el('div', { class: 'panneau pile' },
      el('p', {}, el('strong', { text: 'Cet écran n’est pas dans la démo.' })),
      el('p', { text: HORS_DEMO[nom] || 'Il existe dans la vraie application.' }),
      el('button', { type: 'button', class: 'bouton principal',
        onclick: () => (PROF ? aller('paquet', `p:${LIGNE_PAQUET_DEMO.id}`) : aller('paquets')) }, '‹ Revenir')));
    return;
  }
  document.body.classList.toggle('plein', Boolean(ecran.pleinEcran));
  definirTitre(ecran.titre);

  const parent = typeof ecran.parent === 'function' ? ecran.parent() : ecran.parent;
  retour.hidden = !parent || !Ecrans[parent] || Boolean(HORS_DEMO[parent]);
  if (!retour.hidden) {
    retour.textContent = `‹ ${ecran.libelleRetour || Ecrans[parent].titreCourt}`;
    retour.onclick = () => (ecran.surRetour ? ecran.surRetour(param) : aller(parent));
  }
  window.scrollTo(0, 0);
  try {
    await ecran.rendre(zone, param);
  } catch (erreur) {
    console.error(erreur);
    zone.append(el('div', { class: 'alerte danger' }, `Erreur d'affichage : ${erreur.message}`));
  }
}

/* ---------- Les deux paquets livrés, en extrait ----------
 * d'après la fin de 33-contenu-conversions.js et de 34-contenu-unites.js
 * (Paquets.inscrire) : mêmes cartes, mêmes réglages, mais réduits à un
 * extrait et sans l'ouverture niveau par niveau. */

Paquets.inscrire({
  cle: 'unites',
  theme: 'Physique-chimie',
  titre: 'Grandeurs et unités (extrait)',
  resume: 'Extrait du niveau 1 (seconde) : sept grandeurs et les trois familles tirées au hasard. '
    + 'Toute écriture équivalente d’une unité est acceptée.',
  niveaux: ['seconde', 'premiere', 'terminale'],
  formatFixe: 'mixte',
  consignesParFormat: true,
  sections: [
    { cle: 'n1', titre: 'Niveau 1 · Seconde', consigne: null,
      cartes: [...EXTRAIT_GRANDEURS_SECONDE.map((g) => carteGrandeur('n1', g)), ...famillesGrandeurs('n1', EXTRAIT_GRANDEURS_SECONDE)] },
  ],
});

Paquets.inscrire({
  cle: 'conversions',
  theme: 'Calcul',
  titre: 'Conversions et puissances de dix (extrait)',
  resume: 'Extrait : trois cartes. Les valeurs changent à chaque passage.',
  niveaux: ['seconde', 'premiere', 'terminale'],
  formatFixe: 'mixte',
  consignesParFormat: true,
  sections: [
    { cle: 'n1', titre: 'Niveau 1 · Préfixes et puissances de dix', consigne: null, cartes: EXTRAIT_CONVERSIONS_N1 },
    { cle: 'n2', titre: 'Niveau 2 · Conversions simples', consigne: null,
      cartes: [familleConversion('conversions.n2.masses', 'Conversions de masses', toutesPaires(MASSES), AIDE_SENS)] },
  ],
});

/* ---------- Démarrage (d'après 99-demarrage.js et rechargerDonnees) ---------- */

function demarrerDemo(routeParDefaut) {
  Dates.decalage = PROF ? 0 : Demo.lire('eleve.decalage', 0);
  Profil.donnees = { ...PROFIL_DEFAUT, ...(Demo.lire(cleVue('profil'), {}) || {}) };
  Journal.jours = Demo.lire(cleVue('journal'), {}) || {};
  ReglagesPaquet.donnees = Demo.lire(cleVue('reglagesPaquets'), {}) || {};
  SuiviContenu.donnees = Demo.lire(cleVue('contenu'), {}) || {};
  Progression.cartes = new Map(Object.values(Demo.lire(cleVue('etats'), {}) || {}).map((c) => [String(c.id), c]));
  const biblio = Demo.lire(cleVue('bibliotheque'), null);
  Bibliotheque.adoptes = biblio && Array.isArray(biblio.paquets)
    ? biblio.paquets
    : (PROF ? ['unites', 'conversions'] : [`p:${LIGNE_PAQUET_DEMO.id}`, 'unites', 'conversions']);
  if (Demo.lire('lignes', null) === null) Demo.ecrire('lignes', CARTES_SEMEES);
  Depot.chargerContenu();
  Perso.inscrire();

  /* Ce que fait le professeur arrive chez l'élève. En vrai : à la
   * synchronisation suivante (ouverture de l'application) ; ici, tout de suite,
   * sauf au milieu d'une série, qui se termine avec les cartes du départ. */
  Demo.ecouter('lignes', (lignes, distant) => {
    if (!distant || PROF) return;
    lignesEnAttente = lignes;
    if (lireRoute().nom !== 'session-contenu') afficher();
  });

  if (!location.hash) history.replaceState(null, '', routeParDefaut);
  window.addEventListener('hashchange', afficher);
  afficher();
}

/* ---------- Pour la démo seulement : faire passer les jours (vue élève) ----------
 * L'application a ce réglage pour ses propres tests (Dates.decalage, et le
 * bandeau « Mode test » est le sien) ; ses boutons « Test : simuler une
 * date » ne sont que dans les réglages du trombinoscope (80-ecrans.js).
 * Côté élève, aucun bouton : on ne triche pas avec le calendrier. */
function avancerDate(jours) {
  Dates.decalage = jours === 0 ? 0 : Dates.decalage + jours;
  Demo.ecrire('eleve.decalage', Dates.decalage);
  SessionContenu.arreter();
  const { nom } = lireRoute();
  if (nom === 'session-contenu') aller('paquets');
  else afficher();
  Demo.evenement(Dates.decalage === 0
    ? 'Retour à aujourd’hui.'
    : `Élève : nous sommes le ${Dates.formater(Dates.aujourdhui(), true)}. Les cartes dont l’échéance est arrivée reviennent ; les autres attendent.`);
}
