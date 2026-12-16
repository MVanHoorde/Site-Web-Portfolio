-- Essais de 063 (conservation), 064 (atelier) et 065 (tokens, tri), joués par seance-atelier-base.py.
-- Une ligne « ✓ » par essai ; « ÉCHEC » arrête le banc.
\pset tuples_only on
\pset format unaligned

create schema essai;
create or replace function essai.verifier(nom text, ok boolean) returns text language plpgsql as $$
begin
  if ok is not true then raise exception 'ÉCHEC : %', nom; end if;
  return '  ✓ ' || nom;
end $$;
create or replace function essai.refuse(nom text, requete text) returns text language plpgsql as $$
begin
  begin execute requete; exception when others then return '  ✓ ' || nom || ' (' || sqlerrm || ')'; end;
  raise exception 'ÉCHEC : % a été accepté', nom;
end $$;
grant usage on schema essai to public;

insert into auth.users (id) values ('00000000-0000-0000-0000-0000000000a1'), ('00000000-0000-0000-0000-0000000000a2');
insert into public.enseignants (auth_id) values ('00000000-0000-0000-0000-0000000000a1'), ('00000000-0000-0000-0000-0000000000a2');
insert into public.gestionnaires (auth_id) values ('00000000-0000-0000-0000-0000000000a1');

-- ---------- 063 : ouvrir, répondre, garder ----------
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
select essai.verifier('le gestionnaire ouvre la salle', (public.seance_piloter('ESSAI', 'ouvrir', '{"etape":"accueil"}')->>'ouverte')::boolean);
reset role;

set role anon;
set request.jwt.claims = '{"role":"anon"}';
select essai.verifier('deux tablettes disent bonjour',
  (public.seance_repondre('ESSAI', '00000000-0000-0000-0000-0000000000b1') ? 'ok')
  and (public.seance_repondre('ESSAI', '00000000-0000-0000-0000-0000000000b2') ? 'ok'));
select essai.verifier('une idée nominative est prise',
  (public.seance_repondre('ESSAI', '00000000-0000-0000-0000-0000000000b1', '[["idees","nom","Essai"]]')->>'ok') = '1');
select essai.refuse('une tablette ne lit pas les idées', 'select * from public.seance_idees');
select essai.refuse('une tablette ne pilote pas', $q$select public.seance_piloter('ESSAI', 'fermer')$q$);
reset role;

update public.seance_idees set cree_le = now() - interval '3 years', maj_le = now() - interval '3 years';
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
select essai.verifier('trois ans après, la purge n''efface rien', (public.seance_purger()->>'idees') = '0');
select essai.verifier('trois ans après, l''idée se relit', jsonb_array_length(public.seance_idees_lire('ESSAI')) = 1);
reset role;
update public.seance_idees set conserver_jusqu_au = current_date - 1;
set role authenticated;
select essai.verifier('une date posée à la main et passée : l''idée ne se lit plus', jsonb_array_length(public.seance_idees_lire('ESSAI')) = 0);
select essai.verifier('… et la purge l''efface', (public.seance_purger()->>'idees') = '1');
reset role;

set role anon;
select public.seance_repondre('ESSAI', '00000000-0000-0000-0000-0000000000b1', '[["idees","nom","Essai"]]') is null;
reset role;
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}';
select essai.verifier('un autre enseignant ne voit aucune idée', (select count(*) from public.seance_idees) = 0);
with d as (delete from public.seance_idees returning 1) select essai.verifier('… ni n''en efface', (select count(*) from d) = 0);
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
with d as (delete from public.seance_idees where participant = '00000000-0000-0000-0000-0000000000b1' returning 1)
  select essai.verifier('le gestionnaire efface une personne qui le demande', (select count(*) from d) = 1);
reset role;

