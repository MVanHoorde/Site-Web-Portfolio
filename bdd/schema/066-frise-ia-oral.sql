-- ============================================================
--  066 — La frise de l'IA : le jour de l'oral (15/12/2026)
-- ------------------------------------------------------------
--  BESOIN (Loïc, 15/12/2026)
--  Le 17/12, il note chaque élève sur sa tablette pendant que le
--  tableau ne montre que le dé des thématiques et les images. Une note
--  sur 20 : écrit sur 10, oral sur 10. La question éclair (0 à 2)
--  compte dans l'écrit.
--
--  CE QUE FAIT CE FICHIER
--  §1  frise_ia_notes : les points de chaque élève, par critère.
--  §2  frise_ia_questions : trois questions éclair par élève.
--  §3  frise_ia_direct : ce que montre le tableau, une ligne par
--      classe, avec un code à six signes valable quatre heures.
--  §4  Les fonctions de l'enseignant : lire, noter, piloter, publier.
--  §5  Le tableau (sans compte) et la note de l'élève.
--
--  POURQUOI DANS LA BASE
--  Deux appareils se suivent (tablette et ordinateur de la salle), et
--  l'élève lira sa note chez lui. Poids : une ligne courte par élève et
--  une ligne par classe. Les images restent dans le stockage.
--
--  RGPD ET DROITS
--  · Le tableau s'ouvre SANS compte : l'ordinateur de la salle ne porte
--    jamais la session de l'enseignant. La fonction ne rend que l'état
--    d'affichage (sujets, adresses d'images à durée limitée), jamais une
--    note, une question ni un pseudo.
--  · L'élève ne lit ni les questions, ni sa note avant publication, ni
--    jamais la remarque de l'enseignant.
--  · Aucune écriture directe : tout passe par les fonctions du §4.
--
--  Purement additif. Rejouable. Suppose 016, 018, 046, 049.
-- ============================================================


-- ------------------------------------------------------------
--  1. Les points
-- ------------------------------------------------------------
create table if not exists public.frise_ia_notes (
  classe_id  uuid not null references public.classes(id) on delete cascade,
  eleve_id   uuid not null references public.eleves(id) on delete cascade,
  -- l'oral, sur 10
  duree_s    int check (duree_s between 0 and 3600),
  o_duree    numeric(2,1) check (o_duree   between 0 and 2   and o_duree   * 2 = trunc(o_duree   * 2)),
  o_lire     numeric(2,1) check (o_lire    between 0 and 2.5 and o_lire    * 2 = trunc(o_lire    * 2)),
  o_vulg     numeric(2,1) check (o_vulg    between 0 and 2.5 and o_vulg    * 2 = trunc(o_vulg    * 2)),
  o_images   numeric(2,1) check (o_images  between 0 and 1.5 and o_images  * 2 = trunc(o_images  * 2)),
  o_classe   numeric(2,1) check (o_classe  between 0 and 1.5 and o_classe  * 2 = trunc(o_classe  * 2)),
  -- l'écrit, sur 10
  e_conseils   numeric(2,1) check (e_conseils   between 0 and 2 and e_conseils   * 2 = trunc(e_conseils   * 2)),
  e_redaction  numeric(2,1) check (e_redaction  between 0 and 2 and e_redaction  * 2 = trunc(e_redaction  * 2)),
  e_vulg       numeric(2,1) check (e_vulg       between 0 and 2 and e_vulg       * 2 = trunc(e_vulg       * 2)),
  e_consignes  numeric(2,1) check (e_consignes  between 0 and 2 and e_consignes  * 2 = trunc(e_consignes  * 2)),
  e_question   numeric(2,1) check (e_question   between 0 and 2 and e_question   * 2 = trunc(e_question   * 2)),
  q_type       smallint check (q_type between 0 and 2),
  commentaire  text check (char_length(commentaire) <= 2000),   -- lu par l'élève après publication
  remarque     text check (char_length(remarque) <= 1000),      -- jamais lue par l'élève
  modifie_le   timestamptz not null default now(),
  publie_le    timestamptz,
  primary key (classe_id, eleve_id)
);
comment on table public.frise_ia_notes is
  'Frise de l''IA (066) : points d''écrit et d''oral par critère. L''élève ne lit les siens qu''après publication.';

alter table public.frise_ia_notes enable row level security;
drop policy if exists frise_ia_notes_lire on public.frise_ia_notes;
create policy frise_ia_notes_lire on public.frise_ia_notes
  for select to authenticated using (classe_id in (select public.mes_classes()));
revoke all on public.frise_ia_notes from public, anon, authenticated;
grant select on public.frise_ia_notes to authenticated;


