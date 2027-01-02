-- ============================================================
--  Banc d'essai du 074 (légende, protocole, flèche) — Postgres LOCAL.
--  Lancé par python _outils/tests/quiz-base.py après les autres essais.
--  Contrôles : le validateur refuse les fiches bancales ; la version
--  publique ne livre rien ; les points partiels ; les réponses fabriquées ;
--  une vraie partie, lue par quiz_etat ; les droits.
-- ============================================================
\set ON_ERROR_STOP on
\set QUIET on
reset role;

create or replace function pg_temp.vaut(quoi text, recu text, attendu text) returns void language plpgsql as $$
begin
  if recu is distinct from attendu then raise exception 'ÉCHEC % : reçu %, attendu %', quoi, recu, attendu; end if;
end $$;

create temp table fiche (nom text primary key, q jsonb);
grant select on fiche to anon, authenticated;
insert into fiche values
 ('legende', $j${"type":"legende","enonce":"Légende le schéma.","notion":"Verrerie","temps":60,"cours":"COURS-LG",
   "legende":{"src":"assets/img/auteur/quizeo-figure.jpg","alt":"un montage",
     "points":[{"x":20,"y":10,"t":"SECRET-pipette"},{"x":24,"y":14,"t":"SECRET-fiole"},{"x":70,"y":60,"t":"SECRET-bécher"},{"x":80,"y":90,"t":"SECRET-burette"}],
     "leurres":["SECRET-erlenmeyer","SECRET-entonnoir"]}}$j$),
 ('protocole', $j${"type":"protocole","enonce":"Monte le protocole.","temps":90,
   "protocole":{"etapes":["étape un","étape deux","étape trois","étape quatre","étape cinq"],
     "intrus":[["faux pas A","POURQUOI-A"],["faux pas B","POURQUOI-B"]]}}$j$),
 ('vecteur', $j${"type":"vecteur","enonce":"Trace la flèche.","temps":60,
   "vecteur":{"l":14,"h":9,"origine":[3,6],"valeur":[4,-3],"tolerance":0.5,"nom":"∑F","echelle":"1 carreau pour 100 N",
     "donnes":[{"de":[3,6],"v":[4,0],"nom":"F","indice":"1","couleur":"violet","note":"SECRET-note"},{"de":[3,6],"v":[0,-3],"nom":"F","indice":"2"}],
     "pieges":[{"v":[4,3],"message":"PIEGE-SENS"}]}}$j$);

-- une réponse écrite avec les rangs d'origine, traduite en identifiants
create or replace function pg_temp.rep(q jsonb, rangs integer[]) returns jsonb language sql as $$
  select case q->>'type'
    when 'protocole' then jsonb_build_object('protocole', (select jsonb_agg(array_position(m.o, x.k) - 1 order by x.n) from unnest(rangs) with ordinality x(k, n)))
    else jsonb_build_object('legende', (select jsonb_agg(jsonb_build_array(array_position(m.o, x.k) - 1, x.n - 1) order by x.n) from unnest(rangs) with ordinality x(k, n) where x.k >= 0)) end
  from (select public.quiz_ordre_neutre(public.quiz_074_textes(q)) o) m
$$;

-- ---------- le validateur ----------
do $$
declare
  g jsonb; p jsonb; v jsonb; k text; x jsonb;
