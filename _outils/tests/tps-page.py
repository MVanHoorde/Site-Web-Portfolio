"""La page prof/tp-son.html au navigateur : vraie logique SQL (tps-base.py),
fausse connexion, clé des noms d'essai fabriquée ici.

    python _outils/tests/tps-page.py [dossier_captures] [--chromium | --webkit]

Tout ce qui part vers Supabase est intercepté et rejoué sur la base locale,
avec les droits du compte ; toute autre adresse est une faute. Le banc se
place le 29/01/2027 à 11 h 40, dans la base comme dans le navigateur.
"""
import base64
import hashlib
import http.server
import importlib.util
import json
import os
import re
import sys
import threading
import time
from pathlib import Path
from urllib.parse import parse_qsl, unquote, urlparse

import psycopg
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import padding, rsa
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from psycopg import sql as Q
from psycopg.types.json import Jsonb
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
_s = importlib.util.spec_from_file_location('tps_base', Path(__file__).with_name('tps-base.py'))
tb = importlib.util.module_from_spec(_s)
_s.loader.exec_module(tb)
RACINE = tb.RACINE
MOTEURS = [a[2:] for a in sys.argv[1:] if a in ('--chromium', '--webkit')] or ['chromium', 'webkit']
CAPTURES = next((Path(a) for a in sys.argv[1:] if not a.startswith('--')), None)
SUPA = 'https://ztyvuiaohxekuyjeoaxz.supabase.co'
COMPTES = {'prof@banc.fr': tb.PROF, 'galet-1@snt.local': tb.E1}
DEBUT = '2027-01-29T11:40:00+01:00'
RATES = []


def verifie(nom, vrai, detail=''):
    print(('✓ ' if vrai else '✗ ') + nom + ('' if vrai else f'   → {detail}'), flush=True)
    if not vrai:
        RATES.append(nom)


# ---------- la clé d'essai ----------
CLE = rsa.generate_private_key(public_exponent=65537, key_size=3072)


