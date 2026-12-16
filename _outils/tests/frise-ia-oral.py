"""Banc du 066 : l'oral de la frise de l'IA, base locale et navigateur.

    QUIZ_PYLIB=<dossier psycopg> python _outils/tests/frise-ia-oral.py [captures]

Postgres jetable (doublures de frise-ia-base.py, 049 puis 066 deux fois),
droits vérifiés sous chaque rôle, puis la tablette, le tableau et la page
de note jouent ensemble sur la vraie logique SQL. Rien ne sort du poste.
"""
import base64, functools, http.server, importlib.util, json, os, re, shutil, subprocess, sys, tempfile, threading, time
from pathlib import Path
from urllib.parse import urlparse
if os.environ.get('QUIZ_PYLIB'): sys.path.insert(0, os.environ['QUIZ_PYLIB'])
import psycopg
from playwright.sync_api import sync_playwright
ICI = Path(__file__).parent; RACINE = ICI.parents[1]
sp = importlib.util.spec_from_file_location('fb', ICI / 'frise-ia-base.py'); fb = importlib.util.module_from_spec(sp); sp.loader.exec_module(fb)
SUPA = 'https://ztyvuiaohxekuyjeoaxz.supabase.co'; CAP = Path(sys.argv[1]) if len(sys.argv) > 1 else None
U = lambda k: '00000000-0000-4000-8000-%012d' % k
PROF, AUTRE, C1, C2 = U(1), U(2), U(11), U(12)
SUJETS = ['pascaline', 'jacquard', 'eniac', 'ada-lovelace', 'shannon-bit', 'chatgpt', 'mistral', 'deep-blue', 'perceptron', 'ai-act', None]
fautes = []
def ok(c, m):
    print(('  ✓ ' if c else '  ✗ ') + m)
    if not c: fautes.append(m)

