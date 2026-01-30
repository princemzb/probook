'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { AppointmentStatusBadge, appointmentStatusOptions } from './appointment-status-badge';
import { deleteAppointment, updateAppointmentStatus } from '@/lib/actions/appointments.actions';
import type { AppointmentStatus } from '@/lib/types';
import type { AppointmentWithClient } from '@/lib/services/appointments.service';

// Icônes
const SearchIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
  </svg>
);

const CalendarIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
  </svg>
);

const ClockIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const UserIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
  </svg>
);

const ChevronLeftIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
  </svg>
);

const EyeIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const TrashIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
  </svg>
);

interface AppointmentsListProps {
  tenantSlug: string;
  appointments: AppointmentWithClient[];
  currentPage: number;
  totalPages: number;
  total: number;
  search?: string;
  status?: AppointmentStatus;
  dateFrom?: string;
  dateTo?: string;
}

export function AppointmentsList({
  tenantSlug,
  appointments,
  currentPage,
  totalPages,
  total,
  search = '',
  status,
  dateFrom = '',
  dateTo = '',
}: AppointmentsListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchValue, setSearchValue] = useState(search);
  const [selectedStatus, setSelectedStatus] = useState<AppointmentStatus | ''>(status || '');
  const [fromDate, setFromDate] = useState(dateFrom);
  const [toDate, setToDate] = useState(dateTo);
  const [deleteModalId, setDeleteModalId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const buildUrl = (params: Record<string, string | number | undefined>) => {
    const current = new URLSearchParams(searchParams.toString());

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        current.set(key, String(value));
      } else {
        current.delete(key);
      }
    });

    return `/${tenantSlug}/admin/rdv?${current.toString()}`;
  };

  const handleSearch = () => {
    router.push(buildUrl({
      search: searchValue,
      status: selectedStatus,
      dateFrom: fromDate,
      dateTo: toDate,
      page: 1
    }));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleStatusChange = async (appointmentId: string, newStatus: AppointmentStatus) => {
    const result = await updateAppointmentStatus(tenantSlug, appointmentId, newStatus);
    if (!result.success) {
      alert(result.error);
    }
  };

  const handleDelete = async () => {
    if (!deleteModalId) return;

    setIsDeleting(true);
    const result = await deleteAppointment(tenantSlug, deleteModalId);
    setIsDeleting(false);

    if (result.success) {
      setDeleteModalId(null);
      router.refresh();
    } else {
      alert(result.error);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  };

  const formatTime = (time: string) => {
    return time.slice(0, 5);
  };

  return (
    <div className="space-y-6">
      {/* Filtres */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Rechercher un client..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onKeyDown={handleKeyDown}
                leftIcon={<SearchIcon />}
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as AppointmentStatus | '')}
                className="h-10 px-3 rounded-[var(--radius-md)] border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/20 focus:border-gold-500"
              >
                <option value="">Tous les statuts</option>
                {appointmentStatusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <Input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-40"
                placeholder="Du"
              />
              <Input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-40"
                placeholder="Au"
              />
              <Button onClick={handleSearch}>
                Filtrer
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Liste */}
      {appointments.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-4">
              <CalendarIcon />
            </div>
            <h3 className="font-display text-lg font-semibold text-foreground mb-2">
              Aucun rendez-vous
            </h3>
            <p className="text-foreground-muted mb-4">
              {search || status || dateFrom || dateTo
                ? 'Aucun rendez-vous ne correspond à vos critères.'
                : 'Créez votre premier rendez-vous pour commencer.'}
            </p>
            {!search && !status && !dateFrom && !dateTo && (
              <Link href={`/${tenantSlug}/admin/rdv/nouveau`}>
                <Button>Nouveau rendez-vous</Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="space-y-3">
            {appointments.map((appointment, index) => (
              <Card
                key={appointment.id}
                variant="interactive"
                className="animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    {/* Date et heure */}
                    <div className="flex items-center gap-3 sm:w-40 shrink-0">
                      <div className="p-2 bg-gold-50 text-gold-600 rounded-[var(--radius-md)]">
                        <CalendarIcon />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">
                          {formatDate(appointment.date)}
                        </p>
                        <p className="text-sm text-foreground-muted flex items-center gap-1">
                          <ClockIcon />
                          {formatTime(appointment.start_time)} - {formatTime(appointment.end_time)}
                        </p>
                      </div>
                    </div>

                    {/* Client */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <UserIcon />
                        <p className="font-medium text-foreground truncate">
                          {appointment.client_name}
                        </p>
                      </div>
                      <p className="text-sm text-foreground-muted truncate">
                        {appointment.client_email}
                        {appointment.client_phone && ` • ${appointment.client_phone}`}
                      </p>
                      {appointment.service_type && (
                        <p className="text-sm text-foreground-muted mt-1">
                          {appointment.service_type}
                        </p>
                      )}
                    </div>

                    {/* Statut et actions */}
                    <div className="flex items-center gap-3 sm:shrink-0">
                      <select
                        value={appointment.status}
                        onChange={(e) => handleStatusChange(appointment.id, e.target.value as AppointmentStatus)}
                        className="h-8 px-2 text-xs rounded-[var(--radius-sm)] border border-border bg-background focus:outline-none focus:ring-2 focus:ring-gold-500/20 focus:border-gold-500"
                      >
                        {appointmentStatusOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <AppointmentStatusBadge status={appointment.status} />
                      <div className="flex items-center gap-1">
                        <Link href={`/${tenantSlug}/admin/rdv/${appointment.id}`}>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <EyeIcon />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-error-500 hover:text-error-600 hover:bg-error-50"
                          onClick={() => setDeleteModalId(appointment.id)}
                        >
                          <TrashIcon />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-foreground-muted">
                {total} rendez-vous au total
              </p>
              <div className="flex items-center gap-2">
                <Link
                  href={buildUrl({ page: currentPage - 1 })}
                  className={currentPage <= 1 ? 'pointer-events-none opacity-50' : ''}
                >
                  <Button variant="outline" size="icon" disabled={currentPage <= 1}>
                    <ChevronLeftIcon />
                  </Button>
                </Link>
                <span className="text-sm text-foreground-muted px-3">
                  Page {currentPage} sur {totalPages}
                </span>
                <Link
                  href={buildUrl({ page: currentPage + 1 })}
                  className={currentPage >= totalPages ? 'pointer-events-none opacity-50' : ''}
                >
                  <Button variant="outline" size="icon" disabled={currentPage >= totalPages}>
                    <ChevronRightIcon />
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal de suppression */}
      {deleteModalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => !isDeleting && setDeleteModalId(null)}
          />
          <div className="relative bg-background rounded-[var(--radius-lg)] border border-border shadow-xl w-full max-w-md mx-4 p-6 animate-scale-in">
            <h3 className="font-display text-lg font-semibold text-foreground mb-2">
              Supprimer ce rendez-vous ?
            </h3>
            <p className="text-foreground-muted mb-6">
              Cette action est irréversible.
            </p>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setDeleteModalId(null)}
                disabled={isDeleting}
              >
                Annuler
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Suppression...' : 'Supprimer'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
