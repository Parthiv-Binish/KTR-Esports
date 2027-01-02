# Database migrations

Migrations are ordered SQL files in this directory. The initial schema is:

- `0001_core_schema.sql` — identity mapping, roles, player profiles, booking formats and lifecycle, tournament registration, teams, match operations, stats, versioned scoring rules, result verification/publication, result revisions, audit events, announcements and notifications.

## Applying

1. Create or select the intended Neon project and branch.
2. Use the pooled connection string as the server-side `DATABASE_URL`.
3. Review the SQL against the target branch before applying.
4. Apply the migration once using a trusted PostgreSQL SQL client or migration runner.
5. Verify the tables, enum types, indexes and seeded booking formats.
6. Set `DATABASE_URL` only in the server environment (never a `VITE_` variable).
7. Verify `GET /api/health` reports a successful database connection.

Do not apply migrations to production without a backup/branch and a reviewed rollout plan. Do not seed fake players, bookings, matches, tournaments or results. The only seed data in the first migration is the configurable list of booking formats.

## Current status

The schema file is committed but has not been executed against a Neon database in this environment. No claim of database connectivity or migration success should be made until the target branch is connected and verified.
