# Consignes — séquences « Enseignement scientifique Terminale » 🚧

Troisième famille de pages (après chapitres PC et séquences SNT) : les **séquences
participatives de l'ens. scientifique de Terminale**. Première pièce :
`pages/term-es-s01-frise.html` (la grande frise).

## Ce qui la distingue
- CSS **inline autonome** (comme les séquences SNT), mais **identité papier d'étude**
  du site : variables du chapitre-commun reprises, polices de `fonts.css`,
  coque reliure (spectre fin, nav mono, pied Garamond).
- Persistance **locale** + **couche API** (`const API = {...}`) au contrat figé :
  le passage au serveur (`/serveur-frise/`) ne change QUE `URL_SERVEUR`.
- **Mode enseignant par `?prof=1`** (cohérent avec `?verrou=1` des chapitres) :
  vue de suivi, clé des titres, jetons, export CSV, titres « retenus » (★).
- Balise `.a-faire` 🚧 obligatoire sur tout manque, comme dans les chapitres.

## Règles propres à cette famille
1. **Aucun champ « note » nulle part** (page, serveur, IA) — garde-fous codés,
   ne pas les retirer. Voir `/ia-correction/README.md` (AI Act art. 6(3)).
2. Élèves identifiés par **code pseudonyme** `E-NN` uniquement.
3. **Deux sources exigées** au dépôt ; liste `SOURCES_BANNIES` dans la page
   (encyclopédies collaboratives, assistants IA) — à faire évoluer par Loïc.
4. Tirage de sujet : **2 tirés, 1 choisi, pas de retirage** (géré côté page
   aujourd'hui, côté serveur demain — le serveur renvoie 409 sur retirage).
5. Jetons d'engagement **semi-automatiques** (fiche, sources, placement,
   titre retenu) + bonus manuel enseignant ; les jetons donnent un **droit de
   choisir** (pôle, camp du débat), jamais des points de note.

---

# Les six chapitres d'ES de 1re — sur le moteur SNT

Deuxième pièce de la famille, et de loin la plus fournie : `pages/1re-es-tN-cN-….html`,
**6 chapitres, 18 séances**, portés le 06/09/2026. Ils ne suivent **pas** les règles
ci-dessus (pas de frise, pas de jetons, pas de tirage) : ils tournent sur le **moteur
des séquences SNT** (`assets/css/sequence-snt.css` + `assets/js/sequence-snt.js`), avec
sa grammaire séquence → séance → étape → champ. État et points en attente :
`_suivi/es1-verification.md`. 🔴 **Branchés en base depuis le 13/09/2026**, comme
les deux chapitres de terminale : `progression.js` dans le `<head>`, et sur `<body>`
`data-sequence="es1-tN-cN"` (terminale : `est-tN-cN`), `data-reponses="personnelles"`
— les réponses rédigées se corrigent **en classe**, elles partent en réponses
personnelles, jamais dans la file ni chez le worker —, `data-accueil="sur-place"`
et `data-renvoi-texte`. Les `data-cle` d'étape de terminale commencent par `est-`.
Pas de plafond d'avance. Un nouveau chapitre s'ajoute à `generer-questions.mjs` et
`generer-sequences-espaces.mjs`.

🔴 **Progression en ES (03/10/2026)** : Loïc ne valide rien en ligne — **l'envoi
d'une réponse valide l'étape**, en vert plein, sans « relecture en cours ». Toute
étape `data-gate` a de quoi se valider (QCM, trous, réponse, ou bouton « J'ai lu »
pour une étape de lecture, patron dans `CONSIGNES-sequence-SNT.md` §3) ; seules
les étapes `data-gate` comptent, les « pour aller plus loin » sont hors 100 %.
Une séance de révision compte comme les autres, et n'a pas de fiche
(`<section data-fiche="non">`).

