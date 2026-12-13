-- ============================================================
--  Banc d'essai du 062 (la mise libre) — Postgres LOCAL.
--  Lancé par python _outils/tests/quiz-base.py après les autres essais.
--  Contrôles :
--   · l'option « mise » éteint le pari de confiance ;
--   · à la première question, rien à miser : la mise est ramenée à 0 ;
--   · une mise au-delà du score est ramenée au score ;
--   · juste : + 25 % de la mise ; faux : la mise perdue, entière ;
--   · indice : gains (bonus compris) divisés par deux, mise perdue entière ;
--   · réponse partielle : points partiels gardés, mise perdue ;
--   · l'élève lit l'option, sa mise, la mise de sa correction ;
--     l'écran projeté lit la mise de chaque réponse ;
--   · sans l'option, p_mise ne compte pas ; l'appel à 4 paramètres
--     marche toujours ; une seule fonction quiz_repondre.
-- ============================================================
\set ON_ERROR_STOP on
\set QUIET on

reset role;
do $$
begin
  if (select count(*) from pg_proc where proname = 'quiz_repondre' and pronamespace = 'public'::regnamespace) <> 1 then
    raise exception 'ÉCHEC : plusieurs fonctions quiz_repondre (ambiguïté pour PostgREST)';
  end if;
end $$;

set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
do $$ begin perform set_config('banc.quiz', public.quiz_importer($j${"slug":"essai-mise","titre":"Mise","salle":"MSMSMS",
  "questions":[
    {"type":"vf","enonce":"Première question.","correct":[0],"temps":60},
    {"type":"vf","enonce":"Deuxième, avec indice.","correct":[0],"temps":60,"indice":"Pense au cours."},
    {"type":"assoc","enonce":"Relie.","temps":60,"paires":[["a","1"],["b","2"],["c","3"],["d","4"]]},
    {"type":"vf","enonce":"Quatrième.","correct":[0],"temps":60}
  ]}$j$::jsonb)::text, false); end $$;
-- on coche les deux : la mise l'emporte, le pari s'éteint
do $$ begin perform set_config('banc.partie', public.quiz_lancer(current_setting('banc.quiz')::uuid, 'Banc mise', '{"pari":true,"mise":true}')->>'id', false); end $$;
do $$
begin
  if (select options from public.quiz_parties where id = current_setting('banc.partie')::uuid) <> '{"pari":false,"mise":true}'::jsonb then
    raise exception 'ÉCHEC : options de la partie : %', (select options from public.quiz_parties where id = current_setting('banc.partie')::uuid);
  end if;
end $$;
do $$ begin perform set_config('banc.pin', (select pin from public.quiz_parties where id = current_setting('banc.partie')::uuid), false); end $$;
do $$ begin perform public.quiz_piloter(current_setting('banc.partie')::uuid, 'question', 0); end $$;
reset role;

set role anon;
set request.jwt.claims = '{"role":"anon"}';
do $$ begin perform set_config('banc.a', public.quiz_rejoindre(current_setting('banc.pin'), 'Mise juste indice')->>'jeton', false); end $$;
do $$ begin perform set_config('banc.b', public.quiz_rejoindre(current_setting('banc.pin'), 'Mise perdue')->>'jeton', false); end $$;
do $$ begin perform set_config('banc.c', public.quiz_rejoindre(current_setting('banc.pin'), 'Mise partielle')->>'jeton', false); end $$;
do $$
declare e jsonb;
begin
  e := public.quiz_etat(current_setting('banc.a')::uuid);
  if (e->>'mise') is distinct from 'true' or (e->>'pari') is distinct from 'false' then
    raise exception 'ÉCHEC : l''élève ne lit pas l''option : mise %, pari %', e->>'mise', e->>'pari';
  end if;
  -- question 1 : rien à miser ; une mise demandée est ramenée à 0
  perform public.quiz_repondre(current_setting('banc.a')::uuid, 0, '{"choix":[0]}', false, 500);
  -- l'appel à quatre paramètres (ancien téléphone) marche toujours
  perform public.quiz_repondre(current_setting('banc.b')::uuid, 0, '{"choix":[0]}', false);
  perform public.quiz_repondre(current_setting('banc.c')::uuid, 0, '{"choix":[0]}');
