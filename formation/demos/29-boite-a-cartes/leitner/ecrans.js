/* Démo 29 (formation IA) — code RECOPIÉ tel quel de l'application Boîte à cartes
 * (dépôt Appli_Leitner, état du 11/11/2026). Dans la vraie application, tous ces
 * fichiers sont concaténés en un seul script par build.py ; ici ils sont chargés
 * l'un après l'autre, dans le même ordre. Ne pas corriger ici : corriger l'appli. */
'use strict';

/* repris de Appli_Leitner/src/js/40-navigation.js, lignes 1-38 (Ecrans, aller, definirTitre, bandeau de date, clavier) */
/* Navigation par ancre (#/ecran/parametre) et composants partagés.
 *
 * Chaque écran déclare la porte à laquelle il appartient : 'prof' (par défaut),
 * 'eleve' ou 'tous'. Le contrôle se fait ici, en un seul endroit. */

const Ecrans = {};

function lireRoute() {
  const [nom, param] = location.hash.replace(/^#\/?/, '').split('/');
  return { nom: nom || 'accueil', param: param === undefined ? null : decodeURIComponent(param) };
}

function aller(nom, param = null) {
  const cible = `#/${nom}${param === null ? '' : '/' + encodeURIComponent(param)}`;
  if (location.hash === cible) afficher();
  else location.hash = cible;
}

function definirTitre(texte) {
  $('#titre').textContent = texte;
  document.title = texte === NOM_APP ? texte : `${texte} · ${NOM_APP}`;
}

function majBandeauDate() {
  const bandeau = $('#bandeau-date');
  bandeau.hidden = Dates.decalage === 0;
  if (Dates.decalage !== 0) {
    const signe = Dates.decalage > 0 ? '+' : '−';
    bandeau.textContent = `Mode test : date simulée au ${Dates.formater(Dates.aujourdhui(), true)} `
      + `(${signe}${pluriel(Math.abs(Dates.decalage), 'jour')})`;
  }
}

/** Gestionnaire clavier de l'écran courant (remplacé à chaque affichage). */
let toucheEcran = null;
document.addEventListener('keydown', (evenement) => {
  if (toucheEcran && !['INPUT', 'TEXTAREA', 'SELECT'].includes(evenement.target.tagName)) toucheEcran(evenement);
});

/* repris de Appli_Leitner/src/js/40-navigation.js, lignes 129-168 (selecteur, boutonMenu, champ, chiffre) */
/** Groupe de boutons exclusifs. options : [[valeur, libelle], …] */
function selecteur(options, valeurInitiale, auChangement, etiquette) {
  const barre = el('div', { class: 'puces', role: 'group', 'aria-label': etiquette });
  let valeur = valeurInitiale;
  const majEtat = () => {
    for (const bouton of barre.children) bouton.setAttribute('aria-pressed', String(bouton.dataset.valeur === valeur));
  };
  for (const [v, libelle] of options) {
    barre.append(el('button', {
      type: 'button',
      class: 'puce',
      'data-valeur': v,
      onclick: () => {
        valeur = v;
        majEtat();
        auChangement(v);
      },
    }, libelle));
  }
  majEtat();
  return barre;
}

function boutonMenu(libelle, detail, onclick, variante = '') {
  return el('button', { type: 'button', class: `bouton menu ${variante}`, onclick },
    el('span', { class: 'libelle', text: libelle }),
    detail && el('span', { class: 'detail', text: detail }));
}

function champ(libelle, controle, aide) {
  return el('label', { class: 'champ' },
    el('span', { class: 'champ-libelle', text: libelle }),
    controle,
    aide && el('span', { class: 'champ-aide', text: aide }));
}

function chiffre(valeur, libelle) {
  return el('div', { class: 'chiffre' }, el('strong', { text: valeur }), el('span', { text: libelle }));
}


/* repris de Appli_Leitner/src/js/60-revision.js, lignes 204-226 (boutonsAutoEvaluation) */
/** surReponse reçoit le verdict et se charge de noter puis de réafficher ;
 *  par défaut, la session du trombinoscope. */
function boutonsAutoEvaluation(surReponse = null) {
  const repondre = async (reussi) => {
    for (const b of rangee.querySelectorAll('button')) b.disabled = true;
    toucheEcran = null;
    if (surReponse) {
      await surReponse(reussi);
      return;
    }
    await Session.repondre(reussi);
    afficher();
  };
  const rangee = el('div', { class: 'rangee auto-evaluation' },
    el('button', { type: 'button', class: 'bouton accent grand', onclick: () => repondre(false) }, 'Je ne savais pas'),
    el('button', { type: 'button', class: 'bouton principal grand', onclick: () => repondre(true) }, 'Je savais'));
  toucheEcran = (e) => {
    if (e.key === 'ArrowLeft' || e.key === '1') repondre(false);
    if (e.key === 'ArrowRight' || e.key === '2') repondre(true);
  };
  return rangee;
}


/* repris de Appli_Leitner/src/js/62-revision-contenu.js (fichier entier) */
/* Révision des paquets de contenu : choix du paquet, carte en cours, bilan.
 *
 * Trois formats se partagent la même carte, et le mode « défis variés » en tire
 * un au hasard à chaque passage : reconnaître une réponse, la produire de tête
 * et l'écrire ne sollicitent pas la même mémoire.
 */

function texteCarte(texte, classe) {
  return formuleChimique(String(texte ?? ''), classe);
}

function etiquetteSection(paquet, cleSection) {
  const section = cleSection ? Paquets.section(paquet, cleSection) : null;
  return section ? section.titre : 'Tout le paquet';
}

/** Une consigne écrite pour la saisie (« Écris la formule… ») n'a plus de sens
 *  devant quatre propositions : la section peut en donner une autre. */
function consigneDe(paquet, element) {
  const carte = Paquets.index.get(element.id);
  const section = Paquets.section(paquet, carte.section);
  if (carte.masque) return 'Que cache la zone orange ?';
  if (element.format === 'vraifaux') return 'Vrai ou faux ?';
  if (carte.consigne) return carte.consigne;
  // Paquets créés dans l'appli, et paquets livrés qui mêlent les formats dans une section.
  if (paquet.origine !== 'integre' || paquet.consignesParFormat) {
    if (element.format === 'qcm') return 'Choisis la bonne réponse.';
    if (element.format === 'saisie') return 'Écris la réponse.';
    return 'Réponds de tête, puis retourne la carte.';
  }
  if (!section) return 'Que répondez-vous ?';
  if (element.format === 'qcm' && section.consigneQcm) return section.consigneQcm;
  return section.consigne || 'Que répondez-vous ?';
}

/* ---------- Liste des paquets ---------- */

function barreCompartiments(repartition) {
  const barre = el('div', { class: 'barre-compartiments', role: 'img',
    'aria-label': `${repartition.acquises} cartes acquises sur ${repartition.total}` });
  for (let i = 0; i < 5; i += 1) {
    const part = repartition.total ? (repartition.compte[i] / repartition.total) * 100 : 0;
    if (part > 0) barre.append(el('span', { class: `part c${i + 1}`, style: `width:${part}%` }));
  }
  return barre;
}

/* La bibliothèque et l'écran d'un paquet sont dans 84-bibliotheque-ecrans.js. */

function lancerContenu(options) {
  const nombre = SessionContenu.demarrer(options);
  if (!nombre) {
    SessionContenu.arreter();
    annoncer('Aucune carte à proposer pour cette sélection.');
    return;
  }
  aller('session-contenu');
}

/* ---------- Carte en cours ---------- */

Ecrans['session-contenu'] = {
  titre: 'Révision',
  titreCourt: 'Révision',
  parent: 'paquets',
  porte: 'tous',
  libelleRetour: 'Arrêter',
  pleinEcran: true,
  surRetour() {
    const retour = SessionContenu.active ? SessionContenu.active.retour : ['paquets'];
    SessionContenu.arreter();
    aller(...retour);
  },
  rendre(zone) {
    const s = SessionContenu.active;
    if (!s) {
      document.body.classList.remove('plein');
      zone.append(el('div', { class: 'pile' },
        el('p', { text: 'Aucune révision en cours.' }),
        el('button', { type: 'button', class: 'bouton principal', onclick: () => aller('paquets') }, 'Choisir un paquet')));
      return;
    }
    const element = SessionContenu.elementCourant();
    if (element) rendreCarteContenu(zone, element);
    else return rendreFinDeSerieContenu(zone);
  },
};

function rendreCarteContenu(zone, element) {
  const s = SessionContenu.active;
  const carte = Paquets.index.get(element.id);
  const paquet = Paquets.get(carte.paquet);
  const enonce = element.tirage || carte;
  definirTitre(`${s.titre} · ${FORMATS[element.format]}`);
  element.debut = element.debut || Date.now();

  const scene = el('div', { class: 'scene scene-texte' });
  const panneau = el('div', { class: 'panneau-reponse' });
  const entete = el('div', { class: 'revision-entete' },
    el('span', { text: `Carte ${s.position + 1} sur ${s.file.length}` }),
    element.reprise && el('span', { class: 'badge', text: 'À revoir' }),
    s.type === 'test' && el('span', { class: 'badge accent', text: 'Test de positionnement' }),
    !element.compte && !element.reprise && s.type !== 'test' && el('span', { class: 'badge', text: 'Hors barème' }),
    // Dans un objectif, on rappelle de quel paquet vient la carte.
    el('span', { text: s.paquets.length > 1 ? paquet.titre : etiquetteSection(paquet, carte.section) }));

  zone.append(el('div', { class: 'revision' },
    entete,
    el('div', { class: 'carte-revision' }, scene, panneau)));

  scene.append(el('p', { class: 'consigne', text: consigneDe(paquet, element) }));
  if (enonce.question) scene.append(texteCarte(enonce.question, String(enonce.question).length > 90 ? 'enonce long' : 'enonce'));
  if (carte.masque) scene.append(figureMasque(carte.masque, false));
  else if (carte.photoQuestion) scene.append(photoZoomable(carte.photoQuestion));
  if (paquet.chrono) scene.append(chronometre(element.debut));

  if (element.format === 'qcm') formatQcm(carte, enonce, element, panneau);
  else if (element.format === 'saisie') formatSaisie(carte, enonce, element, panneau);
  else if (element.format === 'vraifaux') formatVraiFaux(carte, enonce, element, panneau);
  else formatRetournement(carte, enonce, panneau, element);
}

/** Compteur discret, pour les paquets où la vitesse fait partie de l'exercice. */
function chronometre(debut) {
  const affichage = el('span', { class: 'chrono', text: '0 s' });
  const minuteur = setInterval(() => {
    if (!affichage.isConnected) {
      clearInterval(minuteur);
      return;
    }
    affichage.textContent = `${Math.round((Date.now() - debut) / 1000)} s`;
  }, 500);
  return affichage;
}

function blocReponse(carte, enonce) {
  const aide = enonce.aide || carte.aide;
  return el('div', { class: 'pile serree apparition' },
    enonce.reponse && el('div', { class: 'reponse' }, texteCarte(enonce.reponse, 'reponse-texte')),
    carte.photoReponse && photoZoomable(carte.photoReponse),
    aide && el('p', { class: 'discret aide' }, texteCarte(aide)));
}

/** Photo d'une carte ; un toucher l'agrandit en plein écran. */
function photoZoomable(chemin) {
  const image = Photos.image(chemin, 'photo-carte');
  image.addEventListener('click', () => agrandirPhoto(image.src));
  return image;
}

function agrandirPhoto(src) {
  if (!src) return;
  const fermer = () => voile.remove();
  const voile = el('div', { class: 'voile-photo', role: 'dialog', 'aria-label': 'Photo agrandie', onclick: fermer },
    el('img', { src, alt: 'Photo agrandie' }),
    el('button', { type: 'button', class: 'bouton', onclick: fermer }, 'Fermer'));
  document.body.append(voile);
}

/**
 * Photo à trous. Toutes les zones restent cachées ; la zone interrogée est
 * en orange, et révélée au retournement.
 */
function figureMasque(masque, revele) {
  const cadre = el('div', { class: 'masque-cadre' }, Photos.image(masque.photo, 'masque-photo'));
  masque.zones.forEach((zone, i) => {
    const cible = i === masque.index;
    cadre.append(el('span', {
      class: `masque-zone ${cible ? (revele ? 'revelee' : 'cible') : 'autre'}`,
      style: `left:${zone.x * 100}%;top:${zone.y * 100}%;width:${zone.l * 100}%;height:${zone.h * 100}%`,
    }, cible && !revele ? '?' : ''));
  });
  return cadre;
}

async function repondreContenu(reussi, note = null) {
  toucheEcran = null;
  await SessionContenu.repondre(reussi, note);
  afficher();
}

/** SM-2 : quatre notes, chacune avec le délai qu'elle donnerait à la carte. */
function boutonsNotesSM2(element) {
  const s = SessionContenu.active;
  const etat = Progression.obtenir(element.id);
  const delai = (note) => {
    if (!element.compte) return '';
    const jours = delaiPrevu(etat, note, s.jour, Paquets.deCarte(element.id));
    return jours <= 1 ? 'demain' : `dans ${jours} j`;
  };
  const rangee = el('div', { class: 'notes-sm2' });
  const noter = (note) => {
    for (const b of rangee.querySelectorAll('button')) b.disabled = true;
    repondreContenu(note !== 'revoir', note);
  };
  Object.entries(NOTES_SM2).forEach(([note, { libelle }], i) => {
    rangee.append(el('button', { type: 'button', class: `bouton note-${note}`, onclick: () => noter(note) },
      el('span', { class: 'note-libelle', text: libelle }),
      el('span', { class: 'note-delai', text: delai(note) || `touche ${i + 1}` })));
  });
  toucheEcran = (e) => {
    const rang = Number(e.key);
    if (rang >= 1 && rang <= 4) noter(Object.keys(NOTES_SM2)[rang - 1]);
  };
  return rangee;
}

/* Format 1 : on se représente la réponse, on retourne, on s'auto-évalue. */
function formatRetournement(carte, enonce, panneau, element) {
  const retourner = () => {
    // Photo à trous : la zone se dévoile sur place, sans dupliquer la photo.
    const cadre = carte.masque && document.querySelector('.scene .masque-cadre');
    if (cadre) cadre.replaceWith(figureMasque(carte.masque, true));
    const sm2 = ReglagesPaquet.de(Paquets.get(carte.paquet)).algorithme === 'sm2';
    panneau.replaceChildren(blocReponse(carte, enonce),
      sm2 ? boutonsNotesSM2(element) : boutonsAutoEvaluation((reussi) => repondreContenu(reussi)));
  };
  panneau.append(el('button', {
    type: 'button', class: 'bouton principal bloc grand', onclick: retourner,
  }, 'Retourner la carte'));
  toucheEcran = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      retourner();
    }
  };
}

