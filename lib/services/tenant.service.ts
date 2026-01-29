import { cache } from 'react';

import { createClient } from '@/lib/supabase/server';

import type { Tables } from '@/lib/supabase/database.types';
import type { TenantWithRelations } from '@/lib/providers/tenant-provider';

type Tenant = Tables<'tenants'>;
type Profession = Tables<'professions'>;
type TenantModule = Tables<'tenant_modules'>;
type Module = Tables<'modules'>;

// Types pour les requêtes avec relations
type TenantWithProfession = Tenant & { profession: Profession };
type TenantModuleWithModule = TenantModule & { module: Module };

/**
 * Récupère un tenant par son slug avec ses relations
 * Utilise React cache() pour déduplication des requêtes
 */
export const getTenantBySlug = cache(async (slug: string): Promise<TenantWithRelations | null> => {
  const supabase = await createClient();

  // Récupérer le tenant avec sa profession
  const { data: tenant, error: tenantError } = await supabase
    .from('tenants')
    .select(
      `
        *,
        profession:professions(*)
      `
    )
    .eq('slug', slug)
    .single();

  if (tenantError || !tenant) {
    console.error('Error fetching tenant:', tenantError);
    return null;
  }

  // Cast explicite car Supabase ne type pas correctement les relations
  const typedTenant = tenant as unknown as TenantWithProfession;

  // Récupérer les modules actifs du tenant
  const { data: tenantModules, error: modulesError } = await supabase
    .from('tenant_modules')
    .select(
      `
        *,
        module:modules(*)
      `
    )
    .eq('tenant_id', typedTenant.id)
    .eq('is_active', true);

  if (modulesError) {
    console.error('Error fetching tenant modules:', modulesError);
  }

  const typedModules = (tenantModules || []) as unknown as TenantModuleWithModule[];

  return {
    ...typedTenant,
    profession: typedTenant.profession,
    modules: typedModules,
  };
});

/**
 * Récupère un tenant par son domaine personnalisé
 */
export const getTenantByDomain = cache(
  async (domain: string): Promise<TenantWithRelations | null> => {
    const supabase = await createClient();

    // Trouver le tenant_id via le domaine
    const { data: tenantDomainData, error: domainError } = await supabase
      .from('tenant_domains')
      .select('tenant_id')
      .eq('domain', domain)
      .eq('is_verified', true)
      .single();

    if (domainError || !tenantDomainData) {
      return null;
    }

    // Cast explicite car le type généré peut être incomplet
    const tenantId = (tenantDomainData as { tenant_id: string }).tenant_id;

    // Récupérer le tenant complet
    const { data: tenant, error: tenantError } = await supabase
      .from('tenants')
      .select(
        `
        *,
        profession:professions(*)
      `
      )
      .eq('id', tenantId)
      .single();

    if (tenantError || !tenant) {
      return null;
    }

    const typedTenant = tenant as unknown as TenantWithProfession;

    // Récupérer les modules actifs
    const { data: tenantModules } = await supabase
      .from('tenant_modules')
      .select(
        `
        *,
        module:modules(*)
      `
      )
      .eq('tenant_id', typedTenant.id)
      .eq('is_active', true);

    const typedModules = (tenantModules || []) as unknown as TenantModuleWithModule[];

    return {
      ...typedTenant,
      profession: typedTenant.profession,
      modules: typedModules,
    };
  }
);

/**
 * Vérifie si un slug est disponible
 */
export async function isSlugAvailable(slug: string): Promise<boolean> {
  const supabase = await createClient();

  const { data, error } = await supabase.from('tenants').select('id').eq('slug', slug).single();

  // Si pas de données et pas d'erreur autre que "not found", le slug est disponible
  return !data && (!error || error.code === 'PGRST116');
}

/**
 * Récupère les tenants d'un utilisateur
 */
export const getUserTenants = cache(async (userId: string) => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('tenant_users')
    .select(
      `
      role,
      tenant:tenants(
        id,
        slug,
        name,
        logo_url,
        status
      )
    `
    )
    .eq('user_id', userId)
    .not('accepted_at', 'is', null);

  if (error) {
    console.error('Error fetching user tenants:', error);
    return [];
  }

  return data || [];
});

/**
 * Vérifie si un utilisateur a accès à un tenant
 */
export async function userHasAccessToTenant(userId: string, tenantId: string): Promise<boolean> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('tenant_users')
    .select('id')
    .eq('user_id', userId)
    .eq('tenant_id', tenantId)
    .not('accepted_at', 'is', null)
    .single();

  return !error && !!data;
}
