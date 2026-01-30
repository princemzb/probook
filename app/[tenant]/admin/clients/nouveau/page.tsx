import Link from 'next/link';

import { ClientForm } from '@/components/admin/client-form';
import { Button } from '@/components/ui/button';

// Icône
const ArrowLeftIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
  </svg>
);

const UserPlusIcon = () => (
  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
  </svg>
);

interface NewClientPageProps {
  params: Promise<{ tenant: string }>;
}

export default async function NewClientPage({ params }: NewClientPageProps) {
  const { tenant: tenantSlug } = await params;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href={`/${tenantSlug}/admin/clients`}>
          <Button variant="ghost" size="icon" className="shrink-0">
            <ArrowLeftIcon />
          </Button>
        </Link>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gold-50 rounded-[var(--radius-lg)]">
            <UserPlusIcon />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-foreground">
              Nouveau client
            </h1>
            <p className="text-foreground-muted mt-0.5">
              Ajoutez un nouveau client à votre base
            </p>
          </div>
        </div>
      </div>

      {/* Formulaire */}
      <ClientForm tenantSlug={tenantSlug} />
    </div>
  );
}
