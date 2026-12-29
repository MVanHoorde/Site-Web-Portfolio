# `formation/` — l'espace de la formation « IA & pédagogie » (18/12/2026)

Espace en ligne ouvert avec la séance des collègues (enseignants **et** vie
scolaire), et **lieu qui dure** : rendez-vous, comptes rendus,
découvertes, projets d'équipe, demandes de chacun. Des QR codes affichés dans
les espaces communs y mènent.

Cadrage : `_suivi/FORMATION-IA-cadrage.md`. Ce fichier-ci est le **contrat technique** :
comment une démo et sa fiche sont faites.

## Les pages

| Page | Rôle |
|---|---|
| `index.html` | **L'accueil, la page envoyée par mail** : trois questions qui proposent cinq fiches, les plus aimées du 18/12, les dix thèmes, le dépôt, les rendez-vous, les projets (`assets/accueil.js`) |
| `decouvrir.html` | Le hub : dix thèmes (« Manipuler pour comprendre »…), filtre par pôle, recherche, favoris ♥ |
| `carnet.html` | Le carnet de notes vocales de Loïc, une note par fiche ; ouvert depuis `seance/lancer.html`, où mène le bouton « Séance IA » du tableau de bord (gestionnaire seul) |
| `fiche.html?f=NN` | Une fiche : le contexte, les liens en gros, les étapes ou les images, la démo, quatre cartes courtes, puis la chronologie de l'année |
| `textes.html` | Le cadre du ministère, l’IA Act, le RGPD : l’essentiel et les originaux (`documents/`) |
| `quelle-ia.html` | Quelle IA pour quoi ? Un besoin, un outil, les règles, les sources (`donnees/quelle-ia.js` ; partagé avec la séance) |
| `ensemble.html` | On continue ensemble : la page des QR codes. Le dépôt (besoin, envie, rendez-vous, commentaire : `donnees/depot.js`) écrit dans la salle `HUB` (063) ; les rendez-vous, les projets et « Ce que vous m'avez dit » viennent de `donnees/vie.js` |
| `depots.html` | Les messages reçus, pour Loïc seul (session du tableau de bord) : trier, marquer « fait », exporter, copier sans les noms, effacer. Ouverte depuis `seance/lancer.html` |
| `questionnaire.html` | Ce que vous m'avez dit : les totaux du questionnaire de novembre, et ce que Loïc en a fait |
| `affiche.html` | L'affiche A4 et quatre petites à découper, avec le QR vers `ensemble.html` (hors navigation) |
| `coulisses.html` | Comment c'est fait : les chiffres de l'année, les échecs, la méthode, le RGPD |
| `avenir.html` | Et vous ? Vos favoris, vos idées, la suite |
| `seance/` | La séance du 18/12 pilotée sur tablettes (conducteur, projection, iPad) : voir `seance/LISEZMOI.md` |
| `seance/modeles/` | « Déjà essayé » : huit demandes (la Lune et sept matières ou services) confiées à plusieurs modèles de Claude, pages brutes, avec durée, prix et erreurs trouvées. `#maths-opus`, `#lettres-haiku`… ; `#haiku` à `#fable` ouvrent la Lune |

**29 fiches.** Leurs textes vivent dans `donnees/textes.json`, leurs démos dans
`demos/NN-slug/`. Une fiche peut montrer plusieurs démos, en onglets. Un ancien
numéro mène à la fiche qui l'a repris (`?f=13` ouvre la 06) : `anciens` dans
`textes.json`, `window.FORMATION_ALIAS` une fois assemblé, lu par
`assets/volets.js`.

**Faire vivre le hub** : ajouter une entrée en tête de la bonne liste de
`donnees/vie.js` (son en-tête donne la forme de chacune), relire, publier. Une
date passée quitte la page d'elle-même ; son bouton « Je viens » ouvre le dépôt
déjà rempli. Un travail mené avec un collègue va dans `projets` : le besoin, ce
qu'on a construit, ce que ça donne, avec son accord et sans son nom.

