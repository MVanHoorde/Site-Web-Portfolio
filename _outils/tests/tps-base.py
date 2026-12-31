"""Banc du 072 (TP noté d'ES 1re, rendu en séance) sur un Postgres LOCAL
et jetable. Rien ne touche la base de production.

    python _outils/tests/tps-base.py

Doublures minimales pour ce que Supabase et les fichiers 001-046
fournissent ; les fonctions de familles et de droits, elles, sont LUES
dans 008, 016, 018, 046 : c'est la vraie logique. 072 est joué deux fois
tel quel. Ensuite seulement, son horloge devient réglable : now() y est
remplacé par heure_du_banc(), pour se placer la veille à 23 h 59 ou le
lendemain à minuit, heure de Paris.
La classe Base sert aussi à tps-page.py (la page au navigateur).
"""
import json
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
MIGRATION = RACINE / 'supabase' / 'migrations' / '20261231090000_tp-seance-es1.sql'
E = '00000000-0000-0000-0000-0000000000'
ELEVES = {f'galet-{n}': f'{E}{n:02x}' for n in range(1, 9)}      # huit élèves de la 1re 2
E1, E2, E3, E4 = (ELEVES[f'galet-{n}'] for n in (1, 2, 3, 4))
ELEVE_SNT, ELEVE_COL = E + 'e3', E + 'e4'
PROF, COLLEGUE, OBSERVATEUR = E + 'f1', E + 'f2', E + 'f3'
TP = 'es1-tp-son'
J1, J2 = '2027-01-29', '2027-02-05'
NOM = 'h1.' + 'QUJD' * 128 + '.' + 'QUJDREVGR0hJSktM' + '.' + 'QUJD' * 30 + 'QQ=='

