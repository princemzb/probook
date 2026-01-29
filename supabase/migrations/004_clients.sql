-- ============================================
-- Migration 004: Clients
-- Clients des tenants (leurs propres clients)
-- ============================================

-- Table des clients (commun à tous les tenants)
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

  -- Informations de base
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,

  -- Informations complémentaires
  company TEXT, -- Nom de l'entreprise (si B2B)
  address TEXT,
  city TEXT,
  postal_code TEXT,
  country TEXT DEFAULT 'France',

  -- Notes internes
  notes TEXT,

  -- Tags pour segmentation
  tags TEXT[] DEFAULT '{}',

  -- Source d'acquisition
  source TEXT, -- 'website', 'referral', 'manual', etc.

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX idx_clients_tenant ON clients(tenant_id);
CREATE INDEX idx_clients_email ON clients(tenant_id, email) WHERE email IS NOT NULL;
CREATE INDEX idx_clients_name ON clients(tenant_id, name);
CREATE INDEX idx_clients_created ON clients(tenant_id, created_at DESC);

-- Trigger updated_at
CREATE TRIGGER clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

COMMENT ON TABLE clients IS 'Clients des professionnels (appartiennent à un tenant)';

-- ============================================
-- Rendez-vous
-- ============================================

CREATE TYPE appointment_status AS ENUM ('pending', 'confirmed', 'cancelled', 'completed');

CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,

  -- Informations client (dupliquées pour historique)
  client_name TEXT NOT NULL,
  client_email TEXT NOT NULL,
  client_phone TEXT,

  -- Date et heure
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,

  -- Détails
  service_type TEXT,
  message TEXT,

  -- Statut
  status appointment_status DEFAULT 'pending',

  -- Métadonnées
  source TEXT DEFAULT 'website', -- 'website', 'admin', 'phone'

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX idx_appointments_tenant ON appointments(tenant_id);
CREATE INDEX idx_appointments_client ON appointments(client_id) WHERE client_id IS NOT NULL;
CREATE INDEX idx_appointments_date ON appointments(tenant_id, date);
CREATE INDEX idx_appointments_status ON appointments(tenant_id, status);
CREATE INDEX idx_appointments_upcoming ON appointments(tenant_id, date, start_time)
  WHERE status IN ('pending', 'confirmed');

-- Trigger updated_at
CREATE TRIGGER appointments_updated_at
  BEFORE UPDATE ON appointments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

COMMENT ON TABLE appointments IS 'Rendez-vous pris par les clients';

-- ============================================
-- Photos / Galerie
-- ============================================

CREATE TABLE photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

  -- Fichier
  url TEXT NOT NULL,
  alt TEXT,

  -- Organisation
  category TEXT,
  tags TEXT[] DEFAULT '{}',

  -- Ordre d'affichage
  display_order INTEGER DEFAULT 0,

  -- Métadonnées
  width INTEGER,
  height INTEGER,
  size_bytes INTEGER,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX idx_photos_tenant ON photos(tenant_id);
CREATE INDEX idx_photos_category ON photos(tenant_id, category) WHERE category IS NOT NULL;
CREATE INDEX idx_photos_order ON photos(tenant_id, display_order);

COMMENT ON TABLE photos IS 'Photos de la galerie du site vitrine';

-- ============================================
-- Témoignages (module: temoignages)
-- ============================================

CREATE TYPE testimonial_status AS ENUM ('pending', 'approved', 'rejected');

CREATE TABLE testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,

  -- Auteur
  author_name TEXT NOT NULL,
  author_email TEXT,
  author_company TEXT,
  author_photo_url TEXT,

  -- Contenu
  content TEXT NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),

  -- Modération
  status testimonial_status DEFAULT 'pending',
  moderated_at TIMESTAMPTZ,
  moderated_by UUID,

  -- Affichage
  is_featured BOOLEAN DEFAULT false,
  display_order INTEGER DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX idx_testimonials_tenant ON testimonials(tenant_id);
CREATE INDEX idx_testimonials_status ON testimonials(tenant_id, status);
CREATE INDEX idx_testimonials_featured ON testimonials(tenant_id, is_featured)
  WHERE is_featured = true AND status = 'approved';

COMMENT ON TABLE testimonials IS 'Témoignages clients (module temoignages)';
