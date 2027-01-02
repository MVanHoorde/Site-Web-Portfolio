/* ============================================================
 *  ppp-bareme.js — ce qu'on attend, et combien ça vaut
 *  ------------------------------------------------------------
 *  Lu par la page des élèves (ce qui reste à faire) et par la page de
 *  correction. Pour changer le barème : modifier  pts . Pour sortir un
 *  élément de la note : pts: 0.
 *
 *  DEUX LISTES par TP :
 *   · taches : tout ce que l'élève fait, DANS L'ORDRE. Le numéro affiché
 *     (1, 2, 3…) est la place dans cette liste, et nulle part ailleurs :
 *     déplacer une ligne renumérote la page, les consignes Python et la
 *     correction. { code, partie, titre, court } et ce qui la rend faite :
 *       champs   réponses à remplir (toutes)
 *       photo    capture à enregistrer (jamais « photo » à l'écran)
 *       py       consignes Python à réussir (atelier du TP)
 *       fait     (état) → vrai ou faux
 *   · elements : ce qui se note. taches : les tâches que l'élément couvre ;
 *     champs, photo, py : ce que le professeur a sous les yeux. Les
 *     contrôles qui l'aident sont dans ppp-controles.js, que la page des
 *     élèves ne charge pas.
 *
 *  Les réponses rédigées attendues ne sont pas ici : ce dépôt est
 *  public. Elles sont dans le fichier clé, sur le PC du professeur.
 * ============================================================ */
