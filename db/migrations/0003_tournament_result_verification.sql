-- Tournament result verification and publication are separate controls.
ALTER TABLE tournament_matches
  ADD COLUMN IF NOT EXISTS results_verified boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS results_verified_by text,
  ADD COLUMN IF NOT EXISTS results_verified_at timestamptz;

INSERT INTO schema_migrations(version) VALUES ('0003_tournament_result_verification')
ON CONFLICT (version) DO NOTHING;
