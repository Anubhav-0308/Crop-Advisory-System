# AA Farmer — PostgreSQL 18 Database Setup

This folder contains the standalone PostgreSQL 18 schema migrated from [supabase_schema.sql](../backend/supabase_schema.sql).

## Key Conversion Notes (Supabase → PostgreSQL 18)

1. **`auth.users` & `auth.uid()`**: Replaced with `public.users` storing bcrypt password hashes (`password_hash`), roles (`farmer`, `admin`, `agronomist`), and Express JWT middleware (`backend/src/middleware/auth.middleware.js`).
2. **`uuid_generate_v4()`**: Replaced with PostgreSQL's built-in `gen_random_uuid()` so no extra superuser extension installation is required.
3. **Row Level Security (RLS)**: Supabase RLS policies (`ENABLE ROW LEVEL SECURITY`) were replaced by parameterized SQL ownership checks (`WHERE farmer_id = $1`) and role middleware (`requireAdmin`) in the Express backend.
4. **Timestamps & Triggers**: `TIMESTAMP WITH TIME ZONE` converted to `TIMESTAMPTZ` with `public.set_updated_at()` triggers on `users`, `profiles`, `fields`, `schemes`, and `mandi_prices`.
5. **Supabase Storage**: Replaced with local Multer disk uploads under `backend/uploads/` served at `/uploads/...`.

## Setup in pgAdmin 4 or `psql`

1. Create the application role and database (run as `postgres` superuser):
   ```sql
   CREATE USER website_user WITH PASSWORD 'your_password';
   CREATE DATABASE aa_farmer_db OWNER website_user;
   ```
2. Connect to `aa_farmer_db` and grant schema permissions if needed:
   ```sql
   \c aa_farmer_db
   GRANT ALL ON SCHEMA public TO website_user;
   ```
3. Run `database/schema.sql` against `aa_farmer_db`.
4. Run the SQLite-to-PostgreSQL migration script from `backend/` to import existing data from `backend/agriwise.db`:
   ```bash
   node src/scripts/migrateFromSqlite.js
   ```
