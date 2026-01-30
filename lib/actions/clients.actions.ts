'use server';

import { revalidatePath } from 'next/cache';
import { createClient as createSupabaseClient } from '@/lib/supabase/server';
import {
  ClientsService,
  type PaginatedClients,
  type ClientsFilters,
  type CreateClientInput,
  type UpdateClientInput,
} from '@/lib/services/clients.service';
import type { Client, ActionResult } from '@/lib/types';

// ============================================
// Helper: Récupérer le tenant_id depuis le slug
// ============================================

async function getTenantIdFromSlug(tenantSlug: string): Promise<string | null> {
  const supabase = await createSupabaseClient();

  const { data, error } = await supabase
    .from('tenants')
    .select('id')
    .eq('slug', tenantSlug)
    .single<{ id: string }>();

  if (error || !data) {
    console.error('Error fetching tenant:', error);
    return null;
  }

  return data.id;
}

// ============================================
// Actions Clients
// ============================================

/**
 * Récupère tous les clients d'un tenant avec pagination et recherche
 */
export async function getClients(
  tenantSlug: string,
  filters: ClientsFilters = {}
): Promise<PaginatedClients> {
  const tenantId = await getTenantIdFromSlug(tenantSlug);

  if (!tenantId) {
    return {
      clients: [],
      total: 0,
      page: 1,
      pageSize: 10,
      totalPages: 0,
    };
  }

  return ClientsService.getAll(tenantId, filters);
}

/**
 * Récupère un client par son ID
 */
export async function getClient(
  tenantSlug: string,
  id: string
): Promise<Client | null> {
  const tenantId = await getTenantIdFromSlug(tenantSlug);

  if (!tenantId) {
    return null;
  }

  return ClientsService.getById(tenantId, id);
}

/**
 * Récupère un client par son email
 */
export async function getClientByEmail(
  tenantSlug: string,
  email: string
): Promise<Client | null> {
  const tenantId = await getTenantIdFromSlug(tenantSlug);

  if (!tenantId) {
    return null;
  }

  return ClientsService.getByEmail(tenantId, email);
}

/**
 * Crée un nouveau client
 */
export async function createClient(
  tenantSlug: string,
  input: CreateClientInput
): Promise<ActionResult<Client>> {
  const tenantId = await getTenantIdFromSlug(tenantSlug);

  if (!tenantId) {
    return {
      success: false,
      error: 'Tenant non trouvé',
    };
  }

  try {
    // Vérifier si un client avec cet email existe déjà (si email fourni)
    if (input.email) {
      const existingClient = await ClientsService.getByEmail(tenantId, input.email);
      if (existingClient) {
        return {
          success: false,
          error: 'Un client avec cet email existe déjà',
        };
      }
    }

    const client = await ClientsService.create(tenantId, input);
    revalidatePath(`/${tenantSlug}/admin/clients`);

    return {
      success: true,
      data: client,
    };
  } catch (error) {
    console.error('Error in createClient action:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erreur lors de la création du client',
    };
  }
}

/**
 * Met à jour un client
 */
export async function updateClient(
  tenantSlug: string,
  id: string,
  input: UpdateClientInput
): Promise<ActionResult<Client>> {
  const tenantId = await getTenantIdFromSlug(tenantSlug);

  if (!tenantId) {
    return {
      success: false,
      error: 'Tenant non trouvé',
    };
  }

  try {
    // Si l'email change, vérifier qu'il n'est pas déjà utilisé
    if (input.email) {
      const existingClient = await ClientsService.getByEmail(tenantId, input.email);
      if (existingClient && existingClient.id !== id) {
        return {
          success: false,
          error: 'Un autre client utilise déjà cet email',
        };
      }
    }

    const client = await ClientsService.update(tenantId, id, input);
    revalidatePath(`/${tenantSlug}/admin/clients`);
    revalidatePath(`/${tenantSlug}/admin/clients/${id}`);

    return {
      success: true,
      data: client,
    };
  } catch (error) {
    console.error('Error in updateClient action:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erreur lors de la mise à jour du client',
    };
  }
}

/**
 * Supprime un client
 */
export async function deleteClient(
  tenantSlug: string,
  id: string
): Promise<ActionResult> {
  const tenantId = await getTenantIdFromSlug(tenantSlug);

  if (!tenantId) {
    return {
      success: false,
      error: 'Tenant non trouvé',
    };
  }

  try {
    await ClientsService.delete(tenantId, id);
    revalidatePath(`/${tenantSlug}/admin/clients`);

    return {
      success: true,
      data: undefined,
    };
  } catch (error) {
    console.error('Error in deleteClient action:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erreur lors de la suppression du client',
    };
  }
}

/**
 * Recherche de clients pour l'autocomplétion
 */
export async function searchClients(
  tenantSlug: string,
  query: string
): Promise<Client[]> {
  const tenantId = await getTenantIdFromSlug(tenantSlug);

  if (!tenantId) {
    return [];
  }

  return ClientsService.search(tenantId, query);
}

/**
 * Récupère tous les clients pour un sélecteur
 */
export async function getClientsForSelect(
  tenantSlug: string
): Promise<Pick<Client, 'id' | 'name' | 'email'>[]> {
  const tenantId = await getTenantIdFromSlug(tenantSlug);

  if (!tenantId) {
    return [];
  }

  return ClientsService.getAllForSelect(tenantId);
}
