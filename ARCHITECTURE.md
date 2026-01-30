# Architecture Logicielle - ProBook

**Version :** 1.0
**Derniere mise a jour :** Janvier 2026
**Projet :** Plateforme SaaS Multi-Tenant pour Professionnels Independants

---

## Table des Matieres

1. [Vue d'Ensemble](#1-vue-densemble)
2. [Stack Technique](#2-stack-technique)
3. [Architecture Multi-Tenant](#3-architecture-multi-tenant)
4. [Structure du Projet](#4-structure-du-projet)
5. [Modele de Donnees](#5-modele-de-donnees)
6. [Systeme de Modules](#6-systeme-de-modules)
7. [Authentification & Securite](#7-authentification--securite)
8. [Stripe Billing](#8-stripe-billing)
9. [Tests](#9-tests)
10. [Deploiement](#10-deploiement)

---

## 1. Vue d'Ensemble

### 1.1 Description

**ProBook** est une plateforme SaaS permettant aux professionnels independants (artisans, coachs, photographes, VTC, etc.) de gerer leur activite :

- Site vitrine personnalise
- Systeme de reservation en ligne
- Gestion clients
- Modules metier specifiques (devis, facturation, etc.)

### 1.2 Modele Economique

```
┌─────────────────────────────────────────────────────────────────┐
│                    TARIFICATION PROBOOK                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   BASE (15€/mois)                                               │
│   └── Site vitrine + Agenda + Clients + Galerie                 │
│                                                                  │
│   + MODULES A LA CARTE                                          │
│   ├── Devis (5€)                                                │
│   ├── Facturation (5€)                                          │
│   ├── Taches (3€)                                               │
│   ├── Temoignages (3€)                                          │
│   ├── Paiement en ligne (10€) [Premium]                         │
│   ├── Mailing (8€) [Premium]                                    │
│   ├── Analytics+ (5€) [Premium]                                 │
│   ├── Multi-users (10€) [Premium]                               │
│   ├── Domaine custom (10€) [Premium]                            │
│   └── API (15€) [Premium]                                       │
│                                                                  │
│   + MODULES METIER SPECIFIQUES (5-10€)                          │
│   └── Selon la profession selectionnee                          │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 1.3 Architecture Haut Niveau

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENTS                                         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐                 │
│    │   Visiteur   │    │    Tenant    │    │ Super Admin  │                 │
│    │   (Public)   │    │   (Artisan)  │    │    (Toi)     │                 │
│    └──────┬───────┘    └──────┬───────┘    └──────┬───────┘                 │
│           │                   │                   │                          │
└───────────┼───────────────────┼───────────────────┼──────────────────────────┘
            │                   │                   │
            └───────────────────┼───────────────────┘
                                │
                    ┌───────────▼───────────┐
                    │    DNS Wildcard       │
                    │  *.probook.fr         │
                    └───────────┬───────────┘
                                │
┌───────────────────────────────┼──────────────────────────────────────────────┐
│                         NEXT.JS 16 APP                                        │
├───────────────────────────────┼──────────────────────────────────────────────┤
│                               │                                               │
│    ┌──────────────────────────┼──────────────────────────────┐               │
│    │                    MIDDLEWARE                            │               │
│    │  1. Extraire subdomain (aurelie.probook.fr → "aurelie") │               │
│    │  2. Resoudre tenant_id depuis slug                       │               │
│    │  3. Verifier subscription active                         │               │
│    │  4. Injecter tenant context                              │               │
│    └──────────────────────────┼──────────────────────────────┘               │
│                               │                                               │
│    ┌──────────────────────────┼──────────────────────────────┐               │
│    │              ROUTE GROUPS                                │               │
│    │  ┌─────────────┐ ┌─────────────┐ ┌─────────────────┐   │               │
│    │  │ (marketing) │ │  (tenant)   │ │  (superadmin)   │   │               │
│    │  │ Landing,    │ │ [domain]/   │ │ Dashboard,      │   │               │
│    │  │ Pricing     │ │ public+admin│ │ Gestion         │   │               │
│    │  └─────────────┘ └─────────────┘ └─────────────────┘   │               │
│    └─────────────────────────────────────────────────────────┘               │
│                                                                               │
└───────────────────────────────┬──────────────────────────────────────────────┘
                                │
┌───────────────────────────────┼──────────────────────────────────────────────┐
│                         SUPABASE                                              │
├───────────────────────────────┼──────────────────────────────────────────────┤
│    ┌─────────────┐    ┌───────┴───────┐    ┌─────────────┐                   │
│    │    Auth     │    │   PostgreSQL  │    │   Storage   │                   │
│    │  (Users)    │    │  (RLS isolé)  │    │  (Photos)   │                   │
│    └─────────────┘    └───────────────┘    └─────────────┘                   │
└───────────────────────────────────────────────────────────────────────────────┘
                                │
              ┌─────────────────┼─────────────────┐
              │                 │                 │
       ┌──────▼──────┐   ┌──────▼──────┐   ┌──────▼──────┐
       │   Stripe    │   │   Resend    │   │   Vercel    │
       │  Billing    │   │   Email     │   │  Hosting    │
       └─────────────┘   └─────────────┘   └─────────────┘
```

---

## 2. Stack Technique

| Composant  | Technologie           | Version      |
| ---------- | --------------------- | ------------ |
| Framework  | Next.js               | 16.x         |
| Language   | TypeScript            | 5.x (strict) |
| UI         | Tailwind CSS          | 4.x          |
| Components | Radix UI              | Latest       |
| BDD        | Supabase (PostgreSQL) | -            |
| Auth       | Supabase Auth         | -            |
| Storage    | Supabase Storage      | -            |
| Paiement   | Stripe Billing        | -            |
| Email      | Resend                | -            |
| Tests Unit | Vitest                | 4.x          |
| Tests E2E  | Playwright            | 1.x          |
| CI/CD      | GitHub Actions        | -            |
| Hosting    | Vercel                | -            |

---

## 3. Architecture Multi-Tenant

### 3.1 Resolution du Tenant

```typescript
// middleware.ts
export async function middleware(request: NextRequest) {
  const hostname = request.headers.get('host');
  const subdomain = hostname?.split('.')[0];

  // Ignorer les routes marketing
  if (subdomain === 'www' || subdomain === 'probook') {
    return NextResponse.next();
  }

  // Resoudre le tenant
  const tenant = await resolveTenant(subdomain);

  if (!tenant) {
    return NextResponse.redirect(new URL('/not-found', request.url));
  }

  // Verifier subscription
  if (tenant.status !== 'active' && tenant.status !== 'trial') {
    return NextResponse.redirect(new URL('/suspended', request.url));
  }

  // Injecter le tenant_id dans les headers
  const response = NextResponse.next();
  response.headers.set('x-tenant-id', tenant.id);

  return response;
}
```

### 3.2 Isolation des Donnees (RLS)

```sql
-- Chaque table metier a un tenant_id
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    -- ...
);

-- Row Level Security
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

-- Politique d'isolation
CREATE POLICY "Tenant isolation" ON clients
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant_id')::UUID);
```

### 3.3 Context React

```typescript
// lib/hooks/use-tenant.ts
export function useTenant(): Tenant {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenant must be used within TenantProvider');
  }
  return context;
}

// lib/hooks/use-modules.ts
export function useHasModule(moduleSlug: ModuleSlug): boolean {
  const { modules } = useTenant();
  return modules.some((m) => m.slug === moduleSlug && m.is_active);
}
```

---

## 4. Structure du Projet

```
probook/
├── app/
│   ├── (marketing)/              # Site vitrine ProBook
│   │   ├── page.tsx              # Landing page
│   │   ├── pricing/
│   │   ├── features/
│   │   └── metiers/[slug]/       # Pages SEO par metier
│   │
│   ├── (auth)/                   # Authentification
│   │   ├── login/
│   │   ├── register/
│   │   └── forgot-password/
│   │
│   ├── (onboarding)/             # Setup initial tenant
│   │   └── setup/
│   │       ├── business/
│   │       ├── branding/
│   │       ├── services/
│   │       └── billing/
│   │
│   ├── (superadmin)/             # Gestion plateforme
│   │   └── superadmin/
│   │       ├── tenants/
│   │       ├── subscriptions/
│   │       ├── modules/
│   │       └── support/
│   │
│   ├── (tenant)/                 # Espace tenant
│   │   └── [domain]/
│   │       ├── (public)/         # Site public
│   │       │   ├── page.tsx
│   │       │   ├── booking/
│   │       │   └── portfolio/
│   │       │
│   │       └── admin/            # Back-office
│   │           ├── page.tsx
│   │           ├── agenda/
│   │           ├── clients/
│   │           ├── reservations/
│   │           ├── site/
│   │           ├── abonnement/
│   │           └── [module]/     # Routes dynamiques modules
│   │
│   └── api/
│       └── webhooks/stripe/
│
├── components/
│   ├── ui/                       # Composants UI de base
│   ├── layout/                   # Header, Footer, Sidebar
│   ├── marketing/                # Landing page components
│   ├── tenant/                   # Composants tenant public
│   ├── admin/                    # Composants back-office
│   └── providers/                # Context providers
│
├── lib/
│   ├── supabase/                 # Clients Supabase
│   ├── stripe/                   # Helpers Stripe
│   ├── services/                 # Business logic
│   ├── actions/                  # Server actions
│   ├── validators/               # Schemas Zod
│   ├── utils/                    # Utilitaires
│   ├── types/                    # TypeScript types
│   ├── hooks/                    # React hooks
│   └── constants/                # Constantes
│
├── tests/                        # Tests unitaires/integration
├── e2e/                          # Tests Playwright
└── supabase/migrations/          # Migrations SQL
```

---

## 5. Modele de Donnees

### 5.1 Tables Plateforme

```sql
-- Metiers disponibles
CREATE TABLE professions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    base_modules TEXT[] DEFAULT '{}',
    suggested_modules TEXT[] DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Modules disponibles
CREATE TABLE modules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    price_monthly INTEGER NOT NULL,
    is_profession_specific BOOLEAN DEFAULT false,
    allowed_professions TEXT[],
    is_premium BOOLEAN DEFAULT false,
    features JSONB DEFAULT '[]',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 5.2 Tables Tenant

```sql
-- Tenants (clients ProBook)
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    profession_id UUID REFERENCES professions(id),
    owner_id UUID REFERENCES auth.users(id),
    logo_url TEXT,
    primary_color TEXT DEFAULT '#c9a227',
    secondary_color TEXT DEFAULT '#1a1a1a',
    email TEXT NOT NULL,
    phone TEXT,
    address TEXT,
    stripe_customer_id TEXT,
    stripe_subscription_id TEXT,
    status TEXT DEFAULT 'trial',
    trial_ends_at TIMESTAMPTZ,
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Modules actives par tenant
CREATE TABLE tenant_modules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    module_id UUID REFERENCES modules(id),
    stripe_subscription_item_id TEXT,
    is_active BOOLEAN DEFAULT true,
    activated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(tenant_id, module_id)
);

-- Utilisateurs d'un tenant
CREATE TABLE tenant_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT DEFAULT 'staff',
    permissions JSONB DEFAULT '{}',
    invited_by UUID REFERENCES auth.users(id),
    invited_at TIMESTAMPTZ DEFAULT NOW(),
    accepted_at TIMESTAMPTZ,
    UNIQUE(tenant_id, user_id)
);
```

### 5.3 Tables Metier (avec tenant_id)

```sql
-- Clients
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    address TEXT,
    company TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reservations
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    client_id UUID REFERENCES clients(id),
    client_name TEXT NOT NULL,
    client_email TEXT NOT NULL,
    client_phone TEXT NOT NULL,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    service_type TEXT NOT NULL,
    message TEXT,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Photos
CREATE TABLE photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    alt TEXT NOT NULL,
    category TEXT,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour performance
CREATE INDEX idx_clients_tenant ON clients(tenant_id);
CREATE INDEX idx_appointments_tenant ON appointments(tenant_id);
CREATE INDEX idx_photos_tenant ON photos(tenant_id);
```

---

## 6. Systeme de Modules

### 6.1 Verification des Modules

```typescript
// lib/services/modules.service.ts
export class ModulesService {
  static async hasModule(tenantId: string, moduleSlug: string): Promise<boolean> {
    const supabase = await createClient();

    const { data } = await supabase
      .from('tenant_modules')
      .select('id, modules!inner(slug)')
      .eq('tenant_id', tenantId)
      .eq('modules.slug', moduleSlug)
      .eq('is_active', true)
      .single();

    return !!data;
  }
}
```

### 6.2 Protection des Routes

```typescript
// app/(tenant)/[domain]/admin/devis/page.tsx
export default async function DevisPage() {
  const tenant = await getCurrentTenant();

  // Verifier que le module est actif
  const hasDevis = await ModulesService.hasModule(tenant.id, MODULE_SLUGS.DEVIS);

  if (!hasDevis) {
    redirect('/admin/abonnement?upgrade=devis');
  }

  // Afficher la page
  return <DevisPageContent />;
}
```

### 6.3 Sidebar Dynamique

```typescript
// components/admin/admin-sidebar.tsx
export function AdminSidebar() {
  const { modules } = useTenant();

  const navigation = [
    // Toujours visible (base)
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Agenda', href: '/admin/agenda', icon: Calendar },
    { name: 'Clients', href: '/admin/clients', icon: Users },

    // Conditionnel selon modules
    hasModule('devis') && { name: 'Devis', href: '/admin/devis', icon: FileText },
    hasModule('facturation') && { name: 'Factures', href: '/admin/factures', icon: Receipt },
    hasModule('taches') && { name: 'Taches', href: '/admin/taches', icon: CheckSquare },
    // ...
  ].filter(Boolean);

  return <Sidebar items={navigation} />;
}
```

---

## 7. Authentification & Securite

### 7.1 Flux d'Inscription

```
1. Visiteur arrive sur probook.fr
2. Clique "Commencer gratuitement"
3. Choisit son metier
4. Cree son compte (email/password)
5. Wizard onboarding:
   - Infos entreprise
   - Branding (logo, couleurs)
   - Services proposes
   - Choix modules + paiement
6. Tenant cree avec status "trial"
7. Redirection vers slug.probook.fr/admin
```

### 7.2 Roles

| Role        | Description            | Permissions           |
| ----------- | ---------------------- | --------------------- |
| super_admin | Administrateur ProBook | Tout                  |
| owner       | Proprietaire du tenant | Tout sur son tenant   |
| admin       | Admin du tenant        | Tout sauf facturation |
| staff       | Employe                | Selon configuration   |

---

## 8. Stripe Billing

### 8.1 Modele de Subscription

```typescript
// Structure Stripe
Subscription
├── Base (15€/mois) - subscription item obligatoire
└── Modules (prix variables) - subscription items optionnels
```

### 8.2 Webhooks

```typescript
// app/api/webhooks/stripe/route.ts
export async function POST(request: Request) {
  const event = stripe.webhooks.constructEvent(...);

  switch (event.type) {
    case 'customer.subscription.created':
      await handleSubscriptionCreated(event.data.object);
      break;
    case 'customer.subscription.updated':
      await handleSubscriptionUpdated(event.data.object);
      break;
    case 'customer.subscription.deleted':
      await handleSubscriptionCancelled(event.data.object);
      break;
    case 'invoice.payment_failed':
      await handlePaymentFailed(event.data.object);
      break;
  }
}
```

---

## 9. Tests

### 9.1 Tests Unitaires (Vitest)

```bash
pnpm test              # Watch mode
pnpm test:run          # Single run
pnpm test:coverage     # Avec coverage
```

### 9.2 Tests E2E (Playwright)

```bash
pnpm test:e2e          # Headless
pnpm test:e2e:headed   # Avec navigateur
pnpm test:e2e:ui       # Interface Playwright
```

### 9.3 Couverture Cible

| Type       | Couverture cible   |
| ---------- | ------------------ |
| Services   | > 90%              |
| Actions    | > 80%              |
| Hooks      | > 80%              |
| Components | > 70%              |
| E2E        | Parcours critiques |

---

## 10. Deploiement

### 10.1 Environnements

| Environnement | URL                | Branch     |
| ------------- | ------------------ | ---------- |
| Development   | localhost:3000     | feature/\* |
| Preview       | pr-\*.vercel.app   | PR         |
| Staging       | staging.probook.fr | dev        |
| Production    | probook.fr         | main       |

### 10.2 CI/CD Pipeline

```
Push → Lint → TypeCheck → Tests Unit → Tests E2E → Build → Deploy
```

### 10.3 Configuration Vercel

```json
{
  "rewrites": [
    {
      "source": "/:path*",
      "has": [{ "type": "host", "value": "(?<domain>.*).probook.fr" }],
      "destination": "/:domain/:path*"
    }
  ]
}
```

---

## Changelog

### Version 1.4 (Janvier 2026) - Phase 4 : Agenda & Rendez-vous

- **Service Appointments** (`lib/services/appointments.service.ts`) :
  - CRUD complet avec isolation multi-tenant
  - Filtres : recherche, statut, plage de dates, client
  - Vérification de disponibilité des créneaux
  - Statistiques par statut
- **Server Actions** (`lib/actions/appointments.actions.ts`) :
  - 11 actions : getAppointments, getAppointment, getUpcoming, getByDate, getByDateRange, getClient, create, update, updateStatus, delete, countByStatus
  - Validation de disponibilité avant création/modification
- **Pages Admin** :
  - `/rdv` : Liste avec filtres et pagination
  - `/rdv/nouveau` : Création avec recherche client
  - `/rdv/[id]` : Détail du rendez-vous
  - `/rdv/[id]/modifier` : Modification
- **Composants** :
  - `AppointmentForm` : Formulaire avec recherche client autocomplete
  - `AppointmentsList` : Liste avec filtres, changement de statut inline
  - `AppointmentStatusBadge` : Badge coloré par statut
  - `DeleteAppointmentButton` : Suppression avec confirmation
- **Documentation** : `docs/appointments-system.md`

### Version 1.3 (Janvier 2026) - Design System "Refined Craft"

- **Design System** : Nouvelle identité visuelle premium
  - Typographie : Playfair Display (titres) + DM Sans (corps)
  - Palette : Gold (accent) + Slate (neutres) + couleurs sémantiques
  - Tokens CSS : radius, shadows, timing, easing
- **Composants UI refondus** :
  - Button : variants (primary, secondary, outline, ghost, destructive, success), leftIcon/rightIcon
  - Card : variants (default, elevated, interactive, outlined)
  - Input : sizes (sm, md, lg), icons, hints, error states
  - Label : indicateur required
  - Textarea : hints, error states
  - Alert : icônes automatiques par variant
- **Pages refondues** :
  - Auth (login, register, forgot-password) : layout split-screen
  - Dashboard admin : cards stats, quick actions
  - Sidebar admin : sections, mobile support, icônes SVG
  - Clients (liste, formulaire, détail, modification)
  - Onboarding : progress bar animée
- **Animations** : fadeIn, fadeInUp, scaleIn, stagger pour listes
- **Documentation** : docs/design-system.md

### Version 1.2 (Janvier 2026) - Phase 2 : Auth & Onboarding

- **Authentification** : Pages login, register, forgot-password avec Supabase Auth
- **Callback OAuth** : Gestion des redirections post-authentification
- **Onboarding** : Wizard multi-étapes (choix profession, configuration tenant)
- **Dashboard admin** : Page d'accueil tenant avec statistiques
- **Middleware** : Protection des routes, redirection intelligente selon état utilisateur
- **Composants UI** : Button, Input, Card, Alert
- **Server Actions** : auth.actions.ts, onboarding.actions.ts

### Version 1.1 (Janvier 2026) - Phase 1 : Fondations Multi-Tenant

- Migrations Supabase (001-013) : professions, modules, tenants, clients, appointments, etc.
- Politiques RLS pour isolation des données
- TenantProvider et hooks (useTenant, useHasModule)
- Clients Supabase (server, client, middleware)
- Middleware de résolution tenant par sous-domaine

### Version 1.0 (Janvier 2026) - Phase 0 : Setup

- Setup initial du projet
- Configuration Next.js 16 + TypeScript strict
- Configuration tests (Vitest + Playwright)
- Structure multi-tenant définie
- Documentation architecture

---

**Document maintenu par l'équipe ProBook**
