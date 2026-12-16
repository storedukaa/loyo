# Loyo · direction artistique

> « La malachite et le cuivre du Katanga, sur un papier porcelaine. »

Une gérante de Kinshasa ouvre Loyo sur un Android, entre deux rendez-vous, avec une connexion qui coupe. Chaque choix sert ce moment : lire vite, toucher juste, montrer une preuve.

## L'idée forte : la façade
Chaque bien est une fenêtre de l'immeuble. Elle s'allume quand le loyer est payé, elle rougit quand il est en retard. On comprend l'agence d'un coup d'œil, sans lire un seul chiffre.

## Couleurs (jetons de `src/app/globals.css`, jamais de couleur brute)
| Rôle | Jeton | Valeur |
|---|---|---|
| Fond, papier porcelaine | `--fond` | #f7f7f4 |
| Cartes | `--surface` | #ffffff |
| Texte presque noir | `--texte` | #101915 |
| Action (une seule par écran) | `--accent`, malachite | #0b5c46 |
| Couleur rare : la fenêtre allumée, le loyer reçu | `--cuivre` / `--cuivre-vif` | #a3521f / #d27a3c |
| Panneaux sombres (rares) | `--encre` | #0d2a22 |
| Retard | `--danger` | #b1203f |

Thème clair uniquement. Pas de dégradé, pas de violet, pas d'ombre partout (deux ombres seulement : `.ombre-douce`, `.ombre-scene`).

## Contrastes mesurés (WCAG 2.1, `scripts/contraste.mjs`)
| Paire texte / fond | Rapport | Niveau |
|---|---|---|
| `texte` sur `fond` | 17.9 : 1 | AA |
| `texte-doux` sur `surface` | 6.4 : 1 | AA |
| `texte-doux` sur `surface-2` | 5.5 : 1 | AA |
| `sur-accent` sur `accent` | 8.0 : 1 | AA |
| `accent-texte` sur `accent-doux` | 7.7 : 1 | AA |
| `cuivre` sur `fond` | 5.5 : 1 | AA |
| `cuivre` sur `cuivre-doux` | 4.7 : 1 | AA |
| `succes` sur `succes-doux` | 5.8 : 1 | AA |
| `alerte` sur `alerte-doux` | 5.7 : 1 | AA |
| `danger` sur `danger-doux` | 5.5 : 1 | AA |
| `sur-encre` sur `encre` | 15.3 : 1 | AA |
| `sur-encre-doux` sur `encre` | 8.6 : 1 | AA |
| `cuivre-vif` sur `encre` | 4.8 : 1 | AA |

## Typographie
Funnel Display pour les titres (serré, `tracking` négatif), Funnel Sans pour le texte. Montants avec `formaterMontant()` et la classe `chiffres` (chiffres de même largeur, alignés à droite).

## Règles d'écran
- Un seul chiffre domine, en haut. Sur Ce mois-ci, à 375 px : « En retard » d'abord.
- Une seule action en malachite, le reste en neutre.
- Zones tactiles de 44 px minimum.
- Trois états partout : vide (avec l'action pour commencer), chargement (`loading.tsx`), erreur (`error.tsx`, avec « Réessayer »).
- Tutoiement, phrases courtes, verbes d'action sur les boutons (« Encaisser », pas « Valider »).
- Rien d'inventé : pas de faux témoignages, pas de faux logos, pas de faux chiffres.

## Pages vitrine
Accueil épuré : une promesse, une phrase, un bouton, une image. Le mouvement suit le skill scroll-craft (`scrollcraft/builds/loyo-accueil/BRIEF.md`) : un seul sommet, la façade qui s'allume au défilement.

## Ce qu'on refuse
Les clichés « fait par IA » : dégradés violets, emojis dans les titres, trois cartes identiques en grille, « Révolutionnez votre gestion », sur-titres en capitales.
