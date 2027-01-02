# Backend architecture decision

**Status:** Implemented foundation; release hardening in progress  
**Last audited:** 2027-01-02

## Architecture

- React + TypeScript + Vite frontend, deployed as static assets on Vercel.
- Vercel serverless HTTP functions under `api/`.
- Neon PostgreSQL is the system of record.
- Neon Managed Better Auth handles account identity and sessions.
- Browser requests obtain a short-lived Neon Auth JWT and send it as a bearer token to Vercel Functions.
- Server functions verify EdDSA signatures against `NEON_AUTH_JWKS_URL` and validate issuer and audience against the origin of `NEON_AUTH_BASE_URL`.
- Privileged roles are resolved server-side from `user_roles`; client-provided user IDs and role claims are never trusted.
- Room credentials are encrypted using AES-256-GCM before storage. The key is held only in Vercel encrypted environment variables.

## Boundaries

- `src/`: browser UI only. No database credentials, privileged SQL or authorization decisions.
- `api/`: serverless endpoints. Validate inputs, authenticate, authorize, perform database work and return typed responses.
- `src/server/`: server-only auth and encryption helpers imported by API routes.
- `db/migrations/`: additive SQL migrations against the audited live schema.
- `db/SCHEMA_AUDIT.md`: live schema baseline and preservation notes.

## Workflow invariants

1. Booking review state is separate from match operational state.
2. Match outcome is separate from result verification and publication.
3. A completed match does not imply an outcome.
4. Result corrections create revision snapshots and audit events.
5. Free and Super Chat bookings both require manual admin review; Super Chat is not automatic approval.
6. Tournament registration capacity is reserved atomically; duplicate entries are blocked by database indexes.
7. Tournament scoring is derived from match-level stats and a versioned scoring-rule record.
8. Room credentials remain private until an authorized admin explicitly publishes them.
9. Player endpoints scope data to the verified session subject.
10. Privileged state changes write admin audit events.
11. Production UI reads database records; it does not fabricate player, match or tournament fixtures.

## Environment

Server-only:
- `DATABASE_URL`
- `NEON_AUTH_BASE_URL`
- `NEON_AUTH_JWKS_URL`
- `ROOM_CREDENTIALS_ENCRYPTION_KEY`

Public browser configuration:
- `VITE_NEON_AUTH_URL` (auth service URL only; not a secret)

Never expose server secrets through a `VITE_` variable or commit a real `.env` file.

## Live database status

The Neon project and Vercel environment are connected. The live schema was audited before changes. The incompatible proposed bootstrap migration is archived. Additive migrations 0002, 0003 and 0004 were tested on a child branch and applied to the live branch; versions are recorded in `schema_migrations`.

## Current release gaps

- Browser-level end-to-end tests have not yet exercised the complete signup, player, admin and tournament workflows against the deployed site.
- CS match/series scoring, team standings, roster lock/check-in, waitlists, disputes, announcements and notifications need further implementation.
- Admin role identity must be validated by signing in with the intended Super Admin account.
- Vercel production deployment is not yet confirmed ready; current build/install failures are being resolved and smoke tests remain pending.
