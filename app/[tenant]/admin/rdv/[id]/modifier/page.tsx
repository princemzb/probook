import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { AppointmentForm } from '@/components/admin/appointment-form';
import { getAppointment } from '@/lib/actions/appointments.actions';

// Icônes
const ArrowLeftIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
  </svg>
);

const PencilIcon = () => (
  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
  </svg>
);

interface EditAppointmentPageProps {
  params: Promise<{ tenant: string; id: string }>;
}

export default async function EditAppointmentPage({ params }: EditAppointmentPageProps) {
  const { tenant: tenantSlug, id } = await params;

  const appointment = await getAppointment(tenantSlug, id);

  if (!appointment) {
    notFound();
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href={`/${tenantSlug}/admin/rdv/${id}`}>
          <Button variant="ghost" size="icon" className="shrink-0">
            <ArrowLeftIcon />
          </Button>
        </Link>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-slate-100 rounded-[var(--radius-lg)]">
            <PencilIcon />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-foreground">
              Modifier le rendez-vous
            </h1>
            <p className="text-foreground-muted mt-0.5">
              {formatDate(appointment.date)} avec {appointment.client_name}
            </p>
          </div>
        </div>
      </div>

      {/* Formulaire */}
      <AppointmentForm tenantSlug={tenantSlug} appointment={appointment} />
    </div>
  );
}
