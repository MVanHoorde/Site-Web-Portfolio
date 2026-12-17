/* ============================================================
 *  seance-pont.js — le pont entre le hub et la séance du 18/12
 *  Chargé après formation.js : par decouvrir.html et fiche.html, et par
 *  formation.js sur les autres pages quand la tablette vient de la séance.
 *
 *  SANS SÉANCE, IL NE FAIT RIEN : ni message, ni affichage.
 *
 *  Une tablette est « dans une séance » quand on retrouve :
 *    - dans l'adresse : ?seance=<SALLE>&sp=<id> (&base=1), posés par
 *      les liens de la balade (seance/etapes/balade.js) ;
 *    - sinon dans sessionStorage['formation.seance.pont'] = { salle, p, base, t },
 *      posé par la tablette (seance/assets/traces.js) ou par une page
 *      précédente du hub ;
 *    - sinon dans les clés du noyau (seance/assets/seance.js) :
 *      'formation.seance.moi' (l'id) et 'formation.seance.<SALLE>.mes'.
 *  Au-delà de 12 heures, le pont s'oublie.
 *
 *  Ce qu'il fait alors : chaque fois que la liste « Ça me parle »
 *  change (événement 'formation-favoris' de formation.js, ou un autre
 *  onglet), il envoie la liste à la séance, comme une réponse de la
 *  balade : { k: 'rep', etape: 'balade', cle: 'coeurs', p, v: ['21', …] }
 *  sur BroadcastChannel('formation-seance-<SALLE>') — le transport local.
 *  Avec la base (?base=1), la tablette relaie depuis l'onglet de la
 *  séance (etapes/balade.js écoute localStorage['formation.favoris']) ;
 *  un envoi direct depuis le hub passera par window.SEANCE_PONT_ENVOYER
 *  (msg) si la page de la base le fournit un jour.
 *  Une pastille discrète dit que les ♥ vont à l'écran, sans nom, et
 *  ramène à la séance. La balade ouvre ces pages avec rel="opener" : l'onglet
 *  de la séance est alors toujours là, avec la mémoire de la tablette, et
 *  « ← La séance » ferme simplement celui-ci ; « Mon idée » ouvre le
 *  formulaire là-bas, brouillon compris. Sans onglet d'origine, les liens
 *  ouvrent la séance ici.
 *  Une page qui a son propre bouton de retour le marque data-pont-retour
 *  (seance/modeles/index.html) : pas de pastille, le pont montre ce bouton.
 *  Rien d'identifiant : un id tiré au hasard, des numéros de fiches (un
 *  ancien numéro devient celui de la fiche qui l'a repris : Formation.numero).
 * ============================================================ */
