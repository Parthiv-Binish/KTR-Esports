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

## Backend foundation in progress

- Existing Neon project and database are connected to the Vercel project.
- Neon Managed Auth client integration and sign-in / registration UI are being implemented.
- Server-side Neon health endpoint and public esports data endpoint are present.
- The existing database already contains a populated esports schema; the proposed bootstrap migration was incompatible and has been archived.
- Player/admin APIs, server-side role authorization, booking/tournament workflows and end-to-end tests are still in progress.

See [the live schema audit](db/SCHEMA_AUDIT.md) before database changes. Do not apply the archived `0001_core_schema.sql`.

See the specification before implementing or changing product behavior. Unconfirmed implementation choices should be documented as decisions needed rather than silently assumed.
