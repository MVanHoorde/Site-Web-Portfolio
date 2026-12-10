# -*- coding: utf-8 -*-
"""
Sauvegarde du travail des élèves (10/12/2026, demande de Loïc :
« le plus important, c'est de faire des sauvegardes du travail des élèves
assez régulièrement »).

Copie, sur CE PC et HORS du dépôt (public) et hors OneDrive :
  · toutes les tables de la base « ztyv… » qui portent un eleve_id
    (réponses, versions, retours, progression, frise, EMC, PEN…), plus
    eleves (pseudonymes, jamais de vrais noms : ils ne sont pas en base)
    et classes ; un instantané daté, compressé, par passage ;
  · les photos déposées (stockage « depots »), en INCRÉMENTAL : une photo
    remplacée par l'élève ne s'écrase pas, l'ancienne est gardée à côté
    sous son ancienne date.

Rien ne s'efface : le ménage se fera plus tard, à la main (Loïc).

Usage (depuis n'importe où) :
    python _outils/sauvegarde/sauvegarder-travaux.py
Lancé deux fois par jour par la tâche planifiée « Sauvegarde travaux élèves »
(voir README.md à côté).
"""
import datetime, gzip, json, os, pathlib, shutil, subprocess, sys, urllib.request, urllib.parse

DEPOT = pathlib.Path(__file__).resolve().parents[2]          # Site-Web-Portfolio
CIBLE = pathlib.Path(os.environ.get('SAUVEGARDE_ELEVES',
                     pathlib.Path.home() / 'Sauvegardes-travaux-eleves'))
JOURNAL = CIBLE / 'journal.txt'
SUPABASE = shutil.which('supabase') or 'supabase'


def requete(sql):
    """Une requête en lecture sur la base liée au dépôt ; rend les lignes."""
    r = subprocess.run([SUPABASE, 'db', 'query', '--linked', ' '.join(sql.split())], cwd=DEPOT,
                       capture_output=True, text=True, encoding='utf-8')
    sortie = r.stdout
    if r.returncode != 0 or '{' not in sortie:
        raise RuntimeError('requête refusée : ' + (r.stderr or sortie)[-400:])
    return json.loads(sortie[sortie.index('{'):])['rows']


def cle_service():
    ref = (DEPOT / 'supabase' / '.temp' / 'project-ref').read_text().strip()
    r = subprocess.run([SUPABASE, 'projects', 'api-keys', '--project-ref', ref, '-o', 'json'],
                       cwd=DEPOT, capture_output=True, text=True, encoding='utf-8')
    for k in json.loads(r.stdout[r.stdout.index('['):]):
        if k.get('name') == 'service_role':
            return ref, k['api_key']
    raise RuntimeError('clé de service introuvable')


def tables():
    lignes = requete("""select distinct c.table_name t from information_schema.columns c
      join information_schema.tables tb on tb.table_schema = 'public' and tb.table_name = c.table_name
       and tb.table_type = 'BASE TABLE'
      where c.table_schema = 'public' and c.column_name = 'eleve_id' order by 1""")
    return [l['t'] for l in lignes] + ['eleves', 'classes']


def sauver_tables(dossier):
    dossier.mkdir(parents=True, exist_ok=True)
    bilan = {}
    for t in tables():
        lignes, page, pas = [], 0, 2000
        while True:
            r = requete("select coalesce(json_agg(x), '[]'::json) j from (select * from public.%s "
                        "order by ctid limit %d offset %d) x" % (t, pas, page * pas))
            lot = r[0]['j'] if r else []
            if isinstance(lot, str):
                lot = json.loads(lot)
            lignes += lot
            if len(lot) < pas:
                break
            page += 1
        with gzip.open(dossier / (t + '.json.gz'), 'wt', encoding='utf-8') as f:
            json.dump(lignes, f, ensure_ascii=False)
        bilan[t] = len(lignes)
    return bilan


def sauver_images():
    racine = CIBLE / 'images'
    index_f = racine / '_index.json'
    racine.mkdir(parents=True, exist_ok=True)
    index = json.loads(index_f.read_text(encoding='utf-8')) if index_f.exists() else {}
    objets = requete("select name, updated_at::text u from storage.objects where bucket_id = 'depots' order by name")
    a_faire = [o for o in objets if index.get(o['name']) != o['u']]
    if not a_faire:
        return 0, 0
    ref, cle = cle_service()
    neuves = gardees = 0
    for o in a_faire:
        f = racine / o['name']
        f.parent.mkdir(parents=True, exist_ok=True)
        if f.exists() and o['name'] in index:      # remplacée par l'élève : on garde l'ancienne
            ancienne = index[o['name']][:19].replace(':', '-').replace(' ', '_')
            f.rename(f.with_name(f.stem + '.avant-' + ancienne + f.suffix))
            gardees += 1
        url = 'https://%s.supabase.co/storage/v1/object/depots/%s' % (ref, urllib.parse.quote(o['name']))
        req = urllib.request.Request(url, headers={'Authorization': 'Bearer ' + cle, 'apikey': cle})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                f.write_bytes(r.read())
        except Exception as e:                       # une photo qui manque ne bloque pas les autres
            print('  photo non copiée :', o['name'], '-', e)
            continue
        index[o['name']] = o['u']
        neuves += 1
        if neuves % 100 == 0:
            index_f.write_text(json.dumps(index), encoding='utf-8')
    index_f.write_text(json.dumps(index), encoding='utf-8')
    return neuves, gardees


def main():
    quand = datetime.datetime.now().strftime('%Y-%m-%d_%H%M')
    CIBLE.mkdir(parents=True, exist_ok=True)
    try:
        bilan = sauver_tables(CIBLE / 'base' / quand)
        neuves, gardees = sauver_images()
        msg = '%s  OK  %d tables, %d lignes ; photos : %d copiées, %d anciennes versions gardées' % (
            quand, len(bilan), sum(bilan.values()), neuves, gardees)
    except Exception as e:
        msg = '%s  ÉCHEC  %s' % (quand, e)
    with open(JOURNAL, 'a', encoding='utf-8') as j:
        j.write(msg + '\n')
    print(msg)
    return 0 if ' OK ' in msg else 1


if __name__ == '__main__':
    sys.exit(main())