(function (global) {
  'use strict';
  var CLE_PONT = 'formation.seance.pont';
  var CLE_FAV = 'formation.favoris';
  var DUREE = 12 * 3600 * 1000;

  function lire(cle) {
    try { var t = global.sessionStorage.getItem(cle); return t ? JSON.parse(t) : null; } catch (e) { return null; }
  }
  function lireBrut(cle) { try { return global.sessionStorage.getItem(cle); } catch (e) { return null; } }
  function ecrire(cle, v) { try { global.sessionStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* refusé */ } }
  function salleOk(s) { s = String(s || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 16); return s || null; }
  function idOk(p) { p = String(p || ''); return /^p-[a-z0-9]{4,16}$/.test(p) ? p : null; }

  /* ---- retrouver la séance de cette tablette ---- */
  function trouver() {
    var q = new URLSearchParams(global.location.search);
    var s = salleOk(q.get('seance')), p = idOk(q.get('sp'));
    if (s && p) {
      var info = { salle: s, p: p, base: q.get('base') === '1', t: Date.now() };
      ecrire(CLE_PONT, info);
      /* la même tablette garde le même id si elle ouvre la séance dans cet onglet */
      if (!lireBrut('formation.seance.moi')) { try { global.sessionStorage.setItem('formation.seance.moi', p); } catch (e) { /* rien */ } }
      return info;
    }
    var x = lire(CLE_PONT);
    if (x && salleOk(x.salle) && idOk(x.p)) {
      if (x.t && Date.now() - x.t > DUREE) return null;
      return { salle: salleOk(x.salle), p: x.p, base: !!x.base, t: x.t || Date.now() };
    }
    /* repli : les clés du noyau */
    var moi = idOk(lireBrut('formation.seance.moi'));
    if (!moi) return null;
    var salle = null;
    try {
      var st = global.sessionStorage;
      for (var i = 0; i < st.length; i++) {
        var m = /^formation\.seance\.([A-Z0-9-]{1,16})\.mes$/.exec(st.key(i) || '');
        if (m) { salle = m[1]; break; }
      }
    } catch (e) { salle = null; }
    return salle ? { salle: salle, p: moi, base: false, t: Date.now() } : null;
  }

  if (global.FORMATION_PONT) return; // déjà chargé
  global.FORMATION_PONT = true;
  var info = trouver();
  if (!info) return; // pas de séance : rien du tout

  function favoris() {
    var l = [];
    try { l = JSON.parse(global.localStorage.getItem(CLE_FAV) || '[]'); } catch (e) { l = []; }
    var vus = {}, r = [], F = global.Formation;
    (Array.isArray(l) ? l : []).forEach(function (x) {
      var s = String(x == null ? '' : x).trim();
      if (!/^\d{1,2}$/.test(s)) return;
      s = s.length < 2 ? '0' + s : s;
      if (F && F.numero) s = F.numero(s);
      if (!vus[s]) { vus[s] = 1; r.push(s); }
    });
    return r.slice(0, 60);
  }

  var canal = null;
  try { canal = new BroadcastChannel('formation-seance-' + info.salle); } catch (e) { canal = null; }
  var dernier = null, minuterie = null;
  function envoyer(force) {
    var l = favoris(), s = JSON.stringify(l);
    if (!force && s === dernier) return;
    dernier = s;
    var msg = { k: 'rep', etape: 'balade', cle: 'coeurs', p: info.p, v: l, t: Date.now(), src: 'pont' };
    if (canal) { try { canal.postMessage(msg); } catch (e) { /* rien */ } }
    if (info.base && typeof global.SEANCE_PONT_ENVOYER === 'function') {
      try { global.SEANCE_PONT_ENVOYER(msg, info.salle); } catch (e) { /* rien */ }
    }
    signaler(l.length);
  }
  function plusTard() { clearTimeout(minuterie); minuterie = setTimeout(function () { envoyer(false); }, 400); }
  document.addEventListener('formation-favoris', plusTard);
  global.addEventListener('storage', function (e) { if (e.key === CLE_FAV) plusTard(); });
  /* une liste déjà là (marquée avant d'arriver ici) part aussi, une fois */
  setTimeout(function () { if (favoris().length) envoyer(false); else dernier = '[]'; }, 600);

  /* ---- le chemin du retour ---- */
  /* sur une fiche, l'idée part de celle-ci (formulaire « Mon idée ») */
  var FICHE = '';
  if (/(^|\/)fiche\.html$/.test(global.location.pathname)) {
    FICHE = String(new URLSearchParams(global.location.search).get('f') || '').replace(/\D/g, '').slice(0, 2);
    if (FICHE.length === 1) FICHE = '0' + FICHE;
    if (FICHE && global.Formation && global.Formation.numero) FICHE = global.Formation.numero(FICHE) || '';
  }
  var ici = (document.currentScript && document.currentScript.src) || '';
  function adresse(idee) {
    var q = [];
    if (info.salle !== 'DEMO') q.push('salle=' + encodeURIComponent(info.salle));
    if (info.base) q.push('base=1');
    if (idee) q.push('idee=1');
    if (idee && FICHE) q.push('depart=' + FICHE);
    var u = 'seance/participer.html' + (q.length ? '?' + q.join('&') : '');
    try { return ici ? new URL('../' + u, ici).href : u; } catch (e) { return u; }
  }
  /* l'onglet de la séance, s'il a ouvert celui-ci et qu'il y est toujours */
  function origine() {
    try {
      var o = global.opener;
      return o && !o.closed && o.Seance && o.Seance.role === 'participer' && o.Seance.salle === info.salle ? o : null;
    } catch (e) { return null; }
  }
  function revenir(ev, idee) {
    var o = origine();
    if (!o) return;                       // le lien fait son travail
    ev.preventDefault();
    try { if (idee && o.SeanceIdees && o.SeanceIdees.ouvrir) o.SeanceIdees.ouvrir(FICHE); } catch (e) { /* rien */ }
    try { o.focus(); } catch (e) { /* rien */ }
    global.close();
    /* l'onglet a refusé de se fermer : le lien prend le relais */
    setTimeout(function () { if (!global.closed && !document.hidden) global.location.href = adresse(idee); }, 700);
  }

  /* ---- la pastille : transparence, et le retour ---- */
  var pastille = null;
  function monter() {
    if (pastille || !document.body) return;
    var propre = document.querySelector('[data-pont-retour]');
    if (propre) {
      propre.href = adresse(false);
      propre.hidden = false;
      propre.addEventListener('click', function (ev) { revenir(ev, false); });
      return;
    }
    var style = document.createElement('style');
    style.textContent =
      '.f-pont{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));z-index:54;' +
      'display:flex;align-items:center;gap:.5rem;max-width:calc(100vw - 24px);box-sizing:border-box;padding:.35rem .4rem .35rem .8rem;' +
      'border-radius:999px;background:var(--ch-marine,#2A3058);color:#fff;font:600 .9rem/1.2 Inter,sans-serif;box-shadow:0 6px 18px rgba(20,24,50,.3)}' +
      '.f-pont-coeur{color:#ff8a92;font-size:1.1rem}' +
      '.f-pont-n{display:inline-block;min-width:1.4em;text-align:center;font-family:"Space Grotesk",Inter,sans-serif}' +
      '.f-pont a{display:inline-flex;align-items:center;min-height:44px;padding:0 .9rem;border-radius:999px;background:var(--ch-jaune,#FFCE44);' +
      'color:var(--ch-marine,#2A3058);text-decoration:none;font-weight:700;white-space:nowrap}' +
      '.f-pont a.f-pont-idee{background:rgba(255,255,255,.16);color:#fff;gap:.3rem}' +
      '.f-pont a:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
      '.f-pont.f-pont-bat .f-pont-coeur{animation:f-pont-bat .7s ease}' +
      '@keyframes f-pont-bat{0%,100%{transform:scale(1)}30%{transform:scale(1.4)}}' +
      '@media (prefers-reduced-motion:reduce){.f-pont.f-pont-bat .f-pont-coeur{animation:none}}' +
      'body:has(.acc-lecteur:not([hidden])) .f-pont{bottom:calc(max(16px,env(safe-area-inset-bottom)) + 68px)}' +
      '@media (max-width:560px){.f-pont-txt{display:none}}';
    document.head.appendChild(style);
    pastille = document.createElement('aside');
    pastille.className = 'f-pont';
    pastille.setAttribute('aria-label', 'Séance en cours');
    pastille.innerHTML = '<span class="f-pont-coeur" aria-hidden="true">♥</span>' +
      '<span class="f-pont-txt"><span class="f-pont-n" data-n>0</span> à l’écran, sans votre nom</span>' +
      '<a class="f-pont-idee" href="' + adresse(true) + '"><span aria-hidden="true">💡</span> ' + (FICHE ? 'J’y pense pour mon cours' : 'Mon idée') + '</a>' +
      '<a href="' + adresse(false) + '">← La séance</a>';
    document.body.appendChild(pastille);
    pastille.addEventListener('click', function (ev) {
      var a = ev.target.closest && ev.target.closest('a');
      if (a) revenir(ev, a.classList.contains('f-pont-idee'));
    });
    signaler(favoris().length, true);
  }
  function signaler(n, calme) {
    if (!pastille) return;
    var e = pastille.querySelector('[data-n]');
    if (e) e.textContent = n;
    if (!calme) { pastille.classList.remove('f-pont-bat'); void pastille.offsetWidth; pastille.classList.add('f-pont-bat'); }
  }
  /* « c'est bientôt fini » : l'heure vient de l'onglet de la séance
     (seance/assets/minuteur.js), qui dort pendant qu'on lit une fiche */
  var CLE_ALERTE = 'formation.seance.alerte', bande = null, fermee = 0;
  function alerte() {
    var a = null, la = Date.now();
    try { a = JSON.parse(global.localStorage.getItem(CLE_ALERTE) || 'null'); } catch (e) { a = null; }
    var oui = !!a && a.salle === info.salle && la >= a.quand && la < a.fin + 600000 && fermee !== a.quand;
    if (!oui) { if (bande) { bande.remove(); bande = null; } return; }
    var n = Math.max(1, Math.ceil((a.fin - la) / 60000));
    var titre = la >= a.fin ? 'C’est l’heure : revenez à la séance.' : String(a.titre).replace('{n}', n).replace('minutes', n > 1 ? 'minutes' : 'minute');
    if (bande) { var g = bande.querySelector('b'); if (g.textContent !== titre) g.textContent = titre; return; }
    if (!document.body) return;
    bande = document.createElement('div');
    bande.setAttribute('role', 'status');
    bande.style.cssText = 'position:fixed;z-index:56;left:50%;bottom:84px;transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:calc(100vw - 24px);' +
      'display:flex;align-items:center;gap:.8rem;padding:.7rem .7rem .7rem 1.2rem;border-radius:18px;background:var(--ch-jaune,#FFCE44);color:var(--ch-marine,#2A3058);' +
      'box-shadow:0 8px 28px rgba(20,24,50,.35);font:500 1.1rem/1.3 Inter,sans-serif';
    bande.innerHTML = '<span aria-hidden="true" style="font-size:1.7rem">⏳</span><p style="margin:0"><b></b> <span></span></p>' +
      '<button type="button" aria-label="Fermer ce message" style="flex:none;min-width:44px;min-height:44px;border:0;border-radius:50%;background:rgba(42,48,88,.12);color:inherit;font:700 1.1rem Inter,sans-serif;cursor:pointer">✕</button>';
    bande.querySelector('b').textContent = titre;
    bande.querySelector('p span').textContent = a.texte;
    bande.querySelector('button').addEventListener('click', function () { fermee = a.quand; alerte(); });
    document.body.appendChild(bande);
  }
  setInterval(alerte, 1000);
  global.addEventListener('storage', function (e) { if (e.key === CLE_ALERTE) alerte(); });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', monter); else monter();
})(window);
