CREATE TABLE IF NOT EXISTS invest_request_counters (
  request_year INTEGER PRIMARY KEY CHECK (request_year BETWEEN 2000 AND 9999),
  last_value INTEGER NOT NULL CHECK (last_value BETWEEN 1 AND 9999)
);

CREATE TABLE IF NOT EXISTS invest_requests (
  reference TEXT PRIMARY KEY
    CHECK (reference ~ '^VLS-INV-[0-9]{4}-[0-9]{4}$'),
  request_year INTEGER NOT NULL
    REFERENCES invest_request_counters (request_year),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status TEXT NOT NULL DEFAULT 'Recebido'
    CHECK (status IN ('Recebido', 'Em análise', 'Encaminhado', 'Concluído')),
  nature TEXT NOT NULL
    CHECK (nature IN (
      'tourism_general',
      'visit_plan',
      'interest',
      'meeting',
      'information',
      'partnership'
    )),
  sector TEXT NOT NULL
    CHECK (sector IN ('tourism', 'agroindustry', 'mining', 'other')),
  full_name VARCHAR(120) NOT NULL,
  institution VARCHAR(120) NOT NULL DEFAULT '',
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(32) NOT NULL,
  municipality VARCHAR(80) NOT NULL,
  country VARCHAR(100) NOT NULL DEFAULT '',
  amount VARCHAR(120) NOT NULL DEFAULT '',
  description VARCHAR(4500) NOT NULL,
  consent BOOLEAN NOT NULL CHECK (consent IS TRUE)
);

CREATE INDEX IF NOT EXISTS invest_requests_created_at_idx
  ON invest_requests (created_at DESC);
