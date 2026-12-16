/* ============================================================
 *  assets/idees.js — le formulaire d'idées, fil rouge de la séance
 *  (séance du 18/12 ; agent « engagement »).
 *
 *  TABLETTE (participer.html)
 *    - Un bouton 💡 « Mon idée », en bas à droite, présent de la balade à
 *      la fin de la séance. Avant : seulement pendant « Comment je
 *      produis » (TYPES_AVANT), réduit à l'ampoule ; masqué ailleurs,
 *      pour ne rien couvrir quand on répond.
 *    - Tout élément [data-idees-ouvrir] d'une étape l'ouvre aussi
 *      (bouton tout fait : SeanceIdees.bouton(texte)).
 *    - Une fenêtre s'ouvre d'elle-même une fois, après 3 étapes
 *      répondues (accueil exclu ; météo et nuage comptent pour deux),
 *      pendant une étape calme (TYPES_CALMES) : la balade, 90 s après
 *      le profil donné, ou « On en parle ». Jamais par-dessus un vote.
 *      « Plus tard » la referme ; elle revient UNE fois, deux
 *      activités et au moins 4 minutes plus tard. Plus rien une fois
 *      la fiche envoyée.
 *    - participer.html?idee=1 ouvre la fenêtre tout de suite.
 *    - Champs : prénom, nom, équipe ; d'où part l'idée (une réalisation
 *      de la bibliothèque, ou une idée nouvelle) ; des idées (plusieurs) ;
 *      ce qui vous a inspiré (cases à cocher, INSPIRATIONS ci-dessous).
 *      « Je retourne voir » ouvre la bibliothèque dans un autre onglet : le
 *      brouillon attend. Depuis une fiche, « Je pars de celle-ci »
 *      (../../assets/seance-pont.js) revient ici, la fiche déjà choisie.
 *    - Brouillon gardé sur la tablette, dans l'onglet :
 *      sessionStorage['formation.idees.brouillon'] (survit à un
 *      rechargement, part avec l'onglet ; aucun nom dans localStorage,
 *      partagé avec les autres sites de l'origine) ; « Effacer de cette
 *      tablette » l'efface.
 *    - Envoi : Seance.repondre('idees', 'fiche', {…}, b.p) ; modifiable
 *      ensuite (même fiche, la dernière version remplace).
 *    - ANONYMAT : b.p est l'identifiant de cette fiche, tiré au hasard
 *      (Seance.idPrive()), gardé avec le brouillon. Ce n'est jamais celui
 *      de la tablette (Seance.moi), et aucun message ne porte les deux :
 *      un nom ne se rattache ni à la météo, ni aux ♥, ni aux traces.
 *    - « Vous pouvez la montrer à l'écran, sans mon nom » : décochée par
 *      défaut (fiche.montrer) ; « Montrer une idée » (etapes/retours.js) ne
 *      propose que les fiches cochées.
 *    - La mention dit à quoi ça sert, qui lit, jusqu'à quand.
 *
 *  CONDUCTEUR (index.html) : remplit section#s-idees-conducteur (la
 *  crée dans la colonne de droite si la page ne l'a pas) : le compte,
 *  la liste (repliée par défaut : elle porte des noms), l'export CSV
 *  (téléchargement local, rien ne part sur le réseau). Le noyau ne
 *  garde les idées qu'en mémoire (réponses privées) : le conducteur
 *  en tient une copie dans SON onglet (sessionStorage
 *  'formation.seance.<salle>.idees-recues'), pour qu'un rechargement
 *  ne les perde pas.
 *
 *  PROJECTION : RIEN. Jamais de nom à l'écran, même en vue conducteur
 *  projetée ; un conducteur chargé dans un cadre n'affiche que le compte.
 *  (Un texte relu par Loïc peut s'afficher, sans nom, si son auteur a coché
 *  la case : etapes/retours.js.)
 *
 *  window.SeanceIdees : inspiration(id) → {ic, court} et INSPIRATIONS,
 *  partout ; ouvrir(), fermer(), bouton(texte), envoye() sur la tablette ;
 *  fiches() et oublier() (vide la copie du conducteur, après une remise à
 *  zéro qui le demande) sur le conducteur seul.
 * ============================================================ */
