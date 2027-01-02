# Backend architecture decision

**Status:** Adopted for implementation  
**Date:** 2027-01-02

## Decision

Keep the existing React + TypeScript + Vite public frontend and add server-side Vercel Functions for API routes. Use Neon PostgreSQL as the system of record and the Neon serverless driver from server-side code only.

This avoids putting database credentials in browser bundles and avoids an unnecessary frontend rewrite. Public pages, player pages and admin operations will use the same API boundary but separate route layouts and server authorization policies.

## Boundaries

- `src/`: browser UI only. No database credentials, privileged SQL or authorization decisions.
- `api/`: serverless HTTP endpoints. Validate inputs, authenticate the session, authorize the action, execute a transaction, then return a typed response.
- `db/migrations/`: ordered SQL migrations. Schema changes are reviewed and versioned.
- `db/`: migration metadata and database test support.
- Neon: persistent data. Use pooled `DATABASE_URL` in server runtime.
- Auth: provider integration will be implemented as a dedicated phase. The schema stores an opaque `auth_subject`; it does not store passwords or invent a home-grown password system.

## Data and workflow invariants

1. Booking review state is separate from match operational state.
2. Match outcome and result verification/publication state are separate.
3. A completed match has no implied outcome.
4. A result correction creates a revision and an audit event; it does not silently erase history.
5. Super Chat requests remain manually reviewed. The platform does not infer payment or approval.
6. Tournament scoring is derived from match-level records and a versioned scoring-rule record.
7. Room credentials are server-only until an authorized admin publishes them; API responses must enforce owner/admin access.
8. All privileged state transitions are performed in transactions and write audit events.
9. No seeded player, match, tournament or leaderboard fixtures are allowed in production.

## Deployment and secrets

Required server environment:
- `DATABASE_URL`: pooled Neon connection string.

Later auth integration will add only the provider's documented server secrets. Never use a `VITE_` prefix for secrets. Do not commit `.env` files.

## Implementation order

1. Core schema migration and migration verification.
2. Server API foundation and database health check.
3. Authentication/session integration and role guards.
4. Tournament and registration vertical slice.
5. Tournament match scoring, verification, correction and publication.
6. Custom booking review and scheduling vertical slice.
7. Protected room credential publication.
8. Player/admin pages, notifications and audit UI.
9. Automated integration and end-to-end tests.
10. Production environment validation; deploy only after release gates pass.

## Current limitations

The migration file is committed but has not been applied to a Neon database in this environment. No Neon project or database credential has been supplied/connected here. API/auth features must not be marked complete until connected infrastructure and end-to-end tests verify them.
