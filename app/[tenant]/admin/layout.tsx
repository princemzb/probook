import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/actions/auth.actions';
import { TenantProvider } from '@/lib/providers/tenant-provider';
import { getTenantBySlug } from '@/lib/services/tenant.service';
import { createClient } from '@/lib/supabase/server';

import { AdminSidebar } from './admin-sidebar';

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

  if (!user) {
    redirect('/auth/login');
  }

  const tenant = await getTenantBySlug(tenantSlug);

  if (!tenant) {
    redirect('/onboarding');
  }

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
      <div className="flex h-screen bg-background">
        <AdminSidebar tenant={tenant} userRole={access.role} />
        <main className="flex-1 overflow-auto">
          <div className="min-h-full p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </TenantProvider>
  );
}
