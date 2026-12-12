-- 0002 · Le modèle de Loyo
-- 6 tables : proprietaires, biens, locataires, baux, echeances, paiements_loyer.
--
-- Principe de sécurité (« le videur ») :
--   1. Chaque ligne porte le user_id de l'agence (un compte = une agence).
--   2. La RLS filtre chaque lecture et chaque écriture sur ce user_id.
--   3. Chaque clé étrangère inclut user_id : la base elle-même refuse qu'une
--      ligne d'une agence pointe vers une ligne d'une autre agence.
-- Montants : entiers en FCFA (pas de centimes).

-- ─────────────────────────────────────────────────────────────
-- Propriétaires (souvent à l'étranger) et leur lien de rapport secret
-- ─────────────────────────────────────────────────────────────
create table public.proprietaires (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nom_complet text not null check (char_length(nom_complet) between 2 and 120),
  -- Format international : +225..., facultatif
  telephone text check (telephone ~ '^\+[1-9][0-9]{7,14}$'),
  email text check (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  pays text not null default 'Côte d''Ivoire' check (char_length(pays) between 2 and 60),
  -- 64 caractères aléatoires : le lien secret du rapport
  jeton_rapport text not null unique
    default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
    check (char_length(jeton_rapport) >= 32),
  cree_le timestamptz not null default now(),
  unique (id, user_id)
);

-- ─────────────────────────────────────────────────────────────
-- Biens (logements, magasins, bureaux)
-- ─────────────────────────────────────────────────────────────
create table public.biens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  proprietaire_id uuid not null,
  nom text not null check (char_length(nom) between 2 and 80),
  adresse text check (char_length(adresse) <= 200),
  quartier text not null check (char_length(quartier) between 2 and 60),
  ville text not null default 'Abidjan' check (char_length(ville) between 2 and 60),
  type text not null check (type in ('studio', 'appartement', 'villa', 'magasin', 'bureau')),
  cree_le timestamptz not null default now(),
  unique (id, user_id),
  -- Le propriétaire doit appartenir à la même agence ; suppression refusée s'il a des biens
  foreign key (proprietaire_id, user_id) references public.proprietaires (id, user_id)
);

-- ─────────────────────────────────────────────────────────────
-- Locataires
-- ─────────────────────────────────────────────────────────────
create table public.locataires (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nom_complet text not null check (char_length(nom_complet) between 2 and 120),
  telephone text not null check (telephone ~ '^\+[1-9][0-9]{7,14}$'),
  cree_le timestamptz not null default now(),
  unique (id, user_id)
);

-- ─────────────────────────────────────────────────────────────
-- Baux : un locataire dans un bien, un loyer, un jour d'échéance
-- ─────────────────────────────────────────────────────────────
create table public.baux (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  bien_id uuid not null,
  locataire_id uuid not null,
  loyer_mensuel integer not null check (loyer_mensuel > 0 and loyer_mensuel <= 100000000),
  jour_echeance smallint not null default 5 check (jour_echeance between 1 and 28),
  debut date not null,
  fin date,
  cree_le timestamptz not null default now(),
  unique (id, user_id),
  check (fin is null or fin >= debut),
  -- Supprimer un bien supprime son historique (l'application refuse si un bail est actif)
  foreign key (bien_id, user_id) references public.biens (id, user_id) on delete cascade,
  -- Un locataire lié à un bail ne peut pas être supprimé
  foreign key (locataire_id, user_id) references public.locataires (id, user_id)
);

-- Un seul bail actif par bien
create unique index baux_un_actif_par_bien on public.baux (bien_id) where fin is null;

-- ─────────────────────────────────────────────────────────────
-- Échéances : ce qui est dû pour un bail et un mois donné
-- ─────────────────────────────────────────────────────────────
create table public.echeances (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  bail_id uuid not null,
  -- Toujours le premier jour du mois
  mois date not null check (extract(day from mois) = 1),
  montant_du integer not null check (montant_du > 0 and montant_du <= 100000000),
  date_limite date not null,
  cree_le timestamptz not null default now(),
  unique (id, user_id),
  -- Une seule échéance par bail et par mois
  unique (bail_id, mois),
  foreign key (bail_id, user_id) references public.baux (id, user_id) on delete cascade
);

-- ─────────────────────────────────────────────────────────────
-- Paiements de loyer (un paiement partiel est possible)
-- ─────────────────────────────────────────────────────────────
create table public.paiements_loyer (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  echeance_id uuid not null,
  montant integer not null check (montant > 0 and montant <= 100000000),
  paye_le date not null default current_date,
  moyen text not null check (moyen in ('especes', 'mobile_money', 'virement')),
  note text check (char_length(note) <= 200),
  cree_le timestamptz not null default now(),
  unique (id, user_id),
  foreign key (echeance_id, user_id) references public.echeances (id, user_id) on delete cascade
);

-- ─────────────────────────────────────────────────────────────
-- Index : user_id et chaque clé étrangère
-- ─────────────────────────────────────────────────────────────
create index proprietaires_user_id_idx on public.proprietaires (user_id);
create index biens_user_id_idx on public.biens (user_id);
create index biens_proprietaire_idx on public.biens (proprietaire_id, user_id);
create index locataires_user_id_idx on public.locataires (user_id);
create index baux_user_id_idx on public.baux (user_id);
create index baux_bien_idx on public.baux (bien_id, user_id);
create index baux_locataire_idx on public.baux (locataire_id, user_id);
create index echeances_user_id_idx on public.echeances (user_id);
create index echeances_bail_idx on public.echeances (bail_id, user_id);
create index echeances_user_mois_idx on public.echeances (user_id, mois);
create index paiements_user_id_idx on public.paiements_loyer (user_id);
create index paiements_echeance_idx on public.paiements_loyer (echeance_id, user_id);

-- ─────────────────────────────────────────────────────────────
-- RLS : 4 policies par table, réservées aux utilisateurs connectés
-- ─────────────────────────────────────────────────────────────
do $$
declare
  t text;
begin
  foreach t in array array['proprietaires', 'biens', 'locataires', 'baux', 'echeances', 'paiements_loyer']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on table public.%I from anon', t);
    execute format(
      'create policy %I on public.%I for select to authenticated using ((select auth.uid()) = user_id)',
      t || '_select', t);
    execute format(
      'create policy %I on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)',
      t || '_insert', t);
    execute format(
      'create policy %I on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)',
      t || '_update', t);
    execute format(
      'create policy %I on public.%I for delete to authenticated using ((select auth.uid()) = user_id)',
      t || '_delete', t);
  end loop;
end;
$$;

-- ─────────────────────────────────────────────────────────────
-- Vue des échéances avec le statut calculé (jamais stocké)
-- security_invoker : la RLS de l'utilisateur s'applique à la vue.
-- ─────────────────────────────────────────────────────────────
create view public.vue_echeances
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
  end as statut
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

-- ─────────────────────────────────────────────────────────────
-- generer_echeances : crée les échéances d'un mois pour l'agence connectée.
-- Peut être relancée sans créer de doublon.
-- ─────────────────────────────────────────────────────────────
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

  insert into public.echeances (user_id, bail_id, mois, montant_du, date_limite)
  select
    b.user_id,
    b.id,
    v_mois,
    b.loyer_mensuel,
    v_mois + (b.jour_echeance - 1)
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

-- ─────────────────────────────────────────────────────────────
-- rapport_proprietaire : le rapport public, accessible par le lien secret.
-- SECURITY DEFINER : contourne la RLS, donc filtre strictement sur le jeton.
-- ─────────────────────────────────────────────────────────────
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
  )
  select
    p.nom_complet,
    (select pf.nom_agence from public.profils pf where pf.user_id = p.user_id),
    b.nom,
    b.quartier,
    coalesce(sum(e.montant_du), 0)::integer,
    coalesce(sum(least(coalesce(pa.total, 0), e.montant_du)), 0)::integer,
    case
      when count(e.id) = 0 then 'libre'
      when bool_and(coalesce(pa.total, 0) >= e.montant_du) then 'payee'
      when bool_or(e.date_limite < current_date and coalesce(pa.total, 0) < e.montant_du) then 'en_retard'
      when bool_or(coalesce(pa.total, 0) > 0) then 'partielle'
      else 'a_venir'
    end
  from p
  join public.biens b on b.proprietaire_id = p.id and b.user_id = p.user_id
  left join public.baux ba on ba.bien_id = b.id and ba.user_id = p.user_id
  left join public.echeances e
    on e.bail_id = ba.id and e.user_id = p.user_id
   and e.mois = date_trunc('month', p_mois)::date
  left join (
    select pl.echeance_id, sum(pl.montant) as total
    from public.paiements_loyer pl
    group by pl.echeance_id
  ) pa on pa.echeance_id = e.id
  group by p.nom_complet, p.user_id, b.id, b.nom, b.quartier
  order by b.quartier, b.nom;
$$;

revoke execute on function public.rapport_proprietaire(text, date) from public;
grant execute on function public.rapport_proprietaire(text, date) to anon, authenticated;
