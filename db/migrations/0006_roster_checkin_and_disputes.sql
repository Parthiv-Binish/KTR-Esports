-- Roster lock, player check-in and match dispute lifecycle.
ALTER TABLE tournaments
  ADD COLUMN IF NOT EXISTS roster_locked boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS checkin_required boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS checkin_opens_at timestamptz,
  ADD COLUMN IF NOT EXISTS checkin_closes_at timestamptz;

ALTER TABLE tournament_registrations
  ADD COLUMN IF NOT EXISTS checked_in_at timestamptz;

CREATE TABLE IF NOT EXISTS tournament_disputes (
  id text PRIMARY KEY,
  tournament_id text NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  tournament_match_id text REFERENCES tournament_matches(id) ON DELETE SET NULL,
  raised_by text NOT NULL,
  category text NOT NULL CHECK(category IN ('RESULT','PLAYER','NO_SHOW','OTHER')),
  description text NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK(status IN ('open','under_review','resolved','rejected')),
  resolution text,
  resolved_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);

CREATE INDEX IF NOT EXISTS tournament_disputes_queue_idx
  ON tournament_disputes(status,created_at DESC);

CREATE INDEX IF NOT EXISTS tournament_disputes_tournament_idx
  ON tournament_disputes(tournament_id,created_at DESC);

INSERT INTO schema_migrations(version) VALUES ('0006_roster_checkin_and_disputes')
ON CONFLICT (version) DO NOTHING;