def b64u(n):
    return base64.urlsafe_b64encode(n.to_bytes((n.bit_length() + 7) // 8, 'big')).decode().rstrip('=')


def cle_json(cle=CLE, **plus):
    p = cle.private_numbers()
    jwk = {'kty': 'RSA', 'alg': 'RSA-OAEP-256', 'ext': True, 'key_ops': ['decrypt'], 'n': b64u(p.public_numbers.n), 'e': b64u(p.public_numbers.e),
           'd': b64u(p.d), 'p': b64u(p.p), 'q': b64u(p.q), 'dp': b64u(p.dmp1), 'dq': b64u(p.dmq1), 'qi': b64u(p.iqmp)}
    return json.dumps({'cle_privee': jwk, **plus}).encode()


def chiffre(n, p, avec=''):
    """Comme la tablette de l'élève : une clé AES par envoi, chiffrée par la clé publique."""
    k, iv = os.urandom(32), os.urandom(12)
    env = CLE.public_key().encrypt(k, padding.OAEP(mgf=padding.MGF1(hashes.SHA256()), algorithm=hashes.SHA256(), label=None))
    don = AESGCM(k).encrypt(iv, json.dumps({'n': n, 'p': p, 'avec': avec}, ensure_ascii=False).encode(), None)
    return 'h1.' + '.'.join(base64.b64encode(x).decode() for x in (env, iv, don))


# ---------- le site ----------
class Site(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, chemin):
        p = unquote(urlparse(chemin).path)
        if p.startswith('/Site-Web-Portfolio/') and '..' not in p:
            return str(RACINE / p[len('/Site-Web-Portfolio/'):])
        return str(RACINE / 'introuvable')

    def log_message(self, *a):
        pass


class Serveur(http.server.ThreadingHTTPServer):
    def handle_error(self, *a):
        pass


# ---------- Supabase, rejoué en local ----------
class Supa:
    def __init__(self, base):
        self.b, self.fichiers, self.panne, self.externes, self.ecritures, self.dormir = base, {}, False, [], [], {}

    @staticmethod
    def jeton(sub):
        c = base64.urlsafe_b64encode(json.dumps({'sub': sub}).encode()).decode().rstrip('=')
        return {'access_token': f'e30.{c}.x', 'refresh_token': sub, 'expires_at': int(time.time()) + 10 ** 9}

    def route(self, route):
        r = route.request
        u = urlparse(r.url)
        if r.url.startswith(('http://127.0.0.1', 'blob:', 'data:')):
            return route.fallback()
        if not r.url.startswith(SUPA):
            self.externes.append(r.url)
            return route.abort()
        entetes = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*'}
        if r.method == 'OPTIONS':
            return route.fulfill(status=204, headers=entetes)
        if self.panne:
            return route.abort('internetdisconnected')
        try:
            code, corps, genre = self.repondre(r, u)
        except psycopg.Error as e:
            code, corps, genre = 400, {'message': (e.diag.message_primary or str(e)), 'hint': e.diag.message_hint}, None
        if genre:
            return route.fulfill(status=code, body=corps, headers={**entetes, 'content-type': genre})
        return route.fulfill(status=code, body='' if corps is None else json.dumps(corps, default=str), headers={**entetes, 'content-type': 'application/json'})

    def repondre(self, r, u):
        qui = ''
        m = re.match(r'Bearer e30\.([^.]+)\.', r.headers.get('authorization', ''))
        if m:
            qui = json.loads(base64.urlsafe_b64decode(m.group(1) + '=='))['sub']
        if u.path == '/auth/v1/token':
            c = r.post_data_json
            sub = c.get('refresh_token') or COMPTES.get(c.get('email'))
            return (200, self.jeton(sub), None) if sub else (400, {'msg': 'non'}, None)
        if u.path == '/storage/v1/object/list/depots':
            p = r.post_data_json['prefix'] + '/'
            return 200, [{'name': k[len(p):]} for k in self.fichiers if k.startswith(p)], None
        if u.path.startswith('/storage/v1/object/'):
            ch = u.path.split('/depots/', 1)[1]
            return (200, self.fichiers[ch], 'image/png') if ch in self.fichiers else (400, {'message': 'absent'}, None)
        nom = u.path.replace('/rest/v1/', '')
        if nom.startswith('rpc/'):
            return self.rpc(nom[4:], r.post_data_json or {}, qui)
        return self.table(nom, r, parse_qsl(u.query, keep_blank_values=True), qui)

    def rpc(self, nom, args, qui):
        with self.b.verrou:
            f = self.b.c.execute("select coalesce(proargnames[1:pronargs], '{}'), proargtypes::regtype[]::text[] from pg_proc where proname = %s and pronamespace = 'public'::regnamespace", (nom,)).fetchone()
        if not f:
            return 404, {'message': 'fonction absente : ' + nom}, None
        types = dict(zip(*f))
        ap = ', '.join(f'{n} => %s::{types[n]}' for n in args)
        return 200, self.b.sous(qui, f'select to_jsonb(public.{nom}({ap}))', [Jsonb(v) if types[n] == 'jsonb' else v for n, v in args.items()])[0][0], None

    def table(self, nom, r, q, qui):
        ou, vals = [], []
        for k, v in q:
            if k in ('select', 'order', 'limit'):
                continue
            op, val = v.split('.', 1)
            if op == 'eq':
                ou.append(Q.SQL('{}::text = %s').format(Q.Identifier(k))); vals.append(val)
            elif op == 'in':
                ou.append(Q.SQL('{}::text = any(%s)').format(Q.Identifier(k))); vals.append(val.strip('()').split(','))
            elif op == 'is':
                ou.append(Q.SQL('{} is null').format(Q.Identifier(k)))
            else:
                raise AssertionError('filtre inconnu ' + v)
        clause = Q.SQL(' where ') + Q.SQL(' and ').join(ou) if ou else Q.SQL('')
        d, T = dict(q), Q.Identifier(nom)
        if r.method == 'GET':
            if nom == 'eleves_classes':
                l = self.b.sous(qui, Q.SQL("select jsonb_build_object('eleves', (select jsonb_build_object('id', e.id, 'pseudo', e.pseudo, 'auth_id', e.auth_id) from public.eleves e where e.id = eleve_id)) from public.eleves_classes") + clause, vals)
                return 200, [x[0] for x in l], None
            ordre = Q.SQL(' order by {} ' + ('desc' if d['order'].endswith('.desc') else 'asc')).format(Q.Identifier(d['order'].split('.')[0])) if 'order' in d else Q.SQL('')
            # les colonnes de PostgREST : « nom », « alias:colonne->a->>b »
            cols = []
            for c in d.get('select', '*').split(','):
                if c == '*':
                    cols.append(Q.SQL('*')); continue
                m = re.fullmatch(r'(?:(\w+):)?(\w+)((?:->>?\w+)*)', c)
                assert m, 'colonne illisible ' + c
                voie = Q.SQL('').join(Q.SQL(f) + Q.Literal(k) for f, k in re.findall(r'(->>?)(\w+)', m.group(3)))
                cols.append(Q.Identifier(m.group(2)) + voie + Q.SQL(' as ') + Q.Identifier(m.group(1) or m.group(2)))
            l = self.b.sous(qui, Q.SQL('select to_jsonb(t) from (select {} from public.{}{}{}) t').format(Q.SQL(', ').join(cols), T, clause, ordre), vals)
            return 200, [x[0] for x in l], None
        self.ecritures.append((r.method, nom, r.post_data))
        if r.method == 'DELETE':
            assert ou
            self.b.sous(qui, Q.SQL('delete from public.{}{}').format(T, clause), vals)
            return 204, None, None
        corps = r.post_data_json
        if r.method == 'PATCH':
            assert ou, 'PATCH sans filtre'
            self.b.sous(qui, Q.SQL('update public.{} set {}{}').format(T, Q.SQL(', ').join(Q.SQL('{} = %s').format(Q.Identifier(k)) for k in corps), clause), [*corps.values(), *vals])
            return 204, None, None
        cle = {'tps_notes': ['eleve_id', 'tp'], 'tps_seances': ['classe_id', 'tp', 'jour']}[nom]
        lignes = corps if isinstance(corps, list) else [corps]
        assert all(set(x) == set(lignes[0]) for x in lignes), 'PostgREST refuse des lignes de formes différentes'
        # une requête = une transaction, comme PostgREST
        vals, tuples = [], []
        for x in lignes:
            tuples.append(Q.SQL('({})').format(Q.SQL(', ').join([Q.Placeholder()] * len(x))))
            vals += [Jsonb(v) if isinstance(v, (dict, list)) else v for v in x.values()]
        self.b.sous(qui, Q.SQL('insert into public.{} ({}) values {} on conflict ({}) do update set {}').format(
            T, Q.SQL(', ').join(map(Q.Identifier, lignes[0])), Q.SQL(', ').join(tuples), Q.SQL(', ').join(map(Q.Identifier, cle)),
            Q.SQL(', ').join(Q.SQL('{0} = excluded.{0}').format(Q.Identifier(k)) for k in lignes[0])), vals)
        return 201, None, None


# ---------- une classe ----------
PIXEL = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==')
JUMEAU = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==')


def peupler(b, supa):
    ident = lambda q: b.un('select id from public.eleves where auth_id = %s', (q,))
    sha = hashlib.sha256(PIXEL).hexdigest()
    P2 = {'SON-TP2A1': 'Le vibreur crée une onde.\nLa masse tend la corde.', 'SON-TP2A2': '1 : générateur', 'SON-TP2B1': '0,1 kg <b>L = 0,62 m</b>', 'SON-TP2B3': 'Cohérent.', 'SON-TP2C1': 'Deux fuseaux', 'SON-TP2C2': 'L₃ = 1,86 m'}
    P1 = {'SON-TP1A1': 'Diapason, micro, ordinateur', 'SON-TP1A2': '250 Hz'}
    noms = {1: ('Zébulon', 'Zoé'), 2: ('Abracadabra', 'Anatole'), 3: ('Moustache', 'Mila'), 4: ('Perlimpinpin', 'Paul')}

    def brouillon(n, paillasse, choix, textes, jour=tb.J1):
        q = tb.ELEVES[f'galet-{n}']
        no = chiffre(*noms[n]) if n in noms else None
        b.c.execute("insert into public.progression (eleve_id, domaine, cle, valeur) values (%s, 'cours', %s, %s)",
                    (ident(q), tb.TP, Jsonb({'seance': jour, 'paillasse': paillasse, 'choix': choix, 'id': {'c': no}})))
        for c, t in textes.items():
            b.c.execute('insert into public.reponses_libres (eleve_id, code_activite, texte) values (%s, %s, %s)', (ident(q), c, t))

    def rend(n, paillasse, choix, textes, heure, avec=''):
        q = tb.ELEVES[f'galet-{n}']
        b.heure(heure)
        for c in ('SON-TP2B2', 'SON-TP1B1'):
            supa.fichiers[f'{q}/es1-t2-c1/{c}.jpg'] = PIXEL
        b.sous(q, 'select public.tps_rendre(%s, %s, %s)', (tb.TP, Jsonb({'v': 1, 'seance': tb.J1, 'paillasse': paillasse, 'choix': choix, 'champs': textes,
               'photos': {'SON-TP2B2': {'le': heure, 'sha': sha}, 'SON-TP1B1': {'le': heure, 'sha': sha}}}), chiffre(*noms[n], avec)))

    # comme la page de l'élève : le rendu ne porte que ses deux postes, l'autre reste dans ses réponses
    brouillon(1, '4', '1', {**P2, **P1, 'SON-TP3A1': 'Le piston'}); rend(1, '4', '1', {**P2, **P1}, '2027-01-29 11:32', 'Mila M.')
    brouillon(2, '4', '1', P2); rend(2, '4', '1', P2, '2027-01-29 11:35')
    supa.fichiers[f'{tb.ELEVES["galet-2"]}/es1-t2-c1/SON-TP2B2.jpg'] = JUMEAU        # changée après l'envoi
    brouillon(3, '4', '3', {'SON-TP2A1': 'Le vibreur', 'SON-TP3A1': 'Le tube'})
    supa.fichiers[f'{tb.ELEVES["galet-3"]}/es1-t2-c1/SON-TP2B2.jpg'] = PIXEL
    brouillon(4, '10', None, {})
    brouillon(5, '2', '1', {'SON-TP2A1': 'Oui'})
    brouillon(6, None, '3', {})                                                         # un jour, pas de paillasse
    brouillon(7, '4', '1', {}, tb.J2)                                                   # l'autre jour
    b.heure('2027-01-29 11:40')                                                         # galet-8 : jamais connecté


def main():
    base = tb.Base()
    supa = Supa(base)
    peupler(base, supa)
    serveur = Serveur(('127.0.0.1', 0), Site)
    threading.Thread(target=serveur.serve_forever, daemon=True).start()
    if CAPTURES:
        CAPTURES.mkdir(parents=True, exist_ok=True)
    try:
        with sync_playwright() as pw:
            for k, moteur in enumerate(MOTEURS):
                if k:                                  # WebKit : Safari, celui de l'iPad : l'essentiel, sur une base neuve
                    base.fermer()
                    base = tb.Base(); supa = Supa(base); peupler(base, supa)
                print(f'=== {moteur}')
                nav = getattr(pw, moteur).launch()
                try:
                    parcours(nav, f'http://127.0.0.1:{serveur.server_port}/Site-Web-Portfolio/', supa, base, moteur)
                finally:
                    nav.close()
    finally:
        serveur.shutdown()
        base.fermer()
    print('\nTout passe.' if not RATES else f'\n{len(RATES)} échec(s) : ' + ' · '.join(RATES))
    sys.exit(1 if RATES else 0)


def parcours(nav, SITE, supa, base, moteur):
    erreurs = []
    ident = {f'galet-{n}': str(base.un('select id from public.eleves where auth_id = %s', (tb.ELEVES[f'galet-{n}'],))) for n in range(1, 9)}

    def contexte(l=1180, h=820):
        c = nav.new_context(viewport={'width': l, 'height': h}, locale='fr-FR', timezone_id='Europe/Paris', reduced_motion='reduce', has_touch=True)
        c.set_default_timeout(15000)
        c.route('**/*', supa.route)
        c.clock.install(time=DEBUT)
        return c

    def page(c):
        p = c.new_page()
        p.on('pageerror', lambda e: erreurs.append(str(e)))
        p.on('console', lambda m: erreurs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
        p.on('dialog', lambda d: d.accept())
        p.goto(SITE + 'prof/tp-son.html')
        return p

    def capture(p, nom, pleine=False):
        if CAPTURES:
            p.screenshot(path=str(CAPTURES / f'{moteur}-{nom}.png'), full_page=pleine)

    def niveau(p, eleve, critere, k):
        p.locator(f'#c-{ident[eleve]} .ligne-critere').nth(critere).locator('.niveau').nth(k).click()

    def calme(p, texte='Enregistré'):
        p.wait_for_function('t => document.getElementById("voyant").textContent.replace(/\\u00a0/g, " ").startsWith(t)', arg=texte)

    def note(eleve, champ='seance'):
        l = base.c.execute(f'select {champ} from public.tps_notes where eleve_id = %s', (ident[eleve],)).fetchone()
        return l and l[0]

    def reste(p):
        return p.evaluate("Object.keys(localStorage).filter(k => k.includes('attente')).map(k => localStorage[k]).join('')")

    c = contexte()
    p = page(c)
    p.wait_for_selector('#mail')
    p.fill('#mail', 'galet-1@snt.local'); p.fill('#mdp', 'x'); p.click('text=Se connecter')
    p.wait_for_selector('text=pas un compte enseignant')
    verifie('un compte élève n\'entre pas', p.locator('.carte').count() == 0)
    p.fill('#mail', 'prof@banc.fr'); p.click('text=Se connecter'); p.wait_for_selector('.carte')

    print('--- pendant la séance')
    titres = p.locator('.paillasse h2').all_inner_texts()
    verifie('paillasses dans l\'ordre des nombres, puis « À placer »', titres == ['Paillasse 2', 'Paillasse 4', 'Paillasse 10', 'À placer'], titres)
    verifie('jour du TP choisi d\'office', p.input_value('#ch-jour') == tb.J1)
    verifie('sans jour ou sans paillasse : visibles et notables', p.locator('#p-placer .carte').count() == 2 and p.locator('#p-placer .niveau').count() == 30)
    verifie('l\'élève de l\'autre jour est à part', 'Inscrits un autre jour' in p.inner_text('.autres') and p.locator(f'#c-{ident["galet-7"]}').count() == 0)
    verifie('sans clé : le pseudonyme', p.inner_text(f'#c-{ident["galet-1"]} h3') == 'galet-1')
    verifie('rendu à l\'heure dite', p.inner_text(f'#c-{ident["galet-1"]} .etat') == 'Rendu à 11 h 32')
    p.wait_for_function('i => document.querySelector("#c-" + i + " .etat").textContent.startsWith("3 rép")', arg=ident['galet-3'])
    verifie('brouillon : textes et image comptés, sur 12 avec le poste 3', p.inner_text(f'#c-{ident["galet-3"]} .etat') == '3 réponses sur 12')

    supa.ecritures.clear()
    niveau(p, 'galet-3', 0, 2); niveau(p, 'galet-3', 1, 1); niveau(p, 'galet-3', 4, 0)
    calme(p)
    verifie('trois gestes enregistrés tout seuls', note('galet-3') == {'preparation': 1, 'autonomie': 0.5, 'soin': 0}, note('galet-3'))
    verifie('total de séance', p.inner_text(f'#c-{ident["galet-3"]} .total-seance') == '1,5 sur 5')
    verifie('note globale vide tant que rien n\'est rendu', note('galet-3', 'note') is None and note('galet-3', 'version') is None)
    verifie('une seule ligne écrite, celle de l\'élève touché', all(json.loads(x[2])[0]['eleve_id'] == ident['galet-3'] and len(json.loads(x[2])) == 1 for x in supa.ecritures), supa.ecritures)
    niveau(p, 'galet-3', 1, 1); calme(p)
    verifie('toucher de nouveau efface', note('galet-3') == {'preparation': 1, 'soin': 0}, note('galet-3'))
    verifie('la file locale est vide', reste(p) == '', reste(p))

    p.locator('#p-4 .paillasse-tete .btn').click()
    p.locator('#p-4 .groupe .ligne-critere').nth(4).locator('.niveau').nth(2).click(); calme(p)
    verifie('même note à toute la paillasse', [note(f'galet-{n}')['soin'] for n in (1, 2, 3)] == [1, 1, 1] and note('galet-5') is None)
    capture(p, '1-seance')
    p.click('#annonce button'); calme(p)
    verifie('« Annuler » rend à chacun sa note d\'avant', note('galet-3') == {'preparation': 1, 'soin': 0} and note('galet-1') == {}, (note('galet-3'), note('galet-1')))
    p.locator('#p-4 .groupe .ligne-critere').nth(4).locator('.niveau').nth(2).click(); calme(p)

    t = p.locator(f'#c-{ident["galet-1"]} .critere').nth(1); t.click()
    verifie('descriptif des paliers à la demande', 'avance avec des relances' in p.inner_text(f'#c-{ident["galet-1"]}')); t.click()
    p.fill('#cherche', 'galet-7')
    verifie('chercher trouve aussi l\'élève de l\'autre jour', p.locator('.carte').count() == 1 and '5 février' in p.inner_text('.carte'))
    p.fill('#cherche', '')

    print('--- le réseau tombe')
    supa.panne = True
    niveau(p, 'galet-1', 0, 2); niveau(p, 'galet-1', 1, 2); niveau(p, 'galet-5', 0, 1)
    calme(p, '3 notes en attente de réseau')
    verifie('le voyant dit la vérité', True)
    verifie('la file locale : ni nom ni pseudonyme', 'galet' not in reste(p) and ident['galet-1'] in reste(p), reste(p))
    capture(p, '2-panne')
    p.reload(); p.wait_for_selector('.carte')
    verifie('rechargée sans réseau : la classe est là, les points aussi', p.locator(f'#c-{ident["galet-1"]} .niveau[aria-pressed=true]').count() == 3 and p.inner_text(f'#c-{ident["galet-5"]} .total-seance') == '0,5 sur 5')
    calme(p, '3 notes en attente de réseau')
    niveau(p, 'galet-5', 1, 2); calme(p, '4 notes en attente de réseau')
    # pendant ce temps, un autre poste note le même élève
    base.sous(tb.PROF, "update public.tps_notes set seance = seance || '{\"gestes-2\":0.5}', maj_le = now() where eleve_id = %s", (ident['galet-1'],))
    supa.panne = False
    p.clock.run_for(25000); calme(p)
    verifie('le réseau revient : tout part, sans écraser l\'autre poste', note('galet-1') == {'soin': 1, 'preparation': 1, 'autonomie': 1, 'gestes-2': 0.5} and note('galet-5') == {'preparation': 0.5, 'autonomie': 1}, (note('galet-1'), note('galet-5')))
    verifie('file vide', reste(p) == '')
    jour = lambda n: str(note(n, 'jour'))
    verifie('le jour de la séance est gardé avec les points', jour('galet-1') == tb.J1 and jour('galet-5') == tb.J1, (jour('galet-1'), jour('galet-5')))
    p.fill('#cherche', 'galet-7'); niveau(p, 'galet-7', 0, 2); calme(p)
    verifie('inscrit à l\'autre jour, noté aujourd\'hui : son jour est aujourd\'hui', jour('galet-7') == tb.J1, jour('galet-7'))
    niveau(p, 'galet-7', 0, 2); calme(p)
    verifie('plus aucun critère noté : le jour s\'efface', note('galet-7') == {} and jour('galet-7') == 'None', (note('galet-7'), jour('galet-7')))
    p.fill('#cherche', '')

    print('--- deux onglets')
    p2 = page(c); p2.wait_for_selector('.carte')
    niveau(p2, 'galet-6', 0, 2); calme(p2)
    niveau(p, 'galet-6', 1, 2); calme(p)
    verifie('deux onglets, un même élève : les deux points restent', note('galet-6') == {'preparation': 1, 'autonomie': 1}, note('galet-6'))
    p2.close()
    # une écriture bloquée dans le Wi-Fi, qui arrive après une plus récente
    niveau(p, 'galet-5', 2, 2); calme(p)
    base.c.execute("update public.tps_notes set seance = seance - 'gestes-2', maj_le = maj_le - interval '5 seconds' where eleve_id = %s", (ident['galet-5'],))
    p.clock.run_for(31000); p.wait_for_timeout(500); calme(p)
    verifie('une écriture ancienne arrivée en retard ne gagne pas', note('galet-5').get('gestes-2') == 1, note('galet-5'))

    print('--- session expirée')
    supa.panne = False
    p.evaluate("const s = JSON.parse(localStorage['snt.prof']); s.ouverte = 1; localStorage['snt.prof'] = JSON.stringify(s)")
    niveau(p, 'galet-6', 4, 2); calme(p)
    p.reload(); p.wait_for_selector('#mail')
    p.fill('#mail', 'prof@banc.fr'); p.fill('#mdp', 'x'); p.click('text=Se connecter'); p.wait_for_selector('.carte')
    verifie('reconnecté : rien n\'a été perdu', note('galet-6')['soin'] == 1)

    # le jeton (une heure) arrive à échéance pendant une coupure : la session survit
    p.evaluate("const s = JSON.parse(localStorage['snt.prof']); s.expires_at = 1; localStorage['snt.prof'] = JSON.stringify(s)")
    supa.panne = True
    p.reload(); p.wait_for_selector('.carte'); niveau(p, 'galet-6', 3, 1); calme(p, '1 note en attente de réseau')
    supa.panne = False; p.clock.run_for(25000); calme(p)
    verifie('jeton échu pendant une coupure : session gardée, point enregistré', p.locator('#mail').count() == 0 and note('galet-6').get('gestes-choix') == 0.5, note('galet-6'))

    print('--- les noms')
    p.set_input_files('#fic-noms', {'name': 'autre.json', 'mimeType': 'application/json', 'buffer': b'{"x":1}'})
    p.wait_for_selector('#annonce:has-text("ni clé, ni corrigés")')
    p.set_input_files('#fic-noms', [{'name': 'cle.json', 'mimeType': 'application/json', 'buffer': cle_json()},
                                    {'name': 'corriges.json', 'mimeType': 'application/json', 'buffer': json.dumps({'tp': tb.TP, 'attendus': {
                                        'SON-TP2A1': 'ATTENDU<br>f<sub>1</sub> = <b>220 Hz</b><img src=x onerror="window.PIRATE=1"><script>window.PIRATE=1</script>'}}).encode()}])
    p.wait_for_selector('h3:has-text("Zébulon Zoé")')
    verifie('noms déchiffrés, dans l\'ordre alphabétique', p.locator('#p-4 .carte:not(.groupe) h3').all_inner_texts() == ['Abracadabra Anatole', 'Moustache Mila', 'Zébulon Zoé'], p.locator('#p-4 h3').all_inner_texts())
    stock = p.evaluate('JSON.stringify({...localStorage}) + JSON.stringify({...sessionStorage})')
    verifie('ni nom, ni clé, ni corrigé dans le navigateur', not any(x in stock for x in ('Zébulon', 'Zoé', 'Moustache', 'ATTENDU', '"d":', '"qi"')))
    p.fill('#cherche', 'zebulon')
    verifie('chercher par le nom, sans accent', p.locator('.carte').count() == 1)
    p.fill('#cherche', '')
    capture(p, '3-noms')

    print('--- fermer les envois')
    p.click('#fermer'); p.wait_for_selector('dialog')
    verifie('la fenêtre dit qui n\'a pas rendu', 'Moustache Mila' in p.inner_text('dialog') and 'Zébulon' not in p.inner_text('dialog'))
    supa.panne = True
    p.click('dialog .btn.danger'); p.wait_for_selector('#annonce:has-text("ne sont pas fermés")')
    verifie('sans réseau : dit que ce n\'est pas fermé, et ne le fait pas plus tard', p.locator('#fermer').count() == 1)
    supa.panne = False; p.clock.run_for(3000)
    base.heure('2027-01-29 11:58'); p.clock.run_for(31000); calme(p)          # la page relit l'heure de la base, figée dans ce banc
    p.click('#fermer'); p.click('dialog .btn.danger'); p.wait_for_selector('#rouvrir')
    base.heure('2027-01-29 11:59')
    verifie('fermé en base', base.un("select ferme_le is not null from public.tps_seances where jour = %s", (tb.J1,)))
    z = p.inner_text('.envois')
    verifie('« Pas rendu : évaluation de remplacement »', 'évaluation de remplacement' in z and 'Moustache Mila' in z and 'galet-5' in z and 'Aucun jour choisi' in z and 'galet-8' in z, z)
    try:
        base.sous(tb.ELEVES['galet-3'], 'select public.tps_rendre(%s, %s, %s)', (tb.TP, Jsonb({'seance': tb.J1}), tb.NOM)); verifie('l\'élève ne peut plus rendre', False)
    except psycopg.Error as e:
        verifie('l\'élève ne peut plus rendre', 'TP_FERME' in str(e))
    capture(p, '4-ferme')
    p.click('#rouvrir'); p.click('dialog .btn.fort'); p.wait_for_selector('#fermer')
    verifie('rouvert', base.un("select ferme_le is null from public.tps_seances where jour = %s", (tb.J1,)))
    p.click('text=Jours de TP'); p.fill('#nv-jour', '2027-02-12'); p.click('dialog .ligne .btn'); p.wait_for_selector('.jours li:has-text("12 février")')
    p.locator('.fenetre-pied .btn').click()
    verifie('un jour ajouté', base.un("select count(*) from public.tps_seances where jour = '2027-02-12'") == 1 and p.locator('#ch-jour option').count() == 3)
    p.select_option('#ch-jour', tb.J1)

    print('--- corriger')
    p.click('text=Corriger'); p.wait_for_selector('#copies')
    ligne = p.inner_text('#copies tr:has-text("Zébulon")')
    verifie('tableau : jour, heure, séance, état', '29 janvier' in ligne and '11 h 32' in ligne and '3,5 (partiel)' in ligne and 'à corriger' in ligne, ligne)
    capture(p, '5-tableau', True)
    p.click('text=Zébulon Zoé'); p.wait_for_selector('.question')
    codes = p.locator('.points').evaluate_all('l => l.map(x => x.dataset.code)')
    verifie('poste 2 puis poste 1, dans l\'ordre du barème', len(codes) == 17 and codes[:7] == ['SON-TP2A1', 'SON-TP2A2', 'SON-TP2B1', 'SON-TP2B2', 'SON-TP2B3', 'SON-TP2C1', 'SON-TP2C2'] and codes[7] == 'SON-TP1A1', codes)
    verifie('texte tel quel : retours à la ligne gardés, balises inertes', 'Le vibreur crée une onde.\nLa masse tend la corde.' in p.inner_text('main') and '<b>L = 0,62 m</b>' in p.inner_text('main'))
    verifie('camarades de paillasse', 'avec Mila M.' in p.inner_text('.sous-tete'))
    verifie('réponse attendue assainie', p.locator('.attendu sub').count() == 1 and p.locator('.attendu img, .attendu script').count() == 0 and p.evaluate('window.PIRATE') is None and 'PIRATE' not in p.inner_text('.attendu'))
    p.wait_for_function("document.querySelectorAll('.vignette img').length === 2 && [...document.querySelectorAll('.vignette img')].every(i => i.complete)")
    p.wait_for_timeout(300)
    verifie('images conformes à l\'envoi', 'a changé après' not in p.inner_text('main'))
    verifie('l\'autre poste au choix : signalé, lisible, sans points', 'Poste 3, non compté' in p.inner_text('.autre-poste') and p.locator('.autre-poste .points').count() == 0)
    p.click('.autre-poste summary'); p.wait_for_selector('.autre-poste .question'); verifie('réponse de l\'autre poste lisible', 'Le piston' in p.inner_text('.autre-poste'))
    for b in p.locator('.points .niveau.n1').all():
        b.click()
    calme(p)
    verifie('sans tous les critères : pas encore de note', note('galet-1', 'note') is None and 'sans points' in p.inner_text('.barre-copie'))
    p.locator('.seance-copie .ligne-critere').nth(3).locator('.niveau').nth(2).click()
    p.locator('.points .niveau.n05').nth(0).click()                                     # 0,75 sur 1,5
    p.locator('.points[data-code=SON-TP2A1] .pas').nth(1).click(); calme(p)                # 1
    verifie('moitié, puis un quart de plus', note('galet-1', 'points')['SON-TP2A1'] == 1 and p.inner_text('.points[data-code=SON-TP2A1] .valeur') == '1 sur 1,5')
    verifie('note sur 20 : 4,5 + 14,5', float(note('galet-1', 'note')) == 19.0 and p.inner_text('.barre-copie b') == '19 sur 20', (note('galet-1', 'note'), p.inner_text('.barre-copie b')))
    p.fill('#mot', 'Bravo Zoé.')
    verifie('le mot ne dort pas dans le navigateur', 'Bravo' not in p.evaluate('JSON.stringify({...localStorage})'))
    p.clock.run_for(1500); calme(p)
    verifie('mot enregistré, version corrigée notée', note('galet-1', 'commentaire') == 'Bravo Zoé.' and note('galet-1', 'version') == 1)
    vue = lambda n: base.sous(tb.ELEVES[n], 'select public.tps_mon_rendu(%s)', (tb.TP,))[0][0]
    verifie('pas encore rendue : l\'élève ne voit rien', vue('galet-1')['correction'] is None)
    capture(p, '6-copie', True)
    supa.panne = True
    p.click('#rendre'); p.wait_for_selector('#annonce:has-text("n’est pas rendue")')
    supa.panne = False; p.clock.run_for(25000); calme(p)
    verifie('« rendre » sans réseau : refusé, et ne part pas plus tard tout seul', note('galet-1', 'rendu_le') is None)
    p.click('#rendre'); p.wait_for_selector('#rendre:has-text("Reprendre")')
    k = vue('galet-1')['correction']
    verifie('rendue : l\'élève la voit', k and k['note'] == 19 and k['commentaire'] == 'Bravo Zoé.' and k['points']['SON-TP2A1'] == 1, k)
    p.click('#rendre'); p.click('dialog .btn.fort'); p.wait_for_selector('#rendre:has-text("Rendre à")')
    verifie('reprendre la correction : plus visible', vue('galet-1')['correction'] is None)

    p.click('text=Précédent'); p.wait_for_selector('h2:has-text("Abracadabra")')
    p.wait_for_selector('text=Cette image a changé après l’envoi')
    verifie('image changée après l\'envoi : signalée, et elle seule', p.locator('.image .alerte').count() == 1)
    # l'élève renvoie son TP pendant la correction : seulement si le professeur le permet
    p.locator('.points .niveau.n0').nth(0).click(); calme(p)
    try:
        base.sous(tb.ELEVES['galet-2'], 'select public.tps_rendre(%s, %s, %s)', (tb.TP, Jsonb({'seance': tb.J1, 'choix': '1'}), chiffre('Abracadabra', 'Anatole')))
        verifie('un second envoi sans permission : refusé', False)
    except tb.psycopg.Error as e:
        verifie('un second envoi sans permission : refusé', 'TP_DEJA_RENDU' in str(e), e)
    avant = note('galet-2', 'points'), note('galet-2', 'seance'), note('galet-2', 'version')
    p.click('#renvoi'); p.click('dialog .btn.fort'); p.wait_for_selector('#renvoi:has-text("Retirer la permission")')
    verifie('nouvel envoi permis : l\'élève le voit, les points ne bougent pas', vue('galet-2')['renvoi_le'] is not None and avant == (note('galet-2', 'points'), note('galet-2', 'seance'), note('galet-2', 'version')))
    p.click('#renvoi'); p.wait_for_selector('#renvoi:has-text("Permettre un nouvel envoi")')
    verifie('permission retirée', vue('galet-2')['renvoi_le'] is None)
    p.click('#renvoi'); p.click('dialog .btn.fort'); p.wait_for_selector('#renvoi:has-text("Retirer la permission")')
    base.sous(tb.ELEVES['galet-2'], 'select public.tps_rendre(%s, %s, %s)', (tb.TP, Jsonb({'seance': tb.J1, 'paillasse': '4', 'choix': '1', 'champs': {'SON-TP2A1': 'Mieux'}, 'photos': {}}), chiffre('Abracadabra', 'Anatole')))
    p.click('text=← Toutes les copies'); p.wait_for_selector('#copies'); p.clock.run_for(31000)
    p.wait_for_selector('.marque:has-text("nouvel envoi à relire")')
    p.click('text=Abracadabra Anatole'); p.wait_for_selector('.avis:has-text("a renvoyé son TP")')
    verifie('nouvel envoi signalé, le dernier est affiché', 'Mieux' in p.inner_text('main'))
    verifie('la permission a servi : il faudrait la redonner', p.inner_text('#renvoi') == 'Permettre un nouvel envoi')
    p.click('text=C’est relu'); calme(p); verifie('« C\'est relu »', note('galet-2', 'version') == 2)
    p.click('text=← Toutes les copies'); p.wait_for_selector('#copies')

    p.click('#rendre-tout'); p.click('dialog .btn.fort'); p.wait_for_selector('.marque:has-text("rendue à l’élève")')
    verifie('rendre toutes les prêtes : celle de Zoé, pas l\'autre', vue('galet-1')['correction'] is not None and vue('galet-2')['correction'] is None)
    base.sous(tb.PROF, "update public.tps_notes set seance = seance where true")
    with p.expect_download() as dl:
        p.click('text=Exporter (.csv)')
    csv = Path(dl.value.path()).read_text(encoding='utf-8-sig')
    verifie('export', '"Zébulon Zoé";"galet-1";"2027-01-29";4,5;14,5;19;"rendue à l’élève"' in csv, csv)
    p.click('#copies .nom:has-text("Moustache")'); p.wait_for_selector('.avis:has-text("Pas encore rendu")')
    verifie('brouillon d\'un non rendu : lisible, sans points', 'Le vibreur' in p.inner_text('main') and p.locator('.points').count() == 0)
    p.click('text=← Toutes les copies'); p.wait_for_selector('#copies')

    print('--- les écrans')
    for (l, h, nom) in ((1180, 820, 'paysage'), (820, 1180, 'portrait'), (390, 844, 'telephone')):
        p.set_viewport_size({'width': l, 'height': h})
        for v in ('Pendant la séance', 'Corriger'):
            p.click(f'.onglet:has-text("{v}")'); p.wait_for_timeout(150)
            d = p.evaluate('document.documentElement.scrollWidth - innerWidth')
            petits = p.evaluate("[...document.querySelectorAll('button,select,input,summary')].filter(b => b.offsetParent && !b.classList.contains('sr') && b.getBoundingClientRect().height < 43.5).map(b => b.className)")
            verifie(f'{nom}, {v.lower()} : rien ne déborde, cibles de 44 px', d <= 0 and not petits, (d, petits))
    c.close()
    verifie('aucune requête vers un tiers', supa.externes == [], supa.externes[:5])
    verifie('aucune erreur dans la console', erreurs == [], erreurs[:6])


if __name__ == '__main__':
    main()
