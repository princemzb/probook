-- ============================================
-- Migration 005: Row Level Security (RLS)
-- Isolation des données par tenant
-- ============================================

-- Activer RLS sur toutes les tables tenant-specific
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

-- Tables publiques (pas de RLS)
-- professions et modules sont accessibles à tous

-- ============================================
-- Fonction helper: Obtenir le tenant_id de l'utilisateur courant
-- ============================================

CREATE OR REPLACE FUNCTION get_user_tenant_id()
RETURNS UUID AS $$
DECLARE
  v_tenant_id UUID;
BEGIN
  -- Récupère le tenant_id depuis tenant_users pour l'utilisateur courant
  SELECT tenant_id INTO v_tenant_id
  FROM tenant_users
  WHERE user_id = auth.uid()
    AND accepted_at IS NOT NULL
  LIMIT 1;

  RETURN v_tenant_id;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- ============================================
-- Fonction helper: Vérifier si l'utilisateur est membre d'un tenant
-- ============================================

CREATE OR REPLACE FUNCTION is_tenant_member(p_tenant_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM tenant_users
    WHERE tenant_id = p_tenant_id
      AND user_id = auth.uid()
      AND accepted_at IS NOT NULL
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- ============================================
-- Fonction helper: Vérifier le rôle dans un tenant
-- ============================================

CREATE OR REPLACE FUNCTION get_user_role_in_tenant(p_tenant_id UUID)
RETURNS tenant_user_role AS $$
DECLARE
  v_role tenant_user_role;
BEGIN
  SELECT role INTO v_role
  FROM tenant_users
  WHERE tenant_id = p_tenant_id
    AND user_id = auth.uid()
    AND accepted_at IS NOT NULL;

  RETURN v_role;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- ============================================
-- Policies: tenants
-- ============================================

-- Les membres peuvent voir leur tenant
CREATE POLICY "Membres peuvent voir leur tenant"
  ON tenants FOR SELECT
  USING (is_tenant_member(id));

-- Le propriétaire peut modifier son tenant
CREATE POLICY "Propriétaire peut modifier son tenant"
  ON tenants FOR UPDATE
  USING (owner_id = auth.uid());

-- Création via service role uniquement (onboarding)
CREATE POLICY "Service role peut créer des tenants"
  ON tenants FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

-- ============================================
-- Policies: tenant_modules
-- ============================================

-- Membres peuvent voir les modules de leur tenant
CREATE POLICY "Membres peuvent voir les modules du tenant"
  ON tenant_modules FOR SELECT
  USING (is_tenant_member(tenant_id));

-- Seul le propriétaire/admin peut modifier les modules
CREATE POLICY "Admin peut gérer les modules"
  ON tenant_modules FOR ALL
  USING (
    get_user_role_in_tenant(tenant_id) IN ('owner', 'admin')
  );

-- ============================================
-- Policies: tenant_users
-- ============================================

-- Les membres peuvent voir les autres membres
CREATE POLICY "Membres peuvent voir l'équipe"
  ON tenant_users FOR SELECT
  USING (is_tenant_member(tenant_id));

-- Owner/Admin peuvent gérer l'équipe
CREATE POLICY "Admin peut gérer l'équipe"
  ON tenant_users FOR ALL
  USING (
    get_user_role_in_tenant(tenant_id) IN ('owner', 'admin')
  );

-- ============================================
-- Policies: tenant_domains
-- ============================================

CREATE POLICY "Membres peuvent voir les domaines"
  ON tenant_domains FOR SELECT
  USING (is_tenant_member(tenant_id));

CREATE POLICY "Admin peut gérer les domaines"
  ON tenant_domains FOR ALL
  USING (
    get_user_role_in_tenant(tenant_id) IN ('owner', 'admin')
  );

-- ============================================
-- Policies: clients
-- ============================================

-- Membres peuvent voir les clients de leur tenant
CREATE POLICY "Membres peuvent voir les clients"
  ON clients FOR SELECT
  USING (is_tenant_member(tenant_id));

-- Membres peuvent créer/modifier/supprimer les clients
CREATE POLICY "Membres peuvent gérer les clients"
  ON clients FOR INSERT
  WITH CHECK (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent modifier les clients"
  ON clients FOR UPDATE
  USING (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent supprimer les clients"
  ON clients FOR DELETE
  USING (is_tenant_member(tenant_id));

-- ============================================
-- Policies: appointments
-- ============================================

-- Membres peuvent voir les RDV de leur tenant
CREATE POLICY "Membres peuvent voir les RDV"
  ON appointments FOR SELECT
  USING (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent créer des RDV"
  ON appointments FOR INSERT
  WITH CHECK (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent modifier les RDV"
  ON appointments FOR UPDATE
  USING (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent supprimer les RDV"
  ON appointments FOR DELETE
  USING (is_tenant_member(tenant_id));

-- Policy pour les visiteurs (création via site public)
CREATE POLICY "Visiteurs peuvent créer des RDV"
  ON appointments FOR INSERT
  WITH CHECK (
    -- Le tenant doit exister et être actif
    EXISTS (
      SELECT 1 FROM tenants
      WHERE id = tenant_id
        AND status IN ('trial', 'active')
    )
  );

-- ============================================
-- Policies: photos
-- ============================================

CREATE POLICY "Membres peuvent voir les photos"
  ON photos FOR SELECT
  USING (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent gérer les photos"
  ON photos FOR INSERT
  WITH CHECK (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent modifier les photos"
  ON photos FOR UPDATE
  USING (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent supprimer les photos"
  ON photos FOR DELETE
  USING (is_tenant_member(tenant_id));

-- Photos publiques pour le site vitrine
CREATE POLICY "Photos publiques visibles"
  ON photos FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM tenants
      WHERE id = tenant_id
        AND status IN ('trial', 'active')
    )
  );

-- ============================================
-- Policies: testimonials
-- ============================================

CREATE POLICY "Membres peuvent voir tous les témoignages"
  ON testimonials FOR SELECT
  USING (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent gérer les témoignages"
  ON testimonials FOR ALL
  USING (is_tenant_member(tenant_id));

-- Témoignages approuvés visibles publiquement
CREATE POLICY "Témoignages approuvés publics"
  ON testimonials FOR SELECT
  USING (
    status = 'approved'
    AND EXISTS (
      SELECT 1 FROM tenants
      WHERE id = tenant_id
        AND status IN ('trial', 'active')
    )
  );

-- Visiteurs peuvent créer des témoignages
CREATE POLICY "Visiteurs peuvent soumettre témoignages"
  ON testimonials FOR INSERT
  WITH CHECK (
    status = 'pending'
    AND EXISTS (
      SELECT 1 FROM tenants
      WHERE id = tenant_id
        AND status IN ('trial', 'active')
    )
  );
