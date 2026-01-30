import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getClient } from '@/lib/actions/clients.actions';
import { ClientsService } from '@/lib/services/clients.service';
import { createClient } from '@/lib/supabase/server';
import { DeleteClientButton } from '@/components/admin/delete-client-button';

// Icônes
const ArrowLeftIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
  </svg>
);

const PencilIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
  </svg>
);

const MailIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
  </svg>
);

const PhoneIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
  </svg>
);

const BuildingIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
  </svg>
);

const MapPinIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
  </svg>
);

const CalendarIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
  </svg>
);

const UserIcon = () => (
  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
  </svg>
);

const NoteIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
  </svg>
);

interface ClientDetailPageProps {
  params: Promise<{ tenant: string; id: string }>;
}

async function getTenantId(slug: string): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('tenants')
    .select('id')
    .eq('slug', slug)
    .single<{ id: string }>();
  return data?.id || null;
}

export default async function ClientDetailPage({ params }: ClientDetailPageProps) {
  const { tenant: tenantSlug, id } = await params;

  const client = await getClient(tenantSlug, id);

  if (!client) {
    notFound();
  }

  // Récupérer les stats
  const tenantId = await getTenantId(tenantSlug);
  const stats = tenantId
    ? await ClientsService.getClientStats(tenantId, id)
    : { appointments_count: 0 };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  // Obtenir les initiales
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href={`/${tenantSlug}/admin/clients`}>
            <Button variant="ghost" size="icon" className="shrink-0">
              <ArrowLeftIcon />
            </Button>
          </Link>
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-gold">
              <span className="text-lg font-semibold text-white">
                {getInitials(client.name)}
              </span>
            </div>
            <div>
              <h1 className="font-display text-2xl font-semibold text-foreground">
                {client.name}
              </h1>
              <p className="text-foreground-muted mt-0.5">
                Client depuis le {formatDate(client.created_at)}
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 ml-auto sm:ml-0">
          <Link href={`/${tenantSlug}/admin/clients/${id}/modifier`}>
            <Button variant="outline" leftIcon={<PencilIcon />}>
              Modifier
            </Button>
          </Link>
          <DeleteClientButton
            tenantSlug={tenantSlug}
            clientId={id}
            clientName={client.name}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Informations */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gold-50 text-gold-600 rounded-[var(--radius-md)]">
                  <UserIcon />
                </div>
                <CardTitle className="font-display text-lg">Informations</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                {client.email && (
                  <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-[var(--radius-md)]">
                    <div className="text-foreground-muted mt-0.5">
                      <MailIcon />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-foreground-muted">Email</p>
                      <a
                        href={`mailto:${client.email}`}
                        className="text-foreground hover:text-gold-600 transition-colors truncate block"
                      >
                        {client.email}
                      </a>
                    </div>
                  </div>
                )}

                {client.phone && (
                  <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-[var(--radius-md)]">
                    <div className="text-foreground-muted mt-0.5">
                      <PhoneIcon />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-foreground-muted">Téléphone</p>
                      <a
                        href={`tel:${client.phone}`}
                        className="text-foreground hover:text-gold-600 transition-colors"
                      >
                        {client.phone}
                      </a>
                    </div>
                  </div>
                )}

                {client.company && (
                  <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-[var(--radius-md)]">
                    <div className="text-foreground-muted mt-0.5">
                      <BuildingIcon />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-foreground-muted">Entreprise</p>
                      <p className="text-foreground">{client.company}</p>
                    </div>
                  </div>
                )}

                {(client.address || client.city) && (
                  <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-[var(--radius-md)]">
                    <div className="text-foreground-muted mt-0.5">
                      <MapPinIcon />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-foreground-muted">Adresse</p>
                      <p className="text-foreground">
                        {client.address}
                        {client.address && client.city && <br />}
                        {client.postal_code} {client.city}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {client.notes && (
                <div className="mt-6 pt-6 border-t border-border">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="text-foreground-muted">
                      <NoteIcon />
                    </div>
                    <p className="text-sm font-medium text-foreground">Notes</p>
                  </div>
                  <p className="text-foreground-muted whitespace-pre-wrap leading-relaxed">
                    {client.notes}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Stats */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="font-display text-lg">Statistiques</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gold-50 rounded-[var(--radius-md)]">
                <div className="flex items-center gap-3">
                  <div className="text-gold-600">
                    <CalendarIcon />
                  </div>
                  <span className="text-foreground font-medium">Rendez-vous</span>
                </div>
                <span className="text-2xl font-display font-semibold text-gold-600">
                  {stats.appointments_count}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Actions rapides */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="font-display text-lg">Actions rapides</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href={`/${tenantSlug}/admin/rdv?client=${id}`} className="block">
                <Button variant="outline" className="w-full justify-start" leftIcon={<CalendarIcon />}>
                  Nouveau rendez-vous
                </Button>
              </Link>
              {client.email && (
                <a href={`mailto:${client.email}`} className="block">
                  <Button variant="outline" className="w-full justify-start" leftIcon={<MailIcon />}>
                    Envoyer un email
                  </Button>
                </a>
              )}
              {client.phone && (
                <a href={`tel:${client.phone}`} className="block">
                  <Button variant="outline" className="w-full justify-start" leftIcon={<PhoneIcon />}>
                    Appeler
                  </Button>
                </a>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