(function (global) {
  'use strict';
  var N = function (t) { return global.PPP_NOMBRE(t); };
  global.PPP_NOMBRE = function (t) {
    t = String(t == null ? '' : t).replace(/[\s\u00a0\u202f]/g, '').replace('\u2212', '-').replace(',', '.');
    return /^-?\d+(\.\d+)?$/.test(t) ? parseFloat(t) : null;
  };

  /* Le tableau 1 du TP de la fusée. Une seule source : le film à pointer,
     le tableau affiché et les vérifications Python partent d'ici.
     Jusqu'à 20 s, les valeurs du TP d'origine. Ensuite, elles étaient fausses
     (1,554 km à 30 s et 2,147 km à 40 s : la fusée aurait ralenti). z(25 s) et
     z(30 s) prolongent le tableau d'après le dossier de vol VA219 : 0,342 km et
     76 m/s à 17,05 s, 3,6 km et 252 m/s à 37,05 s. x(25 s) est pris entre
     20 s et 30 s. À 40 s, elle est à plus de 4 km, hors de l'image : 25 s prend
     la place de cette ligne.
     z(9 s) = 0,031 est trop haut (plutôt 0,01 km deux secondes après le
     décollage). Gardé : plus bas, M3 se confondrait avec M1 et M2. */
  var FUSEE = global.PPP_FUSEE = {
    t: [0, 7, 9, 12.6, 17, 20, 25, 30],
    x: [0, 0, 0, 0, 0.007, 0.021, 0.064, 0.130],
    z: [0, 0, 0.031, 0.100, 0.305, 0.552, 1.165, 1.997],
    reel20: { x: 0.025, z: 0.435 },       /* l'autre lancement, à 20 s */
    /* du pas de tir au public, en km. Rapproché exprès (Loïc, 02/01/2027) : à sa
       vraie place (5,1 km au plus près), il écrasait la trajectoire. Le texte de
       la page le dit. Le nombre est aussi écrit dans index.html, où l'élève doit
       le trouver ; il fixe la largeur de l'image (ppp-scenes.js). */
    public: 1.5
  };

  /* Le tir au canon : consigne du TP et mouvement sans frottement. */
  var CANON = global.PPP_CANON = {
    h: 5, angle: 50, v0: 15, dt: 0.10, g: 9.81,
    /* le tracé à la main : 1 cm de la règle pour 0,75 m. Avec l'échelle du TP
       (2 cm pour 10 m/s), une flèche s'arrête à mi-chemin entre deux positions.
       À 1 cm pour 1 m, elle allait exactement de M3 à M5. */
    cm: 0.75,
    position: function (i, s) {
      s = s || CANON; var a = s.angle * Math.PI / 180, t = i * CANON.dt;
      return { x: s.v0 * Math.cos(a) * t, z: s.h + s.v0 * Math.sin(a) * t - CANON.g * t * t / 2 };
    },
    distance: function (i, j) {
      var a = CANON.position(i), b = CANON.position(j);
      return Math.hypot(b.x - a.x, b.z - a.z);
    }
  };

  /* deux conditions communes à plusieurs tâches */
  function lance(e) { return !!(e.py && (e.py.lance || Object.keys(e.py.oks || {}).length)); }
  function protocole(e) { var k = e.canon; return !!k && k.h === CANON.h && k.angle === CANON.angle && k.v0 === CANON.v0; }

  global.PPP_BAREME = {
    'pc-tp6': {
      nom: 'TP6', titre: 'Trajectoire d\'une fusée', sur: 10,
      parties: ['Observer', 'Pointer', 'Tracer avec Python', 'Envoyer'],
      taches: [
        { code: 'q1', partie: 0, court: 'Figure 1', titre: 'Repérer la trajectoire sur la figure 1', champs: ['q1'] },
        { code: 'q2', partie: 0, court: 'Trajectoire', titre: 'Expliquer et définir la trajectoire', champs: ['q2a', 'q2b'] },
        { code: 'q3', partie: 0, court: 'Point et référentiel', titre: 'Identifier le point suivi, l\'origine, le référentiel', champs: ['q3a', 'q3b', 'q3c'] },
        { code: 'q4', partie: 0, court: 'Autre référentiel', titre: 'Changer de référentiel', champs: ['q4a', 'q4b'] },
        { code: 'origine', partie: 1, court: 'Origine', titre: 'Placer l\'origine du repère', fait: function (e) { return !!(e.fusee && e.fusee.origine); } },
        { code: 'etalon', partie: 1, court: 'Échelle', titre: 'Donner l\'échelle', fait: function (e) { return !!(e.fusee && e.fusee.etalon && e.fusee.valide && N(e.fusee.longueur) > 0); } },
        { code: 'points', partie: 1, court: '8 positions', titre: 'Pointer les 8 positions', fait: function (e) { return !!(e.fusee && e.fusee.points && e.fusee.points.length === 8 && e.fusee.points.every(Boolean)); } },
        { code: 'cap1', partie: 1, court: 'Enregistrer', titre: 'Enregistrer ton pointage', photo: 'photo1' },
        { code: 'pa', partie: 1, court: 'Comparer', titre: 'Comparer tes mesures au tableau 1', champs: ['pa'] },
        { code: 'pb', partie: 1, court: 'De 0 à 7 s', titre: 'Décrire la fusée entre 0 et 7 s', champs: ['pb'] },
        { code: 'lire', partie: 2, court: 'Exécuter', titre: 'Exécuter le programme, noter tes observations', fait: lance, champs: ['qobs'] },
        { code: 'q5', partie: 2, court: 'Les listes', titre: 'Écrire les deux listes', py: ['lx', 'lz', 'val', 'pts', 'axes'] },
        { code: 'q6', partie: 2, court: 'Relier', titre: 'Relier les points', py: ['relie'], champs: ['q6'] },
        { code: 'q7', partie: 2, court: 'Point rouge', titre: 'Ajouter la position réelle', py: ['rouge'] },
        { code: 'q8', partie: 2, court: 'Vecteur', titre: 'Tracer le vecteur déplacement', py: ['vecteur'] },
        { code: 'q9', partie: 2, court: 'Coordonnées', titre: 'Afficher les coordonnées du vecteur', py: ['print'] },
        { code: 'cap2', partie: 2, court: 'Enregistrer', titre: 'Enregistrer ton graphique', photo: 'photo2' },
        { code: 'envoi', partie: 3, court: 'Envoyer', titre: 'Relire et envoyer', envoi: true }
      ],
      elements: [
        { code: 'q1', taches: ['q1'], pts: 0.5, champs: ['q1'] },
        { code: 'q2', taches: ['q2'], pts: 1, champs: ['q2a', 'q2b'] },
        { code: 'q3', taches: ['q3'], pts: 1, champs: ['q3a', 'q3b', 'q3c'] },
        { code: 'q4', taches: ['q4'], pts: 0.5, champs: ['q4a', 'q4b'] },
        { code: 'photo1', taches: ['origine', 'etalon', 'points', 'cap1'], titre: 'Le pointage du décollage', pts: 1.5, photo: 'photo1' },
        { code: 'pa', taches: ['pa', 'pb'], titre: 'Les mesures comparées au tableau 1', pts: 0.5, champs: ['pa', 'pb'] },
        { code: 'lire', taches: ['lire'], pts: 0.5, champs: ['qobs'] },
        { code: 'q5', taches: ['q5'], pts: 1, py: ['lx', 'lz', 'val', 'pts', 'axes'] },
        { code: 'q6', taches: ['q6'], pts: 1, py: ['relie'], champs: ['q6'] },
        { code: 'q7', taches: ['q7'], pts: 0.75, py: ['rouge'] },
        { code: 'q8', taches: ['q8', 'cap2'], titre: 'Le vecteur déplacement, le graphique enregistré', pts: 1.25, py: ['vecteur'], photo: 'photo2' },
        { code: 'q9', taches: ['q9'], pts: 0.5, py: ['print'] }
      ]
    },
    'pc-tp7': {
      nom: 'TP7', titre: 'Un tir au canon', sur: 10,
      parties: ['Tirer', 'Mesurer', 'Tracer', 'Observer', 'La force', 'Python', 'Envoyer'],
      taches: [
        { code: 'regler', partie: 0, court: 'Régler', titre: 'Régler le canon', fait: protocole },
        { code: 'tirer', partie: 0, court: 'Tirer', titre: 'Tirer', fait: function (e) { return protocole(e) && !!e.canon.tire; } },
        { code: 'cap1', partie: 0, court: 'Enregistrer', titre: 'Enregistrer ton tir', photo: 'photo1' },
        { code: 'q1', partie: 1, court: 'Distances', titre: 'Mesurer deux distances', champs: ['m34', 'm67'] },
        { code: 'q2', partie: 1, court: 'Vitesses', titre: 'Calculer deux vitesses moyennes', champs: ['q2', 'v34', 'v67'] },
        { code: 'q3', partie: 1, court: 'Échelle', titre: 'Calculer la longueur des flèches', champs: ['q3', 'l34', 'l67'] },
        { code: 'fleches', partie: 2, court: 'Deux vecteurs', titre: 'Tracer les deux vecteurs vitesse', fait: function (e) { var f = e.canon && e.canon.fleches; return !!(f && f.v34 && f.v67); } },
        { code: 'cap2', partie: 2, court: 'Enregistrer', titre: 'Enregistrer ton tracé', photo: 'photo2' },
        { code: 'q5', partie: 3, court: 'Évolution', titre: 'Décrire l\'évolution du vecteur vitesse', champs: ['q5'] },
        { code: 'q6', partie: 3, court: 'Uniforme ?', titre: 'Caractériser le mouvement', champs: ['q6c', 'q6'] },
        { code: 'q7', partie: 3, court: 'Direction', titre: 'Décrire la direction du vecteur vitesse', champs: ['q7'] },
        { code: 'q8', partie: 3, court: 'Norme', titre: 'Décrire la norme du vecteur vitesse', champs: ['q8'] },
        { code: 'q9', partie: 4, court: 'La force', titre: 'Nommer la force, décrire son effet', champs: ['q9a', 'q9b'] },
        { code: 'force', partie: 4, court: 'La tracer', titre: 'Tracer cette force', fait: function (e) { var f = e.canon && e.canon.fleches; return !!(f && f.p); } },
        { code: 'cap3', partie: 4, court: 'Enregistrer', titre: 'Enregistrer ton schéma', photo: 'photo3' },
        { code: 'lire', partie: 5, court: 'Exécuter', titre: 'Exécuter le programme, expliquer ce qu\'il fait', fait: lance, champs: ['qexp'] },
        { code: 'q10', partie: 5, court: 'Coordonnées, norme', titre: 'Calculer les coordonnées et la norme de la vitesse', py: ['v3', 'aff', 'norme'] },
        { code: 'q11', partie: 5, court: 'Flèche', titre: 'Tracer le vecteur vitesse', py: ['fl3'] },
        { code: 'q12', partie: 5, court: 'Dix flèches', titre: 'Tracer et comparer les 10 vecteurs vitesse', py: ['fltout'], champs: ['q12'] },
        { code: 'envoi', partie: 6, court: 'Envoyer', titre: 'Relire et envoyer', envoi: true }
      ],
      elements: [
        { code: 'photo1', taches: ['regler', 'tirer', 'cap1'], titre: 'Le tir, réglé selon le protocole', pts: 0.5, photo: 'photo1' },
        { code: 'q1', taches: ['q1'], pts: 1, champs: ['m34', 'm67'] },
        { code: 'q2', taches: ['q2'], pts: 1.5, champs: ['q2', 'v34', 'v67'] },
        { code: 'q3', taches: ['q3'], pts: 0.5, champs: ['q3', 'l34', 'l67'] },
        { code: 'q4', taches: ['fleches', 'cap2'], titre: 'Les deux vecteurs vitesse tracés', pts: 1.5, photo: 'photo2' },
        { code: 'q5', taches: ['q5'], pts: 0.5, champs: ['q5'] },
        { code: 'q6', taches: ['q6'], pts: 0.5, champs: ['q6c', 'q6'] },
        { code: 'q7', taches: ['q7'], pts: 0.5, champs: ['q7'] },
        { code: 'q8', taches: ['q8'], pts: 0.5, champs: ['q8'] },
        { code: 'q9', taches: ['q9'], pts: 1, champs: ['q9a', 'q9b'] },
        { code: 'f1', taches: ['force', 'cap3'], titre: 'La force tracée au point M₁₀', pts: 0.5, photo: 'photo3' },
        { code: 'lire', taches: ['lire'], pts: 0.5, champs: ['qexp'] },
        { code: 'q10', taches: ['q10', 'q11', 'q12'], titre: 'Les vecteurs vitesse en Python', pts: 1, py: ['v3', 'aff', 'norme', 'fl3', 'fltout'], champs: ['q12'] }
      ]
    }
  };

  /* Les numéros : la place dans la liste des tâches. */
  Object.keys(global.PPP_BAREME).forEach(function (k) {
    var b = global.PPP_BAREME[k], par = {};
    b.taches.forEach(function (t, i) { t.n = i + 1; par[t.code] = t; });
    b.tache = function (code) { return par[code]; };
    b.elements.forEach(function (x) {
      var a = par[x.taches[0]], l = x.taches.map(function (c) { return par[c].n; }), z = l[l.length - 1];
      x.partie = a.partie; x.nom = x.titre || a.titre;
      /* « 5 à 8 » si les numéros se suivent, « 15 et 17 » sinon */
      x.num = l.length > 2 && z - l[0] === l.length - 1 ? l[0] + ' à ' + z : l.join(' et ');
      x.titre = x.num + '. ' + x.nom;
    });
  });

  /* Une tâche, ou un élément, est-il fait ? (rempli, pas « juste ») */
  global.PPP_FAIT = function (el, etat) {
    var ch = etat.champs || {}, ph = etat.photos || {}, oks = (etat.py && etat.py.oks) || {};
    return (!el.fait || el.fait(etat)) && (el.champs || []).every(function (k) { return String(ch[k] == null ? '' : ch[k]).trim() !== ''; })
      && (!el.photo || !!(ph[el.photo] && !ph[el.photo].perimee))
      && (el.py || []).every(function (k) { return !!oks[k]; });
  };
})(typeof window !== 'undefined' ? window : globalThis);
