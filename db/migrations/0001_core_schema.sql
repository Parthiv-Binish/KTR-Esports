-- KTR Esports core schema
-- PostgreSQL / Neon. Apply once through the migration runner.
-- Authentication provider IDs are stored as opaque text; never store passwords here.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE app_role AS ENUM ('PLAYER','MODERATOR','ADMIN','SUPER_ADMIN');
CREATE TYPE booking_kind AS ENUM ('FREE','SUPER_CHAT');
CREATE TYPE booking_review_state AS ENUM ('PENDING_REVIEW','APPROVED','REJECTED','WITHDRAWN');
CREATE TYPE match_state AS ENUM ('NOT_SCHEDULED','UPCOMING','IN_PROGRESS','COMPLETED','CANCELLED');
CREATE TYPE result_outcome AS ENUM ('BOOYAH','DEFEAT','DRAW','NO_RESULT');
CREATE TYPE result_state AS ENUM ('DRAFT','PENDING_VERIFICATION','VERIFIED','PUBLISHED','VOID');
CREATE TYPE tournament_state AS ENUM ('DRAFT','REGISTRATION_OPEN','REGISTRATION_CLOSED','LIVE','COMPLETED','ARCHIVED');
CREATE TYPE registration_state AS ENUM ('PENDING','APPROVED','WAITLISTED','REJECTED','WITHDRAWN');
CREATE TYPE participation_type AS ENUM ('SOLO','TEAM');
CREATE TYPE game_mode AS ENUM ('BATTLE_ROYALE','CLASH_SQUAD','OTHER');

