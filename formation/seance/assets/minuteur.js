/* ============================================================
 *  minuteur.js — le temps de l'étape, et « c'est bientôt fini »
 *
 *  Chargé par projeter.html et par la tablette (participer.source.html).
 *  Le calcul vit dans Seance.temps() (seance.js) : le téléphone
 *  (telecommande.js) lit le même, donc les deux disent la même chose.
 *
 *  ÉCRAN    ce qui reste, dans le coin de l'en-tête (#s-minuteur) : jaune à
 *           deux minutes de la fin, saumon et « + » quand c'est dépassé.
 *  ALERTE   une étape qui porte options.alerte { a: minutes, titre, texte }
 *           l'affiche à l'écran et sur les tablettes à cette minute-là.
 *           {n} : les minutes qui restent. ecran: false : tablettes seulement.
 *  FICHES   pendant la balade, la tablette est sur une fiche, dans un autre
 *           onglet, et celui de la séance dort : on lui laisse l'heure de
 *           l'alerte dans localStorage['formation.seance.alerte'], et
 *           ../../assets/seance-pont.js l'affiche là-bas.
 * ============================================================ */
(function () {
  'use strict';
  var S = window.Seance;
  if (!S || !S.temps) return;
  var CLE = 'formation.seance.alerte', pose = '', fermee = '', boite = null;

  function alerteDe(t) {
    var a = t && t.etape && t.etape.options && t.etape.options.alerte;
    if (!a || !t.duree || (a.ecran === false && S.role === 'projeter')) return null;
    return { cle: t.etape.id + t.debut, quand: t.debut + a.a * 60000, fin: t.debut + t.duree * 1000,
      titre: String(a.titre || ''), texte: String(a.texte || '') };
  }
  /* le même calcul est dans seance-pont.js, pour les fiches */
  function titreDe(a) {
    var n = Math.max(1, Math.ceil((a.fin - Date.now()) / 60000));
    return a.titre.replace('{n}', n).replace('minutes', n > 1 ? 'minutes' : 'minute');
  }
  function horloge(s) { s = Math.abs(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }

  /* l'heure passée, l'alerte s'efface : le minuteur suffit (les fiches, elles, disent de revenir) */
  function montrer(a) {
    var la = Date.now(), oui = !!a && la >= a.quand && la < a.fin && fermee !== a.cle;
    if (!oui) { if (boite) { boite.remove(); boite = null; } return; }
    if (boite) {
      var tt = titreDe(a), g = boite.querySelector('b');
      if (g.textContent !== tt) g.textContent = tt;
      return;
    }
    boite = document.createElement('div');
    boite.className = 's-bientot'; boite.setAttribute('role', 'status');
    boite.innerHTML = '<span aria-hidden="true">⏳</span><p><b>' + S.esc(titreDe(a)) + '</b> ' + S.esc(a.texte) + '</p>' +
      (S.role === 'participer' ? '<button type="button" aria-label="Fermer ce message">✕</button>' : '');
    var b = boite.querySelector('button');
    if (b) b.addEventListener('click', function () { fermee = a.cle; montrer(null); });
    (S.role === 'projeter' ? document.getElementById('s-cadre') : document.body).appendChild(boite);
  }
  function laisser(a) {                     // pour les onglets des fiches
    var v = a ? JSON.stringify({ salle: S.salle, quand: a.quand, fin: a.fin, titre: a.titre, texte: a.texte }) : '';
    if (v === pose) return;
    pose = v;
    try { if (v) localStorage.setItem(CLE, v); else localStorage.removeItem(CLE); } catch (e) { /* refusé */ }
  }

  function tic() {
    var t = S.role === 'projeter' || S.role === 'participer' ? S.temps() : null;
    var a = alerteDe(t);
    montrer(a);
    if (S.role === 'participer') return laisser(a);
    var m = document.getElementById('s-minuteur');
    if (!m) return;
    m.hidden = !t || !t.duree;
    if (m.hidden) return;
    var avant = t.ecoule < 0;
    m.querySelector('b').textContent = (avant ? 'dans ' : t.reste < 0 ? '+' : '') + horloge(avant ? t.ecoule : t.reste);
    m.classList.toggle('s-bientot-fini', !avant && t.reste >= 0 && t.reste <= 120);
    m.classList.toggle('s-depasse', t.reste < 0);
  }
  setInterval(tic, 500);
  S.surChangement(tic);
})();
