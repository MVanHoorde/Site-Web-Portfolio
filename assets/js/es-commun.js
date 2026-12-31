/* ============================================================
   es-commun.js — ce que partagent les pages d'enseignement scientifique
   Créé le 30/12/2026. Se charge après sequence-snt.js, sans y toucher.

   data-focus-figures="#fig-a,#fig-b" sur un [data-focus] : la fenêtre
   d'écriture floute la page ; ces figures y sont recopiées à côté du champ,
   pour que l'élève les ait sous les yeux pendant qu'il répond.
   ============================================================ */
(function(){
  'use strict';
  function pose(scene){
    var champ=scene._champ; if(!champ || scene.querySelector('.focus-figs')) return;
    var liste=champ.getAttribute('data-focus-figures'); if(!liste) return;
    var figs=document.querySelectorAll(liste); if(!figs.length) return;
    var b=document.createElement('div'); b.className='focus-figs'; b.tabIndex=0; b.setAttribute('role','group'); b.setAttribute('aria-label','Les figures de la question');
    Array.prototype.forEach.call(figs,function(f){ var c=f.cloneNode(true); c.removeAttribute('id'); b.appendChild(c); });
    scene.classList.add('avec-figures'); scene.insertBefore(b,scene.firstChild);
  }
  new MutationObserver(function(ms){
    ms.forEach(function(m){ Array.prototype.forEach.call(m.addedNodes,function(n){
      if(n.nodeType===1 && n.classList.contains('focus-scene')) pose(n);
    }); });
  }).observe(document.body,{childList:true});
})();

/* ============================================================
   L'avis « c'est définitif » de la première idée : il s'ajoute au bas de la
   carte, hors de vue sur un petit écran. On l'amène sous les yeux, et on
   parle d'une « première idée » quand le champ en demande une.
   ============================================================ */
document.addEventListener('click',function(e){
  if(!e.target.closest || !e.target.closest('.focus-scene [data-valider]')) return;
  var sc=document.querySelector('.focus-scene'), av=sc && sc.querySelector('.focus-avert'), ch=sc && sc._champ;
  if(!av || !av.querySelector('[data-av-oui]')) return;
  if(ch && /idee$/.test(ch.getAttribute('data-focus-code')||'')){
    av.querySelector('p').innerHTML='Une fois envoyée, ta première idée est <b>enregistrée telle quelle</b> et tu ne pourras plus la modifier. Ce n\'est pas grave\u00a0: elle <b>n\'est pas notée</b>. Elle sert à mesurer le chemin parcouru, quand tu répondras de nouveau à la fin de la séance.';
    av.querySelector('[data-av-oui]').textContent='Envoyer ma première idée';
  }
  av.scrollIntoView({block:'nearest'});
});

/* ============================================================
   Le mode TP — une séance [data-tp] s'ouvre dans sa propre interface
   · data-ouvre-le="AAAA-MM-JJ" : fermé aux élèves avant cette date (date de
     l'appareil), toujours ouvert en mode enseignant. C'est une porte, pas un
     coffre : l'énoncé reste dans le code de la page, comme tout le site.
   · Aucun élément ne change de place : le moteur, l'enregistrement et la
     fiche continuent de marcher. Seules des classes sont posées.
   ============================================================ */
