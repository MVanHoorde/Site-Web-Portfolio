# La séance du 18/12 — contrat de construction

> État au 15/12/2026. Ce contrat dit
> **comment la séance est construite** et ce qu'un module peut attendre du
> noyau ; le mode d'emploi (adresses, touches, ce qui reste à faire, les
> propositions à valider) vit dans `LISEZMOI.md`.
> **Tout est maquette et proposition** : le fond (mots, questions, phrases,
> déroulé, chiffres) appartient à Loïc, qui valide.

## 1. Ce que Loïc a demandé

**Le 14/12, au départ.** Une séance « IA et pédagogie » la plus interactive
possible, sur les iPad des collègues (enseignants **et** vie scolaire, environ
200 personnes, dans un amphi). « Faut pas l'appeler formation. »

**Le 15/12, après la v2.** Des idées **générales** au début, avec de grands
visuels ; un quiz **complet** dans Diapason (pas seulement vrai ou faux), avec
des **paris** ; comparer les IA à l'usage ; un **atelier** où chacun confie un
document à Claude, sous un budget de 25 $ ; le questionnaire n'est plus
projeté, il va en bas de la visite ; des rendez-vous le midi ; les réponses des
collègues se gardent ; la page devient un lieu qui dure (`../ensemble.html`).

**Le 15/12 au soir, après avoir joué toute la séance.** Météo et nuage en une
étape ; un objectif du jour, vu au début et à la fin ; « Comment je produis »
en boucles, avec des panneaux ouverts à la demande ; des équipes d'amphi pour le
quiz, sans rien à gagner ; 30 fiches au lieu de 49 ; dollars et tokens en direct
à l'atelier, et des essais déjà faits pour qui ne veut rien envoyer ; un temps
« On en parle » ; les statistiques dans le plan de l'amphi. **En cas de
désaccord entre deux paragraphes de cette partie, le plus récent l'emporte.**

**Le 14/12, après son premier regard sur la v1.** Il aime la météo, ses vues,
le hub coloré et doré. Il demande :

1. La **charte graphique de l'établissement** partout (logo, couleurs) — § 5.
2. Des **statistiques surprises** tout à la fin.
3. **Météo** : le vrai amphi (3 blocs de 4, 12 et 4 places, 15 rangs,
   Loïc et l'écran **en bas**), découpé en zones ; passer d'une vue à l'autre
   (localiser, regrouper, mélanger, bulletin) ; **écran partagé** météo + nuage.
   L'arc-en-ciel compte comme des éclaircies.
4. **Nuage** : plusieurs mots par personne, affichage automatique.
5. **Comment je produis** : maillons à venir très estompés ; la liste des
   **interdits** de Claude, avec des exemples de fichiers ; sur la tablette,
   chaque maillon se touche ; des idées **hors physique-chimie**.
6. **Montrer sa page de conduite** à l'écran de temps en temps (« ce sont des
   profs »).
7. **Le quiz dans Diapason**, avec tous ses types de questions.
8. **Mots de l'IA** : chacun touche les mots qu'il ne connaît pas ; l'écran
   compte en direct, puis les cartes se classent ; Loïc ouvre celles qu'il
   veut ; les cartes restent consultables sur la
   tablette ; des exemples concrets (presse, interfaces de Claude).
9. **Balade** : les collègues marquent leurs coups de cœur, visibles en direct.
10. **Formulaire d'idées** en fil rouge : une fenêtre qui s'ouvre après 2 ou
    3 activités, qu'on retrouve plus tard ; nom, prénom, équipe, idées, ce qui
    a inspiré ; stocké là où Loïc peut le retravailler.
11. **Statistiques surprises** : temps passé, sorties de l'appli, temps actif
    et inactif, touches, activités — « pour voir qu'on peut garder le contrôle ».

## 2. Les fichiers