/* Format 2 : quatre propositions, correction automatique. */
function formatQcm(carte, enonce, element, panneau) {
  if (!element.options) {
    // Carte tirée au hasard : ses pièges viennent du tirage ; on en montre trois, différents à chaque passage.
    const pieges = element.tirage && element.tirage.distracteurs
      ? melanger([...new Set(element.tirage.distracteurs)].filter((d) => d !== enonce.reponse)).slice(0, 3)
      : Paquets.distracteurs(carte);
    element.options = melanger([enonce.reponse, ...pieges]);
  }
  const suite = el('div', { class: 'pile' });
  const grille = el('div', { class: 'choix' });
  let repondu = false;

  const choisir = async (texte, bouton) => {
    if (repondu) return;
    repondu = true;
    const reussi = texte === enonce.reponse;
    for (const b of grille.children) {
      b.disabled = true;
      if (b.dataset.reponse === enonce.reponse) b.classList.add('juste');
      else if (b === bouton) b.classList.add('faux');
    }
    toucheEcran = null;
    await SessionContenu.repondre(reussi);
    suite.replaceChildren(
      el('p', { class: 'verdict', text: reussi ? 'Bonne réponse' : 'Ce n’était pas la bonne' }),
      (enonce.aide || carte.aide) && el('p', { class: 'discret aide' }, texteCarte(enonce.aide || carte.aide)),
      el('button', { type: 'button', class: 'bouton principal bloc grand', onclick: afficher }, 'Suivant'));
    toucheEcran = (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        afficher();
      }
    };
  };

  for (const texte of element.options) {
    const bouton = el('button', { type: 'button', class: 'bouton', 'data-reponse': texte });
    bouton.append(texteCarte(texte));
    bouton.addEventListener('click', () => choisir(texte, bouton));
    grille.append(bouton);
  }
  panneau.append(grille, suite);
  toucheEcran = (e) => {
    const rang = Number(e.key);
    if (rang >= 1 && rang <= grille.children.length) grille.children[rang - 1].click();
  };
}

/* Format 3 : l'élève écrit la réponse. */
function formatSaisie(carte, enonce, element, panneau) {
  const attenduNombre = enonce.nombre !== undefined ? enonce.nombre : carte.nombre;
  const attenduTexte = enonce.saisie || carte.saisie || [];
  const tolerance = enonce.tolerance ?? carte.tolerance;
  const scientifique = enonce.ecritureScientifique ?? carte.ecritureScientifique;
  // Une unité attendue : toute écriture équivalente est juste (J·mol⁻¹·K⁻¹ = Pa·m³·mol⁻¹·K⁻¹).
  const uniteAttendue = enonce.uniteAttendue ?? carte.uniteAttendue;
  const basesSeules = enonce.basesSeules ?? carte.basesSeules;
  // Réponse en code (Python) : comparée signe à signe, espaces exceptés ; champ en chasse fixe.
  const code = (enonce.comparaison ?? carte.comparaison) === 'code';
  // Le pavé décimal n'a ni « ^ » ni « × » : clavier complet dès qu'une puissance de dix est probable.
  const puissance = scientifique || (attenduNombre !== undefined && attenduNombre !== 0
    && (Math.abs(attenduNombre) < 1e-3 || Math.abs(attenduNombre) >= 1e6));
  const champSaisie = el('input', {
    type: 'text',
    inputmode: attenduNombre !== undefined && !puissance && !code ? 'decimal' : 'text',
    autocomplete: 'off',
    autocapitalize: 'off',
    autocorrect: 'off',
    spellcheck: 'false',
    class: code ? 'saisie-code' : null,
    'aria-label': 'Votre réponse',
  });
  const unite = (enonce.unite || carte.unite) ? el('span', { class: 'unite', text: enonce.unite || carte.unite }) : null;
  const suite = el('div', { class: 'pile' });

  const verifier = async () => {
    // « 2 500 m » quand l'unité est déjà affichée : on ne compte pas l'unité retapée.
    const uniteAffichee = enonce.unite || carte.unite;
    const saisie = uniteAffichee && champSaisie.value.trim().endsWith(uniteAffichee)
      ? champSaisie.value.trim().slice(0, -uniteAffichee.length)
      : champSaisie.value;
    if (!saisie.trim()) {
      champSaisie.focus();
      return;
    }
    let reussi;
    if (code) reussi = codeAccepte(saisie, [enonce.reponse, ...attenduTexte]);
    else if (uniteAttendue) {
      reussi = ([].concat(uniteAttendue).some((u) => memeUnite(saisie, u)) && (!basesSeules || enUnitesDeBase(saisie)))
        || reponseAcceptee(saisie, attenduTexte);
    }
    else if (attenduNombre !== undefined) {
      reussi = memeNombre(nombreSaisi(saisie), attenduNombre, tolerance) && (!scientifique || estEcritureScientifique(saisie));
    } else reussi = reponseAcceptee(saisie, [enonce.reponse, ...attenduTexte]);
    champSaisie.disabled = true;
    champSaisie.classList.add(reussi ? 'juste' : 'faux');
    formulaire.querySelector('button').disabled = true;
    toucheEcran = null;
    await SessionContenu.repondre(reussi);

    const actions = el('div', { class: 'rangee' },
      el('button', { type: 'button', class: 'bouton principal grand', onclick: afficher }, 'Suivant'));
    // La comparaison automatique reste étroite : l'élève garde le dernier mot.
    if (!reussi) {
      actions.append(el('button', {
        type: 'button',
        class: 'bouton',
        onclick: async () => {
          await corrigerDerniereReponse();
          afficher();
        },
      }, 'Ma réponse était juste'));
    }
    const seulementForme = !reussi && scientifique && memeNombre(nombreSaisi(saisie), attenduNombre, tolerance);
    suite.replaceChildren(
      el('p', { class: 'verdict', text: reussi ? 'Bonne réponse'
        : seulementForme ? 'Valeur juste, mais pas en écriture scientifique (a × 10ⁿ, 1 ⩽ a < 10)' : 'Réponse attendue' }),
      blocReponse(carte, enonce),
      actions);
    toucheEcran = (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        afficher();
      }
    };
  };

  const formulaire = el('form', { class: 'pile serree' },
    el('div', { class: 'rangee saisie' }, champSaisie, unite),
    el('button', { type: 'submit', class: 'bouton principal bloc grand' }, 'Vérifier'));
  formulaire.addEventListener('submit', (evenement) => {
    evenement.preventDefault();
    verifier();
  });
  // Le grec et les symboles n'existent pas sur tous les claviers. Pas pour du code :
  // la barre insère des marques de formule (\frac…) que Python ne comprend pas.
  if (!code) formulaire.append(barreSymboles(formulaire, { compacte: true }));
  panneau.append(formulaire, suite);
  champSaisie.focus();
}

/* Format 4 : une affirmation, vraie ou fausse. */
function formatVraiFaux(carte, enonce, element, panneau) {
  const suite = el('div', { class: 'pile' });
  let repondu = false;
  const choisir = async (choix) => {
    if (repondu) return;
    repondu = true;
    const reussi = choix === Boolean(enonce.vrai);
    for (const b of rangee.children) {
      b.disabled = true;
      if ((b.dataset.choix === 'vrai') === Boolean(enonce.vrai)) b.classList.add('juste');
      else if ((b.dataset.choix === 'vrai') === choix) b.classList.add('faux');
    }
    toucheEcran = null;
    await SessionContenu.repondre(reussi);
    suite.replaceChildren(
      el('p', { class: 'verdict', text: reussi ? 'Bonne réponse' : `Non : c’était ${enonce.vrai ? 'vrai' : 'faux'}` }),
      blocReponse(carte, enonce),
      el('button', { type: 'button', class: 'bouton principal bloc grand', onclick: afficher }, 'Suivant'));
    toucheEcran = (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        afficher();
      }
    };
  };
  const rangee = el('div', { class: 'choix vrai-faux' },
    el('button', { type: 'button', class: 'bouton grand', 'data-choix': 'vrai', onclick: () => choisir(true) }, 'Vrai'),
    el('button', { type: 'button', class: 'bouton grand', 'data-choix': 'faux', onclick: () => choisir(false) }, 'Faux'));
  panneau.append(rangee, suite);
  toucheEcran = (e) => {
    if (e.key === 'v' || e.key === '1') choisir(true);
    if (e.key === 'f' || e.key === '2') choisir(false);
  };
}

/**
 * Repasse en réussite la dernière carte notée. La comparaison automatique
 * n'accepte que les formulations prévues : quand elle se trompe, l'élève doit
 * pouvoir le dire, sinon il perd la carte pour une virgule.
 */
async function corrigerDerniereReponse() {
  const s = SessionContenu.active;
  const precedent = s.file[s.position - 1];
  if (!precedent) return;

  const dernier = s.resultats[s.resultats.length - 1];
  if (dernier && dernier.id === precedent.id) dernier.reussi = true;
  // On rejoue la notation depuis l'état d'avant la réponse, pas depuis l'état
  // déjà rétrogradé au compartiment 1.
  if (precedent.compte && precedent.etatAvant) {
    await Progression.enregistrer(appliquerReglages(precedent.etatAvant, true, s.jour, Paquets.deCarte(precedent.id)));
  }
  // La reprise ajoutée en fin de file n'a plus lieu d'être.
  const reprise = s.file.findIndex((e, i) => i >= s.position && e.id === precedent.id && e.reprise);
  if (reprise !== -1) s.file.splice(reprise, 1);
}

/* ---------- Fin de série ---------- */

/** Fin d'un test de positionnement : le niveau s'ouvre, ou on dit ce qui manque. */
async function rendreFinDeTest(zone) {
  const s = SessionContenu.active;
  const paquet = s.paquets[0];
  const index = paquet.sections.findIndex((section) => section.cle === s.section);
  // Noté une seule fois, même si l'écran est redessiné.
  if (!s.bilanTest) s.bilanTest = await Niveaux.terminerTest(paquet, index, s.resultats, s.jour);
  const { reussies, total, ouvert } = s.bilanTest;
  const niveau = paquet.sections[index];
  definirTitre(ouvert ? 'Niveau débloqué' : 'Test terminé');
  zone.append(el('div', { class: 'pile' },
    el('div', { class: 'chiffres' }, chiffre(`${reussies} / ${total}`, 'bonnes réponses')),
    el('div', { class: ouvert ? 'panneau pile' : 'alerte pile' },
      el('p', {}, el('strong', { text: ouvert ? `${niveau.titre} est ouvert.` : `${niveau.titre} reste fermé.` })),
      el('p', { text: ouvert
        ? 'Les cartes réussies y entrent directement en boîte 3 ; les autres arriveront dans tes séances, '
          + 'avec celles des niveaux précédents.'
        : `Il fallait ${REUSSITE_TEST_NIVEAU} bonnes réponses sur ${TAILLE_TEST_NIVEAU}. Continue les séances : `
          + 'le niveau s’ouvrira de lui-même quand le précédent sera maîtrisé. Nouvel essai possible demain.' })),
    el('button', {
      type: 'button',
      class: 'bouton principal bloc grand',
      onclick: () => {
        SessionContenu.arreter();
        aller('paquet', paquet.cle);
      },
    }, 'Retour au paquet')));
}

function rendreFinDeSerieContenu(zone) {
  const s = SessionContenu.active;
  document.body.classList.remove('plein');
  toucheEcran = null;
  if (s.type === 'test') return rendreFinDeTest(zone);
  definirTitre('Série terminée');

  const reussies = s.resultats.filter((r) => r.reussi).length;
  const ratees = s.resultats.filter((r) => !r.reussi);
  const restant = SessionContenu.restant();
  const taille = Math.min(restant, Profil.donnees.tailleSession);

  const serie = Journal.serie(s.jour);
  const moyenne = s.resultats.length ? Math.round(s.secondes / s.resultats.length) : 0;

  const pile = el('div', { class: 'pile' },
    el('div', { class: 'chiffres' },
      chiffre(`${reussies} / ${s.resultats.length}`, 'justes du premier coup'),
      chiffre(ratees.length, 'à retravailler'),
      chiffre(moyenne >= 1 ? `${moyenne} s` : '—', 'par carte en moyenne')),
    el('p', { class: 'discret', text: serie > 1
      ? `${serie} jours d’affilée. ${formaterDuree(s.secondes)} sur cette série.`
      : `Première journée de la série. ${formaterDuree(s.secondes)} sur cette série.` }));

  if (ratees.length) {
    pile.append(el('section', { class: 'panneau pile' },
      el('h3', { text: 'À retravailler' }),
      el('dl', { class: 'rappel-cartes' }, ratees.flatMap((resultat) => [
        el('dt', {}, texteCarte(resultat.question)),
        el('dd', {}, texteCarte(resultat.reponse)),
      ]))));
  }

  const actions = el('div', { class: 'rangee' });
  if (restant > 0) {
    actions.append(el('button', {
      type: 'button',
      class: 'bouton principal grand',
      onclick: () => {
        if (SessionContenu.chargerLot()) afficher();
        else annoncer('Plus aucune carte à proposer.');
      },
    }, `Continuer (${pluriel(taille, 'carte')})`));
  }
  actions.append(
    el('button', {
      type: 'button',
      class: 'bouton grand',
      onclick: () => {
        SessionContenu.arreter();
        aller(...s.retour);
      },
    }, 'Terminer'),
    el('button', {
      type: 'button',
      class: 'bouton grand',
      onclick: () => {
        SessionContenu.arreter();
        aller('statistiques');
      },
    }, 'Voir ma progression'));
  pile.append(actions);
  zone.append(pile);
}