(function(){
  'use strict';
  var sec=document.querySelector('[data-tp]'); if(!sec) return;
  var B=document.body, NB='\u00a0', dedans=false, poste=0;
  var steps=[].slice.call(sec.querySelectorAll('.steps > .step')), depart=sec.querySelector('.tp-depart'), fond=sec.querySelector('.tp-fond');
  var entreB=sec.querySelector('[data-tp-entre]'), quand=sec.querySelector('[data-tp-quand]');
  var d=(sec.getAttribute('data-ouvre-le')||'').split('-'), date=d.length===3?new Date(+d[0],d[1]-1,+d[2]):null;
  var dit=date?date.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).replace(/ /g,NB):'';
  function prof(){ return B.classList.contains('teacher'); }
  /* l'heure de la base, quand es-tp.js l'a reçue : un iPad mal réglé ne ferme pas la porte */
  function maintenant(){ return new Date(Date.now()+(window.TP_DECALAGE||0)); }
  function passe(){ return !date || maintenant()>=date; }
  function ouvert(){ return passe() || prof(); }
  function noms(s){ var t=s.querySelector('.step-title'), p=t.textContent.split('—'); return {n:p[0].trim(), t:(p[1]||p[0]).trim()}; }

  var barre=document.createElement('div'); barre.className='tp-barre'; barre.setAttribute('role','navigation'); barre.setAttribute('aria-label','Les postes du TP');
  function bt(txt,fn,c){ var b=document.createElement('button'); b.type='button'; b.textContent=txt; if(c) b.className=c; b.addEventListener('click',fn); barre.appendChild(b); return b; }
  bt('← Quitter le TP',function(){ if(history.state && history.state.tp) history.back(); else sort(); },'tp-quitte');
  /* data-tp-n : le numéro du poste, dans un carré plein, partout le même */
  function carre(n){ var c=document.createElement('span'); c.className='np'; c.textContent=n; return c; }
  var ong=[bt('Départ',function(){ va(0); })], fin=sec.querySelector('.tp-rendre');
  steps.forEach(function(s,i){ var n=noms(s), k=s.getAttribute('data-tp-n'), b=bt(s.getAttribute('data-tp-court')||n.n,function(){ va(i+1); }); if(k){ b.insertBefore(carre(k),b.firstChild); b.setAttribute('data-n',k); } ong.push(b); });
  if(fin) ong.push(bt('📤 Rendre',function(){ va(steps.length+1); },'tp-o-rendre'));
  sec.insertBefore(barre,sec.firstChild);
  var choix=sec.querySelector('[data-tp-choix]');
  if(choix) steps.forEach(function(s,i){ var n=noms(s), b=document.createElement('button'); b.type='button';
    var k=document.createElement('small'), q=s.getAttribute('data-tp-n'), st=s.getAttribute('data-tp-statut'); if(q){ b.setAttribute('data-n',q); k.appendChild(carre(q)); } k.appendChild(document.createTextNode(q?st||'':n.n)); b.appendChild(k); b.appendChild(document.createTextNode(n.t.charAt(0).toUpperCase()+n.t.slice(1))); b.addEventListener('click',function(){ va(i+1); }); choix.appendChild(b); });

  function montre(n){
    poste=n;
    if(depart) depart.classList.toggle('tp-cache',n!==0);
    steps.forEach(function(s,i){
      s.classList.toggle('tp-cache',n!==i+1);
      /* TP tournant : chaque groupe commence par le poste qu'on lui donne. Le poste
         ouvert est donc révélé, même si le précédent n'est pas fait. */
      if(dedans && n===i+1){ s.classList.remove('masque','replie'); s.dataset.dejaVu='1'; }
    });
    ong.forEach(function(b,i){ if(i===n) b.setAttribute('aria-current','true'); else b.removeAttribute('aria-current'); });
    if(fin) fin.classList.toggle('tp-cache',n!==steps.length+1);
    if(fond) fond.setAttribute('data-n',n>steps.length?0:n);
    sec.setAttribute('data-vue',n===0?'depart':n>steps.length?'rendre':'poste');
    document.dispatchEvent(new CustomEvent('tp-poste',{detail:{n:n}}));
  }
  /* depuis la liste du rendu : ouvrir le bon poste, puis montrer la question */
  document.addEventListener('tp-aller',function(e){
    var p=e.detail.poste, i=p==='0'?0:steps.map(function(s){ return s.getAttribute('data-tp-n'); }).indexOf(p)+1, c=e.detail.cible;
    va(i); if(c) setTimeout(function(){ window.scrollTo({top:c.getBoundingClientRect().top+window.scrollY-barre.offsetHeight-24,behavior:'instant'}); c.classList.add('tp-vu'); setTimeout(function(){ c.classList.remove('tp-vu'); },1800); },60);
  });
  function va(n){ montre(n); window.scrollTo({top:0,behavior:'instant'}); }
  function entre(n,silence){
    if(!ouvert()) return;
    if(!dedans){ dedans=true; B.classList.add('tp-mode'); window.dispatchEvent(new Event('resize')); if(!silence) history.pushState({tp:1},''); }
    va(n||0);
  }
  function sort(){
    if(!dedans) return; dedans=false; B.classList.remove('tp-mode');
    steps.forEach(function(s){ s.classList.remove('tp-cache'); }); if(depart) depart.classList.remove('tp-cache');
    sec.scrollIntoView({block:'start'});
  }
  function etat(){
    var o=ouvert(), mot=o?'Entrer dans le TP →':'🔒 Ouvre le '+dit;
    if(entreB.disabled!==!o) entreB.disabled=!o;
    if(entreB.textContent!==mot) entreB.textContent=mot;
    var j=date?Math.ceil((date-maintenant())/864e5):0;
    var q=o&&!passe()?'Mode enseignant : les élèves n’y entrent que le '+dit+'.':!o?(j===1?'C’est demain.':'Encore '+j+NB+'jours.'):'';
    if(quand.textContent!==q) quand.textContent=q;
    if(!o && dedans) sort();
  }
  entreB.addEventListener('click',function(){ entre(0); });
  window.addEventListener('popstate',function(){ if(dedans && !(history.state && history.state.tp)) sort(); });
  /* un lien vers une étape du TP (tableau de bord, glossaire) ouvre le bon poste */
  function ancre(){
    var id=decodeURIComponent(location.hash.slice(1)); if(!id) return;
    var c=document.getElementById(id), s=c && c.closest('[data-tp] .step'), cle=id.replace(/^etape-/,'');
    if(!s) s=steps.filter(function(x){ return x.getAttribute('data-cle')===cle; })[0];
    if(s && ouvert()) entre(steps.indexOf(s)+1,true);
    else if(dedans && c && !sec.contains(c)){ sort(); c.scrollIntoView(); }
  }
  window.addEventListener('hashchange',ancre);
  new MutationObserver(etat).observe(B,{attributes:true,attributeFilter:['class']});
  montre(0); steps.forEach(function(s){ s.classList.remove('tp-cache'); });
  etat(); ancre();
  document.addEventListener('visibilitychange',function(){ if(!document.hidden) etat(); });
  document.addEventListener('tp-heure',etat);
})();

