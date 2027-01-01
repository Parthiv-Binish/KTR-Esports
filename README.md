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

## Product rules

- Every booking requires admin approval.
- Super Chat verification is manual and based on live-stream context; no payment gateway or automatic verification is assumed.
- Admins control match status and publish results.
- Tournament scoring rules must be configurable and versioned.
- Production data must be database-backed; do not ship mock/hardcoded records.
- All privileged actions must be authorized server-side and audited.

## Planned technical foundation

- Next.js + TypeScript application.
- Neon PostgreSQL for persistent data.
- Secure server-side API / server actions.
- Authentication and role-based access control.
- Vercel deployment target.

See the specification before implementing or changing product behavior. Unconfirmed implementation choices should be documented as decisions needed rather than silently assumed.
