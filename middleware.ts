import { NextResponse, type NextRequest } from 'next/server';

import { updateSession } from '@/lib/supabase/middleware';

// Configuration du domaine
const ROOT_DOMAIN = process.env.NEXT_PUBLIC_APP_DOMAIN || 'probook.fr';

// Sous-domaines réservés (ne correspondent pas à des tenants)
const RESERVED_SUBDOMAINS = ['www', 'app', 'api', 'admin', 'super-admin'];

// Routes publiques (pas de vérification auth)
const PUBLIC_ROUTES = ['/', '/pricing', '/features', '/contact'];

// Routes de la plateforme (pas des tenants)
const PLATFORM_ROUTES = ['/auth', '/onboarding', '/super-admin'];

// Routes auth (rediriger si déjà connecté)
const AUTH_ROUTES = ['/auth/login', '/auth/register', '/auth/forgot-password'];

/**
 * Extrait le sous-domaine depuis le hostname
 * Exemples:
 * - aurelie.probook.fr → aurelie
 * - www.probook.fr → null
 * - probook.fr → null
 * - localhost:3000 → null (dev)
 */
function extractSubdomain(hostname: string): string | null {
  // Développement local
  if (hostname.includes('localhost') || hostname.includes('127.0.0.1')) {
    // En dev, utiliser le header x-tenant-slug si présent
    return null;
  }

  // Supprimer le port si présent
  const host = hostname.split(':')[0];

  // Vérifier si c'est le domaine racine
  if (!host || host === ROOT_DOMAIN) {
    return null;
  }

  // Extraire le sous-domaine
  const parts = host.split('.');

  // probook.fr → 2 parties, pas de sous-domaine
  // aurelie.probook.fr → 3 parties, sous-domaine = aurelie
  // www.probook.fr → 3 parties, sous-domaine = www (réservé)
  if (parts.length < 3) {
    return null;
  }

  const subdomain = parts[0];

  // Vérifier si c'est un sous-domaine réservé
  if (!subdomain || RESERVED_SUBDOMAINS.includes(subdomain.toLowerCase())) {
    return null;
  }

  return subdomain.toLowerCase();
}

/**
 * Vérifie si le chemin est une route publique
 */
function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

/**
 * Vérifie si c'est une route plateforme
 */
function isPlatformRoute(pathname: string): boolean {
  return PLATFORM_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

/**
 * Vérifie si c'est une route d'authentification
 */
function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export async function middleware(request: NextRequest) {
  const hostname = request.headers.get('host') || '';
  const pathname = request.nextUrl.pathname;

  // Ignorer les fichiers statiques et API internes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.') // fichiers statiques
  ) {
    return NextResponse.next();
  }

  // Extraire le sous-domaine
  const tenantSlug = extractSubdomain(hostname);

  // En développement, permettre de spécifier le tenant via header
  const devTenantSlug = request.headers.get('x-tenant-slug');
  const effectiveTenantSlug = tenantSlug || devTenantSlug;

  // Rafraîchir la session Supabase
  const { supabaseResponse, user } = await updateSession(request);

  // Créer une nouvelle réponse avec les headers tenant
  const response = supabaseResponse;

  // Ajouter le header tenant pour les composants downstream
  if (effectiveTenantSlug) {
    response.headers.set('x-tenant-slug', effectiveTenantSlug);
  }

  // === LOGIQUE DE ROUTING ===

  // 1. Routes d'authentification - rediriger si déjà connecté
  if (isAuthRoute(pathname) && user) {
    // Récupérer le tenant de l'utilisateur via requête Supabase
    const { supabase } = await updateSession(request);
    const { data: tenantUser } = await (supabase
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .from('tenant_users') as any)
      .select('tenant:tenants(slug)')
      .eq('user_id', user.id)
      .not('accepted_at', 'is', null)
      .single();

    if (tenantUser?.tenant?.slug) {
      // A un tenant, rediriger vers son dashboard
      return NextResponse.redirect(new URL(`/${tenantUser.tenant.slug}/admin`, request.url));
    } else {
      // Pas de tenant, rediriger vers onboarding
      return NextResponse.redirect(new URL('/onboarding', request.url));
    }
  }

  // 2. Routes plateforme (auth, onboarding, super-admin)
  if (isPlatformRoute(pathname)) {
    // Super-admin nécessite authentification
    if (pathname.startsWith('/super-admin')) {
      if (!user) {
        return NextResponse.redirect(new URL('/auth/login', request.url));
      }
      // TODO: Vérifier si l'utilisateur est super-admin
    }

    // Onboarding nécessite authentification
    if (pathname.startsWith('/onboarding')) {
      if (!user) {
        return NextResponse.redirect(new URL('/auth/login', request.url));
      }
    }

    return response;
  }

  // 2. Accès via sous-domaine tenant (aurelie.probook.fr)
  if (effectiveTenantSlug) {
    // Rewriter vers les routes tenant
    // Ex: aurelie.probook.fr/contact → /[tenant]/contact
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = `/${effectiveTenantSlug}${pathname === '/' ? '' : pathname}`;

    const rewriteResponse = NextResponse.rewrite(rewriteUrl);

    // Copier les headers de session
    supabaseResponse.headers.forEach((value, key) => {
      rewriteResponse.headers.set(key, value);
    });

    rewriteResponse.headers.set('x-tenant-slug', effectiveTenantSlug);

    return rewriteResponse;
  }

  // 3. Accès à la plateforme principale (probook.fr)
  // Routes publiques accessibles sans auth
  if (isPublicRoute(pathname)) {
    return response;
  }

  // Routes protégées nécessitent authentification
  if (!user) {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match toutes les routes sauf:
     * - _next/static (fichiers statiques)
     * - _next/image (optimisation images)
     * - favicon.ico (favicon)
     * - fichiers statiques (.svg, .png, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