-- ------------------------------------------------------------
--  2. Les questions éclair : [[mot, définition], [question, réponse],
--     [vrai ou faux, réponse]]. Chargées à part, hors dépôt public.
-- ------------------------------------------------------------
create table if not exists public.frise_ia_questions (
  eleve_id  uuid primary key references public.eleves(id) on delete cascade,
  questions jsonb not null check (jsonb_typeof(questions) = 'array' and jsonb_array_length(questions) = 3),
  maj_le    timestamptz not null default now()
);
comment on table public.frise_ia_questions is
  'Frise de l''IA (066) : trois questions éclair par élève, avec la réponse attendue. Lues par l''enseignant seul.';

alter table public.frise_ia_questions enable row level security;
drop policy if exists frise_ia_questions_lire on public.frise_ia_questions;
create policy frise_ia_questions_lire on public.frise_ia_questions
  for select to authenticated using (public.mon_eleve_pour(eleve_id, 'est-t3-c5'));
revoke all on public.frise_ia_questions from public, anon, authenticated;
grant select on public.frise_ia_questions to authenticated;


-- ------------------------------------------------------------
--  3. Le tableau
-- ------------------------------------------------------------
create table if not exists public.frise_ia_direct (
  classe_id uuid primary key references public.classes(id) on delete cascade,
  code      text not null unique,
  expire_le timestamptz not null,
  version   bigint not null default 1,
  etat      jsonb not null default '{}'::jsonb check (octet_length(etat::text) <= 60000)
);
comment on table public.frise_ia_direct is
  'Frise de l''IA (066) : état affiché au tableau, par classe. Sujets et images seulement, ni note ni pseudo.';

alter table public.frise_ia_direct enable row level security;
drop policy if exists frise_ia_direct_lire on public.frise_ia_direct;
create policy frise_ia_direct_lire on public.frise_ia_direct
  for select to authenticated using (classe_id in (select public.mes_classes()));
revoke all on public.frise_ia_direct from public, anon, authenticated;
grant select on public.frise_ia_direct to authenticated;


-- ------------------------------------------------------------
--  4. L'enseignant
-- ------------------------------------------------------------
create or replace function public.frise_ia_oral_verifier(p_classe uuid)
returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if p_classe is null or not exists (
       select 1 from public.classes c
       where c.id = p_classe and c.espace = 'est' and c.id in (select public.mes_classes())) then
    raise exception 'Cette classe n''est pas à toi.' using errcode = '42501';
  end if;
end $$;

