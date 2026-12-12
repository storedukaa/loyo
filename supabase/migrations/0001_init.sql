-- 0001 · Profil de l'agence
-- Un compte = une agence. Chaque utilisateur a exactement un profil,
-- créé automatiquement à l'inscription.

create table public.profils (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique default auth.uid() references auth.users (id) on delete cascade,
  nom_agence text not null default 'Mon agence' check (char_length(nom_agence) between 2 and 80),
  -- Le plan n'est jamais modifiable par l'utilisateur lui-même (voir les droits plus bas).
  plan text not null default 'gratuit' check (plan in ('gratuit', 'pro')),
  cree_le timestamptz not null default now()
);

alter table public.profils enable row level security;

create policy "profils_select" on public.profils for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "profils_insert" on public.profils for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "profils_update" on public.profils for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "profils_delete" on public.profils for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Droits : personne d'anonyme ; l'utilisateur ne peut modifier que le nom de son agence.
revoke all on table public.profils from anon;
revoke update on table public.profils from authenticated;
grant update (nom_agence) on table public.profils to authenticated;

-- Création automatique du profil à l'inscription.
create or replace function public.creer_profil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profils (user_id, nom_agence)
  values (
    new.id,
    case
      when char_length(trim(coalesce(new.raw_user_meta_data ->> 'nom_agence', ''))) between 2 and 80
        then trim(new.raw_user_meta_data ->> 'nom_agence')
      else 'Mon agence'
    end
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

revoke execute on function public.creer_profil() from public, anon, authenticated;

create trigger a_l_inscription_creer_profil
  after insert on auth.users
  for each row execute function public.creer_profil();
