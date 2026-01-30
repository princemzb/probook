import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getAppointment } from '@/lib/actions/appointments.actions';
import { AppointmentStatusBadge } from '@/components/admin/appointment-status-badge';
import { DeleteAppointmentButton } from '@/components/admin/delete-appointment-button';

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

const CalendarIcon = () => (
  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
  </svg>
);

const ClockIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const UserIcon = () => (
  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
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

const TagIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
  </svg>
);

const NoteIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
  </svg>
);

interface AppointmentDetailPageProps {
  params: Promise<{ tenant: string; id: string }>;
}

export default async function AppointmentDetailPage({ params }: AppointmentDetailPageProps) {
  const { tenant: tenantSlug, id } = await params;

  const appointment = await getAppointment(tenantSlug, id);

  if (!appointment) {
    notFound();
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatTime = (time: string) => {
    return time.slice(0, 5);
  };

  const formatCreatedAt = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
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
          <Link href={`/${tenantSlug}/admin/rdv`}>
            <Button variant="ghost" size="icon" className="shrink-0">
              <ArrowLeftIcon />
            </Button>
          </Link>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gold-50 rounded-[var(--radius-lg)]">
              <CalendarIcon />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="font-display text-2xl font-semibold text-foreground">
                  Rendez-vous
                </h1>
                <AppointmentStatusBadge status={appointment.status} />
              </div>
              <p className="text-foreground-muted mt-0.5 capitalize">
                {formatDate(appointment.date)}
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 ml-auto sm:ml-0">
          <Link href={`/${tenantSlug}/admin/rdv/${id}/modifier`}>
            <Button variant="outline" leftIcon={<PencilIcon />}>
              Modifier
            </Button>
          </Link>
          <DeleteAppointmentButton
            tenantSlug={tenantSlug}
            appointmentId={id}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Informations principales */}
        <div className="lg:col-span-2 space-y-6">
          {/* Date et heure */}
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gold-50 text-gold-600 rounded-[var(--radius-md)]">
                  <ClockIcon />
                </div>
                <CardTitle className="font-display text-lg">Date et heure</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-[var(--radius-md)]">
                  <div className="text-foreground-muted mt-0.5">
                    <CalendarIcon />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-foreground-muted">Date</p>
                    <p className="text-foreground font-medium capitalize">
                      {formatDate(appointment.date)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-[var(--radius-md)]">
                  <div className="text-foreground-muted mt-0.5">
                    <ClockIcon />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-foreground-muted">Horaire</p>
                    <p className="text-foreground font-medium">
                      {formatTime(appointment.start_time)} - {formatTime(appointment.end_time)}
                    </p>
                  </div>
                </div>
              </div>

              {appointment.service_type && (
                <div className="mt-4 flex items-start gap-3 p-3 bg-muted/50 rounded-[var(--radius-md)]">
                  <div className="text-foreground-muted mt-0.5">
                    <TagIcon />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-foreground-muted">Type de service</p>
                    <p className="text-foreground font-medium">{appointment.service_type}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Client */}
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 text-slate-600 rounded-[var(--radius-md)]">
                  <UserIcon />
                </div>
                <CardTitle className="font-display text-lg">Client</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-gold shrink-0">
                  <span className="text-sm font-semibold text-white">
                    {getInitials(appointment.client_name)}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-foreground text-lg">{appointment.client_name}</p>
                  <div className="mt-2 space-y-1">
                    <a
                      href={`mailto:${appointment.client_email}`}
                      className="flex items-center gap-2 text-foreground-muted hover:text-gold-600 transition-colors"
                    >
                      <MailIcon />
                      <span>{appointment.client_email}</span>
                    </a>
                    {appointment.client_phone && (
                      <a
                        href={`tel:${appointment.client_phone}`}
                        className="flex items-center gap-2 text-foreground-muted hover:text-gold-600 transition-colors"
                      >
                        <PhoneIcon />
                        <span>{appointment.client_phone}</span>
                      </a>
                    )}
                  </div>
                </div>
                {appointment.client_id && (
                  <Link href={`/${tenantSlug}/admin/clients/${appointment.client_id}`}>
                    <Button variant="outline" size="sm">
                      Voir le client
                    </Button>
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Message */}
          {appointment.message && (
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-100 text-slate-600 rounded-[var(--radius-md)]">
                    <NoteIcon />
                  </div>
                  <CardTitle className="font-display text-lg">Notes</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-foreground-muted whitespace-pre-wrap leading-relaxed">
                  {appointment.message}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Informations */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="font-display text-lg">Informations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-foreground-muted">Statut</p>
                <div className="mt-1">
                  <AppointmentStatusBadge status={appointment.status} />
                </div>
              </div>
              <div>
                <p className="text-sm text-foreground-muted">Créé le</p>
                <p className="text-foreground">{formatCreatedAt(appointment.created_at)}</p>
              </div>
            </CardContent>
          </Card>

          {/* Actions rapides */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="font-display text-lg">Actions rapides</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <a href={`mailto:${appointment.client_email}`} className="block">
                <Button variant="outline" className="w-full justify-start" leftIcon={<MailIcon />}>
                  Envoyer un email
                </Button>
              </a>
              {appointment.client_phone && (
                <a href={`tel:${appointment.client_phone}`} className="block">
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
