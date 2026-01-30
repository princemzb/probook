import Link from 'next/link';

import { getTenantBySlug } from '@/lib/services/tenant.service';
import { createClient } from '@/lib/supabase/server';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface AppointmentResult {
  id: string;
  status: string;
}

interface DashboardPageProps {
  params: Promise<{ tenant: string }>;
}

// Icônes pour les actions rapides
const QuickActionIcon = {
  calendar: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  ),
  user: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
    </svg>
  ),
  photo: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
    </svg>
  ),
  eye: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
};

// Icônes pour les stats
const StatIcon = {
  calendar: (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
    </svg>
  ),
  users: (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
    </svg>
  ),
  puzzle: (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 6.087c0-.355.186-.676.401-.959.221-.29.349-.634.349-1.003 0-1.036-1.007-1.875-2.25-1.875s-2.25.84-2.25 1.875c0 .369.128.713.349 1.003.215.283.401.604.401.959v0a.64.64 0 01-.657.643 48.39 48.39 0 01-4.163-.3c.186 1.613.293 3.25.315 4.907a.656.656 0 01-.658.663v0c-.355 0-.676-.186-.959-.401a1.647 1.647 0 00-1.003-.349c-1.036 0-1.875 1.007-1.875 2.25s.84 2.25 1.875 2.25c.369 0 .713-.128 1.003-.349.283-.215.604-.401.959-.401v0c.31 0 .555.26.532.57a48.039 48.039 0 01-.642 5.056c1.518.19 3.058.309 4.616.354a.64.64 0 00.657-.643v0c0-.355-.186-.676-.401-.959a1.647 1.647 0 01-.349-1.003c0-1.035 1.008-1.875 2.25-1.875 1.243 0 2.25.84 2.25 1.875 0 .369-.128.713-.349 1.003-.215.283-.4.604-.4.959v0c0 .333.277.599.61.58a48.1 48.1 0 005.427-.63 48.05 48.05 0 00.582-4.717.532.532 0 00-.533-.57v0c-.355 0-.676.186-.959.401-.29.221-.634.349-1.003.349-1.035 0-1.875-1.007-1.875-2.25s.84-2.25 1.875-2.25c.37 0 .713.128 1.003.349.283.215.604.401.96.401v0a.656.656 0 00.658-.663 48.422 48.422 0 00-.37-5.36c-1.886.342-3.81.574-5.766.689a.578.578 0 01-.61-.58v0z" />
    </svg>
  ),
  check: (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
};

export default async function DashboardPage({ params }: DashboardPageProps) {
  const { tenant: tenantSlug } = await params;
  const tenant = await getTenantBySlug(tenantSlug);

  if (!tenant) {
    return <div>Tenant non trouvé</div>;
  }

  const supabase = await createClient();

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

  let trialDaysLeft = 0;
  if (tenant.status === 'trial' && tenant.trial_ends_at) {
    const trialEnd = new Date(tenant.trial_ends_at);
    const now = new Date();
    trialDaysLeft = Math.max(
      0,
      Math.ceil((trialEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    );
  }

  const stats = [
    {
      label: 'Rendez-vous à venir',
      value: upcomingAppointments,
      description: 'Confirmés ou en attente',
      icon: StatIcon.calendar,
      color: 'text-gold-600 bg-gold-50',
    },
    {
      label: 'Clients',
      value: totalClients,
      description: 'Total enregistrés',
      icon: StatIcon.users,
      color: 'text-slate-600 bg-slate-100',
    },
    {
      label: 'Modules actifs',
      value: tenant.modules.length,
      description: tenant.modules.map((m) => m.module.name).join(', ') || 'Aucun',
      icon: StatIcon.puzzle,
      color: 'text-navy-500 bg-slate-100',
    },
    {
      label: 'Statut',
      value: tenant.status === 'trial' ? 'Essai' : tenant.status === 'active' ? 'Actif' : tenant.status,
      description: tenant.profession.name,
      icon: StatIcon.check,
      color: tenant.status === 'active' ? 'text-success-600 bg-success-50' : 'text-warning-600 bg-warning-50',
    },
  ];

  const quickActions = [
    {
      href: `/${tenant.slug}/admin/rdv`,
      label: 'Nouveau RDV',
      description: 'Créer un rendez-vous',
      icon: QuickActionIcon.calendar,
      color: 'bg-gold-500 text-white',
    },
    {
      href: `/${tenant.slug}/admin/clients/nouveau`,
      label: 'Nouveau client',
      description: 'Ajouter un client',
      icon: QuickActionIcon.user,
      color: 'bg-slate-700 text-white',
    },
    {
      href: `/${tenant.slug}/admin/galerie`,
      label: 'Galerie',
      description: 'Gérer vos photos',
      icon: QuickActionIcon.photo,
      color: 'bg-slate-600 text-white',
    },
    {
      href: `/${tenant.slug}`,
      label: 'Voir mon site',
      description: 'Aperçu public',
      icon: QuickActionIcon.eye,
      color: 'bg-navy-500 text-white',
      external: true,
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-semibold text-foreground">
          Bonjour, bienvenue
        </h1>
        <p className="mt-1 text-foreground-muted">
          Voici un aperçu de votre activité sur <span className="font-medium text-foreground">{tenant.name}</span>
        </p>
      </div>

      {/* Trial banner */}
      {tenant.status === 'trial' && (
        <div className="relative overflow-hidden rounded-[var(--radius-lg)] bg-gradient-to-r from-gold-500 to-gold-600 p-6 shadow-gold">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
          <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />

          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="text-white">
              <p className="text-lg font-semibold">
                Période d&apos;essai : {trialDaysLeft} jours restants
              </p>
              <p className="text-gold-100 text-sm mt-1">
                Profitez de toutes les fonctionnalités pendant votre essai gratuit
              </p>
            </div>
            <Button
              variant="secondary"
              className="bg-white text-gold-600 hover:bg-gold-50 shadow-sm shrink-0"
            >
              Passer à la version payante
            </Button>
          </div>
        </div>
      )}

      {/* Stats cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 stagger-children">
        {stats.map((stat, index) => (
          <Card key={index} variant="default" className="relative overflow-hidden">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription className="text-sm">{stat.label}</CardDescription>
                <div className={`p-2 rounded-[var(--radius-md)] ${stat.color}`}>
                  {stat.icon}
                </div>
              </div>
              <CardTitle className="text-3xl font-display tracking-tight">
                {stat.value}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-foreground-muted truncate">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick actions */}
      <Card>
        <CardHeader>
          <CardTitle className="font-display">Actions rapides</CardTitle>
          <CardDescription>
            Accédez rapidement aux fonctionnalités principales
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quickActions.map((action, index) => (
              <Link
                key={index}
                href={action.href}
                target={action.external ? '_blank' : undefined}
                rel={action.external ? 'noopener noreferrer' : undefined}
                className="group flex items-center gap-4 rounded-[var(--radius-lg)] border border-border p-4 transition-all duration-[var(--duration-fast)] hover:border-border-strong hover:shadow-md"
              >
                <div className={`shrink-0 p-2.5 rounded-[var(--radius-md)] ${action.color} transition-transform duration-[var(--duration-fast)] group-hover:scale-105`}>
                  {action.icon}
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-foreground truncate">{action.label}</p>
                  <p className="text-sm text-foreground-muted truncate">{action.description}</p>
                </div>
                <svg
                  className="h-4 w-4 ml-auto text-foreground-muted opacity-0 -translate-x-2 transition-all duration-[var(--duration-fast)] group-hover:opacity-100 group-hover:translate-x-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
