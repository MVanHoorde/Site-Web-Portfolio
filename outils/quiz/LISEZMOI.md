# Diapason — le quiz en classe (`outils/quiz/`)

Remplace Kahoot. L'enseignant projette, les élèves répondent sur téléphone ou
tablette, **sans compte**, avec un code à 6 chiffres ou le QR code. Les quiz sont
stockés en base (projet `ztyv…`, fichier `bdd/schema/047-quiz.sql`) ; les
statistiques restent à l'enseignant.

Nom : **Diapason** (choisi par Loïc le 15/11/2026 : la vibration qui se transmet, et toute la classe « au diapason »). Le nom vit dans une seule constante, `NOM`, en tête
de `quiz-commun.js` : la changer suffit (titres de page compris).

## Les pages

| Page | Pour qui | Ce qu'elle fait |
|---|---|---|
| `entrainement.html` | élèves | **La porte de l'accueil du site** (« 🎵 Diapason », bloc *Outils pédagogiques*). Les sections, puis les chapitres, puis les quiz : un clic mène à la salle du quiz en mode seul (`?salle=…&seul=1`), sans salle d'attente. Lit `quiz_catalogue` (051) : titres et codes de salle, jamais une question. |
| `index.html` | élèves | Entrer le code (ou arriver par le QR code de la partie, `?pin=…`) et un pseudonyme, puis jouer. Par le **QR code fixe** d'un quiz (`?salle=…`) : attendre le lancement, ou s'entraîner seul. Le jeton reste sur l'appareil : recharger la page ne fait pas perdre la partie. |
| `animer.html` | enseignant | Bibliothèque **en dossiers** (voir plus bas ; « + Quiz » et « Modifier » ouvrent l'éditeur ; import, aperçu avec corrigés, **QR code fixe**, rangement, export, suppression), lancement d'une partie, **écran projeté**. Clavier : Espace / → pour avancer, F plein écran. |
| `editer.html` | enseignant | **L'éditeur** : créer ou modifier un quiz à l'écran, les huit types de questions (voir plus bas). `?quiz=<id>` modifie, `?dossier=<id>` crée dans ce dossier. |
| `stats.html` | enseignant | Par partie : réussite par question (répartition, temps moyen), par notion, par élève, export CSV. Par quiz : chaque question d'une partie à l'autre. **Entraînement hors classe** à part : qui a refait quel quiz, avec quel résultat. |

## Les dossiers et le filigrane (051)

À la racine, **une section par classe** (2de PC, 2de SNT, 1re ES, Tle ES, CFA,
BTS MS), illustrée par le visuel de sa porte sur l'accueil du site — pour le
BTS MS, des tourbillons de Kármán photographiés par la NASA (domaine public,
`assets/img/quiz/sections/CREDITS.txt`). Dans chaque section, **un dossier par
chapitre** ; on peut emboîter plus loin.

- **Créer** : « + Nouvelle section » (racine) ou « + Dossier » (dans un dossier).
  Tout enseignant crée ; seul l'auteur d'un dossier — ou le gestionnaire — le
  modifie ou le supprime. Un dossier qui a des sous-dossiers ne se supprime pas ;
  ses quiz reviennent « sans dossier ».
- **Image en filigrane** : un visuel du site d'un clic, un chemin
  (`assets/img/…`), une adresse https, ou une image de l'ordinateur (réduite à
  720 px et ~40 Ko par la page, rangée en base). Elle se pose d'elle-même,
  pâle et désaturée, derrière le dossier ouvert, dans les vignettes de ses
  chapitres, derrière l'**écran projeté** du quiz et sur la page d'entraînement.
  Un dossier sans image prend celle de son parent.
- **Visible des élèves** (case du dossier) : décochée, le dossier et tout ce
  qu'il contient sortent de la page d'entraînement. Un quiz seul se retire par
  « Ranger » → « Proposé à l'entraînement ».
