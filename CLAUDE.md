# Site pédagogique — contexte projet

> **Ce fichier est lu automatiquement au début de chaque session de Claude Code.**
> Il ne contient que le contexte et les renvois : les **consignes de production**
> vivent dans `_modeles/`, un fichier par type de page (voir plus bas).

---

## Qui je suis (ce qui est utile pour toi)

Loïc, professeur de physique-chimie et de SNT. Je tiens à la **qualité et à
l'originalité de mes contenus** — le réchauffé me démotive, la fierté de l'objet
est mon moteur. Je suis **non routinier** : je passe vite d'une idée à l'autre,
j'arrive préparé, je sais choisir mes combats. Ne me freine pas avec des
« priorise / tu en fais trop » génériques ; réserve les alertes aux **vrais
pièges concrets** (RGPD, dette technique, sécurité).

## Règle de collaboration (importante)

Sur tout ce qui touche le **fond pédagogique** (choix des notions, formulations,
progression, accroches), **ma vision est souveraine**. Ton rôle : échafaudage —
chercher, structurer, coder, encoder, proposer une V1 dans mon ton, assurer la
cohérence. Jamais concepteur à ma place. Quand tu proposes du contenu de cours,
signale-le comme une proposition à valider.

Contenu partagé avec des collègues : **on refait la forme, jamais le fond**
(compatibilité avec leur progression et leurs fichiers OneDrive).

**Commence toujours par proposer un plan court avant de modifier des fichiers,
et travaillons point par point.**

🔴 **RÈGLE — la doc décrit l'état courant, jamais l'historique.** Quand une
décision change, on **réécrit** le passage concerné ; on n'empile pas un
« ⚠ Mise à jour du … » au-dessus du texte devenu faux. La décision part datée
dans `_suivi/DECISIONS.md`, le récit dans `_suivi/JOURNAL.md`. Motif : l'audit du
23/07/2026 a trouvé six contradictions dans les fichiers de référence, dont cinq
dans un seul paragraphe — de quoi produire une session entière de travail faux.

🔴 **RÈGLE ABSOLUE — rien n'est évalué qui n'ait été présenté avant.** Tout ce
qu'un exercice, un QCM ou une étiquette demande de reconnaître (un mot, un
objet, un connecteur, un symbole) a été **montré dans le cours en amont** — en
image quand on le reconnaît à l'œil. Avant de poser une évaluation, relire ce
qui la précède. Motif : 04/10/2026, le PS/2 et le symbole DEEE évalués en t0
3.3 sans avoir été montrés.

🔴 **Aucune bonne réponse devinable à sa place** (QCM, listes, étiquettes) —
détail : `CONSIGNES-sequence-SNT.md` §15.5.

La **validation** est un acte explicite de ma part (« oui, ce cours me convient,
je peux l'utiliser l'an prochain »), jamais présumée. La mise en ligne n'est pas
un jalon : tout est / sera en ligne.

---

## Les deux familles de pages (ne jamais les mélanger)

Le dépôt héberge **deux gabarits distincts**, chacun avec ses consignes :

| | **Chapitres physique-chimie** | **Séquences SNT** |
|---|---|---|
| 📘 **Consignes** | **`_modeles/CONSIGNES-chapitre-PC.md`** | **`_modeles/CONSIGNES-sequence-SNT.md`** |
| Exemple | `pages/2nde-pc-t1-c3-constitution-atome.html` | `pages/2nde-snt-t2-le-web.html` |
| Structure | thème → chapitre → sections | séquence → séance → étape → champ |
| Style | `assets/css/chapitre-commun.css?v=N` | CSS inline dans la page |
| Déblocage | code de déblocage (`AT0MES`…) | verrouillage progressif + mode enseignant |
| Persistance | `localStorage` | **base Supabase** ; en local, le jeton de session et rien d'autre |
| Maturité | rodé (14 chapitres ébauchés) | phase 1, **8 séquences amorcées** (t0-t7 ; Web/Internet/Intro en V0, les autres partielles) |

