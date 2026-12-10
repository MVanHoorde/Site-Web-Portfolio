-- ============================================================
--  059 — Aucun retour du professeur ne se perd (10/12/2026)
-- ------------------------------------------------------------
--  BESOIN (Loïc, 10/12/2026)
--  « Il faut absolument pas qu'ils perdent des versions de leur
--  travail, après correction. Et surtout qu'ils y aient accès. »
--  Constat sur la frise de l'IA : la troisième vague de retours dit
--  « Pas encore repris. » à des élèves qui ne voient plus le conseil
--  précédent.
--
--  DEUX TROUS
--  1. signaler_copie / valider_copie ÉCRASENT commentaire_prof quand
--     l'élève n'a pas réécrit entre deux passes : l'ancien retour
--     n'était archivé nulle part (le déclencheur de 005/014 n'archive
--     qu'au changement de TEXTE).
--  2. Quand l'élève réécrit, l'ancien texte et son retour partent dans
--     reponses_versions (005), lisible par l'élève, mais aucune page ne
--     les montrait.
--
--  CE FICHIER
--  · reponses_retours : chaque retour posé, daté, rattaché au numéro
--    de version de la réponse qu'il commente. Écrit par un déclencheur
--    APRÈS mise à jour : il ne touche ni au texte ni au statut, et ne
--    peut rien empêcher d'autre que l'écriture elle-même.
--  · reprise : les retours encore présents (réponses et versions).
--    Ceux qui avaient déjà été écrasés se reprennent hors dépôt, depuis
--    les relevés de la correction en lot (données d'élèves).
--  · le moteur (sequence-snt.js) affiche sous chaque réponse
--    « Tes versions et les retours reçus ».
--
--  POIDS : un retour = quelques centaines d'octets ; 3 500 retours
--  aujourd'hui, moins de 2 Mo. Pas de copie du texte de l'élève : il
--  vit déjà dans reponses_libres / reponses_versions.
--
--  RGPD : rien de nouveau qui sorte ; l'élève ne lit que ses lignes,
--  l'enseignant celles de ses élèves (ma_copie). Rejouable, additif.
-- ============================================================

create table if not exists public.reponses_retours (
  id            uuid primary key default gen_random_uuid(),
  reponse_id    uuid not null references public.reponses_libres(id) on delete cascade,
  eleve_id      uuid not null references public.eleves(id) on delete cascade,
  code_activite text not null,
  version       int  not null,          -- la version de la réponse commentée
  commentaire   text not null,
  statut        text,                   -- signale (à reprendre) ou corrige
  donne_le      timestamptz not null default now()
);
create index if not exists reponses_retours_eleve on public.reponses_retours (eleve_id, code_activite);
create index if not exists reponses_retours_reponse on public.reponses_retours (reponse_id);

comment on table public.reponses_retours is
  'Historique des retours du professeur (059) : un retour écrasé ou archivé reste lisible par l''élève. Écrit par le déclencheur reponses_historique_retours.';

alter table public.reponses_retours enable row level security;

drop policy if exists retours_lire_eleve on public.reponses_retours;
create policy retours_lire_eleve on public.reponses_retours
  for select to authenticated
  using (eleve_id = (select public.eleve_courant()));

drop policy if exists retours_lire_prof on public.reponses_retours;
create policy retours_lire_prof on public.reponses_retours
  for select to authenticated
  using (public.ma_copie(reponse_id));

revoke all on public.reponses_retours from public, anon, authenticated;
grant select on public.reponses_retours to authenticated;

--  Le déclencheur : un retour non vide, nouveau ou reposé (corrige_le
--  change à chaque passe, même quand le texte du retour est identique).
--  Quand l'élève réécrit, 014 remet commentaire_prof à null : rien à noter.
create or replace function public.historiser_retour()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if nullif(btrim(coalesce(new.commentaire_prof, '')), '') is not null
     and (tg_op = 'INSERT'
          or new.commentaire_prof is distinct from old.commentaire_prof
          or new.corrige_le is distinct from old.corrige_le) then
    insert into public.reponses_retours (reponse_id, eleve_id, code_activite, version, commentaire, statut, donne_le)
    values (new.id, new.eleve_id, new.code_activite, new.version, new.commentaire_prof, new.statut,
            coalesce(new.corrige_le, now()));
  end if;
  return null;
end;
$$;

drop trigger if exists reponses_historique_retours on public.reponses_libres;
create trigger reponses_historique_retours
  after insert or update on public.reponses_libres
  for each row execute function public.historiser_retour();

--  Reprise de l'existant (une seule fois : seulement si la table est vide).
--  Retours archivés avec une version : la date exacte est perdue, on garde
--  celle de l'archivage (le retour est antérieur).
insert into public.reponses_retours (reponse_id, eleve_id, code_activite, version, commentaire, statut, donne_le)
select v.reponse_id, v.eleve_id, v.code_activite, v.version, v.commentaire_prof, v.statut, v.archive_le
from public.reponses_versions v
where nullif(btrim(coalesce(v.commentaire_prof, '')), '') is not null
  and not exists (select 1 from public.reponses_retours);

insert into public.reponses_retours (reponse_id, eleve_id, code_activite, version, commentaire, statut, donne_le)
select r.id, r.eleve_id, r.code_activite, r.version, r.commentaire_prof, r.statut, coalesce(r.corrige_le, r.envoye_le, now())
from public.reponses_libres r
where nullif(btrim(coalesce(r.commentaire_prof, '')), '') is not null
  and not exists (select 1 from public.reponses_retours x where x.reponse_id = r.id
                  and x.version = r.version and x.commentaire = r.commentaire_prof);

-- Vérification : doit rendre vrai, vrai.
select
  to_regclass('public.reponses_retours') is not null as table_ok,
  not has_table_privilege('anon', 'public.reponses_retours', 'select') as ferme_anon;
