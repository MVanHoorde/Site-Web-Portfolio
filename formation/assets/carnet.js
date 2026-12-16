/* ============================================================
 *  carnet.js — le carnet de relecture de Loïc (carnet.html)
 *
 *  Une note par fiche, plus quatre notes hors fiches (la séance, le
 *  quiz, l'essai en amphi, le reste), dictées ou écrites.
 *
 *  Dictée : la reconnaissance vocale du navigateur (Safari, Chrome,
 *  Edge) écrit le texte dans la note. La voix passe par le service du
 *  navigateur (Apple, Google ou Microsoft) ; aucun son n'est gardé.
 *  Sans elle, le micro du clavier fait le même travail.
 *
 *  Où vont les notes :
 *    1. sur l'appareil, à chaque mot (localStorage 'formation.carnet') :
 *       { "04": { t: "texte", maj: 1766000000000 }, … } ;
 *    2. dans la base du site, si Loïc est connecté au tableau de bord :
 *       ses propres messages de gestion (messages_gestion, bdd/schema/038),
 *       que lui et le gestionnaire (lui encore) sont seuls à lire.
 *       « ou » commence par MARQUE ; le texte porte « [[04|maj]] … ».
 *       Tout le carnet est réécrit à chaque envoi : les nouveaux morceaux
 *       d'abord, puis les anciens sont effacés. D'un appareil à l'autre,
 *       la note la plus récente l'emporte.
 *  🔴 Jamais de nom d'élève ici : la page le rappelle.
 * ============================================================ */
