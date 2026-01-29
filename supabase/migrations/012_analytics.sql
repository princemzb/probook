-- ============================================
-- Migration 012: Analytics
-- Module: analytics_plus (premium) + base analytics
-- ============================================

CREATE TYPE device_type AS ENUM ('desktop', 'mobile', 'tablet');

-- ============================================
-- Sessions visiteurs
-- ============================================

CREATE TABLE analytics_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

  -- Identification session (hashé, RGPD compliant)
  fingerprint_hash TEXT NOT NULL,

  -- Données temporelles
  started_at TIMESTAMPTZ DEFAULT NOW(),
  last_activity_at TIMESTAMPTZ DEFAULT NOW(),

  -- Géolocalisation (depuis IP, IP non stockée)
  country_code VARCHAR(2),
  country_name TEXT,
  region TEXT,
  city TEXT,

  -- Informations appareil
  device_type device_type,
  browser TEXT,
  browser_version TEXT,
  os TEXT,
  os_version TEXT,

  -- Dimensions écran
  screen_width INTEGER,
  screen_height INTEGER,

  -- Source du trafic
  referrer_url TEXT,
  referrer_domain TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,

  -- Métriques session
  page_views_count INTEGER DEFAULT 0,
  events_count INTEGER DEFAULT 0,
  is_bounce BOOLEAN DEFAULT true,
  is_converted BOOLEAN DEFAULT false,

  -- Type de visiteur
  is_new_visitor BOOLEAN DEFAULT true,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX idx_analytics_sessions_tenant ON analytics_sessions(tenant_id);
CREATE INDEX idx_analytics_sessions_fingerprint ON analytics_sessions(tenant_id, fingerprint_hash);
CREATE INDEX idx_analytics_sessions_started ON analytics_sessions(tenant_id, started_at);
CREATE INDEX idx_analytics_sessions_device ON analytics_sessions(tenant_id, device_type);

-- ============================================
-- Pages vues
-- ============================================

CREATE TABLE analytics_page_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES analytics_sessions(id) ON DELETE CASCADE,

  page_path TEXT NOT NULL,
  page_title TEXT,
  page_referrer TEXT,

  viewed_at TIMESTAMPTZ DEFAULT NOW(),
  time_on_page_seconds INTEGER,
  max_scroll_depth INTEGER DEFAULT 0,
  load_time_ms INTEGER,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX idx_analytics_page_views_session ON analytics_page_views(session_id);
CREATE INDEX idx_analytics_page_views_viewed ON analytics_page_views(viewed_at);
CREATE INDEX idx_analytics_page_views_path ON analytics_page_views(page_path);

-- ============================================
-- Événements custom
-- ============================================

CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES analytics_sessions(id) ON DELETE CASCADE,
  page_view_id UUID REFERENCES analytics_page_views(id) ON DELETE SET NULL,

  event_category TEXT NOT NULL,
  event_action TEXT NOT NULL,
  event_label TEXT,
  event_value INTEGER,
  event_data JSONB,

  triggered_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX idx_analytics_events_session ON analytics_events(session_id);
CREATE INDEX idx_analytics_events_category ON analytics_events(event_category);
CREATE INDEX idx_analytics_events_triggered ON analytics_events(triggered_at);

-- ============================================
-- Funnel de conversion
-- ============================================

CREATE TABLE analytics_conversions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES analytics_sessions(id) ON DELETE CASCADE UNIQUE,

  -- Étapes du funnel (timestamps)
  step_homepage_visit TIMESTAMPTZ,
  step_services_view TIMESTAMPTZ,
  step_booking_page_visit TIMESTAMPTZ,
  step_date_selected TIMESTAMPTZ,
  step_time_selected TIMESTAMPTZ,
  step_form_started TIMESTAMPTZ,
  step_form_submitted TIMESTAMPTZ,
  step_confirmation_viewed TIMESTAMPTZ,

  -- Conversion
  converted_at TIMESTAMPTZ,
  appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,

  -- Abandon
  abandoned_at_step TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX idx_analytics_conversions_session ON analytics_conversions(session_id);

-- Trigger updated_at
CREATE TRIGGER analytics_conversions_updated_at
  BEFORE UPDATE ON analytics_conversions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ============================================
-- Stats quotidiennes pré-agrégées
-- ============================================

CREATE TABLE analytics_daily_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  date DATE NOT NULL,

  -- Métriques visiteurs
  total_sessions INTEGER DEFAULT 0,
  unique_visitors INTEGER DEFAULT 0,
  new_visitors INTEGER DEFAULT 0,
  returning_visitors INTEGER DEFAULT 0,

  -- Métriques engagement
  total_page_views INTEGER DEFAULT 0,
  avg_session_duration_seconds INTEGER DEFAULT 0,
  avg_pages_per_session NUMERIC(5,2) DEFAULT 0,
  bounce_rate NUMERIC(5,2) DEFAULT 0,

  -- Métriques conversion
  booking_page_views INTEGER DEFAULT 0,
  form_starts INTEGER DEFAULT 0,
  form_submissions INTEGER DEFAULT 0,
  conversions INTEGER DEFAULT 0,
  conversion_rate NUMERIC(5,2) DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT unique_tenant_date UNIQUE (tenant_id, date)
);

