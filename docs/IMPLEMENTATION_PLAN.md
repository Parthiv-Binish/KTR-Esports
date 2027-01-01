# KTR Esports — Implementation Roadmap

This roadmap follows the product specification in [PRODUCT_SPEC.md](PRODUCT_SPEC.md). It is an implementation sequence, not a claim that these features already exist.

## Phase 0 — Repository foundation
- [x] Inspect repository state and establish the Next.js + TypeScript application framework.
- [x] Add lint and type-check commands.
- [ ] Add formatting and automated test commands.
- [x] Add environment variable example with names/placeholders only.
- [x] Add GitHub Actions CI checks for lint, type checking and production build.
- [x] Establish design tokens and responsive layout foundation, including desktop and mobile navigation.

### Step 0 delivery — professional application shell
- [x] Dark graphite / cyan visual foundation and responsive app shell.
- [x] Dashboard with distinct entry points for tournaments, match center, leaderboards, custom bookings, players/teams and admin.
- [x] Dedicated route placeholders with explicit no-mock-data messaging.
- [x] Branded not-found page.
- [ ] Run CI and resolve any lint, type or production-build failures before merging.
- [ ] Add formatting and automated test tooling before closing Phase 0.

The application shell is the first vertical slice, not a completed production platform. All module pages remain intentionally unconnected until their database-backed workflows are implemented.

## Phase 1 — Database and identity
- [ ] Provision/connect the approved Neon project.
- [ ] Create versioned SQL migrations.
- [ ] Implement authentication.
- [ ] Implement player, admin and super-admin roles.
- [ ] Enforce authorization in server-side operations.
- [ ] Add audit-log foundation.

## Phase 2 — Player portal
- [ ] Player dashboard.
- [ ] Player profile with IGN and Free Fire UID.
- [ ] Booking history and tournament activity.
- [ ] Loading, empty, validation and error states.

## Phase 3 — Custom booking and approval
- [ ] Configurable match formats.
- [ ] Free and Super Chat booking types.
- [ ] Booking submission and unique reference.
- [ ] Admin pending-review queue.
- [ ] Manual Super Chat/live-context review.
- [ ] Admin review of available player kill history/performance.
- [ ] Approve/reject actions with internal notes and audit events.
- [ ] Player-facing decision notification.
- [ ] Explicitly do not implement opponent-side joining or automatic approval.

## Phase 4 — Match operations
- [ ] Admin scheduling and rescheduling.
- [ ] Upcoming, In Progress, Completed and Cancelled states.
- [ ] Protected room ID/password management.
- [ ] Result entry: BOOYAH, Defeat, Draw, No Result.
- [ ] Player match history.
- [ ] Audited corrections and cancellation reasons.

## Phase 5 — Tournament foundation
- [ ] Tournament CRUD and publication lifecycle.
- [ ] Registration windows, rules and capacity.
- [ ] Solo/team registration configuration.
- [ ] Teams, captains, rosters and invitations where enabled.
- [ ] Registration review and slot integrity.

## Phase 6 — Tournament match and scoring
- [ ] Rounds/groups and match scheduling.
- [ ] Admin kill and placement entry.
- [ ] Configurable, versioned scoring rules.
- [ ] Individual and team standings.
- [ ] Kill, MVP and per-round leaderboards.
- [ ] Score recalculation and correction audit.
- [ ] Admin publish/unpublish controls.

## Phase 7 — Operations and release readiness
- [ ] Persistent notifications.
- [ ] Admin reports and filters.
- [ ] Permission-boundary tests.
- [ ] Concurrent booking/registration tests.
- [ ] Room credential privacy tests.
- [ ] Responsive and accessibility review.
- [ ] Backup/restore and deployment documentation.
- [ ] Production monitoring and error reporting.

## Release gates

A phase is not complete merely because its UI exists. It must include:
- Persistent database behavior.
- Server-side validation and authorization.
- Loading, empty and error handling.
- Tests for its critical business rules.
- Audit events for privileged changes.
- No mock data in production paths.