/* repris de Appli_Leitner/src/js/84-bibliotheque-ecrans.js (fichier entier) */
/* Écrans de la bibliothèque : mes paquets, un paquet, le catalogue du prof,
 * les réglages de révision d'un paquet, la fiche d'un paquet, ses cartes. */

const SectionsChoisies = new Map();

function etiquetteOrigine(paquet) {
  if (paquet.proprietaire) return paquet.public ? 'Publié · bibliothèque commune' : 'Mon paquet';
  if (paquet.origine === 'prof') return 'Bibliothèque du prof';
  return 'Livré avec l’appli';
}

/** Prochaine évaluation : celle du paquet, ou d'un objectif qui le contient. */
function badgeEvaluation(paquet) {
  const jour = Dates.aujourdhui();
  const [dateEvaluation] = [ReglagesPaquet.de(paquet).dateEvaluation, ...Objectifs.datesPour(paquet.cle, jour)]
    .filter((d) => d && d >= jour).sort();
  return badgeDate(dateEvaluation);
}

function badgeDate(dateEvaluation) {
  if (!dateEvaluation) return null;
  const jours = Dates.ecart(Dates.aujourdhui(), dateEvaluation);
  if (jours < 0) return null;
  const texte = jours === 0 ? 'Évaluation aujourd’hui' : jours === 1 ? 'Évaluation demain' : `Évaluation dans ${jours} j`;
  return el('span', { class: `badge ${jours <= 3 ? 'urgent' : 'accent'}`, text: texte });
}

function nombreCartesSources(paquet) {
  return new Set(paquet.cartes.map((c) => c.source || c.id)).size;
}

function tuilePaquet(paquet) {
  const jour = Dates.aujourdhui();
  const bilan = SessionContenu.bilan(paquet, null, jour);
  const repartition = Progression.repartition(paquet.cartes);
  const aFaire = bilan.dues.length + bilan.nouvellesDuJour;
  let detail;
  if (!paquet.cartes.length) detail = 'Paquet vide : ajoute tes premières cartes';
  else if (aFaire) {
    detail = `${pluriel(bilan.dues.length, 'carte due', 'cartes dues')} · ${pluriel(bilan.nouvellesDuJour, 'nouvelle')} · `
      + estimerDuree(aFaire, Journal.secondesParCarte());
  } else detail = `Rien à revoir aujourd’hui · ${repartition.acquises} / ${repartition.total} acquises`;

  return el('div', { class: 'tuile-paquet', style: `--couleur:${paquet.couleur || '#1B2A4A'}` },
    el('button', { type: 'button', class: `bouton menu tuile${aFaire ? ' a-faire' : ''}`, onclick: () => aller('paquet', paquet.cle) },
      el('span', { class: 'libelle', text: paquet.titre }),
      el('span', { class: 'detail', text: detail }),
      el('span', { class: 'badges' },
        el('span', { class: 'badge', text: etiquetteOrigine(paquet) }),
        el('span', { class: 'badge', text: pluriel(paquet.cartes.length, 'carte') }),
        Niveaux.actif(paquet) && el('span', { class: 'badge accent',
          text: `Niveau ${Niveaux.ouvert(paquet) + 1} / ${paquet.sections.length}` }),
        badgeEvaluation(paquet))),
    paquet.cartes.length ? barreCompartiments(repartition) : null);
}

/** Les niveaux d'un paquet à niveaux : ouverts, en cours, fermés, et la part maîtrisée de chacun. */
function barreNiveaux(paquet) {
  const detail = Niveaux.detail(paquet);
  const ouvert = Niveaux.ouvert(paquet, detail);
  return el('ol', { class: 'niveaux' }, detail.map((niveau, i) => {
    const etat = i > ouvert ? 'ferme' : niveau.maitrise >= SEUIL_NIVEAU ? 'maitrise' : 'en-cours';
    const pourcent = Math.round(niveau.maitrise * 100);
    return el('li', { class: `niveau ${etat}` },
      el('span', { class: 'niveau-icone', 'aria-hidden': 'true', text: etat === 'ferme' ? '🔒' : etat === 'maitrise' ? '✓' : '▶' }),
      el('span', { class: 'niveau-texte' },
        el('strong', { text: niveau.section.titre }),
        el('span', { class: 'discret petit', text: etat === 'ferme'
          ? `${pluriel(niveau.total, 'carte')} · s’ouvre à ${Math.round(SEUIL_NIVEAU * 100)} % du niveau précédent, ou par le test`
          : `${pourcent} % maîtrisé · ${niveau.vues} / ${pluriel(niveau.total, 'carte vue', 'cartes vues')}` })),
      etat !== 'ferme' && el('span', { class: 'niveau-jauge', role: 'img', 'aria-label': `${pourcent} % maîtrisé` },
        el('span', { style: `width:${pourcent}%` })));
  }));
}

/** Bloc des niveaux sur l'écran d'un paquet : barre, garde-fou, test de positionnement. */
function blocNiveaux(paquet) {
  const bloc = el('section', { class: 'pile' }, el('h2', { text: 'Niveaux' }), barreNiveaux(paquet));
  const consolider = Niveaux.aConsolider(paquet);
  if (consolider) {
    bloc.append(el('div', { class: 'alerte' }, el('strong', { text: `Consolide d’abord « ${consolider.section.titre} ». ` }),
      'Trop de ses cartes sont retombées en boîte 1 : les nouvelles cartes du niveau suivant attendent qu’elles remontent.'));
  }
  const test = Niveaux.testPossible(paquet);
  if (test !== null) {
    bloc.append(el('div', { class: 'panneau pile serree' },
      el('p', {}, el('strong', { text: `Déjà à l’aise ? Passe le test du ${paquet.sections[test].titre.split(' · ')[0].toLowerCase()}.` })),
      el('p', { class: 'discret', text: `${TAILLE_TEST_NIVEAU} questions, sans effet sur tes boîtes. ${REUSSITE_TEST_NIVEAU} bonnes réponses `
        + 'ouvrent le niveau tout de suite ; tes bases continuent d’arriver dans tes séances. Un essai par jour.' }),
      el('button', {
        type: 'button',
        class: 'bouton accent',
        onclick: () => lancerContenu({ paquet, section: paquet.sections[test].cle, format: paquet.formatFixe || Profil.donnees.format, type: 'test' }),
      }, 'Passer le test de positionnement')));
  }
  return bloc;
}

/** Paquets regroupés par thème, thèmes dans l'ordre alphabétique. */
function parTheme(paquets) {
  const groupes = new Map();
  for (const paquet of paquets) {
    const theme = paquet.theme || 'Sans thème';
    if (!groupes.has(theme)) groupes.set(theme, []);
    groupes.get(theme).push(paquet);
  }
  return [...groupes.entries()].sort(([a], [b]) => (a === 'Sans thème') - (b === 'Sans thème') || comparerFr(a, b));
}

/* ---------- Ma bibliothèque ---------- */

Ecrans.paquets = {
  titre: 'Ma bibliothèque',
  titreCourt: 'Bibliothèque',
  parent: () => Porte.accueil(),
  porte: 'tous',
  rendre(zone) {
    const pile = el('div', { class: 'pile' });
    zone.append(pile);
    const paquets = Bibliotheque.paquets();
    const jour = Dates.aujourdhui();
    let aFaire = 0;
    for (const paquet of paquets) {
      const bilan = SessionContenu.bilan(paquet, null, jour);
      aFaire += bilan.dues.length + bilan.nouvellesDuJour;
    }

    pile.append(el('div', { class: 'chiffres' },
      chiffre(aFaire, aFaire > 1 ? 'cartes à voir aujourd’hui' : 'carte à voir aujourd’hui'),
      chiffre(paquets.length, paquets.length > 1 ? 'paquets' : 'paquet'),
      chiffre(paquets.reduce((s, p) => s + p.cartes.length, 0), 'cartes en tout')));

    const actions = el('div', { class: 'rangee' });
    if (Depot.uid) {
      actions.append(el('button', { type: 'button', class: 'bouton accent', onclick: () => aller('editer-paquet', 'nouveau') },
        '+ Nouveau paquet'));
    }
    actions.append(el('button', { type: 'button', class: 'bouton', onclick: () => aller('catalogue') }, 'Bibliothèque du prof'));
    if (paquets.length > 1) {
      actions.append(el('button', { type: 'button', class: 'bouton', onclick: () => aller('editer-objectif', 'nouveau') },
        '+ Objectif (bac blanc, contrôle…)'));
    }
    pile.append(actions, blocAuditBibliotheque(), blocObjectifs());

    if (!paquets.length) {
      pile.append(el('div', { class: 'panneau pile vide' },
        el('h2', { text: 'Ta bibliothèque est vide' }),
        el('p', { text: 'Crée ton premier paquet, ou va piocher dans la bibliothèque du prof.' })));
      return;
    }
    for (const [theme, groupe] of parTheme(paquets)) {
      pile.append(el('h2', { class: 'titre-theme', text: theme }), ...groupe.map(tuilePaquet));
    }
  },
};

/* ---------- Un paquet ---------- */

function resumeReglage(paquet) {
  const r = ReglagesPaquet.de(paquet);
  const nom = r.rythme === 'perso' ? 'Sur mesure' : r.rythme === 'paquet' ? 'Rythme du paquet' : RYTHMES[r.rythme].titre;
  const algo = r.algorithme === 'sm2' ? ALGORITHMES.sm2.titre
    : `${ALGORITHMES[r.algorithme].titre}, ${nom.toLowerCase()} (${r.intervalles.join('-')} j)`;
  return `${algo} · ${pluriel(ReglagesPaquet.nouvellesParJour(paquet), 'nouvelle')} par jour`
    + (r.dateEvaluation ? ` · évaluation le ${Dates.formater(r.dateEvaluation)}` : '');
}

Ecrans.paquet = {
  titre: 'Paquet',
  titreCourt: 'Paquet',
  parent: 'paquets',
  porte: 'tous',
  rendre(zone, cle) {
    const paquet = visiblePourMoi(Paquets.get(cle)) ? Paquets.get(cle) : null;
    if (!paquet) {
      zone.append(el('div', { class: 'panneau pile' },
        el('p', { text: 'Paquet introuvable. Il a peut-être été supprimé ou retiré de la bibliothèque commune.' }),
        el('button', { type: 'button', class: 'bouton', onclick: () => aller('paquets') }, 'Retour à ma bibliothèque')));
      return;
    }
    definirTitre(paquet.titre);

    const pile = el('div', { class: 'pile' });
    const infos = el('div', { class: 'pile' });
    zone.append(pile);

    const majInfos = () => {
      const section = SectionsChoisies.get(cle) || null;
      const cartes = Paquets.cartesDe(paquet, section);
      const jour = Dates.aujourdhui();
      const bilan = SessionContenu.bilan(paquet, section, jour);
      const repartition = Progression.repartition(cartes);
      const aFaire = bilan.dues.length + bilan.nouvellesDuJour;
      // Un paquet qui impose son format (chaque carte dans le sien) n'en propose pas d'autre.
      const formats = paquet.formatFixe ? [] : Paquets.formatsCommuns(cartes);
      if (formats.length && !formats.includes(Profil.donnees.format)) {
        Profil.enregistrer({ format: formats[0] });
      }
      const format = () => paquet.formatFixe || Profil.donnees.format;

      if (!cartes.length) {
        infos.replaceChildren(el('div', { class: 'panneau pile vide' },
          el('h2', { text: 'Aucune carte pour l’instant' }),
          el('p', { text: 'Ajoute des cartes une par une, à partir d’une photo, ou colle une liste entière.' })));
        return;
      }

      infos.replaceChildren(
        el('div', { class: 'chiffres' },
          chiffre(bilan.dues.length, bilan.enRetard ? `dues, dont ${bilan.enRetard} en retard` : 'cartes dues'),
          chiffre(bilan.nouvellesDuJour, bilan.nouvellesDuJour > 1 ? 'nouvelles' : 'nouvelle'),
          chiffre(`${repartition.acquises} / ${repartition.total}`, 'acquises')),
        barreCompartiments(repartition),
        formats.length > 1 && el('h2', { text: 'Format' }),
        formats.length > 1 && selecteur(formats.map((f) => [f, FORMATS[f]]), Profil.donnees.format, async (format) => {
          await Profil.enregistrer({ format });
        }, 'Format de révision'));

      if (aFaire) {
        infos.append(
          el('p', { class: 'discret', text: `${estimerDuree(aFaire, Journal.secondesParCarte())} pour la séance du jour, `
            + `par séries de ${Profil.donnees.tailleSession} cartes.` }),
          el('button', {
            type: 'button',
            class: 'bouton principal bloc grand',
            onclick: () => lancerContenu({ paquet, section, format: format(), type: 'jour' }),
          }, 'Commencer la séance du jour'));
      } else {
        infos.append(el('div', { class: 'panneau' },
          el('p', { text: 'Rien à revoir aujourd’hui dans cette sélection. Les cartes reviendront '
            + 'd’elles-mêmes à leur échéance.' })));
      }
      infos.append(
        el('button', {
          type: 'button',
          class: `bouton bloc grand ${aFaire ? '' : 'principal'}`,
          onclick: () => lancerContenu({ paquet, section, format: format(), type: 'libre' }),
        }, 'S’entraîner librement'));
    };

    const badges = el('div', { class: 'badges' },
      el('span', { class: 'badge', text: etiquetteOrigine(paquet) }),
      paquet.theme && el('span', { class: 'badge', text: paquet.theme }),
      badgeEvaluation(paquet));
    pile.append(badges);
    if (paquet.resume) pile.append(el('p', { text: paquet.resume }));

    // Paquet à niveaux : pas de choix de section, la barre des niveaux suit la séance.
    if (!Niveaux.actif(paquet) && paquet.sections.length > 1) {
      const sections = [[null, 'Tout le paquet'], ...paquet.sections.map((s) => [s.cle, s.titre])];
      pile.append(
        el('h2', { text: 'Sélection' }),
        selecteur(sections.map(([v, l]) => [v ?? '', l]), SectionsChoisies.get(cle) ?? '', (valeur) => {
          SectionsChoisies.set(cle, valeur || null);
          majInfos();
        }, 'Partie du paquet à réviser'));
    }
    pile.append(infos);
    majInfos();
    if (Niveaux.actif(paquet)) pile.append(blocNiveaux(paquet));

    /* Gestion */
    const gestion = el('section', { class: 'panneau pile' }, el('h2', { text: 'Organiser' }));
    if (Porte.courante === 'eleve') {
      gestion.append(boutonMenu('Réglages de révision', resumeReglage(paquet), () => aller('reglages-paquet', cle)));
    }
    if (paquet.proprietaire && Depot.uid) {
      gestion.append(
        el('div', { class: 'rangee' },
          el('button', { type: 'button', class: 'bouton accent', onclick: () => aller('carte', `${paquet.id}~nouvelle`) }, '+ Ajouter une carte'),
          el('button', { type: 'button', class: 'bouton', onclick: () => aller('coller-liste', paquet.id) }, 'Importer des cartes')),
        el('div', { class: 'rangee' },
          el('button', { type: 'button', class: 'bouton', onclick: () => aller('cartes', paquet.id) },
            `Voir et modifier les cartes (${nombreCartesSources(paquet)})`),
          el('button', { type: 'button', class: 'bouton', onclick: () => aller('editer-paquet', paquet.id) }, 'Titre, thème, couleur')));
    } else if (Porte.courante === 'eleve' && Bibliotheque.contient(cle)) {
      gestion.append(el('button', {
        type: 'button',
        class: 'bouton bloc',
        onclick: async () => {
          await Bibliotheque.retirer(cle);
          annoncer('Paquet retiré de ta bibliothèque. Ta progression est conservée.');
          aller('paquets');
        },
      }, 'Retirer de ma bibliothèque'));
    }
    if (gestion.children.length > 1) pile.append(gestion);
  },
};

