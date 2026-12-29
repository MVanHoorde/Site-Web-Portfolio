/* ============================================================
 *  coin.js — « Une remarque ? », dans le coin de l'écran (Loïc, 29/12/2026)
 *
 *  Un bug, une idée pour améliorer, un commentaire : à tout moment, sans
 *  quitter la page. Chargé par formation.js sur toutes les pages du hub,
 *  sauf pendant une séance (la tablette a déjà ses boutons) et en audit.
 *  Dans la visionneuse d'une fiche, le bouton [data-coin] de la barre ouvre
 *  la même fenêtre (fiche.js).
 *
 *  Le message part par envoi.js dans la salle HUB, avec « sorte » : bug,
 *  ameliorer ou commentaire ; Loïc le lit dans depots.html. La page, la
 *  taille de l'écran et le navigateur partent avec : la fenêtre le dit.
 *  Styles : formation.css, f-avis- (la fenêtre) et f-coin-.
 * ============================================================ */
(function (global) {
  'use strict';
  var F = global.Formation, E = global.FormationEnvoi;
  if (!F || !E || document.querySelector('.f-coin')) return;
  var MAX = 1000, SORTES = [
    { id: 'bug', icone: '🐞', nom: 'J’ai vu un bug', ouvre: 'Un bug', aide: 'Ce que vous faisiez, ce qui s’est passé…' },
    { id: 'ameliorer', icone: '💡', nom: 'À améliorer', ouvre: 'À améliorer', aide: 'Ce qui manque, ce qui n’est pas clair…' },
    { id: 'commentaire', icone: '💬', nom: 'Autre chose', ouvre: 'Un commentaire', aide: 'Ce que vous voulez me dire…' }
  ];
  var d = null, form, id = '';

  var fab = document.createElement('button');
  fab.type = 'button'; fab.className = 'f-coin'; fab.setAttribute('data-coin', '');
  fab.setAttribute('aria-label', 'Une remarque ? Un bug, une idée'); fab.setAttribute('aria-haspopup', 'dialog');
  fab.innerHTML = '<span aria-hidden="true">💬</span><span class="f-coin-t" aria-hidden="true">Une remarque\u00a0?</span>';
  document.body.appendChild(fab);
  document.body.classList.add('f-avec-coin');
  global.FormationFlottant(fab, { reduire: function (oui) { fab.classList.toggle('f-coin-rond', oui); }, entier: function () { return global.innerWidth > 640; } });

  /* où l'on est : la page et le numéro de fiche, jamais le reste de l'adresse */
  function ou() {
    var f = /[?&]f=(\d{2})\b/.exec(location.search), n = navigator.userAgent;
    var nav = /Edg/.test(n) ? 'Edge' : /Firefox|FxiOS/.test(n) ? 'Firefox' : /Chrome|CriOS/.test(n) ? 'Chrome' : /Safari/.test(n) ? 'Safari' : 'autre navigateur';
    return (location.pathname.split('/').pop() || 'index.html') + (f ? ' ' + f[1] : '') + ', ' + global.innerWidth + ' × ' + global.innerHeight + ', ' + nav;
  }
  function dire(x) { d.querySelector('.f-avis-statut').textContent = x; }
  function sorte() { var r = form.querySelector('[name=sorte]:checked'); return SORTES.filter(function (s) { return r && s.id === r.value; })[0]; }
  function fermer() { if (d.close) d.close(); else d.removeAttribute('open'); }
  function monter() {
    d = document.createElement('dialog');
    d.className = 'f-avis-boite f-coin-boite'; d.setAttribute('aria-labelledby', 'f-coin-titre');
    d.innerHTML = '<form novalidate><div class="f-avis-tete"><h2 id="f-coin-titre">Une remarque\u00a0?</h2><button type="button" data-fermer aria-label="Fermer">✕</button></div>' +
      '<fieldset><legend class="f-cache">De quelle sorte\u00a0?</legend>' + SORTES.map(function (s, i) {
        return '<label><input type="radio" name="sorte" value="' + s.id + '"' + (i ? '' : ' checked') + '><span><span aria-hidden="true">' + s.icone + '</span> ' + s.nom + '</span></label>';
      }).join('') + '</fieldset>' +
      '<label><span class="f-cache">Votre remarque</span><textarea name="m" rows="4" maxlength="' + MAX + '"></textarea></label>' +
      '<label class="f-coin-nom">Votre nom, si vous voulez une réponse<input name="nom" maxlength="60" autocomplete="name"></label>' +
      '<p class="f-avis-mention"><span aria-hidden="true">🔒</span> Je suis le seul à voir votre nom. Sans lui, votre message peut passer par une IA, Claude, qui m’aide à corriger. La page où vous êtes, la taille de l’écran et le navigateur partent avec. Aucun nom d’élève.</p>' +
      '<p class="f-avis-statut" role="status"></p><button type="submit" class="f-avis-envoi">Envoyer</button></form>';
    document.body.appendChild(d); form = d.querySelector('form');
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-fermer]')) fermer(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') e.stopPropagation(); });   // Échap ferme cette fenêtre, pas la visionneuse dessous
    form.addEventListener('change', function (e) { if (e.target.name === 'sorte') form.m.placeholder = sorte().aide; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = form.m.value.trim(), s = sorte(), b = d.querySelector('.f-avis-envoi');
      if (m.length < 3) { dire('Il manque votre remarque.'); form.m.focus(); return; }
      b.disabled = true; dire('J’envoie…');
      E.envoyer(id, { id: 'h-' + id.slice(0, 8), sorte: s.id, prenom: '', nom: form.nom.value.trim(), equipe: '', idees: [s.ouvre + ' : ' + m, '📍 ' + ou()], inspire: [], maj: Date.now() })
        .then(function () { id = ''; form.m.value = ''; dire('C’est envoyé, merci ✓'); setTimeout(fermer, 1200); },
          function () { dire('L’envoi n’a pas marché. Votre texte est toujours là\u00a0: réessayez.'); })
        .then(function () { b.disabled = false; });
    });
  }
  function ouvrir() {
    if (!d) monter();
    id = id || E.uuid();       // gardé après une panne : réessayer ne crée pas de doublon
    form.m.placeholder = sorte().aide; dire('');
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    form.m.focus();
  }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-coin]')) ouvrir(); });
})(window);
