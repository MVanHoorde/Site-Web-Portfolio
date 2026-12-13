-- ============================================================
--  061 — La frise de l'IA chez un collègue : ses classes et
--        SES dates (13/12/2026)
-- ------------------------------------------------------------
--  BESOIN (Loïc, 13/12/2026)
--  Un collègue d'enseignement scientifique de terminale, M. Pintaud,
--  fait la frise de l'IA avec ses deux classes (Terminale 2 et
--  Terminale 5), à partir du 17/12. La page élève et le tableau de
--  bord étaient écrits pour les classes de Loïc (T3, T6) : dates en
--  dur. Loïc veut que le collègue fixe lui-même ses dates ; tant
--  qu'il ne l'a pas fait, ses élèves voient « ? ».
--  Il peut aussi demander à Loïc une correction automatique de ses
--  fiches à une date donnée : il ne la lance pas, il la demande.
--
--  CE QUE FAIT CE FICHIER
--  §1  Les deux classes, EST202 et EST505 (modèle EST303/EST606).
--  §2  frise_ia_dates : une date (et un détail court) par
--      classe et par étape. Lue et écrite par les enseignants de la
--      classe, lue par le gestionnaire.
--  §3  frise_ia_dates_classe(code) : ce que la page élève affiche.
--      Sans code : la classe de terminale ES de l'élève connecté.
--      Rend aussi « gestionnaire » (vrai pour les classes de Loïc) :
--      la page garde alors son texte d'origine, avec ses dates.
--      Les dates de correction automatique n'y figurent pas.
--  §4  frise_ia_demandes_correction() : pour le gestionnaire seul,
--      les dates de correction demandées par les collègues.
--  §5  Le rattachement du collègue — EN COMMENTAIRE, comme au 020.
--
--  POURQUOI DANS LA BASE
--  Les dates sont celles d'une classe, fixées par son enseignant,
--  et lues par ses élèves sur leur tablette : il faut un endroit
--  partagé. Poids : au plus 8 lignes par classe.
--
--  RGPD : des dates et des détails d'organisation (« groupe A »),
--  aucune donnée d'élève. La fonction du §3 est ouverte à anon :
--  elle ne rend qu'un code de classe et des dates (aperçu de la page
--  depuis le tableau de bord, sans session élève).
--
--  Purement additif. Rejouable. Suppose 016, 018, 038, 046, 049.
-- ============================================================


-- ------------------------------------------------------------
--  1. Les deux classes de M. Pintaud
--
--  Code sur le modèle d'EST303 (Terminale 3) : EST + le numéro de
--  la classe, 0, le numéro. Un élève de Terminale 2 tape EST202.
-- ------------------------------------------------------------
insert into public.classes (code, libelle, annee_scolaire, espace, actif, avance_max) values
  ('EST202', 'Terminale 2 — enseignement scientifique', '2026-2027', 'est', true, 40),
  ('EST505', 'Terminale 5 — enseignement scientifique', '2026-2027', 'est', true, 40)
on conflict (code) do nothing;


-- ------------------------------------------------------------
--  2. Les dates de chaque classe
--
--  Les étapes (libellés dans assets/js/frise-ia-grilles.js,
--  ETAPES_CLASSE) :
--    debut ........ ton sujet, début des recherches
--    envoi ........ fiche envoyée, au plus tard
--    equipes ...... équipes publiées (ouvre la séance 3 de la page)
--    oral ......... présentations orales par équipe
--    prep_debat ... préparation des débats (en travaux)
--    debat ........ le débat (en travaux)
--    correction_1, correction_2 : correction automatique souhaitée
--      (jamais montrée aux élèves ; lue par le gestionnaire)
-- ------------------------------------------------------------
create table if not exists public.frise_ia_dates (
  classe_id   uuid not null references public.classes(id) on delete cascade,
  cle         text not null
              check (cle in ('debut','envoi','equipes','oral','prep_debat','debat','correction_1','correction_2')),
  le          date,
  detail   text check (detail is null or char_length(detail) <= 140),
  modifie_le  timestamptz not null default now(),
  modifie_par uuid,
  primary key (classe_id, cle)
);

comment on table public.frise_ia_dates is
  'Frise de l''IA (061) : les dates d''une classe, fixées par son enseignant. Vide = la page élève affiche « ? ».';

alter table public.frise_ia_dates enable row level security;

drop policy if exists frise_ia_dates_lire on public.frise_ia_dates;
create policy frise_ia_dates_lire on public.frise_ia_dates
  for select to authenticated
  using (classe_id in (select public.mes_classes()) or (select public.est_gestionnaire()));

drop policy if exists frise_ia_dates_ecrire on public.frise_ia_dates;
create policy frise_ia_dates_ecrire on public.frise_ia_dates
  for all to authenticated
  using      (classe_id in (select public.mes_classes()))
  with check (classe_id in (select public.mes_classes()));

