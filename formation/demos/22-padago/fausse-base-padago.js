/* ============================================================
 *  fausse-base-padago.js — démo 22 (Padago)
 *
 *  Les VRAIS scripts de Padago (outils/padago/padago-commun.js,
 *  padago-editeur.js, padago-eleve.js) sont chargés TELS QUELS. Ce
 *  fichier ne fait que leur ôter tout accès au réseau et au stockage
 *  du navigateur :
 *
 *  1. localStorage → la mémoire de la démo (Demo.lire / Demo.ecrire :
 *     sessionStorage préfixé, effacé à la fermeture de l'onglet). Une
 *     mémoire PAR VUE : l'ordinateur de l'autrice et la tablette de
 *     l'élève sont deux appareils. Sans cela, la démo écrirait dans le
 *     vrai Padago de l'appareil (progression, prénom, aperçu).
 *  2. indexedDB (les photos déposées par l'élève) → la même mémoire.
 *  3. fetch : « pads/… » est lu dans le vrai dossier outils/padago/ ;
 *     rien ne sort du site.
 *  4. Padago.Api (le client de la base, dans padago-commun.js) → une
 *     fausse base, partagée par les deux vues comme le serveur l'est.
 *     Elle reproduit les règles de bdd/schema/030 qui se voient :
 *     l'élève lit la version PUBLIÉE (codes remplacés par leur
 *     empreinte), jamais le brouillon ; un pad est copiable par défaut.
 *     L'autrice fictive est déjà connectée : aucun code d'invitation
 *     n'apparaît nulle part. Aucun fichier ne part.
 *
 *  Les vrais scripts ne sont chargés que si les remplacements 1 et 2
 *  ont pris (sinon, rien ne se charge : la démo ne doit jamais écrire
 *  dans le stockage du site).
 *
 *  À charger APRÈS demo.js ; puis, en fin de page :
 *    FauxPadago.demarrer([ ...les vrais scripts, dans l'ordre ]);
 * ============================================================ */