🔴 **Glossaire d'ES** : chaque mot du `#dico-source` déclare l'`etape` qui le
définit, et ne se dévoile qu'une fois cette étape validée — en bas de page comme
dans le bouton 📖. **N'y entre que l'évaluable.** Un mot de contexte (spallation,
lithosphère…) s'explique sur place, dans une infobulle `.plustard def` sans
`data-glossaire`, ou dans le dictionnaire d'un poste vidéo, qui reste local. Fait
en nucléosynthèse et en terminale t2-c1 ; à faire dans les cinq autres chapitres,
dont le glossaire flottant montre encore tout dès l'arrivée.

🔴 **Aucune bonne réponse devinable à sa place** — même règle que le SNT
(`CONSIGNES-sequence-SNT.md` §15.5) : QCM répartis à la main entre A-D, listes
déroulantes et étiquettes mélangées par le moteur.

## Conventions de mise en forme (audit du 12/09/2026)

Motif : le gras employé partout donne un rendu « généré par IA », et l'œil n'a plus
aucun repère pour distinguer ce qui compte. Trois niveaux, **jamais cumulés** :

| Forme | Sens | Dose |
|---|---|---|
| `<b>` | structure du texte : terme de programme, à sa **première** occurrence dans l'étape | 2 par paragraphe, 1 par puce, 1 par correction de QCM, **0 dans une légende de figure** |
| `<b class="cle">` | rouge — **le mot que l'élève doit pouvoir restituer** en évaluation | 1 par bloc « à retenir », 1 par puce de bilan |
| `.plustard def` | mot dont la définition s'ouvre au survol (et alimente le glossaire s'il porte `data-glossaire`) | à volonté |

Le rouge de mise en évidence (`--cle: #b3122b`) n'est **pas** le rouge des verdicts
(`--err`) : celui-là veut dire « faux », et un mot important ne doit jamais porter
cette couleur.

**Une activité se reconnaît à sa couleur avant d'être lue.** L'orange (`--activity`)
est déjà, dans ce moteur, la couleur de « tu agis » — QCM, étiquettes à poser : on la
reprend, on n'en invente pas une autre. Deux formes : `.card.activite` (+ badge
`.badge.act`) quand l'étape entière est une activité, `.activite` quand elle n'en
occupe qu'une partie.

🔴 **Une racine carrée se dessine** (règle permanente de Loïc, 31/12/2026) : crochet et barre joints, à la hauteur du
contenu. Jamais « √ » suivi d'un trait en `border-top`, jamais « √2 » nu dans une formule. Dans une page ES : `.rcn` ou
`.rcn-h` (`es-commun.css`) ; dans un rappel : `{{rac:2}}` ; dans un corrigé : `<span class="rac">2</span>` ; dans une option de
QCM : `<abbr lang="zxx">2</abbr>` ; dans la fiche PDF : un SVG, tailles écrites en ligne.

🔴 **Une fraction s'écrit en vraie fraction** (règle permanente de Loïc, 12/11/2026) : numérateur
au-dessus du dénominateur, jamais `1/8`, `N₀/2` ni `ρ = m / V` avec une barre oblique — dans le cours,
les QCM, les corrections, les questions de rappel (`{{frac:num:den}}`, `assets/js/rappels-rendu.js`).
La barre oblique ne reste que dans les unités (nSv/h, mSv/an).

**Le mot « exercice » ne s'écrit nulle part.** Il n'y a que des **activités**. Pour
une liste d'illustrations, on parle d'**exemples**, jamais de « a / b / c ».

**Chaque étape s'ouvre sur un `.transi`** : deux phrases rappelant ce qui vient d'être
fait et annonçant la suite. Il est placé en tête du `.card-body`, avant l'objectif —
c'est ce que l'élève lit en dépliant l'étape.

**La trace écrite.** En enseignement scientifique, la notion de *dossier numérique*
n'existe pas. Formulation à tenir : l'élève dépose sa fiche dans un dossier qu'il crée
sur OneDrive **s'il le souhaite**, ou la conserve comme il lui convient — avec le
conseil de passer par OneDrive.

Les trois composants (`.cle`, `.activite`, `.transi`) vivent dans le `<style>` de
chaque page ES, pas dans le CSS partagé : le SNT ne les a pas encore adoptés. Patron de
référence : `pages/1re-es-t1-c1-nucleosynthese.html`.

