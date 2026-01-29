import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/actions/auth.actions';
import { TenantProvider } from '@/lib/providers/tenant-provider';
import { getTenantBySlug } from '@/lib/services/tenant.service';
import { createClient } from '@/lib/supabase/server';

import { AdminSidebar } from './admin-sidebar';

// Type pour le résultat d'accès
interface TenantAccess {
  role: 'owner' | 'admin' | 'staff';
}

interface AdminLayoutProps {
  children: React.ReactNode;
  params: Promise<{ tenant: string }>;
}

export default async function AdminLayout({
  children,
  params,
}: AdminLayoutProps) {
  const { tenant: tenantSlug } = await params;
  const user = await getCurrentUser();

  // Rediriger vers login si non connecté
  if (!user) {
    redirect('/auth/login');
  }

  // Récupérer le tenant
  const tenant = await getTenantBySlug(tenantSlug);

  // Vérifier que le tenant existe
  if (!tenant) {
    redirect('/onboarding');
  }

  // Vérifier que l'utilisateur a accès à ce tenant
  const supabase = await createClient();
  const { data: accessData } = await supabase
    .from('tenant_users')
    .select('role')
    .eq('tenant_id', tenant.id)
    .eq('user_id', user.id)
    .not('accepted_at', 'is', null)
    .single();

  const access = accessData as unknown as TenantAccess | null;

  if (!access) {
    redirect('/onboarding');
  }

  return (
    <TenantProvider tenant={tenant}>
      <div className="flex h-screen bg-gray-50">
        <AdminSidebar tenant={tenant} userRole={access.role} />
        <main className="flex-1 overflow-auto">
          <div className="p-6">{children}</div>
        </main>
      </div>
    </TenantProvider>
  );
}
