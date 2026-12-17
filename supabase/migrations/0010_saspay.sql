-- 0010 · Paiement des abonnements par SaSPay (Mobile Money et carte, page de paiement hébergée).
-- Principe : aucune clé secrète Supabase. Le webhook SaSPay est signé (HMAC-SHA256) ; la signature
-- est vérifiée ICI, dans la base, avec le secret de signature rangé dans Supabase Vault sous le nom
-- « saspay_webhook_secret ». Sans signature valide, rien ne change.
-- Un paiement réussi crée une ligne dans paiements_abonnement (fournisseur 'saspay', statut 'confirme')
-- et prolonge l'abonnement de 30 jours, exactement comme admin_activer (0009).

-- ─────────────────────────────────────────────────────────────
-- Nouveau fournisseur
-- ─────────────────────────────────────────────────────────────
alter table public.paiements_abonnement drop constraint paiements_abonnement_fournisseur_check;
alter table public.paiements_abonnement add constraint paiements_abonnement_fournisseur_check
  check (fournisseur in ('manuel', 'chariow', 'moneroo', 'pawapay', 'saspay'));

-- ─────────────────────────────────────────────────────────────
-- Sessions de paiement ouvertes chez SaSPay (une par clic sur « Payer »).
-- user_id = l'agence (compte titulaire). Lecture par l'agence ; écriture seulement par les fonctions.
-- ─────────────────────────────────────────────────────────────
create table public.sessions_saspay (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  ouverte_par uuid references auth.users (id) on delete set null,
  montant numeric(10, 2) not null check (montant > 0 and montant <= 100000),
  devise text not null check (devise in ('USD', 'CDF')),
  jours integer not null default 30 check (jours between 1 and 366),
  statut text not null default 'en_attente' check (statut in ('en_attente', 'payee')),
  transaction_id text check (char_length(transaction_id) <= 80),
  reference text check (char_length(reference) <= 80),
  cree_le timestamptz not null default now(),
  payee_le timestamptz
);

create index sessions_saspay_user_idx on public.sessions_saspay (user_id, cree_le desc);
create index sessions_saspay_attente_idx on public.sessions_saspay (cree_le desc) where statut = 'en_attente';
create index sessions_saspay_ouverte_par_idx on public.sessions_saspay (ouverte_par);

alter table public.sessions_saspay enable row level security;
revoke all on table public.sessions_saspay from anon;
revoke insert, update, delete, truncate on table public.sessions_saspay from authenticated;
grant select on table public.sessions_saspay to authenticated;
create policy sessions_saspay_select on public.sessions_saspay for select to authenticated
  using (user_id = (select public.agence_courante()));
create policy sessions_saspay_insert on public.sessions_saspay for insert to authenticated with check (false);
create policy sessions_saspay_update on public.sessions_saspay for update to authenticated using (false);
create policy sessions_saspay_delete on public.sessions_saspay for delete to authenticated using (false);

