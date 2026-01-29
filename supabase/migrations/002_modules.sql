-- ============================================
-- Migration 002: Modules
-- Fonctionnalités disponibles sur la plateforme
-- ============================================

-- Table des modules/fonctionnalités
CREATE TABLE modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,

  -- Tarification (en centimes)
  price_monthly INTEGER DEFAULT 0,

  -- Restrictions
  is_profession_specific BOOLEAN DEFAULT false,
  allowed_professions TEXT[], -- NULL = tous les métiers

  -- Catégorie
  is_premium BOOLEAN DEFAULT false,

  -- Features incluses (pour affichage marketing)
  features TEXT[] DEFAULT '{}',

  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX idx_modules_active ON modules(is_active) WHERE is_active = true;
CREATE INDEX idx_modules_premium ON modules(is_premium);

-- Commentaires
COMMENT ON TABLE modules IS 'Modules fonctionnels de la plateforme';
COMMENT ON COLUMN modules.price_monthly IS 'Prix mensuel en centimes (0 = inclus dans base)';
COMMENT ON COLUMN modules.allowed_professions IS 'Slugs des professions autorisées (NULL = toutes)';

-- ============================================
-- Données initiales: Modules disponibles
-- ============================================

INSERT INTO modules (slug, name, description, price_monthly, is_profession_specific, allowed_professions, is_premium, features) VALUES
-- Module de base (inclus dans tous les abonnements)
('base', 'Base', 'Fonctionnalités de base incluses', 0, false, NULL, false,
  '{"Site vitrine personnalisable","Galerie photos","Formulaire de contact","Page À propos","Gestion des rendez-vous","Tableau de bord"}'),

-- Modules transversaux (tous métiers)
('devis', 'Devis', 'Création et gestion de devis professionnels', 500, false, NULL, false,
  '{"Création de devis","Modèles personnalisables","Envoi par email","Suivi des statuts","Export PDF"}'),

('facturation', 'Facturation', 'Facturation et suivi des paiements', 500, false, NULL, false,
  '{"Création de factures","Numérotation automatique","Suivi des paiements","Relances automatiques","Export comptable"}'),

('taches', 'Gestion des tâches', 'Organisation et suivi des tâches', 300, false, NULL, false,
  '{"Listes de tâches","Sous-tâches","Échéances","Priorités","Filtres et recherche"}'),

('temoignages', 'Témoignages', 'Collecte et affichage d''avis clients', 200, false, NULL, false,
  '{"Demande d''avis par email","Modération","Affichage sur le site","Note moyenne","Widget intégrable"}'),

-- Modules premium (tous métiers)
('paiement', 'Paiement en ligne', 'Acceptez les paiements par carte', 1000, false, NULL, true,
  '{"Paiement par carte (Stripe)","Acomptes","Paiement en plusieurs fois","Reçus automatiques","Tableau de bord paiements"}'),

('mailing', 'Mailing', 'Campagnes email et newsletters', 800, false, NULL, true,
  '{"Campagnes email","Templates personnalisables","Segmentation clients","Statistiques ouverture","Automatisations"}'),

('analytics_plus', 'Analytics+', 'Statistiques avancées', 500, false, NULL, true,
  '{"Visites détaillées","Sources de trafic","Conversions","Rapports PDF","Comparaisons périodes"}'),

('equipe', 'Équipe', 'Gestion multi-utilisateurs', 1500, false, NULL, true,
  '{"Utilisateurs illimités","Rôles et permissions","Journal d''activité","Notifications équipe"}'),

('domaine_custom', 'Domaine personnalisé', 'Utilisez votre propre nom de domaine', 500, false, NULL, true,
  '{"Domaine personnalisé","Certificat SSL","Configuration DNS assistée"}'),

('api', 'API', 'Accès API pour intégrations', 2000, false, NULL, true,
  '{"API REST complète","Webhooks","Documentation","Support technique dédié"}'),

-- Modules spécifiques métier
('planning_event', 'Planning événementiel', 'Gestion de planning pour événements', 400, true,
  '{"dj","organisateur-evenements","traiteur"}', false,
  '{"Calendrier événements","Timeline journée","Coordination équipe","Fiche technique"}'),

('fiches_biens', 'Fiches biens', 'Gestion de biens immobiliers', 600, true,
  '{"agent-immobilier","courtier-immobilier"}', false,
  '{"Fiches biens détaillées","Photos multiples","Caractéristiques","Estimation prix","Diffusion annonces"}'),

('courses', 'Gestion courses', 'Suivi des courses et trajets', 400, true,
  '{"vtc","taxi","livreur"}', false,
  '{"Carnet de courses","Calcul kilométrage","Tarification automatique","Historique clients"}'),

('chantiers', 'Gestion chantiers', 'Suivi des chantiers BTP', 600, true,
  '{"peintre","plombier","electricien","chauffagiste","carreleur","menuisier","macon","couvreur","demenageur"}', false,
  '{"Fiches chantier","Planning travaux","Suivi avancement","Photos avant/après","Pointage heures"}'),

('sessions', 'Gestion sessions', 'Planification de sessions/cours', 400, true,
  '{"coach","formateur","prof-particulier","masseur"}', false,
  '{"Calendrier sessions","Récurrence","Créneaux disponibles","Rappels automatiques","Historique par client"}');