/* ---------- Bibliothèque du prof (catalogue) ---------- */

function ligneCatalogue(paquet) {
  const { cle, titre, theme, niveaux, nombre, description, enLigne, id, miens } = paquet;
  const zone = el('div', { class: 'panneau pile serree carte-catalogue', style: `--couleur:${paquet.couleur || '#1B2A4A'}` });
  const apercu = el('div', { class: 'pile serree' });

  const dessiner = () => {
    const dedans = Bibliotheque.contient(cle);
    const bouton = el('button', {
      type: 'button',
      class: `bouton ${dedans ? '' : 'accent'}`,
      onclick: async () => {
        bouton.disabled = true;
        try {
          if (dedans) {
            await Bibliotheque.retirer(cle);
            annoncer('Retiré de ta bibliothèque.');
          } else {
            await Bibliotheque.ajouter(cle);
            if (enLigne) await Perso.synchroniser();
            annoncer(`« ${titre} » est dans ta bibliothèque.`);
          }
        } catch (e) {
          annoncer(messageNuage(e));
        }
        dessiner();
      },
    }, dedans ? '✓ Dans ma bibliothèque · retirer' : '+ Ajouter à ma bibliothèque');

    zone.replaceChildren(
      el('div', { class: 'ligne-entete' },
        el('strong', { class: 'ligne-titre', text: titre }),
        el('span', { class: 'discret', text: pluriel(nombre, 'carte') })),
      el('div', { class: 'badges' },
        theme && el('span', { class: 'badge', text: theme }),
        ...(niveaux || []).map((n) => el('span', { class: 'badge', text: nomNiveau(n) })),
        miens && el('span', { class: 'badge accent', text: 'Publié par moi' }),
        paquet.brouillon && el('span', { class: 'badge urgent', text: 'Brouillon : invisible des élèves' })),
      description && el('p', { class: 'discret', text: description }),
      el('div', { class: 'rangee' },
        miens ? null : bouton,
        el('button', {
          type: 'button',
          class: 'bouton',
          onclick: async () => {
            if (apercu.childElementCount) {
              apercu.replaceChildren();
              return;
            }
            apercu.replaceChildren(el('p', { class: 'discret', text: 'Chargement…' }));
            try {
              const cartes = enLigne
                ? (await Perso.cartesPubliques(id)).flatMap(cartesDeLigne)
                : Paquets.get(cle).cartes;
              apercu.replaceChildren(el('dl', { class: 'rappel-cartes' }, cartes.slice(0, 8).flatMap((c) => [
                el('dt', {}, texteCarte(c.question || (c.masque ? 'Photo à trous' : 'Photo'))),
                el('dd', {}, texteCarte(c.reponse || (c.generer ? 'valeurs tirées au hasard à chaque passage' : '(photo)'))),
              ])), cartes.length > 8 && el('p', { class: 'discret', text: `… et ${cartes.length - 8} autres.` }));
            } catch (e) {
              apercu.replaceChildren(el('p', { class: 'erreur', text: messageNuage(e) }));
            }
          },
        }, 'Aperçu')),
      apercu);
  };
  dessiner();
  return zone;
}

Ecrans.catalogue = {
  titre: 'Bibliothèque du prof',
  titreCourt: 'Catalogue',
  parent: 'paquets',
  porte: 'eleve',
  async rendre(zone) {
    const recherche = el('input', { type: 'search', placeholder: 'Chercher un paquet, un thème…', 'aria-label': 'Chercher' });
    const resultats = el('div', { class: 'pile' });
    zone.append(el('div', { class: 'pile' },
      el('p', { class: 'discret', text: 'Les paquets préparés par tes professeurs. Ajoute ceux qui te servent : '
        + 'ils rejoignent ta bibliothèque, avec ta propre progression et tes propres réglages.' }),
      recherche,
      resultats));

    const integres = Paquets.liste.filter((p) => p.origine === 'integre' && visiblePourMoi(p)).map((p) => ({
      cle: p.cle, titre: p.titre, theme: p.theme, niveaux: p.niveaux, nombre: p.cartes.length,
      description: p.resume, enLigne: false, couleur: '#1B2A4A', brouillon: p.audit === 'brouillon',
    }));
    let enLigne = [];
    let message = null;
    if (Depot.uid) {
      resultats.append(el('p', { class: 'discret', text: 'Chargement de la bibliothèque…' }));
      try {
        enLigne = (await Perso.catalogue()).map((p) => ({
          cle: `p:${p.id}`, id: p.id, titre: p.titre, theme: p.theme, niveaux: p.niveaux, couleur: p.couleur,
          nombre: (p.leitner_cartes && p.leitner_cartes[0] && p.leitner_cartes[0].count) || 0,
          description: p.description, enLigne: true, miens: p.auteur === Depot.uid,
        }));
      } catch (e) {
        message = messageNuage(e);
      }
    } else {
      message = 'Connecte-toi pour voir les paquets publiés par tes professeurs.';
    }

    const dessiner = () => {
      const filtre = normaliserReponse(recherche.value);
      const garde = (p) => !filtre || normaliserReponse(`${p.titre} ${p.theme} ${p.description}`).includes(filtre);
      const blocs = [];
      if (message) blocs.push(el('div', { class: 'alerte', text: message }));
      const publies = enLigne.filter(garde);
      if (publies.length) {
        for (const [theme, groupe] of parTheme(publies)) {
          blocs.push(el('h2', { class: 'titre-theme', text: theme }), ...groupe.map(ligneCatalogue));
        }
      } else if (!message && !filtre) {
        blocs.push(el('p', { class: 'discret', text: 'Aucun paquet publié pour le moment. Ça arrive !' }));
      }
      const fournis = integres.filter(garde);
      if (fournis.length) {
        blocs.push(el('h2', { class: 'titre-theme', text: 'Livrés avec l’application' }), ...fournis.map(ligneCatalogue));
      }
      if (filtre && !publies.length && !fournis.length) blocs.push(el('p', { class: 'discret', text: 'Aucun paquet ne correspond.' }));
      resultats.replaceChildren(...blocs);
    };
    recherche.addEventListener('input', dessiner);
    dessiner();
  },
};

/* ---------- Réglages de révision d'un paquet ---------- */

/** Fiche dépliable d'un algorithme : principe, pour qui, exemple chiffré, origine. */
function explicationAlgorithme(cle, algo, paquet) {
  const exemple = exempleAlgorithme(cle, paquet);
  const delai = (j) => (j <= 1 ? 'le lendemain' : `${j} jours après`);
  return el('details', { class: 'explication' },
    el('summary', { text: algo.titre }),
    el('div', { class: 'pile serree' },
      el('p', {}, el('strong', { text: 'Le principe. ' }), algo.principe),
      el('p', {}, el('strong', { text: 'Pour qui ? ' }), algo.pourQui),
      el('p', {}, el('strong', { text: 'Exemple ' }),
        `(une carte neuve, avec ${cle === 'sm2' ? 'des notes' : 'le rythme de ce paquet'}) :`),
      el('ol', { class: 'exemple-algo' }, ...exemple.map((pas) => el('li', {},
        el('span', { class: `pastille-reponse${/Ratée|revoir/.test(pas.reponse) ? ' ratee' : ''}`, text: pas.reponse }),
        ` → revient ${delai(pas.jours)}`,
        el('span', { class: 'discret', text: ` · boîte ${pas.boite}` })))),
      el('p', { class: 'discret petit', text: algo.origine })));
}

function pastillesIntervalles(intervalles) {
  return el('span', { class: 'pastilles' }, ...intervalles.map((n) => el('span', { class: 'pastille', text: `${n} j` })));
}

function frise(passages, debut, fin) {
  const total = Math.max(1, Dates.ecart(debut, fin));
  const ligne = el('div', { class: 'frise', role: 'img',
    'aria-label': `Passages prévus : ${passages.map((p) => Dates.formater(p)).join(', ')}` });
  ligne.append(el('span', { class: 'frise-trait' }));
  passages.forEach((date, i) => {
    const part = Math.min(100, (Dates.ecart(debut, date) / total) * 100);
    ligne.append(el('span', { class: `frise-point${i === 0 ? ' premier' : ''}`, style: `left:${part}%`,
      title: Dates.formater(date) }));
  });
  ligne.append(el('span', { class: 'frise-fin', style: 'left:100%', title: Dates.formater(fin) }));
  return el('div', { class: 'pile serree' }, ligne,
    el('div', { class: 'ligne-entete discret' },
      el('span', { text: 'aujourd’hui' }),
      el('span', { text: Dates.versDate(fin).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) })));
}