Deux autres familles vivent à côté, avec leurs propres consignes : les **outils
transversaux de physique-chimie** (`_modeles/CONSIGNES-outil-PC.md` — hors
progression, ouverts toute l'année, sur le moteur SNT) et l'**enseignement
scientifique** (`_modeles/CONSIGNES-sequence-ES.md`) — dont les **six chapitres de
1re**, portés sur le moteur SNT le 06/09/2026 (`pages/1re-es-tN-cN-…html`), qui
suivent la grammaire séquence → séance → étape → champ **sans être branchés en
base** : leur état et ce qui reste à décider vivent dans
`_suivi/es1-verification.md`.

**Avant de produire ou de modifier une page, ouvre la consigne correspondante.**
Elles sont autonomes : chacune rappelle son périmètre et ce qui ne se transpose
pas à l'autre famille.

🔴 **SNT — règle du référentiel vivant** : la séquence d'introduction
(`pages/2nde-snt-t0-systemes-informatises.html`) est à la fois le cours
« Systèmes informatisés » et le tutoriel du dispositif. **Toute nouvelle idée
de fonctionnement du cours se présente explicitement là en premier** ; les
autres séquences n'en portent que des rappels discrets. Détail :
`CONSIGNES-sequence-SNT.md` §8.

🔴 **SNT — entrelacer l'essentiel et le « plus »** : une séquence n'oppose pas un bloc
socle massif à un bloc d'approfondissement ; elle **entrelace** notions
**essentielles/évaluables** et activités **« pour aller plus loin »**, chaque
élément étant clairement **marqué par son statut**. L'essentiel est toujours
**identifié et verrouillé** (ex. modèle TCP/IP, distinction moteur de
recherche / navigateur) ; le « plus » reste explicitement **facultatif, jamais
un substitut** à l'essentiel. La **passerelle vers la spé NSI** relève de ce
« plus » : **facultative et NON évaluée**, un simple **repérage de notions**
(tableau structuré → base de données, algorithme de tri, capteur piloté par du
code), pas un cours — elle peut vivre en **bonus dépliable** et ne pas figurer
sur la fiche élève téléchargeable.

🔴 **SNT — données structurées, notion transversale** : ne pas la cantonner à une
séquence isolée du thème 4. **Avant de coder une nouvelle séquence ou d'en retoucher une**,
vérifier si une **activité ponctuelle** sur les données structurées y a sa
place — en particulier autour de la **prise en main M365/OneDrive dans
l'introduction (t0)**, où les élèves stockent et partagent leurs cours.

Ces deux principes sont de **nouveaux fonctionnements du cours** : conformément à
la règle du référentiel vivant ci-dessus, ils se présentent **d'abord dans la
séquence d'introduction (t0)**, où un **tuto reste à rédiger** pour chacun. À
détailler dans `CONSIGNES-sequence-SNT.md`.

## Règles techniques communes (valent pour les deux)

- **RGPD dès la conception** : aucune collecte cachée, aucune donnée sensible,
  données minimales. **Polices auto-hébergées** (`assets/css/fonts.css`) —
  jamais de `fonts.googleapis.com` ni d'autre CDN qui exposerait l'IP des élèves.
- Pas de framework, pas de build : HTML/CSS/JS vanilla, lisible et modifiable.
- Ressources externes chargées par lien (CodeBetter…).
- 🔴 **Vidéos : lues chez YouTube pour l'instant** (15/11/2026), lecteur
  nocookie chargé **au clic seulement**, **crédits de la chaîne sous chaque
  vidéo**. La page porte `<video data-video="<clé>" data-yt="<id>">` ; le
  moteur (`VIDEOS_PAR_YOUTUBE` dans `sequence-snt.js`) en fait un lecteur
  YouTube. Les MP4 du OneDrive du lycée (`bdd/schema/041`, `prof/videos.html`)
  restent en base mais **ne se lisent pas sans compte Microsoft** (mesuré le
  15/11 : 25 liens sur 25 refusés) ; Loïc ne veut pas de liens « toute
  personne ». ⏳ **L'hébergement des vidéos est à régler avec le service
  informatique du lycée** (YouTube y est bloqué) — passer `VIDEOS_PAR_YOUTUBE`
  à `false` rebranchera OneDrive ou son remplaçant. Patron :
  `CONSIGNES-sequence-SNT.md` §5 · liste : `_suivi/videos-a-telecharger.md`.
- 🔴 **Pas d'illustration figurative dessinée de mémoire.** Un schéma SVG maison
  est légitime quand il représente une **structure** : axes, flèches, graphes,
  montages, arbres de décision, schémas de principe — là, le tracé est le
  contenu. Il ne l'est pas pour un **objet du monde** : silhouette, appareil,
  animal, pictogramme réglementaire, matériel de laboratoire. Ces dessins-là
  sortent faux ou laids, et un pictogramme faux est une erreur de cours.
- 🔴 À la place : poser un **cadre de réservation** (`.reserve`) aux dimensions
  finales, portant le nom de fichier attendu, une phrase décrivant ce qu'il faut
  y voir, et la contrainte de format. Loïc récupère l'image ; l'intégration se
  réduit alors à remplacer une balise. Patron de référence :
  `pages/2nde-pc-o3-securite-laboratoire.html`.
- 🔴 Les **symboles CLP** ne se dessinent pas : le sprite vectorisé depuis les
  pictogrammes officiels fait référence, et se recopie tel quel d'un fichier à
  l'autre. Il annule la règle antérieure « symboles CLP toujours dessinés
  maison », qui avait produit neuf formes inventées.
- Responsive (**cible iPad**), focus clavier visible, `prefers-reduced-motion`
  respecté.
- Livraison en **archive delta** (jamais le site complet) + mise à jour de
  `_suivi/`.
- 🔴 **`assets/css/chapitre-commun.css` est versionné** : incrémenter le `?v=N`
  dès qu'une modification change le rendu, sinon les navigateurs des élèves
  servent l'ancienne feuille depuis leur cache (voir `_suivi/ETAT-PROJET.md`).

---

## Où est quoi

| Fichier | Rôle |
|---|---|
| `_modeles/CONSIGNES-V1-integrale-PC.md` | 🆕 **Récupérer un chapitre PC sans perte** depuis son PPTX/PDF : figures, légendes, exercices, corrections. Le passage obligé de tout chapitre. Remplace l'ancien « régime A » |
| `_modeles/CONSIGNES-chapitre-PC.md` | Raffiner un chapitre de physique-chimie une fois sa V1 en ligne |
| `_modeles/CONSIGNES-fiche-eleve-PC.md` | 🆕 **Concevoir la fiche élève** d'un chapitre PC — la feuille A4 distribuée en classe, qui *fait écrire* le cours. Sa chaîne vit dans `_outils/fiches/` : `python fiche_<code>.py` régénère, `node exporter-fiches.mjs` exporte |
| `_modeles/CONSIGNES-diaporama-PC.md` | 🆕 **Concevoir le diaporama de projection** d'un chapitre PC — support de classe, sans corrections, animé au clic. Référence : **T1-C2**. La chaîne vit dans `_outils/diaporamas/` : un diaporama se régénère en relançant un script |
| `_modeles/CONSIGNES-sequence-SNT.md` | Produire une séquence SNT |
| `_modeles/CONSIGNES-outil-PC.md` | 🆕 **Produire un outil transversal de PC** — méthode que tous les chapitres mobilisent, hors progression. Moteur SNT, fiche A4 **complétée**, corrigés **en ligne** |
| `_modeles/CONSIGNES-sequence-ES.md` | 🚧 Séquences ens. scientifique Term (frise, IA — 3ᵉ famille) |
| `_modeles/gabarit-chapitre.html` · `gabarit-fiche.html` | Gabarits **PC uniquement** (le SNT n'a pas de gabarit : on décline la séquence du Web) |
| `MANIFESTE.md` | 🆕 **Index d'entrée** : quelle tâche → quel fichier → quel coût de lecture. À lire en premier |
| `_suivi/ETAT-PROJET.md` | Où on en est · ce qui bloque · prochaine action. **Réécrit** à chaque session, jamais empilé |
| `_suivi/DECISIONS.md` | 🆕 Registre des décisions, datées, avec leur statut (en vigueur / remplacée / en attente) |
| `_suivi/JOURNAL.md` | 🆕 Historique en ajout seul. Pas relu par défaut |
| `_suivi/chapitres.md` | Tableau de bord **par chapitre / par séquence**, avec les jalons |
| `_suivi/IDEES.md` | Réservoir d'idées à trier |
| `_suivi/o7-o8-a-revoir.md` | 🆕 **Le fichier à ouvrir pour reprendre les outils 7 et 8** — quatre décisions à trancher, 3 figures et 8 captures à produire, 17 procédures de calculatrice à confirmer, et ce qu’il ne faut **pas** rouvrir |
| `verifier.mjs` | 🆕 `node verifier.mjs` rejoue la checklist · `--bilan` sort un digest compact du dépôt · `--qcm` liste les biais de longueur des QCM. **Repère au 19/09/2026 : exactement 19 problèmes** — les 18 liens `cfa/outil-*` vers des fiches à imprimer pas encore écrites, **plus** un indice de niveau 1 qui livre la réponse dans `term-es-t2-c2` (2 cas, à reprendre). Tout autre écart est une régression. 🆕 Sort aussi, en vigilance, les **contenus hors d'atteinte depuis l'accueil** : ce que les élèves et les collègues ne voient pas |
| `exporter-fiches.mjs` | 🆕 `node exporter-fiches.mjs` régénère les **fiches PDF de 2nde PC** depuis `fiches/*.html` vers `assets/pdf/pc/fiches/`, et contrôle chaque export à la mesure (A4 `209,9×297,0 mm`, une `.feuille` = une page, polices incorporées). **Le HTML est la source, le PDF un export** — jamais l'inverse |
| `_suivi/BDD-cadrage.md` | 🆕 Volet base de données : architecture, décisions, modèle de données, jalons |
| `bdd/README.md` | 🆕 Discipline des fichiers de schéma SQL + avertissement `supabase/migrations/` |

## Arborescence — une place par partie (rangement du 18/07)

Chaque partie du projet porte son nom ; **rien ne se dépose à la racine** (elle a
été purgée de ses doublons). Où va quoi :

| Partie | Pages | Assets externes |
|---|---|---|
| **Physique-chimie** | `pages/2nde-pc-tX-cY-…html` | `assets/img/pc/2nde-pc-tX-cY/` · `assets/pdf/` · `audio/2nde-pc-tX-cY-intro.m4a` · fiche **source** dans `fiches/`, **PDF distribué** dans `assets/pdf/pc/fiches/` 🆕 · **suivi de consultation** pour l'élève connecté : `progression.js` + `assets/js/suivi-pc.js` en fin de body, `data-suivi="pc-tX-cY"` (voir `CONSIGNES-chapitre-PC.md`) |
| **Outils transversaux PC** 🆕 | `pages/2nde-pc-oN-…html` (8 écrits, **5 ouverts** au hub : O6-O8 en relecture) | `assets/css/sequence-snt.css` + `assets/js/sequence-snt.js` (moteur partagé) · fiche A4 **complétée** : source `fiches/fiche-2nde-oN-…html`, **PDF** `assets/pdf/pc/fiches/` 🆕 · SVG inline |
| **SNT** | `pages/2nde-snt-tN-…html` | `assets/css/sequence-snt.css?v=N` + `assets/js/sequence-snt.js` (moteur partagé) · `assets/img/snt/<slug>/` pour les photos · SVG et CSS de contenu **inline** |
| **Cahier de vacances** | `cahier/…html` | `assets/img/cahier/` · `assets/pdf/cahier/` |
| **Diaporamas de projection PC** 🆕 | *(pas de page)* | `assets/pptx/pc/diaporama-2nde-<code>.pptx`. **Tous se régénèrent** (`_outils/diaporamas/diapo_<code>.py`) : `t1c1`, `t1c2`, `t1c3`, `t1c4`, `t2c1` (25/11/2026, QR Diapason), `t3c1` (porté sur la chaîne actuelle le 13/11/2026, célérités corrigées). 🔴 Aucune page n'y renvoie : c'est un support de projection, pas un document d'élève — mais le dépôt étant public, le fichier reste accessible par son URL. Consignes : `_modeles/CONSIGNES-diaporama-PC.md` |
| **Outillage** 🆕 | *(pas de page)* | `_outils/fiches/` **le générateur des fiches élève PC** — `gabarit_fiche.py` (commun aux 14 fiches, 🔴 ne pas y résoudre un problème de chapitre) + `fiche_<code>.py` + `paginer.py`/`paginer.mjs` (la découpe en pages, calculée à la mesure) + `mesurer_pages.py` · 🆕 `_outils/diaporamas/` **le générateur des diaporamas de projection** — `extraire_figures.mjs` + `gabarit_diapo.py` + `diapo_<code>.py` + `animer.py` + `controler.py` (échoue si un ✎ ou un Kahoot de la page manque) + `mesurer_cadres.ps1` + `apercu_pptx.ps1` (export PNG par PowerPoint, et test de validité) · `_outils/tests/` scripts de contrôle, à lancer depuis la racine |
| **Livret CFA** 🆕 | `cfa/index.html` · `cfa/outil-NN-…html` (17 outils) | `_modeles/gabarit-outil-CFA.html` · fiches à imprimer dans `fiches/cfa/` (**2 écrites sur 17** — les liens manquants forment le repère de 18 problèmes de `verifier.mjs`) · corrigés dans `_corriges-cfa/` · **client partagé** `assets/js/progression.js` |
| **Enseignement scientifique 1re** 🆕 | `pages/1re-es-tN-cN-…html` (6 chapitres, 18 séances) | `assets/css/sequence-snt.css` + `assets/js/sequence-snt.js` (moteur partagé) · `assets/img/es/1re-es-tN-cN/` · **branché en base** (13/09) : `data-sequence="es1-tN-cN"`, réponses rédigées en réponses personnelles — voir `_suivi/es1-verification.md` · 🔴 **ouverts aux élèves : la nucléosynthèse, la radioactivité, les cristaux (13/11) et son et musique (31/12, séance 1 et TP noté)** ; son à coder et forme de la Terre restent masqués (repère `MASQUÉ-ES1`) : **dès qu'on retravaille l'ES 1re, proposer de démasquer les autres chapitres** (§0bis) · fiches de séance **rétablies** le 03/10 (V1 à auditer) · **séances sans verrou** (`<body data-seances="ouvertes">`, comme la terminale) |
| **Enseignement scientifique Terminale** 🆕 | `pages/term-es-t2-cN-…html` (2 chapitres, 5 séances, portés le 12/09) · 🆕 `pages/term-es-t3-c5-frise-ia.html` (la frise de l'IA, temps 1 en ligne le 19/11 ; tirage `bdd/schema/049`, sujets `assets/js/frise-ia-sujets.js`, écran `prof/frise-ia.html`, ouverture à date `data-ouvre-le` — décision EST-FRISE-01 ; 🆕 **aussi chez un collègue** (T2, T5, 13/12) : ses dates en base (`061`, « ? » tant qu'il ne les a pas fixées), passages `data-dc` réécrits hors des classes de Loïc, guide `prof/guide-es-terminale.html`) · `pages/term-es-s01-frise.html` (l'ancienne frise, masquée) | `assets/css/sequence-snt.css` + `assets/js/sequence-snt.js` (moteur partagé) · `assets/img/es/term-es-t2-cN/` · **branché en base** comme la 1re (`est-tN-cN`) · 🔴 le hub n'affiche que les chapitres traités, les autres sont **en commentaire** — voir `_suivi/es-term-verification.md` |
| **Coque / accueil / niveaux** | `index.html` (racine) · `pages/2nde-physique-chimie.html`, `pages/…-scientifique.html`, `pages/terminale-…` · `pages/auteur.html` (bio, Quizéo, YouTube, Kahoot) | `assets/fonts/`, `assets/css/`, `gravures/` · `assets/img/auteur/` (🔴 images tierces **copiées** ici, jamais chargées depuis YouTube/Kahoot/Quizéo) |
| **Outils pédagogiques** 🆕 | `outils/padago/` — **Padago**, les pads à serrures : `index.html` (autrices), `pad.html` (élèves, sans compte), `aide.html` | `outils/padago/` (CSS, JS, `vendor/`, `img/`, `pads/`) · base : `bdd/schema/030`, fichiers des autrices `043` (10 Mo, 300 Mo par compte, jamais de vidéo) · 🔴 l'élève n'écrit **rien** en base : tout reste sur sa tablette · compte d'autrice par **code d'invitation** (jamais écrit dans le dépôt) |
| **EMC seconde** 🆕 | `emc/index.html` (élève, entrée par **carte éphémère**) · Labyrinthe : `prof/emc.html`, `prof/emc-projection.html` · jeu de rôle : `prof/emc-accueil.html` · restitution : `prof/emc-restitution.html` · `prof/emc-cartes.html` (planche) · `prof/emc-contenus.html` · espace `emc` du tableau de bord | `assets/js/emc-*.js`, `assets/js/prof-emc*.js`, `assets/css/emc.css` · `assets/js/vendor/` (Konva, supabase-js, QR) · papier et mémos : `fiches/emc/` → `assets/pdf/emc/` (tous listés dans l’onglet EMC) · base : `bdd/schema/031` à `037`, `039`, `040`, `042` · fonction Edge `supabase/functions/emc-cartes` · guide : `prof/guide-emc.html` · 🔴 **aucun nom en base** (feuille papier), la carte a **sa propre session** (`emc.session`, jamais `snt.session`), aide jamais projetée, enquête sans identité, notes du jeu de rôle jamais hors de l'iPad · état : `_suivi/AUDIT-EMC.md` |
| **Base de données** 🆕 | *(pas de page)* | `bdd/schema/NNN-….sql` (schéma, numéroté, rejouable) · `bdd/README.md` · `supabase/migrations/` (horodaté par la CLI, **contenu recopié de `bdd/schema/`**) · client partagé `assets/js/progression.js` |
| **Tableau de bord enseignant** 🆕 | `prof/index.html` · `prof/guide-prise-en-main.html` · `prof/guide-dispositif.html` | `assets/js/prof-api.js` · `assets/js/prof-gestion.js` (élèves et onglets masqués, demandes de suppression, ✉️ messages à Loïc, onglet Gestion — `bdd/schema/038`) · `assets/js/prof-nouveautes.js` (la fenêtre ✨) · PDF des guides dans `assets/pdf/prof/`, régénérés par `node exporter-guides.mjs` |

🔴 **Trois assets sont PARTAGÉS entre plusieurs parties.** Les toucher déborde du
périmètre où l'on croit travailler, et impose d'incrémenter le `?v=N` **partout
où ils sont chargés** — sinon les navigateurs des élèves servent l'ancienne
version depuis leur cache :

| Asset | Chargé par | À incrémenter dans |
|---|---|---|
| `assets/js/progression.js` | SNT (4 pages + hub), **livret CFA (18 pages)**, **ES (8 pages)**, **outils PC (8)**, **chapitres PC (14)** + `gabarit-outil-CFA.html` et `gabarit-outil-PC.html` | **59 fichiers** au 03/10/2026 |
| `assets/js/sequence-snt.js` · `assets/css/sequence-snt.css` | les séquences SNT, le hub `2nde-snt.html`, **les 8 outils transversaux de PC**, **les 6 chapitres d'ES de 1re** et **les 2 de terminale** | **23 fichiers** pour le JS, **24** pour la feuille (le hub ne charge que celle-ci), au 03/10/2026 (contrôlé par `verifier.mjs`, bloquant : toute page qui reste sur l'ancienne version le fait échouer) |
| `assets/css/chapitre-commun.css` | les 14 chapitres PC **et** `_modeles/gabarit-chapitre.html` | **15 fichiers** — les 2 pages d'ES de terminale en sont sorties le 12/09 |

Autrement dit : **une modification du client de progression faite pour le SNT
touche le livret CFA**, et réciproquement. Ce n'est pas un défaut de rangement,
c'est un choix — une seule copie du client Supabase à maintenir — mais il doit
être annoncé dans toute livraison qui y touche.

🔴 **Ce qui est prêt doit arriver aux collègues — sans que Loïc ait à y penser.**
Depuis le 17/09/2026, deux collègues enseignent avec ce site (enseignement
scientifique de 1re, AP de physique-chimie). Un contenu qui devient utilisable en
classe ne s'arrête donc plus à « Loïc s'en sert » : **dans la même livraison**, on
rétablit son lien sur le hub, on met à jour le **guide de la matière** et sa date
de révision, on régénère le PDF, et **on propose à Loïc le mot à envoyer** aux
collègues concernées. Le critère est le sien : *« quand c'est gérable pour un
cours et que je vais l'utiliser, elles doivent l'avoir »* — pas besoin d'attendre
la perfection.

Le rappel est **mécanique**, parce que Loïc dit lui-même qu'il oubliera :
`node verifier.mjs` liste, en points de vigilance, les **contenus écrits mais hors
d'atteinte depuis l'accueil** (parcours réel des liens, commentaires retirés).
Cette liste **est** celle de ce que les collègues ne voient pas. La parcourir fait
partie de toute session qui touche un cours partagé — et **le dire à Loïc** quand
l'un d'eux est devenu utilisable.

🔴 **Toute évolution qui touche les collègues s'accompagne d'une fenêtre
« ✨ Nouveautés »** (consigne du 11/11/2026), que Claude **propose d'office** :
une édition en tête de `assets/js/prof-nouveautes.js` — peu de mots, un petit
visuel par point, les espaces concernés. Elle s'affiche une fois à chaque
enseignant concerné, à sa connexion. Même règle pour Leitner
(`Appli_Leitner/src/js/90-gestion.js`) et Résonance (`Tutorat/nouveautes.js`).

🔴 **Le tableau de bord se livre avec ses guides** — un par public :
`prof/guide-prise-en-main.html` (SNT), `prof/guide-es.html` (ens. scientifique
de 1re), `prof/guide-es-terminale.html` (ens. scientifique de terminale : la
frise de l'IA), `prof/guide-ap.html` (AP de physique-chimie), `prof/guide-emc.html`
(EMC) et `prof/guide-dispositif.html` (Loïc, avec la technique). 🔴 **Un guide par
matière, jamais par personne** : une collègue qui a deux de ces cours reçoit
deux guides et lit ce qu'elle veut. Les guides de matière **se recouvrent
volontairement** : chacun se lit et s'envoie seul, donc une modification d'un
écran commun — connexion, table des noms, suivi, code élèves — se reporte dans
chacun d'eux. Toute modification qui change un écran, un onglet, un
bouton ou un message **se répercute dans le ou les guides concernés au sein de la
même livraison**, leur date de révision est remise à jour, et
`node exporter-guides.mjs` régénère les PDF. Motif : un guide faux envoie
chercher le problème au mauvais endroit — il coûte plus cher que pas de guide du
tout.

🔴 **Grec et symboles mathématiques** (θ ρ λ Δ ≈ √ ∝, indices) : servis par des
faces Noto déclarées dans `assets/css/fonts.css` sous les noms des six familles,
limitées par `unicode-range` (13/11/2026). Les écrire tels quels ; ne jamais
ajouter une face sans `unicode-range` avant celles du site.

🔴 **`assets/fonts/IBMPlexSans-*.woff2` sont inutilisables** — mesuré au
navigateur le 04/09/2026 : **5 glyphes sur 69**, sur les quatre faces (400, 400i,
500, 600). Tout texte qui demande cette famille tombe en Segoe UI, ou en **Times
New Roman** là où aucun repli n'est déclaré. Les cinq autres familles sont
saines. En attendant de vraies polices, intercaler `'Inter'` juste après
`'IBM Plex Sans'` dans la pile : Inter est auto-hébergée, complète et du même
genre, et Plex Sans reprendra la main d'elle-même une fois réparée. **Fait dans
`assets/css/sequence-snt.css`** (22/09/2026 — séquences SNT, outils PC, ES) ;
restent `prof/index.html` et 3 fiches.

🔴 **`_a-deposer/` — dossier tampon, hors Git.** Loïc y dépose les sources brutes
d'un chantier, dans un **sous-dossier par chantier** (`es1/`, `tp/`, `ds/`…). Rien de
ce qui s'y trouve ne part sur GitHub Pages. Contrepartie : **toute session qui
l'utilise rend un tri en fin de session** — une ligne par fichier, avec exactement
l'un de ces trois verdicts : **UTILISÉ — intégré** (tout ce qui compte est repris ;
dire *où*, sinon Loïc ne peut pas supprimer en confiance) · **UTILISÉ — à conserver**
(source non régénérable ; proposer le chemin cible dans `assets/` ou `_suivi/`) ·
**NON UTILISÉ** (avec la raison : hors périmètre, doublon, illisible, pas encore
traité). **Le dossier doit être vide entre deux chantiers.** Modèle de tri :
`_suivi/es1-verification.md` §8.
Deux choses n'ont pas à y être déposées : les **fichiers vidéo** — Claude ne peut pas
les regarder, et une vidéo pèse lourd dans un dépôt public ; il lui faut le **titre,
la durée et l'URL** dans un fichier texte. Et les fichiers **déjà présents dans le
dépôt**.
💡 Un **diaporama exporté en PDF perd ses liens hypertexte mais garde ses QR codes**,
et ceux-ci se décodent : c'est ainsi que les 24 URL du chantier ES1 ont été
retrouvées. Réflexe à avoir avant de déclarer un lien perdu.

Détail des conventions de nommage (3 formes de slug par chapitre PC) :
`_modeles/CONSIGNES-chapitre-PC.md` §0. Un nouveau contenu se range **toujours**
dans le dossier de sa partie, jamais ailleurs.
