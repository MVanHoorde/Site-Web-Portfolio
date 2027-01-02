/* ============================================================
 *  ppp-minis.js — les questions des leçons de « Python pas à pas »
 *  ------------------------------------------------------------
 *  Entre l'exemple et l'exercice de chaque leçon, deux à quatre petites
 *  questions, validées une par une : la suivante n'apparaît que quand la
 *  précédente est juste. Jamais noté ; le professeur voit ce qui est fait
 *  (encadré « Entraînement Python » de sa page), pour son commentaire.
 *
 *  PPP_MINIS.l4 = { titre, questions: [ … ] }, une question étant :
 *    { q, code, choix: [3 réponses], bonne: 0|1|2, oui, non }
 *    { q, code, attendu: ['5.0', '5'], oui, non }   à écrire
 *  code : lignes de programme montrées. oui / non : la phrase qui suit la
 *  réponse ; « non » dit où regarder, sans donner la réponse. Ne rien
 *  demander qui ne soit expliqué plus haut dans la leçon, ou avant.
 *  Une réponse écrite est comparée sans les espaces, ni la différence
 *  entre ' et ", ni les parenthèses d'un point.
 *
 *  Chargé par la page des élèves (après ppp-checks.js) et par celle du
 *  professeur. État : pc-tp-python → py.l4.minis = [{ ok, n }] (n essais).
 * ============================================================ */
