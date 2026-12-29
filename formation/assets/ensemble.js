/* ============================================================
 *  ensemble.js — la page « On continue ensemble » (ensemble.html)
 *
 *  Affiche donnees/vie.js (par agenda.js) et les sortes de rendez-vous de
 *  seance/contenus/suite.js.
 *
 *  Le dépôt : quatre entrées (donnees/depot.js). Un message = une fiche
 *  d'idées, envoyée dans la salle HUB de la base (seance_repondre,
 *  bdd/schema/063), la seule salle sans heure de fermeture. Loïc seul la
 *  lit, dans depots.html. Rien ne s'affiche ici sans lui.
 *  Chaque envoi prend un identifiant neuf : deux messages ne s'écrasent
 *  pas, et rien ne relie deux messages entre eux.
 *  Salle absente ou fermée : pas de formulaire, une phrase à la place.
 *  Le circuit d'envoi est celui d'envoi.js (window.FormationEnvoi).
 *
 *  Dans l'adresse : ?pour=besoin|envie|rendezvous|commentaire ouvre le
 *  formulaire sur cette entrée ; &sujet=projet coche une sorte de
 *  rendez-vous ; ?rdv=Je viens… remplit le message.
 *  « Retenir mon nom » : localStorage 'formation.moi', sur demande.
 * ============================================================ */
