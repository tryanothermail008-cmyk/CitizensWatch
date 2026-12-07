-- PostgreSQL foundation, not yet connected to the preview.
-- Apply as a migration owner, never as the application login. Fail closed:
-- no client roles receive privileges or RLS policies in this first phase.
BEGIN;
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TYPE sheet_source AS ENUM ('irev', 'citizen');
CREATE TYPE comparison_status AS ENUM ('Match', 'Different', 'Waiting', 'Unclear');
CREATE TYPE news_label AS ENUM ('Official', 'Confirmed', 'Developing', 'False');
CREATE TYPE app_role AS ENUM ('reporter', 'observer', 'reviewer', 'editor', 'admin');
CREATE TABLE user_roles (user_id uuid NOT NULL, role app_role NOT NULL, PRIMARY KEY(user_id, role));
CREATE TABLE polling_units (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text UNIQUE NOT NULL,
 state text NOT NULL, lga text NOT NULL, ward text NOT NULL, name text NOT NULL,
 registered_voters integer NOT NULL CHECK (registered_voters >= 0)
);
-- Object storage must also enforce immutable versions and deny public reads.
-- Never put uploader identity or unredacted image URLs into public responses.
CREATE TABLE sheets (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), polling_unit_id uuid NOT NULL REFERENCES polling_units,
 source sheet_source NOT NULL, storage_key text NOT NULL UNIQUE, sha256 text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
 previous_version_id uuid REFERENCES sheets, created_at timestamptz NOT NULL DEFAULT now(),
 uploaded_by uuid NOT NULL
);
CREATE TABLE readings (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sheet_id uuid NOT NULL REFERENCES sheets,
 model_id text NOT NULL, accredited integer CHECK(accredited >= 0), valid integer CHECK(valid >= 0),
 rejected integer CHECK(rejected >= 0), party_scores jsonb NOT NULL DEFAULT '{}'::jsonb,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE comparisons (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), polling_unit_id uuid NOT NULL REFERENCES polling_units,
 citizen_sheet_id uuid REFERENCES sheets, irev_sheet_id uuid REFERENCES sheets,
 status comparison_status NOT NULL DEFAULT 'Waiting', created_at timestamptz NOT NULL DEFAULT now(),
 CHECK(status <> 'Different') -- fail closed until independent reviewer confirmation is implemented
);
CREATE TABLE reports (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), polling_unit_id uuid REFERENCES polling_units,
 incident_type text NOT NULL, description text NOT NULL, photo_storage_key text,
 location_description text, created_at timestamptz NOT NULL DEFAULT now(), submitted_by uuid NOT NULL
);
CREATE TABLE news (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), polling_unit_id uuid REFERENCES polling_units,
 state text, lga text, ward text, title text NOT NULL, body text NOT NULL, label news_label,
 approved_by uuid, approved_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(),
 CHECK ((approved_by IS NULL) = (approved_at IS NULL))
);
CREATE TABLE audit_log (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, actor_id uuid, action text NOT NULL,
 entity_type text NOT NULL, entity_id text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
-- The switch cannot be enabled in this phase. A future migration must add an
-- independently verifiable evidence/sign-off workflow before allowing it.
CREATE TABLE launch_gate (singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton), public_enabled boolean NOT NULL DEFAULT false CHECK(NOT public_enabled));
INSERT INTO launch_gate DEFAULT VALUES;
CREATE FUNCTION reject_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION '% is append-only', TG_TABLE_NAME; END $$;
CREATE TRIGGER sheets_immutable BEFORE UPDATE OR DELETE ON sheets FOR EACH ROW EXECUTE FUNCTION reject_mutation();
CREATE TRIGGER audit_immutable BEFORE UPDATE OR DELETE ON audit_log FOR EACH ROW EXECUTE FUNCTION reject_mutation();
-- Explicit RLS, with no policies: all non-owner access is denied. FORCE applies
-- to owners too (superusers and BYPASSRLS roles always bypass PostgreSQL RLS).
DO $$ DECLARE t text; BEGIN
 FOREACH t IN ARRAY ARRAY['user_roles','polling_units','sheets','readings','comparisons','reports','news','audit_log','launch_gate'] LOOP
  EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
  EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
  EXECUTE format('REVOKE ALL ON TABLE %I FROM PUBLIC', t);
 END LOOP;
END $$;
COMMIT;
