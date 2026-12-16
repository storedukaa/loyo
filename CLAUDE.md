# Loyo · règles du projet

@AGENTS.md

Loyo : suivi des loyers pour les agences immobilières (Abidjan, Douala, Kinshasa). Cahier des charges : `docs/cahier-des-charges.md`.

## Pile
Next.js 16 (App Router, `src/`), React 19, Tailwind CSS 4, Supabase (`@supabase/ssr`).

## Conventions Next.js 16
- Le middleware s'appelle `src/proxy.ts` (fonction `proxy`).
- `params` et `searchParams` sont des `Promise` : toujours `await`.
- `cookies()` et `headers()` sont asynchrones.

## Sécurité
- Jamais de clé dans le code ; seules `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` sont utilisées. La clé secrète Supabase n'est jamais utilisée.
- Chaque table : `user_id` + RLS + 4 policies. Clés étrangères composées `(x_id, user_id)`.
- Chaque Server Action et chaque page protégée appelle `exigerUtilisateur()`.
- Validation côté serveur de chaque champ (`src/lib/validation.ts`).
- Ne jamais modifier une migration déjà appliquée : créer la suivante.

## Design
- Pour toute interface, lis et applique .claude/skills/frontend-design/SKILL.md.
- Pages vitrine : applique aussi .claude/skills/scroll-craft/SKILL.md. Moteur dans `public/scrollcraft/` et `src/app/(site)/scrollcraft.css`, jamais modifié ; brief et registre dans `scrollcraft/`.
- Couleurs uniquement via les jetons de `src/app/globals.css` (pas de couleur Tailwind brute, pas de dégradé).
- Montants : `formaterMontant()` + classe `chiffres`.
- Tutoiement, phrases courtes, vocabulaire du métier (biens, baux, échéances).

## Vérifier
`npm run verifier` (lint, types, build) doit passer avant chaque commit.
