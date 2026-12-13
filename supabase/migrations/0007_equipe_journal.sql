-- 0007 · Équipe et journal des actions.
-- Une agence = le compte qui l'a créée (son user_id porte toutes les lignes).
-- Des membres (gérants ou agents) la rejoignent par invitation et travaillent sur ces mêmes lignes.
-- Pour un compte sans équipe, rien ne change : agence_courante() = auth.uid().

-- ─────────────────────────────────────────────────────────────
-- Membres
-- ─────────────────────────────────────────────────────────────
create table public.membres (
  id uuid primary key default gen_random_uuid(),
  agence_id uuid not null references auth.users (id) on delete cascade,
  -- Un compte ne rejoint qu'une seule agence
  membre_id uuid not null unique references auth.users (id) on delete cascade,
  role text not null default 'agent' check (role in ('gerant', 'agent')),
  email text not null check (char_length(email) <= 254),
  cree_le timestamptz not null default now(),
  check (agence_id <> membre_id)
);

create index membres_agence_idx on public.membres (agence_id);

-- L'agence du compte connecté : celle qu'il a rejointe, sinon la sienne.
create function public.agence_courante()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select m.agence_id from public.membres m where m.membre_id = auth.uid()),
    auth.uid()
  );
$$;

-- Gérant : le titulaire de l'agence, ou un membre gérant.
create function public.est_gerant()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and coalesce(
    (select m.role = 'gerant' from public.membres m where m.membre_id = auth.uid()),
    true
  );
$$;

revoke execute on function public.agence_courante() from public, anon;
revoke execute on function public.est_gerant() from public, anon;
grant execute on function public.agence_courante() to authenticated;
grant execute on function public.est_gerant() to authenticated;

alter table public.membres enable row level security;
revoke all on table public.membres from anon;
revoke insert, update on table public.membres from authenticated;
grant update (role) on table public.membres to authenticated;

create policy membres_select on public.membres for select to authenticated
  using (agence_id = (select public.agence_courante()));
-- Les membres sont ajoutés uniquement par rejoindre_agence() (security definer).
create policy membres_insert on public.membres for insert to authenticated
  with check (false);
create policy membres_update on public.membres for update to authenticated
  using (agence_id = (select public.agence_courante()) and (select public.est_gerant()))
  with check (agence_id = (select public.agence_courante()));
-- Un gérant retire un membre ; chacun peut quitter l'agence.
create policy membres_delete on public.membres for delete to authenticated
  using (
    (agence_id = (select public.agence_courante()) and (select public.est_gerant()))
    or membre_id = (select auth.uid())
  );

-- ─────────────────────────────────────────────────────────────
-- Invitations (lien secret, 7 jours, usage unique)
-- ─────────────────────────────────────────────────────────────
create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default public.agence_courante() references auth.users (id) on delete cascade,
  role text not null default 'agent' check (role in ('gerant', 'agent')),
  jeton text not null unique
    default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
    check (char_length(jeton) >= 32),
  expire_le timestamptz not null default now() + interval '7 days',
  utilisee_le timestamptz,
  cree_le timestamptz not null default now()
);

create index invitations_user_id_idx on public.invitations (user_id);

alter table public.invitations enable row level security;
revoke all on table public.invitations from anon;
revoke update on table public.invitations from authenticated;

create policy invitations_select on public.invitations for select to authenticated
  using (user_id = (select public.agence_courante()) and (select public.est_gerant()));
create policy invitations_insert on public.invitations for insert to authenticated
  with check (user_id = (select public.agence_courante()) and (select public.est_gerant()));
create policy invitations_update on public.invitations for update to authenticated
  using (false);
create policy invitations_delete on public.invitations for delete to authenticated
  using (user_id = (select public.agence_courante()) and (select public.est_gerant()));