revoke all on public.frise_ia_dates from public, anon;
grant select, insert, update, delete on public.frise_ia_dates to authenticated;

--  Qui a modifié, et quand : posé par la base, pas par l'écran.
create or replace function public.frise_ia_dates_horodater()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.modifie_le  := now();
  new.modifie_par := (select auth.uid());
  return new;
end;
$$;

drop trigger if exists frise_ia_dates_horodater on public.frise_ia_dates;
create trigger frise_ia_dates_horodater
  before insert or update on public.frise_ia_dates
  for each row execute function public.frise_ia_dates_horodater();


-- ------------------------------------------------------------
--  3. Ce que lit la page élève
-- ------------------------------------------------------------
create or replace function public.frise_ia_dates_classe(p_code text default null)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'code', c.code,
    'gestionnaire', exists (
      select 1 from public.enseignants_classes ec
      join public.gestionnaires g on g.auth_id = ec.auth_id
      where ec.classe_id = c.id),
    'dates', coalesce((
      select jsonb_object_agg(d.cle, jsonb_build_object('le', d.le, 'detail', d.detail))
      from public.frise_ia_dates d
      where d.classe_id = c.id and d.cle not like 'correction%'), '{}'::jsonb))
  from public.classes c
  where c.espace = 'est'
    and c.id = case
      when nullif(btrim(coalesce(p_code, '')), '') is null then public.frise_ia_ma_classe()
      else (select x.id from public.classes x where x.code = upper(btrim(p_code)))
    end
$$;

comment on function public.frise_ia_dates_classe(text) is
  'Frise de l''IA (061) : code, « classe du gestionnaire » et dates d''une classe de terminale ES. Sans code : celle de l''élève connecté. Sans les dates de correction.';

revoke all on function public.frise_ia_dates_classe(text) from public;
grant execute on function public.frise_ia_dates_classe(text) to anon, authenticated;


-- ------------------------------------------------------------
--  4. Les corrections demandées, pour le gestionnaire
-- ------------------------------------------------------------
create or replace function public.frise_ia_demandes_correction()
returns table (code text, enseignants text, cle text, le date, detail text, modifie_le timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.est_gestionnaire() then
    raise exception 'Action réservée au gestionnaire du site.' using errcode = '42501';
  end if;
  return query
    select c.code,
           (select string_agg(e.libelle, ', ' order by e.libelle)
              from public.enseignants_classes ec
              join public.enseignants e on e.auth_id = ec.auth_id
             where ec.classe_id = c.id
               and not exists (select 1 from public.observateurs o where o.auth_id = ec.auth_id)),
           d.cle, d.le, d.detail, d.modifie_le
      from public.frise_ia_dates d
      join public.classes c on c.id = d.classe_id
     where d.cle like 'correction%' and d.le is not null
     order by d.le, c.code;
end;
$$;

revoke all on function public.frise_ia_demandes_correction() from public, anon;
grant execute on function public.frise_ia_demandes_correction() to authenticated;


-- ------------------------------------------------------------
--  5. Le rattachement de M. Pintaud — EN COMMENTAIRE
--
--  a) Supabase → Authentication → Users → Add user → Create new
--     user : son adresse de l'établissement, un mot de passe
--     provisoire (politique du projet : 14 caractères, minuscule,
--     majuscule, chiffre), « Auto confirm user » coché.
--  b) Décommenter la ligne, remplacer l'adresse (🔴 dépôt public :
--     elle ne s'écrit jamais ici), l'exécuter seule.
--     Réponse attendue : « PINTAUD : 2 rattachement(s) ajouté(s),
--     2 demandé(s). »
-- ------------------------------------------------------------
-- select public.rattacher_enseignant(
--   'ADRESSE@enseignant.isaac-etoile.fr', 'PINTAUD',
--   array['EST202','EST505']);


-- Le verrou des observateurs sur la table neuve (046).
select public.verrouiller_observateurs();


-- ------------------------------------------------------------
--  Vérifications : une ligne, tout doit être vrai.
-- ------------------------------------------------------------
select
  (select count(*) from public.classes where code in ('EST202','EST505') and espace = 'est') = 2 as deux_classes,
  to_regclass('public.frise_ia_dates') is not null                                            as table_dates,
  has_function_privilege('anon', 'public.frise_ia_dates_classe(text)', 'execute')              as apercu_ouvert,
  not has_function_privilege('anon', 'public.frise_ia_demandes_correction()', 'execute')       as demandes_fermees,
  exists (select 1 from pg_trigger where tgrelid = 'public.frise_ia_dates'::regclass
          and tgname = 'zz_lecture_seule_observateur')                                        as verrou_observateurs;
