# KTR Esports

KTR Esports is Kanthari Gaming's Free Fire community and competition platform. It combines a public-facing esports website, competitive tournaments, player/team profiles, custom-room requests, match operations, leaderboards and admin tools.

## Current implementation

The active build is on the branch \`feature/identity-foundation-verified\`. It is not yet a production release.

### Public website and player experience
- Pink blush / rose / lilac visual identity with responsive desktop and mobile navigation.
- Dedicated destinations for tournaments, match centre, leaderboards, custom bookings, teams, players, announcements and notifications.
- Neon Managed Auth email/password integration scaffold and player profile editor.
- Player directory, team creation, squad roster and invitation workflow.
- Persistent in-app notifications.

### Competitive esports
- BR and CS tournament creation and publication.
- Solo and team registration with capacity controls and optional admin approval.
- Tournament rounds, fixtures, maps and schedules.
- Admin match-room publishing.
- Admin-entered player kills, placements and team results.
- CS team scores and winner recording.
- Per-tournament versioned kill and placement scoring.
- Verified player and team leaderboards, top-fragger and MVP summaries.
- Tournament registration review and result publication controls.

### Custom match bookings — separate workflow
- Free and YouTube Super Chat request types.
- Configurable initial formats: 1v1, 1v2, 2v2, 2v3, 3v3, 4v4, 5v5 and 6v6.
- Every request enters manual admin review; Super Chat is context for review, not an automatic approval or guaranteed priority.
- Admin review notes for live verification, player performance and eligibility.
- Admin-controlled scheduling and Upcoming / In Progress / Completed / Cancelled lifecycle.
- Protected room ID/password publication.
- BOOYAH, Defeat, Draw and No Result outcome entry.
- Player notifications and audit records.
- No opponent-side joining or public booking lobby.

### Admin and security foundations
- Server-side role enforcement for player, moderator, admin and super admin.
- Super-admin-only user role management.
- Audit events for privileged changes.
- Owner-only initial super-admin bootstrap documented in [ADMIN_BOOTSTRAP.md](docs/ADMIN_BOOTSTRAP.md).
- Zod request validation and same-origin checks on mutations.

## Database and deployment

- Dedicated KTR Neon project is connected through the KTR Vercel project.
- Neon Managed Auth is enabled.
- Application migrations 0000–0002 have been applied to the KTR Neon main branch and registered in Drizzle migration history.
- Vercel environment includes the pooled database URL, Neon Auth base URL and server-side cookie secret.
- Node.js 22 is configured.
- Vercel preview deployments are disabled during implementation; do not deploy until all release gates pass.

## Verification still required before production

- Run the latest GitHub Actions checks (lint, TypeScript and production build) and resolve any failures.
- Test sign-up, sign-in, sign-out and session restoration against the live Neon Auth endpoint.
- Sign up the owner account and perform the documented super-admin bootstrap.
- Exercise booking approval, scheduling, room privacy and result publication with real test accounts.
- Exercise tournament registration capacity, approval, scoring, team results and leaderboard calculations with test records.
- Add automated permission-boundary, concurrency and workflow integration tests.
- Review backup/restore, monitoring, rate limiting and final accessibility.

No mock tournament or booking records are seeded. The public site will show empty states until real records are created.

## Local development

Requirements: Node.js 22 recommended.

~~~bash
npm install
cp .env.example .env.local
npm run dev
~~~

Use the KTR Neon branch's pooled connection for \`DATABASE_URL\`, direct connection for \`DATABASE_URL_UNPOOLED\`, \`NEON_AUTH_BASE_URL\` and a unique \`NEON_AUTH_COOKIE_SECRET\`. Never commit or paste secrets.

Quality checks:

~~~bash
npm run lint
npm run typecheck
npm run build
~~~

## Documentation
- [Product specification](docs/PRODUCT_SPEC.md)
- [Implementation roadmap](docs/IMPLEMENTATION_PLAN.md)
- [Identity and database setup](docs/IDENTITY_AND_DATABASE.md)
- [Initial super-admin bootstrap](docs/ADMIN_BOOTSTRAP.md)
