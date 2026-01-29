-- ============================================
-- Migration 013: Storage Buckets
-- Configuration du stockage Supabase
-- ============================================

-- Bucket pour les photos de galerie
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'photos',
  'photos',
  true,
  5242880, -- 5MB max
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

-- Bucket pour les logos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'logos',
  'logos',
  true,
  2097152, -- 2MB max
  ARRAY['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp'];

-- Bucket pour les documents (devis, factures PDF)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'documents',
  'documents',
  false, -- Privé
  10485760, -- 10MB max
  ARRAY['application/pdf', 'image/jpeg', 'image/png']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['application/pdf', 'image/jpeg', 'image/png'];

-- Bucket pour les pièces jointes des tâches
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'attachments',
  'attachments',
  false, -- Privé
  20971520, -- 20MB max
  ARRAY[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain', 'text/csv'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 20971520;

-- ============================================
-- Policies Storage: Photos (public)
-- ============================================

-- Tout le monde peut voir les photos publiques
CREATE POLICY "Photos publiques lisibles"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'photos');

-- Les membres peuvent upload dans leur dossier tenant
CREATE POLICY "Membres peuvent uploader des photos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'photos'
    AND (storage.foldername(name))[1] IS NOT NULL
    AND is_tenant_member((storage.foldername(name))[1]::UUID)
  );

-- Les membres peuvent supprimer leurs photos
CREATE POLICY "Membres peuvent supprimer leurs photos"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'photos'
    AND (storage.foldername(name))[1] IS NOT NULL
    AND is_tenant_member((storage.foldername(name))[1]::UUID)
  );

-- ============================================
-- Policies Storage: Logos (public)
-- ============================================

CREATE POLICY "Logos publics lisibles"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'logos');

CREATE POLICY "Membres peuvent uploader leur logo"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'logos'
    AND (storage.foldername(name))[1] IS NOT NULL
    AND is_tenant_member((storage.foldername(name))[1]::UUID)
  );

CREATE POLICY "Membres peuvent modifier leur logo"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'logos'
    AND (storage.foldername(name))[1] IS NOT NULL
    AND is_tenant_member((storage.foldername(name))[1]::UUID)
  );

CREATE POLICY "Membres peuvent supprimer leur logo"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'logos'
    AND (storage.foldername(name))[1] IS NOT NULL
    AND is_tenant_member((storage.foldername(name))[1]::UUID)
  );

-- ============================================
-- Policies Storage: Documents (privé)
-- ============================================

-- Membres peuvent accéder aux documents de leur tenant
CREATE POLICY "Membres peuvent lire les documents"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'documents'
    AND (storage.foldername(name))[1] IS NOT NULL
    AND is_tenant_member((storage.foldername(name))[1]::UUID)
  );

CREATE POLICY "Membres peuvent uploader des documents"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'documents'
    AND (storage.foldername(name))[1] IS NOT NULL
    AND is_tenant_member((storage.foldername(name))[1]::UUID)
  );

CREATE POLICY "Membres peuvent supprimer des documents"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'documents'
    AND (storage.foldername(name))[1] IS NOT NULL
    AND is_tenant_member((storage.foldername(name))[1]::UUID)
  );

-- ============================================
-- Policies Storage: Attachments (privé)
-- ============================================

CREATE POLICY "Membres peuvent lire les pièces jointes"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'attachments'
    AND (storage.foldername(name))[1] IS NOT NULL
    AND is_tenant_member((storage.foldername(name))[1]::UUID)
  );

CREATE POLICY "Membres peuvent uploader des pièces jointes"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'attachments'
    AND (storage.foldername(name))[1] IS NOT NULL
    AND is_tenant_member((storage.foldername(name))[1]::UUID)
  );

CREATE POLICY "Membres peuvent supprimer des pièces jointes"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'attachments'
    AND (storage.foldername(name))[1] IS NOT NULL
    AND is_tenant_member((storage.foldername(name))[1]::UUID)
  );
