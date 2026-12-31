# Projet expérimental et numérique (PEN) — ES 1re, 2026-2027 — cadrage

> Ouvert le 13/11/2026. **En ligne : les groupes (07/12/2026), les retours et la fiche de
> pré-projet (29/12/2026)** — `pages/1re-es-projet.html` (`?demo` pour des groupes fictifs),
> `prof/pen.html`, base `bdd/schema/057` et `071`, banc `_outils/tests/pen-base.py`.
> **Écrits, pas encore publiés (31/12/2026)** : la page de Mme Johannes et le brouillon des
> dépôts, § 7. La maquette `pages/1re-es-projet-maquette.html` est dépassée par ce brouillon.
> Oral : 10 min + 5 min de questions. Le critère « numérique » n'est pas mis en avant.
> Source : BO n° 25 du 22/06/2023 (§5), présentation Canva de Loïc, grille 2025-2026
> (M. Van Hoorde & Mme Johannes).

## 1. Ce qui est décidé (Loïc, 13/11/2026)

- **Projet libre**, en physique-chimie (Loïc) **ou** en SVT (Mme Johannes).
- **Groupes préconstruits** : 33 élèves, **9 groupes de 4 places** — 5 en PC, 4 en SVT.
  Les élèves entrent et sortent librement ; **Loïc ferme les groupes** quand il veut.
  2 à 4 élèves par groupe, jamais seul ; les groupes de 2 se règlent en classe s'il y
  en a trop. La classe se coupe en deux selon ce choix ; chaque enseignant suit sa
  moitié tout le projet. **Lundi 1 h = classe entière**, les deux enseignants peuvent
  y être (temps bonus).
- **Premiers arrivés, premiers servis** : l'ordre d'arrivée et l'ordre des envois
  comptent (équilibre PC / SVT), tout est horodaté.
- **Une partie ouverte sans compte** (de quoi il s'agit, calendrier, où mesurer,
  pièges), et une **tuile « Projet » sur l'écran de l'élève, à côté des cours**.
- **En amont** :
  - présentation du projet à la classe entière le **lundi 7/12/2026**, projetée depuis
    l’onglet « Présentation » de `prof/pen.html` ; consigne au cahier de textes ;
  - 🔜 Loïc fournira des **exemples de projets menés par des classes** : à intégrer
    (page élève et/ou présentation) quand il les dépose ;
  - **groupes déclarés avant les vacances** ;
  - **au retour (lundi 4/01/2027)** : pré-projet — problématique, hypothèses, idées
    d'expériences (combien, où, combien de temps), matériel. Loïc vérifie la
    faisabilité et réoriente ; **version validée avant les vacances de février**.
- **Fenêtre du projet : 1/03 → 9/04/2027**, dates exactes à confirmer :
  lun. 1/03 classe entière 1 h · ven. 5/03 1 h 15 · ven. 12/03 demi-groupe 1 h 15
  (manip) · lun. 15/03 classe entière 1 h · ven. 19/03 demi-groupe (manip) ·
  ven. 2/04 1 h 15 · ven. 9/04 demi-groupe (**oraux**).
- Deux séances de manip suffisent **si c'est préparé en amont** : mesures en extérieur
  possibles pendant les classes entières, et **beaucoup de manips à la maison — à
  écrire explicitement partout** (diaporama, récap, appli).
- Mini-formations **en libre-service, sur le côté** : les pièges, de quoi parler des
  données, des **fichiers tout prêts** pour ceux qui ne sont pas en spécialité PC,
  une piste avancée.
