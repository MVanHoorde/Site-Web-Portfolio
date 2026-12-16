/* ============================================================
 *  assets/traces.js — les traces ANONYMES de la tablette
 *  (séance du 18/12 ; agent « engagement »).
 *
 *  Chargé par les trois pages de la séance ; n'agit que sur la
 *  tablette (participer.html). Compte, sur la tablette :
 *    - le temps passé (depuis la première ouverture de l'onglet) ;
 *    - le temps où la page était cachée, et le nombre de sorties
 *      (pendant Diapason et la balade, on sort « à ma demande » :
 *      compté à part, dans « ailleurs ») ;
 *    - le temps actif et inactif (inactif : aucun geste pendant 30 s) ;
 *    - le nombre de touches et de frappes (le NOMBRE seulement) ;
 *    - les étapes vues, celles où l'on a répondu, le nombre de réponses.
 *  Rien d'autre : aucun texte saisi, aucun historique fin, aucun nom.
 *
 *  Un résumé part régulièrement par Seance.repondre('traces', 'resume', {…})
 *  — toutes les 20 s en local, 60 s avec la base (?base=1 ou
 *  SEANCE_CONFIG.transport === 'supabase') — et aussitôt quand la
 *  page se cache ou quand l'étape « stats » commence.
 *  Repli si le noyau n'a pas Seance.repondre : le message part sur le
 *  BroadcastChannel local, comme une réponse ordinaire.
 *
 *  Expose window.SeanceTraces = { resume(), envoyer() } : l'étape
 *  « stats » s'en sert pour « Vos chiffres ».
 *
 *  Pose aussi sessionStorage['formation.seance.pont'] = { salle, p, base, t } :
 *  seance-pont.js (pages du hub) y retrouve la séance de la tablette.
 *
 *  Stockage : sessionStorage['formation.seance.<salle>.traces'] (l'onglet
 *  seulement : les compteurs survivent à un rechargement).
 *  Le texte de l'accueil (« Cette page compte votre temps et vos clics,
 *  sans votre nom ») : CONTRAT.md § 6.
 * ============================================================ */
