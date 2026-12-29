/* ============================================================
 *  depots.js — les messages des collègues, lus par Loïc (depots.html)
 *
 *  Lecture : seance_idees_lire (bdd/schema/063), avec la session du tableau
 *  de bord ; la base refuse toute autre personne que le gestionnaire.
 *  Effacer : la table seance_idees, une ligne à la fois (salle + envoi), sous
 *  la règle seance_idees_effacer de 063. C'est la promesse faite sous le
 *  formulaire : « je l'efface si vous me le demandez ».
 *  La copie pour Claude : seulement les messages du nouveau dépôt, dont la
 *  mention l'annonce (« peut passer par une IA »), et sans les noms. Les
 *  idées de la séance et les mots sur les fiches promettaient « je suis le
 *  seul à lire » : ils n'y entrent jamais.
 *  Les noms ne sortent que dans le fichier exporté. Sur l'appareil
 *  (localStorage) : 'formation.depots' { vu: <dernière lecture>,
 *  faits: { 'salle|envoi': <date du message traité> } } ; un message modifié
 *  depuis redevient « à traiter ».
 *  🔴 Un message est un texte reçu : il s'affiche, il ne s'interprète pas.
 * ============================================================ */
(function () {
  'use strict';
  var API = window.ProfAPI, D = window.FORMATION_DEPOT, CLE = 'formation.depots';
  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function garde() { try { var x = JSON.parse(localStorage.getItem(CLE)); return x && typeof x === 'object' ? x : {}; } catch (e) { return {}; } }
  function garder() { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* refusé */ } }
  var etat = garde(), avant = +etat.vu || 0, messages = [], filtre = 'afaire';
  etat.faits = etat.faits || {};

  function fait(m) { return (+etat.faits[m.cle] || 0) >= m.t; }
  function mot(x) { return typeof x === 'string' ? x.trim() : ''; }     // l'envoi est ouvert à tous : on ne garde que du texte
  /* celles dont le formulaire annonce que Claude peut lire le message */
  var NOUVELLES = D.sortes.concat([{ id: 'bug', icone: '🐞', nom: 'Un bug' }, { id: 'ameliorer', icone: '✨', nom: 'À améliorer' }]);     // coin.js
  var SORTES = NOUVELLES.concat([
    { id: 'fiche', icone: '✍️', nom: 'Sur une fiche' },
    { id: 'seance', icone: '🎓', nom: 'Séance du 18/12' },
    { id: 'autre', icone: '✉️', nom: 'Autre' }
  ]);
  function sorteDe(r, v) {
    if (NOUVELLES.some(function (s) { return s.id === v.sorte; })) return v.sorte;
    if (/^✍️ Fiche /.test(mot([].concat(v.idees || [])[0]))) return 'fiche';
    return r.salle === 'HUB' ? 'autre' : 'seance';
  }
  function lire(l) {
    return (Array.isArray(l) ? l : []).map(function (r) {
      var v = r && r.contenu && r.contenu.fiche;
      if (!v || typeof v !== 'object') return null;
      var idees = (Array.isArray(v.idees) ? v.idees : []).map(mot).filter(Boolean);
      return { cle: r.salle + '|' + r.p, salle: r.salle, p: r.p, t: +r.t || 0, sorte: sorteDe(r, v), idees: idees,
        qui: [mot(v.prenom), mot(v.nom)].filter(Boolean).join(' '), prenom: mot(v.prenom), nom: mot(v.nom), equipe: mot(v.equipe) };
    }).filter(function (m) { return m && m.idees.length; }).sort(function (a, b) { return b.t - a.t; });
  }

  function montres() {
    return messages.filter(function (m) {
      return filtre === 'tous' ? true : filtre === 'afaire' ? !fait(m) : m.sorte === filtre;
    });
  }
  function pluriel(n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); }
  function rendre() {
    var nouveaux = messages.filter(function (m) { return m.t > avant; }).length, reste = messages.filter(function (m) { return !fait(m); }).length;
    $('#d-etat').textContent = !messages.length ? 'Aucun message pour l’instant.' :
      pluriel(messages.length, 'message') + (nouveaux ? ', dont ' + pluriel(nouveaux, 'nouveau').replace('nouveaus', 'nouveaux') : '') + '. ' + (reste ? 'Il en reste ' + reste + ' à traiter.' : 'Tout est traité.');
    var boutons = [{ id: 'afaire', icone: '📥', nom: 'À traiter', n: reste }, { id: 'tous', icone: '🗂️', nom: 'Tous', n: messages.length }]
      .concat(SORTES.map(function (s) { return { id: s.id, icone: s.icone, nom: s.nom, n: messages.filter(function (m) { return m.sorte === s.id; }).length }; }))
      .filter(function (b, i) { return i < 2 || b.n; });
    if (!boutons.some(function (b) { return b.id === filtre; })) filtre = 'afaire';     // le dernier message de cette sorte vient d'être effacé
    $('#d-filtres').innerHTML = !messages.length ? '' : boutons.map(function (b) {
      return '<button type="button" data-filtre="' + b.id + '" aria-pressed="' + (filtre === b.id) + '"><span aria-hidden="true">' + b.icone + '</span> ' + esc(b.nom) + ' <b>' + b.n + '</b></button>';
    }).join('');
    $('#d-actions').hidden = !messages.length;
    $('#d-liste').innerHTML = montres().map(function (m) {
      var s = SORTES.filter(function (x) { return x.id === m.sorte; })[0];
      return '<li data-cle="' + esc(m.cle) + '"' + (fait(m) ? ' class="fait"' : '') + '>' +
        '<p class="d-tete"><span aria-hidden="true">' + s.icone + '</span> ' + esc(s.nom) + (m.t > avant ? ' <mark>nouveau</mark>' : '') + '<time>' + esc(new Date(m.t).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long' })) + '</time></p>' +
        m.idees.map(function (x) { return '<p class="d-texte">' + esc(x) + '</p>'; }).join('') +
        '<p class="d-qui">' + (m.qui ? '<b>' + esc(m.qui) + '</b>' : 'Sans nom') + (m.equipe ? ' · ' + esc(m.equipe) : '') + '</p>' +
        '<p class="d-boutons"><button type="button" data-fait aria-pressed="' + fait(m) + '">' + (fait(m) ? '✓ Fait' : 'Marquer fait') + '</button>' +
        '<button type="button" data-effacer>Effacer</button></p></li>';
    }).join('');
  }

  $('#d-filtres').addEventListener('click', function (e) {
    var b = e.target.closest('[data-filtre]'); if (!b) return;
    filtre = b.getAttribute('data-filtre'); rendre();
    $('[data-filtre="' + filtre + '"]').focus();
  });
  $('#d-liste').addEventListener('click', function (e) {
    var li = e.target.closest('li[data-cle]'); if (!li) return;
    var m = messages.filter(function (x) { return x.cle === li.getAttribute('data-cle'); })[0]; if (!m) return;
    if (e.target.closest('[data-fait]')) {
      if (fait(m)) delete etat.faits[m.cle]; else etat.faits[m.cle] = m.t;
      garder(); rendre();
    } else if (e.target.closest('[data-effacer]')) {
      if (!confirm('Effacer pour toujours le message ' + (m.qui ? 'de ' + m.qui : 'sans nom') + ' ?\n\nLa base n’en garde aucune copie.')) return;
      e.target.disabled = true;
      API.supprimer('seance_idees?salle=eq.' + encodeURIComponent(m.salle) + '&participant=eq.' + encodeURIComponent(m.p)).then(function () {
        messages = messages.filter(function (x) { return x !== m; }); delete etat.faits[m.cle]; garder(); rendre();
        return charger().catch(rate);
      }, function (x) { rendre(); rate(x, 'Le message n’a pas été effacé.'); });
    }
  });

  /* ---------- sortir les messages ---------- */
  function dater() { var j = new Date(); return j.getFullYear() + '-' + ('0' + (j.getMonth() + 1)).slice(-2) + '-' + ('0' + j.getDate()).slice(-2); }
  $('#d-csv').addEventListener('click', function () {
    function cell(x) { var s = String(x == null ? '' : x).replace(/\r?\n/g, ' '); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }
    var lignes = [['date', 'sorte', 'message', 'prénom', 'nom', 'équipe', 'salle', 'fait']].concat(messages.map(function (m) {
      return [new Date(m.t).toLocaleString('fr-FR'), SORTES.filter(function (x) { return x.id === m.sorte; })[0].nom, m.idees.join(' | '), m.prenom, m.nom, m.equipe, m.salle, fait(m) ? 'oui' : ''];
    }));
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + lignes.map(function (l) { return l.map(cell).join(';'); }).join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' }));
    a.download = 'messages-collegues-' + dater() + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  });
  $('#d-copier').addEventListener('click', function () {
    var b = this, nom = 'Copier sans les noms, pour Claude';
    /* sans accents ni majuscules, et une adresse mail en dit autant qu'un nom */
    function plat(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
    function masquer(x, n) {
      var p = plat(n), r = '', i = 0;
      if (p.length < 3 || plat(x).length !== x.length) return n.length < 3 ? x : x.split(n).join('…');
      while (i < x.length) { if (plat(x).substr(i, p.length) === p) { r += '…'; i += p.length; } else r += x.charAt(i++); }
      return r;
    }
    var permis = montres().filter(function (m) { return NOUVELLES.some(function (s) { return s.id === m.sorte; }); });
    if (!permis.length) { dire('Rien à copier : ces messages étaient pour toi seul'); return; }
    var txt = permis.map(function (m) {
      var x = m.idees.join('\n').normalize('NFC').replace(/\S+@\S+/g, '…');
      /* le nom de l'auteur, s'il l'a aussi écrit dans son message */
      [m.prenom, m.nom].forEach(function (n) { if (n) x = masquer(x, n.normalize('NFC')); });
      return '- (' + new Date(m.t).toLocaleDateString('fr-FR') + ') ' + x;
    }).join('\n');
    function dire(m) { b.textContent = m; setTimeout(function () { b.textContent = nom; }, 3500); }
    navigator.clipboard.writeText(txt).then(function () { dire('Copié ✓ Relis : un message peut citer quelqu’un'); }, function () { dire('Copie refusée par le navigateur'); });
  });

  /* ---------- la base ---------- */
  function rate(e, phrase) {
    var m = e && e.message || '', el = $('#d-etat');
    if (/AUCUNE_SESSION|SESSION_EXPIREE|JWT/.test(m)) {
      messages = []; rendre();
      el.innerHTML = 'Cet appareil n’est pas connecté. <a href="../prof/index.html">Me connecter au tableau de bord</a>, puis revenir ici.';
    } else if (/PAS_GESTIONNAIRE/.test(m)) el.textContent = 'Ces messages ne sont lisibles que par Loïc.';
    else el.textContent = (phrase || 'Les messages n’arrivent pas.') + ' Recharge la page dans un moment.';
  }
  function charger() {
    return API.appeler('seance_idees_lire', { p_code: null }).then(function (l) {
      messages = lire(l); rendre();
      etat.vu = messages.reduce(function (x, m) { return Math.max(x, m.t); }, +etat.vu || 0); garder();
    });
  }
  API.reprendre().then(function (moi) { if (!moi) throw new Error('SESSION_EXPIREE'); return charger(); }).catch(rate);
})();
