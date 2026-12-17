/* Étape « suite » : ce que Loïc propose après la séance, en un seul affichage.
 * Contenu : contenus/suite.js (SEANCE_SUITE).
 * Projection : l'enquête entière (pour quoi ; quand, combien de temps, à
 *   combien ; que trouver sur la page qui reste) et le QR code de cette page.
 *   Deux états (ctx.etat.i) : 0. les questions et le nombre de réponses ;
 *   1. les réponses, en barres et en nombres.
 * Tablette : toute l'enquête sur un écran, choix multiples.
 *   Réponses : « envies » (liste d'id), « format » ({quand, duree, comment :
 *   listes d'id}), « page » (liste d'id), « idee » (true : « J'ai déjà une
 *   idée », qui ouvre le formulaire d'assets/idees.js), « remarque » (un
 *   texte, qui n'arrive que sur le conducteur et le téléphone). */
(function () {
  'use strict';
  if (!window.Seance || !window.SEANCE_SUITE) return;
  var S = window.SEANCE_SUITE, F = S.formats || [], esc = Seance.esc, N = 2, R = window.SeanceReactions;
  function pos(ctx) { return ctx.etat && Number(ctx.etat.i) > 0 ? 1 : 0; }
  function adresse() { try { return new URL(S.reste.chemin, location.href).href; } catch (e) { return ''; } }
  function qr(u) {
    if (!window.qrcode || !u) return '';
    try {
      var g = window.qrcode(0, 'M'); g.addData(u); g.make();
      return g.createSvgTag({ cellSize: 8, margin: 2, scalable: true }).replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
    } catch (e) { return ''; }
  }
  /* { n: {cle: nombre}, qui: tablettes } ; cle = id, ou « quand.midi » */
  function compterEnvies(ctx, cle) {
    var n = {}, qui = 0;
    ctx.reponses(cle || 'envies').forEach(function (r) {
      if (!Array.isArray(r.v) || !r.v.length) return;
      qui++; r.v.forEach(function (id) { n[id] = (n[id] || 0) + 1; });
    });
    return { n: n, qui: qui };
  }
  function compterFormat(ctx) {
    var n = {}, qui = 0;
    ctx.reponses('format').forEach(function (r) {
      var v = r.v || {}, vu = false;
      F.forEach(function (f) {
        (Array.isArray(v[f.id]) ? v[f.id] : []).forEach(function (id) { vu = true; n[f.id + '.' + id] = (n[f.id + '.' + id] || 0) + 1; });
      });
      if (vu) qui++;
    });
    return { n: n, qui: qui };
  }
  function nbIdees(ctx) { return ctx.reponses('idee').filter(function (r) { return r.v; }).length; }

  /* les tablettes qui ont répondu à au moins une question */
  function repondants(ctx) {
    var p = {};
    ['envies', 'page', 'format'].forEach(function (cle) {
      ctx.reponses(cle).forEach(function (r) {
        var v = r.v, l = Array.isArray(v) ? v : v && typeof v === 'object' ? [].concat.apply([], F.map(function (f) { return v[f.id] || []; })) : [];
        if (l.length) p[r.p] = 1;
      });
    });
    return Object.keys(p).length;
  }
  function compte(n) { return n ? n + (n > 1 ? ' réponses' : ' réponse') : 'Sur votre tablette, sans votre nom.'; }

  function projeter(el, ctx) {
    el.classList.add('s-sui');
    if (ctx.reduireMouvement) el.classList.add('s-sui-calme');
    function li(id, icone, dedans, j) {
      return '<li data-id="' + esc(id) + '" style="--j:' + j + '"><i></i><span class="s-sui-icone" aria-hidden="true">' + esc(icone) + '</span>' + dedans + '<em></em></li>';
    }
    el.innerHTML = '<div class="s-sui-scene"><div class="s-sui-gauche"><header><h2 class="s-sui-titre">' + esc(S.titre) + '</h2><p class="s-sui-n" data-n></p></header>' +
      '<section><h3>' + esc(S.question) + '</h3><ul class="s-sui-tuiles">' + S.rendezvous.map(function (r, j) {
        return li(r.id, r.icone, '<div><b>' + esc(r.nom) + '</b><span>' + esc(r.detail) + '</span></div>', j);
      }).join('') + '</ul></section><div class="s-sui-formats">' + F.map(function (f, k) {
        return '<section><h3>' + esc(f.titre) + '</h3><ul>' + f.choix.map(function (c, j) { return li(f.id + '.' + c.id, c.icone, '<b>' + esc(c.nom) + '</b>', 6 + k + j); }).join('') + '</ul></section>';
      }).join('') + '</div><p class="s-sui-phrase" data-phrase></p></div>' +
      '<aside class="s-sui-reste"><h3>' + esc(S.reste.titre) + '</h3><div class="s-sui-qr" role="img" aria-label="QR code vers la page qui reste">' + qr(adresse()) + '</div><p>' + esc(S.reste.question) + '</p><ul>' +
      S.reste.points.map(function (p, j) { return li(p.id, p.icone, '<b>' + esc(p.texte) + '</b>', 10 + j); }).join('') + '</ul></aside></div>';
    /* les barres d'un groupe, à l'échelle du plus choisi ; celui-ci est cerclé */
    function remplir(cles, n, voir) {
      var max = 0;
      cles.forEach(function (c) { max = Math.max(max, n[c] || 0); });
      cles.forEach(function (c) {
        var x = el.querySelector('[data-id="' + c + '"]'), k = voir ? n[c] || 0 : 0;
        x.querySelector('i').style.setProperty('--part', k && max ? k / max : 0);
        x.querySelector('em').textContent = k || '';
        x.classList.toggle('s-sui-tete', k > 0 && k === max);
      });
    }
    function maj() {
      var voir = pos(ctx) === 1, f = compterFormat(ctx).n, k = nbIdees(ctx);
      remplir(S.rendezvous.map(function (r) { return r.id; }), compterEnvies(ctx).n, voir);
      F.forEach(function (x) { remplir(x.choix.map(function (c) { return x.id + '.' + c.id; }), f, voir); });
      remplir(S.reste.points.map(function (x) { return x.id; }), compterEnvies(ctx, 'page').n, voir);
      el.querySelector('[data-n]').textContent = compte(repondants(ctx));
      el.querySelector('[data-phrase]').textContent = voir && k ? '💡 ' + k + (k > 1 ? ' d’entre vous ont déjà une idée.' : ' d’entre vous a déjà une idée.') : S.phrase;
    }
    ctx.surChangement(maj);
    if (ctx.surEtat) ctx.surEtat(maj);
    maj();
  }

  function participer(el, ctx) {
    var rep = { envies: (ctx.maReponse('envies') || []).slice(), page: (ctx.maReponse('page') || []).slice() }, lu = ctx.maReponse('format') || {};
    F.forEach(function (f) { rep[f.id] = Array.isArray(lu[f.id]) ? lu[f.id].slice() : []; });
    function bouton(groupe, c) {
      return '<button type="button" data-g="' + esc(groupe) + '" data-id="' + esc(c.id) + '" aria-pressed="' + (rep[groupe].indexOf(c.id) >= 0) + '"><span aria-hidden="true">' + esc(c.icone) + '</span><b>' + esc(c.nom || c.texte) + '</b></button>';
    }
    function groupe(cle, titre, l, cl) { return '<fieldset class="' + (cl || '') + '"><legend>' + esc(titre) + '</legend><div>' + l.map(function (c) { return bouton(cle, c); }).join('') + '</div></fieldset>'; }
    el.innerHTML = '<div class="s-sui-tab"><div class="s-sui-tete-tab"><h1>' + esc(S.titre) + '</h1><p role="status" data-statut></p></div>' +
      groupe('envies', S.question, S.rendezvous, 's-sui-large') +
      '<div class="s-sui-groupes">' + F.map(function (f) { return groupe(f.id, f.titre, f.choix); }).join('') + groupe('page', S.reste.questionCourte || S.reste.question, S.reste.points) + '</div>' +
      (R ? R.champ(ctx, 'remarque') : '') +
      '<div class="s-sui-bas">' + (window.SeanceIdees && window.SeanceIdees.ouvrir ? '<button type="button" class="s-idees-bouton" data-idee><span aria-hidden="true">💡</span> ' + esc(S.idee) + '</button>' : '') +
      '<a class="s-sui-lien" href="' + esc(S.reste.chemin) + '" target="_blank" rel="opener"><span aria-hidden="true">📅</span> ' + esc(S.reste.lien || S.reste.titre) + '</a></div></div>';
    if (R) R.lierChamps(el, ctx);
    function dire() {
      var st = el.querySelector('[data-statut]'), un = Object.keys(rep).some(function (g) { return rep[g].length; });
      st.textContent = un ? S.merci : S.consigne;
      st.classList.toggle('s-sui-ok', un);
    }
    dire();
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-idee')) { ctx.repondre('idee', true); window.SeanceIdees.ouvrir(); return; }
      var g = b.getAttribute('data-g'), id = b.getAttribute('data-id'); if (!g) return;
      var l = rep[g], k = l.indexOf(id);
      if (k >= 0) l.splice(k, 1); else l.push(id);
      b.setAttribute('aria-pressed', String(k < 0));
      if (g === 'envies' || g === 'page') ctx.repondre(g, l.slice());
      else { var v = {}; F.forEach(function (f) { v[f.id] = rep[f.id].slice(); }); ctx.repondre('format', v); }
      dire();
    });
  }

  function conducteur(el, ctx) {
    function maj() {
      var e = compterEnvies(ctx), f = compterFormat(ctx), g = compterEnvies(ctx, 'page'), i = pos(ctx);
      el.innerHTML = '<div class="s-sui-cond"><p class="s-sui-c-vues">' + S.temps.map(function (t, j) {
          return '<button type="button" data-i="' + j + '" aria-pressed="' + (i === j) + '">' + esc(t) + '</button>';
        }).join('') + '</p><p class="s-sui-c-suit" data-rep="' + repondants(ctx) + '">' + esc(compte(repondants(ctx))) + '</p><div class="s-sui-c-cols"><section><h3>' + esc(S.question) + ' <small>' + e.qui + '</small></h3><ul>' +
        S.rendezvous.map(function (r) { return '<li>' + esc(r.icone + ' ' + r.nom) + ' : <b>' + (e.n[r.id] || 0) + '</b></li>'; }).join('') + '</ul></section>' +
        '<section><h3>Le format <small>' + f.qui + '</small></h3><ul>' + F.map(function (x) {
          return '<li>' + x.choix.map(function (c) { return esc(c.nom) + ' <b>' + (f.n[x.id + '.' + c.id] || 0) + '</b>'; }).join(' · ') + '</li>';
        }).join('') + '<li>' + esc('💡 ' + S.idee) + ' : <b>' + nbIdees(ctx) + '</b></li></ul></section>' +
        '<section><h3>' + esc(S.reste.question) + ' <small>' + g.qui + '</small></h3><ul>' + S.reste.points.map(function (x) { return '<li>' + esc(x.icone + ' ' + x.texte) + ' : <b>' + (g.n[x.id] || 0) + '</b></li>'; }).join('') + '</ul></section></div>' +
        (R ? R.htmlRemarques(R.remarques(ctx, ['remarque'])) : '') +
        (R && !ctx.vueProjetee ? '<p><button type="button" data-csv>Exporter en CSV</button></p>' : '') + '</div>';
    }
    function csv() {
      var parP = {}, num = 0;
      ['envies', 'format', 'page', 'idee', 'remarque'].forEach(function (cle) {
        ctx.reponses(cle).forEach(function (x) { (parP[x.p] || (parP[x.p] = { n: ++num }))[cle] = x.v; });
      });
      function noms(l, v) { return (Array.isArray(v) ? v : []).map(function (id) { var c = l.filter(function (y) { return y.id === id; })[0]; return c ? c.nom || c.texte : id; }).join(' | '); }
      R.telecharger('la-suite-' + Seance.salle, [['tablette', 'pour quoi'].concat(F.map(function (f) { return f.titre; }), 'la page', 'a déjà une idée', 'remarque')].concat(Object.keys(parP).map(function (p) {
        var o = parP[p];
        return [o.n, noms(S.rendezvous, o.envies)].concat(F.map(function (f) { return noms(f.choix, (o.format || {})[f.id]); }), noms(S.reste.points, o.page), o.idee ? 'oui' : '', o.remarque || '');
      })));
    }
    maj();
    el.onclick = function (ev) {
      if (ev.target.closest('[data-csv]')) { csv(); return; }
      var b = ev.target.closest('[data-i]'); if (b) ctx.poser({ i: Number(b.getAttribute('data-i')) });
    };
    ctx.surChangement(maj);
    if (ctx.surEtat) ctx.surEtat(maj);
  }

  Seance.enregistrer('suite', {
    qrCoin: false,
    projeter: projeter,
    participer: participer,
    conducteur: conducteur,
    avancer: function (ctx) { var i = pos(ctx); if (i >= N - 1) return false; ctx.poser({ i: i + 1 }); return true; },
    reculer: function (ctx) { var i = pos(ctx); if (i <= 0) return false; ctx.poser({ i: i - 1 }); return true; },
    simuler: function (p) {
      var out = [], t = 1500 + p.alea() * 14000;
      var l = S.rendezvous.filter(function (r, j) { return p.alea() < [0.35, 0.5, 0.45, 0.3, 0.4, 0.15][j]; }).map(function (r) { return r.id; });
      if (l.length) out.push(['envies', l, t]);
      if (p.alea() < 0.85) {
        var v = {}, poids = { quand: [0.6, 0.15, 0.35], duree: [0.4, 0.55, 0.12], comment: [0.75, 0.3] };
        F.forEach(function (f) { v[f.id] = f.choix.filter(function (c, j) { return p.alea() < ((poids[f.id] || [])[j] || 0.3); }).map(function (c) { return c.id; }); });
        out.push(['format', v, t + 2000 + p.alea() * 6000]);
      }
      if (p.alea() < 0.6) out.push(['page', S.reste.points.filter(function (x, j) { return p.alea() < [0.6, 0.4, 0.5, 0.3][j]; }).map(function (x) { return x.id; }), t + 9000 + p.alea() * 6000]);
      if (p.alea() < 0.05) out.push(['remarque', ['Plutôt après les conseils de classe.', 'Avec un compte rendu pour les absents ?', 'Je préfère venir à deux.'][Math.floor(p.alea() * 3)], t + 8000]);
      if (p.alea() < 0.14) out.push(['idee', true, t + 4000 + p.alea() * 8000]);
      return out;
    },
    decrire: function (ctx) {
      return S.titre + '. ' + S.question + ' ' + S.rendezvous.map(function (r) { return r.nom; }).join(', ') + '. ' +
        F.map(function (f) { return f.titre + ' ' + f.choix.map(function (c) { return c.nom; }).join(', ') + '.'; }).join(' ') + ' ' +
        S.reste.titre + '. ' + S.reste.question + ' ' + S.reste.points.map(function (p) { return p.texte; }).join(', ') + '.' + (pos(ctx) ? ' ' + compte(repondants(ctx)) + '.' : '');
    }
  });
})();
