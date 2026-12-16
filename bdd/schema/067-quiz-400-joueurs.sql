-- ============================================================
--  067 — Diapason : 400 joueurs par partie au lieu de 120
--
--  BESOIN (séance des collègues du 18/12/2026)
--  quiz_rejoindre (047) refuse le 121e joueur : « QUIZ_COMPLET ». La
--  séance réunit environ 200 personnes sur une seule partie : 80
--  d'entre elles resteraient à la porte.
--
--  CE QUE CE FICHIER TOUCHE
--  - quiz_rejoindre (047), recopiée à l'identique : seul le plafond
--    change, de 120 à 400. La borne reste là pour qu'un script ne
--    remplisse pas la base.
--  Ni table, ni colonne, ni droit : « create or replace » garde les
--  droits posés par 047. Rejouable. Une classe n'y voit aucune différence.
--
--  Marche arrière : rejouer la fonction telle qu'elle est dans 047.
-- ============================================================
create or replace function public.quiz_rejoindre(p_pin text, p_pseudo text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_partie public.quiz_parties%rowtype;
  v_pseudo text := regexp_replace(btrim(coalesce(p_pseudo, '')), '\s+', ' ', 'g');
  v_jeton uuid;
begin
  if v_pseudo ~ '[[:cntrl:]<>]' or v_pseudo like '#%' then raise exception 'QUIZ_PSEUDO_INVALIDE'; end if;
  if length(v_pseudo) < 2 or length(v_pseudo) > 24 then raise exception 'QUIZ_PSEUDO_LONGUEUR'; end if;

  select * into v_partie from public.quiz_parties
   where pin = regexp_replace(coalesce(p_pin, ''), '\D', '', 'g')
     and close_le is null and ouverte_le > now() - interval '12 hours';
  if not found then raise exception 'QUIZ_PIN_INCONNU'; end if;

  if (select count(*) from public.quiz_joueurs where partie_id = v_partie.id) >= 400 then
    raise exception 'QUIZ_COMPLET';
  end if;

  begin
    insert into public.quiz_joueurs (partie_id, pseudo) values (v_partie.id, v_pseudo)
    returning jeton into v_jeton;
  exception when unique_violation then
    raise exception 'QUIZ_PSEUDO_PRIS';
  end;
  return jsonb_build_object('jeton', v_jeton, 'partie', v_partie.id, 'pseudo', v_pseudo);
end;
$$;

-- contrôle : doit rendre true
select pg_get_functiondef('public.quiz_rejoindre(text, text)'::regprocedure) like '%>= 400%' as plafond_400;
