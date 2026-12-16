-- ============================================================
--  064 — L'atelier de la séance du 18/12/2026 : les collègues
--        essaient les modèles de Claude, sous un budget commun
--
--  ⏳ PROPOSITION, non exécutée. Se pousse avec 063, qu'il suppose.
--
--  BESOIN (Loïc, 15/12/2026)
--  · Pendant un temps dédié, chaque tablette dépose un document et
--    demande à Claude de le transformer. Un budget commun (25 $) se
--    vide en direct à l'écran ; tout s'arrête quand il est vide.
--
--  CE QUI EST CRÉÉ (additif)
--  · seance_atelier_demandes  une ligne par demande : la tablette
--    (uuid), la tâche, le modèle, le coût. 🔴 NI LE DOCUMENT, NI LA
--    DEMANDE ÉCRITE, NI LA RÉPONSE : rien de ce contenu n'est gardé.
--  · seance_atelier_reserver  (fonction Edge seule) accepte ou refuse
--    une demande, et met de côté son coût probable
--  · seance_atelier_solder    (fonction Edge seule) remplace le coût
--    probable par le coût réel, ou annule la demande
--
--  QUI DÉCIDE
--  · L'ouverture, le budget et le nombre d'essais par tablette sont
--    dans l'état partagé de la salle (seance_salles.etat → 'atelier'),
--    que SEUL le gestionnaire écrit (seance_piloter, 063) :
--      { ouvert: true, debut: <ms>, budget: 25, essais: 3 }
--    Bornes ici : budget 100 $ au plus, 10 essais au plus.
--  · Ces deux fonctions ne s'appellent qu'avec la clé de service :
--    une tablette ne peut ni réserver ni solder elle-même.
--  · La vraie ceinture de sécurité est ailleurs : une limite de
--    dépense posée dans la console d'Anthropic, sur un espace de
--    travail réservé à l'atelier.
--
--  Rejouable. Banc : _outils/tests/seance-atelier-base.py
-- ============================================================

create table if not exists public.seance_atelier_demandes (
  id           uuid primary key default gen_random_uuid(),
  salle        text not null references public.seance_salles(code) on delete cascade,
  participant  uuid not null,
  tache        text not null check (tache ~ '^[a-z0-9-]{1,30}$'),
  modele       text not null check (modele ~ '^[a-z0-9-]{1,30}$'),
  etat         text not null default 'cours' check (etat in ('cours', 'fini', 'annule')),
  cout         integer not null check (cout between 0 and 5000000),  -- millionièmes de dollar
  jetons_lus   integer,
  jetons_ecrits integer,
  cree_le      timestamptz not null default now(),
  fini_le      timestamptz
);
create index if not exists seance_atelier_salle on public.seance_atelier_demandes (salle, cree_le);

comment on table public.seance_atelier_demandes is
  'Atelier de la séance : une ligne par demande (tâche, modèle, coût). Jamais le document ni la réponse (064).';

alter table public.seance_atelier_demandes enable row level security;
revoke all on public.seance_atelier_demandes from anon, authenticated;
grant select on public.seance_atelier_demandes to authenticated;
drop policy if exists seance_atelier_lire on public.seance_atelier_demandes;
create policy seance_atelier_lire on public.seance_atelier_demandes
  for select to authenticated
  using ((select public.est_gestionnaire()));


-- ------------------------------------------------------------
--  Réserver. Rend { id, reste } ou { refus } :
--  FERME · BUDGET · ESSAIS · ENCOURS · FILE · INCONNU
-- ------------------------------------------------------------
create or replace function public.seance_atelier_reserver(
  p_code text, p_participant uuid, p_tache text, p_modele text, p_cout integer)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  s        public.seance_salles%rowtype;
  a        jsonb;
  debut    timestamptz;
  budget   bigint;
  essais   integer;
  depense  bigint;
  miennes  integer;
  nouvel   uuid;
