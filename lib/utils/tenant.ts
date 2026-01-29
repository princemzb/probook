import { headers } from 'next/headers';

/**
 * Récupère le slug du tenant depuis les headers (défini par le middleware)
 * À utiliser dans les Server Components et Server Actions
 */
export async function getTenantSlugFromHeaders(): Promise<string | null> {
  const headersList = await headers();
  return headersList.get('x-tenant-slug');
}

/**
 * Récupère le slug du tenant depuis les paramètres de route
 * À utiliser dans les pages dynamiques [tenant]
 */
export function getTenantSlugFromParams(
  params: { tenant?: string } | Promise<{ tenant?: string }>
): string | null {
  if (params instanceof Promise) {
    throw new Error('Use await with getTenantSlugFromParams for async params in Next.js 15+');
  }
  return params.tenant || null;
}

/**
 * Normalise un slug (lowercase, caractères autorisés)
 */
export function normalizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // espaces → tirets
    .replace(/[^a-z0-9-]/g, '') // supprimer caractères non autorisés
    .replace(/-+/g, '-') // tirets multiples → un seul
    .replace(/^-|-$/g, ''); // supprimer tirets début/fin
}

/**
 * Génère un slug unique à partir d'un nom
 */
export function generateSlugFromName(name: string): string {
  const base = normalizeSlug(name);

  // Ajouter un suffixe aléatoire court pour l'unicité
  const suffix = Math.random().toString(36).substring(2, 6);

  return `${base}-${suffix}`;
}

/**
 * Valide un slug
 */
export function isValidSlug(slug: string): boolean {
  // 3-50 caractères, lowercase, lettres/chiffres/tirets
  const slugRegex = /^[a-z][a-z0-9-]{2,49}$/;
  return slugRegex.test(slug);
}

/**
 * Slugs réservés (ne peuvent pas être utilisés par les tenants)
 */
export const RESERVED_SLUGS = [
  'www',
  'app',
  'api',
  'admin',
  'super-admin',
  'auth',
  'login',
  'register',
  'signup',
  'signin',
  'onboarding',
  'pricing',
  'features',
  'contact',
  'about',
  'help',
  'support',
  'docs',
  'blog',
  'status',
  'cdn',
  'static',
  'assets',
  'images',
  'files',
  'uploads',
  'download',
  'mail',
  'email',
  'smtp',
  'ftp',
  'ssh',
  'test',
  'demo',
  'staging',
  'dev',
  'development',
  'prod',
  'production',
  'null',
  'undefined',
  'true',
  'false',
];

/**
 * Vérifie si un slug est réservé
 */
export function isReservedSlug(slug: string): boolean {
  return RESERVED_SLUGS.includes(slug.toLowerCase());
}
