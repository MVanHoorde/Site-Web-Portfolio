/* ============================================================
 *  ppp-checks.js — ce que chaque programme doit faire
 *  ------------------------------------------------------------
 *  Pour chaque atelier et chaque leçon :
 *    depart    le programme fourni
 *    attendus  [code, phrase, tâche] : la liste montrée à l'élève, rangée
 *              sous le numéro de la tâche (ppp-bareme.js)
 *    check     du Python, exécuté après le programme de l'élève, dans
 *              ses variables. ok('code') valide une ligne ; indice('…')
 *              affiche UNE aide (la première appelée). Un indice dit où
 *              chercher, jamais la réponse : ce fichier est public.
 *              «q6» y devient « Tâche 13 », d'après ppp-bareme.js.
 *  Noms en _ dans les checks : ne pas écraser ceux de l'élève.
 * ============================================================ */
(function (global) {
  'use strict';
  var F = global.PPP_FUSEE, C = global.PPP_CANON, I30 = F.t.indexOf(30);      /* I30 : la position visée */
  function py(l) { return '[' + l.join(', ') + ']'; }

  /* Outils communs aux checks. _pts : tous les points tracés avec
     plt.plot, un tuple (x, z, couleur, marque, trait) par ligne. */
  var OUTILS = [
    'import re as _re',
    'def _num(_v):',
    '    try:',
    '        return float(_v)',
    '    except Exception:',
    '        return None',
    'def _pareil(_a, _b, _tol=0.0006):',
    '    try:',
    '        _a = [float(_v) for _v in _a]',
    '    except Exception:',
    '        return False',
    '    return len(_a) == len(_b) and all(abs(_u - _v) <= _tol for _u, _v in zip(_a, _b))',
    'def _nombres(_t):',
    '    return [float(_n) for _n in _re.findall(r"-?\\d+(?:\\.\\d+)?(?:e-?\\d+)?", _t)]',
    'def _affiche(_v, _tol):',
    '    return any(abs(_n - _v) <= _tol for _n in _nombres(_sortie))',
    '_axe = _figure.axes[0] if _figure is not None and _figure.axes else None',
    '_lignes = []',
    '_fleches = []',
    'if _axe is not None:',
    '    from matplotlib.colors import to_hex as _hex',
    '    for _l in _axe.get_lines():',
    '        _lignes.append((list(_l.get_xdata()), list(_l.get_ydata()), _hex(_l.get_color()), _l.get_marker(), _l.get_linestyle()))',
    '    for _q in _axe.collections:',
    '        if type(_q).__name__ == "Quiver":',
    '            _ech = _num(_q.scale)',
    '            _bon = _q.angles == "xy" and _q.scale_units == "xy" and _ech is not None',
    '            for _i in range(len(_q.X)):',
    '                _fleches.append((float(_q.X[_i]), float(_q.Y[_i]), float(_q.U[_i]), float(_q.V[_i]), _ech, _bon))',
    'def _a_marque(_l):',
    '    return _l[3] not in ("None", None, "", " ")',
    'def _a_trait(_l):',
    '    return _l[4] not in ("None", None, "", " ")',
    /* les contrôles lisent la dernière figure : si le tracé des positions n'y est
       pas, c'est qu'une ligne a été écrite après plt.show() */
    '_avec = any(len(_l[0]) > 1 for _l in _lignes)',
    '_apres = (_lignes or _fleches) and not _avec',
    '_msg_apres = "Une ligne de tracé est placée après plt.show() : remonte-la. plt.show() reste la dernière ligne du programme."',
    '_propre = _re.sub(r"#.*", "", _code)',
    '_sert = _re.search(r"\\bsqrt\\s*\\(", _propre) is not None',
    ''
  ].join('\n');

  var CHECKS = global.PPP_CHECKS = {};

  /* ---------- TP6 : un seul programme, complété pas à pas ---------- */
  CHECKS.tp6 = {
    nom: 'Programme de la fusée',
    depart: [
      'import matplotlib.pyplot as plt',
      '',
      '# définition des deux listes de coordonnées',
      '',
      '',
      '# tracé de la trajectoire',
      'plt.plot(x, z, \'b+\')',
      'plt.xlabel(\'position x (km)\')',
      'plt.ylabel(\'position z (km)\')',
      '',
      'plt.show()'
    ].join('\n'),
    attendus: [
      ['lx', 'Une liste x de 8 valeurs', 'q5'],
      ['lz', 'Une liste z de 8 valeurs', 'q5'],
      ['val', 'Les valeurs sont celles du tableau 1', 'q5'],
      ['pts', 'La trajectoire est tracée, un point par position', 'q5'],
      ['axes', 'Les deux axes ont un nom et une unité', 'q5'],
      ['relie', 'Les croix bleues sont reliées par un trait', 'q6'],
      ['rouge', 'La position réelle à 20 s est un point rouge', 'q7'],
      ['vecteur', 'Le vecteur déplacement part et arrive au bon endroit', 'q8'],
      ['print', 'Les coordonnées du vecteur sont affichées, arrondies', 'q9']
    ],
    check: OUTILS + [
      '_tx = ' + py(F.x), '_tz = ' + py(F.z),
      '_rx, _rz = ' + F.reel20.x + ', ' + F.reel20.z,
      '_vx, _vz = ' + (F.x[I30] - F.reel20.x).toFixed(3) + ', ' + (F.z[I30] - F.reel20.z).toFixed(3),
      '_x = globals().get("x"); _z = globals().get("z")',
      '_lx = isinstance(_x, (list, tuple)); _lz = isinstance(_z, (list, tuple))',
      'if _lx and len(_x) == 8: ok("lx")',
      'elif _lx: indice("Ta liste x contient " + str(len(_x)) + " valeurs. Il en faut 8, une par colonne du tableau 1.")',
      'if _lz and len(_z) == 8: ok("lz")',
      'elif _lz: indice("Ta liste z contient " + str(len(_z)) + " valeurs. Il en faut 8, une par colonne du tableau 1.")',
      'if _lx and _lz and len(_x) == 8 and len(_z) == 8:',
      '    _faux = [(_n, _i) for _n, _l, _t in (("x", _x, _tx), ("z", _z, _tz)) for _i in range(8) if _num(_l[_i]) is None or abs(_num(_l[_i]) - _t[_i]) > 0.0006]',
      '    if not _faux: ok("val")',
      '    elif _pareil(_x, _tz) and _pareil(_z, _tx): indice("Tes deux listes sont échangées : x et z ne sont pas à leur place.")',
      '    else: indice("Dans la liste " + _faux[0][0] + ", vérifie la valeur numéro " + str(_faux[0][1] + 1) + " du tableau 1.")',
      'if _lx and _lz and _apres: indice(_msg_apres)',
      '_traj = [_l for _l in _lignes if len(_l[0]) == 8 and _lx and _lz and _pareil(_l[0], [_num(_v) or 0 for _v in _x]) and _pareil(_l[1], [_num(_v) or 0 for _v in _z])]',
      '_croix = [_l for _l in _traj if _a_marque(_l)]',
      'if _croix: ok("pts")',
      'elif _axe is None: indice("Aucun graphique affiché : la ligne plt.show() est-elle toujours à la fin ?")',
      'elif _traj: indice("Les points ont disparu : il manque la forme du point dans le petit code entre guillemets.")',
      'elif _lx and _lz: indice("La trajectoire n\'est pas tracée : plt.plot attend la liste x, puis la liste z.")',
      'if _axe is not None:',
      '    _nx, _nz = _axe.get_xlabel(), _axe.get_ylabel()',
      '    if "km" in _nx and "km" in _nz: ok("axes")',
      '    else: indice("Un axe a perdu son nom ou son unité : regarde plt.xlabel et plt.ylabel, placés avant plt.show().")',
      '_bleu = "#0000ff"',
      'if any(_l[4] == "-" and _l[3] == "+" and _l[2] == _bleu for _l in _traj): ok("relie")',
      'elif any(_a_trait(_l) and _l[4] != "-" for _l in _traj): indice("«q6» : les points sont reliés, mais pas par un trait plein. Cherche son signe dans le tableau.")',
      'elif any(_a_trait(_l) for _l in _traj): indice("«q6» : les points sont reliés. Garde aussi les croix bleues, dans le même petit code.")',
      'elif _croix: indice("«q6» : pour relier les points, ajoute au petit code \'b+\' le signe du trait plein.")',
      '_seuls = [_l for _l in _lignes if len(_l[0]) == 1]',
      '_place = [_l for _l in _seuls if abs(float(_l[0][0]) - _rx) < 0.0006 and abs(float(_l[1][0]) - _rz) < 0.0006]',
      '_rouges = [_l for _l in _place if _l[2] in ("#ff0000", "#d62728") and _a_marque(_l)]',
      'if _rouges and _avec: ok("rouge")',
      'elif _place: indice("«q7» : le point est au bon endroit. Vérifie sa couleur et sa forme dans le petit code.")',
      'elif _seuls: indice("«q7» : ton point est tracé, mais pas aux coordonnées de la position réelle à 20 s. Relis l\'énoncé : x d\'abord, z ensuite.")',
      'elif any(_l[2] == _bleu and _a_trait(_l) for _l in _traj): indice("«q7» : ajoute maintenant le point rouge, avec un deuxième plt.plot, avant plt.show().")',
      '_ok8 = False',
      'for _f in _fleches:',
      '    _d = abs(_f[0] - _rx) < 0.0006 and abs(_f[1] - _rz) < 0.0006',
      '    _c = abs(_f[2] - _vx) < 0.0016 and abs(_f[3] - _vz) < 0.0016',
      '    if _d and _c and _avec and _f[5] and abs(_f[4] - 1) < 1e-9: _ok8 = True',
      'if _ok8: ok("vecteur")',
      'elif _fleches:',
      '    _f = _fleches[-1]',
      '    if not _f[5] or abs(_f[4] - 1) > 1e-9: indice("«q8» : la fin de la ligne doit être recopiée telle quelle : angles=\'xy\', scale_units=\'xy\', scale=1.")',
      '    elif abs(_f[0] - _rx) > 0.0006 or abs(_f[1] - _rz) > 0.0006: indice("«q8» : la flèche ne part pas de la position réelle. Vérifie les deux premiers nombres.")',
      '    elif abs(_f[2] - _tx[' + I30 + ']) < 0.0016 and abs(_f[3] - _tz[' + I30 + ']) < 0.0016: indice("«q8» : tu as donné les coordonnées du point d\'arrivée. Il faut celles du vecteur : arrivée moins départ.")',
      '    elif abs(_f[2] + _vx) < 0.0016 and abs(_f[3] + _vz) < 0.0016: indice("«q8» : ta flèche est à l\'envers. C\'est arrivée moins départ.")',
      '    else: indice("«q8» : la flèche part du bon point, mais n\'arrive pas à la position prévue à 30 s. Reprends tes deux soustractions.")',
      'elif _rouges: indice("«q8» : trace le vecteur déplacement avec plt.quiver, avant plt.show().")',
      'if _ok8:',
      '    _n = _nombres(_sortie)',
      '    _court = [float(_m) for _m in _re.findall(r"-?\\d+\\.\\d{1,3}(?!\\d)", _sortie)]',
      '    _ax = any(abs(_v - _vx) < 1e-9 for _v in _court); _az = any(abs(_v - _vz) < 1e-9 for _v in _court)',
      '    if _ax and _az: ok("print")',
      '    elif any(abs(_v - _vx) < 0.0016 for _v in _n) and any(abs(_v - _vz) < 0.0016 for _v in _n): indice("«q9» : les deux coordonnées s\'affichent. Arrondis-les à 3 chiffres après la virgule avec round.")',
      '    elif _n: indice("«q9» : il manque une coordonnée du vecteur dans ce que ton programme affiche.")',
      '    else: indice("«q9» : fais afficher les deux coordonnées du vecteur avec print.")'
    ].join('\n')
  };

  /* ---------- TP7 : les vecteurs vitesse ---------- */
  var X = [], Z = [];
  for (var i = 0; i <= 10; i++) { var p = C.position(i); X.push(p.x.toFixed(2)); Z.push(p.z.toFixed(2)); }
  CHECKS.tp7 = {
    nom: 'Programme des vecteurs vitesse',
    depart: [
      'import matplotlib.pyplot as plt',
      '',
      '# positions du boulet, de M0 à M10, en mètres',
      'x = ' + py(X),
      'z = ' + py(Z),
      'dt = 0.10    # durée entre deux positions, en secondes',
      '',
      'plt.plot(x, z, \'b+\')',
      'plt.xlabel(\'x (m)\')',
      'plt.ylabel(\'z (m)\')',
      'plt.axis(\'equal\')    # même échelle sur les deux axes',
      '',
      '# à compléter : le vecteur vitesse entre M3 et M4',
      'vx34 = ...',
      'vz34 = ...',
      '',
      '',
      'plt.show()'
    ].join('\n'),
    /* fournie à la tâche 19, quand 17 et 18 sont faites (elle en contient la
       réponse). scale=20 : la flèche s'arrête à mi-chemin du point suivant.
       Un vecteur vitesse ne doit jamais relier deux positions. */
    boucle: [
      '# les 10 vecteurs vitesse, de M0 à M9',
      'for i in range(10):',
      '    vx = (x[i+1] - x[i]) / dt',
      '    vz = (z[i+1] - z[i]) / dt',
      '    plt.quiver(x[i], z[i], vx, vz, color=\'red\', angles=\'xy\', scale_units=\'xy\', scale=20)'
    ].join('\n'),
    attendus: [
      ['v3', 'vx34 et vz34 sont calculés entre M3 et M4', 'q10'],
      ['norme', 'La norme est calculée avec sqrt', 'q10'],
      ['aff', 'Les trois valeurs s\'affichent : un texte, la valeur arrondie, l\'unité', 'q10'],
      ['fl3', 'La flèche part de M3, à la bonne échelle', 'q11'],
      ['fltout', 'Les 10 vecteurs vitesse sont tracés', 'q12']
    ],
    check: OUTILS + [
      '_X = ' + py(X), '_Z = ' + py(Z),
      '_V = [((_X[_i+1] - _X[_i]) / 0.1, (_Z[_i+1] - _Z[_i]) / 0.1) for _i in range(10)]',
      '_g = globals()',
      /* les noms du programme de départ, ou vx et vz s'il les a renommés */
      '_vx = _num(_g.get("vx34", _g.get("vx")))',
      '_vz = _num(_g.get("vz34", _g.get("vz")))',
      'def _vect(_f, _i):',
      '    return abs(_f[0] - _X[_i]) < 0.006 and abs(_f[1] - _Z[_i]) < 0.006 and abs(_f[2] - _V[_i][0]) < 0.06 and abs(_f[3] - _V[_i][1]) < 0.06',
      'def _fl(_i):',
      '    return _avec and any(_vect(_f, _i) and _f[5] and abs(_f[4] - 20) < 1e-9 for _f in _fleches)',
      'if _apres: indice(_msg_apres)',
      '_toutes = all(_fl(_i) for _i in range(10))',
      '_n3 = (_V[3][0]**2 + _V[3][1]**2)**0.5',
      /* une boucle écrase vx et vz : la flèche de M3 prouve alors le calcul */
      '_juste = _vx is not None and _vz is not None and abs(_vx - _V[3][0]) < 0.06 and abs(_vz - _V[3][1]) < 0.06',
      'if _juste or _fl(3): ok("v3")',
      'elif _vx is None or _vz is None: indice("«q10» : remplace les trois points par un calcul, pour vx34 et pour vz34.")',
      'elif abs(_vx - (_X[4] - _X[3] / 0.1)) < 0.06 or abs(_vz - (_Z[4] - _Z[3] / 0.1)) < 0.06: indice("«q10» : Python divise avant de soustraire. Mets la soustraction entre parenthèses.")',
      'elif abs(_vx - _V[3][0] / 10) < 0.006 or abs(_vz - _V[3][1] / 10) < 0.006: indice("«q10» : tu as le déplacement. Il reste à le diviser par la durée dt.")',
      'elif abs(_vx + _V[3][0]) < 0.06 or abs(_vz + _V[3][1]) < 0.06: indice("«q10» : le signe est inversé. C\'est la position d\'arrivée moins celle de départ.")',
      'elif abs(_vx - _V[3][0]) < 0.06: indice("«q10» : vx34 est bon. Vérifie vz34 : les mêmes indices, dans la liste z.")',
      'elif abs(_vz - _V[3][1]) < 0.06: indice("«q10» : vz34 est bon. Vérifie vx34 : les mêmes indices, dans la liste x.")',
      'else: indice("«q10» : vérifie les indices. Le vecteur va de M3 à M4.")',
      '_nv = [_n for _n, _v in list(_g.items()) if not _n.startswith("_") and _num(_v) is not None and abs(_num(_v) - _n3) < 0.06]',
      '_norme = bool(_nv) or _affiche(_n3, 0.09)',
      '_charge = "sqrt" in _g or _re.search(r"import\\s+math\\b", _propre) is not None',
      'if _norme and _sert: ok("norme")',
      'elif _norme: indice("«q10» : la norme est juste. Calcule-la avec la fonction sqrt, chargée tout en haut du programme.")',
      'elif _juste and not _charge: indice("«q10» : les deux coordonnées sont bonnes. Charge maintenant la fonction sqrt, tout en haut du programme.")',
      'elif _juste: indice("«q10» : sqrt est chargée. Calcule la norme v34 : les deux coordonnées au carré, leur somme, puis la racine carrée.")',
      '_trois = _affiche(_V[3][0], 0.06) and _affiche(_V[3][1], 0.06) and _affiche(_n3, 0.09)',
      '_texte = len(_re.findall(r"[^\\W\\d_]{2,}", _sortie)) >= 2',
      '_rond = all(_re.search(r"(?<![\\d.])" + _re.escape("%.1f" % _v) + r"(?!\\d)", _sortie) for _v in (_V[3][0], _V[3][1], _n3))',
      '_unites = len(_re.findall(r"m\\s*(?:/\\s*s|[.·*]?\\s*s\\s*(?:\\^|\\*\\*)?\\s*[-−⁻]\\s*[1¹])", _sortie))',
      'if _trois and _texte and _rond and _unites >= 3: ok("aff")',
      'elif _trois and _texte and not _rond: indice("«q10» : les trois valeurs s\'affichent. Arrondis chacune à 1 chiffre après la virgule, avec round.")',
      'elif _trois and _texte: indice("«q10» : il manque une unité. Chacune des trois valeurs est une vitesse.")',
      'elif _trois: indice("«q10» : les trois valeurs s\'affichent. Ajoute à chacune un texte et son unité, pour savoir de quoi il s\'agit.")',
      'elif _norme and _juste: indice("«q10» : fais afficher les trois valeurs avec print : selon x, selon z, et la norme.")',
      'if _fl(3): ok("fl3")',
      'elif _fleches:',
      '    _f = _fleches[-1]',
      '    if not _f[5] or abs(_f[4] - 20) > 1e-9: indice("«q11» : la fin de la ligne plt.quiver doit être : angles=\'xy\', scale_units=\'xy\', scale=20.")',
      '    elif abs(_f[0] - _X[3]) > 0.006 or abs(_f[1] - _Z[3]) > 0.006: indice("«q11» : la flèche ne part pas de M3. Vérifie les deux premiers nombres.")',
      '    else: indice("«q11» : la flèche part bien de M3. Vérifie le troisième et le quatrième nombre : ce sont vx34, puis vz34.")',
      'elif _juste: indice("«q11» : trace la flèche avec plt.quiver, avant plt.show().")',
      'if _toutes: ok("fltout")',
      'elif _fl(3):',
      '    _nb = sum(_fl(_i) for _i in range(10))',
      '    if _nb > 1: indice("«q12» : " + str(_nb) + " vecteurs justes sur 10. Regarde le nombre écrit dans range.")',
      '    else: indice("«q12» : ajoute maintenant la boucle à ton programme, avec le bouton de la tâche, puis exécute.")'
    ].join('\n')
  };

  /* ---------- Python pas à pas : onze leçons ---------- */
  var L = CHECKS.lecons = {};
  L.l1 = { nom: 'Exercice 1', depart: '# écris ton programme sous cette ligne\n',
    attendus: [['a', 'Le mot Départ s\'affiche'], ['b', 'Le résultat de 12 × 5 s\'affiche, calculé par Python']],
    check: [
      '_t = _sortie.lower()',
      'if "départ" in _t or "depart" in _t: ok("a")',
      'else: indice("Le mot Départ doit s\'afficher : un texte se met entre guillemets.")',
      'if "60" in _sortie.split(): ok("b")',
      'elif "12" in _t and "5" in _t: indice("Python a affiché l\'opération sans la calculer : un calcul s\'écrit sans guillemets.")',
      'else: indice("Il manque le résultat de la multiplication.")'].join('\n') };
  L.l2 = { nom: 'Exercice 2', depart: '# distance en mètres, durée en secondes\n',
    attendus: [['a', 'distance vaut 7,5 et duree vaut 2,5'], ['b', 'vitesse est calculée'], ['c', 'vitesse est affichée']],
    check: OUTILS + [
      '_g = globals()',
      '_d, _t, _v = _num(_g.get("distance")), _num(_g.get("duree")), _num(_g.get("vitesse"))',
      'if _d == 7.5 and _t == 2.5: ok("a")',
      'elif isinstance(_g.get("distance"), tuple) or isinstance(_g.get("duree"), tuple): indice("Tu as écrit une virgule dans un nombre : en Python, c\'est un point.")',
      'else: indice("Il faut deux variables, distance et duree (sans accent), avec les valeurs de l\'énoncé.")',
      'if _v is not None and abs(_v - 3) < 1e-9: ok("b")',
      'else: indice("Calcule la variable vitesse : la distance divisée par la durée.")',
      'if _v is not None and abs(_v - 3) < 1e-9 and _affiche(3, 1e-9): ok("c")',
      'else: indice("Il reste à afficher vitesse avec print, sans guillemets autour du nom.")'].join('\n') };
  L.l3 = { nom: 'Exercice 3', depart: '# deux lignes print\n',
    attendus: [['a', 'Le résultat complet s\'affiche'], ['b', 'Le résultat arrondi s\'affiche']],
    check: OUTILS + [
      '_n = _re.findall(r"-?\\d+\\.\\d+", _sortie)',
      'if any(len(_m) > 6 and abs(float(_m) - 5.2) < 1e-6 for _m in _n): ok("a")',
      'else: indice("Affiche d\'abord la soustraction telle quelle, sans arrondir.")',
      'if "5.2" in _n: ok("b")',
      'else: indice("Utilise round(…, 1) : la soustraction d\'abord, puis une virgule, puis 1.")'].join('\n') };
  L.l4 = { nom: 'Exercice 4', depart: '# la liste, puis l\'affichage\n',
    attendus: [['a', 'La liste hauteur a les 4 bonnes valeurs'], ['b', 'La deuxième valeur s\'affiche']],
    check: OUTILS + [
      '_h = globals().get("hauteur")',
      '_bon = isinstance(_h, list) and _pareil(_h, [0, 1.2, 1.9, 2.1])',
      'if _bon: ok("a")',
      'elif isinstance(_h, list) and len(_h) > 4: indice("Ta liste a " + str(len(_h)) + " valeurs : une virgule à la place d\'un point coupe un nombre en deux.")',
      'else: indice("Crée la liste hauteur, avec des crochets et une virgule entre les valeurs.")',
      '_n = _nombres(_sortie)',
      'if _bon and _n and _n[-1] == 1.2 and _re.search(r"hauteur\\s*\\[", _propre): ok("b")',
      'elif _bon and _n and _n[-1] == 1.9: indice("C\'est la troisième valeur : Python compte à partir de 0.")',
      'elif _bon: indice("Pour afficher la deuxième valeur : le nom de la liste, puis l\'indice entre crochets.")'].join('\n') };
  L.l5 = { nom: 'Exercice 5', depart: 'import matplotlib.pyplot as plt\n\n',
    attendus: [['a', 'Les listes x et z sont justes'], ['b', 'Les quatre points sont tracés']],
    check: OUTILS + [
      '_bon = _pareil(globals().get("x") or [], [0, 1, 2, 3]) and _pareil(globals().get("z") or [], [5, 4.8, 4.2, 3.2])',
      'if _bon: ok("a")',
      'else: indice("Dans chaque point, le premier nombre va dans x et le deuxième dans z.")',
      'if any(_pareil(_l[0], [0, 1, 2, 3]) and _pareil(_l[1], [5, 4.8, 4.2, 3.2]) for _l in _lignes): ok("b")',
      'elif _axe is None: indice("Aucun graphique : il faut plt.plot(…), puis plt.show().")',
      'else: indice("Le tracé ne correspond pas : plt.plot attend x, puis z.")'].join('\n') };
  L.l6 = { nom: 'Exercice 6', depart: 'import matplotlib.pyplot as plt\nx = [0, 1, 2, 3]\nz = [5, 4.8, 4.2, 3.2]\nplt.plot(x, z, \'b+\')\nplt.show()',
    attendus: [['a', 'Les points sont rouges'], ['b', 'Ce sont des ronds'], ['c', 'Des pointillés les relient']],
    check: OUTILS + [
      '_l = _lignes[0] if _lignes else None',
      'if _l and _l[2] == "#ff0000": ok("a")',
      'else: indice("La couleur est la première lettre du petit code.")',
      'if _l and _l[3] == "o": ok("b")',
      'else: indice("La forme du point vient juste après la couleur.")',
      'if _l and _l[4] == "--": ok("c")',
      'else: indice("Le trait se met à la fin du petit code : cherche les pointillés dans le tableau.")'].join('\n') };
  L.l7 = { nom: 'Exercice 7', depart: 'import matplotlib.pyplot as plt\nx = [0, 1, 2, 3]\nz = [5, 4.8, 4.2, 3.2]\nplt.plot(x, z, \'ro--\')\n\nplt.show()',
    attendus: [['a', 'L\'axe horizontal s\'appelle x (m)'], ['b', 'L\'axe vertical s\'appelle z (m)']],
    check: OUTILS + [
      '_s = lambda _t: _t.replace(" ", "").lower()',
      '_ax = _s(_axe.get_xlabel()) if _axe is not None else ""',
      '_az = _s(_axe.get_ylabel()) if _axe is not None else ""',
      'if _ax == "x(m)" and _avec: ok("a")',
      'elif _axe is not None and not _avec: indice(_msg_apres)',
      'elif _ax == "z(m)": indice("Les deux noms sont échangés : xlabel est l\'axe horizontal.")',
      'else: indice("Écris le nom de l\'axe horizontal avec plt.xlabel, avant plt.show(), sans oublier l\'unité.")',
      'if _az == "z(m)" and _avec: ok("b")',
      'else: indice("Écris le nom de l\'axe vertical avec plt.ylabel, avant plt.show(), sans oublier l\'unité.")'].join('\n') };
  L.l8 = { nom: 'Exercice 8', depart: 'import matplotlib.pyplot as plt\nplt.plot([0, 1, 2, 3], [5, 4.8, 4.2, 3.2], \'ro--\')\n\nplt.show()',
    attendus: [['a', 'Un point est ajouté en (3 ; 2)'], ['b', 'C\'est un rond vert']],
    check: OUTILS + [
      '_p = [_l for _l in _lignes if len(_l[0]) == 1 and abs(float(_l[0][0]) - 3) < 1e-6 and abs(float(_l[1][0]) - 2) < 1e-6]',
      'if _p and _avec: ok("a")',
      'elif _p: indice(_msg_apres)',
      'elif len(_lignes) > 1: indice("Un tracé est ajouté, mais pas au point (3 ; 2) : d\'abord l\'abscisse, puis l\'ordonnée.")',
      'else: indice("Le point n\'apparaît pas : ta nouvelle ligne est-elle avant plt.show() ?")',
      'if any(_l[2] in ("#008000", "#2ca02c") and _l[3] == "o" for _l in _p) and _avec: ok("b")',
      'elif _p: indice("Le point est bien placé. Vérifie sa couleur et sa forme.")'].join('\n') };
  L.l9 = { nom: 'Exercice 9', depart: 'import matplotlib.pyplot as plt\n\nplt.axis([0, 6, 0, 5])\nplt.show()',
    attendus: [['a', 'La flèche part de (1 ; 1)'], ['b', 'Elle avance de 3 et monte de 2'], ['c', 'Elle est à la bonne échelle']],
    check: OUTILS + [
      '_f = _fleches[-1] if _fleches else None',
      'if _f and abs(_f[0] - 1) < 1e-6 and abs(_f[1] - 1) < 1e-6: ok("a")',
      'elif _f: indice("Les deux premiers nombres sont le point de départ.")',
      'else: indice("Aucune flèche : ajoute plt.quiver(…) avant plt.show().")',
      'if _f and abs(_f[2] - 3) < 1e-6 and abs(_f[3] - 2) < 1e-6: ok("b")',
      'elif _f: indice("Le troisième nombre dit de combien la flèche avance, le quatrième de combien elle monte.")',
      'if _f and _f[5] and abs(_f[4] - 1) < 1e-9: ok("c")',
      'elif _f: indice("Recopie la fin de la ligne sans rien changer : angles, scale_units et scale.")'].join('\n') };
  L.l10 = { nom: 'Exercice 10', depart: 'import matplotlib.pyplot as plt\nx = [0, 1, 2, 3\nz = [0, 1.5, 2.4]\nplt.plot(x, y, \'b+\')\nplt.show()',
    attendus: [['a', 'Le programme s\'exécute sans erreur'], ['b', 'Les points s\'affichent']],
    check: OUTILS + [
      'ok("a")',
      'if any(len(_l[0]) >= 3 and _a_marque(_l) for _l in _lignes): ok("b")',
      'else: indice("Plus d\'erreur, mais pas de graphique : as-tu gardé plt.plot et plt.show ?")'].join('\n') };

  L.l11 = { nom: 'Exercice 11', depart: 'from math import sqrt\n\n',
    attendus: [['a', 'La variable norme est juste'], ['b', 'Elle est affichée']],
    check: OUTILS + [
      '_v = _num(globals().get("norme"))',
      'if _v is not None and abs(_v - 10) < 1e-9 and _sert: ok("a")',
      'elif _v is not None and abs(_v - 10) < 1e-9: indice("Le résultat est juste. Fais-le calculer par Python, avec sqrt.")',
      'elif _v is not None and abs(_v - 100) < 1e-9: indice("Tu as la somme des carrés. Il reste à prendre sa racine carrée.")',
      'elif _v is not None and abs(_v - 14) < 1e-9: indice("Tu as additionné les coordonnées : mets d\'abord chacune au carré.")',
      'elif _v is not None: indice("Vérifie le calcul : 6 au carré, plus 8 au carré, puis la racine carrée du tout.")',
      'else: indice("Range le résultat dans une variable nommée norme.")',
      'if _v is not None and abs(_v - 10) < 1e-9:',
      '    if _affiche(10, 1e-9): ok("b")',
      '    else: indice("Il reste à afficher norme avec print.")'].join('\n') };

  /* «q6» → le numéro de la tâche, lu au seul endroit où il est décidé */
  ['tp6', 'tp7'].forEach(function (k) {
    var b = global.PPP_BAREME['pc-' + k];
    CHECKS[k].check = CHECKS[k].check.replace(/«(q\d+)»/g, function (tout, code) { return 'Tâche ' + b.tache(code).n; });
  });
})(window);
