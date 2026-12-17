/* veille.js — garde l'écran allumé : la projection (tablette de Loïc), la
 * télécommande (son téléphone), le conducteur. Le verrou se perd quand la page
 * passe en arrière-plan : on le reprend au retour, et au premier toucher.
 * Sans l'API (vieux navigateur), rien ne se passe : régler la mise en veille
 * de l'appareil sur « Jamais ». */
(function () {
  'use strict';
  if (!navigator.wakeLock) return;
  var verrou = null, demande = false;
  function prendre() {
    if (verrou || demande || document.visibilityState !== 'visible') return;
    demande = true;
    navigator.wakeLock.request('screen').then(function (v) {
      demande = false; verrou = v;
      v.addEventListener('release', function () { verrou = null; });
    }, function () { demande = false; });
  }
  document.addEventListener('visibilitychange', prendre);
  document.addEventListener('pointerdown', prendre);
  setInterval(prendre, 15000);
  prendre();
})();
