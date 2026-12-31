-- ============================================================
--  072 — Le TP noté d'enseignement scientifique de 1re, rendu en séance
--
--  BESOIN (Loïc, 31/12/2026)
--  « Trois façons de produire un son » se fait en une séance, par
--  demi-groupes, et se rend à la fin de la séance. Pas de TP rendu en
--  retard : qui n'a pas rendu passe une évaluation de remplacement.
--  Le professeur note cinq critères pendant la séance, iPad en main,
--  puis corrige les comptes rendus. 5 points de séance, 15 de compte
--  rendu : une note sur 20.
--
--  POURQUOI DANS LA BASE, ET CE QUE ÇA PÈSE
--  · Le brouillon reste où vont déjà les autres (progression, clé
--    es1-tp-son ; reponses_libres pour le texte) et les images dans le
--    stockage « depots » (025).
--  · Il manque ce que ces tables n'ont pas : l'heure du serveur, une
--    version figée, un refus en dehors du jour de TP, et une place pour
--    les points AVANT tout rendu.
--  · Poids : 5 à 20 Ko par envoi, moins de 1 Ko de notes par élève.
--    Une classe de 34 élèves : moins de 2 Mo.
--
--  CE QUE FAIT CE FICHIER
--  §1  tps_seances    les jours de TP d'une classe, et leur fermeture
--  §2  tps_rendus     un envoi = une ligne, jamais modifiée
--  §3  tps_notes      points de séance, points des questions, mot
--  §4  tps_rendre()   pour l'élève connecté, le jour de son TP
--  §5  tps_mon_rendu() ses jours, son envoi, sa correction rendue
--  §6  les deux jours de la 1re 2 : 29/01 et 05/02/2027
--
--  L'HEURE
--  Un jour s'ouvre à 0 h et se ferme à minuit, heure de Paris. ferme_le
--  remplace minuit : plus tôt (« Fermer les envois »), ou plus tard si
--  le professeur rouvre un jour passé.
--
--  UN SEUL JOUR PAR ÉLÈVE
--  Pas de TP rendu en retard : sans garde-fou, un élève du premier groupe
--  pourrait cocher la date du second et gagner une semaine. Le jour où le
--  professeur l'a noté en séance (tps_notes.jour) fait foi ; à défaut,
--  celui de son premier envoi. Absent la première fois : il est noté la
--  seconde, et rend ce jour-là.
--
--  UN SEUL ENVOI PAR ÉLÈVE (Loïc, 31/12/2026)
--  Un TP rendu est rendu : un second envoi est refusé. Fausse manœuvre,
--  envoi parti trop tôt : le professeur l'autorise, élève par élève, depuis
--  la copie (tps_notes.renvoi_le). L'autorisation sert une fois. Elle vaut
--  tant que les envois sont ouverts, et 15 minutes au moins.
--
--  RGPD
--  nom_chiffre : nom, prénom et camarades de paillasse, chiffrés SUR LA
--  TABLETTE (une clé AES par envoi, elle-même chiffrée par une clé
--  publique RSA). La clé qui les ouvre est sur le PC de Loïc, jamais en
--  ligne ni dans le dépôt : la base garde un texte qu'elle ne sait pas
--  lire. Reste une donnée personnelle, effacée avec le compte (on
--  delete cascade). Les points et le mot du professeur aussi.
--
--  Purement additif. Rejouable. Indépendant du 070.
--  Suppose 018 (familles), 046.
-- ============================================================


-- ------------------------------------------------------------
--  1. Les jours de TP
-- ------------------------------------------------------------
create table if not exists public.tps_seances (
  classe_id uuid not null references public.classes(id) on delete cascade,
  tp        text not null check (tp ~ '^es1-tp-[a-z0-9-]{2,30}$'),
  jour      date not null,
  ferme_le  timestamptz,
  primary key (classe_id, tp, jour)
);
comment on table public.tps_seances is
  'Jours de TP d''une classe d''ES de 1re (072). ferme_le vide = les envois se ferment à minuit, heure de Paris.';

alter table public.tps_seances enable row level security;

drop policy if exists tps_seances_prof on public.tps_seances;
create policy tps_seances_prof on public.tps_seances
  for all to authenticated
  using      (classe_id in (select public.mes_classes()))
  with check (classe_id in (select public.mes_classes()));

--  L'élève ne lit pas cette table : tps_mon_rendu() lui donne ses jours.
revoke all on table public.tps_seances from public, anon, authenticated;
grant select, insert, update, delete on table public.tps_seances to authenticated;


