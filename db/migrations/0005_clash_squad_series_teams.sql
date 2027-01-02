-- Add explicit CS series participants; scores alone are not meaningful without team identity.
ALTER TABLE tournament_matches
  ADD COLUMN IF NOT EXISTS team_one_id text REFERENCES teams(id),
  ADD COLUMN IF NOT EXISTS team_two_id text REFERENCES teams(id);

ALTER TABLE tournament_matches
  ADD CONSTRAINT tournament_matches_distinct_teams_check
  CHECK (team_one_id IS NULL OR team_two_id IS NULL OR team_one_id <> team_two_id);

INSERT INTO schema_migrations(version) VALUES ('0005_clash_squad_series_teams')
ON CONFLICT (version) DO NOTHING;
