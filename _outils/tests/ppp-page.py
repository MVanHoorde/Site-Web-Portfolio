"""Parcours de « Point par point » au navigateur : vraie logique SQL
(ppp-base.py), vrai Python (celui de Résonance), fausse connexion.

    python _outils/tests/ppp-page.py [dossier_captures]            les trois parties, en même temps
    python _outils/tests/ppp-page.py [dossier_captures] tp         une seule : entree, python ou tp

Tout ce qui part vers Supabase est intercepté et rejoué sur la base
locale, avec les droits du compte ; toute autre adresse est une faute.
La clé des noms est remplacée par une clé d'essai : le banc n'ouvre
jamais celle du professeur.
Suppose le dépôt Résonance à côté : ../Tutorat (outils/ et vendor/), et les
programmes justes dans _a-deposer/point-par-point/banc-programmes.py, hors Git.
"""
import base64
import http.server
import importlib.util
import json
import re
import subprocess
import sys
import threading
import time
import uuid
from pathlib import Path
from urllib.parse import parse_qsl, unquote, urlparse

import psycopg
from psycopg import sql as Q
from psycopg.types.json import Jsonb
from playwright.sync_api import sync_playwright

# le film du décollage, joué en accéléré : l'heure affichée et la place de la fusée à chaque image
FILM = """async () => {
  const P = CanvasRenderingContext2D.prototype, tr = P.translate, ro = P.rotate, te = P.fillText, raf = window.requestAnimationFrame, t = [], y = [];
  let d = null, T = performance.now();
  P.translate = function (a, b) { d = b; return tr.call(this, a, b); };
  P.rotate = function (a) { if (d !== null) y.push(d); d = null; return ro.call(this, a); };
  P.fillText = function (s, ...r) { const m = /^t = ([0-9,]+) s$/.exec(s); if (m) t.push(parseFloat(m[1].replace(',', '.'))); return te.call(this, s, ...r); };
  window.requestAnimationFrame = f => setTimeout(() => f(T += 100), 0);
  const b = [...document.querySelectorAll('#fusee button')].find(x => /décollage/.test(x.textContent));
  b.click(); for (let i = 0; i < 400 && /Arrêter/.test(b.textContent); i++) await new Promise(r => setTimeout(r, 10));
  P.translate = tr; P.rotate = ro; P.fillText = te; window.requestAnimationFrame = raf;
  const n = t.indexOf(Math.max(...t));      /* la dernière image du film ; ensuite, la scène revient à l'image en cours */
  return { n, fin: t[n], monte: y.slice(0, n + 1).every((v, i) => !i || v <= y[i - 1] + 1e-6), images: [t.length, y.length], arrete: !/Arrêter/.test(b.textContent) };
}"""

sys.stdout.reconfigure(encoding='utf-8')
_s = importlib.util.spec_from_file_location('ppp_base', Path(__file__).with_name('ppp-base.py'))
pb = importlib.util.module_from_spec(_s); _s.loader.exec_module(pb)
RACINE = pb.RACINE
TUTORAT = RACINE.parent / 'Tutorat'
PARTIES = ('entree', 'python', 'tp')
ARGS = [x for x in sys.argv[1:] if x not in PARTIES]
PARTIE = next((x for x in sys.argv[1:] if x in PARTIES), None)
CAPTURES = Path(ARGS[0]) if ARGS else None
SUPA = 'https://ztyvuiaohxekuyjeoaxz.supabase.co'
COMPTES = {'quartz-12@snt.local': pb.ELEVE1, 'jaspe-3@snt.local': pb.ELEVE_SNT, 'opale-7@snt.local': pb.ELEVE2, 'prof@banc.fr': pb.PROF}
RATES = []


def verifie(nom, vrai, detail=''):
    print(('✓ ' if vrai else '✗ ') + nom + ('' if vrai else f'   → {detail}'), flush=True)
    if not vrai:
        RATES.append(nom)


