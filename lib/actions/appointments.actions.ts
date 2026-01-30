'use server';

import { revalidatePath } from 'next/cache';
import { createClient as createSupabaseClient } from '@/lib/supabase/server';
import {
  AppointmentsService,
  type PaginatedAppointments,
  type AppointmentsFilters,
  type CreateAppointmentInput,
  type UpdateAppointmentInput,
  type AppointmentWithClient,
} from '@/lib/services/appointments.service';
import type { Appointment, AppointmentStatus, ActionResult } from '@/lib/types';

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
// Actions Appointments
// ============================================

/**
 * Récupère tous les RDV d'un tenant avec pagination et filtres
 */
export async function getAppointments(
  tenantSlug: string,
  filters: AppointmentsFilters = {}
): Promise<PaginatedAppointments> {
  const tenantId = await getTenantIdFromSlug(tenantSlug);

  if (!tenantId) {
    return {
      appointments: [],
      total: 0,
      page: 1,
      pageSize: 10,
      totalPages: 0,
    };
  }

  return AppointmentsService.getAll(tenantId, filters);
}

/**
 * Récupère un RDV par son ID
 */
export async function getAppointment(
  tenantSlug: string,
  id: string
): Promise<AppointmentWithClient | null> {
  const tenantId = await getTenantIdFromSlug(tenantSlug);

  if (!tenantId) {
    return null;
  }

  return AppointmentsService.getById(tenantId, id);
}

/**
 * Récupère les RDV à venir (pour dashboard)
 */
export async function getUpcomingAppointments(
  tenantSlug: string,
  limit: number = 5
): Promise<AppointmentWithClient[]> {
  const tenantId = await getTenantIdFromSlug(tenantSlug);

  if (!tenantId) {
    return [];
  }

  return AppointmentsService.getUpcoming(tenantId, limit);
}

/**
 * Récupère les RDV par plage de dates (pour calendrier)
 */
export async function getAppointmentsByDateRange(
  tenantSlug: string,
  startDate: string,
  endDate: string
): Promise<AppointmentWithClient[]> {
  const tenantId = await getTenantIdFromSlug(tenantSlug);

  if (!tenantId) {
    return [];
  }

  return AppointmentsService.getByDateRange(tenantId, startDate, endDate);
}

/**
 * Récupère les RDV d'une journée spécifique
 */
export async function getAppointmentsByDate(
  tenantSlug: string,
  date: string
): Promise<AppointmentWithClient[]> {
  const tenantId = await getTenantIdFromSlug(tenantSlug);

  if (!tenantId) {
    return [];
  }

  return AppointmentsService.getByDate(tenantId, date);
}

/**
 * Récupère les RDV d'un client spécifique
 */
export async function getClientAppointments(
  tenantSlug: string,
  clientId: string
): Promise<Appointment[]> {
  const tenantId = await getTenantIdFromSlug(tenantSlug);

  if (!tenantId) {
    return [];
  }

  return AppointmentsService.getByClientId(tenantId, clientId);
}

/**
 * Crée un nouveau RDV
 */
export async function createAppointment(
  tenantSlug: string,
  input: CreateAppointmentInput
): Promise<ActionResult<Appointment>> {
  const tenantId = await getTenantIdFromSlug(tenantSlug);

  if (!tenantId) {
    return {
      success: false,
      error: 'Tenant non trouvé',
    };
  }

  try {
    // Vérifier la disponibilité du créneau
    const isAvailable = await AppointmentsService.isSlotAvailable(
      tenantId,
      input.date,
      input.start_time,
      input.end_time
    );

    if (!isAvailable) {
      return {
        success: false,
        error: 'Ce créneau est déjà réservé',
      };
    }

    const appointment = await AppointmentsService.create(tenantId, input);
    revalidatePath(`/${tenantSlug}/admin/rdv`);
    revalidatePath(`/${tenantSlug}/admin`);

    return {
      success: true,
      data: appointment,
    };
  } catch (error) {
    console.error('Error in createAppointment action:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erreur lors de la création du rendez-vous',
    };
  }
}

/**
 * Met à jour un RDV
 */
export async function updateAppointment(
  tenantSlug: string,
  id: string,
  input: UpdateAppointmentInput
): Promise<ActionResult<Appointment>> {
  const tenantId = await getTenantIdFromSlug(tenantSlug);

  if (!tenantId) {
    return {
      success: false,
      error: 'Tenant non trouvé',
    };
  }

  try {
    // Si la date/heure change, vérifier la disponibilité
    if (input.date || input.start_time || input.end_time) {
      const existing = await AppointmentsService.getById(tenantId, id);
      if (!existing) {
        return {
          success: false,
          error: 'Rendez-vous non trouvé',
        };
      }

      const newDate = input.date || existing.date;
      const newStartTime = input.start_time || existing.start_time;
      const newEndTime = input.end_time || existing.end_time;

      const isAvailable = await AppointmentsService.isSlotAvailable(
        tenantId,
        newDate,
        newStartTime,
        newEndTime,
        id
      );

      if (!isAvailable) {
        return {
          success: false,
          error: 'Ce créneau est déjà réservé',
        };
      }
    }

    const appointment = await AppointmentsService.update(tenantId, id, input);
    revalidatePath(`/${tenantSlug}/admin/rdv`);
    revalidatePath(`/${tenantSlug}/admin/rdv/${id}`);
    revalidatePath(`/${tenantSlug}/admin`);

    return {
      success: true,
      data: appointment,
    };
  } catch (error) {
    console.error('Error in updateAppointment action:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erreur lors de la mise à jour du rendez-vous',
    };
  }
}

/**
 * Change le statut d'un RDV
 */
export async function updateAppointmentStatus(
  tenantSlug: string,
  id: string,
  status: AppointmentStatus
): Promise<ActionResult<Appointment>> {
  const tenantId = await getTenantIdFromSlug(tenantSlug);

  if (!tenantId) {
    return {
      success: false,
      error: 'Tenant non trouvé',
    };
  }

  try {
    const appointment = await AppointmentsService.updateStatus(tenantId, id, status);
    revalidatePath(`/${tenantSlug}/admin/rdv`);
    revalidatePath(`/${tenantSlug}/admin/rdv/${id}`);
    revalidatePath(`/${tenantSlug}/admin`);

    return {
      success: true,
      data: appointment,
    };
  } catch (error) {
    console.error('Error in updateAppointmentStatus action:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erreur lors du changement de statut',
    };
  }
}

/**
 * Supprime un RDV
 */
export async function deleteAppointment(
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
    await AppointmentsService.delete(tenantId, id);
    revalidatePath(`/${tenantSlug}/admin/rdv`);
    revalidatePath(`/${tenantSlug}/admin`);

    return {
      success: true,
      data: undefined,
    };
  } catch (error) {
    console.error('Error in deleteAppointment action:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erreur lors de la suppression du rendez-vous',
    };
  }
}

/**
 * Compte les RDV par statut (pour dashboard)
 */
export async function getAppointmentCountsByStatus(
  tenantSlug: string
): Promise<Record<AppointmentStatus, number>> {
  const tenantId = await getTenantIdFromSlug(tenantSlug);

  if (!tenantId) {
    return {
      pending: 0,
      confirmed: 0,
      cancelled: 0,
      completed: 0,
    };
  }

  return AppointmentsService.countByStatus(tenantId);
}
