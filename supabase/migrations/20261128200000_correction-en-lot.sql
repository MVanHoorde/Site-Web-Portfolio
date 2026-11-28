-- ============================================================
--  054 — Correction en lot des copies SNT, et sa trace
--
--  BESOIN (Loïc, 28/11/2026)
--  Le nombre de copies SNT en attente devient ingérable (752 dans ses
--  classes, 368 chez un collègue qui a demandé de l'aide). Une grille
--  commune, `_suivi/grille-correction-snt.md`, a été validée par Loïc ;
--  Claude prépare les décisions et les messages, Loïc autorise chaque lot.
--  1. Loïc, gestionnaire, doit pouvoir corriger les copies d'un collègue
--     qui le lui demande — `valider_copie` / `signaler_copie` les refusent,
--     et c'est voulu (cloisonnement, 016).
--  2. L'enseignant dont les copies ont été corrigées doit pouvoir VOIR ce
--     qui a été fait, et le défaire.
--
--  CE QUE FAIT CE FICHIER
--  · Trois colonnes sur reponses_libres : lot_le (quand), lot_par (qui :
--    le gestionnaire), lot_version (la version corrigée). Une copie compte
--    comme « corrigée en lot » tant que lot_version = version : dès que
--    l'élève réécrit, le déclencheur d'archivage (014) incrémente la
--    version et la marque cesse d'elle-même — aucun déclencheur à toucher.
--  · corriger_en_lot(copie, version, valider, commentaire) : réservée au
--    gestionnaire. N'agit QUE sur une copie encore en attente ET dans la
--    version lue au moment de préparer le lot ; sinon elle ne touche à
--    rien et le dit (« deja_traitee », « version_changee ») au lieu de
--    lever une erreur, pour qu'un lot de plusieurs centaines aille au bout.
--    Le commentaire est obligatoire dans les deux sens : un lot sans
--    message n'aurait rien à montrer à l'élève.
--  · rouvrir_copie : réécrite à l'identique de 016, plus l'effacement de
--    la marque. C'est le bouton « Rouvrir » de la vue « Corrigées pour
--    toi » : l'enseignant reprend la main sur la copie.
--
--  CE QUI NE CHANGE PAS
--  · Aucune règle RLS : les colonnes neuves se lisent comme le reste de
--    la ligne, par l'enseignant de l'élève (et par l'élève lui-même, qui
--    n'y apprend qu'une date). Aucune table créée : pas de
--    verrouiller_observateurs() à rappeler.
--  · valider_copie et signaler_copie : intactes.
--
--  Rejouable. Suppose 010, 014, 016, 018 et 038.
-- ============================================================

alter table public.reponses_libres
  add column if not exists lot_le      timestamptz,
  add column if not exists lot_par     uuid,
  add column if not exists lot_version integer;

comment on column public.reponses_libres.lot_le is
  'Date de la correction en lot (054). Vaut seulement tant que lot_version = version.';
comment on column public.reponses_libres.lot_par is
  'Le gestionnaire qui a passé le lot (auth_id).';
comment on column public.reponses_libres.lot_version is
  'La version corrigée en lot. Si l''élève réécrit, version avance et la marque ne vaut plus.';


-- ------------------------------------------------------------
--  1. corriger_en_lot
-- ------------------------------------------------------------
create or replace function public.corriger_en_lot(
  p_copie       uuid,
  p_version     integer,
  p_valider     boolean,
  p_commentaire text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_statut  text;
  v_version integer;
begin
  if not public.est_gestionnaire() then
    raise exception 'Action réservée au gestionnaire du site.'
      using errcode = '42501';
  end if;

  if nullif(btrim(coalesce(p_commentaire, '')), '') is null then
    raise exception 'Une correction en lot porte toujours un message.'
      using errcode = 'P0001';
  end if;

  select r.statut, r.version into v_statut, v_version
    from public.reponses_libres r
   where r.id = p_copie
   for update;

  if not found then
    return 'introuvable';
  end if;
  if v_statut <> 'en_attente' then
    return 'deja_traitee';
  end if;
  if v_version is distinct from p_version then
    return 'version_changee';
  end if;

  update public.reponses_libres
     set statut           = case when p_valider then 'corrige' else 'signale' end,
         corrige_le       = now(),
         commentaire_prof = btrim(p_commentaire),
         lot_le           = now(),
         lot_par          = (select auth.uid()),
         lot_version      = v_version
   where id = p_copie;

  return 'fait';
end;
$$;

comment on function public.corriger_en_lot(uuid, integer, boolean, text) is
  'Correction en lot par le gestionnaire (054) : valide ou renvoie une copie encore en attente, dans la version lue, avec un message obligatoire, et la marque. Ne lève pas d''erreur sur une copie déjà traitée ou réécrite : le dit.';

revoke all on function public.corriger_en_lot(uuid, integer, boolean, text) from public, anon;
grant execute on function public.corriger_en_lot(uuid, integer, boolean, text) to authenticated;


-- ------------------------------------------------------------
--  2. rouvrir_copie — 016 à l'identique, plus la marque effacée
-- ------------------------------------------------------------
create or replace function public.rouvrir_copie(p_copie uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_lignes int;
begin
  if not public.est_enseignant() then
    raise exception 'Action réservée au professeur.'
      using errcode = '42501';
  end if;

  if not public.ma_copie(p_copie) then
    raise exception 'Cette copie n''est pas celle d''un de tes élèves.'
      using errcode = '42501';
  end if;

  update public.reponses_libres
     set statut           = 'en_attente',
         corrige_le       = null,
         commentaire_prof = null,
         lot_le           = null,
         lot_par          = null,
         lot_version      = null
   where id = p_copie;

  get diagnostics v_lignes = row_count;

  if v_lignes = 0 then
    raise exception 'Copie introuvable : %', p_copie
      using errcode = 'P0002';
  end if;
end;
$$;

comment on function public.rouvrir_copie(uuid) is
  'Annule une correction : la copie retourne dans la file. correction_ia est conservée, le commentaire du professeur et la marque de lot (054) sont effacés. Refuse une copie hors de ses classes.';


-- ------------------------------------------------------------
--  3. Vérification — doit rendre colonnes_lot = 3, fonction_lot = 1
-- ------------------------------------------------------------
select
  (select count(*) from information_schema.columns
    where table_schema = 'public' and table_name = 'reponses_libres'
      and column_name in ('lot_le', 'lot_par', 'lot_version'))        as colonnes_lot,
  (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'corriger_en_lot')    as fonction_lot;
