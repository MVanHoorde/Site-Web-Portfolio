"""Essayer « Point par point » sur ce PC SANS connexion, des deux côtés.

    python _outils/point-par-point/essai-local.py [port] [--sans-navigateur]

Tout est faux sauf la page : base jetable (celle du banc, ppp-base.py),
élèves inventés, clé d'essai. Rien ne va vers Supabase : les adresses du
projet sont remplacées à la volée, dans ce serveur seulement — la page
publiée garde sa connexion obligatoire. Tout s'efface à la fermeture.

Les copies d'exemple et les réponses attendues sont hors Git, parce que
le dépôt est public : _a-deposer/point-par-point/essai.json. Sans ce
fichier, la classe s'ouvre vide.
Il faut PostgreSQL et Playwright, comme pour les bancs de _outils/tests.
"""
import http.server
import importlib.util
import json
import subprocess
import sys
import tempfile
import threading
import uuid
import webbrowser
from pathlib import Path
from types import SimpleNamespace
from urllib.parse import urlparse

import psycopg
from playwright.sync_api import sync_playwright

ICI = Path(__file__).resolve().parent
RACINE = ICI.parents[1]


def module(nom, chemin):
    s = importlib.util.spec_from_file_location(nom, chemin)
    m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
    return m


ARGS, sys.argv = sys.argv[1:], sys.argv[:1]          # le banc lit sys.argv à l'import
banc = module('ppp_page', RACINE / '_outils' / 'tests' / 'ppp-page.py')
apercu = module('apercu_local', ICI / 'apercu-local.py')
PORT = next((int(a) for a in ARGS if a.isdigit()), 8792)
SITE = f'http://localhost:{PORT}/Site-Web-Portfolio/'
BASE = '/base-essai'
DONNEES = RACINE / '_a-deposer' / 'point-par-point' / 'essai.json'
TEMOIN = Path(tempfile.gettempdir()) / 'ppp-essai-base.txt'
D = json.loads(DONNEES.read_text(encoding='utf-8')) if DONNEES.exists() else {'attendus': {}, 'eleve': {'compte': 'quartz-12', 'prenom': 'Alex', 'nom': 'ESSAI'}, 'copies': []}

BANDE = '<p style="margin:0;padding:6px 16px;background:#3b2a00;color:#ffe9a8;font:600 14px/1.4 system-ui;text-align:center">Essai sur ce PC : élèves inventés, rien ne part en ligne, tout s\'efface à la fermeture. %s</p><style>body .acc-badge{top:50px}</style>'
OUVRIR_CLE = """<script>
new MutationObserver(function (l, o) {
  var f = document.getElementById('fic-cle'); if (!f) return;
  o.disconnect();
  fetch('/base-essai/cle').then(function (r) { return r.text(); }).then(function (t) {
    var d = new DataTransfer(); d.items.add(new File([t], 'cle-d-essai.json', { type: 'application/json' }));
    f.files = d.files; f.dispatchEvent(new Event('change'));
  });
}).observe(document.documentElement, { childList: true, subtree: true });
</script>"""


def cle_essai():
    js = """const c = globalThis.crypto.subtle, k = await c.generateKey({name:'RSA-OAEP',modulusLength:3072,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['encrypt','decrypt']);
const pub = await c.exportKey('jwk', k.publicKey); pub.key_ops = ['encrypt']; console.log(JSON.stringify([pub, await c.exportKey('jwk', k.privateKey)]));"""
    return json.loads(subprocess.run(['node', '--input-type=module', '-e', js], capture_output=True, text=True, check=True).stdout)


