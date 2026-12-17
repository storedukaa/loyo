-- 0009 · Espace admin (propriétaire de Loyo) : admins, abonnements, paiements d'abonnement, journal admin.
-- Principe : l'application n'utilise que la clé publique. Toute lecture « toutes les lignes » et toute
-- action admin passe par une fonction security definer qui commence par vérifier public.est_admin().
-- Le premier admin est ajouté à part (execute_sql), pour ne pas écrire d'e-mail dans ce dépôt public.

-- ─────────────────────────────────────────────────────────────
-- Admins : personne ne peut s'y ajouter depuis le site.
-- ─────────────────────────────────────────────────────────────
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
revoke all on table public.admins from anon, authenticated;
-- Policies qui refusent tout (aucun accès direct, même en lecture).
create policy admins_select on public.admins for select to authenticated using (false);
create policy admins_insert on public.admins for insert to authenticated with check (false);
create policy admins_update on public.admins for update to authenticated using (false);
create policy admins_delete on public.admins for delete to authenticated using (false);

create function public.est_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;

revoke execute on function public.est_admin() from public, anon;
grant execute on function public.est_admin() to authenticated;

-- ─────────────────────────────────────────────────────────────
-- Journal admin : lu par les admins, écrit seulement par les fonctions admin ci-dessous.
-- ─────────────────────────────────────────────────────────────
create table public.journal_admin (
  id bigint generated always as identity primary key,
  admin_id uuid references auth.users (id) on delete set null,
  action text not null check (action in (
    'activer', 'prolonger', 'suspendre', 'changer_plan', 'valider_paiement', 'rejeter_paiement'
  )),
  cible uuid references auth.users (id) on delete set null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index journal_admin_date_idx on public.journal_admin (created_at desc);
create index journal_admin_cible_idx on public.journal_admin (cible, created_at desc);
create index journal_admin_admin_idx on public.journal_admin (admin_id);

alter table public.journal_admin enable row level security;
revoke all on table public.journal_admin from anon;
revoke insert, update, delete, truncate on table public.journal_admin from authenticated;
grant select on table public.journal_admin to authenticated;
create policy journal_admin_select on public.journal_admin for select to authenticated
  using ((select public.est_admin()));
create policy journal_admin_insert on public.journal_admin for insert to authenticated with check (false);
create policy journal_admin_update on public.journal_admin for update to authenticated using (false);
create policy journal_admin_delete on public.journal_admin for delete to authenticated using (false);

-- ─────────────────────────────────────────────────────────────
-- Activité : mise à jour au plus une fois toutes les 5 minutes.
-- ─────────────────────────────────────────────────────────────
alter table public.profils add column derniere_activite timestamptz;

create function public.marquer_activite()
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.profils
     set derniere_activite = now()
   where user_id = auth.uid()
     and (derniere_activite is null or derniere_activite < now() - interval '5 minutes');
$$;

revoke execute on function public.marquer_activite() from public, anon;
grant execute on function public.marquer_activite() to authenticated;

-- ─────────────────────────────────────────────────────────────
-- Abonnements : une ligne par agence (compte titulaire), créée à la première action admin.
-- Sans ligne, l'agence est sur le plan indiqué par profils.plan (gratuit par défaut).
-- ─────────────────────────────────────────────────────────────
create table public.abonnements (
  user_id uuid primary key references auth.users (id) on delete cascade,
  plan text not null default 'gratuit' check (plan in ('gratuit', 'pro')),
  etat text not null default 'actif' check (etat in ('essai', 'actif', 'suspendu')),
  essai_fin timestamptz,
  fin_periode timestamptz,
  motif_suspension text check (char_length(motif_suspension) <= 300),
  cree_le timestamptz not null default now(),
  maj_le timestamptz not null default now()
);

create index abonnements_fin_idx on public.abonnements (fin_periode);

alter table public.abonnements enable row level security;
revoke all on table public.abonnements from anon;
revoke insert, update, delete, truncate on table public.abonnements from authenticated;
grant select on table public.abonnements to authenticated;
create policy abonnements_select on public.abonnements for select to authenticated
  using ((select auth.uid()) = user_id);
create policy abonnements_insert on public.abonnements for insert to authenticated with check (false);
create policy abonnements_update on public.abonnements for update to authenticated using (false);
create policy abonnements_delete on public.abonnements for delete to authenticated using (false);

-- ─────────────────────────────────────────────────────────────
-- Paiements d'abonnement (à ne pas confondre avec paiements_loyer, qui sont les loyers des agences).
-- ─────────────────────────────────────────────────────────────
create table public.paiements_abonnement (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  montant numeric(10, 2) not null check (montant > 0 and montant <= 100000),
  devise text not null default 'USD' check (devise in ('USD', 'CDF')),
  fournisseur text not null default 'manuel' check (fournisseur in ('manuel', 'chariow', 'moneroo', 'pawapay')),
  reference text not null unique check (char_length(reference) between 2 and 80),
  statut text not null default 'a_verifier' check (statut in ('a_verifier', 'confirme', 'rejete')),
  plan text not null default 'pro' check (plan in ('pro')),
  jours integer not null default 30 check (jours between 1 and 366),
  recu_le timestamptz not null default now(),
  saisi_par uuid references auth.users (id) on delete set null,
  cree_le timestamptz not null default now()
);

create index paiements_abonnement_user_idx on public.paiements_abonnement (user_id, recu_le desc);
create index paiements_abonnement_date_idx on public.paiements_abonnement (recu_le desc);
create index paiements_abonnement_saisi_idx on public.paiements_abonnement (saisi_par);

alter table public.paiements_abonnement enable row level security;
revoke all on table public.paiements_abonnement from anon;
revoke insert, update, delete, truncate on table public.paiements_abonnement from authenticated;
grant select on table public.paiements_abonnement to authenticated;
create policy paiements_abonnement_select on public.paiements_abonnement for select to authenticated
  using ((select auth.uid()) = user_id);
create policy paiements_abonnement_insert on public.paiements_abonnement for insert to authenticated with check (false);
create policy paiements_abonnement_update on public.paiements_abonnement for update to authenticated using (false);
create policy paiements_abonnement_delete on public.paiements_abonnement for delete to authenticated using (false);

-- ─────────────────────────────────────────────────────────────
-- Plan effectif : un abonnement « pro » expiré ou suspendu redevient « gratuit ».
-- ─────────────────────────────────────────────────────────────
create function public.plan_courant()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select case
              when a.etat = 'suspendu' then 'gratuit'
              when a.plan = 'pro' and a.fin_periode > now() then 'pro'
              when a.etat = 'essai' and a.essai_fin > now() then 'pro'
              else 'gratuit'
            end
       from public.abonnements a
      where a.user_id = public.agence_courante()),
    (select p.plan from public.profils p where p.user_id = public.agence_courante()),
    'gratuit'
  );