-- ------------------------------------------------------------
--  2. Les envois
-- ------------------------------------------------------------
create table if not exists public.tps_rendus (
  id          uuid primary key default gen_random_uuid(),
  eleve_id    uuid not null references public.eleves(id) on delete cascade,
  tp          text not null check (tp ~ '^es1-tp-[a-z0-9-]{2,30}$'),
  version     integer not null check (version between 1 and 20),
  jour        date not null,
  contenu     jsonb not null
              check (jsonb_typeof(contenu) = 'object' and octet_length(contenu::text) < 100000),
  nom_chiffre text not null
              check (nom_chiffre ~ '^h1[.][A-Za-z0-9+/=]+[.][A-Za-z0-9+/=]+[.][A-Za-z0-9+/=]+$'
                     and char_length(nom_chiffre) between 500 and 4000),
  envoye_le   timestamptz not null default now(),
  unique (eleve_id, tp, version)
);
comment on table public.tps_rendus is
  'Comptes rendus de TP d''ES de 1re (072). Une ligne par envoi, jamais modifiée. nom_chiffre ne se lit qu''avec la clé gardée sur le PC de Loïc.';

alter table public.tps_rendus enable row level security;

drop policy if exists tps_rendus_lire_prof on public.tps_rendus;
create policy tps_rendus_lire_prof on public.tps_rendus
  for select to authenticated
  using ((select public.est_enseignant()) and public.mon_eleve_pour(eleve_id, tp));

--  Personne n'écrit directement : l'élève passe par tps_rendre().
revoke all on table public.tps_rendus from public, anon, authenticated;
grant select on table public.tps_rendus to authenticated;


-- ------------------------------------------------------------
--  3. Les notes
--
--  La ligne naît pendant la séance, avant tout rendu : version reste
--  alors vide, et note aussi.
-- ------------------------------------------------------------
create table if not exists public.tps_notes (
  eleve_id    uuid not null references public.eleves(id) on delete cascade,
  tp          text not null check (tp ~ '^es1-tp-[a-z0-9-]{2,30}$'),
  seance      jsonb not null default '{}'::jsonb
              check (jsonb_typeof(seance) = 'object' and octet_length(seance::text) < 4000),
  points      jsonb not null default '{}'::jsonb
              check (jsonb_typeof(points) = 'object' and octet_length(points::text) < 20000),
  note        numeric(5,2),
  sur         numeric(5,2) not null default 20 check (sur > 0),
  commentaire text check (char_length(commentaire) <= 2000),
  version     integer check (version between 1 and 20),
  jour        date,
  maj_le      timestamptz not null default now(),
  rendu_le    timestamptz,
  renvoi_le   timestamptz,
  primary key (eleve_id, tp),
  check (note between 0 and sur)
);
--  si une première version de ce fichier est déjà passée
alter table public.tps_notes add column if not exists renvoi_le timestamptz;
comment on table public.tps_notes is
  'Notes d''un TP d''ES de 1re (072) : seance = points par critère, points = points par question, version = envoi corrigé, jour = séance où les critères ont été notés. rendu_le vide = l''élève ne voit rien. renvoi_le plus récent que le dernier envoi = un nouvel envoi est permis.';

alter table public.tps_notes enable row level security;

drop policy if exists tps_notes_prof on public.tps_notes;
create policy tps_notes_prof on public.tps_notes
  for all to authenticated
  using      ((select public.est_enseignant()) and public.mon_eleve_pour(eleve_id, tp))
  with check ((select public.est_enseignant()) and public.mon_eleve_pour(eleve_id, tp));

revoke all on table public.tps_notes from public, anon, authenticated;
grant select, insert, update, delete on table public.tps_notes to authenticated;


