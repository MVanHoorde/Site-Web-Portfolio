-- ============================================================
--  Banc d'essai du 073 (les nouveaux types) — Postgres LOCAL.
--  Lancé par python _outils/tests/quiz-base.py après les autres essais.
--  Contrôles : le validateur refuse les fiches bancales ; la version
--  publique ne livre ni la réponse ni les fréquences ; les points
--  partiels ; les indices sortent un par un, au fil du chrono.
-- ============================================================
\set ON_ERROR_STOP on
\set QUIET on
reset role;

create or replace function pg_temp.vaut(quoi text, recu text, attendu text) returns void language plpgsql as $$
begin
  if recu is distinct from attendu then raise exception 'ÉCHEC % : reçu %, attendu %', quoi, recu, attendu; end if;
end $$;

-- ---------- le validateur ----------
do $$
declare
  bon jsonb := '{"type":"reglage","enonce":"E","reglage":{"tmax":10,"f":{"min":100,"max":500,"pas":25,"depart":100,"valeur":250,"tolerance":10}}}';
  axe jsonb := '{"type":"axe","enonce":"E","axe":{"min":0,"max":120,"pas":5,"etiquettes":[{"t":"a","v":0},{"t":"b","v":60}]}}';
  tri jsonb := '{"type":"tri","enonce":"E","tri":{"boites":["A","B"],"cartes":[["x",0],["y",1],["z",0]]}}';
  k text; q jsonb;