begin
  select q into g from fiche where nom = 'legende'; select q into p from fiche where nom = 'protocole'; select q into v from fiche where nom = 'vecteur';
  perform pg_temp.vaut('légende acceptée', public.quiz_question_invalide(g), null);
  perform pg_temp.vaut('protocole accepté', public.quiz_question_invalide(p), null);
  perform pg_temp.vaut('flèche acceptée', public.quiz_question_invalide(v), null);
  perform pg_temp.vaut('sans leurres', public.quiz_question_invalide(g #- '{legende,leurres}'), null);
  perform pg_temp.vaut('sans intrus', public.quiz_question_invalide(p #- '{protocole,intrus}'), null);
  perform pg_temp.vaut('flèche nue', public.quiz_question_invalide('{"type":"vecteur","enonce":"E","vecteur":{"l":8,"h":6,"origine":[1,1],"valeur":[3,2],"nom":"v"}}'), null);
  perform pg_temp.vaut('demi-carreaux', public.quiz_question_invalide(v || '{"vecteur":{"l":8,"h":6,"pas":0.5,"origine":[1.5,1],"valeur":[2.5,2],"nom":"v","tolerance":0}}'), null);
  perform pg_temp.vaut('champs communs', public.quiz_question_invalide(g || '{"indice":"un indice","calculatrice":true,"image_correction":{"src":"assets/img/a.svg"},"options":["reste"]}'), null);
  for k, x in select * from (values
    ('énoncé vide', g || '{"enonce":" "}'),
    ('temps démesuré', p || '{"temps":900}'),
    ('indice vide', v || '{"indice":""}'),
    ('sans objet', g - 'legende'),
    ('image manquante', g #- '{legende,src}'),
    ('deux repères', g #- '{legende,points,0}' #- '{legende,points,0}'),
    ('neuf repères', jsonb_set(g, '{legende,points}', (select jsonb_agg(jsonb_build_object('x', i, 'y', i, 't', 'p' || i)) from generate_series(1, 9) i))),
    ('repère hors de l''image', jsonb_set(g, '{legende,points,0,x}', '120')),
    ('repère sans place', g #- '{legende,points,0,y}'),
    ('place en texte', jsonb_set(g, '{legende,points,0,x}', '"20"')),
    ('repères confondus', jsonb_set(g, '{legende,points,1}', '{"x":20,"y":10,"t":"autre"}')),
    ('quatre leurres', jsonb_set(g, '{legende,leurres}', '["a","b","c","d"]')),
    ('leurre identique à un repère', jsonb_set(g, '{legende,leurres}', '["SECRET-fiole "]')),
    ('leurre vide', jsonb_set(g, '{legende,leurres}', '[""]')),
    ('leurre en nombre', jsonb_set(g, '{legende,leurres}', '[4]')),
    ('étiquette trop longue', jsonb_set(g, '{legende,points,0,t}', to_jsonb(repeat('a', 41)))),
    ('deux étapes', jsonb_set(p, '{protocole,etapes}', '["a","b"]')),
    ('huit étapes', jsonb_set(p, '{protocole,etapes}', '["a","b","c","d","e","f","g","h"]')),
    ('étapes identiques', jsonb_set(p, '{protocole,etapes,0}', '"étape deux"')),
    ('étape trop longue', jsonb_set(p, '{protocole,etapes,0}', to_jsonb(repeat('a', 111)))),
    ('intrus sans raison', jsonb_set(p, '{protocole,intrus,0}', '["faux pas"]')),
    ('intrus en texte', jsonb_set(p, '{protocole,intrus,0}', '"faux pas"')),
    ('cinq intrus', jsonb_set(p, '{protocole,intrus}', '[["a","x"],["b","x"],["c","x"],["d","x"],["e","x"]]')),
    ('origine hors du cadre', jsonb_set(v, '{vecteur,origine}', '[20,6]')),
    ('origine entre deux croisements', jsonb_set(v, '{vecteur,origine}', '[3.5,6]')),
    ('flèche nulle', jsonb_set(v, '{vecteur,valeur}', '[0,0]')),
    ('flèche hors du cadre', jsonb_set(v, '{vecteur,valeur}', '[4,8]')),
    ('aucun croisement assez près', jsonb_set(jsonb_set(v, '{vecteur,valeur}', '[4.4,-3]'), '{vecteur,tolerance}', '0.2')),
    ('valeur en texte', jsonb_set(v, '{vecteur,valeur}', '["4",-3]')),
    ('trois coordonnées', jsonb_set(v, '{vecteur,valeur}', '[4,-3,1]')),
    ('tolérance négative', jsonb_set(v, '{vecteur,tolerance}', '-1')),
    ('pas nul', jsonb_set(v, '{vecteur,pas}', '0')),
    ('cadre démesuré', jsonb_set(v, '{vecteur,l}', '4000')),
    ('sans nom', v #- '{vecteur,nom}'),
    ('couleur inconnue', jsonb_set(v, '{vecteur,donnes,0,couleur}', '"rose"')),
    ('flèche donnée hors du cadre', jsonb_set(v, '{vecteur,donnes,0,v}', '[12,0]')),
    ('piège sans message', jsonb_set(v, '{vecteur,pieges,0}', '{"v":[4,3]}')),
    ('un piège juste', jsonb_set(v, '{vecteur,pieges,0,v}', '[4,-3]'))) y(a, b)
  loop
    if public.quiz_question_invalide(x) is null then raise exception 'ÉCHEC : « % » a été accepté', k; end if;
  end loop;
  -- les anciens types passent toujours par leur ancien validateur
  perform pg_temp.vaut('un vrai/faux reste accepté', public.quiz_question_invalide('{"type":"vf","enonce":"E","correct":[0]}'), null);
  perform pg_temp.vaut('un type inconnu reste refusé', public.quiz_question_invalide('{"type":"dessin","enonce":"E"}'), 'type inconnu : dessin');
  if public.quiz_question_invalide('[1]') is null or public.quiz_question_invalide('"x"') is null then raise exception 'ÉCHEC : une question qui n''est pas un objet est acceptée'; end if;
end $$;

-- ---------- la version publique, le jugement ----------
do $$
declare
  g jsonb; p jsonb; v jsonb; j jsonb; r jsonb; e jsonb; k integer;
begin
  select q into g from fiche where nom = 'legende'; select q into p from fiche where nom = 'protocole'; select q into v from fiche where nom = 'vecteur';

  -- légende
  r := public.quiz_question_publique(g);
  perform pg_temp.vaut('les clés d''un repère', (select string_agg(distinct c, ',' order by c) from jsonb_array_elements(r->'legende'->'points') x, jsonb_object_keys(x) c), 'x,y');
  perform pg_temp.vaut('les clés d''une étiquette', (select string_agg(distinct c, ',' order by c) from jsonb_array_elements(r->'legende'->'etiquettes') x, jsonb_object_keys(x) c), 'id,texte');
  perform pg_temp.vaut('six étiquettes', jsonb_array_length(r->'legende'->'etiquettes')::text, '6');
  perform pg_temp.vaut('pas de liste de leurres', r->'legende'->>'leurres', null);
  perform pg_temp.vaut('l''énoncé reste', (r->>'enonce') || (r->>'temps'), 'Légende le schéma.60');
  perform pg_temp.vaut('légende juste', public.quiz_juger(g, pg_temp.rep(g, array[0,1,2,3]))->>'categorie', 'juste');
  j := public.quiz_juger(g, pg_temp.rep(g, array[1,0,2,3]));
  perform pg_temp.vaut('deux étiquettes échangées', (j->>'categorie') || ' ' || (j->>'part'), 'partiel:2 0.500');
  j := public.quiz_juger(g, pg_temp.rep(g, array[0,1,2,4]));
  perform pg_temp.vaut('un leurre posé', (j->>'categorie') || ' ' || (j->>'part'), 'partiel:3 0.750');
  j := public.quiz_juger(g, pg_temp.rep(g, array[0,1,-1,-1]));
  perform pg_temp.vaut('deux repères vides', j->>'categorie', 'partiel:2');
  perform pg_temp.vaut('tout faux', public.quiz_juger(g, pg_temp.rep(g, array[1,0,3,2]))->>'categorie', 'faux');
  select jsonb_build_object('legende', jsonb_agg(jsonb_build_array(a, b))) into e from generate_series(0, 5) a, generate_series(0, 3) b;
  perform pg_temp.vaut('toutes les étiquettes sur tous les repères', public.quiz_juger(g, e)->>'part', '0.000');
  -- toutes les étiquettes, chacune une fois, sur le même repère
  select jsonb_build_object('legende', jsonb_agg(jsonb_build_array(a, 0))) into e from generate_series(0, 5) a;
  perform pg_temp.vaut('tout sur un seul repère', public.quiz_juger(g, e)->>'part', '0.000');
  -- un leurre « posé » sur un repère qui n'existe pas
  select jsonb_build_object('legende', jsonb_agg(jsonb_build_array(array_position(o, 4) - 1, 4))) into e from (select public.quiz_ordre_neutre(public.quiz_074_textes(g)) o) m;
  perform pg_temp.vaut('un repère inventé', public.quiz_juger(g, e)->>'part', '0.000');

  -- protocole
  r := public.quiz_question_publique(p);
  perform pg_temp.vaut('les clés du protocole public', (select string_agg(c, ',') from jsonb_object_keys(r->'protocole') c), 'cartes');
  perform pg_temp.vaut('les clés d''une carte', (select string_agg(distinct c, ',' order by c) from jsonb_array_elements(r->'protocole'->'cartes') x, jsonb_object_keys(x) c), 'id,texte');
  perform pg_temp.vaut('sept cartes', jsonb_array_length(r->'protocole'->'cartes')::text, '7');
  if r::text like '%POURQUOI%' then raise exception 'ÉCHEC : les intrus se trahissent : %', r; end if;
  perform pg_temp.vaut('protocole juste', public.quiz_juger(p, pg_temp.rep(p, array[0,1,2,3,4]))->>'categorie', 'juste');
  foreach e in array array[
      '[[0,1,2,3], "partiel:4"]', '[[1,0,2,3,4], "partiel:4"]', '[[4,0,1,2,3], "partiel:4"]', '[[0,1,2,3,4,5], "partiel:4"]',
      '[[5,0,1,6,2], "partiel:1"]', '[[4,3,2,1,0], "partiel:1"]', '[[5,6], "faux"]', '[[5,0], "faux"]', '[[2], "partiel:1"]', '[[0,2,1,4,3], "partiel:3"]']::jsonb[] loop
    j := public.quiz_juger(p, pg_temp.rep(p, (select array_agg(x::integer) from jsonb_array_elements_text(e->0) x)));
    perform pg_temp.vaut('protocole ' || (e->0)::text, j->>'categorie', e->>1);
  end loop;
  perform pg_temp.vaut('quatre étapes et un intrus', public.quiz_juger(p, pg_temp.rep(p, array[0,1,2,3,5]))->>'part', '0.600');
  -- toutes les cartes répétées dans tous les ordres : la bonne suite y est forcément
  select jsonb_build_object('protocole', jsonb_agg(b order by a, b)) into e from generate_series(1, 7) a, generate_series(0, 6) b;
  perform pg_temp.vaut('cartes répétées', (public.quiz_juger(p, e)->>'part') || (public.quiz_juger(p, e)->>'categorie'), '0autre');

  -- flèche
  r := public.quiz_question_publique(v);
  if r::text ~ 'valeur|tolerance|pieges|PIEGE|SECRET' then raise exception 'ÉCHEC : la flèche livre sa réponse : %', r; end if;
  perform pg_temp.vaut('les flèches données', (r->'vecteur'->'donnes'->0->>'couleur') || (r->'vecteur'->>'pas') || (r->'vecteur'->>'echelle'), 'violet11 carreau pour 100 N');
  perform pg_temp.vaut('flèche juste', public.quiz_juger(v, '{"v":[4,-3]}')->>'categorie', 'juste');
  foreach e in array array['[[4.5,-3], "juste", 1]', '[[8,-6], "direction", 0.5]', '[[3,-4], "norme", 0.5]', '[[-4,3], "norme", 0.5]', '[[4,3], "piege:0", 0.5]',
      '[[1,1], "faux", 0]', '[[0,0], "autre", 0]']::jsonb[] loop
    j := public.quiz_juger(v, jsonb_build_object('v', e->0));
    perform pg_temp.vaut('flèche ' || (e->0)::text, (j->>'categorie') || ' ' || round((j->>'part')::numeric, 1), (e->>1) || ' ' || round((e->>2)::numeric, 1));
  end loop;
  -- une longue flèche, à un carreau près : direction et norme justes, pointe à côté
  j := public.quiz_juger(jsonb_set(v, '{vecteur,valeur}', '[10,0]'), '{"v":[10,1]}');
  perform pg_temp.vaut('un carreau à côté', (j->>'categorie') || ' ' || (j->>'juste') || ' ' || (j->>'part'), 'partiel:2 false 0.750');
  perform pg_temp.vaut('tolérance par défaut', public.quiz_juger(v #- '{vecteur,tolerance}', '{"v":[4,-3.5]}')->>'categorie', 'juste');
  perform pg_temp.vaut('message du piège', public.quiz_pourquoi(v, 'piege:0'), 'PIEGE-SENS');
  perform pg_temp.vaut('pas de message sinon', public.quiz_pourquoi(v, 'norme'), null);
  perform pg_temp.vaut('les pièges d''avant répondent encore', public.quiz_pourquoi('{"type":"mot","mot":{"pieges":[{"mot":"a","message":"AVANT"}]}}', 'piege:0'), 'AVANT');

  -- la correction
  perform pg_temp.vaut('correction de la légende', (public.quiz_question_corrigee(g)->'legende'->'points'->0->>'t') || (public.quiz_question_corrigee(g)->>'cours'), 'SECRET-pipetteCOURS-LG');
  perform pg_temp.vaut('correction du protocole', public.quiz_question_corrigee(p)->'protocole'->'intrus'->0->>1, 'POURQUOI-A');
  perform pg_temp.vaut('correction de la flèche', (public.quiz_question_corrigee(v)->'vecteur'->>'valeur') || coalesce(public.quiz_question_corrigee(v)->'vecteur'->>'pieges', ''), '[4, -3]');

  -- des réponses écrites à la main, pour les trois types : jamais d'erreur, jamais un point
  for r in select value from jsonb_array_elements($j$[null, 1, "x", [], {}, {"legende":null}, {"legende":"0"}, {"legende":{"0":0}}, {"legende":[null,1,"a",[],[0],[[0],[0]],{"0":0}]},
      {"legende":[["00",0],["01",1],[0.5,1],[-1,0],[99,0],[1,"x"],[2,99]]}, {"protocole":null}, {"protocole":3}, {"protocole":{"a":1}}, {"protocole":[]}, {"protocole":[null]},
      {"protocole":[[0],[1]]}, {"protocole":["00","01"]}, {"protocole":[0,99]}, {"protocole":[-1,1.5]}, {"v":null}, {"v":5}, {"v":"4,-3"}, {"v":[]}, {"v":[4]}, {"v":[4,-3,0]},
      {"v":["4","-3"]}, {"v":[null,null]}, {"v":[1e300,1]}, {"v":[1e3000,-1e3000]}, {"v":{"x":4}}]$j$::jsonb) loop
    for e in select q from fiche loop
      j := public.quiz_juger(e, r);
      if (j->>'juste')::boolean is distinct from false or (j->>'part')::numeric <> 0 then raise exception 'ÉCHEC : % rapporte % pour %', r, j, e->>'type'; end if;
    end loop;
  end loop;
end $$;

-- ---------- en partie ----------
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
do $$ begin perform set_config('banc.quiz', public.quiz_importer(jsonb_build_object('slug', 'essai-074', 'titre', 'Trois types', 'salle', 'TRTRTR',
  'questions', (select jsonb_agg(q order by nom) from fiche)))::text, false); end $$;
do $$ begin perform set_config('banc.partie', public.quiz_lancer(current_setting('banc.quiz')::uuid, 'Banc 074', '{"pari": true}')->>'id', false); end $$;
do $$ begin perform set_config('banc.pin', (select pin from public.quiz_parties where id = current_setting('banc.partie')::uuid), false); end $$;
set role anon;
set request.jwt.claims = '{"role":"anon"}';
do $$ begin perform set_config('banc.a', public.quiz_rejoindre(current_setting('banc.pin'), 'Trois A')->>'jeton', false); end $$;
do $$ begin perform set_config('banc.b', public.quiz_rejoindre(current_setting('banc.pin'), 'Trois B')->>'jeton', false); end $$;
do $$
declare
  e jsonb; q jsonb; k integer; bonnes jsonb[]; partielles jsonb[]; interdit text;
begin
  for k in 0 .. 2 loop
    set local role authenticated;
    perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}', true);
    perform public.quiz_piloter(current_setting('banc.partie')::uuid, 'question', k);
    set local role anon;
    e := public.quiz_etat(current_setting('banc.a')::uuid);
    interdit := case k when 0 then 'leurre|COURS-LG|"t":' when 1 then 'intrus|etapes|POURQUOI' else 'valeur|tolerance|pieges|PIEGE-SENS|SECRET' end;
    if e::text ~ interdit or e ? 'correction' then raise exception 'ÉCHEC : fuite pendant la question % : %', k, e; end if;
    reset role;
    select f.q into q from fiche f order by nom offset k limit 1;
    bonnes := array[pg_temp.rep(q, array[0,1,2,3]), pg_temp.rep(q, array[0,1,2,3,4]), '{"v":[4,-3]}'];
    partielles := array[pg_temp.rep(q, array[1,0,2,3]), pg_temp.rep(q, array[0,1,2]), '{"v":[4,3]}'];
    set local role anon;
    perform public.quiz_repondre(current_setting('banc.a')::uuid, k, bonnes[k + 1], true);
    perform public.quiz_repondre(current_setting('banc.b')::uuid, k, partielles[k + 1], false);
    set local role authenticated;
    perform public.quiz_piloter(current_setting('banc.partie')::uuid, 'corriger');
    set local role anon;
    e := public.quiz_etat(current_setting('banc.a')::uuid)->'correction';
    perform pg_temp.vaut('juste, avec le pari (question ' || k || ')', (e->>'juste') || ' ' || ((e->>'points')::integer between 1200 and 1250), 'true true');
    e := public.quiz_etat(current_setting('banc.b')::uuid)->'correction';
    perform pg_temp.vaut('en partie (question ' || k || ')', (e->>'juste') || ' ' || ((e->>'points')::integer between 480 and 600), 'false true');
    if k = 2 then perform pg_temp.vaut('le piège est expliqué', e->>'pourquoi', 'PIEGE-SENS'); end if;
  end loop;
end $$;

-- ---------- les droits : un élève n'appelle aucune de ces fonctions ----------
reset role;
do $$
declare f text;
begin
  select string_agg(p.proname || ' ' || r.rolname, ', ') into f
    from pg_proc p, pg_roles r
   where p.pronamespace = 'public'::regnamespace and r.rolname in ('anon', 'authenticated')
     and (p.proname like 'quiz\_074\_%' or p.proname like '%\_avant\_074' or p.proname in ('quiz_question_invalide', 'quiz_question_publique', 'quiz_question_corrigee', 'quiz_juger', 'quiz_pourquoi'))
     and has_function_privilege(r.rolname, p.oid, 'execute')
     and not (r.rolname = 'authenticated' and p.proname in ('quiz_question_invalide', 'quiz_question_invalide_avant_074', 'quiz_074_invalide', 'quiz_074_textes', 'quiz_074_couple'));
  if f is not null then raise exception 'ÉCHEC : droits en trop : %', f; end if;
  perform pg_temp.vaut('cinq fonctions rangées, pas une de plus', (select count(*)::text from pg_proc where proname like '%\_avant\_074%'), '5');
end $$;
\echo   légende, protocole, flèche : validateur, rien ne fuit, points partiels, réponses fabriquées, droits — tout est juste
