-- ============================================================
--  071 — Projet expérimental et numérique (ES 1re) : les retours
--  de l'enseignant et la fiche de pré-projet (29/12/2026)
-- ------------------------------------------------------------
--  BESOIN (Loïc, 29/12/2026)
--  · Répondre à chaque groupe sur sa problématique (écrite pour le
--    8/01) : un commentaire et un avis, « à revoir » ou « validé ».
--    Chaque retour garde la problématique telle qu'elle était : on
--    sait toujours de quoi il parlait.
--  · Pour le 1/02, le groupe écrit ses HYPOTHÈSES, son PLAN
--    D'EXPÉRIENCE et son MATÉRIEL. Le référent écrit, comme pour le
--    titre et la problématique ; chaque enregistrement est gardé en
--    entier au journal.
--
--  EN BASE parce que c'est partagé entre les membres du groupe et
--  l'enseignant. Poids : du texte, quelques Ko par groupe.
--
--  RGPD : rien de nouveau, des textes rattachés à un groupe. Un élève
--  ne voit que les retours et la fiche de SON groupe.
--
--  Suppose le 058. Purement additif. Rejouable.
-- ============================================================

create table if not exists public.pen_retours (
  id            bigint generated always as identity primary key,
  groupe_id     uuid not null references public.pen_groupes(id) on delete cascade,
  statut        text not null check (statut in ('commentaire', 'a_revoir', 'valide')),
  texte         text check (texte is null or char_length(texte) between 1 and 1500),
  problematique text,
  le            timestamptz not null default now(),
  check (statut = 'valide' or texte is not null)
);
create index if not exists pen_retours_groupe on public.pen_retours (groupe_id, le);
comment on table public.pen_retours is
  'PEN ES 1re (071) : retours de l''enseignant à un groupe, avec la problématique du moment.';

create table if not exists public.pen_fiches (
  groupe_id  uuid primary key references public.pen_groupes(id) on delete cascade,
  hypotheses text check (char_length(hypotheses) <= 1500),
  plan       text check (char_length(plan) <= 3000),
  materiel   text check (char_length(materiel) <= 1000),
  maj_par    uuid references public.eleves(id) on delete set null,
  maj_le     timestamptz not null default now()
);
comment on table public.pen_fiches is
  'PEN ES 1re (071) : fiche de pré-projet d''un groupe (hypothèses, plan d''expérience, matériel).';

alter table public.pen_retours enable row level security;
alter table public.pen_fiches  enable row level security;
revoke all on public.pen_retours, public.pen_fiches from public, anon, authenticated;


