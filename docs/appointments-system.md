# Gestion des Rendez-vous - Documentation Technique

## Vue d'ensemble

Le module de gestion des rendez-vous permet aux tenants de gérer leur agenda avec les fonctionnalités suivantes :
- Liste paginée avec filtres (recherche, statut, plage de dates)
- Création, modification et suppression de rendez-vous
- Vérification de disponibilité des créneaux
- Changement de statut en temps réel
- Recherche de clients existants lors de la création
- Protection multi-tenant (isolation des données)

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Pages (RSC)                              │
│  [tenant]/admin/rdv/page.tsx ──────────────────────────────────│
│  [tenant]/admin/rdv/nouveau/page.tsx                            │
│  [tenant]/admin/rdv/[id]/page.tsx                               │
│  [tenant]/admin/rdv/[id]/modifier/page.tsx                      │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Server Actions                               │
│              lib/actions/appointments.actions.ts                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ getAppointments()         - Liste paginée avec filtres   │  │
│  │ getAppointment()          - Détail d'un RDV              │  │
│  │ getUpcomingAppointments() - RDV à venir (dashboard)      │  │
│  │ getAppointmentsByDate()   - RDV d'une journée            │  │
│  │ getAppointmentsByDateRange() - RDV sur période           │  │
│  │ getClientAppointments()   - RDV d'un client              │  │
│  │ createAppointment()       - Création + vérif dispo       │  │
│  │ updateAppointment()       - Mise à jour + vérif dispo    │  │
│  │ updateAppointmentStatus() - Changement de statut         │  │
│  │ deleteAppointment()       - Suppression                  │  │
│  │ getAppointmentCountsByStatus() - Stats par statut        │  │
│  └──────────────────────────────────────────────────────────┘  │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Service Layer                                │
│              lib/services/appointments.service.ts               │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ AppointmentsService.getAll()         - Avec pagination   │  │
│  │ AppointmentsService.getById()        - Single RDV        │  │
│  │ AppointmentsService.getUpcoming()    - RDV à venir       │  │
│  │ AppointmentsService.getByDate()      - RDV d'un jour     │  │
│  │ AppointmentsService.getByDateRange() - RDV sur période   │  │
│  │ AppointmentsService.getByClientId()  - RDV d'un client   │  │
│  │ AppointmentsService.create()         - Insert            │  │
│  │ AppointmentsService.update()         - Partial update    │  │
│  │ AppointmentsService.updateStatus()   - Status only       │  │
│  │ AppointmentsService.delete()         - Suppression       │  │
│  │ AppointmentsService.countByStatus()  - Stats             │  │
│  │ AppointmentsService.isSlotAvailable() - Vérif dispo      │  │
│  └──────────────────────────────────────────────────────────┘  │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Supabase (Service Client)                    │
│              Bypass RLS pour opérations admin                   │
│                    Table: appointments                          │
└─────────────────────────────────────────────────────────────────┘
```

## Fichiers impliqués

### Service & Actions
| Fichier | Rôle |
|---------|------|
| `lib/services/appointments.service.ts` | Logique métier, requêtes Supabase |
| `lib/actions/appointments.actions.ts` | Server Actions Next.js, validation |

### Pages
| Fichier | Route | Description |
|---------|-------|-------------|
| `app/[tenant]/admin/rdv/page.tsx` | `/[tenant]/admin/rdv` | Liste des RDV |
| `app/[tenant]/admin/rdv/nouveau/page.tsx` | `/[tenant]/admin/rdv/nouveau` | Création |
| `app/[tenant]/admin/rdv/[id]/page.tsx` | `/[tenant]/admin/rdv/[id]` | Détail RDV |
| `app/[tenant]/admin/rdv/[id]/modifier/page.tsx` | `/[tenant]/admin/rdv/[id]/modifier` | Édition |

### Composants
| Fichier | Description |
|---------|-------------|
| `components/admin/appointment-form.tsx` | Formulaire création/édition avec recherche client |
| `components/admin/appointments-list.tsx` | Liste avec filtres, pagination et actions |
| `components/admin/appointment-status-badge.tsx` | Badge de statut coloré |
| `components/admin/delete-appointment-button.tsx` | Bouton suppression avec confirmation |

## Concepts clés

### Statuts de rendez-vous

```typescript
type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