DOUBLURES = r"""
create role anon nologin; create role authenticated nologin;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(nullif(current_setting('request.jwt.claims', true), '')::json->>'sub', '')::uuid $$;
grant usage on schema auth, public to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
create table public.classes (id uuid primary key default gen_random_uuid(), code text unique, libelle text, espace text, actif boolean default true);
create table public.eleves (id uuid primary key default gen_random_uuid(),
  auth_id uuid unique references auth.users(id) on delete cascade, pseudo text);
create table public.eleves_classes (eleve_id uuid references public.eleves(id) on delete cascade,
  classe_id uuid references public.classes(id), primary key (eleve_id, classe_id));
create table public.enseignants (auth_id uuid primary key, libelle text);
create table public.enseignants_classes (auth_id uuid, classe_id uuid references public.classes(id));
create table public.observateurs (auth_id uuid primary key);
create table public.progression (id uuid primary key default gen_random_uuid(),
  eleve_id uuid not null references public.eleves(id) on delete cascade, domaine text not null, cle text not null,
  valeur jsonb not null default '{"v":1}', maj_le timestamptz not null default now(), unique (eleve_id, domaine, cle));
create table public.reponses_libres (id uuid primary key default gen_random_uuid(),
  eleve_id uuid not null references public.eleves(id) on delete cascade, code_activite text not null, texte text not null,
  statut text not null default 'partage', unique (eleve_id, code_activite));
create function public.eleve_courant() returns uuid language sql stable security definer set search_path = '' as $$
  select e.id from public.eleves e where e.auth_id = (select auth.uid()) $$;
create function public.est_observateur() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.observateurs o where o.auth_id = (select auth.uid())) $$;
"""
DONNEES = f"""
insert into public.classes (code, libelle, espace) values
  ('ES1R02', '1re 2 — enseignement scientifique', 'es1'), ('ES1R09', '1re 9 — collègue', 'es1'), ('SNT26A', '2nde A', 'snt');
insert into auth.users (id) select unnest(array[{", ".join(f"'{x}'" for x in [*ELEVES.values(), ELEVE_SNT, ELEVE_COL, PROF, COLLEGUE, OBSERVATEUR])}]::uuid[]);
insert into public.eleves (auth_id, pseudo) values {", ".join(f"('{v}', '{k}')" for k, v in ELEVES.items())}, ('{ELEVE_SNT}', 'jaspe-3'), ('{ELEVE_COL}', 'onyx-9');
insert into public.eleves_classes select e.id, c.id from public.eleves e, public.classes c where (e.pseudo like 'galet-%' and c.code = 'ES1R02') or (e.pseudo = 'jaspe-3' and c.code = 'SNT26A') or (e.pseudo = 'onyx-9' and c.code = 'ES1R09');
insert into public.enseignants values ('{PROF}', 'Professeur du banc'), ('{COLLEGUE}', 'Collègue du banc'), ('{OBSERVATEUR}', 'Direction du banc');
insert into public.observateurs values ('{OBSERVATEUR}');
insert into public.enseignants_classes select a::uuid, c.id from public.classes c, unnest(array['{PROF}', '{OBSERVATEUR}']) a where c.code in ('ES1R02', 'SNT26A');
insert into public.enseignants_classes select '{COLLEGUE}'::uuid, id from public.classes where code = 'ES1R09';
alter table public.progression enable row level security;
create policy p_prof on public.progression for select to authenticated using (public.mon_eleve_pour(eleve_id, cle));
alter table public.reponses_libres enable row level security;
create policy r_prof on public.reponses_libres for select to authenticated using (public.mon_eleve_copies(eleve_id));
alter table public.eleves_classes enable row level security;
create policy ec_prof on public.eleves_classes for select to authenticated using (classe_id in (select public.mes_classes()));
alter table public.eleves enable row level security;
create policy e_prof on public.eleves for select to authenticated using (public.mon_eleve(id));
alter table public.classes enable row level security;
create policy c_prof on public.classes for select to authenticated using (id in (select public.mes_classes()));
grant select on public.progression, public.reponses_libres, public.classes, public.eleves, public.eleves_classes, public.enseignants to authenticated;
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
        self.dossier = Path(tempfile.mkdtemp(prefix='tps-pg-'))
        with socket.socket() as s:
            s.bind(('127.0.0.1', 0))
            port = s.getsockname()[1]
        muet = dict(stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        subprocess.run([binaire('initdb'), '-D', str(self.dossier / 'data'), '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C'], check=True, **muet)
        subprocess.run([binaire('pg_ctl'), '-D', str(self.dossier / 'data'), '-o', f'-p {port} -c listen_addresses=127.0.0.1 -c lc_messages=C',
                        '-l', str(self.dossier / 'log.txt'), '-w', 'start'], check=True, **muet)
        self.c = psycopg.connect(f'host=127.0.0.1 port={port} user=postgres dbname=postgres', autocommit=True)
        self.verrou = threading.RLock()
        self.c.execute("set timezone = 'UTC'")               # comme Supabase
        self.c.execute(DOUBLURES)
        for f, n in (('008', 'est_enseignant'), ('016', 'mes_classes'), ('018', 'famille_d_espace'), ('018', 'famille_de_cle'), ('018', 'mon_eleve'),
                     ('018', 'mon_eleve_pour'), ('018', 'mon_eleve_copies'), ('046', 'bloquer_observateur'), ('046', 'verrouiller_observateurs')):
            self.c.execute(fonction(f, n))
        self.c.execute(DONNEES)
        self.sql = (SCHEMA / '072-tp-seance-es1.sql').read_text(encoding='utf-8')
        self.jouer()
        self.verif = self.jouer()                            # rejouable
        # l'horloge du banc
        self.c.execute('create table public.horloge (t timestamptz, pose timestamptz default clock_timestamp())')
        self.c.execute("create function public.heure_du_banc() returns timestamptz language sql stable security definer set search_path = '' as 'select coalesce((select t + (clock_timestamp() - pose) from public.horloge), pg_catalog.now())'")
        for n in ('tps_rendre', 'tps_mon_rendu'):
            d = fonction('072', n)
            assert 'now()' in d
            self.c.execute(d.replace('now()', 'public.heure_du_banc()'))
        self.c.execute('alter table public.tps_rendus alter envoye_le set default public.heure_du_banc()')

    def jouer(self):
        cur = self.c.execute(self.sql)
        while cur.nextset():
            pass
        return dict(zip([d.name for d in cur.description], cur.fetchone()))

    def heure(self, t):
        """Se placer à une heure (de Paris si rien n'est dit) ; None : l'heure vraie."""
        with self.verrou:
            self.c.execute('delete from public.horloge')
            if t:
                self.c.execute("insert into public.horloge (t) values (%s::timestamp at time zone 'Europe/Paris')", (t,))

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
    rates = []

    def verifie(nom, vrai, detail=''):
        print(('✓ ' if vrai else '✗ ') + nom + ('' if vrai else f'   → {detail}'))
        if not vrai:
            rates.append(nom)

    def refuse(nom, code, qui, sql, args=(), role='authenticated'):
        try:
            b.sous(qui, sql, args, role)
            verifie(nom, False, 'rien n\'a été refusé')
        except psycopg.Error as e:
            verifie(nom, code in str(e), str(e))
            return e.diag.message_hint or ''

    ENV = 'select public.tps_rendre(%s, %s::jsonb, %s)'
    pret = lambda j=J1, **k: json.dumps({'v': 1, 'seance': j, 'paillasse': '4', 'choix': '1', 'champs': {}, 'photos': {}, **k})
    rend = lambda q, j=J1, **k: b.sous(q, ENV, (TP, pret(j, **k), NOM))[0][0]
    vue = lambda q: b.sous(q, 'select public.tps_mon_rendu(%s)', (TP,))[0][0]
    ident = lambda q: b.un('select id from public.eleves where auth_id = %s', (q,))
    classe = lambda c: b.un('select id from public.classes where code = %s', (c,))

    def permet(q, le=None):
        """Le professeur permet un nouvel envoi, maintenant ou à une heure donnée."""
        b.sous(PROF, "insert into public.tps_notes (eleve_id, tp, renvoi_le) values (%s, 'es1-tp-son', coalesce(%s::timestamptz, public.heure_du_banc())) "
                     "on conflict (eleve_id, tp) do update set renvoi_le = excluded.renvoi_le", (ident(q), le))

    def encore(q, j=J1, **k):
        permet(q)
        return rend(q, j, **k)

    print('--- le fichier')
    verifie('contrôle final : sept fois vrai, au deuxième passage aussi', len(b.verif) == 7 and all(b.verif.values()), b.verif)
    verifie('la migration est la copie exacte du schéma', MIGRATION.read_bytes() == (SCHEMA / '072-tp-seance-es1.sql').read_bytes())
    verifie('deux jours pour la 1re 2, pas quatre', b.un('select count(*) from public.tps_seances') == 2)
    verifie('observateurs : verrou posé sur les trois tables', b.un("select count(*) from pg_trigger where tgname = 'zz_lecture_seule_observateur' and tgrelid in ('public.tps_seances'::regclass, 'public.tps_rendus'::regclass, 'public.tps_notes'::regclass)") == 3)

    print('--- l\'heure de Paris')
    b.heure(J1 + ' 11:52')
    refuse('un jour qui n\'est pas un jour de TP', 'TP_SANS_SEANCE', E1, ENV, (TP, pret('2027-01-30'), NOM))
    refuse('une date impossible', 'TP_SANS_SEANCE', E1, ENV, (TP, pret('2027-02-31'), NOM))
    refuse('aucune date', 'TP_SANS_SEANCE', E1, ENV, (TP, '{}', NOM))
    refuse('un autre TP', 'TP_SANS_SEANCE', E1, ENV, ('es1-tp-autre', pret(), NOM))
    b.heure('2027-01-28 23:59:59')
    h = refuse('la veille à 23 h 59 : pas encore', 'TP_PAS_ENCORE', E1, ENV, (TP, pret(), NOM))
    verifie('le message donne le jour', '29/01/2027' in (h or ''), h)
    b.heure('2027-01-29 00:00:00')
    verifie('à minuit pile : ouvert', rend(E1)['version'] == 1)
    b.heure('2027-01-29 23:59:59')
    verifie('le soir à 23 h 59 : encore ouvert', encore(E1)['version'] == 2)
    b.heure('2027-01-30 00:00:00')
    h = refuse('le lendemain à minuit : fermé', 'TP_FERME', E4, ENV, (TP, pret(), NOM))
    verifie('le message parle de l\'évaluation de remplacement', 'évaluation de remplacement' in (h or ''), h)
    refuse('le lendemain, l\'autre jour n\'est pas encore ouvert', 'TP_PAS_ENCORE', E1, ENV, (TP, pret(J2), NOM))
    b.c.execute("set timezone = 'Pacific/Kiritimati'")
    b.heure('2027-01-29 08:00')
    permet(E1, '2027-01-30 12:00+01')
    verifie('le fuseau du serveur ne change rien', rend(E1)['version'] == 3)
    b.sous(PROF, 'update public.tps_notes set renvoi_le = null where eleve_id = %s', (ident(E1),))
    b.c.execute("set timezone = 'UTC'")
    b.heure(J1 + ' 11:52')

    print('--- qui rend, et quoi')
    r = rend(E2, champs={'SON-TP2A1': 'Première version'})
    verifie('rendu : version et heure du serveur', r['version'] == 1 and r['envoye_le'].startswith('2027-01-29T10:52'), r)
    h = refuse('un second envoi : refusé', 'TP_DEJA_RENDU', E2, ENV, (TP, pret(champs={'SON-TP2A1': 'Trop tard'}), NOM))
    verifie('le message renvoie au professeur', 'appelle ton professeur' in (h or '') and vue(E2)['renvoi_le'] is None, h)
    refuse('l\'élève ne se donne pas la permission', 'row-level security', E2, "insert into public.tps_notes (eleve_id, tp, renvoi_le) values (%s, 'es1-tp-son', now())", (ident(E2),))
    permet(E2, '2027-01-29 11:00+01')
    refuse('une permission plus ancienne que l\'envoi ne vaut rien', 'TP_DEJA_RENDU', E2, ENV, (TP, pret(), NOM))
    permet(E2)
    verifie('permission donnée : l\'élève la voit', vue(E2)['renvoi_le'] is not None)
    rend(E2, champs={'SON-TP2A1': 'Deuxième version'})
    refuse('la permission ne sert qu\'une fois', 'TP_DEJA_RENDU', E2, ENV, (TP, pret(), NOM))
    verifie('permission utilisée : elle ne s\'affiche plus', vue(E2)['renvoi_le'] is None)
    verifie('renvoi : une ligne de plus, la première intacte', [x[0] for x in b.c.execute("select contenu->'champs'->>'SON-TP2A1' from public.tps_rendus where eleve_id = %s order by version", (ident(E2),)).fetchall()] == ['Première version', 'Deuxième version'])
    verifie('le jour est noté à part', str(b.un('select jour from public.tps_rendus where eleve_id = %s and version = 1', (ident(E2),))) == J1)
    refuse('élève de SNT', 'TP_SANS_SEANCE', ELEVE_SNT, ENV, (TP, pret(), NOM))
    refuse('élève d\'une autre 1re', 'TP_SANS_SEANCE', ELEVE_COL, ENV, (TP, pret(), NOM))
    refuse('compte enseignant', 'PAS_INSCRIT', PROF, ENV, (TP, pret(), NOM))
    refuse('sans connexion', 'permission denied', '', ENV, (TP, pret(), NOM), 'anon')
    h3 = 'h1.' + 'QUJD' * 128
    for quoi, n in (('vide', ''), ('en clair', 'Prénom Nom'), ('absent', None), ('sans enveloppe', 'QUJD' * 200), ('à deux morceaux', h3 + '.QUJD'), ('trop court', 'h1.QUJD.QUJD.QUJD'),
                    ('trop long', h3 + '.QUJD.' + 'QUJD' * 1000), ('avec du HTML', h3 + '.QUJD.<b>QUJD</b>')):
        refuse(f'nom {quoi}', 'NOM_MANQUANT', E3, ENV, (TP, pret(), n))
    refuse('contenu de plus de 100 Ko', 'check constraint', E3, ENV, (TP, pret(champs={'x': 'a' * 120000}), NOM))
    refuse('contenu qui n\'est pas un objet', 'TP_SANS_SEANCE', E3, ENV, (TP, '[1]', NOM))
    refuse('insertion directe', 'permission denied', E3, "insert into public.tps_rendus (eleve_id, tp, version, jour, contenu, nom_chiffre) values (%s, %s, 1, %s, '{}', %s)", (ident(E3), TP, J1, NOM))
    refuse('modifier un envoi', 'permission denied', E2, "update public.tps_rendus set contenu = '{}'")
    refuse('le professeur non plus ne modifie pas un envoi', 'permission denied', PROF, "update public.tps_rendus set contenu = '{}'")
    refuse('effacer un envoi', 'permission denied', E2, 'delete from public.tps_rendus')
    for _ in range(18):
        encore(E2)
    permet(E2)
    refuse('21e envoi', 'TP_TROP_D_ENVOIS', E2, ENV, (TP, pret(), NOM))

    print('--- qui lit')
    n = b.un('select count(*) from public.tps_rendus')
    verifie('un élève ne lit aucun envoi, ni les siens ni ceux d\'un autre', b.sous(E1, 'select * from public.tps_rendus') == [] and b.sous(E3, 'select * from public.tps_rendus') == [])
    verifie('un élève ne lit ni les jours ni les notes', b.sous(E1, 'select * from public.tps_seances') == [] and b.sous(E1, 'select * from public.tps_notes') == [])
    verifie('le professeur lit tous les envois de sa classe', len(b.sous(PROF, 'select * from public.tps_rendus')) == n)
    verifie('la collègue n\'en lit aucun', b.sous(COLLEGUE, 'select * from public.tps_rendus') == [] and b.sous(COLLEGUE, 'select * from public.tps_seances') == [])
    for t in ('tps_seances', 'tps_rendus', 'tps_notes'):
        refuse(f'anon : {t}', 'permission denied', '', f'select * from public.{t}', (), 'anon')
    refuse('anon : tps_mon_rendu', 'permission denied', '', 'select public.tps_mon_rendu(%s)', (TP,), 'anon')

    print('--- les notes')
    NOTE = """insert into public.tps_notes (eleve_id, tp, seance) values (%s, 'es1-tp-son', '{"preparation":1}')
              on conflict (eleve_id, tp) do update set seance = excluded.seance"""
    refuse('un élève ne se note pas', 'row-level security', E3, NOTE, (ident(E3),))
    refuse('la collègue ne note pas', 'row-level security', COLLEGUE, NOTE, (ident(E3),))
    refuse('la direction (observateur) ne note pas', 'LECTURE_SEULE', OBSERVATEUR, NOTE, (ident(E3),))
    b.sous(PROF, NOTE, (ident(E3),))
    verifie('le professeur note avant tout rendu', b.un("select seance->>'preparation' from public.tps_notes where eleve_id = %s", (ident(E3),)) == '1' and vue(E3)['envoi'] is None)
    b.sous(PROF, NOTE, (ident(E1),))
    b.sous(PROF, "update public.tps_notes set points = '{\"SON-TP2A1\":1.5}', note = 14.5, commentaire = 'Bon travail.', version = 3 where eleve_id = %s", (ident(E1),))
    verifie('pas encore rendue : l\'élève ne voit rien', vue(E1)['correction'] is None and b.sous(E1, 'select * from public.tps_notes') == [])
    refuse('une note au-dessus de 20', 'check constraint', PROF, 'update public.tps_notes set note = 21 where eleve_id = %s', (ident(E1),))
    b.heure('2027-01-30 00:10')
    permet(E1)
    b.heure('2027-01-30 00:24')
    verifie('envois fermés : la permission vaut quinze minutes', rend(E1)['version'] == 4)
    permet(E1)
    b.heure('2027-01-30 00:40')
    refuse('au bout de quinze minutes : fermé', 'TP_FERME', E1, ENV, (TP, pret(), NOM))
    b.heure(J1 + ' 11:52')
    b.sous(PROF, 'update public.tps_notes set rendu_le = now() where eleve_id = %s', (ident(E1),))
    k = vue(E1)['correction']
    verifie('rendue : note, points, séance et mot', k and k['note'] == 14.5 and k['sur'] == 20 and k['points'] == {'SON-TP2A1': 1.5} and k['seance'] == {'preparation': 1} and k['commentaire'] == 'Bon travail.' and k['choix'] == '1', k)
    refuse('corrigé et rendu : ne se renvoie plus', 'TP_CORRIGE', E1, ENV, (TP, pret(), NOM))
    verifie('un autre élève ne voit pas cette correction', vue(E2)['correction'] is None)

    print('--- les jours')
    v = vue(E3)
    verifie('l\'élève voit ses deux jours', [s['jour'] for s in v['seances']] == [J1, J2] and v['seances'][0]['ferme_le'] is None and v['maintenant'].startswith('2027-01-29T10:52'), v)
    verifie('l\'élève d\'une autre classe n\'en voit aucun', vue(ELEVE_COL)['seances'] == [] and vue(ELEVE_SNT)['seances'] == [])
    verifie('son envoi : version, heure, jour', vue(E2)['envoi']['version'] == 20 and vue(E2)['envoi']['jour'] == J1)
    FERME = 'update public.tps_seances set ferme_le = %s where jour = %s'
    b.sous(COLLEGUE, FERME, ('2027-01-01', J1))
    b.sous(E3, FERME, ('2027-01-01', J1))
    verifie('ni la collègue ni un élève ne ferment les envois', b.un('select count(*) from public.tps_seances where ferme_le is not null') == 0)
    refuse('la collègue n\'ajoute pas de jour à cette classe', 'row-level security', COLLEGUE, "insert into public.tps_seances (classe_id, tp, jour) values (%s, 'es1-tp-son', '2027-03-01')", (classe('ES1R02'),))
    b.sous(PROF, FERME, ('2027-01-29 11:50+01', J1))
    refuse('fermé à la main : refusé', 'TP_FERME', E3, ENV, (TP, pret(), NOM))
    b.sous(PROF, FERME, (None, J1))
    verifie('rouvert : accepté', rend(E3)['version'] == 1)
    b.heure('2027-01-31 18:00')
    refuse('deux jours après : fermé', 'TP_FERME', E4, ENV, (TP, pret(), NOM))
    b.sous(PROF, FERME, ('2027-02-01 00:00+01', J1))
    verifie('rouvert un jour passé, jusqu\'à minuit : accepté', encore(E3)['version'] == 2)
    b.sous(PROF, "insert into public.tps_seances (classe_id, tp, jour) values (%s, 'es1-tp-son', '2027-01-31')", (classe('ES1R02'),))

    print('--- un seul jour par élève')
    h = refuse('déjà rendu pour un autre jour', 'TP_AUTRE_JOUR', E3, ENV, (TP, pret('2027-01-31'), NOM))
    verifie('le message donne le premier jour', '29/01/2027' in (h or ''), h)
    verifie('rien n\'est enregistré', vue(E3)['envoi']['version'] == 2 and vue(E3)['jour_note'] is None)
    b.sous(PROF, "update public.tps_notes set jour = '2027-01-31' where eleve_id = %s", (ident(E3),))
    permet(E3)
    verifie('noté en séance ce jour-là : accepté, et un jour ajouté par le professeur sert aussitôt', rend(E3, '2027-01-31')['version'] == 3 and vue(E3)['jour_note'] == '2027-01-31')
    b.sous(PROF, "insert into public.tps_notes (eleve_id, tp, seance, jour) values (%s, 'es1-tp-son', '{\"preparation\":0}', %s)", (ident(E4), J1))
    b.heure(J2 + ' 11:52')
    h = refuse('noté le premier jour, il coche le second : refusé', 'TP_AUTRE_JOUR', E4, ENV, (TP, pret(J2), NOM))
    verifie('le message dit quel jour il a été noté', 'noté le 29/01/2027' in (h or ''), h)
    b.sous(PROF, 'update public.tps_notes set jour = null where eleve_id = %s', (ident(E4),))
    verifie('absent la première fois : il rend la seconde', rend(E4, J2, champs={'SON-TP2A1': 'Présent'}, photos={'SON-TP2B2': {'sha': 'x'}})['version'] == 1)
    e = vue(E4)['envoi']
    verifie('l\'élève relit ce qu\'il a envoyé', e['champs'] == {'SON-TP2A1': 'Présent'} and e['photos'] == {'SON-TP2B2': {'sha': 'x'}} and e['choix'] == '1', e)
    b.heure('2027-01-31 18:00')

    # un élève inscrit dans deux classes d'ES : une seule ouverte suffit
    b.c.execute("insert into public.eleves_classes values (%s, %s)", (ident(E3), classe('ES1R09')))
    b.sous(COLLEGUE, "insert into public.tps_seances (classe_id, tp, jour, ferme_le) values (%s, 'es1-tp-son', '2027-01-31', '2027-01-31 08:00+01')", (classe('ES1R09'),))
    verifie('deux classes, une fermée, une ouverte : accepté', permet(E3, '2027-02-01 12:00+01') is None and rend(E3, '2027-01-31')['version'] == 4 and len(vue(E3)['seances']) == 3)

    print('--- la suite')
    b.jouer()
    verifie('rejouer le fichier garde envois, notes et fermetures', b.un('select count(*) from public.tps_rendus') > 20 and b.un('select note from public.tps_notes where eleve_id = %s', (ident(E1),)) == 14.5
            and b.un('select ferme_le is not null from public.tps_seances where jour = %s and classe_id = %s', (J1, classe('ES1R02'))))
    i = ident(E1)
    b.c.execute('delete from auth.users where id = %s', (E1,))
    verifie('compte supprimé : envois et notes partent avec', b.un('select (select count(*) from public.tps_rendus where eleve_id = %s) + (select count(*) from public.tps_notes where eleve_id = %s)', (i, i)) == 0)
    return rates


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    base = Base()
    try:
        r = essais(base)
    finally:
        base.fermer()
    print('\nTout passe.' if not r else f'\n{len(r)} échec(s) : ' + ' · '.join(r))
    sys.exit(1 if r else 0)
