-- ============================================
-- Migration 008: Quotes (Devis)
-- Module: devis
-- ============================================

CREATE TYPE quote_status AS ENUM ('draft', 'sent', 'accepted', 'rejected', 'expired');

CREATE TABLE quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,

  -- Numéro de devis unique par tenant
  quote_number TEXT NOT NULL,

  -- Informations client (copiées pour archivage)
  client_name TEXT NOT NULL,
  client_email TEXT NOT NULL,
  client_phone TEXT,
  client_company TEXT,
  client_address TEXT,

  -- Événement/Projet
  event_date DATE,
  event_type TEXT,
  event_location TEXT,

  -- Lignes du devis (JSON)
  items JSONB NOT NULL DEFAULT '[]',
  -- Format: [{ description, quantity, unit_price, total }]

  -- TVA et totaux (en centimes)
  vat_rate DECIMAL(5,2) DEFAULT 20.00,
  subtotal INTEGER NOT NULL DEFAULT 0,
  vat_amount INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL DEFAULT 0,
  discount_amount INTEGER DEFAULT 0,
  discount_percent DECIMAL(5,2),

  -- Acompte
  deposit_percent INTEGER DEFAULT 30,
  deposit_amount INTEGER,

  -- Paiement échelonné (JSON)
  payment_schedule JSONB,
  -- Format: [{ label, percent, amount, due_date, paid_at }]

  -- Notes et conditions
  notes TEXT,
  terms TEXT,
  validity_days INTEGER DEFAULT 30,

  -- Statut
  status quote_status DEFAULT 'draft',

  -- Token pour accès public sécurisé
  validation_token UUID DEFAULT gen_random_uuid() UNIQUE,

  -- Stripe
  stripe_payment_intent_id TEXT,
  stripe_session_id TEXT,

  -- Dates
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  sent_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  paid_amount INTEGER,

  CONSTRAINT unique_tenant_quote_number UNIQUE (tenant_id, quote_number)
);

-- Index
CREATE INDEX idx_quotes_tenant ON quotes(tenant_id);
CREATE INDEX idx_quotes_client ON quotes(client_id) WHERE client_id IS NOT NULL;
CREATE INDEX idx_quotes_status ON quotes(tenant_id, status);
CREATE INDEX idx_quotes_created ON quotes(tenant_id, created_at DESC);
CREATE INDEX idx_quotes_token ON quotes(validation_token);

-- Trigger updated_at
CREATE TRIGGER quotes_updated_at
  BEFORE UPDATE ON quotes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

COMMENT ON TABLE quotes IS 'Devis clients (module: devis)';

-- ============================================
-- Fonction: Générer numéro de devis
-- ============================================

CREATE OR REPLACE FUNCTION generate_quote_number()
RETURNS TRIGGER AS $$
DECLARE
  year_part TEXT;
  sequence_num INTEGER;
BEGIN
  year_part := TO_CHAR(NOW(), 'YYYY');

  SELECT COALESCE(MAX(CAST(SUBSTRING(quote_number FROM 6) AS INTEGER)), 0) + 1
  INTO sequence_num
  FROM quotes
  WHERE tenant_id = NEW.tenant_id
    AND quote_number LIKE year_part || '-%';

  NEW.quote_number := year_part || '-' || LPAD(sequence_num::TEXT, 4, '0');

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_quote_number
  BEFORE INSERT ON quotes
  FOR EACH ROW
  WHEN (NEW.quote_number IS NULL OR NEW.quote_number = '')
  EXECUTE FUNCTION generate_quote_number();

-- ============================================
-- Fonction: Calculer montant acompte
-- ============================================

CREATE OR REPLACE FUNCTION calculate_deposit_amount()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.deposit_percent IS NOT NULL AND NEW.total IS NOT NULL THEN
    NEW.deposit_amount := ROUND((NEW.total * NEW.deposit_percent / 100.0)::NUMERIC, 0)::INTEGER;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER calculate_quote_deposit
  BEFORE INSERT OR UPDATE OF deposit_percent, total ON quotes
  FOR EACH ROW
  EXECUTE FUNCTION calculate_deposit_amount();

-- ============================================
-- RLS
-- ============================================

ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;

-- Membres peuvent gérer les devis de leur tenant
CREATE POLICY "Membres peuvent voir les devis"
  ON quotes FOR SELECT
  USING (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent créer des devis"
  ON quotes FOR INSERT
  WITH CHECK (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent modifier des devis"
  ON quotes FOR UPDATE
  USING (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent supprimer des devis"
  ON quotes FOR DELETE
  USING (is_tenant_member(tenant_id));

-- Accès public par token (pour validation client)
CREATE POLICY "Accès public par token"
  ON quotes FOR SELECT
  USING (
    validation_token IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM tenants
      WHERE id = tenant_id AND status IN ('trial', 'active')
    )
  );
