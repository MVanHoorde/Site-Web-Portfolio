/* ============================================================
 *  ppp-commun.js — « Point par point » : session, enregistrement,
 *  nom chiffré, réponses, captures.
 *  ------------------------------------------------------------
 *  RIEN SANS COMPTE. La page n'affiche aucun contenu tant qu'un élève
 *  inscrit dans une classe de PC de 2nde n'est pas connecté : son
 *  travail doit pouvoir être envoyé. Exception : le professeur
 *  connecté à son tableau de bord voit tout, sans rien enregistrer.
 *  Et l'adresse « ?demo » ouvre la même page sans compte, pour la montrer
 *  à des collègues : rien ne part, tout s'efface à la fermeture. Seule
 *  la fenêtre Nouveautés des enseignants y mène, aucune page d'élève.
 *
 *  OÙ VA LE TRAVAIL
 *   · brouillon : table progression, domaine 'cours', clés pc-tp6,
 *     pc-tp7, pc-tp-python, pc-tp-identite (préfixe pc- : famille PC,
 *     bdd/schema/018) ;
 *   · captures : stockage « depots », dossiers pc-tp6 et pc-tp7 (025) ;
 *   · envoi : fonction tp_envoyer, table tp_rendus (070).
 *  Rien dans le localStorage, sauf la session (progression.js).
 *
 *  LE NOM est chiffré ici, avant de partir (RSA-OAEP, clé publique de
 *  cle-publique.js). La clé qui le relit est sur le PC du professeur.
 *
 *  URL_PROJET et CLE_ANON sont dupliquées de progression.js, qui
 *  n'expose pas d'appel générique ; _outils/tests/ppp-page.py vérifie
 *  qu'elles sont identiques.
 * ============================================================ */
