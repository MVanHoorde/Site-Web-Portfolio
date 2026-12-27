-- ============================================================
--  069 — Le bilan de l'élève, affiché une fois à l'ouverture d'une page
--
--  BESOIN (Loïc, 27/12/2026)
--  Rendre à chaque élève sa note de SNT sur 10, avec ce qui la compose
--  et ce qu'il lui reste à faire, dans une fenêtre sur son compte.
--
--  ARBITRAGES
--  · En base et pas dans le HTML : c'est propre à chaque élève, et le
--    dépôt est public. Poids : moins d'1 ko par élève et par bilan.
--  · L'élève ne lit que SES bilans, par une fonction ; il les marque lus
--    par une autre. Il n'écrit rien d'autre.
--  · L'enseignant lit ceux de ses élèves (et voit s'ils sont lus). Le
--    dépôt se fait depuis la machine de Loïc, après sa validation.
--  · « code » nomme la campagne : un bilan par élève et par campagne,
--    un nouveau dépôt remplace l'ancien et se remontre.
--
--  RGPD : une note rattachée à un compte pseudonyme. Ni nom, ni
--  comparaison à la classe. Effacée avec le compte.
--
--  Purement additif. Rejouable.
-- ============================================================
create table if not exists public.bilans_eleves (
  id       uuid primary key default gen_random_uuid(),
  eleve_id uuid not null references public.eleves(id) on delete cascade,
  code     text not null check (code ~ '^[a-z0-9-]{3,40}$'),
  contenu  jsonb not null check (jsonb_typeof(contenu) = 'object' and pg_column_size(contenu) < 4000),
  cree_le  timestamptz not null default now(),
  vu_le    timestamptz,
  unique (eleve_id, code)
);
comment on table public.bilans_eleves is
  'Bilan rendu à un élève (note, détail, à faire), montré une fois. Jamais de nom dans contenu.';

alter table public.bilans_eleves enable row level security;

drop policy if exists bilans_lire_prof on public.bilans_eleves;
create policy bilans_lire_prof on public.bilans_eleves
  for select to authenticated
  using ((select public.est_enseignant()) and public.mon_eleve(eleve_id));

revoke all on table public.bilans_eleves from public, anon, authenticated;
grant select on table public.bilans_eleves to authenticated;

create or replace function public.mes_bilans()
returns table (id uuid, code text, contenu jsonb, cree_le timestamptz)
language sql stable security definer set search_path = ''
as $$
  select b.id, b.code, b.contenu, b.cree_le
  from public.bilans_eleves b
  where b.eleve_id = (select public.eleve_courant()) and b.vu_le is null
  order by b.cree_le
$$;
comment on function public.mes_bilans() is 'Les bilans de l''élève connecté pas encore lus.';

create or replace function public.bilan_vu(p_id uuid)
returns boolean
language plpgsql volatile security definer set search_path = ''
as $$
begin
  update public.bilans_eleves b set vu_le = now()
   where b.id = p_id and b.eleve_id = (select public.eleve_courant()) and b.vu_le is null;
  return found;
end;
$$;
comment on function public.bilan_vu(uuid) is 'L''élève connecté a lu ce bilan. Ne touche que ses lignes.';

revoke all on function public.mes_bilans()     from public, anon;
revoke all on function public.bilan_vu(uuid)   from public, anon;
grant execute on function public.mes_bilans()   to authenticated;
grant execute on function public.bilan_vu(uuid) to authenticated;

-- Vérification : doit rendre vrai, vrai, vrai.
select to_regclass('public.bilans_eleves') is not null as table_ok,
       not has_table_privilege('anon', 'public.bilans_eleves', 'select') as ferme_anon,
       not has_table_privilege('authenticated', 'public.bilans_eleves', 'insert') as pas_d_ecriture;
