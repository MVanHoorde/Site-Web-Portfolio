/* ============================================================
   es-tp.js — un TP noté qui se rend en ligne à la fin de la séance
   Créé le 31/12/2026 (ES 1re, « Trois façons de produire un son »).
   Se charge après sequence-snt.js, es-commun.js, le barème du TP
   (window.TP_SON) et la clé publique (window.PPP_CLE).

   §1  la mémoire du TP : clé « es1-tp-son » de la progression
   §2  la fiche de l'élève, dont les noms sont chiffrés ICI
   §3  l'expérience en animation, fermée jusqu'au jour du TP
   §4  dessiner sur la tablette, à la place d'une photo
   §5  la fenêtre d'écriture : symboles et fractions
   §6  « Manipuler » reste à l'écran pendant qu'on rédige
   §7  rien ne se perd : ce qui n'est pas parti repart, ce qui a été fait
       sur un autre appareil arrive
   §8  rendre le TP

   LES NOMS. Le nom, le prénom et les camarades sont chiffrés dans la page :
   une clé AES-256 neuve à chaque fois, elle-même chiffrée par la clé publique
   RSA-OAEP 3072. La page ne sait pas les relire, la base non plus. Rien n'est
   écrit en clair, ni dans le stockage du navigateur ni dans la console.
   ============================================================ */