Ecrans['reglages-paquet'] = {
  titre: 'Réglages de révision',
  titreCourt: 'Réglages',
  parent: 'paquet',
  libelleRetour: 'Paquet',
  porte: 'eleve',
  surRetour(cle) {
    aller('paquet', cle);
  },
  rendre(zone, cle) {
    const paquet = Paquets.get(cle);
    if (!paquet) {
      aller('paquets');
      return;
    }
    definirTitre(`Réglages · ${paquet.titre}`);
    const pile = el('div', { class: 'pile' });
    zone.append(pile);

    const dessiner = () => {
      const jour = Dates.aujourdhui();
      const reglage = ReglagesPaquet.de(paquet);
      const brut = ReglagesPaquet.brut(cle);
      const repartition = Progression.repartition(paquet.cartes);

      /* Rythmes proposés */
      const options = [];
      const propre = paquet.intervalles.join() !== INTERVALLES_CONTENU.join()
        && !Object.values(RYTHMES).some((r) => r.intervalles.join() === paquet.intervalles.join());
      if (propre) options.push(['paquet', { titre: 'Conseillé', resume: 'Le rythme prévu pour ce paquet', intervalles: paquet.intervalles }]);
      options.push(...Object.entries(RYTHMES));
      options.push(['perso', { titre: 'Sur mesure', resume: 'Tu choisis chaque délai',
        intervalles: intervallesValides(brut.intervalles) || reglage.intervalles }]);
      let actif = reglage.rythme;
      if (actif === 'paquet' && !propre) {
        actif = Object.keys(RYTHMES).find((k) => RYTHMES[k].intervalles.join() === reglage.intervalles.join()) || 'standard';
      }

      const tuiles = el('div', { class: 'grille-rythmes' }, ...options.map(([valeur, r]) => el('button', {
        type: 'button',
        class: 'tuile-rythme',
        'aria-pressed': String(valeur === actif),
        onclick: async () => {
          if (valeur === 'perso') {
            await ReglagesPaquet.enregistrer(cle, { rythme: 'perso', intervalles: r.intervalles });
          } else {
            await ReglagesPaquet.enregistrer(cle, { rythme: valeur === 'paquet' ? null : valeur });
          }
          annoncer(`Rythme « ${r.titre} » choisi.`);
          dessiner();
        },
      }, el('strong', { text: r.titre }), el('span', { class: 'discret', text: r.resume }), pastillesIntervalles(r.intervalles))));

      /* Délais sur mesure */
      let surMesure = null;
      if (actif === 'perso') {
        const entrees = reglage.intervalles.map((n, i) => {
          const entree = el('input', { type: 'number', inputmode: 'numeric', min: 1, max: 365, value: n,
            'aria-label': `Délai de la boîte ${i + 1}` });
          entree.addEventListener('change', async () => {
            const valeurs = intervallesValides(entrees.map((e) => e.value));
            if (!valeurs) {
              annoncer('Chaque délai doit être compris entre 1 et 365 jours.');
              return;
            }
            await ReglagesPaquet.enregistrer(cle, { rythme: 'perso', intervalles: valeurs });
            annoncer('Délais enregistrés.');
            dessiner();
          });
          return entree;
        });
        surMesure = el('div', { class: 'pile serree' },
          el('p', { class: 'discret', text: 'Délai (en jours) avant de revoir une carte réussie, boîte par boîte.' }),
          el('div', { class: 'grille-delais' }, ...entrees.map((e, i) => el('label', { class: 'champ' },
            el('span', { class: 'champ-libelle', text: `Boîte ${i + 1}` }), e))),
          reglage.intervalles.some((n, i) => i && n < reglage.intervalles[i - 1])
            && el('p', { class: 'erreur', text: 'Astuce : des délais croissants marchent mieux, chaque réussite doit éloigner la carte.' }));
      }

      /* Les cinq boîtes */
      const boites = el('div', { class: 'boites' },
        el('div', { class: 'boite nouvelles' },
          el('strong', { text: repartition.jamaisVues }),
          el('span', { text: 'jamais vues' })),
        ...reglage.intervalles.map((n, i) => el('div', { class: `boite c${i + 1}` },
          el('span', { class: 'boite-nom', text: `Boîte ${i + 1}` }),
          el('strong', { text: repartition.compte[i] }),
          el('span', { text: reglage.algorithme === 'sm2'
            ? ['demain', '2 à 3 jours', '4 à 8 jours', '9 à 21 jours', 'acquises · au-delà'][i]
            : i === 4 ? `acquises · revues ${decrireDelai(n)}` : `revues ${decrireDelai(n)}` }))));

      /* Nouvelles cartes par jour */
      const nouvelles = el('input', { type: 'number', inputmode: 'numeric', min: 1, max: 100,
        value: Number.isInteger(brut.nouvellesParJour) ? brut.nouvellesParJour : Profil.donnees.nouvellesParJour });
      nouvelles.addEventListener('change', async () => {
        const n = Math.min(100, Math.max(1, Math.round(Number(nouvelles.value)) || Profil.donnees.nouvellesParJour));
        await ReglagesPaquet.enregistrer(cle, { nouvellesParJour: n });
        annoncer('Réglage enregistré.');
        dessiner();
      });

      /* Évaluation */
      const date = el('input', { type: 'date', value: reglage.dateEvaluation || '', min: Dates.ajouter(jour, 1) });
      date.addEventListener('change', async () => {
        await ReglagesPaquet.enregistrer(cle, { dateEvaluation: date.value || null });
        annoncer(date.value ? `Évaluation fixée au ${Dates.formater(date.value)}.` : 'Date retirée.');
        dessiner();
      });
      const evaluation = ReglagesPaquet.evaluation(paquet, jour);
      const analyse = el('div', { class: 'pile serree' });
      if (evaluation) {
        const restants = Dates.ecart(jour, evaluation);
        const parJour = ReglagesPaquet.nouvellesParJour(paquet, jour);
        const finDecouverte = repartition.jamaisVues ? Dates.ajouter(jour, Math.ceil(repartition.jamaisVues / parJour) - 1) : null;
        const { passages, fin } = calendrierCarte(paquet, jour, evaluation);
        analyse.append(
          el('p', {}, el('strong', { text: `Évaluation dans ${pluriel(restants, 'jour')}.` }),
            ` Jusqu’à la veille, aucune carte ne sera repoussée au-delà : la veille, tout ce qui n’est pas sûr revient.`),
          finDecouverte && el('p', { text: `${pluriel(repartition.jamaisVues, 'carte')} jamais vue${repartition.jamaisVues > 1 ? 's' : ''} : `
            + `${parJour} par jour, toutes découvertes d’ici le ${Dates.formater(finDecouverte)}.` }),
          el('p', { class: 'discret', text: `Une carte découverte aujourd’hui et toujours réussie passera ${pluriel(passages.length, 'fois', 'fois')} avant l’évaluation :` }),
          frise(passages, jour, fin));
        if (restants <= 3) {
          analyse.append(el('div', { class: 'alerte', text: 'C’est tout proche : choisis le rythme intensif et '
            + 'complète par de l’entraînement libre chaque jour.' }));
        }
      } else {
        const { passages, fin } = calendrierCarte(paquet, jour, null);
        analyse.append(
          el('p', { class: 'discret', text: 'Sans évaluation prévue, voici les passages d’une carte toujours réussie sur deux mois :' }),
          frise(passages, jour, fin));
      }

      /* Algorithme */
      const algos = el('div', { class: 'grille-rythmes' }, ...Object.entries(ALGORITHMES).map(([valeur, a]) => el('button', {
        type: 'button',
        class: 'tuile-rythme',
        'aria-pressed': String(valeur === reglage.algorithme),
        onclick: async () => {
          await ReglagesPaquet.enregistrer(cle, { algorithme: valeur === 'leitner' ? null : valeur });
          annoncer(`Algorithme « ${a.titre} » choisi. Les cartes déjà vues gardent leur échéance actuelle.`);
          dessiner();
        },
      }, el('strong', { text: a.titre }), el('span', { class: 'discret', text: a.resume }))));
      const sm2 = reglage.algorithme === 'sm2';
      const principe = sm2
        ? 'Après chaque carte, tu dis si c’était à revoir, difficile, bien ou facile. Le délai suivant '
          + 'dépend de ta note et de la facilité propre à la carte. Les boîtes ci-dessous rangent les cartes '
          + 'selon leur délai actuel (boîte 1 : demain, boîte 5 : plus de trois semaines).'
        : reglage.algorithme === 'progressif'
          ? 'Une carte réussie monte d’une boîte et revient plus tard. Ratée, elle ne redescend que d’une '
            + 'boîte et revient dès le lendemain.'
          : 'Une carte réussie monte d’une boîte et revient plus tard. Ratée, elle redescend dans la '
            + 'boîte 1 et revient dès le lendemain.';

      pile.replaceChildren(
        el('section', { class: 'panneau pile' },
          el('h2', { text: 'Algorithme' }),
          algos,
          el('p', { class: 'discret', text: 'Tu peux changer quand tu veux : compare les trois et garde celui qui te réussit.' }),
          el('div', { class: 'explications' },
            el('h3', { text: 'Comment ça marche ?' }),
            ...Object.entries(ALGORITHMES).map(([cle, a]) => explicationAlgorithme(cle, a, paquet)))),
        el('section', { class: 'panneau pile' },
          el('h2', { text: 'Le principe' }),
          el('p', { class: 'discret', text: principe }),
          boites),
        sm2 ? null : el('section', { class: 'panneau pile' },
          el('h2', { text: 'Rythme' }),
          tuiles,
          surMesure),
        el('section', { class: 'panneau pile' },
          el('h2', { text: 'Date d’évaluation' }),
          el('div', { class: 'rangee saisie' }, date,
            reglage.dateEvaluation && el('button', {
              type: 'button',
              class: 'bouton',
              onclick: async () => {
                await ReglagesPaquet.enregistrer(cle, { dateEvaluation: null });
                dessiner();
              },
            }, 'Retirer')),
          analyse),
        el('section', { class: 'panneau pile' },
          el('h2', { text: 'Nouvelles cartes' }),
          champ('Nouvelles cartes par jour', nouvelles, evaluation
            ? `Avec l’évaluation, l’appli en propose au moins ${ReglagesPaquet.nouvellesParJour(paquet, jour)} par jour pour tout voir à temps.`
            : 'Au-delà de 15, les révisions des jours suivants s’alourdissent vite.')));
    };
    dessiner();
  },
};

/* ---------- Fiche d'un paquet (création, modification) ---------- */

Ecrans['editer-paquet'] = {
  titre: 'Paquet',
  titreCourt: 'Paquet',
  parent: 'paquets',
  porte: 'eleve',
  surRetour(id) {
    if (id && id !== 'nouveau') aller('paquet', `p:${id}`);
    else aller('paquets');
  },
  rendre(zone, id) {
    if (!Depot.uid) {
      aller('paquets');
      return;
    }
    const ligne = id && id !== 'nouveau' ? Perso.ligne(id) : null;
    if (id !== 'nouveau' && !ligne) {
      zone.append(el('p', { text: 'Paquet introuvable.' }));
      return;
    }
    const prof = Nuage.compte() && Nuage.compte().prof;
    definirTitre(ligne ? 'Modifier le paquet' : 'Nouveau paquet');

    const titre = el('input', { type: 'text', maxlength: 80, value: ligne ? ligne.titre : '', placeholder: 'ex. : Les ions, Vocabulaire anglais ch. 3' });
    const listeThemes = el('datalist', { id: 'themes-connus' }, ...Perso.themes().map((t) => el('option', { value: t })));
    const theme = el('input', { type: 'text', maxlength: 60, list: 'themes-connus', value: ligne ? ligne.theme : '',
      placeholder: 'ex. : Chimie, Histoire, Anglais' });
    const description = el('textarea', { maxlength: 400, rows: 2, placeholder: 'Facultatif' });
    description.value = ligne ? ligne.description : '';
    let couleur = (ligne && ligne.couleur) || COULEURS_PAQUET[Math.floor(Math.random() * COULEURS_PAQUET.length)];
    const nuancier = el('div', { class: 'nuancier', role: 'group', 'aria-label': 'Couleur' });
    const majNuancier = () => {
      for (const b of nuancier.children) b.setAttribute('aria-pressed', String(b.dataset.couleur === couleur));
    };
    for (const c of COULEURS_PAQUET) {
      nuancier.append(el('button', { type: 'button', class: 'pastille-couleur', 'data-couleur': c, style: `background:${c}`,
        'aria-label': `Couleur ${c}`, onclick: () => { couleur = c; majNuancier(); } }));
    }
    majNuancier();

    let niveaux = ligne ? [...(ligne.niveaux || [])] : [];
    const public_ = el('input', { type: 'checkbox' });
    public_.checked = Boolean(ligne && ligne.public);
    let intervalles = ligne && ligne.reglages && intervallesValides(ligne.reglages.intervalles);
    const rythmeConseille = Object.keys(RYTHMES).find((k) => intervalles && RYTHMES[k].intervalles.join() === intervalles.join()) || 'standard';

    const erreur = el('p', { class: 'erreur', role: 'alert' });
    const enregistrer = el('button', { type: 'submit', class: 'bouton principal bloc grand' }, ligne ? 'Enregistrer' : 'Créer le paquet');

    const formulaire = el('form', { class: 'pile' },
      el('section', { class: 'panneau pile' },
        champ('Titre', titre),
        champ('Thème', theme, 'Les paquets d’un même thème sont rangés ensemble.'),
        listeThemes,
        champ('Description', description),
        el('div', { class: 'champ' }, el('span', { class: 'champ-libelle', text: 'Couleur' }), nuancier)),
      prof && el('section', { class: 'panneau pile' },
        el('h2', { text: 'Bibliothèque commune' }),
        el('label', { class: 'case-a-cocher' }, public_, el('span', { text: 'Publier ce paquet : tous les élèves pourront l’ajouter à leur bibliothèque.' })),
        el('div', { class: 'champ' },
          el('span', { class: 'champ-libelle', text: 'Niveaux visés' }),
          el('div', { class: 'puces' }, ...NIVEAUX.map(([v, l]) => {
            const b = el('button', { type: 'button', class: 'puce', 'aria-pressed': String(niveaux.includes(v)),
              onclick: () => {
                niveaux = niveaux.includes(v) ? niveaux.filter((n) => n !== v) : [...niveaux, v];
                b.setAttribute('aria-pressed', String(niveaux.includes(v)));
              } }, l);
            return b;
          }))),
        el('div', { class: 'champ' },
          el('span', { class: 'champ-libelle', text: 'Rythme conseillé' }),
          selecteur(Object.entries(RYTHMES).map(([k, r]) => [k, r.titre]), rythmeConseille, (v) => {
            intervalles = RYTHMES[v].intervalles;
          }, 'Rythme conseillé'),
          el('span', { class: 'champ-aide', text: 'Chaque élève peut ensuite l’adapter.' }))),
      erreur,
      enregistrer);

    formulaire.addEventListener('submit', async (evenement) => {
      evenement.preventDefault();
      if (!titre.value.trim()) {
        erreur.textContent = 'Donne un titre à ton paquet.';
        titre.focus();
        return;
      }
      enregistrer.disabled = true;
      try {
        const resultat = await Perso.enregistrerPaquet(ligne ? ligne.id : null, {
          titre: titre.value, theme: theme.value, description: description.value, couleur,
          public: public_.checked, niveaux, intervalles: prof ? (intervalles || RYTHMES.standard.intervalles) : undefined,
        });
        annoncer(ligne ? 'Paquet enregistré.' : 'Paquet créé. Ajoute ta première carte !');
        if (ligne) aller('paquet', `p:${resultat.id}`);
        else aller('carte', `${resultat.id}~nouvelle`);
      } catch (e) {
        erreur.textContent = messageNuage(e);
        enregistrer.disabled = false;
      }
    });

    zone.append(formulaire);
    if (ligne) {
      zone.append(el('section', { class: 'panneau pile marge-haut' },
        el('h2', { text: 'Supprimer' }),
        confirmationDeuxTemps({
          libelle: 'Supprimer ce paquet',
          question: `Supprimer « ${ligne.titre} » et toutes ses cartes ?`,
          detail: 'Les cartes et leurs photos seront effacées définitivement.',
          libelleConfirmer: 'Oui, supprimer',
          action: async () => {
            await Perso.supprimerPaquet(ligne.id);
            annoncer('Paquet supprimé.');
            aller('paquets');
          },
        })));
    }
    titre.focus();
  },
};

