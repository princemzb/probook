// ============================================
// Types Plateforme
// ============================================

export interface Profession {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string | null;
  icon: string | null;
  base_modules: string[];
  suggested_modules: string[];
  is_active: boolean;
  display_order: number;
  created_at: string;
}

export interface Module {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price_monthly: number; // En centimes
  is_profession_specific: boolean;
  allowed_professions: string[] | null;
  is_premium: boolean;
  features: string[];
  is_active: boolean;
  created_at: string;
}

// ============================================
// Types Tenant
// ============================================

export type TenantStatus = 'trial' | 'active' | 'suspended' | 'cancelled';

export interface Tenant {
  id: string;
  slug: string;
  name: string;
  profession_id: string;
  owner_id: string;
  logo_url: string | null;
  primary_color: string;
  secondary_color: string;
  email: string;
  phone: string | null;
  address: string | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  status: TenantStatus;
  trial_ends_at: string | null;
  settings: TenantSettings;
  created_at: string;
  updated_at: string;
}

export interface TenantSettings {
  site_title?: string;
  site_description?: string;
  social_links?: {
    instagram?: string;
    facebook?: string;
    linkedin?: string;
  };
  booking_settings?: {
    min_notice_hours?: number;
    max_advance_days?: number;
    slot_duration_minutes?: number;
  };
}

export interface TenantWithProfession extends Tenant {
  profession: Profession;
}

export interface TenantModule {
  id: string;
  tenant_id: string;
  module_id: string;
  stripe_subscription_item_id: string | null;
  is_active: boolean;
  activated_at: string;
  module?: Module;
}

export type TenantUserRole = 'owner' | 'admin' | 'staff';

export interface TenantUser {
  id: string;
  tenant_id: string;
  user_id: string;
  role: TenantUserRole;
  permissions: Record<string, boolean>;
  invited_by: string | null;
  invited_at: string;
  accepted_at: string | null;
}

export interface TenantDomain {
  id: string;
  tenant_id: string;
  domain: string;
  is_verified: boolean;
  verified_at: string | null;
  created_at: string;
}

// ============================================
// Types Action Results
// ============================================

export type ActionResult<T = void> = { success: true; data: T } | { success: false; error: string };

// ============================================
// Types Métier (communs à tous les tenants)
// ============================================

export interface Client {
  id: string;
  tenant_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  postal_code: string | null;
  country: string;
  company: string | null;
  notes: string | null;
  tags: string[];
  source: string | null;
  created_at: string;
  updated_at: string;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface Appointment {
  id: string;
  tenant_id: string;
  client_id: string | null;
  client_name: string;
  client_email: string;
  client_phone: string;
  date: string;
  start_time: string;
  end_time: string;
  service_type: string;
  message: string | null;
  status: AppointmentStatus;
  created_at: string;
  updated_at: string;
}

export interface Photo {
  id: string;
  tenant_id: string;
  url: string;
  alt: string;
  category: string | null;
  display_order: number;
  created_at: string;
}

// ============================================
// Types Témoignages (module: temoignages)
// ============================================

export type TestimonialStatus = 'pending' | 'approved' | 'rejected';

export interface Testimonial {
  id: string;
  tenant_id: string;
  client_id: string | null;
  author_name: string;
  author_email: string | null;
  author_company: string | null;
  author_photo_url: string | null;
  content: string;
  rating: number | null;
  status: TestimonialStatus;
  moderated_at: string | null;
  moderated_by: string | null;
  is_featured: boolean;
  display_order: number;
  created_at: string;
}

// Types additionnels seront ajoutés selon les modules
