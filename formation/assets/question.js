/* ============================================================
 *  question.js — « J'ai vu un bug, j'ai une question »
 *
 *  Le bouton en bas à gauche de toutes les pages du hub (formation.js le
 *  charge) et de la tablette de la séance (une balise <script>). Sa
 *  feuille question.css se charge toute seule. Une page en est privée
 *  avec <body data-sans-question>, et un cadre (iframe) n'en a jamais.
 *
 *  Un message = une fiche d'idées dans la salle HUB de la base
 *  (seance_repondre, bdd/schema/063), comme le formulaire « À vous »
 *  d'ensemble.html. Loïc seul le lit, dans le conducteur
 *  (seance/index.html?base=1&salle=HUB), panneau « Idées des collègues » :
 *    idees   ['🐞 Un bug : …'] ou ['🙋 Une question : …']
 *    inspire ['Page : …']  d'où part le message (jamais l'identifiant
 *                          anonyme de la tablette en séance)
 *  Rien ne part avant « Envoyer ». Le brouillon reste dans l'onglet
 *  (sessionStorage 'formation.question'), avec l'identifiant de l'envoi :
 *  réessayer après une coupure ne crée pas deux messages.
 *
 *  window.FormationEnvoi { ouverte(), envoyer(id, fiche), uuid() } : le
 *  circuit d'envoi, partagé avec ensemble.js. Adresse et clé publique :
 *  les mêmes que seance/assets/seance-supabase.js.
 * ============================================================ */
