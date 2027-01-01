# KTR Esports — Implementation Roadmap

This document tracks the actual implementation on the feature branch. A UI-only placeholder is not counted as a completed workflow.

## Phase 0 — Repository and public website
- [x] Next.js + TypeScript application and GitHub CI.
- [x] Responsive public esports homepage and mobile navigation.
- [x] Pink blush / rose / lilac visual identity.
- [x] Public destinations for tournaments, match centre, leaderboards, bookings, teams, players, announcements and notifications.

## Phase 1 — Database and identity
- [x] Neon Managed Auth application integration.
- [x] Drizzle schema and migrations 0000–0002.
- [x] Dedicated KTR Neon main branch initialized; migrations applied and tracked.
- [x] Player profile API and editor.
- [x] Player role default and server-side role hierarchy.
- [x] Vercel database/auth environment configured; Node 22 selected.
- [ ] Live sign-up/sign-in/session test.
- [ ] Owner completes initial super-admin bootstrap from docs/ADMIN_BOOTSTRAP.md.

## Phase 2 — Player and team portal
- [x] Public player directory.
- [x] Team creation and captain roster.
- [x] Team invitations and accept/decline flow.
- [x] Player notifications and announcements.
- [ ] Player dashboard with consolidated match/tournament activity.
- [ ] Player match-history detail page.

## Phase 3 — Custom booking and approval
- [x] Configurable booking format seed (1v1 through 6v6 variants).
- [x] Free and Super Chat booking submission.
- [x] Mandatory manual admin approval for both request types.
- [x] Admin view of IGN, UID, request context and internal verification notes.
- [x] Admin approve/reject with review history and audit.
- [x] Schedule approved bookings.
- [x] Upcoming / In Progress / Completed / Cancelled operational states.
- [x] Protected room credentials and explicit player publication.
- [x] BOOYAH / Defeat / Draw / No Result result entry.
- [x] Player-facing booking notifications.
- [ ] Automated end-to-end lifecycle and credential privacy tests.

## Phase 4 — Tournament administration and registration
- [x] BR and CS tournament creation.
- [x] Solo/team format configuration.
- [x] Draft, published, registration-closed, in-progress, completed and archived states.
- [x] Capacity-limited player/team registration.
- [x] Optional admin registration approval and rejection.
- [x] Team roster snapshots on tournament registration.
- [x] Round creation and fixture scheduling.
- [ ] Advanced group seeding, bracket/qualifier progression and roster lock/check-in.

## Phase 5 — Match operations, scoring and esports standings
- [x] Tournament fixture status control and room credential publication.
- [x] Admin-entered player kills and placements.
- [x] Admin-entered team kills and placements.
- [x] CS match winner and team-score recording.
- [x] Per-tournament versioned kill/placement scoring rules.
- [x] Verified and published player/team leaderboards.
- [x] MVP and top-fragger summaries.
- [ ] Bulk import, score correction history and recalculation preview.
- [ ] Automated scoring correctness tests and tournament-history detail pages.

## Phase 6 — Admin operations
- [x] Booking review queue and operational summary.
- [x] Tournament registration management.
- [x] Super-admin user role management.
- [x] Admin audit history.
- [x] Announcement publishing.
- [ ] Advanced filters, exports, moderation/suspension and operational reports.

## Phase 7 — Production hardening
- [x] Server-side authorization on privileged APIs.
- [x] Request validation and same-origin mutation checks.
- [x] Database migrations tracked in Drizzle.
- [x] Vercel preview deployments disabled during build.
- [ ] Live auth flow test and owner role bootstrap.
- [ ] Permission-boundary tests.
- [ ] Concurrent registration/booking tests.
- [ ] Backup/restore, rate limiting, monitoring and error reporting.
- [ ] Responsive/accessibility review and final production deployment.

## Release rule

Do not deploy the branch to Vercel while implementation or CI is in progress. A release requires:
1. GitHub lint, TypeScript and production build all green.
2. Database migration history and live Neon schema verified.
3. Owner super-admin account bootstrapped.
4. Sign-in and critical booking/tournament workflows exercised with test accounts.
5. No known authorization or room-credential privacy failures.

The product specification remains the source of truth for deeper tournament structures and future enhancements.
