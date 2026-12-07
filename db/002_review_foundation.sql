-- More deny-all schema scaffolding; no client grants, policies, services or
-- public workflow are enabled. Requires 001_foundation.sql. Not yet tested
-- against a PostgreSQL instance. Apply only in an isolated development DB.
BEGIN;
CREATE TABLE model_runs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sheet_id uuid NOT NULL REFERENCES sheets(id),
 provider text NOT NULL, model_name text NOT NULL, model_version text NOT NULL, prompt_version text NOT NULL,
 raw_output jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE review_tasks (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sheet_id uuid NOT NULL REFERENCES sheets(id),
 reason text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE review_decisions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), task_id uuid NOT NULL REFERENCES review_tasks(id),
 reviewer_id uuid NOT NULL, decision jsonb NOT NULL, rationale text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(task_id, reviewer_id)
);
-- Ordinary application roles must never be table owners, superusers or have
-- BYPASSRLS. Triggers cannot protect against a privileged DBA changing them;
-- immutability also needs object locking, independent audit and monitoring.
CREATE TRIGGER model_runs_immutable BEFORE UPDATE OR DELETE OR TRUNCATE ON model_runs FOR EACH STATEMENT EXECUTE FUNCTION reject_mutation();
CREATE TRIGGER review_tasks_immutable BEFORE UPDATE OR DELETE OR TRUNCATE ON review_tasks FOR EACH STATEMENT EXECUTE FUNCTION reject_mutation();
CREATE TRIGGER review_decisions_immutable BEFORE UPDATE OR DELETE OR TRUNCATE ON review_decisions FOR EACH STATEMENT EXECUTE FUNCTION reject_mutation();
CREATE TRIGGER sheets_no_truncate BEFORE TRUNCATE ON sheets FOR EACH STATEMENT EXECUTE FUNCTION reject_mutation();
CREATE TRIGGER audit_no_truncate BEFORE TRUNCATE ON audit_log FOR EACH STATEMENT EXECUTE FUNCTION reject_mutation();
DO $$ DECLARE t text; BEGIN
 FOREACH t IN ARRAY ARRAY['model_runs','review_tasks','review_decisions'] LOOP
  EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
  EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
  EXECUTE format('REVOKE ALL ON TABLE %I FROM PUBLIC', t);
 END LOOP;
END $$;
COMMIT;
