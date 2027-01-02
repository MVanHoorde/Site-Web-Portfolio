-- ============================================================
--  074 — Diapason : légender un schéma, monter un protocole, tracer une flèche
--
--  BESOIN (Loïc, 02/01/2027)
--  « Tu peux aussi commencer à réfléchir à légender un schéma, organiser
--    un protocole. Il y a des trucs qu'on peut rajouter comme type de
--    question. » Pour la physique-chimie de 2nde, puis pour toutes les classes.
--
--  TROIS TYPES NEUFS
--    legende   « Légende le schéma » : des étiquettes à poser sur les
--              repères numérotés d'une image
--              { "src": "assets/img/quiz/…/x.svg", "alt": "…",
--                "points": [{ "x": 23.5, "y": 40, "t": "pipette jaugée" }, …],
--                "leurres": ["bécher"] }
--              x et y en % de l'image ; 3 à 8 points, 0 à 3 leurres
--              réponse { "legende": [[identifiant d'étiquette, rang du point], …] }
--    protocole « Monte le protocole » : choisir les bonnes étapes, les
--              ranger, laisser les intrus
--              { "etapes": ["…", "…"], "intrus": [["texte", "pourquoi"], …] }
--              3 à 7 étapes dans le bon ordre, 0 à 4 intrus
--              réponse { "protocole": [identifiant, identifiant, …] }
--    vecteur   « Trace la flèche » : une flèche à tirer sur un quadrillage
--              { "l": 14, "h": 9, "origine": [3, 6], "valeur": [4, -3],
--                "tolerance": 0.5, "nom": "∑F", "echelle": "1 carreau pour 100 N",
--                "donnes": [{ "de": [3, 6], "v": [4, 0], "nom": "F",
--                             "indice": "1", "couleur": "violet" }],
--                "pieges": [{ "v": [4, 3], "message": "…" }] }
--              en carreaux, x vers la droite, y VERS LE BAS
--              réponse { "v": [dx, dy] }
--  Un quiz qui n'emploie rien de tout cela se comporte comme avant.
--
--  🔴 RIEN DE LA RÉPONSE NE SORT PENDANT LA QUESTION
--  · legende et protocole : étiquettes et cartes partent dans l'ordre neutre
--    du 073 (quiz_ordre_neutre), avec leur rang dans CET ordre pour
--    identifiant ; rien ne dit laquelle est un leurre ou un intrus, ni
--    combien d'étapes compte le protocole ;
--  · vecteur : ni la valeur, ni la tolérance, ni les pièges.
--  Une réponse fabriquée (identifiant répété ou inconnu, deux étiquettes
--  sur un même repère, forme inattendue) ne rapporte rien, sans erreur.
--
--  LES POINTS : partiels, comme pour le tri.
--  · legende : un par repère juste ;
--  · protocole : la plus longue suite d'étapes dans le bon ordre, MOINS le
--    nombre d'intrus posés, jamais sous 0, sur le nombre d'étapes ;
--  · vecteur : deux points, la direction et le sens (8° d'écart au plus), la
--    norme (à la tolérance près). Juste si la pointe tombe à la tolérance près ;
--    les deux bonnes mais la pointe à côté : trois quarts des points.
--
--  CE QUE CE FICHIER TOUCHE : des fonctions seulement, aucune table.
--  Cinq fonctions du 073 apprennent les trois types : quiz_question_invalide,
--  quiz_question_publique, quiz_question_corrigee, quiz_juger, quiz_pourquoi.
--  Elles ne sont pas recopiées : chacune est RANGÉE sous le nom
--  « …_avant_074 », et sa remplaçante, de quelques lignes, lui passe toutes
--  les questions des anciens types.
--  Fonctions neuves : les cinq « …_avant_074 » et cinq petites « quiz_074_… ».
--  🔴 Rejouer 047, 052, 053 ou 062 remet les anciennes : rejouer alors 073,
--  PUIS 074. Rejouer 073 seul demande aussi de rejouer 074 juste après.
--
--  POIDS : rien de plus en base, une question pèse ce qu'elle pesait.
--
--  Suppose 073 en place. Rejouable.
--  Bancs : _outils/tests/quiz-base.py (+ quiz-legende.test.sql) et
--  quiz-legende-parcours.py (navigateur).
--  Ordre de publication : ce fichier, PUIS le site, PUIS les quiz.
-- ============================================================


-- ------------------------------------------------------------
--  1. Ranger les cinq fonctions d'avant. Au second passage, la fonction en
--     place est déjà celle du 074 (elle cite « _avant_074 ») : on n'y touche pas.
-- ------------------------------------------------------------
do $$
declare
  f record;
begin
  if to_regprocedure('public.quiz_ordre_neutre(jsonb)') is null then
    raise exception 'Il manque le fichier 073 : le passer d''abord, puis celui-ci.';
  end if;
  for f in select * from (values
      ('quiz_question_invalide', 'jsonb'), ('quiz_question_publique', 'jsonb'),
      ('quiz_question_corrigee', 'jsonb'), ('quiz_juger', 'jsonb, jsonb'),
      ('quiz_pourquoi', 'jsonb, text')) x(nom, args)
  loop
    continue when (select p.prosrc from pg_catalog.pg_proc p
                    where p.oid = to_regprocedure(format('public.%I(%s)', f.nom, f.args))) like '%\_avant\_074%';
    execute format('drop function if exists public.%I(%s)', f.nom || '_avant_074', f.args);
    execute format('alter function public.%I(%s) rename to %I', f.nom, f.args, f.nom || '_avant_074');
  end loop;
end $$;


-- ------------------------------------------------------------
--  2. Deux petits outils
-- ------------------------------------------------------------
-- Tous les textes à mélanger : d'abord les bons (repères ou étapes), puis les
-- leurres ou les intrus. Le rang dans cette liste est l'indice d'origine.
create or replace function public.quiz_074_textes(q jsonb)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select coalesce(jsonb_agg(x.t order by x.g, x.o), '[]'::jsonb) from (
    select 1 g, e.o, e.v->'t' t from jsonb_array_elements(case when q->>'type' = 'legende' then q->'legende'->'points' end) with ordinality e(v, o)
    union all
    select 2, e.o, e.v from jsonb_array_elements(case when q->>'type' = 'legende' then q->'legende'->'leurres' end) with ordinality e(v, o)
    union all
    select 1, e.o, e.v from jsonb_array_elements(case when q->>'type' = 'protocole' then q->'protocole'->'etapes' end) with ordinality e(v, o)
    union all
    select 2, e.o, e.v->0 from jsonb_array_elements(case when q->>'type' = 'protocole' then q->'protocole'->'intrus' end) with ordinality e(v, o)
  ) x
$$;

-- Deux nombres, de taille raisonnable : une place ou un déplacement sur le quadrillage
create or replace function public.quiz_074_couple(v jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case when jsonb_typeof(v) is distinct from 'array' then false
              when jsonb_array_length(v) <> 2 then false
              when jsonb_typeof(v->0) <> 'number' or jsonb_typeof(v->1) <> 'number' then false
              else abs((v->>0)::numeric) <= 100 and abs((v->>1)::numeric) <= 100 end
$$;


-- ------------------------------------------------------------
--  3. Le validateur
-- ------------------------------------------------------------
create or replace function public.quiz_074_invalide(q jsonb)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  t text := q->>'type';
  z jsonb := q->(q->>'type');
  textes jsonb;
  c jsonb;
  u text;
  long integer;
  pas numeric;
  tol numeric;
  a numeric; b numeric;   -- la pointe de la flèche, ou le croisement le plus proche
begin
  if coalesce(jsonb_typeof(z), '') <> 'object' then return t || ' manquant'; end if;

  if t in ('legende', 'protocole') then
    if t = 'legende' then
      if coalesce(jsonb_typeof(z->'src'), '') <> 'string' or btrim(z->>'src') = '' or length(z->>'src') > 500 then
        return 'image à légender manquante (legende.src)';
      end if;
      if z ? 'alt' and jsonb_typeof(z->'alt') <> 'string' then return 'legende.alt : un texte'; end if;
      if coalesce(jsonb_typeof(z->'points'), '') <> 'array' then return 'legende.points manquants'; end if;
      if jsonb_array_length(z->'points') not between 3 and 8 then return 'legende.points : trois à huit repères'; end if;
      for c in select value from jsonb_array_elements(z->'points') loop
        if coalesce(jsonb_typeof(c->'t'), '') <> 'string' or coalesce(jsonb_typeof(c->'x'), '') <> 'number'
           or coalesce(jsonb_typeof(c->'y'), '') <> 'number' then
          return 'chaque repère est { "x": 23.5, "y": 40, "t": "texte" }';
        end if;
        if (c->>'x')::numeric not between 0 and 100 or (c->>'y')::numeric not between 0 and 100 then
          return 'repère « ' || (c->>'t') || ' » : x et y sont des pourcentages, de 0 à 100';
        end if;
      end loop;
      if (select count(distinct (e->'x', e->'y')) from jsonb_array_elements(z->'points') e) < jsonb_array_length(z->'points') then
        return 'deux repères sont au même endroit';
      end if;
      if z ? 'leurres' then
        if jsonb_typeof(z->'leurres') <> 'array' then return 'legende.leurres : une liste de textes'; end if;
        if jsonb_array_length(z->'leurres') > 3 then return 'legende.leurres : trois au plus'; end if;
      end if;
      long := 40;
    else
      if coalesce(jsonb_typeof(z->'etapes'), '') <> 'array' then return 'protocole.etapes manquantes'; end if;
      if jsonb_array_length(z->'etapes') not between 3 and 7 then return 'protocole.etapes : trois à sept étapes, dans le bon ordre'; end if;
      if z ? 'intrus' then
        if jsonb_typeof(z->'intrus') <> 'array' then return 'protocole.intrus : une liste'; end if;
        if jsonb_array_length(z->'intrus') > 4 then return 'protocole.intrus : quatre au plus'; end if;
        for c in select value from jsonb_array_elements(z->'intrus') loop
          if jsonb_typeof(c) <> 'array' or coalesce(jsonb_typeof(c->1), '') <> 'string' or btrim(c->>1) = '' then
            return 'chaque intrus est [texte, pourquoi c''est une erreur]';
          end if;
        end loop;
      end if;
      long := 110;
    end if;
    textes := public.quiz_074_textes(q);
    for c in select value from jsonb_array_elements(textes) loop
      if jsonb_typeof(c) <> 'string' or btrim(c #>> '{}') = '' then return 'un texte est vide'; end if;
      if length(c #>> '{}') > long then return 'texte trop long (' || long || ' caractères au plus) : ' || left(c #>> '{}', 30) || '…'; end if;
    end loop;
    if (select count(distinct btrim(e)) from jsonb_array_elements_text(textes) e) < jsonb_array_length(textes) then
      return 'deux textes sont identiques';
    end if;
    return null;
  end if;

  -- la flèche
  foreach u in array array['l', 'h'] loop
    if coalesce(jsonb_typeof(z->u), '') <> 'number' then return 'vecteur.' || u || ' : un nombre de carreaux'; end if;
    if (z->>u)::numeric not between 3 and 40 or mod((z->>u)::numeric, 1) <> 0 then
      return 'vecteur.' || u || ' : de 3 à 40 carreaux, un nombre entier';
    end if;
  end loop;
  pas := 1; tol := 0.5;
  if z ? 'pas' then
    if z->'pas' not in ('1'::jsonb, '0.5'::jsonb) then return 'vecteur.pas : 1 ou 0.5'; end if;
    pas := (z->>'pas')::numeric;
  end if;
  if z ? 'tolerance' then
    if jsonb_typeof(z->'tolerance') <> 'number' then return 'vecteur.tolerance : un nombre de carreaux'; end if;
    tol := (z->>'tolerance')::numeric;
    if tol not between 0 and 5 then return 'vecteur.tolerance : de 0 à 5 carreaux'; end if;
  end if;
  if not public.quiz_074_couple(z->'origine') then return 'vecteur.origine : [x, y], en carreaux'; end if;
  if not public.quiz_074_couple(z->'valeur') then return 'vecteur.valeur : [dx, dy], en carreaux'; end if;
  if (z->'origine'->>0)::numeric not between 0 and (z->>'l')::numeric or (z->'origine'->>1)::numeric not between 0 and (z->>'h')::numeric
     or mod((z->'origine'->>0)::numeric, pas) <> 0 or mod((z->'origine'->>1)::numeric, pas) <> 0 then
    return 'vecteur.origine : un croisement du quadrillage';
  end if;
  if (z->'valeur'->>0)::numeric = 0 and (z->'valeur'->>1)::numeric = 0 then return 'vecteur.valeur : la flèche est nulle'; end if;
  -- l'élève ne peut viser qu'un croisement : il en faut un assez près de la réponse, dans le cadre
  a := round((z->'valeur'->>0)::numeric / pas) * pas; b := round((z->'valeur'->>1)::numeric / pas) * pas;
  if sqrt(power(a - (z->'valeur'->>0)::numeric, 2) + power(b - (z->'valeur'->>1)::numeric, 2)) > tol + 1e-9 then
    return 'vecteur.valeur : aucun croisement à la tolérance près';
  end if;
  if (z->'origine'->>0)::numeric + a not between 0 and (z->>'l')::numeric
     or (z->'origine'->>1)::numeric + b not between 0 and (z->>'h')::numeric then
    return 'vecteur : la flèche attendue sort du quadrillage';
  end if;
  if coalesce(jsonb_typeof(z->'nom'), '') <> 'string' or btrim(z->>'nom') = '' or length(z->>'nom') > 8 then
    return 'vecteur.nom : le nom de la flèche, sans la flèche (« ∑F »)';
  end if;
  if z ? 'echelle' and (jsonb_typeof(z->'echelle') <> 'string' or length(z->>'echelle') > 80) then
    return 'vecteur.echelle : un texte court (80 caractères)';
  end if;
  if length(coalesce(z->>'indice', '')) > 16 then return 'vecteur.indice : 16 caractères au plus'; end if;
  if z ? 'donnes' then
    if jsonb_typeof(z->'donnes') <> 'array' then return 'vecteur.donnes : une liste de flèches'; end if;
    if jsonb_array_length(z->'donnes') > 4 then return 'vecteur.donnes : quatre flèches au plus'; end if;
    for c in select value from jsonb_array_elements(z->'donnes') loop
      if not public.quiz_074_couple(c->'de') or not public.quiz_074_couple(c->'v') then
        return 'chaque flèche donnée a « de » et « v », deux couples de nombres';
      end if;
      if (c->'v'->>0)::numeric = 0 and (c->'v'->>1)::numeric = 0 then return 'une flèche donnée est nulle'; end if;
      if (c->'de'->>0)::numeric not between 0 and (z->>'l')::numeric or (c->'de'->>1)::numeric not between 0 and (z->>'h')::numeric
         or (c->'de'->>0)::numeric + (c->'v'->>0)::numeric not between 0 and (z->>'l')::numeric
         or (c->'de'->>1)::numeric + (c->'v'->>1)::numeric not between 0 and (z->>'h')::numeric then
        return 'une flèche donnée sort du quadrillage';
      end if;
      if coalesce(jsonb_typeof(c->'nom'), '') <> 'string' or btrim(c->>'nom') = '' or length(c->>'nom') > 8
         or length(coalesce(c->>'indice', '')) > 16 then
        return 'chaque flèche donnée a un nom court (« F »), et un indice facultatif (« 1 »)';
      end if;
      if c ? 'couleur' and coalesce(c->>'couleur', '') not in ('violet', 'rouge', 'bleu', 'vert', 'or') then
        return 'couleur d''une flèche : violet, rouge, bleu, vert ou or';
      end if;
    end loop;
  end if;
  if z ? 'pieges' then
    if jsonb_typeof(z->'pieges') <> 'array' then return 'vecteur.pieges : une liste'; end if;
    for c in select value from jsonb_array_elements(z->'pieges') loop
      if not public.quiz_074_couple(c->'v') or coalesce(jsonb_typeof(c->'message'), '') <> 'string' or btrim(c->>'message') = '' then
        return 'chaque piège est { "v": [dx, dy], "message": "…" }';
      end if;
      if sqrt(power((c->'v'->>0)::numeric - (z->'valeur'->>0)::numeric, 2)
            + power((c->'v'->>1)::numeric - (z->'valeur'->>1)::numeric, 2)) <= tol + 1e-9 then
        return 'un piège est aussi une bonne réponse';
      end if;
    end loop;
  end if;
  return null;
end;
$$;

-- Les champs communs (énoncé, temps, indice, image de correction, son…)
-- passent par le validateur d'avant, sous les habits d'un vrai / faux.
create or replace function public.quiz_question_invalide(q jsonb)
returns text
language sql
immutable
set search_path = ''
as $$
  select case when q->>'type' in ('legende', 'protocole', 'vecteur')
    then coalesce(public.quiz_question_invalide_avant_074((q - 'options') || '{"type": "vf", "correct": [0]}'::jsonb),
                  public.quiz_074_invalide(q))
    else public.quiz_question_invalide_avant_074(q) end
$$;


-- ------------------------------------------------------------
--  4. Ce que l'élève voit pendant la question
-- ------------------------------------------------------------
create or replace function public.quiz_074_publique(q jsonb)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  with cartes as (       -- l'identifiant est le rang dans l'ordre neutre
    select jsonb_agg(jsonb_build_object('id', m.o - 1, 'texte', t.l->(m.v)) order by m.o) l
      from (select public.quiz_074_textes(q) l) t, unnest(public.quiz_ordre_neutre(t.l)) with ordinality m(v, o))
  select case q->>'type'
    when 'legende' then jsonb_build_object('legende', jsonb_build_object(
      'src', q->'legende'->'src', 'alt', q->'legende'->'alt',
      'points', (select jsonb_agg(jsonb_build_object('x', e.v->'x', 'y', e.v->'y') order by e.o)
                   from jsonb_array_elements(q->'legende'->'points') with ordinality e(v, o)),
      'etiquettes', (select l from cartes)))
    when 'protocole' then jsonb_build_object('protocole', jsonb_build_object('cartes', (select l from cartes)))
    when 'vecteur' then jsonb_build_object('vecteur', jsonb_build_object(
      'l', q->'vecteur'->'l', 'h', q->'vecteur'->'h', 'pas', coalesce(q->'vecteur'->'pas', '1'::jsonb),
      'origine', q->'vecteur'->'origine', 'nom', q->'vecteur'->'nom', 'indice', q->'vecteur'->'indice',
      'echelle', q->'vecteur'->'echelle',
      'donnes', coalesce((select jsonb_agg(jsonb_build_object('de', e.v->'de', 'v', e.v->'v', 'nom', e.v->'nom',
                                                              'indice', e.v->'indice', 'couleur', e.v->'couleur') order by e.o)
                            from jsonb_array_elements(q->'vecteur'->'donnes') with ordinality e(v, o)), '[]'::jsonb)))
    else '{}'::jsonb end
$$;

create or replace function public.quiz_question_publique(q jsonb)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select public.quiz_question_publique_avant_074(q) || jsonb_strip_nulls(public.quiz_074_publique(q))
$$;


-- ------------------------------------------------------------
--  5. La correction
-- ------------------------------------------------------------
create or replace function public.quiz_question_corrigee(q jsonb)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select public.quiz_question_corrigee_avant_074(q) || case q->>'type'
    when 'legende'   then jsonb_build_object('legende', q->'legende')
    when 'protocole' then jsonb_build_object('protocole', q->'protocole')
    when 'vecteur'   then jsonb_build_object('vecteur', (q->'vecteur') - 'pieges')
    else '{}'::jsonb end
$$;


-- ------------------------------------------------------------
--  6. Le jugement
-- ------------------------------------------------------------
create or replace function public.quiz_074_juger(q jsonb, r jsonb)
returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
declare
  t text := q->>'type';
  rien constant jsonb := '{"juste": false, "categorie": "autre", "part": 0}';
  place integer[];          -- rang dans l'ordre neutre → indice d'origine
  suite integer[];
  longueurs integer[] := '{}';
  n integer;
  i integer := 0;
  intrus integer;
  k integer; j integer; m integer;
  p jsonb;
  x double precision; y double precision;   -- la flèche de l'élève
  a double precision; b double precision;   -- la flèche attendue
  tol double precision;
  sens boolean;
  norme boolean;
  part numeric;
begin
  if coalesce(jsonb_typeof(r), '') <> 'object' then return rien; end if;

  -- Un point par repère juste. Une étiquette posée deux fois, ou deux
  -- étiquettes sur un même repère, ne comptent pas.
  if t = 'legende' then
    if coalesce(jsonb_typeof(r->'legende'), '') <> 'array' then return rien; end if;
    n := jsonb_array_length(q->'legende'->'points');
    place := public.quiz_ordre_neutre(public.quiz_074_textes(q));
    select count(*) into i from (
      select s.e, s.r, count(*) over (partition by s.e) ne, count(*) over (partition by s.r) nr from (
        select case when c.v->>0 ~ '^(0|[1-9][0-9]?)$' then (c.v->>0)::integer end e,
               case when c.v->>1 ~ '^[0-9]$' then (c.v->>1)::integer end r
          from jsonb_array_elements(r->'legende') c(v)) s) z
     where z.ne = 1 and z.nr = 1 and z.r < n and place[z.e + 1] = z.r;

  -- La plus longue suite d'étapes dans le bon ordre, moins les intrus posés.
  -- Un identifiant répété ou inconnu annule la réponse : répéter toutes les
  -- cartes dans tous les ordres contiendrait toujours la bonne suite.
  elsif t = 'protocole' then
    if coalesce(jsonb_typeof(r->'protocole'), '') <> 'array' then return rien; end if;
    n := jsonb_array_length(q->'protocole'->'etapes');
    place := public.quiz_ordre_neutre(public.quiz_074_textes(q));
    select array_agg(case when c.v ~ '^(0|[1-9][0-9]?)$' then place[c.v::integer + 1] end order by c.o) into suite
      from jsonb_array_elements_text(r->'protocole') with ordinality c(v, o);
    if suite is null or (select count(distinct s) < count(*) from unnest(suite) s) then return rien; end if;
    select count(*) filter (where s >= n), coalesce(array_agg(s order by o) filter (where s < n), '{}')
      into intrus, suite from unnest(suite) with ordinality u(s, o);
    for k in 1 .. cardinality(suite) loop
      m := 1;
      for j in 1 .. k - 1 loop
        if suite[j] < suite[k] then m := greatest(m, longueurs[j] + 1); end if;
      end loop;
      longueurs := longueurs || m;
      i := greatest(i, m);
    end loop;
    i := greatest(0, i - intrus);

  -- Deux points : la direction et le sens, la norme.
  elsif t = 'vecteur' then
    if not public.quiz_074_couple(r->'v') then return rien; end if;
    x := (r->'v'->>0)::double precision; y := (r->'v'->>1)::double precision;
    a := (q->'vecteur'->'valeur'->>0)::double precision; b := (q->'vecteur'->'valeur'->>1)::double precision;
    tol := coalesce((q->'vecteur'->>'tolerance')::double precision, 0.5) + 1e-9;
    if x = 0 and y = 0 then return rien; end if;
    if sqrt((x - a) * (x - a) + (y - b) * (y - b)) <= tol then
      return jsonb_build_object('juste', true, 'categorie', 'juste', 'part', 1);
    end if;
    sens := abs(atan2d(a * y - b * x, a * x + b * y)) <= 8 + 1e-9;
    norme := abs(sqrt(x * x + y * y) - sqrt(a * a + b * b)) <= tol;
    -- les deux à peu près, mais la pointe à côté : trois quarts des points, jamais tout
    part := case when sens and norme then 0.75 else (sens::integer + norme::integer) / 2.0 end;
    k := 0;
    for p in select value from jsonb_array_elements(coalesce(q->'vecteur'->'pieges', '[]'::jsonb)) loop
      if sqrt(power(x - (p->'v'->>0)::double precision, 2) + power(y - (p->'v'->>1)::double precision, 2)) <= tol then
        return jsonb_build_object('juste', false, 'categorie', 'piege:' || k, 'part', round(part, 3));
      end if;
      k := k + 1;
    end loop;
    return jsonb_build_object('juste', false, 'part', round(part, 3),
      'categorie', case when sens and norme then 'partiel:2' when sens then 'direction' when norme then 'norme' else 'faux' end);
  else
    return rien;
  end if;

  return jsonb_build_object('juste', i = n, 'part', round(i::numeric / n, 3),
    'categorie', case when i = n then 'juste' when i = 0 then 'faux' else 'partiel:' || i end);
end;
$$;

create or replace function public.quiz_juger(q jsonb, r jsonb)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select case when q->>'type' in ('legende', 'protocole', 'vecteur')
    then public.quiz_074_juger(q, r) else public.quiz_juger_avant_074(q, r) end
$$;


-- ------------------------------------------------------------
--  7. Le « pourquoi » : les pièges de la flèche
-- ------------------------------------------------------------
create or replace function public.quiz_pourquoi(q jsonb, categorie text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case when q->>'type' = 'vecteur' and categorie ~ '^piege:[0-9]+$'
    then q->'vecteur'->'pieges'->(substr(categorie, 7)::integer)->>'message'
    else public.quiz_pourquoi_avant_074(q, categorie) end
$$;


-- ------------------------------------------------------------
--  8. Droits : ceux du 047. Seul le validateur s'appelle depuis l'éditeur
--     (compte enseignant) ; il s'exécute avec les droits de qui l'appelle,
--     donc les petites fonctions dont il se sert aussi.
-- ------------------------------------------------------------
revoke execute on function
  public.quiz_question_invalide(jsonb), public.quiz_question_publique(jsonb), public.quiz_question_corrigee(jsonb),
  public.quiz_juger(jsonb, jsonb), public.quiz_pourquoi(jsonb, text),
  public.quiz_question_invalide_avant_074(jsonb), public.quiz_question_publique_avant_074(jsonb),
  public.quiz_question_corrigee_avant_074(jsonb), public.quiz_juger_avant_074(jsonb, jsonb),
  public.quiz_pourquoi_avant_074(jsonb, text),
  public.quiz_074_textes(jsonb), public.quiz_074_couple(jsonb), public.quiz_074_invalide(jsonb),
  public.quiz_074_publique(jsonb), public.quiz_074_juger(jsonb, jsonb)
  from public, anon, authenticated;
grant execute on function
  public.quiz_question_invalide(jsonb), public.quiz_question_invalide_avant_074(jsonb),
  public.quiz_074_invalide(jsonb), public.quiz_074_textes(jsonb), public.quiz_074_couple(jsonb)
  to authenticated;

select public.verrouiller_observateurs();

select public.quiz_question_invalide('{"type":"protocole","enonce":"Essai","protocole":{"etapes":["a","b","c"],"intrus":[["d","Erreur."]]}}'::jsonb) is null
  as les_trois_types_sont_en_place;
