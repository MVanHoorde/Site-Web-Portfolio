# Audit du thème 2 (mécanique), 2nde PC : rapport

> **État au 04/12/2026.** Corrections « évidentes » appliquées dans le dépôt (non commitées) :
> T2-C1 : E2, E3, E23 à E29, E32 (page, `fiche_t2c1.py`, `diapo_t2c1.py`, fiche, PDF et diaporama régénérés ;
> lignes d'écriture de l'exercice 4 de la fiche ramenées de 5 à 4 pour tenir sur la page 10).
> T2-C2 : E1, E8, E9, E11, E15, E16, E17, E34 à E38, E40 à E44 (E41 : rayons aussi mis à 3 chiffres significatifs).
> T2-C3 : E18, E20, E22, E47, E48, E49.
> **Restent à décider par Loïc** : E4, E13 (« à valider »), E5, E14, E19, E50 (images), E21 et E46, E39, E45 (choix),
> E6, E7, E10, E12, E30, E31, E51 (ajouts de contenu), E33 (TP7 Word), les deux points « À trancher », A1 à A19.
> **Contrôles du diaporama T2-C1 non lancés** : `mesurer_cadres.ps1` et `apercu_pptx.ps1` (depuis `_outils/diaporamas/`).

## Ce qui a été audité, et comment

