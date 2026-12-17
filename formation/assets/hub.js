/* ============================================================
 *  hub.js — le hub des dix portes (decouvrir.html).
 *
 *  S'appuie sur window.Formation (formation.js) et sur
 *  window.FormationVolets (volets.js : fiches à onglets, relecture de
 *  Loïc), chargés avant.
 *  Rien ne part sur le réseau : favoris et remarques restent sur
 *  l'appareil (formation.js s'en charge).
 *
 *  L'état vit dans l'adresse, pour qu'un lien ou le bouton
 *  « retour » rouvre la même vue :
 *    #porte=accompagner&pole=2nde,tle&q=quiz   (&tout=1, &fav=1, &cdc=1)
 *
 *  Balade (séance du 18/12) : ?profil=la2 dans l'adresse, ou le
 *  profil gardé dans l'onglet (donnees/profils.js), range les fiches
 *  de la plus proche à la moins proche, les cinq premières sur fond
 *  vert ; sans profil, rien ne change.
 *  Une carte ne montre que le titre, une ligne, l'étoile « coup de
 *  cœur » (donnees/coups-de-coeur.js), « ▶ démo » et le cœur.
 * ============================================================ */
(function () {
  'use strict';
  var F = window.Formation;
  if (!F) return;
  var D = F.donnees, esc = F.esc, typo = F.typo;
  var NB = ' ';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function txt(s) { return typo(esc(s)); }
  function vide(s) { return s == null || String(s).trim() === ''; }
  function pluriel(n, mot) { return n + NB + mot + (n > 1 ? 's' : ''); }
  function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function couper(s, n) {
    s = String(s || '');
    if (s.length <= n) return s;
    var c = s.slice(0, n), i = c.lastIndexOf(' ');
    return (i > n * 0.6 ? c.slice(0, i) : c).replace(/[\s,;:.]+$/, '') + '…';
  }
  var calme = (function () { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();

  /* ======================= HUB ======================= */
  function decouvrir() {
    var V = window.FormationVolets;
    if (!V) return;
    var etat = { porte: '', poles: [], q: '', tout: false, fav: false, cdc: false };

    /* --- coups de cœur et profil de balade (fichiers facultatifs) --- */
    var CDC = {};   // numéro de la fiche → son rang dans la liste, à partir de 1
    (window.FORMATION_COUPS_DE_COEUR || []).forEach(function (c, i) {
      var x = c && c.id ? F.fiche(String(c.id)) : null;
      if (x && !CDC[x.id]) CDC[x.id] = i + 1;
    });
    var aDesCdc = Object.keys(CDC).length > 0;
    var P = window.FORMATION_PROFILS || null;
    var profil = null, NIV = {}, RANG = {};
    function poserProfil(code) {
      profil = P ? P.decoder(code) : null;
      NIV = {}; RANG = {};
      if (profil) P.classer(profil, D.fiches).forEach(function (x, i) { NIV[x.id] = x.niveau; RANG[x.id] = i; });
    }
    if (P) {
      var depuisUrl = new URLSearchParams(location.search).get('profil');
      if (depuisUrl && P.decoder(depuisUrl)) { P.garder(depuisUrl.toLowerCase()); poserProfil(depuisUrl); }
      else { var garde0 = P.lire(); if (garde0) poserProfil(garde0.code); }
    }
    function effacerProfil() {
      if (P) P.garder(null);
      poserProfil(null);
      var q = new URLSearchParams(location.search); q.delete('profil');
      var qs = q.toString();
      history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
      rendre();
    }
    var index = {};
    D.fiches.forEach(function (f) {
      index[f.id] = norm([f.id, f.titre, f.exemple, f.accroche].concat(V.liste(f).map(function (v) {
        return [v.id, v.onglet, v.titre, v.accroche, v.enBref].join(' ');
      })).join(' '));
    });

    /* dans une porte, celles-ci d'abord (donnees/a-voir-dabord.js) */
    var VITRINE = window.FORMATION_A_VOIR_DABORD || {};

    var nav = $('#h-portes'), res = $('#h-resultats'), cartes = $('#h-cartes'), champ = $('#h-q');

    function lire() {
      var p = new URLSearchParams(location.hash.replace(/^#/, ''));
      var porte = p.get('porte') || '';
      etat.porte = F.porte(porte) ? porte : '';
      etat.poles = (p.get('pole') || '').split(',').filter(function (x) { return x && F.pole(x); });
      etat.q = p.get('q') || '';
      etat.tout = p.get('tout') === '1' && !etat.porte;
      etat.fav = p.get('fav') === '1';
      etat.cdc = p.get('cdc') === '1' && aDesCdc;
      if (champ && champ.value !== etat.q) champ.value = etat.q;
    }
    function avec(modif) {
      var e = { porte: etat.porte, poles: etat.poles.slice(), q: etat.q, tout: etat.tout, fav: etat.fav, cdc: etat.cdc };
      for (var k in modif) if (Object.prototype.hasOwnProperty.call(modif, k)) e[k] = modif[k];
      return e;
    }
    function hash(e) {
      var p = new URLSearchParams();
      if (e.porte) p.set('porte', e.porte);
      if (e.poles.length) p.set('pole', e.poles.join(','));
      if (e.q) p.set('q', e.q);
      if (e.tout && !e.porte) p.set('tout', '1');
      if (e.fav) p.set('fav', '1');
      if (e.cdc) p.set('cdc', '1');
      var s = p.toString().replace(/%2C/gi, ',');
      return s ? '#' + s : '';
    }
    /* filtres modifiés sur place (puces, recherche) : pas d'entrée d'historique */
    function remplacer() {
      history.replaceState(null, '', location.pathname + location.search + hash(etat));
      rendre();
    }

    function mots() { return norm(etat.q).split(/\s+/).filter(Boolean); }
    function filtreActif() { return !!(etat.poles.length || etat.q.trim()); }
    function vueOuverte() { return !!(etat.porte || etat.tout || etat.fav || etat.cdc); }
    /* filtres : le public et la recherche ; vues : une porte, tout, les favoris,
       les coups de cœur (en ouvrir une ferme les autres) */
    function garde(f, m, sansVue) {
      if (etat.poles.length && !etat.poles.some(function (p) { return (f.poles || []).indexOf(p) >= 0; })) return false;
      if (!sansVue) {
        if (etat.porte && F.maison(f) !== etat.porte) return false;
        if (etat.fav && !F.favoris.a(f.id)) return false;
        if (etat.cdc && !CDC[f.id]) return false;
      }
      for (var i = 0; i < m.length; i++) if (index[f.id].indexOf(m[i]) < 0) return false;
      return true;
    }

    /* --- les puces de pôles, posées une fois --- */
    $('#h-poles').innerHTML = D.poles.map(function (p) {
      return '<button type="button" class="h-puce" data-pole="' + esc(p.id) + '" aria-pressed="false">' + esc(p.nom) + '</button>';
    }).join('');

    function portes(m) {
      var filtre = filtreActif();
      nav.classList.toggle('compact', filtre || vueOuverte());
      nav.innerHTML = D.portes.map(function (p) {
        var toutes = F.fichesDe(p.id);
        var n = toutes.filter(function (f) { return garde(f, m, true); }).length;
        var ouverte = etat.porte === p.id;
        var href = hash(avec({ porte: ouverte ? '' : p.id, tout: false, fav: false, cdc: false })) || '#';
        var compte = window.FORMATION_RELECTURE && !toutes.length ? '🚧 en travaux' : filtre ? String(n) : '';
        return '<a class="h-porte' + (ouverte ? ' ouverte' : '') + (n ? '' : ' vide') + '" href="' + esc(href) + '"' +
          ' style="--c: var(--p-' + esc(p.id) + ')"' + (ouverte ? ' aria-current="true"' : '') + '>' +
          '<span class="h-porte-ic" aria-hidden="true">' + esc(p.icone) + '</span>' +
          '<span class="h-porte-nom">' + esc(p.nom) + '</span>' +
          '<span class="h-porte-phrase">' + txt(p.phrase) + '</span>' +
          (compte ? '<span class="h-porte-n">' + compte + '</span>' : '') + '</a>';
      }).join('');
      /* téléphone : les portes défilent sur une ligne, l'ouverte reste visible */
      var o = $('.ouverte', nav);
      if (o) nav.scrollLeft = o.offsetLeft - nav.offsetLeft - 16;
    }

    function ligneAudit(f) {
      var lue = V.relues.a(f.id);
      var r = F.remarques.lire(f.id), m = V.manquants(f);
      return '<p class="h-carte-audit">n°' + NB + esc(f.id) + ' <span class="f-pastille f-statut" data-statut="' + (lue ? 'valide' : 'brouillon') + '">' +
        (lue ? '✔ relue par Loïc' : '○ pas encore relue') + '</span>' +
        (r.texte || r.verdict ? ' <span class="f-pastille" title="Remarque écrite sur cet appareil">💬 ' + esc(r.verdict || 'remarque') + '</span>' : '') +
        (m.length ? ' <span class="tresmuet">vide' + NB + ': ' + esc(m.join(' · ')) + '</span>' : '') + '</p>';
    }

    function aDemo(f) {
      return V.liste(f).some(function (v) { var d = v.demo || {}; return !!d.type && d.type !== 'aucune' && !d.absente; });
    }

    function carte(f) {
      var ligne = f.exemple || couper(f.accroche || f.enBref, 110), cdc = CDC[f.id], demo = aDemo(f);
      return '<li class="h-carte' + (cdc ? ' h-cdc' : '') + (profil && NIV[f.id] === 3 ? ' h-proche' : '') + '" style="--c: var(--p-' + esc(F.maison(f) || 'coulisses') + ')">' +
        '<h3 class="h-carte-titre"><a href="' + esc(F.urlFiche(f.id)) + '">' + txt(f.titre) + '</a></h3>' +
        '<button type="button" class="h-coeur" data-coeur="' + esc(f.id) + '" aria-pressed="' + F.favoris.a(f.id) + '" title="Ça me parle">' +
          '<span aria-hidden="true">♥</span><span class="f-cache">Ça me parle' + NB + ': ' + txt(f.titre) + '</span></button>' +
        (vide(ligne) ? '' : '<p class="h-exemple">' + txt(ligne) + '</p>') +
        (cdc || demo ? '<p class="h-marques">' +
          (cdc ? '<span class="h-mention-cdc"><span aria-hidden="true">★</span> Coup de cœur</span>' : '') +
          (demo ? '<span class="h-mention-demo"><span aria-hidden="true">▶</span> démo</span>' : '') + '</p>' : '') +
        (F.audit ? ligneAudit(f) : '') +
        '</li>';
    }

    function entete() {
      var ent = $('#h-entete-porte'), titre, phrase = '', ic = '', fermer = '';
      ent.style.removeProperty('--c');
      if (etat.porte) {
        var p = F.porte(etat.porte);
        ic = p.icone; titre = p.nom; phrase = p.phrase || '';
        ent.style.setProperty('--c', 'var(--p-' + p.id + ')');
      } else if (etat.tout) titre = 'Toutes les réalisations';
      else if (etat.fav) titre = 'Ce qui vous a parlé';
      else if (etat.cdc) { titre = 'Mes coups de cœur'; ic = '★'; }
      else if (profil && !filtreActif()) {
        titre = 'Votre balade'; phrase = profil.qui.libelle + ' · ' + profil.besoin.libelle;
        fermer = '<button type="button" class="h-puce" data-fermer-profil>Fermer <span aria-hidden="true">✕</span></button>';
      }
      else titre = 'Les réalisations retenues';
      if (vueOuverte()) fermer = '<a class="h-puce" href="' + esc(hash(avec({ porte: '', tout: false, fav: false, cdc: false })) || '#') + '">Fermer <span aria-hidden="true">✕</span></a>';
      ent.innerHTML = (ic ? '<span class="h-ep-ic" aria-hidden="true">' + esc(ic) + '</span>' : '') +
        '<div class="h-ep-texte"><h2 id="h-res-titre">' + esc(titre) + '</h2>' + (phrase ? '<p>' + txt(phrase) + '</p>' : '') + '</div>' + fermer;
    }

    function rendre() {
      var m = mots();
      portes(m);
      $$('#h-poles [data-pole]').forEach(function (b) { b.setAttribute('aria-pressed', String(etat.poles.indexOf(b.getAttribute('data-pole')) >= 0)); });
      $('#h-fav').setAttribute('aria-pressed', String(etat.fav));
      $('#h-cdc').hidden = !aDesCdc;
      $('#h-cdc').setAttribute('aria-pressed', String(etat.cdc));
      var tout = $('#h-tout');
      tout.setAttribute('href', hash(avec({ porte: '', tout: true, fav: false, cdc: false })));
      if (etat.tout) tout.setAttribute('aria-current', 'true'); else tout.removeAttribute('aria-current');
      $('#h-effacer').hidden = !filtreActif();

      var visible = vueOuverte() || filtreActif() || !!profil;
      res.hidden = !visible;
      if (!visible) { cartes.innerHTML = ''; return; }
      res.setAttribute('aria-labelledby', 'h-res-titre');
      entete();
      var liste = D.fiches.filter(function (f) { return garde(f, m, false); });
      if (profil) {
        /* la balade seule : les fiches proches ; ailleurs : les plus proches d'abord */
        if (!vueOuverte() && !filtreActif()) liste = liste.filter(function (f) { return NIV[f.id] > 0; });
        liste.sort(function (a, b) { return RANG[a.id] - RANG[b.id]; });
      }
      if (etat.porte && !profil) {
        var choisies = VITRINE[etat.porte] || [];
        liste = choisies.map(function (id) { return liste.filter(function (f) { return f.id === id; })[0]; }).filter(Boolean)
          .concat(liste.filter(function (f) { return choisies.indexOf(f.id) < 0; }));
      } else if (etat.cdc) liste.sort(function (a, b) { return CDC[a.id] - CDC[b.id]; });
      cartes.innerHTML = liste.map(carte).join('');
      var n = liste.length, filtres = [], sansCoeur = etat.fav && !F.favoris.liste().length;
      $('#h-rien').hidden = n > 0;
      $('#h-rien-dit').innerHTML = sansCoeur ?
        'Vous n’avez encore rien marqué. Le cœur <span aria-hidden="true">♥</span> d’une réalisation la garde ici, pour y revenir plus tard.' :
        'Aucune réalisation ne correspond à ces filtres.';
      $('#h-rien-effacer').textContent = sansCoeur ? 'Tout voir' : 'Effacer les filtres';
      if (etat.poles.length) filtres.push(etat.poles.map(function (id) { return F.pole(id).nom; }).join(' ou '));
      if (etat.q.trim()) filtres.push('« ' + etat.q.trim() + ' »');
      $('#h-compte').textContent = filtres.length && n ? pluriel(n, 'réalisation') + NB + '· ' + filtres.join(' · ') : '';
      majAudit();
    }

    function effacer() { etat.poles = []; etat.q = ''; if (champ) champ.value = ''; remplacer(); }

    /* --- écouteurs --- */
    $('#h-poles').addEventListener('click', function (e) {
      var b = e.target.closest('[data-pole]'); if (!b) return;
      var id = b.getAttribute('data-pole'), i = etat.poles.indexOf(id);
      if (i >= 0) etat.poles.splice(i, 1); else etat.poles.push(id);
      remplacer();
    });
    function vue(nom) {
      var oui = !etat[nom];
      etat.porte = ''; etat.tout = etat.fav = etat.cdc = false; etat[nom] = oui;
      remplacer();
    }
    $('#h-fav').addEventListener('click', function () { vue('fav'); });
    $('#h-cdc').addEventListener('click', function () { vue('cdc'); });
    $('#h-effacer').addEventListener('click', effacer);
    $('#h-rien-effacer').addEventListener('click', function () {
      if (!filtreActif() || (etat.fav && !F.favoris.liste().length)) { etat.porte = ''; etat.fav = etat.cdc = false; etat.tout = true; }
      effacer();
    });
    var minuterie = null;
    if (champ) {
      champ.addEventListener('input', function () {
        clearTimeout(minuterie);
        minuterie = setTimeout(function () { etat.q = champ.value; remplacer(); }, 120);
      });
      champ.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); etat.q = champ.value; remplacer(); defiler(true); }
      });
    }
    res.addEventListener('click', function (e) { if (e.target.closest('[data-fermer-profil]')) effacerProfil(); });
    cartes.addEventListener('click', function (e) {
      var b = e.target.closest('[data-coeur]'); if (!b) return;
      F.favoris.basculer(b.getAttribute('data-coeur'));
    });
    document.addEventListener('formation-favoris', function () {
      if (etat.fav) { rendre(); return; }
      $$('[data-coeur]', cartes).forEach(function (b) { b.setAttribute('aria-pressed', String(F.favoris.a(b.getAttribute('data-coeur')))); });
    });
    function defiler(force, sec) {
      if (res.hidden) return;
      var haut = res.getBoundingClientRect().top;
      if (force || haut > window.innerHeight * 0.55 || haut < 0) res.scrollIntoView({ block: 'start', behavior: calme || sec ? 'auto' : 'smooth' });
    }
    window.addEventListener('hashchange', function () { lire(); rendre(); if (vueOuverte()) defiler(false); });

    /* --- mode audit : compteurs et export des remarques --- */
    function majAudit() {
      var n = $('#h-nb-rem'); if (!n) return;
      var t = F.remarques.toutes();
      n.textContent = Object.keys(t).filter(function (k) { return t[k] && (t[k].texte || t[k].verdict); }).length;
      var lu = V.relues.nombre(), s = V.relues.suivante(''), a = $('#h-relues-suite');
      $('#h-relues-n').textContent = lu + ' sur ' + D.fiches.length + (lu > 1 ? ' relues' : ' relue');
      $('#h-relues-barre').value = lu;
      a.hidden = !s;
      if (s) { a.href = F.urlFiche(s.id); a.textContent = 'Continuer : n° ' + s.id + ' →'; }
    }
    function exporter() {
      var reste = D.fiches.filter(function (f) { return !V.relues.a(f.id); }).map(function (f) { return f.id; });
      return F.remarques.exporter() + '\n---\nRelues : ' + V.relues.nombre() + ' sur ' + D.fiches.length +
        (reste.length ? '. Pas encore : ' + reste.join(', ') : '') + '.\n';
    }
    function panneauAudit() {
      var hote = $('#h-audit');
      if (!hote || !F.audit) return;
      var total = D.fiches.length, valides = 0, prete = 0, construction = 0, sans = 0;
      D.fiches.forEach(function (f) {
        if ((f.audit || {}).statut === 'valide') valides++;
        V.liste(f).forEach(function (v) {
          var d = v.demo || {};
          if (d.type === 'aucune') sans++; else if (d.absente) construction++; else prete++;
        });
      });
      function pas(n, l, statut) {
        return '<span class="f-pastille' + (statut ? ' f-statut" data-statut="' + statut : '') + '"><b>' + n + '</b>' + NB + esc(l) + '</span>';
      }
      hote.innerHTML = '<aside class="f-audit-encart h-audit" aria-label="Audit du hub">' +
        '<h2>Audit</h2>' +
        '<p class="h-audit-ligne"><span class="h-etiquette">Statut</span>' + pas(total - valides, 'non validées', 'brouillon') + pas(valides, 'validées', 'valide') + '</p>' +
        '<p class="h-audit-ligne h-audit-relues"><span class="h-etiquette">Ma relecture</span><b id="h-relues-n"></b>' +
          '<progress id="h-relues-barre" max="' + total + '" value="0" aria-labelledby="h-relues-n"></progress><a class="h-puce" id="h-relues-suite" href="fiche.html"></a></p>' +
        '<p class="h-audit-ligne"><span class="h-etiquette">Démos</span>' + pas(prete, 'prêtes') + (construction ? pas(construction, 'en construction') : '') + pas(sans, 'onglets ou fiches sans démo') + '</p>' +
        '<p>Remarques écrites sur cet appareil' + NB + ': <b id="h-nb-rem">0</b>. Elles se saisissent en bas de chaque fiche.</p>' +
        '<div class="rangee"><button type="button" id="h-copier">Copier les remarques</button>' +
        '<button type="button" id="h-telecharger">Télécharger (.md)</button>' +
        '<span class="tresmuet" id="h-audit-etat" role="status"></span></div>' +
        '</aside>';
      majAudit();
      var etatAudit = $('#h-audit-etat');
      function dire(s) { etatAudit.textContent = s; }
      $('#h-copier').addEventListener('click', function () {
        var md = exporter();
        function repli() {
          var ta = document.createElement('textarea');
          ta.value = md; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
          document.body.removeChild(ta);
          dire(ok ? 'Copié. À recoller dans une conversation.' : 'Copie refusée par le navigateur : utilisez « Télécharger ».');
        }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(md).then(function () { dire('Copié. À recoller dans une conversation.'); }, repli);
        else repli();
      });
      $('#h-telecharger').addEventListener('click', function () {
        var md = exporter();
        var url = URL.createObjectURL(new Blob([md], { type: 'text/markdown;charset=utf-8' }));
        var a = document.createElement('a');
        var j = new Date();
        a.href = url;
        a.download = 'remarques-formation-' + j.getFullYear() + '-' + String(j.getMonth() + 1).padStart(2, '0') + '-' + String(j.getDate()).padStart(2, '0') + '.md';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        dire('Fichier enregistré.');
      });
    }

    panneauAudit();
    lire();
    rendre();
    /* retour d'une fiche vers son thème : les cartes tout de suite ; le bouton
       « précédent » du navigateur, lui, retrouve seul sa place */
    var nav0 = window.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
    if (vueOuverte() && !(nav0 && nav0.type === 'back_forward')) window.addEventListener('load', function () { defiler(false, true); });
  }

  if (document.body.getAttribute('data-page') === 'decouvrir') decouvrir();
})();