create or replace function public.frise_ia_oral_lire(p_classe uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.frise_ia_oral_verifier(p_classe);
  return jsonb_build_object(
    'eleves', coalesce((select jsonb_agg(jsonb_build_object(
        'id', e.id, 'auth_id', e.auth_id, 'pseudo', e.pseudo, 'sujet', t.sujet, 'questions', q.questions) order by e.pseudo)
      from public.eleves_classes ap
      join public.eleves e on e.id = ap.eleve_id
      left join public.frise_ia_tirages t on t.eleve_id = e.id and t.classe_id = p_classe
      left join public.frise_ia_questions q on q.eleve_id = e.id
      where ap.classe_id = p_classe), '[]'::jsonb),
    'notes', coalesce((select jsonb_object_agg(n.eleve_id, to_jsonb(n) - 'classe_id' - 'eleve_id')
      from public.frise_ia_notes n where n.classe_id = p_classe), '{}'::jsonb),
    'etat', (select d.etat from public.frise_ia_direct d where d.classe_id = p_classe));
end $$;

--  Les champs absents de p_note ne bougent pas ; un champ à null s'efface.
create or replace function public.frise_ia_oral_noter(p_classe uuid, p_eleve uuid, p_note jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare n public.frise_ia_notes;
begin
  perform public.frise_ia_oral_verifier(p_classe);
  if not exists (select 1 from public.eleves_classes where classe_id = p_classe and eleve_id = p_eleve) then
    raise exception 'Cet élève n''est pas dans cette classe.' using errcode = '42501';
  end if;
  insert into public.frise_ia_notes (classe_id, eleve_id) values (p_classe, p_eleve) on conflict do nothing;
  select * into n from public.frise_ia_notes where classe_id = p_classe and eleve_id = p_eleve for update;
  n := jsonb_populate_record(n, coalesce(p_note, '{}'::jsonb) - 'classe_id' - 'eleve_id' - 'modifie_le' - 'publie_le');
  update public.frise_ia_notes set
    duree_s = n.duree_s, o_duree = n.o_duree, o_lire = n.o_lire, o_vulg = n.o_vulg, o_images = n.o_images, o_classe = n.o_classe,
    e_conseils = n.e_conseils, e_redaction = n.e_redaction, e_vulg = n.e_vulg, e_consignes = n.e_consignes,
    e_question = n.e_question, q_type = n.q_type, commentaire = n.commentaire, remarque = n.remarque, modifie_le = now()
  where classe_id = p_classe and eleve_id = p_eleve;
end $$;

--  Écrit l'état du tableau et rend son code. Un code périmé est remplacé.
create or replace function public.frise_ia_direct_ecrire(p_classe uuid, p_etat jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  c text; octets bytea; i int;
begin
  perform public.frise_ia_oral_verifier(p_classe);
  if jsonb_typeof(p_etat) is distinct from 'object' then
    raise exception 'État du tableau illisible.' using errcode = '22023';
  end if;
  update public.frise_ia_direct set etat = p_etat, version = version + 1, expire_le = now() + interval '4 hours'
   where classe_id = p_classe and expire_le > now() returning code into c;
  if c is not null then return c; end if;
  loop
    octets := decode(replace(gen_random_uuid()::text, '-', ''), 'hex'); c := '';
    -- octets 0 à 5 de l'uuid : entièrement aléatoires
    for i in 0..5 loop c := c || substr(alphabet, 1 + get_byte(octets, i) % 31, 1); end loop;
    begin
      insert into public.frise_ia_direct (classe_id, code, expire_le, etat)
      values (p_classe, c, now() + interval '4 hours', p_etat)
      on conflict (classe_id) do update set code = excluded.code, expire_le = excluded.expire_le,
        etat = excluded.etat, version = public.frise_ia_direct.version + 1;
      return c;
    exception when unique_violation then null;   -- code déjà pris : un autre
    end;
  end loop;
end $$;

--  Publie (ou retire) les notes COMPLÈTES de la classe. Rend leur nombre.
create or replace function public.frise_ia_oral_publier(p_classe uuid, p_oui boolean)
returns int language plpgsql security definer set search_path = '' as $$
declare k int;
begin
  perform public.frise_ia_oral_verifier(p_classe);
  update public.frise_ia_notes set publie_le = case when p_oui then now() end
   where classe_id = p_classe
     and (not p_oui or (o_duree + o_lire + o_vulg + o_images + o_classe
                        + e_conseils + e_redaction + e_vulg + e_consignes + e_question) is not null);
  get diagnostics k = row_count;
  return k;
end $$;


-- ------------------------------------------------------------
--  5. Le tableau, puis l'élève
-- ------------------------------------------------------------
--  Sans compte. Rend l'état seulement s'il a changé depuis p_version.
create or replace function public.frise_ia_tableau(p_code text, p_version bigint default 0)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce((
    select case when d.version = p_version then jsonb_build_object('version', d.version)
                else jsonb_build_object('version', d.version, 'etat', d.etat) end
    from public.frise_ia_direct d
    where d.code = upper(btrim(p_code)) and d.expire_le > now()), '{"inconnu": true}'::jsonb)
$$;

create or replace function public.frise_ia_ma_note()
returns jsonb language sql stable security definer set search_path = '' as $$
  select to_jsonb(n) - 'classe_id' - 'eleve_id' - 'remarque' - 'q_type' - 'modifie_le'
  from public.frise_ia_notes n
  join public.eleves e on e.id = n.eleve_id
  where e.auth_id = (select auth.uid()) and n.classe_id = public.frise_ia_ma_classe() and n.publie_le is not null
$$;

revoke all on function public.frise_ia_oral_verifier(uuid)              from public, anon, authenticated;
revoke all on function public.frise_ia_oral_lire(uuid)                  from public, anon;
revoke all on function public.frise_ia_oral_noter(uuid, uuid, jsonb)    from public, anon;
revoke all on function public.frise_ia_direct_ecrire(uuid, jsonb)       from public, anon;
revoke all on function public.frise_ia_oral_publier(uuid, boolean)      from public, anon;
revoke all on function public.frise_ia_ma_note()                        from public, anon;
revoke all on function public.frise_ia_tableau(text, bigint)            from public;
grant execute on function public.frise_ia_oral_lire(uuid), public.frise_ia_oral_noter(uuid, uuid, jsonb),
  public.frise_ia_direct_ecrire(uuid, jsonb), public.frise_ia_oral_publier(uuid, boolean),
  public.frise_ia_ma_note() to authenticated;
grant execute on function public.frise_ia_tableau(text, bigint) to anon, authenticated;

-- Le verrou des observateurs sur les tables neuves (046).
select public.verrouiller_observateurs();


-- Vérifications : une ligne, tout doit être vrai.
select
  to_regclass('public.frise_ia_notes') is not null and to_regclass('public.frise_ia_questions') is not null
    and to_regclass('public.frise_ia_direct') is not null                                          as trois_tables,
  not has_table_privilege('anon', 'public.frise_ia_notes', 'select')
    and not has_table_privilege('anon', 'public.frise_ia_questions', 'select')                      as anon_ferme,
  not has_table_privilege('authenticated', 'public.frise_ia_notes', 'update')                       as ecriture_par_fonction,
  has_function_privilege('anon', 'public.frise_ia_tableau(text, bigint)', 'execute')                as tableau_ouvert,
  not has_function_privilege('anon', 'public.frise_ia_oral_lire(uuid)', 'execute')                  as notes_fermees;
