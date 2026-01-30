import { createServiceClient } from '@/lib/supabase/server';
import type { Client } from '@/lib/types';
import type { InsertTables } from '@/lib/supabase/database.types';

// Type pour les opérations DB
type ClientInsert = InsertTables<'clients'>;

// ============================================
// Types pour le service clients
// ============================================

export interface ClientWithStats extends Client {
  appointments_count: number;
  // Future: quotes_count, tasks_count, total_amount quand modules activés
}

export interface CreateClientInput {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postal_code?: string;
  country?: string;
  company?: string;
  notes?: string;
  tags?: string[];
  source?: string;
}

export interface UpdateClientInput {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postal_code?: string;
  country?: string;
  company?: string;
  notes?: string;
  tags?: string[];
  source?: string;
}

export interface PaginatedClients {
  clients: ClientWithStats[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ClientsFilters {
  search?: string;
  page?: number;
  pageSize?: number;
}

// ============================================
// Service Clients (multi-tenant)
// ============================================

export class ClientsService {
  /**
   * Récupère tous les clients d'un tenant avec pagination et recherche
   */
  static async getAll(tenantId: string, filters: ClientsFilters = {}): Promise<PaginatedClients> {
    const supabase = await createServiceClient();
    const { search, page = 1, pageSize = 10 } = filters;

    const offset = (page - 1) * pageSize;

    let query = supabase
      .from('clients')
      .select('*', { count: 'exact' })
      .eq('tenant_id', tenantId);

    if (search && search.trim()) {
      const searchTerm = `%${search.trim()}%`;
      query = query.or(`name.ilike.${searchTerm},email.ilike.${searchTerm},company.ilike.${searchTerm}`);
    }

    const { data: clients, count, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + pageSize - 1);

    if (error) {
      console.error('Error fetching clients:', error);
      return {
        clients: [],
        total: 0,
        page,
        pageSize,
        totalPages: 0,
      };
    }

    // Récupérer les stats pour chaque client
    const clientsWithStats = await Promise.all(
      ((clients || []) as Client[]).map(async (client) => {
        const stats = await this.getClientStats(tenantId, client.id);
        return {
          ...client,
          ...stats,
        } as ClientWithStats;
      })
    );

    const total = count || 0;

    return {
      clients: clientsWithStats,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  /**
   * Récupère les statistiques d'un client
   */
  static async getClientStats(tenantId: string, clientId: string): Promise<{
    appointments_count: number;
  }> {
    const supabase = await createServiceClient();

    // Compter les rendez-vous
    const { count, error } = await supabase
      .from('appointments')
      .select('id', { count: 'exact', head: true })
      .eq('tenant_id', tenantId)
      .eq('client_id', clientId);

    if (error) {
      console.error('Error fetching client stats:', error);
    }

    return {
      appointments_count: count || 0,
    };
  }

  /**
   * Récupère un client par son ID
   */
  static async getById(tenantId: string, id: string): Promise<Client | null> {
    const supabase = await createServiceClient();

    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('id', id)
      .single();

    if (error) {
      if (error.code !== 'PGRST116') {
        console.error('Error fetching client:', error);
      }
      return null;
    }

    return data;
  }

  /**
   * Récupère un client par son email (dans le tenant)
   */
  static async getByEmail(tenantId: string, email: string): Promise<Client | null> {
    const supabase = await createServiceClient();

    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('email', email)
      .single();

    if (error) {
      if (error.code !== 'PGRST116') {
        console.error('Error fetching client by email:', error);
      }
      return null;
    }

    return data;
  }

  /**
   * Crée un nouveau client
   */
  static async create(tenantId: string, input: CreateClientInput): Promise<Client> {
    const supabase = await createServiceClient();

    const insertData: ClientInsert = {
      tenant_id: tenantId,
      name: input.name,
      email: input.email || null,
      phone: input.phone || null,
      address: input.address || null,
      city: input.city || null,
      postal_code: input.postal_code || null,
      country: input.country || 'FR',
      company: input.company || null,
      notes: input.notes || null,
      tags: input.tags || [],
      source: input.source || null,
    };

    const { data, error } = await supabase
      .from('clients')
      .insert(insertData as never)
      .select()
      .single();

    if (error) {
      console.error('Error creating client:', error);
      throw new Error(error.message);
    }

    return data as Client;
  }

  /**
   * Met à jour un client
   */
  static async update(tenantId: string, id: string, input: UpdateClientInput): Promise<Client> {
    const supabase = await createServiceClient();

    const updateData: Record<string, unknown> = {};

    if (input.name !== undefined) updateData.name = input.name;
    if (input.email !== undefined) updateData.email = input.email || null;
    if (input.phone !== undefined) updateData.phone = input.phone || null;
    if (input.address !== undefined) updateData.address = input.address || null;
    if (input.city !== undefined) updateData.city = input.city || null;
    if (input.postal_code !== undefined) updateData.postal_code = input.postal_code || null;
    if (input.country !== undefined) updateData.country = input.country;
    if (input.company !== undefined) updateData.company = input.company || null;
    if (input.notes !== undefined) updateData.notes = input.notes || null;
    if (input.tags !== undefined) updateData.tags = input.tags;
    if (input.source !== undefined) updateData.source = input.source || null;

    const { data, error } = await supabase
      .from('clients')
      .update(updateData as never)
      .eq('tenant_id', tenantId)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating client:', error);
      throw new Error(error.message);
    }

    return data as Client;
  }

  /**
   * Supprime un client et ses données associées
   */
  static async delete(tenantId: string, id: string): Promise<void> {
    const supabase = await createServiceClient();

    // Supprimer les RDV liés à ce client
    await supabase
      .from('appointments')
      .delete()
      .eq('tenant_id', tenantId)
      .eq('client_id', id);

    // Supprimer le client
    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('tenant_id', tenantId)
      .eq('id', id);

    if (error) {
      console.error('Error deleting client:', error);
      throw new Error(error.message);
    }
  }

  /**
   * Recherche de clients pour l'autocomplétion
   */
  static async search(tenantId: string, query: string, limit: number = 10): Promise<Client[]> {
    const supabase = await createServiceClient();

    if (!query || query.trim().length < 2) {
      return [];
    }

    const searchTerm = `%${query.trim()}%`;

    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('tenant_id', tenantId)
      .or(`name.ilike.${searchTerm},email.ilike.${searchTerm}`)
      .order('name')
      .limit(limit);

    if (error) {
      console.error('Error searching clients:', error);
      return [];
    }

    return data || [];
  }

  /**
   * Récupère tous les clients pour un sélecteur (sans pagination)
   */
  static async getAllForSelect(tenantId: string): Promise<Pick<Client, 'id' | 'name' | 'email'>[]> {
    const supabase = await createServiceClient();

    const { data, error } = await supabase
      .from('clients')
      .select('id, name, email')
      .eq('tenant_id', tenantId)
      .order('name');

    if (error) {
      console.error('Error fetching clients for select:', error);
      return [];
    }

    return data || [];
  }
}
