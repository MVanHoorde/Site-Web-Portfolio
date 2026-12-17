/* Les dessins des « grandes réussites » de l'ouverture (projection), et le
 * petit outil de schéma (cases et flèches) que partage etapes/ouverture.js.
 * Un dessin par réussite : window.SEANCE_DESSINS[idee](d, o) renvoie du HTML.
 * Le contenu (mots, chiffres, exemples) vit dans contenus/ouverture.js.
 * Structures seulement (boîtes, flèches, cartes) : aucun objet dessiné de
 * mémoire ; la paillasse et les avant / après sont de vraies captures.
 *
 * window.SEANCE_SCHEMA({ l, h, large, liens, cases }) : un plan de l × h
 * unités, affiché sur « large » % du cadre. Les cases sont du HTML (leur
 * contenu se centre tout seul), les flèches un SVG dessous.
 *   liens : { d, pointe: [x, y], vers: 'd'|'g'|'h'|'b', pas, classe } ;
 *           d s'arrête à la base de la pointe
 *   cases : { x, y, l, h, html, classe, balise, attrs }
 *
 * La vraie réponse d'élève (« feedback ») : jamais dans le dépôt. Loïc
 * charge un fichier local depuis le conducteur ; il reste dans le
 * localStorage de CE navigateur, avec une date de péremption.
 */