**Jusqu'à quand** : `donnees/ouverture.js`, une ligne (`jusquau`). Le lendemain,
les fiches et la bibliothèque laissent la place à un mot qui mène au dépôt ; le
dépôt, les rendez-vous et les projets restent. C'est une porte, pas un verrou :
le dépôt Git est public et une démo ouverte par son adresse répond toujours. Le
mode audit et une tablette en séance passent outre.

🔴 Aucun nom d'élève ni de collègue : le dépôt est public. Une
demande reçue ne s'y recopie qu'avec l'accord de son auteur. Lire les
demandes : `depots.html`. La copie pour Claude n'y prend que les messages du
nouveau dépôt, sans les noms : leur formulaire l'annonce. Les idées de la séance
et les mots sur les fiches promettaient « seul à lire » : ils n'y entrent jamais.

**« Une remarque ? »** (`assets/coin.js`) : le bouton 💬 en bas à droite de toutes
les pages, et dans la barre de la visionneuse. Même circuit, même lecture.

**Rien ne quitte la tablette**, sauf les messages que l'on envoie soi-même :
« À vous » (`ensemble.html`) et « Votre mot » (✍️) sur une fiche
(`assets/avis-fiche.js`, avec ♥ et 👎). Les deux passent par
`window.FormationEnvoi` (`assets/envoi.js`) et arrivent dans la salle `HUB`
(063) ; pendant la séance, les avis passent par la tablette, vers la balade. En
cas de panne, la fenêtre le dit et propose de copier le message.

Communs : `assets/formation.js` (données, favoris, remarques d'audit, en-tête,
pied) et `assets/formation.css` (style EMC, chargé après `../assets/css/emc.css`).
`assets/seance-pont.js` (chargé par `decouvrir.html` et `fiche.html`) : pendant
la séance, les ♥ « Ça me parle » d'une tablette partent à l'écran, sans nom ;
hors séance, il ne fait rien. Sa pastille ramène à la séance et ouvre le
formulaire « Mon idée » (`seance/participer.html?…&idee=1`).

