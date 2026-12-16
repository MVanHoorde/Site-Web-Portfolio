/* Démo 29 (formation IA) — code RECOPIÉ tel quel de l'application Boîte à cartes
 * (dépôt Appli_Leitner, état du 11/11/2026). Dans la vraie application, tous ces
 * fichiers sont concaténés en un seul script par build.py ; ici ils sont chargés
 * l'un après l'autre, dans le même ordre. Ne pas corriger ici : corriger l'appli. */
'use strict';

/* repris de Appli_Leitner/src/js/20-etat.js, lignes 79-90 (nouvelleCarte) */
function nouvelleCarte(id) {
  return {
    id,
    compartiment: 1,
    introduite: null,
    echeance: null,
    passages: 0,
    reussites: 0,
    dernierPassage: null,
    dernierEchec: null,
  };
}

/* repris de Appli_Leitner/src/js/22-profil.js, lignes 66-73 (PROFIL_DEFAUT) */
const PROFIL_DEFAUT = Object.freeze({
  pseudo: '',
  niveau: null,
  cree: null,
  nouvellesParJour: 10,
  tailleSession: 15,
  format: 'mixte',
});

/* repris de Appli_Leitner/src/js/37-niveaux.js, lignes 24-25 (constantes du test de positionnement) */
const TAILLE_TEST_NIVEAU = 10;
const REUSSITE_TEST_NIVEAU = 8;

/* repris de Appli_Leitner/src/js/24-journal.js (fichier entier) */
/* Journal des révisions de contenu, jour par jour.
 *
 * Trois compteurs par date : cartes vues, cartes justes, secondes passées.
 * C'est ce qui permet la régularité (séries de jours), le calendrier et une
 * estimation de durée fondée sur le rythme réel plutôt que sur une moyenne
 * inventée. Aucune donnée personnelle : des nombres et des dates.
 */

const JOURS_CONSERVES = 400;
/** Une carte laissée à l'écran ne doit pas gonfler le temps passé. */
const SECONDES_MAX_PAR_CARTE = 120;

const Journal = {
  jours: {},

  async charger() {
    this.jours = (await Depot.lire('journal')) || {};
  },

  du(date) {
    return this.jours[date] || { vues: 0, justes: 0, secondes: 0 };
  },

  async noter(jour, reussi, secondes) {
    const courant = this.du(jour);
    this.jours[jour] = {
      vues: courant.vues + 1,
      justes: courant.justes + (reussi ? 1 : 0),
      secondes: courant.secondes + Math.min(SECONDES_MAX_PAR_CARTE, Math.max(0, Math.round(secondes || 0))),
    };
    const dates = Object.keys(this.jours).sort();
    for (const date of dates.slice(0, Math.max(0, dates.length - JOURS_CONSERVES))) delete this.jours[date];
    await Depot.ecrire('journal', { ...this.jours });
  },

  /** Jours consécutifs travaillés. La journée en cours ne casse la série
   *  qu'une fois passée : tant qu'elle est vide, on compte jusqu'à hier. */
  serie(jour = Dates.aujourdhui()) {
    let date = this.du(jour).vues ? jour : Dates.ajouter(jour, -1);
    let n = 0;
    while (this.du(date).vues) {
      n += 1;
      date = Dates.ajouter(date, -1);
    }
    return n;
  },

  meilleureSerie() {
    const dates = Object.keys(this.jours).filter((d) => this.jours[d].vues).sort();
    let record = 0;
    let courante = 0;
    let precedente = null;
    for (const date of dates) {
      courante = precedente && Dates.ecart(precedente, date) === 1 ? courante + 1 : 1;
      precedente = date;
      record = Math.max(record, courante);
    }
    return record;
  },

  /** Les `nombre` derniers jours, du plus ancien au plus récent. */
  derniers(nombre, jour = Dates.aujourdhui()) {
    const liste = [];
    for (let i = nombre - 1; i >= 0; i -= 1) {
      const date = Dates.ajouter(jour, -i);
      liste.push({ date, ...this.du(date) });
    }
    return liste;
  },

  total() {
    let vues = 0;
    let justes = 0;
    let secondes = 0;
    let jours = 0;
    for (const j of Object.values(this.jours)) {
      vues += j.vues;
      justes += j.justes;
      secondes += j.secondes;
      if (j.vues) jours += 1;
    }
    return { vues, justes, secondes, jours };
  },

  /** Durée moyenne observée, pour estimer une séance. null tant que l'échantillon
   *  est trop maigre pour valoir mieux que la valeur par défaut. */
  secondesParCarte() {
    const { vues, secondes } = this.total();
    if (vues < 20 || !secondes) return null;
    return Math.min(30, Math.max(3, secondes / vues));
  },
};

/** « 4 min », « 1 h 20 ». */
function formaterDuree(secondes) {
  const minutes = Math.round(secondes / 60);
  if (minutes < 60) return `${minutes} min`;
  const heures = Math.floor(minutes / 60);
  const reste = minutes % 60;
  return reste ? `${heures} h ${String(reste).padStart(2, '0')}` : `${heures} h`;
}

/* repris de Appli_Leitner/src/js/32-paquets.js (fichier entier) */
/* Paquets de cartes de contenu, progression et session de révision associée.
 *
 * Les cartes vivent dans le code (33-…, 34-…) et jamais en base : ce ne sont
 * pas des données personnelles, et elles se mettent à jour avec l'application.
 * Seule la progression est stockée, dans le magasin « progression ».
 *
 * RÈGLE ABSOLUE : un identifiant de carte ne change jamais. La progression des
 * élèves y est attachée ; renommer un identifiant efface leur travail sur cette
 * carte. Pour corriger une carte, on modifie son texte, pas son identifiant ;
 * pour la remplacer vraiment, on en crée une nouvelle.
 *
 * Une carte :
 *   id            identifiant définitif
 *   question      énoncé ; les formules y sont écrites en texte simple
 *   reponse       réponse de référence, affichée après coup
 *   aide          explication facultative, affichée avec la réponse
 *   saisie        [] autres formulations acceptées à l'écrit
 *   nombre        réponse numérique attendue, comparée avec une tolérance
 *   unite         unité rappelée à côté du champ de saisie
 *   distracteurs  [] fausses réponses du QCM ; sinon, prises dans la section
 *   qcm: false    interdit le QCM pour cette carte
 *   generer()     carte générative : renvoie { question, reponse, nombre|saisie },
 *                 et selon son format distracteurs (QCM), vrai (vrai/faux), aide
 *   vrai          vrai/faux : l'énoncé est une affirmation, reponse l'explique
 *   tolerance     écart relatif admis pour une réponse numérique approchée
 *   ecritureScientifique  la réponse doit être écrite a × 10ⁿ, pas seulement juste
 *   uniteAttendue une unité (« J·mol^{-1}·K^{-1} ») : toute écriture équivalente est
 *                 acceptée, préfixes compris (ou une liste d'unités) ; saisie[] ajoute
 *                 des réponses en toutes lettres
 *   basesSeules   avec uniteAttendue : la réponse n'emploie que kg, m, s, A, K, mol, cd
 *   consigne      consigne propre à la carte
 *
 * Une carte peut aussi fixer ses formats (formats: ['vraifaux']…) ; un paquet
 * qui déclare formatFixe impose ce format de séance (« mixte » : chaque carte
 * dans le sien). Un paquet « progression: 'niveaux' » ouvre ses sections une
 * à une (37-niveaux.js).
 *
 * Les cartes créées dans l'application (36-bibliotheque.js) ajoutent :
 *   formats       [] formats permis, à la place de la déduction ci-dessous
 *   photoQuestion, photoReponse   chemins de photos dans le stockage en ligne
 *   masque        { photo, zones: [{x, y, l, h}], index } : photo à trous
 *   source        identifiant de la ligne leitner_cartes d'origine
 */

const FORMATS = {
  mixte: 'Défis variés',
  retournement: 'Carte retournée',
  qcm: 'QCM',
  saisie: 'À écrire',
  vraifaux: 'Vrai ou faux',
};

/** Rythme par défaut des paquets de contenu : plus étalé que le trombinoscope,
 *  parce qu'une notion doit tenir jusqu'à l'examen, pas jusqu'au prochain cours. */
const INTERVALLES_CONTENU = [1, 3, 7, 14, 30];

