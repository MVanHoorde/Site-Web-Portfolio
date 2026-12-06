-- ============================================================
--  058 — Projet expérimental et numérique (ES 1re) : le référent,
--  le titre, les propositions, l'historique, la main de l'enseignant
--  (06/12/2026)
-- ------------------------------------------------------------
--  BESOIN (Loïc, 06/12/2026, après le 057)
--  · Chaque groupe a un RÉFÉRENT, le seul à modifier le TITRE et la
--    PROBLÉMATIQUE. Les autres membres DÉPOSENT DES PROPOSITIONS (titre,
--    problématique, idée), toujours, groupes ouverts ou fermés. Le
--    référent retient ou écarte ; retenir une proposition de titre ou
--    de problématique la met en place.
--  · On peut REVENIR EN ARRIÈRE : chaque version du titre et de la
--    problématique est gardée ; le référent en rétablit une ; une
--    proposition traitée se remet « en attente ».
--  · L'ENSEIGNANT a la main sur tout : écrire titre et problématique,
--    désigner le référent, traiter ou supprimer une proposition,
--    rétablir une version, renommer un groupe, changer sa matière,
--    son enseignant, ses places, en ajouter, en supprimer (vide),
--    créer les 9 groupes d'une autre classe, changer la matière d'un
--    élève — en plus de fermer / placer / retirer (057).
--
--  LE RÉFÉRENT : le premier arrivé du groupe. S'il part, le suivant
--  dans l'ordre d'arrivée. Il peut passer la main à un autre membre ;
--  l'enseignant peut le désigner. Tenu par un déclencheur sur
--  pen_inscrits : aucun chemin d'entrée ou de sortie ne l'oublie.
--
--  Un groupe qui se vide repart à neuf : titre, problématique,
--  référent, propositions et versions effacés (le journal garde les
--  textes, pour l'évaluation).
--
--  RGPD : rien de nouveau — des textes de groupe (600 caractères au
--  plus) rattachés à un pseudo, partis avec le compte. Les élèves ne
--  voient les propositions et les versions que de LEUR groupe.
--
--  Suppose le 057. Purement additif. Rejouable.
-- ============================================================


-- ------------------------------------------------------------
--  1. Le titre et le référent ; propositions et versions
-- ------------------------------------------------------------
alter table public.pen_groupes add column if not exists titre text;
alter table public.pen_groupes add column if not exists referent uuid
  references public.eleves(id) on delete set null;

alter table public.pen_groupes drop constraint if exists pen_groupes_titre_check;
alter table public.pen_groupes add constraint pen_groupes_titre_check
  check (titre is null or char_length(titre) between 1 and 80);

create table if not exists public.pen_propositions (
  id         bigint generated always as identity primary key,
  groupe_id  uuid not null references public.pen_groupes(id) on delete cascade,
  eleve_id   uuid references public.eleves(id) on delete cascade,
  champ      text not null check (champ in ('titre', 'problematique', 'idee')),
  texte      text not null check (char_length(texte) between 1 and 600),
  le         timestamptz not null default now(),
  statut     text not null default 'nouvelle' check (statut in ('nouvelle', 'retenue', 'ecartee')),
  traite_par text check (traite_par is null or traite_par in ('referent', 'enseignant')),
  traite_le  timestamptz
);
create index if not exists pen_propositions_groupe on public.pen_propositions (groupe_id, le);

comment on table public.pen_propositions is
  'PEN ES 1re (058) : propositions des membres d''un groupe (titre, problématique, idée), traitées par le référent ou l''enseignant.';

create table if not exists public.pen_versions (
  id             bigint generated always as identity primary key,
  groupe_id      uuid not null references public.pen_groupes(id) on delete cascade,
  champ          text not null check (champ in ('titre', 'problematique')),
  texte          text,
  eleve_id       uuid references public.eleves(id) on delete set null,
  par_enseignant boolean not null default false,
  le             timestamptz not null default now()
);
create index if not exists pen_versions_groupe on public.pen_versions (groupe_id, le);

comment on table public.pen_versions is
  'PEN ES 1re (058) : chaque état du titre et de la problématique d''un groupe, pour revenir en arrière.';

alter table public.pen_propositions enable row level security;
alter table public.pen_versions     enable row level security;
revoke all on public.pen_propositions, public.pen_versions from public, anon, authenticated;

--  Les problématiques déjà écrites (057) entrent dans l'historique.
insert into public.pen_versions (groupe_id, champ, texte, eleve_id, le)
select g.id, 'problematique', g.problematique, g.maj_par, coalesce(g.maj_le, now())
from public.pen_groupes g
where g.problematique is not null
  and not exists (select 1 from public.pen_versions v where v.groupe_id = g.id);


-- ------------------------------------------------------------
--  2. Le référent tenu à jour ; le groupe vidé repart à neuf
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

create or replace function public.pen_inscrits_apres()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op in ('UPDATE', 'DELETE') then perform public.pen_nettoyer(old.groupe_id); end if;
  if tg_op in ('INSERT', 'UPDATE') then perform public.pen_nettoyer(new.groupe_id); end if;
  return null;
end
$$;
revoke all on function public.pen_inscrits_apres() from public, anon, authenticated;

drop trigger if exists pen_inscrits_referent on public.pen_inscrits;
create trigger pen_inscrits_referent
  after insert or update of groupe_id or delete on public.pen_inscrits
  for each row execute function public.pen_inscrits_apres();

--  Les groupes déjà formés reçoivent leur référent.
select public.pen_nettoyer(g.id) from public.pen_groupes g;


-- ------------------------------------------------------------
--  3. L'état d'une classe (remplace celui du 057)
--
--  Élève : propositions et versions de SON groupe seulement.
--  Enseignant (p_prof) : tout, avec les identifiants.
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
          where v.groupe_id = g.id), '[]'::jsonb))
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
--  4. Écrire un champ du groupe (outil interne)
--     Garde la version, note au journal. Rend vrai si ça a changé.
-- ------------------------------------------------------------
create or replace function public.pen_ecrire_champ(p_groupe uuid, p_champ text, p_texte text,
                                                   p_eleve uuid, p_prof boolean)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_texte  text := nullif(btrim(regexp_replace(coalesce(p_texte, ''), '\s+', ' ', 'g')), '');
  v_classe uuid;
  v_avant  text;