-- ---------- 063 : la salle permanente du hub ----------
set role anon;
set request.jwt.claims = '{"role":"anon"}';
select essai.verifier('la salle HUB est ouverte sans que personne ne l''ouvre', (public.seance_etat('HUB')->>'ouverte')::boolean);
select essai.verifier('une demande du hub est prise', (public.seance_repondre('HUB', '00000000-0000-0000-0000-0000000000c1',
  '[["idees","fiche",{"id":"h-1","prenom":"Essai","nom":"","equipe":"","idees":["Tests d''outils : bonjour"],"inspire":[],"maj":1}]]')->>'ok') = '1');
select essai.verifier('une seconde demande ne l''écrase pas', (public.seance_repondre('HUB', '00000000-0000-0000-0000-0000000000c2',
  '[["idees","fiche",{"id":"h-2","prenom":"Essai","nom":"","equipe":"","idees":["Une question : bonsoir"],"inspire":[],"maj":2}]]')->>'ok') = '1');
select essai.refuse('un passant ne lit pas les demandes', $q$select public.seance_idees_lire('HUB')$q$);
reset role;
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
select essai.verifier('le gestionnaire lit les deux demandes', jsonb_array_length(public.seance_idees_lire('HUB')) = 2);
select essai.verifier('remettre HUB à zéro garde les demandes',
  (public.seance_piloter('HUB', 'raz') ? 'v') and jsonb_array_length(public.seance_idees_lire('HUB')) = 2);
select essai.verifier('fermer HUB, puis la rouvrir : de nouveau sans échéance',
  not (public.seance_piloter('HUB', 'fermer')->>'ouverte')::boolean and (public.seance_piloter('HUB', 'ouvrir')->>'ouverte')::boolean);
reset role;
select essai.verifier('… infinity', (select ouverte_jusqu_a = 'infinity' from public.seance_salles where code = 'HUB'));
select essai.verifier('la salle d''une séance garde ses 12 heures',
  (select ouverte_jusqu_a < now() + interval '13 hours' from public.seance_salles where code = 'ESSAI'));

-- ---------- 064 : qui peut réserver ----------
set role anon;
set request.jwt.claims = '{"role":"anon"}';
select essai.refuse('une tablette ne réserve pas elle-même',
  $q$select public.seance_atelier_reserver('ESSAI', '00000000-0000-0000-0000-0000000000b1', 'quiz', 'opus', 10)$q$);
select essai.refuse('une tablette ne solde pas', $q$select public.seance_atelier_solder(gen_random_uuid(), 'annule', 0)$q$);
select essai.refuse('une tablette ne lit pas les demandes', 'select * from public.seance_atelier_demandes');
reset role;
set role authenticated;
select essai.refuse('le gestionnaire ne réserve pas non plus à la main',
  $q$select public.seance_atelier_reserver('ESSAI', '00000000-0000-0000-0000-0000000000b1', 'quiz', 'opus', 10)$q$);
reset role;

-- ---------- 064 : les refus ----------
create or replace function essai.demander(p uuid, c integer default 100000) returns jsonb language sql as
  $$ select public.seance_atelier_reserver('essai', p, 'quiz', 'opus', c) $$;
\set b1 '''00000000-0000-0000-0000-0000000000b1'''
\set b2 '''00000000-0000-0000-0000-0000000000b2'''

select essai.verifier('atelier pas ouvert : FERME', essai.demander(:b1)->>'refus' = 'FERME');
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
select public.seance_piloter('ESSAI', 'etat', '{"etape":"atelier","patch":{"ouvert":true,"debut":0,"budget":0.5,"essais":2}}') is null;
reset role;
select essai.verifier('ouvert, mais la séance est à l''accueil : ETAPE', essai.demander(:b1)->>'refus' = 'ETAPE');
set role authenticated;
select public.seance_piloter('ESSAI', 'etape', '{"id":"atelier"}') is null;
reset role;
select essai.verifier('salle inconnue : INCONNU',
  public.seance_atelier_reserver('AUTRE', :b1, 'quiz', 'opus', 10)->>'refus' = 'INCONNU');
select essai.verifier('tablette jamais vue : INCONNU',
  essai.demander('00000000-0000-0000-0000-0000000000ff')->>'refus' = 'INCONNU');