const Paquets = {
  liste: [],
  index: new Map(),

  /** Enregistre un paquet et relie chaque carte à sa section. */
  inscrire(paquet) {
    const complet = { intervalles: INTERVALLES_CONTENU, origine: 'integre', theme: 'Physique-chimie', ...paquet, cartes: [] };
    for (const section of complet.sections) {
      section.paquet = complet.cle;
      for (const carte of section.cartes) {
        if (this.index.has(carte.id)) throw new Error('Identifiant de carte en double : ' + carte.id);
        carte.paquet = complet.cle;
        carte.section = section.cle;
        this.index.set(carte.id, carte);
        complet.cartes.push(carte);
      }
    }
    this.liste.push(complet);
    return complet;
  },

  /** Retire un paquet créé dans l'application, pour le réinscrire à jour. */
  retirer(cle) {
    const paquet = this.get(cle);
    if (!paquet) return;
    for (const carte of paquet.cartes) this.index.delete(carte.id);
    this.liste = this.liste.filter((p) => p !== paquet);
  },

  get(cle) {
    return this.liste.find((p) => p.cle === cle) || null;
  },

  /** Paquet auquel appartient une carte. */
  deCarte(id) {
    const carte = this.index.get(id);
    return carte ? this.get(carte.paquet) : null;
  },

  section(paquet, cleSection) {
    return paquet.sections.find((s) => s.cle === cleSection) || null;
  },

  pourNiveau(niveau) {
    return this.liste.filter((p) => !niveau || p.niveaux.includes(niveau));
  },

  /** Cartes d'un paquet, ou d'une seule de ses sections. */
  cartesDe(paquet, cleSection = null) {
    if (!cleSection) return paquet.cartes;
    const section = this.section(paquet, cleSection);
    return section ? section.cartes : [];
  },

  /** Formats praticables pour une carte donnée. */
  formatsDe(carte) {
    if (carte.formats) return [...carte.formats];
    const formats = ['retournement'];
    if (carte.qcm !== false && !carte.generer) formats.push('qcm');
    if (carte.generer || carte.nombre !== undefined || (carte.saisie && carte.saisie.length)) formats.push('saisie');
    return formats;
  },

  /** Le QCM a besoin de trois fausses réponses crédibles : celles de la carte,
   *  sinon celles de sa section, et à défaut celles du paquet entier. */
  distracteurs(carte) {
    // Carte créée dans l'appli : tous ses pièges (jusqu'à 7), complétés par
    // ceux du paquet s'il y en a moins de trois.
    const propres = carte.source && carte.distracteurs ? melanger([...carte.distracteurs]).slice(0, 7) : [];
    if (propres.length >= 3) return propres;
    if (!carte.source && carte.distracteurs && carte.distracteurs.length >= 3) {
      return melanger([...carte.distracteurs]).slice(0, 3);
    }
    const paquet = this.get(carte.paquet);
    const reponses = (liste) => melanger([...new Set(liste
      .filter((c) => c.id !== carte.id && c.reponse && c.reponse !== carte.reponse)
      .map((c) => c.reponse))]);
    const voisines = reponses(this.cartesDe(paquet, carte.section));
    const autres = (voisines.length >= 3 ? voisines : reponses(paquet.cartes))
      .filter((r) => !propres.includes(r));
    return [...propres, ...autres].slice(0, Math.max(3, propres.length));
  },

  /** Formats proposables pour un ensemble de cartes. */
  formatsCommuns(cartes) {
    const presents = new Set();
    for (const carte of cartes) for (const format of this.formatsDe(carte)) presents.add(format);
    // Le QCM a besoin de distracteurs crédibles pris dans la même sélection.
    const qcmables = cartes.filter((c) => c.qcm !== false && !c.generer);
    const autonomes = qcmables.filter((c) => c.distracteurs && c.distracteurs.length >= 3);
    if (qcmables.length < 4 && !autonomes.length) presents.delete('qcm');
    const simples = Object.keys(FORMATS).filter((f) => f !== 'mixte' && presents.has(f));
    return simples.length > 1 ? ['mixte', ...simples] : simples;
  },
};

/* ---------- Progression sur les cartes de contenu ---------- */

const Progression = {
  cartes: new Map(),

  async charger() {
    const liste = await Depot.lireEtats();
    this.cartes = new Map(liste.map((c) => [String(c.id), nettoyerCarte(c)]));
  },

  /** Une carte jamais révisée n'est pas écrite en base. */
  obtenir(id) {
    return this.cartes.get(id) || nouvelleCarte(id);
  },

  etats(cartes) {
    return cartes.map((c) => this.obtenir(c.id));
  },

  async enregistrer(carte) {
    this.cartes.set(carte.id, carte);
    await Depot.ecrireEtat(carte);
  },

  async remettreAZero(cartes) {
    const ids = cartes.map((c) => c.id).filter((id) => this.cartes.has(id));
    if (!ids.length) return 0;
    for (const id of ids) this.cartes.delete(id);
    await Depot.supprimerEtats(ids);
    return ids.length;
  },

  /** Répartition dans les cinq compartiments, pour les écrans de suivi. */
  repartition(cartes) {
    const compte = [0, 0, 0, 0, 0];
    let jamaisVues = 0;
    for (const etat of this.etats(cartes)) {
      if (etat.introduite === null) jamaisVues += 1;
      else compte[etat.compartiment - 1] += 1;
    }
    // Part du chemin parcouru : une carte au compartiment 3 compte pour 3/5.
    // Le seul décompte des cartes acquises resterait à zéro pendant des semaines.
    const avancement = cartes.length
      ? compte.reduce((somme, n, i) => somme + n * (i + 1), 0) / (cartes.length * 5)
      : 0;
    return { compte, jamaisVues, total: cartes.length, acquises: compte[4], avancement };
  },
};

/* ---------- Quota quotidien de nouvelles cartes, par paquet ---------- */

const SuiviContenu = {
  donnees: {},

  async charger() {
    this.donnees = (await Depot.lire('contenu')) || {};
  },

  pour(cle) {
    return this.donnees[cle] || { nouvelles: null };
  },

  async noterNouvelles(cle, jour) {
    const courant = this.pour(cle).nouvelles;
    const n = (courant && courant.date === jour ? courant.n : 0) + 1;
    this.donnees[cle] = { ...this.pour(cle), nouvelles: { date: jour, n } };
    await Depot.ecrire('contenu', { ...this.donnees });
  },

  quotaNouvelles(paquet, jour) {
    const courant = this.pour(paquet.cle).nouvelles;
    const deja = courant && courant.date === jour ? courant.n : 0;
    return Math.max(0, ReglagesPaquet.nouvellesParJour(paquet, jour) - deja);
  },
};

/* ---------- Session de révision de contenu ---------- */