$$;

revoke execute on function public.plan_courant() from public, anon;
grant execute on function public.plan_courant() to authenticated;

-- État affiché dans l'admin : essai, actif, expire_bientot (≤ 7 jours), expire, inactif.
create function public.etat_abonnement(p_plan text, p_etat text, p_essai_fin timestamptz, p_fin timestamptz)
returns text
language sql
stable
set search_path = ''
as $$
  select case
    when p_etat = 'suspendu' then 'inactif'
    when p_etat = 'essai' and p_essai_fin > now() then 'essai'
    when p_plan = 'pro' and p_fin > now() + interval '7 days' then 'actif'
    when p_plan = 'pro' and p_fin > now() then 'expire_bientot'
    when p_plan = 'pro' and p_fin is not null then 'expire'
    when p_etat = 'essai' and p_essai_fin is not null then 'expire'
    else 'inactif'
  end;
$$;

revoke execute on function public.etat_abonnement(text, text, timestamptz, timestamptz) from public, anon;

-- ─────────────────────────────────────────────────────────────
-- Garde commune à toutes les fonctions admin.
-- ─────────────────────────────────────────────────────────────
create function public.exiger_admin()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.est_admin() then
    raise exception 'acces_refuse' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;

revoke execute on function public.exiger_admin() from public, anon, authenticated;

