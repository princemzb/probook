-- ============================================
-- Migration 007: Services
-- Services proposés sur le site vitrine
-- ============================================

CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

  -- Affichage
  emoji TEXT DEFAULT '✨',
  icon TEXT, -- Alternative: icône Lucide
  title TEXT NOT NULL,
  description TEXT NOT NULL,

  -- Prix (optionnel, en centimes)
  price INTEGER,
  price_unit TEXT, -- 'hour', 'day', 'project', 'fixed'
  price_display TEXT, -- Ex: "À partir de 150€"

  -- Organisation
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,

  -- Pour les RDV: durée par défaut
  default_duration_minutes INTEGER DEFAULT 60,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX idx_services_tenant ON services(tenant_id);
CREATE INDEX idx_services_active ON services(tenant_id, is_active) WHERE is_active = true;
CREATE INDEX idx_services_order ON services(tenant_id, display_order);

-- Trigger updated_at
CREATE TRIGGER services_updated_at
  BEFORE UPDATE ON services
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

COMMENT ON TABLE services IS 'Services proposés par le professionnel';

-- ============================================
-- RLS
-- ============================================

ALTER TABLE services ENABLE ROW LEVEL SECURITY;

-- Services actifs visibles publiquement
CREATE POLICY "Services actifs visibles publiquement"
  ON services FOR SELECT
  USING (
    is_active = true
    AND EXISTS (
      SELECT 1 FROM tenants
      WHERE id = tenant_id AND status IN ('trial', 'active')
    )
  );

-- Membres peuvent voir tous les services (y compris inactifs)
CREATE POLICY "Membres peuvent voir tous les services"
  ON services FOR SELECT
  USING (is_tenant_member(tenant_id));

-- Membres peuvent gérer les services
CREATE POLICY "Membres peuvent créer des services"
  ON services FOR INSERT
  WITH CHECK (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent modifier des services"
  ON services FOR UPDATE
  USING (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent supprimer des services"
  ON services FOR DELETE
  USING (is_tenant_member(tenant_id));
