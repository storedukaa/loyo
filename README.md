# Loyo

Les loyers de ton agence, sous contrôle.

Pour les agences qui gèrent 30 à 200 logements, Loyo montre chaque matin qui n'a pas payé, relance en un clic sur WhatsApp et envoie le rapport au propriétaire. Cahier des charges : [docs/cahier-des-charges.md](docs/cahier-des-charges.md).

## Démarrer

1. `npm install`
2. Copie `.env.example` en `.env.local` et renseigne l'adresse du projet Supabase et sa clé publique (publishable).
3. `npm run dev` puis ouvre http://localhost:3000

## Vérifier

`npm run verifier` : lint, types et build. Doit passer avant chaque commit.

`node scripts/contraste.mjs` : contraste AA de chaque paire de couleurs.

## Base de données

Les migrations sont dans `supabase/migrations/` (ne jamais modifier une migration déjà appliquée : créer la suivante). Le test d'isolation entre agences est dans `supabase/tests/isolation.sql` : il s'annule tout seul à la fin.

## Organisation

- `src/app/(site)` : site public (accueil, tarifs, pages légales)
- `src/app/(auth)` : inscription et connexion
- `src/app/tableau-de-bord` : l'espace agence (Ce mois-ci, Biens, Locataires, Propriétaires)
- `src/app/rapport/[jeton]` : le rapport public du propriétaire
- `src/proxy.ts` : session et protection de l'espace agence
