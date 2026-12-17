/* ============================================================
 *  demo.js — le cadre commun des démos de la formation
 *
 *  Une démo est une page autonome, dans formation/demos/<id>-<slug>/,
 *  qui montre un bout de vrai code avec des données fictives. Elle
 *  déclare sur <html> :
 *    data-demo="33-signalements"   son identifiant (= nom du dossier)
 *    data-vues="eleve,prof"        ses vues, la première par défaut
 *    data-fichiers="eleve:eleve.html"   (facultatif) vue servie par un autre fichier
 *  et se charge avec ?vue=<vue>. La fiche (formation/fiche.html) l'ouvre
 *  dans un cadre, seule ou côte à côte (prof à gauche, élève à droite).
 *
 *  État partagé entre les vues : sessionStorage (commun aux cadres d'un
 *  même onglet) + BroadcastChannel (mise à jour en direct). Rien ne part
 *  sur le réseau, rien ne survit à la fermeture de l'onglet.
 *
 *    Demo.lire(cle, defaut)      lit une valeur (copie)
 *    Demo.ecrire(cle, valeur)    écrit et prévient les autres vues
 *    Demo.ecouter(cle, fn)       fn(valeur, distant) à chaque changement
 *                                (cle '*' : tous les changements)
 *    Demo.evenement(texte)       une phrase pour la fiche (« L'élève a reçu… »)
 *    Demo.reinitialiser()        remet la démo à zéro (toutes les vues)
 *    Demo.vue, Demo.vues, Demo.id, Demo.dansCadre
 * ============================================================ */
