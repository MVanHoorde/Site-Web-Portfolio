# `formation/seance/` — la séance du 18/12

> **Tout est maquette et proposition** : le fond (mots, questions, durées,
> notes du conducteur, chiffres) appartient à Loïc, qui valide. Contrat de
> construction (API du noyau, charte, règles de fond) : `CONTRAT.md`.
> Décisions de Loïc du 15/12 au soir intégrées.

## But

Faire vivre la séance « IA et pédagogie » (environ 200 collègues, enseignants
et vie scolaire, sur iPad, dans un amphi) : un écran projeté, une tablette par
collègue, l'ordinateur de Loïc qui pilote. Le transport est **local** par
défaut (un seul navigateur : de quoi répéter seul) ; la base se branche par
`?base=1` (voir « Brancher en base »).

## État au 16/12

- Les onze étapes marchent de bout en bout, en local, avec 200 participants
  simulés et deux pages tablette dans le même navigateur : conducteur,
  projection, tablettes, la vue conducteur projetée, le formulaire d'idées,
  les ♥ du hub qui remontent à l'écran, l'atelier, les statistiques de fin.
- Le questionnaire n'est plus projeté : ses totaux sont sur la page du hub
  `../questionnaire.html`, liée depuis la balade. Le module `donnees`
  existe toujours ; il suffit de le remettre dans le déroulé pour le montrer.
- Le quiz v4 (13 questions, des paris) est importé dans Diapason, salle
  `SEANCE`, hors catalogue ; Loïc doit encore auditer ses questions.
- La base : `bdd/schema/063`, `064`, `065` et `067` sont **en production**
  (vérifié en lecture le 17/12). La fonction `seance-atelier` est **en ligne** ;
  sans clé, elle répond `pret: false`. Le vrai Claude n'a pas encore été appelé
  par elle.

## Ouvrir en local

Depuis la racine du dépôt :

    python -m http.server 8000 --bind 127.0.0.1

puis `http://127.0.0.1:8000/formation/seance/` (le conducteur). En local, les
pages doivent être ouvertes **dans le même navigateur** : elles se parlent par
`BroadcastChannel`. La pastille de l'en-tête du conducteur le rappelle :
« local · ce navigateur » (saumon) ou « en ligne » (vert).

## Téléphone et tablette

Le **téléphone pilote** (`telecommande.html`) : de gros boutons, l'étape, ce qui vient
ensuite ; les volets « Étapes », « Questions » et « Tout » pour le reste. Elle presse
les boutons du pilotage complet, gardé dans « Tout » : une seule logique. Ouvrir
`index.html` sur un téléphone y mène ; `?complet=1` l'évite. La **tablette projette**
(`projeter.html`) et relit la salle toutes les 900 ms. Elle porte aussi la connexion du
tableau de bord, que Diapason reprend (`quiz-commun.js`, `hote()`) : une seule connexion.
La touche **QR**, au pied, met le QR code en grand à l'écran, sans l'adresse (`_seance.qr`) ;
« Suivant » ou un deuxième appui le retire, et l'étape reprend où elle en était. Au-delà de
onze touches (le schéma, les mots), tout se serre (`t-serre`) pour tenir sans défiler.

**Le temps** se lit au téléphone (en haut à droite) et à l'écran (`#s-minuteur`, dans
l'en-tête) : ce qui **reste** de l'étape, en jaune à deux minutes de la fin, en saumon avec
un « + » quand c'est dépassé. Les deux viennent de `Seance.temps()`. Avant l'heure prévue,
ils comptent à rebours. Une étape qui porte `options.alerte` prévient la salle
(`assets/minuteur.js`) : la **balade à 11 minutes**, à l'écran, sur les tablettes et sur
les fiches ouvertes ; l'atelier à 6 minutes, sur les tablettes seulement.

**Séance déjà commencée** : en ouvrant le téléphone sur une salle qui n'est pas à la
première étape, « Reprendre là » ou « Recommencer à zéro » (deux appuis). Recharger la page
ne repose pas la question. Le même bouton est dans ⚙️. Chaque appareil retient la
génération de sa salle : si elle a été remise à zéro ailleurs, il jette sa copie locale.

## Mode test, mode réel (`lancer.html`)

| Mode | Adresse | Ce qui se passe |
|---|---|---|
| **Test** | `index.html?base=0&salle=TEST&simu=200&repetition=1` | 200 tablettes inventées, la projection et une tablette sous le titre de l'étape ; rien de la séance ne sort du navigateur |
| **Répétition avec un vrai iPad** | `index.html?base=1&salle=ESSAI` | la vraie base, dans une salle à part |
| **Réel**, 9 h | `index.html?base=1&salle=IA18-1&debut=09:00` | première séance du 18/12 (9 h – 10 h 15) ; le bloc « Simulation » disparaît |
| **Réel**, 10 h 30 | `index.html?base=1&salle=IA18-2&debut=10:30` | deuxième séance (10 h 30 – 11 h 45), dans sa propre salle : jamais de remise à zéro entre les deux, elle effacerait les réponses de la première |

Le conducteur porte un bandeau de couleur qui dit toujours le mode (saumon, jaune,
vert) ; la projection, une pastille « Mode test » en local.

**Relecture** : `&relecture=1` (`../donnees/exemples.js`) ne montre que six fiches et
annonce les autres « en travaux », dans la balade comme dans le hub. Sans ce
paramètre, rien ne change. Lien donné aux relecteurs : `formation/relecture.html`,
qui ouvre le mode test avec ce paramètre.

## 🔴 La page des tablettes se fabrique

`participer.html`, `etapes/tablette.js` et `etapes/tablette.css` sont **générés** :

    node _outils/formation/regrouper.mjs

