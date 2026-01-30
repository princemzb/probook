import Link from 'next/link';

import { getClients } from '@/lib/actions/clients.actions';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ClientsList } from '@/components/admin/clients-list';

interface ClientsPageProps {
  params: Promise<{ tenant: string }>;
  searchParams: Promise<{ page?: string; search?: string }>;
}

// Icônes
const UsersIcon = () => (
  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
  </svg>
);

const PlusIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
  </svg>
);

export default async function ClientsPage({ params, searchParams }: ClientsPageProps) {
  const { tenant: tenantSlug } = await params;
  const searchParamsData = await searchParams;
  const page = searchParamsData.page ? parseInt(searchParamsData.page, 10) : 1;
  const search = searchParamsData.search || '';

  const { clients, total, totalPages } = await getClients(tenantSlug, {
    page,
    pageSize: 10,
    search,
  });

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-slate-100 rounded-[var(--radius-lg)]">
            <UsersIcon />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-foreground">
              Clients
            </h1>
            <p className="text-foreground-muted mt-0.5">
              {total} client{total > 1 ? 's' : ''} enregistré{total > 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <Link href={`/${tenantSlug}/admin/clients/nouveau`}>
          <Button size="lg" leftIcon={<PlusIcon />}>
            Nouveau client
          </Button>
        </Link>
      </div>

      {/* Liste des clients ou état vide */}
      {clients.length === 0 && !search ? (
        <Card className="border-dashed">
          <CardContent className="py-16 text-center">
            <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-6">
              <svg className="h-8 w-8 text-foreground-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
              </svg>
            </div>
            <h3 className="font-display text-xl font-semibold text-foreground mb-2">
              Aucun client
            </h3>
            <p className="text-foreground-muted mb-6 max-w-sm mx-auto">
              Commencez par ajouter votre premier client pour gérer vos rendez-vous et devis.
            </p>
            <Link href={`/${tenantSlug}/admin/clients/nouveau`}>
              <Button leftIcon={<PlusIcon />}>
                Ajouter un client
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <ClientsList
          tenantSlug={tenantSlug}
          clients={clients}
          currentPage={page}
          totalPages={totalPages}
          total={total}
          search={search}
        />
      )}
    </div>
  );
}
