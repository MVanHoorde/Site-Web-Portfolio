-- Essais du 071 : retours de l'enseignant, fiche de pré-projet.
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e1"}';
select public.pen_rejoindre((public.pen_etat()->'groupes'->0->>'id')::uuid) is not null;
select public.pen_problematique('Une balle froide rebondit-elle moins haut ?') is not null;
select set_config('t.g1', public.pen_etat()->'groupes'->0->>'id', false);
select public.t_vrai(public.pen_fiche(E'H1\nH2', 'Dix lâchers', null)->'groupes'->0->'fiche'->>'hypotheses' = E'H1\nH2', 'fiche écrite, retours à la ligne gardés');
select public.t_erreur('select public.pen_fiche(repeat(''x'',1501), null, null)', 'TEXTE_TROP_LONG');
select public.t_erreur(format('select public.pen_prof_retour(''ES1R02'', %L::uuid, ''valide'', null)', current_setting('t.g1')), 'CLASSE_INCONNUE');
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e2"}';
select public.pen_rejoindre(current_setting('t.g1')::uuid) is not null;
select public.t_erreur('select public.pen_fiche(''x'', null, null)', 'REFERENT_SEUL');
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f1"}';
select public.t_erreur(format('select public.pen_prof_retour(''ES1R02'', %L::uuid, ''a_revoir'', '' '')', current_setting('t.g1')), 'TEXTE_VIDE');
select public.t_vrai(public.pen_prof_retour('ES1R02', current_setting('t.g1')::uuid, 'a_revoir', 'Combien de degrés ?')
  ->'groupes'->0->'retours'->0->>'problematique' like 'Une balle%', 'retour daté avec la problématique du moment');
select public.t_vrai(jsonb_array_length(public.pen_prof_retour('ES1R02', current_setting('t.g1')::uuid, 'valide', null)->'groupes'->0->'retours') = 2, 'validé sans texte');
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f2"}';
select public.t_erreur(format('select public.pen_prof_retour(''ES1R02'', %L::uuid, ''valide'', null)', current_setting('t.g1')), 'CLASSE_INCONNUE');
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e2"}';
select public.t_vrai(public.pen_etat()->'groupes'->0->'retours'->0->>'statut' = 'valide', 'un membre lit les retours');
select public.t_vrai(not (public.pen_etat()->'groupes'->1 ? 'retours') and not (public.pen_etat()->'groupes'->1 ? 'fiche'), 'pas ceux des autres groupes');
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f1"}';
select public.t_vrai(jsonb_array_length(public.pen_prof_retour_supprimer('ES1R02',
  (public.pen_etat_prof('ES1R02')->'groupes'->0->'retours'->0->>'id')::bigint)->'groupes'->0->'retours') = 1, 'retour retiré');
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e1"}';
select public.pen_quitter() is not null;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e2"}';
select public.pen_quitter() is not null;
reset role;
select public.t_vrai((select count(*) = 0 from public.pen_retours) and (select count(*) = 0 from public.pen_fiches), 'groupe vidé : tout repart à neuf');
select public.t_vrai((select count(*) > 0 from public.pen_journal where action = 'fiche de pré-projet'), 'le journal garde la fiche');
select 'pen 071 : tous les essais passent' as bilan;