(function (global) {
  'use strict';
  if (global.FormationEnvoi) return;
  var URL_PROJET = 'https://ztyvuiaohxekuyjeoaxz.supabase.co';
  var CLE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp0eXZ1aWFvaHhla3V5amVvYXh6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ1NDQzNTIsImV4cCI6MjEwMDEyMDM1Mn0.iBBZiAIec0hSxzAU8FKNe6AO-HeysuxBKXduURBP7Hc';
  var SALLE = 'HUB', ATTENTE = 12000;

  /* ---------- le circuit d'envoi ---------- */
  function uuid() {
    if (global.crypto && crypto.randomUUID) { try { return crypto.randomUUID(); } catch (e) { /* contexte non sûr */ } }
    var b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
    var h = [].map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }
  function rpc(nom, corps) {
    var stop = global.AbortController ? new AbortController() : null;
    var m = setTimeout(function () { if (stop) stop.abort(); }, ATTENTE);
    return fetch(URL_PROJET + '/rest/v1/rpc/' + nom, {
      method: 'POST', cache: 'no-store', signal: stop ? stop.signal : undefined,
      headers: { apikey: CLE_ANON, Authorization: 'Bearer ' + CLE_ANON, 'Content-Type': 'application/json' }, body: JSON.stringify(corps)
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (x) { clearTimeout(m); return x; }, function (e) { clearTimeout(m); throw e; });
  }
  global.FormationEnvoi = {
    uuid: uuid,
    /* la salle existe-t-elle, et est-elle ouverte ? */
    ouverte: function () { return rpc('seance_etat', { p_code: SALLE }).then(function (s) { return !!(s && s.ouverte); }, function () { return false; }); },
    envoyer: function (id, fiche) {
      return rpc('seance_repondre', { p_code: SALLE, p_participant: id, p_reponses: [['idees', 'fiche', fiche]] })
        .then(function (r) { if (!r || !r.ok) throw new Error('refus'); });
    }
  };

  /* ---------- la feuille de style, à côté de ce fichier ---------- */
  var moi = document.currentScript;
  var encadre = false;
  try { encadre = global.self !== global.top; } catch (e) { encadre = true; }
  if (encadre) return;
  if (moi && moi.src) {
    var css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = moi.src.replace(/question\.js/, 'question.css');
    document.head.appendChild(css);
  }

  /* ---------- un bouton flottant qui ne gêne jamais ----------
     Page arrêtée, il monte au-dessus d'un bouton ou d'un libellé utile qu'il
     couvrirait, si une place est libre, ou se pousse le long du bas ; sinon
     il rétrécit (reduire) et recommence ; à défaut il reste en bas, et la
     page défile. Sert à 🙋 ici et au 💡 de la séance (seance/assets/idees.js).
     Sa feuille de style ajoute var(--monte) à son « bottom » et
     var(--pousse) à son « left » ou « right ».
     opts : reduire(oui) ; entier() le libellé est-il permis ? ; entierMax la
     hauteur jusqu'où il monte entier ; textes : éviter aussi les textes, tant
     qu'une place reste ; inactif() ne rien faire. */
  var UTILE = 'a[href],button,input,select,textarea,summary,label,[role=button],.f-pont,' +
    '.s-dia-mise,.s-mots-tab-compte';   // des textes à lire : la mise, le compteur de mots
  var TEXTES = 'main p,main h1,main h2,main h3,main li,main legend,main blockquote,.s-dia-ce';
  function couvre(fab, quoi) {
    var r = fab.getBoundingClientRect(), nx = Math.max(2, Math.ceil(r.width / 14)), ny = 4, i, j, k, l;
    for (i = 0; i <= nx; i++) for (j = 0; j <= ny; j++) {
      l = document.elementsFromPoint(r.left + r.width * i / nx, r.top + r.height * j / ny);
      for (k = 0; k < l.length; k++) {
        if (fab.contains(l[k])) continue;
        if (l[k].closest && l[k].closest(quoi)) return true;
        if (/fixed|sticky/.test(getComputedStyle(l[k]).position)) break;   // dessous, rien ne se lit
      }
    }
    return false;
  }
  global.FormationFlottant = function (fab, opts) {
    var o = opts || {}, entierMax = o.entierMax == null ? 240 : o.entierMax, attente = null;
    function poser(monte, pousse) {
      fab.style.setProperty('--monte', monte + 'px');
      fab.style.setProperty('--pousse', pousse + 'px');
    }
    function monter(quoi, de, a) {
      for (var m = de; m <= a; m += 15) {
        poser(m, 0); if (!couvre(fab, quoi)) return true;
        if (!m) { poser(-8, 0); if (!couvre(fab, quoi)) return true; }   // tout au bord
      }
      return false;
    }
    function pousser(quoi) {
      for (var x = 0; x <= global.innerWidth * 0.45; x += 15) { poser(0, x); if (!couvre(fab, quoi)) return true; }
      return false;
    }
    function ajuster() {
      if (document.hidden || fab.hidden || (o.inactif && o.inactif())) return;
      var entier = !o.entier || o.entier(), haut = Math.min(600, global.innerHeight * 0.55);
      var ok = (o.textes ? [UTILE + ',' + TEXTES, UTILE] : [UTILE]).some(function (quoi) {
        if (entier) { o.reduire(false); if (monter(quoi, 0, entierMax)) return true; }
        o.reduire(true);
        return monter(quoi, 0, 240) || (o.textes && pousser(quoi)) || monter(quoi, 255, haut);
      });
      if (!ok) poser(0, 0);
    }
    function bientot() { if (!attente) attente = setTimeout(function () { attente = null; ajuster(); }, 250); }
    ['scroll', 'resize', 'load'].forEach(function (t) { global.addEventListener(t, bientot, { passive: true }); });
    fab.addEventListener('animationend', bientot);
    if (global.MutationObserver) {
      var ob = new MutationObserver(bientot);
      ob.observe(document.querySelector('main') || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] });
      ob.observe(document.body, { childList: true });
      ob.observe(document.documentElement, { attributes: true });   // taille et espacement du texte (acces.js)
      ob.observe(fab, { attributes: true, attributeFilter: ['hidden'] });
    }
    bientot();
  };

  var CLE = 'formation.question';
  var SORTES = { bug: '🐞 Un bug', question: '🙋 Une question' };
  function neuf() { return { id: uuid(), sorte: '', texte: '', prenom: '' }; }
  function lire() {
    try { var x = JSON.parse(sessionStorage.getItem(CLE)); if (x && x.id) return x; } catch (e) { /* rien */ }
    return neuf();
  }
  function garder() { try { sessionStorage.setItem(CLE, JSON.stringify(b)); } catch (e) { /* refusé */ } }
  var b = lire();

  /* d'où part le message : le titre de la page (une fiche y porte son numéro) */
  function lieu() {
    var S = global.Seance;
    if (S && S.role === 'participer') {
      var e = S.etapeCourante ? S.etapeCourante() : null;
      return 'la séance' + (e && e.titre ? ', étape « ' + e.titre + ' »' : '');
    }
    var titre = document.title.split(' — ')[0].trim();
    var fichier = location.pathname.split('/').pop() || 'index.html';
    return (titre + ' (' + fichier + ')').slice(0, 140);
  }

  function monter() {
    if (document.body.hasAttribute('data-sans-question')) return;
    var enSeance = document.body.classList.contains('s-participer');

    var fab = document.createElement('button');
    fab.type = 'button'; fab.className = 'f-q-fab';
    fab.setAttribute('aria-haspopup', 'dialog');
    fab.setAttribute('aria-label', 'J’ai vu un bug, j’ai une question');
    fab.innerHTML = '<span class="f-q-fab-ic" aria-hidden="true">🙋</span><span class="f-q-fab-t">J’ai vu un bug, j’ai une question</span>';
    document.body.appendChild(fab);

    var d = document.createElement('dialog');
    d.className = 'f-q';
    d.setAttribute('aria-labelledby', 'f-q-titre');
    d.innerHTML =
      '<form class="f-q-form" novalidate>' +
        '<div class="f-q-tete"><h2 id="f-q-titre">Dites-moi</h2><button type="button" class="f-q-fermer" data-fermer aria-label="Fermer">✕</button></div>' +
        '<fieldset class="f-q-choix"><legend class="f-q-cache">Un bug ou une question ?</legend>' +
          '<label><input type="radio" name="sorte" value="bug"><span><span aria-hidden="true">🐞</span> Un bug</span></label>' +
          '<label><input type="radio" name="sorte" value="question"><span><span aria-hidden="true">🙋</span> Une question</span></label>' +
        '</fieldset>' +
        '<label class="f-q-champ"><span data-invite>Votre message</span><textarea name="texte" rows="4" maxlength="1000"></textarea></label>' +
        '<label class="f-q-champ"><span>Prénom <small>(facultatif, pour que je vous réponde)</small></span><input name="prenom" maxlength="60" autocomplete="given-name"></label>' +
        '<p class="f-q-mention"><span aria-hidden="true">🔒</span> Je suis le seul à le lire, je l’efface sur demande. Aucun nom d’élève.</p>' +
        '<p class="f-q-statut" role="status"></p>' +
        '<div class="f-q-actions"><button type="submit" class="f-q-envoi">Envoyer</button><button type="button" class="f-q-copier" data-copier hidden>Copier mon message</button></div>' +
      '</form>' +
      '<div class="f-q-merci" hidden><p tabindex="-1"><b>C’est envoyé ✓</b><br>Merci. Je lis tout.</p><button type="button" class="f-q-envoi" data-fermer>Fermer</button></div>';
    document.body.appendChild(d);
    var form = d.querySelector('form'), merci = d.querySelector('.f-q-merci'), statut = d.querySelector('.f-q-statut');
    var envoi = form.querySelector('.f-q-envoi'), copier = d.querySelector('[data-copier]'), enCours = false;

    function dire(t, ton) { statut.textContent = t || ''; statut.setAttribute('data-ton', ton || ''); }
    function prendre() {
      var c = form.querySelector('[name=sorte]:checked');
      b.sorte = c ? c.value : ''; b.texte = form.texte.value; b.prenom = form.prenom.value;
      d.querySelector('[data-invite]').textContent = b.sorte === 'bug' ? 'Que s’est-il passé ?' : b.sorte === 'question' ? 'Votre question' : 'Votre message';
      garder();
    }
    function remplir() {
      [].forEach.call(form.querySelectorAll('[name=sorte]'), function (x) { x.checked = x.value === b.sorte; });
      form.texte.value = b.texte; form.prenom.value = b.prenom; prendre();
    }
    function panne() {
      dire((navigator.onLine === false ? 'Pas de réseau' : 'L’envoi ne marche pas pour le moment') +
        ' : rien n’est parti. Votre texte reste ici, réessayez plus tard, ou copiez-le dans EcoleDirecte.', 'err');
      copier.hidden = false;
    }
    function ouvrir() {
      if (d.open) return;
      form.hidden = false; merci.hidden = true; copier.hidden = true; dire('');
      remplir();
      if (d.showModal) d.showModal(); else d.setAttribute('open', '');
      document.documentElement.classList.add('f-q-ouvert');
      /* dire avant d'écrire si l'envoi ne marche pas */
      if (navigator.onLine === false) panne();
      else global.FormationEnvoi.ouverte().then(function (oui) { if (!oui && d.open && !enCours && !form.hidden) panne(); });
    }
    function fermer() { if (d.close) d.close(); else { d.removeAttribute('open'); fini(); } }
    function fini() { document.documentElement.classList.remove('f-q-ouvert'); fab.focus({ preventScroll: true }); }
    d.addEventListener('close', fini);
    fab.addEventListener('click', ouvrir);
    d.addEventListener('click', function (e) {
      if (e.target === d || (e.target.closest && e.target.closest('[data-fermer]'))) fermer();
    });
    function saisie() { prendre(); if (copier.hidden) dire(''); }
    form.addEventListener('input', saisie);
    form.addEventListener('change', saisie);
    copier.addEventListener('click', function () {
      prendre();
      var t = (b.sorte ? SORTES[b.sorte] + ' : ' : '') + b.texte.trim() + '\n(page : ' + lieu() + ')';
      function echec() { form.texte.focus(); form.texte.select(); dire('Sélectionné : touchez « Copier ».', ''); }
      if (navigator.clipboard && global.isSecureContext) navigator.clipboard.writeText(t).then(function () { dire('Copié. Collez-le dans un message EcoleDirecte.', 'ok'); }, echec); else echec();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (enCours) return;
      prendre();
      var texte = b.texte.trim(), prenom = b.prenom.trim();
      if (!b.sorte) { dire('Un bug, ou une question ?', 'err'); form.querySelector('[name=sorte]').focus(); return; }
      if (texte.length < 3) { dire('Il manque votre message.', 'err'); form.texte.focus(); return; }
      if (navigator.onLine === false) { panne(); return; }
      enCours = true; envoi.disabled = true; dire('J’envoie…');
      global.FormationEnvoi.envoyer(b.id, {
        id: 'q-' + b.id.slice(0, 8), prenom: prenom, nom: '', equipe: '',
        idees: [SORTES[b.sorte] + ' : ' + texte], inspire: ['Page : ' + lieu()], maj: Date.now()
      }).then(function () {
        b = neuf(); b.prenom = prenom; garder();
        form.hidden = true; merci.hidden = false; merci.querySelector('p').focus();
      }, panne).then(function () { enCours = false; envoi.disabled = false; });
    });

    /* Le libellé se montre en haut de la page du hub, si la place est
       libre ; sinon l'icône seule (toujours, en séance). */
    fab.classList.add('f-q-court');
    global.FormationFlottant(fab, {
      reduire: function (oui) { fab.classList.toggle('f-q-court', oui); },
      entier: function () { return !enSeance && global.innerWidth >= 700 && (global.scrollY || 0) < 60; },
      entierMax: 0,
      textes: enSeance,
      inactif: function () { return d.open; }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', monter); else monter();
})(window);
