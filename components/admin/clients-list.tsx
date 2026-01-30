'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { deleteClient } from '@/lib/actions/clients.actions';
import { cn } from '@/lib/utils/cn';
import type { ClientWithStats } from '@/lib/services/clients.service';

interface ClientsListProps {
  tenantSlug: string;
  clients: ClientWithStats[];
  currentPage: number;
  totalPages: number;
  total: number;
  search: string;
}

// Icônes
const SearchIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
  </svg>
);

const MailIcon = () => (
  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
  </svg>
);

const PhoneIcon = () => (
  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
  </svg>
);

const CalendarIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
  </svg>
);

const BuildingIcon = () => (
  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
  </svg>
);

const TrashIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
  </svg>
);

const AlertIcon = () => (
  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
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

const LoaderIcon = () => (
  <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);

export function ClientsList({
  tenantSlug,
  clients,
  currentPage,
  totalPages,
  total,
  search: initialSearch,
}: ClientsListProps) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);
  const [deleteModal, setDeleteModal] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!deleteModal) return;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      const result = await deleteClient(tenantSlug, deleteModal.id);
      if (result.success) {
        setDeleteModal(null);
        router.refresh();
      } else {
        setDeleteError(result.error || 'Erreur lors de la suppression');
      }
    } catch {
      setDeleteError('Erreur lors de la suppression');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    params.set('page', '1');
    router.push(`/${tenantSlug}/admin/clients?${params.toString()}`);
  };

  const goToPage = (page: number) => {
    const params = new URLSearchParams();
    if (initialSearch) params.set('search', initialSearch);
    params.set('page', page.toString());
    router.push(`/${tenantSlug}/admin/clients?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      {/* Recherche */}
      <form onSubmit={handleSearch} className="flex gap-3">
        <div className="relative flex-1">
          <Input
            type="text"
            placeholder="Rechercher par nom, email ou entreprise..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<SearchIcon />}
            inputSize="md"
          />
        </div>
        <Button type="submit" variant="secondary">
          Rechercher
        </Button>
        {initialSearch && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setSearch('');
              router.push(`/${tenantSlug}/admin/clients`);
            }}
          >
            Effacer
          </Button>
        )}
      </form>

      {/* Liste */}
      <Card>
        {clients.length === 0 ? (
          <div className="p-12 text-center text-foreground-muted">
            <p>Aucun client trouvé pour &quot;{initialSearch}&quot;</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {clients.map((client, index) => (
              <div
                key={client.id}
                className={cn(
                  'flex items-center gap-3 p-4',
                  'transition-colors duration-[var(--duration-fast)]',
                  'hover:bg-muted/50'
                )}
                style={{ animationDelay: `${index * 30}ms` }}
              >
                {/* Avatar */}
                <div className="shrink-0 h-10 w-10 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-white font-semibold text-sm shadow-sm">
                  {client.name.charAt(0).toUpperCase()}
                </div>

                {/* Info */}
                <Link
                  href={`/${tenantSlug}/admin/clients/${client.id}`}
                  className="flex-1 min-w-0"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-medium text-foreground truncate">
                          {client.name}
                        </h3>
                        {client.company && (
                          <span className="inline-flex items-center gap-1 text-xs text-foreground-muted bg-muted px-2 py-0.5 rounded-full">
                            <BuildingIcon />
                            {client.company}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-sm text-foreground-muted">
                        {client.email && (
                          <span className="flex items-center gap-1.5">
                            <MailIcon />
                            {client.email}
                          </span>
                        )}
                        {client.phone && (
                          <span className="flex items-center gap-1.5">
                            <PhoneIcon />
                            {client.phone}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="hidden sm:flex items-center gap-6 text-sm shrink-0">
                      <div className="text-center">
                        <div className="flex items-center gap-1.5 text-foreground-muted">
                          <CalendarIcon />
                          <span className="font-semibold text-foreground">
                            {client.appointments_count}
                          </span>
                        </div>
                        <span className="text-xs text-foreground-muted">RDV</span>
                      </div>
                    </div>
                  </div>
                </Link>

                {/* Actions */}
                <button
                  onClick={() => setDeleteModal({ id: client.id, name: client.name })}
                  className={cn(
                    'shrink-0 p-2 rounded-[var(--radius-md)]',
                    'text-foreground-muted',
                    'transition-all duration-[var(--duration-fast)]',
                    'hover:text-error-500 hover:bg-error-50'
                  )}
                  title="Supprimer le client"
                >
                  <TrashIcon />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-foreground-muted">
            Page {currentPage} sur {totalPages} ({total} client{total > 1 ? 's' : ''})
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => goToPage(currentPage - 1)}
              leftIcon={<ChevronLeftIcon />}
            >
              Précédent
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => goToPage(currentPage + 1)}
              rightIcon={<ChevronRightIcon />}
            >
              Suivant
            </Button>
          </div>
        </div>
      )}

      {/* Modal de confirmation de suppression */}
      {deleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => !isDeleting && setDeleteModal(null)}
          />

          {/* Modal */}
          <div className="relative bg-card rounded-[var(--radius-xl)] border border-border shadow-elevated w-full max-w-md animate-scale-in">
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-error-50 rounded-full text-error-500">
                  <AlertIcon />
                </div>
                <div className="flex-1">
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    Supprimer ce client ?
                  </h3>
                  <p className="text-foreground-muted mt-2">
                    Vous êtes sur le point de supprimer <strong className="text-foreground">{deleteModal.name}</strong> ainsi que toutes ses données :
                  </p>
                  <ul className="mt-3 text-sm text-foreground-muted space-y-1">
                    <li className="flex items-center gap-2">
                      <span className="h-1 w-1 rounded-full bg-foreground-muted" />
                      Tous les rendez-vous associés
                    </li>
                  </ul>
                  <p className="mt-4 text-sm text-error-500 font-medium">
                    Cette action est irréversible.
                  </p>
                  {deleteError && (
                    <p className="mt-3 text-sm text-error-500 bg-error-50 p-3 rounded-[var(--radius-md)]">
                      {deleteError}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 px-6 pb-6">
              <Button
                variant="outline"
                onClick={() => setDeleteModal(null)}
                disabled={isDeleting}
              >
                Annuler
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={isDeleting}
                leftIcon={isDeleting ? <LoaderIcon /> : <TrashIcon />}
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