begin
  if p_champ not in ('titre', 'problematique') then raise exception 'CHAMP_INVALIDE' using errcode = '22023'; end if;
  if p_champ = 'titre' and char_length(coalesce(v_texte, '')) > 80 then
    raise exception 'TEXTE_TROP_LONG' using errcode = '22023';
  end if;
  if p_champ = 'problematique' and char_length(coalesce(v_texte, '')) > 400 then
    raise exception 'TEXTE_TROP_LONG' using errcode = '22023';
  end if;

  select classe_id, case when p_champ = 'titre' then titre else problematique end
    into v_classe, v_avant
    from public.pen_groupes where id = p_groupe for update;
  if v_avant is not distinct from v_texte then return false; end if;

  if p_champ = 'titre' then
    update public.pen_groupes set titre = v_texte where id = p_groupe;
  else
    update public.pen_groupes set problematique = v_texte where id = p_groupe;
  end if;
  update public.pen_groupes set maj_par = p_eleve, maj_le = now() where id = p_groupe;

  insert into public.pen_versions (groupe_id, champ, texte, eleve_id, par_enseignant)
  values (p_groupe, p_champ, v_texte, p_eleve, p_prof);
  insert into public.pen_journal (classe_id, groupe_id, eleve_id, action, detail)
  values (v_classe, p_groupe, p_eleve,
          p_champ || case when p_prof then ' (enseignant)' else '' end, v_texte);
  return true;