On modifie `participer.source.html`, les `etapes/*`, `assets/*`, `contenus/*`,
puis on relance (`--verifier` dit si c'est périmé). Sans cela, les tablettes
gardent l'ancienne version alors que l'écran et le téléphone ont la nouvelle.

Motif : GitHub Pages refuse une adresse IP trop gourmande (erreur 429). Mesuré le
17/12/2026 : environ 6 000 fichiers en une minute, puis 4 à 7 minutes sans plus
rien. 80 tablettes × 65 fichiers y arrivaient ; à 5 fichiers chacune, non. Si un
fichier manque quand même, la page se recharge seule.

## La connexion de Loïc

Les deux appareils (téléphone, écran) utilisent la session du tableau de bord,
qui tient **12 h** à partir de la connexion. `lancer.html` dit jusqu'à quand : se
reconnecter le matin même, sinon elle tombe en pleine séance.

## Rôles et adresses

| Page | Qui | Ce qu'elle fait |
|---|---|---|
| `index.html` | Loïc (ordinateur) | le conducteur : déroulé minuté, notes, ← →, pilotage de l'étape, idées reçues (nominatives, repliées), QR des tablettes, compteur, simulation, remise à zéro, répétition, « Montrer ma page » |
| `projeter.html` | le vidéoprojecteur | une scène 16:9 par étape ; en-tête (logo, titre, compteur, minuteur), petit QR en coin à partir de la météo ; la vue conducteur (touche V) |
| `telecommande.html` | le téléphone de Loïc | « Suivant », les grosses touches de l'étape, les questions |
| `participer.html` | les iPad | suit l'étape en cours ; « Regardez l'écran 👀 » quand l'étape n'a rien sur tablette ; les boutons 💡 « Mon idée » (en bas à droite) et 💛 « J'ai beaucoup apprécié ce moment » (en bas à gauche ; son « – » le range dans la barre du haut, où il est d'office sur téléphone et pendant le quiz). Ils ne bougent jamais : s'ils couvrent un bouton, ils se réduisent en rond |

- `?salle=XXXX` sur les trois pages : une salle séparée (défaut `DEMO`).
- `?base=1` : le transport par la base ; il passe dans l'adresse et le QR des tablettes, la projection et la répétition.
- `participer.html?etape=<id>` : ouvre une étape et s'y tient (travailler une maquette) ; `&apercu=1` ajoute une petite navigation.
- `participer.html?idee=1` : ouvre le formulaire d'idées.
- `projeter.html?simu=200` : lance 200 faux participants dès l'ouverture.
- `?audit=1` (mots) : montre les cadres des captures à prendre.

## Raccourcis