-- ------------------------------------------------------------
--  1. Le groupe vidé repart à neuf (058, plus les deux tables)
-- ------------------------------------------------------------
create or replace function public.pen_nettoyer(p_groupe uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if p_groupe is null then return; end if;
  if not exists (select 1 from public.pen_inscrits i where i.groupe_id = p_groupe) then
    update public.pen_groupes
       set problematique = null, titre = null, maj_par = null, maj_le = null, referent = null
     where id = p_groupe
       and (problematique is not null or titre is not null or referent is not null);
    delete from public.pen_propositions where groupe_id = p_groupe;
    delete from public.pen_versions     where groupe_id = p_groupe;
    delete from public.pen_retours      where groupe_id = p_groupe;
    delete from public.pen_fiches       where groupe_id = p_groupe;
  else
    update public.pen_groupes g
       set referent = (select i.eleve_id from public.pen_inscrits i
                        where i.groupe_id = p_groupe order by i.arrive_le, i.eleve_id limit 1)
     where g.id = p_groupe
       and (g.referent is null
            or not exists (select 1 from public.pen_inscrits i
                            where i.groupe_id = p_groupe and i.eleve_id = g.referent));
  end if;
end
$$;
revoke all on function public.pen_nettoyer(uuid) from public, anon, authenticated;


-- ------------------------------------------------------------
--  2. L'état d'une classe (058, plus « retours » et « fiche »)
-- ------------------------------------------------------------
create or replace function public.pen_etat_classe(p_classe uuid, p_eleve uuid, p_prof boolean)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with mien as (select i.groupe_id from public.pen_inscrits i where i.eleve_id = p_eleve)
  select jsonb_build_object(
    'classe',  c.code,
    'libelle', c.libelle,
    'ouverts', coalesce(r.ouverts, true),
    'moi', (select jsonb_build_object('discipline', i.discipline, 'choisi_le', i.choisi_le,
                                      'groupe', i.groupe_id, 'arrive_le', i.arrive_le,
                                      'referent', exists (select 1 from public.pen_groupes g
                                                           where g.id = i.groupe_id and g.referent = p_eleve))
              from public.pen_inscrits i where i.eleve_id = p_eleve),
    'groupes', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', g.id, 'numero', g.numero, 'nom', g.nom, 'discipline', g.discipline,
        'enseignant', g.enseignant, 'places', g.places,
        'titre', g.titre, 'problematique', g.problematique, 'maj_le', g.maj_le,
        'maj_par', (select e.pseudo from public.eleves e where e.id = g.maj_par),
        'referent', (select e.pseudo from public.eleves e where e.id = g.referent),
        'membres', coalesce((
          select jsonb_agg(jsonb_build_object(
                   'pseudo', e.pseudo, 'arrive_le', i.arrive_le,
                   'moi', i.eleve_id = p_eleve, 'referent', i.eleve_id = g.referent)
                   || case when p_prof then jsonb_build_object('eleve_id', i.eleve_id) else '{}'::jsonb end
                 order by i.arrive_le, e.pseudo)
          from public.pen_inscrits i join public.eleves e on e.id = i.eleve_id
          where i.groupe_id = g.id), '[]'::jsonb)
      )
      || case when p_prof or g.id = (select groupe_id from mien) then jsonb_build_object(
        'propositions', coalesce((
          select jsonb_agg(jsonb_build_object(
                   'id', p.id, 'champ', p.champ, 'texte', p.texte, 'le', p.le,
                   'statut', p.statut, 'traite_par', p.traite_par, 'traite_le', p.traite_le,
                   'auteur', e.pseudo, 'moi', p.eleve_id = p_eleve) order by p.le desc, p.id desc)
          from public.pen_propositions p left join public.eleves e on e.id = p.eleve_id
          where p.groupe_id = g.id), '[]'::jsonb),
        'versions', coalesce((
          select jsonb_agg(jsonb_build_object(
                   'id', v.id, 'champ', v.champ, 'texte', v.texte, 'le', v.le,
                   'par', case when v.par_enseignant then 'enseignant' else e.pseudo end)
                 order by v.le desc, v.id desc)
          from public.pen_versions v left join public.eleves e on e.id = v.eleve_id
          where v.groupe_id = g.id), '[]'::jsonb),
        'retours', coalesce((
          select jsonb_agg(jsonb_build_object(
                   'id', t.id, 'statut', t.statut, 'texte', t.texte,
                   'problematique', t.problematique, 'le', t.le)
                 order by t.le desc, t.id desc)
          from public.pen_retours t where t.groupe_id = g.id), '[]'::jsonb),
        'fiche', coalesce((
          select jsonb_build_object('hypotheses', f.hypotheses, 'plan', f.plan, 'materiel', f.materiel,
                   'maj_le', f.maj_le, 'maj_par', (select e.pseudo from public.eleves e where e.id = f.maj_par))
          from public.pen_fiches f where f.groupe_id = g.id), '{}'::jsonb))
      else '{}'::jsonb end
      || case when p_prof then jsonb_build_object('referent_id', g.referent) else '{}'::jsonb end
      order by g.numero)
      from public.pen_groupes g where g.classe_id = c.id), '[]'::jsonb)
  )
  || case when p_prof then jsonb_build_object('eleves', coalesce((
       select jsonb_agg(jsonb_build_object(
                'eleve_id', e.id, 'pseudo', e.pseudo,
                'discipline', i.discipline, 'choisi_le', i.choisi_le,
                'groupe', i.groupe_id, 'arrive_le', i.arrive_le)
              order by e.pseudo)
       from public.eleves_classes ap
       join public.eleves e on e.id = ap.eleve_id
       left join public.pen_inscrits i on i.eleve_id = e.id
       where ap.classe_id = c.id), '[]'::jsonb))
     else '{}'::jsonb end
  from public.classes c
  left join public.pen_reglages r on r.classe_id = c.id
  where c.id = p_classe
$$;
revoke all on function public.pen_etat_classe(uuid, uuid, boolean) from public, anon, authenticated;


