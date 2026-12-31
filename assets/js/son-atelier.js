/* ============================================================
   son-atelier.js — les simulations sonores d'ES 1re, « Son et musique »
   ------------------------------------------------------------
   Créé le 30/12/2026. Cinq ateliers et un bouton d'écoute, sans
   bibliothèque ni appel réseau : les sons sont calculés sur l'appareil
   (Web Audio), rien n'est enregistré, rien ne part chez un tiers.

   Balisage :
     <button data-ecoute='{"f":440,"a":[1]}'>▶ Son A</button>
     <div data-atelier="harmoniques"></div>   signal, spectre, écoute
       data-version="neutre" : curseurs nommés par leur fréquence, sans
       parler de fondamentale ni de rang (avant que le cours les définisse)
     <div data-atelier="corde"></div>         longueur, tension, grosseur
     <div data-atelier="clavier"></div>       deux notes et leur rapport
     <div data-atelier="decibels"></div>      intensité et niveau
     <div data-atelier="melde"></div>         la corde de Melde, aux mesures de la salle

   · Ces ateliers ne notent rien et ne valident rien : ce sont les
     questions posées juste après qui comptent pour l'étape.
   · Le contexte audio ne naît qu'au premier clic (règle des navigateurs)
     et tout son s'arrête quand l'onglet passe derrière.
   · Le contenu de <div data-atelier> sert de repli sans JavaScript :
     il est remplacé au chargement.
   ============================================================ */