/* ---------- Les cartes d'un paquet ---------- */

function apercuLigne(ligne) {
  const c = ligne.contenu || {};
  if (ligne.modele === 'masques') return [c.recto || 'Photo à trous', pluriel((c.zones || []).length, 'zone cachée', 'zones cachées')];
  return [c.recto || (c.photoRecto ? '(photo)' : '—'), c.verso || (c.photoVerso ? '(photo)' : '—')];
}

Ecrans.cartes = {
  titre: 'Cartes du paquet',
  titreCourt: 'Cartes',
  parent: 'paquet',
  libelleRetour: 'Paquet',
  porte: 'eleve',
  surRetour(id) {
    aller('paquet', `p:${id}`);
  },
  rendre(zone, id) {
    const ligne = Perso.ligne(id);
    if (!ligne) {
      aller('paquets');
      return;
    }
    definirTitre(ligne.titre);
    const lignes = Perso.lignesCartes(id);
    const pile = el('div', { class: 'pile' },
      el('div', { class: 'rangee' },
        el('button', { type: 'button', class: 'bouton accent', onclick: () => aller('carte', `${id}~nouvelle`) }, '+ Ajouter une carte'),
        el('button', { type: 'button', class: 'bouton', onclick: () => aller('coller-liste', id) }, 'Importer des cartes'),
        lignes.length > 0 && el('button', {
          type: 'button',
          class: 'bouton',
          onclick: () => {
            const { texte, exportees, sansPhoto } = paquetVersCsv(ligne.titre, lignes);
            telechargerTexte(nomDeFichier(ligne.titre), texte);
            annoncer(`${pluriel(exportees, 'carte exportée', 'cartes exportées')}`
              + (sansPhoto ? ` · ${pluriel(sansPhoto, 'carte')} avec photo : la photo n’est pas dans le fichier.` : '.'));
          },
        }, 'Exporter en .csv')));
    if (!lignes.length) pile.append(el('p', { class: 'discret', text: 'Aucune carte pour l’instant.' }));
    const liste = el('div', { class: 'liste-cartes' });
    for (const l of lignes) {
      const [recto, verso] = apercuLigne(l);
      const photo = (l.contenu || {}).photo || (l.contenu || {}).photoRecto || (l.contenu || {}).photoVerso;
      liste.append(el('button', { type: 'button', class: 'ligne-carte', onclick: () => aller('carte', `${id}~${l.id}`) },
        el('span', { class: 'icone-modele', text: MODELES[l.modele].icone, title: MODELES[l.modele].titre }),
        el('span', { class: 'textes' },
          el('span', { class: 'recto' }, texteCarte(recto.slice(0, 120))),
          el('span', { class: 'verso discret' }, texteCarte(verso.slice(0, 120)))),
        photo && Photos.image(photo, 'vignette')));
    }
    pile.append(liste);
    zone.append(pile);
  },
};

/* repris de Appli_Leitner/src/js/39-csv.js (fichier entier) */
'use strict';

/* ---------- Cartes au format tableur (.csv) ----------
 *
 * Un élève prépare ses cartes dans Excel ou LibreOffice, une carte par ligne,
 * et importe le fichier. Le même format sert à l'export d'un paquet.
 *
 *   type;question;reponse;piege1;piege2;piege3;autres_reponses;aide
 *
 * - colonnes reconnues à leur nom, dans n'importe quel ordre, accents et
 *   majuscules ignorés ; une colonne inconnue est ignorée ;
 * - une ligne dont la première cellule commence par « # » est un commentaire
 *   (le mode d'emploi du modèle) ;
 * - séparateur deviné sur l'en-tête : « ; » (Excel en français), « , » ou
 *   tabulation (copier-coller depuis un tableur) ;
 * - autres_reponses : plusieurs réponses séparées par « | ».
 *
 * Les photos et les photos à trous ne passent pas par ce format.
 */

const CSV_TYPES = {
  '': null, // le modèle choisi à l'écran
  simple: 'simple', questionreponse: 'simple', qr: 'simple',
  double: 'double', deuxsens: 'double', lesdeuxsens: 'double',
  qcm: 'qcm',
  saisie: 'saisie', aecrire: 'saisie', ecrire: 'saisie', reponseaecrire: 'saisie',
};

/** « Réponse », « réponse », « REPONSE » → « reponse ». */
function normaliserEnTete(texte) {
  return String(texte || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

/** Le rôle d'une colonne d'après son titre, ou null. */
function roleColonne(titre) {
  const n = normaliserEnTete(titre);
  if (['type', 'modele', 'typedecarte'].includes(n)) return 'type';
  if (['question', 'recto', 'facea'].includes(n)) return 'question';
  if (['reponse', 'verso', 'faceb', 'bonnereponse'].includes(n)) return 'reponse';
  if (/^(piege|faux|mauvaisereponse)\d*$/.test(n)) return 'piege';
  if (['autresreponses', 'autresreponsesacceptees', 'acceptees', 'autres'].includes(n)) return 'acceptees';
  if (['aide', 'astuce', 'explication'].includes(n)) return 'aide';
  return null;
}

/** Octets d'un fichier → texte. Excel « CSV (point-virgule) » écrit en
 * Windows-1252 : un fichier qui n'est pas de l'UTF-8 valide est relu ainsi. */
function decoderCsv(octets) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(octets);
  } catch {
    return new TextDecoder('windows-1252').decode(octets);
  }
}

/** Découpe un texte CSV en lignes de cellules. Guillemets à la RFC 4180 :
 * « ; », « " » (doublé) et retours à la ligne permis dans une cellule.
 * Chaque ligne garde son numéro dans le fichier, pour les messages. */
function decouperCsv(texte, separateur) {
  const lignes = [];
  let cellules = [];
  let cellule = '';
  let entreGuillemets = false;
  let numero = 1;
  let debut = 1;
  let debutLigne = true;
  const finirLigne = () => {
    cellules.push(cellule);
    const commentaire = cellules[0].trim().startsWith('#');
    if (!commentaire && cellules.some((c) => c.trim())) lignes.push({ numero: debut, cellules });
    cellules = [];
    cellule = '';
    debutLigne = true;
  };
  for (let i = 0; i < texte.length; i += 1) {
    const c = texte[i];
    if (debutLigne) {
      debutLigne = false;
      debut = numero;
    }
    if (entreGuillemets) {
      if (c === '"' && texte[i + 1] === '"') {
        cellule += '"';
        i += 1;
      } else if (c === '"') {
        entreGuillemets = false;
      } else {
        if (c === '\n') numero += 1;
        cellule += c;
      }
    } else if (c === '"' && !cellule.trim()) {
      cellule = '';
      entreGuillemets = true;
    } else if (c === separateur) {
      cellules.push(cellule);
      cellule = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && texte[i + 1] === '\n') i += 1;
      finirLigne();
      numero += 1;
    } else {
      cellule += c;
    }
  }
  if (!debutLigne) finirLigne();
  return lignes.map((l) => ({ ...l, cellules: l.cellules.map((x) => x.replace(/\r\n?/g, '\n').trim()) }));
}

/** Première ligne utile (ni vide ni commentaire). */
function premiereLigneUtile(texte) {
  return texte.split(/\r?\n/).find((l) => l.trim() && !l.trimStart().startsWith('#')) || '';
}

/** Le texte est-il un tableau à en-tête (colonnes « question » et « reponse ») ?
 * Renvoie son séparateur, ou null. */
function separateurTableau(texte) {
  const entete = premiereLigneUtile(texte.replace(/^﻿/, ''));
  let meilleur = null;
  for (const s of ['\t', ';', ',']) {
    const titres = entete.split(s).map((t) => roleColonne(t.replace(/^"|"$/g, '')));
    if (!titres.includes('question') || !titres.includes('reponse')) continue;
    const reconnus = titres.filter(Boolean).length;
    if (!meilleur || reconnus > meilleur.reconnus) meilleur = { separateur: s, reconnus };
  }
  return meilleur && meilleur.separateur;
}

/** Tableau → cartes. modeleParDefaut s'applique aux lignes sans type.
 * Renvoie { cartes: [{ modele, contenu, numero }], erreurs: [{ numero, message }] }. */
function lireTableau(texte, modeleParDefaut = 'simple') {
  const separateur = separateurTableau(texte);
  const [entete, ...lignes] = decouperCsv(texte.replace(/^﻿/, ''), separateur);
  const roles = entete.cellules.map(roleColonne);
  const cartes = [];
  const erreurs = [];
  const LIMITES = { question: 1000, reponse: 1500, aide: 600 };

  for (const { numero, cellules } of lignes) {
    const valeurs = { type: '', question: '', reponse: '', aide: '', pieges: [], acceptees: [] };
    roles.forEach((role, i) => {
      const v = cellules[i] || '';
      if (!role || !v) return;
      if (role === 'piege') valeurs.pieges.push(v);
      else if (role === 'acceptees') valeurs.acceptees.push(...v.split('|').map((a) => a.trim()).filter(Boolean));
      else if (!valeurs[role]) valeurs[role] = v;
    });
    const refuser = (message) => erreurs.push({ numero, message });

    const cleType = normaliserEnTete(valeurs.type);
    if (cleType === 'masques' || cleType === 'phototrous' || cleType === 'photoatrous') {
      refuser('les photos à trous se créent dans l’appli, pas dans un tableau');
      continue;
    }
    if (!(cleType in CSV_TYPES)) {
      refuser(`type « ${valeurs.type} » inconnu (simple, double, qcm ou saisie)`);
      continue;
    }
    const modele = CSV_TYPES[cleType] || modeleParDefaut;
    if (!valeurs.question) {
      refuser('la question est vide');
      continue;
    }
    if (!valeurs.reponse) {
      refuser(modele === 'qcm' ? 'la bonne réponse est vide' : 'la réponse est vide');
      continue;
    }
    if (modele === 'qcm' && !valeurs.pieges.length) {
      refuser('un QCM demande au moins un piège (trois, c’est mieux)');
      continue;
    }
    if (modele === 'qcm' && valeurs.pieges.length > 7) {
      refuser('sept pièges au plus');
      continue;
    }
    const tropLong = Object.entries(LIMITES).find(([cle, max]) => valeurs[cle].length > max);
    if (tropLong) {
      refuser(`${tropLong[0] === 'reponse' ? 'réponse' : tropLong[0]} trop longue (${tropLong[1]} caractères au plus)`);
      continue;
    }
    const contenu = { recto: valeurs.question, verso: valeurs.reponse, aide: valeurs.aide };
    if (modele === 'qcm') contenu.faux = valeurs.pieges;
    if (modele === 'saisie') contenu.acceptees = valeurs.acceptees;
    cartes.push({ modele, contenu, numero });
  }
  return { cartes, erreurs, colonnesIgnorees: entete.cellules.filter((t, i) => t && !roles[i]) };
}

/* ---------- Écriture ---------- */

