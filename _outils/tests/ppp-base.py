"""Banc du 070 (TP rendus en ligne, « Point par point ») sur un Postgres
LOCAL et jetable. Rien ne touche la base de production.

    python _outils/tests/ppp-base.py

Doublures minimales pour ce que Supabase et les fichiers 001-046
fournissent ; les fonctions de familles et de droits, elles, sont LUES
dans 008, 016, 018 : c'est la vraie logique. 070 est joué deux fois.
La classe Base sert aussi à ppp-page.py (le parcours au navigateur).
"""
import json
import os
import re
import shutil
import socket
import subprocess
import sys
import tempfile
import threading
from pathlib import Path

import psycopg

RACINE = Path(__file__).resolve().parents[2]
SCHEMA = RACINE / 'bdd' / 'schema'
E = '00000000-0000-0000-0000-0000000000'
ELEVE1, ELEVE2, ELEVE_SNT, ELEVE_AP = E + 'e1', E + 'e2', E + 'e3', E + 'e4'
PROF, COLLEGUE = E + 'f1', E + 'f2'
NOM = 'QUJD' * 128          # 512 caractères, comme un RSA 3072

DOUBLURES = r"""
create role anon nologin; create role authenticated nologin;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claims', true)::json->>'sub', '')::uuid $$;
grant usage on schema auth, public to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
create table public.classes (id uuid primary key default gen_random_uuid(), code text unique, libelle text, espace text, annee_scolaire text default '2026-2027');
create table public.eleves (id uuid primary key default gen_random_uuid(),
  auth_id uuid unique references auth.users(id) on delete cascade, pseudo text, classe_id uuid references public.classes(id));
create table public.eleves_classes (eleve_id uuid references public.eleves(id) on delete cascade,
  classe_id uuid references public.classes(id), rejoint_le timestamptz default now(), primary key (eleve_id, classe_id));
create table public.enseignants (auth_id uuid primary key, libelle text);
create table public.enseignants_classes (auth_id uuid, classe_id uuid references public.classes(id));
create table public.progression (id uuid primary key default gen_random_uuid(),
  eleve_id uuid not null references public.eleves(id) on delete cascade, domaine text not null, cle text not null,
  valeur jsonb not null default '{"v":1}', maj_le timestamptz not null default now(), unique (eleve_id, domaine, cle));
create function public.eleve_courant() returns uuid language sql stable security definer set search_path = '' as $$
  select e.id from public.eleves e where e.auth_id = (select auth.uid()) $$;
create function public.verrouiller_observateurs() returns integer language sql as 'select 0';
create function public.est_observateur() returns boolean language sql as 'select false';
create function public.ma_session() returns table (eleve_id uuid, pseudo text, classe_libelle text, annee_scolaire text)
  language sql stable security definer set search_path = '' as $$
  select e.id, e.pseudo, c.libelle, c.annee_scolaire from public.eleves e join public.classes c on c.id = e.classe_id
   where e.auth_id = (select auth.uid()) $$;
create function public.rejoindre_autre_classe(p_code text) returns text language plpgsql security definer set search_path = '' as $$
declare v public.classes; begin
  select * into v from public.classes where code = p_code;
  if v.id is null then raise exception 'CODE_CLASSE_INCONNU'; end if;
  insert into public.eleves_classes (eleve_id, classe_id) values (public.eleve_courant(), v.id) on conflict do nothing;
  return v.libelle; end $$;
"""
DONNEES = f"""
insert into public.classes (code, libelle, espace) values
  ('PC201', '2nde 1 — physique-chimie', 'pc2'), ('PCAP', 'AP physique-chimie', 'pc2'), ('SNT26A', '2nde A', 'snt');
insert into auth.users (id) values ('{ELEVE1}'), ('{ELEVE2}'), ('{ELEVE_SNT}'), ('{ELEVE_AP}'), ('{PROF}'), ('{COLLEGUE}');
insert into public.eleves (auth_id, pseudo, classe_id) select v.a::uuid, v.p, c.id
  from (values ('{ELEVE1}', 'quartz-12', 'SNT26A'), ('{ELEVE2}', 'opale-7', 'PC201'), ('{ELEVE_SNT}', 'jaspe-3', 'SNT26A'), ('{ELEVE_AP}', 'onyx-9', 'PCAP')) v(a, p, code)
  join public.classes c on c.code = v.code;
insert into public.eleves_classes (eleve_id, classe_id) select id, classe_id from public.eleves;
-- quartz-12 : SNT ET 2nde 1, le cas le plus courant
insert into public.eleves_classes (eleve_id, classe_id) select e.id, c.id from public.eleves e, public.classes c where e.pseudo = 'quartz-12' and c.code = 'PC201';
insert into public.enseignants values ('{PROF}', 'Professeur du banc'), ('{COLLEGUE}', 'Collègue du banc');
insert into public.enseignants_classes select '{PROF}'::uuid, id from public.classes where code in ('PC201', 'SNT26A');
insert into public.enseignants_classes select '{COLLEGUE}'::uuid, id from public.classes where code = 'PCAP';
alter table public.progression enable row level security;
create policy p_eleve on public.progression for all to authenticated using (eleve_id = (select public.eleve_courant())) with check (eleve_id = (select public.eleve_courant()));
create policy p_prof on public.progression for select to authenticated using (public.mon_eleve_pour(eleve_id, cle));
alter table public.eleves enable row level security;
create policy e_prof on public.eleves for select to authenticated using (exists (select 1 from public.eleves_classes ec where ec.eleve_id = eleves.id and ec.classe_id in (select public.mes_classes())));
grant select, insert, update on public.progression to authenticated;
grant select on public.classes, public.eleves, public.eleves_classes, public.enseignants to authenticated;
"""


