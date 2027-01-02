# Database

The connected Neon database already has an application schema and records. Read [SCHEMA_AUDIT.md](SCHEMA_AUDIT.md) before making database changes.

## Migration status

- `0001_core_schema.sql` is archived and intentionally non-executable because it conflicts with the live schema.
- `0002_result_verification_and_history.sql` was tested on a Neon child branch and applied to the live branch.
- `0003_tournament_result_verification.sql` was tested on a Neon child branch and applied to the live branch.
- `0004_player_and_team_integrity.sql` was tested on a Neon child branch and applied to the live branch.
- `0005_clash_squad_series_teams.sql` was tested on a Neon child branch and applied to the live branch.
- `0006_roster_checkin_and_disputes.sql` was tested on a Neon child branch and applied to the live branch.
- All five additive migrations are recorded in `schema_migrations`.

Future migrations must be additive, match existing text IDs and lowercase enum labels, and be tested on a Neon child branch first. Do not create a second parallel schema or seed fake production data.

Keep `DATABASE_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`, and `ROOM_CREDENTIALS_ENCRYPTION_KEY` server-side only; never expose them through a `VITE_` variable. `VITE_NEON_AUTH_URL` is the public Auth endpoint and is safe for the browser.
