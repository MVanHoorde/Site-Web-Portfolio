/* Étape « ouverture » : Comment je produis.
 * Contenu : contenus/ouverture.js (window.SEANCE_OUVERTURE) ; la première
 * diapo vient de contenus/objectif.js (window.SEANCE_OBJECTIF).
 *
 * Projection : des diapos rangées en trois parties (leurs noms restent en
 * bas). ctx.etat, partagé entre conducteur et projection :
 *   i       le pas (une diapo ; quatre pour la chaîne, qui se construit)
 *   ouvert  l'id d'un panneau ('m:claude' pour un maillon, 'modeles'…) ou null
 *   revele  la réponse du panneau « erreur » est montrée
 * « Suivant » n'ouvre jamais un panneau ; s'il y en a un d'ouvert, il le
 * ferme. On ouvre depuis le conducteur, ou d'un clic sur l'élément à
 * l'écran ; un clic n'importe où sur le panneau, ou Échap, le ferme.
 * Les « réussites » (champ idee) et l'outil de schéma sont dans
 * etapes/ouverture-idees.js (SEANCE_DESSINS, SEANCE_SCHEMA).
 *
 * Tablette : la chaîne en deux boucles ; chaque maillon se touche et ouvre
 * une fiche courte. Avec tablette.suivre (par défaut), un maillon s'ouvre
 * quand il apparaît à l'écran ; sinon, tous sont ouverts d'emblée.
 *
 * Aucune requête externe : les liens « en savoir plus » sont de simples
 * liens, ouverts dans un nouvel onglet ; rien n'est chargé par la page.
 */