| Touche | Où | Effet |
|---|---|---|
| → · Espace · Page suivante | projection, conducteur | avancer (d'abord les sous-diapos de l'étape, sinon l'étape suivante) |
| ← · Page précédente | projection, conducteur | reculer |
| **V** | projection, conducteur | montrer ma page : la projection copie la page du conducteur ; V de nouveau revient à la scène |
| **E** | projection, conducteur | le fil des réactions : allumé ou éteint |
| **M** | projection et conducteur, « Une dernière chose » | somme ou moyenne par tablette |
| **R** | projection, « Comment je produis » | rejouer l’animation de la diapo (ou un clic sur les cartes) |
| F | projection | plein écran |
| S | projection, conducteur | lancer ou arrêter la simulation : en répétition locale seulement, et jamais s'il y a une vraie tablette |
| C ou L · R · B · M | projection, météo | localiser · regrouper · bulletin (aussi par → et ←) · mélanger (seulement M) |
| P · T · X | projection, nuage | mots principaux · tous les mots · champs lexicaux |
| 1 · 2 · 3 | projection, quiz | quiz et amphi · quiz seul · amphi seul |
| 1 · 2 · 3 · 0 | projection, météo | la météo seule · partagé météo + nuage · le nuage seul · automatique (partagé dès le premier mot) |

Une télécommande de présentation envoie Page suivante et Page précédente :
elle marche sur la projection, même si le curseur est resté dans un champ. Une
touche maintenue compte pour un seul appui. Les boutons du pilotage de chaque étape font
la même chose depuis le conducteur.

## Le déroulé (`contenus/deroule.js`)

| Étape | Durée | Ce qui se passe |
|---|---|---|
| accueil | 5 | logo, QR, compteur, l'accroche ; tablette : « Je suis là » ; une ligne sur les traces, dès le premier écran |
| meteo (+ nuage) | 4 | l'amphi (3 blocs de 4, 12 et 4 places, 15 rangs, 25 zones, écran en bas) : on touche sa zone, ou « Je reste furtif », puis sa météo. → : regrouper, bulletin, nuage. Le nuage a trois vues : 20 mots principaux, tous les mots, champs lexicaux (45, classés sur place ; « Claude range le reste » à la demande) |
| ouverture | 15 | l'objectif du jour, puis trois parties nommées en bas de l'écran : la production (des boucles), les grandes réussites, le bilan provisoire. Les panneaux (pourquoi Claude, quatre modèles, l'erreur sur la Lune, du code, les interdits, chaque maillon) s'ouvrent depuis le conducteur ou d'un clic : « Suivant » n'en ouvre aucun |
| diapason | 9 | Diapason à gauche, l'amphi à droite ; points par personne, en moyenne, par équipe ; une animation pour l'équipe gagnante ; plan B : le même quiz joué dans la séance |
| mots | 6 | chacun touche les mots qu'il ne connaît pas : l'écran compte en direct, puis les cartes se rangent des plus méconnues aux mieux connues ; Loïc ouvre celles qu'il veut, d'un clic, et les ferme de même (16 cartes, 12 articles de presse) |
| balade | 14 | trois questions (métier, jusqu’à quatre besoins, IA) : la tablette propose « À voir en premier », avec les besoins auxquels chaque fiche répond, et le hub se colore ; les ♥ remontent à l'écran, puis par équipe ; à la demande : qui est là, une fiche en grand, « Quelle IA pour quoi ? » ; le bouton « Mon idée » reste jusqu'à la fin |
| atelier | 8 | un document, juste une idée, ou regarder sans rien envoyer ; dollars et tokens en direct : voir « L'atelier » |
| retours | 4 | « On en parle » : ce que la salle a aimé, la préférée de chaque équipe, ce qui a inspiré, les questions en attente. À la demande seulement (bouton du conducteur, touche du téléphone, dès le premier 👎) : « Ce qui vous parle moins », les fiches qui ont reçu des 👎 dans la balade, pour lancer la discussion. Une idée reçue peut être montrée, sans nom, relue et raccourcie dans le conducteur : rien par défaut |
| suite | 2 | trois questions en direct, la tablette suit l’écran (sauf pendant qu’on écrit) : pour quoi ; quand, combien de temps, à combien ; que trouver sur la page qui reste (`../ensemble.html`, provisoire). « Autre remarque » à chaque fois |
| stats | 2 | temps, touches, sorties, silences et réactions dans le plan de l'amphi, en somme ou en moyenne, la morale « On peut garder le contrôle », puis l'objectif du jour ; sur la tablette, « Vos chiffres » |
| avis | bonus | si le temps le permet : la note, le rythme, le plus utile, et maintenant, une remarque ; → montre le résumé. Les remarques ne s’affichent jamais à l’écran |

Total : 69 min, 75 au plus. En retard : raccourcir le quiz (enlever les questions 7, 9
et 13), puis passer l'atelier. Le détail de chaque étape vit en tête de son module
(`etapes/<type>.js`).

## Les fichiers que Loïc retouche

| Fichier | Ce qu'il contient |
|---|---|
| `contenus/deroule.js` | l'ordre, les titres, les durées, les notes (🔒 = jamais projetée), l'accroche, les deux lignes sur les traces (`traces` pour la tablette, `tracesEcran` pour l'écran), le plan de l'amphi |
| `contenus/ouverture.js` | les trois parties, les diapos, les maillons de la chaîne et leurs fiches, les panneaux à ouvrir (avis, code, modèles, erreur, interdits), les coûts ; `aVerifier` sur les chiffres douteux |
| `contenus/atelier.js` | les textes de l'atelier, les exemples, les tâches proposées, les messages de refus (les consignes envoyées à Claude sont dans `supabase/functions/seance-atelier/atelier.ts`) |
| `contenus/objectif.js` | l'objectif du jour et la phrase de la fin |
| `contenus/champs-lexicaux.js` | les champs du nuage : nom, icône, mots |
| `contenus/suite.js` | les sortes de rendez-vous, les formats, « Cette page reste » |
| `../donnees/quelle-ia.js` | la comparaison des IA, avec ses sources |
| `../donnees/vie.js` | après la séance : dates, comptes rendus, découvertes, projets, échanges |
| `contenus/mots.js` | les mots : phrase, exemple, chiffre, source, piège, article de presse, capture à prendre |
| `contenus/donnees-collegues.js` | le questionnaire des collègues (totaux, seuil de 5), **régénéré** par `_outils/formation/forms-agreger.py` |
| `../donnees/profils.js` · `../donnees/coups-de-coeur.js` | les questions de la balade, les réalisations en doré |
| `assets/idees.js` (en tête) | la liste « Ce qui vous a inspiré », la durée de garde annoncée (`DUREE`), les seuils d'ouverture |
| `etapes/stats.js` (`TEXTES`) | les titres et la morale de la fin |

## Ce que la tablette compte, et le formulaire d'idées

**Les traces** (`assets/traces.js`, sur la tablette seulement) : temps passé,
sorties de la page, temps actif et inactif (aucun geste pendant 30 s),
nombre de touches, étapes vues et répondues. Aucun texte saisi, aucun
historique fin, aucun nom. Un résumé part toutes les 20 s (60 s avec la base) :
`Seance.repondre('traces', 'resume', {…})`. L'accueil le dit, sur la tablette
et à l'écran, dès le premier écran ; l'étape **stats** les montre à la fin,
pour la salle (projection) et pour chacun (« Vos chiffres »).

**Le formulaire d'idées** (`assets/idees.js` + `.css`), fil rouge :

- sur la tablette, une fenêtre « Vous avez des idées ? » s'ouvre d'elle-même
  après trois activités, **seulement pendant une étape calme** (la balade,
  une fois le profil donné, ou « On en parle » : jamais par-dessus un vote) ; « Plus tard » la referme, elle revient une fois (deux activités et
  4 min plus tard) ; le bouton 💡 la rouvre à tout moment ;
- la fiche part avec un **identifiant tiré au hasard, distinct** de celui de la
  tablette : rien ne relie un nom à une météo, une place ou des traces ;
- une case « Vous pouvez la montrer à l'écran », décochée au départ : le
  conducteur ne propose de projeter que les idées dont l'auteur l'a cochée ;
- prénom, nom, équipe, des idées, « Ce qui vous a inspiré » ; brouillon dans
  l'onglet (`sessionStorage`), jamais dans `localStorage` ; l'envoi reste
  modifiable ; la mention dit à quoi ça sert, qui lit (Loïc seul), combien de
  temps (« Gardé tant que je suis référent. Demandez, j'efface. ») et « Jamais
  votre nom à l'écran » ;
- le conducteur reçoit les fiches (liste repliée, export CSV local) et en
  garde une copie dans son onglet ; la projection n'en reçoit que le nombre,
  même en vue V ; la liste nominative se cache pendant que la page est montrée.

**Le pont avec le hub** (`../assets/seance-pont.js`) : une fiche ou la page
Découvrir ouverte depuis la tablette (lien de la balade) envoie ses ♥ « Ça me
parle » à l'écran, sans nom ; une pastille le dit, et le pied de page aussi.
Sans séance, le pont ne fait rien. Avec la base, la tablette relaie depuis
l'onglet de la séance (un iPad peut suspendre cet onglet : délai à mesurer).

## L'atelier

Trois chemins : **un document**, **juste une idée** (une phrase, un texte ou une
page à toucher en retour), ou **regarder** des essais déjà faits (`modeles/`,
rien n'est envoyé). Chaque tablette choisit un document (photo, PDF de 3 Mo au
plus, texte collé, ou un exemple), une tâche (plus simple, trois niveaux d'aide, quiz, questions
à l'oral, petit jeu, autre chose) et un modèle de Claude. La réponse s'écrit
au fil de l'eau ; un jeu s'ouvre dans un cadre isolé, sans réseau. L'écran
montre les dollars, les tokens lus et écrits qui montent, et la part de chaque
modèle ; la tablette, ce que son essai a coûté. Depuis le conducteur : ouvrir,
fermer, régler le budget (25 $), le nombre d'essais (3) et les tokens par
onglet (25 000), « Repartir de zéro ».

**L'atelier ne vit que pendant son étape.** Passer à une autre étape le ferme ;
la base refuse aussi toute demande quand l'étape en cours n'est pas
l'atelier (065). En revenant, un clic le rouvre, avec le même budget.

**Les réponses restent à chacun** : gardées dans l'onglet (`sessionStorage`),
elles survivent à un rechargement. À « On en parle », « La suite » et « Une
dernière chose », le bouton « Relire mes réponses », en haut de la tablette, les
rouvre. La remise à zéro de la salle les efface.

**La seule garantie ferme est la limite de dépense réglée dans la console
d'Anthropic**, sur un espace de travail réservé à l'atelier. Le reste évite d'y
arriver :

1. chaque demande met de côté son **coût maximal** (le document au plus lourd, la
   réponse au plus long) avant de partir ; la différence est rendue à la fin.
   Quand le reste ne suffit plus, la demande attend si d'autres sont en cours,
   et sinon elle est refusée (`seance_atelier_reserver`, 065) ;
2. une demande interrompue, ou en erreur une fois commencée, garde son coût
   maximal ; refusée d'emblée par l'API, elle ne compte pas ;
3. trois essais et 25 000 tokens **par onglet**, une demande à la fois : un
   nouvel onglet redonne trois essais, c'est le budget commun qui borne ;
4. 16 000 tokens lus au plus, et une longueur de réponse plafonnée par tâche.

Ce que ce compte ne voit pas : une demande confiée à un modèle de secours après
un refus en cours de route peut coûter plus que prévu (le vrai coût est alors
compté à la fin) ; une coupure entre la fonction et l'API peut faire payer
deux fois la même demande.

| Mis de côté, au plus | Une page de texte, un quiz | Un PDF, un quiz | Un PDF, un jeu | À la fois, sur 25 $ |
|---|---|---|---|---|
| Haiku | 0,002 $ | 0,003 $ | 0,006 $ | 60 |
| Sonnet | 0,044 $ | 0,067 $ | 0,122 $ | 60 |
| Opus | 0,088 $ | 0,134 $ | 0,244 $ | 60 |
| Fable | 0,175 $ | 0,268 $ | 0,488 $ | 60 (51 si tous demandent un jeu sur un PDF) |

60 demandes à la fois est la limite de l'atelier. Au début, 60 quiz avec Opus
réservent 5,30 $ : les réservations n'assèchent pas le budget. Vers la fin, moins
de demandes passent ensemble, les autres attendent et réessaient seules.
Calcul (15/12) : 200 tablettes, trois essais chacune, tous les modèles mêlés, 8 min :
environ 7 $ réservés à la fois au plus fort, environ 550 demandes servies.

**Ordre de grandeur** (prix publics du 15/12/2026) : une demande ordinaire
coûte environ 0,2 cent avec Haiku, 3 avec Sonnet, 6 avec Opus, 12 avec Fable ;
un jeu, deux à trois fois plus. 25 $ font de 280 à 890 demandes avec Opus.

**Ce qui part, ce qui reste** : le document va chez Anthropic, aux États-Unis,
qui l'efface sous 30 jours et ne s'en sert pas pour entraîner ses modèles sans
accord exprès. **Exceptions** : un contenu que ses contrôles automatiques
signalent comme contraire à ses règles d'usage peut être gardé jusqu'à 2 ans (et
la note de ces contrôles, jusqu'à 7 ans) ; ce que la loi impose de garder aussi. Sources,
consultées le 15/12/2026 :
[durée de conservation, offres commerciales et API](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data)
(page datée du 1/07/2026) et
[API et conservation des données](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention)
(Fable impose ces 30 jours).
Le site et la base ne gardent ni document, ni demande, ni réponse : seulement la
tâche, le modèle et le coût. Au-dessus du bouton d'envoi, la tablette dit : « Votre
texte part chez Anthropic, aux États-Unis, qui l'efface en principe sous 30 jours.
Rien de personnel, sur vous non plus. », puis « Aucun nom d'élève, aucune note.
Vérifié ? »

**Mise en service, par Loïc** (dans l'ordre) :

1. Fait le 17/12 : les migrations 063 à 065 et 067 sont en base, la fonction est
   en ligne. 🔴 Elle s'arrête seule le 18/12/2026 à 13 h (constante `FIN` de
   `atelier.ts`) : pour resservir, changer la date et redéployer.
2. Les crédits : l'abonnement Max comprend 100 $ de crédits d'API par mois
   (claude.ai, *Settings*, *Billing*, *API credits*). Il faut les rattacher à
   une organisation de la console, et **ce choix ne se change pas seul** :
   [la page d'aide](https://platform.claude.com/docs/en/about-claude/api-credits-for-subscribers).
3. Dans la console (platform.claude.com) : un espace de travail « atelier »,
   une limite de dépense de 80 $ (40 $ par séance, deux séances), une clé créée **dans cet espace** ; de même un
   espace « tri » pour « Claude range le reste » (les mots du nuage, 25 $ au
   plus en tout ; 400 mots coûtent moins d'un cent).
4. Depuis `Site-Web-Portfolio/`, dans un terminal à soi. La clé ne se colle ni
   dans une conversation, ni dans un fichier du dépôt :

       supabase secrets set ANTHROPIC_API_KEY=…
       supabase secrets set ANTHROPIC_API_KEY_LOIC=…
       supabase functions deploy seance-atelier --no-verify-jwt

5. Ouvrir `index.html?base=1&salle=ESSAI`, étape « À vous d'essayer » : le
   conducteur doit dire « ✅ Claude est branché. ». Ouvrir l'atelier avec un
   budget de 1 $, essayer une fois chaque tâche sur un iPad.
   Puis, à la météo, le bouton « Claude range le reste ».
6. Après la séance : supprimer les deux clés dans la console.

Si le conducteur dit que **la fonction ne trouve pas la clé**, refaire l'étape
4 (le secret, puis le déploiement) ; qu'elle **ne répond pas**, la déployer, ou
passer l'étape : rien d'autre n'en dépend. Sans `?base=1`, l'atelier répète
avec un texte d'exemple et ne dépense rien.

Un compte d'API neuf a des limites par minute, et peut ralentir quand la charge
monte d'un coup : la tablette attend et réessaie d'elle-même. Faire partir la
salle par rangées étale la charge.

Essais : `deno test --allow-env --allow-read supabase/functions/seance-atelier/`
(28 essais, faux réseau) ; `python -X utf8 _outils/tests/seance-atelier-base.py
--simultane` (063 à 065 sur un Postgres jetable).

## Le quiz : Diapason dans la séance

La projection ouvre `outils/quiz/animer.html?seance=1` dans un cadre, à côté de
l'amphi par équipes ; la tablette ouvre `outils/quiz/?salle=SEANCE&seance=1&nom=…`
et entre seule, sous un pseudo tiré au sort (« Milieu 417 »). « Suivant » fait
tout : ouvrir la partie (mise libre cochée), poser, corriger, finir.

- **Avant** : se connecter à Diapason dans le navigateur qui projette ; coller
  `bdd/schema/067-quiz-400-joueurs.sql` (🔴 sans lui, le 121e joueur est refusé) ;
  importer le quiz dans Diapason (salle `SEANCE`).
- **Le quiz de secours** : le bouton 🛟 du téléphone joue les mêmes questions sans
  Diapason. Elles se lisent dans la base à l'arrivée sur l'étape (session du
  gestionnaire, jamais le dépôt) et restent dans le navigateur. Si Diapason
  s'arrête en route, il reprend à la question en cours. L'association et la
  remise en ordre sont sautées. Deux appuis quand Diapason marche, un seul
  quand il est en panne.
- **Le pont** (`quiz-eleve.js`, `quiz-animer.js`) n'existe que dans un cadre avec
  `seance=1` : des messages de même origine, des points et des numéros de
  question, jamais un pseudo ni une bonne réponse.
- **Pas de temps réel en séance** : les tablettes relisent la partie toutes les
  2 à 3 s ; la limite des 200 connexions ne se pose plus.
- **Diapason pas connecté** : « Suivant » reste sur l'invitation ; le conducteur
  propose la connexion, le quiz direct, ou « Passer sans jouer ».
- **Score d'équipe** : la moyenne par personne, corrigée pour qu'un retardataire
  ne pénalise pas son équipe ; une équipe s'affiche dès son premier joueur.
- **Plan B, le quiz direct** : le fichier reste dans le navigateur du conducteur ;
  douze des quatorze questions (ni association, ni remise en ordre).

## Après la séance : le hub qui reste

`../ensemble.html` est la page des QR codes affichés (`../affiche.html`, à
imprimer en A4). Loïc la nourrit par `../donnees/vie.js` : dates, comptes
rendus, découvertes, projets, échanges.

Son formulaire « À vous » écrit dans la **salle `HUB`**, créée par 063, sans
heure de fermeture. Loïc lit les demandes dans
`index.html?base=1&salle=HUB`, panneau « Idées des collègues », connecté au
tableau de bord. Rien ne s'affiche sur la page sans lui. 600 demandes au
plus : « Remettre à zéro » dans cette salle refait la place sans les effacer ;
`seance_piloter('HUB', 'fermer')` retire le formulaire. Sans 063, la page
invite à écrire par EcoleDirecte.

## Réagir, montrer sa page, régler le temps (16/12)

- **« Réagir »** (`assets/reactions.js`, étape technique `'reactions'`) : dans la
  barre de chaque tablette, à tout moment : six émojis, un mot (140 signes),
  « C'est une question ». Sans nom. Plafonds par tablette : 120 émojis,
  40 mots ; deux émojis à moins de 0,7 s n'en font qu'un.
- **Le fil** : en bas à gauche de la projection, en filigrane. Touche **E**,
  bouton 💬 de l'en-tête ou du conducteur. Les émojis montent aussitôt ; les
  mots attendent la relecture de Loïc (« Mots : je relis d'abord »), ou
  s'affichent aussitôt, d'un clic. Les questions ont leur liste : « À
  l'écran » en montre une en grand ; → , Échap ou un changement d'étape la
  retire. Tout est gardé, exporté en CSV et compté dans les statistiques.
- **« Montrer ma page »** (`assets/miroir.js`) : copie exacte de la page du
  conducteur, défilement et souris compris, notes 🔒 comprises. Seuls les
  textes privés (`[data-prive]` : noms, idées, mots non relus) sont remplacés
  par des points. Le miroir passe par le navigateur : conducteur et projection
  doivent tourner sur le même ordinateur ; sinon, l'ancienne vue résumée.
- **Durées** : − et + à côté de chaque étape du conducteur. Les heures et la
  fin se recalculent, sur la projection aussi ; « Remettre les durées
  prévues » annule. Les durées réglées vivent dans l'état commun
  (`_seance.durees`), pas dans `deroule.js`.
- **`tablettes.html`** : le mur des tablettes, une par étape, pour voir et
  toucher ce que voient les collègues (bouton « Voir les tablettes »).

## La vue conducteur résumée (repli du miroir)

Quand le conducteur n’est pas ouvert sur le même ordinateur, touche **V** (projection ou conducteur) ou bouton **« Montrer ma page »** :
la projection montre, en grand, ce que voit Loïc — le déroulé minuté, l'étape
et son chrono, les notes, les compteurs (tablettes, ont répondu, idées
notées), et le **pilotage de l'étape**. → et ← continuent de marcher. Le
conducteur affiche un bandeau jaune tant que sa page est montrée.

N'apparaissent **jamais** sur la projection :

- les **noms** du formulaire d'idées (le noyau ne les garde que sur le
  conducteur ; ailleurs ils valent `null`) ;
- une note qui commence par **🔒** ou contient « [à compléter » ;
- dans un pilotage : tout petit texte qui contient « proposition », « à
  valider », « à vérifier », « à compléter » ou « à confirmer », tout élément
  `.s-pas-projete` ou `[data-pas-projete]` (les doutes et notes de
  « Comment je produis », par exemple), et les mots masqués du nuage ;
- un module avec `pilotageProjete: false` n'y montre pas son panneau.

Un pilotage long (données, mots) est coupé en bas sur la projection : il se
lit en entier sur l'ordinateur.

## Répétition et simulation

- Bouton « Répétition » du conducteur : la projection (1920 × 1080 réduite) et
  un iPad en cadre, côte à côte. « Tourner » change l'orientation ; « Autre
  tablette » recharge le cadre avec un nouveau participant. Pour plusieurs
  tablettes, ouvrir `participer.html` dans d'autres onglets.
- Simulation : bouton du conducteur (nombre réglable) ou touche S. Les faux
  participants `sim-001…` répondent à chaque étape, étalés dans le temps, avec
  un hasard à graine. Arrêter retire leurs réponses, pas celles des vraies
  tablettes ; la **remise à zéro** efface tout et repart de l'accueil. S'il y a
  des idées reçues, une seconde question demande s'il faut les effacer aussi. La simulation n'écrit jamais en base.

## Stockage

- `localStorage['formation.seance.<salle>']` : le magasin du conducteur et de
  la projection (étape, réponses, états). Ids aléatoires ; les **réponses
  privées** (`'idees'`) y sont réduites à `{v: null, t}`. Même règle pour les
  instantanés envoyés aux autres pages.
- Réponses **techniques** (`'traces'`) : elles comptent une tablette comme
  vue, pas comme « a répondu ».
- `localStorage['formation.seance.<salle>.debut']` : l'heure de début.
- `sessionStorage` de la tablette : son id, ses réponses, son profil de
  balade, ses traces, le brouillon des idées, le pont vers le hub, les réponses
  de l'atelier (`formation.seance.<salle>.atelier`). Tout est propre à l'onglet :
  un autre onglet est une autre tablette.
- `localStorage['formation.favoris']` : les ♥ du hub (déjà là avant la
  séance ; ceux posés avant partent aussi à l'écran pendant la balade).

## Vérifié (15/12, Chromium sans fenêtre)

- La projection de la première à la dernière étape, toutes les sous-diapos, à
  1920 × 1080, avec 200 participants simulés (15/12 au soir).
- Les tablettes à 1180 × 820 et 820 × 1180, chaque étape faite à la main ; les
  trois tailles de texte ; le bouton 💡 ne recouvre aucun bouton.
- Téléphones 390 × 844 et 360 × 740, les douze étapes (18/12) : rien ne dépasse
  de l'écran, les mots tiennent dans leurs cases (deux tuiles par ligne).
- L'atelier en entier (photo réduite, PDF, texte, refus, arrêt, jeu isolé du
  réseau), puis la vraie page contre la vraie fonction avec un faux Claude.
- La conduite, la vue V, une page ouverte en retard, une tablette rechargée,
  les faux noms absents de la projection et de `localStorage` (14/12).
- Aucune erreur de console, aucun débordement ; cibles d'au moins 44 px.
- Requêtes externes, en répétition locale (sans `?base=1`) : aucune tant que
  Diapason n'est pas connecté sur la projection. Au quiz, dès que Loïc s'y connecte,
  la tablette interrogerait la vraie base de Diapason (`quiz_salle`, en lecture) :
  c'est le vrai jeu.
- `node verifier.mjs` : aucun problème dans les pages de la séance ni du hub ; sous
  `formation/`, seulement deux identifiants en double dans des pages écrites par
  l'IA et montrées telles quelles (`modeles/oraux-*.html`).
- 16/12 : réactions, fil, question en grand, miroir, durées, balade à plusieurs
  besoins, « La suite », statistiques (somme, moyenne), avis, « Mon idée » :
  joués dans Chromium et WebKit, puis réactions, suite et avis avec la vraie
  logique SQL de 063 sur un PostgreSQL local. Aucune erreur.
- Pas vu : Safari sur un vrai iPad, le PC de l'amphi, le vrai Supabase, le
  vrai Claude, le wifi de l'amphi.

## Ce qui reste avant le 18/12

1. **Publier le site** (commit et push, par Loïc), puis l'essayer avec
   `?base=1` sur un vrai iPad. Pour l'atelier : 065, les clés, la fonction
   (« Mise en service »).
2. **Le test de charge à 200** sur le vrai Supabase (`?charge=200`, ci-dessous) ;
   et coller `067-quiz-400-joueurs.sql` (Diapason refuse le 121e joueur sans
   lui). Puis **l'atelier** : mise en
   service ci-dessus, ou retirer l'étape du déroulé.
3. **Un vrai iPad** (Safari) et **le PC de l'amphi** : écran dupliqué ou
   étendu (dupliqué : la page du conducteur est à l'écran) ; la propriété CSS
   `zoom` de la vue V ; le liseré du hub ; le wifi.
4. **Les captures de Claude pour les mots** (prompt, token, fenêtre de
   contexte, agent, API) : chaque cadre dit ce qu'il faut y voir
   (`?audit=1`) ; déposer `contenus/img/mot-<id>.png` (PNG 16:10, rien de
   personnel), puis passer `prete: true` dans `contenus/mots.js`.
5. **Le plan de l'amphi** (compté par Loïc le 15/12) : essayer sur place (convention
   gauche-droite vue des gradins) : `options.plan` dans `contenus/deroule.js`.
6. **Auditer les 13 questions** du quiz (déjà importé), vérifier que la salle
   `SEANCE` est libre.
7. **Ce qui est `[à compléter par Loïc]`** : l'outil de dictée (coût, lien),
   ce que ça m'a coûté, ce qui m'a surpris (données) ; confirmer ou retirer
   « ≈ 18 M de jetons » et « > 60 affirmations retirées ».
8. Une **adresse courte** pour les tablettes (l'adresse complète est longue).
9. **Tester L'Assistant de l'État** (assistant.numerique.gouv.fr) avec une
    adresse académique : l'accès des enseignants n'est pas confirmé.
10. Après le 18/12 : supprimer la clé de l'atelier ; les fichiers d'analyse du
    questionnaire restent hors du dépôt (citations).

## Propositions à valider (Loïc)

**Socle et déroulé** — l'accroche « Ceci n'est pas une formation. » ; l'écran
d'attente ; l'heure de début 10:00 ; les deux lignes sur les traces ; l'ordre
et ses durées (69 min) ; le titre « Une dernière chose… », qui ne
dévoile pas la surprise ; toutes les notes du conducteur (dont la note 🔒 de
la balade) ; « Ma page de conduite ».

**Météo et nuage** — le plan 4 · 12 · 4, 15 rangs, zones de 4 places sur
3 rangs, plan droit ; l'écran partagé automatique ; les touches ; les
phrases du bulletin (générées par des règles) ; les textes de la tablette
(« Où êtes-vous dans l'amphi ? », « Gauche et droite : face à l'écran ») ;
cinq mots au plus ; le logo dans le bulletin ; les mots de la simulation.

**Ce que vous m'avez dit** (page `../questionnaire.html`) — les phrases-titres
(PLAN de `forms-agreger.py`) ; les regroupements (« Peu, pas, ou à
contrecœur », « Scepticisme ou opposition ») ; les huit « Donc… », qui disent
ce que chaque réponse a changé.

**Comment je produis** — les sept idées, leurs titres et leur ordre ; « Du
temps gagné ? Non. J'ai fait beaucoup plus. » ; les fiches des maillons et les
titres du panneau des interdits ; « sans clavier » sous Je dicte ; afficher ou
non le palier Ultra (200 $) ; la comparaison des quatre Claude (un seul essai
par modèle : c'est dit à l'écran du conducteur).

**Quelle IA pour quoi** — tout l'avis prêté à Loïc, d'après son message du
15/12 ; les six besoins ; les cinq règles ; les mesures (test AA-Omniscience,
lu le 15/12/2026).

**À vous de jouer** — le fond des 13 questions, leurs « pourquoi » et « à
retenir » ; les paris (« Mise libre ») ; l'annonce « ✨ Nouveautés » des paris,
quand les collègues auront Diapason.

**L'atelier** — les trois chemins, les six tâches et leurs consignes, les trois
amorces d'idées, les quatre modèles et leur mot, 25 $, 3 essais et 25 000 tokens
par onglet, Opus choisi d'avance ; les bandes de la galerie `modeles/`.

**La suite** — les six sortes de rendez-vous, « Je peux aussi juste animer, et
écouter. », tous les textes de `../ensemble.html`, les trois découvertes.

**Les mots** — la carte « Les entreprises », la bande des modes de « IA
générative », « vibe coding » (entré le 15/12), les 12 articles et leur résumé ; ce que chaque capture doit
montrer ; les textes de la tablette (« Quels mots ne connaissez-vous pas ? »,
« C'est noté », « Changer d'avis ») ; → montre d'abord la capture en grand ;
les probabilités de la simulation.

**Balade, idées, statistiques** — la liste « Ce qui vous a inspiré » (dix
fiches et la séance) ; la durée de garde des idées ; les seuils et
le moment d'ouverture de la fenêtre (étapes calmes : choix de l'intégration) ;
tous les textes des statistiques et la morale ; « Les coups de cœur de la
salle » et la pastille « ♥ N à l'écran, sans votre nom ».

**Charte** — les couleurs des portes du hub (six mélanges de la charte) ; le
vert pour le bouton principal, le rouge pour les cœurs, le jaune pour « IA » ;
le programme provisoire ; la note à la direction ; l'affiche.

**Base** — voir « Propositions à valider (Loïc) — base » ci-dessous.

## Brancher en base

> 063 et 064 sont en production, 065 reste à coller. Fichiers :
> `assets/seance-supabase.js`, `bdd/schema/063-seance-formation.sql`,
> `064-seance-atelier.sql`, `065-seance-atelier-tokens-tri.sql` (projet `ztyv…`,
> celui du site et de Leitner).

### Comment ça marche

| Qui | Ce qu'il fait | Rythme |
|---|---|---|
| Tablette | relit l'étape et l'état (`seance_etat`) ; ne reçoit **pas** les réponses des autres | toutes les 4 à 6 s (tiré au hasard), 15 s page cachée |
| Tablette | envoie ses réponses par lots (`seance_repondre`) ; une file dans l'onglet garde tout pendant une coupure | 300 ms après le geste |
| Conducteur, projection | relisent état et réponses (`seance_lire`), pilotent (`seance_piloter`) | toutes les 2 s |
| Conducteur seul | relit les idées pour son panneau (`seance_idees_lire`), jamais la projection | toutes les 10 s |

- **Pas de temps réel.** Conducteur et projection ouverts dans **le même
  navigateur** se suivent aussitôt (canal local) ; sinon, en 2 s.
- **Session** : conducteur et projection pilotent avec la session du
  **tableau de bord** (`prof/`, compte gestionnaire), ouverte dans le même
  navigateur. Sans elle, un bandeau le dit, et la page reprend seule après
  la connexion. Si la projection tourne sur le PC de l'amphi : s'y connecter
  au tableau de bord, puis se déconnecter à la fin.
- Garder conducteur et projection **visibles** (deux fenêtres, pas deux
  onglets) : un onglet caché est ralenti par le navigateur.
- La **simulation** reste sur l'ordinateur : elle n'écrit jamais en base.
- **Idées** : en base dans leur propre table, lisibles du gestionnaire seul ;
  le panneau du conducteur les relit (liste repliée, export CSV) ; la
  projection n'en reçoit que le nombre. La remise à zéro ne les efface
  que si Loïc répond OK à la seconde question.
  Conservation : sans échéance, tant que Loïc est référent ; les trois gestes
  d'effacement (une personne le demande, une date, la fin de la mission) sont
  en tête de 063.
- Bandeaux : tablette, « Connexion perdue… vos réponses sont gardées » (après
  3 échecs et 8 s) ; conducteur, une pastille d'état en bas à gauche ;
  projection, rien quand tout va bien.

### Ordre de publication

1. **Les fichiers SQL d'abord**, par Loïc : 063, 064 (déjà en place), puis 065.
   Attendu en fin de 063 : `tables_seance = 4`, `fonctions_seance = 8`,
   `rls_seance = 4`. Les coller dans l'éditeur SQL du tableau de bord Supabase
   (projet `ztyv…`), comme depuis le 17/10. 🔴 Pas de `supabase db push` : la
   CLI croit les dernières migrations non appliquées, elle les rejouerait.
2. **Puis le site** (commit et push du dépôt).
3. Le jour J : se connecter au tableau de bord, ouvrir
   `index.html?base=1&salle=<CODE>` ; le QR des tablettes porte `base=1`.

Si la base ne répond pas, la page dit « la séance n'est pas encore installée » et
continue en local sur l'ordinateur.

### Le test de charge, avant le 18/12

Sur l'ordinateur de Loïc, connecté au tableau de bord :

    formation/seance/index.html?base=1&salle=CHARGE&charge=200&duree=120

200 tablettes simulées (relectures, réponses, traces), le conducteur et la
projection, pendant 2 min ; un panneau donne, par fonction, les appels, la
médiane, le 95e centile et les erreurs ; la salle `CHARGE` est ensuite remise
à zéro et fermée. Refusé hors d'une salle `CHARGE…`.

- Attendu (calcul du 063) : environ 45 requêtes par seconde. Seuil proposé :
  aucune erreur, 95e centile sous 500 ms. Au-delà : allonger la relecture des
  tablettes (`RELECTURE_MIN`, `RELECTURE_MAX` en tête du fichier).
- Il mesure **le serveur**, pas le wifi de l'amphi : faire aussi un essai sur
  place avec quelques vrais iPad.
- **Fait le 17/12/2026, 80 tablettes simulées depuis une seule connexion**
  (arrivée en 4 s, réponses groupées, puis relectures au rythme du quiz) :
  60 requêtes par seconde, 4 000 requêtes, aucune erreur, 95e centile 57 à 134 ms,
  0,4 s au pire.

### La limite de l'offre gratuite, et Diapason

L'offre gratuite de Supabase admet **200 connexions temps réel simultanées**
(et 100 messages par seconde) ; au-delà, la connexion est refusée
(`too_many_connections`). Source : supabase.com/docs/guides/realtime/limits,
consulté le 14/12/2026. Les requêtes HTTP, elles, ne sont pas comptées
(« Unlimited API requests », supabase.com/pricing).

- La séance n'ouvre **aucune** connexion temps réel.
- **Diapason joué dans la séance** n'en ouvre pas non plus, sauf l'écran : les
  tablettes relisent `quiz_etat` toutes les 2 à 3 s, soit environ 80 requêtes par
  seconde à 200. Jamais mesuré sur le vrai Supabase.

### Vérifié (banc local)

- 063 et 064 sur un PostgreSQL 18 jetable, joués **deux fois**, puis les
  essais de `_outils/tests/seance-atelier.test.sql` (15/12) : droits,
  conservation, salle `HUB`, budget. Les bornes de taille, de débit et de
  tablettes ont passé 119 contrôles le 14/12, sur une version de 063 qui ne
  diffère que par la conservation et la salle `HUB`.
- Les vraies pages, le 14/12, dans Chromium, chaque appel exécuté par la logique SQL
  du 063 (deux passages, 61 contrôles) : tablette arrivée avant l'ouverture,
  réponses, étapes, état partagé, idées (aucun nom sur la projection ni en
  localStorage), coupure du réseau avec rechargement (rien perdu, même
  uuid), jeton renouvelé (noms du tableau de bord intacts) ou refusé (401),
  remise à zéro, sans session, compte non gestionnaire, test de charge ;
  1920 × 1080, 1280 × 720, iPad 1180 × 820 et 820 × 1180 sans débordement ;
  aucune requête externe ; aucune erreur console hors des refus provoqués.
- Pas vu : le vrai Supabase, Safari sur iPad, le wifi de l'amphi.

### Propositions à valider (Loïc) — base

- La salle `HUB`, ouverte sans échéance, et ses 600 demandes au plus.
- Les bornes : 20 réponses par lot, 6 000 octets par valeur, 60 réponses par
  10 s, 300 clés et 3 000 réponses par tablette, 600 tablettes par salle,
  salle ouverte 12 h.
- Pilotage réservé au gestionnaire (pas aux collègues).
- Les textes des bandeaux.
