# KTR Esports

KTR Esports is the Kanthari Gaming platform for Free Fire competitive tournaments, custom-match bookings, player and team profiles, match operations and leaderboards.

## Application status

The first application foundation is being built on the `feature/professional-app-shell` branch.

- Responsive dark graphite interface with cyan competitive accents.
- Persistent desktop navigation and a mobile navigation drawer.
- Separate entry points for tournaments, match center, leaderboards, custom bookings, players/teams and admin operations.
- Honest empty-state workspaces: no mock tournament, player, booking or leaderboard data is presented as real.
- Database, authentication and operational workflows are subsequent implementation stages.

## Local development

Requirements: Node.js 20.9+.

```bash
npm install
npm run dev
```

Quality checks:

```bash
npm run lint
npm run typecheck
npm run build
```

## Product documentation

- [Product specification](docs/PRODUCT_SPEC.md)
- [Implementation roadmap](docs/IMPLEMENTATION_PLAN.md)

## Product rules

- Competitive tournaments and custom bookings are separate workflows.
- Free and Super Chat bookings both require manual admin approval.
- Super Chat does not guarantee approval or a match outcome.
- Tournament scoring is configurable and versioned.
- Production data must be database-backed.
- Privileged actions must be authorized server-side and audited.
