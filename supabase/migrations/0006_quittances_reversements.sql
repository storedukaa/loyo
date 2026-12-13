-- 0006 · Quittances numérotées, taux du jour, coordonnées de l'agence,
-- commission par bailleur, charges par bien, reversements dans le rapport.
-- Changements additifs : le code déjà en ligne continue de fonctionner.

-- ─────────────────────────────────────────────────────────────
-- Coordonnées de l'agence (imprimées sur chaque quittance)
-- ─────────────────────────────────────────────────────────────
alter table public.profils
  add column telephone text check (telephone ~ '^\+[1-9][0-9]{7,14}$'),
  add column adresse text check (char_length(adresse) <= 200),
  add column ville text not null default 'Kinshasa' check (char_length(ville) between 2 and 60);

grant update (telephone, adresse, ville) on table public.profils to authenticated;

-- ─────────────────────────────────────────────────────────────
-- Paiements : numéro de quittance, taux du jour, lien secret de quittance
-- ─────────────────────────────────────────────────────────────
alter table public.paiements_loyer
  add column numero integer,
  -- Francs congolais pour 1 dollar, saisi par l'agence le jour du paiement (facultatif)
  add column taux_cdf integer check (taux_cdf is null or taux_cdf between 100 and 100000),
  add column jeton_quittance text unique
    default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
    check (char_length(jeton_quittance) >= 32);

-- Numéros des paiements existants : dans l'ordre d'enregistrement, par agence
update public.paiements_loyer p
set numero = n.rang
from (
  select id, row_number() over (partition by user_id order by cree_le, id) as rang
  from public.paiements_loyer
) n
where n.id = p.id;

update public.paiements_loyer
set jeton_quittance = replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
where jeton_quittance is null;

alter table public.paiements_loyer
  alter column numero set not null,
  alter column jeton_quittance set not null,
  add constraint paiements_numero_unique unique (user_id, numero);

-- Le numéro suit le dernier numéro de l'agence. Le verrou évite deux numéros identiques.
create or replace function public.numeroter_paiement()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));
  select coalesce(max(p.numero), 0) + 1 into new.numero
  from public.paiements_loyer p
  where p.user_id = new.user_id;
  return new;
end;
$$;

create trigger paiements_numero
  before insert on public.paiements_loyer
  for each row execute function public.numeroter_paiement();

-- Le numéro et le jeton ne se modifient jamais
revoke update on table public.paiements_loyer from authenticated;
grant update (montant, paye_le, moyen, note, taux_cdf) on table public.paiements_loyer to authenticated;

-- ─────────────────────────────────────────────────────────────
-- Commission de l'agence, bailleur par bailleur (en pourcentage des loyers encaissés)
-- ─────────────────────────────────────────────────────────────
alter table public.proprietaires
  add column commission_pct numeric(4, 2) not null default 10 check (commission_pct between 0 and 50);

-- ─────────────────────────────────────────────────────────────
-- Charges payées par l'agence pour un bien, déduites du reversement
-- ─────────────────────────────────────────────────────────────
create table public.depenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  bien_id uuid not null,
  categorie text not null check (categorie in ('eau', 'electricite', 'groupe', 'gardiennage', 'reparation', 'taxe', 'autre')),
  libelle text check (char_length(libelle) <= 120),
  montant integer not null check (montant > 0 and montant <= 100000000),
  devise text not null default 'USD' check (devise in ('USD', 'CDF')),
  faite_le date not null default current_date,
  cree_le timestamptz not null default now(),
  unique (id, user_id),
  foreign key (bien_id, user_id) references public.biens (id, user_id) on delete cascade
);

create index depenses_user_id_idx on public.depenses (user_id);
create index depenses_bien_idx on public.depenses (bien_id, user_id);
create index depenses_user_date_idx on public.depenses (user_id, faite_le);

alter table public.depenses enable row level security;
revoke all on table public.depenses from anon;

create policy depenses_select on public.depenses for select to authenticated
  using ((select auth.uid()) = user_id);
