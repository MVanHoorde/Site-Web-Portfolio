/* ============================================================
 *  etapes/accueil.js — « On s'installe » (module de la séance)
 *
 *  Projection : le logo de l'établissement en grand, l'accroche, un grand
 *  QR, l'adresse, le compteur de tablettes qui monte en direct (une bulle
 *  à chaque arrivée), et en bas la ligne discrète sur les traces.
 *  Tablette   : le logo, « Je suis là » → ctx.repondre('present', true),
 *               puis attente ; la ligne sur les traces dès le premier écran.
 *  Conducteur : le nombre de présents.
 *  Options    : accroche, traces (texte de la tablette), tracesEcran
 *               (texte de la projection). Sans texte, pas de ligne.
 * ============================================================ */
(function () {
  'use strict';
  if (!window.Seance) return;
  var esc = Seance.esc;
  var EMOJIS = ['👋', '🙌', '✨', '☕', '📱', '🙂'];
  var LOGO_ECRAN = '../assets/img/logo-couleurs-blanc.png';  // fond marine
  var LOGO_TABLETTE = '../assets/img/logo-couleurs.png';     // fond clair
  var ALT = 'Logo de l’établissement';

  function option(ctx, nom) {
    return (ctx.etape.options && ctx.etape.options[nom]) || '';
  }
  function ligneTraces(texte) {
    return texte ? '<p class="s-accueil-traces"><span aria-hidden="true">⏱</span> ' + esc(texte) + '</p>' : '';
  }

  Seance.enregistrer('accueil', {
    projeter: function (el, ctx) {
      var accroche = option(ctx, 'accroche');
      el.innerHTML =
        '<div class="s-accueil">' +
          '<div class="s-accueil-qr">' + Seance.qrSvg(Seance.adresseTablette(), { marge: 1 }) + '</div>' +
          '<div class="s-accueil-droite">' +
            '<img class="s-accueil-logo" src="' + LOGO_ECRAN + '" width="900" height="325" alt="' + ALT + '">' +
            (accroche ? '<p class="s-accueil-accroche">' + esc(accroche) + '</p>' : '') +
            '<p class="s-accueil-consigne">Scannez avec votre iPad</p>' +
            '<p class="s-accueil-adresse">' + esc(Seance.adresseCourte()) + '</p>' +
            '<div class="s-accueil-compteur" aria-live="polite">' +
              '<span class="s-accueil-nombre">0</span>' +
              '<span class="s-accueil-libelle">tablettes</span>' +
              '<span class="s-accueil-bulles" aria-hidden="true"></span>' +
            '</div>' +
          '</div>' +
          ligneTraces(option(ctx, 'tracesEcran')) +
        '</div>';
      var nombre = el.querySelector('.s-accueil-nombre');
      var libelle = el.querySelector('.s-accueil-libelle');
      var bulles = el.querySelector('.s-accueil-bulles');
      var avant = 0, minuteries = [];
      function maj() {
        var n = ctx.tablettes ? ctx.tablettes() : ctx.participants().length;
        nombre.textContent = n;
        libelle.textContent = n > 1 ? 'tablettes' : 'tablette';
        if (n > avant && !ctx.reduireMouvement) {
          nombre.classList.remove('s-accueil-saute'); void nombre.offsetWidth; nombre.classList.add('s-accueil-saute');
          var arrivees = Math.min(n - avant, 4);
          for (var i = 0; i < arrivees; i++) bulle(i);
        }
        avant = n;
      }
      function bulle(i) {
        if (bulles.childElementCount > 24) return;
        var b = document.createElement('span');
        b.className = 's-accueil-bulle';
        b.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
        b.style.left = (10 + Math.random() * 80) + '%';
        b.style.animationDelay = (i * 0.12) + 's';
        bulles.appendChild(b);
        minuteries.push(setTimeout(function () { b.remove(); }, 2200 + i * 120));
      }
      maj();
      ctx.surChangement(maj);
      return function () { minuteries.forEach(clearTimeout); };
    },

    participer: function (el, ctx) {
      var traces = ligneTraces(option(ctx, 'traces'));
      var logo = '<img class="s-accueil-logo-tab" src="' + LOGO_TABLETTE + '" width="900" height="326" alt="' + ALT + '">';
      function dessiner() {
        if (ctx.maReponse('present')) {
          el.innerHTML =
            '<div class="s-accueil-merci">' +
              '<span class="s-accueil-merci-emoji" aria-hidden="true">🙌</span>' +
              '<p class="s-accueil-merci-titre">Merci !</p>' +
              '<p class="s-accueil-merci-texte">Gardez cette page ouverte.<br>Elle suit l’écran.</p>' +
              traces +
            '</div>';
          return;
        }
        el.innerHTML =
          '<div class="s-accueil-tab">' +
            logo +
            '<p class="s-accueil-bienvenue">Bienvenue !</p>' +
            '<button type="button" class="s-accueil-bouton">Je suis là <span aria-hidden="true">👋</span></button>' +
            traces +
          '</div>';
        el.querySelector('button').addEventListener('click', function () {
          ctx.repondre('present', true);
          dessiner();
        });
      }
      dessiner();
    },

    conducteur: function (el, ctx) {
      el.innerHTML = '<p class="s-accueil-cond"><b class="s-gros-chiffre">0</b> ont touché « Je suis là »</p>';
      var b = el.querySelector('b');
      function maj() { b.textContent = ctx.reponses('present').length; }
      maj();
      ctx.surChangement(maj);
    },

    /* les faux collègues arrivent en une vingtaine de secondes, en vagues */
    simuler: function (p) {
      var a = p.alea();
      return [['present', true, Math.round(400 + a * a * 20000)]];
    }
  });
})();