- **Ranger** un quiz : bouton de sa carte. Un fichier **déposé pendant qu'un
  dossier est ouvert** y est rangé, s'il ne porte pas son propre chemin.

## L'éditeur (`editer.html`)

Crée et modifie un quiz sans passer par un fichier. Ce qu'il enregistre est
exactement le format de fichier décrit plus bas (il passe par `quiz_importer`),
donc un quiz écrit à l'écran s'exporte, et un fichier importé se retouche ici.

- **En haut**, le quiz : titre, description, niveau, matière, dossier,
  « Proposé à l'entraînement », « Partagé avec les collègues ». L'identifiant
  (`slug`) se tire du titre à la création, puis ne change plus.
- **À gauche**, les questions : ouvrir, monter / descendre (ou glisser),
  dupliquer, supprimer ; « + Question » propose les huit types. Un ⚠ signale
  une question à corriger ou « à vérifier ».
- **À droite**, la question ouverte : énoncé (`$…$` pour les formules,
  `**gras**`), temps, et les champs propres au type — bonnes réponses cochées
  et « pourquoi » de chaque réponse fausse (QCM, vrai/faux), valeur, tolérance
  en %, unités, autres écritures et pièges (valeur), éléments dans le bon
  ordre (remise en ordre), paires (association), réponses acceptées, indice et
  pièges (mot), échelle, tolérance et marge (curseur), **zones justes tracées
  au doigt ou à la souris sur l'image** (zone). Le volet « Correction, image,
  repères » (« Correction, indice, image, repères ») porte l'indice payant, la
  case « Calculatrice », le point de cours, la notion, le niveau, le BO, l'image
  de l'énoncé, l'image de la correction, l'image à fournir et le point à
  vérifier. Une remise en ordre a en plus les deux libellés de son échelle. Changer de type garde l'énoncé et ce qui se
  transpose (QCM ↔ vrai/faux, valeur ↔ curseur…).
- **Sous la question**, l'aperçu : l'écran projeté, correction affichée,
  à chaque frappe. « Tester » montre tout le quiz ainsi.
- **Enregistrer** (ou Ctrl + S) fait d'abord juger chaque question par la base
  (`quiz_question_invalide`) ; une question refusée s'ouvre avec son erreur, et
  rien n'est écrit. L'éditeur refuse en plus une réponse de QCM ou un élément à
  ordonner laissé vide. Un brouillon reste sur l'appareil tant que rien n'est
  enregistré ; fermer l'onglet avec des modifications demande confirmation.
- Le quiz d'un collègue s'ouvre en **lecture seule** : « Dupliquer pour moi »
  en fait une copie à soi.

## Le pari de confiance

Option du lancement (« pari de confiance ») : l'élève coche « Je suis sûr de
moi » — bonus de 25 % si c'est juste, 200 points perdus sinon. **Avec le pari,
une réponse unique se choisit puis s'envoie** : toucher une réponse la
sélectionne (un autre toucher la remplace), l'élève coche ou non le pari, puis
touche **Envoyer** (demande des BTS MS, 22/11/2026). **Sans pari**, une réponse
unique part dès qu'on la touche. Les autres types de question ont toujours leur
bouton « Envoyer », posé sous la case du pari.

## La mise libre (062, à l'essai)

Demande d'élèves (13/12/2026), mise en place à l'essai : Loïc n'est pas sûr
qu'il soit bon de faire parier les élèves, on verra à l'usage. Option du
lancement, **à la place** du pari de confiance (les deux cases s'excluent, et
la base garde la mise si les deux arrivent). À chaque question, l'élève règle
sa **mise** de 0 à son score du moment (curseur, boutons Rien, ¼, ½, Tout) :

- juste : les points du chrono **plus 25 % de la mise** ;
- faux, ou juste en partie : la **mise est perdue** (les points partiels
  restent comptés) ;
- à 0 point, il n'y a rien à miser : la case le dit.