begin
  if p_participant is null or coalesce(p_cout, -1) not between 0 and 5000000 then
    raise exception 'ATELIER_FORMAT';
  end if;
  select * into s from public.seance_salles where code = upper(coalesce(p_code, ''));
  if not found then return jsonb_build_object('refus', 'INCONNU'); end if;
  a := coalesce(s.etat->'atelier', '{}'::jsonb);
  if s.ouverte_jusqu_a <= now() or coalesce(a->>'ouvert', '') <> 'true' then
    return jsonb_build_object('refus', 'FERME');
  end if;
  -- Une tablette de la salle, pas n'importe quel appelant
  if not exists (select 1 from public.seance_participants p
                  where p.salle = s.code and p.participant = p_participant) then
    return jsonb_build_object('refus', 'INCONNU');
  end if;

  budget := least(greatest(coalesce((a->>'budget')::numeric, 0), 0), 100) * 1000000;
  essais := least(greatest(coalesce((a->>'essais')::integer, 3), 0), 10);
  debut  := to_timestamp(coalesce((a->>'debut')::double precision, 0) / 1000.0);

  -- Une réservation à la fois par salle : le budget ne peut pas être
  -- dépassé par deux demandes simultanées.
  perform pg_advisory_xact_lock(hashtextextended('seance-atelier:' || s.code, 0));

  -- Une demande restée « en cours » plus de 4 minutes est une coupure :
  -- elle garde son coût probable (on ne sait pas ce qui a été écrit).
  update public.seance_atelier_demandes d
     set etat = 'fini', fini_le = now()
   where d.salle = s.code and d.etat = 'cours' and d.cree_le < now() - interval '4 minutes';

  if exists (select 1 from public.seance_atelier_demandes d
              where d.salle = s.code and d.participant = p_participant and d.etat = 'cours') then
    return jsonb_build_object('refus', 'ENCOURS');
  end if;
  select count(*) into miennes from public.seance_atelier_demandes d
   where d.salle = s.code and d.participant = p_participant and d.etat <> 'annule' and d.cree_le >= debut;
  if miennes >= essais then return jsonb_build_object('refus', 'ESSAIS'); end if;

  select coalesce(sum(d.cout), 0) into depense from public.seance_atelier_demandes d
   where d.salle = s.code and d.etat <> 'annule' and d.cree_le >= debut;
  if depense + p_cout > budget then return jsonb_build_object('refus', 'BUDGET'); end if;

  if (select count(*) from public.seance_atelier_demandes d
       where d.salle = s.code and d.etat = 'cours') >= 60 then
    return jsonb_build_object('refus', 'FILE');
  end if;

  insert into public.seance_atelier_demandes (salle, participant, tache, modele, cout)
  values (s.code, p_participant, p_tache, p_modele, p_cout)
  returning id into nouvel;
  return jsonb_build_object('id', nouvel, 'reste', essais - miennes - 1);
end;
$$;

comment on function public.seance_atelier_reserver is
  'Fonction Edge seule : accepte ou refuse une demande de l''atelier et met de côté son coût probable (064).';


-- ------------------------------------------------------------
--  Solder : le coût réel, ou l'annulation (rien n'a été écrit)
-- ------------------------------------------------------------
create or replace function public.seance_atelier_solder(
  p_id uuid, p_etat text, p_cout integer, p_lus integer default null, p_ecrits integer default null)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.seance_atelier_demandes d
     set etat = case when p_etat = 'annule' then 'annule' else 'fini' end,
         cout = case when p_etat = 'annule' then 0 else least(greatest(coalesce(p_cout, d.cout), 0), 5000000) end,
         jetons_lus = p_lus, jetons_ecrits = p_ecrits, fini_le = now()
   where d.id = p_id and d.etat = 'cours'
$$;

comment on function public.seance_atelier_solder is
  'Fonction Edge seule : coût réel d''une demande de l''atelier, ou annulation (064).';

revoke all on function public.seance_atelier_reserver(text, uuid, text, text, integer)      from public, anon, authenticated;
revoke all on function public.seance_atelier_solder(uuid, text, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.seance_atelier_reserver(text, uuid, text, text, integer)      to service_role;
grant execute on function public.seance_atelier_solder(uuid, text, integer, integer, integer) to service_role;

-- Les comptes d'observation ne doivent rien pouvoir y écrire (046)
select public.verrouiller_observateurs();

select
  (select count(*) from information_schema.tables where table_schema = 'public' and table_name = 'seance_atelier_demandes') as table_atelier,
  (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'seance\_atelier\_%') as fonctions_atelier;
