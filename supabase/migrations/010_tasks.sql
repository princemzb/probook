-- ============================================
-- Migration 010: Tasks (Tâches)
-- Module: taches
-- ============================================

CREATE TYPE task_status AS ENUM ('pending', 'in_progress', 'completed', 'cancelled');
CREATE TYPE task_priority AS ENUM ('urgent', 'high', 'normal', 'low');

CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,

  -- Informations de la tâche
  name TEXT NOT NULL,
  description TEXT,
  location TEXT,

  -- Dates
  due_date TIMESTAMPTZ,
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  start_time TIME,
  end_time TIME,

  -- Statut et priorité
  status task_status DEFAULT 'pending',
  priority task_priority DEFAULT 'normal',

  -- Auto-complétion basée sur sous-tâches
  auto_complete BOOLEAN DEFAULT false,

  -- Pièces jointes (JSON)
  attachments JSONB DEFAULT '[]',
  -- Format: [{ name, url, type, size }]

  -- Assignation (pour module équipe)
  assigned_to UUID, -- user_id

  -- Métadonnées
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Index
CREATE INDEX idx_tasks_tenant ON tasks(tenant_id);
CREATE INDEX idx_tasks_client ON tasks(client_id) WHERE client_id IS NOT NULL;
CREATE INDEX idx_tasks_status ON tasks(tenant_id, status);
CREATE INDEX idx_tasks_priority ON tasks(tenant_id, priority);
CREATE INDEX idx_tasks_due_date ON tasks(tenant_id, due_date) WHERE status NOT IN ('completed', 'cancelled');
CREATE INDEX idx_tasks_assigned ON tasks(assigned_to) WHERE assigned_to IS NOT NULL;

COMMENT ON TABLE tasks IS 'Tâches liées aux clients (module: taches)';

-- ============================================
-- Fonction: Gérer completed_at
-- ============================================

CREATE OR REPLACE FUNCTION update_task_completed_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();

  -- Mettre à jour completed_at si le statut passe à 'completed'
  IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
    NEW.completed_at = NOW();
  END IF;

  -- Réinitialiser completed_at si le statut n'est plus 'completed'
  IF NEW.status != 'completed' AND OLD.status = 'completed' THEN
    NEW.completed_at = NULL;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_task_completed_at();

-- ============================================
-- Sous-tâches (checklist)
-- ============================================

CREATE TABLE task_subtasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,

  content TEXT NOT NULL,
  is_completed BOOLEAN DEFAULT false,
  position INTEGER DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX idx_task_subtasks_task ON task_subtasks(task_id);
CREATE INDEX idx_task_subtasks_position ON task_subtasks(task_id, position);

-- Trigger updated_at
CREATE TRIGGER task_subtasks_updated_at
  BEFORE UPDATE ON task_subtasks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

COMMENT ON TABLE task_subtasks IS 'Sous-tâches (checklist) des tâches';

-- ============================================
-- Fonction: Auto-compléter la tâche parent
-- ============================================

CREATE OR REPLACE FUNCTION check_task_auto_complete()
RETURNS TRIGGER AS $$
DECLARE
  v_task tasks%ROWTYPE;
  v_total INTEGER;
  v_completed INTEGER;
BEGIN
  -- Récupérer la tâche parent
  SELECT * INTO v_task FROM tasks WHERE id = COALESCE(NEW.task_id, OLD.task_id);

  -- Vérifier si auto_complete est activé
  IF v_task.auto_complete = true THEN
    -- Compter les sous-tâches
    SELECT COUNT(*), COUNT(*) FILTER (WHERE is_completed = true)
    INTO v_total, v_completed
    FROM task_subtasks
    WHERE task_id = v_task.id;

    -- Si toutes les sous-tâches sont complétées, compléter la tâche
    IF v_total > 0 AND v_total = v_completed THEN
      UPDATE tasks SET status = 'completed' WHERE id = v_task.id;
    ELSIF v_task.status = 'completed' AND v_completed < v_total THEN
      -- Si on décoche une sous-tâche, remettre en cours
      UPDATE tasks SET status = 'in_progress' WHERE id = v_task.id;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER check_subtask_completion
  AFTER INSERT OR UPDATE OF is_completed OR DELETE ON task_subtasks
  FOR EACH ROW
  EXECUTE FUNCTION check_task_auto_complete();

-- ============================================
-- RLS
-- ============================================

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_subtasks ENABLE ROW LEVEL SECURITY;

-- Tasks
CREATE POLICY "Membres peuvent voir les tâches"
  ON tasks FOR SELECT
  USING (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent créer des tâches"
  ON tasks FOR INSERT
  WITH CHECK (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent modifier des tâches"
  ON tasks FOR UPDATE
  USING (is_tenant_member(tenant_id));

CREATE POLICY "Membres peuvent supprimer des tâches"
  ON tasks FOR DELETE
  USING (is_tenant_member(tenant_id));

-- Task subtasks (via la tâche parent)
CREATE POLICY "Membres peuvent voir les sous-tâches"
  ON task_subtasks FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM tasks
      WHERE tasks.id = task_subtasks.task_id
        AND is_tenant_member(tasks.tenant_id)
    )
  );

CREATE POLICY "Membres peuvent gérer les sous-tâches"
  ON task_subtasks FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM tasks
      WHERE tasks.id = task_subtasks.task_id
        AND is_tenant_member(tasks.tenant_id)
    )
  );