C'est la **base** qui borne la mise au score (somme des questions précédentes,
jamais moins que 0) et compte les points (`quiz_repondre`, paramètre
`p_mise`) : une mise trafiquée dans le navigateur est ramenée au score, une
mise négative est ignorée. Avec l'indice, les gains (chrono et bonus de la
mise) sont divisés par deux ; une mise perdue l'est en entier. Comme pour le
pari, une réponse unique se choisit puis s'envoie. La mise retenue est gardée
en base (`quiz_reponses.mise`), rappelée à l'envoi et à la correction ; le
suivi de l'enseignant (`quiz_suivi`) la reçoit, l'écran projeté ne l'affiche
pas encore.

## L'indice payant (053)

Une question qui porte `indice` affiche sur le téléphone une case « 💡 Indice ».
Cochée, la base **enregistre la prise** (table `quiz_indices`) puis rend le
texte (`quiz_indice`) : avant, le téléphone ne sait qu'une chose, qu'il existe
un indice — l'inspecteur du navigateur n'en livre rien. Un indice pris ne se
rend pas, et ne se prend plus une fois la réponse envoyée.

Les **gains** de la question sont divisés par deux : chrono, bonus du pari
(+25 %) et points partiels compris. Un pari perdu coûte toujours 200 points :
l'indice n'achète pas l'assurance. Même règle en entraînement seul. L'écran
projeté annonce l'indice pendant la question **sans jamais le projeter**, compte
ceux qui l'ont pris, et le montre à la correction ; les statistiques d'une
partie ont une colonne « 💡 Indice pris ».

## Le QR code fixe d'un quiz (salle permanente)

Chaque quiz a un **code de salle** de 6 caractères qui ne change jamais
(bouton « QR code fixe » de la bibliothèque, image PNG à télécharger). On le pose
sur une diapositive ou une fiche ; le PIN, lui, est tiré à chaque lancement.

- **En classe** : l'élève scanne, donne son nom et **attend** (la page redemande
  toutes les 3,5 s). Dès que l'**auteur** du quiz le lance, tous ceux qui
  attendaient entrent dans la partie ; les retardataires entrent directement.
  Relancer le même quiz ferme la salle d'attente abandonnée : le QR code mène
  toujours à la dernière partie ouverte. Un collègue qui lance le quiz partagé
  garde son PIN.
- **Sans partie ouverte** (à la maison) : bouton « S'entraîner seul ». L'élève
  avance lui-même, la base juge toujours, la correction s'affiche après chaque
  réponse (`quiz_entrainer`, `quiz_solo`). Ces parties (`mode = 'solo'`) sont
  rangées chez l'auteur, à part des parties de classe. Garde-fou : 200
  entraînements par heure et par quiz.

Comptes enseignants : ceux du tableau de bord (`enseignants`). Aucun compte neuf.

## Ce qui est garanti par la base, pas par l'écran

- Les **bonnes réponses ne quittent jamais la base** avant la correction d'une
  question : l'élève reçoit l'énoncé et les choix, la base juge et compte les
  points avec **son** horloge (1 000 points au plus, la moitié perdue au fil du
  chrono). Un élève qui ouvre l'inspecteur n'y lit rien.
- Un élève ne touche aucune table : huit fonctions seulement
  (`quiz_rejoindre`, `quiz_etat`, `quiz_repondre`, `quiz_renommer` — « Ce
  n'est pas mon nom » change le pseudo du même joueur, 048 —, `quiz_indice`
  — l'indice payant, 053 —, et pour le QR code fixe `quiz_salle`,
  `quiz_entrainer`, `quiz_solo`).
- L'indice et l'image de correction ne sortent pas pendant la question : le
  premier seulement pour l'élève qui l'a payé, la seconde à la correction.
- Un enseignant ne voit que **ses** parties ; les quiz sont partagés entre
  collègues (`partage`), modifiables par leur seul auteur.
- RGPD : pseudonyme seulement (« prénom + initiale »), retirable par
  l'enseignant ; **remplacé par #1, #2… trente jours après la partie**.

