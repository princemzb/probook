# Système d'Authentification

## Vue d'ensemble

Le système d'authentification de ProBook utilise **Supabase Auth** pour gérer :
- Inscription par email/mot de passe
- Connexion classique
- OAuth (Google prévu)
- Réinitialisation de mot de passe
- Gestion des sessions

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        FLUX AUTH                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   Utilisateur                                                    │
│       │                                                          │
│       ▼                                                          │
│   ┌─────────┐    ┌─────────────┐    ┌──────────────┐           │
│   │ Login   │───▶│ Server      │───▶│ Supabase     │           │
│   │ Page    │    │ Action      │    │ Auth         │           │
│   └─────────┘    └─────────────┘    └──────────────┘           │
│       │                                    │                     │
│       │                                    ▼                     │
│       │                            ┌──────────────┐             │
│       │                            │ Session      │             │
│       │                            │ Cookie       │             │
│       │                            └──────────────┘             │
│       ▼                                    │                     │
│   ┌─────────────────────────────────────────┐                   │
│   │              MIDDLEWARE                  │                   │
│   │  - Vérifie session                       │                   │
│   │  - Redirige si non connecté              │                   │
│   │  - Redirige vers onboarding/dashboard    │                   │
│   └─────────────────────────────────────────┘                   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Fichiers impliqués

```
app/
├── auth/
│   ├── login/
│   │   ├── page.tsx          # Page serveur avec Suspense
│   │   └── login-form.tsx    # Formulaire client
│   ├── register/
│   │   └── page.tsx          # Inscription
│   ├── forgot-password/
│   │   └── page.tsx          # Demande reset
│   └── callback/
│       └── route.ts          # Callback OAuth/email
│
lib/
├── actions/
│   └── auth.actions.ts       # Server Actions auth
└── supabase/
    ├── server.ts             # Client Supabase serveur
    ├── client.ts             # Client Supabase browser
    └── middleware.ts         # Helper session middleware
```

## Concepts clés

### Server Actions (lib/actions/auth.actions.ts)

```typescript
// Connexion
export async function login(data: LoginData): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: data.email,
    password: data.password,
  });

  if (error) {
    return { success: false, error: 'Email ou mot de passe incorrect' };
  }

  return { success: true };
}

// Inscription
export async function register(data: RegisterData): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: { full_name: data.fullName },
      emailRedirectTo: `${getBaseUrl()}/auth/callback?next=/onboarding`,
    },
  });
  // ...
}

// Récupérer l'utilisateur courant
export async function getCurrentUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}
```

### Callback Route (app/auth/callback/route.ts)

Le callback gère :
1. Échange du code OAuth/email contre une session
2. Vérification si l'utilisateur a un tenant
3. Redirection vers onboarding ou dashboard

```typescript
export async function GET(request: NextRequest) {
  const code = searchParams.get('code');

  // Échanger le code contre une session
  await supabase.auth.exchangeCodeForSession(code);

  // Vérifier si l'utilisateur a un tenant
  const { data: tenantUser } = await supabase
    .from('tenant_users')
    .select('tenant:tenants(slug)')
    .eq('user_id', user.id)
    .single();

  if (tenantUser?.tenant?.slug) {
    // Rediriger vers le dashboard
    return redirect(`/${tenantUser.tenant.slug}/admin`);
  } else {
    // Rediriger vers l'onboarding
    return redirect('/onboarding');
  }
}
```

### Suspense pour useSearchParams

Next.js 16 requiert un Suspense boundary pour `useSearchParams()` :

```typescript
// page.tsx (Server Component)
export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFormFallback />}>
      <LoginForm />
    </Suspense>
  );
}

// login-form.tsx (Client Component)
'use client';
export function LoginForm() {
  const searchParams = useSearchParams();
  const error = searchParams.get('error');
  // ...
}
```

## Flux de données

### Inscription
1. Utilisateur remplit le formulaire register
2. Server Action `register()` appelle Supabase Auth
3. Email de confirmation envoyé
4. Clic sur le lien → callback route
5. Session créée → redirection onboarding

### Connexion
1. Utilisateur remplit le formulaire login
2. Server Action `login()` appelle Supabase Auth
3. Session créée (cookie)
4. Redirection côté client vers /onboarding
5. Middleware vérifie et redirige vers dashboard si tenant existe

## Points d'extension

- **OAuth providers** : Ajouter Google, GitHub dans `loginWithOAuth()`
- **MFA** : Supabase supporte le 2FA, à activer si nécessaire
- **Magic link** : Alternative au mot de passe

## Maintenance

- Les tokens sont gérés automatiquement par Supabase
- Le middleware rafraîchit la session à chaque requête
- Les erreurs auth sont loggées côté serveur
