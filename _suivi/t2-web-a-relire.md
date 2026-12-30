# SNT, thème « Le Web » : reconstruit, à relire

> État au 30/12/2026 au soir : audit de Loïc terminé (« c'est vraiment très, très bien »), **mise en ligne demandée et faite le 30/12**, avec Systèmes, Internet et Codage.
> Ce qui reste : les essais au lycée, les quiz Diapason, les rappels (plus bas). À supprimer ensuite ; les décisions passent alors dans `DECISIONS.md`.

## Ce qui a changé

- Huit séances et une séance de révision facultative : 38 étapes, 100 petites activités, 8 réponses rédigées (une par séance).
- **29/12, première relecture de Loïc : ordre revu partout.** On lit, puis on s'exerce ; aucun mot n'est
  demandé avant d'être expliqué. La séance 1 s'ouvre sur le Web et l'hypertexte (définis dans « à retenir »),
  raconte le CERN, puis présente HTML, URL et HTTP. La frise passe en séance 9, l'index partagé en séance 5.
- Le cadre de chaque question prend la couleur du menu : gris à faire, bleu en cours, vert hachuré rendu
  mais pas encore relu, vert fait, rouge à reprendre. Le mot est toujours écrit (`<body data-cadres>`).
  Le bouton « À retenir » verrouillé emmène à la question oubliée. **Étendu à toute la SNT le 29/12**,
  sur décision de Loïc : Systèmes (t0), Internet (t1), Codage (m1). Les thèmes 3 à 7, encore en
  construction, le prendront à leur reconstruction (règle dans `CONSIGNES-sequence-SNT.md`).
  Systèmes 1.1, le mode d'emploi du cours, explique les étiquettes aux élèves. Au passage, les textes de
  Systèmes qui parlaient encore d'une pastille « jaune » disent « hachurée de vert » (décision du 03/10),
  et la question 2 du premier QCM a été réécrite dans ce sens.
- **30/12, audit de Loïc, séances 1 à 3, corrigé.** Pour tout le thème : aucun verbe conjugué dans les titres,
  plus d'exemple de « blog », questions éclair en plein écran sur fond flouté, un mot employé avant d'être
  expliqué porte une bulle. Page de présentation : `_a-deposer/audit-web-t2/modifications-seances-1-3.html`.
- **30/12, moteur partagé (v72, styles v59), donc aussi Systèmes, Internet, Codage, ES et outils de PC :**
  la fiche compte une réponse envoyée sans recharger la page (« 0 sur 1 ») et dit où en est chaque réponse ;
  « Il te reste… » nomme les exercices quand il y en a cinq ou moins (pages à étiquettes) ; le « à retenir »
  ne touche plus le cadre au-dessus ; le bandeau « pas connecté » ne recouvre plus un QCM ouvert.
- **30/12, les règles de l'audit étendues partout, sur demande de Loïc** (local, pas en ligne) : Web 4 à 9 (87 retouches),
  Systèmes (54), Internet (64), Codage (27), QCM d'ES (42), titres d'ES et des outils de PC (48). Styles v60,
  `snt-activites.js` v3, rappels `snt-t0`, `snt-t1`, `snt-m1` en v2. Présentation, avec les phrases de cours à valider
  et les points à trancher : `_a-deposer/audit-web-t2/modifications-regles-communes.html`.
  Reprendre l'audit : `Relire-le-Web.bat` (ouvre `reprendre.html?seance=4`, séances 1 à 3 marquées faites, rien n'est écrit en base).
- **30/12 au soir, audit de Loïc, séances 4 à 9, corrigé.** Page de présentation, avec les réponses à ses questions :
  `_a-deposer/audit-web-t2/modifications-seances-4-9.html`. Séance 9 devenue facultative : plan de révision, cartes,
  trois petits quiz, frise, grand quiz de 10, 20 ou 40 questions parmi 74.