## Temps réel

L'écran projeté diffuse un « réveil » sans contenu sur le canal de la partie
(Supabase Realtime) ; chaque téléphone relit alors son état. Si le wifi bloque
les WebSocket, la page relit l'état toutes les 1,5 s : le jeu marche quand même.

## 🔴 Les sources des quiz ne vont pas dans le dépôt

Le dépôt est public : un fichier de quiz y exposerait ses corrigés. Les sources
vivent dans **`_quiz/`** (ignoré par Git, sur le PC de Loïc) et entrent en base
par **« Importer »** dans `animer.html`. Ré-importer un fichier (même `slug`)
met le quiz à jour ; les parties déjà jouées gardent leur copie des questions.

Avant d'importer, relire un fichier hors ligne :
`python _outils/tests/quiz-base.py _quiz/<dossier>/*.json`
(chaque question passe par le même validateur que la base).

## Le format d'un fichier de quiz

```json
{
  "slug": "bts-ms-energie-puissance",
  "titre": "Énergie et puissance",
  "niveau": "BTS MS 1re année",
  "matiere": "Physique-chimie",
  "description": "Après la séance 3",
  "partage": true,
  "salle": "MS2AQM",
  "dossier": ["BTS MS", "Énergie"],
  "questions": [ … ]
}
```

`dossier` (facultatif, 051) range le quiz : un chemin de noms depuis la
section, `["2de SNT", "Le Web"]`. Chaque nom se cherche par le nom **ou le
sigle** du dossier (casse ignorée) ; ce qui manque est créé. Sans `dossier`, un
quiz réimporté reste où on l'a rangé. `catalogue` (facultatif, vrai par défaut)
le propose à l'entraînement des élèves.

`salle` (facultatif) fixe le code du QR code fixe : 6 caractères parmi A-Z et
2-9, sans I, L ni O. Le QR code se prépare ainsi avant l'import, et reste
valable si le quiz est supprimé puis réimporté. Sans `salle`, la base en tire un.

Champs communs à toutes les questions :