(function () {
  'use strict';

  function esc(s) {
    /* espace insécable devant : ; ? ! » $ % et après « */
    s = String(s == null ? '' : s).replace(/ ([:;?!»$%])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function deux(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- la vraie réponse, gardée dans ce navigateur ---------- */
  var CLE = 'seance.copie', PEREMPTION = '2026-12-19T23:59:59';
  function lire() {
    try {
      var c = JSON.parse(localStorage.getItem(CLE) || 'null');
      if (!c) return null;
      if (Date.now() > Date.parse(c.jusqua || PEREMPTION)) { localStorage.removeItem(CLE); return null; }
      return valide(c) ? c : null;
    } catch (e) { return null; }
  }
  function valide(c) {
    return !!c && Array.isArray(c.versions) && c.versions.length >= 2 && c.versions.length <= 4 &&
      c.versions.every(function (v) { return v && typeof v.texte === 'string' && v.texte.length <= 400 && (v.retour == null || typeof v.retour === 'string'); });
  }
  function ecrire(texte) {
    var c = JSON.parse(texte);
    if (!valide(c)) throw new Error('forme');
    localStorage.setItem(CLE, JSON.stringify({
      question: String(c.question || ''), jusqua: PEREMPTION,
      versions: c.versions.map(function (v) { return { texte: v.texte, retour: v.retour || '', n: Number(v.n) || 0 }; })
    }));
  }
  function effacer() { try { localStorage.removeItem(CLE); } catch (e) {} }

  /* ---------- le schéma : cases et flèches ---------- */
  var POINTE = 26, AILE = 17;
  function pointe(p, vers) {
    var x = p[0], y = p[1];
    if (vers === 'd') return [x, y, x - POINTE, y - AILE, x - POINTE, y + AILE];
    if (vers === 'g') return [x, y, x + POINTE, y - AILE, x + POINTE, y + AILE];
    if (vers === 'h') return [x, y, x - AILE, y + POINTE, x + AILE, y + POINTE];
    return [x, y, x - AILE, y - POINTE, x + AILE, y - POINTE];
  }
  function schema(o) {
    var s = '<div class="s-sch ' + (o.classe || '') + '" style="--sch-l:' + o.l + ';--sch-h:' + o.h + ';--sch-large:' + o.large + '">' +
      '<svg class="s-sch-liens" viewBox="0 0 ' + o.l + ' ' + o.h + '" aria-hidden="true">' +
      (o.liens || []).map(function (f) {
        return '<g class="s-sch-lien ' + (f.classe || '') + '"' + (f.pas ? ' data-pas="' + f.pas + '"' : '') + '>' +
          '<path class="s-sch-trait" d="' + f.d + '"/><path class="s-sch-flux" d="' + f.d + '"/>' +
          '<polygon points="' + pointe(f.pointe, f.vers).join(' ') + '"/></g>';
      }).join('') + '</svg>';
    return s + (o.cases || []).map(function (c) {
      var b = c.balise || 'div';
      return '<' + b + ' class="s-sch-case ' + (c.classe || '') + '" style="--x:' + c.x + ';--y:' + c.y + ';--l:' + c.l + ';--h:' + c.h + '"' + (c.attrs ? ' ' + c.attrs : '') + '>' + c.html + '</' + b + '>';
    }).join('') + '</div>';
  }
  function nomme(x) {
    return '<span class="s-sch-icone" aria-hidden="true">' + esc(x.icone) + '</span><b>' + esc(x.nom) + '</b>' + (x.texte ? '<i>' + esc(x.texte) + '</i>' : '');
  }

  /* ---------- petites pièces ---------- */
  function chiffres(liste) {
    if (!liste || !liste.length) return '';
    return '<ul class="s-des-chiffres">' + liste.map(function (c, j) {
      return '<li style="--j:' + j + '"><b>' + esc(c.valeur) + '</b> ' + esc(c.libelle) + '</li>';
    }).join('') + '</ul>';
  }

  var D = {};

  /* l'architecture d'un cours : ce que j'avais, la séquence, l'élève et moi */
  D.architecture = function (d) {
    var e = d.etiquettes || {}, LB = 330, HB = 174, ys = [71, 263, 455];
    function lignes(t) { return esc(t).replace(/\n/g, '<br>'); }
    function zone(x, l, pas, nom, classe) { return { x: x, y: 25, l: l, h: 632, classe: 's-cha-zone ' + classe, attrs: 'data-pas="' + pas + '"', html: '<span>' + esc(nom) + '</span>' }; }
    function bouton(x, o) {
      return { x: o.x, y: o.y, l: o.l, h: o.h, balise: 'button', classe: 's-cha-noeud ' + o.classe, attrs: 'type="button" data-pas="' + o.pas + '"' + (x.ouvre ? ' data-ouvre="' + esc(x.ouvre) + '"' : ''),
        html: '<span class="s-sch-icone" aria-hidden="true">' + esc(x.icone) + '</span><b>' + esc(x.nom) + '</b>' + (x.texte ? '<i>' + esc(x.texte) + '</i>' : '') };
    }
    var cases = [zone(0, 372, 1, d.avant.nom, 's-arc-avant'), zone(580, 734, 2, d.sequence.nom, 's-arc-seq')]
      .concat(d.avant.items.map(function (x, j) { return bouton(x, { x: 26, y: ys[j], l: 320, h: HB, pas: 1, classe: 's-arc-doc' }); }))
      .concat(d.sequence.briques.map(function (x, j) { return bouton(x, { x: j % 2 ? 958 : 606, y: ys[j >> 1], l: LB, h: HB, pas: 2, classe: 's-arc-brique' }); }))
      .concat([
        { x: 1500, y: 35, l: 340, h: 226, classe: 's-cha-noeud s-arc-qui', attrs: 'data-pas="3"', html: nommeBref(d.eleve) },
        { x: 1500, y: 421, l: 340, h: 226, classe: 's-cha-noeud s-arc-qui', attrs: 'data-pas="3"', html: nommeBref(d.prof) },
        { x: 374, y: 181, l: 204, h: 110, classe: 's-cha-mot s-arc-repris', attrs: 'data-pas="2"', html: '<span>' + lignes(e.repris) + '</span>' },
        { x: 940, y: 703, l: 720, h: 70, classe: 's-cha-mot s-cha-mot-retour', attrs: 'data-pas="4"', html: '<span>' + lignes(e.retour) + '</span>' }
      ]);
    return schema({ l: 1846, h: 785, large: 81, classe: 's-cha s-arc', cases: cases, liens: [
      { pas: 2, d: 'M388,341 H538', pointe: [566, 341], vers: 'd', classe: 's-cha-saut' },
      { pas: 3, d: 'M1330,123 H1464', pointe: [1490, 123], vers: 'd' },
      { pas: 3, d: 'M1487,175 H1353', pointe: [1327, 175], vers: 'g' },
      { pas: 3, d: 'M1644,273 V385', pointe: [1644, 411], vers: 'b' },
      { pas: 3, d: 'M1696,409 V297', pointe: [1696, 271], vers: 'h' },
      { pas: 4, d: 'M1670,659 V688 Q1670,738 1620,738 H998 Q948,738 948,697', pointe: [948, 669], vers: 'h', classe: 's-cha-retour' }
    ] });
  };
  /* une classe : ses supports, le compte de l'élève au centre, mon écran.
     Sans appuis (d.appuis absent), tout est là d'emblée. */
  D.classe = function (d) {
    var s = d.supports, e = d.etiquettes || {}, pas = !!d.appuis;
    function p(n) { return pas ? n : -1; }
    function lignes(t) { return esc(t).replace(/\n/g, '<br>'); }
    function boite(x, cle, n, y, l, classe) {
      return { x: x, y: y, l: l, h: 190, classe: 's-cha-noeud s-arc-qui s-cla-boite ' + (classe || ''), attrs: 'data-pas="' + p(n) + '"', html: nommeBref(s[cle]) };
    }
    function mot(cle, n, x, y, l, h, classe) {
      return e[cle] ? { x: x, y: y, l: l, h: h, classe: 's-cha-mot s-cla-mot ' + (classe || ''), attrs: 'data-pas="' + p(n) + '"', html: '<span>' + lignes(e[cle]) + '</span>' } : null;
    }
    var cases = [boite(0, 'sources', 1, 25, 440), boite(640, 'cours', 1, 45, 500), boite(0, 'fiche', 1, 292, 440), boite(0, 'quiz', 1, 560, 440),
      boite(590, 'compte', 2, 335, 600, 's-cla-compte'), boite(1406, 'cartes', 2, 560, 440), boite(1406, 'prof', 3, 45, 440),
      mot('sources', 1, 440, 5, 200, 84), mot('quiz', 1, 585, 560, 290, 90), mot('cartes', 2, 1010, 590, 380, 60),
      mot('retour', 3, 1150, 60, 250, 60), mot('reponses', 3, 1215, 362, 330, 60), mot('noms', 3, 470, 700, 840, 76, 's-cha-mot-retour')].filter(Boolean);
    var liens = [
      { pas: p(1), d: 'M452,110 H602', pointe: [628, 110], vers: 'd' },
      { pas: p(1), d: 'M640,160 H565 Q510,160 510,215 V332 Q510,387 478,387', pointe: [452, 387], vers: 'g' },
      { pas: p(2), d: 'M850,247 V297', pointe: [850, 323], vers: 'b' },
      { pas: p(2), d: 'M930,323 V273', pointe: [930, 247], vers: 'h' },
      { pas: p(2), d: 'M890,537 V605 Q890,665 950,665 H1368', pointe: [1394, 665], vers: 'd' },
      { pas: p(3), d: 'M1202,430 H1566 Q1626,430 1626,370 V273', pointe: [1626, 247], vers: 'h' },
      { pas: p(3), d: 'M1394,150 H1178', pointe: [1152, 150], vers: 'g', classe: 's-cha-retour' }
    ];
    if (e.quiz) liens.push({ pas: p(1), d: 'M452,655 H505 Q560,655 560,600 V262 Q560,210 602,210', pointe: [628, 210], vers: 'd', classe: 's-cha-retour' });
    return schema({ l: 1846, h: 785, large: 81, classe: 's-cha s-arc s-cla', cases: cases, liens: liens });
  };
  function nommeBref(x) { return '<span class="s-sch-icone" aria-hidden="true">' + esc(x.icone) + '</span><b>' + esc(x.nom) + '</b><i>' + esc(x.texte) + '</i>'; }

  D.labo = function (d, o) {
    return '<div class="s-des-labo">' +
      '<figure class="s-des-capture"><img src="' + esc(o.url(d.image)) + '" alt="' + esc(d.alt || '') + '"></figure>' +
      '<div class="s-des-ailleurs">' + (d.pistesTitre ? '<h3>' + esc(d.pistesTitre) + '</h3>' : '') + '<ul class="s-des-pistes">' + (d.pistes || []).map(function (p, j) {
        return '<li style="--j:' + j + '"><span aria-hidden="true">' + esc(p.icone) + '</span><div><b>' + esc(p.nom) + '</b><i>' + esc(p.texte) + '</i></div></li>';
      }).join('') + '</ul></div></div>';
  };

  D.differenciation = function (d) {
    /* trous : true (tous les mots clés), ou la liste de ceux qui restent à écrire */
    function mots(trous) {
      return (d.definition || []).map(function (m) {
        var cle = /^\[(.*)\]$/.exec(m);
        if (!cle) return esc(m);
        return trous === true || (trous || []).indexOf(cle[1]) >= 0 ? '<u class="s-des-trou" aria-label="à compléter"></u>' : esc(cle[1]);
      }).join('');
    }
    return '<div class="s-des-fiches">' + (d.fiches || []).map(function (f, j) {
      return '<article class="s-des-feuille' + (f.adaptee ? ' s-des-adaptee' : '') + '" style="--j:' + j + '">' +
        '<span class="s-des-onglet">' + esc(f.nom) + '</span>' +
        '<h4>' + esc(d.rubrique || '') + '</h4>' +
        '<p>' + mots(f.trous) + '</p>' +
      '</article>';
    }).join('<span class="s-des-egal" aria-hidden="true">=</span>') + '</div>';
  };

  /* un départ, un chemin commun (chemins[1]), une arrivée ; au-dessus et en
     dessous, ce qui s'ajoute en option, hors du chemin */
  D.parcours = function (d) {
    var c = d.chemins || [], mil = 360;
    function option(y) { return { x: 905, y: y, l: 230, h: 60, classe: 's-des-option', html: '<span>' + esc(d.option || '') + '</span>' }; }
    return schema({ l: 1780, h: 720, large: 77, classe: 's-des-parcours',
      liens: [
        { classe: 's-sch-on', vers: 'd', pointe: [552, mil], d: 'M372,' + mil + ' H526' },
        { classe: 's-sch-on', vers: 'd', pointe: [1412, mil], d: 'M1218,' + mil + ' H1386' },
        { classe: 's-des-tirets', vers: 'b', pointe: [882, 233], d: 'M882,160 V207' },
        { classe: 's-des-tirets', vers: 'b', pointe: [882, 548], d: 'M882,477 V522' }
      ],
      cases: [
        { x: 0, y: mil - 130, l: 360, h: 260, classe: 's-des-borne', html: nomme(d.depart) },
        { x: 625, y: 0, l: 515, h: 150, classe: 's-des-chemin s-des-chemin-plus', html: nomme(c[0]) },
        { x: 565, y: mil - 115, l: 640, h: 230, classe: 's-des-chemin s-des-chemin-commun', html: nomme(c[1]) },
        { x: 625, y: 560, l: 515, h: 150, classe: 's-des-chemin s-des-chemin-plus', html: nomme(c[2]) },
        { x: 1425, y: mil - 130, l: 355, h: 260, classe: 's-des-borne', html: nomme(d.arrivee) },
        option(167), option(482)
      ] });
  };

  D.cartes = function (d) {
    return '<div class="s-des-cartes" data-rejoue title="Rejouer">' + (d.cartes || []).map(function (c, j) {
      return '<div class="s-des-carte" style="--j:' + j + '"><div class="s-des-carte-dos">' +
        '<div class="s-des-face s-des-recto"><span>' + esc(c.icone) + ' ' + esc(c.matiere) + '</span><b>' + esc(c.recto) + '</b></div>' +
        '<div class="s-des-face s-des-verso"><span>' + esc(c.icone) + ' ' + esc(c.matiere) + '</span><b>' + esc(c.verso) + '</b></div>' +
      '</div></div>';
    }).join('') + '</div>' +
    '<ol class="s-des-boites">' + (d.boites || []).map(function (b, j) { return '<li style="--j:' + j + '">' + esc(b) + '</li>'; }).join('') + '</ol>';
  };

  /* le parcours et la copie ne font qu'un : essai, retour, reprise */
  /* la taille du texte (en --u) pour que la copie la plus longue tienne :
   * hauteur = a·f² (les lignes pleines) + b·f (la dernière, entamée) */
  function tailleCopie(versions, longs) {
    var n = versions.length, large = (90 - (n - 1) * 1.4) / n - 4.2, haut = longs ? 20 : 17, b = 2.2;
    return versions.reduce(function (f, v) {
      var a = (v.texte.length * 1.35 + (v.retour || '').length * 1.06) * 0.53 / large;
      return Math.max(1, Math.min(f, (Math.sqrt(b * b + 4 * a * haut) - b) / (2 * a)));
    }, 2).toFixed(2);
  }
  /* les fautes de l'exemple, soulignées comme dans un traitement de texte */
  function souligne(v) {
    var h = esc(v.texte);
    (v.fautes || []).forEach(function (f) { h = h.replace(esc(f), '<u class="s-des-faute">' + esc(f) + '</u>'); });
    return h;
  }
  D.feedback = function (d) {
    var vraie = lire(), e = d.etiquettes || {}, pas = d.pas || [];
    var versions = vraie ? vraie.versions : (d.versions || []);
    var question = vraie ? vraie.question : d.question_eleve;
    var longs = versions.some(function (v) { return v.texte.length > 120; });
    return '<p class="s-des-question"><span class="s-des-etiq' + (vraie ? ' s-des-etiq-vraie' : '') + '">' + esc(vraie ? e.vraie : e.exemple) + '</span>' + (question ? ' ' + esc(question) : '') + '</p>' +
      '<div class="s-des-copie s-des-c' + versions.length + (longs ? ' s-des-longs' : '') + '" style="--f:' + tailleCopie(versions, longs) + '">' + versions.map(function (v, j) {
        var fin = j === versions.length - 1;
        return '<div class="s-des-version' + (fin ? ' s-des-fin' : '') + '" style="--j:' + j + '">' +
          '<p class="s-des-pas"><b>' + (v.n || j + 1) + '</b><span>' + esc(pas[Math.min(j, pas.length - 1)] || e.version || '') + '</span><i aria-hidden="true"></i></p>' +
          '<div class="s-des-papier"><span class="s-des-qui">✍️ ' + esc(e.eleve || '') + '</span><p>' + souligne(v) + '</p></div>' +
          (v.retour ? '<div class="s-des-bulle"><span>' + (fin ? '✅ ' : '💬 ') + esc(e.retour || 'Retour') + '</span><p>' + esc(v.retour) + '</p></div>' : '') +
          (v.auto ? '<p class="s-des-auto"><b>⚙️ ' + esc(e.auto || '') + '</b> ' + esc(v.auto) + '</p>' : '') +
        '</div>';
      }).join('') + '</div>' +
      (d.limites && d.limites.length ? '<div class="s-des-limites"><b>' + esc(d.limitesTitre || '') + '</b><ul>' + d.limites.map(function (l) {
        return '<li><span aria-hidden="true">' + esc(l.icone) + '</span> ' + esc(l.texte) + '</li>';
      }).join('') + '</ul></div>' : '');
  };

  D.outils = function (d) {
    return '<ul class="s-des-trousse">' + (d.outils || []).map(function (o2, j) {
        return '<li style="--j:' + j + '"><span aria-hidden="true">' + esc(o2.icone) + '</span><b>' + esc(o2.nom) + '</b><i>' + esc(o2.texte) + '</i></li>';
      }).join('') + '</ul>';
  };

  window.SEANCE_DESSINS = D;
  window.SEANCE_SCHEMA = schema;
  window.SEANCE_COPIE = { lire: lire, ecrire: ecrire, effacer: effacer, cle: CLE };
})();
