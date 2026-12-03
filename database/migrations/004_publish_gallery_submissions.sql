ALTER TABLE gallery_submissions
  DROP CONSTRAINT IF EXISTS gallery_submissions_status_check;

UPDATE gallery_submissions
SET status = 'Publicado'
WHERE status = 'Aprovada';

ALTER TABLE gallery_submissions
  ADD CONSTRAINT gallery_submissions_status_check
  CHECK (status IN ('Em revisão', 'Publicado', 'Rejeitada'));

CREATE TABLE IF NOT EXISTS gallery_upload_rate_limits (
  admin_email TEXT PRIMARY KEY,
  window_started_at TIMESTAMPTZ NOT NULL,
  request_count INTEGER NOT NULL CHECK (request_count > 0)
);