// Configuration des statuts
const statusConfig = {
  pending:   { label: 'En attente', className: 'bg-warning-50 text-warning-700' },
  confirmed: { label: 'Confirmé',   className: 'bg-success-50 text-success-700' },
  cancelled: { label: 'Annulé',     className: 'bg-error-50 text-error-700' },
  completed: { label: 'Terminé',    className: 'bg-slate-100 text-slate-700' },
};
```

### Vérification de disponibilité

Avant chaque création ou modification de RDV, on vérifie qu'aucun autre RDV ne chevauche le créneau demandé :

```typescript
// lib/services/appointments.service.ts
static async isSlotAvailable(
  tenantId: string,
  date: string,
  startTime: string,
  endTime: string,
  excludeAppointmentId?: string  // Pour les mises à jour
): Promise<boolean> {
  const supabase = await createServiceClient();

  let query = supabase
    .from('appointments')
    .select('id', { count: 'exact', head: true })
    .eq('tenant_id', tenantId)
    .eq('date', date)
    .in('status', ['pending', 'confirmed'])
    .or(`and(start_time.lt.${endTime},end_time.gt.${startTime})`);

  if (excludeAppointmentId) {
    query = query.neq('id', excludeAppointmentId);
  }

  const { count } = await query;
  return (count || 0) === 0;
}
```

### Filtres et pagination

```typescript
// lib/services/appointments.service.ts
interface AppointmentsFilters {
  search?: string;           // Recherche nom/email/téléphone client
  status?: AppointmentStatus | AppointmentStatus[];
  clientId?: string;
  dateFrom?: string;         // Format: YYYY-MM-DD
  dateTo?: string;
  page?: number;
  pageSize?: number;
}

static async getAll(tenantId: string, filters: AppointmentsFilters = {}) {
  // Filtre par recherche
  if (search) {
    query = query.or(
      `client_name.ilike.%${search}%,` +
      `client_email.ilike.%${search}%,` +
      `client_phone.ilike.%${search}%`
    );
  }

  // Filtre par statut (simple ou multiple)
  if (status) {
    if (Array.isArray(status)) {
      query = query.in('status', status);
    } else {
      query = query.eq('status', status);
    }
  }

  // Filtre par plage de dates
  if (dateFrom) query = query.gte('date', dateFrom);
  if (dateTo) query = query.lte('date', dateTo);
  // ...
}
```

### Recherche de client existant

Le formulaire de création permet de rechercher un client existant avec auto-complétion :

```typescript
// components/admin/appointment-form.tsx
const [clientSearch, setClientSearch] = useState('');
const [clientResults, setClientResults] = useState<Client[]>([]);

// Debounce search
useEffect(() => {
  if (clientSearch.length < 2) {
    setClientResults([]);
    return;
  }

  const timeoutId = setTimeout(async () => {
    const results = await searchClients(tenantSlug, clientSearch);
    setClientResults(results);
  }, 300);

  return () => clearTimeout(timeoutId);
}, [clientSearch, tenantSlug]);

const handleClientSelect = (client: Client) => {
  setFormData(prev => ({
    ...prev,
    client_id: client.id,
    client_name: client.name,
    client_email: client.email || '',
    client_phone: client.phone || '',
  }));
};
```

## Flux de données

### Création d'un rendez-vous

```
1. Utilisateur remplit AppointmentForm
   - Recherche client existant OU saisie manuelle
   - Sélection date/heure
   - Type de service (optionnel)
