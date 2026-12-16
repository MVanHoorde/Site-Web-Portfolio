/* ============================================================
 *  assets/miroir.js — « Montrer ma page » : la projection montre
 *  EXACTEMENT la page du conducteur (demande de Loïc, 16/12/2026 :
 *  « l'idée, c'est d'être transparent »).
 *
 *  Le conducteur envoie sa page telle qu'elle est (le HTML, les valeurs des
 *  champs, le défilement, la souris) sur un canal à part, entre deux
 *  onglets du même ordinateur : BroadcastChannel
 *  'formation-seance-miroir-<salle>'. Rien ne passe par la base, rien ne
 *  va aux tablettes. La projection la dessine dans un cadre, à la même
 *  largeur, mise à l'échelle.
 *
 *  Les notes 🔒 y sont, comme le reste. Trois choses seulement sont
 *  remplacées par des points AVANT l'envoi :
 *    - les noms et les idées des collègues, les mots et les remarques non
 *      relus : tout ce qui porte data-prive ;
 *    - les mots que Loïc a masqués dans le nuage ;
 *    - les cadres de la répétition (la projection se montrerait elle-même).
 *
 *  Si la page du conducteur n'est pas ouverte sur cet ordinateur, la
 *  projection garde sa propre vue (projeter.html, dessinerVue).
 * ============================================================ */
