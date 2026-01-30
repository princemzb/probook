'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { deleteClient } from '@/lib/actions/clients.actions';

// Icônes
const TrashIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
  </svg>
);

const AlertTriangleIcon = () => (
  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
  </svg>
);

const LoaderIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);

interface DeleteClientButtonProps {
  tenantSlug: string;
  clientId: string;
  clientName: string;
}

export function DeleteClientButton({
  tenantSlug,
  clientId,
  clientName,
}: DeleteClientButtonProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setIsDeleting(true);
    setError(null);

    try {
      const result = await deleteClient(tenantSlug, clientId);
      if (result.success) {
        router.push(`/${tenantSlug}/admin/clients`);
      } else {
        setError(result.error || 'Erreur lors de la suppression');
      }
    } catch {
      setError('Erreur lors de la suppression');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Button
        variant="destructive"
        onClick={() => setIsOpen(true)}
        leftIcon={<TrashIcon />}
      >
        Supprimer
      </Button>

      {/* Modal de confirmation */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => !isDeleting && setIsOpen(false)}
          />
          <div className="relative bg-background rounded-[var(--radius-lg)] border border-border shadow-xl w-full max-w-md mx-4 p-6 animate-scale-in">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-error-50 rounded-full shrink-0">
                <AlertTriangleIcon />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-display text-lg font-semibold text-foreground">
                  Supprimer ce client ?
                </h3>
                <p className="text-foreground-muted mt-2">
                  Vous êtes sur le point de supprimer{' '}
                  <strong className="text-foreground">{clientName}</strong> ainsi que toutes ses données :
                </p>
                <ul className="mt-3 text-sm text-foreground-muted space-y-1">
                  <li className="flex items-center gap-2">
                    <span className="w-1 h-1 bg-foreground-muted rounded-full" />
                    Tous les rendez-vous associés
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1 h-1 bg-foreground-muted rounded-full" />
                    Tous les devis et factures
                  </li>
                </ul>
                <p className="mt-3 text-sm text-error-600 font-medium">
                  Cette action est irréversible.
                </p>
                {error && (
                  <p className="mt-3 text-sm text-error-600 bg-error-50 border border-error-200 p-2 rounded-[var(--radius-sm)]">
                    {error}
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-6">
              <Button
                variant="outline"
                onClick={() => setIsOpen(false)}
                disabled={isDeleting}
              >
                Annuler
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={isDeleting}
                leftIcon={
                  isDeleting ? (
                    <LoaderIcon className="h-4 w-4 animate-spin" />
                  ) : (
                    <TrashIcon />
                  )
                }
              >
                {isDeleting ? 'Suppression...' : 'Supprimer définitivement'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
