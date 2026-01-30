import { createServiceClient } from '@/lib/supabase/server';
import type { Appointment, AppointmentStatus, Client } from '@/lib/types';

// ============================================
// Types pour le service appointments
// ============================================

export interface AppointmentWithClient extends Appointment {
  client?: Pick<Client, 'id' | 'name' | 'email' | 'phone'> | null;
}

export interface CreateAppointmentInput {
  client_id?: string | null;
  client_name: string;
  client_email: string;
  client_phone?: string;
  date: string;
  start_time: string;
  end_time: string;
  service_type?: string;
  message?: string;
  status?: AppointmentStatus;
  source?: string;
}

export interface UpdateAppointmentInput {
  client_id?: string | null;
  client_name?: string;
  client_email?: string;
  client_phone?: string;
  date?: string;
  start_time?: string;
  end_time?: string;
  service_type?: string;
  message?: string;
  status?: AppointmentStatus;
}

export interface PaginatedAppointments {
  appointments: AppointmentWithClient[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AppointmentsFilters {
  search?: string;
  status?: AppointmentStatus | AppointmentStatus[];
  clientId?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
}

// ============================================
// Service Appointments (multi-tenant)
// ============================================

export class AppointmentsService {
  /**
   * Récupère tous les RDV d'un tenant avec pagination et filtres
   */
  static async getAll(tenantId: string, filters: AppointmentsFilters = {}): Promise<PaginatedAppointments> {
    const supabase = await createServiceClient();
    const { search, status, clientId, dateFrom, dateTo, page = 1, pageSize = 10 } = filters;

    const offset = (page - 1) * pageSize;

    let query = supabase
      .from('appointments')
      .select('*', { count: 'exact' })
      .eq('tenant_id', tenantId);

    // Filtre par recherche (nom, email, téléphone client)
    if (search && search.trim()) {
      const searchTerm = `%${search.trim()}%`;
      query = query.or(`client_name.ilike.${searchTerm},client_email.ilike.${searchTerm},client_phone.ilike.${searchTerm}`);
    }

    // Filtre par statut
    if (status) {
      if (Array.isArray(status)) {
        query = query.in('status', status);
      } else {
        query = query.eq('status', status);
      }
    }

    // Filtre par client
    if (clientId) {
      query = query.eq('client_id', clientId);
    }

    // Filtre par date
    if (dateFrom) {
      query = query.gte('date', dateFrom);
    }
    if (dateTo) {
      query = query.lte('date', dateTo);
    }

    const { data: appointments, count, error } = await query
      .order('date', { ascending: true })
      .order('start_time', { ascending: true })
      .range(offset, offset + pageSize - 1);

    if (error) {
      console.error('Error fetching appointments:', error);
      return {
        appointments: [],
        total: 0,
        page,
        pageSize,
        totalPages: 0,
      };
    }

    const total = count || 0;

    return {
      appointments: (appointments || []) as AppointmentWithClient[],
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  /**
   * Récupère les RDV à venir (pour dashboard)
   */
  static async getUpcoming(tenantId: string, limit: number = 5): Promise<AppointmentWithClient[]> {
    const supabase = await createServiceClient();
    const today = new Date().toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('tenant_id', tenantId)
      .gte('date', today)
      .in('status', ['pending', 'confirmed'])
      .order('date', { ascending: true })
      .order('start_time', { ascending: true })
      .limit(limit);

    if (error) {
      console.error('Error fetching upcoming appointments:', error);
      return [];
    }

    return (data || []) as AppointmentWithClient[];
  }

  /**
   * Récupère les RDV par plage de dates (pour calendrier)
   */
  static async getByDateRange(
    tenantId: string,
    startDate: string,
    endDate: string
  ): Promise<AppointmentWithClient[]> {
    const supabase = await createServiceClient();

    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('tenant_id', tenantId)
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: true })
      .order('start_time', { ascending: true });

    if (error) {
      console.error('Error fetching appointments by date range:', error);
      return [];
    }

    return (data || []) as AppointmentWithClient[];
  }

  /**
   * Récupère les RDV d'une journée spécifique
   */
  static async getByDate(tenantId: string, date: string): Promise<AppointmentWithClient[]> {
    const supabase = await createServiceClient();

    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('date', date)
      .order('start_time', { ascending: true });

    if (error) {
      console.error('Error fetching appointments by date:', error);
      return [];
    }

    return (data || []) as AppointmentWithClient[];
  }

  /**
   * Récupère un RDV par son ID
   */
  static async getById(tenantId: string, id: string): Promise<AppointmentWithClient | null> {
    const supabase = await createServiceClient();

    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('id', id)
      .single();

    if (error) {
      if (error.code !== 'PGRST116') {
        console.error('Error fetching appointment:', error);
      }
      return null;
    }

    return data as AppointmentWithClient;
  }

  /**
   * Crée un nouveau RDV
   */
  static async create(tenantId: string, input: CreateAppointmentInput): Promise<Appointment> {
    const supabase = await createServiceClient();

    const insertData = {
      tenant_id: tenantId,
      client_id: input.client_id || null,
      client_name: input.client_name,
      client_email: input.client_email,
      client_phone: input.client_phone || null,
      date: input.date,
      start_time: input.start_time,
      end_time: input.end_time,
      service_type: input.service_type || null,
      message: input.message || null,
      status: input.status || 'pending',
      source: input.source || 'admin',
    };

    const { data, error } = await supabase
      .from('appointments')
      .insert(insertData as never)
      .select()
      .single();

    if (error) {
      console.error('Error creating appointment:', error);
      throw new Error(error.message);
    }

    return data as Appointment;
  }

  /**
   * Met à jour un RDV
   */
  static async update(tenantId: string, id: string, input: UpdateAppointmentInput): Promise<Appointment> {
    const supabase = await createServiceClient();

    const updateData: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (input.client_id !== undefined) updateData.client_id = input.client_id || null;
    if (input.client_name !== undefined) updateData.client_name = input.client_name;
    if (input.client_email !== undefined) updateData.client_email = input.client_email;
    if (input.client_phone !== undefined) updateData.client_phone = input.client_phone || null;
    if (input.date !== undefined) updateData.date = input.date;
    if (input.start_time !== undefined) updateData.start_time = input.start_time;
    if (input.end_time !== undefined) updateData.end_time = input.end_time;
    if (input.service_type !== undefined) updateData.service_type = input.service_type || null;
    if (input.message !== undefined) updateData.message = input.message || null;
    if (input.status !== undefined) updateData.status = input.status;

    const { data, error } = await supabase
      .from('appointments')
      .update(updateData as never)
      .eq('tenant_id', tenantId)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating appointment:', error);
      throw new Error(error.message);
    }

    return data as Appointment;
  }

  /**
   * Change le statut d'un RDV
   */
  static async updateStatus(tenantId: string, id: string, status: AppointmentStatus): Promise<Appointment> {
    return this.update(tenantId, id, { status });
  }

  /**
   * Supprime un RDV
   */
  static async delete(tenantId: string, id: string): Promise<void> {
    const supabase = await createServiceClient();

    const { error } = await supabase
      .from('appointments')
      .delete()
      .eq('tenant_id', tenantId)
      .eq('id', id);

    if (error) {
      console.error('Error deleting appointment:', error);
      throw new Error(error.message);
    }
  }

  /**
   * Compte les RDV par statut (pour dashboard)
   */
  static async countByStatus(tenantId: string): Promise<Record<AppointmentStatus, number>> {
    const supabase = await createServiceClient();

    const statuses: AppointmentStatus[] = ['pending', 'confirmed', 'cancelled', 'completed'];
    const counts: Record<AppointmentStatus, number> = {
      pending: 0,
      confirmed: 0,
      cancelled: 0,
      completed: 0,
    };

    for (const status of statuses) {
      const { count, error } = await supabase
        .from('appointments')
        .select('id', { count: 'exact', head: true })
        .eq('tenant_id', tenantId)
        .eq('status', status);

      if (!error) {
        counts[status] = count || 0;
      }
    }

    return counts;
  }

  /**
   * Vérifie si un créneau est disponible
   */
  static async isSlotAvailable(
    tenantId: string,
    date: string,
    startTime: string,
    endTime: string,
    excludeAppointmentId?: string
  ): Promise<boolean> {
    const supabase = await createServiceClient();

    let query = supabase
      .from('appointments')
      .select('id', { count: 'exact', head: true })
      .eq('tenant_id', tenantId)
      .eq('date', date)
      .in('status', ['pending', 'confirmed'])
      .or(`and(start_time.lt.${endTime},end_time.gt.${startTime})`);

    if (excludeAppointmentId) {
      query = query.neq('id', excludeAppointmentId);
    }

    const { count, error } = await query;

    if (error) {
      console.error('Error checking slot availability:', error);
      return false;
    }

    return (count || 0) === 0;
  }

  /**
   * Récupère les RDV d'un client spécifique
   */
  static async getByClientId(tenantId: string, clientId: string): Promise<Appointment[]> {
    const supabase = await createServiceClient();

    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('client_id', clientId)
      .order('date', { ascending: false })
      .order('start_time', { ascending: false });

    if (error) {
      console.error('Error fetching client appointments:', error);
      return [];
    }

    return (data || []) as Appointment[];
  }
}