-- ------------------------------------------------------------
--  3. L'enseignant répond ; il peut retirer un retour
-- ------------------------------------------------------------
create or replace function public.pen_prof_retour(p_classe text, p_groupe uuid, p_statut text, p_texte text)
returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare k record; v_texte text := nullif(btrim(coalesce(p_texte, '')), '');
begin
  select * into k from public.pen_groupe_prof(p_classe, p_groupe);
  if p_statut is null or p_statut not in ('commentaire', 'a_revoir', 'valide') then
    raise exception 'STATUT_INVALIDE' using errcode = '22023';
  end if;
  if v_texte is null and p_statut <> 'valide' then raise exception 'TEXTE_VIDE' using errcode = '22023'; end if;
  if char_length(v_texte) > 1500 then raise exception 'TEXTE_TROP_LONG' using errcode = '22023'; end if;
  insert into public.pen_retours (groupe_id, statut, texte, problematique)
  select g.id, p_statut, v_texte, g.problematique from public.pen_groupes g where g.id = k.groupe;
  insert into public.pen_journal (classe_id, groupe_id, action, detail)
  values (k.classe, k.groupe, 'retour : ' || p_statut || ' (enseignant)', v_texte);
  return public.pen_etat_classe(k.classe, null, true);
end
$$;

create or replace function public.pen_prof_retour_supprimer(p_classe text, p_id bigint)
returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare v_classe uuid := public.pen_ma_classe_prof(p_classe); v_groupe uuid;
begin
  if v_classe is null then raise exception 'CLASSE_INCONNUE' using errcode = '42501'; end if;
  delete from public.pen_retours t using public.pen_groupes g
   where t.id = p_id and g.id = t.groupe_id and g.classe_id = v_classe
  returning t.groupe_id into v_groupe;
  if v_groupe is null then raise exception 'RETOUR_INCONNU' using errcode = '22023'; end if;
  insert into public.pen_journal (classe_id, groupe_id, action)
  values (v_classe, v_groupe, 'retour supprimé (enseignant)');
  return public.pen_etat_classe(v_classe, null, true);
end
$$;


-- ------------------------------------------------------------
--  4. Le référent écrit la fiche de pré-projet
-- ------------------------------------------------------------
create or replace function public.pen_fiche(p_hypotheses text, p_plan text, p_materiel text)
returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  m record; n int;
  h text := nullif(btrim(coalesce(p_hypotheses, '')), '');
  p text := nullif(btrim(coalesce(p_plan, '')), '');
  t text := nullif(btrim(coalesce(p_materiel, '')), '');
begin
  select * into m from public.pen_mon_groupe();
  if not m.referent then raise exception 'REFERENT_SEUL' using errcode = '42501'; end if;
  if char_length(h) > 1500 or char_length(p) > 3000 or char_length(t) > 1000 then
    raise exception 'TEXTE_TROP_LONG' using errcode = '22023';
  end if;
  insert into public.pen_fiches as f (groupe_id, hypotheses, plan, materiel, maj_par)
  values (m.groupe, h, p, t, m.eleve)
  on conflict (groupe_id) do update
     set hypotheses = excluded.hypotheses, plan = excluded.plan, materiel = excluded.materiel,
         maj_par = excluded.maj_par, maj_le = now()
   where (f.hypotheses, f.plan, f.materiel)
         is distinct from (excluded.hypotheses, excluded.plan, excluded.materiel);
  get diagnostics n = row_count;
  if n > 0 then
    insert into public.pen_journal (classe_id, groupe_id, eleve_id, action, detail)
    values (m.classe, m.groupe, m.eleve, 'fiche de pré-projet',
            concat_ws(E'\n', 'Hypothèses : ' || h, 'Plan : ' || p, 'Matériel : ' || t));
  end if;
  return public.pen_etat_classe(m.classe, m.eleve, false);
end
$$;


-- ------------------------------------------------------------
--  5. Droits ; comptes observateurs (046)
-- ------------------------------------------------------------
do $d$
declare f text;
begin
  foreach f in array array[
    'public.pen_prof_retour(text, uuid, text, text)', 'public.pen_prof_retour_supprimer(text, bigint)',
    'public.pen_fiche(text, text, text)']
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end
$d$;
select public.verrouiller_observateurs();

-- Vérification : fermé sans compte.
select not has_function_privilege('anon', 'public.pen_fiche(text, text, text)', 'execute') as ferme_anon;