/* ---------- Séances fermées, [data-fermee] ----------
   Le script placé avant le moteur les a retirées de la page. En mode enseignant
   seulement, un bandeau permet de les relire, dans cet onglet. */
(function(){
  var B=document.body, l=B.getAttribute('data-fermees'), voir=false; try{ voir=sessionStorage.getItem('es-fermees')==='oui'; }catch(e){}
  if(!l && !(voir && document.querySelector('.seance[data-fermee]'))) return;
  var n=l?l.split(','):[].map.call(document.querySelectorAll('.seance[data-fermee]'),function(s){ return s.dataset.seance; });
  var z=document.createElement('div'); z.className='fermees-note'+(voir?' vues':'');
  z.innerHTML='<span>🔒 <b>Séance'+(n.length>1?'s ':' ')+n.join(' et ')+' : fermée'+(n.length>1?'s':'')+' aux élèves.</b> '+(voir?'Elles s’affichent dans cet onglet seulement.':'Rien n’en paraît sur leur page.')+'</span>';
  var b=document.createElement('button'); b.type='button'; b.className='btn'; b.textContent=voir?'Les cacher de nouveau':'Les relire dans cet onglet';
  b.addEventListener('click',function(){ try{ if(voir) sessionStorage.removeItem('es-fermees'); else sessionStorage.setItem('es-fermees','oui'); }catch(e){} location.hash=voir?'':'s'+n[0]; location.reload(); });
  z.appendChild(b);
  /* la page se met en place après nous : revenir à la séance demandée */
  if(voir && location.hash==='#s'+n[0]) window.addEventListener('load',function(){ setTimeout(function(){ document.getElementById('s'+n[0]).scrollIntoView(); },500); });
  var nav=document.querySelector('nav.seances'); nav.parentNode.insertBefore(z,nav.nextSibling);
})();

/* ---------- Un QCM avec son document sous les yeux (31/12/2026, Loïc) ----------
   <template data-qcm-appui="CODE"> placé juste après la .qcmbox : son contenu
   s'affiche à côté des questions, et on peut s'en servir pendant qu'on répond. */