(function (global) {
  'use strict';
  var URL_PROJET = 'https://ztyvuiaohxekuyjeoaxz.supabase.co';
  var CLE_ANON   = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp0eXZ1aWFvaHhla3V5amVvYXh6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ1NDQzNTIsImV4cCI6MjEwMDEyMDM1Mn0.iBBZiAIec0hSxzAU8FKNe6AO-HeysuxBKXduURBP7Hc';

  var doc = global.document;
  var P = global.Progression;
  var CLES = ['pc-tp6', 'pc-tp7', 'pc-tp-python'];

  var PPP = global.PPP = {
    mode: null,            /* 'eleve' | 'prof' | 'demo' : seul 'eleve' enregistre et envoie */
    pseudo: '',
    identite: null,        /* { c: texte chiffré, le } */
    etats: {},             /* un état par clé */
    copies: {},            /* réponse de tp_ma_copie par TP */
    surChangement: []      /* fonctions appelées après chaque modification */
  };

  /* ---------- petits outils ---------- */
  PPP.el = function (tag, attrs) {
    var n = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'text') n.textContent = v;
      else if (k === 'class') n.className = v;
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) if (arguments[i] != null) n.append(arguments[i]);
    return n;
  };
  /* « 1,24 » ou « 1.24 » → 1.24 ; tout le reste → null */
  PPP.nombre = function (t) {
    t = String(t == null ? '' : t).replace(/[\s\u00a0\u202f]/g, '').replace('\u2212', '-').replace(',', '.');
    return /^-?\d+(\.\d+)?$/.test(t) ? parseFloat(t) : null;
  };
  /* « −0,000 » ne veut rien dire : un zéro n'a pas de signe */
  PPP.virgule = function (x, n) { return x.toFixed(n).replace(/^-(0(\.0*)?)$/, '$1').replace('.', ',').replace('-', '\u2212'); };
  PPP.date = function (iso) {
    var d = new Date(iso);
    return isNaN(d) ? '' : d.toLocaleDateString('fr-FR') + ' à ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  /* ---------- appels à la base ---------- */
  function jeton() {
    try { return JSON.parse(global.localStorage.getItem('snt.session') || 'null').access_token; } catch (e) { return null; }
  }
  function rpc(nom, corps) {
    /* une lecture par le client commun renouvelle d'abord un jeton expiré */
    return P.lire('cours', 'pc-tp-identite', { strict: true }).then(function () {
      return global.fetch(URL_PROJET + '/rest/v1/rpc/' + nom, {
        method: 'POST',
        headers: { apikey: CLE_ANON, Authorization: 'Bearer ' + jeton(), 'Content-Type': 'application/json' },
        body: JSON.stringify(corps || {})
      });
    }).then(function (r) {
      return r.text().then(function (t) {
        var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) { d = null; }
        if (r.ok) return d;
        /* la fonction n'existe pas dans la base : bdd/schema/070 pas encore passé */
        if (r.status === 404) d = { message: 'ENVOI_FERME', hint: 'Les envois ne sont pas encore ouverts. Ton travail est bien enregistré : tu l\'enverras plus tard.' };
        var e = new Error((d && (d.hint || d.message)) || 'L\'envoi n\'est pas passé (' + r.status + ').');
        e.code = d && d.message; e.statut = r.status;
        throw e;
      });
    });
  }

  /* ---------- enregistrement du brouillon ---------- */
  var sales = {}, minuteurs = {}, files = {}, echecs = 0;
  var majs = {}, essais = {};      /* date du dernier état connu, du dernier essai d'écriture */
  function conflit() {
    PPP.conflit = true;
    voyant('echec', 'Enregistrement arrêté');
    doc.querySelector('main').prepend(PPP.el('div', { class: 'bandeau', role: 'alert' },
      PPP.el('p', {}, PPP.el('strong', { text: 'Ton travail a avancé sur un autre appareil ou dans un autre onglet.' }),
        ' Pour ne rien effacer, cette page ne s\'enregistre plus. Copie à part ce que tu viens d\'écrire ici, puis recharge.'),
      PPP.el('p', {}, PPP.el('button', { type: 'button', class: 'btn fort', onclick: function () { sales = {}; global.location.reload(); } }, 'Recharger la page'))));
    global.scrollTo(0, 0);
  }
  function voyant(etat, texte) {
    var v = doc.getElementById('voyant');
    if (!v) return;
    v.dataset.etat = etat; v.textContent = texte;
  }
  PPP.etat = function (cle) {
    var e = PPP.etats[cle] = PPP.etats[cle] || {};
    e.champs = e.champs || {}; e.photos = e.photos || {}; e.py = e.py || {};
    return e;
  };
  PPP.noter = function (cle) {
    PPP.surChangement.forEach(function (fn) { try { fn(cle); } catch (e) { global.console.error(e); } });
    /* après un conflit, plus rien ne part : le voyant ne doit pas rassurer */
    if (PPP.mode !== 'eleve' || PPP.conflit) return;
    sales[cle] = true;
    voyant('attente', 'Modifié…');
    global.clearTimeout(minuteurs[cle]);
    minuteurs[cle] = global.setTimeout(function () { PPP.enregistrer(cle); }, 1800);
  };
  PPP.enregistrer = function (cle) {
    if (PPP.mode !== 'eleve' || !sales[cle]) return files[cle] || Promise.resolve(true);
    global.clearTimeout(minuteurs[cle]);
    files[cle] = (files[cle] || Promise.resolve()).then(function () {
      if (!sales[cle]) return true;
      if (PPP.conflit) return false;
      sales[cle] = false;
      voyant('attente', 'Enregistrement…');
      /* Le même travail ouvert sur deux appareils (lycée, maison) : si la
         base a avancé sans nous, écrire effacerait ce qu'elle contient. */
      return P.lire('cours', cle, { strict: true }).then(function (v) {
        var la = v && v.maj;
        if (la && la !== majs[cle] && la !== essais[cle]) { conflit(); return Promise.reject(new Error('CONFLIT')); }
        /* reconnue comme la nôtre : à retenir, l'essai suivant change essais[cle] */
        if (la) majs[cle] = la;
        essais[cle] = new Date().toISOString();
        return P.ecrire('cours', cle, { etat: JSON.parse(JSON.stringify(PPP.etats[cle] || {})), maj: essais[cle] });
      })
        .then(function () {
          majs[cle] = essais[cle];
          echecs = 0;
          if (!CLES.some(function (c) { return sales[c]; })) voyant('ok', 'Enregistré');
          return true;
        })
        .catch(function () {
          sales[cle] = true;
          if (PPP.conflit) return false;
          echecs++;
          voyant('echec', 'Pas enregistré : nouvel essai…');
          minuteurs[cle] = global.setTimeout(function () { PPP.enregistrer(cle); }, Math.min(30000, 3000 * echecs));
          return false;
        });
    });
    return files[cle];
  };
  PPP.toutEnregistrer = function () { return Promise.all(CLES.map(PPP.enregistrer)); };
  global.addEventListener('beforeunload', function (ev) {
    if (CLES.some(function (c) { return sales[c]; })) { PPP.toutEnregistrer(); ev.preventDefault(); ev.returnValue = ''; }
  });
  doc.addEventListener('visibilitychange', function () { if (doc.hidden) PPP.toutEnregistrer(); });

  /* ---------- le nom, chiffré ---------- */
  PPP.chiffrer = function (nom, prenom) {
    var c = global.crypto && global.crypto.subtle, cle = global.PPP_CLE;
    if (!c || !cle) return Promise.reject(new Error('Ce navigateur ne sait pas chiffrer ton nom : préviens ton professeur.'));
    var clair = new TextEncoder().encode(JSON.stringify({ n: nom, p: prenom }));
    if (clair.length > 300) return Promise.reject(new Error('Ce nom est trop long.'));
    return c.importKey('jwk', cle.jwk, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt'])
      .then(function (k) { return c.encrypt({ name: 'RSA-OAEP' }, k, clair); })
      .then(function (b) { return global.btoa(String.fromCharCode.apply(null, new Uint8Array(b))); });
  };
  PPP.enregistrerNom = function (nom, prenom) {
    return PPP.chiffrer(nom, prenom).then(function (c) {
      var id = { c: c, cle: global.PPP_CLE.empreinte, le: new Date().toISOString() };
      if (PPP.mode !== 'eleve') { PPP.identite = id; return id; }
      return P.ecrire('cours', 'pc-tp-identite', id).then(function () { PPP.identite = id; return id; });
    });
  };

  /* ---------- réponses : [data-champ] dans un [data-tp] ---------- */
  PPP.brancherChamps = function (racine, cle) {
    var champs = PPP.etat(cle).champs;
    racine.querySelectorAll('[data-champ]').forEach(function (c) {
      var code = c.dataset.champ;
      if (c.matches('fieldset')) {
        c.querySelectorAll('input[type=radio]').forEach(function (r) {
          r.name = cle + '-' + code;
          r.checked = champs[code] === r.value;
          r.addEventListener('change', function () { champs[code] = r.value; PPP.noter(cle); });
        });
        return;
      }
      if (champs[code] != null) c.value = champs[code];
      c.addEventListener('input', function () { champs[code] = c.value; PPP.noter(cle); });
      if (c.matches('textarea')) {
        /* la réponse s'écrit, elle ne se colle pas */
        c.addEventListener('paste', function (ev) {
          ev.preventDefault();
          PPP.dire(c, 'Coller est désactivé : écris ta réponse avec tes mots.');
        });
        c.maxLength = 2000;
      } else if (c.inputMode === 'decimal') {
        c.addEventListener('blur', function () {
          var mauvais = c.value.trim() !== '' && PPP.nombre(c.value) === null;
          c.setAttribute('aria-invalid', String(mauvais));
          if (mauvais) PPP.dire(c, 'Écris seulement le nombre : l\'unité est déjà là.');
        });
      }
    });
  };
  PPP.dire = function (pres, texte) {
    var p = pres.nextElementSibling;
    if (!p || !p.classList.contains('dire')) { p = PPP.el('p', { class: 'dire', role: 'status' }); pres.after(p); }
    p.textContent = texte;
    global.clearTimeout(p.minuteur);
    p.minuteur = global.setTimeout(function () { p.remove(); }, 6000);
  };

  /* ---------- captures ----------
     Une image du travail (pointage, graphique, tracé) gardée au moment où
     l'élève appuie sur « Enregistrer ». À l'écran, jamais le mot « photo »
     (Loïc, 31/12/2026) ; dans les données, la rubrique s'appelle photos.
     source : canvas ou image. consignes : [{ t, ok }] à ce moment-là,
     gardées avec elle. L'empreinte SHA-256 part dans
     l'envoi : une image remplacée après coup se verrait à la correction. */
  var urls = {}, lectures = {}, generations = {};      /* image gardée, lecture en cours, numéro du travail en cours */
  PPP.photographier = function (cle, code, source, titre, consignes, donnees) {
    if (PPP.conflit) return Promise.reject(new Error('CONFLIT'));
    var g = generations[cle + '/' + code];      /* si le travail change pendant l'envoi, ce numéro change aussi */
    var l0 = source.naturalWidth || source.width, h0 = source.naturalHeight || source.height;
    var l = Math.min(1200, l0), h = Math.round(h0 * l / l0), pied = 34;
    var cv = doc.createElement('canvas');
    cv.width = l; cv.height = h + pied;
    var x = cv.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, l, h + pied);
    x.drawImage(source, 0, 0, l, h);
    x.fillStyle = '#17233c'; x.fillRect(0, h, l, pied);
    x.fillStyle = '#fff'; x.font = '600 16px "Space Grotesk", sans-serif'; x.textBaseline = 'middle';
    x.fillText(titre, 12, h + pied / 2);
    x.textAlign = 'right';
    x.fillText((PPP.pseudo || 'aperçu') + ' · ' + new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }), l - 12, h + pied / 2);

    function encoder(q) {
      return new Promise(function (ok) { cv.toBlob(ok, 'image/jpeg', q); }).then(function (b) {
        return (b.size > 560000 && q > 0.45) ? encoder(q - 0.15) : b;
      });
    }
    return encoder(0.86).then(function (blob) {
      return blob.arrayBuffer().then(function (b) { return global.crypto.subtle.digest('SHA-256', b); }).then(function (e) {
        var sha = Array.prototype.map.call(new Uint8Array(e), function (o) { return o.toString(16).padStart(2, '0'); }).join('');
        var envoi = PPP.mode === 'eleve' ? P.deposerImage(cle, code, blob) : Promise.resolve();
        return envoi.then(function () {
          var k = cle + '/' + code;
          if (urls[k]) global.URL.revokeObjectURL(urls[k]);
          urls[k] = global.URL.createObjectURL(blob);
          PPP.etat(cle).photos[code] = { le: new Date().toISOString(), sha: sha, consignes: consignes || [], donnees: donnees || null };
          if (generations[k] !== g) PPP.etat(cle).photos[code].perimee = true;
          PPP.noter(cle);
          return urls[k];
        });
      });
    });
  };
  PPP.relirePhoto = function (cle, code) {
    var k = cle + '/' + code;
    if (urls[k]) return Promise.resolve(urls[k]);
    if (PPP.mode !== 'eleve' || !PPP.etat(cle).photos[code]) return Promise.resolve(null);
    if (!lectures[k]) lectures[k] = P.lireImage(cle, code).then(function (u) { if (u) urls[k] = u; return u; }).catch(function () { return null; }).then(function (u) { lectures[k] = null; return u; });
    return lectures[k];
  };

  /* Ce qui a été enregistré ne correspond plus au travail : à refaire. */
  PPP.perimer = function (cle, code) {
    var ph = PPP.etat(cle).photos[code], k = cle + '/' + code;
    generations[k] = (generations[k] || 0) + 1;
    if (ph && !ph.perimee) ph.perimee = true;
  };
  /* Le bouton « Enregistrer mon… » et l'image gardée.
     opts : { cle, code, bouton, titre, fournir }. fournir() rend
     { source, consignes, donnees } ou { refus: 'pourquoi' }. */
  PPP.Capture = function (opts) {
    var el = PPP.el, cle = opts.cle, code = opts.code;
    var bouton = el('button', { type: 'button', class: 'btn fort' }, opts.bouton);
    var info = el('p', { class: 'capture-info', role: 'status' }), image = el('img', { alt: 'Ce que tu as enregistré : ' + opts.titre, hidden: true });
    var vue = el('details', { class: 'capture-vue', hidden: true }, el('summary', { text: 'Voir ce que j\'ai enregistré' }), image);
    var noeud = el('div', { class: 'capture', 'data-capture': code }, el('div', { class: 'barre' }, bouton, info), vue), souci = '';
    /* l'image ne se lit que si l'élève ouvre le volet */
    function voir() { if (vue.open) PPP.relirePhoto(cle, code).then(function (u) { if (u && image.src !== u) { image.src = u; image.hidden = false; } }); }
    vue.addEventListener('toggle', voir);
    function montrer() {
      var ph = PPP.etat(cle).photos[code];
      noeud.classList.toggle('faite', !!ph && !ph.perimee);
      bouton.textContent = ph ? 'Enregistrer de nouveau' : opts.bouton;
      bouton.className = 'btn' + (ph && !ph.perimee ? '' : ' fort');
      var trous = ph ? (ph.consignes || []).filter(function (c) { return !c.ok; }).map(function (c) { return c.t; }) : [];
      info.textContent = souci ? souci : !ph ? '' : ph.perimee ? 'Tu as changé quelque chose depuis : enregistre de nouveau.' : (PPP.mode === 'eleve' ? '✓ Enregistré le ' + PPP.date(ph.le) + '.' : '✓ Gardé jusqu\'à la fermeture de la page.') + (trous.length ? ' Il manque encore : ' + trous.join(' ; ') + '.' : '');
      vue.hidden = !ph;
      if (ph) voir();
    }
    bouton.addEventListener('click', function () {
      var f = opts.fournir();
      souci = '';
      if (f.refus) { info.textContent = f.refus; return; }
      bouton.disabled = true; info.textContent = 'Un instant…';
      PPP.photographier(cle, code, f.source, opts.titre, f.consignes, f.donnees).catch(function () {
        souci = PPP.conflit ? 'Cette page ne s\'enregistre plus : recharge-la.' : 'L\'enregistrement n\'est pas parti : vérifie la connexion et recommence.';
      }).then(function () { bouton.disabled = false; montrer(); if (opts.apres) opts.apres(); });
    });
    montrer();
    return { noeud: noeud, maj: montrer };
  };

  /* ---------- ma fiche : le nom et le prénom ----------
     Même fiche que dans le TP d'enseignement scientifique : remplie une
     fois, elle vaut pour les deux TP. Rien n'y est relisible, même par
     l'élève : la page n'a que la clé qui ferme. */
  PPP.Fiche = function (surFait, tp) {
    var el = PPP.el, noeud = el('section', { class: 'fiche', 'data-fiche': '' }), modifier = false, peinte = null;
    var SUR = 'Ton nom est protégé de bout en bout : il est chiffré sur ta tablette avant de partir. Ni le site, ni la base de données ne peuvent le relire. Seul ton professeur a la clé, sur son ordinateur. N\'écris aucun nom dans tes réponses.';
    function champ(quoi) {
      return el('input', { type: 'text', id: 'id-' + quoi + '-' + tp, 'data-nom': quoi, autocomplete: 'off', autocorrect: 'off', autocapitalize: 'words', spellcheck: 'false', maxlength: 60 });
    }
    function peindre() {
      var faite = !!PPP.identite && !modifier;
      peinte = !!PPP.identite; noeud.textContent = ''; noeud.classList.toggle('faite', faite);
      noeud.append(el('h3', { tabindex: '-1' }, el('span', { 'aria-hidden': 'true', text: '👥 ' }), 'Ma fiche'));
      if (faite) {
        noeud.append(el('p', { class: 'fiche-ok' }, el('strong', { text: 'Nom et prénom : ' }), PPP.mode === 'eleve' ? '🔒 enregistrés et chiffrés ' : '🔒 chiffrés, gardés jusqu\'à la fermeture de la page ',
          el('button', { type: 'button', class: 'btn', onclick: function () { modifier = true; peindre(); noeud.querySelector('input').focus(); } }, 'Modifier')));
        return;
      }
      var a = champ('prenom'), b = champ('nom'), dire = el('p', { class: 'dire', role: 'alert' });
      var ok = el('button', { class: 'btn fort' }, 'Enregistrer ma fiche');
      var f = el('form', {}, el('div', { class: 'fiche-champs' }, el('label', { for: a.id }, 'Mon prénom', a), el('label', { for: b.id }, 'Mon nom', b)),
        el('div', { class: 'barre' }, ok, modifier ? el('button', { type: 'button', class: 'btn', onclick: function () { modifier = false; peindre(); } }, 'Annuler') : null), dire);
      f.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var p = a.value.trim().replace(/\s+/g, ' '), n = b.value.trim().replace(/\s+/g, ' ');
        if (!p || !n) { dire.textContent = 'Il manque ' + (!p && !n ? 'ton prénom et ton nom' : !p ? 'ton prénom' : 'ton nom') + '.'; (p ? b : a).focus(); return; }
        ok.disabled = true; dire.textContent = 'Un instant…';
        PPP.enregistrerNom(n, p).then(function () { modifier = false; peindre(); noeud.querySelector('h3').focus({ preventScroll: true }); if (surFait) surFait(); }).catch(function (e) {
          ok.disabled = false;
          dire.textContent = e && e.statut === undefined && e.message && /navigateur|trop long/.test(e.message) ? e.message : 'Ta fiche n\'a pas pu être enregistrée : vérifie la connexion, puis recommence.';
        });
      });
      noeud.append(el('p', { text: modifier ? 'Réécris ton prénom et ton nom : ils remplaceront les anciens.' : 'Remplis-la avant de commencer. Elle sert pour les deux TP, et tu peux la modifier jusqu\'à l\'envoi.' }), f, el('p', { class: 'fiche-sur' }, el('span', { 'aria-hidden': 'true', text: '🔒 ' }), SUR));
    }
    peindre();
    /* ne redessiner que si la fiche vient d'être remplie (dans l'autre TP) :
       sinon un nom à moitié tapé s'effacerait en changeant de partie */
    return { noeud: noeud, maj: function () { if (peinte !== !!PPP.identite) peindre(); }, ouvrir: function () { noeud.scrollIntoView({ block: 'center' }); var i = noeud.querySelector('input'); if (i) i.focus({ preventScroll: true }); } };
  };

  /* ---------- envoyer, relire sa copie ---------- */
  PPP.envoyer = function (cle) {
    if (PPP.mode !== 'eleve') return Promise.reject(new Error('Ici, rien n\'est envoyé.'));
    if (!PPP.identite) return Promise.reject(new Error('Remplis d\'abord ta fiche : ton prénom et ton nom.'));
    return PPP.enregistrer(cle).then(function (ok) {
      if (ok === false) throw new Error('Ton travail n\'a pas pu être enregistré : vérifie la connexion, puis recommence.');
      return rpc('tp_envoyer', { p_tp: cle, p_contenu: PPP.etats[cle], p_nom: PPP.identite.c });
    }).then(function (r) { return PPP.lireCopie(cle).then(function () { return r; }); });
  };
  PPP.lireCopie = function (cle) {
    if (PPP.mode !== 'eleve') return Promise.resolve(null);
    return rpc('tp_ma_copie', { p_tp: cle }).then(function (c) { PPP.copies[cle] = c || {}; return c; })
      .catch(function () { return null; });
  };

  /* ---------- l'entrée ---------- */
  PPP.ouvrir = function () {
    if (/[?&]demo\b/.test(global.location.search)) { PPP.mode = 'demo'; CLES.forEach(PPP.etat); return Promise.resolve('demo'); }
    var reprendre = (global.ProfAPI ? global.ProfAPI.reprendre() : Promise.reject()).then(function () { return true; }, function () { return false; });
    if (!P || !P.disponible()) return Promise.resolve('indisponible');
    return P.session().then(function (moi) {
      if (!moi) return reprendre.then(function (prof) {
        if (prof) { PPP.mode = 'prof'; CLES.forEach(PPP.etat); return 'prof'; }
        return 'connexion';
      });
      PPP.pseudo = moi.pseudo;
      return P.mesInscriptions().then(function (l) {
        if (!l.some(function (x) { return x.espace === 'pc2'; })) return l.length ? 'classe' : 'reseau';
        /* lecture stricte : si elle échoue, la page ne s'ouvre pas. Ouvrir
           avec un état vide ferait écraser le travail déjà en base. */
        return Promise.all(CLES.concat('pc-tp-identite').map(function (c) { return P.lire('cours', c, { strict: true }); }))
          .then(function (v) {
            CLES.forEach(function (c, i) { PPP.etats[c] = (v[i] && v[i].etat) || {}; majs[c] = (v[i] && v[i].maj) || null; PPP.etat(c); });
            var id = v[CLES.length];
            if (id && id.c && global.PPP_CLE && id.cle === global.PPP_CLE.empreinte) PPP.identite = id;
            PPP.mode = 'eleve';
            return Promise.all([PPP.lireCopie('pc-tp6'), PPP.lireCopie('pc-tp7')]);
          })
          .then(function () { return 'eleve'; }, function () { return 'reseau'; });
      });
    });
  };
})(window);
