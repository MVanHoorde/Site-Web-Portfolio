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
| `index.html` | Accueil : le fil rouge, les six chemins, quelques chiffres |
| `decouvrir.html` | Le hub : dix thèmes (« Manipuler pour comprendre »…), filtre par pôle, recherche, favoris ♥ |
| `carnet.html` | Le carnet de notes vocales de Loïc, une note par fiche ; bouton « Séance IA » du tableau de bord (gestionnaire seul) |
| `fiche.html?f=NN` | Une fiche : une réalisation, ou plusieurs en onglets ; la démo dans un cadre, mon retour, ce que ça a coûté, les traces |
| `textes.html` | Le cadre du ministère, l’IA Act, le RGPD : l’essentiel et les originaux (`documents/`) |
| `quelle-ia.html` | Quelle IA pour quoi ? Un besoin, un outil, les règles, les sources (`donnees/quelle-ia.js` ; partagé avec la séance) |
| `ensemble.html` | On continue ensemble : la page des QR codes. Contenu : `donnees/vie.js` ; le formulaire « À vous » écrit dans la salle `HUB` (063) |
| `questionnaire.html` | Ce que vous m'avez dit : les totaux du questionnaire de novembre, et ce que Loïc en a fait |
| `affiche.html` | L'affiche A4 et quatre petites à découper, avec le QR vers `ensemble.html` (hors navigation) |
| `coulisses.html` | Comment c'est fait : les chiffres de l'année, les échecs, la méthode, le RGPD |
| `avenir.html` | Et vous ? Vos favoris, vos idées, la suite |
| `seance/` | La séance du 18/12 pilotée sur tablettes (conducteur, projection, iPad) : voir `seance/LISEZMOI.md` |
| `seance/modeles/` | « Déjà essayé » : huit demandes (la Lune et sept matières ou services) confiées à plusieurs modèles de Claude, pages brutes, avec durée, prix et erreurs trouvées. `#maths-opus`, `#lettres-haiku`… ; `#haiku` à `#fable` ouvrent la Lune |

