-- ============================================================
--  065 — Séance du 18/12/2026 : un plafond de tokens par personne
--        dans l'atelier, et le budget à part du tri des mots
--
--  Se colle à la main dans l'éditeur SQL de Supabase (projet ztyv…),
--  par Loïc, AVANT de déployer la fonction seance-atelier.
--  Suppose 063 et 064. Rejouable. Si 064 est rejoué un jour, rejouer
--  065 juste après (064 recrée l'ancienne forme de « réserver »).
--
--  BESOIN (Loïc, 15/12/2026)
--  · Blocage par personne : 3 envois ET un plafond de tokens.
--  · Voir les tokens consommés en direct, par modèle (colonnes
--    jetons_lus et jetons_ecrits de 064, déjà là).
--  · Une seconde clé, 25 $ à part, pour que Claude range les mots du
--    nuage depuis la page du conducteur.
--  · L'atelier ne dépense que pendant son étape, et le budget ne se
--    dépasse pas (relecture du 15/12).
--
--  CE QUI CHANGE
--  1. seance_atelier_demandes.jetons_prevus : les tokens mis de côté
--     tant que la demande n'est pas finie (ou si elle a été coupée).
--  2. seance_atelier_reserver prend un sixième argument, p_jetons
--     (facultatif), et refuse avec JETONS quand la part de la tablette
--     ne suffit plus. Le contrôle vit dans le même verrou que le
--     budget : deux demandes simultanées ne le dépassent pas.
--     Le plafond est dans l'état de la salle (etat → atelier →
--     jetons), que seul le gestionnaire écrit ; 25 000 par défaut,
--     borné ici entre 1 000 et 200 000.
--     Pourquoi 25 000 : une demande ordinaire en prend environ 4 000,
--     un petit jeu environ 8 000. Trois envois passent donc toujours,
--     sauf avec de gros PDF (16 000 tokens chacun au plus).
--     Il refuse aussi avec ETAPE quand la séance n'est plus à l'étape
--     « atelier », même si l'atelier est resté ouvert.
--     p_cout est désormais le coût MAXIMAL de la demande ; « solder »
--     rend la différence. Quand seules les demandes en cours prennent
--     la place, la réponse est FILE (attendre), pas BUDGET (c'est vide).
--  3. seance_tri_appels : une ligne par tri (nombre de mots, coût,
--     tokens). 🔴 JAMAIS LES MOTS.
--  4. seance_tri_reserver : le gestionnaire connecté seul, 25 $ en
--     tout. seance_tri_solder : la fonction Edge seule.
--
--  Banc : _outils/tests/seance-atelier-base.py
-- ============================================================

-- ------------------------------------------------------------
-- 1. Les tokens mis de côté
-- ------------------------------------------------------------
alter table public.seance_atelier_demandes
  add column if not exists jetons_prevus integer not null default 0;

comment on column public.seance_atelier_demandes.jetons_prevus is
  'Tokens probables, comptés tant que les vrais (jetons_lus, jetons_ecrits) ne sont pas connus (065).';


-- ------------------------------------------------------------
-- 2. Réserver. Rend { id, reste, jetons } ou { refus } :
--    FERME · ETAPE · BUDGET · ESSAIS · JETONS · ENCOURS · FILE · INCONNU
--    « jetons » : ce qu'il restait à cette tablette avant la demande.
--    L'ancienne forme à cinq arguments part : deux fonctions du même
--    nom rendraient l'appel ambigu.
-- ------------------------------------------------------------
drop function if exists public.seance_atelier_reserver(text, uuid, text, text, integer);

create or replace function public.seance_atelier_reserver(
  p_code text, p_participant uuid, p_tache text, p_modele text, p_cout integer, p_jetons integer default 0)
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
  plafond  integer;
  depense  bigint;   -- demandes en cours comprises, au coût maximal
  faite    bigint;   -- demandes finies seules
  miennes  integer;
  pris     bigint;
  nouvel   uuid;
begin
  if p_participant is null or coalesce(p_cout, -1) not between 0 and 5000000
     or coalesce(p_jetons, -1) not between 0 and 1000000 then
    raise exception 'ATELIER_FORMAT';
  end if;
  select * into s from public.seance_salles where code = upper(coalesce(p_code, ''));
  if not found then return jsonb_build_object('refus', 'INCONNU'); end if;
  a := coalesce(s.etat->'atelier', '{}'::jsonb);
  if s.ouverte_jusqu_a <= now() or coalesce(a->>'ouvert', '') <> 'true' then
    return jsonb_build_object('refus', 'FERME');
  end if;
  -- L'étape courante (063) : un atelier oublié ouvert ne dépense plus
  if s.etape is distinct from 'atelier' then return jsonb_build_object('refus', 'ETAPE'); end if;
  -- Une tablette de la salle, pas n'importe quel appelant
  if not exists (select 1 from public.seance_participants p
                  where p.salle = s.code and p.participant = p_participant) then
    return jsonb_build_object('refus', 'INCONNU');
  end if;

  budget  := least(greatest(coalesce((a->>'budget')::numeric, 0), 0), 100) * 1000000;
  essais  := least(greatest(coalesce((a->>'essais')::integer, 3), 0), 10);
  plafond := least(greatest(coalesce((a->>'jetons')::numeric, 25000), 1000), 200000)::integer;
  debut   := to_timestamp(coalesce((a->>'debut')::double precision, 0) / 1000.0);

  -- Une réservation à la fois par salle : ni le budget ni la part d'une
  -- tablette ne peuvent être dépassés par deux demandes simultanées.
  perform pg_advisory_xact_lock(hashtextextended('seance-atelier:' || s.code, 0));

  -- Une demande restée « en cours » plus de 4 minutes est une coupure :
  -- elle garde son coût maximal et ses tokens probables.
  update public.seance_atelier_demandes d
     set etat = 'fini', fini_le = now()
   where d.salle = s.code and d.etat = 'cours' and d.cree_le < now() - interval '4 minutes';

  if exists (select 1 from public.seance_atelier_demandes d
              where d.salle = s.code and d.participant = p_participant and d.etat = 'cours') then
    return jsonb_build_object('refus', 'ENCOURS');
  end if;
  select count(*), coalesce(sum(coalesce(d.jetons_lus + d.jetons_ecrits, d.jetons_prevus)), 0)
    into miennes, pris
    from public.seance_atelier_demandes d
   where d.salle = s.code and d.participant = p_participant and d.etat <> 'annule' and d.cree_le >= debut;
  if miennes >= essais then return jsonb_build_object('refus', 'ESSAIS'); end if;
  if pris + p_jetons > plafond then
    return jsonb_build_object('refus', 'JETONS', 'jetons', greatest(plafond - pris, 0));
  end if;

  select coalesce(sum(d.cout), 0), coalesce(sum(d.cout) filter (where d.etat = 'fini'), 0)
    into depense, faite from public.seance_atelier_demandes d
   where d.salle = s.code and d.etat <> 'annule' and d.cree_le >= debut;
  if depense + p_cout > budget then
    return jsonb_build_object('refus', case when faite + p_cout > budget then 'BUDGET' else 'FILE' end);
  end if;

  if (select count(*) from public.seance_atelier_demandes d
       where d.salle = s.code and d.etat = 'cours') >= 60 then
    return jsonb_build_object('refus', 'FILE');
  end if;

  insert into public.seance_atelier_demandes (salle, participant, tache, modele, cout, jetons_prevus)
  values (s.code, p_participant, p_tache, p_modele, p_cout, p_jetons)
  returning id into nouvel;
  return jsonb_build_object('id', nouvel, 'reste', essais - miennes - 1, 'jetons', plafond - pris);
end;
$$;

comment on function public.seance_atelier_reserver is
  'Fonction Edge seule : accepte ou refuse une demande de l''atelier (étape, budget, essais et tokens par tablette), et met de côté son coût maximal (064, 065).';

revoke all on function public.seance_atelier_reserver(text, uuid, text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.seance_atelier_reserver(text, uuid, text, text, integer, integer) to service_role;


-- ------------------------------------------------------------
-- 3. Le tri des mots : son carnet de dépenses
-- ------------------------------------------------------------
create table if not exists public.seance_tri_appels (
  id            uuid primary key default gen_random_uuid(),
  mots          integer not null check (mots between 1 and 400),     -- combien, jamais lesquels
  etat          text not null default 'cours' check (etat in ('cours', 'fini', 'annule')),
  cout          integer not null check (cout between 0 and 5000000),  -- millionièmes de dollar
  jetons_lus    integer,
  jetons_ecrits integer,
  cree_le       timestamptz not null default now(),
  fini_le       timestamptz
);

comment on table public.seance_tri_appels is
  'Tri des mots du nuage par Claude : une ligne par appel (nombre de mots, coût, tokens). Jamais les mots (065).';

alter table public.seance_tri_appels enable row level security;
revoke all on public.seance_tri_appels from anon, authenticated;
grant select on public.seance_tri_appels to authenticated;
drop policy if exists seance_tri_lire on public.seance_tri_appels;
create policy seance_tri_lire on public.seance_tri_appels
  for select to authenticated
  using ((select public.est_gestionnaire()));


-- ------------------------------------------------------------
-- 4. Réserver un tri. Appelée par la fonction Edge AVEC LA SESSION de
--    l'appelant : c'est ici que la base vérifie qu'il est gestionnaire.
--    25 $ en tout, quelle que soit la salle. Trois tris à la fois.
--    Rend { id, reste } (en dollars) ou { refus } : BUDGET · FILE
-- ------------------------------------------------------------
create or replace function public.seance_tri_reserver(p_mots integer, p_cout integer)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  budget  constant bigint := 25000000;
  depense bigint;
  nouvel  uuid;
begin
  if not (select public.est_gestionnaire()) then
    raise exception 'SEANCE_PAS_GESTIONNAIRE' using errcode = '42501';
  end if;
  if coalesce(p_mots, 0) not between 1 and 400 or coalesce(p_cout, -1) not between 0 and 5000000 then
    raise exception 'TRI_FORMAT';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('seance-tri', 0));
  update public.seance_tri_appels t set etat = 'fini', fini_le = now()
   where t.etat = 'cours' and t.cree_le < now() - interval '4 minutes';
  if (select count(*) from public.seance_tri_appels t where t.etat = 'cours') >= 3 then
    return jsonb_build_object('refus', 'FILE');
  end if;
  select coalesce(sum(t.cout), 0) into depense from public.seance_tri_appels t where t.etat <> 'annule';
  if depense + p_cout > budget then return jsonb_build_object('refus', 'BUDGET'); end if;
  insert into public.seance_tri_appels (mots, cout) values (p_mots, p_cout) returning id into nouvel;
  return jsonb_build_object('id', nouvel, 'reste', round((budget - depense - p_cout) / 1000000.0, 4));
end;
$$;

comment on function public.seance_tri_reserver is
  'Gestionnaire connecté seul : met de côté le coût probable d''un tri de mots, sur un budget de 25 $ en tout (065).';

create or replace function public.seance_tri_solder(
  p_id uuid, p_etat text, p_cout integer, p_lus integer default null, p_ecrits integer default null)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.seance_tri_appels t
     set etat = case when p_etat = 'annule' then 'annule' else 'fini' end,
         cout = case when p_etat = 'annule' then 0 else least(greatest(coalesce(p_cout, t.cout), 0), 5000000) end,
         jetons_lus = p_lus, jetons_ecrits = p_ecrits, fini_le = now()
   where t.id = p_id and t.etat = 'cours'
$$;

comment on function public.seance_tri_solder is
  'Fonction Edge seule : coût réel d''un tri de mots, ou annulation (065).';

revoke all on function public.seance_tri_reserver(integer, integer)                        from public, anon, authenticated;
revoke all on function public.seance_tri_solder(uuid, text, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.seance_tri_reserver(integer, integer)                        to authenticated;
grant execute on function public.seance_tri_solder(uuid, text, integer, integer, integer) to service_role;

-- Les comptes d'observation ne doivent rien pouvoir y écrire (046)
select public.verrouiller_observateurs();

-- PostgREST relit la liste des fonctions
notify pgrst, 'reload schema';


-- ------------------------------------------------------------
-- 5. Vérification (attendu : 1, 1, 1, 2, true, false, false)
-- ------------------------------------------------------------
select
  (select count(*) from information_schema.columns where table_schema = 'public'
     and table_name = 'seance_atelier_demandes' and column_name = 'jetons_prevus') as colonne_tokens,
  (select count(*) from pg_proc where pronamespace = 'public'::regnamespace
     and proname = 'seance_atelier_reserver') as reserver_unique,
  (select count(*) from pg_class where relnamespace = 'public'::regnamespace
     and relname = 'seance_tri_appels' and relrowsecurity) as table_tri_protegee,
  (select count(*) from pg_proc where pronamespace = 'public'::regnamespace
     and proname in ('seance_tri_reserver', 'seance_tri_solder')) as fonctions_tri,
  has_function_privilege('authenticated', 'public.seance_tri_reserver(integer, integer)', 'execute') as tri_connecte,
  has_function_privilege('anon', 'public.seance_tri_reserver(integer, integer)', 'execute') as tri_tablette,
  has_function_privilege('anon', 'public.seance_atelier_reserver(text, uuid, text, text, integer, integer)', 'execute') as atelier_tablette;
