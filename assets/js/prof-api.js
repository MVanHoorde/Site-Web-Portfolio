/* ============================================================
 *  prof-api.js — le client Supabase du tableau de bord enseignant
 *  ------------------------------------------------------------
 *  POURQUOI UN FICHIER SÉPARÉ DE progression.js
 *  progression.js sait déjà tout faire (connexion, jeton, appels).
 *  Mais il DÉMARRE SEUL au chargement de la page et injecte son
 *  interface élève : badge de session, modale de compte. L'inclure
 *  ici ferait pousser une interface d'élève par-dessus celle du
 *  professeur. On écrit donc un client mince, sans interface.
 *
 *  ⚠ L'URL et la clé anon sont DUPLIQUÉES depuis progression.js.
 *  C'est le prix de la séparation, et une duplication finit
 *  toujours par diverger — alors  verifier.mjs  compare les deux
 *  fichiers et refuse de passer si elles ne correspondent plus.
 *  Ne jamais corriger l'une sans l'autre.
 *
 *  RGPD — ce fichier ne connaît que des pseudonymes. La table
 *  identifiant → nom vit sur la machine de Loïc et n'est chargée
 *  qu'en mémoire vive (voir §5) : elle n'est jamais envoyée, jamais
 *  écrite sur le disque, et disparaît en fermant l'onglet.
 *
 *  SÉCURITÉ — la clé anon est publique par nature : elle ne donne
 *  aucun droit par elle-même, c'est la RLS qui décide. Le vrai
 *  secret, c'est le mot de passe du compte enseignant, qui n'est
 *  écrit nulle part.
 * ============================================================ */