select essai.refuse('coût négatif refusé', $q$select essai.demander('00000000-0000-0000-0000-0000000000b1', -1)$q$);
select essai.refuse('tâche mal formée refusée',
  $q$select public.seance_atelier_reserver('ESSAI', '00000000-0000-0000-0000-0000000000b1', 'Tâche libre !', 'opus', 10)$q$);

select essai.verifier('première demande acceptée, il en reste une', essai.demander(:b1)->>'reste' = '1');
select essai.verifier('une seconde pendant la première : ENCOURS', essai.demander(:b1)->>'refus' = 'ENCOURS');
select public.seance_atelier_solder(id, 'fini', 20000, 900, 700) from public.seance_atelier_demandes where etat = 'cours';
select essai.verifier('le coût réel remplace le coût maximal',
  (select cout = 20000 and jetons_lus = 900 and jetons_ecrits = 700 and etat = 'fini' from public.seance_atelier_demandes));
select public.seance_atelier_solder(id, 'annule', 0) from public.seance_atelier_demandes;
select essai.verifier('une demande soldée ne se solde pas deux fois', (select cout = 20000 from public.seance_atelier_demandes));
select essai.verifier('deuxième essai accepté, plus aucun ensuite', essai.demander(:b1)->>'reste' = '0');
select public.seance_atelier_solder(id, 'annule', 0) from public.seance_atelier_demandes where etat = 'cours';
select essai.verifier('une panne (annulée) ne coûte ni essai ni argent', essai.demander(:b1)->>'reste' = '0');
select public.seance_atelier_solder(id, 'fini', 30000) from public.seance_atelier_demandes where etat = 'cours';
select essai.verifier('essais épuisés : ESSAIS', essai.demander(:b1)->>'refus' = 'ESSAIS');
select essai.verifier('une autre tablette garde les siens', essai.demander(:b2)->>'reste' = '1');
select public.seance_atelier_solder(id, 'fini', 200000) from public.seance_atelier_demandes where etat = 'cours';
select essai.verifier('le budget s''arrête avant le dépassement : BUDGET', essai.demander(:b2, 250001)->>'refus' = 'BUDGET');
select essai.verifier('… et prend la demande qui le vide exactement', essai.demander(:b2, 250000) ? 'id');
insert into public.seance_participants (salle, participant) values ('ESSAI', '00000000-0000-0000-0000-0000000000b3');
select essai.verifier('tout est réservé, rien n''est perdu : FILE, pas BUDGET',
  essai.demander('00000000-0000-0000-0000-0000000000b3', 1000)->>'refus' = 'FILE');
select public.seance_atelier_solder(id, 'fini', 40000) from public.seance_atelier_demandes where etat = 'cours';
select essai.verifier('la différence est rendue : la même demande passe',
  essai.demander('00000000-0000-0000-0000-0000000000b3', 1000) ? 'id');
select public.seance_atelier_solder(id, 'annule', 0) from public.seance_atelier_demandes where etat = 'cours';
-- retour à l'état d'avant : 250 000 en cours pour b2
update public.seance_atelier_demandes set etat = 'cours', cout = 250000 where participant = :b2 and cout = 40000;

-- Une coupure : la demande « en cours » depuis 5 minutes est close et garde son coût
update public.seance_atelier_demandes set cree_le = now() - interval '5 minutes' where etat = 'cours';
select essai.verifier('après une coupure, la tablette n''est pas bloquée', coalesce(essai.demander(:b2, 0)->>'refus', '') <> 'ENCOURS');
select essai.verifier('… et le coût maximal est gardé',
  (select count(*) = 1 from public.seance_atelier_demandes where cout = 250000 and etat = 'fini'));

-- Remettre à zéro le compteur : « debut » fait repartir essais et budget
select public.seance_piloter('ESSAI', 'etat', jsonb_build_object('etape', 'atelier', 'patch',
  jsonb_build_object('debut', (extract(epoch from clock_timestamp()) * 1000)::bigint))) is null;
select essai.verifier('un nouveau départ rend les essais et le budget', essai.demander(:b1) ? 'id');