-- Index
CREATE INDEX idx_analytics_daily_stats_tenant ON analytics_daily_stats(tenant_id);
CREATE INDEX idx_analytics_daily_stats_date ON analytics_daily_stats(tenant_id, date);

-- Trigger updated_at
CREATE TRIGGER analytics_daily_stats_updated_at
  BEFORE UPDATE ON analytics_daily_stats
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ============================================
-- Fonction: Incrémenter page views
-- ============================================

CREATE OR REPLACE FUNCTION increment_session_page_views(p_session_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE analytics_sessions
  SET
    page_views_count = page_views_count + 1,
    is_bounce = CASE WHEN page_views_count >= 1 THEN false ELSE true END,
    last_activity_at = NOW()
  WHERE id = p_session_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- Fonction: Agréger stats quotidiennes
-- ============================================

CREATE OR REPLACE FUNCTION aggregate_daily_analytics(p_tenant_id UUID, p_date DATE)
RETURNS void AS $$
DECLARE
  stats RECORD;
BEGIN
  SELECT
    COUNT(DISTINCT id) as total_sessions,
    COUNT(DISTINCT fingerprint_hash) as unique_visitors,
    COUNT(DISTINCT CASE WHEN is_new_visitor THEN fingerprint_hash END) as new_visitors,
    COUNT(DISTINCT CASE WHEN NOT is_new_visitor THEN fingerprint_hash END) as returning_visitors,
    SUM(page_views_count) as total_page_views,
    COALESCE(AVG(EXTRACT(EPOCH FROM (last_activity_at - started_at)))::INTEGER, 0) as avg_duration,
    COALESCE(AVG(page_views_count)::NUMERIC(5,2), 0) as avg_pages,
    COALESCE((COUNT(CASE WHEN is_bounce THEN 1 END)::NUMERIC / NULLIF(COUNT(*), 0) * 100)::NUMERIC(5,2), 0) as bounce_rate,
    COUNT(CASE WHEN is_converted THEN 1 END) as conversions
  INTO stats
  FROM analytics_sessions
  WHERE tenant_id = p_tenant_id
    AND DATE(started_at) = p_date;

  INSERT INTO analytics_daily_stats (
    tenant_id, date, total_sessions, unique_visitors, new_visitors, returning_visitors,
    total_page_views, avg_session_duration_seconds, avg_pages_per_session,
    bounce_rate, conversions
  ) VALUES (
    p_tenant_id,
    p_date,
    COALESCE(stats.total_sessions, 0),
    COALESCE(stats.unique_visitors, 0),
    COALESCE(stats.new_visitors, 0),
    COALESCE(stats.returning_visitors, 0),
    COALESCE(stats.total_page_views, 0),
    COALESCE(stats.avg_duration, 0),
    COALESCE(stats.avg_pages, 0),
    COALESCE(stats.bounce_rate, 0),
    COALESCE(stats.conversions, 0)
  )
  ON CONFLICT (tenant_id, date) DO UPDATE SET
    total_sessions = EXCLUDED.total_sessions,
    unique_visitors = EXCLUDED.unique_visitors,
    new_visitors = EXCLUDED.new_visitors,
    returning_visitors = EXCLUDED.returning_visitors,
    total_page_views = EXCLUDED.total_page_views,
    avg_session_duration_seconds = EXCLUDED.avg_session_duration_seconds,
    avg_pages_per_session = EXCLUDED.avg_pages_per_session,
    bounce_rate = EXCLUDED.bounce_rate,
    conversions = EXCLUDED.conversions,
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- RLS
-- ============================================

ALTER TABLE analytics_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_page_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_conversions ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_daily_stats ENABLE ROW LEVEL SECURITY;

-- Tout le monde peut insérer (tracking)
CREATE POLICY "Anyone can insert sessions" ON analytics_sessions
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can insert page_views" ON analytics_page_views
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can insert events" ON analytics_events
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can insert conversions" ON analytics_conversions
  FOR INSERT WITH CHECK (true);

-- Membres peuvent lire les analytics de leur tenant
CREATE POLICY "Membres peuvent lire les sessions"
  ON analytics_sessions FOR SELECT
  USING (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent lire les page views"
  ON analytics_page_views FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM analytics_sessions
      WHERE analytics_sessions.id = analytics_page_views.session_id
        AND is_tenant_member(analytics_sessions.tenant_id)
    )
  );

CREATE POLICY "Membres peuvent lire les events"
  ON analytics_events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM analytics_sessions
      WHERE analytics_sessions.id = analytics_events.session_id
        AND is_tenant_member(analytics_sessions.tenant_id)
    )
  );

CREATE POLICY "Membres peuvent lire les conversions"
  ON analytics_conversions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM analytics_sessions
      WHERE analytics_sessions.id = analytics_conversions.session_id
        AND is_tenant_member(analytics_sessions.tenant_id)
    )
  );

CREATE POLICY "Membres peuvent lire les daily stats"
  ON analytics_daily_stats FOR SELECT
  USING (is_tenant_member(tenant_id));

-- Service role pour mises à jour
CREATE POLICY "Service can update sessions" ON analytics_sessions
  FOR UPDATE USING (true);

CREATE POLICY "Service can update conversions" ON analytics_conversions
  FOR UPDATE USING (true);

CREATE POLICY "Service can manage daily_stats" ON analytics_daily_stats
  FOR ALL USING (true);