create policy depenses_insert on public.depenses for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy depenses_update on public.depenses for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy depenses_delete on public.depenses for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ─────────────────────────────────────────────────────────────
-- Quittance publique : le locataire l'ouvre avec son lien secret, sans compte.
-- Ne renvoie que ce qui figure sur le papier.
-- ─────────────────────────────────────────────────────────────
create function public.quittance(p_jeton text)
returns table (
  numero integer,
  agence text,
  agence_telephone text,
  agence_adresse text,
  agence_ville text,
  locataire text,
  bien text,
  quartier text,
  ville text,
  mois date,
  montant integer,
  devise text,
  paye_le date,
  moyen text,
  taux_cdf integer,
  montant_du integer,
  total_paye integer,
  emis_le timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    pl.numero,
    pf.nom_agence,
    pf.telephone,
    pf.adresse,
    pf.ville,
    l.nom_complet,
    b.nom,
    b.quartier,
    b.ville,
    e.mois,
    pl.montant,
    e.devise,
    pl.paye_le,
    pl.moyen,
    pl.taux_cdf,
    e.montant_du,
    (
      select coalesce(sum(x.montant), 0)::integer
      from public.paiements_loyer x
      where x.echeance_id = e.id and x.user_id = pl.user_id
        and (x.cree_le, x.id) <= (pl.cree_le, pl.id)
    ),
    pl.cree_le
  from public.paiements_loyer pl
  join public.echeances e on e.id = pl.echeance_id and e.user_id = pl.user_id
  join public.baux ba on ba.id = e.bail_id and ba.user_id = pl.user_id
  join public.biens b on b.id = ba.bien_id and b.user_id = pl.user_id
  join public.locataires l on l.id = ba.locataire_id and l.user_id = pl.user_id
  left join public.profils pf on pf.user_id = pl.user_id
  where char_length(coalesce(p_jeton, '')) >= 32
    and pl.jeton_quittance = p_jeton;
$$;

revoke execute on function public.quittance(text) from public;
grant execute on function public.quittance(text) to anon, authenticated;

-- ─────────────────────────────────────────────────────────────
-- Reversement du mois pour le rapport bailleur, par devise :
-- loyers encaissés dans le mois, commission de l'agence, charges, montant à reverser.
-- ─────────────────────────────────────────────────────────────
create function public.reversement_proprietaire(p_jeton text, p_mois date)
returns table (
  devise text,
  encaisse integer,
  commission integer,
  charges integer,
  a_reverser integer,
  commission_pct numeric
)
language sql
stable
security definer
set search_path = ''
as $$
  with p as (
    select pr.id, pr.user_id, pr.commission_pct
    from public.proprietaires pr
    where char_length(coalesce(p_jeton, '')) >= 32
      and pr.jeton_rapport = p_jeton
  ),
  m as (
    select
      date_trunc('month', p_mois)::date as debut,
      (date_trunc('month', p_mois) + interval '1 month - 1 day')::date as fin
  ),
  enc as (
    select e.devise, sum(pl.montant)::bigint as total
    from p
    cross join m
    join public.biens b on b.proprietaire_id = p.id and b.user_id = p.user_id
    join public.baux ba on ba.bien_id = b.id and ba.user_id = p.user_id
    join public.echeances e on e.bail_id = ba.id and e.user_id = p.user_id
    join public.paiements_loyer pl on pl.echeance_id = e.id and pl.user_id = p.user_id
    where pl.paye_le between m.debut and m.fin
    group by e.devise
  ),
  dep as (
    select d.devise, sum(d.montant)::bigint as total
    from p
    cross join m
    join public.biens b on b.proprietaire_id = p.id and b.user_id = p.user_id
    join public.depenses d on d.bien_id = b.id and d.user_id = p.user_id
    where d.faite_le between m.debut and m.fin
    group by d.devise
  ),
  devises as (
    select enc.devise from enc
    union
    select dep.devise from dep
  )
  select
    dv.devise,
    coalesce(enc.total, 0)::integer,
    round(coalesce(enc.total, 0) * p.commission_pct / 100)::integer,
    coalesce(dep.total, 0)::integer,
    (coalesce(enc.total, 0) - round(coalesce(enc.total, 0) * p.commission_pct / 100) - coalesce(dep.total, 0))::integer,
    p.commission_pct
  from devises dv
  cross join p
  left join enc on enc.devise = dv.devise
  left join dep on dep.devise = dv.devise
  order by dv.devise desc;
$$;

revoke execute on function public.reversement_proprietaire(text, date) from public;
grant execute on function public.reversement_proprietaire(text, date) to anon, authenticated;
