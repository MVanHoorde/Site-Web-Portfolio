# Formation « IA et pédagogie » : cadrage

> État courant du chantier, réécrit à chaque décision (les décisions datées
> partent dans `DECISIONS.md`). Ouvert le 09/12/2026.
> 🔴 Tout ce qui suit est **proposition de Claude, à valider par Loïc**, sauf
> mention « décidé ». Le fond (messages, retours, analyse) est à Loïc.
> 🔴 Dépôt public : ni nom de collègue, ni donnée brute d'enquête, ni clé d'API ici.

## 1. Le cadre

| | |
|---|---|
| Quoi | Une formation d'**1 h 15** sur l'IA et la pédagogie, dans l'établissement |
| Public | Jusqu'à **200 personnes**, chacune avec une **tablette** |
| Équipe | Loïc, avec deux collègues |
| Esprit | Une séance **pilotée** comme l'EMC : étapes ouvertes au fur et à mesure, tout en main, interaction permanente, plusieurs chemins |
| Après | Site consultable à la maison ; **prise de rendez-vous** avec les équipes et pôles qui ont une idée |
| Visuel | Même charte et mêmes réflexes que l'EMC (`assets/css/emc.css`) |

**Décidé par Loïc (13/12)** — la date est le **18/12** :
- Un **maximum de manipulation**. Le cœur de la séance est une **phase de
  découverte** : un **hub** à portes par verbes d'usage (corriger, accompagner,
  adapter, ludifier, créer, animer, construire, suivre…) qui mène aux
  réalisations de l'année.
- Chaque réalisation est **clonée en mini-démo** sur le site (des bouts du vrai
  code, données fictives), avec le lien vers la version complète. Là où c'est
  utile : **bascule prof / élève** ou **écran scindé** (prof à gauche, élève à droite).
- **Un retour de Loïc sur chaque réalisation**, en toute transparence : réussites,
  échecs, temps passé, qualité de vie.
- Public : enseignants **et vie scolaire** ; tous les pôles (2nde, 1re, terminale,
  CFA) ; montrer les débuts (cahier de vacances co-écrit) et la co-création (SNT).
- Dernière phase : **orientation vers l'avenir**, ce qui leur a parlé.
- L'espace **reste en ligne** après la séance, pour suivre ce que fait Loïc.

**Fil rouge proposé :** « Des idées de prof devenues des outils en quelques
jours. Imparfaits, mais testables. Et vous, quelle serait la vôtre ? » La
séance elle-même sert de démonstration : ce qu'ils vivent est ce qu'on peut
faire vivre aux élèves.

## 2. Le hub : ce qui est construit, ce qui attend Loïc

État au 16/12/2026 : **en ligne**, sur accord de Loïc. Aucune page du site n'y
renvoie ; les fiches restent à relire par lui.

**Les pages.** `formation/index.html` (accueil), `decouvrir.html` (les dix
portes de `formation/donnees/cadre.json`), `fiche.html?f=NN`, `coulisses.html`,
`avenir.html`. Contrat : `formation/LISEZMOI.md`. Les fiches vivent dans
`formation/demos/NN-slug/fiche.json` (NN = numéro de la réalisation) ;
`node _outils/formation/assembler.mjs` les assemble dans
`formation/donnees/fiches.js` (généré, jamais édité à la main). Le hub est
statique : ni base, ni compte, ni requête hors du site.

**29 fiches pour 49 réalisations** (Loïc, 15/12 : « 49, c'est trop long » ; 17/12 :
textes refaits avec ses notes). Tout le texte vit dans `formation/donnees/textes.json`,
qui porte aussi la table de passage des anciens numéros (`anciens`).
Le tableau ci-dessous garde les numéros des réalisations. Chaque réalisation a son retour
(pourquoi, ce qui a marché, ce qui a raté, ce que ça a coûté, ce que ça
apporte, « Pour vous »), un verdict proposé, des chiffres et des traces datées,
des liens vers le vrai outil quand il est public.

| | Réalisations |
|---|---|
| **Démo côte à côte** (prof ou projection à gauche, élève à droite) : 12 | 21, 22, 23, 26, 29, 30, 31, 32, 33, 34, 38, 40 |
| **Démo en bascule** (une vue à la fois) : 3 | 06, 09, 48 |
| **Démo seule** (une vue) : 8 | 01, 02, 03, 04, 05, 07, 08, 10 |
| **Fiche légère, sans démo** (captures ou lien vers le vrai outil) : 26 | 11 à 20, 24, 25, 27, 28, 35, 36, 37, 39, 41 à 47, 49 |

- Les **23 démos** tournent sur des données fictives, avec des morceaux du vrai
  code et une fausse base en mémoire. Aucune n'est « en construction ».
