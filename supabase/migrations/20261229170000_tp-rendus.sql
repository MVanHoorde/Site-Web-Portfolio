-- ============================================================
--  070 — Les TP rendus en ligne (« Point par point », PC de 2nde)
--
--  BESOIN (Loïc, 29/12/2026)
--  Les TP6 (fusée) et TP7 (canon) se font dans une page, sur plusieurs
--  semaines, et l'un ou l'autre peut être évalué. Il faut donc un envoi
--  daté, qui ne se modifie plus une fois parti, et de quoi le corriger.
--
--  POURQUOI DANS LA BASE, ET CE QUE ÇA PÈSE
--  · Le brouillon reste où vont déjà les autres (progression, clés
--    pc-tp6, pc-tp7) et les images dans le stockage « depots » (025).
--  · Un envoi évalué demande trois choses que progression n'a pas :
--    l'heure du serveur, une version figée, un refus après l'heure.
--  · Poids : 5 à 15 Ko par envoi, 20 envois au plus par élève et par TP.
--    Une classe de 31 élèves : 1 à 2 Mo.
--
--  CE QUE FAIT CE FICHIER
--  §1  tp_rendus       un envoi = une ligne, jamais modifiée ni effacée
--  §2  tp_corrections  les points, la note, le mot du professeur
--  §3  tp_reglages     par classe et par TP : évalué ou non, fermeture,
--                      élèves dont la copie sera notée
--  §4  tp_envoyer()    pour l'élève connecté, inscrit en PC de 2nde
--  §5  tp_ma_copie()   ce que l'élève a envoyé, et la correction rendue
--
--  RGPD
--  nom_chiffre : le nom et le prénom, chiffrés SUR LA TABLETTE avec une
--  clé publique (RSA-OAEP 3072). La clé qui les ouvre est sur le PC de
--  Loïc, jamais en ligne ni dans le dépôt : la base garde un texte
--  qu'elle ne sait pas lire. Reste une donnée personnelle, effacée avec
--  le compte (on delete cascade).
--
--  Purement additif. Rejouable. Suppose 018 (familles), 046.
-- ============================================================


-- ------------------------------------------------------------
--  1. Les envois
-- ------------------------------------------------------------
create table if not exists public.tp_rendus (
  id          uuid primary key default gen_random_uuid(),
  eleve_id    uuid not null references public.eleves(id) on delete cascade,
  tp          text not null check (tp in ('pc-tp6', 'pc-tp7')),
  version     integer not null check (version between 1 and 20),
  contenu     jsonb not null
              check (jsonb_typeof(contenu) = 'object' and octet_length(contenu::text) < 100000),
  nom_chiffre text not null
              check (nom_chiffre ~ '^[A-Za-z0-9+/=]+$' and char_length(nom_chiffre) between 300 and 1400),
  envoye_le   timestamptz not null default now(),
  unique (eleve_id, tp, version)
);
comment on table public.tp_rendus is
  'Envois des TP de PC de 2nde (070). Une ligne par envoi, jamais modifiée. nom_chiffre ne se lit qu''avec la clé gardée sur le PC de Loïc.';

alter table public.tp_rendus enable row level security;

drop policy if exists tp_rendus_lire_prof on public.tp_rendus;
create policy tp_rendus_lire_prof on public.tp_rendus
  for select to authenticated
  using ((select public.est_enseignant()) and public.mon_eleve_pour(eleve_id, tp));

--  Personne n'écrit directement : l'élève passe par tp_envoyer().
revoke all on table public.tp_rendus from public, anon, authenticated;
grant select on table public.tp_rendus to authenticated;


-- ------------------------------------------------------------
--  2. Les corrections
-- ------------------------------------------------------------
create table if not exists public.tp_corrections (
  eleve_id    uuid not null references public.eleves(id) on delete cascade,
  tp          text not null check (tp in ('pc-tp6', 'pc-tp7')),
  version     integer not null,
  points      jsonb not null default '{}'::jsonb
              check (jsonb_typeof(points) = 'object' and octet_length(points::text) < 20000),
  note        numeric(5,2) check (note >= 0),
  sur         numeric(5,2) not null default 10 check (sur > 0),
  commentaire text check (char_length(commentaire) <= 2000),
  corrige_le  timestamptz not null default now(),
  rendu_le    timestamptz,
  primary key (eleve_id, tp)
);
comment on table public.tp_corrections is
  'Correction d''un TP (070) : points par question, note, mot du professeur. rendu_le vide = l''élève ne voit rien.';