end $$;
reset role;
do $$
begin
  if exists (select 1 from public.quiz_reponses where partie_id = current_setting('banc.partie')::uuid and idx = 0
              and (mise <> 0 or points <> public.quiz_points(true, temps_ms, 60000, false))) then
    raise exception 'ÉCHEC : à la première question, une mise a compté';
  end if;
end $$;

-- question 2 (avec indice)
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
do $$ begin perform public.quiz_piloter(current_setting('banc.partie')::uuid, 'question', 1); end $$;
reset role;
set role anon;
set request.jwt.claims = '{"role":"anon"}';
do $$
declare e jsonb;
begin
  perform public.quiz_indice(current_setting('banc.a')::uuid, 1);
  -- A mise bien plus que son score : ramenée au score
  perform public.quiz_repondre(current_setting('banc.a')::uuid, 1, '{"choix":[0]}', false, 1000000);
  perform public.quiz_repondre(current_setting('banc.b')::uuid, 1, '{"choix":[1]}', false, 100);
  -- une mise négative ne compte pas
  perform public.quiz_repondre(current_setting('banc.c')::uuid, 1, '{"choix":[0]}', false, -50);
  e := public.quiz_etat(current_setting('banc.b')::uuid);
  if (e->>'ma_mise')::integer is distinct from 100 then raise exception 'ÉCHEC : ma_mise absente ou fausse : %', e->>'ma_mise'; end if;
end $$;
reset role;
do $$
declare
  x record;
  avoir integer;
  attendu integer;
begin
  for x in select j.pseudo, r.joueur_id, r.points, r.temps_ms, r.mise, r.indice
             from public.quiz_reponses r join public.quiz_joueurs j on j.id = r.joueur_id
            where r.partie_id = current_setting('banc.partie')::uuid and r.idx = 1 loop
    select points into avoir from public.quiz_reponses where joueur_id = x.joueur_id and idx = 0;
    attendu := case x.pseudo
      when 'Mise juste indice' then round((public.quiz_points(true, x.temps_ms, 60000, false) + round(avoir * 0.25)) / 2.0)::integer
      when 'Mise perdue'       then -100
      when 'Mise partielle'    then public.quiz_points(true, x.temps_ms, 60000, false) end;
    if x.points <> attendu then raise exception 'ÉCHEC : % : % points, attendu %', x.pseudo, x.points, attendu; end if;
    if x.pseudo = 'Mise juste indice' and x.mise <> avoir then
      raise exception 'ÉCHEC : la mise n''est pas ramenée au score : % au lieu de %', x.mise, avoir;
    end if;
    if x.pseudo = 'Mise partielle' and x.mise <> 0 then raise exception 'ÉCHEC : une mise négative a compté'; end if;
  end loop;
end $$;

-- l'écran projeté lit la mise de chaque réponse ; correction côté élève
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
do $$
declare s jsonb;
begin
  s := public.quiz_suivi(current_setting('banc.partie')::uuid);
  if (select count(*) from jsonb_array_elements(s->'reponses') x where (x->>'mise')::integer > 0) <> 2 then
    raise exception 'ÉCHEC : quiz_suivi ne porte pas la mise : %', s->'reponses';
  end if;
end $$;
do $$ begin perform public.quiz_piloter(current_setting('banc.partie')::uuid, 'corriger'); end $$;
reset role;
set role anon;
set request.jwt.claims = '{"role":"anon"}';
do $$
declare e jsonb;
begin
  e := public.quiz_etat(current_setting('banc.b')::uuid);
  if (e->'correction'->>'mise')::integer is distinct from 100 or (e->'correction'->>'points')::integer <> -100 then
    raise exception 'ÉCHEC : la correction ne dit pas la mise perdue : %', e->'correction';
  end if;
  if public.quiz_etat(current_setting('banc.c')::uuid)->'correction' ? 'mise' then
    raise exception 'ÉCHEC : une correction sans mise parle de mise';
  end if;
