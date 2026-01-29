-- ============================================
-- Migration 006: Scheduling
-- Horaires d'ouverture et créneaux
-- ============================================

-- ============================================
-- Horaires d'ouverture par tenant
-- ============================================

CREATE TABLE business_hours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Dim, 6=Sam
  open_time TIME NOT NULL DEFAULT '09:00',
  close_time TIME NOT NULL DEFAULT '18:00',
  is_open BOOLEAN DEFAULT true,

  CONSTRAINT unique_tenant_day UNIQUE (tenant_id, day_of_week),
  CONSTRAINT valid_hours CHECK (close_time > open_time)
);

-- Index
CREATE INDEX idx_business_hours_tenant ON business_hours(tenant_id);

COMMENT ON TABLE business_hours IS 'Horaires d''ouverture hebdomadaires par tenant';

-- ============================================
-- Créneaux bloqués (congés, indisponibilités)
-- ============================================

CREATE TABLE blocked_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  reason TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT valid_blocked_time CHECK (end_time > start_time),
  CONSTRAINT unique_tenant_blocked_slot UNIQUE (tenant_id, date, start_time)
);

-- Index
CREATE INDEX idx_blocked_slots_tenant ON blocked_slots(tenant_id);
CREATE INDEX idx_blocked_slots_date ON blocked_slots(tenant_id, date);

COMMENT ON TABLE blocked_slots IS 'Créneaux bloqués par le professionnel';

-- ============================================
-- Créneaux exceptionnellement ouverts
-- ============================================

CREATE TABLE open_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  reason TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT valid_open_time CHECK (end_time > start_time),
  CONSTRAINT unique_tenant_open_slot UNIQUE (tenant_id, date, start_time)
);

-- Index
CREATE INDEX idx_open_slots_tenant ON open_slots(tenant_id);
CREATE INDEX idx_open_slots_date ON open_slots(tenant_id, date);

COMMENT ON TABLE open_slots IS 'Créneaux exceptionnellement ouverts (weekends, etc.)';

-- ============================================
-- RLS
-- ============================================

ALTER TABLE business_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE open_slots ENABLE ROW LEVEL SECURITY;

-- Business hours: lecture publique, modification par membres
CREATE POLICY "Horaires visibles publiquement"
  ON business_hours FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM tenants
      WHERE id = tenant_id AND status IN ('trial', 'active')
    )
  );

CREATE POLICY "Membres peuvent gérer les horaires"
  ON business_hours FOR ALL
  USING (is_tenant_member(tenant_id));

-- Blocked slots: lecture publique (pour disponibilités), modification par membres
CREATE POLICY "Créneaux bloqués visibles publiquement"
  ON blocked_slots FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM tenants
      WHERE id = tenant_id AND status IN ('trial', 'active')
    )
  );

CREATE POLICY "Membres peuvent gérer créneaux bloqués"
  ON blocked_slots FOR ALL
  USING (is_tenant_member(tenant_id));

-- Open slots: lecture publique, modification par membres
CREATE POLICY "Créneaux ouverts visibles publiquement"
  ON open_slots FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM tenants
      WHERE id = tenant_id AND status IN ('trial', 'active')
    )
  );

CREATE POLICY "Membres peuvent gérer créneaux ouverts"
  ON open_slots FOR ALL
  USING (is_tenant_member(tenant_id));

-- ============================================
-- Fonction helper: Initialiser les horaires par défaut
-- ============================================

CREATE OR REPLACE FUNCTION init_default_business_hours(p_tenant_id UUID)
RETURNS void AS $$
BEGIN
  INSERT INTO business_hours (tenant_id, day_of_week, open_time, close_time, is_open)
  VALUES
    (p_tenant_id, 0, '09:00', '18:00', false),  -- Dimanche fermé
    (p_tenant_id, 1, '09:00', '18:00', true),   -- Lundi
    (p_tenant_id, 2, '09:00', '18:00', true),   -- Mardi
    (p_tenant_id, 3, '09:00', '18:00', true),   -- Mercredi
    (p_tenant_id, 4, '09:00', '18:00', true),   -- Jeudi
    (p_tenant_id, 5, '09:00', '18:00', true),   -- Vendredi
    (p_tenant_id, 6, '09:00', '18:00', false);  -- Samedi fermé
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION init_default_business_hours IS 'Initialise les horaires par défaut pour un nouveau tenant';