**30 fiches pour 49 réalisations.** `donnees/regroupements.json` dit lesquelles
sont réunies ; l'assembleur le contrôle (total de 30, puces et chiffres repris
des fiches réunies). Les dossiers `demos/NN-slug/` restent en place.
`fiche.html?f=13` ouvre la fiche 06 sur le bon onglet (`window.FORMATION_ALIAS`,
produit par l'assembleur, lu par `assets/volets.js`).

**Faire vivre le hub après un rendez-vous** : ajouter une entrée en tête de la bonne
liste de `donnees/vie.js` (son en-tête donne la forme de chacune), relire,
publier. Une date passée quitte la page d'elle-même ; une liste vide affiche
une phrase. 🔴 Aucun nom d'élève ni de collègue : le dépôt est public. Une
demande reçue ne s'y recopie qu'avec l'accord de son auteur. Lire les
demandes : `seance/LISEZMOI.md`, « Après la séance ».

**Rien ne quitte la tablette**, sauf les messages que l'on envoie soi-même :
« À vous » (`ensemble.html`) et le bouton 🙋 « J'ai vu un bug, j'ai une
question », en bas à gauche de toutes les pages (`assets/question.js`, qui charge
sa feuille de style). Les deux passent par `window.FormationEnvoi` et arrivent
dans la salle `HUB` (063). En cas de panne, la fenêtre le dit et propose de
copier le message.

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
Données : `donnees/cadre.json` (portes, pôles, chiffres) + une `fiche.json` par
démo, assemblées dans `donnees/fiches.js` par

    node _outils/formation/assembler.mjs      (depuis la racine du dépôt)

🔴 `donnees/fiches.js` est **généré** : ne jamais l'éditer à la main.

**Mode audit** (pour Loïc) : `?audit=1` sur n'importe quelle page (mémorisé ;
`?audit=0` l'éteint). Chaque fiche montre alors son statut et un champ de
remarque gardé sur l'appareil ; le hub exporte toutes
les remarques en Markdown. En haut de chaque fiche, le bouton « Relue par Loïc »
et l'avancement « n sur 30 » (`localStorage` `formation.relues`). Relire toujours
à la même adresse : serveur local et site en ligne ne partagent pas ces marques.

🔴 **Les notes d'audit ne sont pas ici.** Tout ce qui est dans
`formation/` et `_suivi/` est servi en ligne. Les notes d'audit vivent hors du
dépôt, sur le PC de Loïc (chemin : variable `FORMATION_AUDIT`,
ou la valeur par défaut d'`assembler.mjs`) : un `<dossier>.json` par
réalisation, `{ dossier, doutes, sources, tuiles: { valeur: source },
chiffres: { valeur: source }, citation: source }`, et `_pages.json` pour les
pages. L'assembleur s'en sert pour ses contrôles, puis écrit
`donnees/audit-local.js`, **ignoré par Git** (`.gitignore`). Le mode audit ne le
charge que sur `127.0.0.1` ou `localhost` ; ailleurs, il marche sans ces
notes. L'assembleur refuse un doute ou une source interne dans un
`fiche.json` : seul un lien public (`https://…`) y est admis comme source, et
il s'affiche à tous.

## Les titres et les coûts : `donnees/titres.json`

Par fiche du hub : un `titre` qui parle à n'importe quelle matière (« Manipuler
pour comprendre »), un `exemple` affiché juste dessous (le cours d'où il vient),
et le `cout` en trois lignes : `temps`, `argent`, `suite` (ce qu'il faut encore y
mettre). Ce fichier l'emporte sur le titre et le coût du `fiche.json`.
L'assembleur refuse un nombre absent de la fiche.

## Le carnet de notes

`carnet.html` enregistre la dictée du navigateur sur l'appareil
(`localStorage` `formation.carnet`) et l'envoie dans la table
`messages_gestion` (038) avec la session du tableau de bord (12 h). Rien à
coller en base. Pour relire les notes, en lecture seule :
`select ou, message from public.messages_gestion where ou like 'Carnet séance IA%' order by ou`.

## Une démo
Un dossier `demos/NN-slug/` par réalisation (NN = numéro de la réalisation) :

    demos/33-signalements/
      fiche.json      la fiche (schéma plus bas)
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

Le lien vers la version complète va dans `liens` de la fiche, pas dans la démo.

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
- **Dire ce qui est simulé** : `demo.simule` dans la fiche. Une fonction qui
  n'existe pas en vrai ne se montre pas comme si elle existait (voir la
  réponse au signalement dans la démo 33).
- **iPad** : lisible en pleine largeur (1180 px) **et** en demi-écran (≈ 560 px,
  le côte à côte) ; cibles tactiles ≥ 40 px ; focus visible ;
  `prefers-reduced-motion` respecté.
- Une démo qui ne s'y prête pas (`type: "aucune"`) n'a pas d'`index.html` :
  la fiche montre alors ses traces et, dans `demo.images`, une à trois
  images du vrai : un visuel déjà dans le dépôt (par exemple
  `assets/img/prof/nouveautes/`), ou une capture d'une page **publique**
  prise sans session (jamais un écran avec des données réelles), rangée
  dans `formation/demos/<dossier>/captures/`, en WebP ou JPEG de moins de
  300 Ko.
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
  "titre": "« J'ai vu un bug » : les élèves relisent le cours",
  "accroche": "Une phrase, ce que ça change.",
  "portes": ["accompagner", "cocreer"],   // ids de cadre.json, la 1re = porte principale
  "poles": ["2nde", "1re", "tle"],        // ids de cadre.json
  "demo": {
    "type": "scinde",               // scinde (côte à côte) | bascule (une vue à la fois) | seule | aucune
    "vues": ["prof", "eleve"],      // = data-vues de l'entrée ; en côte à côte, [gauche, droite]
    "entree": "index.html",         // absent si type aucune
    "consigne": "Ce que le visiteur fait, en une ou deux phrases à l'impératif.",
    "simule": "Ce qui est simulé ou différent du vrai.",
    "code": [ { "source": "chemin/du/vrai/fichier", "quoi": "fonctions", "comment": "chargé tel quel | recopié" } ],
    "images": [ { "chemin": "depuis/la/racine.webp", "alt": "ce qu'on y voit", "legende": "facultative" } ]  // type aucune seulement
  },
  "enBref": "Ce que c'est, en trois phrases, pour quelqu'un qui n'a rien vu.",
  "retour": {                       // la voix de Loïc, à la première personne
    "verdict": "ok",                // ok ✅ | peaufiner 🔧 | limite ❌
    "pourquoi": "Le besoin de départ.",
    "marche": "Ce qui a marché, avec du concret.",
    "rate": "Ce qui a raté, ce qui reste à faire, les limites.",
    "cout": "Ce que ça a coûté (temps, énergie, essais ratés).",
    "apport": "Le temps gagné, la qualité de vie, ce que ça change en classe.",
    "pourVous": "Ce qu'un collègue peut en tirer, même sans site ni code."
  },
  "chiffres": [ { "valeur": "106", "libelle": "signalements reçus" } ],  // sa source : dossier d'audit
  "temps": {
    "estimation": "phrase prudente",
    "versions": 20, "jours": 14,    // historique Git
    "debut": "03/10/2026", "fin": "04/12/2026",
    "fourchetteGit": [1, 49],       // heures, bas et haut
    "note": "pourquoi la fourchette est large, ce qui est hors Git"
  },
  "traces": [ { "date": "03/10/2026", "texte": "Ce qui s'est passé." } ],
  "liens": [ { "texte": "La version complète", "chemin": "pages/….html" } ],  // chemin depuis la racine du dépôt, ou "url": "https://…"
  "audit": { "statut": "brouillon" } // brouillon | relu | valide (valide = par Loïc seulement), et rien d'autre
}
```

### Le rendu

Motif : Loïc trouve les fiches en « gros blocs de texte ». `identite`,
`tuiles` et `retourCourt` sont **obligatoires**. Aucune citation de Loïc : il les
a fait retirer, l'assembleur les refuse. Les puces, l'identité et les tuiles condensent le
retour ; Loïc les relit comme le reste.

```jsonc
  "identite": {                     // la carte d'identité, en tête (8 mots au plus par ligne)
    "temps": "5 soirées pour l'outil",       // ⏱ Temps passé
    "pourQui": "De la 2nde au BTS, sans compte",  // 👥 Pour qui
    "outil": "Claude Code"                   // 🧰 Fait avec
  },                                // + le verdict, repris de retour.verdict
  "tuiles": [ { "valeur": "62", "libelle": "parties jouées" } ],  // 2 ou 3, libellé de 6 mots au plus
  "retourCourt": {                  // ✅ ❌ 💸 🎁 💡 : 2 à 4 puces, 15 mots au plus, une idée par puce
    "marche": ["…"], "rate": ["…"], "cout": ["…"], "apport": ["…"], "pourVous": ["…"]
  }
