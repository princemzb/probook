import { NextResponse, type NextRequest } from 'next/server';

import { createClient } from '@/lib/supabase/server';

// Types pour les résultats Supabase
interface TenantUserResult {
  tenant_id: string;
}

interface TenantSlugResult {
  slug: string;
}

/**
 * Route de callback pour l'authentification
 * Gère: confirmation email, OAuth, reset password
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/';
  const error = searchParams.get('error');
  const errorDescription = searchParams.get('error_description');

  // Gestion des erreurs OAuth
  if (error) {
    console.error('Auth callback error:', error, errorDescription);
    return NextResponse.redirect(
      `${origin}/auth/login?error=${encodeURIComponent(errorDescription || error)}`
    );
  }

  if (code) {
    const supabase = await createClient();
    const { error: exchangeError } =
      await supabase.auth.exchangeCodeForSession(code);

    if (exchangeError) {
      console.error('Code exchange error:', exchangeError);
      return NextResponse.redirect(
        `${origin}/auth/login?error=${encodeURIComponent('Erreur de connexion. Veuillez réessayer.')}`
      );
    }

    // Vérifier si l'utilisateur a déjà un tenant
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: tenantUserData } = await supabase
        .from('tenant_users')
        .select('tenant_id')
        .eq('user_id', user.id)
        .not('accepted_at', 'is', null)
        .single();

      const tenantUser = tenantUserData as unknown as TenantUserResult | null;

      // Si pas de tenant, rediriger vers l'onboarding
      if (!tenantUser) {
        return NextResponse.redirect(`${origin}/onboarding`);
      }

      // Si le next est l'onboarding mais qu'il a déjà un tenant, aller au dashboard
      if (next === '/onboarding') {
        // Récupérer le slug du tenant pour rediriger
        const { data: tenantData } = await supabase
          .from('tenants')
          .select('slug')
          .eq('id', tenantUser.tenant_id)
          .single();

        const tenant = tenantData as unknown as TenantSlugResult | null;

        if (tenant) {
          // En production, rediriger vers le sous-domaine
          // Pour le moment, on redirige vers /[tenant]/admin
          return NextResponse.redirect(`${origin}/${tenant.slug}/admin`);
        }
      }
    }

    // Redirection vers la destination demandée
    return NextResponse.redirect(`${origin}${next}`);
  }

  // Pas de code, rediriger vers login
  return NextResponse.redirect(`${origin}/auth/login`);
}
