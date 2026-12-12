-- 0004 · Revue de sécurité : le plan d'une agence ne doit jamais être choisi par elle-même.
-- Sans ce correctif, une agence pouvait supprimer son profil puis le recréer avec plan = 'pro'.
-- Le profil est créé uniquement par le déclencheur d'inscription ; l'agence ne peut que renommer.
revoke insert, delete on table public.profils from authenticated;
