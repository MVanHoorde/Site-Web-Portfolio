/* ============================================================
 *  snt-activites.js — activités courtes, au doigt, pour les séquences SNT
 *  ------------------------------------------------------------
 *  Créé le 28/12/2026 pour le thème « Le Web ». Demande de Loïc : moins de
 *  texte, beaucoup de petits gestes, et des voisins qui ne peuvent pas se
 *  recopier. D'où trois principes communs à toutes les activités :
 *    · l'ordre (et, si on le demande, le tirage des questions) est propre à
 *      chaque élève — « tirage » pioche N items dans une banque plus large ;
 *    · une question ratée revient plus tard : on ne finit pas en cliquant
 *      au hasard ;
 *    · tout s'enregistre au fil de l'eau (EtatSNT, clé <étape>/act-<id>) et
 *      se retrouve après un rechargement.
 *
 *  Balisage :
 *    <div class="act" data-activite="choix" data-id="web-ou-non">
 *      <script type="application/json">{ … }</script>
 *    </div>
 *  data-facultatif : ne compte ni pour l'étape ni pour le « à retenir ».
 *
 *  Types livrés ici : choix, range, relie, ordre, cible, repere, construit,
 *  pasapas, parts, evolution, frise, releve, coche, jesais, bascule, atelier.
 *  Une page peut en ajouter : SNTActivites.type('nom', function(A){ … })
 *  avant DOMContentLoaded.
 *
 *  Se charge en FIN DE <body>, APRÈS sequence-snt.js (il lit EtatSNT et la
 *  garde de fin d'étape connaît [data-activite]).
 *  Les textes viennent du fichier de cours : ils passent par innerHTML. Une
 *  saisie d'élève n'y passe JAMAIS (value ou textContent seulement).
 * ============================================================ */
