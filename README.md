# KTR Esports

KTR Esports is the Kanthari Gaming platform for Free Fire competitive tournaments, custom-match bookings, player and team profiles, match operations and leaderboards.

## Application status

The application is being developed on `feature/professional-app-shell`.

### Delivered foundation
- Responsive graphite/cyan application shell and mobile navigation.
- Separate workspaces for tournaments, match operations, leaderboards, custom bookings, players/teams and administration.
- Next.js App Router with TypeScript.
- GitHub Actions lint, type-check and production-build workflow.

### Identity & player data (integration scaffold)
- Neon Managed Auth integration for email/password sign-up, sign-in, sign-out and protected routes.
- Drizzle schema and versioned SQL migration for player profiles, role assignments and admin audit records.
- Player profile editor for display name, Free Fire IGN, UID and bio.
- New accounts are assigned the player role server-side.
- Role checks and audit-write utilities are server-only.
- Real authentication and database operations require a Neon project, Managed Auth enabled on the chosen branch, and valid environment variables.

### Not yet complete
- Tournament management, registration, teams, scoring and leaderboards.
- Custom booking submission and approval workflows.
- Admin control center and initial super-admin provisioning.
- End-to-end auth/database verification against an actual Neon branch.

## Local development

Requirements: Node.js 20.9+ (Node 22 recommended).

```bash
npm install
cp .env.example .env.local
npm run dev
```

Configure `.env.local` using the same Neon branch:
- `DATABASE_URL`: pooled connection for application traffic.
- `DATABASE_URL_UNPOOLED`: direct connection for migrations.
- `NEON_AUTH_BASE_URL`: Managed Auth URL.
- `NEON_AUTH_COOKIE_SECRET`: unique secret generated with `openssl rand -base64 32`.

Apply schema migrations only after selecting the intended development branch:

```bash
npm run db:migrate
```

Quality checks:

```bash
npm run lint
npm run typecheck
npm run build
```

See [Identity & Database Setup](docs/IDENTITY_AND_DATABASE.md) before enabling authentication or applying migrations.

## Product documentation
- [Product specification](docs/PRODUCT_SPEC.md)
- [Implementation roadmap](docs/IMPLEMENTATION_PLAN.md)
- [Identity and database setup](docs/IDENTITY_AND_DATABASE.md)

## Product rules
- Competitive tournaments and custom bookings are separate workflows.
- Free and Super Chat bookings both require manual admin approval.
- Super Chat does not guarantee approval or a match outcome.
- Tournament scoring is configurable and versioned.
- Production data must be database-backed.
- Privileged actions must be authorized server-side and audited.
