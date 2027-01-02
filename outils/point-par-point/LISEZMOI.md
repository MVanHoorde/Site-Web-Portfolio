# Point par point — TP6 et TP7 de physique-chimie, 2nde

Une page, trois parties : **Python pas à pas** (non noté), **TP6** la fusée,
**TP7** le canon. Chaque TP s'envoie et se note séparément. Compte obligatoire.

| Fichier | Rôle |
|---|---|
| `index.html` | tout le texte, dans des gabarits inertes tant que l'élève n'est pas entré |
| `ppp-bareme.js` | 🔧 **les tâches, dans l'ordre** (leur place donne leur numéro partout), **les points**, les données des deux TP |
| `ppp-controles.js` | les contrôles qui aident à corriger, chargés par la page du professeur seulement |
| `ppp-checks.js` | programmes de départ, consignes et indices des ateliers Python |
| `ppp-commun.js` | session, brouillon, « Ma fiche » (nom chiffré), captures, envoi |
| `ppp-scenes.js` | les gestes communs, la fusée à pointer |
| `ppp-canon.js` | le canon, redessiné d'après la simulation PhET |
| `ppp-trousse.js` | règle, équerre, rapporteur et compas posés sur le dessin, dans tout le TP7 |
| `ppp-exemple.js` | l'exemple du lancer de balle (`PPP_BALLE`) : tableau, pointage, programmes, fenêtre d'aide |
| `ppp-python.js` | éditeur et exécution |
| `ppp-minis.js` | les mini-questions et mini-exercices de chaque leçon de Python, validés un par un |
| `ppp-page.js` | l'entrée, le chemin des tâches, le bilan |
| `ppp-correction.js` | la page `prof/point-par-point.html` |
| `cle-publique.js` | chiffre les noms ; écrit par `_outils/point-par-point/generer-cle.mjs` |

- **Une seule liste de tâches par TP** : la première qui n'est pas faite est « Maintenant », les autres « Ensuite ».
  Rien n'est verrouillé. Dans un texte, un numéro s'écrit `<b data-num="code">`, jamais à la main.
- **À l'écran, jamais « photo »** pour une capture, ni « Q5 » (Loïc, 31/12/2026). Dans les données, la rubrique s'appelle encore `photos`.
- **Un seul exemple, du début à la fin** : le lancer de balle. Il montre la méthode, jamais la réponse de la tâche.
- 🔴 **Une seule image pour toute la fusée** (Loïc, 02/01/2027) : public à gauche, pas de tir à droite, 270 px pour 1 km. L'origine,
  l'échelle et les 8 points s'y placent sans changer de vue ; l'échelle validée reste affichée. L'image est en hauteur, à côté du guide
  sur iPad couché. Sa largeur suit `PPP_FUSEE.public` : éloigner le public rapetisse la trajectoire.
