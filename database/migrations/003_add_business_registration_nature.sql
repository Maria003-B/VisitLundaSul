BEGIN;

ALTER TABLE invest_requests
  DROP CONSTRAINT IF EXISTS invest_requests_nature_check;

ALTER TABLE invest_requests
  ADD CONSTRAINT invest_requests_nature_check
  CHECK (nature IN (
    'tourism_general',
    'visit_plan',
    'interest',
    'meeting',
    'information',
    'partnership',
    'business_registration'
  ));

COMMIT;
