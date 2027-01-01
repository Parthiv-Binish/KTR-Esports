# Identity & Database Setup

## Chosen stack

- Neon Managed Auth (Better Auth) for user identity and sessions.
- Neon PostgreSQL for KTR application data.
- Drizzle ORM for typed schema and migrations.
- Next.js server routes for all database reads and writes.

Managed Auth owns its internal neon_auth schema. KTR application tables live in the separate public schema. Do not create or modify Better Auth's internal tables manually.

## Connected KTR environment

The dedicated KTR Neon project is connected to the KTR Vercel project.

- Neon branch: main
- Database: neondb
- Managed Auth: enabled
- Email/password sign-up: enabled
- Email verification: not required in the current Auth configuration
- Trusted origins: https://ktr-esports.vercel.app and https://ktr-esports-parthivs-projects-0af44f70.vercel.app
- Vercel Node.js runtime: 22.x
- Vercel environment variables: DATABASE_URL, DATABASE_URL_UNPOOLED, NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET

Do not paste environment values or secrets into chat, tickets or source control.

## Environment

Copy .env.example to .env.local and fill values from the KTR Neon branch:

- DATABASE_URL: pooled connection string for application queries.
- DATABASE_URL_UNPOOLED: direct connection for migrations.
- NEON_AUTH_BASE_URL: Managed Auth URL for the same branch.
- NEON_AUTH_COOKIE_SECRET: generate a unique secret with openssl rand -base64 32.

Never commit real credentials.

## Database migrations

Migrations 0000–0002 have been applied to the KTR main branch and registered in drizzle.__drizzle_migrations.

The public schema currently contains 21 application tables. The booking_formats table has eight enabled default formats. No demo tournament, player or booking records have been seeded.

- Migration source lives in drizzle/.
- Run future migrations using DATABASE_URL_UNPOOLED (direct, not pooled), loaded from .env.local by Drizzle config.
- Normal application traffic uses pooled DATABASE_URL.
- Do not re-run migrations 0000–0002 manually; Drizzle migration history already records them.
- Test future schema changes on a separate Neon development branch before applying them to main.
- KTR user profile and role records reference the Managed Auth user by opaque text ID. They deliberately do not couple to undocumented internal Auth table constraints.

## First-time super-admin setup

After the owner account has signed up and its exact Managed Auth user ID has been confirmed, follow docs/ADMIN_BOOTSTRAP.md.

The bootstrap is a deliberate owner-operated SQL action. Never expose it through a public API or client UI. Do not promote an account based only on a submitted email address or client-side state.

## Roles and account safety

- New application users receive the player role.
- Registration never accepts a role, admin flag or permission from the browser.
- Role changes are server-only and audited.
- Admin routes independently verify a valid session and the required database role. A hidden navigation link is not authorization.
- Room IDs/passwords for tournament matches are visible only to approved registrants after publication; custom booking room details are visible only to the booking owner after publication and authorized admins.

## Player profile

The player profile stores display name, Free Fire IGN, Free Fire UID, avatar URL and bio. Free Fire UID is unique when present; IGN is indexed case-insensitively. A user may save a partial profile and complete it later.

## Remaining live verification

The application build and database setup are in place. These steps require a real owner account and a deployment of the latest branch:

1. Sign up with email/password.
2. Sign out and sign back in.
3. Reload and confirm the session is restored.
4. Visit a protected route while signed out and confirm redirect to sign-in.
5. Confirm unauthenticated API calls return 401.
6. Save and reload the player's IGN and UID.
7. Confirm a newly registered account has only the player role.
8. Complete the owner super-admin bootstrap.
9. Test a booking approval, schedule, room publication and result with separate player/admin accounts.
10. Test tournament registration, team roster eligibility, room privacy, scoring and leaderboards with test accounts.

The Vercel production deployment has intentionally not been updated while the implementation is being verified.
