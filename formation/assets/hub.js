/* ============================================================
 *  hub.js — l'accueil (data-page="accueil") et le hub des dix
 *  portes (data-page="decouvrir") de la formation.
 *
 *  S'appuie sur window.Formation (formation.js), chargé avant, et dans
 *  le hub sur window.FormationVolets (volets.js : fiches à onglets,
 *  relecture de Loïc).
 *  Rien ne part sur le réseau : favoris et remarques restent sur
 *  l'appareil (formation.js s'en charge).
 *
 *  Hub : l'état vit dans l'adresse, pour qu'un lien ou le bouton
 *  « retour » rouvre la même vue :
 *    #porte=accompagner&pole=2nde,tle&q=quiz   (&tout=1, &fav=1, &cdc=1)
 *
 *  Balade (séance du 18/12) : ?profil=la2 dans l'adresse, ou le
 *  profil gardé dans l'onglet (donnees/profils.js), colore les
 *  fiches selon leur proximité ; sans profil, rien ne change.
 *  Coups de cœur (donnees/coups-de-coeur.js) : en doré partout.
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
  function nf(n) { return typeof n === 'number' ? n.toLocaleString('fr-FR') : String(n == null ? '' : n); }
  function pluriel(n, mot) { return n + NB + mot + (n > 1 ? 's' : ''); }
  function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function couper(s, n) {
    s = String(s || '');
    if (s.length <= n) return s;
    var c = s.slice(0, n), i = c.lastIndexOf(' ');
    return (i > n * 0.6 ? c.slice(0, i) : c).replace(/[\s,;:.]+$/, '') + '…';
  }
  var calme = (function () { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();

  /* Liens vers des pages pas encore écrites (coulisses, avenir) : le href
     est posé ici. Voir le commentaire en tête de index.html. */
  $$('[data-href]').forEach(function (a) { a.setAttribute('href', a.getAttribute('data-href')); });


  /* ======================= ACCUEIL ======================= */
  function dateLongue(s) {
    var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s || '');
    if (!m) return '';
    return new Date(+m[3], +m[2] - 1, +m[1]).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  var MOIS = { 'juin': 'Juin', 'juil.': 'Juillet', 'août': 'Août', 'sept.': 'Septembre', 'oct.': 'Octobre', 'nov.': 'Novembre', 'déc.': 'Décembre' };
  function accueil() {
    var c = (D.cadre && D.cadre.chiffres) || {};
    var date = dateLongue(D.date_formation);
    $$('[data-f-date]').forEach(function (e) { if (date) e.textContent = date; });
    $$('[data-f-nb-fiches]').forEach(function (e) { e.textContent = D.total || D.fiches.length; });

    /* les pôles, avec le nombre de réalisations de chacun */
    var hp = $('#h-poles');
    if (hp) hp.innerHTML = D.poles.map(function (p) {
      var n = D.fiches.filter(function (f) { return (f.poles || []).indexOf(p.id) >= 0; }).length;
      return '<a class="h-puce" href="decouvrir.html#pole=' + encodeURIComponent(p.id) + '">' + esc(p.nom) +
        ' <span class="h-n">' + n + '</span></a>';
    }).join('');

    /* les chiffres : seulement ceux qui existent dans cadre.json */
    var tuiles = [
      { v: c.heures_tracables, avant: 'au moins', apres: NB + 'h', l: 'de travail traçables' + (c.periode ? ' (' + c.periode + ')' : '') },
      { v: c.comptes_eleves_site, l: 'comptes élèves sur le site du cours' + (c.classes_et_groupes ? ', dans ' + c.classes_et_groupes + ' classes et groupes' : '') },
      { v: c.reponses_ecrites, l: 'réponses écrites par des élèves sur le site' },
      { v: c.retours_enseignant, l: 'retours écrits par des enseignants sur ces réponses' },
      { v: c.enseignants_avec_compte, l: 'enseignants ont un compte sur le site' + (c.collegues_utilisateurs ? ' ; ' + c.collegues_utilisateurs + ' collègues s’en servent' : '') },
      { v: c.signalements, l: 'erreurs signalées par des élèves avec le bouton 🐞, depuis octobre' }
    ].filter(function (t) { return t.v != null && t.v !== ''; });
    var hc = $('#h-chiffres');
    if (hc) hc.innerHTML = tuiles.map(function (t) {
      return '<div class="f-chiffre">' + (t.avant ? '<small>' + esc(t.avant) + '</small>' : '') +
        '<b>' + esc(nf(t.v)) + (t.apres || '') + '</b><span>' + txt(t.l) + '</span></div>';
    }).join('');

    var dec = (c.heures_par_mois || []).filter(function (m) { return m.note; })[0];
    var hs = $('#h-source');
    if (hs) hs.innerHTML = (c.source ? 'D’où viennent ces chiffres' + NB + ': ' + txt(c.source) : '') +
      (dec ? ' ' + esc(MOIS[dec.mois] || dec.mois) + ' est ' + txt(dec.note) + '.' : '');

    /* « Du temps » : la phrase se construit sur les vrais chiffres */
    var ht = $('#h-temps-phrase');
    if (ht && c.heures_tracables) {
      var p = 'Au moins ' + nf(c.heures_tracables) + NB + 'heures traçables en six mois' +
        (c.jours_travailles ? ', réparties sur ' + nf(c.jours_travailles) + NB + 'jours' : '') + '.';
      if (c.part_week_end != null || c.part_apres_21h != null) {
        p += ' Une bonne part tombe en dehors des heures de cours' + NB + ':' +
          (c.part_week_end != null ? ' ' + c.part_week_end + NB + '% le week-end' : '') +
          (c.part_week_end != null && c.part_apres_21h != null ? ',' : '') +
          (c.part_apres_21h != null ? ' ' + c.part_apres_21h + NB + '% après 21' + NB + 'h' : '') + '.';
      }
      ht.textContent = p;
    }
  }

  /* ======================= HUB ======================= */
  function decouvrir() {
    var V = window.FormationVolets;
    if (!V) return;
    var TYPES = {
      scinde: { ic: '◧', nom: 'Démo côte à côte' },
      bascule: { ic: '⇄', nom: 'Démo à plusieurs vues, une à la fois' },
      seule: { ic: '▢', nom: 'Démo à une seule vue' },
      aucune: { ic: '✎', nom: 'Sans démo : des extraits ou mon retour' }
    };
    var etat = { porte: '', poles: [], q: '', tout: false, fav: false, cdc: false };

    /* --- coups de cœur et profil de balade (fichiers facultatifs) --- */
    var CDC = {};
    (window.FORMATION_COUPS_DE_COEUR || []).forEach(function (c) { if (c && c.id && F.fiche(String(c.id))) CDC[String(c.id)] = c; });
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
    var NOMS_NIV = { 3: 'Pour vous', 2: 'Proche', 1: 'Un peu' };
    var index = {};
    D.fiches.forEach(function (f) {
      index[f.id] = norm([f.id, f.titre, f.exemple, f.accroche].concat(V.liste(f).map(function (v) {
        return [v.id, v.onglet, v.titre, v.accroche, v.enBref].join(' ');
      })).join(' '));
    });

    /* dans une porte : trois réalisations d'abord (donnees/a-voir-dabord.js,
       ou les plus proches du profil), les autres repliées */
    var VITRINE = window.FORMATION_A_VOIR_DABORD || {}, NB_DABORD = 3, deplie = {};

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
    function filtreActif() { return !!(etat.poles.length || etat.q.trim() || etat.fav || etat.cdc); }
    function garde(f, m, sansPorte) {
      if (!sansPorte && etat.porte && F.maison(f) !== etat.porte) return false;
      if (etat.poles.length && !etat.poles.some(function (p) { return (f.poles || []).indexOf(p) >= 0; })) return false;
      if (etat.fav && !F.favoris.a(f.id)) return false;
      if (etat.cdc && !CDC[f.id]) return false;
      for (var i = 0; i < m.length; i++) if (index[f.id].indexOf(m[i]) < 0) return false;
      return true;
    }

    /* --- les puces de pôles, posées une fois --- */
    $('#h-poles').innerHTML = D.poles.map(function (p) {
      return '<button type="button" class="h-puce" data-pole="' + esc(p.id) + '" aria-pressed="false">' + esc(p.nom) + '</button>';
    }).join('');

    function portes(m) {
      var actif = filtreActif();
      nav.classList.toggle('compact', !!(etat.porte || etat.tout || actif));
      nav.innerHTML = D.portes.map(function (p) {
        var toutes = F.fichesDe(p.id);
        var n = toutes.filter(function (f) { return garde(f, m, true); }).length;
        var ouverte = etat.porte === p.id;
        var href = hash(avec({ porte: ouverte ? '' : p.id, tout: false })) || '#';
        var compte = window.FORMATION_RELECTURE && !toutes.length ? '🚧 en travaux' : actif ? n + ' sur ' + toutes.length : pluriel(toutes.length, 'réalisation');
        return '<a class="h-porte' + (ouverte ? ' ouverte' : '') + (n ? '' : ' vide') + '" href="' + esc(href) + '"' +
          ' style="--c: var(--p-' + esc(p.id) + ')"' + (ouverte ? ' aria-current="true"' : '') + '>' +
          '<span class="h-porte-ic" aria-hidden="true">' + esc(p.icone) + '</span>' +
          '<span class="h-porte-nom">' + esc(p.nom) + '</span>' +
          '<span class="h-porte-phrase">' + txt(p.phrase) + '</span>' +
          '<span class="h-porte-n">' + compte + '</span></a>';
      }).join('');
    }

    function ligneAudit(f) {
      var lue = V.relues.a(f.id);
      var r = F.remarques.lire(f.id), m = V.manquants(f);
      return '<p class="h-carte-audit"><span class="f-pastille f-statut" data-statut="' + (lue ? 'valide' : 'brouillon') + '">' +
        (lue ? '✔ relue par Loïc' : '○ pas encore relue') + '</span>' +
        (r.texte || r.verdict ? ' <span class="f-pastille" title="Remarque écrite sur cet appareil">💬 ' + esc(r.verdict || 'remarque') + '</span>' : '') +
        (m.length ? ' <span class="tresmuet">vide' + NB + ': ' + esc(m.join(' · ')) + '</span>' : '') + '</p>';
    }

    function carte(f) {
      var d = f.demo || {}, ty = TYPES[d.type] || TYPES.seule, l = f.volets || [];
      /* fiche à onglets : combien de démos, plutôt que leur forme */
      var nd = l.filter(function (v) { return v.demo.type !== 'aucune' && !v.demo.absente; }).length;
      var p0 = (f.portes || [])[0] || 'coulisses';
      var accroche = f.accroche || (f.enBref ? couper(f.enBref, 170) : '');
      var fav = F.favoris.a(f.id);
      var niv = profil ? (NIV[f.id] || 0) : 0, cdc = CDC[f.id];
      var cl = 'h-carte' + (niv ? ' h-proche h-proche-' + niv : '') + (cdc ? ' h-cdc' : '');
      return '<li class="' + cl + '" style="--c: var(--p-' + esc(p0) + ')">' +
        (cdc || niv === 3 ? '<p class="h-marques">' +
          (niv === 3 ? '<span class="h-pour-vous">Pour vous</span>' : '') +
          (cdc ? '<span class="h-mention-cdc"><span aria-hidden="true">★</span> Coup de cœur</span>' : '') + '</p>' : '') +
        '<div class="h-carte-haut">' +
          '<span class="h-num">n°' + NB + esc(f.id) + '</span>' +
          (nd > 1 ? '<span class="h-type h-type-n">▶ ' + pluriel(nd, 'démo') + '</span>' :
            '<span class="h-type" title="' + esc(ty.nom) + '"><span aria-hidden="true">' + ty.ic + '</span><span class="f-cache">' + esc(ty.nom) + '</span></span>') +
          (d.absente ? '<span class="h-construction">en construction</span>' : '') +
          '<button type="button" class="h-coeur" data-coeur="' + esc(f.id) + '" aria-pressed="' + fav + '" title="Ça me parle">' +
            '<span aria-hidden="true">♥</span><span class="f-cache">Ça me parle' + NB + ': n°' + NB + esc(f.id) + '</span></button>' +
        '</div>' +
        '<h3 class="h-carte-titre"><a href="' + esc(F.urlFiche(f.id)) + '">' + txt(f.titre) + '</a></h3>' +
        (f.exemple ? '<p class="h-exemple">' + txt(f.exemple) + '</p>' : '') +
        (accroche ? '<p class="h-accroche">' + txt(accroche) + '</p>' : '') +
        (l.length ? '<p class="h-carte-onglets">' + l.map(function (v) { return '<span>' + txt(v.onglet) + '</span>'; }).join(' ') + '</p>' : '') +
        (cdc && cdc.pourquoi ? '<p class="h-cdc-pourquoi">' + txt(cdc.pourquoi) + '</p>' : '') +
        (niv && niv < 3 ? '<span class="f-cache">' + esc(NOMS_NIV[niv]) + ' de votre profil</span>' : '') +
        (F.audit && vide(f.accroche) ? '<p><span class="f-a-rediger">accroche à rédiger</span></p>' : '') +
        '<p class="h-carte-poles">' + (f.poles || []).map(function (id) {
          var p = F.pole(id);
          return '<span class="f-pastille">' + esc(p ? p.nom : id) + '</span>';
        }).join(' ') + '</p>' +
        (F.audit ? ligneAudit(f) : '') +
        '</li>';
    }

    function entete() {
      var ent = $('#h-entete-porte'), titre, phrase = '', ic = '', fermer = '';
      ent.style.removeProperty('--c');
      if (etat.porte) {
        var p = F.porte(etat.porte);
        ic = p.icone; titre = p.nom; phrase = p.phrase;
        fermer = '<a class="h-puce" href="' + esc(hash(avec({ porte: '' })) || '#') + '">Fermer <span aria-hidden="true">✕</span></a>';
        ent.style.setProperty('--c', 'var(--p-' + p.id + ')');
      } else if (etat.tout) titre = 'Toutes les réalisations';
      else if (etat.fav && !etat.poles.length && !etat.q && !etat.cdc) titre = 'Ce qui vous a parlé';
      else if (etat.cdc && !etat.poles.length && !etat.q && !etat.fav) { titre = 'Mes coups de cœur'; ic = '★'; }
      else if (profil && !filtreActif()) titre = 'Votre balade';
      else titre = 'Les réalisations retenues';
      ent.innerHTML = (ic ? '<span class="h-ep-ic" aria-hidden="true">' + esc(ic) + '</span>' : '') +
        '<div class="h-ep-texte"><h2 id="h-res-titre">' + esc(titre) + '</h2>' + (phrase ? '<p>' + txt(phrase) + '</p>' : '') + '</div>' + fermer;
    }

    function rendre() {
      var m = mots();
      portes(m);
      $$('#h-poles [data-pole]').forEach(function (b) { b.setAttribute('aria-pressed', String(etat.poles.indexOf(b.getAttribute('data-pole')) >= 0)); });
      $('#h-fav').setAttribute('aria-pressed', String(etat.fav));
      var bc = $('#h-cdc');
      if (bc) { bc.hidden = !aDesCdc; bc.setAttribute('aria-pressed', String(etat.cdc)); }
      bandeauProfil();
      var tout = $('#h-tout');
      tout.setAttribute('href', hash(avec({ porte: '', tout: true })));
      if (etat.tout) tout.setAttribute('aria-current', 'true'); else tout.removeAttribute('aria-current');
      $('#h-effacer').hidden = !filtreActif();

      var visible = !!(etat.porte || etat.tout || filtreActif() || profil);
      res.hidden = !visible;
      if (!visible) { cartes.innerHTML = ''; return; }
      res.setAttribute('aria-labelledby', 'h-res-titre');
      entete();
      var liste = D.fiches.filter(function (f) { return garde(f, m, false); });
      if (profil) {
        /* la balade seule : les fiches proches ; ailleurs : les plus proches d'abord */
        if (!etat.porte && !etat.tout && !filtreActif()) liste = liste.filter(function (f) { return NIV[f.id] > 0; });
        liste.sort(function (a, b) { return RANG[a.id] - RANG[b.id]; });
      }
      var pliable = !!etat.porte && !filtreActif() && liste.length > NB_DABORD + 1;
      if (pliable && !profil) {
        var choisies = VITRINE[etat.porte] || [];
        liste = choisies.map(function (id) { return liste.filter(function (f) { return f.id === id; })[0]; }).filter(Boolean)
          .concat(liste.filter(function (f) { return choisies.indexOf(f.id) < 0; }));
      }
      var plie = pliable && !deplie[etat.porte], bs = $('#h-suite');
      cartes.innerHTML = (plie ? liste.slice(0, NB_DABORD) : liste).map(carte).join('');
      if (bs) {
        bs.hidden = !plie;
        bs.textContent = 'Voir les ' + (liste.length - NB_DABORD) + ' autres';
      }
      $('#h-rien').hidden = liste.length > 0;
      var n = liste.length, filtres = [];
      if (etat.poles.length) filtres.push(etat.poles.map(function (id) { return F.pole(id).nom; }).join(' ou '));
      if (etat.q.trim()) filtres.push('« ' + etat.q.trim() + ' »');
      if (etat.fav) filtres.push('favoris');
      if (etat.cdc) filtres.push('coups de cœur');
      $('#h-compte').textContent = (plie ? (profil ? 'Les 3 plus proches de vous' : 'À voir d’abord') + ' · ' + NB_DABORD + ' sur ' + n : n ? pluriel(n, 'réalisation') : 'Aucune réalisation') + (filtres.length ? NB + '· ' + filtres.join(' · ') : '');
      majAudit();
    }

    /* le bandeau du profil : qui, la légende des trois intensités, effacer */
    function bandeauProfil() {
      var h = $('#h-profil'); if (!h) return;
      h.hidden = !profil;
      if (!profil) { h.innerHTML = ''; h.removeAttribute('data-code'); return; }
      if (h.getAttribute('data-code') === profil.code) return;
      h.setAttribute('data-code', profil.code);
      h.innerHTML = '<div class="h-profil-texte"><p class="h-etiquette">Votre balade</p>' +
        '<p class="h-profil-qui"><span aria-hidden="true">' + esc(profil.qui.icone) + '</span> ' + esc(profil.qui.libelle) +
        ' <span class="h-profil-sep" aria-hidden="true">·</span> <span aria-hidden="true">' + esc(profil.besoin.icone) + '</span> ' + esc(profil.besoin.libelle) + '</p></div>' +
        '<ul class="h-profil-legende" aria-label="Légende des couleurs">' +
          '<li><span class="h-pastille-niv h-niv-3" aria-hidden="true"></span>Pour vous</li>' +
          '<li><span class="h-pastille-niv h-niv-2" aria-hidden="true"></span>Proche</li>' +
          '<li><span class="h-pastille-niv h-niv-1" aria-hidden="true"></span>Un peu</li>' +
          (aDesCdc ? '<li><span class="h-pastille-niv h-niv-cdc" aria-hidden="true">★</span>Coup de cœur</li>' : '') +
        '</ul>' +
        '<button type="button" class="h-puce h-effacer" id="h-profil-effacer">Effacer mon profil <span aria-hidden="true">✕</span></button>';
      $('#h-profil-effacer').addEventListener('click', effacerProfil);
    }

    function effacer() { etat.poles = []; etat.q = ''; etat.fav = false; etat.cdc = false; if (champ) champ.value = ''; remplacer(); }

    /* --- écouteurs --- */
    $('#h-poles').addEventListener('click', function (e) {
      var b = e.target.closest('[data-pole]'); if (!b) return;
      var id = b.getAttribute('data-pole'), i = etat.poles.indexOf(id);
      if (i >= 0) etat.poles.splice(i, 1); else etat.poles.push(id);
      remplacer();
    });
    $('#h-fav').addEventListener('click', function () { etat.fav = !etat.fav; remplacer(); });
    if ($('#h-cdc')) $('#h-cdc').addEventListener('click', function () { etat.cdc = !etat.cdc; remplacer(); });
    if ($('#h-suite')) $('#h-suite').addEventListener('click', function () {
      deplie[etat.porte] = true; rendre();
      var l = cartes.children[NB_DABORD], a = l && l.querySelector('a'); if (a) a.focus();
    });
    $('#h-effacer').addEventListener('click', effacer);
    $('#h-rien-effacer').addEventListener('click', function () {
      if (filtreActif()) effacer(); else { etat.porte = ''; etat.tout = true; remplacer(); }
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
    cartes.addEventListener('click', function (e) {
      var b = e.target.closest('[data-coeur]'); if (!b) return;
      F.favoris.basculer(b.getAttribute('data-coeur'));
    });
    document.addEventListener('formation-favoris', function () {
      if (etat.fav) { rendre(); return; }
      $$('[data-coeur]', cartes).forEach(function (b) { b.setAttribute('aria-pressed', String(F.favoris.a(b.getAttribute('data-coeur')))); });
    });
    function defiler(force) {
      if (res.hidden) return;
      var haut = res.getBoundingClientRect().top;
      if (force || haut > window.innerHeight * 0.55 || haut < 0) res.scrollIntoView({ block: 'start', behavior: calme ? 'auto' : 'smooth' });
    }
    window.addEventListener('hashchange', function () { lire(); rendre(); if (etat.porte || etat.tout) defiler(false); });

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
  }

  /* les décomptes écrits dans les pages, recalculés d'après les fiches :
     [data-f-nb-demos] fiches avec au moins une démo, [data-f-nb-sans-demo] fiches sans aucune */
  function decomptes() {
    var demos = 0, sans = 0;
    D.fiches.forEach(function (f) {
      var d = f.demo || {};
      if (d.type === 'aucune') sans++;
      else if (!d.absente) demos++;
    });
    $$('[data-f-nb-demos]').forEach(function (e) { e.textContent = demos; });
    $$('[data-f-nb-sans-demo]').forEach(function (e) { e.textContent = sans; });
  }

  /* en dernier : MOIS et les autres var ci-dessus sont alors posées */
  var page = document.body.getAttribute('data-page');
  decomptes();
  if (page === 'accueil') accueil();
  if (page === 'decouvrir') decouvrir();
})();
