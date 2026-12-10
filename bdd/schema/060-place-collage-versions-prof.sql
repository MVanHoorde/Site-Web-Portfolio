-- ============================================================
--  060 — Plus de place, copier-coller accordé, versions lues par
--        l'enseignant (10/12/2026)
-- ------------------------------------------------------------
--  BESOIN (Loïc, 10/12/2026, frise de l'IA)
--  · « plus de place pour écrire » : le plafond de la base (2 000
--    caractères par réponse, fichier 003) bloquait la page.
--  · « pour les légendes des images, qu'ils puissent copier-coller,
--    à partir du moment où on voit que leur travail est de qualité ;
--    s'il y a suspicion de récupération de l'extérieur, le
--    copier-coller reste strictement interdit » : une permission
--    élève par élève, posée par l'enseignant seul.
--  · « que je puisse discuter avec eux » de leurs anciennes versions :
--    l'écran de correction lit reponses_versions (jusqu'ici, seul
--    l'élève le pouvait).
--
--  POIDS : 4 000 caractères ≈ 4 Ko par réponse au plus ; une colonne
--  booléenne. Rien qui risque de saturer la base.
--  RGPD : aucune donnée nouvelle. Rejouable, additif.
-- ============================================================

-- 1. Le plafond d'une réponse : 2 000 → 4 000 caractères.
alter table public.reponses_libres drop constraint if exists reponses_libres_texte_check;
alter table public.reponses_libres add constraint reponses_libres_texte_check
  check (char_length(texte) between 1 and 4000);

-- 2. L'enseignant lit les versions archivées de ses élèves.
drop policy if exists versions_lire_prof on public.reponses_versions;
create policy versions_lire_prof on public.reponses_versions
  for select to authenticated
  using (public.ma_copie(reponse_id));

-- 3. Le copier-coller accordé (frise de l'IA : légendes et sources).
--    Écrit par l'enseignant seul (policy frise_ia_prof, fichier 049) ;
--    l'élève n'a aucun droit d'écriture sur cette table.
alter table public.frise_ia_tirages add column if not exists collage_ok boolean not null default false;
comment on column public.frise_ia_tirages.collage_ok is
  'Copier-coller permis dans les légendes et les sources (060). Posé par l''enseignant quand le travail est de qualité ; jamais en cas de soupçon de texte récupéré.';

create or replace function public.frise_ia_collage()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select t.collage_ok from public.frise_ia_tirages t
                    where t.eleve_id = public.eleve_courant()), false)
$$;
revoke all on function public.frise_ia_collage() from public, anon;
grant execute on function public.frise_ia_collage() to authenticated;

-- Vérification : doit rendre vrai, vrai, vrai.
select
  (select pg_get_constraintdef(oid) like '%4000%' from pg_constraint
    where conname = 'reponses_libres_texte_check') as plafond_4000,
  exists (select 1 from pg_policies where tablename = 'reponses_versions' and policyname = 'versions_lire_prof') as versions_prof,
  not has_function_privilege('anon', 'public.frise_ia_collage()', 'execute') as collage_ferme_anon;