(function(){
  document.addEventListener('click',function(e){
    var b=e.target.closest && e.target.closest('.qcm-lanceur button'); if(!b) return;
    var box=b.closest('.qcmbox'), fond=document.querySelector('.qcm-back'), t=box.nextElementSibling, la=fond && fond.querySelector('.qcm-appui');
    if(!fond || la && la._box===box) return;
    if(la) la.remove();
    var oui=!!(t && t.matches('template[data-qcm-appui]')); fond.classList.toggle('avec-appui',oui);
    if(!oui) return;
    var a=document.createElement('aside'); a.className='qcm-appui'; a._box=box; a.setAttribute('aria-label','Les documents de la question');
    a.appendChild(t.content.cloneNode(true)); fond.insertBefore(a,fond.firstChild);
    a.dispatchEvent(new CustomEvent('ateliers',{bubbles:true}));
  },true);

  /* Au clavier : le QCM s'ouvre sur sa question, Tab reste dans la fenêtre (document
     compris), et la suite prend le focus une fois la réponse donnée. */
  function fond(){ var f=document.querySelector('.qcm-back'); return f && f.classList.contains('on') ? f : null; }
  var dernier=null;
  function visibles(f){
    return [].filter.call(f.querySelectorAll('button,a[href],input,select,textarea,summary,[tabindex="0"]'),function(e){ return !e.disabled && e.tabIndex>=0 && e.getClientRects().length; });
  }
  document.addEventListener('click',function(e){
    if(!e.target.closest) return;
    /* sans leur ancêtre : le moteur a déjà retiré de la page « Valider » ou « Terminer » */
    var lance=e.target.closest('.qcm-lanceur button'), rep=e.target.closest('.qopt,.qmulti-ok'), fin=e.target.closest('.qact button,.qclose:not(.qreduire)');
    if(lance) dernier=lance;
    if(!lance && !rep && !fin) return;
    setTimeout(function(){
      var f=fond();
      if(!f){ if(fin && dernier && dernier.isConnected) dernier.focus({preventScroll:true}); return; }
      if(fin) return;
      var c=lance ? f.querySelector('.qcm-panel h4') : f.querySelector('.qact button');
      if(c && !(lance && f.contains(document.activeElement))) c.focus({preventScroll:true});
      if(c && !lance && f.classList.contains('avec-appui')) c.scrollIntoView({block:'nearest'});
    },0);
  });
  document.addEventListener('keydown',function(e){
    var f=e.key==='Tab' && fond(); if(!f) return;
    var l=visibles(f), a=document.activeElement; if(!l.length) return;
    if(!f.contains(a)){ e.preventDefault(); (f.querySelector('.qcm-panel h4')||l[0]).focus(); }
    else if(e.shiftKey && a===l[0]){ e.preventDefault(); l[l.length-1].focus(); }
    else if(!e.shiftKey && a===l[l.length-1]){ e.preventDefault(); l[0].focus(); }
  });
})();

/* ---------- Le cours caché ne garde pas une question oubliée ----------
   « Montre-moi la prochaine » pouvait mener à un exercice resté derrière le voile. */