-- ------------------------------------------------------------
--  4. Rendre
--
--  Erreurs, lues par la page : PAS_INSCRIT, NOM_MANQUANT,
--  TP_SANS_SEANCE, TP_PAS_ENCORE, TP_FERME, TP_CORRIGE,
--  TP_AUTRE_JOUR, TP_DEJA_RENDU, TP_TROP_D_ENVOIS. Le hint est la phrase montrée à
--  l'élève.
-- ------------------------------------------------------------
create or replace function public.tps_rendre(p_tp text, p_contenu jsonb, p_nom text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_eleve    uuid := (select public.eleve_courant());
  v_jour     date;
  v_note     date;
  v_premier  date;
  v_dernier  timestamptz;
  v_renvoi   timestamptz;
  v_commence boolean;
  v_ouvert   boolean;
  v_version  integer;
  v_le       timestamptz;
begin
  if v_eleve is null then
    raise exception 'PAS_INSCRIT' using errcode = 'P0001',
      hint = 'Connecte-toi avec ton compte pour rendre ton TP.';
  end if;

  --  (une expression régulière de PostgreSQL ne compte pas au-delà de 255)
  if coalesce(p_nom, '') !~ '^h1[.][A-Za-z0-9+/=]+[.][A-Za-z0-9+/=]+[.][A-Za-z0-9+/=]+$'
     or char_length(p_nom) not between 500 and 4000 then
    raise exception 'NOM_MANQUANT' using errcode = 'P0001',
      hint = 'Écris ton nom et ton prénom avant de rendre ton TP.';
  end if;

  --  Le jour annoncé doit être un jour de TP d'une de ses classes d'ES.
  --  Comparé en texte : une date impossible ne trouve rien, sans erreur.
  --  Deux classes le même jour : il suffit que l'une soit ouverte.
  select s.jour,
         bool_or(now() >= s.jour::timestamp at time zone 'Europe/Paris'),
         bool_or(now() >= s.jour::timestamp at time zone 'Europe/Paris'
             and now() < coalesce(s.ferme_le, (s.jour + 1)::timestamp at time zone 'Europe/Paris'))
    into v_jour, v_commence, v_ouvert
    from public.eleves_classes ec
    join public.classes c     on c.id = ec.classe_id and public.famille_d_espace(c.espace) = 'es'
    join public.tps_seances s on s.classe_id = c.id and s.tp = p_tp
   where ec.eleve_id = v_eleve
     and to_char(s.jour, 'YYYY-MM-DD') = p_contenu->>'seance'
   group by s.jour;

  if v_jour is null then
    raise exception 'TP_SANS_SEANCE' using errcode = 'P0001',
      hint = 'Ce jour n''est pas un jour de TP de ta classe. Vérifie la date choisie en haut de la page.';
  end if;

  --  deux envois simultanés du même élève passent l'un après l'autre
  perform pg_advisory_xact_lock(hashtextextended(v_eleve::text || p_tp, 0));

  if exists (select 1 from public.tps_notes k
              where k.eleve_id = v_eleve and k.tp = p_tp and k.rendu_le is not null) then
    raise exception 'TP_CORRIGE' using errcode = 'P0001',
      hint = 'Ton TP est déjà corrigé : il ne se rend plus.';
  end if;
  if not v_commence then
    raise exception 'TP_PAS_ENCORE' using errcode = 'P0001',
      hint = 'Ton TP se rend le ' || to_char(v_jour, 'DD/MM/YYYY') || ', à la fin de la séance. Ton brouillon est gardé.';
  end if;

  --  un seul jour par élève : celui où il a été noté, sinon celui de son premier envoi
  select k.jour, k.renvoi_le into v_note, v_renvoi from public.tps_notes k where k.eleve_id = v_eleve and k.tp = p_tp;
  select min(r.jour), max(r.envoye_le) into v_premier, v_dernier from public.tps_rendus r where r.eleve_id = v_eleve and r.tp = p_tp;
  if coalesce(v_note, v_premier, v_jour) <> v_jour then
    raise exception 'TP_AUTRE_JOUR' using errcode = 'P0001',
      hint = case when v_note is not null
        then 'Ton professeur t''a noté le ' || to_char(v_note, 'DD/MM/YYYY') || ' : ton TP se rend pour ce jour-là. S''il y a une erreur, appelle-le.'
        else 'Tu as déjà rendu ton TP le ' || to_char(v_premier, 'DD/MM/YYYY') || '. Si tu le fais vraiment aujourd''hui, appelle ton professeur.' end;
  end if;

  --  un seul envoi, sauf si le professeur en a autorisé un autre depuis le dernier
  if v_renvoi <= v_dernier then v_renvoi := null; end if;
  if v_dernier is not null and v_renvoi is null then
    raise exception 'TP_DEJA_RENDU' using errcode = 'P0001',
      hint = 'Ton TP est déjà rendu : il ne se rend qu''une fois. En cas d''erreur, appelle ton professeur.';
  end if;

  if not v_ouvert and not coalesce(v_dernier is not null and now() < v_renvoi + interval '15 minutes', false) then
    raise exception 'TP_FERME' using errcode = 'P0001',
      hint = 'Les envois sont fermés : c''est une consigne de ton professeur, pas une panne. Parle-lui de l''évaluation de remplacement.';
  end if;

  select coalesce(max(r.version), 0) + 1 into v_version
    from public.tps_rendus r where r.eleve_id = v_eleve and r.tp = p_tp;
  if v_version > 20 then
    raise exception 'TP_TROP_D_ENVOIS' using errcode = 'P0001',
      hint = 'Tu as déjà rendu ce TP 20 fois : parles-en à ton professeur.';
  end if;

  insert into public.tps_rendus (eleve_id, tp, version, jour, contenu, nom_chiffre)
  values (v_eleve, p_tp, v_version, v_jour, p_contenu, p_nom)
  returning envoye_le into v_le;

  return jsonb_build_object('version', v_version, 'envoye_le', v_le);
end;
$$;
comment on function public.tps_rendre(text, jsonb, text) is
  'L''élève connecté rend un TP d''ES de 1re (072) : un seul envoi, daté par le serveur, le jour de son TP seulement ; un autre si le professeur l''autorise.';


-- ------------------------------------------------------------
--  5. Mon rendu
-- ------------------------------------------------------------
create or replace function public.tps_mon_rendu(p_tp text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'maintenant', now(),
    'seances', coalesce((
      select jsonb_agg(jsonb_build_object('jour', j.jour, 'ferme_le', j.ferme_le) order by j.jour)
        from (select s.jour,
                     case when bool_or(s.ferme_le is null) then null else max(s.ferme_le) end as ferme_le
                from public.eleves_classes ec
                join public.classes c     on c.id = ec.classe_id and public.famille_d_espace(c.espace) = 'es'
                join public.tps_seances s on s.classe_id = c.id and s.tp = p_tp
               where ec.eleve_id = (select public.eleve_courant())
               group by s.jour) j), '[]'::jsonb),
    'jour_note', (select k.jour from public.tps_notes k
                   where k.eleve_id = (select public.eleve_courant()) and k.tp = p_tp),
    --  un nouvel envoi est-il permis ? vide : non
    'renvoi_le', (select k.renvoi_le from public.tps_notes k
                   where k.eleve_id = (select public.eleve_courant()) and k.tp = p_tp
                     and k.renvoi_le > (select max(r.envoye_le) from public.tps_rendus r
                                         where r.eleve_id = k.eleve_id and r.tp = k.tp)),
    --  ce qui est parti, pour dire à l'élève s'il a changé quelque chose depuis
    'envoi', (select jsonb_build_object('version', r.version, 'envoye_le', r.envoye_le, 'jour', r.jour,
                                        'choix', r.contenu->'choix', 'champs', r.contenu->'champs', 'photos', r.contenu->'photos')
                from public.tps_rendus r
               where r.eleve_id = (select public.eleve_courant()) and r.tp = p_tp
               order by r.version desc limit 1),
    'correction', (select jsonb_build_object('note', k.note, 'sur', k.sur, 'seance', k.seance, 'points', k.points,
                                             'commentaire', k.commentaire, 'rendu_le', k.rendu_le,
                                             'choix', (select r.contenu->'choix' from public.tps_rendus r
                                                        where r.eleve_id = k.eleve_id and r.tp = k.tp
                                                        order by (r.version = k.version) desc nulls last, r.version desc limit 1))
                     from public.tps_notes k
                    where k.eleve_id = (select public.eleve_courant()) and k.tp = p_tp
                      and k.rendu_le is not null))
$$;
comment on function public.tps_mon_rendu(text) is
  'Pour l''élève connecté (072) : ses jours de TP, son dernier envoi, sa correction si elle est rendue.';

revoke all on function public.tps_rendre(text, jsonb, text) from public, anon;
revoke all on function public.tps_mon_rendu(text)           from public, anon;
grant execute on function public.tps_rendre(text, jsonb, text) to authenticated;
grant execute on function public.tps_mon_rendu(text)           to authenticated;


-- ------------------------------------------------------------
--  6. Les deux jours de la 1re 2
-- ------------------------------------------------------------
insert into public.tps_seances (classe_id, tp, jour)
select c.id, 'es1-tp-son', j.jour
  from public.classes c
 cross join (values (date '2027-01-29'), (date '2027-02-05')) as j(jour)
 where c.code = 'ES1R02'
on conflict do nothing;

-- Le verrou des observateurs sur les tables neuves (046).
select public.verrouiller_observateurs();

-- Vérification : tout doit être vrai.
select to_regclass('public.tps_seances') is not null                                    as seances,
       to_regclass('public.tps_rendus') is not null                                     as rendus,
       to_regclass('public.tps_notes') is not null                                      as notes,
       not has_table_privilege('authenticated', 'public.tps_rendus', 'insert')          as rendu_par_fonction,
       not has_table_privilege('anon', 'public.tps_notes', 'select')                    as ferme_anon,
       not has_function_privilege('anon', 'public.tps_rendre(text,jsonb,text)', 'execute') as anon_ne_rend_pas,
       (select count(*) >= 2 from public.tps_seances s join public.classes c on c.id = s.classe_id
         where c.code = 'ES1R02' and s.tp = 'es1-tp-son')                               as deux_jours;