-- Rejoindre une agence avec un lien d'invitation.
-- Refusé si le compte a déjà des biens à lui ou appartient déjà à une équipe.
create function public.rejoindre_agence(p_jeton text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_inv public.invitations%rowtype;
  v_email text;
begin
  if auth.uid() is null then
    return 'connexion';
  end if;
  select * into v_inv from public.invitations i
  where char_length(coalesce(p_jeton, '')) >= 32 and i.jeton = p_jeton
  for update;
  if not found or v_inv.utilisee_le is not null or v_inv.expire_le < now() then
    return 'invalide';
  end if;
  if v_inv.user_id = auth.uid() then
    return 'soi_meme';
  end if;
  if exists (select 1 from public.membres m where m.membre_id = auth.uid()) then
    return 'deja_membre';
  end if;
  if exists (select 1 from public.membres m where m.agence_id = auth.uid())
     or exists (select 1 from public.biens b where b.user_id = auth.uid()) then
    return 'compte_occupe';
  end if;
  select u.email into v_email from auth.users u where u.id = auth.uid();
  insert into public.membres (agence_id, membre_id, role, email)
  values (v_inv.user_id, auth.uid(), v_inv.role, coalesce(v_email, ''));
  update public.invitations set utilisee_le = now() where id = v_inv.id;
  return 'ok';
end;
$$;

revoke execute on function public.rejoindre_agence(text) from public, anon;
grant execute on function public.rejoindre_agence(text) to authenticated;

-- Nom de l'agence d'une invitation (affiché avant d'accepter).
create function public.invitation_agence(p_jeton text)
returns table (agence text, role text, valide boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select pf.nom_agence, i.role, (i.utilisee_le is null and i.expire_le >= now())
  from public.invitations i
  left join public.profils pf on pf.user_id = i.user_id
  where char_length(coalesce(p_jeton, '')) >= 32 and i.jeton = p_jeton;
$$;

revoke execute on function public.invitation_agence(text) from public, anon;
grant execute on function public.invitation_agence(text) to authenticated;

-- ─────────────────────────────────────────────────────────────
-- Les données de l'agence sont partagées par toute l'équipe.
-- Supprimer, gérer les bailleurs et l'agence : réservé aux gérants.
-- ─────────────────────────────────────────────────────────────
do $$
declare
  t text;
begin
  foreach t in array array['proprietaires', 'biens', 'locataires', 'baux', 'echeances', 'paiements_loyer', 'depenses']
  loop
    execute format('alter table public.%I alter column user_id set default public.agence_courante()', t);
    execute format('drop policy %I on public.%I', t || '_select', t);
    execute format('drop policy %I on public.%I', t || '_insert', t);
    execute format('drop policy %I on public.%I', t || '_update', t);
    execute format('drop policy %I on public.%I', t || '_delete', t);
    execute format(
      'create policy %I on public.%I for select to authenticated using (user_id = (select public.agence_courante()))',
      t || '_select', t);
    execute format(
      'create policy %I on public.%I for insert to authenticated with check (user_id = (select public.agence_courante()))',
      t || '_insert', t);
    execute format(
      'create policy %I on public.%I for update to authenticated using (user_id = (select public.agence_courante())%s) with check (user_id = (select public.agence_courante()))',
      t || '_update', t, case when t = 'proprietaires' then ' and (select public.est_gerant())' else '' end);
    execute format(
      'create policy %I on public.%I for delete to authenticated using (user_id = (select public.agence_courante()) and (select public.est_gerant()))',
      t || '_delete', t);
  end loop;
end;
$$;

-- Le profil de l'agence est lu par toute l'équipe, modifié par les gérants.
drop policy profils_select on public.profils;
drop policy profils_update on public.profils;
create policy profils_select on public.profils for select to authenticated
  using (user_id = (select auth.uid()) or user_id = (select public.agence_courante()));
create policy profils_update on public.profils for update to authenticated
  using (user_id = (select public.agence_courante()) and (select public.est_gerant()))
  with check (user_id = (select public.agence_courante()));

-- Les échéances se génèrent pour l'agence courante.
create or replace function public.generer_echeances(p_mois date)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_mois date := date_trunc('month', p_mois)::date;
  v_fin_mois date := (date_trunc('month', p_mois) + interval '1 month - 1 day')::date;
  v_agence uuid := (select public.agence_courante());
  v_crees integer;
begin
  if v_agence is null then
    return 0;
  end if;

  insert into public.echeances (user_id, bail_id, mois, montant_du, date_limite, devise)
  select b.user_id, b.id, v_mois, b.loyer_mensuel, v_mois + (b.jour_echeance - 1), b.devise
  from public.baux b
  where b.user_id = v_agence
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
-- Journal : qui a fait quoi, écrit par la base elle-même (jamais par l'application).
-- ─────────────────────────────────────────────────────────────
create table public.journal (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  auteur uuid references auth.users (id) on delete set null,
  auteur_email text,
  action text not null check (char_length(action) <= 40),
  detail text not null check (char_length(detail) <= 300),
  cree_le timestamptz not null default now()
);

create index journal_user_date_idx on public.journal (user_id, cree_le desc);
create index journal_auteur_idx on public.journal (auteur);

alter table public.journal enable row level security;
revoke all on table public.journal from anon;
revoke insert, update, delete on table public.journal from authenticated;

create policy journal_select on public.journal for select to authenticated
  using (user_id = (select public.agence_courante()) and (select public.est_gerant()));
create policy journal_insert on public.journal for insert to authenticated with check (false);
create policy journal_update on public.journal for update to authenticated using (false);
create policy journal_delete on public.journal for delete to authenticated using (false);

create function public.journaliser()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agence uuid;
  v_action text;
  v_detail text;
  v_email text;
  v_devise text;
  v_nom text;
begin
  select u.email into v_email from auth.users u where u.id = auth.uid();

  if tg_table_name = 'paiements_loyer' then
    select e.devise, l.nom_complet into v_devise, v_nom
    from public.echeances e
    join public.baux ba on ba.id = e.bail_id
    join public.locataires l on l.id = ba.locataire_id
    where e.id = coalesce(new.echeance_id, old.echeance_id);
    if tg_op = 'INSERT' then
      v_agence := new.user_id; v_action := 'encaissement';
      v_detail := format('%s %s de %s, quittance n° %s', new.montant, v_devise, v_nom, new.numero);
    elsif tg_op = 'DELETE' then
      v_agence := old.user_id; v_action := 'encaissement_supprime';
      v_detail := format('%s %s de %s, quittance n° %s', old.montant, v_devise, v_nom, old.numero);
    else
      v_agence := new.user_id; v_action := 'encaissement_modifie';
      v_detail := format('Quittance n° %s : %s → %s %s', new.numero, old.montant, new.montant, v_devise);
    end if;
  elsif tg_table_name = 'baux' then
    select l.nom_complet into v_nom from public.locataires l where l.id = coalesce(new.locataire_id, old.locataire_id);
    if tg_op = 'INSERT' then
      v_agence := new.user_id; v_action := 'bail';
      v_detail := format('Nouveau bail : %s, %s %s par mois', v_nom, new.loyer_mensuel, new.devise);
    elsif tg_op = 'UPDATE' and old.fin is null and new.fin is not null then
      v_agence := new.user_id; v_action := 'fin_bail';
      v_detail := format('Fin du bail de %s le %s', v_nom, to_char(new.fin, 'DD/MM/YYYY'));
    elsif tg_op = 'UPDATE' and old.garantie_restituee_le is null and new.garantie_restituee_le is not null then
      v_agence := new.user_id; v_action := 'garantie';
      v_detail := format('Garantie de %s restituée, %s %s retenus', v_nom, coalesce(new.garantie_retenue, 0), new.devise);
    else
      return null;
    end if;
  elsif tg_table_name = 'biens' then
    if tg_op = 'INSERT' then
      v_agence := new.user_id; v_action := 'bien'; v_detail := format('Bien ajouté : %s', new.nom);
    elsif tg_op = 'DELETE' then
      v_agence := old.user_id; v_action := 'bien_supprime'; v_detail := format('Bien supprimé : %s', old.nom);
    else
      return null;
    end if;
  elsif tg_table_name = 'depenses' then
    if tg_op = 'INSERT' then
      v_agence := new.user_id; v_action := 'charge';
      v_detail := format('Charge %s : %s %s', new.categorie, new.montant, new.devise);
    else
      v_agence := old.user_id; v_action := 'charge_supprimee';
      v_detail := format('Charge supprimée %s : %s %s', old.categorie, old.montant, old.devise);
    end if;
  elsif tg_table_name = 'membres' then
    if tg_op = 'INSERT' then
      v_agence := new.agence_id; v_action := 'membre'; v_detail := format('%s rejoint l''équipe (%s)', new.email, new.role);
    elsif tg_op = 'DELETE' then
      v_agence := old.agence_id; v_action := 'membre_retire'; v_detail := format('%s quitte l''équipe', old.email);
    else
      v_agence := new.agence_id; v_action := 'membre_role'; v_detail := format('%s devient %s', new.email, new.role);
    end if;
  else
    return null;
  end if;

  -- Une agence supprimée (cascade) ne journalise plus rien.
  if not exists (select 1 from auth.users u where u.id = v_agence) then
    return null;
  end if;

  insert into public.journal (user_id, auteur, auteur_email, action, detail)
  values (v_agence, auth.uid(), v_email, v_action, left(v_detail, 300));
  return null;
end;
$$;

revoke execute on function public.journaliser() from public, anon, authenticated;

create trigger journal_paiements after insert or update or delete on public.paiements_loyer
  for each row execute function public.journaliser();
create trigger journal_baux after insert or update on public.baux
  for each row execute function public.journaliser();
create trigger journal_biens after insert or delete on public.biens
  for each row execute function public.journaliser();
create trigger journal_depenses after insert or delete on public.depenses
  for each row execute function public.journaliser();
create trigger journal_membres after insert or update or delete on public.membres
  for each row execute function public.journaliser();
