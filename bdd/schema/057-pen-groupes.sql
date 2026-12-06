-- ============================================================
--  057 — Projet expérimental et numérique (ES 1re) : les groupes
--  (06/12/2026)
-- ------------------------------------------------------------
--  BESOIN (Loïc, 06/12/2026)
--  Dès le 7/12, les élèves de 1re forment leurs groupes sur le site,
--  avant les vacances de Noël : ils choisissent leur matière
--  (physique-chimie avec M. Van Hoorde, SVT avec Mme Johannes),
--  voient les groupes se former AVEC LEUR PROBLÉMATIQUE, et en
--  rejoignent un. Cadrage : _suivi/PEN-1re-conception.md.
--
--  CE QUI EST DÉCIDÉ (Loïc, 13/11/2026)
--  · 9 groupes préconstruits de 4 places par classe : 5 en PC,
--    4 en SVT. 2 à 4 élèves, jamais seul (la page le rappelle, la
--    base ne l'impose pas : les groupes de 2 se règlent en classe).
--  · Premiers arrivés, premiers servis : tout est horodaté.
--  · L'élève entre et sort librement ; l'enseignant FERME les groupes
--    quand il veut (pen_regler). Fermés : on ne change plus de groupe
--    ni de matière, mais la problématique s'écrit toujours (rien
--    n'est jamais verrouillé pour écrire).
--
--  POURQUOI DANS LA BASE
--  Le groupe est partagé : un élève doit voir les autres arriver, et
--  la problématique écrite par un membre. Une page seule ne le peut
--  pas. Poids : 9 groupes, ~35 lignes d'élèves et quelques centaines
--  de lignes de journal par classe et par an — négligeable.
--
--  CE QUE VOIT L'ÉLÈVE : les groupes de SA classe d'ES de 1re, leurs
--  problématiques et les PSEUDOS de leurs membres (jamais d'identifiant
--  interne). Rien des autres classes.
--  CE QUE VOIT L'ENSEIGNANT : les classes auxquelles il est rattaché
--  (enseignants_classes), avec les identifiants — le tableau de bord
--  y met les noms depuis la table chargée localement.
--
--  RGPD : aucun nom en base. Un pseudo, une matière, un numéro de
--  groupe, une problématique (texte du groupe, 400 caractères au
--  plus) et l'heure de chaque geste. Tout part avec le compte
--  (on delete cascade). Les élèves n'écrivent qu'à travers les
--  fonctions ci-dessous : aucune table ne leur est ouverte.
--
--  Purement additif. Rejouable.
-- ============================================================


-- ------------------------------------------------------------
--  1. Les tables
-- ------------------------------------------------------------

--  Réglage par classe : groupes ouverts ou fermés.
create table if not exists public.pen_reglages (
  classe_id uuid primary key references public.classes(id) on delete cascade,
  ouverts   boolean not null default true,
  maj_le    timestamptz not null default now()
);

--  Les groupes préconstruits.
create table if not exists public.pen_groupes (
  id            uuid primary key default gen_random_uuid(),
  classe_id     uuid not null references public.classes(id) on delete cascade,
  numero        smallint not null check (numero between 1 and 30),
  nom           text not null check (char_length(nom) between 1 and 40),
  discipline    text not null check (discipline in ('pc', 'svt')),
  enseignant    text not null check (char_length(enseignant) between 1 and 40),
  places        smallint not null default 4 check (places between 2 and 6),
  problematique text check (problematique is null or char_length(problematique) between 1 and 400),
  maj_par       uuid references public.eleves(id) on delete set null,
  maj_le        timestamptz,
  unique (classe_id, numero)
);

comment on table public.pen_groupes is
  'PEN ES 1re (057) : groupes préconstruits d''une classe, avec la problématique écrite par leurs membres.';

--  Une ligne par élève qui a choisi : sa matière, et son groupe s'il
--  en a un. Un élève n'a qu'une classe d'ES de 1re.
create table if not exists public.pen_inscrits (
  eleve_id   uuid primary key references public.eleves(id) on delete cascade,
  classe_id  uuid not null references public.classes(id) on delete cascade,
  discipline text not null check (discipline in ('pc', 'svt')),
  choisi_le  timestamptz not null default now(),
  groupe_id  uuid references public.pen_groupes(id) on delete set null,
  arrive_le  timestamptz
);

create index if not exists pen_inscrits_groupe on public.pen_inscrits (groupe_id);
create index if not exists pen_inscrits_classe on public.pen_inscrits (classe_id);

comment on table public.pen_inscrits is
  'PEN ES 1re (057) : matière choisie et groupe de chaque élève, horodatés.';

--  Le journal : chaque geste, daté par le serveur. Sert « premiers
--  arrivés, premiers servis » et l'évaluation de l'investissement.
create table if not exists public.pen_journal (
  id        bigint generated always as identity primary key,
  classe_id uuid not null references public.classes(id) on delete cascade,
  groupe_id uuid references public.pen_groupes(id) on delete set null,
  eleve_id  uuid references public.eleves(id) on delete cascade,
  action    text not null,
  detail    text,
  le        timestamptz not null default now()
);

create index if not exists pen_journal_classe on public.pen_journal (classe_id, le);

comment on table public.pen_journal is
  'PEN ES 1re (057) : journal horodaté des gestes (choix, arrivée, départ, problématique, fermeture).';

--  Aucune table n'est lue ni écrite en direct : tout passe par les
--  fonctions. RLS active, aucune règle, aucun droit.
alter table public.pen_reglages enable row level security;
alter table public.pen_groupes  enable row level security;
alter table public.pen_inscrits enable row level security;
alter table public.pen_journal  enable row level security;

revoke all on public.pen_reglages, public.pen_groupes, public.pen_inscrits, public.pen_journal
  from public, anon, authenticated;


-- ------------------------------------------------------------
--  2. Les neuf groupes de la 1re 2 (ES1R02, Loïc)
--
--  5 en physique-chimie, 4 en SVT. Les autres classes d'ES de 1re
--  n'ont pas de groupes : leur page le dit. Pour en ouvrir une,
--  rejouer ce bloc avec son code.
-- ------------------------------------------------------------
insert into public.pen_groupes (classe_id, numero, nom, discipline, enseignant)
select c.id, g.numero, g.nom, g.discipline, g.enseignant
from public.classes c
cross join (values
  (1, 'PC 1',  'pc',  'M. Van Hoorde'),
  (2, 'PC 2',  'pc',  'M. Van Hoorde'),
  (3, 'PC 3',  'pc',  'M. Van Hoorde'),
  (4, 'PC 4',  'pc',  'M. Van Hoorde'),
  (5, 'PC 5',  'pc',  'M. Van Hoorde'),
  (6, 'SVT 1', 'svt', 'Mme Johannes'),
  (7, 'SVT 2', 'svt', 'Mme Johannes'),
  (8, 'SVT 3', 'svt', 'Mme Johannes'),
  (9, 'SVT 4', 'svt', 'Mme Johannes')
) as g(numero, nom, discipline, enseignant)
where c.code = 'ES1R02'
on conflict (classe_id, numero) do nothing;

insert into public.pen_reglages (classe_id, ouverts)
select c.id, true from public.classes c where c.code = 'ES1R02'
on conflict (classe_id) do nothing;


-- ------------------------------------------------------------
--  3. Outils internes (aucun droit d'exécution donné)
-- ------------------------------------------------------------

--  La classe d'ES de 1re de l'élève connecté (NULL s'il n'en a pas).
create or replace function public.pen_ma_classe()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select ap.classe_id
  from public.eleves e
  join public.eleves_classes ap on ap.eleve_id = e.id
  join public.classes c         on c.id = ap.classe_id
  where e.auth_id = (select auth.uid())
    and c.espace = 'es1'
  order by c.code
  limit 1
$$;

--  L'état d'une classe, en jsonb. p_prof = vrai : on ajoute les
--  identifiants (pour la table des noms) et les élèves sans groupe.
create or replace function public.pen_etat_classe(p_classe uuid, p_eleve uuid, p_prof boolean)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'classe',  c.code,
    'ouverts', coalesce(r.ouverts, true),
    'moi', (select jsonb_build_object('discipline', i.discipline, 'choisi_le', i.choisi_le,
                                      'groupe', i.groupe_id, 'arrive_le', i.arrive_le)
              from public.pen_inscrits i where i.eleve_id = p_eleve),
    'groupes', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', g.id, 'numero', g.numero, 'nom', g.nom, 'discipline', g.discipline,
        'enseignant', g.enseignant, 'places', g.places,
        'problematique', g.problematique, 'maj_le', g.maj_le,
        'maj_par', (select e.pseudo from public.eleves e where e.id = g.maj_par),
        'membres', coalesce((
          select jsonb_agg(jsonb_build_object(
                   'pseudo', e.pseudo, 'arrive_le', i.arrive_le, 'moi', i.eleve_id = p_eleve)
                   || case when p_prof then jsonb_build_object('eleve_id', i.eleve_id) else '{}'::jsonb end
                 order by i.arrive_le, e.pseudo)
          from public.pen_inscrits i join public.eleves e on e.id = i.eleve_id
          where i.groupe_id = g.id), '[]'::jsonb)
      ) order by g.numero)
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

