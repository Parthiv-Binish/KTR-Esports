# Identity & Database Setup

## Chosen stack

- Neon Managed Auth (Better Auth) for user identity and sessions.
- Neon PostgreSQL for KTR application data.
- Drizzle ORM for typed schema and migrations.
- Next.js server routes for all database reads and writes.

Managed Auth owns its internal `neon_auth` schema. KTR application tables live in the separate `public` schema. Do not create or modify Better Auth's internal tables manually.

## Environment

Copy `.env.example` to `.env.local` and fill values from the selected Neon branch:

- `DATABASE_URL`: pooled connection string for application queries.
- `DATABASE_URL_UNPOOLED`: direct connection for migrations.
- `NEON_AUTH_BASE_URL`: Managed Auth URL for the same branch.
- `NEON_AUTH_COOKIE_SECRET`: generate a unique secret with `openssl rand -base64 32`.

Never commit real credentials.

## Provisioning is intentionally separate

This repository contains the application integration and migration source. It does not provision or alter a Neon project automatically. A project owner must select the intended Neon project/branch, enable Managed Auth, and supply its branch environment values before sign-up/sign-in can be exercised.

On that selected branch, this repository's `neon.ts` declares `auth: true`. Review the target project and branch, then apply it with `neon deploy`. Register the app's production and preview origins as trusted Auth domains. Do not run the deploy command against an unintended project.

## Database migrations

- Migrations are versioned in `drizzle/`.
- Run migrations using `DATABASE_URL_UNPOOLED` (direct, not pooled), loaded from `.env.local` by the Drizzle config.
- Normal application traffic uses pooled `DATABASE_URL`.
- Test migrations on a Neon development branch before applying them to production.
- KTR user profile and role records reference the Managed Auth user by opaque text ID. They deliberately do not couple to undocumented internal Auth table constraints.

## First-time super-admin setup

After the first owner account has signed up and its exact Managed Auth user ID has been confirmed from the selected branch, an owner may promote that one account using a direct, audited administrative SQL session:

```sql
INSERT INTO public.user_roles (user_id, role)
VALUES ('<verified-auth-user-id>', 'super_admin')
ON CONFLICT (user_id)
DO UPDATE SET role = 'super_admin', updated_at = now();
```

Replace the placeholder only after independently verifying the ID. Never expose this operation through a public API or client UI. Record who performed the bootstrap and when in the deployment/change record.

## Roles and account safety

- New application users receive the `player` role.
- Registration never accepts a role, admin flag, or permission from the browser.
- Role changes are server-only and must be audited.
- Do not promote an account based on a submitted email address or client-side state.
- Initial super-admin promotion is a deliberate owner-operated database operation after confirming the correct Auth user ID.
- Admin routes must independently verify a valid session and the required database role. A hidden navigation link is not authorization.

## Player profile

The player profile stores display name, Free Fire IGN, Free Fire UID, avatar URL and bio. Free Fire UID is unique when present; IGN is indexed case-insensitively. A user may save a partial profile and complete it later.

## Verification checklist

1. Sign up with email/password.
2. Sign out and sign back in.
3. Reload and confirm the session is restored.
4. Visit a protected route while signed out and confirm redirect to sign-in.
5. Confirm unauthenticated API calls return 401.
6. Save and reload the player's IGN and UID.
7. Confirm a newly registered account has only the player role.
8. Confirm role assignment cannot be submitted through public signup/profile endpoints.