(function(){
  function rouvre(c){ if(c && c.classList.contains('cours-cache')){ c.classList.remove('cours-cache'); poseRecache(c); } }
  /* une activité pas encore ouverte (« Je cache le cours et je commence ») n'a rien
     à montrer : c'est son bouton de départ que l'on montre */
  function fermee(q){ return q && q.closest ? q.closest('.activite[data-cache]:not(.ouverte)') : null; }
  function montre(a){ setTimeout(function(){ document.dispatchEvent(new CustomEvent('montre-question',{detail:a})); },0); }
  document.addEventListener('montre-question',function(e){
    var q=e.detail; if(!q || !q.closest) return;
    var a=fermee(q); if(a && a!==q){ e.stopImmediatePropagation(); montre(a); return; }
    rouvre(q.closest('.cours-cache'));
  },true);
  document.addEventListener('click',function(e){
    var b=e.target.closest && e.target.closest('[data-reveal-bilan]'), s=b && b.closest('.step'); if(!s) return;
    [].forEach.call(s.querySelectorAll('.cours-cache'),function(c){ if(c.querySelector('[data-etat]:not([data-etat="fait"])')) rouvre(c); });
    if(document.body.classList.contains('teacher')) return;
    var a=fermee(s.querySelector('[data-etat]:not([data-etat="fait"])'));
    if(a){ e.stopImmediatePropagation(); e.preventDefault(); montre(a); }
  },true);

  /* Le cours rouvert pendant l'exercice se referme d'un geste, et ramène à l'exercice */
  function poseRecache(c){
    var r=c.querySelector('.recache');
    if(!r){
      r=document.createElement('div'); r.className='recache'; r.innerHTML='<button type="button" class="btn">🙈 Cacher le cours et revenir à l’exercice</button>'; c.appendChild(r);
      r.firstChild.addEventListener('click',function(){
        c.classList.add('cours-cache'); r.hidden=true;
        var d=document.querySelector('[data-cache-depart="'+c.id+'"]'), a=d && d.closest('.activite'), z=a && (a.querySelector('.act-corps')||a);
        if(z) z.scrollIntoView({block:'start'});
      });
    }
    r.hidden=false;
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest && e.target.closest('[data-revoir-cours]'), c=b && document.getElementById(b.getAttribute('data-revoir-cours')); if(c) poseRecache(c);
  });
  /* data-apres="sélecteur" : l'activité attend que cette réponse soit trouvée, parce que
     sa correction la donne (la relation de la corde, avant le grand tri) */
  document.addEventListener('click',function(e){
    var b=e.target.closest && e.target.closest('[data-cache-depart]'), a=b && b.closest('.activite[data-apres]'); if(!a || document.body.classList.contains('teacher')) return;
    var st=a.closest('.step'), z=st && st.querySelector(a.getAttribute('data-apres')), d=a.querySelector('.act-depart'), m=d.querySelector('.attends');
    if(!z || z.classList.contains('show')){ if(m) m.remove(); return; }
    e.stopImmediatePropagation(); e.preventDefault();
    if(!m){ m=document.createElement('span'); m.className='attends'; m.setAttribute('role','status'); d.appendChild(m); }
    m.textContent=a.getAttribute('data-apres-dit')||'';
    var q=z.closest('.field'); if(q) montre(q);
  },true);
  document.addEventListener('click',function(e){
    var b=e.target.closest && e.target.closest('[data-cache-depart]'), c=b && document.getElementById(b.getAttribute('data-cache-depart')), r=c && c.querySelector('.recache');
    if(r) r.hidden=true;
  });
})();

/* ---------- Exercices à compléter : deux finitions (31/12/2026) ----------
   1. « Vérifier » sans rien avoir écrit ne compte pas comme une réponse.
   2. Les menus ont droit à leurs indices, comme les cases à remplir. */
(function(){
  function bloc(b){ var f=b.closest('.field')||b.parentElement; return f && f.querySelector('.cloze'); }
  function libre(b){ return b.closest('[data-tp]') || document.body.classList.contains('teacher'); }
  document.addEventListener('click',function(e){
    var b=e.target.closest && e.target.closest('[data-check-cloze]'); if(!b || !e.isTrusted || libre(b)) return;
    var c=bloc(b), l=c && c.querySelectorAll('input[data-answer],select[data-answer]'); if(!l || !l.length) return;
    var m=c.querySelector('.cloze-msg');
    if([].some.call(l,function(x){ return x.value.trim()!==''; })) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if(m) m.innerHTML='<span class="m-ko">Réponds d’abord, puis vérifie.</span>';
    l[0].focus();
  },true);
  document.addEventListener('click',function(e){
    var b=e.target.closest && e.target.closest('[data-check-cloze]'); if(!b || b.closest('[data-tp]')) return;
    var c=bloc(b), pied=c && c.querySelector('.indices-pied'); if(!pied) return;
    [].forEach.call(c.querySelectorAll('select[data-answer][data-indice1]'),function(s,i){
      var faux=s.classList.contains('revoir'), n=s._num, k='menu-'+i, ligne=pied.querySelector('[data-trou="'+k+'"]');
      if(!n){
        if(!faux) return;
        /* des cases portent déjà les chiffres : les menus prennent les lettres */
        var nom=c.querySelector('input[data-indice1]')?String.fromCharCode(97+i):String(i+1);
        n=s._num=document.createElement('sup'); n.className='num-trou'; n.textContent=nom; s.insertAdjacentElement('afterend',n);
        var h=s._indice=document.createElement('button'); h.type='button'; h.className='indice'; h.textContent='indice'; h.dataset.niveau='0'; n.insertAdjacentElement('afterend',h);
        h.addEventListener('click',function(){
          var v=+h.dataset.niveau+1, t=s.dataset['indice'+v]; if(!t){ h.disabled=true; return; }
          h.dataset.niveau=v;
          var z=pied.querySelector('[data-trou="'+k+'"]');
          if(!z){ z=document.createElement('div'); z.className='ind-item'; z.dataset.trou=k; z.innerHTML='<span class="ind-num"></span><span class="ind-txt"></span>'; z.firstChild.textContent=nom; pied.appendChild(z); }
          z.lastChild.textContent=t; if(!s.dataset['indice'+(v+1)]) h.disabled=true;
        });
      }
      n.hidden=s._indice.hidden=!faux; if(!faux && ligne) ligne.remove();
    });
  });
})();