```
formation/seance/
  CONTRAT.md · LISEZMOI.md
  index.html                 le conducteur (ordinateur de Loïc)
  projeter.html              l'écran projeté
  participer.source.html     la tablette des collègues (participer.html en est fabriqué :
                             _outils/formation/regrouper.mjs, voir LISEZMOI.md)
  assets/seance.js + .css    le noyau (§ 4), styles communs (préfixe s-)
  assets/seance-supabase.js  le transport par la base (§ 7)
  assets/minuteur.js         le temps qui reste, et l'alerte d'une étape (écran, tablettes)
  assets/traces.js           les compteurs anonymes de la tablette (§ 6)
  assets/idees.js + .css     le formulaire d'idées (§ 6)
  contenus/deroule.js        window.SEANCE_DEROULE (§ 3)
  assets/amphi.js            l'amphi et ses équipes (window.SeanceAmphi)
  assets/tri-mots.js         Claude range les mots du nuage (window.SeanceTri, conducteur)
  contenus/ouverture.js · mots.js · atelier.js · suite.js · donnees-collegues.js
                             le fond, retouché par Loïc
  contenus/objectif.js       l'objectif du jour (window.SEANCE_OBJECTIF), seule source
  contenus/champs-lexicaux.js   45 champs pour classer les mots du nuage
  etapes/<type>.js + .css    un module par type : accueil, meteo, nuage,
                             ouverture, diapason, mots, balade, atelier,
                             retours, suite, stats ; donnees (hors déroulé) ;
                             comparer (les écrans « Quelle IA » de la balade)
  modeles/                   « Déjà essayé » : 18 pages brutes, huit sujets
formation/assets/seance-pont.js       le pont hub → séance (les ♥, « Mon idée »)
formation/assets/envoi.js             l'envoi d'un message (window.FormationEnvoi, salle HUB)
formation/assets/avis-fiche.js        ♥, 👎 et ✍️ « Votre mot » sur chaque fiche
formation/donnees/profils.js · coups-de-coeur.js   la balade
formation/donnees/quelle-ia.js · assets/quelle-ia.js   « Quelle IA pour quoi ? »
bdd/schema/063-seance-formation.sql   la base (en production, § 7)
bdd/schema/064-seance-atelier.sql     le budget de l'atelier (en production)
bdd/schema/065-seance-atelier-tokens-tri.sql   tokens par onglet, étape, tri (à coller)
supabase/functions/seance-atelier/    l'appel à Claude (non déployée)
_outils/formation/forms-agreger.py    questionnaire Forms → donnees-collegues.js
outils/quiz/                          Diapason
```

Hors dépôt, sur le PC de Loïc : le quiz v4 (`.json` et `.md`), l'analyse privée
du questionnaire, le programme provisoire, la note à la direction.

Les trois pages chargent, dans cet ordre : `../../assets/css/fonts.css`,
`../../assets/css/emc.css`, `../assets/formation.css`, `assets/seance.css`,
`assets/idees.css`, puis **toutes** les feuilles `etapes/*.css` ; en fin de
body : `contenus/*.js`, `../donnees/profils.js`, `../donnees/coups-de-coeur.js`,
`../donnees/quelle-ia.js`,
`../../assets/js/vendor/qrcode-generator-1.4.4.js`, `assets/seance.js`,
`assets/seance-supabase.js`, `assets/tri-mots.js` (conducteur seul),
`assets/traces.js`, `assets/idees.js`, `../assets/envoi.js` et `../assets/avis-fiche.js` (tablette
seule), `assets/amphi.js`, `../assets/quelle-ia.js`, **tous** les `etapes/*.js`, puis le script de la page, qui finit par
`Seance.demarrer('conducteur'|'projeter'|'participer')`.
Un fichier absent (404) ne doit rien casser. Un nouveau type d'étape = un
couple `etapes/<type>.js` + `.css`, ajouté aux trois pages (la tablette :
`participer.source.html`, puis `regrouper.mjs`).

## 3. Le déroulé — `contenus/deroule.js`