(function(){
  'use strict';
  var TYPES={}, TOUTES=[];
  var CALME=window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- petits outils ---------- */
  function el(tag, cls, html){
    var e=document.createElement(tag);
    if(cls) e.className=cls;
    if(html!=null) e.innerHTML=html;
    return e;
  }
  function bouton(cls, html, fn){
    var b=el('button', cls, html); b.type='button';
    if(fn) b.addEventListener('click', fn);
    return b;
  }
  function hasard(g){
    var s=(g>>>0)||1;
    return function(){ s^=s<<13; s>>>=0; s^=s>>>17; s^=s<<5; s>>>=0; return s/4294967296; };
  }
  function melange(t, g){
    var l=t.slice(), r=hasard(g), k;
    for(k=0;k<5;k++) r();                       /* les premiers tirages se ressemblent */
    for(var i=l.length-1;i>0;i--){ var j=Math.floor(r()*(i+1)), x=l[i]; l[i]=l[j]; l[j]=x; }
    return l;
  }
  function suite(n){ var l=[]; for(var i=0;i<n;i++) l.push(i); return l; }
  function graine(){ return Math.floor(Math.random()*1e9)+1; }
  function s(n, un, plus){ return n+' '+(n>1?(plus||un+'s'):un); }
  function secoue(e){
    if(CALME) return;
    e.classList.remove('ac-non-bouge'); void e.offsetWidth; e.classList.add('ac-non-bouge');
  }

  /* ---------- plein écran ----------
     Les questions éclair se jouent page floutée, une à la fois, comme le QCM
     (Loïc, 30/12/2026). Fermer ne perd rien : on reprend à la même question. */
  var OUVERT=null;
  function pleinEcran(titre, consigne, quitte){
    if(OUVERT) OUVERT.quitte();
    var avant=document.activeElement, fond=el('div','ac-plein'), pan=el('div','ac-panneau'), haut=el('div','ac-pl-t'), corps=el('div','ac-pl-c'), P={};
    pan.setAttribute('role','dialog'); pan.setAttribute('aria-modal','true'); pan.setAttribute('aria-label',titre);
    haut.innerHTML='<b>'+titre+'</b><span class="ac-pl-n" aria-live="polite"></span>';
    var x=bouton('ac-pl-x','✕ Fermer',function(){ P.quitte(); }); x.setAttribute('aria-label','Fermer : tu reprendras à cette question');
    haut.appendChild(x); pan.appendChild(haut);
    var jauge=el('div','ac-pl-j','<i></i>'); pan.appendChild(jauge);
    if(consigne) pan.appendChild(el('p','ac-pl-q',consigne));
    pan.appendChild(corps); fond.appendChild(pan); document.body.appendChild(fond); document.body.classList.add('qcm-on');
    function touche(e){
      if(e.key==='Escape'){ e.preventDefault(); P.quitte(); return; }
      if(e.key!=='Tab') return;
      var l=Array.prototype.filter.call(pan.querySelectorAll('button'),function(b){ return !b.disabled; }), a=document.activeElement;
      if(e.shiftKey && (a===l[0]||!pan.contains(a))){ e.preventDefault(); l[l.length-1].focus(); }
      else if(!e.shiftKey && a===l[l.length-1]){ e.preventDefault(); l[0].focus(); }
    }
    document.addEventListener('keydown',touche,true);
    P.corps=corps;
    P.compte=function(fait,total,mot){ haut.querySelector('.ac-pl-n').textContent=mot; jauge.firstChild.style.width=(100*fait/Math.max(1,total))+'%'; };
    P.ferme=function(){
      if(!fond.isConnected) return; document.removeEventListener('keydown',touche,true); fond.remove(); OUVERT=null;
      document.body.classList.remove('qcm-on'); if(avant && avant.isConnected) avant.focus({preventScroll:true});
    };
    P.quitte=function(){ P.ferme(); quitte(); };
    OUVERT=P; x.focus({preventScroll:true});
    return P;
  }

  /* ---------- le cadre commun ---------- */
  var NOMS={ choix:'Questions éclair', range:'Le grand tri', relie:'Relie', ordre:'Remets dans l’ordre',
    cible:'Touche le bon endroit', repere:'Repère', construit:'Construis', pasapas:'Pas à pas',
    parts:'Estime, puis vérifie', evolution:'Fais défiler', frise:'Frise à compléter', releve:'Note tes résultats',
    coche:'Fais, puis coche', jesais:'Fais le point', bascule:'Essaie', atelier:'Atelier' };

  function Act(box){
    var A=this;
    A.box=box; A.nom=box.getAttribute('data-activite'); A.id=box.getAttribute('data-id')||A.nom;
    var src=box.querySelector('script[type="application/json"]');
    A.d={};
    if(src) try{ A.d=JSON.parse(src.textContent); }
    catch(e){ console.error('snt-activites : JSON illisible pour '+A.id, e); box.textContent='Activité indisponible.'; return; }
    A.doc=box.querySelector('.ac-source');        /* balisage fourni par la page (repere) */
    if(A.doc) A.doc.remove();
    A.etat={g:graine()};
    A.touche=false;
    A.tete=el('div','ac-tete');
    A.tete.innerHTML='<span class="ac-genre">'+(A.d.genre||NOMS[A.nom]||'Activité')+'</span>'+
      '<span class="ac-compte" aria-live="polite"></span><span class="ac-fait" hidden>✓ fait</span>';
    box.appendChild(A.tete);
    if(A.d.consigne) box.appendChild(el('p','ac-consigne',A.d.consigne));
    A.corps=el('div','ac-corps'); box.appendChild(A.corps);
    A.pied=el('div','ac-pied'); box.appendChild(A.pied);
    A.corr=bouton('ac-corr','Montrer la correction', function(){ if(A.solution) A.solution(); });
    A.pied.appendChild(A.corr);
    A.re=bouton('ac-refaire','↺ Recommencer', function(){ A.recommence(); });
    A.pied.appendChild(A.re);
    A.dessine();
  }
  Act.prototype.compte=function(t){
    var c=this.tete.querySelector('.ac-compte'); if(c.textContent!==t) c.textContent=t;
  };
  Act.prototype.dessine=function(){
    if(this.plein){ this.plein.ferme(); this.plein=null; }
    this.corps.textContent='';
    this.solution=null;
    TYPES[this.nom](this);
    this.corr.hidden=!this.solution;
  };
  Act.prototype.recommence=function(){
    var fait=this.etat.f, sc=this.etat.s, hist=this.etat.h;
    this.etat={g:graine()};
    /* une activité finie le reste : la refaire est un entraînement */
    if(fait){ this.etat.f=1; this.etat.s=sc; }
    if(hist) this.etat.h=hist;
    this.garde(); this.dessine();
  };
  Act.prototype.cle=function(){
    if(!window.EtatSNT || !EtatSNT.actif()) return null;
    var st=this.box.closest('.step'), k=st && EtatSNT.cle(st);
    /* les bonus de fin de séance vivent hors de toute étape : sans clé, leur
       travail disparaissait au rechargement sous un « Relevé enregistré » */
    if(!k && !st && this.box.closest('.bonus-wrap')) k='bonus';
    return k ? k+'/act-'+this.id : null;
  };
  /* Écrit l'état. Les gestes rapprochés sont regroupés (4 s) : chaque
     écriture relit puis réécrit toute la progression, et trente élèves qui
     répondent toutes les cinq secondes feraient beaucoup de requêtes pour
     rien. Une activité finie, elle, s'écrit tout de suite ; et on n'attend
     pas non plus quand l'onglet passe derrière. */
  Act.prototype.garde=function(vite){
    var A=this; A.touche=true;
    if(A.box.dataset.encours!=='1'){ A.box.dataset.encours='1'; document.dispatchEvent(new CustomEvent('activite-touchee')); }
    if(vite){ A.ecrit(); return; }
    if(!A._m) A._m=setTimeout(function(){ A.ecrit(); }, 4000);
  };
  Act.prototype.ecrit=function(){
    clearTimeout(this._m); this._m=null;
    var k=this.cle(); if(k) EtatSNT.noterChamps(k,[JSON.stringify(this.etat)]);
  };
  window.addEventListener('visibilitychange',function(){
    if(document.hidden) TOUTES.forEach(function(A){ if(A._m) A.ecrit(); });
  },true);
  Act.prototype.marque=function(){
    this.box.dataset.fait='1';
    var dit=this.tete.querySelector('.ac-fait');
    /* avec les cadres colorés, « Fait » est déjà écrit sur le cadre */
    if(document.body.hasAttribute('data-cadres')){ dit.hidden=!this.etat.s; dit.textContent=this.etat.s||''; return; }
    dit.hidden=false;
    if(this.etat.s) dit.textContent='✓ fait · '+this.etat.s;
  };
  /* L'activité est finie. L'étape ne se valide que si tout le reste l'est :
     c'est la garde de sequence-snt.js qui tranche. */
  Act.prototype.fini=function(score){
    if(!this.etat.f || score) this.etat.s=this.etat.f && this.etat.s ? this.etat.s : (score||'');
    var neuf=!this.etat.f; this.etat.f=1;
    this.garde(true); this.marque();
    document.dispatchEvent(new CustomEvent('activite-maj'));
    if(!neuf || this.box.hasAttribute('data-facultatif')) return;
    var st=this.box.closest('[data-step]'); if(!st) return;
    if(this.box.closest('.bonus-wrap,details')) return;
    st.classList.add('is-done');
    st.dispatchEvent(new CustomEvent('etape-validee',{bubbles:true}));
  };
  Act.prototype.dit=function(cls, html){
    if(!this.msg || !this.msg.isConnected){ this.msg=el('div','ac-msg'); this.msg.setAttribute('role','status'); this.corps.appendChild(this.msg); }
    this.msg.className='ac-msg '+cls; this.msg.innerHTML=html;
  };

  /* ============================================================
     choix — une question à la fois, deux à quatre boutons
     { consigne, options:[…] (communes, ordre fixe), tirage:8,
       items:[{t:'question', o:['…'], r:0, e:'explication', s:3}], fin:'…' }
     Une erreur remet la question en fin de file.
     s (facultatif) : la séance. Le tirage prend alors un peu dans chacune,
     et le bilan renvoie à la séance à relire.
     bref (facultatif) : ce qui nomme la question dans le bilan, quand toutes ont
     le même texte (deux images à comparer, par exemple).
     rappel (facultatif) : un schéma gardé au-dessus des questions, pour ne
     pas avoir à l'apprendre par cœur (30/12/2026).
     tailles (facultatif) : [10,20,40], l'élève choisit la longueur du quiz.
     ============================================================ */
  function pioche(l, items, n, g){
    if(!items[0] || items[0].s==null) return l.slice(0,n);
    var tas={}, noms=[], r=[];
    l.forEach(function(i){ var k=items[i].s; if(!tas[k]){ tas[k]=[]; noms.push(k); } tas[k].push(i); });
    while(r.length<n && noms.some(function(k){ return tas[k].length; }))
      noms.forEach(function(k){ if(r.length<n && tas[k].length) r.push(tas[k].shift()); });
    return melange(r, g+13);
  }
  TYPES.choix=function(A){
    var d=A.d, E=A.etat;
    function tire(n){
      E.q=melange(suite(d.items.length), E.g);
      if(n) E.q=pioche(E.q,d.items,n,E.g);
      E.i=0; E.n=E.q.length; E.ko=[];
    }
    if(!E.q && !d.tailles) tire(d.tirage);
    var porte=el('div','ac-porte'), zone=el('div','ac-carte'); A.corps.appendChild(porte); A.corps.appendChild(zone);
    function points(){
      if(!E.q){ A.compte(''); return; }
      var reste=E.q.length-E.i, mot=E.i<E.q.length ? 'encore '+s(reste,'question') : '';
      A.compte(mot); if(A.plein) A.plein.compte(E.i,E.q.length,mot);
    }
    /* la porte d'entrée, dans la page */
    function accueil(){
      zone.textContent=''; points(); porte.textContent=''; porte.hidden=false;
      if(!E.q){
        var tb=el('div','ac-tailles');
        porte.appendChild(el('span','','<b>⚡ Combien de questions ?</b> Tirées au sort parmi '+d.items.length+'.'+(E.h?' <small>Tes derniers essais : '+E.h.join(' · ')+'</small>':'')));
        d.tailles.forEach(function(n){ tb.appendChild(bouton('ac-suite',String(n),function(){ tire(n); A.garde(); ouvre(); })); });
        porte.appendChild(tb); return;
      }
      if(E.i>=E.q.length){ porte.hidden=true; return bilan(); }
      porte.hidden=false;
      porte.appendChild(el('span','','<b>⚡ '+s(E.q.length-E.i,'question')+(E.i?' encore.</b> Tu reprends où tu en étais.':'</b>, l’une après l’autre, en plein écran.')));
      porte.appendChild(bouton('ac-suite',E.i?'▶ Reprendre':'▶ Commencer',ouvre));
    }
    function ouvre(){
      A.plein=pleinEcran(A.d.genre||NOMS.choix, d.consigne, function(){
        A.plein=null; A.corps.appendChild(zone); accueil();
        var r=porte.querySelector('.ac-suite'); if(r) r.focus({preventScroll:true});
      });
      if(d.rappel) A.plein.corps.appendChild(el('div','ac-rappel',d.rappel));
      A.plein.corps.appendChild(zone); montre();
    }
    function montre(){
      zone.textContent='';
      if(E.i>=E.q.length){ var P=A.plein; A.plein=null; A.corps.appendChild(zone); if(P) P.ferme(); accueil();
        if(P){ zone.tabIndex=-1; zone.style.outline='none'; zone.focus({preventScroll:true}); }   /* au clavier, on repart du bilan */
        return; }
      points();
      var n=E.q[E.i], it=d.items[n], revenue=E.ko.indexOf(n)>=0 && E.i>=E.n;
      if(revenue) zone.appendChild(el('div','ac-retour','🔁 Elle revient : tu l’avais ratée.'));
      if(it.img) zone.appendChild(el('div','ac-img',it.img));
      /* un seul bloc : sans lui, chaque indice ou fraction partait à la ligne (30/12/2026) */
      var q=el('div','ac-q','<span>'+it.t+'</span>'); q.tabIndex=-1; zone.appendChild(q); if(A.plein) q.focus({preventScroll:true});
      var opts=it.o||d.options, ordre=suite(opts.length);
      if(it.o) ordre=melange(ordre, E.g+n*7919+E.i*31);
      var bs=el('div','ac-opts'+(opts.length>2||it.o?' ac-larges':'')+(opts.length===3&&!it.o?' n3':'')); zone.appendChild(bs);
      ordre.forEach(function(k){
        var b=bouton('ac-opt',opts[k],function(){ repond(k); }); b.dataset.k=k; bs.appendChild(b);
      });
      function repond(k){
        var bon=k===it.r;
        Array.prototype.forEach.call(bs.children,function(b){
          b.disabled=true;
          if(+b.dataset.k===it.r) b.classList.add('bon'); else if(+b.dataset.k===k) b.classList.add('mauvais');
        });
        if(!bon){ if(E.ko.indexOf(n)<0) E.ko.push(n); E.q.push(n); }
        E.i++; A.garde();
        zone.appendChild(el('div','ac-exp '+(bon?'ok':'no'),(bon?'<b>Oui.</b> ':'<b>Non.</b> ')+(it.e||'')));
        points();
        var suiv=bouton('ac-suite', E.i<E.q.length?'Suivante →':'Terminer', montre);
        zone.appendChild(suiv);
        /* après une erreur, le temps de lire l'explication */
        if(!bon && !document.body.classList.contains('teacher')){
          suiv.disabled=true; setTimeout(function(){
            suiv.disabled=false;
            if(suiv.isConnected && document.activeElement===document.body) suiv.focus({preventScroll:true});
          },1600);
        } else suiv.focus({preventScroll:true});
        /* petit écran : le bouton de la suite ne reste pas sous le bord */
        if(A.plein) suiv.scrollIntoView({block:'nearest',behavior:CALME?'auto':'smooth'});
      }
    }
    function bilan(){
      var juste=E.n-E.ko.length;
      var h='<div class="ac-score"><b>'+juste+' sur '+E.n+'</b> du premier coup</div>';
      if(d.fin) h+='<p>'+d.fin+'</p>';
      if(E.ko.length){
        h+='<div class="ac-revoir"><b>À revoir :</b><ul>'+E.ko.map(function(n){
          var it=d.items[n], ou=+it.s ? ' (<a href="#s'+it.s+'">séance '+it.s+'</a>)' : '';
          return '<li>'+(it.bref||it.t)+' <b>→ '+(it.o||d.options)[it.r]+'</b>'+ou+'</li>'; }).join('')+'</ul></div>';
      }
      zone.appendChild(el('div','ac-bilan',h));
      if(d.tailles && !E.t){ E.t=1; E.h=(E.h||[]).concat(juste+'/'+E.n).slice(-5); }
      if(d.tailles || d.tirage && d.tirage<d.items.length) zone.appendChild(bouton('ac-suite clair','🎲 Un autre tirage',function(){ A.recommence(); }));
      A.fini(juste+'/'+E.n);
    }
    A.solution=function(){
      porte.hidden=true; zone.textContent='';
      zone.appendChild(el('div','ac-bilan','<ul>'+d.items.map(function(it){
        return '<li>'+(it.bref||it.t)+' <b>→ '+(it.o||d.options)[it.r]+'</b>'+(it.e?' <span class="ac-pq">'+it.e+'</span>':'')+'</li>'; }).join('')+'</ul>'));
    };
    accueil();
  };

  /* ============================================================
     range — des étiquettes à poser dans 2 à 4 colonnes
     { consigne, cols:[{k:'html',t:'HTML',s:'sous-titre'}],
       items:[{t:'…',k:'html',e:'pourquoi'}], tirage:8 }
     ============================================================ */
  TYPES.range=function(A){
    var d=A.d, E=A.etat;
    if(!E.l){ E.l=melange(suite(d.items.length),E.g); if(d.tirage) E.l=E.l.slice(0,d.tirage); E.p={}; E.v={}; E.n=0; }
    var choisi=null, reserve=el('div','ac-reserve'), cols=el('div','ac-cols n'+d.cols.length);
    A.corps.appendChild(reserve); A.corps.appendChild(cols);
    var zones={};
    d.cols.forEach(function(c){
      var z=el('div','ac-col'); z.dataset.k=c.k;
      var h=bouton('ac-col-t','<b>'+c.t+'</b>'+(c.s?'<span>'+c.s+'</span>':''),function(){});
      z.appendChild(h); var dedans=el('div','ac-col-c'); z.appendChild(dedans);
      /* 30/12/2026 (Loïc) : TOUTE la colonne reçoit l'étiquette choisie, étiquettes
         déjà posées comprises. Avant, toucher une étiquette posée la reprenait en
         main et l'on perdait celle qu'on venait de choisir. */
      z.addEventListener('click',function(){ pose(c.k); });
      zones[c.k]=dedans; cols.appendChild(z);
    });
    var verif=bouton('ac-suite','Vérifier',verifie); A.corps.appendChild(verif);
    A.msg=null;
    function etiq(n){
      var it=d.items[n], b=bouton('ac-etiq',it.t,function(ev){
        if(E.p[n] && choisi!==null && choisi!==n) return;      /* le clic remonte à la colonne, qui la pose */
        ev.stopPropagation();
        if(E.v[n]) return;
        if(E.p[n]){ delete E.p[n]; choisi=n; A.garde(); peint(); return; }
        choisi=(choisi===n)?null:n; peint();
      });
      if(choisi===n) b.classList.add('pris');
      if(E.v[n]) b.classList.add('juste');
      b.setAttribute('aria-pressed',choisi===n?'true':'false');
      return b;
    }
    function pose(k){
      if(choisi===null){ A.dit('info','Touche d’abord une étiquette, puis sa colonne.'); return; }
      E.p[choisi]=k; choisi=null; A.garde(); peint();
    }
    function peint(){
      reserve.textContent=''; Object.keys(zones).forEach(function(k){ zones[k].textContent=''; });
      var libres=0;
      E.l.forEach(function(n){ if(E.p[n]) zones[E.p[n]].appendChild(etiq(n)); else { reserve.appendChild(etiq(n)); libres++; } });
      reserve.hidden=!libres;
      A.box.classList.toggle('ac-vise',choisi!==null);
      var tout=E.l.every(function(n){ return E.v[n]; });
      verif.hidden=tout; verif.disabled=libres>0;
      A.compte(tout?'':choisi!==null?'touche sa colonne':libres?'encore '+s(libres,'étiquette'):'tu peux vérifier');
    }
    function verifie(){
      E.n++; var faux=[];
      E.l.forEach(function(n){ if(E.v[n]) return; if(E.p[n]===d.items[n].k) E.v[n]=1; else { faux.push(n); delete E.p[n]; } });
      if(E.n===1) E.s1=(E.l.length-faux.length)+'/'+E.l.length;
      A.garde(); peint();
      if(faux.length){
        A.dit('no','<b>'+(faux.length>1?faux.length+' étiquettes reviennent':'Une étiquette revient')+'.</b> '+(E.n>1&&d.items[faux[0]].e?d.items[faux[0]].e:(d.aide||'Relis la question à te poser, et replace-les.')));
        secoue(reserve);
      } else gagne();
    }
    function gagne(){
      A.dit('ok','<b>Tout est à sa place.</b>'+explique());
      A.fini(E.s1);
    }
    /* dans l'ordre où le professeur les a écrites ; .ac-dp et .ac-ex laissent une page les mettre en colonnes */
    function explique(){
      var ex=E.l.filter(function(n){ return d.items[n].e; }).sort(function(a,b){ return a-b; });
      return (d.fin?' '+d.fin:'')+(ex.length?'<ul>'+ex.map(function(n){ return '<li><b>'+d.items[n].t+'</b><span class="ac-dp"> : </span><span class="ac-ex">'+d.items[n].e+'</span></li>'; }).join('')+'</ul>':'');
    }
    A.solution=function(){ E.l.forEach(function(n){ E.p[n]=d.items[n].k; E.v[n]=1; }); peint(); A.dit('ok','<b>Correction affichée.</b>'+explique()); };
    peint();
    if(E.l.every(function(n){ return E.v[n]; })) gagne();
  };

  /* ============================================================
     relie — deux colonnes, on touche à gauche puis à droite
     { consigne, paires:[{a:'mot',b:'définition',e:'…'}], tirage }
     ============================================================ */
  TYPES.relie=function(A){
    var d=A.d, E=A.etat;
    if(!E.l){ E.l=melange(suite(d.paires.length),E.g); if(d.tirage) E.l=E.l.slice(0,d.tirage); E.r=melange(E.l,E.g+77); E.m={}; E.v={}; E.n=0; }
    var gauche=null, grille=el('div','ac-relie'), ca=el('div','ac-ra'), cb=el('div','ac-rb');
    grille.appendChild(ca); grille.appendChild(cb); A.corps.appendChild(grille);
    var verif=bouton('ac-suite','Vérifier',verifie); A.corps.appendChild(verif); A.msg=null;
    function rang(n){ return E.l.indexOf(n)+1; }
    function peint(){
      ca.textContent=''; cb.textContent='';
      E.l.forEach(function(n){
        var b=bouton('ac-lien c'+(rang(n)%6),'<i>'+rang(n)+'</i><span>'+d.paires[n].a+'</span>',function(){
          if(E.v[n]) return; if(E.m[n]!=null){ delete E.m[n]; } gauche=(gauche===n)?null:n; A.garde(); peint(); });
        if(gauche===n) b.classList.add('pris'); if(E.m[n]!=null) b.classList.add('lie'); if(E.v[n]) b.classList.add('juste');
        ca.appendChild(b);
      });
      E.r.forEach(function(n){
        var par=E.l.filter(function(x){ return E.m[x]===n; })[0];
        var b=bouton('ac-lien'+(par!=null?' lie c'+(rang(par)%6):''),'<i>'+(par!=null?rang(par):'')+'</i><span>'+d.paires[n].b+'</span>',function(){
          if(par!=null){ if(!E.v[par]){ delete E.m[par]; A.garde(); peint(); } return; }
          if(gauche===null){ A.dit('info','Touche d’abord un mot à gauche, puis sa phrase à droite.'); return; }
          E.m[gauche]=n; gauche=null; A.garde(); peint(); });
        if(par!=null && E.v[par]) b.classList.add('juste');
        cb.appendChild(b);
      });
      var libres=E.l.filter(function(n){ return E.m[n]==null; }).length, tout=E.l.every(function(n){ return E.v[n]; });
      A.box.classList.toggle('ac-vise',gauche!==null);
      verif.hidden=tout; verif.disabled=libres>0;
      A.compte(tout?'':libres?'encore '+s(libres,'paire'):'tu peux vérifier');
    }
    function verifie(){
      E.n++; var faux=[];
      E.l.forEach(function(n){ if(E.v[n]) return; if(E.m[n]===n) E.v[n]=1; else { faux.push(n); delete E.m[n]; } });
      if(E.n===1) E.s1=(E.l.length-faux.length)+'/'+E.l.length;
      A.garde(); peint();
      if(faux.length) A.dit('no','<b>'+s(faux.length,'paire')+' à refaire.</b> '+(d.aide||'Garde les vertes, relis les autres.')); else gagne();
    }
    function gagne(){
      var ex=E.l.filter(function(n){ return d.paires[n].e; });
      A.dit('ok','<b>Toutes les paires sont justes.</b>'+(d.fin?' '+d.fin:'')+(ex.length?'<ul>'+ex.map(function(n){ return '<li><b>'+d.paires[n].a+'</b> : '+d.paires[n].e+'</li>'; }).join('')+'</ul>':''));
      A.fini(E.s1);
    }
    A.solution=function(){ E.l.forEach(function(n){ E.m[n]=n; E.v[n]=1; }); peint(); A.dit('ok','Correction affichée.'); };
    peint(); if(E.l.every(function(n){ return E.v[n]; })) gagne();
  };

  /* ============================================================
     ordre — une chaîne à reconstruire
     { consigne, items:[{t:'…',i:'🗞️',e:'…'}] (dans le BON ordre), aide, fin }
     Après « Vérifier » (Loïc, 30/12/2026 : « un petit peu comme un mastermind ») :
       vert  : à sa place, la carte ne bouge plus ;
       jaune : bien enchaînées, mais pas au bon endroit. Elles restent attachées
               et se replacent d'un bloc.
     i : un emoji. e : le détail, montré quand la chaîne est complète.
     ⚠ Écrire chaque carte seule : ni « il », ni « ensuite », ni date, sinon la
     phrase donne sa place.
     ============================================================ */
  TYPES.ordre=function(A){
    var d=A.d, E=A.etat, N=d.items.length;
    if(!E.r){ E.r=melange(suite(N),E.g);
      if(E.r.every(function(x,i){ return x===i; })) E.r.reverse();
      E.p=suite(N).map(function(){ return -1; }); E.v=0; E.n=0; }
    if(!E.b) E.b=[];
    var justes=E.j||{}, vise=null, duo=el('div','or-duo'), fil=el('ol','or-fil'), bac=el('div','or-bac');
    duo.appendChild(fil); duo.appendChild(bac); A.corps.appendChild(duo);
    var verif=bouton('ac-suite','Vérifier',verifie); A.corps.appendChild(verif); A.msg=null;
    function carte(n){ var it=d.items[n]; return (it.i?'<i aria-hidden="true">'+it.i+'</i>':'')+'<span>'+it.t+'</span>'; }
    function groupe(n){ return E.b.filter(function(b){ return b.indexOf(n)>=0; })[0] || [n]; }
    function tient(i,l){ for(var k=0;k<l;k++) if(i+k>=N || E.p[i+k]>=0) return false; return true; }
    function glisse(de,b){
      if(CALME || !de || !b || !b.animate) return; var a=b.getBoundingClientRect();
      b.animate([{transform:'translate('+(de.left-a.left)+'px,'+(de.top-a.top)+'px)'},{transform:'none'}],{duration:280,easing:'cubic-bezier(.2,.8,.3,1)'});
    }
    function pose(g,b){
      var l=g.length, i=vise!==null && tient(vise,l) ? vise : suite(N).filter(function(x){ return tient(x,l); })[0];
      if(i==null){ A.dit('info','Il faut '+l+' places libres à la suite. Retire d’abord une carte.'); return; }
      var de=b.getBoundingClientRect(); g.forEach(function(n,k){ E.p[i+k]=n; }); vise=null; A.garde(); peint();
      glisse(de,fil.children[i].querySelector('.or-c'));
    }
    function retire(i){
      if(justes[i]) return; var g=groupe(E.p[i]); E.p=E.p.map(function(n){ return g.indexOf(n)>=0 ? -1 : n; }); A.garde(); peint();
    }
    function peint(){
      fil.textContent=''; bac.textContent=''; if(vise!==null && E.p[vise]>=0) vise=null;
      E.p.forEach(function(n,i){
        var li=el('li',n<0 ? (vise===i?'vise':'') : justes[i]||E.v ? 'juste' : groupe(n).length>1 ? 'suite' : 'pose');
        if(n<0){ var v=bouton('or-vide',vise===i?'la prochaine carte ira ici':'place '+(i+1),function(){ vise=vise===i?null:i; peint(); fil.children[i].firstChild.focus({preventScroll:true}); }); li.appendChild(v); }
        else {
          var b=bouton('or-c',carte(n),function(){ retire(i); }); if(justes[i]||E.v) b.disabled=true; else b.setAttribute('aria-label',d.items[n].t.replace(/<[^>]*>/g,'')+' : retirer');
          li.appendChild(b); if(E.v && d.items[n].e) li.appendChild(el('span','or-e',d.items[n].e));
        }
        fil.appendChild(li);
      });
      var reste=E.r.filter(function(n){ return E.p.indexOf(n)<0; }), vus=[];
      reste.forEach(function(n){
        if(vus.indexOf(n)>=0) return; var g=groupe(n); vus=vus.concat(g);
        if(g.length===1){ var b=bouton('or-c',carte(n),function(){ pose(g,b); }); bac.appendChild(b); return; }
        var bl=bouton('or-bloc','<em>🔗 bien enchaînées</em>'+g.map(function(x){ return '<span class="or-c">'+carte(x)+'</span>'; }).join(''),function(){ pose(g,bl); }); bac.appendChild(bl);
      });
      bac.hidden=!reste.length; duo.classList.toggle('plein',!reste.length); verif.hidden=!!E.v; verif.disabled=reste.length>0;
      A.compte(E.v?'':reste.length?'encore '+s(reste.length,'carte'):'tu peux vérifier');
    }
    function verifie(){
      var P=E.p.slice(), i=0, faux=0, liees=0; E.n++; justes={}; E.b=[];
      P.forEach(function(n,k){ if(n===k) justes[k]=1; else faux++; });
      while(i<N){ if(justes[i]){ i++; continue; } var j=i; while(j+1<N && !justes[j+1] && P[j+1]===P[j]+1) j++; if(j>i){ E.b.push(P.slice(i,j+1)); liees+=j-i+1; } i=j+1; }
      E.p=P.map(function(n,k){ return justes[k]?n:-1; }); E.j=justes;
      if(E.n===1) E.s1=(N-faux)+'/'+N;
      if(!faux) E.v=1;
      A.garde(); peint();
      if(!faux){ if(!CALME) Array.prototype.forEach.call(fil.children,function(li,k){ li.style.animationDelay=(k*90)+'ms'; li.classList.add('arrive'); }); return gagne(); }
      A.dit(N-faux||liees?'info':'no',[N-faux ? '<span class="or-j v"></span><b>'+s(N-faux,'carte est à sa place','cartes sont à leur place')+'.</b>' : '',
        liees ? '<span class="or-j j"></span><b>'+liees+' cartes sont bien enchaînées</b>, mais pas au bon endroit. Elles restent attachées : replace-les d’un bloc.' : '',
        !(N-faux) && !liees ? '<b>Rien n’est encore en place.</b> '+(d.aide||'Cherche la carte qui ne peut venir qu’en premier.') : E.n>1 && d.aide ? 'Un coup de pouce : '+d.aide : ''].filter(Boolean).join('<br>'));
    }
    function gagne(){ A.dit('ok','<b>La chaîne est complète.</b> '+(d.fin||'')); A.fini(E.s1); }
    A.solution=function(){ E.p=suite(N); E.v=1; peint(); A.dit('ok','Correction affichée.'); };
    peint(); if(E.v) gagne();
  };

  /* ============================================================
     cible — un document découpé en morceaux, on touche le bon
     { consigne, docs:[{t:'titre', g:'url|code|page', seg:[{k,t,n,c}]}],
       questions:[{d:0,q:'Touche le nom de domaine',r:'dom',e:'…'}], tirage }
     n : le nom du morceau, dit quand on se trompe (« ça, c'est … »).
     ============================================================ */
  TYPES.cible=function(A){
    var d=A.d, E=A.etat;
    if(!E.q){ E.q=d.suite?suite(d.questions.length):melange(suite(d.questions.length),E.g); if(d.tirage) E.q=E.q.slice(0,d.tirage); E.i=0; E.ko=0; }
    var zone=el('div','ac-carte'); A.corps.appendChild(zone);
    function montre(){
      zone.textContent='';
      A.compte(E.i<E.q.length?(E.i+1)+' sur '+E.q.length:'');
      if(E.i>=E.q.length){
        zone.appendChild(el('div','ac-bilan','<div class="ac-score"><b>'+(E.q.length-E.ko)+' sur '+E.q.length+'</b> du premier coup</div>'+(d.fin?'<p>'+d.fin+'</p>':'')));
        A.fini((E.q.length-E.ko)+'/'+E.q.length); return;
      }
      var Q=d.questions[E.q[E.i]], D=d.docs[Q.d||0], rate=false, bons=[].concat(Q.r);
      zone.appendChild(el('div','ac-q',Q.q));
      if(D.t) zone.appendChild(el('div','ac-doc-t',D.t));
      var doc=el('div','ac-doc-'+(D.g||'code')); zone.appendChild(doc);
      var rep=el('div','ac-exp'); rep.hidden=true; zone.appendChild(rep);
      /* D.page : le document est la mise en page fournie dans .ac-source ; ses morceaux
         portent data-k et data-n. On touche n'importe où, le morceau est retrouvé. */
      if(D.page){
        doc.className='ac-page ac-vraie'; doc.innerHTML=A.doc.innerHTML;
        Array.prototype.forEach.call(doc.querySelectorAll('[data-k]'),function(z){
          z.setAttribute('role','button'); z.tabIndex=0;
          function va(){
            if(rep.dataset.ok) return; rep.hidden=false;
            if(bons.indexOf(z.dataset.k)>=0){
              z.classList.add('bon'); rep.dataset.ok='1'; rep.className='ac-exp ok'; rep.innerHTML='<b>Oui.</b> '+(Q.e||'');
              if(rate) E.ko++; E.i++; A.garde();
              var sv=bouton('ac-suite',E.i<E.q.length?'Suivante →':'Terminer',montre); zone.appendChild(sv); sv.focus({preventScroll:true}); sv.scrollIntoView({block:'nearest',behavior:CALME?'auto':'smooth'});
            } else {
              rate=true; z.classList.add('mauvais'); setTimeout(function(){ z.classList.remove('mauvais'); },900);
              rep.className='ac-exp no'; rep.innerHTML='<b>Non.</b> Ça, c’est '+z.dataset.n+'. Cherche encore.'; rep.scrollIntoView({block:'nearest',behavior:CALME?'auto':'smooth'});
            }
          }
          z.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); va(); });
          z.addEventListener('keydown',function(ev){ if(ev.key==='Enter'||ev.key===' '){ ev.preventDefault(); va(); } });
        });
        zone.appendChild(rep); return;
      }
      D.seg.forEach(function(sg){
        if(!sg.k){ doc.appendChild(el('span','ac-fixe',sg.t)); return; }
        var b=bouton('ac-seg'+(sg.c?' '+sg.c:''),sg.t,function(){
          if(rep.dataset.ok) return;
          rep.hidden=false;
          if(bons.indexOf(sg.k)>=0){
            b.classList.add('bon'); rep.dataset.ok='1'; rep.className='ac-exp ok'; rep.innerHTML='<b>Oui.</b> '+(Q.e||'');
            if(rate) E.ko++; E.i++; A.garde();
            var sv=bouton('ac-suite',E.i<E.q.length?'Suivante →':'Terminer',montre); zone.appendChild(sv); sv.focus({preventScroll:true});
          } else {
            rate=true; b.classList.add('mauvais'); setTimeout(function(){ b.classList.remove('mauvais'); },900);
            rep.className='ac-exp no'; rep.innerHTML='<b>Non.</b> '+(sg.n?'Ça, c’est '+sg.n+'. ':'')+'Cherche encore.';
          }
        });
        if(sg.a) b.setAttribute('aria-label',sg.a);
        doc.appendChild(b);
      });
    }
    A.solution=function(){
      zone.textContent='';
      d.questions.forEach(function(Q){ var D=d.docs[Q.d||0];
        if(D.page){ var z=el('div'); z.innerHTML=A.doc.innerHTML; zone.appendChild(el('p','ac-pq2','<b>'+Q.q+'</b> → '+z.querySelector('[data-k="'+[].concat(Q.r)[0]+'"]').dataset.n+'. '+(Q.e||''))); return; }
        zone.appendChild(el('p','ac-pq2','<b>'+Q.q+'</b> → <code>'+[].concat(Q.r).map(function(k){ return D.seg.filter(function(x){ return x.k===k; }).map(function(x){ return x.t; })[0]; }).join(' · ')+'</code>. '+(Q.e||''))); });
    };
    montre();
  };

  /* ============================================================
     repere — chercher des indices dans un document mis en page
     Le document est fourni par la page dans <div class="ac-source">,
     avec des [data-z="cle"] ; data-bon marque les indices à trouver,
     data-exp l'explication, data-ind l'indice donné sur demande.
     { consigne, fin }
     Tout le document se touche (30/12/2026) : chaque phrase devient une zone, et
     rien ne signale les passages préparés. Un passage banal répond aussi.
     ============================================================ */
  TYPES.repere=function(A){
    var E=A.etat; if(!E.v){ E.v=[]; E.x=[]; }
    var doc=el('div','ac-page'); doc.innerHTML=A.doc.innerHTML; A.corps.appendChild(doc);
    A.msg=el('div','ac-msg'); A.msg.setAttribute('role','status'); A.msg.hidden=true; A.corps.appendChild(A.msg);
    var trouve=el('ul','ac-trouve'); A.corps.appendChild(trouve);
    var rang=0, hasardeux=0;
    (function decoupe(n){
      Array.prototype.slice.call(n.childNodes).forEach(function(c){
        if(c.nodeType===1){ if(!c.hasAttribute('data-z') && c.getAttribute('aria-hidden')!=='true') decoupe(c); return; }
        if(c.nodeType!==3 || !/\S/.test(c.nodeValue)) return;
        var f=document.createDocumentFragment();
        (c.nodeValue.match(/[^.!?…]+(?:[.!?…]+\s*|$)|[.!?…]+\s*/g)||[c.nodeValue]).forEach(function(x){
          var b=document.createElement('span'); b.textContent=x; if(/[0-9A-Za-zÀ-ÿ]/.test(x)) b.setAttribute('data-z','p'+(rang++)); f.appendChild(b); });
        c.parentNode.replaceChild(f,c);
      });
    })(doc);
    var zones=Array.prototype.slice.call(doc.querySelectorAll('[data-z]')), bons=zones.filter(function(z){ return z.hasAttribute('data-bon'); });
    var aide=bouton('ac-suite clair','💡 Un indice',function(){
      var reste=bons.filter(function(z){ return E.v.indexOf(z.dataset.z)<0; })[0]; if(!reste) return; A.msg.hidden=false;
      A.dit('info',reste.getAttribute('data-ind')||'Relis lentement, du haut vers le bas.');
      E.a=(E.a||0)+1; A.garde(); });
    A.corps.appendChild(aide);
    function peint(){
      trouve.textContent='';
      zones.forEach(function(z){
        var ok=E.v.indexOf(z.dataset.z)>=0, non=E.x.indexOf(z.dataset.z)>=0;
        z.classList.toggle('bon',ok); z.classList.toggle('vu',non);
        if(ok) trouve.appendChild(el('li','','<b>'+(z.getAttribute('data-nom')||z.textContent)+'</b> — '+(z.getAttribute('data-exp')||'')));
      });
      A.compte(E.v.length+' sur '+bons.length+' trouvé'+(E.v.length>1?'s':''));
      aide.hidden=E.v.length===bons.length;
    }
    function clic(z){
      var k=z.dataset.z; A.msg.hidden=false;
      if(E.v.indexOf(k)>=0) return;
      if(z.hasAttribute('data-bon')){
        hasardeux=0; E.v.push(k); A.garde(); peint();
        if(E.v.length===bons.length) gagne(); else A.dit('ok','<b>Trouvé.</b> '+(z.getAttribute('data-exp')||''));
      } else {
        if(E.x.indexOf(k)<0) E.x.push(k); A.garde(); peint(); secoue(z);
        hasardeux++;
        A.dit('no','<b>Non.</b> '+(z.getAttribute('data-exp')||'Rien d’anormal dans ce passage.')+(hasardeux>3?' <b>Tu touches au hasard ?</b> Relis la question, ou demande un indice.':''));
      }
    }
    zones.forEach(function(z){
      z.setAttribute('role','button'); z.tabIndex=0; z.classList.add('ac-z');
      z.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); clic(z); });
      z.addEventListener('keydown',function(ev){ if(ev.key==='Enter'||ev.key===' '){ ev.preventDefault(); clic(z); } });
    });
    function gagne(){ A.msg.hidden=false; A.dit('ok','<b>Tout est trouvé.</b> '+(A.d.fin||'')); A.fini(bons.length+' sur '+bons.length+(E.x.length?', '+s(E.x.length,'touche')+' à côté':'')); }
    A.solution=function(){ E.v=bons.map(function(z){ return z.dataset.z; }); peint(); A.msg.hidden=false; A.dit('ok','Correction affichée.'); };
    peint(); if(E.v.length===bons.length) gagne();
  };

  /* ============================================================
     construit — une adresse se monte bloc après bloc
     { consigne, etapes:[{n:'protocole', c:'p1', q:'…', o:['https://','mailto:'], r:0, e:'…'}], fin }
     ============================================================ */
  TYPES.construit=function(A){
    var d=A.d, E=A.etat; if(E.i==null){ E.i=0; E.ko=0; }
    var barre=el('div','ac-barre'), piste=el('div','ac-barre-i'); barre.appendChild(el('span','ac-barre-o','⟳')); barre.appendChild(piste); A.corps.appendChild(barre);
    var leg=el('div','ac-barre-l'); A.corps.appendChild(leg);
    var zone=el('div','ac-carte'); A.corps.appendChild(zone);
    function bloc(k,anime){
      var et=d.etapes[k], b=el('span','ac-bloc '+(et.c||'')+(anime&&!CALME?' entre':''),et.o[et.r]);
      piste.appendChild(b);
      leg.appendChild(el('span','ac-leg '+(et.c||'')+(anime&&!CALME?' entre':''),et.n));
      piste.scrollLeft=piste.scrollWidth;
    }
    for(var k=0;k<E.i;k++) bloc(k,false);
    function montre(){
      zone.textContent=''; A.compte(E.i<d.etapes.length?'bloc '+(E.i+1)+' sur '+d.etapes.length:'');
      if(E.i>=d.etapes.length){
        zone.appendChild(el('div','ac-bilan','<p>'+(d.fin||'<b>Ton adresse est complète.</b>')+'</p>'));
        A.fini((d.etapes.length-E.ko)+'/'+d.etapes.length); return;
      }
      var et=d.etapes[E.i], rate=false;
      zone.appendChild(el('div','ac-q',et.q));
      var bs=el('div','ac-opts'); zone.appendChild(bs);
      var rep=el('div','ac-exp'); rep.hidden=true; zone.appendChild(rep);
      melange(suite(et.o.length),E.g+E.i*13).forEach(function(k){
        var b=bouton('ac-opt ac-mono',et.o[k],function(){
          if(k!==et.r){ rate=true; b.disabled=true; b.classList.add('mauvais'); rep.hidden=false; rep.className='ac-exp no'; rep.innerHTML='<b>Non.</b> '+((et.f&&et.f[k])||et.i||'Relis ce qu’on te demande.'); return; }
          if(rate) E.ko++;
          bloc(E.i,true); E.i++; A.garde();
          Array.prototype.forEach.call(bs.children,function(x){ x.disabled=true; }); b.classList.add('bon');
          rep.hidden=false; rep.className='ac-exp ok'; rep.innerHTML='<b>'+et.n.charAt(0).toUpperCase()+et.n.slice(1)+'.</b> '+(et.e||'');
          var sv=bouton('ac-suite',E.i<d.etapes.length?'Bloc suivant →':'Terminer',montre); zone.appendChild(sv); sv.focus({preventScroll:true});
        }); bs.appendChild(b);
      });
    }
    A.solution=function(){ piste.textContent=''; leg.textContent=''; d.etapes.forEach(function(_,k){ bloc(k,false); }); zone.innerHTML='<div class="ac-bilan"><p>'+(d.fin||'')+'</p></div>'; };
    montre();
  };

  /* ============================================================
     pasapas — un échange entre deux machines, message par message
     { gauche:{i:'📱',t:'Ton navigateur',s:'le client'}, droite:{…},
       etapes:[{s:'g|d|>|<', t:'titre', m:[{c:'m1',t:'GET'}…], x:'texte', q,o,r,e}] }
     Une question (q) se pose AVANT de voir l'étape.
     ============================================================ */
  TYPES.pasapas=function(A){
    var d=A.d, E=A.etat; if(E.i==null){ E.i=0; E.ko=0; }
    function acteur(x,c){ return '<div class="ac-act '+c+'"><span class="ac-act-i" aria-hidden="true">'+x.i+'</span><b>'+x.t+'</b><span>'+(x.s||'')+'</span></div>'; }
    var scene=el('div','ac-scene',acteur(d.gauche,'g')+'<div class="ac-voie"><div class="ac-colis" hidden></div></div>'+acteur(d.droite,'d'));
    A.corps.appendChild(scene);
    var colis=scene.querySelector('.ac-colis'), msg=el('div','ac-message'), zone=el('div','ac-carte');
    A.corps.appendChild(msg); A.corps.appendChild(zone);
    function lignes(m){ return '<div class="ac-lignes">'+m.map(function(l){ return Array.isArray(l)?'<div>'+l.map(mor).join(' ')+'</div>':'<div>'+mor(l)+'</div>'; }).join('')+'</div>'; }
    function mor(x){ return '<span class="'+(x.c||'')+'">'+x.t+'</span>'; }
    function voir(k,anime){
      var et=d.etapes[k];
      scene.className='ac-scene sens-'+({'>':'aller','<':'retour',g:'gauche',d:'droite'}[et.s]);
      colis.hidden=!(et.s==='>'||et.s==='<'); colis.textContent=et.p||(et.s==='>'?'requête':'réponse');
      if(anime&&!CALME){ colis.classList.remove('part'); void colis.offsetWidth; colis.classList.add('part'); }
      msg.innerHTML='<div class="ac-et"><i>'+(k+1)+'</i><b>'+et.t+'</b></div>'+(et.m?lignes(et.m):'')+(et.x?'<p>'+et.x+'</p>':'');
    }
    function montre(){
      zone.textContent=''; A.compte(E.i<d.etapes.length?'étape '+(E.i+1)+' sur '+d.etapes.length:'');
      if(E.i>=d.etapes.length){
        zone.appendChild(el('div','ac-bilan','<p>'+(d.fin||'')+'</p>'));
        if(d.film){ scene.hidden=true; msg.hidden=true; film(zone,d.film); }
        else zone.appendChild(bouton('ac-suite clair','▶ Revoir tout l’échange',function(){ rejoue(0,++tour); }));
        A.fini(); return;
      }
      var et=d.etapes[E.i];
      if(!et.q){
        zone.appendChild(bouton('ac-suite',E.i?'Étape suivante →':'▶ Appuyer sur Entrée',function(){ voir(E.i,true); E.i++; A.garde(); montre(); })); return;
      }
      zone.appendChild(el('div','ac-q','🤔 '+et.q));
      var bs=el('div','ac-opts ac-larges'); zone.appendChild(bs); var rate=false, rep=el('div','ac-exp'); rep.hidden=true; zone.appendChild(rep);
      melange(suite(et.o.length),E.g+E.i*17).forEach(function(k){
        var b=bouton('ac-opt',et.o[k],function(){
          if(k!==et.r){ rate=true; b.disabled=true; b.classList.add('mauvais'); rep.hidden=false; rep.className='ac-exp no'; rep.innerHTML='<b>Non.</b> '+(et.i||'Essaie encore.'); return; }
          if(rate) E.ko++; voir(E.i,true); E.i++; A.garde(); zone.textContent='';
          zone.appendChild(el('div','ac-exp ok','<b>Oui.</b> '+(et.e||'')));
          var sv=bouton('ac-suite',E.i<d.etapes.length?'Étape suivante →':'Terminer',montre); zone.appendChild(sv); sv.focus({preventScroll:true});
        }); bs.appendChild(b); });
    }
var tour=0;                                /* un seul rejeu à la fois : deux clics mélangeaient les étapes */
    function rejoue(k,n){ if(n!==tour||k>=d.etapes.length||!msg.isConnected) return; voir(k,true); setTimeout(function(){ rejoue(k+1,n); },CALME?1500:2600); }
    if(E.i>0) voir(Math.min(E.i,d.etapes.length)-1,false);
    A.solution=function(){ E.i=d.etapes.length; montre(); msg.hidden=false; msg.innerHTML=d.etapes.map(function(et,k){ return '<div class="ac-et"><i>'+(k+1)+'</i><b>'+et.t+'</b></div>'+(et.m?lignes(et.m):'')+(et.x?'<p>'+et.x+'</p>':''); }).join(''); };
    montre();
  };

  function nombre(v){ return (v>=10?Math.round(v*10)/10:Math.round(v*100)/100).toString().replace('.',','); }
  /* le curseur du site : une barre de chargement qu'on tire */
  function curseur(min,max,pas,val,nom,fn){
    var c=el('input','ac-curseur'); c.type='range'; c.min=min; c.max=max; c.step=pas; c.value=val; c.setAttribute('aria-label',nom);
    c.teinte=function(){ c.style.setProperty('--v',(100*(c.value-min)/(max-min))+'%'); };
    c.addEventListener('input',function(){ c.teinte(); fn(+c.value); }); c.teinte();
    return c;
  }
  function logo(l){ return l.m ? '<span class="ac-emo" aria-hidden="true">'+l.m+'</span>' : l.i ? '<span class="ico ico-'+l.i+'" aria-hidden="true"></span>' : '<span class="ac-pastille" aria-hidden="true">'+l.n.charAt(0)+'</span>'; }

  /* parts — estimer d'abord, voir ensuite
     { estime:{q:'…',bon:69.6,e:'…'}, vues:[{t:'Dans le monde',l:[{n,v,c,x,i}]}], source:'…' }
     i : le logo (classe .ico-…). L'activité est finie dès que l'élève a vu le
     vrai chiffre ; l'autre vue est là pour les curieux (Loïc, 30/12/2026). */
  TYPES.parts=function(A){
    var d=A.d, E=A.etat;
    var zone=el('div','ac-carte'); A.corps.appendChild(zone);
    if(E.e==null){
      A.compte('à toi d’estimer');
      zone.appendChild(el('div','ac-q',d.estime.q));
      var cadre=el('div','ac-est'), val=el('output','ac-estime','50'), cent=el('div','ac-cent',new Array(101).join('<i></i>'));
      cadre.appendChild(el('div','ac-est-t','<i></i><i></i><i></i><span>'+(d.estime.unite||'100 petites pages')+'</span>')); cadre.appendChild(cent);
      function pose(v){ val.innerHTML='<b>'+v+'</b> sur 100'; Array.prototype.forEach.call(cent.children,function(x,k){ x.className=k<v?'on':''; }); }
      var cur=curseur(0,100,1,50,'Ton estimation, sur 100',function(v){ pose(v); ok.disabled=false; });
      zone.appendChild(cadre); zone.appendChild(val); zone.appendChild(cur); pose(50);
      var ok=bouton('ac-suite','Je valide mon estimation',function(){ E.e=+cur.value; A.garde(); A.dessine(); }); ok.disabled=true; zone.appendChild(ok);
      return;
    }
    var ecart=Math.abs(E.e-d.estime.bon);
    zone.appendChild(el('div','ac-exp '+(ecart<=8?'ok':'info'),'<b>Tu avais dit '+E.e+'\u00a0%, c’est '+nombre(d.estime.bon)+'\u00a0%.</b> '+(ecart<=8?'Bien vu. ':'')+(d.estime.e||'')));
    var onglets=el('div','ac-onglets'), duo=el('div','ca-duo'), rond=el('div','ca-rond'), liste=el('div','ca-liste'), info=el('div','ac-info');
    if(d.vues.length>1) zone.appendChild(onglets);
    duo.appendChild(rond); duo.appendChild(liste); zone.appendChild(duo); zone.appendChild(info); if(d.source) zone.appendChild(el('p','ac-src',d.source));
    function pt(p,r){ var a=2*Math.PI*p/100-Math.PI/2; return (110+r*Math.cos(a)).toFixed(2)+' '+(110+r*Math.sin(a)).toFixed(2); }
    function arc(a,b,r1,r2){ var g=b-a>50?1:0; return 'M'+pt(a,r2)+' A'+r2+' '+r2+' 0 '+g+' 1 '+pt(b,r2)+' L'+pt(b,r1)+' A'+r1+' '+r1+' 0 '+g+' 0 '+pt(a,r1)+' Z'; }
    function vue(k){
      var V=d.vues[k], l=V.l.slice(), somme=l.reduce(function(x,y){ return x+y.v; },0), cumul=0;
      if(100-somme>.3) l.push({n:'Les autres',v:100-somme,c:'#a9b3c7',x:'Tous les autres réunis.'});
      Array.prototype.forEach.call(onglets.children,function(b,i){ b.classList.toggle('actif',i===k); b.setAttribute('aria-pressed',i===k?'true':'false'); });
      var parts=l.map(function(x,i){ var p='<path data-i="'+i+'" fill="'+x.c+'" d="'+arc(cumul,Math.min(cumul+x.v,99.999),52,92)+'"/>'; cumul+=x.v; return p; }).join('');
      /* le trait extérieur : ce que l'élève avait dit, sur la vue qu'il estimait */
      var mien=k===0&&E.e>0 ? '<path class="ca-moi" d="M'+pt(0,102)+' A102 102 0 '+(E.e>50?1:0)+' 1 '+pt(Math.min(E.e,99.99),102)+'"/>' : '';
      rond.innerHTML='<svg viewBox="0 0 220 220" role="img" aria-label="'+V.t+' : '+l.map(function(x){ return x.n+' '+nombre(x.v)+'\u00a0%'; }).join(', ')+'">'+parts+mien+'<text x="110" y="106" class="ca-v"></text><text x="110" y="126" class="ca-n"></text></svg>';
      liste.textContent='';
      l.forEach(function(x,i){ var b=bouton('ca-l','<i style="background:'+x.c+'"></i>'+(x.n==='Les autres'?'<span class="ac-pastille" aria-hidden="true">…</span>':logo(x))+'<span>'+x.n+'</span><b>'+nombre(x.v)+'\u00a0%</b>',function(){ vise(i); }); liste.appendChild(b); });
      if(mien) liste.appendChild(el('div','ca-leg','<i></i>le trait autour : ton estimation'));
      Array.prototype.forEach.call(rond.querySelectorAll('[data-i]'),function(p){ p.addEventListener('click',function(){ vise(+p.getAttribute('data-i')); }); });
      function vise(i){
        Array.prototype.forEach.call(rond.querySelectorAll('[data-i]'),function(p,n){ p.classList.toggle('vise',n===i); });
        Array.prototype.forEach.call(liste.querySelectorAll('.ca-l'),function(b,n){ b.classList.toggle('vise',n===i); });
        rond.querySelector('.ca-v').textContent=nombre(l[i].v)+'\u00a0%'; rond.querySelector('.ca-n').textContent=l[i].n;
        info.innerHTML='<b>'+l[i].n+' · '+nombre(l[i].v)+'\u00a0%</b> '+(l[i].x||'');
      }
      vise(0);
    }
    d.vues.forEach(function(V,k){ onglets.appendChild(bouton('ac-onglet',V.t,function(){ vue(k); })); });
    vue(0); A.compte(''); if(!E.f) A.fini();
  };

  /* evolution — une course de barres, image par image
     { annees:[…], series:[{n,c,i,v:[…]}], reperes:{ '2009':'texte' }, max:75, source }
     Entre deux années, les valeurs glissent ; une barre qui en double une autre
     change de couloir en douceur. */
  TYPES.evolution=function(A){
    var d=A.d, E=A.etat, N=d.annees.length, PAS=48, MAX=d.max||75, VIT=1000; if(E.a==null) E.a=0;
    var t=E.a, but=null, joue=false, bat=0, avant=0, dits=null, Y=d.series.map(function(){ return null; });
    var piste=el('div','ac-course'), an=el('div','ac-course-an'), info=el('div','ac-info'), jalons=el('div','ac-jalons'); piste.appendChild(an);
    piste.style.height=(d.series.length*PAS+8)+'px';
    var R=d.series.map(function(x){ var e=el('div','ac-co','<span class="ac-co-n">'+x.n+'</span><span class="ac-co-p"><i style="background:'+x.c+'">'+logo(x)+'</i><b></b></span>'); piste.appendChild(e); return {e:e,i:e.querySelector('i'),b:e.querySelector('b')}; });
    var ligne=el('div','ac-ligne'), jeu=bouton('ac-rond','▶',lance), cur=curseur(0,N-1,.05,E.a,'Année',function(v){ stop(); but=null; t=v; reveille(); clearTimeout(A._c); A._c=setTimeout(note,600); });
    ligne.appendChild(jeu); ligne.appendChild(el('span','ac-borne',d.annees[0])); ligne.appendChild(cur); ligne.appendChild(el('span','ac-borne',d.annees[N-1]));
    A.corps.appendChild(piste); A.corps.appendChild(ligne); A.corps.appendChild(jalons); A.corps.appendChild(info);
    if(d.source) A.corps.appendChild(el('p','ac-src',d.source));
    var dates=Object.keys(d.reperes||{}).sort();
    dates.forEach(function(x){ var b=bouton('ac-jalon',x,function(){ stop(); but=d.annees.indexOf(+x); if(CALME){ t=but; but=null; } reveille(); }); b.dataset.a=x; jalons.appendChild(b); });
    function note(){ E.a=Math.round(t); A.garde(); }
    function icone(){ jeu.textContent=joue?'❚❚':t>=N-1?'↺':'▶'; jeu.setAttribute('aria-label',joue?'Mettre en pause':t>=N-1?'Revoir la course':'Lancer la course'); }
    function stop(){ joue=false; icone(); }
    function lance(){ if(joue){ stop(); note(); return; } but=null; if(t>=N-1) t=0; joue=true; avant=0; icone(); reveille(); }
    function reveille(){ if(!bat){ avant=0; bat=requestAnimationFrame(image); } }
    function peint(dt){
      var k=Math.min(Math.floor(t),N-2), f=t-k, v=d.series.map(function(x){ return x.v[k]+(x.v[k+1]-x.v[k])*f; }), calme=true;
      var rang=v.map(function(_,i){ return i; }).sort(function(a,b){ return v[b]-v[a]||a-b; });
      rang.forEach(function(i,r){
        var y=r*PAS; if(Y[i]===null||CALME) Y[i]=y; else { Y[i]+=(y-Y[i])*(1-Math.exp(-dt/170)); if(Math.abs(y-Y[i])<.3) Y[i]=y; else calme=false; }
        R[i].e.style.transform='translateY('+Y[i].toFixed(1)+'px)'; R[i].i.style.width='calc('+(v[i]/MAX*100).toFixed(2)+'% * .8 + 34px)';
        R[i].b.textContent=(Math.round(v[i]*10)/10).toFixed(1).replace('.',',')+'\u00a0%'; R[i].e.classList.toggle('tete',r===0);
      });
      var a=d.annees[Math.min(N-1,Math.floor(t+.03))]; if(an.textContent!==String(a)) an.textContent=a;
      var dit=dates.filter(function(x){ return +x<=a; }).pop();
      if(dit!==dits){ dits=dit; info.innerHTML=dit?d.reperes[dit]:''; Array.prototype.forEach.call(jalons.children,function(b){ b.classList.toggle('actif',b.dataset.a===dit); }); }
      cur.value=t; cur.teinte();
      return calme;
    }
    function image(ts){
      bat=0; if(!piste.isConnected) return;
      var dt=avant?Math.min(60,ts-avant):16; avant=ts;
      if(joue){ t=CALME ? (image.p=(image.p||0)+dt)>1300 ? (image.p=0,Math.floor(t)+1) : t : t+dt/VIT; if(t>=N-1){ t=N-1; stop(); } }
      else if(but!==null){ t+=(but-t)*(1-Math.exp(-dt/220)); if(Math.abs(but-t)<.01){ t=but; but=null; note(); } }
      var calme=peint(dt);
      if(t>=N-1-.001 && !E.f){ E.a=N-1; A.compte(''); A.fini(); icone(); }
      if(joue||but!==null||!calme) bat=requestAnimationFrame(image);
    }
    peint(16); icone(); if(!E.f) A.compte('va jusqu’en '+d.annees[N-1]);
  };

  /* ============================================================
     film — l'échange entier, sans un mot de trop (30/12/2026)
     { g:'Ton navigateur', d:'Le serveur', fichiers:['web.html','photo1.jpg','photo2.jpg','style.css'] }
     Le premier fichier est la page ; les suivants, ce qu'elle réclame.
     ============================================================ */
  function film(hote,d){
    var F=d.fichiers, joueur=0, pause=false, anims=[];
    var b=el('div','fi','<div class="fi-g"><b>📱 '+d.g+'</b><div class="fi-ecran"><div class="fi-attente">page vide</div><div class="fi-h">Le Web</div><div class="fi-l"></div><div class="fi-l c"></div><div class="fi-ph"><span></span><span></span></div></div></div>'+
      '<div class="fi-v" aria-hidden="true"></div><div class="fi-d"><b>🗄️ '+d.d+'</b><ul>'+F.map(function(x){ return '<li>'+x+'</li>'; }).join('')+'</ul></div>');
    var dit=el('div','fi-dit'), bas=el('div','fi-b'), go=bouton('ac-suite','🎬 Voir tout l’échange',function(){ if(!joueur||b.dataset.fin){ lance(); return; } pause=!pause; anims.forEach(function(a){ if(a.playState!=='finished') pause?a.pause():a.play(); }); go.textContent=pause?'▶ Continuer':'❚❚ Pause'; });
    dit.setAttribute('role','status'); dit.textContent='Quatre fichiers, donc quatre requêtes et quatre réponses.';
    bas.appendChild(go); hote.appendChild(b); hote.appendChild(dit); hote.appendChild(bas);
    var voie=b.querySelector('.fi-v'), ecran=b.querySelector('.fi-ecran'), lis=b.querySelectorAll('li'), photos=ecran.querySelectorAll('.fi-ph span');
    function attends(ms,n){ return new Promise(function(ok,non){ var reste=ms, av=Date.now(), h=setInterval(function(){ if(n!==joueur||!b.isConnected){ clearInterval(h); non('stop'); return; } var m=Date.now(); if(!pause) reste-=m-av; av=m; if(reste<=0){ clearInterval(h); ok(); } },40); }); }
    /* un message traverse la voie, de gauche à droite (>) ou dans l'autre sens */
    function passe(sens,texte,couloir,n){
      var p=el('div','fi-m '+(sens==='>'?'va':'vient'),texte); p.style.top=(couloir*25)+'%'; voie.appendChild(p);
      var large=voie.clientWidth-p.offsetWidth, de=sens==='>'?0:large, a=sens==='>'?large:0;
      if(CALME||!p.animate){ p.style.left=(large/2)+'px'; return attends(1300,n).then(function(){ p.remove(); }); }
      var x=p.animate([{transform:'translateX('+de+'px) scale(.7)',opacity:0},{transform:'translateX('+(de+(a-de)*.08)+'px) scale(1)',opacity:1,offset:.12},{transform:'translateX('+(de+(a-de)*.92)+'px) scale(1)',opacity:1,offset:.88},{transform:'translateX('+a+'px) scale(.7)',opacity:0}],{duration:1700,easing:'cubic-bezier(.45,.05,.4,1)',fill:'both'}); anims.push(x);
      return attends(1700,n).then(function(){ p.remove(); });
    }
    function lance(){
      var n=++joueur; pause=false; anims.forEach(function(a){ a.cancel(); }); anims=[]; voie.textContent=''; ecran.className='fi-ecran'; delete b.dataset.fin; go.textContent='❚❚ Pause';
      Array.prototype.forEach.call(photos,function(x){ x.className=''; }); Array.prototype.forEach.call(lis,function(x){ x.className=''; });
      var reste=F.slice(1);
      function note(x){ dit.innerHTML=x; }
      note('Tu appuies sur <b>Entrée</b>.');
      attends(900,n).then(function(){ note('<b>1re requête</b> : le navigateur demande la page.'); return passe('>','GET '+F[0],1,n); })
      .then(function(){ lis[0].className='on'; note('Le serveur trouve le fichier.'); return attends(800,n); })
      .then(function(){ note('<b>1re réponse</b> : le texte de la page.'); return passe('<','200 OK · '+F[0],1,n); })
      .then(function(){ ecran.classList.add('texte'); note('Il manque deux photos et les couleurs : la page les réclame.'); return attends(1500,n); })
      .then(function(){ note('<b>Trois autres requêtes</b> : une par fichier.'); return Promise.all(reste.map(function(x,i){ return attends(1+i*350,n).then(function(){ return passe('>','GET '+x,i,n); }).then(function(){ lis[i+1].className='on'; }); })); })
      .then(function(){ return attends(500,n); })
      .then(function(){ note('<b>Trois autres réponses</b>.'); return Promise.all(reste.map(function(x,i){ return attends(1+i*650,n).then(function(){ return passe('<','200 OK · '+x,i,n); }).then(function(){ if(/\.css$/.test(x)) ecran.classList.add('style'); else photos[i].className='on'; }); })); })
      .then(function(){ note('<b>Page complète.</b> '+F.length+' requêtes, '+F.length+' réponses, en moins d’une seconde pour de vrai.'); b.dataset.fin='1'; go.textContent='↺ Revoir'; })
      .catch(function(e){ if(e!=='stop') console.error(e); });
    }
  }

  /* ============================================================
     frise — des événements posés sur une ligne du temps ; certains
     n'ont pas leur date : l'élève la cherche.
     { ev:[{a:1989,t:'titre',d:'détail',ch:1,ou:'où chercher',ind:'indice'}] }
     ============================================================ */
  TYPES.frise=function(A){
    var d=A.d, E=A.etat; if(!E.r){ E.r={}; E.n={}; }
    var piste=el('div','ac-frise'), rail=el('div','ac-frise-r'), fiche=el('div','ac-info','Touche un point de la frise.'), cherche=el('div','ac-cherche');
    piste.appendChild(rail); A.corps.appendChild(piste); A.corps.appendChild(fiche); A.corps.appendChild(cherche); A.msg=null;
    function connu(i){ return !d.ev[i].ch || E.r[i]; }
    function peint(neuf){
      rail.textContent=''; cherche.textContent='';
      d.ev.map(function(_,i){ return i; }).filter(connu).sort(function(x,y){ return d.ev[x].a-d.ev[y].a; }).forEach(function(i){
        var e=d.ev[i], b=bouton('ac-pt'+(e.ch?' trouve':'')+(neuf===i&&!CALME?' entre':''),'<b>'+e.a+'</b><i></i><span>'+e.t+'</span>',function(){ lit(i,b); });
        rail.appendChild(b); if(neuf===i) setTimeout(function(){ lit(i,b); piste.scrollTo({left:b.offsetLeft-piste.clientWidth/2+b.offsetWidth/2,behavior:CALME?'auto':'smooth'}); },60);
      });
      var reste=0;
      d.ev.forEach(function(e,i){
        if(connu(i)) return; reste++;
        var l=el('div','ac-date'), id='fr-'+A.id+'-'+i;
        l.innerHTML='<label for="'+id+'"><b>'+e.t+'</b><span>'+(e.ou||'')+'</span></label>';
        var inp=el('input'); inp.id=id; inp.type='text'; inp.inputMode='numeric'; inp.maxLength=4; inp.placeholder='année'; inp.autocomplete='off';
        var ok=bouton('ac-suite','Placer',function(){ essaie(i,inp); });
        inp.addEventListener('keydown',function(ev){ if(ev.key==='Enter') essaie(i,inp); });
        l.appendChild(inp); l.appendChild(ok); cherche.appendChild(l);
      });
      A.compte(reste?'encore '+s(reste,'date')+' à trouver':'');
      if(!reste) A.fini();
    }
    function lit(i,b){ Array.prototype.forEach.call(rail.children,function(x){ x.classList.toggle('vise',x===b); }); var e=d.ev[i]; fiche.innerHTML='<b>'+e.a+' · '+e.t+'</b> '+(e.d||''); }
    function essaie(i,inp){
      var v=parseInt(inp.value,10), e=d.ev[i];
      if(!v||inp.value.trim().length!==4){ A.dit('info','Écris une année, avec ses quatre chiffres.'); return; }
      if(v===e.a || (e.ok&&e.ok.indexOf(v)>=0)){ E.r[i]=1; A.garde(); peint(i); A.dit('ok','<b>'+e.a+', c’est ça.</b> L’événement prend sa place sur la frise.'); return; }
      E.n[i]=(E.n[i]||0)+1; A.garde(); secoue(inp);
      if(E.n[i]>=4){ E.r[i]=1; peint(i); A.dit('info','C’était <b>'+e.a+'</b>. Retiens comment tu aurais pu la trouver : '+(e.ind||'')); return; }
      A.dit('no','<b>Ce n’est pas '+v+'.</b> '+(E.n[i]>1&&e.ind?'Indice : '+e.ind:'Vérifie sur un deuxième site : deux sources valent mieux qu’une.'));
    }
    A.solution=function(){ d.ev.forEach(function(e,i){ if(e.ch) E.r[i]=1; }); peint(); };
    peint();
  };

  /* ============================================================
     releve — l'élève note ce qu'il a obtenu (rien n'est corrigé)
     { colonnes:['Moteur 1','Moteur 2'], lignes:[{t:'…',ph:'…',o:['oui','non'],l:1}], fin }
     optcol (facultatif) : les colonnes qui ne sont pas exigées, [1] par exemple.
     seul (facultatif) : la ligne n'a de case que dans cette colonne (0, 1…).
     ============================================================ */
  TYPES.releve=function(A){
    var d=A.d, E=A.etat; if(!E.v) E.v={};
    A.re.hidden=true;                            /* un relevé se corrige, il ne se jette pas */
    /* un vrai tableau : la fiche de séance le reprend, saisies figées */
    var t=el('table','ac-releve'), tr=el('tr'); A.corps.appendChild(t); A.msg=null;
    tr.appendChild(el('th','',d.titre||'')); d.colonnes.forEach(function(c){ tr.appendChild(el('th','',c)); }); t.appendChild(tr);
    var champs=[];
    d.lignes.forEach(function(l,i){
      tr=el('tr'); t.appendChild(tr); tr.appendChild(el('td','',l.t));
      d.colonnes.forEach(function(c,j){
        var k=i+'-'+j, x;
        if(l.seul!=null && l.seul!==j){ tr.appendChild(el('td','ac-rien','')); return; }
        if(l.o){ x=el('select'); x.appendChild(new Option('choisis…','')); l.o.forEach(function(o){ x.appendChild(new Option(o,o)); }); }
        else { x=el(l.l?'textarea':'input'); if(!l.l) x.type='text'; else x.rows=2; x.maxLength=l.max||120; x.placeholder=l.ph||''; x.autocomplete='off'; }
        var lab=el('div'); lab.innerHTML=l.t+' — '+c; x.setAttribute('aria-label',lab.textContent);
        x.value=E.v[k]||'';
        x.addEventListener(l.o?'change':'input',function(){ E.v[k]=x.value; A.garde(); maj(); });
        x._opt=l.opt || (d.optcol||[]).indexOf(j)>=0; champs.push(x);
        var td=el('td'); td.setAttribute('data-col',c.replace(/<[^>]*>/g,'')); td.appendChild(x); tr.appendChild(td);
      });
    });
    var ok=bouton('ac-suite','C’est noté',function(){ A.dit('ok','<b>Relevé enregistré.</b> '+(d.fin||'')); A.fini(); }); A.corps.appendChild(ok);
    function maj(){ var n=champs.filter(function(x){ return !x._opt && !x.value.trim(); }).length; ok.disabled=n>0; A.compte(n?'encore '+s(n,'case'):E.f?'':'tu peux valider'); }
    maj(); if(E.f) A.dit('ok','<b>Relevé enregistré.</b> '+(d.fin||''));
  };

  /* ============================================================
     coche — un mode d'emploi à suivre, onglet par onglet
     { onglets:[{n:'Chrome (ordinateur)',v:'<vue>',e:['…','…']}], exige:1, fin }
     v (facultatif) : une image de l'écran, posée au-dessus des gestes.
     exige : nombre d'onglets à terminer (1 par défaut).
     ============================================================ */
  TYPES.coche=function(A){
    var d=A.d, E=A.etat; if(!E.c){ E.c={}; E.o=0; }
    var ongl=el('div','ac-onglets'), liste=el('ol','ac-coche'), vue=el('div','ac-vue'); if(d.onglets.length>1) A.corps.appendChild(ongl); A.corps.appendChild(vue); A.corps.appendChild(liste); A.msg=null;
    function plein(k){ return d.onglets[k].e.every(function(_,i){ return E.c[k+'-'+i]; }); }
    d.onglets.forEach(function(o,k){ ongl.appendChild(bouton('ac-onglet',o.n,function(){ E.o=k; A.garde(); peint(); })); });
    function peint(){
      Array.prototype.forEach.call(ongl.children,function(b,k){ b.classList.toggle('actif',k===E.o); b.classList.toggle('plein',plein(k)); b.setAttribute('aria-pressed',k===E.o?'true':'false'); });
      vue.hidden=!d.onglets[E.o].v; if(d.onglets[E.o].v && vue.dataset.o!==String(E.o)){ vue.dataset.o=E.o; vue.innerHTML=d.onglets[E.o].v; }
      liste.textContent='';
      d.onglets[E.o].e.forEach(function(t,i){
        var k=E.o+'-'+i, li=el('li',E.c[k]?'ok':''), lab=el('label'), c=el('input'); c.type='checkbox'; c.checked=!!E.c[k];
        c.addEventListener('change',function(){ if(c.checked) E.c[k]=1; else delete E.c[k]; A.garde(); peint(); });
        lab.appendChild(c); lab.appendChild(el('span','',t)); li.appendChild(lab); liste.appendChild(li);
      });
      var n=d.onglets.filter(function(_,k){ return plein(k); }).length, but=d.exige||1;
      var r=d.onglets[E.o].e.filter(function(_,i){ return !E.c[E.o+'-'+i]; }).length;
      A.compte(r?'encore '+s(r,'geste'):'');
      if(n>=but){ if(d.fin) A.dit('ok',d.fin); if(!E.f) A.fini(); }
    }
    peint();
  };

  /* jesais — « je sais… » : l'élève fait le point, la page dit quoi revoir
     { items:[{t:'…',ou:'séance 2, étape 1',a:'#ancre'}] } */
  TYPES.jesais=function(A){
    var d=A.d, E=A.etat; if(!E.c) E.c={};
    var ul=el('ul','ac-jesais'); A.corps.appendChild(ul); var fin=el('div','ac-info'); A.corps.appendChild(fin);
    d.items.forEach(function(it,i){
      var li=el('li'); li.appendChild(el('span','ac-js-t',it.t));
      var g=el('span','ac-js-b');
      [['1','Je sais'],['0','À revoir']].forEach(function(x){ g.appendChild(bouton('ac-js v'+x[0],x[1],function(){ E.c[i]=x[0]; A.garde(); maj(); })); });
      li.appendChild(g); ul.appendChild(li);
    });
    function maj(){
      var n=0, rev=[];
      Array.prototype.forEach.call(ul.children,function(li,i){
        Array.prototype.forEach.call(li.querySelectorAll('.ac-js'),function(b,k){ var on=E.c[i]===(k?'0':'1'); b.classList.toggle('actif',on); b.setAttribute('aria-pressed',on?'true':'false'); });
        if(E.c[i]) n++; if(E.c[i]==='0') rev.push(d.items[i]);
      });
      A.compte(n<d.items.length?n+' sur '+d.items.length:'');
      fin.hidden=n<d.items.length;
      if(n===d.items.length){
        fin.innerHTML=rev.length?'<b>À revoir avant l’évaluation :</b><ul>'+rev.map(function(r){ return '<li>'+(r.a?'<a href="'+r.a+'">'+r.ou+'</a>':r.ou)+' — '+r.t+'</li>'; }).join('')+'</ul>':'<b>Tu sais tout.</b> Vérifie-le avec le grand quiz.';
        A.fini((n-rev.length)+'/'+n);
      }
    }
    maj();
  };

  /* ============================================================
     Aperçu isolé : un cadre sans script, sans réseau (sauf images du site).
     Ses liens s'ouvrent pour de vrai, dans un nouvel onglet (29/12/2026 :
     « il faut que le CERN soit cliquable »).
     ============================================================ */
  function apercu(titre){
    var f=el('iframe','ac-apercu'); f.setAttribute('sandbox','allow-popups allow-popups-to-escape-sandbox'); f.title=titre||'Aperçu de la page';
    f.met=function(html,css){
      var o=location.origin && location.origin!=='null' ? location.origin : '';
      f.srcdoc='<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">'+
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data: '+o+'">'+
        '<base target="_blank"><meta name="referrer" content="no-referrer">'+
        '<style>body{font-family:Georgia,serif;font-size:16px;margin:12px;color:#161f33;line-height:1.45}img{max-width:100%;height:auto}</style>'+
        (css?'<style>'+css.replace(/<\/?style/gi,'')+'</style>':'')+'</head><body>'+html+'</body></html>';
    };
    return f;
  }

  /* bascule — essayer plusieurs balises sur le même texte, et regarder
     { choix:[{n:'&lt;h1&gt;',code:'…',html:'…',x:'ce qu’on observe'}], min:5, fin } */
  TYPES.bascule=function(A){
    var d=A.d, E=A.etat; if(!E.e){ E.e=[]; }
    var min=d.min||d.choix.length, bs=el('div','ac-touches'), duo=el('div','ac-duo'), code=el('pre','ac-code'), cadre=el('div','ac-cadre'), vue=apercu('Ce que ça affiche'), note=el('div','ac-info');
    duo.appendChild(el('div','ac-duo-t','Le code')); duo.appendChild(el('div','ac-duo-t','Ce que ça affiche')); duo.appendChild(code); cadre.appendChild(vue); duo.appendChild(cadre);
    A.corps.appendChild(bs); A.corps.appendChild(duo); A.corps.appendChild(note); A.msg=null;
    function va(k,geste){
      var c=d.choix[k]; code.innerHTML=c.code; vue.met(c.html,c.css||''); note.innerHTML=c.x||'';
      Array.prototype.forEach.call(bs.children,function(b,i){ b.classList.toggle('actif',i===k); b.classList.toggle('vu',E.e.indexOf(i)>=0); b.setAttribute('aria-pressed',i===k?'true':'false'); });
      if(geste){ E.d=k; if(E.e.indexOf(k)<0) E.e.push(k); bs.children[k].classList.add('vu'); A.garde(); }
      var r=min-E.e.length; A.compte(r>0?'encore '+s(r,'essai'):'');
      if(r<=0 && !E.f) A.fini();
    }
    d.choix.forEach(function(c,k){ bs.appendChild(bouton('ac-touche',c.n,function(){ va(k,true); })); });
    va(E.d||0,false);
  };

  /* ============================================================
     atelier — écrire du HTML et du CSS, l'aperçu à côté
     { html:'…', css:'…' (absent : pas d'onglet CSS), defis:[{t:'…',i:'indice'}], libre:1 }
     Les vérifications sont des fonctions de la page :
       SNTActivites.tests['id']=[function(doc,css,src){ return true; }, …]
     doc : le HTML analysé par le navigateur · css et src : les textes bruts.
     ============================================================ */
  var TESTS={};
  TYPES.atelier=function(A){
    var d=A.d, E=A.etat, avecCss=d.css!=null;
    if(E.h==null){ E.h=d.html||''; E.c=d.css||''; E.d=(d.defis||[]).map(function(){ return 0; }); E.o='h'; }
    A.re.hidden=true;
    var essais=TESTS[A.id]||[], defis=el('ol','ac-defis'), ongl=el('div','ac-onglets'), touches=el('div','ac-touches ac-clavier'), duo=el('div','ac-atelier'), ta=el('textarea','ac-editeur'), cadre=el('div','ac-cadre'), vue=apercu('Aperçu de ta page');
    ta.spellcheck=false; ta.setAttribute('autocapitalize','off'); ta.setAttribute('autocorrect','off'); ta.setAttribute('autocomplete','off'); ta.setAttribute('aria-label','Ton code');
    [['h','HTML'],['c','CSS']].forEach(function(x){ if(x[0]==='c'&&!avecCss) return; var b=bouton('ac-onglet',x[1],function(){ E.o=x[0]; remplit(); }); b.dataset.o=x[0]; ongl.appendChild(b); });
    /* le clavier de l'iPad cache ces signes derrière deux touches */
    function signes(){ touches.textContent=''; (E.o==='h'?['<','>','/','"','=','<b>&lt;p&gt;…</b>']:['{','}',':',';','#']).forEach(function(c){
      touches.appendChild(bouton('ac-touche ac-mono',c.length>1?c:c.replace('<','&lt;').replace('>','&gt;'),function(){ insere(c.length>1?'<p></p>':c,c.length>1?3:0); })); }); }
    function insere(t,recul){ var a=ta.selectionStart,b=ta.selectionEnd; ta.value=ta.value.slice(0,a)+t+ta.value.slice(b); var p=a+(recul||t.length); ta.focus(); ta.setSelectionRange(p,p); saisi(); }
    var gauche=el('div','ac-at-g'), droite=el('div','ac-at-d'), barre=el('div','ac-at-b');
    barre.appendChild(ongl); gauche.appendChild(barre); gauche.appendChild(ta); gauche.appendChild(touches);
    droite.appendChild(el('div','ac-duo-t','Aperçu')); cadre.appendChild(vue); droite.appendChild(cadre);
    duo.appendChild(gauche); duo.appendChild(droite);
    if((d.defis||[]).length) A.corps.appendChild(defis);
    A.corps.appendChild(duo); A.msg=null;
    var rz=bouton('ac-suite clair','↩ Revenir au code de départ',function(){ E.h=d.html||''; E.c=d.css||''; A.garde(); remplit(); rend(); }); A.corps.appendChild(rz);
    function remplit(){ ta.value=E.o==='h'?E.h:E.c; Array.prototype.forEach.call(ongl.children,function(b){ b.classList.toggle('actif',b.dataset.o===E.o); }); signes(); }
    function peintDefis(){
      defis.textContent=''; var suivant=E.d.indexOf(0);
      (d.defis||[]).forEach(function(x,i){
        var li=el('li',E.d[i]?'ok':i===suivant?'cours':'', '<span>'+x.t+'</span>');
        if(!E.d[i]&&x.i&&i===suivant){ var b=bouton('ac-ind','indice',function(){ b.replaceWith(el('span','ac-pq',x.i)); }); li.appendChild(b); }
        defis.appendChild(li);
      });
      var r=E.d.filter(function(x){ return !x; }).length; A.compte(r?'encore '+s(r,'défi'):'');
    }
    var m=null;
    function saisi(){
      /* iPadOS remplace les guillemets droits par des guillemets courbes : le code ne marcherait plus */
      var p=ta.selectionStart, v=ta.value.replace(/[\u201C\u201D\u00AB\u00BB]/g,'"').replace(/[\u2018\u2019]/g,"'");
      if(v!==ta.value){ ta.value=v; ta.setSelectionRange(p,p); }
      if(E.o==='h') E.h=v.slice(0,4000); else E.c=v.slice(0,2500);
      clearTimeout(m); m=setTimeout(function(){ rend(); juge(); A.garde(); },450);
    }
    ta.addEventListener('input',saisi);
    ta.addEventListener('keydown',function(ev){ if(ev.key==='Tab'&&!ev.shiftKey&&!ev.altKey){ ev.preventDefault(); insere('  '); } });
    function rend(){ vue.met(E.h,E.c); }
    function juge(){
      var doc=new DOMParser().parseFromString(E.h,'text/html'), neuf=-1;
      E.d.forEach(function(ok,i){ if(ok||!essais[i]) return; if(i>0&&!E.d[i-1]&&!d.libre) return;
        var r=false; try{ r=essais[i](doc,E.c,E.h); }catch(e){ r=false; }
        if(r){ E.d[i]=1; neuf=i; } });
      if(neuf<0) return;
      peintDefis();
      if(E.d.every(function(x){ return x; })){ A.dit('ok','<b>Tous les défis sont relevés.</b> '+(d.fin||'')); A.fini(); }
      else A.dit('ok','<b>Défi '+(neuf+1)+' relevé.</b> '+((d.defis[neuf]||{}).b||'Au suivant.'));
    }
    remplit(); rend(); peintDefis();
    if(E.f && d.fin) A.dit('ok',d.fin);
    A.solution=(d.sol!=null)?function(){ E.h=d.sol; if(d.solc!=null) E.c=d.solc; remplit(); rend(); }:null;
  };

  /* ---------- démarrage et reprise ---------- */
  function demarre(){
    Array.prototype.forEach.call(document.querySelectorAll('[data-activite]'),function(box){
      if(box._act) return;
      if(!TYPES[box.getAttribute('data-activite')]){ console.error('snt-activites : type inconnu', box); return; }
      try{ box._act=new Act(box); TOUTES.push(box._act); }catch(e){ console.error('snt-activites : '+box.getAttribute('data-id'), e); }
    });
    if(!window.EtatSNT || !EtatSNT.actif() || !EtatSNT.charge) return;
    EtatSNT.charge.then(reprend);
    document.addEventListener('etat-restaure',reprend);
  }
  function reprend(){
    var champs=EtatSNT.champs(), n=0;
    TOUTES.forEach(function(A){
      if(A.touche) return;                       /* l'élève a déjà commencé : sa saisie gagne */
      var k=A.cle(), v=k && champs[k]; if(!v || !v[0]) return;
      var e; try{ e=JSON.parse(v[0]); }catch(x){ return; }
      if(!e || typeof e!=='object') return;
      A.etat=e; A.box.dataset.encours='1'; if(e.f) A.marque();
      try{ A.dessine(); }catch(x){ A.etat={g:graine()}; if(e.f){ A.etat.f=1; A.etat.s=e.s; } A.dessine(); }
      A.touche=false; clearTimeout(A._m); A._m=null; n++;   /* redessiner n'est pas une saisie */
    });
    if(n) document.dispatchEvent(new CustomEvent('activite-maj'));
  }

  window.SNTActivites={ type:function(n,f){ TYPES[n]=f; }, tests:TESTS, el:el, bouton:bouton, melange:melange, suite:suite, hasard:hasard, calme:CALME, curseur:curseur, secoue:secoue, nombre:nombre, demarre:demarre };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',demarre); else setTimeout(demarre,0);
})();