alter table public.tp_corrections enable row level security;

drop policy if exists tp_corrections_prof on public.tp_corrections;
create policy tp_corrections_prof on public.tp_corrections
  for all to authenticated
  using      ((select public.est_enseignant()) and public.mon_eleve_pour(eleve_id, tp))
  with check ((select public.est_enseignant()) and public.mon_eleve_pour(eleve_id, tp));

revoke all on table public.tp_corrections from public, anon, authenticated;
grant select, insert, update, delete on table public.tp_corrections to authenticated;


-- ------------------------------------------------------------
--  3. Les réglages d'une classe
-- ------------------------------------------------------------
create table if not exists public.tp_reglages (
  classe_id uuid not null references public.classes(id) on delete cascade,
  tp        text not null check (tp in ('pc-tp6', 'pc-tp7')),
  evalue    boolean not null default false,
  ferme_le  timestamptz,
  a_noter   uuid[] not null default '{}' check (cardinality(a_noter) <= 200),
  primary key (classe_id, tp)
);
--  Tous les élèves envoient ; le professeur choisit ensuite les copies
--  qu'il note (Loïc, 31/12/2026). Choix privé : tp_ma_copie() n'en dit rien.
alter table public.tp_reglages add column if not exists
  a_noter uuid[] not null default '{}' check (cardinality(a_noter) <= 200);
comment on table public.tp_reglages is
  'Par classe et par TP (070) : le TP est-il évalué, quand se ferme-t-il, quelles copies seront notées (a_noter, vide = pas encore choisi ; réservé au professeur). Pas de ligne = non évalué, jamais fermé.';

alter table public.tp_reglages enable row level security;

drop policy if exists tp_reglages_prof on public.tp_reglages;
create policy tp_reglages_prof on public.tp_reglages
  for all to authenticated
  using      (classe_id in (select public.mes_classes()))
  with check (classe_id in (select public.mes_classes()));

revoke all on table public.tp_reglages from public, anon, authenticated;
grant select, insert, update, delete on table public.tp_reglages to authenticated;