class Site(apercu.Site):
    supa, cle = None, None

    def rendre(self, code, corps, genre):
        self.send_response(code)
        self.send_header('Content-Type', genre); self.send_header('Content-Length', str(len(corps)))
        self.end_headers(); self.wfile.write(corps)

    def session(self, compte):
        j = self.supa.jeton(banc.COMPTES[compte]); j['expires_at'] = j['expires_at'] * 1000 - 60000
        return json.dumps(j)

    def base(self):
        brut = self.rfile.read(int(self.headers.get('Content-Length') or 0))
        if self.path == BASE + '/cle':
            return self.rendre(200, json.dumps({'empreinte': 'cle-d-essai', 'cle_privee': self.cle[1], 'attendus': D['attendus']}).encode(), 'application/json')
        url = self.path[len(BASE):]
        try:
            corps = json.loads(brut) if brut else None
        except ValueError:
            corps = None                                   # une image
        r = SimpleNamespace(url=url, method=self.command, headers={k.lower(): v for k, v in self.headers.items()}, post_data_json=corps, post_data_buffer=brut)
        try:
            code, rep, genre = self.supa.repondre(r, urlparse(url))
        except psycopg.Error as e:
            code, rep, genre = 400, {'message': e.diag.message_primary or str(e), 'hint': e.diag.message_hint}, None
        self.rendre(code, rep if genre else b'' if rep is None else json.dumps(rep, default=str).encode(), genre or 'application/json')

    def do_GET(self):
        if self.path.startswith(BASE + '/'):
            return self.base()
        p = urlparse(self.path).path
        if p.endswith('/point-par-point/cle-publique.js'):
            return self.rendre(200, ('window.PPP_CLE = ' + json.dumps({'empreinte': 'cle-d-essai', 'jwk': self.cle[0]}) + ';').encode(), 'text/javascript')
        f = Path(self.translate_path(self.path))
        if f.suffix == '.js' and f.is_file() and p.startswith('/Site-Web-Portfolio/'):
            return self.rendre(200, f.read_text(encoding='utf-8').replace(banc.SUPA, f'http://localhost:{PORT}{BASE}').encode(), 'text/javascript')
        prof, eleve = p.endswith('/prof/point-par-point.html'), p.endswith(('/outils/point-par-point/', '/outils/point-par-point/index.html'))
        if not (prof or eleve):
            return super().do_GET()
        c = D['eleve']['compte']
        s = f"localStorage.setItem('snt.prof', JSON.stringify(Object.assign({self.session('prof@banc.fr')}, {{ ouverte: Date.now(), noms: {{}} }})));"
        if eleve:
            s += f"if (!localStorage.getItem('snt.session')) localStorage.setItem('snt.session', JSON.stringify({self.session(c + '@snt.local')}));"
            s += f"if (!sessionStorage.getItem('ppp.moi')) sessionStorage.setItem('ppp.moi', {json.dumps(c)});"
        lien = '<a style="color:inherit" href="%s" target="_blank">%s</a>' % (('/Site-Web-Portfolio/outils/point-par-point/#tp6-1', 'Voir le côté élève') if prof else ('/Site-Web-Portfolio/prof/point-par-point.html', 'Voir le côté professeur'))
        h = f.read_text(encoding='utf-8').replace('</head>', '<script>' + s + '</script>' + (OUVRIR_CLE if prof else '') + '</head>', 1)
        a, b = h.split('<header', 1)
        self.rendre(200, (a + BANDE % lien + '<header' + b).encode(), 'text/html; charset=utf-8')

    def do_POST(self):
        return self.base() if self.path.startswith(BASE + '/') else self.send_error(405)

    do_PATCH = do_POST


