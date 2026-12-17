/* ============================================================
 *  avis-fiche.js — dire ce qu'on pense d'une fiche (Loïc, 17/12/2026) :
 *    ♥ « Ça me parle », 👎 « Ça ne me plaît pas », ✍️ un mot.
 *
 *  Chargé par la bibliothèque (decouvrir.html), les fiches (fiche.html) et
 *  la tablette de la séance (seance/participer.html). ♥ et 👎 s'excluent.
 *
 *  SUR LA TABLETTE (localStorage) :
 *    'formation.favoris'  les ♥, la liste de formation.js : ['21', …]
 *    'formation.retours'  { '21': { non: true, m: 'le mot', s: <salle>, id } }
 *
 *  CE QUI PART :
 *    en séance, l'onglet de la séance relaie (seance/etapes/balade.js) : les
 *    ♥ vont à l'écran ; les 👎 et les mots, au téléphone de Loïc seulement.
 *    « s » : la salle où le mot a été écrit, pour qu'une tablette prêtée à
 *    la deuxième séance ne renvoie pas ceux de la première.
 *    Hors séance, seul le mot part, au bouton Envoyer, par envoi.js (salle HUB).
 *
 *  window.FormationAvis = { html(id, titre), brancher(racine), maj(racine),
 *    lire(id), tous(), basculer(id, 'coeur' | 'non'), CLE }
 *  Événement document 'formation-retours' : un 👎 ou un mot a changé.
 *  Styles : formation.css, préfixe f-avis-.
 * ============================================================ */
