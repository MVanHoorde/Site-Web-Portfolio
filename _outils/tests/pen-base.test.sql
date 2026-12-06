-- Essais du 057 (PEN ES 1re, groupes). Lancé par pen-base.py.
-- Toute ligne « ÉCHEC » fait échouer le banc.

-- Deux aides, exécutées avec le rôle de l'appelant.
create function public.t_erreur(p_sql text, p_attendu text) returns void language plpgsql as $$
declare m text;
begin
  begin execute p_sql; m := 'aucune erreur';
  exception when others then m := sqlerrm; end;
  if m not like p_attendu then raise exception 'ÉCHEC : % → « % » au lieu de « % »', p_sql, m, p_attendu; end if;
end $$;
create function public.t_vrai(p boolean, p_msg text) returns void language plpgsql as $$
begin if p is not true then raise exception 'ÉCHEC : %', p_msg; end if; end $$;
grant execute on function public.t_erreur(text, text), public.t_vrai(boolean, text) to anon, authenticated;

-- 0. Anonyme : rien.
set role anon;
select public.t_erreur('select public.pen_etat()', 'permission denied%');
reset role;

-- 1. Quartz (1re 2) : 9 groupes, ouverts, pas encore de choix.
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e1"}';
select public.t_vrai(jsonb_array_length(public.pen_etat()->'groupes') = 9, '9 groupes');
select public.t_vrai((public.pen_etat()->>'ouverts')::boolean, 'groupes ouverts');
select public.t_vrai(public.pen_etat()->'moi' = 'null'::jsonb, 'pas encore de choix');
select public.t_vrai(public.pen_etat()::text not like '%eleve_id%', 'aucun identifiant interne côté élève');
select public.t_erreur('select * from public.pen_groupes', 'permission denied%');
select public.t_erreur('select public.pen_choisir(''maths'')', 'MATIERE_INVALIDE');
-- choisir sa matière, sans groupe
select public.t_vrai(public.pen_choisir('pc')->'moi'->>'discipline' = 'pc', 'matière choisie');
select public.t_vrai(public.pen_choisir('svt')->'moi'->>'discipline' = 'svt', 'matière changée sans groupe');
-- rejoindre PC 1 : la matière suit le groupe
select public.t_vrai(public.pen_rejoindre((public.pen_etat()->'groupes'->0->>'id')::uuid)->'moi'->>'discipline' = 'pc',
                     'la matière suit le groupe');
select public.t_vrai(public.pen_problematique('  Le sucre fond-il plus vite dans l''eau chaude ?  ')
                     ->'groupes'->0->>'problematique' = 'Le sucre fond-il plus vite dans l''eau chaude ?', 'problématique écrite');
select public.t_erreur('select public.pen_problematique(repeat(''x'', 401))', 'TEXTE_TROP_LONG');
select public.t_erreur('select public.pen_choisir(''svt'')', 'QUITTE_TON_GROUPE');

-- 2. Halite, Pyrite, Galène remplissent PC 1 ; Opale trouve porte close.
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e2"}';
select public.t_erreur('select public.pen_problematique(''x'')', 'PAS_DE_GROUPE');
select public.pen_rejoindre((public.pen_etat()->'groupes'->0->>'id')::uuid) is not null;
select public.t_vrai(public.pen_etat()->'groupes'->0->>'maj_par' = 'Quartz', 'on voit qui a écrit');
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e3"}';
select public.pen_rejoindre((public.pen_etat()->'groupes'->0->>'id')::uuid) is not null;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e4"}';
select public.pen_rejoindre((public.pen_etat()->'groupes'->0->>'id')::uuid) is not null;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e5"}';
select public.t_erreur('select public.pen_rejoindre((public.pen_etat()->''groupes''->0->>''id'')::uuid)', 'GROUPE_COMPLET');
select public.t_vrai(jsonb_array_length(public.pen_etat()->'groupes'->0->'membres') = 4, '4 membres');
select public.t_vrai(public.pen_etat()->'groupes'->0->'membres'->0->>'pseudo' = 'Quartz', 'ordre d''arrivée');
select public.t_vrai(public.pen_etat()->'groupes'->0->'membres'->0->>'moi' = 'false', 'moi = faux pour les autres');
-- Opale rejoint SVT 1
select public.t_vrai(public.pen_rejoindre((public.pen_etat()->'groupes'->5->>'id')::uuid)->'moi'->>'discipline' = 'svt', 'SVT 1');