# ---------- le site, comme sur GitHub Pages ----------
class Site(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.mjs': 'text/javascript', '.js': 'text/javascript', '.wasm': 'application/wasm'}

    def translate_path(self, chemin):
        p = unquote(urlparse(chemin).path)
        for prefixe, dossier in (('/Site-Web-Portfolio/', RACINE), ('/tutorat_pc_isaac/outils/', TUTORAT / 'outils'), ('/tutorat_pc_isaac/vendor/', TUTORAT / 'vendor')):
            if p.startswith(prefixe) and '..' not in p:
                f = dossier / p[len(prefixe):]
                return str(f / 'index.html' if f.is_dir() else f)
        return str(RACINE / 'introuvable')

    def log_message(self, *a):
        pass


class Serveur(http.server.ThreadingHTTPServer):
    def handle_error(self, *a):      # une page fermée en plein chargement
        pass


# ---------- Supabase, rejoué en local ----------
class Supa:
    def __init__(self, base):
        self.b, self.fichiers, self.panne, self.externes, self.sans_070, self.appels = base, {}, False, [], False, 0
        self.coupures = []      # pour les prochains enregistrements : « arrivé, réponse perdue » ou « jamais arrivé »

    @staticmethod
    def jeton(sub):
        c = base64.urlsafe_b64encode(json.dumps({'sub': sub, 'n': time.time()}).encode()).decode().rstrip('=')
        return {'access_token': f'e30.{c}.x', 'refresh_token': sub, 'expires_at': int(time.time()) + 3600}

    def route(self, route):
        r = route.request
        u = urlparse(r.url)
        if r.url.startswith(('http://127.0.0.1', 'blob:', 'data:')):
            return route.fallback()
        if not r.url.startswith(SUPA):
            self.externes.append(r.url)
            return route.abort()
        self.appels += 1
        entetes = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*'}
        if r.method == 'OPTIONS':
            return route.fulfill(status=204, headers=entetes)
        if self.panne:
            return route.abort()
        coupure = self.coupures.pop(0) if self.coupures and r.method == 'POST' and u.path.endswith('/progression') else None
        if coupure == 'jamais arrivé':
            return route.abort()
        try:
            code, corps, genre = self.repondre(r, u)
        except psycopg.Error as e:
            code, corps, genre = 400, {'message': (e.diag.message_primary or str(e)), 'hint': e.diag.message_hint}, None
        if coupure:
            return route.abort()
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
            return (200, self.jeton(sub), None) if sub else (400, {'error_code': 'invalid_credentials', 'msg': 'non'}, None)
        if u.path.startswith('/storage/v1/object/'):
            ch = u.path.split('/depots/', 1)[1]
            if r.method == 'POST':
                assert ch.startswith(qui + '/'), 'image déposée chez un autre'
                self.fichiers[ch] = r.post_data_buffer
                return 200, {'Key': ch}, None
            return (200, self.fichiers[ch], 'image/jpeg') if ch in self.fichiers else (400, {'message': 'absent'}, None)
        nom = u.path.replace('/rest/v1/', '')
        if nom.startswith('rpc/'):
            return self.rpc(nom[4:], r.post_data_json or {}, qui)
        return self.table(nom, r, dict_multi(u.query), qui)

    def rpc(self, nom, args, qui):
        with self.b.verrou:
            f = self.b.c.execute("select proretset, coalesce(proargnames[1:pronargs], '{}'), proargtypes::regtype[]::text[] from pg_proc where proname = %s and pronamespace = 'public'::regnamespace", (nom,)).fetchone()
        if not f or (self.sans_070 and nom.startswith('tp_')):
            return 404, {'message': 'fonction absente : ' + nom}, None
        types = dict(zip(f[1], f[2]))
        noms = list(args)
        ap = ', '.join(f'{n} => %s::{types[n]}' for n in noms)
        vals = [Jsonb(args[n]) if types[n] == 'jsonb' else args[n] for n in noms]
        if f[0]:
            l = self.b.sous(qui, f'select to_jsonb(t) from public.{nom}({ap}) t', vals)
            return 200, [x[0] for x in l], None
        return 200, self.b.sous(qui, f'select to_jsonb(public.{nom}({ap}))', vals)[0][0], None

    def table(self, nom, r, q, qui):
        if nom == 'evenements':
            return 201, None, None
        ou, vals = [], []
        for k, v in q:
            if k in ('select', 'order', 'limit', 'on_conflict'):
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
        d = dict(q)
        T = Q.Identifier(nom)
        if r.method == 'GET':
            if nom == 'eleves_classes':
                l = self.b.sous(qui, Q.SQL("select jsonb_build_object('eleves', (select jsonb_build_object('id', e.id, 'pseudo', e.pseudo, 'auth_id', e.auth_id) from public.eleves e where e.id = eleve_id)) from public.eleves_classes") + clause, vals)
                return 200, [x[0] for x in l], None
            ordre = Q.SQL(' order by {} ' + ('desc' if d['order'].endswith('.desc') else 'asc')).format(Q.Identifier(d['order'].split('.')[0])) if 'order' in d else Q.SQL('')
            l = self.b.sous(qui, Q.SQL('select to_jsonb(t) from (select * from public.{}{}{}) t').format(T, clause, ordre), vals)
            cols = d.get('select', '*').split(',')
            return 200, [x[0] if cols == ['*'] else {c: x[0].get(c) for c in cols} for x in l], None
        corps = r.post_data_json
        if r.method == 'PATCH':
            assert ou, 'PATCH sans filtre'
            s = Q.SQL(', ').join(Q.SQL('{} = %s').format(Q.Identifier(k)) for k in corps)
            self.b.sous(qui, Q.SQL('update public.{} set {}{}').format(T, s, clause), [*corps.values(), *vals])
            return 204, None, None
        cle = {'progression': ['eleve_id', 'domaine', 'cle'], 'tp_corrections': ['eleve_id', 'tp'], 'tp_reglages': ['classe_id', 'tp']}[nom]
        for ligne in corps if isinstance(corps, list) else [corps]:
            if nom == 'progression':
                ligne = {**ligne, 'maj_le': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}
            v = [[uuid.UUID(z) for z in x] if k == 'a_noter' else Jsonb(x) if isinstance(x, (dict, list)) else x for k, x in ligne.items()]
            self.b.sous(qui, Q.SQL('insert into public.{} ({}) values ({}) on conflict ({}) do update set {}').format(
                T, Q.SQL(', ').join(map(Q.Identifier, ligne)), Q.SQL(', ').join([Q.Placeholder()] * len(ligne)), Q.SQL(', ').join(map(Q.Identifier, cle)),
                Q.SQL(', ').join(Q.SQL('{0} = excluded.{0}').format(Q.Identifier(k)) for k in ligne)), v)
        return 201, None, None


def dict_multi(q):
    return parse_qsl(q, keep_blank_values=True)


# ---------- un élève au travail : les vrais gestes, sur la page ouverte ----------
class Eleve:
    CANON = 960
    NUM = {'tp6': {'python': 3, 'envoyer': 4}, 'tp7': {'python': 6, 'envoyer': 7}}

    def __init__(self, p):
        self.p = p

    @staticmethod
    def ici(tp):
        return f'[data-partie={tp}] section.etape:not([hidden]) '

    def partie(self, tp, n):
        self.p.click(f'.nav [data-page={tp}]'); self.p.click(f'[data-partie={tp}] .parties li:nth-child({n}) button')

    def fiche(self, prenom, nom):
        self.p.fill('.fiche:visible [data-nom=prenom]', prenom); self.p.fill('.fiche:visible [data-nom=nom]', nom)
        self.p.click('.fiche:visible button.fort'); self.p.wait_for_selector('.fiche.faite:visible')

    def champs(self, tp, d):
        for q, x in d.items():
            self.p.evaluate("([a, q, t]) => { const c = document.querySelector('[data-partie=' + a + '] [data-champ=' + q + ']'); c.value = t; c.dispatchEvent(new Event('input', { bubbles: true })); }", [tp, q, x])

    def geste(self, tp, pts):
        z = self.p.locator(self.ici(tp) + 'canvas')
        z.evaluate("e => e.scrollIntoView({ block: 'center' })")
        b = z.bounding_box(); k = b['width'] / (self.LARGE if tp == 'tp6' else self.CANON)
        for i, (x, y) in enumerate(pts):
            self.p.mouse.move(b['x'] + x * k, b['y'] + y * k, steps=5 if i else 1)
            if not i:
                self.p.mouse.down()
        self.p.mouse.up(); self.p.wait_for_timeout(40)

    def capture(self, tp):
        self.p.click(self.ici(tp) + '.capture:visible button'); self.p.wait_for_selector(self.ici(tp) + '.capture.faite')

    def clic(self, sel):
        """Un clic humain : 0,12 s entre l'appui et le relâchement. Un bouton redessiné entre les deux le perd."""
        z = self.p.locator(sel); z.scroll_into_view_if_needed(); b = z.bounding_box()
        self.p.mouse.move(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2); self.p.mouse.down(); self.p.wait_for_timeout(120); self.p.mouse.up()

    def guide(self, tp):
        return self.p.locator(self.ici(tp) + '.guide').inner_text()

    # TP6 : le pas de tir et le public, sur la même image ; 270 px pour 1 km
    O, PUBLIC, LARGE, KM = (479, 660), (74, 660), 646, 270        # la scène de la fusée : ppp-scenes.js

    def echelle(self):
        self.geste('tp6', [self.O]); self.geste('tp6', [self.O, self.PUBLIC])
        self.p.fill('#etalon-km', '1,5'); self.p.click('button:has-text("Valider l")')

    def minis(self, lecon, n=99):
        """Répond juste aux n premières questions d'une leçon."""
        for i, x in enumerate(self.p.evaluate('l => PPP_MINIS[l].questions', lecon)[:n]):
            li = self.p.locator(f'[data-lecon={lecon}] .minis > li').nth(i)
            if 'choix' in x:
                li.locator('input').nth(x['bonne']).check()
            else:
                li.locator('input').fill(x['attendu'][0])
            li.locator('button').click(); self.p.wait_for_function("([l, i]) => document.querySelectorAll(`[data-lecon=${l}] .minis > li`)[i].classList.contains('ok')", arg=[lecon, i])

    def pointer(self, flou=0):
        F = self.p.evaluate('PPP_FUSEE')
        for i in range(8):
            e = flou * (1 if i % 2 else -1) * (i > 3)
            self.geste('tp6', [(self.O[0] + self.KM * F['x'][i] + e, self.O[1] - self.KM * F['z'][i])])

    # TP7
    def regler(self, h, angle, v0):
        for k, x in (('h', h), ('angle', angle), ('v0', v0)):
            self.p.evaluate("([k, v]) => { const r = document.getElementById('canon-' + k); r.value = v; r.dispatchEvent(new Event('input')); }", [k, x])

    def tirer(self):
        self.p.click(self.ici('tp7') + '.tir'); self.p.wait_for_timeout(150)

    def points(self):
        return self.p.evaluate('[...Array(11).keys()].map(i => PPP_CANON.position(i))')

    @staticmethod
    def E(q):
        """un point du plan, en mètres → la vue rapprochée du canon"""
        return (q['x'] + 1.6) * 66, 520 - (q['z'] - 4.3) * 66

    @staticmethod
    def T(q):
        """la même chose dans la partie Tracer, vue de plus près"""
        return (q['x'] - 0.4) * 88, 520 - (q['z'] - 6.8) * 88

    def vitesse(self, pos, i, j, faux=False):
        """trace le vecteur vitesse de Mi à Mj : 2 cm pour 10 m/s, 1 cm de la règle pour 0,75 m"""
        self.fleche(f'v{i}{j}', pos[i], 1.5 * (pos[j]['x'] - pos[i]['x']), 0 if faux else 1.5 * (pos[j]['z'] - pos[i]['z']))

    def fleche(self, f, a, dx, dz):
        if f == 'p':
            self.p.click('[data-partie=tp7] .chemin [data-vers=force]')
        else:
            self.p.locator(self.ici('tp7') + f'button:has-text("{f[1]}→{f[2]}")').click()
        vue = self.E if f == 'p' else self.T
        self.geste('tp7', [vue(a), vue({'x': a['x'] + dx, 'z': a['z'] + dz})])

    # Python
    def programme(self, tp, code):
        """Pose un programme dans l'état, recharge la page, l'exécute."""
        p = self.p
        p.evaluate("([k, c]) => { PPP.etat(k).py = Object.assign(PPP.etat(k).py || {}, { code: c }); PPP.noter(k); }", ['pc-' + tp, code])
        p.evaluate('PPP.toutEnregistrer()'); p.reload(); p.wait_for_selector('.nav:not([hidden])')
        self.partie(tp, self.NUM[tp]['python']); self.executer(tp)

    def executer(self, tp):
        p = self.p
        p.wait_for_selector(self.ici(tp) + '.programme .cm-content')
        p.click(self.ici(tp) + '.programme button:has-text("Exécuter")')
        p.wait_for_function("s => { const i = document.querySelector(s); return i && i.naturalWidth; }", arg=self.ici(tp) + '.programme img', timeout=180000)
        p.wait_for_timeout(400)

    def envoyer(self, tp):
        self.p.evaluate('PPP.toutEnregistrer()'); self.partie(tp, self.NUM[tp]['envoyer'])
        self.clic(self.ici(tp) + '.envoyer .btn'); self.p.wait_for_selector(f'text=Ton {tp.upper()} est envoyé.')


# ---------- programmes d'essai ----------
# Les programmes justes sont la correction des TP : ils restent hors Git.
CORRIGES = RACINE / '_a-deposer/point-par-point/banc-programmes.py'
if not CORRIGES.is_file():
    sys.exit(f'Il manque {CORRIGES} (FUSEE, CAS6, TROUS7, COORD, NORME, DIRE, FL, BOUCLE, CAS7, LECONS).')
exec(compile(CORRIGES.read_text(encoding='utf-8'), str(CORRIGES), 'exec'))


def toutes():
    """Chaque partie a sa base, son navigateur, son serveur : elles ne se gênent pas."""
    ps = [(n, subprocess.Popen([sys.executable, __file__, *ARGS, n], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding='utf-8', errors='replace')) for n in PARTIES]
    rate = 0
    for n, x in ps:
        sortie = x.communicate()[0]
        print(f'=== {n}\n{sortie}')
        rate |= x.returncode
    sys.exit(1 if rate else 0)


def main():
    base = pb.Base()
    supa = Supa(base)
    serveur = Serveur(('127.0.0.1', 0), Site)
    threading.Thread(target=serveur.serve_forever, daemon=True).start()
    SITE = f'http://127.0.0.1:{serveur.server_port}/Site-Web-Portfolio/'
    if CAPTURES:
        CAPTURES.mkdir(parents=True, exist_ok=True)
    try:
        a, b = [(RACINE / f).read_text(encoding='utf-8') for f in ('assets/js/progression.js', 'outils/point-par-point/ppp-commun.js')]
        for c in ('URL_PROJET', 'CLE_ANON'):
            m = [re.search(c + r"\s*=\s*'([^']+)'", s).group(1) for s in (a, b)]
            verifie(f'{c} identique à progression.js', m[0] == m[1])
        with sync_playwright() as pw:
            nav = pw.chromium.launch()
            try:
                parcours(nav, SITE, supa, base)
            finally:
                nav.close()
    finally:
        serveur.shutdown()
        base.fermer()
    print('\nTout passe.' if not RATES else f'\n{len(RATES)} échec(s) : ' + ' · '.join(RATES))
    sys.exit(1 if RATES else 0)


def parcours(nav, SITE, supa, base):
    erreurs, P = [], [None]       # P[0] : la page de l'élève

    def contexte(l=820, h=1180, **k):
        c = nav.new_context(viewport={'width': l, 'height': h}, locale='fr-FR', timezone_id='Europe/Paris', reduced_motion='reduce', **k)
        c.set_default_timeout(20000)
        c.route('**/*', supa.route)
        c.route('**/cle-publique.js*', lambda r: r.fulfill(body='window.PPP_CLE = ' + json.dumps(cle['pub']) + ';', content_type='text/javascript'))
        return c

    def page(c, chemin):
        p = c.new_page()
        p.on('pageerror', lambda e: erreurs.append(str(e)))
        p.on('console', lambda m: erreurs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
        p.on('dialog', lambda d: d.accept())
        p.goto(SITE + chemin)
        return p

    def capture(p, nom, pleine=True):
        if CAPTURES:
            p.screenshot(path=str(CAPTURES / (nom + '.png')), full_page=pleine)

    def deborde(p):
        return p.evaluate('document.documentElement.scrollWidth - innerWidth')

    # une clé d'essai, fabriquée dans le navigateur
    cle = {'pub': {}}
    c0 = nav.new_context(); p0 = c0.new_page(); p0.goto(SITE + 'outils/point-par-point/ppp.css')
    k = p0.evaluate("""async () => { const k = await crypto.subtle.generateKey({name:'RSA-OAEP',modulusLength:3072,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['encrypt','decrypt']);
      const pub = await crypto.subtle.exportKey('jwk', k.publicKey); pub.key_ops = ['encrypt']; return { pub, priv: await crypto.subtle.exportKey('jwk', k.privateKey) }; }""")
    c0.close()
    cle['pub'] = {'empreinte': 'cle-du-banc', 'jwk': k['pub']}
    prive = json.dumps({'empreinte': 'cle-du-banc', 'cle_privee': k['priv'], 'attendus': {'pc-tp6': {'q1': 'ATTENDU-DU-BANC'}}}).encode()

    # ---- 1. rien sans compte ----
    c1 = contexte()
    p = page(c1, 'outils/point-par-point/')
    p.wait_for_selector('.porte')
    verifie('sans compte : la porte, aucun contenu', p.locator('.etape').count() == 0 and p.locator('.nav').is_hidden() and 'Connecte-toi' in p.inner_text('.porte h2'))
    p.wait_for_timeout(500)
    verifie('sans compte : pas de bandeau d\'invité', not p.locator('.acc-bandeau').is_visible())
    p.goto(SITE + 'outils/point-par-point/#tp6-3'); p.reload(); p.wait_for_selector('.porte')
    verifie('sans compte : l\'adresse d\'une étape n\'ouvre rien', p.locator('.etape').count() == 0)
    capture(p, '01-porte')

    def connecter(p, ident):
        p.click('text=Me connecter')
        verifie('fenêtre de connexion sans « Continuer sans compte »', not p.locator('[data-invite]').is_visible())
        p.fill('#acc-id', ident); p.fill('#acc-mdp', 'Atelier7')
        p.click('.acc-carte button[type=submit]')
        p.wait_for_function("document.querySelector('.porte h2') && !/Connecte-toi/.test(document.querySelector('.porte h2').textContent) && !document.querySelector('.acc-fond')")

    # ---- 1 bis. la démonstration : la même page, sans compte, et rien ne part ----
    if PARTIE == 'entree':
        cd = contexte(1180, 820); avant = supa.appels; d = page(cd, 'outils/point-par-point/?demo#tp6-2'); d.wait_for_selector('.nav:not([hidden])'); ed = Eleve(d)
        verifie('démonstration : la page s\'ouvre sans compte et le dit', 'démonstration' in d.inner_text('.bandeau').lower() and d.locator('.porte').count() == 0, d.inner_text('main')[:200])
        ed.echelle(); ed.pointer(); ed.capture('tp6')
        dit = d.inner_text('[data-partie=tp6]'); verifie('démonstration : une image est dite « gardée », jamais « enregistrée »', 'Gardé jusqu' in dit and 'Enregistré le' not in dit)
        # changer d'image pendant le film l'arrête, et le bouton le dit
        d.click('#fusee button:has-text("Corriger un point")'); d.click('#fusee button:has-text("Voir le décollage")'); d.wait_for_timeout(400); marche = d.locator('#fusee button:has-text("Arrêter")').count() == 1
        d.click('#fusee button[aria-label="Image suivante"]'); dessin = "document.querySelector('#fusee canvas').toDataURL()"; un = d.evaluate(dessin); d.wait_for_timeout(300)
        verifie('changer d\'image arrête le film', marche and d.locator('#fusee button:has-text("Voir le décollage")').count() == 1 and un == d.evaluate(dessin))
        ed.partie('tp6', 1); ed.fiche('Essai', 'DÉMO')
        verifie('démonstration : la fiche ne dit pas « enregistrés »', 'gardés jusqu' in d.inner_text('[data-partie=tp6]') and 'enregistrés et chiffrés' not in d.inner_text('[data-partie=tp6]'))
        ed.champs('tp6', {'q1': 'Réponse'}); ed.partie('tp6', 4); d.wait_for_timeout(2300)
        verifie('démonstration : l\'envoi est coupé', d.locator('[data-partie=tp6] .envoyer .btn').is_disabled() and 'Démonstration' in d.inner_text('[data-partie=tp6] [data-bilan]'))
        verifie('démonstration : aucun appel à la base, aucune session', supa.appels == avant and d.evaluate("localStorage.getItem('snt.session')") is None, str(supa.appels - avant))
        capture(d, '01b-demo'); cd.close()

    # ---- 2. compte sans classe de PC ----
    if PARTIE == 'entree':
        c2 = contexte(); p = page(c2, 'outils/point-par-point/'); p.wait_for_selector('.porte')
        connecter(p, 'jaspe-3')
        verifie('compte de SNT seul : on demande le code de la classe', 'Rejoins ta classe' in p.inner_text('.porte h2'))
        capture(p, '02-classe')
        p.fill('#code-classe', 'FAUX'); p.click('.porte button.fort'); p.wait_for_function("/n'existe pas/.test(document.querySelector('.porte .dire').textContent)")
        p.fill('#code-classe', 'PC201'); p.click('.porte button.fort')
        p.wait_for_function("/bien toi/.test(document.querySelector('.porte h2')?.textContent || '')")
        verifie('avec le code : la classe est rejointe', True)
        c2.close()

    # ---- 3. l'élève entre ----
    p = page(c1, 'outils/point-par-point/'); p.wait_for_selector('.porte')
    connecter(p, 'quartz-12')
    verifie('« C\'est bien toi ? » avec l\'identifiant', 'quartz-12' in p.inner_text('.porte'))
    p.click('text=Oui, c\'est moi'); p.wait_for_selector('.nav:not([hidden])')
    verifie('première visite : Python pas à pas', p.evaluate('location.hash') == '#python')
    capture(p, '04-python')
    e = Eleve(p); e.partie('tp6', 4)
    verifie('sans fiche : elle est demandée au moment d\'envoyer', p.locator('.fiche:visible [data-nom=nom]').count() == 1 and 'Ta fiche n\'est pas remplie' in p.inner_text('[data-partie=tp6]'))
    p.click(e.ici('tp6') + '.envoyer .btn'); p.wait_for_function("/ta fiche/.test(document.querySelector('[data-partie=tp6] section:not([hidden]) [data-bilan] .dire').textContent)")
    verifie('sans fiche : rien n\'est envoyé', base.un('select count(*) from public.tp_rendus') == 0)
    e.partie('tp6', 1); capture(p, '03-fiche')
    p.fill('.fiche:visible [data-nom=prenom]', 'Zoé'); p.click('.fiche:visible button.fort')
    verifie('fiche à moitié remplie : refusée', 'ton nom' in p.inner_text('.fiche:visible .dire'))
    e.partie('tp6', 2); e.partie('tp6', 1)
    verifie('fiche commencée : rien ne s\'efface en changeant de partie', p.input_value('.fiche:visible [data-nom=prenom]') == 'Zoé')
    e.fiche('Zoé', 'Dûpont-Essai')
    verifie('fiche : le nom ne reste pas à l\'écran', 'Dûpont' not in p.inner_text('body'))
    brut = json.dumps(base.un("select jsonb_agg(valeur) from public.progression"), ensure_ascii=False)
    verifie('en base : aucun nom lisible', 'zoé' not in brut.lower() and 'dûpont' not in brut.lower() and 'Essai' not in brut and '"c"' in brut, brut[:200])
    if PARTIE == 'entree':      # la page peut être en ligne avant le fichier 070 : tout marche, sauf l'envoi, et elle le dit
        supa.sans_070 = True; e.champs('tp6', {'q1': 'Réponse gardée'}); e.partie('tp6', 4); p.click(e.ici('tp6') + '.envoyer .btn')
        p.wait_for_function("/pas encore ouverts/.test(document.querySelector('[data-partie=tp6] section:not([hidden]) [data-bilan] .dire').textContent)")
        verifie('sans le fichier 070 : le travail est gardé, l\'envoi annonce qu\'il n\'est pas ouvert', 'Réponse gardée' in json.dumps(base.un("select jsonb_agg(valeur) from public.progression"), ensure_ascii=False) and base.un('select count(*) from public.tp_rendus') == 0)
        supa.sans_070 = False; e.champs('tp6', {'q1': ''})
    P[0] = p
    p.click('.nav [data-page=python]')
    CH = p.evaluate('({ tp6: PPP_CHECKS.tp6, tp7: PPP_CHECKS.tp7, l: PPP_CHECKS.lecons })')
    d7 = CH['tp7']['depart']

    # ---- 4. les programmes ----
    if PARTIE == 'python':
        p.wait_for_function("PPP.python.etat === 'pret'", timeout=180000)
        p.evaluate("""window.essaiPy = async (code, check) => { let figures = 0, out = '';
          const f = await PPP.python.executer(code, check, { sortie: (x, t) => { out += t; }, figure: () => { figures++; }, attente: () => {} });
          return { oks: (f.verdict && f.verdict.oks) || [], indice: f.verdict && f.verdict.indice, erreur: f.erreur && f.erreur.court, figures, out }; }""")

        def cas(quoi, code, attendu, mot, check):
            r = p.evaluate('([c, k]) => essaiPy(c, k)', [code, check])
            bon = (attendu is None or set(r['oks']) == set(attendu)) and not r['erreur'] and (mot is None and not r['indice'] or mot is not None and mot in (r['indice'] or ''))
            verifie('Python ' + quoi, bon, json.dumps(r, ensure_ascii=False))
        for nom, code, att, mot in CAS6:
            cas('TP6, ' + nom, code, att, mot, CH['tp6']['check'])
        r = p.evaluate('([c, k]) => essaiPy(c, k)', [CH['tp6']['depart'], CH['tp6']['check']])
        verifie('Python TP6, départ : erreur attendue sur x', bool(r['erreur']) and 'x' in r['erreur'], str(r))
        for nom, code, att, mot in CAS7:
            code = (code or TROUS7).replace(BOUCLE, CH['tp7']['boucle'] + '\n')
            if code.endswith('COURTE'):
                code = code[:-6].replace('range(10)', 'range(8)')
            code, _, apres = code.partition('APRES')
            cas('TP7, ' + nom, d7.replace(TROUS7, code) + '\n' + apres, att, mot, CH['tp7']['check'])
        for l, code, juste in AUTRES:
            r = p.evaluate('([c, k]) => essaiPy(c, k)', [code, CH['l'][l]['check']])
            verifie(f'Python leçon {l} : {"accepté" if juste else "refusé"}, {code.splitlines()[-1]}', (len(r['oks']) == len(CH['l'][l]['attendus'])) == juste and bool(r['indice']) != juste, str(r))
        for l, (bon, faux) in LECONS.items():
            cas(f'leçon {l}, juste', bon, [x[0] for x in CH['l'][l]['attendus']], None, CH['l'][l]['check'])
            if faux:
                r = p.evaluate('([c, k]) => essaiPy(c, k)', [faux, CH['l'][l]['check']])
                verifie(f'Python leçon {l}, faux : une aide', len(r['oks']) < len(CH['l'][l]['attendus']) and bool(r['indice']), str(r))
        r = p.evaluate('([c, k]) => essaiPy(c, k)', [CH['l']['l10']['depart'], CH['l']['l10']['check']])
        verifie('Python leçon l10, départ : une erreur à lire', bool(r['erreur']), str(r))
        ess = p.evaluate("""async () => { const l = []; for (const t of document.querySelectorAll('template')) for (const e of t.content.querySelectorAll('pre.essai')) { const r = await essaiPy(e.textContent, ''); if (r.erreur) l.push(e.textContent.slice(0, 60) + ' → ' + r.erreur); } return l; }""")
        verifie('tous les exemples du cours s\'exécutent sans erreur', ess == [], str(ess))

        # l'exemple est partout le même lancer de balle
        ecarts = p.evaluate("""() => { const l = []; let n = 0; for (const t of document.querySelectorAll('template')) for (const e of t.content.querySelectorAll('.exemple pre.essai')) for (const c of ['x', 'z']) {
          const m = e.textContent.match(new RegExp('^' + c + ' = \\\\[(.*)\\\\]', 'm')); if (!m) continue; n++; if (JSON.stringify(m[1].split(',').map(Number)) !== JSON.stringify(PPP_BALLE[c])) l.push(m[0]); } return n > 12 ? l : ['trop peu de listes : ' + n]; }""")
        verifie('les exemples montrent tous le même lancer de balle', ecarts == [], str(ecarts))
        verifie('tâche 3 : les deux passages à trouver ne sont écrits nulle part', not p.evaluate("r => new RegExp(r, 'i').test(document.getElementById('g-tp6').content.textContent)", FLOUTES))

        # un texte entre guillemets n'est pas un nombre
        juste = p.evaluate("[['l2', 1, '2.4'], ['l2', 1, \"'2.4'\"], ['l2', 1, '[2.4]'], ['l5', 0, '(2 ; 3)'], ['l6', 1, \"'bo-'\"], ['l4', 1, 'masse[3]']].map(([l, i, x]) => PPP_MINI_JUSTE(PPP_MINIS[l].questions[i], x))")
        verifie('questions à écrire : ce qui compte juste', juste == [True, False, False, True, True, True], str(juste))

        # les questions d'une leçon : une par une, et pas de bonne réponse devinable
        m1 = p.locator('[data-lecon=l1] .minis > li')
        verifie('questions : une seule au départ', m1.count() == 1)
        m1.nth(0).locator('input').fill('6 * 7'); m1.nth(0).locator('button').click()
        verifie('question fausse : une aide, et la suivante reste cachée', 'Pas encore' in m1.nth(0).inner_text() and m1.count() == 1, m1.nth(0).inner_text())
        e.minis('l1', 1); verifie('question juste : la suivante apparaît', m1.count() == 2)
        e.minis('l4'); verifie('leçon 4 : toutes les questions validées', '4 sur 4' in p.inner_text('[data-lecon=l4] .minis-titre'))

        # une leçon à la main : éditeur, exécution, coche, enregistrement
        ed = p.locator('[data-lecon=l1] [data-exo] .cm-content'); ed.click()
        p.keyboard.press('Control+End'); p.keyboard.type("print('Départ')\nprint(12 * 5)")
        p.click('[data-lecon=l1] [data-exo] button:has-text("Exécuter")')
        p.wait_for_function("PPP.etat('pc-tp-python').py.l1.oks.b")
        verifie('exercice réussi sans les questions : la leçon n\'est pas finie', p.locator('#lecons-nav .fait').count() == 0 and '2 sur 4' in p.inner_text('#lecons-nav li:first-child'), p.inner_text('#lecons-nav li:first-child'))
        for i, x in enumerate(p.evaluate('PPP_MINIS.l1.questions')):
            if i:
                li = m1.nth(i); (li.locator('input').nth(x['bonne']).check() if 'choix' in x else li.locator('input').fill(x['attendu'][0])); li.locator('button').click()
        p.wait_for_selector('[data-lecon=l1].reussie')
        verifie('leçon finie : cochée dans la liste', p.locator('#lecons-nav .fait').count() == 1)
        p.evaluate('PPP.toutEnregistrer()'); p.reload(); p.wait_for_selector('[data-lecon=l1].reussie')
        verifie('rechargement : les questions validées le restent', p.locator('[data-lecon=l4] .minis > li.ok').count() == 4 and p.locator('#lecons-nav .fait').count() == 1)
        capture(p, '05-python-commence'); ed = p.locator('[data-lecon=l1] [data-exo] .cm-content')
        ed.click(); p.evaluate("""() => { const d = new DataTransfer(); d.setData('text/plain', 'print(1)'); document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }""")
        verifie('coller du code venu d\'ailleurs : refusé', 'Coller est désactivé' in p.inner_text('[data-lecon=l1] [data-exo]'))

    # ---- 5. TP6 ----
    if PARTIE == 'tp':
        I6, I7 = e.ici('tp6'), e.ici('tp7')
        e.minis('l4')
        au_vert = lambda tp, n: p.locator(f'[data-atelier={tp}] .programme .consignes > .ok').count() == n == p.locator(f'[data-atelier={tp}] .programme .consignes > li').count()
        chemin = lambda tp: [x.split('\n') for x in p.locator(f'[data-partie={tp}] .chemin li').all_inner_texts()]
        e.partie('tp6', 1); capture(p, '10-tp6-observer')
        verifie('tâches numérotées dans l\'ordre, une seule « Maintenant »', [x[0] for x in chemin('tp6')] == ['1', '2', '3', '4'] and [x[-1] for x in chemin('tp6')] == ['Maintenant', 'Ensuite', 'Ensuite', 'Ensuite'], str(chemin('tp6')))
        p.fill('#q1', 'Réponse q1'); verifie('en cours de frappe : la tâche reste « Maintenant »', chemin('tp6')[0][-1] == 'Maintenant', str(chemin('tp6')))
        p.click('#q2a'); p.wait_for_timeout(50); verifie('champ quitté : la suivante prend la main', [x[-1] for x in chemin('tp6')][:2] == ['✓ fait', 'Maintenant'], str(chemin('tp6')))
        e.champs('tp6', {q: 'Réponse ' + q for q in ('q2a', 'q2b', 'q3a', 'q3b', 'q3c', 'q4a', 'q4b', 'pa', 'pb', 'qobs', 'q6')})
        # une réponse en cours de frappe, puis un seul clic sur la tâche suivante
        p.fill('#q1', ''); p.fill('#q1', 'Réponse q1'); e.clic('[data-partie=tp6] .chemin [data-vers=q4]')
        verifie('un seul clic suffit, même en quittant un champ', p.evaluate("document.activeElement.closest('[data-tache]')?.dataset.tache") == 'q4', p.evaluate('document.activeElement.outerHTML')[:200])
        remous = p.evaluate("""async () => { const n = []; const o = new MutationObserver(l => { for (const m of l) { const e = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (!e.closest('.py-voyant')) n.push(m.type + ' ' + e.tagName + '.' + e.className + ' ' + (m.attributeName || '') + ' « ' + e.textContent.slice(0, 40) + ' »'); } }); o.observe(document.querySelector('[data-partie=tp6]'), { childList: true, subtree: true, attributes: true, characterData: true }); await new Promise(r => setTimeout(r, 1200)); o.disconnect(); return n; }""")
        verifie('page au repos : elle ne se redessine pas', remous == [], str(remous))
        e.partie('tp6', 2)
        rouge = lambda: p.evaluate("(() => { const c = document.querySelector('#fusee canvas'), k = c.width / 646, d = c.getContext('2d').getImageData(Math.round(479 * k), Math.round(660 * k), 1, 1).data; return d[0] > 150 && d[1] < 90 && d[2] < 90; })()")
        verifie('le point rouge ne donne pas l\'origine d\'avance', not rouge())
        # une seule image : le public (point bleu) se voit dès l'origine, et ne bouge plus
        bleu = lambda: p.evaluate("(() => { const c = document.querySelector('#fusee canvas'), k = c.width / 646, d = c.getContext('2d').getImageData(Math.round(74 * k), Math.round(660 * k), 1, 1).data; return d[2] > 150 && d[0] < 80; })()")
        verifie('le public est sur l\'image dès la tâche de l\'origine', bleu())
        F = p.evaluate('PPP_FUSEE'); vz = [(F['z'][i + 1] - F['z'][i]) / (F['t'][i + 1] - F['t'][i]) for i in range(1, 7)]
        film = p.evaluate(FILM); verifie('le film du décollage s\'arrête avec le tableau, et la fusée ne redescend jamais', film['fin'] == 30 and film['monte'] and film['n'] > 20, str(film))
        verifie('tableau 1 : la fusée accélère à chaque intervalle', vz == sorted(vz) and len(set(vz)) == 6, str(vz))
        verifie('pointer : le guide commence par l\'origine', 'rigine' in e.guide('tp6'), e.guide('tp6'))
        p.click('[data-partie=tp6] .chemin [data-vers=points]')
        verifie('pointer trop tôt : le guide renvoie à la tâche 5', 'âche 5' in e.guide('tp6'), e.guide('tp6'))
        # l'aide vient par degrés : d'abord seul, puis un indice, puis l'exemple, enfin la marche à suivre
        p.click('[data-partie=tp6] .chemin [data-vers=origine]'); aide = lambda: p.locator(I6 + '.guide button:has-text("Voir un exemple")').is_visible()
        verifie('origine : ni indice ni exemple annoncés avant d\'essayer', not aide() and not re.search('indice|exemple', e.guide('tp6'), re.I), e.guide('tp6'))
        e.geste('tp6', [(454, 660)]); verifie('origine toute proche : « Presque », et pas d\'essai compté', 'Presque' in e.guide('tp6') and not p.evaluate("PPP.etat('pc-tp6').fusee.essais.origine"), e.guide('tp6'))
        suite = []
        for i in range(4):
            e.geste('tp6', [(300, 500)]); suite.append((e.guide('tp6'), aide()))
        verifie('origine fausse : refusée, l\'aide augmente à chaque essai', not p.evaluate("PPP.etat('pc-tp6').fusee.origine") and 'pas l\'origine' in suite[0][0] and 'Indice' in suite[1][0] and [x[1] for x in suite] == [False, False, True, True] and 'point rouge' in suite[3][0], str(suite))
        verifie('après 4 essais : le point rouge apparaît', rouge())
        capture(p, '11a-tp6-origine-aide', False); p.click(I6 + '.guide button:has-text("Voir un exemple")'); p.wait_for_selector('.fenetre-exemple[open]')
        verifie('l\'exemple de l\'origine s\'ouvre, avec la balle', 'centre de la balle' in p.inner_text('.fenetre-exemple') and p.locator('.fenetre-exemple svg').count() == 1)
        capture(p, '11b-tp6-origine-exemple', False); p.click('.fenetre-exemple button'); p.wait_for_selector('.fenetre-exemple', state='detached')
        e.geste('tp6', [e.O]); verifie('origine juste : le guide passe à l\'échelle, sans aide', '6' in e.guide('tp6')[:20] and not aide(), e.guide('tp6'))
        capture(p, '11c-tp6-echelle', False); verifie('l\'échelle se donne sur la même image : public et origine ensemble', bleu() and rouge())
        e.geste('tp6', [(200, 400), (330, 300)]); verifie('échelle entre deux points quelconques : refusée', 'ne relie pas' in e.guide('tp6') and not p.evaluate("PPP.etat('pc-tp6').fusee.etalon"), e.guide('tp6'))
        e.geste('tp6', [(e.PUBLIC[0] + 6, e.PUBLIC[1] - 5), (e.O[0] - 5, e.O[1] + 6)]); ech = p.evaluate("PPP.etat('pc-tp6').fusee.etalon"); verifie('le trait se trace dans les deux sens, et s\'accroche aux deux repères', bool(ech) and [ech['a']['x'], ech['a']['y'], ech['b']['x'], ech['b']['y']] == [*e.PUBLIC, *e.O], str(ech))
        for x, mot in (('1500', 'en mètres'), ('2', 'pas la distance réelle'), ('2', 'Indice'), ('2', 'lancer de balle')):
            p.fill('#etalon-km', x); p.click('button:has-text("Valider l")'); verifie(f'longueur {x} : « {mot} »', mot in e.guide('tp6'), e.guide('tp6'))
        verifie('longueur : l\'exemple est proposé au 3e essai', aide()); p.click(I6 + '.guide button:has-text("Voir un exemple")')
        verifie('exemple de l\'échelle : l\'origine et les 3 m sur le même dessin', p.locator('.fenetre-exemple svg text').all_text_contents() == ['O', 'x', 'z', '3 m'], str(p.locator('.fenetre-exemple svg text').all_text_contents())); capture(p, '11d-tp6-echelle-exemple', False); p.click('.fenetre-exemple button')
        e.echelle(); verifie('après l\'échelle : le guide passe au pointage', '7' in e.guide('tp6')[:20], e.guide('tp6'))
        e.pointer()
        F = p.evaluate('PPP_FUSEE'); pts = p.evaluate("PPP_BAREME['pc-tp6'].elements.find(x => x.code === 'photo1') && PPP.etat('pc-tp6').fusee.points")
        verifie('pointage : 8 positions', len(pts) == 8 and all(pts), str(pts))
        m = p.inner_text('#mesures'); capture(p, '11-tp6-pointer'); verifie('pointage fini : le public et l\'échelle sont toujours là', bleu())
        verifie('le tableau des mesures se remplit tout seul, à côté du tableau 1', bool(re.search(r'0,1[23]\d', m)) and bool(re.search(r'1,99\d|2,00\d', m)) and 'Tableau 1' in m, m[-300:])
        supa.panne = True; p.click(e.ici('tp6') + '.capture:visible button'); p.wait_for_function("/n'est pas parti/.test(document.querySelector('[data-partie=tp6] section:not([hidden]) .capture').innerText)")
        p.wait_for_timeout(300); verifie('capture qui ne part pas : l\'élève le sait', 'pas parti' in p.inner_text(e.ici('tp6') + '.capture'))
        supa.panne = False; e.capture('tp6')
        e.geste('tp6', [(300, 200)]); p.wait_for_timeout(100)
        e.partie('tp6', 3)
        verifie('ni « photo » ni « Q5 » à l\'écran', p.evaluate("""() => { const d = document.createElement('div'); document.querySelectorAll('template').forEach(t => d.append(t.content.cloneNode(true))); d.querySelectorAll('script,style').forEach(x => x.remove());
          return (d.textContent + document.body.innerText).split('\\n').filter(x => /\\bQ\\d|prends? .{0,12}photo|ta photo|la photo\\b(?!graphie)/i.test(x)); }""") == [], '')
        ed = p.locator('[data-atelier=tp6] .programme .cm-content')
        p.click('[data-partie=tp6] .chemin [data-vers=q5]'); aide5 = p.locator('[data-atelier=tp6] [data-tache=q5] details')
        bt = I6 + '.programme button:has-text("Exécuter")'; p.wait_for_selector(I6 + '.programme .cm-content')
        p.click(bt); p.wait_for_selector(I6 + '.programme .erreur', timeout=180000); verifie('« Ça bloque ? » : absent tant que rien n\'est essayé', not aide5.is_visible())
        ed.click(); p.keyboard.press('Control+Home'); p.keyboard.insert_text('x = [0, 0]\n'); p.click(bt); p.wait_for_function("PPP.etat('pc-tp6').py.aides.q5"); verifie('« Ça bloque ? » : proposé après un essai manqué', aide5.is_visible())
        p.click('[data-partie=tp6] .chemin [data-vers=q8]'); verifie('tâche 15 : le tableau 1 est sous les yeux, pas encore d\'aide', p.locator('[data-tache=q8] [data-tableau1] td').first.is_visible() and not p.locator('[data-tache=q8] details').is_visible())
        ed.click(); p.keyboard.press('Control+A'); p.keyboard.press('Delete')
        for ligne in FUSEE.strip().split('\n'):
            p.keyboard.insert_text(ligne); p.keyboard.press('Enter')
        e.executer('tp6')
        verifie('programme du TP6 : tout au vert, rien au rouge', au_vert('tp6', 5), p.inner_text('[data-atelier=tp6] .programme')[-500:])
        p.click('[data-partie=tp6] .chemin [data-vers=cap2]'); capture(p, '12-tp6-python')
        e.capture('tp6'); capture(p, '13-tp6-python-fini')
        e.partie('tp6', 4)
        verifie('bilan du TP6 : tout est rempli', 'Tout est rempli' in p.inner_text(I6 + '[data-bilan]'), p.inner_text(I6 + '[data-bilan]')[:400])
        capture(p, '14-tp6-envoyer')
        e.envoyer('tp6')
        env = base.un("select contenu from public.tp_rendus where tp = 'pc-tp6'")
        verifie('envoi en base : réponses, programme, captures avec empreinte', env['champs']['q1'] == 'Réponse q1' and 'quiver' in env['py']['code'] and len(env['photos']['photo1']['sha']) == 64)
        verifie('captures dans le dossier de l\'élève', {f'{pb.ELEVE1}/pc-tp6/photo{i}.jpg' for i in (1, 2)} <= set(supa.fichiers))
        verifie('captures sous 600 Ko', all(len(x) < 600000 for x in supa.fichiers.values()), str([len(x) for x in supa.fichiers.values()]))

    # ---- 6. TP7 ----
    if PARTIE == 'tp':
        e.partie('tp7', 2)
        verifie('TP7 hors protocole : la page le dit', p.locator('[data-partie=tp7] .hors-protocole:visible').count() == 1)
        e.partie('tp7', 1); capture(p, '20-tp7-regler')
        e.regler(5, 45, 15); e.tirer(); p.click('[data-partie=tp7] .chemin [data-vers=cap1]'); p.wait_for_timeout(80)
        verifie('mauvais angle : pas d\'enregistrement, le guide renvoie au réglage', p.locator(I7 + '.capture:visible').count() == 0 and 'âche 1' in e.guide('tp7'), e.guide('tp7'))
        e.regler(5, 50, 15); e.tirer(); e.capture('tp7'); capture(p, '21-tp7-tir')
        pos = e.points()
        p.click(I7 + '.guide-corps button:has-text("Continuer")')
        verifie('protocole suivi : l\'avertissement disparaît', p.locator('[data-partie=tp7] .hors-protocole:visible').count() == 0)
        met = lambda: p.evaluate("PPP.etat('pc-tp7').canon.metre")
        for (i, j, att) in LONGUEURS:      # lâché à 6 px du centre : la croix s'y pose
            for bout, k in (('a', i), ('b', j)):
                but = e.E(pos[k]); e.geste('tp7', [e.E(met()[bout]), (but[0] + 4, but[1] - 4)])
            q = met(); d = ((q['a']['x'] - q['b']['x']) ** 2 + (q['a']['z'] - q['b']['z']) ** 2) ** .5
            verifie(f'mètre posé sur M{i} et M{j} : {att} m', abs(d - att) < 0.002, str(d))
            capture(p, f'22a-tp7-metre-{i}', False)
        e.geste('tp7', [e.E(met()['b']), (600, 420)]); q = met(); verifie('mètre lâché loin d\'une position : il reste où on le pose', abs(e.E(q['b'])[0] - 600) < 3 and abs(e.E(q['b'])[1] - 420) < 3, str(q))
        d1, d2 = (p.evaluate('([a, b]) => PPP_CANON.distance(a, b)', x) for x in ([3, 4], [6, 7])); fr = lambda x, n: f'{x:.{n}f}'.replace('.', ',')
        e.champs('tp7', {'m34': fr(d1, 2), 'm67': fr(d2, 2), 'v34': fr(d1 * 10, 1), 'v67': fr(d2 * 10, 1), 'l34': fr(d1 * 2, 1), 'l67': fr(d2 * 2, 1), 'q2': 'Réponse q2', 'q3': 'Réponse q3'})
        capture(p, '22-tp7-mesurer')
        e.partie('tp7', 3)
        e.fleche('v34', pos[5], 1, 1)
        verifie('flèche qui ne part pas de M3 : refusée', 'ne part pas de M3' in e.guide('tp7') and not p.evaluate("PPP.etat('pc-tp7').canon.fleches.v34"), e.guide('tp7'))
        # la trousse : quatre instruments, déplacés par leur poignée, sans gêner le tracé
        for o in ('Règle', 'Équerre', 'Rapporteur', 'Compas'):
            p.click(I7 + f'.trousse [aria-label="{o}"]')
        capture(p, '23a-tp7-trousse', False)
        ou = lambda: p.evaluate("PPP.canon.trousse.outils.regle"); a0 = ou(); pg = p.evaluate("PPP.canon.trousse.poignee('regle', 'bouge')")
        e.geste('tp7', [(pg['x'], pg['y']), (pg['x'] + 60, pg['y'] + 90)]); a1 = ou()
        verifie('trousse : la règle se déplace par sa poignée', abs(a1['x'] - a0['x'] - 60) < 3 and abs(a1['y'] - a0['y'] - 90) < 3, str((a0, a1)))
        pg = p.evaluate("PPP.canon.trousse.poignee('regle', 'tourne')"); e.geste('tp7', [(pg['x'], pg['y']), (pg['x'] - 60, pg['y'] + 200)])
        verifie('trousse : la règle tourne', ou()['a'] > 0.2, str(ou()))
        for i, j in ((3, 4), (6, 7)):
            e.vitesse(pos, i, j)
        pres = p.evaluate("(() => { const C = PPP_CANON, f = PPP.etat('pc-tp7').canon.fleches; return [f.v34, f.v67].map(x => Math.min(...[...Array(15).keys()].map(i => Math.hypot(C.position(i).x - x.b.x, C.position(i).z - x.b.z)))); })()")
        verifie('une flèche juste ne relie pas deux positions', all(x > 0.35 for x in pres), str(pres))
        verifie('longueur affichée : celle de la règle', '2,2 cm' in e.guide('tp7'), e.guide('tp7'))
        p.click(I7 + 'button:has-text("prêtes")'); e.capture('tp7'); capture(p, '23-tp7-vecteurs')
        e.partie('tp7', 4)
        verifie('vecteur vitesse caché tant que les tâches 9 et 10 ne sont pas faites', p.locator(I7 + '.vecteurs input').is_disabled() and '9' in p.inner_text(I7 + '.canon'), p.inner_text(I7 + '.canon')[:300])
        e.champs('tp7', {q: 'Réponse ' + q for q in ('q5', 'q6', 'q12', 'qexp')}); p.check('[data-champ=q6c] input[value=non]')
        p.check(I7 + '.vecteurs input'); capture(p, '24-tp7-vitesse')
        e.champs('tp7', {'q7': 'Réponse q7', 'q8': 'Réponse q8'})
        # tablette debout : la question se fait avec la scène, c'est elle qu'on amène
        p.evaluate('scrollTo(0, document.body.scrollHeight)'); p.click('[data-partie=tp7] .chemin [data-vers=q7]'); p.wait_for_timeout(120)
        b = p.locator(I7 + '.canon canvas').bounding_box(); verifie('tablette debout : la scène de la question est à l\'écran', b['y'] >= -2 and b['y'] + b['height'] <= 1180, str(b))
        e.partie('tp7', 5); e.champs('tp7', {'q9a': 'Réponse q9a', 'q9b': 'Réponse q9b'})
        e.fleche('p', pos[10], 0, -2); p.click(I7 + 'button:has-text("prête")'); e.capture('tp7'); capture(p, '25-tp7-force')
        e.partie('tp7', 6); capture(p, '26-tp7-python')
        verifie('tâche 19 : la boucle n\'est pas montrée avant les tâches 17 et 18', 'for i in range(10)' not in p.evaluate("[...document.querySelectorAll('[data-boucle] :not([hidden])')].filter(x => !x.closest('[hidden]:not(.pas)')).map(x => x.textContent).join(' ')"))
        e.executer('tp7'); verifie('tâche 16 : exécuter le programme de départ ne donne pas d\'indice', p.locator(I7 + '.programme .indice').count() == 0)
        e.programme('tp7', d7.replace(TROUS7, COORD + NORME + DIRE + FL))
        p.click('[data-partie=tp7] .chemin [data-vers=q12]'); capture(p, '26a-tp7-boucle'); p.click(I7 + '[data-boucle] button'); e.executer('tp7')
        verifie('la boucle fournie s\'ajoute avant plt.show()', p.evaluate("(t => t.indexOf('for i in range(10)') > 0 && t.indexOf('for i in range(10)') < t.lastIndexOf('plt.show()'))(PPP.etat('pc-tp7').py.code)"))
        verifie('programme du TP7 : tout au vert, rien au rouge', au_vert('tp7', 3), p.inner_text('[data-atelier=tp7] .programme')[-400:])
        capture(p, '27-tp7-python-fini')
        p.evaluate('PPP.toutEnregistrer()'); p.reload(); p.wait_for_selector('.nav:not([hidden])')
        verifie('rechargement : on reprend au même endroit, sans redemander', p.evaluate('location.hash') == '#tp7-6')
        # le bac à sable ne touche pas au travail
        p.evaluate("(() => { const r = document.getElementById('canon-h-libre'); r.value = 0; r.dispatchEvent(new Event('input')); })()")
        verifie('le canon libre ne change pas le tir du TP', p.evaluate("PPP.etat('pc-tp7').canon.h") == 5 and p.evaluate("!!PPP.etat('pc-tp7').canon.fleches.p"))
        e.partie('tp7', 7); capture(p, '28-tp7-envoyer')
        verifie('bilan du TP7 : tout est rempli', 'Tout est rempli' in p.inner_text(I7 + '[data-bilan]'), str(p.locator(I7 + '.bilan li:not(.fait)').all_inner_texts()) + p.evaluate("JSON.stringify(PPP.etat('pc-tp7').photos)")[:900])
        verifie('les contrôles du professeur ne sont pas dans la page des élèves', p.evaluate('typeof PPP_CONTROLES') == 'undefined')
        p.add_script_tag(url=SITE + 'outils/point-par-point/ppp-controles.js')
        auto = p.evaluate("""() => { const o = []; let n = 0; for (const t of ['pc-tp6', 'pc-tp7']) for (const k in PPP_CONTROLES[t]) for (const c of PPP_CONTROLES[t][k](PPP.etat(t))) { n++; if (!c.ok) o.push(t + ' ' + k + ' ' + c.t); } return n > 15 ? o : ['trop peu de contrôles : ' + n]; }""")
        verifie('travail juste : tous les contrôles automatiques sont au vert', auto == [], str(auto))
        tangente = p.evaluate("""() => { const C = PPP_CANON, f = {}; for (const i of [3, 6]) { const a = C.position(i), t = C.angle * Math.PI / 180, vx = C.v0 * Math.cos(t), vz = C.v0 * Math.sin(t) - C.g * i * C.dt, L = C.cm * 2 * C.distance(i, i + 1) / C.dt / 10, n = Math.hypot(vx, vz);
          f['v' + i + (i + 1)] = { a: a, b: { x: a.x + vx / n * L, z: a.z + vz / n * L } }; } return PPP_CONTROLES['pc-tp7'].q4({ photos: { photo2: { donnees: { fleches: f } } } }); }""")
        verifie('flèches tangentes à la trajectoire : acceptées aussi', all(x['ok'] for x in tangente), str(tangente))
        e.envoyer('tp7')

    # ---- 7. réseau, double appareil ----
    if PARTIE == 'tp':
        e.partie('tp6', 1); supa.panne = True
        p.fill('[data-champ=q1]', 'Écrit pendant la panne'); p.wait_for_function("document.getElementById('voyant').dataset.etat === 'echec'")
        supa.panne = False; p.wait_for_function("document.getElementById('voyant').dataset.etat === 'ok'", timeout=30000)
        verifie('panne de réseau : le travail part au retour', base.un("select valeur->'etat'->'champs'->>'q1' from public.progression where cle = 'pc-tp6'") == 'Écrit pendant la panne')
        supa.coupures = ['arrivé, réponse perdue', 'jamais arrivé']
        p.fill('[data-champ=q1]', 'Écrit sur un réseau capricieux'); p.wait_for_function("document.getElementById('voyant').dataset.etat === 'echec'")
        p.wait_for_function("document.getElementById('voyant').dataset.etat === 'ok' || document.querySelector('.bandeau[role=alert]')", timeout=30000)
        verifie('réponse du serveur perdue : pas de faux conflit, le travail part', supa.coupures == [] and base.un("select valeur->'etat'->'champs'->>'q1' from public.progression where cle = 'pc-tp6'") == 'Écrit sur un réseau capricieux')
        p2 = page(c1, 'outils/point-par-point/#tp6-1')
        p2.wait_for_function("document.querySelector('.porte button.fort, .nav:not([hidden])')")
        if p2.locator('.porte').count():
            p2.click('.porte button.fort')
        p2.wait_for_selector('[data-champ=q1]')
        p2.fill('[data-champ=q1]', 'Écrit à la maison'); p2.wait_for_function("document.getElementById('voyant').dataset.etat === 'ok'")
        p.fill('[data-champ=q2a]', 'Écrit au lycée'); p.wait_for_selector('.bandeau[role=alert]')
        verifie('deux appareils : le plus ancien s\'arrête, rien n\'est écrasé', base.un("select valeur->'etat'->'champs'->>'q1' from public.progression where cle = 'pc-tp6'") == 'Écrit à la maison')
        p2.close()

    # ---- 8. téléphone et ordinateur : pas de débordement ----
    if PARTIE == 'entree':
        etat = c1.storage_state()
        for l, h, nom in ((390, 844, 'telephone'), (1100, 1180, 'grande tablette'), (1366, 900, 'ordinateur')):
            c = contexte(l, h, storage_state=etat); q = page(c, 'outils/point-par-point/'); q.wait_for_selector('.porte button.fort'); q.click('.porte button.fort'); q.wait_for_selector('.nav:not([hidden])')
            mauvais, ecrases = [], []
            for tp, n in (('python', 1), ('tp6', 4), ('tp7', 7)):
                q.click(f'.nav [data-page={tp}]')
                for i in range(1, n + 1):
                    if tp != 'python':
                        q.click(f'[data-partie={tp}] .parties li:nth-child({i}) button')
                    q.wait_for_timeout(150)
                    if deborde(q) > 0:
                        mauvais.append(f'{tp}-{i} : {deborde(q)} px')
                    ecrases += q.evaluate("[...document.querySelectorAll('canvas')].filter(c => c.offsetParent).map(c => (c.clientWidth / c.clientHeight) / (c.width / c.height)).filter(x => Math.abs(x - 1) > 0.01)")
                    if (nom == 'telephone' and (tp, i) in (('tp6', 1), ('tp6', 2), ('tp6', 3), ('tp7', 1), ('tp7', 3))) or (nom == 'ordinateur' and (tp, i) in (('tp6', 3), ('tp7', 3), ('python', 1))):
                        capture(q, f'30-{nom}-{tp}-{i}')
            verifie(f'{nom} : aucun débordement', not mauvais, ' · '.join(mauvais))
            verifie(f'{nom} : aucun dessin écrasé', not ecrases, str(ecrases))
            petits = q.evaluate("[...document.querySelectorAll('button')].filter(b => b.offsetParent && !b.closest('[class^=acc-]') && b.getBoundingClientRect().height < 40).map(b => b.textContent).slice(0, 8)")
            verifie(f'{nom} : boutons d\'au moins 40 px', petits == [], str(petits))
            c.close()

        # « Pour t'entraîner d'abord » : la leçon demandée arrive en haut de l'écran
        c = contexte(820, 1180, storage_state=etat); q = page(c, 'outils/point-par-point/#tp7-6'); q.wait_for_selector('.porte button.fort'); q.click('.porte button.fort'); q.wait_for_selector('.nav:not([hidden])')
        q.click('[data-partie=tp7] .chemin [data-vers=q10]'); q.click('.vers-lecon button:visible >> nth=1'); q.wait_for_selector('[data-lecon=l11] .cm-content'); q.wait_for_timeout(400)
        h = q.evaluate("document.querySelector('[data-lecon=l11]').getBoundingClientRect().top"); verifie('leçon ouverte depuis un TP : bien placée', 0 <= h <= 160, str(h)); c.close()

    # ---- 9. le professeur ----
    if PARTIE == 'tp':
        c3 = contexte(1180, 900); t = page(c3, 'prof/point-par-point.html'); t.wait_for_selector('#mail')
        t.fill('#mail', 'prof@banc.fr'); t.fill('#mdp', 'x'); t.click('text=Se connecter'); t.wait_for_selector('#classe-table')
        verifie('correction : sans la clé, l\'identifiant seul', 'quartz-12' in t.inner_text('#classe-table') and 'Dûpont' not in t.inner_text('body'))
        t.set_input_files('#fic-cle', {'name': 'cle.json', 'mimeType': 'application/json', 'buffer': prive}); t.wait_for_selector('text=Dûpont-Essai Zoé')
        verifie('correction : avec la clé, le nom se lit', True)
        verifie('ni la clé ni le nom ne restent dans le navigateur', 'Dûpont' not in t.evaluate('JSON.stringify({...localStorage}) + JSON.stringify({...sessionStorage})') and '"d"' not in t.evaluate('JSON.stringify({...localStorage})'))
        verifie('classe : l\'entraînement Python se voit', 'leçon' in t.inner_text('#classe-table') and 'pas entraîné' in t.inner_text('#classe-table'), t.inner_text('#classe-table'))
        verifie('classe : une leçon ouverte sans rien faire n\'est pas commencée', '11 commenc' not in t.inner_text('#classe-table'), t.inner_text('#classe-table'))
        capture(t, '40-prof-classe')
        t.check('#evalue'); t.click('.reglages-tp button'); t.wait_for_selector('text=Enregistré.')
        # tous envoient, le professeur choisit les copies qu'il note
        verifie('au départ : personne de coché, toute la classe montrée', t.locator('.a-noter input:checked').count() == 0 and t.locator('#classe-table tbody tr').count() == 2)
        t.check('[aria-label="Noter la copie de Dûpont-Essai Zoé"]'); t.wait_for_selector('text=Choix enregistré.')
        verifie('choix enregistré, « évalué » gardé', base.sous(pb.PROF, 'select evalue, cardinality(a_noter) from public.tp_reglages') == [(True, 1)])
        t.click('text=Copies à noter (1)')
        verifie('filtre : seules les copies à noter', t.locator('#classe-table tbody tr').count() == 1 and 'Zoé' in t.inner_text('#classe-table'))
        capture(t, '43-prof-a-noter')
        t.click('text=TP7 ·'); t.wait_for_function("document.querySelectorAll('.a-noter input').length === 2")
        verifie('le choix vaut pour un TP, pas pour l\'autre', t.locator('.a-noter input:checked').count() == 0)
        t.click('text=TP6 ·'); t.wait_for_selector('.a-noter input:checked')
        t.click('text=Dûpont-Essai Zoé'); t.wait_for_selector('.elem')
        t.wait_for_function("[...document.querySelectorAll('.elem img')].every(i => i.complete && i.naturalWidth)")
        verifie('une copie : cochée « à noter »', t.is_checked('#a-noter'))
        verifie('copie : réponses, attendu, captures', 'Réponse q1' in t.inner_text('main') and 'ATTENDU-DU-BANC' in t.inner_text('main') and t.locator('.elem img').count() == 2)
        t.click('.entrainement summary'); verifie('copie : l\'entraînement, leçon par leçon', '4 sur 4' in t.inner_text('.entrainement') and 'Faire une liste' in t.inner_text('.entrainement'), t.inner_text('.entrainement'))
        verifie('captures conformes à l\'envoi', 'enregistrée de nouveau' not in t.inner_text('main'))
        verifie('côté professeur : jamais « photo »', 'photo' not in t.inner_text('body').lower())
        capture(t, '41-prof-copie')
        for x in t.locator('.pts button:has-text("Tout")').all():
            x.click()
        verifie('total : 10 sur 10', t.inner_text('.total b') == '10 sur 10', t.inner_text('.total'))
        t.fill('.elem input >> nth=0', '0.25'); t.locator('.elem input >> nth=0').blur()
        t.fill('#mot', 'Bon travail.'); t.click('.total button.fort'); t.wait_for_selector('text=pas encore visible')
        verifie('note enregistrée : 9,75', float(base.un('select note from public.tp_corrections')) == 9.75)
        t.click('text=Rendre à l\'élève'); t.wait_for_selector('text=visible par l\'élève')
        t.click('text=← La classe'); t.wait_for_selector('#classe-table')
        with t.expect_download() as dl:
            t.click('text=Exporter les notes')
        csv = Path(dl.value.path()).read_text(encoding='utf-8-sig')
        verifie('export des notes', '"Dûpont-Essai";"Zoé";"quartz-12";9,75;10;oui' in csv, csv)
        p.reload(); p.wait_for_selector('.nav:not([hidden])'); p.click('.nav [data-page=tp6]')
        verifie('l\'élève lit sa note et le mot', '9,75 sur 10' in p.inner_text('[data-partie=tp6]') and 'Bon travail.' in p.inner_text('[data-partie=tp6]'))
        verifie('l\'élève ne voit jamais les réponses attendues', 'ATTENDU-DU-BANC' not in p.content())
        e.partie('tp6', 4); verifie('TP corrigé : plus d\'envoi', p.locator('[data-partie=tp6] .envoyer').count() == 0)
        # le professeur connecté ouvre la page des élèves : aperçu
        t.goto(SITE + 'outils/point-par-point/'); t.wait_for_selector('.nav:not([hidden])')
        n = base.un('select count(*) from public.progression')
        t.click('.nav [data-page=tp6]'); t.fill('[data-champ=q1]', 'aperçu'); t.wait_for_timeout(2500)
        verifie('professeur : aperçu complet, rien ne s\'enregistre', 'Aperçu du professeur' in t.inner_text('main') and base.un('select count(*) from public.progression') == n)
        capture(t, '42-prof-apercu')

    verifie('aucune requête vers un tiers', supa.externes == [], str(supa.externes[:5]))
    verifie('aucune erreur dans la console', erreurs == [], str(erreurs[:6]))


if __name__ == '__main__':
    main() if PARTIE else toutes()