| Champ | Rôle |
|---|---|
| `type` | `qcm`, `vf`, `num`, `ordre`, `zone`, `assoc`, `mot`, `curseur` ; `reglage`, `axe`, `tri` (073) ; `legende`, `protocole`, `vecteur` (074) |
| `enonce` | Texte. Formules LaTeX entre `$…$` (KaTeX, `\ce{}` de mhchem compris), `**gras**`, retour à la ligne. `\$` pour un dollar. |
| `temps` | Secondes, de 5 à 240 (20 par défaut) |
| `notion` | Sert au bilan de l'élève et aux statistiques par notion |
| `bo` | Ligne du référentiel (capacité exigible) |
| `niveau` | 1 restitution, 2 application, 3 raisonnement |
| `cours` | Le point de cours affiché à la correction |
| `revoir` | `{ "texte": "S5 · Le routage", "lien": "pages/2nde-snt-t1-internet.html#etape-t1-routage" }` — la partie du cours qui réexplique (052). Montrée à l'élève qui se trompe, à la correction, et dans son **bilan de fin**, sous chaque notion ratée (« Revoir : … → », sans doublon). `#sN` vise une séance, `#etape-<clé>` une étape (`data-cle` de la page : le moteur des séquences la déplie et la surligne ; une étape encore verrouillée renvoie à sa séance). Plan des clés : `python -I -X utf8 _outils/kahoot/plan_cours.py`. Contrôle des liens : `_outils/kahoot/verifier_revoir.py`. |
| `image` | `{ "src": "assets/img/quiz/…/x.jpg", "alt": "…" }` — chemin depuis la racine du site, ou adresse `https` |
| `image_correction` | `{ "src": "…", "alt": "…" }` — un schéma qui accompagne la solution, montré **à la correction seulement** (téléphone, écran projeté, aperçu de l'éditeur) (053) |
| `indice` | **Indice payant** (053) : un texte, formules `$…$` comprises (800 caractères au plus). Sur le téléphone, une case « 💡 Indice — la question ne rapportera que la moitié des points » ; cochée, l'indice s'affiche et les gains de la question sont **divisés par deux** (voir plus bas). Ne pas confondre avec `mot.indice`, le petit texte gratuit sous le champ d'une question « mot ». |
| `calculatrice` | `true` (053) : un bouton « 🧮 Calculatrice » sur le téléphone — calculatrice de collège (fraction à vraie barre, x², × 10ⁿ, parenthèses), qui tourne sur l'appareil sans rien envoyer ; « Utiliser ce résultat » le recopie dans le champ d'une question `num`. |
| `image_attendue` | Description d'une image à fournir : affichée en cadre de réservation dans l'aperçu, **jamais** aux élèves |
| `a_verifier` | Point à relire : signalé dans la bibliothèque et l'aperçu |

Selon le type :

- **`qcm`** — `options` (2 à 6), `correct` : liste d'indices (`[2]`, ou `[0, 2]`
  pour plusieurs bonnes réponses : l'élève coche puis valide), `pourquoi` : un
  message par option fausse (`null` pour la bonne).
- **`vf`** — `correct` : `[0]` (vrai) ou `[1]` (faux), `pourquoi` comme le QCM.
- **`num`** — `num` : `valeur`, `tolerance` (relative : `0.02` = 2 %), `unite`,
  `unites` (les choix proposés, distracteurs compris), `autres`
  (`[{ "valeur": 70.6, "unite": "km/h" }]` : une écriture juste dans une autre
  unité), `pieges` (`[{ "valeur": 9.81, "message": "…" }]` : une erreur attendue
  et son explication), `message_unite` (bonne valeur, mauvaise unité). Sur le
  téléphone, la valeur se tape avec une virgule ; le bouton « × 10ⁿ » ouvre
  un petit champ d'exposant écrit en exposant, et deux boutons ± donnent le
  signe (le clavier numérique de l'iPhone n'a pas de moins). La page envoie
  toujours un nombre : la base juge comme avant.
- **`ordre`** — `items` : 2 à 8 textes **dans le bon ordre** ; la base les
  mélange à chaque partie. Le téléphone ne reçoit que des positions mélangées :
  l'inspecteur du navigateur ne livre pas l'ordre juste. L'élève range les
  étiquettes **en les faisant glisser** (doigt ou souris), ou par ▲ ▼ et les
  flèches du clavier. `echelle` (facultatif, 053) : `["la plus petite", "la
  plus grande"]`, les libellés du haut et du bas de l'échelle dessinée à côté
  de la liste ; sans elle, « en premier » / « en dernier ».
- **`zone`** — `zone` : `src`, `alt`, `cibles` : rectangles en % de l'image
  (`{ "x": 10, "y": 20, "l": 15, "h": 10 }`).
- **`assoc`** — `paires` : 3 à 6 paires `["gauche", "droite"]`. La colonne de
  droite est mélangée à chaque partie. **Points partiels** : 2 paires justes sur
  4 rapportent la moitié des points (« Presque ! ») ; relier deux fois le même
  élément ne rapporte rien.
- **`mot`** — `mot` : `acceptes` (les réponses justes ; la première est montrée
  à la correction), `pieges` (`[{ "mot": "oxygène", "message": "…" }]`),
  `indice` (affiché sous le champ). Comparaison sans majuscules, accents ni
  ponctuation ; les chiffres en indice valent des chiffres (CO₂ = CO2).
- **`curseur`** — `curseur` : `min`, `max`, `pas`, `valeur`, `tolerance`
  (absolue, dans l'unité : tous les points), `marge` (absolue : des points
  partiels décroissants jusque-là ; 3 × la tolérance par défaut), `unite`.
- **`reglage`**, **`axe`**, **`tri`** (073) et les champs `son`, `devoile`,
  `lignes` : leur format est écrit en tête de
  `bdd/schema/073-quiz-types-nouveaux.sql`.

Les trois types du 074 s'écrivent dans le fichier : l'éditeur les garde et les
nomme, il n'a pas de formulaire pour eux. Tous les trois donnent des **points
partiels**, et ce que l'élève a posé sans l'envoyer part à la fin du temps.

- **`legende`** — « Légende le schéma » : des étiquettes à poser sur les repères
  numérotés d'une image.

  ```json
  "legende": {
    "src": "assets/img/quiz/…/dosage.svg", "alt": "Une fiole jaugée et une balance",
    "points": [{ "x": 23.5, "y": 40, "t": "fiole jaugée" }, { "x": 78, "y": 45, "t": "balance" }, …],
    "leurres": ["bécher"]
  }
  ```

  3 à 8 `points`, `x` et `y` en % de l'image ; 0 à 3 `leurres` (facultatif).
  Textes tous différents, 40 caractères au plus. **L'image ne porte ni numéro ni
  mot** : Diapason dessine les repères, et écarte ceux qui se toucheraient (un
  petit trait ramène au point exact). Le titre et `alt` ne donnent pas la
  réponse : `alt` part pendant la question. Un point par repère juste.
- **`protocole`** — « Monte le protocole » : choisir les étapes, les ranger,
  laisser les intrus.

  ```json
  "protocole": {
    "etapes": ["Peser le solide dans une coupelle.", "Verser le solide dans la fiole.", "Compléter jusqu'au trait de jauge."],
    "intrus": [["Chauffer la fiole jaugée.", "Une fiole jaugée ne se chauffe pas : son volume changerait."]]
  }
  ```

  3 à 7 `etapes` **dans le bon ordre** ; 0 à 4 `intrus`, chacun avec son
  pourquoi, montré à la correction. Textes tous différents, 110 caractères au
  plus. Points : la plus longue suite d'étapes dans le bon ordre, moins le nombre
  d'intrus posés, jamais sous 0, sur le nombre d'étapes. Un seul ordre est jugé
  juste : deux étapes qui pourraient s'échanger se réunissent en une seule.
- **`vecteur`** — « Trace la flèche » : une flèche à tirer sur un quadrillage.

  ```json
  "vecteur": {
    "l": 14, "h": 9, "origine": [3, 6], "valeur": [4, -3], "tolerance": 0.5,
    "nom": "∑F", "echelle": "1 carreau pour 100 N",
    "donnes": [{ "de": [3, 6], "v": [4, 0], "nom": "F", "indice": "1", "couleur": "violet" },
               { "de": [3, 6], "v": [0, -3], "nom": "F", "indice": "2", "couleur": "bleu" }],
    "pieges": [{ "v": [4, 3], "message": "La seconde force est vers le haut." }]
  }
  ```

  Tout se compte en carreaux, `x` vers la droite, **`y` vers le bas**. `l` et `h`
  de 3 à 40 ; `tolerance` de 0 à 5 (0,5 par défaut) ; `pas` : 1, ou 0,5 pour les
  demi-carreaux. `donnes` : 0 à 4 flèches déjà tracées, `couleur` parmi `violet`,
  `rouge`, `bleu`, `vert`, `or`. `indice` (16 caractères au plus), `echelle` et
  `pieges` sont facultatifs. Un `nom` s'écrit sans flèche (`F`, `v`, `AB`, `∑F`) :
  Diapason la dessine au-dessus des lettres, et sur le F seul pour `∑F`. Deux
  points : la direction et le sens (à 8° près), la norme (à la tolérance près).
  La réponse est juste si la pointe tombe à la tolérance près ; les deux bonnes
  mais la pointe à côté rapportent trois quarts des points. Quand `nom`
  commence par `∑` et que les `donnes` s'ajoutent jusqu'à `valeur`, la correction
  montre la construction bout à bout.

## Bancs d'essai

- `python -X utf8 _outils/tests/quiz-base.py` — 047, 048, 051, 052, 053 et 062
  sur un Postgres local jetable, chacun rejoué deux fois, puis tous les contrôles
  (fuites de correction, chrono, pari, unités, pièges, ordre, zone, exclusion,
  anonymisation, cloisonnement ; `quiz-indice.test.sql` : indice non divulgué
  avant demande, gains divisés par deux avec et sans pari, en solo, champs 053
  au validateur ; `quiz-mise.test.sql` : mise bornée au score, +25 % si juste,
  perdue sinon, avec indice, réponse partielle, partie sans l'option ;
  `quiz-legende.test.sql` : les trois types du 074, rien de la réponse pendant la
  question, points partiels, réponses fabriquées, droits).
  **Rejouer 053 recrée l'ancienne `quiz_repondre` : rejouer 062 après, puis 073,
  puis 074.** Rejouer 073 seul demande de rejouer 074 juste après.
- `python -X utf8 _outils/tests/quiz-editeur-parcours.py [dossier_captures]` —
  l'éditeur au navigateur : un quiz créé avec une question de chaque type
  (zone tracée à la souris), un enregistrement refusé tant qu'une question est
  incomplète, réouverture, modification, réordonnancement, lecture seule et
  copie d'un quiz de collègue ; en base, les huit questions passent le
  validateur et leur bonne réponse est jugée juste.
- `python _outils/tests/quiz-dossiers-parcours.py [dossier_captures]` — les
  dossiers (051) au navigateur : sections, import rangé par chemin, filigrane
  (page et écran projeté), création et rangement, section masquée, page
  d'entraînement sur téléphone jusqu'à l'entraînement seul, porte de l'accueil.
  Mesure aussi que le PIN tient dans l'affiche en 1280 × 720.
- `python _outils/tests/quiz-parcours.py [dossier_captures]` — un écran
  enseignant et une classe de téléphones jouent un quiz complet au navigateur,
  **sur la vraie logique SQL** (Postgres local), temps réel compris : indice
  pris avec pari, calculatrice avec une fraction, saisie en × 10ⁿ, ordre glissé
  au doigt, à la souris et au clavier, images de l'énoncé et de la correction ;
  puis la salle permanente, et une partie en mise libre (une mise gagnée, une
  mise perdue, points vérifiés en base). Aucune requête ne sort de la machine. Demande `psycopg` (voir l'en-tête du script).
- `python -X utf8 _outils/tests/quiz-legende-parcours.py [dossier_captures] [classe|fin|solo]` —
  les trois types du 074 au navigateur, au doigt, sur deux iPad et un téléphone,
  avec l'écran projeté en 1280 × 720 (`classe`) ; la réponse qui part toute seule,
  le pari et la mise libre (`fin`) ; un entraînement au clavier seul (`solo`).
  Chaque `quiz_etat` reçu pendant une question est relu : rien de la réponse.
- `python -X utf8 _outils/tests/quiz-affichage.py <quiz.json> <sortie> [k/n] [motif]` —
  l'écran projeté, **chaque question de chaque quiz**, en vue question puis
  correction, sous six tailles d'écran (1024 × 768, 1280 × 720, 1920 × 1080,
  navigateur hors plein écran) : texte posé sur un autre texte ou une image,
  texte coupé, défilement, formule illisible. `<quiz.json>` = export de la base
  (`supabase db query --linked -o json`), il porte les corrigés : hors du dépôt.
  Le 13/12/2026, sur 54 quiz (939 questions) : plus aucune superposition.

## Pas encore là

Ordre des dossiers à la main (ils suivent leur ordre de création), déplacer
un dossier ailleurs depuis l'écran. Déposer une image depuis l'ordinateur dans
l'éditeur (aujourd'hui : un chemin du site ou une adresse https). Ressentis, « garder pour réviser », carnet perso,
comptes élèves et suivi d'une séance à l'autre. Cahier des charges complet :
archive `quiz-appli-export` (Téléchargements).
