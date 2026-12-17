/* Étape « atelier » : un document ou une idée, une IA, un budget commun.
 * Contenu : contenus/atelier.js (SEANCE_ATELIER).
 * Projection : avant (les trois chemins), ouvert (euros et tokens qui
 *   montent, la part de chaque modèle), bilan.
 * Tablette : trois chemins. « J'ai un document » et « J'ai juste une idée »
 *   appellent une IA, la réponse s'écrit au fil de l'eau, puis l'essai dit
 *   ce qu'il a coûté ; « Je regarde » ouvre les exemples déjà faits, sans
 *   rien envoyer. Le document et l'idée restent dans la page ; les
 *   réponses aussi, gardées dans l'onglet (sessionStorage
 *   'formation.seance.<salle>.atelier') jusqu'à la remise à zéro : ni la
 *   séance, ni la base n'en gardent rien. Aux étapes suivantes, un bouton
 *   de la barre du haut les rouvre (« Relire mes réponses »).
 * L'appel passe par la fonction supabase/functions/seance-atelier, que la
 *   base autorise ou non (bdd/schema/064 et 065 : budget, essais, tokens
 *   par personne). Sans la base (répétition), un texte d'exemple
 *   s'affiche, annoncé comme tel.
 * État partagé : { ouvert, debut, zero, budget, essais, jetons, bilan },
 *   écrit par le conducteur ; la base lit ces mêmes valeurs. « debut » :
 *   ce qui compte pour le budget et les essais ; « zero » : le dernier
 *   « Repartir de zéro ». Quitter l'étape ferme l'atelier, et la base
 *   refuse hors de cette étape (065).
 * Réponses : d<n>-<t> = { m: modèle, t: tâche, c: coût, l: tokens lus,
 *   e: tokens écrits } ; chemin = 'document' | 'idee' | 'voir'. */
