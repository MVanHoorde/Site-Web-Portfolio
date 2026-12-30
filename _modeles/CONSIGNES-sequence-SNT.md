# CONSIGNES — Séquence SNT (un thème du programme)

## Portée & contexte (à lire avant tout)

Ce document couvre **un seul des deux gabarits du site** : les **séquences SNT**
(Sciences numériques et technologie, seconde) — séquence → séance → étape →
champ, verrouillage progressif, mode enseignant, page autonome à CSS/JS inline.

⚠ **Il ne s'applique PAS aux chapitres de physique-chimie** (thème → chapitre →
sections, code de déblocage, fiche élève imprimable) : leurs consignes sont dans
`_modeles/CONSIGNES-chapitre-PC.md`. Ne jamais transposer ici les régimes A/B, la
bibliothèque de composants PC (`.encart`, `.formule-bloc`…), le verrou à code, ni
les jalons 1→7 : ce sont deux systèmes différents. Le système PC est **rodé** (14
chapitres ébauchés) ; le système SNT est en **phase 1**, avec **8 séquences** amorcées
(t0 à t7) : le Web (`t2`, la référence d'origine), Internet (`t1`) et
l'**Introduction — Les systèmes informatisés** (`t0`, statut particulier :
voir §8) sont en V0 complète ; Photographie (`t7`) et les quatre thèmes du
chantier du 18/07 — Réseaux sociaux (`t3`), Données structurées (`t4`),
Localisation (`t5`), Informatique embarquée (`t6`) — sont en **V0 partielle**
(S1 rédigée, suite en squelettes). Les conventions se confirment d'une séquence à
l'autre, mais **rien n'est validé** — voir « Ce qui n'est pas encore arrêté »,
en fin de document.

| | **Ce document (SNT)** | **Chapitre PC** |
|---|---|---|
| Structure | séquence → séance → étape → champ | thème → chapitre → sections |
| Style | CSS inline dans la page (autonome) | gabarit + `style.css` du site |
| Déblocage | verrouillage progressif + mode enseignant | code 6 caractères + SHA-256 |
| Persistance | **base de données** Supabase (voir §5, §7) | `localStorage` — hors périmètre |
| Trace élève | « Télécharger ma fiche » (récap HTML) | fiche imprimable A4 |
| Correction | en direct (QCM/trous/schéma), simulée (texte libre) | corrigés dépliables rédigés |

Communs aux deux : RGPD (polices auto-hébergées, jamais de CDN), HTML/CSS/JS
vanilla sans build, responsive (cible iPad), livraison en archive delta, mise à
jour de `_suivi/`.

## 1. Le projet en une phrase

Une **séquence numérique pour les élèves de seconde en SNT** : chaque séquence du
programme est une suite de **séances fléchées**. L'élève suit des activités
(vidéos, manips, exercices), puis **complète une fiche** dont une partie se
**corrige automatiquement**. À terme, cette séquence devient la colonne vertébrale de
l'enseignement SNT de Loïc.

Les 7 thèmes du programme sont listés sur `pages/2nde-snt.html` (cartes
`.chapitre`). Une séquence = un thème.

Sur le **fond pédagogique** (choix des notions, formulations, progression,
accroches), la vision de Loïc est souveraine : ton rôle est l'échafaudage —
chercher, structurer, coder, proposer une V1 dans son ton. Tout contenu que tu
proposes est signalé comme **proposition à valider**. La validation est un acte
explicite de Loïc, jamais présumée ; la mise en ligne n'est pas un jalon.

## 2. Fichiers de référence

| Fichier | Rôle |
|---|---|
| `pages/2nde-snt-t2-le-web.html` | **Séquence de référence (V0 d'origine)** — source de fait pour la structure, les champs et le JS. Page autonome, CSS/JS inline |
| `pages/2nde-snt-t1-internet.html` | Séquence Internet (V0) — première déclinaison, enseignée avant le Web |
| `pages/2nde-snt-t0-systemes-informatises.html` | **Introduction (V0)** — cours « Les systèmes informatisés » **entrelacé** avec le tutoriel du dispositif ; référentiel vivant du fonctionnement du cours (voir §8) |
| `pages/2nde-snt-t7-photographie-numerique.html` | Séquence Photographie (V0 partielle) — `PHO·x` |
| `pages/2nde-snt-t3-reseaux-sociaux.html` | Séquence Réseaux sociaux (V0 partielle) — `SOC·x`, chantier 18/07 (§14) |
| `pages/2nde-snt-t4-donnees-structurees.html` | Séquence Données structurées (V0 partielle) — `DAT·x`, court 2 séances (§14) |
| `pages/2nde-snt-t5-localisation-cartographie.html` | Séquence Localisation & cartographie (V0 partielle) — `LOC·x` (§14) |
| `pages/2nde-snt-t6-informatique-embarquee.html` | Séquence Informatique embarquée (V0 partielle) — `EMB·x` (§14) |
| `pages/2nde-snt.html` | Page de niveau SNT : carte « Pour commencer » + les 7 cartes de thèmes, d'où part chaque séquence |
| `assets/css/fonts.css` | Polices auto-hébergées (voir §5) — **seule** source de polices autorisée |
| `_suivi/chapitres.md` | Section « Seconde — SNT » : état réel de chaque séquence |

Il n'existe pas de fichier `gabarit-sequence-snt.html`, et il n'en faut plus :
**le gabarit, ce sont les deux ressources partagées** `assets/css/sequence-snt.css`
et `assets/js/sequence-snt.js` (extraites de `t1` le 23/07/2026). Une nouvelle
séquence les charge et n'écrit que son contenu. Pour la structure HTML, on part
de `pages/2nde-snt-t1-internet.html`, seule séquence déjà portée.

## 3. Grammaire de la séquence (à respecter partout)

**Hiérarchie :** `séquence` → `séance` (≈ 1h30) → `étape` (une notion) →
`champ` (exercice).

**Trajet d'une étape**, toujours dans cet ordre :

1. **objectif** (🎯) ;
2. **ressources fléchées** — chacune avec un *code d'activité* en monospace type
   `WEB·2b`, un *type*, et un *timing* ;
3. **à retenir** ;
4. **champ à compléter**.

### Types de champs (déjà codés — les réutiliser, ne pas les réinventer)

| Champ | Correction | Marquage dans le HTML |
|---|---|---|
| **QCM** | en direct (vert/rouge), valide l'étape | `data-qcm`, `data-correct` |
| **Texte à trous** | en direct | `data-cloze`, `data-check-cloze` |
| **Schéma à légender** (SVG + menus déroulants) | en direct | `data-diagram`, `data-check-diagram` |
| **Définition / texte libre** | copier-coller **bloqué**, envoi « pour correction », statut *en attente* → *validé* | `data-free`, `data-send-free` |
| **Réflexion perso** | **non notée**, bouton « Partager avec la classe » | `data-share`, `data-share-note` |
| **Dépôt de photo / copie d'écran** | valide l'étape au dépôt | `data-depot`, `data-depot-code` |

🔴 **Tout ce que l'élève a saisi revient au rechargement, sur tout appareil.**
Une étape « validée » dont le contenu a disparu, c'est un élève qui refait son
travail en boucle (signalé en classe le 06/10/2026 : t0 2.4 et les photos de la
séance 4). Ce que le moteur rétablit : trous, menus à « Vérifier » et étiquettes
posées (état de la séquence, `champs`) · réponses rédigées et partagées · notes
de visionnage · **photos déposées** (stockage privé `depots`, `<compte>/<séquence>/<code>.jpg`
— d'où le `data-depot-code` obligatoire) · **QCM finis** (`…/qcm-N`, même dans
une étape pas encore validée, diagnostic compris) · **QCM en cours** (`…/qcm-N-encours`,
les choix déjà faits : le QCM reprend à la question suivante) · réponses rédigées **sans code** (`…/redac-N`).
La page **dit** si une photo n'est pas enregistrée (élève non connecté, envoi
échoué) : jamais de silence. Un **nouveau type de champ** n'est pas fini tant que
sa reprise n'est pas écrite et éprouvée en rechargeant la page — le banc d'essai
à fausse base (11/10/2026) le fait pour toutes les pages branchées.