CREATE TABLE app_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_subject text NOT NULL UNIQUE,
  email text UNIQUE,
  display_name text NOT NULL,
  account_state text NOT NULL DEFAULT 'ACTIVE' CHECK (account_state IN ('ACTIVE','SUSPENDED','DELETED')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE user_roles (
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  granted_by uuid REFERENCES app_users(id),
  granted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, role)
);
CREATE TABLE player_profiles (
  user_id uuid PRIMARY KEY REFERENCES app_users(id) ON DELETE CASCADE,
  ign text NOT NULL,
  free_fire_uid text NOT NULL UNIQUE,
  avatar_url text,
  bio text,
  is_public boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE booking_formats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  label text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0
);
CREATE TABLE custom_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code text NOT NULL UNIQUE DEFAULT ('KTR-' || upper(substr(encode(gen_random_bytes(6),'hex'),1,8))),
  player_id uuid NOT NULL REFERENCES app_users(id),
  format_id uuid NOT NULL REFERENCES booking_formats(id),
  kind booking_kind NOT NULL,
  review_state booking_review_state NOT NULL DEFAULT 'PENDING_REVIEW',
  match_state match_state NOT NULL DEFAULT 'NOT_SCHEDULED',
  player_note text,
  live_reference text,
  preferred_window_start timestamptz,
  preferred_window_end timestamptz,
  scheduled_at timestamptz,
  player_visible_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (preferred_window_end IS NULL OR preferred_window_start IS NULL OR preferred_window_end > preferred_window_start),
  CHECK ((match_state = 'NOT_SCHEDULED' AND scheduled_at IS NULL) OR match_state <> 'NOT_SCHEDULED')
);
CREATE INDEX custom_bookings_queue_idx ON custom_bookings(review_state, created_at DESC);
CREATE INDEX custom_bookings_schedule_idx ON custom_bookings(match_state, scheduled_at);
CREATE INDEX custom_bookings_player_idx ON custom_bookings(player_id, created_at DESC);
CREATE TABLE booking_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES custom_bookings(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL REFERENCES app_users(id),
  decision booking_review_state NOT NULL CHECK (decision IN ('APPROVED','REJECTED','WITHDRAWN')),
  internal_note text,
  player_note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX booking_reviews_history_idx ON booking_reviews(booking_id, created_at DESC);
CREATE TABLE booking_room_credentials (
  booking_id uuid PRIMARY KEY REFERENCES custom_bookings(id) ON DELETE CASCADE,
  room_id_ciphertext text,
  password_ciphertext text,
  instructions text,
  is_published boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  updated_by uuid NOT NULL REFERENCES app_users(id),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (NOT is_published OR published_at IS NOT NULL)
);

CREATE TABLE teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  tag text,
  description text,
  logo_url text,
  captain_id uuid NOT NULL REFERENCES app_users(id),
  is_public boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE team_members (
  team_id uuid NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  member_role text NOT NULL DEFAULT 'PLAYER' CHECK (member_role IN ('CAPTAIN','PLAYER','SUBSTITUTE')),
  joined_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (team_id,user_id)
);
CREATE TABLE tournaments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text,
  banner_url text,
  game_mode game_mode NOT NULL DEFAULT 'BATTLE_ROYALE',
  participation participation_type NOT NULL DEFAULT 'SOLO',
  team_size smallint,
  state tournament_state NOT NULL DEFAULT 'DRAFT',
  rules text,
  capacity integer CHECK (capacity IS NULL OR capacity > 0),
  registration_opens_at timestamptz,
  registration_closes_at timestamptz,
  starts_at timestamptz,
  ends_at timestamptz,
  created_by uuid NOT NULL REFERENCES app_users(id),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (registration_closes_at IS NULL OR registration_opens_at IS NULL OR registration_closes_at > registration_opens_at),
  CHECK (participation <> 'TEAM' OR (team_size IS NOT NULL AND team_size > 0))
);
CREATE INDEX tournaments_public_idx ON tournaments(state, starts_at);
CREATE TABLE tournament_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  participation participation_type NOT NULL,
  player_id uuid REFERENCES app_users(id),
  team_id uuid REFERENCES teams(id),
  state registration_state NOT NULL DEFAULT 'PENDING',
  reviewed_by uuid REFERENCES app_users(id),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((participation='SOLO' AND player_id IS NOT NULL AND team_id IS NULL) OR (participation='TEAM' AND team_id IS NOT NULL AND player_id IS NULL))
);
CREATE UNIQUE INDEX tournament_solo_once_idx ON tournament_registrations(tournament_id,player_id) WHERE player_id IS NOT NULL;
CREATE UNIQUE INDEX tournament_team_once_idx ON tournament_registrations(tournament_id,team_id) WHERE team_id IS NOT NULL;
CREATE INDEX tournament_registrations_state_idx ON tournament_registrations(tournament_id,state);
CREATE TABLE tournament_rounds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  name text NOT NULL,
  round_number integer NOT NULL CHECK (round_number > 0),
  sort_order integer NOT NULL DEFAULT 0,
  UNIQUE (tournament_id,round_number)
);
CREATE TABLE tournament_matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  round_id uuid REFERENCES tournament_rounds(id) ON DELETE SET NULL,
  match_code text NOT NULL,
  game_mode game_mode NOT NULL,
  state match_state NOT NULL DEFAULT 'NOT_SCHEDULED',
  scheduled_at timestamptz,
  map_name text,
  room_id_ciphertext text,
  room_password_ciphertext text,
  credentials_published_at timestamptz,
  created_by uuid NOT NULL REFERENCES app_users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(tournament_id,match_code)
);
CREATE INDEX tournament_matches_schedule_idx ON tournament_matches(tournament_id,state,scheduled_at);
CREATE TABLE match_player_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_match_id uuid NOT NULL REFERENCES tournament_matches(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES app_users(id),
  team_id uuid REFERENCES teams(id),
  kills integer NOT NULL DEFAULT 0 CHECK (kills >= 0),
  placement integer CHECK (placement IS NULL OR placement > 0),
  entered_by uuid NOT NULL REFERENCES app_users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(tournament_match_id,player_id)
);
CREATE TABLE scoring_rule_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  version integer NOT NULL CHECK (version > 0),
  rules jsonb NOT NULL,
  created_by uuid NOT NULL REFERENCES app_users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(tournament_id,version)
);
CREATE TABLE match_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid UNIQUE REFERENCES custom_bookings(id) ON DELETE CASCADE,
  tournament_match_id uuid UNIQUE REFERENCES tournament_matches(id) ON DELETE CASCADE,
  outcome result_outcome NOT NULL,
  winner_team_id uuid REFERENCES teams(id),
  notes text,
  state result_state NOT NULL DEFAULT 'DRAFT',
  version integer NOT NULL DEFAULT 1 CHECK (version > 0),
  entered_by uuid NOT NULL REFERENCES app_users(id),
  verified_by uuid REFERENCES app_users(id),
  verified_at timestamptz,
  published_by uuid REFERENCES app_users(id),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((booking_id IS NOT NULL)::integer + (tournament_match_id IS NOT NULL)::integer = 1),
  CHECK (state <> 'VERIFIED' OR (verified_by IS NOT NULL AND verified_at IS NOT NULL)),
  CHECK (state <> 'PUBLISHED' OR (published_by IS NOT NULL AND published_at IS NOT NULL))
);
CREATE TABLE result_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  result_id uuid NOT NULL REFERENCES match_results(id) ON DELETE CASCADE,
  version integer NOT NULL,
  before_value jsonb,
  after_value jsonb NOT NULL,
  correction_reason text,
  changed_by uuid NOT NULL REFERENCES app_users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(result_id,version)
);
CREATE TABLE admin_audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid NOT NULL REFERENCES app_users(id),
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  reason text,
  before_value jsonb,
  after_value jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX admin_audit_entity_idx ON admin_audit_events(entity_type,entity_id,created_at DESC);
CREATE INDEX admin_audit_actor_idx ON admin_audit_events(actor_id,created_at DESC);
CREATE TABLE announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  body text NOT NULL,
  is_published boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  created_by uuid NOT NULL REFERENCES app_users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL,
  href text,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX notifications_inbox_idx ON notifications(user_id,created_at DESC) WHERE read_at IS NULL;

-- Seed only configurable match formats; no player, match or tournament fixtures.
INSERT INTO booking_formats(code,label,sort_order) VALUES
 ('1V1','1v1',10),('1V2','1v2',20),('2V2','2v2',30),('2V3','2v3',40),
 ('3V3','3v3',50),('4V4','4v4',60),('5V5','5v5',70),('6V6','6v6',80)
ON CONFLICT (code) DO NOTHING;
