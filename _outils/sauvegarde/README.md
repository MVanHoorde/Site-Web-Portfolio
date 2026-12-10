# Sauvegarde du travail des élèves

Demande de Loïc (10/12/2026) : « le plus important, c'est de faire des sauvegardes
du travail des élèves assez régulièrement ».

## Ce qui est copié, et où

`sauvegarder-travaux.py` copie la base « ztyv… » (site du cours + Leitner) dans
`C:\Users\Utilisateur\Sauvegardes-travaux-eleves\` — **hors du dépôt** (public) et
**hors OneDrive** :

- `base/AAAA-MM-JJ_HHMM/<table>.json.gz` : un instantané par passage, de toutes
  les tables qui portent un `eleve_id` (réponses, versions, retours, progression,
  frise, EMC, PEN…), plus `eleves` (pseudonymes ; les vrais noms ne sont jamais en
  base) et `classes` ;
- `images/<compte>/<séquence>/<code>.jpg` : les photos déposées, en incrémental.
  Une photo remplacée par l'élève **ne s'écrase pas** : l'ancienne reste à côté,
  renommée `<code>.avant-<date>.jpg` ;
- `journal.txt` : une ligne par passage (OK ou ÉCHEC).

Rien ne s'efface tout seul. ⏳ **En février 2027** (décision de Loïc du 10/12/2026) : supprimer le dossier
`Sauvegardes-travaux-eleves` et les deux tâches planifiées (`schtasks /Delete /TN "Sauvegarde travaux eleves (midi)"`, idem « (soir) »).

## Quand

Deux tâches planifiées Windows, **« Sauvegarde travaux eleves (midi) »** à 12 h 45
et **« … (soir) »** à 19 h, tous les jours si le PC est allumé (`lancer.bat`).
Les voir ou les supprimer : Planificateur de tâches, ou `schtasks /Query /TN "Sauvegarde travaux eleves (midi)"`. À la main :

    python _outils/sauvegarde/sauvegarder-travaux.py

Il faut la CLI Supabase connectée et liée à `ztyv…` dans `Site-Web-Portfolio/`
(comme pour les migrations). La clé de service est lue à chaque passage par la
CLI, jamais écrite sur le disque.

## Restaurer

Les fichiers `.json.gz` sont des listes de lignes JSON, table par table. Une
restauration se prépare au cas par cas (une réponse, un élève), sur un
`begin … rollback` d'abord : jamais d'écrasement en bloc.