🔴 **L'enregistrement ne doit jamais écraser la base** (module `EtatSNT`, tête de
`sequence-snt.js`). Une lecture ratée au chargement n'est pas « rien en base » :
avant chaque écriture, le moteur relit la base et y **fusionne** ce qui lui
manque ; une lecture qui échoue **bloque** l'écriture. Une écriture ratée se
**retente** (5 s, 15 s, 30 s, puis chaque minute) et un **bandeau** le dit dès le
deuxième échec ; une session perdue propose « Me reconnecter », et ce qui était en
mémoire part en base **avant** le rechargement — seulement si c'est le même
élève qui revient. Côté `progression.js` : un raté réseau au renouvellement du
jeton ne déconnecte plus, et le jeton stocké (renouvelé par un autre onglet) fait
foi sur celui gardé en mémoire.

- Une réponse de texte libre validée peut **révéler un encadré de contexte**
  (point d'histoire, biblio) — `data-reveal`.
- La **réflexion perso ne juge jamais** : pas de bon/mauvais, on valorise.
  C'est un choix arrêté, ne pas y ajouter de correction.
- **La fenêtre d'écriture** (`data-focus`) — tout est dans le moteur, rien à
  écrire dans la page :
  - **« — Réduire »** (ou Échap) la range pour relire l'énoncé, texte gardé ; le
    bouton du champ devient « Reprendre mon brouillon ». « Annuler » demande
    confirmation dès qu'il y a du texte. Le **QCM plein écran** se réduit de même
    et se reprend à la même question ;
  - **« ✏️ Modifier ma réponse »** après l'envoi, tant que le professeur ne l'a
    pas corrigée ; le nouvel envoi remplace l'ancien, la base archive la version
    précédente. Un champ `data-focus-prevenir="1"` (annoncé « définitif » à
    l'élève) n'a pas ce bouton ;
  - une **palette de symboles** (grec, opérateurs, flèches, unités, modes
    exposant et indice) insère des caractères Unicode : la réponse reste du
    texte. Une fraction s'écrit `(a)/(b)`.
- 🔴 **Une étape n'est faite que quand TOUS ses exercices le sont** — la *garde
  de fin d'étape* du moteur (11/10/2026), qui écoute `etape-validee` en capture.
  Comptent : réponses rédigées (`.rempli`), textes à trous avec leur propre
  « Vérifier » (`data-verifie`), QCM non `data-facultatif` (`data-fait`), menus à
  « Vérifier » (tous sur leur bonne réponse), étiquettes (toutes `.juste`). Tant
  qu'il manque quelque chose, l'étape le dit : « Pour finir cette étape, il te
  reste : … ». Tout autre composant garde sa validation propre ; rien de ce qui
  vit dans un `details`, `.bonus-wrap`, `.bonus` ou `.plus-loin` ne compte ; une
  étape déjà enregistrée comme faite n'est jamais défaite. Une question
  **facultative** se pose donc dans un « pour aller plus loin », jamais nue dans
  une étape `data-gate` : elle y bloquerait la séance. Et une étape `data-gate`
  doit avoir **au moins un geste** qui la valide (terminale c2, bilan : un
  tableau sans case à remplir ne se validait jamais — un bouton `.lu` suffit).

- 🔴 **Chaque question dit où elle en est** (29/12/2026, décision de Loïc pour
  **toute la SNT** : « les élèves passaient à côté des questions »). La page porte
  `<body data-sequence="…" data-cadres>` ; le moteur encadre alors chaque question
  et y pose une étiquette : ○ À faire · ◐ En cours · ✓ Rendu, pas encore relu
  (vert **hachuré**, comme dans le menu) · ✓ Fait · ↺ À reprendre · + En plus.
  Rien à écrire à la main : `cadresMaj()` reconnaît réponse rédigée, QCM, activité,
  réponse personnelle, dépôt, fiches d'élément, relevé, rappel de mémoire, et le
  `.field` qui porte des trous, des menus, un tri, des étiquettes ou le schéma à
  reconstituer. À respecter en écrivant une page :
  - la **légende** commence par la ligne `.leg-cadre` et reprend les **mêmes six
    mots** que les étiquettes (`pip`, `doing`, `rendu`, `done`, `reprendre`, `enplus`) ;
  - un exercice vit dans un `.field` à lui, **jamais** dans celui d'un autre ;
  - plusieurs dépôts dont un seul est demandé : `data-un-suffit` sur leur grille ;
  - un nouveau type d'exercice annonce sa fin par
    `el.dispatchEvent(new CustomEvent('exo-fini',{bubbles:true}))`, **avant**
    `etape-validee`, et s'ajoute à `CADRE_EXO` et `CADRE_TRACE` (`sequence-snt.js`) ;
  - pas de cadre sur ce qui n'est pas une question : nuancier, potence, vidéo, notes ;
  - l'étiquette ne dit que ce qui est **prouvé** : « Rendu » quand la base a reçu la
    réponse (`data-envoi="ok"`), « En cours » si l'envoi, le partage ou la photo a
    échoué, et « En cours » tant que « Vérifier » n'est pas touché. Pour cela, le
    clic laisse une trace à côté de la saisie (`…/menus-N-ok`, `…/etiq-N-ok`,
    `…/cloze-N-ok`) : `1` vérifié et juste, `0` vérifié et faux, `m` modifié depuis ;
  - une activité de bonus placée **hors d'une étape** se range sous
    `bonus/act-<identifiant>` : son identifiant doit être unique dans la page ;
  - un script qui change l'état d'une question sans passer par le moteur envoie
    `document.dispatchEvent(new CustomEvent('cadre-maj'))` : l'étiquette et la phrase
    « il te reste… » se recalculent ;
  - « À faire » ne veut pas dire « bloquant » : un dépôt, un relevé, un rappel de
    mémoire, un tri ou le schéma n'empêchent **pas** l'étape de se valider.
  Posé sur t0, t1 et m1 ; t2 le prend avec sa nouvelle version. Les pages t3 à t7, encore sur l'ancien moteur, le
  prennent **à leur reconstruction**.

### Éléments transverses

- **Verrouillage progressif** : une séance se débloque quand la précédente est
  **entièrement validée** (étapes marquées `data-gate`). Barre de progression par
  séance (`data-progress`, `data-navlock`).
- 🔴 **Seule une étape `data-gate` compte dans la progression** — pourcentage,
  jauges, anneaux du hub, résumé écrit en base et relu par le tableau de bord.
  Tout le reste (« pour aller plus loin », « Et toi ? », encart France,
  débranché) est **hors 100 %**. Corollaire : **toute étape `data-gate` doit
  avoir de quoi se valider** — QCM, trous, réponse rédigée, tri… ou, pour une
  étape de lecture, le bouton **« J'ai lu »** :
  `<div class="lu" data-valide-sur-interaction><button type="button"><span class="lu-a">✓ J'ai lu</span><span class="lu-ok">✓ C'est noté</span></button></div>`.
  Un QCM `data-facultatif` ne valide rien ; il garde seulement sa trace « déjà fait ».
- **Étape envoyée, pas encore relue** (`attente-corr`) : **hachurée de vert**
  partout (pastille, sommaire, jauges), avec une légende « c'est compté, tu peux
  avancer ». Elle compte dans la progression. Sur une page `data-reponses="personnelles"`
  (l'ES), personne ne relit en ligne : l'envoi valide l'étape en vert plein.
- **« J'ai vu un bug »** : bouton posé par le moteur (`initSignalement`), en bas à
  gauche, pour l'**élève connecté** seulement. Le signalement part en base avec la
  séquence, la page, l'étape et l'appareil, et le **nom et prénom** que l'élève
  saisit en tête du message (`Progression.signaler`,
  `bdd/schema/021`) et arrive dans l'onglet **Signalements** du tableau de bord.
  Rien à poser dans la page ; la page doit seulement porter son `data-sequence`.
  Un signalement retenu rapporte **+0,5 au prochain contrôle** : l'enseignant
  l'accorde depuis le tableau de bord, et le moteur l'annonce à l'élève par une
  fenêtre, une fois, à l'ouverture de sa prochaine page (`annoncerBonus`,
  `bdd/schema/026`).
- **Mode enseignant** : interrupteur qui déverrouille tout — télécommande de
  coordination, et sortie de secours quand un élève est coincé.
- **Télécharger ma fiche** (récap HTML) + **pop-up de fin de séance**. Pas de
  « Recommencer » de séance (retiré le 28/11/2026) : chaque texte à trous et
  chaque jeu de menus a son **« ↺ Refaire »**, à côté de « Vérifier », qui vide
  cet exercice à l'écran et en base sans défaire l'étape ; le QCM a son
  « Refaire le QCM ».
- **Encadrés spéciaux** : « fierté française » 🇫🇷 (bandeau tricolore), « le
  sais-tu » (histoire), **biblio** (liens sources) — la biblio est à ajouter
  **systématiquement** dès qu'on ouvre un point d'histoire.
- **Bonus « pour aller plus loin »** (`data-bonus`) : dépliable, avec des
  **manips fun/geek** (ex. trafiquer un titre via l'inspecteur — `data-trap`,
  `data-trap-reveal`) et des questions ouvertes ambitieuses.
- **Easter eggs** discrets bienvenus (message console, etc.).
- **Activité débranchée** : au moins une par séquence quand le thème s'y prête
  (le Web a sa frise) — tout ne se fait pas devant un écran.

## 4. Design (identité visuelle à conserver)

- **Polices** : `Space Grotesk` (titres), `IBM Plex Sans` (corps),
  `IBM Plex Mono` (codes, balises, URL) — toutes servies par
  `../assets/css/fonts.css`. Voir l'alerte RGPD du §5.
- **Palette** : variables CSS en tête de fichier — fond gris-bleu froid, accent
  **bleu hypertexte** `--link:#2445c7`, **ambre** `--activity` pour les activités,
  **vert** `--ok` pour « validé », plus `--wait` (en attente), `--err`, et les
  teintes dédiées `--france`, `--hist`, `--bonus`. Chacune a son `-wash` (fond
  clair associé). **Réutiliser les variables, ne jamais écrire une couleur en
  dur.**
- `--radius:14px` et `--shadow` sont définis en tête : les reprendre tels quels.

## 5. Règles techniques (les pièges déjà rencontrés)

- 🔴 **Aucune police, aucun script, aucune ressource depuis un CDN.** La maquette
  d'origine de la séquence du Web chargeait Space Grotesk / IBM Plex Sans / IBM Plex Mono
  depuis `fonts.googleapis.com` : chaque élève ouvrant la page aurait envoyé son
  IP à Google. Corrigé — IBM Plex Sans ajouté en woff2 local (400, 400i, 500,
  600 ; sous-ensemble latin, OFL) et déclaré dans `assets/css/fonts.css`.
  **À revérifier sur toute page importée de l'extérieur** (Claude Design compris).
- 🔴 **Aucune donnée de progression en `localStorage` / `sessionStorage`.**
  La progression, les réponses et les scores vivent **dans la base** (Supabase).
  Le seul contenu autorisé dans le `localStorage` est le **jeton de session
  Supabase** — c'est sa raison d'être : reconnaître l'élève d'une fois sur
  l'autre sans mot de passe.
  Interdit : recopier « pour aller plus vite » une réponse, un score, un état
  d'étape ou un déverrouillage en local. Si un cache d'affichage éphémère est
  nécessaire (éviter un rechargement pendant une même séance), il vit **en
  mémoire JS**, jamais persisté.
  (Les chapitres de PC utilisent encore `localStorage` pour leur checklist et
  leur verrou SHA-256 — gabarit distinct, **hors périmètre du branchement** :
  décision Loïc du 20/07/2026, la migration viendra après le pilote SNT, le RPG
  concernant aussi les élèves de physique-chimie.)
- **RGPD dès la conception** : aucune collecte cachée, aucune donnée sensible,
  données minimales.
- Pas de framework, pas de build : HTML/CSS/JS vanilla, lisible et modifiable.
- Responsive (**cible iPad**), focus clavier visible, `prefers-reduced-motion`
  respecté.
- Ressources externes chargées **par lien** (CodeBetter…) ; les vidéos, voir
  ci-dessous. Les **schémas
  de structure** se dessinent en SVG maison ; une **illustration figurative** ne
  se dessine pas de mémoire — cadre de réservation `.reserve` et image fournie
  par Loïc. Voir `CLAUDE.md`, « Règles techniques communes ».
- 🎬 **Vidéos — MP4 sur le OneDrive du lycée (décision du 03/10/2026).**
  YouTube est bloqué au lycée. Chaque vidéo est téléchargée en MP4, déposée sur
  le **OneDrive de l'établissement** et partagée « toute personne disposant du
  lien » ; Loïc en a accepté le risque de droit d'auteur. Liste et suivi :
  `_suivi/videos-a-telecharger.md`.
  - 🔴 **Le lien OneDrive ne s'écrit pas dans la page** (12/11/2026) : le dépôt
    est public. La page porte une **clé**, le lien vit dans la table `videos`
    (`bdd/schema/041`), lue au clic par les seuls comptes connectés. Loïc colle
    les liens dans `prof/videos.html` (lien « 🎬 Vidéos » du tableau de bord,
    gestionnaire seul) ; l'écran relève lui-même les clés des cours. Clé :
    `<séquence>-<sujet>` en minuscules, ex. `es1-t1c2-asnr-sources`.
  - **Patron du lecteur** — le moteur (`initVideos`) le remplace par une affiche
    locale et ne charge rien avant le clic :
    `<video height="315" title="<titre>" data-video="<clé>" data-debut="<secondes>" data-yt="<ID YouTube>" data-chaine="<nom de la chaîne>" data-chaine-url="https://www.youtube.com/@…"></video>`
    Sans compte, ou sans lien en base : un message renvoie au lien YouTube du
    crédit. L'ancien patron `data-src="<LIEN>&amp;download=1"` marche encore
    (six vidéos de nucléosynthèse et de SNT), à migrer vers `data-video`.
    Lecteur natif du navigateur. Le lecteur SharePoint intégré (`embed.aspx`) est
    écarté : il exige une connexion et refuse l'affichage hors de Microsoft.
  - **Tant que le MP4 n'est pas là**, le lecteur YouTube intégré reste :
    `<iframe height="315" data-src="https://www.youtube-nocookie.com/embed/<ID>" data-chaine="…" data-chaine-url="…" title="…" allowfullscreen></iframe>`
    (`?start=<s>` pour démarrer plus loin ; le moteur ajoute `autoplay`, `rel=0`
    et le `referrerpolicy` sans lequel YouTube refuse la lecture).
  - 🔴 **Crédits sous chaque vidéo** : le moteur pose sous le lecteur une ligne
    « Ouvrir sur OneDrive · Voir sur YouTube · Chaîne : … » à partir de ces
    attributs. **Un lecteur sans `data-chaine` est un oubli** : le créateur doit
    être nommé, et le lien YouTube sert de secours si OneDrive ne répond pas.
  - Le poste de visionnage sert aux notes, au QCM de l'étape et au revisionnage
    à la maison ; la vidéo se lit **dans le site**.
  - Une étape dont la ressource principale est une vidéo se **valide par un QCM**
    sur son contenu (voir t0 2.2), jamais par sa seule lecture.
- 🗂 **Une séquence SNT est autonome pour son code.** Tout le **CSS**, tout le **JS**
  et **tous les SVG** vivent **inline** dans `pages/2nde-snt-tN-….html`.
  ⚠️ **Modifié le 21/07/2026** : la règle « aucun fichier d'asset externe » s'est
  révélée intenable dès qu'une séquence utilise des **photographies** (une image
  matricielle en base64 fait passer la page à plusieurs mégaoctets, inutilisable
  sur l'iPad d'un élève). Les **images matricielles sont donc autorisées** dans
  `assets/img/snt/<slug-de-la-séquence>/`, à condition d'être **optimisées**
  (largeur ≤ 1400 px, JPEG progressif pour les photos, ~200 ko cible) et de porter
  **légende + source + licence** sous chaque image. Les illustrations qu'on peut
  dessiner restent en **SVG inline** — c'est toujours le premier réflexe.
  **Quatre ressources partagées, et quatre seulement** (décision de Loïc du
  23/07/2026 — l'audit a montré que sept séquences partageaient 98 % du même
  CSS et du même JS : une correction devait être répétée huit fois, ou oubliée
  sept) :

  | Fichier | Rôle |
  |---|---|
  | `assets/css/fonts.css` | polices auto-hébergées |
  | `assets/js/progression.js` | client de base de données |
  | `assets/css/sequence-snt.css` | 🆕 grammaire visuelle (`:root`, blocs, glisser-déposer) — **versionné `?v=N`** |
  | `assets/js/sequence-snt.js` | 🆕 moteur : progression, QCM, trous, glossaire, mode enseignant, impression, réhydratation |

  Reste **inline dans la page** : le CSS propre à la séquence (encarts de
  contenu), les SVG, les données JSON des QCM et du glossaire, et tout
  composant qui n'existe que là. Toute autre mise en commun se propose, elle
  ne se décide pas.

  ⚠ **État au 23/07/2026 : seule `t1-internet` est portée sur le moteur
  partagé.** Les sept autres tournent encore sur leur copie inline, plus
  ancienne. Les migrer demande d'adapter leur HTML au marquage attendu
  (`data-step`, `data-gate`, `.field[data-focus-code]`, `script.qcm-data`,
  `#dico-source`…) : **une séquence à la fois, testée avant de passer à la
  suivante**. Ne jamais brancher une page sans l'avoir ouverte.
  Arborescence des parties du projet : `CLAUDE.md` « Arborescence — une place
  par partie ».
- Un lien de ressource pas encore arbitré reste **inerte** (`href="#"`) et doit
  être **listé dans le récap** — sinon il se perd (cas des activités `WEB·2b` et
  de la frise `WEB·D`, toujours inertes à ce jour).

## 6. Ton & pédagogie

Niveau seconde, **langage simple et direct**. Loïc aime : les **points
d'histoire** contextualisés, la **fierté française** (avec sources), les
**questions sur les usages perso** des élèves, les **manips concrètes et
amusantes**, l'esprit critique (fiabilité, IA, sécurité).

**Ton des « à retenir »** : simples, calibrés seconde, et **pré-remplis** — c'est
une trace de référence, pas un champ à compléter. Choix arrêté.

🔴 **Forme des « à retenir » — lisibles d'un regard sur un écran de PC** (13/09/2026).
Un pavé uniforme ne se lit pas : le regard doit pouvoir varier.

1. **Des puces courtes** dès que le bloc dépasse ~300 caractères ou porte plusieurs
   idées — une idée par puce, la première porte l'idée centrale. Jamais de `<br>`.
2. **Une seule taille, une seule couleur de texte** : aucun `<code>` dans un bloc, les
   sigles s'écrivent en texte simple. Pas d'emoji, pas de style inline.
3. **Le rouge, c'est `<dfn>`** — le vocabulaire nouveau du bloc, **3 au plus**.
4. **Le gras : 2 au plus**, pour l'idée à ne pas rater ou le piège. Jamais sur une
   énumération, une étiquette de puce, un petit mot d'insistance, un terme déjà rouge.

Dans le reste de la page, un terme n'est en gras qu'à sa première apparition dans
l'étape, et les intitulés de questions n'en portent aucun ; le vocabulaire nouveau
passe en `<dfn>`, deux au plus par paragraphe. Le CSS (`sequence-snt.css`, portée
`body[data-sequence^="snt-"]` ; CSS inline pour t3-t7) aligne les blocs à gauche,
sans césure, et neutralise `<code>` ; la fiche reprend les blocs tels quels.
Contrôle : `python _outils/tests/mesure_retenir.py pages/<page>.html` doit rendre
`alertes=0` (`--detail` liste chaque bloc).

Chaque ouverture historique s'accompagne de **liens biblio**.

## 7. Les deux phases — phase 1 acquise, phase 2 EN COURS

**Phase 1 — ACQUISE : le contenu, prêt pour la rentrée.**
Finaliser les séquences en **HTML statique autonome**. La correction locale (QCM,
trous, schémas) fonctionne pour de vrai ; le texte libre est **simulé** (passe
*en attente* puis *validé* après un délai, sans correction réelle). Présentable
en classe sans aucun serveur.
⚠ `t1-internet` est **branchée sur la base** : la simulation y a été retirée. Les
sept autres séquences la conservent jusqu'à leur tour, mais **aucune nouvelle
simulation ne s'écrit**.

**Phase 2 — EN COURS depuis le 20/07/2026 : le vrai système.**
Base de données **Supabase** (PostgreSQL managé, **région West EU — Paris**, plan
gratuit) pour l'apprentissage et le pilote ; cible souveraine **Clever Cloud**, à
proposer à l'établissement en septembre.

**Identification : identifiant + mot de passe choisis par l'élève.** L'adresse
`identifiant@snt.local` est une étiquette interne, jamais envoyée ; le mot de
passe est **haché par Supabase et jamais lisible** (on ne le consulte pas, on le
réinitialise depuis le PC de Loïc) ; aucun nom réel n'entre en base — la table
identifiant→nom vit sur le PC de Loïc, hors base. Les connexions anonymes sont
**désactivées** : elles ne permettaient pas la portabilité maison↔lycée.

**Correction du texte libre : worker 100 % local** (PC de Loïc, Ollama /
Mistral Nemo). Il lit les copies `en_attente`, écrit `correction_ia`, et **ne
touche jamais au statut**. Le passage `en_attente → corrige` est un geste
explicite de Loïc — c'est l'**étape 5, encore à écrire** : tant qu'elle n'existe
pas, la copie est corrigée mais l'élève ne voit rien. Aucun port ouvert, aucun
VPS nécessaire.

Ensuite : tableau de bord enseignant, alertes de décrochage **basées sur la
progression réelle** — pas sur la surveillance du temps ni la comparaison entre
élèves (piège RGPD/éthique). Cette base sert aussi de socle au RPG « fil rouge ».

**Coder désormais contre le contrat de données.** La règle « ne pas coder en
prévision de la phase 2 » est **caduque**. Tout nouveau champ de texte libre
s'écrit d'emblée contre l'API de progression (`assets/js/progression.js`),
jamais avec une simulation locale. La simulation *en attente → validé* est
**retirée** de chaque séquence au moment de son branchement ; les séquences non encore
branchés la conservent jusqu'à leur tour, mais **aucune nouvelle simulation
n'est écrite**.

**Ordre de branchement arrêté (20/07/2026)** : pilote sur **une séquence SNT**, une
étape, un champ de texte libre, cycle complet de bout en bout — puis les autres
séquences — puis seulement les chapitres de physique-chimie.

## 8. La séquence d'introduction — référentiel vivant du fonctionnement du cours

`pages/2nde-snt-t0-systemes-informatises.html` a un **statut particulier** :
c'est à la fois un **vrai cours** (« Les systèmes informatisés ») et le
**tutoriel du dispositif**, les deux **entrelacés** — chaque étape du cours est
l'occasion d'apprendre un geste de la séquence (valider un QCM, envoyer une réponse
rédigée, télécharger sa fiche et la déposer sur OneDrive, comprendre le
verrouillage et l'entraide…). Choix arrêté : pas de séance « mode d'emploi »
sèche, le contenu sert de terrain d'entraînement.

### 🔴 RÈGLE — l'introduction est le référentiel des mécanismes du cours

Quand Loïc décide de **faire vivre une nouvelle idée de fonctionnement**
(exemple : la correction entre camarades qui accroît la note d'investissement,
un nouveau type de champ, un changement du rituel de fin de séance…) :

1. **Elle est présentée explicitement dans la séquence d'introduction** —
   c'est LE lieu où un mécanisme s'explique en entier (nouvelle étape ou
   enrichissement d'une étape existante).
2. **Les autres séquences n'en portent que des rappels discrets** : une ligne
   dans le pied de page, un encart léger, un renvoi vers l'intro — **jamais**
   une ré-explication complète. Le rappel type, présent dans le pied de page
   des séquences : *« Un doute sur le fonctionnement du cours (fiches, verrouillage,
   entraide) ? Revois l'introduction. »*
3. **On y revient sans cesse** : à chaque nouveau mécanisme ou modification
   d'un mécanisme existant, l'introduction est **mise à jour en premier**, puis
   on vérifie la cohérence des rappels dans les autres séquences, et on le note dans
   la section SNT de `_suivi/chapitres.md` (liste « mécanismes présentés »).

Corollaire pour Claude : à **chaque** chantier SNT qui introduit ou modifie un
mécanisme du dispositif, vérifier si l'introduction doit être mise à jour — et
le proposer si Loïc ne l'a pas demandé.

## 9. Produire une nouvelle séquence — marche à suivre

1. **Partir de la séquence du Web** (`pages/2nde-snt-t2-le-web.html`) : copier la
   structure, les variables CSS et le JS des champs. Slug :
   `2nde-snt-tN-nom-du-theme.html`.
2. **Proposer le découpage en séances AVANT de coder** (≈ 1h30 chacune,
   objectifs, volume horaire total) — c'est du fond pédagogique, Loïc arbitre.
3. Coder séance par séance, en respectant le trajet d'étape (§3).
4. **Lier la séquence depuis `pages/2nde-snt.html`** sur la carte du thème. ⚠ La page
   de niveau est elle-même dans `pages/` : le lien s'écrit
   `href="2nde-snt-tN-….html"` — **jamais** `href="pages/…"`, sinon
   `pages/pages/…` → 404. Aligner sur la forme du lien du Web (le vérifier par un
   `grep`).
5. **Valider** (§10) puis livrer (§11).
6. Mettre à jour la section « Seconde — SNT » de `_suivi/chapitres.md`.

**Où intervenir avec quel outil** : un composant visuel complexe ou une
exploration graphique → proposer **Claude Design** (canvas), puis réintégrer le
SVG **après avoir purgé toute ressource CDN** (§5). Push/commit → Loïc ou Claude
Code.

## 10. Validation avant livraison

```text
□ node --check sur le JS extrait de la page
□ grep : aucune occurrence de googleapis / cdn / unpkg / jsdelivr
□ grep : aucune occurrence de localStorage / sessionStorage
□ grep : aucune couleur en dur hors du bloc :root
□ Playwright :
  □ chargement sans erreur JS
  □ verrouillage progressif : séance 2 verrouillée à l'arrivée → valider toutes
    les étapes data-gate de la séance 1 → séance 2 débloquée
  □ mode enseignant : déverrouille tout, et le rétablit à l'extinction
  □ chaque type de champ : QCM (bon/mauvais), trous, schéma à légender,
    texte libre (en attente → validé), réflexion perso (jamais de verdict)
  □ « Ma fiche (PDF) » : le PDF se prépare, porte la trace de l'élève, tient
    dans la longueur visée (§17.2) et s'enregistre (partage iOS ou téléchargement)
  □ « ↺ Refaire » : apparaît après « Vérifier », vide l'exercice, l'étape reste faite
  □ captures bureau (1280px) + iPad (820px) + mobile (390px)
□ Contrôle visuel des captures AVANT livraison
```

## 11. Livraison

1. **Archive delta** reproduisant l'arborescence, contenant UNIQUEMENT les
   fichiers créés/modifiés (la séquence + `pages/2nde-snt.html` + `fonts.css` si une
   police a été ajoutée). **JAMAIS le site complet.**
2. Le fichier HTML **aussi présenté individuellement** dans le panneau.
3. Les captures d'écran (bureau + iPad + mobile).
4. Récapitulatif final : décisions prises, **décisions laissées ouvertes**, liens
   de ressources encore inertes (`href="#"`), licences des images à confirmer,
   points d'histoire dont la biblio reste à sourcer.

## 12. Jalons d'une séquence (`_suivi/chapitres.md`)

Les jalons 1→7 des chapitres de PC **ne sont pas transposables**. Une séquence suit :

1. `⬜ Maquette V0 en ligne` — structure et séances navigables
2. `⬜ Contenu complet` — toutes les séances rédigées, à retenir pré-remplis
3. `⬜ Interactivité complète` — tous les champs codés et corrigés en direct
4. `⬜ Ressources définitives` — plus aucun `href="#"`, biblio sourcée
5. `⬜ VALIDÉ` — « je peux l'utiliser en classe » ✅

Notation des flags : `⬜` à faire · `🔄` en cours · `✅` fait · `⚠` bloqué/attention.

## 13. Ce qui n'est pas encore arrêté

Huit séquences sont amorcées (Web, Internet, Introduction en V0 complète ;
Photographie et les quatre thèmes du 18/07 en V0 partielle) et les conventions
se confirment (codes `WEB·x` / `NET·x` / `SYS·x` / `PHO·x` / `SOC·x` / `DAT·x` /
`LOC·x` / `EMB·x`, ≈ 4 séances + 1 débranchée — 2 séances pour une séquence courte comme
Données structurées, mêmes champs et même JS). Restent **ouverts** — à proposer
à Loïc plutôt qu'à trancher seul :

- le **volume horaire** type d'une séquence (le Web fait ≈ 6 h sur 4 séances +
  1 débranchée) ;
- l'existence d'un **équivalent du régime A** (dégrossissage rapide multi-thèmes)
  pour peupler les séquences restantes — non tranché : une séquence se rédige,
  elle ne se transcrit pas depuis un PPTX.

**Tranché** : la persistance (Supabase), l'identification (identifiant + mot de
passe), l'ordre de branchement (SNT d'abord, PC ensuite).
Historique daté de ces décisions : `_suivi/DECISIONS.md`.