(function (global) {
  'use strict';
  var S = global.Seance;
  if (!S) return;

  var INACTIF_MS = 30000;          // sans geste pendant 30 s : inactif
  var PERIODE_LOCALE = 20000;      // résumé toutes les 20 s en local
  var PERIODE_BASE = 60000;        // … et toutes les 60 s avec la base
  var TYPES_AILLEURS = { balade: 1 }; // sortir y est demandé (le quiz, lui, se joue dans la page)
  var EXCLUES = { traces: 1, idees: 1, reactions: 1 };          // pas des « activités »

  function lire(stock, cle, defaut) {
    try { var t = stock.getItem(cle); return t ? JSON.parse(t) : defaut; } catch (e) { return defaut; }
  }
  function ecrire(stock, cle, v) {
    try { stock.setItem(cle, JSON.stringify(v)); } catch (e) { /* plein ou refusé */ }
  }
  function modeBase() {
    try {
      if (new URLSearchParams(location.search).get('base') === '1') return true;
      var c = global.SEANCE_CONFIG;
      return !!(c && c.transport === 'supabase');
    } catch (e) { return false; }
  }

  /* une réponse hors de l'étape courante (noyau v2, sinon repli local) */
  var canalRepli = null;
  function repondreHors(etapeId, cle, v) {
    if (typeof S.repondre === 'function') { try { S.repondre(etapeId, cle, v); return; } catch (e) { /* repli */ } }
    try {
      if (!canalRepli) canalRepli = new BroadcastChannel('formation-seance-' + S.salle);
      canalRepli.postMessage({ k: 'rep', etape: etapeId, cle: cle, p: S.moi, v: v, t: Date.now() });
    } catch (e) { /* pas de canal : tant pis */ }
  }

  function vide() {
    return {
      v: 1, debut: Date.now(), tic: Date.now(), absent: null, absentType: '',
      actif: 0, inactif: 0, cache: 0, ailleurs: 0, sorties: 0, prevues: 0, plusLongue: 0,
      touches: 0, frappes: 0, reponses: 0, etapes: {}, vues: {}, parEtape: {}
    };
  }

  function lancer() {
    if (S.role !== 'participer') return;
    var CLE = 'formation.seance.' + S.salle + '.traces';
    var CLE_MES = 'formation.seance.' + S.salle + '.mes';
    var base = modeBase();
    var st = lire(sessionStorage, CLE, null);
    if (!st || st.v !== 1) st = vide();
    var dernierGeste = Date.now();
    var parSurReponse = typeof S.surReponse === 'function';

    /* pour seance-pont.js (pages du hub, même onglet ou onglet ouvert d'ici) */
    ecrire(sessionStorage, 'formation.seance.pont', { salle: S.salle, p: S.moi, base: base, t: Date.now() });

    function etapeCourante() {
      try { return S.etapeCourante ? S.etapeCourante() : null; } catch (e) { return null; }
    }
    function typeCourant() { var e = etapeCourante(); return e ? e.type || '' : ''; }
    function idCourant() { var e = etapeCourante(); return e ? e.id : ''; }
    function sauver() { ecrire(sessionStorage, CLE, st); }

    /* ---- absences : la page se cache (autre appli, autre onglet, écran verrouillé) ---- */
    function partir(maintenant) {
      if (st.absent) return;
      st.absent = maintenant || Date.now();
      var type = typeCourant(), id = idCourant();
      st.absentType = TYPES_AILLEURS[type] ? 'ailleurs' : 'cache';
      if (st.absentType === 'ailleurs') st.prevues++;
      else {
        st.sorties++;
        if (id) { var pe = st.parEtape[id] || (st.parEtape[id] = { c: 0, s: 0 }); pe.s++; }
      }
      st.absentEtape = id;
      sauver();
    }
    function revenir(maintenant) {
      if (!st.absent) return;
      var d = Math.max(0, Math.round(((maintenant || Date.now()) - st.absent) / 1000));
      if (st.absentType === 'ailleurs') st.ailleurs += d;
      else {
        st.cache += d;
        if (d > st.plusLongue) st.plusLongue = d;
        var id = st.absentEtape;
        if (id) { var pe = st.parEtape[id] || (st.parEtape[id] = { c: 0, s: 0 }); pe.c += d; }
      }
      st.absent = null; st.absentType = ''; st.absentEtape = '';
      st.tic = Date.now();
      sauver();
    }

    /* au chargement : une absence restée ouverte (onglet rechargé, page quittée) se referme */
    if (st.absent && !document.hidden) revenir(Date.now());
    st.tic = Date.now();

    /* ---- la seconde qui passe : actif ou inactif, quand la page est visible ---- */
    function tic() {
      var n = Date.now();
      if (document.hidden) { if (!st.absent) partir(n); st.tic = n; return; }
      if (st.absent) revenir(n);
      var dt = Math.min(2000, Math.max(0, n - st.tic)) / 1000;
      st.tic = n;
      if (n - dernierGeste < INACTIF_MS) st.actif += dt; else st.inactif += dt;
      var id = idCourant();
      if (id) st.vues[id] = 1;
      if (!parSurReponse) lireMes();
      sauver();
    }

    /* ---- gestes : on compte, on ne garde rien d'autre ---- */
    function geste() { dernierGeste = Date.now(); }
    document.addEventListener('pointerdown', function () { st.touches++; geste(); }, { passive: true, capture: true });
    document.addEventListener('keydown', function () { st.frappes++; geste(); }, { passive: true, capture: true });
    ['scroll', 'wheel', 'touchmove'].forEach(function (t) {
      document.addEventListener(t, geste, { passive: true, capture: true });
    });

    /* ---- réponses ---- */
    function lireMes() {
      var mes = lire(sessionStorage, CLE_MES, {}), n = 0;
      Object.keys(mes || {}).forEach(function (eid) {
        if (EXCLUES[eid]) return;
        var k = Object.keys(mes[eid] || {}).length;
        if (k) { st.etapes[eid] = 1; n += k; }
      });
      if (n > st.reponses) st.reponses = n;
    }
    if (parSurReponse) {
      try {
        S.surReponse(function (etapeId, cle) {
          if (EXCLUES[etapeId]) return;
          st.reponses++;
          st.etapes[etapeId] = 1;
          geste();
          sauver();
        });
      } catch (e) { parSurReponse = false; }
    }

    /* ---- le résumé ---- */
    function s(x) { return Math.round(x || 0); }
    function resume() {
      var n = Date.now(), cache = st.cache, ailleurs = st.ailleurs, plusLongue = st.plusLongue;
      if (st.absent) { // absence en cours : comptée jusqu'à maintenant
        var d = Math.round((n - st.absent) / 1000);
        if (st.absentType === 'ailleurs') ailleurs += d; else { cache += d; plusLongue = Math.max(plusLongue, d); }
      }
      var parEtape = {};
      Object.keys(st.parEtape).forEach(function (id) {
        var pe = st.parEtape[id];
        if (pe && (pe.c || pe.s)) parEtape[id] = { c: s(pe.c), s: pe.s || 0 };
      });
      return {
        v: 1,
        total: s((n - st.debut) / 1000),
        actif: s(st.actif), inactif: s(st.inactif),
        cache: s(cache), ailleurs: s(ailleurs),
        sorties: st.sorties, prevues: st.prevues, plusLongue: s(plusLongue),
        touches: st.touches, frappes: st.frappes, reponses: st.reponses,
        etapes: Object.keys(st.etapes), vues: Object.keys(st.vues),
        parEtape: parEtape
      };
    }
    var dernierEnvoi = 0;
    function envoyer(force) {
      var n = Date.now();
      if (!force && n - dernierEnvoi < (base ? 15000 : 4000)) return;
      dernierEnvoi = n;
      repondreHors('traces', 'resume', resume());
    }

    setInterval(tic, 1000);
    var periode = base ? PERIODE_BASE : PERIODE_LOCALE;
    /* un premier envoi décalé au hasard (200 tablettes ne frappent pas toutes ensemble) */
    setTimeout(function () { envoyer(true); setInterval(function () { envoyer(true); }, periode); },
      Math.round(3000 + Math.random() * (base ? 30000 : 4000)));

    document.addEventListener('visibilitychange', function () {
      var n = Date.now();
      if (document.hidden) { partir(n); envoyer(false); } else { revenir(n); dernierGeste = n; }
    });
    global.addEventListener('pagehide', function () { partir(Date.now()); envoyer(false); });

    /* l'étape « stats » commence : un résumé frais tout de suite (décalé avec la base) */
    var dejaStats = false;
    function surveillerEtape() {
      var t = typeCourant();
      if (t === 'stats' && !dejaStats) {
        dejaStats = true;
        setTimeout(function () { envoyer(true); }, base ? Math.round(Math.random() * 5000) : 300);
      } else if (t !== 'stats') dejaStats = false;
    }
    if (typeof S.surEtape === 'function') { try { S.surEtape(surveillerEtape); } catch (e) { /* poll */ } }
    setInterval(surveillerEtape, 1500);

    global.SeanceTraces = { resume: resume, envoyer: function () { envoyer(true); } };
  }

  /* Seance.demarrer() est appelé en fin de page : on attend qu'il l'ait été */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lancer);
  else setTimeout(lancer, 0);
})(window);
