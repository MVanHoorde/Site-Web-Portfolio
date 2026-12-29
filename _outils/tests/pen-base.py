"""Banc d'essai du 057 (projet expérimental et numérique, ES 1re : groupes)
sur un Postgres LOCAL et jetable.

    python _outils/tests/pen-base.py

Même principe que frise-ia-base.py : initdb temporaire, doublures de ce que
Supabase et les fichiers 001-046 fournissent (classes, eleves,
eleves_classes, enseignants_classes, eleve_courant,
verrouiller_observateurs…), une classe ES1R02 (que le 057 garnit de ses
9 groupes), 057 rejoué DEUX fois, puis _outils/tests/pen-base.test.sql.
Rien ne touche la base de production.
"""
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
SCHEMA = RACINE / 'bdd' / 'schema' / '057-pen-groupes.sql'
ESSAIS = Path(__file__).with_name('pen-base.test.sql')
SCHEMA_058 = RACINE / 'bdd' / 'schema' / '058-pen-referent-propositions.sql'
ESSAIS_058 = Path(__file__).with_name('pen-058.test.sql')
SCHEMA_071 = RACINE / 'bdd' / 'schema' / '071-pen-retours-fiche.sql'
ESSAIS_071 = Path(__file__).with_name('pen-071.test.sql')

DOUBLURES = r"""
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claims', true)::json->>'sub', '')::uuid
$$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
grant usage on schema public to anon, authenticated;
create table public.classes (id uuid primary key default gen_random_uuid(), code text unique,
  libelle text, espace text);
create table public.eleves (id uuid primary key default gen_random_uuid(),
  auth_id uuid unique references auth.users(id) on delete cascade, pseudo text,
  classe_id uuid references public.classes(id));
create table public.eleves_classes (eleve_id uuid references public.eleves(id) on delete cascade,
  classe_id uuid references public.classes(id), primary key (eleve_id, classe_id));
create table public.enseignants_classes (auth_id uuid, classe_id uuid references public.classes(id));
create function public.eleve_courant() returns uuid language sql stable security definer set search_path = '' as $$
  select e.id from public.eleves e where e.auth_id = (select auth.uid()) $$;
grant execute on function public.eleve_courant() to authenticated;
create function public.verrouiller_observateurs() returns integer language sql as 'select 0';

-- Les classes et les comptes du banc
insert into public.classes (code, libelle, espace) values
  ('ES1R02', '1re 2', 'es1'), ('ES1R05', '1re 5', 'es1'), ('SNT26A', '2nde A', 'snt');
insert into auth.users (id) select ('00000000-0000-0000-0000-0000000000e' || n)::uuid from generate_series(1, 7) n;
insert into auth.users (id) values ('00000000-0000-0000-0000-0000000000f1'), ('00000000-0000-0000-0000-0000000000f2');
insert into public.eleves (auth_id, pseudo, classe_id)
select ('00000000-0000-0000-0000-0000000000e' || n)::uuid, p, c.id
from (values (1, 'Quartz', 'ES1R02'), (2, 'Halite', 'ES1R02'), (3, 'Pyrite', 'ES1R02'),
             (4, 'Galene', 'ES1R02'), (5, 'Opale', 'ES1R02'), (6, 'Jaspe', 'ES1R05'),
             (7, 'Onyx', 'SNT26A')) v(n, p, code)
join public.classes c on c.code = v.code;
insert into public.eleves_classes (eleve_id, classe_id) select id, classe_id from public.eleves;
insert into public.enseignants_classes (auth_id, classe_id)
select '00000000-0000-0000-0000-0000000000f1'::uuid, id from public.classes where code = 'ES1R02'
union all
select '00000000-0000-0000-0000-0000000000f2'::uuid, id from public.classes where code = 'ES1R05';
"""


def binaire(nom):
    trouve = shutil.which(nom)
    if trouve:
        return trouve
    p = Path.home() / 'scoop' / 'apps' / 'postgresql' / 'current' / 'bin' / (nom + '.exe')
    if p.exists():
        return str(p)
    sys.exit(f'{nom} introuvable : installer PostgreSQL (scoop install postgresql).')


def port_libre():
    import socket
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        return s.getsockname()[1]


def main():
    dossier = Path(tempfile.mkdtemp(prefix='pen-pg-'))
    donnees, port = dossier / 'data', port_libre()
    env = dict(os.environ, PGPASSWORD='', PGCLIENTENCODING='UTF8', PGOPTIONS='-c lc_messages=C')
    subprocess.run([binaire('initdb'), '-D', str(donnees), '-U', 'postgres', '-A', 'trust',
                    '-E', 'UTF8', '--locale=C'], check=True, capture_output=True)
    subprocess.run([binaire('pg_ctl'), '-D', str(donnees), '-o', f'-p {port} -c listen_addresses=127.0.0.1',
                    '-l', str(dossier / 'log.txt'), '-w', 'start'], check=True,
                   # le serveur hérite des sorties de pg_ctl : un tuyau capturé
                   # ne se fermerait jamais
                   stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        def psql(*args):
            return subprocess.run([binaire('psql'), '-h', '127.0.0.1', '-p', str(port), '-U', 'postgres',
                                   '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-X', '-q', *args],
                                  env=env, text=True, encoding='utf-8', errors='replace', capture_output=True)

        etapes = [('doublures', ['-c', DOUBLURES]),
                  ('057, premier passage', ['-f', str(SCHEMA)]),
                  ('057, rejoué', ['-f', str(SCHEMA)]),
                  ('essais', ['-f', str(ESSAIS)]),
                  ('058, premier passage', ['-f', str(SCHEMA_058)]),
                  ('058, rejoué', ['-f', str(SCHEMA_058)]),
                  ('essais 058', ['-f', str(ESSAIS_058)]),
                  ('071, premier passage', ['-f', str(SCHEMA_071)]),
                  ('071, rejoué', ['-f', str(SCHEMA_071)]),
                  ('essais 071', ['-f', str(ESSAIS_071)])]
        for nom, args in etapes:
            r = psql(*args)
            sortie = (r.stdout + r.stderr).strip()
            if r.returncode != 0 or 'ÉCHEC' in sortie:
                print(f'✗ {nom}\n{sortie}')
                sys.exit(1)
            print(f'✓ {nom}' + (f'\n{sortie}' if nom != 'doublures' else ''))
    finally:
        subprocess.run([binaire('pg_ctl'), '-D', str(donnees), '-m', 'immediate', 'stop'],
                       stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        shutil.rmtree(dossier, ignore_errors=True)


if __name__ == '__main__':
    main()
