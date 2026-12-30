/* ============================================================
 *  sequence-snt.js — moteur PARTAGÉ des séquences SNT
 *  ------------------------------------------------------------
 *  Extrait de pages/2nde-snt-t1-internet.html le 23/07/2026, à
 *  l'identique : aucune ligne n'a été modifiée, seulement déplacée,
 *  dans l'ordre de la source.
 *
 *  Contient les mécanismes du §15 des CONSIGNES : barre de progression,
 *  révélation séquentielle, QCM plein écran, trous tolérants (variantes
 *  + Levenshtein + indices), glossaire permanent, mode enseignant
 *  (SHA-256, 30 min), impression, réhydratation des réponses corrigées,
 *  glisser-déposer tactile.
 *
 *  ⚠ Se charge en FIN DE <body>, jamais dans <head> : il travaille sur
 *  un DOM déjà construit et ne pose aucun écouteur DOMContentLoaded.
 *
 *  ⚠ ÉTAT AU 23/07/2026 : seule t1-internet est portée sur ce moteur.
 *  Les sept autres séquences tournent encore sur leur copie inline,
 *  plus ancienne. Les migrer demande d'adapter leur HTML au marquage
 *  attendu ici (data-step, data-gate, .field[data-focus-code],
 *  script.qcm-data, #dico-source…) — à faire séquence par séquence,
 *  en vérifiant chacune. Ne PAS brancher une page sans l'avoir testée.
 *
 *  Dépendance : assets/js/progression.js (chargé avant, dans <head>).
 * ============================================================ */

/* ============================================================
   MÉLANGE DES CHOIX (04/10/2026)
   ------------------------------------------------------------
   Signalé par Loïc en classe : dans les listes déroulantes, la
   bonne réponse était presque toujours la première (t2 : 23 sur
   27, O6 : 58 sur 61, O8 : 30 sur 30), ou suivait une diagonale
   (la k-ième liste a sa réponse en k-ième position : t0, t6, t7,
   O4). Les élèves le repèrent vite. Même biais dans la réserve
   des étiquettes à poser, rangée dans l'ordre des emplacements.

   On mélange donc à l'affichage, ici, avant tout autre module :
   une source mal ordonnée ne peut plus rien trahir. Le mélange
   est STABLE — la graine est la liste elle-même — : une même
   liste sort toujours dans le même ordre, d'une visite à l'autre
   et d'une ligne à l'autre d'un tableau d'association, qui reste
   lisible. La correction compare des valeurs, jamais des
   positions : rien d'autre n'est touché.

   Échappe au mélange : l'option vide (« — », « choisis… »), et
   toute liste sous [data-ordre-fixe] — une échelle, des mois…
   ============================================================ */
(function(){
  function graine(txt){
    var h=2166136261;
    for(var i=0;i<txt.length;i++){ h^=txt.charCodeAt(i); h=Math.imul(h,16777619); }
    return h>>>0;
  }
  function melanger(liste, cle){
    var s=graine(cle)||1;
    function alea(){ s^=s<<13; s>>>=0; s^=s>>>17; s^=s<<5; s>>>=0; return s/4294967296; }
    for(var i=liste.length-1;i>0;i--){
      var j=Math.floor(alea()*(i+1)), t=liste[i]; liste[i]=liste[j]; liste[j]=t;
    }
    return liste;
  }
  /* Les listes qui partagent les mêmes choix forment un groupe (les lignes
     d'un tableau d'association) : un même ordre pour toutes, et on le
     retire tant que les bonnes réponses s'y suivent en escalier — trois
     positions consécutives, montantes ou descendantes. Le premier essai
     sur t0 avait changé une diagonale 1-2-3-4-5 en 5-4-3-2-1. */
  var groupes={}, ordre=[];
  Array.prototype.forEach.call(
    document.querySelectorAll('select[data-correct],select[data-answer],.cloze select'),
    function(sel){
      if(sel.closest('[data-ordre-fixe]')) return;
      var choix=Array.prototype.filter.call(sel.options,function(o){ return o.value!==''; });
      if(choix.length<2) return;
      var cle=choix.map(function(o){ return o.value; }).join('\u0001');
      if(!groupes[cle]){ groupes[cle]=[]; ordre.push(cle); }
      groupes[cle].push(sel);
    });
  function escalier(pos){
    for(var i=2;i<pos.length;i++){
      var a=pos[i-1]-pos[i-2], b=pos[i]-pos[i-1];
      if(a===b && (a===1||a===-1)) return true;
    }
    return false;
  }
  ordre.forEach(function(cle){
    var sels=groupes[cle], valeurs=cle.split('\u0001'), rang=valeurs.slice();
    for(var essai=0;essai<12;essai++){
      rang=melanger(valeurs.slice(), essai ? cle+'#'+essai : cle);
      var pos=sels.map(function(s){ return rang.indexOf(s.getAttribute('data-correct')||s.getAttribute('data-answer')||''); });
      if(sels.length<3 || !escalier(pos)) break;
    }
    sels.forEach(function(sel){
      var parValeur={};
      Array.prototype.forEach.call(sel.options,function(o){ if(o.value!=='') parValeur[o.value]=o; });
      rang.forEach(function(v){ if(parValeur[v]) sel.appendChild(parValeur[v]); });
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-etiq-bac]'),function(bac){
    if(bac.closest('[data-ordre-fixe]')) return;
    var etiq=Array.prototype.slice.call(bac.querySelectorAll('[data-etiq]'));
    var cle=etiq.map(function(e){ return e.getAttribute('data-etiq'); }).join('\u0001');
    melanger(etiq,cle).forEach(function(e){ bac.appendChild(e); });
  });
})();

/* ============================================================
   ÉTAT DES ÉTAPES — lot 1A (24/07/2026)
   ------------------------------------------------------------
   Ce module ENREGISTRE seulement. Il ne révèle rien, ne restaure
   rien, ne change rien à l'écran : c'est le lot 1B.

   Pourquoi il existe : avant lui, seules les questions libres
   (reponses_libres) et les notes du poste étaient sauvegardées.
   Le QCM, les trous et le glisser-déposer posaient « is-done »
   dans le DOM et rien d'autre — donc tout était perdu au premier
   rafraîchissement, et la séance suivante se reverrouillait.

   Où c'est écrit : table progression, domaine 'cours', clé = la
   valeur de <body data-sequence>. Deux informations distinctes
   par étape, « fait » et « juste » (décision du 21/07/2026) ;
   « juste » vaut null quand le bloc ne mesure pas de justesse —
   on n'invente pas une justesse qu'on n'a pas mesurée.

   PAS de data-sequence sur la page ? Le module reste inerte.
   C'est le filet qui protège les sept autres séquences.

   ⚠ Progression.ecrire fusionne au PREMIER NIVEAU seulement : on
   lui renvoie donc la carte complète des étapes à chaque fois.
   ============================================================ */
(function(global){
  var SEQ   = document.body ? (document.body.dataset.sequence || null) : null;
  var ETAT  = { v:1, etapes:{}, champs:{}, vu_le:null };
  var minuteur = null;

  function base(){
    return (typeof Progression !== 'undefined' && Progression.disponible()) ? Progression : null;
  }

  /* Clé d'une étape. Priorité à une clé écrite à la main
     (data-cle), sinon l'id posé par construireBarre, sinon un
     repli positionnel. ⚠ PROVISOIRE : tant que la clé dépend du
     rang, insérer une étape au milieu d'une séance décale l'état
     des élèves. Clés stables à poser au lot 4 (numérotation). */
  function cle(step){
    if(!step) return null;
    if(step.dataset && step.dataset.cle) return step.dataset.cle;
    if(step.id) return step.id;
    var sec = step.closest('.seance');
    if(!sec) return null;
    var n = sec.getAttribute('data-seance') || '?';
    var i = Array.prototype.indexOf.call(sec.querySelectorAll('.step'), step);
    return 'et-s' + n + '-' + i;
  }

  /* Les moteurs posent déjà leur score en dataset avant d'annoncer
     l'étape validée. On le relit ici plutôt que de dupliquer leur
     logique de correction. */
  function scoreDe(step){
    var d = step.dataset || {};
    return d.qcmScore || d.clozeScore || d.triScore || null;
  }
  function justeDe(step){
    var s = scoreDe(step);
    if(!s) return null;
    var m = /^(\d+)\s*\/\s*(\d+)$/.exec(s);
    return m ? (m[1] === m[2]) : null;
  }

  /* ----------------------------------------------------------
     RÉSUMÉ POUR LE HUB SNT
     Le hub des huit thèmes doit dessiner un anneau de progression par
     thème. Or la base ne stocke que les étapes FAITES : ni le nombre
     total d'étapes, ni le nom des séances. Sans totaux, pas de ratio.

     Deux façons de lui donner ces chiffres :
       · un manifeste écrit à la main dans le hub — qui dériverait du
         contenu réel dès la première séance ajoutée ;
       · la page elle-même les écrit en même temps que son état.

     C'est la seconde, ici. Le résumé est produit par la séquence, à
     partir de son propre DOM : il ne PEUT pas être en retard sur elle.
     Le hub lit huit résumés en une requête et n'a rien à savoir du
     contenu des pages.

     RGPD : que du contenu de cours (noms de séances, compteurs).
     Aucune donnée personnelle n'entre ici.
     ---------------------------------------------------------- */
  function texteSeance(sec){
    var h = sec.querySelector('.seance-head h2');
    if(!h) return { num:'', nom:'' };
    var sn = h.querySelector('.s-num');
    var num = sn ? sn.textContent.replace(/\s+/g,' ').trim() : '';
    var c = h.cloneNode(true), sn2 = c.querySelector('.s-num');
    if(sn2) sn2.remove();
    return { num:num, nom:c.textContent.replace(/\s+/g,' ').trim() };
  }
  function resume(){
    var out = { seances:[], f:0, t:0 };
    Array.prototype.forEach.call(document.querySelectorAll('.seance'), function(sec){
      /* Seule une étape À VALIDER (data-gate) compte — la même règle que
         la fin de séance. « Pour aller plus loin », « Et toi ? », encart
         France, débranché : facultatifs, « hors 100 % ». Avant le
         03/10/2026 ils entraient dans le total et plafonnaient la
         progression sous 100 % pour qui avait tout fait. */
      var pas = Array.prototype.filter.call(sec.querySelectorAll('.step'), function(p){
        return p.hasAttribute('data-gate'); }), f = 0;
      pas.forEach(function(p){
        var k = cle(p);
        /* on compte depuis l'ÉTAT, pas depuis les classes du DOM :
           l'état est la source de vérité, le DOM peut être en retard */
        if(k && ETAT.etapes[k] && ETAT.etapes[k].fait) f++;
      });
      var t = texteSeance(sec);
      out.seances.push({ id:sec.id, num:t.num, nom:t.nom, f:f, t:pas.length });
      out.f += f; out.t += pas.length;
    });
    return out;
  }

  /* ----------------------------------------------------------
     ENREGISTREMENT SÛR (11/10/2026)
     Signalé en terminale le 08/10 : « ma séance 1 ne s'est pas
     enregistrée ». Trois défauts, corrigés ensemble :
       1. Une lecture ratée au chargement (wifi du lycée) laissait la
          page partir d'un état VIDE. La première validation suivante
          écrivait cet état vide par-dessus la base : tout le travail
          déjà enregistré disparaissait. Désormais on relit la base
          avant chaque écriture et on y FUSIONNE ce qui manque ici ; une
          lecture qui échoue bloque l'écriture au lieu de l'autoriser.
       2. Une écriture ratée ne se retentait jamais, et rien ne le
          disait. Elle se retente maintenant (5 s, 15 s, 30 s, puis
          chaque minute), et un bandeau le dit à l'élève dès le
          deuxième échec — avec un bouton pour se reconnecter si la
          session est perdue.
       3. Le rechargement qui suit une reconnexion jetait ce qui était
          en mémoire. On l'enregistre d'abord — seulement si c'est le
          même élève qui revient (iPad partagé : jamais le travail d'un
          élève dans le compte d'un autre).
     ---------------------------------------------------------- */
  var charge   = 'attente';   /* 'ok' dès qu'une lecture de la base a réussi */
  var PROPRIO  = null;        /* l'élève à qui appartient l'état en mémoire */
  var oublies  = {};          /* clés effacées ici depuis la dernière écriture */
  var sale     = false, enCours = null, echecs = 0;
  var RELANCES = [5000, 15000, 30000, 60000];

  function oublie(c){
    for(var k in oublies) if(c === k || c.indexOf(k + '/') === 0) return true;
    return false;
  }
  /* On ne prend dans la base QUE ce qui manque ici : la page a priorité,
     c'est elle qui a vu l'élève travailler. Rend vrai si quelque chose est
     arrivé — la page devra alors le remettre à l'écran. */
  function fusionner(v){
    var neuf = false;
    if(v && v.etapes && typeof v.etapes === 'object')
      Object.keys(v.etapes).forEach(function(k){
        if(!(k in ETAT.etapes) && !oublie(k)){ ETAT.etapes[k] = v.etapes[k]; neuf = true; return; }
        /* une réponse revenue avant l'état a validé l'étape sans son score :
           celui de la base reste (29/12/2026) */
        var ici = ETAT.etapes[k], la = v.etapes[k];
        if(ici && ici.fait && !ici.score && la && la.score){ ici.score = la.score; ici.juste = la.juste; }
      });
    if(v && v.champs && typeof v.champs === 'object')
      Object.keys(v.champs).forEach(function(k){
        if(!(k in ETAT.champs) && !oublie(k)){ ETAT.champs[k] = v.champs[k]; neuf = true; }
      });
    if(v && v.vu_le && !ETAT.vu_le) ETAT.vu_le = v.vu_le;
    return neuf;
  }
  /* les étapes déjà faites en base AVANT cette visite : seul moyen de
     distinguer un travail ancien de ce que l'élève vient de valider */
  var FAITES = null;
  function premiereLecture(v){
    if(!FAITES){
      FAITES = {};
      var e = (v && v.etapes) || {};
      Object.keys(e).forEach(function(k){ if(e[k] && e[k].fait) FAITES[k] = true; });
    }
    var neuf = fusionner(v);
    var avant = charge;
    charge = 'ok';
    /* la page a été dessinée sans la base : on lui dit de se remettre à jour */
    if(avant === 'echec' && neuf) document.dispatchEvent(new CustomEvent('etat-recharge'));
    if(avant === 'echec') document.dispatchEvent(new CustomEvent('etat-lu'));
  }
  /* Pendant une reprise, la page rejoue des validations : elle ne réécrit
     pas une étape déjà faite. Rouvrir une page remplaçait le score d'une
     étape par celui du dernier exercice recorrigé, ou par rien. */
  var reprise = 0;
  function enReprise(f){
    return function(){ reprise++; try{ return f.apply(this, arguments); } finally{ reprise--; } };
  }

  function ecrireMaintenant(){
    var B = base();
    if(!B || !SEQ) return Promise.resolve(false);
    sale = false;
    return B.session().then(function(moi){
      if(!moi){ var e1 = new Error('PAS_DE_SESSION'); e1.session = true; throw e1; }
      if(PROPRIO && moi.eleveId !== PROPRIO){ var e2 = new Error('AUTRE_COMPTE'); e2.autre = true; throw e2; }
      PROPRIO = moi.eleveId;
      return B.lire('cours', SEQ, { strict:true });
    }).then(function(v){
      premiereLecture(v);
      ETAT.vu_le = new Date().toISOString();
      return B.ecrire('cours', SEQ, { etapes: ETAT.etapes, champs: ETAT.champs,
                                      vu_le: ETAT.vu_le, resume: resume() });
    }).then(function(){
      oublies = {};
      if(echecs >= 2) bandeau('ok');
      echecs = 0;
      return true;
    }).catch(function(e){
      sale = true;
      var msg = String((e && e.message) || '');
      var sessionPerdue = !!(e && e.session) || /PAS_DE_SESSION|PAS_INSCRIT/.test(msg);
      /* invité depuis le début : le bandeau « Connecte-toi » de
         progression.js le dit déjà, on n'insiste pas */
      if(sessionPerdue && !PROPRIO) return false;
      if(e && e.autre){ bandeau('autre'); return false; }      /* on n'écrit JAMAIS chez un autre */
      echecs++;
      if(sessionPerdue) bandeau('session');
      else if(echecs >= 2) bandeau('reseau');
      clearTimeout(minuteur);
      minuteur = setTimeout(lancer, RELANCES[Math.min(echecs - 1, RELANCES.length - 1)]);
      return false;
    });
  }
  function lancer(){
    if(enCours || !sale) return enCours || Promise.resolve(true);
    enCours = ecrireMaintenant().then(function(ok){
      enCours = null;
      if(ok && sale){ clearTimeout(minuteur); minuteur = setTimeout(lancer, 1500); }
      return ok;
    });
    return enCours;
  }
  function sauver(){
    var B = base();
    if(!B || !SEQ) return;
    sale = true;
    clearTimeout(minuteur);
    minuteur = setTimeout(lancer, 1500);   /* on n'écrit pas à chaque validation */
  }
  /* L'iPad change d'appli, l'onglet passe derrière : on n'attend pas. */
  document.addEventListener('visibilitychange', function(){
    if(document.hidden && sale && !enCours){ clearTimeout(minuteur); lancer(); }
  });
  /* Reconnexion : on enregistre AVANT le rechargement (voir progression.js,
     recharger). ecrireMaintenant() refuse d'elle-même un autre compte. */
  if(typeof Progression !== 'undefined' && Progression.surRechargement){
    Progression.surRechargement(function(){
      if(!sale && charge === 'ok') return true;
      sale = true;
      return enCours ? enCours.then(lancer) : lancer();
    });
  }

  /* Le bandeau d'enregistrement : il ne parle que quand quelque chose ne va
     pas, et une fois quand c'est réparé. Texte écrit ici, jamais d'élève. */
  function bandeau(etat){
    var b = document.getElementById('etat-enreg');
    if(!b){
      if(!document.body) return;
      b = document.createElement('div');
      b.id = 'etat-enreg'; b.setAttribute('role', 'status');
      document.body.appendChild(b);
    }
    clearTimeout(b._minuteur);
    b.className = etat;
    if(etat === 'ok'){
      b.innerHTML = '<span>✓ Ton travail est de nouveau enregistré.</span>';
      b._minuteur = setTimeout(function(){ b.className = 'cache'; }, 3500);
      return;
    }
    var txt = {
      reseau : '⚠ Ton travail n’est <b>pas encore enregistré</b> (connexion&nbsp;?). Garde la page ouverte : on réessaie tout seul.',
      session: '⚠ Tu as été <b>déconnecté</b> : ton travail n’est plus enregistré. Reconnecte-toi — rien de ce que tu as fait ici ne sera perdu.',
      autre  : '⚠ Un <b>autre compte</b> s’est connecté sur cet appareil. Ton travail n’est plus enregistré : recharge la page.'
    }[etat] || '';
    b.innerHTML = '<span>' + txt + '</span>' + (etat === 'session'
      ? '<button type="button" data-reco>Me reconnecter</button>' : '');
    var r = b.querySelector('[data-reco]');
    if(r) r.addEventListener('click', function(){
      if(typeof Progression !== 'undefined' && Progression.reconnecter) Progression.reconnecter();
    });
  }

  /* Score obtenu pendant la visite dans une étape que la garde a refusée :
     si la base, revenue après une panne, dit l'étape déjà faite, c'est ce
     score-là, le plus récent, qui compte (29/12/2026). */
  var ATTENTE = {};
  function noter(step, juste, score){
    if(!SEQ || !step) return;
    var k = cle(step); if(!k) return;
    if(juste === undefined) juste = justeDe(step);
    if(score === undefined) score = scoreDe(step);
    var val   = { fait:true,
                  juste:(juste === true ? true : (juste === false ? false : null)),
                  score:(score || null) };
    var avant = ETAT.etapes[k];
    var attend = ATTENTE[k]; ATTENTE[k] = null;
    if(avant && avant.fait){
      if(reprise){
        if(!attend) return;
        val.score = attend.score; val.juste = attend.juste;
      }
      /* renvoyer une réponse ne doit pas effacer le score d'un autre exercice */
      if(!val.score && avant.score){ val.score = avant.score; val.juste = avant.juste; }
    }
    if(avant && avant.fait === val.fait && avant.juste === val.juste
             && avant.score === val.score) return;              /* rien de neuf */
    ETAT.etapes[k] = val;
    sauver();
  }

  /* Le CONTENU saisi, séparé de l'état — aujourd'hui les textes à
     trous. Clé = clé de l'étape + '/cloze-N'. */
  function noterChamps(k, valeurs){
    if(!SEQ || !k || !valeurs) return;
    var avant = ETAT.champs[k];
    if(avant && avant.join('\u0000') === valeurs.join('\u0000')) return;
    ETAT.champs[k] = valeurs.slice();
    sauver();
  }

  /* « Recommencer la séance » doit aussi effacer en base, sinon le
     rechargement suivant ressusciterait tout le travail effacé. */
  function oublier(step){
    if(!SEQ || !step) return;
    var k = cle(step); if(!k) return;
    ATTENTE[k] = null;
    var change = false;
    /* retenu jusqu'à la prochaine écriture : sinon la fusion avec la base
       ressusciterait ce que l'élève vient d'effacer */
    oublies[k] = true;
    if(k in ETAT.etapes){ delete ETAT.etapes[k]; change = true; }
    Object.keys(ETAT.champs).forEach(function(c){
      if(c === k || c.indexOf(k + '/') === 0){ delete ETAT.champs[c]; change = true; }
    });
    if(change) sauver();
  }

  /* Chargement : on FUSIONNE, l'état local ayant priorité — sinon
     une réponse validée pendant que la requête voyage serait
     écrasée par la version d'avant. */
  /* Une lecture ratée n'est plus prise pour « rien en base » : on le note
     (charge = 'echec'), on relit un peu plus tard, et l'écriture, elle,
     relira de toute façon avant d'écrire. */
  function relire(n){
    var B = base();
    if(!B || charge === 'ok') return;
    B.lire('cours', SEQ, { strict:true }).then(premiereLecture).catch(function(){
      if(n < 5) setTimeout(function(){ relire(n + 1); }, [3000, 8000, 20000, 45000, 90000][n]);
    });
  }
  var chargement = (function(){
    var B = base();
    if(!B || !SEQ) return Promise.resolve(ETAT);
    /* le propriétaire de l'état : le compte connecté au chargement */
    B.session().then(function(moi){ if(moi && !PROPRIO) PROPRIO = moi.eleveId; }).catch(function(){});
    return B.lire('cours', SEQ, { strict:true }).then(function(v){
      premiereLecture(v);
      return ETAT;
    }).catch(function(){
      charge = 'echec';
      setTimeout(function(){ relire(0); }, 3000);
      return ETAT;
    });
  })();

  /* Les moteurs annoncent 'etape-validee' sur l'étape : l'événement
     remonte jusqu'ici. Un seul point d'enregistrement. */
  document.addEventListener('etape-validee', function(e){
    var s = (e.target && e.target.closest) ? e.target.closest('.step') : null;
    if(s) noter(s);
  });

  /* ----------------------------------------------------------
     GARDE DE FIN D'ÉTAPE (11/10/2026)
     Chaque exercice validait l'étape de son côté : des trous vérifiés
     suffisaient à « finir » une étape qui portait encore trois réponses
     rédigées. Signalé en terminale le 08/10 (« la séance est marquée
     validée alors que je n'avais pas fini ») ; une centaine d'étapes du
     site portent plusieurs exercices.
     Une étape n'est faite que quand TOUS ses exercices obligatoires le
     sont. La garde écoute en capture : elle passe avant l'enregistrement,
     le déblocage et la barre, et arrête la validation si quelque chose
     manque — en le disant dans l'étape.
     Ce qui compte comme obligatoire, et à quoi on le reconnaît fini :
       · réponse rédigée [data-focus]   → .rempli
       · trous avec leur « Vérifier »    → data-verifie (posé au clic)
       · QCM (sauf data-facultatif)      → data-fait (posé à la fin)
       · menus à « Vérifier »            → chaque menu sur sa bonne réponse
       · étiquettes à poser              → chaque étiquette .juste
       · activité de snt-activites.js    → data-fait (posé quand elle est finie)
     Tout autre composant garde son ancien comportement : un type oublié
     ici ne peut donc bloquer personne. Rien de ce qui vit dans un « pour
     aller plus loin » ne compte. Et une étape déjà enregistrée comme faite
     n'est jamais défaite. */
  var HORS = 'details, .bonus-wrap, .bonus, .plus-loin';
  function restant(step){
    /* n : le nombre d'exercices jugés, finis ou non */
    /* liste : les exercices qui manquent, pour les nommer (30/12/2026) */
    var r = { redac:0, trous:0, qcm:0, menus:0, etiq:0, activ:0, n:0, liste:[] };
    function compte(el){ return el.closest('[data-step]') === step && !el.closest(HORS); }
    Array.prototype.forEach.call(step.querySelectorAll('[data-focus]'), function(f){
      if(!compte(f)) return; r.n++;
      if(!f.classList.contains('rempli')){ r.redac++; r.liste.push(f); }
    });
    Array.prototype.forEach.call(step.querySelectorAll('.cloze'), function(b){
      /* seul un bloc dont le bouton « Vérifier » est bien le sien compte */
      if(!compte(b) || !b._verifier || !b._verifier.isConnected) return; r.n++;
      if(b.dataset.verifie !== '1'){ r.trous++; r.liste.push(b); }
    });
    Array.prototype.forEach.call(step.querySelectorAll('.qcmbox'), function(q){
      if(!compte(q) || q.hasAttribute('data-facultatif')) return; r.n++;
      if(q.dataset.fait !== '1'){ r.qcm++; r.liste.push(q); }
    });
    Array.prototype.forEach.call(step.querySelectorAll('[data-check-diagram]'), function(btn){
      var f = btn.closest('.field'); if(!f || !compte(btn)) return;
      var sels = f.querySelectorAll('select[data-correct]'); if(!sels.length) return; r.n++;
      if(Array.prototype.some.call(sels, function(s){ return s.value !== s.dataset.correct; })
         || (document.body.hasAttribute('data-cadres') && f.dataset.menusJustes !== '1')){ r.menus++; r.liste.push(f); }
    });
    Array.prototype.forEach.call(step.querySelectorAll('[data-etiquettes]'), function(j){
      if(!compte(j)) return;
      var n = j.querySelectorAll('[data-zone]').length; if(!n) return; r.n++;
      if(j.querySelectorAll('[data-etiq].juste').length < n){ r.etiq++; r.liste.push(j); }
    });
    /* Activités déclaratives (assets/js/snt-activites.js, 28/12/2026). */
    Array.prototype.forEach.call(step.querySelectorAll('[data-activite]'), function(a){
      if(!compte(a) || a.hasAttribute('data-facultatif')) return; r.n++;
      if(a.dataset.fait !== '1'){ r.activ++; r.liste.push(a); }
    });
    return r;
  }
  function phraseReste(r){
    var p = [];
    function m(n, un, plus){ if(n) p.push(n + ' ' + (n > 1 ? plus : un)); }
    m(r.redac, 'réponse à rédiger', 'réponses à rédiger');
    m(r.trous, 'texte à trous à vérifier', 'textes à trous à vérifier');
    m(r.qcm,   'QCM à faire', 'QCM à faire');
    if(document.body.hasAttribute('data-cadres'))
      m(r.menus, 'tableau de menus à compléter juste, puis à vérifier', 'tableaux de menus à compléter juste, puis à vérifier');
    else m(r.menus, 'tableau de menus à compléter juste', 'tableaux de menus à compléter juste');
    m(r.etiq,  'jeu d’étiquettes à placer juste', 'jeux d’étiquettes à placer juste');
    m(r.activ, 'activité à finir', 'activités à finir');
    return p.join(', ');
  }
  function total(r){ return r.redac + r.trous + r.qcm + r.menus + r.etiq + r.activ; }
  function majReste(step, r){
    var z = step.querySelector(':scope > .etape-reste');
    var n = total(r);
    if(!n){ if(z) z.remove(); return; }
    if(!z){
      z = document.createElement('p');
      z.className = 'etape-reste'; z.setAttribute('role', 'status');
      step.appendChild(z);
    }
    var t = 'Pour finir cette étape, il te reste : ' + phraseReste(r) + '.';
    /* Quand il en reste peu, on les nomme, et chaque nom y emmène (demande de
       Loïc, 30/12/2026). Réservé aux pages dont les cadres portent un état. */
    var noms = document.body.hasAttribute('data-cadres') && r.liste.length <= 5 ? r.liste.map(nomExo) : [];
    if(z.dataset.dit === t + noms.join('|')) return;
    z.dataset.dit = t + noms.join('|');
    z.textContent = t;
    noms.forEach(function(nom, i){
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = '→ ' + nom;
      b.addEventListener('click', function(){ document.dispatchEvent(new CustomEvent('montre-question', { detail:r.liste[i] })); });
      z.appendChild(b);
    });
  }
  function nomExo(e){
    var g = e.querySelector('.ac-genre'), t = g ? g.textContent : e.getAttribute('data-focus-titre');
    if(!t && e.matches('.qcmbox')) t = 'Le QCM';
    if(!t && e.matches('.cloze')) t = 'Le texte à trous';
    if(!t && e.matches('[data-etiquettes]')) t = 'Les étiquettes';
    return t || 'La question à finir';
  }
  function dejaFaite(step){
    var k = cle(step);
    return !!(k && ETAT.etapes[k] && ETAT.etapes[k].fait);
  }
  document.addEventListener('etape-validee', function(e){
    var st = e.target;
    if(!st || !st.matches || !st.matches('[data-step]')) return;
    if(dejaFaite(st)) return;
    var r = restant(st);
    majReste(st, r);
    if(!total(r)) return;
    if(!reprise && cle(st) && scoreDe(st)) ATTENTE[cle(st)] = { score:scoreDe(st), juste:justeDe(st) };
    e.stopImmediatePropagation();
    /* toggle et non remove : rien n'est écrit si la classe est absente
       (le MutationObserver des .steps se réveille à chaque écriture) */
    st.classList.toggle('is-done', false);
  }, true);

  /* Après une restauration, une étape peut se retrouver complète sans
     qu'aucun exercice ne l'annonce (les réponses rédigées reviennent de la
     base après les trous, par exemple). On la valide alors — seulement si
     elle ne contient QUE des exercices que la garde sait juger. */
  var AUTRES = '[data-tri],[data-tri-correction],[data-depot],[data-choix],[data-elem],.perso,'
             + '[data-valide-sur-interaction],[data-jesais],[data-des],[data-pot-go],[data-sous-go],'
             + '[data-echeck],[data-poids-set],[data-share],[data-trap],[data-releve-champ],[data-rappel-champ]';
  function reevaluer(){
    Array.prototype.forEach.call(document.querySelectorAll('[data-step]'), function(st){
      if(st.classList.contains('is-done') || st.classList.contains('masque')) return;
      var gene = Array.prototype.some.call(st.querySelectorAll(AUTRES), function(x){
        return x.closest('[data-step]') === st && !x.closest(HORS); });
      if(gene) return;
      var r = restant(st);
      if(total(r) || !r.n) return;
      st.classList.add('is-done');
      st.dispatchEvent(new CustomEvent('etape-validee', { bubbles:true }));
    });
  }
  ['etat-restaure','reponses-rehydratees'].forEach(function(ev){
    document.addEventListener(ev, function(){ setTimeout(reevaluer, 0); });
  });
  /* La phrase « il te reste » n'était calculée qu'à la validation : elle
     réclamait encore des réponses déjà rendues (29/12/2026). Là où elle est
     affichée, elle suit maintenant le travail. */
  function recompter(){
    Array.prototype.forEach.call(document.querySelectorAll('[data-step] > .etape-reste'), function(z){
      var st = z.parentNode;
      if(!st.classList.contains('is-done')) majReste(st, restant(st));
    });
  }
  ['cadre-maj','activite-maj','etat-restaure','reponses-rehydratees'].forEach(function(ev){
    document.addEventListener(ev, function(){ setTimeout(recompter, 0); });
  });

  global.EtatSNT = {
    actif      : function(){ return !!SEQ; },
    cle        : cle,
    /* Exposé le 23/08/2026 pour la fiche de révision. UN SEUL comptage de
       progression dans tout le dispositif : celui-ci. La page l'écrit en base,
       le tableau de bord le relit, la fiche l'affiche. Ne jamais en écrire un
       second à côté — ils divergeraient, et c'est l'élève qui verrait l'écart. */
    resume     : resume,
    noter      : noter,
    noterChamps: noterChamps,
    oublier    : oublier,
    etapes     : function(){ return ETAT.etapes; },
    champs     : function(){ return ETAT.champs; },
    vuLe       : function(){ return ETAT.vu_le; },
    /* la base a-t-elle vraiment répondu ? (la promesse charge, elle, se
       résout aussi quand la lecture a raté) */
    lu         : function(){ return charge === 'ok'; },
    faiteEnBase: function(k){ return !!(FAITES && FAITES[k]); },
    enReprise  : enReprise,
    /* Vrai si le dernier passage remonte à plus de N heures. Sert au
       hub : sous le seuil on replace en silence, au-dessus on
       présentera la carte de reprise (seuil retenu : 2 h). */
    absentDepuis: function(heures){
      if(!ETAT.vu_le) return false;
      var d = Date.parse(ETAT.vu_le);
      return isFinite(d) && (Date.now() - d) > (heures || 2) * 3600000;
    },
    charge : chargement          /* promesse */
  };
})(window);

(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* petit easter egg pour les curieux qui ouvrent la console */
  console.log("%c📡 Bien reçu !","font-size:16px;font-weight:bold;color:#2445c7");
  console.log("%cTu as ouvert la console — le réflexe d'un vrai administrateur réseau.\nEssaie de taper  ping('lycee.fr')  juste ici, et appuie sur Entrée…\n— M. Van Hoorde","font-size:12px;color:#12805c");
  window.ping = function(host){
    host = host || 'localhost';
    var t = Math.floor(Math.random()*40)+8;
    return "Réponse de "+host+" : octets=32 temps="+t+" ms TTL=1973 — (simulation 😉 le vrai ping se tape dans l'Invite de commandes. TTL=1973 ? L'année de CYCLADES, évidemment.)";
  };

  /* innerHTML : les messages sont écrits ici, dans le script — aucun texte
     d'élève ne transite par ce chemin (la réponse rédigée passe par
     [data-focus-echo], en textContent). */
  function verdict(field,cls,msg){var v=field.querySelector('.verdict');if(!v)return;v.className='verdict show '+cls;v.innerHTML=msg;}
  function stepOf(el){return el.closest('[data-step]');}
  /* markDone annonce 'etape-validee' comme les moteurs V2 (QCM, trous, tri) :
     un seul canal, un seul point d'enregistrement (module EtatSNT en tête de
     fichier). L'écouteur ligne ~83 rappelle refresh() — sans effet de bord,
     refresh() est idempotent (seanceWasComplete garde onSeanceComplete). */
  function markDone(el){var s=stepOf(el);if(s){s.classList.remove('is-wait');s.classList.add('is-done');
    s.dispatchEvent(new CustomEvent('etape-validee',{bubbles:true}));}refresh();}
  function showReveal(field){field.querySelectorAll('[data-reveal]').forEach(function(r){r.classList.add('show');});}

  /* ---------- déblocage progressif ---------- */
  function seanceComplete(sec){
    var gates=sec.querySelectorAll('[data-gate]');
    if(!gates.length) return true;
    return Array.from(gates).every(function(g){return g.classList.contains('is-done');});
  }
  var seanceWasComplete={};
  /* Le pop-up « Séance terminée » répond à un GESTE de l'élève, jamais à
     un rechargement (test en classe du 22/09/2026). Au chargement, la page
     part d'une séance incomplète, puis la restauration depuis la base
     (restaurer(), rehydraterReponses()) marque les étapes faites : refresh()
     y lisait une séance qui venait d'être finie, et rouvrait le pop-up à
     chaque visite. Toute validation réelle suit un clic ou une touche de
     près — la restauration, elle, arrive seule, au retour du réseau. */
  var dernierGeste=0;
  ['pointerdown','keydown'].forEach(function(t){
    document.addEventListener(t,function(){ dernierGeste=Date.now(); },true);
  });
  function parLeGeste(){ return Date.now()-dernierGeste < 8000; }
  function refresh(){
    document.querySelectorAll('.seance').forEach(function(sec){
      var gates=sec.querySelectorAll('[data-gate]');
      var done=Array.from(gates).filter(function(g){return g.classList.contains('is-done');}).length;
      var bar=sec.querySelector('[data-progress]');
      if(bar){
        bar.style.width = gates.length ? (100*done/gates.length)+'%' : '0%';
        /* part relue en vert plein, part envoyée hachurée (03/10/2026) */
        var att=Array.from(gates).filter(function(g){return g.classList.contains('is-done')&&g.classList.contains('attente-corr');}).length;
        var plein=done?Math.round(100*(done-att)/done)+'%':'100%';
        if(bar.style.getPropertyValue('--plein')!==plein) bar.style.setProperty('--plein',plein);
      }
      var id=sec.getAttribute('data-seance');
      var complete = gates.length>0 && done===gates.length;
      /* SNT_RESTAURATION : la base vient de répondre en retard (module EtatSNT) —
         ce n'est pas l'élève qui finit la séance à l'instant */
      if(complete && seanceWasComplete[id]===false && parLeGeste() && !window.SNT_RESTAURATION){ onSeanceComplete(sec); }
      if(seanceWasComplete[id]===undefined) seanceWasComplete[id]=complete; else seanceWasComplete[id]=complete;
    });
    /* Cascade de déverrouillage — généralisée le 26/07/2026.
       Elle était écrite à la main pour QUATRE séances (s1…s4). Le jour où
       la séquence Internet est passée à cinq, la cinquième serait restée
       verrouillée à vie sans que rien ne le signale : aucune erreur, juste
       une séance inaccessible. On boucle désormais sur ce que la page
       contient réellement, dans l'ordre de data-seance. */
    var suite=Array.prototype.slice.call(document.querySelectorAll('.seance'))
      .sort(function(a,b){
        return (+a.getAttribute('data-seance')||0)-(+b.getAttribute('data-seance')||0);
      });
    var precedentesOk=true;
    /* Page à étapes ouvertes (outils transversaux de PC) : aucun verrou de
       séance. L'attribut se lit ici plutôt que par un appel à un autre bloc —
       le fichier est découpé en IIFE cloisonnées. */
    var toutOuvert = document.body.getAttribute('data-etapes')==='ouvertes'
    /* Séances ouvertes, étapes encore révélées une à une (enseignement
       scientifique, 01/10/2026) : les élèves se repèrent seuls, et un verrou
       qui se referme sur une étape mal restaurée les fait tout refaire. */
                  || document.body.getAttribute('data-seances')==='ouvertes';
    suite.forEach(function(sec,rang){
      /* Deux verrous, et ils s'additionnent (20/08/2026).
         · le MÉRITE, d'origine : la séance N+1 s'ouvre quand la N est finie ;
         · le PLAFOND : la classe ne dépasse pas la dernière séance faite de
           plus de avance_max séances (verrou-snt.js).
         C'est '.locked' qui commande le sommaire, la barre « tu es ici » et
         les gardes de saisie : elle doit donc porter les deux. La classe
         '.plafonne', posée par verrou-snt.js, ne sert qu'à choisir le texte
         du bandeau — dire « finis la séance précédente » à un élève qui l'a
         finie serait un mensonge.
         Sans verrou-snt.js chargé (t3…t7, pages non raccordées à la base),
         'plafonne' vaut false et rien ne change. */
      var plafonne = !!(window.VerrouSNT && sec.id && !window.VerrouSNT.ouverte(sec.id));
      /* toggle(…, false) plutôt que remove() : sans jeton à retirer il
         n'écrit rien, et n'éveille donc pas le MutationObserver des .steps. */
      /* data-facultative (30/12/2026, bilan du Web) : une séance de révision, ouverte
         sans avoir fini les autres. Seul le plafond du professeur la retient. */
      if(toutOuvert)              sec.classList.toggle('locked', false);
      else if(sec.hasAttribute('data-facultative')) sec.classList.toggle('locked', plafonne);
      else if(rang>0 || plafonne) sec.classList.toggle('locked', !precedentesOk || plafonne);
      /* data-non-bloquante (15/11/2026, SNT Internet S3) : une séance que le
         professeur ne fait pas forcément dans l'ordre. Elle s'ouvre comme les
         autres, mais ne ferme pas les suivantes tant qu'elle n'est pas finie. */
      precedentesOk = precedentesOk && (sec.hasAttribute('data-non-bloquante') || seanceComplete(sec));
    });
    document.querySelectorAll('[data-navlock]').forEach(function(a){
      var n=a.getAttribute('data-navlock');
      var sec=document.querySelector('[data-seance="'+n+'"]');
      var ico=a.querySelector('.lockico');
      if(ico) ico.style.display = (sec && sec.classList.contains('locked') && !document.body.classList.contains('teacher')) ? '' : 'none';
    });
    majBarreFiche();
  }

  /* ---------- barre de fiche : quand la montrer (24/08/2026, T0-5) ----------
     Elle était injectée sans condition : présente dès l'ouverture de la
     page, elle ne SEMBLAIT arriver en fin de séance que parce que les
     étapes suivantes sont masquées et qu'elle se retrouvait collée sous
     la dernière étape visible. Un élève pouvait donc télécharger une
     fiche quasi vide depuis l'étape 1.2.

     La règle retenue : la barre se révèle quand la dernière étape À
     VALIDER de la séance est DÉVOILÉE — pas quand la séance est validée.
     Conditionner à la validation priverait de trace l'élève qui n'a pas
     fini à la sonnerie, alors que le dépôt de la fiche sur OneDrive est
     précisément le rituel de fin d'heure. Dévoilée suffit : à ce
     moment-là l'élève a parcouru tout le travail noté de la séance, et
     les blocs bonus qui suivent n'ont pas à retarder sa fiche. */
  function majBarreFiche(){
    document.querySelectorAll('.seance').forEach(function(sec){
      var bar=sec.querySelector('.seance-actions'); if(!bar) return;
      var gates=sec.querySelectorAll('[data-gate]');
      var derniere=gates[gates.length-1];
      var cache=!!(derniere && derniere.classList.contains('masque'));
      if(bar.hidden!==cache) bar.hidden=cache;   /* n'écrire que si ça change */
    });
  }
  /* La révélation d'une étape se joue dans un autre bloc du fichier : elle
     ne peut pas appeler majBarreFiche() directement, d'où l'événement. */
  document.addEventListener('etape-revelee', majBarreFiche);

  /* Les moteurs V2 (trous, QCM plein écran) valident l'étape eux-mêmes et
     annoncent 'etape-validee'. Sans cette écoute, la classe is-done était
     bien posée mais le déblocage de la séance suivante ne suivait pas. */
  document.addEventListener('etape-validee',function(){ refresh(); });
  /* Le plafond arrive de la base APRÈS le premier rendu : sans cette
     écoute, la cascade ne se rejouerait jamais et la page resterait
     ouverte alors que la classe n'y a pas droit. */
  document.addEventListener('plafond-connu',function(){ refresh(); });

  /* mode enseignant */
  document.getElementById('teacherMode').addEventListener('change',function(){
    document.body.classList.toggle('teacher',this.checked);
    refresh();
  });

  /* ---------- QCM ----------
     Retiré le 21/07/2026 : plus aucun QCM inline dans la page. Le QCM est un
     composant plein écran (bloc MOTEURS V2, initQcm) — CONSIGNES §15.5. */

  /* ---------- trous ----------
     Retiré le 21/07/2026 : la correction des trous appartient au moteur
     tolérant (bloc MOTEURS V2, initCloze). L'ancien correcteur strict
     comparait en toLowerCase() et ne validait que le sans-faute, contraire
     à la validation à l'envoi (CONSIGNES §15.7). Un seul moteur par mécanisme. */

  /* ---------- schéma / association ----------
     Les choix partent dans l'état de la séquence (ETAT.champs), comme les
     textes à trous : à chaque menu changé, et au clic sur « Vérifier ».
     Signalé en classe le 06/10/2026 (t0 2.4) : l'étape restait validée au
     retour, mais les menus revenaient vides — seule la validation était
     enregistrée. Clé = clé de l'étape + '/menus-N' (rang du bloc dans
     l'étape). La reprise les remet en place : restaurer(), bloc MOTEURS V2. */
  function menusCle(field){
    if(!window.EtatSNT || !EtatSNT.actif()) return null;
    var step=field.closest('.step'); if(!step) return null;
    var k=EtatSNT.cle(step); if(!k) return null;
    var blocs=Array.prototype.slice.call(step.querySelectorAll('[data-check-diagram]'))
      .map(function(b){ return b.closest('.field'); });
    return k+'/menus-'+blocs.indexOf(field);
  }
  function menusNoter(field){
    var k=menusCle(field); if(!k) return;
    EtatSNT.noterChamps(k, Array.prototype.map.call(field.querySelectorAll('select'),
      function(s){ return s.value; }));
  }
  /* 29/12/2026, pages à cadres : le clic sur « Vérifier » laisse sa trace
     (…/menus-N-ok). '1' : tout juste ; '0' : vérifié, mais faux ; 'm' :
     retouché depuis ; '' : refait. Sans elle, des menus justes jamais
     vérifiés revenaient « Fait » : la page donnait la réponse. */
  var CADRES=document.body.hasAttribute('data-cadres');
  function menusTrace(field,v){
    if(!CADRES || field.dataset.sansCompter) return;
    var k=menusCle(field); if(k) EtatSNT.noterChamps(k+'-ok',[v]);
  }
  function menuRetouche(field,s){
    if(!CADRES) return;
    if(field.dataset.menusVus!=='1'){
      /* trace vide = touché avec ce moteur, jamais vérifié. Sans aucune trace,
         ce sont des menus d'avant les cadres : restaurer() les compte. */
      menusTrace(field,'');
      return;
    }
    s.classList.toggle('ok',false); s.classList.toggle('no',false);
    delete field.dataset.menusJustes;
    /* « les menus en rouge sont à revoir » ne vaut que s'il en reste un rouge */
    if(!field.querySelector('select.no')){
      var v=field.querySelector('.verdict'); if(v && v.textContent){ v.className='verdict'; v.textContent=''; }
    }
    menusTrace(field, field.dataset.menusVerifies==='1' ? 'm' : '');
    cadreSigne();
  }
  document.querySelectorAll('[data-check-diagram]').forEach(function(btn){
    var champ=btn.closest('.field'); if(!champ) return;
    champ.querySelectorAll('select').forEach(function(s){
      s.addEventListener('change',function(){ menusNoter(champ); menuRetouche(champ,s); });
    });
    btn.addEventListener('click',function(){
      var field=btn.closest('.field');menusNoter(field);var sels=Array.from(field.querySelectorAll('select'));var all=true;
      sels.forEach(function(s){var ok=s.value===s.dataset.correct;s.classList.toggle('ok',ok);s.classList.toggle('no',!ok);if(!ok)all=false;});
      if(all) field.dataset.menusJustes='1'; else delete field.dataset.menusJustes;
      /* menusVus : « Vérifier » touché ; menusVerifies : touché avec tous les
         menus choisis. Le « à retenir » attend le second. */
      field.dataset.menusVus='1';
      if(sels.every(function(s){ return s.value; })) field.dataset.menusVerifies='1';
      menusTrace(field,all?'1':'0');
      if(all){verdict(field,'ok','✅ Tout est juste — étape validée.');markDone(btn);
        /* la garde de fin d'étape a pu refuser : ne pas dire le contraire */
        var st=stepOf(btn);
        if(CADRES && !(st && st.classList.contains('is-done'))) verdict(field,'ok','✅ Tout est juste.');}
      else{verdict(field,'no','Pas tout à fait : les menus en rouge sont à revoir.');}
    });
    /* ↺ Refaire cet exercice (28/11/2026) : même geste que pour les textes à
       trous (initCloze). Menus vidés à l'écran et en base, étape inchangée. */
    var refaire=document.createElement('button');
    refaire.type='button'; refaire.className='btn ghost refaire-exo';
    refaire.textContent='↺ Refaire'; refaire.hidden=true;
    btn.insertAdjacentElement('afterend',refaire);
    btn.addEventListener('click',function(){ refaire.hidden=false; });
    refaire.addEventListener('click',function(){
      champ.querySelectorAll('select').forEach(function(s){
        s.value=''; if(s.value!=='') s.selectedIndex=0;
        s.classList.toggle('ok',false); s.classList.toggle('no',false);
      });
      var v=champ.querySelector('.verdict'); if(v && v.textContent){ v.className='verdict'; v.textContent=''; }
      delete champ.dataset.menusJustes; delete champ.dataset.menusVerifies; delete champ.dataset.menusVus;
      menusNoter(champ); menusTrace(champ,''); cadreSigne();
      refaire.hidden=true;
      var s0=champ.querySelector('select'); if(s0) s0.focus();
    });
  });

  /* ---------- texte libre ----------
     Retiré le 21/07/2026 : la simulation locale (setTimeout, aucun envoi) est
     contraire à CONSIGNES §7. Les sept champs rédigés sont passés en data-focus
     et partent en base par BASE.envoyerReponse ; sans base, repli local propre. */

  /* ============================================================
     COMPOSANTS TRANSVERSES (spec §7)
     ============================================================ */

  /* --- petit pont vers la base. Absente ? tout continue de
         fonctionner, sans enregistrement. (progression.js §2) --- */
  var BASE = (typeof Progression!=='undefined' && Progression.disponible()) ? Progression : null;
  /* Réponses personnelles (<body data-reponses="personnelles"> : l'enseignement
     scientifique) : personne ne les relit en ligne, elles se reprennent en
     classe. L'envoi EST la fin de l'étape — vert plein, jamais « relecture
     en cours » ni pastille d'attente (décision de Loïc du 03/10/2026). */
  var PERSO = document.body.getAttribute('data-reponses')==='personnelles';

  /* ---------- §1 picto « à voir plus tard » ----------
     Au clic pour le tactile (le survol n'existe pas sur iPad), et
     focusable au clavier.

     La bulle est en position:fixed depuis l'audit du 22/08/2026 : en
     absolute, elle était coupée par les overflow:hidden de .card,
     .retain, .france-box, .poste et .glosmot — jamais par le bord de
     la fenêtre. Ces overflow portent l'arrondi des blocs et restent.
     Hors du flux, la bulle n'a plus de position propre : c'est ce
     placeur qui l'écrit, à chaque ouverture puis à chaque scroll. */
  var bulleActive = null;
  var MARGE = 9, BORD = 8;

  function placerBulle(b){
    var bulle = b.querySelector('.bulle');
    if(!bulle) return;
    var rb = b.getBoundingClientRect();
    var rz = bulle.getBoundingClientRect();
    /* au-dessus par défaut ; en dessous si ça déborderait par le haut */
    var enBas = (rb.top - rz.height - MARGE) < BORD;
    bulle.classList.toggle('bas', enBas);
    var y = enBas ? rb.bottom + MARGE : rb.top - rz.height - MARGE;
    /* bulle plus haute que la place disponible des deux côtés : on la borne
       dans la fenêtre plutôt que de la laisser sortir par le bas. Le bandeau
       « ton travail n'est pas enregistré » (progression.js, fixé en bas) ne
       doit jamais passer derrière une bulle : on lui garde sa hauteur. */
    var bandeau = document.querySelector('.acc-bandeau');
    var basUtile = window.innerHeight - BORD - (bandeau ? bandeau.getBoundingClientRect().height : 0);
    y = Math.min(Math.max(y, BORD), Math.max(BORD, basUtile - rz.height));
    bulle.style.top = Math.round(y) + 'px';
    /* centrée sur le bouton, puis bornée dans la fenêtre */
    var xmax = Math.max(BORD, window.innerWidth - rz.width - BORD);
    var x = Math.min(Math.max(rb.left + rb.width/2 - rz.width/2, BORD), xmax);
    bulle.style.left = Math.round(x) + 'px';
    /* après bornage, la flèche doit rester sous le bouton, pas au milieu */
    var fx = Math.min(Math.max(rb.left + rb.width/2 - x, 14), Math.max(14, rz.width - 14));
    bulle.style.setProperty('--fleche-x', Math.round(fx) + 'px');
  }
  function suivreBulle(){ if(bulleActive) placerBulle(bulleActive); }
  function ouvrirBulle(b){
    if(bulleActive === b){ placerBulle(b); return; }
    bulleActive = b;
    placerBulle(b);
    window.addEventListener('scroll', suivreBulle, true);
    window.addEventListener('resize', suivreBulle);
  }
  function fermerBulle(b){
    if(b && b !== bulleActive) return;
    bulleActive = null;
    window.removeEventListener('scroll', suivreBulle, true);
    window.removeEventListener('resize', suivreBulle);
  }

  document.querySelectorAll('[data-plustard]').forEach(function(b){
    if(!b.hasAttribute('aria-label')) b.setAttribute('aria-label','Notion abordée plus tard — voir le détail');
    /* les trois portes d'entrée du CSS : :hover, :focus, .ouvert */
    b.addEventListener('mouseenter',function(){ ouvrirBulle(b); });
    b.addEventListener('focus',function(){ ouvrirBulle(b); });
    b.addEventListener('mouseleave',function(){ if(!b.classList.contains('ouvert')) fermerBulle(b); });
    b.addEventListener('blur',function(){ if(!b.classList.contains('ouvert')) fermerBulle(b); });
    b.addEventListener('click',function(e){
      e.preventDefault();
      document.querySelectorAll('.plustard.ouvert').forEach(function(o){if(o!==b)o.classList.remove('ouvert');});
      b.classList.toggle('ouvert');
      if(b.classList.contains('ouvert')) ouvrirBulle(b); else fermerBulle(b);
    });
  });
  document.addEventListener('click',function(e){
    if(!e.target.closest('.plustard')){
      document.querySelectorAll('.plustard.ouvert').forEach(function(o){o.classList.remove('ouvert');});
      fermerBulle(null);
    }
  });

  /* ---------- §7.2 suivi de sortie de page ----------
     On compte les sorties pendant une rédaction en mode strict.
     Aucune sanction, aucun blocage : un message, et le compteur
     part en base pour le professeur. Jamais de comparaison entre
     élèves — c'est le piège RGPD/éthique du tableau de bord. */
  var sortiesStrict = 0, focusStrictActif = null;
  document.addEventListener('visibilitychange',function(){
    if(document.hidden && focusStrictActif){
      sortiesStrict++;
      var z=focusStrictActif.querySelector('[data-sortie]');
      if(z){z.classList.add('show');z.innerHTML='👀 Tu viens de quitter la page. Ce n\'est pas grave et ce n\'est pas noté — mais ici, l\'exercice n\'a d\'intérêt que si la réponse vient <b>de toi</b>. Reprends avec tes mots.';}
      if(BASE) BASE.journal('sortie_page',{code_activite:focusStrictActif.dataset.focusCode||'?',n:sortiesStrict});
    }
  });

  /* ---------- §7.6 mode focus (flou de page) ----------
     RÉDUIRE LA FENÊTRE (24/09/2026, demandé par Loïc après un cours de
     terminale) : l'élève doit pouvoir relire les données de l'énoncé en
     cours de rédaction. « Annuler » effaçait tout, et le coller étant
     bloqué, recopier son texte ailleurs ne servait à rien.
     Le bouton « — Réduire » cache la fenêtre SANS la détruire : elle reste
     dans la page, masquée, rattachée au champ (champ._scene). Le bouton du
     champ devient « Reprendre mon brouillon » et la rouvre telle quelle —
     texte, curseur, palette. Échap fait la même chose.
     Le brouillon vit en mémoire JS, comme le reste : jamais en localStorage. */
  var scene=null;
  function libelleBouton(champ){
    champ.querySelectorAll('[data-focus-ouvrir],[data-focus-modifier]').forEach(function(b){
      if(!b.dataset.libelle) b.dataset.libelle=b.innerHTML;
      b.innerHTML = champ._scene ? '✍️ Reprendre mon brouillon' : b.dataset.libelle;
    });
  }
  function reduireFocus(){
    if(!scene) return;
    var champ=scene._champ;
    scene.hidden=true;
    scene=null;
    document.body.classList.remove('focus-on');
    focusStrictActif=null;
    if(champ){
      champ.classList.add('brouillon');
      libelleBouton(champ);
      var b=champ.querySelector(champ.classList.contains('rempli') && !champ.classList.contains('a-refaire')
                               ? '[data-focus-modifier]' : '[data-focus-ouvrir]');
      if(b) b.focus({preventScroll:true});
    }
  }
  function ouvrirFocus(champ){
    /* un brouillon réduit : on le rouvre tel quel */
    if(champ._scene){
      if(scene && scene!==champ._scene) reduireFocus();
      scene=champ._scene; scene.hidden=false;
      photoFocus(champ, scene);
      document.body.classList.add('focus-on');
      champ.classList.remove('brouillon');
      if(champ.dataset.focusStrict==='1') focusStrictActif=scene;
      var t=scene.querySelector('textarea'); if(t) t.focus();
      return;
    }
    if(scene) reduireFocus();
    var titre = champ.dataset.focusTitre||'À toi d\'écrire';
    var question = champ.dataset.focusQuestion||'';
    var max = parseInt(champ.dataset.focusMax||'200',10);
    var min = parseInt(champ.dataset.focusMin||'20',10);
    var strict = champ.dataset.focusStrict==='1';
    var compare = champ.dataset.focusCompare ? memoireReponses[champ.dataset.focusCompare] : null;

    scene=document.createElement('div'); scene.className='focus-scene';
    scene._champ=champ; champ._scene=scene;
    scene.innerHTML =
      '<div class="focus-carte" role="dialog" aria-modal="true" aria-label="'+titre+'">'+
        '<div class="fk">✍️ '+titre+(strict?' <span style="color:var(--ink-faint)">· sans recherche</span>':'')+
          '<button type="button" class="focus-reduire" data-reduire title="Réduire pour relire l\'énoncé — ton texte est gardé" '+
          'aria-label="Réduire la fenêtre pour relire l\'énoncé. Ton texte est gardé.">—<span> Réduire</span></button></div>'+
        '<div class="fq">'+question+'</div>'+
        (compare?'<div style="font-size:13px;color:var(--ink-soft);background:var(--surface-2);border-left:3px solid var(--ink-faint);border-radius:0 9px 9px 0;padding:9px 12px;margin-bottom:10px"><b>Ta 1ʳᵉ tentative :</b> '+echapper(compare)+'</div>':'')+
        '<textarea aria-label="'+titre+'"></textarea>'+
        '<div class="focus-palette" data-palette hidden></div>'+
        '<div class="focus-sortie" data-sortie></div>'+
        '<div class="focus-foot">'+
          '<span class="focus-jauge" data-jauge>0 / '+max+' caractères</span>'+
          '<span class="focus-boutons"><button type="button" class="btn ghost focus-symb" data-symboles aria-expanded="false" title="Lettres grecques, exposants, indices, symboles">Ω √ x² <span>Symboles</span></button> '+
          '<button class="btn ghost" data-annuler>Annuler</button> <button class="btn" data-valider disabled>Valider</button></span>'+
        '</div>'+
      '</div>';
    document.body.appendChild(scene);
    photoFocus(champ, scene);
    document.body.classList.add('focus-on');
    if(strict){ focusStrictActif=champ; champ.dataset.focusCode=champ.dataset.focusCode||''; }

    var ta=scene.querySelector('textarea'), jauge=scene.querySelector('[data-jauge]'), ok=scene.querySelector('[data-valider]');
    scene.querySelector('[data-sortie]').setAttribute('data-sortie','');
    champ._zoneSortie=scene.querySelector('[data-sortie]');
    focusStrictActif = strict ? scene : null;

    /* REPRISE D'UNE RÉPONSE (01/08/2026) — on repart de ce qui a été
       écrit, on ne repart pas de zéro.
       Motif : quand le professeur renvoie une copie, il manque
       souvent une phrase. Faire tout retaper est décourageant, et
       l'élève réécrit alors moins bien que la première fois.
       Le texte précédent est donc pré-rempli et surligné : il se
       voit, se modifie, et un bouton l'efface d'un geste pour ceux
       qui préfèrent recommencer.
       On NE pré-remplit PAS une première rédaction : sur l'étape 1.1
       (« ta définition, sans recherche »), il n'y a rien à reprendre. */
    /* MODIFIER APRÈS ENVOI (24/09/2026) : même mécanique que la reprise
       d'une copie renvoyée. Le texte envoyé revient pré-rempli ; le nouvel
       envoi remplace l'ancien en base, qui archive la version précédente
       (déclencheur reponses_archivage) — le professeur ne perd rien. */
    var precedent = memoireReponses[champ.dataset.focusCode||''] || '';
    var modif = champ.classList.contains('rempli') && !champ.classList.contains('a-refaire');
    if(!precedent && modif){ var ec=champ.querySelector('[data-focus-echo]'); precedent = ec ? ec.textContent : ''; }
    var reprise = precedent && (champ.classList.contains('a-refaire') || modif);
    if(reprise){
      ta.value = precedent;
      ta.classList.add('repris');
      var rap=document.createElement('div');
      rap.className='focus-reprise';
      rap.innerHTML='<span>'+(modif
          ? 'Ta réponse envoyée est déjà là : modifie-la. Ton nouvel envoi <b>remplacera</b> le précédent.'
          : 'Ta réponse précédente est déjà là : complète-la ou modifie-la.')+'</span>'+
        '<button type="button" class="btn ghost" data-vider>Repartir de zéro</button>';
      ta.parentNode.insertBefore(rap, ta);
      rap.querySelector('[data-vider]').addEventListener('click',function(){
        ta.value=''; ta.classList.remove('repris'); ta.focus();
        ta.dispatchEvent(new Event('input'));
      });
      /* curseur à la FIN, pas au début : on vient presque toujours
         ajouter quelque chose. */
      ta.setSelectionRange(ta.value.length, ta.value.length);
    }
    ta.focus();
    /* Copier-coller : bloqué, sauf si la page l'accorde pour ce champ
       (window.SNTcollage(code) → true ; frise de l'IA, 10/12/2026 :
       légendes et sources, élève par élève, par l'enseignant — 060). */
    var collageOk = typeof window.SNTcollage === 'function' && window.SNTcollage(champ.dataset.focusCode||'') === true;
    ['paste','drop'].forEach(function(ev){ta.addEventListener(ev,function(e){
      if(collageOk) return;
      e.preventDefault();
      jauge.innerHTML='<span style="color:var(--err)">⨯ Copier-coller bloqué — écris-le toi-même</span>';
      setTimeout(compter,1600);
    });});
    function compter(){
      var n=ta.value.trim().length;
      jauge.textContent=n+' / '+max+' caractères';
      jauge.classList.toggle('trop',n>max);
      ok.disabled = n<min || n>max;
      if(n<min) jauge.textContent=n+' / '+max+' caractères · encore '+(min-n)+' pour valider';
    }
    ta.addEventListener('input',compter); compter();
    var sc=scene;
    sc.querySelector('[data-reduire]').addEventListener('click',reduireFocus);
    sc.addEventListener('keydown',function(e){
      if(e.key==='Escape' && !sc.hidden){ e.preventDefault(); reduireFocus(); }
    });
    paletteSymboles(sc, ta);
    /* « Annuler » efface : on le demande d'abord dès qu'il y a du texte
       nouveau — l'élève qui veut seulement relire l'énoncé a « Réduire ». */
    sc.querySelector('[data-annuler]').addEventListener('click',function(){
      if(!ta.value.trim() || ta.value===precedent){ fermerFocus(); return; }
      if(sc.querySelector('.focus-avert')) return;
      var av=document.createElement('div');
      av.className='focus-avert';
      av.innerHTML='<b>Effacer ce que tu as écrit&nbsp;?</b>'+
        '<p>Si tu veux seulement relire l\'énoncé, utilise plutôt <b>— Réduire</b>&nbsp;: ton texte reste de côté.</p>'+
        '<div class="fa-actions"><button class="btn ghost" data-av-reduire>— Réduire</button> '+
        '<button class="btn ghost" data-av-garder>Continuer à écrire</button> '+
        '<button class="btn reset" data-av-effacer>Effacer et fermer</button></div>';
      sc.querySelector('.focus-carte').appendChild(av);
      av.querySelector('[data-av-effacer]').addEventListener('click',fermerFocus);
      av.querySelector('[data-av-garder]').addEventListener('click',function(){ av.remove(); ta.focus(); });
      av.querySelector('[data-av-reduire]').addEventListener('click',function(){ av.remove(); reduireFocus(); });
    });

    /* Avertissement avant envoi (audit Loïc, étape 1.1) : la réponse part telle
       quelle et ne sera plus modifiable. Le message est rassurant : rien n'est noté.
       La confirmation vit DANS la carte de focus — la modale globale, elle, passe
       sous le voile flouté. */
    var prevenir = champ.dataset.focusPrevenir === '1';
    ok.addEventListener('click',function(){
      var texte = ta.value.trim();
      if(!prevenir){ validerFocus(champ, texte); return; }
      var carte = scene.querySelector('.focus-carte');
      var av = document.createElement('div');
      av.className = 'focus-avert';
      av.innerHTML = '<b>Un instant : c\'est définitif.</b>'+
        '<p>Une fois envoyée, ta définition est <b>enregistrée telle quelle</b> et tu ne pourras plus la modifier. '+
        'Ce n\'est pas grave&nbsp;: elle <b>n\'est pas notée</b>. Elle sert uniquement à comparer avec la définition '+
        'que tu écriras à la fin de l\'étape — c\'est le chemin parcouru qui compte, pas la première réponse.</p>'+
        '<div class="fa-actions"><button class="btn ghost" data-av-non>Continuer à écrire</button> '+
        '<button class="btn" data-av-oui>Envoyer ma définition</button></div>';
      carte.appendChild(av);
      ok.disabled = true;
      av.querySelector('[data-av-oui]').addEventListener('click',function(){ validerFocus(champ, texte); });
      av.querySelector('[data-av-non]').addEventListener('click',function(){
        av.remove(); ok.disabled = false; ta.focus();
      });
    });
  }
  /* PHOTO À CÔTÉ DE LA FENÊTRE D'ÉCRITURE (04/10/2026)
     data-focus-photo="<code de dépôt>" : la fenêtre se partage entre la photo
     déposée par l'élève (le [data-depot-code] du même code) et sa réponse.
     Motif : en t0 3.4, décrire sa façade arrière obligeait à réduire la
     fenêtre pour revoir sa photo, puis à la rouvrir, à chaque connecteur.
     La photo est relue à chaque ouverture : un dépôt fait pendant que le
     brouillon était réduit apparaît. Sans photo, un mot dit où la déposer. */
  function photoFocus(champ, sc){
    var code = champ.dataset.focusPhoto;
    if(!code) return;
    var fig = sc.querySelector('.focus-photo');
    if(!fig){
      fig = document.createElement('figure');
      fig.className = 'focus-photo';
      sc.insertBefore(fig, sc.firstChild);
      sc.classList.add('avec-photo');
    }
    var depot = document.querySelector('[data-depot-code="'+code+'"]');
    var img = depot && depot.querySelector('[data-depot-apercu] img');
    fig.innerHTML = img
      ? '<img alt="Ta photo déposée"><figcaption>Ta photo</figcaption>'
      : '<p class="fp-vide">📷 Ta photo n’est pas encore déposée.<br>Réduis cette fenêtre et dépose-la juste au-dessus&nbsp;: elle s’affichera ici, à côté de ta réponse.</p>';
    if(img) fig.querySelector('img').src = img.src;
  }
  function fermerFocus(){
    if(scene){
      var champ=scene._champ;
      scene.remove(); scene=null;
      if(champ){ champ._scene=null; champ.classList.remove('brouillon'); libelleBouton(champ); }
    }
    document.body.classList.remove('focus-on');
    focusStrictActif=null;
  }

  /* ---------- Palette de symboles (24/09/2026) ----------
     Les élèves n'ont sur leur clavier ni η, ni Δ, ni 10⁻³, ni CO₂ : le
     rendement de terminale ne s'écrivait pas. La palette INSÈRE DES
     CARACTÈRES UNICODE ORDINAIRES — pas de LaTeX, pas de bibliothèque :
     la réponse reste un texte lisible partout (tableau de bord, correction,
     fiche PDF), et rien n'est chargé hors du site.
     Exposant et indice sont des MODES : on les active, on tape « -3 » au
     clavier, il s'écrit « ⁻³ ». Espace ou Entrée en sortent. Les fractions
     s'écrivent (a)/(b) : c'est la seule limite, et elle est dite. */
  var SYMB_GROUPES = [
    ['Grec',       'α β γ δ Δ ε η θ λ μ ν π ρ σ τ φ ω Ω'],
    ['Calcul',     '× ÷ · ± − ≈ ≠ ≤ ≥ √ ∞ ² ³ ⁻¹ %'],
    ['Flèches',    '→ ← ⇌ ⇒ ⇔ ↑ ↓'],
    ['Unités',     '° °C ‰ µ Ω kWh']
  ];
  var SUP = {'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹',
             '+':'⁺','-':'⁻','−':'⁻','=':'⁼','(':'⁽',')':'⁾','n':'ⁿ','i':'ⁱ'};
  var SUB = {'0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉',
             '+':'₊','-':'₋','−':'₋','=':'₌','(':'₍',')':'₎','a':'ₐ','e':'ₑ','o':'ₒ','x':'ₓ',
             'h':'ₕ','k':'ₖ','l':'ₗ','m':'ₘ','n':'ₙ','p':'ₚ','s':'ₛ','t':'ₜ'};
  var paletteOuverte = false;   /* d'une fenêtre à l'autre, pendant la séance */
  function paletteSymboles(sc, ta){
    var pal=sc.querySelector('[data-palette]'), bt=sc.querySelector('[data-symboles]');
    if(!pal || !bt) return;
    var mode=null;   /* null | 'sup' | 'sub' */
    pal.innerHTML = SYMB_GROUPES.map(function(g){
      return '<div class="fp-ligne"><span class="fp-nom">'+g[0]+'</span>'+
        g[1].split(' ').map(function(s){
          return '<button type="button" class="fp-s" data-s="'+s+'">'+s+'</button>';
        }).join('')+'</div>';
    }).join('') +
      '<div class="fp-ligne"><span class="fp-nom">Écrire</span>'+
        '<button type="button" class="fp-mode" data-mode="sup" aria-pressed="false">x² exposant</button>'+
        '<button type="button" class="fp-mode" data-mode="sub" aria-pressed="false">x₂ indice</button>'+
        '<button type="button" class="fp-s" data-s="×10" data-puis="sup">×10ⁿ</button>'+
      '</div>'+
      '<p class="fp-aide">Exposant&nbsp;: active <b>x²</b>, tape <b>-3</b> → ⁻³. Indice&nbsp;: CO₂, H₂O. '+
      'Espace ou Entrée reviennent à l\'écriture normale. Une fraction s\'écrit <b>(a)/(b)</b>.</p>';

    function inserer(txt){
      var s=ta.selectionStart, e=ta.selectionEnd;
      ta.value = ta.value.slice(0,s) + txt + ta.value.slice(e);
      ta.setSelectionRange(s+txt.length, s+txt.length);
      ta.dispatchEvent(new Event('input'));
    }
    function poserMode(m){
      mode = (mode===m) ? null : m;
      pal.querySelectorAll('.fp-mode').forEach(function(b){
        var on = b.getAttribute('data-mode')===mode;
        b.classList.toggle('on', on); b.setAttribute('aria-pressed', on?'true':'false');
      });
      ta.classList.toggle('mode-sup', mode==='sup');
      ta.classList.toggle('mode-sub', mode==='sub');
    }
    function afficher(on){
      paletteOuverte = on; pal.hidden = !on;
      bt.setAttribute('aria-expanded', on?'true':'false');
      bt.classList.toggle('on', on);
      if(!on && mode) poserMode(mode);
    }
    afficher(paletteOuverte);
    bt.addEventListener('click',function(){ afficher(pal.hidden); ta.focus(); });
    /* mousedown : garder le curseur dans le texte au moment du clic */
    pal.addEventListener('mousedown',function(e){ if(e.target.closest('button')) e.preventDefault(); });
    pal.addEventListener('click',function(e){
      var b=e.target.closest('button'); if(!b) return;
      if(b.hasAttribute('data-mode')) poserMode(b.getAttribute('data-mode'));
      else {
        inserer(b.getAttribute('data-s'));
        if(b.getAttribute('data-puis') && mode!==b.getAttribute('data-puis')) poserMode(b.getAttribute('data-puis'));
      }
      ta.focus();
    });
    ta.addEventListener('beforeinput',function(e){
      if(!mode) return;
      if(e.inputType==='insertLineBreak' || e.inputType==='insertParagraph'){ poserMode(mode); return; }
      if(e.inputType!=='insertText' || !e.data) return;
      if(e.data===' '){ poserMode(mode); return; }
      /* un caractère sans équivalent (une majuscule, un « b ») passe tel quel */
      var table = mode==='sup' ? SUP : SUB, sortie='';
      for(var k=0;k<e.data.length;k++) sortie += table[e.data[k]] || e.data[k];
      if(sortie!==e.data){ e.preventDefault(); inserer(sortie); }
    });
  }

  /* ---------- Fin d'étape : toutes les questions, pas la première ----------
     Bug constaté en terminale le 24/09/2026 : l'étape 1.5 porte QUATRE
     questions rédigées, et la première réponse envoyée la marquait faite.
     C'était la dernière étape à valider de la séance : « Séance terminée »
     et la fiche s'ouvraient dès la question 1. 32 étapes du site avaient
     plusieurs questions rédigées, toutes touchées.
     Une étape n'est faite que quand chacune de ses questions rédigées a sa
     réponse. Celles d'un « pour aller plus loin » (details, .bonus) ne
     comptent pas : facultatives, elles ne bloquent rien. */
  function questionsRestantes(el){
    var st=stepOf(el); if(!st) return 0;
    return Array.prototype.filter.call(st.querySelectorAll('[data-focus]'), function(f){
      return !f.classList.contains('rempli') && !f.closest('details, .bonus-wrap, .bonus, .plus-loin')
          && stepOf(f)===st;
    }).length;
  }
  function texteReste(n){
    return ' <b>Encore '+n+' question'+(n>1?'s':'')+' dans cette étape</b> avant de passer à la suite.';
  }
  function resteAFaire(n){ return '<span class="v-reste">'+texteReste(n)+'</span>'; }
  /* Les réponses sœurs portent chacune leur « encore N » : on les tient à
     jour, et elles disparaissent quand l'étape est complète. */
  function majReste(el){
    var st=stepOf(el); if(!st) return;
    var n=questionsRestantes(el);
    st.querySelectorAll('.v-reste').forEach(function(s){
      if(n) s.innerHTML=texteReste(n); else s.remove();
    });
  }
  /* les cadres colorés vivent dans un autre bloc de ce fichier : on lui fait signe */
  function cadreSigne(){ document.dispatchEvent(new CustomEvent('cadre-maj')); }
  function echapper(t){return String(t).replace(/[<>&]/g,function(c){return {'<':'&lt;','>':'&gt;','&':'&amp;'}[c];});}

  var memoireReponses = {};   /* en mémoire JS uniquement — jamais en localStorage */

  /* Clé d'une réponse rédigée SANS code (réponse courte, « pour aller plus
     loin ») : la clé de son étape + '/redac-N', N son rang parmi ces champs. */
  function cleSansCode(champ){
    if(!window.EtatSNT || !EtatSNT.actif()) return null;
    var st = stepOf(champ); if(!st) return null;
    var k = EtatSNT.cle(st); if(!k) return null;
    var freres = Array.prototype.filter.call(st.querySelectorAll('[data-focus]'), function(f){ return !f.dataset.focusCode; });
    return k + '/redac-' + freres.indexOf(champ);
  }
  function restaurerSansCode(){
    if(!window.EtatSNT || !EtatSNT.actif() || !EtatSNT.charge) return;
    EtatSNT.charge.then(function(){
      var champs = EtatSNT.champs(), n = 0;
      document.querySelectorAll('[data-focus]').forEach(function(champ){
        if(champ.dataset.focusCode || champ.classList.contains('rempli')) return;
        var kr = cleSansCode(champ), v = kr && champs[kr];
        if(!v || !v[0]) return;
        var echo = champ.querySelector('[data-focus-echo]');
        if(echo){ echo.textContent = v[0]; echo.style.display = 'block'; }
        var action = champ.querySelector('.gaction'); if(action) action.style.display = 'none';
        champ.classList.add('rempli');
        var mot = champ.dataset.glossaire || (champ.closest('[data-glossaire]')||{dataset:{}}).dataset.glossaire;
        if(mot) glossaire[mot] = v[0];
        n++;
      });
      if(n) document.dispatchEvent(new CustomEvent('reponses-rehydratees'));
    });
  }
  restaurerSansCode();
  document.addEventListener('etat-recharge', restaurerSansCode);

  function validerFocus(champ, texte){
    var code = champ.dataset.focusCode || '';
    memoireReponses[code] = texte;
    fermerFocus();

    var echo = champ.querySelector('[data-focus-echo]');
    if(echo){ echo.textContent = texte; echo.style.display='block'; }
    var action = champ.querySelector('.gaction'); if(action) action.style.display='none';
    champ.classList.add('rempli');
    /* Sans code, la réponse ne part pas en correction : on la garde avec
       l'état de l'étape, sinon elle disparaissait au rechargement (scan du
       11/10/2026 : « la carte son que j'ai trouvée », t0). */
    if(!code){ var kr = cleSansCode(champ); if(kr) EtatSNT.noterChamps(kr, [texte]); }

    var mot = champ.dataset.glossaire || (champ.closest('[data-glossaire]')||{dataset:{}}).dataset.glossaire;
    if(mot) glossaire[mot] = texte;

    /* Envoi en base : la copie part en correction. L'étape est
       validée dès l'ENVOI — le travail est rendu ; la correction,
       elle, arrive plus tard et s'affiche quand elle est là.
       (Sans cela, une séance resterait bloquée jusqu'au passage du
        worker : proposition à valider par Loïc.) */
    /* L'étape n'est faite qu'à la DERNIÈRE question rédigée (voir
       questionsRestantes) ; le message le dit tant qu'il en reste. */
    var reste = questionsRestantes(champ);
    function finir(){ showReveal(champ); majReste(champ); if(!reste) markDone(champ); cadreSigne(); }
    /* data-envoi : 'cours', 'ok' ou 'echec'. Le cadre coloré ne dit « Rendu »
       que sur 'ok' (29/12/2026) : un envoi raté passait pour rendu. */
    delete champ.dataset.envoi;
    if(BASE && code){
      champ.dataset.envoi = 'cours';
      /* On quitte l'état « à refaire » dès le nouvel envoi : sans cela
         le bouton resterait visible et l'élève pourrait renvoyer en
         boucle la même copie. */
      champ.classList.remove('a-refaire');
      verdict(champ,'wait', PERSO || CADRES ? '⏳ Envoi en cours…' : '⏳ Réponse envoyée. Relecture en cours — ton professeur la verra.');
      var s=stepOf(champ); if(s && !reste && !PERSO)s.classList.add('is-wait');
      BASE.envoyerReponse(code, texte).then(function(){
        champ.dataset.envoi = 'ok';
        verdict(champ,'ok', PERSO
          ? '✅ Réponse enregistrée.'+(reste ? resteAFaire(reste) : ' Tu peux passer à la suite.')
          : reste
          ? '✅ Réponse enregistrée. Tu peux encore la modifier tant que ton professeur ne l\'a pas corrigée.'+resteAFaire(reste)
          : '✅ Réponse enregistrée. Tu peux passer à la suite — et aider un camarade bloqué. Tu peux encore la modifier tant que ton professeur ne l\'a pas corrigée.');
        finir();
        /* rendu, mais pas encore relu : pastille hachurée (voir CSS) */
        var se=stepOf(champ); if(se && !reste && !PERSO) se.classList.add('attente-corr');
      }).catch(function(e){
        /* l'invité n'a rien raté : sa réponse vaut pour la séance */
        if(/PAS_INSCRIT|PAS_DE_SESSION/.test(String(e && e.message || e))) delete champ.dataset.envoi;
        else champ.dataset.envoi = 'echec';
        if(CADRES && champ.dataset.envoi==='echec')
          verdict(champ,'presque','⚠️ Ta réponse n’est <b>pas encore partie</b> (connexion ?). Elle est toujours là : touche « Modifier ma réponse », puis « Valider » pour la renvoyer.'
            +(reste?resteAFaire(reste):''));
        else verdict(champ,'ok', (document.body.getAttribute('data-fiche')==='non'
          ? '✅ Réponse gardée pour cette séance. (Enregistrement indisponible : garde la page ouverte.)'
          : '✅ Réponse gardée pour cette séance. (Enregistrement indisponible : pense à télécharger ta fiche.)')
          +(reste?resteAFaire(reste):''));
        finir();
      });
    } else {
      verdict(champ,'ok', (document.body.getAttribute('data-fiche')==='non'
        ? '✅ Réponse gardée pour cette séance.'
        : '✅ Réponse gardée pour cette séance. Pense à <b>télécharger ta fiche</b> en fin de séance.')
        +(reste?resteAFaire(reste):''));
      finir();
    }
  }
  document.querySelectorAll('[data-focus-ouvrir]').forEach(function(b){
    b.addEventListener('click',function(){ ouvrirFocus(b.closest('[data-focus]')); });
  });
  /* « Modifier ma réponse » (24/09/2026) : l'élève qui a envoyé trop vite
     rouvre sa réponse, tant que le professeur ne l'a pas corrigée (classe
     'corrige', posée par appliquerCopie). Visibilité : CSS, .gmodif.
     Exception : un champ data-focus-prevenir a été annoncé « définitif »
     à l'élève (t0, 1.1 — la définition comparée à celle de la fin) ; la
     promesse tient, pas de bouton. */
  document.querySelectorAll('[data-focus]').forEach(function(champ){
    if(champ.dataset.focusPrevenir==='1' || !champ.querySelector('[data-focus-ouvrir]')) return;
    var m=document.createElement('div'); m.className='gmodif';
    m.innerHTML='<button type="button" class="btn ghost sm" data-focus-modifier>✏️ Modifier ma réponse</button>';
    var echo=champ.querySelector('[data-focus-echo]');
    if(echo && echo.nextSibling) echo.parentNode.insertBefore(m, echo.nextSibling);
    else champ.appendChild(m);
    m.querySelector('button').addEventListener('click',function(){ ouvrirFocus(champ); });
  });

  /* ---------- Ré-hydratation au chargement (retour de l'élève) ----------
     À l'ouverture de la page, on rappelle les réponses déjà envoyées et,
     si le professeur a VALIDÉ (statut 'corrige'), on affiche son retour dans
     le .verdict du champ. Réutilise verdict()/écho/memoireReponses/glossaire :
     même rendu qu'à l'envoi, aucune logique dupliquée.
     • Balaye les [data-focus-code] présents dans la page → une nouvelle
       question libre posée avec le même patron s'affiche seule, sans toucher ce code.
     • Ne fait rien pour un invité : mesReponses renvoie [] (pas de compte),
       donc aucun retour ne s'affiche (décision : réservé aux élèves connectés).
     • Sécurité : le texte de l'élève reste en textContent (écho) ; seul le
       retour IA/prof, échappé, passe en innerHTML. */
  function classeVerdict(v){
    if(v === 'accepté')     return 'ok';
    if(v === 'à compléter') return 'amb';
    return 'diag';                 /* sans objet / diagnostic */
  }
  /* Copie RENVOYÉE (statut 'signale', posé par signaler_copie côté
     base) : le professeur demande une réécriture. Rendu distinct du
     retour ordinaire, pour deux raisons :
      · pas de ligne de transparence sur l'IA — renvoyer une copie
        est une décision du professeur, l'IA ne renvoie rien ;
      · l'invitation à réécrire doit être explicite, sinon l'élève
        lit un reproche sans savoir qu'il a la main.
     Le mot du professeur prime, comme dans rendreRetour ; à défaut,
     le message de l'IA qu'il a validé (la base refuse un renvoi qui
     ne dirait ni l'un ni l'autre — voir 010-corriger-les-copies). */
  function rendreRenvoi(r){
    var fe  = (r.correction_ia && r.correction_ia.analyse
               && r.correction_ia.analyse.feedback_eleve) || {};
    var mot = (r.commentaire_prof && r.commentaire_prof.trim())
                ? r.commentaire_prof : (fe.message || '');
    return '<span class="vd-pastille">\u270e À reprendre</span>' +
           '<p class="vd-msg">' + echapper(mot) + '</p>' +
           '<p class="vd-msg">Reprends ta réponse\u00a0: ton nouvel envoi remplacera le précédent, qui reste dans ton historique avec ses retours.</p>';
  }
  function rendreRetour(r){
    var a  = (r.correction_ia && r.correction_ia.analyse) || {};
    var v  = a.verdict || 'sans objet';
    var fe = a.feedback_eleve || {};
    /* Sans pré-correction (13/10/2026 : la SNT ne passe plus que par le
       professeur), il n'y a pas de verdict : la validation EST le verdict. */
    var past = !r.correction_ia ? '✓ Validée'
             : v==='accepté' ? '✓ Accepté' : v==='à compléter' ? '✎ À compléter' : '💭 Bien reçu';
    var html = '<span class="vd-pastille">'+past+'</span>';
    /* Politique : le mot du professeur PRIME. S'il a écrit un commentaire,
       l'élève ne lit que ça (pas de texte IA, pas de ligne de transparence).
       Sinon : le message IA qu'il a validé + la ligne de transparence —
       seulement s'il existe : une copie validée sans mot ni IA n'affiche
       que la pastille, jamais une ligne de transparence fausse.
       (Pour montrer les deux à la fois, il suffira d'assouplir ce bloc.) */
    if(r.commentaire_prof && r.commentaire_prof.trim()){
      html += '<p class="vd-msg">'+ echapper(r.commentaire_prof) +'</p>';
    } else if(fe.message){
      html += '<p class="vd-msg">'+ echapper(fe.message) +'</p>';
      html += '<p class="vd-ia">✎ Ce retour a d\u2019abord été préparé par une intelligence artificielle '+
              'qui tourne seulement sur l\u2019ordinateur de ton professeur \u2014 c\u2019est ça, «\u00a0locale\u00a0» : '+
              'ta réponse ne part pas sur Internet, elle reste dans la classe. '+
              'Ton professeur l\u2019a ensuite relu et validé.</p>';
    }
    if(fe.pour_aller_plus_loin && fe.pour_aller_plus_loin.trim()){
      html += '<div class="vd-plus"><b>🔭 Pour aller plus loin</b><br>'+ echapper(fe.pour_aller_plus_loin) +'</div>';
    }
    return html;
  }
  /* Les copies rapatriées au chargement : la fiche de révision en a besoin
     (envoyées, corrigées, manquantes). Sans ce cache, elle referait la requête
     — donc un second état, en retard d'une correction sur celui de la page. */
  var mesCopies = [];

  function rehydraterReponses(){
    if(!BASE || !BASE.mesReponses) return;
    var codes = [];
    document.querySelectorAll('[data-focus-code]').forEach(function(f){
      var c = f.dataset.focusCode; if(c && codes.indexOf(c) < 0) codes.push(c);
    });
    if(!codes.length) return;
    BASE.mesReponses(codes).then(function(lignes){
      mesCopies = lignes || [];
      mesCopies.forEach(window.EtatSNT && EtatSNT.enReprise ? EtatSNT.enReprise(appliquerCopie) : appliquerCopie);
      afficherHistorique(codes, mesCopies);
      /* la garde de fin d'étape réexamine les étapes que ces réponses complètent */
      document.dispatchEvent(new CustomEvent('reponses-rehydratees'));
      suivreCorrections(codes, mesCopies);
    }).catch(function(){ /* pas de base / invité : on n'affiche rien */ });
  }
  /* ---------- « Tes versions et les retours reçus » (10/12/2026) ----------
     Loïc : « il faut absolument pas qu'ils perdent des versions de leur
     travail, après correction, et qu'ils y aient accès ». Sous chaque
     réponse qui a un passé (une version archivée, ou un retour autre que
     celui affiché), un dépliant liste dans l'ordre chaque version envoyée
     et les retours qu'elle a reçus (bdd/schema/059). Ouvert d'office quand
     la réponse est à reprendre : le conseil précédent est alors sous les
     yeux. Texte de l'élève et retours en textContent / échappés. */
  function dateCourte(d){
    if(!d) return '';
    var x = new Date(d); if(isNaN(x)) return '';
    return x.toLocaleDateString('fr-FR', {day:'2-digit', month:'2-digit'});
  }
  function styleHistorique(){
    if(document.getElementById('histo-style')) return;
    var s = document.createElement('style'); s.id = 'histo-style';
    s.textContent =
      '.histo{margin-top:10px;font-size:13.5px;border:1px solid rgba(0,0,0,.14);border-radius:9px;background:rgba(255,255,255,.6)}'
    + '.histo>summary{cursor:pointer;padding:8px 12px;font-weight:600}'
    + '.histo>summary:focus-visible{outline:2px solid currentColor;outline-offset:2px}'
    + '.histo ol{list-style:none;margin:0;padding:0 12px 10px}'
    + '.histo li.hv{border-top:1px dashed rgba(0,0,0,.18);padding:8px 0}'
    + '.histo .hv-t{font-weight:600;font-size:12.5px;opacity:.8}'
    + '.histo .hv-txt{white-space:pre-wrap;margin:6px 0;padding:6px 9px;border-left:3px solid rgba(0,0,0,.2);background:rgba(0,0,0,.03)}'
    + '.histo .hv-r{margin:6px 0 0;padding:6px 9px;border-radius:7px;background:rgba(255,196,0,.13);white-space:pre-wrap}'
    + '.histo .hv-r b{font-size:12.5px}';
    document.head.appendChild(s);
  }
  function afficherHistorique(codes, copies){
    if(!BASE || !BASE.historique) return;
    BASE.historique(codes).then(function(h){
      var actuelles = {};
      (copies || []).forEach(function(r){ actuelles[r.code_activite] = r; });
      codes.forEach(function(code){
        var r = actuelles[code]; if(!r) return;
        var V = h.versions.filter(function(v){ return v.code_activite === code; });
        var R = h.retours.filter(function(x){ return x.code_activite === code; });
        var montre = (r.commentaire_prof || '').trim();
        var autres = R.filter(function(x){ return !(x.version === r.version && x.commentaire.trim() === montre); });
        if(!V.length && !autres.length) return;
        var sel = (window.CSS && CSS.escape) ? CSS.escape(code) : code;
        var champ = document.querySelector('[data-focus-code="' + sel + '"]');
        var vd = champ && champ.querySelector('.verdict'); if(!vd) return;
        styleHistorique();
        var ancien = champ.querySelector('.histo'); if(ancien) ancien.remove();
        var d = document.createElement('details'); d.className = 'histo';
        if(r.statut === 'signale') d.open = true;
        var nv = V.length + 1;
        d.innerHTML = '<summary>🕘 Tes versions et les retours reçus (' + nv + ' version' + (nv > 1 ? 's' : '')
          + ', ' + R.length + ' retour' + (R.length > 1 ? 's' : '') + ')</summary><ol></ol>';
        var ol = d.querySelector('ol');
        var liste = V.map(function(v){ return { n: v.version, texte: v.texte, le: v.envoye_le }; });
        liste.push({ n: r.version, texte: null, le: r.envoye_le, actuelle: true });
        liste.forEach(function(v){
          var li = document.createElement('li'); li.className = 'hv';
          var t = document.createElement('div'); t.className = 'hv-t';
          t.textContent = 'Version ' + v.n + (v.le ? ' · envoyée le ' + dateCourte(v.le) : '')
                        + (v.actuelle ? ' · ta réponse actuelle (ci-dessus)' : '');
          li.appendChild(t);
          if(!v.actuelle){
            var p = document.createElement('div'); p.className = 'hv-txt';
            p.textContent = v.texte || '(vide)'; li.appendChild(p);
          }
          R.filter(function(x){ return x.version === v.n; }).forEach(function(x){
            var q = document.createElement('div'); q.className = 'hv-r';
            var b = document.createElement('b');
            b.textContent = (x.statut === 'corrige' ? '✓ Retour' : '✎ Retour') + (x.donne_le ? ' du ' + dateCourte(x.donne_le) : '') + ' : ';
            q.appendChild(b); q.appendChild(document.createTextNode(x.commentaire));
            li.appendChild(q);
          });
          ol.appendChild(li);
        });
        vd.parentNode.insertBefore(d, vd.nextSibling);
        /* « Pas encore repris. » seul ne dit pas quoi reprendre : on renvoie
           au conseil, qui est dans l'historique juste dessous. */
        if(r.statut === 'signale' && autres.length && !vd.querySelector('.vd-histo')){
          var renvoi = document.createElement('p'); renvoi.className = 'vd-msg vd-histo';
          renvoi.textContent = '👇 Les conseils à reprendre sont dans ton historique, juste en dessous.';
          vd.appendChild(renvoi);
        }
      });
    }).catch(function(){ /* pas d'historique : la page reste telle quelle */ });
  }

  /* Pose une copie à l'écran : écho, pastille, retour du professeur.
     Sorti de rehydraterReponses le 22/09/2026 pour servir aussi au
     suivi en direct ci-dessous — un seul rendu, donc aucune divergence
     entre ce qu'on voit au chargement et ce qui arrive en cours d'heure. */
  function appliquerCopie(r){
    var sel = (window.CSS && CSS.escape) ? CSS.escape(r.code_activite) : r.code_activite;
    var champ = document.querySelector('[data-focus-code="' + sel + '"]');
    if(!champ) return;
    /* restaurer la réponse envoyée + les états, comme validerFocus */
    var texte = r.texte || '';
    memoireReponses[r.code_activite] = texte;
    var echo = champ.querySelector('[data-focus-echo]');
    if(echo){ echo.textContent = texte; echo.style.display = 'block'; }
    var action = champ.querySelector('.gaction'); if(action) action.style.display = 'none';
    champ.dataset.envoi = 'ok';          /* elle vient de la base : elle est bien partie */
    champ.classList.add('rempli');
    var mot = champ.dataset.glossaire || (champ.closest('[data-glossaire]') || {dataset:{}}).dataset.glossaire;
    if(mot) glossaire[mot] = texte;
    /* le retour, seulement s'il est validé */
    /* 'corrige' ferme le bouton « Modifier ma réponse » (CSS .gmodif) :
       une fois le retour du professeur posé, le texte ne bouge plus. */
    champ.classList.toggle('corrige', r.statut === 'corrige');
    if(r.statut === 'corrige'){
      champ.classList.toggle('a-refaire', false);
      var verd = !r.correction_ia ? 'accepté'
               : (r.correction_ia.analyse && r.correction_ia.analyse.verdict) || 'sans objet';
      verdict(champ, classeVerdict(verd), rendreRetour(r));
      majReste(champ);
      if(!questionsRestantes(champ)) markDone(champ);
      /* hachurée tant qu'une autre réponse de l'étape attend sa relecture */
      var sc=stepOf(champ);
      if(sc) sc.classList.toggle('attente-corr', !PERSO && sc.classList.contains('is-done') &&
        Array.prototype.some.call(sc.querySelectorAll('[data-focus][data-focus-code].rempli'), function(f){
          return f!==champ && !f.classList.contains('corrige') && !f.classList.contains('a-refaire')
              && f.dataset.envoi==='ok' && !f.closest('details, .bonus-wrap, .bonus, .plus-loin');
        }));
    } else if(r.statut === 'signale'){
      /* À refaire. La classe 'a-refaire' rouvre le bouton d'envoi :
         sans elle, la règle CSS '.rempli .gaction{display:none}'
         l'emporte sur tout style inline, et l'élève lit « reprends
         ta réponse » sans pouvoir le faire (bug constaté en test
         réel le 01/08/2026 — la boucle était rompue).
         On garde l'écho : il doit relire ce qu'il avait écrit.
         Pas de markDone : l'étape n'est pas acquise. */
      champ.classList.add('a-refaire');
      if(action) action.style.display = '';
      verdict(champ, 'no', rendreRenvoi(r));
    } else {
      /* Copie envoyée, pas encore corrigée. markDone EST
         indispensable ici : à l'envoi, validerFocus() marque
         l'étape faite sans attendre le worker. Si le rechargement
         ne le refaisait pas, rouvrir la page ferait RECULER la
         progression et verrouillerait la séance jusqu'au passage
         du worker — panne constatée le 01/08/2026 après un
         redémarrage du PC, étape 1.5 restée bloquée.
         Règle générale : un rechargement ne doit jamais faire
         perdre une progression déjà acquise. */
      var reste = questionsRestantes(champ);
      verdict(champ, PERSO ? 'ok' : 'wait', (PERSO ? '✅ Réponse enregistrée.'
        : '⏳ Réponse envoyée. Relecture en cours — ton professeur la verra.')+(reste?resteAFaire(reste):''));
      majReste(champ);
      if(!reste){
        markDone(champ);
        var sw=stepOf(champ); if(sw && !PERSO) sw.classList.add('attente-corr');
      }
    }
  }
  if(document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', rehydraterReponses);
  else
    rehydraterReponses();
  annoncerBonus();   /* la réponse arrive du réseau : la modale existe alors */
  annoncerBilan();

  /* ---------- « Ton professeur t'a répondu » (22/09/2026) ----------
     Demandé par Loïc en test réel : quand il valide ou renvoie une réponse
     rédigée, l'élève doit le SAVOIR — pas le découvrir en rechargeant la
     page et en remontant jusqu'à la bonne étape.

     Deux moments, un seul pop-up :
      · à l'ouverture de la page, les retours arrivés depuis la dernière
        visite ;
      · page ouverte, un relevé discret toutes les 60 s (seulement onglet
        visible, jamais pendant que l'élève écrit) : le retour tombe
        pendant l'heure, le pop-up aussi.

     « Déjà annoncé » vit EN BASE (progression, domaine 'cours', clé
     'corrections-vues') : un retour ne s'annonce qu'une fois, sur
     n'importe quel appareil. Jamais de localStorage (§15.3). La
     signature est statut + corrige_le : une copie renvoyée, réécrite puis
     validée s'annonce donc deux fois, et c'est voulu — ce sont deux
     retours.

     Coût : une requête par minute et par élève connecté, onglet visible.
     Un invité ne déclenche rien (pas de session). */
  var CLE_VUES = 'corrections-vues';
  var SUIVI_MS = 60000;
  window.SNTalerteCorrections = true;   /* lu par la carte « Bon retour » */
  function signatureCopie(r){ return (r.statut||'') + '|' + (r.corrige_le||''); }
  function estRetour(r){ return r.statut === 'corrige' || r.statut === 'signale'; }

  function suivreCorrections(codes, lignes){
    if(!BASE || !BASE.session || !BASE.lire) return;
    var connu = {}, vues = null;
    lignes.forEach(function(r){ connu[r.code_activite] = signatureCopie(r); });

    BASE.session().then(function(moi){
      if(!moi) return;
      BASE.lire('cours', CLE_VUES).then(function(v){
        vues = (v && v.vues) || {};
        annoncer(lignes.filter(nouveau));
      });
      setInterval(releve, SUIVI_MS);
      document.addEventListener('visibilitychange', function(){
        if(document.visibilityState === 'visible') releve();
      });
    }).catch(function(){});

    function nouveau(r){ return estRetour(r) && vues && vues[r.code_activite] !== signatureCopie(r); }

    function occupe(){
      var b = document.body.classList;
      return b.contains('focus-on') || b.contains('qcm-on')
          || mb.classList.contains('show') || !!document.querySelector('.hub-modale');
    }

    var enCours = false;
    function releve(){
      if(enCours || vues === null || document.visibilityState !== 'visible') return;
      /* l'élève écrit : on ne touche pas au champ sous ses yeux */
      if(document.body.classList.contains('focus-on')) return;
      enCours = true;
      BASE.mesReponses(codes).then(function(l){
        var changes = (l || []).filter(function(r){
          return connu[r.code_activite] !== signatureCopie(r);
        });
        if(!changes.length) return;
        changes.forEach(function(r){
          connu[r.code_activite] = signatureCopie(r);
          appliquerCopie(r);
          /* la fiche lit ce cache : on le garde au niveau de la page */
          var k = -1;
          mesCopies.forEach(function(x, n){ if(x.code_activite === r.code_activite) k = n; });
          if(k < 0) mesCopies.push(r); else mesCopies[k] = r;
        });
        majPastilleCorr();
        annoncer(changes.filter(nouveau));
      }).catch(function(){}).then(function(){ enCours = false; });
    }

    var enAttente = [];
    function annoncer(liste){
      liste.forEach(function(r){
        if(!enAttente.some(function(x){ return x.code_activite === r.code_activite; })) enAttente.push(r);
      });
      if(!enAttente.length) return;
      /* une fenêtre à la fois : QCM, écriture, « Séance terminée »,
         carte « Bon retour » passent d'abord */
      if(occupe()){ setTimeout(function(){ annoncer([]); }, 3000); return; }
      var a = enAttente; enAttente = [];
      ouvrirAnnonce(a);
      a.forEach(function(r){ vues[r.code_activite] = signatureCopie(r); });
      /* ecrire() fusionne au premier niveau : on renvoie la carte entière */
      BASE.ecrire('cours', CLE_VUES, { vues: vues }).catch(function(){});
    }

    function champDe(r){
      var sel = (window.CSS && CSS.escape) ? CSS.escape(r.code_activite) : r.code_activite;
      return document.querySelector('[data-focus-code="' + sel + '"]');
    }
    function allerA(champ){
      var st = champ.closest('.step');
      if(st) st.classList.remove('replie');
      requestAnimationFrame(function(){ requestAnimationFrame(function(){
        champ.scrollIntoView({behavior:'smooth', block:'start'});
      }); });
      champ.classList.add('surligne');
      setTimeout(function(){ champ.classList.remove('surligne'); }, 2200);
    }

    function ouvrirAnnonce(a){
      var refaire = a.filter(function(r){ return r.statut === 'signale'; }).length;
      var items = a.map(function(r){
        var champ = champDe(r), st = champ && champ.closest('.step');
        var num = st ? /(\d+\.\d+)/.exec((st.querySelector('.step-kicker')||{}).textContent||'') : null;
        var ix  = num ? 'Étape ' + num[1] : '';
        var nom = st ? ((st.querySelector('.step-title')||{}).textContent||'').trim() : r.code_activite;
        var mot = (r.commentaire_prof || '').trim();
        if(mot.length > 220) mot = mot.slice(0, 217) + '…';
        return '<div class="ri"><span>' + echapper((ix ? ix + ' · ' : '') + nom)
             + (mot ? '<br><i style="color:var(--ink-soft)">« ' + echapper(mot) + ' »</i>' : '')
             + '</span><b>' + (r.statut === 'signale' ? '✎ à reprendre' : '✓ validée') + '</b></div>';
      }).join('');
      var texte = refaire
        ? '<p style="margin-top:2px">' + (refaire > 1 ? 'Certaines réponses sont' : 'Une réponse est')
          + ' à reprendre : relis le retour, puis renvoie ta réponse.</p>'
        : '<p style="margin-top:2px">Le retour complet t’attend sous ta réponse.</p>';
      /* on emmène d'abord vers ce qui demande une action */
      var cible = a.filter(function(r){ return r.statut === 'signale'; })[0] || a[0];
      openModal('📬', a.length > 1 ? 'Ton professeur t’a répondu (' + a.length + ')' : 'Ton professeur t’a répondu',
        '<div class="recap">' + items + '</div>' + texte,
        [{label: refaire ? '✎ Aller reprendre' : 'Voir le retour', cls: refaire ? 'reset' : 'dl',
          fn: function(){ var c = champDe(cible); if(c) allerA(c); }},
         {label: 'Plus tard', cls: 'ghost'}]);
    }
  }

  /* ---------- « +0,5 au prochain contrôle » (11/10/2026) ----------
     Un signalement retenu (erreur trouvée, amélioration intéressante)
     rapporte 0,5 point au prochain contrôle. Le professeur l'accorde
     depuis le tableau de bord ; l'élève l'apprend ici, une fois, à
     l'ouverture de n'importe quelle page de cours — pour savoir que
     c'est enregistré. « Déjà vu » vit EN BASE (bdd/schema/026), donc
     une fois pour tous ses appareils, et le professeur voit qu'il l'a lu.
     Même discipline que « Ton professeur t'a répondu » : une fenêtre à
     la fois, jamais par-dessus ce que l'élève est en train de faire. */
  function annoncerBonus(){
    if(!BASE || !BASE.mesBonus) return;
    BASE.mesBonus().then(function(l){
      if(l && l.length) montrer(l);
    }).catch(function(){});

    function occupe(){
      var b = document.body.classList;
      return b.contains('focus-on') || b.contains('qcm-on')
          || mb.classList.contains('show') || !!document.querySelector('.hub-modale');
    }
    function jour(iso){
      var d = new Date(iso);
      return isNaN(d) ? '' : d.toLocaleDateString('fr-FR', { day:'numeric', month:'long' });
    }
    function montrer(l){
      if(occupe() || document.visibilityState !== 'visible'){
        setTimeout(function(){ montrer(l); }, 3000); return;
      }
      /* 15/11/2026 (bdd/schema/045) : la même liste porte aussi les
         RÉPONSES du professeur à un signalement. Une ligne peut avoir
         un +0,5, une réponse, ou les deux. */
      function extrait(x){
        /* la 1re ligne du message est « 👤 nom prénom » : on ne la remontre pas */
        var ex = String(x.extrait || '').replace(/^👤[^\n]*\n?/, '').trim();
        return ex.length > 100 ? ex.slice(0, 97) + '…' : ex;
      }
      var bonus = l.filter(function(x){ return x.bonus_le; });
      var reps  = l.filter(function(x){ return x.reponse; });
      var items = l.map(function(x){
        var ex = extrait(x);
        return '<div class="ri"><span>Ton signalement du ' + echapper(jour(x.cree_le))
             + (x.etape ? ' · ' + echapper(x.etape) : '')
             + (ex ? '<br><i style="color:var(--ink-soft)">« ' + echapper(ex) + ' »</i>' : '')
             + (x.reponse ? '<br><span style="display:block;margin-top:6px;white-space:pre-line">📬 ' + echapper(x.reponse) + '</span>' : '')
             + '</span>' + (x.bonus_le ? '<b>+0,5</b>' : '') + '</div>';
      }).join('');
      var n = bonus.length;
      var titre = n ? '+' + String(n * 0.5).replace('.', ',') + ' au prochain contrôle'
                    : (reps.length > 1 ? 'Ton professeur a répondu à tes signalements' : 'Ton professeur a répondu à ton signalement');
      openModal(n ? '🎁' : '📬', titre,
        '<div class="recap">' + items + '</div>'
        + (n ? '<p style="margin-top:2px">' + (n > 1 ? 'Tes signalements ont été retenus' : 'Ton signalement a été retenu')
             + '. Merci : ton professeur l’a enregistré.</p>' : ''),
        [{label: n ? 'Super !' : 'J’ai lu', cls: 'dl'}]);
      BASE.bonusVus(l.map(function(x){ return x.id; })).catch(function(){});
    }
  }

  /* ---------- « Ton bilan de SNT » (27/12/2026, bdd/schema/069) ----------
     La note rendue par le professeur : ce qui la compose, ce qu'il reste à
     faire. Pages de SNT seulement (le moteur sert aussi l'ES et la PC).
     Marqué lu quand l'élève clique un bouton, pas à l'affichage : fermée
     d'un clic à côté, la fenêtre revient à la page suivante. */
  function annoncerBilan(){
    if(!BASE || !BASE.mesBilans || !/2nde-snt-/.test(location.pathname)) return;
    BASE.mesBilans().then(function(l){ if(l && l.length) montrer(l[0]); }).catch(function(){});

    function montrer(b){
      var k = document.body.classList;
      if(k.contains('focus-on') || k.contains('qcm-on') || mb.classList.contains('show')
         || document.querySelector('.hub-modale') || document.visibilityState !== 'visible'){
        setTimeout(function(){ montrer(b); }, 3000); return;
      }
      var c = b.contenu || {};
      function ligne(titre, detail, note){
        return '<div class="ri"><span><strong>' + titre + '</strong><br><span style="color:var(--ink-soft)">'
             + echapper(detail || '') + '</span></span><b style="white-space:nowrap;color:var(--ink)">' + echapper(note) + ' / 5</b></div>';
      }
      var faire = (c.a_faire || []).map(function(t){ return '<li>' + echapper(t) + '</li>'; }).join('');
      var lu = function(){ BASE.bilanVu(b.id).catch(function(){}); };
      var actions = [{label:'Je suis d’accord', cls:'dl', fn:lu},
                     {label:'Je veux revenir sur un point', cls:'ghost', close:false, fn:function(){ revenir(b); }}];
      var url = (c.lien && c.lien.page) || '';
      if(/^2nde-snt-[a-z0-9-]+\.html(#s\d)?$/.test(url)) actions.push({label:c.lien.texte || 'Y aller', cls:'ghost', fn:function(){
        var va = function(){ location.href = url; };
        BASE.bilanVu(b.id).then(va, va);
      }});
      /* un bilan long dépasse un écran de téléphone : la fenêtre défile */
      var boite = mb.querySelector('.modal'); boite.style.maxHeight = 'calc(100vh - 40px)'; boite.style.overflowY = 'auto';
      openModal('📊', 'Ton bilan de SNT',
        '<div style="font-family:\'Space Grotesk\';font-size:42px;font-weight:700;line-height:1;color:var(--ink);margin:4px 0 14px">'
        + echapper(c.note) + '<small style="font-size:20px;color:var(--ink-soft)"> / 10</small></div>'
        + '<div class="recap">' + ligne('Ton travail en ligne', c.detail_ligne, c.ligne)
        + ligne('Tes fiches sur OneDrive', c.detail_fiches, c.onedrive) + '</div>'
        + (faire ? '<div style="text-align:left;margin:0 0 14px;font-size:14px;line-height:1.5"><strong>Ce qu’il te reste à faire'
             + (c.avant ? ' avant le ' + echapper(c.avant) : '') + '</strong><ul style="margin:4px 0 0;padding-left:20px">' + faire + '</ul></div>' : '')
        + (c.conseil ? '<p>' + echapper(c.conseil) + '</p>' : '')
        + '<p><strong>Vérifie que tout correspond à ton travail.</strong> Si tu n’es pas d’accord, ou si tu veux revenir sur un point, dis-le-moi.</p>',
        actions);
    }

    /* « Je veux revenir sur un point » : le message part avec les
       signalements (onglet Signalements du professeur), reconnaissable à son
       premier mot. Le bilan n'est marqué lu qu'une fois le message parti. */
    function revenir(b){
      openModal('✋', 'Sur quoi veux-tu revenir ?',
        '<label for="bilan-msg" style="display:block;text-align:left;margin-bottom:6px">Dis-moi ce qui ne correspond pas, ou ce que tu veux revoir avec moi.</label>'
        + '<textarea id="bilan-msg" maxlength="900" rows="5" style="width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:10px;border:1px solid var(--ink-soft);border-radius:8px" placeholder="Par exemple : j’ai déposé une fiche qui n’est pas comptée. Laquelle ?"></textarea>'
        + '<p id="bilan-etat" aria-live="polite" style="min-height:1.4em"></p>',
        [{label:'Envoyer à mon professeur', cls:'dl', close:false, fn:envoyer},
         {label:'Retour à mon bilan', cls:'ghost', close:false, fn:function(){ mb.classList.remove('show'); montrer(b); }}]);
      var ta = mb.querySelector('#bilan-msg'), etat = mb.querySelector('#bilan-etat'), enCours = false;
      ta.focus();
      function envoyer(){
        var m = ta.value.trim();
        if(enCours) return;
        if(m.length < 3){ etat.textContent = 'Écris au moins quelques mots.'; ta.focus(); return; }
        enCours = true; etat.textContent = 'Envoi…';
        BASE.signaler({ cle: document.body.getAttribute('data-sequence') || '',
          page: (location.pathname.split('/').pop() || '').replace(/\.html$/, ''),
          etape: 'Bilan de SNT', message: '📊 Bilan de SNT : ' + m
        }).then(function(){
          BASE.bilanVu(b.id).catch(function(){});
          openModal('✅', 'C’est envoyé', '<p>Ton professeur a reçu ton message. Il reviendra vers toi.</p>', [{label:'Fermer', cls:'dl'}]);
        }).catch(function(err){
          enCours = false;
          etat.textContent = /PLAFOND/.test(String(err && err.message))
            ? 'Tu as déjà envoyé beaucoup de messages aujourd’hui : parles-en directement à ton professeur.'
            : 'L’envoi n’a pas marché. Réessaie, ou dis-le à ton professeur.';
        });
      }
    }
  }

  /* ---------- §7.5 glossaire évolutif ---------- */
  var glossaire = {};
  var MOTS_GLOSSAIRE = ['Internet','protocole','routeur','switch','modem','ADSL'];
  function rendreGlossaire(){
    var hote=document.querySelector('[data-glossaire-final]'); if(!hote) return;
    hote.innerHTML = MOTS_GLOSSAIRE.map(function(m){
      var d=glossaire[m];
      return '<div class="gligne'+(d?'':' vide')+'"><span class="gmot">'+m+'</span><span class="gdef">'+
             (d?echapper(d):'à compléter — remonte dans la séquence')+'</span></div>';
    }).join('');
  }
  rendreGlossaire();
  var _valider=validerFocus;
  validerFocus=function(champ,texte){ _valider(champ,texte); rendreGlossaire(); };

  /* ---------- §7.1 notes du poste d'écoute ---------- */
  document.querySelectorAll('[data-notes]').forEach(function(ta){
    var cle=ta.getAttribute('data-notes'); var t=null;
    ta.addEventListener('input',function(){
      clearTimeout(t);
      t=setTimeout(function(){
        if(BASE) BASE.ecrire('cours','notes-'+cle,{texte:ta.value});
      },1200);   /* on n'écrit pas à chaque frappe */
    });
    if(BASE) BASE.lire('cours','notes-'+cle).then(function(v){ if(v && v.texte && !ta.value) ta.value=v.texte; });
  });

  /* ============================================================
     PERSO — la réponse personnelle, partagée et non notée
     ------------------------------------------------------------
     Jusqu'au 20/08/2026 ce bouton mentait : il passait le textarea
     en lecture seule, affichait « ✅ Merci — ta réponse nourrit la
     discussion de classe », et n'écrivait RIEN. Ni en base, ni dans
     l'état. Un élève qui rechargeait la page avait perdu son
     enquête auprès de ses grands-parents — un devoir fait à la
     maison, effacé sans un mot.

     Désormais, un bloc `.perso` qui porte `data-perso-code` part en
     base par `Progression.partager()` : même table que les copies,
     statut 'partage'. Le professeur les lit dans la fiche de
     l'élève et en tire une sélection pour la discussion de classe ;
     elles n'entrent ni dans sa file de correction, ni sous l'IA
     (bdd/schema/014-reponses-personnelles.sql).

     ⚠ Le bouton reste le déclencheur, à dessein (décision de Loïc
     du 20/08) : c'est l'acte volontaire qui filtre — on n'enregistre
     pas au fil de la frappe tout ce qu'un élève essaie d'écrire.

     Un bloc `.perso` SANS `data-perso-code` garde l'ancien
     comportement local : c'est le cas des sept séquences qui ne
     sont pas encore passées sur ce mécanisme.
     ============================================================ */

  /* Une étape « purement perso » n'a aucun autre bloc de réponse :
     c'est elle, et elle seule, que le partage peut marquer faite.
     Le perso fondu dans une étape qui porte aussi un QCM ou des
     trous (t1 étape 2.3) ne doit RIEN valider : ses propres moteurs
     s'en chargent, et valider ici la déclarerait finie trop tôt.
     On ne compte pas ce qui vit dans un « pour aller plus loin » :
     le bonus est hors 100 %. */
  function etapePurementPerso(step){
    if(!step) return false;
    var autres = step.querySelectorAll('[data-focus],.qcmbox,.cloze,[data-tri],.label-selects');
    for(var i=0;i<autres.length;i++){
      if(!autres[i].closest('.bonus-wrap')) return false;
    }
    return true;
  }

  /* Toutes les zones perso de l'étape sont-elles remplies ? Une
     étape peut en porter deux (rare, mais rien ne l'interdit). */
  function persoTouteRemplie(step){
    var zones = step.querySelectorAll('.perso textarea');
    for(var i=0;i<zones.length;i++){
      if(zones[i].closest('.bonus-wrap')) continue;
      if(!zones[i].value.trim()) return false;
    }
    return true;
  }

  function persoValide(box){
    var step = stepOf(box);
    if(!step || box.closest('.bonus-wrap')) return;
    if(!etapePurementPerso(step) || !persoTouteRemplie(step)) return;
    markDone(box);
  }

  /* Le partage a eu lieu — enregistré, gardé localement, ou tenté et
     tombé sur une panne : dans les trois cas l'élève a FAIT le geste.
     C'est ce marqueur, et non le contenu du textarea, qui ouvre une
     porte d'intuition (voir bqMaj). On n'enferme pas un élève derrière
     une porte à cause d'un réseau indisponible. */
  function marquerPartage(box){
    if(!box || box.dataset.partage==='1') return;
    box.dataset.partage='1';
    /* bqMaj() vit dans un AUTRE module de ce fichier : on ne l'appelle
       pas, on lui fait signe. initBilan écoute cet événement au même
       titre que 'input' et 'etape-validee'. */
    document.dispatchEvent(new CustomEvent('partage-fait'));
  }

  document.querySelectorAll('[data-share]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var box=btn.closest('.perso');
      var ta=box.querySelector('textarea');
      var note=box.querySelector('[data-share-note]');
      var texte=ta.value.trim();
      if(texte.length<2){note.textContent='Écris un mot avant de partager 🙂';return;}

      var code = box.dataset.persoCode;

      /* Sans base, ou sans code : l'ancien comportement, mais dit
         honnêtement. On ne laisse pas croire que c'est enregistré. */
      if(!BASE || !code){
        ta.readOnly=true; btn.disabled=true;
        note.textContent = document.body.getAttribute('data-fiche')==='non' ? '✅ Gardé pour cette séance.'
          : '✅ Gardé pour cette séance — pense à télécharger ta fiche en fin d\'heure.';
        persoValide(box); marquerPartage(box);
        return;
      }

      btn.disabled=true;
      note.textContent='⏳ Envoi…';
      BASE.partager(code, texte).then(function(){
        ta.readOnly=true;
        note.textContent='✅ Merci — ta réponse nourrit la discussion de classe.';
        delete box.dataset.envoi;
        persoValide(box); marquerPartage(box); cadreSigne();
      }).catch(function(e){
        /* Deux échecs très différents, et les confondre serait une
           faute d'accueil. L'invité SANS COMPTE n'a rien raté : le
           bandeau de la page le lui dit déjà, on ne l'alarme pas une
           seconde fois. La panne, elle, mérite d'être dite — et on
           rend la main plutôt que de verrouiller un texte qui n'est
           allé nulle part. */
        var invite = /PAS_INSCRIT/.test(String(e && e.message || e));
        if(invite){
          ta.readOnly=true;
          note.textContent = document.body.getAttribute('data-fiche')==='non' ? '✅ Gardé pour cette séance.'
            : '✅ Gardé pour cette séance — pense à télécharger ta fiche en fin d\'heure.';
        }else{
          btn.disabled=false;
          box.dataset.envoi='echec';
          note.textContent = document.body.getAttribute('data-fiche')==='non' ? '⚠️ Enregistrement indisponible. Ton texte est toujours là : réessaie.'
            : '⚠️ Enregistrement indisponible. Ton texte est toujours là : réessaie, ou télécharge ta fiche en fin d\'heure.';
        }
        persoValide(box); marquerPartage(box);
      });
    });
  });

  /* ---------- « Pas concerné » (30/12/2026) ----------
     Loïc : « le partage avec la classe doit rester pas obligatoire. Au moins
     un bouton pas concerné ». Une question sur soi ou sur sa famille n'a pas
     toujours de réponse : le bouton la passe, et le « à retenir » peut
     s'ouvrir. Rien n'est envoyé ; on garde seulement la trace du passage.
     Sauf dans une porte (la question EST l'ouverture de l'étape) et dans les
     « pour aller plus loin », qui ne bloquent rien. Pages à cadres seulement. */
  function clePasse(box){
    var k=window.EtatSNT && EtatSNT.actif() && EtatSNT.cle(stepOf(box));
    return k ? k+'/passe-'+box.dataset.persoCode : null;
  }
  function passer(box, oui, garde){
    var ta=box.querySelector('textarea'), share=box.querySelector('[data-share]'), b=box.querySelector('[data-passe]'), k=clePasse(box);
    if(oui && (box.dataset.partage==='1' || ta.readOnly)) return;
    if(oui) box.dataset.passe='1'; else { delete box.dataset.passe; delete box.dataset.partage; }
    ta.readOnly=oui; share.hidden=oui; ta.hidden=oui;
    b.textContent=oui?'✏️ Finalement, je réponds':'Pas concerné';
    box.querySelector('[data-share-note]').textContent=oui?'Question passée. Rien n’est envoyé.':'';
    if(garde && k) EtatSNT.noterChamps(k,[oui?'1':'-']);
    if(oui) marquerPartage(box); else { document.dispatchEvent(new CustomEvent('partage-fait')); ta.focus(); }
  }
  if(document.body.hasAttribute('data-cadres')) document.querySelectorAll('.perso[data-perso-code]').forEach(function(box){
    var share=box.querySelector('[data-share]');
    if(!share || box.closest('[data-porte],details,.bonus-wrap,.bonus,.plus-loin')) return;
    var b=document.createElement('button'); b.type='button'; b.className='btn ghost passe'; b.setAttribute('data-passe',''); b.textContent='Pas concerné';
    b.addEventListener('click',function(){ passer(box, box.dataset.passe!=='1', true); });
    share.addEventListener('click',function(){ setTimeout(function(){ if(share.disabled) b.hidden=true; },0); });
    share.insertAdjacentElement('afterend', b);
  });
  function relirePasse(){
    if(!window.EtatSNT || !EtatSNT.actif()) return;
    var champs=EtatSNT.champs();
    document.querySelectorAll('.perso [data-passe]').forEach(function(b){
      var box=b.closest('.perso'), tr=champs[clePasse(box)];
      if(tr && tr[0]==='1' && box.dataset.passe!=='1') passer(box, true, false);
    });
  }
  document.addEventListener('etat-restaure', relirePasse);
  document.addEventListener('etat-recharge', relirePasse);

  /* Retour de l'élève : on lui rend ce qu'il avait partagé.
     Même canal que les copies (`mesReponses` ne filtre pas le
     statut), même règle qu'elles : un rechargement ne doit jamais
     faire reculer une progression déjà acquise. */
  function rehydraterPerso(){
    if(!BASE || !BASE.mesReponses) return;
    var boites = {}, codes = [];
    document.querySelectorAll('.perso[data-perso-code]').forEach(function(b){
      var c=b.dataset.persoCode;
      if(!c) return;
      boites[c]=b;
      if(codes.indexOf(c)<0) codes.push(c);
    });
    if(!codes.length) return;
    BASE.mesReponses(codes).then(function(lignes){
      (lignes||[]).forEach(function(r){
        var box=boites[r.code_activite]; if(!box) return;
        var ta=box.querySelector('textarea');
        var note=box.querySelector('[data-share-note]');
        var btn=box.querySelector('[data-share]');
        var passe=box.querySelector('[data-passe]'); if(passe) passe.hidden=true;
        if(ta){ ta.value=r.texte||''; ta.readOnly=true; ta.hidden=false; }
        if(btn){ btn.disabled=true; btn.hidden=false; }
        if(note) note.textContent='✅ Partagé — ta réponse nourrit la discussion de classe.';
        persoValide(box); marquerPartage(box);
      });
    }).catch(function(){ /* invité, hors ligne : rien à rendre */ });
  }
  rehydraterPerso();

  /* ---------- replier une étape en cliquant sur son titre ----------
     La classe .replie existait dans le CSS mais rien ne l'activait :
     on pouvait ouvrir une étape, jamais la refermer (signalé en test
     réel le 01/08/2026). On ne replie JAMAIS l'étape courante non
     terminée : refermer ce sur quoi on travaille n'a pas de sens et
     donnerait l'impression d'un bug. */
  /* Toutes les étapes n'ont pas de .step-title : les encadrés
     spéciaux (.france-box « Fierté française », bonus) portent leur
     titre dans .fl ou h4. Ne viser que .step-title laissait ces
     étapes impossibles à replier — signalé sur l'étape 1.5 le
     01/08/2026. On prend le premier titre disponible, quel que soit
     le gabarit de la carte. */
  document.querySelectorAll('.step').forEach(function(st){
    var t = st.querySelector('.step-title')
         || st.querySelector('.france-box > .fl')
         || st.querySelector('.bonus-head')
         || st.querySelector('.france-box > h4');
    if(!t || t.dataset.replieCable) return;
    t.dataset.replieCable='1';
    t.classList.add('titre-repliable');
    monterRepli(t);
  });
  function monterRepli(t){
    t.setAttribute('role','button');
    t.setAttribute('tabindex','0');
    var basculer=function(){
      var st=t.closest('.step');
      if(!st) return;
      if(!st.classList.contains('replie') && !st.classList.contains('is-done')
         && !st.classList.contains('is-wait')) return;
      st.classList.toggle('replie');
      st.dataset.replieManuel='1';
      t.setAttribute('aria-expanded', st.classList.contains('replie') ? 'false' : 'true');
    };
    t.addEventListener('click',basculer);
    t.addEventListener('keydown',function(e){
      if(e.key==='Enter'||e.key===' '){ e.preventDefault(); basculer(); }
    });
  }

  /* ---------- Aller aux corrections ----------
     Placée ICI, dans le même IIFE que la pastille : définie plus bas
     au niveau global, elle était invisible depuis ce module — les
     portées ne communiquent pas et la remontée de déclaration ne
     traverse pas un IIFE. La pastille ne se créait donc jamais
     (ReferenceError silencieux, diagnostiqué au test le 01/08/2026).
   Parcourt les champs qui portent un retour du professeur, dans
   l'ordre de la page. Sert à la carte de reprise ET au bouton
   permanent : une seule façon de naviguer vers un retour, donc un
   seul comportement à comprendre. */
  var _corrIndex=0;
  function champsCorriges(){
    /* querySelectorAll direct, pas le raccourci $$ : celui-ci est
       assigné à une var plus bas dans le fichier, donc encore
       indéfini quand la pastille se construit. Diagnostiqué au test
       le 01/08/2026 — la pastille n'apparaissait jamais. */
    /* Un retour, c'est une copie CORRIGÉE ou RENVOYÉE par le professeur
       (classes posées par appliquerCopie) — pas n'importe quel message
       vert : « ✅ Réponse enregistrée » se comptait comme un retour
       (03/10/2026, « 3 retours » affichés en ES sans aucune correction).
       En ES (réponses personnelles), il n'y a jamais de retour en ligne. */
    if(PERSO) return [];
    return Array.prototype.slice.call(
      document.querySelectorAll('[data-focus-code]')).filter(function(c){
      var v=c.querySelector('.verdict');
      return v && v.classList.contains('show')
               && (c.classList.contains('corrige') || c.classList.contains('a-refaire'));
    });
  }
  /* Ce sur quoi la pastille NAVIGUE — pas la même chose que ce
     qu'elle compte. Dès qu'une copie est à reprendre, le parcours ne
     porte QUE sur celles-là : sinon la pastille annonçait « 2 à
     reprendre » puis emmenait sur une étape validée au 3ᵉ clic
     (signalé en test réel le 01/08/2026). Ce qui est à reprendre
     demande une action ; un retour déjà validé, non. */
  function champsANaviguer(){
    var tous=champsCorriges();
    var refaire=tous.filter(function(c){ return c.classList.contains('a-refaire'); });
    return refaire.length ? refaire : tous;
  }
  function allerCorrection(i){
    var l=champsANaviguer();
  if(!l.length) return;
  _corrIndex = (typeof i==='number') ? i : (_corrIndex % l.length);
  var cible=l[_corrIndex];
  _corrIndex=(_corrIndex+1)%l.length;
  var st=cible.closest('.step');
  if(st) st.classList.remove('replie');
  /* même temporisation que defilerVers (défini plus bas, hors de ce
     module) : on vient de déplier l'étape, la page n'a pas encore été
     recalculée. Sans cette attente, on arrive trop bas. */
  if(window.requestAnimationFrame){
    requestAnimationFrame(function(){
      requestAnimationFrame(function(){
        cible.scrollIntoView({behavior:'smooth',block:'start'});
      });
    });
  } else cible.scrollIntoView({behavior:'smooth',block:'start'});
  cible.classList.add('surligne');
  setTimeout(function(){ cible.classList.remove('surligne'); },2200);
}
  /* ---------- pastille de corrections, permanente ----------
     Demandée le 01/08/2026 : pouvoir sauter à ses retours à tout
     moment, sans les chercher dans une page de 26 étapes. Elle
     n'apparaît que s'il y a quelque chose à voir, se recompte à
     chaque validation, et alerte en rouge s'il reste une copie à
     reprendre — c'est le cas où l'élève DOIT agir. */
  var pastille=null;
  function majPastilleCorr(){
    var l=champsCorriges();
    var aRefaire=l.filter(function(c){
      return c.classList.contains('a-refaire'); }).length;
    if(!l.length){ if(pastille) pastille.hidden=true; return; }
    if(!pastille){
      pastille=document.createElement('button');
      pastille.type='button';
      pastille.id='corr-pastille';
      pastille.addEventListener('click',function(){
        var l=champsANaviguer();
        /* une seule entrée : y aller directement, un menu d'un seul
           élément serait une politesse inutile. */
        if(l.length<2){ allerCorrection(0); return; }
        majListeCorr();
        liste.hidden=!liste.hidden;
      });
      document.body.appendChild(pastille);
    }
    pastille.hidden=false;
    pastille.classList.toggle('urgent', aRefaire>0);
    pastille.innerHTML='<span aria-hidden="true">'+(aRefaire?'✏️':'💬')+'</span> '+
      (aRefaire ? aRefaire+' à reprendre' : l.length+' retour'+(l.length>1?'s':''));
    pastille.setAttribute('aria-label',
      aRefaire ? aRefaire+' réponse(s) à reprendre' : l.length+' retour(s) du professeur');
    majListeCorr();
  }
  /* Liste dépliable : savoir OÙ aller, pas seulement y aller.
     Sur une séquence de cinq séances, « 2 à reprendre » ne dit pas
     s'il faut remonter en séance 1 ou descendre en séance 4 — et
     cliquer à l'aveugle pour le découvrir est désagréable.
     Demandé le 01/08/2026. */
  var liste=null;
  function majListeCorr(){
    var l=champsANaviguer();
    if(!liste){
      liste=document.createElement('div');
      liste.id='corr-liste'; liste.hidden=true;
      document.body.appendChild(liste);
      document.addEventListener('click',function(e){
        if(liste.hidden) return;
        if(!liste.contains(e.target) && e.target!==pastille) liste.hidden=true;
      });
      document.addEventListener('keydown',function(e){
        if(e.key==='Escape') liste.hidden=true;
      });
    }
    liste.innerHTML='';
    l.forEach(function(c,n){
      var st=c.closest('.step'), sec=c.closest('.seance');
      var num=sec?(sec.querySelector('.s-num')||{}).textContent:'';
      var ix=st?(st.querySelector('.step-kicker')||{}).textContent:'';
      var nom=st?(st.querySelector('.step-title')||{}).textContent:'';
      var refaire=c.classList.contains('a-refaire');
      var b=document.createElement('button');
      b.type='button'; b.className='cl-item'+(refaire?' cl-refaire':'');
      var e1=document.createElement('span'); e1.className='cl-ou';
      e1.textContent=((num||'').trim()+' · '+(ix||'').replace(/\s+/g,' ').trim()).replace(/^ ·\s*/,'');
      var e2=document.createElement('span'); e2.className='cl-nom';
      e2.textContent=(nom||'').trim();
      var e3=document.createElement('span'); e3.className='cl-etat';
      e3.textContent=refaire?'à reprendre':'corrigé';
      b.appendChild(e1); b.appendChild(e2); b.appendChild(e3);
      b.addEventListener('click',function(){ liste.hidden=true; allerCorrection(n); });
      liste.appendChild(b);
    });
  }

  /* seul point d'entrée depuis l'extérieur du module : la carte de
     reprise, définie plus bas au niveau global, en a besoin. */
  window.SNTallerCorrection = allerCorrection;
  document.addEventListener('etape-validee',function(){ setTimeout(majPastilleCorr,60); });
  setTimeout(majPastilleCorr,1200);   /* après la ré-hydratation */

  /* ---------- bonus dépliables ----------
     Le CSS ouvrait le bloc jusqu'à un plafond de 1600 px. Mesuré le 24/08 :
     à 768 px de large — un iPad en portrait — le « pour aller plus loin » de
     la séance 2 de t0 fait 1747 px, et le bas était donc coupé net, la vidéo
     de fin avec. On mesure désormais la hauteur réelle pour l'animation, puis
     on libère le plafond une fois l'animation finie : le bloc suit ensuite si
     son contenu grandit (une image qui finit de charger, une vidéo qui
     remplace son affiche).
     Second défaut, signalé en test : sur un bloc situé en bas d'écran, tout
     se déplie SOUS le bord de la fenêtre — rien ne bouge à l'écran et le clic
     paraît sans effet. On ramène donc le bloc dans la vue. */
  document.querySelectorAll('[data-bonus-toggle]').forEach(function(h){
    var w=h.closest('[data-bonus]'); if(!w) return;
    var corps=w.querySelector('.bonus-body'); if(!corps) return;
    h.addEventListener('click',function(){
      if(w.classList.contains('open')){
        /* fermeture : repartir d'une hauteur chiffrée, sinon la transition
           depuis 'none' ne joue pas du tout */
        corps.style.maxHeight=corps.scrollHeight+'px';
        void corps.offsetHeight;
        w.classList.remove('open');
        corps.style.maxHeight='';
        return;
      }
      w.classList.add('open');
      corps.style.maxHeight=corps.scrollHeight+'px';
      var libere=function(){ corps.style.maxHeight='none'; corps.removeEventListener('transitionend',libere); };
      corps.addEventListener('transitionend',libere);
      setTimeout(libere,600);            /* filet : transitionend peut ne pas venir */
      setTimeout(function(){
        var r=w.getBoundingClientRect();
        if(r.bottom>window.innerHeight || r.top<0){
          var doux=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          w.scrollIntoView({behavior:doux?'smooth':'auto',block:'nearest'});
        }
      },360);
    });
  });

  /* ---------- manip « piège à clic » (séquence Web, étape clickbait) ----------
     100 % local : le bouton ne fait que colorer la page trois secondes. Rien
     n'est installé, rien n'est envoyé, rien n'est collecté — c'est le propos
     même de l'expérience. La prise de conscience vaut validation de l'étape.
     Aucun effet sur les séquences qui n'ont pas ces attributs. */
  document.querySelectorAll('[data-trap]').forEach(function(btn){
    btn.addEventListener('click',function(){
      document.body.classList.add('pwned');
      setTimeout(function(){document.body.classList.remove('pwned');},reduce?0:3600);
      var rev=btn.parentElement.querySelector('[data-trap-reveal]');
      if(rev) rev.classList.add('show');
      btn.disabled=true; btn.style.opacity=.5; btn.style.animation='none';
      markDone(btn);
    });
  });

  /* ---------- modal réutilisable ---------- */
  var mb=document.createElement('div'); mb.className='modal-back';
  mb.innerHTML='<div class="modal" role="dialog" aria-modal="true"><div class="m-ico"></div><h3></h3><div class="m-body"></div><div class="m-actions"></div></div>';
  document.body.appendChild(mb);
  function closeModal(){mb.classList.remove('show');}
  mb.addEventListener('click',function(e){if(e.target===mb)closeModal();});
  function openModal(ico,title,bodyHTML,actions){
    mb.querySelector('.m-ico').textContent=ico;
    mb.querySelector('.modal h3').textContent=title;
    mb.querySelector('.m-body').innerHTML=bodyHTML;
    var a=mb.querySelector('.m-actions'); a.innerHTML='';
    actions.forEach(function(act){
      var b=document.createElement('button'); b.className='btn '+(act.cls||''); b.textContent=act.label;
      b.addEventListener('click',function(){ if(act.fn)act.fn(); if(act.close!==false)closeModal(); });
      a.appendChild(b);
    });
    mb.classList.add('show');
  }

  /* ---------- fiche de séance ----------
     Refonte du 21/07/2026 (audit Loïc) :
       · plus de « validé / à faire » : la fiche est un document de travail,
         pas un bulletin ;
       · elle emporte L'ESSENTIEL DU COURS (objectifs, à retenir, repères de
         dates, frise corrigée, vocabulaire) et pas seulement les réponses ;
       · elle sort en vrai PDF, fabriqué par la page (voir « LA FICHE EN
         VRAI PDF », 04/10/2026) ; la version à l'écran, imprimable, reste
         en secours (ouvrirFicheEcran). */
  function seanceTitle(sec){var h=sec.querySelector('.seance-head h2');return h?h.textContent.replace(/\s+/g,' ').trim():'Séance';}
  function echapper(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  /* le contenu de cours d'une étape : objectif, « à retenir », repères */
  function collectEtapes(sec){
    var rows=[];
    sec.querySelectorAll('[data-step]').forEach(function(step){
      var t=step.querySelector('.step-title');
      if(!t) return;
      if(step.querySelector('.bonus-wrap')) return;      /* « pour aller plus loin » : hors fiche */
      var obj=step.querySelector('.objective span:last-child');
      var retenirs=[];
      step.querySelectorAll('.retain').forEach(function(r){
        var c=r.cloneNode(true);
        c.querySelectorAll('.niv,.a-noter,.bulle').forEach(function(x){x.remove();});
        c.querySelectorAll('.plustard').forEach(function(b){ b.replaceWith(document.createTextNode('')); });
        retenirs.push(c.innerHTML.trim());
      });
      var ans=[];
      step.querySelectorAll('[data-focus-echo]').forEach(function(e){ if(e.textContent.trim()) ans.push(e.textContent.trim()); });
      step.querySelectorAll('.perso textarea').forEach(function(ta){ if(ta.value.trim()) ans.push(ta.value.trim()); });
      step.querySelectorAll('.cloze input,.label-selects select').forEach(function(x){ if(x.value&&x.value.trim()) ans.push(x.value.trim()); });
      rows.push({title:t.textContent.trim(), objectif:obj?obj.textContent.replace(/\s+/g,' ').trim():'',
                 retenirs:retenirs, answer:ans.join(' · ')});
    });
    return rows;
  }

  /* Un clone garde le texte tapé dans un <input>, PAS le choix fait dans un
     <select> : la sélection posée en script ne vit que dans la page. Signalé
     par une élève de terminale le 08/10/2026 — le tableau « ce qui entraîne le
     rotor », validé dans l'activité, sortait vide sur la fiche. On recopie
     donc les choix, menu par menu, avant que ficheFiger() ne les lise. */
  function clonerAvecSaisie(el){
    var c = el.cloneNode(true);
    var o = el.querySelectorAll('select'), k = c.querySelectorAll('select');
    for(var i=0; i<o.length && i<k.length; i++) k[i].value = o[i].value;
    /* même chose pour un <textarea> : son clone repart du texte d'origine */
    o = el.querySelectorAll('textarea'); k = c.querySelectorAll('textarea');
    for(i=0; i<o.length && i<k.length; i++) k[i].value = o[i].value;
    return c;
  }

  /* les tableaux de repères et la frise corrigée, recopiés tels quels */
  function collectReperes(sec){
    var out=[];
    sec.querySelectorAll('table.doc-table,table.ac-releve').forEach(function(t){
      /* la correction d'un tri, un tableau de bonus : pas sur la fiche.
         🔴 .reveal et non [data-reveal] : le moteur pose data-reveal="1" sur la
         SECTION elle-même, et ce filtre écartait tous les tableaux (13/09/2026) */
      if(t.closest('.tri-suite,.reveal,.bonus-wrap')) return;
      var etape=t.closest('[data-step]');
      var ti=etape?etape.querySelector('.step-title'):null;
      var c=clonerAvecSaisie(t);
      c.querySelectorAll('.plustard').forEach(function(b){ b.remove(); });
      /* depuis le 23/08/2026 un doc-table peut porter de VRAIS champs (le
         tableau des combinaisons de m1 1.4). On y fige la saisie de l'élève :
         une fiche de révision ne contient pas de formulaire. */
      ficheFiger(c);
      out.push({titre:ti?ti.textContent.trim():'Repères', html:c.outerHTML, el:t});
    });
    sec.querySelectorAll('.frise').forEach(function(fr){
      out.push({titre:'La frise de l\'histoire d\'Internet', html:fr.outerHTML});
    });
    return out;
  }

  /* Les figures des étapes à valider (24/08/2026). L'évaluation de ces
     séquences demande de RECONNAÎTRE des objets ; une fiche uniquement
     textuelle n'y prépare pas. On ne prend que les étapes notées : les
     blocs « pour aller plus loin » restent hors de la fiche, comme
     partout ailleurs. Les surcouches d'annotation SVG sont décoratives
     (l'information est dans la légende) : elles ne suivent pas.
     Les src sont absolutisés — la fiche s'ouvre dans un about:blank, où
     un chemin relatif ne pointe sur rien. */
  function collectFigures(sec){
    var out=[];
    sec.querySelectorAll('[data-step][data-gate] figure.ill').forEach(function(f){
      if(f.closest('.bonus-wrap')) return;   /* les blocs « plus loin » n'ont pas de data-gate */
      var img=f.querySelector('img'); if(!img) return;
      var c=f.cloneNode(true);
      c.querySelectorAll('.loupe,svg.annot,.annot-txt').forEach(function(x){ x.remove(); });
      c.querySelectorAll('img').forEach(function(i){
        try{ i.setAttribute('src', new URL(i.getAttribute('src'), location.href).href); }catch(e){}
        i.removeAttribute('loading');
      });
      out.push(c.outerHTML);
    });
    return out;
  }

  /* Les fiches d'élément du défi débranché : photo, nom, ce qu'il fait.
     Elles entrent dans la fiche de séance — c'est aujourd'hui le seul chemin
     par lequel ce travail sort de la page (la remontée vers le tableau de
     bord reste à écrire). On ne retient que les fiches réellement remplies. */
  function collectElements(sec){
    var out=[];
    sec.querySelectorAll('[data-elem]').forEach(function(f){
      var img=f.querySelector('img');
      var t=f.querySelector('[data-elem-titre]'), d=f.querySelector('[data-elem-desc]');
      var nom=t?t.value.trim():'', dit=d?d.value.trim():'';
      if(!img && !nom) return;
      out.push({
        n   : (f.querySelector('.elem-n')||{}).textContent||'',
        nom : nom || '(sans nom)',
        desc: dit,
        src : img?ficheImageReduite(img, 700):''
      });
    });
    return out;
  }

  /* le vocabulaire rencontré dans la séance (dictionnaire du poste d'écoute) */
  function collectVocabulaire(sec){
    var out=[];
    sec.querySelectorAll('.poste-dico dl').forEach(function(dl){
      var mot=null;
      Array.prototype.slice.call(dl.children).forEach(function(el){
        if(el.tagName==='DT'){ mot=el.textContent.trim(); return; }
        if(el.tagName==='DD' && mot){
          /* une bulle ne s'imprime pas : le bouton rend son mot, sans sa bulle
             (13/09/2026 — la bulle « TCP / UDP » de t1 S5 sortait brute) */
          var c=el.cloneNode(true);
          c.querySelectorAll('.bulle').forEach(function(x){ x.remove(); });
          c.querySelectorAll('.plustard').forEach(function(b){ b.replaceWith(document.createTextNode(b.textContent)); });
          out.push({mot:mot, def:c.innerHTML.trim()}); mot=null;
        }
      });
    });
    return out;
  }

  /* les deux tentatives de définition, côte à côte */
  function collectDefinitions(sec){
    var out=[];
    sec.querySelectorAll('[data-focus-titre]').forEach(function(fl){
      var titre=fl.getAttribute('data-focus-titre')||'';
      if(!/tentative/i.test(titre)) return;
      var e=fl.querySelector('[data-focus-echo]');
      out.push({titre:titre, texte:e?e.textContent.trim():''});
    });
    return out;
  }
  function collectNotes(sec){
    var out=[];
    sec.querySelectorAll('textarea[data-notes]').forEach(function(ta){
      if(!ta.value.trim()) return;
      var etape=ta.closest('[data-step]');
      var t=etape?etape.querySelector('.step-title'):null;
      out.push({titre:t?t.textContent.trim():'Notes', texte:ta.value.trim()});
    });
    return out;
  }
  /* Plus appelées par la fiche depuis le 23/08/2026 (décision : les bonnes
     réponses des QCM en feraient un corrigé, les sources n'y ont pas leur
     place). Conservées : le tableau de bord et une éventuelle fiche
     « corrigé professeur » les réclameront. */
  function collectQcm(sec){
    var out=[];
    sec.querySelectorAll('.qcm-recap').forEach(function(r){
      if(!r.innerHTML.trim()) return;
      var etape=r.closest('[data-step]');
      var t=etape?etape.querySelector('.step-title'):null;
      out.push({titre:t?t.textContent.trim():'QCM', html:r.innerHTML.trim()});
    });
    return out;
  }
  function collectGlossaire(){ return (window.MON_GLOSSAIRE || []).slice(); }
  function collectSources(sec){
    var vus={}, out=[];
    sec.querySelectorAll('figcaption .src').forEach(function(x){
      var t=x.textContent.replace(/\s+/g,' ').trim();
      if(t && !vus[t]){ vus[t]=1; out.push(t); }
    });
    sec.querySelectorAll('.biblio a[href]').forEach(function(a){
      var t=a.textContent.trim()+' — '+a.getAttribute('href');
      if(!vus[t]){ vus[t]=1; out.push(t); }
    });
    sec.querySelectorAll('.res-item[href]').forEach(function(a){
      var h=a.getAttribute('href');
      if(!h || h==='#') return;
      var ti=a.querySelector('.r-title');
      var t=(ti?ti.textContent.trim():h)+' — '+h;
      if(!vus[t]){ vus[t]=1; out.push(t); }
    });
    return out;
  }

  /* =========================================================================
     LA FICHE DE RÉVISION — refonte du 23/08/2026

     Ce qu'elle était : un tirage textuel de la page, en-tête « Séquence
     Internet » en dur sur les huit séquences, titres portant des identifiants
     internes (« S1 »), les bonnes réponses des QCM et les sources des
     documents — et rien des méthodes, qui sont pourtant ce qui sert à réviser.

     Ce qu'elle est : trois parties.
       · UN EN-TÊTE qui lit le thème et la séance DANS LA PAGE ;
       · UN BANDEAU DE COMPLÉTION à trois compteurs, parce que « fait » n'a pas
         le même sens pour une étape, une question envoyée et une correction
         reçue. Il appelle EtatSNT.resume() — le calcul que la page écrit en
         base et que le tableau de bord relit. Aucun second comptage ;
       · UNE PARTIE FIXE, propre à la séance, déclarée dans la page par un
         <template data-fiche-fixe> : les schémas de méthode, l'entraînement à
         réponses retournées, les mots-clés. Absente ⇒ la fiche se rabat sur
         les « à retenir », et reste utilisable ;
       · UNE PARTIE ADAPTATIVE : le travail de l'élève — ses réponses rédigées
         avec la correction et les conseils, ses recherches personnelles, ses
         notes, et les tableaux qu'il a complétés.

     Ce qui n'y entre plus, décision explicite : les bonnes réponses des QCM
     (elles transforment la fiche en corrigé) et les sources des documents
     (sans intérêt sur une fiche de révision).

     ⚠ Le bandeau est INFORMATIF, pas probant : la fiche est fabriquée dans le
     navigateur de l'élève. La source de vérité reste la grille du tableau de
     bord. C'est écrit sur la fiche elle-même.

     Contexte d'usage, qui commande tout le reste : la fiche n'est pas
     imprimée, elle est déposée dans le OneDrive qui sert de classeur
     numérique. Il n'y a donc AUCUNE contrainte de place : six pages ne posent
     pas de problème, chaque section a son cadre, le document s'allonge selon
     ce que l'élève a produit.
     ========================================================================= */

  function ficheTheme(){
    var h = document.querySelector('h1.title');
    if(h){
      var c = h.cloneNode(true);
      c.querySelectorAll('.tag').forEach(function(x){ x.remove(); });
      var t = c.textContent.replace(/\s+/g,' ').trim();
      if(t) return t;
    }
    /* repli : « SNT · Représenter l'information — Séquence élève » */
    return (document.title.split('—')[0] || 'SNT').replace(/^\s*SNT\s*·\s*/,'').trim();
  }

  /* La matière et le niveau, lus dans le bandeau de la page (.eyebrow) —
     24/09/2026. L'en-tête portait « SNT · Seconde » en dur : la fiche d'ES de
     terminale se présentait comme une fiche de SNT. On garde ce qui précède
     le premier « — » (« Enseignement scientifique · Terminale · Thème 2 »). */
  function ficheEtiquette(){
    var e = document.querySelector('header .eyebrow, .eyebrow');
    var t = e ? e.textContent.replace(/\s+/g,' ').split(' — ')[0].trim() : '';
    return t || 'SNT · Seconde';
  }
  function ficheMatiere(){ return ficheEtiquette().split(' · ')[0]; }

  function ficheSeance(sec){
    var h = sec.querySelector('.seance-head h2');
    if(!h) return { num:'', nom:'' };
    var sn = h.querySelector('.s-num');
    /* « S1 » est un identifiant interne : l'élève lit « Séance 1 » */
    var num = sn ? sn.textContent.replace(/\D+/g,'') : '';
    var c = h.cloneNode(true), s2 = c.querySelector('.s-num');
    if(s2) s2.remove();
    return { num:num, nom:c.textContent.replace(/\s+/g,' ').trim() };
  }

  /* Les trois compteurs. Le premier vient de EtatSNT.resume(), les deux autres
     des copies rapatriées au chargement. On ne compte JAMAIS les bonus : ils
     sont hors des 100 %, les inclure ferait mentir le bandeau. */
  function ficheCompletion(sec){
    var r = (window.EtatSNT && EtatSNT.resume) ? EtatSNT.resume() : null;
    var l = null;
    if(r && r.seances) r.seances.forEach(function(x){ if(x.id === sec.id) l = x; });

    var codes = [], titres = {};
    sec.querySelectorAll('[data-focus-code]').forEach(function(f){
      var c = f.dataset.focusCode;
      if(!c || f.closest('.bonus-wrap')) return;
      if(codes.indexOf(c) < 0) codes.push(c);
      var st = f.closest('[data-step]');
      var t  = st ? st.querySelector('.step-title') : null;
      titres[c] = t ? t.textContent.trim() : c;
    });

    var parCode = {};
    mesCopies.forEach(function(x){ parCode[x.code_activite] = x; });

    /* L'état se lit sur la page, pas seulement dans les copies rapatriées au
       chargement : une réponse envoyée dans l'heure comptait pour « 0 sur 1 »
       (Loïc, 30/12/2026). */
    var envoyees = 0, corrigees = 0, manquent = [], attente = [], suivi = [], perso = document.body.getAttribute('data-reponses') === 'personnelles';
    codes.forEach(function(c){
      var x = parCode[c];
      var f = Array.prototype.filter.call(sec.querySelectorAll('[data-focus-code]'), function(e){ return e.dataset.focusCode === c && !e.closest('.bonus-wrap'); })[0];
      var rate = f.dataset.envoi === 'cours' || f.dataset.envoi === 'echec';
      var ecrit = !rate && (f.classList.contains('rempli') || !!(x && x.texte && x.texte.trim()));
      if(ecrit || rate) suivi.push({ titre: titres[c], etat:
          rate ? 'nonpartie'
        : f.classList.contains('a-refaire') || (x && x.statut === 'signale' && f.dataset.envoi !== 'ok') ? 'reprendre'
        : f.classList.contains('corrige') ? 'validee'
        : f.dataset.envoi !== 'ok' && !(x && x.texte) ? 'ici'
        : perso ? 'gardee' : 'attente' });
      if(ecrit) envoyees++; else if(!rate) manquent.push(titres[c]);
      if(x && x.statut === 'corrige') corrigees++;
      else if(ecrit) attente.push(titres[c]);
    });

    return {
      etapesF : l ? l.f : 0,
      etapesT : l ? l.t : 0,
      envoyees: envoyees,
      questions: codes.length,
      corrigees: corrigees,
      manquent: manquent,
      attente : attente,
      suivi   : suivi
    };
  }

  /* Un tableau ou un schéma que l'élève a complété : on fige ses saisies en
     texte. Sans ça, la fiche embarquerait des champs de formulaire vides. */
  function ficheFiger(noeud){
    Array.prototype.slice.call(noeud.querySelectorAll('input,textarea')).forEach(function(i){
      var sp = document.createElement('span');
      sp.className = 'saisi';
      sp.textContent = (i.value || '').trim() || '…';
      if(i.parentNode) i.parentNode.replaceChild(sp, i);
    });
    Array.prototype.slice.call(noeud.querySelectorAll('select')).forEach(function(s2){
      var sp = document.createElement('span');
      sp.className = 'saisi';
      sp.textContent = (s2.value || '').trim() || '…';
      if(s2.parentNode) s2.parentNode.replaceChild(sp, s2);
    });
    Array.prototype.slice.call(noeud.querySelectorAll('button,.plustard,.niv,.bulle,.indice,.num-trou,.cloze-msg,.indices-pied,.verdict'))
      .forEach(function(x){ if(x.parentNode) x.parentNode.removeChild(x); });
    return noeud;
  }

  /* Les réponses écrites par l'élève dans un champ [data-focus] : rédigées
     envoyées en correction (avec code), réponses courtes et questions des
     « pour aller plus loin » (sans code, gardées le temps de la séance).
     Règle du 13/09/2026 : la fiche ne porte que la TRACE DE L'ÉLÈVE. Aucune
     correction automatique, aucune mention « pas encore corrigé » — seul le
     mot du professeur, s'il en a écrit un. Son absence ne se signale pas. */
  function ficheParCode(){
    var parCode = {};
    mesCopies.forEach(function(x){ parCode[x.code_activite] = x; });
    return parCode;
  }
  function ficheTexte(el){ return el ? el.textContent.replace(/\s+/g,' ').trim() : ''; }
  function ficheRedigee(f, parCode){
    var code = f.dataset.focusCode || '';
    var x    = (code && parCode[code]) || {};
    var echo = f.querySelector('[data-focus-echo]');
    var texte = (echo && echo.textContent.trim()) || (x.texte || '').trim();
    if(!texte) return null;                    /* rien écrit, rien à imprimer */
    var st = f.closest('[data-step]');
    return {
      cle     : code || f.getAttribute('data-focus-titre') || '',
      etape   : ficheTexte(st ? st.querySelector('.step-title') : null),
      question: ficheTexte(f.querySelector('.field-q')) || (f.getAttribute('data-focus-question') || ''),
      texte   : texte,
      prof    : (x.commentaire_prof || '').trim(),
      bonus   : !!f.closest('.bonus-wrap')
    };
  }
  function ficheRedigees(sec){
    var parCode = ficheParCode(), out = [];
    sec.querySelectorAll('[data-focus]').forEach(function(f){
      var r = ficheRedigee(f, parCode); if(r) out.push(r);
    });
    return out;
  }

  /* Recherches personnelles, enquêtes familiales, « et toi ? » : ce que
     l'élève est allé chercher hors de la page. Il y tient, ça reste. */
  function fichePersoDe(p){
    var ta = p.querySelector('textarea');
    if(!ta || !ta.value.trim()) return null;
    var st = p.closest('[data-step]');
    return {
      cle     : p.getAttribute('data-perso-code') || '',
      etape   : ficheTexte(st ? st.querySelector('.step-title') : null),
      question: ficheTexte(p.querySelector('.field-q')),
      texte   : ta.value.trim(),
      bonus   : !!p.closest('.bonus-wrap')
    };
  }
  function fichePerso(sec){
    var out = [];
    sec.querySelectorAll('.perso').forEach(function(p){ var r = fichePersoDe(p); if(r) out.push(r); });
    return out;
  }

  /* Une image déposée vit en data URL, à la taille de l'appareil photo :
     plusieurs mégaoctets par photo de tablette. On la réduit pour la fiche,
     sinon le PDF déposé sur OneDrive pèse vite 20 Mo. Une image servie par le
     site (chemin http/file) n'est pas touchée : le canvas serait « teinté ». */
  function ficheImageReduite(img, max){
    if(!img) return '';
    var src = img.getAttribute('src') || '';
    if(!/^data:image\//.test(src)) return img.src;
    try{
      if(!img.complete || !img.naturalWidth) return src;
      var w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, (max || 1000) / Math.max(w, h));
      var c = document.createElement('canvas');
      c.width = Math.round(w * k); c.height = Math.round(h * k);
      var g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);   /* un PNG transparent devient noir en JPEG */
      g.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.82);
    }catch(e){ return src; }
  }

  /* Les dépôts de copie d'écran ou de photo ([data-depot]). Décidé le
     23/08/2026, codé le 13/09/2026 : la page annonçait à l'élève que sa copie
     « se retrouve sur la fiche », et ce n'était pas vrai. */
  function ficheDepotDe(z){
    var img = z.querySelector('[data-depot-apercu] img');
    if(!img) return null;
    var st = z.closest('[data-step]');
    return {
      cle     : z.getAttribute('data-depot-code') || '',
      etape   : ficheTexte(st ? st.querySelector('.step-title') : null),
      question: ficheTexte(z.querySelector('.field-q')),
      src     : ficheImageReduite(img, 1000),
      bonus   : !!z.closest('.bonus-wrap')
    };
  }

  /* ---- rendus HTML du travail de l'élève, communs aux emplacements et aux
         sections génériques ---- */
  function ficheRedigeeHTML(r, avecQuestion){
    return (avecQuestion && r.question ? '<div class="q-en">' + echapper(r.question) + '</div>' : '') +
      '<div class="a"><span class="lbl">Ma réponse</span>' + echapper(r.texte) + '</div>' +
      (r.prof ? '<div class="corr"><span class="lbl">Le mot du professeur</span>' + echapper(r.prof) + '</div>' : '');
  }
  function fichePersoHTML(p, avecQuestion){
    return (avecQuestion && p.question ? '<div class="q-en">' + echapper(p.question) + '</div>' : '') +
      '<div class="a">' + echapper(p.texte) + '</div>';
  }
  function ficheDepotHTML(d, avecQuestion){
    return '<figure class="depot"><img src="' + d.src + '" alt="' + echapper(d.question || 'Mon dépôt') + '">' +
      (avecQuestion && d.question ? '<figcaption>' + echapper(d.question) + '</figcaption>' : '') + '</figure>';
  }
  function ficheElementsHTML(elems){
    return '<div class="elems">' + elems.map(function(e){
      return '<figure class="el">' +
             (e.src ? '<img src="' + e.src + '" alt="' + echapper(e.nom) + '">' : '<div class="el-sans">pas de photo</div>') +
             '<figcaption><b>' + echapper(e.n ? e.n + '. ' : '') + echapper(e.nom) + '</b>' +
             (e.desc ? '<span class="el-d">' + echapper(e.desc) + '</span>' : '') +
             '</figcaption></figure>';
    }).join('') + '</div>';
  }

  /* ---- les « à retenir » d'une étape, lus dans la page ---- */
  function ficheRetenirHTML(sec, cle){
    var st = null;
    sec.querySelectorAll('[data-cle]').forEach(function(s){ if(s.getAttribute('data-cle') === cle) st = s; });
    if(!st) return '';
    var out = '';
    st.querySelectorAll('.retain').forEach(function(r){
      var c = r.cloneNode(true);
      c.querySelectorAll('.niv,.a-noter,.bulle').forEach(function(x){ x.remove(); });
      /* une bulle de définition garde son mot, pas son bouton ; un renvoi
         « 🔭 à voir plus tard » (.pl-txt) disparaît tout entier — 13/09/2026,
         il s'imprimait en clair dans l'« à retenir » d'ARPANET (t1 S2) */
      c.querySelectorAll('.plustard').forEach(function(b){
        if(b.querySelector('.pl-txt')) b.remove();
        else b.replaceWith(document.createTextNode(b.textContent));
      });
      out += '<div class="r"><span class="lbl">À retenir</span>' + c.innerHTML.trim() + '</div>';
    });
    return out;
  }

  /* =========================================================================
     LES EMPLACEMENTS D'UNE PARTIE FIXE — 13/09/2026, audit de t0

     La partie fixe n'est plus un bloc posé AVANT le travail de l'élève : elle
     l'accueille là où il a du sens — la photo du relevé à côté du cours sur
     les ports, la machine présentée à la classe dans son cadre.
       · data-fiche-retenir="<data-cle>"  les « à retenir » de cette étape,
         lus dans la page : une seule version à tenir, celle du cours ;
       · data-fiche-travail="<code>"      un champ de l'élève, retrouvé par son
         code (data-focus-code, data-perso-code, data-depot-code, data-notes)
         ou, à défaut de code, par son data-focus-titre. "elements" désigne
         les fiches du défi débranché. data-fiche-question="non" n'imprime
         que la réponse.
     Un emplacement vide — l'élève n'a rien produit — disparaît sans laisser
     de trace. Tout travail NON placé reprend sa section générique en fin de
     fiche : une page qui oublie un emplacement ne perd rien.
     ========================================================================= */
  function ficheTravail(sec, cle, avecQuestion, places){
    var parCode = ficheParCode(), html = '';
    if(cle === 'elements'){
      var el = collectElements(sec);
      places.elements = 1;
      return el.length ? ficheElementsHTML(el) : '';
    }
    sec.querySelectorAll('[data-focus]').forEach(function(f){
      if(html) return;
      if(f.getAttribute('data-focus-code') !== cle && f.getAttribute('data-focus-titre') !== cle) return;
      var r = ficheRedigee(f, parCode); places[cle] = 1;
      if(r) html = ficheRedigeeHTML(r, avecQuestion);
    });
    sec.querySelectorAll('.perso[data-perso-code]').forEach(function(p){
      if(html || p.getAttribute('data-perso-code') !== cle) return;
      var r = fichePersoDe(p); places[cle] = 1;
      if(r) html = fichePersoHTML(r, avecQuestion);
    });
    sec.querySelectorAll('[data-depot-code]').forEach(function(z){
      if(html || z.getAttribute('data-depot-code') !== cle) return;
      var d = ficheDepotDe(z); places[cle] = 1;
      if(d) html = ficheDepotHTML(d, avecQuestion);
    });
    sec.querySelectorAll('textarea[data-notes]').forEach(function(ta){
      if(html || ta.getAttribute('data-notes') !== cle) return;
      places[cle] = 1;
      if(ta.value.trim()) html = '<div class="a">' + echapper(ta.value.trim()) + '</div>';
    });
    return html;
  }

  /* data-fiche-tableaux="<data-cle d'étape>" — 13/09/2026, audit de t1 : les
     tableaux que l'élève a remplis dans cette étape (le relevé de Lannion, les
     tables de routage), saisies figées, à côté du cours qui les explique. Un
     tableau placé ici ne revient pas dans « Les tableaux que j'ai complétés ». */
  function ficheTableaux(sec, cle, places){
    var st = null, html = '';
    sec.querySelectorAll('[data-step][data-cle]').forEach(function(s){ if(s.getAttribute('data-cle') === cle) st = s; });
    if(!st) return '';
    st.querySelectorAll('table.doc-table,table.ac-releve').forEach(function(t){
      if(t.closest('.tri-suite,.reveal,.bonus-wrap')) return;
      if(!t.querySelector('input,select,textarea')) return;
      places.tables.push(t);
      var c = clonerAvecSaisie(t);
      c.querySelectorAll('.plustard').forEach(function(b){ b.remove(); });
      ficheFiger(c);
      var rempli = Array.prototype.some.call(c.querySelectorAll('.saisi'), function(s){ return s.textContent !== '…'; });
      if(rempli) html += c.outerHTML;
    });
    return html;
  }

  function fichePartieFixe(sec, fixe, places){
    var box = document.createElement('div');
    box.appendChild(fixe.content.cloneNode(true));
    /* la fiche s'ouvre dans un about:blank : un chemin relatif n'y pointe sur rien */
    box.querySelectorAll('img[src]').forEach(function(i){
      try{ i.setAttribute('src', new URL(i.getAttribute('src'), location.href).href); }catch(e){}
    });
    box.querySelectorAll('[data-fiche-retenir]').forEach(function(s){
      var h = ficheRetenirHTML(sec, s.getAttribute('data-fiche-retenir'));
      if(h) s.outerHTML = h; else s.remove();
    });
    box.querySelectorAll('[data-fiche-travail]').forEach(function(s){
      var h = ficheTravail(sec, s.getAttribute('data-fiche-travail'),
                           s.getAttribute('data-fiche-question') !== 'non', places);
      if(h){ s.innerHTML = h; s.removeAttribute('data-fiche-travail'); s.className = 'fx-rempli'; }
      else s.remove();
    });
    box.querySelectorAll('[data-fiche-tableaux]').forEach(function(s){
      var h = ficheTableaux(sec, s.getAttribute('data-fiche-tableaux'), places);
      /* classList et non className : l'emplacement garde sa mise en page (fx-duo) */
      if(h){ s.innerHTML = h; s.removeAttribute('data-fiche-tableaux'); s.classList.add('fx-rempli'); }
      else s.remove();
    });
    /* un cadre qui n'existe que pour du travail (data-fiche-si) disparaît si
       aucun de ses emplacements n'a été rempli */
    box.querySelectorAll('[data-fiche-si]').forEach(function(c){
      if(c.querySelector('.fx-rempli')) c.removeAttribute('data-fiche-si'); else c.remove();
    });
    return box.innerHTML;
  }

  function ficheCSS(){
    return [
      ':root{--ink:#161f33;--ink-soft:#4a566e;--ink-faint:#8b97ad;--line:#d3dae7;',
      '--surface-2:#f4f6fb;--link:#2445c7;--link-wash:#e7ebfb;--ok:#12805c;--ok-wash:#e0f2ea;',
      '--activity:#c26a12;--activity-wash:#faeede;--hist:#6b4a9a;--hist-wash:#efe9f7;',
      '--retain:#1d3557;--retain-wash:#eef2f9;--cle:#b3122b}',
      '*{box-sizing:border-box}',
      'body{margin:0;background:#e9edf4;color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",sans-serif;font-size:14px;line-height:1.5}',
      '.page{max-width:830px;margin:22px auto;background:#fff;padding:26px 30px 34px;border-radius:6px;box-shadow:0 8px 28px rgba(22,31,51,.10)}',
      /* en-tête */
      '.head{border-bottom:3px solid var(--ink);padding-bottom:14px;margin-bottom:6px}',
      '.eyebrow{font-family:ui-monospace,monospace;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--link);font-weight:600}',
      'h1{font-size:32px;line-height:1.05;margin:6px 0 2px;letter-spacing:-.02em}',
      '.seance{font-size:19px;color:var(--ink-soft);font-weight:500;margin:0}',
      '.seance b{color:var(--ink);font-weight:600}',
      '.who{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin-top:12px;font-size:12.5px;color:var(--ink-faint)}',
      '.ident{flex:1;border:1px dashed var(--line);border-radius:8px;padding:7px 10px;font-size:12px;color:var(--ink-soft)}',
      /* bandeau de complétion */
      '.bilan{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin:16px 0 6px}',
      '.bc{border:1px solid var(--line);border-radius:10px;padding:9px 12px;background:var(--surface-2)}',
      '.bc .k{font-family:ui-monospace,monospace;font-size:10.5px;letter-spacing:.09em;text-transform:uppercase;color:var(--ink-faint)}',
      '.bc .v{font-size:21px;font-weight:700;margin-top:2px}',
      '.bc.plein .v{color:var(--ok)}.bc.creux .v{color:var(--activity)}',
      '.reste{font-size:13px;color:var(--ink-soft);border-left:3px solid var(--activity);background:var(--activity-wash);',
      'border-radius:0 8px 8px 0;padding:8px 12px;margin-bottom:6px}',
      '.avert{font-size:12px;color:var(--ink-faint);margin:0 0 8px}',
      /* sections */
      'h2{font-size:15px;margin:18px 0 8px;display:flex;align-items:center;gap:9px;letter-spacing:.01em}',
      'h2 .n{font-family:ui-monospace,monospace;font-size:11px;font-weight:600;color:#fff;background:var(--ink);border-radius:5px;padding:2px 7px;letter-spacing:.06em}',
      'h2::after{content:"";flex:1;height:1px;background:var(--line)}',
      '.e{border:1px solid var(--line);border-radius:10px;padding:12px 14px;margin-bottom:10px;page-break-inside:avoid}',
      '.hh{font-weight:600;font-size:14.5px}',
      '.ob{font-size:13px;color:var(--ink-soft);margin-top:3px}',
      '.lbl{display:block;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-faint);margin-bottom:3px}',
      /* Le code couleur du cours (03/10/2026, Loïc : « ça n'a pas de sens
         qu'il y ait deux codes couleurs ») : « à retenir » sous un bandeau
         bleu nuit, mot-clé en rouge, comme dans la page. */
      '.r{margin-top:8px;padding:0 12px 10px;background:var(--retain-wash);border:1px solid var(--retain);border-radius:10px;font-size:13.5px;overflow:hidden;page-break-inside:avoid}',
      '.r>.lbl:first-child{margin:0 -12px 8px;padding:5px 12px;background:var(--retain);color:#fff;font-family:ui-monospace,monospace;letter-spacing:.07em;-webkit-print-color-adjust:exact;print-color-adjust:exact}',
      '.r>.lbl:first-child::before{content:"★ "}',
      '.cle{color:var(--cle);font-weight:600}',
      /* notation des noyaux (A en haut, Z en bas) et réactions, comme dans le cours */
      '.noy{display:inline-flex;align-items:center;font-family:ui-monospace,monospace;font-size:14px;line-height:1;vertical-align:middle;margin:0 2px}',
      '.noy .az{display:inline-flex;flex-direction:column;align-items:flex-end;font-size:9.5px;line-height:1.15;margin-right:1px;color:var(--ink-soft)}',
      '.noy .sym{font-weight:700;font-size:15px}',
      '.reac{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;width:fit-content;max-width:100%;margin:8px auto 4px;padding:7px 16px;border:1px solid var(--line);border-radius:10px;background:#fff}',
      '.reac .fl{color:var(--link);font-weight:700;margin:0 3px}',
      '.reac-txt{font-size:13px;color:var(--ink-soft);text-align:center;margin:0 0 10px}',
      '.q-en{font-size:13.5px;color:var(--ink-soft);margin-top:4px}',
      '.a{margin-top:8px;padding:10px 12px;background:var(--link-wash);border-radius:8px;white-space:pre-wrap;font-size:14px}',
      '.corr{margin-top:9px;padding:10px 12px;border-radius:8px;background:var(--ok-wash);border-left:3px solid var(--ok);font-size:13.5px}',
      '.corr .lbl{color:var(--ok)}',
      '.corr.attente{background:var(--surface-2);border-left-color:var(--ink-faint)}',
      '.corr.attente .lbl{color:var(--ink-faint)}',
      '.plus{margin-top:8px;padding:9px 11px;border-radius:8px;background:var(--activity-wash);border-left:3px solid var(--activity);font-size:13.5px}',
      '.plus .lbl{color:var(--activity)}',
      '.tagb{display:inline-block;font-family:ui-monospace,monospace;font-size:10px;letter-spacing:.09em;text-transform:uppercase;',
      'background:var(--hist-wash);color:var(--hist);border-radius:4px;padding:2px 7px;margin-left:6px}',
      '.saisi{font-family:ui-monospace,monospace;font-weight:600;color:var(--link);background:var(--link-wash);border-radius:4px;padding:1px 6px}',
      /* tableaux et figures recopiés */
      'table{border-collapse:collapse;width:100%;font-size:13px;margin-top:8px}',
      'th,td{border:1px solid var(--line);padding:5px 8px;text-align:left;vertical-align:top}',
      'th{background:var(--surface-2);font-size:12px}',
      '.table-scroll{overflow-x:auto}',
      'svg{display:block;width:100%;height:auto;max-width:100%}',
      'figure{margin:0}img{max-width:100%;height:auto}',
      /* les figures de la séance : deux par ligne à l'impression */
      '.figs{display:flex;flex-wrap:wrap;gap:12px}',
      '.figs figure.ill{flex:1 1 45%;max-width:48%;border:1px solid var(--line);border-radius:10px;',
      'padding:10px;background:#fff;page-break-inside:avoid;margin:0}',
      '.figs figure.ill img{display:block;width:100%;max-height:52mm;object-fit:contain}',
      '.figs figcaption{font-size:12px;color:var(--ink-soft);margin-top:6px;line-height:1.45}',
      '.figs figcaption b{color:var(--ink)}',
      '.figs .src{display:block;font-family:ui-monospace,monospace;font-size:10px;color:var(--ink-faint);margin-top:3px}',
      '@media (max-width:620px){.figs figure.ill{max-width:100%;flex-basis:100%}}',
      /* les éléments identifiés devant la machine : trois par ligne */
      '.elems{display:flex;flex-wrap:wrap;gap:10px}',
      '.elems .el{flex:1 1 30%;max-width:32%;margin:0;border:1px solid var(--line);border-radius:10px;',
      'padding:8px;background:#fff;page-break-inside:avoid}',
      '.elems .el img{display:block;width:100%;height:34mm;object-fit:cover;border-radius:6px}',
      '.elems .el-sans{height:34mm;display:flex;align-items:center;justify-content:center;border-radius:6px;',
      'background:var(--surface-2);color:var(--ink-faint);font-size:11px}',
      '.elems figcaption{font-size:12px;margin-top:6px;line-height:1.4}',
      '.elems .el-d{display:block;color:var(--ink-soft);margin-top:2px}',
      '@media (max-width:620px){.elems .el{max-width:48%;flex-basis:48%}}',
      /* 13/09/2026 — le vocabulaire nouveau (<dfn> dans la page) en rouge, le
         gras allégé : une fiche où tout est gras ne fait plus rien ressortir */
      'dfn{font-style:normal;font-weight:600;color:#b3261e}',
      '.r b,.fx-note b,.fx-txt b{font-weight:600}',
      /* les « à retenir » découpés en puces (SNT, 13/09/2026) */
      '.r ul,.r ol{margin:2px 0 0;padding-left:18px}.r li+li{margin-top:3px}',
      '.depot{margin:8px 0 0}.depot img{display:block;max-width:100%;max-height:62mm;border-radius:8px;border:1px solid var(--line)}',
      '.depot figcaption{font-size:12px;color:var(--ink-soft);margin-top:4px}',
      '.plus-loin{border-left:3px solid var(--activity)}',
      /* mises en page des parties fixes : texte et image côte à côte */
      '.fx-cote{display:grid;grid-template-columns:1fr 34%;gap:14px;align-items:start;margin:0 0 8px;page-break-inside:avoid}',
      '.fx-cote.inv{grid-template-columns:40% 1fr}.fx-cote .depot{margin:0}.fx-cote .a{margin-top:0}',
      '.fx-cote img,.fx-imgs img{display:block;width:100%;height:auto;max-height:46mm;object-fit:contain;border-radius:8px}',
      '.fx-cote figcaption,.fx-imgs figcaption{font-size:11.5px;color:var(--ink-soft);margin-top:4px;line-height:1.35}',
      '.fx-cote figure,.fx-imgs figure{margin:0}',
      '.fx-txt{font-size:14px}.fx-txt p{margin:0 0 8px}',
      '.fx-imgs{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;margin:8px 0 10px;page-break-inside:avoid}',
      '.fx-imgs img{height:25mm;object-fit:contain}',
      '.fx-fig svg{max-height:50mm}',
      '.fx-cadre{border:2px solid var(--link);border-radius:12px;padding:10px 14px;margin:10px 0;background:#fff}',
      '.fx-cadre .fx-k2{font-family:ui-monospace,monospace;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--link);font-weight:600;margin-bottom:4px}',
      '.fx-liste{margin:4px 0 8px;padding-left:18px;font-size:14px}.fx-liste li{margin-bottom:3px}',
      '.fx-credit{display:block;font-size:10px;color:var(--ink-faint);margin-top:2px}',
      /* un cadre qui porte plusieurs captures d'écran les réduit (t1 S4, S6) */
      '.fx-petit .depot img{max-height:30mm}',
      /* dans un cadre titré, l'étiquette « Ma réponse » redit le titre : on la
         tait (t1, 13/09/2026). « Le mot du professeur » garde la sienne. */
      '.fx-sans-lbl .a>.lbl{display:none}',
      '.fx-trio{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}',
      '@media (max-width:620px){.fx-trio{grid-template-columns:1fr}}',
      '@media (max-width:620px){.fx-cote,.fx-cote.inv{grid-template-columns:1fr}}',
      /* barre d'action, jamais imprimée */
      '.barre{display:flex;gap:9px;flex-wrap:wrap;margin:16px 0 6px}',
      '.barre button{font:inherit;font-size:14px;cursor:pointer;border:1.5px solid var(--ink);background:var(--ink);color:#fff;border-radius:9px;padding:8px 15px}',
      '.barre .g{background:#fff;color:var(--ink)}',
      '.aide{font-size:12.5px;color:var(--ink-faint);margin-bottom:8px}',
      /* --- la partie fixe : schémas SVG, entraînement, mots-clés ---
         Les <template data-fiche-fixe> des séances n'écrivent aucune couleur
         en dur : elles sont toutes ici. Une seule palette à tenir, et les
         schémas restent lisibles si elle change. */
      '.fx-note{font-size:13.5px;color:var(--ink-soft);margin:0 0 10px}',
      '.fx-note b{color:var(--ink)}',
      '.fx-fig{border:1px solid var(--line);border-radius:10px;padding:12px 14px 10px;background:#fff;page-break-inside:avoid;margin:0 0 10px}',
      '.fx-fig figcaption{font-size:12.5px;color:var(--ink-soft);margin-top:8px;line-height:1.45}',
      '.fx-fig figcaption b{color:var(--ink)}',
      '.fx-duo{display:grid;grid-template-columns:1fr 1fr;gap:12px}',
      '@media (max-width:620px){.fx-duo{grid-template-columns:1fr}}',
      '.fx-tag{display:inline-block;font-family:ui-monospace,monospace;font-size:10.5px;letter-spacing:.1em;',
      'text-transform:uppercase;font-weight:600;border-radius:4px;padding:2px 7px;margin-bottom:4px}',
      '.fx-tag-a{background:var(--link-wash);color:var(--link)}',
      '.fx-tag-b{background:var(--hist-wash);color:var(--hist)}',
      '.fx-mnote{font-size:12.5px;color:var(--ink-soft);margin:2px 0 8px;line-height:1.45}',
      '.fx-train{background:var(--surface-2);border:1px solid var(--line);border-radius:10px;padding:12px 14px}',
      '.fx-train ol{margin:6px 0 0;padding-left:20px;columns:2;column-gap:26px;font-size:14px}',
      '.fx-train li{margin-bottom:5px;break-inside:avoid}',
      '.fx-train li span{display:inline-block;min-width:74px;border-bottom:1px dotted var(--ink-faint);margin-left:5px}',
      '@media (max-width:520px){.fx-train ol{columns:1}}',
      '.fx-rep{margin-top:12px;border-top:1px dashed var(--line);padding-top:9px}',
      '.fx-rl{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-faint);font-family:ui-monospace,monospace}',
      '.fx-rv{transform:rotate(180deg);font-size:12px;color:var(--ink-soft);font-family:ui-monospace,monospace;line-height:1.7;margin-top:4px}',
      '.fx-loin{border:1px solid var(--line);border-left:3px solid var(--activity);border-radius:0 10px 10px 0;padding:12px 14px}',
      '.fx-loin p{margin:0 0 9px;font-size:13.5px;color:var(--ink-soft)}',
      '.fx-kw{display:flex;flex-wrap:wrap;gap:6px}',
      '.fx-kw span{font-family:ui-monospace,monospace;font-size:12px;background:var(--activity-wash);color:var(--activity);border-radius:100px;padding:3px 11px}',
      '.fx-vid{margin-top:11px;font-size:13px;color:var(--ink-soft);border-top:1px dashed var(--line);padding-top:9px}',
      '.fx-k{font-family:ui-monospace,monospace;font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--activity);font-weight:600}',
      '.fx-alerte{color:var(--activity)}',
      /* les classes des SVG */
      '.f-mono{font-family:ui-monospace,monospace}',
      '.f-bandeau{fill:var(--ink)}',
      '.f-bandeau-t{font-family:ui-monospace,monospace;font-size:12.5px;fill:#fff;letter-spacing:1.2px}',
      '.f-lab{font-family:ui-monospace,monospace;font-size:11px;font-weight:600;letter-spacing:1.4px}',
      '.f-bleu{fill:var(--link)}.f-vert{fill:var(--ok)}.f-violet{fill:var(--hist)}',
      '.f-orange{fill:var(--activity)}.f-rouge{fill:#c33a2f}',
      '.f-soft{fill:var(--ink-soft)}.f-faint{fill:var(--ink-faint)}',
      '.f-res{fill:var(--ink);font-weight:600}.f-inverse{fill:#fff}',
      '.f-chiffre{font-size:21px;font-weight:700;fill:var(--ink)}',
      '.f-case{fill:var(--surface-2);stroke:var(--line)}',
      '.f-pris-bleu{fill:var(--link-wash);stroke:var(--link)}',
      '.f-pris-vert{fill:var(--ok-wash);stroke:var(--ok)}',
      '.f-case-orange{fill:var(--activity-wash);stroke:var(--activity)}',
      '.f-tirets{stroke-dasharray:3 3}',
      '.f-wash-gris{fill:var(--surface-2)}.f-wash-bleu{fill:var(--link-wash)}.f-wash-violet{fill:var(--hist-wash)}',
      '.f-blanc{fill:#fff}',
      '.f-pointille{stroke:var(--line);stroke-dasharray:3 4}',
      '.f-fleche{stroke:var(--activity);stroke-width:1.6;fill:none}.f-fleche-p{fill:var(--activity)}',
      '.f-fleche-v{stroke:var(--hist);stroke-width:2.4;fill:none}.f-fleche-v-p{fill:var(--hist)}',
      '@page{size:A4;margin:12mm 11mm}',
      '@media print{body{background:#fff}.page{box-shadow:none;margin:0;max-width:none;padding:0;border-radius:0}',
      '.barre,.aide{display:none}h2{page-break-after:avoid}.e{page-break-inside:avoid}}',
      '.suivi{border:1px solid var(--line);border-radius:8px;padding:6px 11px;margin:8px 0;font-size:12.5px;line-height:1.5}.suivi p{margin:4px 0 0;color:var(--ink-soft)}'
    ].join('');
  }

  function ficheHTML(sec){
    var theme = ficheTheme();
    var seance = ficheSeance(sec);
    var when  = new Date().toLocaleDateString('fr-FR');
    var comp  = ficheCompletion(sec);

    var n = 0;
    function titre(t){ n++; return '<h2><span class="n">' + n + '</span>' + echapper(t) + '</h2>'; }

    var h = '';

    /* ---- 2. bandeau de complétion ---- */
    function carte(k, fait, total){
      var cl = (total > 0 && fait === total) ? ' plein' : (fait < total ? ' creux' : '');
      return '<div class="bc' + cl + '"><div class="k">' + k + '</div>' +
             '<div class="v">' + fait + ' sur ' + total + '</div></div>';
    }
    /* Deux compteurs, puis l'état de chaque réponse rédigée (30/12/2026) :
       l'élève doit voir s'il dépose sa version finale, après correction. */
    var ici = comp.suivi.some(function(x){ return x.etat === 'ici'; });
    h += '<div class="bilan">' +
         carte('Étapes parcourues', comp.etapesF, comp.etapesT) +
         (comp.questions ? carte(ici ? 'Questions rédigées' : 'Questions envoyées', comp.envoyees, comp.questions) : '') +
         '</div>';
    var MOT = { validee:'✅ validée par ton professeur', reprendre:'🔁 à corriger, puis à renvoyer', attente:'⏳ envoyée, pas encore relue par ton professeur',
                gardee:'✅ enregistrée', nonpartie:'⚠️ pas encore partie : renvoie-la', ici:'⚠️ gardée sur cette page seulement : tu n’es pas connecté' };
    if(comp.suivi.length) h += '<div class="suivi">' + comp.suivi.map(function(x){ return '<div><b>' + echapper(x.titre) + '</b> ' + MOT[x.etat] + '</div>'; }).join('') +
      (comp.suivi.some(function(x){ return x.etat !== 'validee' && x.etat !== 'gardee'; }) ? '<p>Avant de déposer cette fiche, vérifie que c’est ta version finale, après correction. Si tu corriges une réponse, télécharge une nouvelle fiche.</p>' : '') + '</div>';

    var reste = [];
    if(comp.manquent.length){
      /* une étape à quatre questions ne se nomme qu'une fois (24/09/2026) */
      var parEtape = [], nb = {};
      comp.manquent.forEach(function(t){ if(!nb[t]){ nb[t] = 0; parEtape.push(t); } nb[t]++; });
      reste.push('il reste à envoyer&nbsp;: ' + parEtape.map(function(t){
        return '<b>' + echapper(t) + '</b>' + (nb[t] > 1 ? ' (' + nb[t] + ' questions)' : '');
      }).join(', '));
    }
    [['reprendre', 'il reste à corriger&nbsp;: '], ['nonpartie', 'il reste à renvoyer&nbsp;: ']].forEach(function(k){
      var l = comp.suivi.filter(function(x){ return x.etat === k[0]; }).map(function(x){ return '<b>' + echapper(x.titre) + '</b>'; });
      if(l.length) reste.push(k[1] + l.join(', '));
    });
    if(comp.etapesT && comp.etapesF < comp.etapesT)
      reste.push('<b>' + (comp.etapesT - comp.etapesF) + '</b> étape(s) pas encore validée(s)');
    h += reste.length
       ? '<div class="reste">' + reste.join('.<br>') + '.</div>'
       : '<div class="reste" style="border-left-color:#12805c;background:#e0f2ea">Tout est fait pour cette séance.</div>';
    h += '<p class="avert">Ce bandeau est indicatif&nbsp;: il est calculé sur ton appareil, à partir de ce que ta page a enregistré. ' +
         'Ce qui fait foi, c’est le tableau de suivi de ton professeur.</p>';

    /* ---- 3. partie fixe, déclarée par la page, avec ses emplacements ---- */
    var places = { tables: [] };
    var fixe = sec.querySelector('template[data-fiche-fixe]');
    if(fixe && fixe.innerHTML.trim()){
      h += fichePartieFixe(sec, fixe, places);
      /* la partie fixe porte ses propres numéros de section : les suivantes
         reprennent après, sinon la fiche recommence à 1 au milieu */
      n = (fixe.innerHTML.match(/<h2[\s>]/g) || []).length;
    } else {
      /* ---- 3 bis. sans partie fixe : la V1 automatique, que Loïc audite.
         Les « à retenir » portent le cours, les images suivent. ---- */
      var essentiel = collectEtapes(sec).filter(function(r){ return r.retenirs.length; });
      if(essentiel.length){
        h += titre('L’essentiel du cours');
        essentiel.forEach(function(r){
          h += '<div class="e"><div class="hh">' + echapper(r.title) + '</div>' +
               (r.objectif ? '<div class="ob">' + echapper(r.objectif) + '</div>' : '') +
               r.retenirs.map(function(x){ return '<div class="r"><span class="lbl">À retenir</span>' + x + '</div>'; }).join('') +
               '</div>';
        });
      }
      var figs = collectFigures(sec);
      if(figs.length){
        h += titre('Les images de la séance');
        h += '<div class="figs">' + figs.join('') + '</div>';
      }
      var voc = collectVocabulaire(sec);
      if(voc.length){
        h += titre('Le vocabulaire de la séance');
        h += '<dl class="voc">' + voc.map(function(v){
          return '<dt>' + echapper(v.mot) + '</dt><dd>' + v.def + '</dd>';
        }).join('') + '</dl>';
      }
    }

    /* ---- 4. les éléments identifiés devant la machine ---- */
    if(!places.elements){
      var elems = collectElements(sec);
      if(elems.length){
        h += titre('Les éléments que j’ai identifiés');
        h += ficheElementsHTML(elems);
      }
    }

    /* ---- 5. les tableaux. Sans partie fixe, tous ceux du cours ; avec, seuls
       ceux que l'élève a remplis. Jamais ceux d'une correction ni d'un bonus :
       ce qui est corrigé automatiquement ne va pas sur la fiche. ---- */
    var rep = collectReperes(sec).filter(function(r){
      var d = document.createElement('div'); d.innerHTML = r.html;
      if(places.tables.indexOf(r.el) >= 0) return false;   /* déjà posé par data-fiche-tableaux */
      return fixe ? !!d.querySelector('.saisi') : true;
    });
    if(rep.length){
      h += titre(fixe ? 'Les tableaux que j’ai complétés' : 'Les repères, et ce que tu y as complété');
      rep.forEach(function(r){
        h += '<div class="e"><div class="hh">' + echapper(r.titre) + '</div>' + r.html + '</div>';
      });
    }

    /* ---- 6. mes réponses écrites (hors « pour aller plus loin ») ---- */
    var red = ficheRedigees(sec).filter(function(r){ return !places[r.cle]; });
    var redBase = red.filter(function(r){ return !r.bonus; });
    if(redBase.length){
      h += titre('Mes réponses');
      redBase.forEach(function(r){
        h += '<div class="e">' + (r.etape ? '<div class="hh">' + echapper(r.etape) + '</div>' : '') + ficheRedigeeHTML(r, true) + '</div>';
      });
    }

    /* ---- 7. mes recherches personnelles ---- */
    var persoTout = fichePerso(sec).filter(function(p){ return !places[p.cle]; });
    var perso = persoTout.filter(function(p){ return !p.bonus; });
    if(perso.length){
      h += titre('Mes recherches et mes réponses personnelles');
      perso.forEach(function(p){
        h += '<div class="e"><div class="hh">' + echapper(p.etape) + '</div>' + fichePersoHTML(p, true) + '</div>';
      });
    }

    /* ---- 8. mes dépôts ---- */
    var depots = [], depotsBonus = [];
    sec.querySelectorAll('[data-depot]').forEach(function(z){
      var d = ficheDepotDe(z);
      if(!d || places[d.cle]) return;
      (d.bonus ? depotsBonus : depots).push(d);
    });
    if(depots.length){
      h += titre('Mes photos et copies d’écran');
      depots.forEach(function(d){
        h += '<div class="e"><div class="hh">' + echapper(d.etape) + '</div>' + ficheDepotHTML(d, true) + '</div>';
      });
    }

    /* ---- 9. mes notes de visionnage ---- */
    var notes = [], notesBonus = [];
    sec.querySelectorAll('textarea[data-notes]').forEach(function(ta){
      if(!ta.value.trim() || places[ta.getAttribute('data-notes')]) return;
      var st = ta.closest('[data-step]');
      (ta.closest('.bonus-wrap') ? notesBonus : notes)
        .push({ titre: ficheTexte(st ? st.querySelector('.step-title') : null) || 'Notes', texte: ta.value.trim() });
    });
    if(notes.length){
      h += titre('Mes notes');
      notes.forEach(function(x){
        h += '<div class="e"><div class="hh">' + echapper(x.titre) + '</div>' +
             '<div class="a">' + echapper(x.texte) + '</div></div>';
      });
    }

    /* ---- 10. pour aller plus loin : SEULEMENT ce que l'élève y a fait ---- */
    /* 13/09/2026 : une réponse personnelle, un dépôt ou des notes écrits dans
       un bonus y vont aussi — ils partaient dans « Mes recherches » ou « Mes
       notes », ou n'apparaissaient nulle part (les dépôts). */
    var redBonus = red.filter(function(r){ return r.bonus; });
    var persoBonus = persoTout.filter(function(p){ return p.bonus; });
    if(redBonus.length || persoBonus.length || depotsBonus.length || notesBonus.length){
      h += titre('Pour aller plus loin');
      redBonus.forEach(function(r){
        h += '<div class="e plus-loin">' + ficheRedigeeHTML(r, true) + '</div>';
      });
      persoBonus.forEach(function(p){
        h += '<div class="e plus-loin">' + fichePersoHTML(p, true) + '</div>';
      });
      depotsBonus.forEach(function(d){
        h += '<div class="e plus-loin">' + ficheDepotHTML(d, true) + '</div>';
      });
      notesBonus.forEach(function(x){
        h += '<div class="e plus-loin"><div class="hh">Mes notes</div><div class="a">' + echapper(x.texte) + '</div></div>';
      });
    }

    /* N'y entrent pas, décisions du 23/08 et du 13/09/2026 : les QCM, trous,
       associations et tris (corrigés automatiquement), les corrections
       automatiques des réponses rédigées, les sources des documents, et le
       glossaire de l'année — la définition écrite dans la séance y est déjà,
       comme réponse. */

    return '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>Fiche — ' + echapper(theme) + (seance.num ? ' — Séance ' + seance.num : '') + '</title>' +
      '<style>' + ficheCSS() + '</style></head><body><div class="page">' +
      '<header class="head">' +
        '<div class="eyebrow">' + echapper(ficheEtiquette()) + ' · Fiche de révision</div>' +
        '<h1>' + echapper(theme) + '</h1>' +
        '<p class="seance">' + (seance.num ? 'Séance ' + echapper(seance.num) + ' — ' : '') +
          '<b>' + echapper(seance.nom) + '</b></p>' +
        '<div class="who">' +
          '<div class="ident">Nom&nbsp;: ............................ ' +
          'Prénom&nbsp;: ............................ Classe&nbsp;: ..............</div>' +
          '<div>M.&nbsp;Van&nbsp;Hoorde &nbsp;·&nbsp; ' + when + '</div>' +
        '</div>' +
      '</header>' +
      '<div class="barre">' +
        '<button onclick="window.print()">🖨️ Enregistrer en PDF</button>' +
        '<button class="g" onclick="window.close()">Fermer</button></div>' +
      '<p class="aide">Pour obtenir un PDF&nbsp;: clique sur le bouton, puis choisis ' +
      '«&nbsp;Enregistrer au format PDF&nbsp;» comme imprimante. ' +
      'Dépose ensuite le fichier dans ton dossier OneDrive ' + echapper(ficheMatiere() === 'SNT' ? 'de SNT' : 'd’' + ficheMatiere().toLowerCase()) + '.</p>' +
      h + '</div></body></html>';
  }

  /* ---------- LA FICHE EN VRAI PDF (04/10/2026) ----------
     L'ancien chemin — la fiche dans un onglet, puis « Enregistrer en PDF »
     par l'impression du navigateur — échouait sur iPad : depuis l'icône de
     l'écran d'accueil ou le lecteur de QR code, iOS ignore window.print()
     sans rien dire. Le renvoi vers Safari (essai du 24/09) demandait deux
     applications, une reconnexion et deux clics : les élèves s'y perdaient.
     Désormais la page FABRIQUE le PDF elle-même, puis le remet :
       · par la feuille de partage d'iOS (« Enregistrer dans Fichiers »,
         OneDrive) quand l'appareil sait partager un fichier ;
       · par un téléchargement, partout.
     Comment : la fiche (le même HTML qu'avant) est mise en page dans une
     iframe hors écran, à la largeur utile d'une page A4 ; on la découpe en
     pages SANS couper une ligne, une image ou un encadré (voir coupures()),
     chaque page est photographiée (html2canvas-pro) et posée dans un PDF A4
     (jsPDF). Le texte du PDF est donc une image : lisible, imprimable,
     annotable, pas sélectionnable — c'est le prix de l'indépendance vis-à-vis
     du navigateur.
     Les deux bibliothèques sont HÉBERGÉES dans le dépôt (assets/js/vendor,
     licence MIT) et chargées au premier clic seulement : rien ne part vers
     un CDN, rien ne pèse sur les pages tant qu'on ne demande pas sa fiche.
     Deux gestes, pas un : « Préparer » puis « Enregistrer ». Safari refuse
     une feuille de partage ouverte plusieurs secondes après le toucher. */
  var MM_PX = 96/25.4;                       /* 1 mm en px CSS */
  var PDF_MARGE_X = 11, PDF_MARGE_Y = 12;    /* mm, comme l'ancien @page */
  var PDF_L = 210 - 2*PDF_MARGE_X, PDF_H = 297 - 2*PDF_MARGE_Y - 6;  /* 6 mm pour le pied */
  var LARGEUR_PX = Math.round(PDF_L*MM_PX);
  var HAUTEUR_PX = Math.floor(PDF_H*MM_PX);
  var libsPdf = null;
  function chargerScript(src){
    return new Promise(function(ok, ko){
      var s=document.createElement('script'); s.src=src; s.async=true;
      s.onload=ok; s.onerror=function(){ ko(new Error('chargement impossible : '+src)); };
      document.head.appendChild(s);
    });
  }
  function bibliothequesPdf(){
    if(!libsPdf){
      var moi=document.querySelector('script[src*="sequence-snt.js"]');
      var base=moi ? moi.src.replace(/sequence-snt\.js.*$/,'') : '../assets/js/';
      libsPdf=Promise.all([
        window.html2canvas ? 0 : chargerScript(base+'vendor/html2canvas-pro-2.5.1.min.js'),
        (window.jspdf && window.jspdf.jsPDF) ? 0 : chargerScript(base+'vendor/jspdf-4.2.1.umd.min.js')
      ]).catch(function(e){ libsPdf=null; throw e; });
    }
    return libsPdf;
  }

  /* Où couper : jamais au milieu d'une ligne de texte, d'une image, d'un
     schéma, d'une ligne de tableau ni d'un encadré qui tient sur une page.
     Les candidats sont les bas d'éléments et de lignes ; on garde le plus
     bas qui ne tombe dans aucun intervalle interdit. Un titre de section
     resté seul en bas de page part avec ce qui le suit. */
  function coupures(doc, racine){
    var org=racine.getBoundingClientRect().top, total=racine.scrollHeight;
    var interdits=[], candidats=[total];
    function bloc(r, insecable){
      var h=r.bottom-r.top; if(h<=0) return;
      var t=r.top-org, b=r.bottom-org;
      candidats.push(Math.ceil(b));
      if(insecable && h<HAUTEUR_PX*0.9) interdits.push([t,b]);
    }
    var INSECABLE='img,svg,figure,tr,.e,.r,.fx-fig,.fx-cote,.fx-imgs,.fx-cadre,.fx-train li,.bc,.reac,.depot,.el,h1,h2,h3';
    Array.prototype.forEach.call(racine.querySelectorAll('*'),function(el){
      if(el.closest('svg') && el.tagName.toLowerCase()!=='svg') return;
      bloc(el.getBoundingClientRect(), el.matches(INSECABLE));
    });
    /* les lignes de texte, une à une */
    var w=doc.createTreeWalker(racine, 4 /* NodeFilter.SHOW_TEXT */), n, rg=doc.createRange();
    while((n=w.nextNode())){
      if(!n.nodeValue.trim()) continue;
      rg.selectNodeContents(n);
      Array.prototype.forEach.call(rg.getClientRects(),function(r){ bloc(r, true); });
    }
    var titres=Array.prototype.map.call(racine.querySelectorAll('h2'),function(h){
      var r=h.getBoundingClientRect(); return [r.top-org, r.bottom-org];
    });
    candidats.sort(function(a,b){ return a-b; });
    function libre(y){ return !interdits.some(function(i){ return i[0]<y-0.5 && y+0.5<i[1]; }); }
    var cuts=[], debut=0;
    while(total-debut>HAUTEUR_PX){
      var lim=debut+HAUTEUR_PX, y=0;
      for(var k=candidats.length-1;k>=0;k--){
        var c=candidats[k];
        if(c>lim) continue;
        if(c<=debut+HAUTEUR_PX*0.35) break;
        if(libre(c)){ y=c; break; }
      }
      if(!y) y=lim;                         /* rien de propre : on coupe net */
      /* un titre orphelin en bas de page descend sur la suivante */
      titres.forEach(function(t){ if(t[1]<=y && y-t[1]<40 && t[0]>debut+HAUTEUR_PX*0.35) y=Math.floor(t[0])-2; });
      cuts.push([debut, y]); debut=y;
    }
    cuts.push([debut, total]);
    return cuts;
  }

  function fichePdf(sec, avancer){
    var html=ficheHTML(sec);
    /* la mise en page « impression » de la fiche, sans marges : jsPDF les pose */
    html=html.replace('</head>','<style>body{background:#fff!important}'+
      '.page{box-shadow:none!important;margin:0!important;max-width:none!important;width:'+LARGEUR_PX+'px;padding:0!important;border-radius:0!important}'+
      '.barre,.aide{display:none!important}'+
      /* html2canvas colle la puce au texte : on la dessine nous-mêmes */
      '.page ul{list-style:none}.page ul>li{position:relative}'+
      '.page ul>li::before{content:"•";position:absolute;left:-13px;top:0}</style></head>');
    var ifr=document.createElement('iframe');
    ifr.setAttribute('aria-hidden','true'); ifr.tabIndex=-1;
    ifr.style.cssText='position:fixed;left:-12000px;top:0;width:'+(LARGEUR_PX+40)+'px;height:'+HAUTEUR_PX+'px;border:0;visibility:hidden';
    document.body.appendChild(ifr);
    function nettoyer(){ if(ifr.parentNode) ifr.parentNode.removeChild(ifr); }
    return bibliothequesPdf().then(function(){
      return new Promise(function(ok){
        ifr.onload=ok;
        ifr.srcdoc=html;
      });
    }).then(function(){
      var doc=ifr.contentDocument;
      var imgs=Array.prototype.filter.call(doc.images,function(i){ return !i.complete; });
      return Promise.all(imgs.map(function(i){ return new Promise(function(ok){ i.onload=i.onerror=ok; }); }))
        .then(function(){ return doc.fonts && doc.fonts.ready; });
    }).then(function(){
      var doc=ifr.contentDocument, page=doc.querySelector('.page');
      var tranches=coupures(doc, page);
      /* les liens (vidéos, documents) : la page est une image, on repose
         par-dessus des zones cliquables aux mêmes endroits */
      var org=page.getBoundingClientRect();
      var liens=[];
      Array.prototype.forEach.call(page.querySelectorAll('a[href^="http"]'),function(a){
        Array.prototype.forEach.call(a.getClientRects(),function(r){
          liens.push({url:a.href, x:r.left-org.left, y:r.top-org.top, l:r.width, h:r.height});
        });
      });
      var jsPDF=window.jspdf.jsPDF;
      var pdf=new jsPDF({unit:'mm', format:'a4', compress:true});
      pdf.setProperties({title: doc.title || 'Fiche', creator: 'Site de M. Van Hoorde'});
      /* une fenêtre de la hauteur d'une tranche, qui fait glisser la page */
      var fen=doc.createElement('div');
      fen.style.cssText='position:relative;overflow:hidden;background:#fff;width:'+LARGEUR_PX+'px';
      page.parentNode.insertBefore(fen, page); fen.appendChild(page);
      page.style.position='relative';
      var i=0;
      function suivante(){
        if(i>=tranches.length) return Promise.resolve();
        var t=tranches[i];
        if(avancer) avancer(i+1, tranches.length);
        fen.style.height=(t[1]-t[0])+'px';
        page.style.top=(-t[0])+'px';
        return window.html2canvas(fen,{scale:2, backgroundColor:'#ffffff', useCORS:true, logging:false,
                                       windowWidth:LARGEUR_PX+40, windowHeight:Math.max(HAUTEUR_PX, t[1]-t[0])})
          .then(function(cv){
            if(i>0) pdf.addPage();
            pdf.addImage(cv.toDataURL('image/jpeg',0.86),'JPEG',PDF_MARGE_X,PDF_MARGE_Y,PDF_L,(t[1]-t[0])/MM_PX,undefined,'FAST');
            pdf.setFontSize(8); pdf.setTextColor(139,151,173);
            pdf.text((i+1)+' / '+tranches.length, 210-PDF_MARGE_X, 297-7, {align:'right'});
            liens.forEach(function(L){
              if(L.y<t[0] || L.y+L.h>t[1]) return;
              pdf.link(PDF_MARGE_X+L.x/MM_PX, PDF_MARGE_Y+(L.y-t[0])/MM_PX, L.l/MM_PX, L.h/MM_PX, {url:L.url});
            });
            i++;
            return suivante();
          });
      }
      return suivante().then(function(){ return pdf.output('blob'); });
    }).then(function(b){ nettoyer(); return b; }, function(e){ nettoyer(); throw e; });
  }

  function nomFichePdf(sec){
    var bout=function(t){ return String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'')
      .toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); };
    var num=sec.getAttribute('data-seance') || (sec.querySelector('.seance-head .s-num')||{}).textContent || '';
    return ('fiche-'+bout(ficheTheme()).slice(0,40)+(num?'-seance-'+bout(num):'')).replace(/-+/g,'-')+'.pdf';
  }

  /* La fenêtre « Ta fiche » : préparation, puis les façons de l'enregistrer */
  function downloadFiche(sec){
    var nom=nomFichePdf(sec);
    openModal('📄','Ta fiche de séance',
      '<div class="fpdf"><p class="fpdf-etat" data-fpdf-etat>Préparation de ta fiche…</p>'+
      '<div class="fpdf-jauge" aria-hidden="true"><i data-fpdf-jauge></i></div>'+
      '<div class="fpdf-actions" data-fpdf-actions hidden></div></div>',
      [{label:'Fermer',cls:'ghost'}]);
    var etat=document.querySelector('[data-fpdf-etat]'), jauge=document.querySelector('[data-fpdf-jauge]');
    var zone=document.querySelector('[data-fpdf-actions]');
    function avancer(k,n){
      if(etat) etat.textContent='Préparation de ta fiche… page '+k+' sur '+n;
      if(jauge) jauge.style.width=Math.round(100*(k-0.5)/n)+'%';
    }
    function ecran(){
      var b=document.createElement('button'); b.type='button'; b.className='fpdf-ecran';
      b.textContent='Voir la fiche à l’écran, pour l’imprimer depuis un ordinateur';
      b.addEventListener('click',function(){ ouvrirFicheEcran(sec); });
      return b;
    }
    fichePdf(sec, avancer).then(function(blob){
      if(!zone || !zone.isConnected) return;
      var fichier=null;
      try{ fichier=new File([blob], nom, {type:'application/pdf'}); }catch(e){}
      var partage = !!(fichier && navigator.canShare && navigator.share && navigator.canShare({files:[fichier]}));
      var url=URL.createObjectURL(blob);
      var pages=(etat.textContent.match(/sur (\d+)/)||[])[1];
      etat.innerHTML='✅ Ta fiche est prête'+(pages?' — '+pages+(pages>1?' pages':' page'):'')+'.';
      if(jauge) jauge.parentNode.hidden=true;
      zone.hidden=false;
      if(partage){
        var p=document.createElement('button'); p.type='button'; p.className='btn dl';
        p.textContent='📤 Enregistrer ma fiche';
        p.addEventListener('click',function(){
          navigator.share({files:[fichier], title:nom}).catch(function(e){
            if(e && e.name==='AbortError') return;      /* l'élève a fermé la feuille */
            aide.innerHTML='Le partage n’a pas marché. Utilise plutôt «&nbsp;Télécharger le PDF&nbsp;».';
          });
        });
        zone.appendChild(p);
      }
      var a=document.createElement('a'); a.className='btn'+(partage?' ghost':' dl');
      a.href=url; a.download=nom; a.textContent='📥 Télécharger le PDF';
      zone.appendChild(a);
      var aide=document.createElement('p'); aide.className='fpdf-aide';
      aide.innerHTML = partage
        ? 'Touche <b>Enregistrer ma fiche</b>, puis <b>«&nbsp;Enregistrer dans Fichiers&nbsp;»</b> et choisis ton dossier <b>OneDrive</b>. Tu peux aussi l’ouvrir directement dans l’app OneDrive.'
        : 'Le PDF arrive dans tes <b>Téléchargements</b>&nbsp;: dépose-le ensuite dans ton dossier <b>OneDrive</b>.';
      zone.appendChild(aide);
      zone.appendChild(ecran());
    }).catch(function(e){
      if(!zone || !zone.isConnected) return;
      if(etat) etat.innerHTML='⚠️ Ta fiche n’a pas pu être préparée en PDF sur cet appareil.';
      if(jauge) jauge.parentNode.hidden=true;
      zone.hidden=false;
      var p=document.createElement('p'); p.className='fpdf-aide';
      p.textContent='Ouvre-la à l’écran à la place, et préviens ton professeur avec le bouton « J’ai vu un bug ».';
      zone.appendChild(p); zone.appendChild(ecran());
      try{ console.warn('fiche PDF :', e); }catch(_){}
    });
  }

  /* l'ancienne fiche, dans un onglet, avec son bouton d'impression : le
     secours, et le chemin d'un ordinateur relié à une imprimante */
  function ouvrirFicheEcran(sec){
    var html=ficheHTML(sec);
    var w=null;
    try{ w=window.open('','_blank'); }catch(e){ w=null; }
    if(w && w.document){
      w.document.open(); w.document.write(html); w.document.close();
      try{ w.focus(); }catch(e){}
      return;
    }
    /* onglet bloqué : on retombe sur un fichier, ouvrable puis imprimable */
    var title=seanceTitle(sec);
    var blob=new Blob([html],{type:'text/html'});
    var url=URL.createObjectURL(blob); var a=document.createElement('a');
    var slug=title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40);
    a.href=url; a.download='ma-fiche-'+(slug||'snt')+'.html';
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  }

  /* barre d'actions (télécharger la fiche) à la fin de chaque séance à valider.
     <body data-fiche="non"> retire la fiche de la page — barre, fin de séance,
     messages — sans rien retirer d'autre : l'interrupteur d'une page dont la
     fiche n'est pas encore relue (ES 1re, 13/09/2026). */
  var SANS_FICHE = document.body.getAttribute('data-fiche')==='non';
  /* …ou d'une seule séance : <section class="seance" data-fiche="non"> (la
     séance de révision de la nucléosynthèse n'a pas de fiche, 03/10/2026) */
  function sansFiche(sec){ return SANS_FICHE || sec.getAttribute('data-fiche')==='non'; }
  document.querySelectorAll('.seance').forEach(function(sec){
    if(!sec.querySelector('[data-gate]') && !sec.hasAttribute('data-facultative')) return;
    /* Plus de « Recommencer » de séance (28/11/2026, décision de Loïc) : il
       effaçait tout pour refaire un exercice, et laissait repiocher le sujet
       de la frise de l'IA. Chaque texte à trous et chaque jeu de menus a
       désormais son « ↺ Refaire » ; le QCM a son « Refaire le QCM ». La
       barre ne porte plus que la fiche : sans fiche, pas de barre. */
    if(sansFiche(sec)) return;
    var host=sec.querySelector('.lockable'); if(!host) return;
    var bar=document.createElement('div'); bar.className='seance-actions';
    bar.innerHTML = '<span class="sa-label">💾 Ta fiche de séance en PDF, à enregistrer sur ton OneDrive.</span>';
    var dl=document.createElement('button'); dl.className='btn dl sm'; dl.textContent='📄 Ma fiche (PDF)';
    dl.addEventListener('click',function(){downloadFiche(sec);});
    bar.appendChild(dl);
    bar.hidden=true;              /* révélée par majBarreFiche() — voir T0-5 */
    host.appendChild(bar);
  });

  /* pop-up de fin de séance */
  function onSeanceComplete(sec){
    var title=seanceTitle(sec);
    var rows=[]; sec.querySelectorAll('[data-step].is-done .step-title').forEach(function(t){rows.push(t.textContent.trim());});
    var recap='<div class="recap">'+rows.map(function(t){return '<div class="ri"><span>'+t+'</span><b>✓</b></div>';}).join('')+'</div>';
    /* Les « pour aller plus loin » restants sont nommés : facultatifs, ils
       n'empêchent pas la séance d'être finie — l'élève doit le lire ici. */
    var plus=[]; sec.querySelectorAll('[data-step]:not(.is-done) .bonus-wrap .ix').forEach(function(x){plus.push(x.textContent.trim());});
    if(plus.length) recap+='<p style="margin:8px 0 0;font-size:14px;color:var(--ink-soft)">🔭 Il reste '+
      (plus.length>1?'les « pour aller plus loin » '+plus.join(' et '):'le « pour aller plus loin » '+plus[0])+
      ' : facultatif, il ne compte pas dans ta progression. Ouvre-le si tu as envie d’en savoir plus.</p>';
    if(sansFiche(sec)){
      openModal('🎉','Séance terminée — bravo !',
        recap+'<p style="margin-top:2px">Tu as validé toute la séance.</p>',
        [{label:'Continuer',cls:'ghost'}]);
      return;
    }
    openModal('🎉','Séance terminée — bravo !',
      recap+'<p style="margin-top:2px">Tu as validé toute la séance. Enregistre ta fiche PDF sur ton OneDrive.</p>',
      [{label:'📄 Ma fiche (PDF)',cls:'dl',close:false,fn:function(){downloadFiche(sec);}},
       {label:'Continuer',cls:'ghost'}]);
  }

  refresh();
})();

/* ============================================================
   MOTEURS V2 — arbitrages Loïc du 21/07/2026
   Ce bloc s'ajoute au JS d'origine sans le remplacer.
   Aucune donnée en localStorage : tout vit en mémoire, et part
   en base via progression.js pour les réponses rédigées.
   ============================================================ */
(function(){
'use strict';
var $  = function(s,r){return (r||document).querySelector(s);};
var $$ = function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};

/* ---------- 0. Utilitaires ---------- */
function normaliser(t){
  var base = (t||'').toString().toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'')     // accents
    .replace(/[’']/g,' ').replace(/[^a-z0-9]+/g,' ')      // ponctuation, tirets
    .replace(/\s+/g,' ').trim();
  /* Les mots vides ne partent que s'il reste quelque chose après. « D » (le
     routeur de la table de routage, en 5.4) et « une » (la trilatération de
     t5) SONT des réponses attendues, et cette liste les vidait : le
     vérificateur lisait alors une case non remplie, et le .filter(Boolean)
     supprimait au passage la réponse attendue elle-même. L'élève qui avait
     juste était marqué faux, systématiquement. Corrigé le 22/08/2026.
     La tolérance, elle, ne bouge pas : seuil() rend 0 pour tout mot de
     quatre lettres ou moins, donc « A » ne passera jamais pour « D ». */
  var sans = base
    .replace(/\b(le|la|les|l|un|une|des|du|de|d|the)\b/g,' ')
    .replace(/\s+/g,' ').trim();
  return sans || base;
}
function distance(a,b){                                    // Levenshtein
  if(a===b) return 0;
  var m=a.length,n=b.length,i,j,prev=[],cur=[];
  if(!m) return n; if(!n) return m;
  for(j=0;j<=n;j++) prev[j]=j;
  for(i=1;i<=m;i++){
    cur[0]=i;
    for(j=1;j<=n;j++){
      cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
    }
    prev=cur.slice();
  }
  return prev[n];
}
function seuil(mot){
  /* Aucune tolérance là où une faute d'une lettre change la réponse :
     dates, nombres, et lettres de table de routage. */
  if(/^[0-9]+$/.test(mot)) return 0;
  if(mot.length<=4) return 0;
  return mot.length<=7?1:2;
}

/* ---------- Défiler vers un élément, après recalcul de la page ----------
   Piège rencontré le 01/08/2026 : scrollIntoView() appelé JUSTE après
   avoir démasqué une étape visait sa position d'AVANT — l'étape était
   encore à hauteur nulle, et replierFaites() venait en plus de
   raccourcir la page au-dessus. Résultat : on arrivait trop bas, le
   haut du cadre passait sous la barre.
   Deux frames d'attente : la première laisse le navigateur appliquer
   les changements de classe, la seconde le laisse recalculer la mise
   en page. Le décalage sous la barre, lui, vient de scroll-margin-top
   (CSS) — on ne le recalcule pas ici, sinon il y aurait deux vérités. */
function defilerVers(el, doux){
  if(!el) return;
  var aller=function(){
    el.scrollIntoView({behavior: doux===false ? 'auto' : 'smooth', block:'start'});
  };
  if(window.requestAnimationFrame){
    requestAnimationFrame(function(){ requestAnimationFrame(aller); });
  } else setTimeout(aller,60);
}
/* Exposée : le bouton « voir la correction » de la frise vit dans une AUTRE
   IIFE de ce fichier et l'appelait sans la voir — « defilerVers is not
   defined » à chaque clic, et aucun défilement vers la correction. Trouvé au
   navigateur le 22/08/2026, en vérifiant le lot E2 ; le défaut est antérieur. */
window.defilerVers = defilerVers;

/* Le bouton « Étape suivante » se place sous la DERNIÈRE ÉTAPE
   RÉVÉLÉE, pas en bas de la séance. Tant que les étapes à venir
   étaient en display:none, les deux revenaient au même ; depuis
   qu'elles s'affichent en lignes fantômes, le bouton se retrouvait
   sous une pile de lignes grises, très loin du travail en cours. */
function placerBoutonSuivant(sec){
  var bt=sec.querySelector('.step-suivant'); if(!bt) return;
  var cache=sec.querySelectorAll('.step.masque');
  if(!cache.length){ bt.style.display='none'; return; }
  bt.style.display='flex';
  var premier=cache[0];
  if(premier.parentNode===bt.parentNode && premier.previousElementSibling!==bt)
    bt.parentNode.insertBefore(bt,premier);
}

/* ---------- 0 bis. Vidéos : rien ne part avant le clic (24/08/2026) ----------
   Mesuré au navigateur : une <iframe> YouTube, même en mode nocookie et même
   dans une étape encore masquée, contacte fonts.gstatic.com, google.com et
   googleapis.com DÈS l'ouverture de la page. Autrement dit, l'adresse IP de
   chaque élève partait chez Google à la seconde où il arrivait sur le cours,
   sans qu'aucune vidéo n'ait été lancée — exactement ce que la règle des
   polices auto-hébergées interdit ailleurs sur le site.
   On garde donc l'iframe en attente dans un data-src, derrière une affiche
   locale. Un clic, et seulement un clic, charge la vidéo. */
/* RETOUR PROVISOIRE À YOUTUBE (15/11/2026). Mesuré ce jour : les 25 liens
   OneDrive de la table videos (041) renvoient vers la connexion Microsoft
   (403 sans compte) — le OneDrive du lycée n'accorde pas les liens
   « toute personne », et Loïc ne veut pas les ouvrir. Tant que le service
   informatique n'a pas proposé d'hébergement, un <video data-video> qui
   porte un data-yt se lit chez YouTube (lecteur nocookie, au clic). Remettre
   false ici rebranche OneDrive sans toucher aux pages. */
var VIDEOS_PAR_YOUTUBE=true;
function videosVersYoutube(){
  if(!VIDEOS_PAR_YOUTUBE) return;
  $$('video[data-video][data-yt]').forEach(function(v){
    var id=v.getAttribute('data-yt'); if(!/^[\w-]{11}$/.test(id)) return;
    var debut=parseInt(v.getAttribute('data-debut')||'0',10)||0;
    var f=document.createElement('iframe');
    f.setAttribute('data-src','https://www.youtube-nocookie.com/embed/'+id+(debut?'?start='+debut:''));
    ['title','height','data-chaine','data-chaine-url'].forEach(function(a){
      if(v.hasAttribute(a)) f.setAttribute(a,v.getAttribute(a));
    });
    f.setAttribute('allowfullscreen','');
    v.parentNode.replaceChild(f,v);
  });
}
function initVideos(){
  videosVersYoutube();
  /* Le src est déclaré en data-src dans les pages : sans cela le navigateur
     lance la requête avant même que ce code ne s'exécute, et la fuite a lieu
     quand même. */
  $$('iframe[data-src]').forEach(function(f){
    var src=f.getAttribute('data-src'); if(!src) return;
    var h=f.getAttribute('height')||'315';
    var son=/radiofrance/.test(src);
    var yt=/youtube(-nocookie)?\.com\/embed\//.test(src);
    var quoi=son?'l\'écoute':'la vidéo', chez=son?'Radio France':'YouTube';
    var aff=document.createElement('button');
    aff.type='button'; aff.className='video-affiche'+(son?' son':'');
    aff.style.height=(parseInt(h,10)||315)+'px';
    aff.setAttribute('aria-label','Lancer '+quoi+' — elle se charge chez '+chez+' au moment du clic');
    aff.innerHTML='<span class="va-play" aria-hidden="true">'+(son?'🎧':'▶')+'</span>'+
      '<span class="va-txt">'+(son?'Lancer l\'écoute':'Lire la vidéo')+'</span>'+
      '<span class="va-note">Hébergée par '+chez+'&nbsp;: rien n\'est chargé chez eux tant que tu n\'as pas cliqué.</span>';
    aff.addEventListener('click',function(){
      var i=document.createElement('iframe');
      /* YouTube (24/09/2026, retour de DigiView au lecteur YouTube) :
         · autoplay=1 — le clic sur l'affiche EST le geste de lecture ; sans
           lui, l'élève devait cliquer une seconde fois dans le lecteur, où le
           titre et « Regarder sur YouTube » l'envoient hors du site ;
         · rel=0 — les suggestions de fin restent sur la même chaîne ;
         · referrerpolicy déclaré — privé de referrer, YouTube refuse la
           lecture intégrée (« erreur 153 ») et renvoie vers son site. Ce
           réglage ne transmet que le DOMAINE du site, jamais l'URL de la
           page (même correctif que la cloche à vide en PC, A2-5). */
      i.src = yt ? src+(src.indexOf('?')<0?'?':'&')+'autoplay=1&rel=0' : src;
      i.height=h; i.frameBorder='0'; i.allowFullscreen=true;
      i.title=f.getAttribute('title')||'Vidéo';
      i.setAttribute('referrerpolicy','strict-origin-when-cross-origin');
      i.setAttribute('allow','accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; fullscreen');
      aff.parentNode.replaceChild(i,aff);
    });
    f.parentNode.replaceChild(aff,f);
    if(yt){
      var m=src.match(/embed\/([\w-]{11})(?:\?.*start=(\d+))?/);
      if(m) poserCredit(aff,f,m[1],m[2],'');
    }
  });

  /* --- Vidéos téléchargées en MP4 sur le OneDrive du lycée (03/10/2026) ---
     YouTube est bloqué au lycée : Loïc dépose les vidéos sur le OneDrive de
     l'établissement et en partage le lien « toute personne disposant du
     lien ». Patron dans la page :
       <video data-src="LIEN-DE-PARTAGE&download=1" data-debut="171"
              data-yt="6j-pY_QjYRU" data-chaine="…" data-chaine-url="…"
              data-onedrive="LIEN-DE-PARTAGE" title="…" height="315"></video>
     Lecteur natif du navigateur. Même règle que pour l'iframe : rien ne part
     chez Microsoft avant le clic. Le lecteur SharePoint intégré (embed.aspx)
     a été écarté : mesuré le 03/10, il exige une connexion et refuse
     l'affichage dans une page extérieure (X-Frame-Options, frame-ancestors). */
  /* LIEN EN BASE (12/11/2026, bdd/schema/041) : <video data-video="clé">
     ne porte plus le lien OneDrive — le dépôt est public. Au clic, le
     lien se lit dans la table videos (comptes connectés seulement) ;
     sans lui, on renvoie au lien YouTube du crédit. */
  $$('video[data-src],video[data-video]').forEach(function(v){
    var src=v.getAttribute('data-src'), cleV=v.getAttribute('data-video');
    if(!src && !cleV) return;
    var h=v.getAttribute('height')||'315';
    var debut=parseInt(v.getAttribute('data-debut')||'0',10)||0;
    var aff=document.createElement('button');
    aff.type='button'; aff.className='video-affiche';
    aff.style.height=(parseInt(h,10)||315)+'px';
    aff.setAttribute('aria-label','Lancer la vidéo — elle se charge depuis le OneDrive du lycée au moment du clic');
    aff.innerHTML='<span class="va-play" aria-hidden="true">▶</span>'+
      '<span class="va-txt">Lire la vidéo</span>'+
      '<span class="va-note">Hébergée sur le OneDrive du lycée&nbsp;: rien n\'est chargé tant que tu n\'as pas cliqué.</span>';
    function panne(apres, txt){
      var p=document.createElement('p');
      p.className='video-panne'; p.textContent=txt;
      if(apres.parentNode) apres.parentNode.insertBefore(p,apres.nextSibling);
    }
    aff.addEventListener('click',function(){
      if(src) return lire(src);
      if(aff.dataset.attente) return;
      aff.dataset.attente='1';
      var txtV=aff.querySelector('.va-txt'); if(txtV) txtV.textContent='Chargement…';
      var B=window.Progression;
      var demande=(B && B.lienVideo) ? B.lienVideo(cleV) : Promise.resolve(null);
      demande.then(function(url){
        delete aff.dataset.attente;
        if(txtV) txtV.textContent='Lire la vidéo';
        if(!url){
          if(!aff.nextElementSibling || !aff.nextElementSibling.classList.contains('video-panne'))
            panne(aff,'La vidéo du lycée s’ouvre aux élèves connectés. Connecte-toi, ou ouvre-la avec le lien juste en dessous.');
          return;
        }
        var nx=aff.nextElementSibling; if(nx && nx.classList.contains('video-panne')) nx.remove();
        lire(url+(/[?&]download=1/.test(url)?'':(url.indexOf('?')<0?'?':'&')+'download=1'));
      }).catch(function(){ delete aff.dataset.attente; if(txtV) txtV.textContent='Lire la vidéo'; });
    });
    function lire(adresse){
      var l=document.createElement('video');
      l.controls=true; l.setAttribute('playsinline',''); l.preload='auto';
      l.className='video-od'; l.title=v.getAttribute('title')||'Vidéo';
      l.src=adresse+(debut?'#t='+debut:'');
      l.addEventListener('error',function(){
        var p=document.createElement('p');
        p.className='video-panne';
        p.textContent='La vidéo ne se charge pas ici. Ouvre-la avec un des liens juste en dessous.';
        if(l.parentNode) l.parentNode.insertBefore(p,l.nextSibling);
      },{once:true});
      aff.parentNode.replaceChild(l,aff);
      var pr=l.play&&l.play(); if(pr&&pr.catch) pr.catch(function(){});
    }
    v.parentNode.replaceChild(aff,v);
    poserCredit(aff,v,v.getAttribute('data-yt'),debut,v.getAttribute('data-onedrive'));
  });
}

/* Crédit sous chaque vidéo (règle du 03/10/2026) : le lien vers la vidéo
   d'origine et vers la chaîne de son auteur — le créateur est nommé, et le
   lien YouTube sert de secours. Les attributs vivent sur le lecteur ; une
   page qui pose déjà son .video-credit à la main n'en reçoit pas un second. */
function poserCredit(apres,src,yt,debut,onedrive){
  var nx=apres.nextElementSibling;
  if(!apres.parentNode || (nx && nx.classList.contains('video-credit'))) return;
  var chaine=src.getAttribute('data-chaine'), url=src.getAttribute('data-chaine-url');
  var morceaux=[];
  function lien(href,txt){
    var a=document.createElement('a'); a.href=href; a.textContent=txt;
    a.target='_blank'; a.rel='noopener noreferrer'; return a;
  }
  if(onedrive) morceaux.push(lien(onedrive,'Ouvrir sur OneDrive'));
  if(yt) morceaux.push(lien('https://www.youtube.com/watch?v='+yt+(debut?'&t='+debut+'s':''),'Voir sur YouTube'));
  if(chaine) morceaux.push(url ? lien(url,'Chaîne : '+chaine) : document.createTextNode('Chaîne : '+chaine));
  if(!morceaux.length) return;
  var p=document.createElement('p'); p.className='video-credit';
  morceaux.forEach(function(m,i){
    if(i) p.appendChild(document.createTextNode(' · '));
    p.appendChild(m);
  });
  apres.parentNode.insertBefore(p,apres.nextSibling);
}

/* ---------- 1. Révélation séquentielle des étapes ----------
   Sauf sur une page qui déclare data-etapes="ouvertes" (outils transversaux
   de PC) : un outil de méthode n'a pas de parcours — on y entre par la notion
   qu'on cherche, en novembre comme en juin. Toutes ses étapes sont donc
   visibles dès l'arrivée, sans bouton « Étape suivante ». Le reste du moteur
   (validation, barre de progression, enregistrement) ne bouge pas.
   Voir _modeles/CONSIGNES-outil-PC.md. */
function initReveal(){
  var toutOuvert = document.body.getAttribute('data-etapes')==='ouvertes';
  $$('.seance').forEach(function(sec){
    var pas=$$('.step',sec);
    if(pas.length<2) return;
    /* dataset.reveal atteste que le moteur est passé : les pages s'en servent
       comme garde-fou, il se pose donc dans les deux cas. */
    if(toutOuvert){ sec.dataset.reveal='1'; return; }
    pas.forEach(function(p,i){ if(i>0) p.classList.add('masque'); });
    var bt=document.createElement('div');
    bt.className='step-suivant';
    bt.innerHTML='<button type="button">Étape suivante ↓</button>';
    var dernier=pas[pas.length-1];
    dernier.parentNode.insertBefore(bt, dernier.nextSibling);
    bt.querySelector('button').addEventListener('click',function(){
      var cache=$$('.step.masque',sec);
      if(!cache.length) return;
      replierFaites(sec);          /* on passe à la suite : le fait se replie */
      cache[0].classList.remove('masque');
      /* un « pour aller plus loin » arrive déplié : le bouton promettait
         l'étape suivante et ne montrait qu'un bandeau fermé (03/10/2026) */
      var bw=$('[data-bonus]',cache[0]), bh=bw&&$('[data-bonus-toggle]',bw);
      if(bh && !bw.classList.contains('open')) bh.click();
      defilerVers(cache[0]);
      placerBoutonSuivant(sec);
      majBarre();
      /* La barre de fiche vit dans un autre bloc du fichier, qui ne voit
         pas cette fonction : on l'avertit par un événement. */
      document.dispatchEvent(new CustomEvent('etape-revelee'));
    });
    sec.dataset.reveal='1';
    placerBoutonSuivant(sec);
  });
  /* Le masquage initial se pose ICI, donc APRÈS le premier refresh() du bloc
     précédent : sans cet avertissement, la barre de fiche resterait visible
     au chargement, calculée sur un fil où rien n'était encore masqué. */
  document.dispatchEvent(new CustomEvent('etape-revelee'));
}
/* le mode enseignant ouvre tout d'un coup */
function toutRevel(on){
  /* Quitter le mode enseignant remasque la suite — sauf là où rien n'a jamais
     été masqué (data-etapes="ouvertes"). */
  var toutOuvert = document.body.getAttribute('data-etapes')==='ouvertes';
  $$('.step').forEach(function(p){ p.classList.toggle('masque',!toutOuvert && !on && p.dataset.dejaVu!=='1'); });
  if(on) $$('.step').forEach(function(p){ p.classList.remove('masque','replie'); });
  if(typeof majLignes==='function') majLignes();
  $$('.seance').forEach(placerBoutonSuivant);
  document.dispatchEvent(new CustomEvent('etape-revelee'));
}

/* ---------- 1bis. Compteur d'étapes des séances repliées ---------- */
function compteurSeances(){
  $$('.seance').forEach(function(sec){
    var ban=$('.lock-banner',sec); if(!ban || $('.compte',ban)) return;
    var n=$$('.step',sec).length;
    var e=document.createElement('span'); e.className='compte';
    e.textContent=n+' étape'+(n>1?'s':'');
    ban.appendChild(e);
  });
}

/* ---------- 1ter. Échelle d'évaluabilité (spec §13.2) ----------
   ★★ à savoir · ★ à savoir faire · ○ support · ✦ bonus · — non évalué.
   Le niveau se déduit de la nature du bloc ; data-niv permet de forcer. */
var NIVEAUX={
  savoir:      {m:'★★', l:'à savoir'},
  faire:       {m:'★',  l:'à savoir faire'},
  support:     {m:'○',  l:'support'},
  bonus:       {m:'✦',  l:'bonus'},
  nonevalue:   {m:'—',  l:'non évalué'}
};
function etiquetteNiveau(cle){
  var n=NIVEAUX[cle]; if(!n) return null;
  var e=document.createElement('span');
  e.className='niv niv-auto'; e.dataset.niveau=cle;
  e.innerHTML=n.m+' <b>'+n.l+'</b>';
  return e;
}
function niveauDeBloc(el){
  if(el.dataset.niv) return el.dataset.niv;
  if(el.classList.contains('retain')) return 'savoir';
  if(el.classList.contains('glosmot')) return 'savoir';
  if(el.classList.contains('france-box')) return 'bonus';
  if(el.classList.contains('bonus-wrap')) return 'bonus';
  if(el.classList.contains('perso-box')) return 'nonevalue';
  if(el.classList.contains('poste')) return 'support';
  if(el.classList.contains('qcmbox')) return 'faire';
  if(el.classList.contains('field')) return 'faire';
  if(el.classList.contains('doc-table')) return 'support';
  return null;
}
function initEvaluabilite(){
  /* 1. les intitulés de bloc portent déjà la grammaire de la séquence */
  $$('.block-label').forEach(function(lab){
    if($('.niv',lab)) return;
    if(lab.closest('.bonus-wrap')) return;
    var t=lab.textContent.toLowerCase(), cle=null;
    /* « Poste de visionnage » et « Poste d'écoute » ne matchaient rien ici :
       le bloc retombait en branche 2 et récoltait une pastille qui pendait
       dans son coin bas-droit, alors qu'il a un intitulé juste au-dessus.
       Ancré en tête, comme ^doc : les cinq intitulés du dépôt commencent
       par « Poste », et rien d'autre ne doit basculer en support par
       simple présence du mot. Corrigé le 22/08/2026. */
    if(/^doc|^poste|illustration|vidéo|video|podcast|schéma|schema|ressource/.test(t)) cle='support';
    else if(/à retenir|a retenir/.test(t)) cle='savoir';
    else if(/vocabulaire|glossaire|dictionnaire/.test(t)) cle='savoir';
    else if(/exercice|vérifie|verifie|associe|fais glisser|remets|complète|complete|entraîne|entraine|teste/.test(t)) cle='faire';
    if(cle){ var e=etiquetteNiveau(cle); if(e){ e.style.marginLeft='8px'; lab.appendChild(e); } }
  });
  /* 2. les blocs sans intitulé reçoivent une pastille dans leur coin */
  $$('.retain,.glosmot,.france-box,.bonus-wrap,.perso-box,.poste,.qcmbox,.field').forEach(function(el){
    if($('.niv',el)) return;
    if(el.previousElementSibling && el.previousElementSibling.classList &&
       el.previousElementSibling.classList.contains('block-label') &&
       $('.niv',el.previousElementSibling)) return;
    var cle=niveauDeBloc(el); if(!cle) return;
    var e=etiquetteNiveau(cle); if(!e) return;
    /* Audit Loïc : sur un bloc repliable, la pastille collée en bas était mal
       placée dans les deux états (repliée : invisible ; dépliée : orpheline).
       Sur les « pour aller plus loin », l'en-tête porte déjà « hors 100 % » :
       une seule mention suffit, on n'ajoute rien. */
    if(el.querySelector('.bonus-head')) return;
    /* et rien non plus à l'intérieur d'un « pour aller plus loin » : l'en-tête
       du bloc dit déjà « hors 100 % », le reste ne ferait que se répéter. */
    if(el.closest('.bonus-wrap')) return;
    /* Audit ES du 12/09/2026 — deux corrections de placement.
       a) Un « à retenir » n'en reçoit aucune : son bandeau dit déjà
          « ★ À retenir ». La pastille y répétait l'information ET tombait
          mal, parce que demarrer() a enveloppé le contenu dans .rb AVANT
          cet appel : appendée au .retain, elle se posait hors du padding
          du .rb, collée au bord bas-droit du cadre.
       b) Un champ qui porte une étiquette de type (« Réponse rédigée »,
          « Texte à trous ») reçoit la sienne SUR cette étiquette, où la
          lecture la cherche. En coin, elle pendait sous le bouton. */
    if(el.classList.contains('retain')) return;
    var type=el.querySelector(':scope > .field-type');
    if(type){
      e.classList.add('niv-tete');
      type.parentNode.insertBefore(e, type.nextSibling);
      e.style.display='inline-block'; e.style.marginLeft='8px';
      return;
    }
    e.classList.add('niv-coin');
    el.style.position=el.style.position||'relative';
    /* dans le corps du bloc quand il en a un, pour rester dans le padding */
    (el.querySelector(':scope > .rb') || el).appendChild(e);
  });
}

/* ---------- 2. Barre de progression latérale ---------- */
var BARRE=null;

/* ============================================================
   HUB DE THÈME — carte-réseau (lot 6, refondu lot 9 du 24/07/2026)
   ------------------------------------------------------------
   Premier écran de la séquence : les séances en nœuds reliés par des
   câbles, chacun ceint d'un anneau de progression.

   Le DESSIN a été sorti d'ici : il vit dans assets/js/carte-reseau.js,
   partagé avec le hub SNT (la page des huit thèmes). Motif : le hub
   SNT veut la même grammaire graphique mais n'a pas de DOM de séquence
   à lire — s'il faut un DOM de séquence pour dessiner, on ne peut pas
   réutiliser. La frontière est donc : le moteur dessine à partir de
   données, ce fichier-ci traduit le DOM en données.

   Ce qui reste ici :
     hubSeances()  le DOM → une liste de nœuds
     hubCarte()    l'appel au moteur
     initHub()     l'insertion dans la page
     hubReprise()  la carte de reprise (propre à une séquence)
     majHub()      le DOM → des états d'avancement

   ANNEAU DE RÉVISION : toujours non dessiné (décision de Loïc). Le
   rayon lui est réservé dans carte-reseau.js (R_REVISION), pour qu'il
   puisse être ajouté un jour sans redessiner la carte.
   ============================================================ */
/* Le conteneur du CONTENU, pas le premier .wrap venu : la page en
   compte trois (celui du bandeau de titre, celui de la nav, celui des
   séances). Viser le premier plaçait la barre collante À L'INTÉRIEUR
   du bandeau de titre — elle disparaissait donc avec lui au défilement,
   ce qui vidait de son sens une barre censée ne jamais quitter l'écran. */
function wrapContenu(){
  var l=$$('.wrap').filter(function(x){ return x.querySelector('.seance'); });
  return l[0] || $('.wrap');
}
function hubEsc(x){ return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;')
                     .replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function hubSeances(){
  return $$('.seance').map(function(sec){
    var t=$('.seance-head h2',sec), num='', nom='';
    if(t){
      var sn=$('.s-num',t); num=sn?propreTxt(sn):'';
      var c=t.cloneNode(true), sn2=c.querySelector('.s-num'); if(sn2) sn2.remove();
      nom=propreTxt(c);
    }
    return { sec:sec, id:sec.id, num:num, nom:nom, n:(sec.getAttribute('data-seance')||'') };
  });
}
/* Adaptateur : une séance du DOM devient un nœud pour le moteur.
   La classe sc1…sc4 porte la teinte de séance (lot 4) ; le moteur ne
   la connaît pas, il se contente de la recopier. */
function hubCarte(liste){
  if(!window.CarteReseau) return '';
  return CarteReseau.dessiner(liste.map(function(s){
    return { id:s.id, num:s.num, nom:s.nom, classe:'sc'+s.n };
  }));
}
function initHub(){
  /* Idempotent : deux appels créeraient deux id="hub", donc un id
     dupliqué — le genre de défaut que verifier.mjs signale et qu'on
     ne veut pas fabriquer soi-même. Ne coûte rien, ferme la porte. */
  if(document.getElementById('hub')) return;
  var anc=wrapContenu(); if(!anc) return;
  var liste=hubSeances(); if(liste.length<2) return;
  /* La carte en réseau n'existe que là où carte-reseau.js est chargé (t0,
     t1). Ailleurs on n'insère PLUS de section vide — et le bouton Sommaire,
     lui, reste : il ouvre alors la liste des séances (11/10/2026). Avant,
     il était posé partout mais ne faisait rien hors de t0 et t1 : « un
     bouton vide… snif » (signalé en terminale le 08/10). */
  if(window.CarteReseau){
    var hub=document.createElement('section');
    hub.className='hub'; hub.id='hub';
    /* la carte de reprise n'est plus un encart dans la page : c'est une
       modale bloquante (hubReprise). Plus de conteneur à réserver ici. */
    hub.innerHTML=hubCarte(liste);
    anc.insertBefore(hub,anc.firstChild);
  }
  var nav=$('#prog4 .p4-nav');
  if(nav && !$('.p4-sommaire',nav)){
    var a=document.createElement('a');
    a.className='p4-sommaire';
    a.href=window.CarteReseau?'#hub':'#';
    a.title='Le plan : les séances, et les autres thèmes';
    a.setAttribute('aria-label','Ouvrir le plan : les séances, et les autres thèmes');
    a.innerHTML='<span aria-hidden="true">\u2302</span><span class="p4-lab">Sommaire</span>';
    /* Le href reste : sans JS, le lien saute à l'ancre du hub. Avec JS,
       on ouvre la carte en grand plutôt que de faire défiler jusqu'en
       haut — on ne quitte pas sa place pour consulter le plan. */
    a.addEventListener('click',function(ev){ ev.preventDefault(); ouvrirSommaire(); });
    nav.appendChild(a);
  }
  majHub();
}
/* ---------- Sommaire en grand (modale) ----------
   La carte du haut de page sert d'accueil ; celle-ci sert de plan
   consultable à tout moment, depuis n'importe quelle étape. Elle est
   DESSINÉE À NEUF plutôt que déplacée : le moteur travaille à partir
   de données, en refaire une ne coûte rien, et déplacer la carte
   d'origine dans une modale la ferait disparaître de la page en
   dessous — l'élève perdrait son repère en fermant.

   Elle se ferme d'elle-même dès qu'on choisit une séance : ouvrir un
   plan pour devoir ensuite le ranger à la main est une étape de trop.
   Échap et le clic sur le fond ferment aussi. Le focus revient sur le
   bouton qui l'a ouverte. */
var SOMMAIRE_OUVREUR=null;
function fermerSommaire(){
  var m=$('.hub-modale'); if(!m) return;
  m.remove();
  document.body.classList.remove('modale-ouverte');
  if(SOMMAIRE_OUVREUR){ SOMMAIRE_OUVREUR.focus(); SOMMAIRE_OUVREUR=null; }
}
/* ---------- Passerelles entre thèmes (11/10/2026) ----------
   Demandé par Loïc : « plus de passerelles entre les thèmes ». Trois gestes,
   tous construits ici, à partir de ce que la page porte déjà :
     · un fil d'Ariane en tête — Accueil › la matière › ce thème, chaque
       niveau cliquable ;
     · les pastilles de thème du bandeau deviennent des liens ;
     · une carte « Thème suivant » après la dernière séance.
   QUI EST OUVERT ? Une seule source : la page d'accueil de la matière (le
   lien « ← … » de la barre des séances). Un thème est ouvert si cette page
   y mène — un lien en commentaire n'existe pas pour DOMParser, et c'est
   exactement ainsi que les chapitres masqués le sont. Ouvrir un thème ne
   demande donc rien de plus qu'aujourd'hui : rétablir son lien sur la page
   d'accueil. La page de chaque pastille est écrite sur la pastille
   (data-page) ; une pastille sans data-page reste un simple repère.
   Sans réseau (fichier ouvert en local), rien ne change : les pastilles
   restent grises, le fil d'Ariane est là quand même. */
var THEMES=[];
var NOMS_HUB={
  '2nde-snt.html':'SNT',
  '1re-enseignement-scientifique.html':'Enseignement scientifique 1re',
  'term-enseignement-scientifique.html':'Enseignement scientifique Terminale',
  '2nde-physique-chimie.html':'Physique-chimie 2nde'
};
function fichierDe(href){ return String(href||'').split('#')[0].split('?')[0].split('/').pop(); }
function hubDeLaPage(){ var r=$('nav.seances a.retour'); return r?r.getAttribute('href'):null; }
function nomDuHub(){
  var h=hubDeLaPage(); if(!h) return '';
  if(NOMS_HUB[fichierDe(h)]) return NOMS_HUB[fichierDe(h)];
  return propreTxt($('nav.seances a.retour')).replace(/^←\s*/,'');
}
function titreDeLaPage(){
  var on=$('.themes .theme-chip.on'); if(on) return propreTxt(on);
  var h=$('.masthead h1'); if(!h) return document.title;
  var c=h.cloneNode(true); $$('.tag',c).forEach(function(t){ t.remove(); });
  return propreTxt(c);
}
/* Le numéro du thème, lu dans le nom de sa page : t2 → « 2 » en SNT, t1-c3 →
   « 1.3 » en enseignement scientifique. Introduction et outils n'en ont pas.
   Posé dans le texte de la pastille : le fil, le sommaire et « Thème
   suivant » le reprennent sans rien faire. */
function numeroterThemes(){
  $$('.themes .theme-chip[data-page]').forEach(function(p){
    var m=/-t(\d+)(?:-c(\d+))?-/.exec(p.getAttribute('data-page'));
    if(!m || m[1]==='0') return;
    p.textContent=(m[2]?m[1]+'.'+m[2]:m[1])+' · '+propreTxt(p);
  });
}
/* ---------- La barre courte (30/12/2026) ----------
   L'en-tête prenait plus de la moitié d'un écran d'iPad avant le cours. Il
   se range derrière le bouton « Tous les thèmes » de la barre, qui porte
   désormais le nom du thème. Rien n'est supprimé : le bandeau devient le
   panneau. Sans JS, ou à l'impression, il reste à sa place.
   Une page sans pastille « on » (la frise de l'IA) garde son en-tête. */
function initBarreCourte(){
  var tete=$('header.masthead'), b4=document.getElementById('prog4'), on=$('.themes .theme-chip.on');
  if(!tete || !b4 || !on) return;
  var hub=hubDeLaPage(), nom=(nomDuHub()||'Thèmes').replace('Enseignement scientifique','Ens. scientifique');
  var ret=$('.p4-retour',b4);
  if(ret && hub){
    $('.p4-lab',ret).textContent=nom;
    ret.title='Revenir à la page '+nomDuHub(); ret.setAttribute('aria-label',ret.title);
  }
  var fil=$('.p4-fil',b4), t=document.createElement('b');
  t.className='p4-theme'; t.textContent=propreTxt(on);
  fil.insertBefore(t,fil.firstChild);

  tete.id=tete.id||'tous-les-themes';
  var bt=document.createElement('button');
  bt.type='button'; bt.className='p4-themes';
  bt.setAttribute('aria-expanded','false'); bt.setAttribute('aria-controls',tete.id);
  /* les outils de physique-chimie n'ont pas de liens entre eux : le panneau
     n'est alors qu'une présentation, et le bouton le dit */
  bt.innerHTML=$('.themes .theme-chip[data-page]:not(.on)')
    ? '<span class="p4-tl">Tous les </span>'+(/-es-/.test(location.pathname)?'chapitres':'thèmes')
    : 'Présentation';
  $('.p4-haut',b4).insertBefore(bt,$('.p4-menu',b4));
  function ouvrir(o){
    document.body.classList.toggle('themes-ouverts',o);
    bt.setAttribute('aria-expanded',o?'true':'false');
  }
  bt.addEventListener('click',function(){ ouvrir(!document.body.classList.contains('themes-ouverts')); });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape' && document.body.classList.contains('themes-ouverts')){ ouvrir(false); bt.focus(); }
  });
  document.addEventListener('click',function(e){
    if(!tete.contains(e.target) && !bt.contains(e.target)) ouvrir(false);
  });
  /* la fiche à imprimer d'un outil sert à chaque séance : elle reste en vue */
  var fiche=$('.vers-fiche',tete), anc=wrapContenu();
  if(fiche && anc) anc.insertBefore(fiche,anc.firstChild);
  document.body.classList.add('barre-courte');
}
function initThemes(){
  numeroterThemes();
  THEMES=$$('.themes .theme-chip').map(function(p){
    return { el:p, titre:propreTxt(p), page:p.getAttribute('data-page')||'',
             ici:p.classList.contains('on'), ouvert:false };
  });
  var on=$('.themes .theme-chip.on'); if(on) on.setAttribute('aria-current','page');
  initAriane();
  var hub=hubDeLaPage();
  if(!hub || !window.fetch || !window.DOMParser) return;
  if(!THEMES.some(function(t){ return t.page && !t.ici; })) return;
  fetch(hub,{cache:'no-cache'}).then(function(r){
    if(!r.ok) throw new Error('HTTP '+r.status);
    return r.text();
  }).then(function(html){
    var doc=new DOMParser().parseFromString(html,'text/html'), liens={};
    Array.prototype.forEach.call(doc.querySelectorAll('a[href]'),function(a){ liens[fichierDe(a.getAttribute('href'))]=1; });
    THEMES.forEach(function(t){ t.ouvert=!!(t.page && !t.ici && liens[t.page]); });
    poserPuces();
    poserSuivant();
  }).catch(function(){ /* hors ligne, fichier local : les pastilles restent des repères */ });
}
function initAriane(){
  var tete=$('.masthead .wrap'), hub=hubDeLaPage();
  if(!tete || !hub || $('.ariane',tete)) return;
  var n=document.createElement('nav');
  n.className='ariane'; n.setAttribute('aria-label','Où tu es');
  n.innerHTML='<a href="../index.html">Accueil</a><span aria-hidden="true">›</span>'+
    '<a href="'+hubEsc(hub)+'">'+hubEsc(nomDuHub())+'</a><span aria-hidden="true">›</span>'+
    '<span aria-current="page">'+hubEsc(titreDeLaPage())+'</span>';
  tete.insertBefore(n,tete.firstChild);
}
function poserPuces(){
  THEMES.forEach(function(t){
    if(t.ici || !t.page) return;
    if(!t.ouvert){
      t.el.classList.add('a-venir');
      t.el.title='Pas encore ouvert';
      return;
    }
    var a=document.createElement('a');
    a.className=t.el.className+' lien';
    a.href=t.page;
    a.textContent=t.titre;
    a.title='Aller au thème « '+t.titre+' »';
    t.el.parentNode.replaceChild(a,t.el);
    t.el=a;
  });
}
function poserSuivant(){
  if($('.theme-suivant')) return;
  var i=-1; THEMES.forEach(function(t,k){ if(t.ici) i=k; });
  if(i<0) return;
  var suiv=null;
  for(var k=i+1;k<THEMES.length;k++){ if(THEMES[k].ouvert){ suiv=THEMES[k]; break; } }
  var secs=$$('.seance'); if(!secs.length) return;
  var der=secs[secs.length-1];
  var box=document.createElement('nav');
  box.className='theme-suivant'; box.setAttribute('aria-label','Et après ?');
  box.innerHTML=(suiv
      ? '<a class="ts-suite" href="'+hubEsc(suiv.page)+'"><span class="ts-k">Thème suivant</span>'+
        '<span class="ts-t">'+hubEsc(suiv.titre)+' <span aria-hidden="true">→</span></span></a>'
      : '')+
    '<a class="ts-hub" href="'+hubEsc(hubDeLaPage())+'">Tous les thèmes — '+hubEsc(nomDuHub())+'</a>';
  der.parentNode.insertBefore(box,der.nextSibling);
}
/* Dans le sommaire : les autres thèmes ouverts, et le retour à la matière. */
function themesHTML(){
  var hub=hubDeLaPage(); if(!hub) return '';
  var autres=THEMES.filter(function(t){ return t.ouvert; });
  return '<div class="hm-themes"><div class="hm-titre">Les autres thèmes</div>'+
    (autres.length ? '<ul>'+autres.map(function(t){
        return '<li><a href="'+hubEsc(t.page)+'">'+hubEsc(t.titre)+'</a></li>'; }).join('')+'</ul>' : '')+
    '<a class="hm-hub" href="'+hubEsc(hub)+'">← Tous les thèmes — '+hubEsc(nomDuHub())+'</a></div>';
}

/* Le sommaire sans carte réseau : une liste des séances, avec leur état. */
function sommaireListe(liste, etats){
  return '<ol class="hm-liste">'+liste.map(function(s){
    var e=etats[s.id]||{};
    var cls='sc'+s.n+(e.verrou?' verrou':'')+(e.ici?' ici':'')+(e.etat==='terminée'?' fini':'');
    var dedans='<span class="hm-num">'+hubEsc(s.num)+'</span><span class="hm-nom">'+hubEsc(s.nom)+'</span>'+
               '<span class="hm-etat">'+hubEsc(e.verrou?'🔒 pas encore ouverte':(e.etat==='terminée'?'✓ terminée':(e.etat||'')))+'</span>';
    return '<li class="'+cls+'">'+(e.verrou
      ? '<span class="hm-a" aria-disabled="true">'+dedans+'</span>'
      : '<a class="hm-a" href="#'+hubEsc(s.id)+'">'+dedans+'</a>')+'</li>';
  }).join('')+'</ol>';
}
function ouvrirSommaire(){
  if($('.hub-modale')) { fermerSommaire(); return; }
  var liste=hubSeances(); if(!liste.length) return;
  SOMMAIRE_OUVREUR=document.activeElement;
  var carte=!!window.CarteReseau, etats=etatsSeances();

  var m=document.createElement('div');
  m.className='hub-modale';
  m.innerHTML='<div class="hm-carte" role="dialog" aria-modal="true" aria-label="Sommaire du chapitre">'+
      '<div class="hm-tete"><span class="hm-titre">Les séances</span>'+
      '<button class="hm-fermer" type="button" aria-label="Fermer le sommaire">\u00d7</button></div>'+
      (carte ? '<div class="hub hub-hote">'+hubCarte(liste)+'</div>' : sommaireListe(liste, etats))+
      '<div class="hm-pied">Choisis une séance pour t\u2019y rendre.</div>'+
      themesHTML()+
    '</div>';
  document.body.appendChild(m);
  document.body.classList.add('modale-ouverte');
  if(carte) CarteReseau.majNoeuds($('.hub-hote',m),etats);

  /* un clic sur un nœud : on ferme, PUIS on laisse le lien agir */
  $$('.hub-n a, .hm-liste a, .hm-themes a',m).forEach(function(a){
    a.addEventListener('click',function(){ if(a.getAttribute('href')) fermerSommaire(); });
  });
  $('.hm-fermer',m).addEventListener('click',fermerSommaire);
  m.addEventListener('click',function(ev){ if(ev.target===m) fermerSommaire(); });
  document.addEventListener('keydown',function esc(ev){
    if(ev.key==='Escape'){ fermerSommaire(); document.removeEventListener('keydown',esc); }
  });
  $('.hm-fermer',m).focus();
}

/* Carte de reprise : seulement après une vraie coupure. Sous le
   seuil, l'élève est simplement remis à sa place, en silence — un
   rafraîchissement de page n'est pas un retour. */
function hubReprise(){
  if(!window.EtatSNT||!EtatSNT.actif()) return;
  if(!EtatSNT.absentDepuis(2)) return;
  if($('.hub-modale')) return;                 /* une modale à la fois */
  var prof=document.body.classList.contains('teacher');
  var courant=null;
  $$('.step').some(function(p){
    if(p.classList.contains('is-done')) return false;
    var sec=p.closest('.seance');
    if(sec&&sec.classList.contains('locked')&&!prof) return false;
    courant=p; return true;
  });
  if(!courant) return;
  var faits=$$('.step').filter(function(p){ return p.classList.contains('is-done'); }).length;
  if(!faits) return;                           /* rien à reprendre */

  var sec=courant.closest('.seance'), info=infosEtape(courant);
  var t=$('.seance-head h2',sec), num='';
  if(t){ var sn=$('.s-num',t); num=sn?propreTxt(sn):''; }
  var retour=$('nav.seances a.retour');
  var versHub=retour?retour.getAttribute('href'):'2nde-snt.html';

  var m=document.createElement('div');
  m.className='hub-modale hm-reprise';
  m.innerHTML='<div class="hm-carte" role="dialog" aria-modal="true" aria-labelledby="hm-t">'+
      '<div class="hr-haut" id="hm-t">Bon retour</div>'+
      '<div class="hr-ou">Tu en étais à</div>'+
      '<div class="hr-ligne"><span class="hr-s sc'+(sec.getAttribute('data-seance')||'')+'">'+
        hubEsc(num)+'</span><span class="hr-ix">étape '+hubEsc(info.ix)+'</span></div>'+
      '<div class="hr-nom">'+hubEsc(info.nom)+'</div>'+
      '<div class="hr-bas">'+faits+' étape'+(faits>1?'s':'')+' sur '+$$('.step').length+' déjà faites</div>'+
      '<div class="hr-corr" hidden></div>'+
      '<div class="hr-actions">'+
        '<button class="hr-go" type="button">Continuer &rarr;</button>'+
        '<a class="hr-sortie" href="'+hubEsc(versHub)+'">Revenir au sommaire principal</a>'+
      '</div>'+
    '</div>';
  document.body.appendChild(m);
  document.body.classList.add('modale-ouverte');

  function fermer(){
    m.remove();
    document.body.classList.remove('modale-ouverte');
  }
  /* Bloquante VOLONTAIREMENT : pas de fermeture au clic sur le fond ni
     à l'Échap. Décision de Loïc — l'élève doit voir où il en est et
     choisir. Deux issues seulement, toutes deux explicites. Le point
     de sortie existe toujours (« Revenir au sommaire principal ») :
     bloquant ne veut pas dire piégé. */
  $('.hr-go',m).addEventListener('click',function(){
    fermer();
    defilerVers(courant);
  });
  $('.hr-go',m).focus();

  /* Récapitulatif des corrections reçues pendant l'absence.
     Demandé le 01/08/2026 : l'élève revient et ne sait pas que son
     professeur a répondu — le retour est enterré au milieu de la
     page. On l'annonce ici, et le bouton emmène directement dessus.
     Chargement APRÈS l'affichage de la carte : la modale ne doit
     jamais attendre le réseau pour apparaître. */
  /* Depuis le 22/09/2026, les retours NOUVEAUX s'annoncent dans leur propre
     pop-up (« Ton professeur t'a répondu »), et les anciens restent à un clic
     dans la pastille permanente. Les recompter tous ici, à chaque visite,
     faisait doublon : la carte s'en abstient quand le pop-up est en place. */
  if(window.BASE && BASE.mesReponses && !window.SNTalerteCorrections){
    var codes=[]; $$('[data-focus-code]').forEach(function(c){
      if(c.dataset.focusCode) codes.push(c.dataset.focusCode); });
    if(codes.length){
      BASE.mesReponses(codes).then(function(lignes){
        var vus=(lignes||[]).filter(function(r){
          return r.statut==='corrige' || r.statut==='signale'; });
        if(!vus.length) return;
        var z=$('.hr-corr',m); if(!z) return;
        var aRefaire=vus.filter(function(r){ return r.statut==='signale'; }).length;
        z.hidden=false;
        z.innerHTML='<b>'+vus.length+' réponse'+(vus.length>1?'s':'')+' corrigée'+
          (vus.length>1?'s':'')+'</b>'+
          (aRefaire? ' — dont '+aRefaire+' à reprendre' : '')+
          ' <button type="button" class="hr-voir">Voir</button>';
        $('.hr-voir',z).addEventListener('click',function(){
          fermer();
          if(window.SNTallerCorrection) window.SNTallerCorrection(0);
        });
      }).catch(function(){});
    }
  }
}



/* Les états d'avancement, calculés UNE fois depuis le DOM.
   Séparé de l'affichage parce qu'il y a désormais deux cartes à
   nourrir : celle du haut de page, et celle de la modale « Sommaire ».
   Les recalculer deux fois donnerait deux vérités possibles. */
function etatsSeances(){
  var prof=document.body.classList.contains('teacher');
  var secCourante=null;
  /* seules les étapes à valider comptent (même règle que majBarre) */
  $$('.step[data-gate]').some(function(p){
    if(p.classList.contains('is-done')) return false;
    var s=p.closest('.seance');
    if(s&&s.classList.contains('locked')&&!prof) return false;
    secCourante=s; return true;
  });
  var etats={};
  $$('.seance').forEach(function(sec){
    var dedans=$$('.step[data-gate]',sec);
    var f=dedans.filter(function(p){ return p.classList.contains('is-done'); }).length;
    var verrou=sec.classList.contains('locked')&&!prof;
    etats[sec.id]={
      part  : dedans.length?f/dedans.length:0,
      verrou: verrou,
      ici   : sec===secCourante,
      href  : '#'+sec.id,
      etat  : verrou ? 'verrouillée'
            : (dedans.length&&f===dedans.length) ? 'terminée'
            : f+' sur '+dedans.length
    };
  });
  return etats;
}
function majHub(){
  if(!window.CarteReseau) return;
  var etats=etatsSeances();
  [$('#hub'),$('.hub-modale .hub-hote')].forEach(function(racine){
    if(racine) CarteReseau.majNoeuds(racine,etats);
  });
}

/* ---------- Numérotation calculée (lot 4) ----------
   L'index n'est plus tapé à la main dans le HTML : il se calcule à
   partir du rang de l'étape dans sa séance. Motif : la numérotation
   écrite à la main avait déjà dérivé (1.1 1.2 1.3 1.4 puis 1.6), et
   le sommaire, la barre et les lignes repliées la lisaient telle
   quelle — une faute de frappe devenait une faute d'orientation.
   Le kicker devient « S1 · étape 1.4 » : le numéro ne se décode plus. */
function numeroter(){
  $$('.seance').forEach(function(sec){
    var num=sec.getAttribute('data-seance')||'';
    $$('.step',sec).forEach(function(p,i){
      var code=num+'.'+(i+1);
      p.dataset.num=code;
      /* Deux familles d'étapes, et il fallait les traiter toutes les
         deux. 18 étapes sur 26 portent leur numéro dans un
         .step-kicker ; les 8 autres — encart France, « et toi ? »,
         « pour aller plus loin » — le portent dans un .ix niché dans
         leur bandeau. Ne réécrire que les premières laissait deux
         sources de vérité, et c'est ce qui a fait apparaître un
         bandeau « 3.6 » sous un sommaire annonçant « 3.5 ». */
      var ix=$('.fl .ix, .pl .ix, .bonus-head .ix',p)||$('.ix',p);
      if(ix) ix.textContent=code;
      var k=$('.step-kicker',p); if(!k || $('.k-seance',k)) return;
      /* on ne retire QUE le texte de tête : le badge « à valider » et
         tout ce que la page a mis là doivent survivre. */
      var n=k.firstChild;
      while(n && n.nodeType===3){ var suiv=n.nextSibling; k.removeChild(n); n=suiv; }
      var txt=document.createElement('span');
      txt.className='k-num'; txt.textContent='étape '+code;
      k.insertBefore(txt,k.firstChild);
      var past=document.createElement('span');
      past.className='k-seance'; past.textContent='S'+num;
      k.insertBefore(past,k.firstChild);
    });
  });
}

/* Index et nom d'une étape, lus une seule fois pour tout le monde :
   le sommaire, la barre et les lignes repliées doivent dire la même
   chose. (L'index vient encore du .step-kicker écrit à la main ; le
   lot 4 le calculera.) */
function propreTxt(n){ return n?n.textContent.replace(/\s+/g,' ').trim():''; }
/* Comme propreTxt, mais sans l'index : les bandeaux .fl / .pl / .bonus-head
   ouvrent par un <span class="ix"> que numeroter() remplit. Le lire avec le
   reste affichait le numéro deux fois de suite dans le sommaire et dans les
   lignes repliées — « 1.5 · 1.5Fierté française ». On copie le nœud pour
   ne rien retirer de ce que l'élève voit à l'écran. */
function propreTxtSansIx(n){
  if(!n) return '';
  var c=n.cloneNode(true), ix=c.querySelector('.ix');
  if(ix) ix.remove();
  return c.textContent.replace(/\s+/g,' ').trim();
}
function infosEtape(p){
  var k=propreTxt($('.step-kicker',p)||$('.ix',p)), mi=k.match(/([0-9D]+\.[0-9]+)/);
  if(p.dataset && p.dataset.num) mi=[p.dataset.num,p.dataset.num];
  var nom=propreTxt($('.step-title',p));
  if(!nom){
    /* Un « pour aller plus loin » s'appelle par son propre en-tête, et
       par rien d'autre. Chercher .fl/.pl/.bl dans toute l'étape
       descendait dans les bandeaux NICHÉS à l'intérieur du bonus : la
       perso-box de l'étape 3.3 de t1 faisait annoncer « À faire chez
       toi » — un dispositif qui n'a jamais existé (audit du 23/08/2026).
       Le .bonus-head passe donc en premier, avant tout bandeau interne. */
    var b=propreTxtSansIx($('.bonus-head .bl',p)||$('.fl',p)||$('.pl',p)||$('.bl',p));
    nom = b ? b.split('·')[0].split('—')[0].trim() : 'Étape';
  }
  return { ix: mi?mi[1]:'', nom: nom };
}

/* ---------- Lignes d'étape : repliée (faite) et fantôme (à venir) ---------- */
function initLignes(){
  $$('.step').forEach(function(p){
    if($('.step-ligne',p)) return;
    var info=infosEtape(p);
    var b=document.createElement('button');
    b.type='button'; b.className='step-ligne';
    b.innerHTML='<span class="sl-ix"></span><span class="sl-titre"></span>'+
                '<span class="sl-etat"></span><span class="sl-chev">▾</span>';
    $('.sl-ix',b).textContent=info.ix;
    $('.sl-titre',b).textContent=info.nom;
    /* avant le contenu, quel qu'il soit : toutes les étapes n'ont pas
       de .card (encart France, « et toi ? », « pour aller plus loin »). */
    var apres=null;
    for(var i=0;i<p.children.length;i++){
      var e=p.children[i];
      if(e.classList.contains('rail')||e.classList.contains('step-pip')) continue;
      apres=e; break;
    }
    if(apres) p.insertBefore(b,apres); else p.appendChild(b);
    b.addEventListener('click',function(){
      /* une étape à venir ne s'ouvre pas d'ici : le bouton « Étape
         suivante » reste le seul geste pour avancer.

         Mais un clic qui ne fait RIEN se lit comme une panne (audit du
         23/08/2026 : « il faut cliquer plusieurs fois »). On garde donc
         la condition d'ouverture intacte, et on conduit l'élève là où
         le geste existe : le bouton « Étape suivante » de sa séance. */
      if(p.classList.contains('masque')){
        var sec=p.closest('.seance'), bt=sec&&$('.step-suivant',sec);
        if(bt && bt.style.display!=='none'){
          defilerVers(bt);
          if(!bt.classList.contains('appel')){
            bt.classList.add('appel');
            setTimeout(function(){ bt.classList.toggle('appel',false); },1600);
          }
        }
        return;
      }
      p.classList.remove('replie');
      majLignes();
      defilerVers(p);
    });
  });
  majLignes();
}
function majLignes(){
  $$('.step').forEach(function(p){
    var e=$('.sl-etat',p); if(!e) return;
    /* Trois états et non deux : « rendu, pas encore relu » doit se
       lire ICI aussi, pas seulement sur la pastille de l'étape.
       Sans cela, la colonne de gauche affiche « validée » alors que
       le professeur n'a rien lu.

       ⚠ BOUCLE INFINIE ÉVITÉE ICI (01/08/2026, page bloquée au
       chargement). Un MutationObserver surveille TOUT changement de
       classe dans .steps et rappelle majBarre() → majLignes(). Un
       classList.remove/add inconditionnel se redéclenchait donc
       lui-même sans fin, et l'onglet se figeait.
       Règle : dans cette fonction, ne JAMAIS écrire une classe ou un
       texte sans avoir vérifié qu'il change réellement. Toute
       écriture inconditionnelle relance l'observateur. */
    var att = p.classList.contains('attente-corr')
              && !p.classList.contains('masque')
              && !p.classList.contains('is-wait');
    if(e.classList.contains('att') !== att) e.classList.toggle('att', att);

    var txt;
    if(p.classList.contains('masque'))       txt='à venir';
    else if(p.classList.contains('is-wait')) txt='envoi en cours';
    else if(att)                             txt='rendu · en attente';
    else if(p.classList.contains('is-done')) txt='validée';
    else txt='';
    if(e.textContent!==txt) e.textContent=txt;

    var b=$('.step-ligne',p);
    if(b){
      var lab = p.classList.contains('masque')
        ? 'Étape à venir : '+infosEtape(p).nom
        : 'Rouvrir l\u2019étape '+infosEtape(p).nom;
      if(b.getAttribute('aria-label')!==lab) b.setAttribute('aria-label',lab);
    }
  });
}
/* Replie les étapes faites. JAMAIS au moment de la validation :
   l'élève vient de recevoir sa correction — message des trous,
   verdict, « à retenir » révélé — et doit pouvoir la lire. On replie
   quand il passe à la suite, et à son retour sur la page. */
function replierFaites(sec){
  $$('.step',sec||document).forEach(function(p){
    if(p.classList.contains('is-done') && !p.classList.contains('masque')) p.classList.add('replie');
  });
  majLignes();
}

function construireBarre(){
  var box=document.createElement('nav');
  box.id='prog'; box.setAttribute('aria-label','Ma progression');
  var h='<div class="ph"><span class="t">Ma progression</span><span class="pct">0 %</span>'+
        '<button class="reduire" type="button" title="Réduire">⇤</button></div>'+
        '<p class="ph-leg" hidden><i aria-hidden="true"></i><span></span></p>';
  function esc(x){ return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function propre(n){ return n?n.textContent.replace(/\s+/g,' ').trim():''; }
  $$('.seance').forEach(function(sec){
    /* libellé de séance : le .s-num est isolé du titre (sinon « S1C'est quoi… ») */
    var titre=$('.seance-head h2',sec), num='', reste='Séance';
    if(titre){
      var sn=$('.s-num',titre);
      num = sn?propre(sn):'';
      var c=titre.cloneNode(true), sn2=$('.s-num',c);
      if(sn2) sn2.remove();
      reste = propre(c) || 'Séance';
    }
    h+='<div class="grp-bloc" data-grp="'+esc(sec.id)+'">'+
       '<button class="grp" type="button">'+(num?'<span class="sn">'+esc(num)+'</span>':'')+
       esc(reste)+'<span class="grp-etat"></span><span class="grp-chev">\u25be</span></button>'+
       '<div class="grp-corps">';
    $$('.step',sec).forEach(function(p,i){
      if(!p.id) p.id='et-'+sec.id+'-'+i;
      var info=infosEtape(p), ix=info.ix, lab=info.nom;
      var d=p.dataset.echeance||'';
      h+='<a class="it" href="#'+p.id+'" data-cible="'+p.id+'">'+
         '<span class="pip2"></span><span class="txt">'+
         (ix?'<span class="ix">'+esc(ix)+'</span>':'')+esc(lab)+
         (d?'<span class="date">'+esc(d)+'</span>':'')+'</span></a>';
    });
    h+='</div></div>';
  });
  box.innerHTML=h;
  document.body.appendChild(box);
  box.querySelector('.reduire').addEventListener('click',function(){
    document.body.classList.add('prog-reduit');
  });
  /* poignée : sur mobile la feuille se ferme en tirant vers le bas ;
     c'est le même geste que fermer, donc le même bouton. */
  var poignee=document.createElement('button');
  poignee.type='button'; poignee.className='prog-poignee';
  poignee.setAttribute('aria-label','Fermer le sommaire');
  poignee.addEventListener('click',function(){ document.body.classList.add('prog-reduit'); });
  box.insertBefore(poignee,box.firstChild);
  /* voile de la feuille (23/11/2026) : sur tablette, toucher à côté
     ferme, comme partout ailleurs. Invisible au-dessus de 1180 px (CSS). */
  var voile=document.createElement('div');
  voile.className='prog-voile'; voile.setAttribute('aria-hidden','true');
  voile.addEventListener('click',function(){ document.body.classList.add('prog-reduit'); });
  document.body.appendChild(voile);
  /* une étape choisie dans la feuille : on y va, la feuille s'efface
     (la page est figée tant qu'elle est ouverte). */
  box.addEventListener('click',function(e){
    if(e.target.closest('a.it') && window.matchMedia('(max-width:1180px)').matches)
      document.body.classList.add('prog-reduit');
  });
  /* une séance se plie : avec 26 étapes, une liste plate déborde de
     l'écran d'un téléphone et redit exactement le problème qu'on
     cherche à résoudre. */
  $$('.grp',box).forEach(function(t){
    t.addEventListener('click',function(){
      t.parentNode.dataset.manuel='1';
      t.parentNode.classList.toggle('plie');
    });
  });

  /* --- Barre « tu es ici » (lot 2). Construite ici, à partir du DOM :
         aucune modification du HTML des séquences, donc rien à refaire
         page par page au moment du portage. --- */
  var b4=document.createElement('div');
  b4.id='prog4';
  var retour=$('nav.seances a.retour');
  /* Deux retours, pas un.
     Une flèche seule ne dit pas OÙ elle ramène, et il manquait le
     retour vers le sommaire du thème : depuis le bas d'une séquence
     de 26 étapes, l'élève n'avait aucun moyen de remonter à la carte
     autrement qu'en faisant défiler. Le second lien est ajouté par
     initHub(), seulement si un hub existe réellement sur la page —
     un bouton qui pointe vers une ancre absente est pire que rien. */
  var h4='<div class="p4-haut">'+
         '<span class="p4-nav">'+
         '<a class="p4-retour" href="'+esc(retour?retour.getAttribute('href'):'2nde-snt.html')+'" '+
           'title="Revenir à tous les thèmes SNT" aria-label="Revenir à tous les thèmes SNT">'+
           '<span aria-hidden="true">←</span><span class="p4-lab">Thèmes</span></a>'+
         '</span>'+
         '<span class="p4-fil">'+
           '<span class="p4-s"></span><span class="p4-seance"></span>'+
           '<span class="p4-sep">›</span><span class="p4-ix"></span>'+
           '<span class="p4-etape"></span></span>'+
         '<span class="p4-compte"></span>'+
         '<button class="p4-menu rouvrir" type="button" title="Sommaire" aria-label="Ouvrir ou fermer le sommaire">☰</button>'+
         '</div><div class="p4-jauge">';
  $$('.seance').forEach(function(sec){
    var t=$('.seance-head h2',sec), n='';
    if(t){ var sn=$('.s-num',t); n=sn?propre(sn):''; }
    h4+='<a class="p4-seg" href="#'+esc(sec.id)+'" data-seg="'+esc(sec.id)+'">'+
        '<i><b></b></i><s>'+esc(n)+'</s></a>';
  });
  h4+='</div>';
  b4.innerHTML=h4;
  var anc=wrapContenu();
  if(anc&&anc.parentNode) anc.parentNode.insertBefore(b4,anc);

  /* Hauteur réelle de la barre, mesurée APRÈS son insertion.
     Le CSS garde une valeur de repli, mais elle ne peut être
     qu'approximative : la barre change de hauteur selon la largeur
     d'écran, le nombre de séances et la longueur des libellés — et
     c'est elle qui décide si le titre d'une étape est visible ou
     caché à l'arrivée. On remesure au redimensionnement et à la
     rotation d'une tablette.
     Placer ce bloc AVANT l'insertion ne poserait rien : b4 n'a pas
     encore de hauteur (diagnostiqué au test le 01/08/2026). */
  (function hauteurBarre(){
    var poser=function(){
      var h=Math.round(b4.getBoundingClientRect().height);
      if(h>0) document.documentElement.style.setProperty('--barre-h', h+'px');
    };
    poser();
    if(window.ResizeObserver){ new ResizeObserver(poser).observe(b4); }
    else { window.addEventListener('resize',poser); }
    window.addEventListener('orientationchange',function(){ setTimeout(poser,220); });
  })();
  b4.querySelector('.p4-menu').addEventListener('click',function(){
    document.body.classList.toggle('prog-reduit');
  });
  BARRE=box;
  if(window.matchMedia('(max-width:1180px)').matches) document.body.classList.add('prog-reduit');
  majBarre();
}
/* La séance à l'écran : la dernière dont le haut a passé le tiers supérieur
   de la fenêtre. null au-dessus de la première (bandeau de titre, carte). */
var DERNIERE_VUE=null;
function seanceVue(){
  var ligne=window.innerHeight*0.35, vue=null;
  $$('.seance').forEach(function(sec){
    var r=sec.getBoundingClientRect();
    if(r.height && r.top<=ligne && r.bottom>0) vue=sec;
  });
  return vue;
}
(function suivreLaVue(){
  var attente=false;
  window.addEventListener('scroll',function(){
    if(attente) return; attente=true;
    requestAnimationFrame(function(){
      attente=false;
      /* majBarre ne se rejoue qu'au passage d'une séance à l'autre */
      if(BARRE && seanceVue()!==DERNIERE_VUE) majBarre();
    });
  },{passive:true});
})();
function majBarre(){
  if(!BARRE) return;
  var pas=$$('.step'), faits=0, courant=null;
  pas.forEach(function(p){
    var lien=BARRE.querySelector('[data-cible="'+p.id+'"]');
    if(!lien) return;
    lien.classList.remove('done','wait','cur','locked');
    var pip=lien.querySelector('.pip2');
    pip.classList.remove('en-attente');
    /* L'ORDRE DES TESTS COMPTE (24/08/2026). 'is-done' passait avant
       'attente-corr' : une étape rendue mais pas encore relue
       s'affichait ici verte pleine avec une coche, alors qu'elle est
       creuse et pointillée dans le fil. Des deux repères, le plus
       visible était celui qui mentait. On teste donc le cas
       particulier en premier, et le pip prend le même dessin que dans
       le fil : coche verte sur fond creux pointillé.
       'faits++' est conservé — le travail EST rendu, il compte dans la
       progression ; c'est la relecture qui manque, pas le travail. */
    if(p.classList.contains('is-done') && p.classList.contains('attente-corr')){
      pip.classList.add('en-attente'); pip.textContent='✓'; faits++; }
    else if(p.classList.contains('is-done')){ lien.classList.add('done'); pip.textContent='✓'; faits++; }
    else if(p.classList.contains('is-wait')){ lien.classList.add('wait'); pip.textContent='…'; }
    else if(p.classList.contains('masque')){ lien.classList.add('locked'); pip.textContent=''; }
    else { if(!courant && p.hasAttribute('data-gate')){ lien.classList.add('cur'); courant=p; } pip.textContent=''; }
    /* Une étape pas encore révélée n'est PAS cliquable, et doit le
       montrer. Avant : le href pointait vers une étape masquée — le
       clic partait, il ne se passait rien, et le survol allumait
       quand même un cadre gris. Une promesse de clic sans clic est
       pire qu'un verrou visible. On retire donc le href (ce qui la
       sort aussi de la tabulation) et on l'annonce aux lecteurs
       d'écran ; le CSS pose le cadenas. */
    if(lien.classList.contains('locked')){
      lien.removeAttribute('href'); lien.setAttribute('aria-disabled','true');
    } else {
      lien.setAttribute('href','#'+p.id); lien.removeAttribute('aria-disabled');
    }
  });
  /* hors 100 % : seules les étapes à valider (data-gate) comptent — même
     règle que EtatSNT.resume() et la fin de séance. Le pip d'une étape
     facultative se colore quand même si elle est faite. */
  var comptees=pas.filter(function(p){ return p.hasAttribute('data-gate'); });
  faits=comptees.filter(function(p){ return p.classList.contains('is-done'); }).length;
  var pc=comptees.length?Math.round(faits*100/comptees.length):0;

  /* Le fil d'Ariane ne suit PAS le même pointeur que le sommaire.
     Le sommaire surligne l'étape ouverte ; le fil doit dire « ce qui
     te reste à faire », donc il compte aussi une étape pas encore
     révélée — après avoir validé 1.1, on est en route vers 1.2, même
     si le bouton « Étape suivante » n'a pas encore été cliqué.
     En revanche il ne pointe JAMAIS dans une séance verrouillée :
     l'ancien bandeau le faisait, et annonçait une séance à laquelle
     l'élève n'avait pas accès. */
  var prof=document.body.classList.contains('teacher');
  courant=null;
  pas.some(function(p){
    if(p.classList.contains('is-done')) return false;
    if(!p.hasAttribute('data-gate')) return false;   /* facultatif : jamais « tu es ici » */
    var sec=p.closest('.seance');
    if(sec && sec.classList.contains('locked') && !prof) return false;
    courant=p; return true;
  });
  /* … mais il suit la séance QU'ON REGARDE (11/10/2026). Signalé en
     terminale le 08/10 : en S2, la barre affichait encore S1, parce qu'une
     étape de S1 restait à faire. Pointer « la première étape non faite de
     toute la page » ne marche que si l'on avance strictement dans l'ordre ;
     les séances ouvertes de l'ES, la relecture d'une séance passée ou un
     saut depuis le sommaire le démentent. Dans la séance à l'écran, le fil
     montre sa première étape à faire — ou dit qu'elle est terminée. */
  var vue=seanceVue(), finieVue=null;
  if(vue && !(vue.classList.contains('locked') && !prof)){
    var dansVue=null;
    pas.some(function(p){
      if(p.closest('.seance')!==vue || !p.hasAttribute('data-gate') || p.classList.contains('is-done')) return false;
      dansVue=p; return true;
    });
    if(dansVue) courant=dansVue;
    else if($$('.step[data-gate]',vue).length) finieVue=vue;
  }
  DERNIERE_VUE=vue;
  $$('#prog .pct').forEach(function(e){ e.textContent=pc+' %'; });
  /* Légende de la hachure, seulement quand une étape attend sa correction :
     l'élève lit que c'est compté, et n'a pas à venir le demander. Écriture
     gardée : #prog n'est pas observé, mais la règle de majLignes vaut ici. */
  var nAtt=pas.filter(function(p){ return p.classList.contains('is-done')&&p.classList.contains('attente-corr'); }).length;
  $$('#prog .ph-leg').forEach(function(e){
    var cache=!nAtt;
    if(e.hidden!==cache) e.hidden=cache;
    var t=nAtt+(nAtt>1?' étapes envoyées attendent':' étape envoyée attend')+' la correction de ton professeur : c’est compté, tu peux avancer.';
    var sp=e.querySelector('span');
    if(sp && sp.textContent!==t) sp.textContent=t;
  });
  document.body.classList.toggle('a-commence', faits>0);

  /* --- Barre « tu es ici » : le fil d'Ariane dit la séance ET l'étape,
         la jauge segmentée dit où on en est dans l'ensemble. --- */
  var compte=$('#prog4 .p4-compte');
  if(compte) compte.textContent=faits+' / '+comptees.length;

  var secCourante=finieVue||(courant?courant.closest('.seance'):null);
  var elS=$('#prog4 .p4-s'), elSeance=$('#prog4 .p4-seance'),
      elIx=$('#prog4 .p4-ix'), elEtape=$('#prog4 .p4-etape'), elSep=$('#prog4 .p4-sep');
  if(elS){
    if(secCourante){
      var titre=$('.seance-head h2',secCourante), num='', nom='';
      if(titre){
        var sn=$('.s-num',titre); num=sn?sn.textContent.replace(/\s+/g,' ').trim():'';
        var c2=titre.cloneNode(true), sn2=c2.querySelector('.s-num');
        if(sn2) sn2.remove();
        nom=c2.textContent.replace(/\s+/g,' ').trim();
      }
      elS.textContent=num; elS.style.display='';
      var b4=document.getElementById('prog4');
      if(b4) b4.dataset.sc=secCourante.getAttribute('data-seance')||'';
      elSeance.textContent=nom;
      /* l'index et le nom de l'étape sont repris du sommaire déjà construit */
      var lien=finieVue?null:BARRE.querySelector('[data-cible="'+courant.id+'"] .txt');
      var ix='', libelle='';
      if(lien){
        var c3=lien.cloneNode(true), ixe=c3.querySelector('.ix'), dte=c3.querySelector('.date');
        ix=ixe?ixe.textContent.trim():''; if(ixe) ixe.remove(); if(dte) dte.remove();
        libelle=c3.textContent.replace(/\s+/g,' ').trim();
      }
      if(finieVue){ ix='✓'; libelle='séance terminée'; }
      elIx.textContent=ix;
      elEtape.textContent=libelle;
      if(elSep) elSep.style.display=libelle?'':'none';
    } else {
      /* plus d'étape accessible : tout est fait — ou la séance suivante
         n'est pas encore ouverte, et il ne faut pas dire « terminée » */
      elS.style.display='none';
      elSeance.textContent = faits<comptees.length ? 'La suite s’ouvre à la prochaine séance' : 'Séquence terminée';
      elIx.textContent=''; elEtape.textContent='';
      if(elSep) elSep.style.display='none';
    }
  }

  if(typeof majLignes==='function') majLignes();
  if(typeof majHub==='function') majHub();

  $$('#prog .grp-bloc').forEach(function(bloc){
    var sec=document.getElementById(bloc.dataset.grp); if(!sec) return;
    var dedans=$$('.step',sec).filter(function(x){ return x.hasAttribute('data-gate'); });
    var f=dedans.filter(function(x){ return x.classList.contains('is-done'); }).length;
    /* Au niveau de la séance aussi : S2 et S3 avaient l'air de simples
       titres inertes. Elles sont pliables (c'est utile), mais rien ne
       disait qu'elles étaient verrouillées. */
    var verrouS=sec.classList.contains('locked')&&!document.body.classList.contains('teacher');
    bloc.classList.toggle('verrou',verrouS);
    var e=$('.grp-etat',bloc);
    if(e) e.textContent=verrouS?'\uD83D\uDD12':(f+'/'+dedans.length);
    var bt=$('.grp',bloc);
    if(bt) bt.title=verrouS?'Séance pas encore ouverte':'';
    /* pliage automatique : seule la séance où l'on travaille reste
       ouverte, sauf si l'élève en a décidé autrement d'un clic. */
    if(!bloc.dataset.manuel) bloc.classList.toggle('plie',sec!==secCourante);
  });

  $$('#prog4 .p4-seg').forEach(function(seg){
    var sec=document.getElementById(seg.dataset.seg); if(!sec) return;
    var dedans=$$('.step',sec).filter(function(p){ return p.hasAttribute('data-gate'); });
    var f=dedans.filter(function(p){ return p.classList.contains('is-done'); }).length;
    var jauge=seg.querySelector('b');
    if(jauge){
      jauge.style.width=(dedans.length?Math.round(100*f/dedans.length):0)+'%';
      /* hachure : ce qui est envoyé et attend la correction (03/10/2026) */
      var att=dedans.filter(function(p){ return p.classList.contains('is-done')&&p.classList.contains('attente-corr'); }).length;
      var plein=f?Math.round(100*(f-att)/f)+'%':'100%';
      if(jauge.style.getPropertyValue('--plein')!==plein) jauge.style.setProperty('--plein',plein);
    }
    var verrou=sec.classList.contains('locked') && !document.body.classList.contains('teacher');
    seg.classList.toggle('verrou',verrou);
    seg.classList.toggle('ici',sec===secCourante);
    seg.setAttribute('aria-disabled',verrou?'true':'false');
  });
}

/* ---------- 3. Mode enseignant : code + minuterie 30 min ---------- */
/* Empreinte SHA-256 du code enseignant.
   NE JAMAIS écrire le code en clair ici : le dépôt est public, un Ctrl+F
   suffirait. Le code se note hors dépôt (carnet, gestionnaire de mots de
   passe). Pour en changer : ouvrir la console du navigateur et coller
     sha256('NOUVEAU-CODE').then(console.log)
   puis remplacer l'empreinte ci-dessous par le résultat.                */
var EMPREINTE='4133f80c1eddc09fcd700c562457ea83cc0562f8a1e49b8fc1aabfaec3c6cdea';
var minuteur=null;
function sha256(txt){
  if(!window.crypto||!crypto.subtle) return Promise.resolve(null);
  return crypto.subtle.digest('SHA-256',new TextEncoder().encode(txt)).then(function(buf){
    return Array.prototype.map.call(new Uint8Array(buf),function(b){
      return ('00'+b.toString(16)).slice(-2);
    }).join('');
  });
}
function activerEnseignant(minutes){
  document.body.classList.add('teacher');
  var cb=$('#teacherMode'); if(cb&&!cb.checked){ cb.checked=true; cb.dispatchEvent(new Event('change')); }
  toutRevel(true);
  var reste=minutes*60, aff=$('.ens-actif .chrono');
  clearInterval(minuteur);
  minuteur=setInterval(function(){
    reste--;
    if(aff) aff.textContent=Math.floor(reste/60)+':'+('0'+(reste%60)).slice(-2);
    if(reste<=0) couperEnseignant();
  },1000);
  if(aff) aff.textContent=minutes+':00';
}
function couperEnseignant(){
  clearInterval(minuteur);
  document.body.classList.remove('teacher');
  var cb=$('#teacherMode'); if(cb&&cb.checked){ cb.checked=false; cb.dispatchEvent(new Event('change')); }
}
function initEnseignant(){
  var zone=$('.ens-zone'); if(!zone) return;
  $('.ens-btn',zone).addEventListener('click',function(){
    if(document.body.classList.contains('teacher')){ couperEnseignant(); return; }
    var code=window.prompt('Code enseignant :');
    if(!code) return;
    sha256(code.trim().toUpperCase()).then(function(h){
      if(h===null){ alert("Le code ne peut être vérifié que sur une page servie en https."); return; }
      if(h===EMPREINTE) activerEnseignant(30);
      else alert('Code incorrect.');
    });
  });
  var st=$('.ens-actif .stop'); if(st) st.addEventListener('click',couperEnseignant);
}

/* ---------- 4. Moteur QCM plein écran ---------- */
var fondQcm=null;
function initQcm(){
  fondQcm=document.createElement('div');
  fondQcm.className='qcm-back';
  fondQcm.innerHTML='<div class="qcm-panel" role="dialog" aria-modal="true"></div>';
  document.body.appendChild(fondQcm);



  $$('.qcmbox').forEach(function(box){
    var data;
    try{ data=JSON.parse($('script.qcm-data',box).textContent); }catch(e){ return; }
    var lanceur=document.createElement('div');
    lanceur.className='qcm-lanceur';
    /* La consigne dit la vérité selon l'étape qui porte le QCM : un bloc
       posé dans un bonus (pas de data-gate) n'entre ni dans la validation
       ni dans les 100 %, et l'annoncer « obligatoire » était faux — c'était
       déjà le cas de WEB-Q2b dans la séquence du Web. */
    var etapeDuQcm=box.closest('[data-step]');
    /* data-facultatif : un QCM de diagnostic (« teste tes prérequis ») ne
       valide rien et ne doit pas s'annoncer obligatoire, même posé sur une
       étape à valider. Ajouté pour l'audit ES du 12/09/2026, B2. */
    var sansEnjeu=box.hasAttribute('data-facultatif');
    /* 29/12/2026 : un QCM dans un « pour aller plus loin » n'est pas obligatoire
       non plus, même quand l'étape qui le porte est à valider (m1, 1.1) */
    var obligatoire=!sansEnjeu && !!(etapeDuQcm && etapeDuQcm.hasAttribute('data-gate')) && !box.closest('details,.bonus-wrap,.bonus,.plus-loin');
    lanceur.innerHTML='<span class="ql">✍️ QCM · '+data.length+(data.length>1?' questions':' question')+'</span>'+
                      '<span class="qcm-consigne" style="font-size:13.5px;color:'+(obligatoire?'#8a4c0c':'var(--ink-soft)')+'">'+
                      (sansEnjeu?"Sans enjeu&nbsp;: tu te testes, ça ne compte pas dans ta progression."
                       :obligatoire?"Obligatoire pour valider l'étape.":"Facultatif : ne compte pas dans ta progression.")+'</span>'+
                      '<button type="button">Commencer</button>';
    box.appendChild(lanceur);
    var recap=document.createElement('div'); recap.className='qcm-recap'; recap.style.display='none';
    box.appendChild(recap);
    box._qcmN=data.length;
    lanceur.querySelector('button').addEventListener('click',function(){
      if(lanceur._reprendre){ lanceur._reprendre(); return; }
      /* relu dans l'état au moment du clic : « Recommencer la séance » a pu l'effacer */
      var reprise=lanceur._reprise && window.EtatSNT ? qcmLireEnCours(box,EtatSNT.champs()) : null;
      lanceur._reprise=null;
      jouerQcm(data,box,recap,lanceur,reprise);
    });
  });
}
/* QCM REPRIS APRÈS UNE SORTIE (signalé le 12/10/2026 en 1re : « quand tu
   sors de la page ou que tu la rafraîchis, les questions auxquelles tu as
   répondu disparaissent »). Chaque réponse part dans …/qcm-N-encours ; la
   restauration propose de reprendre à la question suivante. Fini ou
   abandonné, le relevé est vidé — on écrit [''] au lieu de supprimer la
   clé : la fusion avec la base la ressusciterait. */
function qcmCle(box){
  var et=box.closest('.step');
  if(!et || !window.EtatSNT || !EtatSNT.actif()) return null;
  var k=EtatSNT.cle(et);
  return k ? k+'/qcm-'+$$('.qcmbox',et).indexOf(box) : null;
}
function qcmJuste(q,k){
  if(!Array.isArray(q.r)) return k===q.r;
  var a=q.r.slice().sort(function(x,y){return x-y;}), b=(k||[]).slice().sort(function(x,y){return x-y;});
  return a.length===b.length && b.every(function(v,n){ return v===a[n]; });
}
function qcmEnCours(box,choix){
  var k=qcmCle(box); if(!k) return;
  EtatSNT.noterChamps(k+'-encours', [choix && choix.length ? JSON.stringify(choix) : '']);
}
function qcmLireEnCours(box,champs){
  var k=qcmCle(box), v=k && champs[k+'-encours'];
  if(!v || !v[0]) return null;
  try{ var l=JSON.parse(v[0]); return Array.isArray(l) && l.length ? l : null; }catch(e){ return null; }
}
/* QCM RÉDUIT (24/09/2026) : comme la fenêtre d'écriture, le QCM se range
   pour laisser relire l'énoncé, et se reprend à la même question, réponses
   déjà données comprises. Le panneau n'est pas vidé : il est seulement
   caché. Un seul QCM en cours à la fois — en lancer un autre abandonne
   celui qui était réduit, comme « ✕ abandonner ». */
var qcmReduit=null;
function jouerQcm(data,box,recap,lanceur,reprise){
  if(qcmReduit) qcmReduit();
  box.dataset.encours='1';                 /* le cadre passe au bleu */
  var i=0, resultats=[];
  var bouton=lanceur.querySelector('button'), libelle=bouton.textContent;
  if(reprise){
    resultats=reprise.slice(0,data.length).map(function(choix,k){ return {bon:qcmJuste(data[k],choix),choix:choix}; });
    i=Math.min(resultats.length,data.length-1);
    libelle=box.dataset.fait==='1'?'Refaire le QCM':'Commencer';
  }
  /* PAS focus-on ici : sa règle de flou visait aussi .qcm-back, qui devenait
     illisible et incliquable. Le panneau a déjà son propre voile
     (backdrop-filter). qcm-on ne sert qu'à masquer les éléments flottants. */
  document.body.classList.add('qcm-on');
  fondQcm.classList.add('on');
  var pan=$('.qcm-panel',fondQcm);
  function reduire(){
    fondQcm.classList.remove('on');
    document.body.classList.remove('qcm-on');
    bouton.textContent='▶ Reprendre le QCM (question '+(i+1)+' / '+data.length+')';
    lanceur.classList.add('qcm-reduit');
    lanceur._reprendre=function(){
      document.body.classList.add('qcm-on');
      fondQcm.classList.add('on');
      lanceur.classList.remove('qcm-reduit');
      bouton.textContent=libelle;
      var r=$('.qreduire',pan); if(r) r.focus();
    };
    qcmReduit=abandonner;
    bouton.focus({preventScroll:true});
  }
  fondQcm._reduire=reduire;
  /* quitter le QCM pour de bon : le lanceur retrouve son état */
  function oublier(){
    lanceur._reprendre=null; lanceur.classList.remove('qcm-reduit');
    if(qcmReduit===abandonner) qcmReduit=null;
    if(fondQcm._reduire===reduire) fondQcm._reduire=null;
  }
  function dessiner(){
    var q=data[i];
    var dots=data.map(function(_,k){
      var c=resultats[k]?(resultats[k].bon?'ok':'ko'):'';
      return '<i class="'+c+(k===i?' cur':'')+'"></i>';
    }).join('');
    pan.innerHTML='<div class="qtop"><span class="qn">Question '+(i+1)+' / '+data.length+
      '</span><span class="qdots">'+dots+'</span>'+
      '<button type="button" class="qclose qreduire" aria-label="Réduire le QCM pour relire le cours : tu le reprendras à cette question">'+
      '— <span>réduire</span></button>'+
      '<button type="button" class="qclose" aria-label="Abandonner le QCM : rien ne sera validé">'+
      '✕ <span>abandonner</span></button>'+
      '</div><h4 tabindex="-1">'+q.q+'</h4><div class="qzone"></div>';
    $('.qreduire',pan).addEventListener('click',reduire);
    $('.qclose:not(.qreduire)',pan).addEventListener('click',abandonner);
    var zone=$('.qzone',pan);
    /* CHOIX MULTIPLE (01/08/2026) : si q.r est un TABLEAU d'indices,
       on bascule en mode « coche tout ce qui convient ». Un entier
       reste un choix unique — tous les QCM déjà écrits fonctionnent
       sans être touchés.
       Le mode multiple ne valide pas au clic : il faut cocher puis
       confirmer, sinon le premier clic fermerait la question. */
    var multi = Array.isArray(q.r);
    if(multi){
      var c=document.createElement('p');
      c.className='qmulti-consigne';
      c.textContent='Coche tout ce qui convient ('+q.r.length+' réponses), puis valide.';
      zone.appendChild(c);
    }
    /* data-melange (28/12/2026) : les options sortent dans un ordre tiré au
       hasard à chaque affichage. Deux voisins n'ont plus « la réponse B » en
       commun. Les réponses restent notées par leur rang d'origine (data-k). */
    var ordre=q.o.map(function(_,k){ return k; });
    if(box.hasAttribute('data-melange')) for(var x=ordre.length-1;x>0;x--){
      var y=Math.floor(Math.random()*(x+1)), z=ordre[x]; ordre[x]=ordre[y]; ordre[y]=z;
    }
    ordre.forEach(function(k){
      var txt=q.o[k];
      var b=document.createElement('button');
      b.dataset.k=k;
      b.type='button'; b.className='qopt'+(multi?' qmulti':'');
      /* Le libellé d'une option peut porter du balisage — <code> pour
         une adresse IP, <sup> pour « 1er ». La question (q.q) passait
         déjà par innerHTML ; l'option, elle, était en textContent et
         affichait « <code>192.168.1.226</code> » en toutes lettres.
         Incohérence corrigée le 01/08/2026 (signalée en test réel).
         On n'ouvre pas innerHTML en grand pour autant : seules
         quelques balises de mise en forme sont rendues, le reste
         reste du texte. La source est le fichier de cours, donc de
         confiance — mais une réponse d'élève ne doit JAMAIS passer
         par ce chemin (voir rendreRetour, qui échappe tout). */
      b.innerHTML = baliserSobre(txt);
      if(multi){
        b.setAttribute('aria-pressed','false');
        b.addEventListener('click',function(){
          var on=b.classList.toggle('coche');
          b.setAttribute('aria-pressed', on?'true':'false');
          var valider=zone.parentNode.querySelector('.qmulti-ok');
          if(valider) valider.disabled = !zone.querySelector('.qopt.coche');
        });
      } else {
        b.addEventListener('click',function(){ repondre(k); });
      }
      zone.appendChild(b);
    });
    if(multi){
      var v=document.createElement('button');
      v.type='button'; v.className='qmulti-ok'; v.disabled=true;
      v.textContent='Valider ma réponse';
      v.addEventListener('click',function(){
        var choisis=[];
        $$('.qopt',pan).forEach(function(b){ if(b.classList.contains('coche')) choisis.push(+b.dataset.k); });
        repondre(choisis);
      });
      pan.appendChild(v);
    }
  }
  /* Échappe tout, puis restaure une courte liste de balises de mise en
     forme. Ordre important : on échappe D'ABORD, sinon un attribut
     malicieux passerait. */
  function baliserSobre(t){
    var e = String(t)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    /* On rouvre les balises de mise en forme. Elles peuvent porter un
       attribut lang — « <i lang="en">binary digit</i> » — que la version
       d'origine ne reconnaissait pas : la balise restait échappée et
       l'élève lisait le code source dans l'option. Aucun autre attribut
       n'est restauré : ni style, ni class, ni surtout on*. */
    e = e.replace(
      /&lt;(\/?)(code|b|i|sup|sub|em|strong|abbr)((?:\s+lang=&quot;[A-Za-z-]{2,8}&quot;)?)\s*&gt;/g,
      function(_, fin, tag, attr){ return '<'+fin+tag+attr.replace(/&quot;/g,'"')+'>'; });
    /* Puis les entités typographiques du fichier de cours, que
       l'échappement ci-dessus a neutralisées : « 1&nbsp;073&nbsp;741 »
       s'affichait en toutes lettres dans l'option (audit du 22/08/2026).
       Une entité ne peut pas ouvrir de balise : la restaurer est sans
       risque, « &amp;#60; » redonne un chevron TEXTE, pas un élément. */
    return e.replace(/&amp;(nbsp|amp|lt|gt|times|deg|hellip|laquo|raquo|#\d{2,5}|#x[0-9A-Fa-f]{2,5});/g, '&$1;');
  }
  function repondre(k){
    var q=data[i], multi=Array.isArray(q.r);
    /* En multiple, k est un tableau d'indices. Juste = exactement le
       bon ensemble : ni oubli, ni case en trop. Cocher tout ne doit
       pas donner le point. */
    var bon = qcmJuste(q,k);
    resultats[i]={bon:bon,choix:k};
    qcmEnCours(box, resultats.map(function(r){ return r.choix; }));
    var estBonne = function(n){ return multi ? q.r.indexOf(n)>=0 : n===q.r; };
    var aChoisi  = function(n){ return multi ? k.indexOf(n)>=0 : n===k; };
    $$('.qopt',pan).forEach(function(b){
      var n=+b.dataset.k;
      b.disabled=true;
      b.classList.remove('coche');
      if(estBonne(n)) b.classList.add('bon');
      else if(aChoisi(n)) b.classList.add('mauvais');
    });
    var ok=pan.querySelector('.qmulti-ok'); if(ok) ok.remove();
    var libelle = multi
      ? q.r.map(function(n){ return baliserSobre(q.o[n]); }).join(' + ')
      : baliserSobre(q.o[q.r]);
    var f=document.createElement('div');
    f.className='qfeed';
    f.innerHTML=(bon?'<b>Bonne réponse.</b> ':'<b>Il fallait : '+libelle+'.</b> ')+(q.c||'');
    pan.appendChild(f);
    var act=document.createElement('div');
    act.className='qact';
    act.innerHTML='<button type="button">'+(i<data.length-1?'Question suivante →':'Terminer')+'</button>';
    pan.appendChild(act);
    act.querySelector('button').addEventListener('click',function(){
      if(i<data.length-1){
        i++; dessiner();
        /* le focus va à l'énoncé, jamais à une option : aucune ne doit
           paraître présélectionnée (04/10/2026) */
        var h=$('h4',pan); if(h) h.focus({preventScroll:true});
      }
      else terminer();
    });
  }
  function abandonner(){
    /* sortie sans validation : rien n'est enregistré, l'étape reste à faire */
    qcmEnCours(box, null);
    delete box.dataset.encours;
    fondQcm.classList.remove('on');
    document.body.classList.remove('qcm-on');
    pan.innerHTML='';
    oublier(); bouton.textContent=libelle;
  }
  function terminer(){
    fondQcm.classList.remove('on');
    document.body.classList.remove('qcm-on');
    oublier();
    var n=resultats.filter(function(r){return r.bon;}).length;
    var h='<div class="rh">Récapitulatif — '+n+' / '+data.length+' bonnes réponses</div>';
    data.forEach(function(q,k){
      /* q.r peut être un tableau (« coche tout ce qui convient ») : le
         récapitulatif affichait « undefined » (corrigé le 28/12/2026) */
      h+='<div class="rl">'+q.q+'<br><b>'+[].concat(q.r).map(function(n){ return q.o[n]; }).join(' + ')+'</b>'+(q.c?'<span class="comp">'+q.c+'</span>':'')+'</div>';
    });
    recap.innerHTML=h; recap.style.display='block';
    lanceur.querySelector('button').textContent='Refaire le QCM';
    /* « ✓ Déjà fait — 5/7 », posé au rechargement par cocheQcm(), gardait le
       score du premier essai quand on refaisait le QCM (signalé en terminale
       le 19/11/2026). Il prend le score qu'on vient de faire. */
    var dejaFait=lanceur.querySelector('.qcm-fait');
    if(dejaFait) dejaFait.textContent='✓ Déjà fait — '+n+'/'+data.length;
    /* QCM fini, quelle que soit l'étape : la garde de fin d'étape le lit, et
       on le garde en base pour qu'il le reste après un rechargement — même
       si l'étape, elle, attend encore une réponse rédigée (11/10/2026). */
    box.dataset.fait='1';
    /* le QCM diagnostic (data-facultatif) garde aussi sa trace depuis le
       16/10/2026 : il ne compte toujours pas pour l'étape (la garde l'ignore),
       mais l'élève qui l'a fait ne se le voit plus proposer comme neuf. */
    var kQ=qcmCle(box);
    if(kQ){ qcmEnCours(box, null); EtatSNT.noterChamps(kQ, [n+'/'+data.length]); }
    /* validation À L'ENVOI : le QCM fait est le QCM validé, juste ou faux.
       Sauf data-facultatif : un QCM de diagnostic ne valide pas l'étape,
       sinon l'élève l'aurait « faite » sans avoir rien produit. */
    var etape=box.hasAttribute('data-facultatif') ? null : box.closest('.step');
    /* Même règle que les réponses rédigées (bloc du mode focus, 24/09/2026) :
       une étape qui porte encore une question rédigée sans réponse n'est pas
       faite. Elle le sera à l'envoi de cette réponse. Le sélecteur est
       recopié ici : les deux blocs du fichier ne se voient pas. */
    if(etape && Array.prototype.some.call(etape.querySelectorAll('[data-focus]:not(.rempli)'), function(f){
      return !f.closest('details, .bonus-wrap, .bonus, .plus-loin') && f.closest('.step')===etape;
    })){
      etape.dataset.qcmScore=n+'/'+data.length;
      etape=null;
    }
    if(etape){
      etape.classList.add('is-done');
      etape.dataset.qcmScore=n+'/'+data.length;
      etape.dispatchEvent(new CustomEvent('etape-validee',{bubbles:true}));
    }
    document.dispatchEvent(new CustomEvent('cadre-maj'));
    majBarre();
  }
  /* repris alors que toutes les questions avaient leur réponse : il ne
     manquait que « Terminer » */
  if(reprise && resultats.length>=data.length){ terminer(); return; }
  dessiner();
}

/* --- Trous : lire, réécrire, et la clé sous laquelle on les range.
       Le bloc n'a pas de code propre : sa clé est celle de l'étape,
       suffixée par son rang parmi les blocs à trous de cette étape.
       Même réserve que pour les étapes : clé positionnelle. --- */
function clozeChamps(bloc){
  /* Les champs de relevé et de rappel n'ont pas de réponse attendue — c'est
     tout leur objet : on y recopie ce qu'un outil affiche, puis on tente de
     s'en souvenir. Ils étaient donc invisibles pour la persistance, et le
     relevé d'un élève disparaissait au rechargement. Ajoutés le 22/08/2026. */
  return Array.prototype.slice.call(bloc.querySelectorAll(
    'input[data-answer],select[data-answer],input[data-releve-champ],input[data-rappel-champ]'));
}
function clozeLire(bloc){
  return clozeChamps(bloc).map(function(e){ return e.value; });
}
/* Seulement dans les champs où l'élève n'a rien écrit PENDANT CETTE VISITE :
   la base peut répondre après lui, et ses mots gagnent. Une valeur remise par
   le navigateur (bouton Précédent) n'émet aucun événement : elle cède la place
   à la base. Rend vrai s'il avait déjà tapé autre chose que ce qui revient. */
['input','change'].forEach(function(ev){
  document.addEventListener(ev,function(e){ if(e.target && e.target.closest && e.target.closest('.cloze')) e.target._tape=true; },true);
});
function clozeEcrire(bloc,valeurs){
  var tape=false;
  clozeChamps(bloc).forEach(function(e,i){
    if(i>=valeurs.length) return;
    var vierge=e.tagName==='SELECT' ? (e.selectedIndex<=0 || !e.value) : (!e.value || e.value===e.defaultValue);
    if(vierge || !e._tape) e.value=valeurs[i];
    else if(e.value!==valeurs[i]) tape=true;
  });
  return tape;
}
function clozeCle(bloc){
  if(!window.EtatSNT || !EtatSNT.actif()) return null;
  var step=bloc.closest('.step'); if(!step) return null;
  var k=EtatSNT.cle(step); if(!k) return null;
  /* Un bloc qui porte son propre data-cle garde une clé stable, indépendante
     de sa position : le relevé de l'étape DNS est lu par le rappel de mémoire,
     et une clé positionnelle aurait changé au premier bloc ajouté avant lui. */
  if(bloc.dataset.cle) return k+'/'+bloc.dataset.cle;
  var freres=step.querySelectorAll('.cloze');
  return k+'/cloze-'+Array.prototype.indexOf.call(freres,bloc);
}

/* La trace d'un bloc de trous n'existe que s'il a été retouché : elle dit
   alors s'il a été revérifié depuis. */
function clozeTrace(bloc,v){
  var k=cadresActifs() ? clozeCle(bloc) : null;
  if(k && EtatSNT.champs()[k+'-ok']) EtatSNT.noterChamps(k+'-ok',[v]);
}

/* ---------- 4 bis. Étape validée à la première manipulation ----------
   Une étape d'ouverture — un nuancier de couleurs, un curseur, une
   démonstration — n'a ni exercice ni QCM. Elle restait donc « à faire » à
   vie, et la barre annonçait « 3 sur 4 » à un élève qui avait pourtant tout
   fait (audit du 23/08/2026, module M1 étape 2.3).
   Elle se valide à la PREMIÈRE interaction réelle : un contrôle qu'on
   manipule, jamais le simple affichage de l'étape.
   Attribut explicite plutôt que détection implicite : c'est un choix
   pédagogique, il doit se lire dans la page. */
function initValideSurInteraction(){
  $$('[data-valide-sur-interaction]').forEach(function(el){
    var step=el.matches('[data-step]') ? el : (el.closest('[data-step]')||el);
    var fait=false;
    function valider(e){
      if(fait) return;
      var cible=e.target && e.target.closest
        ? e.target.closest('button,input,select,textarea,[role="slider"],[data-manip]') : null;
      if(!cible) return;                 /* un clic sur le fond de la carte ne compte pas */
      fait=true;
      if(!step.classList.contains('is-done')) step.classList.add('is-done');
      step.dispatchEvent(new CustomEvent('etape-validee',{bubbles:true}));
    }
    ['input','change','click'].forEach(function(ev){ el.addEventListener(ev,valider); });
  });
}

/* ---------- 5. Trous tolérants (3 états + indices) ---------- */
function initCloze(){
  $$('.cloze').forEach(function(bloc){
    /* le bouton Vérifier est un FRÈRE du bloc .cloze (il vit dans le .field),
       pas un descendant : le chercher dans le bloc renvoyait toujours null. */
    var conteneur = bloc.closest('.field') || bloc.parentElement;
    var btn = conteneur ? conteneur.querySelector('[data-check-cloze]') : null;
    if(btn){ var neuf=btn.cloneNode(true); btn.parentNode.replaceChild(neuf,btn); btn=neuf; }
    /* la garde de fin d'étape (module EtatSNT) n'exige ce bloc que si son
       bouton est bien le sien et toujours dans la page */
    bloc._verifier=btn;
    var msg=document.createElement('div'); msg.className='cloze-msg'; bloc.appendChild(msg);

    /* Variante « étiquette compacte » (25/07/2026) : le texte des indices ne
       s'insère plus dans le flux du paragraphe — il se range ici, en pied de
       bloc, relié au trou par un numéro. Le paragraphe ne bouge plus. */
    var pied=document.createElement('div'); pied.className='indices-pied';
    bloc.insertBefore(pied,msg);

    /* Aide « où chercher » (25/07/2026). Sur un exercice de lecture de document
       — carte, schéma —, l'information est déjà à l'écran : la seule aide
       légitime dit OÙ la trouver, jamais ce qu'elle est. Elle est donc visible
       d'emblée, comme une consigne, et aucun indice de contenu n'est installé.
       Retirer data-aide="localisation" du bloc restaure les indices : les
       attributs data-indice1/2 restent en place, rien n'est perdu. */
    var aideLoc = bloc.dataset.aide === 'localisation';
    if(aideLoc && bloc.dataset.ou){
      var ou=document.createElement('div'); ou.className='cloze-ou';
      var lab=document.createElement('b'); lab.textContent='Où chercher';
      ou.appendChild(lab);
      ou.appendChild(document.createTextNode(' — '+bloc.dataset.ou));
      bloc.insertBefore(ou, bloc.firstChild);
    }

    $$('input[data-answer]',bloc).forEach(function(inp,rang){
      /* La largeur suit la réponse attendue au lieu d'être imposée en pixels :
         le rythme typographique du paragraphe est préservé. Marge de 2 pour ne
         pas livrer la longueur exacte, bornes pour rester lisible. */
      if(!inp.getAttribute('size')){
        var L=(inp.dataset.answer||'').length;
        var court=inp.classList.contains('short');
        inp.setAttribute('size', String(court
          ? Math.min(8, Math.max(3, L+1))
          : Math.min(18, Math.max(5, L+2))));
      }
      if(aideLoc || !inp.dataset.indice1) return;

      var num=document.createElement('sup');
      num.className='num-trou'; num.textContent=String(rang+1); num.hidden=true;
      inp.insertAdjacentElement('afterend',num);

      var b=document.createElement('button');
      b.type='button'; b.className='indice'; b.textContent='indice';
      b.dataset.niveau='0';
      /* Audit Loïc : aucun indice tant que l'élève n'a pas tenté sa chance, puis
         seulement en face des trous faux. Le bouton est créé mais masqué. */
      b.hidden = true;
      inp._indiceBtn = b; inp._indiceNum = num; inp._indiceRang = rang+1;
      num.insertAdjacentElement('afterend',b);

      b.addEventListener('click',function(){
        var n=parseInt(b.dataset.niveau,10)+1;
        var t=inp.dataset['indice'+n];
        if(!t){ b.disabled=true; return; }
        b.dataset.niveau=n;
        var item=pied.querySelector('[data-trou="'+rang+'"]');
        if(!item){
          item=document.createElement('div');
          item.className='ind-item'; item.dataset.trou=String(rang);
          item.innerHTML='<span class="ind-num"></span><span class="ind-txt"></span>';
          item.querySelector('.ind-num').textContent=String(rang+1);
          pied.appendChild(item);
        }
        item.querySelector('.ind-txt').textContent=t;
        if(!inp.dataset['indice'+(n+1)]) b.disabled=true;
      });
    });
    bloc._piedIndices = pied;

    if(!btn) return;
    /* ↺ REFAIRE CET EXERCICE (28/11/2026) — remplace le « Recommencer » de la
       séance, qui effaçait tout pour s'entraîner sur un seul exercice (demandé
       par un élève de 1re le 23/11, validé par Loïc). Vide les trous, les
       indices, le message et la correction révélée, à l'écran et en base.
       L'étape déjà validée le reste : une étape faite n'est jamais défaite.
       Le bouton apparaît après le premier « Vérifier ». Écritures de classe
       par toggle(t,false) : rien n'est réécrit quand rien ne change. */
    var refaire=document.createElement('button');
    refaire.type='button'; refaire.className='btn ghost refaire-exo';
    refaire.textContent='↺ Refaire'; refaire.hidden=true;
    btn.insertAdjacentElement('afterend',refaire);
    refaire.addEventListener('click',function(){
      clozeChamps(bloc).forEach(function(e){
        if(e.tagName==='SELECT') e.selectedIndex=0; else e.value='';
        ['juste','presque','revoir','ok','no'].forEach(function(t){ e.classList.toggle(t,false); });
      });
      $$('.indice',bloc).forEach(function(b){ b.hidden=true; b.disabled=false; b.dataset.niveau='0'; });
      $$('.num-trou',bloc).forEach(function(nb){ nb.hidden=true; });
      pied.innerHTML='';
      msg.innerHTML='';
      delete bloc.dataset.essaisFaits; delete bloc.dataset.correctionForcee; delete bloc.dataset.verifie; delete bloc.dataset.retouche;
      $$('[data-reveal-juste]',conteneur).forEach(function(r){ r.classList.toggle('show',false); });
      var bc=conteneur.querySelector('[data-voir-correction]'); if(bc) bc.hidden=true;
      var v=conteneur.querySelector('.verdict'); if(v && v.textContent){ v.className='verdict'; v.textContent=''; }
      var k=clozeCle(bloc); if(k && window.EtatSNT) EtatSNT.noterChamps(k, clozeLire(bloc));
      clozeTrace(bloc,'');
      refaire.hidden=true;
      var premier=clozeChamps(bloc)[0]; if(premier) premier.focus();
    });
    btn.addEventListener('click',function(){ refaire.hidden=false; });
    /* Pages à cadres : retouché après « Vérifier », le bloc attend qu'on y
       retouche. Sinon il suffisait de remplir n'importe quoi dans les cases
       rouges pour lire « Fait » et ouvrir le « à retenir ». Ce qui est tapé
       est gardé en base (trace …-ok à 'm') : au retour, rien n'est recorrigé
       sans l'élève. data-verifie, que lit la garde, ne bouge pas. */
    if(cadresActifs()) ['input','change'].forEach(function(ev){
      bloc.addEventListener(ev,function(e){
        if(bloc.dataset.verifie!=='1' || clozeChamps(bloc).indexOf(e.target)<0) return;
        bloc.dataset.retouche='1';
        ['juste','presque','revoir'].forEach(function(t){ e.target.classList.toggle(t,false); });
        if(ev!=='change') return;
        var kr=clozeCle(bloc); if(!kr) return;
        EtatSNT.noterChamps(kr, clozeLire(bloc)); 
        /* avec le dernier score vérifié, que rien d'autre ne garderait */
        var st=bloc.closest('[data-step]'), sc=st && st.dataset.clozeScore;
        EtatSNT.noterChamps(kr+'-ok', sc ? ['m',sc] : ['m']);
      });
    });
    btn.addEventListener('click',function(){
      delete bloc.dataset.retouche; clozeTrace(bloc,'1');
      /* Instantané AVANT correction : le moteur réécrit la valeur des
         réponses « presque » avec la bonne orthographe. Capturer après
         ferait perdre à l'élève, au retour, le message qui lui signale
         sa faute — signalée, jamais sanctionnée (décision du 21/07). */
      var kChamp=clozeCle(bloc);
      if(kChamp && window.EtatSNT) EtatSNT.noterChamps(kChamp, clozeLire(bloc));
      var n=0,ok=0,presque=0,fautes=[];
      $$('input[data-answer]',bloc).forEach(function(inp){
        n++;
        inp.classList.remove('juste','presque','revoir');
        var saisi=normaliser(inp.value);
        if(!saisi){ inp.classList.add('revoir'); return; }
        var att=[inp.dataset.answer].concat((inp.dataset.variantes||'').split('|'))
                 .map(normaliser).filter(Boolean);
        var exact=att.indexOf(saisi)>=0;
        var proche=!exact && att.some(function(a){ return distance(saisi,a)<=seuil(a); });
        if(exact){ inp.classList.add('juste'); ok++; }
        else if(proche){
          inp.classList.add('presque'); ok++; presque++;
          fautes.push(inp.dataset.answer);
          inp.value=inp.dataset.answer;
        }
        else inp.classList.add('revoir');
        /* l'indice n'apparaît qu'après cette vérification, et uniquement si c'est faux */
        if(inp._indiceBtn){
          var faux = inp.classList.contains('revoir');
          inp._indiceBtn.hidden = !faux;
          /* le numéro n'apparaît qu'avec l'indice : tant que tout va bien, le
             paragraphe reste propre */
          if(inp._indiceNum) inp._indiceNum.hidden = !faux;
          if(!faux && bloc._piedIndices){
            var vieux=bloc._piedIndices.querySelector('[data-trou="'+(inp._indiceRang-1)+'"]');
            if(vieux) vieux.remove();
          }
        }
      });
      /* trous en menu déroulant : correction exacte, sans Levenshtein (ajout 22/07) */
      $$('select[data-answer]',bloc).forEach(function(sel){
        n++;
        sel.classList.remove('juste','presque','revoir');
        if(!sel.value){ sel.classList.add('revoir'); return; }
        if(normaliser(sel.value)===normaliser(sel.dataset.answer)){ sel.classList.add('juste'); ok++; }
        else sel.classList.add('revoir');
      });
      var h='';
      if(ok===n) h+='<span class="m-ok">Tout est juste'+(presque?' — attention à l\'orthographe, je l\'ai corrigée pour toi.':'.')+'</span>';
      else{
        if(presque) h+='<span class="m-presque">'+presque+' réponse(s) acceptée(s) malgré une faute d\'orthographe : '+fautes.join(', ')+'.</span><br>';
        /* La phrase « un bouton indice vient d'apparaître » a sauté
           le 22/08/2026 : l'élève voit le bouton, la lui décrire alourdit
           le message sans rien lui apprendre. Le rappel « Où chercher »
           reste, lui : il dit où lire, pas ce qui est déjà à l'écran. */
        h+='<span class="m-ko">'+(n-ok)+' réponse(s) à revoir.'
             + (aideLoc ? ' Tout est dans le document : relis le rappel « Où chercher » en haut de l\'exercice.' : '')
             + '</span>';
      }
      $('.cloze-msg',bloc).innerHTML=h;

      /* ---- Correction détaillée, révélée seulement si tout est juste ----
         Demandée pour l'étape 1.2 du module M1 (audit du 22/08/2026, §3.5) :
         montrer le calcul complet en entier, mais APRÈS la réussite — sinon
         c'est le corrigé posé à côté de l'exercice. Se referme si l'élève
         modifie et revérifie faux : le corrigé suit l'état réel. */
      /* Seuil de révélation, réglable PAR EXERCICE (23/08/2026, audit M1).
         Par défaut rien ne change : la correction détaillée ne s'ouvre que si
         tout est juste, et se referme si l'élève fausse ensuite. Deux attributs
         posés sur le .field ouvrent les deux autres comportements demandés :
           · data-essais-avant-correction="3" — au 3ᵉ clic sur « Vérifier »,
             l'élève a le droit de voir, même faux : il a vraiment cherché ;
           · data-correction-bouton — au seuil, la correction ne s'ouvre pas
             d'elle-même, un bouton apparaît. Celui qui veut encore chercher
             n'a pas le corrigé sous les yeux.
         Sans ces attributs, aucune séquence existante ne bouge d'un pixel. */
      var champCorr=bloc.closest('.field')||bloc.parentElement;
      if(champCorr){
        var tout=n>0 && ok===n;
        /* PAS « seuil » : ce nom est déjà celui de la fonction de tolérance
           orthographique (ligne ~1475). Un var du même nom la masquerait dans
           toute cette fonction — hoisting — et distance()<=seuil(a) planterait. */
        var seuilEssais=parseInt(champCorr.dataset.essaisAvantCorrection,10)||0;
        /* la reprise reclique « Vérifier » pour recorriger : ce n'est pas un
           essai de l'élève, elle ne consomme pas le seuil (voir restaurer()) */
        if(seuilEssais && !bloc.dataset.sansCompter)
          bloc.dataset.essaisFaits=String((parseInt(bloc.dataset.essaisFaits,10)||0)+1);
        var atteint=seuilEssais>0 && (parseInt(bloc.dataset.essaisFaits,10)||0)>=seuilEssais;
        var parBouton=champCorr.hasAttribute('data-correction-bouton');
        var montrer=tout || bloc.dataset.correctionForcee==='1' || (atteint && !parBouton);
        $$('[data-reveal-juste]',champCorr).forEach(function(r){
          /* on n'écrit la classe QUE si elle change : un MutationObserver
             surveille tout le sous-arbre des .steps, et une écriture
             inconditionnelle le réveille pour rien */
          if(r.classList.contains('show')!==montrer) r.classList.toggle('show',montrer);
        });
        if(seuilEssais && parBouton){
          var bc=champCorr.querySelector('[data-voir-correction]');
          if(!bc){
            bc=document.createElement('button');
            bc.type='button'; bc.className='btn ghost sm';
            bc.setAttribute('data-voir-correction','');
            bc.textContent='Afficher la correction';
            bc.hidden=true;
            var cible=champCorr.querySelector('[data-reveal-juste]');
            if(cible) cible.parentNode.insertBefore(bc,cible); else champCorr.appendChild(bc);
            bc.addEventListener('click',function(){
              bloc.dataset.correctionForcee='1';
              $$('[data-reveal-juste]',champCorr).forEach(function(r){
                if(!r.classList.contains('show')) r.classList.add('show');
              });
              bc.hidden=true;
            });
          }
          bc.hidden=!(atteint && !montrer);
        }
      }

      /* ---- Débriefing d'ordre de grandeur, révélé sous condition ----
         Ajouté le 22/08/2026 (audit de l'étape des câbles sous-marins).
         Le texte qui explique « tu as peut-être trouvé entre tant et
         tant, c'est ce qu'on appelle un ordre de grandeur » était
         affiché d'emblée sous la question : il donnait la réponse avant
         qu'elle soit cherchée. Il ne s'ouvre plus qu'après ce clic, et
         seulement si le résultat est à peu près juste.
         Mécanisme volontairement générique et déclaratif — aucun code
         propre à une question : un trou porte data-ordre (la valeur de
         référence) et, au besoin, data-ordre-tol (la tolérance en %,
         25 par défaut) ; le .reveal du champ suit. On réutilise
         .reveal/.show, le mécanisme de révélation déjà en place. */
      var trouOrdre=$('[data-ordre]',bloc);
      if(trouOrdre){
        var champOrdre=bloc.closest('.field')||bloc.parentElement;
        var revOrdre=champOrdre?$('[data-reveal]',champOrdre):null;
        if(revOrdre){
          var lu=parseFloat(String(trouOrdre.value).replace(',','.').replace(/[^0-9.\-]/g,''));
          var cible=parseFloat(trouOrdre.dataset.ordre);
          var marge=Math.abs(cible)*(parseFloat(trouOrdre.dataset.ordreTol||'25')/100);
          revOrdre.classList.toggle('show', isFinite(lu)&&isFinite(cible)&&Math.abs(lu-cible)<=marge);
        }
      }

      /* validation à l'envoi : avoir répondu suffit */
      /* Trace locale du clic sur « Vérifier ». Elle est portée par le BLOC
         et non par l'étape : une étape peut contenir deux exercices, et un
         seul « Vérifier » cliqué ne doit pas passer l'autre pour corrigé.
         Elle sert au « à retenir », qui ne s'ouvre plus avant la correction
         (audit du 22/08/2026, §4.7). */
      bloc.dataset.verifie='1';
      var etape=bloc.closest('.step');
      if(etape){
        etape.classList.add('is-done');
        etape.dataset.clozeScore=ok+'/'+n;
        etape.dispatchEvent(new CustomEvent('etape-validee',{bubbles:true}));
      }
      majBarre();
    });
  });
}

/* ---------- 6. Glossaire permanent, cherchable ---------- */
var DICO=[];
function initGlossaire(){
  /* L'origine d'un mot moissonne etait ecrite « Sequence Internet » en dur
     aux deux points de moisson : faux des qu'une autre sequence pose un
     bloc de vocabulaire ou un dictionnaire de poste. La page la declare
     maintenant sur <body data-origine-glossaire="..."> (audit ES du
     12/09/2026). */
  var ORIGINE = document.body.getAttribute('data-origine-glossaire') || 'cette séquence';
  var src=$('#dico-source');
  if(src){ try{ DICO=JSON.parse(src.textContent); }catch(e){ DICO=[]; } }
  /* Le glossaire commun de la SNT (assets/js/glossaire-snt.js, 30/12/2026) :
     tous les mots des quatre thèmes, rangés par partie du cours. Il passe
     avant les définitions propres à la page, qui le complètent. */
  var COMMUN=window.GLOSSAIRE_SNT||null;
  if(COMMUN){
    var locaux=DICO; DICO=COMMUN.mots.map(function(x){ return {mot:x.mot, def:x.def, ou:x.ou, v:x.v, origine:x.ou.map(function(o){ return COMMUN.themes[o[0]].n+', séance '+o[1]; }).join(' · ')}; });
    locaux.forEach(function(e){ if(!trouve(e.mot)) DICO.push(e); });
  }
  /* un mot du dictionnaire, par son nom ou l'une de ses autres écritures */
  function trouve(mot){
    var n=normaliser(mot);
    return DICO.filter(function(x){ return normaliser(x.mot)===n; })[0] ||
           DICO.filter(function(x){ return (x.v||[]).some(function(v){ return normaliser(v)===n; }); })[0];
  }
  /* « Avec tes mots, sans recherche » : tant que l'élève n'a pas écrit sa
     définition, le glossaire commun ne la lui souffle pas (30/12/2026). */
  if(COMMUN) $$('[data-glossaire][data-regime="restitution"]').forEach(function(z){
    var x=trouve(z.getAttribute('data-glossaire')); if(x) x.aEcrire=true;
  });

  /* Règle de la séquence : tout bloc étiqueté « vocabulaire », « glossaire » ou
     « dictionnaire » verse automatiquement ses entrées dans le dictionnaire
     embarqué. Aucun mot à recopier à la main dans #dico-source. */
  function moissonnerVocabulaire(){
    var blocs=[];
    $$('[data-vocab]').forEach(function(b){ blocs.push(b); });
    $$('.glosmot').forEach(function(b){
      if(blocs.indexOf(b)>=0) return;
      var t=$('.gl-head',b);
      if(t && /vocabulaire|glossaire|dictionnaire/i.test(t.textContent)) blocs.push(b);
    });
    blocs.forEach(function(b){
      $$('.ventree',b).forEach(function(e){
        var m=$('.vmot',e), d=$('.vdef',e);
        if(!m) return;
        var mot=m.textContent.trim().replace(/\s+/g,' ');
        var def=d?d.textContent.trim().replace(/\s+/g,' '):'';
        if(!mot) return;
        var ex=trouve(mot);
        if(ex){ if(!ex.def) ex.def=def; }
        else DICO.push({mot:mot, def:def, origine:ORIGINE});
      });
    });
  }
  moissonnerVocabulaire();

  /* Depuis le retrait du bloc « Vocabulaire » de l'étape 1.3 (doublon), le
     dictionnaire du poste d'écoute est la seule source de ces mots : il verse
     donc lui aussi ses entrées dans le glossaire permanent. */
  function moissonnerDictionnaire(){
    $$('.poste-dico dl').forEach(function(dl){
      var mot=null;
      Array.prototype.slice.call(dl.children).forEach(function(el){
        if(el.tagName==='DT'){ mot=el.textContent.trim().replace(/\s+/g,' '); return; }
        if(el.tagName!=='DD' || !mot) return;
        var def=el.textContent.trim().replace(/\s+/g,' ');
        var ex=trouve(mot);
        if(ex){ if(!ex.def) ex.def=def; }
        else DICO.push({mot:mot, def:def, origine:ORIGINE});
        mot=null;
      });
    });
  }
  /* Sauf sur une page qui tient son glossaire étape par étape (#dico-source
     avec « etape » : l'ES) : là, le dictionnaire d'un poste explique
     localement, pour comprendre la vidéo ; il n'est pas à réviser et n'entre
     pas dans le glossaire (Loïc, 03/10/2026). */
  if(!DICO.some(function(e){ return e.etape; })) moissonnerDictionnaire();
  var b=document.createElement('button');
  b.id='glo-ouvrir'; b.type='button'; b.textContent='📖 Glossaire';
  document.body.appendChild(b);
  /* le bandeau « pas connecté » (progression.js) le recouvrait en entier */
  function hausse(){ var bd=$('.acc-bandeau'); b.style.bottom=bd ? (bd.offsetHeight+10)+'px' : ''; }
  hausse(); new MutationObserver(hausse).observe(document.body,{childList:true}); window.addEventListener('resize',hausse);
  var fond=document.createElement('div');
  fond.className='glo-back';
  fond.innerHTML='<div class="glo-panel"><h3>Mon glossaire</h3>'+
    '<p class="sub">Tous les mots définis depuis le début de l\'année. Cherche un mot, il revient.</p>'+
    '<input class="rech" type="search" placeholder="Chercher un mot…" aria-label="Chercher un mot">'+
    '<div class="glo-liste"></div></div>';
  document.body.appendChild(fond);
  var partie=null;
  if(COMMUN){
    fond.querySelector('h3').textContent='Le glossaire';
    fond.querySelector('p.sub').textContent=DICO.length+' mots du cours. Choisis une partie, ou cherche un mot : la recherche fouille tout.';
    partie=document.createElement('select'); partie.className='glo-partie'; partie.setAttribute('aria-label','Partie du cours');
    partie.innerHTML='<option value="">Tout le cours de SNT</option>'+Object.keys(COMMUN.themes).map(function(k){
      var th=COMMUN.themes[k];
      return '<optgroup label="'+th.n+'"><option value="'+k+'">'+th.n+' : tout le thème</option>'+th.s.map(function(nom,i){
        return COMMUN.mots.some(function(x){ return x.ou.some(function(o){ return o[0]===k && o[1]===i+1; }); }) ? '<option value="'+k+'-'+(i+1)+'">Séance '+(i+1)+' : '+nom+'</option>' : ''; }).join('')+'</optgroup>'; }).join('');
    var ici=(document.body.getAttribute('data-sequence')||'').replace('snt-','');
    if(COMMUN.themes[ici]) partie.value=ici;
    fond.querySelector('.glo-panel').insertBefore(partie, fond.querySelector('.glo-liste'));
    var fermer=document.createElement('button'); fermer.type='button'; fermer.className='glo-fermer'; fermer.textContent='✕ Fermer';
    fermer.addEventListener('click',function(){ fond.classList.remove('on'); b.focus(); });
    fond.querySelector('.glo-panel').insertBefore(fermer, fond.querySelector('h3'));
    document.addEventListener('keydown',function(e){ if(e.key==='Escape' && fond.classList.contains('on')){ fond.classList.remove('on'); b.focus(); } });
  }
  /* Un mot du #dico-source qui déclare son « etape » (ES, audit A4) ne se
     dévoile qu'une fois cette étape validée, comme le glossaire du chapitre
     en bas de page : ouvert d'emblée, le glossaire donnait tout le cours
     avant qu'on l'ait fait (retour de Loïc du 03/10/2026). L'étape se lit
     dans son kicker (« ÉTAPE 1.2 », « RÉVISION 3.1 »). */
  function etapesFaites(){
    var ok={};
    $$('.step.is-done').forEach(function(st){
      var k=$('.step-kicker',st), m=k && k.textContent.match(/(\d+\.\d+)/);
      if(m) ok[m[1]]=true;
    });
    return ok;
  }
  function rendre(f){
    var q=normaliser(f||'');
    var faites=etapesFaites();
    function cache(e){ return !e.eleve && (e.aEcrire || !!e.etape && !faites[e.etape]); }
    var ou=partie ? partie.value : '';
    var liste=DICO.filter(function(e){
      if(!q) return !ou || (e.ou||[]).some(function(o){ return ou===o[0] || ou===o[0]+'-'+o[1]; });
      if((e.v||[]).some(function(v){ return normaliser(v).indexOf(q)>=0; })) return true;
      return normaliser(e.mot).indexOf(q)>=0 || (!cache(e) && normaliser(e.def||'').indexOf(q)>=0);
    });
    if(COMMUN){
      liste.sort(function(a,b){ return a.mot.localeCompare(b.mot,'fr'); });
      /* le mot tapé d'abord, avant ceux dont la définition le cite */
      if(q) liste.sort(function(a,b){ function r(e){ var n=normaliser(e.mot); return n===q?0:n.indexOf(q)===0?1:n.indexOf(q)>0?2:3; } return r(a)-r(b); });
    }
    var h=liste.map(function(e){
      if(cache(e))
        return '<div class="glo-entree vide"><div class="m">'+e.mot+'</div>'+
          '<div class="o">'+(e.origine||'cette séquence')+(e.hp?' · hors programme':'')+'</div>'+
          '<div class="d">'+(e.aEcrire ? 'À toi d’écrire cette définition dans le cours. Elle s’affichera ici ensuite.' : 'À découvrir — étape '+e.etape+'.')+'</div></div>';
      var perso=e.eleve||'';
      /* pointillé seulement si le mot n'a AUCUNE définition — ni celle de
         l'élève, ni celle de référence ; sinon l'entrée est pleine. */
      var etat = perso ? '' : (e.def ? ' ref' : ' vide');
      return '<div class="glo-entree'+etat+'"><div class="m">'+e.mot+'</div>'+
        '<div class="o">'+(e.origine||'cette séquence')+(e.hp?' · hors programme':'')+'</div>'+
        '<div class="d">'+(COMMUN && perso && e.def ? e.def+'<div class="tien"><b>Avec tes mots :</b> '+perso+'</div>' : perso||e.def||'À définir — tu le rencontreras plus loin.')+'</div></div>';
    }).join('');
    if(!h) h='<p style="font-size:13.5px;color:var(--ink-faint)">Aucun mot ne correspond. Essaie avec moins de lettres.</p>';
    $('.glo-liste',fond).innerHTML=h;
  }
  b.addEventListener('click',function(){ rendre(''); $('.rech',fond).value=''; fond.classList.add('on'); });
  if(partie) partie.addEventListener('change',function(){ $('.rech',fond).value=''; rendre(''); });
  /* un mot touché dans la page demande sa fiche complète */
  window.glossaireAEcrire=function(m){ var x=trouve(m); return !!x && !!x.aEcrire && !x.eleve; };
  document.addEventListener('glossaire-ouvre',function(e){ var m=(e.detail||{}).mot||''; $('.rech',fond).value=m; rendre(m); fond.classList.add('on'); });
  fond.addEventListener('click',function(e){ if(e.target===fond) fond.classList.remove('on'); });
  $('.rech',fond).addEventListener('input',function(e){ rendre(e.target.value); });
  /* le glossaire personnel doit être lisible par la fiche téléchargée,
     qui vit dans un autre bloc de script : on le publie sur window. */
  function publierGlossaire(){
    try{
      window.MON_GLOSSAIRE = DICO.filter(function(e){ return e.eleve && String(e.eleve).trim(); })
        .map(function(e){ return {mot:e.mot, texte:String(e.eleve).trim()}; });
    }catch(err){}
  }
  publierGlossaire();

  /* les définitions validées de l'élève alimentent le dico en direct */
  document.addEventListener('glossaire-valide',function(e){
    var d=e.detail||{};
    var ex=trouve(d.mot);
    if(ex) ex.eleve=d.texte; else DICO.push({mot:d.mot,eleve:d.texte,origine:'Internet'});
    publierGlossaire();
  });
}

/* ---------- 6 bis. « J'ai vu un bug » (03/10/2026) ----------
   Un élève CONNECTÉ signale ce qui ne marche pas ; le signalement part en
   base (Progression.signaler, bdd/schema/021) avec la page, l'étape où il
   se trouve et un résumé de l'appareil, et arrive dans l'onglet
   « Signalements » du tableau de bord. Pas de compte, pas de bouton : un
   formulaire ouvert sur un site public serait une boîte à spam. */
function resumeAppareil(){
  var ua=navigator.userAgent||'';
  /* un iPad récent se déclare « Macintosh » : il se reconnaît au tactile */
  var app = (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints>1)) ? 'iPad'
          : /iPhone/.test(ua) ? 'iPhone' : /Android/.test(ua) ? 'Android'
          : /Windows/.test(ua) ? 'Windows' : /CrOS/.test(ua) ? 'Chromebook'
          : /Macintosh/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'appareil inconnu';
  var nav = /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox'
          : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'navigateur inconnu';
  return app+' · '+nav+' · '+window.innerWidth+'×'+window.innerHeight;
}
function etapeVisible(){
  var choix=null, mi=window.innerHeight/2;
  $$('.step').forEach(function(st){
    if(st.classList.contains('masque')) return;
    var r=st.getBoundingClientRect();
    if(r.height && r.top<mi) choix=st;
  });
  if(!choix){
    /* en haut de page, aucune étape n'est encore à l'écran : l'étape en
       cours, telle que le fil d'Ariane la nomme */
    var ix=$('#prog4 .p4-ix'), et=$('#prog4 .p4-etape');
    return ((ix?ix.textContent:'')+' '+(et?et.textContent:'')).trim().slice(0,120);
  }
  var k=$('.step-kicker',choix)||$('.bonus-head .ix',choix);
  var t=$('.step-title',choix)||$('.bonus-head .bl',choix);
  var num=k?((k.textContent.match(/\d+\.\d+/)||[k.textContent.trim()])[0]):'';
  return (num+' '+(t?t.textContent.trim():'')).trim().slice(0,120);
}
function initSignalement(){
  if(typeof Progression==='undefined' || !Progression.disponible() || !Progression.signaler) return;
  Progression.session().then(function(moi){
    if(!moi) return;
    var b=document.createElement('button');
    b.id='bug-ouvrir'; b.type='button';
    b.innerHTML='<span aria-hidden="true">🐞</span> J\u2019ai vu un bug';
    document.body.appendChild(b);
    var fond=document.createElement('div');
    fond.className='bug-back';
    fond.innerHTML='<div class="bug-panel" role="dialog" aria-modal="true" aria-labelledby="bug-titre">'+
      '<h3 id="bug-titre">🐞 Qu\u2019est-ce qui ne marche pas&nbsp;?</h3>'+
      '<p class="bug-ou"></p>'+
      /* Nom et prénom demandés (Loïc, 11/10/2026) : retrouver l'élève pour
         le +0,5 sans dépendre de la table des noms. Ils partent en tête du
         message — seul nom réel de la base (bdd/schema/021). */
      '<label class="bug-label" for="bug-nom">Ton nom et ton prénom</label>'+
      '<input id="bug-nom" type="text" maxlength="80" autocomplete="name" placeholder="Nom Prénom">'+
      '<label class="bug-label" for="bug-msg">Le problème</label>'+
      '<textarea id="bug-msg" maxlength="900" rows="5" placeholder="Ce que tu as fait, ce qui s\u2019est passé, ce que tu attendais. Pas d\u2019information personnelle."></textarea>'+
      '<p class="bug-etat" aria-live="polite"></p>'+
      '<div class="bug-actions"><button type="button" class="btn ghost" data-bug-annuler>Annuler</button>'+
      '<button type="button" class="btn" data-bug-envoyer>Envoyer à mon professeur</button></div></div>';
    document.body.appendChild(fond);
    var ta=$('textarea',fond), nom=$('#bug-nom',fond), etat=$('.bug-etat',fond), envoyer=$('[data-bug-envoyer]',fond), ou='';
    function fermer(){ fond.classList.remove('on'); b.focus(); }
    b.addEventListener('click',function(){
      ou=etapeVisible();
      $('.bug-ou',fond).textContent = 'Ton professeur saura où tu étais'+(ou?' : étape '+ou:'')+'. Il verra aussi ton pseudo et ton appareil.';
      etat.textContent=''; envoyer.disabled=false;
      fond.classList.add('on'); (nom.value.trim()?ta:nom).focus();
    });
    $('[data-bug-annuler]',fond).addEventListener('click',fermer);
    fond.addEventListener('click',function(e){ if(e.target===fond) fermer(); });
    fond.addEventListener('keydown',function(e){ if(e.key==='Escape') fermer(); });
    envoyer.addEventListener('click',function(){
      var m=ta.value.trim(), n=nom.value.trim().replace(/\s+/g,' ');
      if(n.length<3){ etat.textContent='Écris ton nom et ton prénom.'; nom.focus(); return; }
      if(m.length<3){ etat.textContent='Écris au moins quelques mots.'; ta.focus(); return; }
      m='👤 '+n+'\n'+m;
      envoyer.disabled=true; etat.textContent='Envoi…';
      Progression.signaler({
        cle: document.body.getAttribute('data-sequence')||'',
        page: (location.pathname.split('/').pop()||'').replace(/\.html$/,''),
        etape: ou, message: m, appareil: resumeAppareil()
      }).then(function(){
        etat.textContent='✅ Merci, c\u2019est transmis à ton professeur.';
        ta.value='';
        setTimeout(fermer,1600);
      }).catch(function(err){
        envoyer.disabled=false;
        etat.textContent = /PLAFOND/.test(String(err&&err.message))
          ? 'Tu as déjà envoyé beaucoup de signalements aujourd\u2019hui : parles-en directement à ton professeur.'
          : 'L\u2019envoi n\u2019a pas marché. Réessaie, ou dis-le à ton professeur.';
      });
    });
  }).catch(function(){});
}

/* ---------- 7. Agrandissement des images ---------- */
function initZoom(){
  var fond=document.createElement('div');
  fond.className='zoom-back';
  fond.innerHTML='<img alt=""><div class="zc"></div>';
  document.body.appendChild(fond);
  fond.addEventListener('click',function(){ fond.classList.remove('on'); });
  $$('figure.ill img').forEach(function(img){
    img.addEventListener('click',function(){
      $('img',fond).src=img.src;
      $('img',fond).alt=img.alt;
      var cap=img.closest('figure').querySelector('figcaption');
      $('.zc',fond).textContent=cap?cap.textContent.trim():'';
      fond.classList.add('on');
    });
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){
      fond.classList.remove('on');
      /* Échap RÉDUIT le QCM ouvert (24/09/2026) : il l'abandonnait, et
         l'élève perdait ses réponses d'une touche. */
      if(fondQcm && fondQcm.classList.contains('on') && fondQcm._reduire) fondQcm._reduire();
    }
  });
}

/* ---------- 8. Démarrage ---------- */
/* ---------- Dépôt de copie d'écran (nouveau mécanisme, 22/07/2026) ----------
   L'image lue reste en mémoire JS (data URL dans le DOM), JAMAIS en localStorage.

   ⚠ CORRIGÉ LE 25/08/2026. Ce bloc appelait `verdict()` et `markDone()`, qui
   sont définis dans le PREMIER bloc du fichier — invisibles depuis ici. Chaque
   dépôt levait donc « verdict is not defined » : l'aperçu de la photo
   s'affichait, mais l'élève ne recevait aucune confirmation et surtout
   l'étape n'était JAMAIS validée. Les trois dépôts de t0 étaient touchés.
   Les fonctions équivalentes sont désormais locales à ce bloc, et la
   validation passe par l'événement 'etape-validee', comme le QCM et les
   textes à trous. */
function depotVerdict(zone,cls,msg){
  var v=$('.verdict',zone); if(!v) return;
  v.className='verdict show '+cls; v.innerHTML=msg;
}
function depotValide(zone){
  var s=zone.closest('[data-step]'); if(!s) return;
  s.classList.remove('is-wait'); s.classList.add('is-done');
  s.dispatchEvent(new CustomEvent('etape-validee',{bubbles:true}));
}
/* ---------- Photos déposées : en base, et l'élève le sait (06/10/2026) -------
   Signalé en classe : les photos déposées disparaissaient au rechargement.
   Elles ne partaient nulle part — la remontée n'avait jamais été écrite. Elles
   vont désormais dans le stockage privé « depots » (progression.js §9 quater,
   bdd/schema/025), réduites à 1000 px en JPEG, sous <compte>/<séquence>/<code>.

   🔴 La page DIT toujours si la photo est gardée. C'est le silence qui a coûté
   le travail des élèves : ils croyaient avoir enregistré. Trois issues, trois
   messages — enregistrée · pas connecté à sa classe · envoi échoué.

   Partagé par les dépôts ([data-depot]) et les fiches d'élément ([data-elem]). */
var DEPOT_COTE=1000;
function depotBase(){
  var seq=document.body ? (document.body.dataset.sequence||'') : '';
  return (seq && typeof Progression!=='undefined' && Progression.disponible() && Progression.deposerImage)
    ? { P:Progression, seq:seq } : null;
}
function depotBlob(url){
  var m=/^data:([^;,]+);base64,(.*)$/.exec(url||''); if(!m) return null;
  var bin=atob(m[2]), t=new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++) t[i]=bin.charCodeAt(i);
  return new Blob([t],{type:m[1]});
}
/* envoie, puis rappelle fin('ok' | 'invite' | 'echec' | 'local') */
function depotEnvoyer(code, url, fin){
  var B=depotBase();
  if(!B || !code){ fin('local'); return; }
  var blob=depotBlob(url);
  if(!blob || blob.type!=='image/jpeg'){ fin('echec'); return; }
  B.P.deposerImage(B.seq, code, blob).then(function(){ fin('ok'); }, function(e){
    fin(/PAS_INSCRIT|PAS_DE_SESSION/.test((e&&e.message)||'') ? 'invite' : 'echec');
  });
}
function depotRelire(code, faire){
  var B=depotBase(); if(!B || !code) return;
  B.P.lireImage(B.seq, code).then(function(url){ if(url) faire(url); });
}
function depotOublier(code){
  var B=depotBase(); if(!B || !code) return;
  B.P.supprimerImage(B.seq, code);
}
var DEPOT_MSG={
  envoi : '⏳ Enregistrement de ta photo…',
  ok    : '✅ Photo déposée et enregistrée — étape validée.',
  invite: '✅ Étape validée. ⚠ <b>Cette photo n’est pas enregistrée</b> : tu n’es pas connecté à ta classe. Connecte-toi, puis dépose-la de nouveau.',
  echec : '✅ Étape validée. ⚠ <b>Cette photo n’a pas pu être enregistrée</b> (connexion ?). Dépose-la de nouveau dans un instant.',
  local : '✅ Photo déposée — étape validée.',
  relue : '✅ Ta photo enregistrée. Tu peux la remplacer en en déposant une autre.'
};

/* n'annonce « étape validée » que si elle l'est */
function depotMot(zone, issue){
  var st=zone.closest('[data-step]'), m=DEPOT_MSG[issue];
  return st && st.classList.contains('is-done') ? m : m.replace(' — étape validée.','.').replace('✅ Étape validée. ','');
}

function initDepot(){
  $$('[data-depot]').forEach(function(zone){
    var input=$('input[type=file]',zone), apercu=$('[data-depot-apercu]',zone);
    if(!input||!apercu) return;
    var code=zone.getAttribute('data-depot-code')||'';
    function montrer(url){
      apercu.innerHTML='';
      var img=document.createElement('img'); img.src=url; img.alt='Ta photo déposée';
      apercu.appendChild(img);
      cadresBientot();
      /* 10/12/2026 : dire qu'on peut la changer, pas seulement « choisir » */
      var lab=$('.depot-btn',zone), tx=lab && lab.firstChild;
      if(tx && tx.nodeType===3 && /Choisir ma photo/.test(tx.nodeValue)) tx.nodeValue=tx.nodeValue.replace(/📷 Choisir ma photo/,'🔄 Changer ma photo');
    }
    input.addEventListener('change',function(){
      var f=input.files&&input.files[0]; if(!f) return;
      if(!/^image\//.test(f.type)){ depotVerdict(zone,'no','Choisis un fichier image (une copie d\'écran ou une photo).'); return; }
      /* data-depot-cote="1400" : une page de notes manuscrites doit rester
         lisible, par le professeur comme par l'IA (frise de l'IA, 28/11/2026).
         Plafond 1600 px : le stockage refuse au-delà de 600 Ko (bdd/schema/025). */
      var cote=Math.min(1600, parseInt(zone.getAttribute('data-depot-cote'),10)||DEPOT_COTE);
      elemRedimensionne(f,cote,function(url){
        zone.dataset.envoi='cours';
        montrer(url);
        depotValide(zone);
        depotVerdict(zone,'ok',DEPOT_MSG.envoi);
        depotEnvoyer(code,url,function(issue){
          zone.dataset.envoi=issue;
          depotVerdict(zone, issue==='ok'||issue==='local' ? 'ok' : 'presque', depotMot(zone,issue));
          cadresBientot();
        });
        input.value='';          /* redéposer le même fichier relance l'envoi */
      });
    });
    /* retour sur la page : la photo revient de la base */
    depotRelire(code,function(url){
      if($('img',apercu)) return;          /* l'élève a déjà redéposé entre-temps */
      montrer(url);
      depotVerdict(zone,'ok',DEPOT_MSG.relue);
    });
  });
}

/* ---------- Étiquettes à poser sur une photo (25/08/2026) --------------------
   Poser le nom d'un connecteur à l'endroit exact où il se trouve sur une vraie
   façade arrière. C'est plus exigeant qu'un menu déroulant : il faut trouver
   l'objet sur l'image, pas seulement reconnaître son nom dans une liste.

   ⚠ On ne se sert PAS du glisser-déposer natif HTML5 : il ne fonctionne pas au
   doigt sur iPad, qui est la cible du projet. Le geste retenu est en deux
   temps — je touche l'étiquette, je touche l'endroit —, qui marche à la souris,
   au doigt et au clavier (les étiquettes et les zones sont des <button>).
   Une zone déjà servie renvoie son étiquette au bac si on la retouche. */
/* VARIANTE LÉGENDE (04/10/2026) — <div class="etiq-jeu" data-etiquettes data-legende>
   Signalé en classe sur la vieille tour de t0 : dix noms posés SUR la photo se
   chevauchaient, et retirer une étiquette mal placée n'avait rien d'évident.
   Ici, le nom posé ne va plus sur la photo : il s'inscrit dans une légende
   numérotée, à côté, et l'emplacement devient une pastille pleine. Chaque
   ligne a son ✕ ; toucher une ligne y pose l'étiquette choisie, comme
   l'emplacement. Réserve et légende restent à l'écran pendant qu'on fait
   défiler la photo (colonne collante).
   data-recadrage="x1 x2 y1 y2" (en % de l'image) n'affiche que la partie
   utile, à la largeur de sa colonne : les emplacements grandissent d'autant.
   Les zones restent posées en % de l'image ENTIÈRE — rien à recalculer. */
function legendeEtiquettes(jeu){
  var image=$('.etiq-image',jeu), bac=$('[data-etiq-bac]',jeu);
  var cote=document.createElement('div'); cote.className='etiq-cote';
  var titre=document.createElement('p'); titre.className='etiq-cote-t';
  titre.textContent='Les étiquettes à poser';
  var ol=document.createElement('ol'); ol.className='etiq-legende';
  $$('[data-zone]',jeu).forEach(function(z,k){
    var n=(z.querySelector('.ez-n')||{}).textContent||String(k+1);
    var li=document.createElement('li');
    li.innerHTML='<span class="el-n">'+n+'</span><span class="el-nom" data-el-slot>'+
      '<span class="el-vide">—</span></span>'+
      '<button type="button" class="el-retirer" hidden aria-label="Retirer l’étiquette de l’emplacement '+n+'">✕</button>';
    li._zone=z; z._ligne=li;
    ol.appendChild(li);
  });
  bac.parentNode.insertBefore(cote, bac);
  cote.appendChild(titre); cote.appendChild(bac);
  var t2=document.createElement('p'); t2.className='etiq-cote-t'; t2.textContent='Ce que tu as posé';
  cote.appendChild(t2); cote.appendChild(ol);
  image.parentNode.insertBefore(cote, image.nextSibling);

  var r=(jeu.getAttribute('data-recadrage')||'').split(/\s+/).map(parseFloat);
  if(r.length===4 && r.every(function(x){ return !isNaN(x); })){
    var img=$('img',image), cadre=document.createElement('div');
    cadre.className='etiq-cadre';
    while(image.firstChild) cadre.appendChild(image.firstChild);
    image.appendChild(cadre);
    image.classList.add('recadree');
    var lx=r[1]-r[0], ly=r[3]-r[2];
    cadre.style.width=(10000/lx)+'%';
    cadre.style.left=(-100*r[0]/lx)+'%';
    cadre.style.height=(10000/ly)+'%';
    cadre.style.top=(-100*r[2]/ly)+'%';
    /* ratio provisoire jusqu'au chargement : un cadre de hauteur nulle
       ne serait jamais « visible », et l'image paresseuse jamais chargée */
    image.style.aspectRatio=lx+' / '+(ly*1.33);
    img.loading='eager';
    function ratio(){
      if(img.naturalWidth) image.style.aspectRatio=(img.naturalWidth*lx)+' / '+(img.naturalHeight*ly);
    }
    if(img.complete) ratio(); else img.addEventListener('load',ratio);
  }
}

function initEtiquettes(){
  $$('[data-etiquettes]').forEach(function(jeu){
    var bac=$('[data-etiq-bac]',jeu), verdictBoite=$('.verdict',jeu);
    var choisie=null;
    var LEGENDE=jeu.hasAttribute('data-legende');
    if(LEGENDE) legendeEtiquettes(jeu);
    /* où vit l'étiquette posée sur cette zone : la zone, ou sa ligne de légende */
    function place(z){ return LEGENDE ? $('[data-el-slot]',z._ligne) : z; }
    function majZones(){
      if(!LEGENDE) return;
      $$('[data-zone]',jeu).forEach(function(z){
        var e=$('[data-etiq]',place(z));
        z.classList.toggle('servie',!!e);
        $('.el-retirer',z._ligne).hidden=!e;
        $('.el-vide',z._ligne).hidden=!!e;
        z.classList.remove('z-juste','z-faux'); z._ligne.classList.remove('l-juste','l-faux');
      });
    }

    function choisir(e){
      if(choisie===e){ choisie.classList.remove('choisie'); choisie=null; jeu.classList.remove('en-cours'); return; }
      if(choisie) choisie.classList.remove('choisie');
      choisie=e; e.classList.add('choisie');
      jeu.classList.add('en-cours');
    }
    /* Ce qui est posé part dans l'état de la séquence, à chaque geste : une
       valeur par emplacement, le nom de l'étiquette ou ''. Clé = étape +
       '/etiq-N'. Sans cela, tout repartait au bac au rechargement (06/10/2026). */
    function etiqCle(){
      if(!window.EtatSNT || !EtatSNT.actif()) return null;
      var st=jeu.closest('.step'); if(!st) return null;
      var k=EtatSNT.cle(st); if(!k) return null;
      return k+'/etiq-'+Array.prototype.indexOf.call(st.querySelectorAll('[data-etiquettes]'),jeu);
    }
    function noterEtiq(){
      var k=etiqCle(); if(!k) return;
      EtatSNT.noterChamps(k, $$('[data-zone]',jeu).map(function(z){
        var e=$('[data-etiq]',place(z)); return e ? e.getAttribute('data-etiq') : '';
      }));
      if(!cadresActifs()) return;
      if(jeu.dataset.vu==='1'){
        /* retouché : « ✅ Tout est à sa place » ne vaut plus */
        etiqTrace(jeu.dataset.verifie==='1' ? 'm' : '');
        if(verdictBoite && verdictBoite.textContent){ verdictBoite.className='verdict'; verdictBoite.textContent=''; }
        document.dispatchEvent(new CustomEvent('cadre-maj'));
      }
      else if(EtatSNT.lu && !EtatSNT.lu()) etiqTrace('');
    }
    /* même trace que pour les menus (menusTrace) : '1' juste, '0' vérifié
       mais faux, 'm' retouché depuis */
    function etiqTrace(v){
      if(!cadresActifs() || jeu.dataset.sansCompter) return;
      var k=etiqCle(); if(k) EtatSNT.noterChamps(k+'-ok',[v]);
    }
    function rendre(etiq){
      if(!etiq) return;
      etiq.classList.remove('posee','juste','faux');
      bac.appendChild(etiq);
      majZones();
      noterEtiq();
    }
    $$('[data-etiq]',jeu).forEach(function(e){
      e.addEventListener('click',function(ev){ ev.stopPropagation(); choisir(e); });
    });
    function poser(z){
      var cible=place(z), deja=$('[data-etiq]',cible);
      if(!choisie){ if(deja) rendre(deja); return; }
      if(deja===choisie){ choisir(choisie); return; }
      if(deja) rendre(deja);
      choisie.classList.add('posee');
      choisie.classList.remove('choisie','juste','faux');
      cible.appendChild(choisie);
      choisie=null;
      jeu.classList.remove('en-cours');
      majZones();
      noterEtiq();
    }
    $$('[data-zone]',jeu).forEach(function(z){
      z.addEventListener('click',function(){ poser(z); });
      if(LEGENDE){
        z._ligne.addEventListener('click',function(){ if(choisie) poser(z); });
        $('.el-retirer',z._ligne).addEventListener('click',function(ev){
          ev.stopPropagation(); rendre($('[data-etiq]',place(z)));
        });
      }
    });
    majZones();

    /* La reprise (restaurer()) remet chaque étiquette à sa place, sans
       passer par les gestes : rien n'est réécrit en base pendant ce temps. */
    jeu._etiqCle=etiqCle;
    jeu._etiqRemettre=function(vals,trace){
      $$('[data-zone]',jeu).forEach(function(z,i){
        var nom=vals[i]; if(!nom) return;
        var e=$$('[data-etiq]',bac).filter(function(x){ return x.getAttribute('data-etiq')===nom; })[0];
        if(!e || $('[data-etiq]',place(z))) return;
        e.classList.add('posee');
        place(z).appendChild(e);
      });
      majZones();
      /* vérifié avant de partir : les couleurs reviennent. Sans cela, le cadre
         « Fait » repassait « En cours » au rechargement, et la fin d'étape
         redemandait le jeu. Jamais vérifié : pas de couleur, ce serait donner
         la réponse. */
      var pleines=$$('[data-zone]',jeu).every(function(z){ return $('[data-etiq]',place(z)); });
      if(trace==='1' || trace==='0' || trace==='m') jeu.dataset.vu='1';
      if(trace==='m' || (jeu.dataset.vu==='1' && pleines)) jeu.dataset.verifie='1';
      if(trace==='1' || trace==='0') colorer();
    };

    function colorer(){
      var zones=$$('[data-zone]',jeu), justes=0, posees=0;
      zones.forEach(function(z){
        var e=$('[data-etiq]',place(z)); if(!e) return;
        posees++;
        var ok = e.getAttribute('data-etiq')===z.getAttribute('data-zone');
        e.classList.toggle('juste',ok); e.classList.toggle('faux',!ok);
        if(LEGENDE){
          z.classList.toggle('z-juste',ok); z.classList.toggle('z-faux',!ok);
          z._ligne.classList.toggle('l-juste',ok); z._ligne.classList.toggle('l-faux',!ok);
        }
        if(ok) justes++;
      });
      return { zones:zones, justes:justes, posees:posees };
    }
    var bouton=$('[data-etiq-verifier]',jeu);
    if(bouton) bouton.addEventListener('click',function(){
      var c=colorer(), zones=c.zones, justes=c.justes, posees=c.posees;
      if(posees){
        jeu.dataset.vu='1'; if(posees===zones.length) jeu.dataset.verifie='1';
        etiqTrace(justes===zones.length?'1':'0');
      }
      cadresBientot();
      if(verdictBoite){
        verdictBoite.className='verdict show '+(justes===zones.length?'ok':(justes?'presque':'no'));
        verdictBoite.innerHTML = justes===zones.length
          ? '✅ Tout est à sa place — tu sais lire une façade arrière.'
          : (posees===0 ? 'Commence par toucher une étiquette, puis l’endroit qui lui correspond sur la photo.'
                        : '<b>'+justes+' sur '+zones.length+'</b> à la bonne place. '+(LEGENDE
                            ? 'Les noms en rouge sont mal placés&nbsp;: touche le ✕ de leur ligne, ou touche le nom puis le bon emplacement.'
                            : 'Les étiquettes en rouge sont à déplacer&nbsp;: touche-les, puis touche le bon endroit.'));
      }
      var etape=jeu.closest('[data-step]');
      if(justes===zones.length && etape && !etape.classList.contains('is-done')){
        etape.classList.add('is-done');
        etape.dispatchEvent(new CustomEvent('etape-validee',{bubbles:true}));
      }
    });
  });
}

/* ---------- Fiches d'élément : photo + nom + ce qu'il fait (25/08/2026) ------
   Pour le défi de la machine démontée : l'élève photographie un composant,
   le nomme, et dit en trois mots ce qu'il fait. Dix fiches côte à côte.

   Trois précautions :
   · la photo est REDIMENSIONNÉE dans le navigateur avant d'être affichée.
     Une photo de téléphone pèse 3 à 5 Mo ; dix d'un coup feraient plier
     l'onglet, et rendraient impossible l'envoi au tableau de bord qui viendra.
   · le nom et la description partent en base au fil de la frappe (canal
     'cours', comme les notes de visionnage), et reviennent à la visite
     suivante. La photo part dans le stockage « depots » (depotEnvoyer, plus
     haut) et revient de même ; une ligne sous la photo dit si elle est gardée.
   · l'étape se valide au nombre de fiches VRAIMENT remplies — photo et nom —,
     pas au simple fait d'avoir cliqué quelque part. */
function elemBase(){
  return (typeof Progression!=='undefined' && Progression.disponible()) ? Progression : null;
}
function elemRedimensionne(fichier, cote, faire){
  var r=new FileReader();
  r.onload=function(){
    var im=new Image();
    im.onload=function(){
      var e=Math.min(1, cote/Math.max(im.width,im.height));
      var c=document.createElement('canvas');
      c.width=Math.round(im.width*e); c.height=Math.round(im.height*e);
      var g=c.getContext('2d');
      g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height);  /* un PNG transparent devient noir en JPEG */
      g.drawImage(im,0,0,c.width,c.height);
      try{ faire(c.toDataURL('image/jpeg',0.82)); }
      catch(err){ faire(r.result); }      /* image exotique : on garde l'original */
    };
    im.onerror=function(){ faire(r.result); };
    im.src=r.result;
  };
  r.readAsDataURL(fichier);
}
function initElements(){
  $$('[data-elements]').forEach(function(grille){
    var fiches=$$('[data-elem]',grille);
    var mini=parseInt(grille.getAttribute('data-elements-min'),10)||3;
    /* le compteur vit à côté de la grille, pas dedans : on le cherche dans
       l'étape, sinon il reste muet */
    var etapeGrille=grille.closest('[data-step]')||document;
    var compteur=$('[data-elements-compte]',etapeGrille);
    var BASE=elemBase();
    /* Fiches en réserve (hidden dans la page, 11/10/2026 : t0 4.2, fiches 11
       à 30). « ➕ Ajouter un élément » ouvre la suivante ; une fiche qui revient
       de la base avec une photo ou un texte se rouvre d'elle-même. */
    var ajout=$('[data-elements-ajout]',etapeGrille);
    function majAjout(){
      if(!ajout) return;
      var reste=fiches.some(function(f){ return f.hidden; });
      if(ajout.hidden===reste) ajout.hidden=!reste;
    }
    function ouvrir(f){ if(f.hidden){ f.hidden=false; majAjout(); } }
    if(ajout) ajout.addEventListener('click',function(){
      var f=fiches.filter(function(x){ return x.hidden; })[0]; if(!f) return;
      ouvrir(f);
      var t=$('[data-elem-titre]',f); if(t) t.focus();
      majEtat();
    });
    majAjout();

    function remplies(){
      return fiches.filter(function(f){
        var t=$('[data-elem-titre]',f);
        return !!$('img',f) && t && t.value.trim().length>1;
      }).length;
    }
    /* pour le cadre coloré : une photo qui n'est pas partie n'est pas faite */
    grille._assez=function(){
      return fiches.filter(function(f){
        var t=$('[data-elem-titre]',f);
        return !!$('img',f) && t && t.value.trim().length>1 && !envoiRate(f);
      }).length>=mini;
    };
    function majEtat(){
      cadresBientot();
      var n=remplies();
      if(compteur){
        compteur.textContent = n===0
          ? 'Aucun élément identifié pour l’instant — il en faut '+mini+' pour valider l’étape.'
          : n+' élément'+(n>1?'s':'')+' sur '+fiches.filter(function(f){ return !f.hidden; }).length+' identifié'+(n>1?'s':'')+
            (n<mini ? ' — encore '+(mini-n)+' pour valider l’étape.' : ' — étape validée. Continue si tu veux marquer plus de points.');
      }
      var etape=grille.closest('[data-step]');
      if(n>=mini && etape && !etape.classList.contains('is-done')){
        etape.classList.add('is-done');
        etape.dispatchEvent(new CustomEvent('etape-validee',{bubbles:true}));
      }
    }

    fiches.forEach(function(f){
      var code=f.getAttribute('data-elem-code')||'';
      var input=$('input[type=file]',f), zone=$('[data-elem-photo]',f);
      var titre=$('[data-elem-titre]',f), desc=$('[data-elem-desc]',f);

      if(input && zone){
        input.addEventListener('change',function(){
          var fi=input.files&&input.files[0]; if(!fi) return;
          if(!/^image\//.test(fi.type)){ f.classList.add('erreur'); return; }
          f.classList.remove('erreur');
          elemRedimensionne(fi,DEPOT_COTE,function(url){
            f.dataset.envoi='cours';
            poserPhoto(url);
            majEtat();
            etatPhoto('⏳ enregistrement…','var(--ink-soft)');
            depotEnvoyer(code,url,function(issue){
              f.dataset.envoi=issue; cadresBientot();
              if(issue==='ok') etatPhoto('✓ photo enregistrée','var(--ok)');
              else if(issue==='invite') etatPhoto('⚠ pas enregistrée : connecte-toi, puis redépose-la','var(--err)');
              else if(issue==='echec') etatPhoto('⚠ pas enregistrée : redépose-la dans un instant','var(--err)');
              else etatPhoto('','');
            });
            input.value='';
          });
        });
      }
      function poserPhoto(url){
        var vide=$('.elem-vide',zone); if(vide) vide.hidden=true;
        var img=$('img',zone);
        if(!img){ img=document.createElement('img'); zone.appendChild(img); }
        img.src=url; img.alt='Photo de l’élément '+(titre&&titre.value?titre.value:code);
        f.classList.add('avec-photo');
      }
      /* une ligne sous la photo, créée au premier besoin : style en ligne pour
         ne pas toucher la feuille partagée (24 pages à revaloriser) */
      function etatPhoto(txt,coul){
        var l=$('[data-elem-etat]',f);
        if(!l){
          if(!txt) return;
          l=document.createElement('div'); l.setAttribute('data-elem-etat','');
          l.style.cssText='font-size:12.5px;line-height:1.3;margin:4px 0 2px';
          (zone && zone.parentNode ? zone.parentNode.insertBefore(l, zone.nextSibling) : f.appendChild(l));
        }
        l.textContent=txt; l.style.color=coul; l.hidden=!txt;
      }
      f._oublierPhoto=function(){
        var img=zone?$('img',zone):null; if(img) img.remove();
        var vide=zone?$('.elem-vide',zone):null; if(vide) vide.hidden=false;
        f.classList.remove('avec-photo');
        delete f.dataset.envoi;
        etatPhoto('','');
        if(titre) titre.value='';
        if(desc) desc.value='';
        depotOublier(code);
        if(BASE&&code){ try{ var q=BASE.ecrire('cours','elem-'+code,{titre:'',desc:''}); if(q&&q.catch) q.catch(function(){}); }catch(e){} }
      };
      if(zone) depotRelire(code,function(url){
        if($('img',zone)) return;
        ouvrir(f);
        poserPhoto(url);
        etatPhoto('✓ photo enregistrée','var(--ok)');
        majEtat();
      });
      /* nom et description : écriture différée, comme les notes de visionnage */
      var t=null;
      function enregistre(){
        if(!BASE||!code) return;
        clearTimeout(t);
        t=setTimeout(function(){
          /* hors classe (élève non inscrit), la base refuse l'écriture : c'est
             attendu, et ce n'est pas une erreur à jeter dans la console. */
          try{
            var q=BASE.ecrire('cours','elem-'+code,{
              titre:titre?titre.value:'', desc:desc?desc.value:''
            });
            if(q&&q.catch) q.catch(function(){});
          }catch(e){}
        },1200);
      }
      if(titre){ titre.addEventListener('input',function(){ enregistre(); majEtat(); }); }
      if(desc){ desc.addEventListener('input',enregistre); }
      if(BASE&&code){
        BASE.lire('cours','elem-'+code).then(function(v){
          if(!v) return;
          if(v.titre||v.desc) ouvrir(f);
          if(titre&&v.titre&&!titre.value) titre.value=v.titre;
          if(desc&&v.desc&&!desc.value) desc.value=v.desc;
          majEtat();
        }).catch(function(){});
      }
    });
    majEtat();
  });
}

/* ---------- Mini-calculatrice maison (aucun CDN, aucune eval) ---------- */
function initCalc(){
  $$('[data-calc]').forEach(function(calc){
    var ecran=$('[data-calc-ecran]',calc);
    if(!ecran) return;
    var acc=null, op=null, saisie='0', neuf=true;
    function aff(){ ecran.value=saisie; }
    function nombre(){ return parseFloat(saisie.replace(',','.'))||0; }
    function applique(a,b,o){ if(o==='+')return a+b; if(o==='-')return a-b; if(o==='*')return a*b; if(o==='/')return b===0?NaN:a/b; return b; }
    function fmt(n){ if(!isFinite(n))return 'erreur'; var s=(Math.round(n*1e6)/1e6).toString(); return s.replace('.',','); }
    $$('[data-calc-key]',calc).forEach(function(b){
      b.addEventListener('click',function(){
        var k=b.dataset.calcKey;
        if(/^[0-9]$/.test(k)){ saisie=(neuf||saisie==='0')?k:saisie+k; neuf=false; }
        else if(k==='.'){ if(neuf){saisie='0,';neuf=false;} else if(saisie.indexOf(',')<0) saisie+=','; }
        else if(k==='C'){ acc=null;op=null;saisie='0';neuf=true; }
        else if(k==='back'){ saisie=saisie.length>1?saisie.slice(0,-1):'0'; }
        else if(k==='='){ if(op!==null){ saisie=fmt(applique(acc,nombre(),op)); op=null; acc=null; neuf=true; } }
        else { if(op!==null && !neuf){ acc=applique(acc,nombre(),op); saisie=fmt(acc); } else { acc=nombre(); } op=k; neuf=true; }
        aff();
      });
    });
    aff();
  });
}


/* ============================================================
   RÉVÉLATION CONDITIONNELLE (lot 3 — 26/07/2026)
   ------------------------------------------------------------
   Deux demandes de la relecture de Loïc, qui sont la même idée prise
   par les deux bouts :

     « le bilan ne doit s'afficher que s'il y a des réponses à toutes
      les questions précédentes, dans la totalité de l'étape »
     « quand il y a une question d'intuition avant tout, le reste de
      l'étape ne devrait pas être visible »

   Autrement dit : le corrigé ne se lit pas avant d'avoir cherché, et
   le cours ne se lit pas avant d'avoir dit ce qu'on croyait savoir.
   Le bouton « Afficher le à retenir » reste dans la page, mais il ne
   sert plus qu'à dire ce qui manque : la révélation, elle, se fait
   toute seule dès que l'étape est faite.

   Ce qu'est « faite » a changé le 22/08/2026 (audit du module m1) : pour
   un exercice à trous muni d'un bouton « Vérifier », remplir ne suffit
   plus, il faut avoir cliqué. Motif : le bilan donne les réponses, et il
   s'ouvrait dès la dernière case saisie — donc avant que l'élève ait vu
   sa correction. Les blocs sans bouton (listes déroulantes corrigées au
   choix) gardent l'ancien comportement.

   Ce moteur ne CORRIGE rien et ne valide rien — il regarde seulement
   si les champs sont remplis. Un élève qui répond faux voit son
   « à retenir » comme les autres : c'est justement là qu'il en a le
   plus besoin.
   ============================================================ */
function bqRempli(el,step){
  if(el.matches('[data-focus]'))
    return el.classList.contains('rempli') ||
           !!(el.querySelector('[data-focus-echo]') || {textContent:''}).textContent.trim();
  if(el.matches('.qcmbox')){
    /* Trois traces possibles, et il faut les trois : « ✓ déjà fait » n'est
       posé qu'à la restauration d'une session précédente, le score n'est
       en dataset que si le moteur l'y a mis, et le récapitulatif est ce
       qui apparaît immédiatement après un QCM passé dans la séance en
       cours. N'en lire qu'une laissait le bilan fermé juste après un QCM
       tout juste terminé. */
    if(el.dataset.fait==='1' || el.querySelector('.qcm-fait')) return true;
    /* le score de l'étape ne parle pour ce QCM que s'il est le seul : avec
       deux QCM, finir le premier faisait croire le second fait (28/12/2026) */
    if(step && step.dataset && step.dataset.qcmScore && step.querySelectorAll('.qcmbox').length===1) return true;
    var rec=el.querySelector('.qcm-recap');
    return !!(rec && rec.textContent.trim());
  }
  if(el.matches('[data-activite]')) return el.dataset.fait==='1' || el.hasAttribute('data-facultatif');
  if(el.matches('[data-tri]'))
    return el.dataset.fait==='1' || !!(step && step.dataset && step.dataset.triScore);
  /* un rappel de mémoire compte dès qu'il est comparé : « même incomplet » */
  if(el.matches('[data-rappel]') && el.dataset.fait==='1') return true;
  if(el.matches('.label-selects,.cloze')){
    var ch=el.querySelectorAll('select,input');
    if(!ch.length) return true;
    var pleins=Array.prototype.every.call(ch,function(x){ return x.value && x.value.trim(); });
    if(!pleins) return false;
    /* Rempli ne suffit pas quand le bloc a un bouton « Vérifier » : le
       « à retenir » donne les réponses, et il s'affichait dès la dernière
       case saisie — donc avant que l'élève ait vu sa correction. Il attend
       maintenant le clic (audit du 22/08/2026, §4.7). Un bloc sans bouton
       — les listes déroulantes qui se corrigent au choix — garde l'ancien
       comportement. */
    var champ=el.closest('.field')||el.parentElement;
    var bouton=champ?champ.querySelector('[data-check-cloze]'):null;
    if(bouton) return el.dataset.verifie==='1' && el.dataset.retouche!=='1';
    /* même règle pour les menus à « Vérifier », sur les pages à cadres */
    if(cadresActifs() && el.matches('.label-selects') && champ && champ.querySelector('[data-check-diagram]'))
      return champ.dataset.menusVerifies==='1';
    return true;
  }
  if(el.matches('[data-etiquettes]'))
    return el.dataset.verifie==='1' && $$('[data-etiq].posee',el).length>=$$('[data-zone]',el).length;
  if(el.matches('textarea')){
    var boite=cadresActifs() ? el.closest('.perso') : null;
    if(boite && $('[data-share]',boite)) return boite.dataset.partage==='1';
    return !!el.value.trim();
  }
  return true;
}
/* Les blocs de réponse encore vides de cette étape, dans l'ordre de la
   page. On ne regarde ni le bloc bilan lui-même (il contiendrait sa propre
   réponse) ni les « pour aller plus loin » (hors 100 %). */
function bqManquants(step,saufDans){
  var sel='[data-focus],.qcmbox,.label-selects,.cloze,[data-tri],[data-activite],.perso textarea'+
    (cadresActifs() ? ',[data-etiquettes]' : '');
  return $$(sel,step).filter(function(el){
    if(el.matches('[data-etiquettes]') && el.closest(CADRE_HORS)) return false;
    if(saufDans && saufDans.contains(el)) return false;
    if(el.closest('.bonus-wrap')) return false;
    if(el.closest('[data-bilan-wrap]')) return false;
    /* un .field qui enveloppe un .label-selects ne compte qu'une fois */
    if(el.matches('[data-focus]') && el.querySelector('.label-selects,.cloze')) return false;
    return !bqRempli(el,step) && !cadreActe(el,step);
  });
}
function bqReste(step,saufDans){ return bqManquants(step,saufDans).length; }
/* ---------- LE CADRE DIT OÙ ON EN EST (29/12/2026) ----------
   Demande de Loïc : « les élèves passaient à côté des questions ». Chaque
   question porte une étiquette et un cadre, aux couleurs du menu et de la
   légende : gris à faire, bleu en cours, vert hachuré rendu mais pas encore
   relu (le même dessin partout, décision du 03/10/2026), vert plein fait. Un seul juge pour dire qu'une question est faite : bqRempli(),
   le même que pour le « à retenir ». Sans quoi un cadre vert et un « à
   retenir » fermé finiraient par se contredire.
   Actif seulement sur les pages dont <body> porte data-cadres.
   On écrit des attributs, jamais une classe : le MutationObserver des
   .steps, qui rappelle bqMaj, ne regarde que les classes.

   Le même jour, Loïc : « prends la décision pour l'ensemble du projet de
   SNT ». Les pages d'avant ont des exercices qui n'ont pas de bloc à eux :
   trous, menus, tris, étiquettes, schéma à reconstituer. Leur cadre est le
   .field qui les porte, et il est fait quand TOUS ses exercices le sont. */
var CADRE_SEL='[data-focus],.qcmbox,[data-activite],.perso,[data-depot]';
var CADRE_EXO='.cloze:not([data-rappel]),.label-selects,[data-tri],[data-etiquettes],[data-echeck]';
/* tris et schéma : la garde de fin d'étape ne les juge pas, et rien d'eux ne
   s'enregistrait. Ils annoncent leur fin (exo-fini), on en garde une trace. */
var CADRE_TRACE='[data-tri],[data-echeck]';
var CADRE_HORS='details,.bonus-wrap,.bonus,.plus-loin';   /* = HORS de la garde */
var CADRE_MOT={ afaire:'○ À faire', encours:'◐ En cours', attente:'✓ Rendu, pas encore relu',
  fait:'✓ Fait', reprendre:'↺ À reprendre', enplus:'+ En plus, si tu veux' };
function cadresActifs(){ return document.body.hasAttribute('data-cadres'); }
var cadreChamps=null;
function cadresListe(){
  /* .bonus-wrap : les bonus de fin de séance vivent hors de toute étape (t2) */
  if(!cadreChamps) cadreChamps=$$('[data-step] .field,.bonus-wrap .field').filter(function(f){
    return f.querySelector(CADRE_EXO) && !f.matches(CADRE_SEL) && !f.closest(CADRE_SEL) && !f.querySelector(CADRE_SEL);
  }).concat($$('[data-step] [data-elements],[data-step] .rappel-porte'));
  return $$(CADRE_SEL).concat(cadreChamps);
}
/* Les trous et les menus d'avant l'enregistrement des saisies (06/10/2026)
   reviennent vides alors que l'élève les avait faits. restaurer() marque
   data-acte ceux d'une étape faite dont il ne reste AUCUNE trace, et eux
   seuls : un exercice refait à moitié, ou jamais vérifié, dit la vérité.
   La marque tombe dès que l'élève y retouche (initBilan). */
function cadreActe(el,step){
  return el.dataset.acte==='1' && cadresActifs() && !!step && step.classList.contains('is-done');
}
/* une photo déposée qui n'est pas arrivée en base */
function envoiRate(el){ return /^(cours|echec|invite)$/.test(el.dataset.envoi||''); }
/* vrai quand la base a été lue ET que les traces des tris sont remises */
var tracesRelues=false;
function exoFini(b,step){
  if(b.matches(CADRE_TRACE)) return b.dataset.fait==='1';
  if(cadreActe(b,step)) return true;
  if(b.matches('[data-etiquettes]')){
    var n=$$('[data-zone]',b).length;
    return n>0 && $$('[data-etiq].juste',b).length>=n;
  }
  /* des menus tous justes mais pas vérifiés restent « en cours » : un cadre
     qui verdit tout seul donnerait la réponse */
  var champ=b.closest('.field');
  if(b.matches('.label-selects') && champ && $('[data-check-diagram]',champ))
    return champ.dataset.menusJustes==='1' && $$('select[data-correct]',champ).every(function(s){ return s.value===s.dataset.correct; });
  if(b.matches('[data-releve]')) return !!$('.releve-fige',b);
  return bqRempli(b,step);
}
function exoEntame(b){
  if(b.matches('[data-tri]')){
    var ordre=$$('li',b).map(function(li){ return li.dataset.rang; }).join();
    if(b._depart===undefined) b._depart=ordre;
    return b._depart!==ordre || !!$('.bon,.liee,.mauvais',b);
  }
  if(b.matches('[data-etiquettes]')) return !!$('.etiq.posee',b);
  if(b.matches('[data-echeck]')) return !!$('.eslot.filled',b.closest('.field'));
  return $$('input,select',b).some(function(x){
    return x.tagName==='SELECT' ? x.selectedIndex>0 : !!x.value.trim() && x.value!==x.defaultValue;
  });
}
function cadreCle(b,step){
  var k=step && window.EtatSNT && EtatSNT.actif() && EtatSNT.cle(step); if(!k) return null;
  var type=b.matches('[data-tri]') ? 'tri' : 'schema';
  return k+'/'+type+'-'+$$(type==='tri'?'[data-tri]':'[data-echeck]',step).indexOf(b);
}
function cadreEtat(el,step){
  var connecte=!!(window.EtatSNT && EtatSNT.actif());
  if(el.matches('[data-focus]')){
    if(el.classList.contains('a-refaire')) return 'reprendre';
    if(el.classList.contains('corrige')) return 'fait';
    if(bqRempli(el,step)){
      if(el.dataset.envoi==='cours' || el.dataset.envoi==='echec') return 'encours';
      return el.dataset.envoi==='ok' && document.body.getAttribute('data-reponses')!=='personnelles' ? 'attente' : 'fait';
    }
    return el.classList.contains('brouillon') ? 'encours' : 'afaire';
  }
  if(el.matches('.perso')){
    var ta=$('textarea',el);
    if(el.dataset.partage==='1') return el.dataset.envoi==='echec' ? 'encours' : 'fait';
    if(!ta || !ta.value.trim()) return 'afaire';
    /* tant que « Partager » n'est pas touché, le texte n'est enregistré
       nulle part : le dire fait serait le faire perdre */
    return $('[data-share]',el) || document.activeElement===ta ? 'encours' : 'fait';
  }
  if(el.matches('[data-depot]')) return !$('[data-depot-apercu] img',el) ? 'afaire' : envoiRate(el) ? 'encours' : 'fait';
  if(el.matches('.qcmbox')){
    if(bqRempli(el,step)) return 'fait';
    return el.dataset.encours==='1' || (connecte && qcmLireEnCours(el,EtatSNT.champs())) ? 'encours' : 'afaire';
  }
  /* une activité : bqRempli tient une activité facultative pour faite */
  if(el.matches('[data-activite]')) return el.dataset.fait==='1' ? 'fait' : el.dataset.encours==='1' ? 'encours' : 'afaire';
  if(el.matches('.rappel-porte')) return el._rappel && el._rappel.dataset.fait==='1' ? 'fait' : 'afaire';
  if(el.matches('[data-elements]')){
    if(el._assez && el._assez()) return 'fait';
    return $('[data-elem] img',el) || $$('[data-elem-titre],[data-elem-desc]',el).some(function(i){ return i.value.trim(); }) ? 'encours' : 'afaire';
  }
  /* un champ d'exercice : tous ses blocs, pas seulement le premier */
  var blocs=$$(CADRE_EXO,el), finis=blocs.filter(function(b){ return exoFini(b,step); }).length;
  if(finis===blocs.length) return 'fait';
  return finis || blocs.some(exoEntame) ? 'encours' : 'afaire';
}
/* Trois places pour une seule photo demandée (t0 4.2 et 4.3) : une seule est
   « à faire », et plus aucune dès qu'il y a une photo. */
function cadreSuffit(el){
  var g=el.closest('[data-un-suffit]');
  return !!g && (!!$('[data-depot-apercu] img',g) || $('[data-depot]',g)!==el);
}
function cadresMaj(){
  if(!cadresActifs()) return;
  cadresListe().forEach(function(el){
    var step=el.closest('[data-step]'); if(!step && !el.closest('.bonus-wrap')) return;
    var et=cadreEtat(el,step);
    /* une étape sans data-gate est hors 100 % : ses questions sont en plus.
       Un bonus de fin de séance n'a même pas d'étape. */
    if(et==='afaire' && (el.hasAttribute('data-facultatif') || !step || !step.hasAttribute('data-gate') || el.closest(CADRE_HORS) || cadreSuffit(el))) et='enplus';
    if(el.getAttribute('data-etat')===et) return;
    el.setAttribute('data-etat',et);
    el.setAttribute('data-etat-mot',CADRE_MOT[et]);
  });
}
/* Pour ce qui arrive hors de tout événement écouté : une photo qui revient
   de la base, une fiche qui se remplit. */
var cadresMinuteur=null;
function cadresBientot(){
  if(!cadresActifs() || cadresMinuteur) return;
  cadresMinuteur=setTimeout(function(){ cadresMinuteur=null; cadresMaj(); },150);
}
function montrerQuestion(el){
  var champ=el.closest('.field');
  /* le rappel de mémoire est caché : c'est sa porte qu'on montre */
  var cadre=champ && champ._porte || el.closest('[data-etat]') || el;
  var calme=window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* un cadre plus haut que l'écran se montre par son début : au milieu, son
     étiquette et son énoncé restaient au-dessus. 'instant' et non 'auto' :
     la page défile en douceur par défaut (CSS). */
  var marge=parseFloat(getComputedStyle(cadre).scrollMarginTop)||120;
  var haut=cadre.getBoundingClientRect().height>window.innerHeight-marge;
  cadre.scrollIntoView({behavior:calme?'instant':'smooth',block:haut?'start':'center'});
  /* au clavier, la suite repart de la question montrée, pas du bouton */
  if(!cadre.hasAttribute('tabindex')) cadre.setAttribute('tabindex','-1');
  cadre.focus({preventScroll:true});
  cadre.setAttribute('data-montre','1');
  setTimeout(function(){ cadre.removeAttribute('data-montre'); },2400);
}
document.addEventListener('montre-question',function(e){ if(e.detail && e.detail.isConnected) montrerQuestion(e.detail); });
function bqMaj(){
  cadresMaj();
  /* 1. le « à retenir » / bilan de fin d'étape */
  $$('[data-bilan-wrap]').forEach(function(wrap){
    var step=wrap.closest('[data-step]'); if(!step) return;
    var btn=$('[data-reveal-bilan]',step);
    if(wrap.dataset.ouvert==='1'){ wrap.hidden=false; if(btn) btn.style.display='none'; return; }
    var reste=bqReste(step,wrap);
    if(reste===0){
      wrap.hidden=false;
      wrap.dataset.ouvert='1';
      if(btn) btn.style.display='none';
    }else{
      wrap.hidden=true;
      if(btn){
        btn.style.display='';
        /* avec les cadres, le bouton verrouillé sert encore : il emmène
           à la première question oubliée */
        btn.disabled=!cadresActifs();
        btn.textContent=cadresActifs()
          ? (reste===1 ? '🔒 « À retenir » : il manque une réponse. Montre-la-moi'
                       : '🔒 « À retenir » : il manque '+reste+' réponses. Montre-moi la prochaine')
          : (reste===1)
          ? '\uD83D\uDD12 Encore une r\u00e9ponse et le \u00ab \u00e0 retenir \u00bb s\u2019affiche'
          : '\uD83D\uDD12 Le \u00ab \u00e0 retenir \u00bb s\u2019affichera : '+reste+' r\u00e9ponses \u00e0 compl\u00e9ter';
      }
    }
  });
  /* 2. les portes d'intuition : tant que la question d'ouverture est
        vide, la suite de l'étape n'est pas là. */
  $$('[data-porte]').forEach(function(porte){
    var ta=$('textarea',porte);
    /* Ce qui ouvre la porte, c'est l'ACTE, pas la frappe (audit du
       23/08/2026 : en 4.3 le document apparaissait avant le clic sur
       « Partager avec la classe »). Une porte qui porte un bouton de
       partage attend donc ce bouton ; une porte qui n'en a pas — il
       n'y en a pas aujourd'hui, mais rien ne l'interdit — garde
       l'ancienne règle, sinon elle ne s'ouvrirait jamais. */
    var boite=$('.perso',porte), bouton=$('[data-share]',porte);
    var ouvert = bouton
      ? !!(boite && boite.dataset.partage==='1')
      : !!(ta && ta.value.trim());
    /* La suite de l'étape apparaissait d'un coup, à la première lettre
       écrite (audit du 22/08/2026 : « c'est peut-être un peu rapide »).
       On ne pose l'animation qu'au VRAI basculement fermé → ouvert :
       sans ce garde, bqMaj() est rappelée à chaque frappe et la page
       se remettrait à clignoter à chaque caractère. */
    var etait = porte.dataset.porteOuverte==='1';
    var bascule = ouvert && !etait;
    porte.dataset.porteOuverte = ouvert ? '1' : '0';
    /* 🔴 PIÈGE, trouvé au navigateur le 22/08/2026 (onglet tué en boucle).
       Un MutationObserver surveille TOUT changement de `class` dans .steps
       et rappelle bqMaj() (voir demarrer(), plus bas). Or classList.remove()
       réécrit l'attribut MÊME si le jeton était absent : chaque passage
       produisait une mutation, qui rappelait bqMaj, qui remutait… jusqu'à
       faire planter le moteur de rendu. classList.toggle(t,false), lui,
       court-circuite quand le jeton n'est pas là — c'est pourquoi la ligne
       d'origine, elle, convergeait. Règle : dans bqMaj, ne jamais écrire une
       classe sans avoir vérifié qu'elle change vraiment. */
    var n=porte.nextElementSibling;
    while(n){
      n.classList.toggle('porte-close',!ouvert);
      if(bascule){
        n.classList.remove('porte-ouvre');
        void n.offsetWidth;              /* relance l'animation */
        n.classList.add('porte-ouvre');
      } else if(!ouvert && n.classList.contains('porte-ouvre')){
        n.classList.remove('porte-ouvre');
      }
      n=n.nextElementSibling;
    }
    var mot=$('.porte-mot',porte);
    if(!mot){
      mot=document.createElement('div');
      mot.className='porte-mot';
      porte.appendChild(mot);
    }
    var attendu = bouton
      ? '\u2193 \u00c9cris ton intuition, puis partage-la : la suite de l\u2019\u00e9tape s\u2019ouvrira juste apr\u00e8s.'
      : '\u2193 \u00c9cris ton intuition : la suite de l\u2019\u00e9tape s\u2019ouvrira juste apr\u00e8s.';
    var dit = ouvert ? '' : attendu;
    if(mot.textContent!==dit) mot.textContent=dit;
    mot.hidden=ouvert;
  });
}

/* ---------- Révélation du « à retenir » après l'activité (nouveau, 22/07/2026) ---------- */
function initBilan(){
  $$('[data-reveal-bilan]').forEach(function(btn){
    btn.addEventListener('click',function(){
      /* Le bouton est désormais désactivé tant que l'étape n'est pas
         répondue : ce clic ne survient donc qu'en mode enseignant, où il
         faut pouvoir montrer le corrigé au tableau sans tout remplir. */
      var card=btn.closest('.card-body')||document;
      var wrap=$('[data-bilan-wrap]',card);
      if(cadresActifs() && !document.body.classList.contains('teacher')){
        var vide=bqManquants(btn.closest('[data-step]'),wrap)[0];
        if(vide){ montrerQuestion(vide); return; }
      }
      if(wrap){ wrap.hidden=false; wrap.dataset.ouvert='1'; }
      btn.style.display='none';
    });
  });
  bqMaj();
  ['input','change','etape-validee','partage-fait','activite-maj'].forEach(function(ev){
    document.addEventListener(ev,bqMaj);
  });
  if(cadresActifs()){
    /* ce qui change l'état d'une question sans passer par les événements
       ci-dessus : lancer un QCM, envoyer une réponse, quitter un champ */
    ['click','focusout','activite-touchee','etat-restaure','reponses-rehydratees','seance-recommencee','cadre-maj'].forEach(function(ev){
      document.addEventListener(ev,cadresBientot);
    });
    /* on retouche un exercice réputé fait (cadreActe) : il se juge désormais
       comme les autres */
    ['input','change','click'].forEach(function(ev){
      document.addEventListener(ev,function(e){
        var t=e.target; if(!t || !t.closest) return;
        if(ev==='click' && !(t=t.closest('button'))) return;
        var b=t.closest('[data-acte]') ||
              (t.matches('.refaire-exo,[data-check-cloze],[data-check-diagram]') ? t.closest('.field') : null);
        if(!b) return;
        [b].concat($$('[data-acte]',b)).forEach(function(x){ delete x.dataset.acte; });
        cadresBientot();
      });
    });
    document.addEventListener('exo-fini',function(e){
      var b=e.target; b.dataset.fait='1';
      var k=cadreCle(b,b.closest('[data-step]'));
      if(k) EtatSNT.noterChamps(k,[(e.detail && e.detail.score)||'1']);
      cadresBientot();
    });
    /* étape validée alors qu'un tri n'est pas fait : on le note, sinon rien
       ne le distinguerait plus tard d'un tri fait avant les cadres.
       🔴 Jamais avant d'avoir relu la base : au chargement, la reprise
       revalide les étapes, et le « pas fait » écrasait un tri réussi. */
    document.addEventListener('etape-validee',function(e){
      if(!tracesRelues) return;
      var st=e.target; if(!st.matches || !st.matches('[data-step]')) return;
      $$(CADRE_TRACE,st).forEach(function(b){
        var k=b.dataset.fait==='1' ? null : cadreCle(b,st);
        if(k && !EtatSNT.champs()[k]) EtatSNT.noterChamps(k,['-']);
      });
    });
  }
}

/* ---------- Reprise (lot 1B) ----------
   Remet la page dans l'état où l'élève l'a laissée. Ne s'exécute
   qu'APRÈS résolution de EtatSNT.charge : avant lui, l'état n'est pas
   encore revenu de la base, et initReveal a déjà tout masqué.

   Principe : on ne reconstitue jamais un rendu à la main. On remet la
   saisie en place et on laisse les moteurs existants la corriger
   eux-mêmes — un seul code de correction, donc aucune divergence
   possible entre ce que l'élève a vu et ce qu'il retrouve.

   Le QCM fait exception, par choix : ses réponses ne sont pas
   restaurées, il peut être refait. On en montre la coche et le score. */
function cocheQcm(box,score){
  var lanceur=box.querySelector('.qcm-lanceur'); if(!lanceur) return;
  var bouton=lanceur.querySelector('button');
  if(bouton) bouton.textContent='Refaire le QCM';
  var consigne=lanceur.querySelector('.qcm-consigne');
  if(consigne) consigne.style.display='none';
  if(lanceur.querySelector('.qcm-fait')) return;
  var fait=document.createElement('span');
  fait.className='qcm-fait';
  fait.style.cssText='font-size:13.5px;color:var(--ok);font-weight:500';
  fait.textContent='✓ Déjà fait'+(score?' — '+score:'');
  if(bouton) lanceur.insertBefore(fait,bouton); else lanceur.appendChild(fait);
}

/* Un tri sans trace, dans une étape déjà faite en base avant cette visite :
   c'est un travail d'avant les cadres, il est fait. Dans une étape validée
   aujourd'hui, pendant que la base tardait : il ne l'est pas, et on le note. */
function relireTraces(){
  if(!cadresActifs() || !window.EtatSNT || !EtatSNT.actif() || !EtatSNT.lu || !EtatSNT.lu()) return;
  var champs=EtatSNT.champs(), etapes=EtatSNT.etapes();
  $$(CADRE_TRACE).forEach(function(b){
    var step=b.closest('.step'), k=cadreCle(b,step); if(!k || b.dataset.fait==='1') return;
    var tr=champs[k], ks=EtatSNT.cle(step), hors=!!b.closest(CADRE_HORS);
    if(tr ? tr[0]!=='-' : (EtatSNT.faiteEnBase(ks) && !hors)) b.dataset.fait='1';
    else if(!tr && !hors && etapes[ks] && etapes[ks].fait) EtatSNT.noterChamps(k,['-']);
  });
  tracesRelues=true;
  cadresBientot();
}

function restaurer(){
  if(!window.EtatSNT || !EtatSNT.actif() || !EtatSNT.charge) return;
  EtatSNT.charge.then(EtatSNT.enReprise(function(){
    var etapes=EtatSNT.etapes(), champs=EtatSNT.champs(), courant=null, quelqueChose=false;

    /* 1. les étapes faites : marquées, révélées, plus la suivante.
          dataset.dejaVu était lu par toutRevel() et n'était jamais
          écrit : il l'est enfin ici. */
    $$('.seance').forEach(function(sec){
      var pas=$$('.step',sec), dernier=-1;
      pas.forEach(function(p,i){
        var k=EtatSNT.cle(p);
        if(k && etapes[k] && etapes[k].fait){ p.classList.add('is-done'); dernier=i; quelqueChose=true; }
      });
      if(dernier<0) return;
      var jusqua=Math.min(dernier+1,pas.length-1);
      for(var i=0;i<=jusqua;i++){ pas[i].classList.remove('masque'); pas[i].dataset.dejaVu='1'; }
      placerBoutonSuivant(sec);
    });

    /* 2. les textes à trous : on remet la saisie, le moteur recorrige */
    $$('.cloze').forEach(function(bloc){
      var k=clozeCle(bloc); if(!k || !champs[k]) return;
      var tape=clozeEcrire(bloc,champs[k]);
      /* un relevé d'adresses n'a pas de bouton « Vérifier » : ce sont ses
         valeurs qui disent qu'il était validé, on remet donc l'état figé. */
      if(bloc._figerReleve){ bloc._figerReleve(); quelqueChose=true; }
      if(bloc.hasAttribute('data-rappel')) bloc.dataset.fait='1';
      var conteneur=bloc.closest('.field')||bloc.parentElement;
      var bouton=conteneur?conteneur.querySelector('[data-check-cloze]'):null;
      /* « ↺ Refaire » puis départ : tous les trous reviennent vides. Les
         recorriger remettait le score de l'étape à 0 en base (29/12/2026). */
      var retouche=cadresActifs() && champs[k+'-ok'] && champs[k+'-ok'][0]==='m';
      if(bouton && retouche){
        bloc.dataset.verifie='1'; bloc.dataset.retouche='1'; quelqueChose=true;
        var sc=champs[k+'-ok'][1], st=bloc.closest('[data-step]');
        if(sc && st && !st.dataset.clozeScore) st.dataset.clozeScore=sc;
      }
      /* il a déjà recommencé à écrire : c'est à lui de vérifier */
      else if(bouton && !tape && champs[k].some(function(v){ return String(v||'').trim(); })){
        /* recliquer sert à recorriger l'état restauré : ce n'est pas un essai
           de l'élève, et cela ne doit pas lui ouvrir la correction (23/08) */
        bloc.dataset.sansCompter='1';
        bouton.click();
        delete bloc.dataset.sansCompter;
        quelqueChose=true;
      }
    });

    /* 2 bis. les menus à « Vérifier » et les étiquettes à poser (06/10/2026).
          Même principe que les trous : on remet la saisie, et si l'étape
          était validée on reclique, pour que le correcteur la recolore.
          Une étape pas encore validée garde ses choix sans verdict : le
          clic, c'est à l'élève de le faire. */
    $$('[data-check-diagram]').forEach(function(btn){
      var field=btn.closest('.field'), step=btn.closest('.step');
      if(!field || !step) return;
      var ks=EtatSNT.cle(step); if(!ks) return;
      var blocs=$$('[data-check-diagram]',step).map(function(b){ return b.closest('.field'); });
      var km=ks+'/menus-'+blocs.indexOf(field), v=champs[km]; if(!v) return;
      $$('select',field).forEach(function(s,i){ if(i<v.length && v[i]) s.value=v[i]; });
      quelqueChose=true;
      /* la trace du dernier « Vérifier » (menusTrace), pages à cadres */
      var tr=cadresActifs() && champs[km+'-ok'] ? champs[km+'-ok'][0] : null;
      if(tr==='m'){ field.dataset.menusVus='1'; field.dataset.menusVerifies='1'; }
      var faite=!!(etapes[ks] && etapes[ks].fait) && v.some(function(x){ return x; });
      /* menus justes laissés dans une étape inachevée avant les cadres : ils
         comptaient, ils comptent encore */
      var anciens=cadresActifs() && tr===null && $$('select[data-correct]',field).every(function(s){ return s.value===s.dataset.correct; });
      if(tr==='1' || tr==='0' || (faite && tr===null) || anciens){
        field.dataset.sansCompter='1'; btn.click(); delete field.dataset.sansCompter;
      }
    });
    $$('[data-etiquettes]').forEach(function(jeu){
      if(!jeu._etiqCle) return;
      var k=jeu._etiqCle(); if(!k || !champs[k]) return;
      var tr=cadresActifs() && champs[k+'-ok'] ? champs[k+'-ok'][0] : null;
      jeu._etiqRemettre(champs[k],tr);
      quelqueChose=true;
      var step=jeu.closest('.step'), ks=step?EtatSNT.cle(step):null;
      var b=$('[data-etiq-verifier]',jeu);
      if(b && ks && etapes[ks] && etapes[ks].fait && tr!=='m'){
        jeu.dataset.sansCompter='1'; b.click(); delete jeu.dataset.sansCompter;
      }
    });

    /* dans une étape faite, un exercice sans aucune trace date d'avant leur
       enregistrement : il est réputé fait (cadreActe) */
    if(cadresActifs()) $$('.cloze,.label-selects,[data-etiquettes]').forEach(function(b){
      var step=b.closest('.step'), ks=step && EtatSNT.cle(step), k=null;
      if(!ks || !EtatSNT.faiteEnBase(ks) || b.matches('[data-releve],[data-rappel]') || b.closest(CADRE_HORS)) return;
      if(b.matches('.cloze')) k=clozeCle(b);
      else if(b._etiqCle) k=b._etiqCle();
      else{
        var i=$$('[data-check-diagram]',step).map(function(x){ return x.closest('.field'); }).indexOf(b.closest('.field'));
        if(i>=0) k=ks+'/menus-'+i;
      }
      if(!k || !champs[k]) b.dataset.acte='1';
    });

    /* 2 ter. les tris et le schéma à reconstituer (29/12/2026) : seule leur
          trace revient, pas l'ordre des lignes. Sans trace, l'étape faite
          vaut pour eux : c'est un travail d'avant les cadres. */
    relireTraces();

    /* 3. les QCM déjà passés. Depuis le 11/10/2026, chaque QCM fini garde sa
          trace (…/qcm-N), même dans une étape pas encore validée : la garde
          de fin d'étape le compte, et l'élève ne le refait pas pour rien. */
    $$('.qcmbox').forEach(function(box){
      var step=box.closest('.step'); if(!step) return;
      var k=EtatSNT.cle(step); if(!k) return;
      var trace=champs[k+'/qcm-'+$$('.qcmbox',step).indexOf(box)];
      if(trace){ box.dataset.fait='1'; cocheQcm(box,trace[0]); quelqueChose=true; }
      else if(etapes[k] && etapes[k].fait && !box.hasAttribute('data-facultatif') && !(cadresActifs() && box.closest(CADRE_HORS))){
        box.dataset.fait='1';
        cocheQcm(box,etapes[k].score);
      }
      /* un QCM laissé en route : on propose de le reprendre où il en était */
      var enCours=qcmLireEnCours(box,champs), lanceur=box.querySelector('.qcm-lanceur');
      if(enCours && lanceur){
        lanceur._reprise=enCours;
        var b=lanceur.querySelector('button');
        if(b) b.textContent='▶ Reprendre le QCM (question '+Math.min(enCours.length+1,box._qcmN||99)+' / '+(box._qcmN||'?')+')';
      }
    });

    replierFaites();          /* retour sur la page : le couloir se raccourcit */

    /* la garde de fin d'étape réexamine les étapes restées ouvertes */
    document.dispatchEvent(new CustomEvent('etat-restaure'));
    if(!quelqueChose) return;

    /* 4. déverrouillage des séances et sommaire à jour. L'écouteur
          d'IIFE 1 rappelle refresh() ; la cible sans .closest est
          ignorée par l'enregistreur, aucune écriture parasite. */
    document.dispatchEvent(new CustomEvent('etape-validee',{bubbles:true}));
    majBarre();
    /* le hub APRÈS refresh() : avant, les séances que la reprise vient
       de déverrouiller sont encore marquées locked, et la carte de
       reprise ne trouve aucune étape où revenir. */
    if(typeof majHub==='function') majHub();
    if(typeof hubReprise==='function') hubReprise();

    /* 5. replacement silencieux sur la première étape non faite.
          Une ancre explicite dans l'URL reste prioritaire : elle vient
          d'une intention, pas d'un retour. */
    if(location.hash) return;
    $$('.step').forEach(function(p){
      if(!courant && !p.classList.contains('is-done') && !p.classList.contains('masque')) courant=p;
    });
    /* Collé en haut, comme tous les autres défilements.
       Le centrage venait d'un contournement : la barre « tu es ici »
       est collante et mangeait le début de l'étape. Ce n'est plus le
       cas depuis scroll-margin-top (CSS, 01/08/2026), qui réserve sa
       hauteur — le titre est donc visible sans centrer.
       Et on veut voir le titre en arrivant : centrer plaçait le nom
       de l'étape hors champ vers le haut, ce qui était précisément
       le défaut signalé. */
    defilerVers(courant, false);
  }));
}

/* ---------- 12. Relevé d'adresses, puis rappel de mémoire (22/08/2026) ----------
   Le dispositif de l'étape DNS n'avait aucun sens en l'état : le bloc « de
   mémoire » était en clair, juste sous le relevé qu'il demandait de
   restituer. Il suffisait de lever les yeux.

   Ce que fait ce moteur :
   1. le relevé gagne un bouton de validation. Il n'a PAS de bonne réponse —
      deux élèves peuvent légitimement relever deux adresses différentes pour
      le même site, le paragraphe qui suit l'explique. On ne valide donc que
      le FORMAT : quatre nombres de 0 à 255 séparés par des points ;
   2. une fois validé, le relevé passe en gris et en lecture seule, et part
      dans ETAT.champs sous sa clé stable « …/releve-dns » ;
   3. le bloc de rappel n'est jamais dans le flux : il s'ouvre en fenêtre sur
      fond flouté, qui masque le relevé. On réutilise .focus-scene, déjà en
      place pour les réponses rédigées — c'est un assemblage, pas un moteur
      neuf. Le bloc est DÉPLACÉ dans la scène puis remis à sa place, pour que
      la saisie et sa persistance restent celles du même nœud ;
   4. la comparaison se fait champ à champ contre le relevé du même élève.

   L'élève qui n'a pas fait le relevé n'a rien à comparer : on accepte, on
   valide à l'envoi, et on le lui dit sans le sanctionner. */
function ipv4Ok(v){
  var p=(v||'').trim().split('.');
  if(p.length!==4) return false;
  for(var i=0;i<4;i++){
    if(!/^[0-9]{1,3}$/.test(p[i])) return false;
    var n=parseInt(p[i],10);
    if(n<0||n>255) return false;
  }
  return true;
}

function initReleve(){
  $$('[data-releve]').forEach(function(bloc){
    var champs=$$('[data-releve-champ]',bloc);
    if(!champs.length) return;
    var carte=bloc.closest('.field')||bloc.parentElement;
    var btn=carte?carte.querySelector('[data-valider-releve]'):null;
    var verdict=carte?carte.querySelector('[data-releve-verdict]'):null;
    if(!btn) return;

    var nom=bloc.dataset.cle||'';
    var blocRappel=nom?document.querySelector('[data-rappel="'+nom+'"]'):null;
    var carteRappel=blocRappel?(blocRappel.closest('.field')||blocRappel):null;
    /* les deux clés se calculent MAINTENANT : le bloc de rappel va quitter
       son étape le temps de la fenêtre, et clozeCle() ne saurait plus la
       retrouver. */
    var cleReleve=clozeCle(bloc);
    var cleRappel=blocRappel?clozeCle(blocRappel):null;
    var fige=false;

    /* --- le rappel quitte le flux, une porte prend sa place --- */
    var repere=null, porte=null, boutonPorte=null;
    if(carteRappel){
      carteRappel.hidden=true;
      repere=document.createComment(' rappel de mémoire : ouvert en fenêtre par le moteur ');
      carteRappel.parentNode.insertBefore(repere,carteRappel);
      porte=document.createElement('div');
      porte.className='rappel-porte';
      /* La porte reste ouvrable même sans relevé validé : un élève peut
         revenir sur la page depuis un autre poste, ou en invité, sans que
         son relevé ait été restauré. Il ne trouve alors rien à comparer —
         c'est prévu, et la fenêtre le lui dit sans le sanctionner. */
      porte.innerHTML='<button type="button" class="btn" data-ouvrir-rappel>🧠 Faire le rappel de mémoire</button>'+
        '<p class="doc-note" data-porte-note>Il masque la page pendant que tu réponds. Valide d\'abord ton relevé ci-dessus&nbsp;: c\'est à lui que tes souvenirs seront comparés.</p>';
      carteRappel.parentNode.insertBefore(porte,carteRappel);
      carteRappel._porte=porte; porte._rappel=blocRappel;   /* pour le cadre coloré */
      boutonPorte=porte.querySelector('[data-ouvrir-rappel]');
      boutonPorte.addEventListener('click',function(){ ouvrirRappel(); });
    }

    /* --- figer le relevé --- */
    function figer(annonce){
      fige=true;
      champs.forEach(function(c){ c.readOnly=true; c.classList.add('releve-fige'); });
      btn.disabled=true; btn.textContent='✅ Relevé validé';
      if(boutonPorte){
        var note=porte.querySelector('[data-porte-note]');
        if(note) note.textContent='Ton relevé est masqué pendant que tu réponds : c\'est le but.';
      }
      if(verdict && annonce){
        verdict.innerHTML='<span class="m-ok">Relevé enregistré. Il est maintenant en lecture seule — tu vas devoir t\'en souvenir.</span>';
      }
    }
    /* le relevé se rétablit au rechargement de la page, comme les autres
       textes à trous : rehydraterReponses() remet les valeurs, cette
       fonction remet l'état. */
    bloc._figerReleve=function(){
      if(fige) return;
      if(champs.every(function(c){ return ipv4Ok(c.value); })) figer(false);
    };

    /* --- validation : le format, et rien d'autre --- */
    btn.addEventListener('click',function(){
      var vides=0, malformes=0;
      champs.forEach(function(c){
        c.classList.remove('revoir');
        var v=(c.value||'').trim();
        if(!v){ vides++; c.classList.add('revoir'); return; }
        if(!ipv4Ok(v)){ malformes++; c.classList.add('revoir'); }
      });
      if(vides||malformes){
        if(verdict){
          var h='<span class="m-ko">';
          if(vides) h+=vides+' adresse(s) manquante(s). ';
          if(malformes) h+=malformes+' saisie(s) ne ressemble(nt) pas à une adresse IPv4 : quatre nombres de 0 à 255, séparés par des points.';
          verdict.innerHTML=h+'</span>';
        }
        return;
      }
      if(cleReleve && window.EtatSNT) EtatSNT.noterChamps(cleReleve, clozeLire(bloc));
      figer(true);
      if(carteRappel) ouvrirRappel();
    });

    /* --- la fenêtre de rappel --- */
    var scene=null;
    function fermerRappel(){
      if(!scene) return;
      carteRappel.hidden=true;
      if(repere && repere.parentNode) repere.parentNode.insertBefore(carteRappel,repere.nextSibling);
      scene.remove(); scene=null;
      document.body.classList.remove('focus-on');
    }
    function ouvrirRappel(){
      if(scene||!carteRappel) return;
      scene=document.createElement('div');
      scene.className='focus-scene';
      scene.innerHTML=
        '<div class="focus-carte rappel-carte">'+
          '<div class="fk">🧠 De mémoire <span style="color:var(--ink-faint)">· le relevé est masqué</span></div>'+
          '<div class="fq">Redonne les adresses que tu viens de relever. Écris ce dont tu te souviens, même incomplet : c\'est l\'oubli qu\'on observe ici, pas la performance.</div>'+
          '<div class="rappel-zone"></div>'+
          '<div class="rappel-msg" data-rappel-msg></div>'+
          '<div class="focus-foot">'+
            '<span class="focus-jauge">Rien n\'est noté.</span>'+
            '<span><button class="btn ghost" data-rappel-fermer>Plus tard</button> '+
            '<button class="btn" data-rappel-comparer>Comparer à mon relevé</button></span>'+
          '</div>'+
        '</div>';
      document.body.appendChild(scene);
      document.body.classList.add('focus-on');
      carteRappel.hidden=false;
      scene.querySelector('.rappel-zone').appendChild(carteRappel);

      scene.querySelector('[data-rappel-fermer]').addEventListener('click',fermerRappel);
      scene.querySelector('[data-rappel-comparer]').addEventListener('click',comparer);
      var premier=carteRappel.querySelector('input');
      if(premier) premier.focus();
    }

    /* --- comparaison champ à champ, contre le relevé du même élève --- */
    function comparer(){
      var msg=scene.querySelector('[data-rappel-msg]');
      var rappels=$$('[data-rappel-champ]',carteRappel);
      if(cleRappel && window.EtatSNT) EtatSNT.noterChamps(cleRappel, clozeLire(blocRappel));
      blocRappel.dataset.fait='1'; bqMaj();

      if(!fige){
        /* cas tranché d'avance : sans relevé, il n'y a rien à comparer. On
           accepte quand même — l'élève n'a pas à rester bloqué. */
        msg.className='rappel-msg ko';
        msg.innerHTML='Tu n\'avais pas relevé les adresses&nbsp;: refais le <b>temps 1</b> pour que l\'exercice ait du sens. Ta réponse est gardée quand même.';
        return;
      }
      var justes=0;
      rappels.forEach(function(r){
        r.classList.remove('juste','revoir');
        var n=r.dataset.rappelChamp;
        var source=bloc.querySelector('[data-releve-champ="'+n+'"]');
        var attendu=source?(source.value||'').trim():'';
        var donne=(r.value||'').trim();
        if(attendu && donne===attendu){ r.classList.add('juste'); justes++; }
        else r.classList.add('revoir');
      });
      msg.className='rappel-msg '+(justes===rappels.length?'ok':'ko');
      msg.innerHTML= justes===rappels.length
        ? '<b>'+justes+' sur '+rappels.length+'</b> — tu les as retrouvées à l\'identique. Regarde maintenant combien de temps cela t\'a demandé, pour deux adresses seulement.'
        : '<b>'+justes+' sur '+rappels.length+'</b> retrouvée(s) à l\'identique. C\'est le résultat attendu&nbsp;: une adresse IP n\'est pas faite pour être retenue par un humain. La suite de l\'étape explique qui s\'en charge à ta place.';
    }
  });
}

function demarrer(){
  /* le bandeau « À retenir » est ajouté en CSS : on enveloppe le contenu */
  $$('.retain').forEach(function(r){
    if(!r.querySelector(':scope > .rb')){
      var d=document.createElement('div'); d.className='rb';
      while(r.firstChild) d.appendChild(r.firstChild);
      r.appendChild(d);
    }
  });
  numeroter();
  initVideos();          /* avant tout le reste : aucune requête ne doit partir */
  initReveal();
  compteurSeances();
  initEvaluabilite();
  construireBarre();
  initLignes();
  initHub();
  initThemes();          /* fil d'Ariane, pastilles de thème, thème suivant */
  initBarreCourte();     /* le bandeau se range derrière « Tous les thèmes » */
  initEnseignant();
  initQcm();
  initCloze();
  initValideSurInteraction();
  initReleve();          /* après initCloze : la porte du rappel se pose sur un bloc déjà outillé */
  initGlossaire();
  initSignalement();   /* élève connecté seulement */
  initZoom();
  initDepot();
  initElements();     /* les fiches d'élément du défi débranché */
  initEtiquettes();   /* les étiquettes à poser sur une photo */
  initCalc();
  initBilan();
  var obs=new MutationObserver(function(){ majBarre(); bqMaj(); });
  $$('.steps').forEach(function(s){ obs.observe(s,{attributes:true,subtree:true,attributeFilter:['class']}); });
  /* « Recommencer la séance » (bloc précédent) efface aussi les photos en
     base : sans cela, elles reviendraient au rechargement suivant. */
  document.addEventListener('seance-recommencee',function(e){
    var sec=e.target; if(!sec || !sec.querySelectorAll) return;
    $$('[data-depot]',sec).forEach(function(z){ depotOublier(z.getAttribute('data-depot-code')||''); });
    $$('[data-elem]',sec).forEach(function(f){ if(f._oublierPhoto) f._oublierPhoto(); });
  });
  restaurer();
  /* La base n'a répondu qu'après coup (lecture ratée au chargement, puis
     réussie) : on remet son contenu à l'écran. La fusion ne rapporte que ce
     qui manquait ici — rien de ce que l'élève a fait entre-temps ne bouge. */
  document.addEventListener('etat-lu', relireTraces);
  document.addEventListener('etat-recharge', function(){
    window.SNT_RESTAURATION=true;
    try{ restaurer(); } finally { setTimeout(function(){ window.SNT_RESTAURATION=false; }, 1500); }
  });
  document.body.classList.add('js-ok');   /* la nav ne se masque qu'ici */
  /* le nom du thème vient de la page : ce moteur sert les huit séquences */
  console.log('%c'+(document.title.split('—')[0].trim()||'SNT')+
    ' — tu as ouvert l\'inspecteur. Bravo, c\'est exactement comme ça qu\'on apprend.','color:#2445c7');
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',demarrer);
else demarrer();
})();

(function(){
/* Un seul moteur pour tous les exercices de remise en ordre.
   Après « Vérifier », façon Mastermind (Loïc, 30/12/2026), comme dans Le Web :
     vert  (.bon, ✓)   : à sa place, la ligne ne bouge plus ;
     jaune (.liee, 🔗) : lignes bien enchaînées mais mal placées, elles se déplacent d'un bloc ;
     rouge (.mauvais)  : à replacer.
   Une ligne verte garde son rang : les autres passent par-dessus. */
function triLignes(liste){ return Array.prototype.slice.call(liste.querySelectorAll('li')); }
function triGroupe(liste, li){
  return li._bloc ? triLignes(liste).filter(function(x){ return x._bloc===li._bloc; }) : [li];
}
/* pose le groupe g au rang « debut » ; rend le nouvel ordre, ou null si c'est impossible */
function triRange(liste, g, debut){
  var items=triLignes(liste), n=items.length, place=new Array(n), blocs=[], seuls=[], vus=[];
  if(debut<0 || debut+g.length>n) return null;
  items.forEach(function(li,i){ if(li._fixe) place[i]=li; });
  function libre(d,l){ for(var k=0;k<l;k++) if(d+k>=n || place[d+k]) return false; return true; }
  if(!libre(debut,g.length)) return null;
  g.forEach(function(li,k){ place[debut+k]=li; });
  items.forEach(function(li,i){
    if(li._fixe || g.indexOf(li)>=0) return;
    if(!li._bloc){ seuls.push(li); return; }
    if(vus.indexOf(li._bloc)<0){ vus.push(li._bloc); blocs.push({l:triGroupe(liste,li), d:i}); }
  });
  /* les autres blocs restent entiers, au plus près de leur place */
  function pose(k){
    if(k===blocs.length) return true;
    var B=blocs[k], rangs=items.map(function(x,i){ return i; }).sort(function(x,y){ return Math.abs(x-B.d)-Math.abs(y-B.d); });
    for(var r=0;r<rangs.length;r++){
      if(!libre(rangs[r],B.l.length)) continue;
      B.l.forEach(function(li,j){ place[rangs[r]+j]=li; });
      if(pose(k+1)) return true;
      B.l.forEach(function(li,j){ place[rangs[r]+j]=undefined; });
    }
    return false;
  }
  if(!pose(0)) return null;
  for(var i=0;i<n;i++) if(!place[i]) place[i]=seuls.shift();
  return place;
}
/* on déplace les autres lignes autour de celle qu'on tient : la bouger, elle,
   ferait perdre le doigt (capture du pointeur) ou le focus du clavier */
function triApplique(liste, ordre, tenue){
  var k=ordre.indexOf(tenue);
  ordre.forEach(function(li,i){ if(i<k) liste.insertBefore(li,tenue); });
  ordre.forEach(function(li,i){ if(i>k) liste.appendChild(li); });
}
/* amène le groupe de « li » au rang i, depuis le haut ou depuis le bas */
function triVers(liste, li, i){
  var g=triGroupe(liste,li), d0=triLignes(liste).indexOf(g[0]), l=g.length, essais=[], k;
  if(i>=d0 && i<d0+l) return false;
  for(k=0;k<l;k++) essais.push(i>d0 ? i-l+1+k : i-k);
  for(k=0;k<essais.length;k++){
    var o=triRange(liste,g,essais[k]);
    if(o){ triApplique(liste,o,li); return true; }
  }
  return false;
}
function triLibere(liste){
  triLignes(liste).forEach(function(li){
    li._fixe=false; li._bloc=0; li.classList.remove('bon','liee','mauvais');
    var p=li.querySelector('.oh'); if(p) p.textContent='⠿';
    li.removeAttribute('aria-disabled');
  });
}
/* colorie, fige et attache ; rend les comptes */
function triJuge(liste){
  var items=triLignes(liste), r=items.map(function(li){ return parseInt(li.dataset.rang,10); });
  var attendu=r.slice().sort(function(a,b){ return a-b; }), bon=0, liees=0, bloc=0, i, j;
  triLibere(liste);
  items.forEach(function(li,k){ if(r[k]===attendu[k]){ li._fixe=true; bon++; } });
  for(i=0;i<items.length;i=j+1){
    j=i; if(items[i]._fixe) continue;
    while(j+1<items.length && !items[j+1]._fixe && attendu.indexOf(r[j+1])===attendu.indexOf(r[j])+1) j++;
    if(j>i){ bloc++; liees+=j-i+1; for(var k=i;k<=j;k++) items[k]._bloc=bloc; }
  }
  items.forEach(function(li){
    li.classList.add(li._fixe?'bon':li._bloc?'liee':'mauvais');
    var p=li.querySelector('.oh'); if(p) p.textContent=li._fixe?'✓':li._bloc?'🔗':'⠿';
    if(li._fixe) li.setAttribute('aria-disabled','true');
  });
  return {bon:bon, liees:liees, n:items.length};
}
document.querySelectorAll('[data-tri]').forEach(function(liste){
  var traine=null;
  function pose(){
    if(!traine) return;
    triGroupe(liste,traine).forEach(function(x){ x.classList.remove('en-cours'); });
    traine=null;
  }
  triLignes(liste).forEach(function(li){
    li.setAttribute('draggable','false'); li.setAttribute('role','option'); li.tabIndex=0;
    li.addEventListener('pointerdown', function(e){
      if(li._fixe) return;
      traine=li; triGroupe(liste,li).forEach(function(x){ x.classList.add('en-cours'); }); li.setPointerCapture(e.pointerId);
    });
    li.addEventListener('pointermove', function(e){
      if(traine!==li) return;
      /* défilement automatique près des bords : indispensable pour les longues
         listes au doigt, le pointeur restant capturé pendant tout le glisser */
      var marge=90;
      if(e.clientY < marge) window.scrollBy(0, -14);
      else if(e.clientY > window.innerHeight - marge) window.scrollBy(0, 14);
      var items=triLignes(liste), g=triGroupe(liste,li), d=items.indexOf(g[0]), f=d+g.length-1, i, r;
      function milieu(x){ r=items[x].getBoundingClientRect(); return r.top+r.height/2; }
      /* la ligne la plus lointaine dont le doigt a passé le milieu, puis en revenant vers soi */
      for(i=0;i<d;i++) if(e.clientY<milieu(i) && triVers(liste,li,i)) return;
      for(i=items.length-1;i>f;i--) if(e.clientY>milieu(i) && triVers(liste,li,i)) return;
    });
    li.addEventListener('pointerup',pose); li.addEventListener('pointercancel',pose);
    /* au clavier : les flèches montent et descendent la ligne */
    li.addEventListener('keydown', function(e){
      var s=e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0; if(!s) return;
      e.preventDefault(); if(li._fixe) return;
      var items=triLignes(liste), g=triGroupe(liste,li), i=s<0 ? items.indexOf(g[0])-1 : items.indexOf(g[g.length-1])+1;
      for(;i>=0 && i<items.length;i+=s) if(triVers(liste,li,i)) return;
    });
  });
});
/* E3 (22/08/2026) — à la validation, toutes les dates sortent en bout de
   ligne. Le markup les porte déjà (.an-ind, révélées au compte-gouttes par
   les indices) : une frise validée sans ses dates ne se relit pas. */
function revelerDates(liste){
  if(!liste) return;
  liste.querySelectorAll('.an-ind').forEach(function(e){ e.hidden=false; });
}
document.querySelectorAll('[data-tri-check]').forEach(function(btn){
  btn.addEventListener('click', function(){
    var champ=btn.closest('.field'), liste=champ.querySelector('[data-tri]');
    if(!liste) return;
    var juge=triJuge(liste), bon=juge.bon, n=juge.n, quoi=liste.dataset.triLibelle||'éléments';
    var v=champ.querySelector('[data-tri-verdict]');
    if(v){
      v.textContent = bon===n ? 'Parfait : tout est dans le bon ordre.' :
        (bon ? '✓ En vert, à la bonne place : '+bon+' sur '+n+'. Ça ne bouge plus. ' : 'Rien n\'est encore à sa place. ')+
        (juge.liees ? '🔗 En jaune : '+juge.liees+' '+quoi+' qui se suivent bien, mais au mauvais endroit. Chaque bloc se déplace d\'un coup. ' : '')+'Continue.';
      v.style.color = bon===n ? 'var(--ok)' : 'var(--ink-soft)';
    }
    /* Audit Loïc : la correction ne tombe plus au premier essai. On peut retenter
       autant de fois qu'on veut ; deux niveaux d'indices dévoilent des dates ;
       la correction s'affiche d'elle-même quand tout est juste, ou à la demande. */
    var suite=champ.querySelector('.tri-suite');
    var bIndice=champ.querySelector('[data-tri-indice]');
    var bCorr=champ.querySelector('[data-tri-correction]');
    if(liste.dataset.triIndices==='1'){
      if(bIndice && bon<n) bIndice.hidden=false;
      if(bCorr) bCorr.hidden=false;
    }
    if(suite && (bon===n || !liste.dataset.triIndices)) suite.hidden=false;
    if(bon===n){ if(bIndice) bIndice.hidden=true; if(bCorr) bCorr.hidden=true; }
    /* Validation de l'étape (§13.7 : « avoir proposé suffit »), MAIS
       pas dès le premier clic sur Vérifier.
       Constaté en test réel le 01/08/2026 : la frise se marquait faite
       au premier essai, même avec un seul élément bien placé — et le
       pop-up « Séance terminée » s'ouvrait pendant que l'élève
       replaçait encore ses dates.
       Sur un tri, vérifier n'est pas rendre : on valide quand l'ordre
       est juste, ou au 6e essai (l'élève a alors vraiment cherché, et
       on ne bloque personne sur une frise difficile).
       Passé de 3 à 6 le 22/08/2026 : trois essais, c'était trop court —
       la frise se validait avant que l'élève ait eu le temps de chercher. */
    var etape=champ.closest('.step');
    if(etape){
      var essais = (parseInt(etape.dataset.triEssais,10) || 0) + 1;
      etape.dataset.triEssais = essais;
      etape.dataset.triScore = bon+'/'+n;
      if(bon===n || essais>=6){
        /* « Continue. » sous un cadre vert : on dit plutôt qu'il a le choix */
        if(v && bon<n && document.body.hasAttribute('data-cadres'))
          v.textContent=v.textContent.replace(/Continue\.$/,'Tu as bien cherché : tu peux passer à la suite, ou réessayer.');
        liste.dispatchEvent(new CustomEvent('exo-fini',{bubbles:true,detail:{score:bon+'/'+n}}));
        etape.classList.add('is-done');
        etape.dispatchEvent(new CustomEvent('etape-validee',{bubbles:true}));
        revelerDates(liste);
      } else if(v){
        v.textContent += ' (essai '+essais+' sur 6)';
      }
    }
  });
});
/* indices progressifs : quelques dates au 1er niveau, davantage au 2e */
document.querySelectorAll('[data-tri-indice]').forEach(function(btn){
  btn.dataset.niveau='0';
  btn.addEventListener('click', function(){
    var champ=btn.closest('.field'), liste=champ.querySelector('[data-tri]');
    var n=parseInt(btn.dataset.niveau,10)+1;
    btn.dataset.niveau=n;
    liste.querySelectorAll('.an-ind').forEach(function(e){
      if(parseInt(e.dataset.niveau,10)<=n) e.hidden=false;
    });
    var v=champ.querySelector('[data-tri-verdict]');
    var dates=liste.querySelectorAll('.an-ind'), vues=0; dates.forEach(function(e){ if(!e.hidden) vues++; });
    if(n===1){
      btn.textContent='💡 Encore un indice';
      if(v){ v.textContent=vues+' dates sont apparues : elles te donnent des points de repère. Réorganise autour d\'elles, puis revérifie.';
             v.style.color='var(--ink-soft)'; }
    } else {
      btn.hidden=true;
      if(v){ v.textContent=vues===dates.length ? 'Toutes les dates sont là : range-les.' : vues+' dates sur '+dates.length+' sont là. Les autres se déduisent de ce qui les entoure.';
             v.style.color='var(--ink-soft)'; }
    }
  });
});
document.querySelectorAll('[data-tri-correction]').forEach(function(btn){
  btn.addEventListener('click', function(){
    var champ=btn.closest('.field');
    var suite=champ.querySelector('.tri-suite'); if(suite) suite.hidden=false;
    btn.hidden=true;
    var bI=champ.querySelector('[data-tri-indice]'); if(bI) bI.hidden=true;
    /* E2 (22/08/2026) : demander la correction valide l'étape. Vérifié :
       ça ne le faisait pas — le bouton révélait la suite et s'arrêtait là,
       laissant l'étape « à faire » pour un élève qui avait pourtant fini. */
    var liste=champ.querySelector('[data-tri]');
    revelerDates(liste);
    var etape=btn.closest('.step');
    if(etape){
      if(!etape.dataset.triScore){
        /* scoreDe() renverrait null sans ça : on pose le dernier état connu */
        var items=liste?Array.prototype.slice.call(liste.querySelectorAll('li')):[];
        var attendu=items.map(function(li){ return parseInt(li.dataset.rang,10); }).sort(function(a,b){return a-b;});
        var bon=0; items.forEach(function(li,i){ if(parseInt(li.dataset.rang,10)===attendu[i]) bon++; });
        etape.dataset.triScore=bon+'/'+(items.length||0);
      }
      if(liste) liste.dispatchEvent(new CustomEvent('exo-fini',{bubbles:true,detail:{score:etape.dataset.triScore}}));
      etape.classList.add('is-done');
      etape.dispatchEvent(new CustomEvent('etape-validee',{bubbles:true}));
    }
    if(suite) defilerVers(suite);
  });
});
})();

/* ============================================================
   CORRIGÉS COLLECTIFS (14/11/2026 — bdd/schema/044 ; textes sur le site, 045)
   ------------------------------------------------------------
   Le professeur ouvre, depuis prof/corriges.html, la correction
   d'une question à toute une classe. Elle se pose À CÔTÉ de la
   réponse de l'élève — jamais à sa place : l'écho, l'état du champ,
   la progression et la copie en base ne sont pas touchés. L'idée de
   Loïc : que l'élève constate l'écart, pas qu'on corrige sa copie.

   · Répondu : deux colonnes, « Ta réponse » | « La correction »
     (empilées sur écran étroit) — en CSS (:has), sans déplacer ni
     reclasser aucun nœud du champ : le moteur et ses observateurs
     ne voient rien changer.
   · Pas répondu : la correction est REPLIÉE derrière « Voir la
     correction » — chercher d'abord reste possible.
   Bloc autonome : il ne parle au reste du moteur que par des
   événements (les blocs de ce fichier sont cloisonnés).
   ============================================================ */
(function(){
  if(!document.body) return;
  var SEQ = document.body.dataset.sequence || '';
  if(!/^(es1|est)-/.test(SEQ)) return;
  if(typeof Progression === 'undefined' || !Progression.disponible || !Progression.disponible() || !Progression.mesCorriges) return;

  var corriges = {};          /* code → texte */
  var poses = {};             /* code → 'ouvert' | 'replie' */

  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  /* Même grammaire que l'écran du professeur (prof/corriges.html) :
     <b> <i> <sub> <sup> <br>, {{frac:n:d}}, {{rac:x}}, <span class="rac">x</span>.
     Tout le reste est échappé. */
  function rendre(t){
    var s = esc(t);
    s = s.replace(/&lt;span class=&quot;rac&quot;&gt;([\s\S]*?)&lt;\/span&gt;/g, '<span class="cp-rac"><span class="cp-r">$1</span></span>');
    s = s.replace(/&lt;(\/?)(b|i|sub|sup)&gt;/g, '<$1$2>').replace(/&lt;br\s*\/?&gt;/g, '<br>');
    s = s.replace(/\{\{rac:([^}]*)\}\}/g, '<span class="cp-rac"><span class="cp-r">$1</span></span>');
    s = s.replace(/\{\{frac:([^:}]*):([^}]*)\}\}/g, '<span class="cp-frac"><span class="cp-n">$1</span><span class="cp-d">$2</span></span>');
    return s.replace(/\n/g, '<br>');
  }
  function repondu(champ){
    var e = champ.querySelector('[data-focus-echo]');
    return !!(e && e.textContent.trim());
  }
  function poser(){
    Object.keys(corriges).forEach(function(code){
      var sel = (window.CSS && CSS.escape) ? CSS.escape(code) : code;
      var champ = document.querySelector('[data-focus-code="' + sel + '"]');
      if(!champ) return;
      var etat = repondu(champ) ? 'ouvert' : 'replie';
      if(poses[code] === etat) return;
      var ancien = champ.querySelector(':scope > .corrige-prof');
      if(ancien) ancien.remove();
      var bloc;
      if(etat === 'ouvert'){
        bloc = document.createElement('div');
        bloc.className = 'corrige-prof duo';
        bloc.innerHTML = '<div class="cp-t">📗 La correction</div><div class="cp-x">' + rendre(corriges[code]) +
          '</div><div class="cp-aide">Compare avec ta réponse&nbsp;: ce qui manque, ce qui diffère. Ta réponse, elle, ne change pas.</div>';
      } else {
        bloc = document.createElement('details');
        bloc.className = 'corrige-prof';
        bloc.innerHTML = '<summary>📗 Voir la correction</summary><div class="cp-x">' + rendre(corriges[code]) + '</div>';
      }
      /* juste après l'écho de la réponse : avant le retour du professeur */
      var echo = champ.querySelector(':scope > [data-focus-echo]');
      if(echo && echo.nextSibling) champ.insertBefore(bloc, echo.nextSibling);
      else champ.appendChild(bloc);
      poses[code] = etat;
    });
  }
  /* 15/11/2026 (bdd/schema/045) : la base ne dit plus que QUELS codes
     sont ouverts à la classe ; le texte vient du site,
     assets/data/corriges/<séquence>.json (généré par
     _outils/corriges/generer-json.mjs). no-cache : le navigateur
     revalide, une retouche publiée arrive au chargement suivant. */
  function fichierCorriges(){
    var s = document.querySelector('script[src*="sequence-snt.js"]');
    var base = s ? s.src.replace(/js\/sequence-snt\.js.*$/, '') : '../assets/';
    return base + 'data/corriges/' + SEQ + '.json';
  }
  function charger(){
    var p;
    try { p = Progression.mesCorriges(SEQ); } catch(e){ return; }
    p.then(function(l){
      var codes = (l || []).map(function(r){ return r && r.code; }).filter(Boolean);
      if(!codes.length || !window.fetch) return;
      return fetch(fichierCorriges(), { cache: 'no-cache' }).then(function(r){ return r.ok ? r.json() : {}; })
        .then(function(textes){
          codes.forEach(function(c){ if(textes && textes[c]) corriges[c] = textes[c]; });
          poser();
        });
    }).catch(function(){});
  }
  /* une réponse envoyée en cours d'heure déplie la correction repliée */
  ['reponses-rehydratees','etape-validee','etat-restaure'].forEach(function(ev){
    document.addEventListener(ev, function(){ setTimeout(poser, 0); });
  });
  document.addEventListener('click', function(ev){
    if(!Object.keys(corriges).length) return;
    if(ev.target.closest && ev.target.closest('button')) setTimeout(poser, 400);
  });
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', charger);
  else charger();
})();

/* ============================================================
   Ancre d'étape (21/11/2026) — « #etape-<clé> » dans l'adresse
   ------------------------------------------------------------
   Les quiz Diapason renvoient l'élève qui s'est trompé vers la partie
   du cours qui réexplique (« Revoir : … »). Le lien vise une étape par
   sa clé : pages/2nde-snt-t1-internet.html#etape-t1-routage.
   À l'arrivée, l'étape est dépliée, amenée en haut et surlignée un
   instant. Une étape encore verrouillée (séance non ouverte) : on vise
   sa séance. Bloc autonome, n'appelle aucun autre bloc du moteur. Le
   moteur, lui, ne replace pas la page quand l'adresse porte une ancre.
   ============================================================ */
(function(){
  'use strict';
  function cible(){
    var m = /^#etape-([A-Za-z0-9_-]+)$/.exec(location.hash || '');
    if(!m) return null;
    return document.querySelector('.step[data-cle="' + m[1] + '"]');
  }
  function aller(){
    var st = cible();
    if(!st) return;
    var seance = st.closest('.seance');
    var el = (seance && seance.classList.contains('locked')) ? seance : st;
    if(el === st) st.classList.remove('replie');
    var lent = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var go = function(){ el.scrollIntoView({behavior: lent ? 'auto' : 'smooth', block: 'start'}); };
    if(window.requestAnimationFrame) requestAnimationFrame(function(){ requestAnimationFrame(go); }); else setTimeout(go, 60);
    el.classList.add('ancre-visee');
    setTimeout(function(){ el.classList.remove('ancre-visee'); }, 2600);
  }
  function lancer(){
    if(!cible()) return;
    /* deux passages : l'état de l'élève (étapes faites, séances ouvertes)
       arrive après le chargement, et change la hauteur de la page */
    setTimeout(aller, 350);
    document.addEventListener('etat-restaure', function(){ setTimeout(aller, 50); }, {once: true});
  }
  window.addEventListener('hashchange', aller);
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lancer);
  else lancer();
})();
