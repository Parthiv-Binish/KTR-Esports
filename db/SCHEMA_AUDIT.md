# Live Neon schema audit

**Audited:** 2027-01-02  
**Neon project:** `neon-byzantine-paddle`  
**Branch:** `main`  
**Database:** `neondb`

## Finding

The connected database was not empty. It already contained an application schema with live records. The proposed bootstrap migration `0001_core_schema.sql` did not match that schema and failed on an existing `app_role` enum. It has been archived as a non-executable notice; do not apply it.

The existing schema is the baseline for the application until a reviewed, additive migration replaces or extends it. No tables or existing records were dropped or overwritten during this audit.

## Existing public schema inventory

- Identity and access: `user_roles`, `player_profiles`, `app_role`.
- Custom-room operations: `booking_formats`, `custom_bookings`, `booking_reviews`, `booking_type`, `booking_review_status`.
- Match operations: `matches`, `match_results`, `match_room_credentials`, `match_status`, `match_outcome`.
- Tournaments: `tournaments`, `tournament_registrations`, `tournament_rounds`, `tournament_matches`, `tournament_mode`, `tournament_format`, `tournament_status`, `registration_status`.
- Teams: `teams`, `team_members`, `team_invitations`, `team_member_role`, `invitation_status`.
- Competitive scoring: `match_player_stats`, `match_team_results`, `scoring_rules`.
- Operations and communications: `admin_audit_logs`, `announcements`, `notifications`.

## Data preservation snapshot

The audit inspected aggregate counts only, not player-identifying row contents:

| Resource | Rows at audit |
|---|---:|
| User role assignments | 2 |
| Player profiles | 2 |
| Custom bookings | 1 |
| Tournaments | 1 |
| Tournament matches | 0 |
| Custom matches | 1 |
| Teams | 1 |
| Tournament registrations | 0 |
| Notifications | 6 |

These are existing database records, not generated frontend fixtures. Preserve them.

## Key field mapping

| Product concept | Existing schema |
|---|---|
| Player identity | Neon Auth user ID, mirrored as text in `user_roles.user_id` / `player_profiles.user_id` |
| Player profile | `player_profiles` (`display_name`, `free_fire_ign`, `free_fire_uid`) |
| Booking type | `custom_bookings.type` (`free`, `super_chat`) |
| Booking review | `custom_bookings.review_status` |
| Booking match progress | `custom_bookings.match_status` |
| Booking match record | `matches.booking_id` |
| Booking result | `match_results.match_id` |
| Tournament state | `tournaments.status` |
| Registration | `tournament_registrations.status` |
| Tournament scoring | `match_player_stats`, `match_team_results`, `scoring_rules` |
| Admin audit | `admin_audit_logs` |

The existing schema uses text IDs and lowercase enum values. Do not assume the UUID IDs or uppercase enum labels from the archived bootstrap proposal.

## Applied additive migrations

The following migrations were first applied to a Neon child branch, verified, then applied to the live default branch:

- `0002_result_verification_and_history`: result verification fields, version tracking, revision snapshots and unique tournament registration indexes.
- `0003_tournament_result_verification`: separate verification fields for tournament matches.
- `0004_player_and_team_integrity`: unique Free Fire UID and outstanding team-invitation indexes.
- `0005_clash_squad_series_teams`: explicit team identities for Clash Squad series results.
- `0006_roster_checkin_and_disputes`: roster lock, entrant check-in windows, and player dispute/no-show reporting.

The live `schema_migrations` table records both versions. Existing player, booking, team and tournament records were preserved.

## Required safeguards before any schema write

1. Create a Neon child branch from the live default branch.
2. Inspect the exact table definitions, constraints, indexes and foreign keys on that branch.
3. Write an additive migration that matches the current text-ID and lowercase-enum conventions.
4. Test the migration and rollback strategy on the child branch.
5. Apply to production only after verifying existing records and API compatibility.

## Known application gap

The Vite UI and API are being aligned to this schema. Room IDs and passwords are now encrypted with AES-256-GCM before they are stored in the existing text columns; only the booking owner or approved tournament entrants receive credentials after an admin publishes them. Authentication must derive the current user from a verified Neon Auth session/JWT; never trust a client-supplied user ID or role. Admin authorization must be checked against `user_roles` on the server. Public API responses must select only published fields and must never include room credentials or internal review notes.
