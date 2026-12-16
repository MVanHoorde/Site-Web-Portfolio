/* Démo 29 (formation IA) — code RECOPIÉ tel quel de l'application Boîte à cartes
 * (dépôt Appli_Leitner, état du 11/11/2026). Dans la vraie application, tous ces
 * fichiers sont concaténés en un seul script par build.py ; ici ils sont chargés
 * l'un après l'autre, dans le même ordre. Ne pas corriger ici : corriger l'appli. */
'use strict';

/* repris de Appli_Leitner/src/js/33-contenu-conversions.js, lignes 17-87 (outils de tirage et d'écriture) */
/** [nom, symbole, exposant] : le tableau des préfixes de l'outil O1. */
const PREFIXES_SI = [
  ['giga', 'G', 9], ['méga', 'M', 6], ['kilo', 'k', 3], ['hecto', 'h', 2], ['déca', 'da', 1],
  ['déci', 'd', -1], ['centi', 'c', -2], ['milli', 'm', -3], ['micro', 'µ', -6], ['nano', 'n', -9],
  ['pico', 'p', -12], ['femto', 'f', -15],
];

function auHasard(liste) {
  return liste[Math.floor(Math.random() * liste.length)];
}

function entierEntre(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** Un entier non nul entre min et max. */
function exposantNonNul(min, max) {
  let n = 0;
  while (n === 0) n = entierEntre(min, max);
  return n;
}

function pileOuFace() {
  return Math.random() < 0.5;
}

/** Retire le bruit des flottants : 0,1 × 3 = 0,30000000000000004. */
function net(x) {
  return Number(x.toPrecision(12));
}

/** Écriture française : virgule, espaces des milliers, vrai signe moins. */
function nombreFr(x) {
  return net(x).toLocaleString('fr-FR', { maximumFractionDigits: 12 }).replace('-', '−');
}

function p10(n) {
  return `10^{${n}}`;
}

function sci(m, n) {
  return `${nombreFr(m)} × 10^{${n}}`;
}

/** Écriture scientifique a × 10ⁿ, 1 ⩽ a < 10 ; « 10ⁿ » quand a = 1. */
function enScientifique(x) {
  if (x === 0) return '0';
  let n = Math.floor(Math.log10(Math.abs(x)));
  let m = net(x / 10 ** n);
  if (Math.abs(m) >= 10) {
    m = net(m / 10);
    n += 1;
  }
  if (Math.abs(m) < 1) {
    m = net(m * 10);
    n -= 1;
  }
  if (n === 0) return nombreFr(m);
  return Math.abs(m) === 1 ? `${m < 0 ? '−' : ''}${p10(n)}` : sci(m, n);
}

/** Résultat lisible : décimal entre 10⁻³ et 10⁶, écriture scientifique ailleurs. */
function valeurFr(x) {
  const a = Math.abs(x);
  return x === 0 || (a >= 1e-3 && a < 1e6) ? nombreFr(x) : enScientifique(x);
}

/** Valeurs d'énoncé : un ou deux chiffres significatifs, rarement un nombre rond. */
function mesure() {
  return auHasard([1.2, 1.5, 2.5, 3, 3.6, 4.2, 4.5, 6, 6.4, 7.5, 8, 9.6, 12, 15, 25, 36, 45, 64, 75, 120, 250, 350, 480]);
}

/* repris de Appli_Leitner/src/js/33-contenu-conversions.js, lignes 89-112 (familleConversion, toutesPaires) */
/**
 * Famille de conversions : paires = [[[départ, exposant], [arrivée, exposant]], …],
 * l'exposant étant celui de la puissance de dix par rapport à une même unité
 * (déjà doublé ou triplé pour les surfaces et les volumes).
 */
function familleConversion(id, question, paires, aide) {
  return {
    id,
    question,
    formats: ['saisie'],
    aide,
    generer() {
      const [[de, eDe], [vers, eVers]] = auHasard(paires);
      const v = mesure();
      const resultat = net(v * 10 ** (eDe - eVers));
      return { question: `${nombreFr(v)} ${de} = ? ${vers}`, reponse: `${valeurFr(resultat)} ${vers}`, nombre: resultat, unite: vers };
    },
  };
}

/** Toutes les paires ordonnées d'une liste d'unités : [[a, b], [b, a], …]. */
function toutesPaires(unites) {
  return unites.flatMap((a) => unites.filter((b) => b !== a).map((b) => [a, b]));
}

/* repris de Appli_Leitner/src/js/33-contenu-conversions.js, lignes 130-131 (AIDE_SENS) */
const AIDE_SENS = 'Vers une unité plus petite, le nombre grossit ; vers une unité plus grande, il rétrécit. '
  + 'Si ton résultat va dans l’autre sens, tu as inversé le signe.';

/* repris de Appli_Leitner/src/js/33-contenu-conversions.js, lignes 500-500 (MASSES) */
const MASSES = [['kg', 3], ['g', 0], ['mg', -3], ['µg', -6]];

/* repris de Appli_Leitner/src/js/33-contenu-conversions.js, lignes 1457-1461 (pieges) */
/** Pièges distincts de la bonne réponse et entre eux. */
function pieges(bonne, liste) {
  return [...new Set(liste)].filter((p) => p !== bonne);
}


/* repris de Appli_Leitner/src/js/33-contenu-conversions.js, lignes 144-171 (deux premières cartes du niveau 1) */
const EXTRAIT_CONVERSIONS_N1 = [
  {
    id: 'conversions.n1.prefixe-valeur',
    question: 'Que vaut un préfixe ?',
    formats: ['qcm'],
    generer() {
      const [nom, symbole, e] = auHasard(PREFIXES_SI);
      return {
        question: `Que vaut le préfixe ${nom} (${symbole}) ?`,
        reponse: p10(e),
        distracteurs: pieges(p10(e), [-e, e + 1, e - 1, e + 3, e - 3, 2 * e, e === 1 ? 2 : -e * 2].map(p10)),
        aide: 'Un préfixe n’est rien d’autre qu’une puissance de dix qu’on a baptisée.',
      };
    },
  },
  {
    id: 'conversions.n1.prefixe-nom',
    question: 'Quel préfixe pour cette puissance de dix ?',
    formats: ['saisie'],
    generer() {
      const [nom, symbole, e] = auHasard(PREFIXES_SI);
      const sansAccent = nom.normalize('NFD').replace(/[̀-ͯ]/g, '');
      return {
        question: `Quel préfixe correspond à ${p10(e)} ?`,
        reponse: `${nom} (${symbole})`,
        saisie: [nom, sansAccent, symbole, `${nom} ${symbole}`],
      };
    },
  },
];

/* repris de Appli_Leitner/src/js/34-contenu-unites.js, lignes 18-111 (SANS_UNITE, de, majuscule, uniteAffichee, carteGrandeur, famillesGrandeurs) */

/** Ce que l'élève peut taper pour une grandeur sans unité. */
const SANS_UNITE = ['sans unité', 'sans unite', 'aucune', 'aucune unité', 'sans', 'adimensionné', 'adimensionnel',
  'sans dimension', 'pas d’unité', 'pas d unite', 'rien', '1'];

/** « la masse » → « de la masse » ; « le poids » → « du poids ». */
function de(nom) {
  if (nom.startsWith('le ')) return `du ${nom.slice(3)}`;
  if (nom.startsWith('les ')) return `des ${nom.slice(4)}`;
  return `de ${nom}`;
}

function majuscule(texte) {
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

/**
 * Une grandeur : [clé, nom avec article, symbole, unités, pièges, aide].
 * unités : une unité ou une liste d'unités acceptées (la première est affichée),
 * null pour une grandeur sans unité, ou { affiche, accepte } pour une unité que
 * le lecteur d'unités ne connaît pas (dB, rad) ou ne doit pas confondre (K et °C).
 */
function uniteAffichee(unites) {
  if (!unites) return 'sans unité';
  if (Array.isArray(unites)) return unites[0];
  return typeof unites === 'string' ? unites : unites.affiche;
}

function carteGrandeur(niveau, [cle, nom, symbole, unites, distracteurs, aide]) {
  const carte = {
    id: `unites.${niveau}.${cle}`,
    question: `Unité ${de(nom)} (${symbole}) ?`,
    reponse: uniteAffichee(unites),
    formats: ['saisie', 'qcm'],
    distracteurs,
    aide,
  };
  if (!unites) carte.saisie = SANS_UNITE;
  else if (typeof unites === 'object' && !Array.isArray(unites)) carte.saisie = unites.accepte;
  else carte.uniteAttendue = unites;
  return carte;
}

/** Trois familles par niveau : le symbole, la grandeur derrière une unité, vrai ou faux. */
function famillesGrandeurs(niveau, donnees) {
  return [
    {
      id: `unites.${niveau}.symboles`,
      question: 'Symbole usuel d’une grandeur',
      formats: ['qcm'],
      generer() {
        const [, nom, symbole] = auHasard(donnees);
        const autres = melanger([...new Set(donnees.map((d) => d[2]))].filter((s) => s !== symbole));
        return { question: `Symbole usuel ${de(nom)} ?`, reponse: symbole, distracteurs: autres.slice(0, 6) };
      },
    },
    {
      id: `unites.${niveau}.grandeur-depuis-unite`,
      question: 'Quelle grandeur s’exprime dans cette unité ?',
      formats: ['qcm'],
      generer() {
        const avecUnite = donnees.filter((d) => d[3]);
        const [, nom, symbole, unites] = auHasard(avecUnite);
        const affichee = uniteAffichee(unites);
        // Pas de piège qui s'exprime dans la même unité : il serait juste aussi.
        const autres = avecUnite.filter((d) => d[1] !== nom && !memeUnite(uniteAffichee(d[3]), affichee)
          && uniteAffichee(d[3]) !== affichee);
        return {
          question: `Quelle grandeur s’exprime en ${affichee} ?`,
          reponse: `${majuscule(nom)} (${symbole})`,
          distracteurs: melanger(autres).slice(0, 6).map((d) => `${majuscule(d[1])} (${d[2]})`),
        };
      },
    },
    {
      id: `unites.${niveau}.vrai-faux`,
      question: 'Une grandeur et son unité : vrai ou faux ?',
      formats: ['vraifaux'],
      generer() {
        const [, nom, symbole, unites, distracteurs] = auHasard(donnees);
        const juste = uniteAffichee(unites);
        const vrai = pileOuFace();
        const annonce = vrai ? juste : auHasard(distracteurs);
        const texte = (u) => (u === 'sans unité' ? 'est sans unité' : `s’exprime en ${u}`);
        return {
          question: `« ${majuscule(nom)} (${symbole}) ${texte(annonce)} »`,
          vrai,
          reponse: `${vrai ? 'Vrai' : 'Faux'} : ${nom} ${texte(juste)}.`,
        };
      },
    },
  ];
}


/* repris de Appli_Leitner/src/js/34-contenu-unites.js, GRANDEURS_SECONDE (lignes 115, 121-122, 124, 125, 129, 134, 135 :
 * sept grandeurs sur trente-trois, celles dont l'aide n'écrit pas de fraction) */
const EXTRAIT_GRANDEURS_SECONDE = [
  ['masse', 'la masse', 'm', 'kg', ['g', 'N', 'kg·m^{-3}', 'mol'], 'Le kilogramme est l’unité SI ; le gramme en est un sous-multiple.'],
  ['quantite-matiere', 'la quantité de matière', 'n', 'mol', ['g', 'mol·L^{-1}', 'g·mol^{-1}', 'sans unité'],
    'Une mole contient exactement 6,022 140 76 × 10^{23} entités.'],
  ['charge-elementaire', 'la charge élémentaire', 'e', 'C', ['V', 'A', 'eV', 'J'], 'e = 1,6 × 10^{-19} C.'],
  ['energie-transferee', 'l’énergie transférée', 'Q', 'J', ['W', '°C', 'N', 'J·kg^{-1}'], 'Toute énergie s’exprime en joules.'],
  ['force', 'la force', 'F', 'N', ['kg', 'J', 'Pa', 'W'], 'Le newton : 1 N = 1 kg·m·s⁻².'],
  ['poids', 'le poids', 'P', 'N', ['kg', 'N·kg^{-1}', 'J', 'g'], 'Le poids est une force : il s’exprime en newtons, la masse en kilogrammes.'],
  ['periode', 'la période', 'T', 's', ['Hz', 's^{-1}', 'm', 'm·s^{-1}'], 'Une durée : en secondes.'],
];