## 14. Règles ajoutées le 18/07/2026 (arbitrages Loïc — chantier des 4 thèmes)

### 14.1 Intégrer au maximum, ne pas renvoyer

**Le contenu élève vit dans la page où l'élève se trouve.** Renvoyer vers une
autre page du site pour comprendre une notion perd les élèves (arbitrage
explicite de Loïc : « dès qu'on peut intégrer, on le fait »). Concrètement :

- une notion nécessaire à une étape est **traitée dans l'étape**, même si elle
  touche un autre thème (ex. : le principe du CSV est expliqué dans la séance
  NMEA de la séquence Localisation, pas délégué à la séquence Données structurées) ;
- chaque donnée n'a qu'**un seul traitement complet** dans tout le site ; les
  autres séquences peuvent y faire un **rappel discret d'une ligne** (« revois
  l'introduction ») — navigation autorisée, délégation de contenu interdite ;
- les simulateurs/manipulations se codent **dans la séquence** quand c'est
  raisonnable (ex. : simulateur d'IHM de la séquence Informatique embarquée) plutôt
  que d'envoyer vers un outil externe en première approche ;
- corollaire : cartographier les **redondances** entre séquences (notes 🔁) pour
  décider où vit le traitement complet.

### 14.2 Notes de chantier dans les pages

Loïc pilote depuis le **site rendu**, pas depuis les fichiers. Tant qu'une séquence
n'est pas VALIDÉ, les remarques de production s'écrivent **dans la page**,
sous forme d'encarts visibles :

- `<aside class="chantier">` (jaune hachuré) pour les notes courantes,
  `<aside class="chantier decision">` (rouge hachuré) pour les **décisions en
  attente de Loïc** — à placer à l'endroit exact où la décision s'appliquera,
  pour qu'il la retrouve « au moment où il bosse dessus » ;
- chaque note est encadrée par `<!-- CHANTIER -->` … `<!-- /CHANTIER -->`
  pour être supprimée d'un geste à la validation ;
- catégories (emoji en tête de note) : 🚧 à écrire/coder · ⚖️ copyright ou
  licence à régler · 📌 décision Loïc attendue · 🔍 ressource à trouver/tester ·
  📅 fait d'actualité à re-vérifier (dater les vérifications) · ✏️ notion à
  creuser (y c. mini-cours de fond côté prof) · 🔁 redondance inter-séquences ·
  🧠 charge mentale / rythme élèves ;
- le CSS des notes vit dans le bloc commun (`.chantier`, variables `--work-*`
  et `--dec-*`) ; `body.eleve` masque toutes les notes d'un coup (filet pour
  une phase de test avec élèves avant validation complète) ;
- à la **validation** d'une séquence : suppression de tous les blocs CHANTIER = une
  étape de la checklist.

### 14.3 Codes d'activité des nouveaux séquences

`LOC·x` (Localisation) · `EMB·x` (Informatique embarquée) · `DAT·x` (Données
structurées) · `SOC·x` (Réseaux sociaux) — mêmes conventions que `WEB·x` /
`NET·x` / `SYS·x` / `PHO·x` (`·D` = débranchée, `·P` = projet).

**Forme en base de données (20/07/2026)** : le point médian est remplacé par un
**tiret** dès qu'un code sort de la page — `WEB·2b` s'écrit `WEB-2b` dans la
colonne `code_activite`, dans une URL et dans un nom de fichier (le `·` est
fragile partout ailleurs que dans du texte). L'**affichage** dans la séquence reste
libre : le point médian y est conservé.

### 14.4 Décisions de périmètre actées le 18/07/2026

- **Localisation** : tout sur **cartes.gouv.fr** (Géoportail ferme sept. 2026) ;
  éthique **intégrée en S4** (pas de séance dédiée — réévaluable) ; le
  microcontrôleur/capteur GPS est **cédé à la séquence Informatique embarquée** avec
  lien clair entre les deux.
- **Informatique embarquée** : format **4 séances** provisoire (repli 3
  possible, arbitrage ultérieur) ; simulateur d'IHM **intégré** ; activité
  **micro:bit réelle** (≈ 10 cartes au labo, 1 pour 2) à mettre en chantier ;
  IA embarquée / voitures autonomes : en chantier, non prioritaire.
- **Données structurées** : traitement **transversal d'abord** (étape « Ranger
  pour retrouver » à ajouter dans t0 ; EXIF branché à la séquence Photo ; NMEA→CSV
  dans Localisation ; rappels d'une ligne dans Internet/Web) + **séquence courte
  2 séances** mobilisable ponctuellement.
- **Réseaux sociaux** : le cadre légal 2026 est une **partie à part entière**
  (élèves de 13-15 ans : se positionner), précédée d'une **enquête « as-tu le
  droit ? »** volontairement piégeante ; le **projet « Invente ton réseau
  social »** remplace l'exposé ; règle générale : **plateformes fictives pour
  les exemples, vraies plateformes pour les faits sourcés uniquement**.

---

## 15. Mécanismes transverses arrêtés le 21/07/2026

Codés et éprouvés dans `pages/2nde-snt-t1-internet.html` (V3), **présentés dans t0**,
**à porter dans les six autres séquences**. Détail complet : `_modeles/spec-snt-t1-internet.md` §13.

### 15.1 Échelle d'évaluabilité (marquage `.niv` sur chaque bloc)

| Marque | Niveau | Blocs |
|---|---|---|
| `★★` | à savoir | à retenir · glossaire (définition **validée**) |
| `★` | à savoir faire | exercices, dont les exercices bilan |
| `○` | support | documents · vidéos · podcasts |
| `✦` | bonus | 🇫🇷 fierté française · le sais-tu |
| `—` | non évalué | pour aller plus loin · activité d'introduction |

⚠️ *bonus* ≠ *facultatif* : le bonus peut rapporter des points, le « pour aller plus
loin » jamais. **Formes visuelles distinctes** (seul le « plus loin » est hachuré).

### 15.2 Grammaire visuelle

La **couleur code le rôle** (lire / se repérer / faire / retenir / culture), la
**forme code le statut**. Bandeaux **allégés** partout **sauf « à retenir »**, seul
bloc conservé en plein (variable `--retain`). Drapeau tricolore réduit à un
**liseré** à côté du mot.

### 15.3 Barre de progression (`#prog` / `#prog4`)

Sommaire des **étapes groupées par séance**, à gauche, cliquable, états fait /
en attente / en cours / à venir. Repli en **bandeau horizontal**, réouverture par
**languette**. Repli d'office sous 1180 px et en **mode focus**.
La barre « tu es ici » suit la **séance à l'écran** : elle montre sa première
étape à faire, ou « séance terminée » — jamais une séance que l'élève a quittée
(11/10/2026). Le bouton **Sommaire** ouvre la carte en réseau là où
`carte-reseau.js` est chargé (t0, t1), ailleurs la **liste des séances** avec leur
état ; dans les deux cas suivent les **autres thèmes ouverts**.

**La barre courte.** À l'écran, l'en-tête de la page (`header.masthead`) ne
s'affiche plus d'emblée : le moteur en fait le panneau du bouton « Tous les
thèmes » de la barre (`initBarreCourte`). Le HTML ne change pas, et la pastille
`on` reste obligatoire : c'est elle qui donne le nom du thème. Le numéro vient de
`data-page` (`-t2-` donne « 2 ») : ne pas l'écrire dans la pastille.

**Passerelles entre thèmes** (11/10/2026), toutes construites par le moteur :
fil d'Ariane en tête (Accueil › matière › thème), **pastilles de thème
cliquables**, carte « Thème suivant » après la dernière séance. Chaque pastille
porte sa page (`data-page`). 🔴 **Ce qui est ouvert se lit sur la page d'accueil de
la matière** (le lien `a.retour` de la barre des séances) : un thème est ouvert
si elle y mène — un lien en commentaire n'existe pas. Ouvrir un thème ne demande
donc rien de plus que rétablir son lien sur l'accueil de la matière.
🔴 **Aucun `localStorage`** — l'état vit en mémoire et en base. Ne jamais recopier
la barre du cahier de vacances, qui lit `localStorage`.
Attribut `data-echeance` prévu par étape, **laissé vide** par décision.

### 15.4 Révélation séquentielle

Une seule étape visible à la fois ; bouton « Étape suivante ↓ ». Le mode enseignant
ouvre tout d'un coup.

### 15.5 QCM — composant, plus jamais un champ inline

Bouton → **plein écran** + **flou** du reste de la page · questions **enchaînées
horizontalement**, jamais empilées · **3 à 4 minimum** · **récapitulatif des bonnes
réponses** en sortie, sur la page **et** sur la fiche, avec compléments
« hors programme, mais bon à savoir ». Données en JSON inline
(`<script type="application/json" class="qcm-data">`).

🔴 **Le moteur ne mélange pas les options** : elles s'affichent dans l'ordre du
JSON. La bonne réponse se **répartit donc à la main** entre A, B, C et D — jamais
plus de trois fois la même lettre d'affilée dans un QCM, aucune lettre au-delà de
45 % d'une page. Restent à leur place : « aucune des précédentes » et consorts,
les valeurs rangées dans l'ordre, et toute option qu'une correction cite par sa
lettre. `verifier.mjs` le contrôle, à côté du biais de longueur.

🔴 **Jamais de bonne réponse devinable à sa place.** Les **listes déroulantes**
(trous, tableaux d'association) et la **réserve d'étiquettes**, elles, sont
mélangées par le moteur à l'affichage (`MÉLANGE DES CHOIX`, en tête de
`sequence-snt.js`) : ordre stable, commun aux listes qui partagent les mêmes
choix, et retiré tant que les bonnes réponses s'y suivent en escalier. Motif :
relevé du 04/10/2026, la bonne réponse était la première dans 23 listes sur 27
en t2, 30 sur 30 en O8, en diagonale en t0, t6 et t7 — et les élèves l'avaient
repéré. L'ordre de la source n'a donc plus d'importance, sauf dans une page qui
ne charge pas le moteur (t6, t7 : contrôlée sur sa source par `verifier.mjs`,
bloquant). Une liste qui doit garder son ordre (échelle, mois) se pose sous
`data-ordre-fixe`.

### 15.6 Trous tolérants

Normalisation (minuscules, accents, ponctuation, articles) · **variantes** par trou
(`data-variantes`, séparateur `|`) · **Levenshtein** (1 faute ≤ 7 caractères, 2 au-delà)
→ état **jaune « presque »** : l'étape est **validée**, l'orthographe corrigée et
signalée, **jamais sanctionnée** · **indices à deux niveaux** (`data-indice1`, `data-indice2`).

### 15.7 Validation d'une étape : **à l'envoi**

Validée dès que l'élève a **produit quelque chose**, juste ou faux.
⚠️ Schéma de données : deux informations distinctes, **fait** et **juste**, la
seconde réservée à la vue enseignant.

### 15.8 Mode enseignant

Hors du sommaire, **discret en tête de page**, **non collant** · **code** vérifié par
empreinte **SHA-256** dans la page · **coupé à 30 minutes**, minuterie visible.
🔴 **Limite à assumer** : page publique + inspecteur = contournable. **Ralentisseur,
pas serrure.** Jamais de contenu sensible derrière. La vraie serrure viendra du rôle
vérifié côté Supabase.

**Ce qu'il ouvre exactement** — `body.teacher` affiche les séances verrouillées
(`.lockable`) et `toutRevel(true)` retire `masque` et `replie` de **toutes** les
étapes : c'est l'outil de **relecture visuelle** d'une séquence entière. Il
**révèle sans valider** — aucune écriture en base, donc aucune donnée de test
injectée dans le compte pilote.

⚠️ **La vérification du code exige un contexte sécurisé** (`crypto.subtle`) : elle
fonctionne sur la page déployée en HTTPS et sur `localhost`, mais **échoue sur un
fichier ouvert en `file://`** — la page affiche alors « Le code ne peut être
vérifié que sur une page servie en https ». Pour relire une séquence en local,
passer par un serveur `localhost`, pas par un double-clic sur le fichier.

### 15.9 Glossaire permanent

Accessible en permanence (bouton en bas à droite), **cherchable**, conçu pour
**traverser les séquences**. Dictionnaire **embarqué** (JSON inline
`#dico-source`) — **jamais d'API externe** : appeler le Wiktionnaire depuis le
navigateur enverrait l'**IP de chaque élève** à Wikimedia.
⚠️ Sans clé anon, les définitions de l'élève **ne le suivent pas** d'une page à l'autre.

### 15.10 Impression et PDF

🔴 **La fiche de séance est un vrai PDF, fabriqué par la page** (04/10/2026) —
plus par « Imprimer → Enregistrer en PDF » du navigateur, qu'iOS ignore depuis
l'icône de l'écran d'accueil et le lecteur de QR code. Le moteur met la fiche en
page hors écran, la découpe en pages A4 sans couper une ligne, une image ni un
encadré, photographie chaque page (`html2canvas-pro`) et l'assemble (`jsPDF`) ;
les liens restent cliquables. L'élève l'enregistre par la **feuille de partage
d'iOS** (« Enregistrer dans Fichiers » → OneDrive) ou la **télécharge**. Les deux
bibliothèques sont **hébergées dans le dépôt** (`assets/js/vendor/`, licence MIT)
et chargées au premier clic seulement : **aucun CDN**. La fiche à l'écran,
imprimable, reste en lien de secours. Le texte du PDF est une image (pas
sélectionnable) : c'est le prix de l'indépendance vis-à-vis du navigateur.

### 15.11 QR codes

Générés **une fois pour toutes** en SVG et collés inline. Aucune bibliothèque au
chargement, aucun appel externe, lisible sur la fiche imprimée.

### 15.12 Vocabulaire — figé

Une **séquence** contient des **séances**, qui contiennent des **étapes**, qui
contiennent des **champs**. Côté élève, on dit **thème**. N'y revenir sous aucun prétexte.

## 16. Cible matérielle : iPad et téléphone

🔴 **Contrainte acquise — ne pas la reposer en question.**

Les élèves travaillent sur **iPad et sur téléphone**. Toute interaction doit donc
fonctionner **au tactile** :

- **jamais de `:hover` comme seul déclencheur** — un survol n'existe pas sur une
  dalle tactile. Le `:hover` reste autorisé comme *confort* pour la souris, à
  condition que la même chose s'obtienne au **clic** (et au **clavier**, via
  `:focus`). Modèle en place : le picto « à voir plus tard » (`.plustard`), ouvert
  au clic, refermé par un clic ailleurs ;
