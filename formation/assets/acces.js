/* ============================================================
 *  acces.js — « Affichage et lecture » : couleurs distinctes,
 *  texte aéré, taille, lecture à voix haute. À L'ESSAI (15/12).
 *
 *  Chargé par les pages du hub (accueil, découvrir, coulisses, et
 *  vous ?) et par la tablette de la séance (participer.html).
 *  PAS par fiche.html : Loïc laisse les fiches telles quelles.
 *  Pour tout éteindre : ACTIF = false, ci-dessous.
 *
 *  Vie privée : les réglages restent sur l'appareil (localStorage
 *  « formation.acces ») et ne partent jamais, ni avec les réponses ni
 *  avec les traces de la séance : ils disent quelque chose de la
 *  santé de la personne. La voix est celle de la tablette (Web Speech
 *  API), et seulement une voix installée dessus (localService) : le
 *  texte lu ne part chez personne.
 *
 *  Le bouton se pose dans la barre du haut : .f-barre ou .s-barre.
 *  Les styles sont dans acces.css, sur des attributs de <html> :
 *  data-acc-couleurs, data-acc-texte, data-acc-taille.
 * ============================================================ */
(function () {
  'use strict';
  var ACTIF = true;
  if (!ACTIF) return;

  var CLE = 'formation.acces';
  var racine = document.documentElement;
  var DEFAUT = { couleurs: '', texte: '', taille: '', vitesse: 'normale' };
  var R = lire();

  function lire() {
    var r = {};
    try { r = JSON.parse(localStorage.getItem(CLE) || '{}') || {}; } catch (e) { r = {}; }
    var s = {};
    Object.keys(DEFAUT).forEach(function (k) { s[k] = typeof r[k] === 'string' ? r[k] : DEFAUT[k]; });
    return s;
  }
  function garder() { try { localStorage.setItem(CLE, JSON.stringify(R)); } catch (e) { /* refusé : tant pis */ } }
  function appliquer() {
    ['couleurs', 'texte', 'taille'].forEach(function (k) {
      if (R[k]) racine.setAttribute('data-acc-' + k, R[k]); else racine.removeAttribute('data-acc-' + k);
    });
  }
  appliquer();   // avant le premier rendu : pas de clignotement

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ======================= LA VOIX ======================= */
  var synth = window.speechSynthesis || null;
  var VITESSES = { lente: 0.8, normale: 1 };
  var file = [], enCours = null, jeton = 0, modeToucher = false, dernierTouche = null, dernierInstant = 0;

  function voixFr() {
    if (!synth) return null;
    var l = synth.getVoices().filter(function (v) { return /^fr/i.test(v.lang) && v.localService; });
    return l.filter(function (v) { return /^fr[-_]FR/i.test(v.lang) && v.default; })[0] ||
      l.filter(function (v) { return /^fr[-_]FR/i.test(v.lang); })[0] || l[0] || null;
  }
  if (synth && synth.addEventListener) synth.addEventListener('voiceschanged', majVoix);

  /* le texte d'un bloc, comme une voix doit le dire : sans les décors
     (aria-hidden), avec la description des images, sans les emojis */
  function texteDe(el) {
    var t = '';
    (function aller(n) {
      if (n.nodeType === 3) { t += n.nodeValue; return; }
      if (n.nodeType !== 1) return;
      if (n.getAttribute('aria-hidden') === 'true' || n.hidden) return;
      if (n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return;
      if (n.tagName === 'IMG') { if (n.alt) t += ' Image : ' + n.alt + '. '; return; }
      if (n.tagName === 'svg' || n.tagName === 'SVG') { if (n.getAttribute('aria-label')) t += ' Schéma : ' + n.getAttribute('aria-label') + '. '; return; }
      if (n.tagName === 'BR') { t += ' '; return; }
      for (var c = n.firstChild; c; c = c.nextSibling) aller(c);
      if (/^(P|LI|DT|DD|H\d|DIV|BUTTON|SPAN|B)$/.test(n.tagName)) t += ' ';
    })(el);
    try { t = t.replace(/[\p{Extended_Pictographic}️‍]/gu, ' '); } catch (e) { /* vieux navigateur */ }
    return t.replace(/[→←↗✕✓★♥◧⇄▢✎›]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function visible(el) {
    if (el.closest('[hidden], [aria-hidden="true"]')) return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  var BLOCS = 'h1,h2,h3,h4,p,li,dt,dd,blockquote,figcaption,summary,td,th,label,button,a,img,svg[aria-label]';
  function blocs(hote) {
    var l = [];
    Array.prototype.forEach.call(hote.querySelectorAll(BLOCS), function (e) {
      if (e.closest('.acc-panneau, .acc-lecteur') || !visible(e)) return;
      if (l.length && l[l.length - 1].contains(e)) return;   // déjà dit avec son parent
      // un conteneur qui a de vrais blocs dedans se lit bloc par bloc
      if (/^(LI|TD|TH|BUTTON|A|LABEL|DD)$/.test(e.tagName) && e.querySelector('h1,h2,h3,h4,p,li,dt')) { if (e.tagName !== 'A' && e.tagName !== 'BUTTON') return; }
      if (texteDe(e)) l.push(e);
    });
    return l;
  }

  function arreter() {
    jeton++; file = [];
    if (enCours) { enCours.classList.remove('acc-lu'); enCours = null; }
    if (synth) synth.cancel();
    if (lecteur) lecteur.hidden = true;
  }
  function suivant(j) {
    if (j !== jeton) return;
    if (enCours) { enCours.classList.remove('acc-lu'); enCours = null; }
    var x = file.shift();
    if (!x) { lecteur.hidden = true; return; }
    if (x.el && !document.contains(x.el)) { suivant(j); return; }   // l'écran a changé entre-temps
    var u = new SpeechSynthesisUtterance(x.texte), v = voixFr();
    if (v) u.voice = v;
    u.lang = v ? v.lang : 'fr-FR';
    u.rate = VITESSES[R.vitesse] || 1;
    u.onend = function () { suivant(j); };
    u.onerror = function () { suivant(j); };
    if (x.el) {
      enCours = x.el; x.el.classList.add('acc-lu');
      var r = x.el.getBoundingClientRect();
      if (r.top < 70 || r.bottom > innerHeight - 70) x.el.scrollIntoView({ block: 'center', behavior: calme() ? 'auto' : 'smooth' });
    }
    synth.speak(u);
  }
  function dire(liste) {
    if (!synth) return;
    arreter();
    file = liste.filter(function (x) { return x.texte; });
    if (!file.length) return;
    poserLecteur(); lecteur.hidden = false;
    suivant(jeton);
  }
  function calme() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function zone() { return document.querySelector('main') || document.body; }
  function lirePage() {
    fermer();
    dire(blocs(zone()).map(function (e) { return { el: e, texte: texteDe(e) }; }));
  }

  /* toucher un texte pour l'entendre ; un lien ou un bouton se lit au
     premier toucher, s'ouvre au second */
  document.addEventListener('click', function (e) {
    if (!modeToucher || !e.target.closest) return;
    if (e.target.closest('.acc-panneau, .acc-voile, .acc-lecteur, .acc-bouton, .f-barre, .s-barre, .s-apercu, input, textarea, select')) return;
    var actif = e.target.closest('a, button, summary, [role="button"], label');
    var el = actif || e.target.closest(BLOCS);
    if (!el) return;
    if (actif) {
      if (dernierTouche === actif && Date.now() - dernierInstant < 8000) { dernierTouche = null; arreter(); return; }
      e.preventDefault(); e.stopPropagation();
      dernierTouche = actif; dernierInstant = Date.now();
    }
    dire([{ el: el, texte: texteDe(el) || el.getAttribute('aria-label') || '' }]);
  }, true);

  /* le petit lecteur, pendant la lecture */
  var lecteur = null;
  function poserLecteur() {
    if (lecteur) return;
    lecteur = document.createElement('div');
    lecteur.className = 'acc-lecteur'; lecteur.hidden = true;
    lecteur.innerHTML = '<button type="button"><span aria-hidden="true">⏹</span> Arrêter la lecture</button>';
    lecteur.querySelector('button').addEventListener('click', arreter);
    document.body.appendChild(lecteur);
  }

  /* ======================= CE QUE MONTRE L'ÉCRAN =======================
     Séance seulement : une description courte de ce qui est projeté.
     Le module de l'étape la calcule (decrire), sinon deroule.js la donne
     (champ « ecran »). */
  function descriptionEcran() {
    var S = window.Seance;
    if (!S || typeof S.etapeCourante !== 'function') return '';
    var e = S.etapeCourante();
    if (!e) return 'La séance n’a pas commencé.';
    var m = S.modules && S.modules[e.type];
    if (m && typeof m.decrire === 'function') {
      try { var t = m.decrire({ etat: S.etatDe(e.id), etape: e }); if (t) return t; } catch (x) { /* repli */ }
    }
    return e.ecran || '';
  }

  /* ======================= LE PANNEAU ======================= */
  var bouton = null, voile = null, retour = null;
  function choix(cle, titre, options) {
    return '<fieldset class="acc-choix"><legend>' + titre + '</legend><div class="acc-options">' + options.map(function (o) {
      return '<button type="button" data-cle="' + cle + '" data-val="' + o[0] + '" aria-pressed="' + (R[cle] === o[0]) + '">' + o[1] + '</button>';
    }).join('') + '</div></fieldset>';
  }
  function ouvrir() {
    if (voile) return;
    retour = document.activeElement;
    var seance = !!(window.Seance && document.body.classList.contains('s-participer'));
    voile = document.createElement('div');
    voile.className = 'acc-voile';
    voile.innerHTML = '<div class="acc-panneau" role="dialog" aria-modal="true" aria-labelledby="acc-titre" tabindex="-1">' +
      '<div class="acc-tete"><h2 id="acc-titre">Affichage et lecture</h2><span class="acc-essai">à l’essai</span>' +
        '<button type="button" class="acc-fermer" aria-label="Fermer">✕</button></div>' +
      choix('couleurs', 'Couleurs', [['', 'Habituelles'], ['distinctes', 'Distinctes <small>(daltonisme)</small>']]) +
      '<p class="acc-nuancier" aria-hidden="true"><i></i><i></i><i></i><i></i></p>' +
      choix('texte', 'Texte', [['', 'Habituel'], ['aere', 'Aéré <small>(troubles dys)</small>']]) +
      choix('taille', 'Taille', [['', '<span class="acc-a1">A</span>'], ['2', '<span class="acc-a2">A</span>'], ['3', '<span class="acc-a3">A</span>']]) +
      '<fieldset class="acc-choix acc-ecouter"><legend>Écouter</legend>' +
        '<div class="acc-voix"><div class="acc-options">' +
          '<button type="button" data-voix="page"><span aria-hidden="true">▶</span> Lire cette page</button>' +
          '<button type="button" data-voix="toucher" aria-pressed="' + modeToucher + '"><span aria-hidden="true">👆</span> Toucher un texte pour l’entendre</button>' +
        '</div>' +
        (seance ? '<button type="button" class="acc-ecran" data-voix="ecran"><span aria-hidden="true">🎬</span> Que montre l’écran&nbsp;?</button><p class="acc-description" aria-live="polite" hidden></p>' : '') +
        '<div class="acc-options acc-vitesse" role="group" aria-label="Vitesse de la voix">' +
          '<button type="button" data-cle="vitesse" data-val="lente" aria-pressed="' + (R.vitesse === 'lente') + '">Voix lente</button>' +
          '<button type="button" data-cle="vitesse" data-val="normale" aria-pressed="' + (R.vitesse === 'normale') + '">Voix normale</button>' +
        '</div></div>' +
        '<p class="acc-sans-voix" hidden>Pas de voix française installée sur cet appareil.</p>' +
      '</fieldset>' +
      '<div class="acc-pied"><p>Ces réglages restent sur cet appareil. Dans l’amphi, un casque.</p>' +
        '<button type="button" class="acc-raz">Tout remettre</button></div>' +
    '</div>';
    document.body.appendChild(voile);
    voile.addEventListener('click', clicPanneau);
    document.addEventListener('keydown', touche);
    majVoix();
    voile.querySelector('.acc-panneau').focus();
    if (bouton) bouton.setAttribute('aria-expanded', 'true');
  }
  function fermer() {
    if (!voile) return;
    voile.parentNode.removeChild(voile); voile = null;
    document.removeEventListener('keydown', touche);
    if (bouton) bouton.setAttribute('aria-expanded', 'false');
    if (retour && retour.focus) retour.focus();
  }
  function touche(e) {
    if (e.key === 'Escape') { e.preventDefault(); fermer(); return; }
    if (e.key !== 'Tab') return;
    var l = Array.prototype.filter.call(voile.querySelectorAll('button'), function (b) { return b.offsetParent; });
    var p = l[0], d = l[l.length - 1];
    if (e.shiftKey && (document.activeElement === p || document.activeElement.classList.contains('acc-panneau'))) { e.preventDefault(); d.focus(); }
    else if (!e.shiftKey && document.activeElement === d) { e.preventDefault(); p.focus(); }
  }
  function majVoix() {
    if (!voile) return;
    var ok = !!voixFr();
    voile.querySelector('.acc-sans-voix').hidden = ok;
    Array.prototype.forEach.call(voile.querySelectorAll('[data-voix="page"], [data-voix="toucher"], [data-cle="vitesse"]'), function (b) { b.disabled = !ok; });
  }
  function clicPanneau(e) {
    if (e.target === voile) { fermer(); return; }
    var b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('acc-fermer')) { fermer(); return; }
    if (b.classList.contains('acc-raz')) {
      R = lireDefaut(); modeToucher = false; racine.classList.remove('acc-toucher');
      garder(); appliquer(); majBouton(); arreter(); majPanneau(); return;
    }
    if (b.hasAttribute('data-cle')) {
      R[b.getAttribute('data-cle')] = b.getAttribute('data-val');
      garder(); appliquer(); majBouton(); majPanneau(); return;
    }
    var v = b.getAttribute('data-voix');
    if (v === 'page') lirePage();
    if (v === 'toucher') { modeToucher = !modeToucher; racine.classList.toggle('acc-toucher', modeToucher); majBouton(); if (modeToucher) fermer(); else { arreter(); majPanneau(); } }
    if (v === 'ecran') {
      var t = descriptionEcran() || 'Pas de description pour cette étape.', z = voile.querySelector('.acc-description');
      z.textContent = t; z.hidden = false;
      if (voixFr()) dire([{ el: null, texte: t }]);
    }
  }
  function lireDefaut() { var s = {}; Object.keys(DEFAUT).forEach(function (k) { s[k] = DEFAUT[k]; }); return s; }
  function majPanneau() {
    if (!voile) return;
    Array.prototype.forEach.call(voile.querySelectorAll('[data-cle]'), function (b) {
      b.setAttribute('aria-pressed', String(R[b.getAttribute('data-cle')] === b.getAttribute('data-val')));
    });
    var t = voile.querySelector('[data-voix="toucher"]'); if (t) t.setAttribute('aria-pressed', String(modeToucher));
  }
  function majBouton() {
    if (bouton) bouton.classList.toggle('acc-regle', !!(R.couleurs || R.texte || R.taille || modeToucher));
  }

  var essais = 0;
  function monter() {
    if (bouton) return;
    var barre = document.querySelector('.f-barre, .s-barre');
    if (!barre) { if (essais++ < 40) setTimeout(monter, 50); return; }   // formation.js pose la barre après nous
    bouton = document.createElement('button');
    bouton.type = 'button'; bouton.className = 'acc-bouton';
    bouton.setAttribute('aria-haspopup', 'dialog'); bouton.setAttribute('aria-expanded', 'false');
    bouton.setAttribute('aria-label', 'Affichage et lecture à voix haute');
    bouton.innerHTML = '<span class="acc-bouton-aa" aria-hidden="true">Aa</span><span class="acc-bouton-son" aria-hidden="true">🔊</span>';
    bouton.addEventListener('click', ouvrir);
    var fav = barre.querySelector('.f-favoris-lien');
    if (fav) barre.insertBefore(bouton, fav); else barre.appendChild(bouton);
    majBouton();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', monter); else monter();
  window.addEventListener('pagehide', function () { if (synth) synth.cancel(); });

  window.FormationAcces = { ouvrir: ouvrir, arreter: arreter, blocs: blocs, texteDe: texteDe, descriptionEcran: descriptionEcran };
})();