- **30/12 au soir, moteur partagé** (mêmes numéros de version, jamais publiés : styles v60, moteur v72, `snt-activites` v2 et v3) :
  glossaire commun `assets/js/glossaire-snt.js` (288 mots, Systèmes, Internet, Web, Codage) avec menu par séance ; une définition à écrire
  de mémoire y reste cachée tant que l'élève ne l'a pas écrite ; le bouton passe au-dessus du bandeau « pas connecté », qui le recouvrait.
  « Remets dans l'ordre » façon Mastermind. `fonts.css` : les « a » et « b » sortaient dans une autre police sur tout le site ;
  neuf feuilles A4 (EMC, outils de PC) mesurées avant et après, sans débordement.
- Étape 8.4 : l'élève teste un mot de passe de son choix. Rien n'est gardé ni envoyé : vérifié en cherchant
  le mot tapé dans le stockage, les requêtes, la base et la page.
- « À retenir » placé après les activités. Quiz tous réécrits. Frise papier supprimée.
- Une fiche PDF par séance (2 pages), et « Le Web en une page » pour réviser.
- Six quiz Diapason, 123 questions, importés en privé (`partage` et `catalogue` à faux) :
  `snt-web-s12`, `snt-web-s34`, `snt-web-s56`, `snt-web-s78`, `snt-web-bilan`, `snt-python-print`.
  Sources hors Git : `_quiz/snt-web/`.

## À relire en priorité

- [x] Les séances 1, 2 et 3 (audit du 30/12).
- [x] Les visuels de 1.1 et 1.2, et le passage sur Google en 1.5 : validés le 30/12.
- [x] Les 29 phrases de cours modifiées dans Systèmes, Internet et Codage, et les QCM et titres d'ES et de PC : validés par Loïc le 30/12.
- [ ] Les corrections des séances 4 à 9 : page de présentation, puis la page elle-même.
- [ ] Les 288 définitions du glossaire, surtout celles de Codage (Qubit, MOSFET, ASCII).
- [x] Le code couleur : étendu à toute la SNT le 29/12 (décision de Loïc). À voir sur les pages Systèmes, Internet et Codage.
- [ ] Les quiz de fin de séance, les trois petits quiz de révision et le grand quiz (74 questions).
- [ ] Les liens, les vidéos et les deux podcasts : titres et durées vérifiés, contenu jamais regardé. YouTube est bloqué au lycée.
- [ ] S4 : truquer Wikipédia (ordinateur + photo depuis la tablette).
- [ ] S5 et S6 : la recherche Rimbaud / Pesquet, et le duel sur la loi « moins de 15 ans », à jouer en vrai.
- [ ] S7 : les chemins de réglages de Safari, Chrome et Edge, sur le matériel du lycée.
- [ ] S8 : le courriel piégé et « Qui voit quoi ? ».
- [ ] Les fiches PDF, une par séance.
- [ ] La grille de correction : `grille-correction-snt-web.md`.
- [ ] Les six quiz Diapason.

## À trancher par Loïc

- [x] Points corrigés le 30/12, après sa validation des cours précédents (« je valide les modifications sur les cours précédents »), en local :
  - Internet 2.1, cahier, QCM NET-1d : ARPANET sert à relier des chercheurs et partager leurs ordinateurs (le rang de la bonne réponse ne change pas).
  - Codage 2.2 : la machine compte en Gio et écrit « Go », environ 7 % d'écart (d'où 931 Go) ; près de 10 % en To.
  - Internet 2.3, 2.4, cahier : quatre dates à savoir partout, 1969, 1971, 1983, 1986.
  - Systèmes 2.6 : l'année de chaque support est dans le cours, avant le tri ; disque dur plus ancien que la disquette ; laser du CD infrarouge.
  - Contre-relecture du 30/12 : titre de 2.3 « D'un réseau de chercheurs… », MILNET « la même année » que 1983 (pas le 1er janvier). Rangs des bonnes réponses contrôlés identiques. Reste l'ancien texte dans `formation/demos/02-snt-t1-internet/` (copie, autre chantier).
  - Systèmes 1.3 : « terminaux et serveurs » ; 3.5 : iOS et iPadOS.
  - Radioactivité 1.1 : la question comptait la radiographie dentaire comme de la radioactivité, ce qui est faux (rayons X). Une seule bonne réponse, la banane (potassium 40), au même rang qu'avant. Pas de choix multiple : le moteur planterait en reprenant une réponse déjà enregistrée.
