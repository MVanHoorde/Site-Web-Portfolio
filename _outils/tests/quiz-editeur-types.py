"""L'éditeur ne perd rien des questions du 073 : il ouvre un quiz venu d'un fichier,
change un énoncé, enregistre ; seul cet énoncé doit avoir changé en base.

    QUIZ_PYLIB=<dossier psycopg> python -X utf8 _outils/tests/quiz-editeur-types.py <quiz.json> ...
"""
import functools
import http.server
import importlib.util
import json
import sys
import threading
from pathlib import Path

ICI = Path(__file__).parent
FICHIERS = sys.argv[1:]          # lus avant l'import : les autres bancs touchent à sys.argv
_spec = importlib.util.spec_from_file_location('quiz_dossiers_parcours', ICI / 'quiz-dossiers-parcours.py')
qd = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(qd)
qp = qd.qp


def net(x):
    """Sans les champs vides, que l'éditeur retire exprès."""
    if isinstance(x, dict):
        return {k: net(v) for k, v in x.items() if v not in ('', None)}
    return [net(v) for v in x] if isinstance(x, list) else x


def main():
    base, relais, stats = qd.Base(), qp.Relais(), {}
    if not base.c.cursor().execute("select to_regprocedure('public.quiz_ordre_neutre(jsonb)') is not null or exists(select 1 from pg_proc where proname='quiz_ordre_neutre')").fetchone()[0]:
        base.c.cursor().execute((qd.RACINE / 'bdd/schema/073-quiz-types-nouveaux.sql').read_text(encoding='utf-8'))
    base.c.commit()

    class Muet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    port = qp.qb.port_libre()
    serveur = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Muet, directory=str(qd.RACINE)))
    threading.Thread(target=serveur.serve_forever, daemon=True).start()
    fautes = []
    try:
        with qp.sync_playwright() as p:
            nav = p.chromium.launch()
            cp = nav.new_context(viewport={'width': 1366, 'height': 900}, reduced_motion='reduce')
            qd.brancher(cp, base, relais, stats)
            pg = cp.new_page()
            pg.on('dialog', lambda d: d.accept())
            pg.on('pageerror', lambda e: fautes.append('erreur JS : ' + str(e)))
            for n, f in enumerate(FICHIERS):
                z = json.loads(Path(f).read_text(encoding='utf-8'))
                with base.verrou:
                    cur = base.c.cursor()
                    cur.execute("insert into public.quiz_quiz (slug, titre, questions, auteur, salle) values (%s, %s, %s, %s, %s) returning id::text",
                                (z['slug'], z['titre'], json.dumps(z['questions']), qd.PROF, z['salle']))
                    i = cur.fetchone()[0]
                    base.c.commit()
                pg.goto(f'http://127.0.0.1:{port}/outils/quiz/editer.html?quiz={i}')
                if not n:
                    pg.fill('#c-mail', 'prof@exemple.fr'); pg.fill('#c-mdp', 'x'); pg.click('#f-cnx button')
                pg.wait_for_selector('.ed-vig')
                for k in range(len(z['questions'])):          # chaque question s'ouvre
                    pg.locator('.ed-vig-ouvrir').nth(k).click()
                    pg.wait_for_selector('#f-enonce')
                pg.locator('.ed-vig-ouvrir').nth(0).click()
                pg.fill('#f-enonce', 'Énoncé retouché.')
                pg.click('#b-enregistrer')
                pg.wait_for_timeout(2500)
                with base.verrou:
                    cur = base.c.cursor(); cur.execute('select questions from public.quiz_quiz where id = %s', (i,)); r = cur.fetchone()[0]
                attendu = json.loads(json.dumps(z['questions'])); attendu[0]['enonce'] = 'Énoncé retouché.'
                for k, (a, b) in enumerate(zip(attendu, r)):
                    if not any(a.get('pourquoi') or []):       # une liste vide de sens disparaît, exprès
                        a.pop('pourquoi', None)
                    for c in sorted(set(a) | set(b)):
                        if net(a.get(c)) != net(b.get(c)):
                            fautes.append(f"{z['slug']} q{k + 1} « {c} » : {json.dumps(a.get(c), ensure_ascii=False)[:90]} → {json.dumps(b.get(c), ensure_ascii=False)[:90]}")
                print('·', z['slug'], len(r), 'questions')
            nav.close()
    finally:
        base.fermer() if hasattr(base, 'fermer') else None
    print('\n'.join(fautes[:25]) or "✓ l'éditeur ne perd rien")
    sys.exit(bool(fautes))


main()
