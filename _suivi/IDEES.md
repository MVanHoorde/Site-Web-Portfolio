# Idées & améliorations à trier

> Mise à jour : 24/08/2026
> Réservoir vivant : Loïc y jette ses idées « au fil de l'eau », on les trie
> ensuite (garder / différer / abandonner) et on les bascule en jalon 4
> (« ajouts & approfondissements ») du chapitre concerné.

Statuts : 💡 à trier · 👍 retenu · 🔄 en cours · ✅ fait · ❌ abandonné

---

## Transverses (tout le site)

**Diapason** (`outils/quiz/`)

- 💡 **Les couleurs du tableau aussi sur le téléphone** (Loïc, 15/11/2026) :
  quand l'écran projeté montre des réponses en couleur (QCM, vrai/faux), le
  téléphone doit reprendre les mêmes couleurs, comme sur Kahoot — l'élève fait
  le lien d'un coup d'œil. Le reste du téléphone reste sobre.
- 💡 **Des catégories, des bibliothèques de quiz** (Loïc, 15/11/2026) : ranger
  les quiz par niveau, matière, chapitre (BTS MS2, SNT…), au lieu d'une seule
  liste.
- 💡 **Refonte : Diapason relié aux comptes des cours, parcours de récompenses**
  (Loïc, 28/11/2026, né de 8 signalements de 1re 2 du 27/11). Des **parcours de
  récompense** selon les points et les places obtenus d'un Diapason à l'autre.
  Préalable : Diapason **reconnaît automatiquement** le compte que l'élève a
  déjà sur les cours — entrée depuis la page de son cours, ou par le QR projeté
  au tableau, qui le connecte avec son identifiant et son mot de passe. Les
  idées des élèves, à trier dans ce cadre : avatars ou personnage à
  personnaliser (masques), réactions pendant les questions (cœur, bravo,
  pouce, emojis), un « pass » qui débloque des fonctions et des récompenses,
  pénaliser qui quitte la page pour tricher. La **couleur de la réponse
  sélectionnée sur le téléphone** rejoint le point ci-dessus.

**Accessibilité**

- 💡 **Une option pour les élèves dyslexiques** (Loïc, 15/11/2026) : l'élève peut
  modifier l'affichage — police **sans empattement**, et sans doute taille,
  interligne, espacement. À penser d'abord pour **Diapason** (`outils/quiz/` : la
  page élève est en Old Standard / Abril Fatface, des polices à empattement),
  puis pour tout le site. Réglage gardé sur l'appareil, sans compte ; polices
  auto-hébergées (jamais de CDN).

**Dispositifs pédagogiques réutilisables** (nés d'une séquence, valables ailleurs)

- 👍 **Faire échouer la mémorisation pour justifier l'outil.** L'élève relève des
  données, la page se floute, il doit les restituer de mémoire — et n'y arrive pas.
  L'échec est le ressort, pas un accident : l'outil (ici le DNS) répond alors à un
  besoin que l'élève a *ressenti*. Éprouvé en `t1` étape 4.3. Transposable partout
  où un outil sert à décharger la mémoire humaine (tableau périodique, formulaire,
  table de conversion, index…).
- 💡 **Transformer une contrainte technique en contenu.** Quand un exercice ne
  marche pas « proprement » pour une raison réelle, l'expliquer à l'élève au lieu
  de la masquer. Exemple : deux élèves relèvent deux adresses IP différentes pour
  un même site et ont tous les deux raison — c'est devenu un paragraphe et une
  question de QCM. Cherche systématiquement cette conversion avant de simplifier
  un exercice.
- 💡 **Nommer dans l'activité l'organisme dont on parle dans le cours.** En 4.3,
  l'un des trois sites à relever est celui de l'AFNIC, citée trois paragraphes plus
  loin. Boucle gratuite, effet mémoire réel.

## Fraîcheur des documents datés

- 💡 **`t1` étape 4.4 — doc 2 de l'Arcep, millésime « fin 2024 »** (reporté ici le
  22/08/2026, en retirant le bandeau de chantier de la page). Le document porte
  son année dans son titre et dans sa note, et les questions du QCM sont
  formulées en **ordres de grandeur** : elles ne se périment pas si le classement
  des plateformes bouge. À rafraîchir seulement le jour où tu voudras une
  édition plus récente de l'Arcep — ce n'est pas une dette, c'est un rendez-vous.

