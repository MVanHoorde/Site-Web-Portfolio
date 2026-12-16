/* ============================================================
 *  assets/tri-mots.js — Claude range les mots de la salle
 *  (window.SeanceTri), depuis la page du conducteur
 *
 *  L'appel part avec la session du tableau de bord (localStorage
 *  'snt.prof', tenue à jour par seance-supabase.js) vers la fonction
 *  seance-atelier, action « trier ». C'est la base qui vérifie que la
 *  session est celle du gestionnaire et qui compte le budget, à part de
 *  celui de l'atelier (bdd/schema/065). Une tablette ne peut pas trier.
 *
 *  API
 *    disponible()          vrai si la séance passe par la base et que la
 *                          session du tableau de bord est là
 *    trier(mots, champs)   → Promise<{ mot: idChamp }>
 *        mots    ['peur', …]  doublons et vides écartés ; un mot de plus
 *                de 40 caractères n'est pas envoyé ; par lots de 400
 *        champs  [{ id, nom, exemples: ['…'] }]  60 au plus ; id en
 *                lettres, chiffres, - et _ (« aucun » est réservé)
 *        Un mot que Claude ne sait pas ranger est absent du résultat.
 *        Rejet : une Error dont .message se montre telle quelle, et
 *        .code vaut HORS_BASE · SESSION · PAS_PRET · FORMAT · BUDGET ·
 *        FILE · REFUS · RESEAU · BASE · CLAUDE.
 *    dernier               { mots, ranges, cout, reste } du dernier tri, en
 *                          dollars (reste : sur les 25 $ du tri), ou null
 * ============================================================ */
(function (global) {
  'use strict';
  var CLE_PROF = 'snt.prof', LOT = 400, LETTRES = 40, DELAI = 60000;
  var MESSAGES = {
    HORS_BASE: 'Le tri par Claude marche seulement avec la base (?base=1).',
    SESSION: 'Connectez-vous au tableau de bord sur cet ordinateur, puis réessayez.',
    PAS_PRET: 'La fonction ne trouve pas de clé pour le tri.',
    FORMAT: 'La liste des mots ou des champs ne passe pas.',
    BUDGET: 'Le budget du tri est dépensé.',
    FILE: 'Claude est très demandé. Réessayez dans un instant.',
    REFUS: 'Claude a refusé de ranger ces mots.',
    RESEAU: 'Le réseau a coupé. Vous pouvez recommencer.',
    BASE: 'La base ne répond pas. A-t-elle reçu le fichier 065 ?',
    CLAUDE: 'Claude ne répond pas. Vous pouvez recommencer.'
  };
  function erreur(code) {
    var e = new Error(MESSAGES[code] || MESSAGES.CLAUDE);
    e.code = MESSAGES[code] ? code : 'CLAUDE';
    return e;
  }
  function acces() {
    if (!global.Seance || global.Seance.role === 'participer') return null;
    try { return global.SeanceBase && global.SeanceBase.atelier ? global.SeanceBase.atelier() : null; } catch (e) { return null; }
  }
  function session() {
    try {
      var s = JSON.parse(global.localStorage.getItem(CLE_PROF) || 'null');
      return s && s.access_token ? s : null;
    } catch (e) { return null; }
  }
  /* le conducteur relit la base toutes les 2 s et renouvelle la session au
     passage : un jeton périmé se remplace tout seul, on l'attend un peu */
  function jeton(essais) {
    var s = session();
    if (!s) return Promise.reject(erreur('SESSION'));
    if (Date.now() < Number(s.expires_at)) return Promise.resolve(s.access_token);
    if (essais <= 0) return Promise.reject(erreur('SESSION'));
    return new Promise(function (ok) { setTimeout(ok, 1500); }).then(function () { return jeton(essais - 1); });
  }
  function unLot(a, mots, champs) {
    return jeton(3).then(function (j) {
      var ctl = new AbortController(), h = setTimeout(function () { ctl.abort(); }, DELAI);
      return fetch(a.url, {
        method: 'POST', cache: 'no-store', credentials: 'omit', signal: ctl.signal,
        headers: { 'Content-Type': 'application/json', apikey: a.cle, Authorization: 'Bearer ' + j },
        body: JSON.stringify({ action: 'trier', mots: mots, champs: champs })
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          clearTimeout(h);
          if (!r.ok || !Array.isArray(d.paires)) throw erreur(d.refus || d.erreur || 'CLAUDE');
          return d;
        });
      }, function () { clearTimeout(h); throw erreur('RESEAU'); });
    });
  }

  var T = global.SeanceTri = {
    dernier: null,
    disponible: function () { return !!(acces() && session()); },
    trier: function (mots, champs) {
      var a = acces(), vus = {}, liste = [], resultat = {}, bilan = { mots: 0, ranges: 0, cout: 0, reste: null };
      if (!a) return Promise.reject(erreur('HORS_BASE'));
      (Array.isArray(mots) ? mots : []).forEach(function (m) {
        m = String(m == null ? '' : m);
        if (!m.trim() || m.length > LETTRES || vus['=' + m]) return;
        vus['=' + m] = true; liste.push(m);
      });
      if (!Array.isArray(champs) || !champs.length) return Promise.reject(erreur('FORMAT'));
      var propres = champs.map(function (c) { return { id: c.id, nom: c.nom, exemples: c.exemples || [] }; });
      bilan.mots = liste.length;
      return (function suivant(i) {
        if (i >= liste.length) { T.dernier = bilan; return Promise.resolve(resultat); }
        var lot = liste.slice(i, i + LOT);
        return unLot(a, lot, propres).then(function (d) {
          d.paires.forEach(function (x) { if (lot[x[0]] != null) { resultat[lot[x[0]]] = x[1]; bilan.ranges++; } });
          bilan.cout += Number(d.cout) || 0; bilan.reste = d.reste;
          return suivant(i + LOT);
        });
      })(0);
    }
  };
})(window);