def binaire(nom):
    t = shutil.which(nom)
    p = Path.home() / 'scoop' / 'apps' / 'postgresql' / 'current' / 'bin' / (nom + '.exe')
    if t:
        return t
    if p.exists():
        return str(p)
    sys.exit(f'{nom} introuvable : scoop install postgresql')


def fonction(fichier, nom):
    """La définition d'une fonction, prise telle quelle dans un fichier de schéma."""
    s = next(SCHEMA.glob(fichier + '-*.sql')).read_text(encoding='utf-8')
    m = re.search(r'create or replace function public\.' + nom + r'\(.*?^\$\$;', s, re.S | re.M)
    if not m:
        sys.exit(f'{nom} introuvable dans {fichier}')
    return m.group(0)


class Base:
    def __init__(self):
        self.dossier = Path(tempfile.mkdtemp(prefix='ppp-pg-'))
        with socket.socket() as s:
            s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]
        muet = dict(stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        subprocess.run([binaire('initdb'), '-D', str(self.dossier / 'data'), '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C'], check=True, **muet)
        subprocess.run([binaire('pg_ctl'), '-D', str(self.dossier / 'data'), '-o', f'-p {port} -c listen_addresses=127.0.0.1 -c lc_messages=C',
                        '-l', str(self.dossier / 'log.txt'), '-w', 'start'], check=True, **muet)
        self.c = psycopg.connect(f'host=127.0.0.1 port={port} user=postgres dbname=postgres', autocommit=True)
        self.verrou = threading.RLock()
        self.c.execute(DOUBLURES)
        for f, n in (('008', 'est_enseignant'), ('016', 'mes_classes'), ('018', 'famille_d_espace'), ('018', 'famille_de_cle'), ('018', 'mon_eleve_pour'), ('018', 'mes_inscriptions')):
            self.c.execute(fonction(f, n))
        self.c.execute(DONNEES)
        s = (SCHEMA / '070-tp-rendus.sql').read_text(encoding='utf-8')
        self.c.execute(s)
        cur = self.c.execute(s)                       # rejouable
        while cur.nextset():
            pass
        self.verif = dict(zip([d.name for d in cur.description], cur.fetchone()))

    def sous(self, qui, sql, args=(), role='authenticated'):
        """Une requête avec les droits réels du compte (RLS comprise)."""
        with self.verrou, self.c.transaction():
            self.c.execute(f'set local role {role}')
            self.c.execute("select set_config('request.jwt.claims', %s, true)", (json.dumps({'sub': qui, 'role': role}),))
            cur = self.c.execute(sql, args)
            return cur.fetchall() if cur.description else []

    def un(self, sql, args=()):
        with self.verrou:
            return self.c.execute(sql, args).fetchone()[0]

    def fermer(self):
        self.c.close()
        subprocess.run([binaire('pg_ctl'), '-D', str(self.dossier / 'data'), '-m', 'immediate', 'stop'], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        shutil.rmtree(self.dossier, ignore_errors=True)


def essais(b):
    ratés = []

    def verifie(nom, vrai):
        print(('✓ ' if vrai else '✗ ') + nom)
        if not vrai:
            ratés.append(nom)

    def refuse(nom, code, qui, sql, args=(), role='authenticated'):
        try:
            b.sous(qui, sql, args, role)
            verifie(nom + ' (rien n\'a été refusé)', False)
        except psycopg.Error as e:
            verifie(nom, code in str(e))

    ENV = 'select public.tp_envoyer(%s, %s::jsonb, %s)'
    copie = lambda q, tp='pc-tp6': b.sous(q, 'select public.tp_ma_copie(%s)', (tp,))[0][0]
    verifie('contrôle final du fichier : tout est vrai', all(b.verif.values()) and len(b.verif) == 6)

    r = b.sous(ELEVE1, ENV, ('pc-tp6', '{"champs":{"q1":"a"}}', NOM))[0][0]
    verifie('élève de SNT et de PC : envoi accepté, version 1', r['version'] == 1)
    r = b.sous(ELEVE1, ENV, ('pc-tp6', '{"champs":{"q1":"b"}}', NOM))[0][0]
    verifie('deuxième envoi : version 2, la première reste', r['version'] == 2 and b.un("select count(*) from public.tp_rendus where tp = 'pc-tp6'") == 2)
    verifie('ma copie : dernier envoi, pas de correction', copie(ELEVE1)['envoi']['version'] == 2 and copie(ELEVE1)['correction'] is None)
    refuse('élève sans classe de PC : refusé', 'PAS_DE_CLASSE_PC', ELEVE_SNT, ENV, ('pc-tp6', '{}', NOM))
    refuse('sans nom chiffré : refusé', 'NOM_MANQUANT', ELEVE1, ENV, ('pc-tp6', '{}', ''))
    refuse('nom en clair : refusé', 'NOM_MANQUANT', ELEVE1, ENV, ('pc-tp6', '{}', 'Prénom Nom'))
    refuse('compte enseignant : n\'envoie pas', 'PAS_INSCRIT', PROF, ENV, ('pc-tp6', '{}', NOM))
    refuse('sans connexion : fermé', 'permission denied', '', ENV, ('pc-tp6', '{}', NOM), 'anon')
    refuse('contenu trop lourd : refusé', 'check constraint', ELEVE1, ENV, ('pc-tp6', json.dumps({'x': 'a' * 120000}), NOM))
    refuse('nom de TP inventé : refusé', 'check constraint', ELEVE1, ENV, ('snt-t1', '{}', NOM))
    refuse('écriture directe dans tp_rendus : refusée', 'permission denied', ELEVE1, "delete from public.tp_rendus")
    verifie('un élève ne lit aucun envoi', b.sous(ELEVE1, 'select * from public.tp_rendus') == [])
    verifie('le professeur lit ceux de ses élèves', len(b.sous(PROF, 'select * from public.tp_rendus')) == 2)
    b.sous(ELEVE_AP, ENV, ('pc-tp6', '{}', NOM))
    verifie('la collègue ne voit que son groupe', len(b.sous(COLLEGUE, 'select * from public.tp_rendus')) == 1 and len(b.sous(PROF, 'select * from public.tp_rendus')) == 2)

    e1 = b.un('select id from public.eleves where auth_id = %s', (ELEVE1,))
    cl = b.un("select id from public.classes where code = 'PC201'")
    COR = "insert into public.tp_corrections (eleve_id, tp, version, points, note) values (%s, 'pc-tp6', 2, '{\"q1\":0.5}', 7.5)"
    refuse('un élève ne se note pas', 'row-level security', ELEVE1, COR, (e1,))
    refuse('la collègue ne corrige pas un élève d\'une autre classe', 'row-level security', COLLEGUE, COR, (e1,))
    b.sous(PROF, COR, (e1,))
    verifie('correction pas encore rendue : l\'élève ne voit rien', copie(ELEVE1)['correction'] is None and b.sous(ELEVE1, 'select * from public.tp_corrections') == [])
    b.sous(ELEVE1, ENV, ('pc-tp6', '{}', NOM))
    verifie('tant qu\'elle n\'est pas rendue, l\'élève peut renvoyer', copie(ELEVE1)['envoi']['version'] == 3)
    b.sous(PROF, 'update public.tp_corrections set rendu_le = now() where eleve_id = %s', (e1,))
    verifie('correction rendue : l\'élève la lit', copie(ELEVE1)['correction']['note'] == 7.5)
    refuse('TP corrigé : ne se renvoie plus', 'TP_CORRIGE', ELEVE1, ENV, ('pc-tp6', '{}', NOM))
    b.sous(ELEVE1, ENV, ('pc-tp7', '{}', NOM))
    verifie('l\'autre TP reste ouvert', copie(ELEVE1, 'pc-tp7')['envoi']['version'] == 1)

    REG = "insert into public.tp_reglages (classe_id, tp, evalue, ferme_le) values (%s, 'pc-tp7', true, now() + interval '1 hour') on conflict (classe_id, tp) do update set ferme_le = excluded.ferme_le"
    refuse('la collègue ne règle pas la classe d\'un autre', 'row-level security', COLLEGUE, REG, (cl,))
    b.sous(PROF, REG, (cl,))
    c = copie(ELEVE2, 'pc-tp7')
    verifie('réglage vu par l\'élève : évalué, heure de fermeture', c['evalue'] is True and c['ferme_le'] is not None)
    # les copies à noter : le choix part seul, et ne touche ni « évalué » ni la date
    b.sous(PROF, "insert into public.tp_reglages (classe_id, tp, a_noter) values (%s, 'pc-tp7', array[%s]::uuid[]) on conflict (classe_id, tp) do update set a_noter = excluded.a_noter", (cl, e1))
    r = b.sous(PROF, "select evalue, ferme_le is not null, a_noter = array[%s]::uuid[] from public.tp_reglages where tp = 'pc-tp7'", (e1,))
    verifie('copies à noter : choix gardé, le reste du réglage aussi', r == [(True, True, True)])
    b.sous(PROF, REG, (cl,))
    verifie('changer la date garde le choix des copies', b.un('select cardinality(a_noter) from public.tp_reglages') == 1)
    verifie('l\'élève ne sait pas s\'il sera noté', 'noter' not in json.dumps(copie(ELEVE1, 'pc-tp7')) and b.sous(ELEVE1, 'select * from public.tp_reglages') == [])
    refuse('la collègue ne choisit pas dans la classe d\'un autre', 'row-level security', COLLEGUE, "insert into public.tp_reglages (classe_id, tp, a_noter) values (%s, 'pc-tp6', '{}')", (cl,))
    b.sous(ELEVE2, ENV, ('pc-tp7', '{}', NOM))
    b.c.execute("update public.tp_reglages set ferme_le = now() - interval '1 minute'")
    refuse('après la fermeture : refusé', 'TP_FERME', ELEVE2, ENV, ('pc-tp7', '{}', NOM))
    b.sous(ELEVE_AP, ENV, ('pc-tp7', '{}', NOM))
    verifie('la fermeture d\'une classe ne ferme pas l\'autre', copie(ELEVE_AP, 'pc-tp7')['envoi']['version'] == 1)
    for _ in range(19):
        b.sous(ELEVE_AP, ENV, ('pc-tp7', '{}', NOM))
    refuse('21e envoi : refusé', 'TP_TROP_D_ENVOIS', ELEVE_AP, ENV, ('pc-tp7', '{}', NOM))
    b.c.execute('delete from auth.users where id = %s', (ELEVE1,))
    verifie('compte supprimé : envois et correction partent avec', b.un('select (select count(*) from public.tp_rendus where eleve_id = %s) + (select count(*) from public.tp_corrections)', (e1,)) == 0)
    return ratés


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    base = Base()
    try:
        r = essais(base)
    finally:
        base.fermer()
    print('\nTout passe.' if not r else f'\n{len(r)} échec(s).')
    sys.exit(1 if r else 0)
