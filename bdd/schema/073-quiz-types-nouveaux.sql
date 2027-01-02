-- ============================================================
--  073 — Diapason : six nouvelles façons de poser une question
--
--  BESOIN (Loïc, 31/12/2026)
--  « N'hésite pas à me faire des propositions de nouveaux types de
--    questions. Et sois un petit peu inventif. » Pour les quiz de son de
--  1re ES, puis pour toutes les classes.
--
--  TROIS TYPES NEUFS
--    reglage  « Règle la courbe » : deux curseurs (fréquence, amplitude),
--             le signal se dessine en direct
--             { "tmax": 10, "f": { min, max, pas, depart, valeur, tolerance },
--               "a": { … } facultatif, "pieges": [{ "f": 125, "message": "…" }] }
--             réponse { "f": 250, "a": 2 }
--    axe      « Place sur l'axe » : des étiquettes à poser sur une échelle
--             { "min", "max", "pas", "grad", "unite", "titre", "tolerance",
--               "etiquettes": [{ "t": "…", "v": 60, "tolerance": 10 }] }
--             réponse { "places": [[identifiant, valeur], …] }
--    tri      « Trie vite » : des cartes à ranger dans deux à quatre boîtes
--             { "boites": ["…", "…"], "cartes": [["texte", 0], …] }
--             réponse { "tri": [[identifiant, boîte], …] }
--
--  TROIS CHAMPS NEUFS, sur les types existants
--    son      { "pistes": [{ "nom": "Son A", "f": 440, "a": [1, .5] }] } :
--             l'écran projeté joue le son (le téléphone seulement quand
--             l'élève s'entraîne seul). Sur n'importe quel type ;
--    devoile  ["…", "…"] : « Qui suis-je ? », des indices qui sortent un
--             par un pendant le chrono (QCM ou mot à taper) ;
--    lignes   true : « Trouve l'erreur », les options d'un QCM se lisent
--             comme les lignes d'un calcul.
--  Un quiz qui n'emploie rien de tout cela se comporte comme avant.
--
--  🔴 RIEN DE LA RÉPONSE NE SORT PENDANT LA QUESTION
--  · reglage : ni la valeur attendue, ni la tolérance, ni les pièges ;
--  · axe et tri : les étiquettes partent dans un ordre neutre
--    (quiz_ordre_neutre), avec leur rang dans CET ordre pour identifiant ;
--  · devoile : un indice ne quitte pas la base avant son heure ;
--  · mot à taper, anciens quiz compris : la notion (« Le timbre ») donnait
--    parfois le mot cherché. Elle ne s'affiche plus qu'à la correction.
--
--  RÉPONSES FABRIQUÉES dans l'inspecteur du navigateur : un identifiant ne
--  s'écrit que d'une façon (« 00 » comptait pour un second essai, dans
--  l'association aussi), et la taille d'une réponse se mesure en toutes lettres.
--
--  LES SONS SE LISENT : l'écran projeté et les téléphones montrent, dès la
--  question, le signal de chaque son et sa fréquence. Reconnaître une
--  fréquence à l'oreille n'est pas demandé, le son illustre. En classe, le
--  téléphone les reçoit sous le nom « graphes » : il ne joue rien.
--
--  LA FIN DU TEMPS : une réponse placée mais pas envoyée part toute seule,
--  juste avant la fin. « Arrêter le chrono » (quiz_piloter, action
--  « presser ») laisse donc quatre secondes, au lieu de couper net ; un
--  second appui corrige tout de suite, comme avant.
--
--  LES POINTS : partiels, comme pour l'association. reglage : un par
--  curseur juste ; axe : un par étiquette bien placée ; tri : un par carte
--  bien rangée. Le temps de réponse pèse ensuite, comme partout.
--
--  CE QUE CE FICHIER TOUCHE : des fonctions seulement, aucune table.
--  Fonction neuve : quiz_ordre_neutre. Réécrites à l'identique, plus les
--  nouveautés marquées « 073 » : quiz_question_invalide,
--  quiz_question_publique, quiz_question_corrigee (053), quiz_juger,
--  quiz_pourquoi, quiz_piloter (047), quiz_etat et quiz_repondre (062).
--  🔴 Rejouer 047, 052, 053 ou 062 après celui-ci remettrait les anciennes :
--  rejouer alors 073 juste après.
--
--  POIDS : rien de plus en base, une question pèse ce qu'elle pesait.
--
--  Suppose 047, 048, 052, 053 et 062 en place. Rejouable.
--  Bancs : _outils/tests/quiz-base.py (+ quiz-types.test.sql) et
--  quiz-types-parcours.py (navigateur).
--  Ordre de publication : ce fichier, PUIS le site, PUIS les quiz.
-- ============================================================


-- ------------------------------------------------------------
--  1. L'ordre neutre : un brassage tiré du texte lui-même (une somme des
--     codes de ses caractères, pesés selon leur place). Il ne dit rien de
--     la réponse, et l'écran projeté le refait à l'identique
--     (quiz-types.js, ordreNeutre).
-- ------------------------------------------------------------
create or replace function public.quiz_ordre_neutre(liste jsonb)
returns integer[]
language sql
immutable
set search_path = ''
as $$
  select coalesce(array_agg((x.o - 1)::integer order by
           (select sum(ascii(c.v) * ((c.p * 37) % 101 + 1)) % 997
              from regexp_split_to_table(x.t, '') with ordinality c(v, p)),
           x.t collate "C", x.o), '{}')
    from jsonb_array_elements_text(coalesce(liste, '[]'::jsonb)) with ordinality x(t, o)
$$;


-- ------------------------------------------------------------
--  2. Le validateur (053 + les nouveautés)
-- ------------------------------------------------------------
create or replace function public.quiz_question_invalide(q jsonb)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  t text := q->>'type';
  n integer;
  c jsonb;
  k text;
  u text;
