-- ============================================
-- Migration 011: Email Templates
-- Modèles d'emails personnalisables par tenant
-- ============================================

CREATE TABLE email_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

  -- Identification
  slug TEXT NOT NULL, -- 'appointment-confirmation', 'quote-sent', etc.
  name TEXT NOT NULL,

  -- Contenu
  subject TEXT NOT NULL,
  content JSONB NOT NULL DEFAULT '{}',
  -- Format flexible selon le type de template

  -- HTML personnalisé (optionnel, pour utilisateurs avancés)
  html_template TEXT,

  is_active BOOLEAN DEFAULT true,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT unique_tenant_template_slug UNIQUE (tenant_id, slug)
);

-- Index
CREATE INDEX idx_email_templates_tenant ON email_templates(tenant_id);
CREATE INDEX idx_email_templates_slug ON email_templates(tenant_id, slug);

-- Trigger updated_at
CREATE TRIGGER email_templates_updated_at
  BEFORE UPDATE ON email_templates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

COMMENT ON TABLE email_templates IS 'Modèles d''emails personnalisables';

-- ============================================
-- Templates par défaut (à créer lors de l'onboarding)
-- ============================================

-- Fonction pour créer les templates par défaut
CREATE OR REPLACE FUNCTION init_default_email_templates(p_tenant_id UUID)
RETURNS void AS $$
BEGIN
  INSERT INTO email_templates (tenant_id, slug, name, subject, content) VALUES
  -- Confirmation de RDV
  (p_tenant_id, 'appointment-confirmation', 'Confirmation de rendez-vous',
   'Confirmation de votre rendez-vous',
   '{
     "greeting": "Bonjour {client_name},",
     "body": "Votre rendez-vous est confirmé pour le {date} à {time}.",
     "details": "Service: {service_type}",
     "closing": "À bientôt !",
     "signature": "{business_name}"
   }'::jsonb),

  -- Rappel de RDV
  (p_tenant_id, 'appointment-reminder', 'Rappel de rendez-vous',
   'Rappel : votre rendez-vous demain',
   '{
     "greeting": "Bonjour {client_name},",
     "body": "Nous vous rappelons votre rendez-vous demain {date} à {time}.",
     "closing": "À demain !",
     "signature": "{business_name}"
   }'::jsonb),

  -- Envoi de devis
  (p_tenant_id, 'quote-sent', 'Envoi de devis',
   'Votre devis n°{quote_number}',
   '{
     "greeting": "Bonjour {client_name},",
     "body": "Veuillez trouver ci-joint votre devis pour {event_type}.",
     "cta_text": "Voir le devis",
     "validity": "Ce devis est valable {validity_days} jours.",
     "closing": "N''hésitez pas à me contacter pour toute question.",
     "signature": "{business_name}"
   }'::jsonb),

  -- Devis accepté
  (p_tenant_id, 'quote-accepted', 'Devis accepté',
   'Merci pour votre confiance !',
   '{
     "greeting": "Bonjour {client_name},",
     "body": "Nous avons bien reçu votre validation pour le devis n°{quote_number}.",
     "next_steps": "Nous vous recontacterons très prochainement pour organiser la suite.",
     "closing": "Merci pour votre confiance !",
     "signature": "{business_name}"
   }'::jsonb),

  -- Envoi de facture
  (p_tenant_id, 'invoice-sent', 'Envoi de facture',
   'Votre facture n°{invoice_number}',
   '{
     "greeting": "Bonjour {client_name},",
     "body": "Veuillez trouver ci-joint votre facture.",
     "amount": "Montant: {total}€",
     "due_date": "Date d''échéance: {due_date}",
     "cta_text": "Payer en ligne",
     "closing": "Merci pour votre confiance.",
     "signature": "{business_name}"
   }'::jsonb),

  -- Demande de témoignage
  (p_tenant_id, 'testimonial-request', 'Demande de témoignage',
   'Votre avis nous intéresse',
   '{
     "greeting": "Bonjour {client_name},",
     "body": "Nous espérons que notre prestation vous a donné satisfaction.",
     "request": "Pourriez-vous prendre quelques instants pour partager votre expérience ?",
     "cta_text": "Donner mon avis",
     "closing": "Merci d''avance !",
     "signature": "{business_name}"
   }'::jsonb);
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION init_default_email_templates IS 'Crée les templates d''emails par défaut pour un nouveau tenant';

-- ============================================
-- RLS
-- ============================================

ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Membres peuvent voir les templates"
  ON email_templates FOR SELECT
  USING (is_tenant_member(tenant_id));

CREATE POLICY "Admin peuvent gérer les templates"
  ON email_templates FOR ALL
  USING (
    get_user_role_in_tenant(tenant_id) IN ('owner', 'admin')
  );