**Les trois pages élève du thème 2**, dans `c:\Users\Utilisateur\Desktop\Clone Git\Site-Web-Portfolio\pages\` :
- `2nde-pc-t2-c1-decrire-le-mouvement.html` (T2-C1) ;
- `2nde-pc-t2-c2-modeliser-une-action.html` (T2-C2) ;
- `2nde-pc-t2-c3-principe-d-inertie.html` (T2-C3).

Pour T2-C1, la fiche (`fiches/fiche-2nde-t2c1.html` et son PDF), le diaporama (30 diapos) et les PDF des TP7 et TP8 ont aussi été examinés. T2-C2 et T2-C3 n'ont encore ni fiche ni diaporama.

**Méthode.** Trois agents par chapitre, chacun sur un angle :
- **exactitude** : texte, calculs refaits par script ;
- **schémas** : les 74 figures capturées et regardées une à une (26 + 32 + 16), avec les coordonnées des SVG mesurées et les images sources mesurées au pixel ;
- **pédagogie** : programme officiel (BO spécial n° 1 du 22/01/2019) et sciences cognitives.

Chaque problème signalé a ensuite été **contre-vérifié** par un autre agent, qui a relu le code, refait les calculs et cherché une défense du texte. Aucun fichier n'a été modifié.

**Bilan chiffré**

| | T2-C1 | T2-C2 | T2-C3 | Total |
|---|---|---|---|---|
| Signalements contre-vérifiés | 25 | 47 | 26 | 98 |
| Confirmés | 22 | 43 | 24 | 89 |
| Réfutés | 3 | 4 | 1 | 8 |
| Incertains | 0 | 0 | 1 | 1 |
| Améliorations proposées (non contre-vérifiées) | 9 | 8 | 7 | 24 |

Plusieurs agents ont souvent trouvé le même défaut. Une fois les doublons fusionnés, il reste **50 erreurs distinctes** : 1 bloquante, 20 importantes et 29 mineures. S'y ajoutent **2 points à trancher** et **19 améliorations**.

**Règle pour T2-C1.** Toute correction de la page se reporte dans `_outils/fiches/fiche_t2c1.py` et `_outils/diaporamas/diapo_t2c1.py`, puis on régénère la fiche et le diaporama. On ne retouche jamais la fiche générée à la main.

---

## Erreurs à corriger

### Bloquante

**E1. T2-C2. La fusée s'appuie sur l'air**
- **Où :** exercice 5, énoncé l. 491 et correction l. 501-514 (fig-19).
- **Écrit :** « F air/fusée » vers le haut, « F fusée/air » vers le bas, « F air/fusée = −F fusée/air ». Le `<desc>` de la l. 501 dit « la force exercée par l'air sur la fusée ».
- **Problème :** la poussée vient de l'interaction entre la fusée et les **gaz éjectés**, et une fusée avance aussi dans le vide. Le corrigé installe l'idée fausse « la fusée prend appui sur l'air ». De plus, « (action) … induit en retour … (réaction) » présente les deux forces comme une cause suivie d'un effet.
- **Correction :**
  - Énoncé : « Le moteur éjecte vers le bas, à grande vitesse, les gaz issus de la combustion. Représenter, sans souci d'échelle, la force exercée par les gaz sur la fusée et la force exercée par la fusée sur les gaz. » Retirer « (action) » et « (réaction) ».
  - Correction : F→gaz/fusée, appliquée à la fusée et dirigée vers le haut ; F→fusée/gaz, appliquée aux gaz, dirigée vers le bas, d'une autre couleur. Elle peut partir du contact avec la tuyère ou du panache, pourvu que l'étiquette dise à quel système elle s'applique. Écrire F→gaz/fusée = −F→fusée/gaz.
  - Ajouter : « Ces deux forces s'exercent sur deux systèmes différents (la fusée, les gaz) : elles ne se compensent pas. »
  - Mettre à jour le `<desc>` de la l. 501.

### Importantes

#### T2-C1

**E2. Vitesse instantanée : « = » au lieu de « ≈ », et direction contradictoire**
- **Où :** l. 957-978 (encadré ✎), à comparer avec la légende de l'Image 13, l. 1022 (fig-22).
- **Écrit :** « v_i = M_iM_{i+1} ÷ (t_{i+1} − t_i) », puis « direction : colinéaire au vecteur déplacement M_iM_{i+1} ». Mais la l. 1022 dit : « la vitesse instantanée est tangente à la trajectoire ».
- **Problème :** la page affirme deux directions incompatibles. Sur l'Image 13, la corde et la tangente font 9,5° d'écart. Le BO dit « approcher ».
- **Correction :**
  - Mettre « ≈ » dans la formule ✎, à la l. 978, dans la remarque de la l. 983 et dans le rappel de l'exercice 5 (l. 1041).
  - Direction : « tangente à la trajectoire en M_i ; on la construit, de façon approchée, selon le vecteur déplacement M_iM_{i+1} ». Sens : « celui du mouvement ».
  - Reporter dans `diapo_t2c1.py` (diapos III.A et III.B) et dans la fiche.

**E3. Sens du vecteur vitesse moyenne**
- **Où :** l. 886 ; `diapo_t2c1.py` l. 959 ; fiche p. 9.
- **Écrit :** « sens : celui du mouvement ».
- **Problème :** le vecteur vitesse moyenne a le sens de M_iM_j. L'Image 12, juste au-dessus, fournit le contre-exemple : en M3 le point monte, alors que v_{3→12} descend. Un vérificateur ramène la gravité à « mineure » : c'est une ambiguïté plus qu'une erreur.
- **Correction :** « sens : celui du vecteur déplacement M_iM_j (de M_i vers M_j) ». Garder « celui du mouvement » pour la seule vitesse instantanée.

**E4. Mentions « à valider » visibles par l'élève**
- **Où :** l. 374, 540 et 744 (`p.donnees` dans les corrections) et l. 1082 (`div.etape`) ; fig-10, 15, 18 et 24.
- **Écrit :** « Correction rédigée par Claude — à valider… » ; « Les cinq vecteurs — complément proposé, à valider ».
- **Problème :** ces mentions enfreignent ta règle : aucun cadre « à valider » sur une page élève. Elles s'affichent dès que l'élève ouvre la correction.
- **Correction :** supprimer les trois `p.donnees` et renommer l'étape de la l. 1082 en « Les cinq vecteurs ». Le statut est déjà noté dans `_suivi/t2c1-releve.md` §6 et dans `_suivi/chapitres.md` ; y ajouter seulement la ligne sur le tableau de l'exercice 5 si elle manque.

**E5. Image 1 (la pomme) : chute dessinée à vitesse constante**
- **Où :** l. 182-183 (fig-01), image `t2c1-pomme-point-materiel-source.jpg`.
- **Problème :** les positions sont équidistantes (environ 70 px d'écart), alors qu'une chute depuis le repos donne des écarts croissants. Un élève qui applique la règle du mémo conclut que la pomme tombe à vitesse constante. Autre défaut : il y a 4 pommes mais seulement 3 croix, la première position se perd. Les vérificateurs le classent en risque didactique plutôt qu'en erreur stricte.
- **Correction :**
  - Tout de suite : compléter la légende, par exemple « Dessin schématique : dans une vraie chute, les positions prises à intervalles de temps réguliers s'écartent de plus en plus, car la pomme accélère (partie 03 C). » La légende figure dans la page (l. 183), dans `fiche_t2c1.py` (l. 230) et dans `diapo_t2c1.py` (l. 576).
  - Ensuite : c'est à toi de remplacer le clipart (licence non identifiée ; Claude ne redessine pas un objet figuratif) par une image à écarts croissants, avec une croix par position.

**E6. Capacité numérique non couverte : vecteurs vitesse en Python**
- **Où :** toute la page ; TP7 et TP8.
- **Problème :** le BO demande de « représenter des vecteurs vitesse… à l'aide d'un langage de programmation ». Le TP7 ne trace que des points et un vecteur **déplacement**, et le TP8 se fait sur PhET. La capacité a pu être travaillée en classe sans laisser de trace en ligne.
- **Correction :** le plus léger est d'ajouter une question 10 au TP7, qui utilise déjà `plt.quiver` : diviser chaque déplacement par Δt et tracer les vecteurs vitesse. Sinon, ajouter un encart Python sur les données de la moto après l'exercice 5 (positions 0 ; 3,8 ; 7,6 ; 10,6 ; 13,6 ; 16,3 m, pas de 0,5 s). Modèle : eduscol, fiche 4, https://eduscol.education.fr/document/22699/download .

**E7. Liste « Pour le DS » incomplète**
- **Où :** l. 1223-1232 ; diapo 30 (« les six compétences du chapitre »).
- **Problème :** la construction du vecteur déplacement est notée au DS5 (exercice 2, q. 3) mais absente de la liste. Les échelles, la perte d'informations et l'influence du référentiel en translation, enseignées dans la page, n'y figurent pas non plus.
- **Correction :** ajouter en priorité « Construire le vecteur déplacement M_iM_j à partir des vecteurs position OM_i et OM_j ». Compléter l'item ds2 avec « … et dire quelles informations ce modèle fait perdre ». Ajouter « Identifier les échelles d'espace et de temps adaptées » et « Expliquer, dans le cas d'une translation (train, bateau), l'influence du référentiel ». Corriger le nombre de compétences annoncé sur la diapo 30.

#### T2-C2

**E8. g à l'équateur faux, donc l'exercice 8 aussi**
- **Où :** l. 787 (légende de l'Image 13, fig-27) ; exercice 8, l. 804-809.
- **Écrit :** « g = 9,73 N·kg⁻¹ au niveau de l'équateur » ; « 65,0 × 9,73 ≈ 632 N » ; « environ 0,8 % ».
- **Problème :** g vaut 9,78 N·kg⁻¹ à l'équateur (pesanteur normale WGS84 : 9,780). L'écart avec Paris est donc d'environ 0,3 %.
- **Correction :** 9,78 dans la légende. Exercice 8 : P(équateur) = 65,0 × 9,78 ≈ 636 N. Garder la fraction en hauteur, avec 637,65 − 635,70 au numérateur et 637,65 au dénominateur ; résultat ≈ 0,003, soit environ 0,3 %. Mettre à jour les commentaires des l. 798-800 et 806-807.

**E9. « Étant immobile, il n'y a pas de frottements »**
- **Où :** exercice 11, l. 1003 (fig-31), à comparer avec la l. 897.
- **Problème :** c'est un faux raisonnement, et il contredit la correction de l'exercice 10, qui dit que ce sont les frottements qui retiennent le solide.
- **Correction :** « Un solide, retenu par un fil parallèle au plan, est immobile sur un plan incliné. On néglige les frottements. » Le schéma corrigé (fig-32) est juste.

**E10. Expressions vectorielles absentes, alors que la liste du DS les annonce**
- **Où :** 03 A (l. 542-548 et 580), 03 B (l. 682 et 708), item ds4 (l. 1086).
- **Problème :** le BO demande « l'expression vectorielle de la force d'interaction gravitationnelle » et celle du poids. La page ne donne que les normes, alors que l'item ds4 évalue l'expression vectorielle. Cela enfreint « rien n'est évalué qui n'ait été présenté avant ».
- **Correction :**
  - En 03 A, encart ✎ : F→A/B = −G × (m_A × m_B) ÷ d_AB² × u→AB, avec la fraction en hauteur et u→AB le vecteur unitaire de A vers B. Ajouter u→AB en pointillé sur l'Image 10.
  - En 03 B : P→ = m × g→, avec g→ vertical vers le bas.

**E11. Le poids présenté comme égal à la force gravitationnelle**
- **Où :** l. 682-683 ; légende de l'Image 12, l. 755.
- **Écrit :** « la force F devient la force P, appelée poids » ; « ⟹ » ; « était bien le poids ».
- **Problème :** le BO dit « approché par ».
- **Correction :** « À la surface de la Terre, on approche le poids P→ d'un objet par la force gravitationnelle que la Terre exerce sur lui : P→ ≈ F→Terre/objet. On note g = G × m_T ÷ R_T² » (fraction en hauteur). Remplacer « ⟹ » par « on note ». Légende de l'Image 12 : « Le poids de la pomme est approché par la force exercée par la Terre sur elle ».

**E12. Capacité « forces connues a priori » absente**
- **Où :** toute la page ; exercice 11, l. 1063 et 1070 (« Norme : ∅ »).
- **Problème :** la capacité exigible « Identifier les actions modélisées par des forces dont les expressions mathématiques sont connues a priori » n'est ni enseignée ni listée.
- **Correction :** encart ✎ en fin de 03 D. « Expression connue a priori » : force gravitationnelle, poids. « Non connue a priori » : réaction du support, tension d'un fil, dont la norme se déduit de la situation. Remplacer « ∅ » par « non connue a priori : elle dépend de la situation ». Ajouter un item ds7.

**E13. Mention « à valider » visible par l'élève**
- **Où :** l. 883 (correction de l'exercice 10).
- **Correction :** retirer le paragraphe, ou le passer en commentaire HTML comme aux l. 481 et 784. Le statut est déjà dans `_suivi/t2c2-releve.md` §6.

**E14. Image 6 : poids du vase appliqué au point de contact**
- **Où :** l. 263 (fig-08 et fig-09), image `t2c2-vase-table-forces-source.png`.
- **Problème :** N→ et P→ partent du pied du vase, et P→ traverse la table. C'est contraire aux l. 255 et 700, et c'est la même erreur que celle déjà corrigée sur l'Image 8. Or c'est la première image de forces que voit l'élève.
- **Correction** (sans redessiner le vase, interdit), au choix :
  - (a) obtenir une version du vase sans flèches et tracer en SVG par-dessus R→ au contact et P→ depuis G, comme à l'exercice 4 ;
  - (b) remplacer la vignette par le pot de fleur de l'exercice 4 ;
  - (c) à défaut, ajouter en légende : « sur ce document, le poids est dessiné depuis la base ; il s'applique en réalité au centre de gravité ».
  - Dans tous les cas, noter R→ au lieu de N→.

**E15. La réaction du support « orientée vers le haut », la tension d'une « barre »**
- **Où :** l. 842-843 ; l. 983 et 988.
- **Problème :** « vers le haut » est faux pour un mur ou un plafond ; la correction de l'exercice 11 dit déjà « vers le solide ». Une barre comprimée pousse le solide, et le BO ne cite que le fil.
- **Correction :** l. 843 : « orientée du support vers le solide ». l. 983 : « Lorsqu'un corps est attaché à un fil (ou un câble) tendu… », en retirant « lien rigide (barre métallique…) ».

**E16. Trois rayons et deux masses pour la Terre**
- **Où :** l. 618 (6 378,0 km ; 5,9800 × 10²⁴ kg), l. 688 (6 380 km), l. 786 (6,36 × 10⁶ m, qui est le rayon polaire ; 5,983 × 10²⁴ kg).
- **Problème :** avec les données de la l. 786, g = G × M ÷ r² donne 9,87, à côté d'un tableau qui affiche 9,8067.
- **Correction :** unifier sur M_T = 5,98 × 10²⁴ kg et R_T = 6,38 × 10⁶ m (on obtient g ≈ 9,80, comme à l'exercice 7). Ne pas changer r seul.

**E17. Actions réciproques présentées comme successives**
- **Où :** l. 168, l. 150 et l. 837.
- **Écrit :** « Une action en appelle **souvent** une autre, **en retour** » ; « produit à son tour » ; « exerce à son tour ».
- **Problème :** la réciprocité vaut toujours et les deux actions sont simultanées. Eduscol déconseille explicitement le schéma action → réaction.
- **Correction :**
  - l. 168 : « Une action ne vient jamais seule : si A agit sur B, B agit en même temps sur A. C'est l'idée d'interaction. »
  - l. 150 : « … les cordes agissent en même temps sur la balle… »
  - l. 837 : « exerce en même temps ».
  - Voir aussi A12.

#### T2-C3

**E18. Exercice 5 : la correction confond réciproque et contraposée**
- **Où :** l. 578 (sous fig-14).
- **Écrit :** « …est rectiligne uniforme, d'après la contraposée du principe d'inertie les forces… se compensent donc ».
- **Problème :** passer de « MRU » à « ∑F = 0 », c'est la **réciproque** (l. 436). C'est précisément la distinction que le chapitre doit installer. Le résultat (système de gauche) est juste.
- **Correction :** « Le mouvement décrit par la chronophotographie est rectiligne uniforme. D'après la réciproque du principe d'inertie, les forces qui s'exercent sur le système se compensent (∑F = 0) : il ne peut s'agir que du système de gauche. »
- **Attention** si l'on veut aussi écarter les deux autres systèmes : aller de ∑F ≠ 0 à « pas de MRU », ce n'est pas la contraposée de la l. 510. Il faut écrire « d'après la section 03 (la réciproque est également vraie) », ou s'en tenir à la phrase ci-dessus.

**E19. Exercice 4 : le pendule et l'aimant ne sont pas à l'équilibre sur l'énoncé**
- **Où :** image `t2c3-pendule-aimant-source.png` (l. 457, fig-10), comparée au SVG de correction (l. 476-478, fig-11).
- **Problème :** sur l'énoncé, T mesure environ 85 px à 40°, alors que F et P mesurent environ 115 px chacun. La somme vaut environ 78 px : elle n'est pas nulle. L'élève conclut « mouvement », alors que le corrigé dit « repos » en ayant allongé T à 167 sans le dire.
- **Correction :** redessiner ce second système en SVG (CONSIGNES-V1, l. 135 : un montage se refait en SVG). Deux options :
  - fil et T à 45°, avec T ≈ 1,41 × F ;
  - ou fil à 40°, avec F ≈ 98 px et T ≈ 151 px.

  Aligner ensuite le triangle du corrigé sur l'énoncé. **Ne pas** écrire « on admet que les forces se compensent » : cela donne la réponse.

**E20. Chute libre : la l. 609 généralise à tort**
- **Écrit :** « ne peut donc pas respecter le principe d'inertie… mouvement sera donc rectiligne… sa vitesse va augmenter indéfiniment ».
- **Problème :** c'est faux pour un objet lancé vers le haut, alors que le cas « avec ou sans vitesse initiale » est au programme et recopié à la l. 647. C'est aussi faux pour un lancer oblique, dont la trajectoire n'est pas rectiligne. Enfin, « respecter le principe » laisse croire que la chute libre serait une exception au principe.
- **Correction :** « Un objet en chute libre n'est soumis qu'à son poids, qu'aucune autre force ne compense : ∑F ≠ 0. Il ne peut donc être ni immobile ni en mouvement rectiligne uniforme (section 03 : la réciproque est également vraie). Lâché sans vitesse ou lancé verticalement, il a un mouvement rectiligne vertical non uniforme. Lâché ou lancé vers le bas, sa vitesse augmente. Lancé vers le haut, elle diminue jusqu'au sommet, où elle s'annule, puis augmente à la descente. Dans tous les cas, le poids est la même force, vers le bas, du début à la fin. »

**E21. Exercice 2 (skieur) : l'angle de la pente n'est pas donné**
- **Où :** énoncé l. 296-316 (fig-06), correction l. 341 et 364 (fig-07).
- **Problème :** le corrigé n'est juste qu'avec une pente de 44° (cos α = 500 ÷ 700), angle donné nulle part. Le dessin montre environ 29°, et l'élève de 2nde ne fait pas de projection. Avec 29°, sa résultante ne ressemble pas au corrigé.
- **Correction** (à toi de choisir) :
  - (a) ajouter « La piste fait 44° avec l'horizontale ; la réaction du sol est perpendiculaire à la piste » ;
  - (b) garder environ 30°, poser R ≈ 610 N et refaire le corrigé (résultante d'environ 200 N le long de la pente).
  - Ensuite, retirer les commentaires « À valider » des l. 319-326. Voir aussi A15.

**E22. Le principe d'inertie énoncé sans référentiel**
- **Où :** l. 384, 436 et 510, à rapprocher des l. 171-173 et 405-407.
- **Problème :** le chat est dit « en mouvement dans le référentiel héliocentrique », puis « au repos » d'après le principe. Sans référentiel, la page se contredit. Le terme « système de référence » de la l. 171 se confond avec « système ».
- **Correction :** « Dans le référentiel terrestre (ou héliocentrique pour les astres), si les forces… », aux l. 384, 436 et 510. Ne pas restreindre au seul référentiel terrestre : l'Image 5 applique la contraposée dans le référentiel héliocentrique. l. 407 : « …au repos dans le référentiel terrestre ». l. 171 : « Le repos n'existe que par rapport à un référentiel. »

### Mineures

#### T2-C1

- **E23. Longueur incohérente.** « 0,6 cm » aux l. 912 et 916, contre « 0,60 cm » à la l. 1088 pour le même vecteur. Écrire 0,60 cm. Laisser l'échelle « 1 cm pour 2 m » telle quelle.
- **E24. Mécanique du solide (l. 188).** Elle ne traite pas les déformations. Écrire : « … tenir compte de la forme de l'objet (mécanique du solide), voire de ses déformations. »
- **E25. Typographie.**
  - l. 231 : « s » est en italique alors que c'est un symbole d'unité, à mettre en romain ; écrire « Système international » ; formulation proposée : « L'unité de temps du Système international est la seconde (s) ».
  - « origine des temps » (l. 226) et « origine des dates » (l. 231) alternent : choisir un seul terme.
  - l. 221 : i et j sont « deux vecteurs unitaires qui donnent la direction des axes », pas des axes.
- **E26. Programme (l. 295).** « Trois formes de trajectoire sont au programme » : le BO ne fait pas cette liste. Écrire « On distingue trois formes de trajectoire ; elles donnent leur nom au mouvement : ».
- **E27. Français.**
  - l. 1206 : « Enfermé dans la cabine, aucune expérience… » est une construction fautive ; écrire « Pour un passager enfermé dans la cabine, aucune expérience… ».
  - l. 257 et 266 : « (la Lune, les satellites…), on utilise ».
- **E28. Image 12 et exercice 4 : préciser « vitesse moyenne ».**
  - Légende de l'Image 12 (l. 878) : « Vecteurs vitesse moyenne entre le point 3 et différents points de la trajectoire » (page, fiche l. 850, diaporama l. 948).
  - Question de l'exercice 4 (l. 895) : « Tracer les vecteurs vitesse moyenne… ».
- **E29. Barre oblique parasite.** `<desc>` de l'Image 14 (l. 1112) : « d\\'une », à remplacer par « d'une ». Relancer ensuite `fiche_t2c1.py`, qui copie ce SVG.
- **E30. Norme de la vitesse moyenne.** M_iM_j n'est pas la distance parcourue (sur l'Image 12, la corde est 39 % plus courte que le chemin). Remarque à ajouter sous la l. 889 : « Attention : M_iM_j est la longueur du segment [M_iM_j], pas la distance parcourue le long de la trajectoire. Au collège, la vitesse moyenne était la distance parcourue divisée par la durée. Les deux sont égales pour un mouvement rectiligne sans demi-tour, et se rapprochent quand Δt est petit. »
- **E31. Ouverture (l. 161 et diapo 2).** « en première tu relieras la variation de la vitesse aux forces » : c'est déjà le sujet de T2-C3. Écrire : « Cette année : … puis relier les variations de la vitesse aux forces (principe d'inertie). En première, tu feras ce lien par le calcul, avec le rôle de la masse, et tu y ajouteras l'énergie… »
- **E32. Mémo (l. 1156, 1171 et 1186 ; fiche ; diapo 28).** La règle « distance constante ⇒ uniforme » n'est vraie qu'à intervalles de temps égaux. Ajouter sous le titre : « positions enregistrées à intervalles de temps égaux (chronophotographie) ».
- **E33. TP7, p. 1 (information périmée).** Ariane 6 est dite « en développement ». Écrire : « Ariane 6 a effectué son premier vol le 9 juillet 2024 depuis Kourou » (fait vérifié en ligne). Modifier le Word, puis régénérer le PDF.

#### T2-C2

- **E34. Caractéristiques d'une force (l. 253-258).** La liste n'en donne que trois. Ajouter « sa norme (ou valeur), en newton (N) ».
- **E35. Tableau de g, ligne Mars (l. 770).** Multiple 0,3895, à remplacer par 0,3801 (3,728 ÷ 9,8067).
- **E36. Fausse citation de Newton (l. 538).** Retirer les guillemets : « D'après la loi énoncée par Newton en 1687, deux objets quelconques exercent l'un sur l'autre des forces attractives, à distance : les forces gravitationnelles. »
- **E37. Image 2 et exercice 1.**
  - l. 154 : « (aimant et objet en fer) », car un aimant n'attire ni l'aluminium ni le cuivre.
  - l. 164 : « action électrique (électrostatique), action magnétique, etc. »
- **E38. Exercice 9 (l. 815-821).** L'indice « m lunaire » suggère que la masse dépend du lieu, et la question « même sur Terre ? » n'a pas de réponse rédigée. Écrire : m = P_Lune ÷ g_Lune = 1 500 ÷ 1,625 (fraction en hauteur) ≈ 923 kg. Puis : « La masse est une propriété de l'objet : elle est la même sur Terre ; seul le poids change : P_Terre = 923 × 9,81 ≈ 9,05 × 10³ N. »
- **E39. Notations de la réaction.** Elle est notée N (vase), R (définition, exercices 4 et 11) et R_N (Image 14, exercice 10), et R_N n'est défini nulle part. Unifier sur R. Si tu tiens à R_N, l'annoncer à la l. 837 : « notée R, ou R_N pour réaction normale ». Ajouter à la légende de l'exercice 10 : « à droite non : il manque les frottements, qui retiennent le solide ».
- **E40. Exercice 3 (avion), correction (l. 308-311).** La poussée y est dessinée 1,8 fois plus longue que le poids, sans mention d'échelle. Écrire « Modéliser, sans souci d'échelle, … » ou « longueurs sans échelle » sous le schéma.
- **E41. Tableau des astres (l. 614-625).** Les zéros de fin (5,9800…) affichent 5 chiffres significatifs fictifs. Tout écrire avec 3 chiffres significatifs, en gardant 5,98 pour la Terre : le résultat de l'exercice 6 ne change pas.
- **E42. Image 8 (l. 474-475).** Les liaisons sont à flèche simple, alors que l'Image 4 pose la convention de la double flèche. Ajouter `marker-start` aux deux liaisons et corriger le `desc` de la l. 453. Ou bien définir la flèche simple dans la légende.
- **E43. Français.**
  - « l'une d'elles » (l. 388) ;
  - virgule au lieu du point-virgule (l. 482) ;
  - « traction, etc. » et « magnétisme, etc. » (l. 163-164) ;
  - « norme » au lieu de « grandeur » (l. 337) ;
  - « d Terre–Lune » partout (l. 629) ;
  - harmoniser « Trainée » et « traînée » (graphie admise, pas une faute).
- **E44. Vocabulaire hors programme.** « accélération de pesanteur » et m·s⁻² (l. 683, 713, 762 et 787) relèvent de la terminale. Écrire « intensité de la pesanteur g (N·kg⁻¹) ».
- **E45. Image 7 : pomme de 5 N (soit 510 g).** Peu réaliste, sans être faux. Option : F = 2 N avec l'échelle 1 cm ↔ 0,4 N ; changer aussi l'Image 12. Faible priorité.

#### T2-C3

- **E46. Exercice 2 : la résultante n'est pas donnée en clair.** Les 340 N ne figurent que dans le `<desc>`, invisible. Le `<title>` de la l. 333 parle de « 30 unités ».
  - l. 328 : « Échelle choisie ici : 1 cm ↔ 100 N (P : 7 cm ; R : 5 cm ; fA : 1 cm ; fS : 0,5 cm). »
  - Après la figure : « La résultante est parallèle à la pente, vers le bas ; elle mesure 3,4 cm, soit ∑F ≈ 3,4 × 10² N. »
  - Titre : « … (segment d'échelle : 100 N) ».
  - Si E21 (b) est retenu, adapter ces valeurs.
- **E47. Image 2 (l. 193) : bobsleigh et camion.** La phrase suggère un seuil de force. Écrire : « Il est plus difficile de mettre un camion en mouvement qu'un bobsleigh : pour lui donner la même vitesse dans le même temps, il faut pousser beaucoup plus fort, car sa masse est bien plus grande. Ce n'est pas qu'une affaire de frottements : sans eux, la moindre poussée mettrait le camion en mouvement, mais sa vitesse augmenterait très lentement. »
- **E48. Vidéo 1 (l. 621).** La légende dit « une balle », alors que le texte alternatif et l'image montrent une boule de bowling ; « impactant » est un calque de l'anglais. Écrire « … une boule de bowling et une plume, lâchées ensemble, ont à chaque instant la même vitesse et touchent le sol au même moment ».
- **E49. « Plus il est dit inerte » (l. 185).** Le mot se confond avec « immobile ». Écrire « Plus la masse d'un système est grande, plus son inertie est grande : il est d'autant plus difficile de le mettre en mouvement ou de modifier son mouvement. »
- **E50. Images.**
  - Image 3 (fusée, l. 211) : le point d'application porte la lettre « P », comme le poids. Le renommer G (retouche ou SVG superposé), et récupérer si possible une version plus nette.
  - Image 6 (chute libre, l. 611) : écarts incohérents, et les deux premières billes se chevauchent. Elle ne sert qu'au qualitatif : ne pas l'exploiter en mesure.
- **E51. Variation du vecteur vitesse : la capacité exigible n'est pas formulée dans ses mots.** Le fond est là (l. 510 et 609, T2-C1 l. 1100). Ajouter après la l. 510 : « Autrement dit : si le vecteur vitesse d'un système varie entre deux instants voisins (en norme, en direction ou les deux), les forces qui s'exercent sur lui ne se compensent pas ; et si elles ne se compensent pas, son vecteur vitesse varie. » Proposition à valider.

---

## À trancher par Loïc

1. **Le cadre 🚧 « DS — à choisir chaque année par Loïc ».** Il figure en T2-C2 (l. 1093-1097) et en T2-C3 (l. 652-656), et aussi en T1-C5, T1-C6, T1-C7 et T3-C2. Il est visible par les élèves, et son texte s'adresse à l'enseignant : contraire à ta règle du 13/11. Mais `_modeles/CONSIGNES-V1-integrale-PC.md` l'autorise expressément (l. 141 et l. 240). C'est le seul verdict « incertain » (T2C3-EX-09). **Question :** quelle règle l'emporte ?
   - Si c'est celle du 13/11 : remplacer le cadre par un commentaire HTML dans les 6 chapitres (ou par une ligne neutre, sans 🚧 ni « Loïc »), et mettre à jour CONSIGNES-V1 dans la même livraison.
   - Il n'y a pas de mode enseignant dans les pages de PC : « masquer côté élève » est impossible.
2. **Pourquoi g varie (légende de l'Image 13, T2-C2, l. 787).** Deux vérificateurs ont confirmé qu'il fallait citer la rotation de la Terre, qui fait environ deux tiers de l'écart pôle-équateur. Un troisième a réfuté : le modèle de 2nde (poids ≈ force gravitationnelle) ne contient pas la rotation. **Question :** nommer la rotation, ou rester neutre ? Formulation neutre et exacte : « g varie aussi selon la latitude ». Dans tous les cas, la valeur 9,73 est à corriger (E8).

---

## Améliorations proposées

### Pour tout le thème

- **A1. Un code couleur unique par type de vecteur.** Position, déplacement, vitesse, puis P, R, T, force gravitationnelle et ∑F. Aujourd'hui, une même couleur sert à une position et à une vitesse (T2-C1), et le poids est rouge, orange ou vert selon la figure (T2-C2). En T2-C3, une même force change de couleur entre l'énoncé et la correction. C'est le moment de le fixer : la fiche et le diaporama de T2-C2 et T2-C3 n'existent pas encore. *Source : eduscol (« un code couleur systématique pour chaque type de vecteur ») ; signalisation, Mayer 2020.*
- **A2. Un encadré « Je me rappelle » en tête de chaque chapitre**, avec 3 questions à réponse masquée sur le chapitre précédent ou le collège. Ajouter aussi, en dernière étape, une banque de 4 questions mélangées, et transformer « Pour le DS, je sais » en « réponds de mémoire, puis vérifie ». Reformuler aussi l'item ds1 de T2-C3 (« Comprendre », non observable). *Source : effet de récupération, Roediger & Karpicke 2006 ; Yang et al. 2021.*

### T2-C1

- **A3. Une propriété sur le MRU** : le vecteur vitesse est constant (direction, sens et norme). Ajouter une phrase de réfutation sous l'Image 14 : « dans un virage à vitesse constante, le vecteur vitesse varie ». Tout T2-C3 s'appuie sur cette idée. *Programme : « Caractériser un mouvement rectiligne uniforme ou non » ; eduscol, conceptions initiales en mécanique.*
- **A4. Un encart « Méthode — tracer un vecteur vitesse »** avant l'exercice 4, déroulé sur v_{1→2} de la moto en 5 étapes. L'exercice 4 devient l'application guidée, l'exercice 5 l'application autonome. Le TP8 contient déjà un encadré de méthode à reprendre. *Source : exemple résolu et estompage, Sweller et al. 2019 ; Renkl & Atkinson 2003.*
- **A5. Faire prédire avant l'exemple du train** (l. 1196) : « Où la balle touche-t-elle le plancher ? Dessine les deux trajectoires. » Mettre la réponse dans un `<details>`, ajouter la phrase « il n'y a pas de mouvement vrai » et un mini-exercice « par rapport à… ». *Sources : Crouch et al. 2004 ; Pégase https://pegase.ens-lyon.fr/enseigner/mouvement-et-interactions ; eduscol https://eduscol.education.gouv.fr/sites/default/files/document/ra19lyceegt2-1-tphychiconceptions-initiales-mecanique1192199pdf-82458.pdf*
- **A6. Un exercice 6 « Nommer le mouvement »** : quatre relevés à classer (MRU, rectiligne accéléré, circulaire uniforme, curviligne ralenti), plus deux items sur les échelles. *Source : pratique entrelacée, Samani & Pan 2021.*
- **A7. Une conclusion à l'exercice 5** : « mouvement rectiligne ralenti (non uniforme) ». Effort minime.
- **A8. Les coordonnées d'un vecteur** (x_j − x_i ; y_j − y_i), à introduire dans le cours : le TP7 les évalue sans qu'elles aient été présentées. *Programme : « Utiliser des grandeurs algébriques ».*
- **A9. Une échelle des vitesses plus grande** (1 cm pour 2 m·s⁻¹) : à 1 cm pour 10 m·s⁻¹, les flèches de 5 à 8 mm ne laissent pas voir la variation de vitesse. Il faut alors mettre à jour la page, la fiche, le diaporama et les corrections.

### T2-C2

- **A10. Exercice « Je prévois : la pomme attire-t-elle la Terre ? »** juste après l'Image 7, avec une correction qui nomme la conception « le plus massif attire plus fort ». *Sources : Hestenes et al. 1992 (FCI) ; Crouch et al. 2004 ; PhET https://phet.colorado.edu/fr/simulations/gravity-force-lab-basics*
- **A11. Estomper les exercices 6 à 9**, qui ont aujourd'hui tous la même correction complète : l'exercice 6 reste complet, l'exercice 7 ne donne que les titres d'étapes, l'exercice 8 rien. *Source : Renkl & Atkinson 2003.*
- **A12. Compléter E17.** Supprimer « principe d'action/réaction » à la l. 444 et ajouter : « Les deux forces existent en même temps, que les systèmes soient immobiles ou en mouvement, et quelles que soient leurs masses. » *Sources : eduscol 2019 ; Brown 1989.*
- **A13. Relier la notation X/Y aux noms usuels** : P→ = F→Terre/objet, R→ = F→support/objet, T→ = F→fil/objet. Étiqueter les flèches de l'exercice 3.
- **A14. Exercice 9 bis sur l'ISS** : g ≈ 8,7 N·kg⁻¹ à 400 km, soit 89 % de la valeur au sol, pour réfuter « pas de gravité dans l'espace ». *Source : Galili 2001.*

### T2-C3

- **A15. Exercice 2 : une question 3 qui fait jouer le principe** : « Le skieur peut-il descendre à vitesse constante ? » (non : ∑F ≠ 0). À faire en même temps que E21.
- **A16. L'Image 4 suivie de l'exercice 3 n'en est pas un.** La légende donne la réponse six lignes avant la question. En faire un exemple résolu en 5 étapes, et remplacer l'exercice 3 par un MRU à forces compensées (palet sur la glace, voiture à vitesse constante), précédé de la conception « à vitesse constante, il faut une force ». *Sources : estompage ; PhET https://phet.colorado.edu/fr/simulations/forces-and-motion-basics (faire prédire avant de manipuler).*
- **A17. Vidéo de la plume et de la boule : faire prédire d'abord**, puis montrer l'animation dans un `<details>` dont la légende nomme la conception « le plus lourd tombe plus vite ». *Sources : Crouch et al. 2004 ; Brault Foisy et al. 2015.*
- **A18. Placer l'exercice 4 après la section 03.** Il utilise « ∑F ≠ 0 ⇒ pas de repos », énoncé seulement en 03. Ajouter un tableau récapitulatif des 4 énoncés (« ce que je sais → ce que j'en déduis → nom de l'énoncé »).
- **A19. Nommer les forces par leur auteur** (« exercée par X sur Y ») et écrire « somme des forces (ou résultante) … exercées sur le système par les objets extérieurs » (l. 206). Option, si tu le souhaites : un exercice qui fait tracer deux vecteurs vitesse sur une chronophotographie de chute **refaite en SVG** à partir de positions calculées, pas sur l'Image 6.

---

## Écartés (réfutés par la contre-vérification)

- T2C1-EX-04 et T2C1-FIG-02 : les vecteurs de l'Image 14 tangents au cercle sont justes (vitesse instantanée exacte). Rien à changer une fois E2 corrigé.
- T2C1-13 : « curviligne » au sens de « courbe ni droite ni cercle » est la convention des manuels de 2nde.
- T2C2-EX-10 : « proportionnelles à leurs masses » est une formulation usuelle et juste.
- C2-FIG-10 : ne nommer que l'aplatissement est une simplification admise en 2nde (voir « À trancher », point 2).
- C2-SYS-01 : la modélisation de l'action d'un système extérieur est bien travaillée. Il manque seulement le contour du système, ce qui relève de la suggestion.
- C2-PROG-04 : le plan incliné de l'Image 14 et de l'exercice 10 est physiquement juste, et les frottements y sont signalés.
- T2C3-PP-04 : le lien entre variation de la vitesse et forces est présent, et la construction du vecteur vitesse est vue en T2-C1. Ce n'est pas une non-conformité (voir E51 et A19).

---

## Limites de l'audit

- **Recherche en ligne partielle.** Seuls quelques faits ont été vérifiés sur internet : le vol inaugural d'Ariane 6, le lien de la fiche eduscol 4, l'existence du document GRIESP (qui date de 2018, pas de 2019). Les références de sciences cognitives et les URL des améliorations viennent des connaissances des agents ; elles n'ont pas été rouvertes. Le BO a été vérifié sur le texte local (spe634), mais l'agent « exactitude » de T2-C1 citait le programme de mémoire.
- **À vérifier avant d'écrire :** la donnée Ariane 5 suggérée en option (dernier vol le 5/07/2023, 117 lancements) n'a pas été vérifiée.
- **Supports non examinés :**
  - contenu des quiz Diapason (en base), des vidéos YouTube, du Kahoot, de l'animation ostralo et de GeoGebra ;
  - exercices du manuel cités dans les listes « Pour le DS » ;
  - DS5, consulté seulement pour E7 ;
  - TP liés à T2-C2 et T2-C3 ;
  - plusieurs images sources de T2-C2 (tennis, aimant, Jupiter–Io, avion, fusée) ;
  - licences des images.
- **Fiche et diaporama.** Pour T2-C1, seul l'agent « pédagogie » les a lus ; la concordance avec la page est bonne. Pour T2-C2 et T2-C3, ils n'existent pas, donc l'ordre des figures n'a pas pu être contrôlé.
- **Rendu.** Les captures ont été faites sur ordinateur. Rien n'a été vérifié sur iPad. Un bandeau fixe masquait le bas de certaines captures ; les agents ont complété avec le HTML.
- **Hors périmètre, mais repéré.** Des mentions « à valider » visibles existent aussi en T3-C4 (5 occurrences), et le cadre DS figure dans 6 chapitres. Ces autres chapitres n'ont pas été audités.
- **Aucun agent n'a échoué.**
