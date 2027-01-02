# KTR Esports

KTR Esports is the Kanthari Gaming esports platform for Free Fire custom-match bookings, admin-managed match operations, tournaments, player/team profiles, kill tracking and leaderboards.

## Product scope

- **Custom match bookings:** players request formats such as 1v1, 1v2, 2v2, 3v3, 4v4, 5v5 and 6v6.
- **Free and Super Chat bookings:** both require manual admin approval. Admins review the live-stream/Super Chat context, player kill count, performance, eligibility and availability. Super Chat does not guarantee approval.
- **Admin-managed matches:** admins schedule matches, publish room credentials, move matches through Upcoming → In Progress → Completed, and record BOOYAH, Defeat, Draw or No Result.
- **Esports tournaments:** separate tournament workflows for registration, teams, rounds, match schedules, kill entry, configurable scoring and leaderboards.
- **Player portal and admin control center:** simple mobile-first player experience; powerful role-protected admin operations.

A booking is not an opponent-matching lobby. The player who submits the booking does not need an opposing side to join.

## Documentation

- [Full product and functional specification](docs/PRODUCT_SPEC.md)
- [Competitive esports system](docs/PRODUCT_SPEC.md#16-dedicated-competitive-esports-system--first-class-product)
- [UX audit, page inventory and end-to-end workflow blueprint](docs/UX_WORKFLOW_AUDIT.md)
- [Implementation roadmap](docs/IMPLEMENTATION_PLAN.md)
- [Repository audit](docs/REPOSITORY_AUDIT.md)
- [Backend architecture decision](docs/ARCHITECTURE.md)
- [Live Neon schema audit](db/SCHEMA_AUDIT.md)

## Product rules

- Every booking requires admin approval.
- Super Chat verification is manual and based on live-stream context; no payment gateway or automatic verification is assumed.
- Admins control match status and publish results.
- Tournament scoring rules must be configurable and versioned.
- Production data must be database-backed; do not ship mock/hardcoded records.
- All privileged actions must be authorized server-side and audited.

## Current technical foundation

- React + TypeScript + Vite frontend scaffold.
- React Router for public routes.
- Plain CSS design tokens and responsive components (no Tailwind).
- Lucide icons.
- Vercel-compatible static frontend build.

## Implementation status

### Implemented and connected

- React + TypeScript + Vite esports frontend with public tournament, match, team and leaderboard pages.
- Neon Managed Auth sign-in and registration UI.
- Server-side Neon JWT verification and role resolution.
- Player profile API and profile editor.
- Custom-room booking creation, player booking history and admin review queue.
- Admin booking approval/rejection, scheduling, match state transitions and result draft/verification/publication.
- Encrypted custom-room credential storage and owner-only publication.
- Tournament creation, publication, registration approval, waitlists, roster lock and entrant check-in.
- Team creation, invitations, captain transfer, member removal, team registration and team standings.
- Clash Squad series scores and Battle Royale player/team scoring.
- Player notifications, public announcements, admin audit trail and Super Admin role management.
- Tournament rounds, fixtures, versioned scoring rules, player kill/placement entry, result verification and leaderboard publication.
- Tournament room credential publication for registered entrants.
- Player disputes and no-show reports, admin resolution, notifications and audit history.
- Live Neon schema audited; additive migrations 0002–0006 tested on a child branch and applied to the live database.
- CI runs security unit tests, TypeScript checks and the Vite production build.

### Remaining release checks

- End-to-end browser tests for real sign-up/sign-in, player registration, team invitations, booking review, room publication and tournament scoring.
- Confirm the correct Super Admin identity and validate all role assignments with the owner.
- Verify trusted origins for the production domain and auth callback behavior.
- Confirm the final production deployment and smoke-test /api/health, /api/public, player APIs and admin APIs.
- Final accessibility, mobile and security audit.

Vercel's daily deployment quota is currently exhausted. The project is configured for Vite, Yarn installation and public production access; deployment and smoke tests must be retried after the quota resets. No deployment should be considered production-ready until these release checks pass.
See the specification before implementing or changing product behavior. Unconfirmed implementation choices should be documented as decisions needed rather than silently assumed.
