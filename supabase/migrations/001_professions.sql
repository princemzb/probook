-- ============================================
-- Migration 001: Professions
-- Table des catégories de métiers supportés
-- ============================================

-- Table des professions/métiers
CREATE TABLE professions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  icon TEXT, -- Nom de l'icône Lucide

  -- Modules inclus par défaut pour ce métier
  base_modules TEXT[] DEFAULT '{}',

  -- Modules suggérés (affichés en premier lors de l'onboarding)
  suggested_modules TEXT[] DEFAULT '{}',

  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour les recherches
CREATE INDEX idx_professions_category ON professions(category);
CREATE INDEX idx_professions_active ON professions(is_active) WHERE is_active = true;

-- Commentaires
COMMENT ON TABLE professions IS 'Catégories de métiers supportés par la plateforme';
COMMENT ON COLUMN professions.base_modules IS 'Slugs des modules inclus automatiquement';
COMMENT ON COLUMN professions.suggested_modules IS 'Slugs des modules recommandés pour ce métier';

-- ============================================
-- Données initiales: Catégories de métiers
-- ============================================

INSERT INTO professions (slug, name, category, description, icon, base_modules, suggested_modules, display_order) VALUES
-- Événementiel
('photographe', 'Photographe', 'evenementiel', 'Photographe professionnel (mariages, portraits, événements)', 'Camera', '{"base"}', '{"devis","facturation","temoignages"}', 1),
('videaste', 'Vidéaste', 'evenementiel', 'Vidéaste et réalisateur', 'Video', '{"base"}', '{"devis","facturation","temoignages"}', 2),
('dj', 'DJ / Animateur', 'evenementiel', 'DJ, MC et animateur d''événements', 'Music', '{"base"}', '{"devis","planning_event"}', 3),
('traiteur', 'Traiteur', 'evenementiel', 'Chef traiteur et service de restauration', 'ChefHat', '{"base"}', '{"devis","facturation"}', 4),
('decorateur', 'Décorateur événementiel', 'evenementiel', 'Décoration de mariages, fêtes et événements', 'Palette', '{"base"}', '{"devis","facturation","temoignages"}', 5),
('organisateur-evenements', 'Organisateur d''événements', 'evenementiel', 'Wedding planner, organisateur de salons et conférences', 'CalendarDays', '{"base"}', '{"devis","planning_event","taches"}', 6),
('fleuriste', 'Fleuriste événementiel', 'evenementiel', 'Compositions florales pour événements', 'Flower2', '{"base"}', '{"devis","facturation"}', 7),

-- Transport
('vtc', 'Chauffeur VTC', 'transport', 'Voiture de transport avec chauffeur', 'Car', '{"base"}', '{"devis","courses"}', 10),
('taxi', 'Taxi', 'transport', 'Service de taxi', 'Car', '{"base"}', '{"courses"}', 11),
('loueur-vehicules', 'Loueur de véhicules', 'transport', 'Location de voitures, utilitaires', 'CarFront', '{"base"}', '{"devis","facturation"}', 12),
('demenageur', 'Déménageur', 'transport', 'Services de déménagement', 'Truck', '{"base"}', '{"devis","facturation","chantiers"}', 13),
('livreur', 'Livreur / Coursier', 'transport', 'Services de livraison et courses', 'Package', '{"base"}', '{"courses"}', 14),

-- BTP / Artisanat
('peintre', 'Peintre en bâtiment', 'btp', 'Peinture intérieure et extérieure', 'PaintBucket', '{"base"}', '{"devis","facturation","chantiers"}', 20),
('plombier', 'Plombier', 'btp', 'Plomberie et chauffage', 'Wrench', '{"base"}', '{"devis","facturation","chantiers"}', 21),
('electricien', 'Électricien', 'btp', 'Installation et dépannage électrique', 'Zap', '{"base"}', '{"devis","facturation","chantiers"}', 22),
('chauffagiste', 'Chauffagiste', 'btp', 'Installation et maintenance chauffage/climatisation', 'Thermometer', '{"base"}', '{"devis","facturation","chantiers"}', 23),
('carreleur', 'Carreleur', 'btp', 'Pose de carrelage et faïence', 'Grid3X3', '{"base"}', '{"devis","facturation","chantiers"}', 24),
('menuisier', 'Menuisier', 'btp', 'Menuiserie et ébénisterie', 'Hammer', '{"base"}', '{"devis","facturation","chantiers"}', 25),
('macon', 'Maçon', 'btp', 'Maçonnerie et gros œuvre', 'Building2', '{"base"}', '{"devis","facturation","chantiers"}', 26),
('couvreur', 'Couvreur', 'btp', 'Toiture et couverture', 'Home', '{"base"}', '{"devis","facturation","chantiers"}', 27),
('jardinier', 'Jardinier / Paysagiste', 'btp', 'Entretien jardins et aménagement paysager', 'TreeDeciduous', '{"base"}', '{"devis","facturation"}', 28),

-- Immobilier
('agent-immobilier', 'Agent immobilier', 'immobilier', 'Transactions immobilières', 'Home', '{"base"}', '{"fiches_biens","devis"}', 30),
('courtier-immobilier', 'Courtier immobilier', 'immobilier', 'Courtage en prêts immobiliers', 'Landmark', '{"base"}', '{"devis","facturation"}', 31),
('courtier-assurance', 'Courtier en assurance', 'immobilier', 'Courtage en assurances', 'Shield', '{"base"}', '{"devis","facturation"}', 32),
('diagnostiqueur', 'Diagnostiqueur immobilier', 'immobilier', 'Diagnostics immobiliers (DPE, amiante...)', 'ClipboardCheck', '{"base"}', '{"devis","facturation"}', 33),

-- Services à la personne
('coach', 'Coach / Consultant', 'service', 'Coaching personnel ou professionnel', 'Target', '{"base"}', '{"devis","sessions","facturation"}', 40),
('formateur', 'Formateur', 'service', 'Formation professionnelle', 'GraduationCap', '{"base"}', '{"sessions","facturation"}', 41),
('prof-particulier', 'Professeur particulier', 'service', 'Cours particuliers à domicile', 'BookOpen', '{"base"}', '{"sessions"}', 42),
('chef-prive', 'Chef privé', 'service', 'Chef cuisinier à domicile', 'ChefHat', '{"base"}', '{"devis","facturation"}', 43),
('coiffeur', 'Coiffeur à domicile', 'service', 'Coiffure à domicile', 'Scissors', '{"base"}', '{"devis"}', 44),
('estheticienne', 'Esthéticienne', 'service', 'Soins esthétiques à domicile', 'Sparkles', '{"base"}', '{"devis"}', 45),
('masseur', 'Masseur / Praticien bien-être', 'service', 'Massages et soins bien-être', 'Heart', '{"base"}', '{"sessions"}', 46),

-- Général (fourre-tout)
('freelance', 'Freelance / Consultant', 'general', 'Prestataire de services indépendant', 'Briefcase', '{"base"}', '{"devis","facturation","taches"}', 50),
('artisan', 'Artisan (autre)', 'general', 'Artisan non catégorisé', 'Hammer', '{"base"}', '{"devis","facturation"}', 51),
('commercant', 'Commerçant', 'general', 'Commerce de détail', 'Store', '{"base"}', '{"facturation"}', 52);