-- ------------------------------------------------------------
--  4. Envoyer
--
--  Erreurs, lues par la page : PAS_INSCRIT, PAS_DE_CLASSE_PC,
--  TP_FERME, TP_CORRIGE, TP_TROP_D_ENVOIS, NOM_MANQUANT.
-- ------------------------------------------------------------
create or replace function public.tp_envoyer(p_tp text, p_contenu jsonb, p_nom text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_eleve   uuid := (select public.eleve_courant());
  v_version integer;
  v_le      timestamptz;
begin
  if v_eleve is null then
    raise exception 'PAS_INSCRIT' using errcode = 'P0001',
      hint = 'Connecte-toi avec ton compte pour envoyer ton TP.';
  end if;
  if not exists (
    select 1 from public.eleves_classes ec
      join public.classes c on c.id = ec.classe_id
     where ec.eleve_id = v_eleve and public.famille_d_espace(c.espace) = 'pc') then
    raise exception 'PAS_DE_CLASSE_PC' using errcode = 'P0001',
      hint = 'Ton compte n''est pas encore dans une classe de physique-chimie.';
  end if;
  --  (une expression régulière de PostgreSQL ne compte pas au-delà de 255)
  if coalesce(p_nom, '') !~ '^[A-Za-z0-9+/=]+$' or char_length(p_nom) not between 300 and 1400 then
    raise exception 'NOM_MANQUANT' using errcode = 'P0001',
      hint = 'Écris ton nom et ton prénom avant d''envoyer.';
  end if;

  --  Fermé si TOUTES ses classes de PC qui ont un réglage sont fermées :
  --  un élève suivi aussi en AP n'est pas bloqué par l'autre groupe.
  if exists (
       select 1 from public.eleves_classes ec
         join public.tp_reglages r on r.classe_id = ec.classe_id and r.tp = p_tp
        where ec.eleve_id = v_eleve and r.ferme_le is not null and now() >= r.ferme_le)
     and not exists (
       select 1 from public.eleves_classes ec
         join public.tp_reglages r on r.classe_id = ec.classe_id and r.tp = p_tp
        where ec.eleve_id = v_eleve and (r.ferme_le is null or now() < r.ferme_le)) then
    raise exception 'TP_FERME' using errcode = 'P0001',
      hint = 'Les envois sont fermés : c''est une consigne de ton professeur, pas une panne.';
  end if;

  if exists (select 1 from public.tp_corrections k
              where k.eleve_id = v_eleve and k.tp = p_tp and k.rendu_le is not null) then
    raise exception 'TP_CORRIGE' using errcode = 'P0001',
      hint = 'Ton TP est déjà corrigé : il ne se renvoie plus.';
  end if;

  --  deux envois simultanés du même élève passent l'un après l'autre
  perform pg_advisory_xact_lock(hashtextextended(v_eleve::text || p_tp, 0));
  select coalesce(max(r.version), 0) + 1 into v_version
    from public.tp_rendus r where r.eleve_id = v_eleve and r.tp = p_tp;
  if v_version > 20 then
    raise exception 'TP_TROP_D_ENVOIS' using errcode = 'P0001',
      hint = 'Tu as déjà envoyé ce TP 20 fois : parles-en à ton professeur.';
  end if;

  insert into public.tp_rendus (eleve_id, tp, version, contenu, nom_chiffre)
  values (v_eleve, p_tp, v_version, p_contenu, p_nom)
  returning envoye_le into v_le;

  return jsonb_build_object('version', v_version, 'envoye_le', v_le);
end;
$$;
comment on function public.tp_envoyer(text, jsonb, text) is
  'L''élève connecté envoie un TP de PC (070) : une version de plus, datée par le serveur.';


-- ------------------------------------------------------------
--  5. Ma copie
-- ------------------------------------------------------------
create or replace function public.tp_ma_copie(p_tp text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'maintenant', now(),
    'evalue', coalesce((select bool_or(r.evalue) from public.eleves_classes ec
                          join public.tp_reglages r on r.classe_id = ec.classe_id and r.tp = p_tp
                         where ec.eleve_id = (select public.eleve_courant())), false),
    'ferme_le', (select case when bool_or(r.ferme_le is null) then null else max(r.ferme_le) end
                   from public.eleves_classes ec
                   join public.tp_reglages r on r.classe_id = ec.classe_id and r.tp = p_tp
                  where ec.eleve_id = (select public.eleve_courant())),
    'envoi', (select jsonb_build_object('version', r.version, 'envoye_le', r.envoye_le)
                from public.tp_rendus r
               where r.eleve_id = (select public.eleve_courant()) and r.tp = p_tp
               order by r.version desc limit 1),
    'correction', (select jsonb_build_object('points', k.points, 'note', k.note, 'sur', k.sur,
                                             'commentaire', k.commentaire, 'rendu_le', k.rendu_le)
                     from public.tp_corrections k
                    where k.eleve_id = (select public.eleve_courant()) and k.tp = p_tp
                      and k.rendu_le is not null))
$$;
comment on function public.tp_ma_copie(text) is
  'Pour l''élève connecté (070) : TP évalué ou non, heure de fermeture, dernier envoi, correction si elle est rendue.';

revoke all on function public.tp_envoyer(text, jsonb, text) from public, anon;
revoke all on function public.tp_ma_copie(text)             from public, anon;
grant execute on function public.tp_envoyer(text, jsonb, text) to authenticated;
grant execute on function public.tp_ma_copie(text)             to authenticated;

-- Le verrou des observateurs sur les tables neuves (046).
select public.verrouiller_observateurs();

-- Vérification : tout doit être vrai.
select to_regclass('public.tp_rendus') is not null                                     as rendus,
       to_regclass('public.tp_corrections') is not null                                as corrections,
       to_regclass('public.tp_reglages') is not null                                   as reglages,
       not has_table_privilege('authenticated', 'public.tp_rendus', 'insert')          as envoi_par_fonction,
       not has_table_privilege('anon', 'public.tp_rendus', 'select')                   as ferme_anon,
       not has_function_privilege('anon', 'public.tp_envoyer(text,jsonb,text)', 'execute') as anon_n_envoie_pas;