const SessionContenu = {
  active: null,

  /**
   * type 'jour'  : cartes dues, puis nouvelles dans la limite du quota ;
   * type 'libre' : toute la sélection, les plus fragiles d'abord.
   *
   * Dans les deux cas, seules les cartes réellement dues (ou nouvelles dans le
   * quota) modifient les compartiments : reprendre dix fois la même carte dans
   * la journée ne la propulse pas artificiellement au compartiment 5.
   *
   * Un paquet (et éventuellement une section), ou plusieurs paquets pour un
   * objectif : chaque carte est alors notée selon les réglages de son paquet.
   * retour : [écran, paramètre] où revenir en fin de séance.
   */
  demarrer({ paquet = null, paquets = null, section = null, format, type = 'jour', titre = null, retour = null }) {
    this.active = {
      id: nouvelId(),
      paquets: paquets || [paquet],
      titre: titre || paquet.titre,
      retour: retour || ['paquet', paquet.cle],
      section: paquets ? null : section,
      format,
      type,
      jour: Dates.aujourdhui(),
      secondes: 0,
      vues: new Set(),
      lot: 0,
      file: [],
      position: 0,
      resultats: [],
    };
    return this.chargerLot();
  },

  /** Situation du jour pour une sélection de cartes. */
  bilan(paquet, section, jour = Dates.aujourdhui()) {
    // Paquet à niveaux : seulement les niveaux ouverts, nouvelles dosées par niveau.
    if (Niveaux.actif(paquet) && !section) return Niveaux.bilan(paquet, jour);
    const cartes = Paquets.cartesDe(paquet, section);
    return Leitner.bilanListe(Progression.etats(cartes), jour, SuiviContenu.quotaNouvelles(paquet, jour));
  },

  /**
   * Situation du jour sur plusieurs paquets. Chacun garde son quota de
   * nouvelles ; celles du jour sont alternées d'un paquet à l'autre, pour
   * qu'une série courte ne découvre pas un seul chapitre.
   */
  bilanGroupe(paquets, jour = Dates.aujourdhui()) {
    const bilans = paquets.map((p) => this.bilan(p, null, jour));
    const dues = bilans.flatMap((b) => b.dues)
      .sort((a, b) => (a.echeance < b.echeance ? -1 : a.echeance > b.echeance ? 1 : a.compartiment - b.compartiment));
    const permises = bilans.map((b) => b.nouvelles.slice(0, b.nouvellesDuJour));
    const alternees = [];
    for (let rang = 0; permises.some((l) => rang < l.length); rang += 1) {
      for (const liste of permises) if (rang < liste.length) alternees.push(liste[rang]);
    }
    return {
      cartes: bilans.flatMap((b) => b.cartes),
      dues,
      enRetard: bilans.reduce((n, b) => n + b.enRetard, 0),
      // Les permises en tête : la file prend les nouvellesDuJour premières.
      nouvelles: [...alternees, ...bilans.flatMap((b) => b.nouvelles.slice(b.nouvellesDuJour))],
      nouvellesDuJour: alternees.length,
    };
  },

  bilanActif() {
    const s = this.active;
    return s.paquets.length === 1 ? this.bilan(s.paquets[0], s.section, s.jour) : this.bilanGroupe(s.paquets, s.jour);
  },

  chargerLot() {
    const s = this.active;
    const taille = Profil.donnees.tailleSession;
    const bilan = this.bilanActif();
    const aNoter = new Set([...bilan.dues, ...bilan.nouvelles.slice(0, bilan.nouvellesDuJour)].map((c) => c.id));

    let ids;
    if (s.type === 'test') {
      // Test de positionnement : un tirage dans le niveau visé, sans effet sur Leitner.
      if (s.lot > 0) return 0;
      ids = melanger(Paquets.cartesDe(s.paquets[0], s.section).map((c) => c.id)).slice(0, TAILLE_TEST_NIVEAU);
      s.file = ids.map((id) => this.preparer(id, false));
      s.position = 0;
      s.resultats = [];
      s.lot += 1;
      return ids.length;
    }
    if (s.type === 'jour') {
      ids = [...aNoter].filter((id) => !s.vues.has(id)).slice(0, taille);
    } else {
      let restantes = Leitner.trierParFragilite(bilan.cartes).filter((c) => !s.vues.has(c.id));
      if (!restantes.length) {
        s.vues.clear();
        restantes = Leitner.trierParFragilite(bilan.cartes);
      }
      ids = restantes.slice(0, taille).map((c) => c.id);
    }
    melanger(ids);

    s.file = ids.map((id) => this.preparer(id, aNoter.has(id)));
    s.position = 0;
    s.resultats = [];
    s.lot += 1;
    for (const id of ids) s.vues.add(id);
    return ids.length;
  },

  /** Fige l'énoncé d'une carte pour ce passage : une carte générative tire des
   *  valeurs neuves à chaque apparition, sinon l'élève mémorise le résultat
   *  au lieu d'apprendre la conversion. */
  preparer(id, compte, reprises = 0) {
    const carte = Paquets.index.get(id);
    const formats = Paquets.formatsDe(carte);
    const voulu = Paquets.get(carte.paquet).formatFixe || this.active.format;
    const format = voulu === 'mixte'
      ? formats[Math.floor(Math.random() * formats.length)]
      : (formats.includes(voulu) ? voulu : 'retournement');
    return {
      id,
      compte,
      reprises,
      reprise: reprises > 0,
      format,
      tirage: carte.generer ? carte.generer() : null,
    };
  },

  elementCourant() {
    const s = this.active;
    return s && s.position < s.file.length ? s.file[s.position] : null;
  },

  /** Cartes que « continuer » proposerait encore. */
  restant() {
    const s = this.active;
    if (!s) return 0;
    const bilan = this.bilanActif();
    if (s.type === 'test') return 0;
    if (s.type === 'jour') {
      const aNoter = [...bilan.dues, ...bilan.nouvelles.slice(0, bilan.nouvellesDuJour)];
      return aNoter.filter((c) => !s.vues.has(c.id)).length;
    }
    return bilan.cartes.length;
  },

  async repondre(reussi, note = null) {
    const s = this.active;
    const element = this.elementCourant();
    if (!element) return;

    if (!element.reprise) {
      const carte = Paquets.index.get(element.id);
      const enonce = element.tirage || carte;
      s.resultats.push({ id: element.id, reussi,
        question: enonce.question || (carte.masque ? 'Photo à trous' : 'Carte photo'),
        reponse: enonce.reponse || (carte.masque || carte.photoReponse ? 'voir la photo' : '') });
      const secondes = element.debut ? (Date.now() - element.debut) / 1000 : 0;
      s.secondes += Math.min(SECONDES_MAX_PAR_CARTE, secondes);
      await Journal.noter(s.jour, reussi, secondes);
      if (element.compte) {
        const etat = Progression.obtenir(element.id);
        const nouvelle = etat.introduite === null;
        // Conservé pour permettre de rejouer la notation si l'élève conteste.
        element.etatAvant = etat;
        const paquet = Paquets.get(carte.paquet);
        await Progression.enregistrer(appliquerReglages(etat, reussi, s.jour, paquet, note));
        if (nouvelle) await SuiviContenu.noterNouvelles(paquet.cle, s.jour);
        if (Niveaux.actif(paquet)) {
          const ouvert = await Niveaux.verifier(paquet);
          if (ouvert) annoncer(`Bravo : ${ouvert.titre} débloqué !`);
        }
      }
    }
    // Une carte ratée revient plus loin dans le lot, à une place tirée au hasard,
    // sans nouvelle notation (pas pendant un test).
    if (!reussi && element.reprises < MAX_REPRISES && s.type !== 'test') {
      s.file.splice(placeReprise(s.file, s.position), 0, this.preparer(element.id, false, element.reprises + 1));
    }
    s.position += 1;
  },

  arreter() {
    this.active = null;
  },
};

/* repris de Appli_Leitner/src/js/36-bibliotheque.js (fichier entier) */
/* Bibliothèque personnelle, paquets créés dans l'application, réglages Leitner.
 *
 * Trois sortes de paquets se côtoient dans la bibliothèque d'un élève :
 *   « integre » — écrits dans le code (33-…, 34-…), livrés avec l'application ;
 *   « prof »    — publiés par un enseignant dans la bibliothèque commune
 *                 (leitner_paquets.public), que l'élève ajoute chez lui ;
 *   « perso »   — créés par l'élève lui-même, visibles de lui seul (et de ses
 *                 enseignants, qui peuvent vérifier ce qui s'y trouve).
 *
 * Les paquets en ligne sont convertis au format des paquets intégrés et
 * inscrits dans Paquets : la révision, les statistiques et le moteur Leitner
 * les traitent tous de la même façon.
 */

/* ---------- Rythmes Leitner ---------- */

const RYTHMES = {
  intensif: {
    titre: 'Intensif',
    resume: 'Évaluation dans les jours qui viennent',
    intervalles: [1, 2, 3, 5, 8],
  },
  standard: {
    titre: 'Standard',
    resume: 'Retenir pour le trimestre',
    intervalles: [1, 3, 7, 14, 30],
  },
  long: {
    titre: 'Long terme',
    resume: 'Garder jusqu’au bac',
    intervalles: [2, 5, 12, 30, 60],
  },
};

const BORNES_INTERVALLE = [1, 365];

function intervallesValides(liste) {
  if (!Array.isArray(liste) || liste.length !== 5) return null;
  const propres = liste.map((n) => Math.round(Number(n)));
  if (propres.some((n) => !Number.isFinite(n) || n < BORNES_INTERVALLE[0] || n > BORNES_INTERVALLE[1])) return null;
  return propres;
}