(function (global) {
  'use strict';
  var Demo = global.Demo;
  var RACINE = '../../../outils/padago/';
  /* Le pad de départ : la copie du pad tuto que fait « Partir du pad
     tuto ». Identifiants fixes, pour que les deux vues, qui démarrent
     en même temps, amorcent exactement la même base. */
  var ID = 'demo-tuto', SLUG = 'fauxpadtut', SEL = 'faux22demo2026ab', ID_BROUILLON = 'pad_demo_tuto';
  var aPropre = Object.prototype.hasOwnProperty;
  function copie(x) { return x == null ? x : JSON.parse(JSON.stringify(x)); }
  function maintenant() { return new Date().toISOString(); }

  /* ----------------------------------------------------------
   *  1. localStorage
   * ---------------------------------------------------------- */
  var CLE_LS = 'stockage-' + Demo.vue;
  function carte() { var c = Demo.lire(CLE_LS, {}); return (c && typeof c === 'object') ? c : {}; }
  var faux = {
    getItem: function (k) { var c = carte(); return aPropre.call(c, k) ? c[k] : null; },
    setItem: function (k, v) {
      var c = carte(), ancien = aPropre.call(c, k) ? c[k] : null;
      c[String(k)] = String(v); Demo.ecrire(CLE_LS, c);
      raconter(String(k), ancien, String(v));
    },
    removeItem: function (k) { var c = carte(); delete c[k]; Demo.ecrire(CLE_LS, c); },
    key: function (i) { var t = Object.keys(carte()); return i >= 0 && i < t.length ? t[i] : null; },
    clear: function () { Demo.ecrire(CLE_LS, {}); }
  };
  Object.defineProperty(faux, 'length', { get: function () { return Object.keys(carte()).length; } });

  /* ----------------------------------------------------------
   *  2. indexedDB : juste ce qu'utilise padago-eleve.js
   *     (open → transaction('photos') → put / get)
   * ---------------------------------------------------------- */
  var CLE_PH = 'photos-' + Demo.vue, PHOTOS = {};
  function versDataURL(blob) {
    return new Promise(function (ok) {
      var r = new FileReader();
      r.onload = function () { ok(r.result); }; r.onerror = function () { ok(null); };
      r.readAsDataURL(blob);
    });
  }
  function versBlob(u) {
    var m = /^data:([^;,]+);base64,(.*)$/.exec(u || '');
    if (!m) return null;
    var bin = atob(m[2]), a = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return new Blob([a], { type: m[1] });
  }
  function transaction() {
    var t = { oncomplete: null, onerror: null };
    t.objectStore = function () {
      return {
        put: function (blob, cle) {
          PHOTOS[cle] = blob;
          versDataURL(blob).then(function (u) {
            if (u) { var p = Demo.lire(CLE_PH, {}); p[cle] = u; Demo.ecrire(CLE_PH, p); }
            setTimeout(function () { if (t.oncomplete) t.oncomplete(); }, 0);
          });
        },
        get: function (cle) {
          var r = { result: undefined, onsuccess: null, onerror: null };
          setTimeout(function () {
            r.result = PHOTOS[cle] || versBlob(Demo.lire(CLE_PH, {})[cle]) || undefined;
            if (r.onsuccess) r.onsuccess();
          }, 0);
          return r;
        }
      };
    };
    return t;
  }
  var fauxIDB = {
    open: function () {
      var r = { result: { transaction: transaction, createObjectStore: function () {} }, onsuccess: null, onerror: null, onupgradeneeded: null };
      setTimeout(function () { if (r.onsuccess) r.onsuccess(); }, 0);
      return r;
    }
  };

  var detourne = false;
  try {
    Object.defineProperty(global, 'localStorage', { configurable: true, enumerable: true, get: function () { return faux; } });
    Object.defineProperty(global, 'indexedDB', { configurable: true, enumerable: true, get: function () { return fauxIDB; } });
    detourne = (global.localStorage === faux) && (global.indexedDB === fauxIDB);
  } catch (e) { detourne = false; }

  /* ----------------------------------------------------------
   *  3. fetch
   * ---------------------------------------------------------- */
  var vraiFetch = global.fetch.bind(global);
  global.fetch = function (u, o) {
    var s = typeof u === 'string' ? u : (u && u.url) || '';
    if (/^pads\//.test(s)) return vraiFetch(RACINE + s, o);
    if (/^https?:/i.test(s) && s.indexOf(location.origin + '/') !== 0) {
      return Promise.reject(new TypeError('Failed to fetch'));
    }
    return vraiFetch(u, o);
  };

  /* ----------------------------------------------------------
   *  4. La fausse base (bdd/schema/030, table padago_pads)
   * ---------------------------------------------------------- */
  function base() { var b = Demo.lire('base', null); return (b && Array.isArray(b.pads)) ? b : null; }
  function ligne(b, champ, v) { return b ? b.pads.filter(function (p) { return p[champ] === v; })[0] : null; }
  var pret = Promise.resolve();

  function amorcer(P) {
    if (base()) return Promise.resolve();
    return vraiFetch(RACINE + 'pads/tuto.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (t) {
      t.id = ID_BROUILLON; t.sel = SEL;
      return P.publier(t).then(function (pub) {
        if (base()) return;    // l'autre vue a amorcé pendant ce temps
        Demo.ecrire('base', { pads: [{ id: ID, slug: SLUG, titre: t.titre, maj_le: maintenant(), copiable: true, brouillon: t, publie: pub }] });
      });
    });
  }

  function refus(m) { return function () { return Promise.reject(new Error(m)); }; }
  var PAS_DE_COMPTE = 'Dans la démo, l’autrice fictive est déjà connectée.';

  function brancherApi() {
    var P = global.Padago, Api = P.Api;
    pret = amorcer(P).catch(function (e) { if (global.console) console.warn('[démo] pad tuto illisible', e); });
    var fausse = {
      connecte: function () { return true; },
      email: function () { return 'autrice.fictive@demo'; },
      seConnecter: refus(PAS_DE_COMPTE), creerCompte: refus(PAS_DE_COMPTE),
      motDePassePerdu: refus(PAS_DE_COMPTE), changerMotDePasse: refus(PAS_DE_COMPTE),
      accepterInvitation: refus(PAS_DE_COMPTE),
      adopterRetourMail: function () { return null; },
      deconnecter: function () { Demo.evenement('En vrai, la session de l’autrice se ferme ici. La démo la garde ouverte.'); },
      suisAuteur: function () { return pret.then(function () { return true; }); },
      mesPads: function () {
        return pret.then(function () {
          return (base() || { pads: [] }).pads.slice()
            .sort(function (a, b) { return a.maj_le < b.maj_le ? 1 : -1; })
            .map(function (p) { return { id: p.id, slug: p.slug, titre: p.titre, maj_le: p.maj_le, copiable: p.copiable }; });
        });
      },
      lirePad: function (id) { return pret.then(function () { return copie(ligne(base(), 'id', id)); }); },
      creerPad: function (l) {
        return pret.then(function () {
          var b = base() || { pads: [] };
          var n = { id: 'demo-' + P.aleatoire(8), slug: l.slug, titre: l.titre, maj_le: maintenant(),
                    copiable: l.copiable !== false, brouillon: l.brouillon, publie: l.publie };
          b.pads.push(n); Demo.ecrire('base', b);
          return copie(n);
        });
      },
      enregistrerPad: function (id, champs) {
        return pret.then(function () {
          var b = base(), l = ligne(b, 'id', id);
          if (!l) throw new Error('Pad introuvable.');
          Object.keys(champs).forEach(function (k) { if (champs[k] !== undefined) l[k] = champs[k]; });
          l.maj_le = maintenant(); Demo.ecrire('base', b);
          Demo.evenement('Enregistré : la version élève est à jour, ses codes remplacés par leur empreinte. L’élève la voit en rechargeant le pad (↻ à droite).');
        });
      },
      supprimerPad: function (id) {
        return pret.then(function () {
          var b = base(); if (!b) return;
          b.pads = b.pads.filter(function (p) { return p.id !== id; }); Demo.ecrire('base', b);
          Demo.evenement('Pad supprimé : son lien élève ne mène plus à rien.');
        });
      },
      /* padago_copier : un pad copiable, ou un pad de l'autrice (ici, tous) */
      copierPad: function (slug) { return pret.then(function () { var l = ligne(base(), 'slug', slug); return l ? copie(l.brouillon) : null; }); },
      /* padago_lire : la version publiée seulement */
      lirePublie: function (slug) { return pret.then(function () { var l = ligne(base(), 'slug', slug); return l && l.publie ? copie(l.publie) : null; }); },
      monUid: function () { return 'autrice-demo'; },
      occupation: function () { return pret.then(function () { return { total: 0, pads: {} }; }); },
      envoyerFichier: function () {
        Demo.evenement('En vrai, le fichier rejoint l’espace de l’autrice (10 Mo par fichier, 300 Mo en tout). La démo n’envoie rien.');
        return Promise.reject(new Error('Dans la démo, aucun fichier ne part.'));
      },
      fichiersDuPad: function () { return Promise.resolve([]); },
      effacerFichiers: function () { return Promise.resolve([]); },
      copierFichier: function () { return Promise.resolve(); }
    };
    Object.keys(fausse).forEach(function (k) { Api[k] = fausse[k]; });
  }

  /* ----------------------------------------------------------
   *  Ce qui se passe sur la tablette, raconté sous les cadres
   *  (lu dans ce que le vrai script écrit : rien d'autre ne bouge)
   * ---------------------------------------------------------- */
  function raconter(k, ancien, nouveau) {
    if (Demo.vue !== 'eleve') return;
    if (k === 'padago.eleve') {
      if (ancien !== nouveau) Demo.evenement('Prénom gardé sur la tablette : il n’est envoyé nulle part.');
      return;
    }
    if (k.indexOf('padago.prog.') !== 0) return;
    var a = {}, n = {};
    try { a = JSON.parse(ancien || 'null') || {}; n = JSON.parse(nouveau) || {}; } catch (e) { return; }
    var ac = a.colonnes || {}, nc = n.colonnes || {}, af = a.coffres || {}, nf = n.coffres || {};
    var texte = '';
    Object.keys(nc).forEach(function (id) {
      if (nc[id] === ac[id]) return;
      if (nc[id] === 'deposee') texte = 'Dépôt gardé sur la tablette de l’élève : rien n’est envoyé, l’autrice n’en voit rien à gauche.';
      else if (nc[id] === 'a_reprendre') texte = '« À reprendre » : le mot de la professeure reste sur la tablette de l’élève.';
      else if (nc[id] === 'validee' && ac[id] === 'deposee') texte = 'Validé : la professeure a tapé son code maître sur la tablette de l’élève, sans serveur.';
      else if (nc[id] === 'validee') texte = 'Cadenas ouvert : le code est vérifié sur la tablette, sans serveur.';
    });
    Object.keys(nf).forEach(function (id) {
      if (!af[id]) texte = 'Coffre ouvert : la médaille rejoint la vitrine de l’élève, sur sa tablette.';
    });
    if (texte) Demo.evenement(texte);
  }

  /* ----------------------------------------------------------
   *  Propre à chaque vue
   * ---------------------------------------------------------- */
  function vueProf() {
    /* On arrive dans l'éditeur du dernier pad ouvert. */
    if (!location.hash) history.replaceState(null, '', location.pathname + location.search + '#pad=' + Demo.lire('dernierPad', ID));
    global.addEventListener('hashchange', function () {
      var m = /^#pad=([\w-]+)/.exec(location.hash); if (m) Demo.ecrire('dernierPad', m[1]);
    });
    /* « 👁 Tester comme un élève » ouvre en vrai un nouvel onglet
       (pad.html?apercu=1) : ici, l'aperçu s'ouvre dans la vue élève. */
    var vraiOpen = global.open;
    global.open = function (url) {
      if (/pad\.html\?apercu=1/.test(String(url))) {
        var brut = faux.getItem('padago.apercu');
        if (brut) {
          Demo.ecrire('apercu', { brouillon: JSON.parse(brut), le: Date.now() });
          Demo.evenement('Aperçu : à droite, le pad tel que l’élève le verra, sans rien garder. En vrai, il s’ouvre dans un nouvel onglet.');
        }
        return null;
      }
      return vraiOpen.apply(global, arguments);
    };
    /* « Vue élève » (liste des pads) : la tablette de droite ouvre ce pad. */
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="pad.html?p="]');
      if (!a) return;
      e.preventDefault();
      var slug = (/[?&]p=([a-z0-9]+)/i.exec(a.getAttribute('href')) || [])[1];
      if (!slug) return;
      Demo.ecrire('padEleve', slug);
      Demo.evenement('À droite, la tablette de l’élève ouvre ce pad. En vrai : par son lien ou son QR code.');
    }, true);
  }

  function vueEleve() {
    var q = new URLSearchParams(location.search);
    var apercu = q.get('apercu') === '1';
    if (!apercu && !q.get('p') && !q.get('f')) {
      q.set('p', Demo.lire('padEleve', SLUG));
      history.replaceState(null, '', location.pathname + '?' + q.toString() + location.hash);
    }
    Demo.ecouter('apercu', function (v, distant) {
      if (!distant || !v || !v.brouillon) return;
      faux.setItem('padago.apercu', JSON.stringify(v.brouillon));
      location.replace('eleve.html?vue=eleve&apercu=1');
    });
    Demo.ecouter('padEleve', function (slug, distant) {
      if (distant && slug) location.replace('eleve.html?vue=eleve&p=' + encodeURIComponent(slug));
    });
    /* Les commandes propres à la démo : en vrai, l'élève recharge avec
       le bouton du navigateur, et ferme l'onglet de l'aperçu. */
    function commandes() {
      var z = document.createElement('div');
      z.className = 'demo-commandes';
      z.innerHTML = '<button type="button" data-recharger title="En vrai : le bouton ↻ du navigateur">↻ Recharger le pad</button>'
        + (apercu ? '<button type="button" data-quitter title="En vrai : fermer l’onglet de l’aperçu">← Quitter l’aperçu</button>' : '');
      document.body.appendChild(z);
      z.querySelector('[data-recharger]').addEventListener('click', function () { location.reload(); });
      var qt = z.querySelector('[data-quitter]');
      if (qt) qt.addEventListener('click', function () { location.replace('eleve.html?vue=eleve'); });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', commandes); else commandes();
  }

  /* ----------------------------------------------------------
   *  Chargement des vrais scripts, l'un après l'autre
   * ---------------------------------------------------------- */
  function demarrer(liste) {
    if (Demo.redirection) return;
    if (!detourne) {
      if (global.console) console.warn('[démo] stockage non détourné : Padago n’est pas chargé.');
      return;
    }
    /* Dans le cadre de la fiche, le focus que pose le vrai script (le champ
       du prénom, à l'ouverture) ferait défiler toute la fiche jusqu'à la
       démo : on le pose sans défilement. */
    if (Demo.dansCadre) {
      var vraiFocus = global.HTMLElement.prototype.focus;
      global.HTMLElement.prototype.focus = function (o) { return vraiFocus.call(this, o || { preventScroll: true }); };
    }
    if (Demo.vue === 'prof') vueProf(); else vueEleve();
    (function suivant(i) {
      if (i >= liste.length) return;
      var s = document.createElement('script');
      s.src = liste[i];
      s.onload = function () {
        if (/padago-commun\.js/.test(liste[i])) brancherApi();
        suivant(i + 1);
      };
      document.body.appendChild(s);
    })(0);
  }

  global.FauxPadago = { demarrer: demarrer, detourne: detourne, SLUG: SLUG };
})(window);