2. onSubmit() appelle createAppointment(tenantSlug, data)
3. Action résout tenantId depuis slug
4. Vérification: créneau disponible (isSlotAvailable)
5. Si indisponible: retourne erreur
6. AppointmentsService.create(tenantId, data)
7. Insert Supabase avec tenant_id, status='pending', source='admin'
8. revalidatePath() pour refresh liste et dashboard
9. Redirect vers page de détail ou liste
```

### Changement de statut

```
1. Dans AppointmentsList, utilisateur change le select de statut
2. handleStatusChange() appelle updateAppointmentStatus()
3. Action vérifie tenantId
4. AppointmentsService.updateStatus() met à jour uniquement le status
5. revalidatePath() pour refresh
6. UI se met à jour avec le nouveau statut
```

### Filtrage des rendez-vous

```
1. Utilisateur modifie filtres (search, status, dates)
2. Click "Filtrer" déclenche handleSearch()
3. Router.push avec query params (?search=X&status=Y&dateFrom=Z)
4. Page re-render côté serveur (RSC)
5. getAppointments() avec les filtres
6. AppointmentsService.getAll() construit la requête filtrée
7. Retour liste paginée
```

## Points d'extension

### Ajout de rappels automatiques

Pour envoyer des rappels avant les RDV :

```typescript
// lib/services/reminders.service.ts (nouveau)
export class RemindersService {
  static async getUpcomingForReminder(hours: number = 24) {
    const now = new Date();
    const reminderTime = new Date(now.getTime() + hours * 60 * 60 * 1000);

    // Récupérer RDV confirmés dans les X prochaines heures
    // sans rappel déjà envoyé
    // ...
  }

  static async sendReminder(appointmentId: string) {
    // Envoyer email/SMS
    // Marquer comme rappel envoyé
  }
}
```

### Intégration calendrier externe

Pour synchroniser avec Google Calendar :

```typescript
// lib/services/calendar-sync.service.ts (nouveau)
export class CalendarSyncService {
  static async syncToGoogleCalendar(tenantId: string, appointment: Appointment) {
    // Créer événement Google Calendar
    // Stocker google_event_id dans l'appointment
  }

  static async updateGoogleCalendarEvent(appointment: Appointment) {
    // Mettre à jour événement existant
  }
}
```

### Récurrence de rendez-vous

Pour ajouter des RDV récurrents :

1. Ajouter champs `recurrence_rule`, `parent_appointment_id` dans la table
2. Créer `RecurrenceService` pour générer les occurrences
3. Modifier `create()` pour créer les RDV enfants

## Maintenance

### Exécuter les tests

```bash
# Tests unitaires (service + actions)
pnpm test:run

# Tests E2E (Playwright) - nécessite serveur dev actif
pnpm test:e2e e2e/appointments.spec.ts

# Vérification build
pnpm build
```

### Tests E2E couverts (`e2e/appointments.spec.ts`)

| Test | Description |
|------|-------------|
| affiche la page de liste des rendez-vous vide | Vérifie l'affichage initial sans données |
| navigue vers la page de création de rendez-vous | Navigation vers `/admin/rdv/nouveau` |
| affiche le formulaire de création avec tous les champs | Tous les champs sont visibles |
| validation des champs obligatoires | Validation HTML5 sur le nom client |
| crée un nouveau rendez-vous avec succès | Création complète avec client, date, service |
| affiche le rendez-vous créé dans la liste | Vérification que le RDV apparaît |
| filtre par statut fonctionne | Filtrage "En attente" vs "Confirmé" |
| change le statut d'un rendez-vous depuis la liste | Changement de statut inline |
| ouvre la page de détail du rendez-vous | Navigation vers la page de détail |
| navigue vers la page d'édition du rendez-vous | Accès au formulaire d'édition |
| met à jour un rendez-vous avec succès | Modification du type de service |
| recherche de rendez-vous fonctionne | Recherche par nom client |
| affiche un message si aucun résultat de recherche | Message "Aucun rendez-vous ne correspond" |
| supprime un rendez-vous avec confirmation | Modal de confirmation + suppression |

### Schéma base de données

La table `appointments` est définie dans la migration :

```sql
CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  client_name TEXT NOT NULL,
  client_email TEXT NOT NULL,
  client_phone TEXT,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  service_type TEXT,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  source TEXT DEFAULT 'admin',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour performances
CREATE INDEX idx_appointments_tenant_id ON appointments(tenant_id);
CREATE INDEX idx_appointments_date ON appointments(tenant_id, date);
CREATE INDEX idx_appointments_client ON appointments(tenant_id, client_id);
CREATE INDEX idx_appointments_status ON appointments(tenant_id, status);
```

### Évolutions futures

- **Vue calendrier** : Affichage semaine/mois avec drag-and-drop
- **Réservation en ligne** : Page publique pour prise de RDV par les clients
- **Notifications** : Email/SMS de confirmation et rappel
- **Paiement en ligne** : Acompte lors de la réservation