| id | type | durée | en bref |
|---|---|---|---|
| accueil | accueil | 5 | QR, compteur, l'accroche ; une ligne sur les traces (§ 6) |
| meteo | meteo | 4 | l'amphi (`options.plan`), puis le nuage : `enchainer: 'nuage'` |
| nuage | nuage | 0 | `dans: 'meteo'` : porté par la météo, hors navigation |
| ouverture | ouverture | 15 | l'objectif du jour, la production, les grandes réussites, le bilan |
| diapason | diapason | 9 | le quiz à gauche, l'amphi par équipes à droite |
| mots | mots | 6 | l'écran compte en direct, puis les cartes se classent |
| balade | balade | 14 | le hub coloré, les ♥ par équipe, « Quelle IA » à la demande |
| atelier | atelier | 8 | `options: { budget: 25, essais: 3, jetons: 25000 }` ; un document, une idée, ou regarder |
| retours | retours | 4 | ce que la salle a aimé, une idée montrée sans nom, les questions |
| suite | suite | 2 | pour quoi, quand, combien de temps, à combien ; la page qui reste |
| stats | stats | 2 | ce que les tablettes ont compté, dans l'amphi, somme ou moyenne ; l'objectif du jour |
| avis | avis | 0 | le retour sur la séance, si le temps le permet (affiché « bonus ») |

Total : 69 min (75 au plus). `dans: '<id>'` : l'étape vit dans une autre ; elle
garde ses réponses sous son id, mais n'est ni dans `Seance.deroule` ni dans ← →.
`Seance.toutesEtapes()` rend les douze.