## Modules transversaux SNT à créer

- 💡 **Un résumé Python transversal** (Loïc, 30/12/2026) : un module à part, sur
  le modèle de `m1`, utilisable dans plusieurs thèmes. *Pour plus tard ; la tâche
  est dans To Do Vocal.*
- 💡 **Refaire l'accueil SNT** (Loïc, 30/12/2026) : montrer l'ordre des thèmes et
  où reprendre. Sans dates tant qu'il n'y a pas de progression ; trois maquettes
  existent (artifact « Accueil SNT et en-têtes, maquettes »).
- 💡 **Filius — un module transversal, plus tard** (posé le 23/08/2026, à la
  clôture de `t1`). *Statut : idée cadrée, pas de calendrier.*
  Filius ne sera **pas** une activité du thème 1. Il devient un **module
  transversal à part**, sur le modèle de `m1` « Représenter l'information » —
  hors des huit thèmes, mobilisable ou non selon l'année.
  Forme envisagée : plusieurs activités Filius, orientées « pour aller plus
  loin ». Possiblement un module entièrement de ce type. **Forme non arrêtée.**
  Motif du retrait de `t1` : (1) Filius dépasse le programme de SNT, tout en
  restant intéressant — réseau domestique, passerelles, routage manipulable ;
  (2) intégré au thème, il entrerait dans le décompte des **100 %**, et les
  élèves voudraient l'atteindre même les années où l'activité n'est pas menée.

## Passerelles vers la spé NSI

- 💡 **`t1` — la passerelle NSI d'adressage** (ports, masque de sous-réseau).
  *Posée le 23/08/2026, **abandonnée pour le moment** le même jour.*
  Elle devait clore le thème avec Filius, puis rejoindre le bonus 6.6 quand
  Filius est parti. Vérification faite : elle n'avait jamais été écrite — la
  déplacer revenait à s'engager à la rédiger. Loïc a préféré ne pas la faire
  maintenant, plutôt que de la garder en dette ouverte sur un thème par
  ailleurs terminé.
  Cadre si elle revient (règle `CLAUDE.md`) : **facultative, NON évaluée, hors
  100 %** — un simple **repérage de notions**, pas un cours. Sa place naturelle
  reste le bonus d'adressage 6.6, qui traite déjà IPv6 et l'hexadécimal. Elle
  ne doit pas figurer sur la fiche élève téléchargeable.

### T0 — Introduction, reports de l'audit du 24/08/2026

- 👍 **Entraide entre élèves** — mécanisme conçu, **non déployé à la rentrée 2026**.
  Toutes ses mentions sont sorties des pages élèves (`t0` 1.1, 3.4 et 3.6), et
  l'étape 3.6 a perdu son `data-gate`. À reprendre quand le fonctionnement de
  base sera stabilisé en classe. Ce qui existait déjà : le vert « validé » ouvrait
  le droit de consulter, corriger et conseiller un camarade bloqué sur *cette*
  question, avec la qualité de l'aide comptée dans la note d'investissement.
