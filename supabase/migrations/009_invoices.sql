-- ============================================
-- Migration 009: Invoices (Factures)
-- Module: facturation
-- ============================================

CREATE TYPE invoice_status AS ENUM ('draft', 'sent', 'paid', 'overdue', 'cancelled');

CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  quote_id UUID REFERENCES quotes(id) ON DELETE SET NULL,
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,

  -- Numéro de facture unique par tenant
  invoice_number TEXT NOT NULL,

  -- Informations client (copiées pour archivage légal)
  client_name TEXT NOT NULL,
  client_email TEXT NOT NULL,
  client_phone TEXT,
  client_company TEXT,
  client_address TEXT,

  -- Lignes de facture (JSON)
  items JSONB NOT NULL DEFAULT '[]',

  -- Montants (en centimes)
  subtotal INTEGER NOT NULL DEFAULT 0,
  vat_rate DECIMAL(5,2) DEFAULT 20.00,
  vat_amount INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL DEFAULT 0,
  discount_amount INTEGER DEFAULT 0,

  -- Statut et paiement
  status invoice_status DEFAULT 'draft',
  payment_method TEXT, -- 'stripe', 'bank_transfer', 'cash', 'check'

  -- Stripe
  stripe_payment_intent_id TEXT,
  stripe_invoice_id TEXT,

  -- PDF
  pdf_url TEXT,
  pdf_storage_path TEXT,

  -- Dates
  issue_date DATE DEFAULT CURRENT_DATE,
  due_date DATE,
  paid_at TIMESTAMPTZ,
  sent_at TIMESTAMPTZ,

  -- Notes
  notes TEXT,
  internal_notes TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT unique_tenant_invoice_number UNIQUE (tenant_id, invoice_number)
);

-- Index
CREATE INDEX idx_invoices_tenant ON invoices(tenant_id);
CREATE INDEX idx_invoices_quote ON invoices(quote_id) WHERE quote_id IS NOT NULL;
CREATE INDEX idx_invoices_client ON invoices(client_id) WHERE client_id IS NOT NULL;
CREATE INDEX idx_invoices_status ON invoices(tenant_id, status);
CREATE INDEX idx_invoices_created ON invoices(tenant_id, created_at DESC);
CREATE INDEX idx_invoices_due_date ON invoices(tenant_id, due_date) WHERE status NOT IN ('paid', 'cancelled');

-- Trigger updated_at
CREATE TRIGGER invoices_updated_at
  BEFORE UPDATE ON invoices
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

COMMENT ON TABLE invoices IS 'Factures clients (module: facturation)';

-- ============================================
-- Fonction: Générer numéro de facture
-- ============================================

CREATE OR REPLACE FUNCTION generate_invoice_number()
RETURNS TRIGGER AS $$
DECLARE
  year_part TEXT;
  sequence_num INTEGER;
BEGIN
  year_part := TO_CHAR(NOW(), 'YYYY');

  SELECT COALESCE(MAX(CAST(SUBSTRING(invoice_number FROM 5 FOR 4) AS INTEGER)), 0) + 1
  INTO sequence_num
  FROM invoices
  WHERE tenant_id = NEW.tenant_id
    AND invoice_number LIKE 'FAC-' || year_part || '-%';

  NEW.invoice_number := 'FAC-' || year_part || '-' || LPAD(sequence_num::TEXT, 4, '0');

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_invoice_number
  BEFORE INSERT ON invoices
  FOR EACH ROW
  WHEN (NEW.invoice_number IS NULL OR NEW.invoice_number = '')
  EXECUTE FUNCTION generate_invoice_number();

-- ============================================
-- RLS
-- ============================================

ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

-- Membres peuvent gérer les factures de leur tenant
CREATE POLICY "Membres peuvent voir les factures"
  ON invoices FOR SELECT
  USING (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent créer des factures"
  ON invoices FOR INSERT
  WITH CHECK (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent modifier des factures"
  ON invoices FOR UPDATE
  USING (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent supprimer des factures"
  ON invoices FOR DELETE
  USING (is_tenant_member(tenant_id));
