/* ============================================================
 *  ppp-correction.js — la page prof/point-par-point.html
 *  ------------------------------------------------------------
 *  · la classe : qui a commencé, envoyé, reçu sa note ; tous envoient,
 *    le professeur coche ceux qu'il note ;
 *  · une copie : réponses, attendus, contrôles automatiques, captures,
 *    points, mot du professeur, « rendre à l'élève » ;
 *  · l'entraînement Python (« Python pas à pas ») : ce que l'élève a
 *    travaillé, leçon par leçon. Jamais noté : il aide à commenter ;
 *  · les noms : déchiffrés ici avec le fichier clé du PC. La clé et les
 *    noms restent dans des variables : fermer l'onglet les efface.
 *  Les contrôles et les points proposés sont une aide : seuls comptent
 *  les points que le professeur valide.
 * ============================================================ */
(function (global) {
  'use strict';
  var doc = global.document, A = global.ProfAPI, B = global.PPP_BAREME, page = doc.getElementById('page');
  var TPS = Object.keys(B);
  var S = { classes: [], classe: null, tp: TPS[0], cle: null, attendus: {}, noms: {}, eleves: [], rendus: {}, brouillons: {}, python: {}, corr: {}, reglage: null, ouvert: null, sale: false, seuls: false };

  function el(tag, attrs) {
    var n = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k]; if (v == null || v === false) return;
      if (k === 'text') n.textContent = v; else if (k === 'class') n.className = v;
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) if (arguments[i] != null) n.append(arguments[i]);
    return n;
  }
  function v(x) { return String(Math.round(x * 100) / 100).replace('.', ','); }
  function date(iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' à ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }
  function enc(x) { return encodeURIComponent(x); }
  function msg(e) {
    if (e && /PGRST205|42P01/.test(e.message)) return 'Les tables de correction n\'existent pas encore en base : coller bdd/schema/070-tp-rendus.sql en entier dans le SQL Editor de Supabase.';
    return e && /SESSION/.test(e.message) ? 'Session expirée : recharge la page et reconnecte-toi.' : (e && e.message) || 'Erreur.';
  }
  function echec(e) { page.textContent = ''; page.append(el('p', { class: 'alerte', role: 'alert', text: msg(e) }), eleves()); }
  function eleves() { return el('p', {}, el('a', { href: '../outils/point-par-point/', text: 'Voir la page des élèves (aperçu, rien ne s\'enregistre)' })); }

  /* ---------- connexion ---------- */
  function porte(erreur) {
    var mail = el('input', { type: 'email', id: 'mail', autocomplete: 'username', required: true, style: 'width:100%' });
    var mdp = el('input', { type: 'password', id: 'mdp', autocomplete: 'current-password', required: true });
    var dire = el('p', { class: 'dire', role: 'alert', text: erreur || '' });
    var f = el('form', { class: 'porte' }, el('h2', { text: 'Espace du professeur' }), el('label', { for: 'mail' }, 'Adresse', mail), el('label', { for: 'mdp' }, 'Mot de passe', mdp), el('button', { class: 'btn fort' }, 'Se connecter'), dire);
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); dire.textContent = 'Un instant…';
      A.connexion(mail.value, mdp.value).then(demarrer).catch(function (e) { dire.textContent = e.message === 'PAS_ENSEIGNANT' ? 'Ce compte n\'est pas un compte enseignant.' : 'Adresse ou mot de passe refusé.'; });
    });
    page.textContent = ''; page.append(f);
  }

  /* ---------- la clé et les noms ---------- */
  function ouvrirCle(fichier) {
    return fichier.text().then(function (t) {
      var d = JSON.parse(t);
      if (!d.cle_privee) throw new Error('Ce fichier n\'est pas la clé des TP.');
      /* non extractable : même la page ne peut plus la ressortir */
      return global.crypto.subtle.importKey('jwk', d.cle_privee, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['decrypt']).then(function (k) {
        S.cle = k; S.attendus = d.attendus || {};
        return dechiffrer();
      });
    });
  }
  function dechiffrer() {
    if (!S.cle) return Promise.resolve();
    return Promise.all(S.eleves.map(function (e) {
      if (!e.chiffre) return null;
      var o = Uint8Array.from(global.atob(e.chiffre), function (c) { return c.charCodeAt(0); });
      return global.crypto.subtle.decrypt({ name: 'RSA-OAEP' }, S.cle, o).then(function (b) {
        var n = JSON.parse(new TextDecoder().decode(b)); S.noms[e.id] = { nom: String(n.n), prenom: String(n.p) };
      }).catch(function () { S.noms[e.id] = null; });
    }));
  }
  function nom(e) { var n = S.noms[e.id]; return n ? n.nom + ' ' + n.prenom : A.nomDe(e.pseudo); }

  /* ---------- lecture ---------- */
  function demarrer() {
    page.textContent = 'Chargement…';
    return A.lire('classes?select=id,code,libelle,actif,espace&espace=eq.pc2&order=code.asc').then(function (l) {
      S.classes = (l || []).filter(function (c) { return c.actif !== false; });
      if (!S.classes.length) { page.textContent = 'Aucune classe de physique-chimie de seconde n\'est rattachée à ce compte.'; return null; }
      S.classe = S.classes[0].id;
      return charger();
    }).catch(echec);
  }
  function charger() {
    S.ouvert = null; S.sale = false;
    page.textContent = 'Chargement…';      /* plus rien à cliquer pendant la lecture */
    /* d'abord finir d'écrire les cases cochées : sinon on relirait l'ancien choix */
    return file.then(function () { return A.lire('eleves_classes?select=eleves(id,pseudo,auth_id)&classe_id=eq.' + enc(S.classe)); }).then(function (l) {
      S.eleves = (l || []).map(function (x) { return x.eleves; }).filter(Boolean);
      var ids = '&eleve_id=in.(' + S.eleves.map(function (e) { return e.id; }).join(',') + ')';
      if (!S.eleves.length) ids = '&eleve_id=is.null';
      return Promise.all([
        A.lire('tp_rendus?select=id,eleve_id,version,envoye_le,nom_chiffre&tp=eq.' + S.tp + ids + '&order=version.desc'),
        A.lire('tp_corrections?select=*&tp=eq.' + S.tp + ids),
        A.lire('progression?select=eleve_id,cle,valeur,maj_le&domaine=eq.cours&cle=in.(' + S.tp + ',pc-tp-identite,pc-tp-python)' + ids),
        A.lire('tp_reglages?select=*&tp=eq.' + S.tp + '&classe_id=eq.' + enc(S.classe))
      ]);
    }).then(function (r) {
      S.rendus = {}; S.corr = {}; S.brouillons = {}; S.python = {}; S.noms = {};
      r[0].forEach(function (x) { (S.rendus[x.eleve_id] = S.rendus[x.eleve_id] || []).push(x); });
      r[1].forEach(function (x) { S.corr[x.eleve_id] = x; });
      var id = {};
      r[2].forEach(function (x) { if (x.cle === S.tp) S.brouillons[x.eleve_id] = x; else if (x.cle === 'pc-tp-python') S.python[x.eleve_id] = x; else id[x.eleve_id] = x.valeur && x.valeur.c; });
      S.eleves.forEach(function (e) { var d = S.rendus[e.id]; e.chiffre = id[e.id] || (d && d[0].nom_chiffre) || null; });
      S.reglage = r[3][0] || { classe_id: S.classe, tp: S.tp, evalue: false, ferme_le: null };
      /* un élève parti de la classe ne reste pas compté */
      S.choisis = (S.reglage.a_noter || []).filter(function (id) { return S.eleves.some(function (e) { return e.id === id; }); });
      if (!S.choisis.length) S.seuls = false;
      return dechiffrer();
    }).then(function () { trier(); peindre(); }).catch(echec);
  }
  function trier() { S.eleves.sort(function (a, b) { return nom(a).localeCompare(nom(b), 'fr', { numeric: true }); }); }
  /* ---------- les copies à noter ---------- */
  function choisi(e) { return S.choisis.indexOf(e.id) >= 0; }
  function montres() { return S.seuls ? S.eleves.filter(choisi) : S.eleves; }
  /* Un envoi après l'autre : le dernier clic est toujours le dernier écrit.
     Seule la colonne a_noter part : « évalué » et la date ne bougent pas. */
  var file = Promise.resolve();
  function garderChoix(dire) {
    var n = { classe_id: S.classe, tp: S.tp, a_noter: S.choisis.slice() };
    dire.textContent = 'Enregistrement…';
    file = file.then(function () { return A.ecrire('tp_reglages', n, true); })
      .then(function () { dire.textContent = 'Choix enregistré.'; }, function (e) { dire.textContent = 'Choix non enregistré : ' + msg(e); });
    return file;
  }
  function choisir(e, oui) {
    S.choisis = S.choisis.filter(function (id) { return id !== e.id; });
    if (oui) S.choisis.push(e.id);
  }
  function quitterCopie() { return !S.sale || global.confirm('Des points ne sont pas enregistrés. Quitter cette copie quand même ?'); }

  /* ---------- la classe ---------- */
  function peindre() {
    page.textContent = '';
    var ch = el('select', { id: 'ch-classe', onchange: function () { S.classe = ch.value; charger(); } });
    S.classes.forEach(function (c) { ch.append(el('option', { value: c.id, text: c.libelle })); }); ch.value = S.classe;
    var barre = el('div', { class: 'outils' }, el('label', { for: 'ch-classe' }, 'Classe', ch));
    TPS.forEach(function (t) { barre.append(el('button', { type: 'button', class: 'btn bascule', 'aria-pressed': String(t === S.tp), onclick: function () { S.tp = t; charger(); } }, B[t].nom + ' · ' + B[t].titre)); });
    var fic = el('input', { type: 'file', accept: '.json,application/json', id: 'fic-cle', class: 'sr', onchange: function () {
      if (!fic.files[0]) return;
      ouvrirCle(fic.files[0]).then(function () { trier(); peindre(); }).catch(function (e) { dire.textContent = e instanceof SyntaxError ? 'Ce fichier n\'est pas la clé des TP.' : msg(e); });
    } });
    var dire = el('span', { class: 'discret', role: 'status', text: S.cle ? 'Noms et réponses attendues ouverts, dans cet onglet seulement.' : 'Fichier « cle-tp-point-par-point.json », dans tes Documents.' });
    var cle = S.cle
      ? el('button', { type: 'button', class: 'btn', onclick: function () { S.cle = null; S.noms = {}; S.attendus = {}; trier(); peindre(); } }, 'Refermer les noms')
      : el('button', { type: 'button', class: 'btn fort', onclick: function () { fic.click(); } }, 'Ouvrir les noms avec la clé');
    page.append(barre, el('div', { class: 'outils' }, fic, cle, dire), eleves(), reglages(), tableau());
  }

  function reglages() {
    var r = S.reglage, ev = el('input', { type: 'checkbox', id: 'evalue' }), fe = el('input', { type: 'datetime-local', id: 'ferme' });
    ev.checked = r.evalue;
    if (r.ferme_le) { var d = new Date(r.ferme_le); fe.value = new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); }
    var dire = el('span', { class: 'discret', role: 'status' });
    var ok = el('button', { type: 'button', class: 'btn', onclick: function () {
      var n = { classe_id: S.classe, tp: S.tp, evalue: ev.checked, ferme_le: fe.value ? new Date(fe.value).toISOString() : null };
      A.ecrire('tp_reglages', n, true).then(function () { S.reglage = Object.assign({}, S.reglage, n); dire.textContent = 'Enregistré.'; }).catch(function (e) { dire.textContent = msg(e); });
    } }, 'Enregistrer');
    return el('div', { class: 'carte reglages-tp' }, el('label', { for: 'evalue' }, ev, 'Ce TP est évalué'), el('label', { for: 'ferme' }, 'Envois fermés après le', fe), ok, dire,
      el('span', { class: 'discret', text: 'Sans date, les envois restent ouverts.' }));
  }

  function avancement(e) {
    var b = S.brouillons[e.id], etat = b && b.valeur && b.valeur.etat; if (!etat) return '';
    var l = B[S.tp].elements, n = l.filter(function (x) { return global.PPP_FAIT(x, etat); }).length;
    return n + ' sur ' + l.length;
  }
  /* « Python pas à pas » : leçons finies, puis le détail */
  function lecons(e) { var x = S.python[e.id], etat = x && x.valeur && x.valeur.etat; return global.PPP_ENTRAINEMENT(etat && etat.py); }
  function entrainement(e) {
    var l = lecons(e), f = l.filter(function (x) { return x.finie; }).length, c = l.filter(function (x) { return x.commencee && !x.finie; }).length;
    return f || c ? f + ' leçon' + (f > 1 ? 's' : '') + ' sur ' + l.length + (c ? ', ' + c + ' commencée' + (c > 1 ? 's' : '') : '') : 'pas entraîné';
  }
  function detailPython(e) {
    var l = lecons(e), d = el('details', { class: 'carte entrainement' }, el('summary', {}, 'Entraînement Python : ' + entrainement(e) + ' (pas noté)'));
    var corps = el('tbody');
    l.forEach(function (x) {
      corps.append(el('tr', {}, el('td', { text: x.n + '. ' + x.titre }), el('td', { text: x.faits + ' sur ' + x.total + (x.essais > x.faits ? ', en ' + x.essais + ' essais' : '') }), el('td', { text: x.exo ? 'réussi' : x.commencee ? 'pas encore' : 'pas commencée' })));
    });
    d.append(el('div', { class: 't-large' }, el('table', { class: 't-gauche' }, el('thead', {}, el('tr', {}, el('th', { scope: 'col', text: 'Leçon' }), el('th', { scope: 'col', text: 'Questions validées' }), el('th', { scope: 'col', text: 'Exercice' }))), corps)));
    return d;
  }
  function tableau() {
    var z = el('div', { id: 'liste' }), corps = el('tbody'), envoyes = 0, notes = [], arendre = [];
    var dire = el('span', { class: 'discret', role: 'status' }), filtre = el('div', { class: 'outils' });
    function redessiner() { var n = tableau(); z.replaceWith(n); return n; }
    function filtrer(seuls) { return function () { S.seuls = seuls; redessiner().querySelector('.bascule[aria-pressed=true]').focus(); }; }
    function filtres() {
      var c = S.eleves.filter(choisi), rendus = c.filter(function (e) { return S.rendus[e.id]; }).length;
      filtre.textContent = '';
      filtre.append(
        el('button', { type: 'button', class: 'btn bascule', 'aria-pressed': String(!S.seuls), onclick: filtrer(false) }, 'Toute la classe (' + S.eleves.length + ')'),
        el('button', { type: 'button', class: 'btn bascule', 'aria-pressed': String(S.seuls), disabled: !c.length && !S.seuls, onclick: filtrer(true) }, 'Copies à noter (' + c.length + ')'),
        el('span', { class: 'discret', text: c.length ? rendus + ' envoyée' + (rendus > 1 ? 's' : '') + ' sur ' + c.length + '. Ce choix reste sur cette page.' : 'Coche les élèves que tu notes. Ce choix reste sur cette page.' }), dire);
    }
    /* un brouillon illisible ne doit pas fermer la page de toute la classe */
    function prudent(f, e) { try { return f(e); } catch (x) { return 'illisible'; } }
    S.eleves.forEach(function (e) {
      var d = S.rendus[e.id], c = S.corr[e.id];
      if (d) envoyes++;
      if (c && c.note != null) notes.push(+c.note);
      if (c && c.note != null && !c.rendu_le) arendre.push(e);
      if (S.seuls && !choisi(e)) return;
      var coche = el('input', { type: 'checkbox', 'aria-label': 'Noter la copie de ' + nom(e), onchange: function () { choisir(e, coche.checked); filtres(); garderChoix(dire); } });
      coche.checked = choisi(e);
      corps.append(el('tr', {}, el('td', { class: 'a-noter' }, el('label', {}, coche)),
        el('td', {}, el('button', { type: 'button', class: 'nom', onclick: function () { ouvrir(e); } }, nom(e)), S.noms[e.id] ? el('span', { class: 'discret', text: ' ' + e.pseudo }) : null),
        el('td', { text: prudent(avancement, e) || 'pas commencé' }),
        el('td', { text: prudent(entrainement, e) }),
        el('td', { text: d ? 'le ' + date(d[0].envoye_le) + (d.length > 1 ? ' (envoi n° ' + d[0].version + ')' : '') : '—' }),
        el('td', { text: c && c.note != null ? v(+c.note) + ' sur ' + v(+c.sur) : '—' }),
        el('td', { text: c && c.rendu_le ? 'rendue' : c && c.note != null ? 'à rendre' : c ? 'commencée' : '' }),
        el('td', { text: c && d && d[0].version > c.version ? 'nouvel envoi depuis la correction' : '' })));
    });
    filtres();
    z.append(el('p', {}, envoyes + ' copie' + (envoyes > 1 ? 's' : '') + ' envoyée' + (envoyes > 1 ? 's' : '') + ' sur ' + S.eleves.length + ' élèves' + (notes.length ? ', ' + notes.length + ' notée' + (notes.length > 1 ? 's' : '') + '.' : '.')), filtre,
      el('div', { class: 't-large' }, el('table', { id: 'classe-table' }, el('thead', {}, el('tr', {}, el('th', { scope: 'col', text: 'À noter' }), el('th', { scope: 'col', text: 'Élève' }), el('th', { scope: 'col', text: 'Brouillon rempli' }), el('th', { scope: 'col', text: 'Entraînement Python' }), el('th', { scope: 'col', text: 'Dernier envoi' }), el('th', { scope: 'col', text: 'Note' }), el('th', { scope: 'col', text: 'Correction' }), el('th', { scope: 'col', text: 'À voir' }))), corps)),
      el('div', { class: 'outils', style: 'margin-top:16px' },
        el('button', { type: 'button', class: 'btn', disabled: !arendre.length, onclick: function () {
          if (!global.confirm('Rendre ' + arendre.length + ' correction(s) ? Les élèves verront leur note, et ne pourront plus renvoyer ce TP.')) return;
          Promise.all(arendre.map(function (e) { return A.modifier('tp_corrections?eleve_id=eq.' + enc(e.id) + '&tp=eq.' + S.tp, { rendu_le: new Date().toISOString() }); })).then(charger).catch(function (x) { global.alert(msg(x)); });
        } }, 'Rendre toutes les corrections prêtes (' + arendre.length + ')'),
        el('button', { type: 'button', class: 'btn', disabled: !notes.length, onclick: exporter }, 'Exporter les notes (.csv)')));
    return z;
  }
  function exporter() {
    /* un champ qui commence par = + - @ serait lu comme une formule par le tableur */
    function c(t) { t = String(t == null ? '' : t).replace(/"/g, '""'); return '"' + (/^[=+\-@\t]/.test(t) ? '\'' : '') + t + '"'; }
    var l = [['Nom', 'Prénom', 'Identifiant', 'Note', 'Sur', 'Rendue'].join(';')];
    S.eleves.forEach(function (e) {
      var k = S.corr[e.id], n = S.noms[e.id]; if (!k || k.note == null) return;
      l.push([c(n ? n.nom : ''), c(n ? n.prenom : ''), c(e.pseudo), v(+k.note), v(+k.sur), k.rendu_le ? 'oui' : 'non'].join(';'));
    });
    var u = global.URL.createObjectURL(new global.Blob(['\ufeff' + l.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    var a = el('a', { href: u, download: B[S.tp].nom + '-notes.csv' }); doc.body.append(a); a.click(); a.remove();
    global.setTimeout(function () { global.URL.revokeObjectURL(u); }, 5000);
  }

  /* ---------- une copie ---------- */
  function ouvrir(e, version) {
    var d = S.rendus[e.id];
    S.ouvert = e;
    page.textContent = 'Chargement…';
    var r = d && (d.filter(function (x) { return x.version === version; })[0] || d[0]);
    (r ? A.lire('tp_rendus?select=contenu,version,envoye_le&id=eq.' + enc(r.id)).then(function (l) { return l[0]; }) : Promise.resolve(null))
      .then(function (x) { copie(e, x); global.scrollTo(0, 0); }).catch(function (x) { page.textContent = msg(x); });
  }
  function sha(blob) {
    return blob.arrayBuffer().then(function (b) { return global.crypto.subtle.digest('SHA-256', b); }).then(function (h) {
      return Array.prototype.map.call(new Uint8Array(h), function (o) { return o.toString(16).padStart(2, '0'); }).join('');
    });
  }
  function reponses(x, etat) {
    var z = el('div'), ch = etat.champs || {};
    var NOMS = { m34: 'M₃M₄ (m)', m67: 'M₆M₇ (m)', v34: 'v 3→4 (m/s)', v67: 'v 6→7 (m/s)', l34: 'flèche 3→4 (cm)', l67: 'flèche 6→7 (cm)', q6c: 'uniforme ?' };
    (x.champs || []).forEach(function (k) {
      var t = String(ch[k] == null ? '' : ch[k]).trim();
      z.append(el('p', { class: 'rep' + (t ? '' : ' vide') }, NOMS[k] ? el('strong', { text: NOMS[k] + ' : ' }) : null, t || 'pas de réponse'));
    });
    return z;
  }
  function controles(x, etat) {
    var l = [];
    var auto = global.PPP_CONTROLES[S.tp][x.code]; if (auto) l = auto(etat);
    if (x.py) {
      var phrases = {}, oks = (etat.py && etat.py.oks) || {};
      global.PPP_CHECKS[S.tp === 'pc-tp6' ? 'tp6' : 'tp7'].attendus.forEach(function (a) { phrases[a[0]] = a[1]; });
      l = l.concat(x.py.map(function (k) { return { t: phrases[k] || k, ok: !!oks[k] }; }));
    }
    return l;
  }
  function capture(x, e, etat) {
    var ph = etat.photos && etat.photos[x.photo], z = el('div');
    if (!ph) { z.append(el('p', { class: 'rep vide', text: 'rien d\'enregistré' })); return z; }
    var im = el('img', { alt: x.titre }), dit = el('p', { class: 'discret', text: 'Enregistré le ' + date(ph.le) + '.' });
    z.append(im, dit);
    if (ph.perimee) z.append(el('p', { class: 'alerte', text: 'L\'élève a modifié son travail après cet enregistrement, sans enregistrer de nouveau.' }));
    A.lireDepot(e.auth_id + '/' + S.tp + '/' + x.photo + '.jpg').then(function (b) {
      if (!b) { im.remove(); dit.textContent = 'L\'image n\'est plus dans le stockage.'; dit.className = 'alerte'; return null; }
      im.src = global.URL.createObjectURL(b);
      return sha(b).then(function (s) { if (s !== ph.sha) { dit.textContent = 'Attention : cette image a été enregistrée de nouveau après l\'envoi. Les contrôles à droite portent sur ce qui a été envoyé.'; dit.className = 'alerte'; } });
    }).catch(function () { dit.textContent = 'Image illisible : recharge la page.'; });
    return z;
  }
  function copie(e, rendu) {
    page.textContent = '';
    var b = B[S.tp], k = S.corr[e.id], points = Object.assign({}, k && k.points), l = montres(), i;
    if (l.indexOf(e) < 0) l = S.eleves;
    i = l.indexOf(e);
    S.sale = false;
    function aller(j) { return function () { if (quitterCopie()) ouvrir(l[j]); }; }
    var versions = null;
    if (S.rendus[e.id] && S.rendus[e.id].length > 1) {
      versions = el('select', { 'aria-label': 'Envoi affiché', onchange: function () { if (quitterCopie()) ouvrir(e, +versions.value); else versions.value = rendu.version; } });
      S.rendus[e.id].forEach(function (x) { versions.append(el('option', { value: x.version, text: 'Envoi n° ' + x.version + ', le ' + date(x.envoye_le) })); });
      versions.value = rendu.version;
    }
    var direChoix = el('span', { class: 'discret', role: 'status' });
    var coche = el('input', { type: 'checkbox', id: 'a-noter', onchange: function () { choisir(e, coche.checked); garderChoix(direChoix); } }); coche.checked = choisi(e);
    page.append(el('div', { class: 'copie-tete' },
      el('button', { type: 'button', class: 'btn', onclick: function () { if (quitterCopie()) charger(); } }, '← La classe'),
      el('h2', { text: nom(e) + ' — ' + b.nom }), el('label', { for: 'a-noter', class: 'noter' }, coche, 'À noter'), direChoix, versions,
      el('button', { type: 'button', class: 'btn', disabled: i <= 0, onclick: aller(i - 1) }, '◀ Précédent'),
      el('button', { type: 'button', class: 'btn', disabled: i >= l.length - 1, onclick: aller(i + 1) }, 'Suivant ▶')));
    var etat = rendu ? rendu.contenu : (S.brouillons[e.id] && S.brouillons[e.id].valeur.etat);
    if (!etat) { page.append(el('p', { text: 'Cet élève n\'a pas commencé ce TP.' }), detailPython(e)); return; }
    if (!rendu) page.append(el('div', { class: 'bandeau' }, el('p', { text: 'Brouillon en cours, rien n\'a été envoyé : il se lit, il ne se note pas encore.' })));
    else page.append(el('p', { class: 'discret', text: 'Envoyé le ' + date(rendu.envoye_le) + '.' }));
    page.append(detailPython(e));

    var total = el('b'), dire = el('span', { role: 'status' }), champs = {}, frappes = 0;
    function touche() { frappes++; S.sale = true; dire.textContent = 'Pas enregistré'; }
    function somme() { return Math.round(b.elements.reduce(function (s, x) { return s + (+points[x.code] || 0); }, 0) * 100) / 100; }
    function manque() { return b.elements.filter(function (x) { return x.pts && points[x.code] == null; }).length; }
    function maj() { var m = manque(); total.textContent = v(somme()) + ' sur ' + v(b.sur); reste.textContent = m ? m + ' élément' + (m > 1 ? 's' : '') + ' sans points' : 'tout est noté'; }
    function mettre(code, x) { if (x == null) delete points[code]; else points[code] = x; champs[code].value = x == null ? '' : x; touche(); maj(); }
    var reste = el('span'), mot = el('textarea', { maxlength: 2000, id: 'mot' }); mot.value = (k && k.commentaire) || '';
    mot.addEventListener('input', touche);
    function enregistrer(rendre) {
      if (rendre && manque() && !global.confirm(manque() + ' élément(s) sans points comptent zéro. Rendre quand même ?')) return;
      var n = { eleve_id: e.id, tp: S.tp, version: rendu.version, points: Object.assign({}, points), note: somme(), sur: b.sur, commentaire: mot.value.trim() || null, corrige_le: new Date().toISOString(),
        rendu_le: rendre === true ? new Date().toISOString() : rendre === false ? null : (k && k.rendu_le) || null };
      /* tant qu'il manque des points, pas de note : la classe ne la compte pas */
      if (manque() && rendre !== true) n.note = null;
      var avant = frappes;
      dire.textContent = 'Enregistrement…';
      A.ecrire('tp_corrections', n, true).then(function () {
        S.corr[e.id] = k = n; boutonRendre();
        /* des points ont changé pendant l'envoi : ils restent à enregistrer */
        if (frappes !== avant) { dire.textContent = 'Pas enregistré'; return; }
        S.sale = false; dire.textContent = n.rendu_le ? 'Enregistré, visible par l\'élève' : 'Enregistré, pas encore visible par l\'élève';
      })
        .catch(function (x) { dire.textContent = msg(x); });
    }
    var rendre = el('button', { type: 'button', class: 'btn', onclick: function () { enregistrer(!(k && k.rendu_le)); } });
    function boutonRendre() { rendre.textContent = k && k.rendu_le ? 'Reprendre la correction' : 'Rendre à l\'élève'; }
    boutonRendre();
    if (rendu) page.append(el('div', { class: 'total' }, total, reste, el('button', { type: 'button', class: 'btn fort', onclick: function () { enregistrer(); } }, 'Enregistrer'), rendre, el('button', { type: 'button', class: 'btn', onclick: function () { global.print(); } }, 'Imprimer'), dire));

    var codeMontre = false;
    b.elements.forEach(function (x) {
      var gauche = el('div'), droite = el('div'), l = controles(x, etat), att = (S.attendus[S.tp] || {})[x.code];
      if (x.champs) gauche.append(reponses(x, etat));
      if (x.photo) gauche.append(capture(x, e, etat));
      if (x.py && !codeMontre) {
        codeMontre = true;
        var py = etat.py || {};
        gauche.append(el('p', { class: 'discret', text: 'Le programme' + (py.codeVerifie && py.code !== py.codeVerifie ? ' (modifié depuis sa dernière exécution réussie)' : '') + ' :' }), el('pre', { text: py.code || 'pas de programme' }));
        if (py.codeVerifie && py.code !== py.codeVerifie) gauche.append(el('details', {}, el('summary', { text: 'La version vérifiée' }), el('pre', { text: py.codeVerifie })));
      }
      if (att) gauche.append(el('div', { class: 'attendu sans-impression' }, el('strong', { text: 'Attendu : ' }), att));
      if (l.length) {
        var ul = el('ul', { class: 'consignes' });
        l.forEach(function (c) { ul.append(el('li', { class: c.ok ? 'ok' : 'non' }, el('span', { class: 'coche', 'aria-hidden': 'true', text: c.ok ? '✓' : '✗' }), el('span', { class: 'sr', text: c.ok ? 'oui : ' : 'non : ' }), c.t)); });
        droite.append(ul);
      }
      if (rendu && x.pts) {
        var c = champs[x.code] = el('input', { type: 'number', min: 0, max: x.pts, step: 0.25, 'aria-label': 'Points, ' + x.titre }); c.value = points[x.code] == null ? '' : points[x.code];
        c.addEventListener('change', function () { var n = parseFloat(c.value); mettre(x.code, isNaN(n) ? null : Math.max(0, Math.min(x.pts, n))); });
        var ligne = el('div', { class: 'pts' }, c, el('span', { text: 'sur ' + v(x.pts) }),
          el('button', { type: 'button', class: 'btn', onclick: function () { mettre(x.code, 0); } }, '0'), el('button', { type: 'button', class: 'btn', onclick: function () { mettre(x.code, x.pts); } }, 'Tout'));
        /* une proposition seulement quand tout se contrôle, sans rien de rédigé */
        var redige = (x.champs || []).some(function (q) { return /^(q|p)/.test(q) && q !== 'q6c'; });
        if (l.length && !redige) {
          var prop = Math.round(x.pts * l.filter(function (q) { return q.ok; }).length / l.length * 4) / 4;
          ligne.append(el('button', { type: 'button', class: 'btn', onclick: function () { mettre(x.code, prop); } }, 'Proposé : ' + v(prop)));
        }
        droite.append(ligne);
      }
      page.append(el('section', { class: 'elem' }, el('h3', { text: x.titre }), gauche, droite));
    });
    if (rendu) { page.append(el('div', { class: 'q' }, el('label', { for: 'mot', text: 'Un mot pour l\'élève' }), mot)); maj(); }
  }

  global.addEventListener('beforeunload', function (ev) { if (S.sale) { ev.preventDefault(); ev.returnValue = ''; } });
  A.reprendre().then(demarrer, function () { porte(); });
})(window);
