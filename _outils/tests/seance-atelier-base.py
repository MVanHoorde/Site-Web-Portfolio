"""Banc d'essai de 063, 064 et 065 (la séance, son atelier, le tri des mots) sur un Postgres LOCAL et jetable.

    python -X utf8 _outils/tests/seance-atelier-base.py
    python -X utf8 _outils/tests/seance-atelier-base.py --simultane   # + 80 tablettes à la fois

Crée un cluster temporaire, pose les doublures de Supabase, joue 063, 064 et 065
DEUX fois chacun (ils doivent être rejouables), puis _outils/tests/seance-atelier.test.sql.
Avec --simultane : 80 connexions demandent en même temps, au coût maximal, puis 20
depuis la même tablette ; ni le budget ni la part de tokens ne doivent être dépassés.
L'étape courante compte aussi : hors de « atelier », tout est refusé. Rien ne touche la base de production.

Prérequis : PostgreSQL (scoop install postgresql).
"""
import importlib.util
import os
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ICI = Path(__file__).resolve()
SCHEMA = ICI.parents[2] / 'bdd' / 'schema'
F063, F064 = SCHEMA / '063-seance-formation.sql', SCHEMA / '064-seance-atelier.sql'
F065 = SCHEMA / '065-seance-atelier-tokens-tri.sql'
ESSAIS = ICI.with_name('seance-atelier.test.sql')

# Les doublures de Supabase et la recherche des binaires : celles du banc des quiz.
_spec = importlib.util.spec_from_file_location('quiz_base', ICI.with_name('quiz-base.py'))
_quiz = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_quiz)
binaire, port_libre = _quiz.binaire, _quiz.port_libre
DOUBLURES = _quiz.DOUBLURES + 'create role service_role nologin bypassrls;\ngrant usage on schema public to service_role;\n'

PREPA_SIMULTANE = """
delete from public.seance_atelier_demandes;
update public.seance_salles set ouverte_jusqu_a = now() + interval '1 hour', etape = 'atelier',
  etat = jsonb_build_object('atelier', jsonb_build_object('ouvert', true, 'debut', 0, 'budget', 1, 'essais', 3))
 where code = 'ESSAI';
insert into public.seance_participants (salle, participant)
  select 'ESSAI', ('00000000-0000-0000-0001-' || lpad(n::text, 12, '0'))::uuid from generate_series(1, 80) n
  on conflict do nothing;
"""


