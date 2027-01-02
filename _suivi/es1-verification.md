# Enseignement scientifique 1re — fichier de vérification

> **Livrable du chantier ES1 du 06/09/2026.** C'est **ce fichier** qui se travaille :
> chaque ligne dit **un endroit précis** et **une action précise**.
> Brief d'origine : `BRIEF-CLAUDE-CODE-ES1-sequences.md`.
> Contexte et règles : `CLAUDE.md` · conventions techniques :
> `_modeles/CONSIGNES-sequence-SNT.md`.
>
> **Rien n'est validé.** Tout ce qui est écrit ici est une proposition ; la
> validation est un acte explicite de Loïc.

---

## 0bis. 🔴 Masqué aux élèves — à rétablir dès qu'on retravaille l'ES 1re

**Ouverts aux élèves : la nucléosynthèse, la radioactivité, les cristaux, et son et musique** (radioactivité ouverte le 04/10/2026 ; cristaux ouverts le 13/11/2026, validés par Loïc après les deux audits du 12/11 — l'ancienne fiche `1re-pc-cristaux.html` n'est plus liée, ES-14 ; son et musique ouvert le 31/12/2026, séances 1 et 2, TP au 22/01, séance « Réviser » fermée : §13.9 et §13.10).
Rien n'est supprimé ; ce qui reste masqué porte le repère **`MASQUÉ-ES1`**
(`grep -rn MASQUÉ-ES1 pages/`). Les **fiches de séance sont rétablies depuis le
03/10/2026** (V1 à auditer) ; la séance 3 de la nucléosynthèse, de révision, n'en a
pas (`<section data-fiche="non">`).

| Quoi | Où | Pour rétablir |
|---|---|---|
| Liens des 2 autres chapitres (son à coder, forme de la Terre) | `pages/1re-enseignement-scientifique.html` | décommenter chaque lien, retirer la ligne « Séquence interactive 🚧 » posée à sa place, et mettre à jour le décompte de la porte d'accueil (`index.html`) |

Les pages restent **accessibles par leur URL** (dépôt public) : le masquage retire les
chemins, pas les fichiers.

Indépendamment du masquage (01/10/2026) : **aucune séance ne se verrouille**
(`<body data-seances="ouvertes">` sur les six pages) ; la séance 1 de la
nucléosynthèse a un bouton **« Remplir avec la correction »** dans les étapes 1.3
(trous, légendes, titres) et 1.4 (six choix), QCM exclus ; les légendes des graphiques d'abondance (1.3) sont enregistrées
(`es-t1c1-abondances/legende-N`). Le démasquage a été tenté puis annulé le même jour
à la demande de Loïc : il relit d'abord chapitres et fiches.

---

## 0. Ce qui a été fait, en une page

**Les six chapitres du périmètre sont portés, aucun n'est laissé à moitié.**
18 séances, exactement le total prévu par le brief.

| # | Chapitre | Page | Séances | Source |
|---|---|---|---|---|
| C1 | La nucléosynthèse (+ tutoriel du dispositif) | `pages/1re-es-t1-c1-nucleosynthese.html` | 2 | PDF de cours |
| C2 | La radioactivité | `pages/1re-es-t1-c2-radioactivite.html` | 4 | 5 exports Quizéo |
| C3 | Les cristaux | `pages/1re-es-t1-c3-cristaux.html` | 3 | PDF + correction |
| C1 | Son et musique | `pages/1re-es-t2-c1-son-et-musique.html` | 3 | dossier d'activités + activité octave |
| C2 | Le son, une information à coder | `pages/1re-es-t2-c2-son-a-coder.html` | 3 | PDF + correction |
| C1 | La forme de la Terre | `pages/1re-es-t3-c1-forme-terre.html` | 3 | PDF + correction |

**Trois surprises**, dans l'ordre d'importance :

1. 🎉 **Le TP tournant sur le son n'était pas absent.** Le brief §2bis annonçait le
   sous-thème 4.1 comme *« le seul endroit du chantier où il faut produire un cours
   entier »*. Le dossier était bien déposé, sous un nom qui ne le disait pas :
   `[Dossier] [Correction] Thème 2 - Chapitre 1.pdf` — un dossier d'activités
   complet avec corrigés (TP acoustique musicale, résonance, corde de Melde,
   colonne d'air, exercices). **Le chapitre « Son et musique » est donc un portage
   comme les cinq autres**, et il est plus fourni que prévu. Ce qui reste
   réellement à écrire tient en trois notions, listées au §6 de ce fichier.
2. 🎉 **Les vidéos ont été retrouvées, sans les fichiers.** Les diaporamas ne
   contiennent pas de lien hypertexte, mais des **QR codes**. Ils ont été décodés :
   **24 adresses récupérées**, dont les **trois épisodes de « L'origine des éléments
   chimiques »** que le brief croyait perdus. Les `.mp4` déposés n'ont donc plus lieu
   d'être dans le dépôt.
3. ⚠ **Sept erreurs de source ont été trouvées et corrigées** — chiffres faux,
   légendes inversées, exposants perdus. Elles sont toutes listées, une par une, au
   §7. Certaines faussent un calcul, il faut les reprendre dans les PDF d'origine.

---

## 1. Récapitulatif chiffré

| | C1 nucléo. | C2 radio. | C3 cristaux | C1 son&musique | C2 son à coder | C1 forme Terre | **Total** |
|---|---|---|---|---|---|---|---|
| **Séances** | 2 | 4 | 4 | 3 | 3 | 3 | **19** |
| Étapes | 11 | 22 | 12 | 9 | 12 | 10 | **76** |
| dont à valider | 9 | 20 | 10 | 8 | 11 | 9 | **67** |
| **QCM** | 5 | 7 | 6 | 1 | 4 | 3 | **26** |
| dont questions | 17 | 28 | 43 | 4 | 14 | 11 | **117** |
| Blocs de texte à trous | 4 | 5 | 5 | 9 | 11 | 11 | **45** |
| dont champs à remplir | 16 | 18 | 16 | 41 | 44 | 38 | **173** |
| Réponses rédigées | 6 | 16 | 14 | 12 | 8 | 5 | **61** |
| Dépôts de copie d'écran | 0 | 0 | 0 | 2 | 0 | 0 | **2** |
| Réflexions perso (non notées) | 1 | 1 | 1 | 1 | 1 | 1 | **6** |
| Étiquettes à poser | 0 | 1 | 0 | 0 | 0 | 0 | **1** |
| **Cadres `.proposition`** | 8 | 9 | 6 | 4 | 6 | 7 | **40** |
| **Cadres de réservation** | 0 | 1 | 0 | 1 | 3 | 5 | **10** |
| Notes de chantier | 5 | 7 | 4 | 3 | 1 | 1 | **21** |
| Vidéos en façade | 7 | 11 | 7 | 6 | 0 | 0 | **31** |
| Images intégrées | 14 | 15 | 35 | 13 | 12 | 18 | **107** |
| Entrées de glossaire | 14 | 17 | 12 | 15 | 14 | 13 | **85** |

**Poids** : 525 ko de HTML pour les six pages · 81 images pour 3,9 Mo
(toutes optimisées : largeur ≤ 1 400 px, JPEG progressif, ≤ 230 ko chacune).

---

## 2. Les décisions attendues de toi, par ordre de blocage

### 🔴 Bloquantes — sans elles, une étape ne peut pas tourner en classe

| # | Où | Décision |
|---|---|---|
| **ES-01** | `t1-c3` | ✅ **Réglé le 12/11/2026** : les quatre figures manquantes sont recréées par `_outils/es/mailles.py` (paramètre a, maille CC du fer cotée) et en SVG dans la page (faces CS et CFC). |
| **ES-02** | `t1-c2` étape 4.1 | **La courbe de l'exercice 1 de la radioactivité.** L'énoncé demande de lire une demi-vie sur un modèle GeoGebra hébergé sur le **S3 de Quizéo** — qui disparaîtra avec le compte. À **rapatrier tant qu'il existe** : soit le `.ggb`, soit (plus simple) une image de la courbe. Sans ça, l'exercice n'a pas d'énoncé. |
| **ES-03** | `t2-c1` étape 1.3 | **Trois notions du programme 4.1 ne sont nulle part** : production/propagation du son, **célérité** (340 m·s⁻¹), **niveau sonore** en dB. Elles sont **déjà écrites** dans le chapitre de seconde `T3-C1`. Les rehausser et les insérer ici, ou les considérer acquises de seconde ? Rien n'a été recopié. |
| **ES-04** | `t2-c1` étape 2.2 | **Le graphique L = f(√m) de la corde de Melde** (avec sa courbe de tendance) est dans la correction mais vectoriel : non extractible. C'est lui qui porte toute la démonstration de la question 4. Copie d'écran du tableur. |
| **ES-05** | `t2-c2` étape 1.3 | **L'image 5 du cours** (deux échantillonnages du même signal, à deux fréquences différentes). C'est la figure qui fait comprendre le paragraphe sur la fidélité. |
| **ES-06** | `t3-c1` étape 3.3 | **Le schéma de la distance à l'horizon** (triangle rectangle O / A / B). Sans lui, le théorème de Pythagore de l'exercice arrive sans raison. |

### 🟠 Importantes — droits, ressources à tester, arbitrages pédagogiques

| # | Où | Décision |
|---|---|---|
| **ES-07** | `t1-c2` étape 4.3 | ⚖️ **Infographie AFP** (« Le cycle de la radioactivité »). Le dépôt est public. Remplacement, autorisation, ou renvoi par lien ? Même dossier que les treize photographies de T1-C3. |
| **ES-08** | `t2-c1` étapes 1.3, 2.2 · `t2-c2` | ⚖️ **Quatre documents sont des extraits de manuel** (spectres diapason/guitare, spectre mystère, documents 5 et 6 sur la corde vibrante). Même question. |
| **ES-09** | toutes les pages | ⚖️ **Provenance des 81 images**. Toutes viennent de tes PDF ; aucune n'a de source établie au-delà de « repris du cours de M. Van Hoorde ». Les légendes le disent honnêtement. À établir avant publication large — c'est le même chantier que `_suivi/t1c3-releve.md` §2. |
| **ES-10** | `t1-c2` étapes 1.4, 2.3 · `t2-c1` 2.2 | 🔍 **Trois ressources à tester depuis un poste du lycée** : PhET (CheerpJ, lourd), la carte **REMon** du JRC, l'animation **corde de Melde** de l'université de Nantes (ancienne). Comme cela avait été fait pour CodeBetter. |
| **ES-11** | `t1-c1` 1.4 · `t1-c3` 1.1 · `t2-c1` 2.1 | 🔍 **Les 24 liens vidéo viennent des QR codes**, décodés automatiquement. Les **adresses sont sûres**, mais **le contenu n'a pas été vérifié** — ni titre, ni durée. Un coup d'œil suffit à confirmer que ce sont les bonnes. |
| **ES-12** | `t1-c1` étape 2.2 | ⚖️ **Cycle CNO, triple α et diagramme H-R** ont été **déplacés en bonus** (facultatifs, non évalués) : ils dépassent le socle du programme. À remonter dans le cours si tu les traites en classe. |
| **ES-13** | `t1-c1` étape 1.1 | ✅ **Tutoriel repassé au présent** le 13/09 (proposition à relire) : « Elles partent à ton professeur, qui les lit et les reprend en classe » — « te répondra » était faux, les réponses d'ES ne reçoivent pas de retour dans la page. La puce « Ta trace » dit désormais que le travail se retrouve une fois connecté ; l'ancienne, sur la fiche, est masquée (§0bis). |
| **ES-14** | `t1-c3` | 📌 `pages/1re-pc-cristaux.html` **n'a pas été touché** et reste accessible par son URL. Le hub pointe vers la nouvelle page, et garde un second lien « Ancienne fiche de cours ». **À supprimer une fois la séquence validée.** |

### 🟡 À trancher quand tu passeras dessus

| # | Où | Décision |
|---|---|---|
| **ES-15** | `t1-c1` étape 2.4 | Deux cases du tableau « quelle nucléosynthèse ? » sont **discutables** : l'hélium (primordiale *et* stellaire) et l'hydrogène (aucune, au sens strict). Garder les pièges, ou retirer les deux lignes ? |
| **ES-16** | `t1-c2` étape 4.3 | Le raisonnement « 5 % » de Tchernobyl tombe **entre deux demi-vies** : on retient la première qui passe sous le seuil (5 demi-vies, 3,1 %). Un calcul exact par l'exponentielle serait hors programme. |
| **ES-17** | `t3-c1` étape 1.3 | Le **schéma corrigé** de l'exercice 2 (Belgrade/Corfou) est **caché derrière l'envoi** de la réponse. Le sortir du bloc de révélation si tu préfères le laisser visible. |
| **ES-18** | `t3-c1` étape 2.3 | L'**exercice 3 de triangulation est long** (7 applications de la loi des sinus, chaque résultat servant au suivant). Il est découpé en **4 blocs validants** pour qu'un élève bloqué ne perde pas tout. Donner les valeurs intermédiaires au tableau ? |
| **ES-19** | `t3-c1` étape 3.2 | La question « **placer trois villes sur la carte** » est passée en réponse rédigée. Le composant d'étiquettes du moteur la rendrait cliquable — c'est un travail de relevé de coordonnées sur l'image, pas encore fait. |
| **ES-20** | `t2-c2` étape 2.3 | L'écoute comparée « **Et si on écoutait ?** » (16 / 32 / 64 / 128 / 256 kbps) demande des **extraits sonores** : un même extrait exporté à cinq débits, à déposer dans `assets/`. |
| **ES-21** | `t1-c1` étape 1.3 | Les **trois graphiques d'abondance** se légendent en **saisie libre** (repères numérotés sur l'image, élément + pourcentage) **sans correction ni enregistrement** : seul le titre, en menu déroulant, se corrige. Si les légendes doivent un jour se corriger, les positions des 13 repères sont mesurées et prêtes. |
| **ES-22** | toutes | 📌 **Volume horaire** : 18 séances de 1 h 30 pour six chapitres. Le brief posait 2 + 4 + 3 + 3 + 3 + 3 ; c'est ce qui a été produit. Aucun débordement à signaler. |

---

## 3. Chapitre par chapitre

### C1 — La nucléosynthèse · `1re-es-t1-c1-nucleosynthese.html`

**Ce qui est en ligne** — 3 séances · 14 étapes (9 à valider) · 7 QCM (54 questions) ·
6 textes à trous · 3 légendes libres · 4 réponses rédigées · 6 choix fusion/fission ·
1 tri des noyaux · 7 vidéos en façade · 17 figures · 18 entrées de glossaire · panneau
« Classification ». Détail des deux audits : §11 et §12.