function celluleCsv(valeur) {
  const v = String(valeur ?? '');
  return /[;"\r\n]|^\s|\s$/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

/** Lignes de cellules → texte CSV pour Excel : BOM UTF-8, « ; », CRLF. */
function ecrireCsv(lignes) {
  return '﻿' + lignes.map((l) => l.map(celluleCsv).join(';')).join('\r\n') + '\r\n';
}

function telechargerTexte(nomFichier, texte, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([texte], { type }));
  const lien = el('a', { href: url, download: nomFichier, hidden: true });
  document.body.append(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function nomDeFichier(titre) {
  const base = String(titre || 'paquet').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);
  return `${base || 'paquet'}.csv`;
}

const MODE_EMPLOI_CSV = [
  'MODE D’EMPLOI — les lignes qui commencent par # sont ignorées : tu peux les laisser ou les effacer.',
  'Une ligne = une carte. Garde la première ligne telle quelle : ce sont les titres des colonnes.',
  'type : simple (question → réponse), double (dans les deux sens), qcm, saisie (réponse à écrire). Case vide = simple.',
  'question et reponse : obligatoires. Pour un qcm, reponse est la bonne réponse.',
  'piege1, piege2, piege3 : seulement pour un qcm, au moins un. Des erreurs crédibles : celles que tu pourrais faire toi-même.',
  'autres_reponses : seulement pour saisie, facultatif. Plusieurs réponses séparées par une barre | (ex. : rho | masse volumique).',
  'aide : facultatif, affichée avec la réponse (un moyen mnémotechnique, une explication).',
  'Formules : H2O s’affiche avec un indice, x^2 avec un exposant, 10^{-3} et C_{m} pour plusieurs caractères, $\\frac{m}{V}$ pour du LaTeX.',
  'Pas de photo dans ce fichier : ajoute-les ensuite dans l’appli, carte par carte.',
  'Pour enregistrer : Excel → « CSV UTF-8 » ; LibreOffice → « Texte CSV », jeu de caractères UTF-8. Puis « Importer des cartes » dans ton paquet.',
  'Le tableur change une réponse en date (3/4 devient 3 avril) ? Tape une apostrophe devant : \'3/4',
];

const ENTETE_CSV = ['type', 'question', 'reponse', 'piege1', 'piege2', 'piege3', 'autres_reponses', 'aide'];

function modeleCsv() {
  return ecrireCsv([
    ENTETE_CSV,
    ...MODE_EMPLOI_CSV.map((l) => [`# ${l}`]),
    ['simple', 'Qu’est-ce qu’un isotope ?', 'Deux atomes de même numéro atomique Z mais de nombres de masse A différents', '', '', '', '', 'Iso = même place dans le tableau périodique'],
    ['double', 'H2O', 'eau', '', '', '', '', ''],
    ['qcm', 'Unité de la quantité de matière ?', 'la mole (mol)', 'le gramme (g)', 'le litre (L)', 'le kelvin (K)', '', ''],
    ['saisie', 'Symbole de la masse volumique ?', 'ρ', '', '', '', 'rho', ''],
  ]);
}

/** Lignes leitner_cartes d'un paquet → CSV. Les photos à trous sont écartées,
 * les photos des autres cartes perdues : le nombre est renvoyé pour le dire. */
function paquetVersCsv(titre, lignes) {
  const exportables = lignes.filter((l) => l.modele !== 'masques');
  const nbPieges = Math.max(3, ...exportables.map((l) => ((l.contenu || {}).faux || []).length));
  const pieges = Array.from({ length: nbPieges }, (_, i) => `piege${i + 1}`);
  const corps = exportables.map((l) => {
    const c = l.contenu || {};
    const faux = c.faux || [];
    return [l.modele, c.recto || '', c.verso || '', ...pieges.map((_, i) => faux[i] || ''),
      (c.acceptees || []).join(' | '), c.aide || ''];
  });
  const sansPhoto = lignes.filter((l) => l.modele === 'masques' || photosDeLigne(l).length).length;
  return {
    texte: ecrireCsv([
      ['type', 'question', 'reponse', ...pieges, 'autres_reponses', 'aide'],
      [`# Paquet « ${titre} », exporté le ${new Date().toLocaleDateString('fr-FR')}. Les photos ne sont pas exportées.`],
      ...corps,
    ]),
    exportees: exportables.length,
    sansPhoto,
  };
}

/* repris de Appli_Leitner/src/js/86-editeur.js (fichier entier) */
/* Éditeur de cartes : cinq modèles, photos, photo à trous, import en lot.
 *
 * Les photos choisies ne partent qu'à l'enregistrement : abandonner une carte
 * ne laisse aucune photo orpheline dans le stockage en ligne.
 */

/** Emplacement de photo de l'éditeur : déjà en ligne (chemin) ou à envoyer (fichier). */
function emplacementPhoto(chemin) {
  return { chemin: chemin || null, fichier: null, url: null };
}

function urlEmplacement(emplacement) {
  if (emplacement.url) return Promise.resolve(emplacement.url);
  if (emplacement.chemin) return Photos.url(emplacement.chemin);
  return Promise.resolve(null);
}

function aUnePhoto(emplacement) {
  return Boolean(emplacement.fichier || emplacement.chemin);
}

/** Boutons « prendre une photo / choisir une image » et vignette. */
function controlePhoto(emplacement, surChangement, { libelle = 'Photo', grande = false } = {}) {
  const zone = el('div', { class: `controle-photo${grande ? ' grande' : ''}` });
  const choisir = (capture) => {
    const entree = el('input', { type: 'file', accept: 'image/*', hidden: true });
    if (capture) entree.setAttribute('capture', 'environment');
    entree.addEventListener('change', () => {
      const fichier = entree.files && entree.files[0];
      entree.remove();
      if (!fichier) return;
      if (!/^image\//.test(fichier.type) && !/\.(jpe?g|png|webp|heic|heif)$/i.test(fichier.name)) {
        annoncer('Ce fichier n’est pas une image.');
        return;
      }
      if (emplacement.url) URL.revokeObjectURL(emplacement.url);
      emplacement.fichier = fichier;
      emplacement.url = URL.createObjectURL(fichier);
      dessiner();
      surChangement();
    });
    document.body.append(entree);
    entree.click();
  };
  const dessiner = () => {
    if (aUnePhoto(emplacement)) {
      const image = el('img', { class: 'vignette-edition', alt: libelle });
      urlEmplacement(emplacement).then((url) => { if (url) image.src = url; }).catch(() => {});
      zone.replaceChildren(image, el('div', { class: 'rangee' },
        el('button', { type: 'button', class: 'bouton', onclick: () => choisir(true) }, 'Reprendre'),
        el('button', { type: 'button', class: 'bouton', onclick: () => choisir(false) }, 'Autre image'),
        el('button', {
          type: 'button',
          class: 'bouton danger',
          onclick: () => {
            if (emplacement.url) URL.revokeObjectURL(emplacement.url);
            Object.assign(emplacement, { chemin: null, fichier: null, url: null });
            dessiner();
            surChangement();
          },
        }, 'Retirer')));
    } else {
      zone.replaceChildren(el('div', { class: 'rangee' },
        el('button', { type: 'button', class: 'bouton', onclick: () => choisir(true) }, '📷 Prendre une photo'),
        el('button', { type: 'button', class: 'bouton', onclick: () => choisir(false) }, 'Choisir une image')));
    }
  };
  dessiner();
  return zone;
}

/** Dessin des zones à cacher sur une photo. Coordonnées en fraction de l'image. */
function editeurZones(emplacement, zones, surChangement) {
  const cadre = el('div', { class: 'masque-cadre edition' });
  const image = el('img', { class: 'masque-photo', alt: 'Photo à annoter', draggable: 'false' });
  cadre.append(image);
  urlEmplacement(emplacement).then((url) => { if (url) image.src = url; }).catch(() => {});

  const dessinerZones = () => {
    for (const z of cadre.querySelectorAll('.masque-zone')) z.remove();
    zones.forEach((zone, i) => {
      const supprimer = el('button', {
        type: 'button', class: 'zone-supprimer', 'aria-label': `Supprimer la zone ${i + 1}`,
        onpointerdown: (e) => e.stopPropagation(),
        onclick: (e) => {
          e.stopPropagation();
          zones.splice(i, 1);
          dessinerZones();
          surChangement();
        },
      }, '×');
      cadre.append(el('span', {
        class: 'masque-zone cible',
        style: `left:${zone.x * 100}%;top:${zone.y * 100}%;width:${zone.l * 100}%;height:${zone.h * 100}%`,
      }, el('span', { class: 'zone-numero', text: i + 1 }), supprimer));
    });
  };

  let depart = null;
  let trace = null;
  const position = (e) => {
    const r = image.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
      y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)),
    };
  };
  const rectangle = (a, b) => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), l: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) });
  const placer = (noeud, z) => {
    noeud.style.cssText = `left:${z.x * 100}%;top:${z.y * 100}%;width:${z.l * 100}%;height:${z.h * 100}%`;
  };

  cadre.addEventListener('pointerdown', (e) => {
    if (!image.complete || !image.naturalWidth) return;
    e.preventDefault();
    cadre.setPointerCapture(e.pointerId);
    depart = position(e);
    trace = el('span', { class: 'masque-zone trace' });
    placer(trace, { ...depart, l: 0, h: 0 });
    cadre.append(trace);
  });
  cadre.addEventListener('pointermove', (e) => {
    if (!depart) return;
    placer(trace, rectangle(depart, position(e)));
  });
  const finir = (e) => {
    if (!depart) return;
    const zone = rectangle(depart, position(e));
    trace.remove();
    depart = null;
    if (zone.l > 0.02 && zone.h > 0.015) {
      if (zones.length >= 40) {
        annoncer('40 zones au plus par photo.');
        return;
      }
      zones.push(zone);
      dessinerZones();
      surChangement();
    }
  };
  cadre.addEventListener('pointerup', finir);
  cadre.addEventListener('pointercancel', () => {
    if (trace) trace.remove();
    depart = null;
  });
  dessinerZones();
  return cadre;
}

/* ---------- L'écran d'édition ---------- */

function decouperParametreCarte(param) {
  const [paquetId, carteId] = String(param || '').split('~');
  return { paquetId, carteId: carteId && carteId !== 'nouvelle' ? carteId : null };
}

/** Dernier modèle utilisé : on enchaîne souvent des cartes du même type. */
let dernierModele = 'simple';

Ecrans.carte = {
  titre: 'Carte',
  titreCourt: 'Carte',
  parent: 'paquet',
  libelleRetour: 'Paquet',
  porte: 'eleve',
  surRetour(param) {
    const { paquetId } = decouperParametreCarte(param);
    aller('paquet', `p:${paquetId}`);
  },
  rendre(zone, param) {
    const { paquetId, carteId } = decouperParametreCarte(param);
    const paquet = Perso.ligne(paquetId);
    if (!Depot.uid || !paquet) {
      aller('paquets');
      return;
    }
    const ligne = carteId ? Depot.contenu.cartes.find((c) => c.id === carteId) : null;
    if (carteId && !ligne) {
      zone.append(el('p', { text: 'Carte introuvable.' }));
      return;
    }
    definirTitre(ligne ? 'Modifier la carte' : `Nouvelle carte · ${paquet.titre}`);

    const c = ligne ? ligne.contenu : {};
    const etat = {
      modele: ligne ? ligne.modele : dernierModele,
      recto: c.recto || '',
      verso: c.verso || '',
      aide: c.aide || '',
      faux: [...(c.faux || []), '', '', ''].slice(0, Math.max(3, (c.faux || []).length)),
      acceptees: (c.acceptees || []).join('\n'),
      photoRecto: emplacementPhoto(c.photoRecto),
      photoVerso: emplacementPhoto(c.photoVerso),
      photo: emplacementPhoto(c.photo),
      zones: (c.zones || []).map((z) => ({ ...z })),
    };

    const choixModele = el('div', { class: 'grille-modeles', role: 'group', 'aria-label': 'Modèle de carte' });
    const champs = el('div', { class: 'pile' });
    const apercu = el('div', { class: 'apercu-carte' });
    const erreur = el('p', { class: 'erreur', role: 'alert' });

    const zoneTexte = (cle, placeholder, lignes = 2) => {
      const t = el('textarea', { rows: lignes, placeholder, maxlength: cle === 'verso' ? 1500 : 1000 });
      t.value = etat[cle];
      t.addEventListener('input', () => {
        etat[cle] = t.value;
        majApercu();
      });
      return t;
    };
    const ligneTexte = (valeur, placeholder, surSaisie) => {
      const entree = el('input', { type: 'text', value: valeur, placeholder, maxlength: 200, autocomplete: 'off' });
      entree.addEventListener('input', () => {
        surSaisie(entree.value);
        majApercu();
      });
      return entree;
    };

    const majApercu = () => {
      if (etat.modele === 'masques') {
        apercu.replaceChildren(el('p', { class: 'discret', text: etat.zones.length
          ? `${pluriel(etat.zones.length, 'zone')} → ${pluriel(etat.zones.length, 'carte')} : chaque zone sera interrogée à son tour.`
          : 'Dessine des rectangles sur la photo, du doigt ou à la souris, pour cacher ce qu’il faut retrouver.' }));
        return;
      }
      const face = (titre, texte, emplacement) => el('div', { class: 'face' },
        el('span', { class: 'face-titre', text: titre }),
        texte ? texteCarte(texte, 'enonce') : null,
        aUnePhoto(emplacement) ? el('span', { class: 'badge', text: 'photo' }) : null,
        !texte && !aUnePhoto(emplacement) ? el('span', { class: 'discret', text: '…' }) : null);
      const verso = etat.modele === 'qcm'
        ? [etat.verso, ...etat.faux.filter(Boolean)].join(' · ')
        : etat.verso;
      apercu.replaceChildren(
        face(etat.modele === 'double' ? 'Face A' : 'Question', etat.recto, etat.photoRecto),
        face(etat.modele === 'double' ? 'Face B' : etat.modele === 'qcm' ? 'Bonne réponse · pièges' : 'Réponse', verso, etat.photoVerso),
        el('p', { class: 'discret petit', text: 'Astuce : H2O s’affiche avec un indice, x^2 avec un exposant. '
          + 'Fractions, racines, vecteurs, sommes : ouvre les menus de la barre de formules.' }));
    };

    const dessinerChamps = () => {
      const blocs = [];
      switch (etat.modele) {
        case 'double':
          blocs.push(
            champ('Face A', zoneTexte('recto', 'ex. : le mot, le nom de la molécule, la date…')),
            controlePhoto(etat.photoRecto, majApercu),
            champ('Face B', zoneTexte('verso', 'ex. : la définition, la formule, l’événement…')),
            controlePhoto(etat.photoVerso, majApercu));
          break;
        case 'qcm':
          blocs.push(
            champ('Question', zoneTexte('recto', 'ex. : Quelle est l’unité de la quantité de matière ?')),
            controlePhoto(etat.photoRecto, majApercu),
            champ('Bonne réponse', ligneTexte(etat.verso, 'ex. : la mole', (v) => { etat.verso = v; })),
            el('div', { class: 'champ' },
              el('span', { class: 'champ-libelle', text: `Pièges (${etat.faux.length} sur 7 au plus)` }),
              el('div', { class: 'pile serree' }, ...etat.faux.map((f, i) => ligneTexte(f, `Piège ${i + 1}`, (v) => { etat.faux[i] = v; }))),
              etat.faux.length < 7 && el('button', {
                type: 'button',
                class: 'bouton',
                onclick: () => {
                  etat.faux.push('');
                  dessinerChamps();
                  const champsPieges = champs.querySelectorAll('input[placeholder^="Piège"]');
                  champsPieges[champsPieges.length - 1].focus();
                },
              }, '+ Ajouter un piège'),
              el('span', { class: 'champ-aide', text: 'Des erreurs crédibles : celles que tu pourrais faire toi-même.' })));
          break;
        case 'saisie': {
          const acceptees = el('textarea', { rows: 2, placeholder: 'Une par ligne (facultatif)' });
          acceptees.value = etat.acceptees;
          acceptees.addEventListener('input', () => { etat.acceptees = acceptees.value; });
          blocs.push(
            champ('Question', zoneTexte('recto', 'ex. : Symbole de la masse volumique ?')),
            controlePhoto(etat.photoRecto, majApercu),
            champ('Réponse exacte attendue', ligneTexte(etat.verso, 'ex. : ρ', (v) => { etat.verso = v; }),
              'Accents, majuscules et tirets sont ignorés. Un nombre est comparé à sa valeur (0,5 = 0.5).'),
            champ('Autres réponses acceptées', acceptees));
          break;
        }
        case 'masques':
          blocs.push(
            champ('Consigne (facultatif)', zoneTexte('recto', 'ex. : Retrouve le nom de chaque organe', 1)),
            el('div', { class: 'champ' },
              el('span', { class: 'champ-libelle', text: 'Photo de ta fiche, de ton schéma, de ta carte mentale' }),
              controlePhoto(etat.photo, () => {
                etat.zones.length = 0;
                dessinerChamps();
              }, { grande: true })));
          if (aUnePhoto(etat.photo)) {
            blocs.push(
              el('p', { class: 'discret', text: 'Fais glisser ton doigt pour cacher une zone. Touche × pour en retirer une.' }),
              editeurZones(etat.photo, etat.zones, majApercu));
          }
          break;
        default:
          blocs.push(
            champ('Question', zoneTexte('recto', 'ex. : Qu’est-ce qu’un isotope ?')),
            controlePhoto(etat.photoRecto, majApercu),
            champ('Réponse', zoneTexte('verso', 'Ta réponse, ou une photo de ta correction', 3)),
            controlePhoto(etat.photoVerso, majApercu));
      }
      const aide = el('textarea', { rows: 2, placeholder: 'Un moyen mnémotechnique, une explication…', maxlength: 600 });
      aide.value = etat.aide;
      aide.addEventListener('input', () => { etat.aide = aide.value; });
      blocs.push(el('details', { class: 'pile', open: etat.aide ? true : null },
        el('summary', { text: 'Ajouter une aide (affichée avec la réponse)' }), aide));
      champs.replaceChildren(...blocs);
      majApercu();
    };

    const dessinerModeles = () => {
      choixModele.replaceChildren(...Object.entries(MODELES).map(([cle, m]) => el('button', {
        type: 'button',
        class: 'tuile-modele',
        'aria-pressed': String(cle === etat.modele),
        onclick: () => {
          etat.modele = cle;
          dessinerModeles();
          dessinerChamps();
        },
      }, el('span', { class: 'icone-modele', text: m.icone }), el('strong', { text: m.titre }), el('span', { class: 'discret', text: m.resume }))));
    };

    /** Vérifie, envoie les photos, enregistre. Renvoie vrai si tout est passé. */
    const enregistrer = async (bouton) => {
      erreur.textContent = '';
      const m = etat.modele;
      const probleme = (() => {
        if (m === 'masques') {
          if (!aUnePhoto(etat.photo)) return 'Ajoute la photo à annoter.';
          if (!etat.zones.length) return 'Cache au moins une zone de la photo.';
          return null;
        }
        if (!etat.recto.trim() && !aUnePhoto(etat.photoRecto)) return 'Écris la question (ou ajoute une photo).';
        if (m === 'qcm') {
          if (!etat.verso.trim()) return 'Écris la bonne réponse.';
          if (etat.faux.filter((f) => f.trim()).length < 1) return 'Ajoute au moins un piège (trois, c’est mieux).';
          return null;
        }
        if (m === 'saisie' && !etat.verso.trim()) return 'Écris la réponse attendue.';
        if (!etat.verso.trim() && !aUnePhoto(etat.photoVerso)) return 'Écris la réponse (ou ajoute une photo).';
        return null;
      })();
      if (probleme) {
        erreur.textContent = probleme;
        return false;
      }
      const libelle = bouton.textContent;
      bouton.disabled = true;
      try {
        const emplacements = m === 'masques' ? ['photo'] : m === 'simple' || m === 'double' ? ['photoRecto', 'photoVerso'] : ['photoRecto'];
        const contenu = { recto: etat.recto, verso: etat.verso, aide: etat.aide, faux: etat.faux,
          acceptees: etat.acceptees.split('\n'), zones: etat.zones };
        for (const cle of emplacements) {
          const emplacement = etat[cle];
          if (emplacement.fichier) {
            bouton.textContent = 'Envoi de la photo…';
            emplacement.chemin = await Photos.deposer(emplacement.fichier);
            emplacement.fichier = null;
          }
          if (emplacement.chemin) contenu[cle] = emplacement.chemin;
        }
        bouton.textContent = 'Enregistrement…';
        await Perso.enregistrerCarte(paquetId, ligne ? ligne.id : null, m, contenu);
        dernierModele = m;
        return true;
      } catch (e) {
        erreur.textContent = messageNuage(e);
        return false;
      } finally {
        bouton.disabled = false;
        bouton.textContent = libelle;
      }
    };

    const boutonEnregistrer = el('button', { type: 'button', class: 'bouton principal grand' }, 'Enregistrer');
    boutonEnregistrer.addEventListener('click', async () => {
      if (await enregistrer(boutonEnregistrer)) {
        annoncer('Carte enregistrée.');
        aller('paquet', `p:${paquetId}`);
      }
    });
    const boutonSuivante = el('button', { type: 'button', class: 'bouton accent grand' }, ligne ? 'Enregistrer' : 'Enregistrer et carte suivante');
    boutonSuivante.addEventListener('click', async () => {
      if (await enregistrer(boutonSuivante)) {
        const total = Perso.lignesCartes(paquetId).length;
        annoncer(`Carte enregistrée · ${pluriel(total, 'carte')} dans le paquet.`);
        if (ligne) aller('cartes', paquetId);
        else afficher();
      }
    });

    zone.append(el('div', { class: 'pile' },
      el('h2', { text: 'Modèle' }),
      choixModele,
      el('section', { class: 'panneau pile' }, champs, barreSymboles(champs, { collante: true })),
      el('section', { class: 'pile serree' }, el('h3', { text: 'Aperçu' }), apercu),
      erreur,
      el('div', { class: 'rangee' }, boutonSuivante, ligne ? null : boutonEnregistrer),
      ligne && el('section', { class: 'panneau pile marge-haut' },
        confirmationDeuxTemps({
          libelle: 'Supprimer cette carte',
          question: 'Supprimer cette carte ?',
          detail: 'Elle disparaît du paquet, avec sa progression et ses photos.',
          libelleConfirmer: 'Oui, supprimer',
          action: async () => {
            await Perso.supprimerCarte(ligne.id);
            annoncer('Carte supprimée.');
            aller('cartes', paquetId);
          },
        }))));
    dessinerModeles();
    dessinerChamps();
    const premier = champs.querySelector('textarea, input[type=text]');
    if (premier && !ligne) premier.focus();
  },
};