```

- **Ordre de la page** : en-tête, carte d'identité, la démo (ou les images),  le retour en cartes, puis, **repliés** dans des volets
  `<details>` fermés : ce qui est simulé, le retour en entier (`enBref` et
  `retour`, gardés dans le JSON), le temps en détail, les chiffres, les étapes datées, le code.
- **Condenser, pas réinventer** : chaque puce vient du texte de la fiche.
- **Coup de cœur** : badge doré dans l'en-tête si l'id est
  dans `window.FORMATION_COUPS_DE_COEUR` (`donnees/coups-de-coeur.js`,
  chargé par `fiche.html` ; fichier absent : pas de badge).
- L'assembleur refuse : une clé inconnue, une note interne, une carte hors de 2 à 4 puces, une
  puce de plus de 15 mots, une tuile sans source, une citation,
  une balise HTML dans ces champs.

### La voix du retour

Loïc parle à ses collègues. Sobre, concret, à la première personne, sans
superlatif. **Ni « facile », ni « en un clic », ni « révolutionnaire »** : l'IA
aide beaucoup, mais rien n'est gratuit, et chaque fiche dit ce que ça a coûté.
Les échecs se disent aussi nettement que les réussites. Pas de jargon technique
dans le retour (il va dans `demo.code`). « Pour vous » parle à un collègue qui
n'a ni site ni compétence en code : une idée transposable, pas un tutoriel.

🔴 **Rien d'inventé.** Chaque fait (date, chiffre, effet constaté en classe)
a sa source dans le dossier d'audit. Ce qui reste à vérifier s'y note aussi,
dans `doutes` : c'est Loïc qui valide.