- **jamais l'attribut `title` comme unique porteur d'information** — il ne
  s'affiche pas au tactile. Une définition, une précision, une source passent par
  une **bulle cliquable** ou par du texte visible. `title` reste acceptable en
  doublure d'un libellé déjà présent, et sur un `<iframe>` (où il est le nom
  accessible du cadre) ;
- **cibles tactiles ≥ 44 px** (recommandation Apple) : boutons, croix de
  fermeture, cases d'un QCM, boutons d'indice. Pour un élément **en ligne** dans
  un texte, élargir la zone de contact avec un pseudo-élément
  (`::before{position:absolute;inset:-11px -6px}`) plutôt que grossir le texte ;
- **aucun contenu ne doit exiger un survol pour être lu**, y compris les légendes,
  les sources d'images et les compléments « hors programme, mais bon à savoir » ;
- tout panneau plein écran (QCM, mode focus, zoom d'image) doit offrir une
  **porte de sortie visible et tactile** — pas seulement la touche `Échap`.

Vérification avant livraison : parcourir la page en **simulation tactile** (mode
appareil du navigateur, souris désactivée) ; tout ce qui ne s'atteint pas au doigt
est un défaut, pas un détail.

---

## 17. La fiche de séance

La fiche est produite par `ficheHTML()` dans `assets/js/sequence-snt.js`, à
partir de la page et du travail de l'élève, puis transformée en PDF par la page
elle-même (§15.10) ; l'élève l'enregistre dans le **dossier OneDrive qui sert de
classeur numérique**, sous le nom proposé (`fiche-<thème>-seance-N.pdf`).

**Couper la fiche d'une page** : `<body data-fiche="non">` ; **d'une seule séance** :
`<section class="seance" data-fiche="non">` (la révision de la nucléosynthèse). Le moteur retire alors
tout ce qui parle de la fiche — la barre de fin de séance (qui ne porte qu'elle),
la fenêtre « Séance terminée », les messages « pense à télécharger ta fiche » — et
garde le reste. Sert à une page dont la fiche n'est pas
encore relue, ou à une séance qui n'en a pas besoin (une séance de révision). Les
fiches d'ES 1re sont rétablies depuis le 03/10/2026 (`_suivi/es1-verification.md`
§0bis).

**Ouvrir toutes les séances** : `<body data-seances="ouvertes">`. Aucune séance ne
se verrouille, quelle que soit l'avancée de l'élève ; les étapes se révèlent encore
une à une (« Étape suivante »). En usage sur les huit pages d'enseignement
scientifique, où les élèves se repèrent seuls. À ne pas confondre avec
`data-etapes="ouvertes"` (outils PC), qui ouvre en plus toutes les étapes.

### 17.1 Qui décide de son contenu

🔴 **Le générateur produit une V1, l'audit de Loïc fait foi.** Sans partie fixe
(§17.3), la fiche se construit toute seule à partir de la page : c'est la version
que Loïc audite. Une fois l'audit fait, le contenu retenu vit **dans la page**,
en `<template data-fiche-fixe>`, et ne se régénère plus.

Chaque demande d'audit se trie en deux :

- **règle portable** → le générateur, pour toutes les fiches (liste en §17.2) ;
- **exception de contenu** → la partie fixe de la séance concernée, et elle seule.

Tout ajout qui toucherait **toutes** les fiches (en-tête, nouvelle section,
nouveau compteur) se **redemande** à Loïc avant d'être porté.

### 17.2 Les règles portables (générateur)

1. **L'en-tête** lit le **thème** dans `h1.title` (le `.tag` est retiré) et la
   **séance** dans `.seance-head h2` (le `.s-num` devient « Séance 1 »).
   🔴 **Jamais de chaîne en dur** : ce moteur sert toutes les séquences. Jamais
   de « S1 » non plus — c'est un identifiant interne.
2. **Deux compteurs** en tête : *étapes parcourues* et *questions envoyées*,
   plus une ligne nommant ce qui manque. **Rien sur la correction** : la fiche
   dit que le travail est fait et envoyé, pas s'il a été validé.
   🔴 Le premier compteur appelle **`EtatSNT.resume()`** — le calcul que la page
   écrit en base et que le tableau de bord relit. **Jamais de second comptage** :
   deux calculs finissent par diverger, et c'est l'élève qui voit l'écart. Le
   bandeau est **informatif, pas probant**, et la fiche le dit.
3. **Seule la trace de l'élève entre** :

   | Entre | N'entre pas |
   |---|---|
   | les réponses rédigées, les réponses courtes | les QCM, trous, associations, tris — **tout ce qui est corrigé automatiquement**, correction comprise |
   | les réponses personnelles, enquêtes familiales (`.perso`) | la correction automatique d'une réponse rédigée |
   | les photos et copies d'écran déposées (`[data-depot]`), **réduites à 1000 px** | toute mention « pas encore corrigé » |
   | les notes de visionnage, les fiches du défi débranché | les sources des documents |
   | les tableaux que l'élève a remplis, **saisies figées** (`ficheFiger()`) | le glossaire de l'année — la définition écrite dans la séance y est déjà, comme réponse |
   | **le mot du professeur**, s'il en a écrit un — son absence ne se signale pas | |

4. **« Pour aller plus loin » : seulement ce que l'élève y a fait.** Le contenu
   des blocs `.bonus-wrap` ne va jamais sur la fiche ; ce que l'élève y a produit —
   réponse rédigée, réponse personnelle, copie d'écran, notes — ferme la fiche, dans
   sa propre section.
5. **Longueur** : **2 pages A4** pour une séance ordinaire, **4 au maximum** pour
   une grosse séance, et c'est exceptionnel. Repère mesuré le 13/09/2026 sur les
   17 séances rédigées (t0, t1, t2, m1) : environ **5 étapes et 4 productions
   d'élève** par séance. Les séances de t0 sont parmi les plus grosses (7 à 8
   étapes). Une fiche se **mesure** — Chromium headless, séance remplie de
   fausses réponses, pages comptées dans le PDF —, elle ne s'estime pas.