(function () {
  'use strict';
  var D = window.FORMATION_DONNEES, API = window.ProfAPI;
  var CLE = 'formation.carnet', MARQUE = 'Carnet séance IA', TAILLE = 1800;
  function $(s) { return document.querySelector(s); }

  /* l'ordre du hub : thème par thème */
  var items = [];
  D.portes.forEach(function (p) {
    D.fiches.forEach(function (f) {
      if (f.portes[0] === p.id) items.push({ id: f.id, court: f.id, theme: p.icone + ' ' + p.nom, titre: f.titre, exemple: f.exemple, url: 'fiche.html?f=' + f.id });
    });
  });
  [['SE', '▶️ Séance', 'La séance', 'Le déroulé, les écrans, les textes.', 'seance/index.html?base=0&salle=TEST&simu=200&repetition=1', 'Ouvrir la séance en essai'],
   ['QU', '🎵 Quiz', 'Le quiz Diapason', 'Les questions et les retours.', '../outils/quiz/?salle=SEANCE&seul=1', 'Jouer le quiz seul'],
   ['AM', '🏛️ Amphi', 'L’essai en amphi', 'Le son, la projection, le Wi-Fi, les tablettes.', '', ''],
   ['AU', '💬 Autre', 'Le reste', 'Une idée, un oubli, un mot pour Claude.', '', '']
  ].forEach(function (x) { items.push({ id: x[0], court: x[1], theme: 'Hors fiches', titre: x[2], exemple: x[3], lien: x[4], lienTexte: x[5] }); });
  function rang(id) { for (var i = 0; i < items.length; i++) if (items[i].id === id) return i; return 0; }

  /* ---------- les notes sur l'appareil ---------- */
  function lire() { try { var x = JSON.parse(localStorage.getItem(CLE)); return x && typeof x === 'object' ? x : {}; } catch (e) { return {}; } }
  var notes = lire();
  function garder() { try { localStorage.setItem(CLE, JSON.stringify(notes)); return true; } catch (e) { return false; } }
  function remplies() { return items.filter(function (x) { return notes[x.id] && notes[x.id].t.trim(); }); }

  /* ---------- l'écran ---------- */
  var ici = rang((location.hash || '').slice(1) || localStorage.getItem(CLE + '.ici') || items[0].id);
  var texte = $('#k-texte'), etat = $('#k-etat'), alerte = $('#k-alerte'), envoiDit = '';
  function dire(t) { if (t != null) envoiDit = t; etat.textContent = remplies().length + ' note' + (remplies().length > 1 ? 's' : '') + (envoiDit ? ' · ' + envoiDit : ''); }
  var pastilles = $('#k-pastilles');
  items.forEach(function (x, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = x.court; b.title = x.titre; b.setAttribute('aria-label', (/^\d/.test(x.id) ? 'Fiche ' + x.id + ', ' : '') + x.titre);
    b.addEventListener('click', function () { aller(i); });
    pastilles.appendChild(b);
  });
  function majPastilles() {
    [].forEach.call(pastilles.children, function (b, i) {
      var n = notes[items[i].id];
      b.classList.toggle('note', !!(n && n.t.trim()));
      if (i === ici) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
  }
  function aller(i) {
    arreterMicro();
    ici = (i + items.length) % items.length;
    var x = items[ici], cadre = $('#k-cadre'), sans = $('#k-sans'), ouvrir = $('#k-ouvrir');
    try { localStorage.setItem(CLE + '.ici', x.id); } catch (e) { /* rien */ }
    history.replaceState(null, '', '#' + x.id);
    $('#k-theme').textContent = x.theme + (x.url ? ' · fiche ' + x.id : '');
    $('#k-titre').textContent = x.titre; $('#k-exemple').textContent = x.exemple;
    $('.k-vue').classList.toggle('seule', !x.url); cadre.hidden = !x.url; sans.hidden = !!x.url; ouvrir.hidden = !x.url;
    if (x.url) { ouvrir.href = x.url; cadre.contentWindow.location.replace(x.url); }
    else {
      sans.textContent = '';
      if (x.lien) { var a = document.createElement('a'); a.href = x.lien; a.target = '_blank'; a.rel = 'noopener'; a.textContent = x.lienTexte + ' ↗'; sans.appendChild(a); }
      else sans.textContent = 'Rien à afficher : dictez simplement.';
    }
    texte.value = notes[x.id] ? notes[x.id].t : '';
    majPastilles(); dire();
    var b = pastilles.children[ici]; pastilles.scrollLeft = b.offsetLeft - pastilles.offsetLeft - 60;
  }
  function saisie() {
    var id = items[ici].id, t = texte.value;
    if ((notes[id] ? notes[id].t : '') === t) return;
    notes[id] = { t: t, maj: Date.now() };
    dire(garder() ? 'gardé ici' : 'pas enregistré : copiez vos notes');
    majPastilles(); bientot();
  }
  texte.addEventListener('input', saisie);
  $('#k-prec').addEventListener('click', function () { aller(ici - 1); });
  $('#k-suiv').addEventListener('click', function () { aller(ici + 1); });
  $('#k-copier').addEventListener('click', function () {
    var b = this, t = remplies().map(function (x) { return '## ' + x.id + ' · ' + x.titre + '\n' + notes[x.id].t.trim(); }).join('\n\n');
    function fini(m) { b.textContent = m; setTimeout(function () { b.textContent = 'Copier toutes mes notes'; }, 2500); }
    if (!t) { fini('Aucune note pour l’instant'); return; }
    navigator.clipboard.writeText(t).then(function () { fini('Copié ✓'); }, function () { fini('Copie refusée par le navigateur'); });
  });

  /* ---------- la dictée ---------- */
  var Reco = window.SpeechRecognition || window.webkitSpeechRecognition;
  var micro = $('#k-micro'), direct = $('#k-direct'), aide = $('#k-aide'), reco = null, parle = false, echecs = 0;
  /* la phrase va à la note où elle a été dite, même si l'on est déjà passé à la suivante */
  function ajouter(id, t) {
    t = t.trim(); if (!t) return;
    var v = (notes[id] ? notes[id].t : '').replace(/\s+$/, '');
    v += (v ? (/[.!?…]$/.test(v) ? ' ' : '. ') : '') + t.charAt(0).toUpperCase() + t.slice(1);
    notes[id] = { t: v, maj: Date.now() };
    if (items[ici].id === id) { texte.value = v; texte.scrollTop = texte.scrollHeight; }
    dire(garder() ? 'gardé ici' : 'pas enregistré : copiez vos notes');
    majPastilles(); bientot();
  }
  function boutonMicro() {
    micro.setAttribute('aria-pressed', String(parle));
    micro.textContent = parle ? '⏹ Arrêter' : '🎙️ Dicter';
  }
  /* Android : une phrase à la fois, puis on relance (en continu, Chrome y répète les mots) */
  var ANDROID = /Android/i.test(navigator.userAgent);
  function ecouter() {
    var r = new Reco(), provisoire = '', note = items[ici].id;
    reco = r; r.lang = 'fr-FR'; r.interimResults = true; r.continuous = !ANDROID;
    r.onresult = function (e) {
      var fini = '', attente = '';
      for (var i = e.resultIndex; i < e.results.length; i++) { if (e.results[i].isFinal) fini += e.results[i][0].transcript; else attente += e.results[i][0].transcript; }
      echecs = 0; provisoire = attente; direct.textContent = attente;
      if (fini) ajouter(note, fini);
    };
    r.onerror = function (e) {
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      echecs = 99;
      aide.textContent = e.error === 'not-allowed' || e.error === 'service-not-allowed'
        ? 'Le micro est refusé : autorisez-le pour ce site, ou touchez le micro de votre clavier.'
        : 'La dictée ne répond pas (' + e.error + '). Touchez le micro de votre clavier.';
    };
    r.onend = function () {
      if (provisoire) ajouter(note, provisoire);
      provisoire = ''; direct.textContent = '';
      if (reco !== r) return;
      if (parle && ++echecs < 12) setTimeout(function () { if (parle && reco === r) ecouter(); }, 150);
      else { parle = false; reco = null; boutonMicro(); }
    };
    try { r.start(); } catch (e) { parle = false; boutonMicro(); }
  }
  function arreterMicro() { if (!parle) return; parle = false; boutonMicro(); try { reco.stop(); } catch (e) { /* déjà arrêté */ } }
  if (Reco) {
    aide.textContent = 'Ne dites aucun nom d’élève.';
    micro.addEventListener('click', function () {
      if (parle) { arreterMicro(); return; }
      parle = true; echecs = 0; boutonMicro(); ecouter();
    });
  } else {
    micro.addEventListener('click', function () { texte.focus(); });
    micro.textContent = '⌨️ Écrire';
    aide.textContent = 'Ce navigateur ne sait pas dicter : touchez le micro de votre clavier. Ne dites aucun nom d’élève.';
  }

  /* ---------- l'envoi dans la base ---------- */
  var pret = false, enCours = false, encore = false, minuteur = null;
  function filtre() { return 'messages_gestion?auteur=eq.' + API.monId() + '&ou=like.' + encodeURIComponent(MARQUE) + '*'; }
  function morceaux() {
    var l = [], bloc = '';
    items.forEach(function (x) {
      var n = notes[x.id]; if (!n) return;
      var m = '[[' + x.id + '|' + n.maj + ']] ', reste = n.t.trim() || '(vide)';
      while (reste) {
        var place = TAILLE - m.length, bout = reste.slice(0, place); reste = reste.slice(place);
        if (bloc && bloc.length + m.length + bout.length + 1 > TAILLE) { l.push(bloc); bloc = ''; }
        bloc += (bloc ? '\n' : '') + m + bout;
      }
    });
    if (bloc) l.push(bloc);
    return l;
  }
  function comprendre(lignes) {
    var v = {};
    lignes.forEach(function (x) {
      x.message.split(/(?=\[\[(?:\d\d|[A-Z]{2})\|\d+\]\] )/).forEach(function (p) {
        var m = /^\[\[(\d\d|[A-Z]{2})\|(\d+)\]\] ([\s\S]*)$/.exec(p); if (!m) return;
        var t = m[3].replace(/\n$/, ''), maj = +m[2];
        if (v[m[1]] && v[m[1]].maj === maj) v[m[1]].t += t;
        else if (!v[m[1]] || v[m[1]].maj < maj) v[m[1]] = { t: t === '(vide)' ? '' : t, maj: maj };
      });
    });
    return v;
  }
  /* ce que la base sait de plus récent entre dans le carnet */
  function fondre(v) {
    var bouge = false, id = items[ici].id;
    Object.keys(v).forEach(function (k) { if (!notes[k] || notes[k].maj < v[k].maj) { notes[k] = v[k]; bouge = true; if (k === id) texte.value = v[k].t; } });
    if (bouge) { garder(); majPastilles(); }
  }
  function ordre(l) { return l.sort(function (a, b) { return a.ou < b.ou ? -1 : 1; }); }
  function envoyer() {
    if (!pret) return;
    if (enCours) { encore = true; return; }
    enCours = true; encore = false; dire('j’envoie…');
    var anciens;
    API.lire(filtre() + '&select=id,ou,message').then(function (l) {
      anciens = l || []; fondre(comprendre(ordre(anciens)));
      var m = morceaux(), serie = Date.now();
      if (!m.length) return null;
      if (m.length > 28) throw new Error('TROP_LONG');   // rien n'est effacé en base
      /* la base refuse plus de 30 messages par jour : ne rien écrire si rien ne change */
      if (m.join('\u0001') === anciens.map(function (x) { return x.message; }).join('\u0001')) return null;
      function ecrire() { return API.ecrire('messages_gestion', m.map(function (t, i) { return { ou: MARQUE + ' ' + serie + ' ' + ('0' + (i + 1)).slice(-2) + '/' + m.length, message: t }; })); }
      function effacer() { return anciens.length ? API.supprimer('messages_gestion?id=in.(' + anciens.map(function (x) { return x.id; }).join(',') + ')') : Promise.resolve(); }
      /* carnet très long : anciens et nouveaux ensemble passeraient le plafond ; l'appareil garde tout, on efface d'abord */
      return ecrire().then(effacer, function (e) { if (!/PLAFOND/.test(e.message)) throw e; return effacer().then(ecrire); })
        /* déjà lus : pas de pastille rouge dans l'onglet Gestion */
        .then(function () { return API.modifier(filtre() + '&lu_le=is.null', { lu_le: new Date().toISOString() }).catch(function () {}); });
    }).then(function () { dire('envoyé ✓'); }, function (e) {
      if (/SESSION_EXPIREE|JWT/.test(e.message)) { pret = false; nonConnecte(); }
      else dire(e.message === 'TROP_LONG' ? 'trop long pour l’envoi : copiez vos notes' : 'pas envoyé, gardé ici');
    }).then(function () { enCours = false; if (encore) bientot(); });
  }
  function bientot() { clearTimeout(minuteur); minuteur = setTimeout(envoyer, 3000); }
  function nonConnecte() {
    dire('gardé ici');
    alerte.hidden = false; alerte.textContent = 'Vos notes restent sur cet appareil. Pour que Claude les lise, ';
    var a = document.createElement('a'); a.href = '../prof/index.html'; a.textContent = 'connectez-vous au tableau de bord'; alerte.appendChild(a);
    alerte.appendChild(document.createTextNode(', puis revenez ici.'));
  }
  function connecter() {
    return API.reprendre().then(function (m) { if (!m) throw new Error('SESSION_EXPIREE'); pret = true; alerte.hidden = true; envoyer(); }, function (e) { throw e; }).catch(nonConnecte);
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { arreterMicro(); clearTimeout(minuteur); if (pret) envoyer(); } else if (pret) envoyer(); else connecter(); });
  window.addEventListener('online', bientot);

  $('#k-plus').open = window.innerWidth >= 900;
  aller(ici); connecter();
})();