-- 3. Quartz passe en SVT 1 : PC 1 garde sa problématique (3 membres restent).
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e1"}';
select public.pen_rejoindre((public.pen_etat()->'groupes'->5->>'id')::uuid) is not null;
select public.t_vrai(jsonb_array_length(public.pen_etat()->'groupes'->0->'membres') = 3, 'PC 1 à 3');
select public.t_vrai(public.pen_etat()->'groupes'->0->>'problematique' is not null, 'problématique gardée');
-- les trois autres partent : la problématique s'efface
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e2"}';
select public.pen_quitter() is not null;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e3"}';
select public.pen_quitter() is not null;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e4"}';
select public.t_vrai(public.pen_quitter()->'groupes'->0->>'problematique' is null, 'groupe vidé, problématique effacée');
select public.t_vrai(public.pen_etat()->'moi'->>'discipline' = 'pc', 'la matière reste après départ');

-- 4. Une autre classe ne voit rien de la 1re 2, et n'y entre pas.
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e6"}';
select public.t_vrai(jsonb_array_length(public.pen_etat()->'groupes') = 0, '1re 5 : pas de groupes');
reset role;
select set_config('t.pc1', (select g.id::text from public.pen_groupes g join public.classes c on c.id = g.classe_id
                            where c.code = 'ES1R02' and numero = 1), false) is not null;
set role authenticated;
select public.t_erreur(format('select public.pen_rejoindre(%L::uuid)', current_setting('t.pc1')), 'GROUPE_INCONNU');
-- un élève de SNT n'a pas de classe d'ES de 1re
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e7"}';
select public.t_erreur('select public.pen_etat()', 'PAS_DE_CLASSE_ES1');

-- 5. L'enseignante de la 1re 5 ne voit pas la 1re 2.
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f2"}';
select public.t_erreur('select public.pen_etat_prof(''ES1R02'')', 'CLASSE_INCONNUE');
select public.t_erreur('select public.pen_regler(''ES1R02'', false)', 'CLASSE_INCONNUE');

-- 6. Loïc ferme : plus de mouvement, la problématique s'écrit toujours.
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f1"}';
select public.t_vrai((select count(*) = 1 from public.pen_mes_classes() where code = 'ES1R02' and nb_groupes = 9), 'mes classes');
select public.t_vrai(not (public.pen_regler('es1r02', false)->>'ouverts')::boolean, 'fermé');
select public.t_vrai(jsonb_array_length(public.pen_etat_prof('ES1R02')->'eleves') = 5, 'les 5 élèves de la 1re 2');
select public.t_vrai(public.pen_etat_prof('ES1R02')::text like '%eleve_id%', 'identifiants côté enseignant');
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e1"}';
select public.t_erreur('select public.pen_quitter()', 'GROUPES_FERMES');
select public.t_erreur('select public.pen_choisir(''pc'')', 'GROUPES_FERMES');
select public.t_vrai(public.pen_problematique('La lumière verte freine-t-elle la germination ?')
                     ->'groupes'->5->>'problematique' like 'La lumière verte%', 'problématique groupes fermés');
-- 7. L'enseignant place Halite (sans groupe) dans SVT 1, groupes fermés.
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f1"}';
select public.t_vrai(jsonb_array_length(
  public.pen_placer('ES1R02',
    (select (x->>'eleve_id')::uuid from jsonb_array_elements(public.pen_etat_prof('ES1R02')->'eleves') x where x->>'pseudo' = 'Halite'),
    (public.pen_etat_prof('ES1R02')->'groupes'->5->>'id')::uuid)->'groupes'->5->'membres') = 3, 'placé par l''enseignant');
select public.t_vrai((select count(*) >= 10 from public.pen_journal_prof('ES1R02')), 'journal');
select public.t_vrai((select count(*) = 1 from public.pen_journal_prof('ES1R02') where action = 'ferme les groupes'), 'fermeture journalisée');
reset role;

select 'pen : tous les essais passent' as bilan;
