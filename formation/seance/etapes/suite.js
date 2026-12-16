/* Étape « suite » : ce que Loïc propose après la séance.
 * Contenu : contenus/suite.js (SEANCE_SUITE).
 * Projection : 0. pour quoi ; 1. quand, combien de temps, à combien ; 2. la
 *   page qui reste, avec son QR code. Les réponses montent en direct.
 * Tablette : les trois mêmes temps, en touches rapides. Elle suit l'écran
 *   (jamais pendant qu'on écrit) ; trois onglets permettent de revenir.
 *   Réponses : « envies » (liste d'id), « format » ({quand, duree, comment :
 *   listes d'id}), « page » (liste d'id), « idee » (true : « J'ai déjà une
 *   idée », qui ouvre le formulaire d'assets/idees.js), et une « Autre
 *   remarque » à chaque temps : « remarque-0 », « -1 », « -2 ».
 *   Les remarques n'arrivent que sur le conducteur. */
(function () {
  'use strict';
  if (!window.Seance || !window.SEANCE_SUITE) return;
  var S = window.SEANCE_SUITE, F = S.formats || [], esc = Seance.esc, N = 3, R = window.SeanceReactions;
  var REMARQUES = ['remarque-0', 'remarque-1', 'remarque-2'];
  function pos(ctx) { var i = ctx.etat && typeof ctx.etat.i === 'number' ? ctx.etat.i : 0; return Math.max(0, Math.min(N - 1, i)); }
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

  function projeter(el, ctx) {
    var der = -1;
    el.classList.add('s-sui');
    if (ctx.reduireMouvement) el.classList.add('s-sui-calme');
    function dessiner(i) {
      if (i === 2) {
        el.innerHTML = '<div class="s-sui-scene s-sui-reste"><div><h2 class="s-sui-titre">' + esc(S.reste.titre) + '</h2><p class="s-sui-sous">' + esc(S.reste.sous) + '</p><ul>' +
          S.reste.points.map(function (p, j) { return '<li data-id="' + esc(p.id) + '" style="--j:' + j + '"><i></i><span aria-hidden="true">' + esc(p.icone) + '</span><b>' + esc(p.texte) + '</b><em></em></li>'; }).join('') + '</ul>' +
          '<p class="s-sui-affiche">' + esc(S.reste.affiche) + '<br>' + esc(S.reste.provisoire) + '</p></div><div class="s-sui-qr" role="img" aria-label="QR code vers la page qui reste">' + qr(adresse()) + '</div></div>';
      } else if (i === 1) {
        el.innerHTML = '<div class="s-sui-scene"><h2 class="s-sui-titre">' + esc(S.formatTitre) + '</h2><div class="s-sui-formats">' +
          F.map(function (f) {
            return '<section><h3>' + esc(f.titre) + '</h3><ul>' + f.choix.map(function (c, j) {
              return '<li data-id="' + esc(f.id + '.' + c.id) + '" style="--j:' + j + '"><i></i><span class="s-sui-icone" aria-hidden="true">' + esc(c.icone) + '</span><b>' + esc(c.nom) + '</b><em></em></li>';
            }).join('') + '</ul></section>';
          }).join('') + '</div><p class="s-sui-phrase" data-idees></p></div>';
      } else {
        el.innerHTML = '<div class="s-sui-scene"><h2 class="s-sui-titre">' + esc(S.titre) + '</h2><p class="s-sui-sous">' + esc(S.question) + '</p><ul class="s-sui-tuiles">' +
          S.rendezvous.map(function (r, j) {
            return '<li data-id="' + esc(r.id) + '" style="--j:' + j + '"><i></i><span class="s-sui-icone" aria-hidden="true">' + esc(r.icone) + '</span><div><b>' + esc(r.nom) + '</b><span>' + esc(r.detail) + '</span></div><em></em></li>';
          }).join('') + '</ul><p class="s-sui-phrase">' + esc(S.phrase) + '</p></div>';
      }
    }
    /* les barres d'un groupe, à l'échelle du plus choisi ; celui-ci est cerclé */
    function remplir(cles, n) {
      var max = 0;
      cles.forEach(function (c) { max = Math.max(max, n[c] || 0); });
      cles.forEach(function (c) {
        var li = el.querySelector('[data-id="' + c + '"]'), k = n[c] || 0;
        li.querySelector('i').style.setProperty('--part', max ? k / max : 0);
        li.querySelector('em').textContent = k || '';
        li.classList.toggle('s-sui-tete', k > 0 && k === max);
      });
    }
    function maj() {
      var i = pos(ctx);
      if (i !== der) { der = i; dessiner(i); }
      if (i === 0) remplir(S.rendezvous.map(function (r) { return r.id; }), compterEnvies(ctx).n);
      if (i === 2) remplir(S.reste.points.map(function (x) { return x.id; }), compterEnvies(ctx, 'page').n);
      if (i === 1) {
        var n = compterFormat(ctx).n, k = nbIdees(ctx);
        F.forEach(function (f) { remplir(f.choix.map(function (c) { return f.id + '.' + c.id; }), n); });
        el.querySelector('[data-idees]').textContent = k ? '💡 ' + k + (k > 1 ? ' d’entre vous ont déjà une idée.' : ' d’entre vous a déjà une idée.') : '';
      }
    }
    ctx.surChangement(maj);
    if (ctx.surEtat) ctx.surEtat(maj);
    maj();
  }

  function participer(el, ctx) {
    var rep = { envies: (ctx.maReponse('envies') || []).slice(), page: (ctx.maReponse('page') || []).slice() }, lu = ctx.maReponse('format') || {};
    F.forEach(function (f) { rep[f.id] = Array.isArray(lu[f.id]) ? lu[f.id].slice() : []; });
    var formulaire = window.SeanceIdees && window.SeanceIdees.ouvrir, ici = -1;
    function bouton(groupe, c) {
      return '<button type="button" data-g="' + esc(groupe) + '" data-id="' + esc(c.id) + '" aria-pressed="' + (rep[groupe].indexOf(c.id) >= 0) + '"><span aria-hidden="true">' + esc(c.icone) + '</span><b>' + esc(c.nom || c.texte) + '</b></button>';
    }
    function groupe(i) { return i === 0 ? ['envies'] : i === 2 ? ['page'] : F.map(function (f) { return f.id; }); }
    function dire() {
      var st = el.querySelector('[data-statut]'), un = groupe(ici).some(function (g) { return rep[g].length; });
      st.textContent = un ? S.merci : S.consigne;
      st.classList.toggle('s-sui-ok', un);
    }
    function montrer(i) {
      if (i === ici) return;
      ici = i;
      el.innerHTML = '<div class="s-sui-tab"><div class="s-sui-onglets" role="group" aria-label="Les trois questions">' + S.temps.map(function (t, j) {
          return '<button type="button" data-temps="' + j + '"' + (j === i ? ' aria-current="true"' : '') + '><i>' + (j + 1) + '</i> ' + esc(t) + '</button>';
        }).join('') + '</div>' +
        '<div class="s-sui-tete-tab"><h1>' + esc(i === 0 ? S.question : i === 1 ? S.formatTitre : S.reste.question) + '</h1><p role="status" data-statut></p></div>' +
        (i === 0 ? '<div class="s-sui-choix">' + S.rendezvous.map(function (x) { return bouton('envies', x); }).join('') + '</div>'
          : i === 1 ? '<div class="s-sui-groupes">' + F.map(function (f) {
              return '<fieldset><legend>' + esc(f.titre) + '</legend><div>' + f.choix.map(function (c) { return bouton(f.id, c); }).join('') + '</div></fieldset>';
            }).join('') + '</div>'
          : '<div class="s-sui-choix s-sui-page">' + S.reste.points.map(function (x) { return bouton('page', x); }).join('') + '</div>') +
        (R ? R.champ(ctx, REMARQUES[i]) : '') +
        '<div class="s-sui-bas">' + (formulaire && i < 2 ? '<button type="button" class="s-idees-bouton" data-idee><span aria-hidden="true">💡</span> ' + esc(S.idee) + '</button>' : '') +
        (i === 2 ? '<a class="s-sui-lien" href="' + esc(S.reste.chemin) + '" target="_blank" rel="opener"><span aria-hidden="true">📅</span> ' + esc(S.reste.lien || S.reste.titre) + '</a><p class="s-sui-prov">' + esc(S.reste.provisoire) + '</p>' : '') + '</div></div>';
      if (R) R.lierChamps(el, ctx);
      dire();
    }
    /* la tablette suit l'écran, sauf pendant qu'on écrit : elle le rejoint en quittant le champ */
    var frappe = 0, rappel = null;
    function ecrit() { var a = document.activeElement; return !!a && a.tagName === 'TEXTAREA' && el.contains(a) && Date.now() - frappe < 12000; }
    /* un champ oublié ne bloque pas la tablette : douze secondes sans frappe, elle suit */
    el.addEventListener('input', function () { frappe = Date.now(); clearTimeout(rappel); rappel = setTimeout(function () { if (el.isConnected) suivre(); }, 12300); });
    var ecran = pos(ctx);
    function suivre() { var p = pos(ctx); if (p === ecran || ecrit()) return; ecran = p; montrer(p); }
    montrer(ecran);
    el.addEventListener('focusout', function () { setTimeout(function () { if (el.isConnected) suivre(); }, 250); });
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-temps')) { montrer(Number(b.getAttribute('data-temps'))); return; }
      if (b.hasAttribute('data-idee')) { ctx.repondre('idee', true); window.SeanceIdees.ouvrir(); return; }
      var g = b.getAttribute('data-g'), id = b.getAttribute('data-id'); if (!g) return;
      var l = rep[g], k = l.indexOf(id);
      if (k >= 0) l.splice(k, 1); else l.push(id);
      b.setAttribute('aria-pressed', String(k < 0));
      if (g === 'envies' || g === 'page') ctx.repondre(g, l.slice());
      else { var v = {}; F.forEach(function (f) { v[f.id] = rep[f.id].slice(); }); ctx.repondre('format', v); }
      dire();
    });
    ctx.surChangement(suivre);
    if (ctx.surEtat) ctx.surEtat(suivre);
  }

  function conducteur(el, ctx) {
    function maj() {
      var e = compterEnvies(ctx), f = compterFormat(ctx), g = compterEnvies(ctx, 'page'), i = pos(ctx), noms = {};
      REMARQUES.forEach(function (c, j) { noms[c] = S.temps[j]; });
      el.innerHTML = '<div class="s-sui-cond"><p class="s-sui-c-vues">' + S.temps.map(function (t, j) {
          return '<button type="button" data-i="' + j + '" aria-pressed="' + (i === j) + '">' + (j + 1) + ' · ' + esc(t) + '</button>';
        }).join('') + '</p><p class="s-sui-c-suit">Les tablettes suivent l’écran.</p><div class="s-sui-c-cols"><section><h3>' + esc(S.question) + ' <small>' + e.qui + '</small></h3><ul>' +
        S.rendezvous.map(function (r) { return '<li>' + esc(r.icone + ' ' + r.nom) + ' : <b>' + (e.n[r.id] || 0) + '</b></li>'; }).join('') + '</ul></section>' +
        '<section><h3>Le format <small>' + f.qui + '</small></h3><ul>' + F.map(function (x) {
          return '<li>' + x.choix.map(function (c) { return esc(c.nom) + ' <b>' + (f.n[x.id + '.' + c.id] || 0) + '</b>'; }).join(' · ') + '</li>';
        }).join('') + '<li>' + esc('💡 ' + S.idee) + ' : <b>' + nbIdees(ctx) + '</b></li></ul></section>' +
        '<section><h3>' + esc(S.reste.question) + ' <small>' + g.qui + '</small></h3><ul>' + S.reste.points.map(function (x) { return '<li>' + esc(x.icone + ' ' + x.texte) + ' : <b>' + (g.n[x.id] || 0) + '</b></li>'; }).join('') + '</ul></section></div>' +
        (R ? R.htmlRemarques(R.remarques(ctx, REMARQUES), noms) : '') +
        (R && !ctx.vueProjetee ? '<p><button type="button" data-csv>Exporter en CSV</button></p>' : '') + '</div>';
    }
    function csv() {
      var parP = {}, num = 0;
      ['envies', 'format', 'page', 'idee'].concat(REMARQUES).forEach(function (cle) {
        ctx.reponses(cle).forEach(function (x) { (parP[x.p] || (parP[x.p] = { n: ++num }))[cle] = x.v; });
      });
      function noms(l, v) { return (Array.isArray(v) ? v : []).map(function (id) { var c = l.filter(function (y) { return y.id === id; })[0]; return c ? c.nom || c.texte : id; }).join(' | '); }
      R.telecharger('la-suite-' + Seance.salle, [['tablette', 'pour quoi'].concat(F.map(function (f) { return f.titre; }), 'la page', 'a déjà une idée', S.temps.map(function (t) { return 'remarque : ' + t; }))].concat(Object.keys(parP).map(function (p) {
        var o = parP[p];
        return [o.n, noms(S.rendezvous, o.envies)].concat(F.map(function (f) { return noms(f.choix, (o.format || {})[f.id]); }), noms(S.reste.points, o.page), o.idee ? 'oui' : '', REMARQUES.map(function (c) { return o[c] || ''; }));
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
      if (p.alea() < 0.05) out.push(['remarque-' + Math.floor(p.alea() * 3), ['Plutôt après les conseils de classe.', 'Avec un compte rendu pour les absents ?', 'Je préfère venir à deux.'][Math.floor(p.alea() * 3)], t + 8000]);
      if (p.alea() < 0.14) out.push(['idee', true, t + 4000 + p.alea() * 8000]);
      return out;
    },
    decrire: function (ctx) {
      if (pos(ctx) === 2) return S.reste.titre + '. ' + S.reste.sous + ' On y trouvera ' + S.reste.points.map(function (p) { return p.texte; }).join(', ') + '. ' + S.reste.affiche + ' ' + S.reste.provisoire;
      if (pos(ctx) === 1) return S.formatTitre + ' ' + F.map(function (f) { return f.titre + ' ' + f.choix.map(function (c) { return c.nom; }).join(', ') + '.'; }).join(' ');
      return S.titre + '. ' + S.question + ' ' + S.rendezvous.map(function (r) { return r.nom + ' : ' + r.detail; }).join(' ') + ' ' + S.phrase;
    }
  });
})();