(function(){
  'use strict';
  var NB='\u00a0', NS='http://www.w3.org/2000/svg';
  var CALME=window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- petits outils ---------- */
  function el(t,c,h){ var e=document.createElement(t); if(c) e.className=c; if(h!=null) e.innerHTML=h; return e; }
  function sv(t,a,x){ var e=document.createElementNS(NS,t); for(var k in a) e.setAttribute(k,a[k]); if(x!=null) e.textContent=x; return e; }
  function nb(x,d){ return Number(x).toLocaleString('fr-FR',{minimumFractionDigits:d||0,maximumFractionDigits:d||0}).replace(/[\u202f ]/g,NB); }
  function frac(a,b){ return '<span class="frac"><span>'+a+'</span><span>'+b+'</span></span>'; }
  function reglage(nom,min,max,pas,val,dit){
    var l=el('label','at-r'), h=el('span','at-rv','<span>'+nom+'</span>'), o=el('output',''), i=el('input');
    i.type='range'; i.min=min; i.max=max; i.step=pas; i.value=val; i.setAttribute('aria-label',nom.replace(/<[^>]*>/g,''));
    h.appendChild(o); l.appendChild(h); l.appendChild(i);
    l.val=function(){ return +i.value; };
    l.pose=function(v){ i.value=v; maj(); };
    function maj(){ var t=dit(+i.value); o.textContent=t; i.setAttribute('aria-valuetext',t); }
    l.entree=i; i.addEventListener('input',maj); maj();
    return l;
  }
  function bouton(t,fn,c){ var b=el('button',c||'btn ghost',t); b.type='button'; b.addEventListener('click',fn); return b; }

  /* ---------- le son ---------- */
  var ctx=null, joues=[];
  function tais(){
    joues.forEach(function(j){ try{ j.g.gain.cancelScheduledValues(ctx.currentTime); j.g.gain.setTargetAtTime(0,ctx.currentTime,.015); j.o.stop(ctx.currentTime+.1); }catch(e){} });
    joues=[]; eteint();
  }
  /* Le témoin d'écoute (30/12/2026, Loïc) : ce qui joue se voit. La classe
     « en-lecture » va sur le bouton, et sur sa « .piste » s'il en a une. */
  var temoins=[], finT=0;
  function eteint(){ clearTimeout(finT); temoins.forEach(function(e){ e.classList.remove('en-lecture'); }); temoins=[]; }
  function montre(b,d){
    eteint(); d=d||1.6; var p=b.closest('.piste'); temoins=p?[b,p]:[b];
    temoins.forEach(function(e){ e.style.setProperty('--duree',d+'s'); void e.offsetWidth; e.classList.add('en-lecture'); });
    finT=setTimeout(eteint,d*1000);
  }
  /* f : fréquence · a : amplitudes de la fondamentale et des harmoniques ·
     pince : le son s'éteint tout seul, comme une corde pincée */
  function joue(f,a,o){
    o=o||{};
    var AC=window.AudioContext||window.webkitAudioContext; if(!AC) return false;
    if(!ctx) ctx=new AC();
    if(ctx.state==='suspended') ctx.resume();
    if(!o.ensemble) tais();
    if(!a.some(function(x){ return x>0; })) return false;
    var im=new Float32Array(a.length+1), re=new Float32Array(a.length+1), k;
    for(k=0;k<a.length;k++) im[k+1]=a[k];
    var osc=ctx.createOscillator(), g=ctx.createGain(), t=ctx.currentTime+.02, d=o.duree||1.6, v=(o.volume==null?.16:o.volume);
    osc.setPeriodicWave(ctx.createPeriodicWave(re,im)); osc.frequency.value=f;
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.02);
    if(o.pince) g.gain.exponentialRampToValueAtTime(.0008,t+d);
    else { g.gain.setValueAtTime(v,t+d-.06); g.gain.linearRampToValueAtTime(0,t+d); }
    osc.connect(g); g.connect(ctx.destination); osc.start(t); osc.stop(t+d+.05);
    joues.push({o:osc,g:g}); return true;
  }
  document.addEventListener('visibilitychange',function(){ if(document.hidden && ctx) tais(); });

  /* Écoute déléguée : les figures recopiées dans la fenêtre d'écriture gardent leurs boutons. */
  document.addEventListener('click',function(ev){
    var b=ev.target.closest && ev.target.closest('[data-ecoute]'), d; if(!b) return;
    try{ d=JSON.parse(b.getAttribute('data-ecoute')); }catch(e){ return; }
    if(joue(d.f,d.a,d)) montre(b,d.duree);
  });

  var AT={};

  /* ============================================================
     harmoniques — un son se fabrique, le signal et le spectre suivent
     ============================================================ */
  AT.harmoniques=function(h){
    var neutre=h.getAttribute('data-version')==='neutre';
    var RECETTES=neutre ? { 'Une sinusoïde':[1,0,0,0,0,0], 'Deux sinusoïdes':[1,.6,0,0,0,0], 'Les six':[.85,.55,1,.45,.6,.35] }
      : { 'Diapason':[1,0,0,0,0,0], 'Flûte':[1,.35,.12,.05,0,0], 'Violon':[.85,.55,1,.45,.6,.35] };
    var f0=reglage('Fréquence de la fondamentale',100,600,10,200,function(v){ return v+NB+'Hz'; });
    var haut=el('div','at-haut'); haut.appendChild(f0); if(!neutre) h.appendChild(haut);
    var duo=el('div','at-duo'), g1=el('div','at-g'), g2=el('div','at-g');
    g1.appendChild(el('div','at-t','Le signal')); g2.appendChild(el('div','at-t','Le spectre en fréquence'));
    var W=460,H=204,x0=16,x1=W-10,y0=H/2,yb=H-36, s1=sv('svg',{viewBox:'0 0 '+W+' '+H,'class':'son',role:'img'}), s2=sv('svg',{viewBox:'0 0 '+W+' '+H,'class':'son',role:'img'});
    g1.appendChild(s1); g2.appendChild(s2); duo.appendChild(g1); duo.appendChild(g2); h.appendChild(duo);
    var dit=el('p','at-dit'); dit.setAttribute('role','status'); h.appendChild(dit);
    var tr=el('div','at-tranches'), cur=[];
    (neutre?[200,400,600,800,1000,1200].map(function(v){ return nb(v)+NB+'Hz'; }):['fondamentale','rang 2','rang 3','rang 4','rang 5','rang 6']).forEach(function(n,k){
      var c=reglage(n,0,100,5,k?0:100,function(v){ return v+NB+'%'; }); cur.push(c); tr.appendChild(c); c.entree.addEventListener('input',peint);
    });
    h.appendChild(tr);
    var b=el('div','at-barre'), ec=bouton('▶ Écouter',function(){ if(joue(f0.val(),amps())) montre(ec); },'btn at-ec');
    b.appendChild(ec); b.appendChild(bouton('⏹ Couper le son',tais));
    Object.keys(RECETTES).forEach(function(n){ b.appendChild(bouton(n,function(){ RECETTES[n].forEach(function(v,k){ cur[k].pose(Math.round(v*20)*5); }); peint(); if(joue(f0.val(),amps())) montre(this); },'btn ghost at-rec')); });
    h.appendChild(b);
    h.appendChild(el('p','at-note','Baisse le son de l’appareil avant d’écouter, ou mets un casque. '+(neutre?'Chaque curseur règle l’amplitude d’une sinusoïde.':'Les recettes « flûte » et « violon » sont simplifiées.')));
    f0.entree.addEventListener('input',peint);
    function amps(){ return cur.map(function(c){ return c.val()/100; }); }
    function peint(){
      var a=amps(), f=f0.val(), N=600, T=20, i, ys=[], M=0;                       /* 20 ms à l'écran */
      for(i=0;i<=N;i++){ var y=0; a.forEach(function(v,k){ y+=v*Math.sin(2*Math.PI*f*(k+1)*T*i/N/1000); }); ys.push(y); M=Math.max(M,Math.abs(y)); }
      s1.textContent=''; s2.textContent='';
      for(i=0;i<=T;i+=5){ var x=x0+(x1-x0)*i/T; s1.appendChild(sv('path',{'class':'gx',d:'M'+x+' 8V'+(H-26)})); s1.appendChild(sv('text',{'class':'tk',x:i===T?x1:Math.max(x,x0+4),y:H-10,'text-anchor':i===T?'end':'middle'},i===T?T+NB+'ms':i)); }
      s1.appendChild(sv('path',{'class':'ax',d:'M'+x0+' '+y0+'H'+x1}));
      s1.appendChild(sv('path',{'class':'sg',d:'M'+ys.map(function(v,k){ return (x0+(x1-x0)*k/N).toFixed(1)+' '+(y0-(M?v/M:0)*(H/2-34)).toFixed(1); }).join(' L')}));
      var F=neutre?1300:3600, pas=neutre?200:500; function X(v){ return x0+(x1-x0)*v/F; }
      /* une graduation marquée tous les 100 Hz, un nombre tous les « pas » */
      for(i=0;i<=F;i+=100){
        s2.appendChild(sv('path',{'class':i%pas?'g1':'gx',d:'M'+X(i)+' 16V'+yb})); s2.appendChild(sv('path',{'class':'gc',d:'M'+X(i)+' '+yb+'v'+(i%pas?5:7)}));
        if(i%pas===0) s2.appendChild(sv('text',{'class':'tk',x:X(i)+(i?0:4),y:yb+18,'text-anchor':'middle'},nb(i)));
      }
      s2.appendChild(sv('text',{'class':'ti',x:2,y:10},'amplitude'));
      s2.appendChild(sv('path',{'class':'ax',d:'M'+x0+' '+yb+'H'+x1}));
      a.forEach(function(v,k){ if(v>0) s2.appendChild(sv('path',{'class':k||neutre?'fn':'f1',d:'M'+X(f*(k+1))+' '+yb+'V'+(yb-v*(yb-24))})); });
      s2.appendChild(sv('text',{'class':'ti',x:x1,y:H-3,'text-anchor':'end'},'fréquence (Hz)'));
      var pres=a.map(function(v,k){ return v>0?k+1:0; }).filter(Boolean), t;
      if(!pres.length) t='Aucun pic : c’est le silence.';
      else if(pres.length===1 && pres[0]===1) t='<b>Un seul pic</b>, à '+nb(f)+NB+'Hz : le signal est une sinusoïde.';
      else if(pres.length===1) t='<b>Un seul pic</b>, à '+nb(f*pres[0])+NB+'Hz : le signal est encore une sinusoïde.';
      else t='<b>'+pres.length+' pics</b>, à '+pres.map(function(n){ return nb(f*n); }).join(', ')+NB+'Hz.';
      if(dit.innerHTML!==t) dit.innerHTML=t;
      s1.setAttribute('aria-label','Signal périodique, de période '+nb(1000/f,1)+' millisecondes'); s2.setAttribute('aria-label',dit.textContent);
    }
    peint();
  };

  /* ============================================================
     corde — trois réglages, un son
     ============================================================ */
  AT.corde=function(h){
    var MU=[{t:'fine',m:4e-4,e:2},{t:'moyenne',m:1.2e-3,e:4},{t:'épaisse',m:4e-3,e:7}];
    var L=reglage('Longueur qui vibre',20,65,1,65,function(v){ return v+NB+'cm'; }),
        T=reglage('Tension',30,120,5,70,function(v){ return v+NB+'N'; }),
        G=reglage('Épaisseur',0,2,1,1,function(v){ return MU[v].t; });
    var W=640,H=150, s=sv('svg',{viewBox:'0 0 '+W+' '+H,'class':'son',role:'img','aria-label':'Une corde tendue entre deux points, qui vibre quand on la pince'}), cadre=el('div','at-clav'); cadre.appendChild(s); h.appendChild(cadre);
    s.appendChild(sv('rect',{x:18,y:40,width:12,height:80,rx:3,'class':'bois'})); s.appendChild(sv('rect',{x:W-30,y:40,width:12,height:80,rx:3,'class':'bois'}));
    var inerte=sv('path',{'class':'inerte',fill:'none'}), fus=sv('path',{'class':'fuseau'}), corde=sv('path',{'class':'corde',fill:'none'}), doigt=sv('path',{'class':'doigt'}), lg=sv('text',{'class':'ti','text-anchor':'middle',y:142});
    [inerte,fus,corde,doigt,lg].forEach(function(e){ s.appendChild(e); });
    var r=el('div','at-regl'); [L,T,G].forEach(function(x){ r.appendChild(x); x.entree.addEventListener('input',peint); x.entree.addEventListener('change',pince); }); h.appendChild(r);
    var b=el('div','at-barre'); b.appendChild(bouton('🎸 Pincer la corde',pince,'btn')); b.appendChild(bouton('↺ Corde de départ',function(){ L.pose(65); T.pose(70); G.pose(1); peint(); pince(); })); h.appendChild(b);
    var dit=el('p','at-dit'); dit.setAttribute('role','status'); h.appendChild(dit);
    function f(l,t,g){ return Math.sqrt(t/MU[g].m)/(2*l/100); }
    var F0=f(65,70,1), anim=null;
    function peint(){
      var a=30, b=30+(W-60)*L.val()/65, m=(a+b)/2;
      corde.setAttribute('d','M'+a+' 80H'+b); corde.setAttribute('stroke-width',MU[G.val()].e);
      inerte.setAttribute('d',b<W-31?'M'+b+' 80H'+(W-30):'M0 0'); inerte.setAttribute('stroke-width',MU[G.val()].e);
      fus.setAttribute('d','M'+a+' 80Q'+m+' 40 '+b+' 80Q'+m+' 120 '+a+' 80Z');
      doigt.setAttribute('d',b<W-31?'M'+(b-9)+' 52h18v20a9 9 0 0 1-18 0z':'M0 0');
      lg.setAttribute('x',m); lg.textContent='partie qui vibre : '+L.val()+NB+'cm';
      var v=f(L.val(),T.val(),G.val()), c=v>F0*1.01?'<b>plus aigu</b> que la corde de départ':v<F0*.99?'<b>plus grave</b> que la corde de départ':'<b>même note</b> que la corde de départ';
      dit.innerHTML='Fréquence fondamentale : <b>'+nb(v)+NB+'Hz</b>, '+c+'.';
    }
    function pince(){
      joue(f(L.val(),T.val(),G.val()),[1,.6,.4,.3,.18,.12,.08],{pince:1,duree:2.2,volume:.24});
      if(CALME) return; var t0=performance.now(); cancelAnimationFrame(anim);
      (function pas(t){ var k=Math.max(0,1-(t-t0)/1600); fus.style.opacity=k; fus.style.transform='scaleY('+(k*Math.cos((t-t0)/28)).toFixed(3)+')'; if(k>0) anim=requestAnimationFrame(pas); })(t0);
    }
    fus.style.transformOrigin='0 80px'; if(!CALME) fus.style.opacity=0; else fus.style.opacity=.6;
    peint();
  };

  /* ============================================================
     clavier — deux notes, leur intervalle
     ============================================================ */
  AT.clavier=function(h){
    var N=['do','do♯','ré','mi♭','mi','fa','fa♯','sol','la♭','la','si♭','si'], NOIR=[1,3,6,8,10];
    var W=780,H=190,lb=W/15, s=sv('svg',{viewBox:'0 0 '+W+' '+H,'class':'clavier',role:'group','aria-label':'Clavier de deux octaves, du do 3 au do 5'}), touches=[], i, b=0, noires=[];
    for(i=0;i<25;i++){
      var n=i%12, oct=3+Math.floor(i/12), noir=NOIR.indexOf(n)>=0, F=440*Math.pow(2,(i-9)/12);
      var g=sv('g',{'class':'tc'+(noir?' noire':''),tabindex:'0',role:'button','aria-label':N[n]+' '+oct+', '+nb(F)+' hertz'});
      if(noir) g.appendChild(sv('rect',{x:(b*lb-lb*.3).toFixed(1),y:0,width:(lb*.6).toFixed(1),height:112,rx:3}));
      else { g.appendChild(sv('rect',{x:(b*lb+1).toFixed(1),y:0,width:(lb-2).toFixed(1),height:H-2,rx:4})); g.appendChild(sv('text',{x:(b*lb+lb/2).toFixed(1),y:H-14,'text-anchor':'middle'},N[n]+oct)); b++; }
      (function(k,fq,nom){ function va(){ touche(k,fq,nom); } g.addEventListener('click',va); g.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); va(); } }); })(i,F,N[n]+NB+oct);
      touches.push(g); if(noir) noires.push(g); else s.appendChild(g);
    }
    noires.forEach(function(g){ s.appendChild(g); });
    var cadre=el('div','at-clav'); cadre.appendChild(s); h.appendChild(cadre);
    var dit=el('div','at-dit'); dit.setAttribute('role','status'); h.appendChild(dit);
    var barre=el('div','at-barre'); barre.appendChild(bouton('▶ Réécouter les deux notes ensemble',function(){ if(deux.length===2){ joue(deux[0].f,VOIX,{pince:1,duree:2.4}); joue(deux[1].f,VOIX,{pince:1,duree:2.4,ensemble:1}); } })); barre.appendChild(bouton('↺ Deux autres notes',function(){ deux=[]; peint(); })); h.appendChild(barre);
    var VOIX=[1,.5,.28,.16,.08], deux=[];
    function touche(k,f,nom){ if(deux.length===2) deux=[]; deux.push({k:k,f:f,n:nom}); joue(f,VOIX,{pince:1,duree:1.6,volume:.2}); peint(); }
    function peint(){
      touches.forEach(function(g,k){ g.classList.toggle('pris',deux.some(function(d){ return d.k===k; })); });
      if(!deux.length){ dit.innerHTML='Touche une première note, puis une seconde.'; return; }
      if(deux.length===1){ dit.innerHTML='Note 1 : <b>'+deux[0].n+'</b>, '+nb(deux[0].f)+NB+'Hz. Touche une seconde note.'; return; }
      var a=deux[0], b=deux[1], g=a.f>b.f?a:b, p=a.f>b.f?b:a, r=g.f/p.f, fin=Math.abs(r-2)<.001?' : une <b>octave</b>.':Math.abs(r-4)<.001?' : deux octaves.':Math.abs(r-1)<.001?' : c’est la même note.':'.';
      dit.innerHTML='<b>'+a.n+'</b>, '+nb(a.f)+NB+'Hz, puis <b>'+b.n+'</b>, '+nb(b.f)+NB+'Hz.<br>Intervalle : '+frac(nb(g.f),nb(p.f))+' = <b>'+nb(r,2)+'</b>'+fin;
    }
    peint();
  };

  /* ============================================================
     decibels — l'échelle à deux graduations
     ============================================================ */
  function puiss(x){ var e=Math.floor(Math.log10(x)+1e-9), m=x/Math.pow(10,e); if(m>9.95){ m=1; e++; } return {m:m,e:e}; }
  function haut(e){ return String(e).replace('-','⁻').replace(/\d/g,function(c){ return '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]; }); }
  AT.decibels=function(h){
    var REP=[[40,'bibliothèque'],[60,'conversation'],[80,'cantine bruyante'],[100,'concert'],[120,'seuil de douleur']];
    var W=680,H=190,x0=30,x1=W-30, s=sv('svg',{viewBox:'0 0 '+W+' '+H,'class':'son db',role:'img','aria-label':'Deux graduations pour le même son : en haut le niveau en décibels, en bas l’intensité en watts par mètre carré'}); 
    function X(L){ return x0+(x1-x0)*L/120; }
    s.appendChild(sv('text',{'class':'ti',x:x0-14,y:52},'niveau L (dB)')); s.appendChild(sv('text',{'class':'ti',x:x0-14,y:158},'intensité I (W·m⁻²)'));
    s.appendChild(sv('rect',{x:X(0),y:84,width:X(120)-X(0),height:26,'class':'regle'}));
    for(var L=0;L<=120;L+=10){
      s.appendChild(sv('path',{'class':'ax',d:'M'+X(L)+' 76V118'}));
      s.appendChild(sv('text',{'class':'tk',x:X(L),y:71,'text-anchor':'middle'},L));
      s.appendChild(sv('text',{'class':'tk',x:X(L),y:133,'text-anchor':'middle'},L===120?'1':'10'+haut(L/10-12)));
    }
    REP.forEach(function(r,i){ s.appendChild(sv('path',{'class':'gx',d:'M'+X(r[0])+' '+(i%2?18:32)+'V60'})); s.appendChild(sv('text',{'class':'rep',x:X(r[0]),y:i%2?14:28,'text-anchor':r[0]>110?'end':'middle'},r[1])); });
    var c=sv('g',{'class':'curseur'}); c.appendChild(sv('path',{d:'M0 80V114'})); c.appendChild(sv('circle',{cx:0,cy:97,r:11})); s.appendChild(c);
    var cadre=el('div','at-clav'); cadre.appendChild(s); h.appendChild(cadre);
    var n=1, base=60, R=reglage('Déplace le curseur',0,120,1,60,function(v){ return v+NB+'dB'; }); h.appendChild(R);
    var dit=el('div','at-dit'); dit.setAttribute('role','status'); h.appendChild(dit);
    var b=el('div','at-barre'); b.appendChild(el('span','at-lb','Multiplier l’intensité :'));
    [['× 2',2],['× 10',10],['× 100',100],['revenir à 60 dB',0]].forEach(function(q){ b.appendChild(bouton(q[0],function(){
      if(!q[1]){ I=1e-6; av=null; } else { var J=I*q[1]; if(J>1.0001){ dit.innerHTML='L’échelle s’arrête à 120'+NB+'dB, le seuil de douleur. Touche «'+NB+'revenir à 60'+NB+'dB'+NB+'».'; return; } av={I:I,k:q[1]}; I=J; } peint(); })); });
    h.appendChild(b);
    var I=1e-6, av=null;
    R.entree.addEventListener('input',function(){ I=Math.pow(10,R.val()/10-12); av=null; peint(1); });
    function ec(x){ var q=puiss(x); return (Math.abs(q.m-1)<.02?'':nb(q.m,1)+' × ')+(q.e?'10'+haut(q.e):Math.abs(q.m-1)<.02?'1':'1'); }
    function peint(garde){
      var L=10*Math.log10(I/1e-12); c.setAttribute('transform','translate('+X(L).toFixed(1)+' 0)');
      if(!garde) R.pose(Math.round(L));
      dit.innerHTML='Niveau : <b>'+nb(L)+NB+'dB</b>. Intensité : <b>'+ec(I)+NB+'W·m⁻²</b>.'+(av?'<br>Intensité multipliée par '+av.k+' : le niveau est passé de '+nb(10*Math.log10(av.I/1e-12))+' à '+nb(L)+NB+'dB.':'');
    }
    peint();
  };

  /* ============================================================
     melde — la corde de Melde à l'écran
     C'est la corde de la paillasse : mêmes masses, mêmes longueurs (l'élève
     peut y retrouver ses mesures). Les constantes f et mu règlent la célérité
     pour que les longueurs soient celles de la salle. 🔴 Dépôt public et TP
     noté : aucune mesure de la salle n'est écrite ici.
     La corde suit l'équation d'une corde amortie, entraînée par la pointe de
     l'aiguille et coincée dans la fente de la plaque : c'est la plaque qui se
     déplace, la poulie et la masse restent en place. Le message dit si la vibration est nette, jamais combien de
     fuseaux : les compter est le travail de l'élève.
     ============================================================ */
  AT.melde=function(h){
    /* REEL : un calage par masse */
    var M=[2,5,10,20,50,100,200], REEL=[1.118,.943,1.125,1.090,1.0434,.9882,.9783], f=100, mu=9.81/(480*480), Y=132, xa=116, W=900, K=1, u, xp, P='url(#mla-';
    var m=reglage('Masse suspendue',0,6,1,3,function(v){ return M[v]+NB+'g'; }), L=reglage('Longueur L de la corde',3,120,.5,30,function(v){ return nb(v,1)+NB+'cm'; });

    /* ---- le décor : mêmes objets que le schéma du montage ---- */
    function deg(id,c,v){ return '<linearGradient id="mla-'+id+'"'+(v?' x2="0" y2="1"':'')+'>'+c.split(' ').map(function(x){ x=x.split('@'); return '<stop offset="'+x[1]+'" stop-color="'+x[0]+'"/>'; }).join('')+'</linearGradient>'; }
    var acier='#79849a@0 #fbfcfe@.28 #b9c1ce@.5 #5a6478@1', laiton='#8d6a25@0 #c9a24b@.12 #fbeab4@.3 #d8b35a@.46 #94702a@.8 #b48f42@1';
    var DEFS='<defs>'+deg('av',acier)+deg('ah',acier,1)+deg('la',laiton)+deg('cu','#6e3413@0 #f0b088@.25 #cf7b46@.42 #7f3f1a@.8 #a05a2e@1')
      +deg('no','#1b2130@0 #77829a@.25 #3b455a@.5 #171d2b@1')+deg('nv','#6d7890@0 #333d52@.35 #171d2b@1',1)+deg('lv','#efd58c@0 #a87f30@1',1)+deg('al','#eef1f6@0 #c3cbd8@.5 #8f9bb0@1')+deg('pt','#d3e9ff@0 #6fb0f0@.5 #b4d8fb@1',1)
      +deg('re','#f6e6bd@0 #dfc487@1',1)+deg('pl','#2b3350@0 #46506f@1',1)+deg('ch','#39425f@0 #1c2340@.12 #141a33@1',1)
      +'<radialGradient id="mla-mu" cx=".5" cy=".25" r=".8"><stop offset="0" stop-color="#1e2a5c"/><stop offset=".6" stop-color="#121b41"/><stop offset="1" stop-color="#0b1130"/></radialGradient>'
      +'<radialGradient id="mla-po" cx=".34" cy=".26" r=".9"><stop offset="0" stop-color="#a3afc6"/><stop offset=".45" stop-color="#59657f"/><stop offset="1" stop-color="#252e42"/></radialGradient></defs>';
    /* une potence : socle de a à b, tige d'axe 0 dont le haut est en h, paillasse en g ; et sa noix */
    function pote(a,b,h,g){
      return '<path d="M'+(a+4)+' '+g+'H'+(b+6)+'l16 8H'+(a+20)+'z" fill="#070b1f" opacity=".5"/><path d="M'+a+' '+g+'l6 -9H'+(b-4)+'l4 9z" fill="#6b7892"/><path d="M'+a+' '+g+'H'+b+'v7.5H'+a+'z" fill="#333e55"/><path d="M'+a+' '+(g+.5)+'H'+b+'" stroke="#b7c1d3"/>'
        +'<ellipse cy="'+(g-4.5)+'" rx="9" ry="3" fill="#1b2233"/><path d="M-4 '+h+'H4V'+(g-4.5)+'q-4 2 -8 0z" fill="'+P+'av)"/><ellipse cy="'+h+'" rx="4" ry="1.5" fill="#fff"/>';
    }
    function noix(y,vis){
      return '<g transform="translate(0 '+y+')">'+(vis?'<path d="M12 -3.5h13v7h-13z" fill="'+P+'ah)"/><path d="M25 -10.5q4 -3 7 0v21q-3 3 -7 0z" fill="'+P+'nv)"/>':'')
        +'<path d="M-13 -12.5h26v25h-26z" fill="'+P+'nv)"/><path d="M-12.5 12.5V-12H13" fill="none" stroke="#9aa6bd" stroke-width=".9"/><circle r="4" fill="#aab4c6"/><path d="M-2.5 2l5 -4" stroke="#343c4e" stroke-width="1.3"/></g>';
    }
    /* le mécanisme, autour de la pointe de l'aiguille (0, 0) : la potence, la console, la bobine et son noyau, le bloc qui serre l'aiguille */
    function vibreur(){
      var i, sp=''; for(i=0;i<10;i++) sp+='M-15.5 '+(23.5+2.8*i).toFixed(1)+'a15.5 3.6 0 0 0 31 0';
      function fiche(x,c,f,o){ return '<g transform="translate('+x+' 70) scale(.58)"><circle r="12" fill="'+c+'" stroke="#fff" stroke-opacity=".45" stroke-width="1.4"/><circle r="7.5" fill="'+f+'"/><path d="M-5 -2q6 -4 12 0l1.5 25q-7 5 -14 0z" fill="'+c+'"/><path d="M-2 1l-1 21" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/><path d="M-2 24h9l-1.5 9h-5z" fill="'+f+'"/></g>'; }
      function cable(d,c,f){ return '<path d="'+d+'" stroke="#070b1f" stroke-width="5" opacity=".4" transform="translate(4 5)"/><path d="'+d+'" stroke="'+c+'" stroke-width="4.4"/><path d="'+d+'" stroke="'+f+'" stroke-width="1.2" transform="translate(-.6 -1)"/>'; }
      return '<g transform="translate('+xa+' '+Y+')"><g transform="translate(-96)">'+pote(-20,30,-34,102)+'<path d="M0 34.5H28v7H0z" fill="'+P+'ah)"/>'+noix(38)+'</g><path d="M-64 99H0L12 106H-48z" fill="#070b1f" opacity=".4"/>'
      +'<path d="M-70 62l5 -6H-11l5 6z" fill="#fff"/><path d="M-70 -8H-59V62H-6V78H-70z" fill="'+P+'al)"/><path d="M-59 9V56M-70 78H-6V62" fill="none" stroke="#6b7892" stroke-width=".9"/><path d="M-69.5 78V9M-59 62.5H-6" stroke="#fff"/>'
      +'<g transform="translate(-26)"><path d="M-20 51v5.5a20 4.6 0 0 0 40 0v-5.5z" fill="'+P+'no)"/><ellipse cy="51" rx="20" ry="4.6" fill="#3a4357"/><path d="M-15.5 20v31a15.5 3.6 0 0 0 31 0v-31z" fill="'+P+'cu)"/><path d="'+sp+'" fill="none" stroke="#571f06" stroke-opacity=".5" stroke-width=".9"/>'
      +'<path d="M-20 15v5a20 4.6 0 0 0 40 0v-5z" fill="'+P+'no)"/><ellipse cy="15" rx="20" ry="4.6" fill="#4d5871"/><path d="M-19.5 15.3a19.5 4.4 0 0 0 39 0" fill="none" stroke="#aab5ca" stroke-width=".9"/><path d="M-6.5 7v8a6.5 1.9 0 0 0 13 0v-8z" fill="'+P+'av)"/><ellipse cy="7" rx="6.5" ry="1.9" fill="#eef1f6" stroke="#5a6478" stroke-width=".5"/></g>'
      +'<path d="M-77 -2.5h5v5h-5z" fill="'+P+'ah)"/><path d="M-73 -9l4 -4h21l-4 4z" fill="#fbeebe"/><path d="M-52 -9l4 -4v18l-4 4z" fill="#6b4d14"/><path d="M-73 -9H-52V9H-73z" fill="'+P+'lv)"/><path d="M-72.5 9V-8.5H-52" fill="none" stroke="#fff3cc" stroke-width=".9"/><circle cx="-62.5" r="4" fill="#dfe4ec" stroke="#6b4d14" stroke-width=".7"/><path d="M-65 2l5 -4" stroke="#343c4e" stroke-width="1.3"/>'
      +'<g fill="none">'+cable('M-53.2 86C-53.2 112 -72 119 -122 118','#0a0e1c','#8d98ae')+cable('M-34.2 86C-34.2 122 -62 131 -122 130','#c62f1c','#ff9c8a')+'</g>'+fiche(-55,'#2b3344','#0d111b')+fiche(-36,'#c62f1c','#7c170b')+'</g>';
    }
    /* la plaque à fente et sa potence, autour du point (0, 0) où la corde est coincée ; VITRE : ce que la corde traverse ensuite */
    function plaque(){
      return '<g transform="translate(35)">'+pote(-21,16,-74,102)+'<path d="M-23 -53.5H0v7H-23z" fill="'+P+'ah)"/>'+noix(-50,1)+'</g><path d="M0 66V110" stroke="#fff" stroke-opacity=".45" stroke-dasharray="3 4"/><g transform="scale(.74)"><path d="M5 -62h8v31l-3 2h-5z" fill="#0b1020"/>'
      +'<path d="M-24 -68L24 -48V86L6.5 78.7L3 0q-3 -3.5 -6 0L-6.5 73.3L-24 66z" fill="#a9d2ff" fill-opacity=".24"/><path d="M7.6 63V48L24 -9V11zM7.6 40v-5L24 -22v5zM-24 44V24L4 -54l7 3z" fill="#fff" fill-opacity=".17"/><path d="M-6.5 73.3L-3 0q2 -3 4.5 -1.5L-1.5 75.4z" fill="'+P+'pt)" opacity=".7"/>'
      +'<path d="M-24 -68L24 -48h5L-19 -68z" fill="#e3f0fd" opacity=".85"/><path d="M24 -48h5V86h-5z" fill="'+P+'pt)" opacity=".85"/><path d="M-24 -68L24 -48V86L6.5 78.7L3 0q-3 -3.5 -6 0L-6.5 73.3L-24 66zM24 86h5V-48M-6.5 73.3l5 2.1" fill="none" stroke="#b9dcff" stroke-width="1.2" stroke-linejoin="round"/>'
      +'<path d="M-27 -45H-5v6H-27z" fill="'+P+'ah)"/><path d="M-24 -45l2 6M-20 -45l2 6M-16 -45l2 6" stroke="#4a566e"/><path d="M-35 -53q5 -3.5 9 0v22q-4 3.5 -9 0z" fill="'+P+'nv)"/><path d="M-14 -62h9v32h-6l-3 -3z" fill="'+P+'no)"/><path d="M-5 -48h4v12h-4z" fill="#c3cbd8"/>'
      +'<path d="M-14 -76l-5 -4H14l4 4z" fill="#8592ab"/><path d="M-14 -76H18V-60H-14z" fill="'+P+'nv)"/><path d="M-13.4 -60V-75.4H18" fill="none" stroke="#9aa6bd"/></g>';
    }
    var VITRE='<path d="M2.2 -1.5H17.8v3H2.2z" fill="#3a5190" opacity=".5"/><path d="M17.8 -1.5h3.7v3h-3.7z" fill="'+P+'pt)" opacity=".8"/>';
    /* la règle graduée : le zéro sous la pointe de l'aiguille */
    function regle(){
      var g='', c='', fin=u/K<3.2, fo=Math.max(14,11*K), e=[10,20,30].filter(function(x){ return x*u>2.15*fo; })[0]||60, i;
      for(i=0;i<=120;i++) if(!fin||i%5===0) g+='M'+(xa+i*u).toFixed(1)+' 245v'+(i%10===0?10:i%5===0?7.5:5);
      for(i=e;i<=120;i+=e) c+='<text x="'+(xa+i*u).toFixed(1)+'" y="269">'+i+'</text>';
      return '<path d="M'+(xa-15)+' 270H'+(xa+120*u+17)+'l4 6H'+(xa-9)+'z" fill="#070b1f" opacity=".55"/><path d="M'+(xa-13)+' 244H'+(xa+120*u+13)+'l3 27H'+(xa-16)+'z" fill="'+P+'re)"/><path d="M'+(xa-16)+' 271H'+(xa+120*u+16)+'v3H'+(xa-16)+'z" fill="#a9854b"/>'
        +'<path d="M'+(xa-13)+' 244.5H'+(xa+120*u+13)+'" stroke="#fffaf0"/><path d="'+g+'" stroke="#3b2f17" stroke-width="1" fill="none"/><g font-size="'+fo.toFixed(1)+'" font-weight="600" text-anchor="middle" fill="#3b2f17">'+c+'</g>';
    }
    /* la poulie et sa potence, autour de l'axe (0, 0) ; le fil descend en x = 18 */
    var POULIE=pote(-10,48,20,84)+noix(44.5,1)
      +'<circle r="23" fill="'+P+'po)"/><path d="M-15.7 15.7a22.2 22.2 0 0 1 31.4 -31.4" fill="none" stroke="#d5dcea" stroke-width="1.1"/><circle r="18" fill="none" stroke="#090d18" stroke-width="4"/>';
    var FLASQUE='<circle r="16" fill="'+P+'po)" stroke="#a9b4c8" stroke-width=".7"/><g fill="#141d42" stroke="#1b2130" stroke-width=".7">'+[30,90,150,210,270,330].map(function(a){ a*=Math.PI/180; return '<circle cx="'+(9.7*Math.cos(a)).toFixed(1)+'" cy="'+(9.7*Math.sin(a)).toFixed(1)+'" r="3.3"/>'; }).join('')+'</g><circle r="4.3" fill="'+P+'la)" stroke="#6b4d14" stroke-width=".6"/><path d="M-2.3 2l4.6 -4" stroke="#5f4310" stroke-width="1.2"/>';
    /* la masse marquée, suspendue en (0, 0) : le laiton grossit avec la valeur */
    function masse(i){
      var w=[13,17,21,27,35,43,53][i], b=Math.round(w*.8), e=.5+.05*i, t=Math.round(35*e)+3, x=-w/2, c='M0 35v-5c0 -5 8 -5 8 -11a8 8 0 0 0 -15.5 -2.5', o='M0 0c-5 5 -4 13 0 15c4 -2 5 -10 0 -15', r=Math.min(4,w*.12);
      return '<path d="M'+(x+7)+' '+(t+8)+'h'+w+'v'+b+'h-'+w+'z" fill="#070b1f" opacity=".32"/><g transform="scale('+e+')" fill="none" stroke-linecap="round"><path d="'+c+'" stroke="#7a5a1c" stroke-width="4.5"/><path d="'+c+'" stroke="#f0d48a" stroke-width="1.8"/><path d="'+o+'" stroke="#fdfcf8" stroke-width="2.2"/></g>'
        +'<path d="M'+(-w*.12)+' '+(t-5)+'h'+w*.24+'v6h-'+w*.24+'z" fill="'+P+'la)"/><path d="M'+x+' '+(t+r)+'q0 -'+r+' '+r+' -'+r+'h'+(w-2*r)+'q'+r+' 0 '+r+' '+r+'v'+(b-2*r)+'q0 '+r+' -'+r+' '+r+'h-'+(w-2*r)+'q-'+r+' 0 -'+r+' -'+r+'z" fill="'+P+'la)"/>'
        +'<path d="M'+(x+r)+' '+(t+.6)+'h'+(w-2*r)+'" stroke="#fff3cc" stroke-width="1.1"/><path d="M'+x+' '+(t+b*.16)+'h'+w+'M'+x+' '+(t+b*.84)+'h'+w+'" stroke="#6b4d14" stroke-opacity=".55"/>'
        +'<text y="'+(t+b+4+Math.max(15,12*K)*.78).toFixed(1)+'" font-size="'+Math.max(15,12*K).toFixed(1)+'" font-weight="600" text-anchor="middle" fill="#f6dfa4">'+M[i]+NB+'g</text>';
    }

    var s=sv('svg',{'class':'mel-scene',role:'img','font-family':'Inter,system-ui,sans-serif'}); h.appendChild(s);
    var pot, fil, halo, voile, bord, aig, bout, brin, vit, mas, rep;
    function decor(){
      u=(W-xa-118)/120; xp=xa+120*u+66;
      s.setAttribute('viewBox','0 34 '+W+' 338');
      s.innerHTML=(DEFS+'<path d="M0 34H'+W+'V220H0z" fill="'+P+'mu)"/><path d="M0 218H'+W+'V278H0z" fill="'+P+'pl)"/><path d="M0 218.5H'+W+'" stroke="#5a6688" stroke-opacity=".6"/><path d="M0 278H'+W+'V372H0z" fill="'+P+'ch)"/><path d="M0 278.7H'+W+'" stroke="#8391b8" stroke-width="1.4"/>'
        +regle()+'<g>'+plaque()+'</g>'+vibreur()+'<path d="M'+xa+' '+(Y+10)+'V243" stroke="#fff" stroke-opacity=".45" stroke-dasharray="3 4"/><g transform="translate('+xp+' '+(Y+18)+')">'+POULIE+'</g><path/><path/><path/><path/><g></g><path/><path/><path/><path/><circle r="2.8" fill="#fffdf4" stroke="#5d6880" stroke-width=".8"/><g>'+VITRE+'</g><g transform="translate('+xp+' '+(Y+18)+')">'+FLASQUE+'</g><g transform="translate('+(xp+18)+' 270)"></g><g></g>');
      var c=s.children, d=c.length; rep=c[d-1]; mas=c[d-2]; vit=c[d-4]; bout=c[d-5]; brin=[c[d-7],c[d-6]]; aig=c[d-8]; bord=c[d-9]; voile=c[d-10]; fil=c[d-11]; halo=[c[d-12],c[d-13],c[d-14]]; pot=c[d-18];
      function at(e,o){ for(var k in o) e.setAttribute(k,o[k]); }
      at(fil,{fill:'none',stroke:'#fffdf4','stroke-width':2.2}); at(bord,{fill:'none',stroke:'#f4f7ff','stroke-width':1.6,'stroke-opacity':.85});
      halo.forEach(function(e,i){ at(e,{fill:'none',stroke:'#8fa8f5','stroke-width':[5,9,14][i],'stroke-opacity':[.12,.06,.03][i],'stroke-linejoin':'round','stroke-linecap':'round'}); });
      at(aig,{fill:P+'ah)',stroke:'#5a6478','stroke-width':.6}); at(brin[0],{fill:'none',stroke:'#dfe7ff','stroke-width':7,'stroke-opacity':.16}); at(brin[1],{fill:'none',stroke:'#fffdf4','stroke-width':2.4,'stroke-linejoin':'round'});
      voile.innerHTML=BORDS.slice(1).map(function(c2,i){ var c1=BORDS[i], q=(Math.asin(c2)-Math.asin(c1))/(c2-c1); return '<path fill="#dfe7ff" fill-opacity="'+Math.min(.62,.16*q).toFixed(2)+'"/>'; }).join('');
    }

    /* ---- les réglages ---- */
    var r=el('div','at-regl mel-regl'), fin=el('div','mel-fin');
    function pousse(d){ L.pose(Math.max(3,Math.min(120,L.val()+d))); calc(); }
    var moins=bouton('−',function(){ pousse(-.5); },'btn ghost mel-pm'), plus=bouton('+',function(){ pousse(.5); },'btn ghost mel-pm');
    moins.setAttribute('aria-label','Raccourcir la corde de 0,5 centimètre'); plus.setAttribute('aria-label','Allonger la corde de 0,5 centimètre');
    fin.appendChild(moins); fin.appendChild(L); fin.appendChild(plus); r.appendChild(m); r.appendChild(fin); h.appendChild(r);
    var dit=el('p','at-dit'); dit.setAttribute('role','status'); h.appendChild(dit);

    /* ---- la vibration ---- */
    var BORDS=[0,.35,.6,.78,.9,.97,1], N=150, re=[], im=[], xs=[], A0=0, xb=0, anim=null, vu=false, dernier='', mi=-1;
    function calc(){
      var kg=M[m.val()]/1000, l=L.val(), L1=100*Math.sqrt(kg*9.81/mu)/(2*f)*REEL[m.val()], n=l/L1, phi=Math.PI*n;
      /* flou : la largeur du pic, en cm ; à cette distance de L1, l'amplitude est divisée par 1,4.
         Plus il y a de fuseaux, plus la corde s'amortit : le fuseau unique reste le plus ample. */
      var flou=.5+.004*L1, e1=Math.PI*flou/L1, e=e1*(1+.25*Math.max(0,1-1/n)), be=Math.log(e+Math.sqrt(e*e+1)), sin=Math.sin(phi);
      var A=Math.min(50,10+.085*L1*u), dr=sin*Math.cosh(be), di=-Math.cos(phi)*Math.sinh(be), dd=dr*dr+di*di, i;
      A0=A*e1; xb=xa+l*u;
      /* y(x) = A0 · sin((phi − i·be)(1 − x)) ÷ sin(phi − i·be) : l'aiguille bouge toujours autant, la corde répond ou non */
      for(i=0;i<=N;i++){ var z=1-i/N, nr=Math.sin(phi*z)*Math.cosh(be*z), ni=-Math.cos(phi*z)*Math.sinh(be*z); re[i]=A0*(nr*dr+ni*di)/dd; im[i]=A0*(ni*dr-nr*di)/dd; xs[i]=(xa+(xb-xa)*i/N).toFixed(1); }
      var env=re.map(function(a,j){ return Math.sqrt(a*a+im[j]*im[j]); });
      function trait(c,sens,suite){ var d='', j; for(j=0;j<=N;j+=2){ var k=sens>0?j:N-j; d+=(j||suite?'L':'M')+xs[k]+' '+(Y+c*env[k]).toFixed(1); } return d; }
      BORDS.slice(1).forEach(function(c2,j){ var c1=BORDS[j]; voile.children[j].setAttribute('d',trait(c2,1)+trait(c1,-1,1)+'Z'+trait(-c2,1)+trait(-c1,-1,1)+'Z'); });
      var tour=trait(1,1)+trait(-1,1); bord.setAttribute('d',tour); halo.forEach(function(e){ e.setAttribute('d',tour); });
      /* la plaque suit L ; au-delà, la corde est droite et immobile jusqu'à la poulie */
      [pot,vit].forEach(function(e){ e.setAttribute('transform','translate('+xb+' '+Y+')'); }); fil.setAttribute('d','M'+xb+' '+Y+'H'+xp+'a18 18 0 0 1 18 18V270');
      if(mi!==m.val()){ mi=m.val(); mas.innerHTML=masse(mi); }
      /* le repère sur la règle et son étiquette, à gauche tant que la place suffit */
      var t='L = '+nb(l,1)+NB+'cm', fo=Math.max(17,12*K), wt=t.length*fo*.54+18, ht=fo*1.5, g=xb-13-wt>=4, xt=g?xb-13-wt:xb+13, yt=286;
      rep.innerHTML='<path d="M'+(xb-5)+' 241h10v33h-10z" fill="#ff9b4a" fill-opacity=".42"/><path d="M'+xb+' 240V256M'+xb+' 273V'+(yt+8)+'H'+(g?xt+wt:xt)+'" fill="none" stroke="#b4500f" stroke-width="2.2"/>'
        +'<rect x="'+xt+'" y="'+yt+'" width="'+wt+'" height="'+ht+'" rx="5" fill="#b4500f"/><text x="'+(xt+wt/2)+'" y="'+(yt+ht*.69)+'" font-size="'+fo+'" font-weight="700" text-anchor="middle" fill="#fff">'+t+'</text>';
      moins.disabled=l<=3; plus.disabled=l>=120;
      dessine(0);
      var fort=e1/Math.sqrt(sin*sin+e*e)*(n<.5?sin:1), net=n>.5 && Math.abs(sin)<.75*e1;
      var d=net?'La corde vibre <b>fort</b> : les fuseaux sont bien nets. Compte-les.':fort>.2?'La corde commence à vibrer. Règle la longueur plus finement.':'La corde vibre à peine : change un peu la longueur.';
      if(d!==dernier){ dernier=d; dit.innerHTML=d; }
      s.setAttribute('aria-label','Corde de Melde, longueur '+nb(l,1)+' centimètres, masse '+M[mi]+' grammes. '+dit.textContent);
    }
    function dessine(t){
      var c=CALME?1:Math.cos(t/60), q=CALME?0:Math.sin(t/60), d='', i, y0=(Y+A0*c).toFixed(1);
      for(i=0;i<=N;i++) d+=(i?'L':'M')+xs[i]+' '+(Y+re[i]*c-im[i]*q).toFixed(1);
      brin[0].setAttribute('d',d); brin[1].setAttribute('d',d);
      aig.setAttribute('d','M'+(xa-50)+' '+(Y-2.6)+'H'+(xa-42)+'Q'+(xa-22)+' '+(Y-2.4)+' '+xa+' '+(y0-.6)+'v1.2Q'+(xa-22)+' '+(Y+2.4)+' '+(xa-42)+' '+(Y+2.6)+'H'+(xa-50)+'z');
      bout.setAttribute('cx',xa); bout.setAttribute('cy',y0);
    }
    function pas(t){ dessine(t); anim=requestAnimationFrame(pas); }
    /* sur un petit écran, la scène se resserre et les textes grossissent */
    function taille(){
      var c=s.clientWidth; if(!c) return;
      var w=Math.round(Math.max(460,Math.min(900,c*1.35))), k=w/c;
      if(w!==W||Math.abs(k-K)>.04){ W=w; K=k; mi=-1; decor(); calc(); }
    }
    [L,m].forEach(function(x){ x.entree.addEventListener('input',calc); });
    decor(); calc(); taille();
    if(window.ResizeObserver) new ResizeObserver(taille).observe(s); else window.addEventListener('resize',taille);
    if(!CALME && window.IntersectionObserver) new IntersectionObserver(function(e){ var v=e[0].isIntersecting; if(v&&!vu) anim=requestAnimationFrame(pas); if(!v&&vu) cancelAnimationFrame(anim); vu=v; }).observe(s);
  };

  Array.prototype.forEach.call(document.querySelectorAll('[data-atelier]'),function(h){
    var t=AT[h.getAttribute('data-atelier')]; if(!t) return;
    h.textContent=''; h.classList.add('at');
    try{ t(h); }catch(e){ console.error('son-atelier : '+h.getAttribute('data-atelier'),e); h.textContent='Cette simulation ne fonctionne pas sur ton appareil.'; }
  });
})();