- [x] Web 4.1 : pas de page à truquer sur la tablette. Les élèves ont tous un ordinateur, et l'idée est qu'ils s'en servent (30/12).
- [x] « Remets dans l'ordre » façon Mastermind étendu aux tris de Systèmes, Internet et Codage (`[data-tri]`), avec les flèches du clavier (30/12).
- [x] Mots cliquables étendus aux trois autres thèmes : champ `q` de `glossaire-snt.js`, à part de la liste du Web (30/12).
- [x] Erreurs repérées dans des cours déjà en ligne, corrigées le 30/12 (pour l'Arcep, seule la description de l'image était incomplète) :
  - Internet, bilan de la séance 4 : 100 Go par jour (1992) à 153 000 Go par seconde (2022) n'est pas « multiplié par mille en vingt ans », qui irait avec 2002.
  - Internet, trafic de fin 2024 : les parts font 78,5 % au total, sans « autres ».
  - Internet, séance 1 : adresse IP dite unique, faux pour les adresses privées (le « à retenir » de la séance 6 est juste).
  - Codage : « 8 bits suffisent à coder tous les caractères » ; SMS de 160 caractères, 140 octets et non « quelques centaines ».

- [ ] Une photo, un relevé, un rappel de mémoire, un tri ou le schéma des couches peut rester « À faire »
  alors que l'étape est validée (Internet 4.2, 5.2, 6.3, 6.4). C'était déjà le cas avant les étiquettes ; elles le montrent.
  Les rendre obligatoires, ou les laisser ainsi ?
- [x] Étiquettes en ligne sur Systèmes, Internet et Codage depuis le 29/12 au soir (d9ebfb7), sans le nouveau Web.

## À faire à la mise en ligne, dans cet ordre

1. Commit et push des seuls fichiers de ce chantier (d'autres sont ouverts dans le dépôt). Le moteur et la feuille
   de style sont partagés : les cadres de Systèmes, Internet et Codage partent en ligne avec le Web, ou avant lui.
2. Réimporter `kh-snt-web-requetes-http` et `kh-snt-web-langages-moteur` depuis
   `_quiz/snt-web/anciens-liens-accordes/` : leurs liens « à revoir » visent des étapes disparues.
3. Dans `_quiz/snt-web/quiz_s5_s8.py`, remplacer « trois blogs » par un autre exemple.
   Quiz relus : passer `partage` et `catalogue` à vrai dans `_quiz/snt-web/`, puis réimporter.
4. Nouveautés (`espaces: ['snt']`, numéro au-dessus du dernier en ligne) ; une annonce des étiquettes seules est proposée à Loïc ; guide SNT et son PDF.
5. Rappels `assets/js/rappels/snt-t2.js`, en tout dernier.

## À savoir

- 26 élèves avaient commencé l'ancienne page : leur progression repart de zéro, leurs réponses restent en base.
- Les énoncés des anciennes questions restent lisibles à la correction (`RETIREES` dans `generer-questions.mjs`).
- Défauts anciens, corrigés dans le moteur partagé (donc aussi en ES et sur les outils de PC) :
  - rouvrir une séance effaçait ou réécrivait le score d'une étape déjà faite ; après « ↺ Refaire », il tombait à 0 ;
  - la phrase « il te reste… » ne se mettait pas à jour après un QCM ou une réponse envoyée ;
  - une photo déposée annonçait « étape validée » alors que l'étape ne l'était pas ;
  - une seule réponse relue sur trois faisait passer la pastille au vert plein.
  Les scores déjà abîmés en base ne se réparent pas seuls : l'étape reste bien comptée comme faite.
- Défaut ancien, **pas** corrigé : une réponse rédigée dont l'envoi échoue (panne du réseau) est perdue si
  l'élève recharge la page. Le message le prévient, et l'étiquette reste maintenant « En cours ».
- Les deux captures du mode d'emploi (Systèmes 1.1) sont refaites avec les couleurs actuelles (29/12). La carte
  des séances (`t0-ui-carte-seances.png`) est d'avant : la séance 4 s'y appelle encore « activité débranchée ».
- Pour plus tard : interface élève (connexion, ordre, « où on en est »), fiches récap d'Internet,
  porte Diapason réservée à la SNT sur `pages/2nde-snt.html`.