d = Path(tempfile.mkdtemp(prefix='oral-pg-')); port = fb.port_libre(); Q = subprocess.DEVNULL
subprocess.run([fb.binaire('initdb'), '-D', str(d / 'data'), '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C'], check=True, capture_output=True)
subprocess.run([fb.binaire('pg_ctl'), '-D', str(d / 'data'), '-o', f'-p {port} -c listen_addresses=127.0.0.1 -c lc_messages=C', '-l', str(d / 'log'), '-w', 'start'], check=True, stdin=Q, stdout=Q, stderr=Q)
try:
    cx = psycopg.connect(f'host=127.0.0.1 port={port} user=postgres dbname=postgres', autocommit=True)
    cx.execute(fb.DOUBLURES)
    cx.execute("""create function public.mes_classes() returns setof uuid language sql stable security definer set search_path='' as
      $$ select classe_id from public.enseignants_classes where auth_id = (select auth.uid()) $$;
      create function public.verrouiller_observateurs() returns int language sql as 'select 0';
      alter table public.classes add libelle text, add actif boolean default true;""")
    cx.execute((RACINE / 'bdd/schema/049-frise-ia.sql').read_text(encoding='utf-8'))
    for k in (1, 2):
        r = cx.execute((RACINE / 'bdd/schema/066-frise-ia-oral.sql').read_text(encoding='utf-8'))
        while r.nextset(): pass
        ok(all(r.fetchone()), f'066 passage {k} : vérifications vraies')
    cx.execute('insert into public.classes(id,code,espace,libelle) values (%s,%s,%s,%s),(%s,%s,%s,%s)', (C1, 'EST606', 'est', 'Terminale 6', C2, 'EST303', 'est', 'Terminale 3'))
    cx.execute('insert into public.enseignants_classes values (%s,%s),(%s,%s),(%s,%s)', (PROF, C1, PROF, C2, AUTRE, C2))
    E = []
    for i, s in enumerate(SUJETS):
        e, a = U(100 + i), U(200 + i); E.append((e, a))
        cx.execute('insert into auth.users values (%s)', (a,)); cx.execute('insert into public.eleves(id,auth_id,pseudo) values (%s,%s,%s)', (e, a, f'pseudo{i}'))
        cx.execute('insert into public.eleves_classes values (%s,%s)', (e, C1))
        if s:
            cx.execute('insert into public.frise_ia_tirages(eleve_id,classe_id,propositions,sujet) values (%s,%s,%s,%s)', (e, C1, [s, 'x'], s))
            cx.execute('insert into public.frise_ia_questions values (%s,%s)', (e, json.dumps([['mot', 'SECRET-DEF'], ['phrase ?', 'SECRET-B'], ['Vrai ou faux : x.', 'SECRET-C']])))
    verrou = threading.RLock()
    types = {n: dict(zip(a or [], t)) for n, a, t in cx.execute("select proname, proargnames, proargtypes::regtype[]::text[] from pg_proc where pronamespace='public'::regnamespace")}
    def sous(sub, requete, vals=()):
        with verrou, cx.transaction():
            cx.execute('set local role ' + ('authenticated' if sub else 'anon')); cx.execute("select set_config('request.jwt.claims',%s,true)", (json.dumps({'sub': sub}) if sub else '{}',))
            return cx.execute(requete, vals).fetchall()
    def rpc(sub, nom, p):
        a = ', '.join(f'{k} => %s::{types[nom][k]}' for k in p); v = [json.dumps(x) if types[nom][k] == 'jsonb' else x for k, x in p.items()]
        return sous(sub, f'select to_jsonb(x) from (select public.{nom}({a}) x) t' if nom != 'frise_ia_oral_noter' else f'select public.{nom}({a})::text', v)[0][0] or None
    def refuse(m, fn):
        try: fn(); ok(False, m)
        except psycopg.Error: ok(True, m)

    print('Droits'); ELEVE = E[0][1]
    for t in ('notes', 'questions', 'direct'):
        refuse(f'anon ne lit pas frise_ia_{t}', lambda: sous(None, f'select * from public.frise_ia_{t}'))
        refuse(f'un enseignant n’écrit pas en direct dans frise_ia_{t}', lambda: sous(PROF, f'delete from public.frise_ia_{t}'))
    ok(sous(ELEVE, 'select count(*) from public.frise_ia_questions')[0][0] == 0, 'un élève ne voit aucune question')
    ok(sous(AUTRE, 'select count(*) from public.frise_ia_questions')[0][0] == 0, 'un collègue ne voit pas les questions d’une autre classe')
    ok(sous(PROF, 'select count(*) from public.frise_ia_questions')[0][0] == 10, 'l’enseignant voit ses dix questions')
    for qui, n in ((ELEVE, 'un élève'), (AUTRE, 'un collègue'), (None, 'anon')):
        refuse(f'{n} ne lit pas les notes de la classe', lambda: rpc(qui, 'frise_ia_oral_lire', {'p_classe': C1}))
        refuse(f'{n} ne note pas', lambda: rpc(qui, 'frise_ia_oral_noter', {'p_classe': C1, 'p_eleve': E[0][0], 'p_note': {'o_lire': 2}}))
        refuse(f'{n} ne pilote pas le tableau', lambda: rpc(qui, 'frise_ia_direct_ecrire', {'p_classe': C1, 'p_etat': {}}))
        refuse(f'{n} ne publie pas', lambda: rpc(qui, 'frise_ia_oral_publier', {'p_classe': C1, 'p_oui': True}))
    refuse('hors barème refusé', lambda: rpc(PROF, 'frise_ia_oral_noter', {'p_classe': C1, 'p_eleve': E[0][0], 'p_note': {'o_lire': 3}}))
    refuse('quart de point refusé', lambda: rpc(PROF, 'frise_ia_oral_noter', {'p_classe': C1, 'p_eleve': E[0][0], 'p_note': {'o_lire': .3}}))
    refuse('élève d’une autre classe refusé', lambda: rpc(PROF, 'frise_ia_oral_noter', {'p_classe': C2, 'p_eleve': E[0][0], 'p_note': {'o_lire': 1}}))
    ok(rpc(None, 'frise_ia_tableau', {'p_code': 'ZZZZZZ', 'p_version': 0}) == {'inconnu': True}, 'code inconnu')
    plein = {'o_duree': 2, 'o_lire': 2.5, 'o_vulg': 1.5, 'o_images': 1, 'o_classe': 1.5, 'e_conseils': 2, 'e_redaction': 1.5, 'e_vulg': 2, 'e_consignes': 1, 'e_question': 1.5, 'remarque': 'PRIVE', 'commentaire': 'Bravo', 'publie_le': '2026-01-01'}
    P2 = E[10]; rpc(PROF, 'frise_ia_oral_noter', {'p_classe': C1, 'p_eleve': P2[0], 'p_note': plein})
    ok(rpc(P2[1], 'frise_ia_ma_note', {}) is None, 'pas de note avant publication, même en essayant de la poser')

    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(RACINE))); threading.Thread(target=srv.serve_forever, daemon=True).start()
    B = f'http://127.0.0.1:{srv.server_port}/'
    jwt = lambda sub: 'x.' + base64.urlsafe_b64encode(json.dumps({'sub': sub, 'role': 'authenticated', 'exp': int(time.time()) + 9999}).encode()).decode().rstrip('=') + '.s'
    IMG = (RACINE / 'assets/img/auteur/quizeo-figure.jpg').read_bytes(); reseau = {'ok': True}; vus_tableau = []
    def gerer(route):
        q = route.request; u = urlparse(q.url)
        if u.hostname == '127.0.0.1': return route.continue_()
        if not q.url.startswith(SUPA): fautes.append('requête externe ' + q.url); return route.abort()
        if not reseau['ok'] and '/rpc/' in u.path: return route.abort()
        tok = (q.headers.get('authorization') or '').split(' ')[-1]; sub = None
        try: sub = json.loads(base64.urlsafe_b64decode(tok.split('.')[1] + '==')).get('sub')
        except Exception: pass
        st, r = 200, []
        if u.path.startswith('/storage/v1/object/sign/'):
            if q.method == 'GET': return route.fulfill(status=200, content_type='image/jpeg', body=IMG)
            r = [{'path': p, 'signedURL': f'/object/sign/depots/{p}?token=t' if 'IMG1' in p else None, 'error': None if 'IMG1' in p else 'absent'} for p in q.post_data_json['paths']]
        elif '/rpc/' in u.path:
            nom = u.path.split('/')[-1]
            if nom == 'est_enseignant': r = True
            elif nom == 'mes_classes': r = [C1, C2]
            elif nom in types:
                try: r = rpc(sub, nom, q.post_data_json or {})
                except psycopg.Error as e: st, r = 400, {'message': e.diag.message_primary}
                if nom == 'frise_ia_tableau': vus_tableau.append(json.dumps(r))
            else: r = None
        elif u.path.endswith('/classes'): r = [{'id': C1, 'code': 'EST606', 'libelle': 'Terminale 6 — ES', 'espace': 'est', 'actif': True}, {'id': C2, 'code': 'EST303', 'libelle': 'Terminale 3 — ES', 'espace': 'est', 'actif': True}]
        elif u.path.endswith('/enseignants'): r = [{'libelle': 'Banc'}]
        route.fulfill(status=st, content_type='application/json', body=json.dumps(r), headers={'access-control-allow-origin': '*'})
    print('Tablette et tableau')
    with sync_playwright() as p:
        n = p.chromium.launch(); erreurs = []
        def page(cle, sub, taille=(1180, 820)):
            c = n.new_context(viewport={'width': taille[0], 'height': taille[1]}); c.route('**/*', gerer)
            if cle: c.add_init_script(f"if(!localStorage.getItem('{cle}'))localStorage.setItem('{cle}', JSON.stringify({{access_token:'{jwt(sub)}',refresh_token:'r',expires_at:Date.now()+9e6,ouverte:Date.now(),noms:{{pseudo0:'Nom Essai'}}}}))")
            g = c.new_page(); g.on('pageerror', lambda e: erreurs.append(str(e))); return g
        g = page('snt.prof', PROF); g.goto(B + 'prof/frise-ia-oral.html'); g.wait_for_selector('[data-a=lancer]', timeout=8000)
        g.wait_for_function("document.querySelector('#code').textContent.length===6", timeout=8000); code = g.text_content('#code')
        t = page(None, None, (1280, 720)); t.goto(B + 'tableau/'); t.fill('#code', 'zzzzzz'); t.click('button'); t.wait_for_function("document.querySelector('#msg').textContent.includes('connu')")
        t.fill('#code', code.lower()); t.click('button'); t.wait_for_selector('.cube')
        tirages = set()
        for k in range(6):
            g.click('[data-a=lancer]'); g.wait_for_function("document.querySelector('[data-a=voir]')&&document.querySelector('[data-a=voir]').style.visibility==='visible'", timeout=9000)
            titre = g.inner_text('#images h1'); tirages.add(titre); k or t.wait_for_function('x => document.querySelector("#ecran h1").textContent === x', arg=titre, timeout=8000)
            if k == 0: ok(t.inner_text('#ecran h1') == titre, 'même dé aux deux écrans : ' + titre)
            if k == 0 and CAP: t.screenshot(path=str(CAP / 'b1.png'))
            g.click('[data-a=voir]'); g.wait_for_selector('#notes [data-x]')
            while g.locator('[data-a=suiv]').count(): g.click('[data-a=suiv]')
            if k < 5: g.click('[data-a=fini]')
        ok(len(tirages) == 6, 'six lancers, six thématiques différentes')
        g.click('[data-a=fini]'); g.click('[data-a=lancer]'); g.wait_for_timeout(300); ok('Toutes les thématiques' in g.inner_text('#etat'), 'le dé s’arrête quand tout est passé')
        g.click('#d-themes summary'); g.click('[data-prendre=machines]'); g.wait_for_selector('#images [data-z]'); t.wait_for_selector('.mo img', timeout=5000)
        ok('Nom Essai' in g.inner_text('#notes'), 'le nom s’affiche dans les notes')
        g.click('[data-z="1,0"]'); t.wait_for_selector('.loupe', timeout=5000); ok('Jacquard' in t.inner_text('.loupe') and 'Jacquard' in g.inner_text('#notes h2'), 'toucher une image l’agrandit au tableau et choisit l’élève')
        ok(t.locator('#ecran button').count() == 0, 'aucun bouton au tableau')
        g.click('[data-a=ferme]'); g.click('#notes [data-x="0"]')
        g.click('[data-c=o_duree][data-v="1.5"]'); g.click('[data-a=go]'); g.wait_for_timeout(1300); g.click('[data-a=go]')
        ok(g.inner_text('[data-champ=o_duree] [aria-pressed=true]') == '1,5', 'la durée mise à la main résiste au chrono')
        reseau['ok'] = False
        for c, v in (('o_lire', 2), ('o_vulg', 2.5), ('o_images', 1), ('o_classe', 1.5), ('e_question', .5)): g.click(f'[data-c={c}][data-v="{v}"]')
        g.fill('#rem', 'REMARQUE-PRIVEE'); g.wait_for_function("document.querySelector('#etat').textContent.includes('nouvel essai')", timeout=5000); ok(True, 'coupure réseau signalée')
        t.wait_for_selector('#coupe:not([hidden])', timeout=6000); reseau['ok'] = True
        g.wait_for_function("/^2 not/.test(document.querySelector('#etat').textContent)", timeout=9000)
        x = cx.execute('select o_duree,o_lire,o_vulg,o_images,o_classe,e_question,remarque,duree_s from public.frise_ia_notes where eleve_id=%s', (E[0][0],)).fetchone()
        ok([float(v) for v in x[:6]] == [1.5, 2, 2.5, 1, 1.5, .5] and x[6] == 'REMARQUE-PRIVEE' and x[7] >= 1, 'après la coupure, tout est en base')
        if CAP: g.screenshot(path=str(CAP / 'b2.png')); t.wait_for_timeout(1200); t.screenshot(path=str(CAP / 'b3.png'))
        g.click('[data-m=img]'); ok('Nom Essai' not in g.inner_text('body') and '8,5' not in g.inner_text('body'), 'vue « Images » : ni nom ni note')
        g.click('[data-m=not]'); CAP and g.screenshot(path=str(CAP / 'b4.png')); g.reload(); g.wait_for_selector('#notes h2'); ok(g.inner_text('[data-champ=o_lire] [aria-pressed=true]') == '2', 'tout revient après rechargement')
        g.set_viewport_size({'width': 390, 'height': 844}); g.click('[data-m=deux]'); ok(g.evaluate('document.documentElement.scrollWidth') <= 390, 'tient sur un téléphone')
        fuite = [m for m in ('SECRET', 'REMARQUE', 'Nom Essai', 'pseudo', 'o_lire') if m in ' '.join(vus_tableau)]; ok(not fuite, f'rien de privé envoyé au tableau {fuite}')
        print('Note de l’élève')
        ok(rpc(PROF, 'frise_ia_oral_publier', {'p_classe': C1, 'p_oui': True}) == 1, 'seule la note complète est publiée')
        r = rpc(P2[1], 'frise_ia_ma_note', {}); ok(r['commentaire'] == 'Bravo' and 'remarque' not in r, 'l’élève lit sa note sans la remarque')
        ok(rpc(ELEVE, 'frise_ia_ma_note', {}) is None, 'un autre élève, incomplet, ne voit rien')
        for qui, attendu in ((P2[1], True), (ELEVE, False)):
            e = page('snt.session', qui); e.goto(B + 'pages/term-es-t3-c5-frise-ia.html'); e.wait_for_timeout(2500)
            vu = e.evaluate("!document.querySelector('#ma-note').hidden"); ok(vu == attendu, 'page élève : note ' + ('affichée' if attendu else 'absente'))
            if vu: print('   ', e.evaluate("document.querySelector('#ma-note').textContent")[:90]); CAP and (e.evaluate("document.querySelector('#ma-note').scrollIntoView()"), e.screenshot(path=str(CAP / 'b5.png')))
        ok(not erreurs, f'aucune erreur JavaScript {erreurs[:3]}'); n.close()
    cx.execute("update public.frise_ia_direct set expire_le = now() - interval '1 minute'"); ok(rpc(None, 'frise_ia_tableau', {'p_code': code, 'p_version': 0}) == {'inconnu': True}, 'code périmé refusé')
    ok(rpc(PROF, 'frise_ia_direct_ecrire', {'p_classe': C1, 'p_etat': {}}) != code, 'nouveau code ensuite'); cx.close()
finally:
    subprocess.run([fb.binaire('pg_ctl'), '-D', str(d / 'data'), '-m', 'immediate', 'stop'], stdin=Q, stdout=Q, stderr=Q); shutil.rmtree(d, ignore_errors=True)
print('\n' + ('TOUT PASSE' if not fautes else f'{len(fautes)} FAUTE(S) : ' + ' | '.join(fautes))); sys.exit(bool(fautes))
