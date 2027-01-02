# KTR Esports — Implementation Roadmap

This roadmap follows [PRODUCT_SPEC.md](PRODUCT_SPEC.md) and [UX_WORKFLOW_AUDIT.md](UX_WORKFLOW_AUDIT.md). It is an execution checklist, not a claim that features already exist.

## Phase 0 — Audit current implementation
- [ ] Inventory routes, layouts, components, APIs/actions, database schema and auth.
- [ ] Map booking submission → review → schedule → match → result → player view.
- [ ] Map tournament creation → registration → roster → rounds → match → scoring → publication.
- [ ] Identify broken controls, fake data, conflicting status fields and missing permission checks.
- [ ] Record critical/high/medium/polish defects.
- [ ] No deployment during audit.

## Phase 1 — Architecture and design foundation
- [ ] Confirm framework, Neon connection, authentication and server data access.
- [ ] Separate public, player and admin route groups/layouts.
- [ ] Establish dark graphite esports design system with magenta/pink signature accent and restrained violet.
- [ ] Build responsive public website, player portal and admin operations shells.
- [ ] Add shared loading, empty, error, conflict and permission-denied states.

## Phase 2 — Identity and player foundation
- [ ] Authentication and account recovery.
- [ ] Player profile with IGN and Free Fire UID.
- [ ] Roles and server-side authorization.
- [ ] Ownership/privacy enforcement.
- [ ] Audit log foundation.

## Phase 3 — Tournament core (first-class esports path)
- [ ] Tournament CRUD and lifecycle.
- [ ] Public tournament hub and detail pages.
- [ ] Registration windows, capacity and duplicate protection.
- [ ] Solo/team registration, rosters and invitations where enabled.
- [ ] Admin registration review, waitlist, check-in and roster lock.
- [ ] Rounds, groups, lobbies, seeding and schedules.

## Phase 4 — Tournament results and scoring
- [ ] BR kills and placement entry.
- [ ] CS winner/loser, map and series score entry.
- [ ] Configurable, versioned scoring rules.
- [ ] Team and individual standings.
- [ ] Verification, correction history and publication.
- [ ] Public leaderboards and tournament history.

## Phase 5 — Custom bookings and match operations
- [ ] Free and Super Chat request flow.
- [ ] Manual admin review queue for both request types.
- [ ] Player context and optional live/Super Chat evidence review.
- [ ] Approve/reject with separate internal and player-visible notes.
- [ ] Scheduling and rescheduling.
- [ ] Protected room ID/password and explicit publication.
- [ ] Upcoming, In Progress, Completed and Cancelled operations.
- [ ] Separate BOOYAH, Defeat, Draw and No Result outcome.
- [ ] Verification/publication and player timeline.

## Phase 6 — Admin operations and community
- [ ] Player/team management.
- [ ] Announcements and notifications.
- [ ] Reports and operational filters.
- [ ] Audit log interface.
- [ ] Admin roles and permission management.

## Phase 7 — Hardening and release
- [ ] Unit, integration and end-to-end tests.
- [ ] Permission, ownership and room credential security tests.
- [ ] Concurrent registration and duplicate submission tests.
- [ ] Result correction and scoring recalculation tests.
- [ ] Responsive and accessibility review.
- [ ] Error monitoring, backup and restore documentation.
- [ ] Production environment validation.
- [ ] Deploy only after all release gates pass.

## Release gates

A phase is not complete merely because its UI exists. It must include:
- Persistent database behavior and migrations where needed.
- Server-side validation and authorization.
- Correct workflow/state transitions.
- Loading, empty, error, success and conflict handling.
- Audit events for privileged changes.
- Automated tests for critical business rules.
- No mock/hardcoded production data.
- Responsive and accessible interactions.

## Execution policy

- Build complete vertical slices rather than disconnected mock pages.
- Keep public website, player portal and admin operations distinct.
- Treat tournaments as a primary product pillar.
- Do not invent automatic Super Chat verification, booking approval or match results.
- Do not deploy partial work as complete.
- Update this checklist only after verifying implementation and tests.

## Verified progress snapshot — 2027-01-02

Implemented in the repository and connected to the live Neon schema:
- React/Vite public site, responsive esports visual system and route structure.
- Neon Managed Auth sign-up/sign-in UI and server JWT verification.
- Player profile, team creation/invitations, captain transfer/member removal, team roster lock enforcement and player portal.
- Custom booking request, player tracking, manual admin review, scheduling, match lifecycle and result draft/verification/publication.
- AES-GCM encrypted room credentials and explicit owner/entrant publication.
- Tournament create/publish, solo/team registration, atomic capacity checks, waitlists, admin registration review, roster lock, check-in windows, rounds and fixtures.
- Versioned kill/placement scoring, player/team stat entry, Clash Squad series scores, result verification and publication.
- Player disputes/no-show reports, admin resolution, announcements, notifications, audit history and Super Admin role management.
- Additive database migrations 0002–0006 tested on a Neon child branch and applied to the live database.
- Unit tests for room credential encryption; CI typecheck/build and unit-test workflow.

Still required before calling the product complete:
- End-to-end tests using real player and Super Admin sessions.
- CS match/series score entry and team-level standings.
- Roster lock/check-in, waitlist and dispute/no-show handling.
- Announcements, notifications and audit-log browsing UI.
- Full reschedule, cancellation and room credential revocation flows.
- Accessibility and device/browser QA.
- Vercel deployment build and production smoke tests.
- Final confirmation that the existing Super Admin role maps to the intended account.

This snapshot deliberately distinguishes code and database implementation from features that still need end-to-end verification.
