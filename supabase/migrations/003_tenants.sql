-- ============================================
-- Migration 003: Tenants
-- Comptes clients de la plateforme
-- ============================================

-- Extension pour générer des slugs uniques
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- Enum pour les statuts de tenant
CREATE TYPE tenant_status AS ENUM ('trial', 'active', 'suspended', 'cancelled');

-- Table principale des tenants (comptes clients)
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Identification
  slug TEXT UNIQUE NOT NULL, -- Sous-domaine: aurelie.probook.fr
  name TEXT NOT NULL, -- Nom de l'entreprise/professionnel

  -- Relation métier
  profession_id UUID NOT NULL REFERENCES professions(id),

  -- Propriétaire (lien vers auth.users)
  owner_id UUID NOT NULL,

  -- Branding
  logo_url TEXT,
  primary_color TEXT DEFAULT '#c9a227',
  secondary_color TEXT DEFAULT '#1a1a1a',

  -- Contact
  email TEXT NOT NULL,
  phone TEXT,
  address TEXT,

  -- Stripe
  stripe_customer_id TEXT UNIQUE,
  stripe_subscription_id TEXT UNIQUE,

  -- Statut
  status tenant_status DEFAULT 'trial',
  trial_ends_at TIMESTAMPTZ,

  -- Configuration JSON flexible
  settings JSONB DEFAULT '{}',

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX idx_tenants_slug ON tenants(slug);
CREATE INDEX idx_tenants_owner ON tenants(owner_id);
CREATE INDEX idx_tenants_status ON tenants(status);
CREATE INDEX idx_tenants_profession ON tenants(profession_id);
CREATE INDEX idx_tenants_stripe_customer ON tenants(stripe_customer_id) WHERE stripe_customer_id IS NOT NULL;

-- Commentaires
COMMENT ON TABLE tenants IS 'Comptes clients de la plateforme (chaque professionnel)';
COMMENT ON COLUMN tenants.slug IS 'Sous-domaine unique: slug.probook.fr';
COMMENT ON COLUMN tenants.settings IS 'Configuration flexible (booking, social links, etc.)';

-- Trigger pour updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tenants_updated_at
  BEFORE UPDATE ON tenants
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ============================================
-- Modules activés par tenant
-- ============================================

CREATE TABLE tenant_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  module_id UUID NOT NULL REFERENCES modules(id),

  -- Stripe subscription item (pour facturation par module)
  stripe_subscription_item_id TEXT,

  is_active BOOLEAN DEFAULT true,
  activated_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(tenant_id, module_id)
);

-- Index
CREATE INDEX idx_tenant_modules_tenant ON tenant_modules(tenant_id);
CREATE INDEX idx_tenant_modules_active ON tenant_modules(tenant_id, is_active) WHERE is_active = true;

COMMENT ON TABLE tenant_modules IS 'Modules activés pour chaque tenant';

-- ============================================
-- Utilisateurs par tenant
-- ============================================

CREATE TYPE tenant_user_role AS ENUM ('owner', 'admin', 'staff');

CREATE TABLE tenant_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL, -- Référence vers auth.users

  role tenant_user_role DEFAULT 'staff',

  -- Permissions granulaires (JSON)
  permissions JSONB DEFAULT '{}',

  -- Invitation
  invited_by UUID, -- user_id de l'invitant
  invited_at TIMESTAMPTZ DEFAULT NOW(),
  accepted_at TIMESTAMPTZ,

  UNIQUE(tenant_id, user_id)
);

-- Index
CREATE INDEX idx_tenant_users_tenant ON tenant_users(tenant_id);
CREATE INDEX idx_tenant_users_user ON tenant_users(user_id);

COMMENT ON TABLE tenant_users IS 'Membres d''un tenant avec leurs rôles';

-- ============================================
-- Domaines personnalisés
-- ============================================

CREATE TABLE tenant_domains (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  domain TEXT UNIQUE NOT NULL, -- ex: www.aurelie-deco.com

  is_verified BOOLEAN DEFAULT false,
  verified_at TIMESTAMPTZ,

  -- Token de vérification DNS
  verification_token TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX idx_tenant_domains_tenant ON tenant_domains(tenant_id);
CREATE INDEX idx_tenant_domains_verified ON tenant_domains(domain, is_verified) WHERE is_verified = true;

COMMENT ON TABLE tenant_domains IS 'Domaines personnalisés des tenants (module premium)';

-- ============================================
-- Fonction helper: Vérifier si un tenant a un module
-- ============================================

CREATE OR REPLACE FUNCTION tenant_has_module(p_tenant_id UUID, p_module_slug TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM tenant_modules tm
    JOIN modules m ON m.id = tm.module_id
    WHERE tm.tenant_id = p_tenant_id
      AND tm.is_active = true
      AND m.slug = p_module_slug
  );
END;
$$ LANGUAGE plpgsql STABLE;

COMMENT ON FUNCTION tenant_has_module IS 'Vérifie si un tenant a un module spécifique activé';