**La charte de l'établissement** (14/12, toute présentation dans le cadre de
l'établissement la suit) : `formation.css` pose sur `:root` les jetons
`--ch-marine` `#2A3058`, `--ch-vert` `#038C75`, `--ch-saumon` `#F5A590`,
`--ch-jaune` `#FFCE44`, `--ch-rouge` `#D2555E`, `--ch-gris` `#EDEDED`, et des
teintes « fortes » pour le texte blanc (contraste mesuré). Les variables
d'`emc.css` ne sont redéfinies que dans `body.f-page` : la séance et l'EMC n'en
héritent pas. Barre marine avec le logo court, pied avec le logo complet,
coups de cœur en jaune, bouton principal en vert, cœurs en rouge ; les dix
portes prennent les couleurs de la charte ou leurs mélanges. Logos (900 px,
fond transparent) dans `assets/img/` : jamais déformés (hauteur seule fixée),
zone vide autour. 🔴 **Jamais le nom de l'établissement en texte** : le logo
suffit (un garde-fou bloque l'écriture du nom). Cibles tactiles : 44 px.
Détail et règles : `seance/CONTRAT.md` § 5.
Données : `donnees/textes.json` (les textes), `donnees/cadre.json` (portes, pôles,
chiffres) et un `fiche.json` par démo, assemblés dans `donnees/fiches.js` par

    node _outils/formation/assembler.mjs      (depuis la racine du dépôt)

🔴 `donnees/fiches.js` est **généré** : ne jamais l'éditer à la main.

**Mode audit** (pour Loïc) : `?audit=1` sur n'importe quelle page (mémorisé ;
`?audit=0` l'éteint). Chaque fiche montre alors le bouton « Relue par Loïc »,
l'avancement « n sur 29 » (`localStorage` `formation.relues`) et un champ de
remarque gardé sur l'appareil ; le hub exporte toutes les remarques en Markdown.
Relire toujours à la même adresse : serveur local et site en ligne ne partagent
pas ces marques.

🔴 **Les notes d'audit ne sont pas ici.** Tout ce qui est dans `formation/` et
`_suivi/` est servi en ligne. Les notes des pages vivent hors du dépôt, sur le PC
de Loïc (`_pages.json`, dossier donné par la variable `FORMATION_AUDIT` ou par la
valeur par défaut d'`assembler.mjs`). L'assembleur en tire
`donnees/audit-local.js`, **ignoré par Git**, que le mode audit ne charge que sur
`127.0.0.1` ou `localhost`.

## Les textes : `donnees/textes.json`

La seule source de ce qu'un collègue lit sur une fiche. 🔴 **Chaque phrase vient
des notes de Loïc ou d'un fait vérifiable**, et c'est Loïc qui valide. Le moins de
texte possible. Pas de coût, pas de temps passé, pas de nom d'élève, de collègue
ni d'établissement, pas d'adresse dans une matière que Loïc n'enseigne pas.

| Champ | Ce que c'est | Limite |
|---|---|---|
| `titre` | Ce que l'on peut faire, dans n'importe quelle matière | 56 caractères |
| `court` | Le nom dans la chronologie | 28 caractères |
| `exemple` | « Mon exemple » : le cours d'où il vient | 16 mots |
| `portes`, `poles` | Identifiants de `cadre.json` ; la première porte est la principale | 1 au moins |
| `quand` | `AAAA-MM`, d'après la première trace datée | |
| `phrase` | Le contexte | 46 mots |
| `liens` | Les gros boutons : `texte`, `chemin` ou `url`, et `geste` (ce qu'il faut toucher). Le premier est le principal | 12 et 14 mots |
| `construit` | `titre` et `puces` numérotées | 5 puces, 26 mots |
| `etapesTitre`, `etapes`, `conclusion` | Un déroulé : `titre`, `duree`, `texte`, `images` | 34 mots par étape, 30 pour la conclusion |
| `images` | `chemin`, `alt`, `legende` | légende de 14 mots, fichier de 200 Ko |
| `demos` | Les démos à montrer, par numéro ; `nom` quand il y en a plusieurs | |
| `marche`, `peaufiner`, `corrige`, `noms`, `imaginer` | Les cartes : ce qui marche, encore à peaufiner, un bug corrigé, les noms des élèves, on peut imaginer | 4 puces de 26 mots |
| `ailleurs` | D'autres liens, sous un titre | |
| `voir` | Les fiches voisines (« Sur le même fil ») : `fiche`, `raison`. La fiche ouverte garde un bouton de retour (`?de=NN`) | 4 fiches, 8 mots par raison |

Tous sont facultatifs, sauf les sept premiers (de `titre` à `phrase`). Un champ
inconnu, une longueur dépassée, une image ou un lien introuvable, une balise HTML :
l'assembleur s'arrête et n'écrit rien. Un lien mène au dépôt ou à
`https://mvanhoorde.github.io/`, jamais ailleurs.

**Ajouter une fiche** : une entrée dans `fiches`, un `court`, un `quand`, puis
corriger le total attendu dans l'assembleur. La chronologie se complète seule.

### Le rendu : `assets/fiche.js` et `assets/fiche.css`

- **Ordre** : contexte, liens, construction, étapes, images, démo, cartes,
  chronologie (la fiche ouverte y est en avant), mention « analyse provisoire »,
  fiche précédente et suivante.
- **Un univers fermé** : aucun lien n'ouvre d'onglet. Liens et images s'ouvrent
  dans la visionneuse, un cadre plein écran avec « ← Revenir à la fiche » et
  « ✕ Fermer ». C'est une simple couche, jamais un `<dialog>` : sur iPad,
  `showModal()` fait sauter la page.
- **« ← Tous les outils »** reste visible en haut. Il revient là où l'on était
  dans le hub, filtres compris.
- **Coup de cœur** : l'étoile, si la fiche est dans `donnees/coups-de-coeur.js`.

## Le carnet de notes

`carnet.html` enregistre la dictée du navigateur sur l'appareil
(`localStorage` `formation.carnet`) et l'envoie dans la table
`messages_gestion` (038) avec la session du tableau de bord (12 h). Rien à
coller en base. Pour relire les notes, en lecture seule :
`select ou, message from public.messages_gestion where ou like 'Carnet séance IA%' order by ou`.

## Une démo
Un dossier `demos/NN-slug/` par réalisation (NN = numéro de la réalisation) :

    demos/33-signalements/
      fiche.json      la démo (schéma plus bas) ; aucun texte de la fiche
      index.html      l'entrée de la démo
      eleve.html      (facultatif) une vue dans son propre fichier
      …               ce dont la démo a besoin, et rien d'autre

**Le principe, voulu par Loïc : cloner, pas renvoyer.** Une démo montre un
morceau du **vrai** code, avec des données fictives. Deux façons :

1. **Charger le vrai fichier** du site par un chemin relatif
   (`../../../assets/js/sequence-snt.js?v=68`). C'est le mieux : la démo
   vieillit avec le site.
2. **Recopier** une fonction ou des styles, avec en tête le commentaire
   `/* repris de <chemin> (<fonction>) */`, puis la brancher sur la fausse base.

Le lien vers la version complète va dans `liens` (`textes.json`), pas dans la démo.

### Le cadre commun : `assets/demo.js` + `assets/demo.css`

Sur `<html>` :

    <html lang="fr" data-demo="33-signalements" data-vues="prof,eleve"
          data-fichiers="eleve:eleve.html">

- `data-demo` = le nom du dossier ;
- `data-vues` = les vues, la première par défaut ; `?vue=` choisit ;
- `data-fichiers` (facultatif) = une vue servie par un autre fichier, quand
  elle charge un moteur qui prend toute la page. Chaque fichier de la démo porte
  les trois mêmes attributs ; le mauvais fichier passe la main au bon.

Vues connues : `eleve`, `prof`, `projection`, `collegue`, `gestionnaire`,
`observateur`, `referent`, `normale`, `pap` (en ajouter une : `demo.js`,
`demo.css`, `formation.js` et `_outils/formation/assembler.mjs`).

Dans une page à plusieurs vues, `data-seulement="prof"` (ou `"prof eleve"`)
n'affiche un élément que dans ces vues.

L'**état partagé** entre les vues (deux cadres côte à côte) :

    Demo.lire(cle, defaut) · Demo.ecrire(cle, valeur) · Demo.ecouter(cle, fn(valeur, distant))
    Demo.evenement('Le professeur a validé : l’élève voit 📬.')   → une ligne sous les cadres
    Demo.reinitialiser() · Demo.vue · Demo.vues · Demo.dansCadre

sessionStorage (préfixe `formation.demo.<id>.`) + BroadcastChannel : rien ne
part sur le réseau, tout s'efface à la fermeture de l'onglet. Hors cadre, un
bandeau « Démo · données fictives » permet de changer de vue ; dans le cadre,
une étiquette discrète. Le bandeau est collant : sa hauteur réelle est dans
`--demo-bandeau-h` (posée par demo.js), et un élément collant de la page s'y
cale par `html.demo-hors-cadre … { top: var(--demo-bandeau-h); }`. La barre
de séance du moteur (`#prog4`) est déjà calée par demo.css.

Dans un cadre, `demo.js` retient aussi `focus()`, `scrollIntoView()` et les
ancres `#…` : seule la démo défile, jamais la fiche autour.

### Le vrai moteur des séquences, sans base : `assets/faux-progression.js`

Le moteur (`assets/js/sequence-snt.js?v=68` + `assets/css/sequence-snt.css?v=56`)
tourne **sans** `progression.js`. Pour qu'il se croie connecté (bouton 🐞,
réponses rédigées, retours du professeur, fenêtre 🎁), charger **après**
`demo.js` et **avant** le moteur :

    <script src="../../assets/demo.js"></script>
    <script src="../../assets/faux-progression.js"></script>
    …la page…
    <script src="../../../assets/js/sequence-snt.js?v=68"></script>

Ne **jamais** charger `progression.js`, `seances-snt.js`, `verrou-snt.js`, ni
les scripts de rappels — sauf la démo 30, dont les rappels sont le sujet :
elle les charge exprès et le dit dans son en-tête. Garder `<input type="checkbox" id="teacherMode" hidden>`
dans la page (le moteur l'exige) et **pas** de `.ens-zone` (le mode enseignant
demande un code qui ne doit pas paraître).

Côté prof, la démo agit sur la même « base » par `window.FauxBase` :
`copies()`, `validerCopie(code, commentaire)`, `signalerCopie(code, commentaire)`,
`rouvrirCopie(code)` (le « Annuler » du prof ; un retour ne s'archive dans
l'historique de l'élève que s'il porte un message, comme le déclencheur de 059),
`signalements()`, `traiterSignalement`, `remettreATraiter`, `accorderBonus`,
`retirerBonus`, `supprimerSignalement`, `repondreSignalement(id, texte)`,
`ouvrirCorrige`, `fermerCorrige`, `progression()`, `semer(cle, valeur)` (amorce
si vide), `profil({...})`. Côté élève, une décision du prof déclenche le vrai
relevé du moteur (📬) ; un +0,5 rouvre la page (🎁 ne s'annonce qu'au chargement).

**Modèle à suivre : `demos/33-signalements/`.**

### Les règles

- **Données fictives, et qui se voient comme telles** : « Élève fictif A »,
  « 2nde démo ». Aucun vrai nom d'élève ni de collègue, aucun vrai pseudo,
  aucune copie réelle d'élève, aucun code de classe ou d'enseignant réel.
- **Rien sur le réseau** : ni CDN, ni Supabase, ni police distante, ni
  iframe tierce (YouTube compris : poser une vignette fixe et dire « en vrai,
  la vidéo se lance ici »). Les bibliothèques déjà auto-hébergées du site
  (`assets/js/vendor/`, `outils/padago/vendor/`) se chargent par chemin relatif.
- **Ne rien écrire dans le `localStorage` du site** : la formation et le site
  partagent la même origine. Une page recopiée qui y écrit (préférences, jeton,
  marques d'audit…) passe par `Demo.lire` / `Demo.ecrire`, sinon la démo
  écraserait les vraies données de l'enseignant (exemples : le jeton de
  Diapason dans la 21, la clé `rappels.audit` dans la 30).
- **Ne rien montrer qui n'existe pas en vrai** comme si cela existait.
- **iPad** : lisible en pleine largeur (1180 px) **et** en demi-écran (≈ 560 px,
  le côte à côte) ; cibles tactiles ≥ 40 px ; focus visible ;
  `prefers-reduced-motion` respecté.
- Une réalisation qui ne s'y prête pas (`type: "aucune"`) n'a pas d'`index.html` :
  sa fiche montre des images du vrai. Un visuel déjà dans le dépôt, ou une
  capture prise avec des données fictives (jamais un écran avec des données
  réelles), rangée dans `formation/demos/<dossier>/captures/`, en WebP de moins
  de 200 Ko.
- Images : celles déjà dans le dépôt, ou les captures décrites ci-dessus, par
  chemin relatif ; jamais d'image dessinée de mémoire (règle du site).

### Tester

    python -X utf8 _outils/formation/tester-demo.py 33-signalements --sortie <dossier-captures>
    python -X utf8 _outils/formation/tester-demo.py --tout --sortie <dossier-captures>

Chaque vue en 1180 et 580 px, puis le banc côte à côte
(`assets/banc-demo.html?d=<dossier>&vues=a,b`) : erreurs de console, requêtes
en échec, **toute requête hors du serveur local**, une capture par cas. Code 1
s'il y a une anomalie. Les scénarios (cliquer, envoyer, vérifier que l'autre vue
a reçu) s'écrivent à part, avec Playwright, sur la même logique.

## `fiche.json`

```jsonc
{
  "id": "33",                       // = préfixe du dossier
  "dossier": "33-signalements",     // = nom du dossier
  "demo": {
    "type": "scinde",               // scinde (côte à côte) | bascule (une vue à la fois) | seule | aucune
    "vues": ["prof", "eleve"],      // = data-vues de l'entrée ; en côte à côte, [gauche, droite]
    "debut": "eleve",               // facultatif : la vue ouverte en premier sur un écran étroit
    "entree": "index.html",         // absent si type aucune
    "consigne": "Le geste à faire, à l'impératif, 32 mots au plus."
  }
}
```

Rien d'autre : l'assembleur refuse tout autre champ. La consigne commence par la
vue sur laquelle on agit d'abord, et reprend les mots exacts des boutons.