6. **Le code couleur est celui du cours** (03/10/2026) : « à retenir » sous un
   bandeau bleu nuit (`--retain`), mot-clé `.cle` en rouge, noyaux en notation
   A/Z (`.noy`, `.reac`). Une fiche n'invente pas de seconde palette.
7. **Typographie** : le vocabulaire nouveau, à sa première apparition, est balisé
   `<dfn>` **dans la page** — rouge (`--err`) dans le cours comme sur la fiche. Le
   gras est réservé à ce qui doit ressortir ; une énumération ne se met pas en gras.

### 17.3 La partie fixe et ses emplacements

Déclarée **dans la page**, juste après `</div><!-- /lockable -->`, dans la
`<section class="seance">`. Un `<template>` n'est pas rendu : invisible pour
l'élève tant qu'il n'ouvre pas sa fiche. Quand elle existe, elle **remplace**
toute la partie « cours » automatique (à retenir, images, vocabulaire, tableaux
du cours).

```html
<template data-fiche-fixe>
  <h2><span class="n">1</span>Titre de section</h2>
  <div class="fx-cote">
    <div class="fx-txt"><div data-fiche-retenir="t0-alimentation"></div></div>
    <figure><img src="../assets/img/…/photo.jpg" alt="…"><figcaption>…</figcaption></figure>
  </div>
  <div data-fiche-travail="SYS-R1"></div>
  <div class="fx-cadre" data-fiche-si>
    <div class="fx-k2">Ma machine, présentée à la classe</div>
    <div data-fiche-travail="SYS-P2" data-fiche-question="non"></div>
  </div>
</template>
```

