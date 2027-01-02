/* ============================================================
 *  ppp-python.js — Python dans la page
 *  ------------------------------------------------------------
 *  Python (Pyodide) n'est PAS dans ce dépôt : 40 Mo. La page se sert de
 *  celui de Résonance, même adresse (mvanhoorde.github.io), donc aucun
 *  tiers :  /tutorat_pc_isaac/outils/python/py-worker.js  et l'éditeur
 *  /tutorat_pc_isaac/vendor/codemirror/. 🔴 Les déplacer là-bas casse
 *  l'atelier ici.
 *
 *  Le code de l'élève tourne dans un worker, jamais dans la page : la
 *  page détient sa session, le worker n'y a pas accès. Ce qui en revient
 *  est traité comme du texte.
 * ============================================================ */
(function (global) {
  'use strict';
  var PPP = global.PPP, el = PPP.el, doc = global.document;
  var BASE = (global.PPP_BASE_PYTHON || '/tutorat_pc_isaac/');
  var SECOURS = 9000;      /* au-delà, le worker est relancé */

  /* Les messages d'erreur du parcours vouvoient (terminale) ; ici, on
     tutoie. Liste fermée, relevée dans py-prelude.py. */
  var TU = [['Vous avez', 'Tu as'], ['Vous combinez', 'Tu combines'], ['Vous multipliez', 'Tu multiplies'], ['Vous utilisez', 'Tu utilises'],
    ['Vous demandez', 'Tu demandes'], ['vous ne pouvez plus vous servir', 'tu ne peux plus te servir'], ['vouliez-vous', 'voulais-tu'],
    ['Votre clavier', 'Ton clavier'], ['votre propre code', 'ton propre code'], ['Choisissez', 'Choisis'], ['choisissez', 'choisis'],
    ['Remplacez', 'Remplace'], ['Renommez', 'Renomme'], ['Écrivez', 'Écris'], ['écrivez', 'écris'], ['définissez', 'définis'],
    ['convertissez', 'convertis'], ['mettez', 'mets'], ['ne commencez pas', 'ne commence pas'],
    [/\b(donn|retap|tap|utilis|effac|align|ajout|vérifi|déplac|sépar|transform|relanc|recharg)ez\b/g, '$1e']];
  function tutoyer(t) {
    t = String(t || '');
    TU.forEach(function (r) { t = typeof r[0] === 'string' ? t.split(r[0]).join(r[1]) : t.replace(r[0], r[1]); });
    return t;
  }

  /* ---------- le moteur : un worker pour toute la page ---------- */
  var M = { w: null, etat: 'arret', runs: new Map(), seq: 0 };
  function voyant(t, e) { doc.querySelectorAll('.py-voyant').forEach(function (v) { v.textContent = t; v.dataset.etat = e; }); M.texte = t; }
  M.demarrer = function () {
    if (M.w) return;
    M.etat = 'charge'; voyant('Python se prépare… (plus long la première fois)', 'charge');
    try { M.w = new global.Worker(new global.URL(BASE + 'outils/python/py-worker.js', global.location.href), { type: 'module' }); }
    catch (e) { echec(); return; }
    M.w.onmessage = function (e) { recevoir(e.data); };
    M.w.onerror = function (e) { e.preventDefault(); echec(); };
  };
  function echec() {
    M.etat = 'echec'; voyant('Python n\'a pas démarré : recharge la page.', 'echec');
    M.runs.forEach(function (r) { r.fin({ echec: true }); }); M.runs.clear();
  }
  M.relancer = function (raison) {
    if (M.w) M.w.terminate();
    M.w = null;
    M.runs.forEach(function (r) { global.clearTimeout(r.secours); r.fin({ arrete: raison }); }); M.runs.clear();
    M.demarrer();
  };
  function recevoir(m) {
    if (m.type === 'statut') {
      if (m.etat === 'pret') { M.etat = 'pret'; voyant('Python est prêt', 'pret'); }
      else if (m.etat === 'echec') echec();
      return;
    }
    var r = M.runs.get(m.id);
    if (!r) return;
    if (m.type === 'out') r.g.sortie(m.flux, m.text);
    else if (m.type === 'figure') r.g.figure(m.png);
    else if (m.type === 'attente') r.g.attente(true);
    else if (m.type === 'attente-fin') r.g.attente(false);
    else if (m.type === 'debut') r.secours = global.setTimeout(function () { M.relancer('long'); }, SECOURS);
    else if (m.type === 'fin') { global.clearTimeout(r.secours); M.runs.delete(m.id); r.fin(m); }
  }
  M.executer = function (code, check, g) {
    M.demarrer();
    if (M.etat === 'echec') return Promise.resolve({ echec: true });
    var id = ++M.seq;
    return new Promise(function (ok) {
      M.runs.set(id, { g: g, fin: ok });
      /* _code : le programme lui-même, pour voir si sqrt ou un indice ont servi */
      M.w.postMessage({ type: 'run', id: id, code: code, mode: 'script', check: check ? '_code = ' + JSON.stringify(code) + '\n' + check : '', fichiers: [] });
    });
  };
  PPP.python = M;

  /* ---------- l'éditeur ---------- */
  var chargeCM = null;
  function codemirror() {
    if (!chargeCM) chargeCM = import(new global.URL(BASE + 'vendor/codemirror/codemirror-python.min.js', global.location.href).href).catch(function () { return null; });
    return chargeCM;
  }
  PPP.editeursPrets = codemirror;
  /* Le code se tape. On n'accepte en collage que ce que l'élève a copié
     dans un éditeur de la page (même règle que le parcours). */
  var copie = '';
  function propre(t) { return String(t || '').replace(/\r\n?/g, '\n').trim(); }

  function Editeur(hote, code, nom, surModif, lancer) {
    var self = { lire: function () { return zone.value; }, ecrire: function (c) { zone.value = c; }, erreur: function () {} };
    var zone = el('textarea', { class: 'code-simple', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', 'aria-label': nom, rows: 10 });
    zone.value = code; zone.addEventListener('input', function () { surModif(zone.value); });
    var cadre = el('div', { class: 'editeur' }, zone), touches = el('div', { class: 'touches', role: 'toolbar', 'aria-label': 'Touches de programmation' });
    hote.append(cadre, touches);
    function coller(ev) {
      var t = propre(ev.clipboardData && ev.clipboardData.getData('text/plain'));
      if (!t || t === propre(copie)) return false;
      ev.preventDefault(); PPP.dire(touches, 'Coller est désactivé : tape le code, c\'est comme ça qu\'on l\'apprend.');
      return true;
    }
    zone.addEventListener('paste', coller);
    codemirror().then(function (CM) {
      if (!CM) return;
      var poser = CM.StateEffect.define();
      var champ = CM.StateField.define({
        create: function () { return CM.Decoration.none; },
        update: function (d, tr) {
          d = d.map(tr.changes);
          if (tr.docChanged) d = CM.Decoration.none;
          tr.effects.forEach(function (e) {
            if (e.is(poser)) d = e.value ? CM.Decoration.set([CM.Decoration.line({ class: 'cm-ligne-erreur' }).range(tr.state.doc.line(e.value).from)]) : CM.Decoration.none;
          });
          return d;
        },
        provide: function (f) { return CM.EditorView.decorations.from(f); }
      });
      function noterCopie(v) { var q = v.state.selection.main; copie = q.empty ? v.state.doc.lineAt(q.head).text : v.state.sliceDoc(q.from, q.to); return false; }
      var depart = zone.value; zone.remove();
      var vue = new CM.EditorView({
        parent: cadre,
        state: CM.EditorState.create({
          doc: depart,
          extensions: [CM.lineNumbers(), CM.highlightSpecialChars(), CM.history(), CM.drawSelection(), CM.indentOnInput(), CM.bracketMatching(),
            CM.syntaxHighlighting(CM.classHighlighter), CM.python(), CM.indentUnit.of('    '), CM.EditorState.tabSize.of(4),
            /* une longue ligne passe dessous, avec un seul numéro : rien n'est caché */
            CM.EditorView.lineWrapping,
            CM.keymap.of([{ key: 'Mod-Enter', run: function () { lancer(); return true; } }].concat(CM.defaultKeymap, CM.historyKeymap)),
            champ,
            CM.EditorView.updateListener.of(function (u) { if (u.docChanged) surModif(u.state.doc.toString()); }),
            CM.EditorView.domEventHandlers({ paste: coller, copy: function (e, v) { return noterCopie(v); }, cut: function (e, v) { return noterCopie(v); } }),
            CM.EditorView.contentAttributes.of({ autocorrect: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': nom })]
        })
      });
      self.vue = vue;
      self.lire = function () { return vue.state.doc.toString(); };
      self.ecrire = function (c) { vue.dispatch({ changes: { from: 0, to: vue.state.doc.length, insert: c }, effects: poser.of(null) }); };
      self.erreur = function (n) { vue.dispatch({ effects: poser.of(n && n <= vue.state.doc.lines ? n : null) }); };
      ['(', ')', '[', ']', '\'', '#', '=', '.', ',', '+', '-', '*', '_', ':'].forEach(function (t) {
        var b = el('button', { type: 'button', class: 'touche', 'aria-label': 'Insérer ' + t, text: t });
        /* garder le clavier de l'iPad ouvert */
        b.addEventListener('pointerdown', function (ev) { ev.preventDefault(); });
        b.addEventListener('click', function () { vue.dispatch(vue.state.replaceSelection(t), { scrollIntoView: true, userEvent: 'input.type' }); vue.focus(); });
        touches.append(b);
      });
    });
    return self;
  }

  /* ---------- un bloc à exécuter : éditeur, sortie, vérifications ----------
     opts : { nom, code, check, attendus: [[code, phrase, tâche]], oks,
     surModif, surOks, surLance, numero } — numero(tâche) rend « 12. Écrire… » :
     les consignes se rangent alors sous leur tâche, et seule la tâche en
     cours montre son détail. */
  PPP.Bloc = function (hote, opts) {
    var enCours = false, oks = opts.oks || {};
    var bLancer = el('button', { type: 'button', class: 'btn fort', onclick: lancer }, '▶ Exécuter');
    var bArret = el('button', { type: 'button', class: 'btn', hidden: true, onclick: function () { M.relancer('stop'); } }, '■ Arrêter');
    var bDepart = el('button', { type: 'button', class: 'btn', onclick: function () {
      if (global.confirm('Revenir au programme de départ ? Ce que tu as tapé dans cet éditeur sera effacé.')) { ed.ecrire(self.depart); opts.surModif && opts.surModif(self.depart); }
    } }, '↺ Code de départ');
    var sortie = el('div', { class: 'sortie', role: 'log', 'aria-live': 'polite', hidden: true });
    var liste = el('ul', { class: 'consignes' });
    var zoneEd = el('div');
    hote.append(zoneEd, el('div', { class: 'barre' }, bLancer, bArret, bDepart, el('span', { class: 'py-voyant', 'data-etat': M.etat, text: M.texte || '' })), sortie);
    if (opts.attendus && opts.attendus.length) hote.append(el('p', { class: 'consignes-titre', text: 'Ce que ton programme doit faire' }), liste);
    var ed = Editeur(zoneEd, opts.code, opts.nom, function (c) { if (opts.surModif) opts.surModif(c); }, lancer);
    var self = { depart: opts.depart || opts.code, editeur: ed, oks: oks, lancer: lancer };

    function peindre() {
      liste.textContent = '';
      var groupe = null, ouvert = null;
      if (opts.numero) (opts.attendus || []).some(function (a) { if (!oks[a[0]]) { ouvert = a[2]; return true; } return false; });
      (opts.attendus || []).forEach(function (a) {
        if (opts.numero && a[2] !== groupe) {
          groupe = a[2];
          var fini = opts.attendus.every(function (b) { return b[2] !== groupe || oks[b[0]]; });
          liste.append(el('li', { class: 'groupe' + (fini ? ' ok' : groupe === ouvert ? ' maintenant' : '') }, el('span', { class: 'coche', 'aria-hidden': 'true', text: fini ? '✓' : groupe === ouvert ? '▸' : '○' }),
            el('span', { class: 'sr', text: fini ? 'fait : ' : 'à faire : ' }), opts.numero(groupe)));
        }
        if (opts.numero && a[2] !== ouvert) return;
        liste.append(el('li', { class: oks[a[0]] ? 'ok' : '' }, el('span', { class: 'coche', 'aria-hidden': 'true', text: oks[a[0]] ? '✓' : '○' }),
          el('span', { class: 'sr', text: oks[a[0]] ? 'fait : ' : 'à faire : ' }), a[1]));
      });
    }
    function ecrire(classe, t) {
      var d = sortie.lastElementChild;
      if (!d || d.className !== classe) { d = el(classe === 'out' ? 'pre' : 'p', { class: classe }); sortie.append(d); }
      d.append(t);
    }
    function lancer() {
      if (enCours) return;
      enCours = true; bLancer.disabled = true; bArret.hidden = false;
      /* le graphique gardé est toujours celui de ce programme-ci */
      self.figure = null; self.execute = ed.lire();
      if (opts.surLance) opts.surLance();
      sortie.hidden = false; sortie.textContent = ''; ed.erreur(null);
      var rien = true, attente = null;
      if (M.etat !== 'pret') { attente = el('p', { class: 'note', text: 'Python se prépare, ça peut prendre une minute la première fois…' }); sortie.append(attente); }
      M.executer(self.execute, opts.check, {
        sortie: function (flux, t) { if (attente) { attente.remove(); attente = null; } rien = false; ecrire(flux === 'out' ? 'out' : 'note', t); },
        figure: function (png) {
          if (attente) { attente.remove(); attente = null; }
          rien = false;
          var im = el('img', { class: 'figure', alt: 'Graphique tracé par ton programme' });
          im.src = global.URL.createObjectURL(new global.Blob([png], { type: 'image/png' }));
          sortie.append(im); self.figure = im;
        },
        attente: function (oui) {
          if (oui && !attente) { attente = el('p', { class: 'note', text: 'Chargement des outils de graphique…' }); sortie.append(attente); }
          else if (!oui && attente) { attente.remove(); attente = null; }
        }
      }).then(function (f) {
        enCours = false; bLancer.disabled = false; bArret.hidden = true;
        if (attente) attente.remove();
        if (f.echec) { ecrire('erreur', 'Python est indisponible : recharge la page.'); return; }
        if (f.arrete) { ecrire('erreur', f.arrete === 'stop' ? 'Programme arrêté.' : 'Le programme tournait trop longtemps : il a été arrêté.'); return; }
        if (f.erreur) {
          ed.erreur(f.erreur.ligne);
          sortie.append(el('div', { class: 'erreur' },
            el('p', {}, el('strong', { text: (f.erreur.ligne ? 'Ligne ' + f.erreur.ligne + ' : ' : '') }), 
              /* 0,007 est lu « 0 » puis « 007 » : l'erreur la plus fréquente ici */
              /leading zeros/.test(f.erreur.brut) ? 'un nombre à virgule s\'écrit avec un point : 0.007, et non 0,007 ni 0007.' : tutoyer(f.erreur.court)),
            el('p', { class: 'brut', text: 'Message de Python : ' + f.erreur.brut })));
          self.figure = null;
          if (opts.surOks) opts.surOks({}, true);
          return;
        }
        if (rien) ecrire('note', 'Le programme s\'est exécuté sans rien afficher.');
        (f.remarques || []).forEach(function (r) { sortie.append(el('p', { class: 'note', text: tutoyer(r) })); });
        if (opts.check) {
          var neuf = {};
          ((f.verdict && f.verdict.oks) || []).forEach(function (k) { neuf[k] = true; });
          Object.keys(oks).forEach(function (k) { delete oks[k]; });
          Object.assign(oks, neuf); peindre();
          /* pas d'indice pour le programme de départ : rien n'a encore été essayé */
          if (f.verdict && f.verdict.indice && self.execute.trim() !== self.depart.trim()) sortie.append(el('p', { class: 'indice' }, el('strong', { text: 'Pour avancer : ' }), f.verdict.indice));
          if (opts.surOks) opts.surOks(neuf, false);
        }
      });
    }
    peindre();
    return self;
  };

  /* ---------- les petits essais du cours ----------
     <pre class="essai">code</pre> : modifiable, un bouton, une sortie. */
  PPP.brancherEssais = function (racine) {
    racine.querySelectorAll('pre.essai').forEach(function (p) {
      var hote = el('div', { class: 'essai' }), code = p.textContent.replace(/^\n+|\s+$/g, '');
      p.replaceWith(hote);
      hote.append(el('p', { class: 'essai-titre', text: 'Essaie : exécute, puis change une valeur et recommence' }));
      PPP.Bloc(hote, { nom: 'Exemple à modifier', code: code });
    });
  };
})(window);