/* ---------- Import d'une liste ---------- */

const SEPARATEURS = ['\t', ';', ' | ', ' = ', ' → ', ' -> ', ' : '];

/** « question ; réponse » par ligne. Le premier séparateur trouvé l'emporte. */
function lireListe(texte) {
  const cartes = [];
  const ignorees = [];
  for (const brute of texte.split(/\r?\n/)) {
    const ligne = brute.trim();
    if (!ligne) continue;
    const separateur = SEPARATEURS.find((s) => ligne.includes(s));
    if (!separateur) {
      ignorees.push(ligne);
      continue;
    }
    const position = ligne.indexOf(separateur);
    const recto = ligne.slice(0, position).trim();
    const verso = ligne.slice(position + separateur.length).trim();
    if (recto && verso) cartes.push({ recto, verso });
    else ignorees.push(ligne);
  }
  return { cartes, ignorees };
}

/** Le texte collé ou lu → cartes à créer. Un tableau à en-tête (colonnes
 * « question » et « reponse ») passe par lireTableau (39-csv.js), qui connaît les quatre
 * modèles ; sinon, une liste « question ; réponse » au modèle choisi. */
function lireImport(texte, modele) {
  if (separateurTableau(texte)) return { tableau: true, ...lireTableau(texte, modele) };
  const { cartes, ignorees } = lireListe(texte);
  return {
    tableau: false,
    cartes: cartes.map((contenu) => ({ modele, contenu })),
    erreurs: [],
    ignorees,
  };
}

const LIBELLES_IMPORT = { simple: 'Q→R', double: 'deux sens', qcm: 'QCM', saisie: 'à écrire' };

// « import » est l'import de trombinoscopes PDF (75-import.js) : deux écrans du
// même nom s'écraseraient, le dernier chargé gagnant.
Ecrans['coller-liste'] = {
  titre: 'Importer des cartes',
  titreCourt: 'Import',
  parent: 'paquet',
  libelleRetour: 'Paquet',
  porte: 'eleve',
  surRetour(id) {
    aller('paquet', `p:${id}`);
  },
  rendre(zone, id) {
    const paquet = Perso.ligne(id);
    if (!Depot.uid || !paquet) {
      aller('paquets');
      return;
    }
    definirTitre(`Importer des cartes · ${paquet.titre}`);
    let modele = 'simple';
    const texte = el('textarea', { rows: 10, placeholder: 'mole ; unité de quantité de matière\nH2O ; eau\n1789 ; prise de la Bastille' });
    const bilan = el('div', { class: 'pile serree', role: 'status' });
    const erreur = el('p', { class: 'erreur', role: 'alert' });
    const creer = el('button', { type: 'button', class: 'bouton principal bloc grand', disabled: true }, 'Créer les cartes');

    const analyser = () => {
      const { tableau, cartes, erreurs, ignorees, colonnesIgnorees } = lireImport(texte.value, modele);
      creer.disabled = !cartes.length;
      const parType = Object.entries(LIBELLES_IMPORT)
        .map(([m, libelle]) => [cartes.filter((c) => c.modele === m).length, libelle])
        .filter(([n]) => n);
      creer.textContent = cartes.length ? `Créer ${pluriel(cartes.length, 'carte')}` : 'Créer les cartes';
      bilan.replaceChildren(
        tableau && el('p', { class: 'discret', text: `Tableau reconnu · ${parType.map(([n, l]) => `${n} ${l}`).join(' · ') || 'aucune carte valable'}` }),
        cartes.length > 0 && el('dl', { class: 'rappel-cartes' }, cartes.slice(0, 4).flatMap((c) => [
          el('dt', {}, texteCarte(c.contenu.recto)),
          el('dd', {}, texteCarte(c.modele === 'qcm' ? `${c.contenu.verso} · pièges : ${c.contenu.faux.join(' · ')}` : c.contenu.verso))])),
        cartes.length > 4 && el('p', { class: 'discret', text: `… et ${cartes.length - 4} autres.` }),
        ignorees && ignorees.length > 0 && el('p', { class: 'erreur', text: `${pluriel(ignorees.length, 'ligne ignorée', 'lignes ignorées')} (pas de séparateur) : `
          + ignorees.slice(0, 3).join(' · ') }),
        erreurs.length > 0 && el('div', { class: 'pile serree' },
          el('p', { class: 'erreur', text: `${pluriel(erreurs.length, 'ligne écartée', 'lignes écartées')} — corrige-les dans ton tableur et réimporte :` }),
          el('ul', { class: 'petit' }, erreurs.slice(0, 10).map((e) => el('li', { text: `ligne ${e.numero} : ${e.message}` }))),
          erreurs.length > 10 && el('p', { class: 'discret petit', text: `… et ${erreurs.length - 10} autres.` })),
        colonnesIgnorees && colonnesIgnorees.length > 0 && el('p', { class: 'discret petit',
          text: `Colonnes non lues : ${colonnesIgnorees.join(', ')}.` }));
      return cartes;
    };
    texte.addEventListener('input', analyser);

    const fichier = el('input', { type: 'file', accept: '.csv,text/csv,text/plain,.txt', id: 'fichier-csv', class: 'visuellement-cache' });
    fichier.addEventListener('change', async () => {
      const f = fichier.files[0];
      fichier.value = '';
      if (!f) return;
      erreur.textContent = '';
      if (f.size > 1024 * 1024) {
        erreur.textContent = 'Fichier trop lourd (1 Mo au plus) : est-ce bien un .csv ?';
        return;
      }
      if (/\.(xlsx?|ods)$/i.test(f.name)) {
        erreur.textContent = 'C’est un classeur, pas un .csv : dans ton tableur, « Enregistrer sous » → CSV UTF-8, puis importe ce fichier-là.';
        return;
      }
      texte.value = decoderCsv(await f.arrayBuffer());
      const cartes = analyser();
      annoncer(`${f.name} lu : ${pluriel(cartes.length, 'carte prête', 'cartes prêtes')}.`);
    });

    creer.addEventListener('click', async () => {
      const cartes = analyser();
      if (cartes.length > 500) {
        erreur.textContent = '500 cartes au plus en une fois.';
        return;
      }
      creer.disabled = true;
      try {
        const n = await Perso.creerCartes(id, cartes.map(({ modele: m, contenu }) => ({ modele: m, contenu })));
        annoncer(`${pluriel(n, 'carte créée', 'cartes créées')}.`);
        aller('paquet', `p:${id}`);
      } catch (e) {
        erreur.textContent = messageNuage(e);
        creer.disabled = false;
      }
    });

    zone.append(el('div', { class: 'pile' },
      el('section', { class: 'panneau pile' },
        el('h2', { text: 'Depuis un tableur' }),
        el('p', { text: 'Prépare tes cartes dans Excel ou LibreOffice, une par ligne : questions-réponses, '
          + 'QCM avec leurs pièges, réponses à écrire, aides. Le modèle contient le mode d’emploi.' }),
        el('div', { class: 'rangee' },
          fichier,
          el('label', { for: 'fichier-csv', class: 'bouton accent' }, 'Importer un fichier .csv'),
          el('button', { type: 'button', class: 'bouton', onclick: () => telechargerTexte('modele-cartes.csv', modeleCsv()) },
            'Télécharger le modèle'))),
      el('section', { class: 'pile' },
        el('h2', { text: 'Ou coller une liste' }),
        el('p', { text: 'Une carte par ligne : la question, un point-virgule, la réponse. '
          + 'Un tableau copié depuis un tableur, avec sa ligne de titres, est lu comme le modèle.' }),
        selecteur([['simple', 'Question → réponse'], ['double', 'Dans les deux sens']], modele, (v) => {
          modele = v;
          analyser();
        }, 'Modèle des cartes sans type'),
        texte,
        barreSymboles(zone)),
      bilan,
      erreur,
      creer));
    texte.focus();
  },
};
