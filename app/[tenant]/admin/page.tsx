import { getTenantBySlug } from '@/lib/services/tenant.service';
import { createClient } from '@/lib/supabase/server';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

// Type pour les rendez-vous
interface AppointmentResult {
  id: string;
  status: string;
}

interface DashboardPageProps {
  params: Promise<{ tenant: string }>;
}

export default async function DashboardPage({ params }: DashboardPageProps) {
  const { tenant: tenantSlug } = await params;
  const tenant = await getTenantBySlug(tenantSlug);

  if (!tenant) {
    return <div>Tenant non trouvé</div>;
  }

  const supabase = await createClient();

  // Récupérer les statistiques de base
  const [appointmentsResult, clientsResult] = await Promise.all([
    supabase
      .from('appointments')
      .select('id, status', { count: 'exact', head: false })
      .eq('tenant_id', tenant.id)
      .gte('date', new Date().toISOString().split('T')[0]),
    supabase
      .from('clients')
      .select('id', { count: 'exact', head: true })
      .eq('tenant_id', tenant.id),
  ]);

  const appointments = (appointmentsResult.data || []) as unknown as AppointmentResult[];
  const upcomingAppointments = appointments.filter(
    (a) => a.status === 'pending' || a.status === 'confirmed'
  ).length;

  const totalClients = clientsResult.count || 0;

  // Calculer les jours restants de trial
  let trialDaysLeft = 0;
  if (tenant.status === 'trial' && tenant.trial_ends_at) {
    const trialEnd = new Date(tenant.trial_ends_at);
    const now = new Date();
    trialDaysLeft = Math.max(
      0,
      Math.ceil((trialEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Bonjour, bienvenue sur {tenant.name}
        </h1>
        <p className="text-gray-500">
          Voici un aperçu de votre activité
        </p>
      </div>

      {/* Trial banner */}
      {tenant.status === 'trial' && (
        <div className="rounded-lg bg-primary/10 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-primary">
                Période d&apos;essai : {trialDaysLeft} jours restants
              </p>
              <p className="text-sm text-gray-600">
                Profitez de toutes les fonctionnalités pendant votre essai
                gratuit
              </p>
            </div>
            <button className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">
              Passer à la version payante
            </button>
          </div>
        </div>
      )}

      {/* Stats cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Rendez-vous à venir</CardDescription>
            <CardTitle className="text-3xl">{upcomingAppointments}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-500">
              Rendez-vous confirmés ou en attente
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Clients</CardDescription>
            <CardTitle className="text-3xl">{totalClients}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-500">Total des clients enregistrés</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Modules actifs</CardDescription>
            <CardTitle className="text-3xl">{tenant.modules.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-500">
              {tenant.modules.map((m) => m.module.name).join(', ') || 'Aucun'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Statut</CardDescription>
            <CardTitle className="text-3xl capitalize">
              {tenant.status === 'trial'
                ? 'Essai'
                : tenant.status === 'active'
                  ? 'Actif'
                  : tenant.status}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-500">{tenant.profession.name}</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions rapides</CardTitle>
          <CardDescription>
            Accédez rapidement aux fonctionnalités principales
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <a
              href={`/${tenant.slug}/admin/rdv`}
              className="flex items-center rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50"
            >
              <div className="mr-4 rounded-full bg-blue-100 p-2 text-blue-600">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <div>
                <p className="font-medium">Nouveau RDV</p>
                <p className="text-sm text-gray-500">Créer un rendez-vous</p>
              </div>
            </a>

            <a
              href={`/${tenant.slug}/admin/clients`}
              className="flex items-center rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50"
            >
              <div className="mr-4 rounded-full bg-green-100 p-2 text-green-600">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
              </div>
              <div>
                <p className="font-medium">Nouveau client</p>
                <p className="text-sm text-gray-500">Ajouter un client</p>
              </div>
            </a>

            <a
              href={`/${tenant.slug}/admin/galerie`}
              className="flex items-center rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50"
            >
              <div className="mr-4 rounded-full bg-purple-100 p-2 text-purple-600">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <p className="font-medium">Galerie</p>
                <p className="text-sm text-gray-500">Gérer vos photos</p>
              </div>
            </a>

            <a
              href={`/${tenant.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50"
            >
              <div className="mr-4 rounded-full bg-orange-100 p-2 text-orange-600">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
              <div>
                <p className="font-medium">Voir mon site</p>
                <p className="text-sm text-gray-500">Aperçu public</p>
              </div>
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