begin
  if coalesce(jsonb_typeof(q), '') <> 'object' then return 'une question doit être un objet'; end if;
  if t is null or t not in ('qcm', 'vf', 'num', 'ordre', 'zone', 'assoc', 'mot', 'curseur',
                               'reglage', 'axe', 'tri') then
    return 'type inconnu : ' || coalesce(t, '(vide)');
  end if;
  if coalesce(btrim(q->>'enonce'), '') = '' then return 'énoncé vide'; end if;
  if q ? 'temps' and (coalesce(jsonb_typeof(q->'temps'), '') <> 'number'
                      or (q->>'temps')::numeric < 5 or (q->>'temps')::numeric > 240) then
    return 'temps hors de 5 à 240 s';
  end if;

  -- 053 : les champs communs nouveaux
  if q ? 'indice' then
    if coalesce(jsonb_typeof(q->'indice'), '') <> 'string' or btrim(q->>'indice') = '' then
      return 'indice vide : écrire le texte de l''indice, ou retirer le champ';
    end if;
    if length(q->>'indice') > 800 then return 'indice trop long (800 caractères au plus)'; end if;
  end if;
  if q ? 'calculatrice' and coalesce(jsonb_typeof(q->'calculatrice'), '') <> 'boolean' then
    return 'calculatrice : true ou false';
  end if;
  if q ? 'image_correction' and (coalesce(jsonb_typeof(q->'image_correction'), '') <> 'object'
       or coalesce(jsonb_typeof(q->'image_correction'->'src'), '') <> 'string'
       or btrim(q->'image_correction'->>'src') = '' or length(q->'image_correction'->>'src') > 500) then
    return 'image_correction : { "src": "assets/img/…", "alt": "…" }';
  end if;
  if q ? 'echelle' and (coalesce(jsonb_typeof(q->'echelle'), '') <> 'array' or jsonb_array_length(q->'echelle') <> 2
       or exists (select 1 from jsonb_array_elements(q->'echelle') e
                   where jsonb_typeof(e) <> 'string' or length(e #>> '{}') > 80)) then
    return 'echelle : deux libellés, ["en haut", "en bas"]';
  end if;

  -- 073 : le son, les indices qui se dévoilent, les lignes de calcul
  if q ? 'son' then
    if coalesce(jsonb_typeof(q->'son'->'pistes'), '') <> 'array'
       or jsonb_array_length(q->'son'->'pistes') not between 1 and 6 then
      return 'son.pistes : une à six pistes';
    end if;
    for c in select value from jsonb_array_elements(q->'son'->'pistes') loop
      if coalesce(jsonb_typeof(c->'notes'), '') = 'array' then
        if jsonb_array_length(c->'notes') not between 1 and 24
           or exists (select 1 from jsonb_array_elements(c->'notes') x
                       where coalesce(jsonb_typeof(x->'f'), '') <> 'number'
                          or (x->>'f')::numeric not between 20 and 20000) then
          return 'son : chaque note a une fréquence f, de 20 à 20 000 Hz';
        end if;
      elsif coalesce(jsonb_typeof(c->'f'), '') <> 'number' or (c->>'f')::numeric not between 20 and 20000 then
        return 'son : chaque piste a une fréquence f, de 20 à 20 000 Hz';
      end if;
      if length(coalesce(c->>'nom', '')) > 40 then return 'son : nom de piste trop long (40 caractères)'; end if;
    end loop;
  end if;
  if q ? 'devoile' then
    if t not in ('qcm', 'mot') then return 'devoile : seulement pour un QCM ou un mot à taper'; end if;
    if coalesce(jsonb_typeof(q->'devoile'), '') <> 'array' or jsonb_array_length(q->'devoile') not between 2 and 6
       or exists (select 1 from jsonb_array_elements(q->'devoile') x
                   where jsonb_typeof(x) <> 'string' or btrim(x #>> '{}') = '' or length(x #>> '{}') > 300) then
      return 'devoile : deux à six indices, du plus vague au plus précis';
    end if;
  end if;
  if q ? 'lignes' and (t <> 'qcm' or coalesce(jsonb_typeof(q->'lignes'), '') <> 'boolean') then
    return 'lignes : true, et seulement pour un QCM';
  end if;

  if t in ('qcm', 'vf') then
    if t = 'vf' and not q ? 'options' then
      n := 2;                         -- « Vrai », « Faux » par défaut
    else
      if coalesce(jsonb_typeof(q->'options'), '') <> 'array' then return 'options manquantes'; end if;
      n := jsonb_array_length(q->'options');
    end if;
    if n < 2 or n > 6 then return 'il faut 2 à 6 options'; end if;
    if coalesce(jsonb_typeof(q->'correct'), '') <> 'array' or jsonb_array_length(q->'correct') = 0 then
      return 'bonne réponse manquante (correct : [indices])';
    end if;
    for c in select value from jsonb_array_elements(q->'correct') loop
      if coalesce(jsonb_typeof(c), '') <> 'number' or c::text::integer < 0 or c::text::integer >= n then
        return 'indice de bonne réponse hors des options';
      end if;
    end loop;
  elsif t = 'num' then
    if coalesce(jsonb_typeof(q->'num'), '') <> 'object' or coalesce(jsonb_typeof(q->'num'->'valeur'), '') <> 'number' then
      return 'valeur numérique attendue manquante (num.valeur)';
    end if;
    if q->'num' ? 'unites' and coalesce(jsonb_typeof(q->'num'->'unites'), '') <> 'array' then
      return 'num.unites doit être une liste';
    end if;
  elsif t = 'ordre' then
    if coalesce(jsonb_typeof(q->'items'), '') <> 'array' then return 'items manquants'; end if;
    n := jsonb_array_length(q->'items');
    if n < 2 or n > 8 then return 'il faut 2 à 8 éléments à ordonner'; end if;
  elsif t = 'zone' then
    if coalesce(jsonb_typeof(q->'zone'), '') <> 'object' or coalesce(q->'zone'->>'src', '') = '' then
      return 'image de la zone manquante (zone.src)';
    end if;
    if coalesce(jsonb_typeof(q->'zone'->'cibles'), '') <> 'array' or jsonb_array_length(q->'zone'->'cibles') = 0 then
      return 'zone.cibles manquantes';
    end if;
  elsif t = 'assoc' then
    if coalesce(jsonb_typeof(q->'paires'), '') <> 'array' then return 'paires manquantes'; end if;
    n := jsonb_array_length(q->'paires');
    if n < 3 or n > 6 then return 'il faut 3 à 6 paires'; end if;
    for c in select value from jsonb_array_elements(q->'paires') loop
      if coalesce(jsonb_typeof(c), '') <> 'array' or jsonb_array_length(c) <> 2
         or coalesce(btrim(c->>0), '') = '' or coalesce(btrim(c->>1), '') = '' then
        return 'chaque paire est [gauche, droite], deux textes non vides';
      end if;
    end loop;
  elsif t = 'mot' then
    if coalesce(jsonb_typeof(q->'mot'), '') <> 'object' or coalesce(jsonb_typeof(q->'mot'->'acceptes'), '') <> 'array'
       or jsonb_array_length(q->'mot'->'acceptes') = 0 then
      return 'réponses acceptées manquantes (mot.acceptes)';
    end if;
    if exists (select 1 from jsonb_array_elements_text(q->'mot'->'acceptes') a where public.quiz_normaliser(a) = '') then
      return 'une réponse acceptée est vide';
    end if;
  elsif t = 'curseur' then
    if coalesce(jsonb_typeof(q->'curseur'), '') <> 'object' then return 'réglages du curseur manquants (curseur)'; end if;
    if coalesce(jsonb_typeof(q->'curseur'->'min'), '') <> 'number' or coalesce(jsonb_typeof(q->'curseur'->'max'), '') <> 'number'
       or coalesce(jsonb_typeof(q->'curseur'->'valeur'), '') <> 'number' then
      return 'curseur.min, curseur.max et curseur.valeur sont des nombres';
    end if;
    if (q->'curseur'->>'min')::numeric >= (q->'curseur'->>'max')::numeric then return 'curseur.min doit être inférieur à curseur.max'; end if;
    if (q->'curseur'->>'valeur')::numeric not between (q->'curseur'->>'min')::numeric and (q->'curseur'->>'max')::numeric then
      return 'curseur.valeur hors de l''échelle';
    end if;
    if coalesce((q->'curseur'->>'pas')::numeric, 1) <= 0 or coalesce((q->'curseur'->>'tolerance')::numeric, 0) < 0 then
      return 'curseur.pas doit être positif, curseur.tolerance positive ou nulle';
    end if;
  -- 073
  elsif t = 'reglage' then
    if coalesce(jsonb_typeof(q->'reglage'->'f'), '') <> 'object' then return 'reglage.f manquant (la fréquence à régler)'; end if;
    if coalesce(jsonb_typeof(q->'reglage'->'tmax'), '') <> 'number' or (q->'reglage'->>'tmax')::numeric <= 0 then
      return 'reglage.tmax manquant : la durée affichée, en milliseconde';
    end if;
    -- une graduation nulle ou négative ferait tourner le dessin sans fin
    if q->'reglage' ? 'grad' then
      if jsonb_typeof(q->'reglage'->'grad') <> 'number' then return 'reglage.grad : un nombre'; end if;
      if (q->'reglage'->>'grad')::numeric <= 0 or (q->'reglage'->>'tmax')::numeric / (q->'reglage'->>'grad')::numeric > 60 then
        return 'reglage.grad : de une à soixante graduations';
      end if;
    end if;
    for k in select unnest(array['f', 'a']) loop
      c := q->'reglage'->k;
      continue when c is null;
      if coalesce(jsonb_typeof(c->'min'), '') <> 'number' or coalesce(jsonb_typeof(c->'max'), '') <> 'number'
         or coalesce(jsonb_typeof(c->'valeur'), '') <> 'number' or coalesce(jsonb_typeof(c->'depart'), '') <> 'number' then
        return 'reglage.' || k || ' : min, max, depart et valeur sont des nombres';
      end if;
      foreach u in array array['pas', 'tolerance'] loop
        if c ? u then
          if jsonb_typeof(c->u) <> 'number' then return 'reglage.' || k || '.' || u || ' : un nombre'; end if;
          if (c->>u)::numeric < 0 or (u = 'pas' and (c->>u)::numeric = 0) then return 'reglage.' || k || '.' || u || ' : positif'; end if;
        end if;
      end loop;
      if (c->>'min')::numeric >= (c->>'max')::numeric
         or (c->>'valeur')::numeric not between (c->>'min')::numeric and (c->>'max')::numeric
         or (c->>'depart')::numeric not between (c->>'min')::numeric and (c->>'max')::numeric then
        return 'reglage.' || k || ' : depart et valeur doivent tomber entre min et max';
      end if;
      if abs((c->>'depart')::numeric - (c->>'valeur')::numeric) <= coalesce((c->>'tolerance')::numeric, 0) then
        return 'reglage.' || k || ' : le départ est déjà la bonne réponse';
      end if;
    end loop;
  elsif t = 'axe' then
    if coalesce(jsonb_typeof(q->'axe'->'min'), '') <> 'number' or coalesce(jsonb_typeof(q->'axe'->'max'), '') <> 'number'
       or (q->'axe'->>'min')::numeric >= (q->'axe'->>'max')::numeric then
      return 'axe.min et axe.max : deux nombres, dans l''ordre';
    end if;
    foreach u in array array['pas', 'grad', 'tolerance'] loop
      if q->'axe' ? u then
        if jsonb_typeof(q->'axe'->u) <> 'number' then return 'axe.' || u || ' : un nombre'; end if;
        if (q->'axe'->>u)::numeric < 0 or (u <> 'tolerance' and (q->'axe'->>u)::numeric = 0) then return 'axe.' || u || ' : positif'; end if;
      end if;
    end loop;
    if q->'axe' ? 'grad' then
      if ((q->'axe'->>'max')::numeric - (q->'axe'->>'min')::numeric) / (q->'axe'->>'grad')::numeric > 60 then
        return 'axe.grad : de une à soixante graduations';
      end if;
    end if;
    if coalesce(jsonb_typeof(q->'axe'->'etiquettes'), '') <> 'array'
       or jsonb_array_length(q->'axe'->'etiquettes') not between 2 and 7 then
      return 'axe.etiquettes : deux à sept étiquettes';
    end if;
    for c in select value from jsonb_array_elements(q->'axe'->'etiquettes') loop
      if coalesce(btrim(c->>'t'), '') = '' or coalesce(jsonb_typeof(c->'v'), '') <> 'number'
         or (c->>'v')::numeric not between (q->'axe'->>'min')::numeric and (q->'axe'->>'max')::numeric then
        return 'chaque étiquette est { "t": texte, "v": place sur l''axe }';
      end if;
      if c ? 'tolerance' then
        if jsonb_typeof(c->'tolerance') <> 'number' then return 'la tolérance d''une étiquette est un nombre'; end if;
        if (c->>'tolerance')::numeric < 0 then return 'la tolérance d''une étiquette est positive'; end if;
      end if;
    end loop;
  elsif t = 'tri' then
    if coalesce(jsonb_typeof(q->'tri'->'boites'), '') <> 'array' or jsonb_array_length(q->'tri'->'boites') not between 2 and 4 then
      return 'tri.boites : deux à quatre boîtes';
    end if;
    n := jsonb_array_length(q->'tri'->'boites');
    if coalesce(jsonb_typeof(q->'tri'->'cartes'), '') <> 'array' or jsonb_array_length(q->'tri'->'cartes') not between 3 and 12 then
      return 'tri.cartes : trois à douze cartes';
    end if;
    for c in select value from jsonb_array_elements(q->'tri'->'cartes') loop
      if coalesce(jsonb_typeof(c), '') <> 'array' or coalesce(btrim(c->>0), '') = ''
         or coalesce(jsonb_typeof(c->1), '') <> 'number' or (c->>1)::integer not between 0 and n - 1 then
        return 'chaque carte est [texte, numéro de la boîte à partir de 0]';
      end if;
    end loop;
  end if;
  return null;
end;
$$;


-- ------------------------------------------------------------
--  3. Ce que l'élève voit pendant la question (053 + les nouveautés)
-- ------------------------------------------------------------
create or replace function public.quiz_question_publique(q jsonb)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_strip_nulls(jsonb_build_object(
    'type',    q->>'type',
    'enonce',  q->'enonce',
    'notion',  q->'notion',
    'temps',   coalesce(q->'temps', '20'::jsonb),
    'image',   q->'image',
    'options', case when q->>'type' = 'vf' then coalesce(q->'options', '["Vrai","Faux"]'::jsonb)
                    when q->>'type' = 'qcm' then q->'options' end,
    'multiple', case when q->>'type' = 'qcm' and jsonb_array_length(q->'correct') > 1 then true end,
    'unites',  case when q->>'type' = 'num' then q->'num'->'unites' end,
    -- l'identifiant est la POSITION affichée, pas l'indice d'origine
    'items',   case when q->>'type' = 'ordre' then (
                 select jsonb_agg(jsonb_build_object('id', m.o - 1, 'texte', q->'items'->(m.v::integer))
                                  order by m.o)
                 from jsonb_array_elements_text(q->'melange') with ordinality m(v, o)) end,
    'echelle', case when q->>'type' = 'ordre' and jsonb_typeof(q->'echelle') = 'array' then q->'echelle' end,
    'zone',    case when q->>'type' = 'zone' then jsonb_build_object('src', q->'zone'->'src', 'alt', q->'zone'->'alt') end,
    'gauche',  case when q->>'type' = 'assoc' then (
                 select jsonb_agg(p.v->0 order by p.o) from jsonb_array_elements(q->'paires') with ordinality p(v, o)) end,
    'droite',  case when q->>'type' = 'assoc' then (
                 select jsonb_agg(q->'paires'->(m.v::integer)->1 order by m.o)
                 from jsonb_array_elements_text(q->'melange') with ordinality m(v, o)) end,
    'indice',  case when q->>'type' = 'mot' then q->'mot'->'indice' end,
    'curseur', case when q->>'type' = 'curseur' then jsonb_build_object(
                 'min', q->'curseur'->'min', 'max', q->'curseur'->'max',
                 'pas', coalesce(q->'curseur'->'pas', '1'::jsonb), 'unite', q->'curseur'->'unite') end,
    'a_indice', case when jsonb_typeof(q->'indice') = 'string' and btrim(q->>'indice') <> '' then true end,
    'calculatrice', case when q->'calculatrice' = 'true'::jsonb then true end,
    -- 073 : « son » est allégé par quiz_etat en classe (le téléphone n'y joue rien)
    'son',     q->'son',
    'lignes',  case when q->'lignes' = 'true'::jsonb then true end,
    'reglage', case when q->>'type' = 'reglage' then jsonb_strip_nulls(jsonb_build_object(
                 'tmax', q->'reglage'->'tmax', 'grad', q->'reglage'->'grad', 'forme', q->'reglage'->'forme',
                 'amax', coalesce(q->'reglage'->'a'->'max', q->'reglage'->'amax'),
                 'f', (q->'reglage'->'f') - 'valeur' - 'tolerance',
                 'a', (q->'reglage'->'a') - 'valeur' - 'tolerance')) end,
    'axe',     case when q->>'type' = 'axe' then (q->'axe') - 'etiquettes' - 'tolerance' || jsonb_build_object('etiquettes', (
                 select jsonb_agg(jsonb_build_object('id', m.o - 1, 'texte', q->'axe'->'etiquettes'->(m.v)->'t') order by m.o)
                 from unnest(public.quiz_ordre_neutre((select jsonb_agg(e.v->'t' order by e.o)
                        from jsonb_array_elements(q->'axe'->'etiquettes') with ordinality e(v, o)))) with ordinality m(v, o))) end,
    'tri',     case when q->>'type' = 'tri' then jsonb_build_object('boites', q->'tri'->'boites', 'cartes', (
                 select jsonb_agg(jsonb_build_object('id', m.o - 1, 'texte', q->'tri'->'cartes'->(m.v)->0) order by m.o)
                 from unnest(public.quiz_ordre_neutre((select jsonb_agg(e.v->0 order by e.o)
                        from jsonb_array_elements(q->'tri'->'cartes') with ordinality e(v, o)))) with ordinality m(v, o))) end
  ))
$$;


-- ------------------------------------------------------------
--  4. La correction (053 + les nouveautés)
-- ------------------------------------------------------------
create or replace function public.quiz_question_corrigee(q jsonb)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_strip_nulls(jsonb_build_object(
    'correct', case when q->>'type' in ('qcm', 'vf') then q->'correct' end,
    'valeur',  case when q->>'type' = 'num' then q->'num'->'valeur'
                    when q->>'type' = 'curseur' then q->'curseur'->'valeur' end,
    'unite',   case when q->>'type' = 'num' then q->'num'->'unite'
                    when q->>'type' = 'curseur' then q->'curseur'->'unite' end,
    'tolerance', case when q->>'type' = 'curseur' then q->'curseur'->'tolerance' end,
    'autres',  case when q->>'type' = 'num' then q->'num'->'autres' end,
    'items',   case when q->>'type' = 'ordre' then q->'items' end,
    'cibles',  case when q->>'type' = 'zone' then q->'zone'->'cibles' end,
    'paires',  case when q->>'type' = 'assoc' then q->'paires' end,
    'acceptes', case when q->>'type' = 'mot' then q->'mot'->'acceptes' end,
    -- 073
    'reglage', case when q->>'type' = 'reglage' then q->'reglage' end,
    'etiquettes', case when q->>'type' = 'axe' then (
                 select jsonb_agg(jsonb_build_object('tolerance', coalesce(q->'axe'->'tolerance', q->'axe'->'pas', '0'::jsonb)) || e.v order by e.o)
                   from jsonb_array_elements(q->'axe'->'etiquettes') with ordinality e(v, o)) end,
    'cartes',  case when q->>'type' = 'tri' then q->'tri'->'cartes' end,
    'cours',   q->'cours',
    'revoir',  q->'revoir',
    'image_correction', case when jsonb_typeof(q->'image_correction') = 'object' then q->'image_correction' end
  ))
$$;


-- ------------------------------------------------------------
--  5. Le jugement (047 + les trois types)
-- ------------------------------------------------------------
create or replace function public.quiz_juger(q jsonb, r jsonb)
returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
declare
  t text := q->>'type';
  choix jsonb;
  attendu jsonb;
  v numeric;
  u text;
  tol numeric;
  p jsonb;
  i integer;
  n integer;
  c jsonb;
  ok boolean;
  marge numeric;
  place integer[];   -- 073
begin
  if t in ('qcm', 'vf') then
    if coalesce(jsonb_typeof(r->'choix'), '') <> 'array' then
      return jsonb_build_object('juste', false, 'categorie', 'autre');
    end if;
    select coalesce(jsonb_agg(distinct e::integer order by e::integer), '[]'::jsonb) into choix
      from jsonb_array_elements_text(r->'choix') e where e ~ '^[0-9]+$';
    select coalesce(jsonb_agg(distinct e::integer order by e::integer), '[]'::jsonb) into attendu
      from jsonb_array_elements_text(q->'correct') e;
    return jsonb_build_object(
      'juste', choix = attendu,
      'categorie', case when jsonb_array_length(choix) = 1 then choix->>0
                        when choix = attendu then 'juste' else 'faux' end);

  elsif t = 'num' then
    if coalesce(jsonb_typeof(r->'valeur'), '') <> 'number' then
      return jsonb_build_object('juste', false, 'categorie', 'autre');
    end if;
    v := (r->>'valeur')::numeric;
    u := coalesce(r->>'unite', '');
    tol := coalesce((q->'num'->>'tolerance')::numeric, 0.02);
    -- la bonne valeur, ou une écriture équivalente dans une autre unité
    for p in select jsonb_build_object('valeur', q->'num'->'valeur', 'unite', q->'num'->'unite')
             union all
             select value from jsonb_array_elements(coalesce(q->'num'->'autres', '[]'::jsonb)) loop
      if public.quiz_proche(v, (p->>'valeur')::numeric, tol) then
        if coalesce(p->>'unite', '') = '' or p->>'unite' = u then
          return jsonb_build_object('juste', true, 'categorie', 'juste');
        end if;
        return jsonb_build_object('juste', false, 'categorie', 'unite');
      end if;
    end loop;
    -- les erreurs attendues, prévues par l'auteur
    i := 0;
    for p in select value from jsonb_array_elements(coalesce(q->'num'->'pieges', '[]'::jsonb)) loop
      if jsonb_typeof(p->'valeur') = 'number'
         and public.quiz_proche(v, (p->>'valeur')::numeric, coalesce((p->>'tolerance')::numeric, tol))
         and (coalesce(p->>'unite', '') = '' or p->>'unite' = u) then
        return jsonb_build_object('juste', false, 'categorie', 'piege:' || i);
      end if;
      i := i + 1;
    end loop;
    return jsonb_build_object('juste', false, 'categorie', 'autre');

  elsif t = 'ordre' then
    n := jsonb_array_length(q->'items');
    if coalesce(jsonb_typeof(r->'ordre'), '') <> 'array' or jsonb_array_length(r->'ordre') <> n then
      return jsonb_build_object('juste', false, 'categorie', 'autre');
    end if;
    -- juste si la k-ième position choisie porte l'élément d'origine k
    select count(*) = n into ok
      from jsonb_array_elements_text(r->'ordre') with ordinality x(pos, k)
     where x.pos ~ '^[0-9]+$' and (q->'melange'->>(x.pos::integer))::integer = x.k - 1;
    return jsonb_build_object('juste', ok, 'categorie', case when ok then 'juste' else 'faux' end);

  elsif t = 'assoc' then
    n := jsonb_array_length(q->'paires');
    if coalesce(jsonb_typeof(r->'paires'), '') <> 'array' then
      return jsonb_build_object('juste', false, 'categorie', 'autre', 'part', 0);
    end if;
    -- une paire juste : l'élément de gauche g relié à la position droite
    -- qui porte g ; chaque élément de gauche ne compte qu'une fois
    select count(distinct (x.p->>0)) into i
      from jsonb_array_elements(r->'paires') x(p)
     where jsonb_typeof(x.p) = 'array' and (x.p->>0) ~ '^(0|[1-9][0-9]?)$' and (x.p->>1) ~ '^(0|[1-9][0-9]?)$'   -- 073 : « 00 » n'est pas un second 0
       and (x.p->>0)::integer < n
       and (q->'melange'->>((x.p->>1)::integer))::integer = (x.p->>0)::integer
       and 1 = (select count(*) from jsonb_array_elements(r->'paires') y(p) where y.p->>0 = x.p->>0);
    return jsonb_build_object('juste', i = n, 'part', round(i::numeric / n, 3),
      'categorie', case when i = n then 'juste' when i = 0 then 'faux' else 'partiel:' || i end);

  elsif t = 'mot' then
    if coalesce(jsonb_typeof(r->'texte'), '') <> 'string' or public.quiz_normaliser(r->>'texte') = '' then
      return jsonb_build_object('juste', false, 'categorie', 'autre');
    end if;
    u := public.quiz_normaliser(r->>'texte');
    if exists (select 1 from jsonb_array_elements_text(q->'mot'->'acceptes') a where public.quiz_normaliser(a) = u) then
      return jsonb_build_object('juste', true, 'categorie', 'juste');
    end if;
    i := 0;
    for p in select value from jsonb_array_elements(coalesce(q->'mot'->'pieges', '[]'::jsonb)) loop
      if public.quiz_normaliser(p->>'mot') = u then
        return jsonb_build_object('juste', false, 'categorie', 'piege:' || i);
      end if;
      i := i + 1;
    end loop;
    return jsonb_build_object('juste', false, 'categorie', 'autre');

  elsif t = 'curseur' then
    if coalesce(jsonb_typeof(r->'valeur'), '') <> 'number' then
      return jsonb_build_object('juste', false, 'categorie', 'autre', 'part', 0);
    end if;
    v := abs((r->>'valeur')::numeric - (q->'curseur'->>'valeur')::numeric);
    tol := coalesce((q->'curseur'->>'tolerance')::numeric, 0);
    -- la marge : au-delà, plus aucun point ; par défaut 3 × la tolérance
    -- (ou 3 pas si la tolérance est nulle)
    marge := greatest(coalesce((q->'curseur'->>'marge')::numeric,
                               3 * nullif(tol, 0), 3 * coalesce((q->'curseur'->>'pas')::numeric, 1)),
                      tol + 1e-9);
    if v <= tol + 1e-9 then
      return jsonb_build_object('juste', true, 'categorie', 'juste', 'part', 1);
    elsif v < marge then
      return jsonb_build_object('juste', false, 'categorie', 'proche',
        'part', round((marge - v) / (marge - tol), 3));
    end if;
    return jsonb_build_object('juste', false, 'categorie', 'loin', 'part', 0);

  -- 073 : la courbe réglée. Un point par réglage juste (fréquence, amplitude)
  elsif t = 'reglage' then
    i := 0; n := 0;
    for u in select unnest(array['f', 'a']) loop
      c := q->'reglage'->u;
      continue when c is null;
      n := n + 1;
      if jsonb_typeof(r->u) = 'number'
         and abs((r->>u)::numeric - (c->>'valeur')::numeric) <= coalesce((c->>'tolerance')::numeric, 0) + 1e-9 then
        i := i + 1;
      end if;
    end loop;
    if i = n then return jsonb_build_object('juste', true, 'categorie', 'juste', 'part', 1); end if;
    v := round(i::numeric / n, 3);
    n := 0;
    for p in select value from jsonb_array_elements(coalesce(q->'reglage'->'pieges', '[]'::jsonb)) loop
      if jsonb_typeof(r->'f') = 'number' and jsonb_typeof(p->'f') = 'number'
         and abs((r->>'f')::numeric - (p->>'f')::numeric) <= coalesce((q->'reglage'->'f'->>'tolerance')::numeric, 0) + 1e-9 then
        return jsonb_build_object('juste', false, 'categorie', 'piege:' || n, 'part', v);
      end if;
      n := n + 1;
    end loop;
    return jsonb_build_object('juste', false, 'categorie', case when i = 0 then 'faux' else 'partiel:' || i end, 'part', v);

  -- 073 : les étiquettes sur l'axe. Un point par étiquette bien placée
  elsif t = 'axe' then
    n := jsonb_array_length(q->'axe'->'etiquettes');
    if coalesce(jsonb_typeof(r->'places'), '') <> 'array' then
      return jsonb_build_object('juste', false, 'categorie', 'autre', 'part', 0);
    end if;
    select public.quiz_ordre_neutre(jsonb_agg(e.v->'t' order by e.o)) into place
      from jsonb_array_elements(q->'axe'->'etiquettes') with ordinality e(v, o);
    select count(distinct x.id) into i from (
      select (y.p->>0)::integer id, (y.p->>1)::numeric v from jsonb_array_elements(r->'places') y(p)
       where jsonb_typeof(y.p) = 'array' and (y.p->>0) ~ '^(0|[1-9][0-9]?)$' and jsonb_typeof(y.p->1) = 'number'
         and 1 = (select count(*) from jsonb_array_elements(r->'places') z(p) where z.p->>0 = y.p->>0)) x
     where x.id < n
       and abs(x.v - (q->'axe'->'etiquettes'->(place[x.id + 1])->>'v')::numeric)
           <= coalesce((q->'axe'->'etiquettes'->(place[x.id + 1])->>'tolerance')::numeric,
                       (q->'axe'->>'tolerance')::numeric, (q->'axe'->>'pas')::numeric, 0) + 1e-9;
    return jsonb_build_object('juste', i = n, 'part', round(i::numeric / n, 3),
      'categorie', case when i = n then 'juste' when i = 0 then 'faux' else 'partiel:' || i end);

  -- 073 : les cartes rangées. Les points sont proportionnels au nombre de
  -- cartes bien rangées (Loïc, 02/01/2027), puis pesés par le temps
  elsif t = 'tri' then
    n := jsonb_array_length(q->'tri'->'cartes');
    if coalesce(jsonb_typeof(r->'tri'), '') <> 'array' then
      return jsonb_build_object('juste', false, 'categorie', 'autre', 'part', 0);
    end if;
    select public.quiz_ordre_neutre(jsonb_agg(e.v->0 order by e.o)) into place
      from jsonb_array_elements(q->'tri'->'cartes') with ordinality e(v, o);
    select count(distinct x.id) into i from (
      select (y.p->>0)::integer id, (y.p->>1)::integer b from jsonb_array_elements(r->'tri') y(p)
       where jsonb_typeof(y.p) = 'array' and (y.p->>0) ~ '^(0|[1-9][0-9]?)$' and (y.p->>1) ~ '^[0-9]$'
         and 1 = (select count(*) from jsonb_array_elements(r->'tri') z(p) where z.p->>0 = y.p->>0)) x
     where x.id < n and (q->'tri'->'cartes'->(place[x.id + 1])->>1)::integer = x.b;
    return jsonb_build_object('juste', i = n, 'part', round(i::numeric / n, 3),
      'categorie', case when i = n then 'juste' when i = 0 then 'faux' else 'partiel:' || i end);

  elsif t = 'zone' then
    if coalesce(jsonb_typeof(r->'x'), '') <> 'number' or coalesce(jsonb_typeof(r->'y'), '') <> 'number' then
      return jsonb_build_object('juste', false, 'categorie', 'autre');
    end if;
    for c in select value from jsonb_array_elements(q->'zone'->'cibles') loop
      if (r->>'x')::numeric between (c->>'x')::numeric and (c->>'x')::numeric + (c->>'l')::numeric
         and (r->>'y')::numeric between (c->>'y')::numeric and (c->>'y')::numeric + (c->>'h')::numeric then
        return jsonb_build_object('juste', true, 'categorie', 'juste');
      end if;
    end loop;
    return jsonb_build_object('juste', false, 'categorie', 'faux');
  end if;
  return jsonb_build_object('juste', false, 'categorie', 'autre');
end;
$$;


-- ------------------------------------------------------------
--  6. Le « pourquoi » (047 + les pièges de la courbe)
-- ------------------------------------------------------------
create or replace function public.quiz_pourquoi(q jsonb, categorie text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when categorie ~ '^[0-9]+$' then q->'pourquoi'->>(categorie::integer)
    when categorie = 'unite' then coalesce(q->'num'->>'message_unite',
         'La valeur est bonne, mais pas l''unité.')
    when categorie ~ '^piege:[0-9]+$' and q->>'type' = 'mot'
      then q->'mot'->'pieges'->(substr(categorie, 7)::integer)->>'message'
    -- 073 : la courbe réglée a ses pièges, elle aussi
    when categorie ~ '^piege:[0-9]+$' and q->>'type' = 'reglage'
      then q->'reglage'->'pieges'->(substr(categorie, 7)::integer)->>'message'
    when categorie ~ '^piege:[0-9]+$' then q->'num'->'pieges'->(substr(categorie, 7)::integer)->>'message'
    when categorie = 'proche' then 'Pas loin : quelques points, mais pas tous.'
    else null
  end
$$;


-- ------------------------------------------------------------
--  7. Ce que lit le téléphone (062 + le son allégé et les indices au fil du chrono)
-- ------------------------------------------------------------
create or replace function public.quiz_etat(p_jeton uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  j public.quiz_joueurs%rowtype;
  p public.quiz_parties%rowtype;
  q jsonb;
  r public.quiz_reponses%rowtype;
  n_total integer;
  v_score integer;
  v_rang integer;
  v_joueurs integer;
  borne integer;     -- on compte les points des questions < borne
  res jsonb;
  v_dev integer;     -- 073 : le nombre d'indices à dévoiler
  v_pas integer;     -- 073 : le temps entre deux indices, en ms
  v_ecoule integer;
begin
  select * into j from public.quiz_joueurs where jeton = p_jeton;
  if not found then return jsonb_build_object('phase', 'exclu'); end if;
  select * into p from public.quiz_parties where id = j.partie_id;
  if p.ouverte_le < now() - interval '24 hours' then return jsonb_build_object('phase', 'expiree'); end if;

  n_total := jsonb_array_length(p.questions);
  -- Pendant une question, le score affiché s'arrête à la précédente :
  -- sinon le score qui bouge trahirait la justesse avant la correction.
  borne := case when p.phase = 'question' then p.idx else n_total end;

  select greatest(coalesce(sum(x.points), 0), 0) into v_score from public.quiz_reponses x
   where x.joueur_id = j.id and x.idx < borne;
  select count(*) into v_joueurs from public.quiz_joueurs where partie_id = p.id;
  select 1 + count(*) into v_rang from (
    select jj.id, greatest(coalesce(sum(x.points) filter (where x.idx < borne), 0), 0) s
      from public.quiz_joueurs jj left join public.quiz_reponses x on x.joueur_id = jj.id
     where jj.partie_id = p.id group by jj.id) t
   where t.s > v_score;

  res := jsonb_build_object(
    'phase', p.phase, 'idx', p.idx, 'total', n_total, 'version', p.version,
    'mode', p.mode, 'titre', p.titre, 'pseudo', j.pseudo, 'pari', coalesce((p.options->>'pari')::boolean, false),
    'mise', coalesce((p.options->>'mise')::boolean, false),   -- 062
    'score', greatest(v_score, 0), 'rang', v_rang, 'joueurs', v_joueurs);

  if p.phase in ('question', 'correction') and p.idx between 0 and n_total - 1 then
    q := p.questions->p.idx;
    res := res || jsonb_build_object('question', public.quiz_question_publique(q)
      -- 073 : en classe, c'est l'écran projeté qui joue le son. Le téléphone
      -- reçoit de quoi dessiner les graphes, sous un nom qui ne se joue pas
      || case when q ? 'son' and p.mode = 'classe' then jsonb_build_object('son', jsonb_strip_nulls(jsonb_build_object(
           'graphes', q->'son'->'pistes', 'spectre', q->'son'->'spectre'))) else '{}'::jsonb end
      -- 073 : un mot à trouver, et la notion affichée le donnait (« Le timbre ») :
      -- elle revient avec la correction
      || case when p.phase = 'question' and q->>'type' = 'mot' then '{"notion": null}'::jsonb else '{}'::jsonb end);
    -- 073 : « Qui suis-je ? ». Les indices sortent un par un, au fil du
    -- chrono : le premier tout de suite, le dernier à 60 % du temps
    if jsonb_typeof(q->'devoile') = 'array' then
      v_dev := jsonb_array_length(q->'devoile');
      if p.phase = 'question' then
        v_pas := greatest(1, floor(coalesce((q->>'temps')::numeric, 20) * 600 / greatest(v_dev - 1, 1)))::integer;
        v_ecoule := greatest(0, floor(extract(epoch from (now() - p.debut)) * 1000))::integer;
        res := res || jsonb_build_object('devoile_total', v_dev, 'devoile', (
          select jsonb_agg(e.v order by e.o) from jsonb_array_elements(q->'devoile') with ordinality e(v, o)
           where e.o <= 1 + v_ecoule / v_pas));
        if 1 + v_ecoule / v_pas < v_dev then
          res := res || jsonb_build_object('devoile_dans', v_pas - v_ecoule % v_pas);
        end if;
      else
        res := res || jsonb_build_object('devoile_total', v_dev, 'devoile', q->'devoile');
      end if;
    end if;
    -- 053 : l'indice que CE joueur a payé (rechargement de la page compris)
    if exists (select 1 from public.quiz_indices i where i.joueur_id = j.id and i.idx = p.idx) then
      res := res || jsonb_build_object('mon_indice', q->'indice');
    end if;
    select * into r from public.quiz_reponses where joueur_id = j.id and idx = p.idx;
    if found then
      res := res || jsonb_build_object('ma_reponse', r.reponse, 'sur', r.sur, 'ma_mise', r.mise);
    end if;
    if p.phase = 'question' then
      res := res || jsonb_build_object('reste_ms',
        greatest(0, floor(extract(epoch from (p.fin - now())) * 1000))::integer);
    else
      res := res || jsonb_build_object('correction',
        public.quiz_question_corrigee(q) || jsonb_strip_nulls(jsonb_build_object(
          'repondu',   r.joueur_id is not null,
          'juste',     coalesce(r.juste, false),
          'points',    coalesce(r.points, 0),
          'categorie', r.categorie,
          'indice',    case when r.indice then true end,
          'mise',      case when r.mise > 0 then r.mise end,   -- 062
          'pourquoi',  public.quiz_pourquoi(q, r.categorie))));
    end if;
  elsif p.phase = 'fin' then
    res := res || jsonb_build_object('bilan', (
      select jsonb_build_object(
        'justes', count(*) filter (where x.juste),
        'notions', coalesce((
          select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('notion', t.notion, 'ratees', t.ratees, 'sur', t.n,
                                                                -- 052 : les parties du cours à revoir, celles des questions ratées
                                                                'revoir', (select jsonb_agg(distinct qq2.value->'revoir')
                                                                             from jsonb_array_elements(p.questions) with ordinality qq2(value, o2)
                                                                             left join public.quiz_reponses x2 on x2.joueur_id = j.id and x2.idx = qq2.o2 - 1
                                                                            where coalesce(qq2.value->>'notion', 'Sans notion') = t.notion
                                                                              and coalesce(x2.juste, false) = false
                                                                              and jsonb_typeof(qq2.value->'revoir') = 'object'))) order by t.ratees desc, t.notion)
            from (select coalesce(qq.value->>'notion', 'Sans notion') notion,
                         count(*) n,
                         count(*) filter (where coalesce(xx.juste, false) = false) ratees
                    from jsonb_array_elements(p.questions) with ordinality qq(value, o)
                    left join public.quiz_reponses xx on xx.joueur_id = j.id and xx.idx = qq.o - 1
                   group by 1) t
           where t.ratees > 0), '[]'::jsonb))
        from public.quiz_reponses x where x.joueur_id = j.id));
  end if;
  return res;
end;
$$;


-- ------------------------------------------------------------
--  8. Ce qu'envoie l'élève (062 + la taille mesurée en toutes lettres)
-- ------------------------------------------------------------
create or replace function public.quiz_repondre(p_jeton uuid, p_idx integer, p_reponse jsonb, p_sur boolean default false,
                                            p_mise integer default 0)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  j public.quiz_joueurs%rowtype;
  p public.quiz_parties%rowtype;
  q jsonb;
  v jsonb;
  duree integer;
  t integer;
  sur boolean;
  juste boolean;
  part numeric;
  gain integer;
  v_indice boolean;
  v_mise integer := 0;   -- 062 : la mise retenue, bornée par la base
  v_avoir integer;
begin
  select * into j from public.quiz_joueurs where jeton = p_jeton;
  if not found then raise exception 'QUIZ_EXCLU'; end if;
  select * into p from public.quiz_parties where id = j.partie_id for share;
  -- 1,5 s de grâce : le temps que la réponse traverse le wifi du lycée
  if p.phase <> 'question' or p.idx <> p_idx or now() > p.fin + interval '1.5 seconds' then
    raise exception 'QUIZ_TROP_TARD';
  end if;
  -- 073 : la taille se mesure aussi en toutes lettres (1e131000 pèse cinq octets, et s'écrit en 131 001 chiffres)
  if coalesce(jsonb_typeof(p_reponse), '') <> 'object' or pg_column_size(p_reponse) >= 4000 or length(p_reponse::text) >= 4000 then
    raise exception 'QUIZ_REPONSE_INVALIDE';
  end if;

  q := p.questions->p_idx;
  v := public.quiz_juger(q, p_reponse);
  juste := (v->>'juste')::boolean;
  part := coalesce((v->>'part')::numeric, 0);
  duree := (coalesce((q->>'temps')::numeric, 20) * 1000)::integer;
  t := greatest(0, floor(extract(epoch from (now() - p.debut)) * 1000))::integer;
  sur := coalesce(p_sur, false) and coalesce((p.options->>'pari')::boolean, false);
  v_indice := exists (select 1 from public.quiz_indices i where i.joueur_id = j.id and i.idx = p_idx);
  -- 062 : la mise libre. De 0 au score du joueur avant cette question
  -- (celui que son téléphone affiche) ; au-delà, ramenée au score.
  if coalesce((p.options->>'mise')::boolean, false) and coalesce(p_mise, 0) > 0 then
    select greatest(coalesce(sum(x.points), 0), 0) into v_avoir
      from public.quiz_reponses x where x.joueur_id = j.id and x.idx < p_idx;
    v_mise := least(p_mise, v_avoir);
  end if;

  -- les gains : 1 000 au plus, la moitié perdue au fil du chrono, +25 %
  -- avec le pari ; une part seulement pour les points partiels (assoc,
  -- curseur) ; la MOITIÉ si l'indice a été pris (053)
  -- 062 : juste, la mise rapporte 25 % d'elle-même (divisés par deux, eux
  -- aussi, si l'indice a été pris)
  gain := case when juste then public.quiz_points(true, t, duree, sur) + round(v_mise * 0.25)::integer
               when part > 0 then round(public.quiz_points(true, t, duree, false) * part)::integer
               else 0 end;
  if v_indice then gain := round(gain / 2.0)::integer; end if;

  begin
    insert into public.quiz_reponses (joueur_id, partie_id, idx, reponse, juste, categorie, points, temps_ms, sur, indice, mise)
    values (j.id, p.id, p_idx, p_reponse, juste, v->>'categorie',
            -- un pari sur une réponse fausse ou incomplète coûte 200 points
            gain - case when sur and not juste then 200 else 0 end
            -- 062 : une mise sur une réponse fausse ou incomplète est perdue, entière
                 - case when not juste then v_mise else 0 end,
            t, sur, v_indice, v_mise);
  exception when unique_violation then
    raise exception 'QUIZ_DEJA_REPONDU';
  end;
  -- entraînement : la correction suit la réponse, sans attendre personne
  if p.mode = 'solo' then
    update public.quiz_parties set phase = 'correction', fin = least(fin, now()), version = version + 1
     where id = p.id;
  end if;
  return jsonb_build_object('enregistre', true);
end;
$$;


-- ------------------------------------------------------------
--  9. La partie, pas à pas (047 + arrêter le chrono en douceur)
-- ------------------------------------------------------------
create or replace function public.quiz_piloter(p_partie uuid, p_action text, p_idx integer default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  p public.quiz_parties%rowtype;
  i integer;
  duree numeric;
begin
  select * into p from public.quiz_parties where id = p_partie and animateur = auth.uid() for update;
  if not found then raise exception 'QUIZ_PARTIE_INCONNUE'; end if;

  if p_action = 'question' then
    i := coalesce(p_idx, p.idx + 1);
    if i < 0 or i >= jsonb_array_length(p.questions) then raise exception 'QUIZ_QUESTION_HORS_LISTE'; end if;
    duree := coalesce((p.questions->i->>'temps')::numeric, 20);
    update public.quiz_parties set phase = 'question', idx = i, debut = now(),
           fin = now() + make_interval(secs => duree), version = version + 1
     where id = p.id returning * into p;
  elsif p_action = 'corriger' then
    if p.phase <> 'question' then raise exception 'QUIZ_PAS_DE_QUESTION'; end if;
    update public.quiz_parties set phase = 'correction', fin = least(fin, now()), version = version + 1
     where id = p.id returning * into p;
  elsif p_action = 'presser' then         -- 073 : le chrono s'arrête dans quatre secondes, au plus
    if p.phase <> 'question' then raise exception 'QUIZ_PAS_DE_QUESTION'; end if;
    update public.quiz_parties set fin = least(fin, now() + interval '4 seconds'), version = version + 1
     where id = p.id returning * into p;
  elsif p_action = 'fin' then
    update public.quiz_parties set phase = 'fin', close_le = coalesce(close_le, now()), version = version + 1
     where id = p.id returning * into p;
  elsif p_action = 'fermer' then          -- plus personne n'entre, le jeu continue
    update public.quiz_parties set close_le = coalesce(close_le, now()), version = version + 1
     where id = p.id returning * into p;
  else
    raise exception 'QUIZ_ACTION_INCONNUE';
  end if;
  return jsonb_build_object('phase', p.phase, 'idx', p.idx, 'version', p.version,
    'reste_ms', case when p.phase = 'question'
                     then greatest(0, floor(extract(epoch from (p.fin - now())) * 1000))::integer end);
end;
$$;


-- ------------------------------------------------------------
--  10. Droits : les fonctions réécrites gardent les leurs
-- ------------------------------------------------------------
revoke execute on function public.quiz_ordre_neutre(jsonb) from public, anon, authenticated;

select public.verrouiller_observateurs();

select public.quiz_question_invalide('{"type":"tri","enonce":"Essai","tri":{"boites":["A","B"],"cartes":[["x",0],["y",1],["z",0]]}}'::jsonb) is null
  as les_nouveaux_types_sont_en_place;