(function () {
  'use strict';
  if (!window.Seance || !window.SEANCE_ATELIER) return;
  var A = window.SEANCE_ATELIER, esc = Seance.esc;
  var COTE_MAX = 1568, PDF_MAX = 3 * 1024 * 1024;

  function etat(ctx) {
    var e = ctx.etat || {}, o = (ctx.etape && ctx.etape.options) || {};
    return {
      ouvert: !!e.ouvert, bilan: !!e.bilan, debut: Number(e.debut) || 0,
      budget: Number(e.budget != null ? e.budget : o.budget) || 25,
      essais: Number(e.essais != null ? e.essais : o.essais) || 3,
      jetons: Number(e.jetons != null ? e.jetons : o.jetons) || A.plafond
    };
  }
  function phase(ctx) { var e = etat(ctx); return e.ouvert ? 'ouvert' : e.bilan ? 'bilan' : 'avant'; }
  function trouver(liste, id) { for (var i = 0; i < liste.length; i++) if (liste[i].id === id) return liste[i]; return null; }
  function tacheDe(id) { return trouver(A.taches, id) || trouver(A.rendus, id); }
  function estPage(id) { return id === 'jeu' || id === 'idee-jeu'; }
  /* un ordre de grandeur : à l'unité, à la dizaine au-delà de 100 */
  function rond(x) { return milliers(x < 100 ? Math.max(1, x) : Math.round(x / 10) * 10); }
  /* la base et la facture comptent en dollars ; tout ce qui s'affiche est en euros */
  function eur(x) { return Number(x) * A.euro; }
  function euros(x) { x = eur(x); return (x > 0 && x < 0.005 ? '< 0,01' : virgule(x, 2)) + ' €'; }
  /* 12400 → « 12 400 » */
  function milliers(x) { return String(Math.round(Number(x) || 0)).replace(/\B(?=(\d{3})+$)/g, '\u202f'); }
  function pluriel(n, mot) { return milliers(n) + ' ' + mot + (n > 1 ? 's' : ''); }
  function coutDe(modele, lus, ecrits) { var m = trouver(A.modeles, modele); return m ? (lus * m.lu + ecrits * m.ecrit) / 1e6 : 0; }
  /* « token », expliqué : le mot découpé */
  function tokenHtml(classe) {
    return '<p class="' + classe + '"><span class="s-ate-morceaux" aria-hidden="true">' + A.token.morceaux.map(function (x) { return '<i>' + esc(x) + '</i>'; }).join('') + '</span> <span>' + esc(A.token.phrase) + '</span></p>';
  }
  function nombre(s) { return parseFloat(String(s).replace(',', '.')); }
  function virgule(x, n) { return Number(x).toFixed(n).replace('.', ','); }
  /* un coût, dit en centimes : « 0,2 centime », « 6 centimes » */
  function cents(c) {
    var x = eur(c) * 100;
    if (!(x > 0)) return '0 centime';
    if (x < 0.1) return 'moins de 0,1 centime';
    return (x < 1.95 ? virgule(x, 1) : String(Math.round(x))) + (x < 1.95 ? ' centime' : ' centimes');
  }
  function base() { try { return window.SeanceBase && window.SeanceBase.atelier ? window.SeanceBase.atelier() : null; } catch (e) { return null; } }

  /* ---------- la mise en forme légère des réponses : tout est échappé,
     puis ##, -, 1. et ** seulement ---------- */
  function enLigne(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'); }
  function mettreEnForme(txt) {
    var sortie = '', liste = null;
    function fermer() { if (liste) { sortie += '</' + liste + '>'; liste = null; } }
    function puce(sorte, debut, l) {
      if (liste !== sorte) { fermer(); sortie += '<' + sorte + (debut ? ' start="' + debut + '"' : '') + '>'; liste = sorte; }
      sortie += '<li>' + enLigne(l) + '</li>';
    }
    String(txt).split(/\n/).forEach(function (l) {
      var m;
      if (/^\s*$/.test(l)) { fermer(); return; }
      if ((m = l.match(/^\s*#{1,6}\s+(.*)$/))) { fermer(); sortie += '<h3>' + enLigne(m[1]) + '</h3>'; return; }
      if (/^\s*([-*_])\1{2,}\s*$/.test(l)) { fermer(); sortie += '<hr>'; return; }
      if ((m = l.match(/^\s*[-*•]\s+(.*)$/))) { puce('ul', '', m[1]); return; }
      if ((m = l.match(/^\s*(\d+)[.)]\s+(.*)$/))) { puce('ol', m[1], m[2]); return; }
      fermer(); sortie += '<p>' + enLigne(l) + '</p>';
    });
    fermer();
    return sortie;
  }
  /* la page fabriquée par l'IA : isolée (sandbox) et coupée du réseau (CSP) */
  function pageIsolee(html) {
    var garde = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; img-src data:; form-action \'none\'">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">';
    var h = String(html).replace(/^[\s\S]*?(?=<!doctype|<html)/i, '').replace(/```\s*$/, '');
    return /<head[^>]*>/i.test(h) ? h.replace(/<head[^>]*>/i, function (m) { return m + garde; }) : garde + h;
  }

  /* ============================================================
   *  La tablette : préparer le document, appeler la fonction
   * ============================================================ */
  function neuf() { return { avant: 0, debut: 0, chemin: null, idee: '', rendu: A.rendus[0].id, jetons: null, fini: false, doc: null, tache: null, modele: A.modeleChoisi, demande: '', resultats: [], vu: null, reste: null, travail: null, message: '', collage: '' }; }
  // gardé tant que la page est ouverte ; les réponses et le compte des essais
  // survivent à un rechargement de l'onglet, le document et l'idée non
  var M = neuf(), GARDES = ['avant', 'debut', 'jetons', 'fini', 'reste'];
  var CLE = 'formation.seance.' + Seance.salle + '.atelier';
  var vue = null; // l'écran de l'atelier, quand la tablette y est : { z, rendre }
  (function () {
    try {
      var g = JSON.parse(sessionStorage.getItem(CLE));
      if (!g || !Array.isArray(g.resultats)) return;
      GARDES.forEach(function (k) { if (k in g) M[k] = g[k]; });
      M.resultats = g.resultats.filter(function (x) { return x && x.fin && typeof x.texte === 'string' && tacheDe(x.tache) && trouver(A.modeles, x.modele); });
    } catch (e) { /* rien de gardé */ }
  })();
  function garder() {
    var g = { resultats: M.resultats.map(function (x) { return { chemin: x.chemin, tache: x.tache, modele: x.modele, texte: x.texte, fin: x.fin, duree: x.duree }; }) };
    GARDES.forEach(function (k) { g[k] = M[k]; });
    try { sessionStorage.setItem(CLE, JSON.stringify(g)); } catch (e) { /* plein ou refusé : la mémoire suffit */ }
  }
  function nomDe(r) { return tacheDe(r.tache).icone + ' ' + trouver(A.modeles, r.modele).nom; }
  function cadreJeu() { return '<iframe class="s-ate-jeu" sandbox="allow-scripts" title="La page fabriquée par l’IA"></iframe>'; }
  function copierTexte(b, texte) {
    if (navigator.clipboard) navigator.clipboard.writeText(texte).then(function () { b.textContent = 'Copié ✓'; }, function () { b.textContent = 'Copie refusée'; });
  }

  function lireFichier(f) {
    return new Promise(function (ok, non) {
      var r = new FileReader();
      r.onload = function () { ok(String(r.result)); };
      r.onerror = function () { non(new Error('FICHIER')); };
      r.readAsDataURL(f);
    });
  }
  function preparer(f) {
    if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) {
      if (f.size > PDF_MAX) return Promise.reject(new Error('TROP_LOURD'));
      return lireFichier(f).then(function (u) { return { nom: f.name, icone: '📄', fichier: { type: 'application/pdf', donnees: u.split(',')[1] } }; });
    }
    if (!/^image\//.test(f.type) && !/\.(heic|heif|jpe?g|png|webp)$/i.test(f.name)) return Promise.reject(new Error('FICHIER'));
    return new Promise(function (ok, non) {
      var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () {
        var k = Math.min(1, COTE_MAX / Math.max(im.naturalWidth, im.naturalHeight));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
        var g = c.getContext('2d');
        g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        var d = c.toDataURL('image/jpeg', 0.82);
        ok({ nom: 'Votre photo', icone: '📷', apercu: d, fichier: { type: 'image/jpeg', donnees: d.split(',')[1] } });
      };
      im.onerror = function () { URL.revokeObjectURL(u); non(new Error('FICHIER')); };
      im.src = u;
    });
  }

  function demander(corps, acces, signal, surMorceau) {
    return fetch(acces.url, {
      method: 'POST', signal: signal, cache: 'no-store',
      headers: { 'Content-Type': 'application/json', apikey: acces.cle, Authorization: 'Bearer ' + acces.cle },
      body: JSON.stringify(corps)
    }).then(function (r) {
      if (!r.ok || !r.body) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          var e = new Error(j.refus || j.erreur || (r.status === 429 ? 'FILE' : 'CLAUDE'));
          e.jetons = Number(j.jetons) || 0;
          throw e;
        });
      }
      var lecteur = r.body.getReader(), dec = new TextDecoder(), reste = '', fin = null, err = null;
      function ligne(l) {
        if (!l.trim()) return;
        var o; try { o = JSON.parse(l); } catch (e) { return; }
        if (o.erreur) err = o.erreur;
        if (o.fin) fin = o.fin;
        surMorceau(o);
      }
      return (function lire() {
        return lecteur.read().then(function (x) {
          if (x.done) { ligne(reste); if (!fin) throw new Error(err || 'RESEAU'); fin.erreur = err; return fin; }
          reste += dec.decode(x.value, { stream: true });
          var ls = reste.split('\n'); reste = ls.pop(); ls.forEach(ligne);
          return lire();
        });
      })();
    });
  }
  /* sans la base : le texte d'exemple, au rythme d'une vraie réponse */
  function repeter(corps, signal, surMorceau, reste) {
    var page = estPage(corps.tache), t = page ? A.repetition.page : A.repetition.texte, i = 0;
    var lus = 600 + Math.round(((corps.texte || '').length || (corps.fichier ? 3600 : corps.demande.length)) / 3), ecrits = page ? 5200 : 1700;
    return new Promise(function (ok, non) {
      surMorceau({ debut: true, reste: reste });
      var h = setInterval(function () {
        if (signal.aborted) { clearInterval(h); non(new Error('ARRET')); return; }
        surMorceau({ t: t.slice(i, i + 14) }); i += 14;
        if (i >= t.length) {
          clearInterval(h);
          ok({ cout: coutDe(corps.modele, lus, ecrits), lus: lus, ecrits: ecrits, repetition: true });
        }
      }, 45);
    });
  }

  function participer(el, ctx) {
    var derniere = '', off, vie = true;
    if (!M.travail) M.message = '';
    el.innerHTML = '<div class="s-ate-tab"></div>';
    var z = el.firstChild;

    function restants() { return M.fini ? 0 : M.reste != null ? M.reste : etat(ctx).essais; }
    /* ce que cette tablette a pris : le compte de la base quand on l'a */
    function moi() {
      var l = M.resultats.slice(M.avant), s = { n: l.length, cout: 0, jetons: 0, plafond: etat(ctx).jetons };
      l.forEach(function (x) { s.cout += x.fin.cout; s.jetons += (x.fin.lus || 0) + (x.fin.ecrits || 0); });
      if (M.jetons != null) s.jetons = Math.max(0, s.plafond - M.jetons);
      return s;
    }
    function ouvertOuAvant() { return phase(ctx) !== 'bilan'; }

    /* ---------- l'accueil : trois chemins, et le retour qui y mène de partout ---------- */
    function versHub(faire) { return '<button type="button" class="s-ate-versle" data-faire="' + (faire || 'accueil') + '"><span aria-hidden="true">←</span> ' + esc(A.hub.retour) + '</button>'; }
    function relire() {
      return M.resultats.length ? '<div class="s-ate-deja">' + M.resultats.map(function (x, i) {
        return '<button type="button" data-voir="' + i + '">' + esc(nomDe(x)) + ' · relire</button>';
      }).join('') + '</div>' : '';
    }
    function accueil() {
      var n = restants(), plus = n <= 0 || !ouvertOuAvant();
      return '<header class="s-ate-hubtete"><h1>' + esc(A.titre) + '</h1><p>' + esc(A.hub.phrase) + '</p></header>' +
        (plus ? '<div class="s-ate-merci" role="status"><b>' + esc(ouvertOuAvant() ? A.merci.titre : A.merci.ferme) + '</b><p>' + esc(ouvertOuAvant() ? A.merci.phrase : A.merci.fermePhrase) + '</p></div>' : '') +
        (M.message ? '<p class="s-ate-message" role="alert">' + esc(M.message) + '</p>' : '') +
        '<div class="s-ate-chemins">' + A.chemins.map(function (x) {
          var voir = x.id === 'voir';
          return '<button type="button" class="s-ate-chemin' + (voir ? ' s-ate-chemin-voir' : '') + '" data-chemin="' + x.id + '"' + (plus && !voir ? ' disabled' : '') + '>' +
            '<span aria-hidden="true">' + esc(x.icone) + '</span><b>' + esc(x.nom) + '</b><i>' + esc(x.detail) + '</i>' +
            '<em>' + (voir ? esc(A.hub.rien) : plus ? 'Terminé' : n + ' essai' + (n > 1 ? 's' : '') + ' pour vous') + '</em>' +
            (plus && !voir ? '' : '<strong>' + esc(x.geste) + ' <span aria-hidden="true">→</span></strong>') + '</button>';
        }).join('') + '</div>' + (M.resultats.length ? '<section class="s-ate-mes"><h2>Vos essais</h2>' + relire() + compteur() + '</section>' : '');
    }
    /* « En grand » : un autre onglet, qui sait fermer et rendre la main à celui-ci (seance-pont.js) */
    function galerie() {
      var grand = A.galerie.adresse + '?seance=' + encodeURIComponent(Seance.salle) + '&sp=' + encodeURIComponent(Seance.moi || '') + (base() ? '&base=1' : '');
      return '<header class="s-ate-tete">' + versHub() + '<h1>' + esc(A.galerie.titre) + '</h1>' +
        '<a class="s-ate-onglet" href="' + esc(grand) + '" target="_blank" rel="opener">En grand ↗</a></header>' +
        '<iframe class="s-ate-galerie" src="' + esc(A.galerie.adresse) + '" title="' + esc(A.galerie.titre) + '"></iframe>';
    }

    /* ---------- ce que ça a coûté ---------- */
    function compteur() {
      var s = moi(), part = Math.min(1, s.jetons / s.plafond);
      return '<div class="s-ate-moi"><p><b>Vous, en tout</b> ' + pluriel(s.n, 'essai') + ' · ' + cents(s.cout) + ' · ' + milliers(s.jetons) + ' tokens sur ' + milliers(s.plafond) + '</p>' +
        '<div class="s-ate-barre" role="progressbar" aria-label="Votre part de tokens" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(part * 100) + '"><i style="width:' + (part * 100).toFixed(1) + '%"></i></div></div>';
    }
    function recu(f) {
      return '<section class="s-ate-recu" aria-label="Ce que cet essai a coûté"><ul>' +
        '<li><b>' + milliers(f.lus) + '</b><span>tokens lus</span></li><li><b>' + milliers(f.ecrits) + '</b><span>tokens écrits</span></li>' +
        '<li class="s-ate-recu-prix"><b>' + cents(f.cout) + '</b><span>cet essai</span></li></ul>' +
        tokenHtml('s-ate-token') + compteur() + '</section>';
    }

    /* ---------- les formulaires ---------- */
    function blocIdee() {
      return '<label class="s-ate-coller"><span>Une phrase ou deux suffisent</span><textarea rows="4" maxlength="1500" data-saisie="idee" placeholder="ex. : ' + esc(A.amorces[0]) + '">' + esc(M.idee) + '</textarea></label>' +
        '<p class="s-ate-petit">Pas d’inspiration ? Touchez un exemple, puis changez-le.</p><div class="s-ate-amorces">' +
        A.amorces.map(function (x, i) { return '<button type="button" data-amorce="' + i + '">' + esc(x) + '</button>'; }).join('') + '</div>';
    }
    function blocRendus() {
      return '<div class="s-ate-taches s-ate-rendus">' + A.rendus.map(function (x) {
        return bouton('rendu', x, x.id === M.rendu, '<span aria-hidden="true">' + esc(x.icone) + '</span><b>' + esc(x.nom) + '</b><i>' + esc(x.detail) + '</i>', 's-ate-tache');
      }).join('') + '</div>';
    }
    function bouton(sorte, x, choisi, html, classe) {
      return '<button type="button" class="' + classe + '" data-' + sorte + '="' + esc(x.id) + '" aria-pressed="' + (choisi ? 'true' : 'false') + '">' + html + '</button>';
    }
    function bloc(n, titre, corps) { return '<section class="s-ate-bloc"><h2><b aria-hidden="true">' + n + '</b> ' + esc(titre) + '</h2>' + corps + '</section>'; }

    function blocDocument() {
      var d = M.doc;
      if (d && d.id === 'colle') {
        return '<label class="s-ate-coller"><span>Votre texte, une ou deux pages</span><textarea rows="6" maxlength="15000" data-saisie="texte">' + esc(M.collage) + '</textarea></label>' +
          '<button type="button" class="s-ate-lien" data-faire="changer">Plutôt une photo ou un exemple</button>';
      }
      if (d) {
        return '<div class="s-ate-doc">' + (d.apercu ? '<img src="' + d.apercu + '" alt="Votre photo">' : '<span class="s-ate-doc-icone" aria-hidden="true">' + esc(d.icone) + '</span>') +
          '<p><b>' + esc(d.nom) + '</b>' + (d.texte ? '<span>' + esc(d.texte.replace(/\s+/g, ' ').slice(0, 110)) + '…</span>' : '') + '</p><button type="button" data-faire="changer">Changer</button></div>';
      }
      return '<div class="s-ate-sources"><label class="s-ate-source s-ate-fichier"><span aria-hidden="true">📷</span>Photo ou PDF<input type="file" accept="image/*,application/pdf"></label>' +
        '<button type="button" class="s-ate-source" data-faire="coller"><span aria-hidden="true">📋</span>Coller un texte</button></div>' +
        '<p class="s-ate-petit">Rien sous la main ? Prenez un exemple.</p><div class="s-ate-sources s-ate-exemples">' +
        A.documents.map(function (x) { return '<button type="button" class="s-ate-source" data-doc="' + esc(x.id) + '"><span aria-hidden="true">' + esc(x.icone) + '</span>' + esc(x.nom) + '</button>'; }).join('') + '</div>';
    }
    function blocTaches() {
      var t = trouver(A.taches, M.tache);
      return '<div class="s-ate-taches">' + A.taches.map(function (x) {
        return bouton('tache', x, x.id === M.tache, '<span aria-hidden="true">' + esc(x.icone) + '</span><b>' + esc(x.nom) + '</b><i>' + esc(x.detail) + '</i>', 's-ate-tache');
      }).join('') + '</div>' + (t
        ? '<label class="s-ate-precision"><span>' + (t.id === 'libre' ? 'Votre demande' : 'Une précision ? (facultatif)') + '</span><input type="text" maxlength="400" data-saisie="demande" value="' + esc(M.demande) +
          '" placeholder="' + (t.id === 'libre' ? 'ex. : un résumé en cinq lignes' : 'ex. : pour des sixièmes') + '"></label>'
        : '');
    }
    function blocModeles() {
      return '<div class="s-ate-modeles">' + A.modeles.map(function (x) {
        return bouton('modele', x, x.id === M.modele, '<b>' + esc(x.nom) + '</b><i>' + esc(x.mot) + '</i><span>≈ ' + esc(x.environ) + (nombre(x.environ) >= 2 ? ' centimes' : ' centime') + '</span>', 's-ate-modele');
      }).join('') + '</div>';
    }
    function libelleEnvoi() {
      var ph = phase(ctx);
      if (ph === 'bilan') return 'L’atelier est terminé';
      if (restants() <= 0) return 'Plus d’essai';
      if (M.chemin === 'idee') return M.idee.trim().length < 10 ? 'Écrivez votre idée' : ph === 'avant' ? 'On ouvre dans un instant' : 'Oui, j’envoie';
      if (!M.doc) return 'Choisissez un document';
      if (!M.tache) return 'Choisissez une tâche';
      if (M.tache === 'libre' && M.demande.trim().length < 5) return 'Écrivez votre demande';
      if (ph === 'avant') return 'On ouvre dans un instant';
      return 'Oui, j’envoie';
    }
    function formulaire() {
      var libelle = libelleEnvoi(), n = restants(), idee = M.chemin === 'idee';
      return '<header class="s-ate-tete">' + versHub() + '<h1>' + esc(trouver(A.chemins, M.chemin).nom) + '</h1><p class="s-ate-essais">' + (n > 0 ? 'Encore <b>' + n + '</b> essai' + (n > 1 ? 's' : '') : 'Plus d’essai') + '</p></header>' + relire() +
        '<div class="s-ate-deux">' + (idee ? bloc(1, 'Votre idée', blocIdee()) + bloc(2, 'Vous recevez', blocRendus())
          : bloc(1, 'Un document', blocDocument()) + bloc(2, 'Ce qu’on en fait', blocTaches())) + '</div>' +
        bloc(3, 'L’IA qui s’en charge', blocModeles()) +
        (M.message ? '<p class="s-ate-message" role="alert">' + esc(M.message) + '</p>' : '') +
        '<footer class="s-ate-envoi"><p class="s-ate-depart">' + esc(A.depart) + '</p><p><span aria-hidden="true">🔒</span> ' + esc(A.regle) + ' Vérifié ?</p>' +
        '<button type="button" class="s-ate-go" data-faire="envoyer"' + (libelle === 'Oui, j’envoie' ? '' : ' disabled') + '>' + libelle + '</button></footer>';
    }

    /* pendant l'écriture : une estimation, trois lettres par token */
    function enDirect(x) { var n = Math.round(x.texte.length / 3); return n ? '≈ ' + milliers(n) + ' tokens écrits' : 'L’IA lit…'; }
    function reponse(r) {
      var t = tacheDe(r.tache), m = trouver(A.modeles, r.modele), page = estPage(r.tache), corps;
      if (!page) corps = '<article class="s-ate-texte" data-texte>' + mettreEnForme(r.texte) + (r.fin ? '' : '<span class="s-ate-curseur" aria-hidden="true"></span>') + '</article>';
      else if (r.fin) corps = cadreJeu();
      else corps = '<div class="s-ate-fabrique"><span aria-hidden="true">🎲</span><p>' + esc(m.nom) + ' écrit la page…</p><p class="s-ate-lignes" data-lignes>0 ligne</p></div>';
      return '<header class="s-ate-tete"><h1><span aria-hidden="true">' + esc(t.icone) + '</span> ' + esc(t.nom) + ' · ' + esc(m.nom) + '</h1>' +
        (r.fin ? '<p class="s-ate-essais">' + cents(r.fin.cout) + ' · ' + Math.max(1, Math.round(r.duree / 1000)) + ' s</p>'
          : '<p class="s-ate-essais" data-direct>' + enDirect(r) + '</p><button type="button" data-faire="arreter">Arrêter</button>') + '</header>' +
        (r.fin && r.fin.repetition ? '<p class="s-ate-repet">' + esc(A.repetition.mention) + '</p>' : '') +
        (!r.fin && M.message ? '<p class="s-ate-message" role="status">' + esc(M.message) + '</p>' : '') + corps +
        (!r.fin ? '' : (r.fin.coupe ? '<p class="s-ate-message">La réponse s’est arrêtée à la longueur maximale.</p>' : '') +
          '<p class="s-ate-verif"><span aria-hidden="true">👀</span> ' + esc(A.verifier) + '</p>' + recu(r.fin) +
          '<footer class="s-ate-suite">' + (restants() > 0 && phase(ctx) === 'ouvert' ? '<button type="button" class="s-ate-go" data-faire="autre">Refaire avec une autre IA</button>' : '') +
          (page ? '' : '<button type="button" data-faire="copier">Copier</button>') + versHub('retour') + '</footer>');
    }

    function rendre(force) {
      if (!vie) return;
      var r = M.vu != null ? (M.vu === 'cours' ? M.travail : M.resultats[M.vu]) : null;
      var html = r ? reponse(r) : M.chemin === 'voir' ? galerie() : M.chemin && ouvertOuAvant() && restants() > 0 ? formulaire() : accueil();
      if (!force && html === derniere) return;
      // on ne retire pas le clavier de quelqu'un qui écrit
      var a = document.activeElement, saisie = a && z.contains(a) && a.getAttribute('data-saisie'), pos = saisie ? a.selectionStart : null;
      derniere = html; z.innerHTML = html;
      z.className = 's-ate-tab' + (r ? '' : M.chemin === 'voir' ? ' s-ate-voir' : z.querySelector('.s-ate-hubtete') ? ' s-ate-hub' : ' s-ate-form');
      if (saisie) {
        var b = z.querySelector('[data-saisie="' + saisie + '"]');
        if (b) { b.focus(); try { b.setSelectionRange(pos, pos); } catch (e) { /* rien */ } }
      }
      if (r && estPage(r.tache) && r.fin) { var f = z.querySelector('iframe'); if (f) f.srcdoc = pageIsolee(r.texte); }
    }

    // la réponse peut arriver quand la tablette a quitté l'étape, ou y est revenue
    function afficher() { if (vue) vue.rendre(true); }
    function envoyer(essai) {
      var acces = base(), t0 = Date.now(), arret = new AbortController();
      var idee = M.chemin === 'idee', tache = idee ? M.rendu : M.tache;
      var r = { chemin: M.chemin, tache: tache, modele: M.modele, texte: '', fin: null, arret: arret };
      var corps = { tache: tache, modele: M.modele, demande: (idee ? M.idee : M.demande).trim() };
      if (!idee) { if (M.doc.fichier) corps.fichier = M.doc.fichier; else corps.texte = M.doc.texte; }
      if (acces) { corps.salle = acces.salle; corps.participant = acces.moi; }
      var resteAvant = M.reste;
      M.travail = r; M.vu = 'cours'; if (!essai) M.message = '';
      afficher(); if (vue) window.scrollTo(0, 0);
      var attente = null;
      function morceau(o) {
        if (typeof o.reste === 'number') { M.reste = o.reste; garder(); if (M.message) { M.message = ''; afficher(); } }
        if (!o.t) return;
        r.texte += o.t;
        if (attente) return;
        attente = setTimeout(function () {
          attente = null;
          if (!vue || M.vu !== 'cours' || r.fin) return;
          var x = vue.z.querySelector('[data-texte]'), y = vue.z.querySelector('[data-lignes]'), d = vue.z.querySelector('[data-direct]');
          if (d) d.textContent = enDirect(r);
          if (x) x.innerHTML = mettreEnForme(r.texte) + '<span class="s-ate-curseur" aria-hidden="true"></span>';
          if (y) { var n = r.texte.split('\n').length; y.textContent = n + ' ligne' + (n > 1 ? 's' : ''); }
        }, 120);
      }
      (acces ? demander(corps, acces, arret.signal, morceau) : repeter(corps, arret.signal, morceau, restants() - 1)).then(function (fin) {
        if (M.travail !== r) return; // remise à zéro entre-temps
        if (fin.erreur && !r.texte) throw new Error(fin.erreur);
        r.fin = fin; r.duree = Date.now() - t0; M.travail = null;
        if (typeof fin.jetons === 'number') M.jetons = fin.jetons;
        M.resultats.push(r); if (M.vu === 'cours') M.vu = M.resultats.length - 1;
        if (!acces && moi().jetons >= etat(ctx).jetons) M.fini = true; // répétition : la base n'est pas là pour le dire
        garder();
        // l'écran : la tâche, le modèle, le coût, les tokens. Jamais le contenu.
        // (Seance.repondre : la réponse peut finir après le départ de l'étape.)
        Seance.repondre(ctx.etape.id, 'd' + M.resultats.length + '-' + (t0 % 100000), { m: r.modele, t: r.tache, c: Math.round(fin.cout * 1e6) / 1e6, l: fin.lus || 0, e: fin.ecrits || 0 });
        afficher(); majRelire();
      }).catch(function (e) {
        if (M.travail !== r) return;
        var code = e && e.name === 'AbortError' ? 'ARRET' : (e instanceof TypeError ? 'RESEAU' : (e && e.message) || 'CLAUDE');
        if ((code === 'FILE' || code === 'ENCOURS') && (essai || 0) < 6 && M.travail === r) {
          M.message = A.refus.FILE; afficher();
          setTimeout(function () { if (M.travail === r) envoyer((essai || 0) + 1); }, 4000 + Math.random() * 5000);
          return;
        }
        var compte = M.reste !== resteAvant; // la base avait accepté la demande
        M.travail = null; M.vu = null;
        if (code === 'ESSAIS') M.reste = 0;
        if (code === 'CLAUDE' || code === 'FILE') M.reste = resteAvant; // annulée : l'essai est rendu
        // plus de quoi faire la demande la plus légère : c'est fini pour cette tablette
        if (code === 'JETONS' && e.jetons < 2500) M.fini = true;
        garder();
        M.message = M.fini || (code === 'ARRET' && !compte) ? '' : (A.refus[code === 'FILE' ? 'FILE_FIN' : code] || A.refus.CLAUDE);
        afficher();
      });
    }

    z.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b || b.disabled) return;
      var q = function (n) { return b.getAttribute('data-' + n); }, faire = q('faire');
      if (q('chemin')) { M.chemin = q('chemin'); M.message = ''; ctx.repondre('chemin', M.chemin); window.scrollTo(0, 0); }
      else if (q('amorce')) M.idee = A.amorces[Number(q('amorce'))];
      else if (q('rendu')) M.rendu = q('rendu');
      else if (faire === 'accueil') { M.chemin = null; M.message = ''; window.scrollTo(0, 0); }
      else if (q('doc')) { M.doc = trouver(A.documents, q('doc')); M.message = ''; }
      else if (q('tache')) M.tache = q('tache');
      else if (q('modele')) M.modele = q('modele');
      else if (q('voir')) { M.vu = Number(q('voir')); window.scrollTo(0, 0); }
      else if (faire === 'changer') { M.doc = null; M.message = ''; }
      else if (faire === 'coller') M.doc = { id: 'colle', nom: 'Votre texte', icone: '📋', texte: M.collage };
      else if (faire === 'retour') { M.vu = null; M.chemin = null; M.message = ''; window.scrollTo(0, 0); }
      else if (faire === 'envoyer') {
        if (M.chemin === 'idee' || M.doc.id !== 'colle' || M.doc.texte.trim().length >= 20) { envoyer(0); return; }
        M.message = A.refus.VIDE;
      } else if (faire === 'arreter') {
        // pendant une attente de file, il n'y a plus d'appel à couper
        if (M.travail) { var w = M.travail; w.arret.abort(); if (M.message) { M.travail = null; M.vu = null; M.message = ''; rendre(true); } }
        return;
      } else if (faire === 'autre') {
        M.chemin = M.resultats[M.vu].chemin; M.vu = null; rendre(true);
        var c = z.querySelector('.s-ate-modeles'); if (c) c.scrollIntoView({ block: 'center' });
        return;
      } else if (faire === 'copier') {
        copierTexte(b, M.resultats[M.vu].texte);
        return;
      } else return;
      rendre(true);
      if (faire === 'coller') { var ta = z.querySelector('textarea'); if (ta) ta.focus(); }
    });
    z.addEventListener('input', function (ev) {
      var s = ev.target.getAttribute('data-saisie');
      if (s === 'texte') { M.collage = ev.target.value; if (M.doc) M.doc.texte = M.collage; }
      else if (s === 'demande') M.demande = ev.target.value;
      else if (s === 'idee') M.idee = ev.target.value;
      else return;
      // seul le bouton d'envoi dépend de la saisie : le champ n'est pas reconstruit
      var go = z.querySelector('[data-faire="envoyer"]'), l = libelleEnvoi();
      // réécrit seulement s'il change : sinon Safari perd l'appui en cours (la correction
      // automatique relance « input » au moment où le doigt quitte le champ)
      if (go && go.textContent !== l) go.textContent = l;
      if (go) go.disabled = l !== 'Oui, j’envoie';
    });
    z.addEventListener('change', function (ev) {
      if (ev.target.type !== 'file' || !ev.target.files[0]) return;
      M.message = '';
      preparer(ev.target.files[0]).then(function (d) { M.doc = d; rendre(true); }, function (e) { M.message = A.refus[e.message] || A.refus.FICHIER; rendre(true); });
    });

    var moiVue = vue = { z: z, rendre: rendre };
    nouveauDepart(etat(ctx).debut);
    rendre(true);
    var essaisVus = etat(ctx).essais, jetonsVus = etat(ctx).jetons;
    off = ctx.surEtat(function () {
      var e = etat(ctx);
      nouveauDepart(e.debut);
      // une part agrandie en direct rouvre la tablette ; la base garde le dernier mot
      if (e.jetons !== jetonsVus) { if (M.jetons != null) M.jetons = Math.max(0, M.jetons + e.jetons - jetonsVus); if (e.jetons > jetonsVus) M.fini = false; jetonsVus = e.jetons; }
      if (e.essais !== essaisVus) { if (M.reste != null) M.reste = Math.max(0, M.reste + e.essais - essaisVus); essaisVus = e.essais; }
      if (!M.travail) rendre();
    });
    // un nouveau départ donné par le conducteur rend les essais
    function nouveauDepart(debut) {
      if (!debut || debut === M.debut) return;
      if (M.debut) { M.reste = null; M.jetons = null; M.fini = false; M.avant = M.resultats.length; }
      M.debut = debut; garder();
    }
    return function () { vie = false; if (vue === moiVue) vue = null; if (typeof off === 'function') off(); };
  }

  /* ============================================================
   *  « Relire mes réponses », aux étapes qui suivent l'atelier : un bouton
   *  dans la barre du haut, où il ne recouvre ni 💡, ni 💛, ni l'étape, et
   *  une fenêtre. Effacé avec les réponses par la remise à zéro.
   * ============================================================ */
  var relireBouton = null, relireFenetre = null;
  function apresAtelier() {
    var d = Seance.deroule || [], e = Seance.etapeCourante(), a = -1, i = -1;
    d.forEach(function (x, k) { if (x.type === 'atelier') a = k; if (e && x.id === e.id) i = k; });
    return a >= 0 && i > a;
  }
  function majRelire() {
    if (Seance.role !== 'participer') return;
    var oui = M.resultats.length > 0 && apresAtelier();
    if (oui && !relireBouton) {
      var barre = document.querySelector('.s-barre');
      if (!barre) return;
      var st = document.createElement('style');
      st.textContent = '.s-ate-rouvrir{flex:none;min-height:44px;padding:0 1rem;border:0;border-radius:999px;background:var(--ch-jaune,#FFCE44);color:var(--ch-marine,#2A3058);font:700 1rem "Inter",system-ui,sans-serif;white-space:nowrap;cursor:pointer}' +
        '.s-ate-rouvrir[hidden]{display:none}.s-ate-rouvrir:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
        '.s-ate-relire{width:min(980px,calc(100vw - 24px));max-height:calc(100dvh - 24px);box-sizing:border-box;margin:auto;padding:1.1rem 1.2rem 1.3rem;border:0;border-radius:20px;background:var(--ch-gris,#EDEDED);overflow-y:auto}' +
        '.s-ate-relire::backdrop{background:rgba(42,48,88,.55)}.s-ate-relire .s-ate-tab{padding-bottom:0}.s-ate-relire h2{flex:1;margin:0;font:700 1.6rem/1.2 "Space Grotesk","Inter",sans-serif;outline:none}' +
        'html[data-acc-taille] .s-ate-relire .s-ate-tab{zoom:var(--acc-z)}html.s-ate-relit{overflow:hidden}';
      document.head.appendChild(st);
      relireBouton = document.createElement('button');
      relireBouton.type = 'button'; relireBouton.className = 's-ate-rouvrir';
      relireBouton.setAttribute('aria-haspopup', 'dialog');
      relireBouton.textContent = A.relire.bouton;
      relireBouton.addEventListener('click', function () { ouvrirRelire(M.resultats.length - 1); });
      barre.insertBefore(relireBouton, barre.querySelector('.acc-bouton'));
    }
    if (relireBouton) relireBouton.hidden = !oui;
    if (!oui && relireFenetre && relireFenetre.open) relireFenetre.close();
  }
  function ouvrirRelire(n) {
    var d = relireFenetre;
    if (!d) {
      d = relireFenetre = document.createElement('dialog');
      d.className = 's-ate-relire'; d.setAttribute('aria-labelledby', 's-ate-relire-titre');
      d.addEventListener('close', function () { document.documentElement.classList.remove('s-ate-relit'); d.innerHTML = ''; });
      d.addEventListener('click', function (ev) {
        var b = ev.target.closest('button');
        if (ev.target === d || (b && b.hasAttribute('data-fermer'))) { d.close(); return; }
        if (!b) return;
        if (b.hasAttribute('data-copier')) copierTexte(b, M.resultats[Number(b.getAttribute('data-copier'))].texte);
        else { var i = b.getAttribute('data-relire'); dessinerRelire(Number(i)); d.querySelector('[data-relire="' + i + '"]').focus(); }
      });
      document.body.appendChild(d);
    }
    dessinerRelire(n);
    document.documentElement.classList.add('s-ate-relit');
    d.showModal();
    d.querySelector('h2').focus();
  }
  function dessinerRelire(n) {
    var r = M.resultats[n], page = estPage(r.tache);
    relireFenetre.innerHTML = '<div class="s-ate-tab"><header class="s-ate-tete"><h2 id="s-ate-relire-titre" tabindex="-1">' + esc(A.relire.titre) + '</h2><button type="button" data-fermer>Fermer</button></header>' +
      (M.resultats.length > 1 ? '<div class="s-ate-deja">' + M.resultats.map(function (x, i) {
        return '<button type="button" data-relire="' + i + '" aria-pressed="' + (i === n) + '"><b>' + esc(nomDe(x)) + '</b></button>';
      }).join('') + '</div>' : '') +
      '<p class="s-ate-verif">' + esc(tacheDe(r.tache).nom + ' · ' + trouver(A.modeles, r.modele).nom) + ' · ' + cents(r.fin.cout) + '</p>' +
      (r.fin.repetition ? '<p class="s-ate-repet">' + esc(A.repetition.mention) + '</p>' : '') +
      (page ? cadreJeu() : '<article class="s-ate-texte">' + mettreEnForme(r.texte) + '</article>') +
      '<p class="s-ate-verif"><span aria-hidden="true">👀</span> ' + esc(A.verifier) + '</p>' +
      '<footer class="s-ate-suite">' + (page ? '' : '<button type="button" data-copier="' + n + '">Copier</button>') + '<span>' + esc(A.relire.garde) + '</span></footer></div>';
    if (page) relireFenetre.querySelector('iframe').srcdoc = pageIsolee(r.texte);
    relireFenetre.scrollTop = 0;
  }
  Seance.surEtape(majRelire);
  Seance.surRemiseAZero(function () {
    if (Seance.role !== 'participer') return;
    var w = M.travail;
    M = neuf();
    if (w) w.arret.abort();
    try { sessionStorage.removeItem(CLE); } catch (e) { /* rien */ }
    majRelire();
  });

  /* ============================================================
   *  La jauge (projection, conducteur)
   * ============================================================ */
  /* les demandes : la base quand on y est (le compte exact, demandes en
     cours comprises), sinon ce que les tablettes ont annoncé */
  function suivreDemandes(ctx, rendre) {
    var deBase = null, vie = true, h = null;
    function duCanal() {
      var l = [], zero = Number((ctx.etat || {}).zero) || 0;   // rien d'avant « Repartir de zéro »
      var t = ctx.toutes() || {};                    // { clé: [{ p, v, t }] }
      Object.keys(t).forEach(function (cle) {
        if (/^d\d/.test(cle)) t[cle].forEach(function (x) { if (x.v && typeof x.v.c === 'number' && !(x.t < zero)) l.push({ modele: x.v.m, tache: x.v.t, cout: x.v.c, lus: Number(x.v.l) || 0, ecrits: Number(x.v.e) || 0, t: x.t }); });
      });
      return l.sort(function (a, b) { return (a.t || 0) - (b.t || 0); });
    }
    // deuxième argument : où lire les tokens. La base d'abord ; si sa lecture
    // ne les rend pas, les tablettes les ont dits.
    function dire() {
      if (!vie) return;
      var l = deBase || duCanal();
      rendre(l, deBase && deBase.length && deBase[0].lus === undefined ? duCanal() : l);
    }
    function relire() {
      if (!vie) return;
      if (base() && !ctx.simulation) {
        window.SeanceBase.demandes(etat(ctx).debut).then(function (d) {
          deBase = d.map(function (x) { return { modele: x.modele, tache: x.tache, cours: x.etat === 'cours', cout: x.cout / 1e6, lus: x.jetons_lus, ecrits: x.jetons_ecrits }; }); dire();
        }, function () { deBase = null; dire(); });
      }
      h = setTimeout(relire, 3000);
    }
    var o1 = ctx.surChangement(dire), o2 = ctx.surEtat ? ctx.surEtat(dire) : null;
    dire(); relire();
    return function () { vie = false; clearTimeout(h); [o1, o2].forEach(function (o) { if (typeof o === 'function') o(); }); };
  }
  /* depense : ce qui est fini. La base, elle, compare au budget les demandes
     en cours aussi, à leur coût maximal, et rend la différence à la fin. */
  function bilanDe(liste, tokens, budget) {
    var s = { n: 0, cours: 0, depense: 0, lus: 0, ecrits: 0, modeles: {}, taches: {} };
    function m(id) { return s.modeles[id] = s.modeles[id] || { n: 0, c: 0, j: 0 }; }
    liste.forEach(function (x) {
      if (x.cours) { s.cours++; return; }
      s.n++; s.depense += x.cout; m(x.modele).n++; m(x.modele).c += x.cout;
      var sorte = trouver(A.rendus, x.tache) ? 'idees' : x.tache;
      s.taches[sorte] = (s.taches[sorte] || 0) + 1;
    });
    tokens.forEach(function (x) {
      if (x.cours) return;
      s.lus += x.lus || 0; s.ecrits += x.ecrits || 0; m(x.modele).j += (x.lus || 0) + (x.ecrits || 0);
    });
    s.reste = Math.max(0, budget - s.depense);
    // la base n'accepterait plus une demande ordinaire avec Opus (0,09 $ au plus)
    s.vide = s.n > 0 && budget - s.depense < 0.1;
    return s;
  }
  /* ceux dont le dernier chemin est « je regarde » */
  function regardent(ctx) { return ctx.reponses('chemin').filter(function (x) { return x.v === 'voir'; }).length; }

  /* un chiffre qui monte jusqu'à sa valeur, sans à-coups */
  function chiffreQuiMonte(calme) {
    var cours = {};
    return {
      vers: function (noeud, cle, cible, format) {
        var c = cours[cle] = cours[cle] || { v: 0, cible: null, h: 0 };
        if (c.cible === cible) return;
        c.cible = cible; cancelAnimationFrame(c.h);
        if (calme) { c.v = cible; noeud.textContent = format(cible); return; }
        var de = c.v, t0 = performance.now();
        (function pas() {
          var k = Math.min(1, (performance.now() - t0) / 900), f = 1 - Math.pow(1 - k, 3);
          c.v = de + (cible - de) * f;
          noeud.textContent = format(k < 1 ? c.v : cible);
          if (k < 1) c.h = requestAnimationFrame(pas);
        })();
      },
      fin: function () { Object.keys(cours).forEach(function (k) { cancelAnimationFrame(cours[k].h); }); }
    };
  }

  function projeter(el, ctx) {
    var der = '', monte = chiffreQuiMonte(ctx.reduireMouvement);
    el.classList.add('s-ate');
    if (ctx.reduireMouvement) el.classList.add('s-ate-calme');
    var off = suivreDemandes(ctx, function (liste, tokens) {
      var e = etat(ctx), ph = phase(ctx), s = bilanDe(liste, tokens, e.budget), voient = ph === 'avant' ? 0 : regardent(ctx);
      var cle = ph === 'avant' ? ph + e.budget : [ph, s.n, s.cours, s.depense, s.lus + s.ecrits, voient, e.budget].join('|');
      if (cle === der) return;
      der = cle;
      if (ph === 'avant') {
        el.innerHTML = '<div class="s-ate-scene"><h2 class="s-ate-titre">' + esc(A.titre) + '</h2><ol class="s-ate-pas">' + A.chemins.map(function (p, i) {
          return '<li style="--j:' + i + '"><span aria-hidden="true">' + esc(p.icone) + '</span>' + esc(p.nom) + '<i>' + esc(p.detail) + '</i></li>';
        }).join('') + '</ol><p class="s-ate-budget"><b>' + Math.round(eur(e.budget)) + ' €</b> pour toute la salle.<br>' + esc(A.budgetPhrase) + '</p>' +
          '<p class="s-ate-regle"><span aria-hidden="true">🔒</span> ' + esc(A.regle) + '</p></div>';
        return;
      }
      if (!el.querySelector('.s-ate-chiffres')) {
        el.innerHTML = '<div class="s-ate-scene s-ate-direct"><h2 class="s-ate-titre" data-q="titre"></h2>' +
          '<div class="s-ate-chiffres"><div class="s-ate-argent"><b><span data-q="depense">0,00</span> €</b><i class="s-ate-jauge" role="img"><i></i></i><span data-q="reste"></span></div>' +
          '<div><b data-q="lus">0</b><span>tokens lus</span></div><div><b data-q="ecrits">0</b><span>tokens écrits</span></div></div>' +
          '<div class="s-ate-explique">' + tokenHtml('s-ate-token') + '<p>' + esc(A.token.prix) + '</p></div>' +
          '<ul class="s-ate-cols">' + A.modeles.map(function (m) {
            return '<li data-m="' + m.id + '"><b>' + esc(m.nom) + '</b><span class="s-ate-barre"><i></i></span><em data-c="cout"></em><span data-c="n"></span><span data-c="j"></span></li>';
          }).join('') + '</ul><p class="s-ate-compte" data-q="compte"></p></div>';
      }
      el.querySelector('.s-ate-direct').setAttribute('data-phase', ph);
      var q = function (n) { return el.querySelector('[data-q="' + n + '"]'); };
      q('titre').textContent = ph === 'bilan' ? A.bilanTitre : s.vide ? A.vide : A.sous;
      monte.vers(q('depense'), 'depense', eur(s.depense), function (x) { return virgule(x, 2); });
      monte.vers(q('lus'), 'lus', s.lus, milliers);
      monte.vers(q('ecrits'), 'ecrits', s.ecrits, milliers);
      var part = Math.max(0, Math.min(1, s.depense / e.budget)), j = el.querySelector('.s-ate-jauge');
      j.style.setProperty('--part', part);
      j.setAttribute('aria-label', virgule(eur(s.depense), 2) + ' euros dépensés sur ' + Math.round(eur(e.budget)));
      q('reste').textContent = 'dépensés sur ' + Math.round(eur(e.budget)) + ' €';
      var max = 0;
      A.modeles.forEach(function (m) { if (s.modeles[m.id]) max = Math.max(max, s.modeles[m.id].c); });
      A.modeles.forEach(function (m) {
        var c = el.querySelector('[data-m="' + m.id + '"]'), x = s.modeles[m.id] || { n: 0, c: 0, j: 0 };
        c.style.setProperty('--part', max ? x.c / max : 0);
        c.querySelector('[data-c="cout"]').textContent = euros(x.c);
        c.querySelector('[data-c="n"]').textContent = pluriel(x.n, 'essai');
        c.querySelector('[data-c="j"]').textContent = milliers(x.j) + ' tokens';
      });
      var watts = A.energie && s.ecrits >= 1000 ? '<span><span aria-hidden="true">⚡</span> <b>' + rond(s.ecrits * A.energie.bas) + ' à ' + rond(s.ecrits * A.energie.haut) + ' Wh</b> ' + esc(A.energie.phrase) + '</span>' : '';
      q('compte').innerHTML = (ph === 'bilan'
        ? A.taches.concat({ id: 'idees', icone: '💡', nom: 'Une idée' }).filter(function (t) { return s.taches[t.id]; }).map(function (t) { return '<span>' + esc(t.icone + ' ' + t.nom) + ' <b>' + s.taches[t.id] + '</b></span>'; }).join('')
        : s.n || s.cours || voient
          ? (s.n ? '<span><b>' + milliers(s.n) + '</b> essai' + (s.n > 1 ? 's' : '') + ', ' + cents(s.depense / s.n) + ' en moyenne</span>' : '') +
            (s.cours ? '<span><b>' + s.cours + '</b> en train de s’écrire</span>' : '') +
            (voient ? '<span><span aria-hidden="true">👀</span> <b>' + voient + '</b> ' + (voient > 1 ? 'regardent' : 'regarde') + ' sans rien dépenser</span>' : '')
          : '<span>Qui commence ?</span>') + watts;
    });
    return function () { off(); monte.fin(); };
  }

  function basculer(ctx) {
    var e = etat(ctx);
    if (e.ouvert) ctx.poser({ ouvert: false, bilan: true });
    else ctx.poser({ ouvert: true, bilan: false, debut: e.debut || Date.now() - 2000, budget: e.budget, essais: e.essais, jetons: e.jetons });
  }
  function conducteur(el, ctx) {
    el.innerHTML = '<div class="s-ate-cond"><p data-q="etat"></p><p><button type="button" data-faire="ouvrir"></button> <button type="button" class="s-pas-projete" data-faire="neuf">Repartir de zéro</button></p>' +
      '<p class="s-pas-projete s-ate-regles"><label>Budget <input type="number" min="1" max="100" step="1" data-regle="budget"> €</label> <label>Essais par onglet <input type="number" min="1" max="10" step="1" data-regle="essais"></label> <label>Tokens par onglet <input type="number" min="5000" max="200000" step="1000" data-regle="jetons" class="s-ate-large"></label></p>' +
      '<p class="s-ate-detail" data-q="modeles"></p><p class="s-pas-projete" data-q="pret" role="status"></p></div>';
    var q = function (n) { return el.querySelector('[data-q="' + n + '"]'); };
    var acces = base();
    if (!acces) q('pret').textContent = 'Répétition sur cet ordinateur : les tablettes montrent un texte d’exemple. Aucune IA n’est appelée, rien n’est dépensé.';
    else {
      q('pret').textContent = 'Je vérifie que Claude est branché…';
      fetch(acces.url, { headers: { apikey: acces.cle } }).then(function (r) { return r.json(); }).then(function (j) {
        q('pret').textContent = j.pret ? '✅ Claude est branché.' : '⚠️ La fonction ne trouve pas la clé d’API : voir LISEZMOI, « L’atelier ». Sinon, passez cette étape.';
      }).catch(function () { q('pret').textContent = '⚠️ La fonction « seance-atelier » ne répond pas : à déployer (LISEZMOI, « L’atelier »), ou passez cette étape.'; });
    }
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'), f = b && b.getAttribute('data-faire');
      if (f === 'ouvrir') basculer(ctx);
      if (f === 'neuf') { var e = etat(ctx); ctx.poser({ ouvert: e.ouvert, bilan: false, debut: Date.now(), zero: Date.now(), budget: e.budget, essais: e.essais, jetons: e.jetons }); }
    });
    el.addEventListener('change', function (ev) {
      var n = ev.target.getAttribute('data-regle'), v = Number(ev.target.value), p = {};
      if (!n || !(v > 0)) return;
      p[n] = n === 'jetons' ? Math.max(5000, Math.min(v, 200000)) : n === 'budget' ? Math.min(100, Math.round(v / A.euro)) : Math.min(v, 10); ctx.poser(p);
    });
    var off = suivreDemandes(ctx, function (liste, tokens) {
      var e = etat(ctx), s = bilanDe(liste, tokens, e.budget);
      q('etat').innerHTML = '<b>' + (e.ouvert ? 'Ouvert' : e.bilan ? 'Fermé, bilan à l’écran' : 'Pas encore ouvert') + '</b> · ' + pluriel(s.n, 'essai') + ' · ' + euros(s.depense) + ' sur ' + Math.round(eur(e.budget)) + ' € · ' + milliers(s.lus) + ' tokens lus, ' + milliers(s.ecrits) + ' écrits';
      q('modeles').innerHTML = A.modeles.map(function (m) {
        var x = s.modeles[m.id] || { n: 0, c: 0, j: 0 };
        return '<span><b>' + esc(m.nom) + '</b> ' + pluriel(x.n, 'essai') + ' · ' + esc(euros(x.c)) + ' · ' + milliers(x.j) + ' tokens</span>';
      }).join('');
      el.querySelector('[data-faire="ouvrir"]').textContent = e.ouvert ? 'Fermer et montrer le bilan' : 'Ouvrir l’atelier';
      [].forEach.call(el.querySelectorAll('[data-regle]'), function (i) { if (document.activeElement !== i) { var k = i.getAttribute('data-regle'); i.value = k === 'budget' ? Math.round(eur(e.budget)) : e[k]; } });
    });
    return function () {
      off();
      // Loïc est passé à une autre étape sans fermer : plus personne ne dépense.
      // (La projection qui montre ce pilotage le quitte aussi, sans rien fermer.)
      var ici = Seance.etapeCourante();
      if (Seance.role === 'conducteur' && ici && ici.id !== ctx.etape.id && etat(ctx).ouvert) ctx.poser({ ouvert: false, bilan: true });
    };
  }

  Seance.enregistrer('atelier', {
    projeter: projeter,
    participer: participer,
    conducteur: conducteur,
    // → ouvre, puis ferme sur le bilan, puis passe à la suite
    avancer: function (ctx) { if (phase(ctx) === 'bilan') return false; basculer(ctx); return true; },
    reculer: function (ctx) {
      var ph = phase(ctx);
      if (ph === 'avant') return false;
      if (ph === 'bilan') basculer(ctx); else ctx.poser({ ouvert: false, bilan: false });
      return true;
    },
    simuler: function (p) {
      var a = p.alea();
      if (a < 0.15) return [['chemin', 'voir', 1500 + p.alea() * 15000]];
      var idee = a < 0.5, t = 2000 + p.alea() * 25000, n = 1 + Math.floor(p.alea() * 3), l = [['chemin', idee ? 'idee' : 'document', t / 2]];
      for (var i = 0; i < n; i++) {
        var b = p.alea(), m = b < 0.25 ? 'haiku' : b < 0.55 ? 'sonnet' : b < 0.9 ? 'opus' : 'fable';
        var jeu = i === 0 && p.alea() < 0.2, x = idee ? (jeu ? 'idee-jeu' : 'idee') : jeu ? 'jeu' : A.taches[Math.floor(p.alea() * 4)].id;
        var lus = Math.round((idee ? 450 : 1200) + p.alea() * (idee ? 200 : 2000)), ecrits = Math.round(jeu ? 3500 + p.alea() * 3500 : 900 + p.alea() * 1800);
        l.push(['d' + (i + 1) + '-0', { m: m, t: x, c: coutDe(m, lus, ecrits), l: lus, e: ecrits }, t]);
        t += 8000 + p.alea() * 20000;
      }
      return l;
    },
    decrire: function (ctx) {
      var e = etat(ctx), ph = phase(ctx);
      if (ph === 'avant') return A.titre + '. Trois chemins : ' + A.chemins.map(function (p) { return p.nom; }).join(', ') + '. ' + Math.round(eur(e.budget)) + ' euros pour toute la salle. ' + A.budgetPhrase + ' ' + A.regle;
      return ph === 'ouvert' ? 'L’écran montre ce que la salle dépense, en euros et en tokens, au fur et à mesure, et la part de chaque modèle. ' + A.token.phrase : 'L’écran montre le bilan : ce que la salle a dépensé, avec quels modèles et pour quoi faire.';
    }
  });
})();
