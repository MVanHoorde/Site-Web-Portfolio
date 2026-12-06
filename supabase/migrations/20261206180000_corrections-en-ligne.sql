-- ============================================================
--  056 — Corrections complètes en ligne, ouvertes par un QR code
--
--  BESOIN (Loïc, 06/12/2026)
--  Chaque élève reçoit une fiche papier (note, grille, appréciation) avec un
--  QR code. Le QR ouvre la correction complète de SA copie : ce qu'il a
--  écrit, question par question, ses points, un commentaire et le corrigé.
--  Elle reste en ligne jusqu'au 31 août de l'année scolaire, puis elle est
--  effacée.
--
--  CE QUE FAIT CE FICHIER
--  · Table corrections_en_ligne : un identifiant tiré au hasard (128 bits,
--    impossible à deviner), un contenu CHIFFRÉ (AES-GCM) produit sur le PC
--    de l'enseignant, la date d'effacement, et le lot (l'évaluation, sans
--    nom) pour retirer un devoir entier d'un coup.
--    🔴 La base ne voit jamais rien de lisible : ni nom (il n'est jamais
--    envoyé), ni note, ni texte. La clé de déchiffrement est dans le QR,
--    après le « # » de l'adresse : le navigateur ne l'envoie à personne.
--  · Fermée à tous : ni anon ni authenticated n'y lisent ou n'y écrivent.
--    Le dépôt se fait depuis la machine de Loïc (`supabase db query
--    --linked -f`, rôle postgres), à partir d'un fichier SQL qui ne
--    contient que des blocs chiffrés.
--  · correction_lire(id), appelable sans compte : rend le contenu d'UN
--    identifiant connu, ou rien. Pas d'énumération possible. Elle efface au
--    passage tout ce qui a dépassé sa date (purge sans tâche planifiée ;
--    correction_purger() fait la même chose à la demande, pour le
--    gestionnaire).
--  · Documents du devoir (sujet vierge, corrigé complet) : chiffrés UNE fois
--    par lot, avec leur propre clé, glissée dans le contenu chiffré de
--    chaque élève. Même table, même lot, même date d'effacement.
--  · Plafond : 1 Mo par contenu (une correction pèse environ 8 Ko, un PDF
--    de sujet 300 à 400 Ko une fois chiffré).
--
--  CE QUI NE CHANGE PAS
--  · Aucune table existante, aucune policy existante.
--
--  Rejouable : if not exists, create or replace.
--  Suppose 038 (est_gestionnaire) et 046 (verrouiller_observateurs).
-- ============================================================

create table if not exists public.corrections_en_ligne (
  id         text primary key
             check (id ~ '^[A-Za-z0-9_-]{22}$'),
  contenu    text not null
             check (length(contenu) <= 1048576),
  lot        text not null default ''
             check (length(lot) <= 80),
  expire_le  date not null,
  cree_le    timestamptz not null default now()
);

comment on table public.corrections_en_ligne is
  'Corrections complètes chiffrées (056). Clé dans le QR de la fiche papier, jamais en base. Aucun nom.';

alter table public.corrections_en_ligne enable row level security;
revoke all on public.corrections_en_ligne from public, anon, authenticated;

create index if not exists corrections_en_ligne_expire
  on public.corrections_en_ligne (expire_le);


-- ------------------------------------------------------------
--  1. correction_lire : un identifiant connu → son contenu chiffré
-- ------------------------------------------------------------
create or replace function public.correction_lire(p_id text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_contenu text;
begin
  delete from public.corrections_en_ligne where expire_le < current_date;
  if p_id is null or p_id !~ '^[A-Za-z0-9_-]{22}$' then
    return null;
  end if;
  select contenu into v_contenu
    from public.corrections_en_ligne
   where id = p_id;
  return v_contenu;
end;
$$;


-- ------------------------------------------------------------
--  2. correction_purger : efface ce qui a expiré (gestionnaire seul)
-- ------------------------------------------------------------
create or replace function public.correction_purger()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer;
begin
  if not public.est_gestionnaire() then
    raise exception 'Action réservée au gestionnaire du site.'
      using errcode = '42501';
  end if;
  delete from public.corrections_en_ligne where expire_le < current_date;
  get diagnostics n = row_count;
  return n;
end;
$$;

revoke all on function public.correction_lire(text) from public;
revoke all on function public.correction_purger()   from public, anon;
grant execute on function public.correction_lire(text) to anon, authenticated;
grant execute on function public.correction_purger()   to authenticated;

select public.verrouiller_observateurs();


-- Vérification : les cinq colonnes doivent rendre vrai.
select
  not has_table_privilege('anon', 'public.corrections_en_ligne', 'select')          as ferme_anon,
  not has_table_privilege('authenticated', 'public.corrections_en_ligne', 'select') as ferme_comptes,
  has_function_privilege('anon', 'public.correction_lire(text)', 'execute')         as lecture_ouverte,
  not has_function_privilege('anon', 'public.correction_purger()', 'execute')       as purge_fermee,
  (select relrowsecurity from pg_class where oid = 'public.corrections_en_ligne'::regclass) as rls_active;