(function (global) {
  'use strict';
  var html = document.documentElement;
  var params = new URLSearchParams(location.search);
  var id = html.getAttribute('data-demo') || 'demo';
  var vues = (html.getAttribute('data-vues') || 'eleve').split(',').map(function (v) { return v.trim(); }).filter(Boolean);
  var vue = vues.indexOf(params.get('vue')) >= 0 ? params.get('vue') : vues[0];
  var dansCadre = false;
  try { dansCadre = global.self !== global.top; } catch (e) { dansCadre = true; }
  html.setAttribute('data-vue', vue);

  /* Aucun clic dans une démo ne déplace la fiche autour (Loïc, 17/12) : dans
     un cadre, scrollIntoView(), focus() et une ancre « #… » font aussi défiler
     la page qui l'entoure. Ici, seule la démo défile. */
  if (dansCadre) (function () {
    var focusNatif = HTMLElement.prototype.focus;
    HTMLElement.prototype.focus = function () { focusNatif.call(this, { preventScroll: true }); };
    function ecart(r, haut, h, block, marge) {
      if (block === 'center') return r.top + r.height / 2 - haut - h / 2;
      if (block === 'end') return r.bottom - haut - h;
      if (block === 'nearest') return r.top - marge < haut ? r.top - marge - haut : r.bottom > haut + h ? Math.min(r.bottom - haut - h, r.top - marge - haut) : 0;
      return r.top - marge - haut;
    }
    Element.prototype.scrollIntoView = function (o) {
      var block = o === false ? 'end' : o && o.block || 'start', behavior = o && o.behavior || 'auto';
      var marge = parseFloat(getComputedStyle(this).scrollMarginTop) || 0;
      for (var p = this.parentElement; p && p !== document.body && p !== html; p = p.parentElement) {
        if (p.scrollHeight <= p.clientHeight || !/auto|scroll/.test(getComputedStyle(p).overflowY)) continue;
        p.scrollBy({ top: ecart(this.getBoundingClientRect(), p.getBoundingClientRect().top, p.clientHeight, block, marge), behavior: behavior });
      }
      global.scrollBy({ top: ecart(this.getBoundingClientRect(), 0, global.innerHeight, block, marge), behavior: behavior });
    };
    document.addEventListener('click', function (e) {
      var a = !e.defaultPrevented && e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      var cible = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
      if (cible) cible.scrollIntoView();
    });
  })();

  /* Une vue peut vivre dans son propre fichier, quand elle charge un moteur
     qui prendrait toute la page (le moteur des séquences, par exemple) :
       data-fichiers="eleve:eleve.html"   (les autres vues : index.html)
     Chaque fichier de la démo porte les mêmes data-demo, data-vues et
     data-fichiers ; le mauvais fichier passe la main au bon. */
  var fichiers = {};
  (html.getAttribute('data-fichiers') || '').split(',').forEach(function (paire) {
    var p = paire.split(':');
    if (p.length === 2 && /^[a-z0-9-]+\.html$/.test(p[1].trim())) fichiers[p[0].trim()] = p[1].trim();
  });
  var attendu = fichiers[vue] || 'index.html';
  var ici = decodeURIComponent(location.pathname.split('/').pop() || '') || 'index.html';
  /* Pas de « return » ici : les scripts qui suivent tournent un instant
     avant le changement de page, et doivent trouver Demo défini. */
  var redirection = Object.keys(fichiers).length > 0 && ici !== attendu;
  if (redirection) location.replace(attendu + location.search + location.hash);

  var PREFIXE = 'formation.demo.' + id + '.';
  var ecouteurs = {};
  var canal = null;
  try { canal = 'BroadcastChannel' in global ? new BroadcastChannel('formation-demo-' + id) : null; } catch (e) { canal = null; }

  function copie(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
  function stock() { try { return global.sessionStorage; } catch (e) { return null; } }
  var memoire = {};   /* repli si sessionStorage est refusé (navigation privée stricte) */

  function lire(cle, defaut) {
    var s = stock(), brut = null;
    try { brut = s ? s.getItem(PREFIXE + cle) : (cle in memoire ? memoire[cle] : null); } catch (e) { brut = null; }
    if (brut == null) return copie(defaut);
    try { return JSON.parse(brut); } catch (e) { return copie(defaut); }
  }
  function prevenir(cle, valeur, distant) {
    (ecouteurs[cle] || []).concat(ecouteurs['*'] || []).forEach(function (fn) {
      try { fn(copie(valeur), distant, cle); } catch (e) { if (global.console) console.error(e); }
    });
  }
  function ecrire(cle, valeur) {
    var brut = JSON.stringify(valeur);
    var s = stock();
    try { if (s) s.setItem(PREFIXE + cle, brut); else memoire[cle] = brut; } catch (e) { memoire[cle] = brut; }
    prevenir(cle, valeur, false);
    if (canal) canal.postMessage({ cle: cle, valeur: valeur, depuis: vue });
    return copie(valeur);
  }
  function ecouter(cle, fn) { (ecouteurs[cle] = ecouteurs[cle] || []).push(fn); }

  if (canal) {
    canal.onmessage = function (e) {
      var d = e.data || {};
      if (d.reinitialiser) { viderLocal(); global.location.reload(); return; }
      if (d.evenement) return;
      if (typeof d.cle === 'string') prevenir(d.cle, d.valeur, true);
    };
  }

  function viderLocal() {
    var s = stock();
    memoire = {};
    if (!s) return;
    var a = [];
    for (var i = 0; i < s.length; i++) { var k = s.key(i); if (k && k.indexOf(PREFIXE) === 0) a.push(k); }
    a.forEach(function (k) { s.removeItem(k); });
  }
  function reinitialiser() {
    viderLocal();
    if (canal) canal.postMessage({ reinitialiser: true });
    global.location.reload();
  }

  /* Une phrase pour la fiche : elle l'affiche sous les cadres, pour que
     la salle suive ce qui vient de se passer d'une vue à l'autre. */
  function evenement(texte) {
    try { if (dansCadre) global.parent.postMessage({ type: 'formation-demo-evenement', demo: id, vue: vue, texte: String(texte) }, global.location.origin); } catch (e) { /* rien */ }
  }

  /* La fiche demande une remise à zéro. */
  global.addEventListener('message', function (e) {
    if (e.origin !== global.location.origin) return;
    if (e.data && e.data.type === 'formation-demo-reinitialiser') { viderLocal(); global.location.reload(); }
  });

  /* Les vues possibles. En ajouter une : ici, dans demo.css (data-seulement)
     et dans formation.js (NOMS_VUES), qui doivent rester alignés. */
  var NOMS_VUES = { eleve: 'Vue élève', prof: 'Vue prof', projection: 'Projection', collegue: 'Vue collègue', gestionnaire: 'Vue gestionnaire', observateur: 'Vue observateur', referent: 'Vue référent', normale: 'Fiche normale', pap: 'Fiche PAP' };

  /* Hors du cadre (ouverture directe) : un bandeau qui dit que c'est une
     démo, permet de changer de vue et de revenir à la fiche. Dans le cadre,
     une simple étiquette discrète. */
  function bandeau() {
    if (redirection) return;
    var num = id.split('-')[0];
    if (!dansCadre) {
      var b = document.createElement('div');
      b.className = 'demo-bandeau';
      var liens = vues.length > 1 ? vues.map(function (v) {
        return '<a href="?vue=' + v + '"' + (v === vue ? ' aria-current="page"' : '') + '>' + (NOMS_VUES[v] || v) + '</a>';
      }).join('') : '';
      b.innerHTML = '<span class="demo-bandeau-tag">Démo · données fictives</span>' +
        '<span class="demo-bandeau-vues">' + liens + '</span>' +
        '<a class="demo-bandeau-retour" href="../../fiche.html?f=' + encodeURIComponent(num) + '">← La fiche</a>';
      document.body.insertBefore(b, document.body.firstChild);
      html.classList.add('demo-hors-cadre');
      /* la hauteur réelle du bandeau, pour les éléments collants des pages */
      var poser = function () { html.style.setProperty('--demo-bandeau-h', b.offsetHeight + 'px'); };
      poser();
      global.addEventListener('resize', poser);
    } else {
      var t = document.createElement('div');
      t.className = 'demo-etiquette';
      t.setAttribute('aria-hidden', 'true');
      t.textContent = 'démo · données fictives';
      document.body.appendChild(t);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bandeau);
  else bandeau();

  global.Demo = {
    id: id, vue: vue, vues: vues, dansCadre: dansCadre, redirection: redirection, nomVue: function (v) { return NOMS_VUES[v || vue] || v || vue; },
    lire: lire, ecrire: ecrire, ecouter: ecouter, evenement: evenement, reinitialiser: reinitialiser,
    /* Petite horloge fictive : des dates plausibles, stables d'une vue à l'autre. */
    maintenant: function () { return new Date().toISOString(); }
  };
})(window);
