// ============================================
// Configuration Plateforme
// ============================================

export const PLATFORM_CONFIG = {
  name: 'ProBook',
  domain: 'probook.fr',
  supportEmail: 'support@probook.fr',
  trialDays: 14,
} as const;

// ============================================
// Modules disponibles
// ============================================

export const MODULE_SLUGS = {
  // Base (inclus)
  BASE: 'base',

  // Modules transversaux
  DEVIS: 'devis',
  FACTURATION: 'facturation',
  TACHES: 'taches',
  TEMOIGNAGES: 'temoignages',

  // Modules premium
  PAIEMENT: 'paiement',
  MAILING: 'mailing',
  ANALYTICS_PLUS: 'analytics_plus',
  EQUIPE: 'equipe',
  DOMAINE_CUSTOM: 'domaine_custom',
  API: 'api',

  // Modules métier
  PLANNING_EVENT: 'planning_event',
  FICHES_BIENS: 'fiches_biens',
  COURSES: 'courses',
  CHANTIERS: 'chantiers',
  SESSIONS: 'sessions',
} as const;

export type ModuleSlug = (typeof MODULE_SLUGS)[keyof typeof MODULE_SLUGS];

// ============================================
// Catégories de métiers
// ============================================

export const PROFESSION_CATEGORIES = {
  EVENEMENTIEL: 'evenementiel',
  TRANSPORT: 'transport',
  BTP: 'btp',
  IMMOBILIER: 'immobilier',
  SERVICE: 'service',
  GENERAL: 'general',
} as const;

export type ProfessionCategory =
  (typeof PROFESSION_CATEGORIES)[keyof typeof PROFESSION_CATEGORIES];

// ============================================
// Statuts
// ============================================

export const TENANT_STATUSES = {
  TRIAL: 'trial',
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  CANCELLED: 'cancelled',
} as const;

export const APPOINTMENT_STATUSES = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
} as const;

// ============================================
// Configuration par défaut
// ============================================

export const DEFAULT_COLORS = {
  primary: '#c9a227',
  secondary: '#1a1a1a',
} as const;

export const DEFAULT_BOOKING_SETTINGS = {
  minNoticeHours: 24,
  maxAdvanceDays: 90,
  slotDurationMinutes: 60,
} as const;