def main():
    dossier = Path(tempfile.mkdtemp(prefix='seance-pg-'))
    donnees, port = dossier / 'data', port_libre()
    env = dict(os.environ, PGPASSWORD='', PGCLIENTENCODING='UTF8', PGOPTIONS='-c lc_messages=C')
    subprocess.run([binaire('initdb'), '-D', str(donnees), '-U', 'postgres', '-A', 'trust',
                    '-E', 'UTF8', '--locale=C'], check=True, capture_output=True)
    subprocess.run([binaire('pg_ctl'), '-D', str(donnees), '-o', f'-p {port} -c listen_addresses=127.0.0.1 -c max_connections=120',
                    '-l', str(dossier / 'log.txt'), '-w', 'start'], check=True,
                   stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    def psql(*args, **kw):
        return subprocess.run([binaire('psql'), '-h', '127.0.0.1', '-p', str(port), '-U', 'postgres',
                               '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-X', '-q', *args],
                              env=env, text=True, encoding='utf-8', errors='replace', capture_output=True, **kw)

    def jouer(nom, *args, montrer=False):
        r = psql(*args)
        sortie = (r.stdout + r.stderr).strip()
        if r.returncode != 0 or 'ÉCHEC' in sortie:
            print(f'✗ {nom}\n{sortie}')
            sys.exit(1)
        print(f'✓ {nom}' + (f'\n{sortie}' if montrer else ''))
        return sortie

    try:
        jouer('doublures Supabase', '-c', DOUBLURES)
        jouer('063, premier passage', '-f', str(F063))
        jouer('063, rejoué', '-f', str(F063), montrer=True)
        jouer('064, premier passage', '-f', str(F064))
        jouer('064, rejoué', '-f', str(F064), montrer=True)
        jouer('065, premier passage', '-f', str(F065))
        jouer('065, rejoué', '-f', str(F065), montrer=True)
        jouer('essais', '-f', str(ESSAIS), montrer=True)

        if '--simultane' in sys.argv:
            jouer('salle pour 80 tablettes, budget 1 $', '-c', PREPA_SIMULTANE)
            probable, reel = 80000, 30000   # Opus, un quiz : au plus, et d'ordinaire (millionièmes)

            def demander(n):
                return psql('-At', '-c', "select public.seance_atelier_reserver('ESSAI', "
                            f"'00000000-0000-0000-0001-{n:012d}', 'quiz', 'opus', {probable});").stdout.strip()
            with ThreadPoolExecutor(80) as ex:
                rendus = list(ex.map(demander, range(1, 81)))
            pris = sum('"id"' in x for x in rendus)
            attente = sum('FILE' in x for x in rendus)
            total = psql('-At', '-c', 'select sum(cout) from public.seance_atelier_demandes').stdout.strip()
            print(f'· 80 à la fois : {pris} acceptées, {attente} mises en attente, {total} millionièmes réservés')
            if (pris, attente, total) != (12, 68, '960000'):
                print('✗ ÉCHEC : attendu 12 acceptées, 68 en attente, 960000')
                sys.exit(1)
            # les réponses arrivent, la différence est rendue, la salle réessaie : jusqu'au bout du budget
            tours = [pris]
            while True:
                psql('-c', f"select public.seance_atelier_solder(id, 'fini', {reel}) from public.seance_atelier_demandes where etat = 'cours';")
                with ThreadPoolExecutor(80) as ex:
                    rendus = list(ex.map(demander, range(1, 81)))
                n = sum('"id"' in x for x in rendus)
                engage = int(psql('-At', '-c', 'select sum(cout) from public.seance_atelier_demandes').stdout.strip())
                if engage > 1000000:
                    print(f'✗ ÉCHEC : {engage} millionièmes engagés sur 1000000')
                    sys.exit(1)
                if not n:
                    break
                tours.append(n)
            vide, essais = sum('BUDGET' in x for x in rendus), sum('ESSAIS' in x for x in rendus)
            print(f'· tours suivants : {tours[1:]}, puis {vide} refus « budget vide » et {essais} « plus d’essai » ; {engage} millionièmes dépensés')
            if vide + essais != 80 or 1000000 - engage >= probable:
                print('✗ ÉCHEC : le budget devait se vider, à une réservation près')
                sys.exit(1)
            print('✓ le budget tient sous 80 demandes simultanées, et les réservations ne l’assèchent pas')

            # une seule tablette, 20 demandes à la fois, déjà 20 000 tokens pris sur 25 000
            jouer('une tablette presque au bout de sa part', '-c', PREPA_SIMULTANE + """
              insert into public.seance_atelier_demandes (salle, participant, tache, modele, etat, cout, jetons_lus, jetons_ecrits)
              values ('ESSAI', '00000000-0000-0000-0001-000000000001', 'quiz', 'opus', 'fini', 10, 12000, 8000);""")

            def insister(_):
                return psql('-At', '-c', "select public.seance_atelier_reserver('ESSAI', "
                            "'00000000-0000-0000-0001-000000000001', 'quiz', 'opus', 10, 3000);").stdout.strip()
            with ThreadPoolExecutor(20) as ex:
                rendus = list(ex.map(insister, range(20)))
            pris = sum('"id"' in x for x in rendus)
            print(f'· 20 à la fois depuis une tablette : {pris} acceptée, {20 - pris} refusées')
            if pris != 1:
                print('✗ ÉCHEC : attendu une seule acceptée')
                sys.exit(1)
            print('✓ la part de tokens tient sous 20 demandes simultanées')
    finally:
        subprocess.run([binaire('pg_ctl'), '-D', str(donnees), '-m', 'immediate', 'stop'],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        shutil.rmtree(dossier, ignore_errors=True)


if __name__ == '__main__':
    main()