| Emplacement | Ce qu'il reçoit |
|---|---|
| `data-fiche-retenir="<data-cle>"` | les « à retenir » de l'étape, **lus dans la page** : une seule version à tenir, celle du cours |
| `data-fiche-travail="<code>"` | un champ de l'élève, retrouvé par `data-focus-code`, `data-perso-code`, `data-depot-code` ou `data-notes` — à défaut de code, par son `data-focus-titre`. `"elements"` = les fiches du défi débranché |
| `data-fiche-question="non"` | n'imprime que la réponse, sans l'énoncé |
| `data-fiche-tableaux="<data-cle>"` | les tableaux que l'élève a **remplis** dans cette étape (saisies figées) ; ils ne reviennent pas dans « Les tableaux que j'ai complétés ». L'élément garde ses classes (`fx-duo` pour deux tables côte à côte) |
| `data-fiche-si` | sur un cadre : il disparaît si **aucun** de ses emplacements n'est rempli |

Un emplacement vide disparaît sans trace. **Tout travail non placé reprend sa
section générique en fin de fiche** : une page qui oublie un emplacement ne perd
rien. Les `src` d'image sont absolutisés par le générateur (la fiche s'ouvre dans
un `about:blank`). Un `<h2>` ne se met pas au-dessus d'un contenu qui peut être
vide : on emploie un cadre `data-fiche-si` avec un `.fx-k2`.

