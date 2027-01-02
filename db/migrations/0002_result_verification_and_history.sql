-- Additive production-safe improvements to the existing KTR schema.
-- Tested first on Neon branch ktr-release-test-20270102.

CREATE TABLE IF NOT EXISTS schema_migrations (
  version text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE match_results
  ADD COLUMN IF NOT EXISTS verified boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS verified_by text,
  ADD COLUMN IF NOT EXISTS verified_at timestamptz,
  ADD COLUMN IF NOT EXISTS version integer NOT NULL DEFAULT 1;

CREATE TABLE IF NOT EXISTS match_result_revisions (
  id text PRIMARY KEY,
  match_id text NOT NULL REFERENCES matches(id),
  version integer NOT NULL,
  before_data jsonb,
  after_data jsonb NOT NULL,
  correction_reason text,
  changed_by text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(match_id, version)
);

CREATE UNIQUE INDEX IF NOT EXISTS tournament_registrations_solo_unique_idx
  ON tournament_registrations(tournament_id, player_id)
  WHERE player_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS tournament_registrations_team_unique_idx
  ON tournament_registrations(tournament_id, team_id)
  WHERE team_id IS NOT NULL;

INSERT INTO schema_migrations(version) VALUES ('0002_result_verification_and_history')
ON CONFLICT (version) DO NOTHING;