- **S1 — Les éléments chimiques et leurs abondances** : 1.1 comment ce cours va
  fonctionner (tutoriel + QCM de prérequis) · 1.2 qu'est-ce qu'un élément chimique ·
  1.3 activité, abondances · 1.4 fusion ou fission + bilan de séance · 1.5 bonus.
- **S2 — Les trois nucléosynthèses** : 2.1 primordiale · 2.2 stellaire · 2.3
  explosive · 2.4 activité « quelle nucléosynthèse ? » + bilan du chapitre · 2.5 d'où
  viennent les atomes de ton corps · 2.6 bonus.
- **S3 — Réviser** : 3.1 les « à retenir » rassemblés · 3.2 vidéos et Kahoot · 3.3
  QCM bilan.

**Cadres de réservation d'image** — aucun. Les huit QR codes du diaporama ont été
décodés : plus rien ne manque côté ressources.

**Cadres `.proposition`**

| Étape | Type | Ce qui est proposé |
|---|---|---|
| 1.1 | Programme | **Toute l'étape est ajoutée** : le tutoriel du dispositif, entrelacé au cours plutôt qu'en séance « mode d'emploi ». |
| 1.3 | Difficulté | L'exercice de légende des graphiques passe **du papier à la réponse rédigée** — voir ES-21. |
| 1.4 | Programme | **Les « à retenir » sont écrits**, pas repris : le PDF est un diaporama de projection, il n'en contient aucun. À relire de près. |
| 2.1 | Difficulté | Définition ajoutée pour **spallation**, mot employé sans être expliqué et hors programme. |
| 2.2 | Difficulté | **Cycle CNO, triple α, diagramme H-R déplacés en bonus** — voir ES-12. |
| 2.4 | Difficulté | Les deux cases discutables du tableau (hélium, hydrogène) — voir ES-15. |
| 2.5 | Programme | **Correction d'une erreur de source** : l'oxygène était écrit Z = 6 au lieu de 8 — voir §7. |
| 2.5 | Difficulté | Le diagramme H-R est **en anglais**. Version française disponible sur Wikimedia. |

**QCM écrits par Claude** — 5 QCM, 17 questions. Notions couvertes : définition de
l'élément chimique et rôle de Z · nombre d'éléments naturels · éléments artificiels
(Z > 92) · fenêtre et température de la nucléosynthèse primordiale · noyaux qu'elle
produit · ce qu'une étoile fabrique en séquence principale · le rôle de la masse
stellaire · la limite du nickel/fer · l'accélération des fusions successives ·
pourquoi la fusion s'arrête au fer · l'origine des éléments plus lourds · la capture
neutronique · distinguer fusion, fission et désintégration · quelles réactions ont
lieu dans une étoile.

**Contenu repris tel quel de Loïc** (rien à relire) : les définitions de l'élément
chimique et du numéro atomique · les données d'abondance des trois milieux · les
trois définitions de nucléosynthèse · les caractéristiques par masse stellaire ·
les définitions de fusion et fission · les six réactions de l'exercice 3 (à un Z près,
voir §7) · les énoncés des trois exercices · les treize images.

**Ce qui bloque** — rien de bloquant. Les `.mp4` du dossier de dépôt peuvent partir
(les URL sont en place). Restent ES-09 (provenance des images reprises du cours : les
mentions « cours de M. Van Hoorde » ont été retirées de la page, **la question reste
ouverte ici**), ES-12, ES-15.

**Cadres enseignant — retirés de la page le 13/11/2026** (demande de Loïc : les élèves
n'ont pas à voir ce qui ne s'adresse qu'à l'enseignant). Texte des cadres, tel quel :

| Étape | Cadre |
|---|---|
| en-tête | 📌 État de cette page Seul chapitre d'ES 1re ouvert aux élèves. Progression enregistrée en base pour l'élève connecté. Séances toutes ouvertes , bouton « Remplir avec la correction » en 1.3 et 1.4. Fiches des séances 1 et 2 rétablies (V1 du 03/10, à auditer) ; pas de fiche pour la séance 3. Les cadres violets sont des propositions de Claude. Relevé complet dans _suivi/es1-verification.md . |
| 1.1 | ⬖ Proposition — Programme Toute cette étape est ajoutée : elle ne vient pas du PDF de cours. Elle joue pour l'enseignement scientifique le rôle de la séquence d'introduction du SNT. Le choix de l' entrelacer au chapitre 1 plutôt que d'en faire une séance « mode d'emploi » suit la règle du dépôt : personne ne lit un mode d'emploi. |
| 1.2 | 📌 Décision attendue — le tableau refait Le tableau est désormais tracé, pas photographié : il est net à toutes les tailles, lisible au lecteur d'écran, et le même tracé sert en séance 2 pour les provenances. Trois écarts volontaires avec l'image du cours : le technétium et le prométhium ne sont plus encadrés en rouge (on les trouve dans la nature à l'état de traces — c'est ce qu'implique le comptage « 94 naturels ») ; l'oganesson n'est plus colorié en gaz (son état n'a pas de sens, il vit une milliseconde) ; et les quatre éléments du corps humain sont marqués. L'image d'origine reste dans assets/img/es/1re-es-t1-c1/ si tu préfères revenir en arrière. |
| 1.2 | ⬖ Proposition — Programme Les trois équations du plutonium et le paragraphe sur les accélérateurs ne viennent pas du PDF de cours : ils répondent à la question « peut-on aller au-delà de 92 ? ». Le détail des désintégrations β⁻ dépasse le programme d'ES — il est ici lisible sans être exigible : on voit le numéro atomique monter de 92 à 94, c'est tout ce qui compte. À réduire à la seule première équation si tu le trouves lourd. |
| 1.3 | 🔍 Positions des repères — mesurées, pas estimées Les treize repères numérotés sont placés d'après une mesure des images : milieu angulaire de chaque secteur, sommet de chaque barre. Si tu remplaces une image, il faut reprendre les pourcentages left et top — ils ne suivront pas tout seuls. Les légendes saisies ne sont pas corrigées sur place — le bouton « Remplir avec la correction » les donne — mais elles sont enregistrées avec l'étape (clé es-t1c1-abondances/legende-N ) et reviennent à la reconnexion. |
| 1.4 | ⬖ Proposition — Programme Deux corrections d'écriture ont été faites sur les réactions du cours source, où le numéro atomique était erroné : réaction 2, l'oxygène était écrit avec Z = 6 — il vaut 8 (et la conservation de la charge l'impose : 7 + 1 = 8) ; même vérification faite sur les cinq autres : elles sont justes. À confirmer avant de rediffuser le PDF d'origine, qui porte encore l'erreur. |
| 1.4 | ⬖ Proposition — Programme Le PDF de cours ne comporte pas de « à retenir » rédigé — c'est un diaporama de projection. Les bilans de ce chapitre sont donc écrits à partir de son contenu, et non repris. Ils sont à relire de près. |
| 2.1 | 🔍 Lien récupéré par QR code — à vérifier d'un coup d'œil Les fichiers .mp4 des trois épisodes sont déposés dans _a-deposer/es1/ , mais une vidéo ne s'intègre pas par son fichier : il faut une adresse en ligne . Elle a été retrouvée en décodant les QR codes des diapositives du PDF de cours (page 4 pour l'épisode 1, page 5 pour le 2, page 7 pour le 3). Les adresses sont donc sûres, mais le contenu exact n'a pas pu être vérifié : un coup d'œil suffira à confirmer que ce sont bien les bons épisodes. Les .mp4 peuvent alors sortir du dossier de dépôt — ils pèseraient lourd dans un dépôt public, pour rien. |
| 2.1 | 🔍 Une entrée corrigée au passage Le schéma du cours source fait entrer un neutron dans la réaction qui forme le béryllium 7. C'est impossible : 4 + 1 ne fait pas 7. C'est un noyau d' hélium 3 qui s'ajoute à l'hélium 4 (³He + ⁴He → ⁷Be + γ). Le neutron, lui, intervient bien à l'étape suivante : ⁷Be + n → ⁷Li + p. Le tracé ci-dessus est corrigé ; le PDF d'origine porte encore l'erreur . |
| 3.1 | ⬖ Proposition — Programme Ces cinq encadrés ne contiennent rien qui ne soit ailleurs dans le chapitre : ce sont les mêmes textes, rassemblés. C'est voulu — une fiche de révision qui introduit du neuf est une fiche qu'on ne peut pas réviser. Si tu modifies un « à retenir » du cours, pense à reporter ici. |
| 3.2 | 🔍 Lien à vérifier Ce lien Kahoot est celui de l' édition (create.kahoot.it), tel qu'il figure dans le QR code du cours : il mène à la copie du quiz, pas à une partie. Pour la classe, c'est l'enseignant qui lance la partie et distribue le code. |

---

### C2 — La radioactivité · `1re-es-t1-c2-radioactivite.html`

**V1 refondue le 04/10/2026 sur l'audit de Loïc.** Le relevé de l'audit, point par
point, est dans `_suivi/t1c2-audit-loic-2026-10-04.md` ; les décisions, dans
`DECISIONS.md` (04/10). Rien n'est validé ; la page reste masquée.

- **S1 — Les désintégrations** : 1.1 première idée + QCM diagnostique (sans enjeu) ·
  1.2 un noyau instable (vidéo + QCM d'écoute, cascade U-238 lue père/fils) ·
  1.3 les radioactivités α, β⁻, β⁺ (trois équations, QCM à image) · 1.4 quand ?
  (PhET, bilan en fenêtre, reprise de la définition) · 1.5 plus loin.
- **S2 — L'exposition** : 2.1 naturelle/artificielle (vidéo + QCM d'écoute,
  infographie des origines à poser si Loïc la trouve — plus de cadre de réservation depuis l'ouverture) · 2.2 pénétration (bilan en fenêtre) ·
  2.3 Poitiers (REMon, aide repliée, repères des balises ASNR) · 2.4 ExPop (vidéo
  + QCM d'écoute) · 2.5 santé, QCM de 2.3 à 2.5, reprise de la définition · 2.6 plus
  loin (mesure-radioactivite.fr, sites autour de Poitiers).
- **S3 — Décroissance et demi-vie** : 3.1 **les dés** (écran `prof/decroissance.html`) ·
  3.2 la loi · 3.3 λ · 3.4 la demi-vie · 3.5 N₀ ne change rien (bilan en fenêtre,
  reprise de la définition) · 3.6 le radium · 3.7 plus loin.
- **S4 — S'exercer** : inchangée, sauf la reprise de la définition retirée du bilan.
  4.4 tout le chapitre en sept cartes (patron de la terminale t2-c1) · 4.5 grand
  QCM de vingt questions, puis le Kahoot.

**Droits à vérifier avant une diffusion large** (plus d'encart dans la page, décision du 04/10) :
l'infographie **AFP** de Tchernobyl (4.3) ; les deux infographies **AFCN** (1.3 et 2.4, source
UNSCEAR) ; les images reprises du cours sans provenance établie (ES-09).
**Ce qui bloque encore** : ES-02 levé le 04/10 (courbe tracée dans la page, américium 241, à confirmer),
l'infographie des origines (facultative, sans cadre dans la page), les MP4 sur OneDrive (dix téléchargés,
celui de 2.1 à prendre à la main). Le lien EDF/Cattenom n'est pas repris.

**À confirmer par Loïc** : deux choix de l'activité des dés (chacun à son rythme,
non-connecté hors courbe ; les dés sont physiques, lanceur animé en secours) ; 7,1 mSv/an au lieu de 4,5 ; γ « souvent »
et non « toujours » ; les QCM écrits par Claude (diagnostic, écoute, 1.3, 2.3-2.5).

**Cadres enseignant — retirés de la page le 13/11/2026** (demande de Loïc : les élèves
n'ont pas à voir ce qui ne s'adresse qu'à l'enseignant). Texte des cadres, tel quel :

