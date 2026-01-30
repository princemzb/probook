import Link from 'next/link';

import { AppointmentForm } from '@/components/admin/appointment-form';
import { Button } from '@/components/ui/button';

// Icônes
const ArrowLeftIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
  </svg>
);

const CalendarPlusIcon = () => (
  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-6h.008v.008H12v-.008zM12 15h.008v.008H12V15zm0 2.25h.008v.008H12v-.008zM9.75 15h.008v.008H9.75V15zm0 2.25h.008v.008H9.75v-.008zM7.5 15h.008v.008H7.5V15zm0 2.25h.008v.008H7.5v-.008zm6.75-4.5h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V15zm0 2.25h.008v.008h-.008v-.008zm2.25-4.5h.008v.008H16.5v-.008zm0 2.25h.008v.008H16.5V15z" />
  </svg>
);

interface NewAppointmentPageProps {
  params: Promise<{ tenant: string }>;
  searchParams: Promise<{ client?: string }>;
}

export default async function NewAppointmentPage({ params, searchParams }: NewAppointmentPageProps) {
  const { tenant: tenantSlug } = await params;
  const { client: preselectedClientId } = await searchParams;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href={`/${tenantSlug}/admin/rdv`}>
          <Button variant="ghost" size="icon" className="shrink-0">
            <ArrowLeftIcon />
          </Button>
        </Link>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gold-50 rounded-[var(--radius-lg)]">
            <CalendarPlusIcon />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-foreground">
              Nouveau rendez-vous
            </h1>
            <p className="text-foreground-muted mt-0.5">
              Planifiez un nouveau rendez-vous
            </p>
          </div>
        </div>
      </div>

      {/* Formulaire */}
      <AppointmentForm tenantSlug={tenantSlug} preselectedClientId={preselectedClientId} />
    </div>
  );
}
