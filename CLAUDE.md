# Instructions pour Claude Code - ProBook

## Contexte du projet

ProBook est une plateforme SaaS multi-tenant pour professionnels indépendants.
Ce projet s'inspire d'Aureluz mais est **totalement indépendant**.

**IMPORTANT** : Ne JAMAIS modifier le projet Aureluz (`/Users/prince/Developer/aureluz`).

## Avant toute implémentation

**OBLIGATOIRE** : Avant de commencer une nouvelle fonctionnalité ou correction :

1. **Se réapproprier le contexte** : Lire `ARCHITECTURE.md` et les docs pertinentes dans `docs/`
2. **Reformuler** ce qui a été compris de la demande
3. **Lister** les fichiers qui seront impactés
4. **Présenter le plan d'action** étape par étape
5. **Attendre la validation** de l'utilisateur avant de coder

Ne JAMAIS commencer à coder sans validation explicite du plan.

## Commits Git

- Messages de commit en **français**
- Préfixes : `feat:`, `fix:`, `docs:`, `refactor:`, `chore:`, `test:`
- Ne PAS ajouter de ligne "Co-Authored-By"
- Ne PAS committer sans demande explicite de l'utilisateur

## Développement avec tests (TDD)

**OBLIGATOIRE** : Chaque fonctionnalité doit être accompagnée de tests. Les tests font partie intégrante du développement, pas une étape optionnelle.

### Quels tests écrire

| Type de code | Tests requis | Emplacement |
|--------------|--------------|-------------|
| **Services** (`lib/services/`) | Tests unitaires | `tests/services/<nom>.test.ts` |
| **Actions** (`lib/actions/`) | Tests unitaires | `tests/actions/<nom>.test.ts` |
| **Utils** (`lib/utils/`) | Tests unitaires | `tests/utils/<nom>.test.ts` |
| **Composants** (`components/`) | Tests composants | `tests/components/<nom>.test.tsx` |
| **Parcours utilisateur** | Tests E2E | `e2e/<feature>.spec.ts` |

### Quand écrire les tests

1. **Avant ou pendant** l'implémentation (TDD recommandé)
2. **Jamais après** comme une tâche séparée
3. **À chaque modification** : adapter les tests existants

### Framework de tests

```bash
# Tests unitaires (Vitest)
pnpm test              # Mode watch
pnpm test:run          # Exécution unique
pnpm test:coverage     # Avec couverture

# Tests E2E (Playwright)
BASE_URL=http://localhost:3003 pnpm exec playwright test e2e/ --project=chromium --headed --workers=1
```

## Validation avant livraison

**OBLIGATOIRE** : Avant de considérer un développement comme terminé :

### 1. Vérifier que les tests sont écrits

- [ ] Tests unitaires pour la logique métier (services, actions, utils)
- [ ] Tests E2E pour les parcours utilisateur impactés

### 2. Exécuter tous les tests

```bash
# Dans l'ordre :
pnpm test:run                    # Tests unitaires
pnpm test:integration            # Tests d'intégration (si disponible)
BASE_URL=http://localhost:3003 pnpm exec playwright test e2e/ --project=chromium --headed --workers=1  # Tests E2E
pnpm lint                        # Lint
pnpm build                       # Build
```

### 3. Critères de validation

- **Tous les tests passent** (aucun skip, aucun échec)
- **Couverture maintenue** (pas de régression)
- **Nouveaux tests ajoutés** pour le code ajouté

En cas d'échec, corriger avant de proposer le commit.

## Tests E2E (Playwright)

**IMPORTANT** : Toujours exécuter les tests E2E en mode **visible** (`--headed`) pour observer le comportement réel.

### Commandes

```bash
# Commande standard (mode visible, un seul navigateur pour mieux observer)
BASE_URL=http://localhost:3003 pnpm exec playwright test e2e/ --project=chromium --headed --workers=1

# Mode ralenti pour mieux observer (500ms entre chaque action)
BASE_URL=http://localhost:3003 pnpm exec playwright test e2e/ --project=chromium --headed --workers=1 --slow-mo=500

# Mode debug (pause entre chaque étape)
BASE_URL=http://localhost:3003 pnpm exec playwright test e2e/ --debug

# Interface UI interactive
BASE_URL=http://localhost:3003 pnpm exec playwright test --ui
```