(function () {
  'use strict';
  var F = window.Formation, A = window.FormationVie, E = window.FormationEnvoi;
  var V = window.FORMATION_VIE || {}, S = window.SEANCE_SUITE || { rendezvous: [], formats: [] }, D = window.FORMATION_DEPOT;
  if (!F || !A || !D) return;
  var t = A.t, liste = A.liste;
  function hote(n) { return document.querySelector('[data-e="' + n + '"]'); }

  /* ---------- ce que Loïc publie ---------- */
  function rendezvous() {
    var l = A.aVenir();
    return (l.length ? A.dates(l) : A.vide('rendezvous')) + '<p class="e-sous">Vous viendriez pour quoi\u00a0? Touchez, on fixe une date.</p>' +
      '<ul class="e-sortes">' + S.rendezvous.map(function (r) {
        return '<li><a href="?pour=rendezvous&amp;sujet=' + encodeURIComponent(r.id) + '#demande" data-sujet="' + F.esc(r.id) + '"><span aria-hidden="true">' + F.esc(r.icone) + '</span><b>' + t(r.nom) + '</b><i>' + t(r.detail) + '</i></a></li>';
      }).join('') + '</ul>';
  }
  function decouvertes() {
    return '<ul class="e-cartes">' + liste('decouvertes').map(function (d) {
      return '<li><span class="e-icone" aria-hidden="true">' + F.esc(d.icone || '🔎') + '</span><b>' + t(d.titre) + '</b><p>' + t(d.texte || '') + '</p>' + A.lien(d.lien) + '</li>';
    }).join('') + '</ul>';
  }
  function comptes() {
    return liste('comptes').sort(function (a, b) { return a.date < b.date ? 1 : -1; }).map(function (c, i) {
      return '<details class="e-compte"' + (i ? '' : ' open') + '><summary><b>' + t(c.titre) + '</b><i>' + t(A.jour(c.date)) + '</i></summary><ul>' +
        (c.points || []).map(function (p) { return '<li>' + t(p) + '</li>'; }).join('') + '</ul>' + A.lien(c.lien) + '</details>';
    }).join('');
  }
  function echanges() {
    return '<ul class="e-echanges">' + liste('echanges').map(function (x) { return '<li><p class="e-q">' + t(x.question) + '</p><p class="e-r">' + t(x.reponse || '') + '</p></li>'; }).join('') + '</ul>';
  }
  function retour(r) {
    return '<ul class="e-retour">' + r.points.map(function (p) {
      return '<li><span class="e-icone" aria-hidden="true">' + F.esc(p.icone) + '</span><div><h3>' + t(p.titre) + '</h3><p>' + t(p.texte) + '</p>' + A.lien(p.lien) + '</div></li>';
    }).join('') + '</ul>' + (r.source ? '<p class="e-mention">' + t(r.source) + '</p>' : '');
  }

  /* ---------- le dépôt ---------- */
  var el = hote('demande'), form = null, envoi = '', SECOURS = '<p class="e-ailleurs">Un besoin, une envie, une question\u00a0? Dites-le-moi de vive voix, ou par la messagerie d’EcoleDirecte.</p>';
  function coches(nom, choix, type) {
    return '<div class="e-choix">' + choix.map(function (c) {
      return '<label><input type="' + (type || 'checkbox') + '" name="' + nom + '" value="' + F.esc(c.id) + '"><span><span aria-hidden="true">' + F.esc(c.icone) + '</span> ' + t(c.nom) + '</span></label>';
    }).join('') + '</div>';
  }
  function formulaire() {
    var moi = F.lireLS('moi', null) || {};
    envoi = E.uuid();        // un identifiant par message : réessayer après une coupure le remplace, sans doublon
    el.innerHTML = '<form class="e-form" novalidate>' +
      '<fieldset><legend>Vous déposez…</legend><div class="e-quatre">' + D.sortes.map(function (s) {
        return '<label><input type="radio" name="sorte" value="' + F.esc(s.id) + '"><span><span class="e-icone" aria-hidden="true">' + F.esc(s.icone) + '</span><b>' + t(s.nom) + '</b><i>' + t(s.detail) + '</i></span></label>';
      }).join('') + '</div></fieldset>' +
      '<div class="e-suite" hidden>' +
      '<div class="e-rdv" hidden><fieldset><legend>Pour quoi\u00a0?</legend>' + coches('sujet', S.rendezvous) + '</fieldset>' +
      (S.formats || []).map(function (f) { return '<fieldset><legend>' + t(f.titre) + '</legend>' + coches('f-' + f.id, f.choix) + '</fieldset>'; }).join('') + '</div>' +
      '<label class="e-champ"><span data-question>Dites-m’en plus</span><textarea name="texte" rows="4" maxlength="1500"></textarea></label>' +
      '<p class="e-sous e-pourquoi" data-pourquoi></p><div class="e-qui"><label class="e-champ">Prénom<input name="prenom" maxlength="60" autocomplete="given-name"></label>' +
      '<label class="e-champ">Nom<input name="nom" maxlength="60" autocomplete="family-name"></label>' +
      '<label class="e-champ">Équipe ou matière<input name="equipe" maxlength="60"></label></div>' +
      '<label class="e-retenir"><input type="checkbox" name="retenir"> Retenir mon nom sur cet appareil</label>' +
      '<p class="e-mention"><span aria-hidden="true">🔒</span> Je suis le seul à voir votre nom. Sans lui, votre message peut passer par une IA, Claude, qui m’aide à préparer la suite. Je le garde tant que je suis référent numérique pédagogique\u00a0; je l’efface si vous me le demandez. Aucun nom d’élève.</p>' +
      '<p class="e-statut" id="e-statut" role="status"></p><button type="submit" class="e-envoi">Envoyer</button></div></form>';
    form = el.querySelector('form');
    ['prenom', 'nom', 'equipe'].forEach(function (n) { form[n].value = moi[n] || ''; });
    form.retenir.checked = !!(moi.prenom || moi.nom);
    form.addEventListener('change', function (ev) {
      if (ev.target.name === 'sorte') { choisir(ev.target.value); amener(); }
      if (ev.target.name === 'retenir' && !ev.target.checked) F.ecrireLS('moi', null);   // tout de suite : l'appareil peut être partagé
    });
    form.addEventListener('submit', envoyer);
  }
  /* la suite s'ouvre sous l'écran d'un téléphone : on la fait venir, sans déplacer le focus */
  function amener() {
    var haut = form.querySelector('.e-suite').getBoundingClientRect().top;
    if (haut > window.innerHeight - 180) window.scrollBy({ top: haut - window.innerHeight * 0.4, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function choisir(id) {
    var s = D.sortes.filter(function (x) { return x.id === id; })[0]; if (!s || !form) return;
    [].forEach.call(form.querySelectorAll('[name=sorte]'), function (r) { r.checked = r.value === id; });
    form.querySelector('.e-suite').hidden = false;
    form.querySelector('.e-rdv').hidden = id !== 'rendezvous';
    form.querySelector('[data-pourquoi]').textContent = id === 'commentaire' ? 'Votre nom, seulement si vous voulez une réponse.' : 'Votre nom, pour que je vous réponde.';
    form.texte.placeholder = F.typo(s.aide);
    form.querySelector('[data-question]').textContent = id === 'rendezvous' ? 'Un mot de plus, une date qui vous va (facultatif)' : 'Dites-m’en plus';
    dire('');
  }
  /* le message d'état : sous le champ en cause, ou au-dessus du bouton */
  function dire(m, champ) {
    var st = form.querySelector('.e-statut');
    [].forEach.call(form.querySelectorAll('[aria-invalid]'), function (x) { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); });
    st.classList.toggle('e-faute', !!champ);
    if (champ) (champ.closest('.e-qui') || champ.closest('.e-champ')).insertAdjacentElement('afterend', st);
    else form.querySelector('.e-envoi').insertAdjacentElement('beforebegin', st);
    st.textContent = m;
    if (!champ) return;
    champ.setAttribute('aria-invalid', 'true'); champ.setAttribute('aria-describedby', 'e-statut');
    champ.focus({ preventScroll: true }); champ.scrollIntoView({ block: 'center' });
  }
  function valeurs(nom) { return [].map.call(form.querySelectorAll('[name="' + nom + '"]:checked'), function (x) { return x.value; }); }
  function noms(ids, choix) { return choix.filter(function (c) { return ids.indexOf(c.id) >= 0; }).map(function (c) { return c.nom.toLowerCase(); }).join(' ou '); }
  function envoyer(ev) {
    ev.preventDefault();
    var b = form.querySelector('.e-envoi'), sorte = valeurs('sorte')[0];
    var s = D.sortes.filter(function (x) { return x.id === sorte; })[0]; if (!s) return;
    var texte = form.texte.value.trim(), prenom = form.prenom.value.trim(), nom = form.nom.value.trim(), equipe = form.equipe.value.trim(), detail = [];
    if (sorte === 'rendezvous') {
      detail = [noms(valeurs('sujet'), S.rendezvous)].concat((S.formats || []).map(function (f) { return noms(valeurs('f-' + f.id), f.choix); })).filter(Boolean);
    }
    if (texte.length < 3 && !detail.length) { dire(sorte === 'rendezvous' ? 'Touchez au moins une réponse, ou écrivez un mot.' : 'Il manque votre message.', form.texte); return; }
    if (sorte !== 'commentaire' && !nom) { dire('Il manque votre nom, pour que je vous réponde.', form.nom); return; }
    F.ecrireLS('moi', form.retenir.checked ? { prenom: prenom, nom: nom, equipe: equipe } : null);
    var id = envoi;
    b.disabled = true; dire('J’envoie…');
    // la forme de la fiche d'idées de la séance (seance/assets/idees.js), avec « sorte » en plus
    E.envoyer(id, {
      id: 'h-' + id.slice(0, 8), sorte: sorte, prenom: prenom, nom: nom, equipe: equipe,
      idees: [s.nom + ' : ' + detail.concat(texte || []).join(' · ')], inspire: [], maj: Date.now()
    }).then(function () {
      form = null;
      el.innerHTML = '<div class="e-merci"><p tabindex="-1" role="status"><b>C’est déposé ✓</b> ' + (nom ? 'Je vous réponds bientôt.' : 'Merci.') + ' Revenez quand vous voulez.</p><button type="button" class="e-encore">Déposer autre chose</button></div>';
      el.querySelector('p').focus();
      el.querySelector('.e-encore').addEventListener('click', function () { formulaire(); form.querySelector('[name=sorte]').focus(); });
    }).catch(function () { b.disabled = false; dire('L’envoi n’a pas marché. Votre texte est toujours là\u00a0: réessayez.'); });
  }
  /* une sorte de rendez-vous touchée plus bas, ou reçue par l'adresse */
  function preparer(sorte, sujet, texte) {
    if (!form) { if (!E) return; if (!el.querySelector('.e-encore')) return; formulaire(); }
    choisir(sorte);
    if (sujet) [].forEach.call(form.querySelectorAll('[name=sujet]'), function (x) { if (x.value === sujet) x.checked = true; });
    if (texte) {             // « Je viens » : la date est choisie, il ne reste que le nom
      form.texte.value = texte.slice(0, 1500);
      form.querySelector('.e-rdv').hidden = true;
      form.querySelector('[data-question]').textContent = 'Votre message';
      form.querySelector('.e-suite').style.scrollMarginTop = '140px';
      form.querySelector('.e-suite').scrollIntoView({ block: 'start' });
    }
  }

  hote('phrase').textContent = D.phrase;
  hote('rendezvous').innerHTML = rendezvous();
  hote('projets').innerHTML = liste('projets').length ? A.projets(liste('projets')) : A.vide('projets');
  if (V.retour && V.retour.points && V.retour.points.length) {
    document.querySelector('#retour h2 span + span').textContent = V.retour.titre;
    hote('retour').innerHTML = retour(V.retour);
  } else document.getElementById('retour').hidden = document.querySelector('.e-sommaire a[href="#retour"]').hidden = true;
  /* une partie sans rien à montrer reste cachée, avec son lien en haut de page */
  [['decouvertes', decouvertes], ['comptes', comptes], ['echanges', echanges]].forEach(function (p) {
    var plein = !!liste(p[0]).length, a = document.querySelector('.e-sommaire a[href="#' + p[0] + '"]');
    document.getElementById(p[0]).hidden = !plein;
    if (a) a.hidden = !plein;
    if (plein) hote(p[0]).innerHTML = p[1]();
  });
  hote('rendezvous').addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-sujet]'); if (!a || (!form && !el.querySelector('.e-encore'))) return;   // sans formulaire, le lien mène à la phrase
    ev.preventDefault(); preparer('rendezvous', a.getAttribute('data-sujet'));
    document.getElementById('demande').scrollIntoView({ block: 'start' });
    form.texte.focus({ preventScroll: true });
  });

  // la salle existe-t-elle, et est-elle ouverte ?
  var parti = false;       // le visiteur a déjà bougé la page : on ne la bouge plus à sa place
  ['wheel', 'touchmove', 'keydown', 'mousedown'].forEach(function (n) { window.addEventListener(n, function () { parti = true; }, { once: true, passive: true }); });
  el.innerHTML = '<p class="e-ailleurs">Le formulaire arrive…</p>';
  (E ? E.ouverte() : Promise.resolve(false)).then(function (oui) {
    if (!oui) { el.innerHTML = SECOURS; return; }
    /* le formulaire pousse la suite vers le bas : la partie demandée par l'adresse garde sa place */
    var vise = !parti && /^#[a-z]+$/.test(location.hash) && location.hash !== '#demande' ? document.querySelector(location.hash) : null;
    formulaire();
    if (vise) vise.scrollIntoView();
    var q = new URLSearchParams(location.search), pour = q.get('rdv') ? 'rendezvous' : q.get('pour');
    if (pour) preparer(pour, q.get('sujet'), q.get('rdv'));
  });
})();