/* ---------- [data-en-plus] : les sujets qui s'ajoutent à la séance ----------
   Le compteur dit combien de ces étapes sont faites. Elles n'entrent pas dans les 100 %. */
(function(){
  var l=[].slice.call(document.querySelectorAll('[data-en-plus]')); if(!l.length) return;
  function compte(){
    l.forEach(function(z){
      var n=0, f=0, s=z.nextElementSibling;
      for(;s;s=s.nextElementSibling) if(s.classList.contains('step')){ n++; if(s.classList.contains('is-done')) f++; }
      var c=z.querySelector('[data-ep-n]'), t=f+' sur '+n; if(c && c.textContent!==t) c.textContent=t; z.classList.toggle('tout',n>0 && f===n);
    });
  }
  ['etape-validee','etat-recharge','seance-recommencee'].forEach(function(v){ document.addEventListener(v,function(){ setTimeout(compte,50); }); });
  compte(); setTimeout(compte,1500); setTimeout(compte,4000);
})();

/* ---------- Glossaire du chapitre, data-glossaire-es="commun" ----------
   Les chapitres plus anciens portent ce même script dans leur page (attribut sans valeur).
   Source unique : #dico-source. Chaque entrée déclare l'étape qui la
   définit ; l'entrée s'ouvre quand cette étape est validée. On n'appelle
   rien dans le moteur : on écoute « etape-validee ». */
(function(){
  var hote = document.querySelector('[data-glossaire-es="commun"]');
  var srcEl = document.getElementById('dico-source');
  if(!hote || !srcEl) return;
  var entrees = [];
  try { entrees = JSON.parse(srcEl.textContent); } catch(e){ return; }
  entrees = entrees.filter(function(e){ return e.etape; });

  /* les infobulles tirent leur définition d'ici : elle n'est écrite qu'une fois */
  var parMot = {};
  entrees.forEach(function(e){ parMot[e.mot.toLowerCase()] = e; });
  document.querySelectorAll('button.plustard.def[data-glossaire]').forEach(function(b){
    var e = parMot[(b.dataset.glossaire||'').toLowerCase()];
    var bulle = b.querySelector('.bulle');
    if(!e || !bulle) return;
    if(!bulle.textContent.trim()) bulle.textContent = e.def;
  });

  function numeroDe(step){
    if(step.dataset.num) return step.dataset.num;
    var k = step.querySelector('.step-kicker');
    var m = k && k.textContent.match(/(\d+\.\d+)/);
    return m ? m[1] : null;
  }
  var ouvertes = {};
  function rendre(neuf){
    var liste = hote.querySelector('[data-gloss-liste]');
    var n = 0;
    liste.innerHTML = entrees.map(function(e){
      var ouvert = !!ouvertes[e.etape];
      if(ouvert) n++;
      return '<div class="gl' + (ouvert ? '' : ' ferme') + (neuf === e.etape ? ' neuf' : '') + '">' +
             '<span class="gm">' + e.mot + (e.hp ? '<span class="g-hp">hors programme</span>' : '') + '</span><span class="gd">' +
             (ouvert ? e.def : 'à découvrir — étape ' + e.etape) + '</span></div>';
    }).join('');
    hote.querySelector('[data-gloss-compte]').textContent = n + ' mot' + (n > 1 ? 's' : '') +
      ' sur ' + entrees.length;
  }
  function relever(neuf){
    ouvertes = {};
    document.querySelectorAll('.step').forEach(function(s){
      if(!s.classList.contains('is-done')) return;
      var num = numeroDe(s); if(num) ouvertes[num] = true;
    });
    rendre(neuf);
  }
  document.addEventListener('etape-validee', function(ev){
    var s = ev.target && ev.target.closest ? ev.target.closest('.step') : null;
    if(!s){ relever(null); return; }
    var num = numeroDe(s);
    if(num) ouvertes[num] = true;
    rendre(num);
  });
  document.addEventListener('seance-recommencee', function(){ relever(null); });
  relever(null);
})();