🔴 **Aucune couleur en dur dans le template.** Les SVG emploient les classes
`f-*` (`f-bleu`, `f-pris-vert`, `f-case-orange`…), la mise en page les classes
`fx-*` (`fx-cote`, `fx-imgs`, `fx-cadre`, `fx-liste`, `fx-fig`, `fx-train`…).
Toutes sont définies dans `ficheCSS()` : **une seule palette à tenir**. Un trait
neutre s'écrit `stroke="currentColor"` avec une opacité : ce n'est pas une couleur
en dur. Pour les cadres de travail : `fx-sans-lbl` tait l'étiquette « Ma réponse »
quand le titre du cadre et ses pastilles `fx-tag` la disent déjà ; `fx-petit` réduit
les captures d'écran à 30 mm ; `fx-trio` aligne trois éléments.

🔴 Un tableau du cours dans une partie fixe porte `style="page-break-inside:avoid"` :
sinon son en-tête peut rester seul en bas de page.

Les numéros de section du template sont **écrits à la main** ; les sections
suivantes reprennent automatiquement après (le générateur compte les `<h2>`).

Parties fixes écrites : `m1` séances 1 et 2 ; `t0` séances 1 à 4 ; `t1` séances 1 à 6
(audits du 13/09/2026).

### 17.4 Le piège technique à ne pas rouvrir

