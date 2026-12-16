-- ============================================================
--  068 — La frise de l'IA se ferme à une heure fixée (16/12/2026)
-- ------------------------------------------------------------
--  BESOIN (Loïc, 16/12/2026)
--  Plus aucune modification des fiches le jour de l'oral :
--    Terminale 3 (EST303) : jeudi 17/12/2026 à 11 h 00
--    Terminale 6 (EST606) : jeudi 17/12/2026 à 15 h 25
--  Les élèves doivent savoir que c'est une consigne, pas une panne.
--
--  CE QUE FAIT CE FICHIER
--  §1  frise_ia_fermetures : une heure de fermeture par classe.
--      Pas de ligne = jamais fermé (classes des collègues).
--  §2  frise_ia_est_fermee() et frise_ia_fermeture() : pour l'élève
--      connecté. La seconde est lue par la page, qui l'annonce.
--  §3  Un déclencheur refuse l'envoi ou la modification d'une
--      réponse FRIA-… par un ÉLÈVE d'une classe fermée. Les retours
--      et corrections de l'enseignant passent toujours.
--  §4  Même refus pour les images de la fiche (dossier est-t3-c5).
--
--  POURQUOI DANS LA BASE
--  L'heure est celle du serveur : rien à lancer à 11 h, et une page
--  laissée ouverte ou une tablette mal réglée ne passe pas.
--  Poids : une ligne par classe.
--
--  ROUVRIR (ou décaler) :
--    update public.frise_ia_fermetures set ferme_le = '2026-12-18 08:00 Europe/Paris'
--     where classe_id = (select id from public.classes where code = 'EST303');
--
--  Purement additif. Rejouable. Suppose 005, 025, 038, 046, 049.
-- ============================================================

-- 1. Les heures de fermeture
create table if not exists public.frise_ia_fermetures (
  classe_id uuid primary key references public.classes(id) on delete cascade,
  ferme_le  timestamptz not null
);

comment on table public.frise_ia_fermetures is
  'Frise de l''IA (068) : heure après laquelle les élèves d''une classe ne modifient plus leur fiche. Pas de ligne = jamais fermé.';

alter table public.frise_ia_fermetures enable row level security;

drop policy if exists frise_ia_fermetures_prof on public.frise_ia_fermetures;
create policy frise_ia_fermetures_prof on public.frise_ia_fermetures
  for all to authenticated
  using      (classe_id in (select public.mes_classes()))
  with check (classe_id in (select public.mes_classes()));

revoke all on public.frise_ia_fermetures from public, anon;
grant select, insert, update, delete on public.frise_ia_fermetures to authenticated;

insert into public.frise_ia_fermetures (classe_id, ferme_le)
select c.id, v.ferme_le
  from (values ('EST303', timestamptz '2026-12-17 11:00 Europe/Paris'),
               ('EST606', timestamptz '2026-12-17 15:25 Europe/Paris')) as v(code, ferme_le)
  join public.classes c on c.code = v.code
on conflict (classe_id) do nothing;

-- 2. Pour l'élève connecté
create or replace function public.frise_ia_est_fermee()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.frise_ia_fermetures f
     where f.classe_id = public.frise_ia_ma_classe()
       and now() >= f.ferme_le)
$$;

create or replace function public.frise_ia_fermeture()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('ferme_le', f.ferme_le, 'fermee', now() >= f.ferme_le, 'maintenant', now())
    from public.frise_ia_fermetures f
   where f.classe_id = public.frise_ia_ma_classe()
$$;

comment on function public.frise_ia_fermeture() is
  'Frise de l''IA (068) : heure de fermeture de la classe de l''élève connecté, ou null.';

revoke all on function public.frise_ia_est_fermee() from public, anon;
revoke all on function public.frise_ia_fermeture()  from public, anon;
grant execute on function public.frise_ia_est_fermee() to authenticated;
grant execute on function public.frise_ia_fermeture()  to authenticated;

-- 3. Les réponses écrites
create or replace function public.frise_ia_refuser_si_ferme()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.code_activite not like 'FRIA-%' then return new; end if;
  --  un retour de l'enseignant ne change pas le texte : il passe
  if tg_op = 'UPDATE' and new.texte is not distinct from old.texte then return new; end if;
  --  seul l'élève qui écrit sa propre fiche est concerné
  if new.eleve_id is distinct from public.eleve_courant() then return new; end if;
  if public.frise_ia_est_fermee() then
    raise exception 'FRISE_FERMEE'
      using errcode = 'P0001',
            hint = 'Les fiches sont fermées : c''est une consigne de ton professeur, pas une panne. Ta dernière version enregistrée est conservée.';
  end if;
  return new;
end;
$$;

revoke all on function public.frise_ia_refuser_si_ferme() from public, anon, authenticated;

drop trigger if exists frise_ia_fermeture on public.reponses_libres;
create trigger frise_ia_fermeture
  before insert or update on public.reponses_libres
  for each row execute function public.frise_ia_refuser_si_ferme();

-- 4. Les images : politiques RESTRICTIVES, qui s'ajoutent à celles du 025
drop policy if exists frise_ia_ferme_depot on storage.objects;
create policy frise_ia_ferme_depot on storage.objects
  as restrictive for insert to authenticated
  with check (not (bucket_id = 'depots' and split_part(name, '/', 2) = 'est-t3-c5'
                   and (select public.frise_ia_est_fermee())));

drop policy if exists frise_ia_ferme_remplacement on storage.objects;
create policy frise_ia_ferme_remplacement on storage.objects
  as restrictive for update to authenticated
  using (not (bucket_id = 'depots' and split_part(name, '/', 2) = 'est-t3-c5'
              and (select public.frise_ia_est_fermee())));

drop policy if exists frise_ia_ferme_suppression on storage.objects;
create policy frise_ia_ferme_suppression on storage.objects
  as restrictive for delete to authenticated
  using (not (bucket_id = 'depots' and split_part(name, '/', 2) = 'est-t3-c5'
              and (select public.frise_ia_est_fermee())));

-- Le verrou des observateurs sur la table neuve (046).
select public.verrouiller_observateurs();

-- Vérifications : une ligne, tout doit être vrai.
select
  (select count(*) from public.frise_ia_fermetures f join public.classes c on c.id = f.classe_id
    where c.code in ('EST303','EST606')) = 2                                                  as deux_heures,
  exists (select 1 from pg_trigger where tgname = 'frise_ia_fermeture')                       as declencheur,
  (select count(*) from pg_policies where tablename = 'objects' and policyname like 'frise_ia_ferme%') = 3 as images,
  not has_function_privilege('anon', 'public.frise_ia_fermeture()', 'execute')                as ferme_anon;