begin
  perform pg_temp.vaut('réglage accepté', public.quiz_question_invalide(bon), null);
  perform pg_temp.vaut('axe accepté', public.quiz_question_invalide(axe), null);
  perform pg_temp.vaut('tri accepté', public.quiz_question_invalide(tri), null);
  for k, q in select * from (values
    ('départ déjà juste', jsonb_set(bon, '{reglage,f,depart}', '245')),
    ('graduation négative (dessin sans fin)', jsonb_set(bon, '{reglage,grad}', '-1')),
    ('graduation nulle', jsonb_set(bon, '{reglage,grad}', '0')),
    ('mille graduations', jsonb_set(bon, '{reglage,grad}', '0.01')),
    ('pas du réglage nul', jsonb_set(bon, '{reglage,f,pas}', '0')),
    ('pas du réglage en texte', jsonb_set(bon, '{reglage,f,pas}', '"1\"><img src=x>"')),
    ('tolérance du réglage en texte', jsonb_set(bon, '{reglage,f,tolerance}', '"dix"')),
    ('graduation de l''axe négative', jsonb_set(axe, '{axe,grad}', '-20')),
    ('pas de l''axe négatif', jsonb_set(axe, '{axe,pas}', '-5')),
    ('tolérance de l''axe en texte', jsonb_set(axe, '{axe,tolerance}', '"dix"')),
    ('tolérance d''étiquette en texte', jsonb_set(axe, '{axe,etiquettes,0,tolerance}', '"dix"')),
    ('valeur hors bornes', jsonb_set(bon, '{reglage,f,valeur}', '900')),
    ('sans tmax', bon #- '{reglage,tmax}'),
    ('sans f', bon #- '{reglage,f}'),
    ('étiquette hors axe', jsonb_set(axe, '{axe,etiquettes,0,v}', '-4')),
    ('étiquette sans place', axe #- '{axe,etiquettes,0,v}'),
    ('une seule étiquette', axe #- '{axe,etiquettes,0}'),
    ('boîte inconnue', jsonb_set(tri, '{tri,cartes,0,1}', '2')),
    ('une seule boîte', tri #- '{tri,boites,1}'),
    ('dévoilé sur une association', '{"type":"vf","enonce":"E","correct":[0],"devoile":["a","b"]}'),
    ('un seul indice à dévoiler', '{"type":"mot","enonce":"E","mot":{"acceptes":["a"]},"devoile":["a"]}'),
    ('lignes sur un vrai/faux', '{"type":"vf","enonce":"E","correct":[0],"lignes":true}'),
    ('son sans fréquence', '{"type":"vf","enonce":"E","correct":[0],"son":{"pistes":[{"nom":"A"}]}}'),
    ('son hors de l''audible', '{"type":"vf","enonce":"E","correct":[0],"son":{"pistes":[{"f":5}]}}'),
    ('note sans fréquence', '{"type":"vf","enonce":"E","correct":[0],"son":{"pistes":[{"notes":[{"d":1}]}]}}')) x(a, b)
  loop
    if public.quiz_question_invalide(q) is null then raise exception 'ÉCHEC : « % » a été accepté', k; end if;
  end loop;
  perform pg_temp.vaut('son accepté', public.quiz_question_invalide('{"type":"vf","enonce":"E","correct":[0],"son":{"pistes":[{"nom":"A","f":440,"a":[1,0.5]},{"nom":"B","notes":[{"f":440,"d":0.5},{"f":880}]}]}}'), null);
  perform pg_temp.vaut('dévoilé accepté', public.quiz_question_invalide('{"type":"mot","enonce":"E","mot":{"acceptes":["a"]},"devoile":["a","b","c"]}'), null);
end $$;

-- ---------- la version publique, le jugement ----------
do $$
declare
  r jsonb := '{"type":"reglage","enonce":"E","reglage":{"tmax":10,"f":{"min":100,"max":500,"pas":25,"depart":100,"valeur":250,"tolerance":10},"a":{"min":0.5,"max":4,"pas":0.5,"depart":1,"valeur":3,"tolerance":0.25},"pieges":[{"f":400,"message":"PIEGE-RG"}]}}';
  a jsonb := '{"type":"axe","enonce":"E","axe":{"min":0,"max":120,"pas":5,"tolerance":5,"etiquettes":[{"t":"le seuil","v":0},{"t":"une conversation","v":60,"tolerance":10},{"t":"un concert","v":100}]}}';
  t jsonb := '{"type":"tri","enonce":"E","tri":{"boites":["Infrason","Audible"],"cartes":[["5 Hz",0],["440 Hz",1],["12 Hz",0],["2 kHz",1]]}}';
  p jsonb; j jsonb; m integer[]; rep jsonb;
begin
  p := public.quiz_question_publique(r);
  if p::text like '%valeur%' or p::text like '%tolerance%' or p::text like '%PIEGE%' then raise exception 'ÉCHEC : le réglage livre sa réponse : %', p; end if;
  perform pg_temp.vaut('bornes du réglage', p->'reglage'->'f'->>'max', '500');
  perform pg_temp.vaut('amplitude maximale', p->'reglage'->>'amax', '4');
  perform pg_temp.vaut('réglage juste', public.quiz_juger(r, '{"f":250,"a":3}')->>'categorie', 'juste');
  j := public.quiz_juger(r, '{"f":250,"a":1}');
  perform pg_temp.vaut('un curseur sur deux', j->>'categorie' || ' ' || (j->>'part'), 'partiel:1 0.500');
  j := public.quiz_juger(r, '{"f":400,"a":3}');
  perform pg_temp.vaut('piège de la courbe', j->>'categorie' || ' ' || (j->>'part'), 'piege:0 0.500');
  perform pg_temp.vaut('message du piège', public.quiz_pourquoi(r, 'piege:0'), 'PIEGE-RG');
  perform pg_temp.vaut('réglage faux', public.quiz_juger(r, '{"f":100,"a":1}')->>'categorie', 'faux');
  perform pg_temp.vaut('réglage illisible', public.quiz_juger(r, '{"f":"x"}')->>'categorie', 'faux');

  p := public.quiz_question_publique(a);
  if p->'axe'->'etiquettes'->0 ? 'v' or p::text like '%tolerance%' then raise exception 'ÉCHEC : l''axe livre sa réponse : %', p; end if;
  m := public.quiz_ordre_neutre('["le seuil","une conversation","un concert"]');
  perform pg_temp.vaut('mêmes textes, même ordre', p->'axe'->'etiquettes'->0->>'texte', (array['le seuil','une conversation','un concert'])[m[1] + 1]);
  select jsonb_build_object('places', jsonb_agg(jsonb_build_array(o - 1, (array[0, 60, 100])[v + 1]) order by o)) into rep from unnest(m) with ordinality x(v, o);
  perform pg_temp.vaut('axe juste', public.quiz_juger(a, rep)->>'categorie', 'juste');
  select jsonb_build_object('places', jsonb_agg(jsonb_build_array(o - 1, (array[8, 70, 100])[v + 1]) order by o)) into rep from unnest(m) with ordinality x(v, o);
  j := public.quiz_juger(a, rep);
  perform pg_temp.vaut('tolérance propre à une étiquette', j->>'categorie' || ' ' || (j->>'part'), 'partiel:2 0.667');
  perform pg_temp.vaut('identifiant répété', public.quiz_juger(a, '{"places":[[0,0],[0,60],[0,100]]}')->>'categorie', 'faux');
  perform pg_temp.vaut('identifiant inconnu', public.quiz_juger(a, '{"places":[[9,0],["x",3],[1,"y"]]}')->>'categorie', 'faux');
  perform pg_temp.vaut('« 00 » n''est pas un second essai', public.quiz_juger(a, '{"places":[[0,0],["00",60],["000",100],[1,0],["01",60],["02",100]]}')->>'categorie', 'partiel:1');
  p := public.quiz_question_corrigee(a);
  perform pg_temp.vaut('tolérance rendue à la correction', (p->'etiquettes'->0->>'tolerance') || ' ' || (p->'etiquettes'->1->>'tolerance'), '5 10');
  perform pg_temp.vaut('axe vide', public.quiz_juger(a, '{}')->>'categorie', 'autre');

  p := public.quiz_question_publique(t);
  if jsonb_typeof(p->'tri'->'cartes'->0) <> 'object' or p->'tri'->'cartes'->0 ? 'boite' then raise exception 'ÉCHEC : le tri livre sa réponse : %', p; end if;
  m := public.quiz_ordre_neutre('["5 Hz","440 Hz","12 Hz","2 kHz"]');
  select jsonb_build_object('tri', jsonb_agg(jsonb_build_array(o - 1, (array[0, 1, 0, 1])[v + 1]) order by o)) into rep from unnest(m) with ordinality x(v, o);
  perform pg_temp.vaut('tri juste', public.quiz_juger(t, rep)->>'categorie', 'juste');
  select jsonb_build_object('tri', jsonb_agg(jsonb_build_array(o - 1, (array[0, 1, 0, 0])[v + 1]) order by o)) into rep from unnest(m) with ordinality x(v, o);
  j := public.quiz_juger(t, rep);
  perform pg_temp.vaut('trois cartes sur quatre', j->>'categorie' || ' ' || (j->>'part'), 'partiel:3 0.750');
  select jsonb_build_object('tri', jsonb_agg(jsonb_build_array(o - 1, 0) order by o)) into rep from unnest(m) with ordinality x(v, o);
  j := public.quiz_juger(t, rep);
  perform pg_temp.vaut('tout dans la même boîte', j->>'categorie' || ' ' || (j->>'part'), 'partiel:2 0.500');
  -- chaque carte dans les deux boîtes, sous deux écritures : la seconde ne compte pas
  j := public.quiz_juger(t, '{"tri":[[0,0],[1,0],[2,0],[3,0],["00",1],["01",1],["02",1],["03",1]]}');
  perform pg_temp.vaut('cartes en double', j->>'categorie' || ' ' || (j->>'part'), 'partiel:2 0.500');
  j := public.quiz_juger('{"type":"assoc","enonce":"E","paires":[["a","1"],["b","2"],["c","3"]],"melange":[2,0,1]}',
    '{"paires":[[0,0],["00",1],["000",2],[1,0],["01",1],["001",2],[2,0],["02",1],["002",2]]}');
  if (j->>'juste')::boolean then raise exception 'ÉCHEC : association gagnée avec des identifiants en double'; end if;
  perform pg_temp.vaut('association juste', public.quiz_juger('{"type":"assoc","enonce":"E","paires":[["a","1"],["b","2"],["c","3"]],"melange":[2,0,1]}', '{"paires":[[0,1],[1,2],[2,0]]}')->>'categorie', 'juste');
  perform pg_temp.vaut('tri vide', public.quiz_juger(t, '{"tri":[]}')->>'categorie', 'faux');
end $$;

-- ---------- en partie : le son allégé, les indices au fil du chrono ----------
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
do $$ begin perform set_config('banc.quiz', public.quiz_importer($j${"slug":"essai-types","titre":"Types","salle":"TYTYTY",
  "questions":[
    {"type":"mot","enonce":"Qui suis-je ?","notion":"Le NOTION-timbre","temps":100,"mot":{"acceptes":["timbre"]},"devoile":["DEV-UN","DEV-DEUX","DEV-TROIS","DEV-QUATRE"],
     "son":{"pistes":[{"nom":"Son A","f":441}]}},
    {"type":"tri","enonce":"Range.","temps":60,"tri":{"boites":["A","B"],"cartes":[["x",0],["y",1],["z",0]]}}
  ]}$j$::jsonb)::text, false); end $$;
do $$ begin perform set_config('banc.partie', public.quiz_lancer(current_setting('banc.quiz')::uuid, 'Banc types', '{}')->>'id', false); end $$;
do $$ begin perform set_config('banc.pin', (select pin from public.quiz_parties where id = current_setting('banc.partie')::uuid), false); end $$;
do $$ begin perform public.quiz_piloter(current_setting('banc.partie')::uuid, 'question', 0); end $$;
reset role;
set role anon;
set request.jwt.claims = '{"role":"anon"}';
do $$ begin perform set_config('banc.a', public.quiz_rejoindre(current_setting('banc.pin'), 'Types A')->>'jeton', false); end $$;
do $$
declare e jsonb := public.quiz_etat(current_setting('banc.a')::uuid);
begin
  perform pg_temp.vaut('premier indice seul', e->>'devoile', '["DEV-UN"]');
  perform pg_temp.vaut('nombre d''indices', e->>'devoile_total', '4');
  if (e->>'devoile_dans')::integer not between 19000 and 20000 then raise exception 'ÉCHEC : prochain indice dans % ms', e->>'devoile_dans'; end if;
  if e->'question'->'son' ? 'pistes' then raise exception 'ÉCHEC : en classe, le téléphone pourrait jouer le son'; end if;
  perform pg_temp.vaut('en classe, de quoi dessiner', e->'question'->'son'->'graphes'->0->>'f', '441');
  if e::text like '%NOTION-timbre%' then raise exception 'ÉCHEC : la notion affichée donne le mot cherché'; end if;
  perform pg_temp.vaut('nom de la piste', e->'question'->'son'->'graphes'->0->>'nom', 'Son A');
end $$;
reset role;
update public.quiz_parties set debut = debut - interval '41 seconds', fin = fin - interval '41 seconds' where id = current_setting('banc.partie')::uuid;
set role anon;
do $$
declare e jsonb := public.quiz_etat(current_setting('banc.a')::uuid);
begin
  perform pg_temp.vaut('trois indices à 41 s', jsonb_array_length(e->'devoile')::text, '3');
end $$;
reset role;
update public.quiz_parties set debut = debut - interval '25 seconds', fin = fin - interval '25 seconds' where id = current_setting('banc.partie')::uuid;
set role anon;
do $$
declare e jsonb := public.quiz_etat(current_setting('banc.a')::uuid);
begin
  perform pg_temp.vaut('tous les indices à 66 s', jsonb_array_length(e->'devoile')::text, '4');
  if e ? 'devoile_dans' then raise exception 'ÉCHEC : un cinquième indice est annoncé'; end if;
end $$;
-- un nombre de cinq octets qui s'écrit en 131 001 chiffres
do $$ begin
  perform public.quiz_repondre(current_setting('banc.a')::uuid, 0, '{"texte":"timbre","x":1e131000}');
  raise exception 'ÉCHEC : la réponse démesurée est passée';
exception when others then
  if sqlerrm <> 'QUIZ_REPONSE_INVALIDE' then raise; end if;
end $$;
do $$ begin perform public.quiz_repondre(current_setting('banc.a')::uuid, 0, '{"texte":"timbre"}'); end $$;
-- arrêter le chrono laisse quatre secondes, et pas une de plus quand il en reste moins
reset role;
update public.quiz_parties set fin = now() + interval '30 seconds' where id = current_setting('banc.partie')::uuid;
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
do $$
declare r jsonb := public.quiz_piloter(current_setting('banc.partie')::uuid, 'presser');
begin
  perform pg_temp.vaut('la question continue', r->>'phase', 'question');
  if (r->>'reste_ms')::integer not between 3500 and 4000 then raise exception 'ÉCHEC : il reste % ms', r->>'reste_ms'; end if;
  perform public.quiz_piloter(current_setting('banc.partie')::uuid, 'corriger');
  begin
    perform public.quiz_piloter(current_setting('banc.partie')::uuid, 'presser');
    raise exception 'ÉCHEC : le chrono s''arrête hors d''une question';
  exception when others then if sqlerrm <> 'QUIZ_PAS_DE_QUESTION' then raise; end if;
  end;
end $$;
reset role;
set role anon;
set request.jwt.claims = '{"role":"anon"}';
-- s'entraîner seul : le téléphone joue le son lui-même
do $$ begin perform set_config('banc.solo', public.quiz_entrainer('TYTYTY', 'Types seul')->>'jeton', false); end $$;
do $$ begin perform public.quiz_solo(current_setting('banc.solo')::uuid, 'suivante'); end $$;
do $$
declare e jsonb := public.quiz_etat(current_setting('banc.solo')::uuid);
begin
  perform pg_temp.vaut('seul, le son complet', e->'question'->'son'->'pistes'->0->>'f', '441');
end $$;
reset role;
\echo   nouveaux types : validateur, version publique, points partiels, indices au fil du chrono — tout est juste
