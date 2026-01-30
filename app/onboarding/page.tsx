import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/actions/auth.actions';
import { getProfessionsByCategory } from '@/lib/actions/onboarding.actions';
import { createClient } from '@/lib/supabase/server';

import { OnboardingWizard } from './onboarding-wizard';

// Type pour le résultat de la requête
interface TenantUserWithTenant {
  tenant: { slug: string } | null;
}

export default async function OnboardingPage() {
  const user = await getCurrentUser();

  // Rediriger vers login si non connecté
  if (!user) {
    redirect('/auth/login');
  }

  // Vérifier si l'utilisateur a déjà un tenant
  const supabase = await createClient();
  const { data: existingTenantData } = await supabase
    .from('tenant_users')
    .select('tenant:tenants(slug)')
    .eq('user_id', user.id)
    .not('accepted_at', 'is', null)
    .single();

  const existingTenant = existingTenantData as unknown as TenantUserWithTenant | null;

  // Si déjà un tenant, rediriger vers le dashboard
  if (existingTenant?.tenant) {
    redirect(`/${existingTenant.tenant.slug}/admin`);
  }

  // Récupérer les professions groupées par catégorie
  const professionsByCategory = await getProfessionsByCategory();

  return (
    <div className="min-h-screen bg-background">
      <OnboardingWizard
        professionsByCategory={professionsByCategory}
        userEmail={user.email || ''}
        userName={user.user_metadata?.full_name || ''}
      />
    </div>
  );
}
