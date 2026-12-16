/* ============================================================
   Démo 38 — le faux serveur du Correcteur.
   En vrai, l'appli tourne sur le PC de l'enseignant : une page servie
   par Python sur 127.0.0.1, qui lit et écrit des fichiers dans un
   dossier hors de tout dépôt. Ici, api() répond depuis la mémoire de la
   démo (Demo.lire / Demo.ecrire), et rien ne part sur le réseau.
   Les règles de modification sont recopiées de serveur.py.
   ============================================================ */
(function (global) {
  'use strict';
  var D = global.DONNEES38;

  function maintenant() {   /* repris de Correcteur/correcteur/serveur.py (maintenant) */
    var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
  var PAS = 0.25;
  function arrondir(x, bar) {   /* repris de Correcteur/correcteur/claude_lots.py (arrondir) */
    x = parseFloat(String(x).replace(',', '.'));
    if (isNaN(x)) return null;
    x = Math.round(x / PAS) * PAS;
    return Math.max(0, Math.min(Number(bar), x));
  }
  function critere(id) {
    var g = D.GRILLE.GRILLE.filter(function (x) { return x.id === id; })[0];
    if (!g) throw new Error('critère inconnu');
    return g;
  }

  /* repris de Correcteur/correcteur/serveur.py (modifier_correction), traduit en JS */
  function modifierCorrection(code, op) {
    var corr = D.corrections();
    if (D.COPIES.ordre.indexOf(code) < 0) throw new Error('copie inconnue');
    var cc = corr[code] = corr[code] || { lu: {}, res: {}, historique: [] };
    cc.historique = cc.historique || []; cc.lu = cc.lu || {}; cc.res = cc.res || {};
    var t = maintenant(), quoi = op.op, q, avant, valeur;
    if (quoi === 'lu') {
      q = String(op.q);
      if (!(q in D.GRILLE.QUESTIONS)) throw new Error('question inconnue');
      avant = cc.lu[q] || ''; valeur = String(op.valeur == null ? '' : op.valeur);
      if (valeur !== avant) {
        cc.lu[q] = valeur;
        (cc.lu_auteur = cc.lu_auteur || {})[q] = 'prof';
        var corrigeParIa = D.GRILLE.GRILLE.some(function (g) { return String(g.q) === q && (cc.res[g.id] || {}).auteur === 'ia'; });
        cc.a_recorriger = cc.a_recorriger || [];
        if (corrigeParIa && cc.a_recorriger.indexOf(q) < 0) cc.a_recorriger.push(q);
        cc.historique.push({ t: t, qui: 'prof', quoi: 'transcription Q' + q, avant: avant, apres: valeur });
        cc.valide = false;
      }
    } else if (quoi === 'res') {
      var g = critere(op.id), champ = op.champ;
      if (['pts', 'conseil', 'prof', 'st'].indexOf(champ) < 0) throw new Error('champ inconnu');
      var r = cc.res[g.id] = cc.res[g.id] || { pts: null, st: 'o', conseil: '', prof: '', auteur: 'prof' };
      valeur = op.valeur;
      if (champ === 'pts') valeur = (valeur == null || valeur === '') ? null : arrondir(valeur, g.bar);
      else if (champ === 'st') valeur = ['v', 'o', 'r'].indexOf(valeur) >= 0 ? valeur : 'o';
      else valeur = String(valeur || '');
      if (r[champ] !== valeur) {
        cc.historique.push({ t: t, qui: 'prof', quoi: g.id + ' ' + champ, avant: r[champ], apres: valeur });
        r[champ] = valeur;
        if (champ !== 'st') r.auteur = 'prof';
        if (champ === 'pts') {
          r.st = 'v'; q = String(g.q);
          if ((cc.a_recorriger || []).indexOf(q) >= 0) cc.a_recorriger.splice(cc.a_recorriger.indexOf(q), 1);
        }
        cc.valide = false;
      }
    } else if (quoi === 'vu') {
      q = String(op.q);
      if ((cc.a_recorriger || []).indexOf(q) >= 0) {
        cc.a_recorriger.splice(cc.a_recorriger.indexOf(q), 1);
        cc.historique.push({ t: t, qui: 'prof', quoi: 'Q' + q + ' : points maintenus' });
      }
    } else if (quoi === 'note') {
      avant = cc.note_finale;
      cc.note_finale = (op.valeur == null || op.valeur === '') ? null : arrondir(op.valeur, D.GRILLE.total);
      if (cc.note_finale !== avant) {
        cc.historique.push({ t: t, qui: 'prof', quoi: 'note finale', avant: avant, apres: cc.note_finale });
        cc.valide = false;
      }
    } else if (quoi === 'valider') {
      var note = arrondir(op.note, D.GRILLE.total);
      if (note === null) throw new Error('note finale manquante');
      cc.note_finale = note; cc.valide = true; cc.valide_le = t;
      cc.historique.push({ t: t, qui: 'prof', quoi: 'validation, note ' + note });
    } else if (quoi === 'devalider') {
      cc.valide = false;
      cc.historique.push({ t: t, qui: 'prof', quoi: 'validation retirée' });
    } else throw new Error('opération inconnue');
    Demo.ecrire('corrections', corr);
    return cc;
  }

  function evaluation() {
    var K = D.corrections(), o = D.COPIES.ordre;
    var ev = JSON.parse(JSON.stringify(D.EVAL));
    ev.grille = D.GRILLE;
    ev.stats = {
      copies: o.length,
      nommees: o.filter(function (c) { return D.NOMS.noms[c]; }).length,
      lues: o.filter(function (c) { return (K[c] || {}).lu_par_ia; }).length,
      validees: o.filter(function (c) { return (K[c] || {}).valide; }).length,
      pdf: 0
    };
    return ev;
  }

  /* La seule porte d'entrée, comme /api/ en vrai. */
  global.fauxApi = function (chemin, opts) {
    opts = opts || {};
    return new Promise(function (ok, ko) {
      try {
        var p = chemin.split('/'), rep;
        if (p[0] !== 'eval' || p[1] !== D.EVAL.id) throw new Error('Pas dans cette démo');
        if (p.length === 2) rep = evaluation();
        else if (p[2] === 'copies') rep = JSON.parse(JSON.stringify(D.COPIES));
        else if (p[2] === 'corrections') rep = D.corrections();
        else if (p[2] === 'noms') rep = JSON.parse(JSON.stringify(D.NOMS));
        else if (p[2] === 'correction' && opts.json) rep = modifierCorrection(p[3], opts.json);
        else throw new Error('Pas dans cette démo');
        ok(JSON.parse(JSON.stringify(rep)));
      } catch (e) { ko(e); }
    });
  };

  /* Les « photos » : en vrai, la page redressée, servie par l'appli, l'en-tête
     flouté (case « afficher les en-têtes » décochée). Ici, une page dessinée
     en SVG, visiblement fictive, à partir de ce que la copie porte. */
  function x(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  global.fausseVue = function (vid, flou) {
    var code = String(vid).split('-')[0], ecrit = D.ECRIT[code] || {}, nom = D.NOMS.noms[code] || '';
    var lignes = '', y = 250;
    Object.keys(D.GRILLE.QUESTIONS).forEach(function (q) {
      lignes += '<text x="60" y="' + y + '" font-family="Arial, sans-serif" font-size="22" fill="#333">' + q + '. ' + x(D.GRILLE.QUESTIONS[q]) + '</text>';
      lignes += '<text x="80" y="' + (y + 52) + '" font-family="Segoe Print, Comic Sans MS, cursive" font-size="25" fill="#1d3f8f">' + x(ecrit[q] || '') + '</text>';
      y += 170;
    });
    var tete = flou
      ? '<rect x="40" y="40" width="760" height="90" rx="6" fill="#8d96a3"/><text x="420" y="94" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#fff">en-tête flouté</text>'
      : '<rect x="40" y="40" width="760" height="90" rx="6" fill="none" stroke="#333"/><text x="60" y="80" font-family="Arial, sans-serif" font-size="18" fill="#333">Nom :</text><text x="140" y="82" font-family="Segoe Print, Comic Sans MS, cursive" font-size="24" fill="#1d3f8f">' + x(nom) + '</text>';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 1188"><rect width="840" height="1188" fill="#fdfdfb"/>' + tete +
      '<text x="420" y="185" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" font-weight="bold" fill="#222">' + x(D.EVAL.titre) + '</text>' + lignes +
      '<text x="420" y="1100" text-anchor="middle" font-family="Arial, sans-serif" font-size="40" fill="#c0392b" opacity=".35" transform="rotate(-20 420 1100)">COPIE FICTIVE</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };
})(window);