Chaque entrée peut porter `options` (lues par le module), `ecran` (ce que montre
la projection, lu sur la tablette par le panneau Aa) et `notes` (ce que Loïc dit) : dans le conducteur, et sur la projection quand il
montre sa page, sauf une note qui commence par 🔒 ou contient « [à compléter ».
`enchainer` : sur la tablette, l'étape suivante s'affiche dès la réponse donnée.
`options.alerte` : `{ a: minutes, titre, texte, ecran }`, le message « bientôt fini » ;
`{n}` dans le titre donne les minutes qui restent, `ecran: false` le garde aux tablettes.

`options.plan` de la météo (défauts du module) :

```js
plan: { blocs: [ { id: 'g', places: 4 }, { id: 'c', places: 12 }, { id: 'd', places: 4 } ],
        niveaux: 15, zone: { places: 4, niveaux: 3 }, scene: 'bas', inclinaison: 0, profondeur: 1 }
```

## 4. Le noyau — `assets/seance.js` (`window.Seance`)

```js
Seance.demarrer(role)            // 'conducteur' | 'projeter' | 'participer'
Seance.enregistrer(type, module) // appelé par chaque etapes/*.js
Seance.role, Seance.salle        // salle : ?salle=XXXX, sinon 'DEMO'
Seance.moi                       // id anonyme aléatoire (sessionStorage), tablettes
Seance.deroule                   // = window.SEANCE_DEROULE
```

Un **module** d'étape :

```js
Seance.enregistrer('meteo', {
  projeter(el, ctx)   { … ; return function quitter() {…} },  // écran projeté
  participer(el, ctx) { … },          // tablette ; absent → « Regardez l'écran 👀 »
  conducteur(el, ctx) { … },          // facultatif : le pilotage de l'étape
  avancer(ctx)  { return true/false },// facultatif : → / Espace consommés (sous-diapos)
  reculer(ctx)  { return true/false },
  simuler(p, ctx) { return [[cle, valeur, delaiMs], …] }, // faux participant p
  termine(ctx)  { return true/false },// la tablette a-t-elle fini (rechargement) ?
  enQuittant: { cle: valeur },        // facultatif : l'état remis ainsi quand on quitte l'étape
  pilotageProjete: false              // facultatif : rien du pilotage sur la vue V
});
```

`ctx` (le même objet pour les trois rôles) :

| Membre | Rôle |
|---|---|
| `ctx.etape` · `ctx.role` | l'entrée du déroulé (avec `options`) ; le rôle de la page |
| `ctx.repondre(cle, v)` · `ctx.maReponse(cle)` | (tablette) **sa** réponse ; une par participant et par clé, la dernière remplace |
| `ctx.reponses(cle, etapeId?)` · `ctx.toutes(etapeId?)` | (projection, conducteur) `[{p, v, t}]`, la dernière par participant · un objet `{ cle: [{p, v, t}] }` ; `etapeId` lit une autre étape |
| `ctx.surChangement(cb)` | `cb()` à chaque réponse ou état reçu (regroupé, ~300 ms) ; renvoie un désabonnement |
| `ctx.commande(nom, d)` · `ctx.surCommande(cb)` | commandes de l'étape (conducteur → projection) ; reçues aussi par la page qui envoie |
| `ctx.etat` · `ctx.poser(patch)` · `ctx.surEtat(cb)` · `ctx.etatDe(id)` | état partagé de l'étape (vue, sous-diapo, mots masqués) : persisté, diffusé |
| `ctx.participants()` · `ctx.tablettes()` | ids ayant répondu · tablettes vues |
| `ctx.profil()` | (tablette) son profil de balade, ou `null` |
| `ctx.enchainer()` | (tablette) passer à l'étape enchaînée ; sinon 2,5 s après la dernière réponse (`enchainerAuto: false` coupe ce repli) |
| `ctx.monter(etapeId, el)` | monte la **projection** d'une autre étape dans `el` (qui doit avoir une taille) ; renvoie `quitter()`, appelé de lui-même au changement d'étape. Sert l'écran partagé météo + nuage |
| `ctx.vueProjetee` | vrai quand le pilotage est montré sur la projection (touche V) : le module y tait ce qui ne se projette pas, ou le marque `.s-pas-projete` |
| `ctx.reduireMouvement` · `ctx.simulation` | `prefers-reduced-motion` ; des faux participants tournent |

**API de page** (pour `idees.js`, `traces.js`, `seance-supabase.js`, et tout
ce qui vit hors d'une étape) :

| API | Rôle |
|---|---|
| `Seance.repondre(etapeId, cle, v, id)` · `Seance.maReponse(etapeId, cle)` | (tablette) réponse hors étape courante : `'idees'`, `'traces'`… ; `id` : pour une réponse privée, l'identifiant tiré par `Seance.idPrive()` |
| `Seance.idPrive()` · `Seance.estIdPrive(p)` | l'identifiant d'une réponse privée, sans lien avec `Seance.moi` ; il n'est pas compté comme une tablette |
| `Seance.avis(texte)` · `Seance.vraiesTablettes()` | un mot pour Loïc, sur le conducteur seul · le nombre de tablettes hors simulation |
| `Seance.reponses(etapeId, cle)` · `Seance.toutes(etapeId)` | lecture globale, même forme que `ctx.reponses` |
| `Seance.surReponse(cb)` | `cb(etapeId, cle, p, v)` à chaque réponse ; sur la tablette, les siennes seulement |
| `Seance.surEtape(cb)` · `Seance.surRemiseAZero(cb)` · `Seance.surVue(cb)` | changement d'étape, remise à zéro, vue conducteur ; renvoient un désabonnement |
| `Seance.utiliserTransport(t)` · `Seance.transport()` | branche un autre transport (§ 7) |
| `Seance.montrerPage(oui)` · `Seance.vue()` | la vue conducteur projetée (`'conducteur'` ou `'scene'`) |
| `Seance.monter(etapeId, el, vue, extra)` | monte une vue d'étape hors du rendu courant |
| `Seance.horaires()` · `Seance.depuis()` · `Seance.dureeDe(e)` | le déroulé minuté, durées réglées comprises ; le début de l'étape en cours |
| `Seance.temps()` | `{ etape, debut (ms), ecoule, duree, reste (s) }` de l'étape en cours ; `ecoule` négatif avant l'heure prévue |
| `Seance.poserSeance(patch)` · `Seance.etatDe('_seance')` | l'état commun : `vue`, `debut`, `durees`, `reagir`, `fil`, `filDirect`, `filOk`, `filNon`, `filFait`, `grand` |
| `SeanceReactions` | `champ` et `lierChamps` (« Autre remarque »), `remarques`, `enAttente`, `montrerQuestion`, `compte`, `telecharger` (CSV) |
| `Seance.allerA(id)` · `Seance.etapeCourante()` · `Seance.remettreAZero()` | navigation, lecture, remise à zéro |

**Transport local** (défaut) : `BroadcastChannel('formation-seance-' + salle)`.
Messages : `{k:'etape', id, t}`, `{k:'rep', etape, cle, p, v, t}`,
`{k:'cmd', etape, nom, d}`, `{k:'etat', etape, patch}`, `{k:'raz'}`, `{k:'avis', texte}` (projection → conducteur),
`{k:'bonjour', role}` → réponse `{k:'instantane', donnees}` par le conducteur
ou la projection (une page ouverte en retard se met à jour). L'état commun de
la séance (vue conducteur, heure de début) passe par
`{k:'etat', etape:'_seance', patch}` : `_seance` est un id réservé.
Conducteur et projection tiennent le même magasin, copié dans
`localStorage['formation.seance.' + salle]` (rien d'identifiant : l'origine est
partagée avec les autres sites) ; la tablette garde son id et ses réponses en
`sessionStorage`.

**Réponses privées** (`'idees'`, réglable par `SEANCE_CONFIG.privees`) : seul
le conducteur en garde les valeurs ; ailleurs (projection, tablettes,
`localStorage`, instantanés), `{v: null, t}` — on les compte, on ne les lit
pas. **Réponses techniques** (`'traces'`, `'reactions'`, `SEANCE_CONFIG.techniques`) :
une tablette vue, pas « a répondu ».

**Navigation** : sur la projection, → / Espace / Page suivante avancent
(d'abord `module.avancer`, sinon étape suivante), ← recule, F plein écran,
S simulation (en local, sans vraie tablette), **V** la vue conducteur (aussi le bouton « Montrer ma page »).
Le conducteur a les mêmes boutons et les envoie.

**Simulation** : `projeter.html?simu=150` ou le bouton du conducteur. Pour
chaque étape entrée, la page appelle `module.simuler(p, ctx)` pour N faux
participants `sim-001…` et injecte leurs réponses étalées dans le temps.
`p = {id, index, alea()}`, `alea` à graine (mêmes réponses à chaque essai).
La simulation n'écrit jamais en base.

**Robustesse** : un module qui plante n'arrête pas la séance (avertissement
`[séance]` en console, l'étape affiche son titre). Tout se nettoie au
changement d'étape (`quitter()`, abonnements, montages, minuteries).

## 5. Style et charte

**La charte de l'établissement** (source : le PDF de la charte).
Jetons définis dans `formation/assets/formation.css`, lus partout avec repli :
`var(--ch-vert, #038C75)`.

| Jeton | Valeur | Rôle |
|---|---|---|
| `--ch-marine` | `#2A3058` | fond foncé, texte |
| `--ch-vert` | `#038C75` | collège ; bouton principal |
| `--ch-saumon` | `#F5A590` | lycée |
| `--ch-jaune` | `#FFCE44` | academy ; le doré des coups de cœur |
| `--ch-rouge` | `#D2555E` | campus ; les cœurs |
| `--ch-gris` | `#EDEDED` | accompagnement clair |

Saumon et jaune ne portent pas de texte blanc : en aplats, avec du texte
marine. Logos dans `formation/assets/img/` : `logo-couleurs.png` (fond clair),
`logo-couleurs-blanc.png` (fond marine), `logo-court-…` (sans la signature),
`logo-blanc.png`, `logo-noir.png`. Jamais inclinés ni déformés (hauteur seule
fixée), zone vide autour. **Jamais le nom de l'établissement en texte** (un
garde-fou bloque l'écriture) : le logo suffit, son texte de remplacement dit
« Logo de l'établissement ». Polices : Space Grotesk (titres) et Inter
(texte), auto-hébergées.

**Projection** : fond marine, très gros caractères (lisible du fond d'un
amphi), 16:9, rien ne déborde à 1920 × 1080 ni à 1280 × 720 ; `--s-u` vaut
1 % de la largeur du cadre ; le petit QR occupe le coin bas droite
(`qrCoin: false` le retire).
**Tablette** : iPad 1180 × 820 et 820 × 1180, cibles d'au moins 44 px, une
action par écran, pas de texte long.

**Écriture** : peu de mots, des visuels, une idée par ligne, vouvoiement. Pas
de paragraphe de plus de deux lignes, pas de « gros bloc type IA ». Émojis et
formes abstraites : oui ; pas de dessin figuratif fait main.
`prefers-reduced-motion` respecté, focus clavier visible, **aucune requête
externe** (polices, QR, images auto-hébergés ; l'exception du quiz en
répétition locale est dite dans le LISEZMOI, « Vérifié »).
Les marques « proposition / à valider » vivent dans le conducteur et le
LISEZMOI, **jamais** sur la projection ni la tablette ; dans un pilotage
projetable, `.s-pas-projete` les cache de la vue V.

## 6. Règles de fond et données personnelles

- **Aucun nom** d'élève, de collègue, ni de l'établissement. Les collègues
  sont anonymes : un id tiré au hasard.
- **Texte libre** (nuage) : un mot ou une courte expression (24 caractères au
  plus), cinq au plus par personne, filtre de grossièretés ; le conducteur
  **masque** un mot d'un clic.
- **Chiffres et faits** : sourcés et datés ; le douteux porte `aVerifier` ; les
  chiffres de Loïc viennent du dépôt (`formation/donnees/cadre.json`,
  `formation/coulisses.html`, `_suivi/FORMATION-IA-cadrage.md`), jamais
  inventés ; ce qui manque devient `[à compléter par Loïc]` (conducteur seul).
- **Traces** (« aucune collecte cachée ») : anonymes, comptées sur la tablette,
  envoyées en résumé (pas d'historique fin), montrées en agrégé à l'écran et à
  chacun sur sa tablette. L'accueil le dit en une ligne, dès le premier écran.
- **Formulaire d'idées** : nom, prénom, équipe — la seule collecte
  nominative, avec le formulaire « À vous » de `../ensemble.html`. Il dit à
  quoi ça sert, qui lit (Loïc seul), combien de temps : tant que Loïc est
  référent, effacé sur simple demande. Jamais projeté avec le nom (même en vue
  V) ; à l'étape « On en parle », une idée peut être montrée, sans nom, relue par
  Loïc dans le conducteur, et seulement si son auteur a coché « Vous pouvez la
  montrer à l'écran ». La fiche porte un identifiant tiré au hasard, distinct de
  celui de la tablette : rien ne la relie aux autres réponses. Jamais dans le
  dépôt, jamais dans `localStorage` ; en base, lisible du gestionnaire seul.
  Il ne s'ouvre de lui-même que pendant une étape calme (jamais par-dessus
  un vote).
- **Questionnaire Forms** : les colonnes de nom et d'adresse ne sont jamais
  lues ; dans le dépôt, des totaux seulement (seuil de 5, croisements compris).
- **Atelier** : ni document, ni demande, ni réponse gardés par le site (les
  réponses restent dans l'onglet de chacun) ; la clé d'API ne vit que dans la
  fonction ; avant chaque envoi, la tablette dit où part le texte, combien de
  temps il est gardé, et demande de vérifier qu'il n'y a aucun nom. L'atelier
  se ferme dès qu'on quitte son étape.
- Pas de barre oblique de fraction (sauf dans les unités). « EcoleDirecte » en
  un mot.

## 7. Le transport par la base

Projet `ztyv…` (celui du site et de Leitner). `bdd/schema/063-seance-formation.sql` :
4 tables (salles, tablettes, réponses, idées), RLS partout, des fonctions
bornées (`seance_repondre`, `seance_etat` pour les tablettes anonymes ;
`seance_lire`, `seance_piloter`, `seance_idees_lire` pour le gestionnaire
connecté) ; conservation sans échéance (§ 6) ; une salle permanente, `HUB`,
pour la page qui reste. `064-seance-atelier.sql` : le budget et les essais de
l'atelier, que seule la fonction `seance-atelier` peut engager. Les deux sont en
production. `065-seance-atelier-tokens-tri.sql`, à coller : le plafond de tokens
par onglet, le refus hors de l'étape « atelier », la réservation au coût
maximal, et le budget du tri des mots (`tri.ts`, gestionnaire connecté).
`assets/seance-supabase.js` se branche par `?base=1` (le paramètre passe dans
le QR des tablettes) ou `window.SEANCE_CONFIG = { transport: 'supabase' }`.
Interface d'un transport : `{ demarrer(salle, role, recevoir), envoyer(msg),
arreter() }`, `recevoir` reçoit les messages du § 4.

**Pas de temps réel** : les tablettes relisent l'étape toutes les 4 à 6 s, la
projection et le conducteur relisent toutes les 2 s (200 connexions temps réel
dépasseraient l'offre gratuite). Les tablettes ne reçoivent pas les réponses
des autres : aucun module n'en dépend. Mode d'emploi, ordre de publication et
test de charge : `LISEZMOI.md`, « Brancher en base ».