(function (global) {
  'use strict';
  if (global.FormationAvis) return;
  var CLE = 'formation.retours', CLE_FAV = 'formation.favoris', MAX = 400, DOUZE_H = 12 * 3600 * 1000;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lireLS(cle, defaut) { try { var x = JSON.parse(global.localStorage.getItem(cle)); return x && typeof x === 'object' ? x : defaut; } catch (e) { return defaut; } }
  function ecrireLS(cle, v) { try { global.localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* refusé */ } }
  function dire(nom) { document.dispatchEvent(new CustomEvent(nom)); }

  /* la salle de la séance en cours, ou '' */
  function salle() {
    if (global.Seance && global.Seance.role === 'participer') return global.Seance.salle;
    try {
      var q = new URLSearchParams(global.location.search).get('seance');
      if (q) return q.toUpperCase();
      var x = JSON.parse(global.sessionStorage.getItem('formation.seance.pont'));
      return x && x.salle && (!x.t || Date.now() - x.t < DOUZE_H) ? x.salle : '';
    } catch (e) { return ''; }
  }

  function tous() { return lireLS(CLE, {}); }
  function lire(id) { var x = tous()[id] || {}; return { non: x.non === true, m: String(x.m || ''), s: x.s || '', id: x.id || '' }; }
  function poser(id, patch) {
    var t = tous(), x = lire(id), k;
    for (k in patch) x[k] = patch[k];
    if (salle()) x.s = salle();
    if (x.non || x.m || x.id || x.s) t[id] = x; else delete t[id];
    ecrireLS(CLE, t); dire('formation-retours');
  }
  function favoris() { var l = lireLS(CLE_FAV, []); return Array.isArray(l) ? l.map(String) : []; }
  function coeur(id) { return global.Formation && global.Formation.favoris ? global.Formation.favoris.a(id) : favoris().indexOf(id) >= 0; }
  function poserCoeur(id, oui) {
    if (coeur(id) === oui) return;
    if (global.Formation && global.Formation.favoris) { global.Formation.favoris.basculer(id); return; }
    var l = favoris().filter(function (x) { return x !== id; });
    if (oui) l.push(id);
    ecrireLS(CLE_FAV, l); dire('formation-favoris');
  }
  function basculer(id, sorte) {
    if (sorte === 'coeur') { var oui = !coeur(id); if (oui && lire(id).non) poser(id, { non: false }); poserCoeur(id, oui); }
    else { var non = !lire(id).non; if (non) poserCoeur(id, false); poser(id, { non: non }); }
  }

  /* les trois boutons d'une fiche ; opts.mot === false : sans « Un mot » */
  function html(id, titre, opts) {
    var x = lire(id), t = esc(titre);
    function b(sorte, ic, nom, oui) {
      return '<button type="button" class="f-avis-b f-avis-' + sorte + '" data-avis="' + sorte + '" aria-pressed="' + oui + '" title="' + nom + '">' +
        '<span class="f-avis-ic" aria-hidden="true">' + ic + '</span><span class="f-avis-t">' + nom + '</span><span class="f-cache"> : ' + t + '</span></button>';
    }
    return '<div class="f-avis" role="group" aria-label="Votre avis" data-avis-fiche="' + esc(id) + '" data-avis-titre="' + t + '">' +
      b('coeur', '♥', 'Ça me parle', coeur(id)) + b('non', '👎', 'Ça ne me plaît pas', x.non) +
      (opts && opts.mot === false ? '' : b('mot', '✍️', x.m ? 'Mon mot' : 'Un mot', !!x.m)) + '</div>';
  }
  function maj(racine) {
    [].forEach.call((racine || document).querySelectorAll('[data-avis-fiche]'), function (g) {
      var id = g.getAttribute('data-avis-fiche'), x = lire(id);
      [].forEach.call(g.querySelectorAll('[data-avis]'), function (b) {
        var s = b.getAttribute('data-avis'), oui = s === 'coeur' ? coeur(id) : s === 'non' ? x.non : !!x.m;
        b.setAttribute('aria-pressed', String(oui));
        if (s === 'mot') b.querySelector('.f-avis-t').textContent = oui ? 'Mon mot' : 'Un mot';
      });
    });
  }
  function brancher(racine) {
    racine.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-avis]'); if (!b || !racine.contains(b)) return;
      var g = b.closest('[data-avis-fiche]'), id = g.getAttribute('data-avis-fiche'), s = b.getAttribute('data-avis');
      e.preventDefault(); e.stopPropagation();
      if (s === 'mot') { ecrire(id, g.getAttribute('data-avis-titre')); return; }
      basculer(id, s); maj();
      if (b.getAttribute('aria-pressed') === 'true') { b.classList.remove('f-avis-bat'); void b.offsetWidth; b.classList.add('f-avis-bat'); }
    });
  }

  /* ---------- la fenêtre « Un mot » ---------- */
  var d = null, ici = null;
  function monter() {
    d = document.createElement('dialog');
    d.className = 'f-avis-boite'; d.setAttribute('aria-labelledby', 'f-avis-titre');
    d.innerHTML = '<form novalidate><div class="f-avis-tete"><h2 id="f-avis-titre">Votre mot</h2><button type="button" data-fermer aria-label="Fermer">✕</button></div>' +
      '<p class="f-avis-sur" data-sur></p>' +
      '<label><span class="f-cache">Votre mot</span><textarea name="m" rows="4" maxlength="' + MAX + '" placeholder="Ce qui vous plaît, ce qui vous gêne, une idée pour votre cours…"></textarea></label>' +
      '<p class="f-avis-mention"><span aria-hidden="true">🔒</span> Sans votre nom. Je suis le seul à le lire. Aucun nom d’élève.</p>' +
      '<p class="f-avis-statut" role="status"></p>' +
      '<button type="submit" class="f-avis-envoi">Envoyer</button></form>';
    document.body.appendChild(d);
    var form = d.querySelector('form'), statut = d.querySelector('.f-avis-statut'), envoi = d.querySelector('.f-avis-envoi');
    function fermer() { if (d.close) d.close(); else d.removeAttribute('open'); }
    d.dire = function (x) { statut.textContent = x; };
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-fermer]')) fermer(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = form.m.value.replace(/\s+\n/g, '\n').trim().slice(0, MAX), x = lire(ici.id);
      if (!m && !x.m) { form.m.focus(); return; }
      function fait() { poser(ici.id, { m: m, id: x.id }); maj(); d.dire(m ? 'C’est envoyé ✓' : 'C’est effacé ✓'); setTimeout(fermer, 900); }
      if (salle() || !global.FormationEnvoi) { fait(); return; }      // en séance : l'onglet de la séance le relaie
      x.id = x.id || global.FormationEnvoi.uuid();
      envoi.disabled = true; d.dire('J’envoie…');
      global.FormationEnvoi.envoyer(x.id, { id: 'f-' + x.id.slice(0, 8), prenom: '', nom: '', equipe: '', idees: ['✍️ Fiche ' + ici.id + ', ' + ici.titre + ' : ' + (m || '(effacé)')], inspire: [], depart: 'f' + ici.id, maj: Date.now() })
        .then(fait, function () { d.dire('L’envoi ne marche pas pour le moment. Votre texte reste ici, réessayez plus tard.'); })
        .then(function () { envoi.disabled = false; });
    });
  }
  function ecrire(id, titre) {
    if (!d) monter();
    ici = { id: id, titre: titre || '' };
    d.querySelector('[data-sur]').textContent = ici.titre;
    d.querySelector('textarea').value = lire(id).m;
    d.dire('');
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }

  global.FormationAvis = { CLE: CLE, html: html, brancher: brancher, maj: maj, lire: lire, tous: tous, basculer: basculer, ecrire: ecrire };
  ['formation-favoris', 'formation-retours'].forEach(function (n) { document.addEventListener(n, function () { maj(); }); });
  global.addEventListener('storage', function (e) { if (e.key === CLE || e.key === CLE_FAV) maj(); });
})(window);