| Étape | Cadre |
|---|---|
| en-tête | 📌 Décision attendue — état de cette page V1 refondue après ton audit du 04/10/2026 (relevé : _suivi/t1c2-audit-loic-2026-10-04.md ). La page est branchée en base depuis le 13/09 et ouverte aux élèves depuis le 04/10. Tout ce que tu vois en cadre violet est une proposition de Claude, à garder, corriger ou retirer. Les vidéos sont encore servies par YouTube : les MP4 sont téléchargés dans Téléchargements\es1-t1c2-videos , à déposer sur le OneDrive du lycée. |
| 1.1 | ⬖ Proposition — Programme Ta demande du 04/10 : un QCM diagnostique à côté de la question rédigée. Sept questions : la composition du noyau et son écriture conventionnelle (seconde), les isotopes et la fusion (nucléosynthèse), la radioactivité au quotidien, et un premier contact avec les rayonnements. Aucune demi-vie. Les corrections annoncent la suite sans la livrer. Il est posé data-facultatif : sans enjeu, il ne valide rien et ne s'enregistre pas — à changer si tu veux en voir les résultats au tableau de bord. |
| 1.2 | ⬖ Proposition — QCM d'écoute Écrit à partir de la transcription de la vidéo ( _transcriptions/1re-es-t1-c2/ , hors Git). Chaque question renvoie au moment de la vidéo qui y répond. |
| 1.3 | ⬖ Proposition — Programme Ta demande du 04/10 : passer par les équations de transformation nucléaire, β⁺ compris. Trois exemples choisis pour servir plus loin : le radium 226 (vidéo et QCM de l'étape), le carbone 14 (datation, séance 3) et le fluor 18 (imagerie médicale, séance 2). L'image d'origine des deux radioactivités est retirée de l'étape, comme demandé ; celle du radium passe dans le QCM. ⚠ Le programme d'ES précise qu' aucune connaissance n'est exigible sur les différents types de radioactivité . Les équations restent donc en support (○), et le QCM ne demande que de lire une équation, pas de la connaître. ⚠ Le cours source disait que le rayonnement γ est « toujours émis ». C'est inexact : le carbone 14 ou le strontium 90, par exemple, n'en émettent pas. Écrit ici « souvent » — à confirmer. |
| 1.4 | 🔍 Ressource à tester depuis un poste du lycée PhET tourne ici avec CheerpJ : c'est lourd, et le filtrage du lycée peut le bloquer. Tu as confirmé le 04/10 qu'elle fonctionne très bien. Repli possible : l'animation d'ensciences.fr de la séance 3. |
| 1.4 | ⬖ Proposition — Programme Ton audit : séparer l'imprévisible pour un noyau (séance 1) de la prévision pour une population (plus tard). Le texte à trous ne parle donc plus de « prévisible pour un grand nombre », ni le « à retenir ». Il s'ouvre en fenêtre, cours masqué . |
| 2.1 | ⬖ Proposition — Image Le schéma des effluents d'une installation nucléaire (IRSN), que tu trouvais moins dans le thème, est passé dans le pour aller plus loin de la séance (2.6). L'infographie des origines que tu cherchais pourra se poser ici : le cadre de réservation est retiré depuis l'ouverture aux élèves. |
| 2.3 | 🔍 Ressource à tester depuis un poste du lycée Carte du JRC , le Centre commun de recherche de la Commission européenne. Ouverture confirmée par Loïc le 04/10. Deux points relevés par la recherche : l'accès passe par une page de consentement avec un CAPTCHA, et ses données ne sont pas réutilisables sans accord. Repli : la balise de Poitiers sur mesure-radioactivite.fr (station ASNR, depuis 2012). |
| 2.4 | ⬖ Proposition — Chiffre mis à jour Ton cours disait 4,5 mSv/an (bilan IRSN de 2021). L'ASNR a publié le 28/09/2026 un nouveau bilan, EXPOP 2020-2024 : 7,1 mSv/an — radon 3,9 (55 %), imagerie médicale 1,6 (23 %), alimentation 0,65, sol 0,62, cosmique 0,31. La hausse ne vient pas d'une exposition plus forte, mais d'un nouveau coefficient de dose du radon . Le chiffre est remplacé dans tout le chapitre (QCM compris) — à confirmer. Certaines pages de l'ASNR et ExPop affichent peut-être encore l'ancien. Sources : annonce de l'ASNR · données ouvertes . Dans la Vienne, le radon pèse 4,5 mSv/an en moyenne (Haute-Vienne : 11). Poitiers est en zone 1 du potentiel radon, mais Ligugé et Smarves, toutes proches, sont en zone 3. |
| 2.5 | ⬖ Proposition — QCM Ton audit : un QCM qui vérifie les étapes 2.3, 2.4 et 2.5 d'un coup. Les quatre questions d'origine sont gardées, trois sont ajoutées en tête (conversion, moyenne française, principales sources). |
| 2.6 | ⬖ Proposition — Recherche du 04/10 Ionisos n'a aucun site en Nouvelle-Aquitaine : le plus proche est Pouzauges (Vendée). Aucune ancienne mine d'uranium dans la Vienne ni en Charente. L'usine de La Rochelle (Solvay, ex-Rhodia) garde des résidus contenant du thorium (inventaire Andra). Le chemin de clics exact du mode guidé n'a pas été vérifié ; à tester sur iPad. Le site charge des polices chez Google : sans conséquence pour la consultation, à savoir au regard de ta règle RGPD. |
| 2.6 | ⚖️ Lien à vérifier Le cours source renvoyait aussi vers un rapport EDF sur la centrale de Cattenom (PDF, 2015). Lien non repris ici : l'URL d'origine pointait vers un chemin daté qui bouge souvent. |
| 3.1 | ⬖ Proposition — Activité (ta demande du 04/10) Ta version papier, portée dans la page : 10 noyaux par élève par défaut (de 5 à 100 au choix, avant le premier lancer), de vrais dés , un 1 = désintégration, et l'élève marque lui-même ses noyaux. La page ne vérifie rien : elle tient le compte et l'envoie. Pour qui manque de dés, un lanceur animé s'ouvre par le bouton 🎲 Dés, au-dessus du glossaire. Choix restant à confirmer : chaque élève avance à son rythme (le tableau de bord additionne par numéro de lancer) ; un élève non connecté joue, mais ne compte pas dans la courbe. La courbe de la classe se projette depuis prof/decroissance.html (lien dans le tableau de bord, espace ES 1re). |
| 3.2 | ⬖ Proposition — Programme La légende de cette image, dans le cours Quizéo, disait « les noyaux stables sont en jaune et noir ». C'est l'inverse : c'est bien le nombre des noyaux jaune et noir qui décroît sous la courbe. Légende corrigée — à confirmer. |
| 3.3 | ⬖ Proposition — Encart Ta demande : expliquer ce qu'est la fonction exponentielle, que la plupart des élèves n'ont pas vue. Elle est au programme de la spécialité mathématiques de première — à vérifier dans le BO si tu veux préciser le moment de l'année. |
| 3.4 | 🎬 Pas de QCM d'écoute ici Cette vidéo n'a pas de voix : c'est une animation commentée par écrit. Ses sous-titres automatiques sont du texte inventé. Un QCM d'écoute demanderait de la regarder et de relever ce qui s'affiche à l'écran. |
| 3.5 | ⬖ Proposition — Difficulté L'énoncé d'origine indiquait « N₀ = 1001 » — valeur ambiguë (100 ou 1000). Écrit ici 1000 . À confirmer. |
| 3.6 | ⬖ Proposition — Programme Question de lecture de courbe ajoutée : le cours source présentait l'exemple sans exercice. Elle prépare le raisonnement de Tchernobyl, en séance 4. |
| 4.1 | ⬖ Proposition — La courbe Le modèle GeoGebra hébergé chez Quizéo est remplacé par une courbe tracée dans la page , avec un point A qu'on déplace : ni compte GeoGebra, ni installation, ni site tiers (un cadre GeoGebra intégré enverrait l'adresse IP des élèves à GeoGebra dès le chargement). Le noyau choisi est l' américium 241 (t 1/2 = 432 ans), loin de ses voisins du tableau : 30 et 1 600 ans. N₀ = 8 000 noyaux. Change-le si l'énoncé d'origine en visait un autre. |
| 4.3 | ⬖ Proposition — Difficulté L'énoncé source ne fixe pas l'année de l'accident ; elle est rappelée ici ( 1986 ) pour que la question ait une réponse. Le raisonnement « 5 % » tombe entre deux demi-vies : on retient la première qui passe sous le seuil (5 demi-vies, 3,1 %). La vidéo du Mercantour, elle, annonce la disparition des « derniers atomes » vers 2286 (dix demi-vies) : un écart qui peut se discuter en classe. |
| 4.4 | ⬖ Proposition — Révision Les encarts de rappel que tu avais en tête sont ceux de la terminale (« Deux siècles d'énergie électrique », bilan 3.1). Repris ici en sept cartes, tirées des « à retenir » du chapitre. |
| 4.5 | ⬖ Proposition — Méga-QCM Ta demande du 04/10 : un méga-QCM une fois tous les QCM construits. Vingt questions reprises ou resserrées depuis les QCM des séances 1 à 3, plus une sur les dés. Les QCM d'écoute n'y sont pas : ils portent sur les vidéos, pas sur le cours. |
| 4.5 | 🔍 Lien à vérifier Le lien Kahoot est celui de l' édition (create.kahoot.it) repris du cours source : il mène à la copie du quiz, pas à une partie. C'est l'enseignant qui lance la partie et distribue le code. |

### C3 — Les cristaux · `1re-es-t1-c3-cristaux.html`

**Repris le 12/11/2026 après deux audits de Loïc**, ouvert aux élèves le 13/11. Le 13/11 aussi :
Figures 3, 6 et 12 en 3D, Figure 1 en zoom arrière, vidéos de 4.3 et indices de Z (troisième retour de Loïc).
3 séances + 1 de révision · 12 étapes (10 à valider, 2 « plus loin ») · 6 QCM
(43 questions) · 4 associations · 5 textes à trous · 14 réponses rédigées + 1
réflexion perso · 16 figures numérotées · animation d'ouverture.

- **S1 — Cristal et maille** : 1.1 vidéo Bobroff, **Figure 1 animée en trois
  échelles** (microscopique : la vraie structure du quartz α en 3D, vue dans l'axe
  puis de côté ; mésoscopique : des milliers de mailles, les faces apparaissent ;
  macroscopique : le cristal de la vidéo, atteint par un **zoom arrière continu**
  de ×7 millions, barre d'échelle des nm aux cm), définitions, **Figure 3 en 3D**
  (photo + structure à tourner, pour le diamant et le graphite), **solide amorphe** (demande
  du 12/11), QCM avec les deux pyrites · 1.2 Figure 4 avec ses **loupes** (cercle +
  traits vers l'image suivante, tracés par script), tableau CS/CC/CFC en « à
  retenir », **Figure 6 en 3D** (les six mailles tournent ensemble), association de
  mémoire (PNG fixes), cours caché · 1.3 bonus MinUSc, réflexion
  perso au format habituel.
- **S2 — La multiplicité** : 2.1 tableau des contributions en colonnes (une par
  position), exemple du fer · 2.2 exemple CS, puis la CFC en **trois réponses
  rédigées** (« attendu en évaluation »), QCM de 10 questions · 2.3 bonus : les
  mailles non cubiques, **Figure 12 animée** (couches A, B, A, puis la maille).
- **S3 — Compacité et masse volumique** : formules en **MathML** (vraies fractions,
  parenthèses à la bonne taille), rayon noté R partout · 3.1 exemple CS pas à pas
  avec la maille CS en 3D, QCM de 9 questions · 3.2 maille CFC en 3D, face cotée
  (R, 2R, R le long de la diagonale), **rappel de Pythagore**, quatre questions
  guidées ; le « à retenir » porte **la méthode en quatre temps** et la discussion,
  plus le 74 % · 3.3 masse volumique du fer en **trois questions qui se suivent**,
  chacune affiche son résultat une fois envoyée ; confrontation au réel ; bilan.
- **S4 — Réviser** (`data-fiche="non"`) : par séance, une liste de **savoir-faire à
  refaire sans le cours** et un cadre où l'écrire (CRI-4d/e/f), puis vérification
  sur les étapes · applications numériques **sans étapes** (cuivre, polonium, et un
  défi inverse : l'aluminium) · vidéos en grille (affiches en 16/9 et titres
  alignés par la page : l'affiche du moteur fait 315 px de haut) · QCM. **La liste de vidéos de
  Loïc reste à y ajouter.**

**Les figures** — toutes les figures géométriques (mailles éclatées et compactes,
réseau, contributions, paramètre a, maille CC cotée, hexagonale) et les planches
`fiche-fig*.png` des fiches sortent de `_outils/es/mailles.py` : **relancer le
script, ne jamais les retoucher**. Les photos (or, pyrite, fer, granite, quartz,
réseau et maille du quartz) sont détourées de leurs légendes pixelisées
(`t1c3-photo-*`, `t1c3-quartz-*`). Les faces CS et CFC (Figures 14 et 15) et le
triangle de Pythagore sont en SVG dans la page. **Figures 3, 6 et 12 en 3D** :
`assets/js/cristaux-3d.js`, lancer de rayons WebGL 2 qui reprend exactement
`mailles.py` (mêmes sphères, coupes, lumière, couleurs) ; un seul contexte WebGL
pour la page ; le PNG reste en repli (pas de WebGL 2, fiche, impression). Les
exercices, la fiche et la banque de rappels gardent les **PNG fixes** (décision du
13/11). Photos de la Figure 3 découpées de l'ancienne planche
(`t1c3-photo-diamant.jpg`, `t1c3-photo-graphite.jpg`) : petite définition, à
remplacer par de meilleures. Code couleur de position partout :
sommet bleu · face vert · arête violet · centre orange. Les anciennes images
`t1c3-*.jpg` remplacées ne sont plus utilisées : à supprimer à la validation.

**Formules** — dans la page, MathML. Dans les options de QCM, le moteur n'accepte
pas de balisage mathématique : **les seules fractions encore obliques de la page**
(½ ¼ ⅛) sont dans six options de QCM et dans les indices des textes à trous (affichés
en texte brut). Les rendre empilées demande de toucher `sequence-snt.js`. Partout
ailleurs, fraction empilée (`.frac` ou MathML). Indices : un `<sub>` dans une boîte
`display:flex` (les `.dc` des décomptes) perd sa descente, d'où l'enveloppe `<span>`. Dans les fiches, **jamais de MathML** :
le PDF est photographié par html2canvas, qui n'en dessine pas les barres de
fraction ; les `.frac` des gabarits reçoivent leur style par un script de la page.

**Fiches de séance** — dessinées à la main (`<template data-fiche-fixe>` dans
chaque séance) : S1 2 pages · S2 2 · S3 2, mesurées le 12/11/2026. Les réponses
rédigées s'y placent dans leurs cadres (`data-fiche-travail`).

**Mode enseignant** : tous les « à retenir » et toutes les corrections s'y
affichent (règle CSS dans la page). Le moteur, lui, laisse le bouton du bilan
désactivé même en mode enseignant — bug à corriger dans `sequence-snt.js` hors
d'un chantier parallèle.

**À valider — retiré de la page le 13/11/2026** (demande de Loïc : les élèves n'ont pas à
voir les cadres destinés à l'enseignant ; la page n'a plus aucun `.proposition` ni
`.chantier`, tout ce qu'ils disaient est ici) :

| Étape | Type | Ce qui attend Loïc |
|---|---|---|
| 1.1 | Animation | Figure 1 : le cristal de J. Bobroff est du quartz (même minéral que la Figure 4), structure réelle du quartz α (Si–O = 1,61 Å). Libertés : cristal mésoscopique d'une quinzaine de mailles (un vrai en compte des millions) ; le mot « mésoscopique », hors programme, ajouté au dictionnaire ; zoom arrière continu jusqu'au cristal de ≈ 5 cm. |
| 1.1 | Programme | Solides amorphes : au programme (1.2), absents du cours source (plutôt SVT) — un « à retenir » court et une question de QCM. |
| 1.1 | Figures 3D | Figure 3 : diamant (C–C = 1,54 Å) et graphite (1,42 Å dans un feuillet, 3,35 Å entre feuillets) à tourner ; les deux phrases sous les modèles sont ajoutées au cours. Photos en petite définition, issues du diaporama : remplaçables (`t1c3-photo-diamant.jpg`, `t1c3-photo-graphite.jpg`). |
| 2.3 | Animation | Figure 12 : l'empilement A, B, A et le mot « creux » sont ajoutés au cours (le bonus ne montrait que la maille). |
| 3.1 | Programme | La question ouverte « 52 % de matière » est retirée (sa réponse est dans le cours) ; un QCM la remplace pour valider l'étape. |
| 3.2 | Programme | Le « à retenir » porte la méthode, la discussion et les 74 % ; la phrase sur l'empilement le plus compact et la liste des métaux CFC ne sont pas dans le cours source ; quatre questions guidées remplacent le texte à trous (seule la dernière affiche la valeur attendue). |
| 3.2 | PDF source | L'image 11 est légendée « Le rayon d'une sphère dans une maille cubique simple » (légende de l'image 10) alors qu'elle montre la CFC : à corriger si le PDF est rediffusé. La Figure 15 la remplace dans la page. |
| 3.3 | PDF source | « ρ = Z × m<sub>entité</sub> » sans a³ : ligne tronquée, la formule est rétablie dans la page ; à corriger dans le PDF. Et « m = 9,35 × 10⁻² kg » : l'exposant 10⁻²⁶ est **confirmé** par Loïc (12/11), à corriger dans le PDF. |
| 3.3 | Programme | Calcul en trois questions qui se suivent (multiplicité, volume, masse volumique), chacune affiche son résultat une fois envoyée ; confrontation à la valeur mesurée (7,87 × 10³ kg·m⁻³) ajoutée. |
| 4.3 | Vidéos | Les six vidéos du cours (QR codes), titres et durées relevés le 12/11 ; les deux « Réussir ! » rangées d'après leur numéro, sans avoir été regardées. **La liste de vidéos de Loïc reste à ajouter**, séance par séance. |
| page | Ancienne fiche | `pages/1re-pc-cristaux.html` existe toujours : à supprimer une fois la page validée (ES-14). |

---

### C1 — Son et musique · `1re-es-t2-c1-son-et-musique.html`

**Ce qui est en ligne** — 3 séances · 9 étapes (8 à valider) · 1 QCM (4 questions) ·
9 textes à trous (41 champs) · 12 réponses rédigées · **2 dépôts de copie d'écran** ·
1 réflexion perso · 6 vidéos en façade · 13 images · 15 entrées de glossaire.

- **S1 — Le son, phénomène vibratoire** : 1.1 spectre, son pur/complexe, hauteur ·
  1.2 TP Audacity (diapason, voix) · 1.3 s'exercer sur trois spectres.
- **S2 — TP tournant** : 2.1 résonance (poste 1) · 2.2 corde de Melde (poste 2) ·
  2.3 colonne d'air (poste 3).
- **S3 — Les maths et la musique** : 3.1 octave et quinte · 3.2 le loup et les
  tempéraments · 3.3 bonus.

**Cadres de réservation d'image**

| Où | Ce qu'il faut y voir | Nom de fichier attendu | Format |
|---|---|---|---|
| Étape 2.2 | Le **graphique L = f(√m)** de la corde de Melde, avec sa courbe de tendance | `t2c1-graphique-melde.png` | paysage, ≥ 800 px |

**Cadres `.proposition`**

| Étape | Type | Ce qui est proposé |
|---|---|---|
| 1.2 | Programme | Les **deux dépôts de copie d'écran** remplacent « imprimer et coller ». ⚠ Limite connue : ils **ne remontent pas encore dans la fiche de révision** (manque déjà identifié aux consignes SNT §17.2). |
| 1.3 | **Manque** | **Trois notions du 4.1 absentes** : production/propagation, célérité, niveau sonore — voir **ES-03**. |
| 2.3 | Programme | **« À retenir » ajouté** rapprochant corde et colonne d'air : le dossier traite les deux TP séparément, sans jamais dire que c'est la même mécanique. |
| 3.1 | Difficulté | **Erreur mathématique de la correction** : 3¹² ≈ 2⁹ est faux, c'est 2¹⁹ — voir §7. |

**QCM** — 1 QCM, 4 questions, écrit par Claude. Notions : lecture du premier pic ·
calcul d'une harmonique de rang 3 · les deux critères du son pur · ce que partagent
deux instruments jouant la même note (le timbre).
⚠ **C'est le chapitre le moins doté en QCM** : le dossier d'activités est très riche
en questions rédigées, et les ajouter aurait fait doublon. À compléter si tu veux
plus d'auto-correction.

**Contenu repris tel quel de Loïc** : les documents 1 à 6 (spectre, son pur/complexe,
hauteur, gamme tempérée, instruments et notes, corde vibrante) · le tableau complet
des fréquences de la gamme tempérée sur 8 octaves · l'annexe Audacity · les corrigés
des cinq questions du TP I, des trois questions de l'activité II, des questions du
TP III (dont le tableau de mesures) et du TP IV · les trois exercices du « S'exercer »
et leurs corrigés détaillés · les 18 questions de l'activité introductive sur
l'octave et **toutes leurs réponses** · les treize images.

**Ce qui bloque** — **ES-03** (les trois notions manquantes du 4.1), ES-04 (graphique
Melde), ES-08 (droits des extraits de manuel), ES-10 (animation de Nantes à tester).

---

### C2 — Le son, une information à coder · `1re-es-t2-c2-son-a-coder.html`

**Ce qui est en ligne** — 3 séances · 12 étapes (11 à valider) · 4 QCM (14 questions) ·
11 textes à trous (44 champs) · 8 réponses rédigées · 1 réflexion perso ·
12 images · 14 entrées de glossaire.

- **S1 — Du son au signal numérique** : 1.1 le son est une variation de pression ·
  1.2 la chaîne d'acquisition · 1.3 la fréquence d'échantillonnage · 1.4 rappels
  binaire + exercice 1.
- **S2 — Résolution et format CD** : 2.1 la résolution · 2.2 exercice 2
  (pèse-personne) · 2.3 le format CD · 2.4 exercice 3.
- **S3 — Stockage et compression** : 3.1 octets et exercice 4 · 3.2 taille d'un
  fichier + exercices 5 et 6 · 3.3 compression + exercice 7 · 3.4 bonus.

**Cadres de réservation d'image**

| Où | Ce qu'il faut y voir | Nom de fichier attendu | Format |
|---|---|---|---|
| Étape 1.3 | **Deux échantillonnages du même signal côte à côte**, celui de gauche à fréquence plus élevée (image 5 du cours) | `t2c2-echantillonnage-deux-frequences.png` | paysage, ≥ 800 px |
| Étape 1.4 | **2 URL** : « Introduction au langage binaire » (Educode) et « Le binaire c'est quoi ? » (codeur-pro) | — | liens externes |
| Étape 3.3 | **6 à 8 URL** : Le Point Genius (CD, MP3), Audiofanzine, Théorisons, La Belle Écoute, et les trois révisions d'Éric Menonville | — | liens externes |

**Cadres `.proposition`**

| Étape | Type | Ce qui est proposé |
|---|---|---|
| 1.1 | Programme | **Renvoi à préparer** vers le chapitre « Son et musique », qui existe désormais : le lien est posé en pied de page. |
| 1.3 | Programme | **Deux applications directes ajoutées** de f = 1/T : le cours énonce la relation sans la faire manipuler avant l'exercice 3, deux séances plus loin. |
| 2.2 | Difficulté | **Erreur de la correction** : « 16 fois plus de données » — c'est **2 fois** — voir §7. |
| 2.3 | Programme | L'écoute comparée à cinq débits demande des **extraits sonores** — voir ES-20. |
| 3.2 | Difficulté | **Énoncé ambigu réécrit** : « N = 8 o » doit se lire « 3 octets » — voir §7. |
| 3.3 | Programme | **Sigle corrigé** : FLAC = *Free* Lossless Audio Codec, pas *Fast* — voir §7. |

**QCM** — 4 QCM, 14 questions, tous écrits par Claude. Notions : analogique vs
numérique · qui numérise dans la chaîne · ce qu'est physiquement un son · 2ⁿ valeurs
sur n bits · l'effet d'un bit supplémentaire · l'octet · le coût de la fidélité ·
définition de la résolution · pourquoi l'approximation est inévitable · le passage
de 4 à 8 bits · calcul d'un taux de compression · avec perte vs sans perte · pourquoi
le MP3 coupe les aigus · les affirmations vraies sur wav / FLAC / MP3.

**Contenu repris tel quel de Loïc** : toutes les définitions (signal analogique et
numérique, échantillonnage, T_e et f_e, résolution, format CD, octets classiques et
binaires, taux de compression, compressions avec et sans perte) · la formule de
taille de fichier et ses quatre grandeurs · les **sept exercices avec leurs corrigés
intégraux** (pèse-personne, conversion A/N, octets/Mio, variables de la formule,
tailles CD et studio, taux de compression) · les remarques sur les formats ouverts
et propriétaires · les douze images.

**Ce qui bloque** — ES-05 (image 5), les 8 à 10 liens vidéo, ES-20 (extraits sonores).

---

### C1 — La forme de la Terre · `1re-es-t3-c1-forme-terre.html`

**Ce qui est en ligne** — 3 séances · 10 étapes (9 à valider) · 3 QCM (11 questions) ·
11 textes à trous (38 champs) · 5 réponses rédigées · 1 réflexion perso ·
18 images · 13 entrées de glossaire.

- **S1 — Sphéricité et Ératosthène** : 1.1 l'histoire de l'idée · 1.2 Ératosthène +
  exercice 1 · 1.3 exercice 2 (Belgrade/Corfou).
- **S2 — Triangulation et le mètre** : 2.1 250 000 unités et la naissance du mètre ·
  2.2 Delambre et Méchain · 2.3 exercice 3 (triangulation, en 4 blocs).
- **S3 — Se repérer** : 3.1 latitude et longitude · 3.2 exercice 4 (planisphère) ·
  3.3 grand cercle, R_L = R_T cos θ, exercice 5 · 3.4 bonus (tour Eiffel, Vendée Globe).

**Cadres de réservation d'image**

| Où | Ce qu'il faut y voir | Nom de fichier attendu | Format |
|---|---|---|---|
| Étape 3.3 (bonus) | Le **schéma de la distance à l'horizon** : triangle rectangle avec O (centre), A (observateur à R_T + h) et B (point de tangence) | `t3c1-distance-horizon.png` | portrait ou carré, ≥ 500 px |
| Étape 1.1 | **2 URL** : « Comment sait-on que la Terre est ronde ? » (Science4All), « Qu'est-ce que la géodésie ? » (IGN) | — | liens externes |
| Étape 2.2 | **2 URL** : « Le mètre ne fait pas 1 m », parties 1 et 2 (Scilabus) | — | liens externes |
| Étape 3.2 | **2 URL** : animation GeoGebra « Se repérer sur la Terre » (collège Jules-Verne), vidéo « 3e — Repérer un point sur une sphère » | — | liens externes |
| Étape 3.3 (bonus) | **4 à 6 URL** : NOVELCLASS (cours et E3C), LeLivreScolaire, Label Maths, et les deux « monsieur albert » | — | liens externes |

**Cadres `.proposition`**

| Étape | Type | Ce qui est proposé |
|---|---|---|
| 1.2 | Difficulté | **Coquille corrigée** : « 5000 × 150 » alors que la donnée dit 160 m/stade — voir §7. |
| 1.2 | Programme | **Mise en perspective ajoutée** : comparer le résultat d'Ératosthène à la valeur admise (40 075 km). |
| 1.3 | Difficulté | Le **schéma corrigé** de l'exercice 2 est caché derrière l'envoi — voir ES-17. |
| 2.1 | Programme | **Vérification ajoutée** : refaire le calcul 40 000 → 10 000 km → 1 m, pour que la définition du mètre cesse d'être arbitraire. |
| 2.3 | Difficulté | L'exercice de triangulation est **découpé en 4 blocs validants** — voir ES-18. |
| 3.2 | Difficulté | La question « placer les villes » passe en rédigé, et une **tolérance de quelques degrés** est ajoutée sur les lectures de carte — voir ES-19. |
| 3.3 | Difficulté | L'exercice de la tour Eiffel, **numéroté 4 comme le précédent**, est passé en bonus — voir §7. |

**QCM** — 3 QCM, 11 questions, tous écrits par Claude. Notions : ancienneté de l'idée
de sphéricité · l'observation des navires à l'horizon · l'ombre lors des éclipses ·
géoïde et aplatissement · pourquoi mesurer un méridien · le principe de la
triangulation · la durée et le trajet de l'expédition · la référence de la latitude ·
lecture de coordonnées N/S et E/O · la nature angulaire des coordonnées · la
longitude de Greenwich.

**Contenu repris tel quel de Loïc** : la frise historique de la sphéricité et ses
deux arguments · le texte sur Ératosthène et ses trois hypothèses (dont la remarque
« raisonnement chargé de théorie ») · les données et corrigés des **cinq exercices**
(circonférence, Belgrade/Corfou avec les deux méthodes de rayon, triangulation
complète avec les sept angles, coordonnées des quatre villes, arcs de parallèle
Belgrade/Bordeaux et Oslo/Saint-Pétersbourg) · les définitions de latitude et
longitude · la relation R_L = R_T cos θ · le calcul de la distance à l'horizon ·
les dix-sept images.

**Ce qui bloque** — ES-06 (schéma de l'horizon) et une dizaine de liens vidéo.

---

## 4. Ce qui a été fait techniquement

| Point | État |
|---|---|
| **Moteur** | `assets/css/sequence-snt.css?v=41` + `assets/js/sequence-snt.js?v=42`, **réutilisés tels quels**. Aucune modification, aucun composant neuf. |
| **Composant « associations »** | Le brief le donnait pour absent. **Il n'a pas fallu l'écrire** : `initEtiquettes` (touche l'étiquette, touche l'endroit) fait exactement le travail, sur l'image même de la désintégration du radium. Voir `t1-c2` étape 1.3. |
| **QCM à réponses multiples** | Le brief demandait de vérifier. **Le moteur les gère déjà** : `"r"` accepte un tableau d'index. Le QCM de l'activité 3 de Quizéo est repris à l'identique. **9 questions** en usent dans les six pages. |
| **Base de données** | ✅ **Branchée le 13/09/2026.** `progression.js` chargé, `data-sequence="es1-tN-cN"`, réponses rédigées en **réponses personnelles** (`data-reponses`), connexion sur place (`data-accueil`). Classe `1re 2` créée (`bdd/schema/018`), ouverte par le `019`. Pas de plafond d'avance ni de sommaire SNT. Suivi dans le tableau de bord, espace ES 1re. |
| **`localStorage`** | ❌ Aucun. Contrôlé par `verifier.mjs` (voir ci-dessous). |
| **RGPD** | ✅ Aucune requête externe au chargement des six pages (mesuré au navigateur). Les 31 vidéos sont en **façade « clic pour charger »**, `youtube-nocookie`. Polices auto-hébergées. |
| **Bandeau ExPop** | ✅ Posé à côté du questionnaire de l'ASNR (`t1-c2` 2.4) : l'élève n'est pas obligé de renseigner ses données et peut simuler quelqu'un d'autre. |
| **Responsive** | ✅ Aucun débordement horizontal à 1280, 820 et 390 px sur les six pages. |
| **Verrouillage progressif** | ✅ Testé au navigateur sur chaque page : séances suivantes verrouillées à l'arrivée, déverrouillées quand toutes les étapes `data-gate` de la précédente sont validées. |
| **Fiche de révision** | ✅ **Rétablie le 03/10/2026**, V1 à auditer. Nucléosynthèse : partie fixe en séances 1 et 2 (« à retenir », images du chapitre, les trois épisodes de l'Observatoire, travail de l'élève, exemples de QCM, Kahoot), 3 pages remplies chacune ; pas de fiche pour la séance 3. Les cinq autres chapitres se rabattent sur la V1 automatique (« à retenir » et images). |

### Le branchement en base — fait le 13/09/2026

Les six pages chargent `assets/js/progression.js` et portent sur `<body>`
`data-sequence="es1-tN-cN"`, `data-reponses="personnelles"` (les réponses rédigées
partent en réponses personnelles : corrigées en classe, jamais dans la file ni chez le
worker), `data-accueil="sur-place"` (le bandeau ouvre le formulaire dans la page) et
`data-renvoi-texte`. La classe 1re 2 existe en base (`bdd/schema/018`), ouverte par le
`019`. Pas de plafond d'avance ni de sommaire généré : ce sont des affaires de SNT.
Le suivi se lit au tableau de bord, espace ES 1re. Reste **ES-13** : le tutoriel du
dispositif est encore au futur.

---

## 5. `node verifier.mjs` — avant / après

| | Avant | Après |
|---|---|---|
| **Problèmes bloquants** | **18** | **18** — les mêmes : les 18 liens `cfa/outil-*` vers des fiches non écrites. **Aucune régression.** |
| Filtre `pagesSNT` | `2nde-snt-(t\d\|m\d)` | élargi à `1re-es-t\d-c\d` — les six pages ES sont désormais **couvertes par les contrôles** CDN, `localStorage`, `<div>`, marqueurs CHANTIER, indices et biais de QCM |
| Contrôle « questions-snt.js à jour » | sur `pagesSNT` | restreint à `pagesEnBase` (celles qui portent `data-sequence`) — sinon les pages ES, non branchées, faisaient clignoter **50 faux écarts** |
| Indices de niveau 1 livrant la réponse | 0 | 0 — **4 avaient été introduits**, tous corrigés |
| Biais de longueur de QCM, marqués 🔴 | 22 (toutes SNT) | 22 (toutes SNT) — **8 avaient été introduits sur les pages ES**, tous corrigés en étoffant les leurres |

⚠ **Ce qui n'a pas été touché** : les tables de `generer-seances.mjs` et
`generer-questions.mjs`. Y ajouter les pages ES produirait des entrées de séquence
pour des pages sans `data-sequence` — une incohérence en base. À faire **au
branchement**, pas avant.

---

## 6. Périmètre — ce qui n'est pas traité, et pourquoi

- **Thème 2 officiel « Le Soleil, notre source d'énergie »** (2.1 à 2.4) : hors
  périmètre, choix d'équipe. Les quatre cartes du hub sont **inchangées**.
- **1.3 la cellule vivante**, **3.2 l'histoire de l'âge de la Terre**, **4.4 entendre
  la musique** : SVT. Les deux premières cartes sont inchangées au hub ; **4.4 n'y
  figure pas** et n'a pas été ajoutée (une ligne, pour mémoire).
- **3.3 La Terre dans l'Univers** : **carte créée au hub** en `.a-venir` 🚧, aucune
  page produite — tu n'as pas encore le contenu.
- **Projet expérimental et numérique (PEN)** : hors chantier, carte inchangée.

**Deux détails de rangement**, pour mémoire :

- le sous-thème officiel **4.4 « Entendre la musique »** (SVT) **ne figure pas** dans
  le hub — ni avant, ni après ce chantier. Le brief demandait de ne pas retirer les
  cartes SVT existantes ; celle-ci n'existait pas, elle n'a pas été créée. Une ligne,
  sans insister ;
- le **brief lui-même** (`BRIEF-CLAUDE-CODE-ES1-sequences.md`) **n'est pas dans le
  dépôt** : il a été transmis directement. Son §13.1 veut qu'un document de pilotage
  vive dans `_suivi/`, puis rejoigne `_suivi/archives/livraisons/` à la clôture du
  chantier. À déposer si tu veux garder la trace de la commande à côté du présent
  fichier de vérification. La **spec compagnon**
  (`spec-es1-theme1-nucleosynthese-et-radioactivite.md`) n'a jamais été fournie et
  n'existe nulle part dans le dépôt : le chantier s'est fait sans elle.

---

## 7. Erreurs trouvées dans les documents sources

Sept erreurs, corrigées dans les pages et signalées sur place par un cadre
`.proposition`. **À reprendre dans les PDF d'origine si tu les rediffuses.**

| # | Document | L'erreur | La correction |
|---|---|---|---|
| 1 | Cristaux, exercice 3 | `m(atome de fer) = 9,35 × 10⁻² kg` — soit 93 g pour **un atome** | `9,35 × 10⁻²⁶ kg` : l'exposant a sauté. C'est la seule valeur qui redonne les 7,91 × 10³ kg·m⁻³ de ta correction |
| 2 | Cristaux, partie V | `ρ = Z × m(entité)`, **sans le dénominateur a³** | Ligne tronquée à la mise en page : ta propre correction divise bien par a³ |
| 3 | Forme de la Terre, exercice 1 | `5000 × 150 = 800 000 m` alors que la donnée annonce **1 stade = 160 m** | C'est 160 qui donne 800 000. Coquille sur le facteur |
| 4 | Son et musique, correction Q12 | `3¹² ≈ 2⁹` | **Faux d'un facteur mille** : 3¹² = 531 441 et 2⁹ = 512. L'égalité juste est `3¹² ≈ 2¹⁹` (531 441 contre 524 288) — et c'est cet écart de 1,4 % qui **est** le comma pythagoricien |
| 5 | Son à coder, correction ex. 2 | « la quantité de données à stocker est **16 fois** plus grande » (4 → 8 bits) | Elle **double**. Ce qui est multiplié par 16, c'est le nombre de **niveaux** (16 → 256) |
| 6 | Son à coder, énoncé ex. 6.2 | `N = 8 o` | À lire **3 octets** : ta correction calcule bien 3 × 8 = 24 bits |
| 7 | Nucléosynthèse, exercice 3 | L'oxygène écrit **Z = 6** dans ¹⁴N + ¹H → ¹⁵O + γ | Z = **8**, et la conservation de la charge l'impose (7 + 1 = 8). Les cinq autres réactions sont justes |

**Six divergences supplémentaires**, moins graves mais à trancher :

- **Radioactivité, image 10** : la légende dit « les noyaux **stables** sont en jaune
  et noir » — ce sont les **radioactifs** (le jaune et noir est le symbole du danger
  radioactif). Légende inversée dans la page.
- **Cristaux, image 11** : légendée « rayon dans une maille **cubique simple** », la
  même que l'image 10, alors qu'elle illustre la **CFC**. Copier-coller resté en place.
- **Nucléosynthèse, image 10** : légendée « **Explosion** de supernova », alors qu'elle
  montre une étoile intacte (supergéante rouge). Dans la page, elle est légendée comme
  une étoile avant l'effondrement, et suivie d'une photo du **rémanent de Kepler**
  (NASA/ESA, domaine public).
- **Forme de la Terre** : **deux exercices portent le numéro 4** (repérage des villes,
  puis distance à l'horizon). Le second est passé en bonus.
- **Cristaux** : le PDF est titré « **Chapitre 2** : Les édifices ordonnés » alors que
  le nom de fichier dit « Chapitre 3 - Les structures ordonnées ». Numérotation et
  titre à harmoniser.
- **Activité 1 de la radioactivité (Quizéo)** : le QCM écrit `²¹¹₉₄Po` et `²⁰⁷₉₂Pb`.
  Les numéros atomiques sont **84** et **82**. Le QCM a été reformulé en toutes lettres
  pour éviter d'avoir à trancher dans une notation.

---

## 8. Tri du dossier de dépôt — `_a-deposer/es1/`

18 fichiers déposés. **Verdict pour chacun** :

| Fichier | Verdict | Où c'est parti / pourquoi |
|---|---|---|
| `Thème 1 - Chapitre 1 - La nucléosynthèse (1).pdf` | **UTILISÉ — à conserver** | Texte et 14 images → `1re-es-t1-c1-nucleosynthese.html` + `assets/img/es/1re-es-t1-c1/`. C'est un **PPTX exporté** : les images 9/10/11 y sont vectorielles et non extractibles. Conserver le **PPTX d'origine** (pas ce PDF) → à ranger dans `assets/pptx/es/` si tu veux, sinon garder hors dépôt |
| `Thème 1 - Une longue histoire de la matière _ Chapitre 2 _ La radioactivité.pdf` | **UTILISÉ — intégré** | Cours complet (30 p.) → `1re-es-t1-c2-radioactivite.html` : les 4 « à retenir », toutes les définitions, 13 images, 11 liens. **Supprimable** |
| `Activité 1 - T1C2 La radioactivité.pdf` | **UTILISÉ — intégré** | → étape 1.4 (PhET, 2 réponses libres) et étape 1.3 (jeu d'étiquettes + QCM). **Supprimable** |
| `Activité 2 - T1C2 La radioactivité.pdf` | **UTILISÉ — intégré** | → étapes 2.3 et 2.4 (REMon, ExPop, 5 réponses libres). **Supprimable** |
| `Activité 3 - T1C2 La radioactivité.pdf` | **UTILISÉ — intégré** | → étape 3.4 (animation ensciences, texte à trous et 2 QCM repris tels quels). **Supprimable** |
| `S'exercer - T1C2 La radioactivité.pdf` | **UTILISÉ — intégré** | → séance 4 entière (3 exercices, tableau des demi-vies, infographie AFP). **Supprimable** — mais garder le lien vers le `.ggb` tant que le compte Quizéo existe (ES-02) |
| `Thème 1 - Chapitre 3 - Les structures ordonnées, les cristaux.pdf` | **NON UTILISÉ — doublon** | Identique à la version `[correction]`, aux corrigés près. Les QR codes y sont les mêmes. **Supprimable** |
| `Thème 1 - Chapitre 3 [correction] - … (1).pdf` | **UTILISÉ — à conserver** | Texte, corrigés et 9 images → `1re-es-t1-c3-cristaux.html`. **PPTX d'origine à conserver** : c'est de lui que doivent venir les 4 figures manquantes (ES-01) |
| `Thème 2 - Chapitre 2 - Le son, une information à coder.pdf` | **NON UTILISÉ — doublon** | Version sans corrigés de la suivante. **Supprimable** |
| `Thème 2 - Chapitre 2 [CORRECTION] - … .pdf` | **UTILISÉ — à conserver** | Texte, 7 corrigés et 12 images → `1re-es-t2-c2-son-a-coder.html`. **PPTX à conserver** pour l'image 5 (ES-05) |
| `Thème 3 - Chapitre 1 - La forme de la Terre.pdf` | **NON UTILISÉ — doublon** | Version sans corrigés. **Supprimable** |
| `Thème 3 - Chapitre 1 (correction) - La forme de la Terre.pdf` | **UTILISÉ — à conserver** | Texte, 5 corrigés et 17 images → `1re-es-t3-c1-forme-terre.html`. **PPTX à conserver** pour le schéma de l'horizon (ES-06) |
| `[Dossier] [Correction] Thème 2 - Chapitre 1 (1).pdf` | **UTILISÉ — à conserver** | 🎉 **Le TP tournant.** Dossier d'activités complet → `1re-es-t2-c1-son-et-musique.html`. **Le DOCX/PDF d'origine est à conserver** : c'est le document papier que les élèves remplissent en TP, et le graphique de Melde en vient (ES-04). Destination proposée : `assets/pdf/es/dossier-son-et-musique.pdf` |
| `Activité Introductive - Les mathématiques et la musique (octave).pdf` | **UTILISÉ — intégré** | 18 questions → séance 3 de « Son et musique ». **Supprimable** |
| `Activité Introductive (correction) - … (octave).pdf` | **UTILISÉ — intégré** | Les 18 réponses → révélations de la séance 3. **Supprimable** |
| `Lorigine des éléments chimiques. Episode 1 Du Big Bang à nous.mp4` | **NON UTILISÉ — à supprimer** | 🎉 L'**URL a été retrouvée** dans le QR code de la diapositive 4 et intégrée en façade. Le fichier n'a plus d'usage — et une vidéo n'a rien à faire dans un dépôt public |
| `Lorigine des éléments chimiques - Episode 2 Au coeur des étoiles.mp4` | **NON UTILISÉ — à supprimer** | Idem, QR de la diapositive 5 |
| `Lorigine des éléments chimiques. Episode 3 Des étoiles à la Terre (1).mp4` | **NON UTILISÉ — à supprimer** | Idem, QR de la diapositive 7 |

**En résumé** : 8 fichiers supprimables tout de suite (3 doublons, 3 `.mp4`, 2 PDF
d'activité déjà intégrés) · 6 à conserver, de préférence **sous leur forme PPTX/DOCX
d'origine**, parce qu'ils contiennent les figures vectorielles que le PDF ne rend pas ·
4 intégrés et supprimables une fois que tu auras relu les pages.

⚠ **Le dossier doit être vide entre deux chantiers.** Il contient encore
`ds/`, `fiches-outils/`, `fiches-t3c1/` et `tp/` — restes de chantiers précédents,
hors périmètre de celui-ci.

---

## 9. Les 24 URL récupérées par décodage de QR codes

Aucune n'a été vérifiée quant à son contenu (voir ES-11). Ordre : diapositive
d'origine → usage dans la page.

**Nucléosynthèse** — p2 `0lNuTSz6KVM` (Mendeleïev, bonus 1.5) · p3 `6j-pY_QjYRU`
(abondances, 1.3) · p4 `Jp5XXrVUcmw` (**épisode 1/3**, 1.4) · p5 `d7yaMkP-PTU`
(**épisode 2/3**, 2.2) · p7 `LFR2OjzhrYw` (**épisode 3/3**, 2.3) · p9 `2dKaCpZR9Qg`
(fission ou fusion, 2.5) · p10 `BEUJr1zYNhs` (réviser, bonus) · p10 Kahoot
« 1re ES — les éléments chimiques ».

**Cristaux** — p2 `shorts/bhvPfkEmQGM` (découverte, 1.1) · p5 `T7F2-lYyQrQ`
(s'exercer, 2.2) · p7 `G7Gev7eEkaw` (réviser compacité, 3.2) · p7 `-AviSs0o5Zk`
(bonus) · p8 `GIphJQtNqZs`, `RXPm_g65uTo`, `MtENHCUtqSk` (bonus).

**Son et musique** — p2 `P3QLmP1nxrA` (bonus) · p5 `fhGx8MwhkU8` (résonance, 2.1) ·
p5 `kZNjbWy6c7c` et `shorts/ohciUaOw1BE` (non placés) · p8 `CAjZjEyMAKo` (bonus) ·
p10 **animation « corde de Melde » de l'université de Nantes** (2.2) · p11
`jGmIFWf4pnI` (bonus) · p12 `55uKzZ3U07s` (bonus).

**Activité octave** — `cTYvCpLRwao` (Vled Tapas, séance 3) — celle-ci était **écrite
en clair** dans le document, elle est donc sûre.

> 💡 **Méthode réutilisable** : les diaporamas exportés en PDF perdent leurs liens
> hypertexte mais gardent leurs QR codes, qui se décodent (OpenCV, multi-échelle).
> C'est exactement le problème signalé pour `term-es-t2-c1` dans `chapitres.md`
> (« décoder les QR → liens vidéo, 7 chips en # ») : **la méthode existe maintenant**,
> le script est dans le scratchpad de la session et tient en vingt lignes.

---

## 10. Ce qui reste à faire, dans l'ordre

1. **Fournir les 6 images manquantes** (ES-01 à ES-06) : ce sont les seuls trous qui
   empêchent une étape de tourner en classe. Toutes sont des copies d'écran de
   diapositives que tu as déjà.
2. **Trancher les droits** (ES-07, ES-08, ES-09) avant toute diffusion large.
3. **Tester les trois ressources externes** depuis un poste du lycée (ES-10).
4. **Vérifier d'un coup d'œil les 24 vidéos** (ES-11).
5. **Décider pour le 4.1** (ES-03) : rehausser le chapitre de seconde T3-C1, ou non.
6. Relire les **40 cadres `.proposition`** et les **81 questions de QCM** : c'est tout
   le contenu que Claude a écrit, et il est intégralement signalé comme tel.
7. **Relire les fiches de séance**, puis rétablir tout ce que liste le §0bis.

---

## 11. L'audit du chapitre T1-C1, appliqué — 12/09/2026

> Cette section **ne remplace pas** les précédentes : elle porte sur le seul chapitre
> `1re-es-t1-c1-nucleosynthese`, refondu à partir de l'audit dicté et du dépouillement
> des cinq vidéos. Les autres chapitres ES n'ont pas bougé.

### 11.1 Les huit lots, et ce qu'ils ont produit

| Lot | Audit | Fait |
|---|---|---|
| **0** Conventions | A1–A3, A5 | Gras **237 → 148** + 14 rouges (ramenés à 153 dont 17 rouges au second audit, §12). « Exercice » éliminé (6 occurrences). Trace écrite reformulée sans « dossier numérique ». **7 textes de transition**. Cadre d'activité orange. Comptage **118/94** aligné partout. « Anthropique » introduit en 1.2, « lithosphère » passée en infobulle. |
| **1** Glossaire | A4 | **Réponse à ta question : non, ce n'était pas implémenté.** Un glossaire existait (panneau flottant, 14 mots) mais **complet dès l'arrivée** et sans lien avec les survols. Il y a maintenant **18 entrées** qui s'ouvrent à la validation de leur étape, et **une seule source** — `#dico-source` — qui alimente aussi les infobulles. |
| **2** Structure | B1, B2, B3, C1 | Fusion/fission remonte **en fin de S1** (étape 1.4) ; l'ancienne 1.4 est démontée, sa vidéo rejoint 2.1. **Mini-QCM de prérequis** en 1.1, 5 questions, *sans enjeu*. Étape 1.2 complétée : rappel atome/ion/isotope, « peut-on aller au-delà de 92 », plutonium en réacteur, cadre pour la photo PULSTAR. |
| **3** Tableau périodique | E1 n°1-2 | **Deux tableaux SVG** générés par `_outils/es/tableau_periodique.py` : états + CHON (1.2), provenances + anthropique (2.4). 118 cases, contrôlées. |
| **4** Schémas | E1 n°3-7 | **Quatre schémas** générés par `_outils/es/noyaux.py` : chaîne primordiale, chaîne p-p, couches de l'étoile, fusions. (L'atelier de reconnaissance et son schéma de noyaux légers ont été retirés au second audit ; le schéma de fission, avec le faux exemple ¹⁵N + ¹H, le 13/09.) |
| **5** Postes et QCM | B5, C2 | **Deux postes de visionnage** complets (notes + dictionnaire), sur le modèle SNT. QCM de 2.1 : **3 → 8** questions ; 2.2 : **4 → 8**. Tous les biais de longueur de la page corrigés. |
| **6** Activités | B4, B7, C4 | Les trois graphiques **découpés en trois images**, chacun avec son **titre en menu déroulant** et une **légende libre** à repères numérotés (positions mesurées — voir ES-21). **Choix cliquable** sous chacune des 6 réactions. **Tri des noyaux** : tirage au nombre choisi (5 à 24), 4 destinations, réinitialisable. |
| **7** Bilan et révisions | D1, D2 | La question d'ouverture revient en **étape à part entière** (2.5), avec ce qu'on attend d'une réponse en devoir. Abondances du bilan S1 **en tableau**. Nouvelle **séance « Réviser »** : les 5 « à retenir » rassemblés, les 5 vidéos, un **QCM bilan de 18 questions**. |

### 11.2 Ce que l'audit a fait remonter dans le moteur partagé

Trois corrections dans `assets/js/sequence-snt.js` — donc **`?v=43` sur 20 fichiers**
(et non 6 : `CLAUDE.md` sous-estimait le périmètre, il est à corriger).

1. **La pastille de niveau tombait hors du cadre.** C'est ton « encadré mal cadré, en bas
   à droite du bloc À retenir ». Cause : `demarrer()` enveloppe le contenu d'un `.retain`
   dans un `.rb`, **puis** `initEvaluabilite()` ajoute la pastille — qui se retrouve
   frère du `.rb`, donc hors du padding. Désormais : **rien sur un « à retenir »** (son
   bandeau dit déjà « ★ À retenir »), et sur un champ, la pastille se pose **sur
   l'étiquette de type**. 17 champs concernés dans cette seule page.
2. **`data-facultatif` sur un QCM** : il ne valide pas l'étape et s'annonce « sans
   enjeu ». Il n'existait aucun moyen de poser un test de diagnostic.
3. **L'origine du glossaire** était écrite « Séquence Internet » **en dur**, aux deux
   points de moisson. Elle se déclare sur `<body data-origine-glossaire>`.

### 11.3 Une erreur scientifique de plus dans les sources

S'ajoute aux sept du §7 :

| # | Où | Ce qui est faux | Corrigé |
|---|---|---|---|
| 8 | Schéma de la chaîne primordiale (PDF de cours, repris de `ca-se-passe-la-haut.fr`) | Un **neutron** entre dans la réaction qui forme le béryllium 7. **4 + 1 ≠ 7.** | Le schéma tracé fait entrer un **hélium 3** (³He + ⁴He → ⁷Be + γ), et place le neutron à l'étape suivante (⁷Be + n → ⁷Li + p). **Le PDF d'origine porte encore l'erreur.** |
| 9 | Couches d'une étoile massive (PDF de cours) | La fusion du silicium donne du **⁵⁸Ni**. | **⁵⁶Ni**, qui se désintègre en ⁵⁶Fe — c'est ce que dit le texte du cours lui-même. |

### 11.4 Ce qui n'a pas pu être fait, et pourquoi

| Demande | État |
|---|---|
| **Photo du réacteur PULSTAR** (B3) | **Fait au second audit** : `t1c1-reacteur-pulstar.jpg`, CC BY-SA 3.0, Wikimedia Commons. |
| **Animation « vie et mort des étoiles »** (C3) | **Remplacée au second audit** par un paragraphe sur le rémanent et la photo du rémanent de Kepler ; le lien Observatoire de Paris est passé dans le bonus 2.6. `starinabox.net` n'a toujours pas été ouvert. |
| **« Le second QCM doit remonter en 1.1 »** (B2) | **Ambigu.** Le mini-QCM de prérequis est écrit et posé. Mais aucun QCM existant ne porte sur « ce qui vient d'être fait » en 1.1 — celui de 1.2 porte bien sur 1.2. **Dis-moi lequel tu visais.** |
| **Autres vidéos** (E3) | Annoncées dans l'audit, **pas fournies**. |
| **« À retenir » final à revoir ensemble** (D1) | Il est désormais **rassemblé en 3.1**, cinq encadrés, strictement dans le programme. À relire. |

### 11.5 La question du bas de page (B6)

Tu demandais à quoi sert « la zone de discussion en bas à droite ». Il y a **deux**
éléments flottants à cet endroit, et aucun n'est une zone de discussion :

- **📖 Glossaire** (violet, toujours visible) : le lexique **de toute l'année**,
  cherchable, tous chapitres confondus. Il vient du moteur, il est utile — son rôle
  n'était simplement **annoncé nulle part**. Il l'est maintenant, dans l'en-tête du
  glossaire de bas de page.
- **💬 N retours** (`#corr-pastille`) : le raccourci vers **les retours du professeur**
  sur les réponses rédigées. Il **ne s'affiche que s'il y a des retours** — donc jamais
  sur cette page, tant que la base n'est pas branchée. **À conserver.**

### 11.6 Comment régénérer les schémas

```
python _outils/es/tableau_periodique.py     # les 2 tableaux périodiques
python _outils/es/noyaux.py                 # les 6 schémas de noyaux
```

Les deux **écrivent les `.svg` dans `assets/img/es/1re-es-t1-c1/` et les injectent dans
la page**, entre marqueurs `<!-- SVG:nom -->`. Ne pas retoucher un SVG à la main dans le
HTML : la prochaine exécution l'écrasera. 🔴 `noyaux.py` **refuse de dessiner au-delà de
20 nucléons** — pour l'uranium, on garde le schéma du cours.

### 11.7 Contrôles passés

- `node verifier.mjs` → **18 problèmes**, le repère exact (les 18 liens `cfa/outil-*`).
  Aucun point de vigilance sur cette page : ni couleur en dur, ni id dupliqué, ni biais
  de longueur de QCM.
- Au navigateur, page entière dépliée : **0 erreur JS**, **0 id dupliqué**, **0 iframe
  chargée** avant clic (les 7 vidéos sont montées en affiches de consentement), 0
  pastille orpheline.
- Les deux activités **jouées pour de vrai** : les 6 choix se corrigent et valident
  l'étape ; le tri tire 24 noyaux, les place, annonce 24/24 et se réinitialise.
- Le glossaire **testé en validant deux étapes** : 6 mots sur 16 s'ouvrent, les autres
  restent annoncés « à découvrir — étape 2.2 ».

---

## 12. Second audit du chapitre T1-C1 — 12-13/09/2026

> Porte sur la seule page `1re-es-t1-c1-nucleosynthese`, après ta relecture du
> 12/09. Tout se fait **dans la page** et dans les deux générateurs : le moteur partagé
> `sequence-snt.js` n'a **pas** été touché.

### 12.1 Ce qui a changé dans la page

| Où | Fait |
|---|---|
| Partout | Mentions « cours de M. Van Hoorde » retirées (13) ; cadres « Proposition — Difficulté » retirés (6) ; réactions `.reac` centrées. |
| 1.1 | Encart « Première mécanique : le QCM » avant le QCM de prérequis ; « Deuxième mécanique : la réponse rédigée ». |
| 1.2 | Photo PULSTAR en place. QCM : « éléments naturels » → 92 / **94** / 118 / 103. Encart « 🧭 La classification te suit » sous le tableau. |
| 1.3 | Cinquième rang au tableau (Ca 4,1 % ; autres 8,2 %). Légendes des trois graphiques en **saisie libre** (ES-21), la légende avant le titre. Encart « Quatrième mécanique : la légende à compléter ». |
| 1.4 | Explications des six choix réécrites ; l'item 3 accepte aussi « fission », avec l'explication du piège (désintégration α, chapitre 2). Réponse rédigée NUC-2f supprimée (redondante). QCM NUC-2e réécrit, 8 questions. |
| 2.1 | Second cadre de notes et atelier « reconnaître les noyaux » supprimés ; lien Observatoire de Paris déplacé en bonus 2.6. |
| 2.3 | Paragraphe « rémanent de supernova » + photo du rémanent de Kepler ; question « Qu'est-ce qu'une supernova ? » ajoutée au QCM. |
| 2.4 | Ancien tableau à compléter supprimé : « Chaque noyau à son usine » devient le point 2. |
| 2.5 | Tableau des provenances placé **après** la réponse rédigée, sous « Pour conclure — qui a fabriqué quoi ». |
| 3.2 | Vidéo de révision et Kahoot rapatriés depuis le bonus ; 5 liens YouTube réparés (`youtube-nocookie.com/watch` n'existe pas). |
| Schémas | Chaîne p-p redessinée (bilan 4 ¹H → ⁴He + 2 e⁺ + 2 ν) ; couches de l'étoile en disques pleins ; **⁵⁸Ni → ⁵⁶Ni** (§11.3, n° 9) ; doublons « 2²H » / « 3³He » de la chaîne primordiale corrigés ; légende en vraies billes. |
| QCM de prérequis | Coquille « l'isotype considéré » → « l'isotope ». |

### 12.2 Une étape se valide quand TOUT y est fait

Le moteur valide une étape au **premier** bloc réussi : en 1.3, un seul « Vérifier »
remplissait le cercle. Un script en fin de page intercepte `etape-validee` en phase de
capture et le **retient** tant qu'un bloc de l'étape reste à faire (réponse rédigée,
QCM non facultatif, texte à trous vérifié, tri réussi, légende libre remplie, les six
choix justes). Le cercle de l'étape se **remplit au prorata** (`data-avance`), et le
« à retenir » reste fermé avec la note « il te reste N activités ».

Joué au navigateur en parcours d'élève réel, sans rien forcer : les 9 étapes à valider
se valident ; 1.3 progresse de 13 en 13 % et ne se valide qu'au 8ᵉ bloc ; 1.4 marche
dans les deux ordres ; 2.4 attend le texte à trous **et** le tri ; 0 erreur JS.

🔴 Le mécanisme vit **dans cette page**. S'il convient, il a vocation à remonter dans
le moteur — mais alors pour les 22 pages, avec le bump `?v=` qui va avec.

### 12.3 Gras et rouge, remis à la table des conventions

**153 gras dont 17 rouges** (au lieu de 203 dont 23). Plus aucun gras dans une légende de
figure ; plus aucun rouge hors d'un « à retenir » ; un seul gras par correction de QCM
et par explication de choix ; un terme en gras à sa **première** occurrence seulement ;
dans un « à retenir », le rouge seul, sans gras d'appoint. Le gras d'interface
(« Objectif — », « à savoir », titres de ressources) et celui des cadres de chantier
n'ont pas été touchés.

Une exception assumée : l'encadré 3 de la révision (« Fusion et fission ») garde **deux
rouges**, les deux mots formant une seule notion à restituer.

### 12.4 Le panneau « Classification périodique »

Bouton **🧪 Classification**, au-dessus du glossaire. Il ouvre, sans voile, le tableau de
l'étape 1.2 ; une case touchée affiche la fiche de l'élément : nom, symbole, Z (= nombre
de protons), état à 20 °C, artificiel ou non, CHON, famille (lanthanides, actinides).
**La provenance n'y figure pas** : c'est la réponse de la séance 2. Masqué pendant les
QCM et les réponses rédigées. Utilisable au clavier (Tab, Entrée, Échap).

Les **118 noms français** vivent dans `_outils/es/tableau_periodique.py` et vont dans le
`<title>` de chaque case (survol, lecteur d'écran) : le panneau les y relit.

### 12.5 Corrections issues de l'audit de Claude (13/09)

Audit complet par Claude dans `_suivi/t1c1-audit-claude-2026-09-13.md`. Seules les
**corrections certaines** ont été appliquées (§7 de l'audit) :

- **Lithosphère** : la colonne B du tableau de 1.3 est en **pourcentages de masse** ;
  l'unité est désormais dite, sans changer les valeurs, et l'« absence d'hydrogène »
  est expliquée par l'unité (remarque, bilan S1, révision, QCM).
- **Exemple de fission** : ¹⁵N + ¹H n'en était pas une ; remplacé par la fission de
  l'uranium 235. Schéma en billes retiré.
- QCM : « Z > 92 » → « Z > 94 » ; réaction du bore retirée des réactions stellaires ;
  distracteur « fission spontanée » remplacé ; surface du Soleil en K.
- Plutonium présenté comme élément de la frontière (Z = 94), plus comme exception
  aux 24 anthropiques ; seuil du silicium à 8 masses solaires ; règle du Z « en
  première approximation », sans chevauchement ; chaîne p-p écrite en e⁺ comme sur le
  schéma de 2.2 ; en-tête « presque aucun élément ».
- **Les cadres `.chantier` et `.proposition` ne s'affichent plus qu'en mode enseignant.**

### 12.6 Vu pendant le second audit, hors de son périmètre

- **Les boutons `.btn` du moteur s'affichent en Times New Roman** (« Vérifier »,
  « Répondre », « Nouveau tirage »…) : la règle de `sequence-snt.css` demande
  `"IBM Plex Sans"` **sans police de secours**, et cette police est cassée (voir
  `CLAUDE.md`). Correctif d'une ligne, mais dans le CSS partagé : 22 pages et un bump.
- **Tri des noyaux** : noyau sélectionné + toucher une colonne **sur un noyau déjà
  posé** → c'est ce noyau-là qui est sélectionné, au lieu d'y déposer le premier.
- **Bug « Étape suivante descend trop loin »** (séance 1) : **non reproduit** en 820×1180,
  1024×768 et 768×1024, y compris 1.4 → bonus 1.5 — le défilement se pose toujours à
  108 px, sous la barre. À revoir avec l'appareil exact (Safari iPad ?).

---

## 13. Son et musique, Forme de la Terre — refonte ES1 du 30/12/2026

> Écrit par Claude, **à auditer par Loïc**. Pages masquées, rien n'est en ligne.
> Présentation des changements : `_a-deposer/es1-refonte-30-12/a-auditer.html` (hors Git),
> avec l'ancienne version des deux pages dans `avant/`.
> Les fiches C1 du §3 décrivent l'état d'avant : c'est ce paragraphe qui fait foi.

### 13.1 Ce que Loïc a fixé

Son et musique : 2 h de cours en classe entière. TP tournant : 2 séances de 1 h 30.
Forme de la Terre : 3 h. On n'évalue que de l'évaluable (programme du BO n° 25 du 22/06/2023).

### 13.2 Structure

- **Son et musique** : S1 cours (1.1 à 1.4) · S2 TP noté, trois postes dans n'importe quel ordre ·
  S3 cours (3.1 à 3.4, bonus résonance et quintes) · S4 révision sans fiche.
  Rédigées : SON-1idee, 1g, 1f, 2c, 3f, 4a ; les douze SON-TP gardent leur code.
- **Forme de la Terre** : S1 (1.1 à 1.4) · S2 (2.1 à 2.3, bonus 2.4 loi des sinus) ·
  S3 (3.1 à 3.4, bonus 3.5) · S4 révision sans fiche.
  Rédigées : TER-1idee, 1d, 1f, 2b, 3d, 4a. Codes disparus : TER-1b, 1c, 3b, 3c.
- Simulations locales, sans bibliothèque : `assets/js/son-atelier.js` et `assets/js/globe-terre.js`
  (côtes Natural Earth 110 m, domaine public).

### 13.3 Erreurs des sources corrigées

- Mètre : dix-millionième partie **du quart** du méridien.
- Géoïde : une centaine de mètres d'écart **à l'ellipsoïde** ; aplatissement ≈ 21 km.
- Tacoma : instabilité aéroélastique, et non simple résonance (page et source du quiz).
- 3F : une octave **et** une quinte au-dessus de F.
- Colonne d'air (TP noté) : deux lectures sont justes (Loïc, 30/12). Le détail est hors Git, dans
  `_a-deposer/es1-son-tp/corriges-tp-son.md` : ce dépôt est public, aucune réponse du TP n'y figure.
- Ératosthène : 1 stade = 160 m (coquille « 150 »).

### 13.4 En attente de Loïc

La liste est en tête de `a-auditer.html`. Principales : consignes du TP si une séance manque,
« exercice » ou « activité », `data-cadres` hors de la SNT, dates 1792-1798, provenance des
images de manuel, réimport du quiz Diapason, adresses des vidéos, définition du mètre (demandée en
2.1, 2.3 et 4.4 alors qu'elle ne figure pas dans les savoirs du programme).
`progression.js` est en `?v=37` sur ces deux pages et en `?v=34` sur les autres ES de première.

Tranché le 30/12 : note de TP **par élève** ; TP du 18/12 non fait ; IA interdite et copier-coller bloqué
dans tout le TP (script en fin de page : collage, dépôt de texte, copie des énoncés, bloc inséré d'un coup).

### 13.5 Contrôles passés

Trous (bonnes, mauvaises réponses et variantes), QCM et questions éclair jusqu'au bilan, bilans en fenêtre,
simulations, import d'un classeur, fiches de séance (2 à 3 pages, 5 pour le TP), 390 et 820 px,
console propre. Relecture contradictoire par trois agents le 30/12 : aucune valeur fausse dans le cours,
leurs constats sont appliqués. **Pas essayés** : compte élève réel, iPad, vraie salle.

### 13.6 Son et musique après l'audit de Loïc (30/12, soir)

Ce paragraphe remplace le §13.2 pour la séance 1 et le TP. À relire : `modifications-son.html`,
dans `_a-deposer/es1-refonte-30-12/` ; les scripts qui génèrent les pages sont dans `scripts/`, à côté.

- **S1** : 1.1 signaux A et B, positionnement (18 questions), rappels facultatifs de seconde ·
  1.2 le signal et le spectre en fréquence, l'atelier en tête · 1.3 son pur, son composé,
  puis fondamentale et harmoniques · 1.4 trois applications séparées. Fiche refaite avec des graphiques.
- **TP** : interface à part (mode TP), un fond par poste, questions inchangées. Fermé aux élèves
  jusqu'au 11/01/2027 (repoussé au 22/01, §13.8) par `data-ouvre-le` ; ouvert à l'enseignant. L'énoncé reste lisible dans le code de la page.
- **Commun aux pages d'ES** : `assets/css/es-commun.css` et `assets/js/es-commun.js` (textes à trous,
  à retenir, applications, rappels, mode TP, glossaire de fin de chapitre).
- **Quiz Diapason** : trois quiz (18, 24 et 31 questions), sources dans `_quiz/es1-son/`, **non importés**.
  Mettre d'abord les figures `assets/img/quiz/es1-son/` en ligne.
- **Contrôles** : tri (souris, clavier, reprise), questions éclair jusqu'au bilan, trous et QCM,
  ouverture du TP à la date, anti-copie, fiches, 390, 820 et 1280 px, sept autres pages d'ES et le Web.
- **Pas essayés** : compte élève réel, iPad, dictée vocale, rendu des quiz dans Diapason.

### 13.7 Deuxième retour de Loïc (30/12, soir)

À relire : `retour-son-2.html`, dans `_a-deposer/es1-refonte-30-12/`.

- **Validé** : ouverture du TP le 11/01 (repoussée au 22/01, §13.8 ; pas de TP le 8), titre « Le grand tri », « de rang n », « à retenir »
  de la séance 1, interface du TP, QCM relus.
- **Fait** : bouton d'écoute à côté de son signal, avec témoin de lecture ; rappels de seconde en couleur, 37 questions
  et un tri ; « amplitude » expliquée au survol ; encart mathématique replié en fin de 1.2 ; « niveau d'intensité sonore ».
- **Séances 3 et 4 fermées** par `data-fermee` (sections et liens du menu) : un script placé avant le moteur les retire
  de la page, avec leurs mots de glossaire. Relecture : mode enseignant, puis bouton du bandeau. Le texte reste dans
  le code. Pour ouvrir : retirer `data-fermee` dans `son_s3.py`, `son_s4.py` et `son_build.py`, puis reconstruire.
- **Programme** : tout le cours de la séance 3 figure au BO n° 25 du 22/06/2023, partie 4.1. La règle des 3 dB n'y est pas
  écrite : c'est une application de l'échelle.
- **Troisième retour (30/12)** : étapes 1.1 à 1.4 validées. Style « Couleurs franches » retenu et appliqué : textes à trous
  dans toutes les pages d'ES (`es-commun.css?v=3`), tris partout (`snt-activites.css?v=4`), donc aussi dans le Web de SNT,
  déjà en ligne avec l'ancien style : à publier.
- **En attente de Loïc** : relecture du TP ; audit de la séance 3, qu'il fera passer à ses élèves : l'ouvrir avant le 18/01
  (l'évaluation du 1er février garde ses 4,5 points dessus) ; audit de la Forme de la Terre.

### 13.8 Le TP, restructuré sur l'audit de Loïc (31/12/2026)

Remplace le §13.6 pour le TP. À relire : `retour-tp.html`, dans `_a-deposer/es1-refonte-30-12/` (hors Git).

- **Organisation (Loïc)** : une seule séance d'1 h 30, le 29/01 ou le 5/02/2027. Deux postes par élève : le 2 (corde
  vibrante) pour tous, le 1 ou le 3 au choix. Partie A de chaque poste à la maison. Ouverture aux élèves le **22/01/2027**.
  Rendu en ligne avant de sortir, aucun retard ; sinon, évaluation de remplacement sur feuille un mercredi après-midi.
  Pas de fiche pour cette séance (`data-fiche="non"`).
- **Barème sur 20**, une seule source : `assets/js/tp-son-bareme.js` (page élève et page du professeur).
  5 à la maison, 10 en classe, 5 pendant la séance (cinq critères à 0, 0,5 ou 1). Poste 2 : 8 points ; poste 1 ou 3 : 7.
- **Codes des questions** : poste, lettre de la partie, numéro (`SON-TP2B3`). Les douze anciens codes ont disparu :
  aucun élève n'avait répondu.
- **Page élève** : `assets/js/es-tp.js` et `assets/css/es-tp.css` (fiche, dessin sur la tablette, symboles et fractions,
  colonnes qui suivent le défilement, rendu). La barre et les onglets restent dans `es-commun.js`.
- **Noms protégés de bout en bout** : nom, prénom et camarades chiffrés sur la tablette (AES-256, clé elle-même chiffrée
  par la clé publique RSA de `outils/point-par-point/cle-publique.js`). Seul le fichier de clé du professeur les ouvre.
- **Animation de la corde** : elle redonne les longueurs de la salle. Fermée jusqu'au jour de séance que l'élève a choisi.
- **Base** : `bdd/schema/072-tp-seance-es1.sql`, à coller avant la mise en ligne. **Notation** : `prof/tp-son.html`.
- **Corrigés hors dépôt** : `_a-deposer/es1-son-tp/corriges-tp-son.md` et un fichier à ouvrir dans la page de notation.
- **À publier ensemble** : 072, clé publique, page, `es-tp`, `es-commun`, barème, `progression.js?v=38`, `prof/tp-son.html`.
- **Après relecture (31/12, soir)**, 24 points corrigés. À ne pas défaire dans `es-tp.js` :
  - ce qui n'est pas parti repart seul (réseau, retour sur l'onglet, « Rendre », reconnexion) ; ce qui a été déposé sur un
    autre appareil arrive avant l'envoi ; une image non enregistrée retient l'envoi, avec « Rendre sans elle » ;
  - le texte en cours de frappe est gardé dans l'onglet jusqu'à l'accord de la base ; le fond d'un dessin repris reste ;
  - après l'envoi, un changement est signalé ; après la fermeture, réponses, dessins et dépôts sont bloqués ;
  - **un seul jour par élève** : `tps_notes.jour` (posé par la page du professeur en notant), sinon le jour du premier
    envoi. La base refuse un autre jour (`TP_AUTRE_JOUR`). Un absent est noté, et rend, à la seconde date.
- **Animation** : un écart par masse (`REEL`) la cale sur les mesures de la salle.
- **Bancs** : `_outils/tests/tps-base.py` et `tps-page.py`.
- **Pas essayés** : compte élève réel, iPad et stylet, Excel sur iPad (courbe de tendance), durée de sélection dans Audacity,
  dépôt depuis l'ordinateur de la paillasse avec le compte de l'élève.

### 13.9 Audit du TP terminé, chapitre ouvert (31/12/2026, soir)

- **Audit du TP terminé** par Loïc, après ses dernières corrections : un seul envoi, montage de la corde, oscilloscope.
- 🔴 **Le schéma du montage de la corde (figure 18) et l'animation restent à vérifier par Loïc**, qui enverra des photos.
  Dessinés d'après sa description : aiguille et bobine sur une potence, plaque de plexiglas à fente tenue par une pince et
  une potence, poulie sur sa potence. La console, le bloc de laiton, la place exacte de la bobine et la pince sont supposés.
  Dans le texte : « dispositif vibratoire », sans décrire le mécanisme. L va du début de la corde à la plaque.
- **Poste 3** : le microphone est relié à un oscilloscope à écran vert, plus à un ordinateur. Le texte ne dit pas ce que
  l'amplitude apprend : les élèves doivent le comprendre.
- **Un TP ne se rend qu'une fois** : la base refuse un second envoi (`TP_DEJA_RENDU`) et la page fige les réponses. Depuis la
  copie, le professeur peut « Permettre un nouvel envoi » (`tps_notes.renvoi_le`) : la permission sert une fois.
- **Chapitre ouvert** : lien sur la page de première, porte d'accueil à 4 chapitres ouverts, guide d'ES, nouveauté n° 24.
  La séance 1 est ouverte. Le TP s'ouvre le 22/01. Les séances 3 et 4 restent fermées (`data-fermee`) jusqu'à leur audit :
  ouvrir la 3 avant le 18/01.
- **Relecture finale du contenu** par des agents (TP, séance 3, séance 1 et accès) : nombres, barème, numéros des schémas et
  calculs recontrôlés. Corrigé au passage : le tableau à recopier demande de convertir la masse de 100 g au lieu de la
  donner, les dix questions n'annoncent plus une réponse de la partie A, les étiquettes « Question 1 / 5 » des QCM sont
  redevenues lisibles, le clavier de la séance 3 tient au téléphone.
- **Séance 1, après la relecture** : figures lisibles au téléphone (elles glissent), unités acceptées dans les textes à trous
  (« 300 Hz »), avis « c'est définitif » amené sous les yeux et réécrit pour une première idée (`es-commun.js`), exemple de la
  fiche PDF changé (il donnait les réponses de l'application 2), lien vers le chapitre 2.2 retiré du pied de page : il est
  encore masqué. Le pied dit « La suite du chapitre s'ouvrira plus tard » : **à changer en ouvrant la séance 3**.
- **À trancher par Loïc** : la page de première range ce chapitre au thème 4 (numéro du programme), la page dit « Thème 2 »
  (sa numérotation). Rien n'est changé.
- **À trancher par Loïc** : la figure 20 (poste 3) montre un fuseau entier avec son nœud au milieu, soit le dessin attendu
  à 440 Hz en B2. Laissée telle quelle ; sinon, ne dessiner qu'une moitié de fuseau.
- **Reste à faire par Loïc** : coller `bdd/schema/072-tp-seance-es1.sql` avant le 22/01.

### 13.10 Audit du second cours, « Des notes et des décibels » (31/12/2026)

- **Ordre inversé** (Loïc) : le cours est la **séance 2**, le TP tournant la **séance 3**. Étapes, glossaire, corrigés, quiz et corrigé
  de l'évaluation renumérotés.
- **2.1** : une guitare remplace la corde (`AT.guitare`) : doigt de case en case, clé, six cordes aux vraies masses, carnet qui
  compare à la corde de départ. L'élève devine « proportionnelle » ou « inversement proportionnelle » ; la relation s'affiche quand
  tout est juste (`data-reveal-juste`). La racine n'est pas expliquée. Le tri dit, en face de chaque geste, la grandeur touchée.
- **2.3** : molécules animées (`AT.air`), dessin de l'intensité, échelle refaite (`AT.decibels`) avec treize objets, un exemple de la
  vie courante au-dessus et l'effet sur les oreilles au-dessous, durée comprise (INRS : 80 dB, 8 h ; temps divisé par 2 tous les 3 dB).
  La fanfare est en questions éclair avec l'échelle ; le QCM garde le tableau et l'échelle à côté.
- **2.4** : bilan de mémoire, question rédigée, grand QCM de douze questions, puis « à retenir » allégé.
- **2.5 et 2.6** : « en plus de la séance », avec un compteur ; quatre schémas neufs.
- **Règle générale de Loïc : le « à retenir » vient après la dernière question de l'étape.** Appliquée aussi en 1.3 et 1.4.
  Un encadré reste au milieu de 1.3 (fondamentale et harmoniques) : les exercices suivants s'appuient dessus. Même défaut dans
  18 étapes des chapitres ouverts (nucléosynthèse 6, radioactivité 8, cristaux 4 ; liste dans le document) : il doit dire s'il veut qu'on les corrige.
- **Briques nouvelles** : `<template data-qcm-appui="CODE">` après une `.qcmbox` (document à côté du QCM), `[data-en-plus]`
  (compteur des bonus), événement `ateliers` (met en marche un atelier posé après coup) ; `snt-activites.js` : la correction d'un tri
  montre aussi les explications (touche le Web de SNT, en mode enseignant).
- **Relecture indépendante, trois angles** (31/12, 45 défauts) : l'essentiel est corrigé. À connaître :
  - le « à retenir » de 2.1 donnait la relation à deviner et les réponses du tri : il est verrouillé (`data-reveal-bilan`), comme en 2.4 ;
  - la **fiche PDF ne rend pas les balises `<math>`** (html2canvas) et n'emporte pas les styles de la page : dans un « à retenir », une formule
    est un SVG, et un petit dessin porte sa taille en ligne. Sans cela : formule absente, six pages au lieu de trois ;
  - `es-commun.js` : « Vérifier » à vide ne compte plus (sauf TP et mode enseignant), indices des menus déroulants, focus et touche Tab des QCM,
    bouton pour recacher le cours, et « Montre-moi la prochaine » mène au bouton de départ d'une activité pas encore ouverte ;
  - `snt-activites.js` : `bref` nomme une question dans le bilan quand toutes ont le même texte ; « Suivante » reste à l'écran sur téléphone ;
  - évaluation du 1er février (hors Git) : question 3 à 90 dB (A) et 100 dB (B), tableau jusqu'à 120 dB : les anciens calculs étaient faits dans le cours ; l'orgue remplace la trompette en B ;
  - un élève garde son travail de séance 1 avec la nouvelle page (rejoué de bout en bout sur une fausse base).
  - Laissé au moteur (`sequence-snt.js`, non touché) : dans « Séance terminée », la phrase sur les sujets facultatifs reste au singulier quand il y en a deux.
- **Contre-relecture** (31/12, 20 défauts, traités) : `data-apres=".relation"` sur une activité cachée la fait attendre que la relation soit trouvée
  (le grand tri donnait la réponse dans sa correction) ; « à retenir » de 2.3 verrouillé aussi ; document et question du QCM se partagent
  l'écran sans se couper ; indices des questions 5, 7, 8, 9, 11, 12 et 14 de l'étape 2.6 réécrits.
- **Deuxième retour de Loïc (31/12, soir), en local** : treize objets générés par lui avec ChatGPT (`t2c1-objets-sonores.webp`, une seule
  image, découpée par `icones.py`) ; doigt de la guitare plus fin, limité au bord du manche ; L, T et μ en tracés centrés ; micro,
  signal et amplitude dans l'animation de l'air et sur la figure 13 ; tableau centré. Vidéos : diapasons (`ohciUaOw1BE`, sans balle)
  et Tacoma (`XggxeuFDaDU`, British Pathé) en 2.5 ; courbe de tendance (`CAjZjEyMAKo`) et oscilloscope (`jGmIFWf4pnI`) dans le TP, à
  regarder chez soi ; `55uKzZ3U07s` et `P3QLmP1nxrA` « pour réviser » en 1.4. Deux anciens titres de vidéos étaient faux.
- **Racines carrées redessinées partout** (`.rcn`/`relation()` ici ; `.cp-rac` et `abbr[lang=zxx]` dans `sequence-snt.css` ; `.rac` du CFA, de
  l'outil 7 et de `1re-pc-cristaux.html` ; `{{rac:2}}` dans les rappels ; `prof/corriges.html`). Pages CFA imprimées : même nombre de pages.
  ⏳ La fiche imprimée de l'outil 7 (`fiches/fiche-2nde-o7-…` et son PDF) garde les anciennes racines, et son verso déborde sur le pied de page.
- **En ligne et ouvert aux élèves depuis le 31/12/2026** (accord de Loïc), avec les racines redessinées, le §5 du guide d'ES et l'édition 25
  des nouveautés. La séance 4, « Réviser », reste fermée (`data-fermee`) : jamais relue par Loïc.

### 13.11 Diapason : quatre quiz sur le son, six nouvelles façons de questionner (31/12, en ligne le 02/01/2027)

- **Quiz** (sources avec corrigés hors Git, `_quiz/es1-son/`) : « Son : les réflexes de seconde » (14 questions), « Son pur, son composé : le bilan » (16),
  « Des notes et des décibels : le bilan » (16), « Son et musique : le grand quiz » (30). Ils ne sont ni en base ni liés depuis la page de cours.
- **Nouvelles façons** (`bdd/schema/073-quiz-types-nouveaux.sql`, `outils/quiz/quiz-types.js`) : types `reglage` (Règle la courbe), `axe` (Place sur l'axe),
  `tri` (Trie vite) ; champs `son` (écoute, jouée par l'écran projeté), `devoile` (Qui suis-je ?), `lignes` (Trouve l'erreur). La base juge tout ;
  le téléphone ne reçoit jamais la réponse avant la correction.
- **Écran projeté** : une question ou une correction trop haute se réduit toute seule (`ajuster()`), pour tous les quiz, anciens compris.
- **Essais** : `quiz-types-parcours.py` (classe et seul), `quiz-types.test.sql`, `quiz-parcours.py`, `quiz-affichage.py` (six tailles d'écran).
- **Avant toute publication** : `quiz-editeur.js` ne connaît que huit types ; ouvrir un de ces quiz dans l'éditeur pourrait lui faire perdre les nouveaux champs.
  Ordre : éditeur et mode d'emploi, SQL 073 collé par Loïc, site avec `assets/img/quiz/es1-son/`, import, nouveauté pour les collègues.
- **Relecture indépendante, trois angles** (31/12, 62 constats) : fond des questions, code et base, parcours d'un élève. Traités, sauf un point
  laissé à Loïc : les écoutes à deux ou trois réponses, contre sa règle des six propositions.
- 🔴 **Défaut ancien, en ligne depuis le 25/11/2026 (0c11004), corrigé en local** : `lireNombre()` (`quiz-commun.js`) prenait « 10… » pour une
  puissance de dix. « 100 », « 1 000 » étaient lus 1, « 1024 » lu 10²⁴, « 1,105 » lu 100 000. Questions en service impossibles à réussir :
  `kh-pc2-matiere-diagnostic` Q22, `snt-codage-s2` Q2 et Q8, `kh-snt-systemes-binaire` Q11, `ms1-a3-kirchhoff` Q9,
  `kh-snt-systemes-s3-brancher` Q14, `kh-snt-photo-2-image` Q10. **Publié le 02/01/2027** (959f80c, `quiz-commun.js?v=6`).
- **Écran projeté, mesuré avec sept joueurs qui répondent, six tailles d'écran** : 0 constat sur les 76 questions nouvelles, sur 179 anciennes
  et sur les 34 énoncés à formule. Une « correction en image » a sa propre colonne ; une formule de l'énoncé ne se coupe plus après « = ».
- **Audit** : `_quiz/es1-son/audit/Audit Diapason.bat` ouvre la page (`localhost:8150`) ; remarques de Loïc dans `audit/remarques.json`.
- Jamais essayés : un vrai iPad ou iPhone, les sons à l'oreille, la durée avec une vraie classe.
- **Audit de Loïc (02/01/2027) : trois quiz audités et repris, en local.** Le grand quiz suit les mêmes principes, sans audit pour l'instant.
  Quatre quiz renommés par séance : 14, 16, 17 et 30 questions. Page des seules modifications : `localhost:8150/audit/changements`.
  - Graphes et fréquences affichés avec les sons dès la question ; son joué par le tableau seul, tablettes muettes en classe.
  - Une réponse placée mais non envoyée part toute seule à la fin du temps (jamais un pari ni une mise). « Arrêter le chrono » laisse 4 s :
    action `presser` de `quiz_piloter` (073), avec repli sur `corriger` si la base ne la connaît pas.
  - Axe : rond à tirer, boutons − et +, graduations fines, échelle fixe. « À relier » : trait tiré ou deux appuis.
  - « Trouve l'erreur » en copie manuscrite (police Caveat hébergée dans `outils/quiz/fonts/`). Formule encadrée, seule, avec sa légende.
  - Points proportionnels puis pondérés par le temps ; temps allongés pour les rangements et les axes.
  - Tablettes : écran gardé allumé pendant la partie ; une réponse envoyée pendant une coupure repart toute seule.
  - Cours, étape 2.3 : encart replié « Pour aller plus loin : le calcul du niveau » (terminale, non évalué), en ligne.
- **Essais du 02/01** : parcours en classe, seul et fin du temps, parcours ancien, base, éditeur, dossiers, démo de formation 21 : sans faute ;
  affichage des 77 questions et de leurs corrections sur six tailles d'écran : 0 constat.
- **Validé par Loïc, moteur et encart en ligne (b7b4e58).** Éditeur : garde les nouvelles questions intactes (`quiz-editeur-types.py`), sans savoir en créer. Statistiques : s'ouvrent sans erreur.
- **Tout est en service (02/01/2027)** : SQL 073 collé, quatre quiz importés et visibles des élèves, quatre boutons dans le cours (1.1, 1.4, 2.4), Nouveauté 26. L'ancien Kahoot du chapitre reste chez le professeur seul.
- **À trancher par Loïc** : un compteur de tablettes et un bouton Pause côté professeur (deux colonnes en base, à annoncer aux élèves).

- **Cours et fiches PDF validés par Loïc le 02/01/2027, en ligne (92411a0)** : rappels de seconde en tête de la fiche 1 ; fiche 2 : formule et tableau centrés, un signal et
  une fréquence sous chaque corde, le la sur cinq octaves. Un écart est nécessaire entre « À retenir » et la figure suivante, sinon l'export les garde d'un bloc.