- 💡 **Glisser-déposer d'étiquettes sur les deux façades arrière** (`t0` 3.3).
  Bloqué par la **qualité de la photo** de la machine récente : câblée, éclairage
  RGB violet, les ports y sont largement masqués — un dépôt d'étiquettes dessus
  serait illisible. Condition de reprise : **reprise de photo débranchée, lumière
  neutre, cadrage frontal**. Le mécanisme lui-même (cadres de légende en dépôt,
  plusieurs occurrences d'un même mot) reste à écrire dans le moteur.
- 💡 **Carte mère en haute définition** (≥ 900 px) — permettrait un exercice de
  légende sur la carte mère seule. L'image actuelle fait 640 × 480.
- 💡 **Gros plan d'un SSD M.2 seul** — le format n'est visible sur aucune image du
  dossier, alors que le « à retenir » du stockage le nomme.
- 💡 **Gros plan de touchpad** et **montage de logos d'OS incluant ChromeOS**
  (`t0` 3.5). Manque mineur : la légende de `t0-logos-os.png` dit déjà que
  ChromeOS n'y est pas.
- 💡 **`t0-resolution-ecran.jpg` à redessiner en SVG** (report existant, confirmé).
- 📌 **Licence des images issues du PDF d'origine.** 37 images du dossier `t0`
  proviennent du document « 01 — Les systèmes informatisés (AD) — élèves » d'un
  collègue et ne portent **ni source ni licence**, alors que le reste du site suit
  la règle Wikimedia + CC + attribution complète dans `<span class="src">`, et que
  le site est **public**. Ce n'est pas une régression du chantier — elles y étaient
  déjà — mais c'est un écart à la règle du projet. Décision à prendre : obtenir
  l'accord de l'auteur, ou remplacer par des équivalents CC.
- 💡 **Captures du site pour l'étape 1.1** (lot A7, suspendu) — la pastille dans
  ses différents états, le bouton « Étape suivante ↓ », la barre de progression,
  un exercice corrigé en direct. À prendre **depuis un compte élève en
  fonctionnement**. L'emplacement est réservé dans la page par un commentaire HTML.
  *Note : la capture de la barre de fin de séance, elle, a été prise directement
  sur la page rendue en Chromium — c'est reproductible pour les autres.*
- 💡 **Défi débranché** — barème définitif, liste d'éléments attendus, nature de la
  récompense. La version en place est **volontairement minimale** (1 point par
  élément nommé, 1 de plus s'il dit ce qu'il fait) et se remplace sans toucher à
  la structure.
- 💡 **Étiquette DEEE de la vieille tour** — comblement provisoire d'une remarque
  dictée le 24/08 dont la phrase n'était pas reconstituable. Une ligne de plus dans
  l'exercice de légende de 3.3, plus une phrase au « à retenir » et une entrée de
  glossaire. Se retire en supprimant un `<label>` (marqué en commentaire HTML).

## Par chapitre
### T1-C4
- 💡 Réintégrer le tableau périodique complet (actuellement bloc 🚧 différé).

### Chapitres PC — animations interactives (né de T3-C1, 25/08/2026)
- 💡 **Faire varier période et fréquence à l'écran, voir le signal se déformer en
  direct — et l'entendre.** Un curseur, un canvas, un oscillateur Web Audio : la
  notion de fréquence cesse d'être un nombre sous une courbe. Loïc y tient, mais
  **plus tard** — « on va faire un truc mainstream pour le moment ». Née de
  l'audit de T3-C1 ; ses deux places naturelles y sont la **partie 1**
  (période / fréquence) et la **partie 4 C** (amplitude / intensité). Transposable
  à tout chapitre où une grandeur se lit sur une courbe.

### O3 — Sécurité au laboratoire (12/09/2026)
- 💡 **Des exemples de mauvaises manipulations**, sur **photos prises dans la salle
  de TP** — la place qu'occupaient les deux paillasses aux erreurs dessinées,
  retirées (O-43). Forme non arrêtée : cliquable ou non, dans la méthode ou en
  exercice.
- 💡 **Quelques vidéos** pour étoffer l'outil — Loïc ira les chercher (titre, durée,
  URL dans un fichier texte, jamais le fichier vidéo).

## Publicités sur les postes de visionnage

- 💡 `youtube-nocookie` retire le cookie publicitaire, **pas les publicités**.
  La piste DigiView a été essayée puis abandonnée le 24/09/2026 (voir
  `DECISIONS.md`). Reste ouverte, à froid : le PeerTube du ministère
  (`tube-numerique-educatif.apps.education.fr`), qui suppose l'accord de
  l'auteur pour réhéberger — et qui peut diffuser en pair-à-pair, donc exposer
  l'IP de l'élève à d'autres spectateurs.

---

## Fonctionnalités du site

- ⏳ **Diapason : compteur de tablettes et bouton Pause** (02/01/2027, pas urgent, dit Loïc : gênant mais pas bloquant).
  Constat : des tablettes se déconnectent en jeu. Déjà fait : écran gardé allumé, réponse renvoyée après une coupure.
  Idée : au tableau, « 27 tablettes sur 30 », une Pause (touche P) et une proposition de pause quand plusieurs se taisent ;
  pas de pause automatique. Demande `vu_le` (`quiz_joueurs`) et `pause_le` (`quiz_parties`), à annoncer aux élèves.

