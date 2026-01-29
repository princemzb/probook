'use server';

import { revalidatePath } from 'next/cache';

import { createClient, createServiceClient } from '@/lib/supabase/server';
import { isReservedSlug, normalizeSlug } from '@/lib/utils/tenant';

import type { ActionResult, Profession } from '@/lib/types';

// ============================================
// Types
// ============================================

interface CreateTenantData {
  name: string;
  slug: string;
  professionId: string;
  email: string;
  phone?: string;
}

interface ProfessionWithModules {
  id: string;
  base_modules: string[];
}

interface TenantInsertResult {
  id: string;
}

interface ModuleIdResult {
  id: string;
}

// ============================================
// Actions
// ============================================

/**
 * Récupère la liste des professions actives
 */
export async function getProfessions(): Promise<Profession[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('professions')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching professions:', error);
    return [];
  }

  return (data as Profession[]) || [];
}

/**
 * Récupère les professions groupées par catégorie
 */
export async function getProfessionsByCategory(): Promise<
  Record<string, Profession[]>
> {
  const professions = await getProfessions();

  const categories: Record<string, Profession[]> = {};

  for (const profession of professions) {
    const category = profession.category;
    if (!categories[category]) {
      categories[category] = [];
    }
    categories[category]!.push(profession);
  }

  return categories;
}

/**
 * Vérifie si un slug est disponible
 */
export async function checkSlugAvailability(
  slug: string
): Promise<ActionResult<boolean>> {
  const normalizedSlug = normalizeSlug(slug);

  // Vérifier si c'est un slug réservé
  if (isReservedSlug(normalizedSlug)) {
    return {
      success: false,
      error: 'Ce nom est réservé. Veuillez en choisir un autre.',
    };
  }

  // Vérifier la longueur
  if (normalizedSlug.length < 3) {
    return {
      success: false,
      error: 'Le nom doit contenir au moins 3 caractères.',
    };
  }

  if (normalizedSlug.length > 50) {
    return {
      success: false,
      error: 'Le nom ne peut pas dépasser 50 caractères.',
    };
  }

  const supabase = await createClient();

  const { data } = await supabase
    .from('tenants')
    .select('id')
    .eq('slug', normalizedSlug)
    .single();

  if (data) {
    return {
      success: false,
      error: 'Ce nom est déjà pris. Veuillez en choisir un autre.',
    };
  }

  return { success: true, data: true };
}

/**
 * Crée un nouveau tenant et associe l'utilisateur
 */
export async function createTenant(
  data: CreateTenantData
): Promise<ActionResult<{ slug: string }>> {
  const supabase = await createClient();
  const serviceSupabase = await createServiceClient();

  // Récupérer l'utilisateur courant
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Vous devez être connecté' };
  }

  // Normaliser le slug
  const slug = normalizeSlug(data.slug);

  // Vérifier la disponibilité
  const slugCheck = await checkSlugAvailability(slug);
  if (!slugCheck.success) {
    return { success: false, error: slugCheck.error };
  }

  // Vérifier que la profession existe
  const { data: professionData, error: professionError } = await supabase
    .from('professions')
    .select('id, base_modules')
    .eq('id', data.professionId)
    .single();

  if (professionError || !professionData) {
    return { success: false, error: 'Profession invalide' };
  }

  const profession = professionData as unknown as ProfessionWithModules;

  // Créer le tenant avec le service role (bypass RLS)
  const { data: tenantData, error: tenantError } = await (serviceSupabase
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .from('tenants') as any)
    .insert({
      slug,
      name: data.name,
      profession_id: data.professionId,
      owner_id: user.id,
      email: data.email,
      phone: data.phone || null,
      status: 'trial',
      trial_ends_at: new Date(
        Date.now() + 14 * 24 * 60 * 60 * 1000
      ).toISOString(), // 14 jours
    })
    .select('id')
    .single();

  if (tenantError || !tenantData) {
    console.error('Error creating tenant:', tenantError);
    return {
      success: false,
      error: 'Erreur lors de la création du compte. Veuillez réessayer.',
    };
  }

  const tenant = tenantData as unknown as TenantInsertResult;

  // Ajouter l'utilisateur comme owner
  const { error: userError } = await (serviceSupabase
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .from('tenant_users') as any)
    .insert({
      tenant_id: tenant.id,
      user_id: user.id,
      role: 'owner',
      accepted_at: new Date().toISOString(),
    });

  if (userError) {
    console.error('Error adding tenant user:', userError);
    // Rollback: supprimer le tenant
    await serviceSupabase.from('tenants').delete().eq('id', tenant.id);
    return {
      success: false,
      error: 'Erreur lors de la création du compte. Veuillez réessayer.',
    };
  }

  // Ajouter les modules de base
  const baseModules = profession.base_modules || ['base'];

  // Récupérer les IDs des modules
  const { data: modulesData } = await supabase
    .from('modules')
    .select('id')
    .in('slug', baseModules);

  const modules = (modulesData as unknown as ModuleIdResult[]) || [];

  if (modules.length > 0) {
    const tenantModules = modules.map((m) => ({
      tenant_id: tenant.id,
      module_id: m.id,
      is_active: true,
    }));

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (serviceSupabase.from('tenant_modules') as any).insert(tenantModules);
  }

  // Note: Les fonctions RPC init_default_business_hours et init_default_email_templates
  // seront appelées plus tard quand la BDD sera en place
  // Pour l'instant, on les commente pour éviter les erreurs
  // await serviceSupabase.rpc('init_default_business_hours', { p_tenant_id: tenant.id });
  // await serviceSupabase.rpc('init_default_email_templates', { p_tenant_id: tenant.id });

  revalidatePath('/', 'layout');

  return { success: true, data: { slug } };
}
