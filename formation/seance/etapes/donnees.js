/* Étape « données » : ce que les collègues ont répondu au questionnaire Forms.
 *
 * Contenu : window.SEANCE_DONNEES_COLLEGUES (contenus/donnees-collegues.js,
 * RÉGÉNÉRÉ par _outils/formation/forms-agreger.py : des totaux, seuil de 5).
 * Projection : une diapo par question (→ / Espace), dans l'ordre du fichier.
 *   'unique' | 'multiple'  un graphique en barres (vert : le questionnaire)
 *   'duo'                  deux graphiques côte à côte (même échelle)
 *   'chiffres'             une rangée de grands nombres
 * Une question `direct: true` (ou listée dans options.direct du déroulé)
 * prend deux diapos : la salle répond d'abord sur tablette, sans voir de
 * chiffre, puis « Le questionnaire » (vert) et « La salle, aujourd’hui »
 * (saumon) côte à côte. Clé de réponse = id de la question ; choix
 * multiple : valeur = tableau.
 * Tant que `fictif` est vrai : bandeau « DONNÉES FICTIVES ».
 */
(function () {
  'use strict';
  if (!window.Seance || typeof window.Seance.enregistrer !== 'function') return;

  var AUTRES = /^autres?$/i;

  function donnees() {
    var d = window.SEANCE_DONNEES_COLLEGUES;
    if (!d || !Array.isArray(d.questions)) return { fictif: true, effectif: 0, questions: [] };
    return d;
  }

  function votable(q) { return q.type === 'unique' || q.type === 'multiple'; }

  function directs(ctx) {
    var opt = ctx && ctx.etape && ctx.etape.options;
    var liste = opt && Array.isArray(opt.direct) ? opt.direct : null;
    return donnees().questions.filter(function (q) {
      return votable(q) && (liste ? liste.indexOf(q.id) >= 0 : !!q.direct);
    });
  }

  function estDirect(ctx, q) {
    return directs(ctx).some(function (x) { return x.id === q.id; });
  }

  /* Les sous-diapos : [{q, mode: 'graphe'|'duo'|'chiffres'|'vote'|'comparer'}] */
  function diapos(ctx) {
    var out = [];
    donnees().questions.forEach(function (q) {
      if (estDirect(ctx, q)) {
        out.push({ q: q, mode: 'vote' });
        out.push({ q: q, mode: 'comparer' });
      } else if (q.type === 'duo' && q.gauche && q.droite) {
        out.push({ q: q, mode: 'duo' });
      } else if (q.type === 'chiffres' && Array.isArray(q.tuiles)) {
        out.push({ q: q, mode: 'chiffres' });
      } else if (votable(q)) {
        out.push({ q: q, mode: 'graphe' });
      }
    });
    return out;
  }

  function indice(ctx) {
    var n = diapos(ctx).length;
    var i = ctx.etat && typeof ctx.etat.i === 'number' ? ctx.etat.i : 0;
    return Math.max(0, Math.min(n - 1, i));
  }

  /* typographie française : espace insécable avant : ; ? ! % » et après « */
  function typo(s) {
    return String(s).replace(/ ([:;?!%»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  }

  function el(tag, cls, texte) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texte != null) e.textContent = typo(texte);
    return e;
  }

  function pct(n, total) {
    return total > 0 ? Math.round((100 * n) / total) : 0;
  }

  function pluriel(n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); }

  /* Modalités dans l'ordre d'affichage : échelle gardée, sinon décroissant ;
     « Autres » toujours en bas. */
  function rangees(q) {
    var mods = (q.modalites || []).slice();
    var autres = mods.filter(function (m) { return AUTRES.test(m.libelle); });
    mods = mods.filter(function (m) { return !AUTRES.test(m.libelle); });
    if (!q.ordonne) mods.sort(function (a, b) { return b.n - a.n; });
    return mods.concat(autres);
  }

  function enTete(q) {
    var top = null;
    (q.modalites || []).forEach(function (m) {
      if (!AUTRES.test(m.libelle) && (!top || m.n > top.n)) top = m;
    });
    return top;
  }

  function phrase(q) {
    if (q.phrase) return q.phrase;
    var top = enTete(q);
    if (!top) return q.intitule;
    var p = pct(top.n, q.effectif);
    return q.type === 'multiple'
      ? '« ' + top.libelle + ' » : ' + p + ' % d’entre vous'
      : '« ' + top.libelle + ' » arrive en tête : ' + p + ' %';
  }

  /* Réponses en direct → {libelle: n}, et le nombre de répondants. */
  function compterSalle(ctx, q) {
    var rep = (ctx.reponses && ctx.reponses(q.id)) || [];
    var compte = {};
    var repondants = 0;
    rep.forEach(function (r) {
      var v = Array.isArray(r.v) ? r.v : [r.v];
      v = v.filter(function (x) { return typeof x === 'string'; });
      if (!v.length) return;
      repondants++;
      v.forEach(function (x) { compte[x] = (compte[x] || 0) + 1; });
    });
    return { compte: compte, repondants: repondants };
  }

  function maxPct(lignes, total) {
    return lignes.reduce(function (m, x) { return Math.max(m, pct(x.n, total)); }, 1);
  }

  /* Un graphique en barres horizontales. lignes : [{libelle, n}], total ;
     serie : 'q' (questionnaire) | 'salle' ; echelle : le pourcentage qui
     remplit la piste (partagé entre deux panneaux). */
  function graphe(lignes, total, serie, animer, echelle) {
    echelle = echelle || maxPct(lignes, total);
    var g = el('div', 's-donnees-graphe s-donnees-serie-' + serie +
      (lignes.length > 6 ? ' s-donnees-serre' : lignes.length <= 4 ? ' s-donnees-ample' : ''));
    g.setAttribute('role', 'table');
    lignes.forEach(function (m, k) {
      var p = pct(m.n, total);
      var ligne = el('div', 's-donnees-ligne' + (AUTRES.test(m.libelle) ? ' s-donnees-autres' : ''));
      ligne.setAttribute('role', 'row');
      ligne.title = m.libelle + ' : ' + pluriel(m.n, 'réponse') + ' (' + p + ' %)';
      var lib = el('div', 's-donnees-libelle', m.libelle);
      lib.setAttribute('role', 'rowheader');
      var piste = el('div', 's-donnees-piste');
      piste.setAttribute('role', 'cell');
      var barre = el('div', 's-donnees-barre');
      barre.style.setProperty('--w', (p / echelle).toFixed(4));
      barre.style.setProperty('--k', k);
      barre.appendChild(el('span', 's-donnees-valeur', p + ' %'));
      piste.appendChild(barre);
      ligne.appendChild(lib);
      ligne.appendChild(piste);
      g.appendChild(ligne);
    });
    if (animer) {
      g.classList.add('s-donnees-depart');
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { g.classList.remove('s-donnees-depart'); });
      });
    }
    return g;
  }

  function titrePanneau(texte, serie) {
    var t = el('h3', 's-donnees-panneau-titre');
    t.appendChild(el('span', 's-donnees-pastille s-donnees-serie-' + serie));
    t.appendChild(document.createTextNode(typo(texte)));
    return t;
  }

  function bandeauFictif(parent) {
    if (!donnees().fictif) return;
    var b = el('div', 's-donnees-fictif');
    b.setAttribute('role', 'alert');
    b.appendChild(el('span', '', 'DONNÉES FICTIVES'));
    parent.appendChild(b);
  }

  function source() {
    var d = donnees();
    var t = 'Questionnaire Forms · ' + pluriel(d.effectif, 'réponse');
    if (d.periode) t += ' · ' + d.periode;
    return t;
  }

  /* ---------- projection ---------- */
  function projeter(racine, ctx) {
    racine.innerHTML = '';
    var scene = el('div', 's-donnees-scene');
    racine.appendChild(scene);
    var dernier = -1;
    var zoneSalle = null;
    var grapheQ = null;
    var titreComparer = null;
    var compteur = null;

    function dessiner() {
      var liste = diapos(ctx);
      var i = indice(ctx);
      var d = liste[i];
      scene.innerHTML = '';
      bandeauFictif(scene);
      zoneSalle = null; grapheQ = null; titreComparer = null; compteur = null;
      if (!d) {
        scene.appendChild(el('p', 's-donnees-titre', 'Pas encore de données'));
        return;
      }
      var q = d.q;
      var animer = !ctx.reduireMouvement;
      var tete = el('header', 's-donnees-tete');
      tete.appendChild(el('p', 's-donnees-question', q.intitule));
      var corps = el('div', 's-donnees-corps s-donnees-corps-' + d.mode);
      var pied = el('p', 's-donnees-pied', source());

      if (d.mode === 'vote') {
        tete.appendChild(el('h2', 's-donnees-titre', 'Et vous, aujourd’hui ?'));
        var v = el('div', 's-donnees-vote');
        v.appendChild(el('p', 's-donnees-consigne', 'Répondez sur votre tablette' +
          (q.type === 'multiple' ? ' · plusieurs choix possibles' : '')));
        compteur = el('p', 's-donnees-compteur');
        v.appendChild(compteur);
        corps.appendChild(v);
        pied.textContent = 'Les chiffres du questionnaire arrivent après votre réponse';
        majCompteur();
      } else if (d.mode === 'comparer') {
        titreComparer = el('h2', 's-donnees-titre', q.intitule);
        tete.appendChild(titreComparer);
        var duo = el('div', 's-donnees-duo');
        var gauche = el('section', 's-donnees-panneau');
        gauche.appendChild(titrePanneau('Le questionnaire', 'q'));
        gauche.appendChild(el('p', 's-donnees-effectif', pluriel(q.effectif, 'réponse')));
        grapheQ = graphe(rangees(q), q.effectif, 'q', animer, 100);
        gauche.appendChild(grapheQ);
        zoneSalle = el('section', 's-donnees-panneau');
        duo.appendChild(gauche);
        duo.appendChild(zoneSalle);
        corps.appendChild(duo);
        if (q.type === 'multiple') pied.textContent = source() + ' · plusieurs choix possibles';
        majSalle(animer);
      } else if (d.mode === 'duo') {
        tete.appendChild(el('h2', 's-donnees-titre', phrase(q)));
        var duo2 = el('div', 's-donnees-duo');
        var ech = Math.max(maxPct(rangees(q.gauche), q.gauche.effectif), maxPct(rangees(q.droite), q.droite.effectif));
        [q.gauche, q.droite].forEach(function (pan) {
          var s = el('section', 's-donnees-panneau');
          s.appendChild(titrePanneau(pan.titre, 'q'));
          s.appendChild(el('p', 's-donnees-effectif', pan.note || pluriel(pan.effectif, 'réponse')));
          s.appendChild(graphe(rangees(pan), pan.effectif, 'q', animer, ech));
          duo2.appendChild(s);
        });
        corps.appendChild(duo2);
      } else if (d.mode === 'chiffres') {
        tete.appendChild(el('h2', 's-donnees-titre', phrase(q)));
        var rangee = el('div', 's-donnees-tuiles' + (animer ? ' s-donnees-depart' : ''));
        q.tuiles.forEach(function (t, k) {
          var tu = el('div', 's-donnees-tuile');
          tu.style.setProperty('--k', k);
          tu.appendChild(el('p', 's-donnees-tuile-valeur', String(t.valeur)));
          tu.appendChild(el('p', 's-donnees-tuile-libelle', t.libelle));
          rangee.appendChild(tu);
        });
        corps.appendChild(rangee);
        if (animer) requestAnimationFrame(function () {
          requestAnimationFrame(function () { rangee.classList.remove('s-donnees-depart'); });
        });
      } else {
        tete.appendChild(el('h2', 's-donnees-titre', phrase(q)));
        corps.appendChild(graphe(rangees(q), q.effectif, 'q', animer));
        if (q.type === 'multiple') pied.textContent = source() + ' · plusieurs choix possibles';
      }
      scene.appendChild(tete);
      scene.appendChild(corps);
      var bas = el('footer', 's-donnees-bas');
      bas.appendChild(el('p', 's-donnees-pagination', (i + 1) + ' · ' + liste.length));
      bas.appendChild(pied);
      scene.appendChild(bas);
    }

    function majCompteur() {
      if (!compteur) return;
      var q = diapos(ctx)[indice(ctx)].q;
      var n = compterSalle(ctx, q).repondants;
      compteur.textContent = pluriel(n, 'réponse');
    }

    function lignesSalle(q, s) {
      var connues = rangees(q).map(function (m) { return m.libelle; });
      return connues.map(function (l) {
        if (AUTRES.test(l)) {
          var n = 0;
          Object.keys(s.compte).forEach(function (k) { if (connues.indexOf(k) < 0 || AUTRES.test(k)) n += s.compte[k]; });
          return { libelle: l, n: n };
        }
        return { libelle: l, n: s.compte[l] || 0 };
      });
    }

    function majSalle(animer) {
      if (!zoneSalle) return;
      var q = diapos(ctx)[indice(ctx)].q;
      var s = compterSalle(ctx, q);
      var lignes = lignesSalle(q, s);
      zoneSalle.innerHTML = '';
      zoneSalle.appendChild(titrePanneau('La salle, aujourd’hui', 'salle'));
      zoneSalle.appendChild(el('p', 's-donnees-effectif', pluriel(s.repondants, 'réponse')));
      var ech = Math.max(maxPct(rangees(q), q.effectif), maxPct(lignes, s.repondants));
      zoneSalle.appendChild(graphe(lignes, s.repondants, 'salle', animer, ech));
      if (grapheQ) Array.prototype.forEach.call(grapheQ.querySelectorAll('.s-donnees-barre'), function (b, k) {
        b.style.setProperty('--w', (pct(rangees(q)[k].n, q.effectif) / ech).toFixed(4));
      });
      /* phrase-titre : ce qu'on voit en comparant les deux têtes */
      var a = enTete(q);
      var b = null;
      lignes.forEach(function (m) { if (!AUTRES.test(m.libelle) && (!b || m.n > b.n)) b = m; });
      var exaequo = b ? lignes.filter(function (m) { return !AUTRES.test(m.libelle) && m.n === b.n; }).length > 1 : false;
      if (titreComparer) {
        var t;
        if (!s.repondants || !b || !b.n) t = q.intitule;
        else if (exaequo) t = 'Le questionnaire : « ' + (a ? a.libelle : '?') + ' ». La salle hésite encore';
        else if (a && a.libelle === b.libelle) t = 'En tête des deux côtés : « ' + a.libelle + ' »';
        else t = 'Le questionnaire : « ' + (a ? a.libelle : '?') + ' ». La salle : « ' + b.libelle + ' »';
        titreComparer.textContent = typo(t);
      }
    }

    /* mise à jour douce : les barres glissent vers leur nouvelle longueur */
    function majDouce() {
      if (!zoneSalle) { majCompteur(); return; }
      var ancien = zoneSalle.querySelectorAll('.s-donnees-barre');
      var largeurs = Array.prototype.map.call(ancien, function (b) { return b.style.getPropertyValue('--w'); });
      majSalle(false);
      var neuves = zoneSalle.querySelectorAll('.s-donnees-barre');
      if (ctx.reduireMouvement || !largeurs.length || neuves.length !== largeurs.length) return;
      Array.prototype.forEach.call(neuves, function (b, k) {
        var cible = b.style.getPropertyValue('--w');
        b.style.setProperty('--w', largeurs[k]);
        b.classList.add('s-donnees-glisse');
        requestAnimationFrame(function () { requestAnimationFrame(function () { b.style.setProperty('--w', cible); }); });
      });
    }

    function verifier() {
      var i = indice(ctx);
      if (i !== dernier) { dernier = i; dessiner(); }
    }

    dessiner();
    dernier = indice(ctx);
    var stop1 = ctx.surChangement ? ctx.surChangement(function () {
      var i = indice(ctx);
      if (i !== dernier) { dernier = i; dessiner(); return; }
      majDouce();
    }) : null;
    var stop2 = ctx.surCommande ? ctx.surCommande(function () { verifier(); }) : null;
    var minuterie = setInterval(verifier, 400);
    return function quitter() {
      clearInterval(minuterie);
      if (typeof stop1 === 'function') stop1();
      if (typeof stop2 === 'function') stop2();
    };
  }

  /* ---------- tablette ---------- */
  function participer(racine, ctx) {
    var cle = null;
    function regardez() {
      var r = el('div', 's-regardez s-donnees-regardez');
      var e = el('span', 's-regardez-emoji', '👀');
      e.setAttribute('aria-hidden', 'true');
      r.appendChild(e);
      r.appendChild(el('p', '', 'Regardez l’écran'));
      r.appendChild(el('p', 's-donnees-t-aide', 'Ce que vous avez répondu au questionnaire'));
      return r;
    }
    function dessiner() {
      var liste = diapos(ctx);
      var d = liste[indice(ctx)];
      var q = d && (d.mode === 'vote' || d.mode === 'comparer') ? d.q : null;
      var nouvelleCle = q ? q.id : '-';
      if (nouvelleCle === cle) return;
      cle = nouvelleCle;
      racine.innerHTML = '';
      if (!q) { racine.appendChild(regardez()); return; }
      var boite = el('div', 's-donnees-tablette');
      racine.appendChild(boite);
      boite.appendChild(el('h2', 's-donnees-t-question', q.intitule));
      var multiple = q.type === 'multiple';
      boite.appendChild(el('p', 's-donnees-t-aide', multiple ? 'Plusieurs choix possibles' : 'Un seul choix'));
      var choix = rangees(q).filter(function (m) { return !AUTRES.test(m.libelle); });
      var grille = el('div', 's-donnees-t-choix');
      grille.setAttribute('role', 'group');
      grille.setAttribute('aria-label', q.intitule);
      var mienne = ctx.maReponse ? ctx.maReponse(q.id) : undefined;
      var coches = Array.isArray(mienne) ? mienne.slice() : (typeof mienne === 'string' ? [mienne] : []);
      var merci = el('p', 's-donnees-t-merci');
      merci.setAttribute('aria-live', 'polite');
      function marquer() {
        Array.prototype.forEach.call(grille.children, function (b) {
          b.setAttribute('aria-pressed', coches.indexOf(b.dataset.v) >= 0 ? 'true' : 'false');
        });
        merci.textContent = coches.length ? 'C’est noté ✓ Regardez l’écran' : '';
      }
      choix.forEach(function (m) {
        var b = el('button', 's-donnees-t-bouton');
        b.type = 'button';
        b.dataset.v = m.libelle;
        b.appendChild(el('span', 's-donnees-t-coche'));
        b.appendChild(el('span', '', m.libelle));
        b.addEventListener('click', function () {
          if (multiple) {
            var k = coches.indexOf(m.libelle);
            if (k >= 0) coches.splice(k, 1); else coches.push(m.libelle);
            ctx.repondre(q.id, coches.slice());
          } else {
            coches = [m.libelle];
            ctx.repondre(q.id, m.libelle);
          }
          marquer();
        });
        grille.appendChild(b);
      });
      boite.appendChild(grille);
      boite.appendChild(merci);
      marquer();
    }
    dessiner();
    var stop = ctx.surCommande ? ctx.surCommande(function () { dessiner(); }) : null;
    var stop2 = ctx.surChangement ? ctx.surChangement(function () { dessiner(); }) : null;
    var minuterie = setInterval(dessiner, 600);
    return function quitter() {
      clearInterval(minuterie);
      if (typeof stop === 'function') stop();
      if (typeof stop2 === 'function') stop2();
    };
  }

  /* ---------- conducteur ---------- */
  function conducteur(racine, ctx) {
    function dessiner() {
      racine.innerHTML = '';
      var boite = el('div', 's-donnees-cond');
      var d = donnees();
      if (d.fictif) {
        boite.appendChild(el('p', 's-donnees-cond-alerte',
          '⚠ DONNÉES FICTIVES — à remplacer : python -X utf8 _outils/formation/forms-agreger.py <export>'));
      } else {
        boite.appendChild(el('p', 's-donnees-cond-ok', pluriel(d.effectif, 'réponse') +
          (d.periode ? ', ' + d.periode : '') + ' · agrégé le ' + (d.date || '?') + ' · seuil de ' + (d.seuil || 5)));
      }
      var liste = diapos(ctx);
      var i = indice(ctx);
      var ol = el('ol', 's-donnees-cond-liste');
      liste.forEach(function (x, k) {
        var li = el('li');
        var court = x.mode === 'chiffres' || x.mode === 'duo' ? (x.q.phrase || x.q.intitule) : x.q.intitule;
        var b = el('button', 's-donnees-cond-saut' + (k === i ? ' s-donnees-cond-ici' : ''),
          court + (x.mode === 'vote' ? ' — la salle répond' : x.mode === 'comparer' ? ' — côte à côte' : ''));
        b.type = 'button';
        if (k === i) b.setAttribute('aria-current', 'step');
        b.addEventListener('click', function () { aller(ctx, k); dessiner(); });
        li.appendChild(b);
        ol.appendChild(li);
      });
      boite.appendChild(ol);
      var ici = liste[i];
      if (ici) {
        var note = ici.mode === 'vote'
          ? 'La salle répond, aucun chiffre à l’écran. → quand le compteur ralentit.'
          : (ici.q.note || '');
        if (ici.mode === 'comparer' && ici.q.note) note = ici.q.note;
        if (note) boite.appendChild(el('p', 's-donnees-cond-note', note));
      }
      racine.appendChild(boite);
    }
    dessiner();
    var minuterie = setInterval(function () {
      var ici = racine.querySelector('.s-donnees-cond-ici');
      var k = Array.prototype.indexOf.call(racine.querySelectorAll('.s-donnees-cond-saut'), ici);
      if (k !== indice(ctx)) dessiner();
    }, 700);
    return function quitter() { clearInterval(minuterie); };
  }

  function aller(ctx, i) {
    ctx.poser({ i: i });
    if (ctx.commande) ctx.commande('sousdiapo', { i: i });
  }

  /* Faux participant : répond aux questions en direct, au hasard pondéré par
     le questionnaire (plausible), étalé sur une trentaine de secondes. */
  function simuler(p, ctx) {
    var alea = p && typeof p.alea === 'function' ? p.alea : Math.random;
    var out = [];
    directs(ctx).forEach(function (q, j) {
      var mods = rangees(q).filter(function (m) { return !AUTRES.test(m.libelle); });
      if (!mods.length || alea() < 0.12) return; // quelques-uns ne répondent pas
      var delai = Math.round(1500 + alea() * 28000) + j * 1000;
      if (q.type === 'multiple') {
        var v = mods.filter(function (m) { return alea() < Math.min(0.95, m.n / Math.max(1, q.effectif)); })
          .map(function (m) { return m.libelle; });
        if (!v.length) v = [mods[Math.floor(alea() * mods.length)].libelle];
        out.push([q.id, v, delai]);
      } else {
        var total = mods.reduce(function (s, m) { return s + m.n + 2; }, 0);
        var x = alea() * total;
        var pris = mods[mods.length - 1];
        for (var k = 0; k < mods.length; k++) { x -= mods[k].n + 2; if (x <= 0) { pris = mods[k]; break; } }
        out.push([q.id, pris.libelle, delai]);
      }
    });
    return out;
  }

  window.Seance.enregistrer('donnees', {
    qrCoin: false,   // le pied de la scène occupe le coin : pas de petit QR (l'adresse reste en tête)
    projeter: projeter,
    participer: participer,
    conducteur: conducteur,
    avancer: function (ctx) {
      var i = indice(ctx);
      if (i < diapos(ctx).length - 1) { aller(ctx, i + 1); return true; }
      return false;
    },
    reculer: function (ctx) {
      var i = indice(ctx);
      if (i > 0) { aller(ctx, i - 1); return true; }
      return false;
    },
    simuler: simuler
  });
})();
