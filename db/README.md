# Database

The connected Neon database already has an application schema and records. Read [SCHEMA_AUDIT.md](SCHEMA_AUDIT.md) before making any database changes.

- `migrations/0001_core_schema.sql` is archived and intentionally non-executable because it conflicts with the live schema.
- Future migrations must be additive, match existing text IDs and lowercase enum labels, and be tested on a Neon child branch first.
- Do not create a second parallel schema or seed fake production data.
- Keep `DATABASE_URL` server-side only; never expose it through a `VITE_` variable.