-- Bornes : un budget démesuré est ramené à 100 $, un nombre d'essais à 10
select public.seance_piloter('ESSAI', 'etat', '{"etape":"atelier","patch":{"budget":100000,"essais":500}}') is null;
select public.seance_atelier_solder(id, 'fini', 0) from public.seance_atelier_demandes where etat = 'cours';
insert into public.seance_atelier_demandes (salle, participant, tache, modele, etat, cout)
  select 'ESSAI', gen_random_uuid(), 'quiz', 'fable', 'fini', 5000000 from generate_series(1, 20);
select essai.verifier('jamais plus de 100 $, quoi que dise l''écran', essai.demander(:b2, 1)->>'refus' = 'BUDGET');

-- Loïc passe à la suite sans fermer l'atelier
select public.seance_piloter('ESSAI', 'etape', '{"id":"retours"}') is null;
select essai.verifier('étape suivante, atelier resté ouvert : ETAPE', essai.demander(:b2, 0)->>'refus' = 'ETAPE');
select public.seance_piloter('ESSAI', 'etape', '{"id":"atelier"}') is null;
select essai.verifier('… et de retour à l''étape, l''atelier reprend', essai.demander(:b2, 0)->>'refus' is distinct from 'ETAPE');

-- Salle fermée : plus rien
select public.seance_piloter('ESSAI', 'fermer') is null;
select essai.verifier('salle fermée : FERME', essai.demander(:b2, 0)->>'refus' = 'FERME');
select essai.verifier('aucune colonne ne peut contenir un document ou une réponse',
  (select string_agg(column_name, ',' order by ordinal_position) from information_schema.columns
    where table_schema = 'public' and table_name = 'seance_atelier_demandes')
  = 'id,salle,participant,tache,modele,etat,cout,jetons_lus,jetons_ecrits,cree_le,fini_le,jetons_prevus');

-- ---------- 065 : la part de tokens de chaque tablette ----------
delete from public.seance_atelier_demandes;
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
select public.seance_piloter('ESSAI', 'ouvrir') is null;
select public.seance_piloter('ESSAI', 'etat', '{"etape":"atelier","patch":{"ouvert":true,"debut":0,"budget":50,"essais":10}}') is null;
reset role;
create or replace function essai.tokens(p uuid, j integer) returns jsonb language sql as
  $$ select public.seance_atelier_reserver('essai', p, 'quiz', 'opus', 1000, j) $$;
select essai.verifier('sans réglage, la part est de 25 000', (essai.tokens(:b1, 4750)->>'jetons')::int = 25000);
select public.seance_atelier_solder(id, 'fini', 1000, 12000, 6000) from public.seance_atelier_demandes where etat = 'cours';
select essai.verifier('trop pour ce qui reste : JETONS, et ce qui reste est dit',
  essai.tokens(:b1, 7001) = '{"refus":"JETONS","jetons":7000}'::jsonb);
select essai.verifier('ce qui rentre tout juste est accepté', (essai.tokens(:b1, 7000)->>'jetons')::int = 7000);
update public.seance_atelier_demandes set cree_le = now() - interval '5 minutes' where etat = 'cours';
select essai.verifier('une demande coupée garde ses tokens probables', essai.tokens(:b1, 1) = '{"refus":"JETONS","jetons":0}'::jsonb);
select essai.verifier('une autre tablette garde sa part entière', (essai.tokens(:b2, 4750)->>'jetons')::int = 25000);
select public.seance_atelier_solder(id, 'annule', 0) from public.seance_atelier_demandes where etat = 'cours';
select essai.verifier('une demande annulée ne prend rien', (essai.tokens(:b2, 0)->>'jetons')::int = 25000);
select public.seance_atelier_solder(id, 'annule', 0) from public.seance_atelier_demandes where etat = 'cours';
select public.seance_piloter('ESSAI', 'etat', '{"etape":"atelier","patch":{"jetons":40000}}') is null;
select essai.verifier('le conducteur agrandit la part : ça repart', (essai.tokens(:b1, 4750)->>'jetons')::int = 15000);
select public.seance_atelier_solder(id, 'annule', 0) from public.seance_atelier_demandes where etat = 'cours';
select public.seance_piloter('ESSAI', 'etat', '{"etape":"atelier","patch":{"jetons":9999999}}') is null;
select essai.verifier('jamais plus de 200 000, quoi que dise l''écran', (essai.tokens(:b2, 1)->>'jetons')::int = 200000);
select public.seance_atelier_solder(id, 'annule', 0) from public.seance_atelier_demandes where etat = 'cours';
select essai.refuse('tokens négatifs refusés', $q$select essai.tokens('00000000-0000-0000-0000-0000000000b2', -1)$q$);
select essai.verifier('l''appel à cinq arguments marche encore',
  public.seance_atelier_reserver('ESSAI', :b2, 'quiz', 'opus', 10) ? 'id');