(function () {
  'use strict';
  if (!window.Seance || typeof window.Seance.enregistrer !== 'function') return;

  function C() { return window.SEANCE_OUVERTURE || { diapos: [] }; }
  function O() { return window.SEANCE_OBJECTIF || null; }
  /* montrer: false retire une diapo ou un panneau, partout. */
  function gardes(liste) { return (liste || []).filter(function (x) { return x.montrer !== false; }); }
  C().diapos = gardes(C().diapos).filter(function (d) { return !d.objectif || !!O(); });
  C().panneaux = gardes(C().panneaux);
  function T() { return C().tablette || {}; }

  /* Les chemins du contenu sont donnés depuis formation/ : on les résout
     depuis ce script (formation/seance/etapes/), quelle que soit la page. */
  var ICI = (document.currentScript && document.currentScript.src) || location.href;
  function depuisFormation(chemin) {
    if (/^https?:\/\//i.test(chemin)) return chemin;
    try { return new URL('../../' + chemin, ICI).href; } catch (e) { return chemin; }
  }

  function esc(s) {
    /* espace insécable devant : ; ? ! » $ % et après « */
    s = String(s == null ? '' : s).replace(/ ([:;?!»$%])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function lignes(s) { return esc(s).replace(/\n/g, '<br>'); }
  /* « [à compléter par Loïc] » et autres crochets : jamais montrés. */
  function aCompleter(v) { return !v || /^\s*\[/.test(String(v)); }
  function montrable(v) { return !!v && !aCompleter(v); }
  function titreDe(d) { return d.objectif ? O().titre : d.titre; }

  /* ---------- les pas : un par diapo, quatre pour un schéma qui se construit ---------- */
  function appuis(d) { return d.noeuds ? d.pas : (d.appuis || null); }
  function pas() {
    var liste = [];
    C().diapos.forEach(function (d, di) {
      var a = appuis(d);
      if (!a) { liste.push({ d: di, n: 0 }); return; }
      for (var n = 1; n <= a.length; n++) liste.push({ d: di, n: n });
    });
    return liste;
  }
  function position(ctx) {
    var i = ctx && ctx.etat && typeof ctx.etat.i === 'number' ? ctx.etat.i : 0;
    return Math.max(0, Math.min(i, pas().length - 1));
  }
  function premierPas(di) {
    var l = pas();
    for (var k = 0; k < l.length; k++) if (l[k].d === di) return k;
    return 0;
  }
  function indexChaine() {
    var ds = C().diapos;
    for (var k = 0; k < ds.length; k++) if (ds[k].noeuds) return k;
    return -1;
  }
  function noeudsChaine() { var k = indexChaine(); return k < 0 ? [] : C().diapos[k].noeuds; }
  function idees() { return C().diapos.filter(function (d) { return !!d.idee; }); }

  /* ---------- ce qui s'ouvre : les maillons et les panneaux ---------- */
  function ouvrables() {
    return noeudsChaine().map(function (x) {
      return { id: 'm:' + x.cle, type: 'maillon', icone: x.icone, bouton: x.nom, titre: x.nom, noeud: x };
    }).concat(C().panneaux);
  }
  function ouvrable(id) { return id ? ouvrables().filter(function (o) { return o.id === id; })[0] || null : null; }
  function ouvert(ctx) { return ouvrable(ctx && ctx.etat && ctx.etat.ouvert); }
  function ouvrir(ctx, id) { ctx.poser({ ouvert: ouvrable(id) ? id : null, revele: false }); }
  function fermer(ctx) { ctx.poser({ ouvert: null, revele: false }); }
  function panneauDe(cle, type) { return C().panneaux.filter(function (p) { return p.maillon === cle && p.type === type; })[0] || null; }

  /* ---------- la chaîne : deux boucles et un retour ---------- */
  var L = 310, H = 210;
  var PLACES = { dicte: [45, 185], claude: [465, 185], fichiers: [465, 560], github: [1065, 560], pages: [1065, 185], tablettes: [1485, 185], supabase: [1485, 560] };
  var ZONES = { moi: [15, 130, 790, 665], ligne: [1035, 130, 790, 665] };
  var LIENS = [
    { pas: 1, d: 'M367,266 H430', pointe: [456, 266], vers: 'd' },            // je parle
    { pas: 1, d: 'M453,314 H390', pointe: [364, 314], vers: 'g' },            // il répond
    { pas: 1, d: 'M594,407 V524', pointe: [594, 550], vers: 'b' },            // il écrit
    { pas: 1, d: 'M646,548 V431', pointe: [646, 405], vers: 'h' },            // il relit
    { pas: 1, d: 'M453,665 H260 Q200,665 200,605 V431', pointe: [200, 405], vers: 'h' }, // je teste
    { pas: 2, d: 'M787,665 H1028', pointe: [1054, 665], vers: 'd', classe: 's-cha-saut' },
    { pas: 2, d: 'M1220,548 V431', pointe: [1220, 405], vers: 'h' },
    { pas: 3, d: 'M1387,266 H1450', pointe: [1476, 266], vers: 'd' },
    { pas: 3, d: 'M1473,314 H1410', pointe: [1384, 314], vers: 'g' },
    { pas: 3, d: 'M1614,407 V524', pointe: [1614, 550], vers: 'b' },
    { pas: 3, d: 'M1666,548 V431', pointe: [1666, 405], vers: 'h' },
    { pas: 4, d: 'M1640,175 V105 Q1640,45 1580,45 H260 Q200,45 200,105 V148', pointe: [200, 174], vers: 'b', classe: 's-cha-retour' }
  ];
  function chaine(d) {
    var e = d.etiquettes || {};
    var cases = (d.zones || []).map(function (z) {
      var p = ZONES[z.id];
      return { x: p[0], y: p[1], l: p[2], h: p[3], classe: 's-cha-zone', attrs: 'data-pas="' + z.pas + '"', html: '<span>' + esc(z.nom) + '</span>' };
    }).concat(d.noeuds.map(function (x) {
      var p = PLACES[x.cle];
      return { x: p[0], y: p[1], l: L, h: H, balise: 'button', classe: 's-cha-noeud', attrs: 'type="button" data-ouvre="m:' + esc(x.cle) + '" data-pas="' + x.pas + '"',
        html: '<span class="s-sch-icone" aria-hidden="true">' + esc(x.icone) + '</span><b>' + esc(x.nom) + '</b><i>' + esc(x.legende) + '</i>' };
    }), [
      { x: 215, y: 455, l: 240, h: 150, classe: 's-cha-mot', attrs: 'data-pas="1"', html: '<span>' + lignes(e.teste) + '</span>' },
      { x: 815, y: 530, l: 210, h: 110, classe: 's-cha-mot s-cha-mot-saut', attrs: 'data-pas="2"', html: '<span>' + lignes(e.saut) + '</span>' },
      { x: 1245, y: 425, l: 235, h: 106, classe: 's-cha-mot', attrs: 'data-pas="2"', html: '<span>' + lignes(e.minute) + '</span>' },
      { x: 500, y: 10, l: 840, h: 70, classe: 's-cha-mot s-cha-mot-retour', attrs: 'data-pas="4"', html: '<span>' + lignes(e.retour) + '</span>' }
    ]);
    return window.SEANCE_SCHEMA({ l: 1840, h: 800, large: 85, classe: 's-cha', liens: LIENS, cases: cases });
  }
  /* à venir (à peine visible), déjà là, ou qui arrive */
  function majSchema(racine, n) {
    Array.prototype.forEach.call(racine.querySelectorAll('.s-sch [data-pas]'), function (x) {
      var p = Number(x.getAttribute('data-pas'));
      x.classList.toggle('s-sch-cache', p > n);
      x.classList.toggle('s-sch-on', p <= n);
      x.classList.toggle('s-sch-neuf', p === n || (n === 4 && /^m:(dicte|tablettes)$/.test(x.getAttribute('data-ouvre') || '')));
      if (x.tagName === 'BUTTON') x.disabled = p > n;
    });
  }

  /* quatre gestes et un retour : « cette séance » ; trois : « je teste » */
  function cycle(liste, retour, o) {
    var l = o.l, h = o.h, t = o.trou, n = liste.length, W = n * l + (n - 1) * t, liens = [];
    for (var k = 1; k < n; k++) liens.push({ classe: 's-sch-on', vers: 'd', d: 'M' + ((k - 1) * (l + t) + l + 12) + ',' + h / 2 + ' h' + (t - 50), pointe: [k * (l + t) - 12, h / 2] });
    var x1 = W - l / 2, x2 = l / 2, y = h + 12, b = h + 110;
    liens.push({ classe: 's-sch-on s-cha-retour', vers: 'h', d: 'M' + x1 + ',' + y + ' V' + (b - 50) + ' Q' + x1 + ',' + b + ' ' + (x1 - 50) + ',' + b + ' H' + (x2 + 50) + ' Q' + x2 + ',' + b + ' ' + x2 + ',' + (b - 50) + ' V' + (y + 26), pointe: [x2, y] });
    var cases = liste.map(function (x, k) {
      return { x: k * (l + t), y: 0, l: l, h: h, classe: 's-cyc-case', html: (x.icone ? '<span class="s-sch-icone" aria-hidden="true">' + esc(x.icone) + '</span>' : '') + '<b>' + esc(x.nom) + '</b>', attrs: 'data-j="' + k + '"' };
    });
    if (retour) cases.push({ x: W / 2 - 220, y: b - 38, l: 440, h: 76, classe: 's-cha-mot s-cha-mot-retour s-sch-on', html: '<span>' + esc(retour) + '</span>' });
    return window.SEANCE_SCHEMA({ l: W, h: b + 42, large: o.large, classe: 's-cyc', liens: liens, cases: cases });
  }

  /* ---------- le panneau ouvert, par-dessus la diapo ---------- */
  function corpsMaillon(o) {
    var x = o.noeud, f = x.fiche || {}, lib = T().libelles || {};
    var faits = [['quoi', f.quoi], ['moi', f.moi], ['cout', f.cout]].filter(function (l) { return montrable(l[1]); });
    var suites = C().panneaux.filter(function (p) { return p.maillon === x.cle; });
    return '<div class="s-ouv-mai"><div class="s-ouv-mai-tete"><span aria-hidden="true">' + esc(x.icone) + '</span><h3>' + esc(x.nom) + '</h3>' +
        (montrable(x.chiffre) ? '<p><b>' + esc(x.chiffre) + '</b>' + esc(x.chiffreSous || '') + '</p>' : '') + '</div>' +
      '<dl>' + faits.map(function (l) { return '<div><dt>' + esc(lib[l[0]] || '') + '</dt><dd>' + esc(l[1]) + '</dd></div>'; }).join('') + '</dl></div>' +
      (suites.length ? '<p class="s-ouv-suites">' + suites.map(function (p) {
        return '<button type="button" data-ouvre="' + esc(p.id) + '"><span aria-hidden="true">' + esc(p.icone) + '</span> ' + esc(p.bouton) + '</button>';
      }).join('') + '</p>' : '');
  }
  function corpsAvis(it) {
    function liste(titre, items, classe, signe) {
      return '<div class="s-ouv-avis-col ' + classe + '"><h4><span aria-hidden="true">' + signe + '</span> ' + esc(titre) + '</h4><ul>' +
        (items || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    }
    return '<h3 class="s-ouv-panneau-titre">' + esc(it.titre) + ' <em>' + esc(it.sous) + '</em></h3>' +
      '<div class="s-ouv-avis">' + liste(it.pourTitre, it.pour, 's-ouv-avis-pour', '+') + liste(it.reservesTitre, it.reserves, 's-ouv-avis-contre', '−') + '</div>' +
      '<p class="s-ouv-chute">' + esc(it.chute) + '</p>';
  }
  function corpsCode(it) {
    var e = it.etiquettes || {};
    return '<h3 class="s-ouv-panneau-titre">' + esc(it.titre) + '</h3>' +
      '<div class="s-ouv-code"><div><h4><span aria-hidden="true">🎙️</span> ' + esc(e.dit) + '</h4><p class="s-ouv-code-dit">« ' + esc(it.demande) + ' »</p>' +
      '<h4><span aria-hidden="true">👀</span> ' + esc(e.donne) + '</h4><div class="s-ouv-code-vue"><div class="s-ouv-minuteur"></div></div></div>' +
      '<div><h4><span aria-hidden="true">🤖</span> ' + esc(e.ecrit) + '</h4><pre><code>' + esc((it.code || []).join('\n')) + '</code></pre></div></div>';
  }
  function corpsModeles(it) {
    return '<h3 class="s-ouv-panneau-titre">' + esc(it.titre) + '</h3>' +
      '<p class="s-ouv-demande">« ' + esc(it.demande) + ' »</p>' +
      '<div class="s-ouv-modeles">' + (it.modeles || []).map(function (m, i) {
        return '<figure class="s-ouv-modele" style="--j:' + i + '"><img src="' + esc(depuisFormation(m.img)) + '" alt="La page faite par ' + esc(m.nom) + '">' +
          '<figcaption><b>' + esc(m.nom) + '</b><span>' + esc(m.duree) + '</span><span>' + esc(m.cout) + '</span></figcaption></figure>';
      }).join('') + '</div>' +
      (montrable(it.pied) ? '<p class="s-ouv-pied">' + esc(it.pied) + '</p>' : '');
  }
  function corpsErreur(it, revele) {
    return '<h3 class="s-ouv-panneau-titre">' + esc(revele ? it.titreReponse : it.titre) + '</h3>' +
      '<div class="s-ouv-vues">' + (it.vues || []).map(function (v) {
        return '<figure class="s-ouv-vue' + (v.faux ? ' s-ouv-faux' : '') + '"><img src="' + esc(depuisFormation(v.img)) + '" alt="La Lune au dernier quartier, selon ' + esc(v.nom) + '">' +
          (revele ? '<span class="s-ouv-marque-vue" aria-hidden="true">' + (v.faux ? '✕' : '✓') + '</span>' : '') +
          '<figcaption><b>' + esc(v.nom) + '</b>' + (revele && montrable(v.mot) ? '<i>' + esc(v.mot) + '</i>' : '') + '</figcaption></figure>';
      }).join('') + '</div>' +
      (revele ? '<p class="s-ouv-pied">' + esc(it.pied) + '</p>'
        : '<p class="s-ouv-suites"><button type="button" data-revele>' + esc(it.boutonReponse || 'La réponse') + '</button></p>');
  }
  function corpsInterdits(it) {
    var c = it.commandes || null;
    return '<div class="s-ouv-panneau-tete">' +
        '<span class="s-ouv-panneau-icone" aria-hidden="true">' + esc(it.icone) + '</span>' +
        '<div><h3 class="s-ouv-panneau-titre">' + esc(it.titre || '') + '</h3>' +
        (montrable(it.sous) ? '<p class="s-ouv-panneau-sous">' + esc(it.sous) + '</p>' : '') + '</div>' +
      '</div>' +
      '<ul class="s-ouv-interdits">' + (it.fichiers || []).map(function (f, j) {
        return '<li style="--j:' + j + '"><span class="s-ouv-int-icone" aria-hidden="true">' + esc(f.icone) + '</span>' +
          '<b>' + esc(f.nom) + '</b>' + (montrable(f.ex) ? '<code>' + esc(f.ex) + '</code>' : '') + '</li>';
      }).join('') + '</ul>' +
      (c ? '<p class="s-ouv-commandes"><span class="s-ouv-cmd-n">' + esc(c.nombre) + '</span> ' + esc(c.texte) +
        (c.ex || []).map(function (e) { return ' <code>' + esc(e) + '</code>'; }).join('') + '</p>' : '');
  }
  /* avant / après : de vraies captures */
  function corpsAvantApres(it) {
    function cote(c, nom, classe) {
      var n = (c.images || []).length;
      return '<div class="s-aa-cote ' + classe + '"><h4><span>' + nom + '</span> ' + esc(c.texte) + '</h4><div class="s-aa-vues s-aa-' + esc(c.forme || 'larges') + ' s-aa-n' + n + '">' +
        (n ? c.images.map(function (x, j) {
          return '<figure style="--j:' + j + '"><div><img src="' + esc(imageAA(x)) + '" alt=""></div>' + (c.noms ? '<figcaption>' + esc(c.noms[j]) + '</figcaption>' : '') + '</figure>';
        }).join('') : '<span class="s-aa-icone" aria-hidden="true">' + esc(c.icone || '') + '</span>') + '</div></div>';
    }
    return '<h3 class="s-ouv-panneau-titre">' + esc(it.titre) + '</h3>' +
      '<div class="s-aa">' + cote(it.avant, 'Avant', 's-aa-avant') + '<span class="s-aa-fleche" aria-hidden="true">➜</span>' + cote(it.apres, 'Maintenant', 's-aa-apres') + '</div>';
  }
  function imageAA(nom) { return depuisFormation('seance/contenus/img/avant-apres/' + nom + '.webp'); }
  function panneau(o, revele) {
    var corps = o.type === 'maillon' ? corpsMaillon(o) : o.type === 'avis' ? corpsAvis(o) : o.type === 'code' ? corpsCode(o)
      : o.type === 'modeles' ? corpsModeles(o) : o.type === 'erreur' ? corpsErreur(o, revele) : o.type === 'avantapres' ? corpsAvantApres(o) : corpsInterdits(o);
    return '<section class="s-ouv-panneau s-ouv-panneau-' + esc(o.type) + (revele ? ' s-ouv-revele' : '') + '" aria-label="' + esc(o.titre) + '">' + corps +
      '<span class="s-ouv-croix" aria-hidden="true">✕</span></section>';
  }

  /* ---------- une diapo ---------- */
  function tuiles(liste, classe) {
    return '<div class="s-ouv-tuiles' + (classe ? ' ' + classe : '') + '">' + liste.map(function (c, j) {
      return '<div class="s-ouv-tuile" style="--j:' + j + '"><b>' + esc(c.valeur) + '</b><span>' + esc(c.libelle) + '</span></div>';
    }).join('') + '</div>';
  }
  function diapo(d) {
    var h = '<h2 class="s-ouv-titre">' + esc(titreDe(d)) + '</h2>';
    if (d.objectif) {
      h += '<p class="s-ouv-obj-phrase">' + esc(O().phrase) + '</p><ul class="s-ouv-obj-points">' + (O().points || []).map(function (p, j) {
        return '<li style="--j:' + j + '"><span aria-hidden="true">' + esc(p.icone) + '</span>' + esc(p.texte) + '</li>';
      }).join('') + '</ul>';
    } else if (d.leitmotiv) {
      h += '<div class="s-ouv-leit">' + d.leitmotiv.map(function (c, j) {
        return '<div class="s-ouv-leit-carte" style="--j:' + j + '"><span aria-hidden="true">' + esc(c.icone) + '</span><b>' + esc(c.texte) + '</b>' + (c.sous ? '<i>' + esc(c.sous) + '</i>' : '') + '</div>';
      }).join('') + '</div>' +
      '<div class="s-ouv-revers"><span>' + esc(d.revers.etiquette) + '</span><b>' + esc(d.revers.texte) + '</b><i>' + esc(d.revers.sous) + '</i></div>';
    } else if (d.noeuds) {
      h += '<div class="s-ouv-chaine-boite">' + chaine(d) + '</div>';
    } else if (d.cycle) {
      h += cycle(d.cycle, d.retour, { l: 390, h: 240, trou: 95, large: d.chiffres ? 72 : 86 }) +
        (d.chiffres ? tuiles(d.chiffres, 's-ouv-couts') : '');
      if (montrable(d.calcul)) h += '<p class="s-ouv-calcul">' + esc(d.calcul) + '</p>';
    } else if (d.idee) {
      var dessin = (window.SEANCE_DESSINS || {})[d.idee];
      h += (montrable(d.phrase) ? '<p class="s-ouv-phrase">' + esc(d.phrase) + '</p>' : '') +
        '<div class="s-ouv-dessin s-ouv-dessin-' + esc(d.idee) + '">' + (dessin ? dessin(d, { url: depuisFormation }) : '') + '</div>' +
        (montrable(d.question) ? '<p class="s-ouv-question">' + esc(d.question) + '</p>' : '') +
        (montrable(d.pied) ? '<p class="s-ouv-calcul">' + esc(d.pied) + '</p>' : '');
    } else if (d.maintenant) {
      h += '<p class="s-ouv-avant"><span>' + esc(d.avant.etiquette) + '</span>' + esc(d.avant.texte) + '</p>' +
        '<div class="s-ouv-apres"><span>' + esc(d.maintenant.etiquette) + '</span>' +
        cycle(d.maintenant.mots.map(function (m) { return { nom: m }; }), '', { l: 520, h: 170, trou: 110, large: 84 }) +
        '<p>' + esc(d.maintenant.sous) + '</p></div>';
    } else if (d.eclat) {
      h += '<p class="s-ouv-reponse">' + esc(d.reponse) + '</p>' + (d.suite || []).map(function (l, j) {
        return '<p class="s-ouv-suite" style="--j:' + j + '">' + esc(l) + '</p>';
      }).join('');
    } else if (d.mots) {
      h += '<div class="s-ouv-mots">' + d.mots.map(function (m, j) {
        return '<span style="--j:' + j + '">' + esc(m) + '</span>';
      }).join('') + '</div>';
      var couts = (d.couts || []).slice();
      if (d.abonnement && montrable(d.abonnement.valeur)) couts.push(d.abonnement);
      h += tuiles(couts, 's-ouv-couts');
      if (d.faut) h += '<p class="s-ouv-faut"><b>' + esc(d.faut.titre) + '</b>' + d.faut.points.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</p>';
      if (montrable(d.calcul)) h += '<p class="s-ouv-calcul">' + esc(d.calcul) + '</p>';
    }
    return '<section class="s-ouv-diapo s-ouv-d-' + esc(d.id) + (d.idee ? ' s-ouv-idee' : '') + (d.eclat ? ' s-ouv-eclat' : '') + '">' + h + '</section>';
  }

  /* où l'on en est : les trois parties, nommées, et leurs points */
  function fil(di) {
    var ds = C().diapos, ici = ds[di] ? ds[di].partie : '', vue = true;
    return '<ol class="s-ouv-fil">' + (C().parties || []).map(function (p, k) {
      var courante = p.id === ici;
      if (courante) vue = false;
      return '<li class="' + (courante ? 's-ouv-fil-ici' : (vue ? 's-ouv-fil-vu' : '')) + '"' + (courante ? ' aria-current="step"' : '') + '>' +
        '<span><b>' + (vue ? '✓' : k + 1) + '</b>' + esc(p.nom) + '</span><em aria-hidden="true">' + ds.map(function (d, j) {
          return d.partie !== p.id ? '' : '<i class="' + (j === di ? 's-ouv-ici' : (j < di ? 's-ouv-vu' : '')) + '"></i>';
        }).join('') + '</em></li>';
    }).join('') + '</ol>';
  }

  function surveiller(ctx, cle, rendre) {
    var der = null;
    function tic() { var c = cle(); if (c !== der) { der = c; rendre(c); } }
    tic();
    var t = setInterval(tic, 250);
    var offs = [ctx.surChangement, ctx.surEtat].map(function (f) { return typeof f === 'function' ? f(tic) : null; });
    return function () { clearInterval(t); offs.forEach(function (o) { if (typeof o === 'function') o(); }); };
  }

  /* rejouer les animations de la diapo : touche R, bouton du conducteur, ou
     un clic sur les cartes à l'écran */
  function rejouer(ctx) { ctx.poser({ rejoue: ((ctx.etat && ctx.etat.rejoue) || 0) + 1 }); }
  function echap(ctx) {
    function touche(e) {
      if (e.key === 'Escape' && ouvert(ctx)) { e.preventDefault(); fermer(ctx); return; }
      if ((e.key === 'r' || e.key === 'R') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) rejouer(ctx);
    }
    document.addEventListener('keydown', touche);
    return function () { document.removeEventListener('keydown', touche); };
  }

  function projeter(el, ctx) {
    el.classList.add('s-ouv');
    if (ctx.reduireMouvement) el.classList.add('s-ouv-calme');
    el.innerHTML = '<div class="s-ouv-scene"></div><div class="s-ouv-voile" hidden></div>';
    var scene = el.firstChild, voile = el.lastChild, der = { d: -1, copie: null, o: null, r: 0 };
    function cleCopie() { try { return localStorage.getItem('seance.copie') || ''; } catch (e) { return ''; } }

    function clic(e) {
      var b = e.target.closest ? e.target.closest('[data-ouvre], [data-revele], [data-rejoue]') : null;
      if (b && b.hasAttribute('data-revele')) ctx.poser({ revele: true });
      else if (b && b.hasAttribute('data-rejoue')) rejouer(ctx);
      else if (b) ouvrir(ctx, b.getAttribute('data-ouvre'));
      else if (ouvert(ctx)) fermer(ctx);
      // la barre d'espace doit continuer d'avancer après un clic à la souris
      if (b && e.detail > 0) b.blur();
    }
    el.addEventListener('click', clic);
    var offEchap = echap(ctx);
    var arret = surveiller(ctx, function () {
      var o = ouvert(ctx);
      return position(ctx) + '|' + (o ? o.id : '') + '|' + (ctx.etat.revele ? 1 : 0) + '|' + cleCopie().length + '|' + (ctx.etat.rejoue || 0);
    }, function () {
      var p = pas()[position(ctx)]; if (!p) { scene.innerHTML = ''; return; }
      var d = C().diapos[p.d], o = ouvert(ctx), copie = cleCopie().length, r = ctx.etat.rejoue || 0;
      if (p.d !== der.d || r !== der.r || (d.idee === 'feedback' && copie !== der.copie)) scene.innerHTML = diapo(d) + fil(p.d);
      if (p.n) majSchema(scene, p.n);
      if (o) voile.innerHTML = panneau(o, o.type === 'erreur' && !!ctx.etat.revele);
      voile.classList.toggle('s-ouv-voile-suite', !!o && der.o === o.id); // même panneau : pas de nouvelle entrée
      voile.hidden = !o;
      scene.classList.toggle('s-ouv-dessous', !!o);
      der = { d: p.d, copie: copie, o: o ? o.id : null, r: r };
    });
    return function () { arret(); offEchap(); el.removeEventListener('click', clic); };
  }

  /* ---------- tablette ---------- */
  /* Combien de maillons sont ouverts sur la tablette, d'après l'écran. */
  function ouvertsSurTablette(ctx) {
    var dc = indexChaine(), ns = noeudsChaine();
    if (T().suivre === false) return ns.length;
    var p = pas()[position(ctx)];
    if (!p || p.d < dc) return 0;
    if (p.d > dc) return ns.length;
    return ns.filter(function (x) { return x.pas <= p.n; }).length;
  }
  /* Combien d'idées ont déjà été montrées : elles s'ajoutent au fil de l'écran. */
  function ideesSurTablette(ctx) {
    if (T().suivre === false) return idees().length;
    var p = pas()[position(ctx)];
    if (!p) return 0;
    return C().diapos.filter(function (d, k) { return !!d.idee && k <= p.d; }).length;
  }
  function pasChaine(ctx) {
    var p = pas()[position(ctx)], dc = indexChaine();
    if (T().suivre === false || (p && p.d > dc)) return 9;
    return p && p.d === dc ? p.n : 0;
  }

  function participer(el, ctx) {
    var t = T(), lib = t.libelles || {};
    var dc = indexChaine();
    el.classList.add('s-ouv-tab');
    if (ctx.reduireMouvement) el.classList.add('s-ouv-calme');
    if (dc < 0) {
      el.innerHTML = '<div class="s-regardez"><span class="s-regardez-emoji" aria-hidden="true">👀</span><p>Regardez l’écran</p></div>';
      return;
    }
    var chaineD = C().diapos[dc], noeuds = chaineD.noeuds, etiq = chaineD.etiquettes || {};
    var vu = 0, nIdees = 0, niveau = 0, ouverte = -1, dejaOuverts = {}, retourFocus = null;

    el.innerHTML =
      '<div class="s-ouv-tab-scene">' +
        '<section class="s-ouv-tab-objectif" hidden></section>' +
        '<header class="s-ouv-tab-tete">' +
          '<h2 class="s-ouv-tab-titre">' + esc(t.titre || chaineD.titre || '') + '</h2>' +
          '<p class="s-ouv-tab-consigne" aria-live="polite"></p>' +
        '</header>' +
        '<div class="s-ouv-tab-chaine"></div>' +
        '<section class="s-ouv-tab-idees" hidden></section>' +
      '</div>' +
      '<div class="s-ouv-fiche-fond" hidden>' +
        '<div class="s-ouv-fiche" role="dialog" aria-modal="true" aria-labelledby="s-ouv-fiche-titre" tabindex="-1"></div>' +
      '</div>';
    var liste = el.querySelector('.s-ouv-tab-chaine');
    var consigne = el.querySelector('.s-ouv-tab-consigne');
    var blocObjectif = el.querySelector('.s-ouv-tab-objectif');
    var blocIdees = el.querySelector('.s-ouv-tab-idees');
    var fond = el.querySelector('.s-ouv-fiche-fond');
    var fiche = el.querySelector('.s-ouv-fiche');

    function maillon(x, k) {
      if (k >= vu) {
        return '<li class="s-ouv-tab-li s-ouv-tab-ferme">' +
          '<span class="s-ouv-tab-maillon" aria-disabled="true">' +
            '<span class="s-ouv-tab-emoji" aria-hidden="true">🔒</span>' +
            '<span class="s-ouv-tab-texte"><b>' + esc(t.verrou || '') + '</b></span>' +
          '</span></li>';
      }
      var neuf = T().suivre !== false && x.pas === niveau && !dejaOuverts[k];
      return '<li class="s-ouv-tab-li' + (neuf ? ' s-ouv-tab-neuf' : '') + '">' +
        '<button type="button" class="s-ouv-tab-maillon" data-k="' + k + '" aria-haspopup="dialog">' +
          '<span class="s-ouv-tab-emoji" aria-hidden="true">' + esc(x.icone) + '</span>' +
          '<span class="s-ouv-tab-texte"><b>' + esc(x.nom) + '</b>' +
            '<span>' + esc(x.legende || '') + '</span></span>' +
          (neuf ? '<span class="s-ouv-tab-pastille">' + esc(t.nouveau || '') + '</span>' : '') +
          '<span class="s-ouv-tab-chevron" aria-hidden="true">›</span>' +
        '</button></li>';
    }
    function plat(s) { return esc(String(s || '').replace(/\n/g, ' ')); }
    function rendreListe() {
      var avant = niveau === 0;
      blocObjectif.hidden = !(avant && O());
      if (!blocObjectif.hidden) {
        blocObjectif.innerHTML = '<h2>' + esc(O().titre) + '</h2><p>' + esc(O().phrase) + '</p><ul>' + (O().points || []).map(function (p) {
          return '<li><span aria-hidden="true">' + esc(p.icone) + '</span>' + esc(p.texte) + '</li>';
        }).join('') + '</ul>';
      }
      consigne.textContent = vu > 0 ? (t.consigne || '') : (t.attente || '');
      el.classList.toggle('s-ouv-tab-avant', avant);
      liste.innerHTML = (chaineD.zones || []).map(function (z, i) {
        var boucle = z.id === 'moi' ? etiq.teste : etiq.minute;
        return (i ? '<p class="s-ouv-tab-saut' + (niveau >= z.pas ? '' : ' s-ouv-tab-pasvu') + '"><span>' + plat(etiq.saut) + '</span></p>' : '') +
          '<section class="s-ouv-tab-zone s-ouv-tab-zone-' + esc(z.id) + (niveau >= z.pas ? '' : ' s-ouv-tab-pasvu') + '"><h3>' + esc(z.nom) +
            (boucle ? ' <span>' + (z.id === 'moi' ? '<i aria-hidden="true">↻</i> ' : '') + plat(boucle) + '</span>' : '') + '</h3><ol>' +
            noeuds.map(function (x, k) { return x.zone === z.id ? maillon(x, k) : ''; }).join('') + '</ol></section>';
      }).join('') + (niveau >= 4 ? '<p class="s-ouv-tab-retour"><span aria-hidden="true">↩</span> ' + plat(etiq.retour) + '</p>' : '');
      rendreIdees();
      // une fiche ouverte reste ouverte ; son bouton « suivant » suit les ouvertures
      if (ouverte >= 0) remplirFiche(ouverte);
    }

    function rendreIdees() {
      var items = idees().slice(0, nIdees).reverse(); // la dernière montrée en tête
      var surChaine = (pas()[position(ctx)] || {}).d === dc;
      el.classList.toggle('s-ouv-tab-idees-devant', !!items.length && !surChaine); // les idées passent devant la chaîne
      if (!items.length) { blocIdees.hidden = true; blocIdees.innerHTML = ''; return; }
      blocIdees.hidden = false;
      blocIdees.innerHTML = '<h3 class="s-ouv-tab-sous-titre">' + esc(t.idees || '') + '</h3>' +
        '<ul class="s-ouv-tab-idees-liste">' + items.map(function (it) {
          var lien = /^\d{1,2}$/.test(String(it.f || '')) ? depuisFormation('fiche.html?f=' + it.f) : '';
          var corps = '<span aria-hidden="true">' + esc(it.icone || '') + '</span><span>' + esc(it.titre || '') + '</span>';
          return '<li>' + (lien
            ? '<a href="' + esc(lien) + '" target="_blank" rel="noopener noreferrer">' + corps + '<span class="s-ouv-tab-ext" aria-hidden="true">↗</span></a>'
            : '<span class="s-ouv-tab-idee-sans">' + corps + '</span>') + '</li>';
        }).join('') + '</ul>';
    }

    function remplirFiche(k) {
      var x = noeuds[k], f = x.fiche || {}, it = panneauDe(x.cle, 'interdits'), mo = panneauDe(x.cle, 'modeles');
      var faits = [['quoi', f.quoi], ['moi', f.moi], ['cout', f.cout]].filter(function (l) { return montrable(l[1]); });
      var lien = f.lien && montrable(f.lien.url) ? f.lien : null;
      var suivant = k + 1 < vu;
      fiche.innerHTML =
        '<div class="s-ouv-fiche-tete">' +
          '<span class="s-ouv-fiche-emoji" aria-hidden="true">' + esc(x.icone) + '</span>' +
          '<h3 id="s-ouv-fiche-titre">' + esc(x.nom) + '</h3>' +
          '<button type="button" class="s-ouv-fermer" aria-label="' + esc(t.fermer || 'Fermer') + '">✕</button>' +
        '</div>' +
        (faits.length ? '<dl class="s-ouv-fiche-corps">' + faits.map(function (l) {
          return '<div class="s-ouv-fiche-ligne s-ouv-fiche-' + l[0] + '"><dt>' + esc(lib[l[0]] || '') + '</dt><dd>' + esc(l[1]) + '</dd></div>';
        }).join('') + '</dl>' : '') +
        (f.concret && f.concret.length ? '<div class="s-ouv-fiche-concret"><p class="s-ouv-fiche-dt">' + esc(f.concretTitre || lib.concret || '') + '</p>' +
          '<ul>' + f.concret.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></div>' : '') +
        (mo ? '<div class="s-ouv-fiche-modeles"><p class="s-ouv-fiche-dt">' + esc(lib.modeles || mo.titre || '') + '</p>' +
          '<div>' + (mo.modeles || []).map(function (m) {
            return '<a href="' + esc(depuisFormation(m.page)) + '" target="_blank" rel="noopener noreferrer"><img src="' + esc(depuisFormation(m.img)) + '" alt="" loading="lazy" decoding="async">' +
              '<b>' + esc(m.nom) + ' <span aria-hidden="true">↗</span></b><span>' + esc(m.duree) + ' · ' + esc(m.cout) + '</span></a>';
          }).join('') + '</div></div>' : '') +
        (it ? '<div class="s-ouv-fiche-interdits"><p class="s-ouv-fiche-dt">' + esc(lib.interdits || it.titre || '') + '</p>' +
          '<ul>' + (it.fichiers || []).map(function (fi) {
            return '<li><span aria-hidden="true">' + esc(fi.icone) + '</span> ' + esc(fi.nom) + '</li>';
          }).join('') + '</ul>' +
          (it.commandes ? '<p class="s-ouv-fiche-cmd">🚫 ' + esc(it.commandes.nombre) + ' ' + esc(it.commandes.texte) + '</p>' : '') +
          '</div>' : '') +
        '<div class="s-ouv-fiche-pied">' +
          (lien ? '<a class="s-ouv-plus" href="' + esc(depuisFormation(lien.url)) + '" target="_blank" rel="noopener noreferrer">' +
            (montrable(lien.texte) ? esc(lien.texte) : esc(t.plus || 'En savoir plus')) + ' <span aria-hidden="true">↗</span></a>' : '') +
          (f.autres || []).map(function (a) {
            return montrable(a.url) ? '<a class="s-ouv-plus s-ouv-plus-autre" href="' + esc(depuisFormation(a.url)) + '" target="_blank" rel="noopener noreferrer">' + esc(a.texte) + ' <span aria-hidden="true">↗</span></a>' : '';
          }).join('') +
          (suivant ? '<button type="button" class="s-ouv-suivant" data-suivant="' + (k + 1) + '">' + esc(t.suivant || 'Suivant') + ' <span aria-hidden="true">→</span></button>' : '') +
        '</div>';
    }

    function ouvrirFiche(k, depuis) {
      if (k < 0 || k >= vu) return;
      if (ouverte < 0) retourFocus = depuis || null;
      ouverte = k;
      var etaitNeuf = !dejaOuverts[k];
      dejaOuverts[k] = true;
      remplirFiche(k);
      fond.hidden = false;
      fiche.scrollTop = 0;
      el.classList.add('s-ouv-tab-fiche-ouverte');
      var b = fiche.querySelector('.s-ouv-fermer');
      if (b) b.focus();
      if (etaitNeuf) { // retire la pastille « Nouveau » sans perdre la fiche
        var li = liste.querySelector('[data-k="' + k + '"]');
        if (li) {
          var pa = li.querySelector('.s-ouv-tab-pastille');
          if (pa) pa.parentNode.removeChild(pa);
          if (li.parentNode) li.parentNode.classList.remove('s-ouv-tab-neuf');
        }
      }
    }
    function fermerFiche() {
      if (ouverte < 0) return;
      var k = ouverte;
      ouverte = -1;
      fond.hidden = true;
      fiche.innerHTML = '';
      el.classList.remove('s-ouv-tab-fiche-ouverte');
      var cible = liste.querySelector('[data-k="' + k + '"]') || retourFocus;
      if (cible && cible.focus) cible.focus();
      retourFocus = null;
    }

    function clic(e) {
      var b = e.target.closest ? e.target.closest('[data-k], [data-suivant], .s-ouv-fermer') : null;
      if (b && b.classList.contains('s-ouv-fermer')) { fermerFiche(); return; }
      if (b && b.hasAttribute('data-suivant')) { ouvrirFiche(Number(b.getAttribute('data-suivant')), null); return; }
      if (b && b.hasAttribute('data-k')) { ouvrirFiche(Number(b.getAttribute('data-k')), b); return; }
      if (e.target === fond) fermerFiche();
    }
    function touche(e) { if (e.key === 'Escape' && ouverte >= 0) { e.preventDefault(); fermerFiche(); } }
    el.addEventListener('click', clic);
    document.addEventListener('keydown', touche);

    var arret = surveiller(ctx, function () {
      return [Math.max(vu, ouvertsSurTablette(ctx)), Math.max(nIdees, ideesSurTablette(ctx)), Math.max(niveau, pasChaine(ctx)), // ce qui a été ouvert le reste
        (pas()[position(ctx)] || {}).d === dc ? 1 : 0].join('|');
    }, function (cle) {
      var parts = cle.split('|');
      vu = Number(parts[0]); nIdees = Number(parts[1]); niveau = Number(parts[2]);
      rendreListe();
    });
    return function () {
      arret();
      el.removeEventListener('click', clic);
      document.removeEventListener('keydown', touche);
    };
  }

  /* ---------- conducteur ---------- */
  function doutes(d) {
    var l = [];
    if (d.aVerifier) l.push('à vérifier');
    (d.noeuds || []).forEach(function (x) {
      var f = x.fiche || {};
      if (x.aVerifier) l.push(x.nom + ' : à vérifier');
      [['quoi', 'quoi'], ['moi', 'ce que j’en fais'], ['cout', 'coût']].forEach(function (c) { if (f[c[0]] && aCompleter(f[c[0]])) l.push(x.nom + ' : ' + c[1] + ' à compléter'); });
    });
    if (d.abonnement && aCompleter(d.abonnement.valeur)) l.push('abonnement à compléter (tuile masquée)');
    return l;
  }
  function notesDe(d) {
    return doutes(d).map(function (x) { return '<span class="s-ouv-cond-doute s-pas-projete">' + esc(x) + '</span> '; }).join('') +
      (d.notes ? '<p class="s-pas-projete">' + esc(d.notes) + '</p>' : '');
  }

  /* Charger une vraie réponse d'élève, sans nom : un fichier choisi sur cet
     ordinateur, gardé dans ce navigateur seulement (ouverture-idees.js). */
  function blocCopie() {
    var K = window.SEANCE_COPIE, c = K && K.lire();
    return '<p class="s-pas-projete s-ouv-cond-copie"><label class="s-ouv-cond-fichier">Charger une copie (sans nom)' +
      '<input type="file" accept="application/json,.json"></label> ' +
      '<button type="button" data-copie="effacer"' + (c ? '' : ' disabled') + '>Effacer</button> ' +
      '<span role="status">' + (c ? 'Une vraie réponse est chargée (' + c.versions.length + ' versions).' : 'À l’écran : l’exemple de mon cours de SNT.') + '</span></p>';
  }
  function brancherCopie(el) {
    var K = window.SEANCE_COPIE, bloc = el.querySelector('.s-ouv-cond-copie');
    if (!K || !bloc) return;
    var etat = bloc.querySelector('[role="status"]'), b = bloc.querySelector('button');
    bloc.querySelector('input').addEventListener('change', function () {
      var f = this.files && this.files[0];
      this.value = '';
      if (!f) return;
      if (f.size > 20000) { etat.textContent = 'Ce fichier est trop gros.'; return; }
      var r = new FileReader();
      r.onload = function () {
        try {
          K.ecrire(String(r.result));
          etat.textContent = 'Une vraie réponse est chargée (' + K.lire().versions.length + ' versions).'; b.disabled = false;
        } catch (e) { etat.textContent = 'Ce fichier n’a pas la bonne forme.'; }
      };
      r.readAsText(f);
    });
    b.addEventListener('click', function () { K.effacer(); b.disabled = true; etat.textContent = 'Effacée. À l’écran : l’exemple de mon cours de SNT.'; });
  }

  function conducteur(el, ctx) {
    el.classList.add('s-ouv-cond');
    function boutons(liste) {
      return '<div class="s-ouv-cond-rang">' + liste.map(function (o) {
        return '<button type="button" class="s-ouv-cond-ouvre" data-ouvre="' + esc(o.id) + '" aria-pressed="false">' +
          '<span aria-hidden="true">' + esc(o.icone) + '</span><b>' + esc(o.bouton) + '</b><small>Ouvrir</small></button>';
      }).join('') + '</div>';
    }
    var tous = ouvrables();
    el.innerHTML = '<div class="s-ouv-cond-tete"><p class="s-ouv-cond-pos" aria-live="polite"></p><button type="button" data-rejoue title="Touche R">↻ Rejouer l’animation</button></div>' +
      '<section class="s-ouv-cond-bloc"><h3>Ouvrir à l’écran</h3>' +
        boutons(tous.filter(function (o) { return o.type !== 'maillon' && o.type !== 'avantapres'; })) +
        boutons(tous.filter(function (o) { return o.type === 'maillon'; })) +
        '<h4 class="s-ouv-cond-sous">Tous les cours : avant, après</h4>' +
        boutons(tous.filter(function (o) { return o.type === 'avantapres'; })) +
        '<p class="s-ouv-cond-aide"><button type="button" data-revele hidden>Montrer la réponse</button> <span class="s-ouv-cond-note s-pas-projete"></span></p>' +
      '</section>' +
      '<section class="s-ouv-cond-bloc"><h3>Aller à une diapo</h3><div class="s-ouv-cond-parties">' + (C().parties || []).map(function (p) {
        return '<div><h4>' + esc(p.nom) + '</h4>' + C().diapos.map(function (d, k) {
          return d.partie !== p.id ? '' : '<button type="button" class="s-ouv-cond-diapo" data-diapo="' + k + '"><i>' + (k + 1) + '</i>' + esc(titreDe(d)) + '</button>';
        }).join('') + '</div>';
      }).join('') + '</div></section>' +
      '<section class="s-ouv-cond-bloc s-pas-projete"><h3>Pour cette diapo</h3><div class="s-ouv-cond-ici"></div></section>' +
      '<section class="s-ouv-cond-bloc s-pas-projete"><h3>Diapo « Des retours en permanence »</h3>' + blocCopie() + '</section>' +
      '<details class="s-pas-projete"><summary>Toutes les notes</summary><ol class="s-ouv-cond-liste">' + C().diapos.map(function (d) {
        return '<li><b>' + esc(titreDe(d)) + '</b> ' + notesDe(d) + '</li>';
      }).join('') + '</ol><ul class="s-ouv-cond-liste">' + C().panneaux.map(function (p) {
        return '<li><b>' + esc(p.bouton) + '</b><p>' + esc(p.notes || '') + '</p></li>';
      }).join('') + '</ul><p>Tablettes : ' + (T().suivre === false ? 'tous les maillons ouverts d’emblée.' : 'chaque maillon s’ouvre quand il apparaît à l’écran (réglage tablette.suivre).') + '</p></details>';
    brancherCopie(el);

    function clic(e) {
      var b = e.target.closest ? e.target.closest('[data-ouvre], [data-revele], [data-diapo], [data-rejoue]') : null;
      if (!b) return;
      if (b.hasAttribute('data-rejoue')) rejouer(ctx);
      else if (b.hasAttribute('data-diapo')) ctx.poser({ i: premierPas(Number(b.getAttribute('data-diapo'))), ouvert: null, revele: false });
      else if (b.hasAttribute('data-revele')) ctx.poser({ revele: !ctx.etat.revele });
      else {
        var id = b.getAttribute('data-ouvre'), o = ouvert(ctx);
        if (o && o.id === id) fermer(ctx); else ouvrir(ctx, id);
      }
    }
    el.addEventListener('click', clic);
    var offEchap = echap(ctx);
    var arret = surveiller(ctx, function () { var o = ouvert(ctx); return position(ctx) + '|' + (o ? o.id : '') + '|' + (ctx.etat.revele ? 1 : 0); }, function () {
      var liste = pas(), i = position(ctx), p = liste[i] || { d: 0, n: 0 }, d = C().diapos[p.d] || {}, o = ouvert(ctx);
      el.querySelector('.s-ouv-cond-pos').textContent = 'Diapo ' + (p.d + 1) + ' sur ' + C().diapos.length + ' · ' + titreDe(d) +
        (p.n ? ' · appui ' + p.n + ' sur ' + appuis(d).length + ' (' + appuis(d)[p.n - 1] + ')' : '');
      Array.prototype.forEach.call(el.querySelectorAll('[data-ouvre]'), function (b) {
        var ici = !!o && b.getAttribute('data-ouvre') === o.id;
        b.setAttribute('aria-pressed', ici ? 'true' : 'false');
        b.querySelector('small').textContent = ici ? '✕ Fermer' : 'Ouvrir';
      });
      Array.prototype.forEach.call(el.querySelectorAll('[data-diapo]'), function (b) {
        if (Number(b.getAttribute('data-diapo')) === p.d) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      var rep = el.querySelector('.s-ouv-cond-aide [data-revele]');
      rep.hidden = !(o && o.type === 'erreur');
      rep.textContent = ctx.etat.revele ? 'Cacher la réponse' : 'Montrer la réponse';
      el.querySelector('.s-ouv-cond-note').textContent = o ? (o.notes || 'Un clic à l’écran, Échap ou « Suivant » referme aussi.') : '« Suivant » n’ouvre aucun de ces panneaux. À l’écran, un clic sur une case l’ouvre.';
      el.querySelector('.s-ouv-cond-ici').innerHTML = notesDe(d);
    });
    return function () { arret(); offEchap(); el.removeEventListener('click', clic); };
  }

  /* Ce que montre l'écran, en mots : lu à voix haute sur la tablette (acces.js). */
  function decrire(ctx) {
    var p = pas()[position(ctx)];
    if (!p) return '';
    var d = C().diapos[p.d], l = [titreDe(d)], o = ouvert(ctx), revele = !!(ctx.etat && ctx.etat.revele);
    function dit(v) { if (montrable(v)) l.push(v); }
    if (o && o.type === 'maillon') { var f = o.noeud.fiche || {}; l = [o.titre]; dit(f.quoi); dit(f.moi); dit(f.cout); }
    else if (o) {
      l = [o.type === 'erreur' && revele ? o.titreReponse : o.titre]; dit(o.sous); dit(o.demande);
      (o.pour || []).concat(o.reserves || []).forEach(dit); dit(o.chute);
      (o.modeles || []).forEach(function (m) { l.push(m.nom + ' : ' + m.duree + ', ' + m.cout); });
      (o.vues || []).forEach(function (v) { l.push(v.nom + (revele && v.mot ? ' : ' + v.mot : ' : une image de la Lune')); });
      (o.fichiers || []).forEach(function (x) { l.push(x.nom); });
      if (o.type === 'avantapres') { l.push('Avant : ' + o.avant.texte, 'Maintenant : ' + o.apres.texte); }
      if (o.type !== 'erreur' || revele) dit(o.pied);
    } else if (d.objectif) { dit(O().phrase); (O().points || []).forEach(function (x) { dit(x.texte); }); }
    else if (d.leitmotiv) d.leitmotiv.concat([d.revers]).forEach(function (c) { l.push(c.texte, c.sous); });
    else if (d.noeuds) {
      d.noeuds.forEach(function (x) { if (x.pas <= p.n) l.push(x.nom + ' : ' + x.legende); });
      if (p.n >= 4) dit(d.etiquettes.retour);
    } else if (d.cycle) { d.cycle.forEach(function (x) { l.push(x.nom); }); dit(d.retour); }
    else if (d.maintenant) { l.push(d.avant.etiquette + ' : ' + d.avant.texte, d.maintenant.etiquette + ' : ' + d.maintenant.mots.join(' ')); dit(d.maintenant.sous); }
    else if (d.eclat) { l.push(d.reponse); (d.suite || []).forEach(dit); }
    else {
      dit(d.phrase);
      if (d.appuis) {
        l.push(d.avant.nom + ' : ' + d.avant.items.map(function (x) { return x.nom; }).join(', '));
        if (p.n >= 2) l.push(d.sequence.nom + ' : ' + d.sequence.briques.map(function (x) { return x.nom + ', ' + x.texte; }).join(' ; '));
        if (p.n >= 3) l.push(d.eleve.nom + ' : ' + d.eleve.texte, d.prof.nom + ' : ' + d.prof.texte);
        if (p.n >= 4) dit(d.etiquettes.retour);
      }
      (d.pistes || []).concat(d.outils || [], d.chemins || []).forEach(function (x) { l.push(x.nom + ' : ' + x.texte); });
      (d.cartes || []).forEach(function (c) { l.push(c.matiere + ' : ' + c.recto + ' ' + c.verso); });
      if (d.idee === 'feedback') (((window.SEANCE_COPIE && window.SEANCE_COPIE.lire()) || d).versions || []).forEach(function (v, j) { l.push('Version ' + (j + 1) + ' : ' + v.texte); dit(v.retour); });
      (d.limites || []).forEach(function (x) { dit(x.texte); });
      (d.mots || []).forEach(dit);
      (d.chiffres || d.couts || []).forEach(function (c) { if (montrable(c.valeur)) l.push(c.valeur + ' ' + c.libelle); });
      dit(d.question);
    }
    return l.filter(Boolean).map(function (s) { s = String(s).trim(); return /[.!?…]$/.test(s) ? s : s + '.'; }).join(' ');
  }

  function bouger(ctx, sens) {
    if (ouvert(ctx)) { fermer(ctx); return true; } // d'abord, refermer
    var i = position(ctx) + sens;
    if (i < 0 || i >= pas().length) return false;
    ctx.poser({ i: i });
    return true;
  }

  /* Les images de l'ouverture se chargent dès que la projection (ou le
     conducteur) est ouverte, pas au moment où la diapo arrive. */
  var gardees = [];
  function precharger() {
    if (window.Seance.role === 'participer' || gardees.length) return;
    var urls = {};
    (function chercher(x, dansAA) {
      if (typeof x === 'string') { if (/\.(webp|png|jpe?g)$/.test(x)) urls[depuisFormation(x)] = 1; else if (dansAA) urls[imageAA(x)] = 1; }
      else if (Array.isArray(x)) x.forEach(function (y) { chercher(y, dansAA); });
      else if (x && typeof x === 'object') Object.keys(x).forEach(function (k) { chercher(x[k], k === 'images'); });
    })([C().diapos, C().panneaux], false);
    gardees = Object.keys(urls).map(function (u) { var i = new Image(); i.src = u; if (i.decode) i.decode().catch(function () {}); return i; });
  }
  if (document.readyState === 'complete') setTimeout(precharger, 0); else window.addEventListener('load', precharger);

  window.Seance.enregistrer('ouverture', {
    decrire: decrire,
    projeter: projeter,
    participer: participer,
    conducteur: conducteur,
    enQuittant: { ouvert: null, revele: false }, // un panneau resté ouvert ne se rouvre pas au retour
    avancer: function (ctx) { return bouger(ctx, 1); },
    reculer: function (ctx) { return bouger(ctx, -1); }
  });
})();
