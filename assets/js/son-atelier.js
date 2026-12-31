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
     <div data-atelier="guitare"></div>       le manche, la tension, la corde choisie, et le carnet
     <div data-atelier="air"></div>           les molécules se poussent, l'énergie avance
     <div data-atelier="clavier"></div>       deux notes et leur rapport
     <div data-atelier="decibels"></div>      intensité et niveau, objets et santé (data-mini : l'échelle seule)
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
    var cadre=el('div','at-clav'); cadre.appendChild(s); h.appendChild(cadre); h.appendChild(el('p','at-note at-glisse','Fais glisser le clavier pour voir toutes les touches.'));
    var dit=el('div','at-dit'); dit.setAttribute('role','status'); h.appendChild(dit);
    var barre=el('div','at-barre'); barre.appendChild(bouton('▶ Réécouter les deux notes ensemble',function(){ if(deux.length===2){ joue(deux[0].f,VOIX,{pince:1,duree:2.4}); joue(deux[1].f,VOIX,{pince:1,duree:2.4,ensemble:1}); } })); barre.appendChild(bouton('↺ Deux autres notes',function(){ deux=[]; peint(); })); h.appendChild(barre);
    var VOIX=[1,.5,.28,.16,.08], deux=[];
    function touche(k,f,nom){ if(deux.length===2) deux=[]; deux.push({k:k,f:f,n:nom}); joue(f,VOIX,{pince:1,duree:1.6,volume:.2}); peint(); }
    function peint(){
      touches.forEach(function(g,k){ g.classList.toggle('pris',deux.some(function(d){ return d.k===k; })); });
      if(!deux.length){ dit.innerHTML='Touche une première note, puis une seconde.'; return; }
      if(deux.length===1){ dit.innerHTML='Note 1 : <b>'+deux[0].n+'</b>, '+nb(deux[0].f)+NB+'Hz. Touche une seconde note.'; return; }
      var a=deux[0], b=deux[1], g=a.f>b.f?a:b, p=a.f>b.f?b:a, r=g.f/p.f, fin=Math.abs(r-2)<.001?' : une <b>octave</b>.':Math.abs(r-4)<.001?' : deux octaves.':Math.abs(r-1)<.001?' : c’est la même note.':'.';
      dit.innerHTML='<b>'+a.n+'</b>, '+nb(a.f)+NB+'Hz, puis <b>'+b.n+'</b>, '+nb(b.f)+NB+'Hz.<br>Intervalle : '+frac(nb(g.f),nb(p.f))+(fin==='.'?' ≈ <b>':' = <b>')+nb(r,2)+'</b>'+fin;
    }
    peint();
  };

  /* ============================================================
     decibels — l'échelle à deux graduations
     ============================================================ */
  function puiss(x){ var e=Math.floor(Math.log10(x)+1e-9), m=x/Math.pow(10,e); if(m>9.95){ m=1; e++; } return {m:m,e:e}; }
  function haut(e){ return String(e).replace('-','⁻').replace(/\d/g,function(c){ return '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]; }); }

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

  /* ============================================================
     guitare — une corde de guitare, trois réglages, un carnet
     ------------------------------------------------------------
     Le doigt choisit la longueur qui vibre, la clé règle la tension, et l'on
     change d'épaisseur en changeant de corde. Le carnet compare le réglage à
     la corde de départ, un réglage à la fois.
     · Géométrie exacte le long des cordes : diapason de 65 cm, frettes à leur
       place. L'épaisseur des cordes est agrandie, du même facteur pour les six,
       et le manche est élargi pour que le doigt y tienne.
     · 🔴 Les élèves DEVINENT ici les relations : aucune phrase, aucun
       commentaire et aucun nom de variable ne donne la conclusion.
     · Le scénario vit sur deux calques : « fond » (la guitare, immobile) et
       « jeu » (la corde choisie, le doigt, les cotes). Seul le second bouge.
     ============================================================ */

  /* ---- le son : une corde pincée, calculée (Karplus et Strong) ----
     Une boucle à retard, un filtre qui mange les aigus, et un passe-tout dont
     le retard, une fraction d'échantillon, rend la note juste. */
  function guiTampon(fe,f,beta){
    var P=fe/f, w=2*Math.PI*f/fe, t1=Math.max(1.35,Math.min(3.8,3.4*Math.pow(110/f,.45))), D=Math.min(3,t1*.95), n=Math.round(fe*D), y=new Float32Array(n), i, k;
    /* t1 : durée au bout de laquelle le fondamental est 1 000 fois plus faible ; l'aigu s'éteint 4 fois plus vite */
    var fh=Math.max(3200,3*f), wh=2*Math.PI*fh/fe, g1=Math.pow(10,-3/(f*t1)), gh=Math.pow(10,-3/(f*t1*.25)), R=gh*gh/(g1*g1);
    var a=Math.pow(Math.sin(wh/2),2), b=Math.pow(Math.sin(w/2),2), q=Math.max(.0001,Math.min(1,(1-R)/(a-R*b))), s=(1-Math.sqrt(1-q))/2;
    var rho=g1/Math.sqrt(1-q*b), pd=Math.atan2(s*Math.sin(w),1-s+s*Math.cos(w))/w, N=Math.floor(P-pd-.3), d=P-pd-N, C=Math.sin(w*(1-d)/2)/Math.sin(w*(1+d)/2);
    /* la corde au moment où l'ongle la lâche, à 10 cm du chevalet */
    var L=new Float32Array(N), K=Math.min(90,Math.floor(9000/f)), am, g=7;
    for(k=1;k<=K;k++){ am=Math.sin(k*Math.PI*beta)/k*Math.exp(-k*f/3600); for(i=0;i<N;i++) L[i]+=am*Math.sin(w*k*i); }
    for(i=0;i<N;i++){ g=(g*16807)%2147483647; L[i]+=.05*(g/1073741824-1)*(1-i/N); }
    var x, xp=0, lp, ax=0, ay=0; k=0;
    for(i=0;i<n;i++){ x=L[k]; lp=rho*((1-s)*x+s*xp); xp=x; ay=C*lp+ax-C*ay; ax=lp; L[k]=ay; y[i]=x; if(++k===N) k=0; }
    /* la caisse : l'air de la rosace, puis deux résonances de la table */
    var z=new Float32Array(n), M=0;
    for(i=0;i<n;i++) z[i]=.75*y[i];
    [[103,6,.8],[214,8,.55],[402,7,.4]].forEach(function(m){
      var wm=2*Math.PI*m[0]/fe, al=Math.sin(wm)/(2*m[1]), a0=1+al, b0=al/a0*m[2], a1=-2*Math.cos(wm)/a0, a2=(1-al)/a0, x1=0,x2=0,y1=0,y2=0,v;
      for(var j=0;j<n;j++){ v=b0*(y[j]-x2)-a1*y1-a2*y2; x2=x1; x1=y[j]; y2=y1; y1=v; z[j]+=v; }
    });
    var fin=Math.round(.12*fe), att=Math.round(.0015*fe);
    for(i=0;i<n;i++){ if(i<att) z[i]*=i/att; if(i>n-fin) z[i]*=(n-i)/fin; M=Math.max(M,Math.abs(z[i])); }
    for(i=0;i<n;i++) z[i]/=M;
    return z;
  }
  /* même contexte, même liste « joues » et même silence que joue() : tais() coupe aussi ce son */
  function guiJoue(f,beta){
    var AC=window.AudioContext||window.webkitAudioContext; if(!AC) return 0;
    if(!ctx) ctx=new AC();
    if(ctx.state==='suspended') ctx.resume();
    tais();
    var z=guiTampon(ctx.sampleRate,f,beta), b=ctx.createBuffer(1,z.length,ctx.sampleRate), o=ctx.createBufferSource(), g=ctx.createGain(), t=ctx.currentTime+.02;
    b.getChannelData(0).set(z); o.buffer=b; g.gain.setValueAtTime(.3,t);
    o.connect(g); g.connect(ctx.destination); o.start(t);
    joues.push({o:o,g:g}); return z.length/ctx.sampleRate;
  }

  var guiN=0;
  AT.guitare=function(h){
    var id='gui'+(++guiN)+'-', P='url(#'+id, FONTE='font-family="Inter,system-ui,sans-serif"';
    /* fréquence à vide sous 110 N, diamètre en mm, filée ou non */
    var C=[['mi aigu',329.6,.30],['si',246.9,.41],['sol',196,.52],['ré',146.8,.81,1],['la',110,1.07,1],['mi grave',82.4,1.35,1]].map(function(c){
      return {n:c[0], f:c[1], d:c[2], file:!!c[3], m:110e3/Math.pow(1.3*c[1],2)};
    });
    var DEP={c:2,n:0,T:110}, c=2, n=0;
    function lon(k){ return 65*Math.pow(2,-k/12); }
    function frq(k,T,i){ return C[i].f*Math.pow(2,k/12)*Math.sqrt(T/110); }

    /* ============ la mise en page ============ */
    h.appendChild(el('p','gui-mode','Fais glisser le doigt sur le manche, tourne la clé, change de corde. Touche la corde au-dessus du trou rond pour l’entendre.'));
    var cadre=el('div','gui-scene'), fond=sv('svg',{'class':'gui-fond','aria-hidden':'true'}), jeu=sv('svg',{'class':'gui-jeu',role:'img'}); cadre.appendChild(fond); cadre.appendChild(jeu); h.appendChild(cadre);
    var LO=reglage('<b>Longueur</b><i class="gui-x"> qui vibre</i>',0,12,1,0,function(v){ return (v?'case'+NB+v:'corde entière')+NB+': '+nb(lon(v),1)+NB+'cm'; }),
        TE=reglage('<b>Tension</b><i class="gui-x"> de la corde</i>',60,160,5,110,function(v){ return v+NB+'N'; });
    LO.classList.add('gui-rl'); TE.classList.add('gui-rt');
    var ICO='<svg class="gui-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22C8 18 3 11 3 6.500C3 3.500 7 2 12 2s9 1.500 9 4.500C21 11 16 18 12 22z" fill="currentColor"/></svg>';
    var pin=bouton(ICO+'Pincer la corde',function(){ pince(); },'btn gui-pince');
    var r=el('div','gui-regl'); r.appendChild(LO); r.appendChild(TE); r.appendChild(pin); h.appendChild(r);
    var gc=el('div','gui-ch'); gc.appendChild(el('div','gui-ct','<b>Épaisseur</b>'+NB+': choisis une corde'));
    var gr=el('div','gui-cs'); gr.setAttribute('role','group'); gr.setAttribute('aria-label','Épaisseur : choisis une corde'); gc.appendChild(gr); h.appendChild(gc);
    var BC=C.map(function(k,i){
      var e=k.d*6, b=bouton('<span class="gui-cn">'+k.n+'</span><svg class="gui-cx" width="100%" height="12" aria-hidden="true">'+(k.file?spires('b'+i,e,.42*e,6):'')
        +'<rect y="'+(6-e/2)+'" width="100%" height="'+e+'" fill="'+P+(k.file?'br)':'ac)')+'"/>'+(k.file?'<rect y="'+(6-e/2)+'" width="100%" height="'+e+'" fill="'+P+'b'+i+')"/>':'')+'</svg>'
        +'<span class="gui-cd">'+nb(k.d,2)+NB+'mm</span><span class="gui-cm">'+nb(k.m,2)+NB+'g par mètre</span>',function(){ if(c!==i){ c=i; suit(); } pince(); },'gui-c');
      gr.appendChild(b); return b;
    });
    /* le carnet */
    var car=el('div','gui-carnet');
    var tab=el('div','gui-t'); tab.setAttribute('role','table'); tab.setAttribute('aria-label','Comparaison avec la corde de départ'); car.appendChild(tab);
    function rang(cl,cases){ var l=el('div','gui-l '+cl); l.setAttribute('role','row'); cases.forEach(function(x,i){ var k=el('div','gui-k'+i,x); k.setAttribute('role',cl==='gui-lt'?'columnheader':i?'cell':'rowheader'); l.appendChild(k); }); tab.appendChild(l); return l; }
    rang('gui-lt',['Carnet','Corde de départ','Maintenant','Facteur']);
    function rac(x){ return '<span class="rcn"><svg viewBox="0 0 64 120" preserveAspectRatio="none" role="img" aria-label="racine carrée de"><path d="M0 71L16 60L31 98L55 0H64V7H60.500L34 119H28L11.500 73L3 78.500z"/></svg>'+x+'</span>'; }
    var LI=[rang('gui-ll',['<b>L</b><span>longueur qui vibre</span>','','','']), rang('gui-lT',['<b>'+rac('T')+'</b><span>racine carrée de la tension</span>','','','']),
            rang('gui-lm',['<b>'+rac('μ')+'</b><span>racine carrée de la masse par unité de longueur</span>','','','']), rang('gui-lf',['<b>f₁</b><span>fréquence fondamentale</span>','','',''])];
    var avis=el('div','gui-av'), avt=el('p',''), avb=bouton('↺ Corde de départ',depart,'btn ghost gui-dep'); avt.setAttribute('role','status'); avis.appendChild(avt); avis.appendChild(avb); car.appendChild(avis); h.appendChild(car);
    h.appendChild(el('p','at-note gui-note','Le long des cordes, le dessin est à l’échelle. L’épaisseur des six cordes est agrandie du même facteur, et le manche est élargi.'));
    var voix=el('p','gui-voix'); voix.setAttribute('role','status'); h.appendChild(voix);

    /* ============ les mesures du dessin, en points de l'écran ============ */
    var W=0, H, Hg, q, X0, XS, U, yc, sn, ss, mg, kE, dl, Xh, R, FR, ech;
    function mes(w){
      W=w; q=Math.max(0,Math.min(1,(W-320)/440));
      function e(a,b){ return a+(b-a)*q; }
      ech=e; X0=e(60,W*.152); XS=W-e(21,54); U=(XS-X0)/65; yc=e(132,148); sn=e(10,14); ss=e(12.2,18.4); mg=e(7,9.5); kE=e(2.8,3.9); dl=e(17.5,25);
      Hg=e(238,264); H=Hg+e(44,48); Xh=X0+52*U; R=e(8.2,5.6)*U; FR=(52-1.29*R/U)>43.9?19:17;
    }
    function xf(k){ return X0+U*(65-lon(k)); }                         /* la frette k */
    function pas(x){ return sn+(ss-sn)*(x-X0)/(XS-X0); }               /* l'écart entre deux cordes */
    function yv(i,x){ return yc+(i-2.5)*pas(x); }                      /* la corde i, à l'abscisse x */
    function dem(x){ return 2.5*pas(x)+mg; }                           /* demi-largeur de la touche */
    function xd(k){ return k?xf(k)-Math.min(.52*(xf(k)-xf(k-1)),dl*.46):X0+ech(3,5); }   /* le doigt, juste derrière la frette */
    function xm(i){ return X0-(X0-8)*[.23,.51,.79][i<3?i:5-i]; }       /* la mécanique de la corde i */
    function dt(x){ return 2.5*sn+mg+ech(3,5)+ech(3,6)*(X0-x)/X0; }    /* demi-largeur de la tête */
    function f1(x){ return x.toFixed(1); }

    /* ============ matières ============ */
    function deg(nom,cl,v){ return '<linearGradient id="'+id+nom+'"'+(v===1?' x2="0" y2="1"':v===2?' x2="1" y2="1"':'')+'>'+cl.split(' ').map(function(x){ x=x.split('@'); var y=x[1].split(','); return '<stop offset="'+y[0]+'" stop-color="'+x[0]+'"'+(y[1]?' stop-opacity="'+y[1]+'"':'')+'/>'; }).join('')+'</linearGradient>'; }
    function rad(nom,geo,cl){ return deg(nom,cl).replace(/linear/g,'radial').replace(/^<radialGradient id="[^"]*"/,'$& '+geo); }
    function spires(nom,e,p,y0){ return '<defs><pattern id="'+id+nom+'" patternUnits="userSpaceOnUse" x="0" y="'+(y0-e/2)+'" width="'+p+'" height="'+e+'"><path d="M'+(-.1*p)+' '+e+'C'+(.1*p)+' '+(.6*e)+' '+(.3*p)+' '+(.4*e)+' '+(.5*p)+' 0" fill="none" stroke="#3d1f08" stroke-width="'+(.34*p)+'" stroke-opacity=".62"/><path d="M'+(.42*p)+' '+(.8*e)+'L'+(.78*p)+' '+(.2*e)+'" stroke="#ffe9c4" stroke-width="'+(.2*p)+'" stroke-opacity=".5"/></pattern></defs>'; }
    var ACIER='#5c6678@0 #f6f8fc@.3 #ffffff@.42 #a5afc0@.7 #4d5668@1', BRONZE='#4a270c@0 #d8a05a@.28 #ffe0ab@.42 #b87532@.68 #4a270c@1';
    function hasard(g){ return function(){ g=(g*16807)%2147483647; return g/2147483647; }; }
    /* des fibres de bois, presque droites, de x1 à x2 */
    function fibres(al,x1,x2,y1,y2,nb1,onde){ var d='',i,y,a,b,o; for(i=0;i<nb1;i++){ y=y1+(y2-y1)*al(); a=x1; b=x2; o=(al()-.5)*onde; if(onde<0){ a=x1+(x2-x1)*al(); b=a+(x2-x1)*(.03+.16*al()); o=(al()-.5)*1.4; } d+='M'+f1(a)+' '+f1(y)+'q'+f1((b-a)/4)+' '+f1(o)+' '+f1((b-a)/2)+' 0t'+f1((b-a)/2)+' 0'; } return d; }

    /* ============ le fond : la guitare ============ */
    var varie;                                                          /* les cordes et les clés qu'on ne règle pas */
    function decor(){
      var al=hasard(20270), e=ech, i, k, x, s='', D;
      var xj=xf(14), hj=dem(xj), xe=xf(FR)+e(3,7), he=dem(xe), hn=2.5*sn+mg, a=e(.6,1);
      var corps='M'+f1(xj)+' '+yc+'V'+f1(yc-hj-3)+'C'+f1(xj-2)+' '+f1(yc-hj-46*a)+' '+f1(xj+16*a)+' '+f1(yc-hj-84*a)+' '+f1(xj+82*a)+' '+f1(yc-hj-118)+'H'+(W+40)+'V'+f1(yc+hj+130)+'H'+f1(xj+82*a)+'C'+f1(xj+16*a)+' '+f1(yc+hj+84*a)+' '+f1(xj-2)+' '+f1(yc+hj+46*a)+' '+f1(xj)+' '+f1(yc+hj+3)+'z';
      var touche='M'+f1(X0)+' '+f1(yc-hn)+'L'+f1(xe)+' '+f1(yc-he)+'q'+e(2,4)+' '+f1(he)+' 0 '+f1(2*he)+'L'+f1(X0)+' '+f1(yc+hn)+'z';
      var h1=dt(X0-e(8,14)), h2=dt(8), xg=8, xh=X0-e(8,15);
      var tetiere='M'+f1(X0-1)+' '+f1(yc-hn+1)+'C'+f1(X0-e(4,7))+' '+f1(yc-hn)+' '+f1(xh+2)+' '+f1(yc-h1)+' '+f1(xh-e(2,5))+' '+f1(yc-h1)+'L'+(xg+5)+' '+f1(yc-h2)+'q-4 0 -4.500 5q-3 '+f1(h2-5)+' 0 '+f1(2*h2-10)+'q.5 5 4.500 5L'+f1(xh-e(2,5))+' '+f1(yc+h1)+'C'+f1(xh+2)+' '+f1(yc+h1)+' '+f1(X0-e(4,7))+' '+f1(yc+hn)+' '+f1(X0-1)+' '+f1(yc+hn-1)+'z';
      D='<defs>'+rad('mu','cx=".42" cy=".3" r=".85"','#26336b@0 #151f49@.55 #0b1130@1')+deg('ba','#141b3a@0 #0c1230@1',1)
        +deg('ep','#f3cd8c@0 #e6b367@.35 #d89f4f@.7 #bb7d34@1',2)+rad('ev','gradientUnits="userSpaceOnUse" cx="'+f1(Xh)+'" cy="'+yc+'" r="'+f1(Math.max(150,1.5*R+110))+'"','#5b2f0c@.45,0 #5b2f0c@1,.42')
        +deg('pa','#54301f@0 #4a2a1b@.3 #3a1f14@.75 #2a150d@1',1)+deg('ac',ACIER,1)+deg('br',BRONZE,1)+deg('fr','#6d6a62@0 #fffdf5@.36 #cfcabd@.6 #57544d@1')
        +rad('na','cx=".36" cy=".32" r=".8"','#ffffff@0 #e3f0ee@.35 #d3d6ea@.62 #f2e2ea@.8 #a9b6bd@1')+deg('os','#c9b88e@0 #fffbec@.4 #ece0bd@.7 #a8966a@1')
        +rad('tr','cx=".56" cy=".62" r=".62"','#2e1a0e@0 #1a0d06@.6 #0a0402@1')+deg('ch','#4b2a1a@0 #6b3f27@.12 #4a2817@.6 #2b140b@1')
        +deg('te','#6a3f28@0 #4d2a19@.35 #38190f@1',2)+deg('cr','#59637a@0 #fafbfd@.3 #b4bdcc@.52 #6a758b@.78 #c5ccd8@1')+rad('po','cx=".35" cy=".3" r=".85"','#ffffff@0 #c6cedb@.4 #5f6a80@1')
        +deg('ec','#5a2a12@0 #2c1108@.5 #6d3618@1',2)
        +'<clipPath id="'+id+'cc"><path d="'+corps+'"/></clipPath><clipPath id="'+id+'ct"><path d="'+touche+'"/></clipPath><clipPath id="'+id+'cq"><path d="'+tetiere+'"/></clipPath><clipPath id="'+id+'cg"><path d="M0 0H'+W+'V'+Hg+'H0z"/></clipPath></defs>';
      s+='<path d="M0 0H'+W+'V'+Hg+'H0z" fill="'+P+'mu)"/><g clip-path="'+P+'cg)">';
      /* la caisse : ombre, table d'épicéa, filets du bord */
      s+='<g fill="#050817"><path d="'+corps+'" transform="translate(-9 11)" opacity=".16"/><path d="'+corps+'" transform="translate(-6 7)" opacity=".22"/><path d="'+corps+'" transform="translate(-3 4)" opacity=".3"/></g>';
      s+='<path d="'+corps+'" fill="'+P+'ep)"/><g clip-path="'+P+'cc)"><g fill="none" stroke="#8a5218"><path d="'+fibres(al,xj-20,W+20,0,Hg,Math.round(Hg/7),3)+'" stroke-width=".8" stroke-opacity=".3"/><path d="'+fibres(al,xj-20,W+20,0,Hg,Math.round(Hg/11),4)+'" stroke-width="1.700" stroke-opacity=".13"/><path d="'+fibres(al,xj-20,W+20,0,Hg,Math.round(Hg/9),3)+'" stroke="#fff0cc" stroke-width="1" stroke-opacity=".3"/><path d="M'+f1(xj)+' '+yc+'H'+W+'" stroke-width=".7" stroke-opacity=".5"/></g><path d="'+corps+'" fill="'+P+'ev)"/><path d="M'+f1(xj)+' 0h'+f1(90*a)+'L'+f1(xj+20*a)+' '+Hg+'h-40z" fill="#fff" opacity=".07"/>';
      s+='<g fill="none">'+[[17,'#2a1408'],[15.2,'#f5e8c8'],[12.8,'#2a1408'],[11.2,'#efe0ba'],[4,'#fff8e2'],[1.4,'#6b4a24']].map(function(z){ return '<path d="'+corps+'" stroke="'+z[1]+'" stroke-width="'+f1(z[0]*e(.7,1))+'"/>'; }).join('')+'</g></g>';
      /* la plaque de protection, en écaille */
      var ex=Xh+R*.35, ey=yc-R*1.02, pg='M'+f1(ex-R*.62)+' '+f1(ey-R*.18)+'C'+f1(ex-R*.5)+' '+f1(ey-R*.95)+' '+f1(ex+R*.35)+' '+f1(ey-R*1.05)+' '+f1(ex+R*1.05)+' '+f1(ey-R*.72)+'C'+f1(ex+R*1.75)+' '+f1(ey-R*.4)+' '+f1(ex+R*1.7)+' '+f1(ey+R*.36)+' '+f1(ex+R*1.1)+' '+f1(ey+R*.5)+'C'+f1(ex+R*.85)+' '+f1(ey+R*.55)+' '+f1(ex+R*.8)+' '+f1(ey+R*.5)+' '+f1(ex+R*.7)+' '+f1(ey+R*.4)+'C'+f1(ex+R*.45)+' '+f1(ey)+' '+f1(ex+R*.02)+' '+f1(ey-R*.24)+' '+f1(ex-R*.62)+' '+f1(ey-R*.18)+'z';
      s+='<path d="'+pg+'" fill="#3b1c06" opacity=".35" transform="translate(1.500 2.500)"/><path d="'+pg+'" fill="'+P+'ec)"/><clipPath id="'+id+'ce"><path d="'+pg+'"/></clipPath><g clip-path="'+P+'ce)">';
      for(i=0;i<26;i++) s+='<ellipse cx="'+f1(ex+R*(-.5+2.1*al()))+'" cy="'+f1(ey+R*(-.9+1.4*al()))+'" rx="'+f1(R*(.05+.13*al()))+'" ry="'+f1(R*(.03+.07*al()))+'" transform="rotate('+Math.round(60*al()-30)+' '+f1(ex)+' '+f1(ey)+')" fill="'+['#c9772c','#1b0803','#a4551d'][i%3]+'" opacity="'+[.42,.5,.35][i%3]+'"/>';
      s+='<path d="M'+f1(ex-R*.6)+' '+f1(ey-R*.55)+'L'+f1(ex+R*1.2)+' '+f1(ey-R*1.1)+'V'+f1(ey-R*.75)+'L'+f1(ex-R*.6)+' '+f1(ey-R*.05)+'z" fill="#fff" opacity=".12"/></g><path d="'+pg+'" fill="none" stroke="#2a1006" stroke-width=".8"/>';
      /* la rosace et l'ouïe */
      function ce(r1,co,w1,t,o){ return '<circle cx="'+f1(Xh)+'" cy="'+yc+'" r="'+f1(r1)+'" fill="none" stroke="'+co+'" stroke-width="'+f1(w1)+'"'+(t?' stroke-dasharray="'+t+'"':'')+(o?' stroke-dashoffset="'+o+'"':'')+'/>'; }
      var rm=R*1.17, m=R*.034, tc=2*Math.PI*rm/Math.round(2*Math.PI*rm/(R*.085)), t2=f1(tc/2*10)/10;
      s+=ce(rm,'#24110a',R*.22)+ce(R*1.255,'#f0dfb6',m)+ce(R*1.085,'#f0dfb6',m)+ce(rm,'#d7b274',R*.105)+ce(rm+R*.026,'#6b3d1b',R*.052,(tc/2).toFixed(3)+' '+(tc/2).toFixed(3))+ce(rm-R*.026,'#2f6f68',R*.052,(tc/2).toFixed(3)+' '+(tc/2).toFixed(3),(tc/2).toFixed(3));
      s+='<circle cx="'+f1(Xh)+'" cy="'+yc+'" r="'+f1(R)+'" fill="'+P+'tr)"/><clipPath id="'+id+'co"><circle cx="'+f1(Xh)+'" cy="'+yc+'" r="'+f1(R)+'"/></clipPath><g clip-path="'+P+'co)"><path d="M'+f1(Xh+R*.1)+' '+f1(yc-R)+'l'+f1(R*.16)+' 0l'+f1(R*.5)+' '+f1(2*R)+'h'+f1(-R*.18)+'z" fill="#6b4222" opacity=".28"/><circle cx="'+f1(Xh-R*.05)+'" cy="'+f1(yc-R*.07)+'" r="'+f1(R*1.03)+'" fill="none" stroke="#c98f48" stroke-width="'+f1(R*.09)+'" opacity=".55"/><circle cx="'+f1(Xh+R*.05)+'" cy="'+f1(yc+R*.08)+'" r="'+f1(R*1.04)+'" fill="none" stroke="#000" stroke-width="'+f1(R*.2)+'" opacity=".5"/></g>';
      /* le chevalet, le sillet et ses chevilles */
      var bl=e(7,17), br=e(13,30), hc=2.5*ss+e(7,11), hw=2.5*ss+e(18,33), a1=-.55*bl, a2=.45*br;
      var che='M'+f1(a1)+' '+f1(-hw+4)+'q0 -4 4 -4H'+f1(a2-4)+'q4 0 4 4V'+f1(-hc)+'C'+f1(a2)+' '+f1(-hc+10)+' '+f1(br)+' '+f1(-hc+5)+' '+f1(br)+' '+f1(-hc+24)+'V'+f1(hc-24)+'C'+f1(br)+' '+f1(hc-5)+' '+f1(a2)+' '+f1(hc-10)+' '+f1(a2)+' '+f1(hc)+'V'+f1(hw-4)+'q0 4 -4 4H'+f1(a1+4)+'q-4 0 -4 -4V'+f1(hc)+'C'+f1(a1)+' '+f1(hc-9)+' '+f1(-bl)+' '+f1(hc-5)+' '+f1(-bl)+' '+f1(hc-18)+'V'+f1(-hc+18)+'C'+f1(-bl)+' '+f1(-hc+5)+' '+f1(a1)+' '+f1(-hc+9)+' '+f1(a1)+' '+f1(-hc)+'z';
      s+='<g transform="translate('+f1(XS)+' '+yc+')"><path d="'+che+'" fill="#4a2307" opacity=".3" transform="translate(3 6)"/><path d="'+che+'" fill="#3a1a05" opacity=".35" transform="translate(1.500 3)"/><path d="'+che+'" fill="'+P+'ch)"/><path d="M'+f1(-bl+2.5)+' '+f1(-hc+20)+'V'+f1(hc-20)+'" stroke="#a06a45" stroke-opacity=".8" fill="none"/><path d="M'+f1(a1+1.2)+' '+f1(-hw+5)+'V'+f1(-hc)+'M'+f1(a1+1.2)+' '+f1(hc)+'V'+f1(hw-5)+'" stroke="#a06a45" stroke-opacity=".7" fill="none"/><path d="M-2.500 '+f1(-2.5*ss-7)+'h6v'+f1(5*ss+14)+'h-6z" fill="#1c0c05"/><rect x="-1.600" y="'+f1(-2.5*ss-6)+'" width="'+e(3.4,4.6)+'" height="'+f1(5*ss+12)+'" rx="1.600" fill="'+P+'os)"/></g>';
      /* la touche : palissandre, frettes, nacre */
      s+='<g clip-path="'+P+'cc)"><path d="'+touche+'" transform="translate(5 8)" opacity=".2" fill="#2a1004"/><path d="'+touche+'" transform="translate(3 5)" opacity=".32" fill="#2a1004"/></g><path d="'+touche+'" fill="'+P+'pa)"/><g clip-path="'+P+'ct)" fill="none"><path d="'+fibres(al,X0,xe,yc-he,yc+he,Math.round(70*a),-1)+'" stroke="#120703" stroke-width="1.100" stroke-opacity=".5"/><path d="'+fibres(al,X0,xe,yc-he,yc+he,Math.round(60*a),-1)+'" stroke="#9a6240" stroke-width=".9" stroke-opacity=".34"/><path d="'+fibres(al,X0,xe,yc-he,yc+he,Math.round(26*a),-1)+'" stroke="#c98a5c" stroke-width="2" stroke-opacity=".12"/></g><path d="M'+f1(X0)+' '+f1(yc-hn+.6)+'L'+f1(xe)+' '+f1(yc-he+.6)+'" stroke="#a87350" stroke-opacity=".75" stroke-width="1.100"/><path d="M'+f1(X0)+' '+f1(yc+hn-1)+'L'+f1(xe)+' '+f1(yc+he-1)+'" stroke="#0d0502" stroke-opacity=".8" stroke-width="2"/>';
      [3,5,7,9,12].forEach(function(z){ x=(xf(z-1)+xf(z))/2; (z===12?[-1.5,1.5]:[0]).forEach(function(v){ var y=yc+v*pas(x), rn=Math.min(e(2.7,4.9),(xf(z)-xf(z-1))*.36); s+='<circle cx="'+f1(x)+'" cy="'+f1(y)+'" r="'+f1(rn+.7)+'" fill="#120703" opacity=".7"/><circle cx="'+f1(x)+'" cy="'+f1(y)+'" r="'+f1(rn)+'" fill="'+P+'na)"/>'; }); });
      var lf=e(1.8,3.2);
      for(k=1;k<=FR;k++){ x=xf(k); var hf=dem(x)-.3; s+='<path d="M'+f1(x+lf/2)+' '+f1(yc-hf+1)+'h'+e(1.4,2.6)+'V'+f1(yc+hf-1)+'h-'+e(1.4,2.6)+'z" fill="#000" opacity=".34"/><rect x="'+f1(x-lf/2)+'" y="'+f1(yc-hf)+'" width="'+lf+'" height="'+f1(2*hf)+'" rx=".9" fill="'+P+'fr)"/>'; }
      /* la tête et le sillet */
      s+='<path d="'+tetiere+'" transform="translate(-3 8)" fill="#050817" opacity=".3"/><path d="'+tetiere+'" transform="translate(-1 4)" fill="#1d0c05"/><path d="'+tetiere+'" fill="'+P+'te)"/><g clip-path="'+P+'cq)"><path d="'+fibres(al,0,X0,yc-h2,yc+h2,24,3)+'" fill="none" stroke="#1d0c05" stroke-width="1" stroke-opacity=".5"/><path d="'+fibres(al,0,X0,yc-h2,yc+h2,18,3)+'" fill="none" stroke="#b0714a" stroke-width=".9" stroke-opacity=".3"/><path d="'+tetiere+'" fill="none" stroke="#e8d3a4" stroke-width="'+e(2,3)+'" stroke-opacity=".9"/></g><path d="M'+f1(xm(2))+' '+f1(yc-e(5,9))+'l'+e(3,5)+' '+e(5,9)+'l-'+e(3,5)+' '+e(5,9)+'l-'+e(3,5)+' -'+e(5,9)+'z" fill="'+P+'na)" stroke="#1d0c05" stroke-width=".8"/>';
      var ls=e(4.4,7); s+='<path d="M'+f1(X0-ls-2)+' '+f1(yc-hn+3)+'h3V'+f1(yc+hn-1)+'h-3z" fill="#000" opacity=".35"/><path d="M'+f1(X0)+' '+f1(yc-hn+2)+'h'+e(2,4)+'V'+f1(yc+hn-1)+'h-'+e(2,4)+'z" fill="#000" opacity=".38"/><rect x="'+f1(X0-ls)+'" y="'+f1(yc-hn+.5)+'" width="'+ls+'" height="'+f1(2*hn-1)+'" rx="1.500" fill="'+P+'os)"/>';
      s+='<g></g></g>';
      /* sous la guitare, la bande de la cote */
      s+='<path d="M0 '+Hg+'H'+W+'V'+H+'H0z" fill="'+P+'ba)"/><path d="M0 '+(Hg+.5)+'H'+W+'" stroke="#8391b8" stroke-opacity=".55"/>';
      fond.setAttribute('viewBox','0 0 '+W+' '+H); jeu.setAttribute('viewBox','0 0 '+W+' '+H);
      fond.innerHTML=D+s; varie=fond.children[2].lastChild;
    }
    /* une corde au complet : sur la tête, sur le manche, au chevalet */
    function brins(i,sansManche){
      var k=C[i], e=k.d*kE, x=xm(i), y=yp(i), s=i<3?1:-1, co=k.file?'#b77a3a':'#ccd4e0', cl=k.file?'#f5cf96':'#ffffff', yn=yv(i,X0), ye=yv(i,XS), t='';
      var d='M'+f1(x)+' '+f1(y+s*ech(3,5.2))+'L'+f1(X0-ech(4,6))+' '+f1(yn), xc=XS+ech(8,17), d2='M'+f1(XS+1)+' '+f1(ye)+'L'+f1(xc)+' '+f1(yc+(ye-yc)*1.02);
      t+='<path d="'+d+'" stroke="#000" stroke-opacity=".34" stroke-width="'+f1(e)+'" transform="translate(1 3)"/><path d="'+d+'" stroke="'+(k.file?'#6b3e16':'#5c6678')+'" stroke-width="'+f1(e)+'"/><path d="'+d+'" stroke="'+co+'" stroke-width="'+f1(e*.72)+'"/>'+(k.file?'<path d="'+d+'" stroke="#4a270c" stroke-opacity=".5" stroke-width="'+f1(e*.9)+'" stroke-dasharray=".8 1.300"/>':'')+'<path d="'+d+'" stroke="'+cl+'" stroke-opacity=".8" stroke-width="'+f1(e*.2)+'" transform="translate(0 '+f1(-e*.12)+')"/>';
      t+='<path d="'+d2+'" stroke="#000" stroke-opacity=".4" stroke-width="'+f1(e)+'" transform="translate(0 2.500)"/><path d="'+d2+'" stroke="'+co+'" stroke-width="'+f1(e)+'"/><path d="'+d2+'" stroke="'+cl+'" stroke-opacity=".6" stroke-width="'+f1(e*.25)+'"/>';
      t+='<circle cx="'+f1(xc+.8)+'" cy="'+f1(ye+1.6)+'" r="'+ech(2.7,4.9)+'" fill="#000" opacity=".4"/><circle cx="'+f1(xc)+'" cy="'+f1(ye)+'" r="'+ech(2.6,4.7)+'" fill="'+P+'os)" stroke="#8d7a4e" stroke-width=".5"/><circle cx="'+f1(xc)+'" cy="'+f1(ye)+'" r="'+ech(.9,1.6)+'" fill="#20130a"/>';
      if(!sansManche) t+='<g transform="'+pose(i,X0)+'">'+ombre(i,0)+metal(i,-ech(4.6,7.2),XS-X0)+'</g>';
      return t;
    }
    function pose(i,x){ return 'translate('+f1(x)+' '+yv(i,x).toFixed(2)+') rotate('+(Math.atan2((i-2.5)*(ss-sn),XS-X0)*180/Math.PI).toFixed(3)+')'; }
    function metal(i,a,b){ var k=C[i], e=k.d*kE, t='<rect x="'+f1(a)+'" y="'+(-e/2).toFixed(2)+'" width="'+f1(b-a)+'" height="'+e.toFixed(2)+'" fill="'+P+(k.file?'br)':'ac)')+'"/>'; return t+(k.file?'<rect x="'+f1(a)+'" y="'+(-e/2).toFixed(2)+'" width="'+f1(b-a)+'" height="'+e.toFixed(2)+'" fill="'+P+'s'+i+')"/>':''); }
    /* l'ombre s'écarte de la corde avec la hauteur : elle la rejoint là où le doigt l'écrase sur la frette */
    function ombre(i,k){ var e=C[i].d*kE, a=ech(1.6,2.4), b=ech(4,6.5), l=XS-X0, x=xf(k)-X0, m=k?.6:a; return '<path d="M0 '+(a-e/2)+(k?'L'+f1(x)+' '+f1(m-e/2):'')+'L'+f1(l)+' '+f1(b-e/2)+'V'+f1(b+e/2)+(k?'L'+f1(x)+' '+f1(m+e/2):'')+'L0 '+f1(a+e/2)+'z" fill="#000" opacity=".42"/>'; }

    /* ---- les mécaniques ---- */
    function yp(i){ var s=i<3?-1:1; return yc+s*(dt(xm(i))-ech(8.5,14)); }
    function cle(i,phi){
      var x=xm(i), s=i<3?-1:1, b=yc+s*dt(x), l=ech(11.5,21), ht=ech(15,25), lg=l*(.36+.64*Math.abs(Math.cos(phi))), y=b+s*(ech(5,8)+ht/2), t='', w=lg/2, g=ht/2, rl=w*.55*Math.sin(phi);
      t+='<path d="M'+f1(x-ech(1.5,2.3))+' '+f1(b-s)+'h'+ech(3,4.6)+'v'+f1(s*ech(7,11))+'h-'+ech(3,4.6)+'z" fill="'+P+'cr)"/><path d="M'+f1(x-ech(2.6,4.2))+' '+f1(b+s*.5)+'h'+ech(5.2,8.4)+'v'+f1(s*ech(1.8,3))+'h-'+ech(5.2,8.4)+'z" fill="'+P+'cr)"/>';
      var bt='M'+f1(x-w*.5)+' '+f1(y-s*g)+'C'+f1(x-w*1.25)+' '+f1(y-s*g*.95)+' '+f1(x-w*1.12)+' '+f1(y+s*g*.55)+' '+f1(x-w*.62)+' '+f1(y+s*g*.86)+'Q'+f1(x)+' '+f1(y+s*g*1.12)+' '+f1(x+w*.62)+' '+f1(y+s*g*.86)+'C'+f1(x+w*1.12)+' '+f1(y+s*g*.55)+' '+f1(x+w*1.25)+' '+f1(y-s*g*.95)+' '+f1(x+w*.5)+' '+f1(y-s*g)+'z';
      t+='<path d="'+bt+'" transform="translate(-2 4)" fill="#050817" opacity=".4"/><path d="'+bt+'" fill="'+P+'cr)" stroke="#3d475c" stroke-width=".8"/><path d="M'+f1(x+rl)+' '+f1(y-g*.62)+'V'+f1(y+g*.62)+'" stroke="#fff" stroke-opacity=".75" stroke-width="'+f1(Math.max(.8,lg*.11))+'" stroke-linecap="round"/>';
      return t;
    }
    function pilier(i,phi){
      var k=C[i], x=xm(i), y=yp(i), rp=ech(3.3,5.4), co=k.file?'#b77a3a':'#d5dce7', ob=k.file?'#4a270c':'#5c6678', e=Math.max(1,k.d*kE*.5), t='<circle cx="'+f1(x+1)+'" cy="'+f1(y+2.5)+'" r="'+f1(rp+3.4)+'" fill="#000" opacity=".4"/><circle cx="'+f1(x)+'" cy="'+f1(y)+'" r="'+f1(rp+2.6)+'" fill="'+P+'po)" stroke="#2d3548" stroke-width=".6"/>';
      t+='<circle cx="'+f1(x)+'" cy="'+f1(y)+'" r="'+f1(rp+.5)+'" fill="none" stroke="'+ob+'" stroke-width="'+f1(e+1)+'"/><circle cx="'+f1(x)+'" cy="'+f1(y)+'" r="'+f1(rp+.5)+'" fill="none" stroke="'+co+'" stroke-width="'+f1(e)+'"/><circle cx="'+f1(x)+'" cy="'+f1(y)+'" r="'+f1(rp-.4)+'" fill="'+P+'po)" stroke="#3d475c" stroke-width=".5"/>';
      return t+'<path d="M'+f1(-rp*.72)+' 0H'+f1(rp*.72)+'" transform="translate('+f1(x)+' '+f1(y)+') rotate('+(phi*180/Math.PI/5+35).toFixed(1)+')" stroke="#1b2233" stroke-width="'+ech(1.1,1.8)+'" stroke-linecap="round"/>';
    }

    /* ============ le jeu : la corde choisie, le doigt, les cotes ============ */
    var gBrin, gCle, gCor, gDo, gMe, gCo, gF, gAide, bouts, plein, voile, fan, A0=8;
    var PEAU='#a8644a@0 #d59a78@.16 #f3c8a6@.42 #ecb893@.62 #bd7a5a@.9 #93543c@1';
    function scene(){
      var t='<defs>'+deg('pe',PEAU)+deg('on','#fbe2d6@0 #f4c4b2@.45 #e9a994@1',1)+rad('bo','cx=".5" cy=".5" r=".5"','#c4503a@0,.5 #c4503a@1,0')+rad('lu','cx=".5" cy=".5" r=".5"','#fff3e6@0,.42 #fff3e6@.55,.2 #fff3e6@1,0')+rad('pl','cx=".5" cy=".5" r=".5"','#9c5338@0,.3 #9c5338@1,0')+deg('md','#ff9d57@0 #dd6a1e@.55 #a8430c@1',2)
        +deg('b1','#e9eef7@0,1 #e9eef7@.12,.8 #e9eef7@.5,.08 #e9eef7@.88,.8 #e9eef7@1,1')+deg('b2','#cf9450@0,1 #cf9450@.12,.8 #cf9450@.5,.1 #cf9450@.88,.8 #cf9450@1,1')+'</defs>';
      C.forEach(function(k,i){ if(k.file) t+=spires('s'+i,k.d*kE,Math.max(1.5,.42*k.d*kE),0); });
      jeu.innerHTML=t+'<g></g><g></g><g></g><g class="gui-med"></g><g class="gui-doigt'+(CALME?'':' gui-doux')+'"></g><g></g><g></g><g></g>';
      var z=Array.prototype.slice.call(jeu.children,-8); gBrin=z[0]; gCle=z[1]; gCor=z[2]; gMe=z[3]; gDo=z[4]; gCo=z[5]; gAide=z[6]; gF=z[7];
      lgD=0; gMe.innerHTML=mediator();
    }
    /* le doigt, posé en (0, 0). Il vient de derrière le manche : on voit la dernière phalange, puis le pli
       qui passe derrière le bord. « lg » : la longueur visible, en points de l'écran. */
    var lgD=0;
    function doigt(lg){
      var k=dl/29, u=lg/k, r=ech(2,4), y1=-(u-16), y2=-(u-4), i,
        D='M-15.400 '+f1(y1)+'C-15.200 -70 -14.300 -62 -14.400 -50C-14.600 -32 -14.900 -16 -12.400 -5C-9.800 5.500 -5 9.500 0 9.500C5 9.500 9.800 5.500 12.400 -5C14.900 -16 14.600 -32 14.400 -50C14.300 -62 15.200 -70 15.400 '+f1(y1)+'C15.400 '+f1(y2)+' 9 '+f1(-u)+' 0 '+f1(-u)+'C-9 '+f1(-u)+' -15.400 '+f1(y2)+' -15.400 '+f1(y1)+'z';
      if(u<72) D='M-14.400 '+f1(y1)+'C-14.600 -32 -14.900 -16 -12.400 -5C-9.800 5.500 -5 9.500 0 9.500C5 9.500 9.800 5.500 12.400 -5C14.900 -16 14.600 -32 14.400 '+f1(y1)+'C14.400 '+f1(y2)+' 9 '+f1(-u)+' 0 '+f1(-u)+'C-9 '+f1(-u)+' -14.400 '+f1(y2)+' -14.400 '+f1(y1)+'z';
      function plis(y,l,o){ return '<path d="M-'+l+' '+f1(y)+'q'+l+' 4 '+(2*l)+' 0M-'+(l-1.5)+' '+f1(y+4)+'q'+(l-1.5)+' 3.500 '+(2*l-3)+' 0M-'+(l-3)+' '+f1(y-4)+'q'+(l-3)+' 3 '+(2*l-6)+' 0" stroke-opacity="'+o+'"/>'; }
      return '<g class="gui-omb"><g transform="rotate('+r+') scale('+k.toFixed(3)+')" fill="#000"><path d="'+D+'" transform="translate(8 7)" opacity=".12"/><path d="'+D+'" transform="translate(5.500 5)" opacity=".16"/><path d="'+D+'" transform="translate(3 2.500)" opacity=".2"/></g></g>'
        +'<defs><linearGradient id="'+id+'pl2" gradientUnits="userSpaceOnUse" x1="0" y1="'+f1(-u)+'" x2="0" y2="'+f1(-u+34)+'"><stop offset="0" stop-color="#4a2114" stop-opacity=".82"/><stop offset=".35" stop-color="#6b3422" stop-opacity=".42"/><stop offset="1" stop-color="#8a4a32" stop-opacity="0"/></linearGradient></defs>'
        +'<g transform="rotate('+r+') scale('+k.toFixed(3)+')"><path d="'+D+'" fill="'+P+'pe)" stroke="#7d422d" stroke-width=".8" stroke-opacity=".7"/><ellipse cy="2" rx="13" ry="11" fill="'+P+'bo)"/>'
        +(u>84?'<ellipse cx="-4" cy="'+f1(-(u+50)/2+2)+'" rx="6.500" ry="'+f1(Math.min(30,(u-50)/2.6))+'" fill="'+P+'lu)"/>':'')
        +(u>72?'<ellipse cx="1" cy="-50" rx="15" ry="9" fill="'+P+'pl)"/>':'')+'<ellipse cx="0" cy="-35" rx="13" ry="7" fill="'+P+'pl)"/>'
        +'<g fill="none" stroke="#8f4e37" stroke-linecap="round" stroke-width="1">'+(u>72?plis(-50,9,.5):'')+(u>98?plis(-(u-22),9.5,.55):'')+'</g>'
        +'<path d="'+D+'" fill="'+P+'pl2)"/>'
        +'<path d="M-10 -23C-10.500 -33 -5.500 -36 0 -36C5.500 -36 10.500 -33 10 -23L9.300 -4C8.500 3.500 4.500 6.500 0 6.500C-4.500 6.500 -8.500 3.500 -9.300 -4z" fill="#a85f45" opacity=".45"/>'
        +'<path d="M-8.700 -22.500C-9.200 -31 -5 -34 0 -34C5 -34 9.200 -31 8.700 -22.500L8.200 -4C7.500 2.500 4 5.200 0 5.200C-4 5.200 -7.500 2.500 -8.200 -4z" fill="'+P+'on)"/><path d="M-6.700 -28C-5 -33 5 -33 6.700 -28C4 -25.500 -4 -25.500 -6.700 -28z" fill="#fff4ee" opacity=".7"/><path d="M-8 -3C-7 3 -4 5.200 0 5.200C4 5.200 7 3 8 -3C5 .8 -5 .8 -8 -3z" fill="#fff8f2" opacity=".9"/><path d="M-5.400 -24C-5.800 -16 -5.600 -9 -5 -4.500" fill="none" stroke="#fff" stroke-width="2.400" stroke-opacity=".6" stroke-linecap="round"/></g>';
    }
    function mediator(){ var k=ech(.62,1); return '<g transform="scale('+k.toFixed(2)+')"><path d="M0 1C-6 -6 -13 -16 -13 -24C-13 -30 -7 -32 0 -32s13 2 13 8C13 -16 6 -6 0 1z" fill="#000" opacity=".35" transform="translate(3 4)"/><path d="M0 1C-6 -6 -13 -16 -13 -24C-13 -30 -7 -32 0 -32s13 2 13 8C13 -16 6 -6 0 1z" fill="'+P+'md)" stroke="#6f2c07" stroke-width=".8"/><path d="M-10.500 -24C-10 -28 -5 -29.500 0 -29.500s8 1 9.500 3" fill="none" stroke="#ffe3c8" stroke-opacity=".85" stroke-width="1.400" stroke-linecap="round"/></g>'; }

    /* une étiquette de couleur */
    function pastille(x,y,t,co,fo,sens){ var l=t.length*fo*.49+20, ht=fo+12, g=sens==='d'?x-l:sens==='m'?x-l/2:x; return '<rect x="'+f1(g)+'" y="'+f1(y)+'" width="'+f1(l)+'" height="'+ht+'" rx="7" fill="'+co+'" stroke="#fff" stroke-opacity=".85" stroke-width="1.200"/><text x="'+f1(g+l/2)+'" y="'+f1(y+ht/2+fo*.355)+'" font-size="'+fo+'" font-weight="700" text-anchor="middle" fill="#fff" '+FONTE+'>'+t+'</text>'; }

    var phi=0, phiB=0;
    function laCle(){ gCle.innerHTML=cle(c,phi)+pilier(c,phi); }
    /* redessine ce qui dépend du réglage */
    function peintCorde(){
      varie.innerHTML=C.map(function(k,i){ return i===c?'':brins(i)+cle(i,0)+pilier(i,0); }).join('');
      gBrin.innerHTML=brins(c,1); laCle();
    }
    function peintJeu(){
      var a=xf(n)-X0, b=XS-X0, l=b-a, e=C[c].d*kE, i, N=36, pts=[], s=pose(c,X0);
      for(i=0;i<=N;i++) pts.push([a+l*i/N, Math.sin(Math.PI*i/N)]);
      function bande(c1,c2){ return [1,-1].map(function(g){ var d='',j; for(j=0;j<=N;j++) d+=(j?'L':'M')+f1(pts[j][0])+' '+(g*c2*pts[j][1]).toFixed(3); for(j=N;j>=0;j--) d+='L'+f1(pts[j][0])+' '+(g*c1*pts[j][1]).toFixed(3); return d+'z'; }).join(''); }
      var B=[0,.4,.65,.82,.93,1], vo='';
      for(i=1;i<B.length;i++) vo+='<path d="'+bande(B[i-1],B[i])+'" fill="'+(C[c].file?'#ffe2b4':'#f3f7ff')+'" fill-opacity="'+Math.min(.95,.28*(Math.asin(B[i])-Math.asin(B[i-1]))/(B[i]-B[i-1])).toFixed(2)+'"/>';
      /* la corde passe sur le sillet ; le doigt pousse un peu la partie qui ne vibre pas */
      var w1=xd(n)-X0, dy=ech(1.3,2.2), dead=metal(c,-ech(4.6,7.2),n?.3:0);
      if(n) dead+='<g transform="rotate('+(Math.atan2(dy,w1)*180/Math.PI).toFixed(2)+')">'+metal(c,0,w1)+'<rect y="'+f1(-e/2)+'" width="'+f1(w1)+'" height="'+f1(e)+'" fill="#120a08" fill-opacity=".45"/></g><path d="M'+f1(w1)+' '+dy+'L'+f1(a)+' 0" stroke="'+(C[c].file?'#8a5a2a':'#8b94a4')+'" stroke-width="'+f1(e)+'"/>';
      gCor.innerHTML='<g transform="'+s+'">'+ombre(c,n)+dead+'<g fill="#dfe8ff"><rect x="'+f1(a)+'" y="'+f1(-e/2-4)+'" width="'+f1(l)+'" height="'+f1(e+8)+'" rx="4" opacity=".16"/><rect x="'+f1(a)+'" y="'+f1(-e/2-2)+'" width="'+f1(l)+'" height="'+f1(e+4)+'" rx="2" opacity=".26"/></g>'
        +'<g class="gui-voile">'+vo+'</g><path class="gui-fan" d="'+bande(.9,1).split('z')[0]+'z" fill="#fff"/><g>'+metal(c,a,b)+'</g><rect x="'+f1(a)+'" y="'+f1(-e/2)+'" width="'+f1(l)+'" height="'+f1(e)+'" fill="'+P+(C[c].file?'b2)':'b1)')+'"/></g>';
      var g=gCor.firstChild, z=g.children, m=z.length; bouts=z[m-1]; plein=z[m-2]; fan=z[m-3]; voile=z[m-4];
      A0=ech(5.5,8.5); amplitude(CALME?ech(4.5,6.5):A,0);
      /* le doigt : posé derrière la frette, ou levé au-dessus du manche */
      var x=xd(n), y=n?yv(c,x):yc-dem(X0)-ech(11,16), lg=Math.round(Math.max(2.05*dl,n?y-(yc-dem(x))+.62*dl:0)); if(lg!==lgD){ lgD=lg; gDo.innerHTML=doigt(lg); }
      gDo.style.transform='translate('+f1(x)+'px,'+f1(y)+'px)'; gDo.firstChild.style.transform=n?'none':'translate('+ech(4,7)+'px,'+ech(8,12)+'px)';
      gMe.style.transform='translate('+f1(xi())+'px,'+f1(yv(c,xi())-e/2)+'px)';
      peintCotes();
    }
    function xi(){ return X0+55*U; }                                    /* où l'on pince : 10 cm avant le chevalet */
    function peintCotes(){
      var T=TE.val(), fo=ech(13,15), xa=xf(n), ya=yv(c,xa), yb=yv(c,XS), y=Hg+(H-Hg)/2, t='', s=c<3?-1:1, k, x;
      /* la cote L, de la frette au chevalet */
      function trait(w,co,o){ return '<path d="M'+f1(xa)+' '+f1(ya)+'V'+f1(y+9)+'M'+f1(XS)+' '+f1(yb)+'V'+f1(y+9)+'" stroke="'+co+'" stroke-width="'+w+'" stroke-opacity="'+o+'" fill="none"/>'; }
      t+=trait(3.6,'#0b1130',.55)+trait(1.5,'#c9d5ff',1);
      t+='<path d="M'+f1(xa+2)+' '+f1(y)+'H'+f1(XS-2)+'" stroke="#c9d5ff" stroke-width="1.600"/><path d="M'+f1(xa+.8)+' '+f1(y)+'l9 -4.500v9zM'+f1(XS-.8)+' '+f1(y)+'l-9 -4.500v9z" fill="#c9d5ff"/>';
      [[xa,ya],[XS,yb]].forEach(function(p){ t+='<circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="'+ech(3.2,4.4)+'" fill="#2445c7" stroke="#fff" stroke-width="1.600"/>'; });
      t+=pastille((xa+XS)/2,y-(fo+12)/2,(W>=780?'partie qui vibre'+NB+': ':'')+'L = '+nb(lon(n),1)+NB+'cm','#2445c7',fo,'m');
      /* les cases */
      [3,5,7,9,12].concat(n&&[3,5,7,9,12].indexOf(n)<0?[n]:[]).forEach(function(z){
        x=(xf(z-1)+xf(z))/2; if(z===n) x=Math.min(x,xf(n)-ech(9,10)); else if(n && Math.abs(x-(xf(n-1)+xf(n))/2)<ech(18,17) || (n && Math.abs(x-xf(n))<9)) return;
        t+='<text x="'+f1(x)+'" y="'+f1(yc+dem(x)+ech(15,18))+'" text-anchor="middle" font-size="'+(z===n?ech(12.5,14):ech(11,12.5))+'" font-weight="'+(z===n?700:500)+'" fill="'+(z===n?'#ffffff':'#b4c1ea')+'" '+FONTE+'>'+z+'</text>';
      });
      /* la tension, reliée à sa clé */
      x=xm(c); var yk=yc+s*(dt(x)+ech(21,33)), yt=s<0?8:Hg-(fo+12)-ech(3,-2), be=s<0?yt+fo+12:yt;
      t+='<path d="M'+f1(x)+' '+f1(yk)+'V'+f1(be)+'" stroke="#7be0b6" stroke-width="1.700"/><circle cx="'+f1(x)+'" cy="'+f1(yk)+'" r="2.600" fill="#7be0b6"/>'+pastille(6,yt,'T = '+T+NB+'N','#0c6b4b',fo);
      if((X0-8)*.28-ech(11.5,21)>6){ var jo=(X0-8)*.28-ech(11.5,21), v=Math.min(4,jo*.38), m=ech(11.5,21)/2+(jo-v)/2, yo=yc+s*(dt(x)+ech(12,20)), g=' '+f1(yo-v)+'l'; t+='<path d="M'+f1(x-m)+g+'-'+f1(v)+' '+f1(v)+'l'+f1(v)+' '+f1(v)+'M'+f1(x+m)+g+f1(v)+' '+f1(v)+'l-'+f1(v)+' '+f1(v)+'" fill="none" stroke="#7be0b6" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/>'; }
      gCo.innerHTML=t;
      gF.innerHTML=pastille(W-8,8,'f₁ = '+nb(frq(n,T,c),1)+NB+'Hz','#b4500f',ech(13,16),'d');
      /* l'aide, tant que le doigt n'est pas posé */
      x=X0+ech(20,28); y=yc-dem(X0)-ech(30,36);
      gAide.innerHTML=n?'':'<path d="M'+f1(x)+' '+f1(y)+'h'+ech(22,30)+'" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/><path d="M'+f1(x+ech(20,27))+' '+f1(y-5)+'l9 5l-9 5z" fill="#fff"/><text x="'+f1(x+ech(34,44))+'" y="'+f1(y+4.5)+'" font-size="'+ech(12,13.5)+'" font-weight="600" fill="#fff" '+FONTE+'>'+(q<.4?'Fais glisser':'Fais glisser le doigt')+'</text>';
      jeu.setAttribute('aria-label','Guitare vue de face. Corde de '+C[c].n+', '+(n?'doigt à la case '+n:'corde entière')+'. La partie qui vibre mesure '+nb(lon(n),1)+' centimètres. Tension : '+T+' newtons. Fréquence fondamentale : '+nb(frq(n,T,c),1)+' hertz.');
    }

    /* ============ la vibration ============ */
    var A=0, anim=0, t0=0, vu=true, dernier=0;
    function amplitude(a,t){
      A=a; if(!voile) return; var e=C[c].d*kE, k=Math.min(1,a/(.5*e+1.6));
      voile.setAttribute('transform','scale(1 '+Math.max(.01,a+e*.35*k).toFixed(3)+')'); voile.setAttribute('opacity',k.toFixed(3));
      plein.setAttribute('opacity',(1-(CALME?.25:.86)*k).toFixed(3)); bouts.setAttribute('opacity',k.toFixed(3));
      fan.setAttribute('transform','scale(1 '+(a*Math.cos(t/21)||.01).toFixed(3)+')'); fan.setAttribute('opacity',CALME?0:(.34*k).toFixed(3));
    }
    function boucle(t){
      anim=0; if(!vu||document.hidden){ t0=0; phi=phiB; laCle(); amplitude(0,0); gMe.firstChild.setAttribute('opacity',1); return; }
      var encore=false, d=Math.min(50,t-dernier||16); dernier=t;
      if(phi!==phiB){ phi+=(phiB-phi)*Math.min(1,d/90); if(Math.abs(phi-phiB)<.01) phi=phiB; else encore=true; laCle(); }
      if(t0){ var u=t-t0, a=A0*Math.exp(-u/620); if(a<.12){ a=0; t0=0; } else encore=true; amplitude(a,t);
        var m=u<90?u/90:Math.max(0,1-(u-90)/260); gMe.style.transform='translate('+f1(xi()+3*m)+'px,'+f1(yv(c,xi())-C[c].d*kE/2+ech(8,13)*m)+'px)'; }
      if(encore) anim=requestAnimationFrame(boucle);
    }
    function lance(){ if(!anim){ dernier=performance.now(); anim=requestAnimationFrame(boucle); } }
    function pince(){
      var T=TE.val(), f=frq(n,T,c), d=guiJoue(f,10/lon(n));
      if(d) montre(pin,Math.min(2.2,d));
      dis(); if(CALME) return;
      t0=performance.now(); lance();
    }

    /* ============ le carnet ============ */
    function fac(r1){ if(Math.abs(r1-1)<1e-6) return '<i>inchangée</i>'; return '<b>'+(r1>1?'×'+NB+nb(r1,2):'÷'+NB+nb(1/r1,2))+'</b>'; }
    function val(p,petit){ return '<span class="gui-v">'+p+'</span>'+(petit?'<small>'+petit+'</small>':''); }
    function egal(x){ return '<span class="gui-eg">'+rac(x)+' = </span>'; }
    var etat=-1;
    function carnet(){
      var T=TE.val(), k=C[c], o=C[DEP.c], ch=[n!==DEP.n,T!==DEP.T,c!==DEP.c], nc=ch.filter(Boolean).length;
      function vL(z){ return val(nb(lon(z),1)+NB+'cm'); }
      function vT(z){ return val(egal(z)+nb(Math.sqrt(z),2),'T = '+z+NB+'N'); }
      function vM(z){ return val(egal(nb(z,3))+nb(Math.sqrt(z),3),'μ = '+nb(z,3)+NB+'g par mètre'); }
      function vF(z){ return val(nb(z,1)+NB+'Hz'); }
      var f0=o.f, f=frq(n,T,c);
      [[vL(DEP.n),vL(n),lon(n)/65],[vT(DEP.T),vT(T),Math.sqrt(T/DEP.T)],[vM(o.m),vM(k.m),Math.sqrt(k.m/o.m)],[vF(f0),vF(f),f/f0]].forEach(function(z,i){
        var l=LI[i].children; l[1].innerHTML=z[0]; l[2].innerHTML=z[1]; l[3].innerHTML=fac(z[2]);
        LI[i].classList.toggle('gui-on',nc===1&&(i===3||ch[i])); LI[i].classList.toggle('gui-ch2',nc>1&&i<3&&ch[i]);
      });
      if(nc!==etat){
        etat=nc; car.classList.toggle('gui-deux',nc>1); avb.classList.toggle('ghost',nc<2); avb.textContent=nc<2?'↺ Corde de départ':'↺ Revenir à la corde de départ';
        avt.innerHTML=!nc?'C’est la corde de départ. Change <b>un seul</b> réglage, puis compare les deux lignes en couleur.':nc===1?'Un seul réglage a changé. Compare les deux lignes en couleur.':'Tu as changé '+(nc===2?'deux':'trois')+' réglages'+NB+': impossible de savoir lequel agit.';
      }
    }
    function dis(){ voix.textContent='Corde de '+C[c].n+', '+nb(lon(n),1)+' centimètres, '+TE.val()+' newtons : '+nb(frq(n,TE.val(),c),1)+' hertz.'; }

    /* ============ les gestes ============ */
    function suit(){                                                    /* la corde a changé */
      BC.forEach(function(b,i){ b.setAttribute('aria-pressed',i===c?'true':'false'); });
      if(W){ peintCorde(); peintJeu(); } carnet();
    }
    function place(k){ if(k===n) return; n=k; LO.pose(k); peintJeu(); carnet(); }
    function depart(){ c=DEP.c; n=DEP.n; LO.pose(n); TE.pose(DEP.T); phiB=0; if(CALME) phi=0; suit(); pince(); }
    LO.entree.addEventListener('input',function(){ if(LO.val()!==n){ n=LO.val(); peintJeu(); carnet(); } });
    function tend(){ phiB=(TE.val()-110)/50*Math.PI*2; if(CALME){ phi=phiB; laCle(); } else lance(); peintCotes(); carnet(); }
    TE.entree.addEventListener('input',tend);
    [LO,TE].forEach(function(x){ x.entree.addEventListener('change',function(){ pince(); }); });

    var ge=null;
    function ou(e){ var b=jeu.getBoundingClientRect(); return {x:(e.clientX-b.left)*W/b.width, y:(e.clientY-b.top)*H/b.height}; }
    function plusPres(x){ var i,m=0; for(i=1;i<=12;i++) if(Math.abs(xd(i)-x)<Math.abs(xd(m)-x)) m=i; return m; }
    function corde(p,large){ var i=Math.round((p.y-yc)/pas(Math.max(X0,p.x))+2.5); if(large && Math.abs(p.y-yv(c,p.x))<.9*pas(p.x)) i=c; return Math.max(0,Math.min(5,i)); }
    function laQuelle(p){ var i=p.y<yc?0:3; C.forEach(function(k,j){ if((j<3)===(p.y<yc) && Math.abs(xm(j)-p.x)<Math.abs(xm(i)-p.x)) i=j; }); return i; }
    function surDoigt(p){ if(!n && p.x<X0-ech(8,13)) return false; var y=n?yv(c,xd(n)):yc-dem(X0)-12; return Math.abs(p.x-xd(n)-(y-p.y>0?(y-p.y)*.1:0))<Math.max(24,dl*.9) && p.y<y+22 && p.y>y-lgD-16; }
    function surMed(p){ var y=yv(c,xi()); return Math.abs(p.x-xi())<ech(14,20) && p.y>y-ech(26,40) && p.y<y+8; }
    function zone(p){ if(p.y>Hg) return ''; if(surMed(p)) return 'media'; if(surDoigt(p)) return 'doigt'; if(p.x<X0) return 'cle'; var a=Math.abs(p.y-yc)<dem(p.x)+12; return a&&p.x<=xf(13)?'manche':(a&&p.x>xf(15)&&p.x<XS+10)||Math.pow(p.x-Xh,2)+Math.pow(p.y-yc,2)<1.6*R*R?'caisse':''; }
    jeu.addEventListener('pointerdown',function(e){
      if(ge||e.button>0) return; var p=ou(e), z=zone(p); if(!z) return;
      ge={i:e.pointerId,x:p.x,y:p.y,z:z,n:n,T:TE.val(),d:z==='doigt'?xd(n)-p.x:0,b:false};
    });
    jeu.addEventListener('pointermove',function(e){
      var p=ou(e); if(!ge){ jeu.style.cursor={doigt:'grab',manche:'pointer',caisse:'pointer',cle:'pointer',media:'pointer'}[zone(p)]||''; return; }
      if(e.pointerId!==ge.i) return;
      if(!ge.b && Math.abs(p.x-ge.x)>5 && (ge.z==='doigt'||ge.z==='manche')){ ge.b=true; jeu.style.cursor='grabbing'; try{ jeu.setPointerCapture(e.pointerId); }catch(x){} }
      /* la clé choisie se tourne aussi du doigt : 5 N tous les 9 points, vers la droite on tend */
      if(!ge.b && ge.z==='cle' && Math.abs(p.x-ge.x)>6 && laQuelle({x:ge.x,y:ge.y})===c){ ge.b=true; jeu.style.cursor='ew-resize'; try{ jeu.setPointerCapture(e.pointerId); }catch(x){} }
      if(ge.b && ge.z==='cle'){ var T=Math.max(60,Math.min(160,ge.T+5*Math.round((p.x-ge.x)/9))); if(T!==TE.val()){ TE.pose(T); tend(); } }
      else if(ge.b) place(plusPres(p.x+ge.d));
    });
    function lache(e,annule){
      if(!ge||e.pointerId!==ge.i) return; var g=ge, p=ou(e); ge=null; jeu.style.cursor='';
      if(g.b){ if(n!==g.n||TE.val()!==g.T) pince(); return; }
      if(annule||Math.abs(p.y-g.y)>10||Math.abs(p.x-g.x)>10) return;
      var i=corde(p,e.pointerType==='touch');
      if(g.z==='media') pince();
      else if(g.z==='caisse'){ if(i!==c){ c=i; suit(); } pince(); }
      else if(g.z==='manche'){ if(i!==c){ c=i; suit(); pince(); } else { for(i=1;i<12&&xf(i)<p.x;i++); if(i!==n) place(i); pince(); } }
      else if(g.z==='cle'){ i=laQuelle(p); if(i!==c){ c=i; suit(); pince(); } }
    }
    jeu.addEventListener('pointerup',function(e){ lache(e); });
    jeu.addEventListener('pointercancel',function(e){ lache(e,1); });

    /* ============ la taille, la visibilité ============ */
    function taille(){ var l=cadre.clientWidth; if(!l) return; l=Math.round(Math.max(290,Math.min(900,l))); if(l===W) return; mes(l); decor(); scene(); peintCorde(); peintJeu(); }
    taille(); if(!W){ mes(800); decor(); scene(); } suit();
    if(window.ResizeObserver) new ResizeObserver(function(){ requestAnimationFrame(taille); }).observe(cadre); else window.addEventListener('resize',taille);
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ vu=e[e.length-1].isIntersecting; }).observe(cadre);
  };

  /* ============================================================
     decibels — les treize petits objets de l'échelle
     Une seule image pour tous (t2c1-objets-sonores.webp, fabriquée hors du
     dépôt) : un seul téléchargement par élève. Chaque objet tient dans un
     carré de 96, posé sur la ligne y = 90. ECH_IMG : place de l'objet dans
     l'image (x, y, largeur, hauteur).
     ============================================================ */
  var ECH_SRC=(function(){ var s=document.currentScript, u=s&&s.src||''; return u.indexOf('js/son-atelier.js')<0?'../assets/':u.slice(0,u.indexOf('js/son-atelier.js')); })()+'img/es/1re-es-t2-c1/t2c1-objets-sonores.webp';
  var ECH_TOUT=[850,1114], ECH_IMG={0:[6,6,260,270], 10:[558,557,270,199], 20:[6,813,270,187], 30:[272,6,266,270], 40:[6,557,270,250], 50:[544,6,131,270], 60:[282,557,270,210], 70:[6,282,270,269], 80:[558,813,270,111], 90:[282,813,270,186], 100:[282,282,270,267], 110:[6,1006,270,102], 120:[558,282,270,252]};
  function echDessin(n){
    var b=ECH_IMG[n], k=Math.min(74/Math.sqrt(b[2]*b[3]),96/b[2],86/b[3]), l=b[2]*k, h=b[3]*k;
    return (n===20?'':'<ellipse cx="48" cy="89.500" rx="'+(l*.46).toFixed(1)+'" ry="3" fill="#0b1130" opacity=".28"/>')
      +'<svg x="'+(48-l/2).toFixed(1)+'" y="'+(90-h).toFixed(1)+'" width="'+l.toFixed(1)+'" height="'+h.toFixed(1)+'" viewBox="'+b.join(' ')+'"><image href="'+ECH_SRC+'" width="'+ECH_TOUT[0]+'" height="'+ECH_TOUT[1]+'"/></svg>';
  }
  /* le dessin n, en SVG autonome */
  function echObjet(n,at){ return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"'+(at||'')+'>'+echDessin(n)+'</svg>'; }

  /* ============================================================
     decibels — l'échelle à deux graduations, version du 31/12/2026
     ------------------------------------------------------------
     De haut en bas : « Dans la vraie vie » (l'objet le plus proche), la
     console graduée de 0 à 120 dB et ses objets, « Pour tes oreilles »
     (repères de l'INRS et cadran de 8 heures), les boutons.
     · data-mini : la console et trois boutons, sans les deux encarts.
     · L'intensité I reste exacte ; seul l'affichage est arrondi.
     · L'<input type=range> est transparent, posé sur la console : il sert
       au clavier et aux lecteurs d'écran, le doigt passe par le cadre.
     ============================================================ */
  /* nom · après « plus fort » ou « moins fort » · précision */
  var ECH_VIE={
    0:['Le son le plus faible qu’on entende','que le son le plus faible qu’on entende','dans une pièce très calme'],
    10:['Une respiration calme','qu’une respiration calme','tout près, dans une chambre très calme'],
    20:['Des feuilles qui bougent','que des feuilles qui bougent','un vent léger, à quelques mètres'],
    30:['Un chuchotement','qu’un chuchotement','à un ou deux mètres'],
    40:['Une bibliothèque','que dans une bibliothèque','au milieu de la salle de lecture'],
    50:['Un réfrigérateur','qu’un réfrigérateur','à un mètre, quand son moteur tourne'],
    60:['Une conversation','qu’une conversation','à un mètre'],
    70:['Un aspirateur','qu’un aspirateur','à un mètre'],
    80:['Une cantine bruyante','que dans une cantine bruyante','au milieu de la salle'],
    90:['Une tondeuse à gazon','qu’une tondeuse à gazon','quand on la pousse'],
    100:['Un concert','qu’à un concert','près de la scène'],
    110:['Une tronçonneuse','qu’une tronçonneuse','quand on la tient'],
    120:['Une sirène tout près','qu’une sirène tout près','c’est le seuil de douleur']
  };
  var echNum=0;

  /* la durée sans danger dans une journée, en secondes : 8 h à 80 dB, divisée par 2 tous les 3 dB */
  function echDuree(L){ return 28800*Math.pow(2,(80-L)/3); }
  /* la même, arrondie à une durée simple à dire ; « environ » dès que ce n'est pas le compte exact */
  function echDit(L){
    if(L<80) return 'toute la journée'; if(L>=120) return 'aucune'; if(L>115) return 'quelques secondes';
    var S=[8,6+1/3,5,4,3+1/6,2.5,2].map(function(x){ return x*3600; }).concat([95,75,60,45,40,30,25,20,15,12,9,7.5,6,5,4,3,2.5,2,1.5].map(function(x){ return x*60; }),[70,60,45,35,30,20,15,10]);
    var t=echDuree(L), s=S[0], h, m, r;
    S.forEach(function(x){ if(Math.abs(Math.log(x/t))<Math.abs(Math.log(s/t))) s=x; });
    s=Math.round(s); h=Math.floor(s/3600); m=Math.floor(s%3600/60); r=s%60;
    var d=h?h+NB+'h'+(m?NB+(m<10?'0':'')+m:''):m?m+NB+'min'+(r?NB+r:''):r+NB+'s';
    return (Math.abs(s/t-1)<.001?'':'environ ')+d;
  }
  /* 0 : aucun risque · 1 : fatigant · 2 et 3 : selon la durée · 4 : seuil de douleur */
  function echZone(L){ return L<70?0:L<80?1:L<100?2:L<120?3:4; }

  AT.decibels=function(h){
    var mini=h.hasAttribute('data-mini'), u='ech'+(echNum++), ZL=['#3fd08c','#f4cf47','#ff9a3d','#ff5140'], MAJ=[0,40,60,80,100,120], TOUS=[0,10,20,30,40,50,60,70,80,90,100,110,120];
    var I=1e-6, Lv=60, anim=null, W=0, g={};
    h.classList.add('ech'); if(mini) h.classList.add('ech-mini');

    /* ---------- encart du haut ---------- */
    var vie, scene, nom, pre, gd, fl1, ore, zt, zs, val, cad, fl2, bad, zVu=-1, oVu=-1;
    if(!mini){
      vie=el('div','ech-vie'); scene=el('div','ech-scene'); vie.appendChild(scene);
      var vt=el('div','ech-vt'); vt.appendChild(el('p','ech-sur','Dans la vraie vie')); nom=el('p','ech-nom'); pre=el('p','ech-pre'); vt.appendChild(nom); vt.appendChild(pre); vie.appendChild(vt); gd=el('p','ech-gd'); gd.setAttribute('aria-hidden','true'); vie.appendChild(gd);
      fl1=el('i','ech-fl'); vie.appendChild(fl1); h.appendChild(vie);
    }

    /* ---------- la console ---------- */
    var cadre=el('div','ech-cadre'), R=el('input','ech-in'), s=sv('svg',{'class':'ech-s',role:'img'});
    R.type='range'; R.min=0; R.max=120; R.step=1; R.value=60; R.setAttribute('aria-label','Niveau d’intensité sonore, en décibels');
    cadre.appendChild(R); cadre.appendChild(s); h.appendChild(cadre);

    /* ---------- encart du bas ---------- */
    if(!mini){
      ore=el('div','ech-ore'); fl2=el('i','ech-fl ech-fl2'); ore.appendChild(fl2);
      bad=el('div','ech-bad'); ore.appendChild(bad);
      var ot=el('div','ech-ot'); ot.appendChild(el('p','ech-sur','Pour tes oreilles')); zt=el('p','ech-nom'); zs=el('p','ech-pre'); ot.appendChild(zt); ot.appendChild(zs); ore.appendChild(ot);
      var du=el('div','ech-du'), dt=el('div','ech-dt'); dt.appendChild(el('p','ech-dl','Durée sans danger<br>dans une journée')); val=el('p','ech-dv'); dt.appendChild(val);
      cad=sv('svg',{'class':'ech-cad',viewBox:'0 0 104 104',role:'img'}); du.appendChild(dt); du.appendChild(cad); ore.appendChild(du);
      ore.appendChild(el('p','ech-src','Repères de l’INRS pour une journée.')); h.appendChild(ore); cadran();
    }

    /* ---------- les boutons ---------- */
    var bs=el('div','ech-bt'), dit=el('p','at-dit ech-dit'); dit.setAttribute('role','status');
    function groupe(t,q){
      var d=el('div','ech-gr'); d.setAttribute('role','group'); d.setAttribute('aria-label',t); d.appendChild(el('span','ech-lb',t+NB+':'));
      q.forEach(function(k){ var div=k<1, n=div?Math.round(1/k):k, b=bouton((div?'÷':'×')+NB+n,function(){ fois(k); },'btn ghost ech-b'); b.setAttribute('aria-label',(div?'Diviser':'Multiplier')+' l’intensité par '+n); d.appendChild(b); });
      bs.appendChild(d);
    }
    if(mini) groupe('Intensité',[2,10]); else { groupe('Multiplier l’intensité',[2,10,100]); groupe('Diviser',[.5,.1]); }
    bs.appendChild(bouton('↺'+NB+'revenir à 60'+NB+'dB',function(){ I=1e-6; va(); ecrit('Te revoilà à 60'+NB+'dB'+NB+': une conversation.'); },'btn ghost ech-b ech-re'));
    if(mini) bs.appendChild(dit); h.appendChild(bs); if(!mini) h.appendChild(dit);
    var AIDE='Glisse la poignée, ou touche un objet.', TIERS='3'+NB+'dB de plus'+NB+': la durée est divisée par'+NB+'2.';
    function ecrit(t,c){ dit.setAttribute('aria-live',c?'polite':'off'); if(dit.lu!==t){ dit.lu=t; dit.innerHTML='<span>'+t+'</span>'; } dit.className='at-dit ech-dit'+(c?' '+c:''); }
    function niv(x){ return 10*Math.log10(x/1e-12); }
    function fois(k){
      var J=I*k, a=niv(I), n=k<1?'÷'+NB+Math.round(1/k):'×'+NB+k;
      if(J>1.0001) return ecrit('L’échelle s’arrête à 120'+NB+'dB, le seuil de douleur. '+(mini?'Reviens à 60'+NB+'dB.':'Divise l’intensité, ou reviens à 60'+NB+'dB.'),'ech-bute');
      if(J<.9999e-12) return ecrit('L’échelle commence à 0'+NB+'dB, le son le plus faible qu’on entende. Multiplie l’intensité, ou reviens à 60'+NB+'dB.','ech-bute');
      I=J; va(); ecrit('Intensité <b>'+n+'</b>'+NB+': le niveau passe de <b>'+nb(a)+'</b> à <b>'+nb(niv(I))+NB+'dB</b>.','ech-res');
    }

    /* ---------- le dessin de la console ---------- */
    function X(L){ return g.x0+(g.x1-g.x0)*L/120; }
    function decor(){
      var c=W<500, p, L, k, t='', P='url(#'+u+'-';
      g={c:c, x0:c?23:40}; g.x1=W-g.x0; g.pas=(g.x1-g.x0)/12; p=g.pas/10; g.tous=g.pas>=36; g.ob=g.tous?Math.min(mini?36:48,g.pas-4):Math.min(36,2*g.pas-2);
      g.fort=g.tous?1.32:1.2; g.yo=Math.ceil(g.ob*g.fort*.94)+4;
      /* rangées de la face avant : légende, nombres en dB, bande lumineuse (haut, bas), nombres en W·m⁻², étiquette de l'intensité, légende, bas */
      var f0=g.yo+4, a=mini?c?[15,35,47,75,97,116,143,150]:[13,32,43,70,90,107,111,122]:c?[17,41,56,90,116,141,172,181]:[17,41,56,90,116,141,146,160];
      g.f0=f0; g.y=a.map(function(v){ return f0+v; }); var H=g.y[7]+(mini&&!c?7:10), y=g.y, bas=y[7], b0=y[2], b1=y[3];
      s.setAttribute('viewBox','0 0 '+W+' '+H); s.style.height=H+'px';
      function gr(id,l,v){ return '<linearGradient id="'+u+'-'+id+'"'+(v?' x2="0" y2="1"':'')+'>'+l.split(' ').map(function(x){ x=x.split('@'); return '<stop offset="'+x[1]+'" stop-color="'+x[0]+'"'+(x[2]!=null?' stop-opacity="'+x[2]+'"':'')+'/>'; }).join('')+'</linearGradient>'; }
      t='<defs>'+gr('fa','#33416b@0 #1c2750@.16 #141c3d@.8 #0e1530@1',1)+gr('to','#8b9ac4@0 #4d5d8e@1',1)+gr('om','#161f33@0@.34 #161f33@1@0',1)+gr('ec','#ffffff@0@.09 #ffffff@.5@.02 #ffffff@1@.07')
        +gr('ca','#6b7892@0 #f7f9fc@.09 #d3dae7@.3 #a3aec2@.46 #c3cbd8@.54 #eef1f6@.74 #ffffff@.9 #56627a@1')+gr('cv','#ffffff@0@.6 #ffffff@.2@0 #161f33@.8@0 #161f33@1@.4',1)
        +'<clipPath id="'+u+'-cl"><rect x="0" y="'+b0+'" width="10" height="'+(b1-b0)+'"/></clipPath></defs>';
      /* la caisse : ombre, dessus, face, vis */
      t+='<path d="M8 '+(bas-3)+'H'+(W-8)+'L'+(W-16)+' '+(bas+9)+'H16z" fill="'+P+'om)"/><path d="M12 '+(f0-10)+'H'+(W-12)+'L'+W+' '+f0+'H0z" fill="'+P+'to)"/>'
        +'<path d="M0 '+f0+'H'+W+'V'+(bas-7)+'q0 7 -7 7H7q-7 0 -7 -7z" fill="'+P+'fa)"/><path d="M0 '+f0+'H'+W+'V'+(bas-7)+'q0 7 -7 7H7q-7 0 -7 -7z" fill="'+P+'ec)"/><path d="M0 '+(f0+.7)+'H'+W+'" stroke="#cdd7f3" stroke-width="1.4"/><path d="M6 '+(bas-.7)+'H'+(W-6)+'" stroke="#060a1c" stroke-width="1.4"/>';
      [[9,f0+9],[W-9,f0+9],[9,bas-9],[W-9,bas-9]].forEach(function(v,i){ t+='<g transform="translate('+v[0]+' '+v[1]+') rotate('+(i*37+20)+')"><circle r="3.4" fill="#8b97b8"/><circle r="3.4" cy=".5" fill="#4a5677"/><path d="M-2.3 0H2.3" stroke="#0e1530" stroke-width="1.1"/></g>'; });
      /* la bande lumineuse : une case par décibel (deux sur un petit écran), allumée jusqu'au niveau choisi */
      var pas=p>=4.2?1:2, cases=['','','',''], m=c?3:4;
      for(L=0;L<120;L+=pas) cases[Math.min(3,echZone(L))]+='M'+(X(L)+.6).toFixed(2)+' '+(b0+m)+'h'+(p*pas-1.2).toFixed(2)+'v'+(b1-b0-2*m)+'h-'+(p*pas-1.2).toFixed(2)+'z';
      t+='<rect x="'+(g.x0-7)+'" y="'+b0+'" width="'+(g.x1-g.x0+14)+'" height="'+(b1-b0)+'" rx="6" fill="#050818" stroke="#3a4876" stroke-width="1"/>'
        +'<g opacity=".2">'+cases.map(function(d,i){ return '<path d="'+d+'" fill="'+ZL[i]+'"/>'; }).join('')+'</g><g clip-path="'+P+'cl)">'+cases.map(function(d,i){ return '<path d="'+d+'" fill="'+ZL[i]+'"/>'; }).join('')+'<rect x="'+g.x0+'" y="'+(b0+m)+'" width="'+(g.x1-g.x0)+'" height="'+(b1-b0-2*m)*.36+'" fill="#fff" opacity=".22"/></g>';
      /* graduations */
      var fin='', gros=''; for(L=0;L<=120;L+=5){ var q=X(L).toFixed(1); if(L%10) fin+='M'+q+' '+(b0-1)+'v-3M'+q+' '+(b1+1)+'v3'; else gros+='M'+q+' '+(b0-1)+'v-6M'+q+' '+(b1+1)+'v6'; }
      t+='<path d="'+fin+'" stroke="#8fa0cf" stroke-width="1"/><path d="'+gros+'" stroke="#e6ecff" stroke-width="1.5"/>';
      /* légendes et nombres */
      t+='<text class="ech-lg" x="'+(g.x0-6)+'" y="'+y[0]+'">niveau d’intensité sonore L (dB)</text><text class="ech-lg" x="'+(g.x0-6)+'" y="'+y[6]+'">intensité I (W·m⁻²)</text><g></g><g></g><g></g>';
      /* la poignée, puis ses deux étiquettes */
      var lp=c?40:46, h0=b0-(mini?5:8), hp=b1-b0-2*(h0-b0), dt=(c?[9,13]:[10,14,18]), st=dt.map(function(v){ return -v; }).concat(dt); g.lp=lp;
      t+='<g class="ech-poi"><rect x="'+(-lp/2+1)+'" y="'+(h0+3)+'" width="'+(lp+4)+'" height="'+(hp-.5)+'" rx="7" fill="#02040e" opacity=".55"/><rect class="ech-foc" x="'+(-lp/2-4)+'" y="'+(h0-4)+'" width="'+(lp+8)+'" height="'+(hp+8)+'" rx="10" fill="none" stroke="#ffd76a" stroke-width="3"/>'
        +'<rect x="'+(-lp/2)+'" y="'+h0+'" width="'+lp+'" height="'+hp+'" rx="6" fill="'+P+'ca)"/><rect x="'+(-lp/2)+'" y="'+h0+'" width="'+lp+'" height="'+hp+'" rx="6" fill="'+P+'cv)"/><rect x="'+(-lp/2+.6)+'" y="'+(h0+.6)+'" width="'+(lp-1.2)+'" height="'+(hp-1.2)+'" rx="5.4" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.1"/>'
        +'<path d="'+st.map(function(v){ return 'M'+v+' '+(h0+7)+'v'+(hp-14); }).join('')+'" stroke="#4a566e" stroke-opacity=".6" stroke-width="1.3" stroke-linecap="round"/><path d="'+st.map(function(v){ return 'M'+(v+1.2)+' '+(h0+7)+'v'+(hp-14); }).join('')+'" stroke="#fff" stroke-opacity=".9" stroke-width=".9" stroke-linecap="round"/>'
        +'<path d="M-4.5 '+(h0+1)+'h9v'+(hp-2)+'h-9z" fill="#161f33"/><path d="M0 '+(h0-9)+'V'+(y[5]-8)+'" stroke="#fff" stroke-width="2.4"/></g>'
        +'<g class="ech-et"><rect/><text/></g><g class="ech-et"><rect/><text/></g>';
      s.innerHTML=t;
      var e=s.children, n=e.length; g.et=[e[n-2],e[n-1]]; g.poi=e[n-3]; var gO=e[n-4], gI=e[n-5], gL=e[n-6]; g.clip=s.querySelector('clipPath rect'); g.lgI=e[n-7]; g.cote='';
      g.nL=[]; g.nI=[]; g.ob2={};
      TOUS.forEach(function(L){
        var fortL=MAJ.indexOf(L)>=0, x=X(L), w=sv('text',{'class':'ech-n'+(fortL?' ech-nf':''),x:x,y:y[1],'text-anchor':'middle'},String(L));
        if(g.pas>=31||L%20===0){ gL.appendChild(w); g.nL.push({x:x,d:[0,6,10,14][String(L).length],e:w}); }
        if(g.pas>=44||L%(g.pas<19?40:20)===0){ w=sv('text',{'class':'ech-n'+(fortL?' ech-nf':''),x:x,y:y[4],'text-anchor':'middle'}); puis(w,'',L/10-12,''); gI.appendChild(w); g.nI.push({x:x,d:L===120?6:18,e:w}); }
        /* l'objet, posé sur le dessus de la caisse */
        var o=sv('g',{'class':'ech-o'}), i=sv('g',{transform:'translate(-48 -90)'}); i.innerHTML=echDessin(L); o.appendChild(sv('title',{},ECH_VIE[L][0]+NB+': '+L+NB+'dB')); o.appendChild(i); gO.appendChild(o); g.ob2[L]={e:o,x:x,f:fortL};
      });
      oVu=-1; pose(Lv); texte();
    }
    /* « 2,0 × 10⁻⁶ W·m⁻² » avec de vrais exposants relevés */
    function puis(t,m,e,un){
      t.textContent=''; function sp(x,c,d){ var q=sv('tspan',c?{'class':c}:{},x); if(d) q.setAttribute('dy',d); t.appendChild(q); }
      if(e===0){ sp((m?m.replace(/ ?×.*$/,''):'1')+(un?NB+'W·m':'')); }
      else { sp(m+'10'); sp('−'+(-e),'ech-ex',-6); if(un) sp(NB+'W·m','',6); }
      if(un) sp('−2','ech-ex',-6);
    }
    function ecrI(){ var q=puiss(I), m=nb(q.m,1); return {m:m==='1,0'?'':m+NB+'×'+NB,e:q.e}; }

    /* ---------- placer : la poignée, la lumière, les étiquettes, le cadran ---------- */
    function pose(L){
      Lv=L; if(!W) return; var x=X(L);
      g.poi.setAttribute('transform','translate('+x.toFixed(2)+' 0)'); g.clip.setAttribute('width',Math.max(0,x).toFixed(2));
      g.et.forEach(function(e,k){
        var w=e.lw||60, cx=Math.max(w/2+2,Math.min(W-w/2-2,x)), nn=k?g.nI:g.nL; if(e.cx===cx&&e.vw===w) return; e.cx=cx; e.vw=w;
        e.setAttribute('transform','translate('+cx.toFixed(2)+' 0)');
        nn.forEach(function(q){ var v=(k?Math.abs(q.x-x)<q.d+5:Math.abs(q.x-cx)<w/2+q.d+2)?'0':'1'; if(q.v!==v){ q.v=v; q.e.setAttribute('opacity',v); } });
        /* la légende de l'intensité laisse la place à son étiquette */
        if(k&&!g.c){ var d=cx-w/2<g.x0+136?'end':'start'; if(d!==g.cote){ g.cote=d; g.lgI.setAttribute('text-anchor',d); g.lgI.setAttribute('x',d==='end'?g.x1+6:g.x0-6); } }
      });
      if(mini) return;
      fl1.style.transform=fl2.style.transform='translateX('+Math.max(14,Math.min(W-14,x)).toFixed(1)+'px)';
      if(cad) secteur(L);
    }
    function etiquette(k,ecrire){
      var e=g.et[k], y=g.y, hh=mini?22:27, yc=k?y[5]:y[1]-(mini?4.5:5.5), t=e.children[1], w, y0=yc-hh/2;
      t.setAttribute('text-anchor','middle'); t.setAttribute('y',yc+(k?6:5.8)); ecrire(t);
      w=t.getComputedTextLength(); if(!w) w=t.textContent.length*8.4; w=Math.round(w)+18; e.lw=w; e.cx=null;
      var r=e.children[0]; r.setAttribute('x',-w/2); r.setAttribute('y',y0); r.setAttribute('width',w); r.setAttribute('height',hh); r.setAttribute('rx',6);
    }

    /* ---------- écrire : tout ce qui dépend du niveau choisi ---------- */
    function texte(){
      var L=Math.round(niv(I)), q=ecrI(), n=10*Math.ceil(L/10-.5), v=ECH_VIE[n], z=echZone(L), qui=L===n?v[0]:n===0?'À peine audible':L>n?'Un peu plus fort '+v[1]:'Un peu moins fort '+v[1];
      R.value=L; R.setAttribute('aria-valuetext',L+' décibels, soit '+(q.m?q.m.replace('×','fois'):'')+(q.e?'10 puissance moins '+(-q.e):'1')+' watt par mètre carré. '+qui);
      if(W){
        etiquette(0,function(t){ t.textContent=nb(L)+NB+'dB'; }); etiquette(1,function(t){ puis(t,q.m,q.e,1); });
        s.setAttribute('aria-label','Échelle de 0 à 120 décibels. Le curseur est à '+L+' décibels, soit une intensité de '+(q.m?q.m.replace('×','fois'):'')+(q.e?'10 puissance moins '+(-q.e):'1')+' watt par mètre carré.');
        if(oVu!==n){ oVu=n; TOUS.forEach(function(k){
          var o=g.ob2[k], ici=k===n, vu=g.tous||k%20===0, k1=g.ob/96*(ici?g.fort:g.tous&&!o.f?.88:vu?1:.4);
          var masque=!ici&&(!vu||(!g.tous&&n%20&&Math.abs(k-n)===10));
          o.e.style.transform='translate('+o.x.toFixed(1)+'px,'+g.yo+'px) scale('+k1.toFixed(3)+')'; o.e.style.opacity=masque?0:1;
        }); }
      }
      if(mini){ g.vie=L+NB+'dB'+NB+': '+qui.charAt(0).toLowerCase()+qui.slice(1)+'.'; return; }
      if(vie.lu!==n){ vie.lu=n; scene.innerHTML=echObjet(n,' aria-hidden="true"'); }
      nom.textContent=qui; pre.textContent=L===n?v[2]:'Repère'+NB+': '+n+NB+'dB'; gd.innerHTML='<b>'+L+'</b>'+NB+'dB';
      if(z!==zVu){
        zVu=z; ore.setAttribute('data-z',z); bad.innerHTML=badge(z);
        zt.textContent=['Aucun risque pour l’audition','Pas de danger pour l’audition,','Dangereux selon la durée','Dangereux selon la durée','Danger immédiat'][z];
        zs.textContent=['quelle que soit la durée.','mais fatigant à la longue.',TIERS,TIERS,'même un instant'+NB+': c’est le seuil de douleur.'][z];
      }
      var d=echDit(L); if(val.textContent!==d) val.textContent=d;
      cad.setAttribute('aria-label','Cadran de 8 heures. Durée sans danger dans une journée : '+d+'.');
    }

    /* une oreille, et le signe de la zone : coche, vague, horloge, éclair */
    function badge(z){
      return '<svg viewBox="0 0 64 64" aria-hidden="true"><circle class="ech-b1" cx="31" cy="32" r="29"/><g fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 28C18.6 17 25 11.4 32 11.6C40 12 45 18.6 43.4 27C42.4 33 38.6 35.6 36.6 40C35 44.4 33 50.6 27.6 50.6C24 50.6 22.4 48 22.4 45"/><path d="M26.4 27.6C26 21.6 29 18.6 32.4 18.8C36.4 19.2 37.6 23.4 35.6 27C33.6 30.4 30.6 31 30.6 35.4"/></g>'
        +'<circle cx="50" cy="49" r="13" fill="#fff"/><circle class="ech-b2" cx="50" cy="49" r="11"/>'
        +(z===4?'<path d="M52.6 40.6L44.4 50.6H49.4L47.6 57.6L55.8 47.4H50.8z" fill="#fff"/>':'<path d="'+['M44.8 49.4L48.6 53.2L55.6 45.4','M43.6 50.6C45.8 46 48 46 50 49C52 52 54.2 52 56.4 47.4','M50 42.6V49.4L54.6 52.2','M50 42.6V49.4L54.6 52.2'][z]+'" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>')+'</svg>';
    }
    /* un minuteur gradué de 0 à 8 heures : le secteur coloré est la durée sans danger, à l'échelle */
    function cadran(){
      var t='', i, a; for(i=0;i<32;i++){ a=i*Math.PI/16; var r=i%4?31.6:30.4; t+='M'+(52+34.6*Math.sin(a)).toFixed(1)+' '+(52-34.6*Math.cos(a)).toFixed(1)+'L'+(52+r*Math.sin(a)).toFixed(1)+' '+(52-r*Math.cos(a)).toFixed(1); }
      cad.innerHTML='<defs><linearGradient id="'+u+'-lu" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#c3cbd8"/><stop offset="1" stop-color="#6b7892"/></linearGradient><radialGradient id="'+u+'-bl" cx=".4" cy=".32" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e6eaf3"/></radialGradient><linearGradient id="'+u+'-vr" x2=".8" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'
        +'<circle cx="53" cy="54" r="49.4" fill="#161f33" opacity=".16"/><circle cx="52" cy="52" r="50" fill="url(#'+u+'-lu)"/><circle cx="52" cy="52" r="46.6" fill="#7f8ba3"/><circle cx="52" cy="52" r="46" fill="url(#'+u+'-bl)"/><circle cx="52" cy="52" r="29" fill="#d5dbe7"/>'
        +'<path class="ech-sec"/><path d="'+t+'" stroke="#4a566e" stroke-width="1.1"/><g class="ech-h"><text x="59.6" y="15.4">0</text><text x="44.4" y="15.4">8</text><text x="92" y="56">2</text><text x="52" y="96">4'+NB+'h</text><text x="12" y="56">6</text></g><path d="M52 6.6V17" stroke="#4a566e" stroke-width="1.1"/>'
        +'<path class="ech-aig" d="M52 56V23.6" stroke-width="2.6" stroke-linecap="round"/><circle cx="52" cy="52" r="5.6" fill="#161f33"/><circle cx="50.6" cy="50.4" r="1.8" fill="#fff" opacity=".6"/><path d="M12 52A40 40 0 0 1 64 14A60 60 0 0 0 12 52z" fill="url(#'+u+'-vr)"/>';
      cad.sec=cad.querySelector('.ech-sec'); cad.aig=cad.querySelector('.ech-aig');
    }
    function secteur(L){
      var f=L>=119.99?0:Math.min(1,echDuree(L)/28800); if(cad.f===f) return; cad.f=f; var a=2*Math.PI*f;
      cad.sec.setAttribute('d',f>.9999?'M52 23a29 29 0 1 1 -.01 0z':f<=0?'M52 52z':'M52 52V23A29 29 0 '+(f>.5?1:0)+' 1 '+(52+29*Math.sin(a)).toFixed(2)+' '+(52-29*Math.cos(a)).toFixed(2)+'z');
      cad.aig.setAttribute('transform','rotate('+(360*f).toFixed(2)+' 52 52)');
    }

    /* ---------- bouger ---------- */
    function va(){                                   /* la poignée glisse jusqu'au niveau choisi */
      texte(); if(mini) ecrit(g.vie); cancelAnimationFrame(anim); var a=Lv, b=niv(I), t0=0;
      if(CALME||!W||document.hidden||Math.abs(b-a)<.05) return pose(b);
      anim=requestAnimationFrame(function pas(t){ if(!t0) t0=t; var k=Math.min(1,(t-t0)/420), e=1-Math.pow(1-k,3); pose(a+(b-a)*e); if(k<1) anim=requestAnimationFrame(pas); });
    }
    function regle(L,glisse){
      L=Math.max(0,Math.min(120,Math.round(L))); if(L===Math.round(niv(I))&&Math.abs(Lv-L)<.2) return; I=Math.pow(10,L/10-12);
      if(glisse){ va(); } else { cancelAnimationFrame(anim); texte(); pose(L); if(mini) ecrit(g.vie); }
      if(!mini) ecrit(AIDE);
    }
    R.addEventListener('input',function(){ regle(+R.value); });
    var dep=null;
    function ou(ev){ var r=s.getBoundingClientRect(); return {x:(ev.clientX-r.left)*W/r.width,y:(ev.clientY-r.top)*W/r.width}; }
    function enL(x){ return (x-g.x0)/(g.x1-g.x0)*120; }
    cadre.addEventListener('pointerdown',function(ev){
      if(ev.button||!W||(dep&&dep.id!==ev.pointerId)) return; var p=ou(ev), x=X(Lv), tenu=p.y>g.f0-2&&Math.abs(p.x-x)<=g.lp/2+9;
      dep={id:ev.pointerId,x:p.x,y:p.y,d:tenu?x-p.x:0,tenu:tenu,mv:false};
      if(ev.pointerType==='mouse'){ ev.preventDefault(); R.focus({preventScroll:true}); if(p.y>g.f0-2){ dep.mv=true; if(!tenu) regle(enL(p.x),true); prend(ev); } }
    });
    function prend(ev){ cadre.classList.add('ech-tire'); try{ cadre.setPointerCapture(ev.pointerId); }catch(e){} }
    cadre.addEventListener('pointermove',function(ev){
      if(!dep||ev.pointerId!==dep.id) return; var p=ou(ev);
      if(!dep.mv){ if(Math.abs(p.x-dep.x)<5) return; dep.mv=true; prend(ev); }
      regle(enL(p.x+dep.d));
    });
    function fin(ev,ok){
      if(!dep||ev.pointerId!==dep.id) return; var a=dep; dep=null; cadre.classList.remove('ech-tire'); if(!ok||a.mv||a.tenu) return;
      if(a.y>g.f0-2) return regle(enL(a.x),true);
      var n=enL(a.x), m=TOUS.filter(function(k){ return g.tous||k%20===0; }).reduce(function(b,k){ return Math.abs(k-n)<Math.abs(b-n)?k:b; },0); regle(m,true);       /* un objet touché */
    }
    cadre.addEventListener('pointerup',function(ev){ fin(ev,true); }); cadre.addEventListener('pointercancel',function(ev){ fin(ev,false); });

    /* ---------- la place disponible ---------- */
    function taille(){ var w=Math.round(cadre.clientWidth); if(!w||w===W) return; W=w; h.classList.toggle('ech-etr',w<560); cancelAnimationFrame(anim); Lv=niv(I); decor(); }
    texte(); taille(); if(!W&&!mini) secteur(Lv); ecrit(mini?g.vie:AIDE);
    if(window.ResizeObserver) new ResizeObserver(function(){ requestAnimationFrame(taille); }).observe(cadre); else window.addEventListener('resize',taille);
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ if(W){ texte(); pose(Lv); } });
  };

  /* ============================================================
     air — l'énergie avance de proche en proche
     Chaque molécule oscille autour de sa place x0 :
       x = x0 + A·cos(ωt − k·x0)
     La membrane du haut-parleur et le tympan suivent la même formule,
     chacun à sa place : le tympan vibre donc à la même fréquence, en retard.
     Le réglage change A, jamais ω ni k. A·k reste sous 0,7 : une molécule
     ne double jamais sa voisine.
     ============================================================ */
  AT.air=function(h){
    AT.air.n=(AT.air.n||0)+1;
    var ID='sca'+AT.air.n+'-', OM=Math.PI, W=980, H=372, Hs, xm, yS, xG, xD, per, his=[], SMAX=34, K=1, c0=0, q, qe, yM, haut_, bas_, xB, xE, xT, lam, k, fo, r0;
    var A=0, but=0, phi=2.2, marche=!CALME, vu=false, anim=0, av=0, mol=[], suivi=null, dpr=1, boule=null, boulo=null;
    function g(n){ return 'url(#'+ID+n+')'; }
    function deg(n,c,v){ return '<linearGradient id="'+ID+n+'"'+(v?' x2="0" y2="1"':'')+'>'+c.split(' ').map(function(x){ x=x.split('@'); return '<stop offset="'+x[1]+'" stop-color="'+x[0]+'"/>'; }).join('')+'</linearGradient>'; }
    /* une courbe lisse par une suite de points « x,y x,y … » */
    function lisse(t,ferme){
      var p=t.split(' ').map(function(a){ a=a.split(','); return [+a[0],+a[1]]; }), n=p.length, d='M'+p[0], i;
      function o(i){ return ferme?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))]; }
      for(i=0;i<(ferme?n:n-1);i++){ var a=o(i-1),b=o(i),c=o(i+1),e=o(i+2); d+='C'+[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6,c[0],c[1]].map(function(v){ return Math.round(v*10)/10; }).join(' '); }
      return d+(ferme?'z':'');
    }

    /* ---- la scène : le décor du fond, tout ce qui bouge (canvas), puis ce qui est coupé devant.
       Les deux SVG ne changent jamais : seuls les deux canvas sont repeints à chaque image. ---- */
    var sc=el('div','sc-air'), fond=sv('svg',{'class':'sc-c','aria-hidden':'true'}), cv=el('canvas','sc-c'), cs=el('canvas','sc-c'), dev=sv('svg',{'class':'sc-c','aria-hidden':'true','font-family':'Inter,system-ui,sans-serif'});
    sc.setAttribute('role','img'); [fond,cv,dev,cs].forEach(function(e){ sc.appendChild(e); }); h.appendChild(sc);
    var ct=cv.getContext('2d'), cx=cs.getContext('2d'), CAV='92,-25 99,-46 118,-52 140,-42 148,-14 146,18 130,36 106,36 92,25', fixe=null;

    function decor(){
      var etroit=W<700; fo=Math.max(16,12.2*K); Hs=Math.round(etroit?272+fo*3.6:346); H=Math.round(Hs+fo*1.75+2*SMAX+30);
      q=etroit?.74:1; qe=etroit?.8:1.06; haut_=fo*1.25+30; bas_=haut_+(etroit?236:250); yM=(haut_+bas_)/2;
      xB=12+152*q; xE=W-176*qe; xT=xE+90*qe; xm=xE-(etroit?74:80)*qe; yS=Hs+fo*1.75+SMAX+10; xG=24; xD=W-fo*5.9-42; per=etroit?118:150; lam=etroit?158:206; k=2*Math.PI/lam; r0=etroit?3.3:2.75;
      [fond,dev].forEach(function(s){ s.setAttribute('viewBox','0 0 '+W+' '+H); });
      var y, ENC='<g transform="translate('+xB+' '+yM+') scale('+q+')"><path d="M-140-116H-4V116H-140z" fill="'+g('in')+'"/>';
      for(y=-104;y<104;y+=16) ENC+='<path d="M-140 '+y+'q17 8 0 16z" fill="#3a4568"/>';
      ENC+='</g>';
      fond.innerHTML='<defs><radialGradient id="'+ID+'mu" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#1d2a5e"/><stop offset=".6" stop-color="#121b41"/><stop offset="1" stop-color="#0a0f2b"/></radialGradient>'
        +deg('pa','#c98a6c@0 #e8b596@.55 #b8775a@1')+deg('co','#7c4337@0 #a7614c@1')+deg('ca','#3a1a22@0 #281221@.5 #3a1a22@1',1)+deg('cv','#5e2a2c@0 #361519@1')+deg('in','#0c1230@0 #161f48@1')+'</defs>'
        +'<path d="M0 0H'+W+'V'+H+'H0z" fill="'+g('mu')+'"/>'
        /* la moitié du pavillon qui est derrière la coupe */
        +'<g transform="translate('+xE+' '+yM+') scale('+qe+')"><path d="'+lisse('34,-58 26,-96 4,-120 -26,-120 -46,-98 -47,-64 -37,-32 -31,0 -33,34 -31,64 -14,84 6,80 20,58 32,30',true)+'" fill="'+g('pa')+'"/>'
        +'<path d="'+lisse('30,-66 18,-94 -2,-108 -24,-106 -35,-90 -35,-64')+'" fill="none" stroke="#8f5440" stroke-width="5" stroke-linecap="round" opacity=".6"/><path d="'+lisse('22,-62 4,-78 -14,-70 -22,-44 -18,-14 -16,16 -8,40 10,42 26,24',true)+'" fill="'+g('co')+'" opacity=".9"/>'
        +'<path d="M20-24H92V24H20z" fill="'+g('ca')+'"/><path d="'+lisse(CAV)+'z" fill="'+g('cv')+'"/></g>'+ENC;
      var S='';
      S+='<defs>'+deg('av','#79849a@0 #fbfcfe@.28 #b9c1ce@.5 #5a6478@1',1)+deg('bo','#d9ab6d@0 #b9854a@1',1)+deg('ai','#4a5468@0 #252d3e@.5 #10151f@1',1)
        +deg('ti','#e7a487@0 #cf8468@1')+deg('os','#f5ead2@0 #dfcaa2@1',1)+'</defs>';
      /* le haut-parleur, en coupe ; origine : la façade, sur l'axe */
      S+='<g transform="translate('+xB+' '+yM+') scale('+q+')"><path d="M-152-128H0V-104H-12V-116H-140V116H-12V104H0V128H-152z" fill="'+g('bo')+'" stroke="#6b4a28" stroke-width="1"/><path d="M-151-127H-1" stroke="#ffe3b5" stroke-width="1.4"/><path d="M-148-122H-4M-146 122H-4M-146-118V118" stroke="#8a5f2f" stroke-width=".8" opacity=".6" fill="none"/>';
      [1,-1].forEach(function(s){   /* saladier, aimant, plaque : une moitié en haut, une moitié en bas */
        S+='<g transform="scale(1 '+s+')"><path d="M-74 44L-66 44L-10 100H0V112H-8L-14 106L-74 52z" fill="'+g('av')+'" stroke="#3f485b" stroke-width=".7"/>'
          +'<path d="M-116 24H-82V56H-116z" fill="'+g('ai')+'" stroke="#0a0f1c" stroke-width=".8"/><path d="M-82 22.5H-72V54H-82z" fill="'+g('av')+'" stroke="#3f485b" stroke-width=".7"/><path d="M-126 0H-116V54H-126z" fill="'+g('av')+'" stroke="#3f485b" stroke-width=".7"/></g>';
      });
      S+='<path d="M-117-16H-66V16H-117z" fill="'+g('av')+'" stroke="#3f485b" stroke-width=".7"/>'+'</g>';
      /* l'oreille, en coupe ; origine : l'entrée du conduit */
      S+='<g transform="translate('+xE+' '+yM+') scale('+qe+')">'
        +'<path d="M180-330H50'+lisse('50,-330 34,-150 30,-96 24,-72').replace('M','L')+lisse('24,-72 6,-100 -14,-112 -30,-104 -31,-92 -20,-92 -4,-82 8,-60 13,-38 26,-22').replace(/^M[^C]*/,'')+'H92V22H26'+lisse('26,22 10,28 0,48 -12,66 -9,82 4,84 18,70 28,54').replace(/^M[^C]*/,'')+lisse('28,54 34,90 32,140 40,330').replace(/^M[^C]*/,'')+'V600H180z'+lisse(CAV)+'z" fill="'+g('ti')+'" fill-rule="evenodd" stroke="#f9d6bd" stroke-width="3" stroke-linejoin="round"/>'
        +'<path d="'+lisse('14,-46 6,-70 -8,-90 -22,-99')+'M'+lisse('16,36 6,54 -2,70').slice(1)+'" fill="none" stroke="#f7e6cf" stroke-width="5" stroke-linecap="round" opacity=".85"/>'
        /* l'os */
        +'<path d="'+lisse('46,-30 52,-58 78,-84 120,-92 190,-90 190,96 118,92 76,80 52,56 46,30')+'L46 24H92V-24H46z'+lisse(CAV)+'z" fill-rule="evenodd" fill="'+g('os')+'" stroke="#c9ad7e" stroke-width="1.2"/><g fill="#cdb387" opacity=".75">'
        +[[62,-46,5,3],[78,-62,7,4],[98,-70,5,4],[122,-72,8,4],[146,-68,6,4],[64,46,5,3],[80,60,7,4],[102,68,6,4],[126,72,8,4],[150,66,6,4],[164,-50,5,4],[166,48,5,4],[74,-42,3,2],[76,42,3,2]].map(function(e){ return '<ellipse cx="'+e[0]+'" cy="'+e[1]+'" rx="'+e[2]+'" ry="'+e[3]+'"/>'; }).join('')+'</g>'
        +'<path d="M20-23.4H92M20 23.4H92" stroke="#f3b79c" stroke-width="3.4"/>'
        /* l'oreille moyenne et ses trois osselets */
        +'<path d="'+lisse(CAV)+'" fill="none" stroke="#f3b79c" stroke-width="2.4"/><path d="M148-15v24" stroke="#fffaf0" stroke-width="3.4" stroke-linecap="round"/>'
        +'<path d="M91 27V52" stroke="#161f33" stroke-width="1.500"/></g>';
      /* les mots */
      function mot(x,y,t,c,a,p){ return '<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" font-size="'+fo.toFixed(1)+'" font-weight="'+(p||600)+'" fill="'+c+'" text-anchor="'+(a||'middle')+'">'+t+'</text>'; }
      var xc=(xB+xE-30*qe)/2, ye=fo*1.12, wt=fo*7.7;
      S+=mot(xc-14,ye,'l’énergie avance','#ffe08a')+'<path d="M'+(xc-14+wt/2+6)+' '+(ye-fo*.33)+'h'+(fo*1.7)+'" stroke="#ffe08a" stroke-width="'+(fo*.14)+'"/><path d="M'+(xc-14+wt/2+6+fo*2.3)+' '+(ye-fo*.33)+'l-'+fo*.75+' -'+fo*.36+'v'+fo*.72+'z" fill="#ffe08a"/>';
      S+=mot(Math.max(fo*3.3+6,xB-76*q),bas_+fo*1.25,'haut-parleur','#dfe7ff')
        +'<text x="'+(xE+(91)*qe)+'" y="'+(yM+52*qe+fo*.95)+'" font-size="'+fo.toFixed(1)+'" font-weight="700" fill="#161f33" stroke="#f3e2c2" stroke-width="4" paint-order="stroke" stroke-linejoin="round" text-anchor="middle">tympan</text>'
        +'<g class="or"></g>';
      /* le micro, son câble, et l'écran où l'on voit son signal */
      S+='<path d="M'+xm+' '+(bas_-8)+'V'+(Hs+6)+'" stroke="#0a0f1c" stroke-width="5"/><path d="M'+xm+' '+(bas_-8)+'V'+(Hs+6)+'" stroke="#8a97b3" stroke-width="2.200"/>'
        +'<g transform="translate('+xm+' '+(bas_-8)+')"><path d="M-6-14H6L4 6H-4z" fill="'+g('av')+'" stroke="#0a0f1c" stroke-width="1"/><rect x="-9" y="-42" width="18" height="29" rx="9" fill="#c9d2e2" stroke="#0a0f1c" stroke-width="1.200"/><path d="M-8.500-34H8.500M-9-29H9M-9-24H9M-8.500-19H8.500M-4-41.500V-13.500M0-42V-13M4-41.500V-13.500" stroke="#5a6478" stroke-width=".9"/></g>'
        +'<rect x="9" y="'+(Hs+4)+'" width="'+(W-18)+'" height="'+(H-Hs-13)+'" rx="11" fill="#070d22" stroke="#3b4c86" stroke-width="1.600"/><path d="M'+xG+' '+yS+'H'+(xD+14)+'" stroke="#42527f" stroke-width="1.400"/>'
        +mot(xG,Hs+fo*1.5,W<700?'signal du micro':'signal capté par le micro','#dfe7ff','start');
      dev.innerHTML=S;
      /* les pièces mobiles, dessinées dans le canvas : la bobine, le cône, le cache, les osselets */
      if(!fixe) fixe={ bob:new Path2D('M-88-21.2H-46V-17.6H-88zM-88 17.6H-46V21.2H-88z'), cui:new Path2D('M-88-22.6h20v6h-20zM-88 16.6h20v6h-20z'), con:new Path2D('M-48-22Q-30-58-7-90M-48 22Q-30 58-7 90'), bri:new Path2D('M-46-23Q-28-58-5.4-88.6M-46 23Q-28 58-5.4 88.6'),
        cac:new Path2D('M-49-22Q-14 0-49 22'), mar:new Path2D(lisse('91,4 97,4 103,-14 109,-27 112,-37 105,-43 97,-38 97,-26 93,-10',true)), enc:new Path2D(lisse('108,-36 116,-41 124,-36 123,-26 121,-12 129,-6 128,-2 119,-4 115,-14 112,-25',true)), etr:new Path2D('M128-5L145-11M128-3L145 4') };
      semer(); etiquette();
    }

    /* ---- les molécules : une place fixe chacune, un peu en désordre, sans trous ni paquets ---- */
    function semer(){
      var g0=12345, cote=W<700?11:10.3, cel=cote, NX=Math.ceil(W/cel)+1, gr={}, i, j, u, v, ok, a, b, n=0, xs, ys;
      function al(){ g0=(g0*16807)%2147483647; return g0/2147483647; }
      mol=[]; suivi=null;
      /* le bord gauche suit la membrane, le bord droit s'arrête au tympan */
      function gauche(y){ var e=Math.abs(y-yM)/q; return e>100?xB+4:e>22?xB+(-42+(e-22)*.6)*q:xB+(-31-e*e*.024)*q; }
      function place(x,y){
        a=Math.floor(x/cel); b=Math.floor(y/cel);
        for(i=-1;i<2;i++) for(j=-1;j<2;j++){ ok=gr[(a+i)+(b+j)*NX]; if(ok){ u=ok[0]-x; v=ok[1]-y; if(u*u+v*v<cote*cote*.86) return false; } }
        gr[a+b*NX]=[x,y]; return true;
      }
      /* la molécule suivie, au milieu, sur une zone bien dégagée */
      xs=Math.round((xB+xE-30*qe)/2/1)+.5; ys=yM+(bas_-yM)*.42; place(xs,ys); suivi=[xs,ys];
      while(n<26000){ n++;
        xs=xB-34*q+al()*(xT-6-xB+34*q); ys=haut_+al()*(bas_-haut_);
        if(xs<gauche(ys)+5*q || (xs>xE+16*qe && Math.abs(ys-yM)>19*qe)) continue;
        if(!place(xs,ys)) continue;
        /* dans le conduit, l'aller-retour se réduit peu à peu à celui du tympan, tenu par ses bords */
        u=Math.max(0,(xs-xE)/(xT-xE)); v=(ys-yM)/(23*qe); u*=Math.sqrt(u);
        mol.push(xs,ys,k*Math.max(xs,xB-6*q),1-u+u*.42*Math.max(0,1-v*v));
      }
    }
    function etiquette(){
      var t=W<700?'molécule':'cette molécule va et vient sur place', y=bas_+fo*1.25, x=suivi[0], e=dev.querySelector('.or'),
        /* sur un écran étroit, l'étiquette se décale pour ne pas toucher « haut-parleur » */
        xt=W<700?Math.max(x,Math.max(fo*3.3+6,xB-76*q)+fo*6.2):x;
      e.innerHTML='<path d="M'+x+' '+(suivi[1]+11)+'V'+(y-fo*.92)+'" stroke="#ff9b4a" stroke-width="1.6" stroke-dasharray="3 3"/><text x="'+xt+'" y="'+y+'" font-size="'+fo.toFixed(1)+'" font-weight="600" fill="#ffae6b" text-anchor="middle">'+t+'</text>';
    }
    function bille(r,c1,c2,c3){
      var s=document.createElement('canvas'), n=Math.ceil(r*2+2), c, d; s.width=s.height=n; c=s.getContext('2d');
      d=c.createRadialGradient(n/2-r*.35,n/2-r*.4,r*.1,n/2,n/2,r); d.addColorStop(0,c1); d.addColorStop(.55,c2); d.addColorStop(1,c3);
      c.fillStyle=d; c.beginPath(); c.arc(n/2,n/2,r,0,7); c.fill(); return s;
    }

    /* ---- le signal du micro : la pression de l'air à sa place, l'instant présent à droite.
       « his » garde la force du son au fil du temps : quand on la change, le nouveau tracé entre par la droite. ---- */
    function haut(a){ return a*k/.68*SMAX; }
    function signal(){
      var e=dpr*c0/W, x, f, j=his.length-2, a, pr=true, m=haut(A);
      cx.setTransform(1,0,0,1,0,0); cx.clearRect(0,0,cs.width,cs.height); cx.setTransform(e,0,0,e,0,0);
      cx.strokeStyle='rgba(126,231,199,.55)'; cx.lineWidth=1.3; cx.setLineDash([5,5]); cx.beginPath(); cx.moveTo(xG,yS-m); cx.lineTo(xD+14,yS-m); cx.stroke(); cx.setLineDash([]);
      cx.strokeStyle='#7ee7c7'; cx.lineWidth=fo*.17; cx.lineJoin='round'; cx.lineCap='round'; cx.beginPath();
      for(x=xD;x>=xG;x-=2){ f=phi-(xD-x)/per*2*Math.PI; while(j>0&&his[j]>f) j-=2; a=j>=0?his[j+1]:A; f=yS+haut(a)*Math.sin(f-k*xm); if(pr) cx.moveTo(x,f); else cx.lineTo(x,f); pr=false; }
      cx.stroke();
      /* l'amplitude : de la ligne du milieu au sommet */
      x=xD+14; cx.strokeStyle=cx.fillStyle='#ffffff'; cx.lineWidth=2; cx.beginPath(); cx.moveTo(x,yS); cx.lineTo(x,yS-m); cx.moveTo(x-6,yS); cx.lineTo(x+6,yS); cx.moveTo(x-6,yS-m); cx.lineTo(x+6,yS-m); cx.stroke();
      cx.font='700 '+fo.toFixed(1)+'px Inter,system-ui,sans-serif'; cx.textAlign='left'; cx.fillText('amplitude',x+13,yS-m/2+fo*.35);
    }

    /* ---- un instant ---- */
    function dx(x0){ return A*Math.cos(phi-k*x0); }
    function dessine(){
      var e=dpr*c0/W, i, x, y, n, d, m, s=dx(xB-6*q)/q, t=dx(xT)/qe;
      ct.setTransform(1,0,0,1,0,0); ct.clearRect(0,0,cv.width,cv.height); ct.setTransform(e,0,0,e,0,0);
      /* la lueur suit la densité : 1 ÷ (1 + dérivée du déplacement) */
      var x1=xB-6*q; d=ct.createLinearGradient(x1,0,xT,0); n=56;
      for(i=0;i<=n;i++){ x=x1+(xT-x1)*i/n; m=1/(1+A*k*Math.sin(phi-k*x)); d.addColorStop(i/n,'rgba(150,180,255,'+(m>1?Math.min(1,(x-x1)/(30*q))*Math.min(.42,.23*Math.pow(m-1,.8)):0).toFixed(3)+')'); }
      ct.fillStyle=d; ct.fillRect(x1,haut_-4,xT-x1,bas_-haut_+8);
      ct.setTransform(1,0,0,1,0,0); m=boule.width/2;
      for(i=0;i<mol.length;i+=4) ct.drawImage(boule,(mol[i]+A*mol[i+3]*Math.cos(phi-mol[i+2]))*e-m,mol[i+1]*e-m);
      ct.setTransform(e,0,0,e,0,0);
      /* les zones serrées : un chevron chacune, qui avance à la vitesse de l'onde */
      ct.lineWidth=fo*.2; ct.lineCap=ct.lineJoin='round'; y=haut_-13;
      for(i=Math.ceil((k*xB-phi-Math.PI/2)/(2*Math.PI));;i++){ x=(phi+Math.PI/2+2*Math.PI*i)/k; if(x>xE-24*qe) break; if(x<xB) continue;
        ct.strokeStyle='rgba(255,224,138,'+Math.min(1,(x-xB)/40,(xE-24*qe-x)/40).toFixed(2)+')'; ct.beginPath(); ct.moveTo(x-4,y-7); ct.lineTo(x+4,y); ct.lineTo(x-4,y+7); ct.stroke(); }
      /* la molécule suivie : son aller-retour, sa place, elle */
      x=suivi[0]; y=suivi[1];
      ct.fillStyle='rgba(12,18,48,.8)'; rond(x-A-13,y-11,2*A+26,22,11); ct.fill();
      ct.strokeStyle='#ff9b4a'; ct.lineWidth=1.8; ct.lineCap='butt'; ct.beginPath(); ct.moveTo(x-A,y); ct.lineTo(x+A,y); ct.moveTo(x-A,y-6); ct.lineTo(x-A,y+6); ct.moveTo(x+A,y-6); ct.lineTo(x+A,y+6); ct.stroke();
      ct.setTransform(1,0,0,1,0,0); ct.drawImage(boulo,(x+dx(x))*e-boulo.width/2,y*e-boulo.width/2);
      /* la membrane et sa suspension */
      ct.setTransform(e*q,0,0,e*q,xB*e,yM*e); d='';
      [-1,1].forEach(function(u){ var j,w; for(j=0;j<=16;j++){ w=j/16; d+=(j?'L':'M')+(-62+s*(1-w)*(1-w*.3)+(j%2?1.8:-1.8)*(j&&j<16?1:0)+w*6).toFixed(1)+' '+(u*(22+w*32)).toFixed(1); } });
      trait(new Path2D(d),'#e0b060',2.4);
      ct.translate(s,0); ct.fillStyle='#d9c7a2'; ct.fill(fixe.bob); ct.fillStyle='#cf7b46'; ct.fill(fixe.cui);
      trait(fixe.con,'#0a0f1c',8); trait(fixe.con,'#5d6a82',5.4); trait(fixe.bri,'#c3cde0',1.3); trait(fixe.cac,'#0a0f1c',6.6); trait(fixe.cac,'#8c99b0',4); ct.translate(-s,0);
      m=(-6+s).toFixed(1); x=(6+s*.5).toFixed(1); d=new Path2D('M'+m+'-91Q'+x+'-106-5-107M'+m+' 91Q'+x+' 106-5 107'); trait(d,'#2f3850',7); trait(d,'#8a97b3',1.6);
      /* le tympan et les osselets : la même formule, à leur place */
      ct.setTransform(e*qe,0,0,e*qe,xE*e,yM*e); m=t*.42; ct.translate(m*.55,0);
      trait(fixe.etr,'#a5875a',4.6); trait(fixe.etr,'#fffaf0',3); [fixe.enc,fixe.mar].forEach(function(o){ ct.fillStyle='#f3e4c6'; ct.fill(o); trait(o,'#a5875a',.9); }); ct.translate(-m*.55,0);
      d=new Path2D('M89-23Q'+(91+2*m).toFixed(2)+' 0 93 23'); trait(d,'#8d5a48',7); trait(d,'#ffeeda',4.2);
      signal();
    }
    function trait(p,c,l){ ct.strokeStyle=c; ct.lineWidth=l; ct.lineCap='round'; ct.stroke(p); }
    function rond(x,y,l,g_,r){ ct.beginPath(); ct.moveTo(x+r,y); ct.arcTo(x+l,y,x+l,y+g_,r); ct.arcTo(x+l,y+g_,x,y+g_,r); ct.arcTo(x,y+g_,x,y,r); ct.arcTo(x,y,x+l,y,r); ct.closePath(); }

    /* ---- la marche du temps ---- */
    function pas(t){
      anim=0; if(!marche||!vu||document.hidden) return;
      var dt=Math.min(.1,(t-(av||t))/1000); av=t; phi+=OM*dt; if(phi>2e3*Math.PI){ phi-=2e3*Math.PI; his=his.map(function(v,i){ return i%2?v:v-2e3*Math.PI; }); }
      A+=(but-A)*Math.min(1,dt*6); his.push(phi,A); if(his.length>1600) his.splice(0,400); dessine(); anim=requestAnimationFrame(pas);
    }
    function lance(){ if(marche&&vu&&!anim&&!document.hidden){ av=0; anim=requestAnimationFrame(pas); } }

    /* ---- les réglages ---- */
    var barre=el('div','at-barre sc-barre'), bp=bouton('Pause',function(){ marche=!marche; peintB(); lance(); },'btn ghost sc-pause'), bi=bouton('Un instant plus tard',function(){ phi+=Math.PI/4; A=but; his=[]; dessine(); });
    var lb=el('label','sc-reg'), ent=el('input'); ent.type='range'; ent.min=0; ent.max=100; ent.step=5; ent.value=100; ent.setAttribute('aria-label','Force du son');
    lb.appendChild(el('span','','Son faible')); lb.appendChild(ent); lb.appendChild(el('span','','Son fort'));
    barre.appendChild(bp); barre.appendChild(bi); barre.appendChild(lb); h.appendChild(barre);
    function ico(d){ return '<svg class="sc-ic" viewBox="0 0 12 12" aria-hidden="true"><path d="'+d+'"/></svg>'; }
    function peintB(){ bp.innerHTML=marche?ico('M2 1h3v10H2zM7 1h3v10H7z')+'Pause':ico('M2.5 .8v10.4L11 6z')+'Reprendre'; bp.hidden=CALME; bi.hidden=marche; }
    function regle(){
      var v=+ent.value, t=v<34?'son faible':v<67?'son moyen':'son fort'; but=(.28+.4*v/100)/k; ent.setAttribute('aria-valuetext',t);
      sc.setAttribute('aria-label','Un haut-parleur, de l’air et une oreille, en coupe, '+t+'. La membrane du haut-parleur vibre. Chaque molécule de l’air va et vient autour de sa place'+(v<34?', sur une petite distance':v<67?'':', sur une grande distance')+'. Les zones où les molécules sont serrées avancent du haut-parleur jusqu’au tympan, qui vibre à son tour. En dessous, le signal capté par un micro : son amplitude est '+(v<34?'petite':v<67?'moyenne':'grande')+'.');
      if(!marche||!vu){ A=but; his=[]; if(c0) dessine(); }
    }
    ent.addEventListener('input',regle);
    h.appendChild(el('p','at-dit','Chaque molécule pousse la suivante, puis revient à sa place. <b>L’énergie avance</b> jusqu’à l’oreille. L’air, lui, n’avance pas. Plus le son est fort, plus l’<b>amplitude</b> du signal est grande.'));
    h.appendChild(el('p','at-note','Mouvement très ralenti, molécules très agrandies.'));

    function taille(){
      var c=sc.clientWidth, w; if(!c||c===c0) return;
      w=Math.round(Math.max(560,Math.min(980,c*1.3))); if(w>=700) w=Math.max(860,w);
      dpr=Math.min(2,window.devicePixelRatio||1);
      if(w!==W||Math.abs(w/c-K)>.03||!fixe){ var f=A*k; W=w; K=w/c; decor(); regle(); A=f?f/k:but; his=[]; }
      c0=c; sc.style.height=Math.round(c*H/W)+'px'; cv.width=cs.width=Math.round(c*dpr); cv.height=cs.height=Math.round(c*dpr*H/W);
      boule=bille(r0*dpr*c/W,'#ffffff','#b9ccff','#6f8fe0'); boulo=bille(r0*2.1*dpr*c/W,'#ffe6cf','#ff9b4a','#c65a10'); dessine();
    }
    peintB(); taille(); A=but; if(c0) dessine();
    if(window.ResizeObserver) new ResizeObserver(taille).observe(sc); else window.addEventListener('resize',taille);
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ vu=e[e.length-1].isIntersecting; lance(); }).observe(sc); else { vu=true; lance(); }
    document.addEventListener('visibilitychange',lance);
  };

  /* « ateliers » : un morceau de page posé après coup (document d'un QCM, rappel des
     questions éclair) contient peut-être un atelier : le mettre en marche aussi. */
  function lance(racine){
    Array.prototype.forEach.call(racine.querySelectorAll('[data-atelier]:not(.at)'),function(h){
      var t=AT[h.getAttribute('data-atelier')]; if(!t) return;
      h.textContent=''; h.classList.add('at');
      try{ t(h); }catch(e){ console.error('son-atelier : '+h.getAttribute('data-atelier'),e); h.textContent='Cette simulation ne fonctionne pas sur ton appareil.'; }
    });
  }
  lance(document);
  document.addEventListener('ateliers',function(e){ lance(e.target); });
  new MutationObserver(function(ms){ ms.forEach(function(m){ Array.prototype.forEach.call(m.addedNodes,function(n){ if(n.nodeType===1 && n.classList.contains('ac-plein')) lance(n); }); }); }).observe(document.body,{childList:true});
})();