-- ─────────────────────────────────────────────────────────────
-- Enregistrer la session que le serveur vient d'ouvrir chez SaSPay (gérants seulement).
-- Une session inventée ne sert à rien : seul un webhook signé par SaSPay la marque payée.
-- ─────────────────────────────────────────────────────────────
create function public.saspay_enregistrer_session(p_session uuid, p_montant numeric, p_devise text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_agence uuid := public.agence_courante();
begin
  if auth.uid() is null or not public.est_gerant() then
    raise exception 'acces_refuse' using errcode = '42501';
  end if;
  if (select count(*) from public.sessions_saspay s
       where s.user_id = v_agence and s.cree_le > now() - interval '1 hour') >= 10 then
    raise exception 'trop_de_sessions' using errcode = '54000';
  end if;
  insert into public.sessions_saspay (id, user_id, ouverte_par, montant, devise)
  values (p_session, v_agence, auth.uid(), p_montant, p_devise);
end;
$$;

revoke execute on function public.saspay_enregistrer_session(uuid, numeric, text) from public, anon;
grant execute on function public.saspay_enregistrer_session(uuid, numeric, text) to authenticated;

-- ─────────────────────────────────────────────────────────────
-- Vérification de la signature (interne, jamais appelable directement).
-- Chaîne signée : « horodatage.corps brut » ; HMAC-SHA256, hexadécimal minuscule ; ±300 s.
-- ─────────────────────────────────────────────────────────────
create function public.saspay_lire_webhook(p_corps text, p_horodatage text, p_signature text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_secret text;
  v_attendue text;
begin
  if p_corps is null or octet_length(p_corps) > 65536
     or p_horodatage is null or p_horodatage !~ '^[0-9]{9,12}$'
     or p_signature is null or p_signature !~* '^[0-9a-f]{64}$' then
    raise exception 'signature_invalide' using errcode = '28000';
  end if;
  if abs(extract(epoch from now()) - p_horodatage::bigint) > 300 then
    raise exception 'horodatage_perime' using errcode = '28000';
  end if;

  select ds.decrypted_secret into v_secret
    from vault.decrypted_secrets ds
   where ds.name = 'saspay_webhook_secret'
   limit 1;
  if v_secret is null or char_length(v_secret) < 8 then
    raise exception 'secret_absent' using errcode = '55000';
  end if;

  v_attendue := encode(
    extensions.hmac(convert_to(p_horodatage || '.' || p_corps, 'UTF8'), convert_to(v_secret, 'UTF8'), 'sha256'),
    'hex');
  -- Comparaison des empreintes (et non des chaînes) pour ne rien révéler par le temps de réponse.
  if extensions.digest(lower(p_signature), 'sha256') <> extensions.digest(v_attendue, 'sha256') then
    raise exception 'signature_invalide' using errcode = '28000';
  end if;

  return p_corps::jsonb;
end;
$$;

revoke execute on function public.saspay_lire_webhook(text, text, text) from public, anon, authenticated;

-- ─────────────────────────────────────────────────────────────
-- Sessions encore en attente (7 derniers jours), pour que le serveur retrouve laquelle
-- correspond à la transaction annoncée. Exige un webhook signé.
-- ─────────────────────────────────────────────────────────────
create function public.saspay_sessions_en_attente(p_corps text, p_horodatage text, p_signature text)
returns setof uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.saspay_lire_webhook(p_corps, p_horodatage, p_signature);
  return query
  select s.id
    from public.sessions_saspay s
   where s.statut = 'en_attente'
     and s.cree_le > now() - interval '7 days'
   order by s.cree_le desc
   limit 50;
end;
$$;

-- ─────────────────────────────────────────────────────────────
-- Traiter un webhook signé. p_session : la session que le serveur a rattachée à la transaction
-- (après l'avoir vérifiée auprès de l'API SaSPay). Idempotent : un même paiement ne compte qu'une fois.
-- Renvoie : test_ok, ignore, session_inconnue, montant_different, a_verifier, deja_traite, active.
-- ─────────────────────────────────────────────────────────────
create function public.saspay_traiter(p_corps text, p_horodatage text, p_signature text, p_session uuid default null)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_evt jsonb := public.saspay_lire_webhook(p_corps, p_horodatage, p_signature);
  v_data jsonb := coalesce(v_evt -> 'data', '{}'::jsonb);
  v_s public.sessions_saspay;
  v_ref text;
  v_montant numeric;
  v_devise text;
  v_paiement uuid;
begin
  if v_evt ->> 'event' = 'webhook.test' then
    return 'test_ok';
  end if;
  if v_evt ->> 'event' is distinct from 'transaction.success'
     or v_data ->> 'status' is distinct from 'SUCCESS'
     or p_session is null then
    return 'ignore';
  end if;

  select * into v_s from public.sessions_saspay where id = p_session for update;
  if not found then
    return 'session_inconnue';
  end if;

  v_ref := left('saspay:' || coalesce(nullif(v_data ->> 'reference', ''), v_data ->> 'id'), 80);
  if v_s.statut = 'payee' then
    return 'deja_traite';
  end if;

  begin
    v_montant := (v_data ->> 'amount')::numeric;
  exception when others then
    v_montant := null;
  end;
  v_devise := upper(coalesce(v_data ->> 'currency', ''));
  if v_montant is null or v_montant <> v_s.montant or v_devise <> v_s.devise then
    -- Montant ou devise inattendus : on garde la trace, l'admin valide ou rejette (« À traiter »).
    if v_montant is null or v_montant <= 0 or v_montant > 100000 or v_devise not in ('USD', 'CDF') then
      return 'montant_different';
    end if;
    insert into public.paiements_abonnement (user_id, montant, devise, fournisseur, reference, statut, jours, recu_le)
    values (v_s.user_id, v_montant, v_devise, 'saspay', v_ref, 'a_verifier', v_s.jours, now())
    on conflict (reference) do nothing;
    update public.sessions_saspay
       set statut = 'payee', payee_le = now(),
           transaction_id = left(v_data ->> 'id', 80), reference = v_ref
     where id = v_s.id;
    return 'a_verifier';
  end if;

  insert into public.paiements_abonnement (user_id, montant, devise, fournisseur, reference, statut, jours, recu_le)
  values (v_s.user_id, v_s.montant, v_s.devise, 'saspay', v_ref, 'confirme', v_s.jours, now())
  on conflict (reference) do nothing
  returning id into v_paiement;

  update public.sessions_saspay
     set statut = 'payee', payee_le = now(),
         transaction_id = left(v_data ->> 'id', 80), reference = v_ref
   where id = v_s.id;

  if v_paiement is null then
    return 'deja_traite';
  end if;

  insert into public.abonnements as a (user_id, plan, etat, fin_periode)
  values (v_s.user_id, 'pro', 'actif', now() + make_interval(days => v_s.jours))
  on conflict (user_id) do update
     set plan = 'pro',
         etat = 'actif',
         motif_suspension = null,
         fin_periode = greatest(now(), coalesce(a.fin_periode, now())) + make_interval(days => v_s.jours),
         maj_le = now();

  update public.profils set plan = 'pro' where user_id = v_s.user_id;
  return 'active';
end;
$$;

-- Le webhook arrive sans session utilisateur : rôle anon, protégé par la signature.
revoke execute on function public.saspay_sessions_en_attente(text, text, text) from public, authenticated;
grant execute on function public.saspay_sessions_en_attente(text, text, text) to anon;
revoke execute on function public.saspay_traiter(text, text, text, uuid) from public, authenticated;
grant execute on function public.saspay_traiter(text, text, text, uuid) to anon;