- 🔴 **Tableau 1** : jusqu'à 20 s, les valeurs du TP d'origine ; 25 s et 30 s prolongées d'après le dossier de vol VA219 (le 1,554 km à 30 s
  et le 2,147 km à 40 s d'origine faisaient ralentir la fusée). À 9 s, 0,031 km est trop haut (plutôt 0,01 km), mais gardé : plus bas, M3
  se confondrait avec M1 et M2. Le film s'arrête à la dernière ligne du tableau. Le contrôle du professeur tolère 0,080 km d'écart. Une valeur changée
  se reporte dans `_a-deposer/point-par-point/` (programmes du banc, copies d'exemple) et dans les réponses attendues du fichier privé.
- **L'aide vient après un essai** : ni indice ni exemple annoncés avant. Pour l'origine et l'échelle, l'aide monte par degrés
  à chaque essai manqué ; « Ça bloque ? » et « Pour avancer » n'apparaissent qu'après un programme lancé qui n'est pas juste.
- 🔴 **Un vecteur vitesse ne relie jamais deux positions**, ni à la main ni en Python. À la main, 10 m/s font 2 cm : c'est
  l'échelle du dessin (`PPP_CANON.cm`, 1 cm de la règle = 0,75 m) qui arrête la flèche entre deux points. En Python, `scale=20`.
  Changer l'un de ces nombres impose de regarder le tracé.
- **Direction d'un vecteur vitesse** : colinéaire au vecteur déplacement ou tangente à la trajectoire, les deux sont justes.
- **Les consignes sont des verbes à l'infinitif** (décrire, calculer, exécuter), pas des questions.
- **Python pas à pas n'est pas noté**, mais le professeur voit sur chaque copie les leçons faites et commencées.
- **Tous envoient, le professeur choisit** les copies qu'il note (`tp_reglages.a_noter`, réservé au professeur).
- 🔴 **PhET** : dessin et code refaits, rien de copié (leurs images sont réservées, leur code est en GPL). Le crédit exact
  sous la scène est obligatoire. La simulation d'origine, entière, peut s'héberger sans usage commercial (CC BY-NC 4.0), logo visible.
- **Images** : fusée et famille Ariane © ESA/CNES/Arianespace, D. Ducros (usage éducatif, crédit obligatoire) ; décollage
  VA258, Don-vip, CC BY-SA 4.0 ; gravure de 1547, domaine public. Figure 1 (`img/vol-183.svg`) redessinée : étages d'après la
  coupe d'Ariane 5 ECA de M0tty (Wikimedia Commons, CC BY-SA 3.0), donc ce dessin est en CC BY-SA 4.0, crédit sous la figure.
  Public du pointage : pictogrammes AIGA ; lanceur de balle : « Handball pictogram » ; domaine public.
- **Public à 1,5 km** : rapproché exprès (Loïc, 02/01/2027), pour que la trajectoire remplisse l'image ; le texte de la page le dit. Le vrai
  site le plus proche est à 5,1 km du pas de tir (France.fr, 18/03/2024). Le trait de l'échelle s'accroche aux deux repères quand il est bien posé.
- 🔴 **Dépend de Résonance** : Python et l'éditeur viennent de `/tutorat_pc_isaac/`
  (`outils/python/py-worker.js`, `vendor/codemirror/`). Les déplacer là-bas casse les ateliers ici.
- 🔴 **La clé privée** est dans les Documents du PC de Loïc, avec les réponses
  attendues. Jamais dans le dépôt ni en ligne. Perdue, les noms déjà envoyés
  deviennent illisibles ; les copies restent rattachées aux identifiants.
- **Modifier une réponse attendue** : l'éditer dans ce fichier privé, rubrique `attendus`.
- **Une modification d'un JS ou du CSS** : incrémenter son `?v=` dans `index.html`
  et `prof/point-par-point.html`.
- **Voir avant de publier** : `_outils/point-par-point/Voir Point par point.bat`.
- **Essayer sans connexion, des deux côtés** : `_outils/point-par-point/Essayer sans connexion.bat` (base jetable, élèves inventés, rien ne part en ligne ; copies d'exemple hors Git dans `_a-deposer/point-par-point/essai.json`).
- **Bancs** : `python _outils/tests/ppp-base.py` (droits et envois), `python
  _outils/tests/ppp-page.py` (parcours complet au navigateur, environ une minute). Les programmes justes dont il a besoin
  sont des corrigés : hors Git, dans `_a-deposer/point-par-point/banc-programmes.py`.
- **Montrer à Loïc** (hors Git, même dossier) : `ce-qui-a-change.html`, avant et maintenant, un changement à la fois ;
  `vierge-et-corrige.html`, tout le TP sur deux colonnes.
- 🔴 **Démonstration sans compte** : `…/outils/point-par-point/?demo`, à envoyer aux collègues. Même page, aucun appel à la base, rien ne
  s'enregistre. Seule la fenêtre Nouveautés des enseignants y mène, aucune page d'élève. Elle ne montre ni les corrigés ni la page de correction.
- **Base** : `bdd/schema/070-tp-rendus.sql`. Tant qu'il n'est pas passé, tout marche et s'enregistre, sauf l'envoi : la page répond
  « Les envois ne sont pas encore ouverts » ; `prof/point-par-point.html` ne s'ouvre pas.
- Données : brouillons dans `progression` (`pc-tp6`, `pc-tp7`, `pc-tp-python`,
  `pc-tp-identite`), captures dans `depots`, envois dans `tp_rendus`.