Un `doc-table` peut contenir de **vrais champs** (le tableau des combinaisons de
`m1` 1.4). `ficheFiger()` remplace chaque `input`/`select` par un `span.saisi`
portant la valeur, et retire boutons, bulles et messages. Sans lui, la fiche
embarquerait des formulaires vides à la place des réponses de l'élève.

Les réponses aux questions « pour aller plus loin » **sans code** ne sont pas
enregistrées en base : elles ne vivent que le temps de la séance. Une fiche
ouverte après rechargement ne les contient plus. Leur donner un code les ferait
entrer dans la file de correction — ce n'est pas décidé.

### 17.5 Ce que l'élève ne doit pas lire

`correction_ia` contient aussi ce qui est destiné au professeur —
`analyse.tri.raisons`, `analyse.a_verifier_par_le_prof`, les constats critère par
critère. **`progression.js` ne rapatrie plus que les trois champs utiles**
(verdict, message, « pour aller plus loin ») par sélection de sous-champs jsonb.
C'est de l'hygiène, **pas un verrou** : le durcissement côté base est proposé,
non exécuté, dans `bdd/schema/015-correction-eleve.sql`. La fiche, elle, n'en
affiche plus rien.

## 18. Règles de l'audit du 30/12/2026 (Loïc, thème « Le Web »)

Valables pour tous les thèmes de SNT. Celles sur les titres et les QCM valent aussi pour l'ES et les outils de PC.

- **Titres d'étape, de cahier et de bonus : aucun verbe conjugué.** Un nom ou un infinitif. Un titre recopié
  sur une fiche imprimée ou un guide ne se change qu'avec elle.
- **Rien n'est demandé avant d'être expliqué**, y compris dans un indice, un leurre ou une correction. Un sigle
  à retenir est développé dans le « à retenir ».
- **Un mot employé avant son étape porte une bulle** (`.plustard.def.mot`) : une définition courte, un exemple
  tiré de la tablette, l'étape où il sera étudié.
- **Montrer, puis définir** : l'élève voit ou manipule un exemple avant de lire la définition.
- **Aucune bonne réponse devinable** : leurres de même forme et de même longueur, vraisemblables ; l'ordre des
  questions ne suit pas celui du cours. Contrôle : `node verifier.mjs --qcm`.
- **Questions éclair en plein écran**, fond flouté, terme ou logo au centre.
- **Résultats variés** (camembert, course de barres, curseur). Un camembert ne montre que les parts d'un même total.
- **Jamais « blog »** en exemple : les élèves ne connaissent pas.
- **Un même chiffre partout** dans une page : document, exercice, correction, « à retenir » et cahier.
- Après des corrections, Loïc les lit dans une **page de présentation**, pas dans le site.

### 18.1 Ajouts de l'audit des séances 4 à 9 (30/12/2026 au soir)

- **Mode d'emploi** (`repere` de type gestes) : un geste par ligne, le verbe dans une étiquette (`<b class="ge">`), une
  photo entre deux séries courtes, et ce qui efface tout (F5) à la fin.
- **Chercher dans un document** : tout se touche, sans pointillés ; les indices sont noyés dans des passages normaux.
- **« Remets dans l'ordre »** : aucune carte ne trahit sa place (« deux ans plus tard », « enfin »). Les cartes bien
  enchaînées mais mal placées restent attachées, en jaune.
- **Une recherche s'écrit dans une barre de recherche**, jamais comme du texte ordinaire.
- **Un schéma n'est pas à apprendre** : il reste affiché pendant les questions qui portent dessus.
- **Rappeler avant de réutiliser** : une notion vue deux séances plus tôt revient en quelques lignes (`.rappel-s`).
- **Un exercice volontairement facile le dit** : l'encadré explique en quoi la réalité est plus difficile.
- **Un partage avec la classe n'est jamais obligatoire** : bouton « Pas concerné ».
- **Noms de sites, de journaux et d'organismes en italique.**
- **Glossaire** : `assets/js/glossaire-snt.js`, une ligne par mot (`mot`, `def`, `v` autres écritures, `ou` thème et séance).
  Tout nouveau thème y verse ses mots ; charger le fichier après `sequence-snt.js`. `<body data-mots>` rend les mots cliquables.
- **Fin de thème** : une séance de révision facultative, avec un plan selon le temps qui reste, des cartes, des petits
  quiz, la frise, puis un grand quiz dont l'élève choisit la taille.
- **« Pour aller plus loin »** : au moins une vidéo ou un podcast par séance, avec sa durée.