-- ─────────────────────────────────────────────────────────────
-- Lectures admin
-- ─────────────────────────────────────────────────────────────
create function public.admin_utilisateurs(p_id uuid default null)
returns table (
  id uuid,
  email text,
  telephone text,
  nom_agence text,
  ville text,
  inscrit_le timestamptz,
  email_confirme boolean,
  derniere_connexion timestamptz,
  derniere_activite timestamptz,
  plan text,
  etat text,
  essai_fin timestamptz,
  fin_periode timestamptz,
  motif_suspension text,
  membre_de uuid,
  nb_biens bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  perform public.exiger_admin();
  return query
  select u.id,
         u.email::text,
         coalesce(p.telephone, nullif(u.phone, '')::text),
         p.nom_agence,
         p.ville,
         u.created_at,
         u.email_confirmed_at is not null,
         u.last_sign_in_at,
         p.derniere_activite,
         coalesce(a.plan, p.plan, 'gratuit'),
         public.etat_abonnement(coalesce(a.plan, p.plan, 'gratuit'), a.etat, a.essai_fin, a.fin_periode),
         a.essai_fin,
         a.fin_periode,
         a.motif_suspension,
         m.agence_id,
         (select count(*) from public.biens b where b.user_id = u.id)
    from auth.users u
    left join public.profils p on p.user_id = u.id
    left join public.abonnements a on a.user_id = u.id
    left join public.membres m on m.membre_id = u.id
   where p_id is null or u.id = p_id
   order by u.created_at desc;
end;
$$;

create function public.admin_usage(p_id uuid)
returns table (
  biens bigint,
  baux_actifs bigint,
  locataires bigint,
  proprietaires bigint,
  encaissements bigint,
  dernier_encaissement date,
  membres bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  perform public.exiger_admin();
  return query
  select (select count(*) from public.biens x where x.user_id = p_id),
         (select count(*) from public.baux x where x.user_id = p_id and (x.fin is null or x.fin >= current_date)),
         (select count(*) from public.locataires x where x.user_id = p_id),
         (select count(*) from public.proprietaires x where x.user_id = p_id),
         (select count(*) from public.paiements_loyer x where x.user_id = p_id),
         (select max(x.paye_le) from public.paiements_loyer x where x.user_id = p_id),
         (select count(*) from public.membres x where x.agence_id = p_id);
end;
$$;

create function public.admin_paiements(p_id uuid default null)
returns table (
  id uuid,
  user_id uuid,
  email text,
  nom_agence text,
  montant numeric,
  devise text,
  fournisseur text,
  reference text,
  statut text,
  jours integer,
  recu_le timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  perform public.exiger_admin();
  return query
  select pa.id, pa.user_id, u.email::text, p.nom_agence, pa.montant, pa.devise, pa.fournisseur,
         pa.reference, pa.statut, pa.jours, pa.recu_le
    from public.paiements_abonnement pa
    left join auth.users u on u.id = pa.user_id
    left join public.profils p on p.user_id = pa.user_id
   where p_id is null or pa.user_id = p_id
   order by pa.recu_le desc;
end;
$$;

create function public.admin_journal(p_cible uuid default null, p_limite integer default 500)
returns table (
  id bigint,
  admin_email text,
  action text,
  cible uuid,
  cible_email text,
  cible_agence text,
  details jsonb,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  perform public.exiger_admin();
  return query
  select j.id, ua.email::text, j.action, j.cible, uc.email::text, p.nom_agence, j.details, j.created_at
    from public.journal_admin j
    left join auth.users ua on ua.id = j.admin_id
    left join auth.users uc on uc.id = j.cible
    left join public.profils p on p.user_id = j.cible
   where p_cible is null or j.cible = p_cible
   order by j.created_at desc
   limit least(greatest(p_limite, 1), 2000);
end;
$$;

-- ─────────────────────────────────────────────────────────────
-- Actions admin : chacune vérifie est_admin() et écrit une ligne dans journal_admin.
-- ─────────────────────────────────────────────────────────────

-- Activer 30 jours après un paiement reçu (référence obligatoire et unique).
create function public.admin_activer(p_id uuid, p_reference text, p_montant numeric default 49, p_devise text default 'USD')
returns timestamptz
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_admin uuid := public.exiger_admin();
  v_ref text := trim(coalesce(p_reference, ''));
  v_fin timestamptz;
begin
  if not exists (select 1 from auth.users u where u.id = p_id) then
    raise exception 'compte_introuvable' using errcode = 'P0002';
  end if;
  if char_length(v_ref) < 2 or char_length(v_ref) > 80 then
    raise exception 'reference_invalide' using errcode = '22023';
  end if;

  insert into public.paiements_abonnement (user_id, montant, devise, fournisseur, reference, statut, jours, saisi_par)
  values (p_id, p_montant, p_devise, 'manuel', v_ref, 'confirme', 30, v_admin);

  insert into public.abonnements as a (user_id, plan, etat, fin_periode)
  values (p_id, 'pro', 'actif', now() + interval '30 days')
  on conflict (user_id) do update
     set plan = 'pro',
         etat = 'actif',
         motif_suspension = null,
         fin_periode = greatest(now(), coalesce(a.fin_periode, now())) + interval '30 days',
         maj_le = now()
  returning a.fin_periode into v_fin;

  update public.profils set plan = 'pro' where user_id = p_id;

  insert into public.journal_admin (admin_id, action, cible, details)
  values (v_admin, 'activer', p_id,
          jsonb_build_object('reference', v_ref, 'montant', p_montant, 'devise', p_devise, 'jours', 30, 'fin_periode', v_fin));
  return v_fin;
end;
$$;

-- Prolonger de 30 jours (geste commercial, sans paiement).
create function public.admin_prolonger(p_id uuid)
returns timestamptz
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_admin uuid := public.exiger_admin();
  v_avant timestamptz;
  v_fin timestamptz;
begin
  if not exists (select 1 from auth.users u where u.id = p_id) then
    raise exception 'compte_introuvable' using errcode = 'P0002';
  end if;
  select a.fin_periode into v_avant from public.abonnements a where a.user_id = p_id;

  insert into public.abonnements as a (user_id, plan, etat, fin_periode)
  values (p_id, 'pro', 'actif', now() + interval '30 days')
  on conflict (user_id) do update
     set plan = 'pro',
         etat = 'actif',
         motif_suspension = null,
         fin_periode = greatest(now(), coalesce(a.fin_periode, now())) + interval '30 days',
         maj_le = now()
  returning a.fin_periode into v_fin;

  update public.profils set plan = 'pro' where user_id = p_id;

  insert into public.journal_admin (admin_id, action, cible, details)
  values (v_admin, 'prolonger', p_id, jsonb_build_object('jours', 30, 'avant', v_avant, 'fin_periode', v_fin));
  return v_fin;
end;
$$;

create function public.admin_changer_plan(p_id uuid, p_plan text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_admin uuid := public.exiger_admin();
  v_avant text;
begin
  if p_plan not in ('gratuit', 'pro') then
    raise exception 'plan_invalide' using errcode = '22023';
  end if;
  if not exists (select 1 from auth.users u where u.id = p_id) then
    raise exception 'compte_introuvable' using errcode = 'P0002';
  end if;
  select coalesce(a.plan, p.plan) into v_avant
    from public.profils p left join public.abonnements a on a.user_id = p.user_id
   where p.user_id = p_id;

  insert into public.abonnements as a (user_id, plan, etat)
  values (p_id, p_plan, 'actif')
  on conflict (user_id) do update set plan = p_plan, maj_le = now();

  update public.profils set plan = p_plan where user_id = p_id;

  insert into public.journal_admin (admin_id, action, cible, details)
  values (v_admin, 'changer_plan', p_id, jsonb_build_object('avant', v_avant, 'apres', p_plan));
end;
$$;

create function public.admin_suspendre(p_id uuid, p_motif text default null)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_admin uuid := public.exiger_admin();
  v_motif text := nullif(left(trim(coalesce(p_motif, '')), 300), '');
begin
  if not exists (select 1 from auth.users u where u.id = p_id) then
    raise exception 'compte_introuvable' using errcode = 'P0002';
  end if;
  if p_id = v_admin then
    raise exception 'auto_suspension' using errcode = '22023';
  end if;

  insert into public.abonnements as a (user_id, plan, etat, motif_suspension)
  values (p_id, 'gratuit', 'suspendu', v_motif)
  on conflict (user_id) do update set etat = 'suspendu', motif_suspension = v_motif, maj_le = now();

  update public.profils set plan = 'gratuit' where user_id = p_id;

  insert into public.journal_admin (admin_id, action, cible, details)
  values (v_admin, 'suspendre', p_id, jsonb_build_object('motif', v_motif));
end;
$$;

-- Valider ou rejeter un paiement reçu (ex. : remonté plus tard par Chariow ou Moneroo).
create function public.admin_traiter_paiement(p_paiement uuid, p_valider boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_admin uuid := public.exiger_admin();
  v_p public.paiements_abonnement;
begin
  select * into v_p from public.paiements_abonnement where id = p_paiement for update;
  if not found then
    raise exception 'paiement_introuvable' using errcode = 'P0002';
  end if;
  if v_p.statut <> 'a_verifier' then
    raise exception 'deja_traite' using errcode = '22023';
  end if;

  update public.paiements_abonnement
     set statut = case when p_valider then 'confirme' else 'rejete' end
   where id = p_paiement;

  if p_valider then
    insert into public.abonnements as a (user_id, plan, etat, fin_periode)
    values (v_p.user_id, 'pro', 'actif', now() + make_interval(days => v_p.jours))
    on conflict (user_id) do update
       set plan = 'pro', etat = 'actif', motif_suspension = null,
           fin_periode = greatest(now(), coalesce(a.fin_periode, now())) + make_interval(days => v_p.jours),
           maj_le = now();
    update public.profils set plan = 'pro' where user_id = v_p.user_id;
  end if;

  insert into public.journal_admin (admin_id, action, cible, details)
  values (v_admin, case when p_valider then 'valider_paiement' else 'rejeter_paiement' end, v_p.user_id,
          jsonb_build_object('reference', v_p.reference, 'montant', v_p.montant, 'devise', v_p.devise));
end;
$$;

-- Droits : jamais anon ; authenticated peut appeler, la garde interne refuse les non-admins.
do $$
declare
  f text;
begin
  foreach f in array array[
    'public.admin_utilisateurs(uuid)',
    'public.admin_usage(uuid)',
    'public.admin_paiements(uuid)',
    'public.admin_journal(uuid, integer)',
    'public.admin_activer(uuid, text, numeric, text)',
    'public.admin_prolonger(uuid)',
    'public.admin_changer_plan(uuid, text)',
    'public.admin_suspendre(uuid, text)',
    'public.admin_traiter_paiement(uuid, boolean)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end;
$$;
