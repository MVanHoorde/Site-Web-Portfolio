/* ============================================================
 *  frise-ia-oral-commun.js — ce que montre l'écran des images, le jour
 *  de l'oral : le dé des thématiques, la mosaïque, l'image agrandie.
 *  Même dessin sur la tablette de l'enseignant (avec boutons) et au
 *  tableau (sans aucun bouton). Ne reçoit jamais ni note ni nom.
 *
 *  etat = { ph:'accueil'|'de'|'groupe', de:{id,th}, th, cur, z:[i,k]|null,
 *           im:[{s, u:[adresses]}], passes:{thématique:'passe'|'plus'},
 *           c:''|'marge'|'stop' }   (temps de parole : écran orangé, puis « Temps écoulé »)
 * ============================================================ */
(function (global) {
  var POSES = ['rotateY(0deg)', 'rotateY(90deg)', 'rotateY(180deg)', 'rotateY(-90deg)', 'rotateX(90deg)', 'rotateX(-90deg)'];
  var FINS = [[0, 0], [0, -90], [0, -180], [0, 90], [-90, 0], [90, 0]];
  var minuteur = 0;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function theme(id) { return global.FRISE_THEMES.THEMES.filter(function (t) { return t.id === id; })[0] || { id: id, titre: 'Présentations libres', icone: '' }; }
  /* Seules les adresses du stockage du site s'affichent. */
  function sure(u) { return /^https:\/\/ztyvuiaohxekuyjeoaxz\.supabase\.co\/storage\/v1\/object\/sign\/depots\//.test(u); }

  function de(z, e, prof, anime) {
    var T = global.FRISE_THEMES.THEMES, passes = e.passes || {}, lance = e.ph === 'de' && e.de;
    z.innerHTML = '<div class="centre"><h1>Quelle thématique passe maintenant ?</h1><div class="scene"><div class="cube">' +
      T.map(function (t, i) { return '<div class="face' + (passes[t.id] === 'passe' ? ' passe' : '') + '" style="transform:' + POSES[i] + ' translateZ(120px)"><i>' + t.icone + '</i>' + esc(t.titre) + '</div>'; }).join('') +
      '</div></div>' + (prof ? '<button type="button" class="fort" data-a="' + (lance ? 'voir' : 'lancer') + '">' + (lance ? 'Voir les images' : 'Lancer le dé') + '</button>' : '') + '</div>';
    clearTimeout(minuteur);
    if (!lance) return;
    var cube = z.querySelector('.cube'), titre = z.querySelector('h1'), b = z.querySelector('button');
    var i = T.map(function (t) { return t.id; }).indexOf(e.de.th), f = FINS[i] || FINS[0];
    function fin() { titre.textContent = theme(e.de.th).titre; if (b) b.style.visibility = 'visible'; }
    if (!anime) { cube.style.transform = 'rotateX(' + f[0] + 'deg) rotateY(' + f[1] + 'deg)'; fin(); return; }
    if (b) b.style.visibility = 'hidden';
    cube.getBoundingClientRect();
    cube.classList.add('lance');
    cube.style.transform = 'rotateX(' + (1080 + f[0]) + 'deg) rotateY(' + (1440 + f[1]) + 'deg)';
    minuteur = setTimeout(fin, 3100);
  }

  function groupe(z, e, prof) {
    var t = theme(e.th), im = e.im || [], B = prof ? 'button' : 'span';
    if (e.z && im[e.z[0]] && sure(im[e.z[0]].u[e.z[1]] || '')) {
      var x = im[e.z[0]];
      z.innerHTML = '<div class="loupe">' + (prof ? '<button type="button" class="x" data-a="ferme">Toutes les images</button>' : '') +
        '<img alt="' + esc(x.s) + '" src="' + esc(x.u[e.z[1]]) + '"><b>' + esc(x.s) + '</b></div>';
      return;
    }
    z.innerHTML = '<div class="proj"><h1>' + t.icone + ' ' + esc(t.titre) + '</h1><div class="mo">' + im.map(function (x, i) {
      var u = x.u.filter(sure), cl = i === e.cur ? ' class="a"' : '';
      if (!u.length) return '<figure' + cl + '><div class="sans">Pas d’image déposée</div><figcaption>' + esc(x.s) + '</figcaption></figure>';
      return x.u.map(function (a, k) {
        if (!sure(a)) return '';
        return '<figure' + cl + '><' + B + ' class="im"' + (prof ? ' type="button" data-z="' + i + ',' + k + '" aria-label="Agrandir : ' + esc(x.s) + '"' : '') + '><img alt="" src="' + esc(a) + '"></' + B + '><figcaption>' + esc(x.s) + '</figcaption></figure>';
      }).join('');
    }).join('') + '</div></div>';
  }

  function temps(z, e) {
    var c = e.ph === 'groupe' ? e.c : '';
    z.classList.toggle('marge', c === 'marge');
    z.classList.toggle('stop', c === 'stop');
    if (c === 'stop') z.scrollTop = 0;   /* le voile couvre le haut de l'écran */
  }

  global.FRISE_ORAL = {
    esc: esc, theme: theme, temps: temps,
    dessiner: function (z, e, prof, anime) { if (e.ph === 'groupe') { clearTimeout(minuteur); groupe(z, e, prof); } else de(z, e, prof, anime); temps(z, e); }
  };
})(window);
