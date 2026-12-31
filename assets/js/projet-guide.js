/* ============================================================
 *  projet-guide.js — l'accueil et la visite guidée de prof/projet.html (31/12/2026)
 *
 *  1. Deux cartes : les vœux, puis le choix d'un chat parmi huit.
 *  2. La visite : le chat se pose à côté des VRAIS éléments de la page,
 *     éclairés l'un après l'autre. Pendant la visite, la page ne reçoit
 *     aucun clic : on ne valide pas un groupe par mégarde.
 *
 *  Tout reste sur l'appareil (localStorage 'projet.accueil').
 *
 *  GuideProjet.demarrer({ bouton, avant, fete })
 *    bouton  le bouton « Guide » de l'en-tête, qui relance la visite ;
 *    avant   appelée au début de la visite (revenir sur son espace) ;
 *    fete    fete(x, y) : les confettis de la page.
 * ============================================================ */
(function (global) {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };

  /* ---------- les huit chats ---------- */
  var CHATS = {
    heureux:  { nom: 'heureux',     c: '#e9a04c', f: '#c97a26', cl: '#fbe3c3', o: 'hautes', y: 'arcs',    b: 'sourire', joues: 1, raies: 1, avant: 'Il ronronne déjà.', apres: 'Il ronronne plus fort. Corrélation ou causalité ? Il s’en moque.' },
    triste:   { nom: 'triste',      c: '#93a3b5', f: '#6d7e92', cl: '#dfe6ee', o: 'basses', y: 'grands',  b: 'moue',    larme: 1, raies: 1, avant: 'Caresse-le, pour voir.', apres: 'Ça va déjà mieux. Efficacité scientifiquement non prouvée.' },
    endormi:  { nom: 'endormi',     c: '#d8bf98', f: '#a98a5e', cl: '#f8eedd', o: 'hautes', y: 'clos',    b: 'petite',  joues: 1, zzz: 1,   avant: 'Chut. La visite se fera à voix basse.', apres: 'Une oreille a bougé. C’est tout pour aujourd’hui.' },
    grognon:  { nom: 'grognon',     c: '#857a70', f: '#574d45', cl: '#d5cdc4', o: 'basses', y: 'plisses', b: 'droite',  raies: 1, avant: 'Il n’avait pas demandé à être réveillé.', apres: 'Il tolère. C’est un grand honneur.' },
    surpris:  { nom: 'surpris',     c: '#3a3a44', f: '#8d8d9b', cl: '#f3f1ee', o: 'hautes', y: 'ronds',   b: 'rond',    avant: 'Un groupe a rendu son travail en avance.', apres: 'Il demande à vérifier la date.' },
    affame:   { nom: 'affamé',      c: '#c8693a', f: '#8f421c', cl: '#f6d9c4', o: 'hautes', y: 'envie',   b: 'langue',  gamelle: 1, raies: 1, avant: 'On lui avait parlé d’un projet avec des souris.', apres: 'Les caresses ne se mangent pas. Il a vérifié.' },
    vacances: { nom: 'en vacances', c: '#eadfca', f: '#b79f76', cl: '#fbf6ec', o: 'hautes', y: 'soleil',  b: 'sourire', taches: 1, avant: 'Il a rangé ses copies. Il ne sait plus où.', apres: 'Il ne les cherche pas beaucoup.' },
    labo:     { nom: 'de labo',     c: '#eadfcb', f: '#6d5442', cl: '#f8f2e7', o: 'hautes', y: 'lunettes', b: 'petite', masque: 1, tube: 1, avant: 'Il demande où est le groupe témoin.', apres: 'Une seule caresse ? Ce n’est pas une série de mesures.' }
  };
  var ORDRE = ['heureux', 'triste', 'endormi', 'grognon', 'surpris', 'affame', 'vacances', 'labo'];

  function trait(d, c, l) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + l + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function deuxFois(f) { return f(60, 1) + f(100, -1); }

  function yeux(k, f) {
    var n = '#2b2118';
    if (k === 'arcs') return trait('M50 64q9-12 18 0M92 64q9-12 18 0', n, 4);
    if (k === 'clos') return trait('M50 63q9 9 18 0M92 63q9 9 18 0', n, 4);
    if (k === 'grands') return deuxFois(function (x) { return '<circle cx="' + x + '" cy="65" r="9" fill="' + n + '"/><circle cx="' + (x + 3) + '" cy="61" r="3.4" fill="#fff"/>'; }) + trait('M47 52l16-6M113 52l-16-6', f, 4);
    if (k === 'plisses') return deuxFois(function (x, s) { return '<circle cx="' + x + '" cy="66" r="9" fill="#e9c75a"/><ellipse cx="' + x + '" cy="67" rx="2.6" ry="6.5" fill="' + n + '"/><path d="M' + (x - 13 * s) + ' 52L' + (x + 12 * s) + ' 61L' + (x + 12 * s) + ' 50Z" fill="#857a70"/>'; }) + trait('M46 53l25 10M114 53l-25 10', n, 4);
    if (k === 'ronds') return deuxFois(function (x) { return '<circle cx="' + x + '" cy="64" r="13" fill="#f2d45c"/><circle cx="' + x + '" cy="64" r="5" fill="' + n + '"/><circle cx="' + (x + 2) + '" cy="61" r="1.8" fill="#fff"/>'; });
    if (k === 'envie') return deuxFois(function (x) { return '<circle cx="' + x + '" cy="65" r="11" fill="' + n + '"/><circle cx="' + (x + 3) + '" cy="61" r="4.4" fill="#fff"/><circle cx="' + (x - 4) + '" cy="69" r="2.4" fill="#fff"/>'; });
    if (k === 'soleil') return '<path d="M42 54h34v8q-2 15-17 15t-17-15ZM84 54h34v8q-2 15-17 15t-17-15Z" fill="#26262e"/>' + trait('M34 56L42 56M76 57q4-4 8 0M118 56L126 56', '#26262e', 4) + trait('M49 60l7-3M91 60l7-3', '#8f97ad', 3);
    return deuxFois(function (x) { return '<circle cx="' + x + '" cy="65" r="14" fill="#fff" fill-opacity=".75" stroke="#2f6b70" stroke-width="3.5"/><circle cx="' + x + '" cy="65" r="6" fill="#3f84ad"/><circle cx="' + x + '" cy="65" r="2.8" fill="' + n + '"/><circle cx="' + (x + 2) + '" cy="62" r="1.7" fill="#fff"/>'; }) + trait('M74 64q6-5 12 0M46 62l-9-3M114 62l9-3', '#2f6b70', 3.5);
  }
  function bouche(k) {
    var n = '#2b2118';
    if (k === 'sourire') return trait('M80 81v3q-8 10-16 2M80 84q8 10 16 2', n, 3);
    if (k === 'moue') return trait('M80 80v5M70 93q10-10 20 0', n, 3);
    if (k === 'droite') return trait('M80 81v6M69 91q5-4 11-4t11 4', n, 3);
    if (k === 'rond') return trait('M80 81v3', n, 3) + '<ellipse cx="80" cy="91" rx="5.5" ry="6.5" fill="#8c3b3b" stroke="' + n + '" stroke-width="2.5"/>';
    if (k === 'langue') return trait('M80 81v3q-8 8-15 2M80 84q8 8 15 2', n, 3) + '<path d="M82 88q1 11 7 10t4-11q-6 3-11 1Z" fill="#ef8d92" stroke="#c4625a" stroke-width="1.5"/>';
    return trait('M80 81v3q-5 6-10 2M80 84q5 6 10 2', n, 3);
  }
  function chat(k) {
    var a = CHATS[k] || CHATS.heureux, bas = a.o === 'basses', or = a.masque ? a.f : a.c, pattes = a.masque ? a.f : a.taches ? '#dc9a52' : a.cl, s;
    s = '<svg class="chat chat-' + k + '" viewBox="0 0 160 160" role="img" aria-label="Chat ' + a.nom + '">'
      + '<path class="queue" d="' + (k === 'surpris' ? 'M116 132C146 128 144 92 146 70' : bas || k === 'endormi' ? 'M118 138C140 146 152 144 154 136' : 'M118 134C150 134 150 100 138 84') + '" fill="none" stroke="' + (a.masque ? a.f : a.c) + '" stroke-width="' + (k === 'surpris' ? 18 : 12) + '" stroke-linecap="round"/>'
      + '<ellipse cx="80" cy="125" rx="42" ry="29" fill="' + a.c + '"/><ellipse cx="80" cy="131" rx="22" ry="19" fill="' + a.cl + '"/>'
      + (a.taches ? '<path d="M100 104q22 4 20 24q-16 4-22-8Z" fill="#dc9a52"/>' : '')
      + '<ellipse cx="62" cy="151" rx="13" ry="6.5" fill="' + pattes + '"/><ellipse cx="98" cy="151" rx="13" ry="6.5" fill="' + pattes + '"/>'
      + '<g class="tete-c">'
      + (bas ? '<path d="M42 52L14 54L56 32ZM118 52L146 54L104 32Z" fill="' + or + '"/><path d="M41 49L25 51L49 40ZM119 49L135 51L111 40Z" fill="#c9b3bb"/>'
             : '<path d="M38 52L42 12L72 34ZM122 52L118 12L88 34Z" fill="' + or + '"/><path d="M46 40L48 23L61 34ZM114 40L112 23L99 34Z" fill="#f4b8a8"/>')
      + '<ellipse cx="80" cy="66" rx="48" ry="40" fill="' + a.c + '"/>'
      + (a.taches ? '<path d="M88 27q34 2 39 34q-20 6-31-8q-10-12-8-26Z" fill="#dc9a52"/><path d="M35 53q2-16 16-22q8 10 0 19q-8 6-16 3Z" fill="#5d5148"/>' : '')
      + (a.masque ? '<ellipse cx="80" cy="74" rx="31" ry="25" fill="' + a.f + '" opacity=".55"/>' : '')
      + (a.raies ? trait('M80 28v13M69 30l2 10M91 30l-2 10', a.f, 4) : '')
      + '<ellipse cx="80" cy="82" rx="25" ry="17" fill="' + a.cl + '"/>'
      + yeux(a.y, a.f)
      + (a.joues ? '<circle cx="46" cy="77" r="6" fill="#f08f74" opacity=".55"/><circle cx="114" cy="77" r="6" fill="#f08f74" opacity=".55"/>' : '')
      + (a.larme ? '<path class="larme" d="M104 77q6 9 0 12q-6-3 0-12Z" fill="#5aa7dd"/>' : '')
      + bouche(a.b) + '<path d="M75 75h10l-5 6Z" fill="#c4625a"/>'
      + trait('M34 76L12 72M34 83L13 87M126 76l22-4M126 83l21 4', a.f, 2) + '</g>'
      + (a.zzz ? '<g class="zzz" fill="#5f4b73" font-family="Spectral,Georgia,serif" font-weight="700"><text x="122" y="34" font-size="22">z</text><text x="136" y="20" font-size="16">z</text></g>' : '')
      + (a.gamelle ? '<path d="M50 143h60l-7 15H57Z" fill="#2f6b70"/><ellipse cx="80" cy="143" rx="30" ry="5" fill="#24545a"/>' : '')
      + (a.tube ? '<path d="M113 112h14v32q0 7-7 7t-7-7Z" fill="#fff" fill-opacity=".85" stroke="#2f6b70" stroke-width="2.5"/><path d="M114.500 128h11v16q0 5.500-5.500 5.500t-5.500-5.500Z" fill="#7fb35f"/><circle class="bulle-t" cx="120" cy="124" r="2.200" fill="#7fb35f"/><ellipse cx="111" cy="136" rx="9" ry="7" fill="' + a.f + '"/>' : '');
    return s + '</svg>';
  }

  /* ---------- le style ---------- */
  var CSS = '.chat{display:block;width:100%;height:auto;overflow:visible}.chat .queue{transform-origin:118px 134px;animation:g-queue 1.6s ease-in-out infinite alternate}.chat-triste .queue,.chat-endormi .queue{animation-duration:4s}.chat-surpris .queue{animation-duration:.5s}'
    + '.chat .tete-c{transform-origin:80px 100px}.chat-heureux .tete-c,.chat-affame .tete-c,.chat-vacances .tete-c{animation:g-penche 2.2s ease-in-out infinite alternate}.chat-endormi .tete-c{animation:g-dort 3.4s ease-in-out infinite alternate}'
    + '.chat .larme{animation:g-larme 2.4s ease-in infinite}.chat .zzz{animation:g-zzz 3.4s ease-in-out infinite}.chat .bulle-t{animation:g-bulle 1.8s ease-out infinite}'
    + '@keyframes g-queue{from{transform:rotate(-7deg)}to{transform:rotate(11deg)}}@keyframes g-penche{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}@keyframes g-dort{to{transform:translateY(4px)}}@keyframes g-larme{0%{opacity:0;transform:translateY(-3px)}30%{opacity:1}100%{opacity:0;transform:translateY(20px)}}@keyframes g-zzz{0%{opacity:0;transform:translate(-4px,8px)}50%{opacity:1}100%{opacity:0;transform:translate(6px,-8px)}}@keyframes g-bulle{from{opacity:1}to{opacity:0;transform:translateY(-14px)}}'
    + '#btn-chat{padding:2px 10px 2px 6px;display:inline-flex;gap:6px;align-items:center}#btn-chat .chat{width:30px}'
    + '#accueil{border:0;border-radius:20px;padding:0;width:min(780px,95vw);max-height:94vh;color:#2b2118;background:#faf9f3;box-shadow:0 20px 60px rgba(43,33,24,.35)}#accueil:not([open]){display:none}#accueil[open]{position:fixed;top:0;right:0;bottom:0;left:0;margin:auto;height:-webkit-fit-content;height:fit-content;z-index:50;overflow:auto}#accueil::backdrop{background:rgba(43,33,24,.5)}'
    + '.carte-a{padding:22px 26px 14px;min-height:380px;display:flex;flex-direction:column;justify-content:center;text-align:center;animation:monte .35s both}.carte-a h2{font-size:28px;margin-bottom:8px}.carte-a p{margin:6px 0}'
    + '.guirlande{display:flex;justify-content:space-between;padding:12px 20px 0;height:30px}.guirlande i{width:11px;height:15px;border-radius:50% 50% 55% 55%;background:var(--c);animation:g-lueur 1.5s ease-in-out infinite alternate;animation-delay:var(--d)}@keyframes g-lueur{from{opacity:.3}to{opacity:1;box-shadow:0 0 11px var(--c)}}'
    + '.choix{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:12px}.choix button{border:2px solid #d8cfba;border-radius:18px;background:#fff;padding:10px 10px 8px;font:600 17px Spectral,Georgia,serif;transition:transform .18s,border-color .18s}.choix button:hover{transform:translateY(-4px) rotate(-1deg);border-color:#4f7a3a}.choix .chat{max-width:128px;margin:0 auto 4px}'
    + '.caresse{border:0;background:none;width:220px;margin:0 auto;padding:0}.pied{display:flex;align-items:center;gap:8px;justify-content:space-between;padding:0 24px 20px}'
    + '#voile{position:fixed;top:0;right:0;bottom:0;left:0;z-index:40;cursor:default;touch-action:none}#voile.sombre{background:rgba(43,33,24,.5)}#halo{position:fixed;z-index:41;border-radius:14px;box-shadow:0 0 0 4px #e0b04c,0 0 0 200vmax rgba(43,33,24,.58);pointer-events:none;transition:left .35s,top .35s,width .35s,height .35s}'
    + '#bulle{position:fixed;z-index:42;width:min(430px,calc(100vw - 20px));background:#faf9f3;border-radius:18px;padding:14px 16px;box-shadow:0 14px 44px rgba(43,33,24,.4);display:grid;grid-template-columns:92px 1fr;gap:4px 14px;align-items:center;transition:left .35s,top .35s}#bulle h2{font-size:20px;margin-bottom:3px}#bulle p{margin:0;font-size:15.500px}#bulle .pied-b{grid-column:1/-1;display:flex;gap:8px;align-items:center;margin-top:8px}#bulle .pas{flex:1;color:#5a4c3a;font-size:13.500px}'
    + '@media (max-width:640px){.choix{grid-template-columns:repeat(2,1fr)}.choix .chat{max-width:96px}.carte-a{padding:16px 14px 10px}.carte-a h2{font-size:23px}#bulle{grid-template-columns:64px 1fr}}'
    + '@media (prefers-reduced-motion:reduce){#halo,#bulle,.chat *{transition:none!important;animation:none!important}}';

  /* ---------- la mémoire, sur l'appareil ---------- */
  var CLE = 'projet.accueil', mem = {}, opt = {}, carte = 0, caresse = false, pas = -1, bulle, halo, voile;
  try { mem = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) {}
  if (!CHATS[mem.chat]) mem.chat = null;
  function garder() { try { localStorage.setItem(CLE, JSON.stringify(mem)); } catch (e) {} }
  function calme() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }

  /* ---------- les deux cartes d'accueil ---------- */
  function dessinerCarte() {
    var h, g = '';
    var j = new Date().toLocaleDateString('sv-SE'), voeux = j <= '2027-01-03' ? ['Bonnes fêtes&nbsp;!', '🎄'] : j <= '2027-01-31' ? ['Bonne année&nbsp;!', '✨'] : ['Bonjour&nbsp;!', '🌱'];
    if (carte === 0) h = '<h2>' + voeux[0] + '</h2><p style="font-size:19px">De la part de Loïc.</p><p style="font-size:46px;margin:14px 0">' + voeux[1] + '</p><p class="aide">Voici ta page pour suivre tes groupes de SVT.</p>';
    else if (!mem.chat) h = '<h2>Aujourd’hui, tu es plutôt chat…</h2><div class="choix">' + ORDRE.map(function (k) { return '<button data-chat="' + k + '">' + chat(k) + CHATS[k].nom + '</button>'; }).join('') + '</div>';
    else { var c = CHATS[mem.chat], k = caresse && mem.chat === 'triste' ? 'heureux' : mem.chat;
      h = '<h2>Chat ' + c.nom + '</h2><button class="caresse" data-caresse aria-label="Caresser le chat">' + chat(k) + '</button><p style="font-size:18px" aria-live="polite">' + (caresse ? c.apres : c.avant) + '</p><p><button class="btn mini" data-rechoisir>Changer de chat</button></p>'; }
    for (var i = 0; i < 13; i++) g += '<i style="--c:' + ['#c0392b', '#e0b04c', '#4f7a3a', '#2f6b70'][i % 4] + ';--d:' + (i % 4) * .35 + 's"></i>';
    var attend = carte === 1 && !mem.chat;
    $('#accueil').innerHTML = (j <= '2027-01-31' ? '<div class="guirlande" aria-hidden="true">' + g + '</div>' : '') + '<div class="carte-a">' + h + '</div>'
      + '<div class="pied"><button class="btn mini" data-acc="passer">Voir directement ma page</button><button class="btn plein" data-acc="suite"' + (attend ? ' disabled style="opacity:.4"' : '') + '>' + (carte ? 'Commencer la visite' : 'Suivant') + '</button></div>';
    dessinerBouton();
  }
  function dessinerBouton() { opt.bouton.innerHTML = chat(mem.chat || 'heureux') + 'Guide'; opt.bouton.hidden = false; }
  /* <dialog> manque sur les iPad d'avant 15.4 : on l'ouvre alors comme un simple cadre */
  function montrerCarte() { var d = $('#accueil'); if (d.hasAttribute('open')) return; if (d.showModal) return d.showModal(); d.setAttribute('open', ''); voile.className = 'sombre'; voile.hidden = false; }
  function fermerCarte() { var d = $('#accueil'); if (!d.hasAttribute('open')) return; if (d.close) d.close(); else { d.removeAttribute('open'); voile.className = ''; voile.hidden = true; mem.vu = true; garder(); opt.bouton.focus({ preventScroll: true }); } }
  function ouvrir(n) { carte = n; caresse = false; dessinerCarte(); montrerCarte(); var s = $('#accueil [data-acc=suite]'); if (s && !s.disabled) s.focus(); }

  /* ---------- la visite, sur la page elle-même ---------- */
  function visible(e) { return e && e.offsetParent !== null; }
  var VISITE = [
    { cible: ['#dates'], t: 'Les dates', x: 'La prochaine échéance est en orange.' },
    { cible: ['.espaces'], t: 'Deux espaces', x: 'À gauche, tes groupes de SVT. À droite, ceux de Loïc : tu peux les lire, pas les modifier.' },
    { cible: ['#groupes .g .tete', '#groupes .g .etapes'], t: 'Un groupe', x: 'Tes élèves, le nombre de places, et une barre qui montre où en est le pré-projet. « À lire » apparaît quand le groupe a écrit depuis ta dernière réponse.' },
    { cible: ['#groupes .g .reponse'], t: 'Ta réponse', x: 'Écris, puis choisis : commenter, demander de revoir, ou valider. Tes élèves lisent ta réponse sur leur page.' },
    { cible: ['#groupes .prop'], t: 'Une proposition', x: 'Un de tes élèves a proposé ce texte à son groupe. « Mettre en place » (ou « Retenir », pour une idée) l’adopte, « Écarter » le refuse.' },
    { cible: ['#groupes .g .etapes'], sauf: '#groupes .prop', t: 'Les propositions', x: 'Quand un de tes élèves proposera un titre ou une question à son groupe, son texte apparaîtra ici, avec deux boutons : « Mettre en place » et « Écarter ».' },
    { cible: ['#sans .bloc'], t: 'Élèves sans groupe', x: 'Choisis un de tes groupes dans la liste, puis « Placer ».' },
    { cible: ['#bloc-noms'], t: 'Les vrais noms', x: 'Loïc partage avec toi un fichier Excel. Choisis-le ici : les noms remplacent les pseudonymes. Rien n’est envoyé, et tout s’efface quand tu cliques sur « Quitter » : garde le fichier.' },
    { cible: ['#btn-eleves'], t: 'La page des élèves', x: 'Ce bouton l’ouvre comme si tu étais élève, dans un groupe inventé. Clique partout, rien n’est enregistré.' },
    { cible: ['#travaux'], t: 'La suite est en travaux', x: 'Les dépôts en cinq étapes, le dialogue avec les groupes et la grille d’évaluation arrivent pour la prochaine période. Le brouillon s’essaie déjà.' },
    { cible: ['#btn-chat'], t: 'Ton avis compte', x: 'Une date, un mot, un bouton, un chat : tout peut changer. Envoie un petit mail à Loïc. Et ce bouton relance la visite.', fin: true }
  ];
  function cibles(v) { return v.cible.map(function (s) { return $(s); }).filter(visible); }
  function etapes() { return VISITE.filter(function (v) { return cibles(v).length && !(v.sauf && $(v.sauf)); }); }

  function placer() {
    if (pas < 0) return;
    var l = etapes(), v = l[pas]; if (!v) return;
    var r = cibles(v).map(function (e) { return e.getBoundingClientRect(); }).reduce(function (a, b) {
      return { left: Math.min(a.left, b.left), top: Math.min(a.top, b.top), right: Math.max(a.right, b.right), bottom: Math.max(a.bottom, b.bottom) }; });
    var m = 7, H = innerHeight, W = document.documentElement.clientWidth, bh = bulle.offsetHeight, bl = bulle.offsetWidth;
    halo.style.cssText = 'left:' + (r.left - m) + 'px;top:' + (r.top - m) + 'px;width:' + (r.right - r.left + 2 * m) + 'px;height:' + (r.bottom - r.top + 2 * m) + 'px';
    var y = r.bottom + m + 12;
    if (y + bh > H - 8) y = r.top - m - 12 - bh;
    if (y < 8) y = H - bh - 10;
    y = Math.max(8, Math.min(y, H - bh - 8));
    bulle.style.left = Math.max(10, Math.min(W - bl - 10, (r.left + r.right) / 2 - bl / 2)) + 'px'; bulle.style.top = y + 'px';
  }
  function montrer(n) {
    var l = etapes(), v = l[n]; if (!v) return finir();
    pas = n;
    var c = cibles(v), haut = c[0].getBoundingClientRect(), bas = c[c.length - 1].getBoundingClientRect();
    bulle.innerHTML = '<div>' + chat(mem.chat || 'heureux') + '</div><div aria-live="polite"><h2>' + v.t + '</h2><p>' + v.x + '</p></div>'
      + '<div class="pied-b"><button class="btn mini" data-v="non">Arrêter</button><span class="pas">' + (n + 1) + ' sur ' + l.length + '</span>' + (n ? '<button class="btn mini" data-v="prec" aria-label="Étape précédente">←</button>' : '') + '<button class="btn plein" data-v="suiv">' + (v.fin ? 'Terminé' : 'Suivant') + '</button></div>';
    var milieu = (haut.top + bas.bottom) / 2, grand = bas.bottom - haut.top > innerHeight * .45;
    scrollBy({ top: grand ? haut.top - 70 : milieu - innerHeight * .4, behavior: 'instant' });
    placer(); bulle.querySelector('[data-v=suiv]').focus({ preventScroll: true });
  }
  function visiter() {
    fermerCarte();
    if (opt.avant) opt.avant();
    [voile, halo, bulle].forEach(function (e) { e.hidden = false; });
    montrer(0);
  }
  function finir(content) {
    pas = -1; [voile, halo, bulle].forEach(function (e) { e.hidden = true; });
    mem.vu = true; garder();
    if (content && opt.fete) { var r = opt.bouton.getBoundingClientRect(); opt.fete(r.left + r.width / 2, r.top + 20); }
    opt.bouton.focus({ preventScroll: true });
  }

  /* le clavier reste dans la bulle ou dans la carte */
  function tourner(dans, ev) {
    var l = [].slice.call(dans.querySelectorAll('button:not([disabled])')), i = l.indexOf(document.activeElement);
    ev.preventDefault(); l[i < 0 ? 0 : (i + (ev.shiftKey ? l.length - 1 : 1)) % l.length].focus();
  }

  function demarrer(o) {
    opt = o;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var d = document.createElement('dialog'); d.id = 'accueil'; d.setAttribute('aria-label', 'Accueil'); document.body.appendChild(d);
    voile = document.createElement('div'); voile.id = 'voile'; halo = document.createElement('div'); halo.id = 'halo';
    bulle = document.createElement('div'); bulle.id = 'bulle'; bulle.setAttribute('role', 'dialog'); bulle.setAttribute('aria-label', 'Visite guidée');
    [voile, halo, bulle].forEach(function (e) { e.hidden = true; document.body.appendChild(e); });

    d.addEventListener('close', function () { mem.vu = true; garder(); });
    d.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-chat],[data-caresse],[data-rechoisir],[data-acc]'); if (!b) return;
      if (b.dataset.acc === 'passer') return fermerCarte();
      if (b.dataset.acc === 'suite') return carte ? visiter() : ouvrir(1);
      if (b.dataset.chat) { mem.chat = b.dataset.chat; caresse = false; }
      else if ('caresse' in b.dataset) caresse = true;
      else { mem.chat = null; caresse = false; }
      garder(); dessinerCarte();
      var c = $('#accueil [data-caresse]'); if (caresse && c && opt.fete) { var r = c.getBoundingClientRect(); opt.fete(r.left + r.width / 2, r.top + 60); }
      (c || $('#accueil [data-chat]')).focus({ preventScroll: true });
    });
    bulle.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-v]'); if (!b) return;
      if (b.dataset.v === 'non') finir(); else if (b.dataset.v === 'prec') montrer(pas - 1);
      else if (pas >= etapes().length - 1) finir(true); else montrer(pas + 1);
    });
    document.addEventListener('keydown', function (ev) {
      if (pas < 0) { /* la carte d'accueil, quand le navigateur ne sait pas la rendre modale */
        if (d.showModal || !d.hasAttribute('open')) return;
        if (ev.key === 'Escape') fermerCarte(); else if (ev.key === 'Tab') tourner(d, ev); return; }
      if (ev.key === 'Escape') finir();
      else if (ev.key === 'ArrowRight' && pas < etapes().length - 1) montrer(pas + 1);
      else if (ev.key === 'ArrowLeft' && pas > 0) montrer(pas - 1);
      else if (ev.key === 'Tab') tourner(bulle, ev);
    });
    /* la page ne défile pas pendant la visite : c'est « Suivant » qui la déplace */
    ['wheel', 'touchmove'].forEach(function (n) { document.addEventListener(n, function (ev) { if (pas >= 0) ev.preventDefault(); }, { passive: false }); });
    addEventListener('scroll', placer, { passive: true }); addEventListener('resize', placer);
    opt.bouton.addEventListener('click', function () { ouvrir(1); });
    dessinerBouton();
    if (!mem.vu) ouvrir(0);
  }

  global.GuideProjet = { demarrer: demarrer, chat: chat, CHATS: CHATS, ORDRE: ORDRE };
})(window);