- Une fiche est **légère** quand une démo n'apporterait rien de plus qu'une
  capture, ou toucherait des données sensibles (copies, trombinoscope, conseil
  de classe, outils hors ligne). Deux n'ont encore ni image ni lien : **16**
  (AST E32, dont la section « Ce qu'il y a derrière » est vide) et **43**
  (conseil de classe).
- **Statut : 49 « relu », 0 « valide ».** Les faits ont été recoupés avec leurs
  sources. « Valide » appartient à Loïc seul.
- **Verdicts proposés** : 18 ✅, 30 🔧, 1 ❌ (36), tous à confirmer.
- **Contrôles du 14/12** : assembleur strict sans erreur ; parcours automatique
  des cinq pages et des 49 fiches en 1180 × 820 et 820 × 1180, toutes les vues
  ouvertes, en mode normal et en mode audit : aucune erreur, aucune requête hors
  du poste, aucune image cassée, aucun débordement. `node verifier.mjs
  --silence` : aucun problème dans les pages du hub.
- Les décomptes de l'accueil et de Découvrir (fiches, démos, fiches sans démo)
  sont calculés depuis les fiches (`decomptes()` dans `formation/assets/hub.js`).

**Ce qui attend Loïc.**
- ⏳ **La relecture des 30 fiches**, en mode `?audit=1` (bouton « Relue par Loïc »,
  remarque gardée sur l'appareil, export en Markdown). Les notes d'audit ne
  sont pas dans le dépôt, qui est public : voir `formation/LISEZMOI.md`.
- ⏳ Fiches 16 et 43 : une image ou un lien, ou les laisser ainsi.

### Vitrine (résumé par famille, proposition du 09/12)

Le hub montre **tout** (30 fiches), plus seulement 5 ou 6 outils. Le tableau
ci-dessous reste comme résumé par famille.

| Famille | Réalisation | Ce qu'elle montre |
|---|---|---|
| Préparer | Séquences du site, fiches générées, versions PAP | Différencier sans tout réécrire ; l'audit reste incompressible |
| | Diapason (remplace Kahoot) | Un outil maison, sans pub ni compte tiers |
| Faire classe | Séances EMC pilotées | Étapes, projection, « j'ai besoin d'en parler », retours d'élèves |
| | Pointage vidéo (TP11-12) | Une page web à la place d'un logiciel installé |
| | Frise et débat IA (terminale ES) | L'IA comme objet d'étude ; règle de mention de l'IA |
| | A01, participation relevée par les pairs | Des élèves qui observent d'autres élèves |
| Suivre, évaluer | Correcteur | Copies pseudonymisées ; la note reste celle de l'enseignant |
| | Résonance | Tutorat entre pairs, parcours Python |
| | Leitner | Mémorisation ; noms chiffrés sur l'appareil |
| | Conseil de classe, appréciations | L'administratif allégé, sous des règles explicites |
| Coulisses | Claude Code | Consignes, mémoire, audits, refus de lire les noms |

## 3. La séance

Dix étapes, 69 minutes (75 au plus), le **matin** : la liste, les durées, le pilotage, la mise en
service et ce qui reste à faire vivent dans `formation/seance/LISEZMOI.md`
(l'ordre exact : `formation/seance/contenus/deroule.js`).

**Décidé par Loïc (15/12)** :

- Au début, des **idées générales**, utiles à toutes les matières, avec de
  grands visuels ; ensuite seulement, la balade dans les réalisations.
- **Le gain de temps est une idée reçue** : il n'en a pas gagné, il a fait
  beaucoup plus, et n'aurait pas pu le faire seul.
- Le **quiz** se joue dans Diapason, avec tous les types de questions et des
  paris ; ni balance, ni « que du vrai ou faux ». Classement par **équipe de
  l'amphi** (Gauche, Devant, Milieu, Fond, Droite, Furtifs), sur la moyenne par
  personne ; rien à gagner, une jolie animation. Plan B : le quiz dans la séance.
- L'**objectif du jour** ouvre « Comment je produis » et ferme la séance.
- La météo et le nuage de mots ne font qu'une étape ; pas de nuage de fin.
- Le **formulaire d'idées** reste ouvert de la balade à la fin.
- **Comparer les IA à l'usage**, avec son avis assumé et des mesures sourcées :
  pendant la balade, plus en étape.
- **L'atelier** : chacun confie un document ou une idée à Claude ; 25 $,
  3 envois et un plafond de tokens par personne, dollars et tokens visibles à
  l'écran. Pour qui ne veut rien dépenser : la galerie `seance/modeles/`.
- Le **questionnaire** n'est plus projeté : ses totaux sont en bas de la visite
  (`formation/questionnaire.html`).

## 4. Après la séance : un lieu qui dure

**Décidé par Loïc (15/12)** : la présentation devient un hub. Des QR codes
(`formation/affiche.html`) en salle des profs et dans les espaces communs
mènent à `formation/ensemble.html` : rendez-vous, comptes rendus,
découvertes, projets d'équipe, demandes de chacun.

- Ses engagements : des rendez-vous (midi, soir ou après-midi ; 15 à 20 minutes
  ou une heure ; petit groupe ou individuel) pour des projets, une réflexion sur
  une **charte de l'IA**, des partages de pratiques, des retours d'expérience,
  des tests d'outils, des propositions venues de lui ou de tous. « Je peux
  juste animer et écouter. »
- Les **réponses des collègues se gardent** (pas d'effacement au 31 août),
  tant que Loïc est référent ; effacées sur simple demande.
- Contenu : `formation/donnees/vie.js`, complété après chaque rendez-vous.

## 5. Les surprises

- **Ce que les tablettes ont compté**, montré à la fin, annoncé dès l'accueil :
  « On peut garder le contrôle » (étape `stats`).
- L'erreur de Haiku sur la Lune, la même demande à quatre modèles, ouverte à la
  demande depuis le conducteur.

## 6. À trancher (Loïc)

- ⏳ Les dix portes du hub (`formation/donnees/cadre.json`) et l'audit de chaque fiche (§2).
- ⏳ L'atelier : en service vendredi, ou plus tard ?
- ⏳ Diapason à 200 : coller `bdd/schema/067` (sinon 120 joueurs au plus).
- ⏳ Les premières dates des rendez-vous.