- 💡 **Entraînement illimité aux conversions binaires** (posé le 21/08/2026, en
  écrivant `snt-m1`). Un générateur qui tire des nombres au hasard et laisse
  l'élève s'entraîner autant qu'il veut, avec correction immédiate. **Écarté
  pour la V1 du module** : Loïc a tranché pour des **listes fixes, identiques
  pour tous**, afin que les élèves puissent s'entraider et comparer leurs
  résultats. À reprendre plus tard comme **complément facultatif**, jamais en
  remplacement de l'atelier commun — et sans score chiffré ni note, l'évaluation
  se faisant hors du site. La potence SVG de l'étape 1.3 est **déjà
  paramétrable** (tout nombre de 1 à 4095) : la moitié du travail est faite.
- 💡 **Afficher sa classe à l'élève, sur le hub** (posé le 22/08/2026). Un
  après-midi perdu à chercher pourquoi les thèmes restaient fermés alors que le
  tableau de bord affichait « tout ouvert » : le compte de test n'était pas dans
  la classe qu'on réglait. Rien ne le disait nulle part — ni le hub, ni la page
  de séquence. Une mention discrète (« Classe SNTTEA ») près du badge de compte
  suffirait. Vaut aussi pour un élève qui se tromperait de code à l'inscription :
  aujourd'hui il travaillerait des semaines dans la mauvaise classe sans le voir.
- 💡 **Liste « bonus à reporter » par classe** (posé le 11/10/2026, avec le
  bouton +0,5 des signalements). Au moment de saisir les notes d'un contrôle,
  voir d'un coup d'œil qui a des +0,5 en attente, et les marquer « reportés ».
  Aujourd'hui le report se fait à la main, carte par carte.
- 💡 _(ex. moteur de recherche, index des notions, mode révision…)_

- 💡 **QR codes Kahoot sur les fiches de révision** (différé le 23/08/2026).
  Faire figurer sur la fiche téléchargeable un QR vers le Kahoot de la séance.
  **Pas maintenant : l'intérêt n'est pas établi** — la fiche n'est jamais
  imprimée, elle est déposée dans le OneDrive qui sert de classeur numérique,
  et un QR à l'écran ne se scanne pas depuis l'appareil qui l'affiche. À
  reprendre si un usage papier apparaît.
- 💡 **Renommer les Kahoots existants** pour les mettre en correspondance avec
  le nouveau découpage du cours (posé le 23/08/2026). Tâche de Loïc, **hors
  dépôt** : rien à coder ici, mais la correspondance sera nécessaire le jour
  où une fiche ou une séquence renverra vers un Kahoot nommément.

## Outils & production
- 💡 Pont Claude Code / VS Code pour le raffinage (en cours de mise en place).
- 💡 **Automatiser la production des « pour aller plus loin »** (posé le
  23/08/2026). Idée ouverte, **sans forme arrêtée** : ni le déclencheur, ni le
  gabarit, ni la part d'écriture automatique ne sont décidés. Motif de son
  apparition : le bonus 5.5 de `t1` a été supprimé parce qu'il n'était « pas
  très intéressant » — un bonus écrit pour remplir une case ne vaut pas mieux
  que pas de bonus du tout.
- 🔎 **Aligner les `.ex-lab` de `o1` et `o2` sur les cinq étiquettes du cours en
  ligne** (posé le 28/08/2026, à la suite de la décision O-25). Le composant
  `.exemple` de ces deux outils porte ses propres libellés — `Les données, avec
  leur unité`, `L'application numérique`, `La phrase de conclusion`,
  `Le contrôle`… — proches mais pas identiques à `Extraction des informations` /
  `Formule du cours` / `Manipulation d'expression algébrique` /
  `Application numérique` / `Conclusion`, qui sont ce que l'élève lit dans les
  104 corrections rédigées des chapitres. **C'est un audit, pas un lot** : il
  touche deux pages et deux fiches déjà en ligne, et il ne se lance qu'après
  validation d'O-25. Laissés tels quels dans le chantier des lots 2 à 8.