## Règles de l'audit de Son et musique (30/12/2026)

- **Exercice de tri** : le composant commun de `snt-activites.js`, partout. Toute la colonne se touche.
  Titre « Le grand tri ». Style « Couleurs franches » (tris et textes à trous) ; vert et rouge réservés aux réponses.
- **Graphes** : « spectre en fréquence », jamais « spectre » seul à la première mention ; axe vertical
  « amplitude » ; un repère tous les 100 Hz.
- **Harmoniques** : « de rang n », jamais « la troisième harmonique ».
- **Une question qui porte sur une figure montre la figure** dans la fenêtre de réponse (`data-focus-figures`).
- **Applications** : un cadre et un numéro par exercice (`appli`), jamais deux exercices enchaînés.
- **À retenir** : une idée par ligne, avec une figure légendée, jamais un bloc de texte.
- **Sons** : chaque bouton d'écoute à côté de son signal (`.piste`) ; ce qui joue se voit (`en-lecture`, `son-atelier.js`).
- **Rappels de l'année d'avant** : en couleur, une couleur par fiche, beaucoup de questions, dans la fiche concernée.
- **Mathématiques au-delà du programme** : repliées, « Pour aller plus loin », en fin d'étape, jamais au milieu.
- **« Niveau d'intensité sonore »**, jamais « niveau sonore ».
- 🔴 **Le « à retenir » vient après la dernière question de l'étape**, question rédigée comprise (Loïc, 31/12/2026).
- **Une question qui demande un tableau ou un schéma le garde à l'écran** : `rappel` pour les questions éclair,
  `<template data-qcm-appui="CODE">` juste après la `.qcmbox` pour un QCM, `data-focus-figures` pour une réponse rédigée.
- **« Pour aller plus loin »** : après la séance complète, sous une barre `[data-en-plus]` qui compte les sujets faits.
- **Correction d'un tri** : dire en face de chaque étiquette la grandeur touchée et le lien avec la relation du cours.
- **Séance pas encore auditée** : `data-fermee` sur la section et sur son lien de menu ; le script de retrait se place avant le moteur.
- **Glossaire de fin de chapitre** : `data-glossaire-es="commun"`, dans tous les chapitres.
- **TP** : `section.tp[data-tp]`, ouverture datée par `data-ouvre-le="AAAA-MM-JJ"`. C'est une porte,
  pas un coffre : l'énoncé reste dans le code de la page.
- **TP noté, modèle du son (31/12/2026)** : une feuille de route (à la maison, en classe, le rendu), ce qui est évalué, une fiche
  de l'élève aux noms chiffrés. Dans chaque poste : un grand titre, un dossier documentaire (documents numérotés, dix questions),
  puis des parties A, B, C titrées, avec leur lieu et leurs points. « Manipuler » à gauche (gestes expérimentaux, gestes
  numériques), « Rendre compte » à droite : les deux colonnes suivent le défilement.
- **Tout ce qui se manipule est à gauche**, jamais dans une question. Aucune aide repliée dans un TP noté.
- **Aucun chiffre entouré** : le numéro d'un poste est un carré plein (`.np`), celui d'une question aussi (`.qn`).
- **Barème** dans un seul fichier, lu par la page de l'élève et par celle du professeur ; aucune réponse attendue dans le dépôt.

Ces composants vivent dans `assets/css/es-commun.css` et `assets/js/es-commun.js` ; le TP noté dans `es-tp.css` et `es-tp.js`.

## 🚧 Chantiers ouverts de la famille
- cours-01-histoire (après S3, à partir de la frise réelle de la classe)
- cours-02-ia (fonctionnement, biais, outils, vigilances)
- pack débat IA (grille .docx prête hors dépôt ; plans de travail + cartes
  contraintes à décliner ; Digipad + Forms à créer)
- champ image dans le dépôt (dépend du serveur)
- vote des titres en classe (main levée pour l'instant)