/** « demain », « dans 3 jours », « dans 2 semaines »… */
function decrireDelai(jours) {
  if (jours === 1) return 'le lendemain';
  if (jours < 14) return `${jours} jours après`;
  if (jours < 60 && jours % 7 === 0) return `${jours / 7} semaines après`;
  if (jours < 60) return `${jours} jours après`;
  return `${Math.round(jours / 30)} mois après`;
}

/* ---------- Réglages par paquet (propres à chaque élève) ---------- */

const ReglagesPaquet = {
  donnees: {},

  async charger() {
    this.donnees = (await Depot.lire('reglagesPaquets')) || {};
  },

  brut(cle) {
    return this.donnees[cle] || {};
  },

  /** { rythme, intervalles, nouvellesParJour, dateEvaluation } effectifs. */
  de(paquet) {
    const r = this.brut(paquet.cle);
    let intervalles = paquet.intervalles || INTERVALLES_CONTENU;
    let rythme = 'paquet';
    if (r.rythme && RYTHMES[r.rythme]) {
      rythme = r.rythme;
      intervalles = RYTHMES[r.rythme].intervalles;
    } else if (r.rythme === 'perso' && intervallesValides(r.intervalles)) {
      rythme = 'perso';
      intervalles = intervallesValides(r.intervalles);
    }
    const dateEvaluation = typeof r.dateEvaluation === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.dateEvaluation)
      ? r.dateEvaluation : null;
    return {
      algorithme: ALGORITHMES[r.algorithme] ? r.algorithme : 'leitner',
      rythme,
      intervalles,
      nouvellesParJour: Number.isInteger(r.nouvellesParJour) ? r.nouvellesParJour : Profil.donnees.nouvellesParJour,
      dateEvaluation,
    };
  },

  /** Évaluation encore à venir, celle du paquet ou d'un objectif qui le contient, ou null. */
  evaluation(paquet, jour = Dates.aujourdhui()) {
    const { dateEvaluation } = this.de(paquet);
    const dates = [dateEvaluation, ...Objectifs.datesPour(paquet.cle, jour)].filter((d) => d && d > jour).sort();
    return dates[0] || null;
  },

  /**
   * Nouvelles cartes du jour. Avec une évaluation à venir, le quota grimpe si
   * besoin pour que toutes les cartes aient été vues trois jours avant :
   * une carte découverte la veille n'a aucune chance d'être retenue.
   */
  nouvellesParJour(paquet, jour = Dates.aujourdhui()) {
    const reglage = this.de(paquet);
    const evaluation = this.evaluation(paquet, jour);
    if (!evaluation) return reglage.nouvellesParJour;
    const restantes = Progression.repartition(paquet.cartes).jamaisVues;
    const jours = Math.max(1, Dates.ecart(jour, evaluation) - 3);
    return Math.max(reglage.nouvellesParJour, Math.ceil(restantes / jours));
  },

  async enregistrer(cle, changements) {
    const suivant = { ...this.brut(cle), ...changements };
    for (const [k, v] of Object.entries(suivant)) if (v === null || v === undefined) delete suivant[k];
    this.donnees = { ...this.donnees, [cle]: suivant };
    await Depot.ecrire('reglagesPaquets', this.donnees);
  },
};

/* ---------- Trois algorithmes de répétition espacée ---------- */

const ALGORITHMES = {
  leitner: {
    titre: 'Leitner classique',
    resume: 'Réussie : la carte monte d’une boîte. Ratée : retour en boîte 1.',
    principe: 'Les cartes sont rangées dans cinq boîtes. Chaque bonne réponse fait monter la carte '
      + 'd’une boîte, et plus la boîte est haute, plus la carte revient tard. Une seule erreur la '
      + 'renvoie en boîte 1 : elle revient dès le lendemain et doit refaire tout le chemin.',
    pourQui: 'Pour ancrer solidement une notion. Exigeant : une carte n’arrive en boîte 5 que si '
      + 'tu l’as réussie plusieurs fois de suite.',
    origine: 'Inventé par Sebastian Leitner en 1972, avec de vraies boîtes en carton.',
  },
  progressif: {
    titre: 'Leitner progressif',
    resume: 'Ratée, la carte ne redescend que d’une boîte et revient le lendemain. Moins punitif.',
    principe: 'Les mêmes cinq boîtes, mais une erreur ne fait descendre la carte que d’une seule '
      + 'boîte. Elle revient le lendemain pour vérifier, puis reprend sa place si tu la réussis.',
    pourQui: 'Quand tu connais déjà bien et qu’il s’agit d’un trou ponctuel : une étourderie ne '
      + 'ruine pas des semaines de travail. Attention : une carte vraiment mal sue peut rester '
      + 'trop haut et revenir trop rarement.',
    origine: 'Une variante courante de la boîte de Leitner.',
  },
  sm2: {
    titre: 'SM-2 (comme Anki)',
    resume: 'Tu notes chaque réponse sur 4 niveaux. Chaque carte a sa propre facilité : '
      + 'les faciles s’espacent vite, les difficiles reviennent souvent.',
    principe: 'Pas de boîtes fixes. Après chaque carte, tu dis si c’était à revoir, difficile, bien '
      + 'ou facile. Chaque carte a une « facilité » (2,5 au départ) : le délai suivant vaut le délai '
      + 'précédent multiplié par cette facilité. « Facile » la fait grimper, « Difficile » et « À revoir » '
      + 'la font baisser, sans jamais descendre sous 1,3. Sous chaque bouton, tu vois quand la carte reviendra.',
    pourQui: 'Pour réviser beaucoup de cartes en y passant le moins de temps : les cartes faciles '
      + 's’éloignent très vite, et ton temps va aux cartes qui résistent. Il faut être honnête dans ses notes.',
    origine: 'Conçu par Piotr Woźniak en 1987 pour le logiciel SuperMemo ; c’est la base d’Anki.',
  },
};

/** Notes de SM-2 : la qualité de la réponse, de 0 à 5 dans l'article d'origine. */
const NOTES_SM2 = {
  revoir: { libelle: 'À revoir', qualite: 1 },
  difficile: { libelle: 'Difficile', qualite: 3 },
  bien: { libelle: 'Bien', qualite: 4 },
  facile: { libelle: 'Facile', qualite: 5 },
};

/** Avant une évaluation, aucune échéance au-delà de la veille. */
function plafonnerEcheance(echeance, jour, dateEvaluation) {
  if (!dateEvaluation || jour >= dateEvaluation) return echeance;
  const veille = Dates.ajouter(dateEvaluation, -1);
  const auPlusTard = veille > jour ? veille : Dates.ajouter(jour, 1);
  return echeance > auPlusTard ? auPlusTard : echeance;
}

/** SM-2 n'a pas de boîtes : on en déduit une du délai, pour les barres et les statistiques. */
function boiteDepuisDelai(jours) {
  if (jours <= 1) return 1;
  if (jours <= 3) return 2;
  if (jours <= 8) return 3;
  if (jours <= 21) return 4;
  return 5;
}

/**
 * SM-2 (Wozniak, 1987), avec des premiers délais adaptés au lycée : 1 jour,
 * puis 3 (ou 6 si « Facile »), puis délai × facilité. La facilité de la carte
 * baisse quand elle résiste et monte quand elle est facile, sans passer sous
 * 1,3. « Difficile » réussit, mais allonge moins le délai.
 */
