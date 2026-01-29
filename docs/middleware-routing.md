# Middleware et Protection des Routes

## Vue d'ensemble

Le middleware Next.js intercepte toutes les requêtes pour :
1. **Rafraîchir la session** Supabase
2. **Extraire le tenant** depuis le sous-domaine
3. **Protéger les routes** selon l'état d'authentification
4. **Rediriger intelligemment** (login → onboarding → dashboard)

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     FLUX MIDDLEWARE                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   Requête entrante                                               │
│       │                                                          │
│       ▼                                                          │
│   ┌─────────────────────────────────────────┐                   │
│   │  1. Ignorer fichiers statiques          │                   │
│   │     /_next, /api, .svg, .png, etc.      │                   │
│   └──────────────────┬──────────────────────┘                   │
│                      │                                           │
│                      ▼                                           │
│   ┌─────────────────────────────────────────┐                   │
│   │  2. Extraire sous-domaine               │                   │
│   │     aurelie.probook.fr → "aurelie"      │                   │
│   └──────────────────┬──────────────────────┘                   │
│                      │                                           │
│                      ▼                                           │
│   ┌─────────────────────────────────────────┐                   │
│   │  3. Rafraîchir session Supabase         │                   │
│   │     updateSession(request)               │                   │
│   └──────────────────┬──────────────────────┘                   │
│                      │                                           │
│          ┌───────────┴───────────┐                              │
│          │                       │                              │
│          ▼                       ▼                              │
│   ┌─────────────┐         ┌─────────────┐                       │
│   │ Route Auth  │         │ Route       │                       │
│   │ /auth/*     │         │ Protégée    │                       │
│   └──────┬──────┘         └──────┬──────┘                       │
│          │                       │                              │
│          ▼                       ▼                              │
│   Si connecté:             Si non connecté:                      │
│   → dashboard              → /auth/login                         │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Fichiers impliqués

```
middleware.ts                 # Middleware principal
lib/
└── supabase/
    └── middleware.ts         # Helper updateSession()
```

## Concepts clés

### Configuration (middleware.ts)

```typescript
// Sous-domaines réservés (pas des tenants)
const RESERVED_SUBDOMAINS = ['www', 'app', 'api', 'admin', 'super-admin'];

// Routes publiques (pas de vérification auth)
const PUBLIC_ROUTES = ['/', '/pricing', '/features', '/contact'];

// Routes de la plateforme
const PLATFORM_ROUTES = ['/auth', '/onboarding', '/super-admin'];

// Routes auth (rediriger si déjà connecté)
const AUTH_ROUTES = ['/auth/login', '/auth/register', '/auth/forgot-password'];
```

### Extraction du sous-domaine

```typescript
function extractSubdomain(hostname: string): string | null {
  // Développement local → pas de sous-domaine
  if (hostname.includes('localhost')) {
    return null;
  }

  const parts = hostname.split('.');

  // probook.fr → 2 parties, pas de sous-domaine
  // aurelie.probook.fr → 3 parties, sous-domaine = aurelie
  if (parts.length < 3) {
    return null;
  }

  const subdomain = parts[0];

  // Vérifier si réservé
  if (RESERVED_SUBDOMAINS.includes(subdomain.toLowerCase())) {
    return null;
  }

  return subdomain.toLowerCase();
}
```

### Logique de routing

```typescript
export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const hostname = request.headers.get('host') || '';

  // Ignorer fichiers statiques
  if (pathname.startsWith('/_next') || pathname.includes('.')) {
    return NextResponse.next();
  }

  // Extraire tenant
  const tenantSlug = extractSubdomain(hostname);

  // Rafraîchir session
  const { supabaseResponse, user } = await updateSession(request);

  // === ROUTES AUTH ===
  // Si connecté et sur page auth → rediriger
  if (isAuthRoute(pathname) && user) {
    const { data: tenantUser } = await supabase
      .from('tenant_users')
      .select('tenant:tenants(slug)')
      .eq('user_id', user.id)
      .single();

    if (tenantUser?.tenant?.slug) {
      return redirect(`/${tenantUser.tenant.slug}/admin`);
    } else {
      return redirect('/onboarding');
    }
  }

  // === ROUTES PLATEFORME ===
  if (isPlatformRoute(pathname)) {
    // Onboarding nécessite auth
    if (pathname.startsWith('/onboarding') && !user) {
      return redirect('/auth/login');
    }
    return supabaseResponse;
  }

  // === ACCÈS VIA SOUS-DOMAINE ===
  if (tenantSlug) {
    // Rewriter vers /[tenant]/...
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = `/${tenantSlug}${pathname}`;
    return NextResponse.rewrite(rewriteUrl);
  }

  // === ROUTES PROTÉGÉES ===
  if (!user) {
    return redirect('/auth/login');
  }

  return supabaseResponse;
}
```

### Helper Session (lib/supabase/middleware.ts)

```typescript
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          // Synchroniser les cookies request et response
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  return { supabaseResponse, supabase, user };
}
```

## Flux de données

### Utilisateur non connecté
1. Accède à `/onboarding`
2. Middleware détecte `!user`
3. Redirige vers `/auth/login`

### Utilisateur connecté sans tenant
1. Accède à `/auth/login`
2. Middleware détecte `user` + route auth
3. Vérifie tenant → n'existe pas
4. Redirige vers `/onboarding`

### Utilisateur connecté avec tenant
1. Accède à `/auth/login`
2. Middleware détecte `user` + route auth
3. Vérifie tenant → existe (slug: "aurelie")
4. Redirige vers `/aurelie/admin`

### Accès via sous-domaine
1. Accède à `aurelie.probook.fr/contact`
2. Middleware extrait `tenantSlug = "aurelie"`
3. Rewrite vers `/aurelie/contact`
4. Next.js route vers `app/[tenant]/contact/page.tsx`

## Configuration Matcher

```typescript
export const config = {
  matcher: [
    // Toutes les routes sauf statiques
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
```

## Points d'extension

- **Super-admin** : Ajouter vérification du rôle super-admin
- **Tenant suspendu** : Rediriger vers page de suspension
- **Rate limiting** : Ajouter un rate limiter dans le middleware
- **Géolocalisation** : Rediriger selon le pays

## Maintenance

- Le middleware s'exécute sur **Edge Runtime** (rapide, proche de l'utilisateur)
- Les cookies de session sont automatiquement rafraîchis
- Les headers `x-tenant-slug` permettent aux composants de connaître le tenant
- En développement, utiliser le header `x-tenant-slug` pour simuler un sous-domaine
