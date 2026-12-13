-- 0008 · Rouvrir un lien d'invitation déjà utilisé quand on est déjà membre : « déjà dans l'équipe », pas « lien invalide ».

create or replace function public.rejoindre_agence(p_jeton text)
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
  -- Déjà dans cette agence (lien rouvert après l'avoir utilisé) : on le dit.
  if found and exists (select 1 from public.membres m where m.membre_id = auth.uid() and m.agence_id = v_inv.user_id) then
    return 'deja_ici';
  end if;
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