### Prérequis

- Serveur de dev actif : `pnpm dev`
- Supabase local actif : `supabase start`

### Structure des tests E2E

```
e2e/
├── auth.spec.ts        # Authentification (login, register, navigation)
├── onboarding.spec.ts  # Parcours onboarding complet
├── dashboard.spec.ts   # Dashboard admin (stats, sidebar, actions)
└── <feature>.spec.ts   # Un fichier par fonctionnalité majeure
```

### Convention de nommage

- Fichier : `<feature>.spec.ts`
- Describe : Nom de la fonctionnalité en français
- Test : Description de ce qui est testé en français

## Documentation

### Objectif de la documentation

La documentation a pour objectif de :
- Permettre aux **futurs développeurs** de comprendre la conception et l'implémentation de bout en bout
- Fournir aux **futures IA** un contexte solide pour continuer le travail
- Garantir une **maintenance efficace** sur le long terme

### Principe fondamental

Chaque fonctionnalité doit être **dûment documentée** pour permettre :
- Aux futurs développeurs de comprendre la conception et l'implémentation
- Aux futures IA d'avoir un contexte solide pour continuer le travail
- Une maintenance efficace sur le long terme

### Fichiers à maintenir

1. **`ARCHITECTURE.md`** :
   - Mettre à jour **systématiquement** à chaque changement de l'application
   - Structure des tables et relations
   - Services, providers et leurs responsabilités
   - Flux de données
   - Décisions architecturales et leur justification

2. **`docs/`** : Documentation technique par fonctionnalité
   - Créer un fichier `docs/<nom-feature>.md` pour chaque fonctionnalité majeure
   - Structure recommandée :
     ```
     ## Vue d'ensemble
     ## Architecture (diagramme ASCII si pertinent)
     ## Fichiers impliqués
     ## Concepts clés avec exemples de code
     ## Flux de données
     ## Points d'extension
     ## Maintenance et évolutions possibles
     ```

3. **`docs/README.md`** : Index de la documentation
   - Lister tous les fichiers de documentation
   - Mettre à jour à chaque nouvelle fonctionnalité

### Quand documenter

- **Nouvelle fonctionnalité** : Créer la documentation complète
- **Modification** : Mettre à jour la documentation existante
- **Refactoring** : Adapter ARCHITECTURE.md et les docs impactées
- **Correction de bug** : Documenter si le bug révèle un comportement non documenté

## Structure du projet

```
probook/
├── app/                    # Routes Next.js App Router
│   ├── (marketing)/        # Pages publiques (landing, pricing)
│   ├── (platform)/         # Pages plateforme (auth, onboarding)
│   ├── [tenant]/           # Pages tenant (site public + admin)
│   └── api/                # Routes API
├── components/             # Composants React
│   └── ui/                 # Composants UI réutilisables
├── lib/                    # Logique métier
│   ├── actions/            # Server Actions
│   ├── services/           # Services (accès données)
│   ├── supabase/           # Clients Supabase
│   └── utils/              # Utilitaires
├── supabase/
│   └── migrations/         # Migrations SQL
├── tests/                  # Tests unitaires (Vitest)
│   ├── services/           # Tests des services
│   ├── actions/            # Tests des actions
│   ├── utils/              # Tests des utilitaires
│   └── components/         # Tests des composants
├── e2e/                    # Tests end-to-end (Playwright)
│   ├── auth.spec.ts
│   ├── onboarding.spec.ts
│   └── dashboard.spec.ts
└── docs/                   # Documentation technique
```

## Conventions de code

- TypeScript strict
- Server Components par défaut, 'use client' uniquement si nécessaire
- Server Actions pour les mutations (lib/actions/)
- Services pour l'accès aux données (lib/services/)
- Composants UI dans components/ui/

## Base de données

- Supabase (PostgreSQL)
- RLS (Row Level Security) obligatoire pour l'isolation multi-tenant
- Migrations numérotées : `001_nom.sql`, `002_nom.sql`, etc.