(function (global) {
  'use strict';
  var M = global.PPP_MINIS = {
    l1: { titre: 'Donner un ordre à Python', questions: [
      { q: 'Écris ce qui s\'affiche.', code: 'print(6 * 7)', attendu: ['42'], oui: 'Sans guillemets, Python fait le calcul, puis affiche le résultat.', non: 'Il n\'y a pas de guillemets : Python fait le calcul avant d\'afficher.' },
      { q: 'Quelle ligne affiche l\'opération 6 * 7 sans la calculer ?', choix: ['print(6 * 7)', 'print(42)', 'print(\'6 * 7\')'], bonne: 2, oui: 'Entre guillemets, c\'est un texte : Python le recopie sans le lire.', non: 'Python recopie sans calculer ce qui est un texte. Comment écrit-on un texte ?' },
      { q: 'Écris la ligne qui affiche le mot Fusée.', attendu: ['print(\'Fusée\')', 'print(\'fusée\')', 'print(\'Fusee\')', 'print(\'fusee\')'], oui: 'L\'ordre, les parenthèses, les guillemets : tout y est.', non: 'Il faut trois choses : l\'ordre « affiche », des parenthèses, et des guillemets autour du texte.' }
    ] },
    l2: { titre: 'Ranger une valeur dans une variable', questions: [
      { q: 'Écris la ligne qui range 12 dans la variable masse.', attendu: ['masse=12'], oui: 'Le nom d\'abord, la valeur ensuite.', non: 'Le nom de la variable, le signe « reçoit », puis la valeur.' },
      { q: 'Écris le nombre 2,4 comme Python l\'attend.', attendu: ['2.4'], oui: 'En Python, la virgule sépare deux valeurs. Le nombre prend un point.', non: 'En Python, un nombre à virgule ne s\'écrit pas avec une virgule.' },
      { q: 'Qu\'est-ce qui s\'affiche ?', code: 'masse = 12\nprint(\'masse\')', choix: ['12', 'masse', 'masse = 12'], bonne: 1, oui: 'Avec des guillemets, c\'est le mot qui s\'affiche, pas la valeur de la variable.', non: 'Regarde bien ce qui entoure le mot, dans les parenthèses de print.' }
    ] },
    l3: { titre: 'Arrondir un résultat', questions: [
      { q: 'Écris ce qui s\'affiche.', code: 'print(round(3.14159, 2))', attendu: ['3.14', '3,14'], oui: 'Le 2 demande 2 chiffres après la virgule.', non: 'Le deuxième nombre dit combien de chiffres on garde après la virgule.' },
      { q: 'Écris ce qui s\'affiche.', code: 'print(round(12.68, 1))', attendu: ['12.7', '12,7'], oui: 'round arrondit au plus proche : 12,68 est plus près de 12,7 que de 12,6.', non: 'round garde 1 chiffre après la virgule, et arrondit au plus proche.' },
      { q: 'Quelle ligne affiche 5 ÷ 3, arrondi à 2 chiffres après la virgule ?', choix: ['print(round(5 / 3, 2))', 'print(round(5 / 3), 2)', 'print(5 / 3, round(2))'], bonne: 0, oui: 'Le calcul et le nombre de chiffres sont tous les deux dans les parenthèses de round.', non: 'round a besoin des deux : le calcul, et le nombre de chiffres, dans ses propres parenthèses.' }
    ] },
    l4: { titre: 'Faire une liste', questions: [
      { q: 'Écris ce qui s\'affiche.', code: 'masse = [2.5, 4, 6.1, 8]\nprint(masse[0])', attendu: ['2.5', '2,5'], oui: 'L\'indice 0 est celui de la première valeur.', non: 'Python compte à partir de 0.' },
      { q: 'Avec cette liste, écris l\'indice de la valeur 8.', code: 'masse = [2.5, 4, 6.1, 8]', attendu: ['3', 'masse[3]'], oui: 'On compte à partir de 0 : la dernière valeur a l\'indice 3.', non: 'Compte les valeurs en commençant à 0 : 2.5 a l\'indice 0, 4 a l\'indice 1…' },
      { q: 'Écris ce qui s\'affiche.', code: 'masse = [2.5, 4, 6.1, 8]\nprint(len(masse))', attendu: ['4'], oui: 'len compte les valeurs : il y en a 4, même si le dernier indice est 3.', non: 'len ne donne pas un indice : il compte les valeurs.' },
      { q: 'Quelle ligne range 0, puis 1,5, puis 3 dans la liste x ?', choix: ['x = [0, 1,5, 3]', 'x = [0, 1.5, 3]', 'x = [0 ; 1,5 ; 3]'], bonne: 1, oui: 'Un point dans le nombre, une virgule entre deux valeurs.', non: 'Dans une liste, à quoi sert la virgule ? Et comment s\'écrit un nombre à virgule ?' }
    ] },
    l5: { titre: 'Placer des points sur un graphique', questions: [
      { q: 'Écris les coordonnées du deuxième point, sous la forme (x ; z).', code: 'x = [0, 2, 4]\nz = [1, 3, 4]', attendu: ['2;3', '2,3'], oui: 'La deuxième valeur de x, avec la deuxième valeur de z.', non: 'Un point prend une valeur dans chaque liste, à la même place.' },
      { q: 'Quelle ligne affiche le graphique à l\'écran ?', choix: ['plt.plot(x, z, \'b+\')', 'import matplotlib.pyplot as plt', 'plt.show()'], bonne: 2, oui: 'plt.plot prépare les points, plt.show() montre la figure.', non: 'Une ligne charge les outils, une autre place les points. Laquelle montre la figure ?' },
      { q: 'La liste x a 4 valeurs, la liste z en a 3. Que répond Python à plt.plot(x, z, \'b+\') ?', choix: ['Une erreur : il ne trace rien.', 'Il trace seulement 3 points.', 'Il place le 4e point en bas.'], bonne: 0, oui: 'Chaque abscisse doit avoir son ordonnée : il faut autant de valeurs dans les deux listes.', non: 'Python ne devine jamais une valeur qui manque, et n\'en supprime pas non plus.' }
    ] },
    l6: { titre: 'Choisir l\'apparence', questions: [
      { q: 'Que dessine le code \'g+\' ?', choix: ['des ronds gris', 'des croix vertes', 'un trait vert plein'], bonne: 1, oui: 'g pour vert (green), + pour la forme en croix.', non: 'Cherche g dans la colonne des couleurs, puis + dans celle des points.' },
      { q: 'Écris le code qui donne des ronds bleus reliés par un trait plein.', attendu: ['bo-', 'b-o', 'ob-', 'o-b', '-bo', '-ob'], oui: 'Une couleur, une forme, un trait.', non: 'Il faut trois signes : la couleur, la forme du point, et le trait.' }
    ] },
    l7: { titre: 'Nommer les axes', questions: [
      { q: 'Quelle ligne nomme l\'axe vertical ?', choix: ['plt.ylabel(\'z (m)\')', 'plt.xlabel(\'z (m)\')', 'plt.show(\'z (m)\')'], bonne: 0, oui: 'ylabel, c\'est toujours l\'axe vertical, même si on l\'appelle z.', non: 'Pour Python, l\'axe horizontal est x et l\'axe vertical est y, quel que soit le nom écrit.' },
      { q: 'Où écrit-on ces lignes ?', choix: ['tout en haut, avant import', 'après plt.show()', 'avant plt.show()'], bonne: 2, oui: 'Une fois la figure montrée, il est trop tard pour la compléter.', non: 'Python lit de haut en bas. À quel moment la figure est-elle montrée ?' }
    ] },
    l8: { titre: 'Ajouter un point', questions: [
      { q: 'Où ce point est-il placé ?', code: 'plt.plot(2, 5, \'go\')', choix: ['abscisse 5, ordonnée 2', 'abscisse 2, ordonnée 5', 'deux points : 2 et 5'], bonne: 1, oui: 'Toujours l\'abscisse d\'abord, l\'ordonnée ensuite.', non: 'C\'est le même ordre que pour les listes.' },
      { q: 'Écris la ligne qui place un rond rouge au point (4 ; 1).', attendu: ['plt.plot(4,1,\'ro\')', 'plt.plot(4,1,\'or\')', 'plt.plot([4],[1],\'ro\')'], oui: 'Un seul point : deux nombres, puis le petit code.', non: 'Sers-toi de la ligne de la question précédente : change les deux nombres et le petit code.' }
    ] },
    l9: { titre: 'Dessiner une flèche', questions: [
      { q: 'Écris les coordonnées du point de départ de cette flèche, sous la forme (x ; z).', code: 'plt.quiver(1, 0, 3, 3, angles=\'xy\', scale_units=\'xy\', scale=1)', attendu: ['1;0', '1,0'], oui: 'Les deux premiers nombres sont le point de départ.', non: 'Les quatre nombres vont par deux : d\'abord le point de départ, puis le vecteur.' },
      { q: 'Écris les coordonnées de son point d\'arrivée.', code: 'plt.quiver(1, 0, 3, 3, angles=\'xy\', scale_units=\'xy\', scale=1)', attendu: ['4;3', '4,3'], oui: 'Départ plus vecteur : 1 + 3 = 4, et 0 + 3 = 3.', non: 'Le troisième et le quatrième nombre ne sont pas l\'arrivée : ils disent de combien la flèche avance et monte, depuis le départ.' }
    ] },
    l10: { titre: 'Lire un message d\'erreur', questions: [
      { q: 'Quelle erreur Python annonce-t-il ?', code: 'distance = 5\nprint(distence)', choix: ['ValueError', 'SyntaxError', 'NameError'], bonne: 2, oui: 'Le nom distence n\'a jamais été créé : il y a une faute de frappe.', non: 'Les parenthèses sont bonnes, et il n\'y a pas de liste. Relis les deux noms.' },
      { q: 'Python annonce SyntaxError sur cette ligne. Que manque-t-il ?', code: 'print(\'Départ\'', choix: ['une parenthèse', 'un guillemet', 'une virgule'], bonne: 0, oui: 'Une parenthèse ouverte doit être refermée.', non: 'Compte ce qui s\'ouvre, puis ce qui se ferme.' },
      { q: 'Quelle erreur Python annonce-t-il à la dernière ligne ?', code: 'x = [0, 1, 2]\nz = [4, 5]\nplt.plot(x, z, \'b+\')', choix: ['SyntaxError', 'ValueError', 'NameError'], bonne: 1, oui: 'Les deux listes n\'ont pas le même nombre de valeurs.', non: 'Tout est bien écrit, et les noms existent. Compte les valeurs.' }
    ] },
    l11: { titre: 'Mettre au carré, prendre la racine carrée', questions: [
      { q: 'Écris ce qui s\'affiche.', code: 'print(4**2)', attendu: ['16'], oui: '4 au carré, c\'est 4 × 4.', non: '**2 met au carré. Ce n\'est pas une multiplication par 2.' },
      { q: 'Écris ce qui s\'affiche.', code: 'from math import sqrt\nprint(sqrt(25))', attendu: ['5.0', '5', '5,0'], oui: 'Python écrit 5.0 : sqrt donne toujours un nombre à virgule.', non: 'Cherche le nombre qui, multiplié par lui-même, donne 25.' },
      { q: 'Un vecteur a pour coordonnées 5 et 12. Quelle ligne donne sa norme ?', choix: ['sqrt(5 + 12)', 'sqrt(5**2 + 12**2)', '5**2 + 12**2'], bonne: 1, oui: 'Les deux carrés, leur somme, puis la racine carrée : la norme vaut 13.', non: 'Pense au théorème de Pythagore : il y a deux carrés, et une racine carrée.' }
    ] }
  };

  function simple(t) {
    return String(t == null ? '' : t).replace(/[\s\u00a0\u202f]/g, '').replace(/[\u2018\u2019\u00ab\u00bb\u201c\u201d"`]/g, '\'');
  }
  /* (2 ; 3) et 2;3 sont la même réponse ; 'bo-' et bo- aussi. Mais '2.4' n'est
     pas 2.4, et [2.4] non plus : on n'enlève que ce qui ne change pas le sens. */
  function nu(t, a) { return /;/.test(a) || /^\d,\d$/.test(a) ? simple(t).replace(/^\(|\)$/g, '') : /^[a-z+\-]+$/.test(a) ? simple(t).replace(/^'|'$/g, '') : simple(t); }
  global.PPP_MINI_JUSTE = function (x, rep) {
    if (x.choix) return rep === x.bonne;
    return x.attendu.some(function (a) { return simple(a) === nu(rep, a); });
  };

  /* Ce qu'un élève a travaillé, leçon par leçon. py : l'état « py » de
     pc-tp-python. Sert aux deux pages. */
  global.PPP_ENTRAINEMENT = function (py) {
    py = py || {};
    return Object.keys(M).map(function (k, i) {
      var e = py[k] || {}, r = Array.isArray(e.minis) ? e.minis : [], att = global.PPP_CHECKS.lecons[k].attendus, oks = e.oks || {};
      var faits = M[k].questions.filter(function (q, j) { return r[j] && r[j].ok; }).length, exo = !!e.reussi || att.every(function (a) { return oks[a[0]]; });
      return { code: k, n: i + 1, titre: M[k].titre, faits: faits, total: M[k].questions.length, exo: exo,
        essais: r.reduce(function (s, x) { return s + ((x && x.n) || 0); }, 0), finie: exo && faits === M[k].questions.length, commencee: r.some(function (x) { return x && (x.ok || x.n > 0); }) || Object.keys(oks).length > 0 };
    });
  };
})(window);
