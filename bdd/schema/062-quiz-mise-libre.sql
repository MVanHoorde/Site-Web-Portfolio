-- ============================================================
--  062 — Diapason : la mise libre
--
--  BESOIN (des élèves de Loïc, relayés le 13/12/2026)
--  « Parier la quantité de points qu'on veut : gagner 25 % de sa mise
--    si c'est juste, la perdre sinon. » Loïc : « je ne sais pas trop si
--  c'est une bonne idée de faire parier les élèves, mais on peut
--  essayer ». C'est donc une OPTION de lancement, à côté du pari de
--  confiance (047), qu'elle exclut : l'enseignant choisit l'un, l'autre
--  ou aucun. Sans elle, tout se passe exactement comme avant.
--
--  LA RÈGLE
--  · l'élève mise de 0 point jusqu'à son score avant la question (celui
--    que son téléphone affiche) ; à la première question, il n'a rien
--    à miser ;
--  · juste : les points habituels (chrono) + 25 % de la mise ;
--  · faux ou incomplet (assoc, curseur partiels) : la mise est perdue,
--    entière ; les points partiels restent ;
--  · indice pris (053) : les GAINS sont divisés par deux, bonus de la
--    mise compris ; la mise perdue reste entière (l'indice n'achète pas
--    l'assurance, comme pour le pari de confiance) ;
--  · la base borne la mise : au-delà du score, elle est ramenée au
--    score ; une mise nulle ou négative ne compte pas. Le téléphone ne
--    décide de rien ;
--  · entraînement seul : pas de mise (pas plus que de pari).
--
--  CE QUE CE FICHIER TOUCHE
--  - colonne neuve quiz_reponses.mise (0 par défaut) ;
--  - quiz_lancer (047) : l'option « mise », qui éteint « pari » ;
--  - quiz_repondre (053) : un 5e paramètre p_mise, 0 par défaut.
--    L'ancienne signature (4 paramètres) est SUPPRIMÉE : un appel sans
--    p_mise marche comme avant, sans ambiguïté pour PostgREST.
--    🔴 Rejouer 053 après 062 recréerait l'ancienne signature à côté de
--    la nouvelle : rejouer alors 062 juste après ;
--  - quiz_etat (053) : 'mise' (l'option), 'ma_mise', et 'mise' dans la
--    correction ;
--  - quiz_suivi (053) : 'mise' par réponse.
--
--  POIDS : 4 octets par réponse.
--
--  Suppose 047, 048, 052 et 053 en place (051 indifférent). Rejouable.
--  Banc : _outils/tests/quiz-base.py (+ quiz-mise.test.sql).
--  Ordre de publication : ce fichier, PUIS le site (outils/quiz/).
-- ============================================================


-- ------------------------------------------------------------
--  1. La mise de chaque réponse
-- ------------------------------------------------------------
alter table public.quiz_reponses
  add column if not exists mise integer not null default 0 check (mise >= 0);


-- ------------------------------------------------------------
--  2. Lancer une partie (047 + l'option « mise »)
-- ------------------------------------------------------------
create or replace function public.quiz_lancer(p_quiz uuid, p_groupe text default null, p_options jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  z public.quiz_quiz%rowtype;
  v_qs jsonb;
  v_pin text;
  v_id uuid;
  essais integer := 0;
begin
  if not public.est_enseignant() then raise exception 'QUIZ_PAS_ENSEIGNANT'; end if;
  select * into z from public.quiz_quiz where id = p_quiz and (auteur = auth.uid() or partage);
  if not found then raise exception 'QUIZ_INCONNU'; end if;
  if jsonb_array_length(z.questions) = 0 then raise exception 'QUIZ_VIDE'; end if;

  -- les parties oubliées libèrent leur PIN
  update public.quiz_parties set close_le = now()
   where close_le is null and ouverte_le < now() - interval '12 hours';
  -- une salle d'attente abandonnée du même quiz se ferme : le QR code
  -- fixe mène toujours à la partie qu'on vient d'ouvrir
  update public.quiz_parties set close_le = now()
   where quiz_id = z.id and animateur = auth.uid() and mode = 'classe'
     and close_le is null and phase = 'accueil';

  select jsonb_agg(case when x.q->>'type' = 'ordre'
                        then x.q || jsonb_build_object('melange', public.quiz_melange(jsonb_array_length(x.q->'items')))
                        when x.q->>'type' = 'assoc'
                        then x.q || jsonb_build_object('melange', public.quiz_melange(jsonb_array_length(x.q->'paires')))
                        else x.q end order by x.o)
    into v_qs
    from jsonb_array_elements(z.questions) with ordinality x(q, o);

  loop
    essais := essais + 1;
    v_pin := (100000 + floor(random() * 900000))::integer::text;
    begin
      insert into public.quiz_parties (quiz_id, titre, questions, animateur, pin, groupe, options)
      values (z.id, z.titre, v_qs, auth.uid(), v_pin, nullif(btrim(coalesce(p_groupe, '')), ''),
              jsonb_build_object(
                -- 062 : la mise libre exclut le pari de confiance
                'pari', coalesce((p_options->>'pari')::boolean, false)
                        and not coalesce((p_options->>'mise')::boolean, false),
                'mise', coalesce((p_options->>'mise')::boolean, false)))
      returning id into v_id;
      exit;
    exception when unique_violation then
      if essais > 20 then raise; end if;
    end;
  end loop;
  return jsonb_build_object('id', v_id, 'pin', v_pin);
end;
$$;


-- ------------------------------------------------------------
--  3. Répondre (053 + la mise) — l'ancienne signature disparaît
-- ------------------------------------------------------------
drop function if exists public.quiz_repondre(uuid, integer, jsonb, boolean);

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
  if pg_column_size(p_reponse) >= 4000 or coalesce(jsonb_typeof(p_reponse), '') <> 'object' then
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
--  4. Ce que voit l'élève (053 + l'option, sa mise, sa correction)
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
    res := res || jsonb_build_object('question', public.quiz_question_publique(q));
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
--  5. Le suivi de l'écran projeté (053 + la mise par réponse)
-- ------------------------------------------------------------
create or replace function public.quiz_suivi(p_partie uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  p public.quiz_parties%rowtype;
begin
  select * into p from public.quiz_parties where id = p_partie and animateur = auth.uid();
  if not found then raise exception 'QUIZ_PARTIE_INCONNUE'; end if;
  return jsonb_build_object(
    'phase', p.phase, 'idx', p.idx, 'version', p.version, 'ferme', p.close_le is not null,
    'reste_ms', case when p.phase = 'question'
                     then greatest(0, floor(extract(epoch from (p.fin - now())) * 1000))::integer end,
    'joueurs', coalesce((
      select jsonb_agg(jsonb_build_object('id', jj.id, 'pseudo', jj.pseudo,
               'score', greatest(0, coalesce((select sum(x.points) from public.quiz_reponses x where x.joueur_id = jj.id), 0)))
             order by jj.rejoint_le)
        from public.quiz_joueurs jj where jj.partie_id = p.id), '[]'::jsonb),
    'reponses', coalesce((
      select jsonb_agg(jsonb_build_object('joueur', x.joueur_id, 'reponse', x.reponse, 'juste', x.juste,
               'categorie', x.categorie, 'points', x.points, 'temps_ms', x.temps_ms, 'sur', x.sur, 'indice', x.indice, 'mise', x.mise))
        from public.quiz_reponses x where x.partie_id = p.id and x.idx = p.idx), '[]'::jsonb),
    -- 053 : combien ont pris l'indice de la question en cours
    'indices', (select count(*) from public.quiz_indices i where i.partie_id = p.id and i.idx = p.idx));
end;
$$;


-- ------------------------------------------------------------
--  6. Droits
-- ------------------------------------------------------------
revoke execute on function public.quiz_repondre(uuid, integer, jsonb, boolean, integer) from public, anon, authenticated;
grant execute on function public.quiz_repondre(uuid, integer, jsonb, boolean, integer) to anon, authenticated;

select public.verrouiller_observateurs();

select
  (select count(*) from information_schema.columns
    where table_schema = 'public' and table_name = 'quiz_reponses' and column_name = 'mise') as colonne_mise,
  (select count(*) from pg_proc where proname = 'quiz_repondre' and pronamespace = 'public'::regnamespace) as une_seule_quiz_repondre;
