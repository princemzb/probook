# Système d'Onboarding

## Vue d'ensemble

L'onboarding permet à un nouvel utilisateur de créer son **tenant** (espace professionnel) en :
1. Choisissant sa profession
2. Configurant son entreprise (nom, slug, contact)

À la fin, un tenant est créé avec les modules de base activés.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     FLUX ONBOARDING                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   ┌─────────────┐                                               │
│   │   Étape 1   │  Choix de la profession                       │
│   │  Profession │  - Liste groupée par catégorie                │
│   └──────┬──────┘  - 35 professions disponibles                 │
│          │                                                       │
│          ▼                                                       │
│   ┌─────────────┐                                               │
│   │   Étape 2   │  Configuration du tenant                      │
│   │   Config    │  - Nom de l'entreprise                        │
│   └──────┬──────┘  - Slug (URL personnalisée)                   │
│          │         - Email, téléphone                           │
│          │                                                       │
│          ▼                                                       │
│   ┌─────────────┐                                               │
│   │  Création   │  Server Action createTenant()                 │
│   │   Tenant    │  - Insert tenant                              │
│   └──────┬──────┘  - Insert tenant_user (owner)                 │
│          │         - Insert tenant_modules (base)               │
│          │                                                       │
│          ▼                                                       │
│   ┌─────────────┐                                               │
│   │  Dashboard  │  Redirection vers /{slug}/admin               │
│   └─────────────┘                                               │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Fichiers impliqués

```
app/
└── onboarding/
    ├── page.tsx              # Page serveur (vérifie auth, redirige si tenant)
    └── onboarding-wizard.tsx # Wizard client multi-étapes

lib/
├── actions/
│   └── onboarding.actions.ts # Server Actions onboarding
├── utils/
│   └── tenant.ts             # Utilitaires slug (normalizeSlug, isReservedSlug)
└── types/
    └── index.ts              # Types Profession, ActionResult
```

## Concepts clés

### Page Onboarding (app/onboarding/page.tsx)

La page serveur vérifie :
1. L'utilisateur est connecté (sinon → login)
2. L'utilisateur n'a pas déjà un tenant (sinon → dashboard)

```typescript
export default async function OnboardingPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/auth/login');
  }

  // Vérifier si tenant existant
  const { data: existingTenant } = await supabase
    .from('tenant_users')
    .select('tenant:tenants(slug)')
    .eq('user_id', user.id)
    .single();

  if (existingTenant?.tenant) {
    redirect(`/${existingTenant.tenant.slug}/admin`);
  }

  const professionsByCategory = await getProfessionsByCategory();

  return <OnboardingWizard professionsByCategory={professionsByCategory} />;
}
```

### Wizard Client (app/onboarding/onboarding-wizard.tsx)

Composant client gérant les étapes :

```typescript
'use client';

export function OnboardingWizard({ professionsByCategory, userEmail }) {
  const [step, setStep] = useState(1);
  const [selectedProfession, setSelectedProfession] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', slug: '', email: userEmail });

  // Étape 1 : Sélection profession
  // Étape 2 : Configuration tenant

  async function handleSubmit() {
    const result = await createTenant({
      name: formData.name,
      slug: formData.slug,
      professionId: selectedProfession,
      email: formData.email,
      phone: formData.phone,
    });

    if (result.success) {
      router.push(`/${result.data.slug}/admin`);
    }
  }
}
```

### Server Actions (lib/actions/onboarding.actions.ts)

```typescript
// Récupérer les professions groupées
export async function getProfessionsByCategory(): Promise<Record<string, Profession[]>> {
  const professions = await getProfessions();
  const categories: Record<string, Profession[]> = {};

  for (const profession of professions) {
    if (!categories[profession.category]) {
      categories[profession.category] = [];
    }
    categories[profession.category].push(profession);
  }

  return categories;
}

// Vérifier disponibilité du slug
export async function checkSlugAvailability(slug: string): Promise<ActionResult<boolean>> {
  const normalizedSlug = normalizeSlug(slug);

  if (isReservedSlug(normalizedSlug)) {
    return { success: false, error: 'Ce nom est réservé.' };
  }

  const { data } = await supabase
    .from('tenants')
    .select('id')
    .eq('slug', normalizedSlug)
    .single();

  if (data) {
    return { success: false, error: 'Ce nom est déjà pris.' };
  }

  return { success: true, data: true };
}

// Créer le tenant
export async function createTenant(data: CreateTenantData): Promise<ActionResult<{ slug: string }>> {
  // 1. Vérifier utilisateur connecté
  // 2. Normaliser et valider le slug
  // 3. Vérifier la profession
  // 4. Créer le tenant (service role pour bypass RLS)
  // 5. Ajouter l'utilisateur comme owner
  // 6. Activer les modules de base de la profession
  // 7. Retourner le slug pour redirection
}
```

### Validation du slug

```typescript
// lib/utils/tenant.ts

export function normalizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export const RESERVED_SLUGS = [
  'www', 'app', 'api', 'admin', 'auth', 'login', 'onboarding', ...
];

export function isReservedSlug(slug: string): boolean {
  return RESERVED_SLUGS.includes(slug.toLowerCase());
}
```

## Flux de données

1. **Chargement** : Page serveur récupère les professions via `getProfessionsByCategory()`
2. **Étape 1** : Utilisateur sélectionne une profession
3. **Étape 2** : Utilisateur remplit le formulaire
4. **Validation slug** : Appel `checkSlugAvailability()` en temps réel (debounced)
5. **Soumission** : `createTenant()` crée toutes les entrées en base
6. **Redirection** : Vers `/{slug}/admin`

## Points d'extension

- **Étapes supplémentaires** : Branding (logo, couleurs), services, horaires
- **Choix des modules** : Permettre la sélection de modules additionnels
- **Paiement** : Intégrer Stripe Checkout pour les abonnements payants
- **Import** : Importer des données existantes (clients, rdv)

## Maintenance

- Les professions sont en base de données (table `professions`)
- Les modules de base sont définis par profession (`base_modules`)
- Le service client Supabase est utilisé pour les lectures, le service role pour les écritures (bypass RLS)
