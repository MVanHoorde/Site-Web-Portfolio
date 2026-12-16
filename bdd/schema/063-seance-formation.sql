-- ============================================================
--  063 — La séance « IA et pédagogie » du 18/12/2026 en base
--        (formation/seance/ : conducteur, projection, tablettes)
--
--  ⏳ PROPOSITION, non exécutée. À pousser par Loïc AVANT de publier
--  le site (voir « ORDRE DE PUBLICATION » plus bas).
--
--  BESOIN (Loïc, 14/12/2026)
--  · Environ 200 collègues (enseignants et vie scolaire), chacun
--    sur un iPad, dans un amphi ; l'ordinateur de Loïc pilote, un
--    écran projeté montre les réponses de la salle.
--  · Les maquettes parlent aujourd'hui entre onglets d'un même
--    navigateur (BroadcastChannel). Ce fichier fait passer les
--    mêmes messages par la base, pour 200 appareils distincts.
--  · Un formulaire d'idées, seule collecte nominative (nom,
--    prénom, équipe, idées), que Loïc seul relit.
--
--  CE QUI EST CRÉÉ (purement additif, préfixe seance_)
--  · seance_salles        une ligne par salle : code (QR), étape
--                         courante, état partagé des étapes, petit
--                         journal des commandes diffusées, version
--  · seance_participants  un id tiré au hasard par tablette (uuid),
--                         sa dernière visite, son débit
--  · seance_reponses      une ligne par participant, étape et clé ;
--                         une nouvelle réponse REMPLACE l'ancienne
--  · seance_idees         le formulaire d'idées, NOMINATIF : lu par
--                         le gestionnaire seul, gardé sans échéance
--  Fonctions :
--  · seance_repondre      (anonyme) un lot de réponses ; borné en
--                         taille et en fréquence ; aiguille l'étape
--                         « idees » vers seance_idees, jamais ailleurs
--  · seance_etat          (anonyme, légère) l'étape et l'état ; rend
--                         seulement { v } si rien n'a changé
--  · seance_lire          (gestionnaire) l'état et les réponses
--                         écrites depuis un horodatage : la projection
--  · seance_piloter       (gestionnaire) ouvrir, étape, état,
--                         diffuser une commande, remise à zéro, fermer
--  · seance_idees_lire    (gestionnaire) les idées, pour les relire
--  · seance_purger        (gestionnaire) efface ce à quoi une date
--                         d'effacement a été posée à la main, une fois
--                         cette date passée. Aucune n'est posée d'office
--
--  ARBITRAGES
--  · PAS DE TEMPS RÉEL. L'offre gratuite de Supabase plafonne le
--    temps réel à 200 connexions simultanées (source :
--    supabase.com/docs/guides/realtime/limits, consulté le
--    14/12/2026 ; au-delà, refus « too_many_connections ») : 200
--    iPad plus la projection le dépasseraient. Les tablettes
--    RELISENT l'étape toutes les 4 à 6 s (décalage tiré au hasard
--    sur chaque tablette, pour ne pas frapper la base au même
--    instant), la projection et le conducteur toutes les 2 s.
--  · Les tablettes n'ont AUCUN compte : un uuid tiré au hasard,
--    gardé dans l'onglet (sessionStorage). Pas de pseudo.
--  · Le pilotage et la lecture des réponses demandent la session
--    du GESTIONNAIRE (est_gestionnaire, 038) : Loïc, connecté au
--    tableau de bord sur l'ordinateur qui conduit et projette.
--  · Une réponse se REMPLACE (clé primaire sur salle, participant,
--    étape, clé) : répondre de nouveau ne crée pas de doublon, et
--    un envoi répété après une coupure du réseau est sans effet.
--  · L'étape « idees » ne peut PAS entrer dans seance_reponses
--    (contrainte) : les noms ne passent jamais par la table que la
--    projection relit. seance_lire n'en rend que le NOMBRE.
--  · Bornes par tablette : lots de 20 réponses, 6 000 octets par
--    valeur, 60 réponses par fenêtre de 10 s, 300 clés distinctes,
--    3 000 réponses par séance ; 600 tablettes par salle ; état
--    partagé sous 64 Ko. Au-delà : refus nommé (SEANCE_…), jamais
--    une erreur muette.
--  · Une salle s'ouvre pour 12 h (seance_piloter 'ouvrir') ; une
--    salle fermée refuse les réponses, son état reste lisible.
--  · La salle HUB fait exception : sans heure de fermeture. Elle
--    reçoit les demandes du formulaire « À vous » de la page
--    formation/ensemble.html, une tablette neuve par demande (600
--    demandes au plus ; « Remettre à zéro » dans la salle HUB refait
--    la place SANS effacer les demandes). Loïc seul les lit. La
--    fermer ('fermer') retire le formulaire de la page ; l'ouvrir
--    le rend.
--  · Remise à zéro (répétition) : efface les réponses et les
--    tablettes de la salle, PAS les idées.
--
--  CHARGE ATTENDUE À 200 TABLETTES (calcul, à vérifier par le test
--  de charge avant le 18/12 — formation/seance/LISEZMOI.md)
--  · Relecture des tablettes : 200 ÷ 5 s = 40 requêtes par seconde
--    de seance_etat. Une lecture par clé primaire ; quand rien n'a
--    changé, la réponse tient en une vingtaine d'octets. Tablette
--    cachée (Diapason ouvert dans un autre onglet) : une relecture
--    toutes les 15 s, ou aucune (iOS suspend l'onglet).
--  · Projection et conducteur : 2 ÷ 2 s = 1 requête par seconde de
--    seance_lire (index salle, maj_le).
--  · Réponses : un lot par geste, 300 ms après la dernière touche.
--    Pic attendu (météo puis nuage, toute la salle en 30 s, environ
--    3 lots par personne) : 600 ÷ 30 s = 20 requêtes par seconde.
--    Les traces anonymes, si elles partent une fois par minute :
--    200 ÷ 60 s ≈ 3,3 requêtes par seconde.
--  · Total : environ 45 requêtes par seconde en régime, 65 au pic,
--    soit environ 250 000 requêtes pour 90 minutes. L'offre
--    gratuite ne compte pas les requêtes (« Unlimited API
--    requests », supabase.com/pricing, consulté le 14/12/2026) ;
--    la limite est la machine partagée (CPU partagé, 500 Mo de
--    mémoire) : c'est elle que le test de charge mesure.
--  · Connexions : aucune connexion directe par tablette (PostgREST
--    garde son propre réservoir de connexions), aucune connexion
--    temps réel.
--  · Lignes : environ 40 par tablette, soit 8 000 par séance.
--  · Sortie (5 Go par mois sur l'offre gratuite) : relectures
--    ≈ 40 × 0,5 Ko par seconde ≈ 110 Mo pour 90 min (en-têtes HTTP
--    compris, estimation) ; états complets après chaque changement
--    d'étape ou de sous-diapo, ≈ 200 × 150 × 3 Ko ≈ 90 Mo. Total
--    estimé : 200 Mo, à mesurer.
--
--  RGPD
--  · Réponses, tablettes, traces : anonymes (uuid aléatoire, aucun
--    nom, aucune adresse IP gardée par ces tables).
--  · Idées : nom, prénom, équipe, idées. Le formulaire dit à quoi
--    elles servent, qui les lit (Loïc seul) et jusqu'à quand.
--    Lues par le gestionnaire seul (RLS), jamais projetées, jamais
--    dans le dépôt.
--  · CONSERVATION (Loïc, 15/12/2026) : les réponses des collègues se
--    gardent dans la durée, elles nourrissent la suite (rendez-vous,
--    projets, charte). Rien ne s'efface tout seul. Pour les idées
--    NOMINATIVES, le formulaire annonce la règle : gardées tant que
--    Loïc est référent numérique pédagogique, effacées sur simple
--    demande. Les trois gestes qui vont avec :
--      · une personne demande l'effacement de son nom :
--          delete from public.seance_idees where salle = '…' and participant = '…';
--      · une date d'effacement, si Loïc en veut une un jour :
--          update public.seance_idees set conserver_jusqu_au = '…';
--        puis seance_purger(), appelée aussi à chaque ouverture ;
--      · Loïc quitte sa mission : tout effacer.
--  · Salles et réponses anonymes : sans échéance non plus.
--
--  ORDRE DE PUBLICATION
--  1. Ce fichier, par Loïc, collé dans l'éditeur SQL du tableau de
--     bord Supabase (projet ztyv…, celui du site et de Leitner) :
--     pas de `supabase db push`, qui rejouerait les migrations déjà
--     collées. Attendu en fin d'exécution : tables_seance = 4,
--     fonctions_seance = 8, rls_seance = 4. Puis 064.
--  2. Le site (formation/seance/ et assets/seance-supabase.js).
--  Sans ce fichier, ?base=1 affiche « la séance n'est pas encore
--  installée » et la séance continue sur l'ordinateur seul.
--
--  Suppose : 038 (est_gestionnaire), 046 (verrouiller_observateurs).
--  Rejouable. Banc : Postgres local jetable, fichier joué deux fois,
--  puis les essais de droits, de bornes et de conservation
--  (_outils/tests/seance-atelier-base.py), et les vraies pages sur
--  cette logique SQL (formation/seance/LISEZMOI.md, « Brancher en
--  base »).
-- ============================================================


-- ------------------------------------------------------------
--  0. L'heure en millisecondes, telle que les pages l'attendent
-- ------------------------------------------------------------
create or replace function public.seance_ms(t timestamptz)
returns bigint
language sql
immutable
set search_path = ''
as $$
  select (extract(epoch from t) * 1000)::bigint
$$;


-- ------------------------------------------------------------
--  1. Les tables
-- ------------------------------------------------------------
create table if not exists public.seance_salles (
  code             text primary key check (code ~ '^[A-Z0-9-]{1,16}$'),
  etape            text check (etape ~ '^[A-Za-z0-9_-]{1,40}$'),
  etape_le         timestamptz not null default now(),
  etat             jsonb not null default '{}'::jsonb
                     check (jsonb_typeof(etat) = 'object' and pg_column_size(etat) < 65536),
  diffusions       jsonb not null default '[]'::jsonb
                     check (jsonb_typeof(diffusions) = 'array' and pg_column_size(diffusions) < 131072),
  diffusion_n      bigint not null default 0,
  version          bigint not null default 1,
  generation       integer not null default 1,
  ouverte_jusqu_a  timestamptz not null default now() + interval '12 hours',
  conserver_jusqu_au date,             -- vide : gardée sans échéance
  cree_par         uuid,
  cree_le          timestamptz not null default now(),
  maj_le           timestamptz not null default now()
);

comment on table public.seance_salles is
  'Séance de formation (formation/seance/) : une salle, son étape, son état partagé. Pilotée par le gestionnaire (063).';

create table if not exists public.seance_participants (
  salle        text not null references public.seance_salles(code) on delete cascade,
  participant  uuid not null,
  vu_le        timestamptz not null default now(),
  fenetre_le   timestamptz not null default now(),
  fenetre_n    integer not null default 0,
  total_n      integer not null default 0,
  primary key (salle, participant)
);
create index if not exists seance_participants_vus on public.seance_participants (salle, vu_le);

comment on table public.seance_participants is
  'Tablettes d''une salle de séance : uuid aléatoire, dernière visite, débit. Aucun nom (063).';

create table if not exists public.seance_reponses (
  salle        text not null references public.seance_salles(code) on delete cascade,
  participant  uuid not null,
  etape        text not null check (etape ~ '^[A-Za-z0-9_-]{1,40}$' and etape <> 'idees'),
  cle          text not null check (length(cle) between 1 and 60 and cle !~ '[[:cntrl:]]'),
  valeur       jsonb not null check (pg_column_size(valeur) < 6000),
  maj_le       timestamptz not null default now(),
  primary key (salle, participant, etape, cle)
);
create index if not exists seance_reponses_depuis on public.seance_reponses (salle, maj_le);

comment on table public.seance_reponses is
  'Réponses anonymes d''une séance : une par participant, étape et clé, la dernière remplace. Jamais l''étape « idees » (063).';

create table if not exists public.seance_idees (
  salle        text not null,
  participant  uuid not null,
  contenu      jsonb not null default '{}'::jsonb
                 check (jsonb_typeof(contenu) = 'object' and pg_column_size(contenu) < 16000),
  cree_le      timestamptz not null default now(),
  maj_le       timestamptz not null default now(),
  conserver_jusqu_au date,             -- vide : gardée sans échéance (voir « RGPD »)
  primary key (salle, participant)
);

comment on table public.seance_idees is
  'Formulaire d''idées de la séance : NOMINATIF. Lu par le gestionnaire seul ; gardé sans échéance, effacé sur demande (063).';


-- ------------------------------------------------------------
--  2. Les droits : RLS partout, rien d'ouvert en direct sauf la
--     lecture (et l'effacement) par le gestionnaire
-- ------------------------------------------------------------
alter table public.seance_salles       enable row level security;
alter table public.seance_participants enable row level security;
alter table public.seance_reponses     enable row level security;
alter table public.seance_idees        enable row level security;

revoke all on public.seance_salles, public.seance_participants,
              public.seance_reponses, public.seance_idees from anon, authenticated;
grant select on public.seance_salles to authenticated;
grant select, delete on public.seance_reponses, public.seance_idees to authenticated;

drop policy if exists seance_salles_gestionnaire on public.seance_salles;
create policy seance_salles_gestionnaire on public.seance_salles
  for select to authenticated
  using ((select public.est_gestionnaire()));

drop policy if exists seance_reponses_lire on public.seance_reponses;
create policy seance_reponses_lire on public.seance_reponses
  for select to authenticated
  using ((select public.est_gestionnaire()));

drop policy if exists seance_reponses_effacer on public.seance_reponses;
create policy seance_reponses_effacer on public.seance_reponses
  for delete to authenticated
  using ((select public.est_gestionnaire()));

drop policy if exists seance_idees_lire on public.seance_idees;
create policy seance_idees_lire on public.seance_idees
  for select to authenticated
  using ((select public.est_gestionnaire()));

drop policy if exists seance_idees_effacer on public.seance_idees;
create policy seance_idees_effacer on public.seance_idees
  for delete to authenticated
  using ((select public.est_gestionnaire()));
-- seance_participants : aucune règle, personne n'y lit ni n'y écrit
-- en direct ; seules les fonctions ci-dessous la touchent.


-- ------------------------------------------------------------
--  3. L'état d'une salle, tel que les pages le reçoivent
-- ------------------------------------------------------------
create or replace function public.seance_etat_complet(s public.seance_salles)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'v', s.version, 'g', s.generation, 'etape', s.etape,
    'depuis', public.seance_ms(s.etape_le), 'etat', s.etat,
    'diff', s.diffusions, 'dn', s.diffusion_n, 'ouverte', s.ouverte_jusqu_a > now())
$$;


-- ------------------------------------------------------------
--  4. Répondre (tablette, sans compte)
--     p_reponses : [[étape, clé, valeur], …], 20 au plus. Un lot
--     vide enregistre seulement la présence (« bonjour »).
--     p_g : la génération connue de la tablette ; une remise à zéro
--     intervenue entre-temps écarte le lot : { raz: true }. Salle
--     fermée : { fermee: true }. Rien n'est écrit dans ces deux cas.
--     Rend { ok, refus: [[étape, clé, raison]], v, g } (+ raz ou fermee).
-- ------------------------------------------------------------
create or replace function public.seance_repondre(
  p_code text, p_participant uuid, p_reponses jsonb default '[]'::jsonb, p_g integer default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  s       public.seance_salles%rowtype;
  pp      public.seance_participants%rowtype;
  n       integer;
  poids   integer;
  deja    integer;
  item    jsonb;
  e       text;
  c       text;
  v       jsonb;
  nouveau jsonb;
  ok      integer := 0;
  refus   jsonb := '[]'::jsonb;
begin
  if p_participant is null then raise exception 'SEANCE_PARTICIPANT_ABSENT'; end if;
  p_reponses := coalesce(p_reponses, '[]'::jsonb);
  if jsonb_typeof(p_reponses) <> 'array' then raise exception 'SEANCE_FORMAT'; end if;
  n := jsonb_array_length(p_reponses);
  if n > 20 or pg_column_size(p_reponses) > 60000 then raise exception 'SEANCE_LOT_TROP_GROS'; end if;

  select * into s from public.seance_salles where code = upper(coalesce(p_code, ''));
  if not found then raise exception 'SEANCE_INCONNUE'; end if;
  -- Deux refus attendus, rendus comme des réponses (pas des erreurs) : la
  -- tablette les traite sans bruit (vider sa file, attendre).
  if s.ouverte_jusqu_a <= now() then
    return jsonb_build_object('ok', 0, 'fermee', true, 'v', s.version, 'g', s.generation);
  end if;
  if p_g is not null and p_g <> s.generation then
    return jsonb_build_object('ok', 0, 'raz', true, 'v', s.version, 'g', s.generation);
  end if;

  -- La tablette : créée à sa première visite, verrouillée le temps du
  -- lot (deux lots de la même tablette passent l'un après l'autre).
  select * into pp from public.seance_participants
   where salle = s.code and participant = p_participant for update;
  if not found then
    if (select count(*) from public.seance_participants where salle = s.code) >= 600 then
      raise exception 'SEANCE_COMPLETE';
    end if;
    insert into public.seance_participants (salle, participant) values (s.code, p_participant)
      on conflict (salle, participant) do nothing;
    select * into pp from public.seance_participants
     where salle = s.code and participant = p_participant for update;
  end if;

  -- Le débit : 60 réponses par fenêtre de 10 s (un lot vide compte 1).
  -- Un refus annule tout l'appel, compteur compris.
  poids := greatest(n, 1);
  if pp.fenetre_le <= now() - interval '10 seconds' then
    pp.fenetre_le := now();
    pp.fenetre_n := 0;
  end if;
  if pp.fenetre_n + poids > 60 then raise exception 'SEANCE_TROP_VITE'; end if;
  if pp.total_n + n > 3000 then raise exception 'SEANCE_TROP_DE_REPONSES'; end if;
  update public.seance_participants
     set vu_le = now(), fenetre_le = pp.fenetre_le,
         fenetre_n = pp.fenetre_n + poids, total_n = pp.total_n + n
   where salle = s.code and participant = p_participant;

  select count(*) into deja from public.seance_reponses
   where salle = s.code and participant = p_participant;

  for item in select x from jsonb_array_elements(p_reponses) as t(x) loop
    if jsonb_typeof(item) <> 'array' or jsonb_array_length(item) <> 3 then
      refus := refus || jsonb_build_array(jsonb_build_array(null, null, 'FORMAT'));
      continue;
    end if;
    e := item->>0;
    c := item->>1;
    v := item->2;
    if e is null or e !~ '^[A-Za-z0-9_-]{1,40}$' then
      refus := refus || jsonb_build_array(jsonb_build_array(e, c, 'ETAPE'));
      continue;
    end if;
    if c is null or length(c) < 1 or length(c) > 60 or c ~ '[[:cntrl:]]' then
      refus := refus || jsonb_build_array(jsonb_build_array(e, c, 'CLE'));
      continue;
    end if;
    if pg_column_size(v) >= 6000 then
      refus := refus || jsonb_build_array(jsonb_build_array(e, c, 'VALEUR'));
      continue;
    end if;

    if e = 'idees' then
      -- Le formulaire d'idées : sa propre table, lue du seul gestionnaire.
      select coalesce((select i.contenu from public.seance_idees i
                        where i.salle = s.code and i.participant = p_participant), '{}'::jsonb)
             || jsonb_build_object(c, v)
        into nouveau;
      if pg_column_size(nouveau) >= 16000 then
        refus := refus || jsonb_build_array(jsonb_build_array(e, c, 'TROP_LONG'));
        continue;
      end if;
      insert into public.seance_idees (salle, participant, contenu)
      values (s.code, p_participant, nouveau)
      on conflict (salle, participant) do update
        set contenu = excluded.contenu, maj_le = now();
    else
      if not exists (select 1 from public.seance_reponses r
                      where r.salle = s.code and r.participant = p_participant
                        and r.etape = e and r.cle = c) then
        if deja >= 300 then
          refus := refus || jsonb_build_array(jsonb_build_array(e, c, 'PLAFOND'));
          continue;
        end if;
        deja := deja + 1;
      end if;
      insert into public.seance_reponses (salle, participant, etape, cle, valeur)
      values (s.code, p_participant, e, c, v)
      on conflict (salle, participant, etape, cle) do update
        set valeur = excluded.valeur, maj_le = now();
    end if;
    ok := ok + 1;
  end loop;

  return jsonb_build_object('ok', ok, 'refus', refus, 'v', s.version, 'g', s.generation);
end;
$$;

comment on function public.seance_repondre is
  'Tablette sans compte : enregistre un lot de réponses (20 au plus, 60 par 10 s). L''étape « idees » va dans seance_idees (063).';


-- ------------------------------------------------------------
--  5. Relire l'étape (tablette, sans compte) : la requête la plus
--     fréquente de la séance, 40 par seconde à 200 tablettes.
-- ------------------------------------------------------------
create or replace function public.seance_etat(p_code text, p_version bigint default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  s public.seance_salles%rowtype;
begin
  select * into s from public.seance_salles where code = upper(coalesce(p_code, ''));
  if not found then return jsonb_build_object('inconnue', true); end if;
  if p_version is not null and p_version = s.version then
    return jsonb_build_object('v', s.version);
  end if;
  return public.seance_etat_complet(s);
end;
$$;

comment on function public.seance_etat is
  'Tablette sans compte : l''étape et l''état partagé d''une salle ; { v } seul si la version n''a pas changé (063).';


-- ------------------------------------------------------------
--  6. Lire les réponses (projection, conducteur : gestionnaire)
--     p_depuis : rend les réponses et les tablettes vues APRÈS cet
--     instant (la page relit avec quelques secondes de recouvrement :
--     une écriture en cours au moment de la lecture n'est pas
--     perdue). p_version : l'état n'est rendu que s'il a changé.
-- ------------------------------------------------------------
create or replace function public.seance_lire(
  p_code text, p_depuis timestamptz default null, p_version bigint default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  s public.seance_salles%rowtype;
  r jsonb;
begin
  if not (select public.est_gestionnaire()) then
    raise exception 'SEANCE_PAS_GESTIONNAIRE' using errcode = '42501';
  end if;
  select * into s from public.seance_salles where code = upper(coalesce(p_code, ''));
  if not found then raise exception 'SEANCE_INCONNUE'; end if;

  r := case when p_version is not null and p_version = s.version
            then jsonb_build_object('v', s.version)
            else public.seance_etat_complet(s) end;

  return r || jsonb_build_object(
    'maintenant', public.seance_ms(now()),
    'rep', coalesce((
      select jsonb_agg(jsonb_build_array(x.etape, x.cle, x.participant, x.valeur, public.seance_ms(x.maj_le))
                       order by x.maj_le)
        from public.seance_reponses x
       where x.salle = s.code and (p_depuis is null or x.maj_le > p_depuis)), '[]'::jsonb),
    'vus', coalesce((
      select jsonb_agg(jsonb_build_array(y.participant, public.seance_ms(y.vu_le)))
        from public.seance_participants y
       where y.salle = s.code and (p_depuis is null or y.vu_le > p_depuis)), '[]'::jsonb),
    'tablettes', (select count(*) from public.seance_participants y where y.salle = s.code),
    'idees', (select count(*) from public.seance_idees i where i.salle = s.code));
end;
$$;

comment on function public.seance_lire is
  'Gestionnaire : état d''une salle, réponses et tablettes vues depuis un instant, NOMBRE d''idées (jamais leur contenu) (063).';


-- ------------------------------------------------------------
--  7. Purger ce dont la date d'effacement, posée à la main, est passée
-- ------------------------------------------------------------
create or replace function public.seance_purger_interne()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  n_idees integer;
  n_salles integer;
begin
  delete from public.seance_idees where conserver_jusqu_au < current_date;
  get diagnostics n_idees = row_count;
  delete from public.seance_salles where conserver_jusqu_au < current_date;
  get diagnostics n_salles = row_count;
  return jsonb_build_object('idees', n_idees, 'salles', n_salles);
end;
$$;

create or replace function public.seance_purger()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not (select public.est_gestionnaire()) then
    raise exception 'SEANCE_PAS_GESTIONNAIRE' using errcode = '42501';
  end if;
  return public.seance_purger_interne();
end;
$$;

comment on function public.seance_purger is
  'Gestionnaire : efface les idées et les salles dont la date d''effacement, posée à la main, est passée (063).';


-- ------------------------------------------------------------
--  8. Piloter (conducteur, projection : gestionnaire)
--     p_action : 'ouvrir' {etape?} · 'etape' {id} · 'etat' {etape,
--     patch} · 'diffuser' {msg, src} · 'raz' {etape?} · 'fermer'.
--     Rend l'état complet et l'heure du serveur.
-- ------------------------------------------------------------
create or replace function public.seance_piloter(
  p_code text, p_action text, p_donnee jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_code  text := upper(coalesce(p_code, ''));
  s       public.seance_salles%rowtype;
  e       text;
  patch   jsonb;
  msg     jsonb;
  nouvel  jsonb;
begin
  if not (select public.est_gestionnaire()) then
    raise exception 'SEANCE_PAS_GESTIONNAIRE' using errcode = '42501';
  end if;
  p_donnee := coalesce(p_donnee, '{}'::jsonb);
  if jsonb_typeof(p_donnee) <> 'object' then raise exception 'SEANCE_FORMAT'; end if;

  if p_action = 'ouvrir' then
    if v_code !~ '^[A-Z0-9-]{1,16}$' then raise exception 'SEANCE_CODE_INVALIDE'; end if;
    e := p_donnee->>'etape';
    if e is not null and e !~ '^[A-Za-z0-9_-]{1,40}$' then raise exception 'SEANCE_ETAPE_INVALIDE'; end if;
    perform public.seance_purger_interne();
    insert into public.seance_salles as ss (code, etape, cree_par, ouverte_jusqu_a)
    values (v_code, e, (select auth.uid()),
            case when v_code = 'HUB' then 'infinity'::timestamptz else now() + interval '12 hours' end)
    on conflict (code) do update
      set version = ss.version + case when ss.ouverte_jusqu_a <= now() then 1 else 0 end,
          ouverte_jusqu_a = excluded.ouverte_jusqu_a,
          maj_le = now();
  else
    select * into s from public.seance_salles where code = v_code for update;
    if not found then raise exception 'SEANCE_INCONNUE'; end if;

    if p_action = 'etape' then
      e := p_donnee->>'id';
      if e is null or e !~ '^[A-Za-z0-9_-]{1,40}$' then raise exception 'SEANCE_ETAPE_INVALIDE'; end if;
      update public.seance_salles
         set etape = e, etape_le = case when etape is distinct from e then now() else etape_le end,
             version = version + 1, maj_le = now()
       where code = v_code;

    elsif p_action = 'etat' then
      e := p_donnee->>'etape';
      patch := p_donnee->'patch';
      if e is null or e !~ '^[A-Za-z0-9_-]{1,40}$' then raise exception 'SEANCE_ETAPE_INVALIDE'; end if;
      if coalesce(jsonb_typeof(patch), '') <> 'object' then raise exception 'SEANCE_FORMAT'; end if;
      nouvel := s.etat || jsonb_build_object(e, coalesce(s.etat->e, '{}'::jsonb) || patch);
      if pg_column_size(nouvel) >= 65536 then raise exception 'SEANCE_ETAT_TROP_GROS'; end if;
      update public.seance_salles
         set etat = nouvel, version = version + 1, maj_le = now()
       where code = v_code;

    elsif p_action = 'diffuser' then
      msg := p_donnee->'msg';
      if coalesce(jsonb_typeof(msg), '') <> 'object' or pg_column_size(msg) >= 4000 then
        raise exception 'SEANCE_FORMAT';
      end if;
      update public.seance_salles
         set diffusion_n = diffusion_n + 1,
             diffusions = (
               select coalesce(jsonb_agg(d order by (d->>'n')::bigint), '[]'::jsonb)
                 from (select d from jsonb_array_elements(
                         s.diffusions || jsonb_build_array(jsonb_build_object(
                           'n', s.diffusion_n + 1,
                           'src', left(coalesce(p_donnee->>'src', ''), 40),
                           'm', msg))) as t(d)
                       order by (d->>'n')::bigint desc
                       limit 30) as derniers),
             version = version + 1,
             maj_le = now()
       where code = v_code;

    elsif p_action = 'raz' then
      e := p_donnee->>'etape';
      if e is not null and e !~ '^[A-Za-z0-9_-]{1,40}$' then raise exception 'SEANCE_ETAPE_INVALIDE'; end if;
      delete from public.seance_reponses where salle = v_code;
      delete from public.seance_participants where salle = v_code;
      update public.seance_salles
         set etape = e, etape_le = now(), etat = '{}'::jsonb, diffusions = '[]'::jsonb,
             generation = generation + 1, version = version + 1, maj_le = now()
       where code = v_code;

    elsif p_action = 'fermer' then
      update public.seance_salles
         set ouverte_jusqu_a = now(), version = version + 1, maj_le = now()
       where code = v_code;

    else
      raise exception 'SEANCE_ACTION_INCONNUE';
    end if;
  end if;

  select * into s from public.seance_salles where code = v_code;
  return public.seance_etat_complet(s) || jsonb_build_object('maintenant', public.seance_ms(now()));
end;
$$;

comment on function public.seance_piloter is
  'Gestionnaire : ouvrir une salle, changer d''étape, poser l''état, diffuser une commande, remettre à zéro, fermer (063).';


-- ------------------------------------------------------------
--  9. Relire les idées (gestionnaire seul) : le panneau « Idées des
--     collègues » du conducteur (jamais la projection), toutes les
--     10 s, seulement ce qui a changé depuis p_depuis.
-- ------------------------------------------------------------
create or replace function public.seance_idees_lire(
  p_code text default null, p_depuis timestamptz default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (select public.est_gestionnaire()) then
    raise exception 'SEANCE_PAS_GESTIONNAIRE' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'salle', i.salle, 'p', i.participant, 'contenu', i.contenu,
             't', public.seance_ms(i.maj_le), 'cree_le', i.cree_le, 'maj_le', i.maj_le,
             'conserver_jusqu_au', i.conserver_jusqu_au)
           order by i.maj_le)
      from public.seance_idees i
     where (p_code is null or i.salle = upper(p_code))
       and (p_depuis is null or i.maj_le > p_depuis)
       and (i.conserver_jusqu_au is null or i.conserver_jusqu_au >= current_date)), '[]'::jsonb);
end;
$$;

comment on function public.seance_idees_lire is
  'Gestionnaire : les idées notées pendant une séance (nominatif), modifiées depuis p_depuis ; jamais celles qui ont expiré (063).';


-- ------------------------------------------------------------
-- 10. Qui appelle quoi. Supabase accorde par défaut l'exécution de
--     toute fonction nouvelle à anon et authenticated : on retire
--     tout, puis on rend ce qui est voulu.
-- ------------------------------------------------------------
revoke all on function public.seance_ms(timestamptz)                      from public, anon, authenticated;
revoke all on function public.seance_etat_complet(public.seance_salles)   from public, anon, authenticated;
revoke all on function public.seance_purger_interne()                     from public, anon, authenticated;
revoke all on function public.seance_repondre(text, uuid, jsonb, integer) from public, anon, authenticated;
revoke all on function public.seance_etat(text, bigint)                   from public, anon, authenticated;
revoke all on function public.seance_lire(text, timestamptz, bigint)      from public, anon, authenticated;
revoke all on function public.seance_piloter(text, text, jsonb)           from public, anon, authenticated;
revoke all on function public.seance_idees_lire(text, timestamptz)        from public, anon, authenticated;
revoke all on function public.seance_purger()                             from public, anon, authenticated;

grant execute on function public.seance_repondre(text, uuid, jsonb, integer) to anon, authenticated;
grant execute on function public.seance_etat(text, bigint)                   to anon, authenticated;
grant execute on function public.seance_lire(text, timestamptz, bigint)      to authenticated;
grant execute on function public.seance_piloter(text, text, jsonb)           to authenticated;
grant execute on function public.seance_idees_lire(text, timestamptz)        to authenticated;
grant execute on function public.seance_purger()                             to authenticated;


-- ------------------------------------------------------------
-- 11. Les comptes observateurs (046) : lecture seule ici aussi
-- ------------------------------------------------------------
select public.verrouiller_observateurs();


-- ------------------------------------------------------------
-- 12. La salle permanente du hub (formation/ensemble.html)
-- ------------------------------------------------------------
insert into public.seance_salles (code, ouverte_jusqu_a) values ('HUB', 'infinity')
on conflict (code) do nothing;


-- ------------------------------------------------------------
-- 13. Vérifications (attendu : 4, 8, 4)
-- ------------------------------------------------------------
select
  (select count(*) from pg_tables
    where schemaname = 'public'
      and tablename in ('seance_salles', 'seance_participants', 'seance_reponses', 'seance_idees')) as tables_seance,
  (select count(*) from pg_proc
    where pronamespace = 'public'::regnamespace
      and proname in ('seance_repondre', 'seance_etat', 'seance_lire', 'seance_piloter',
                      'seance_idees_lire', 'seance_purger', 'seance_purger_interne',
                      'seance_etat_complet')) as fonctions_seance,
  (select count(*) from pg_class
    where relnamespace = 'public'::regnamespace and relrowsecurity
      and relname in ('seance_salles', 'seance_participants', 'seance_reponses', 'seance_idees')) as rls_seance;
