-- Essais du 058 (référent, titre, propositions, versions, main de l'enseignant).
-- Joués par pen-base.py APRÈS les essais du 057, dont ils reprennent l'état :
-- PC 1 vide ; SVT 1 = Opale (1re arrivée), Quartz, Halite (placée) ;
-- problématique de SVT 1 écrite par Quartz ; groupes fermés.

-- 1. Le référent : Opale, première arrivée de SVT 1.
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e5"}';
select public.t_vrai((public.pen_etat()->'moi'->>'referent')::boolean, 'Opale référente');
select public.t_vrai(public.pen_etat()->'groupes'->5->>'referent' = 'Opale', 'pseudo du référent visible');
select public.t_vrai(jsonb_array_length(public.pen_etat()->'groupes'->5->'versions') = 1, 'problématique du 057 reprise en version');
select public.t_vrai(not (public.pen_etat()->'groupes'->0 ? 'propositions'), 'pas de propositions des autres groupes');
select public.t_vrai(public.pen_titre('Lentilles et couleurs')->'groupes'->5->>'titre' = 'Lentilles et couleurs', 'titre par la référente');
select public.t_erreur('select public.pen_titre(repeat(''x'', 81))', 'TEXTE_TROP_LONG');

-- 2. Quartz, simple membre : propose, toujours (groupes fermés).
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e1"}';
select public.t_vrai(not (public.pen_etat()->'moi'->>'referent')::boolean, 'Quartz pas référent');
select public.t_erreur('select public.pen_titre(''Autre'')', 'REFERENT_SEUL');
select public.t_erreur('select public.pen_problematique(''Autre'')', 'REFERENT_SEUL');
select public.t_erreur('select public.pen_proposer(''x'', ''y'')', 'CHAMP_INVALIDE');
select public.t_erreur('select public.pen_proposer(''idee'', ''   '')', 'TEXTE_VIDE');
select public.pen_proposer('titre', 'Les lentilles sous filtres') is not null;
select public.t_vrai(jsonb_array_length(public.pen_proposer('idee', 'Mesurer la tige au pied à coulisse')->'groupes'->5->'propositions') = 2, '2 propositions');
-- il retire son idée
select public.t_vrai(jsonb_array_length(public.pen_retirer_proposition(
  (select (x->>'id')::bigint from jsonb_array_elements(public.pen_etat()->'groupes'->5->'propositions') x where x->>'champ' = 'idee'))
  ->'groupes'->5->'propositions') = 1, 'proposition retirée');

-- 3. Opale retient le titre proposé, puis revient en arrière.
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e5"}';
select public.t_vrai(public.pen_traiter_proposition(
  (public.pen_etat()->'groupes'->5->'propositions'->0->>'id')::bigint, 'retenue')
  ->'groupes'->5->>'titre' = 'Les lentilles sous filtres', 'proposition retenue = titre en place');
select public.t_vrai(public.pen_etat()->'groupes'->5->'propositions'->0->>'statut' = 'retenue', 'statut retenue');
select public.t_vrai(public.pen_restaurer(
  (select (x->>'id')::bigint from jsonb_array_elements(public.pen_etat()->'groupes'->5->'versions') x where x->>'texte' = 'Lentilles et couleurs'))
  ->'groupes'->5->>'titre' = 'Lentilles et couleurs', 'version rétablie');
select public.t_vrai(public.pen_traiter_proposition(
  (public.pen_etat()->'groupes'->5->'propositions'->0->>'id')::bigint, 'nouvelle')
  ->'groupes'->5->'propositions'->0->>'statut' = 'nouvelle', 'proposition remise en attente');
-- elle passe la main à Quartz
select public.t_erreur('select public.pen_transmettre(''Personne'')', 'MEMBRE_INCONNU');
select public.t_vrai(public.pen_transmettre('quartz')->'groupes'->5->>'referent' = 'Quartz', 'main passée');
select public.t_erreur('select public.pen_titre(''Encore'')', 'REFERENT_SEUL');

-- 4. Galène, sans groupe, ne voit pas les propositions de SVT 1.
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e4"}';
select public.t_vrai(not (public.pen_etat()->'groupes'->5 ? 'propositions'), 'sans groupe : rien');
select public.t_erreur('select public.pen_proposer(''idee'', ''x'')', 'PAS_DE_GROUPE');

-- 5. L'enseignant a la main sur tout.
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f1"}';
select set_config('t.svt1', public.pen_etat_prof('ES1R02')->'groupes'->5->>'id', false) is not null;
select public.t_vrai(public.pen_etat_prof('ES1R02')->'groupes'->0 ? 'propositions', 'l''enseignant voit tout');
select public.t_vrai(public.pen_prof_ecrire('ES1R02', current_setting('t.svt1')::uuid, 'problematique', 'Version du professeur')
  ->'groupes'->5->'versions'->0->>'par' = 'enseignant', 'écrit par l''enseignant');
select public.t_vrai(public.pen_prof_referent('ES1R02', current_setting('t.svt1')::uuid,
  (select (x->>'eleve_id')::uuid from jsonb_array_elements(public.pen_etat_prof('ES1R02')->'eleves') x where x->>'pseudo' = 'Halite'))
  ->'groupes'->5->>'referent' = 'Halite', 'référent désigné');
select public.t_erreur(format('select public.pen_prof_groupe(''ES1R02'', %L::uuid, null, null, null, 2)', current_setting('t.svt1')), 'PLACES_INVALIDES');
select public.t_vrai((public.pen_prof_groupe('ES1R02', current_setting('t.svt1')::uuid, 'SVT A', null, null, 3)
  ->'groupes'->5->>'places')::int = 3, 'places réglées');
select public.t_vrai(jsonb_array_length(public.pen_prof_ajouter_groupe('ES1R02', 'svt')->'groupes') = 10, 'groupe ajouté');
select public.t_vrai(jsonb_array_length(public.pen_prof_supprimer_groupe('ES1R02',
  (public.pen_etat_prof('ES1R02')->'groupes'->9->>'id')::uuid)->'groupes') = 9, 'groupe vide supprimé');
select public.t_erreur(format('select public.pen_prof_supprimer_groupe(''ES1R02'', %L::uuid)', current_setting('t.svt1')), 'GROUPE_NON_VIDE');
select public.t_vrai(jsonb_array_length(public.pen_prof_proposition('ES1R02',
  (public.pen_etat_prof('ES1R02')->'groupes'->5->'propositions'->0->>'id')::bigint, 'supprimer')
  ->'groupes'->5->'propositions') = 0, 'proposition supprimée');
select public.t_vrai((select x->>'discipline' = 'svt' from jsonb_array_elements(public.pen_prof_matiere('ES1R02',
  (select (x->>'eleve_id')::uuid from jsonb_array_elements(public.pen_etat_prof('ES1R02')->'eleves') x where x->>'pseudo' = 'Galene'), 'svt')->'eleves') x
  where x->>'pseudo' = 'Galene'), 'matière réglée');
-- une autre enseignante ne touche pas à la 1re 2, crée les groupes de sa classe
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f2"}';
select public.t_erreur(format('select public.pen_prof_ecrire(''ES1R02'', %L::uuid, ''titre'', ''x'')', current_setting('t.svt1')), 'CLASSE_INCONNUE');
select public.t_vrai(jsonb_array_length(public.pen_prof_creer_groupes('ES1R05')->'groupes') = 9, '9 groupes en 1re 5');
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e6"}';
select public.t_vrai(jsonb_array_length(public.pen_etat()->'groupes') = 9, 'Jaspe voit les groupes de la 1re 5');

-- 6. Le référent part : le suivant prend la main ; le groupe vidé repart à neuf.
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f1"}';
select public.pen_regler('ES1R02', true) is not null;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e2"}';
select public.pen_quitter() is not null;                     -- Halite, référente, part
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e1"}';
select public.t_vrai(public.pen_etat()->'groupes'->5->>'referent' = 'Opale', 'la plus ancienne reprend la main');
select public.pen_quitter() is not null;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e5"}';
select public.t_vrai(public.pen_quitter()->'groupes'->5->>'titre' is null, 'groupe vidé : titre effacé');
reset role;
select public.t_vrai((select count(*) = 0 from public.pen_versions v join public.pen_groupes g on g.id = v.groupe_id where g.nom = 'SVT A'), 'versions effacées');
select public.t_vrai((select count(*) > 0 from public.pen_journal where action like 'titre%'), 'le journal garde les titres');

select 'pen 058 : tous les essais passent' as bilan;
