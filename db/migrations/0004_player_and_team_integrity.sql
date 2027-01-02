-- Prevent duplicate player identities and duplicate outstanding team invitations.
CREATE UNIQUE INDEX IF NOT EXISTS player_profiles_free_fire_uid_unique_idx
  ON player_profiles(free_fire_uid)
  WHERE free_fire_uid IS NOT NULL AND free_fire_uid <> '';

CREATE UNIQUE INDEX IF NOT EXISTS team_invitations_pending_unique_idx
  ON team_invitations(team_id,invitee_user_id)
  WHERE status='pending';

INSERT INTO schema_migrations(version) VALUES ('0004_player_and_team_integrity')
ON CONFLICT (version) DO NOTHING;
