import Link from 'next/link';

import { getAppointments } from '@/lib/actions/appointments.actions';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { AppointmentsList } from '@/components/admin/appointments-list';
import type { AppointmentStatus } from '@/lib/types';

interface AppointmentsPageProps {
  params: Promise<{ tenant: string }>;
  searchParams: Promise<{
    page?: string;
    search?: string;
    status?: AppointmentStatus;
    dateFrom?: string;
    dateTo?: string;
  }>;
}

// Icônes
const CalendarIcon = () => (
  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
  </svg>
);

const PlusIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
  </svg>
);

export default async function AppointmentsPage({ params, searchParams }: AppointmentsPageProps) {
  const { tenant: tenantSlug } = await params;
  const searchParamsData = await searchParams;
  const page = searchParamsData.page ? parseInt(searchParamsData.page, 10) : 1;
  const search = searchParamsData.search || '';
  const status = searchParamsData.status;
  const dateFrom = searchParamsData.dateFrom || '';
  const dateTo = searchParamsData.dateTo || '';

  const { appointments, total, totalPages } = await getAppointments(tenantSlug, {
    page,
    pageSize: 10,
    search,
    status,
    dateFrom,
    dateTo,
  });

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gold-50 rounded-[var(--radius-lg)]">
            <CalendarIcon />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-foreground">
              Rendez-vous
            </h1>
            <p className="text-foreground-muted mt-0.5">
              {total} rendez-vous enregistré{total > 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <Link href={`/${tenantSlug}/admin/rdv/nouveau`}>
          <Button size="lg" leftIcon={<PlusIcon />}>
            Nouveau rendez-vous
          </Button>
        </Link>
      </div>

      {/* Liste des rendez-vous ou état vide */}
      {appointments.length === 0 && !search && !status && !dateFrom && !dateTo ? (
        <Card className="border-dashed">
          <CardContent className="py-16 text-center">
            <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-6">
              <svg className="h-8 w-8 text-foreground-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-6h.008v.008H12v-.008zM12 15h.008v.008H12V15zm0 2.25h.008v.008H12v-.008zM9.75 15h.008v.008H9.75V15zm0 2.25h.008v.008H9.75v-.008zM7.5 15h.008v.008H7.5V15zm0 2.25h.008v.008H7.5v-.008zm6.75-4.5h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V15zm0 2.25h.008v.008h-.008v-.008zm2.25-4.5h.008v.008H16.5v-.008zm0 2.25h.008v.008H16.5V15z" />
              </svg>
            </div>
            <h3 className="font-display text-xl font-semibold text-foreground mb-2">
              Aucun rendez-vous
            </h3>
            <p className="text-foreground-muted mb-6 max-w-sm mx-auto">
              Commencez par planifier votre premier rendez-vous pour organiser votre agenda.
            </p>
            <Link href={`/${tenantSlug}/admin/rdv/nouveau`}>
              <Button leftIcon={<PlusIcon />}>
                Planifier un rendez-vous
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <AppointmentsList
          tenantSlug={tenantSlug}
          appointments={appointments}
          currentPage={page}
          totalPages={totalPages}
          total={total}
          search={search}
          status={status}
          dateFrom={dateFrom}
          dateTo={dateTo}
        />
      )}
    </div>
  );
}