(function (global) {
  'use strict';
  var S = global.Seance;
  if (!S) return;

  var SEUIL = 3;                       // étapes répondues avant la 1re ouverture
  var RELANCE_ETAPES = 2;              // … puis deux de plus pour la relance
  var RELANCE_MS = 4 * 60 * 1000;      // … et au moins 4 minutes après « Plus tard »
  var DUREE = 'Gardé tant que je suis référent. Demandez, j’efface.';   // Loïc, 15/12 (CONTRAT.md § 6)
  var MAX_IDEES = 8, MAX_IDEE = 600, MAX_CHAMP = 60;
  var CLE_BROUILLON = 'formation.idees.brouillon';

  /* Ce qui a inspiré. Des clés fixes, sans numéro de
     fiche : les fiches peuvent être regroupées ou renumérotées. */
  var INSPIRATIONS = [
    { id: 'diapason', ic: '🎯', court: 'Diapason, le quiz maison' },
    { id: 'tablettes', ic: '📱', court: 'Une séance pilotée sur tablettes' },
    { id: 'rituel', ic: '🔔', court: 'Le rituel de séance et le suivi' },
    { id: 'cartes', ic: '🗂️', court: 'La Boîte à cartes' },
    { id: 'redaction', ic: '✍️', court: 'Corriger les réponses rédigées' },
    { id: 'correcteur', ic: '📷', court: 'Le Correcteur : copies filmées' },
    { id: 'trombi', ic: '🙂', court: 'Le trombinoscope qui s’apprend' },
    { id: 'padago', ic: '🔒', court: 'Padago, les pads à cadenas' },
    { id: 'resonance', ic: '🤝', court: 'Résonance, le tutorat entre pairs' },
    { id: 'fiches-a4', ic: '📄', court: 'Les fiches A4 et leur version PAP' },
    { id: 'labos', ic: '🧪', court: 'Les labos virtuels' },
    { id: 'seance', ic: '✨', court: 'Cette séance elle-même' }
  ];
  function inspiration(id) {
    for (var i = 0; i < INSPIRATIONS.length; i++) if (INSPIRATIONS[i].id === String(id)) return INSPIRATIONS[i];
    return null;
  }
  global.SeanceIdees = { INSPIRATIONS: INSPIRATIONS, inspiration: inspiration };

  var esc = S.esc || function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  function lire(stock, cle, defaut) {
    try { var t = stock.getItem(cle); return t ? JSON.parse(t) : defaut; } catch (e) { return defaut; }
  }
  function ecrire(stock, cle, v) {
    try { stock.setItem(cle, JSON.stringify(v)); } catch (e) { /* plein ou refusé */ }
  }
  function propre(s, max) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, max); }
  function hasard() { return Math.random().toString(36).slice(2, 10); }

  /* une réponse hors de l'étape courante (noyau v2, sinon repli local) */
  var canalRepli = null;
  function repondreHors(etapeId, cle, v, p) {
    if (typeof S.repondre === 'function') { try { S.repondre(etapeId, cle, v, p); return true; } catch (e) { /* repli */ } }
    try {
      if (!canalRepli) canalRepli = new BroadcastChannel('formation-seance-' + S.salle);
      canalRepli.postMessage({ k: 'rep', etape: etapeId, cle: cle, p: p, v: v, t: Date.now() });
      return true;
    } catch (e) { return false; }
  }

  /* ======================= TABLETTE ======================= */
  function tablette() {
    var CLE_ETAT = 'formation.seance.' + S.salle + '.idees';
    var CLE_MES = 'formation.seance.' + S.salle + '.mes';
    var etat = lire(sessionStorage, CLE_ETAT, null) || { ouvertures: 0, ferme: 0, base: 0 };
    var b = chargerBrouillon();
    var ouvert = false, minuterie = null, dernierFocus = null;
    var repondues = {};   // étapes où la tablette a répondu (hors accueil)

    function chargerBrouillon() {
      var x = lire(sessionStorage, CLE_BROUILLON, null);
      if (!x || x.v !== 1) x = { v: 1, id: 'i-' + hasard(), prenom: '', nom: '', equipe: '', idees: [''], inspire: [], depart: '', montrer: false, envoye: 0, modifie: false, sauve: 0 };
      // l'identifiant de la fiche : le sien, jamais celui de la tablette
      if (!x.p || x.p === S.moi) { x.p = S.idPrive ? S.idPrive() : 'i-' + hasard(); ecrire(sessionStorage, CLE_BROUILLON, x); }
      x.montrer = x.montrer === true;
      x.depart = /^(neuf|f\d{2})$/.test(x.depart) ? x.depart : '';
      if (!Array.isArray(x.idees) || !x.idees.length) x.idees = [''];
      if (!Array.isArray(x.inspire)) x.inspire = [];
      return x;
    }
    function sauverBrouillon() { b.sauve = Date.now(); ecrire(sessionStorage, CLE_BROUILLON, b); }
    function sauverEtat() { ecrire(sessionStorage, CLE_ETAT, etat); }
    function nbIdees() { return b.idees.filter(function (x) { return propre(x, MAX_IDEE); }).length; }

    /* ---- le bouton 💡 ---- */
    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 's-idees-fab';
    fab.setAttribute('aria-haspopup', 'dialog');
    fab.innerHTML = '<span class="s-idees-fab-ic" aria-hidden="true">💡</span><span class="s-idees-fab-t" aria-hidden="true">Mon idée</span><span class="s-idees-fab-n" aria-hidden="true"></span>';
    document.body.appendChild(fab);
    function majFab() {
      var n = nbIdees();
      var pastille = fab.querySelector('.s-idees-fab-n');
      pastille.textContent = b.envoye && !b.modifie ? '✓' : (n ? String(n) : '');
      pastille.hidden = !pastille.textContent;
      fab.setAttribute('aria-label', 'Mon idée' + (n ? ' (' + n + ')' : '') + (b.envoye ? ', envoyées' : ''));
    }
    fab.addEventListener('click', function () { ouvrir(false); });
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-idees-ouvrir]')) ouvrir(false);
    });
    /* visible de la balade à la fin ; avant, pendant TYPES_AVANT seulement */
    var TYPES_AVANT = ['ouverture'];
    var etapeVue = '', depuisVue = 0;
    function majVisible() {
      var d = S.deroule || [], e = S.etapeCourante ? S.etapeCourante() : null, ib = -1, ie = -1;
      for (var i = 0; i < d.length; i++) {
        if (ib < 0 && d[i].type === 'balade') ib = i;
        if (e && d[i].id === e.id) ie = i;
      }
      if (e && e.id !== etapeVue) { etapeVue = e.id; depuisVue = Date.now(); }
      var plein = ib >= 0 && ie >= ib;
      fab.hidden = !plein && !(e && TYPES_AVANT.indexOf(e.type) >= 0);
      fab.classList.toggle('s-idees-fab-plein', plein);
    }

    /* ---- la fenêtre ---- */
    var voile = document.createElement('div');
    voile.className = 's-idees-voile';
    voile.hidden = true;
    voile.innerHTML =
      '<div class="s-idees-boite" role="dialog" aria-modal="true" aria-labelledby="s-idees-titre">' +
        '<button type="button" class="s-idees-fermer" data-fermer aria-label="Fermer">×</button>' +
        '<header class="s-idees-tete">' +
          '<span class="s-idees-ampoule" aria-hidden="true">💡</span>' +
          '<div><h2 id="s-idees-titre" tabindex="-1">Vous avez des idées ?</h2>' +
          '<p>Commencez à les noter. Vous compléterez plus tard.</p></div>' +
        '</header>' +
        '<form class="s-idees-form" novalidate>' +
          '<fieldset><legend>Vous</legend><div class="s-idees-vous">' +
            '<label><span>Prénom</span><input name="prenom" autocomplete="given-name" maxlength="' + MAX_CHAMP + '"></label>' +
            '<label><span>Nom</span><input name="nom" autocomplete="family-name" maxlength="' + MAX_CHAMP + '"></label>' +
            '<label class="s-idees-large"><span>Équipe</span><input name="equipe" maxlength="' + MAX_CHAMP + '" placeholder="discipline, service…"></label>' +
          '</div></fieldset>' +
          '<fieldset class="s-idees-depart"><legend>Votre idée part de…</legend><div class="s-idees-cases">' +
            '<label class="s-idees-case"><input type="radio" name="depart" value="f"><span class="s-idees-case-ic" aria-hidden="true">🧭</span><span class="s-idees-case-t">Une réalisation que j’ai vue<small>« J’y pense pour mon cours »</small></span></label>' +
            '<label class="s-idees-case"><input type="radio" name="depart" value="neuf"><span class="s-idees-case-ic" aria-hidden="true">✨</span><span class="s-idees-case-t">Une idée nouvelle<small>Que Loïc n’a pas montrée</small></span></label>' +
          '</div><div class="s-idees-fiche" data-fiche hidden><label><span class="f-cache">La réalisation</span><select name="fiche"><option value="">Laquelle ?</option></select></label></div>' +
          '<a class="s-idees-biblio" data-biblio target="_blank" rel="opener"><span aria-hidden="true">📚</span> Je retourne voir la bibliothèque</a></fieldset>' +
          '<fieldset class="s-idees-idees"><legend>Vos idées</legend>' +
            '<ol class="s-idees-liste"></ol>' +
            '<button type="button" class="s-idees-plus" data-plus>+ Une autre idée</button>' +
          '</fieldset>' +
          '<fieldset class="s-idees-inspi"><legend>Ce qui vous a inspiré</legend>' +
            '<div class="s-idees-cases"></div>' +
          '</fieldset>' +
          '<label class="s-idees-case s-idees-accord"><input type="checkbox" name="montrer">' +
            '<span class="s-idees-case-ic" aria-hidden="true">📽️</span>' +
            '<span class="s-idees-case-t">Vous pouvez la montrer à l’écran, sans mon nom</span></label>' +
          '<ul class="s-idees-mention" aria-label="Vos données">' +
            '<li><span aria-hidden="true">🎯</span> Pour en reparler avec vous</li>' +
            '<li><span aria-hidden="true">👤</span> Loïc la lit. La salle, seulement si vous cochez.</li>' +
            '<li><span aria-hidden="true">🗓️</span> ' + esc(DUREE) + '</li>' +
            '<li><span aria-hidden="true">🙈</span> Jamais votre nom à l’écran, ni à côté de vos autres réponses</li>' +
            '<li><span aria-hidden="true">📊</span> Ce qui vous a inspiré : compté avec les autres</li>' +
          '</ul>' +
          '<div class="s-idees-actions">' +
            '<button type="button" class="s-idees-tard" data-fermer>Plus tard</button>' +
            '<button type="submit" class="s-idees-envoyer">Envoyer à Loïc</button>' +
          '</div>' +
          '<p class="s-idees-statut" role="status"></p>' +
          '<button type="button" class="s-idees-effacer" data-effacer>Effacer de cette tablette</button>' +
        '</form>' +
      '</div>';
    document.body.appendChild(voile);
    var boite = voile.querySelector('.s-idees-boite');
    var form = voile.querySelector('form');
    var liste = voile.querySelector('.s-idees-liste');
    var cases = voile.querySelector('.s-idees-inspi .s-idees-cases');
    var statut = voile.querySelector('.s-idees-statut');
    var envoyerBtn = voile.querySelector('.s-idees-envoyer');

    cases.innerHTML = INSPIRATIONS.map(function (x) {
      return '<label class="s-idees-case"><input type="checkbox" name="inspire" value="' + esc(x.id) + '">' +
        '<span class="s-idees-case-ic" aria-hidden="true">' + esc(x.ic) + '</span>' +
        '<span class="s-idees-case-t">' + esc(x.court) + '</span></label>';
    }).join('');

    /* la bibliothèque : le même lien que la balade, de quoi revenir ici */
    (function () {
      var base = '';
      try { base = S.transport().choix === 'supabase' ? '&base=1' : ''; } catch (e) { /* local */ }
      voile.querySelector('[data-biblio]').href = '../decouvrir.html?seance=' + encodeURIComponent(S.salle) + '&sp=' + encodeURIComponent(S.moi || '') + base;
      voile.querySelector('[data-biblio]').addEventListener('click', function () { lireForm(); sauverBrouillon(); });
    })();
    /* le choix de la réalisation : mes ♥ d'abord, puis toutes */
    function remplirFiches() {
      var D = global.FORMATION_DONNEES, sel = form.fiche, fav = [];
      if (!D) {
        if (sel.getAttribute('data-charge')) return;
        sel.setAttribute('data-charge', '1');
        var sc = document.createElement('script');
        sc.src = '../donnees/fiches.js'; sc.onload = function () { if (global.FORMATION_DONNEES) remplirFiches(); };
        sc.onerror = function () { sel.removeAttribute('data-charge'); };
        document.head.appendChild(sc); return;
      }
      try { fav = JSON.parse(localStorage.getItem('formation.favoris') || '[]').map(String); } catch (e) { fav = []; }
      function opt(f) { return '<option value="' + esc(f.id) + '">' + esc(f.titre) + '</option>'; }
      var aimees = D.fiches.filter(function (f) { return fav.indexOf(f.id) >= 0; }), autres = D.fiches.filter(function (f) { return fav.indexOf(f.id) < 0; });
      sel.innerHTML = '<option value="">Laquelle ?</option>' + (aimees.length ? '<optgroup label="Mes ♥">' + aimees.map(opt).join('') + '</optgroup><optgroup label="Toutes les réalisations">' : '') + autres.map(opt).join('') + (aimees.length ? '</optgroup>' : '');
      if (b.depart[0] === 'f') sel.value = b.depart.slice(1);
    }
    function majDepart() {
      var d = form.querySelector('[name=depart]:checked');
      voile.querySelector('[data-fiche]').hidden = !d || d.value !== 'f';
    }
    function dessinerIdees() {
      liste.innerHTML = b.idees.map(function (x, i) {
        return '<li><label class="s-idees-idee"><span class="f-cache">Idée ' + (i + 1) + '</span>' +
          '<textarea name="idee" data-i="' + i + '" rows="2" maxlength="' + MAX_IDEE + '" placeholder="' +
          (i === 0 ? 'Le cours dont vous rêvez, un outil, une envie…' : 'Une autre…') + '">' + esc(x) + '</textarea></label>' +
          (b.idees.length > 1 ? '<button type="button" class="s-idees-moins" data-moins="' + i + '" aria-label="Retirer l’idée ' + (i + 1) + '">×</button>' : '') +
          '</li>';
      }).join('');
      voile.querySelector('[data-plus]').hidden = b.idees.length >= MAX_IDEES;
    }
    function remplir() {
      form.prenom.value = b.prenom; form.nom.value = b.nom; form.equipe.value = b.equipe;
      Array.prototype.forEach.call(form.querySelectorAll('[name=depart]'), function (x) { x.checked = !!b.depart && x.value === (b.depart === 'neuf' ? 'neuf' : 'f'); });
      form.fiche.value = ''; remplirFiches(); majDepart();
      dessinerIdees();
      Array.prototype.forEach.call(cases.querySelectorAll('input'), function (c) { c.checked = b.inspire.indexOf(c.value) >= 0; });
      form.montrer.checked = b.montrer;
      majStatut();
    }
    function heure(t) {
      var d = new Date(t);
      return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    }
    function majStatut(msg) {
      if (msg) statut.textContent = msg;
      else if (b.envoye && !b.modifie) statut.textContent = 'Envoyé à ' + heure(b.envoye) + ' ✓ Vous pouvez encore modifier.';
      else if (b.envoye) statut.textContent = 'Modifié : pensez à renvoyer.';
      else if (b.sauve) statut.textContent = 'Brouillon gardé sur cette tablette.';
      else statut.textContent = '';
      statut.className = 's-idees-statut' + (b.envoye && !b.modifie ? ' s-idees-ok' : '');
      // seulement s'il change : dans Safari, réécrire le bouton pendant l'appui
      // (la sortie du champ déclenche « change ») fait perdre le toucher
      var libelle = b.envoye ? 'Renvoyer' : 'Envoyer à Loïc';
      if (envoyerBtn.textContent !== libelle) envoyerBtn.textContent = libelle;
      majFab();
    }

    var minuterieSauve = null;
    function lireForm() {
      b.prenom = propre(form.prenom.value, MAX_CHAMP);
      b.nom = propre(form.nom.value, MAX_CHAMP);
      b.equipe = propre(form.equipe.value, MAX_CHAMP);
      b.idees = Array.prototype.map.call(liste.querySelectorAll('textarea'), function (t) { return String(t.value).slice(0, MAX_IDEE); });
      if (!b.idees.length) b.idees = [''];
      var d = form.querySelector('[name=depart]:checked');
      b.depart = !d ? '' : d.value === 'neuf' ? 'neuf' : form.fiche.value ? 'f' + form.fiche.value : global.FORMATION_DONNEES ? '' : b.depart;
      b.montrer = form.montrer.checked;
      b.inspire = Array.prototype.filter.call(cases.querySelectorAll('input'), function (c) { return c.checked; }).map(function (c) { return c.value; });
      if (b.envoye) b.modifie = true;
    }
    form.addEventListener('input', function () {
      lireForm();
      clearTimeout(minuterieSauve);
      minuterieSauve = setTimeout(function () { sauverBrouillon(); majStatut(); }, 400);
    });
    form.addEventListener('change', function () { majDepart(); lireForm(); sauverBrouillon(); majStatut(); });

    voile.addEventListener('click', function (e) {
      if (e.target === voile) { fermer(); return; }
      var t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-fermer')) { fermer(); return; }
      if (t.hasAttribute('data-plus')) {
        lireForm();
        if (b.idees.length < MAX_IDEES) b.idees.push('');
        dessinerIdees(); sauverBrouillon();
        var ta = liste.querySelectorAll('textarea'); if (ta.length) ta[ta.length - 1].focus();
        return;
      }
      if (t.hasAttribute('data-moins')) {
        lireForm();
        b.idees.splice(Number(t.getAttribute('data-moins')), 1);
        if (!b.idees.length) b.idees = [''];
        dessinerIdees(); sauverBrouillon(); majStatut();
        return;
      }
      if (t.hasAttribute('data-effacer')) {
        if (!global.confirm('Effacer vos idées de cette tablette ?\nCe qui est déjà envoyé reste chez Loïc.')) return;
        try { sessionStorage.removeItem(CLE_BROUILLON); } catch (er) { /* rien */ }
        b = chargerBrouillon();
        remplir();
        majStatut('Effacé de cette tablette.');
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      lireForm();
      var idees = b.idees.map(function (x) { return propre(x, MAX_IDEE); }).filter(Boolean);
      if (!idees.length) {
        majStatut('Notez au moins une idée.');
        var ta = liste.querySelector('textarea'); if (ta) ta.focus();
        return;
      }
      var valeur = {
        v: 1, id: b.id, prenom: b.prenom, nom: b.nom, equipe: b.equipe,
        idees: idees, inspire: b.inspire.slice(0, 20), depart: b.depart, montrer: b.montrer, maj: Date.now()
      };
      // la base refuse une fiche de plus de 6 000 octets : le dire ici
      if (new Blob([JSON.stringify(valeur)]).size > 5700) { majStatut('C’est trop long pour partir : raccourcissez un peu.'); return; }
      if (!repondreHors('idees', 'fiche', valeur, b.p)) { majStatut('Envoi impossible pour l’instant. Votre brouillon est gardé.'); return; }
      b.envoye = Date.now(); b.modifie = false;
      sauverBrouillon();
      majStatut();
      if (!envoyerBtn.classList.contains('s-idees-pulse') && !document.documentElement.classList.contains('s-reduit')) {
        envoyerBtn.classList.add('s-idees-pulse');
        setTimeout(function () { envoyerBtn.classList.remove('s-idees-pulse'); }, 900);
      }
    });

    /* ---- ouvrir, fermer ---- */
    function ouvrir(auto, fiche) {
      if (/^\d{2}$/.test(fiche || '')) { if (ouvert) lireForm(); b.depart = 'f' + fiche; if (b.envoye) b.modifie = true; sauverBrouillon(); if (ouvert) remplir(); }
      if (ouvert) return;
      ouvert = true;
      dernierFocus = document.activeElement;
      etat.ouvertures = (etat.ouvertures || 0) + 1;
      if (auto) etat.auto = (etat.auto || 0) + 1;
      sauverEtat();
      remplir();
      voile.hidden = false;
      document.documentElement.classList.add('s-idees-ouvert');
      fab.setAttribute('aria-expanded', 'true');
      /* à l'ouverture automatique, pas de clavier qui surgit : le focus va au titre */
      var cible = auto ? voile.querySelector('#s-idees-titre') : (form.prenom.value ? liste.querySelector('textarea') : form.prenom);
      setTimeout(function () { try { (cible || boite).focus({ preventScroll: true }); } catch (e) { /* rien */ } }, 30);
    }
    function fermer() {
      if (!ouvert) return;
      lireForm(); sauverBrouillon();
      ouvert = false;
      voile.hidden = true;
      document.documentElement.classList.remove('s-idees-ouvert');
      fab.setAttribute('aria-expanded', 'false');
      etat.ferme = Date.now(); etat.base = Object.keys(repondues).length;
      sauverEtat();
      majFab();
      if (dernierFocus && dernierFocus.focus) { try { dernierFocus.focus({ preventScroll: true }); } catch (e) { /* rien */ } }
    }
    document.addEventListener('keydown', function (e) {
      if (!ouvert) return;
      if (e.key === 'Escape') { e.preventDefault(); fermer(); return; }
      if (e.key === 'Tab') { // le focus reste dans la fenêtre
        var f = boite.querySelectorAll('button:not([hidden]), input, textarea');
        if (!f.length) return;
        var premier = f[0], dernier = f[f.length - 1];
        if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier.focus(); }
        else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus(); }
      }
    });

    /* ---- l'ouverture automatique ---- */
    function typeDe(id) {
      var d = S.deroule || [];
      for (var i = 0; i < d.length; i++) if (d[i].id === id) return d[i].type;
      return '';
    }
    function compter(etapeId) {
      if (!etapeId || etapeId === 'idees' || etapeId === 'traces' || etapeId === 'reactions') return;
      var t = typeDe(etapeId);
      if (t === 'accueil' || t === 'stats') return;
      repondues[etapeId] = 1;
    }
    function lireMes() {
      var mes = lire(sessionStorage, CLE_MES, {});
      Object.keys(mes || {}).forEach(function (eid) { if (Object.keys(mes[eid] || {}).length) compter(eid); });
    }
    // la fenêtre ne s'ouvre d'elle-même que pendant une étape où la
    // tablette se consulte, jamais sur un vote en direct
    var TYPES_CALMES = ['balade', 'retours'], BALADE_MS = 90000;
    function calme() {
      var a = document.activeElement;
      if (a && a !== document.body && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return false;
      var e = S.etapeCourante ? S.etapeCourante() : null;
      if (!e || TYPES_CALMES.indexOf(e.type) < 0) return false;
      if (e.type === 'balade') {
        var mes = lire(sessionStorage, CLE_MES, {});
        if (!mes || !mes[e.id] || !Object.keys(mes[e.id]).length) return false;
        if (Date.now() - depuisVue < BALADE_MS) return false;   // d'abord, on se promène
      }
      return !document.hidden;
    }
    function verifier() {
      if (ouvert || b.envoye) return;
      var n = Object.keys(repondues).length;
      var premiere = (etat.auto || 0) === 0 && (etat.ouvertures || 0) === 0 && n >= SEUIL;
      var relance = (etat.auto || 0) < 2 && (etat.ouvertures || 0) >= 1 && etat.ferme &&
        n >= Math.max(SEUIL, etat.base || 0) + RELANCE_ETAPES && Date.now() - etat.ferme >= RELANCE_MS &&
        !etat.relance;
      if (!premiere && !relance) return;
      if (minuterie || !calme()) return; // déjà programmée, ou pas le moment
      minuterie = setTimeout(function () {
        minuterie = null;
        if (ouvert || b.envoye || !calme()) return; // on réessaiera au prochain tour
        if (relance) { etat.relance = 1; sauverEtat(); }
        ouvrir(true);
      }, 3000);
    }
    if (typeof S.surReponse === 'function') {
      try { S.surReponse(function (etapeId) { compter(etapeId); verifier(); }); } catch (e) { /* poll seul */ }
    }
    if (typeof S.surEtape === 'function') S.surEtape(majVisible);
    majVisible();
    lireMes();
    setInterval(function () { majVisible(); lireMes(); verifier(); }, 2000);

    majFab();
    var A = global.SeanceIdees;
    A.ouvrir = function (fiche) { ouvrir(false, fiche); };
    A.fermer = fermer;
    A.envoye = function () { return !!b.envoye; };
    /* le 💡 ne se pose jamais sur un bouton (la logique de question.js) */
    if (global.FormationFlottant) global.FormationFlottant(fab, { textes: true, reduire: function (oui) { fab.classList.toggle('s-idees-fab-court', oui); }, inactif: function () { return ouvert || fab.hidden; } });
    A.bouton = function (texte) {
      return '<button type="button" class="s-idees-bouton" data-idees-ouvrir><span aria-hidden="true">💡</span> ' +
        esc(b.envoye ? 'Compléter mes idées' : (texte || 'J’écris mon idée')) + '</button>';
    };
    try { var pq = new URLSearchParams(location.search); if (pq.get('idee') === '1') ouvrir(false, pq.get('depart')); } catch (e) { /* rien */ }
  }

  /* ======================= CONDUCTEUR ======================= */
  function cleRecues() { return 'formation.seance.' + S.salle + '.idees-recues'; }
  function lireFiches() {
    var l = null;
    if (typeof S.reponses === 'function') { try { l = S.reponses('idees', 'fiche'); } catch (e) { l = null; } }
    if (!Array.isArray(l)) { // repli : le magasin copié par le noyau v1
      var M = lire(localStorage, 'formation.seance.' + S.salle, null) || {};
      var c = ((M.rep || {}).idees || {}).fiche || {};
      l = Object.keys(c).map(function (p) { return { p: p, v: c[p] && c[p].v, t: c[p] && c[p].t }; });
    }
    /* la copie de l'onglet du conducteur : un rechargement ne perd rien */
    var gardees = lire(sessionStorage, cleRecues(), []);
    if (Array.isArray(gardees)) l = gardees.concat(l);
    /* une fiche = son id ; la dernière version gagne (une tablette rechargée garde son brouillon) */
    var parId = {};
    l.forEach(function (r) {
      var v = r && r.v;
      if (!v || typeof v !== 'object' || !Array.isArray(v.idees)) return;
      var id = String(v.id || r.p);
      if (!parId[id] || (parId[id].t || 0) < (r.t || 0)) parId[id] = { p: r.p, v: v, t: r.t || v.maj || 0 };
    });
    var r = Object.keys(parId).map(function (k) { return parId[k]; }).sort(function (a, b) { return a.t - b.t; });
    if (S.role === 'conducteur') ecrire(sessionStorage, cleRecues(), r);
    return r;
  }
  function libelleInspi(id) {
    var x = inspiration(id);
    return x ? x.court : String(id);
  }
  /* d'où part l'idée : le titre de la fiche, ou « idée nouvelle » */
  function libelleDepart(d) {
    if (d === 'neuf') return '✨ Idée nouvelle';
    if (!/^f\d{2}$/.test(d || '')) return '';
    var D = global.FORMATION_DONNEES, f = ((D && D.fiches) || []).filter(function (x) { return x.id === d.slice(1); })[0];
    return '🧭 Part de : ' + (f ? f.titre : 'fiche ' + d.slice(1));
  }
  function csv(fiches) {
    function cell(x) {
      var s = String(x == null ? '' : x).replace(/\r?\n/g, ' ');
      if (/^[=+\-@]/.test(s)) s = "'" + s;          // pas de formule à l'ouverture
      return '"' + s.replace(/"/g, '""') + '"';
    }
    var lignes = [['fiche', 'prénom', 'nom', 'équipe', 'n° idée', 'idée', 'part de', 'à l’écran', 'ce qui a inspiré', 'envoyé le'].map(cell).join(';')];
    fiches.forEach(function (f, k) {
      var v = f.v, quand = f.t ? new Date(f.t).toLocaleString('fr-FR') : '';
      var inspi = (v.inspire || []).map(libelleInspi).join(' | ');
      (v.idees.length ? v.idees : ['']).forEach(function (idee, i) {
        lignes.push([k + 1, v.prenom, v.nom, v.equipe, i + 1, idee, libelleDepart(v.depart), v.montrer === true ? 'oui' : 'non', inspi, quand].map(cell).join(';'));
      });
    });
    return '﻿' + lignes.join('\r\n') + '\r\n';
  }

  function conducteur() {
    var encadre = false;
    try { encadre = global.self !== global.top; } catch (e) { encadre = true; }
    var sec = document.getElementById('s-idees-conducteur');
    if (!sec) {
      var asides = document.querySelectorAll('.s-cgrille > aside');
      var hote = asides.length ? asides[asides.length - 1] : document.querySelector('main') || document.body;
      sec = document.createElement('section');
      sec.id = 's-idees-conducteur';
      sec.className = 's-bloc';
      hote.appendChild(sec);
    }
    sec.classList.add('s-bloc');
    sec.classList.add('s-idees-cond');
    sec.setAttribute('aria-labelledby', 's-idees-c-titre');
    sec.innerHTML =
      '<h2 id="s-idees-c-titre"><span aria-hidden="true">💡</span> Idées des collègues <span class="s-prop">privé</span></h2>' +
      '<p class="s-idees-c-n"><b data-n-fiches></b> · <b data-n-idees></b></p>' +
      (encadre ? '' :
        '<details class="s-idees-c-details"><summary>Afficher (avec les noms)</summary><ol class="s-idees-c-liste" data-prive></ol></details>' +
        '<button type="button" class="s-idees-c-export" data-exporter>Exporter en CSV</button>') +
      '<p class="s-sous s-idees-c-note">Proposition : la mention « ' + esc(DUREE) + ' », la liste « Ce qui vous a inspiré ».</p>';
    if (!encadre) {
      global.SeanceIdees.fiches = lireFiches;
      global.SeanceIdees.oublier = function () { try { sessionStorage.removeItem(cleRecues()); } catch (e) { /* rien */ } rendre(); };
    }
    var details = sec.querySelector('details');
    var ol = sec.querySelector('.s-idees-c-liste');
    var sig = '';

    function rendre() {
      var fiches = lireFiches();
      var nIdees = fiches.reduce(function (s, f) { return s + f.v.idees.length; }, 0);
      sec.querySelector('[data-n-fiches]').textContent = fiches.length + (fiches.length > 1 ? ' fiches' : ' fiche');
      sec.querySelector('[data-n-idees]').textContent = nIdees + (nIdees > 1 ? ' idées' : ' idée');
      if (!ol) return;
      var s = JSON.stringify(fiches.map(function (f) { return [f.v.id, f.t]; }));
      if (s === sig) return;
      sig = s;
      ol.innerHTML = fiches.length ? fiches.map(function (f) {
        var v = f.v;
        var qui = [v.prenom, v.nom].filter(Boolean).join(' ') || 'sans nom';
        return '<li><p class="s-idees-c-qui"><b>' + esc(qui) + '</b>' + (v.equipe ? ' · ' + esc(v.equipe) : '') +
            (f.t ? ' · ' + new Date(f.t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) : '') +
            (v.montrer === true ? ' · <span class="s-idees-c-oui">📽️ peut être montrée</span>' : '') + '</p>' +
          '<ul>' + v.idees.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
          (libelleDepart(v.depart) ? '<p class="s-idees-c-inspi"><b>' + esc(libelleDepart(v.depart)) + '</b></p>' : '') +
          ((v.inspire || []).length ? '<p class="s-idees-c-inspi">' + v.inspire.map(function (id) { return esc(libelleInspi(id)); }).join(' · ') + '</p>' : '') +
          '</li>';
      }).join('') : '<li class="s-idees-c-vide">Rien pour l’instant.</li>';
    }
    sec.addEventListener('click', function (e) {
      if (!e.target.closest('[data-exporter]')) return;
      var fiches = lireFiches();
      var blob = new Blob([csv(fiches)], { type: 'text/csv;charset=utf-8' });
      var a = document.createElement('a');
      var d = new Date();
      a.href = URL.createObjectURL(blob);
      a.download = 'idees-seance-' + S.salle + '-' + d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2) + '.csv';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    });
    /* « Montrer ma page » ou un écran partagé : la liste se replie d'elle-même après 2 minutes */
    var replier = null;
    if (details) details.addEventListener('toggle', function () {
      clearTimeout(replier);
      if (details.open) replier = setTimeout(function () { details.open = false; }, 120000);
    });
    rendre();
    if (typeof S.surChangement === 'function') S.surChangement(rendre);
    setInterval(rendre, 3000);
  }

  function lancer() {
    if (S.role === 'participer') tablette();
    else if (S.role === 'conducteur') conducteur();
    /* projection : rien, jamais */
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lancer);
  else setTimeout(lancer, 0);
})(window);
