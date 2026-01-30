# Gestion des Clients - Documentation Technique

## Vue d'ensemble

Le module de gestion des clients permet aux tenants de gérer leur base de clients avec les fonctionnalités suivantes :
- Liste paginée avec recherche
- Création, modification et suppression de clients
- Statistiques par client (nombre de rendez-vous)
- Protection multi-tenant (isolation des données)

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Pages (RSC)                              │
│  [tenant]/admin/clients/page.tsx ──────────────────────────────│
│  [tenant]/admin/clients/nouveau/page.tsx                        │
│  [tenant]/admin/clients/[id]/page.tsx                           │
│  [tenant]/admin/clients/[id]/modifier/page.tsx                  │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Server Actions                               │
│              lib/actions/clients.actions.ts                     │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ getClients()    - Liste paginée                          │  │
│  │ getClient()     - Détail d'un client                     │  │
│  │ createClient()  - Création avec validation email         │  │
│  │ updateClient()  - Mise à jour avec validation            │  │
│  │ deleteClient()  - Suppression + cascade appointments     │  │
│  │ searchClients() - Recherche autocomplete                 │  │
│  └──────────────────────────────────────────────────────────┘  │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Service Layer                                │
│              lib/services/clients.service.ts                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ ClientsService.getAll()          - Avec stats            │  │
│  │ ClientsService.getById()         - Single client         │  │
│  │ ClientsService.getByEmail()      - Unicité email         │  │
│  │ ClientsService.create()          - Insert + validation   │  │
│  │ ClientsService.update()          - Partial update        │  │
│  │ ClientsService.delete()          - Cascade delete        │  │
│  │ ClientsService.search()          - ilike search          │  │
│  │ ClientsService.getClientStats()  - Appointments count    │  │
│  └──────────────────────────────────────────────────────────┘  │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Supabase (Service Client)                    │
│              Bypass RLS pour opérations admin                   │
│                    Table: clients                               │
└─────────────────────────────────────────────────────────────────┘
```

## Fichiers impliqués

### Service & Actions
| Fichier | Rôle |
|---------|------|
| `lib/services/clients.service.ts` | Logique métier, requêtes Supabase |
| `lib/actions/clients.actions.ts` | Server Actions Next.js, validation |

### Pages
| Fichier | Route | Description |
|---------|-------|-------------|
| `app/[tenant]/admin/clients/page.tsx` | `/[tenant]/admin/clients` | Liste des clients |
| `app/[tenant]/admin/clients/nouveau/page.tsx` | `/[tenant]/admin/clients/nouveau` | Création |
| `app/[tenant]/admin/clients/[id]/page.tsx` | `/[tenant]/admin/clients/[id]` | Détail client |
| `app/[tenant]/admin/clients/[id]/modifier/page.tsx` | `/[tenant]/admin/clients/[id]/modifier` | Édition |

### Composants
| Fichier | Description |
|---------|-------------|
| `components/admin/client-form.tsx` | Formulaire création/édition |
| `components/admin/clients-list.tsx` | Liste avec pagination et recherche |
| `components/admin/delete-client-button.tsx` | Bouton suppression avec confirmation |

### Tests
| Fichier | Description |
|---------|-------------|
| `tests/services/clients.service.test.ts` | Tests unitaires du service |
| `tests/actions/clients.actions.test.ts` | Tests unitaires des actions |
| `e2e/clients.spec.ts` | Tests E2E Playwright |

## Concepts clés

### Multi-tenancy

Toutes les opérations filtrent par `tenant_id`. Les actions reçoivent un `tenantSlug` qu'elles résolvent en `tenantId` :

```typescript
// lib/actions/clients.actions.ts
async function getTenantIdFromSlug(tenantSlug: string): Promise<string | null> {
  const supabase = await createSupabaseClient();
  const { data } = await supabase
    .from('tenants')
    .select('id')
    .eq('slug', tenantSlug)
    .single<{ id: string }>();
  return data?.id || null;
}

