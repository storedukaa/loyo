-- Test d'isolation entre agences. Tout est annulé à la fin (raise exception).
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  c uuid := gen_random_uuid();
  v_invit text; v_res text;
  v_prop uuid; v_bien uuid; v_bien2 uuid; v_loc uuid; v_bail uuid; v_jeton text;
  v_locb uuid; n integer; r text := ''; v_quittance text; v_num integer;
  ok boolean;
  d uuid := gen_random_uuid(); dp uuid; db uuid; db2 uuid; dl uuid; dl2 uuid; etape text;
begin
  insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, created_at, updated_at)
  values
    (a, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'test-a@loyo.invalid', '{"nom_agence":"Agence A"}', now(), now()),
    (b, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'test-b@loyo.invalid', '{"nom_agence":"Agence B"}', now(), now()),
    (c, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'test-c@loyo.invalid', '{"nom_agence":"Agent C"}', now(), now());

  -- ── A crée ses données ──
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  insert into public.proprietaires (nom_complet, telephone) values ('Prop A', '+243810000901') returning id, jeton_rapport into v_prop, v_jeton;
  insert into public.biens (proprietaire_id, nom, quartier, type) values (v_prop, 'Villa A', 'Gombe', 'villa') returning id into v_bien;
  insert into public.biens (proprietaire_id, nom, quartier, type) values (v_prop, 'Studio libre A', 'Lemba', 'studio') returning id into v_bien2;
  insert into public.locataires (nom_complet, telephone) values ('Loc A', '+243810000902') returning id into v_loc;
  insert into public.baux (bien_id, locataire_id, loyer_mensuel, jour_echeance, debut) values (v_bien, v_loc, 150000, 5, '2026-01-01') returning id into v_bail;
  n := public.generer_echeances('2026-12-01');
  r := r || format(E'\nA · échéances créées : %s (attendu 1)', n);
  n := public.generer_echeances('2026-12-15');
  r := r || format(E'\nA · relance sans doublon : %s (attendu 0)', n);
  select count(*) into n from public.vue_echeances;
  r := r || format(E'\nA · voit ses échéances : %s (attendu 1)', n);
  insert into public.paiements_loyer (echeance_id, montant, moyen, taux_cdf)
    select id, 50000, 'especes_cdf', 2850 from public.echeances limit 1;
  insert into public.paiements_loyer (echeance_id, montant, moyen)
    select id, 25000, 'm_pesa' from public.echeances limit 1
    returning numero, jeton_quittance into v_num, v_quittance;
  r := r || format(E'\nA · numéro de la 2e quittance : %s (attendu 2)', v_num);
  insert into public.depenses (bien_id, categorie, montant, devise, faite_le) values (v_bien, 'gardiennage', 10000, 'USD', '2026-12-02');
  begin
    update public.paiements_loyer set numero = 99;
    ok := false;
  exception when insufficient_privilege then ok := true;
  end;
  r := r || format(E'\nA · modifier un numéro de quittance refusé : %s (attendu true)', ok);
  insert into public.invitations (role) values ('agent') returning jeton into v_invit;
  begin
    insert into public.profils (user_id, plan) values (a, 'pro');
    ok := false;
  exception when insufficient_privilege then ok := true;
  end;
  r := r || format(E'\nA · se donner le plan pro refusé : %s (attendu true)', ok);
  execute 'reset role';

  -- ── B essaie d'accéder aux données de A ──
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select (select count(*) from public.proprietaires) + (select count(*) from public.biens)
       + (select count(*) from public.locataires) + (select count(*) from public.baux)
       + (select count(*) from public.echeances) + (select count(*) from public.paiements_loyer)
       + (select count(*) from public.vue_echeances) + (select count(*) from public.profils where user_id = a)
       + (select count(*) from public.depenses)
    into n;
  r := r || format(E'\nB · lignes de A vues : %s (attendu 0)', n);
  update public.biens set nom = 'Piraté' where id = v_bien;
  get diagnostics n = row_count;
  r := r || format(E'\nB · lignes de A modifiées : %s (attendu 0)', n);
  delete from public.biens where id = v_bien;
  get diagnostics n = row_count;
  r := r || format(E'\nB · lignes de A supprimées : %s (attendu 0)', n);
  insert into public.locataires (nom_complet, telephone) values ('Loc B', '+243810000903') returning id into v_locb;
  begin
    insert into public.baux (bien_id, locataire_id, loyer_mensuel, debut) values (v_bien2, v_locb, 1000, '2026-01-01');
    ok := false;
  exception when foreign_key_violation then ok := true;
  end;
  r := r || format(E'\nB · bail sur le bien de A refusé : %s (attendu true)', ok);
  begin
    insert into public.biens (user_id, proprietaire_id, nom, quartier, type) values (a, v_prop, 'Intrus', 'Limete', 'studio');
    ok := false;
  exception when insufficient_privilege then ok := true;
  end;
  r := r || format(E'\nB · écrire au nom de A refusé : %s (attendu true)', ok);
  begin
    insert into public.depenses (bien_id, categorie, montant) values (v_bien, 'autre', 1);
    ok := false;
  exception when foreign_key_violation then ok := true;
  end;
  r := r || format(E'\nB · charge sur le bien de A refusée : %s (attendu true)', ok);
  n := public.generer_echeances('2026-12-01');
  r := r || format(E'\nB · échéances générées pour lui : %s (attendu 0)', n);
  execute 'reset role';

  -- ── B essaie d'utiliser l'invitation de A (B a déjà ses données) ──
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select count(*) into n from public.invitations;
  r := r || format(E'\nB · invitations de A vues : %s (attendu 0)', n);
  execute 'reset role';

  -- ── C rejoint A comme agent ──
  perform set_config('request.jwt.claims', json_build_object('sub', c, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  v_res := public.rejoindre_agence(v_invit);
  r := r || format(E'\nC · rejoindre A : %s (attendu ok)', v_res);
  v_res := public.rejoindre_agence(v_invit);
  r := r || format(E'\nC · réutiliser le lien : %s (attendu deja_ici)', v_res);
  select count(*) into n from public.biens;
  r := r || format(E'\nC · voit les biens de A : %s (attendu 2)', n);
  insert into public.paiements_loyer (echeance_id, montant, moyen) select id, 1000, 'airtel_money' from public.echeances limit 1;
  get diagnostics n = row_count;
  r := r || format(E'\nC · encaisse pour A : %s (attendu 1)', n);
  delete from public.biens where id = v_bien2;
  get diagnostics n = row_count;
  r := r || format(E'\nC (agent) · supprime un bien : %s (attendu 0)', n);
  update public.proprietaires set nom_complet = 'Changé' where id = v_prop;
  get diagnostics n = row_count;
  r := r || format(E'\nC (agent) · modifie un bailleur : %s (attendu 0)', n);
  select count(*) into n from public.journal;
  r := r || format(E'\nC (agent) · lit le journal : %s (attendu 0)', n);
  begin
    insert into public.invitations (role) values ('gerant');
    ok := false;
  exception when insufficient_privilege then ok := true;
  end;
  r := r || format(E'\nC (agent) · crée une invitation refusé : %s (attendu true)', ok);
  execute 'reset role';

  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select count(*) into n from public.journal;
  r := r || format(E'\nA · lignes du journal : %s (attendu au moins 6)', n);
  r := r || format(E'\nA · dernier geste de C : %s', (select detail || ' par ' || auteur_email from public.journal where auteur = c order by id desc limit 1));
  execute 'reset role';

  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select (select count(*) from public.journal) + (select count(*) from public.membres) into n;
  r := r || format(E'\nB · journal et membres de A vus : %s (attendu 0)', n);
  execute 'reset role';

  -- ── anon et le rapport ──
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  execute 'set local role anon';
  select count(*) into n from public.rapport_proprietaire(v_jeton, '2026-12-01');
  r := r || format(E'\nanon · bon jeton, biens du rapport : %s (attendu 2)', n);
  r := r || format(E'\nanon · contenu : %s', (select string_agg(row(x.*)::text, ' ; ') from public.rapport_proprietaire(v_jeton, '2026-12-01') x));
  select count(*) into n from public.quittance(v_quittance);
  r := r || format(E'\nanon · bonne quittance : %s (attendu 1)', n);
  r := r || format(E'\nanon · quittance : %s', (select row(x.numero, x.montant, x.total_paye, x.montant_du)::text from public.quittance(v_quittance) x));
  select count(*) into n from public.quittance(repeat('0', 64));
  r := r || format(E'\nanon · mauvaise quittance : %s (attendu 0)', n);
  r := r || format(E'\nanon · reversement : %s (attendu encaissé 75000 avec un paiement daté du jour, charges 10000)',
    (select string_agg(row(x.*)::text, ' ; ') from public.reversement_proprietaire(v_jeton, current_date) x));
  select count(*) into n from public.rapport_proprietaire(repeat('0', 64), '2026-12-01');
  r := r || format(E'\nanon · mauvais jeton : %s (attendu 0)', n);
  select count(*) into n from public.rapport_proprietaire(left(v_jeton, 20), '2026-12-01');
  r := r || format(E'\nanon · jeton trop court : %s (attendu 0)', n);
  begin
    select count(*) into n from public.biens;
    r := r || format(E'\nanon · lecture directe des biens : %s ligne(s)', n);
  exception when insufficient_privilege then
    r := r || E'\nanon · lecture directe des biens : refusée (attendu)';
  end;
  begin
    n := public.generer_echeances('2026-12-01');
    r := r || E'\nanon · generer_echeances : autorisée (PROBLÈME)';
  exception when insufficient_privilege then
    r := r || E'\nanon · generer_echeances : refusée (attendu)';
  end;
  execute 'reset role';

  -- ── Rejeu du chargement de l'exemple (agence D) ──
  insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, created_at, updated_at)
  values (d, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'test-d@loyo.invalid', '{"nom_agence":"Agence D"}', now(), now());
  perform set_config('request.jwt.claims', json_build_object('sub', d, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    etape := 'proprietaires';
    insert into public.proprietaires (nom_complet, telephone, pays, commission_pct) values ('Christine Kabamba', '+27820000001', 'Afrique du Sud', 8) returning id into dp;
    etape := 'biens';
    insert into public.biens (nom, quartier, type, proprietaire_id) values ('Villa Ma Campagne', 'Ngaliema', 'villa', dp) returning id into db;
    insert into public.biens (nom, quartier, type, proprietaire_id) values ('Studio Bandal', 'Bandalungwa', 'studio', dp) returning id into db2;
    etape := 'locataires';
    insert into public.locataires (nom_complet, telephone) values ('Grâce Mbuyi', '+243810000002') returning id into dl;
    insert into public.locataires (nom_complet, telephone) values ('Bienvenu Kabongo', '+243810000008') returning id into dl2;
    etape := 'baux';
    insert into public.baux (bien_id, locataire_id, loyer_mensuel, jour_echeance, debut, devise, garantie_montant, garantie_recue_le)
      values (db, dl, 1500, 5, '2025-10-01', 'USD', 4500, '2025-10-01');
    etape := 'bail terminé';
    insert into public.baux (bien_id, locataire_id, loyer_mensuel, jour_echeance, debut, fin, devise, garantie_montant, garantie_recue_le)
      values (db2, dl2, 300, 5, '2025-10-01', '2026-11-28', 'USD', 900, '2025-10-01');
    etape := 'depenses';
    insert into public.depenses (bien_id, categorie, libelle, montant, devise, faite_le)
      values (db, 'gardiennage', 'Gardien', 150, 'USD', '2026-12-01'), (db, 'electricite', 'SNEL', 95000, 'CDF', '2026-11-15');
    etape := 'echeances';
    perform public.generer_echeances('2026-10-01');
    perform public.generer_echeances('2026-11-01');
    perform public.generer_echeances('2026-12-01');
    etape := 'paiements';
    insert into public.paiements_loyer (echeance_id, montant, paye_le, moyen, taux_cdf, note)
      select id, montant_du, date_limite, 'm_pesa', 2850, null from public.echeances where mois < '2026-12-01';
    select count(*) into n from public.paiements_loyer;
    r := r || format(E'\nD · exemple rejoué sans erreur, %s paiements', n);
  exception when others then
    r := r || format(E'\nD · exemple ÉCHOUE à l''étape %s : %s', etape, sqlerrm);
  end;
  execute 'reset role';

  -- ── État du compte de test E2E ──
  select format('proprietaires %s, biens %s, locataires %s, baux %s, echeances %s, paiements %s',
    (select count(*) from public.proprietaires where user_id = 'd0253478-ba9a-4a14-acfe-44d872b1bed9'),
    (select count(*) from public.biens where user_id = 'd0253478-ba9a-4a14-acfe-44d872b1bed9'),
    (select count(*) from public.locataires where user_id = 'd0253478-ba9a-4a14-acfe-44d872b1bed9'),
    (select count(*) from public.baux where user_id = 'd0253478-ba9a-4a14-acfe-44d872b1bed9'),
    (select count(*) from public.echeances where user_id = 'd0253478-ba9a-4a14-acfe-44d872b1bed9'),
    (select count(*) from public.paiements_loyer where user_id = 'd0253478-ba9a-4a14-acfe-44d872b1bed9')) into v_res;
  r := r || E'\nCompte E2E · ' || v_res;

  raise exception 'RÉSULTATS (tout est annulé) :%', r;
end;
$$;