- La grille se remplit **dans l'appli**, par groupe.
- Matériel : **les élèves écrivent eux-mêmes au labo** (Coralie, EcoleDirecte, une
  semaine avant, avec le protocole). L'appli ne fait que **rappeler** : icône 🧪 avec
  pastille partout, rappel à la connexion, cases à cocher (demande envoyée, réponse
  reçue, on a ce qu'il faut) visibles du groupe et de l'enseignant.
- **Tout s'exporte à tout moment** (journal, synthèse par groupe, tout) pour évaluer
  l'investissement, les échanges, la qualité des dépôts.
- Classes entières ou moitiés entre le 1/03 et le 2/04 : **selon l'arrangement avec
  Mme Johannes, à préciser**.

## 2. L'appli — proposition

Tout se fait sur le site, avec le compte d'ES que l'élève a déjà. **Aucun nom en
base** : les membres d'un groupe sont des identifiants ; les noms viennent de la table
des noms chargée localement, comme ailleurs.

### Côté élève — `pages/1re-es-projet.html`

Le groupe et le pré-projet s'écrivent déjà sur la page. La suite se dépose selon les
**cinq étapes de la démarche scientifique** (demande de Loïc du 31/12/2026) : voir § 7.

### Côté enseignant — un onglet « Projet » dans le tableau de bord (espace es1)

- Les 9 groupes, membres **dans l'ordre d'arrivée**, compteurs (placés, sans groupe,
  PC · SVT, seuls, groupes de 2) ; **fermer / rouvrir** ; déplacer ou retirer un élève.
- Pour chaque étape : qui a envoyé quoi et quand, statut (envoyé / à revoir / validé),
  commentaire au groupe.
- **Grille par groupe** (composante de groupe /53, individuelle /10 par élève, total
  /63 → /20), remplie sur tablette pendant l'oral ; export.
- Mme Johannes : un compte enseignant rattaché à la classe (créé le 31/12/2026) et sa
  propre page, `prof/projet.html` ; elle agit sur les groupes de SVT, consulte les autres.

### Base (projet `ztyv…`) — une migration à écrire

`pen_groupes` (classe, nom, discipline, code, créé le), `pen_membres` (groupe, élève,
arrivé le), `pen_depots` (groupe, étape, contenu jsonb, envoyé le, statut,
commentaire), `pen_evaluations` (groupe, grille jsonb, notes individuelles).
**Poids** : du texte, quelques Ko par groupe et par étape, soit une dizaine de groupes
par classe — négligeable. En base parce que le travail est partagé entre les membres
du groupe et lu par deux enseignants : une page HTML ne peut pas le faire. Les fichiers
vont dans le stockage `depots` (quota fichiers), pas dans la base.

## 3. Mini-formations en libre-service (page « Ressources »)

- Défis de mesure à la maison : règle qui tombe, pendule-clé, tasse qui refroidit,
  téléphone-capteur (phyphox).
- Fiches courtes : une mesure n'est pas une valeur · combien de mesures · planifier une
  acquisition · les pièges (une seule mesure, axes sans unité, courbe reliée point à
  point, conclusion qui dépasse les données).
- **Classeurs tout prêts** : on colle ses mesures, on obtient moyenne, écart-type,
  histogramme et graphique.
- Piste avancée : un petit script Python qui lit un CSV et trace.

## 4. Questions ouvertes

- À proposer à Mme Castel (1re 5 et 1re 6), puis aux autres collègues d'ES.
- Date exacte de la validation (avant les vacances de février).
- Classes entières ou moitiés du 1/03 au 2/04 : selon l'arrangement avec Mme Johannes.
- Grille 2026-2027 : la variante « données en ligne » de la phase 3 et un critère
  numérique (proposés le 13/11) ?

## 5. Décisions du 13/11/2026 (deuxième passage sur la maquette)

- **Bandeau IA** en tête de l'espace projet : *l'IA générative n'est pas autorisée*
  (ni pour écrire, ni pour inventer des données, ni pour les graphiques).
- **Rien n'est jamais verrouillé** : un élève regarde tous les onglets quand il veut ;
  écrire demande seulement d'être connecté et dans un groupe.
- **Place dans l'écran de l'élève** : en attendant la séparation cours / projet (prévue
  d'ici une semaine), le projet s'ajoute **sous les cours** sur la page de première.
  Pendant la phase de projet (01/03 → notes rendues), il passe **au-dessus** des cours,
  puis repasse dessous.
- **Correction « comme au bac »** : la copie du groupe (pré-projet, journal, fichiers,
  labo) à gauche, la grille à droite, saisie en direct.
- **Notation (proposition à valider)** : écrit /27 et travail du groupe /11 en note de
  groupe ; oral commun /5 (5 étapes, support, temps de parole) ; **oral individuel /10
  sur les cinq critères du Grand oral** (niveaux TI / I / S / TS, mêmes points qu'en
  2025-2026) ; investissement personnel /5. Total 58 → /20. « Qualité de la prise de
  parole /5 » est absorbée par l'oral individuel. Les notes se construisent toutes
  seules à partir des saisies ; export CSV.
- **Collègues** : Mme Johannes (Clémence) — Loïc lui demande d'abord par courriel si
  elle veut suivre ses groupes sur le site ; sinon les groupes de SVT se forment ici et
  la suite se fait avec elle (réglage « Mme Johannes suit ses groupes sur le site »).
  Mme Castel : le projet apparaît d'office dans son tableau de bord. Autres collègues
  d'ES : sur demande.

## 6. Décisions du 29/12/2026

- **Semaines interverties** : la classe entière du lundi tombe le 11/01, pas le 4/01.
  Les autres lundis (1/02, 1/03, 15/03) sont **à revérifier**.
- **Échéances** (elles remplacent celles du § 1) : matière et groupe le **ven. 8/01** ;
  première problématique le **ven. 22/01** ; pré-projet (problématique revue, hypothèses,
  plan d'expérience, matériel) le **lun. 1/02**, date à confirmer ; la suite est inchangée.
- **Retours et fiche de pré-projet** : `bdd/schema/071`, onglet « Retours » de `prof/pen.html`
  (`?demo` pour l'essayer), fiche sur la page élève. Tant que le 071 n'est pas appliqué,
  la page élève n'affiche rien de plus.
- **Présentation** refaite : icônes au trait, schéma des phases avec un exemple suivi, calendrier à jour.

## 7. Brouillon du 31/12/2026 — en local, à auditer par Loïc

- **`prof/projet.html`**, la page de Mme Johannes : deux espaces bien séparés (SVT,
  physique-chimie), l'autre matière en lecture seule. Accueil à la première connexion
  (vœux, huit chats au choix), puis **visite guidée sur les vrais éléments de la page**
  (`assets/js/projet-guide.js`). Annuler après une réponse ou un placement.
- **Les noms** : Loïc fabrique un classeur Excel dans `prof/pen.html` (« Fichier des noms
  pour Mme Johannes », `assets/js/faire-xlsx.js`), à partir de sa table, **dans son
  navigateur**. Il le partage par OneDrive ; la collègue le choisit à chaque connexion.
  Rien n'est envoyé au site. Claude ne lit jamais ce fichier.
- **`prof/projet-depots.html`**, brouillon des dépôts, testable des deux côtés (`?prof`),
  élèves inventés, **rien n'est enregistré** :
  - cinq étapes (problématisation, hypothèses, expérimentation, interprétation,
    conclusion), découpées en rubriques ; dans chacune, six façons de déposer : écrire,
    dessiner, photo, fichier, tableau, lien ;
  - dialogue : un commentaire attend une réponse, puis se règle à distance ou « en
    direct » ; la validation passe toujours par le site ;
  - rien ne se perd : versions, auteur et date gardés ; une étape modifiée après sa
    validation est signalée ; retards calculés d'après les dates ;
  - demandes au labo en trois cases, pour les séances des 12 et 19 mars ;
  - « Notre cahier » : tout le travail dans l'ordre, prêt à imprimer.
- **Dates proposées** : étape 1 ven. 22/01 · étape 2 lun. 1/02 · étapes 1 et 2 validées le
  ven. 12/02 · étape 3 lun. 22/03 · étape 4 ven. 2/04 · étape 5 mer. 7/04 · oral ven. 9/04.
- **Deux grilles à comparer** : celle de 2025-2026 (groupe 53, individuel 10, total 63) et
  celle du § 5 (groupe 43, individuel 15, total 58). La page élève et la présentation
  annoncent déjà un oral en partie individuel : garder la grille /63 oblige à les corriger.
- **À trancher par Loïc** : dates · grille · cahier sur le site ou à part · ouverture des
  dépôts (janvier ou 1er mars) · qui envoie une étape · message vocal · où vont les
  photos et les fichiers. Ensuite seulement : la migration `073` et le stockage.
