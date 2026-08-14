-- CanvasAI Database Schema

CREATE TABLE IF NOT EXISTS generations (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(128) NOT NULL DEFAULT 'guest',
  prompt TEXT NOT NULL,
  improved_prompt TEXT,
  negative_prompt TEXT,
  model VARCHAR(128) NOT NULL DEFAULT 'black-forest-labs/flux-dev',
  status VARCHAR(32) NOT NULL DEFAULT 'QUEUED', -- QUEUED, PROCESSING, COMPLETED, FAILED
  image_url TEXT,
  image_path TEXT,
  width INTEGER DEFAULT 1024,
  height INTEGER DEFAULT 1024,
  seed BIGINT DEFAULT -1,
  duration_ms INTEGER,
  parent_id VARCHAR(64),
  version INTEGER DEFAULT 1,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_generations_user_id ON generations(user_id);
CREATE INDEX IF NOT EXISTS idx_generations_created_at ON generations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_generations_parent_id ON generations(parent_id);

CREATE TABLE IF NOT EXISTS evaluations (
  id VARCHAR(64) PRIMARY KEY,
  generation_id VARCHAR(64) NOT NULL REFERENCES generations(id) ON DELETE CASCADE,
  prompt_adherence INTEGER,
  visual_quality INTEGER,
  composition INTEGER,
  overall_score INTEGER,
  detected_elements JSONB,
  problems JSONB,
  explanation TEXT,
  evaluator_model VARCHAR(128),
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_evaluations_generation_id ON evaluations(generation_id);

CREATE TABLE IF NOT EXISTS generation_jobs (
  id VARCHAR(64) PRIMARY KEY,
  generation_id VARCHAR(64),
  status VARCHAR(32) NOT NULL DEFAULT 'QUEUED',
  job_type VARCHAR(64) NOT NULL DEFAULT 'GENERATE',
  payload JSONB,
  result JSONB,
  error TEXT,
  retries INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_jobs_status ON generation_jobs(status);