end $$;
reset role;

-- question 3 : association à moitié juste, avec une mise
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
do $$ begin perform public.quiz_piloter(current_setting('banc.partie')::uuid, 'question', 2); end $$;
reset role;
-- la réponse se prépare d'en dessous : un élève ne lit pas le mélange
do $$
declare
  m jsonb;
  bonnes jsonb := '[]'::jsonb;
  k integer;
begin
  -- deux paires justes sur quatre, deux échangées (positions du mélange)
  select questions->2->'melange' into m from public.quiz_parties where id = current_setting('banc.partie')::uuid;
  for k in 0..3 loop
    -- la paire de gauche k va à la position où le mélange a rangé la droite k
    bonnes := bonnes || jsonb_build_array(jsonb_build_array(k,
      (select (o - 1)::integer from jsonb_array_elements_text(m) with ordinality t(v, o) where v::integer = k)));
  end loop;
  bonnes := jsonb_set(jsonb_set(bonnes, '{2,1}', bonnes->3->1), '{3,1}', bonnes->2->1);
  perform set_config('banc.rep3', jsonb_build_object('paires', bonnes)::text, false);
end $$;
set role anon;
set request.jwt.claims = '{"role":"anon"}';
do $$ begin perform public.quiz_repondre(current_setting('banc.c')::uuid, 2, current_setting('banc.rep3')::jsonb, false, 200); end $$;
reset role;
do $$
declare x record;
begin
  select r.points, r.temps_ms, r.mise, r.juste, r.categorie into x from public.quiz_reponses r join public.quiz_joueurs j on j.id = r.joueur_id
   where r.partie_id = current_setting('banc.partie')::uuid and r.idx = 2 and j.pseudo = 'Mise partielle';
  if x.juste or x.categorie <> 'partiel:2' then raise exception 'ÉCHEC : le banc n''a pas fait une réponse partielle : %', x.categorie; end if;
  if x.mise <> 200 or x.points <> round(public.quiz_points(true, x.temps_ms, 60000, false) * 0.5)::integer - 200 then
    raise exception 'ÉCHEC : partielle : % points (mise %), attendu points partiels − 200', x.points, x.mise;
  end if;
end $$;

-- sans l'option « mise » : p_mise ne compte pas
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
do $$ begin perform set_config('banc.partie2', public.quiz_lancer(current_setting('banc.quiz')::uuid, 'Banc sans mise', '{}')->>'id', false); end $$;
do $$ begin perform set_config('banc.pin2', (select pin from public.quiz_parties where id = current_setting('banc.partie2')::uuid), false); end $$;
do $$ begin perform public.quiz_piloter(current_setting('banc.partie2')::uuid, 'question', 0); end $$;
reset role;
set role anon;
set request.jwt.claims = '{"role":"anon"}';
do $$
declare d uuid;
begin
  d := (public.quiz_rejoindre(current_setting('banc.pin2'), 'Sans option')->>'jeton')::uuid;
  if public.quiz_etat(d)->>'mise' <> 'false' then raise exception 'ÉCHEC : option mise annoncée sans avoir été choisie'; end if;
  perform public.quiz_repondre(d, 0, '{"choix":[1]}', false, 300);
end $$;
reset role;
do $$
begin
  if (select mise from public.quiz_reponses where partie_id = current_setting('banc.partie2')::uuid) <> 0
     or (select points from public.quiz_reponses where partie_id = current_setting('banc.partie2')::uuid) <> 0 then
    raise exception 'ÉCHEC : sans l''option, une mise a compté';
  end if;
end $$;

select '062 : mise bornée au score, +25 % si juste, perdue sinon, indice, partielle, sans option' as bilan;