export async function getClients(tenantSlug: string, filters: ClientsFilters = {}) {
  const tenantId = await getTenantIdFromSlug(tenantSlug);
  if (!tenantId) return { clients: [], total: 0, ... };
  return ClientsService.getAll(tenantId, filters);
}
```

### Service Client Supabase

Le service utilise `createServiceClient()` qui bypass les RLS pour les opérations admin :

```typescript
// lib/services/clients.service.ts
static async getById(tenantId: string, id: string): Promise<Client | null> {
  const supabase = await createServiceClient();
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('id', id)
    .single();
  // ...
}
```

### Validation unicité email

Avant création/mise à jour, on vérifie que l'email n'est pas déjà utilisé par un autre client :

```typescript
// lib/actions/clients.actions.ts
export async function createClient(tenantSlug: string, input: CreateClientInput) {
  // Vérifier si un client avec cet email existe déjà (si email fourni)
  if (input.email) {
    const existingClient = await ClientsService.getByEmail(tenantId, input.email);
    if (existingClient) {
      return { success: false, error: 'Un client avec cet email existe déjà' };
    }
  }
  // ...
}
```

### Suppression en cascade

La suppression d'un client supprime également ses rendez-vous :

```typescript
// lib/services/clients.service.ts
static async delete(tenantId: string, id: string): Promise<void> {
  const supabase = await createServiceClient();

  // Supprimer les RDV liés à ce client
  await supabase
    .from('appointments')
    .delete()
    .eq('tenant_id', tenantId)
    .eq('client_id', id);

  // Supprimer le client
  const { error } = await supabase
    .from('clients')
    .delete()
    .eq('tenant_id', tenantId)
    .eq('id', id);
  // ...
}
```

## Flux de données

### Création d'un client

```
1. Utilisateur remplit ClientForm
2. onSubmit() appelle createClient(tenantSlug, data)
3. Action résout tenantId depuis slug
4. Validation: email unique si fourni
5. ClientsService.create(tenantId, data)
6. Insert Supabase avec tenant_id
7. revalidatePath() pour refresh liste
8. Redirect vers page de détail
```

### Recherche clients

```
1. Utilisateur tape dans champ recherche (ClientsList)
2. Debounce 300ms
3. Router.push avec ?search=query
4. Page re-render côté serveur
5. getClients(tenantSlug, { search: query })
6. ClientsService.getAll avec filter .or(name.ilike, email.ilike, company.ilike)
7. Retour liste filtrée
```

## Points d'extension

### Ajout de champs client

1. Ajouter le champ dans `database.types.ts` (Row, Insert, Update)
2. Ajouter dans `lib/types/index.ts` (type Client)
3. Ajouter dans `CreateClientInput` / `UpdateClientInput`
4. Ajouter dans le service `create()` et `update()`
5. Ajouter dans `ClientForm`
6. Créer migration SQL

### Ajout de stats

Pour ajouter d'autres statistiques par client (ex: total devis) :

```typescript
// lib/services/clients.service.ts
static async getClientStats(tenantId: string, clientId: string) {
  // ... compter les rendez-vous existant

  // Ajouter: compter les devis
  const { count: quotesCount } = await supabase
    .from('quotes')
    .select('id', { count: 'exact', head: true })
    .eq('tenant_id', tenantId)
    .eq('client_id', clientId);

  return {
    appointments_count: count || 0,
    quotes_count: quotesCount || 0,  // nouveau
  };
}
```

## Maintenance

### Exécuter les tests

```bash
# Tests unitaires
pnpm test:run

# Tests E2E (nécessite serveur local)
pnpm e2e
```

### Schéma base de données

La table `clients` est définie dans la migration `001_initial_schema.sql` :

```sql
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  company TEXT,
  address TEXT,
  city TEXT,
  postal_code TEXT,
  country TEXT DEFAULT 'FR',
  notes TEXT,
  tags TEXT[] DEFAULT '{}',
  source TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour recherche
CREATE INDEX idx_clients_tenant_id ON clients(tenant_id);
CREATE INDEX idx_clients_email ON clients(tenant_id, email);
CREATE INDEX idx_clients_name ON clients(tenant_id, name);
```
