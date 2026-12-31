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
