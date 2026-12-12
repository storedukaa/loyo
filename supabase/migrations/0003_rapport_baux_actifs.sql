-- 0003 · Le rapport propriétaire compte aussi les baux actifs dont l'échéance
-- du mois n'a pas encore été générée (l'agence n'a pas ouvert Loyo ce mois-ci).
-- Le loyer est alors attendu au montant du bail, avec la date limite du bail.
-- Même sécurité qu'avant : SECURITY DEFINER, filtre strict sur le jeton (≥ 32 caractères).

create or replace function public.rapport_proprietaire(p_jeton text, p_mois date)
returns table (
  proprietaire text,
  agence text,
  bien text,
  quartier text,
  montant_du integer,
  paye integer,
  statut text
)
language sql
stable
security definer
set search_path = ''
as $$
  with p as (
    select pr.id, pr.user_id, pr.nom_complet
    from public.proprietaires pr
    where char_length(coalesce(p_jeton, '')) >= 32
      and pr.jeton_rapport = p_jeton
  ),
  m as (
    select
      date_trunc('month', p_mois)::date as debut,
      (date_trunc('month', p_mois) + interval '1 month - 1 day')::date as fin
  ),
  lignes as (
    select
      b.id as bien_id,
      b.nom,
      b.quartier,
      ba.id as bail_id,
      coalesce(e.montant_du, ba.loyer_mensuel) as du,
      coalesce(e.date_limite, m.debut + (ba.jour_echeance - 1)) as limite,
      coalesce(pa.total, 0) as regle
    from p
    cross join m
    join public.biens b on b.proprietaire_id = p.id and b.user_id = p.user_id
    left join public.baux ba
      on ba.bien_id = b.id and ba.user_id = p.user_id
     and ba.debut <= m.fin and (ba.fin is null or ba.fin >= m.debut)
    left join public.echeances e
      on e.bail_id = ba.id and e.user_id = p.user_id and e.mois = m.debut
    left join (
      select pl.echeance_id, sum(pl.montant) as total
      from public.paiements_loyer pl
      group by pl.echeance_id
    ) pa on pa.echeance_id = e.id
  )
  select
    p.nom_complet,
    (select pf.nom_agence from public.profils pf where pf.user_id = p.user_id),
    l.nom,
    l.quartier,
    coalesce(sum(l.du), 0)::integer,
    coalesce(sum(least(l.regle, l.du)), 0)::integer,
    case
      when count(l.bail_id) = 0 then 'libre'
      when bool_and(l.regle >= l.du) then 'payee'
      when bool_or(l.limite < current_date and l.regle < l.du) then 'en_retard'
      when bool_or(l.regle > 0) then 'partielle'
      else 'a_venir'
    end
  from lignes l
  cross join p
  group by p.nom_complet, p.user_id, l.bien_id, l.nom, l.quartier
  order by l.quartier, l.nom;
$$;

revoke execute on function public.rapport_proprietaire(text, date) from public;
grant execute on function public.rapport_proprietaire(text, date) to anon, authenticated;
