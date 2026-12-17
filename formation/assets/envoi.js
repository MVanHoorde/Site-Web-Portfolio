/* ============================================================
 *  envoi.js — le circuit d'envoi d'un message à Loïc, et le bouton
 *  flottant qui ne gêne jamais.
 *
 *  window.FormationEnvoi { ouverte(), envoyer(id, fiche), uuid() } : un
 *  message = une fiche d'idées dans la salle HUB de la base
 *  (seance_repondre, bdd/schema/063). Loïc seul la lit, dans le conducteur
 *  (seance/index.html?base=1&salle=HUB), panneau « Idées des collègues ».
 *  S'en servent : le formulaire « À vous » (ensemble.js) et « Un mot » sur
 *  une fiche, hors séance (avis-fiche.js). Adresse et clé publique : les
 *  mêmes que seance/assets/seance-supabase.js.
 *
 *  window.FormationFlottant(bouton, opts) : sert aux deux boutons de la
 *  tablette en séance, 💡 (seance/assets/idees.js) et 💛 (reactions.js).
 * ============================================================ */
(function (global) {
  'use strict';
  if (global.FormationEnvoi) return;
  var URL_PROJET = 'https://ztyvuiaohxekuyjeoaxz.supabase.co';
  var CLE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp0eXZ1aWFvaHhla3V5amVvYXh6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ1NDQzNTIsImV4cCI6MjEwMDEyMDM1Mn0.iBBZiAIec0hSxzAU8FKNe6AO-HeysuxBKXduURBP7Hc';
  var SALLE = 'HUB', ATTENTE = 12000;

  /* ---------- le circuit d'envoi ---------- */
  function uuid() {
    if (global.crypto && crypto.randomUUID) { try { return crypto.randomUUID(); } catch (e) { /* contexte non sûr */ } }
    var b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
    var h = [].map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }
  function rpc(nom, corps) {
    var stop = global.AbortController ? new AbortController() : null;
    var m = setTimeout(function () { if (stop) stop.abort(); }, ATTENTE);
    return fetch(URL_PROJET + '/rest/v1/rpc/' + nom, {
      method: 'POST', cache: 'no-store', signal: stop ? stop.signal : undefined,
      headers: { apikey: CLE_ANON, Authorization: 'Bearer ' + CLE_ANON, 'Content-Type': 'application/json' }, body: JSON.stringify(corps)
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (x) { clearTimeout(m); return x; }, function (e) { clearTimeout(m); throw e; });
  }
  global.FormationEnvoi = {
    uuid: uuid,
    /* la salle existe-t-elle, et est-elle ouverte ? */
    ouverte: function () { return rpc('seance_etat', { p_code: SALLE }).then(function (s) { return !!(s && s.ouverte); }, function () { return false; }); },
    envoyer: function (id, fiche) {
      return rpc('seance_repondre', { p_code: SALLE, p_participant: id, p_reponses: [['idees', 'fiche', fiche]] })
        .then(function (r) { if (!r || !r.ok) throw new Error('refus'); });
    }
  };

  /* ---------- un bouton flottant qui ne gêne jamais ----------
     Page arrêtée, il monte au-dessus d'un bouton ou d'un libellé utile qu'il
     couvrirait, si une place est libre, ou se pousse le long du bas ; sinon
     il rétrécit (reduire) et recommence ; à défaut il reste en bas, et la
     page défile.
     Sa feuille de style ajoute var(--monte) à son « bottom » et
     var(--pousse) à son « left » ou « right ».
     opts : reduire(oui) ; entier() le libellé est-il permis ? ; entierMax la
     hauteur jusqu'où il monte entier ; textes : éviter aussi les textes, tant
     qu'une place reste ; inactif() ne rien faire. */
  var UTILE = 'a[href],button,input,select,textarea,summary,label,[role=button],.f-pont,' +
    '.s-dia-mise,.s-mots-tab-compte';   // des textes à lire : la mise, le compteur de mots
  var TEXTES = 'main p,main h1,main h2,main h3,main li,main legend,main blockquote,.s-dia-ce';
  function couvre(fab, quoi) {
    var r = fab.getBoundingClientRect(), nx = Math.max(2, Math.ceil(r.width / 14)), ny = 4, i, j, k, l;
    for (i = 0; i <= nx; i++) for (j = 0; j <= ny; j++) {
      l = document.elementsFromPoint(r.left + r.width * i / nx, r.top + r.height * j / ny);
      for (k = 0; k < l.length; k++) {
        if (fab.contains(l[k])) continue;
        if (l[k].closest && l[k].closest(quoi)) return true;
        if (/fixed|sticky/.test(getComputedStyle(l[k]).position)) break;   // dessous, rien ne se lit
      }
    }
    return false;
  }
  global.FormationFlottant = function (fab, opts) {
    var o = opts || {}, entierMax = o.entierMax == null ? 240 : o.entierMax, attente = null;
    function poser(monte, pousse) {
      fab.style.setProperty('--monte', monte + 'px');
      fab.style.setProperty('--pousse', pousse + 'px');
    }
    function monter(quoi, de, a) {
      for (var m = de; m <= a; m += 15) {
        poser(m, 0); if (!couvre(fab, quoi)) return true;
        if (!m) { poser(-8, 0); if (!couvre(fab, quoi)) return true; }   // tout au bord
      }
      return false;
    }
    function pousser(quoi) {
      for (var x = 0; x <= global.innerWidth * 0.45; x += 15) { poser(0, x); if (!couvre(fab, quoi)) return true; }
      return false;
    }
    function ajuster() {
      if (document.hidden || fab.hidden || (o.inactif && o.inactif())) return;
      var entier = !o.entier || o.entier(), haut = Math.min(600, global.innerHeight * 0.55);
      var ok = (o.textes ? [UTILE + ',' + TEXTES, UTILE] : [UTILE]).some(function (quoi) {
        if (entier) { o.reduire(false); if (monter(quoi, 0, entierMax)) return true; }
        o.reduire(true);
        return monter(quoi, 0, 240) || (o.textes && pousser(quoi)) || monter(quoi, 255, haut);
      });
      if (!ok) poser(0, 0);
    }
    function bientot() { if (!attente) attente = setTimeout(function () { attente = null; ajuster(); }, 250); }
    ['scroll', 'resize', 'load'].forEach(function (t) { global.addEventListener(t, bientot, { passive: true }); });
    fab.addEventListener('animationend', bientot);
    if (global.MutationObserver) {
      var ob = new MutationObserver(bientot);
      ob.observe(document.querySelector('main') || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] });
      ob.observe(document.body, { childList: true });
      ob.observe(document.documentElement, { attributes: true });   // taille et espacement du texte (acces.js)
      ob.observe(fab, { attributes: true, attributeFilter: ['hidden'] });
    }
    bientot();
  };
})(window);