function appliquerSM2(etat, note, jour, dateEvaluation) {
  const q = (NOTES_SM2[note] || NOTES_SM2.bien).qualite;
  const reussi = q >= 3;
  let ef = typeof etat.ef === 'number' ? etat.ef : 2.5;
  let repetitions = etat.repetitions || 0;
  let intervalle = etat.intervalle || 0;
  if (!reussi) {
    repetitions = 0;
    intervalle = 1;
  } else {
    repetitions += 1;
    if (repetitions === 1) intervalle = q === 5 ? 3 : 1;
    else if (repetitions === 2) intervalle = q === 5 ? 6 : 3;
    else intervalle = Math.max(intervalle + 1, Math.round(intervalle * ef * (q === 3 ? 0.8 : q === 5 ? 1.3 : 1)));
  }
  ef = Math.max(1.3, ef + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  return {
    ...etat,
    compartiment: reussi ? boiteDepuisDelai(intervalle) : 1,
    introduite: etat.introduite ?? jour,
    echeance: plafonnerEcheance(Dates.ajouter(jour, intervalle), jour, dateEvaluation),
    passages: etat.passages + 1,
    reussites: etat.reussites + (reussi ? 1 : 0),
    dernierPassage: jour,
    dernierEchec: reussi ? etat.dernierEchec : jour,
    ef: Math.round(ef * 100) / 100,
    intervalle,
    repetitions,
  };
}

/**
 * Note une réponse selon l'algorithme, le rythme et l'évaluation propres au
 * paquet. note : 'revoir' | 'difficile' | 'bien' | 'facile', pour SM-2 ; les
 * QCM et réponses écrites, corrigés automatiquement, valent « bien » ou
 * « à revoir ».
 */
function appliquerReglages(etat, reussi, jour, paquet, note = null) {
  const reglage = ReglagesPaquet.de(paquet);
  const evaluation = ReglagesPaquet.evaluation(paquet, jour);
  // Paquet à niveaux : une carte nouvelle réussie du premier coup est déjà sue,
  // inutile de la revoir demain ; elle saute en boîte 3.
  if (reussi && etat.introduite === null && Niveaux.actif(paquet) && reglage.algorithme !== 'sm2') {
    return Leitner.appliquer({ ...etat, compartiment: 2 }, true, jour, reglage.intervalles, evaluation);
  }
  if (reglage.algorithme === 'sm2') return appliquerSM2(etat, note || (reussi ? 'bien' : 'revoir'), jour, evaluation);
  if (reglage.algorithme === 'progressif' && !reussi) {
    return {
      ...etat,
      compartiment: Math.max(1, etat.compartiment - 1),
      introduite: etat.introduite ?? jour,
      echeance: plafonnerEcheance(Dates.ajouter(jour, 1), jour, evaluation),
      passages: etat.passages + 1,
      reussites: etat.reussites,
      dernierPassage: jour,
      dernierEchec: jour,
    };
  }
  return Leitner.appliquer(etat, reussi, jour, reglage.intervalles, evaluation);
}

/**
 * Exemple chiffré d'un algorithme : la même suite de réponses (trois
 * réussites, une erreur, une réussite) pour une carte neuve, avec le rythme
 * du paquet. Renvoie [{ reponse, jours, boite }].
 */
function exempleAlgorithme(algorithme, paquet) {
  const reglage = ReglagesPaquet.de(paquet);
  const suite = algorithme === 'sm2'
    ? [['bien', true], ['bien', true], ['bien', true], ['revoir', false], ['bien', true]]
    : [[null, true], [null, true], [null, true], [null, false], [null, true]];
  let etat = nouvelleCarte('exemple');
  let jour = Dates.aujourdhui();
  return suite.map(([note, reussi]) => {
    if (algorithme === 'sm2') etat = appliquerSM2(etat, note, jour, null);
    else if (algorithme === 'progressif' && !reussi) {
      etat = { ...etat, compartiment: Math.max(1, etat.compartiment - 1), echeance: Dates.ajouter(jour, 1) };
    } else etat = Leitner.appliquer(etat, reussi, jour, reglage.intervalles, null);
    const jours = Dates.ecart(jour, etat.echeance);
    jour = etat.echeance;
    return { reponse: note ? NOTES_SM2[note].libelle : (reussi ? 'Réussie' : 'Ratée'), jours, boite: etat.compartiment };
  });
}

/** Délai, en jours, qu'une note donnerait à cette carte : affiché sous les boutons de SM-2. */
function delaiPrevu(etat, note, jour, paquet) {
  return Dates.ecart(jour, appliquerReglages(etat, note !== 'revoir', jour, paquet, note).echeance);
}

/**
 * Passages prévus d'une carte découverte aujourd'hui et toujours réussie,
 * jusqu'à l'évaluation (ou sur deux mois sans évaluation).
 */
function calendrierCarte(paquet, jour, dateEvaluation) {
  const fin = dateEvaluation || Dates.ajouter(jour, 60);
  const passages = [jour];
  let etat = { ...nouvelleCarte('simulation') };
  let date = jour;
  // Toujours réussie, notée « Bien » en SM-2. La date d'évaluation passée en
  // paramètre l'emporte sur celle enregistrée : la frise suit la saisie.
  const reglage = ReglagesPaquet.de(paquet);
  for (let i = 0; i < 40; i += 1) {
    etat = reglage.algorithme === 'sm2'
      ? appliquerSM2(etat, 'bien', date, dateEvaluation)
      : Leitner.appliquer(etat, true, date, reglage.intervalles, dateEvaluation);
    if (etat.echeance >= fin) break;
    date = etat.echeance;
    passages.push(date);
  }
  return { passages, fin };
}

/* ---------- Bibliothèque personnelle ---------- */

/** Paquets livrés retirés de l'application, et celui qui les remplace dans les bibliothèques. */
const PAQUETS_REMPLACES = { 'chimie-bases': 'unites', reflexes: 'conversions', nomenclature: 'conversions' };

/** Un paquet livré en brouillon (audit: 'brouillon') n'est montré qu'à un enseignant. */
function visiblePourMoi(paquet) {
  return Boolean(paquet) && (paquet.audit !== 'brouillon' || Porte.enseignant());
}

const Bibliotheque = {
  /** Clés des paquets ajoutés (intégrés ou publiés par un enseignant). */
  adoptes: null,

  async charger() {
    const stocke = await Depot.lire('bibliotheque');
    this.adoptes = stocke && Array.isArray(stocke.paquets) ? stocke.paquets : null;
    // Un élève qui avait un ancien paquet livré trouve son remplaçant à sa place.
    if (this.adoptes && this.adoptes.some((cle) => PAQUETS_REMPLACES[cle])) {
      this.adoptes = [...new Set(this.adoptes.map((cle) => PAQUETS_REMPLACES[cle] || cle))];
    }
  },

  /** Tant que l'élève n'a rien choisi : les paquets intégrés de son niveau. Un paquet
   *  « resonance » (Python de spé PC) ne vient d'office qu'aux comptes passés par
   *  Résonance : les autres terminales du site (enseignement scientifique) l'ajoutent
   *  elles-mêmes si elles le veulent. Un paquet en brouillon n'est visible que d'un
   *  enseignant, le temps de l'audit. */
  cles() {
    if (this.adoptes) return this.adoptes.filter((cle) => visiblePourMoi(Paquets.get(cle)));
    const compte = Nuage.compte();
    return Paquets.liste.filter((p) => p.origine === 'integre' && visiblePourMoi(p)
      && (!Profil.niveau || p.niveaux.includes(Profil.niveau))
      && (!p.resonance || (compte && compte.resonance))).map((p) => p.cle);
  },

  contient(cle) {
    const paquet = Paquets.get(cle);
    if (paquet && paquet.proprietaire) return true;
    return this.cles().includes(cle);
  },

  /** Paquets de la bibliothèque, ses propres paquets en tête. */
  paquets() {
    const miens = Paquets.liste.filter((p) => p.proprietaire);
    const adoptes = this.cles().map((cle) => Paquets.get(cle)).filter((p) => p && !p.proprietaire);
    return [...miens, ...adoptes];
  },

  async enregistrer(cles) {
    this.adoptes = [...new Set(cles)];
    await Depot.ecrire('bibliotheque', { paquets: this.adoptes });
  },

  async ajouter(cle) {
    await this.enregistrer([...this.cles(), cle]);
  },

  async retirer(cle) {
    await this.enregistrer(this.cles().filter((c) => c !== cle));
  },
};

/* ---------- Modèles de cartes ---------- */

const MODELES = {
  simple: {
    titre: 'Question → réponse',
    resume: 'La carte classique : on se pose la question, on retourne.',
    icone: 'Q→R',
  },
  double: {
    titre: 'Dans les deux sens',
    resume: 'Deux cartes en une : mot ↔ définition, nom ↔ formule.',
    icone: 'A⇄B',
  },
  qcm: {
    titre: 'QCM',
    resume: 'Une bonne réponse et jusqu’à sept pièges que tu choisis.',
    icone: 'ABCD',
  },
  saisie: {
    titre: 'Réponse à écrire',
    resume: 'Il faudra taper la réponse exacte : un mot, un nombre.',
    icone: 'Aa_',
  },
  masques: {
    titre: 'Photo à trous',
    resume: 'Photographie ta fiche, cache des zones : une carte par zone.',
    icone: '▦?',
  },
};

const COULEURS_PAQUET = ['#1B2A4A', '#E8792E', '#3FA9F5', '#2E9E6A', '#8A4FD8', '#D64570', '#C9A227', '#56647D'];

function texteCourt(valeur, max) {
  return String(valeur ?? '').replace(/\r\n/g, '\n').trim().slice(0, max);
}

/** Nettoie le contenu d'une carte avant envoi : rien d'autre que les champs prévus. */
function nettoyerContenu(modele, source) {
  const contenu = {
    recto: texteCourt(source.recto, 1000),
    verso: texteCourt(source.verso, 1500),
    aide: texteCourt(source.aide, 600),
  };
  for (const cle of ['photoRecto', 'photoVerso', 'photo']) {
    if (typeof source[cle] === 'string' && source[cle]) contenu[cle] = source[cle].slice(0, 200);
  }
  if (modele === 'qcm') {
    contenu.faux = (source.faux || []).map((f) => texteCourt(f, 200)).filter(Boolean).slice(0, 7);
  }
  if (modele === 'saisie') {
    contenu.acceptees = (source.acceptees || []).map((f) => texteCourt(f, 200)).filter(Boolean).slice(0, 10);
  }
  if (modele === 'masques') {
    const borne = (v) => Math.min(1, Math.max(0, Math.round(Number(v) * 10000) / 10000));
    contenu.zones = (source.zones || []).slice(0, 40).map((z) => ({ x: borne(z.x), y: borne(z.y), l: borne(z.l), h: borne(z.h) }))
      .filter((z) => z.l > 0.005 && z.h > 0.005);
  }
  return contenu;
}

/** Photos référencées par une ligne de carte. */
function photosDeLigne(ligne) {
  const c = ligne.contenu || {};
  return [c.photoRecto, c.photoVerso, c.photo].filter(Boolean);
}

/** Une ligne leitner_cartes → une ou plusieurs cartes de révision. */
function cartesDeLigne(ligne) {
  const c = ligne.contenu || {};
  const commun = { source: ligne.id, aide: c.aide || null };
  const courte = (texte) => Boolean(texte) && texte.length <= 90 && !texte.includes('\n');
  const formatsTexte = (reponse, photo) => (courte(reponse) && !photo ? ['retournement', 'qcm'] : ['retournement']);

  switch (ligne.modele) {
    case 'double':
      return [
        { ...commun, id: ligne.id, question: c.recto, reponse: c.verso, photoQuestion: c.photoRecto,
          photoReponse: c.photoVerso, formats: formatsTexte(c.verso, c.photoVerso) },
        { ...commun, id: `${ligne.id}~inverse`, question: c.verso, reponse: c.recto, photoQuestion: c.photoVerso,
          photoReponse: c.photoRecto, formats: formatsTexte(c.recto, c.photoRecto), inverse: true },
      ];
    case 'qcm':
      return [{ ...commun, id: ligne.id, question: c.recto, reponse: c.verso, photoQuestion: c.photoRecto,
        distracteurs: c.faux || [], formats: ['qcm', 'retournement'] }];
    case 'saisie': {
      const nombre = nombreSaisi(c.verso);
      const carte = { ...commun, id: ligne.id, question: c.recto, reponse: c.verso, photoQuestion: c.photoRecto,
        saisie: c.acceptees || [], formats: ['saisie', 'retournement'] };
      if (nombre !== null && !(c.acceptees || []).length) carte.nombre = nombre;
      return [carte];
    }
    case 'masques':
      return (c.zones || []).map((zone, index) => ({
        ...commun,
        id: `${ligne.id}#${index}`,
        question: c.recto || '',
        reponse: '',
        masque: { photo: c.photo, zones: c.zones, index },
        formats: ['retournement'],
      }));
    default:
      return [{ ...commun, id: ligne.id, question: c.recto, reponse: c.verso, photoQuestion: c.photoRecto,
        photoReponse: c.photoVerso, formats: formatsTexte(c.verso, c.photoVerso) }];
  }
}

/** Le QCM a besoin d'au moins trois pièges : ceux de la carte, sinon le paquet. */
function convertirPaquet(ligne, lignesCartes, { origine, proprietaire }) {
  const cartes = lignesCartes
    .filter((c) => c.paquet_id === ligne.id)
    .sort((a, b) => a.ordre - b.ordre || a.cree_le.localeCompare(b.cree_le))
    .flatMap(cartesDeLigne)
    .map((carte) => ({ ...carte, qcm: carte.formats.includes('qcm') }));
  const reglages = ligne.reglages || {};
  return {
    cle: `p:${ligne.id}`,
    id: ligne.id,
    titre: ligne.titre,
    resume: ligne.description || '',
    theme: ligne.theme || '',
    couleur: ligne.couleur || '',
    niveaux: ligne.niveaux || [],
    public: ligne.public,
    auteur: ligne.auteur,
    origine,
    proprietaire,
    intervalles: intervallesValides(reglages.intervalles) || INTERVALLES_CONTENU,
    maj: ligne.maj_le,
    sections: [{ cle: 'cartes', titre: 'Toutes les cartes', consigne: null, cartes }],
  };
}

/* ---------- Paquets en ligne ---------- */

const COLONNES_PAQUET = 'id,auteur,titre,theme,description,couleur,public,niveaux,reglages,cree_le,maj_le';
const COLONNES_CARTE = 'id,paquet_id,auteur,modele,contenu,ordre,cree_le,maj_le';

const Perso = {
  /** Réinscrit dans Paquets les paquets en ligne de la copie locale. */
  inscrire() {
    for (const paquet of [...Paquets.liste]) if (paquet.origine !== 'integre') Paquets.retirer(paquet.cle);
    const { paquets, cartes, publics, cartesPubliques } = Depot.contenu;
    const uid = Depot.uid;
    for (const ligne of paquets) {
      Paquets.inscrire(convertirPaquet(ligne, cartes, { origine: ligne.public ? 'prof' : 'perso', proprietaire: true }));
    }
    for (const ligne of publics) {
      if (ligne.auteur === uid) continue;
      Paquets.inscrire(convertirPaquet(ligne, cartesPubliques, { origine: 'prof', proprietaire: false }));
    }
  },

  /** Récupère ses paquets et ceux de la bibliothèque commune qu'on a ajoutés. */
  async synchroniser() {
    if (!Depot.uid) return;
    const uid = Depot.uid;
    const adoptes = Bibliotheque.cles().filter((c) => c.startsWith('p:')).map((c) => c.slice(2))
      .filter((id) => /^[0-9a-f-]{36}$/.test(id));
    const [paquets, cartes] = await Promise.all([
      Nuage.tout(`leitner_paquets?select=${COLONNES_PAQUET}&auteur=eq.${uid}&order=cree_le`),
      Nuage.tout(`leitner_cartes?select=${COLONNES_CARTE}&auteur=eq.${uid}&order=ordre,cree_le`),
    ]);
    let publics = [];
    let cartesPubliques = [];
    if (adoptes.length) {
      const liste = adoptes.join(',');
      [publics, cartesPubliques] = await Promise.all([
        Nuage.tout(`leitner_paquets?select=${COLONNES_PAQUET}&public=eq.true&id=in.(${liste})`),
        Nuage.tout(`leitner_cartes?select=${COLONNES_CARTE}&paquet_id=in.(${liste})&order=ordre,cree_le`),
      ]);
    }
    if (Depot.uid !== uid) return;
    await Depot.enregistrerContenu({ paquets, cartes, publics, cartesPubliques });
    this.inscrire();
  },

  /** Paquets publiés par les enseignants, avec leur nombre de cartes. */
  async catalogue() {
    return Nuage.tout(`leitner_paquets?select=${COLONNES_PAQUET},leitner_cartes(count)&public=eq.true&order=theme,titre`);
  },

  /** Aperçu des cartes d'un paquet public, avant de l'ajouter. */
  async cartesPubliques(id) {
    return Nuage.tout(`leitner_cartes?select=${COLONNES_CARTE}&paquet_id=eq.${id}&order=ordre,cree_le`);
  },

  ligne(id) {
    return Depot.contenu.paquets.find((p) => p.id === id) || null;
  },

  lignesCartes(paquetId) {
    return Depot.contenu.cartes
      .filter((c) => c.paquet_id === paquetId)
      .sort((a, b) => a.ordre - b.ordre || a.cree_le.localeCompare(b.cree_le));
  },

  themes() {
    const themes = new Set(Paquets.liste.map((p) => p.theme).filter(Boolean));
    return [...themes].sort(comparerFr);
  },

  /* Chaque écriture met à jour la copie locale à partir de la réponse du
   * serveur : on n'affiche que ce qui a vraiment été enregistré. */

  async enregistrerPaquet(id, donnees) {
    const corps = {
      titre: texteCourt(donnees.titre, 80) || 'Sans titre',
      theme: texteCourt(donnees.theme, 60),
      description: texteCourt(donnees.description, 400),
      couleur: COULEURS_PAQUET.includes(donnees.couleur) ? donnees.couleur : '',
      public: Boolean(donnees.public && Nuage.compte() && Nuage.compte().prof),
      niveaux: (donnees.niveaux || []).filter((n) => NIVEAUX.some(([v]) => v === n)),
    };
    if (donnees.intervalles !== undefined) {
      corps.reglages = donnees.intervalles ? { intervalles: intervallesValides(donnees.intervalles) } : {};
    }
    const contenu = Depot.contenu;
    let ligne;
    if (id) {
      [ligne] = await Nuage.api(`leitner_paquets?id=eq.${id}&select=${COLONNES_PAQUET}`, {
        method: 'PATCH', corps, prefer: 'return=representation',
      });
      contenu.paquets = contenu.paquets.map((p) => (p.id === id ? ligne : p));
    } else {
      [ligne] = await Nuage.api(`leitner_paquets?select=${COLONNES_PAQUET}`, {
        method: 'POST', corps: { ...corps, auteur: Depot.uid }, prefer: 'return=representation',
      });
      contenu.paquets = [...contenu.paquets, ligne];
    }
    await Depot.enregistrerContenu(contenu);
    this.inscrire();
    return ligne;
  },

  async supprimerPaquet(id) {
    const photos = this.lignesCartes(id).flatMap(photosDeLigne);
    await Nuage.api(`leitner_paquets?id=eq.${id}`, { method: 'DELETE', prefer: 'return=minimal' });
    const contenu = Depot.contenu;
    contenu.paquets = contenu.paquets.filter((p) => p.id !== id);
    contenu.cartes = contenu.cartes.filter((c) => c.paquet_id !== id);
    await Depot.enregistrerContenu(contenu);
    await Photos.supprimer(photos);
    this.inscrire();
  },

  async enregistrerCarte(paquetId, id, modele, source) {
    const contenu = nettoyerContenu(modele, source);
    const store = Depot.contenu;
    let ligne;
    if (id) {
      const avant = store.cartes.find((c) => c.id === id);
      [ligne] = await Nuage.api(`leitner_cartes?id=eq.${id}&select=${COLONNES_CARTE}`, {
        method: 'PATCH', corps: { modele, contenu }, prefer: 'return=representation',
      });
      store.cartes = store.cartes.map((c) => (c.id === id ? ligne : c));
      // Photos remplacées ou retirées : on libère la place.
      if (avant) {
        const gardees = new Set(photosDeLigne(ligne));
        await Photos.supprimer(photosDeLigne(avant).filter((p) => !gardees.has(p)));
      }
    } else {
      const ordre = this.lignesCartes(paquetId).reduce((m, c) => Math.max(m, c.ordre), 0) + 1;
      [ligne] = await Nuage.api(`leitner_cartes?select=${COLONNES_CARTE}`, {
        method: 'POST', corps: { paquet_id: paquetId, auteur: Depot.uid, modele, contenu, ordre }, prefer: 'return=representation',
      });
      store.cartes = [...store.cartes, ligne];
    }
    await Depot.enregistrerContenu(store);
    this.inscrire();
    return ligne;
  },

  /** Création en lot (import de texte). */
  async creerCartes(paquetId, liste) {
    const store = Depot.contenu;
    let ordre = this.lignesCartes(paquetId).reduce((m, c) => Math.max(m, c.ordre), 0);
    const corps = liste.map(({ modele, contenu }) => {
      ordre += 1;
      return { paquet_id: paquetId, auteur: Depot.uid, modele, contenu: nettoyerContenu(modele, contenu), ordre };
    });
    const lignes = [];
    for (let i = 0; i < corps.length; i += 200) {
      lignes.push(...await Nuage.api(`leitner_cartes?select=${COLONNES_CARTE}`, {
        method: 'POST', corps: corps.slice(i, i + 200), prefer: 'return=representation',
      }));
    }
    store.cartes = [...store.cartes, ...lignes];
    await Depot.enregistrerContenu(store);
    this.inscrire();
    return lignes.length;
  },

  async supprimerCarte(id) {
    const store = Depot.contenu;
    const ligne = store.cartes.find((c) => c.id === id);
    await Nuage.api(`leitner_cartes?id=eq.${id}`, { method: 'DELETE', prefer: 'return=minimal' });
    store.cartes = store.cartes.filter((c) => c.id !== id);
    await Depot.enregistrerContenu(store);
    if (ligne) await Photos.supprimer(photosDeLigne(ligne));
    this.inscrire();
  },
};

/* repris de Appli_Leitner/src/js/50-leitner.js (fichier entier) */
/* Moteur Leitner et files de révision.
 *
 * La mécanique (compartiments, échéances, tri par fragilité) ne sait rien de ce
 * qu'il y a sur les cartes : elle sert aussi bien aux visages du trombinoscope
 * qu'aux paquets de contenu, qui apportent seulement leur propre rythme. */

/**
 * Où remettre une carte ratée dans la file : à une place tirée au hasard, au
 * moins ECART_REPRISE cartes plus loin quand le lot le permet, sinon parmi les
 * dernières : l'ordre de retour ne doit rien apprendre.
 */
function placeReprise(file, position) {
  let debut = Math.min(position + 1 + ECART_REPRISE, file.length);
  if (file.length - debut < 2) debut = Math.min(position + 2, file.length);
  return debut + Math.floor(Math.random() * (file.length - debut + 1));
}

/** Trombinoscope : calibré pour reconnaître une classe en trois semaines. */
const INTERVALLES = [1, 2, 3, 5, 8];
const SECONDES_PAR_CARTE = 8;
const MAX_REPRISES = 2;
/** Nombre minimal de cartes avant de revoir une carte ratée. */
const ECART_REPRISE = 3;

const MODES = {
  photo: 'Photo → identité',
  identite: 'Identité → photo',
  qcm: 'QCM',
};

/** secondesParCarte : rythme mesuré quand on en a un, valeur par défaut sinon. */
function estimerDuree(nombreCartes, secondesParCarte = null) {
  const minutes = Math.ceil((nombreCartes * (secondesParCarte || SECONDES_PAR_CARTE)) / 60);
  return nombreCartes === 0 ? '0 min' : `≈ ${minutes} min`;
}

const Leitner = {
  /**
   * Résultat d'une réponse notée. Fonction pure.
   *
   * dateEvaluation : tant qu'elle n'est pas passée, aucune carte n'est
   * repoussée au-delà de la veille. Le rythme normal reprend ensuite.
   */
  appliquer(carte, reussi, jour, intervalles = INTERVALLES, dateEvaluation = null) {
    const compartiment = reussi ? Math.min(5, carte.compartiment + 1) : 1;
    let echeance = Dates.ajouter(jour, intervalles[compartiment - 1]);
    if (dateEvaluation && jour < dateEvaluation) {
      const veille = Dates.ajouter(dateEvaluation, -1);
      const auPlusTard = veille > jour ? veille : Dates.ajouter(jour, 1);
      if (echeance > auPlusTard) echeance = auPlusTard;
    }
    return {
      ...carte,
      compartiment,
      introduite: carte.introduite ?? jour,
      echeance,
      passages: carte.passages + 1,
      reussites: carte.reussites + (reussi ? 1 : 0),
      dernierPassage: jour,
      dernierEchec: reussi ? carte.dernierEchec : jour,
    };
  },

  /**
   * Trombinoscope : une réponse à plusieurs niveaux.
   *   'sur'      tout retrouvé sans hésiter : la carte monte d'une boîte ;
   *   'hesitant' tout retrouvé en hésitant, ou le nom sans la classe : elle
   *              reste dans sa boîte et revient au même rythme ;
   *   'partiel'  une partie seulement : elle descend d'une boîte et revient demain ;
   *   'echec'    rien : retour en boîte 1.
   * Fonction pure.
   */
  noter(carte, niveau, jour, intervalles = INTERVALLES) {
    if (niveau === 'sur') return this.appliquer(carte, true, jour, intervalles);
    if (niveau === 'echec' || !niveau) return this.appliquer(carte, false, jour, intervalles);
    const hesitant = niveau === 'hesitant';
    const compartiment = hesitant ? Math.max(1, carte.compartiment) : Math.max(1, carte.compartiment - 1);
    return {
      ...carte,
      compartiment,
      introduite: carte.introduite ?? jour,
      echeance: Dates.ajouter(jour, hesitant ? intervalles[compartiment - 1] : 1),
      passages: carte.passages + 1,
      reussites: carte.reussites + (hesitant ? 1 : 0),
      dernierPassage: jour,
      dernierEchec: hesitant ? carte.dernierEchec : jour,
    };
  },

  /** Nombre minimal de jours avant d'atteindre le compartiment 5 sans aucun échec. */
  joursAvantMaitrise(carte, jour) {
    if (carte.introduite === null) return INTERVALLES.slice(1, 4).reduce((a, b) => a + b, 0);
    if (carte.compartiment === 5) return 0;
    const attente = Math.max(0, Dates.ecart(jour, carte.echeance));
    return attente + INTERVALLES.slice(carte.compartiment, 4).reduce((a, b) => a + b, 0);
  },

  /** Révisions restantes (sans échec) pour atteindre le compartiment 5. */
  revisionsRestantes(carte) {
    if (carte.introduite === null) return 4;
    return 5 - carte.compartiment;
  },

  quotaNouvelles(jour) {
    const { nouvellesDuJour } = Etat.suivi;
    const dejaIntroduites = nouvellesDuJour && nouvellesDuJour.date === jour ? nouvellesDuJour.n : 0;
    return Math.max(0, Etat.reglages.nouvellesParJour - dejaIntroduites);
  },

  sessionAlgoFaite(jour) {
    return Boolean(Etat.suivi.sessionAlgo && Etat.suivi.sessionAlgo.date === jour);
  },

  cartesDeClasse(classe) {
    return Etat.listeEleves(classe).map((e) => Etat.cartes.get(e.id)).filter(Boolean);
  },

  /** Situation du jour pour n'importe quelle liste de cartes. Fonction pure. */
  bilanListe(cartes, jour, quotaNouvelles) {
    const dues = cartes
      .filter((c) => c.introduite !== null && c.echeance <= jour)
      .sort((a, b) => (a.echeance < b.echeance ? -1 : a.echeance > b.echeance ? 1 : a.compartiment - b.compartiment));
    const nouvelles = cartes.filter((c) => c.introduite === null);
    return {
      cartes,
      dues,
      enRetard: dues.filter((c) => c.echeance < jour).length,
      nouvelles,
      nouvellesDuJour: Math.min(quotaNouvelles, nouvelles.length),
    };
  },

  /** Situation du jour pour une classe (ou toutes). */
  bilan(classe, jour = Dates.aujourdhui()) {
    return {
      ...this.bilanListe(this.cartesDeClasse(classe), jour, this.quotaNouvelles(jour)),
      sessionAlgoFaite: this.sessionAlgoFaite(jour),
    };
  },


  /** Cartes les plus fragiles d'abord : compartiment bas, échec récent. */
  trierParFragilite(cartes) {
    const rang = (c) => (c.introduite === null ? 1.5 : c.compartiment);
    return [...cartes].sort((a, b) => rang(a) - rang(b)
      || (b.dernierEchec || '').localeCompare(a.dernierEchec || '')
      || (a.echeance || '').localeCompare(b.echeance || ''));
  },

  fileLibre(classe) {
    const cartes = this.cartesDeClasse(classe);
    const etudiees = cartes.filter((c) => c.introduite !== null);
    return this.trierParFragilite(etudiees.length ? etudiees : cartes).map((c) => c.id);
  },
};

/* ---------- Session de révision en cours ---------- */

const Session = {
  active: null,

  /**
   * type : 'jour' (algorithmique si c'est la première du jour), 'libre' ou 'cours'.
   */
  demarrer({ type, mode, classe, limiteDues = null }) {
    const jour = Dates.aujourdhui();
    const algo = type === 'jour' && !Leitner.sessionAlgoFaite(jour);
    this.active = {
      id: nouvelId(),
      type,
      mode,
      classe,
      algo,
      jour,
      limiteDues,
      duesPrises: 0,
      vues: new Set(),
      lot: 0,
      file: [],
      position: 0,
      resultats: [],
    };
    return this.chargerLot();
  },

  /** Cartes encore disponibles pour la session algorithmique : dues les plus anciennes, puis nouvelles. */
  resteAlgo() {
    const s = this.active;
    const b = Leitner.bilan(s.classe, s.jour);
    let dues = b.dues.filter((c) => !s.vues.has(c.id));
    if (s.limiteDues !== null) dues = dues.slice(0, Math.max(0, s.limiteDues - s.duesPrises));
    const nouvelles = b.nouvelles.filter((c) => !s.vues.has(c.id)).slice(0, b.nouvellesDuJour);
    return { dues: dues.map((c) => c.id), nouvelles: nouvelles.map((c) => c.id) };
  },

  /** Prépare le lot suivant. Renvoie le nombre de cartes ajoutées. */
  chargerLot() {
    const s = this.active;
    const taille = Etat.reglages.tailleSession;
    let ids;
    if (s.algo) {
      const { dues, nouvelles } = this.resteAlgo();
      ids = [...dues, ...nouvelles].slice(0, taille);
      s.duesPrises += ids.filter((id) => dues.includes(id)).length;
    } else {
      let candidats = Leitner.fileLibre(s.classe).filter((id) => !s.vues.has(id));
      if (!candidats.length) {
        s.vues.clear();
        candidats = Leitner.fileLibre(s.classe);
      }
      ids = s.type === 'cours' && s.lot === 0 ? candidats : candidats.slice(0, taille);
    }
    melanger(ids);
    s.file = ids.map((id) => ({ id, reprises: 0, reprise: false }));
    s.position = 0;
    s.resultats = [];
    s.lot += 1;
    for (const id of ids) s.vues.add(id);
    return ids.length;
  },

  /** Nombre de cartes que « continuer » proposerait. */
  restant() {
    const s = this.active;
    if (!s) return 0;
    if (s.algo) {
      const { dues, nouvelles } = this.resteAlgo();
      return dues.length + nouvelles.length;
    }
    return Leitner.fileLibre(s.classe).length;
  },

  elementCourant() {
    const s = this.active;
    return s && s.position < s.file.length ? s.file[s.position] : null;
  },

  /** niveau : 'sur' | 'hesitant' | 'partiel' | 'echec' (Leitner.noter) ; à défaut, déduit de reussi. */
  async repondre(reussi, niveau = null) {
    const s = this.active;
    const element = this.elementCourant();
    if (!element) return;

    if (!element.reprise) {
      s.resultats.push({ id: element.id, reussi, niveau });
      const carte = Etat.cartes.get(element.id);
      if (s.algo && carte) {
        const nouvelle = carte.introduite === null;
        await Etat.enregistrerCarte(Leitner.noter(carte, niveau || (reussi ? 'sur' : 'echec'), s.jour));
        const suivi = {};
        if (!Leitner.sessionAlgoFaite(s.jour)) suivi.sessionAlgo = { date: s.jour, id: s.id };
        if (nouvelle) {
          const courant = Etat.suivi.nouvellesDuJour;
          suivi.nouvellesDuJour = { date: s.jour, n: (courant && courant.date === s.jour ? courant.n : 0) + 1 };
        }
        if (Object.keys(suivi).length) await Etat.enregistrerSuivi(suivi);
      }
    }
    // Une carte ratée revient plus loin dans le lot, sans nouvelle notation.
    if (!reussi && element.reprises < MAX_REPRISES) {
      s.file.splice(placeReprise(s.file, s.position), 0, { id: element.id, reprises: element.reprises + 1, reprise: true });
    }
    s.position += 1;
  },

  arreter() {
    this.active = null;
  },
};
