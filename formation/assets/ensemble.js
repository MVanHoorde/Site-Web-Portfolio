/* ============================================================
 *  ensemble.js — la page « On continue ensemble » (ensemble.html)
 *
 *  Affiche donnees/vie.js et les rendez-vous de seance/contenus/suite.js.
 *
 *  Le formulaire « À vous » : une demande = une fiche d'idées, envoyée
 *  dans la salle HUB de la base (seance_repondre, bdd/schema/063), la
 *  seule salle sans heure de fermeture. Loïc seul la lit, dans le
 *  conducteur (seance/index.html?base=1&salle=HUB), panneau « Idées des
 *  collègues ». Rien ne s'affiche ici sans lui.
 *  Chaque envoi prend un identifiant neuf : deux demandes ne s'écrasent
 *  pas, et rien ne relie deux demandes entre elles.
 *  Salle absente ou fermée : pas de formulaire, une phrase à la place.
 *  Le circuit d'envoi est celui de question.js (window.FormationEnvoi).
 * ============================================================ */
(function () {
  'use strict';
  var F = window.Formation, V = window.FORMATION_VIE || {}, S = window.SEANCE_SUITE || { rendezvous: [] };
  if (!F) return;
  var E = window.FormationEnvoi;

  function t(s) { return F.typo(F.esc(s)); }
  function hote(n) { return document.querySelector('[data-e="' + n + '"]'); }
  function montrable(x) { var v = x && (x.titre || x.question); return !!v && !/^\s*\[/.test(v); }
  function liste(n) { return (V[n] || []).filter(montrable); }
  function vide(n) { return '<p class="e-vide">' + t((V.vide || {})[n] || '') + '</p>'; }
  function lien(l) { return l && l.u ? '<a class="e-lien" href="' + F.esc(l.u) + '" target="_blank" rel="noopener">' + t(l.t || 'En savoir plus') + '</a>' : ''; }
  function jour(d, long) {
    var x = new Date(d + 'T12:00:00');
    return isNaN(x) ? '' : x.toLocaleDateString('fr-FR', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function sorte(id) { return S.rendezvous.filter(function (r) { return r.id === id; })[0] || { icone: '📅', nom: '' }; }

  /* ---------- ce que Loïc publie ---------- */
  function rendezvous() {
    var auj = new Date(); auj.setHours(0, 0, 0, 0);
    var l = liste('rendezvous').filter(function (r) { return new Date(r.date + 'T23:59:00') >= auj; })
      .sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    return (l.length ? '<ul class="e-dates">' + l.map(function (r) {
      var s = sorte(r.sorte);
      return '<li><span class="e-icone" aria-hidden="true">' + F.esc(s.icone) + '</span><div><i>' + t(jour(r.date, true)) + (r.heure ? ', ' + t(r.heure) : '') + (r.lieu ? ' · ' + t(r.lieu) : '') + '</i><b>' + t(r.titre) + '</b>' + (r.texte ? '<span>' + t(r.texte) + '</span>' : '') + '</div></li>';
    }).join('') + '</ul>' : vide('rendezvous')) +
      '<ul class="e-sortes">' + S.rendezvous.map(function (r) { return '<li><span aria-hidden="true">' + F.esc(r.icone) + '</span><b>' + t(r.nom) + '</b><i>' + t(r.detail) + '</i></li>'; }).join('') + '</ul>';
  }
  function decouvertes() {
    var l = liste('decouvertes');
    return '<ul class="e-cartes">' + l.map(function (d) {
      return '<li><span class="e-icone" aria-hidden="true">' + F.esc(d.icone || '🔎') + '</span><b>' + t(d.titre) + '</b><p>' + t(d.texte || '') + '</p>' + lien(d.lien) + '</li>';
    }).join('') + '</ul>';
  }
  function projets() {
    var l = liste('projets');
    return '<ul class="e-cartes">' + l.map(function (p) {
      return '<li><span class="e-icone" aria-hidden="true">' + F.esc(p.icone || '🛠️') + '</span><b>' + t(p.titre) + '</b><i>' + t([p.equipe, p.etat].filter(Boolean).join(' · ')) + '</i><p>' + t(p.texte || '') + '</p>' + lien(p.lien) + '</li>';
    }).join('') + '</ul>';
  }
  function comptes() {
    var l = liste('comptes').sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    return l.map(function (c, i) {
      return '<details class="e-compte"' + (i ? '' : ' open') + '><summary><b>' + t(c.titre) + '</b><i>' + t(jour(c.date)) + '</i></summary><ul>' +
        (c.points || []).map(function (p) { return '<li>' + t(p) + '</li>'; }).join('') + '</ul>' + lien(c.lien) + '</details>';
    }).join('');
  }
  function echanges() {
    var l = liste('echanges');
    return '<ul class="e-echanges">' + l.map(function (x) { return '<li><p class="e-q">' + t(x.question) + '</p><p class="e-r">' + t(x.reponse || '') + '</p></li>'; }).join('') + '</ul>';
  }

  /* ---------- le formulaire ---------- */
  function demande(el) {
    el.innerHTML = '<p class="e-ailleurs">Une idée, une question, un projet ? Dites-le-moi de vive voix, ou par la messagerie d’EcoleDirecte.</p>';
    // la salle existe-t-elle, et est-elle ouverte ?
    if (E) E.ouverte().then(function (oui) { if (oui) formulaire(el); });
  }
  function formulaire(el) {
    el.innerHTML = '<form class="e-form" novalidate>' +
      '<fieldset><legend>C’est pour…</legend><div class="e-choix">' + S.rendezvous.concat([{ id: 'question', icone: '❓', nom: 'Une question' }]).map(function (r) {
        return '<label><input type="checkbox" name="sorte" value="' + F.esc(r.nom) + '"><span><span aria-hidden="true">' + F.esc(r.icone) + '</span> ' + t(r.nom) + '</span></label>';
      }).join('') + '</div></fieldset>' +
      '<label class="e-champ">Dites-m’en plus<textarea name="texte" rows="4" maxlength="1500" required></textarea></label>' +
      '<div class="e-qui"><label class="e-champ">Prénom<input name="prenom" maxlength="60" autocomplete="given-name"></label>' +
      '<label class="e-champ">Nom<input name="nom" maxlength="60" autocomplete="family-name"></label>' +
      '<label class="e-champ">Équipe ou matière<input name="equipe" maxlength="60"></label></div>' +
      '<p class="e-mention"><span aria-hidden="true">🔒</span> Je suis le seul à lire. Je garde votre message tant que je suis référent numérique pédagogique ; je l’efface si vous me le demandez. Aucun nom d’élève.</p>' +
      '<button type="submit" class="e-envoi">Envoyer</button><p class="e-statut" role="status"></p></form>';
    var f = el.querySelector('form'), st = el.querySelector('.e-statut'), b = el.querySelector('.e-envoi');
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var texte = f.texte.value.trim(), prenom = f.prenom.value.trim(), nom = f.nom.value.trim();
      if (texte.length < 3) { st.textContent = 'Il manque votre message.'; f.texte.focus(); return; }
      if (!prenom && !nom) { st.textContent = 'Votre prénom ou votre nom, pour que je vous réponde.'; f.prenom.focus(); return; }
      var id = E.uuid(), pour = [].map.call(f.querySelectorAll('[name=sorte]:checked'), function (x) { return x.value; });
      b.disabled = true; st.textContent = 'J’envoie…';
      // la même forme que la fiche d'idées de la séance (seance/assets/idees.js)
      E.envoyer(id, {
        id: 'h-' + id.slice(0, 8), prenom: prenom, nom: nom, equipe: f.equipe.value.trim(), idees: [(pour.length ? pour.join(', ') + ' : ' : '') + texte], inspire: [], maj: Date.now()
      }).then(function () {
        el.innerHTML = '<p class="e-merci" tabindex="-1" role="status"><b>C’est envoyé ✓</b> Je vous réponds bientôt.</p><button type="button" class="e-encore">Une autre demande</button>';
        el.querySelector('.e-merci').focus();
        el.querySelector('.e-encore').addEventListener('click', function () { formulaire(el); });
      }).catch(function () { b.disabled = false; st.textContent = 'L’envoi n’a pas marché. Votre texte est toujours là : réessayez.'; });
    });
  }

  hote('rendezvous').innerHTML = rendezvous();
  /* une partie sans rien à montrer reste cachée, avec son lien en haut de page */
  [['decouvertes', decouvertes], ['projets', projets], ['comptes', comptes], ['echanges', echanges]].forEach(function (p) {
    var plein = !!liste(p[0]).length, a = document.querySelector('.e-sommaire a[href="#' + p[0] + '"]');
    document.getElementById(p[0]).hidden = !plein;
    if (a) a.hidden = !plein;
    if (plein) hote(p[0]).innerHTML = p[1]();
  });
  demande(hote('demande'));
})();