end
$$;
revoke all on function public.pen_ecrire_champ(uuid, text, text, uuid, boolean) from public, anon, authenticated;


-- ------------------------------------------------------------
--  5. Côté élève
-- ------------------------------------------------------------

--  Le groupe de l'élève connecté, et s'il en est le référent.
create or replace function public.pen_mon_groupe(out groupe uuid, out referent boolean, out eleve uuid, out classe uuid)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  eleve  := public.eleve_courant();
  classe := public.pen_ma_classe();
  if eleve is null then raise exception 'AUCUNE_SESSION' using errcode = '42501'; end if;
  if classe is null then raise exception 'PAS_DE_CLASSE_ES1' using errcode = '42501'; end if;
  select i.groupe_id, g.referent = eleve into groupe, referent
    from public.pen_inscrits i join public.pen_groupes g on g.id = i.groupe_id
   where i.eleve_id = eleve;
  if groupe is null then raise exception 'PAS_DE_GROUPE' using errcode = '42501'; end if;
  referent := coalesce(referent, false);
end
$$;
revoke all on function public.pen_mon_groupe() from public, anon, authenticated;

--  Le référent écrit la problématique (remplace celle du 057).
create or replace function public.pen_problematique(p_texte text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare m record;
begin
  select * into m from public.pen_mon_groupe();
  if not m.referent then raise exception 'REFERENT_SEUL' using errcode = '42501'; end if;
  perform public.pen_ecrire_champ(m.groupe, 'problematique', p_texte, m.eleve, false);
  return public.pen_etat_classe(m.classe, m.eleve, false);
end
$$;

--  Le référent écrit le titre.
create or replace function public.pen_titre(p_texte text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare m record;
begin
  select * into m from public.pen_mon_groupe();
  if not m.referent then raise exception 'REFERENT_SEUL' using errcode = '42501'; end if;
  perform public.pen_ecrire_champ(m.groupe, 'titre', p_texte, m.eleve, false);
  return public.pen_etat_classe(m.classe, m.eleve, false);
end
$$;

--  Tout membre dépose une proposition. Toujours possible.
create or replace function public.pen_proposer(p_champ text, p_texte text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  m record;
  v_texte text := nullif(btrim(coalesce(p_texte, '')), '');
begin
  select * into m from public.pen_mon_groupe();
  if p_champ is null or p_champ not in ('titre', 'problematique', 'idee') then
    raise exception 'CHAMP_INVALIDE' using errcode = '22023';
  end if;
  if v_texte is null then raise exception 'TEXTE_VIDE' using errcode = '22023'; end if;
  if char_length(v_texte) > (case p_champ when 'titre' then 80 when 'problematique' then 400 else 600 end) then
    raise exception 'TEXTE_TROP_LONG' using errcode = '22023';
  end if;
  if (select count(*) from public.pen_propositions
       where eleve_id = m.eleve and le > now() - interval '1 day') >= 40 then
    raise exception 'PLAFOND' using errcode = '42501';
  end if;
  insert into public.pen_propositions (groupe_id, eleve_id, champ, texte)
  values (m.groupe, m.eleve, p_champ, v_texte);
  insert into public.pen_journal (classe_id, groupe_id, eleve_id, action, detail)
  values (m.classe, m.groupe, m.eleve, 'propose (' || p_champ || ')', v_texte);
  return public.pen_etat_classe(m.classe, m.eleve, false);
end
$$;

--  L'auteur retire sa proposition tant qu'elle n'est pas traitée.
create or replace function public.pen_retirer_proposition(p_id bigint)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare m record;
begin
  select * into m from public.pen_mon_groupe();
  delete from public.pen_propositions
   where id = p_id and eleve_id = m.eleve and groupe_id = m.groupe and statut = 'nouvelle';
  if not found then raise exception 'PROPOSITION_INCONNUE' using errcode = '22023'; end if;
  insert into public.pen_journal (classe_id, groupe_id, eleve_id, action)
  values (m.classe, m.groupe, m.eleve, 'retire une proposition');
  return public.pen_etat_classe(m.classe, m.eleve, false);
end
$$;

--  Traiter une proposition (outil interne, référent ou enseignant).
--  'retenue' : une proposition de titre ou de problématique est mise
--  en place. 'nouvelle' : on revient en arrière (le texte en place ne
--  change pas : rétablir une version pour cela).
create or replace function public.pen_traiter(p_id bigint, p_statut text, p_groupe uuid,
                                              p_eleve uuid, p_prof boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare p public.pen_propositions;
begin
  if p_statut is null or p_statut not in ('nouvelle', 'retenue', 'ecartee') then
    raise exception 'STATUT_INVALIDE' using errcode = '22023';
  end if;
  select * into p from public.pen_propositions where id = p_id and groupe_id = p_groupe for update;
  if p.id is null then raise exception 'PROPOSITION_INCONNUE' using errcode = '22023'; end if;
  update public.pen_propositions
     set statut = p_statut,
         traite_par = case when p_statut = 'nouvelle' then null when p_prof then 'enseignant' else 'referent' end,
         traite_le  = case when p_statut = 'nouvelle' then null else now() end
   where id = p_id;
  if p_statut = 'retenue' and p.champ in ('titre', 'problematique') then
    perform public.pen_ecrire_champ(p_groupe, p.champ, p.texte, p_eleve, p_prof);
  end if;
  insert into public.pen_journal (classe_id, groupe_id, eleve_id, action, detail)
  select g.classe_id, p_groupe, p_eleve,
         'proposition ' || p_statut || case when p_prof then ' (enseignant)' else '' end, p.texte
  from public.pen_groupes g where g.id = p_groupe;
end
$$;
revoke all on function public.pen_traiter(bigint, text, uuid, uuid, boolean) from public, anon, authenticated;

create or replace function public.pen_traiter_proposition(p_id bigint, p_statut text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare m record;
begin
  select * into m from public.pen_mon_groupe();
  if not m.referent then raise exception 'REFERENT_SEUL' using errcode = '42501'; end if;
  perform public.pen_traiter(p_id, p_statut, m.groupe, m.eleve, false);
  return public.pen_etat_classe(m.classe, m.eleve, false);
end
$$;

--  Le référent rétablit une version (titre ou problématique).
create or replace function public.pen_restaurer(p_version bigint)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare m record; v public.pen_versions;
begin
  select * into m from public.pen_mon_groupe();
  if not m.referent then raise exception 'REFERENT_SEUL' using errcode = '42501'; end if;
  select * into v from public.pen_versions where id = p_version and groupe_id = m.groupe;
  if v.id is null then raise exception 'VERSION_INCONNUE' using errcode = '22023'; end if;
  perform public.pen_ecrire_champ(m.groupe, v.champ, v.texte, m.eleve, false);
  return public.pen_etat_classe(m.classe, m.eleve, false);
end
$$;

--  Le référent passe la main à un autre membre (par son pseudo).
create or replace function public.pen_transmettre(p_pseudo text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare m record; v_autre uuid; n int;
begin
  select * into m from public.pen_mon_groupe();
  if not m.referent then raise exception 'REFERENT_SEUL' using errcode = '42501'; end if;
  select count(*), min(i.eleve_id::text)::uuid into n, v_autre
    from public.pen_inscrits i join public.eleves e on e.id = i.eleve_id
   where i.groupe_id = m.groupe and lower(e.pseudo) = lower(btrim(coalesce(p_pseudo, '')))
     and i.eleve_id <> m.eleve;
  if n <> 1 then raise exception 'MEMBRE_INCONNU' using errcode = '22023'; end if;
  update public.pen_groupes set referent = v_autre where id = m.groupe;
  insert into public.pen_journal (classe_id, groupe_id, eleve_id, action, detail)
  values (m.classe, m.groupe, m.eleve, 'passe la main de référent', p_pseudo);
  return public.pen_etat_classe(m.classe, m.eleve, false);
end
$$;


-- ------------------------------------------------------------
--  6. Côté enseignant — la main sur tout (ses classes seulement)
-- ------------------------------------------------------------

--  Le groupe, s'il est bien dans cette classe de l'enseignant.
create or replace function public.pen_groupe_prof(p_classe text, p_groupe uuid, out classe uuid, out groupe uuid)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  classe := public.pen_ma_classe_prof(p_classe);
  if classe is null then raise exception 'CLASSE_INCONNUE' using errcode = '42501'; end if;
  select g.id into groupe from public.pen_groupes g where g.id = p_groupe and g.classe_id = classe;
  if groupe is null then raise exception 'GROUPE_INCONNU' using errcode = '22023'; end if;
end
$$;
revoke all on function public.pen_groupe_prof(text, uuid) from public, anon, authenticated;

create or replace function public.pen_prof_ecrire(p_classe text, p_groupe uuid, p_champ text, p_texte text)
returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare k record;
begin
  select * into k from public.pen_groupe_prof(p_classe, p_groupe);
  perform public.pen_ecrire_champ(k.groupe, p_champ, p_texte, null, true);
  return public.pen_etat_classe(k.classe, null, true);
end
$$;

create or replace function public.pen_prof_referent(p_classe text, p_groupe uuid, p_eleve uuid)
returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare k record;
begin
  select * into k from public.pen_groupe_prof(p_classe, p_groupe);
  if not exists (select 1 from public.pen_inscrits where groupe_id = k.groupe and eleve_id = p_eleve) then
    raise exception 'MEMBRE_INCONNU' using errcode = '22023';
  end if;
  update public.pen_groupes set referent = p_eleve where id = k.groupe;
  insert into public.pen_journal (classe_id, groupe_id, eleve_id, action)
  values (k.classe, k.groupe, p_eleve, 'désigné référent par l''enseignant');
  return public.pen_etat_classe(k.classe, null, true);
end
$$;

--  p_statut : nouvelle, retenue, ecartee — ou 'supprimer'.
create or replace function public.pen_prof_proposition(p_classe text, p_id bigint, p_statut text)
returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare v_classe uuid := public.pen_ma_classe_prof(p_classe); v_groupe uuid;
begin
  if v_classe is null then raise exception 'CLASSE_INCONNUE' using errcode = '42501'; end if;
  select p.groupe_id into v_groupe from public.pen_propositions p
    join public.pen_groupes g on g.id = p.groupe_id
   where p.id = p_id and g.classe_id = v_classe;
  if v_groupe is null then raise exception 'PROPOSITION_INCONNUE' using errcode = '22023'; end if;
  if p_statut = 'supprimer' then
    delete from public.pen_propositions where id = p_id;
    insert into public.pen_journal (classe_id, groupe_id, action) values (v_classe, v_groupe, 'proposition supprimée (enseignant)');
  else
    perform public.pen_traiter(p_id, p_statut, v_groupe, null, true);
  end if;
  return public.pen_etat_classe(v_classe, null, true);
end
$$;

create or replace function public.pen_prof_restaurer(p_classe text, p_version bigint)
returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare v_classe uuid := public.pen_ma_classe_prof(p_classe); v public.pen_versions;
begin
  if v_classe is null then raise exception 'CLASSE_INCONNUE' using errcode = '42501'; end if;
  select pv.* into v from public.pen_versions pv join public.pen_groupes g on g.id = pv.groupe_id
   where pv.id = p_version and g.classe_id = v_classe;
  if v.id is null then raise exception 'VERSION_INCONNUE' using errcode = '22023'; end if;
  perform public.pen_ecrire_champ(v.groupe_id, v.champ, v.texte, null, true);
  return public.pen_etat_classe(v_classe, null, true);
end
$$;

--  Régler un groupe : nom, matière, enseignant, places (NULL = inchangé).
create or replace function public.pen_prof_groupe(p_classe text, p_groupe uuid, p_nom text,
                                                  p_discipline text, p_enseignant text, p_places int)
returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare k record; n int;
begin
  select * into k from public.pen_groupe_prof(p_classe, p_groupe);
  if p_discipline is not null and p_discipline not in ('pc', 'svt') then
    raise exception 'MATIERE_INVALIDE' using errcode = '22023';
  end if;
  select count(*) into n from public.pen_inscrits where groupe_id = k.groupe;
  if p_places is not null and (p_places < greatest(n, 2) or p_places > 6) then
    raise exception 'PLACES_INVALIDES' using errcode = '22023';
  end if;
  update public.pen_groupes
     set nom        = coalesce(nullif(btrim(p_nom), ''), nom),
         discipline = coalesce(p_discipline, discipline),
         enseignant = coalesce(nullif(btrim(p_enseignant), ''), enseignant),
         places     = coalesce(p_places, places)
   where id = k.groupe;
  --  la matière des membres suit celle du groupe
  if p_discipline is not null then
    update public.pen_inscrits set discipline = p_discipline where groupe_id = k.groupe;
  end if;
  insert into public.pen_journal (classe_id, groupe_id, action, detail)
  values (k.classe, k.groupe, 'groupe réglé (enseignant)',
          concat_ws(' · ', p_nom, p_discipline, p_enseignant, p_places::text));
  return public.pen_etat_classe(k.classe, null, true);
end
$$;

create or replace function public.pen_prof_ajouter_groupe(p_classe text, p_discipline text)
returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare v_classe uuid := public.pen_ma_classe_prof(p_classe); v_num int; v_rang int;
begin
  if v_classe is null then raise exception 'CLASSE_INCONNUE' using errcode = '42501'; end if;
  if p_discipline is null or p_discipline not in ('pc', 'svt') then
    raise exception 'MATIERE_INVALIDE' using errcode = '22023';
  end if;
  select coalesce(max(numero), 0) + 1 into v_num from public.pen_groupes where classe_id = v_classe;
  select count(*) + 1 into v_rang from public.pen_groupes where classe_id = v_classe and discipline = p_discipline;
  insert into public.pen_groupes (classe_id, numero, nom, discipline, enseignant)
  values (v_classe, v_num, upper(p_discipline) || ' ' || v_rang, p_discipline,
          case p_discipline when 'pc' then 'M. Van Hoorde' else 'Mme Johannes' end);
  insert into public.pen_reglages (classe_id) values (v_classe) on conflict (classe_id) do nothing;
  insert into public.pen_journal (classe_id, action, detail) values (v_classe, 'groupe ajouté (enseignant)', p_discipline);
  return public.pen_etat_classe(v_classe, null, true);
end
$$;

create or replace function public.pen_prof_supprimer_groupe(p_classe text, p_groupe uuid)
returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare k record;
begin
  select * into k from public.pen_groupe_prof(p_classe, p_groupe);
  if exists (select 1 from public.pen_inscrits where groupe_id = k.groupe) then
    raise exception 'GROUPE_NON_VIDE' using errcode = '42501';
  end if;
  delete from public.pen_groupes where id = k.groupe;
  insert into public.pen_journal (classe_id, action) values (k.classe, 'groupe supprimé (enseignant)');
  return public.pen_etat_classe(k.classe, null, true);
end
$$;

--  Les 9 groupes d'une classe qui n'en a pas encore (5 PC, 4 SVT).
create or replace function public.pen_prof_creer_groupes(p_classe text)
returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare v_classe uuid := public.pen_ma_classe_prof(p_classe);
begin
  if v_classe is null then raise exception 'CLASSE_INCONNUE' using errcode = '42501'; end if;
  if not exists (select 1 from public.pen_groupes where classe_id = v_classe) then
    insert into public.pen_groupes (classe_id, numero, nom, discipline, enseignant)
    select v_classe, n, case when n <= 5 then 'PC ' || n else 'SVT ' || (n - 5) end,
           case when n <= 5 then 'pc' else 'svt' end,
           case when n <= 5 then 'M. Van Hoorde' else 'Mme Johannes' end
    from generate_series(1, 9) n;
    insert into public.pen_reglages (classe_id) values (v_classe) on conflict (classe_id) do nothing;
    insert into public.pen_journal (classe_id, action) values (v_classe, 'groupes créés (enseignant)');
  end if;
  return public.pen_etat_classe(v_classe, null, true);
end
$$;

--  La matière d'un élève sans groupe (NULL : effacer son choix).
create or replace function public.pen_prof_matiere(p_classe text, p_eleve uuid, p_discipline text)
returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare v_classe uuid := public.pen_ma_classe_prof(p_classe);
begin
  if v_classe is null then raise exception 'CLASSE_INCONNUE' using errcode = '42501'; end if;
  if not exists (select 1 from public.eleves_classes where eleve_id = p_eleve and classe_id = v_classe) then
    raise exception 'ELEVE_INCONNU' using errcode = '22023';
  end if;
  if exists (select 1 from public.pen_inscrits where eleve_id = p_eleve and groupe_id is not null) then
    raise exception 'QUITTE_TON_GROUPE' using errcode = '42501';
  end if;
  if p_discipline is null then
    delete from public.pen_inscrits where eleve_id = p_eleve;
  elsif p_discipline in ('pc', 'svt') then
    insert into public.pen_inscrits (eleve_id, classe_id, discipline)
    values (p_eleve, v_classe, p_discipline)
    on conflict (eleve_id) do update set discipline = excluded.discipline;
  else
    raise exception 'MATIERE_INVALIDE' using errcode = '22023';
  end if;
  insert into public.pen_journal (classe_id, eleve_id, action, detail)
  values (v_classe, p_eleve, 'matière réglée (enseignant)', p_discipline);
  return public.pen_etat_classe(v_classe, null, true);
end
$$;

--  pen_mes_classes rend aussi le libellé : inchangé (057).


-- ------------------------------------------------------------
--  7. Droits
-- ------------------------------------------------------------
do $d$
declare f text;
begin
  foreach f in array array[
    'public.pen_problematique(text)', 'public.pen_titre(text)', 'public.pen_proposer(text, text)',
    'public.pen_retirer_proposition(bigint)', 'public.pen_traiter_proposition(bigint, text)',
    'public.pen_restaurer(bigint)', 'public.pen_transmettre(text)',
    'public.pen_prof_ecrire(text, uuid, text, text)', 'public.pen_prof_referent(text, uuid, uuid)',
    'public.pen_prof_proposition(text, bigint, text)', 'public.pen_prof_restaurer(text, bigint)',
    'public.pen_prof_groupe(text, uuid, text, text, text, integer)',
    'public.pen_prof_ajouter_groupe(text, text)', 'public.pen_prof_supprimer_groupe(text, uuid)',
    'public.pen_prof_creer_groupes(text)', 'public.pen_prof_matiere(text, uuid, text)']
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end
$d$;


-- ------------------------------------------------------------
--  8. Les comptes observateurs (046) : les nouvelles tables aussi
-- ------------------------------------------------------------
select public.verrouiller_observateurs();


-- Vérification : chaque groupe non vide a un référent ; anon fermé.
select
  (select count(*) from public.pen_groupes g
    where g.referent is null and exists (select 1 from public.pen_inscrits i where i.groupe_id = g.id)) as groupes_sans_referent,
  not has_function_privilege('anon', 'public.pen_proposer(text, text)', 'execute') as ferme_anon;
