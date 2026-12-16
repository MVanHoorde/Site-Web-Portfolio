/* ============================================================
 *  etapes/avis.js — « Votre avis » : le retour sur la séance, en bonus,
 *  après « Une dernière chose… » (demande de Loïc, 16/12/2026).
 *
 *  TABLETTE : quatre questions en touches rapides, puis « Autre remarque ».
 *  PROJECTION (ctx.etat.vue) : 0 l'invitation et le nombre d'avis reçus ;
 *    1 le résumé, seulement si Loïc avance. Les remarques écrites n'y
 *    paraissent jamais.
 *  CONDUCTEUR : les totaux, les remarques, l'export CSV.
 *  RÉPONSES : 'note' et 'rythme' (un id), 'utile' et 'maintenant' (des
 *    listes d'id), 'remarque' (un texte). Sans nom.
 *  Questions et choix : QUESTIONS, ci-dessous. Les id servent de clés : ne
 *  pas les changer après la séance.
 * ============================================================ */
(function () {
  'use strict';
  if (!window.Seance || !window.Seance.enregistrer) return;
  var S = window.Seance, esc = S.esc, R = window.SeanceReactions;
  var QUESTIONS = [
    { id: 'note', titre: 'Cette séance, pour vous ?', un: true, choix: [
      ['ennui', '😴', 'Ennuyeuse'], ['bof', '😐', 'Bof'], ['bien', '🙂', 'Bien'], ['tres', '😃', 'Très bien'], ['super', '🤩', 'Géniale']] },
    { id: 'rythme', titre: 'Le rythme ?', un: true, choix: [
      ['lent', '🐢', 'Trop lent'], ['juste', '👌', 'Juste bien'], ['rapide', '🐇', 'Trop rapide']] },
    { id: 'utile', titre: 'Le plus utile ?', choix: [
      ['produis', '🛠️', 'Comment je produis'], ['quiz', '🎯', 'Le quiz'], ['mots', '🗂️', 'Les mots de l’IA'],
      ['balade', '🧭', 'La balade'], ['essais', '🧪', 'Les essais'], ['echanges', '💬', 'Les échanges']] },
    { id: 'maintenant', titre: 'Et maintenant ?', choix: [
      ['essaie', '🚀', 'J’essaie bientôt'], ['atelier', '🤝', 'Je veux un atelier'], ['doute', '🤔', 'J’ai encore des doutes'], ['non', '🙅', 'Pas pour moi']] }
  ];
  function compter(ctx) {
    var c = {}, qui = {}, n = 0;
    QUESTIONS.forEach(function (q) {
      c[q.id] = {};
      ctx.reponses(q.id).forEach(function (r) {
        var l = q.un ? [r.v] : (Array.isArray(r.v) ? r.v : []), vu = false;
        l.forEach(function (id) { if (q.choix.some(function (x) { return x[0] === id; })) { c[q.id][id] = (c[q.id][id] || 0) + 1; vu = true; } });
        if (vu && !qui[r.p]) { qui[r.p] = 1; n++; }
      });
    });
    return { c: c, n: n };
  }
  function vue(ctx) { return Number(ctx.etat && ctx.etat.vue) === 1 ? 1 : 0; }

  function projeter(el, ctx) {
    var der = -1;
    el.classList.add('s-monavis');
    function maj() {
      var v = vue(ctx), x = compter(ctx);
      if (v !== der) {
        der = v;
        el.innerHTML = v === 0
          ? '<div class="s-monavis-scene s-monavis-v0"><p class="s-monavis-ic" aria-hidden="true">🙏</p><h2>Votre avis, en une minute</h2><p class="s-monavis-sous">Sur votre tablette, sans votre nom. Vous pouvez tout dire.</p><p class="s-monavis-n"><b data-n>0</b> <span data-l>avis reçu</span></p></div>'
          : '<div class="s-monavis-scene s-monavis-v1">' + QUESTIONS.map(function (q) {
              return '<section class="s-monavis-' + q.id + '"><h3>' + esc(q.titre) + '</h3><ul>' + q.choix.map(function (c) {
                return '<li data-id="' + q.id + '.' + c[0] + '"><span aria-hidden="true">' + c[1] + '</span><b>' + esc(c[2]) + '</b><i><u></u></i><em></em></li>';
              }).join('') + '</ul></section>';
            }).join('') + '</div>';
      }
      if (v === 0) {
        el.querySelector('[data-n]').textContent = x.n;
        el.querySelector('[data-l]').textContent = 'avis reçu' + (x.n > 1 ? 's' : '');
        return;
      }
      QUESTIONS.forEach(function (q) {
        var max = q.choix.reduce(function (m, c) { return Math.max(m, x.c[q.id][c[0]] || 0); }, 0);
        q.choix.forEach(function (c) {
          var li = el.querySelector('[data-id="' + q.id + '.' + c[0] + '"]'), k = x.c[q.id][c[0]] || 0;
          li.querySelector('u').style.width = (max ? 100 * k / max : 0) + '%';
          li.querySelector('em').textContent = k;
          li.classList.toggle('s-monavis-tete', k > 0 && k === max);
        });
      });
    }
    maj(); ctx.surChangement(maj); ctx.surEtat(maj);
  }

  function participer(el, ctx) {
    var rep = {};
    QUESTIONS.forEach(function (q) { var v = ctx.maReponse(q.id); rep[q.id] = q.un ? (v ? [v] : []) : (Array.isArray(v) ? v.slice() : []); });
    el.innerHTML = '<div class="s-monavis-tab"><h1>Votre avis</h1><p class="s-monavis-tab-sous" role="status" data-statut></p>' + QUESTIONS.map(function (q) {
      return '<fieldset class="s-monavis-q-' + q.id + '"><legend>' + esc(q.titre) + (q.un ? '' : ' <small>plusieurs choix</small>') + '</legend><div>' + q.choix.map(function (c) {
        return '<button type="button" data-q="' + q.id + '" data-c="' + c[0] + '" aria-pressed="' + (rep[q.id].indexOf(c[0]) >= 0) + '"><span aria-hidden="true">' + c[1] + '</span><b>' + esc(c[2]) + '</b></button>';
      }).join('') + '</div></fieldset>';
    }).join('') + (R ? R.champ(ctx, 'remarque', 'Autre remarque', 'Ce qui a marché, ce qui a raté, ce qui manque…') : '') + '</div>';
    var st = el.querySelector('[data-statut]');
    function dire() { st.textContent = QUESTIONS.some(function (q) { return rep[q.id].length; }) ? 'C’est noté ✓ Merci !' : 'Sans votre nom. Loïc lit tout.'; }
    dire();
    if (R) R.lierChamps(el, ctx);
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-q]'); if (!b) return;
      var q = QUESTIONS.filter(function (x) { return x.id === b.getAttribute('data-q'); })[0], c = b.getAttribute('data-c'), l = rep[q.id], i = l.indexOf(c);
      if (q.un) l = rep[q.id] = i >= 0 ? [] : [c]; else if (i >= 0) l.splice(i, 1); else l.push(c);
      [].forEach.call(el.querySelectorAll('[data-q="' + q.id + '"]'), function (x) { x.setAttribute('aria-pressed', String(l.indexOf(x.getAttribute('data-c')) >= 0)); });
      ctx.repondre(q.id, q.un ? (l[0] || null) : l.slice());
      dire();
    });
  }

  function conducteur(el, ctx) {
    function maj() {
      var x = compter(ctx), v = vue(ctx), l = R ? R.remarques(ctx, ['remarque']) : [];
      el.innerHTML = '<div class="s-monavis-cond"><p><b>' + x.n + '</b> avis · à l’écran : ' +
        '<button type="button" data-vue="0" aria-pressed="' + (v === 0) + '">L’invitation</button> <button type="button" data-vue="1" aria-pressed="' + (v === 1) + '">Le résumé</button></p>' +
        '<ul class="s-monavis-c-liste">' + QUESTIONS.map(function (q) {
          return '<li><b>' + esc(q.titre) + '</b> ' + q.choix.map(function (c) { return '<span>' + c[1] + ' ' + esc(c[2]) + ' <b>' + (x.c[q.id][c[0]] || 0) + '</b></span>'; }).join('') + '</li>';
        }).join('') + '</ul>' + (R ? R.htmlRemarques(l) : '') +
        (ctx.vueProjetee ? '' : '<p><button type="button" data-csv>Exporter les avis en CSV</button></p>') + '</div>';
    }
    function csv() {
      var parP = {}, num = 0;
      QUESTIONS.map(function (q) { return q.id; }).concat('remarque').forEach(function (cle) {
        ctx.reponses(cle).forEach(function (r) { (parP[r.p] || (parP[r.p] = { n: ++num }))[cle] = r.v; });
      });
      function nom(q, v) { return (Array.isArray(v) ? v : v ? [v] : []).map(function (id) { var c = q.choix.filter(function (x) { return x[0] === id; })[0]; return c ? c[2] : id; }).join(' | '); }
      R.telecharger('avis-' + S.salle, [['avis'].concat(QUESTIONS.map(function (q) { return q.titre; }), 'remarque')].concat(Object.keys(parP).map(function (p) {
        var o = parP[p]; return [o.n].concat(QUESTIONS.map(function (q) { return nom(q, o[q.id]); }), o.remarque || '');
      })));
    }
    maj();
    el.onclick = function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-csv')) csv();
      else if (b.hasAttribute('data-vue')) ctx.poser({ vue: Number(b.getAttribute('data-vue')) });
    };
    ctx.surChangement(maj); ctx.surEtat(maj);
  }

  var MOTS = ['Plus de temps pour essayer, s’il vous plaît.', 'Merci, ça donne envie.', 'J’aurais aimé un exemple en langues.', 'Un peu rapide au début.'];
  S.enregistrer('avis', {
    qrCoin: false,
    projeter: projeter, participer: participer, conducteur: conducteur,
    avancer: function (ctx) { if (vue(ctx)) return false; ctx.poser({ vue: 1 }); return true; },
    reculer: function (ctx) { if (!vue(ctx)) return false; ctx.poser({ vue: 0 }); return true; },
    simuler: function (p) {
      if (p.alea() > 0.72) return [];
      var t = 1500 + p.alea() * 15000, n = p.alea(), r = p.alea();
      var out = [['note', n < 0.04 ? 'ennui' : n < 0.12 ? 'bof' : n < 0.4 ? 'bien' : n < 0.8 ? 'tres' : 'super', t],
        ['rythme', r < 0.08 ? 'lent' : r < 0.7 ? 'juste' : 'rapide', t + 1500]];
      out.push(['utile', QUESTIONS[2].choix.filter(function (c, i) { return p.alea() < [0.45, 0.4, 0.3, 0.5, 0.35, 0.25][i]; }).map(function (c) { return c[0]; }), t + 3000]);
      out.push(['maintenant', QUESTIONS[3].choix.filter(function (c, i) { return p.alea() < [0.5, 0.35, 0.3, 0.06][i]; }).map(function (c) { return c[0]; }), t + 4500]);
      if (p.alea() < 0.08) out.push(['remarque', MOTS[Math.floor(p.alea() * MOTS.length)], t + 7000]);
      return out;
    },
    decrire: function (ctx) { return vue(ctx) ? 'Le résumé de vos avis sur la séance.' : 'Votre avis, en une minute, sur votre tablette, sans votre nom.'; }
  });
})();
