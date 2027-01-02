/* ============================================================
 *  ppp-page.js — « Point par point » : la page
 *  ------------------------------------------------------------
 *  1. la porte    compte → classe de PC → « c'est toi ? »
 *  2. un TP       ma fiche → parties (A, B, C…) → tâches numérotées
 *  3. les ateliers Python (consignes : ppp-checks.js)
 *     et « Python pas à pas » (questions : ppp-minis.js)
 *  4. l'envoi, et la correction une fois rendue
 *  Adresse : #tp6-3 = TP6, 3e partie.
 *
 *  LE CHEMIN. Un TP est une seule liste de tâches (ppp-bareme.js),
 *  numérotées dans l'ordre. La première qui n'est pas faite est
 *  « Maintenant », les suivantes « Ensuite » : rien n'est verrouillé, un
 *  élève absent ou bloqué peut sauter, mais il sait toujours où il en est.
 *  Les boutons du chemin et du bilan ne sont JAMAIS recréés pendant qu'on
 *  s'en sert : quitter un champ redessine tout, et un bouton remplacé entre
 *  l'appui et le relâchement perd le clic.
 * ============================================================ */
(function (global) {
  'use strict';
  var PPP = global.PPP, el = PPP.el, doc = global.document, P = global.Progression;
  var B = global.PPP_BAREME, CH = global.PPP_CHECKS;
  var page = doc.getElementById('page'), nav = doc.querySelector('.nav');
  var PARTIES = {
    python: { cle: 'pc-tp-python' },
    tp6: { cle: 'pc-tp6', but: 'Suivre un point, tracer sa trajectoire avec Python, représenter un vecteur déplacement. Vocabulaire : trajectoire, position, déplacement, système, référentiel, point d\'étude.' },
    tp7: { cle: 'pc-tp7', but: 'Définir le vecteur vitesse moyenne d\'un point, le tracer, observer comment il évolue, et trouver la force responsable.' }
  };
  var ouvertes = {}, courante = null;

  /* ============================================================
   *  1. La porte
   * ============================================================ */
  function porte() {
    var c = el('section', { class: 'porte' });
    for (var i = 0; i < arguments.length; i++) c.append(arguments[i]);
    page.textContent = ''; page.append(c);
    var t = c.querySelector('h2'); t.tabIndex = -1;
    return c;
  }
  function p(t) { return el('p', { text: t }); }
  function bouton(t, fn, fort) { return el('button', { type: 'button', class: 'btn' + (fort ? ' fort' : ''), onclick: fn }, t); }
  function changerDeCompte() { P.quitter().then(function () { P.reconnecter(); }); }

  var PORTES = {
    connexion: function () {
      porte(el('h2', { text: 'Connecte-toi pour commencer' }),
        p('Ces deux TP se font en plusieurs séances, et ton professeur peut les évaluer. Ton travail s\'enregistre dans ton compte : sans compte, il ne pourrait pas être envoyé.'),
        p('Utilise ton identifiant habituel, celui de SNT ou de physique-chimie.'),
        el('p', {}, bouton('Me connecter', function () { P.reconnecter(); }, true)),
        el('p', { class: 'legende' }, 'Professeur ? ', el('a', { href: '../../prof/point-par-point.html', text: 'Connecte-toi ici' }), ', puis reviens : la page s\'ouvre en aperçu.'));
    },
    classe: function () {
      var code = el('input', { type: 'text', id: 'code-classe', autocomplete: 'off', autocapitalize: 'characters' });
      var dire = el('p', { class: 'dire', role: 'alert' });
      var f = el('form', {}, el('label', { for: 'code-classe' }, 'Code de ta classe de physique-chimie', code), el('button', { class: 'btn fort' }, 'Rejoindre'), dire);
      f.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (!code.value.trim()) { code.focus(); return; }
        dire.textContent = 'Un instant…';
        P.rejoindreAutreClasse(code.value).then(function () { global.location.reload(); }).catch(function (e) {
          dire.textContent = e && e.code === 'CODE_CLASSE_INCONNU' ? 'Ce code n\'existe pas. Vérifie-le avec ton professeur.' : 'Ça n\'a pas marché : vérifie le code et la connexion.';
        });
      });
      porte(el('h2', { text: 'Rejoins ta classe de physique-chimie' }),
        p('Tu es connecté avec l\'identifiant « ' + PPP.pseudo + ' », mais ce compte n\'est pas encore dans une classe de physique-chimie de seconde. Tape le code donné par ton professeur : ta classe s\'ajoute à ton compte.'),
        f, el('p', {}, bouton('Changer de compte', changerDeCompte)));
    },
    reseau: function () {
      porte(el('h2', { text: 'La connexion ne passe pas' }),
        p('Ton travail n\'a pas pu être relu. La page reste fermée pour ne rien écraser. Vérifie la wifi, puis recommence.'),
        el('p', {}, bouton('Recommencer', function () { global.location.reload(); }, true)));
    },
    indisponible: function () { porte(el('h2', { text: 'La page n\'a pas pu démarrer' }), p('Recharge-la. Si ça continue, préviens ton professeur.')); }
  };
  /* Tablette partagée : on vérifie une fois par onglet que c'est le bon élève. */
  function dejaConfirme() { try { return global.sessionStorage.getItem('ppp.moi') === PPP.pseudo; } catch (e) { return false; } }
  function confirme() { try { global.sessionStorage.setItem('ppp.moi', PPP.pseudo); } catch (e) { /* navigation privée */ } }
  function verifierEleve() {
    if (dejaConfirme()) { entrer(); return; }
    porte(el('h2', { text: 'C\'est bien toi ?' }),
      el('p', {}, 'Tu es connecté avec l\'identifiant ', el('strong', { text: PPP.pseudo }), '. Tout ce que tu fais ici ira dans ce compte.'),
      el('p', {}, bouton('Oui, c\'est moi', function () { confirme(); entrer(); }, true), bouton('Changer de compte', changerDeCompte)));
  }

  /* ============================================================
   *  2. Les parties et leurs tâches
   * ============================================================ */
  function entrer() {
    page.textContent = ''; nav.hidden = false;
    if (PPP.mode === 'demo') page.append(el('div', { class: 'bandeau' },
      el('p', {}, el('strong', { text: 'Version de démonstration, sans compte.' }), ' Tout s\'essaie, rien ne s\'enregistre et rien ne s\'envoie. Si la page se ferme, tout s\'efface.')));
    if (PPP.mode === 'prof') page.append(el('div', { class: 'bandeau' },
      el('p', {}, el('strong', { text: 'Aperçu du professeur.' }), ' Tout s\'essaie, rien ne s\'enregistre et rien ne s\'envoie. ', el('a', { href: '../../prof/point-par-point.html', text: 'Corriger les copies' }))));
    Object.keys(PARTIES).forEach(function (k) {
      PARTIES[k].noeud = el('div', { hidden: true, 'data-partie': k }); page.append(PARTIES[k].noeud);
    });
    nav.querySelectorAll('[data-page]').forEach(function (b) { b.addEventListener('click', function () { aller(b.dataset.page, null, true); }); });
    global.addEventListener('hashchange', suivreAdresse);
    PPP.surChangement.push(function (cle) { Object.keys(PARTIES).forEach(function (k) { if (PARTIES[k].cle === cle && ouvertes[k]) ouvertes[k].avancement(); }); });
    suivreAdresse();
  }
  function suivreAdresse() {
    var m = /^#(python|tp6|tp7)(?:-(\d))?$/.exec(global.location.hash);
    if (m) { aller(m[1], m[2] ? +m[2] - 1 : null); return; }
    /* première visite : Python d'abord ; ensuite, là où il y a du travail */
    var k = ['tp7', 'tp6'].filter(function (x) { return PPP.etat(PARTIES[x].cle).derniere != null; })[0];
    aller(k || 'python', null);
  }
  function aller(k, etape, monter) {
    if (!ouvertes[k]) ouvertes[k] = k === 'python' ? ouvrirPython() : ouvrirTP(k);
    courante = k;
    Object.keys(PARTIES).forEach(function (x) { PARTIES[x].noeud.hidden = x !== k; });
    nav.querySelectorAll('[data-page]').forEach(function (b) { if (b.dataset.page === k) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    ouvertes[k].montrer(etape);
    if (monter) global.scrollTo(0, 0);
  }
  function adresse(h) { if (global.location.hash !== h) global.history.replaceState(null, '', h); }
  function gabarit(id) { return doc.getElementById(id).content.cloneNode(true); }

  function tableau1(t) {
    var F = global.PPP_FUSEE;
    [['t (s)', F.t, 0], ['x (km)', F.x, 3], ['z (km)', F.z, 3]].forEach(function (l) {
      var tr = el('tr', {}, el('th', { scope: 'row', text: l[0] }));
      l[1].forEach(function (v) { tr.append(el('td', { text: v === 0 ? '0' : l[2] ? PPP.virgule(v, 3) : String(v).replace('.', ',') })); });
      t.append(tr);
    });
  }

  var LETTRES = 'ABCDEFGH';
  function ouvrirTP(k) {
    var cle = PARTIES[k].cle, b = B[cle], noeud = PARTIES[k].noeud, etat = PPP.etat(cle);
    var infos = el('div'), n = 0, maintenant = null;
    noeud.append(el('div', { class: 'tp-tete' }, el('h2', { text: b.nom + ' — ' + b.titre }), el('p', { class: 'but', text: PARTIES[k].but })), infos);
    var fiche = PPP.Fiche(function () { Object.keys(ouvertes).forEach(function (x) { if (ouvertes[x].fiche && x !== k) ouvertes[x].fiche.maj(); ouvertes[x].avancement(); }); }, k);
    var placeFiche = el('div'); noeud.append(placeFiche);
    var parties = el('ol', { class: 'parties', 'aria-label': 'Les parties du TP' }), chemin = el('ol', { class: 'chemin', 'aria-label': 'Les tâches de cette partie' });
    var ditAilleurs = el('span'), versAilleurs = null, btAilleurs = bouton('Y aller', function () { allerA(versAilleurs); });
    var ailleurs = el('p', { class: 'ailleurs', hidden: true }, ditAilleurs, btAilleurs), tete = el('div', { class: 'tete-chemin' }, parties, chemin, ailleurs);
    noeud.append(tete, gabarit('g-' + k));
    noeud.querySelectorAll('[data-tableau1]').forEach(tableau1);
    PPP.brancherExemples(noeud);
    noeud.querySelectorAll('[data-num]').forEach(function (x) { x.textContent = b.tache(x.dataset.num).n; });
    var sections = [].slice.call(noeud.querySelectorAll('section.etape')), onglets = [];
    var fin = el('p', { class: 'suite-dire', role: 'status' }), avant = bouton('', function () { montrer(n - 1); haut(); }), apres = bouton('', function () { montrer(n + 1); haut(); });
    noeud.append(el('div', { class: 'suite' }, fin, avant, apres));
    function haut() { tete.scrollIntoView({ block: 'start' }); sections[n].querySelector('h3').focus({ preventScroll: true }); }

    sections.forEach(function (s, i) {
      var h = s.querySelector('h3'); h.tabIndex = -1;
      h.prepend(el('span', { class: 'lettre', text: LETTRES[i] }), ' ');
      var compte = el('span', { class: 'compte' });
      var bt = el('button', { type: 'button', onclick: function () { montrer(i); } }, el('b', { class: 'lettre', text: LETTRES[i] }), el('span', { text: b.parties[i] }), compte);
      bt.compte = compte; onglets.push(bt); parties.append(el('li', {}, bt));
    });
    /* le numéro, le titre et l'état de chaque question écrite dans la page */
    var cartes = {};
    noeud.querySelectorAll('.q[data-tache], .pas[data-tache]').forEach(function (q) {
      var t = b.tache(q.dataset.tache), chip = el('span', { class: 'chip' });
      q.prepend(el('div', { class: 'tache-tete', tabindex: '-1' }, el('b', { class: 'n', text: t.n }), el('h4', { text: t.titre }), chip));
      q.chip = chip; cartes[t.code] = q;
    });
    PPP.brancherChamps(noeud, cle);

    /* --- ce qui se manipule --- */
    var fusee = null, canon = null, atelier = null;
    if (k === 'tp6') fusee = PPP.Fusee(noeud.querySelector('#fusee'), noeud.querySelector('#mesures'), cle, allerA);
    if (fusee) fusee.surMaj = marquerIci;
    else {
      canon = PPP.canon = PPP.Canon(cle, allerA);      /* PPP.canon : pour le banc */
      PPP.Canon(null, null, true).placer(noeud.querySelector('#canon-libre'), 0);
      canon.surMaj = function () { horsProtocole(); marquerIci(); };
    }
    /* TP7 : hors protocole, les mesures ne correspondraient à rien */
    function horsProtocole() {
      sections.forEach(function (s, i) {
        var hote = s.querySelector('.place-canon'), a = s.querySelector('.hors-protocole'); if (!hote || i === 0) return;
        if (canon.pret()) { if (a) a.remove(); return; }
        if (!a) s.querySelector('h3').after(el('div', { class: 'bandeau hors-protocole' }, el('p', {}, 'Le canon n\'a pas encore tiré avec les bons réglages : 5 m, 50°, 15 m/s. ', bouton('Revenir à la tâche ' + b.tache('regler').n, function () { allerA('regler'); }))));
      });
    }
    /* Le vecteur vitesse affiché donne la réponse des tâches d'avant : il attend qu'elles soient faites. */
    function verrou() {
      if (!canon) return;
      var reste = ['cap2', 'q5', 'q6'].filter(function (c) { return !global.PPP_FAIT(b.tache(c), etat); }).map(function (c) { return b.tache(c).n; });
      canon.verrou(reste.length ? 'Le vecteur vitesse s\'affichera quand ' + (reste.length > 1 ? 'les tâches ' + reste.slice(0, -1).join(', ') + ' et ' + reste[reste.length - 1] + ' seront faites.' : 'la tâche ' + reste[0] + ' sera faite.') : '');
      var l = noeud.querySelector('#rappel-longueurs p'), c = etat.champs, a = PPP.nombre(c.l34), d = PPP.nombre(c.l67);
      l.textContent = a === null || d === null ? 'Calcule d\'abord les longueurs, à la tâche ' + b.tache('q3').n + '.' : '';
      if (a !== null && d !== null) l.append('Flèche ', vec('3→4'), ' : ' + String(c.l34).trim() + ' cm. Flèche ', vec('6→7'), ' : ' + String(c.l67).trim() + ' cm.');
    }
    function vec(i) { return el('span', { class: 'vec' }, 'v', el('sub', { text: i })); }

    atelier = Atelier(noeud.querySelector('.atelier'), k, cle, b, allerA);

    /* --- l'état des tâches --- */
    var attente = null, lache = false;
    function etatTache(t) {
      if (t.envoi) return (PPP.copies[cle] || {}).envoi ? 'fait' : 'à faire';
      if (!global.PPP_FAIT(t, etat)) return 'à faire';
      var ph = t.photo && etat.photos[t.photo];
      return ph && (ph.consignes || []).some(function (c) { return !c.ok; }) ? 'incomplet' : 'fait';
    }
    function avancement() {
      /* une réponse en cours de frappe reste la tâche du moment jusqu'à la
         sortie du champ (ou 5 s sans taper) : sinon la page avancerait à la
         première lettre */
      var q = doc.activeElement && doc.activeElement.closest && doc.activeElement.closest('[data-tache]');
      var enCours = !lache && q && noeud.contains(q) && q.dataset.tache === maintenant && doc.activeElement.matches('input[type=text], textarea') ? maintenant : null;
      global.clearTimeout(attente);
      if (enCours && etatTache(b.tache(enCours)) !== 'à faire') attente = global.setTimeout(function () { lache = true; avancement(); lache = false; }, 5000);
      var m = b.taches.filter(function (t) { return enCours ? t.code === enCours : etatTache(t) === 'à faire'; })[0];
      maintenant = m ? m.code : null;
      b.taches.forEach(function (t) {
        var c = cartes[t.code], e = classe(t);
        if (c) { c.classList.remove('fait', 'maintenant', 'ensuite'); c.classList.add(e); c.chip.textContent = MOTS[e]; }
      });
      onglets.forEach(function (bt, i) {
        var l = b.taches.filter(function (t) { return t.partie === i; }), f = l.filter(function (t) { return etatTache(t) !== 'à faire'; }).length;
        bt.compte.textContent = l[0].envoi ? (f ? '✓ envoyé' : '') : f === l.length ? '✓ fini' : f + ' sur ' + l.length;
        bt.classList.toggle('fait', f === l.length); bt.classList.toggle('ici', !!m && m.partie === i);
      });
      peindreChemin(m); atelier.avancement(etatTache);
      verrou(); if (canon && maintenant) canon.suivre(maintenant);
      if (n === sections.length - 1) peindreBilan();
    }
    var MOTS = { fait: '✓ fait', maintenant: 'Maintenant', ensuite: 'Ensuite', ici: 'Ici' };
    function classe(t) { return t.code === maintenant ? 'maintenant' : etatTache(t) !== 'à faire' ? 'fait' : 'ensuite'; }
    /* les pastilles d'une partie : posées une fois, puis seulement recoloriées */
    var pastilles = {}, dressee = null;
    function dresserChemin(l) {
      if (dressee === n) return;
      dressee = n; pastilles = {}; chemin.textContent = ''; chemin.hidden = l.length < 2;
      l.forEach(function (t) {
        var mot = el('small'), li = el('li', {}, el('button', { type: 'button', 'data-vers': t.code, onclick: function () { allerA(t.code); } },
          el('b', { class: 'n', text: t.n }), el('span', { class: 'mots' }, el('span', { text: t.court }), mot)));
        pastilles[t.code] = { li: li, mot: mot }; chemin.append(li);
      });
    }
    /* Quand la tâche du moment est ailleurs, « Ici » montre celle que le
       panneau de la scène fait faire : la page ne se contredit pas. */
    function marquerIci() {
      var scene = fusee || canon, loin = maintenant && b.tache(maintenant).partie !== n;
      Object.keys(pastilles).forEach(function (code) {
        var t = b.tache(code), c = classe(t);
        if (c === 'ensuite' && loin && scene && sections[n].contains(scene.noeud) && scene.tache() === code) c = 'ici';
        if (pastilles[code].li.className !== c) pastilles[code].li.className = c;
        if (pastilles[code].mot.textContent !== MOTS[c]) pastilles[code].mot.textContent = MOTS[c];
      });
    }
    function peindreChemin(m) {
      var l = b.taches.filter(function (t) { return t.partie === n; });
      dresserChemin(l); marquerIci();
      ailleurs.hidden = !m || m.partie === n;
      if (!ailleurs.hidden) {
        versAilleurs = m.code;
        ditAilleurs.textContent = m.envoi ? 'Toutes les tâches sont remplies.' : m.partie < n ? 'Tu as sauté la tâche ' + m.n + ', dans la partie ' + LETTRES[m.partie] + '. Tu peux y revenir plus tard.' : 'À faire maintenant : tâche ' + m.n + ', dans la partie ' + LETTRES[m.partie] + '.';
        btAilleurs.textContent = m.envoi ? 'Relire et envoyer' : 'Y aller';
      }
      /* en bas : la suite, mise en avant quand la partie est finie */
      var reste = l.filter(function (t) { return !t.envoi && etatTache(t) === 'à faire'; });
      avant.hidden = n === 0; apres.hidden = n === sections.length - 1;
      if (n) avant.textContent = '← ' + LETTRES[n - 1] + ' ' + b.parties[n - 1];
      if (!apres.hidden) apres.textContent = 'Continuer : ' + LETTRES[n + 1] + ' ' + b.parties[n + 1] + ' →';
      apres.classList.toggle('fort', !reste.length);
      fin.textContent = apres.hidden ? '' : !reste.length ? 'La partie ' + LETTRES[n] + ' est finie.' : 'Dans cette partie, il reste ' + (reste.length > 1 ? 'les tâches ' + reste.slice(0, -1).map(function (t) { return t.n; }).join(', ') + ' et ' + reste[reste.length - 1].n : 'la tâche ' + reste[0].n) + '.';
    }
    noeud.addEventListener('focusout', function () { global.setTimeout(avancement, 0); });
    /* aller à une tâche, où qu'elle soit */
    function allerA(code) {
      var t = b.tache(code), c = cartes[code]; if (!t) return;
      if (t.partie !== n) montrer(t.partie);
      if (t.envoi) { haut(); return; }
      if (atelier.a(code)) { atelier.voir(code); atelier.noeud.scrollIntoView({ block: 'start' }); if (c) c.firstChild.focus({ preventScroll: true }); return; }
      if (c) {
        if (canon) canon.choisir(code);
        /* data-scene : la question se fait avec ce qui est au-dessus d'elle.
           Empilés (tablette debout), c'est là qu'il faut amener l'élève. */
        var duo = c.closest('.duo'), s = duo && c.dataset.scene != null ? duo.querySelector(c.dataset.scene || '.manip') : null, r = c.getBoundingClientRect(), q = s && s.getBoundingClientRect();
        (q && q.top < r.top && q.right > r.left + 10 && q.left < r.right - 10 ? s : c).scrollIntoView({ block: 'start' });
        c.firstChild.focus({ preventScroll: true }); return;
      }
      (fusee || canon).choisir(code);
      /* tablette debout : le texte du lancement est au-dessus du guide ; il chasserait le bas de l'image */
      sections[n].querySelector(fusee && global.innerWidth <= 900 ? '.manip .guide' : '.manip, .place-canon').scrollIntoView({ block: 'start' });
    }

    /* --- le bilan --- */
    var zoneBilan = el('div', { 'data-bilan': '' }), bilanVu = null; sections[sections.length - 1].append(zoneBilan);
    function peindreInfos() {
      infos.textContent = '';
      var c = PPP.copies[cle] || {};
      if (c.correction) infos.append(copieRendue(b, c.correction));
      else if (c.envoi || c.evalue || c.ferme_le) {
        var d = el('div', { class: 'bandeau' });
        if (c.evalue) d.append(el('p', {}, el('strong', { text: 'Ce TP est évalué.' }), c.ferme_le ? ' À envoyer avant le ' + PPP.date(c.ferme_le) + '.' : ''));
        else if (c.ferme_le) d.append(p('À envoyer avant le ' + PPP.date(c.ferme_le) + '.'));
        if (c.envoi) d.append(p('Dernier envoi : le ' + PPP.date(c.envoi.envoye_le) + '. Si tu modifies ton travail, pense à le renvoyer.'));
        infos.append(d);
      }
    }
    function peindreBilan() {
      var c = PPP.copies[cle] || {}, manque = 0;
      /* rien n'a changé : on ne touche pas aux boutons */
      var vu = JSON.stringify([b.taches.map(etatTache), !!PPP.identite, c]); if (vu === bilanVu) return;
      bilanVu = vu; zoneBilan.textContent = '';
      if (c.correction) { zoneBilan.append(p('Ton TP est corrigé : il ne se renvoie plus. La correction est en haut de la page.')); return; }
      var liste = el('div', { class: 'bilans' });
      b.parties.forEach(function (nom, i) {
        var l = b.taches.filter(function (t) { return t.partie === i && !t.envoi; }); if (!l.length) return;
        var ul = el('ul', { class: 'bilan' });
        l.forEach(function (t) {
          var e = etatTache(t); if (e !== 'fait') manque++;
          ul.append(el('li', { class: e === 'fait' ? 'fait' : '' }, el('b', { class: 'n', text: t.n }), el('span', { class: 't', text: t.titre }), el('span', { class: 'etat', text: e === 'fait' ? '✓ fait' : e }),
            e === 'fait' ? null : bouton('Y aller', function () { allerA(t.code); })));
        });
        liste.append(el('section', {}, el('h4', {}, el('span', { class: 'lettre', text: LETTRES[i] }), ' ' + nom), ul));
      });
      var dire = el('p', { class: 'dire', role: 'status' });
      var env = bouton(c.envoi ? 'Renvoyer le ' + b.nom : 'Envoyer le ' + b.nom, function () {
        if (!PPP.identite) { dire.textContent = 'Remplis d\'abord ta fiche : ton prénom et ton nom.'; fiche.ouvrir(); return; }
        if (manque && !global.confirm('Il reste ' + manque + ' tâche' + (manque > 1 ? 's' : '') + ' à compléter. Envoyer quand même ? Tu pourras renvoyer ton TP plus tard.')) return;
        env.disabled = true; dire.textContent = 'Envoi…';
        PPP.envoyer(cle).then(function () { peindreInfos(); avancement(); zoneBilan.prepend(el('div', { class: 'rendu', role: 'status' }, el('strong', { text: 'Ton ' + b.nom + ' est envoyé.' }), ' Ton professeur a ton dernier envoi. Tu peux encore modifier ton travail, puis le renvoyer.')); zoneBilan.scrollIntoView({ block: 'center' }); })
          .catch(function (e) { env.disabled = false; dire.textContent = e && e.message || 'L\'envoi n\'est pas passé : recommence.'; });
      }, true);
      if (PPP.mode !== 'eleve') { env.disabled = true; dire.textContent = (PPP.mode === 'demo' ? 'Démonstration' : 'Aperçu du professeur') + ' : rien n\'est envoyé.'; }
      zoneBilan.append(p((PPP.identite ? '' : 'Ta fiche n\'est pas remplie : il faut ton prénom et ton nom pour envoyer. ') + (manque ? 'Il reste ' + manque + ' tâche' + (manque > 1 ? 's' : '') + ' à compléter. « Fait » veut dire rempli, pas forcément juste.' : 'Tout est rempli. Relis tes réponses, puis envoie. « Fait » veut dire rempli, pas forcément juste.')),
        el('p', { class: 'envoyer' }, env), dire, liste);
    }

    function montrer(i) {
      if (i == null) i = etat.derniere || 0;
      n = Math.max(0, Math.min(sections.length - 1, i));
      sections.forEach(function (s, j) { s.hidden = j !== n; });
      onglets.forEach(function (bt, j) { if (j === n) bt.setAttribute('aria-current', 'step'); else bt.removeAttribute('aria-current'); });
      /* la fiche : en tête du TP, et sous les yeux au moment d'envoyer */
      if (n === sections.length - 1) sections[n].querySelector('h3').after(fiche.noeud); else placeFiche.append(fiche.noeud);
      fiche.maj();
      if (canon) { var h = sections[n].querySelector('.place-canon'); if (h) canon.placer(h, n); }
      if (fusee) fusee.maj();
      if (sections[n].contains(atelier.noeud)) PPP.python.demarrer();
      if (etat.derniere !== n) { etat.derniere = n; PPP.noter(cle); }
      adresse('#' + k + '-' + (n + 1));
      avancement();
    }
    peindreInfos(); if (canon) horsProtocole();
    return { montrer: montrer, avancement: avancement, fiche: fiche };
  }

  function copieRendue(b, k) {
    var ul = el('ul', { class: 'bilan' });
    b.elements.forEach(function (x) {
      var v = (k.points || {})[x.code]; if (v == null || !x.pts) return;
      if (typeof v === 'object') v = v.pts;
      ul.append(el('li', {}, el('span', { class: 't', text: x.titre }), el('span', { text: String(v).replace('.', ',') + ' sur ' + String(x.pts).replace('.', ',') })));
    });
    return el('section', { class: 'rendu' }, el('h3', { text: 'Ta correction' }),
      k.note == null ? null : el('p', { class: 'note-finale', text: String(k.note).replace('.', ',') + ' sur ' + String(k.sur).replace('.', ',') }),
      k.commentaire ? el('p', { style: 'white-space:pre-wrap', text: k.commentaire }) : null,
      el('details', {}, el('summary', { text: 'Le détail' }), ul));
  }

  /* ============================================================
   *  3. L'atelier Python d'un TP
   * ============================================================ */
  function Atelier(zone, k, cle, b, allerA) {
    var py = PPP.etat(cle).py, c = CH[k], capture = null;
    py.oks = py.oks || {};
    var pas = [].slice.call(zone.querySelectorAll('.pas')), codes = pas.map(function (s) { return s.dataset.tache; }), suites = {}, vu = null;
    pas.forEach(function (s, i) {
      if (i === pas.length - 1) return;
      var t = b.tache(codes[i + 1]);
      suites[codes[i]] = bouton('Tâche ' + t.n + ' : ' + t.titre + ' →', function () { allerA(t.code); });
      s.append(el('p', { class: 'pas-suite' }, suites[codes[i]]));
    });
    /* « Pour t'entraîner » : la leçon qui explique la même chose, pas à pas */
    pas.forEach(function (s) {
      if (!s.dataset.leconLiee) return;
      var l = el('p', { class: 'vers-lecon' }, 'Pour t\'entraîner d\'abord : ');
      s.dataset.leconLiee.split(' ').forEach(function (x) {
        l.append(bouton('Leçon ' + x.slice(1) + ', ' + global.PPP_MINIS[x].titre.charAt(0).toLowerCase() + global.PPP_MINIS[x].titre.slice(1), function () { aller('python', x); }));
      });
      s.append(l);
    });
    function voir(code) {
      vu = codes.indexOf(code) < 0 ? codes[0] : code;
      pas.forEach(function (s) { s.hidden = s.dataset.tache !== vu; });
      if (py.pas !== vu) { py.pas = vu; }
    }
    function surModif(code) { py.code = code; if (capture) { PPP.perimer(cle, 'photo2'); capture.maj(); } PPP.noter(cle); }
    var bloc = PPP.Bloc(zone.querySelector('[data-bloc]'), {
      nom: c.nom, code: py.code || c.depart, depart: c.depart, check: c.check, attendus: c.attendus, oks: py.oks,
      numero: function (code) { var t = b.tache(code); return t.n + '. ' + t.titre; },
      surLance: function () { if (!py.lance) { py.lance = true; PPP.noter(cle); } },
      surModif: surModif,
      surOks: function (oks, erreur) {
        if (!erreur) { py.oks = bloc.oks; py.codeVerifie = bloc.editeur.lire(); py.le = new Date().toISOString(); }
        aider(erreur); PPP.noter(cle);
      }
    });
    PPP.brancherEssais(zone);
    /* « Ça bloque ? » : seulement après un essai manqué sur cette tâche */
    py.aides = py.aides || {};
    pas.forEach(function (s) { var d = s.querySelector('details'); if (d) d.hidden = !py.aides[s.dataset.tache]; });
    function aider(erreur) {
      var d = pas[codes.indexOf(vu)].querySelector('details');
      if (!d || bloc.editeur.lire().trim() === c.depart.trim()) return;
      if (erreur || c.attendus.some(function (a) { return a[2] === vu && !bloc.oks[a[0]]; })) { py.aides[vu] = true; d.hidden = false; }
    }
    /* La boucle du TP7 est fournie, pas à taper. Elle contient les calculs et
       la flèche des tâches d'avant : elle attend qu'elles soient réussies. */
    var zoneBoucle = zone.querySelector('[data-boucle]'), direBoucle = el('p', { class: 'dire', role: 'status' });
    var codeBoucle = el('pre', { class: 'fourni', text: c.boucle || '' }), ditVerrou = el('p', { class: 'verrou' });
    var btBoucle = bouton('Ajouter la boucle à mon programme', function () {
      var t = bloc.editeur.lire();
      if (/for\s+i\s+in\s+range\(10\)/.test(t)) { direBoucle.textContent = 'La boucle est déjà dans ton programme : exécute-le.'; return; }
      /* avant le dernier plt.show() : ce qui vient après ne s'affiche pas */
      var i = t.lastIndexOf('plt.show()');
      t = i < 0 ? t.replace(/\s*$/, '\n\n') + c.boucle + '\n\nplt.show()' : t.slice(0, i).replace(/\s*$/, '\n\n') + c.boucle + '\n\n' + t.slice(i);
      bloc.editeur.ecrire(t); surModif(t);
      direBoucle.textContent = 'La boucle est ajoutée, juste avant plt.show(). Exécute ton programme.';
    }, true);
    if (zoneBoucle) zoneBoucle.append(ditVerrou, codeBoucle, el('p', {}, btBoucle), direBoucle);
    function verrouBoucle(etatTache) {
      if (!zoneBoucle) return;
      var reste = ['q10', 'q11'].filter(function (x) { return etatTache(b.tache(x)) === 'à faire'; }).map(function (x) { return b.tache(x).n; });
      ditVerrou.hidden = !reste.length; codeBoucle.hidden = btBoucle.hidden = !!reste.length;
      if (reste.length) ditVerrou.textContent = 'Elle s\'affichera ici quand ' + (reste.length > 1 ? 'les tâches ' + reste.join(' et ') + ' seront réussies.' : 'la tâche ' + reste[0] + ' sera réussie.');
    }
    var ici = zone.querySelector('[data-capture-ici]');
    if (ici) {
      capture = PPP.Capture({
        cle: cle, code: 'photo2', bouton: 'Enregistrer mon graphique', titre: b.nom + ' · Mon graphique',
        fournir: function () {
          var f = bloc.figure, o = bloc.oks;
          if (bloc.execute && bloc.editeur.lire() !== bloc.execute) return { refus: 'Ton programme a changé : exécute-le, puis enregistre.' };
          if (!f || !f.naturalWidth) return { refus: 'Exécute d\'abord ton programme : c\'est le graphique affiché qui sera enregistré.' };
          return { source: f, donnees: { code: bloc.editeur.lire() }, consignes: [
            { t: 'trajectoire reliée, axes nommés', ok: !!(o.relie && o.axes) }, { t: 'position réelle en rouge', ok: !!o.rouge }, { t: 'vecteur déplacement tracé', ok: !!o.vecteur }] };
        }
      });
      ici.append(capture.noeud);
    }
    voir(py.pas);
    return {
      noeud: zone, voir: voir, a: function (code) { return codes.indexOf(code) >= 0; },
      avancement: function (etatTache) { verrouBoucle(etatTache); codes.forEach(function (x) { if (suites[x]) suites[x].classList.toggle('fort', etatTache(b.tache(x)) !== 'à faire'); }); }
    };
  }

  /* ============================================================
   *  4. Python pas à pas
   * ============================================================ */
  function ouvrirPython() {
    var cle = 'pc-tp-python', noeud = PARTIES.python.noeud, etat = PPP.etat(cle);
    noeud.append(gabarit('g-python'));
    var liste = noeud.querySelector('#lecons-nav'), lecons = [].slice.call(noeud.querySelectorAll('.lecon')), bts = {};
    PPP.brancherEssais(noeud);
    lecons.forEach(function (s, i) {
      var code = s.dataset.lecon, c = CH.lecons[code], e = etat.py[code] = etat.py[code] || {}, titre = global.PPP_MINIS[code].titre;
      e.oks = e.oks || {}; e.minis = Array.isArray(e.minis) ? e.minis : [];
      s.querySelector('h4').textContent = (i + 1) + '. ' + titre; s.tabIndex = -1;
      Minis(s.querySelector('[data-minis]'), code, e.minis, function () { PPP.noter(cle); avancement(); });
      var bloc = PPP.Bloc(s.querySelector('[data-exo]'), {
        nom: c.nom, code: e.code == null ? c.depart : e.code, depart: c.depart, check: c.check, attendus: c.attendus, oks: e.oks,
        surModif: function (t) { e.code = t; PPP.noter(cle); },
        /* un exercice réussi le reste, même si l'élève essaie ensuite autre chose */
        surOks: function (o, erreur) { if (!erreur) { e.oks = bloc.oks; if (c.attendus.every(function (a) { return e.oks[a[0]]; })) e.reussi = true; } PPP.noter(cle); }
      });
      bts[code] = el('button', { type: 'button', onclick: function () { s.scrollIntoView({ block: 'start' }); } }, el('b', { text: String(i + 1) }), titre, el('small'));
      liste.append(el('li', {}, bts[code]));
    });
    function avancement() {
      global.PPP_ENTRAINEMENT(etat.py).forEach(function (l, i) {
        if (!bts[l.code]) return;
        var f = l.faits + (l.exo ? 1 : 0);
        lecons[i].classList.toggle('reussie', l.finie); bts[l.code].classList.toggle('fait', l.finie);
        bts[l.code].lastChild.textContent = l.finie || !f ? '' : f + ' sur ' + (l.total + 1);
      });
    }
    avancement();
    return { avancement: avancement, montrer: function (code) {
      adresse('#python'); PPP.python.demarrer();
      var s = typeof code === 'string' && lecons.filter(function (x) { return x.dataset.lecon === code; })[0];
      if (!s) return;
      s.scrollIntoView({ block: 'start' }); s.focus({ preventScroll: true });
      /* les éditeurs, plus courts que les zones de texte, arrivent après : on se replace */
      PPP.editeursPrets().then(function () { global.requestAnimationFrame(function () { global.requestAnimationFrame(function () { if (doc.activeElement === s) s.scrollIntoView({ block: 'start' }); }); }); });
    } };
  }

  /* Les questions d'une leçon : la suivante apparaît quand la précédente est
     juste. Une question réussie reste affichée, avec sa réponse. */
  function Minis(zone, code, etat, surChange) {
    var l = global.PPP_MINIS[code].questions, titre = el('p', { class: 'minis-titre' }), ol = el('ol', { class: 'minis' });
    zone.append(titre, ol);
    function compter() { var f = l.filter(function (x, i) { return etat[i] && etat[i].ok; }).length; titre.textContent = 'À valider, une question après l\'autre : ' + f + ' sur ' + l.length; }
    function poser(i) {
      if (i >= l.length) return;
      var x = l[i], e = etat[i] = etat[i] || { ok: false, n: 0 }, id = 'mini-' + code + '-' + i, champ, lire;
      var dire = el('p', { class: 'mini-dire', role: 'status' }), li = el('li', {}, el('p', { class: 'mini-q', id: id }, x.q), x.code ? el('pre', { class: 'fourni', text: x.code }) : null);
      ol.append(li);
      function reussie() {
        li.classList.add('ok');
        li.append(el('p', { class: 'mini-rep' }, '✓ ', x.choix ? x.choix[x.bonne] : /;/.test(x.attendu[0]) ? '(' + x.attendu[0].replace(';', ' ; ') + ')' : x.attendu[0]), dire);
        dire.textContent = x.oui;
      }
      if (e.ok) { reussie(); poser(i + 1); return; }
      if (x.choix) {
        champ = el('fieldset', { 'aria-labelledby': id });
        x.choix.forEach(function (c, j) { champ.append(el('label', {}, el('input', { type: 'radio', name: id, value: j }), el('span', { class: /[(='*]|Error/.test(c) ? 'mono' : '', text: c }))); });
        lire = function () { var r = champ.querySelector(':checked'); return r ? +r.value : null; };
      } else {
        champ = el('input', { type: 'text', 'aria-labelledby': id, autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', maxlength: 80, class: 'mono' });
        lire = function () { return champ.value.trim() || null; };
      }
      var f = el('form', { class: 'mini-form' }, champ, el('button', { class: 'btn' }, 'Valider'));
      f.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var r = lire();
        if (r === null) { dire.textContent = x.choix ? 'Choisis une réponse.' : 'Écris ta réponse.'; return; }
        e.n++; li.classList.remove('non');
        if (!global.PPP_MINI_JUSTE(x, r)) { li.classList.add('non'); dire.textContent = 'Pas encore. ' + x.non; surChange(); return; }
        e.ok = true; f.remove(); reussie(); poser(i + 1); compter(); surChange();
        var s = li.nextElementSibling && li.nextElementSibling.querySelector('input'); if (s) s.focus({ preventScroll: true });
      });
      li.append(f, dire);
    }
    poser(0); compter();
  }

  /* ============================================================
   *  Départ
   * ============================================================ */
  doc.getElementById('ouvrir-memo').addEventListener('click', function () { doc.getElementById('memo').showModal(); });
  /* Reconnexion : on enregistre d'abord ce qui attend — si c'est le même compte. */
  if (P && P.surRechargement) P.surRechargement(function () {
    var avant = PPP.pseudo;
    if (PPP.mode !== 'eleve') return null;
    return P.session().then(function (m) { return m && m.pseudo === avant ? PPP.toutEnregistrer() : null; });
  });
  PPP.ouvrir().then(function (r) {
    if (r === 'eleve') verifierEleve();
    else if (r === 'prof' || r === 'demo') entrer();
    else PORTES[r]();
  }).catch(function (e) { global.console.error(e); PORTES.reseau(); });
})(window);