--  Un groupe vidé de ses membres perd sa problématique : la place
--  revient neuve au groupe suivant.
create or replace function public.pen_nettoyer(p_groupe uuid)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.pen_groupes g
     set problematique = null, maj_par = null, maj_le = null
   where g.id = p_groupe
     and g.problematique is not null
     and not exists (select 1 from public.pen_inscrits i where i.groupe_id = p_groupe)
$$;

revoke all on function public.pen_ma_classe()                     from public, anon, authenticated;
revoke all on function public.pen_etat_classe(uuid, uuid, boolean) from public, anon, authenticated;
revoke all on function public.pen_nettoyer(uuid)                   from public, anon, authenticated;


-- ------------------------------------------------------------
--  4. Côté élève
-- ------------------------------------------------------------

--  Ce que voit l'élève : sa classe, ses groupes, son choix.
create or replace function public.pen_etat()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_eleve  uuid := public.eleve_courant();
  v_classe uuid := public.pen_ma_classe();
begin
  if v_eleve is null then raise exception 'AUCUNE_SESSION' using errcode = '42501'; end if;
  if v_classe is null then raise exception 'PAS_DE_CLASSE_ES1' using errcode = '42501'; end if;
  return public.pen_etat_classe(v_classe, v_eleve, false);
end
$$;

