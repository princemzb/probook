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
