ALTER TABLE invest_requests
  DROP CONSTRAINT IF EXISTS invest_requests_status_check;

ALTER TABLE invest_requests
  ADD CONSTRAINT invest_requests_status_check
  CHECK (status IN (
    'Recebido',
    'Em análise',
    'Qualificado',
    'Encaminhado (AIPEX / Tutela)',
    'Em acompanhamento',
    'Encerrado',
    'Encaminhado',
    'Concluído'
  ));

CREATE TABLE IF NOT EXISTS invest_request_status_history (
  id UUID PRIMARY KEY,
  reference TEXT NOT NULL
    REFERENCES invest_requests (reference) ON DELETE CASCADE,
  previous_status TEXT NOT NULL,
  next_status TEXT NOT NULL,
  changed_by TEXT NOT NULL,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS invest_request_status_history_reference_idx
  ON invest_request_status_history (reference, changed_at DESC);

CREATE TABLE IF NOT EXISTS gallery_submissions (
  id UUID PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  category VARCHAR(32) NOT NULL,
  format VARCHAR(16) NOT NULL CHECK (format IN ('photo', 'video')),
  municipality VARCHAR(80) NOT NULL,
  file_name VARCHAR(255) NOT NULL DEFAULT '',
  file_type VARCHAR(120) NOT NULL DEFAULT '',
  file_data_url TEXT NOT NULL DEFAULT '',
  external_url TEXT NOT NULL DEFAULT '',
  cover_base VARCHAR(120) NOT NULL,
  cover_image TEXT NOT NULL,
  caption VARCHAR(5000) NOT NULL,
  credit VARCHAR(200) NOT NULL DEFAULT '',
  publication_consent BOOLEAN NOT NULL CHECK (publication_consent IS TRUE),
  status VARCHAR(24) NOT NULL DEFAULT 'Em revisão'
    CHECK (status IN ('Em revisão', 'Aprovada', 'Rejeitada')),
  rejection_reason VARCHAR(1000) NOT NULL DEFAULT '',
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_by TEXT,
  reviewed_at TIMESTAMPTZ,
  approved_at TIMESTAMPTZ
);

ALTER TABLE gallery_submissions
  ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS gallery_submissions_status_idx
  ON gallery_submissions (status, submitted_at DESC);

CREATE TABLE IF NOT EXISTS backoffice_content (
  id UUID PRIMARY KEY,
  kind VARCHAR(24) NOT NULL
    CHECK (kind IN ('news', 'event', 'destination', 'business', 'investment')),
  status VARCHAR(24) NOT NULL DEFAULT 'Rascunho'
    CHECK (status IN ('Rascunho', 'Em revisão', 'Aprovado', 'Publicado', 'Arquivado')),
  payload JSONB NOT NULL,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS backoffice_content_kind_status_idx
  ON backoffice_content (kind, status, updated_at DESC);

CREATE TABLE IF NOT EXISTS backoffice_audit_log (
  id UUID PRIMARY KEY,
  actor TEXT NOT NULL,
  action VARCHAR(80) NOT NULL,
  entity_type VARCHAR(48) NOT NULL,
  entity_id TEXT NOT NULL,
  changes JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS backoffice_audit_log_entity_idx
  ON backoffice_audit_log (entity_type, entity_id, created_at DESC);