--  Choisir sa matière (sans groupe, ou pour en changer). Refusé si
--  l'élève est déjà dans un groupe de l'autre matière : il le quitte
--  d'abord.
create or replace function public.pen_choisir(p_discipline text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_eleve  uuid := public.eleve_courant();
  v_classe uuid := public.pen_ma_classe();
  v_actuel public.pen_inscrits;
begin
  if v_eleve is null then raise exception 'AUCUNE_SESSION' using errcode = '42501'; end if;
  if v_classe is null then raise exception 'PAS_DE_CLASSE_ES1' using errcode = '42501'; end if;
  if p_discipline is null or p_discipline not in ('pc', 'svt') then
    raise exception 'MATIERE_INVALIDE' using errcode = '22023';
  end if;
  if not coalesce((select r.ouverts from public.pen_reglages r where r.classe_id = v_classe), true) then
    raise exception 'GROUPES_FERMES' using errcode = '42501';
  end if;

  select * into v_actuel from public.pen_inscrits where eleve_id = v_eleve;
  if v_actuel.eleve_id is not null and v_actuel.discipline = p_discipline then
    return public.pen_etat_classe(v_classe, v_eleve, false);      -- rien ne change
  end if;
  if v_actuel.groupe_id is not null then
    raise exception 'QUITTE_TON_GROUPE' using errcode = '42501';
  end if;

  insert into public.pen_inscrits (eleve_id, classe_id, discipline, choisi_le)
  values (v_eleve, v_classe, p_discipline, now())
  on conflict (eleve_id) do update
    set discipline = excluded.discipline, choisi_le = excluded.choisi_le, classe_id = excluded.classe_id;

  insert into public.pen_journal (classe_id, eleve_id, action, detail)
  values (v_classe, v_eleve, 'matiere', p_discipline);

  return public.pen_etat_classe(v_classe, v_eleve, false);
end
$$;

--  Rejoindre un groupe (ou en changer). La matière suit le groupe.
create or replace function public.pen_rejoindre(p_groupe uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_eleve  uuid := public.eleve_courant();
  v_classe uuid := public.pen_ma_classe();
  v_g      public.pen_groupes;
  v_avant  uuid;
  v_occupe int;
begin
  if v_eleve is null then raise exception 'AUCUNE_SESSION' using errcode = '42501'; end if;
  if v_classe is null then raise exception 'PAS_DE_CLASSE_ES1' using errcode = '42501'; end if;
  if not coalesce((select r.ouverts from public.pen_reglages r where r.classe_id = v_classe), true) then
    raise exception 'GROUPES_FERMES' using errcode = '42501';
  end if;

  --  Le verrou sur la ligne du groupe : deux élèves qui visent la
  --  dernière place à la même seconde passent l'un après l'autre.
  select * into v_g from public.pen_groupes
   where id = p_groupe and classe_id = v_classe
   for update;
  if v_g.id is null then raise exception 'GROUPE_INCONNU' using errcode = '22023'; end if;

  select groupe_id into v_avant from public.pen_inscrits where eleve_id = v_eleve;
  if v_avant = v_g.id then
    return public.pen_etat_classe(v_classe, v_eleve, false);      -- déjà dedans
  end if;

  select count(*) into v_occupe from public.pen_inscrits where groupe_id = v_g.id;
  if v_occupe >= v_g.places then raise exception 'GROUPE_COMPLET' using errcode = '42501'; end if;

  insert into public.pen_inscrits (eleve_id, classe_id, discipline, choisi_le, groupe_id, arrive_le)
  values (v_eleve, v_classe, v_g.discipline, now(), v_g.id, now())
  on conflict (eleve_id) do update
    set groupe_id  = excluded.groupe_id,
        arrive_le  = excluded.arrive_le,
        classe_id  = excluded.classe_id,
        choisi_le  = case when public.pen_inscrits.discipline = excluded.discipline
                          then public.pen_inscrits.choisi_le else excluded.choisi_le end,
        discipline = excluded.discipline;

  if v_avant is not null then
    insert into public.pen_journal (classe_id, groupe_id, eleve_id, action)
    values (v_classe, v_avant, v_eleve, 'quitte');
    perform public.pen_nettoyer(v_avant);
  end if;
  insert into public.pen_journal (classe_id, groupe_id, eleve_id, action, detail)
  values (v_classe, v_g.id, v_eleve, 'rejoint', v_g.nom);

  return public.pen_etat_classe(v_classe, v_eleve, false);
end
$$;

--  Quitter son groupe. La matière choisie reste.
create or replace function public.pen_quitter()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_eleve  uuid := public.eleve_courant();
  v_classe uuid := public.pen_ma_classe();
  v_avant  uuid;
begin
  if v_eleve is null then raise exception 'AUCUNE_SESSION' using errcode = '42501'; end if;
  if v_classe is null then raise exception 'PAS_DE_CLASSE_ES1' using errcode = '42501'; end if;
  if not coalesce((select r.ouverts from public.pen_reglages r where r.classe_id = v_classe), true) then
    raise exception 'GROUPES_FERMES' using errcode = '42501';
  end if;

  select groupe_id into v_avant from public.pen_inscrits where eleve_id = v_eleve;
  if v_avant is not null then
    update public.pen_inscrits set groupe_id = null, arrive_le = null where eleve_id = v_eleve;
    insert into public.pen_journal (classe_id, groupe_id, eleve_id, action)
    values (v_classe, v_avant, v_eleve, 'quitte');
    perform public.pen_nettoyer(v_avant);
  end if;

  return public.pen_etat_classe(v_classe, v_eleve, false);
end
$$;

--  Écrire la problématique de SON groupe. Permis même groupes fermés.
--  Un texte vide l'efface.
create or replace function public.pen_problematique(p_texte text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_eleve  uuid := public.eleve_courant();
  v_classe uuid := public.pen_ma_classe();
  v_groupe uuid;
  v_texte  text := nullif(btrim(coalesce(p_texte, '')), '');
begin
  if v_eleve is null then raise exception 'AUCUNE_SESSION' using errcode = '42501'; end if;
  if v_classe is null then raise exception 'PAS_DE_CLASSE_ES1' using errcode = '42501'; end if;
  select groupe_id into v_groupe from public.pen_inscrits where eleve_id = v_eleve;
  if v_groupe is null then raise exception 'PAS_DE_GROUPE' using errcode = '42501'; end if;
  if v_texte is not null and char_length(v_texte) > 400 then
    raise exception 'TEXTE_TROP_LONG' using errcode = '22023';
  end if;

  update public.pen_groupes
     set problematique = v_texte, maj_par = v_eleve, maj_le = now()
   where id = v_groupe
     and problematique is distinct from v_texte;
  if found then
    insert into public.pen_journal (classe_id, groupe_id, eleve_id, action, detail)
    values (v_classe, v_groupe, v_eleve, 'problematique', v_texte);
  end if;

  return public.pen_etat_classe(v_classe, v_eleve, false);
end
$$;


-- ------------------------------------------------------------
--  5. Côté enseignant — ses classes seulement
-- ------------------------------------------------------------

create or replace function public.pen_ma_classe_prof(p_code text)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select c.id
  from public.classes c
  join public.enseignants_classes ec on ec.classe_id = c.id
  where upper(c.code) = upper(btrim(p_code))
    and c.espace = 'es1'
    and ec.auth_id = (select auth.uid())
  limit 1
$$;
revoke all on function public.pen_ma_classe_prof(text) from public, anon, authenticated;

--  Les classes d'ES de 1re de l'enseignant qui ont des groupes.
create or replace function public.pen_mes_classes()
returns table (code text, libelle text, ouverts boolean, nb_groupes int)
language sql
stable
security definer
set search_path = ''
as $$
  select c.code, c.libelle, coalesce(r.ouverts, true),
         (select count(*)::int from public.pen_groupes g where g.classe_id = c.id)
  from public.classes c
  join public.enseignants_classes ec on ec.classe_id = c.id
  left join public.pen_reglages r on r.classe_id = c.id
  where ec.auth_id = (select auth.uid()) and c.espace = 'es1'
  order by c.code
$$;

create or replace function public.pen_etat_prof(p_classe text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare v_classe uuid := public.pen_ma_classe_prof(p_classe);
begin
  if v_classe is null then raise exception 'CLASSE_INCONNUE' using errcode = '42501'; end if;
  return public.pen_etat_classe(v_classe, null, true);
end
$$;

--  Ouvrir ou fermer les groupes d'une classe.
create or replace function public.pen_regler(p_classe text, p_ouverts boolean)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare v_classe uuid := public.pen_ma_classe_prof(p_classe);
begin
  if v_classe is null then raise exception 'CLASSE_INCONNUE' using errcode = '42501'; end if;
  insert into public.pen_reglages (classe_id, ouverts, maj_le)
  values (v_classe, coalesce(p_ouverts, true), now())
  on conflict (classe_id) do update set ouverts = excluded.ouverts, maj_le = excluded.maj_le;
  insert into public.pen_journal (classe_id, action)
  values (v_classe, case when coalesce(p_ouverts, true) then 'ouvre les groupes' else 'ferme les groupes' end);
  return public.pen_etat_classe(v_classe, null, true);
end
$$;

--  Placer un élève dans un groupe (p_groupe) ou le retirer (NULL),
--  groupes ouverts ou fermés. La place doit être libre.
create or replace function public.pen_placer(p_classe text, p_eleve uuid, p_groupe uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_classe uuid := public.pen_ma_classe_prof(p_classe);
  v_g      public.pen_groupes;
  v_avant  uuid;
begin
  if v_classe is null then raise exception 'CLASSE_INCONNUE' using errcode = '42501'; end if;
  if not exists (select 1 from public.eleves_classes where eleve_id = p_eleve and classe_id = v_classe) then
    raise exception 'ELEVE_INCONNU' using errcode = '22023';
  end if;
  select groupe_id into v_avant from public.pen_inscrits where eleve_id = p_eleve;

  if p_groupe is null then
    update public.pen_inscrits set groupe_id = null, arrive_le = null where eleve_id = p_eleve;
  else
    select * into v_g from public.pen_groupes where id = p_groupe and classe_id = v_classe for update;
    if v_g.id is null then raise exception 'GROUPE_INCONNU' using errcode = '22023'; end if;
    if v_avant is distinct from v_g.id
       and (select count(*) from public.pen_inscrits where groupe_id = v_g.id) >= v_g.places then
      raise exception 'GROUPE_COMPLET' using errcode = '42501';
    end if;
    insert into public.pen_inscrits (eleve_id, classe_id, discipline, choisi_le, groupe_id, arrive_le)
    values (p_eleve, v_classe, v_g.discipline, now(), v_g.id, now())
    on conflict (eleve_id) do update
      set groupe_id = excluded.groupe_id, discipline = excluded.discipline,
          arrive_le = case when public.pen_inscrits.groupe_id = excluded.groupe_id
                           then public.pen_inscrits.arrive_le else excluded.arrive_le end;
  end if;

  insert into public.pen_journal (classe_id, groupe_id, eleve_id, action, detail)
  values (v_classe, coalesce(p_groupe, v_avant), p_eleve,
          case when p_groupe is null then 'retiré par l''enseignant' else 'placé par l''enseignant' end,
          v_g.nom);
  if v_avant is not null and v_avant is distinct from p_groupe then
    perform public.pen_nettoyer(v_avant);
  end if;
  return public.pen_etat_classe(v_classe, null, true);
end
$$;

--  Le journal d'une classe, pour l'export.
create or replace function public.pen_journal_prof(p_classe text)
returns table (le timestamptz, eleve_id uuid, pseudo text, groupe text, action text, detail text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare v_classe uuid := public.pen_ma_classe_prof(p_classe);
begin
  if v_classe is null then raise exception 'CLASSE_INCONNUE' using errcode = '42501'; end if;
  return query
    select j.le, j.eleve_id, e.pseudo, g.nom, j.action, j.detail
    from public.pen_journal j
    left join public.eleves e      on e.id = j.eleve_id
    left join public.pen_groupes g on g.id = j.groupe_id
    where j.classe_id = v_classe
    order by j.le, j.id;
end
$$;


-- ------------------------------------------------------------
--  6. Droits
-- ------------------------------------------------------------
revoke all on function public.pen_etat()                       from public, anon, authenticated;
revoke all on function public.pen_choisir(text)                from public, anon, authenticated;
revoke all on function public.pen_rejoindre(uuid)              from public, anon, authenticated;
revoke all on function public.pen_quitter()                    from public, anon, authenticated;
revoke all on function public.pen_problematique(text)          from public, anon, authenticated;
revoke all on function public.pen_mes_classes()                from public, anon, authenticated;
revoke all on function public.pen_etat_prof(text)              from public, anon, authenticated;
revoke all on function public.pen_regler(text, boolean)        from public, anon, authenticated;
revoke all on function public.pen_placer(text, uuid, uuid)     from public, anon, authenticated;
revoke all on function public.pen_journal_prof(text)           from public, anon, authenticated;

grant execute on function public.pen_etat()                    to authenticated;
grant execute on function public.pen_choisir(text)             to authenticated;
grant execute on function public.pen_rejoindre(uuid)           to authenticated;
grant execute on function public.pen_quitter()                 to authenticated;
grant execute on function public.pen_problematique(text)       to authenticated;
grant execute on function public.pen_mes_classes()             to authenticated;
grant execute on function public.pen_etat_prof(text)           to authenticated;
grant execute on function public.pen_regler(text, boolean)     to authenticated;
grant execute on function public.pen_placer(text, uuid, uuid)  to authenticated;
grant execute on function public.pen_journal_prof(text)        to authenticated;


-- ------------------------------------------------------------
--  7. Les comptes observateurs (046) : les nouvelles tables aussi
-- ------------------------------------------------------------
select public.verrouiller_observateurs();


-- Vérification : 9 groupes pour ES1R02, anon fermé.
select
  (select count(*) from public.pen_groupes g join public.classes c on c.id = g.classe_id
    where c.code = 'ES1R02') as groupes_es1r02,
  not has_function_privilege('anon', 'public.pen_etat()', 'execute') as ferme_anon;