(function (global) {
  'use strict';
  var S = global.Seance;
  if (!S || !global.BroadcastChannel) return;
  var PAUSE = 350, VIVANT = 2000, PERDU = 5500;

  /* ======================= CONDUCTEUR ======================= */
  function points(n) { return n.replace(/[^\s]/g, '•'); }
  function voiler(racine) {
    var w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT), t;
    while ((t = w.nextNode())) t.nodeValue = points(t.nodeValue);
  }
  function copie() {
    var corps = document.body, c = corps.cloneNode(true);
    /* les valeurs des champs ne sont pas dans le HTML : on les y écrit */
    var vrais = corps.querySelectorAll('input, textarea, select, details'), faux = c.querySelectorAll('input, textarea, select, details');
    [].forEach.call(vrais, function (v, i) {
      var f = faux[i]; if (!f) return;
      if (v.tagName === 'TEXTAREA') f.textContent = v.value;
      else if (v.tagName === 'SELECT') [].forEach.call(f.options, function (o, k) { if (k === v.selectedIndex) o.setAttribute('selected', ''); else o.removeAttribute('selected'); });
      else if (v.tagName === 'INPUT') {
        if (/^(checkbox|radio)$/.test(v.type)) { if (v.checked) f.setAttribute('checked', ''); else f.removeAttribute('checked'); }
        else f.setAttribute('value', v.value);
      }
    });
    [].forEach.call(c.querySelectorAll('script, noscript, template'), function (x) { x.remove(); });
    [].forEach.call(c.querySelectorAll('iframe'), function (x) { var d = document.createElement('div'); d.setAttribute('style', x.getAttribute('style') || ''); x.parentNode.replaceChild(d, x); });
    [].forEach.call(c.querySelectorAll('[data-prive], .s-nuage-cond-mot[aria-pressed="true"]'), voiler);
    [].forEach.call(c.querySelectorAll('input[data-prive], textarea[data-prive]'), function (x) { if (x.tagName === 'INPUT') x.setAttribute('value', points(x.value || x.getAttribute('value') || '')); x.removeAttribute('placeholder'); });
    /* les listes qui défilent : leur position */
    var defile = [];
    [].forEach.call(corps.querySelectorAll('ul, ol, div, section'), function (x, i) { if (x.scrollTop > 0) defile.push([i, x.scrollTop]); });
    return { corps: c.innerHTML, classes: corps.className, defile: defile };
  }
  function conducteur() {
    if (global.self !== global.top) return;
    var canal = new BroadcastChannel('formation-seance-miroir-' + S.salle);
    var ob = null, m = null, coeur = null, dernier = 0, souris = 0;
    function styles() {
      return [].map.call(document.querySelectorAll('link[rel="stylesheet"], style'), function (x) {
        return x.tagName === 'LINK' ? '<link rel="stylesheet" href="' + S.esc(x.href) + '">' : '<style>' + x.textContent + '</style>';
      }).join('');
    }
    function envoyer(tout) {
      clearTimeout(m); m = null; dernier = Date.now();
      var d = copie();
      d.k = 'page'; d.l = document.documentElement.clientWidth; d.h = global.innerHeight; d.x = global.scrollX; d.y = global.scrollY;
      d.html = document.documentElement.className; d.base = location.href;
      if (tout) d.styles = styles();
      try { canal.postMessage(d); } catch (e) { /* page trop grosse : la projection garde sa vue */ }
    }
    function bientot() { if (!m) m = setTimeout(envoyer, Math.max(0, PAUSE - (Date.now() - dernier))); }
    function defiler() { canal.postMessage({ k: 'defile', x: global.scrollX, y: global.scrollY }); }
    function bouger(e) { var n = Date.now(); if (n - souris < 40) return; souris = n; canal.postMessage({ k: 'souris', x: e.clientX, y: e.clientY }); }
    function demarrer() {
      if (ob) return;
      ob = new MutationObserver(bientot);
      ob.observe(document.body, { childList: true, subtree: true, attributes: true, characterData: true });
      document.addEventListener('input', bientot); document.addEventListener('change', bientot);
      document.addEventListener('scroll', bientot, true);
      global.addEventListener('scroll', defiler, { passive: true }); global.addEventListener('resize', bientot);
      document.addEventListener('mousemove', bouger, { passive: true });
      coeur = setInterval(function () { canal.postMessage({ k: 'vivant' }); }, VIVANT);
      envoyer(true);
    }
    function arreter() {
      if (!ob) return;
      ob.disconnect(); ob = null; clearInterval(coeur); clearTimeout(m); m = null;
      document.removeEventListener('input', bientot); document.removeEventListener('change', bientot);
      document.removeEventListener('scroll', bientot, true);
      global.removeEventListener('scroll', defiler); global.removeEventListener('resize', bientot);
      document.removeEventListener('mousemove', bouger);
      canal.postMessage({ k: 'fin' });
    }
    function maj() { if (S.vue() === 'conducteur') demarrer(); else arreter(); }
    /* une projection ouverte (ou rechargée) après coup demande tout */
    canal.onmessage = function (ev) { if (ev.data && ev.data.k === 'demande' && S.vue() === 'conducteur') { if (ob) envoyer(true); else demarrer(); } };
    S.surVue(maj); maj();
    global.addEventListener('pagehide', function () { canal.postMessage({ k: 'fin' }); });
  }

  /* ======================= PROJECTION ======================= */
  /* on met à jour sur place : rien ne clignote quand une seconde passe */
  function fondre(a, b) {
    if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) { a.parentNode.replaceChild(a.ownerDocument.importNode(b, true), a); return; }
    if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    var i, at;
    for (i = a.attributes.length - 1; i >= 0; i--) if (!b.hasAttribute(a.attributes[i].name)) a.removeAttribute(a.attributes[i].name);
    for (i = 0; i < b.attributes.length; i++) { at = b.attributes[i]; if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value); }
    if (a.nodeName === 'INPUT') { a.checked = b.hasAttribute('checked'); if (b.hasAttribute('value') && a.value !== b.getAttribute('value')) a.value = b.getAttribute('value'); }
    enfants(a, b);
    if (a.nodeName === 'TEXTAREA') a.value = a.textContent;
  }
  function enfants(a, b) {
    var x = [].slice.call(a.childNodes), y = [].slice.call(b.childNodes), i;
    for (i = 0; i < y.length; i++) if (x[i]) fondre(x[i], y[i]); else a.appendChild(a.ownerDocument.importNode(y[i], true));
    for (i = y.length; i < x.length; i++) a.removeChild(x[i]);
  }
  function projection() {
    var cadre = document.getElementById('s-cadre'); if (!cadre) return;
    var canal = new BroadcastChannel('formation-seance-miroir-' + S.salle);
    var boite = document.createElement('section');
    boite.className = 's-miroir'; boite.hidden = true; boite.setAttribute('aria-label', 'La page du conducteur, en direct');
    boite.innerHTML = '<iframe title="La page du conducteur, en direct" tabindex="-1"></iframe><span class="s-miroir-souris" aria-hidden="true" hidden></span>';
    cadre.appendChild(boite);
    var f = boite.firstChild, point = boite.lastChild, pret = false, vu = 0, dim = { l: 1, h: 1, k: 1, gx: 0, gy: 0 };
    function ajuster() {
      var L = cadre.clientWidth, H = cadre.clientHeight, k = Math.min(L / dim.l, H / dim.h);
      dim.k = k; dim.gx = (L - dim.l * k) / 2; dim.gy = (H - dim.h * k) / 2;
      f.style.width = dim.l + 'px'; f.style.height = dim.h + 'px';
      f.style.transform = 'translate(' + dim.gx + 'px,' + dim.gy + 'px) scale(' + k + ')';
    }
    function montrer(oui) { if (boite.hidden === !oui) return; boite.hidden = !oui; if (!oui) point.hidden = true; document.body.classList.toggle('s-miroir-actif', oui); }
    function dessiner(d) {
      var doc = f.contentDocument; if (!doc) return;
      if (d.styles) {
        doc.open();
        doc.write('<!DOCTYPE html><html lang="fr" data-seance="conducteur"><head><meta charset="utf-8"><base href="' + S.esc(d.base) + '">' + d.styles +
          '<style>html{scrollbar-width:none}html::-webkit-scrollbar{display:none}body{pointer-events:none}</style></head><body></body></html>');
        doc.close();
        pret = true;
      }
      if (!pret) { canal.postMessage({ k: 'demande' }); return; }
      dim.l = d.l; dim.h = d.h; ajuster();
      doc.documentElement.className = d.html || '';
      doc.body.className = d.classes || '';
      enfants(doc.body, new DOMParser().parseFromString('<body>' + d.corps + '</body>', 'text/html').body);
      var l = doc.body.querySelectorAll('ul, ol, div, section');
      (d.defile || []).forEach(function (x) { if (l[x[0]]) l[x[0]].scrollTop = x[1]; });
      f.contentWindow.scrollTo(d.x || 0, d.y || 0);
    }
    canal.onmessage = function (ev) {
      var d = ev.data || {};
      if (d.k === 'demande') return;
      if (d.k === 'fin') { vu = 0; montrer(false); return; }
      vu = Date.now();
      if (d.k === 'page') dessiner(d);
      else if (d.k === 'defile' && pret && f.contentWindow) f.contentWindow.scrollTo(d.x, d.y);
      else if (d.k === 'souris') { point.hidden = false; point.style.transform = 'translate(' + (dim.gx + d.x * dim.k) + 'px,' + (dim.gy + d.y * dim.k) + 'px)'; }
      else if (d.k === 'vivant' && !pret) canal.postMessage({ k: 'demande' });
      montrer(pret && S.vue() === 'conducteur');
    };
    function maj() {
      if (S.vue() === 'conducteur') canal.postMessage({ k: 'demande' });
      else montrer(false);
    }
    S.surVue(maj); maj();
    setInterval(function () { if (!boite.hidden && Date.now() - vu > PERDU) montrer(false); }, 1000);
    global.addEventListener('resize', ajuster);
  }

  function lancer() {
    if (S.role === 'conducteur') conducteur();
    else if (S.role === 'projeter') projection();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lancer);
  else setTimeout(lancer, 0);
})(window);
