/* repris de pages/2nde-snt-m1-representer-information.html
   (script inline de fin de page : tableauPoids, soustraction [méthode A],
   potence [méthode B], nuancier, reglesIndice), copié À L'IDENTIQUE le
   13/12/2026. Ne pas retoucher ici : ce qui est propre à la démo (onglets,
   phrases sous le cadre) est dans index.html. Ces outils ne dépendent pas
   du moteur des séquences : ils n'enregistrent rien et ne valident rien,
   comme dans la page. */
(function(){
  'use strict';
  var SVGNS = 'http://www.w3.org/2000/svg';
  function el(nom, attrs, texte){
    var n = document.createElementNS(SVGNS, nom);
    for (var k in attrs) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
    if (texte !== undefined) n.textContent = texte;
    return n;
  }
  function sobre(){
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* =========================================================
     1) TABLEAU DES POIDS — étape 1.2
     Huit cases cliquables. Sur écran étroit, l'octet se replie
     en deux rangées de quatre : à huit colonnes, une case
     tombait sous les 44 px de cible tactile sur un téléphone.
     ========================================================= */
  var POIDS = [128, 64, 32, 16, 8, 4, 2, 1];
  var EXPOSANT = ['7', '6', '5', '4', '3', '2', '1', '0'];

  function tableauPoids(hote){
    var svgHote = hote.querySelector('.poids-svg');
    var bits = String(hote.dataset.poids || '00000000').split('').map(Number);
    while (bits.length < 8) bits.unshift(0);
    bits = bits.slice(-8);
    var colonnes = 0;

    function dessiner(){
      var large = hote.clientWidth >= 560;
      var col = large ? 8 : 4;
      if (col === colonnes && svgHote.firstChild) { rafraichir(); return; }
      colonnes = col;
      var cw = 74, gap = 9, rangees = 8 / col;
      var largeur = col * cw + (col - 1) * gap;
      var hRangee = 150;                    /* puissance + poids + case */
      var hCalcul = 86;                                   /* somme + total */
      var W = largeur + 24, H = rangees * hRangee + hCalcul + 16;

      var svg = el('svg', {
        viewBox: '0 0 ' + W + ' ' + H,
        preserveAspectRatio: 'xMidYMin meet',
        role: 'group',
        'aria-label': "Tableau des poids d'un octet : huit bits cliquables, du poids 128 (2 puissance 7) au poids 1 (2 puissance 0)"
      });

      bits.forEach(function(v, i){
        var r = Math.floor(i / col), c = i % col;
        var x = 12 + c * (cw + gap), y = 12 + r * hRangee;
        /* 2⁷ … 2⁰ : l'exposant en tspan plutôt qu'en caractère Unicode,
           qui manque à certaines chasses fixes et tombe alors en tofu. */
        var tp = el('text', { class: 'bit-puiss', x: x + cw / 2, y: y + 16 });
        tp.appendChild(el('tspan', {}, '2'));
        tp.appendChild(el('tspan', { dy: '-6', 'font-size': '10' }, EXPOSANT[i]));
        svg.appendChild(tp);
        svg.appendChild(el('text', { class: 'bit-poids', x: x + cw / 2, y: y + 38 }, POIDS[i]));
        var g = el('g', {
          class: 'bit-case', tabindex: '0', role: 'button',
          'aria-pressed': v ? 'true' : 'false',
          'aria-label': 'bit de poids ' + POIDS[i] + ', soit 2 puissance ' + EXPOSANT[i]
        });
        g.appendChild(el('rect', { class: 'bx', x: x, y: y + 48, width: cw, height: 74, rx: 11 }));
        g.appendChild(el('text', { class: 'bit-chiffre', x: x + cw / 2, y: y + 87 }, v));
        g.dataset.i = i;
        svg.appendChild(g);
      });

      var yb = 12 + rangees * hRangee;
      svg.appendChild(el('text', { class: 'poids-legende', x: 12, y: yb + 10 }, 'ON ADDITIONNE LES POIDS DES BITS À 1'));
      svg.appendChild(el('text', { class: 'poids-somme', x: W / 2, y: yb + 38 }, ''));
      svg.appendChild(el('text', { class: 'poids-total', x: W / 2, y: yb + 74 }, ''));

      svgHote.textContent = '';
      svgHote.appendChild(svg);
      rafraichir();
    }

    function basculer(i){
      bits[i] = bits[i] ? 0 : 1;
      rafraichir();
    }

    function rafraichir(){
      var svg = svgHote.querySelector('svg'); if (!svg) return;
      svg.querySelectorAll('.bit-case').forEach(function(g){
        var i = +g.dataset.i;
        g.setAttribute('aria-pressed', bits[i] ? 'true' : 'false');
        g.querySelector('.bit-chiffre').textContent = bits[i];
      });
      var pris = POIDS.filter(function(p, i){ return bits[i]; });
      var total = pris.reduce(function(a, b){ return a + b; }, 0);
      svg.querySelector('.poids-somme').textContent = pris.length ? pris.join('  +  ') : 'aucun bit à 1';
      svg.querySelector('.poids-total').textContent =
        bits.join('') + '  =  ' + total;
    }

    svgHote.addEventListener('click', function(e){
      var g = e.target.closest ? e.target.closest('.bit-case') : null;
      if (g) basculer(+g.dataset.i);
    });
    svgHote.addEventListener('keydown', function(e){
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var g = e.target.closest ? e.target.closest('.bit-case') : null;
      if (!g) return;
      e.preventDefault();
      basculer(+g.dataset.i);
    });
    hote.querySelectorAll('[data-poids-set]').forEach(function(b){
      b.addEventListener('click', function(){
        bits = b.dataset.poidsSet.split('').map(Number);
        rafraichir();
      });
    });

    dessiner();
    /* ResizeObserver et non 'resize' : au chargement, l'étape n'est pas
       encore révélée — largeur nulle — et le composant se dessinait en
       version mobile pour ne plus jamais se corriger. L'observateur, lui,
       se déclenche aussi quand l'étape s'ouvre. */
    if (window.ResizeObserver) new ResizeObserver(dessiner).observe(hote);
    else window.addEventListener('resize', dessiner);
  }

  /* =========================================================
     1 bis) MÉTHODE A PAS À PAS — étape 1.3
     Le pendant exact de la potence, pour l'autre méthode : le
     tableau des poids se remplit colonne après colonne, et le
     journal dit à voix haute la soustraction qu'on vient de faire.
     Rien n'est codé en dur pour un nombre : etapesA() produit la
     liste, dessiner() la met en page.
     ========================================================= */
  /* La borne des deux outils manipulables. Elle vivait dans min/max et
     dans un focus() muet : 3000 passait, 5000 était refusé sans un mot,
     et l'élève concluait au bug (audit du 23/08/2026). Elle n'est PAS
     relevée — seulement dite. Un seul endroit la définit. */
  var N_MIN = 1, N_MAX = 4095;
  function borneOk(hote, champ){
    var zone = hote.querySelector('.essai-erreur');
    var v = parseInt(champ.value, 10);
    var bon = v >= N_MIN && v <= N_MAX;
    if (zone){
      zone.hidden = bon;
      if (!bon) zone.textContent = (champ.value.trim() === '' || isNaN(v))
        ? 'Écris un nombre entier, entre ' + N_MIN + ' et ' + N_MAX + '.'
        : '« ' + champ.value.trim() +' » est hors de ce que l\'outil sait tracer : '
          + 'choisis un nombre entre ' + N_MIN + ' et ' + N_MAX + '.';
    }
    if (!bon) champ.focus();
    return bon;
  }

  /* Les deux règles du classement étaient RÉVÉLÉES sous le tri dès le premier
     clic sur « Vérifier », juste ou faux. Elles deviennent un indice qu'on
     demande — et la révélation automatique n'a plus lieu qu'après un ordre
     entièrement juste (c'est data-tri-indices="1" sur la liste qui la retient).
     Bouton local : le mécanisme d'indices du moteur est celui de la frise, il
     dévoile des dates et n'a rien à faire ici. */
  function reglesIndice(){
    document.querySelectorAll('[data-regles-indice]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var champ = btn.closest('.field');
        var suite = champ ? champ.querySelector('.tri-suite') : null;
        if (suite) suite.hidden = false;
        btn.hidden = true;
      });
    });
  }

  function poidsJusqua(n){
    var p = [], v = 1;
    while (v <= n) { p.push(v); v *= 2; }
    return p.reverse();                       /* du plus lourd au plus léger */
  }
  function etapesA(n){
    var reste = n;
    return poidsJusqua(n).map(function(p){
      var tient = reste >= p, avant = reste;
      if (tient) reste -= p;
      return { poids: p, bit: tient ? 1 : 0, avant: avant, apres: reste };
    });
  }

  function soustraction(hote){
    var svgHote = hote.querySelector('.souscr-svg');
    var journal = hote.querySelector('.souscr-journal');
    var compte  = hote.querySelector('.souscr-compte');
    var bSuiv   = hote.querySelector('[data-sous-suivant]');
    var bTout   = hote.querySelector('[data-sous-tout]');
    var bReset  = hote.querySelector('[data-sous-reset]');
    var bGo     = hote.querySelector('[data-sous-go]');
    var champ   = hote.querySelector('input[type="number"]');
    var nombre  = parseInt(hote.dataset.souscr, 10) || 77;
    var pas = [], vues = 0, colonnes = 0;

    function dessiner(){
      pas = etapesA(nombre);
      var nb = pas.length;
      /* même règle de repliement que le tableau des poids de 1.2 : sous
         44 px de large, une case n'est plus une cible tactile. */
      var large = hote.clientWidth === 0 || hote.clientWidth >= 560;
      var col = large ? Math.min(nb, 8) : Math.min(nb, 4);
      var rangees = Math.ceil(nb / col);
      colonnes = col;
      var cw = 74, gap = 9, hRangee = 150;
      var W = 24 + col * cw + (col - 1) * gap;
      var H = 12 + rangees * hRangee;

      var svg = el('svg', {
        viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'xMidYMin meet', role: 'img',
        'aria-label': nombre + ' converti en binaire par soustractions successives : '
          + 'les poids retenus donnent ' + nombre.toString(2)
      });

      pas.forEach(function(d, i){
        var r = Math.floor(i / col), c = i % col;
        var x = 12 + c * (cw + gap), y = 12 + r * hRangee;
        var e = Math.round(Math.log(d.poids) / Math.LN2);
        var tp = el('text', { class: 'bit-puiss', x: x + cw / 2, y: y + 16 });
        tp.appendChild(el('tspan', {}, '2'));
        tp.appendChild(el('tspan', { dy: '-6', 'font-size': '10' }, String(e)));
        svg.appendChild(tp);
        svg.appendChild(el('text', { class: 'bit-poids', x: x + cw / 2, y: y + 38 }, d.poids));
        svg.appendChild(el('rect', { class: 'sc-case', 'data-i': i, x: x, y: y + 48, width: cw, height: 74, rx: 11 }));
        svg.appendChild(el('text', { class: 'sc-chiffre', 'data-i': i, x: x + cw / 2, y: y + 87 }, '·'));
      });

      svgHote.textContent = '';
      svgHote.appendChild(svg);
      vues = sobre() ? pas.length + 1 : 0;
      appliquer();
    }

    function appliquer(){
      var svg = svgHote.querySelector('svg'); if (!svg) return;
      pas.forEach(function(d, i){
        var vu = i < vues;
        var rect = svg.querySelector('rect.sc-case[data-i="' + i + '"]');
        var txt  = svg.querySelector('text.sc-chiffre[data-i="' + i + '"]');
        rect.classList.toggle('pris', vu && !!d.bit);
        txt.classList.toggle('pris', vu && !!d.bit);
        txt.classList.toggle('sc-vide', !vu);
        txt.textContent = vu ? d.bit : '·';
      });
      journal.textContent = '';
      pas.slice(0, Math.min(vues, pas.length)).forEach(function(d){
        var li = document.createElement('li');
        if (d.bit) li.className = 'oui';
        li.innerHTML = '<span class="q">' + d.avant + ' ≥ ' + d.poids + ' ?</span> '
          + (d.bit
              ? 'oui → j\'écris <span class="b">1</span> et je soustrais&nbsp;: il reste <b>' + d.apres + '</b>'
              : 'non, c\'est trop grand → j\'écris <span class="b">0</span>, il reste toujours <b>' + d.apres + '</b>');
        journal.appendChild(li);
      });
      var fini = vues > pas.length;
      if (fini) {
        var f = document.createElement('li');
        f.className = 'fin';
        f.innerHTML = 'Il ne reste rien à placer. On lit la ligne des bits de gauche à droite&nbsp;: '
          + '<span class="b">' + nombre + '<sub>10</sub> = ' + nombre.toString(2) + '<sub>2</sub></span>';
        journal.appendChild(f);
      }
      bSuiv.disabled = fini;
      compte.textContent = fini ? 'terminé — ' + pas.length + ' poids passés en revue'
                                : 'étape ' + vues + ' / ' + (pas.length + 1);
    }

    bSuiv.addEventListener('click', function(){ if (vues <= pas.length) { vues++; appliquer(); } });
    bTout.addEventListener('click', function(){ vues = pas.length + 1; appliquer(); });
    bReset.addEventListener('click', function(){ vues = 0; appliquer(); });
    bGo.addEventListener('click', function(){
      if (!borneOk(hote, champ)) return;
      nombre = parseInt(champ.value, 10); dessiner();
    });
    champ.addEventListener('keydown', function(e){ if (e.key === 'Enter') { e.preventDefault(); bGo.click(); } });

    dessiner();
    /* Même piège que les deux autres composants : tant que l'étape est
       masquée, clientWidth vaut 0. On ne redessine qu'au franchissement
       du seuil — redessiner remettrait l'animation à zéro. */
    var dernier = colonnes;
    function surveiller(){
      var nb = pas.length;
      var large = hote.clientWidth === 0 || hote.clientWidth >= 560;
      var c = large ? Math.min(nb, 8) : Math.min(nb, 4);
      if (c !== dernier) { dernier = c; var v = vues; dessiner(); vues = v; appliquer(); }
    }
    if (window.ResizeObserver) new ResizeObserver(surveiller).observe(hote);
    else window.addEventListener('resize', surveiller);
  }

  /* =========================================================
     2) LA POTENCE — étape 1.3
     Reproduit le geste manuscrit : escalier de divisions par 2,
     restes encadrés, flèches de remontée, résultat en bas.
     Rien n'est codé en dur pour un nombre donné : divisions()
     produit la liste, dessiner() la met en page.
     ========================================================= */
  function divisions(n){
    var suite = [], x = n;
    if (x < 1) return suite;
    while (x > 0) { suite.push({ n: x, q: Math.floor(x / 2), r: x % 2 }); x = Math.floor(x / 2); }
    return suite;
  }

  function potence(hote){
    var svgHote = hote.querySelector('.potence-svg');
    var compte  = hote.querySelector('.potence-compte');
    var bSuiv   = hote.querySelector('[data-pot-suivant]');
    var bTout   = hote.querySelector('[data-pot-tout]');
    var bReset  = hote.querySelector('[data-pot-reset]');
    var bGo     = hote.querySelector('[data-pot-go]');
    var champ   = hote.querySelector('input[type="number"]');
    var nombre  = parseInt(hote.dataset.potence, 10) || 90;
    var suite = [], vues = 0, totalEtapes = 0, colonne = false;

    function dessiner(){
      suite = divisions(nombre);
      /* largeur nulle = étape encore masquée : on dessine l'escalier, mise
         en page par défaut, et l'observateur corrigera si l'écran est
         réellement étroit. Comparer sur la même règle des deux côtés, sinon
         le premier passage à 0 fige une décision que rien ne rejoue. */
      colonne = hote.clientWidth > 0 && hote.clientWidth < 560;
      var dx = colonne ? 0 : 92, dy = colonne ? 92 : 56;
      var x0 = colonne ? 150 : 96, y0 = 40;
      var k = suite.length;
      var W = x0 + (k - 1) * dx + 200;
      var H = y0 + (k - 1) * dy + 205;

      var svg = el('svg', {
        viewBox: '0 0 ' + W + ' ' + H,
        preserveAspectRatio: 'xMinYMin meet',
        role: 'img',
        'aria-label': nombre + ' converti en binaire par divisions successives par 2 : '
          + 'les restes lus du dernier au premier donnent ' + nombre.toString(2)
      });

      suite.forEach(function(d, i){
        var bx = x0 + i * dx, by = y0 + i * dy;
        var g = el('g', { class: 'pot-etape', 'data-pas': i });

        g.appendChild(el('text', { class: 'pot-nombre', x: bx, y: by }, d.n));
        g.appendChild(el('line', { class: 'pot-trait', x1: bx + 8, y1: by - 21, x2: bx + 8, y2: by + 34 }));
        g.appendChild(el('text', { class: 'pot-diviseur', x: bx + 19, y: by }, '2'));
        g.appendChild(el('line', { class: 'pot-trait', x1: bx + 8, y1: by + 9, x2: bx + 74, y2: by + 9 }));
        /* le produit soustrait, puis le trait, puis le reste encadré */
        g.appendChild(el('text', { class: 'pot-produit', x: bx, y: by + 24 }, '−' + (d.n - d.r)));
        g.appendChild(el('line', { class: 'pot-trait', x1: bx - 52, y1: by + 31, x2: bx + 3, y2: by + 31 }));
        var cx = bx - 22, cy = by + 50;
        g.appendChild(el('rect', { class: 'pot-reste-cadre', x: cx - 17, y: cy - 15, width: 34, height: 30, rx: 5 }));
        g.appendChild(el('text', { class: 'pot-reste', x: cx, y: cy + 1 }, d.r));
        g.dataset.rx = cx; g.dataset.ry = cy;
        svg.appendChild(g);
      });

      /* UNE SEULE flèche de remontée, du dernier reste au premier.
         Les petites flèches par paliers se perdaient entre les cadres,
         et celle de la dernière étape ne se voyait pas (audit §4.2). */
      var gf = el('g', { class: 'pot-etape', 'data-pas': k });
      if (k > 1) {
        var der = svg.querySelector('[data-pas="' + (k - 1) + '"]');
        var pre = svg.querySelector('[data-pas="0"]');
        var ax = +der.dataset.rx, ay = +der.dataset.ry + 21;
        var bxx = +pre.dataset.rx, byy = +pre.dataset.ry - 21;
        /* la courbe passe à gauche de tout l'escalier : elle ne recouvre
           aucun chiffre, et se lit d'un seul coup d'œil de bas en haut */
        /* Rectiligne : on part sous le dernier reste, on file à gauche de
           tout l'escalier, puis on monte tout droit. La courbe précédente
           repassait sur le dernier étage (audit du 23/08/2026). L'écart
           est calé pour rester à gauche du trait de soustraction le plus
           avancé sans sortir du viewBox — mx ne descend jamais sous 0. */
        var mx = Math.max(6, Math.min(ax, bxx) - (colonne ? 62 : 40));
        gf.appendChild(el('path', { class: 'pot-fleche pot-fleche-g',
          d: 'M ' + ax + ' ' + ay + ' L ' + mx + ' ' + ay + ' L ' + mx + ' ' + byy }));
        gf.appendChild(el('path', { class: 'pot-fleche pot-fleche-g',
          d: 'M ' + (mx - 10) + ' ' + (byy + 13) + ' L ' + mx + ' ' + byy + ' L ' + (mx + 11) + ' ' + (byy + 12) }));
      }
      gf.appendChild(el('text', { class: 'pot-note', x: 12, y: y0 + (k - 1) * dy + 108 },
        '↑ On remonte les restes du dernier au premier'));
      svg.appendChild(gf);

      /* le résultat, en bas */
      var gr = el('g', { class: 'pot-etape', 'data-pas': k + 1 });
      var bits = suite.map(function(d){ return d.r; }).reverse().join('');
      /* notation de la correction manuscrite : 90 indice 10 = 1011010 indice 2 */
      var t = el('text', { class: 'pot-resultat', x: 12, y: y0 + (k - 1) * dy + 166 });
      t.appendChild(el('tspan', {}, String(nombre)));
      t.appendChild(el('tspan', { class: 'pot-base', dy: '11' }, '10'));
      t.appendChild(el('tspan', { dy: '-11' }, '  =  ' + bits));
      t.appendChild(el('tspan', { class: 'pot-base', dy: '11' }, '2'));
      gr.appendChild(t);
      svg.appendChild(gr);

      totalEtapes = k + 2;
      svgHote.textContent = '';
      svgHote.appendChild(svg);
      /* Sans animation, tout s'affiche d'un coup — même ordre logique,
         mais aucune révélation progressive (brief §7). */
      vues = sobre() ? totalEtapes : 0;
      appliquer();
    }

    function appliquer(){
      var svg = svgHote.querySelector('svg'); if (!svg) return;
      svg.querySelectorAll('.pot-etape').forEach(function(g){
        g.classList.toggle('on', +g.dataset.pas < vues);
      });
      var fini = vues >= totalEtapes;
      bSuiv.disabled = fini;
      compte.textContent = fini
        ? 'terminé — ' + suite.length + ' divisions'
        : 'étape ' + vues + ' / ' + totalEtapes;
    }

    bSuiv.addEventListener('click', function(){ if (vues < totalEtapes) { vues++; appliquer(); } });
    bTout.addEventListener('click', function(){ vues = totalEtapes; appliquer(); });
    bReset.addEventListener('click', function(){ vues = 0; appliquer(); });
    bGo.addEventListener('click', function(){
      if (!borneOk(hote, champ)) return;
      nombre = parseInt(champ.value, 10); dessiner();
    });
    champ.addEventListener('keydown', function(e){ if (e.key === 'Enter') { e.preventDefault(); bGo.click(); } });

    dessiner();
    /* Même piège que le tableau des poids : tant que l'étape est masquée,
       clientWidth vaut 0 et l'escalier se repliait en colonne pour de bon.
       On ne redessine qu'au franchissement du seuil, pas à chaque pixel :
       redessiner remettrait l'animation à zéro sous les doigts de l'élève. */
    var dernier = colonne;
    function surveiller(){
      var c = hote.clientWidth > 0 && hote.clientWidth < 560;
      if (c !== dernier) { dernier = c; dessiner(); }
    }
    if (window.ResizeObserver) new ResizeObserver(surveiller).observe(hote);
    else window.addEventListener('resize', surveiller);
  }

  /* =========================================================
     3) NUANCIER RVB — étape 2.3 (ouverture, non évaluée)
     Trois curseurs, un aplat. On ne parle ni d'hexadécimal ni
     de profondeur de couleur : tout cela appartient à la
     séquence « La photographie numérique » (décision D6).
     ========================================================= */
  function nuancier(hote){
    var svgHote = hote.querySelector('.rvb-svg');
    var curseurs = {};
    hote.querySelectorAll('.rvb-l').forEach(function(l){
      curseurs[l.dataset.canal] = { input: l.querySelector('input'), sortie: l.querySelector('.rvb-val') };
    });

    var svg = el('svg', {
      viewBox: '0 0 600 312', preserveAspectRatio: 'xMidYMid meet',
      role: 'img', 'aria-label': 'Aplat de couleur obtenu en mélangeant les trois doses de rouge, vert et bleu'
    });
    /* l'aplat principal, puis les trois canaux séparés en dessous */
    var aplat = el('rect', { x: 20, y: 16, width: 560, height: 132, rx: 12 });
    svg.appendChild(aplat);
    svg.appendChild(el('rect', { class: 'rvb-cadre', x: 20, y: 16, width: 560, height: 132, rx: 12 }));
    var bandes = {};
    ['r', 'v', 'b'].forEach(function(c, i){
      var x = 20 + i * 190;
      bandes[c] = el('rect', { x: x, y: 168, width: 180, height: 44, rx: 9 });
      svg.appendChild(bandes[c]);
      svg.appendChild(el('rect', { class: 'rvb-cadre', x: x, y: 168, width: 180, height: 44, rx: 9 }));
      svg.appendChild(el('text', { class: 'rvb-etiquette', x: x + 90, y: 234 }, ''));
      /* la même dose, écrite en binaire sur huit chiffres : un octet */
      svg.appendChild(el('text', { class: 'rvb-bin', x: x + 90, y: 256 }, ''));
    });
    /* et les trois octets à la suite, tels qu'ils sont rangés en mémoire */
    svg.appendChild(el('text', { class: 'rvb-octets-leg', x: 300, y: 285 }, 'CE QUE LA MACHINE RANGE : TROIS OCTETS'));
    svg.appendChild(el('text', { class: 'rvb-octets', x: 300, y: 307 }, ''));
    svgHote.appendChild(svg);
    var etiquettes = svg.querySelectorAll('.rvb-etiquette');
    var binaires = svg.querySelectorAll('.rvb-bin');
    var octets = svg.querySelector('.rvb-octets');
    function octet(v){ return v.toString(2).padStart(8, '0'); }

    function maj(){
      var r = +curseurs.r.input.value, v = +curseurs.v.input.value, b = +curseurs.b.input.value;
      curseurs.r.sortie.textContent = r;
      curseurs.v.sortie.textContent = v;
      curseurs.b.sortie.textContent = b;
      aplat.setAttribute('fill', 'rgb(' + r + ',' + v + ',' + b + ')');
      bandes.r.setAttribute('fill', 'rgb(' + r + ',0,0)');
      bandes.v.setAttribute('fill', 'rgb(0,' + v + ',0)');
      bandes.b.setAttribute('fill', 'rgb(0,0,' + b + ')');
      etiquettes[0].textContent = 'rouge ' + r;
      etiquettes[1].textContent = 'vert ' + v;
      etiquettes[2].textContent = 'bleu ' + b;
      binaires[0].textContent = octet(r);
      binaires[1].textContent = octet(v);
      binaires[2].textContent = octet(b);
      octets.textContent = octet(r) + ' ' + octet(v) + ' ' + octet(b);
      svg.setAttribute('aria-label',
        'Aplat de couleur : rouge ' + r + ' (' + octet(r) + '), vert ' + v + ' (' + octet(v) + '), bleu ' + b
        + ' (' + octet(b) + '). Chaque dose tient sur un octet, de 0 à 255.');
    }
    ['r', 'v', 'b'].forEach(function(c){
      curseurs[c].input.addEventListener('input', maj);
    });
    hote.querySelectorAll('[data-rvb]').forEach(function(bt){
      bt.addEventListener('click', function(){
        var t = bt.dataset.rvb.split(',');
        curseurs.r.input.value = t[0]; curseurs.v.input.value = t[1]; curseurs.b.input.value = t[2];
        maj();
      });
    });
    maj();
  }

  function demarrer(){
    document.querySelectorAll('.poids-outil').forEach(tableauPoids);
    document.querySelectorAll('.souscr-outil').forEach(soustraction);
    document.querySelectorAll('.potence-outil').forEach(potence);
    reglesIndice();
    document.querySelectorAll('.rvb-outil').forEach(nuancier);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
})();
