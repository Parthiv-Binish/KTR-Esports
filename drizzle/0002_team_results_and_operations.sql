ALTER TABLE match_team_results ADD COLUMN IF NOT EXISTS entered_by text;
ALTER TABLE match_team_results ADD COLUMN IF NOT EXISTS verified boolean NOT NULL DEFAULT false;