set role anon;
set request.jwt.claims = '{"role":"anon"}';
select essai.refuse('une tablette ne réserve toujours pas elle-même',
  $q$select public.seance_atelier_reserver('ESSAI', '00000000-0000-0000-0000-0000000000b1', 'quiz', 'opus', 10, 10)$q$);

-- ---------- 065 : le tri des mots ----------
select essai.refuse('une tablette ne trie pas', 'select public.seance_tri_reserver(10, 100)');
select essai.refuse('une tablette ne lit pas les dépenses du tri', 'select * from public.seance_tri_appels');
reset role;
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}';
select essai.refuse('un autre enseignant ne trie pas', 'select public.seance_tri_reserver(10, 100)');
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
select essai.verifier('le gestionnaire trie, il reste presque 25 $', (public.seance_tri_reserver(10, 2000)->>'reste')::numeric = 24.998);
select essai.refuse('… mais ne solde pas à la main', $q$select public.seance_tri_solder(gen_random_uuid(), 'annule', 0)$q$);
select essai.refuse('… ni n''efface le carnet', 'delete from public.seance_tri_appels');
select essai.refuse('plus de 400 mots : refusé', 'select public.seance_tri_reserver(401, 100)');
select essai.refuse('un coût négatif : refusé', 'select public.seance_tri_reserver(10, -5)');
select essai.verifier('trois à la fois', (public.seance_tri_reserver(1, 0) ? 'id') and (public.seance_tri_reserver(1, 0) ? 'id'));
select essai.verifier('… la quatrième attend : FILE', public.seance_tri_reserver(1, 0)->>'refus' = 'FILE');
reset role;
select essai.verifier('la fonction Edge peut solder',
  has_function_privilege('service_role', 'public.seance_tri_solder(uuid, text, integer, integer, integer)', 'execute'));
select public.seance_tri_solder(id, 'fini', 900, 1200, 800) from (select unnest(array(select id from public.seance_tri_appels)) as id) x;
select essai.verifier('le coût réel remplace le coût probable',
  (select count(*) = 3 and sum(cout) = 2700 and bool_and(etat = 'fini' and jetons_lus = 1200) from public.seance_tri_appels));
insert into public.seance_tri_appels (mots, etat, cout) select 1, 'fini', 5000000 from generate_series(1, 4);
insert into public.seance_tri_appels (mots, etat, cout) values (1, 'fini', 4990000);
set role authenticated;
select essai.verifier('25 $ et pas un de plus : BUDGET', public.seance_tri_reserver(1, 7301)->>'refus' = 'BUDGET');
select essai.verifier('… et le dernier sou passe', public.seance_tri_reserver(1, 7300) ? 'id');
reset role;
select essai.verifier('le carnet du tri ne peut contenir aucun mot',
  (select string_agg(column_name || ' ' || data_type, ',' order by ordinal_position) from information_schema.columns
    where table_schema = 'public' and table_name = 'seance_tri_appels')
  = 'id uuid,mots integer,etat text,cout integer,jetons_lus integer,jetons_ecrits integer,cree_le timestamp with time zone,fini_le timestamp with time zone');
