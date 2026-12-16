/* ============================================================
 *  avenir.js — « Et vous ? », la dernière phase de la formation
 *  (formation/avenir.html). S'appuie sur window.Formation
 *  (assets/formation.js) ; ne modifie ni les données ni le noyau.
 *
 *  1. Vos favoris : les fiches marquées ♥ (Formation.favoris), retirables
 *     ici, avec « Annuler ».
 *  2. Par où commencer : un parcours par profil (les pôles de cadre.json),
 *     calculé depuis les pôles des fiches — règle plus bas (parcours()).
 *  3. Votre idée : trois champs gardés sur l'appareil, dans localStorage
 *     « formation.idee » ; « Copier » met un message prêt à coller dans la
 *     messagerie d'EcoleDirecte. Aucun envoi, aucune base.
 *  4. La suite : l'adresse de l'espace et son QR code
 *     (assets/js/vendor/qrcode-generator-1.4.4.js, chargé par chemin relatif).
 *
 *  Le profil choisi vit dans sessionStorage (s'efface avec l'onglet).
 * ============================================================ */
(function () {
  'use strict';
  var F = window.Formation;
  if (!F) return;
  var D = F.donnees;
  var esc = F.esc;
  var NB = ' ';
  var ADRESSE = 'https://mvanhoorde.github.io/Site-Web-Portfolio/formation/';
  var ETAPES_MAX = 5;
  var CLE_IDEE = 'formation.idee';
  var CLE_PROFIL = 'formation.avenir.profil';
  /* « N réalisations concernent … » */
  var PUBLICS = {
    '2nde': 'la seconde', '1re': 'la première', 'tle': 'la terminale',
    'cfa': 'le CFA et le BTS', 'vie-scolaire': 'la vie scolaire', 'equipes': 'le travail en équipe'
  };

  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function vide(s) { return s == null || String(s).trim() === ''; }
  /* texte de fiche → HTML : échappé, puis espaces insécables */
  function t(s) { return F.typo(esc(s)); }
  /* même typographie, pour du texte brut (le message copié) */
  function typoBrut(s) { return String(s == null ? '' : s).replace(/ ([:;!?»])/g, NB + '$1').replace(/« /g, '«' + NB); }
  function heure() { var d = new Date(); return d.getHours() + NB + 'h' + NB + String(d.getMinutes()).padStart(2, '0'); }
  function sessionLire(cle) { try { return window.sessionStorage.getItem(cle); } catch (e) { return null; } }
  function sessionEcrire(cle, v) { try { window.sessionStorage.setItem(cle, v); } catch (e) { /* refusé */ } }
  function dire(el, texte, erreur) { if (!el) return; el.textContent = texte || ''; el.classList.toggle('err', !!erreur); }
  function fichesFavorites() { return F.favoris.liste().map(function (id) { return F.fiche(id); }).filter(Boolean); }

  /* ---------- une carte de réalisation (favoris et parcours) ---------- */
  function carte(f, balise, extraAudit) {
    var p = F.porte((f.portes || [])[0]);
    var d = f.demo || {};
    var nature = d.absente ? '' : (d.type === 'aucune' ? 'Retour et traces' : 'Démo à manipuler');
    var h = '<a class="av-carte-lien" href="' + esc(F.urlFiche(f.id)) + '">' +
      '<span class="av-carte-tete">' +
        (p ? '<span class="av-porte"><span aria-hidden="true">' + esc(p.icone) + '</span> ' + esc(p.nom) + '</span>' : '') +
        '<span class="av-numero">n°' + NB + esc(f.id) + '</span>' +
      '</span>' +
      '<b class="av-carte-titre">' + t(f.titre) + '</b>' +
      (vide(f.accroche) ? '' : '<span class="av-accroche">' + t(f.accroche) + '</span>') +
      (nature ? '<span class="av-nature">' + nature + '</span>' : '') +
      '</a>' +
      '<button type="button" class="av-coeur f-coeur" data-av-coeur="' + esc(f.id) + '" aria-pressed="' + F.favoris.a(f.id) + '"' +
      ' aria-label="Ça me parle' + NB + ': ' + esc(f.titre) + '" title="Ça me parle">♥</button>';
    if (F.audit) {
      var st = (f.audit || {}).statut || 'brouillon';
      var m = F.manquants(f);
      h += '<span class="av-carte-audit">' +
        '<span class="f-pastille f-statut" data-statut="' + esc(st) + '">' + esc(st) + '</span>' +
        (m.length ? ' <span class="f-a-rediger">à rédiger' + NB + ': ' + esc(m.join(', ')) + '</span>' : '') +
        (extraAudit || '') + '</span>';
    }
    return '<' + balise + ' class="av-carte" data-av-porte="' + esc(p ? p.id : '') + '">' + h + '</' + balise + '>';
  }
  function majCoeurs() {
    $$('[data-av-coeur]').forEach(function (b) { b.setAttribute('aria-pressed', String(F.favoris.a(b.getAttribute('data-av-coeur')))); });
  }

  /* ---------- 1. vos favoris ---------- */
  function rendreFavoris() {
    var fiches = fichesFavorites(), n = fiches.length;
    var liste = $('#av-fav-liste');
    liste.innerHTML = fiches.map(function (f) { return carte(f, 'li'); }).join('');
    liste.hidden = !n;
    $('#av-fav-vide').hidden = n > 0;
    $('#av-fav-actions').hidden = !n;
    $('#av-fav-compte').textContent = !n ? '' : (n > 1 ? n + NB + 'réalisations vous ont parlé.' : 'Une réalisation vous a parlé.');
  }
  function annoncerRetrait(id) {
    var f = F.fiche(id), a = $('#av-fav-annonce');
    if (!f) return;
    a.innerHTML = '<span>Retirée de vos favoris' + NB + ': ' + t(f.titre) + '</span> ' +
      '<button type="button" data-av-annuler="' + esc(f.id) + '">Annuler</button>';
    a.hidden = false;
    a.querySelector('button').focus();
  }

  /* ---------- 2. par où commencer ----------
     Règle du parcours, pour un pôle donné :
       a. les fiches qui portent ce pôle ;
       b. un score : démo qui existe (+3), verdict de Loïc rédigé (+2),
          accroche rédigée (+1), pôle cité en premier (+2) ou en deuxième (+1),
          fiche propre à peu de publics, deux pôles au plus (+1) ;
       c. une réalisation par porte principale tant que possible, en laissant
          « coulisses » de côté ; puis on complète par le score ;
       d. au plus ETAPES_MAX étapes, « coulisses » en dernier ;
          à score égal, l'ordre de l'inventaire. */
  function score(f, pole) {
    var d = f.demo || {}, r = f.retour || {}, poles = f.poles || [], i = poles.indexOf(pole), s = 0;
    if (!d.absente && d.type !== 'aucune') s += 3;
    if (!vide(r.verdict)) s += 2;
    if (!vide(f.accroche)) s += 1;
    if (i === 0) s += 2; else if (i === 1) s += 1;
    if (poles.length <= 2) s += 1;
    return s;
  }
  function parcours(pole) {
    function parId(a, b) { return a.f.id < b.f.id ? -1 : a.f.id > b.f.id ? 1 : 0; }
    var cands = D.fiches
      .filter(function (f) { return (f.poles || []).indexOf(pole) >= 0; })
      .map(function (f) { return { f: f, s: score(f, pole), porte: (f.portes || [])[0] || '' }; })
      .sort(function (a, b) { return b.s - a.s || parId(a, b); });
    var choisis = [], vues = {};
    cands.forEach(function (c) {
      if (choisis.length < ETAPES_MAX && c.porte !== 'coulisses' && !vues[c.porte]) { choisis.push(c); vues[c.porte] = true; }
    });
    cands.forEach(function (c) {
      if (choisis.length < ETAPES_MAX && choisis.indexOf(c) < 0) choisis.push(c);
    });
    choisis.sort(function (a, b) {
      return (a.porte === 'coulisses') - (b.porte === 'coulisses') || b.s - a.s || parId(a, b);
    });
    return { total: cands.length, etapes: choisis };
  }
  function rendreProfils() {
    $('#av-profils').innerHTML = (D.poles || []).map(function (p) {
      var n = D.fiches.filter(function (f) { return (f.poles || []).indexOf(p.id) >= 0; }).length;
      return '<button type="button" class="av-profil" data-av-profil="' + esc(p.id) + '" aria-pressed="false">' +
        esc(p.nom) + ' <span class="av-profil-n">' + n + '<span class="f-cache">' + NB + (n > 1 ? 'réalisations' : 'réalisation') + '</span></span></button>';
    }).join('');
  }
  function rendreParcours(pole) {
    var zone = $('#av-parcours');
    $$('[data-av-profil]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-av-profil') === pole)); });
    if (!pole || !F.pole(pole)) {
      zone.innerHTML = '<p class="av-invite">Touchez un public ci-dessus pour voir un chemin.</p>';
      return;
    }
    var P = parcours(pole), pub = PUBLICS[pole] || 'ce public', n = P.etapes.length;
    if (!P.total) {
      zone.innerHTML = '<p class="av-invite">Aucune réalisation n’est encore rangée pour ' + esc(pub) + '.</p>';
      return;
    }
    var intro = (P.total > 1 ? P.total + NB + 'réalisations concernent ' : 'Une réalisation concerne ') + esc(pub) + '. ' +
      (P.total > n ? 'Pour commencer, en voici ' + n + NB + ':' : (n > 1 ? 'Les voici' + NB + ':' : 'La voici' + NB + ':'));
    var html = '<p class="av-parcours-intro">' + intro + '</p><ol class="av-chemin">' +
      P.etapes.map(function (c, i) {
        return '<li class="av-etape"><span class="av-num" aria-hidden="true">' + (i + 1) + '</span>' +
          carte(c.f, 'div', ' <span class="av-score">score ' + c.s + '</span>') + '</li>';
      }).join('') + '</ol>';
    if (P.total > n) {
      html += '<p class="av-actions"><a class="bouton" href="decouvrir.html#' + esc('tout=1&pole=' + encodeURIComponent(pole)) + '">' +
        'Voir les ' + P.total + ' dans le hub</a></p>';
    }
    zone.innerHTML = html;
  }

  /* ---------- 3. votre idée ---------- */
  var champs = { quoi: $('#av-quoi'), classe: $('#av-classe'), frein: $('#av-frein') };
  var joindre = $('#av-joindre');
  var etatIdee = $('#av-etat');
  var minuteur = null;

  function valeurs() {
    return { quoi: champs.quoi.value.trim(), classe: champs.classe.value.trim(), frein: champs.frein.value.trim(), joindre: joindre.checked };
  }
  function sansTexte(v) { return !v.quoi && !v.classe && !v.frein; }
  function message(v) {
    var favs = v.joindre ? fichesFavorites() : [];
    if (sansTexte(v) && !favs.length) return '';
    var L = ['Bonjour Loïc,', '',
      'Après la formation «' + NB + 'IA et pédagogie' + NB + '»' + (D.date_formation ? ' du ' + D.date_formation : '') + ', ' +
      (sansTexte(v) ? 'voici ce qui m’a parlé.' : 'voici une idée.'), ''];
    if (v.quoi) L.push('Ce que je voudrais faire' + NB + ': ' + v.quoi);
    if (v.classe) L.push('Avec quelle classe' + NB + ': ' + v.classe);
    if (v.frein) L.push('Ce qui me retient' + NB + ': ' + v.frein);
    if (favs.length) {
      if (!sansTexte(v)) L.push('', 'Ce qui m’a parlé' + NB + ':');
      favs.forEach(function (f) { L.push('– ' + typoBrut(f.titre) + ' (n°' + NB + f.id + ')'); });
    }
    return L.join('\n');
  }
  /* l'aperçu grandit avec le message : tout se relit sans défiler */
  function rendreApercu() {
    var a = $('#av-apercu');
    a.value = message(valeurs());
    a.style.height = '';
    if (a.value && a.scrollHeight > a.clientHeight) a.style.height = (a.scrollHeight + 4) + 'px';
  }
  function sauver() {
    minuteur = null;
    var v = valeurs();
    if (sansTexte(v)) {
      try { window.localStorage.removeItem(CLE_IDEE); } catch (e) { /* refusé */ }
      dire(etatIdee, '');
      return;
    }
    F.ecrireLS('idee', { quoi: v.quoi, classe: v.classe, frein: v.frein, joindre: v.joindre, maj: new Date().toISOString() });
    dire(etatIdee, 'Gardé sur cette tablette à ' + heure() + '.');
  }
  function apresSaisie() {
    rendreApercu();
    if (minuteur) clearTimeout(minuteur);
    minuteur = setTimeout(sauver, 400);
  }
  function majFreins() {
    var v = champs.frein.value.toLowerCase();
    $$('[data-av-frein]').forEach(function (b) { b.setAttribute('aria-pressed', String(v.indexOf(b.getAttribute('data-av-frein')) >= 0)); });
  }
  function basculerFrein(mot) {
    var v = champs.frein.value, i = v.toLowerCase().indexOf(mot);
    if (i >= 0) {
      v = (v.slice(0, i) + v.slice(i + mot.length)).replace(/\s*,\s*(,\s*)+/g, ', ').replace(/^[\s,;]+|[\s,;]+$/g, '');
    } else {
      v = v.replace(/[\s,;]+$/, '');
      v = v ? v + ', ' + mot : mot;
    }
    champs.frein.value = v;
    majFreins();
    apresSaisie();
  }
  function viderIdee() {
    champs.quoi.value = champs.classe.value = champs.frein.value = '';
    joindre.checked = true;
    if (minuteur) { clearTimeout(minuteur); minuteur = null; }
    try { window.localStorage.removeItem(CLE_IDEE); } catch (e) { /* refusé */ }
    majFreins();
    rendreApercu();
  }
  function restaurerIdee() {
    var s = F.lireLS('idee', null);
    if (!s || typeof s !== 'object') return;
    champs.quoi.value = s.quoi || '';
    champs.classe.value = s.classe || '';
    champs.frein.value = s.frein || '';
    joindre.checked = s.joindre !== false;
    if (!sansTexte(valeurs())) dire(etatIdee, 'Votre idée a été retrouvée sur cette tablette.');
  }

  /* copie : presse-papiers, sinon le vieux execCommand */
  function copierTexte(texte) {
    return new Promise(function (ok, ko) {
      function repli() {
        var avant = document.activeElement, ta = document.createElement('textarea'), r = false;
        ta.value = texte; ta.setAttribute('readonly', ''); ta.setAttribute('aria-hidden', 'true');
        ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select(); ta.setSelectionRange(0, texte.length);
        try { r = document.execCommand('copy'); } catch (e) { r = false; }
        document.body.removeChild(ta);
        if (avant && avant.focus) avant.focus();
        if (r) ok(); else ko();
      }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texte).then(ok, repli);
      else repli();
    });
  }
  /* bouton à deux temps : un premier appui arme, le second agit */
  function deuxTemps(bouton, libelleConfirmer, etat, action) {
    var libelle = bouton.textContent, arme = false, minut = null;
    function desarmer() { arme = false; bouton.textContent = libelle; bouton.classList.remove('danger'); clearTimeout(minut); }
    bouton.addEventListener('click', function () {
      if (!arme) {
        arme = true; bouton.textContent = libelleConfirmer; bouton.classList.add('danger');
        dire(etat, 'Touchez encore pour confirmer.');
        minut = setTimeout(function () { desarmer(); dire(etat, ''); }, 5000);
        return;
      }
      desarmer();
      action();
    });
  }

  /* ---------- 4. la suite : QR code ---------- */
  function dessinerQR() {
    var hote = $('#av-qr');
    if (!hote) return;
    if (!window.qrcode) { hote.removeAttribute('role'); hote.innerHTML = '<code>' + esc(ADRESSE) + '</code>'; return; }
    var q = window.qrcode(0, 'M');
    q.addData(ADRESSE); q.make();
    hote.innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
    var svg = hote.querySelector('svg');
    if (svg) { svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false'); }
  }

  /* ---------- événements ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-av-coeur]');
    if (b) {
      var id = b.getAttribute('data-av-coeur'), dansFavoris = !!b.closest('#av-fav-liste');
      var ajoute = F.favoris.basculer(id);
      if (!ajoute && dansFavoris) annoncerRetrait(id);
      return;
    }
    b = e.target.closest('[data-av-annuler]');
    if (b) {
      var idA = b.getAttribute('data-av-annuler');
      if (!F.favoris.a(idA)) F.favoris.basculer(idA);
      $('#av-fav-annonce').hidden = true;
      var retour = document.querySelector('#av-fav-liste [data-av-coeur="' + idA + '"]');
      if (retour) retour.focus();
      return;
    }
    b = e.target.closest('[data-av-profil]');
    if (b) {
      var pole = b.getAttribute('data-av-profil');
      sessionEcrire(CLE_PROFIL, pole);
      rendreParcours(pole);
      return;
    }
    b = e.target.closest('[data-av-frein]');
    if (b) basculerFrein(b.getAttribute('data-av-frein'));
  });
  document.addEventListener('formation-favoris', function () {
    rendreFavoris(); majCoeurs(); rendreApercu();
  });
  window.addEventListener('storage', function (e) {
    if (e.key === 'formation.favoris') { rendreFavoris(); majCoeurs(); rendreApercu(); }
  });

  [champs.quoi, champs.classe, champs.frein].forEach(function (c) { c.addEventListener('input', apresSaisie); });
  champs.frein.addEventListener('input', majFreins);
  joindre.addEventListener('change', apresSaisie);
  $('#av-form').addEventListener('submit', function (e) { e.preventDefault(); });
  window.addEventListener('pagehide', function () { if (minuteur) { clearTimeout(minuteur); sauver(); } });

  $('#av-copier').addEventListener('click', function () {
    var texte = $('#av-apercu').value;
    if (!texte) {
      dire(etatIdee, 'Rien à copier pour l’instant' + NB + ': notez d’abord votre idée.', true);
      champs.quoi.focus();
      return;
    }
    copierTexte(texte).then(function () {
      dire(etatIdee, 'Copié. Collez-le maintenant dans la messagerie d’EcoleDirecte.');
    }, function () {
      dire(etatIdee, 'La copie n’a pas marché' + NB + ': sélectionnez le message à la main (appui long), puis copiez-le.', true);
      var a = $('#av-apercu'); a.focus(); a.select();
    });
  });
  deuxTemps($('#av-effacer'), 'Confirmer l’effacement', etatIdee, function () {
    viderIdee();
    dire(etatIdee, 'Votre idée est effacée de cette tablette.');
  });
  deuxTemps($('#av-tout-effacer'), 'Confirmer l’effacement', $('#av-tout-etat'), function () {
    F.favoris.liste().slice().forEach(function (id) { F.favoris.basculer(id); });
    $('#av-fav-annonce').hidden = true;
    viderIdee();
    dire(etatIdee, '');
    dire($('#av-tout-etat'), 'Vos favoris et votre idée sont effacés de cette tablette.');
  });
  $('#av-copier-url').addEventListener('click', function () {
    var etat = $('#av-url-etat');
    copierTexte(ADRESSE).then(function () { dire(etat, 'Adresse copiée.'); }, function () { dire(etat, 'La copie n’a pas marché.', true); });
  });

  /* ---------- départ ---------- */
  rendreFavoris();
  rendreProfils();
  rendreParcours(sessionLire(CLE_PROFIL) || '');
  restaurerIdee();
  majFreins();
  rendreApercu();
  dessinerQR();
})();
