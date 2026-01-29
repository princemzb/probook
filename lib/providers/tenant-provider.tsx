'use client';

import { createContext, useContext, useMemo, type ReactNode, useCallback } from 'react';

import type { Tables } from '@/lib/supabase/database.types';

// Types
export type Tenant = Tables<'tenants'>;
export type TenantModule = Tables<'tenant_modules'>;
export type Module = Tables<'modules'>;
export type Profession = Tables<'professions'>;

export interface TenantWithRelations extends Tenant {
  profession: Profession;
  modules: (TenantModule & { module: Module })[];
}

interface TenantContextValue {
  tenant: TenantWithRelations | null;
  isLoading: boolean;
  hasModule: (moduleSlug: string) => boolean;
  isPremium: boolean;
  isTrialExpired: boolean;
}

const TenantContext = createContext<TenantContextValue | null>(null);

interface TenantProviderProps {
  children: ReactNode;
  tenant: TenantWithRelations | null;
  isLoading?: boolean;
}

export function TenantProvider({ children, tenant, isLoading = false }: TenantProviderProps) {
  // Vérifier si le tenant a un module spécifique
  const hasModule = useCallback(
    (moduleSlug: string): boolean => {
      if (!tenant) return false;

      return tenant.modules.some((tm) => tm.module.slug === moduleSlug && tm.is_active);
    },
    [tenant]
  );

  // Vérifier si le tenant a au moins un module premium
  const isPremium = useMemo(() => {
    if (!tenant) return false;
    return tenant.modules.some((tm) => tm.module.is_premium && tm.is_active);
  }, [tenant]);

  // Vérifier si la période d'essai est expirée
  const isTrialExpired = useMemo(() => {
    if (!tenant) return false;
    if (tenant.status !== 'trial') return false;
    if (!tenant.trial_ends_at) return false;

    return new Date(tenant.trial_ends_at) < new Date();
  }, [tenant]);

  const value = useMemo(
    () => ({
      tenant,
      isLoading,
      hasModule,
      isPremium,
      isTrialExpired,
    }),
    [tenant, isLoading, hasModule, isPremium, isTrialExpired]
  );

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}

/**
 * Hook pour accéder au contexte tenant
 * @throws Error si utilisé en dehors d'un TenantProvider
 */
export function useTenant(): TenantContextValue {
  const context = useContext(TenantContext);

  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider');
  }

  return context;
}

/**
 * Hook pour vérifier si le tenant a un module
 * Raccourci pratique pour les vérifications fréquentes
 */
export function useHasModule(moduleSlug: string): boolean {
  const { hasModule } = useTenant();
  return hasModule(moduleSlug);
}

/**
 * Hook optionnel qui ne throw pas si hors contexte
 * Utile pour les composants qui peuvent être utilisés avec ou sans tenant
 */
export function useTenantOptional(): TenantContextValue | null {
  return useContext(TenantContext);
}
