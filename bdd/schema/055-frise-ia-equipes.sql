-- ============================================================
--  055 — La frise de l'IA : l'élève voit son équipe (30/11/2026)
-- ------------------------------------------------------------
--  BESOIN (Loïc, 30/11/2026)
--  Pas de séance le 3/12 ; classe entière les 10/12 et 17/12. Le
--  10/12 au matin, les équipes de présentation (une par thématique,
--  assets/js/frise-ia-thematiques.js) doivent être désignées : les
--  élèves travaillent par équipe ce jour-là et présentent le 17/12.
--
--  POURQUOI DANS LA BASE
--  Une page élève ne voit que son propre tirage (049). Pour montrer
--  à l'élève son équipe, elle a besoin des sujets gardés par sa
--  classe. Cette fonction les rend, SANS identifiant ni pseudo :
--  la page range les sujets par thématique et garde ceux de la
--  thématique de l'élève (« ton équipe : Pascaline, Jacquard… »).
--  Les noms, eux, ne sont projetés que par l'enseignant (outil du
--  jour J, écran « Équipes »).
--
--  RGPD : des identifiants de sujets et un code de classe. Aucune
--  donnée personnelle ne sort. Lecture seule, rejouable, additif.
-- ============================================================

create or replace function public.frise_ia_sujets_de_ma_classe()
returns table (code_classe text, sujet text, moi boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select c.code, t.sujet, t.eleve_id = public.eleve_courant()
  from public.frise_ia_tirages t
  join public.classes c on c.id = t.classe_id
  where t.classe_id = public.frise_ia_ma_classe()
    and t.sujet is not null
  order by t.sujet
$$;

revoke all on function public.frise_ia_sujets_de_ma_classe() from public, anon;
grant execute on function public.frise_ia_sujets_de_ma_classe() to authenticated;


-- Vérification : doit rendre vrai.
select
  not has_function_privilege('anon', 'public.frise_ia_sujets_de_ma_classe()', 'execute') as ferme_anon;