(function (global) {
  'use strict';

  /* ----------------------------------------------------------
   *  1. Configuration — ⚠ doit rester identique à progression.js
   * ---------------------------------------------------------- */
  var URL_PROJET = 'https://ztyvuiaohxekuyjeoaxz.supabase.co';
  var CLE_ANON   = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp0eXZ1aWFvaHhla3V5amVvYXh6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ1NDQzNTIsImV4cCI6MjEwMDEyMDM1Mn0.iBBZiAIec0hSxzAU8FKNe6AO-HeysuxBKXduURBP7Hc';

  /* Clé de stockage distincte de 'snt.session' : un poste de classe
     peut porter une session élève et une session professeur sans
     que l'une écrase l'autre. */
  var CLE_STOCKAGE = 'snt.prof';

  /* PÉREMPTION LOCALE — la vraie décision de sécurité de ce fichier.
     Supabase renouvelle indéfiniment un jeton tant qu'on présente le
     refresh_token : une session ouverte le resterait des semaines.
     Sur un iPad qui traîne en salle des profs, cela veut dire que
     n'importe qui ouvrant la page verrait toutes les copies.
     On pose donc notre propre limite : au-delà de 12 h après la
     connexion, la session est effacée quoi qu'il arrive et le mot
     de passe est redemandé. Douze heures couvrent une journée de
     cours entière, pas une semaine d'oubli. */
  var PEREMPTION = 12 * 3600000;

  var jeton = null;   /* { access_token, refresh_token, expires_at, ouverte } */
  var moi   = null;   /* { libelle } — rempli après vérification du rôle */
  var noms  = {};     /* identifiant → nom, voir §5 */
  var nomsFichier = '';

  /* ----------------------------------------------------------
   *  2. Le jeton : lecture, écriture, péremption
   * ---------------------------------------------------------- */
  /* Le stockage porte le jeton ET la table des noms, dans un seul
     objet et sous une seule péremption.

     DÉCISION DU 31/07 — pourquoi les noms y ont leur place, alors que
     la base entière est pseudonyme :
      · en mémoire vive seule, la table disparaissait au moindre
        rafraîchissement et dès qu'iOS déchargeait l'onglet, donc
        plusieurs fois par journée de cours. Inutilisable.
      · à l'inverse, la garder à l'année ferait dormir un fichier
        nominatif dix mois dans un appareil mobile, y compris session
        fermée. Exclu.
      · la garder le temps de la session est proportionné : tant que
        la session est ouverte, qui prend l'iPad déverrouillé voit
        DÉJÀ toutes les copies. Le risque dominant est là, et il
        tombe au même instant que les noms.
     Conséquence à ne pas défaire : les noms doivent partir avec le
     jeton, jamais lui survivre. Un seul objet, un seul effacement. */
  function lireStocke() {
    try {
      var brut = global.localStorage.getItem(CLE_STOCKAGE);
      if (!brut) return null;
      var v = JSON.parse(brut);
      /* Péremption locale : au-delà, on efface sans discuter —
         jeton et noms ensemble. */
      if (!v.ouverte || (Date.now() - v.ouverte) > PEREMPTION) {
        global.localStorage.removeItem(CLE_STOCKAGE);
        return null;
      }
      return v;
    } catch (e) { return null; }
  }

  function ecrireStocke(v) {
    try {
      if (!v) { global.localStorage.removeItem(CLE_STOCKAGE); return; }
      var copie = {
        access_token : v.access_token,
        refresh_token: v.refresh_token,
        expires_at   : v.expires_at,
        ouverte      : v.ouverte,
        noms         : noms,
        nomsFichier  : nomsFichier
      };
      global.localStorage.setItem(CLE_STOCKAGE, JSON.stringify(copie));
    } catch (e) { /* navigation privée ou quota : on reste en mémoire vive */ }
  }

  function poser(reponse, ouverte) {
    jeton = {
      access_token : reponse.access_token,
      refresh_token: reponse.refresh_token,
      /* expires_at est en secondes côté serveur ; on retire 60 s de
         marge pour ne jamais envoyer un jeton qui expire en vol. */
      expires_at   : (reponse.expires_at * 1000) - 60000,
      /* l'heure de la PREMIÈRE connexion, pas du renouvellement :
         sinon la péremption de 12 h se repousserait sans fin. */
      ouverte      : ouverte || Date.now()
    };
    ecrireStocke(jeton);
    return jeton;
  }

  function valide() {
    return !!(jeton && jeton.access_token && Date.now() < jeton.expires_at);
  }

  /* ----------------------------------------------------------
   *  3. Les appels HTTP
   * ---------------------------------------------------------- */
  function entetes(avecJeton) {
    var h = { apikey: CLE_ANON, 'Content-Type': 'application/json' };
    if (avecJeton && jeton) h.Authorization = 'Bearer ' + jeton.access_token;
    return h;
  }

  function auth(chemin, corps) {
    return fetch(URL_PROJET + '/auth/v1/' + chemin, {
      method: 'POST', headers: entetes(false), body: JSON.stringify(corps)
    }).then(function (r) {
      return r.json().then(function (d) {
        if (!r.ok) throw new Error(d.error_description || d.msg || d.message || 'auth');
        return d;
      });
    });
  }

  /* Renouvelle le jeton si nécessaire, puis exécute l'appel.
     Toute requête passe par ici : on ne se demande jamais ailleurs
     si le jeton est encore bon. */
  function assure() {
    if (valide()) return Promise.resolve();
    if (jeton && jeton.refresh_token) {
      var ouverte = jeton.ouverte;
      return auth('token?grant_type=refresh_token',
                  { refresh_token: jeton.refresh_token })
        .then(function (d) { poser(d, ouverte); })
        .catch(function () { deconnexion(); throw new Error('SESSION_EXPIREE'); });
    }
    return Promise.reject(new Error('SESSION_EXPIREE'));
  }

  /* Lecture de données (PostgREST). Le chemin est celui de l'API :
     'reponses_libres?select=*&statut=eq.en_attente' */
  function lire(chemin) {
    return assure().then(function () {
      return fetch(URL_PROJET + '/rest/v1/' + chemin, { headers: entetes(true) });
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { throw new Error(t || ('HTTP ' + r.status)); });
      return r.json();
    });
  }

  /* Écriture (POST). « fusion » demande à PostgREST de remplacer une
     ligne existante au lieu d'échouer sur la clé primaire — c'est ce
     qui permet de re-clôturer une séance déjà enregistrée pour
     corriger une note, sans se demander si elle existe déjà. */
  function ecrire(chemin, corps, fusion) {
    var refus = refuseSiObservateur(chemin);
    if (refus) return refus;
    return assure().then(function () {
      var h = entetes(true);
      h.Prefer = fusion ? 'resolution=merge-duplicates,return=minimal'
                        : 'return=minimal';
      return fetch(URL_PROJET + '/rest/v1/' + chemin, {
        method: 'POST', headers: h, body: JSON.stringify(corps)
      });
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { throw new Error(t || ('HTTP ' + r.status)); });
      return true;
    });
  }

  /* Suppression. Le chemin DOIT porter un filtre : PostgREST refuse
     un delete sans clause, mais on ne compte pas là-dessus — une
     erreur de code ne doit pas pouvoir vider une table. */
  function supprimer(chemin) {
    if (chemin.indexOf('?') < 0) return Promise.reject(new Error('suppression sans filtre refusée'));
    var refus = refuseSiObservateur(chemin);
    if (refus) return refus;
    return assure().then(function () {
      return fetch(URL_PROJET + '/rest/v1/' + chemin, {
        method: 'DELETE', headers: entetes(true)
      });
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { throw new Error(t || ('HTTP ' + r.status)); });
      return true;
    });
  }

  /* Modification en place (PATCH).
     MÊME GARDE QUE `supprimer`, et pour la même raison : PostgREST
     applique un PATCH sans filtre à TOUTES les lignes de la table.
     Un « avance_max = 0 » sans `?id=eq.…` fermerait le cours à toutes
     les classes d'un coup, sans un mot d'avertissement. */
  function modifier(chemin, corps) {
    if (chemin.indexOf('?') < 0) return Promise.reject(new Error('modification sans filtre refusée'));
    var refus = refuseSiObservateur(chemin);
    if (refus) return refus;
    return assure().then(function () {
      return fetch(URL_PROJET + '/rest/v1/' + chemin, {
        method: 'PATCH', headers: entetes(true),
        body: JSON.stringify(corps || {})
      });
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { throw new Error(t || ('HTTP ' + r.status)); });
      return true;
    });
  }

  /* Appel d'une fonction SQL (valider_copie, est_enseignant…). */
  function appeler(fonction, params) {
    return assure().then(function () {
      return fetch(URL_PROJET + '/rest/v1/rpc/' + fonction, {
        method: 'POST', headers: entetes(true),
        body: JSON.stringify(params || {})
      });
    }).then(function (r) {
      return r.text().then(function (t) {
        if (!r.ok) {
          /* PostgREST enveloppe le message de RAISE EXCEPTION dans
             un JSON : on le ressort tel quel, il est écrit en
             français dans les fonctions. */
          var m = t;
          try { m = (JSON.parse(t).message) || t; } catch (e) {}
          /* une fonction qui écrit, appelée par un observateur : la
             base a refusé (046), on le dit avec les mots de l'écran */
          if (/LECTURE_SEULE/.test(m)) { signalerLectureSeule(); m = MSG_LECTURE_SEULE; }
          throw new Error(m);
        }
        try { return JSON.parse(t); } catch (e) { return t; }
      });
    });
  }

  /* Une fonction SQL ouverte à tous, appelée SANS session (066 : le
     tableau de la salle). N'envoie que la clé publique. */
  function publique(fonction, params) {
    return fetch(URL_PROJET + '/rest/v1/rpc/' + fonction, {
      method: 'POST', headers: entetes(false), body: JSON.stringify(params || {})
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }

  /* Les photos déposées par les élèves (stockage privé « depots »,
     bdd/schema/025). La base ne rend que celles des élèves de MES
     classes, dans la famille de la séquence : rien à filtrer ici.
     Chemins : <compte de l'élève>/<séquence>/<code>.jpg */
  function listerDepots(dossier) {
    return assure().then(function () {
      return fetch(URL_PROJET + '/storage/v1/object/list/depots', {
        method: 'POST', headers: entetes(true),
        body: JSON.stringify({ prefix: dossier, limit: 200, offset: 0 })
      });
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { throw new Error(t || ('HTTP ' + r.status)); });
      return r.json();
    }).then(function (l) {
      return (l || []).map(function (o) { return o.name; }).filter(Boolean);
    });
  }

  /* Le fichier lui-même, en Blob — null s'il n'existe pas. */
  function lireDepot(chemin) {
    return assure().then(function () {
      var h = entetes(true); delete h['Content-Type'];
      return fetch(URL_PROJET + '/storage/v1/object/authenticated/depots/' + chemin, { headers: h });
    }).then(function (r) { return r.ok ? r.blob() : null; });
  }

  /* Des adresses à durée limitée (066 : le tableau de la salle, qui n'a
     pas de session). Rend { chemin: adresse } ; un fichier absent n'y
     figure pas. La base ne signe que ce que l'enseignant peut lire. */
  function signerDepots(chemins, secondes) {
    if (!chemins.length) return Promise.resolve({});
    return assure().then(function () {
      return fetch(URL_PROJET + '/storage/v1/object/sign/depots', {
        method: 'POST', headers: entetes(true),
        body: JSON.stringify({ expiresIn: secondes, paths: chemins })
      });
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { throw new Error(t || ('HTTP ' + r.status)); });
      return r.json();
    }).then(function (l) {
      var par = {};
      (l || []).forEach(function (x) { if (x.signedURL) par[x.path] = URL_PROJET + '/storage/v1' + x.signedURL; });
      return par;
    });
  }

  /* Un stockage privé quelconque (046 : « bilans »). La base décide
     qui lit (bilans : les enseignants d'une classe EMC) et qui dépose
     (le gestionnaire). Chemins sans « / » initial : 'emc/bilan.html'. */
  function listerFichiers(bucket, dossier) {
    return assure().then(function () {
      return fetch(URL_PROJET + '/storage/v1/object/list/' + bucket, {
        method: 'POST', headers: entetes(true),
        body: JSON.stringify({ prefix: dossier, limit: 100, offset: 0,
                               sortBy: { column: 'updated_at', order: 'desc' } })
      });
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { throw new Error(t || ('HTTP ' + r.status)); });
      return r.json();
    }).then(function (l) {
      return (l || []).filter(function (o) { return o && o.id; });
    });
  }

  function lireFichier(bucket, chemin) {
    return assure().then(function () {
      var h = entetes(true); delete h['Content-Type'];
      return fetch(URL_PROJET + '/storage/v1/object/authenticated/' + bucket + '/' + chemin, { headers: h });
    }).then(function (r) { return r.ok ? r.blob() : null; });
  }

  /* Dépose (ou remplace) un fichier. */
  function deposerFichier(bucket, chemin, blob, type) {
    var refus = refuseSiObservateur('storage:' + bucket);
    if (refus) return refus;
    return assure().then(function () {
      var h = entetes(true);
      h['Content-Type'] = type || blob.type || 'application/octet-stream';
      h['x-upsert'] = 'true';
      return fetch(URL_PROJET + '/storage/v1/object/' + bucket + '/' + chemin, {
        method: 'POST', headers: h, body: blob
      });
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) {
        var m = t; try { m = JSON.parse(t).message || t; } catch (e) {}
        throw new Error(m || ('HTTP ' + r.status));
      });
      return true;
    });
  }

  /* ----------------------------------------------------------
   *  4. Connexion, rôle, déconnexion
   * ---------------------------------------------------------- */
  function connexion(email, motDePasse) {
    return auth('token?grant_type=password',
                { email: String(email || '').trim(), password: motDePasse })
      .then(function (d) { poser(d); return verifierRole(); });
  }

  /* Être connecté ne suffit pas : un compte élève est « authenticated »
     lui aussi. C'est est_enseignant() qui tranche, côté base, et c'est
     la même fonction que les policies interrogent — donc pas moyen que
     l'écran affiche autre chose que ce que la base autorise. */
  /* Lit le sujet du jeton (l'identifiant du compte connecté) sans
     dépendre d'une bibliothèque : le JWT est trois parties séparées
     par des points, la seconde est du base64url. Nécessaire pour
     écrire une ligne qui porte auth_id — PostgREST ne le remplit pas
     tout seul, et une policy « auth.uid() = auth_id » refuserait. */
  function monId() {
    if (!jeton || !jeton.access_token) return null;
    try {
      var p = jeton.access_token.split('.')[1]
                .replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(global.atob(p)).sub || null;
    } catch (e) { return null; }
  }

  function verifierRole() {
    return appeler('est_enseignant').then(function (oui) {
      if (oui !== true) { deconnexion(); throw new Error('PAS_ENSEIGNANT'); }
      return Promise.all([
        lire('enseignants?select=libelle&limit=1'),
        /* 046 : un observateur (direction) voit tout, ne change rien.
           Avant la 046, la fonction n'existe pas : personne ne l'est. */
        appeler('est_observateur').catch(function () { return false; })
      ]).then(function (r) {
        var l = r[0];
        moi = { libelle: (l && l[0] && l[0].libelle) || 'Professeur', observateur: r[1] === true };
        if (moi.observateur) bandeauObservateur();
        return moi;
      });
    });
  }

  /* ----------------------------------------------------------
   *  4 bis. Le compte observateur (046)
   *
   *  La base refuse déjà toute écriture d'un observateur (un
   *  déclencheur sur chaque table, des règles restrictives sur le
   *  stockage) : ce qui suit n'est PAS la sécurité, c'est la
   *  politesse. On arrête l'écriture avant qu'elle parte, avec un
   *  message lisible plutôt qu'une erreur technique, et un bandeau
   *  dit en permanence pourquoi rien ne se modifie.
   *  Seule entorse au « client sans interface » de ce fichier : le
   *  bandeau doit paraître sur TOUTES les pages qui chargent ce
   *  client (tableau de bord, pilotages EMC, corrigés, vidéos…).
   *  Ce qu'un observateur écrit quand même : ses propres réglages
   *  (nouveautés vues, élèves masqués chez lui) et un message à Loïc.
   * ---------------------------------------------------------- */
  var ECRITURES_PERMISES = /^(reglages_enseignant|messages_gestion)(\?|$)/;
  var MSG_LECTURE_SEULE = 'Accès observateur : lecture seule, rien n’a été modifié.';

  function observateur() { return !!(moi && moi.observateur); }

  function refuseSiObservateur(chemin) {
    if (observateur() && !ECRITURES_PERMISES.test(String(chemin || ''))) {
      signalerLectureSeule();
      return Promise.reject(new Error(MSG_LECTURE_SEULE));
    }
    return null;
  }

  function bandeauObservateur() {
    var doc = global.document;
    if (!doc || doc.getElementById('bandeau-observateur')) return;
    var poser = function () {
      if (doc.getElementById('bandeau-observateur')) return;
      doc.documentElement.classList.add('observateur');
      var b = doc.createElement('div');
      b.id = 'bandeau-observateur';
      b.setAttribute('role', 'status');
      b.style.cssText = 'position:sticky;top:0;z-index:9999;background:#161f33;color:#fff;'
        + 'font:600 14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;padding:8px 16px;text-align:center';
      b.textContent = '👁 Accès observateur — vous voyez tout, en lecture seule : aucun bouton ne modifie rien.';
      doc.body.insertBefore(b, doc.body.firstChild);
    };
    if (doc.body) poser(); else doc.addEventListener('DOMContentLoaded', poser);
  }

  var minuteur = null;
  function signalerLectureSeule() {
    var doc = global.document;
    if (!doc || !doc.body) return;
    var t = doc.getElementById('toast-observateur');
    if (!t) {
      t = doc.createElement('div');
      t.id = 'toast-observateur';
      t.setAttribute('role', 'alert');
      t.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:10000;'
        + 'background:#c26a12;color:#fff;font:600 14px/1.4 system-ui,sans-serif;padding:10px 18px;'
        + 'border-radius:10px;box-shadow:0 4px 18px rgba(0,0,0,.25);max-width:calc(100% - 32px)';
      doc.body.appendChild(t);
    }
    t.textContent = '👁 ' + MSG_LECTURE_SEULE;
    t.style.display = 'block';
    clearTimeout(minuteur);
    minuteur = setTimeout(function () { t.style.display = 'none'; }, 3500);
  }

  function deconnexion() {
    jeton = null; moi = null; noms = {}; nomsFichier = '';
    ecrireStocke(null);
  }

  /* Reprise silencieuse au chargement de la page : s'il reste un
     jeton non périmé, on revérifie le rôle. Toute erreur ramène à
     l'écran de connexion — on ne devine jamais un droit. */
  function reprendre() {
    var v = lireStocke();
    if (!v) return Promise.reject(new Error('AUCUNE_SESSION'));
    noms = v.noms || {};
    nomsFichier = v.nomsFichier || '';
    jeton = v;
    return verifierRole();
  }

  /* ----------------------------------------------------------
   *  5. La table des noms — mémoire vive UNIQUEMENT
   *
   *  Le fichier reste sur la machine ; le navigateur le lit sans
   *  rien envoyer. On ne l'écrit NI en base, NI en localStorage :
   *  un iPad ne doit pas garder de noms d'élèves en cache. Le prix
   *  est de le recharger à chaque session — deux touches, et c'est
   *  ce qui permet de projeter au tableau sans exposer personne.
   *
   *  Deux formes de fichier sont lues :
   *
   *   — l'export CSV du classeur « Table des noms » : deux lignes de
   *     titre, une ligne vide, puis l'en-tête
   *     « Identifiant;NOM;Prénom;Classe;Inscrit le;Remarque » et les
   *     lignes vides que tout tableau Excel traîne en bas. Les
   *     colonnes sont repérées PAR LEUR NOM, jamais par leur rang ;
   *   — un fichier tapé à la main :  identifiant;Nom Prénom
   *
   *  Le point-virgule ou la virgule font l'affaire (Excel français
   *  produit le premier).
   * ---------------------------------------------------------- */

  /* Découpe une ligne CSV en respectant les guillemets d'Excel :
     un nom composé qui contient le séparateur reste un seul champ. */
  function champsCsv(ligne, sep) {
    var out = [], cour = '', guill = false;
    for (var i = 0; i < ligne.length; i++) {
      var c = ligne.charAt(i);
      if (guill) {
        if (c !== '"') cour += c;
        else if (ligne.charAt(i + 1) === '"') { cour += '"'; i++; }
        else guill = false;
      }
      else if (c === '"') guill = true;
      else if (c === sep) { out.push(cour); cour = ''; }
      else cour += c;
    }
    out.push(cour);
    return out;
  }

  /* « Prénom », « prenom » et « Pr?nom » (accents déjà abîmés par un
     mauvais décodage) doivent se reconnaître pareil. */
  function clefEntete(t) {
    return String(t || '').replace(/^﻿/, '')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase().replace(/[^a-z]/g, '');
  }

  /* L'en-tête n'est pas forcément la première ligne : le classeur
     porte son titre et sa consigne au-dessus. On le cherche. */
  function repererEntete(lignes, sep) {
    for (var i = 0; i < lignes.length && i < 30; i++) {
      var c = champsCsv(lignes[i], sep).map(clefEntete);
      var iId = -1, iNom = -1, iPrenom = -1;
      c.forEach(function (t, k) {
        if (iId    < 0 && /^(identifiant|pseudo|pseudonyme|login|id)$/.test(t)) iId = k;
        if (iNom   < 0 && /^(nom|nomdefamille)$/.test(t))                       iNom = k;
        if (iPrenom < 0 && /^(prenom|prenoms)$/.test(t))                        iPrenom = k;
      });
      if (iId >= 0 && (iNom >= 0 || iPrenom >= 0))
        return { ligne: i, id: iId, nom: iNom, prenom: iPrenom };
    }
    return null;
  }

  /* Renvoie { n, ignorees, sansNom, apercu } plutôt qu'un simple compte.
     Motif (31/07, découvert au premier essai) : un compte seul ment
     par omission. Un fichier de cours à deux colonnes se charge
     sans broncher et annonce « 2 noms chargés » — et l'écran
     afficherait ensuite des noms FAUX en face des identifiants, ce
     qui est pire que pas de nom. L'aperçu permet de voir en une
     seconde qu'on s'est trompé de fichier. */
  function chargerNoms(texte, fichier) {
    nomsFichier = fichier || '';
    var brut = String(texte || '').replace(/^﻿/, '');
    var lignes = brut.split(/\r?\n/);
    /* séparateur décidé sur TOUT le fichier : une ligne isolée
       « Martin, Léa » ne doit pas faire basculer la lecture. */
    var sep = (brut.split(';').length >= brut.split(',').length) ? ';' : ',';
    var ent = repererEntete(lignes, sep);
    var table = {}, n = 0, ignorees = 0, sansNom = 0, apercu = [];

    function inscrire(id, nom) {
      id  = String(id  || '').trim();
      nom = String(nom || '').replace(/\s+/g, ' ').trim();
      if (!id) return;
      /* identifiant présent, nom pas encore rempli : on n'invente
         rien, l'élève reste sous son pseudonyme. */
      if (!nom) { sansNom++; return; }
      table[id.toLowerCase()] = nom;
      n++;
      if (apercu.length < 3) apercu.push([id, nom]);
    }

    lignes.forEach(function (ligne, i) {
      if (ent && i <= ent.ligne) return;   /* titre, consigne, en-tête */
      var m = champsCsv(ligne, sep).map(function (t) { return t.trim(); });
      /* « ;;;;; » : une ligne du tableau restée vide, pas une erreur */
      if (!m.some(function (t) { return t !== ''; })) return;

      if (ent) {
        var id = m[ent.id] || '';
        if (!id) { ignorees++; return; }
        inscrire(id, [
          ent.nom    >= 0 ? m[ent.nom]    : '',
          ent.prenom >= 0 ? m[ent.prenom] : ''
        ].filter(Boolean).join(' '));
        return;
      }

      /* pas d'en-tête : fichier tapé à la main, identifiant puis nom */
      if (m.length < 2) { ignorees++; return; }
      if (/^(identifiant|pseudo|login|id)$/i.test(m[0])) return;
      inscrire(m[0], m.slice(1).filter(Boolean).join(' '));
    });

    noms = table;
    ecrireStocke(jeton);   /* suit la session, et meurt avec elle */
    return { n: n, ignorees: ignorees, sansNom: sansNom, apercu: apercu };
  }

  /* Renvoie le vrai nom si la table est chargée, le pseudonyme
     sinon. C'est ce repli qui fait le « mode projection ». */
  function nomDe(pseudo) {
    if (!pseudo) return '';
    return noms[String(pseudo).toLowerCase()] || pseudo;
  }

  function nomsCharges() { return Object.keys(noms).length; }
  function nomsSource()   { return nomsFichier; }
  function oublierNoms()  { noms = {}; nomsFichier = ''; ecrireStocke(jeton); }

  /* ---------------------------------------------------------- */
  global.ProfAPI = {
    connexion    : connexion,
    reprendre    : reprendre,
    deconnexion  : deconnexion,
    connecte     : function () { return !!moi; },
    moi          : function () { return moi; },
    observateur  : observateur,
    monId        : monId,
    lire         : lire,
    ecrire       : ecrire,
    supprimer    : supprimer,
    modifier     : modifier,
    appeler      : appeler,
    listerDepots : listerDepots,
    lireDepot    : lireDepot,
    signerDepots : signerDepots,
    public       : publique,
    listerFichiers : listerFichiers,
    lireFichier    : lireFichier,
    deposerFichier : deposerFichier,
    chargerNoms  : chargerNoms,
    nomDe        : nomDe,
    nomsCharges  : nomsCharges,
    nomsSource   : nomsSource,
    oublierNoms  : oublierNoms,
    PEREMPTION   : PEREMPTION
  };

})(window);
