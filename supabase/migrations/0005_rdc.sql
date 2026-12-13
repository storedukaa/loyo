-- 0005 · Loyo RDC : deux devises (USD, CDF), moyens de paiement congolais,
-- registre de garantie locative, valeurs par défaut pour Kinshasa.
-- Changements additifs : le code déjà en ligne continue de fonctionner.

-- ── Devise des baux et des échéances ──
-- Les lignes existantes ont été saisies en FCFA : elles reçoivent XOF, puis le défaut passe à USD.
alter table public.baux
  add column devise text not null default 'XOF' check (devise in ('USD', 'CDF', 'XOF'));
alter table public.baux alter column devise set default 'USD';

alter table public.echeances
  add column devise text not null default 'XOF' check (devise in ('USD', 'CDF', 'XOF'));
alter table public.echeances alter column devise set default 'USD';

-- ── Garantie locative, suivie bail par bail ──
alter table public.baux
  add column garantie_montant integer check (garantie_montant is null or (garantie_montant >= 0 and garantie_montant <= 100000000)),
  add column garantie_recue_le date,
  add column garantie_retenue integer check (garantie_retenue is null or garantie_retenue >= 0),
  add column garantie_motif_retenue text check (char_length(garantie_motif_retenue) <= 300),
  add column garantie_restituee_le date,
  add constraint baux_garantie_retenue_max check (garantie_retenue is null or garantie_retenue <= coalesce(garantie_montant, 0));

-- ── Moyens de paiement congolais ──
alter table public.paiements_loyer drop constraint paiements_loyer_moyen_check;
alter table public.paiements_loyer add constraint paiements_loyer_moyen_check check (
  moyen in ('especes', 'especes_usd', 'especes_cdf', 'mobile_money', 'm_pesa', 'orange_money', 'airtel_money', 'virement')
);

-- ── Valeurs par défaut pour la RDC ──
alter table public.proprietaires alter column pays set default 'République démocratique du Congo';
alter table public.biens alter column ville set default 'Kinshasa';

-- ── Les échéances reprennent la devise du bail ──
create or replace function public.generer_echeances(p_mois date)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_mois date := date_trunc('month', p_mois)::date;
  v_fin_mois date := (date_trunc('month', p_mois) + interval '1 month - 1 day')::date;
  v_crees integer;
begin
  if (select auth.uid()) is null then
    return 0;
  end if;

  insert into public.echeances (user_id, bail_id, mois, montant_du, date_limite, devise)
  select
    b.user_id,
    b.id,
    v_mois,
    b.loyer_mensuel,
    v_mois + (b.jour_echeance - 1),
    b.devise
  from public.baux b
  where b.user_id = (select auth.uid())
    and b.debut <= v_fin_mois
    and (b.fin is null or b.fin >= v_mois)
  on conflict (bail_id, mois) do nothing;

  get diagnostics v_crees = row_count;
  return v_crees;
end;
$$;

revoke execute on function public.generer_echeances(date) from public, anon;
grant execute on function public.generer_echeances(date) to authenticated;

-- ── La vue des échéances expose la devise (colonne ajoutée en dernier) ──
create or replace view public.vue_echeances
with (security_invoker = true)
as
select
  e.id,
  e.user_id,
  e.bail_id,
  e.mois,
  e.montant_du,
  e.date_limite,
  b.id as bien_id,
  b.nom as bien_nom,
  b.quartier as bien_quartier,
  l.id as locataire_id,
  l.nom_complet as locataire_nom,
  l.telephone as locataire_telephone,
  p.id as proprietaire_id,
  p.nom_complet as proprietaire_nom,
  coalesce(pa.total, 0)::integer as total_paye,
  greatest(e.montant_du - coalesce(pa.total, 0), 0)::integer as reste_du,
  case
    when coalesce(pa.total, 0) >= e.montant_du then 'payee'
    when e.date_limite < current_date then 'en_retard'
    when coalesce(pa.total, 0) > 0 then 'partielle'
    else 'a_venir'
  end as statut,
  e.devise
from public.echeances e
join public.baux ba on ba.id = e.bail_id and ba.user_id = e.user_id
join public.biens b on b.id = ba.bien_id and b.user_id = e.user_id
join public.locataires l on l.id = ba.locataire_id and l.user_id = e.user_id
join public.proprietaires p on p.id = b.proprietaire_id and p.user_id = e.user_id
left join (
  select echeance_id, sum(montant) as total
  from public.paiements_loyer
  group by echeance_id
) pa on pa.echeance_id = e.id;

revoke all on table public.vue_echeances from anon;

-- ── Le rapport bailleur donne la devise de chaque bien ──
-- Le type de retour change : on recrée la fonction, avec la même sécurité.
drop function public.rapport_proprietaire(text, date);

create function public.rapport_proprietaire(p_jeton text, p_mois date)
returns table (
  proprietaire text,
  agence text,
  bien text,
  quartier text,
  montant_du integer,
  paye integer,
  statut text,
  devise text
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
      coalesce(e.devise, ba.devise) as devise,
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
    end,
    max(l.devise)
  from lignes l
  cross join p
  group by p.nom_complet, p.user_id, l.bien_id, l.nom, l.quartier
  order by l.quartier, l.nom;
$$;

revoke execute on function public.rapport_proprietaire(text, date) from public;
grant execute on function public.rapport_proprietaire(text, date) to anon, authenticated;