(function(){
  'use strict';
  var T=window.TP_SON, sec=document.querySelector('[data-tp]'); if(!T || !sec) return;
  var P=(typeof Progression!=='undefined' && Progression.disponible()) ? Progression : null;
  var B=document.body, NB='\u00a0', CLE=window.PPP_CLE||null;
  var JOURS=(sec.getAttribute('data-tp-jours')||'').split(',').filter(Boolean);
  var etat={}, serveur=null, moi=null, decalage=0;
  function $(s,r){ return (r||document).querySelector(s); }
  function $$(s,r){ return [].slice.call((r||document).querySelectorAll(s)); }
  function esc(t){ return String(t==null?'':t).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function fr(n){ return String(n).replace('.',','); }
  function points(n){ return fr(n)+NB+(n<2?'point':'points'); }
  function prof(){ return B.classList.contains('teacher'); }
  function aujourdhui(){ return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris'}).format(new Date(Date.now()+decalage)); }
  function ditJour(j){ var d=j.split('-'); return new Date(+d[0],d[1]-1,+d[2]).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).replace(/ /g,NB); }
  function ditHeure(x){ var d=new Date(x); return d.toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'numeric',minute:'2-digit'}).replace(':',NB+'h'+NB); }
  /* les jours de la classe, donnés par la base ; ceux de la page tant qu'elle n'a pas répondu */
  function jours(){ return serveur && serveur.seances ? serveur.seances.map(function(s){ return s.jour; }) : JOURS; }

  /* ---------- §1 La mémoire du TP ---------- */
  function garder(neuf){
    Object.assign(etat,neuf); montrerTout();
    if(!P) return Promise.reject(new Error('PAS_DE_SESSION'));
    return P.ecrire('cours',T.tp,neuf);
  }
  function relireServeur(){
    if(!P || !P.tpMonRendu || !moi) return Promise.resolve();
    return P.tpMonRendu(T.tp).then(function(r){
      serveur=r||null; perdue=false;
      if(r && r.maintenant){ decalage=new Date(r.maintenant).getTime()-Date.now(); window.TP_DECALAGE=decalage; document.dispatchEvent(new Event('tp-heure')); }
    },function(e){ /* base pas prête ou pas de réseau : l'heure de la tablette fait foi */ if(deconnecte(e)) perdue=true; }).then(montrerTout);
  }
  function deconnecte(e){ return /PAS_DE_SESSION/.test((e&&e.message)||''); }
  /* une page ouverte pendant une coupure retrouve son compte dès que le réseau revient */
  var perdue=false, cherche=null;
  function retrouver(){
    if(!P || moi) return Promise.resolve();
    if(!cherche) cherche=P.session().then(function(m){
      if(m) return P.lire('cours',T.tp,{strict:true}).then(function(v){ etat=Object.assign({},v,etat); moi=m; adopter(); rendreBrouillons(); });
    }).catch(function(){}).then(function(){ cherche=null; });
    return cherche;
  }
  /* ce qui a été tapé ou dessiné dans cet onglet avant la connexion suit le compte qui se connecte */
  function adopter(){
    try{ Object.keys(sessionStorage).forEach(function(k){
      var m=/^(tp-texte|tp-dessin):invite:(.+)$/.exec(k); if(!m) return;
      var n=m[1]+':'+moi.eleveId+':'+m[2]; if(!sessionStorage.getItem(n)) sessionStorage.setItem(n,sessionStorage.getItem(k)); sessionStorage.removeItem(k);
    }); }catch(e){}
  }
  function demarrer(){
    montrerTout();
    if(P) retrouver().then(relireServeur).then(montrerTout);
  }

  /* ---------- §2 La fiche de l'élève ---------- */
  function b64(buf){ var u=new Uint8Array(buf), s='', i; for(i=0;i<u.length;i++) s+=String.fromCharCode(u[i]); return btoa(s); }
  function chiffrer(objet){
    var S=window.crypto && window.crypto.subtle;
    if(!S || !CLE) return Promise.reject(new Error('CHIFFREMENT'));
    var iv=window.crypto.getRandomValues(new Uint8Array(12)), aes;
    return S.generateKey({name:'AES-GCM',length:256},true,['encrypt']).then(function(k){
      aes=k; return Promise.all([S.exportKey('raw',k), S.importKey('jwk',CLE.jwk,{name:'RSA-OAEP',hash:'SHA-256'},false,['encrypt'])]);
    }).then(function(l){ return S.encrypt({name:'RSA-OAEP'},l[1],l[0]); })
      .then(function(c){ return S.encrypt({name:'AES-GCM',iv:iv},aes,new TextEncoder().encode(JSON.stringify(objet))).then(function(t){ return 'h1.'+b64(c)+'.'+b64(iv)+'.'+b64(t); }); });
  }
  var fiche=$('[data-tp-equipe]'), modifier=false;
  var SUR='<p class="eq-sur"><b>🔒 Ton nom et ceux de tes camarades sont protégés de bout en bout.</b> Ils sont chiffrés sur ta tablette avant de partir. Ni le site, ni la base de données, ni cette page ne peuvent les relire'+NB+': seul ton professeur a la clé, sur son ordinateur. N’écris aucun nom dans tes réponses.</p>';
  function choixRadio(nom,l,val){
    return '<div class="eq-ch" role="radiogroup">'+l.map(function(o){ return '<label><input type="radio" name="eq-'+nom+'" value="'+esc(o[0])+'"'+(val===o[0]?' checked':'')+'><span>'+o[1]+'</span></label>'; }).join('')+'</div>';
  }
  /* une date retirée ou déplacée par le professeur est à choisir de nouveau */
  function complete(){ return !!(etat.id && etat.id.c && etat.seance && etat.choix && jours().indexOf(etat.seance)>=0); }
  /* un seul envoi par élève, sauf si le professeur en a permis un autre */
  function permis(){ return serveur && serveur.renvoi_le ? new Date(serveur.renvoi_le).getTime() : 0; }
  function rendue(){ return !!(serveur && serveur.envoi && !permis()); }
  /* un seul jour par élève : celui où le professeur l'a noté, sinon celui de son premier envoi */
  function jourFixe(){ return (serveur && (serveur.jour_note || (serveur.envoi && serveur.envoi.jour))) || ''; }
  function blocSeance(val){
    var l=jourFixe() ? [jourFixe()] : jours();
    return '<b>Ma séance</b>'+(l.length ? choixRadio('seance',l.map(function(j){ return [j,esc(ditJour(j))]; }),val) : '<p class="eq-p">Ton professeur n’a pas encore donné les jours de TP de ta classe.</p>');
  }
  function posteCourt(n){ return '<span class="np">'+n+'</span> '+esc(T.postes[n].titre); }
  function montrerFiche(){
    if(!fiche) return;
    if(rendue()) modifier=false;
    if((complete() && !modifier) || (rendue() && etat.id && etat.seance && etat.choix)){
      var sig=JSON.stringify([etat.seance,etat.paillasse,etat.choix,etat.id.le,rendue()]);
      if(fiche.dataset.vue==='faite' && fiche.dataset.sig===sig) return;
      fiche.dataset.vue='faite'; fiche.dataset.sig=sig;
      fiche.innerHTML='<h3>👥 Ma fiche</h3><dl class="eq-l"><div><dt>Nom, prénom, camarades</dt><dd>🔒 enregistrés et chiffrés</dd></div><div><dt>Ma séance</dt><dd>'+esc(ditJour(etat.seance))+'</dd></div>'+
        (etat.paillasse?'<div><dt>Ma paillasse</dt><dd>n°'+NB+esc(etat.paillasse)+'</dd></div>':'')+'<div><dt>Mes deux postes</dt><dd>'+posteCourt('2')+'<br>'+posteCourt(etat.choix)+'</dd></div></dl>'+
        (rendue()?'':'<div class="eq-b"><button type="button" class="btn ghost" data-eq-modif>Modifier ma fiche</button></div>')+SUR;
      if(!rendue()) $('[data-eq-modif]',fiche).addEventListener('click',function(){ modifier=true; fiche.dataset.vue=''; montrerFiche(); });
      return;
    }
    if(fiche.dataset.vue==='form'){                        /* ne pas effacer une saisie en cours : seuls les jours se mettent à jour */
      var zs=$('[data-eq-seance]',fiche), ch=$('input[name="eq-seance"]:checked',fiche), neufs=blocSeance(ch?ch.value:etat.seance);
      if(zs && zs._h!==neufs){ zs._h=neufs; zs.innerHTML=neufs; }
      return;
    }
    fiche.dataset.vue='form';
    var deja=!!(etat.id && etat.id.c), p='',i; for(i=1;i<=9;i++) p+='<option'+(String(i)===String(etat.paillasse||'')?' selected':'')+'>'+i+'</option>';
    function champ(n,t,aide){ return '<label class="eq-t"><span>'+t+'</span><input type="text" data-eq="'+n+'" maxlength="'+(n==='avec'?160:60)+'" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" placeholder="'+(aide||'')+'"></label>'; }
    fiche.innerHTML='<h3>👥 Ma fiche</h3><p class="eq-p">Remplis-la avant de commencer. Tu peux la modifier jusqu’au rendu.</p>'+
      (deja?'<p class="eq-p">Pour changer un nom, réécris les trois lignes. Si tu les laisses vides, les noms déjà enregistrés sont gardés.</p>':'')+
      '<div class="eq-g">'+champ('p','Mon prénom')+champ('n','Mon nom')+champ('avec','Mes camarades de paillasse','prénom et nom de chacun')+'</div>'+
      '<div class="eq-q" data-eq-seance></div>'+
      '<div class="eq-q"><b>Mon deuxième poste, au choix</b>'+choixRadio('choix',T.choix.map(function(n){ return [n,posteCourt(n)]; }),etat.choix)+'</div>'+
      '<div class="eq-q"><label><b>Mon numéro de paillasse</b> <select data-eq="paillasse"><option value="">donné le jour du TP</option>'+p+'</select></label></div>'+
      '<div class="eq-b"><button type="button" class="btn" data-eq-ok>Enregistrer ma fiche</button>'+(modifier?' <button type="button" class="btn ghost" data-eq-non>Annuler</button>':'')+'</div><p class="eq-v" role="status"></p>'+SUR;
    var z0=$('[data-eq-seance]',fiche); z0._h=blocSeance(etat.seance); z0.innerHTML=z0._h;
    $('[data-eq-ok]',fiche).addEventListener('click',enregistrerFiche);
    var non=$('[data-eq-non]',fiche); if(non) non.addEventListener('click',function(){ modifier=false; fiche.dataset.vue=''; montrerFiche(); });
  }
  function enregistrerFiche(){
    function v(n){ return ($('[data-eq="'+n+'"]',fiche).value||'').trim().replace(/\s+/g,' '); }
    function r(n){ var e=$('input[name="eq-'+n+'"]:checked',fiche); return e?e.value:''; }
    var dit=$('.eq-v',fiche), ok=$('[data-eq-ok]',fiche), n=v('n'), p=v('p'), avec=v('avec'), deja=!!(etat.id && etat.id.c), manque=[];
    var ecrit=!!(n||p||avec);
    if((!deja || ecrit) && !p) manque.push('ton prénom');
    if((!deja || ecrit) && !n) manque.push('ton nom');
    if(!r('seance')) manque.push('ta séance');
    if(!r('choix')) manque.push('ton deuxième poste');
    if(manque.length){ dit.className='eq-v non'; dit.textContent='Il manque '+manque.join(', ')+'.'; return; }
    if(!moi){ dit.className='eq-v non'; dit.textContent='Tu n’es pas connecté'+NB+': connecte-toi à ton compte, sinon ta fiche ne peut pas être enregistrée.'; return; }
    ok.disabled=true; dit.className='eq-v'; dit.textContent='Enregistrement…';
    var neuf={seance:r('seance'),choix:r('choix'),paillasse:$('[data-eq="paillasse"]',fiche).value||''};
    (ecrit||!deja ? chiffrer({n:n,p:p,avec:avec}).then(function(c){ neuf.id={c:c,cle:CLE.empreinte,le:new Date().toISOString()}; }) : Promise.resolve())
      .then(function(){ return P.ecrire('cours',T.tp,neuf); })
      .then(function(){ Object.assign(etat,neuf); modifier=false; fiche.dataset.vue=''; montrerTout(); },
            function(e){ ok.disabled=false; dit.className='eq-v non';
              dit.textContent=/CHIFFREMENT/.test(e&&e.message)?'Ce navigateur ne sait pas chiffrer ton nom'+NB+': appelle ton professeur.':'Ta fiche n’a pas pu être enregistrée. Vérifie la connexion, puis réessaie.'; });
  }
  function montrerChoix(){
    $$('[data-tp-n]',sec).forEach(function(s){ var n=s.getAttribute('data-tp-n'); s.classList.toggle('tp-autre',!!etat.choix && n!==T.obligatoire && n!==etat.choix); });
    $$('.tp-barre [data-n],.tp-choix [data-n]',sec).forEach(function(b){ var n=b.getAttribute('data-n'), autre=!!etat.choix && T.choix.indexOf(n)>=0 && n!==etat.choix; b.classList.toggle('tp-autre',autre); });
  }

  /* ---------- §3 L'expérience en animation ----------
     Fermée jusqu'au jour de TP choisi dans la fiche : la préparation ne se fait
     pas avec elle, et le second groupe ne la voit pas une semaine avant. */
  var anim=$('[data-tp-anim]',sec), voile=null;
  function montrerAnim(){
    if(!anim) return;
    var des=etat.seance||'', a=aujourdhui(), premier=jours()[0]||'9999', ok=prof() || (des ? a>=des : false);
    if(!voile){ voile=document.createElement('p'); voile.className='anim-ferme'; anim.insertBefore(voile,anim.firstChild); }
    var mot='<b>🔒 L’expérience en animation</b> '+(des ? 'Elle s’ouvre le jour de ton TP, le '+esc(ditJour(des))+'.' : a>=premier ? 'Pour l’ouvrir, indique ta séance dans ta fiche, à l’onglet Départ.' : 'Elle s’ouvre le jour de ton TP.');
    if(voile.innerHTML!==mot) voile.innerHTML=mot;
    var change=anim.classList.contains('ouverte')!==ok;
    anim.classList.toggle('ouverte',ok); voile.hidden=ok;
    if(change && ok) window.dispatchEvent(new Event('resize'));
  }

  /* ---------- §4 Dessiner sur la tablette ----------
     Le dessin devient une image, déposée par le même champ que la photo : même
     enregistrement, même relecture. Les traits restent dans l'onglet, au nom du
     compte, tant qu'il est ouvert : un dessin fermé par erreur se retrouve. */
  var LARG=1200, HAUT=840, COUL=[['#161f33','Noir'],['#2445c7','Bleu'],['#c2410c','Orange']];
  function fondTubes(c){
    ['440 Hz','880 Hz','1 320 Hz'].forEach(function(t,k){
      var y=60+k*262, x0=190, x1=1130, i;
      c.strokeStyle='#8a94a8'; c.lineWidth=5; c.strokeRect(x0,y,x1-x0,150);
      c.fillStyle='#161f33'; c.font='600 30px Inter, system-ui, sans-serif'; c.textAlign='left'; c.textBaseline='middle'; c.fillText(t.replace(/ /g,NB),26,y+75);
      c.setLineDash([10,10]); c.lineWidth=2; c.beginPath(); c.moveTo(x0,y+75); c.lineTo(x1,y+75); c.stroke(); c.setLineDash([]);
      c.font='24px Inter, system-ui, sans-serif'; c.textAlign='center'; c.textBaseline='top';
      for(i=0;i<=40;i++){ var x=x0+(x1-x0)*i/40; c.lineWidth=i%5?1.5:3; c.beginPath(); c.moveTo(x,y+152); c.lineTo(x,y+(i%5?162:172)); c.stroke(); if(i%5===0) c.fillText(i,x,y+177); }
      c.textAlign='left'; c.fillText('cm',x1+22,y+177);
    });
  }
  function cleDessin(code){ return 'tp-dessin:'+((moi&&moi.eleveId)||'invite')+':'+code; }
  function dessiner(zone){
    var code=zone.getAttribute('data-depot-code'), genre=zone.getAttribute('data-dessin'), input=$('input[type=file]',zone), dejaImg=$('[data-depot-apercu] img',zone);
    var traits=zone._traits, fondImg=null, coul=COUL[0][0], outil='trait', cours=null, stylet=false;
    if(!traits){ try{ traits=JSON.parse(sessionStorage.getItem(cleDessin(code))||'null'); }catch(e){} }
    if(!traits){ traits=[]; if(dejaImg) zone._fond=dejaImg; }
    fondImg=zone._fond||null;      /* le dessin commencé ailleurs, ou la photo : il reste dessous à chaque reprise */
    var q=$('.qx',zone)||$('.field-q',zone), v=document.createElement('div'); v.className='dess'; v.setAttribute('role','dialog'); v.setAttribute('aria-modal','true'); v.setAttribute('aria-label','Dessiner');
    v.innerHTML='<div class="dess-c"><div class="dess-h"><p>'+esc(q?q.textContent.trim():'')+'</p><button type="button" class="btn ghost" data-d="fermer">Fermer</button></div>'+
      '<div class="dess-o" role="toolbar" aria-label="Les outils">'+COUL.map(function(c){ return '<button type="button" data-c="'+c[0]+'" aria-label="Crayon '+c[1].toLowerCase()+'"><i style="background:'+c[0]+'"></i></button>'; }).join('')+
      '<button type="button" data-o="noeud">● Nœud</button><button type="button" data-o="gomme">Gomme</button><button type="button" data-d="annuler">↶ Annuler</button><button type="button" data-d="vider">Tout effacer</button><button type="button" class="btn dess-ok" data-d="ok">Enregistrer mon dessin</button></div>'+
      '<div class="dess-f"><canvas width="'+LARG+'" height="'+HAUT+'"></canvas><canvas width="'+LARG+'" height="'+HAUT+'" tabindex="0" aria-label="Feuille de dessin"></canvas></div></div>';
    document.body.appendChild(v); B.classList.add('dess-on');
    var cs=$$('canvas',v), bas=cs[0].getContext('2d'), haut=cs[1].getContext('2d'), feuille=cs[1];
    function peindreFond(){
      bas.fillStyle='#fff'; bas.fillRect(0,0,LARG,HAUT);
      if(fondImg){ var k=Math.min(LARG/fondImg.naturalWidth,HAUT/fondImg.naturalHeight), w=fondImg.naturalWidth*k, h=fondImg.naturalHeight*k; bas.drawImage(fondImg,(LARG-w)/2,(HAUT-h)/2,w,h); }
      else if(genre==='tubes') fondTubes(bas);
    }
    function tracer(t){
      var p=t.p, i; haut.save(); haut.globalCompositeOperation=t.g?'destination-out':'source-over'; haut.strokeStyle=haut.fillStyle=t.c||'#000'; haut.lineCap=haut.lineJoin='round'; haut.lineWidth=t.g?44:6;
      haut.beginPath();
      if(t.n || p.length<4){ haut.arc(p[0],p[1],t.n?12:t.g?22:3,0,7); haut.fill(); haut.restore(); return; }
      haut.moveTo(p[0],p[1]);
      for(i=2;i<p.length-2;i+=2) haut.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);
      haut.lineTo(p[p.length-2],p[p.length-1]); haut.stroke(); haut.restore();
    }
    function tout(){ haut.clearRect(0,0,LARG,HAUT); traits.forEach(tracer); if(cours) tracer(cours); }
    function garde(){ zone._traits=traits; zone._sale=true; try{ if(!fondImg) sessionStorage.setItem(cleDessin(code),JSON.stringify(traits)); }catch(e){} }
    function boutons(){ $$('[data-c]',v).forEach(function(b){ b.setAttribute('aria-pressed',outil==='trait'&&b.dataset.c===coul); }); $$('[data-o]',v).forEach(function(b){ b.setAttribute('aria-pressed',outil===b.dataset.o); }); }
    function ou(e){ var r=feuille.getBoundingClientRect(); return [Math.round((e.clientX-r.left)*LARG/r.width),Math.round((e.clientY-r.top)*HAUT/r.height)]; }
    feuille.addEventListener('pointerdown',function(e){
      if(e.pointerType==='pen') stylet=true; else if(stylet && e.pointerType==='touch') return;   /* la paume posée à côté du stylet */
      if(cours || (e.button && e.button>0)) return; e.preventDefault(); try{ feuille.setPointerCapture(e.pointerId); }catch(x){}
      cours={c:outil==='noeud'?'#c2410c':coul,g:outil==='gomme'?1:0,n:outil==='noeud'?1:0,p:ou(e),i:e.pointerId}; tout();
    });
    feuille.addEventListener('pointermove',function(e){
      if(!cours || cours.i!==e.pointerId || cours.n) return;
      (e.getCoalescedEvents && e.getCoalescedEvents().length?e.getCoalescedEvents():[e]).forEach(function(x){ var q=ou(x), p=cours.p; if(Math.abs(q[0]-p[p.length-2])+Math.abs(q[1]-p[p.length-1])>2) p.push(q[0],q[1]); }); tout();
    });
    function fini(e){ if(!cours || (e && cours.i!==e.pointerId)) return; delete cours.i; traits.push(cours); cours=null; tout(); garde(); }
    feuille.addEventListener('pointerup',fini); feuille.addEventListener('pointercancel',fini);
    function fermer(){ v.remove(); B.classList.remove('dess-on'); document.removeEventListener('keydown',clavier); var b=$('[data-dessin-ouvre]',zone); if(traits.length && !$('[data-depot-apercu] img',zone)) b.textContent='✏️ Reprendre mon dessin'; b.focus({preventScroll:true}); }
    function clavier(e){ if(e.key==='Escape'){ e.preventDefault(); fermer(); } }
    document.addEventListener('keydown',clavier);
    v.addEventListener('click',function(e){
      var b=e.target.closest('button'); if(!b) return;
      if(b.dataset.c){ coul=b.dataset.c; outil='trait'; }
      else if(b.dataset.o) outil=b.dataset.o;
      else if(b.dataset.d==='annuler'){ traits.pop(); tout(); garde(); }
      else if(b.dataset.d==='vider'){
        if(!b.dataset.sur){ b.dataset.sur='1'; b.textContent='Tout effacer, sûr ?'; setTimeout(function(){ delete b.dataset.sur; b.textContent='Tout effacer'; },3000); return; }
        traits.length=0; fondImg=zone._fond=null; peindreFond(); tout(); garde();
      }
      else if(b.dataset.d==='fermer'){ fermer(); return; }
      else if(b.dataset.d==='ok'){
        bas.drawImage(cs[1],0,0);
        cs[0].toBlob(function(bl){
          var d=new DataTransfer(); d.items.add(new File([bl],code+'.jpg',{type:'image/jpeg'}));
          zone._dessine=true; input.files=d.files; input.dispatchEvent(new Event('change',{bubbles:true})); zone._dessine=false; zone._sale=false;
          fermer(); $('[data-dessin-ouvre]',zone).textContent='✏️ Modifier mon dessin';
        },'image/jpeg',.92); return;
      }
      boutons();
    });
    peindreFond(); tout(); boutons(); feuille.focus({preventScroll:true});
  }
  $$('[data-dessin]',sec).forEach(function(z){
    $('[data-dessin-ouvre]',z).addEventListener('click',function(){ dessiner(z); });
    /* une photo remplace le dessin : ses traits n'ont plus lieu d'être */
    $('input[type=file]',z).addEventListener('change',function(){ if(z._dessine) return; z._traits=z._fond=null; z._sale=false; try{ sessionStorage.removeItem(cleDessin(z.getAttribute('data-depot-code'))); }catch(e){} $('[data-dessin-ouvre]',z).textContent='✏️ Dessiner ici'; },true);
  });

  /* ---------- §5 Écrire un calcul ----------
     La réponse reste un texte ordinaire : (a)/(b). À l'écran, la fraction
     s'empile ; les signes d'origine sont gardés, invisibles, pour que le moteur
     relise exactement ce que l'élève a écrit. */
  var CALCUL=/^SON-TP(1A2|1B2|1B3|1C2|2B1|2B3|2C1|2C2)$/, FRAC=/\(([^()]{1,60})\)\s*\/\s*\(([^()]{1,60})\)/g;
  function empile(t){ return esc(t).replace(FRAC,'<span class="tpf"><span><i>(</i>$1<i>)</i></span><i>/</i><span><i>(</i>$2<i>)</i></span></span>'); }
  function decorer(e){ if(e.querySelector('.tpf')) return; var t=e.textContent; FRAC.lastIndex=0; if(FRAC.test(t)){ FRAC.lastIndex=0; e.innerHTML=empile(t); } }
  $$('[data-focus-echo]',sec).forEach(function(e){ decorer(e); new MutationObserver(function(){ decorer(e); }).observe(e,{childList:true,characterData:true,subtree:true}); });
  /* Ce qui se tape est gardé dans l'onglet, au nom du compte, comme les traits d'un
     dessin : passer à l'appareil photo ou à Excel peut suffire à recharger la page
     sur un iPad. Le brouillon s'efface quand la base a répondu que la réponse y est. */
  function cleTexte(code){ return 'tp-texte:'+((moi&&moi.eleveId)||'invite')+':'+code; }
  function brouillon(code){ try{ return sessionStorage.getItem(cleTexte(code))||''; }catch(e){ return ''; } }
  function garderTexte(code,x){ try{ if(x && x.trim()) sessionStorage.setItem(cleTexte(code),x); else sessionStorage.removeItem(cleTexte(code)); }catch(e){} }
  function echo(c){ var e=c && $('[data-focus-echo]',c); return e && c.classList.contains('rempli') ? e.textContent.trim() : ''; }
  function finScene(sc){
    var c=sc._champ; if(!c || !/^SON-TP/.test(c.dataset.focusCode||'')) return;
    garderTexte(c.dataset.focusCode, c.dataset.envoi==='ok' ? '' : echo(c)); rendreBrouillons();
  }
  function rendreBrouillons(){
    $$('[data-focus-code^="SON-TP"]',sec).forEach(function(c){
      if(c._scene) return;
      var code=c.dataset.focusCode, b=brouillon(code), a=!!b && b.trim()!==echo(c);
      if(b && !a && c.dataset.envoi==='ok') garderTexte(code,'');
      if(!!c._brouillon===a) return; c._brouillon=a; c.classList.toggle('brouillon',a);
      $$('[data-focus-ouvrir],[data-focus-modifier]',c).forEach(function(x){ if(!x.dataset.libelle) x.dataset.libelle=x.innerHTML; x.innerHTML=a?'✍️ Reprendre mon brouillon':x.dataset.libelle; });
    });
  }
  function enrichir(sc){
    var code=(sc._champ && sc._champ.dataset.focusCode)||''; if(!/^SON-TP/.test(code) || sc.querySelector('.tp-ap')) return;
    var ta=$('textarea',sc), pal=$('[data-palette]',sc), bs=$('[data-symboles]',sc), ap=document.createElement('div');
    ap.className='tp-ap'; ap.hidden=true; ap.setAttribute('aria-hidden','true'); ta.parentNode.insertBefore(ap,ta.nextSibling);
    function apercu(){ FRAC.lastIndex=0; var o=FRAC.test(ta.value); FRAC.lastIndex=0; ap.hidden=!o; if(o) ap.innerHTML='<b>Ton calcul</b> '+empile(ta.value); }
    ta.addEventListener('input',apercu); apercu();
    var b0=brouillon(code); sc._champ._brouillon=false;
    if(b0 && b0.trim()!==ta.value.trim()){ ta.value=b0; ta.setSelectionRange(b0.length,b0.length); ta.dispatchEvent(new Event('input')); }
    ta.addEventListener('input',function(){ garderTexte(code,ta.value); });
    if(pal){
      /* une seule ligne utile au TP : la palette entière poussait « Valider » hors de l'écran */
      $$('.fp-ligne',pal).forEach(function(x){ if(!$('.fp-mode',x)) x.hidden=true; }); var aide=$('.fp-aide',pal); if(aide) aide.hidden=true;
      var l=document.createElement('div'); l.className='fp-ligne'; l.innerHTML='<span class="fp-nom">Calcul</span><button type="button" class="fp-s tp-fr" aria-label="Insérer une fraction"><span class="tpf"><span>a</span><span>b</span></span> fraction</button>'+
        ['×','√','²','⁻¹','≈','μ','f = ','T = ','L = ',' ms',' Hz'].map(function(s){ return '<button type="button" class="fp-s" data-s="'+s+'">'+s.trim()+'</button>'; }).join('');
      pal.insertBefore(l,pal.firstChild);
      $('.tp-fr',l).addEventListener('click',function(e){ e.stopPropagation(); var s=ta.selectionStart, f=ta.selectionEnd, d=ta.value.slice(s,f); ta.value=ta.value.slice(0,s)+'('+d+')/()'+ta.value.slice(f); var c=d?s+d.length+4:s+1; ta.setSelectionRange(c,c); ta.dispatchEvent(new Event('input')); ta.focus(); });
      if(CALCUL.test(code) && pal.hidden && bs) bs.click();
      else if(!CALCUL.test(code) && !pal.hidden && bs) bs.click();
    }
  }
  new MutationObserver(function(ms){ ms.forEach(function(m){ [].forEach.call(m.addedNodes,function(n){ if(n.nodeType===1 && n.classList.contains('focus-scene')) enrichir(n); });
    [].forEach.call(m.removedNodes,function(n){ if(n.nodeType===1 && n.classList.contains('focus-scene')) finScene(n); }); }); }).observe(B,{childList:true});

  /* ---------- §6 « Manipuler » reste à l'écran ----------
     Les deux colonnes sont collantes : la plus courte suit le défilement et
     s'arrête avec la partie. Trop haute pour l'écran, une colonne se cale par le bas. */
  var barre=$('.tp-barre',sec), cols=$$('.tp-duo > .tpz',sec);
  function caler(){
    if(!B.classList.contains('tp-mode')) return;
    var h=(barre?barre.offsetHeight:60)+12, H=window.innerHeight;
    cols.forEach(function(c){ if(c.offsetHeight) c.style.top=Math.min(h,H-c.offsetHeight-14)+'px'; });
  }
  if(window.ResizeObserver){ var ro=new ResizeObserver(function(){ requestAnimationFrame(caler); }); cols.forEach(function(c){ ro.observe(c); }); }
  window.addEventListener('resize',caler);

  /* ---------- §7 Rien ne se perd ----------
     Une réponse ou une image restée en échec repart toute seule : au retour du
     réseau, au retour sur l'onglet, à l'ouverture de « Rendre », avant l'envoi, avant
     une reconnexion. Et ce qui a été déposé sur un autre appareil (la copie d'écran
     faite à l'ordinateur) arrive ici, sinon il manquerait au rendu. */
  function dire(z,texte,cl){ var v=$('.verdict',z); if(v){ v.className='verdict show '+(cl||'ok'); v.textContent=texte; } }
  function enBlob(url){ var m=/^data:([^;,]+);base64,(.*)$/.exec(url||''); if(!m) return null; var s=atob(m[2]), u=new Uint8Array(s.length), i; for(i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return new Blob([u],{type:m[1]}); }
  function encore(t){ return rendue() ? '' : t; }
  /* le moteur ne compte que les réponses rédigées : un dessin ou un classeur peut encore manquer */
  $$('[data-focus-code^="SON-TP"] .verdict',sec).forEach(function(v){
    new MutationObserver(function(){ var t=v.textContent, n=t.replace('Tu peux passer à la suite.','L’onglet Rendre te dit ce qu’il te reste à faire.'); if(n!==t) v.textContent=n; }).observe(v,{childList:true,characterData:true,subtree:true});
  });
  function enPanne(){ return $$('[data-focus-code^="SON-TP"][data-envoi="echec"],[data-depot-code^="SON-TP"][data-envoi="echec"],[data-depot-code^="SON-TP"][data-envoi="invite"]',sec); }
  function pousser(){
    if(!P || !moi) return Promise.resolve();
    return Promise.all(enPanne().map(function(z){
      var code=z.dataset.focusCode, x=code?echo(z):$('[data-depot-apercu] img',z), b=code?null:x && enBlob(x.src);
      if(code ? !x : !b) return null;
      z.dataset.envoi='cours';
      return (code ? P.envoyerReponse(code,x) : P.deposerImage(T.sequence,z.getAttribute('data-depot-code'),b)).then(function(){
        if(code && echo(z)!==x) return;                    /* réécrite entre-temps : l'autre envoi décide */
        z.dataset.envoi='ok'; dire(z,code?'✅ Réponse enregistrée.'+encore(' Tu peux encore la modifier.'):'✅ Image enregistrée.'+encore(' Tu peux la remplacer en en déposant une autre.'));
      },function(e){ if(deconnecte(e)) perdue=true; if(z.dataset.envoi==='cours') z.dataset.envoi='echec'; });
    }));
  }
  function tirer(){
    if(!P || !moi) return Promise.resolve();
    var textes=[], images=[];
    postes().forEach(function(n){ T.postes[n].questions.forEach(function(q){ if(q.texte) textes.push(q.code); if(q.photo) images.push(q.code); if(q.dessin) images.push(q.dessin); }); });
    return Promise.all([P.mesReponses(textes).then(function(l){ (l||[]).forEach(function(r){
      var c=champDe(r.code_activite), x=(r.texte||'').trim(); if(!c || !x || c._scene || x===echo(c)) return;
      if(c.classList.contains('rempli') && c.dataset.envoi!=='ok') return;            /* celle d'ici n'est pas partie : elle l'emporte */
      var e=$('[data-focus-echo]',c), a=$('.gaction',c); e.textContent=r.texte; e.style.display='block'; if(a) a.style.display='none';
      c.classList.add('rempli'); c.dataset.envoi='ok'; dire(c,'✅ Réponse enregistrée.'+encore(' Tu peux encore la modifier.'));
    }); },function(){})].concat(images.filter(function(c){ return zoneDe(c) && !imageDe(c); }).map(function(c){
      return P.lireImage(T.sequence,c).then(function(u){
        if(!u || imageDe(c)) return; var z=zoneDe(c), i=document.createElement('img'); i.src=u; i.alt='Ton image déposée';
        $('[data-depot-apercu]',z).appendChild(i); dire(z,'✅ Image enregistrée.'+encore(' Tu peux la remplacer en en déposant une autre.'));
      },function(){});
    }))).then(function(){ document.dispatchEvent(new CustomEvent('reponses-rehydratees')); });
  }
  var accord=null;
  function accorder(){           /* le compte, ce qui part, ce qui arrive, où en est l'envoi */
    if(!P) return Promise.resolve();
    if(!accord) accord=retrouver().then(pousser).then(tirer).then(relireServeur).then(comparer).catch(function(){}).then(function(){ accord=null; rendreBrouillons(); montrerTout(); });
    return accord;
  }
  if(P && P.surRechargement) P.surRechargement(function(){
    /* le compte qui revient est-il bien celui de cette page ? */
    return P.session().then(function(m){ if(m && moi && m.eleveId===moi.eleveId) return pousser(); });
  });
  new MutationObserver(function(ms){
    ms.forEach(function(m){ if(m.target.dataset.envoi==='ok') rendreBrouillons(); });
    comparer().then(montrerRendu);
  }).observe(sec,{subtree:true,attributes:true,attributeFilter:['data-envoi']});

  /* ---------- §8 Rendre le TP ---------- */
  var rendu=$('[data-tp-rendu]'), demande=false, envoi=false, message='', ecart=false, bloque=[], quandMeme=false;
  function champDe(code){ return $('[data-focus-code="'+code+'"]',sec); }
  function texteDe(code){ var c=champDe(code), e=c && $('[data-focus-echo]',c); return e && c.classList.contains('rempli') ? e.textContent.trim() : ''; }
  function zoneDe(code){ return $('[data-depot-code="'+code+'"]',sec); }
  function imageDe(code){ var z=zoneDe(code); return z ? $('[data-depot-apercu] img',z) : null; }
  function postes(){ return [T.obligatoire].concat(etat.choix?[etat.choix]:[]); }
  function questions(){ var l=[]; postes().forEach(function(n){ T.postes[n].questions.forEach(function(q){
    var c=q.texte?champDe(q.code):zoneDe(q.code), faite=q.texte?!!texteDe(q.code):!!imageDe(q.code), z=q.photo?zoneDe(q.code):null, d=q.dessin?zoneDe(q.dessin):null;
    function rate(x){ return !!x && /^(echec|invite)$/.test(x.dataset.envoi||''); } function part(x){ return !!x && x.dataset.envoi==='cours'; }
    var pb=q.texte && c && (c._scene || c._brouillon) ? 'brouillon non validé' : q.texte && rate(c) ? 'pas encore enregistrée' : rate(z) ? 'image non enregistrée' : rate(d) || dessinSeul(d) ? 'dessin non enregistré' : part(c)||part(z)||part(d) ? 'envoi en cours' : '';
    l.push({p:n,q:q,faite:faite,pb:pb}); }); }); return l; }
  /* un dessin fait, mais jamais enregistré : fenêtre fermée trop vite, page rechargée */
  function dessinSeul(z){
    if(!z || !z.hasAttribute('data-dessin')) return false;
    if(z._sale) return !!(z._traits && z._traits.length);
    if($('[data-depot-apercu] img',z)) return false;
    try{ return (JSON.parse(sessionStorage.getItem(cleDessin(z.getAttribute('data-depot-code')))||'[]')||[]).length>0; }catch(e){ return false; }
  }
  function sha(url){
    var m=/^data:[^,]*;base64,(.*)$/.exec(url||''); if(!m) return Promise.resolve('');
    var s=atob(m[1]), u=new Uint8Array(s.length), i; for(i=0;i<s.length;i++) u[i]=s.charCodeAt(i);
    return crypto.subtle.digest('SHA-256',u).then(function(h){ return [].map.call(new Uint8Array(h),function(x){ return ('0'+x.toString(16)).slice(-2); }).join(''); });
  }
  function photographier(){
    var champs={}, photos={}, attente=[], maintenant=new Date(Date.now()+decalage).toISOString();
    postes().forEach(function(n){ T.postes[n].questions.forEach(function(q){
      if(q.texte){ var t=texteDe(q.code); if(t) champs[q.code]=t; }
      [q.photo?q.code:'',q.dessin||''].forEach(function(c){ var i=c && imageDe(c); if(i && !/^(echec|invite|cours)$/.test(zoneDe(c).dataset.envoi||'')) attente.push(sha(i.src).then(function(h){ photos[c]={le:maintenant,sha:h}; })); });
    }); });
    return Promise.all(attente).then(function(){ return {v:1,seance:etat.seance,paillasse:etat.paillasse||'',choix:etat.choix,champs:champs,photos:photos}; });
  }
  /* un nouvel envoi est permis : l'élève a-t-il changé quelque chose depuis le précédent ? */
  function comparer(){
    var e=serveur && serveur.envoi; if(!e || !e.champs || rendue()){ ecart=false; return Promise.resolve(); }
    return photographier().then(function(c){
      function autre(a,b,v){ return Object.keys(a).some(function(k){ return v(a[k])!==v((b||{})[k]); }); }
      ecart=(e.choix && e.choix!==c.choix) || autre(c.champs,e.champs,function(x){ return x||''; }) || autre(c.photos,e.photos,function(x){ return (x&&x.sha)||''; });
    },function(){});
  }
  function fenetre(){           /* où en est le rendu : avant, ouvert, ferme */
    if(!etat.seance) return 'fiche';
    if(Date.now()+decalage<permis()+9e5) return 'ouvert';          /* permission du professeur : 15 minutes au moins */
    var a=aujourdhui(), s=serveur && (serveur.seances||[]).filter(function(x){ return x.jour===etat.seance; })[0];
    if(a<etat.seance) return 'avant';
    if(s && s.ferme_le) return Date.now()+decalage<new Date(s.ferme_le).getTime() ? 'ouvert' : 'ferme';
    return a===etat.seance ? 'ouvert' : 'ferme';
  }
  /* un autre jour de TP que celui de la fiche, aujourd'hui ou plus tard : absent, ou date cochée trop vite */
  function autreJour(){
    if(!etat.seance) return ''; if(jourFixe()) return jourFixe()===etat.seance ? '' : jourFixe();
    var a=aujourdhui(), f=fenetre();
    if(f==='ouvert') return ''; if(jours().indexOf(a)>=0 && a!==etat.seance) return a;
    return f==='ferme' ? jours().filter(function(j){ return j>a; })[0]||'' : '';
  }
  /* trois cas, trois phrases : noté un autre jour, présent aujourd'hui, absent la première fois */
  function phraseJour(aj){
    var x=esc(ditJour(etat.seance)), y=esc(ditJour(aj));
    return jourFixe() ? '<b>Ta fiche indique le '+x+'</b>, mais tu as fait ton TP le '+y+'.'
      : aj===aujourdhui() ? '<b>Ta fiche indique le '+x+'.</b> Tu fais le TP aujourd’hui'+NB+'?'
      : '<b>Les envois du '+x+' sont fermés.</b> Si tu étais absent, et que tu fais le TP le '+y+', change ta séance.';
  }
  /* TP rendu, ou envois fermés : plus rien ne change. Une image remplacée effacerait celle qui a été rendue */
  var note=null;
  function montrerCloture(){
    var parti=!prof() && !!moi && rendue(), clos=parti || (!prof() && !!moi && complete() && fenetre()==='ferme'), aj=clos && !parti?autreJour():'';
    $$('[data-focus-code^="SON-TP"]',sec).forEach(function(c){ $$('[data-focus-ouvrir],[data-focus-modifier]',c).forEach(function(b){ b.disabled=clos; }); });
    $$('[data-depot-code^="SON-TP"]',sec).forEach(function(z){ z.classList.toggle('tp-clos',clos); $$('input,[data-dessin-ouvre]',z).forEach(function(b){ b.disabled=clos; }); });
    if(clos) $$('.verdict.show',sec).forEach(function(v){ var t=v.textContent, n=t.replace(/\s*Tu peux (encore la modifier|la remplacer[^.]*)\./,''); if(n!==t && v.closest('[data-focus-code^="SON-TP"],[data-depot-code^="SON-TP"]')) v.textContent=n; });
    if(!note){ note=document.createElement('p'); note.className='tp-note'; note.setAttribute('role','status'); if(barre) barre.parentNode.insertBefore(note,barre.nextSibling); note.addEventListener('click',function(e){ if(e.target.closest('button')) changerSeance(); }); }
    var h=!clos || (serveur && serveur.correction) ? '' : aj ? phraseJour(aj)+' <button type="button" class="btn ghost">Changer ma séance</button>' : parti ? '<b>✅ Ton TP est rendu.</b> Tes réponses ne se modifient plus.' : '<b>Les envois sont fermés.</b> Tes réponses ne se modifient plus.';
    if(note._h!==h){ note._h=h; note.innerHTML=h; } note.hidden=!h;
  }
  sec.addEventListener('change',function(e){ if(e.target.closest('.tp-clos')){ e.stopImmediatePropagation(); e.preventDefault(); e.target.value=''; } },true);
  function changerSeance(){ modifier=true; if(fiche) fiche.dataset.vue=''; montrerFiche(); document.dispatchEvent(new CustomEvent('tp-aller',{detail:{poste:'0',cible:fiche}})); }
  function correction(k){
    var L='<div class="rd-note"><b>'+fr(k.note)+'</b> sur '+fr(k.sur)+'</div>'+(k.commentaire?'<blockquote>'+esc(k.commentaire)+'</blockquote>':'');
    L+='<table class="doc-table rd-t"><tr><th>Pendant la séance</th><th>Points</th></tr>'+T.seance.criteres.map(function(c){ var x=(k.seance||{})[c.code]; return '<tr><td>'+esc(c.titre)+'</td><td>'+(x==null?'–':fr(x))+' sur '+fr(c.pts)+'</td></tr>'; }).join('')+'</table>';
    [T.obligatoire].concat(k.choix||etat.choix||[]).forEach(function(n){ L+='<table class="doc-table rd-t"><tr><th>'+posteCourt(n)+'</th><th>Points</th></tr>'+T.postes[n].questions.map(function(q){ var x=(k.points||{})[q.code], m=x&&typeof x==='object'?x.mot||x.m:'', p=x&&typeof x==='object'?x.pts!=null?x.pts:x.p:x; return '<tr><td><b>'+q.n+'</b> '+esc(q.titre)+(m?'<br><i>'+esc(m)+'</i>':'')+'</td><td>'+(p==null?'–':fr(p))+' sur '+fr(q.pts)+'</td></tr>'; }).join('')+'</table>'; });
    return L;
  }
  /* ce qui manque, poste par poste : l'envoi parti après le premier poste est la fausse manœuvre à éviter */
  function manques(l){
    return '<ul class="rd-m">'+postes().map(function(n){
      var d=l.filter(function(x){ return x.p===n; }), v=d.filter(function(x){ return !x.faite; }), w=d.filter(function(x){ return x.pb && x.faite; });
      function num(t){ return t.map(function(x){ return x.q.n; }).join(', '); }
      if(!v.length && !w.length) return '';
      return '<li><b>Poste '+n+NB+':</b> '+(v.length===d.length?'tu n’as encore répondu à aucune question.':[v.length?'sans réponse'+NB+': '+num(v):'',w.length?'à vérifier'+NB+': '+num(w):''].filter(Boolean).join(' ; ')+'.')+'</li>';
    }).join('')+'</ul>';
  }
  function montrerRendu(){
    if(!rendu) return;
    var h='<h3>📤 Rendre mon TP</h3>', f=fenetre(), e=serveur && serveur.envoi, k=serveur && serveur.correction;
    if(k){ rendu.innerHTML='<h3>✅ Mon TP corrigé</h3>'+correction(k); return; }
    if(P && (!moi || perdue)){ h+='<p class="rd-al"><b>'+(perdue?'Tu as été déconnecté.</b> Reconnecte-toi'+NB+': rien de ce que tu as fait ici ne sera perdu.':'Ton compte n’est pas joint.</b> Vérifie la connexion, ou connecte-toi. Sans compte, ton travail n’est pas enregistré, et il ne peut pas être rendu.')+'</p><div class="rd-b"><button type="button" class="btn" data-rd="compte">Me connecter</button></div>'; }
    var parti=rendue();
    if(e) h+='<p class="rd-ok"><b>✅ TP rendu à '+ditHeure(e.envoye_le)+'.</b> C’est cet envoi qui sera corrigé.'+(parti?' Tes réponses ne se modifient plus.'+(aujourdhui()===e.jour?' Si tu t’es trompé, appelle ton professeur avant de sortir.':''):'')+'</p>';
    if(e && !parti && f==='ouvert') h+='<p class="rd-al"><b>Ton professeur t’autorise un nouvel envoi.</b> '+(ecart?'Tu as modifié ton TP'+NB+': rends-le de nouveau, sinon ton professeur ne verra pas le changement.':'Corrige tes réponses, puis rends ton TP de nouveau. Il remplacera le premier.')+'</p>';
    var aj=parti?'':autreJour(); if(aj && complete()) h+='<p class="rd-al">'+phraseJour(aj)+' <button type="button" class="btn ghost" data-rd="seance">Changer ma séance</button></p>';
    if(!complete() && !parti) h+='<p class="rd-al"><b>Ta fiche n’est pas complète.</b> Il faut ton nom, ta séance et ton deuxième poste. <button type="button" class="btn ghost" data-rd="fiche">Remplir ma fiche</button></p>';
    var l=questions(), reste=l.filter(function(x){ return !x.faite; }), pb=l.filter(function(x){ return x.pb; });
    h+='<div class="rd-g">'+postes().map(function(n){ return '<div class="rd-p"><b>'+posteCourt(n)+'</b><ul>'+l.filter(function(x){ return x.p===n; }).map(function(x){ return '<li class="'+(x.pb?'pb':x.faite?'fait':'reste')+'"><button type="button" data-va="'+x.q.code+'"><span class="qn">'+x.q.n+'</span><span>'+esc(x.q.titre)+'</span><i>'+(x.pb||(x.faite?'fait':'à faire'))+'</i></button></li>'; }).join('')+'</ul></div>'; }).join('')+'</div>';
    if(f==='avant' && !parti && !(aj && aj===aujourdhui())) h+='<p class="rd-in">Tu rendras ton TP le <b>'+esc(ditJour(etat.seance))+'</b>, avant de sortir. D’ici là, tes réponses sont gardées et tu peux les modifier. Un TP rendu ne se modifie plus'+NB+': tu ne le rendras qu’une fois.</p>';
    if(f==='ferme' && !e && !aj) h+='<p class="rd-al"><b>Les envois sont fermés.</b> Aucun TP n’est accepté en retard'+NB+': ton professeur te donnera la date de l’évaluation de remplacement.</p>';
    if(f==='ouvert' && complete() && !parti && (moi||!P)){
      var trou=reste.length+pb.length, seul='<b>Un TP ne se rend qu’une fois.</b> Après, tu ne pourras plus rien modifier.';
      if(demande) h+='<div class="rd-de" role="group" aria-label="Rendre mon TP"><p>'+seul+'</p>'+(trou?manques(l):'<p>Tout est rempli.</p>')+'<div class="rd-b"><button type="button" class="btn" data-rd="oui"'+(envoi?' disabled':'')+'>'+(envoi?'Envoi…':trou?'Rendre quand même mon TP':'Oui, je rends mon TP')+'</button> <button type="button" class="btn ghost" data-rd="non"'+(envoi?' disabled':'')+'>Pas encore</button></div></div>';
      else h+='<p class="rd-in">'+seul+' Rends-le quand tes deux postes sont finis et relus.</p><div class="rd-b"><button type="button" class="btn rd-go" data-rd="go">'+(e?'Rendre de nouveau mon TP':'Rendre mon TP')+'</button></div>';
      if(bloque.length) h+='<p class="rd-al" role="alert"><b>Ton TP n’est pas parti.</b> '+(bloque.length>1?'Ces images ne sont pas enregistrées':'Cette image n’est pas enregistrée')+NB+': '+esc(bloque.join(', '))+'. Dépose-la de nouveau, puis réessaie. Si tu rends sans '+(bloque.length>1?'elles, tu ne pourras plus les':'elle, tu ne pourras plus l’')+(bloque.length>1?' ':'')+'ajouter. <button type="button" class="btn ghost" data-rd="sans">Rendre sans '+(bloque.length>1?'elles':'elle')+'</button></p>';
    }
    if(message) h+='<p class="rd-al" role="status">'+esc(message)+'</p>';
    if(rendu._h!==h){ rendu._h=h; rendu.innerHTML=h; }
    var o=$('.tp-o-rendre',sec); if(o) o.classList.toggle('alerte',!!(e && ecart && f==='ouvert'));
  }
  if(rendu) rendu.addEventListener('click',function(ev){
    var b=ev.target.closest('button'); if(!b) return;
    if(b.dataset.va){ var c=champDe(b.dataset.va)||zoneDe(b.dataset.va), s=c.closest('[data-tp-n]'); document.dispatchEvent(new CustomEvent('tp-aller',{detail:{poste:s.getAttribute('data-tp-n'),cible:c}})); return; }
    var q=b.dataset.rd; if(!q) return; message='';
    if(q==='compte'){ P.reconnecter(); return; }
    if(q==='fiche'){ document.dispatchEvent(new CustomEvent('tp-aller',{detail:{poste:'0',cible:fiche}})); return; }
    if(q==='seance'){ changerSeance(); return; }
    if(q==='go') demande=true; if(q==='non') demande=false;
    quandMeme=q==='sans'; bloque=[];
    if((q==='oui' || q==='sans') && !envoi){
      envoi=true; montrerRendu();
      var avant=(serveur && serveur.envoi && serveur.envoi.version)||0;
      (accord||Promise.resolve()).then(accorder).then(function(){
        bloque=questions().filter(function(x){ return /^(image|dessin) non enregistré/.test(x.pb) && !(x.q.dessin && dessinSeul(zoneDe(x.q.dessin))); }).map(function(x){ return x.q.n+', '+x.q.titre; });
        if(bloque.length && !quandMeme) return null;
        bloque=[];
        return photographier().then(function(c){ return P.tpRendre(T.tp,c,etat.id.c).then(function(r){
          /* l'heure s'affiche tout de suite, même si la relecture qui suit échoue */
          serveur=serveur||{}; serveur.envoi={version:r&&r.version,envoye_le:(r&&r.envoye_le)||c.le||new Date(Date.now()+decalage).toISOString(),jour:c.seance,choix:c.choix,champs:c.champs,photos:c.photos}; serveur.renvoi_le=null; ecart=false;
        }); });
      }).catch(function(e){
        if(deconnecte(e)) perdue=true;
        /* la réponse a pu se perdre en route alors que l'envoi est arrivé : on demande à la base */
        return relireServeur().then(function(){
          if(((serveur && serveur.envoi && serveur.envoi.version)||0)>avant) return;
          if(perdue) return;
          message=/^(TP_|PAS_|NOM_)/.test((e&&e.code)||'') ? e.message : 'L’envoi n’est pas passé. Vérifie la connexion et réessaie ; si rien ne change, appelle ton professeur avant de sortir.';
        });
      }).then(function(){ demande=false; envoi=false; return relireServeur(); }).then(comparer).then(montrerRendu);
    }
    montrerRendu();
  });

  function montrerTout(){ montrerFiche(); montrerChoix(); montrerAnim(); montrerCloture(); montrerRendu(); caler(); }
  document.addEventListener('tp-poste',function(){ montrerTout(); requestAnimationFrame(caler); if(sec.getAttribute('data-vue')==='rendre') accorder(); });
  document.addEventListener('reponses-rehydratees',function(){ rendreBrouillons(); montrerRendu(); });
  window.addEventListener('online',accorder);
  new MutationObserver(function(){ montrerAnim(); }).observe(B,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',function(){ if(!document.hidden) accorder(); });
  setInterval(function(){ montrerAnim(); montrerCloture(); if(sec.getAttribute('data-vue')==='rendre'){ montrerRendu(); if(rendue() && !document.hidden && !(serveur && serveur.correction)) relireServeur(); } if(P && !document.hidden && (!moi || enPanne().length)) accorder(); },20000);
  demarrer();
})();