# ---------- les copies d'exemple, remplies par la vraie page ----------
def remplir(nav, c):
    ctx = nav.new_context(viewport={'width': 1100, 'height': 1180}, reduced_motion='reduce'); ctx.set_default_timeout(20000)
    ctx.add_init_script("if (!sessionStorage.getItem('ppp.moi')) { localStorage.setItem('snt.session', %s); sessionStorage.setItem('ppp.moi', %s); }"
                        % (json.dumps(Site.session(Site, c['compte'] + '@snt.local')), json.dumps(c['compte'])))
    p = ctx.new_page(); p.on('dialog', lambda d: d.accept()); p.goto(SITE + 'outils/point-par-point/')
    p.wait_for_selector('.nav:not([hidden])'); e = banc.Eleve(p)
    e.partie('tp6', 1); e.fiche(c['prenom'], c['nom'])
    if c.get('python'):
        p.click('.nav [data-page=python]')
        for lecon, n in c['python'].items():
            e.minis(lecon, n)
    a = c.get('tp6')
    if a:
        e.champs('tp6', a['champs'])
        if a['flou'] is not None:
            e.partie('tp6', 2); e.echelle(); e.pointer(a['flou']); e.capture('tp6')
        if a['py']:
            e.programme('tp6', a['py']); p.click('[data-partie=tp6] .chemin [data-vers=cap2]'); e.capture('tp6')
        if not c.get('brouillon'):
            e.envoyer('tp6')
    a = c.get('tp7')
    if a:
        e.partie('tp7', 1); e.regler(*a['regle']); e.tirer(); e.capture('tp7'); s = e.points()
        e.champs('tp7', a['champs']); e.partie('tp7', 3)
        for i, j in ((3, 4), (6, 7)):
            e.vitesse(s, i, j, faux=a['vecteurs'] != 'bons')
        p.click(e.ici('tp7') + 'button:has-text("prêtes")'); e.capture('tp7')
        e.partie('tp7', 4); p.check(f"[data-champ=q6c] input[value={a['q6c']}]")
        e.partie('tp7', 5); e.fleche('p', s[10], *a['force']); p.click(e.ici('tp7') + 'button:has-text("prête")'); e.capture('tp7')
        if a['py']:
            e.programme('tp7', p.evaluate('PPP_CHECKS.tp7.depart').replace(banc.TROUS7, a['py']))
        e.envoyer('tp7')
    p.evaluate('PPP.toutEnregistrer()'); ctx.close()


def preparer(c):
    """Un navigateur par élève : les copies se remplissent en même temps."""
    try:
        with sync_playwright() as pw:
            nav = pw.chromium.launch(); remplir(nav, c); nav.close()
        print('  prêt :', c['prenom'], c['nom'], flush=True)
    except Exception as e:                     # une copie ratée n'empêche pas l'essai
        print('  incomplet :', c['prenom'], c['nom'], '—', str(e)[:400], flush=True)


def main():
    if TEMOIN.exists():            # une fenêtre fermée d'un coup laisse sa base tourner
        vieux = Path(TEMOIN.read_text(encoding='utf-8'))
        if vieux.name.startswith('ppp-pg-') and (vieux / 'data').exists():
            subprocess.run([banc.pb.binaire('pg_ctl'), '-D', str(vieux / 'data'), '-m', 'immediate', 'stop'], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            banc.pb.shutil.rmtree(vieux, ignore_errors=True)
    serveur = banc.Serveur(('127.0.0.1', PORT), Site)      # port déjà pris : on s'arrête avant de créer la base
    threading.Thread(target=serveur.serve_forever, daemon=True).start()
    base = banc.pb.Base(); TEMOIN.write_text(str(base.dossier), encoding='utf-8')
    try:
        for pseudo in [x['compte'] for x in D['copies']] + [D.get('non_commence')]:
            if not pseudo or pseudo + '@snt.local' in banc.COMPTES:
                continue
            u = str(uuid.uuid4()); banc.COMPTES[pseudo + '@snt.local'] = u
            base.c.execute('insert into auth.users values (%s)', (u,))
            base.c.execute("with e as (insert into public.eleves (auth_id, pseudo, classe_id) select %s, %s, id from public.classes where code = 'PC201' returning id, classe_id) insert into public.eleves_classes (eleve_id, classe_id) select * from e", (u, pseudo))
        Site.supa, Site.cle = banc.Supa(base), cle_essai()
        print('Préparation des copies d\'exemple (moins d\'une minute)…', flush=True)
        fils = [threading.Thread(target=preparer, args=(c,)) for c in D['copies']]           # l'élève à essayer part d'une page blanche
        for f in fils:
            f.start()
        for f in fils:
            f.join()
        adresses = (SITE + 'prof/point-par-point.html', SITE + 'outils/point-par-point/#tp6-1')
        print('Côté professeur :', adresses[0], '\nCôté élève      :', adresses[1], '\nFermer cette fenêtre pour tout arrêter et tout effacer.', flush=True)
        if '--sans-navigateur' not in ARGS:
            for a in adresses:
                webbrowser.open(a)
        threading.Event().wait()
    except KeyboardInterrupt:
        pass
    finally:
        serveur.shutdown(); base.fermer(); TEMOIN.unlink(missing_ok=True)


if __name__ == '__main__':
    main()
