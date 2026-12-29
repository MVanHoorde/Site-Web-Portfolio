/* ============================================================
 *  accueil.js — l'accueil (index.html), la page envoyée par mail
 *
 *  Les trois questions sont celles de la balade du 18/12, et la règle
 *  aussi (donnees/profils.js) : le même profil donne les mêmes fiches ici,
 *  pendant la séance et dans la bibliothèque (decouvrir.html?profil=…).
 *  Les réponses restent dans l'onglet (sessionStorage 'formation.profil').
 *  Rien ne part sur le réseau. Préfixe a-.
 * ============================================================ */
(function () {
  'use strict';
  var F = window.Formation, P = window.FORMATION_PROFILS, A = window.FormationVie, D = window.FORMATION_DEPOT, V = window.FORMATION_VIE || {};
  if (!F || !P || !A || !D) return;
  var t = A.t, fiches = F.donnees.fiches;
  function hote(n) { return document.querySelector('[data-a="' + n + '"]'); }

  /* les 49 réalisations : les fiches, et les numéros qu'elles ont repris */
  hote('fiches').textContent = fiches.length;
  hote('realisations').textContent = fiches.length + Object.keys(window.FORMATION_ALIAS || {}).length;

  function carte(f) {
    var d = f.demo || {}, demo = d.type && d.type !== 'aucune' && !d.absente, p = F.porte(F.maison(f)) || {};
    return '<li class="h-carte" style="--c: var(--p-' + F.esc(p.id || 'coulisses') + ')"><h3 class="h-carte-titre"><a href="' + F.esc(F.urlFiche(f.id)) + '">' + t(f.titre) + '</a></h3>' +
      '<p class="h-exemple">' + t(f.exemple) + '</p><p class="h-marques"><span class="a-theme"><span aria-hidden="true">' + F.esc(p.icone || '') + '</span> ' + t(p.nom || '') + '</span>' +
      (demo ? '<span class="h-mention-demo"><span aria-hidden="true">▶</span> démo</span>' : '') + '</p></li>';
  }

  /* ---------- les trois questions ---------- */
  var q = hote('questions'), rep = { qui: '', besoin: [], ia: '' }, CLES = ['qui', 'besoin', 'ia'];
  function choix(i) {
    var x = P.questions[i], pris = [].concat(rep[CLES[i]]);
    return '<fieldset class="a-question"><legend tabindex="-1"><span class="a-rang">' + (i + 1) + ' sur 3</span> ' + t(x.titre) + (x.plusieurs ? ' <small>' + P.MAX_BESOINS + ' au plus</small>' : '') + '</legend><div class="a-choix">' +
      x.choix.map(function (c) {
        return '<button type="button" data-code="' + F.esc(c.code) + '"' + (x.plusieurs ? ' aria-pressed="' + (pris.indexOf(c.code) >= 0) + '"' : '') + '><span aria-hidden="true">' + F.esc(c.icone) + '</span> ' + t(c.libelle) + '</button>';
      }).join('') + '</div><p class="a-suivant">' + (i ? '<button type="button" class="h-puce" data-va="' + (i - 1) + '">← Retour</button>' : '') +
      (x.plusieurs ? '<button type="button" class="a-continuer" data-va="' + (i + 1) + '"' + (pris.length ? '' : ' disabled') + '>Continuer →</button><span class="a-plein" role="status"></span>' : '') + '</p></fieldset>';
  }
  function resultat(code) {
    var p = P.decoder(code);
    return '<p class="a-profil" tabindex="-1">' + t(p.qui.libelle + ' · ' + p.besoin.libelle) + '</p>' +
      '<ul class="h-cartes a-cartes">' + P.balade(p, fiches, 5).map(carte).join('') + '</ul>' +
      '<p class="a-suivant"><a class="a-continuer" href="decouvrir.html?profil=' + encodeURIComponent(code) + '#h-resultats">Voir toute la liste, de la plus proche à la moins proche</a><button type="button" class="h-puce" data-va="0">Recommencer</button></p>';
  }
  function montrer(html, focus) {
    q.innerHTML = html;
    if (focus) { var c = q.querySelector('[tabindex="-1"]'); if (c) c.focus(); }
  }
  q.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-va')) {
      var n = +b.getAttribute('data-va');
      if (!n && q.querySelector('.a-profil')) { P.garder(null); rep = { qui: '', besoin: [], ia: '' }; }
      montrer(choix(n), true); return;
    }
    var code = b.getAttribute('data-code'); if (!code) return;
    var i = +q.querySelector('.a-rang').textContent.charAt(0) - 1;
    if (i === 1) {
      var k = rep.besoin.indexOf(code);
      if (k >= 0) rep.besoin.splice(k, 1); else if (rep.besoin.length < P.MAX_BESOINS) rep.besoin.push(code);
      else { q.querySelector('.a-plein').textContent = P.MAX_BESOINS + ' au plus\u00a0: retirez-en une d’abord.'; return; }
      q.querySelector('.a-plein').textContent = '';
      b.setAttribute('aria-pressed', String(k < 0));
      q.querySelector('.a-continuer').disabled = !rep.besoin.length;
      return;
    }
    rep[CLES[i]] = code;
    if (i < 2) { montrer(choix(i + 1), true); return; }
    var c = P.coder(rep.qui, P.questions[1].choix.map(function (x) { return x.code; }).filter(function (x) { return rep.besoin.indexOf(x) >= 0; }), rep.ia);
    if (c) { P.garder(c); montrer(resultat(c), true); }
  });
  var deja = P.lire();
  montrer(deja ? resultat(deja.code) : choix(0));

  /* ---------- le reste ---------- */
  var aimees = (V.aimees || []).map(F.fiche).filter(Boolean);
  hote('aimees').innerHTML = aimees.map(carte).join('');
  hote('aimees').closest('section').hidden = !aimees.length || F.ferme;
  hote('themes').innerHTML = F.donnees.portes.map(function (p) {
    return '<a class="h-porte" href="decouvrir.html#porte=' + F.esc(p.id) + '" style="--c: var(--p-' + F.esc(p.id) + ')"><span class="h-porte-ic" aria-hidden="true">' + F.esc(p.icone) + '</span><span class="h-porte-nom">' + t(p.nom) + '</span></a>';
  }).join('');
  hote('depot-question').innerHTML = t(D.question);
  hote('depot-phrase').innerHTML = t(D.phrase);
  hote('depot').innerHTML = D.sortes.map(function (s) {
    return '<li><a href="ensemble.html?pour=' + F.esc(s.id) + '#demande"><span aria-hidden="true">' + F.esc(s.icone) + '</span><b>' + t(s.nom) + '</b><i>' + t(s.detail) + '</i></a></li>';
  }).join('');
  var dates = A.aVenir(), projets = A.liste('projets');
  function suite(ancre, texte) { return '<p class="a-plus"><a class="h-puce" href="ensemble.html#' + ancre + '">' + t(texte) + ' <span aria-hidden="true">→</span></a></p>'; }
  hote('rendezvous').innerHTML = (dates.length ? A.dates(dates.slice(0, 3)) : A.vide('rendezvous')) + suite('rendezvous', dates.length > 3 ? 'Toutes les dates' : 'Les rendez-vous possibles');
  hote('projets').innerHTML = projets.length ? A.projets(projets.slice(0, 3)) + (projets.length > 3 ? suite('projets', 'Tous les projets') : '') : A.vide('projets');
})();
